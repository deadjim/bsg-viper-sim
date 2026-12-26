import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Linear HDR panorama. Tall softboxes, a cool sky and a warm strip below the
// horizon keep the chrome readable in shadow as the patrol turns in the light.
export function chromeEnvironment() {
  const w = 512,
    h = w / 2,
    pixels = new Uint16Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = y / h,
        u = x / w
      let rgb =
        v < 0.16
          ? [0.13, 0.16, 0.21]
          : v < 0.33
            ? [0.021, 0.022, 0.047]
            : v < 0.4
              ? [0.55, 0.38, 0.25]
              : v < 0.51
                ? [0.012, 0.017, 0.027]
                : v < 0.59
                  ? [0.98, 1.1, 1.38]
                  : v < 0.79
                    ? [0.16, 0.21, 0.34]
                    : [0.054, 0.08, 0.16]
      const a = u * 2 * Math.PI
      const top = 0.7 + 0.13 * Math.sin(a * 3)
      const wall = Math.cos(a * 6) + 0.8 * Math.sin(a * 11)
      if (v > 0.36 && v < top && wall < 0.6) rgb = [0.008, 0.011, 0.024]
      if (v > 0.37 && v < top && wall > 1.25) rgb = [2.4, 2.8, 3.3]
      if (v > 0.35 && v < 0.76 && Math.abs(wall - 0.94) < 0.054) rgb = [5, 4.9, 4.8]
      if ((v > 0.745 && v < 0.753 && wall < 0.15) || (v > 0.23 && v < 0.246 && wall > 0)) rgb = [2.7, 2.55, 2.3]
      if (v > 0.89) rgb = [0.65, 0.78, 1]
      for (let i = 0; i < 4; i++) pixels[(y * w + x) * 4 + i] = T.DataUtils.toHalfFloat(rgb[i] ?? 1)
    }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.HalfFloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}

type Finish = [number, number, number] // color, metalness, roughness
const suit: Finish = [0x100e17, 0.51, 0.42],
  rubber: Finish = [0x04050a, 0.53, 0.6],
  gun: Finish = [0x3e414d, 0.5, 0.37],
  steel: Finish = [0xaab0bd, 0.84, 0.25],
  slot: Finish = [0x000000, 0.95, 0.91]
const V = T.Vector3,
  PI = Math.PI
// Keep joint assemblies in one draw each. Store the two finish parameters
// in the spare UV channel, including on the leather and painted sections.
const finish = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })
finish.onBeforeCompile = (s) => {
  s.vertexShader = 'varying vec2 vFinish;\n' + s.vertexShader.replace('#include <uv_vertex>', 'vFinish=uv;')
  s.fragmentShader =
    'varying vec2 vFinish;\n' +
    s.fragmentShader
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.x;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFinish.y;')
}

