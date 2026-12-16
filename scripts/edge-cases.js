import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { content, locales } from '../src/data/content.js'
const host = process.env.QA_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch()
const p = await browser.newPage({ timezoneId: 'America/Los_Angeles' })
p.setDefaultTimeout(4000)
const checks = []
try {
  await p.clock.install({ time: new Date('2026-11-30T09:00Z') })
  await p.goto(host + '/en/')
  for (const [stamp, expected] of Object.entries({
    '2026-11-30T21:59': 'hidden',
    '2026-12-01T10:00': 'now',
    '2026-12-01T14:00': 'schedule',
    '2026-12-04T11:00': 'schedule',
    '2027-01-01T00:00': 'hidden',
  })) {
    await p.clock.setSystemTime(new Date(stamp + 'Z'))
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await p.waitForTimeout(80)
    const result = (await p.locator('.lunch').count())
      ? (await p.locator('.lunch strong').count())
        ? 'now'
        : 'schedule'
      : 'hidden'
    assert.equal(result, expected)
    checks.push([stamp, result])
  }
  await p.setViewportSize({ width: 320, height: 640 })
  for (const lang of locales) {
    await p.goto(host + '/' + lang + '/')
    await p.locator('.welcome .button').first().click()
    await p.waitForURL(host + '/' + lang + '/menu')
    await p.locator('input').fill('zzzzz')
    await p.getByText(content(lang).empty).waitFor()
    await p.locator('.clear').click()
    await p.locator('#breakfast-platter').click()
    await p.locator('.detail[open]').waitFor()
    for (let n = 0; n < 9; n++) {
      await p.keyboard.press('Tab')
      assert.ok(
        await p.evaluate(
          () =>
            document.activeElement === document.body ||
            document.activeElement.closest('dialog') !== null,
        ),
      )
    }
    await p.keyboard.press('Escape')
    await p.waitForFunction(() => document.activeElement.id === 'breakfast-platter')
    await p.locator('.mobile-nav').click()
    await p.locator('.drawer nav a').nth(1).click()
    await p.waitForURL(host + '/' + lang + '/story')
    await p.locator('.story .textlink').click()
    await p.waitForURL('**/#sofra')
    await p.waitForFunction(
      () => Math.abs(document.querySelector('#sofra').getBoundingClientRect().top) < 3,
    )
    await p.locator('#sofra .toggle button').last().click()
    await p.locator('#sofra .guests button').last().click()
    await p.reload()
    await p.locator('#sofra .toggle button:last-child[aria-pressed=true]').waitFor()
    assert.equal(await p.locator('#sofra .guests button[aria-pressed=true]').innerText(), '4')
    checks.push(lang + ' small-screen navigation, dialog focus cycle, history and reload')
  }
  await p.route('**/assets/food/**', (r) => r.abort())
  await p.goto(host + '/en/')
  await p.locator('.spread.unavailable').waitFor({ state: 'attached' })
  await p.locator('.welcome .button').first().click()
  await p.locator('input').fill('manti')
  await p.locator('#manti').waitFor()
  checks.push('intentional artwork failure and menu fallback')
  console.log(checks)
  writeFileSync('reports/edge-cases.json', JSON.stringify(checks, null, 2))
} finally {
  await browser.close()
}
