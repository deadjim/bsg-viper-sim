// Run after npm run build. No plate cameras, synthetic clock, or simulator commands.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { Quaternion } from 'three'

const round = process.argv[2]
assert(/^[1-9]\d*$/.test(round), 'Usage: node scripts/eyes.mjs N')
assert(existsSync('dist/index.html'), 'Run npm run build first')
const dir = process.argv[3] ?? 'verification/round-' + round + '/playtest'
mkdirSync(dir, { recursive: true })
const save = (name, value) => writeFileSync(dir + '/' + name, JSON.stringify(value, null, 2) + '\n')
const viewport = { width: 1440, height: 900 }
const errors = { console: [], page: [], request: [], script: [] }
const checks = []
function check(name, pass, details) {
  checks.push({ name, pass, details })
  console.log(pass ? 'PASS' : 'FAIL', name, details ?? '')
  if (!pass) process.exitCode = 1
}

function stats(frames) {
  const sorted = frames.map((f) => f.ms).sort((a, b) => a - b)
  if (!sorted.length) return null
  const mean = sorted.reduce((sum, ms) => sum + ms, 0) / sorted.length
  const percentile = (p) => sorted[Math.ceil(p * sorted.length) - 1]
  return {
    samples: sorted.length,
    fps: 1000 / mean,
    mean,
    median: percentile(0.5),
    p95: percentile(0.95),
    max: sorted.at(-1),
  }
}

