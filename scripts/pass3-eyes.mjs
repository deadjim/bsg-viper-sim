// Production build only. Drive touch through Chromium's input pipeline, with
// independent contact IDs. Gameplay telemetry is read-only throughout.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { Quaternion } from 'three'
import { preview } from 'vite'

const round = process.argv[2]
assert(/^[1-6]$/.test(round), 'Usage: node scripts/pass3-eyes.mjs N [output-directory]')
assert(existsSync('dist/mobile.html'), 'Build both entry points first')
const dir = process.argv[3] ?? 'verification/pass3-round-' + round + '/playtest'
mkdirSync(dir, { recursive: true })
const save = (name, data) => writeFileSync(dir + '/' + name + '.json', JSON.stringify(data, null, 2) + '\n')
const errors = { console: [], page: [], request: [], script: [] }
const checks = []
function check(name, pass, data) {
  checks.push({ name, pass, data })
  console.log(pass ? 'PASS' : 'FAIL', name, data ?? '')
  if (!pass) process.exitCode = 1
}
const desktop = spawnSync(process.execPath, ['scripts/eyes.mjs', round, dir + '/desktop'], { stdio: 'inherit' })
check('Desktop keyboard regression suite', desktop.status === 0)
const server = await preview({ preview: { host: '127.0.0.1', port: 4193 } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
async function testFlight(name, viewport, path) {
  console.log(name, viewport)
  const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  page.setDefaultTimeout(35000)
  page.on('console', m => { if (m.type() === 'error') errors.console.push([name, m.text()]) })
  page.on('pageerror', e => errors.page.push([name, e.stack]))
  page.on('crash', () => errors.page.push([name, 'Page crashed']))
  page.on('requestfailed', r => errors.request.push([name, r.url(), r.failure()]))
  page.on('response', r => { if (r.status() >= 400) errors.request.push([name, r.url(), r.status()]) })
  const cdp = await page.context().newCDPSession(page)
  const audio = []
  await cdp.send('WebAudio.enable')
  for (const event of ['contextCreated', 'contextChanged'])
    cdp.on('WebAudio.' + event, ({ context }) => audio.push(context.contextState))

  let trace
  const read = () => page.evaluate(() => window.viper)
  const until = async (fn, arg) => (await page.waitForFunction(fn, arg)).dispose()
  const advance = async seconds => {
    await until(t => window.viper.time >= t, (await read()).time + seconds)
    return read()
  }
  const point = (x, y, id) => ({ x, y, id })
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const tap = id => page.locator('#' + id).tap()
  const snap = suffix => page.screenshot({ path: dir + '/' + name + '-' + suffix + '.png', scale: 'css' })
  const delta = (a, b) => new Quaternion().fromArray(a.orientation).invert().multiply(new Quaternion().fromArray(b.orientation))
  try {
    await page.goto(server.resolvedUrls.local[0] + path + '?telemetry')
    await until(() => window.viper?.frames >= 4)
    const idle = await read()
    check('Touch entry ' + path, new URL(page.url()).pathname.endsWith('/mobile.html') &&
      idle.phase === 'idle' && idle.mode === 'touch' && !idle.film, page.url())
    trace = await page.evaluateHandle(() => {
      const events = [], frames = []
      let touches = 0
      for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
        window.addEventListener(type, e => {
          if (type === 'pointerdown') touches++
          if (type === 'pointerup' || type === 'pointercancel') touches--
          events.push({ type, id: e.pointerId, target: e.target.id, touches,
            x: e.clientX, y: e.clientY, trusted: e.isTrusted, at: performance.now(), frame: window.viper.frames })
        }, true)
      }
      function observe() {
        frames.push({ at: performance.now(), touches, scrollX, scrollY, scale: visualViewport.scale, ...window.viper })
        requestAnimationFrame(observe)
      }
      requestAnimationFrame(observe)
      return { events, frames }
    })
    await tap('launch')
    await until(() => window.viper.phase === 'launch' && window.viper.position[2] < -5)
    check('Audio unlocked on launch tap', audio.includes('running'), [...audio])
    await until(() => window.viper.phase === 'flight')
    const boxes = await page.evaluate(() => Object.fromEntries(
      ['stick', 'fire', 'turbo', 'roll-left', 'roll-right', 'throttle', 'audio', 'film', 'help', 'camera', 'restart']
        .map(id => {
          const element = document.getElementById(id)
          const { x, y, width, height } = element.getBoundingClientRect()
          const cx = x + width / 2, cy = y + height / 2
          const zone = element.closest('#steer') || element
          return [id, { cx, cy, width, height, hit: zone.contains(document.elementFromPoint(cx, cy)) }]
        })
    ))
    save(name + '-boxes', boxes)
    check('All centers are reachable', Object.values(boxes).every(b => b.hit))
    const at = (b, id) => point(b.cx, b.cy, id)
    const stick = at(boxes.stick, 1), fire = at(boxes.fire, 2), turbo = at(boxes.turbo, 3)
    const entry = await read()
    check('Launch tube to live cockpit', entry.position[2] <= -300 && entry.raiders > 0 && !entry.chase)
    await touch('touchStart', stick, fire)
    // Trim toward the opening contact, then pull over into a harder bank.
    const fine = point(stick.x + 10, stick.y - 8, 1)
    await touch('touchMove', fine, fire)
    const volley = await advance(0.65)
    check('Sustained twin shots and kill', volley.shots >= 6 && volley.shots % 2 === 0 &&
      volley.kills >= 1 && volley.raiders < entry.raiders, { shots: volley.shots, kills: volley.kills })
    const trim = delta(entry, volley)
    check('Fine pitch and yaw', trim.x > 0 && trim.y < 0 && trim.angleTo(new Quaternion()) < 0.6, trim.toArray())

    const bank = point(stick.x + 44, stick.y, 1)
    await touch('touchMove', bank, fire)
    await touch('touchStart', bank, fire, turbo)
    const boosted = await advance(0.28)
    const turn = delta(volley, boosted)
    check('Bank, steer, boost and fire together', turn.y < -0.05 && turn.z < -0.05 &&
      boosted.turbo && boosted.boost < 1 && boosted.shots > volley.shots && boosted.speed > volley.speed,
      { turn: turn.toArray(), boost: boosted.boost, shots: boosted.shots })
    await snap('boost')
    // Only lift contact 3. The two thumbs must keep steering and shooting.
    await touch('touchEnd', turbo)
    const before = await read()
    const after = await advance(0.26)
    check('Steering and fire survive turbo release', delta(before, after).y < -0.045 && after.shots > before.shots)
    await touch('touchMove', stick, fire)
    await touch('touchEnd', fire)
    const rail = boxes.throttle
    const high = point(rail.cx, rail.cy - 0.39 * rail.height, 4)
    const low = point(rail.cx, rail.cy + 0.39 * rail.height, 4)
    await touch('touchStart', stick, low)
    await touch('touchMove', stick, high)
    const fast = await advance(0.45)
    await touch('touchMove', stick, low)
    const slow = await advance(0.65)
    await touch('touchEnd', low)
    check('Throttle tracks up and down', fast.throttle > 0.72 && slow.throttle < 0.35, [fast.throttle, slow.throttle])
    check('Recenter, cease fire and recharge', !slow.turbo && slow.boost > after.boost &&
      fast.shots === slow.shots && delta(fast, slow).angleTo(new Quaternion()) < 0.06, slow.boost)

    // Glide the firing thumb across to turbo, then release the two touches.
    await touch('touchStart', stick, fire)
    const glide = point(turbo.x, turbo.y, 2)
    await touch('touchMove', stick, glide)
    const gliding = await advance(0.22)
    check('Two-thumb fire and turbo glide', gliding.turbo && gliding.shots >= slow.shots + 4)
    await touch('touchEnd')
    await advance(0.45)
    await tap('turbo')
    const pulse = await advance(0.06)
    const settled = await advance(0.45)
    check('A quick turbo tap gives a finite burst', pulse.turbo && !settled.turbo && settled.boost < pulse.boost)
    for (const [id, sign] of [['roll-left', 1], ['roll-right', -1]]) {
      const start = await read()
      await touch('touchStart', at(boxes[id], 1))
      const end = await advance(0.19)
      await touch('touchEnd')
      check(id, delta(start, end).z * sign > 0.04)
    }
    for (const [id, key] of [['camera', 'chase'], ['film', 'film'], ['audio', 'muted']]) {
      await tap(id)
      const on = await advance(0.08)
      if (id === 'camera') {
        await snap('chase')
        await advance(1)
        await snap('chase-settled')
      }
      await tap(id)
      const off = await advance(0.08)
      check(id + ' on and off', on[key] && !off[key])
    }
    await tap('help')
    const paused = await read()
    await snap('controls')
    check('Pilot help freezes flight', paused.paused && (await read()).time === paused.time)
    await tap('resume')
    await advance(0.08)
    await tap('restart')
    const restart = await read()
    check('Touch relaunch resets sortie', restart.phase === 'launch' && !restart.kills && !restart.shots)
    await until(() => window.viper.phase === 'flight')
    const { events, frames } = await trace.jsonValue()
    const launch = frames.find(f => f.phase === 'flight')
    const start = frames.find(f => f.phase === 'launch')
    const held = frames.filter(f => f.touches >= 2 && f.phase === 'flight')
    check('Trusted concurrent touches', held.some(f => f.touches === 3 && f.turbo) &&
      events.every(e => e.trusted && e.type !== 'pointercancel') && events.at(-1).touches === 0, held.length)
    check('No scroll or zoom', frames.every(f => f.scale === 1 && !f.scrollX && !f.scrollY))
    console.log('Launch ms', Math.round(launch.at - start.at), 'multitouch frames', held.length)
  } catch (error) {
    errors.script.push([name, error.stack])
    console.error(error)
    await snap('failure').catch(() => {})
  } finally {
    if (trace) save(name, await trace.jsonValue())
    await page.close()
  }
}
try {
  await testFlight('landscape', { width: 852, height: 393 }, '')
  await testFlight('portrait', { width: 393, height: 852 }, 'mobile.html')
} finally {
  await browser.close()
  await server.close()
  save('errors', errors)
  check('No console, page, request or harness errors', Object.values(errors).every(list => !list.length), errors)
  save('checks', checks)
}
