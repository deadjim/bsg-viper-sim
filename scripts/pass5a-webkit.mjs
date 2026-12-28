// Optional cross-engine touch test. Run npm run build, install Playwright WebKit
// and then run node scripts/pass5a-webkit.mjs ROUND. No CDP or input injection
// inside the application. Only the Playwright touchscreen drives the sortie.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { webkit, devices } from 'playwright'
import { preview } from 'vite'

const round = process.argv[2]
assert.match(round || '', /^[1-5]$/, 'Usage: node scripts/pass5a-webkit.mjs ROUND')
const dir = (process.env.PASS5B ? 'verification/pass5b-round-' : process.env.PASS5A2 ? 'verification/pass5a2-round-' : 'verification/pass5a-round-') + round + '/eyes'
mkdirSync(dir, { recursive: true })
const base = '/bsg-viper-sim/'
const server = await preview({ base, preview: { host: '127.0.0.1', port: 4332 } })
const report = {
  start: new Date(),
  accelerated: false,
  idealAim: false,
  navigations: [],
  errors: [],
  steps: [],
}
const record = (type, ...args) => {
  report.errors.push([type, ...args])
  console.error(type, ...args)
  process.exitCode = 1
}
const landscape = { width: 844, height: 390 },
  portrait = { width: 390, height: 844 }
