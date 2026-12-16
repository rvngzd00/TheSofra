import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Hero } from '../components/Hero'
import { Photo } from '../components/Photo'
import { Setting } from '../components/Setting'
import { dishArt, dishDescription } from '../data/visuals'
import { ArrowUpRight } from 'lucide-react'
import { dishes } from '../data/content'
import { getVariant } from '../utils/model'
import { GuestButtons, TextLink, useQuery } from '../components/Common'
import { Visit, Lunch } from './Visit'
function Table({ t }) {
  const [params, update] = useQuery()
  const dish =
    params.get('dish') === 'mixed-grill' ? dishes['mixed-grill'] : dishes['breakfast-platter']
  const variant = getVariant(dish, params.get('guests'))
  const { guests, historicalPrice } = variant
  const link = new URLSearchParams({ category: dish.category, dish: dish.id, guests })
  return (
    <section id="sofra" tabIndex="-1" className="table">
      <Setting t={t} dish={dish} guests={guests} />
      <div className="plan">
        <p className="label ornament">The Sofra</p>
        <h2>{t.tableTitle}</h2>
        <p>{t.tableIntro}</p>
        <div className="toggle" role="group" aria-label={t.tableTitle}>
          {['breakfast-platter', 'mixed-grill'].map((id) => (
            <button key={id} aria-pressed={id === dish.id} onClick={() => update({ dish: id })}>
              {id === 'mixed-grill' ? t.grillName : t.breakfast}
            </button>
          ))}
        </div>
        <GuestButtons dish={dish} count={guests} change={(n) => update({ guests: n })} t={t} />
        <div className="total" role="status" aria-atomic="true">
          <span>
            <span className="selection">
              {dish.names[t.lang]} · {t.guests} {guests}
            </span>
            {t.platter}
          </span>
          <strong key={dish.id + guests}>{t.money(historicalPrice)}</strong>
        </div>
        <p className="average">
          {t.perPerson} · {t.money(historicalPrice / guests)}
        </p>
        <TextLink to={'/' + t.lang + '/menu?' + link}>{t.viewDish}</TextLink>
        <p className="notice">{t.historical}</p>
      </div>
    </section>
  )
}
export function Fire({ t }) {
  return (
    <section className="fire-story">
      <div className="wrap fire-intro">
        <h2>{t.fireTitle}</h2>
        <p>{t.fireCopy}</p>
      </div>
      <div className="kilns">
        {['adana', 'kavurma-pide'].map((id) => (
          <Link key={id} to={'/' + t.lang + '/menu?category=' + dishes[id].category + '&dish=' + id}>
            <Photo t={t} name={dishArt[id]} sizes="(max-width:760px) 100vw, 60vw" />
            <div>
              <small className="label">{t.category(dishes[id].category)}</small>
              {dishes[id].names[t.lang]}
              <ArrowUpRight />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
function Discovery({ t }) {
  const [id, choose] = useState('manti')
  const item = dishes[id]
  return (
    <section className="wrap chapter discovery">
      <div>
        <p className="label ornament">{t.menuTitle}</p>
        <h2>{t.signature}</h2>
        {['manti', 'kavurma-pide', 'adana', 'baklava'].map((key) => (
          <button key={key} className="pick" aria-pressed={key === id} onClick={() => choose(key)}>
            {dishes[key].names[t.lang]}
            <span>{t.money(dishes[key].historicalPrice)}</span>
          </button>
        ))}
        <p className="notice">{t.historical}</p>
      </div>
      <div className="focus" aria-live="polite">
        <Photo t={t} name={dishArt[id]} />
        <p key={id}>{t[dishDescription[id]]}</p>
        <TextLink to={'/' + t.lang + '/menu?category=' + item.category + '&dish=' + id}>
          {t.viewDish}
        </TextLink>
      </div>
    </section>
  )
}
function Tea({ t }) {
  const [sweet, choose] = useState('baklava')
  return (
    <section className="tea wrap chapter">
      <Photo t={t} name={dishArt[sweet]} />
      <div>
        <p className="label ornament">{dishes.tea.names[t.lang]}</p>
        <h2>{t.teaTitle}</h2>
        <div className="toggle" role="group" aria-label={t.category('desserts')}>
          {['baklava', 'kunefe'].map((id) => (
            <button aria-pressed={sweet === id} onClick={() => choose(id)} key={id}>
              {dishes[id].names[t.lang]}
            </button>
          ))}
        </div>
        <p aria-live="polite">{t[dishDescription[sweet]]}</p>
        <div className="links">
          {['desserts', 'drinks'].map((id) => (
            <TextLink key={id} to={'/' + t.lang + '/menu?category=' + id}>
              {t.category(id)}
            </TextLink>
          ))}
        </div>
      </div>
    </section>
  )
}
export default function Home({ t }) {
  return (
    <>
      <Hero t={t} />
      <div className="weave" />
      <Table t={t} />
      <Fire t={t} />
      <Discovery t={t} />
      <section className="sharing-strip">
        <Photo name="sharing" t={t} sizes="100vw" />
        <div className="wrap">
          <h2>{t.galleryLead}</h2>
          <TextLink to={'/' + t.lang + '/story'}>{t.story}</TextLink>
        </div>
      </section>
      <Lunch t={t} />
      <Tea t={t} />
      <Visit t={t} home />
    </>
  )
}
