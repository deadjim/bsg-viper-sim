import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Vector3 } from 'three'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
// Only the wear and glow maps need canvas. Measure real loft vertices and
// joint transforms, without rasterizing the maps in this Node process.
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      beginPath() {},
      lineTo() {},
      moveTo() {},
      stroke() {},
      fillRect() {},
      getImageData: () => ({ data: new Uint8Array(512 * 512 * 4) }),
      createRadialGradient: () => ({ addColorStop() {} }),
    }),
  }),
}
const { createCenturion } = await server.ssrLoadModule('/src/ground/centurion.ts')
const { terrainHeight } = await server.ssrLoadModule('/src/ground/terrain.ts')
const { contactHeight } = await server.ssrLoadModule('/src/ground/cast.ts')
await server.close()

const at = (node, x = 0, y = 0, z = 0) => new Vector3(x, y, z).applyMatrix4(node.matrixWorld)
function near(value, target, tolerance, name) {
  assert(Math.abs(value - target) < tolerance, name + ' measured ' + value + ', expected ' + target)
}
for (const gold of [false, true])
  for (const low of [false, true]) {
    const name = (gold ? 'Gold' : 'Chrome') + (low ? ' adaptive' : ' full')
    test(name + ' matches 1978 costume landmarks', () => {
      const { root, head, body, sides, animate } = createCenturion(gold, low)
      animate(gold ? 1.1 : 0.62, 0, 0, 0, 0, 0, 0, () => 0, gold ? 1 : 4)
      root.updateMatrixWorld()
      head.geometry.computeBoundingBox()
      const bounds = head.geometry.boundingBox
      const height = at(head, 0, bounds.max.y).y
      const grille = at(head, 0, -164, 183)
      // Isolate the front-facing edges of the actual merged chest and
      // gorget at the armor courses, excluding the cape and undersuit.
      const vertices = body.geometry.attributes.position
      function armorSpan(bottom, top) {
        let min = Infinity,
          max = -Infinity
        for (let i = 0; i < vertices.count; i++) {
          const y = vertices.getY(i)
          if (y < bottom || y > top || vertices.getZ(i) < -40) continue
          min = Math.min(min, vertices.getX(i))
          max = Math.max(max, vertices.getX(i))
        }
        return (max - min) / (height * 1000)
      }
      near(armorSpan(260, 407), 149 / 670, 0.009, 'chest plate silhouette')
      near(armorSpan(742, 799), 134 / 670, 0.009, 'gorget flare')
      const [a, b] = sides
      const knee = (at(a.boot).y + at(b.boot).y) / 2
      // y from crest (31) to forward sole (701) on the 734 px Propstore
      // photo. Allow 1–2% of stature for the flexed, staggered stance.
      near((height - grille.y) / height, 130 / 670, 0.01, 'crest through grille')
      near(((bounds.max.x - bounds.min.x) * head.scale.x) / (height * 1000), 88 / 670, 0.01, 'width')
      near(at(head).y / height, 596 / 670, 0.01, 'visor')
      near(at(body, 0, 80, 179).y / height, 330 / 670, 0.015, 'belt')
      near(at(a.thigh).y / height, 288 / 670, 0.02, 'hip')
      near(at(body, 0, -145).y / height, 261 / 670, 0.02, 'crotch')
      near(knee / height, 154 / 670, 0.018, 'knees')
      const span = at(b.upper, 129, -48).x - at(a.upper, -129, -48).x
      near(span / height, 185 / 670, 0.025, 'pauldrons')
    })

    test(name + ' tread contact and grip during combat on each terrain', () => {
      const { root, head, weapon, sides, animate } = createCenturion(gold, low)
      for (const planet of ['caprica', 'kobol', 'carillon']) {
        const terrain = { height: terrainHeight(planet) }
        const ground = contactHeight({ planet, terrain })
        for (const [x, z] of [
          [3, 12],
          [-10, 5],
          [11, -7],
        ]) {
          root.rotation.y = 0.63
          for (let i = 0; i < 48; i++) {
            const walk = i >= 8 && i < 32
            const death = Math.max(0, (i - 39) / 8)
            const t = (Math.min(i, 32) - 8) / 30
            const px = x + Math.max(0, t),
              pz = z + Math.max(0, t) * 1.47
            root.position.set(px, terrain.height(px, pz), pz)
            animate(i / 30, Number(walk), i >= 32 ? 1 : 0, i === 38 ? 1 : 0, 0, death, 0, ground, 4)
            root.updateMatrixWorld()
            let contacts = 0
            for (const { foot, wrist, grip, hand, shade } of sides) {
              const sole = at(foot, 0, -150, 0)
              const gap = sole.y - ground(sole.x, sole.z)
              if (death === 0 && Math.abs(gap) < 0.008 && shade.visible) contacts++
              const palm = at(weapon, grip.x, grip.y, grip.z)
              near(at(wrist, 0, -303, 0).distanceTo(at(hand)), 0, 0.001, 'wrist to palm')
              if (death === 0) near(at(hand).distanceTo(palm), 0, 0.001, 'grip')
              if (death === 1) {
                assert(at(hand).distanceTo(palm) > 0.1, 'released')
                const profile = foot.geometry.attributes.position
                let closest = Infinity
                for (let j = 0; j < profile.count; j++) {
                  const v = new Vector3().fromBufferAttribute(profile, j).applyMatrix4(foot.matrixWorld)
                  closest = Math.min(closest, v.y - ground(v.x, v.z))
                }
                near(closest, 0, 0.025, 'fallen heel')
                assert(shade.visible, 'fallen heel shadow')
              }
            }
            if (death === 0) assert(contacts >= (walk ? 1 : 2), planet + ' tread count ' + contacts)
            if (death === 1) {
              const dropped = at(weapon)
              near(dropped.y - ground(dropped.x, dropped.z), 0.05, 0.004, planet + ' dropped rifle')
              const center = at(head)
              near(center.y - ground(center.x, center.z), 0.18, 0.12, planet + ' fallen helmet')
            }
          }
        }
      }
    })
  }

test('Commander pushes off the trailing toe before the recovery swing', () => {
  for (const low of [false, true]) {
    const { root, sides, animate } = createCenturion(true, low)
    for (const grade of [-0.22, 0, 0.24]) {
      const slope = (x, z) => grade * (0.64 * x + z)
      root.rotation.y = -0.54
      animate(1.1, 1, 0, 0, 0, 0, 0, slope, 1)
      root.updateMatrixWorld()
      const foot = sides[1].foot
      const toe = at(foot, 0, -150, 213)
      const heel = at(foot, 0, -150, -97)
      near(toe.y - slope(toe.x, toe.z), 0, 0.005, 'toe off contact')
      assert(heel.y - slope(heel.x, heel.z) > 0.08, 'trailing heel rolls up')
    }
  }
})
