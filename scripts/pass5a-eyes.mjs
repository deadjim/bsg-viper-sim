// Run after npm run build. Live Playwright controls, production game, no clock
// changes, state writes, or debug transitions. The optional 'mission' case uses
// read-only enemy positions to aim the mouse. Other cases fire down the sight.
// 'repeat' checks successive assisted landings and early extraction in one tab.
// 'freeflight' flies by keyboard into Caprica's approach volume, with no cruise.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright'

const plans = {
  desktop: { width: 1280, height: 800, planet: 'caprica' },
  landscape: { width: 844, height: 390, planet: 'kobol', touch: true, auto: true },
  portrait: { width: 390, height: 844, planet: 'carillon', touch: true, direct: true },
  mission: { width: 1280, height: 800, planet: 'caprica', mission: true },
  repeat: { width: 1280, height: 800, planet: 'caprica', trips: ['caprica', 'kobol', 'kobol', 'kobol'] },
  freeflight: { width: 1280, height: 800, planet: 'caprica', auto: true, freeflight: true },
}
const [round, ...cases] = process.argv.slice(2)
assert(
  /^[1-5]$/.test(round) && cases.every((k) => Object.hasOwn(plans, k)),
  'Usage: node scripts/pass5a-eyes.mjs N [desktop|landscape|portrait|mission|repeat|freeflight ...]',
)
const dir = process.env.PASS5B
  ? 'verification/pass5b-round-' + round + '/eyes/planets'
  : (process.env.PASS5A2 ? 'verification/pass5a2-round-' : 'verification/pass5a-round-') + round + '/eyes'
mkdirSync(dir, { recursive: true })
const server = await preview({ base: '/', preview: { host: '127.0.0.1', port: 4328 } })
const base = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-angle=swiftshader',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
    ],
  })
  for (const name of cases.length ? cases : ['desktop', 'landscape', 'portrait']) await play(name)
} finally {
  await browser?.close()
  await server.close()
}

function observe() {
  const frames = [],
    events = []
  const canvas = document.getElementById('view')
  const gl = canvas.getContext('webgl2')
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL || gl.RENDERER)
  let contacts = 0
  for (const type of [
    'pointerdown',
    'pointermove',
    'pointerup',
    'pointercancel',
    'keydown',
    'keyup',
    'pointerlockchange',
    'webglcontextlost',
  ]) {
    document.addEventListener(
      type,
      (e) => {
        if (e.pointerType === 'touch') {
          if (type === 'pointerdown') contacts++
          if (type === 'pointerup' || type === 'pointercancel') contacts--
        }
        events.push({
          at: performance.now(),
          phase: window.viper.phase,
          type,
          trusted: e.isTrusted,
          target: e.target.id,
          contacts,
          key: e.code,
          pointer: e.pointerType,
          x: e.clientX,
          y: e.clientY,
          dx: e.movementX,
          dy: e.movementY,
        })
      },
      true,
    )
  }
  function frame() {
    const a = window.assault,
      v = window.viper
    const { phase, frames: n, selected, speed, launch, fov, cruise, distance, shots, completed } = v
    frames.push({
      at: performance.now(),
      phase,
      n,
      selected,
      speed,
      launch,
      fov,
      cruise,
      distance,
      shots,
      completed,
      position: a?.camera || v.position,
      orientation: a?.orientation,
      yaw: a?.yaw,
      pitch: a?.pitch,
      landing: a?.landing,
      age: a?.age,
      time: a?.time ?? v.time,
      kills: a?.kills,
      fired: a?.fired,
      wave: a?.wave,
      canBoard: a?.canBoard,
      scrollX,
      scrollY,
      scale: visualViewport.scale,
      contacts,
      same: canvas === document.querySelector('#view'),
    })
    requestAnimationFrame(frame)
  }
  frame()
  return { frames, events, renderer }
}