type Row = [number, number, number, number?, number?]
// Millimetres, with +Z forward. A loft has elliptical or rounded rectangular
// sections, optional offset and slope. Sheets span the front of a plate.
class Part {
  constructor(readonly low: boolean) {}
  pieces: T.BufferGeometry[] = []
  add(g: T.BufferGeometry, [color, m, r]: Finish, x = 0, y = 0, z = 0) {
    g.translate(x, y, z)
    if (g.index) g = g.toNonIndexed()
    const count = g.attributes.position.count,
      tint = new T.Color(color)
    const rgb = new Float32Array(count * 3),
      uv = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      tint.toArray(rgb, 3 * i)
      uv[i * 2] = m
      uv[i * 2 + 1] = r
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    this.pieces.push(g)
  }
  grid(rows: Row[], f: Finish, point: (row: Row, t: number) => T.Vector3, n: number) {
    const pts: T.Vector3[] = [],
      idx: number[] = []
    rows.forEach((row, j) => {
      for (let i = 0; i <= n; i++) {
        const k = pts.length
        pts.push(point(row, i / n))
        if (i * j) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    })
    const geo = new T.BufferGeometry().setFromPoints(pts)
    geo.setIndex(idx)
    geo.computeVertexNormals()
    this.add(geo, f)
  }
  loft(f: Finish, rows: Row[], exp = 1, n = 20) {
    const pow = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), exp)
    this.grid(
      rows,
      f,
      ([y, w, d, z = 0, tilt = 0], t) => {
        const a = (2 * t - 1) * PI
        return new V(pow(Math.sin(a)) * w, y + tilt * Math.cos(a), z + d * pow(Math.cos(a)))
      },
      this.low ? (n > 20 ? 16 : 8) : n,
    )
  }
  sheet(f: Finish, rows: Row[], n = 12) {
    this.grid(
      rows,
      f,
      ([y, w, z, d = 0, tilt = 0], t) => {
        const u = t * 2 - 1
        return new V(w * u, y + tilt * Math.abs(u), z - u * u * d)
      },
      this.low ? 4 : n,
    )
  }
  box(f: Finish, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, angle = 0) {
    const g = r && !this.low ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)
    this.add(g.rotateY(angle), f, x, y, z)
  }
  oval(f: Finish, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.add(new T.SphereGeometry(1, this.low ? 7 : 12, this.low ? 4 : 8).scale(w, h, d), f, x, y, z)
  }
  band(f: Finish, y: number, w: number, h: number, d: number, z = 0) {
    const b = Math.min(h * 0.25, 6)
    this.loft(
      f,
      [
        [y - h / 2, w - b, d - b, z],
        [y - h / 2 + b, w, d, z],
        [y + h / 2 - b, w, d, z],
        [y + h / 2, w - b, d - b, z],
      ],
      1,
      14,
    )
  }
  mesh() {
    const obj = new T.Mesh(mergeGeometries(this.pieces), finish)
    // Actors move every frame. Only architecture belongs in the baked shadow map.
    obj.castShadow = false
    return obj
  }
}

