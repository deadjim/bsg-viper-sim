import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function rng(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

function canvas(size: number) {
  const el = document.createElement('canvas')
  el.width = size
  el.height = size
  return el.getContext('2d')!
}

// Individually stained armor plates, seams, bolts and exhaust streaks.
function plating() {
  const c = canvas(512)
  const random = rng(347)
  c.fillStyle = '#acaca9'
  c.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; ) {
      const width = Math.min(512 - x, 32 * (1 + Math.floor(random() * 5)))
      const l = 90 + random() * 4
      c.fillStyle = 'hsl(36 9% ' + l + '%)'
      c.fillRect(x + 1, y + 1, width - 2, 62)
      c.fillStyle = '#fff5'
      c.fillRect(x + 2, y + 1, width - 3, 2)
      c.fillStyle = '#0005'
      for (const u of [x + 4, x + width - 6]) for (const v of [y + 5, y + 57]) c.fillRect(u, v, 2, 2)
      if (random() < 0.21) for (let k = 0; k < 6; k++) c.fillRect(x + 8, y + 13 + k * 5, width - 16, 3)
      x += width
    }
  }
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = random() < 0.5 ? '#14100f09' : '#ffffff10'
    c.fillRect(random() * 512, random() * 512, random() * 4, random() * 57)
  }
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

// Narrow light strips and the reflected blue horizon give the chrome definition in space.
function reflections() {
  const c = canvas(256)
  const g = c.createLinearGradient(0, 0, 0, 256)
  for (const [n, s] of [
    [0, '#263452'],
    [0.26, '#bac9e1'],
    [0.35, '#3f5569'],
    [0.43, '#fef6dc'],
    [0.5, '#859aaa'],
    [0.51, '#101221'],
    [0.7, '#28334c'],
    [0.85, '#7d8b93'],
    [1, '#131928'],
  ] as const)
    g.addColorStop(n, s)
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = '#ffffff'
  for (const x of [19, 23, 59, 61, 167, 177, 219]) c.fillRect(x, 45, 2, 88)
  const tex = new T.CanvasTexture(c.canvas)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
const map = plating(),
  envMap = reflections()
const metal = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.69,
  metalness: 0.33,
  map,
  bumpMap: map,
  bumpScale: 0.055,
})
const chrome = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.15,
  metalness: 0.94,
  envMap,
  envMapIntensity: 2.2,
  map,
})
const glow = new T.MeshBasicMaterial({ vertexColors: true })
const dark = 0x252b36,
  grey = 0x878e97,
  light = 0xd6d5cf
const cyan = new T.Color(0.46, 1.8, 7),
  ruby = new T.Color(6, 0.03, 0.005),
  amber = new T.Color(3.4, 1.7, 0.48)
type Paint = number | T.Color
type Ring = [z: number, width: number, height: number, y?: number, x?: number]

// Merge by material per ship. Project plate UVs onto each face's dominant plane.
class Yard {
  groups = new Map<T.Material, T.BufferGeometry[]>()
  constructor(private unit: number) {}
  add(geo: T.BufferGeometry, paint: Paint, mat: T.Material = metal) {
    const g = geo.index ? geo.toNonIndexed() : geo
    // Retain analytic normals on cylinders, blisters and swept canopy bows.
    // Lofted armor without authored normals keeps hard edges between panels.
    if (!g.hasAttribute('normal')) g.computeVertexNormals()
    const tint = new T.Color(paint)
    const pos = g.getAttribute('position'),
      normals = g.getAttribute('normal')
    const colors: number[] = [],
      uv: number[] = []
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const a = Math.abs(normals.getX(i)),
        b = Math.abs(normals.getY(i)),
        c = Math.abs(normals.getZ(i))
      uv.push((a > b && a > c ? y : x) / this.unit, (c > b && c > a ? y : z) / this.unit)
      colors.push(tint.r, tint.g, tint.b)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    if (!geo.userData.keepUV) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (!this.groups.has(mat)) this.groups.set(mat, [])
    this.groups.get(mat)!.push(g)
    return g
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    paint: Paint,
    mat?: T.Material,
    angle = 0
  ) {
    this.add(new T.BoxGeometry(w, h, d).rotateY(angle).translate(x, y, z), paint, mat)
  }
  tube(x: number, y: number, z: number, r: number, len: number, paint: Paint, mat?: T.Material, r2 = r) {
    this.add(
      new T.CylinderGeometry(r2, r, len, r > 0.48 && r < 1 ? 48 : 20).rotateX(Math.PI / 2).translate(x, y, z),
      paint,
      mat
    )
  }
  loft(rings: Ring[], paint: Paint, mat?: T.Material) {
    const verts: number[] = [],
      idx: number[] = []
    for (const [z, w, h, y = 0, x = 0] of rings) {
      const start = verts.length / 3
      for (const [u, v] of [
        [-0.65, 1],
        [-1, 0.44],
        [-1, -0.44],
        [-0.65, -1],
        [0.65, -1],
        [1, -0.44],
        [1, 0.44],
        [0.65, 1],
      ])
        verts.push(x + (u * w) / 2, y + (v * h) / 2, z)
      for (let i = 0; i < 8; i++) {
        const a = start + i,
          b = start + ((i + 1) % 8)
        if (start) idx.push(a - 8, b - 8, a, b - 8, b, a)
        if (i >= 1 && i <= 6) {
          if (!start) idx.push(0, b, a)
          if (start === 8 * (rings.length - 1)) idx.push(start, a, b)
        }
      }
    }
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geom.setIndex(idx)
    this.add(geom, paint, mat)
  }
  // Wing polygons are drawn in the XZ plane.
  wing(pts: number[][], y: number, depth: number, paint: Paint, mat?: T.Material) {
    const path = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))
    const g = new T.ExtrudeGeometry(path, { depth, bevelEnabled: false })
    this.add(g.rotateX(-Math.PI / 2).translate(0, y, 0), paint, mat)
  }
  finish(allowDetailReduction = true) {
    const group = new T.Group()
    for (const [m, gs] of this.groups) {
      const baked = mergeGeometries(gs)!
      if (allowDetailReduction) baked.userData.partSizes = gs.map((g) => g.attributes.position.count)
      group.add(new T.Mesh(baked, m))
    }
    return group
  }
}