function summarize(frames) {
  const summary = []
  for (const f of frames) {
    let group = summary.at(-1)
    if (group?.phase !== f.phase) summary.push((group = { phase: f.phase, count: 0, travel: 0, ms: [] }))
    group.count++
    if (group.last) {
      group.ms.push(f.at - group.last.at)
      group.travel += Math.hypot(...f.position.map((v, i) => v - group.last.position[i]))
    }
    group.last = f
  }
  return summary.map(({ phase, count, travel, ms }) => {
    ms.sort((a, b) => a - b)
    const pct = (p) => Math.round(ms[Math.floor(p * ms.length)] || 0)
    return {
      phase,
      count,
      travel: +travel.toFixed(2),
      medianMs: pct(0.5),
      p95Ms: pct(0.95),
      maxMs: Math.round(ms.at(-1) || 0),
    }
  })
}

async function play(name) {
  const config = plans[name]
  const { width, height, planet, touch, direct, mission, auto, trips } = config
  const report = {
    config,
    browser: browser.version(),
    start: new Date(),
    accelerated: false,
    idealAim: !!mission,
    errors: [],
    warnings: [],
    navigations: [],
    checks: [],
    steps: {},
    controls: {},
  }
  const page = await browser.newPage({
    viewport: { width, height },
    ...(touch && {
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    }),
  })
  const cdp = await page.context().newCDPSession(page)
  const kb = page.keyboard
  const err = (...data) => {
    report.errors.push(data)
    console.error(name, ...data)
  }
  page.on('console', (m) => {
    if (m.type() === 'error') err('console', m.text())
    if (m.type() === 'warning' && !report.warnings.includes(m.text())) report.warnings.push(m.text())
  })
  page.on('pageerror', (e) => err('page', e.stack || e.message))
  page.on('crash', () => err('crash'))
  page.on('requestfailed', (r) => err('request', r.url(), r.failure()))
  page.on('response', (r) => {
    if (r.status() >= 400) err('http', r.url(), r.status())
  })
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) report.navigations.push(frame.url())
  })
  const check = (label, pass, detail) => {
    console.log(new Date().toISOString().slice(11, 19), name, pass ? 'ok' : 'FAIL', label, detail ?? '')
    report.checks.push({ label, pass: !!pass, detail })
    if (!pass) process.exitCode = 1
  }
  const save = () => writeFileSync(dir + '/' + name + '.json', JSON.stringify(report, null, 2) + '\n')
  const read = () => page.evaluate(() => ({ v: window.viper, a: window.assault }))
  const until = async (fn, arg, timeout = 90000) => {
    await (await page.waitForFunction(fn, arg, { timeout })).dispose()
    return read()
  }
  const phase = (label) => until((target) => window.viper.phase === target, label)
  const advance = async (seconds) =>
    until((t) => window.assault.time >= t || !!window.assault.ended, (await read()).a.time + seconds)
  const snap = async (id) => {
    report.steps[id] = await read()
    save()
    await page.screenshot({ path: dir + '/' + name + '-' + id + '.png', scale: 'css', timeout: 20000 })
  }
  const pick = (id) => page.locator('#' + id)[touch ? 'tap' : 'click']({ timeout: 8500 })
  const key = (key, id) => (touch ? pick(id) : kb.press(key))
  const hit = async (group, ...ids) => {
    const boxes = (report.controls[group] = await page.evaluate(
      (ids) =>
        Object.fromEntries(
          ids.map((id) => {
            const el = document.getElementById(id)
            if (!el) return [id, { hit: false }]
            const { x, y, width: w, height: h } = el.getBoundingClientRect()
            const cx = x + w / 2,
              cy = y + h / 2
            return [
              id,
              {
                x: cx,
                y: cy,
                w,
                h,
                hit: el.contains(document.elementFromPoint(cx, cy)),
                text: el.textContent.trim(),
              },
            ]
          }),
        ),
      ids,
    ))
    const bad = ids.filter((id) => !boxes[id].hit || (touch && (boxes[id].w < 44 || boxes[id].h < 44)))
    check(group + ' control centers reachable' + (touch ? ' with 44px targets' : ''), !bad.length, bad)
    return boxes
  }
  const contact = (b, id = 1, dx = 0, dy = 0) => ({ id, x: b.x + dx, y: b.y + dy })
  const send = (type, ...touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
  let trace, begin
  try {
    console.log(name, 'loading', planet, width, height)
    await page.goto(base + (direct ? 'mobile.html' : '') + '?telemetry')
    await until(() => window.viper?.frames >= 3)
    trace = await page.evaluateHandle(observe)
    begin = report.navigations.length
    check(
      'initial routing',
      begin === (touch && !direct ? 2 : 1) && page.url().includes('mobile.html') === !!touch,
      report.navigations.slice(),
    )
    const titles = await hit('title', 'launch', 'assault')
    check('primary launch', /Launch Sortie.*Tube/i.test(titles.launch.text))
    await snap('title')
    if (trips) {
      await repeatSorties({ page, cdp, kb, phase, until, read, check, snap, report, trips })
      check('no navigation after title', begin === report.navigations.length)
      check(
        'healthy WebGL',
        await page.evaluate(() => document.querySelector('#view').getContext('webgl2').getError() === 0),
      )
      return
    }
    if (mission) {
      await pick('assault')
      await pick(planet)
      const orders = await page.locator('#orders').innerText()
      await pick('book')
      check('Warbook', orders !== (await page.locator('#orders').innerText()))
      await snap('warbook')
      await pick('direct')
    } else {
      await key('Space', 'launch')
      await phase('launch')
      await snap('tube')
      await phase('flight')
      const { v: space } = await until(
        () => window.viper.launch === 1 && !document.getElementById('orbital').hidden,
      )
      check(
        'tube egress and live Raiders',
        space.speed > 0 && space.raiders > 0 && !space.shots,
        space.raiders,
      )
      await snap('space')
      const deck = await hit(
        'flight',
        'navPlanet',
        'approach',
        ...(touch ? ['stick', 'fire', 'turbo', 'throttle', 'film'] : []),
      )
      await key('g', 'film')
      check('film mode toggles on', (await read()).v.film)
      await key('g', 'film')
      if (touch) {
        await send('Start', contact(deck.stick, 1, 12), contact(deck.fire, 2))
        await until(() => window.viper.shots > 0)
        await send('End')
      } else {
        await kb.down('d')
        await kb.down('Space')
        await until(() => window.viper.shots > 0)
        await kb.up('Space')
        await kb.up('d')
      }
      const { v: fight } = await read()
      check(
        'steer and fire',
        fight.shots > 0 && !fight.film && Math.abs(fight.orientation[1]) > 0,
        fight.shots,
      )
      const choices = ['kobol', 'carillon', 'galactica', 'caprica']
      for (const [index, p] of choices.entries()) {
        await key(index === 1 ? 'Tab' : 'p', 'navPlanet')
        check('target ' + p, (await read()).v.selected === p)
        if (p === planet) break
      }
      if (config.freeflight) {
        await flyToCaprica({ kb, until, read, check, snap })
      } else {
        await key('l', 'approach')
        const { v: cruise } = await until(() => window.viper.cruise)
        await until((d) => window.viper.distance < d * 0.6, cruise.distance)
        await snap('cruise')
        if (name === 'landscape') {
          await until(() => window.viper.distance <= 620 || window.viper.phase === 'entry')
          if ((await read()).v.phase === 'flight')
            await page.touchscreen.tap(deck.approach.x, deck.approach.y)
        }
      }
      const { a: entry } = await phase('entry')
      check('approach to selected planet', entry.planet === planet && !entry.landing.auto)
      await snap('entry')
      if (auto) await key('l', 'assist')
      await until(() => window.assault.age > 3.15 || window.assault.phase === 'landing')
      await snap('cloudbreak')
      await phase('landing')
      const { a: initial } = await read()
      if (auto) {
        check('one press auto-land', initial.landing.auto)
      } else {
        const panel = await hit('landing', 'assist', ...(touch ? ['drift', 'faster', 'slower'] : []))
        // Add forward thrust, brake below capture speed, then correct drift.
        const thrust = async (forward, threshold) => {
          const code = forward ? 'r' : 'f'
          if (touch) await send('Start', contact(forward ? panel.faster : panel.slower))
          else await kb.down(code)
          await (
            await page.waitForFunction(
              ([sign, t]) => sign * (window.assault.landing.speed - t) > 0,
              [forward ? 1 : -1, threshold],
              { timeout: 5000 },
            )
          ).dispose()
          if (touch) await send('End')
          else await kb.up(code)
          return (await read()).a.landing.speed
        }
        const high = await thrust(true, 7.45)
        const low = await thrust(false, 7.6)
        check('manual thrust and brake', high > initial.landing.speed && low < high, { high, low })
        let speed = low
        for (let i = 0; i < 4 && (speed < 2 || speed > 8.8); i++)
          speed = await thrust(speed < 2, speed < 2 ? 2.4 : 7.6)
        if (touch) await send('Start', contact(panel.drift, 1, panel.drift.w * 0.14))
        else await kb.down('d')
        await until(() => window.assault.landing.drift > -1.3)
        if (touch) await send('Move', contact(panel.drift, 1, 0, panel.drift.h * 0.36))
        else {
          await kb.up('d')
          await kb.down('s')
        }
        const {
          a: { landing: manual },
        } = await until(() => window.assault.landing.altitude < 12.5)
        check(
          'manual steering and descent',
          !manual.auto && manual.drift > initial.landing.drift && manual.altitude < initial.landing.altitude,
          manual,
        )
      }
      await snap('landing')
      const { a: land } = await phase('touchdown')
      if (!auto) {
        if (touch) await send('End')
        else await kb.up('s')
      }
      check(
        'gear lock',
        land.landing.altitude === 0 &&
          Math.hypot(land.landing.range, land.landing.drift) < 2.1 &&
          land.landing.auto === !!auto,
      )
      await snap('touchdown')
    }
    await phase('ground')
    const { a: foot } = await until(() => window.assault.time > 0)
    check(
      'disembark at Viper, combat active',
      foot.planet === planet && foot.canBoard && foot.enemies.length && foot.radio && foot.fired[0] === 0,
      { position: foot.player, enemies: foot.enemies.length, radio: foot.radio },
    )
    const controls = await hit(
      'ground',
      'board',
      ...(touch ? ['padMove', 'trigger', 'cycle', 'hop', 'charge'] : []),
    )
    await snap('ground')
    if (touch) await send('Start', contact(controls.trigger, 1))
    else await kb.down('f')
    const { a: volley } = await advance(0.5)
    if (touch) await send('End')
    else await kb.up('f')
    check('live pistol fire and kill', volley.fired[0] >= 2 && volley.kills > 0, {
      shots: volley.fired,
      kills: volley.kills,
    })
    await snap('fire')
    if (mission) {
      await finishMission({ page, kb, read, advance, check, snap })
    } else {
      // Leave boarding range and return on foot. Use two thumbs to look and
      // move at once on touch screens.
      if (touch) {
        const left = contact(controls.padMove, 1, 0, -34)
        const right = contact(controls.trigger, 2)
        await send('Start', left, right)
        await send('Move', left, { ...right, x: right.x + 22, y: right.y - 12 })
      } else await kb.down('w')
      const { a: far } = await until(() => !window.assault.canBoard || window.assault.time > 6)
      if (touch) await send('End')
      else await kb.up('w')
      check(
        'walk out and get extraction bearing',
        !far.canBoard && (!touch || far.yaw > 0) && (await page.locator('#extract').isVisible()),
        { position: far.player, yaw: far.yaw },
      )
      await snap('away')
      if (touch) await send('Start', contact(controls.padMove, 1, 0, 34))
      else await kb.down('s')
      const { a: back } = await until(() => window.assault.canBoard || window.assault.time > 8)
      if (touch) await send('End')
      else await kb.up('s')
      check('return to parked Viper', back.canBoard && !back.ended, back.player)
    }
    await key('e', 'board')
    await phase('boarding')
    await snap('boarding')
    await phase('boarded')
    await hit('boarded', 'lift')
    await snap('ready')
    await key(mission ? 'Shift' : 'Space', 'lift')
    await phase('liftoff')
    await snap('liftoff')
    const { v: returned } = await phase('flight')
    const { v: stayed } = await until((t) => window.viper.time > t + 0.7, returned.time)
    check(
      'back in flight, moving away',
      stayed.phase === 'flight' &&
        stayed.distance > returned.distance &&
        stayed.shots === returned.shots &&
        !stayed.turbo &&
        !stayed.cruise,
      [returned.distance, stayed.distance],
    )
    check(
      mission ? 'victory recorded' : 'early exit stays unfinished',
      stayed.completed.includes(planet) === !!mission,
      stayed.completed,
    )
    await snap('orbit')
    await key('p', 'navPlanet')
    check('can select next planet', (await read()).v.selected !== planet)
    if (name === 'desktop') {
      await kb.press('h')
      await page.locator('[data-mode="mouse"]').click()
      await kb.press('h')
      await page.mouse.move(760, 400)
      await page.mouse.down()
      const { v: aim } = await until((n) => window.viper.shots > n, stayed.shots)
      await page.mouse.up()
      check('mouse flight guns', aim.mode === 'mouse' && aim.shots > stayed.shots)
    }
    check('no navigation after title', begin === report.navigations.length)
    check(
      'healthy WebGL',
      await page.evaluate(() => document.querySelector('#view').getContext('webgl2').getError() === 0),
    )
  } catch (e) {
    err('harness', e.stack)
    await snap('failure').catch(() => {})
  } finally {
    if (trace) {
      try {
        const { frames, events, renderer } = await trace.jsonValue()
        const summary = summarize(frames)
        Object.assign(report, { renderer, summary, events, frames })
        console.table(summary)
        const expected = mission
          ? 'idle ground boarding boarded liftoff flight'
          : 'idle launch flight' +
            ' entry landing touchdown ground boarding boarded liftoff flight'.repeat(trips?.length || 1)
        check('full phase order', summary.map((s) => s.phase).join(' ') === expected)
        check(
          'continuous canvas and camera movement',
          frames.every((f) => f.same) &&
            summary
              .filter((s) => ['entry', 'landing', 'touchdown', 'boarding', 'liftoff'].includes(s.phase))
              .every((s) => s.travel > 1),
        )
        check(
          'trusted inputs and no context loss',
          events.every((e) => e.trusted && e.type !== 'webglcontextlost'),
        )
        if (config.freeflight)
          check(
            'keyboard-only flight without cruise or early entry key',
            events.every((e) => !e.pointer && !(e.key === 'KeyL' && e.phase === 'flight')) &&
              !frames.some((f) => f.cruise),
          )
        if (touch)
          check(
            'two thumbs without page pan, zoom or canceled gestures',
            events.some((e) => e.contacts >= 2) &&
              !events.some((e) => e.type === 'pointercancel') &&
              frames.every((f) => !f.scrollX && !f.scrollY && f.scale === 1),
          )
      } catch (e) {
        err('trace', e.stack)
      }
    }
    check('zero errors', !report.errors.length)
    report.finish = new Date()
    save()
    await page.close()
  }
}