function helmet(chrome: Finish, gold: boolean, low: boolean) {
  const p = new Part(low)
  // Cap over the smoked lens. The upper lip and cheek flare wrap past the ears.
  p.loft(
    slot,
    [
      [-97, 100, 107],
      [-51, 134, 148],
      [22, 134, 149],
      [60, 106, 123],
    ],
    0.72,
    32,
  )
  p.loft(
    chrome,
    [
      [17, 136, 150],
      [56, 133, 146],
      [89, 122, 135],
      [115, 106, 117],
      [137, 80, 93],
      [154, 46, 55],
      [161, 8, 8],
    ],
    0.89,
    32,
  )
  p.loft(
    chrome,
    [
      [13, 132, 147],
      [15, 143, 157],
      [20, 144, 158],
      [54, 139, 152, -1, -27],
      [56, 134, 147, -1, -27],
    ],
    0.69,
    32,
  )
  // Swept sagittal crest with rolled rim, drawn as front-to-back arc sections.
  const arc = [
    [158, 26],
    [151, 65],
    [127, 135],
    [97, 186],
    [64, 213],
    [4, 210],
    [-58, 188],
    [-117, 131],
    [-147, 60],
    [-151, 23],
  ]
  const rows = arc.map(([z, y]) => [y, 0, z] as Row)
  p.grid(
    rows,
    chrome,
    ([y, , z], t) => {
      const [x, s] = [
        [0, 0.62],
        [19, 0.71],
        [22, 0.95],
        [20, 1],
        [15, 1.006],
        [-15, 1.006],
        [-20, 1],
        [-22, 0.95],
        [-19, 0.71],
        [0, 0.62],
      ][Math.round(t * 9)]
      return new V(x * (0.76 + y / 770), y * s, z * s)
    },
    9,
  )
  p.loft(
    chrome,
    [
      [-156, 123, 147, 8],
      [-150, 132, 153, 8],
      [-65, 120, 139, 4],
      [-53, 142, 152],
      [-47, 145, 155],
      [-14, 142, 154],
      [-10, 139, 151],
    ],
    0.69,
    32,
  )
  // Faceted cheeks leave a trapezoidal cutout around the breathing grille.
  for (const s of [-1, 1]) {
    const edges: Row[] = [
      [-152, 83, 182, 128, 120],
      [-145, 76, 193, 133, 123],
      [-65, 44, 186, 110, 130],
      [-41, 34, 180, 110, 133],
      [-22, 24, 166, 111, 127],
      [-12, 24, 158, 110, 124],
    ]
    p.grid(
      edges,
      chrome,
      ([y, x, z, x2 = 0, z2 = 0], t) => {
        const [u, d] = [
          [0, -15],
          [0.08, 0],
          [0.25, 1],
          [0.85, -5],
          [1, -10],
          [1, -32],
        ][Math.round((s === 1 ? t : 1 - t) * 5)]
        return new V(s * T.MathUtils.lerp(x, x2, u), y, T.MathUtils.lerp(z, z2, u) + d)
      },
      5,
    )
  }
  p.sheet(chrome, [
    [-45, 42, 181, 6],
    [-39, 47, 184, 7],
    [-24, 56, 175, 14],
    [-11, 56, 162, 6],
  ])
  p.sheet(slot, [
    [-153, 83, 175, 21],
    [-41, 40, 169, 8],
  ])
  for (let i = 0; i < 7; i++) {
    const y = -147 + i * 14,
      w = 77 - 6 * i,
      z = 182 - i * 1.55
    p.sheet(gold ? suit : [0x707684, 0.85, 0.33], [
      [y, w, z - 6, 14],
      [y + 2, w, z, 14],
      [y + 11, w - 4, z - 1, 14],
      [y + 12, w - 4, z - 5, 14],
    ])
  }
  // Continuous wraparound ear flanges meet both visor lips.
  for (const side of [-1, 1]) {
    p.grid(
      [
        [-43, 143, 155],
        [-12, 144, 155],
        [17, 144, 156],
        [37, 139, 150],
      ],
      chrome,
      ([y, w, d], t) => {
        const a = side * (0.75 + 1.92 * (side > 0 ? t : 1 - t))
        return new V(
          side * w * Math.abs(Math.sin(a)) ** 0.69,
          y,
          d * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.69,
        )
      },
      low ? 7 : 14,
    )
  }
  p.sheet(slot, [
    [-28, 22, 180, 4],
    [-10, 30, 164, 4],
    [-7, 29, 158, 4],
  ])
  return p.mesh()
}

