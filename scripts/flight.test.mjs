import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3 } from 'three'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { Flight } = await server.ssrLoadModule('/src/flight.ts')
const { Input } = await server.ssrLoadModule('/src/input.ts')
const { insideHull } = await server.ssrLoadModule('/src/combatHull.ts')
const { GALACTICA, GALACTICA_ROT, BASESTAR, EXIT } = await server.ssrLoadModule('/src/shared.ts')
await server.close()

const coast = { pitch: 0, yaw: 0, roll: 0, throttle: 0, turbo: false, fire: false }
function launch(flight) {
  flight.launch()
  assert.equal(flight.state.phase, 'launch')
  flight.step(1, coast)
  assert.equal(flight.state.pos.z, 0)
  flight.step(3.21, coast)
  assert.equal(flight.state.phase, 'launch')
  flight.step(0.06, coast)
  assert.equal(flight.state.phase, 'flight')
  assert.ok(flight.state.pos.z <= -EXIT)
}

test('capital ship collisions include both pods and leave the launch corridor open', () => {
  assert.ok(insideHull(GALACTICA))
  assert.ok(insideHull(BASESTAR))
  for (const dx of [445, -445]) {
    assert.ok(insideHull(GALACTICA.clone().add(new Vector3(dx, 0, 0).applyQuaternion(GALACTICA_ROT))))
    assert.ok(!insideHull(GALACTICA.clone().add(new Vector3(dx, 160, 0).applyQuaternion(GALACTICA_ROT))))
  }
  assert.ok(!insideHull(new Vector3(0, 0, -EXIT - 1)))
  for (const hull of [GALACTICA, BASESTAR]) {
    const flight = new Flight(() => {})
    launch(flight)
    flight.state.pos.copy(hull)
    flight.step(1 / 60, coast)
    assert.equal(flight.state.phase, 'dead')
  }
})

test('a coasting Viper takes Raider fire, dies and relaunches fully repaired', () => {
  const events = []
  const flight = new Flight(event => events.push(event))
  launch(flight)
  const s = flight.state
  for (let i = 0; i < 60 * 60 && s.phase === 'flight'; i++) flight.step(1 / 60, coast)
  assert.equal(s.phase, 'dead')
  assert.equal(s.hull, 0)
  assert.equal(s.shield, 0)
  assert.ok(events.includes('hit'))
  assert.equal(events.filter(e => e === 'catapult').length, 1)
  launch(flight)
  assert.equal(s.wave, 1)
  assert.equal(s.shield, 1)
  assert.equal(s.hull, 1)
})

test('following the lead indicator with twin guns clears a wave and unlocks more Raiders', () => {
  const flight = new Flight(() => {})
  launch(flight)
  const s = flight.state
  const initial = s.raiders.length
  const clamp = x => Math.max(-1, Math.min(1, x))
  for (let i = 0; i < 30 * 60 && s.phase === 'flight'; i++) {
    const aim = s.lead.clone().sub(s.pos).applyQuaternion(s.rot.clone().invert()).normalize()
    const yaw = clamp(Math.atan2(-aim.x, -aim.z) * 3.3)
    const pitch = clamp(aim.y * 3.3)
    flight.step(1 / 60, { ...coast, pitch, yaw, fire: true })
  }
  assert.equal(s.phase, 'clear')
  assert.equal(s.kills, initial)
  assert.equal(s.shots % 2, 0)
  launch(flight)
  assert.equal(s.wave, 2)
  assert.ok(s.raiders.length > initial)
})

// A minimal stand-in for DOM events and the browser's gamepad snapshot, confined
// to this test process. Use the same target for canvas and document to model
// mouse events that originate on the canvas and bubble up to document.
function inputFixture(t) {
  const canvas = new EventTarget()
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 500 })
  globalThis.window = new EventTarget()
  globalThis.document = canvas
  const pads = []
  navigator.getGamepads = () => pads
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
    delete navigator.getGamepads
  })
  const commands = []
  const input = new Input(canvas, code => commands.push(code))
  input.enabled = true
  return { input, canvas, pads, commands }
}

test('mouse stick steers from center and releases guns and turbo without pointer lock', t => {
  const { input, canvas } = inputFixture(t)
  input.mode = 'mouse'
  canvas.dispatchEvent(Object.assign(new Event('mousemove'), { clientX: 500, clientY: 250 }))
  assert.equal(Math.abs(input.read().pitch), 0)
  canvas.dispatchEvent(Object.assign(new Event('mousemove'), { clientX: 800, clientY: 100 }))
  canvas.dispatchEvent(Object.assign(new Event('mousedown'), { buttons: 3 }))
  const controls = input.read()
  assert.ok(controls.yaw < 0 && controls.pitch > 0 && controls.fire && controls.turbo)
  window.dispatchEvent(Object.assign(new Event('mouseup'), { buttons: 0 }))
  assert.ok(!input.read().fire && !input.read().turbo)
  input.enabled = false
  assert.deepEqual(input.stick, { x: 0, y: 0 })
})