// Supplemental desktop quick-drop. Drive the real pointer lock with relative
// mouse motion computed from the observed eye and Centurion positions. Sprint
// up the central lane to collect the dropped rifle and return along that lane.
async function finishMission({ page, kb, read, advance, check, snap }) {
  let x = 640,
    y = 400
  await page.mouse.click(x, y)
  await page.waitForFunction(() => document.pointerLockElement?.id === 'field', null, { timeout: 5000 })
  const aim = async (a, yaw, pitch) => {
    const delta = yaw - a.yaw
    x += Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) / 0.0023)
    y += Math.round((a.pitch - pitch) / 0.0023)
    await page.mouse.move(x, y)
  }
  const faceFront = async () => {
    const { a } = await read()
    await aim(a, 0, -0.04)
  }
  await faceFront()
  const { a: aimed } = await read()
  check('pointer lock and mouse look', Math.abs(aimed.pitch + 0.04) < 0.005)
  let lastChange = 0,
    previous = '',
    shooting = false,
    collected = false,
    wave = 0
  for (let i = 0; i < 550; i++) {
    const { a } = await read()
    if (a.ended || a.time > 60) break
    if (a.wave !== wave) {
      wave = a.wave
      console.log('Caprica wave', wave, a.time, 'shield', a.shield, 'armor', a.armor)
      if (wave === 3) await snap('command')
    }
    if (!a.enemies.length) {
      if (shooting) {
        await page.mouse.up()
        shooting = false
      }
      if (!collected) {
        await faceFront()
        await kb.down('Shift')
        await kb.down('w')
        const t = a.time
        await page.waitForFunction(
          (t) => window.assault.rifle || window.assault.player[2] < 1 || window.assault.time > t + 1.6,
          t,
        )
        await kb.up('w')
        await kb.up('Shift')
        const { a: pickup } = await read()
        check('rifle pickup', pickup.rifle && pickup.charges > 3, pickup.player)
        collected = true
        await snap('loot')
      } else await advance(0.18)
      continue
    }
    const [px, py, pz] = a.player
    const distance = (u) => Math.hypot(u.pos[0] - px, u.pos[2] - pz)
    const target = a.enemies.sort((b, c) => distance(b) - distance(c))[0]
    const [tx, ty, tz] = target.pos
    const id = [a.wave, a.kills, target.hp, target.shield].join('/')
    if (id !== previous) {
      previous = id
      lastChange = a.time
    }
    if (a.time - lastChange > 1) {
      await kb.press('Space')
      lastChange = a.time
    }
    const weapon = (a.rifle ? [2, 0, 1] : [0, 1]).find((w) => a.heat[w] < 0.75)
    if (weapon !== undefined && weapon !== a.weapon) await kb.press(String(weapon + 1))
    await aim(a, Math.atan2(tx - px, pz - tz), Math.atan2(ty + 1.87 - py - 1.65, distance(target)))
    if (!shooting) {
      await page.mouse.down()
      shooting = true
    }
    await advance(0.07)
  }
  if (shooting) await page.mouse.up()
  const { a: end } = await read()
  check('beacon defended through command wave', end.ended === 'Mission complete' && end.kills === 16, {
    kills: end.kills,
    wave: end.wave,
    shots: end.fired,
    time: end.time,
    ended: end.ended,
  })
  await snap('result')
  if (end.ended !== 'Mission complete') throw new Error('Mission did not finish successfully')
  await faceFront()
  await kb.down('Shift')
  await kb.down('s')
  await page.waitForFunction(() => window.assault.canBoard, null, { timeout: 25000 })
  await kb.up('s')
  await kb.up('Shift')
  await snap('return')
}

