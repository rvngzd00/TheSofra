import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const b = await chromium.launch()
const dir = 'reports/screenshots/' + (process.argv[2] || 'first')
mkdirSync(dir, { recursive: true })
await Promise.all(
  [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [320, 640],
  ].map(async ([width, height]) => {
    const p = await b.newPage({ viewport: { width, height } })
    p.on('pageerror', console.log)
    for (const slug of ['', 'story', 'atmosphere', 'visit', 'menu']) {
      await p.goto((process.env.QA_URL || 'http://127.0.0.1:5190') + '/lv/' + slug)
      await p.waitForSelector('h1')
      await p.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = 'eager'
            return i.decode()
          }),
        )
      })
      const path = dir + '/' + (slug || 'home') + width
      await p.screenshot({ path: path + '.jpg', quality: 90, animations: 'disabled' })
      if (!slug || (slug !== 'menu' && width !== 320))
        await p.screenshot({
          path: path + '-full.jpg',
          quality: 84,
          animations: 'disabled',
          fullPage: true,
        })
    }
  }),
)
await b.close()
