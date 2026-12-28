import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())
const { rooms, plan, route, world, local, zone, inside, radius } =
  await vite.ssrLoadModule('/src/deck/plan.ts')
const stop = (id) => world(id, ...plan[id].stop)
const valid = (x, z) => inside(zone(x, z), x, z)
test('Each physical deck route crosses open space in both directions', () => {
  for (const a of rooms)
    for (const b of rooms) {
      const start = stop(a),
        end = stop(b)
      assert.equal(zone(start.x, start.z), a)
      const path = route(start, end, valid)
      assert.deepEqual(path.at(-1), end, a + ' to ' + b)
      let p = start
      for (const t of path) {
        for (let i = 0; i <= 500; i++) {
          assert.ok(valid(p.x + ((t.x - p.x) * i) / 500, p.z + ((t.z - p.z) * i) / 500), a + ' to ' + b)
        }
        p = t
      }
    }
})
test('Door transforms are invertible and outside walls cannot be crossed', () => {
  for (const a of rooms) {
    const p = world(a, 0, 3)
    assert.deepEqual(local(a, p.x, p.z), { x: 0, z: 3 })
    const q = world(a, 1.6, plan[a].d / 2 - 0.05)
    if (a !== 'corridor') assert.equal(valid(q.x, q.z), false)
  }
})
test('Quick walk can leave the boarding stair / fuselage collision corner', () => {
  const blocks = [
    [-5.6, 13.14, 1.55, 6.24],
    [-3.8, 11.77, 1.53, 4.14],
  ]
  const ok = (x, z) =>
    valid(x, z) &&
    !blocks.some(([u, v, w, d]) => Math.abs(x - u) < w / 2 + radius && Math.abs(z - v) < d / 2 + radius)
  const from = { x: -4.50716072, z: 14.15571932 }
  assert.ok(ok(from.x, from.z))
  assert.ok(!ok(-4.5, 14))
  assert.deepEqual(route(from, stop('corridor'), ok).at(-1), stop('corridor'))
})
