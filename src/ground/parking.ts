import * as T from 'three'
import { makeViper } from '../models'
import type { Planet } from './brief'
import { lz } from './landing'
import { patina } from './weathering'

// Captured sunlight occlusion under the pads, intake, wing roots and
// projecting nose. Leave the directional light to cast the hard outline.
function contactShadow() {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 512
  const ctx = c.getContext('2d')!
  ctx.translate(192, 320)
  ctx.scale(36, 36)
  function patch(x: number, z: number, w: number, h: number, strength: number) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(w, h)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, `rgba(7,5,4,${strength})`)
    g.addColorStop(0.43, `rgba(7,5,4,${strength * 0.71})`)
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  patch(0, 1.1, 3.5, 4.3, 0.72)
  patch(0, -3.7, 1.63, 4.4, 0.46)
  patch(0, 1.8, 5.1, 2.5, 0.48)
  for (const [x, z] of [
    [0, -4.4],
    [-1.05, 2.25],
    [1.05, 2.25],
  ])
    patch(x, z, 0.61, 1.25, 0.93)
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    depthWrite: false,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const shadow = new T.Mesh(new T.PlaneGeometry(c.width / 36, c.height / 36).rotateX(-Math.PI / 2), mat)
  shadow.position.set(0, -2.046, -64 / 36)
  shadow.renderOrder = 1
  return shadow
}

export function parkedViper(planet: Planet) {
  const { ship, hinge } = makeViper(true)
  const { smoothstep } = T.MathUtils
  // Add soot to the weathered enamel in local coordinates. Preserve every
  // underlying panel stencil and leave the flying aircraft unchanged.
  const finish = new Map<T.Material, T.MeshStandardMaterial>()
  ship.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const { position: p, color: c } = o.geometry.attributes
    if (!c || !(o.material instanceof T.MeshStandardMaterial)) return
    const source = o.material
    if (!finish.has(source)) {
      const mat = source.clone()
      mat.userData.cached = false
      mat.envMap = null
      mat.roughnessMap = patina('scorch').roughnessMap
      mat.roughness = Math.min(0.96, mat.roughness * 1.55)
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.ash = { value: patina('scorch').map }
        shader.fragmentShader =
          'uniform sampler2D ash;\n' +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            `
          #include <map_fragment>
          #ifdef USE_MAP
          vec3 dirt=texture2D(ash,vMapUv*1.7).rgb;
          diffuseColor.rgb*=.58+.62*dirt;
          #endif
        `,
          )
      }
      finish.set(source, mat)
    }
    o.material = finish.get(source)!
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const stain = Math.pow(0.5 + 0.5 * Math.sin(z * 9 + x * 2 + 3 * Math.sin(y * 5 + z)), 4)
      const shade = (0.78 - 0.19 * stain) * (0.54 + 0.46 * smoothstep(y, -1.5, 0.85))
      const fire = planet === 'caprica' ? 0.62 * smoothstep(-z, 0, 7) * smoothstep(-x, -1, 1) : 0
      c.setXYZ(i, c.getX(i) * (shade + fire), c.getY(i) * (shade + fire * 0.31), c.getZ(i) * shade)
    }
  })
  ship.add(contactShadow())
  ship.position.copy(lz)
  ship.position.y += 2.07 * 0.8
  ship.scale.setScalar(0.8)
  return { ship, hinge }
}