test('standard gamepad applies deadzones, triggers and single-press commands', t => {
  const { input, pads, commands } = inputFixture(t)
  input.mode = 'gamepad'
  const pad = { connected: true, axes: [0.06, -0.09, 0.08], buttons: [] }
  pads.push(pad)
  const still = input.read()
  assert.ok(!still.pitch && !still.yaw && !still.roll && input.connected)
  pad.axes = [-1, -1, 1]
  for (const index of [0, 5, 6, 7]) pad.buttons[index] = { pressed: true }
  const controls = input.read()
  assert.deepEqual(controls, { pitch: 1, yaw: 1, roll: -1, throttle: 1, fire: true, turbo: true })
  input.read()
  assert.deepEqual(commands, ['KeyL'])
  pad.connected = false
  assert.deepEqual(input.read(), coast)
  assert.equal(input.connected, false)
})

test('brief keyboard taps survive between frames and release on the next tick', t => {
  const { input } = inputFixture(t)
  for (const code of ['KeyW', 'KeyD', 'KeyE', 'KeyR', 'ShiftLeft']) {
    window.dispatchEvent(Object.assign(new Event('keydown'), { code }))
    window.dispatchEvent(Object.assign(new Event('keyup'), { code }))
  }
  assert.deepEqual(input.read(), { pitch: 1, yaw: -1, roll: -1, throttle: 1, fire: false, turbo: true })
  assert.deepEqual(input.read(), coast)
})

test('short taps adjust aim while sustained yaw banks, turns, then levels', () => {
  const flight = new Flight(() => {})
  launch(flight)
  const s = flight.state
  const forward = () => new Vector3(0, 0, -1).applyQuaternion(s.rot)
  const up = () => new Vector3(0, 1, 0).applyQuaternion(s.rot)
  flight.step(.06, { ...coast, yaw: 1 })
  assert.ok(forward().x < -.01)
  flight.step(.1, coast)
  const settled = forward()
  assert.ok(settled.x > -.08)
  flight.step(.15, coast)
  assert.ok(forward().angleTo(settled) < .002)
  flight.step(.65, { ...coast, yaw: 1 })
  assert.ok(up().angleTo(new Vector3(0, 1, 0)) > .6)
  assert.ok(forward().angleTo(settled) > .95)
  flight.step(.6, coast)
  assert.ok(up().angleTo(new Vector3(0, 1, 0)) < .01)
})

test('the opening Raider is within twin-gun reach on the launch heading', () => {
  const flight = new Flight(() => {})
  launch(flight)
  flight.step(.8, { ...coast, fire: true })
  assert.ok(flight.state.kills >= 1)
  assert.ok(flight.state.shots > 0)
  assert.equal(flight.state.shots % 2, 0)
})

test('two rapid trigger taps discharge two pairs, then stop', () => {
  const flight = new Flight(() => {})
  launch(flight)
  for (const fire of [true, false, true, false]) flight.step(1 / 60, { ...coast, fire })
  flight.step(.4, coast)
  assert.equal(flight.state.shots, 4)
})

test('digital pitch and yaw can track and clear contacts even at ten input samples per second', () => {
  const flight = new Flight(() => {})
  launch(flight)
  const s = flight.state
  const axis = error => Math.abs(error) > .06 ? Math.sign(error) : 0
  for (let i = 0; i < 300 && s.phase === 'flight'; i++) {
    const aim = s.lead.clone().sub(s.pos).applyQuaternion(s.rot.clone().invert()).normalize()
    const yaw = axis(Math.atan2(-aim.x, -aim.z))
    flight.step(.1, { ...coast, pitch: axis(aim.y), yaw, fire: true })
  }
  assert.equal(s.phase, 'clear')
})

test('touch throttle moves smoothly to a set position independent of frame rate', () => {
  const results = []
  for (const fps of [10, 60, 120]) {
    const f = new Flight(() => {})
    launch(f)
    for (const target of [1, 0, .67]) {
      const input = { ...coast, throttleTarget: target }
      const previous = f.state.throttle
      f.step(1 / fps, input)
      assert.ok(f.state.throttle > Math.min(target, previous) && f.state.throttle < Math.max(target, previous))
      for (let i = 1; i < fps / 2; i++) f.step(1 / fps, input)
      assert.ok(Math.abs(f.state.throttle - target) < .001)
      results.push(f.state.throttle)
    }
  }
  results.forEach((value, i) => assert.ok(Math.abs(value - results[i % 3]) < 1e-8))
})

test('explicit relaunch clears a live sortie, ordinary launch cannot interrupt flight', () => {
  const f = new Flight(() => {})
  launch(f)
  f.step(.6, { ...coast, turbo: true, fire: true })
  const s = f.state
  assert.ok(s.shots > 0 && s.boost < 1)
  f.launch()
  assert.equal(s.phase, 'flight')
  f.launch(true)
  assert.equal(s.phase, 'launch')
  assert.equal(s.boost, 1)
  assert.equal(s.shots + s.kills + s.bolts.length + s.raiders.length, 0)
  f.step(.5, coast)
  f.launch(true)
  assert.ok(s.launch > 0)
  f.step(3.8, coast)
  assert.equal(s.phase, 'flight')
  assert.equal(s.raiders.length, 5)
})