let browser, page, trace
try {
  browser = await webkit.launch()
  report.browser = 'WebKit ' + browser.version()
  page = await browser.newPage({
    userAgent: devices['iPhone 13'].userAgent,
    isMobile: true,
    hasTouch: true,
    viewport: landscape,
    deviceScaleFactor: 2,
  })
  page.setDefaultTimeout(90000)
  page.on('pageerror', (e) => record('page', e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') record('console', m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) record('http', r.url(), r.status())
  })
  page.on('requestfailed', (r) => record('request', r.url(), r.failure()))
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) report.navigations.push(f.url())
  })
  const root = new URL(base, server.resolvedUrls.local[0]).href
  await page.goto(root + '?telemetry')
  await page.waitForURL(root + 'mobile.html?telemetry')
  const until = async (fn, arg, timeout = 90000) =>
    (await page.waitForFunction(fn, arg, { timeout })).dispose()
  const tap = (id) => page.locator('#' + id).tap({ timeout: 10000 })
  await until(() => window.viper?.frames >= 3)
  trace = await page.evaluateHandle(() => {
    const canvas = document.querySelector('#view')
    const gl = canvas.getContext('webgl2')
    const data = { events: [], frames: [], lost: false, renderer: gl.getParameter(gl.RENDERER) }
    canvas.addEventListener('webglcontextlost', () => (data.lost = true))
    document.addEventListener(
      'pointerdown',
      (e) => data.events.push({ type: e.pointerType, trusted: e.isTrusted, id: e.target.id }),
      true,
    )
    function frame() {
      data.frames.push({
        at: performance.now(),
        phase: window.viper.phase,
        same: canvas === document.querySelector('#view'),
        scrollX,
        scrollY,
        zoom: visualViewport.scale,
        position: window.assault?.camera || window.viper.position,
      })
      requestAnimationFrame(frame)
    }
    frame()
    return data
  })
  const stage = async (phase, ids = [], rotate) => {
    await until((p) => window.viper.phase === p, phase)
    if (rotate) {
      await page.setViewportSize(rotate)
      await until(
        ({ width, height }) =>
          innerWidth === width &&
          innerHeight === height &&
          document.querySelector('#hud').width === width * 2 &&
          matchMedia('(orientation:portrait)').matches === height > width,
        rotate,
        5000,
      )
    }
    const step = await page.evaluate((ids) => {
      const controls = ids.map((id) => {
        const el = document.getElementById(id)
        const { x, y, width, height } = el.getBoundingClientRect()
        return {
          id,
          x: x + width / 2,
          y: y + height / 2,
          width,
          height,
          hit: el.contains(document.elementFromPoint(x + width / 2, y + height / 2)),
        }
      })
      return { controls, dimensions: [innerWidth, innerHeight], v: window.viper, a: window.assault }
    }, ids)
    report.steps.push(step)
    console.log(new Date().toISOString().slice(11, 19), report.browser, phase, step.dimensions)
    const path = dir + '/webkit-' + (report.steps.length > 10 ? 'orbit' : phase) + '.png'
    // Shoot as soon as we are on foot, before a slow screenshot can let
    // the first Centurion walk out of the fixed sight.
    if (phase !== 'ground') await page.screenshot({ path, scale: 'css', timeout: 15000 })
    assert.equal(step.v.phase, phase)
    for (const c of step.controls) assert(c.hit && c.width >= 44 && c.height >= 44, JSON.stringify(c))
    return step
  }
  await stage('idle', ['launch', 'assault'])
  await tap('launch')
  await stage('launch')
  await until(() => window.viper.phase === 'flight' && !document.querySelector('#orbital').hidden)
  await stage('flight', ['navPlanet', 'approach', 'fire', 'turbo', 'stick'], portrait)
  await tap('navPlanet')
  await tap('navPlanet')
  assert.equal(await page.evaluate(() => window.viper.selected), 'carillon')
  await tap('approach')
  await stage('entry', ['assist'])
  await tap('assist')
  const descent = await stage('landing', [], landscape)
  assert(descent.a.landing.auto)
  const down = await stage('touchdown')
  assert.equal(down.a.landing.altitude, 0)
  const foot = await stage('ground', ['trigger', 'cycle', 'hop', 'board', 'padMove'])
  assert(foot.a.canBoard && foot.a.fired[0] === 0 && foot.a.planet === 'carillon')
  const trigger = foot.controls.find((c) => c.id === 'trigger')
  for (let i = 0; i < 5; i++) {
    await page.touchscreen.tap(trigger.x, trigger.y)
    const t = await page.evaluate(() => window.assault.time)
    await until((t) => window.assault.kills > 0 || window.assault.time > t + 0.22, t)
    if (await page.evaluate(() => window.assault.kills > 0)) break
  }
  report.combat = await page.evaluate(() => window.assault)
  await page.screenshot({ path: dir + '/webkit-ground.png', scale: 'css', timeout: 15000 })
  assert(report.combat.kills > 0)
  await tap('board')
  await stage('boarding')
  await stage('boarded', ['lift'], portrait)
  await tap('lift')
  await stage('liftoff')
  await until(() => window.viper.phase === 'flight' && !document.querySelector('#orbital').hidden)
  const orbit = await stage('flight', ['navPlanet', 'approach'])
  await until((t) => window.viper.time > t + 1, orbit.v.time)
  const end = (report.end = await page.evaluate(() => window.viper))
  assert(
    end.phase === 'flight' &&
      end.distance > orbit.v.distance &&
      !end.turbo &&
      !end.cruise &&
      !end.completed.length,
  )
  assert.equal(await page.evaluate(() => document.querySelector('#view').getContext('webgl2').getError()), 0)
  assert.equal(report.navigations.length, 2)
  const { events, frames, lost } = await trace.jsonValue()
  assert(!lost && events.length >= 8 && events.every((e) => e.type === 'touch' && e.trusted))
  assert(frames.every((f) => f.same && !f.scrollX && !f.scrollY && f.zoom === 1))
  const phases = frames.filter((f, i) => frames[i - 1]?.phase !== f.phase).map((f) => f.phase)
  assert.equal(
    phases.join(' '),
    'idle launch flight entry landing touchdown ground boarding boarded liftoff flight',
  )
} catch (e) {
  record('harness', e.stack)
  await page?.screenshot({ path: dir + '/webkit-failure.png', scale: 'css', timeout: 8000 }).catch(() => {})
} finally {
  try {
    if (trace) report.trace = await trace.jsonValue()
  } catch (e) {
    record('trace', e.message)
  }
  report.finish = new Date()
  writeFileSync(dir + '/webkit.json', JSON.stringify(report, null, 2) + '\n')
  console.log(report.browser, report.steps.length, 'stages,', report.errors.length, 'errors')
  await browser?.close()
  await server.close()
}
