import { Link } from 'react-router-dom'
import { ArrowDown, MapPin, Plus } from 'lucide-react'
import { address, dishes, venue } from '../data/content'
import { useDepth } from './Photo'
import { MenuLink } from './Common'

function Spread({ t }) {
  const pins = [
    ['hummus', 48, 28],
    ['mixed-grill', 75, 53],
    ['tea', 47, 71],
  ]
  return (
    <div className="spread">
      <div className="scene">
        <picture>
          <source
            media="(max-width:900px)"
            type="image/avif"
            srcSet="/assets/food/mobile-820.avif 820w, /assets/food/mobile-1200.avif 1200w"
            sizes="(max-width:520px) 400px, 100vw"
          />
          <source
            media="(max-width:900px)"
            srcSet="/assets/food/mobile-640.webp 640w, /assets/food/mobile-1100.webp 1100w"
            sizes="115vw"
          />
          <img
            ref={(el) => {
              if (el?.complete && !el.naturalWidth) el.closest('.spread').classList.add('unavailable')
            }}
            className="feast"
            width="1992"
            height="941"
            src="/assets/food/feast-1992.webp"
            srcSet="/assets/food/feast-1280.webp 1280w, /assets/food/feast-1672.webp 1672w, /assets/food/feast-1992.webp 1992w"
            sizes="115vw"
            fetchPriority="high"
            loading="eager"
            alt={t.feastAlt}
            onError={(e) => e.target.closest('.spread').classList.add('unavailable')}
          />
        </picture>
        <div className="glass" />
        {pins.map(([id, x, y]) => (
          <Link
            className={'pin pin-' + id}
            key={id}
            style={{ '--x': x + '%', '--y': y + '%', '--mx': (x * 19.92 - 712) / 12.8 + '%' }}
            to={'/' + t.lang + '/menu?category=' + dishes[id].category + '&dish=' + id}
            aria-label={dishes[id].names[t.lang]}
          >
            <Plus size={19} />
            <span>{dishes[id].names[t.lang]}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
export function Hero({ t }) {
  const ref = useDepth()
  return (
    <section className="hero" ref={ref}>
      <div className="wrap hero-inner">
        <div className="welcome">
          <p className="label location">
            {t.restaurant} <i /> {t.riga}
          </p>
          <h1>
            {t.heroTitle.slice(0, -t.last.length)}
            <em>{t.last}</em>
          </h1>
          <p className="intro">{t.heroSubtitle}</p>
          <div className="actions">
            <MenuLink t={t} />
            <Link className="visit-link" to={'/' + t.lang + '/visit'}>
              <MapPin size={19} />
              {t.visit}
            </Link>
          </div>
        </div>
        <div className="hero-foot">
          <a className="scroll label" href="#sofra">
            <span>
              <ArrowDown size={18} />
            </span>
            {t.tableTitle}
          </a>
          <a href={venue.directions} target="_blank" rel="noreferrer">
            <MapPin size={16} /> {address}
          </a>
        </div>
      </div>
      <Spread t={t} />
      <small className="caption">{t.illustration}</small>
    </section>
  )
}
