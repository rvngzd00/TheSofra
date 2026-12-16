import test from 'node:test'
import assert from 'node:assert/strict'
import {
  venue,
  items,
  dishes,
  categories,
  content,
  locales,
  pages,
  metadata,
  route,
} from '../src/data/content.js'
import { getVariant, search, campaignState, weekdayName } from '../src/utils/model.js'
import manifest from '../The_Sofra_Codex_Pack/assets/manifest.json' with { type: 'json' }
import extra from '../src/data/translations.js'

test('94 distinct historical dishes with transcribed names, provenance and no inferred labels', () => {
  assert.equal(items.length, 94)
  assert.equal(Object.keys(dishes).length, 94)
  assert.equal(categories.length, 11)
  assert.deepEqual(new Set(items.map((item) => item.category)), new Set(categories))
  for (const item of items) {
    assert.ok(manifest.sourceImages.some((s) => s.id === item.sourceImageId))
    for (const lang of locales) assert.ok(item.names[lang].trim())
    assert.equal(item.ownerApproved, false)
    assert.equal(item.allergens, null)
    assert.equal(item.dietaryTags, null)
    assert.equal(item.currency, 'EUR')
    if (!item.variants.length) assert.ok(item.historicalPrice > 0)
  }
  assert.equal(venue.publicLaunchAllowed, false)
})
test('variant prices and fallback to two', () => {
  const families = items.filter((d) => d.variants.length)
  assert.deepEqual(
    families.map((d) => d.id),
    ['breakfast-platter', 'mixed-grill'],
  )
  for (const d of families) {
    assert.deepEqual(
      d.variants.map((v) => v.guests),
      [1, 2, 4],
    )
    assert.equal(getVariant(d, '3').guests, 2)
  }
  assert.deepEqual(
    families.map((d) => [1, 2, 4].map((n) => getVariant(d, n).historicalPrice)),
    [
      [7.95, 14.99, 29.9],
      [15.9, 28, 49],
    ],
  )
})
test('language keys and route metadata', () => {
  for (const translations of Object.values(extra))
    assert.ok(translations.length === 4 && translations.every((x) => x.trim()))
  const titles = new Set()
  for (const lang of locales) {
    const t = content(lang)
    assert.equal(t.categories.length, 11)
    assert.ok(t.heroTitle.endsWith(t.last))
    for (const slug of pages) {
      assert.deepEqual(route('/' + lang + '/' + slug), { lang, slug })
      titles.add(metadata(t, slug).title)
    }
  }
  assert.equal(titles.size, 20)
  assert.equal(route('/').lang, 'lv')
  assert.equal(route('/tr/missing').slug, 'missing')
})
test('cross-language search, category scope, empty state and accent handling', () => {
  for (const q of ['mantı', 'manti', 'MANTİ', 'MANTI', 'манты'])
    assert.ok(search('', q).some((d) => d.id === 'manti'))
  for (const q of ['Менемен', 'menemen', 'darzenu omlete']) assert.equal(search('', q)[0].id, 'menemen')
  assert.equal(search('grill', 'iskender')[0].id, 'iskender')
  assert.equal(search('grill', 'mantı').length, 0)
  assert.equal(search('', 'zzzooo').length, 0)
  for (const d of items)
    for (const name of Object.values(d.names)) assert.ok(search(d.category, name).includes(d))
})
test('Riga boundaries incl midnight, ISO weekdays and exclusive closing', () => {
  assert.equal(weekdayName(1, 'en'), 'Monday')
  assert.equal(weekdayName(7, 'en'), 'Sunday')
  for (const [stamp, expected] of Object.entries({
    '2026-11-30T21:59': 'hidden',
    '2026-11-30T22:00': 'schedule',
    '2026-12-01T09:59': 'schedule',
    '2026-12-01T10:00': 'now',
    '2026-12-01T13:59': 'now',
    '2026-12-01T14:00': 'schedule',
    '2026-12-02T11:00': 'now',
    '2026-12-03T11:00': 'now',
    '2026-12-04T11:00': 'schedule',
    '2026-12-31T21:59': 'schedule',
    '2026-12-31T22:00': 'hidden',
    '2027-01-01T12:00': 'hidden',
  }))
    assert.equal(campaignState(new Date(stamp + 'Z')), expected, stamp)
})
import { photos, dishArt, dishDescription, gallery } from '../src/data/visuals.js'
import { existsSync } from 'node:fs'
test('every configured visual resolves and has localized copy', () => {
  for (const [name, [width, , ...sizes]] of Object.entries(photos)) {
    for (const size of [width, ...sizes])
      assert.ok(existsSync('public/assets/food/' + name + '-' + size + '.webp'))
    for (const lang of locales) assert.ok(content(lang)[name + 'Alt'])
  }
  for (const name of gallery) assert.ok(photos[name])
  for (const [id, name] of Object.entries(dishArt)) {
    assert.ok(dishes[id] && photos[name])
    for (const lang of locales) assert.ok(content(lang)[dishDescription[id]])
  }
})
test('disabled campaigns are hidden even during lunch', () => {
  assert.equal(
    campaignState(new Date('2026-12-01T10:00Z'), { ...venue.campaign, enabled: false }),
    'hidden',
  )
})