function trunk(m: Finish, gold: boolean, low: boolean) {
  const p = new Part(low)
  p.loft(
    suit,
    [
      [-127, 60, 85],
      [-47, 169, 117],
      [128, 162, 110],
      [300, 208, 130],
      [492, 270, 132],
      [521, 111, 100],
    ],
    0.95,
  )
  for (let i = 0; i < 17; i++)
    p.band(suit, -47 + i * 14, 200 - 12 * Math.sin(i * 0.21), 13, 147 - 9 * Math.sin(i * 0.21))
  p.band(rubber, 79, 217, 98, 165)
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7,
      x = Math.sin(a),
      z = Math.cos(a)
    p.box(m, x * 217, 80, z * 164, 80, 99, 23, 6, a)
    p.box(gun, x * 228, 80, z * 175, 67, 86, 7, 3, a)
    p.box(m, x * 231, 80, z * 178, 60, 78, 9, 4, a)
  }
  p.loft(
    m,
    [
      [219, 173, 131, 9],
      [226, 220, 175, 10],
      [252, 235, 189, 12],
      [307, 238, 191, 12],
      [361, 218, 174, 11],
      [371, 206, 162, 9],
    ],
    0.85,
  )
  p.loft(
    m,
    [
      [355, 192, 163, 12],
      [365, 211, 184, 16],
      [388, 219, 190, 16],
      [437, 217, 179, 12],
      [482, 197, 147, 9],
      [507, 158, 126],
    ],
    0.8,
  )
  p.sheet(rubber, [
    [220, 123, 213, 13],
    [326, 94, 209, 11],
  ])
  for (let i = 0; i < 8; i++) {
    const y = 221 + i * 13,
      w = 117 - i * 3
    p.sheet(m, [
      [y, w, 211, 14],
      [y + 3, w, 216, 14],
      [y + 10, w - 2, 215, 14],
      [y + 12, w - 2, 210, 14],
    ])
  }
  p.box(m, 0, 343, 203, 10, 31, 9, 4)
  p.band(rubber, 562, 105, 146, 103)
  for (let i = 0; i < 5; i++) p.band(suit, 538 + i * 16, 115, 14, 111)
  p.loft(
    m,
    [
      [486, 123, 138],
      [512, 144, 162],
      [569, 206, 175, -10, -51],
      [641, 228, 206, -13, -106],
      [651, 226, 204, -13, -106],
      [648, 207, 187, -13, -103],
      [545, 119, 118, -8, -33],
    ],
    0.78,
  )
  p.sheet(m, [
    [453, 101, 194, 8],
    [457, 105, 204, 8],
    [534, 81, 197, 7],
    [544, 71, 179, 7],
  ])
  p.sheet(gold ? suit : [0x707684, 0.85, 0.33], [
    [467, 87, 205, 7],
    [527, 70, 199, 7],
  ])
  if (gold)
    p.grid(
      [
        [-460, 265, -279, -93],
        [-456, 270, -281, -95],
        [84, 211, -201, -70],
        [538, 218, -180, -83],
      ],
      [0x86502a, 0.61, 0.41],
      ([y, w, z, d = 0], t) => {
        const u = t * 2 - 1,
          fold = Math.cos(12 * PI * t)
        return new V(w * u, y + (y < 0 ? 7 * fold : 0), z - d * u * u + 25 * fold)
      },
      low ? 18 : 42,
    )
  return p.mesh()
}

function limbs(m: Finish, low: boolean) {
  const upper = new Part(low),
    wrist = new Part(low),
    thigh = new Part(low),
    boot = new Part(low)
  upper.loft(suit, [
    [-315, 63, 69],
    [-290, 73, 72],
    [-133, 82, 82],
    [16, 89, 87],
  ])
  upper.oval(suit, 0, -300, 0, 71, 73, 69)
  upper.band(m, -199, 84, 88, 86)
  upper.loft(m, [
    [-77, 95, 97],
    [-72, 113, 115],
    [-62, 115, 116],
    [-58, 111, 112],
    [-39, 109, 109],
    [-3, 94, 99],
    [23, 70, 75],
    [44, 42, 46],
    [52, 1, 1],
  ])
  wrist.loft(suit, [
    [-311, 57, 54],
    [-219, 62, 64],
    [-36, 70, 73],
    [0, 66, 64],
  ])
  if (!low) for (let i = 0; i < 6; i++) wrist.band(rubber, -24 - i * 14, 73, 13, 74)
  wrist.loft(m, [
    [-286, 56, 56],
    [-282, 71, 71],
    [-274, 71, 71],
    [-266, 65, 65],
    [-124, 79, 82],
    [-114, 76, 76],
    [-110, 62, 64],
  ])
  for (const s of [-1, 1]) {
    wrist.box(m, s * 70, -194, 0, 26, 133, 68, 6)
    wrist.box(gun, s * 84, -194, 0, 7, 112, 43, 3)
    wrist.box(m, s * 88, -194, 0, 6, 72, 37, 2)
  }
  thigh.oval(suit, 0, -62, 0, 102, 127, 105)
  thigh.loft(suit, [
    [-464, 76, 74],
    [-425, 82, 79],
    [-342, 98, 105],
    [-140, 108, 111],
    [-36, 106, 101],
    [8, 88, 89],
  ])
  boot.oval(rubber, 0, 0, 0, 82, 82, 85)
  boot.loft(suit, [
    [-502, 65, 76, 10],
    [-386, 56, 61],
    [-213, 78, 85],
    [-45, 77, 77],
    [0, 76, 76],
  ])
  if (!low) for (let i = 0; i < 4; i++) boot.band(suit, -14 - 17 * i, 84, 17, 88)
  boot.loft(m, [
    [-268, 74, 77, 0, -34],
    [-263, 84, 94, 4, -34],
    [-100, 99, 102, 3],
    [-94, 91, 97],
    [-90, 75, 76],
  ])
  boot.loft(
    rubber,
    [
      [-550, 0, 0, 60],
      [-550, 80, 156, 60],
      [-517, 82, 153, 59],
      [-483, 78, 143, 57],
      [-417, 64, 91, 20],
    ],
    0.71,
  )
  boot.oval(m, 0, -492, 144, 70, 48, 83)
  return { upper: upper.mesh(), wrist: wrist.mesh(), thigh: thigh.mesh(), boot: boot.mesh() }
}

