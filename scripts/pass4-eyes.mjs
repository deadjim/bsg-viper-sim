// Live production smoke and combat playthrough. All input via Playwright and
// Chromium's multi-touch pipeline. No simulation writes or replacement clock.
// node scripts/pass4-eyes.mjs N [desktop|mobile|webkit] [caprica|kobol|carillon]
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'

const [round, group, onlyPlanet] = process.argv.slice(2)
assert(/^[1-6]$/.test(round) && (!group || ['desktop', 'mobile', 'webkit'].includes(group))
  && (!onlyPlanet || (group === 'webkit' ? onlyPlanet === 'carillon' : ['caprica', 'kobol', 'carillon'].includes(onlyPlanet))),
  'Usage: node scripts/pass4-eyes.mjs N [desktop|mobile|webkit] [caprica|kobol|carillon]')
assert(existsSync('dist/mobile.html'), 'Build both entries first')
const dir = 'verification/pass4-round-' + round + '/playtest'
mkdirSync(dir, { recursive: true })
const save = (id, data) => writeFileSync(dir + '/' + id + '.json', JSON.stringify(data, null, 2) + '\n')
const base = '/bsg-viper-sim/'
const server = await preview({ base, preview: { host: '127.0.0.1', port: group === 'mobile' ? 4292 : group === 'webkit' ? 4293 : 4291 } })
const root = new URL(base, server.resolvedUrls.local[0]).href
const checks = [], errors = { page: [], request: [], console: [], script: [] }
const desktop = { width: 1440, height: 900 }
const landscape = { width: 852, height: 393 }
const portrait = { width: 393, height: 852 }
const fronts = {
  caprica: [/Cimtar/i, /beacon/i, /Cimtar/i],
  kobol: [/Thirteenth/i, /pylon/i, /Book of the Word|Thirteenth/i],
  carillon: [/Baltar/i, /perimeter/i, /tylium/i],
}
const delta = (before, after) => Math.hypot(before.player[0] - after.player[0], before.player[2] - after.player[2])
function check(name, value, data) {
  const pass = Boolean(value)
  checks.push({ name, pass, data })
  console.log(pass ? 'PASS' : 'FAIL', name, data ?? '')
  if (!pass) process.exitCode = 1
}

