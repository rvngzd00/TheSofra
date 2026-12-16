import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Phone, ArrowUpRight, ArrowRight } from 'lucide-react'
import { venue, phone } from '../data/content'

export function useQuery() {
  const [params, set] = useSearchParams()
  function update(changes, replace = true, state) {
    const next = new URLSearchParams(window.location.search)
    for (const [k, v] of Object.entries(changes)) {
      if (v == null || v === '') next.delete(k)
      else next.set(k, v)
    }
    set(next, { replace, state })
  }
  return [params, update]
}
export function Directions({ t }) {
  return (
    <a className="button outline" href={venue.directions} rel="noreferrer" target="_blank">
      <MapPin />
      {t.directions}
    </a>
  )
}
export function Call({ t, number = false }) {
  return (
    <a className="button call" href={'tel:' + venue.phoneCandidate}>
      <Phone />
      {number ? phone : t.call}
    </a>
  )
}
export function MenuLink({ t }) {
  return (
    <Link className="button" to={'/' + t.lang + '/menu'}>
      {t.menuAction}
      <ArrowRight />
    </Link>
  )
}
export function TextLink({ to, children }) {
  return (
    <Link className="textlink" to={to}>
      {children}
      <ArrowUpRight />
    </Link>
  )
}
export function GuestButtons({ dish, count, change, t }) {
  return (
    <div className="guests" role="group" aria-label={t.guests}>
      <span>{t.guests}</span>
      {dish.variants.map((v) => (
        <button
          type="button"
          key={v.guests}
          aria-pressed={count === v.guests}
          onClick={() => change(v.guests)}
        >
          {v.guests}
        </button>
      ))}
    </div>
  )
}
