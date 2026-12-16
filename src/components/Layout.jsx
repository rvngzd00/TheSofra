import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Menu, X, Globe2, ChevronDown, Check } from 'lucide-react'
import { venue, languages, address, phone } from '../data/content'
import { Call } from './Common'
function Navigation({ t, onClick }) {
  const links = { menu: t.menuTitle, story: t.story, atmosphere: t.atmosphere, visit: t.where }
  return (
    <nav aria-label={t.nav}>
      {Object.entries(links).map(([id, label]) => (
        <NavLink key={id} onClick={onClick} to={'/' + t.lang + '/' + id}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
export function Locale({ t }) {
  const { pathname, search, hash, state } = useLocation()
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (!box.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  return (
    <div
      className="locale"
      ref={box}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          setOpen(false)
          trigger.current.focus()
        }
      }}
    >
      <button
        ref={trigger}
        aria-expanded={open}
        aria-label={t.lang.toUpperCase() + ' · ' + t.language + ' · ' + languages[t.lang]}
        onClick={() => setOpen(!open)}
      >
        <Globe2 />
        {t.lang.toUpperCase()}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="choices">
          {Object.entries(languages).map(([code, label]) => (
            <Link
              key={code}
              lang={code}
              hrefLang={code}
              state={state}
              replace={!!state?.detail}
              to={'/' + code + '/' + pathname.split('/').slice(2).join('/') + search + hash}
              onClick={() => {
                setOpen(false)
                trigger.current.focus()
              }}
            >
              {label}
              {code === t.lang && <Check size={16} />}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
function Brand({ t }) {
  return (
    <Link className="brand" to={'/' + t.lang + '/'}>
      <img width="48" height="48" src="/assets/brand/weave.svg" alt="" />
      {venue.name}
    </Link>
  )
}
export function Header({ t }) {
  const dialog = useRef(null)
  const close = () => dialog.current.close()
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header className={useLocation().pathname.split('/')[2] ? '' : 'over'}>
        <div className="wrap header-inner">
          <Brand t={t} />
          <Navigation t={t} />
          <div className="header-actions">
            <Locale t={t} />
            <Call t={t} />
            <button
              className="mobile-nav icon"
              aria-label={t.nav}
              aria-haspopup="dialog"
              onClick={() => dialog.current.showModal()}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog className="drawer" aria-label={t.nav} ref={dialog}>
        <button className="icon close" onClick={close} aria-label={t.close}>
          <X />
        </button>
        <Link to={'/' + t.lang + '/'} onClick={close}>
          {t.home}
        </Link>
        <Navigation t={t} onClick={close} />
        <Call t={t} number />
        <p>{address}</p>
      </dialog>
    </>
  )
}
export function Footer({ t }) {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-top">
          <Brand t={t} />
          <Navigation t={t} />
          <Locale t={t} />
        </div>
        <div className="foot-bottom">
          <span>{address}</span>
          <a href={'tel:' + venue.phoneCandidate}>{phone}</a>
          <span>
            {t.socials} ·{' '}
            <a target="_blank" rel="noreferrer" href={venue.instagram}>
              Instagram
            </a>{' '}
            ·{' '}
            <a target="_blank" rel="noreferrer" href={venue.tiktokCandidate}>
              TikTok
            </a>
          </span>
        </div>
        <p className="notice">{t.preview}</p>
      </div>
    </footer>
  )
}

export function MobileBar({ t, slug }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const check = () => setVisible(window.scrollY > window.innerHeight * 0.8)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])
  if (!visible) return null
  return (
    <div className="mobile-bar">
      {slug === 'menu' ? (
        <a href="#main">{t.menuTitle}</a>
      ) : (
        <Link to={'/' + t.lang + '/menu'}>{t.menuTitle}</Link>
      )}
      <a href={'tel:' + venue.phoneCandidate}>{t.call}</a>
      <a href={venue.directions} target="_blank" rel="noreferrer">
        {t.directions}
      </a>
    </div>
  )
}
