import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import { costume as size } from './costume'
import { wear } from './finishes'
export { chromeEnvironment } from './finishes'

type Finish = [number, number, number] // color, metalness, roughness
const suit: Finish = [0x282931, 0.18, 0.235],
  rubber: Finish = [0x07070a, 0.32, 0.52],
  gun: Finish = [0x454951, 0.57, 0.32],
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
      [17, 140, 150],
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
    [5, 125, 161, 44, 17],
    [8, 124, 177, 49, 17],
    [10, 124, 183, 51, 18],
    [18, 124, 182, 53, 16],
    [33, 124, 171, 48, 14],
    [39, 123, 160, 44, 13],
  ])
  // Swept sagittal crest with rolled rim, drawn as front-to-back arc sections.
  const arc = [
    [176, 28],
    [171, 65],
    [147, 135],
    [118, 186],
    [88, 213],
    [28, 212],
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
      return new V(x * (0.84 + y / 840), y * s, z * s)
    },
    9,
  )
  p.loft(
    chrome,
    [
      [-173, 132, 147, 8],
      [-165, 139, 153, 8],
      [-65, 113, 139, 4],
      [-53, 142, 152],
      [-47, 145, 155],
      [-22, 142, 154],
      [-18, 139, 151],
    ],
    0.69,
    32,
  )
  // Faceted cheeks leave a trapezoidal cutout around the breathing grille.
  for (const s of [-1, 1]) {
    const edges: Row[] = [
      [-170, 83, 182, 136, 120],
      [-163, 76, 193, 139, 123],
      [-134, 67, 194, 132, 128],
      [-97, 53, 193, 123, 135],
      [-65, 38, 187, 111, 131],
      [-46, 31, 184, 108, 134],
      [-22, 24, 166, 111, 127],
      [-18, 24, 158, 110, 124],
    ]
    p.grid(
      edges,
      chrome,
      ([y, x, z, x2 = 0, z2 = 0], t) => {
        const [u, d] = [
          [0, -15],
          [0.08, 0],
          [0.23, 7],
          [0.48, 12],
          [0.71, 10],
          [0.87, 4],
          [1, -10],
          [1, -32],
        ][Math.round((s === 1 ? t : 1 - t) * 7)]
        return new V(s * T.MathUtils.lerp(x, x2, u), y, T.MathUtils.lerp(z, z2, u) + d)
      },
      7,
    )
  }
  // The solid nose beneath the black visor overhangs the top slat.
  p.sheet(chrome, [
    [-68, 41, 182, 8],
    [-64, 45, 190, 10],
    [-56, 51, 191, 13],
    [-37, 55, 183, 14],
    [-24, 56, 175, 14],
    [-17, 56, 162, 6],
  ])
  p.sheet(slot, [
    [-170, 83, 175, 21],
    [-65, 40, 169, 8],
  ])
  for (let i = 0; i < 8; i++) {
    const y = -164 + i * 12,
      w = 76 - 5.6 * i,
      z = 183 - i * 1.05 + Math.sin(i * 0.46) * 4
    p.sheet(gold ? suit : [0xa3a7ab, 0.72, 0.3], [
      [y, w, z - 6, 20],
      [y + 2, w, z, 20],
      [y + 9, w - 4, z - 1, 20],
      [y + 10, w - 4, z - 5, 20],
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
    [-29, 29, 177, 3],
    [-18, 36, 167, 3],
    [-15, 37, 158, 4],
  ])
  return p.mesh()
}

