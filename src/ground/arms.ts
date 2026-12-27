import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import { wear } from './finishes'
import type { Planet } from './brief'

// Weapon local space is millimetres. Give the rub-through along machined
// corners and the burnished sides the same coordinate scale on every part.
const steel = (color: number, metalness = 0.74, roughness = 0.32) => {
  const mat = new T.MeshStandardMaterial({
    color,
    metalness,
    roughness: Math.min(1, roughness * 2),
    vertexColors: true,
    map: wear.steel,
    bumpMap: wear.relief,
    roughnessMap: wear.relief,
    bumpScale: metalness > 0.45 ? 0.148 : 0.28,
  })
  mat.userData.cached = true
  return mat
}
const carbon = steel(0x1c1c1e, 0.36, 0.56),
  gunmetal = steel(0x44464a),
  blued = steel(0x30343a, 0.8, 0.22),
  edge = steel(0x81868c),
  silver = steel(0xd5dae1, 0.93, 0.18),
  walnut = steel(0x75371b, 0.08),
  brass = steel(0xd99547, 0.85, 0.25),
  ceramic = steel(0xc3b493, 0.35),
  enamel = steel(0x8e2719, 0.36),
  glove = steel(0x38241b, 0.05, 0.53),
  leather = steel(0x482d20, 0.12, 0.47),
  lamp = new T.MeshBasicMaterial({ color: 0xc43117 }),
  white = new T.MeshBasicMaterial({ color: 0xd5d8c1 })

// Batch the fasteners, trim, vents and furniture by finish.
class Workshop {
  batches = new Map<T.Material, T.BufferGeometry[]>()
  add(mat: T.Material, geo: T.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
    if (geo.index) geo = geo.toNonIndexed()

    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const p = geo.attributes.position,
      n = geo.attributes.normal,
      uv = geo.attributes.uv
    const color = new Float32Array(p.count * 3)
    const painted = mat instanceof T.MeshStandardMaterial && mat.metalness > 0.35
    const base = mat instanceof T.MeshStandardMaterial ? mat.color.r : 1
    const dx = new T.Vector3(),
      dy = new T.Vector3(),
      origin = new T.Vector3()
    for (let j = 0; j < p.count; j += 3) {
      origin.fromBufferAttribute(p, j)
      dx.fromBufferAttribute(p, j + 1).sub(origin)
      dy.fromBufferAttribute(p, j + 2).sub(origin)
      const face = dx.cross(dy).normalize()
      // Project per triangle, avoiding stretched diagonal UVs at bevels.
      const side = Math.abs(face.x),
        top = Math.abs(face.y),
        front = Math.abs(face.z)
      for (let i = j; i < j + 3; i++) {
        const u = front > side && front > top ? p.getX(i) : p.getZ(i)
        const v = top > side && top > front ? p.getX(i) : p.getY(i)
        uv.setXY(i, u * 0.0054, v * 0.0054)
        const bevel = 1 - Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i)))
        const polish = painted ? Math.min(1, bevel * 3.3) * Math.min(2.5, 0.059 / base) : 0
        const brightness = 0.96 + 0.16 * n.getY(i) + polish
        color.fill(brightness, 3 * i, 3 * i + 3)
      }
    }
    geo.setAttribute('color', new T.BufferAttribute(color, 3))
    if (!this.batches.has(mat)) this.batches.set(mat, [])
    this.batches.get(mat)!.push(geo)
  }
  box(
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    r = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.add(mat, r ? new RoundedBoxGeometry(w, h, l, 1, r) : new T.BoxGeometry(w, h, l), x, y, z, rx, ry, rz)
  }
  pipe(
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    len: number,
    axis: 'x' | 'y' | 'z' = 'z',
    segments = 24,
  ) {
    this.add(
      mat,
      new T.CylinderGeometry(r, r, len, segments),
      x,
      y,
      z,
      axis === 'z' ? Math.PI / 2 : 0,
      0,
      axis === 'x' ? Math.PI / 2 : 0,
    )
  }
  cheek(mat: T.Material, x: number, width: number, profile: number[][], r = 1.2) {
    const path = new T.Shape(profile.map(([z, y]) => new T.Vector2(-z, y)))
    const geo = new T.ExtrudeGeometry(path, { depth: width, bevelThickness: r, bevelSize: r, bevelSegments: 1 })
    this.add(mat, geo, x - width / 2, 0, 0, 0, Math.PI / 2)
  }
  finish() {
    const root = new T.Group()
    for (const [mat, geos] of this.batches) root.add(new T.Mesh(mergeGeometries(geos), mat))
    return root
  }
}

