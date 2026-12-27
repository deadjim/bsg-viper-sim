import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { wear } from './finishes'
export { chromeEnvironment } from './finishes'

type Finish = [number, number, number] // color, metalness, roughness
const suit: Finish = [0x171620, 0.31, 0.32],
  rubber: Finish = [0x07070a, 0.32, 0.52],
  gun: Finish = [0x353940, 0.68, 0.36],
  steel: Finish = [0xaab0bd, 0.84, 0.25],
  slot: Finish = [0x000000, 0.95, 0.91]
const V = T.Vector3,
  PI = Math.PI
// One draw per articulated section. Encode metallicity and base roughness
// per vertex so each merged section can share a normal and scuff treatment.
const finish = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  map: wear.polish,
  roughnessMap: wear.relief,
  bumpMap: wear.relief,
  bumpScale: 0.000053,
})
finish.userData.cached = true
finish.onBeforeCompile = (s) => {
  s.vertexShader =
    'attribute vec2 metalFinish; varying vec2 vFinish;\n' +
    s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvFinish=metalFinish;')
  s.fragmentShader =
    'varying vec2 vFinish;\n' +
    s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.x;').replace(
      '#include <roughnessmap_fragment>',
      `
      float scratches = texture2D(roughnessMap, vRoughnessMapUv).g;
      float roughnessFactor = clamp(vFinish.y + (scratches-.46)*.36, .07, .98);`,
    )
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
      uv = new Float32Array(count * 2),
      finish = new Float32Array(count * 2),
      points = g.attributes.position
    for (let i = 0; i < count; i++) {
      tint.toArray(rgb, 3 * i)
      finish[i * 2] = m
      finish[i * 2 + 1] = r
      uv[i * 2] = (points.getX(i) + points.getZ(i) * 0.78) / 290
      uv[i * 2 + 1] = (points.getY(i) + points.getZ(i) * 0.36) / 290
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    g.setAttribute('metalFinish', new T.BufferAttribute(finish, 2))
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
    obj.receiveShadow = true
    obj.geometry.userData.cached = true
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
      [10, 132, 146],
      [12, 145, 164],
      [16, 151, 173],
      [23, 150, 172],
      [34, 146, 165],
      [60, 141, 153, -1, -22],
      [63, 136, 147, -1, -22],
    ],
    0.69,
    32,
  )
  p.loft(
    rubber,
    [
      [9, 130, 149],
      [10, 138, 162],
      [13, 141, 163],
    ],
    0.68,
    32,
  )
  // Pressed ridge above the eye. The peak dips at the bridge of the nose
  // and curls outward into the heavier ear guards.
  p.sheet(chrome, [
    [7, 125, 161, 44, 15],
    [9, 124, 177, 49, 15],
    [12, 124, 183, 51, 17],
    [18, 124, 182, 53, 16],
    [33, 124, 171, 48, 14],
    [39, 123, 160, 44, 13],
  ])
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
      [-173, 123, 147, 8],
      [-165, 132, 153, 8],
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
      [-170, 83, 182, 128, 120],
      [-163, 76, 193, 133, 123],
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
    [-170, 83, 175, 21],
    [-41, 40, 169, 8],
  ])
  for (let i = 0; i < 8; i++) {
    const y = -164 + i * 15,
      w = 77 - 5 * i,
      z = 183 - i * 1.55
    p.sheet(gold ? suit : [0x89909a, 0.82, 0.26], [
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
  // The visor remains a single uninterrupted slit across the brow.
  p.sheet(chrome, [
    [-23, 30, 177, 3],
    [-13, 36, 167, 3],
    [-10, 37, 158, 4],
  ])
  return p.mesh()
}

function trunk(m: Finish, gold: boolean, low: boolean) {
  const p = new Part(low)
  p.loft(
    suit,
    [
      [-145, 65, 86],
      [-113, 152, 126, 0, -19],
      [-66, 205, 135],
      [-37, 210, 140],
      [128, 189, 118],
      [300, 224, 147],
      [421, 259, 151],
      [492, 275, 142],
      [521, 111, 100],
    ],
    0.95,
  )
  for (let i = 0; i < 22; i++)
    p.band(suit, -76 + i * 14, 215 - 10 * Math.sin(i * 0.21), 13, 158 - 8 * Math.sin(i * 0.21))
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
      [204, 182, 141, 9],
      [221, 227, 178, 10],
      [252, 246, 189, 12],
      [307, 244, 191, 12],
      [361, 231, 174, 11],
      [371, 206, 162, 9],
    ],
    0.85,
  )
  p.loft(
    m,
    [
      [349, 207, 173, 12],
      [358, 229, 196, 16],
      [368, 244, 201, 17],
      [391, 248, 200, 16],
      [439, 244, 184, 12],
      [475, 233, 163, 8],
      [495, 223, 148, 9],
      [519, 174, 126],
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
  p.box(m, 0, 341, 209, 10, 31, 9, 4)
  p.band(rubber, 562, 105, 146, 103)
  for (let i = 0; i < 5; i++) p.band(suit, 538 + i * 16, 115, 14, 111)
  p.loft(
    m,
    [
      [486, 123, 138],
      [512, 144, 162],
      [551, 198, 178, -10, -31],
      [604, 227, 198, -13, -76],
      [651, 248, 218, -21, -110],
      [665, 246, 216, -21, -111],
      [661, 229, 199, -21, -109],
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
  p.sheet(gold ? suit : [0x89909a, 0.82, 0.26], [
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
    boot = new Part(low),
    foot = new Part(low)
  upper.loft(suit, [
    [-319, 69, 71],
    [-294, 79, 78],
    [-248, 83, 77],
    [-154, 86, 88],
    [-141, 92, 89, 1, -6],
    [-130, 85, 86, 0, 9],
    [-111, 97, 98],
    [-78, 105, 103],
    [-32, 96, 90],
    [9, 76, 78],
    [22, 24, 21],
  ])
  upper.oval(suit, 0, -300, 0, 71, 73, 69)
  upper.band(m, -205, 93, 96, 95)
  upper.loft(m, [
    [-86, 101, 108],
    [-84, 125, 139],
    [-76, 129, 141],
    [-69, 125, 136],
    [-45, 121, 134],
    [-8, 109, 119],
    [24, 88, 98],
    [46, 66, 72],
    [62, 36, 43],
    [69, 1, 1],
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
  // The costume has glossy vinyl thighs. Dark, pressed covers protect
  // the fronts without turning the legs into two more silver columns.
  const blackPlate: Finish = [0x23242a, 0.47, 0.244]
  const piping: Finish = [0x7c7e83, 0.81, 0.23]
  thigh.loft(suit, [
    [-463, 70, 69],
    [-418, 76, 78],
    [-351, 85, 91],
    [-267, 96, 105],
    [-208, 104, 108],
    [-123, 111, 112],
    [-70, 111, 106],
    [13, 98, 103],
    [71, 51, 68],
  ])
  // A scalloped lower hem lets the patella articulate separately.
  thigh.sheet(blackPlate, [
    [-348, 48, 98, 24, -18],
    [-341, 55, 104, 29, -19],
    [-305, 76, 111, 45, -14],
    [-235, 88, 119, 55, -18],
    [-116, 91, 122, 58, -26],
    [-101, 82, 121, 53, -23],
    [-97, 76, 112, 44, -20],
  ])
  if (!low) {
    for (const s of [-1, 1]) {
      thigh.grid(
        [
          [-365, 44, 69],
          [-351, 55, 74],
          [-314, 76, 67],
          [-245, 88, 64],
          [-137, 91, 67],
          [-121, 79, 73],
        ],
        piping,
        ([y, x, z], t) => new V(s * (x + t * 3), y, z + 3 * Math.sin(PI * t)),
        3,
      )
      // Two diagonal folds in the leather across each hip and knee.
      thigh.grid(
        [
          [-196, 104, 4],
          [-190, 108, 5],
          [-181, 110, 7],
          [-179, 106, 4],
        ],
        suit,
        ([y, x, z], t) => new V(s * x * Math.cos(t * 1.23), y + 85 * t, z - 116 * Math.sin(t * 1.23)),
        10,
      )
    }
    // Bunched vinyl trapped between the top hem and belt, and where
    // the knee flexes underneath the hard patella guard.
    for (const [y, w, z, d, k] of [
      [-92, 97, 117, 59, -35],
      [-65, 99, 111, 54, -28],
      [-43, 90, 103, 57, -21],
      [-371, 66, 94, 35, 8],
      [-395, 64, 87, 33, 12],
    ]) {
      thigh.sheet(suit, [
        [y - 14, w, z - 9, d, k - 2],
        [y - 5, w, z + 4, d, k + 2],
        [y, w, z + 6, d, k],
        [y + 5, w, z + 4, d, k - 1],
        [y + 13, w, z - 7, d, k + 2],
      ])
    }
    // Compression folds on the back and outer thighs break up the long
    // highlights on the vinyl. Pinch each ridge where the plates overlap.
    for (let i = 0; i < 7; i++) {
      const y = i < 4 ? -148 - i * 23 : -356 - (i - 4) * 29
      const r = i < 4 ? 111 - 2.5 * i : 91 - 2 * (i - 4)
      thigh.grid(
        [
          [-10, -3, -3],
          [-4, 2, 1],
          [0, 7, 6],
          [6, 2, 1],
          [10, -3, -3],
        ],
        suit,
        ([dy, dx, dz], t) => {
          const a = (t - 0.5) * 5.3,
            b = a + i * 2.6
          const pinch = Math.sin(PI * t)
          return new V(
            Math.sin(a) * (r + 1.4 * dx * pinch),
            y + dy + Math.sin(b) * 24 + Math.cos(5 * b) * 4,
            -Math.cos(a) * (r + 1.35 * dz * pinch + 5),
          )
        },
        22,
      )
    }
    for (let i = 0; i < 3; i++) {
      const y = -396 - i * 21
      thigh.loft(suit, [
        [y - 12, 75, 82, 0, 7],
        [y - 4, 91, 95, 0, 5],
        [y, 93, 96, 0, 4],
        [y + 9, 76, 83, 0, 7],
      ])
    }
    for (let j = 0; j < 3; j++) upper.band(suit, -251 - j * 16, 84 - j * 2, 16, 82 - j)
  }
  boot.oval(rubber, 0, 0, 0, 83, 83, 85)
  boot.loft(suit, [
    [-435, 58, 66],
    [-387, 63, 69],
    [-325, 68, 72],
    [-218, 84, 89, -9],
    [-137, 89, 96, -13],
    [-72, 82, 83],
    [-18, 75, 77],
  ])
  // Raised rolled lip around a flexible knee cup and the two pivot pins.
  boot.sheet(piping, [
    [-85, 43, 85, 18, 13],
    [-58, 73, 102, 54, 18],
    [-20, 85, 108, 68, 8],
    [36, 83, 103, 59, -6],
    [74, 53, 91, 22, -13],
    [79, 44, 88, 14, -11],
  ])
  boot.sheet(blackPlate, [
    [-78, 43, 86, 16, 14],
    [-52, 69, 108, 47, 18],
    [-18, 82, 114, 62, 8],
    [34, 78, 109, 54, -5],
    [68, 50, 95, 19, -12],
    [74, 41, 90, 12, -10],
  ])
  for (const s of [-1, 1]) {
    boot.add(new T.CylinderGeometry(32, 32, 16, low ? 6 : 16).rotateZ(PI / 2), blackPlate, s * 82, -2, 6)
    if (!low) {
      boot.add(new T.CylinderGeometry(20, 20, 6, 16).rotateZ(PI / 2), m, s * 91, -2, 6)
      boot.add(new T.CylinderGeometry(12, 12, 4, 8).rotateZ(PI / 2), gun, s * 95, -2, 6)
    }
  }
  // The lower plates pick up the low-angle bounce from dusty ground.
  const greave: Finish = [m[0] === 0xd6a965 ? 0xe4be79 : 0xe1e6ed, 0.91, 0.165]
  // Thin rolled flanges run down either side of the convex greave.
  boot.loft(
    greave,
    [
      [-242, 75, 80, -3, -24],
      [-239, 86, 92, -4, -23],
      [-232, 88, 97, -5, -22],
      [-218, 88, 98, -6, -21],
      [-196, 93, 104, -8, -19],
      [-121, 101, 111, -8, -6],
      [-92, 101, 111, -8, -9],
      [-83, 98, 107, -8, -10],
      [-80, 82, 83, -4, -10],
    ],
    0.81,
  )
  boot.sheet(greave, [
    [-266, 8, 95, 1],
    [-256, 37, 99, 7, 8],
    [-237, 53, 103, 13, 13],
    [-160, 68, 114, 21, 4],
    [-109, 69, 114, 20, 7],
    [-96, 58, 106, 13, 5],
  ])
  if (!low) {
    for (const s of [-1, 1]) {
      for (const [y, x, z] of [
        [-118, 56, 100],
        [-225, 40, 99],
      ])
        boot.oval(steel, s * x, y, z, 4.5, 4.5, 4.5)
    }
    for (let i = 0; i < 3; i++) {
      const y = -316 - i * 19,
        w = 77 - i
      boot.loft(suit, [
        [y - 8, w - 10, w - 5, 0, -7],
        [y - 4, w, w + 3, 0, -5],
        [y, w + 1, w + 5, 0, -7],
        [y + 7, w - 9, w - 3, 0, -7],
      ])
    }
    boot.band(blackPlate, -384, 73, 21, 80)
  }
  // Ankle pivot is 150 mm above the tread. A shaped last and an overlapping
  // inset toe cap close the gap between the vamp and the outside welt.
  foot.loft(
    suit,
    [
      [-124, 81, 149, 61],
      [-90, 81, 148, 62],
      [-75, 78, 138, 55, -5],
      [-44, 75, 108, 32, -25],
      [-8, 71, 82, 10, -22],
      [36, 66, 72, 0, -9],
      [54, 52, 64, 0],
    ],
    0.72,
  )
  foot.loft(
    rubber,
    [
      [-150, 1, 1, 58],
      [-150, 82, 155, 58, 2],
      [-141, 87, 162, 60, 3],
      [-119, 88, 162, 60, 5],
      [-110, 86, 159, 60, 6],
      [-107, 80, 153, 60, 6],
    ],
    0.62,
  )
  foot.loft(
    m,
    [
      [-107, 69, 67, 152],
      [-101, 76, 72, 150],
      [-87, 77, 72, 149],
      [-61, 70, 75, 137, -8],
      [-44, 58, 71, 123, -21],
      [-30, 44, 63, 109, -25],
      [-23, 24, 54, 92, -22],
      [-16, 4, 42, 84, -22],
    ],
    0.71,
  )
  if (!low) {
    foot.band(blackPlate, -10, 73, 27, 94, 17)
    for (let j = 0; j < 8; j++) foot.box(rubber, 0, -145, -72 + j * 36, 156, 11, 22, 4)
    for (const s of [-1, 1]) foot.box(piping, s * 74, -9, 23, 6, 23, 34, 2)
  }
  return { upper: upper.mesh(), wrist: wrist.mesh(), thigh: thigh.mesh(), boot: boot.mesh(), foot: foot.mesh() }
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
    if (!low) {
      for (let j = 0; j < 8; j++) p.box(gun, s * 53, 30, -165 + j * 20, 7, 48, 9, 2)
      // Recessed metal pins, sling mounts and ridged emitter housing.
      for (const z of [-184, -9])
        for (const y of [57, 1]) {
          p.add(new T.CylinderGeometry(7, 7, 4, 8).rotateZ(PI / 2), steel, s * 51, y, z)
          p.add(new T.CylinderGeometry(4, 4, 2, 6).rotateZ(PI / 2), slot, s * 54, y, z)
        }
      for (let j = 0; j < 7; j++) p.box(gun, s * 37, 0, -369 + 11 * j, 11, 61, 6, 2)
      p.box(gun, s * 41, 53, -266, 11, 8, 129, 2)
      p.box(gun, s * 33, 41, 76, 17, 17, 137, 3)
      p.box(steel, s * 35, 39, 76, 16, 3, 106)
      p.box(gun, s * 30, 42, 353, 18, 18, 99, 3)
      p.add(new T.CylinderGeometry(19, 19, 12, 12).rotateZ(PI / 2), gun, s * 40, 4, 62)
      p.add(new T.CylinderGeometry(13, 13, 10, 12).rotateZ(PI / 2), steel, s * 44, 4, 62)
      p.add(new T.CylinderGeometry(8, 8, 6, 8).rotateZ(PI / 2), slot, s * 48, 4, 62)
    }
  }
  for (let j = 0; j < 5; j++) p.box(gun, 0, 0, 140 + j * 41, 93, 118, 25, 6)
  p.add(new T.CylinderGeometry(26, 26, 116, low ? 8 : 24).rotateX(PI / 2), gun, 0, 21, 456)
  for (let j = 0; j < 7; j++)
    p.add(new T.CylinderGeometry(31, 33, 9, low ? 8 : 24).rotateX(PI / 2), steel, 0, 21, 418 + j * 14)
  p.add(new T.CylinderGeometry(24, 24, 10, 14).rotateX(PI / 2), slot, 0, 21, 518)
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
  const m: Finish = [gold ? 0xd6a965 : 0xbfc4cc, 0.993, 0.133]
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

// A close contact layer follows each loaded boot independently. The broader
// cast shadow belongs to the scene. Avoid two more draws on the far LOD.
function soleContact() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const paint = c.getContext('2d')!
  const g = paint.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#09080aff')
  g.addColorStop(0.46, '#030305f9')
  g.addColorStop(0.69, '#050407a4')
  g.addColorStop(1, '#08070b00')
  paint.fillStyle = g
  paint.fillRect(0, 0, 64, 64)
  const contact = new T.Mesh(
    new T.PlaneGeometry(0.52, 0.75).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), depthWrite: false, transparent: true }),
  )
  contact.geometry.userData.cached = true
  contact.material.userData.cached = true
  return contact
}
let contact: ReturnType<typeof soleContact> | undefined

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
  head.position.set(0, 767, 22)
  head.scale.set(1.018, 1.104, 1.04)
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
    eye.scale.set(61 + 75 * scale, 22 + 57 * scale, 1)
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
      foot = proto.foot.clone(),
      upper = proto.upper.clone(),
      wrist = proto.wrist.clone()
    wrist.scale.x = wrist.scale.z = 1.095
    rig.add(thigh)
    thigh.add(boot)
    boot.add(foot)
    foot.position.y = -400
    const heel = new T.Object3D(),
      toe = new T.Object3D()
    heel.position.set(0, -148, -31)
    toe.position.set(0, -145, 157)
    foot.add(heel, toe)
    body.add(upper, wrist)
    thigh.position.x = s * 117
    boot.position.set(0, -460, 0)
    upper.position.set(s * 247, 478, 0)
    const shade = low ? null : (contact ??= soleContact()).clone()
    if (shade) root.add(shade)
    return {
      s,
      thigh,
      boot,
      foot,
      heel,
      toe,
      upper,
      wrist,
      shade,
      grip: new V(50 * s, -75, s === 1 ? 148 : -158),
    }
  })
  const up = new V(0, 1, 0),
    normal = new V(),
    floorRotation = new T.Quaternion()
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
    terrain?: (x: number, z: number) => number,
    id = gold ? 1 : 0,
  ) {
    const step = time * (gold ? 6.87 : 8.52) + 0.84 * id,
      fall = T.MathUtils.smoothstep(death, 0.11, 0.95),
      sag = Math.sin(death * PI)
    if (recoil > 0.01) lastShot = time
    const aim = Math.max(
      T.MathUtils.smoothstep(charge, 0, 0.78),
      1 - T.MathUtils.smoothstep(time - lastShot, 0.08, 0.39),
    )
    const weight = Math.sin(1.8 + 2.28 * id + 0.72 * time)
    // The lead guard takes a low wide stance when firing. Command stays
    // upright, with the carbine across the hip and a trailing rear leg.
    const stance = id % 5
    const lead = stance === 0 && !gold
    const flank = !gold && stance === 2
    const crouch = !gold && stance === 3
    const sentry = !gold && stance === 4
    const turn = terrain ? (crouch ? 0.63 : sentry ? -0.39 : lead ? 0.39 : flank ? -0.43 : -0.28) : 0
    const brace = gold
      ? 0.016
      : crouch
        ? 0.245 + 0.032 * weight
        : sentry
          ? 0.025 + 0.058 * aim
          : lead
            ? 0.096 + 0.069 * aim + 0.025 * weight
            : flank
              ? 0.124 + 0.034 * weight
              : 0.048 + 0.058 * (1 + weight) + 0.085 * aim
    const bounce = walk * Math.abs(Math.sin(step))
    const shift =
      -Math.cos(step) * 55 * walk +
      (1 - walk * 0.74) * (crouch ? -87 : sentry ? 79 : lead ? 71 : flank ? -74 : weight * 61)
    rig.position.y = (1 - fall) * (-0.082 * bounce - 0.25 * sag - brace) + 0.19 * fall
    rig.rotation.set(-fall * 1.57, 0, 0.085 * hit + 0.23 * sag)
    rig.position.z = 0.53 * fall
    body.position.set(shift + weight * 15, 1080, crouch ? -62 : lead ? 54 : flank ? -33 : 0)
    body.rotation.set(
      0.066 * walk - 0.16 * hit + 0.32 * sag + brace * 1.25,
      0.14 * walk * Math.sin(step) + weight * 0.217 + turn * (1 - aim * 0.78),
      0.063 * walk * Math.cos(step) - shift * 0.00112 - weight * 0.05 + (flank ? 0.067 : 0),
    )
    head.rotation.set(
      -0.055 * walk + 0.07 * charge + 0.3 * death - brace,
      -body.rotation.y + 0.054 * Math.sin(time * 1.7),
      -0.13 * hit + turn * 0.134,
    )
    const x = 70 * Math.sin(time * 3.8)
    scanner.position.set(x, 3, 158 - 13 * (x / 86) ** 2)
    scanner.rotation.y = x / 220
    eye.position.copy(scanner.position)
    eye.position.z += 4
    eye.visible = scanner.visible = death < 0.35
    flash.visible = charge + recoil > 0.01
    flash.scale.setScalar(26 + 213 * charge + 451 * recoil)
    if (shieldShell) {
      shieldShell.visible = shield > 0 && death === 0
      shieldShell.material.uniforms.clock.value = time
      shieldShell.material.uniforms.intensity.value = 0.62 + 0.31 * shield + hit * 2.1
    }
    const port = crouch ? 0.043 : sentry ? -0.827 : lead ? -0.49 : gold ? 0.14 : -0.13 - 0.25 * weight
    weapon.rotation.set(
      port * (1 - aim) - 0.075 * recoil + 0.62 * death - brace,
      (1.12 + 0.16 * weight + (gold ? 0.24 : sentry ? 0.25 : 0) - (crouch ? 1.36 : flank ? 0.28 : 0)) *
        (1 - aim) +
        0.045 -
        aim * body.rotation.y,
      0.145 * weight,
      'YXZ',
    )
    weapon.position.set(
      -43 - 124 * aim,
      190 +
        150 * aim +
        (1 - aim) * (weight * 63 + (crouch ? 139 : sentry ? 19 : flank ? -48 : 0)) +
        12 * Math.sin(time * 3.2) -
        102 * death,
      370 - 109 * recoil,
    )
    weapon.updateMatrix()
    const cos = Math.cos(root.rotation.y),
      sin = Math.sin(root.rotation.y)
    for (const { s, thigh, boot, foot, upper, wrist, shade, grip } of sides) {
      // Solve a two-link leg to the ankle. Keep the loaded sole level
      // and lift the trailing toe through the recovery part of each stride.
      // Extend double support when the actor slows down to fire.
      const swing = T.MathUtils.smoothstep(Math.cos(step) * s, 0.56, 1) * walk
      const reach =
        s *
        (walk * 335 * Math.sin(step) +
          (1 - walk * 0.8) * (crouch ? -247 : sentry ? -173 : gold ? 147 : lead ? 224 : 104 + weight * 67))
      const lateral =
        s * ((crouch ? 168 : sentry ? 51 : lead ? 137 : flank ? 116 : 89) + weight * 33 - 32 * walk) - shift
      thigh.position.x = s * 117 + shift
      thigh.position.z = body.position.z
      const xLocal = (thigh.position.x + lateral) * 0.001,
        zLocal = (reach + thigh.position.z) * 0.001
      const xWorld = root.position.x + cos * xLocal + sin * zLocal,
        zWorld = root.position.z + cos * zLocal - sin * xLocal
      const rise = terrain ? terrain(xWorld, zWorld) - root.position.y : 0
      const height = 855 - 82 * bounce - 86 * swing - 210 * sag - (brace + rise) * 1000
      // When the ground falls away by more than an extended leg can reach,
      // lower the hip over that foot without stretching the greave.
      const slack = Math.min(0, Math.sqrt(860 ** 2 - reach ** 2 - lateral ** 2) - height)
      const vertical = height + slack

      const d = T.MathUtils.clamp(Math.hypot(vertical, reach, lateral), 200, 860)
      const hipBend = Math.acos((d * d + 460 * 460 - 400 * 400) / (2 * 460 * d))
      const kneeBend = Math.acos((d * d - 460 * 460 - 400 * 400) / (2 * 460 * 400))
      thigh.position.y = 1000 + slack
      thigh.rotation.set(
        -Math.atan2(reach, Math.hypot(vertical, lateral)) - hipBend,
        0,
        Math.atan2(lateral, vertical),
        'ZXY',
      )
      boot.rotation.x = kneeBend
      foot.quaternion.copy(thigh.quaternion).multiply(boot.quaternion).invert()
      if (terrain) {
        normal.set(
          terrain(xWorld - 0.15, zWorld) - terrain(xWorld + 0.15, zWorld),
          0.3,
          terrain(xWorld, zWorld - 0.15) - terrain(xWorld, zWorld + 0.15),
        )
        normal.normalize().applyAxisAngle(up, -root.rotation.y)
        foot.quaternion.multiply(floorRotation.setFromUnitVectors(up, normal))
        if (shade) shade.quaternion.copy(floorRotation)
      }
      foot.rotateY(s * 0.124)
      foot.rotateX(0.2 * swing - 0.43 * fall)
      if (shade) {
        if (!terrain) shade.quaternion.identity()
        shade.position.set(xLocal, 0.014 + rise, zLocal)
        shade.translateZ(0.06)
        shade.rotateY(s * 0.124)
        shade.scale.setScalar((1 - swing * 0.28) * (1 - fall))
        shade.visible = death < 0.7
      }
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
      upper.scale.y = upper.position.distanceTo(wrist.position) / 315
      wrist.scale.y = wrist.position.distanceTo(target) / 303
    }
  }
  animate(0, 0, 0, 0, 0, 0, 0)
  return { root, muzzle, animate, body, head, weapon, sides }
}