// Capture compositor output independently of the in-game RAF log. Checking the
// thumbnails catches a canvas that was cleared before the next scene rendered.
async function repeatSorties({ page, cdp, kb, phase, until, read, check, snap, report, trips }) {
  const cast = []
  cdp.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
    cast.push({ at: metadata.timestamp, data })
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  const memory = (report.memory = [])
  await kb.press('Space')
  await phase('launch')
  await phase('flight')
  await until(() => !document.getElementById('orbital').hidden)
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 70,
    maxWidth: 240,
    maxHeight: 150,
    everyNthFrame: 1,
  })
  for (const [i, target] of trips.entries()) {
    const label = 'trip ' + (i + 1) + ' ' + target
    for (let j = 0; j < 3 && (await read()).v.selected !== target; j++) await kb.press('Tab')
    check(label + ' selected', (await read()).v.selected === target)
    await kb.press('l')
    await phase('entry')
    await kb.press('l')
    await phase('landing')
    const { a } = await phase('ground')
    check(label + ' assisted touchdown', a.planet === target && a.landing.auto && a.canBoard)
    await snap('visit-' + (i + 1))
    await kb.press('e')
    await phase('boarding')
    await phase('boarded')
    await kb.press('Shift')
    await phase('liftoff')
    const { v } = await phase('flight')
    const { v: orbit } = await until((t) => window.viper.time > t + 1, v.time)
    check(label + ' early exit', !orbit.completed.length && orbit.distance > v.distance && !orbit.turbo)
    const counts = await cdp.send('Memory.getDOMCounters')
    const entry = { planet: target, ...orbit.memory, ...counts }
    memory.push(entry)
    console.log(label, entry)
  }
  await cdp.send('Page.stopScreencast')
  const [prior, last] = memory.slice(-2)
  check(
    'stable GPU counts on warmed repeat',
    last.textures <= prior.textures && last.geometries <= prior.geometries,
    memory,
  )
  const samples = (report.compositor = [])
  for (let i = 0; i < cast.length; i += 50) {
    const values = await page.evaluate(
      async (batch) => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const result = []
        for (const { at, data } of batch) {
          const blob = new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/jpeg' })
          const bmp = await createImageBitmap(blob)
          ctx.drawImage(bmp, 0, 0, 80, 50)
          bmp.close()
          const rgba = ctx.getImageData(0, 0, 80, 50).data
          let sum = 0,
            sq = 0,
            max = 0
          for (let j = 0; j < rgba.length; j += 4) {
            const v = (rgba[j] + rgba[j + 1] + rgba[j + 2]) / 3
            sum += v
            sq += v * v
            max = Math.max(max, v)
          }
          const mean = sum / 4000
          const deviation = Math.sqrt(Math.max(0, sq / 4000 - mean * mean))
          result.push({ at, mean: +mean.toFixed(1), deviation: +deviation.toFixed(1), peak: Math.round(max) })
        }
        return result
      },
      cast.slice(i, i + 50),
    )
    samples.push(...values)
  }
  const suspect = []
  for (const [i, f] of samples.entries())
    if (f.deviation < 5 || f.peak < 30) {
      if (suspect.length < 5)
        writeFileSync(dir + '/repeat-dim-' + i + '.jpg', Buffer.from(cast[i].data, 'base64'))
      suspect.push(i)
    }
  check('no blank sampled compositor frames', samples.length > 100 && suspect.length === 0, {
    samples: samples.length,
    suspect,
  })
}

