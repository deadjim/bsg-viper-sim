// Run alone after the browser suites to separate cold-start, drop and combat costs.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const round = process.argv[2]
assert(/^[1-6]$/.test(round), 'Usage: node scripts/pass4-timing.mjs N')
const dir = 'verification/pass4-round-' + round + '/playtest'
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4299 } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 852, height: 393 } : { width: 1440, height: 900 }
    const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 })
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', e => errors.push(e.stack || e.message))
    page.on('requestfailed', r => errors.push([r.url(), r.failure()]))
    page.on('response', r => { if (r.status() >= 400) errors.push([r.url(), r.status()]) })
    await page.goto(server.resolvedUrls.local[0] + (mobile ? 'mobile.html' : '') + '?assault=caprica&telemetry')
    await page.waitForSelector('#drop')
    // Start measuring before deploying. Observe immediately after each game frame.
    const trace = await page.evaluateHandle(() => {
      const result = { click: 0, frames: [] }
      const observe = raf => {
        const { frames: n, drop, time } = window.assault
        result.frames.push({ n, drop, time, at: performance.now(), raf })
        if (time < 1.8) requestAnimationFrame(observe)
      }
      const button = document.querySelector('#drop')
      button.addEventListener('click', () => { result.click = performance.now() }, true)
      button.addEventListener('click', () => requestAnimationFrame(observe))
      return result
    })
    await page.locator('#drop')[mobile ? 'tap' : 'click']()
    await page.waitForFunction(() => window.assault.time > 1.85, null, { timeout: 60000 })
    const { click, frames } = await trace.jsonValue()
    const start = frames.findLast(f => f.drop === frames[0].drop)
    const end = frames.find(f => !f.drop)
    const active = frames.filter(f => f.time > 0)
    const times = active.slice(1).map((f, i) => f.at - active[i].at).sort((a, b) => a - b)
    const result = {
      viewport, renderer: 'SwiftShader', browser: browser.version(),
      initialCountdown: frames[0].drop, clickToFirstFrameMs: frames[0].at - click,
      clickToLandingMs: end.at - click, descentMs: end.at - start.at,
      animationClockMs: end.raf - start.raf, dropFrames: end.n - start.n,
      medianFrameMs: times[Math.floor(times.length * .5)],
    }
    console.log(result)
    writeFileSync(dir + '/drop-' + (mobile ? 'mobile' : 'desktop') + '.json',
      JSON.stringify({ ...result, click, frames }, null, 2) + '\n')
    // This probe runs after timing. Test interruption, independent of normal lifts.
    if (mobile) {
      const cdp = await page.context().newCDPSession(page)
      const points = await page.evaluate(() => ['padMove', 'trigger'].map((name, i) => {
        const b = document.getElementById(name).getBoundingClientRect()
        return { id: i + 1, x: b.x + b.width / 2, y: b.y + b.height / 2 }
      }))
      const canceled = await page.evaluateHandle(() => {
        const events = []
        for (const type of ['pointercancel', 'lostpointercapture']) {
          document.addEventListener(type, e => events.push({ type, id: e.pointerId, trusted: e.isTrusted }), true)
        }
        return events
      })
      const read = () => page.evaluate(() => window.assault)
      const wait = t => page.waitForFunction(t => window.assault.time > t, t)
      const before = await read()
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points })
      points[0].y -= 40
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points })
      await wait(before.time + .55)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
      const release = await read()
      await wait(release.time + .4)
      const settled = await read()
      const events = await canceled.jsonValue()
      const pass = release.fired[0] > before.fired[0] && release.player[2] < before.player[2] &&
        settled.fired[0] === release.fired[0] && settled.player[2] === release.player[2] &&
        events.filter(e => e.type === 'pointercancel' && e.trusted).length === 2
      console.log('Simultaneous movement and trigger cancellation', pass, events)
      writeFileSync(dir + '/cancellation.json', JSON.stringify({ before, release, settled, events, pass }, null, 2) + '\n')
      if (!pass) process.exitCode = 1
    }
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
  console.log('Errors', errors)
  if (errors.length) process.exitCode = 1
}
