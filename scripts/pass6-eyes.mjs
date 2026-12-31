// Exercise the production build with trusted browser input and read-only telemetry.
// By default open a private Vite preview for dist. Set PASS6_BASE to reuse a running build.
// On Debian, WebKit needs GStreamer base, good and PulseAudio plugins for Web Audio.
// The Chromium and WebKit paths use the same public controls. WebKit supports taps
// here, so the Chromium runs cover the stick drags and the LZ walk.
// Optional supplemental run: PASS6_WING=1 node scripts/pass6-eyes.mjs N desktop
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium, devices, webkit } from 'playwright'
import { preview } from 'vite'

const plans = {
  desktop: { width: 1280, height: 800, target: 'caprica', manual: true },
  landscape: { width: 844, height: 390, target: 'kobol', touch: true, manual: true },
  portrait: { width: 390, height: 844, target: 'carillon', touch: true },
  webkit: { width: 844, height: 390, target: 'kobol', touch: true, safari: true },
}
const [round, ...cases] = process.argv.slice(2)
assert(
  /^\d+$/.test(round) && cases.every((k) => Object.hasOwn(plans, k)),
  'Usage: node scripts/pass6-eyes.mjs N [desktop|landscape|portrait|webkit ...]',
)
const dir = process.env.PASS6_OUTPUT || 'verification/pass6-round-' + round + '/eyes'
mkdirSync(dir, { recursive: true })
const server = process.env.PASS6_BASE
  ? undefined
  : await preview({ base: '/', preview: { host: '127.0.0.1', port: 4847 } })
const base = process.env.PASS6_BASE || server.resolvedUrls.local[0]
let browser
try {
  for (const name of cases.length ? cases : Object.keys(plans)) {
    browser = plans[name].safari
      ? await webkit.launch()
      : await chromium.launch({
          executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
          args: [
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--use-gl=angle',
            '--use-angle=' + (process.env.PASS6_ANGLE || 'gl'),
            '--ignore-gpu-blocklist',
            '--enable-unsafe-swiftshader',
          ],
        })
    await run(name, plans[name])
    await browser.close()
  }
} finally {
  await browser?.close()
  await server?.close()
}

function observe() {
  const frames = [],
    events = []
  for (const type of [
    'keydown',
    'keyup',
    'pointerdown',
    'pointerup',
    'pointercancel',
    'pointermove',
    'click',
  ]) {
    window.addEventListener(
      type,
      (e) =>
        events.push({
          type,
          pointer: e.pointerType,
          phase: window.viper.phase,
          id: e.target.id,
          code: e.code,
          trusted: e.isTrusted,
          x: e.clientX,
          y: e.clientY,
          t: performance.now(),
        }),
      true,
    )
  }
  let last
  function frame() {
    const t = performance.now()
    const {
      phase,
      time,
      frames: n,
      deck,
      recovery,
      disembarking,
      orientation,
      position,
      speed,
      throttle,
      shots,
      raiders,
      selected,
      scale,
    } = window.viper
    const surface = window.assault
    frames.push({
      surface: surface && {
        camera: surface.camera,
        landing: surface.landing,
        yaw: surface.yaw,
        canBoard: surface.canBoard,
        time: surface.time,
        kills: surface.kills,
      },
      t,
      dt: t - last,
      phase,
      time,
      n,
      deck,
      recovery,
      disembarking,
      orientation,
      position,
      speed,
      throttle,
      shots,
      raiders,
      selected,
      scale,
    })
    last = t
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { frames, events }
}

function summarize(frames) {
  const groups = {}
  let maxStep = 0,
    maxTurn = 0,
    maxCameraError = 0,
    maxRecoveryDegrees = 0
  const phases = [],
    rooms = [],
    stages = []
  for (const { phase, deck, recovery } of frames) {
    if (phases.at(-1) !== phase) phases.push(phase)
    if (deck && rooms.at(-1) !== deck.area) rooms.push(deck.area)
    if (deck)
      maxCameraError = Math.max(maxCameraError, Math.hypot(deck.x - deck.camera[0], deck.z - deck.camera[2]))
    if (recovery && stages.at(-1) !== recovery.stage) stages.push(recovery.stage)
  }
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1],
      b = frames[i]
    if (a.phase !== b.phase) continue
    ;(groups[b.phase] ??= []).push(b.dt)
    if (a.recovery && b.recovery) {
      const dot = a.orientation.reduce((sum, n, i) => sum + n * b.orientation[i], 0)
      maxRecoveryDegrees = Math.max(
        maxRecoveryDegrees,
        (2 * Math.acos(Math.min(1, Math.abs(dot))) * 180) / Math.PI,
      )
    }
    if (a.deck && b.deck) {
      maxStep = Math.max(maxStep, Math.hypot(a.deck.x - b.deck.x, a.deck.z - b.deck.z))
      maxTurn = Math.max(maxTurn, Math.abs(a.deck.yaw - b.deck.yaw))
    }
  }
  const timings = {}
  for (const [phase, d] of Object.entries(groups)) {
    d.sort((a, b) => a - b)
    timings[phase] = {
      frames: d.length,
      p50: d[Math.floor(d.length * 0.5)],
      p95: d[Math.floor(d.length * 0.95)],
      max: d.at(-1),
    }
  }
  return { timings, maxStep, maxTurn, maxCameraError, maxRecoveryDegrees, phases, rooms, stages }
}

