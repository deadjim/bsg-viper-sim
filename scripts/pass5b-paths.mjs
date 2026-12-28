// Geometry-only check. Build every production set to include its prop
// footprints. This is separate from the input-driven gameplay tests.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const server = await createServer({ server: { host: '127.0.0.1', port: 4368, hmr: false } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox'],
  })
  const page = await browser.newPage()
  await page.route('**/footprints.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Deck path check</title>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'footprints.html')
  const report = await page.evaluate(async () => {
    const { rooms, plan, local, world, zone, inside, route, radius } = await import('/src/deck/plan.ts')
    const { Room } = await import('/src/deck/kit.ts')
    const build = {
      ...(await import('/src/deck/command.ts')),
      ...(await import('/src/deck/bays.ts')),
      ...(await import('/src/deck/corridor.ts')),
    }
    const sets = {}
    for (const id of rooms) {
      const r = new Room(new Set(), 'caprica')
      build[id](r)
      if (id !== 'corridor') build.back(r, id)
      sets[id] = r.blocks
    }
    const walkable = (x, z) => {
      const a = zone(x, z),
        q = local(a, x, z)
      return (
        inside(a, x, z) &&
        !sets[a].some(
          (b) => Math.abs(q.x - b.x) < b.w * 0.5 + radius && Math.abs(q.z - b.z) < b.d * 0.5 + radius,
        )
      )
    }
    const faults = []
    let paths = 0,
      samples = 0
    for (const a of rooms)
      for (const b of rooms) {
        if (a === b) continue
        let p = world(a, ...plan[a].stop)
        const target = world(b, ...plan[b].stop)
        const path = route(p, target, walkable)
        paths++
        for (const t of path) {
          const n = Math.ceil(Math.hypot(t.x - p.x, t.z - p.z) / 0.01)
          for (let k = 0; k < n; k++) {
            const x = p.x + ((t.x - p.x) * k) / n,
              z = p.z + ((t.z - p.z) * k) / n
            samples++
            if (!walkable(x, z)) {
              faults.push({ a, b, x, z })
              break
            }
          }
          p = t
        }
        if (!walkable(target.x, target.z) || p.x !== target.x || p.z !== target.z)
          faults.push({ a, b, p, target })
      }
    return { paths, samples, blocks: Object.fromEntries(rooms.map((k) => [k, sets[k].length])), faults }
  })
  console.log(JSON.stringify(report, null, 2))
  assert.equal(report.paths, 30)
  assert.deepEqual(report.faults, [])
} finally {
  await browser?.close()
  await server.close()
}