function warrior(b: Workshop, long: boolean) {
  // Grip hand, trigger finger and layered gauntlet cuff.
  b.box(glove, 23, -91, 6, 43, 92, 75, 19, -0.18)
  b.box(glove, 2, -84, 43, 76, 94, 61, 21, -0.31)
  b.box(leather, 10, -129, 69, 72, 93, 64, 18, 0.21)
  for (let i = 0; i < 3; i++) b.box(glove, -24, -70 - 12 * i, 41 + 3 * i, 12, 4, 38, 2, -0.1, -0.06)
  for (let i = 0; i < 3; i++) {
    b.box(glove, 0, -68 - 21 * i, -18 + 6 * i, 68, 21, 32, 10, 0, 0.075)
    b.box(leather, -22, -68 - 21 * i, -8 + 6 * i, 24, 20, 40, 9, 0, 0.18)
  }
  b.box(glove, 17, -43, -42, 26, 21, 65, 9, 0.03, -0.14)
  b.box(leather, -28, -52, 27, 29, 32, 74, 14, 0.21, -0.2)
  b.box(glove, -27, -47, 0, 26, 29, 44, 13, -0.16, -0.14)
  b.box(leather, -29, -46, -12, 24, 26, 28, 11, -0.16, -0.14)
  for (let i = 0; i < 4; i++) {
    b.box(carbon, -39, -50, 7 + 5 * i, 3, 21, 2, 1, 0.12)
    b.box(leather, -31, -63 - 8 * i, 48, 5, 6, 28, 2, -0.24)
  }
  b.box(walnut, -20, -46, 25, 7, 26, 57, 3, -0.28)
  b.pipe(brass, -25, -45, 42, 3, 5, 'x', 8)
  b.box(carbon, 44, -122, 100, 109, 113, 123, 28, 0.45, 0.26)
  b.box(leather, 36, -111, 77, 106, 109, 21, 9, 0.45, 0.26)
  b.box(brass, 39, -120, 90, 108, 108, 5, 2, 0.45, 0.26)
  if (!long) return
  b.box(glove, -8, -63, -274, 106, 71, 97, 29, -0.1)
  b.box(leather, -46, -37, -270, 43, 80, 102, 18, 0.1)
  b.box(leather, -52, -12, -267, 34, 33, 95, 15, -0.2, -0.07)
  for (let i = 0; i < 4; i++) b.box(glove, 35, -37, -304 + 22 * i, 32, 88, 23, 11)
  // Taper the sleeve into a round, stitched gauntlet cuff.
  const sleeve = new T.CylinderGeometry(75, 55, 470, 24).rotateX(Math.PI / 2)
  b.add(carbon, sleeve, -186, -192, -133, 0.51, -0.83)
  for (let i = 0; i < 5; i++) {
    const band = new T.CylinderGeometry(64, 63, 16, 24).rotateX(Math.PI / 2)
    b.add(leather, band, -68 - 10 * i, -92 - 8 * i, -240 + 10 * i, 0.51, -0.83)
    const seam = new T.TorusGeometry(64, i === 1 ? 3 : 1.9, 6, 28)
    b.add(i === 1 ? brass : glove, seam, -68 - 10 * i, -92 - 8 * i, -240 + 10 * i, 0.51, -0.83)
  }
}

function handle(b: Workshop) {
  b.box(carbon, 0, -91, 3, 36, 136, 52, 7, -0.28)
  for (const s of [-1, 1]) {
    b.box(walnut, s * 18, -91, 3, 6, 124, 46, 3, -0.28)
    for (let i = 0; i < 8; i++) b.box(brass, s * 21, -101 - 5 * i, 6 + i, 1, 1, 32, 0, -0.45)
    b.pipe(edge, s * 20, -140, 16, 3, 4, 'x')
  }
  b.box(carbon, 0, -149, 19, 41, 20, 65, 6, -0.28)
  b.box(blued, 0, -60, -48, 15, 7, 68, 2, 0.06)
  b.box(blued, 0, -43, -79, 15, 41, 7, 2, 0.32)
  b.box(edge, 0, -39, -38, 10, 29, 7, 2, 0.28)
}