const haloTexture = (() => {
  const c = canvas(128),
    grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.14, '#ffffffbd')
  grad.addColorStop(0.42, '#ffffff3d')
  grad.addColorStop(1, '#ffffff00')
  c.fillStyle = grad
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c.canvas)
})()
export function halo(color: T.Color, w: number, h = w) {
  const s = new T.Sprite(
    new T.SpriteMaterial({ map: haloTexture, color, blending: T.AdditiveBlending, depthWrite: false })
  )
  s.scale.set(w, h, 1)
  return s
}

// The paint on the fighter miniatures is a finer, less regular pattern than
// the plated capital ships. Streaks trail the panel breaks along the hull.
function fighterFinish(weathered = false) {
  const c = canvas(1024),
    random = rng(9823)
  c.fillStyle = '#f5f2ee'
  c.fillRect(0, 0, 1024, 1024)
  for (let x = 0; x < 1024; ) {
    const width = 64 * Math.ceil(random() * 4)
    for (let y = -Math.floor(random() * 154); y < 1024; ) {
      const length = 48 * Math.ceil(random() * 7)
      c.fillStyle = 'rgba(45,28,19,' + random() * 0.17 + ')'
      c.fillRect(x, y, width, length)
      c.strokeStyle = '#20171360'
      c.lineWidth = 1.75
      c.strokeRect(x, y, width, length)
      c.strokeStyle = '#ffffffc0'
      c.strokeRect(x + 2, y + 2, width - 4, length - 4)
      for (const dx of [6, width - 6])
        for (const dy of [6, length - 6]) {
          c.fillStyle = '#09080885'
          c.fillRect(x + dx, y + dy, 3, 3)
        }
      for (let j = 0; j < 16; j++) {
        c.fillStyle = '#220e080b'
        c.fillRect(x + random() * width, y, random() * 18, random() ** 4 * 100)
      }
      y += length
    }
    x += width
  }
  for (let i = 0; i < 38000; i++) {
    c.fillStyle = random() > 0.4 ? '#361d1414' : '#ffffff56'
    c.fillRect(random() * 1024, random() * 1024, random() * 5, random() ** 8 * 15 + 1)
  }
  if (weathered) {
    // Project streaks aft from the service doors, worn racing stripe and
    // nozzle flanges. The Viper's UVs repeat every five hull units.
    for (const [z, strength] of [
      [0.224, 0.25],
      [1.14, 0.27],
      [2.2, 0.09],
      [2.54, 0.13],
      [3.09, 0.34],
    ]) {
      const y = 1024 * (1 - z / 5)
      const wash = c.createLinearGradient(0, y - 64, 0, y + 32)
      wash.addColorStop(0, '#351b0b00')
      wash.addColorStop(0.665, 'rgba(44,24,14,' + strength + ')')
      wash.addColorStop(1, '#351b0b00')
      c.fillStyle = wash
      c.fillRect(0, y - 64, 1024, 96)
      for (let i = 0; i < 580; i++) {
        c.fillStyle = random() > 0.18 ? '#34201119' : '#fff8ec33'
        c.fillRect(
          random() * 1024,
          y + random() * 4 - 2,
          1 + random() * 8,
          (0.29 - random()) * (1 + random() ** 3 * 77)
        )
      }
    }
  }
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

const enamel = metal.clone()
enamel.map = enamel.bumpMap = fighterFinish(true)
chrome.map = fighterFinish()
enamel.bumpScale = 0.016
enamel.metalness = 0.18
chrome.roughness = 0.253
chrome.metalness = 0.87
chrome.envMapIntensity = 1.19
chrome.bumpMap = chrome.map
chrome.bumpScale = 0.025
// Brushed silver edge panels diffuse direct reflections near the insignia.
const satin = chrome.clone()
satin.roughness = 0.65
satin.metalness = 0.64
satin.envMapIntensity = 0.99
export const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  color: 0x15212c,
  metalness: 0.25,
  roughness: 0.18,
  envMap,
  envMapIntensity: 1.48,
})

// Fine rails, cannon details, seams and pipework share the hull batches.
export function rod(b: Yard, start: number[], end: number[], radius: number, color: Paint, mat: T.Material = metal) {
  const a = new T.Vector3(...start),
    v = new T.Vector3(...end).sub(a)
  const mid = a.addScaledVector(v, 0.5)
  const geo = new T.CylinderGeometry(radius, radius, v.length(), 8)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()))
  b.add(geo.translate(mid.x, mid.y, mid.z), color, mat)
}

// Shared spacecraft finishes survive battlefield disposal.
for (const mat of [metal, enamel, glow, chrome, satin, glass]) {
  mat.userData.cached = true
  if(mat.map) mat.map.userData.cached = true
}
haloTexture.userData.cached = map.userData.cached = envMap.userData.cached = true

export { Yard, metal, glow, dark, grey, cyan, amber, ruby, light, enamel, chrome, satin }
