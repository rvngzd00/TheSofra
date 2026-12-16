import { createServer } from 'vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { content, locales, pages, metadata, route } from '../src/data/content.js'
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { render } = await server.ssrLoadModule('/src/render.jsx')
  const template = readFileSync('dist/index.html', 'utf8')
  for (const path of [
    '/',
    ...locales.flatMap((lang) => pages.map((slug) => '/' + lang + '/' + slug)),
    '/404.html',
    ...locales.map((lang) => '/' + lang + '/404.html'),
  ]) {
    const { slug, lang } = route(path)
    const { title, description } = metadata(content(lang), slug)
    const preload =
      slug === ''
        ? '<link rel="preload" media="(max-width:900px)" as="image" type="image/avif" fetchpriority="high" imagesrcset="/assets/food/mobile-820.avif 820w, /assets/food/mobile-1200.avif 1200w" imagesizes="(max-width:520px) 400px, 100vw">'
        : ''
    const html = template
      .replace(
        /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,
        (_, path) => '<style>' + readFileSync('dist' + path, 'utf8') + '</style>',
      )
      .replace('<script type="module"', '<script fetchpriority="low" type="module"')
      .replace('<title>', preload + '<title>')
      .replace('lang="lv"', 'lang="' + lang + '"')
      .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
      .replace('Privāts dizaina priekšskatījums', description)
      .replace(
        '<div id="root"></div>',
        () => '<div id="root" data-path="' + path + '">' + render(path) + '</div>',
      )
    const folder = 'dist' + (slug === 'missing' ? path.slice(0, -9) : path)
    mkdirSync(folder, { recursive: true })
    writeFileSync(folder + (slug === 'missing' ? '/404.html' : '/index.html'), html)
  }
  console.log('Prerendered 20 pages plus root and localized 404s')
} finally {
  await server.close()
}