function colonial(b: Workshop, readout: T.Material, long: boolean) {
  handle(b)
  b.cheek(
    blued,
    0,
    45,
    [
      [76, -9],
      [65, 24],
      [-36, 32],
      [-94, 22],
      [-90, -21],
      [8, -31],
      [48, -26],
    ],
    2,
  )
  b.cheek(gunmetal, 0, 51, [
    [69, 0],
    [57, 21],
    [-29, 27],
    [-87, 19],
    [-87, -17],
    [-35, -23],
    [30, -20],
  ])
  b.box(carbon, 0, 5, -143, 38, 35, 125, 4)
  b.pipe(blued, 0, 0, -155, 19, 130)
  b.pipe(gunmetal, 0, 1, -209, 24, 55)
  b.pipe(carbon, 0, 1, -184, 28, 7)
  b.pipe(edge, 0, 1, -188, 25, 2)
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8
    b.box(blued, 27 * Math.cos(a), 1 + 27 * Math.sin(a), -213, 6, 7, 50, 2, 0, 0, a)
  }
  b.pipe(gunmetal, 0, 1, -237, 29, 5)
  b.pipe(carbon, 0, 1, -241, 20, 5)
  b.pipe(readout, 0, 1, -244, 12, 2)
  b.cheek(blued, 0, 12, [
    [-222, 23],
    [-210, 28],
    [-93, 22],
    [-70, 17],
    [-185, 17],
  ])
  for (const s of [-1, 1]) {
    b.pipe(gunmetal, s * 18, -1, -137, 8, 100)
    b.box(edge, s * 17, 14, -136, 3, 3, 100, 1)
    b.box(carbon, s * 19, 10, -143, 3, 6, 76)
    for (let j = 0; j < 6; j++) b.box(gunmetal, s * 21, 11, -112 - 12 * j, 3, 8, 2)
    b.cheek(blued, s * 27, 4, [
      [54, 17],
      [17, 23],
      [-27, 23],
      [-24, 6],
      [-49, 5],
      [-54, -4],
      [28, -15],
      [59, -6],
    ])
    b.cheek(gunmetal, s * 30, 4, [
      [44, 12],
      [30, 20],
      [-14, 20],
      [-13, 1],
      [-41, -2],
      [24, -9],
      [46, -4],
    ])
    b.box(carbon, s * 29, 4, 47, 5, 25, 20, 2, 0.13)
    for (let i = 0; i < 6; i++) b.box(gunmetal, s * 32, 3, 56 - i * 3, 2, 22, 1.4, 0.4, 0.13)
    b.box(carbon, s * 33, 3, 10, 3, 28, 26, 1)
    for (let i = 0; i < 4; i++) b.box(gunmetal, s * 35, 3, 19 - i * 6, 3, 27, 3, 1, 0.1)
    b.pipe(edge, s * 33, 12, 30, 3, 3, 'x', 8)
    b.pipe(carbon, s * 35, 12, 30, 1.7, 1, 'x', 6)
    for (let i = 0; i < 2; i++) b.pipe(i ? enamel : brass, s * 33, -4 + 12 * i, -10, 3.8, 4, 'x')
    b.box(steelPlate, s * 25, 1, -65, 9, 46, 36, 3)
    b.box(carbon, s * 30, 1, -65, 3, 37, 26, 1)
    for (let i = 0; i < 5; i++) b.box(gunmetal, s * 32, 2, -74 + i * 5, 2, 30, 2, 1)
    for (const y of [17, -15]) b.box(enamel, s * 29, y, -80, 4, 6, 6, 1)
    b.box(blued, s * 17, 27, -5, 11, 9, 109, 2, 0.069)
    b.box(edge, s * 21, 30, -7, 2, 2, 98, 0.5, 0.069)
  }
  // Rear-canted breech block with a recessed, segmented charge window.
  b.box(carbon, 0, 30, -2, 21, 7, 87, 2, 0.07)
  for (let j = 0; j < 7; j++) b.box(readout, 0, 33.5 - j * 0.39, -10 + j * 5.5, 10, 2, 3, 0.5, 0.07)
  b.box(blued, 0, 32, -33, 37, 9, 15, 2)
  b.box(enamel, 0, 37, -33, 16, 2, 6, 1)
  for (const s of [-1, 1]) {
    b.pipe(edge, s * 17, 31, 23, 2.8, 3, 'y', 8)
    b.pipe(carbon, s * 17, 32, 23, 1.4, 3, 'y', 6)
    b.box(edge, s * 14, 28, 46, 2, 1, 26, 0, 0.13)
  }
  b.box(blued, 0, 29, 45, 22, 2, 20, 1, 0.13)
  for (let i = 0; i < 4; i++) b.box(gunmetal, 0, 31 - i * 0.42, 38 + i * 4, 16, 2, 2, 0.5, 0.13)
  b.box(gunmetal, 0, 5, 66, 44, 34, 12, 3, -0.32)
  b.box(carbon, 0, -5, 75, 36, 13, 5, 1, -0.32)
  for (let i = 0; i < 4; i++) b.box(gunmetal, 0, -1 - i * 3, 77 + i, 33, 1.5, 2, 0.4, -0.32)
  for (const side of [-1, 1]) {
    b.pipe(edge, side * 16, 17, 70, 2.4, 4, 'z', 12)
    b.box(blued, side * 16, 17, 72, 3, 0.86, 1, 0, 0, 0, 0.42)
  }
  b.box(carbon, 0, 8, 72, 35, 13, 5, 1, -0.32)
  for (const s of [-1, 1]) b.box(white, s * 7, 8, 75, 10, 5, 2, 1, -0.32)
  b.box(edge, 0, 27, -190, 4, 4, 21, 1)
  if (!long) return
  // Extended cooling jacket, twin heat exchangers, power pack, stock and reflex sight.
  b.box(carbon, 0, -2, -251, 65, 67, 257, 9)
  b.pipe(blued, 0, 0, -412, 22, 119)
  for (let i = 0; i < 7; i++) b.pipe(gunmetal, 0, 0, -382 - i * 10, 27, 6)
  b.pipe(brass, 0, 0, -451, 26, 6)
  b.pipe(blued, 0, 0, -483, 30, 53)
  for (const s of [-1, 1]) {
    b.cheek(
      ceramic,
      31 * s,
      16,
      [
        [-85, 24],
        [-116, 37],
        [-340, 37],
        [-374, 11],
        [-337, -20],
        [-120, -16],
      ],
      3,
    )
    b.box(enamel, 31 * s, 10, -318, 22, 62, 23, 2)
    b.box(carbon, 40 * s, 14, -195, 8, 28, 131, 4)
    for (let i = 0; i < 9; i++) b.box(gunmetal, 45 * s, 14, -136 - i * 14, 6, 28, 6, 1, 0.23)
    b.box(ceramic, 34 * s, 0, 5, 18, 86, 186, 5)
    b.box(carbon, 44 * s, 3, -30, 3, 52, 85, 2)
    for (let i = 0; i < 8; i++) b.box(gunmetal, 46 * s, 3, -65 + i * 10, 3, 48, 5, 1, -0.16)
    b.pipe(edge, s * 45, 26, 12, 4, 4, 'x', 8)
    b.pipe(gunmetal, s * 47, 26, 12, 2, 4, 'x', 6)
    b.box(enamel, 34 * s, 0, 37, 20, 89, 20, 2)
  }
  b.box(blued, 0, 30, -168, 47, 31, 370, 6)
  for (let i = 0; i < 23; i++) b.box(gunmetal, 0, 46, -345 + i * 15, 43, 6, 8, 1)
  b.box(carbon, 0, -6, 105, 78, 77, 85, 9)
  b.box(blued, 0, 44, -82, 69, 24, 162, 5)
  b.box(gunmetal, 0, 68, -68, 60, 54, 128, 8)
  for (let j = 0; j < 7; j++) b.box(blued, 0, 95, -118 + j * 14, 39, 5, 7, 1)
  b.box(carbon, 0, 70, -3, 46, 34, 8, 2)
  b.box(readout, 0, 70, 2, 28, 16, 3, 1)
  b.box(blued, 0, 69, 5, 3, 14, 2)
  b.box(blued, 0, 69, 5, 26, 3, 2)
  b.pipe(gunmetal, -36, 70, -58, 15, 24, 'x')
  b.pipe(blued, -49, 70, -58, 9, 5, 'x', 8)
  b.pipe(edge, -52, 70, -58, 5, 3, 'x')
  b.pipe(brass, -46, 70, -58, 14, 6, 'x')
}
const steelPlate = steel(0x494f59)