async function run(name, { width, height, touch = false, safari = false, manual = false, target }) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: safari ? 2 : 1,
    ...(touch && { userAgent: devices['iPhone 13'].userAgent }),
  })
  page.setDefaultTimeout(120000)
  const cdp = safari ? null : await page.context().newCDPSession(page),
    kb = page.keyboard
  const wing = name === 'desktop' && process.env.PASS6_WING === '1'
  const prefix = dir + '/' + name + (wing ? '-wing' : '')
  const report = {
    name,
    width,
    height,
    browser: browser.version(),
    assists: [
      'deck chart',
      'planetary cruise',
      'planetary auto-land',
      'early return',
      ...(manual ? [] : ['Galactica auto-land']),
    ],
    manual,
    target,
    start: new Date(),
    errors: [],
    scripts: [],
    navigations: [],
    checks: [],
    steps: {},
    controls: {},
  }
  const save = () => writeFileSync(prefix + '.json', JSON.stringify(report, null, 2))
  const check = (label, success, detail) => {
    report.checks.push({ label, success: !!success, detail })
    if (!success) {
      console.log(name, 'FAIL', label, detail)
      process.exitCode = 1
    }
  }
  const recordError = (...detail) => {
    report.errors.push(detail)
    console.error(new Date().toISOString(), name, ...detail)
  }
  page.on('console', (m) => {
    if (m.type() === 'error') recordError('console', m.text(), m.location())
  })
  page.on('pageerror', (e) => recordError('page', e.message, e.stack))
  page.on('requestfailed', (r) => recordError('request', r.url(), r.failure()))
  page.on('crash', () => recordError('crash'))
  page.on('response', (r) => {
    if (r.status() >= 400) recordError('http', r.url(), r.status())
    if (r.request().resourceType() === 'script') report.scripts.push(new URL(r.url()).pathname)
  })
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) report.navigations.push(f.url())
  })
  const read = () => page.evaluate(() => window.viper)
  const until = async (fn, arg, timeout = 180000) => {
    await (await page.waitForFunction(fn, arg, { timeout })).dispose()
    return read()
  }
  const phase = (p) => until((p) => window.viper.phase === p, p)
  const advance = async (sec) => until((t) => window.viper.time >= t, (await read()).time + sec)
  const snap = async (label) => {
    report.steps[label] = await page.evaluate(() => ({ ...window.viper, surface: window.assault }))
    console.log(new Date().toISOString(), name, label)
    save()
    await page.screenshot({ path: prefix + '-' + label + '.png', timeout: 35000, scale: 'css' })
  }
  const pick = (id) => page.locator('#' + id)[touch ? 'tap' : 'click']({ timeout: 20000 })
  const key = (k, id) => (touch ? pick(id) : kb.press(k))
  const send = (type, ...touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
  const pt = ({ x, y }, dx = 0, dy = 0, id = 1) => ({ id, x: x + dx, y: y + dy })
  const controls = async (group, ...ids) => {
    const boxes = (report.controls[group] = await page.evaluate(
      (ids) =>
        Object.fromEntries(
          ids.map((id) => {
            const el = document.getElementById(id)
            const { left, top, right, bottom, width: w, height: h } = el.getBoundingClientRect()
            const x = left + w / 2,
              y = top + h / 2
            return [
              id,
              {
                x,
                y,
                w,
                h,
                hit: el.contains(document.elementFromPoint(x, y)),
                inside:
                  left >= -0.5 && top >= -0.5 && right <= innerWidth + 0.5 && bottom <= innerHeight + 0.5,
                text: el.innerText,
              },
            ]
          }),
        ),
      ids,
    ))
    const bad = ids.filter((id) => {
      const b = boxes[id]
      return !b.hit || !b.inside || (touch && (b.w < 44 || b.h < 44))
    })
    check(group + ' controls in bounds and tappable', !bad.length, bad)
    const overlaps = []
    for (const [i, first] of ids.entries()) {
      const a = boxes[first]
      for (const second of ids.slice(i + 1)) {
        const b = boxes[second]
        if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 0.5 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 0.5)
          continue
        // Circular and rounded controls can share empty corners in their
        // bounding boxes. Inspect the browser's actual hit areas there.
        const both = await page.evaluate(
          ({ a, b, first, second }) => {
            const right = Math.min(a.x + a.w / 2, b.x + b.w / 2)
            const bottom = Math.min(a.y + a.h / 2, b.y + b.h / 2)
            for (let x = Math.max(a.x - a.w / 2, b.x - b.w / 2); x < right; x++)
              for (let y = Math.max(a.y - a.h / 2, b.y - b.h / 2); y < bottom; y++) {
                const ids = document.elementsFromPoint(x, y).map((el) => el.id)
                if (ids.includes(first) && ids.includes(second)) return true
              }
            return false
          },
          { a, b, first, second },
        )
        if (both) overlaps.push([first, second])
      }
    }
    check(group + ' controls do not overlap', !overlaps.length, overlaps)
    return boxes
  }
  const areas = ['landing', 'corridor', 'launch', 'ready', 'bridge', 'lounge']
  const walk = async (area, label = area) => {
    await key('Tab', 'deckChart')
    if (label === 'corridor') {
      await controls('chart', ...areas.map((id) => 'walk-' + id), 'deckClose')
      await snap('chart')
    }
    await key(String(areas.indexOf(area) + 1), 'walk-' + area)
    const arrived = await until(() => window.viper.deck.mode === 'walk' && !window.viper.deck.walking)
    check(label + ' reached', arrived.deck.area === area, arrived.deck)
    await snap(label)
    return arrived.deck.area === area
  }
  let trace, begin
  try {
    await page.goto(new URL('?telemetry', base).href, { timeout: 120000 })
    await until(() => window.viper?.frames >= 3)
    report.renderer = await page.evaluate(() => {
      const gl = document.getElementById('view').getContext('webgl2')
      return gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER,
      )
    })
    trace = await page.evaluateHandle(observe)
    begin = report.navigations.length
    check('title routing', begin === (touch ? 2 : 1) && page.url().includes('mobile.html') === touch)
    await controls('title', 'launch', 'explore', 'assault')
    await snap('title')
    await pick('explore')
    const start = await phase('ship')
    const deck = await controls(
      'deck',
      'deckFilm',
      'deckChart',
      'deckUse',
      ...(touch ? ['walkPad', 'lookPad'] : []),
    )
    await snap('landing')
    await key('v', 'deckFilm')
    check('film switch', (await read()).film !== start.film)
    await key('v', 'deckFilm')
    if (!safari) {
      // Look straight down the deck, strafe across the nose, then walk up to the steps.
      const dx = start.deck.yaw / (touch ? 0.006 : 0.004)
      if (touch) {
        const finger = { x: width * 0.4, y: height / 2, id: 1 }
        await send('Start', finger)
        await send('Move', pt(finger, dx))
        await send('End')
      } else {
        await page.mouse.move(540, 380)
        await page.mouse.down()
        await page.mouse.move(540 + dx, 380)
        await page.mouse.up()
      }
      const aligned = await advance(0.2)
      check('look down deck', Math.abs(aligned.deck.yaw) < 0.01, aligned.deck)
      const move = async (button, x, y, end) => {
        const stop = (await read()).time + 3.6
        if (touch) await send('Start', pt(deck.walkPad, x, y))
        else await kb.down(button)
        const moved = await until(
          ({ stop, end }) => {
            const { time, deck: d } = window.viper
            return time > stop || (end === 'nose' ? d.x < -5.26 : end === 'step' ? d.x >= -4.13 : d.z < 14.24)
          },
          { stop, end },
        )
        if (touch) await send('End')
        else await kb.up(button)
        await advance(0.2)
        return moved.deck
      }
      const nose = await move('a', -26, 0, 'nose')
      check('front walk', nose.x < -5, nose)
      await snap('nose')
      await move('d', 14, 0, 'step')
      const moved = await move('w', 0, -27, 'approach')
      check(
        'stair collision and prompt',
        moved.z >= 14.12 && moved.z < 15 && /board/i.test(moved.action),
        moved,
      )
      await snap('stair-foot')
      if (!touch) {
        // Circle the wing and return along the opposite side. Bound the input
        // duration so a stuck pilot can still try the public chart afterwards.
        const pass = async (k, field, limit, sign) => {
          const stop = (await read()).time + 4
          await kb.down(k)
          const v = await until(
            ({ field, limit, sign, stop }) =>
              sign * (window.viper.deck[field] - limit) >= 0 || window.viper.time > stop,
            { field, limit, sign, stop },
          )
          await kb.up(k)
          check('walk ' + field + ' to ' + limit, v.time <= stop, v.deck)
        }
        await pass('d', 'x', -0.65, 1)
        await kb.down('Shift')
        // Leave at least one sprint frame of clearance to the spare Viper
        // ahead at z=-9. Its nose collision envelope reaches z=-0.43.
        await pass('w', 'z', 1.85, -1)
        await kb.up('Shift')
        await pass('a', 'x', -5.28, -1)
        await page.mouse.move(210, 380)
        await page.mouse.down()
        await page.mouse.move(995, 360)
        await page.mouse.up()
        await advance(0.15)
        await snap('rear')
        await pass('d', 'x', -10.32, -1)
        await kb.down('Shift')
        await pass('w', 'z', 17.2, 1)
        await kb.up('Shift')
      }
    }
    await walk('corridor')
    await walk('launch')
    await walk('ready')
    assert.equal((await read()).deck.area, 'ready')
    await key('e', 'deckUse')
    await until(() => window.viper.deck?.mode === 'brief')
    await controls('brief', 'brief-caprica', 'brief-kobol', 'brief-carillon', 'lockTarget', 'deckClose')
    await key(target === 'caprica' ? '1' : target === 'kobol' ? '2' : '3', 'brief-' + target)
    await advance(0.2) // Let the 150 ms button color transition settle.
    check(
      'briefing choice highlighted',
      (await page.locator('#brief-' + target).getAttribute('aria-pressed')) === 'true',
    )
    await snap('brief')
    await key('Enter', 'lockTarget')
    check('briefing locked', (await read()).deck.target === target)
    await walk('lounge')
    await walk('bridge')
    await walk('landing', 'boarding')
    check('board prompt', /board viper/i.test(await page.locator('#deckUse').innerText()))
    await controls('board', 'deckUse')
    await key('e', 'deckUse')
    await phase('launch')
    await snap('tube')
    const space = await until(
      () => window.viper.phase === 'flight' && !document.getElementById('orbital').hidden,
    )
    check('flight inherited briefing', space.selected === target)
    const flight = await controls(
      'flight',
      'navPlanet',
      'approach',
      ...(touch ? ['fire', 'steer', 'throttle'] : []),
    )
    if (safari) await pick('fire')
    else if (touch) await send('Start', pt(flight.fire), pt(flight.steer, 20, -8, 2))
    else {
      await kb.down('Space')
      await kb.down('d')
    }
    const fight = await advance(0.8)
    if (touch && !safari) await send('End')
    else if (!touch) {
      await kb.up('Space')
      await kb.up('d')
    }
    check(
      'flight guns and raiders',
      fight.shots > space.shots && fight.raiders > 0 && fight.phase === 'flight',
    )
    if (!safari)
      check(
        'flight controls',
        fight.orientation.some((v, i) => Math.abs(v - space.orientation[i]) > 0.001),
      )
    await snap('dogfight')
    await key('c', 'camera')
    const chase = await advance(2.4)
    check('chase camera', chase.chase)
    await snap('chase')
    await key('c', 'camera')
    await key('l', 'approach')
    await until(() => window.viper.cruise || window.viper.phase === 'entry')
    await phase('entry')
    await key('l', 'assist')
    await phase('landing')
    await snap('descent')
    await phase('touchdown')
    const surface = () => page.evaluate(() => window.assault)
    const down = await surface()
    check(
      'planet gear lock',
      down.planet === target && down.landing.auto && down.landing.altitude === 0,
      down.landing,
    )
    await until(
      () =>
        (window.assault?.phase === 'touchdown' && window.assault.age > 1.45) ||
        window.viper.phase === 'ground',
    )
    await snap('exit')
    await phase('ground')
    const ground = await controls(
      'ground',
      'board',
      ...(touch ? ['padMove', 'trigger', 'cycle', 'hop', 'charge'] : []),
    )
    if (safari) {
      for (let i = 0; i < 5 && !(await surface()).kills; i++) {
        await page.touchscreen.tap(ground.trigger.x, ground.trigger.y)
        await until((t) => window.assault.kills > 0 || window.assault.time > t + 0.22, (await surface()).time)
      }
    } else {
      if (touch) await send('Start', pt(ground.trigger))
      else await kb.down('f')
      await until(() => window.assault.kills > 0 || window.assault.time > 1.8)
      if (touch) await send('End')
      else await kb.up('f')
    }
    const combat = await surface()
    check('live Centurions and pistol kill', combat.kills > 0 && combat.canBoard, {
      kills: combat.kills,
      player: combat.player,
    })
    await snap('combat')
    if (wing) {
      // The exposed tip starts at x=1.2 on the z=14 launch line. A pilot
      // with radius 0.38 must stop no farther right than x=0.82. Move into
      // the wing for long enough to pass entirely through it if unblocked.
      const start = await surface()
      await kb.down('d')
      await until((t) => window.assault.time >= t + 0.38, start.time)
      const contact = await surface()
      await until((t) => window.assault.time >= t + 0.44, contact.time)
      const held = await surface()
      await kb.up('d')
      check(
        'wingtip stops lateral movement',
        held.player[0] > 0.62 &&
          held.player[0] <= 0.821 &&
          Math.abs(held.player[0] - contact.player[0]) < 0.06 &&
          Math.abs(held.player[2] - 14) < 0.1 &&
          held.canBoard,
        { start: start.player, contact: contact.player, held: held.player },
      )
      await snap('contact')
    }
    if (!safari) {
      // Step beyond the boarding radius, turn toward the parked fighter and approach again.
      if (touch) await send('Start', pt(ground.padMove, 0, -34))
      else await kb.down('w')
      await until(() => !window.assault.canBoard || window.assault.time > 6)
      if (touch) await send('End')
      else await kb.up('w')
      const away = await surface()
      check(
        'walk out and get bearing',
        !away.canBoard && (await page.locator('#extract').isVisible()),
        away.player,
      )
      if (touch) {
        for (let i = 0; i < 2; i++) {
          const finger = { x: width * 0.14, y: height / 2, id: 1 }
          await send('Start', finger)
          await send('Move', pt(finger, 218, -12))
          await send('End')
        }
      } else {
        await kb.down('ArrowRight')
        await until(() => window.assault.yaw > 1.86 || window.assault.time > 8)
        await kb.up('ArrowRight')
      }
      const turned = await surface()
      check('look at LZ Viper', turned.yaw > 1.5 && turned.yaw < 2.7, turned.yaw)
      await snap('lz')
      if (touch) await send('Start', pt(ground.padMove, 0, -26))
      else await kb.down('w')
      await until(() => window.assault.canBoard || window.assault.time > 9)
      if (touch) await send('End')
      else await kb.up('w')
      const returned = await surface()
      check('return to parked Viper', returned.canBoard && !returned.ended, returned.player)
      await snap('lz-board')
    }
    await key('e', 'board')
    await phase('boarding')
    await snap('climb')
    await phase('boarded')
    await controls('boarded', 'lift')
    await key('Space', 'lift')
    await phase('liftoff')
    await snap('liftoff')
    const orbit = await until(
      () => window.viper.phase === 'flight' && !document.getElementById('orbital').hidden,
    )
    check(
      'early return without mission completion',
      !orbit.completed.includes(target) && !orbit.cruise && orbit.selected === target,
    )
    await snap('orbit')
    for (let i = 0; i < 4 && (await read()).selected !== 'galactica'; i++)
      await key(i ? 'Tab' : 'p', 'navPlanet')
    check('Galactica selected', (await read()).selected === 'galactica')
    await controls('galactica', 'navPlanet', 'approach')
    await snap('galactica')
    await key('l', 'approach')
    await phase('recovery')
    if (manual) await key('l', 'autoLand')
    await controls('recovery', 'autoLand', ...(touch ? ['steer', 'throttle'] : []))
    const final = await until(() => window.viper.recovery?.stage === 'final')
    check('recovery mode', final.recovery.auto === !manual)
    await snap('approach')
    if (manual) {
      const side = Math.sign(final.recovery.drift)
      if (touch) {
        const { stick, track } = await page.evaluate(() =>
          Object.fromEntries(
            ['stick', 'track'].map((id) => {
              const b = document.getElementById(id).getBoundingClientRect()
              return [id, { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }]
            }),
          ),
        )
        await send('Start', pt(stick, -side * stick.w * 0.22, 0), pt(track, 0, track.h * 0.24, 2))
        await advance(0.4)
        await send('Move', pt(stick, 0, stick.w * 0.38), pt(track, 0, track.h * 0.24, 2))
      } else {
        const steer = side > 0 ? 'a' : 'd'
        await kb.down(steer)
        await kb.down('f')
        await advance(0.2)
        await kb.up(steer)
        await kb.up('f')
        await kb.down('s')
      }
      const down = await until(() => window.viper.recovery?.altitude < 2)
      check(
        'manual steering, brake and descent',
        Math.abs(down.recovery.drift - final.recovery.drift) > 0.15 && down.speed < 55,
        down.recovery,
      )
      if (Math.abs(down.recovery.drift) > 3) {
        const direction = Math.sign(down.recovery.drift)
        const k = direction > 0 ? 'a' : 'd'
        if (touch) {
          const b = await page.locator('#stick').boundingBox()
          await send('Move', { id: 1, x: b.x + b.width * (0.5 - direction * 0.3), y: b.y + b.height * 0.85 })
        } else await kb.down(k)
        await until(() => Math.abs(window.viper.recovery?.drift) < 2.5)
        if (!touch) await kb.up(k)
      }
    }
    await until(() => window.viper.recovery?.stage === 'locked')
    if (manual) {
      if (touch) await send('End')
      else await kb.up('s')
    }
    await until(() => window.viper.recovery?.canopy > 0.15)
    await snap('canopy')
    if ('disembarking' in final) {
      await until(() => window.viper.disembarking > 0.08 || window.viper.phase === 'ship')
      await snap('sill')
      const stairs = await until(() => window.viper.disembarking > 0.32 || window.viper.phase === 'ship')
      check('animated exit from cockpit', stairs.disembarking > 0 && stairs.disembarking < 1)
      await snap('stairs')
      await until(() => window.viper.disembarking > 0.63 || window.viper.phase === 'ship')
      await snap('stair-turn')
    }
    const returned = await phase('ship')
    check('disembark beside Viper', returned.deck.area === 'landing' && /board/i.test(returned.deck.action))
    check(
      'preserve mission and target',
      returned.deck.target === target &&
        JSON.stringify(returned.completed) === JSON.stringify(start.completed),
    )
    await snap('disembark')
    await walk('corridor', 'returned-corridor')
    check('single document since title', report.navigations.length === begin)
    check(
      'WebGL healthy',
      await page.evaluate(() => document.querySelector('#view').getContext('webgl2').getError() === 0),
    )
  } catch (e) {
    report.failure = e.stack
    console.error(name, e)
    process.exitCode = 1
    await snap('failure').catch(() => {})
  } finally {
    if (trace) {
      const data = await trace.jsonValue().catch(() => null)
      if (data) {
        report.stats = summarize(data.frames)
        const exiting = data.frames.filter((f) => f.disembarking > 0)
        if (exiting.length) {
          check(
            'continuous stair descent',
            exiting.length >= 27 &&
              exiting.every(
                (f, i) =>
                  f.phase === 'recovery' &&
                  f.recovery.stage === 'locked' &&
                  (!i ||
                    (f.disembarking >= exiting[i - 1].disembarking &&
                      f.disembarking - exiting[i - 1].disembarking < 0.036)),
              ),
            { frames: exiting.length, start: exiting[0].disembarking, end: exiting.at(-1).disembarking },
          )
        }
        if (touch)
          check(
            'trusted touch only',
            data.events.some((e) => e.pointer === 'touch') &&
              data.events.every((e) => e.type === 'click' || e.pointer === 'touch'),
          )
        check('continuous deck motion', report.stats.maxStep < 1.3)
        check('deck camera follows pilot from first frame', report.stats.maxCameraError < 0.01)
        check(
          'single sortie',
          report.stats.phases.join('/') ===
            'idle/ship/launch/flight/entry/landing/touchdown/ground/boarding/boarded/liftoff/flight/recovery/ship',
          report.stats.phases,
        )
        check(
          'touchdown sequence',
          report.stats.stages.join('/') === 'intercept/final/locked',
          report.stats.stages,
        )
        check(
          'trusted user input',
          data.events.length > 0 && data.events.filter((e) => e.type !== 'click').every((e) => e.trusted),
        )
        writeFileSync(prefix + '-trace.json', JSON.stringify(data))
      }
    }
    check('zero browser errors', !report.errors.length, report.errors)
    report.end = new Date()
    save()
    console.log(name, report.stats)
    await page.close()
  }
}
