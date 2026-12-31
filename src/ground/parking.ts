import * as T from 'three'
import { makeViper } from '../models'
import { skids, standHeight } from '../viper/layout'
import { lz } from './landing'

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
  for (const [x, z] of skids) patch(x, z, 0.61, 1.25, 0.93)
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    depthWrite: false,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const shadow = new T.Mesh(new T.PlaneGeometry(c.width / 36, c.height / 36).rotateX(-Math.PI / 2), mat)
  shadow.position.set(0, -standHeight + 0.024, -64 / 36)
  shadow.renderOrder = 1
  return shadow
}

export function parkedViper() {
  const { ship, openCanopy } = makeViper(true)
  ship.add(contactShadow())
  ship.position.copy(lz)
  ship.scale.setScalar(0.8)
  ship.position.y += standHeight * ship.scale.y
  return { ship, openCanopy }
}