function blaster(low: boolean) {
  const p = new Part(low)
  p.box(rubber, 0, 0, 0, 76, 94, 820, 9)
  p.box(gun, 0, 6, -336, 80, 98, 122, 5)
  p.box(suit, 0, 8, -403, 84, 124, 26, 4)
  p.box(gun, 0, 31, -92, 95, 109, 237, 11)
  p.box(suit, 0, -68, -145, 58, 106, 58, 7)
  p.box(gun, 0, -77, 161, 58, 106, 58, 7)
  for (const s of [-1, 1]) {
    p.box(rubber, s * 46, 30, -92, 8, 70, 202, 4)
    if (!low) for (let j = 0; j < 9; j++) p.box(gun, s * 53, 30, -172 + j * 20, 7, 46, 9, 2)
  }
  for (let j = 0; j < 5; j++) p.box(gun, 0, 0, 140 + j * 41, 93, 118, 25, 6)
  for (let j = 0; j < 7; j++)
    p.add(new T.CylinderGeometry(31, 34, 15, low ? 6 : 14).rotateX(PI / 2), steel, 0, 21, 418 + j * 14)
  p.add(new T.CylinderGeometry(24, 24, 10, 14).rotateX(PI / 2), slot, 0, 21, 512)
  p.grid(
    [
      [0, 0, 392],
      [0, 0, 539],
      [0, 0, 643],
    ],
    steel,
    ([, , z], t) => {
      const a = t * 2 * PI
      return new V(12 * Math.sin(a) * (z === 643 ? 0 : 1), z === 643 ? -21 : -44 + 33 * Math.cos(a), z)
    },
    4,
  )
  for (const s of [-1, 1]) {
    const z = s === 1 ? 161 : -145
    p.box(suit, s * 44, -76, z, 68, 112, 103, 30)
    if (!low) {
      p.box(suit, s * 69, -75, z - 14, 30, 85, 88, 12)
      for (let j = 0; j < 4; j++) {
        p.box(suit, s * 63, -40 - j * 24, z + 39 - j * 4, 42, 23, 65 - j * 6, 10, s * 0.26)
        p.box(suit, s * 38, -40 - j * 24, z + 59 - j * 4, 48, 23, 30, 9, -s * 0.2)
      }
    }
    for (let j = 0; j < 4; j++) p.box(suit, -s * 23, -40 - j * 24, z + 28 - j * 3, 52, 23, 77 - j * 5, 11)
    p.oval(suit, s * 17, -37, z - 37, 37, 28, 36)
  }
  return p.mesh()
}

