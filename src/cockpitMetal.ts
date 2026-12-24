import * as T from 'three'

const square = new T.BoxGeometry()
const washer = new T.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2)
const bolt = new T.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2)
const transform = new T.Matrix4()
const normal = new T.Matrix3()
const v = new T.Vector3()
const color = new T.Color()

// One tiled finish for the ribbing, frame, fasteners and casings. The roughness
// modulation breaks up the reflected light when the aircraft rolls.
function brushedFinish() {
  const size = 256, pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const grain = Math.sin(y * 765.3) * 10
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const border = Math.min(x, y, size - x, size - y)
      const t = 182 + grain + Math.abs(Math.sin(i * 182.5641) * 4792 % 1) * 62 - Math.exp(-border / 6) * 108
      pixels[i] = pixels[i + 1] = pixels[i + 2] = t
      pixels[i + 3] = 255
    }
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
const finish = brushedFinish()

/** Bake rigid panel details into one indexed mesh, retaining hard edges and tint. */
export class Metal {
  private p: number[] = []
  private n: number[] = []
  private uv: number[] = []
  private rgb: number[] = []
  private indices: number[] = []
  frame = new T.Matrix4()

  add(g: T.BufferGeometry, shade: number, x: number, y: number, z: number,
      w = 1, h = 1, d = 1, rotation = 0, power = 1) {
    const start = this.p.length / 3
    transform.makeRotationZ(rotation).scale(v.set(w, h, d)).setPosition(x, y, z).premultiply(this.frame)
    normal.getNormalMatrix(transform)
    color.setHex(shade).multiplyScalar(power)
    const { position: pos, normal: norm } = g.attributes
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(transform)
      this.p.push(v.x, v.y, v.z)
      v.fromBufferAttribute(norm, i).applyNormalMatrix(normal)
      this.n.push(v.x, v.y, v.z)
      this.uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i))
      this.rgb.push(color.r, color.g, color.b)
    }
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) this.indices.push(start + g.index.getX(i))
    } else {
      for (let i = 0; i < pos.count; i++) this.indices.push(start + i)
    }
  }

  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, a = 0, power = 1) {
    this.add(square, c, x, y, z, w, h, d, a, power)
  }

  disc(c: number, x: number, y: number, z: number, radius: number, d: number, hex = false) {
    this.add(hex ? bolt : washer, c, x, y, z, radius, radius, d)
  }

  bar(c: number, x: number, y: number, u: number, b: number, z: number, width: number, d: number) {
    this.box(c, (x + u) / 2, (y + b) / 2, z, Math.hypot(u - x, b - y), width, d, Math.atan2(b - y, u - x))
  }

  plate(c: number, x: number, y: number, z: number, w: number, h: number, d: number, cut: number, bevel: number) {
    const r = w / 2, t = h / 2
    const shape = new T.Shape()
    shape.moveTo(-r + cut, -t)
    shape.lineTo(r - cut, -t)
    shape.lineTo(r, -t + cut)
    shape.lineTo(r, t - cut)
    shape.lineTo(r - cut, t)
    shape.lineTo(-r + cut, t)
    shape.lineTo(-r, t - cut)
    shape.lineTo(-r, -t + cut)
    shape.closePath()
    const g = new T.ExtrudeGeometry(shape, { depth: d, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel })
    this.add(g, c, x, y, z - d - bevel)
    g.dispose()
  }

  mesh(unlit = false) {
    const g = new T.BufferGeometry()
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setIndex(this.indices)
    const m = unlit ? new T.MeshBasicMaterial({ vertexColors: true }) :
      new T.MeshStandardMaterial({ vertexColors: true, metalness: .49, roughness: .69, map: finish, roughnessMap: finish })
    return new T.Mesh(g, m)
  }
}
