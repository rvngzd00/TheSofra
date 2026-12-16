import { chromium, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { strict as assert } from 'node:assert'
import { writeFileSync } from 'node:fs'
import { dishes, locales, pages, content } from '../src/data/content.js'
import { gallery } from '../src/data/visuals.js'
const host = process.env.QA_URL || 'http://127.0.0.1:4173'
const results = []
for (const engine of [chromium, webkit]) {
  const b = await engine.launch()
  try {
    const context = await b.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true })
    const p = await context.newPage()
    p.setDefaultTimeout(4500)
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    const check = async (name) => {
      if (engine !== chromium) return
      await p.screenshot({
        path: 'reports/screenshots/' + name + '.jpg',
        animations: 'disabled',
        quality: 90,
      })
    }
    for (const [i, lang] of locales.entries()) {
      const next = locales[(i + 1) % locales.length]
      const url = host + '/' + lang + '/'
      await p.goto(url)
      await p.setViewportSize({ width: 1440, height: 900 })
      for (const slug of pages.slice(1)) {
        await p.locator('header nav a[href="/' + lang + '/' + slug + '"]').click()
        await p.waitForURL(url + slug)
      }
      await p.locator('header .brand').click()
      await p.waitForURL(url)
      for (const id of ['hummus', 'tea', 'mixed-grill']) {
        await p.locator('.pin-' + id).click()
        await p.locator('.detail[open]').waitFor()
        assert.equal(await p.locator('#dish-name').innerText(), dishes[id].names[lang])
        await p.goBack()
        await p.waitForURL(url)
      }
      await p.locator('.pick').nth(1).click()
      assert.ok(
        (await p.locator('.focus .textlink').getAttribute('href')).includes('dish=kavurma-pide'),
      )
      await p.locator('.tea button').last().click()
      await p.locator('.tea .kunefe').waitFor()
      await p.locator('.tea .links a').first().click()
      await p.waitForURL(/category=desserts/)
      await p.setViewportSize({ width: 390, height: 844 })
      await p.locator('select').selectOption('grill')
      await p.locator('#mixed-grill').tap()
      await p.locator('.detail .guests button').last().tap()
      await p.locator('.detail .locale button').click()
      await p.locator('.detail .locale a[lang=' + next + ']').click()
      await p.waitForURL('**/' + next + '/menu?**')
      assert.equal(await p.locator('#dish-name').innerText(), dishes['mixed-grill'].names[next])
      assert.equal(await p.locator('.detail .total strong').innerText(), content(next).money(49))
      await p.reload()
      await p.locator('.detail[open]').waitFor()
      if (i === 0) await check('dish-mobile')
      await p.locator('.related button').first().click()
      await p.waitForURL(/dish=adana/)
      await p.keyboard.press('Escape')
      await p.waitForURL(/dish=mixed-grill/)
      await p.goto(url + 'atmosphere')
      const opener = p.locator('.gallery button').first()
      await opener.focus()
      await p.keyboard.press('Enter')
      await p.locator('.lightbox[open]').waitFor()
      for (const name of gallery) {
        await p.locator('.lightbox .' + name + ' img').evaluate((el) => el.decode())
        await p.keyboard.press('ArrowRight')
      }
      await p.locator('.lightbox .sharing').waitFor()
      await p.keyboard.press('ArrowLeft')
      await p.locator('.lightbox .kunefe').waitFor()
      if (i === 0 && engine === chromium) {
        await check('gallery-mobile')
        const audit = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        assert.deepEqual(
          audit.violations.map((v) => v.id),
          [],
        )
      }
      await p.keyboard.press('Escape')
      await p.locator('.lightbox[open]').waitFor({ state: 'detached' })
      assert.ok(await opener.evaluate((el) => document.activeElement === el))
      await p.locator('header .locale button').click()
      await p.locator('header .locale a[lang=' + next + ']').click()
      await p.waitForURL('**/' + next + '/atmosphere')
      results.push([
        engine.name(),
        lang,
        next,
        'navigation, hero pins, discovery, tea, touch category, translated dish, reload, related item, gallery keyboard and focus',
      ])
      console.log(results.at(-1))
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
}
writeFileSync('reports/experience.json', JSON.stringify(results, null, 2))