const prototypes = new Map<number, ReturnType<typeof assemble>>()
function assemble(gold: boolean, low: boolean) {
  const m: Finish = [gold ? 0xd09242 : 0xc9d1e2, 0.97, 0.151]
  return { body: trunk(m, gold, low), helmet: helmet(m, gold, low), weapon: blaster(low), ...limbs(m, low) }
}
function glowMap() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, '#ff1100')
  g.addColorStop(0.32, '#ff000099')
  g.addColorStop(1, '#f000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
let bloom: T.Texture | undefined

export function createCenturion(gold: boolean, low = false) {
  const key = Number(gold) + 2 * Number(low)
  if (!prototypes.has(key)) prototypes.set(key, assemble(gold, low))
  const proto = prototypes.get(key)!
  const root = new T.Group(),
    rig = new T.Group(),
    body = proto.body.clone(),
    head = proto.helmet.clone(),
    weapon = proto.weapon.clone()
  root.add(rig)
  rig.scale.setScalar(0.001)
  rig.add(body)
  body.add(head, weapon)
  head.position.set(0, 756, 22)
  head.scale.set(0.954, 1.09, 1.0)
  const muzzle = new T.Object3D()
  muzzle.position.set(0, 21, 523)
  weapon.add(muzzle)
  const glow = new T.SpriteMaterial({
    map: (bloom ??= glowMap()),
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  })
  const flash = new T.Sprite(glow)
  muzzle.add(flash)
  const scanner = new T.Mesh(
    new T.SphereGeometry(1, 12, 8),
    new T.MeshBasicMaterial({ color: 0xff2112, toneMapped: false }),
  )
  scanner.scale.set(21, 4, 4)
  head.add(scanner)
  // Keep at least a few pixels of scanner glow as the patrol recedes.
  const eye = new T.Sprite(glow)
  head.add(eye)
  eye.scale.set(155, 72, 1)
  const view = new V()
  eye.onBeforeRender = (_, __, camera) => {
    const d = view.setFromMatrixPosition(eye.matrixWorld).distanceTo(camera.position)
    const scale = T.MathUtils.clamp((d - 3) * 0.22, 0.0, 2.6)
    eye.scale.set(106 + 104 * scale, 46 + 99 * scale, 1)
    eye.updateMatrixWorld(true)
  }
  const shieldShell = gold
    ? new T.Mesh(
        new T.SphereGeometry(1, low ? 12 : 24, low ? 10 : 16),
        new T.ShaderMaterial({
          uniforms: { clock: { value: 0 }, intensity: { value: 0 } },
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader: `varying float rim;varying vec3 p;
    void main(){
      p=position;
      vec4 v=modelViewMatrix*vec4(p,1.);
      rim=pow(1.-abs(dot(normalize(-v.xyz),normalize(normalMatrix*normal))),2.);
      gl_Position=projectionMatrix*v;
    }`,
          fragmentShader: `uniform float clock,intensity;varying float rim;varying vec3 p;
    void main(){
      float scan=pow(.5+.5*cos(p.y*90.-clock*6.),8.);
      gl_FragColor=vec4(1.,.63,.12,(.014+scan*.05+rim*(.65+.32*scan))*intensity);
    }`,
        }),
      )
    : null
  if (shieldShell) {
    root.add(shieldShell)
    shieldShell.scale.set(0.66, 1.21, 0.69)
    shieldShell.position.y = 1.09
  }

  const sides = [-1, 1].map((s) => {
    const thigh = proto.thigh.clone(),
      boot = proto.boot.clone(),
      upper = proto.upper.clone(),
      wrist = proto.wrist.clone()
    wrist.scale.x = wrist.scale.z = 1.095
    rig.add(thigh)
    thigh.add(boot)
    body.add(upper, wrist)
    thigh.position.x = s * 117
    boot.position.set(0, -460, 0)
    upper.position.set(s * 270, 478, 0)
    return { s, thigh, boot, upper, wrist, grip: new V(49 * s, -74, s === 1 ? 161 : -145) }
  })
  const down = new V(0, -1, 0),
    target = new V(),
    axis = new V(),
    bend = new V()
  let lastShot = -Infinity
  function animate(
    time: number,
    walk: number,
    charge: number,
    recoil: number,
    hit: number,
    death: number,
    shield: number,
  ) {
    const step = time * 7.6,
      fall = T.MathUtils.smoothstep(death, 0.11, 0.95),
      sag = Math.sin(death * PI)
    const bounce = walk * Math.abs(Math.cos(step))
    rig.position.y = (1 - fall) * (-0.032 * bounce - 0.25 * sag) + 0.19 * fall
    rig.rotation.set(-fall * 1.57, 0, 0.085 * hit + 0.23 * sag)
    rig.position.z = 0.53 * fall
    body.position.set(0, 1080, 0)
    body.rotation.set(
      0.045 * walk - 0.16 * hit + 0.32 * sag,
      0.084 * walk * Math.sin(step),
      0.027 * walk * Math.cos(step),
    )
    head.rotation.set(
      -0.032 * walk + 0.07 * charge + 0.3 * death,
      -body.rotation.y + 0.054 * Math.sin(time * 1.7),
      -0.13 * hit,
    )
    const x = 82 * Math.sin(time * 3.8)
    scanner.position.set(x, 3, 158 - 13 * (x / 86) ** 2)
    scanner.rotation.y = x / 220
    eye.position.copy(scanner.position)
    eye.position.z += 18
    eye.visible = scanner.visible = death < 0.35
    flash.visible = charge + recoil > 0.01
    flash.scale.setScalar(26 + 213 * charge + 451 * recoil)
    if (shieldShell) {
      shieldShell.visible = shield > 0 && death === 0
      shieldShell.material.uniforms.clock.value = time
      shieldShell.material.uniforms.intensity.value = 0.62 + 0.31 * shield + hit * 2.1
    }
    if (recoil > 0.01) lastShot = time
    const aim = Math.max(
      T.MathUtils.smoothstep(charge, 0, 0.78),
      1 - T.MathUtils.smoothstep(time - lastShot, 0.08, 0.39),
    )
    weapon.rotation.set(-0.26 + 0.26 * aim - 0.075 * recoil + 0.62 * death, 1.15 * (1 - aim) + 0.045, 0, 'YXZ')
    weapon.position.set(
      -43 - 124 * aim,
      204 + 136 * aim + 11 * Math.sin(time * 3.2) - 102 * death,
      370 - 109 * recoil,
    )
    weapon.updateMatrix()
    for (const { s, thigh, boot, upper, wrist, grip } of sides) {
      const stride = s * walk * Math.sin(step)
      thigh.position.y = 1000
      thigh.rotation.set(0.43 * stride - 0.39 * sag, 0.065 * s, s * 0.113)
      boot.rotation.x = Math.max(0, -Math.cos(step) * s) * walk * 0.34 + 0.48 * sag
      // Elbow on the circle of possible bends for this grip location.
      target.copy(grip).applyMatrix4(weapon.matrix)
      axis.subVectors(target, upper.position)
      const r = axis.length() / 2
      axis.normalize()
      bend.set(s * 0.4, -1, -0.34)
      bend.addScaledVector(axis, -bend.dot(axis)).setLength(Math.sqrt(Math.max(0, 315 ** 2 - r * r)))
      wrist.position.copy(upper.position).addScaledVector(axis, r).add(bend)
      upper.quaternion.setFromUnitVectors(down, bend.subVectors(wrist.position, upper.position).normalize())
      wrist.quaternion.setFromUnitVectors(down, bend.subVectors(target, wrist.position).normalize())
      upper.scale.y = wrist.scale.y = Math.max(1, r / 315)
    }
  }
  animate(0, 0, 0, 0, 0, 0, 0)
  return { root, muzzle, animate }
}
