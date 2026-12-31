import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'
import { Box3, Raycaster, Scene, Vector3 } from 'three'

// Measure the production mesh in Node. Only canvas painting is stubbed.
// pass6:plates exercises the actual canvas, materials and WebGL renderer.
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const gradient = () => ({ addColorStop() {} })
globalThis.document = {
  createElement: () => {
    const canvas = { width: 0, height: 0 }
    const ctx = {
      canvas,
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      getImageData: () => ({ data: new Uint8ClampedArray(canvas.width * canvas.height * 4) }),
      save() {},
      restore() {},
      translate() {},
      scale() {},
      arc() {},
      beginPath() {},
      fill() {},
      fillRect() {},
      strokeRect() {},
      putImageData() {},
    }
    return Object.assign(canvas, { getContext: () => ctx })
  },
}
const { makeViper } = await server.ssrLoadModule('/src/models.ts')
const { Battle } = await server.ssrLoadModule('/src/ground/battle.ts')
const { lz, canBoard } = await server.ssrLoadModule('/src/ground/landing.ts')
const { parkedViper } = await server.ssrLoadModule('/src/ground/parking.ts')
const { adaptiveDetail } = await server.ssrLoadModule('/src/ground/detail.ts')
await server.close()
const parked = makeViper(true)
const flying = makeViper()
const visible = (ship) => {
  ship.updateMatrixWorld()
  const parts = []
  ship.traverseVisible((o) => {
    if (o.isMesh && !o.material.isShaderMaterial) parts.push(o)
  })
  return parts
}
function vertices(ship, visit) {
  const v = new Vector3()
  for (const mesh of visible(ship)) {
    const p = mesh.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld)
      visit(v)
    }
  }
}

test('Viper mouth leads into a deep open trough in both configurations', () => {
  for (const { ship } of [flying, parked]) {
    const parts = visible(ship)
    const probe = (x, z) =>
      new Raycaster(new Vector3(x, -3, z), new Vector3(0, 1, 0)).intersectObjects(parts, false)[0].point.y
    for (const z of [-7.81, -7.2, -6.4, -5.76, -5.28, -3.4, -2.75, -1.85]) {
      for (const x of [-0.13, 0, 0.13]) assert.ok(probe(x, z) > 0.25, 'roof ' + [x, z])
    }
    for (const x of [-0.33, 0.33]) assert.ok(probe(x, -6.4) < -0.3, 'return ' + x)
    const first = new Raycaster(new Vector3(0.02, -0.11, -9), new Vector3(0, 0, 1)).intersectObjects(
      parts,
      false,
    )[0]
    assert.ok(first.point.z > -5, 'unobstructed entry')
  }
})
test('Tricycle gear makes three deck contacts with wing tips above the floor', () => {
  const contact = new Set()
  vertices(parked.ship, ({ x, y, z }) => {
    assert.ok(y >= -2.0701)
    if (y < -2.0699) {
      const name = z < 0 ? 'nose' : x > 0 ? 'right' : 'left'
      assert.ok(Math.abs(z - (name === 'nose' ? -4.4 : 2.25)) < 0.9)
      assert.ok(Math.abs(Math.abs(x) - (name === 'nose' ? 0 : 1.05)) < 0.28)
      contact.add(name)
    }
    if (Math.abs(x) > 3.8) assert.ok(y > -2.06)
  })
  assert.equal(contact.size, 3)
})
test('Viper windscreen rake, canopy travel and three recessed engine throats', () => {
  const parts = visible(parked.ship)
  const glass = parts.find((o) => o.material.transparent)
  const closed = new Box3().setFromObject(glass, true)
  const ratio = (closed.min.z + 8.26) / 12.39
  assert.ok(ratio > 0.41 && ratio < 0.45)
  assert.equal(flying.plumes.length, 3)
  for (const { core } of flying.plumes) {
    const { x, y } = core.position
    const hits = new Raycaster(new Vector3(x, y, 5), new Vector3(0, 0, -1)).intersectObjects(parts, false)
    assert.ok(hits[0].point.z < 3.75 && hits[0].point.z > 3.45)
  }
  for (let n = 0; n <= 20; n++) {
    parked.openCanopy((1.03 * n) / 20)
    parked.ship.updateMatrixWorld()
    const cover = new Box3().setFromObject(glass, true)
    assert.ok(cover.max.z < -0.15)
    if (n === 20) assert.ok(cover.max.y > 2.2)
  }
  parked.openCanopy(0)
})
test('Inboard cannon and left service platform are clear of one another', () => {
  const platform = new Box3(new Vector3(-2.5, -0.4, -3.57), new Vector3(-1.1, -0.26, -1.75))
  const muzzle = []
  vertices(parked.ship, (p) => {
    assert.equal(platform.containsPoint(p), false)
    if (Math.abs(p.x + 1.52) < 0.08 && p.z < -3.28) muzzle.push(p.y)
  })
  assert.ok(muzzle.length > 6)
  assert.ok(Math.max(...muzzle) < platform.min.y)
})
test('Planetary detail changes retain the complete Viper hull and collision protects its footprint', () => {
  const scene = new Scene()
  const { ship, openCanopy } = parkedViper()
  scene.add(ship)
  const detail = adaptiveDetail(scene)
  openCanopy(1.02)
  const meshes = visible(ship)
  const full = meshes.map((m) => m.geometry)
  detail(true)
  assert.ok(meshes.every((m, i) => m.geometry === full[i]))
  const battle = new Battle('caprica', { height: () => 1, cover: [] }, () => {})
  const uncovered = new Set()
  const p = new Vector3()
  vertices(ship, ({ x, y, z }) => {
    if (y > lz.y + 0.04 && y < lz.y + 1.8 && !battle.blocked(p.set(x, lz.y, z)))
      uncovered.add([x.toFixed(1), z.toFixed(1)].join(','))
  })
  assert.equal(uncovered.size, 0, [...uncovered].slice(0, 8).join(' / '))
  assert.ok(!battle.blocked(battle.player) && canBoard(battle.player))
})

test('Open canopy travels inside the dorsal intake clearance with no contact', () => {
  const glass = visible(parked.ship).find((m) => m.material.transparent)
  const lid = glass.parent
  for (let i = 0; i <= 80; i++) {
    parked.openCanopy((i * 1.03) / 80)
    parked.ship.updateMatrixWorld()
    vertices(lid, ({ x, y, z }) => {
      // Duct entrance is a fourth-order superellipse, inset from the rim.
      if (z < -0.467) return
      const radius = 0.555 - (0.045 * Math.max(0, z + 0.432)) / 0.575
      assert.ok(x ** 4 + (y - 1.085) ** 4 < radius ** 4, 'inlet contact ' + [x, y, z])
    })
  }
  parked.openCanopy(0)
})
