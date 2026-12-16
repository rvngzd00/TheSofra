import menu from '../../The_Sofra_Codex_Pack/data/menu.json' with { type: 'json' }
import copy from '../../The_Sofra_Codex_Pack/data/copy.json' with { type: 'json' }
import venue from '../../The_Sofra_Codex_Pack/data/venue.json' with { type: 'json' }
import extra from './translations.js'

export { venue }
export const address = venue.address.split(',').slice(0, 2).join(',')
export const phone = venue.phoneCandidate.replace(/(\+\d{3})(\d{2})(\d{3})(\d{3})/, '$1 $2 $3 $4')
export const items = menu.items
export const dishes = Object.fromEntries(items.map((item) => [item.id, item]))
export const categories = copy.categoryOrder
export const languages = { lv: 'Latviešu', en: 'English', ru: 'Русский', tr: 'Türkçe' }
export const locales = Object.keys(languages)
export const pages = ['', 'menu', 'story', 'atmosphere', 'visit']
export function content(lang) {
  const base = copy.locales[lang]
  const labels = Object.fromEntries(
    Object.entries(extra).map(([key, row]) => [key, row[locales.indexOf(lang)]]),
  )
  return {
    ...base,
    ...labels,
    lang,
    category: (id) => base.categories[categories.indexOf(id)],
    money: (amount) =>
      amount == null
        ? labels.confirm
        : new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(amount),
  }
}
export function route(path) {
  const [, prefix, ...parts] = path.replace(/\/$/, '').split('/')
  const valid = locales.includes(prefix)
  const lang = valid ? prefix : 'lv'
  const slug = parts.join('/')
  return { lang, slug: path === '/' ? '' : valid && pages.includes(slug) ? slug : 'missing' }
}
export function metadata(t, slug) {
  const labels = {
    '': t.cuisine,
    menu: t.menuTitle,
    story: t.story,
    atmosphere: t.atmosphere,
    visit: t.visit,
    missing: t.missing,
  }
  const descriptions = {
    '': t.heroSubtitle,
    menu: t.menuCopy,
    story: t.aboutCopy,
    atmosphere: t.galleryLead,
    visit: t.visitCopy,
    missing: t.missing,
  }
  return {
    title: labels[slug] + ' · ' + venue.name + ' · ' + address,
    description: descriptions[slug] + ' ' + t.preview,
  }
}
