// Exercise the production build with trusted browser input and read-only telemetry.
// By default open a private Vite preview for dist. Set PASS5B_BASE to reuse a running build.
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const plans = {
  desktop: { width: 1280, height: 800, target: 'kobol', manual: true, route: 'landing' },
  landscape: { width: 844, height: 390, target: 'carillon', manual: true, route: 'launch', touch: true },
  portrait: {
    width: 390,
    height: 844,
    target: 'kobol',
    manual: false,
    route: 'landing',
    touch: true,
    direct: true,
  },
}
const [round, ...cases] = process.argv.slice(2)
assert(
  /^\d+$/.test(round) && cases.every((k) => Object.hasOwn(plans, k)),
  'Usage: node scripts/pass5b-eyes.mjs N [desktop|landscape|portrait ...]',
)
const dir = 'verification/pass5b-round-' + round + '/eyes'
mkdirSync(dir, { recursive: true })
const server = process.env.PASS5B_BASE
  ? undefined
  : await preview({ base: '/', preview: { host: '127.0.0.1', port: 4331 } })
const base = process.env.PASS5B_BASE || server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  })
  for (const name of cases.length ? cases : Object.keys(plans)) await run(name, plans[name])
} finally {
  await browser?.close()
  await server?.close()
}

function observe() {
  const frames = [],
    events = []
  for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointercancel', 'click']) {
    window.addEventListener(
      type,
      (e) =>
        events.push({
          type,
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
    frames.push({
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

async function run(name, { width, height, touch = false, direct = false, route, manual, target }) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: 1,
  })
  const cdp = await page.context().newCDPSession(page),
    kb = page.keyboard
  const prefix = dir + '/' + name
  const report = {
    name,
    width,
    height,
    route,
    manual,
    target,
    start: new Date(),
    errors: [],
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
  page.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text())
  })
  page.on('pageerror', (e) => report.errors.push(e.stack))
  page.on('requestfailed', (r) => report.errors.push([r.url(), r.failure()]))
  page.on('response', (r) => {
    if (r.status() >= 400) report.errors.push([r.url(), r.status()])
  })
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) report.navigations.push(f.url())
  })
  const read = () => page.evaluate(() => window.viper)
  const until = async (fn, arg, timeout = 100000) => {
    await (await page.waitForFunction(fn, arg, { timeout })).dispose()
    return read()
  }
  const phase = (p) => until((p) => window.viper.phase === p, p)
  const advance = async (sec) => until((t) => window.viper.time >= t, (await read()).time + sec)
  const snap = async (label) => {
    report.steps[label] = await read()
    console.log(new Date().toISOString(), name, label)
    save()
    await page.screenshot({ path: prefix + '-' + label + '.png', timeout: 35000 })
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
        if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.5 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 0.5)
          overlaps.push([first, second])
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
    await page.goto(new URL((direct ? 'mobile.html' : '') + '?telemetry', base).href)
    await until(() => window.viper?.frames >= 3)
    trace = await page.evaluateHandle(observe)
    begin = report.navigations.length
    check(
      'title routing',
      begin === (touch && !direct ? 2 : 1) && page.url().includes('mobile.html') === touch,
    )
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
    if (touch) {
      await send('Start', pt(deck.walkPad, 0, -45), pt(deck.lookPad, 0, 0, 2))
      await send('Move', pt(deck.walkPad, 0, -45), pt(deck.lookPad, -13, -9, 2))
    } else {
      await page.mouse.move(540, 380)
      await page.mouse.down()
      await page.mouse.move(525, 372)
      await page.mouse.up()
      await kb.down('Shift')
      await kb.down('w')
    }
    const moved = await advance(1.45)
    if (touch) await send('End')
    else {
      await kb.up('w')
      await kb.up('Shift')
    }
    check(
      'walk and look',
      Math.abs(moved.deck.yaw - start.deck.yaw) > 0.02 && moved.deck.z < start.deck.z - 2,
      moved.deck,
    )
    check('parked fuselage collision', moved.deck.x >= -4.53 && moved.deck.z > 10.68, moved.deck)
    if (!touch) {
      const before = await read()
      await kb.down('ArrowLeft')
      const after = await advance(0.3)
      await kb.up('ArrowLeft')
      check('keyboard turning', after.deck.yaw > before.deck.yaw)
    }
    // Reproduce the original corner collision. Keep the failed check on record
    // even if walking clear of the obstacle allows the remaining tests to run.
    if (!(await walk('corridor'))) {
      if (touch) await send('Start', pt(deck.walkPad, 0, 45))
      else await kb.down('s')
      await advance(0.85)
      if (touch) await send('End')
      else await kb.up('s')
      await walk('corridor', 'corridor-retry')
    }
    if (!touch) {
      // Facing down the main passage. Walk through the hatch in both directions
      // with the guide off, then take the turn to the launch bay on foot.
      for (const [button, stop, area] of [
        ['s', () => window.viper.deck.z < 26.2, 'landing'],
        ['w', () => window.viper.deck.z >= 40.7, 'corridor'],
        ['d', () => window.viper.deck.x < -4.85, 'launch'],
      ]) {
        await kb.down(button)
        const reach = await until(stop, undefined, 30000).catch(() => read())
        await kb.up(button)
        check('manual crossing to ' + area, reach.deck.area === area && !reach.deck.walking, reach.deck)
        await snap('walk-' + area)
        if (reach.deck.area !== area) break
      }
    }
    await walk('launch')
    if (!touch) {
      await kb.down('s')
      await until(() => window.viper.deck.area === 'corridor', undefined, 20000)
      await kb.up('s')
      const before = await read()
      await kb.down('e')
      const after = await advance(0.3)
      await kb.up('e')
      check('E turns away from an interaction', after.deck?.yaw < before.deck.yaw)
    }
    await walk('ready')
    assert.equal((await read()).deck.area, 'ready')
    await key('e', 'deckUse')
    await until(() => window.viper.deck?.mode === 'brief')
    await controls('brief', 'brief-caprica', 'brief-kobol', 'brief-carillon', 'lockTarget', 'deckClose')
    await key(target === 'kobol' ? '2' : '3', 'brief-' + target)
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
    await walk(route, 'boarding')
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
    if (touch) await send('Start', pt(flight.fire), pt(flight.steer, 20, -8, 2))
    else {
      await kb.down('Space')
      await kb.down('d')
    }
    const fight = await advance(0.8)
    if (touch) await send('End')
    else {
      await kb.up('Space')
      await kb.up('d')
    }
    check(
      'flight guns and raiders',
      fight.shots > space.shots && fight.raiders > 0 && fight.phase === 'flight',
    )
    check(
      'flight controls',
      fight.orientation.some((v, i) => Math.abs(v - space.orientation[i]) > 0.001),
    )
    await snap('dogfight')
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
      const stairs = await until(() => window.viper.disembarking > 0.32 || window.viper.phase === 'ship')
      check('animated exit from cockpit', stairs.disembarking > 0 && stairs.disembarking < 1)
      await snap('stairs')
    }
    const returned = await phase('ship')
    check('disembark beside Viper', returned.deck.area === 'landing' && /board/i.test(returned.deck.action))
    check(
      'preserve mission and target',
      returned.deck.target === target &&
        JSON.stringify(returned.completed) === JSON.stringify(start.completed),
    )
    await snap('disembark')
    await walk('bridge', 'returned-bridge')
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
        check('continuous deck motion', report.stats.maxStep < 1.3)
        check('deck camera follows pilot from first frame', report.stats.maxCameraError < 0.01)
        check(
          'single sortie',
          report.stats.phases.join('/') === 'idle/ship/launch/flight/recovery/ship',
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
