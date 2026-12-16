import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const host = process.env.QA_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch()
const config = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
}
const network = {
  offline: false,
  latency: 150,
  downloadThroughput: 1600000 / 8,
  uploadThroughput: 750000 / 8,
}
const report = { version: browser.version(), config, network, cpu: 4, tests: [] }
try {
  for (const i of [1, 2, 3]) {
    const context = await browser.newContext(config)
    const p = await context.newPage()
    const cdp = await context.newCDPSession(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', network)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: report.cpu })
    await p.addInitScript(() => {
      window.metrics = { lcp: 0, shiftSum: 0, longTasks: [], events: [] }
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask', 'event']) {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') {
              window.metrics.lcp = e.startTime
              window.metrics.lcpElement = e.element?.tagName
            }
            if (type === 'layout-shift' && !e.hadRecentInput) window.metrics.shiftSum += e.value
            if (type === 'longtask') window.metrics.longTasks.push(Math.round(e.duration))
            if (type === 'event' && e.interactionId) window.metrics.events.push(e.duration)
          }
        }).observe({ type, buffered: true, durationThreshold: 16 })
      }
    })
    await p.goto(host + '/lv/', { waitUntil: 'networkidle' })
    await p.waitForTimeout(1000)
    const resources = await p.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map(
        (e) => [e.name.split('/').pop(), e.transferSize],
      ),
    )
    await p.locator('.toggle button').last().tap()
    await p.locator('.guests button').last().tap()
    await p.waitForTimeout(700)
    const metrics = await p.evaluate(() => window.metrics)
    report.tests.push({ run: i, resources, bytes: resources.reduce((a, r) => a + r[1], 0), ...metrics })
    console.log(report.tests.at(-1))
    await context.close()
  }
  writeFileSync('reports/performance.json', JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
