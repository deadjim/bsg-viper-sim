import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Vector3 } from 'three'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { Landing, canBoard, lz } = await server.ssrLoadModule('/src/ground/landing.ts')
const { Battle } = await server.ssrLoadModule('/src/ground/battle.ts')
const { Flight } = await server.ssrLoadModule('/src/flight.ts')
await server.close()
const tick = (land, n, x = 0, z = 0, y = 0) => {
  for (let i = 0; i < n; i++) if (land.step(1 / 60, x, z, y)) return true
  return false
}

test('manual flare needs alignment and deliberate descent', () => {
  const land = new Landing()
  assert.equal(tick(land, 360), false)
  assert.ok(land.altitude === 14 && land.range < 1)
  assert.equal(tick(land, 360, 0, 0, -1), false)
  assert.ok(land.altitude > 0)
  tick(land, 21, 1)
  assert.equal(tick(land, 120, 0, 0, -1), true)
})

test('forward thrust can overshoot and reverse can recover', () => {
  const land = new Landing()
  land.drift = 0
  assert.equal(tick(land, 300, 0, 1, -1), false)
  assert.ok(land.range < 0)
  tick(land, 110, 0, -1)
  assert.ok(land.speed < 0)
  land.auto = true
  assert.equal(tick(land, 420), true)
})

test('automatic approach lands within tolerance even at the edges of the corridor', () => {
  for (const drift of [-6, 6])
    for (const range of [-6, 46]) {
      const land = Object.assign(new Landing(), { drift, range, auto: true })
      assert.equal(tick(land, 480), true)
      assert.ok(Math.hypot(land.drift, land.range) < 2.1)
      assert.ok(Math.abs(land.speed) < 3)
    }
})

test('boarding range and objective state are independent, victory still allows walking', () => {
  const game = new Battle('caprica', { height: () => 1, cover: [] }, () => {})
  assert.ok(canBoard(game.player))
  assert.ok(!game.won)
  assert.ok(!canBoard(lz.clone().add(new Vector3(6, 0, 0))))
  game.units = []
  game.wave = 3
  game.step(0.01, 0, 0, false, false)
  assert.ok(game.won)
  const start = game.player.clone()
  for (let i = 0; i < 80; i++) game.step(1 / 60, 0, 1, false, false)
  assert.ok(start.distanceTo(game.player) > 5)
  assert.ok(game.won)
})

test('quick drops populate space on departure and a later landing preserves combat state', () => {
  const flight = new Flight(() => {})
  const s = flight.state
  flight.resumeOrbit()
  assert.equal(s.phase, 'flight')
  assert.ok(s.raiders.length > 0)
  s.kills = 2
  s.raiders.pop()
  const contacts = s.raiders.length
  flight.resumeOrbit()
  assert.equal(s.kills, 2)
  assert.equal(s.raiders.length, contacts)
})

test('the last defeated actor collapses during extraction and remaining bolts expire', () => {
  const g = new Battle('caprica', { height: () => 0, cover: [] }, () => {})
  g.units.forEach((u) => (u.hp = 0))
  g.wave = 3
  g.step(1 / 60, 0, 0, false, false)
  assert.ok(g.won)
  for (let i = 0; i < 60; i++) g.step(1 / 60, 0, 0, false, false)
  assert.equal(g.shots.length, 0)
  assert.equal(g.units.length, 0)
})

test('destroying the final Raider keeps the same flight and brings reinforcements', () => {
  const f = new Flight(() => {})
  f.resumeOrbit()
  const s = f.state
  s.pos.set(560, 870, -3000)
  const place = s.pos.clone()
  s.wave = 2
  s.kills = 11
  s.raiders.length = 0
  s.phase = 'clear'
  f.reinforce()
  f.reinforce()
  assert.equal(s.phase, 'flight')
  assert.ok(s.pos.equals(place))
  assert.equal(s.wave, 3)
  assert.equal(s.raiders.length, 7)
  assert.equal(s.kills, 11)
})
