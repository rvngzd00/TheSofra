import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { route } from './src/data/content.js'
const headers = { 'X-Robots-Tag': 'noindex, nofollow' }
// Vite's normal SPA fallback would serve the Latvian homepage for extensionless URLs.
const localePreview = {
  name: 'locale-preview',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url.split('?')[0]
      if (/\.[a-z0-9]+$/i.test(path)) return next()
      const { lang, slug } = route(path)
      const missing = slug === 'missing'
      const file = missing
        ? lang + '/404.html'
        : path === '/'
          ? 'index.html'
          : [lang, slug, 'index.html'].filter(Boolean).join('/')
      const compress = /\bgzip\b/.test(req.headers['accept-encoding'] || '')
      if (compress) res.setHeader('Content-Encoding', 'gzip')
      const html = readFileSync('dist/' + file)
      res.writeHead(missing ? 404 : 200, { ...headers, 'Content-Type': 'text/html; charset=utf-8' })
      res.end(compress ? gzipSync(html) : html)
    })
  },
}
export default defineConfig({
  plugins: [react(), localePreview],
  server: { headers },
  preview: { headers },
})
