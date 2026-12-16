import { items, venue } from '../data/content.js'
export function fold(value) {
  return value.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ı', 'i')
}
export function search(category, query) {
  const needle = fold(query)
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      Object.values(item.names).some((name) => fold(name).includes(needle)),
  )
}
export function getVariant(dish, count) {
  return dish.variants.find((v) => v.guests === Number(count)) ?? dish.variants[1]
}
export function campaignState(date, campaign = venue.campaign) {
  if (!campaign || campaign.enabled === false) return 'hidden'
  const fields = new Intl.DateTimeFormat('en-GB', {
    timeZone: campaign.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const { year, month, day, hour, minute } = Object.fromEntries(
    fields.map(({ type, value }) => [type, value]),
  )
  const today = [year, month, day].join('-')
  const time = hour + ':' + minute
  const weekday = new Date(today).getUTCDay() || 7
  if (today < campaign.starts || today > campaign.ends) return 'hidden'
  return campaign.weekdays.includes(weekday) && time >= campaign.hours[0] && time < campaign.hours[1]
    ? 'now'
    : 'schedule'
}
export function weekdayName(day, lang, weekday = 'long') {
  return new Intl.DateTimeFormat(lang, { timeZone: 'UTC', weekday }).format(
    new Date(Date.UTC(2026, 5, day)),
  )
}
export function dateRange(campaign, lang) {
  const formatter = new Intl.DateTimeFormat(lang, {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  return formatter.formatRange(new Date(campaign.starts), new Date(campaign.ends))
}