// Read the current position and orientation to steer with the same four keys
// as the pilot. The center is the sector coordinate in orbitWorlds.ts. Flying
// toward alternating bearings keeps the Raiders from leading a straight run.
async function flyToCaprica({ kb, until, read, check, snap }) {
  const { Quaternion, Vector3 } = await import('three')
  const { v: start } = await read()
  let v = start,
    turbo = false,
    peak = 0,
    halfway = false,
    inRange = false
  await kb.down('r')
  while (v.phase === 'flight' && !v.transit && v.time - start.time < 48) {
    if (!turbo && v.boost > 0.72) {
      await kb.down('Shift')
      turbo = true
    } else if (turbo && v.boost < 0.12) {
      await kb.up('Shift')
      turbo = false
    }
    peak = Math.max(peak, v.speed)
    const direction = new Vector3(-410, 1200, -4600)
      .sub(new Vector3().fromArray(v.position))
      .applyQuaternion(new Quaternion().fromArray(v.orientation).invert())
      .normalize()
    const offset = v.distance > 900 ? 0.11 * Math.sin((v.time - start.time) * 2.3) : 0
    const yaw = direction.x + offset,
      pitch = direction.y
    if (Math.abs(yaw) > 0.054) await kb.press(yaw > 0 ? 'd' : 'a')
    if (Math.abs(pitch) > 0.054) await kb.press(pitch > 0 ? 'w' : 's')
    if (!halfway && v.distance < start.distance * 0.55) {
      halfway = true
      await snap('direct')
    }
    if (!inRange && v.distance < 610) {
      inRange = true
      await snap('in-range')
    }
    const result = await until(
      (t) => window.viper.phase !== 'flight' || window.viper.transit || window.viper.time >= t,
      v.time + 0.17,
    )
    v = result.v
  }
  await kb.up('r')
  if (turbo) await kb.up('Shift')
  check(
    'direct atmospheric crossing by pitch, yaw and turbo',
    halfway && inRange && peak > 190 && v.distance <= 235 && (v.transit || v.phase === 'entry'),
    { start: start.distance, end: v.distance, peak, seconds: v.time - start.time, phase: v.phase },
  )
  if (!v.transit && v.phase !== 'entry') throw new Error('Direct approach ended in ' + v.phase)
}
