import { Photo } from '../components/Photo'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { venue, address, phone } from '../data/content'
import { campaignState, dateRange, weekdayName } from '../utils/model'
import { Directions, Call, TextLink } from '../components/Common'
export function Lunch({ t }) {
  const c = venue.campaign
  const [status, setStatus] = useState('hidden')
  useEffect(() => {
    let timer
    function refresh() {
      clearTimeout(timer)
      setStatus(campaignState(new Date()))
      timer = setTimeout(refresh, 60010 - (Date.now() % 60000))
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  if (status === 'hidden') return null
  return (
    <section className="lunch">
      <div className="wrap">
        <div>
          <p className="label">{dateRange(c, t.lang)}</p>
          <h2>{t.lunch}</h2>
        </div>
        <div>
          {status === 'now' && <strong>{t.now} · </strong>}
          {c.weekdays.map((d) => weekdayName(d, t.lang)).join(', ')}
          <br />
          {c.hours.join(' – ')} · {t.riga}
        </div>
        <TextLink to={'/' + t.lang + '/visit'}>{t.visit}</TextLink>
      </div>
    </section>
  )
}
function Hours({ t }) {
  const groups = []
  Object.values(venue.hours).forEach((hours, index) => {
    const label = hours?.join(' – ') || t.closed
    if (groups.at(-1)?.label === label) groups.at(-1).end = index + 1
    else groups.push({ start: index + 1, label })
  })
  return (
    <div className="hours">
      <h3 className="label">{t.hours}</h3>
      <dl>
        {groups.map(({ start, end, label }) => (
          <div key={start}>
            <dt>
              {weekdayName(start, t.lang)}
              {end && ' – ' + weekdayName(end, t.lang)}
            </dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      <p className="notice">{t.holiday}</p>
    </div>
  )
}
export function Visit({ t, home = false }) {
  const Title = home ? 'h2' : 'h1'
  return (
    <section className={'visit ' + (home ? 'visit-home' : 'visit-page')}>
      {!home && <Photo t={t} name="sweets" sizes="100vw" priority />}
      <div className="wrap visit-grid">
        <div>
          <p className="label ornament">{home ? t.visit : venue.name}</p>
          <Title>{home ? address : t.visit}</Title>
          {!home && (
            <>
              <p className="address">{address}</p>
              <p>{t.visitAlt}</p>
            </>
          )}
          <div className="actions">
            <Call t={t} number />
            <Directions t={t} />
          </div>
          {home && (
            <div className="links">
              <TextLink to={'/' + t.lang + '/atmosphere'}>{t.atmosphere}</TextLink>
              <TextLink to={'/' + t.lang + '/story'}>{t.story}</TextLink>
            </div>
          )}
        </div>
        <div>
          <Hours t={t} />
          {!home && (
            <>
              <div className="contact">
                <span className="label">{t.contact}</span>
                <a href={'tel:' + venue.phoneCandidate}>{phone}</a>
              </div>
              <p className="notice">
                {t.socials} ·{' '}
                <a href={venue.instagram} target="_blank" rel="noreferrer">
                  Instagram
                </a>{' '}
                ·{' '}
                <a href={venue.tiktokCandidate} target="_blank" rel="noreferrer">
                  TikTok
                </a>
              </p>
              <Link className="textlink" to={'/' + t.lang + '/menu'}>
                {t.menuAction}
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