function cylon(b: Workshop) {
  handle(b)
  b.box(carbon, 0, -18, 142, 53, 96, 304, 4)
  b.box(blued, 0, 6, -31, 88, 109, 263, 7)
  b.box(carbon, 0, -4, -291, 63, 72, 302, 4)
  b.box(blued, 0, 1, -463, 78, 90, 81, 4)
  b.box(carbon, 0, -38, -175, 49, 65, 281, 3)
  for (let i = 0; i < 6; i++) {
    b.box(gunmetal, 0, 0, -227 - i * 34, 82, 91, 23, 5)
    b.box(edge, 0, 43, -227 - i * 34, 62, 6, 3, 1)
  }
  for (const s of [-1, 1]) {
    b.box(gunmetal, s * 43, 12, -34, 14, 89, 230, 5)
    b.box(carbon, s * 51, 12, -34, 4, 67, 200, 2)
    for (let j = 0; j < 5; j++) {
      b.pipe(gunmetal, s * 55, 12, -107 + j * 37, 15, 9, 'x', 8)
      b.pipe(edge, s * 60, 12, -107 + j * 37, 9, 4, 'x', 8)
      b.pipe(carbon, s * 62, 12, -107 + j * 37, 6, 3, 'x', 8)
    }
    b.box(gunmetal, s * 27, 61, -35, 19, 13, 212, 3)
  }
  b.box(carbon, 0, 63, -46, 32, 7, 192, 2)
  for (let k = 0; k < 12; k++) b.box(k < 3 ? lamp : gunmetal, 0, 68, -145 + k * 15, 26, 6, 7, 1)
  b.box(gunmetal, 0, 18, 97, 76, 72, 24, 4)
  b.box(carbon, 0, 37, 109, 59, 15, 3, 1)
  b.box(lamp, 0, 37, 111, 46, 4, 2)
  b.pipe(gunmetal, 0, 21, -545, 24, 92)
  for (let j = 0; j < 5; j++) b.pipe(edge, 0, 21, -518 - j * 14, 26, 5)
  b.pipe(lamp, 0, 21, -584, 25, 6)
  // The serrated bayonet sits below the barrel. Extend its spine forward
  // and cant the cutting edge upward so it is legible in first person.
  b.cheek(silver, -26, 12, [
    [-493, -3],
    [-714, 4],
    [-657, -46],
    [-638, -47],
    [-623, -58],
    [-571, -58],
    [-562, -66],
    [-518, -66],
    [-512, -54],
    [-493, -54],
  ])
  b.cheek(
    edge,
    -26,
    15,
    [
      [-500, -12],
      [-692, -1],
      [-636, -31],
      [-520, -43],
    ],
    0.3,
  )
}
let pickup: T.Group | undefined
export function makePickupRifle() {
  if (!pickup) {
    const b = new Workshop()
    cylon(b)
    const mesh = b.finish()
    mesh.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.userData.cached = true
    })
    mesh.scale.setScalar(0.00126)
    mesh.position.z = 0.26
    pickup = new T.Group()
    pickup.add(mesh)
  }
  return pickup.clone()
}

