import { chromium, webkit, firefox } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  locales,
  content,
  pages,
  metadata,
  venue,
  items,
  categories,
  dishes,
  route,
} from '../src/data/content.js'
import { getVariant } from '../src/utils/model.js'
const host = process.env.QA_URL || 'http://127.0.0.1:4173'
const sizes = [
  [320, 640],
  [360, 800],
  [375, 844],
  [390, 844],
  [430, 900],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
]
const stats = {
  host,
  started: new Date(),
  sizes,
  screens: [],
  overflow: [],
  issues: [],
  engines: {},
  axe: [],
  links: [],
  checks: [],
}
const urls = new Set()
function save() {
  stats.seconds = (Date.now() - stats.started) / 1000
  writeFileSync('reports/browser.json', JSON.stringify(stats, null, 2))
}
async function capture(p, name, fullPage = false) {
  await p.screenshot({
    path: 'reports/screenshots/' + name + '.jpg',
    quality: 90,
    fullPage,
    animations: 'disabled',
  })
  stats.screens.push(name)
}
async function scan(p, name) {
  const { violations, incomplete, testEngine } = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  stats.axe.push({
    name,
    version: testEngine.version,
    manual: incomplete.map((v) => v.id),
    violations: violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
      reason: v.nodes[0].failureSummary,
    })),
  })
  if (violations.length) console.log(name, stats.axe.at(-1).violations)
}
async function ready(p) {
  await p.waitForSelector('h1')
  await p.evaluate(async () => {
    // Give <picture> a rendering cycle to select its new source after resize.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    await document.fonts.ready
    await Promise.all(
      [...document.images]
        .filter((i) => i.loading === 'eager')
        .map(async (i) => {
          const before = i.currentSrc
          try {
            await i.decode()
          } catch (error) {
            if (before === i.currentSrc) throw new Error(before + ' ' + error.message)
            await i.decode()
          }
        }),
    )
  })
}
function monitor(p) {
  p.setDefaultTimeout(5000)
  p.on('pageerror', (err) => stats.issues.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('404')) stats.issues.push(m.text().slice(0, 200))
  })
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304 && !r.url().endsWith('bad-route'))
      stats.issues.push(r.url() + ' ' + r.status())
  })
  p.on('requestfailed', (r) => {
    if (!/abort|cancel|interrupted/i.test(r.failure().errorText))
      stats.issues.push(r.url() + r.failure().errorText)
  })
  p.on('request', (r) => {
    if (!r.url().startsWith(host) || r.method() !== 'GET') stats.issues.push(r.url())
  })
}
async function routes(p, name) {
  await p.goto(host + '/')
  await p.waitForURL(host + '/lv/')
  for (const lang of locales) {
    const t = content(lang)
    for (const slug of pages) {
      const url = '/' + lang + '/' + slug
      const response = await p.goto(host + url)
      assert.equal(response.status(), 200)
      assert.ok((await response.text()).includes('<html lang="' + lang + '">'))
      await ready(p)
      assert.equal(await p.title(), metadata(t, slug).title)
      assert.equal(await p.locator('html').getAttribute('lang'), lang)
      assert.equal(await p.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow')
      assert.equal(await p.locator('h1').count(), 1)
      assert.ok(!(await p.locator('body').innerText()).match(/NaN|undefined|lorem ipsum/))
      if (slug === 'atmosphere')
        assert.equal(
          await p
            .locator('.gallery-note')
            .last()
            .innerText()
            .then((s) => s.includes(t.galleryNote)),
          true,
        )
      if (slug === 'menu') {
        const rows = await p
          .locator('.dish')
          .evaluateAll((all) => all.map((row) => ({ id: row.id, text: row.textContent })))
        assert.equal(rows.length, 94)
        for (const { id, text } of rows) {
          const item = dishes[id]
          assert.ok(
            text.includes(item.names[lang]) &&
              text.includes(t.money(getVariant(item, 2)?.historicalPrice ?? item.historicalPrice)),
          )
        }
      }
      if (slug === 'visit') {
        assert.equal(await p.locator('main .call').getAttribute('href'), 'tel:' + venue.phoneCandidate)
        assert.equal(await p.locator('main .outline').getAttribute('href'), venue.directions)
      }
      for (const href of await p
        .locator('a')
        .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('href'))))
        urls.add(href)
      const widths =
        name === 'chromium'
          ? sizes
          : [
              [390, 844],
              [1440, 900],
            ]
      for (const [width, height] of widths) {
        await p.setViewportSize({ width, height })
        await ready(p)
        const overflow = await p.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        if (overflow > 0) stats.overflow.push({ name, url, width, overflow })
        stats.engines[name].layouts++
        if (
          name === 'chromium' &&
          [390, 768, 1440].includes(width) &&
          (['', 'menu', 'visit'].includes(slug) || lang === 'en')
        ) {
          await capture(p, lang + '-' + (slug || 'home') + '-' + width)
        }
        if (name === 'chromium' && [390, 1440].includes(width))
          await scan(p, lang + '-' + (slug || 'home') + '-' + width)
      }
      if (name === 'chromium' && !slug && lang === 'lv') {
        await p.setViewportSize({ width: 1440, height: 900 })
        await p.evaluate(async () => {
          for (const image of document.images) {
            image.loading = 'eager'
            await image.decode()
          }
        })
        await capture(p, 'lv-home-full', true)
      }
      stats.engines[name].pages++
    }
    console.log(name, lang, 'routes complete')
    save()
  }
  const bad = await p.goto(host + '/ru/bad-route')
  assert.equal(bad.status(), 404)
  await p.getByText(content('ru').missing, { exact: true }).waitFor()
}
async function interactions(p, name) {
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.goto(host + '/en/')
  await ready(p)
  await p.keyboard.press(name === 'webkit' ? 'Alt+Tab' : 'Tab')
  assert.ok(await p.locator('.skip').evaluate((e) => e === document.activeElement))
  await p.keyboard.press('Enter')
  await p.locator('.scroll').click()
  const table = p.locator('#sofra')
  for (const [index, id] of ['breakfast-platter', 'mixed-grill'].entries()) {
    await table.locator('.toggle button').nth(index).click()
    for (const n of [1, 2, 4]) {
      const btn = table.locator('.guests button').getByText(String(n), { exact: true })
      await btn.focus()
      await p.keyboard.press('Space')
      await p.waitForFunction(
        () =>
          document.querySelector('.guests button[aria-pressed=true]').textContent ===
          document.activeElement.textContent,
      )
      const price = content('en').money(getVariant(dishes[id], n).historicalPrice)
      assert.equal(await table.locator('.total strong').innerText(), price)
      assert.equal(await btn.getAttribute('aria-pressed'), 'true')
      if (name === 'chromium') {
        await table.locator('img').evaluateAll((nodes) => Promise.all(nodes.map((i) => i.decode())))
        await table.evaluate((e) => e.scrollIntoView())
        await capture(p, id + '-' + n)
      }
    }
  }
  await table.evaluate((el) => {
    for (let i = 0; i < 42; i++) {
      el.querySelectorAll('.toggle button')[i % 2].click()
      el.querySelectorAll('.guests button')[i % 3].click()
    }
  })
  assert.equal(
    await table.locator('.total strong').innerText(),
    content('en').money(getVariant(dishes['mixed-grill'], 4).historicalPrice),
  )
  await p.locator('header .locale button').click()
  await p.locator('header [lang=tr]').click()
  await p.waitForURL(/\/tr\//)
  assert.equal(
    await table.locator('.total strong').innerText(),
    content('tr').money(getVariant(dishes['mixed-grill'], 4).historicalPrice),
  )
  await table.locator('.textlink').click()
  await p.locator('.detail[open]').waitFor()
  assert.equal(await p.locator('#dish-name').innerText(), dishes['mixed-grill'].names.tr)
  assert.equal(
    await p.locator('.detail .total strong').innerText(),
    content('tr').money(getVariant(dishes['mixed-grill'], 4).historicalPrice),
  )
  await p.locator('.detail .guests button').first().click()
  assert.equal(
    await p.locator('.detail .total strong').innerText(),
    content('tr').money(getVariant(dishes['mixed-grill'], 1).historicalPrice),
  )
  if (name === 'chromium') await scan(p, 'dish-dialog')
  await p.keyboard.press('Escape')
  await p.locator('.detail').waitFor({ state: 'detached' })
  assert.ok(await p.locator('#mixed-grill').evaluate((e) => e === document.activeElement))
  await p.goto(host + '/en/menu')
  for (const [i, id] of categories.entries()) {
    await p
      .locator('.filters button')
      .nth(i + 1)
      .click()
    assert.equal(await p.locator('.dish').count(), items.filter((item) => item.category === id).length)
  }
  await p.goBack()
  await p.waitForURL(/category=desserts/)
  await p.goForward()
  await p.waitForURL(/category=drinks/)
  await p.locator('.clear').click()
  for (const [q, id] of [
    ['mantı', 'manti'],
    ['manti', 'manti'],
    ['Менемен', 'menemen'],
    ['ISKeNDer', 'iskender'],
    ['lecU zupa', 'lentil'],
  ]) {
    await p.locator('input').fill(q)
    await p.locator('#' + id).waitFor()
  }
  await p.locator('header .locale button').click()
  await p.locator('header [lang=ru]').click()
  await p.reload()
  await p.locator('#lentil').waitFor()
  assert.equal(await p.locator('input').inputValue(), 'lecU zupa')
  await p.locator('input').fill('zzzzz')
  await p.getByText(content('ru').empty).waitFor()
  await p.locator('.clear').click()
  assert.equal(await p.locator('.dish').count(), 94)
  await p.locator('#menemen').click()
  await p.locator('.detail[open]').waitFor()
  await p.goBack()
  await p.locator('.detail').waitFor({ state: 'detached' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto(host + '/ru/')
  await p.locator('.mobile-nav').click()
  await p.locator('.drawer[open]').waitFor()
  if (name === 'chromium') await scan(p, 'mobile-drawer')
  await p.keyboard.press('Escape')
  await p.locator('.drawer[open]').waitFor({ state: 'detached' })
  await p.locator('.mobile-nav').click()
  await p.locator('.drawer nav a').last().click()
  await p.waitForURL('**/ru/visit')
  assert.equal(await p.locator('dialog[open]').count(), 0)
  await p.goto(host + '/ru/#sofra')
  await table.locator('.toggle button').last().tap()
  await table.locator('.guests button').last().tap()
  assert.equal(
    await table.locator('.total strong').innerText(),
    content('ru').money(getVariant(dishes['mixed-grill'], 4).historicalPrice),
  )
  assert.equal(
    await p.locator('.still-life').evaluate((e) => getComputedStyle(e).animationName),
    'none',
  )
  if (name === 'chromium') {
    await table.locator('img').evaluateAll((nodes) => Promise.all(nodes.map((i) => i.decode())))
    await capture(p, 'ru-grill-mobile')
  }
  stats.checks.push(name + ' interactions')
}
for (const engine of process.env.FIREFOX ? [chromium, webkit, firefox] : [chromium, webkit]) {
  const browser = await engine.launch()
  const name = engine.name()
  stats.engines[name] = { version: browser.version(), pages: 0, layouts: 0 }
  try {
    const context = await browser.newContext({ hasTouch: true, timezoneId: 'America/New_York' })
    const p = await context.newPage()
    monitor(p)
    if (!process.env.FLOWS_ONLY) await routes(p, name)
    await interactions(p, name)
  } finally {
    save()
    await browser.close()
  }
}
for (const url of urls) {
  if (url.startsWith('/')) assert.notEqual(route(url.split(/[?#]/)[0]).slug, 'missing')
  else
    assert.ok(
      [
        '#main',
        '#sofra',
        'tel:' + venue.phoneCandidate,
        venue.directions,
        venue.instagram,
        venue.tiktokCandidate,
      ].includes(url),
    )
}
stats.links = [...urls]
save()
console.log(stats.engines, stats.seconds, 's', stats.overflow, stats.issues.slice(0, 5))
assert.equal(
  stats.overflow.length + stats.issues.length + stats.axe.flatMap((a) => a.violations).length,
  0,
)
