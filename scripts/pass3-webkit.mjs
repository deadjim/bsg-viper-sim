// Optional WebKit smoke test, including the same subdirectory as GitHub Pages.
// Install with npx playwright install --with-deps webkit before running.
import assert from 'node:assert/strict'
import { webkit } from 'playwright'
import { preview } from 'vite'

const base = '/bsg-viper-sim/'
const server = await preview({ base, preview: { host: '127.0.0.1', port: 4195 } })
const browser = await webkit.launch()
try {
  const page = await browser.newPage({
    isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    viewport: { width: 844, height: 390 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  })
  page.setDefaultTimeout(60000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push([r.url(), r.status()]) })
  page.on('requestfailed', r => errors.push([r.url(), r.failure()]))
  const root = new URL(base, server.resolvedUrls.local[0]).href
  await page.goto(root + '?telemetry')
  await page.waitForURL(root + 'mobile.html?telemetry')
  await page.waitForFunction(() => window.viper?.frames > 2)
  console.log('WebKit', browser.version(), page.url())
  await page.tap('#launch')
  await page.waitForFunction(() => window.viper.phase === 'flight')
  await page.tap('#film')
  await page.waitForFunction(() => window.viper.film)
  for (const [width, height] of [[844,390], [390,844], [932,430]]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(width => document.querySelector('#hud').width === width * 2, width)
    const layout = await page.evaluate(() => {
      const hud = document.querySelector('#hud')
      const controls = ['stick', 'fire', 'turbo', 'throttle', 'roll-left', 'roll-right', 'camera', 'restart', 'help']
      return {
        viewport: [innerWidth, innerHeight], hud: [hud.width, hud.height],
        gl: document.querySelector('#view').getContext('webgl2').getError(),
        phase: window.viper.phase, scroll: [scrollX, scrollY], scale: visualViewport.scale,
        blocked: controls.filter(id => {
          const node = document.getElementById(id)
          const {x, y, width, height} = node.getBoundingClientRect()
          const zone = id === 'stick' ? document.querySelector('#steer') : node
          return !zone.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        })
      }
    })
    console.log(layout)
    assert.deepEqual(layout.blocked, [])
    assert.deepEqual(layout.viewport, [width, height])
    assert.deepEqual(layout.scroll, [0, 0])
    assert.equal(layout.scale, 1)
    assert.equal(layout.gl, 0)
    assert.equal(layout.phase, 'flight')
  }
  await page.tap('#help')
  await page.tap('#manual .switch')
  await page.waitForURL(root + 'index.html?desktop')
  await page.tap('#help')
  await page.tap('#manual .switch')
  await page.waitForURL(root + 'mobile.html')
  await page.waitForSelector('#launch')
  console.log('Mobile → desktop → mobile', page.url(), { errors })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