function flare(color: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'white')
  g.addColorStop(0.24, 'rgba(255,255,255,.42)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  for (const [w, h] of [
    [1, 1],
    [1, 0.06],
    [0.09, 0.82],
    [0.67, 0.11],
  ]) {
    ctx.save()
    ctx.translate(64, 64)
    if (w < 1) ctx.rotate(0.46)
    ctx.scale(w, h)
    ctx.fillRect(-64, -64, 128, 128)
    ctx.restore()
  }
  return new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      color,
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
  )
}

// Keep the three immutable receivers and gauntlets between sorties.
// Each instance supplies its own heat lamp and moving muzzle.
const templates: T.Group[] = []
const referenceLamp = new T.MeshBasicMaterial()
function weaponModel(i: number, charge: T.Material) {
  if (!templates[i]) {
    const b = new Workshop()
    warrior(b, i > 0)
    if (i === 2) cylon(b)
    else colonial(b, referenceLamp, i === 1)
    templates[i] = b.finish()
  }
  const gun = templates[i].clone()
  for (const child of gun.children)
    if (child instanceof T.Mesh) {
      child.geometry.userData.cached = true
      if (child.material === referenceLamp) child.material = charge
    }
  return gun
}

export function createArms(planet: Planet = 'caprica') {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 10, 2100)
  const desert = planet === 'kobol',
    mine = planet === 'carillon'
  const key = new T.DirectionalLight(desert ? 0xffd296 : mine ? 0xffb887 : 0xff843e, desert ? 4.8 : 2.65),
    rim = new T.DirectionalLight(desert ? 0xffecbd : mine ? 0x97a0ac : 0x9eb8f2, desert ? 2.8 : 3.8)
  key.position.set(-1, 2, 1)
  rim.position.set(1, 2, -3)
  const bounce = new T.DirectionalLight(desert ? 0xe6aa69 : mine ? 0xb99575 : 0xff7828, desert ? 2.8 : 1.41)
  bounce.position.set(-0.64, -0.44, 1)
  scene.add(
    key,
    rim,
    bounce,
    new T.HemisphereLight(desert ? 0xffe9bd : 0xbec9e4, mine ? 0x855a3d : 0xff9540, desert ? 1.72 : 0.85),
  )
  const shotLight = new T.PointLight(0xffac46, 0, 450)
  const glow = flare(0xff9933),
    spark = flare(0xffffff)
  const charge = new T.MeshBasicMaterial({ color: 0x8ee9ff })
  const guns = [0, 1, 2].map((i) => {
    const gun = weaponModel(i, charge)
    scene.add(gun)
    return gun
  })
  const muzzle = new T.Group()
  muzzle.add(shotLight, glow, spark)
  const cool = new T.Color(0x8eadac),
    hot = new T.Color(0xff3418)
  const update = (
    aspect: number,
    weapon: number,
    time: number,
    walk: number,
    recoil: number,
    swayX: number,
    swayY: number,
    heat: number,
    throwing: number,
    mobile: boolean,
  ) => {
    if (planet === 'caprica') {
      const shimmer = 0.54 * Math.sin(10 * time) + 0.28 * Math.cos(23 * time)
      key.intensity = 2.66 + shimmer
      bounce.intensity = 1.57 + 0.8 * shimmer
    }
    // The receiver catches the local key as the player changes aim.
    key.position.x = -1 + 0.36 * swayX
    rim.position.y = 2 - 0.34 * swayY
    const portrait = aspect < 1,
      long = weapon !== 0
    camera.aspect = aspect
    camera.fov = portrait ? 71 : 53
    camera.updateProjectionMatrix()
    guns.forEach((gun, i) => {
      gun.visible = weapon === i
    })
    const gun = guns[weapon]
    if (muzzle.parent !== gun) {
      gun.add(muzzle)
      muzzle.position.set(0, weapon === 2 ? 21 : 0, [-255, -520, -608][weapon])
      shotLight.color.set([0xffaa44, 0x6aeaff, 0xff2115][weapon])
      glow.material.color.copy(shotLight.color)
    }
    const pulse = Math.max(0, (recoil - 0.52) * 2.08)
    glow.visible = spark.visible = pulse > 0
    glow.scale.setScalar((long ? 350 : 249) * pulse)
    spark.scale.setScalar((long ? 175 : 120) * pulse)
    glow.material.rotation = time * 4
    shotLight.intensity = 85000 * pulse
    charge.color.copy(cool).lerp(hot, heat * heat)
    const lower = Math.sin(Math.PI * throwing),
      drift = Math.cos(1.85 * time) * 2
    const x = (long ? 161 : 154) * Math.min(1.13, aspect / 1.55)
    const y = long ? -179 : -123
    const z = long ? -430 : -389
    gun.position.set(
      (portrait ? 59 : mobile ? x * 0.87 : x) + walk * 9 * Math.sin(time * 9) + drift - 16 * swayX,
      y +
        drift +
        walk * 6 * Math.sin(time * 18) -
        6 * swayY -
        85 * lower -
        (mobile ? 7 : 0) -
        (portrait ? 56 : 0),
      z + 29 * recoil - (portrait ? 100 : 0),
    )
    gun.rotation.set(
      (long ? 0.097 : 0.068) + recoil * (long ? 0.049 : 0.106) - 0.27 * lower + swayY * 0.046,
      (portrait ? 0.06 : long ? 0.119 : 0.201) + 0.057 * swayX,
      -0.12 + 0.026 * walk * Math.sin(time * 9) + 0.05 * swayX - 0.31 * lower,
      'YXZ',
    )
  }
  return { scene, camera, update }
}