async function play(browser, platform, planet, viewport, drop = 'direct', entry = '') {
  if (onlyPlanet && planet !== onlyPlanet) return
  const name = platform + '-' + planet
  const mobile = platform !== 'desktop'
  const safari = platform === 'webkit'
  const page = await browser.newPage({
    viewport,
    ...(mobile && { isMobile: true, hasTouch: true, deviceScaleFactor: 2,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }),
  })
  page.setDefaultTimeout(65000)
  page.on('console', m => { if (m.type() === 'error') errors.console.push([name, m.text()]) })
  page.on('pageerror', e => errors.page.push([name, e.stack || e.message]))
  page.on('crash', () => errors.page.push([name, 'Page crashed']))
  page.on('requestfailed', r => errors.request.push([name, r.url(), r.failure()]))
  page.on('response', r => { if (r.status() >= 400) errors.request.push([name, r.url(), r.status()]) })
  const cdp = safari ? null : await page.context().newCDPSession(page)
  const audio = []
  if (cdp) {
    await cdp.send('WebAudio.enable')
    for (const event of ['contextCreated', 'contextChanged']) {
      cdp.on('WebAudio.' + event, ({ context }) => audio.push(context.contextState))
    }
    if (mobile && planet === 'carillon') await cdp.send('Emulation.setSafeAreaInsetsOverride',
      { insets: { left: 59, right: 59, top: 0, bottom: 21 } })
  }

  const verify = (label, result, data) => check(name + ' • ' + label, result, data)
  const snap = id => {
    if (process.env.PASS4_SPARSE && !['failure', 'crossfire', 'pistol'].includes(id)) return
    return page.screenshot({ path: dir + '/' + name + '-' + id + '.png', scale: 'css' })
  }
  const read = () => page.evaluate(() => window.assault)
  const until = async (fn, arg, timeout = 65000) => {
    await (await page.waitForFunction(fn, arg, { timeout })).dispose()
    return read()
  }
  const advance = async seconds => until(t => window.assault.time >= t || window.assault.ended, (await read()).time + seconds)
  const pick = id => page.locator('#' + id)[mobile ? 'tap' : 'click']()
  const kb = page.keyboard
  const hold = async (keys, seconds) => {
    for (const key of keys) await kb.down(key)
    const start = await read()
    const end = await advance(seconds)
    for (const key of keys) await kb.up(key)
    return [start, end]
  }
  const radarPixels = () => page.evaluate(() => {
    const canvas = document.querySelector('#radar')
    const bytes = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let hash = 0, visible = 0
    for (let i = 0; i < bytes.length; i += 4) {
      if (bytes[i + 3]) visible++
      hash = (Math.imul(hash, 31) + bytes[i] + 3 * bytes[i + 1] + 5 * bytes[i + 2]) | 0
    }
    return { hash, visible }
  })
  const boxes = () => page.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll('#padMove,#triggers button,#tools button')].map(element => {
      const { x, y, width, height } = element.getBoundingClientRect()
      const cx = x + width / 2, cy = y + height / 2
      return [element.id, { x, y, width, height, cx, cy, hit: element.contains(document.elementFromPoint(cx, cy)) }]
    })))
  let trace, controls
  try {
    console.log(name, browser.version(), viewport)
    if (entry === 'brief') {
      await page.goto(root + (mobile ? 'mobile.html' : '') + '?telemetry&assault')
    } else {
      await page.goto(root + entry + '?telemetry')
      await until(() => window.viper?.frames >= 3)
      const title = await page.evaluate(() => ['launch', 'assault'].map(id => {
        const el = document.getElementById(id)
        const b = el.getBoundingClientRect()
        return { title: el.textContent.trim(), hit: el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) }
      }))
      verify('title and routing', (!mobile || page.url().includes('/mobile.html?')) &&
        title.every(b => b.hit) && /space viper launch/i.test(title[0].title) && /planetary assault/i.test(title[1].title), title)
      await snap('title')
      await pick('assault')
    }
    await page.waitForSelector('#brief')
    await pick(planet)
    const before = await page.locator('#orders').innerText()
    await pick('book')
    const lore = await page.locator('#orders').innerText()
    if (entry !== 'brief') await snap('warbook')
    await pick('book')
    verify('briefing and toggleable Warbook', fronts[planet][0].test(lore) && fronts[planet][1].test(before) &&
      before === await page.locator('#orders').innerText() && lore !== before)
    trace = await page.evaluateHandle(() => {
      const frames = [], events = []
      let touches = 0
      for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointermove', 'keydown', 'keyup', 'pointerlockchange']) {
        document.addEventListener(type, e => {
          if (e.pointerType === 'touch') {
            if (type === 'pointerdown') ++touches
            if (type === 'pointerup' || type === 'pointercancel') --touches
          }
          events.push({ at: performance.now(), type, target: e.target.id, trusted: e.isTrusted, touches, id: e.pointerId,
            x: e.clientX, y: e.clientY, dx: e.movementX, dy: e.movementY, key: e.code, drop: window.assault?.drop, lock: !!document.pointerLockElement })
        }, true)
      }
      function observe() {
        const state = window.assault
        if (state && typeof state.time === 'number') {
          const { frames: n, player, time, yaw, pitch, shield, armor, kills, fired, weapon, charges, drop, paused, remaining } = state
          frames.push({ at: performance.now(), n, time, player, yaw, pitch, shield, armor, kills, fired, weapon, charges, drop,
            paused, touches, remaining, scrollX, scrollY, scale: visualViewport.scale })
        }
        requestAnimationFrame(observe)
      }
      requestAnimationFrame(observe)
      return { frames, events }
    })
    await pick(drop === 'direct' ? 'direct' : 'drop')
    const first = drop === 'skip' ? null : await until(() => window.assault?.frames >= 1, null, 60000)
    if (drop === 'full') {
      await until(() => window.assault.drop < 2.6)
      await snap('descent')
      await until(() => !window.assault.drop)
      const descent = await trace.evaluate(({ frames }) => ({
        countdown: Math.max(...frames.map(f => f.drop)),
        wallMs: frames.find(f => f.drop === 0)?.at - frames[0].at,
      }))
      verify('full orbital descent', descent.countdown >= 3 && descent.countdown <= 4, descent)
    } else if (drop === 'skip') {
      if (mobile) await page.touchscreen.tap(viewport.width / 2, viewport.height / 2)
      else await kb.press('Space')
      const landed = await until(() => !window.assault.drop)
      const skip = await trace.evaluate(({ events }) => events.find(e =>
        (e.type === 'keydown' && e.key === 'Space') || (e.type === 'pointerdown' && e.target === 'field')))
      verify('skip descent', skip?.trusted && skip.drop > 0 && !landed.drop && landed.time < .8,
        { remainingAtSkip: skip?.drop, elapsedSinceLanding: landed.time })
    } else verify('instant deployment', first.drop === 0)
    const start = await advance(.04)
    verify('active deployment and comms', start.planet === planet && fronts[planet][2].test(String(start.radio)) &&
      start.enemies.length > 0 && fronts[planet][1].test(start.orders), { orders: start.orders, radio: start.radio })
    const radar = await radarPixels()
    if (mobile) {
      controls = await boxes()
      verify('touch targets', ['padMove', 'charge', 'cycle', 'trigger', 'hop', 'pause'].every(id => controls[id]?.hit) &&
        Object.values(controls).every(b => b.hit && b.width >= 44 && b.height >= 44))
      if (planet === 'carillon' && !safari) {
        verify('59px side and 21px bottom safe areas', Object.values(controls).every(b =>
          b.x >= 59 && b.x + b.width <= viewport.width - 59 && b.y + b.height <= viewport.height - 21))
      }
    }
    if (platform === 'desktop' && planet === 'caprica') {
      const [, volley] = await hold(['f'], .52)
      verify('pistol kill and rifle drop', volley.fired[0] >= 2 && volley.kills > 0 && volley.loot.length > 0,
        { shots: volley.fired, kills: volley.kills, loot: volley.loot })
      await snap('pistol')
      await kb.press('3')
      verify('slot 3 locked before recovery', (await advance(.08)).weapon !== 2)
      await kb.down('Shift')
      await kb.down('w')
      const pickup = await until(() => window.assault.rifle || window.assault.player[2] < 1)
      await kb.up('w')
      await kb.up('Shift')
      verify('sprint, loot and charge cell', pickup.rifle && pickup.charges > volley.charges &&
        delta(volley, pickup) > 6, { position: pickup.player, charges: pickup.charges })
      await kb.press('3')
      const [, rifle] = await hold(['f'], .52)
      verify('Cylon rifle', rifle.weapon === 2 && rifle.fired[2] > 0, rifle.fired)
      await snap('rifle')
      await kb.press('2')
      await kb.press('g')
      const [, carbine] = await hold(['f'], .57)
      verify('automatic carbine and grenade', carbine.weapon === 1 && carbine.fired[1] >= 4 &&
        carbine.charges === rifle.charges - 1, { shots: carbine.fired, charges: carbine.charges })
      await snap('carbine')
      await kb.press('1')
      verify('back to pistol', (await advance(.07)).weapon === 0)
      for (const [key, axis, sign] of [['ArrowUp', 'pitch', 1], ['ArrowDown', 'pitch', -1],
        ['ArrowLeft', 'yaw', -1], ['ArrowRight', 'yaw', 1], ['q', 'yaw', -1], ['e', 'yaw', 1]]) {
        const [a, b] = await hold([key], .11)
        verify(key + ' aiming', (b[axis] - a[axis]) * sign > .04, [a[axis], b[axis]])
      }
      const ground = await read()
      await kb.press('Space')
      const jump = await advance(.21)
      verify('jump', jump.player[1] - ground.player[1] > .55, [ground.player[1], jump.player[1]])
      await page.mouse.click(720, 450)
      const locked = await page.evaluate(() => document.pointerLockElement?.id)
      const initialAim = await advance(.26)
      await page.mouse.move(803, 400)
      await page.mouse.down()
      const aimed = await advance(.4)
      await page.mouse.up()
      verify('pointer lock, mouse look and fire', locked === 'field' && aimed.yaw > initialAim.yaw &&
        aimed.pitch > initialAim.pitch && aimed.fired[0] > initialAim.fired[0], { locked, yaw: aimed.yaw, pitch: aimed.pitch })
      await kb.press('h')
      const stopped = await until(() => window.assault.paused)
      await snap('help')
      verify('H freezes combat', stopped.time === (await read()).time &&
        /WASD/.test(await page.locator('#report').innerText()))
      await kb.press('h')
      verify('H resumes combat', !(await advance(.14)).paused)
    } else if (platform === 'desktop' && planet === 'kobol') {
      // Shoot the central scanner, let the incoming fire hit, then sprint laterally to shelter.
      await hold(['f'], .36)
      await page.mouse.click(720, 450)
      const pose = await read()
      await page.mouse.move(720, 450 + Math.round(pose.pitch / .0023))
      const [, blast] = await hold(['f'], 1.05)
      verify('scanner destroyed', blast.remaining < start.remaining, [start.remaining, blast.remaining])
      await snap('scanner')
      const hit = await until(() => window.assault.shield < 100 || window.assault.time > 6)
      verify('takes shield damage', hit.shield < 100, hit.shield)
      const [walk, walked] = await hold(['d'], .24)
      const [run, ran] = await hold(['Shift', 'a'], 2.62)
      const walkSpeed = delta(walk, walked) / (walked.time - walk.time)
      const runSpeed = delta(run, ran) / (ran.time - run.time)
      verify('left/right strafe and sprint speed', walked.player[0] > walk.player[0] &&
        ran.player[0] < run.player[0] && runSpeed > walkSpeed, { walkSpeed, runSpeed })
      await hold(['s'], .45)
      const healed = await until(() => window.assault.shield === 100 || window.assault.time > 11)
      const samples = await trace.evaluate(t => t.frames.filter(f => f.shield < 100).map(f => [f.time, f.shield]))
      const regen = samples.findIndex((s, i) => i > 0 && s[1] > samples[i - 1][1])
      const lastHit = samples.slice(0, regen).findLast((s, i) => !i || s[1] < samples[i - 1][1])
      const delay = regen > 0 && lastHit ? samples[regen][0] - lastHit[0] : 0
      verify('shield recharges after damage delay', delay > 3.35 && delay < 4 && healed.shield === 100,
        { delay, shield: healed.shield })
      const comms = await until(() => window.assault.time > 7.1)
      verify('second radio call', /Apollo/i.test(String(comms.radio)), comms.radio)
      await snap('cover')
    } else if (platform === 'desktop') {
      await kb.press('2')
      await kb.down('f')
      const [, run] = await hold(['Shift', 'w'], 1.45)
      await kb.up('f')
      verify('breach, mission change and Starbuck comms', run.breached && /relays/i.test(run.orders) &&
        /Starbuck/i.test(String(run.radio)), [run.player, run.orders, run.radio])
      await snap('outpost')
    } else if (safari) {
      await pick('trigger')
      await pick('cycle')
      await pick('trigger')
      await pick('charge')
      const taps = await advance(.32)
      verify('WebKit taps', taps.fired[0] > 0 && taps.fired[1] > 0 && taps.charges === 2, taps.fired)
      for (const size of [portrait, landscape]) {
        await page.setViewportSize(size)
        await advance(.14)
        const layout = await boxes()
        verify('rotation to ' + size.width + '×' + size.height, Object.values(layout).every(b => b.hit))
      }
      await snap('rotated')
    } else {
      const pt = (id, n) => ({ id: n, x: controls[id].cx, y: controls[id].cy })
      const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      const left = pt('padMove', 1), fire = pt('trigger', 2), hop = pt('hop', 3)
      const go = { ...left, y: left.y - 44 }
      await touch('touchStart', left, fire)
      await advance(.37)
      await touch('touchMove', go, fire)
      const walking = await advance(.24)
      await touch('touchStart', go, fire, hop)
      await advance(.21)
      await touch('touchEnd', hop)
      const swipe = { ...fire, x: fire.x - 32, y: fire.y - 22 }
      await touch('touchMove', go, swipe)
      const moving = await advance(.32)
      const rise = await trace.evaluate(({ frames }) => {
        const index = frames.findIndex(f => f.touches === 3)
        if (index < 1) return 0
        const launch = frames[index - 1]
        return Math.max(...frames.slice(index).map(f => f.player[1])) - launch.player[1]
      })
      verify('jump during a two-thumb sprint', rise > .32, rise)
      verify('move, fire and drag on FIRE', walking.fired[0] >= 2 && walking.player[2] < start.player[2] &&
        moving.yaw < walking.yaw && moving.pitch > walking.pitch &&
        moving.fired[0] > walking.fired[0] && moving.player[2] < walking.player[2],
        { shots: moving.fired, kills: moving.kills, position: moving.player })
      await touch('touchEnd', swipe)
      const look = { x: viewport.width * .64, y: viewport.height * .45, id: 4 }
      await touch('touchStart', go, look)
      await touch('touchMove', go, { ...look, x: look.x + 54, y: look.y + 38 })
      const aimed = await advance(.21)
      await touch('touchEnd')
      verify('drag look while moving after releasing FIRE', aimed.yaw > moving.yaw && aimed.pitch < moving.pitch &&
        delta(moving, aimed) > .6, { yaw: aimed.yaw, pitch: aimed.pitch })
      const released = await read()
      await snap('crossfire')
      const idle = await advance(.23)
      verify('release stops firing and movement', delta(idle, released) < .05 && idle.fired[0] === released.fired[0])
      await pick('cycle')
      const gun = await advance(.15)
      await touch('touchStart', fire)
      const volley = await advance(.42)
      await touch('touchEnd')
      await pick('charge')
      const grenade = await advance(.13)
      verify('weapon cycle, automatic fire, charge', gun.weapon === 1 && volley.fired[1] >= 3 &&
        grenade.charges === volley.charges - 1, [volley.fired, grenade.charges])
      if (planet === 'caprica') {
        verify('touch kill', moving.kills >= 1, moving.kills)
        if (grenade.rifle) {
          await pick('cycle')
          await pick('trigger')
          const rifle = await advance(.12)
          verify('rifle pickup and fire on mobile', rifle.weapon === 2 && rifle.fired[2] > 0, rifle.fired)
        }
      }
    }
    const updated = await read()
    const changed = await radarPixels()
    verify('motion tracker blips and canvas update', changed.visible > 0 && changed.hash !== radar.hash &&
      JSON.stringify(updated.radar) !== JSON.stringify(start.radar), [radar.hash, changed.hash])
    if (cdp) verify('Web Audio running', audio.includes('running'), audio)
    for (const [id, key, prop] of [['vintage', 'v', 'film'], ['mute', 'm', 'muted']]) {
      const action = () => mobile ? pick(id) : kb.press(key)
      await action()
      const on = await advance(.07)
      if (prop === 'film') await snap('film')
      await action()
      const off = await advance(.07)
      verify(prop + ' toggle', on[prop] && !off[prop])
    }
    if (mobile) await pick('pause')
    else await kb.press('Escape')
    const paused = await until(() => window.assault.paused)
    await snap('pause')
    verify('pause freezes play', paused.time === (await read()).time)
    await pick('again')
    const resumed = await advance(.09)
    verify('resume', resumed.time > paused.time && !resumed.paused)
    const { frames, events } = await trace.jsonValue()
    const active = frames.filter(f => !f.drop && !f.paused && f.time > 0)
    const elapsed = active.slice(1).map((f, i) => f.at - active[i].at).sort((a, b) => a - b)
    const timing = { samples: active.length, medianMs: elapsed[Math.floor(elapsed.length * .5)],
      p95Ms: elapsed[Math.floor(elapsed.length * .95)] }
    console.log(name, timing)
    if (mobile) {
      verify('no page pan or zoom', frames.every(f => f.scrollX === 0 && f.scrollY === 0 && f.scale === 1))
      if (!safari) verify('trusted simultaneous contacts', events.every(e => e.trusted && e.type !== 'pointercancel') &&
        active.some(f => f.touches === 3) && !events.at(-1).touches, active.filter(f => f.touches >= 2).length)
    }
    verify('WebGL healthy', await page.evaluate(() => document.querySelector('#field').getContext('webgl2').getError() === 0))
    const renderer = await page.evaluate(() => {
      const gl = document.querySelector('#field').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    })
    save(name, { viewport, browser: browser.version(), renderer, timing, controls, start, resumed, audio, frames, events })
    if (platform === 'desktop' && planet === 'carillon') {
      await kb.press('Escape')
      await pick('title')
      await page.waitForSelector('#launch')
      verify('back to flight title', !page.url().includes('assault'))
    }
  } catch (err) {
    console.error(name, err)
    errors.script.push([name, err.stack])
    await snap('failure').catch(() => {})
    if (trace) save(name + '-partial', await trace.jsonValue().catch(() => null))
  } finally {
    await page.close()
  }
}

let browser
try {
  if (group !== 'webkit') {
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=' + (process.env.PASS4_ANGLE || 'swiftshader'),
        '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
    })
    if (!group || group === 'desktop') {
      await play(browser, 'desktop', 'caprica', desktop, 'full')
      await play(browser, 'desktop', 'kobol', desktop, 'skip', 'brief')
      await play(browser, 'desktop', 'carillon', desktop, 'direct', 'brief')
    }
    if (!group || group === 'mobile') {
      await play(browser, 'mobile', 'caprica', landscape, 'skip')
      await play(browser, 'mobile', 'kobol', portrait, 'direct', 'mobile.html')
      await play(browser, 'mobile', 'carillon', landscape, 'direct', 'brief')
    }
    await browser.close()
  }
  if (!group || group === 'webkit') {
    browser = await webkit.launch()
    await play(browser, 'webkit', 'carillon', landscape, 'skip')
  }
} finally {
  await browser?.close()
  await server.close()
  check('Zero console, page, request and harness errors', Object.values(errors).every(list => !list.length), errors)
  const destination = (group ? group + '-' : '') + (onlyPlanet ? onlyPlanet + '-' : '')
  save(destination + 'checks', checks)
  save(destination + 'errors', errors)
}
