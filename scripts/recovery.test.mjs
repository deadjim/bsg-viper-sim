import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Vector3 } from 'three'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { Glide, inbound, mouth } = await server.ssrLoadModule('/src/bayCourse.ts')
const { Flight } = await server.ssrLoadModule('/src/flight.ts')
const { GALACTICA_ROT } = await server.ssrLoadModule('/src/shared.ts')
await server.close()

test('both aft lanes accept inbound Vipers and ignore launch, outbound and cross traffic', () => {
  const flight = new Flight(() => {})
  flight.resumeOrbit()
  const s = flight.state
  assert.equal(inbound(s), 0)
  for (const side of [-1, 1]) {
    s.pos.copy(mouth(side)).add(new Vector3(2, 1, 108).applyQuaternion(GALACTICA_ROT))
    s.rot.copy(GALACTICA_ROT)
    assert.equal(inbound(s), side)
    for (const yaw of [Math.PI / 2, Math.PI]) {
      s.rot.copy(GALACTICA_ROT).multiply(GALACTICA_ROT.clone().setFromAxisAngle(new Vector3(0, 1, 0), yaw))
      assert.equal(inbound(s), 0)
    }
  }
})

function approach(g, seconds, controls = {}) {
  const input = { pitch: 0, yaw: 0, throttle: 0, ...controls }
  for (let i = 0; i < seconds * 90; i++) if (g.advance(1 / 90, input)) return true
  return false
}

test('manual touchdown requires descent, lateral correction and braking', () => {
  const g = Object.assign(new Glide(), { range: 190, drift: 5 })
  assert.equal(approach(g, 5), false)
  assert.equal(g.altitude, 8)
  assert.equal(approach(g, 2, { pitch: -1 }), false)
  assert.equal(approach(g, 0.55, { yaw: 1, pitch: -1 }), false)
  assert.ok(g.drift < 3 && g.speed > 55)
  assert.equal(approach(g, 1, { pitch: -1, throttle: -1 }), true)
})

test('automatic recovery acquires the pad from a full approach and a late manual handover', () => {
  for (const range of [0, 295])
    for (const drift of [-10, 10]) {
      const g = Object.assign(new Glide(), { range, drift, auto: true, altitude: 10 })
      assert.equal(approach(g, 12), true)
      assert.ok(Math.abs(g.drift) < 3 && g.speed <= 55 && g.range <= 6)
    }
})

test('the manual approach cone excludes high, offset and distant traffic on either side', () => {
  const s = new Flight(() => {}).state
  s.rot.copy(GALACTICA_ROT)
  for (const side of [-1, 1]) {
    for (const [x, y, z] of [[38, 0, 100], [0, 24, 100], [0, 0, 180], [0, 0, -18]]) {
      s.pos.copy(mouth(side)).add(new Vector3(x, y, z).applyQuaternion(GALACTICA_ROT))
      assert.equal(inbound(s), 0)
    }
  }
})

test('manual touch throttle sets the requested approach speed and allows a late brake', () => {
  const g = Object.assign(new Glide(), { range: 118, drift: 1 })
  assert.equal(approach(g, 3, { throttleTarget: 1, pitch: -1 }), false)
  assert.ok(g.speed > 90 && g.altitude >= 0.6)
  assert.equal(approach(g, 2, { throttleTarget: 0, pitch: -1 }), true)
  assert.ok(g.speed <= 55)
})