const server = await preview({ preview: { host: '127.0.0.1', port: 4189 } })
let browser, trace
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
  })
  const page = await browser.newPage({ viewport })
  page.setDefaultTimeout(120000)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.console.push({ message: m.text(), location: m.location() })
  })
  page.on('pageerror', (e) => errors.page.push(e.stack || String(e)))
  page.on('crash', () => errors.page.push('Page crashed'))
  page.on('requestfailed', (r) => errors.request.push([r.url(), r.failure()]))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.request.push([r.url(), r.status()])
  })
  await page.goto(server.resolvedUrls.local[0] + '?telemetry')
  const read = () => page.evaluate(() => window.viper)
  async function until(predicate, arg) {
    const result = await page.waitForFunction(predicate, arg)
    await result.dispose()
  }
  await until(() => window.viper?.frames >= 4)
  await page.evaluate(() => document.fonts.ready)
  const idle = await read()
  check('Keyboard standby', idle.mode === 'keyboard' && idle.phase === 'idle' && !idle.film)
  // Observe immediately after the app's render callback. Copy both live canvases
  // before the WebGL drawing buffer is cleared, without altering the page.
  trace = await page.evaluateHandle(() => {
    const frames = [],
      events = [],
      pngs = []
    const capture = document.createElement('canvas')
    capture.width = innerWidth
    capture.height = innerHeight
    const ctx = capture.getContext('2d')
    const view = document.querySelector('#view'),
      hud = document.querySelector('#hud')
    for (const type of ['keydown', 'keyup']) {
      window.addEventListener(
        type,
        (e) => events.push({ type, code: e.code, at: performance.now(), ...window.viper }),
        true
      )
    }
    let last, nextShot, start
    function observe(raf) {
      const at = performance.now()
      const frame = { raf, at, ms: last === undefined ? null : at - last, ...window.viper }
      frames.push(frame)
      last = at
      if (frame.phase === 'flight') {
        start ??= frame.time
        nextShot ??= start
        if (pngs.length < 10 && frame.time + 0.001 >= nextShot) {
          frame.file = 'combat-' + String(pngs.length + 1).padStart(2, '0') + '.png'
          ctx.drawImage(view, 0, 0, innerWidth, innerHeight)
          ctx.drawImage(hud, 0, 0, innerWidth, innerHeight)
          pngs.push(capture.toDataURL('image/png').split(',')[1])
          nextShot = start + pngs.length * 0.1
        }
      }
      requestAnimationFrame(observe)
    }
    requestAnimationFrame(observe)
    return { frames, events, pngs }
  })

  const kb = page.keyboard
  async function hold(key, seconds) {
    await kb.down(key)
    const before = await trace.evaluate((t) => t.events.at(-1))
    await until((t) => window.viper.time >= t, before.time + seconds)
    await kb.up(key)
    return [before, await trace.evaluate((t) => t.events.at(-1))]
  }
  await kb.press('Space')
  await until(() => window.viper.phase === 'flight')
  const entry = await read()
  check('Launch to live contacts', entry.raiders > 0 && !entry.chase, entry.raiders)
  console.log(
    'Launch ms',
    await trace.evaluate((t) => t.frames.find((f) => f.phase === 'flight').at - t.events[0].at)
  )
  const [, volley] = await hold('Space', 1.25)
  check(
    'Twin shots and confirmed kill',
    volley.shots > 2 && volley.shots % 2 === 0 && volley.kills > 0 && volley.raiders < entry.raiders,
    { shots: volley.shots, kills: volley.kills, hostiles: volley.raiders }
  )
  const cleanStart = volley.frames + 2
  // Measure the local quaternion independent of the previous maneuver.
  for (const [key, axis, sign] of [
    ['w', 0, 1],
    ['s', 0, -1],
    ['a', 1, 1],
    ['d', 1, -1],
    ['q', 2, 1],
    ['e', 2, -1],
  ]) {
    const [before, after] = await hold(key, 0.2)
    const local = new Quaternion()
      .fromArray(before.orientation)
      .invert()
      .multiply(new Quaternion().fromArray(after.orientation))
    const degrees = local
      .toArray()
      .slice(0, 3)
      .map((v) => (2 * Math.asin(v) * 180) / Math.PI)
    check(key + ' signed rotation', degrees[axis] * sign > 0.5 && Math.abs(local.length() - 1) < 1e-6, degrees)
  }
  for (const [key, sign] of [
    ['r', 1],
    ['f', -1],
  ]) {
    const [before, after] = await hold(key, 0.16)
    check(key + ' throttle', (after.throttle - before.throttle) * sign > 0, [before.throttle, after.throttle])
  }
  await kb.down('Space')
  const [before, turbo] = await hold('Shift', 0.34)
  await kb.up('Space')
  check(
    'Boost while firing',
    turbo.speed > before.speed &&
      turbo.boost < before.boost &&
      turbo.fov > before.fov &&
      turbo.shots > before.shots,
    { speed: turbo.speed, boost: turbo.boost, fov: turbo.fov, shots: turbo.shots }
  )
  const cleanEnd = turbo.frames
  async function toggle(key, prop, expected) {
    await kb.press(key)
    const keyFrame = await trace.evaluate((t) => t.events.at(-1).frames)
    await until((n) => window.viper.frames >= n + 2, keyFrame)
    const state = await read()
    check(key + ' ' + prop + '=' + expected, state[prop] === expected)
    return state
  }
  await toggle('c', 'chase', true)
  await page.screenshot({ path: dir + '/chase.png' })
  await toggle('c', 'chase', false)
  await toggle('g', 'film', true)
  await page.screenshot({ path: dir + '/film.png' })
  await toggle('g', 'film', false)
  await toggle('m', 'muted', true)
  await toggle('m', 'muted', false)
  const paused = await toggle('h', 'paused', true)
  await until((n) => window.viper.frames > n, paused.frames)
  check('Pause freezes flight', (await read()).time === paused.time)
  const end = await toggle('h', 'paused', false)
  check(
    'Live keyboard flight resumed',
    end.phase === 'flight' && end.mode === 'keyboard' && end.time > paused.time
  )
  const { frames, events } = await trace.evaluate(({ frames, events }) => ({ frames, events }))
  save('trace.json', { frames, events })
  const start = events.find((e) => e.type === 'keydown' && e.code === 'Space')
  const first = frames.find((f) => f.phase === 'flight')
  const clean = frames.filter(
    (f) => f.frames >= cleanStart && f.frames <= cleanEnd && f.phase === 'flight' && !f.file
  )
  const controls = events
    .filter((e) => e.type === 'keydown')
    .map((e) => {
      const next = frames.find((f) => f.frames > e.frames)
      return { code: e.code, keydownFrame: e.frames, nextCallbackMs: next?.at - e.at }
    })
  const summary = {
    browser: browser.version(),
    viewport,
    renderer: 'SwiftShader',
    launchMs: first.at - start.at,
    launchSimSeconds: first.time - start.time,
    launch: stats(frames.filter((f) => f.phase === 'launch' && f.ms)),
    flightWithoutScreenshots: stats(clean),
    flightSimSeconds: clean.at(-1)?.time - frames.find((f) => f.frames === cleanStart - 1)?.time,
    controls,
    hostileBoltsPeak: Math.max(...frames.map((f) => f.hostileBolts)),
    firstKillFrame: frames.find((f) => f.kills)?.frames,
    combat: frames
      .filter((f) => f.file)
      .map(({ file, frames, time, shots, kills, raiders }) => ({ file, frames, time, shots, kills, raiders })),
  }
  check('Incoming bolts', summary.hostileBoltsPeak > 0, summary.hostileBoltsPeak)
  check('Ten combat captures', summary.combat.length === 10, summary.combat.length)
  console.log(summary.launchMs, 'ms launch', summary.flightWithoutScreenshots)
  save('timing.json', summary)
  for (const [i, shot] of summary.combat.entries()) {
    const png = await trace.evaluate((t, n) => t.pngs[n], i)
    writeFileSync(dir + '/' + shot.file, Buffer.from(png, 'base64'))
  }
} catch (error) {
  errors.script.push(error.stack || String(error))
  console.error(error)
  process.exitCode = 1
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
  save('errors.json', errors)
  check(
    'No browser, request or harness errors',
    Object.values(errors).every((list) => !list.length),
    errors
  )
  save('checks.json', checks)
}
