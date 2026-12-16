import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { content, metadata, route } from './data/content'
import { Header, Footer, MobileBar } from './components/Layout'
import { TextLink } from './components/Common'
import Home from './routes/Home'
import Menu from './routes/Menu'
import { Story, Atmosphere } from './routes/Editorial'
import { Visit } from './routes/Visit'

function Missing({ t }) {
  return (
    <div className="wrap atmosphere">
      <p className="label">404</p>
      <h1>{t.missing}</h1>
      <TextLink to={'/' + t.lang + '/'}>{t.home}</TextLink>
    </div>
  )
}
const screens = {
  '': Home,
  menu: Menu,
  story: Story,
  atmosphere: Atmosphere,
  visit: Visit,
  missing: Missing,
}
export default function App() {
  const { pathname, search, hash } = useLocation()
  const { lang, slug } = route(pathname)
  const t = content(lang)
  const Page = screens[slug]
  const previous = useRef(slug)
  const navigate = useNavigate()
  useEffect(() => {
    if (pathname === '/') navigate('/lv/' + search + hash, { replace: true })
  }, [pathname, navigate, search, hash])
  useEffect(() => {
    const meta = metadata(content(lang), slug)
    document.title = meta.title
    document.documentElement.lang = lang
    document.querySelector('meta[name=description]').content = meta.description
    const anchor = document.getElementById(hash.slice(1))
    if (anchor) {
      anchor.scrollIntoView()
      anchor.focus({ preventScroll: true })
    } else if (previous.current !== slug && !document.querySelector('dialog[open]')) {
      window.scrollTo(0, 0)
      document.getElementById('main').focus({ preventScroll: true })
    }
    previous.current = slug
  }, [slug, lang, hash])
  return (
    <>
      <Header t={t} />
      <main id="main" tabIndex="-1">
        <Page t={t} />
      </main>
      <Footer t={t} />
      <MobileBar t={t} slug={slug} />
    </>
  )
}
