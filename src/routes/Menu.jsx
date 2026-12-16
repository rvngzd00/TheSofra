import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, X, ChevronRight } from 'lucide-react'
import { Photo } from '../components/Photo'
import { Locale } from '../components/Layout'
import { dishArt, dishDescription } from '../data/visuals'
import { categories, phone, venue, items } from '../data/content'
import { getVariant, search } from '../utils/model'
import { GuestButtons, useQuery } from '../components/Common'

function DishDialog({ dish, t, variant, close, change, related }) {
  const art = dishArt[dish.id]
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.scrollTop = 0
    return () => {
      dialog.close()
      document.getElementById(dish.id)?.focus()
    }
  }, [dish])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dish-name"
      className="detail"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="detail-body">
        <div className="dialog-tools">
          <Locale t={t} />
          <button className="icon close" onClick={close} aria-label={t.close}>
            <X />
          </button>
        </div>
        {art && <Photo t={t} name={art} priority />}
        <p className="label">{t.category(dish.category)}</p>
        <h2 id="dish-name">{dish.names[t.lang]}</h2>
        {dish.names.tr !== dish.names[t.lang] && (
          <p lang="tr" className="original">
            {dish.names.tr}
          </p>
        )}
        {art && <p>{t[dishDescription[dish.id]]}</p>}
        {variant && <GuestButtons dish={dish} count={variant.guests} change={change} t={t} />}
        <div className="total" role="status" aria-atomic="true">
          {variant ? t.platter : t.price}
          {variant && (
            <span className="sr">
              {t.guests} {variant.guests}
            </span>
          )}
          <strong>{t.money(variant?.historicalPrice ?? dish.historicalPrice)}</strong>
        </div>
        <p className="notice">
          {t.historical} {t.allergy}
        </p>
        <a className="textlink" href={'tel:' + venue.phoneCandidate}>
          {phone}
        </a>
        <div className="related">
          <p className="label">{t.related}</p>
          {items
            .filter((d) => d.category === dish.category && d.id !== dish.id)
            .slice(0, 2)
            .map((d) => (
              <button key={d.id} onClick={() => related(d)}>
                {d.names[t.lang]}
                <ChevronRight size={16} />
              </button>
            ))}
        </div>
      </div>
    </dialog>
  )
}

export default function Menu({ t }) {
  const [params, update] = useQuery()
  const { state } = useLocation()
  const navigate = useNavigate()
  const category = categories.includes(params.get('category')) ? params.get('category') : ''
  const q = params.get('q') || ''
  const results = search(category, q)
  const selected = results.find((d) => d.id === params.get('dish'))
  const guests = params.get('guests')
  const groups = (category ? [category] : categories)
    .map((id) => ({ id, items: results.filter((d) => d.category === id) }))
    .filter((group) => group.items.length)
  function filter(values, replace = false) {
    update({ ...values, dish: null }, replace)
    const list = document.querySelector('.menu-grid')
    if (list.getBoundingClientRect().top < 0) list.scrollIntoView()
  }
  function close() {
    if (state?.detail && state.lang === t.lang) navigate(-1)
    else update({ dish: null })
  }
  return (
    <div className="wrap menu-page">
      <div className="menu-head">
        <h1>{t.menuTitle}</h1>
        <p className="notice">
          {t.historical} {t.allergy} <a href={'tel:' + venue.phoneCandidate}>{phone}</a>
        </p>
      </div>
      <div className="menu-grid">
        <aside>
          <label className="search">
            <Search />
            <input
              type="search"
              value={q}
              aria-label={t.search}
              placeholder={t.search}
              onChange={(e) => filter({ q: e.target.value }, true)}
            />
          </label>
          <select
            aria-label={t.categoryLabel}
            value={category}
            onChange={(e) => filter({ category: e.target.value })}
          >
            <option value="">
              {t.all} · {t.categoryLabel}
            </option>
            {categories.map((id) => (
              <option key={id} value={id}>
                {t.category(id)}
              </option>
            ))}
          </select>
          <div className="filters" role="group" aria-label={t.categoryLabel}>
            {['', ...categories].map((id) => (
              <button key={id} onClick={() => filter({ category: id })} aria-pressed={category === id}>
                {id ? t.category(id) : t.all}
              </button>
            ))}
          </div>
        </aside>
        <div className="results">
          <div className="result-row">
            <span role="status">
              {t.results} · {results.length}
            </span>
            {(q || category) && (
              <button className="clear" onClick={() => filter({ category: null, q: null })}>
                <X size={16} />
                {t.clear}
              </button>
            )}
          </div>
          {!results.length && <h2>{t.empty}</h2>}
          {groups.map((group) => (
            <section key={group.id}>
              <h2>{t.category(group.id)}</h2>
              <ul>
                {group.items.map((dish) => {
                  const variant = getVariant(dish, guests)
                  return (
                    <li key={dish.id}>
                      <button
                        className="dish"
                        id={dish.id}
                        aria-haspopup="dialog"
                        onClick={() => update({ dish: dish.id }, false, { detail: true, lang: t.lang })}
                      >
                        {dishArt[dish.id] && dish.id !== 'tea' && (
                          <Photo
                            t={t}
                            name={dishArt[dish.id]}
                            sizes="(max-width:760px) 90vw, 200px"
                            caption={false}
                          />
                        )}
                        <span>
                          {dish.names[t.lang]}
                          {variant && (
                            <small>
                              {t.guests} · {dish.variants.map((v) => v.guests).join(' / ')}
                            </small>
                          )}
                        </span>
                        <span className="amount">
                          {variant && (
                            <small>
                              {t.guests} · {variant.guests}
                            </small>
                          )}
                          {t.money(variant?.historicalPrice ?? dish.historicalPrice)}
                        </span>
                        <ChevronRight size={17} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      {selected && (
        <DishDialog
          t={t}
          dish={selected}
          variant={getVariant(selected, guests)}
          change={(n) => update({ guests: n }, true, state)}
          close={close}
          related={(d) => update({ dish: d.id, q: null }, false, { detail: true, lang: t.lang })}
        />
      )}
    </div>
  )
}
