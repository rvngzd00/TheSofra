import { useState, useRef } from 'react'
import { ArrowRight, ArrowLeft, Expand, X } from 'lucide-react'
import { MenuLink, TextLink, Directions } from '../components/Common'
import { Photo } from '../components/Photo'
import { gallery } from '../data/visuals'
import { Fire } from './Home'
export function Story({ t }) {
  return (
    <>
      <section className="story wrap">
        <Photo t={t} name="sharing" priority />
        <div>
          <p className="label ornament">{t.story}</p>
          <h1>{t.storyTitle}</h1>
          <p>{t.storyText}</p>
          <p>{t.sharing}</p>
          <TextLink to={'/' + t.lang + '/#sofra'}>{t.tableTitle}</TextLink>
        </div>
      </section>
      <Fire t={t} />
      <section className="wrap story-end">
        <h2>{t.aboutCopy}</h2>
        <MenuLink t={t} />
      </section>
    </>
  )
}
export function Atmosphere({ t }) {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const step = (dir) => setIndex((i) => (i + dir + gallery.length) % gallery.length)
  return (
    <section className="wrap atmosphere">
      <p className="label ornament">{t.atmosphere}</p>
      <h1>{t.galleryTitle}</h1>
      <p>{t.galleryLead}</p>
      <p className="gallery-note notice">
        {t.galleryLabel}. {t.galleryNote}
      </p>
      <div className="gallery">
        {gallery.map((name, i) => (
          <button
            key={name}
            aria-haspopup="dialog"
            aria-label={t[name + 'Alt']}
            onClick={() => {
              setIndex(i)
              ref.current.showModal()
            }}
          >
            <Photo t={t} name={name} priority={i < 2} caption={false} />
            <Expand />
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        className="lightbox"
        aria-label={t.galleryLabel}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close()
        }}
      >
        <button className="icon close" aria-label={t.close} onClick={() => ref.current.close()}>
          <X />
        </button>
        <Photo t={t} name={gallery[index]} sizes="90vw" caption={false} />
        <div className="gallery-steps">
          <button className="icon" aria-label={t.prev} onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <div aria-live="polite">
            {index + 1} / {gallery.length} · {t[gallery[index] + 'Alt']}
            <small>{t.illustration}</small>
          </div>
          <button className="icon" aria-label={t.next} onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
      <div className="actions">
        <Directions t={t} />
        <TextLink to={'/' + t.lang + '/visit'}>{t.visit}</TextLink>
      </div>
    </section>
  )
}
