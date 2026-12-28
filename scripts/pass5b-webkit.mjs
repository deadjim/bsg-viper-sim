// npm run build && node scripts/pass5b-webkit.mjs ROUND [--planet]
// Native Playwright WebKit taps, normal game speed, no application state writes.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { devices, webkit } from 'playwright'
import { preview } from 'vite'

const [round, ...flags] = process.argv.slice(2)
assert(
  /^[1-5]$/.test(round) && flags.every((flag) => flag === '--planet'),
  'Usage: node scripts/pass5b-webkit.mjs ROUND [--planet]',
)
const planet = flags.includes('--planet')
const output = 'verification/pass5b-round-' + round + '/eyes/webkit-deck' + (planet ? '-planet' : '')
mkdirSync(output, { recursive: true })
const server = process.env.PASS5B_BASE
  ? null
  : await preview({ base: '/', preview: { host: '127.0.0.1', port: 4334 } })
const base = process.env.PASS5B_BASE || server.resolvedUrls.local[0]
const report = {
  start: new Date(),
  accelerated: false,
  assist:
    'Deck plan quick walk and one-tap Galactica landing' + (planet ? ', Kobol cruise and auto-land' : ''),
  steps: [],
  controls: [],
  errors: [],
  navigations: [],
}
const save = () => writeFileSync(output + '/report.json', JSON.stringify(report, null, 2) + '\n')
const error = (type, ...details) => {
  report.errors.push([type, ...details])
  console.error(type, ...details)
  process.exitCode = 1
}
function observe() {
  const canvas = document.getElementById('view')
  const gl = canvas.getContext('webgl2')
  const data = { frames: [], events: [], renderer: gl.getParameter(gl.RENDERER), lost: false }
  canvas.addEventListener('webglcontextlost', () => {
    data.lost = true
  })
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) {
    document.addEventListener(
      type,
      (e) => {
        data.events.push({
          type,
          pointer: e.pointerType,
          id: e.target.id,
          trusted: e.isTrusted,
          at: performance.now(),
        })
      },
      true,
    )
  }
  function frame() {
    const { phase, recovery, deck, frames, time, disembarking } = window.viper
    data.frames.push({
      at: performance.now(),
      phase,
      frames,
      time,
      disembarking,
      area: deck?.area,
      walking: deck?.walking,
      camera: phase === 'ship' ? deck.camera : window.assault?.camera || window.viper.position,
      recovery,
      same: canvas === document.getElementById('view'),
      scrollX,
      scrollY,
      scale: visualViewport.scale,
    })
    requestAnimationFrame(frame)
  }
  frame()
  return data
}
function timings(frames) {
  const groups = {}
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1],
      b = frames[i]
    if (a.phase !== b.phase) continue
    const samples = (groups[b.phase] ??= [])
    samples.push(b.at - a.at)
  }
  return Object.fromEntries(
    Object.entries(groups).map(([phase, samples]) => {
      samples.sort((a, b) => a - b)
      const at = (q) => Math.round(samples[Math.floor(q * samples.length)])
      return [
        phase,
        { count: samples.length, medianMs: at(0.5), p95Ms: at(0.95), maxMs: Math.round(samples.at(-1)) },
      ]
    }),
  )
}
// Check the middle of the compositor screenshot, away from HTML controls.
// A canvas cleared during a handoff can still have a perfectly visible HUD.
async function sceneRange(png) {
  const image = new Image()
  image.src = 'data:image/png;base64,' + png
  await image.decode()
  const sample = document.createElement('canvas')
  sample.width = 48
  sample.height = 24
  const ctx = sample.getContext('2d')
  ctx.drawImage(
    image,
    image.width * 0.25,
    image.height * 0.25,
    image.width * 0.5,
    image.height * 0.5,
    0,
    0,
    sample.width,
    sample.height,
  )
  const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data
  const levels = []
  for (let i = 0; i < pixels.length; i += 4) levels.push((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3)
  return Math.round(Math.max(...levels) - Math.min(...levels))
}
const landscape = { width: 844, height: 390 }
const portrait = { width: 390, height: 844 }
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
  page.on('pageerror', (e) => error('page', e.stack || e.message))
  page.on('crash', () => error('crash'))
  page.on('console', (m) => {
    if (m.type() === 'error') error('console', m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) error('http', r.url(), r.status())
  })
  page.on('requestfailed', (r) => error('request', r.url(), r.failure()))
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) report.navigations.push(f.url())
  })
  const until = async (fn, arg) => (await page.waitForFunction(fn, arg)).dispose()
  const phase = (p) => until((p) => window.viper.phase === p, p)
  const rotate = async (size) => {
    await page.setViewportSize(size)
    await until(
      ({ width, height }) =>
        innerWidth === width && innerHeight === height && document.getElementById('hud').width === width * 2,
      size,
    )
  }
  const inspect = async (id) => {
    const control = page.locator('#' + id)
    await control.waitFor({ state: 'visible', timeout: 15000 })
    const box = await control.evaluate((el) => {
      const { left, top, width, height, right, bottom } = el.getBoundingClientRect()
      return {
        id: el.id,
        text: el.innerText,
        width,
        height,
        left,
        top,
        viewport: [innerWidth, innerHeight],
        inside: left >= -0.5 && top >= -0.5 && right <= innerWidth + 0.5 && bottom <= innerHeight + 0.5,
        hit: el.contains(document.elementFromPoint(left + width / 2, top + height / 2)),
      }
    })
    report.controls.push(box)
    if (!box.hit || !box.inside || box.width < 44 || box.height < 44) error('control', box)
    return control
  }
  const tap = async (id) => (await inspect(id)).tap({ timeout: 15000 })
  // The orbit labels and CSS button highlights paint after the tap handler.
  const painted = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  const snap = async (label) => {
    const v = await page.evaluate(() => window.viper)
    report.steps.push({ label, at: new Date(), viewport: page.viewportSize(), v })
    console.log(new Date().toISOString(), label, v.phase, v.deck?.area || '')
    save()
    const png = await page.screenshot({ path: output + '/' + label + '.png', scale: 'css', timeout: 20000 })
    const range = await page.evaluate(sceneRange, png.toString('base64'))
    report.steps.at(-1).sceneRange = range
    if (range < 8) error('blank screenshot', label, range)
    return v
  }
  const walk = async (area) => {
    await tap('deckChart')
    await tap('walk-' + area)
    await until((area) => window.viper.deck?.walking === area || window.viper.deck?.area === area, area)
    await until(() => window.viper.deck?.mode === 'walk' && !window.viper.deck.walking)
    const v = await snap(area)
    assert.equal(v.deck.area, area)
  }
  const root = new URL('?telemetry', base).href
  const mobile = new URL('mobile.html?telemetry', base).href
  await page.goto(root)
  await page.waitForURL(mobile)
  await until(() => window.viper?.frames >= 3)
  trace = await page.evaluateHandle(observe)
  await snap('title')
  await tap('explore')
  await phase('ship')
  const start = await snap('explore')
  assert.equal(start.deck.area, 'landing')
  await walk('ready')
  await tap('deckUse')
  await tap('brief-kobol')
  await painted()
  assert.equal(await page.locator('#brief-kobol').getAttribute('aria-pressed'), 'true')
  await snap('briefing')
  await tap('lockTarget')
  await until(() => window.viper.deck?.target === 'kobol')
  await rotate(portrait)
  await walk('landing')
  await tap('deckUse')
  await phase('launch')
  await snap('tube')
  await until(() => window.viper.phase === 'flight' && !document.getElementById('orbital').hidden)
  const space = await snap('space')
  assert.equal(space.selected, 'kobol')
  assert(space.raiders > 0 && space.speed > 0)
  if (planet) {
    await tap('fire')
    await until((n) => window.viper.shots > n, space.shots)
    await tap('approach')
    await phase('entry')
    await tap('assist')
    await phase('landing')
    await snap('kobol-landing')
    await phase('touchdown')
    report.touchdown = await page.evaluate(() => window.assault.landing)
    assert(report.touchdown.auto && report.touchdown.altitude === 0)
    await phase('ground')
    // Fire before taking the screenshot so the advancing soldier is still in the sights.
    const trigger = await inspect('trigger')
    const point = await trigger.boundingBox()
    for (let i = 0; i < 5; i++) {
      await page.touchscreen.tap(point.x + point.width / 2, point.y + point.height / 2)
      const t = await page.evaluate(() => window.assault.time)
      await until((t) => window.assault.kills > 0 || window.assault.time > t + 0.22, t)
      if (await page.evaluate(() => window.assault.kills > 0)) break
    }
    report.combat = await page.evaluate(() => window.assault)
    await snap('kobol-combat')
    assert.equal(report.combat.planet, 'kobol')
    assert(report.combat.canBoard && report.combat.kills > 0)
    await tap('board')
    await phase('boarded')
    await tap('lift')
    await phase('liftoff')
    await snap('kobol-liftoff')
    await until(() => window.viper.phase === 'flight' && !document.getElementById('orbital').hidden)
    const orbit = await snap('orbit')
    assert.equal(orbit.selected, 'kobol')
    assert.deepEqual(orbit.completed, space.completed)
    assert(!orbit.turbo && !orbit.cruise)
  }
  for (let i = 0; i < 4 && !(await page.evaluate(() => window.viper.selected === 'galactica')); i++) {
    await tap('navPlanet')
  }
  await painted()
  const target = await snap('target')
  assert.equal(target.selected, 'galactica')
  assert.match(await page.locator('#approach').innerText(), /land on galactica/i)
  await tap('approach')
  await phase('recovery')
  await inspect('autoLand')
  await rotate(landscape)
  await until(() => window.viper.recovery?.stage === 'final')
  const final = await snap('runway')
  assert(final.recovery.auto)
  await until(() => window.viper.recovery?.stage === 'locked')
  const down = await snap('touchdown')
  assert.equal(down.recovery.altitude, 0)
  if ('disembarking' in down) {
    await until(() => window.viper.disembarking > 0.4 || window.viper.phase === 'ship')
    const stairs = await snap('stairs')
    assert(stairs.disembarking > 0 && stairs.disembarking < 1)
  }
  await phase('ship')
  const deck = await snap('disembark')
  assert.equal(deck.deck.area, 'landing')
  assert.match(deck.deck.action, /board viper/i)
  assert.deepEqual(deck.completed, space.completed)
  await painted()
  await snap('parked')
  await inspect('deckUse')
  await walk('bridge')
  assert.deepEqual(report.navigations, [root, mobile])
  assert.equal(await page.evaluate(() => document.getElementById('view').getContext('webgl2').getError()), 0)
  const { frames, events, lost } = await trace.jsonValue()
  assert(!lost && frames.every((f) => f.same && !f.scrollX && !f.scrollY && f.scale === 1))
  assert(events.filter((e) => e.type === 'pointerdown').length >= 13)
  assert(events.every((e) => e.trusted && e.pointer === 'touch' && e.type !== 'pointercancel'))
  const sortie = ['entry', 'landing', 'touchdown', 'ground', 'boarding', 'boarded', 'liftoff', 'flight']
  assert.deepEqual(
    frames.filter((f, i) => frames[i - 1]?.phase !== f.phase).map((f) => f.phase),
    ['idle', 'ship', 'launch', 'flight', ...(planet ? sortie : []), 'recovery', 'ship'],
  )
  assert(frames.some((f) => f.recovery?.canopy === 1))
  if ('disembarking' in down) {
    const exit = frames.filter((f) => f.disembarking > 0)
    assert(exit.length > 1 && exit[0].disembarking < 0.1 && exit.at(-1).disembarking > 0.9)
    assert(exit.every((f, i) => !i || f.disembarking >= exit[i - 1].disembarking))
  }
  report.walks = {}
  for (const area of ['ready', 'landing', 'bridge']) {
    const path = frames.filter((f) => f.walking === area)
    assert(path.some((f) => f.area === 'corridor'), 'Corridor traversal to ' + area)
    const steps = path.slice(1).map((f, i) => Math.hypot(...f.camera.map((x, j) => x - path[i].camera[j])))
    const travel = steps.reduce((sum, step) => sum + step, 0)
    const maxStep = Math.max(...steps)
    report.walks[area] = { frames: path.length, durationMs: path.at(-1).at - path[0].at, travel, maxStep }
    assert(travel > 1 && maxStep < 2, 'Continuous walk to ' + area)
  }
} catch (e) {
  error('harness', e.stack)
  await page?.screenshot({ path: output + '/failure.png', scale: 'css', timeout: 8000 }).catch(() => {})
} finally {
  try {
    if (trace) {
      report.trace = await trace.jsonValue()
      report.timings = timings(report.trace.frames)
      console.table(report.timings)
    }
  } catch (e) {
    error('trace', e.message)
  }
  report.finish = new Date()
  report.result = report.errors.length ? 'FAIL' : 'PASS'
  save()
  console.log(report.browser, report.result, report.steps.length, 'steps,', report.errors.length, 'errors')
  await browser?.close()
  await server?.close()
}
