import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { Battle } = await server.ssrLoadModule('/src/ground/battle.ts')
await server.close()
const newBattle = (world = 'caprica', cover = []) => new Battle(world, { height: () => 0, cover }, () => {})
function advance(game, t, fire = false) {
  for (let i = 0; i < 60 * t; i++) game.step(1 / 60, 0, 0, false, fire)
}
test('Opening sightline, loot, heat lock and recovery', () => {
  const g = newBattle()
  g.equip(2)
  assert.equal(g.weapon, 0)
  advance(g, 0.36, true)
  assert.equal(g.kills, 1)
  g.player.copy(g.loot[0])
  advance(g, 0.1)
  g.equip(2)
  assert.equal(g.weapon, 2)
  g.heat[2] = 0.97
  g.cooldown = 0
  g.shoot()
  assert(g.jam[2])
  advance(g, 1.6)
  assert(!g.jam[2])
})
test('Cover stops a bolt and blocks movement', () => {
  const g = newBattle('kobol', [{ x: 0, z: 11, w: 4, h: 3, d: 1 }])
  assert.equal(g.target().best, undefined)
  for (let i = 0; i < 60; i++) g.step(1 / 60, 0, 1, false, false)
  assert(g.player.z >= 11.5)
})
test('Shield absorbs damage before armor and waits for a quiet interval', () => {
  const g = newBattle()
  g.units.forEach((u) => (u.next = 30))
  g.hurtPlayer(112)
  advance(g, 3)
  assert.equal(g.shield, 0)
  assert.equal(g.armor, 88)
  advance(g, 4)
  assert.equal(g.shield, 100)
})
test('Caprica requires three waves including command shield', () => {
  const g = newBattle()
  for (let wave = 1; wave <= 3; wave++) {
    assert.equal(g.wave, wave)
    if (wave === 3) assert(g.enemies.some((u) => u.gold && u.shield))
    for (const u of g.enemies) g.damage(u, 500, u.pos)
    advance(g, 3.2)
  }
  assert.equal(g.ended, 'Mission complete')
})
test('Carillon requires crossing the perimeter even after sabotage', () => {
  const g = newBattle('carillon')
  g.nodes.forEach((n) => g.explode(n.pos))
  g.units = []
  advance(g, 4)
  assert.equal(g.wave, 1)
  g.player.z = 5
  advance(g, 4)
  assert.equal(g.wave, 3)
  g.time = 180
  advance(g, 0.1)
  assert.equal(g.ended, 'Mines ignited')
})
test('Downhill sprint stays grounded and accepts jump on any stride', () => {
  const g = newBattle()
  g.terrain.height = (_, z) => (z - 14) * 0.26
  for (let i = 0; i < 35; i++) {
    g.step(1 / 60, 0, 1, true, false)
    assert(g.grounded)
  }
  const y = g.player.y
  g.jump()
  advance(g, 0.2)
  assert(g.player.y > y + 0.7)
})

test('Charge follows a rising arc, lands, then applies splash damage and impulse', () => {
  const g = newBattle()
  g.units = g.units.slice(0, 1)
  const unit = g.units[0]
  unit.pos.set(0, 0, 0)
  unit.next = 10
  g.grenade()
  advance(g, 0.1)
  assert(g.shots[0].pos.y > 1.65)
  advance(g, 1.45)
  assert(g.shots[0].pos.y < 1)
  unit.pos.copy(g.shots[0].pos)
  unit.pos.x += 0.75
  advance(g, 0.15)
  assert.equal(g.shots.length, 0)
  assert(g.fx.some((b) => b.kind === 'blast'))
  assert(unit.hp < 85 && unit.kick.length() > 0)
})
test('Enemy capture drains an abandoned beacon and a defended beacon recovers', () => {
  const g = newBattle()
  const base = g.nodes[0].pos
  const enemy = g.units[0]
  enemy.pos.copy(base)
  enemy.pos.x += 1.3
  g.player.z = 21
  advance(g, 0.25)
  const depleted = g.hold
  assert(depleted < 100)
  g.player.copy(base)
  g.player.x -= 2
  advance(g, 0.25)
  assert(g.hold > depleted)
})