function trunk(m: Finish, gold: boolean, low: boolean) {
  const p = new Part(low)
  p.loft(
    suit,
    [
      [-145, 48, 86],
      [-113, 152, 126, 0, -19],
      [-66, 205, 135],
      [-37, 210, 140],
      [128, 189, 118],
      [300, 224, 147],
      [421, 195, 151],
      [546, 205, 137],
      [632, 111, 100],
    ],
    0.95,
  )
  for (let i = 0; i < 22; i++)
    p.band(suit, -76 + i * 14, 215 - 10 * Math.sin(i * 0.21), 13, 158 - 8 * Math.sin(i * 0.21))
  p.band(rubber, 79, 217, 108, 165)
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7,
      x = Math.sin(a),
      z = Math.cos(a)
    p.box(m, x * 217, 80, z * 164, 84, 111, 23, 6, a)
    p.box(gun, x * 228, 80, z * 175, 71, 96, 7, 3, a)
    // The flat buckle is set in a narrow rolled-edge frame. Keep that
    // edge on the fast path where the box loses its rounded bevel.
    p.box(m, x * 231, 80, z * 178, 62, 87, 9, 4, a)
    if (low) for (const dy of [-45, 45]) p.box([m[0], 0.7, 0.23], x * 233, 80 + dy, z * 180, 64, 5, 7, 0, a)
  }
  // The ribbed waist and leather yoke fill the belt right out to the
  // side buckles. Preserve the shoulder and collar dimensions separately.
  for (const piece of p.pieces) piece.scale(1.055, 1, 1.04)
  const breastplate = p.pieces.length
  p.loft(
    m,
    [
      // Rolled return under the two lower lobes with an inset waist.
      [204, 164, 130, 9],
      [207, 193, 155, 10],
      [216, 218, 170, 11],
      [235, 236, 184, 12],
      [263, 245, 192, 13],
      [287, 247, 194, 12],
      [315, 244, 190, 11],
      [337, 238, 184, 10],
      [354, 225, 176, 9],
      [371, 206, 162, 9],
    ],
    0.85,
  )
  p.loft(
    m,
    [
      [349, 207, 173, 12],
      [356, 225, 193, 15],
      [364, 232, 200, 17],
      [377, 234, 204, 17],
      [402, 230, 202, 16],
      [432, 221, 194, 13],
      [459, 208, 181, 11],
      [481, 190, 166, 9],
      [498, 171, 150, 7],
      [511, 150, 134, 6],
      [519, 126, 118],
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
  for (const plate of p.pieces.slice(breastplate))
    plate.scale(size.chest / 496, 1.075, 0.94).translate(0, 2, 0)
  const collar = p.pieces.length
  p.band(rubber, 562, 105, 146, 103)
  for (let i = 0; i < 5; i++) p.band(suit, 538 + i * 16, 115, 14, 111)
  p.loft(
    m,
    [
      [486, 123, 138],
      [512, 144, 162],
      [551, 198, 178, -10, -31],
      // The top falls by forty millimetres at the rear, holding
      // the forward lip and keeping the scanner clear in profile.
      [590, 224, 198, -13, -62],
      [643, 248, 218, -21, -90],
      [654, 246, 216, -21, -91],
      [650, 229, 199, -21, -89],
      [545, 119, 118, -8, -33],
    ],
    0.61,
    16,
  )
  p.sheet(m, [
    [460, 106, 197, 3],
    [464, 108, 210, 3],
    [470, 108, 211, 3],
    [528, 89, 205, 3],
    [538, 89, 204, 3],
    [544, 85, 180, 3],
  ])
  p.sheet(gold ? suit : [0x89909a, 0.82, 0.26], [
    [471, 94, 213, 4],
    [527, 76, 208, 4],
  ])
  for (const piece of p.pieces.slice(collar)) piece.scale(size.collar / 496, 1, 0.91).translate(0, 108, 0)
  if (gold)
    p.grid(
      [
        [-460, 265, -279, -93],
        [-456, 270, -281, -95],
        [84, 211, -201, -70],
        [538, 218, -180, -83],
      ],
      [0x342c26, 0.35, 0.58],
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
  const pauldron = upper.pieces.length
  upper.loft(m, [
    [-86, 101, 108],
    [-84, 125, 139],
    [-76, 129, 141],
    [-69, 125, 136],
    [-45, 121, 134],
    [-8, 116, 123],
    [24, 97, 106],
    [46, 75, 82],
    [62, 36, 43],
    [69, 1, 1],
  ])
  // Rounded cap sits high over the sleeve, overlapping the arm band.
  upper.pieces[pauldron].scale(1, 0.76, 1).translate(0, 10, 0)
  wrist.loft(suit, [
    [-311, 57, 54],
    [-219, 62, 64],
    [-36, 70, 73],
    [0, 66, 64],
  ])
  for (let i = 0; i < 6; i += low ? 2 : 1) wrist.band(rubber, -24 - i * 14, 73, low ? 20 : 13, 74)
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
  const blackPlate: Finish = [0x343640, 0.24, 0.18]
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
    for (let j = 0; j < 3; j++) upper.band(suit, -251 - j * 16, 84 - j * 2, 16, 82 - j)
  }
  // Soft black folds run into the knee guard. Catch narrow, uneven
  // highlights across the front of the joint rather than exposing hinges.
  boot.oval(suit, 0, 7, 0, 90, 96, 99)
  boot.loft(
    suit,
    [
      [12, 82, 83, 0, 4],
      [29, 90, 88, 4, 2],
      [46, 93, 91, 2, -9],
      [58, 87, 81, 0, -13],
      [73, 83, 78, 0, -14],
    ],
    0.95,
    15,
  )
  boot.loft(suit, [
    [-435, 58, 66],
    [-390, 60, 65],
    [-352, 61, 67, 0, 2],
    [-328, 65, 71, -1, -4],
    [-300, 73, 78, -2, -7],
    [-218, 84, 89, -9],
    [-137, 89, 96, -13],
    [-72, 82, 83],
    [-18, 75, 77],
  ])
  // The knee cup sits under a dark, bound hem.
  boot.sheet(suit, [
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
  // Preserve a soft bend where the top of the guard meets the thigh.
  for (const part of boot.pieces.slice(-2)) part.scale(0.94, 0.84, 0.91).translate(0, -8, 0)
  // The lower plates pick up the low-angle bounce from dusty ground.
  const greave: Finish = [m[0] === 0xd6a965 ? 0xe4be79 : 0xe1e6ed, 0.91, 0.165]
  // Thin rolled flanges run down either side of the convex greave.
  const shin = boot.pieces.length
  boot.loft(
    greave,
    [
      [-248, 69, 80, -3, -24],
      [-245, 79, 92, -4, -23],
      [-238, 81, 97, -5, -22],
      [-218, 83, 98, -6, -21],
      [-196, 93, 104, -8, -19],
      [-121, 101, 111, -8, -6],
      [-92, 101, 111, -8, -9],
      [-83, 98, 107, -8, -10],
      [-80, 82, 83, -4, -10],
    ],
    0.81,
  )
  boot.sheet(greave, [
    [-272, 8, 95, 1],
    [-262, 37, 99, 7, 8],
    [-237, 53, 103, 13, 13],
    [-160, 68, 114, 21, 4],
    [-109, 69, 114, 20, 7],
    [-96, 58, 106, 13, 5],
  ])
  for (const piece of boot.pieces.slice(shin)) piece.scale(1, 1.18, 1).translate(0, 26, 0)
  if (!low) {
    for (const s of [-1, 1]) {
      for (const [y, x, z] of [
        [-118, 56, 100],
        [-242, 40, 99],
      ])
        boot.oval(steel, s * x, y, z, 4.5, 4.5, 4.5)
    }
    // One asymmetric fold across the vamp. The tapered black shaft
    // runs up into the shin plate without a stack of separate rings.
    boot.sheet(suit, [
      [-371, 42, 59, 28, 10],
      [-363, 47, 71, 35, 7],
      [-358, 53, 74, 41, 4],
      [-348, 48, 62, 28, 2],
    ])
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
      [22, 63, 71, 0, -9],
      [44, 60, 66, 0, -8],
      [66, 54, 58, 0],
    ],
    0.72,
  )
  foot.loft(
    rubber,
    [
      [-150, 1, 1, 58],
      [-150, 82, 155, 58],
      [-141, 87, 162, 60, 3],
      [-119, 88, 162, 60, 5],
      [-110, 86, 159, 60, 6],
      [-107, 80, 153, 60, 6],
    ],
    0.62,
  )
  foot.loft(
    [greave[0], 0.875, 0.14],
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
  foot.band([0x41434a, 0.25, 0.48], -114, 88, 9, 161, 60)
  if (!low) {
    for (let j = 0; j < 8; j++) foot.box(rubber, 0, -145, -72 + j * 36, 156, 11, 22, 4)
    for (const s of [-1, 1]) foot.box(piping, s * 74, -9, 23, 6, 23, 34, 2)
  }
  // Scale the forms before parenting. A scale on the articulated pivot
  // would shear the ankle or change the child segment's reach.
  for (const piece of thigh.pieces) piece.scale(0.95, size.thigh / 460, 0.97)
  for (const piece of boot.pieces) piece.scale(0.85, size.shin / 400, 0.91)
  return {
    upper: upper.mesh(),
    wrist: wrist.mesh(),
    thigh: thigh.mesh(),
    boot: boot.mesh(),
    foot: foot.mesh(),
  }
}

function blaster(low: boolean) {
  const p = new Part(low)
  p.box(rubber, 0, 0, 0, 76, 94, 820, 9)
  p.box(gun, 0, 6, -336, 80, 98, 122, 5)
  p.box(suit, 0, 8, -403, 84, 124, 26, 4)
  p.box(gun, 0, 31, -92, 95, 109, 237, 11)
  p.box(gun, 0, -93, -145, 52, 139, 55, 7)
  p.box(steel, 0, -160, -145, 62, 9, 62, 4)
  p.box(steel, 0, -62, -86, 15, 35, 9, 4)
  p.box(gun, 0, -85, -94, 23, 8, 68, 3)
  p.box(gun, 0, -65, -63, 19, 48, 7, 3)
  p.box(gun, 0, -92, 161, 58, 138, 58, 7)
  p.box(steel, 0, -157, 161, 61, 9, 64, 4)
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
  return p.mesh()
}

// Gloves have their own pivots so the rifle can fall away from the hands.
// Offsets are relative to the two handles, rotated with the receiver.
function glove(s: number, low: boolean) {
  const p = new Part(low)
  const leather: Finish = [0x504f57, 0.16, 0.26]
  const piping: Finish = [0x878288, 0.28, 0.33]
  p.oval(suit, -s * 2, 1, 0, 36, 61, 53)
  p.oval(leather, s * 16, 5, -11, 22, 46, 47)
  // Bent fingers follow the handle around its front edge. Keep a rounded
  // section even at distance, with a separate welt on the first knuckle.
  function finger(path: number[][], radius: number, tint: Finish) {
    const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new V(s * x, y, z)))
    p.add(new T.TubeGeometry(line, low ? 5 : 9, radius, low ? 5 : 8), tint)
  }
  for (let j = 0; j < 4; j++) {
    const trigger = s < 0 && j === 0
    const z = (trigger ? 72 : 58) - j * 3,
      y = 37 - j * 24
    finger(
      [
        [20, y - 5, -12],
        [19, y - 4, z - 29],
        [10, y - 2, z - 10],
        [-13, y + 1, z],
        [-44, y + 4, z + 3],
        [-69, y + 5, z - 1],
        [-85, y + 4, z - 12],
        [-88, y, trigger ? 48 : 11],
        [-81, y - 1, trigger ? 40 : -7],
      ],
      j === 3 ? 10 : 11.4,
      leather,
    )
    finger(
      [
        [16, y + 7, z - 13],
        [7, y + 8, z + 1],
        [-3, y + 8, z + 5],
      ],
      1.65,
      piping,
    )
  }
  if (s > 0) {
    // Left thumb rides over the ridged forward housing.
    finger(
      [
        [5, 24, -24],
        [14, 69, -28],
        [11, 112, -21],
        [8, 147, -6],
        [-7, 164, 9],
        [-37, 168, 24],
        [-62, 166, 38],
        [-82, 160, 44],
      ],
      16,
      leather,
    )
    p.oval(leather, -82, 160, 44, 17, 16, 19)
    finger(
      [
        [-16, 179, 16],
        [-42, 183, 28],
        [-64, 181, 40],
      ],
      1.9,
      piping,
    )
  } else {
    finger(
      [
        [10, 19, -26],
        [-8, 47, -48],
        [-31, 56, -47],
        [-67, 53, -37],
        [-93, 55, -24],
        [-104, 74, 6],
      ],
      15,
      leather,
    )
    p.oval(leather, 104, 74, 6, 15, 16, 18)
  }
  return p.mesh()
}

const prototypes = new Map<number, ReturnType<typeof assemble>>()
function assemble(gold: boolean, low: boolean) {
  const m: Finish = [gold ? 0xd6a965 : 0xbfc4cc, 0.993, 0.133]
  return {
    body: trunk(m, gold, low),
    helmet: helmet(m, gold, low),
    weapon: blaster(low),
    gloves: [glove(-1, low), glove(1, low)],
    ...limbs(m, low),
  }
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
// cast shadow belongs to the scene. Share both layers across LODs.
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
    new T.PlaneGeometry(0.39, 0.63).rotateX(-Math.PI / 2),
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
  // 213 x 1.006 to -164 in the unscaled crest and grille lofts.
  const helmetY = size.helmet / (213 * 1.006 + 164)
  head.position.set(0, size.height - size.body - 213 * 1.006 * helmetY, 36)
  head.scale.set(size.width / 302, helmetY, 0.95)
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
  scanner.scale.set(21, 2.3, 3.6)
  head.add(scanner)
  // Keep at least a few pixels of scanner glow as the patrol recedes.
  const eye = new T.Sprite(glow)
  head.add(eye)
  eye.scale.set(155, 72, 1)
  const view = new V()
  eye.onBeforeRender = (_, __, camera) => {
    const d = view.setFromMatrixPosition(eye.matrixWorld).distanceTo(camera.position)
    const scale = T.MathUtils.clamp((d - 3) * 0.22, 0.0, 2.6)
    eye.scale.set(49 + 44 * scale, 11 + 20 * scale, 1)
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
      wrist = proto.wrist.clone(),
      hand = proto.gloves[s > 0 ? 1 : 0].clone()
    wrist.scale.x = wrist.scale.z = 0.89
    upper.scale.x = upper.scale.z = 0.71
    foot.scale.set(0.85, 1, 0.96)
    rig.add(thigh)
    thigh.add(boot)
    boot.add(foot)
    foot.position.y = -size.shin
    const heel = new T.Object3D(),
      toe = new T.Object3D()
    heel.position.set(0, -148, -31)
    toe.position.set(0, -145, 157)
    foot.add(heel, toe)
    body.add(upper, wrist, hand)
    boot.position.set(0, -size.thigh, 0)
    upper.position.set(s * (size.shoulder / 2 - 129 * upper.scale.x), 620, 0)
    const shade = (contact ??= soleContact()).clone()
    root.add(shade)
    return {
      s,
      thigh,
      boot,
      foot,
      heel,
      toe,
      upper,
      wrist,
      hand,
      shade,
      grip: new V(49 * s, -94, s === 1 ? 147 : -159),
      planted: new V(),
      locked: false,
    }
  })
  // The moving sun projection alone leaves a gap below a body at rest.
  const backShade = (contact ??= soleContact()).clone()
  backShade.visible = false
  root.add(backShade)
  const up = new V(0, 1, 0),
    normal = new V(),
    floorRotation = new T.Quaternion()
  const down = new V(0, -1, 0),
    target = new V(),
    axis = new V(),
    bend = new V()
  const previous = new V(),
    travel = new V(),
    direction = new V(0, 0, 1)
  const releaseQ = new T.Quaternion(),
    localQ = new T.Quaternion(),
    rotation = new T.Euler()
  const rest = new V(),
    shoulder = new V()
  let lastShot = -Infinity,
    lastFrame = -Infinity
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
    // Command has a slower cadence and leads with the opposite boot.
    const step = time * (gold ? 6.87 : 8.52) + 0.84 * id + (gold ? PI : 0),
      fall = T.MathUtils.smoothstep(death, 0.11, 0.95),
      sag = Math.sin(death * PI)
    if (recoil > 0.01) lastShot = time
    const aim = Math.max(
      T.MathUtils.smoothstep(charge, 0, 0.78),
      1 - T.MathUtils.smoothstep(time - lastShot, 0.08, 0.39),
    )
    const weight = Math.sin(1.8 + 2.28 * id + 0.72 * time) * (1 - fall)
    // The lead guard takes a low wide stance when firing. Command stays
    // upright, with the carbine across the hip and a trailing rear leg.
    const stance = id % 5
    const lead = stance === 0 && !gold
    const flank = !gold && stance === 2
    const crouch = !gold && stance === 3
    const sentry = !gold && stance === 4
    const turn = crouch ? 0.48 : sentry ? -0.18 : lead ? 0.33 : flank ? -0.37 : -0.2
    const brace = gold
      ? 0.024 + 0.024 * aim
      : crouch
        ? 0.171 + 0.021 * weight
        : sentry
          ? 0.023 + 0.043 * aim
          : lead
            ? 0.066 + 0.059 * aim + 0.012 * weight
            : flank
              ? 0.074 + 0.014 * weight
              : 0.03 + 0.025 * (1 + weight) + 0.057 * aim
    const bounce = walk * Math.abs(Math.sin(step))
    const plantedShift = crouch ? -65 : sentry ? 31 : lead ? 54 : flank ? 44 : weight * 39
    const shift =
      (1 - fall) *
      (-Math.cos(step) * 40 * walk + (1 - walk * 0.74) * (plantedShift + (crouch ? -33 : 34) * aim))
    const drop = 0.046 * bounce + 0.19 * sag + brace
    const cos = Math.cos(root.rotation.y),
      sin = Math.sin(root.rotation.y)
    rig.position.y = (1 - fall) * -drop + 0.173 * fall
    rig.rotation.set((-fall * PI) / 2, 0, 0)
    rig.position.z = 0.53 * fall
    if (terrain && fall > 0) {
      // The pivot is at the boot tread. Sample the landing plane across
      // both the heel and upper back so the body settles on an incline.
      const near = terrain(root.position.x + sin * 0.53, root.position.z + cos * 0.53)
      const far = terrain(root.position.x - sin * 1.31, root.position.z - cos * 1.31)
      rig.position.y += fall * (near - root.position.y)
      rig.rotation.x -= fall * Math.atan2(near - far, 1.84)
    }
    const lean = (crouch ? -42 : lead ? 24 : flank ? 26 : 0) + 24 * aim
    body.position.set(shift + weight * 8, size.body, lean * (1 - fall))
    body.rotation.set(
      ((gold ? 0.112 : 0.065) * walk - 0.16 * hit + 0.32 * sag + brace + 0.098 * aim) * (1 - fall),
      ((gold ? 0.23 : 0.154) * walk * Math.sin(step) + weight * 0.12 + turn * (1 - aim * 0.55)) * (1 - fall) +
        0.32 * fall,
      (0.085 * hit + 0.23 * sag + 0.065 * walk * Math.cos(step) - shift * 0.00048 - weight * 0.023) *
        (1 - fall) -
        0.15 * fall,
    )
    head.rotation.set(
      -(gold ? 0.079 : 0.05) * walk - 0.095 * aim + 0.14 * death - brace * 0.78,
      -body.rotation.y + 0.039 * Math.sin(time * 1.7) + 0.85 * fall,
      -0.13 * hit - body.rotation.z * 0.61,
    )
    const x = 70 * Math.sin(time * 3.8)
    scanner.position.set(x, -2, 158 - 13 * (x / 86) ** 2)
    scanner.rotation.y = x / 220
    eye.position.copy(scanner.position)
    eye.position.z += 4
    eye.visible = scanner.visible = death < 0.35
    flash.visible = death === 0 && charge + recoil > 0.01
    flash.scale.setScalar(26 + 213 * charge + 451 * recoil)
    if (shieldShell) {
      shieldShell.visible = shield > 0 && death === 0
      shieldShell.material.uniforms.clock.value = time
      shieldShell.material.uniforms.intensity.value = 0.62 + 0.31 * shield + hit * 2.1
    }
    const port = crouch
      ? 0.043
      : sentry
        ? -0.47
        : lead
          ? -0.36
          : gold
            ? 0.285 + 0.16 * walk
            : -0.13 - 0.21 * weight
    // Tuck the stock farther across the chest on the march. Arms
    // counter the shoulder swing, keeping the bayonet clear of the knee.
    const carry = gold ? 0.14 + walk * (0.22 - 0.18 * Math.sin(step)) : sentry ? 0.28 : 0
    weapon.rotation.set(
      port * (1 - aim) - 0.075 * recoil + 0.29 * death - brace - 0.098 * aim,
      (1.05 + 0.12 * weight + carry - (crouch ? 0.69 : flank ? 0.23 : 0)) * (1 - aim) +
        0.045 -
        aim * body.rotation.y,
      0.145 * weight,
      'YXZ',
    )
    weapon.position.set(
      -28 - 133 * aim,
      282 +
        236 * aim +
        (1 - aim) * (weight * 28 + (crouch ? 119 : sentry ? 13 : flank ? -28 : 0)) +
        12 * Math.sin(time * 3.2) -
        102 * death,
      362 - 80 * recoil + 31 * aim,
    )
    weapon.updateMatrix()
    // Release at the start of the fall. Bring the rifle down beside the
    // performer, parallel to the local ground plane, independent of hip roll.
    const release = T.MathUtils.smoothstep(death, 0.19, 0.64)
    if (release > 0) {
      const floor = (x: number, z: number) =>
        terrain
          ? terrain(root.position.x + cos * x + sin * z, root.position.z + cos * z - sin * x) -
            root.position.y
          : 0
      const x = -0.79,
        z = -0.42
      normal
        .set(floor(x - 0.35, z) - floor(x + 0.35, z), 0.7, floor(x, z - 0.35) - floor(x, z + 0.35))
        .normalize()
      rest.set(x, floor(x, z) + 0.05, z)
      // Invert body-to-root analytically in millimetres.
      localQ.copy(rig.quaternion).invert()
      rest.sub(rig.position).applyQuaternion(localQ).multiplyScalar(1000).sub(body.position)
      localQ.premultiply(releaseQ.copy(body.quaternion).invert())
      rest.applyQuaternion(releaseQ)
      weapon.position.lerp(rest, release)
      releaseQ.setFromUnitVectors(up, normal).premultiply(localQ)
      localQ.setFromEuler(rotation.set(0, -0.28, PI / 2, 'YXZ'))
      weapon.quaternion.slerp(releaseQ.multiply(localQ), release)
    }
    const continuous = time >= lastFrame && time - lastFrame < 0.25
    travel.subVectors(root.position, previous).setY(0)
    if (continuous && travel.lengthSq() > 1e-7)
      direction.lerp(travel.normalize().applyAxisAngle(up, -root.rotation.y), 0.47).normalize()
    previous.copy(root.position)
    lastFrame = time
    for (const leg of sides) {
      const { s, thigh, boot, foot, upper, wrist, hand, shade, grip } = leg
      // During double support, keep the tread stationary in world space
      // even when the actor changes heading. Release it on the backswing.
      const swing = T.MathUtils.smoothstep(Math.cos(step) * s, 0, 1) * walk
      const stride = s * walk * 295 * Math.sin(step)
      thigh.position.x = s * 100 + shift
      thigh.position.z = body.position.z
      const spread = crouch ? 128 : sentry ? 49 : lead ? 94 : flank ? 86 : 64
      const fore = crouch ? -184 : sentry ? -98 : gold ? 123 : lead ? 157 : flank ? 146 : 124
      let xLocal = (s * Math.max(80, 93 + spread - walk * 20 + s * direction.x * stride * 0.48)) / 1000
      let zLocal = ((s * fore + 37 * aim) * (1 - walk) + stride * direction.z + thigh.position.z) / 1000
      // Relax both heels onto the ground as the hips settle. One knee
      // remains flexed, the other leg extends and rolls outward.
      xLocal = T.MathUtils.lerp(xLocal, s < 0 ? -0.23 : 0.305, fall)
      zLocal = T.MathUtils.lerp(zLocal, -0.081, fall)
      const load = swing < 0.001 && death === 0
      if (leg.locked && load && continuous) {
        const dx = leg.planted.x - root.position.x,
          dz = leg.planted.z - root.position.z
        const px = cos * dx - sin * dz,
          pz = cos * dz + sin * dx
        if (px * s > 0.075 && Math.abs(px) < 0.34 && Math.hypot(px - xLocal, pz - zLocal) < 0.18) {
          xLocal = px
          zLocal = pz
        }
      }
      // Push from the ball of the trailing foot. Roll onto the toe
      // and keep its contact point on the sampled triangle until the
      // heel clears. Then the ankle travels over the supporting foot.
      const toeAngle =
        s * (0.13 + 0.66 * fall + (zLocal * 1000 < thigh.position.z ? 0.26 : 0.04) * aim * (1 - fall))
      const press =
        T.MathUtils.smoothstep(swing, 0, 0.38) * (1 - T.MathUtils.smoothstep(stride, -222, -61)) * (1 - fall)
      const roll = 0.39 * press
      const toeOffset = 213 * foot.scale.z * press
      const pivotX = xLocal + (Math.sin(toeAngle) * toeOffset) / 1000
      const pivotZ = zLocal + (Math.cos(toeAngle) * toeOffset) / 1000
      const xWorld = root.position.x + cos * pivotX + sin * pivotZ,
        zWorld = root.position.z + cos * pivotZ - sin * pivotX
      leg.locked = load
      leg.planted.set(xWorld, 0, zWorld)
      const rise = terrain ? (terrain(xWorld, zWorld) - root.position.y) * (1 - fall) : 0
      normal.copy(up)
      if (terrain && fall < 1) {
        normal.set(
          terrain(xWorld - 0.15, zWorld) - terrain(xWorld + 0.15, zWorld),
          0.3,
          terrain(xWorld, zWorld - 0.15) - terrain(xWorld, zWorld + 0.15),
        )
        normal.normalize().applyAxisAngle(up, -root.rotation.y).lerp(up, fall).normalize()
      }
      // Offset from tread centre along the surface normal. A vertical
      // offset would bury the downhill edge and lift the heel on slopes.
      floorRotation.setFromUnitVectors(up, normal)
      const lift = swing * (1 - press)
      const pitch = roll + 0.12 * lift * (1 - fall)
      target
        .set(
          0,
          size.ankle * Math.cos(pitch) + toeOffset * Math.sin(pitch),
          size.ankle * Math.sin(pitch) - toeOffset * Math.cos(pitch),
        )
        .applyAxisAngle(up, toeAngle)
        .applyQuaternion(floorRotation)
      const dx = pivotX * 1000 + target.x - thigh.position.x
      const dz = pivotZ * 1000 + target.z - thigh.position.z
      // Solve in the plane above the toe, so the back knee opens with
      // the foot as the stance widens to take recoil.
      const turnKnee = toeAngle * (1 - fall)
      const lateral = dx * Math.cos(turnKnee) - dz * Math.sin(turnKnee)
      const reach = dz * Math.cos(turnKnee) + dx * Math.sin(turnKnee)
      const height = T.MathUtils.lerp(
        size.hip - 82 * lift - (drop + rise) * 1000 - target.y + 2,
        size.hip - size.ankle - (s < 0 ? 18 : 137),
        fall,
      )
      const a = size.thigh,
        b = size.shin
      const slack = Math.min(0, Math.sqrt(Math.max(0, (a + b) ** 2 - reach ** 2 - lateral ** 2)) - height)
      const vertical = height + slack
      const d = T.MathUtils.clamp(Math.hypot(vertical, reach, lateral), 200, a + b)
      const hipBend = Math.acos(T.MathUtils.clamp((d * d + a * a - b * b) / (2 * a * d), -1, 1))
      const kneeBend = Math.acos(T.MathUtils.clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1))
      thigh.position.y = size.hip + slack
      thigh.rotation.set(
        -Math.atan2(reach, Math.hypot(vertical, lateral)) - hipBend,
        0,
        Math.atan2(lateral, vertical),
        'ZXY',
      )
      thigh.quaternion.premultiply(localQ.setFromAxisAngle(up, turnKnee))
      boot.rotation.x = kneeBend
      foot.quaternion.copy(thigh.quaternion).multiply(boot.quaternion).invert()
      foot.quaternion.multiply(floorRotation)
      foot.rotateY(toeAngle)
      foot.rotateX(pitch - 0.17 * fall)
      shade.quaternion.copy(floorRotation)
      shade.position.set(pivotX, 0.008 + rise, pivotZ)
      shade.rotateY(toeAngle)
      shade.translateZ(0.06 - 0.125 * press)
      shade.scale.setScalar((1 - swing * 0.28) * (1 - fall))
      shade.visible = death < 0.7
      // Elbow on the circle of possible bends for this grip location.
      target.copy(grip).applyMatrix4(weapon.matrix)
      hand.quaternion.setFromRotationMatrix(weapon.matrix)
      if (release > 0) {
        shoulder.set(s * (s < 0 ? 479 : 402), s < 0 ? -8 : 93, s < 0 ? -209 : 39)
        target.lerp(shoulder, release)
        releaseQ.setFromEuler(rotation.set(-0.28, s * 0.81, -0.4 * s))
        hand.quaternion.slerp(releaseQ, release)
      }
      hand.position.copy(target)
      axis.subVectors(target, upper.position)
      const length = Math.max(1, axis.length())
      const r = (length ** 2 + 378 ** 2 - 338 ** 2) / (2 * length)
      axis.normalize()
      bend.set(s * (0.53 + release), -1 + release, -0.31 * (1 - release))
      bend.addScaledVector(axis, -bend.dot(axis)).setLength(Math.sqrt(Math.max(0, 378 ** 2 - r * r)))
      wrist.position.copy(upper.position).addScaledVector(axis, r).add(bend)
      upper.quaternion.setFromUnitVectors(down, bend.subVectors(wrist.position, upper.position).normalize())
      wrist.quaternion.setFromUnitVectors(down, bend.subVectors(target, wrist.position).normalize())
      upper.scale.y = upper.position.distanceTo(wrist.position) / 300
      wrist.scale.y = wrist.position.distanceTo(target) / 303
    }
    backShade.visible = false
    if (fall > 0.78 && terrain) {
      // The prone solver aligns the spine with the slope. Each heel still
      // needs its own contact on the triangle under that side of the body.
      root.updateMatrixWorld(true)
      const settle = T.MathUtils.smoothstep(fall, 0.78, 1)
      const x = root.position.x - 0.7 * sin
      const z = root.position.z - 0.7 * cos
      normal
        .set(terrain(x - 0.25, z) - terrain(x + 0.25, z), 0.5, terrain(x, z - 0.25) - terrain(x, z + 0.25))
        .normalize()
        .applyAxisAngle(up, -root.rotation.y)
      backShade.quaternion.setFromUnitVectors(up, normal)
      backShade.position.set(0, terrain(x, z) - root.position.y + 0.017, -0.7)
      backShade.scale.set(2.4 * settle, 1, 3.1 * settle)
      backShade.visible = true
      const rim = (x: number) => Math.sign(x) * Math.abs(x) ** 0.62
      for (const { foot, thigh, shade } of sides) {
        let gap = Infinity
        for (let j = 0; j <= 10; j++) {
          const a = PI * (0.5 + j / 10)
          target.set(87 * rim(Math.sin(a)), -141, 60 + 162 * rim(Math.cos(a))).applyMatrix4(foot.matrixWorld)
          const separation = target.y - terrain(target.x, target.z)
          if (separation < gap) {
            gap = separation
            rest.copy(target)
          }
        }
        // In the collapsed rig +Z points up the local slope normal.
        thigh.position.z -= (1000 * settle * (gap + 0.003)) / Math.max(0.65, -Math.sin(rig.rotation.x))
        shade.visible = true
        shade.position.copy(rest).sub(root.position).applyAxisAngle(up, -root.rotation.y)
        shade.position.y += 0.009 - gap
        normal
          .set(
            terrain(rest.x - 0.15, rest.z) - terrain(rest.x + 0.15, rest.z),
            0.3,
            terrain(rest.x, rest.z - 0.15) - terrain(rest.x, rest.z + 0.15),
          )
          .normalize()
          .applyAxisAngle(up, -root.rotation.y)
        shade.quaternion.setFromUnitVectors(up, normal)
        shade.scale.set(1.26 * settle, 1, 1.06 * settle)
      }
    }
  }
  animate(0, 0, 0, 0, 0, 0, 0)
  lastFrame = -Infinity
  return { root, muzzle, animate, body, head, weapon, sides }
}
