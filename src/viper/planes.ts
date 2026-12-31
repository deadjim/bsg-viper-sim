import { skids } from './layout'
import * as T from 'three'
import { type Yard, rod, metal, rng } from '../yard'
import { wingEnamel, forwardEnamel as enamel, viperWhite, viperRed } from './finish'

const sides = [-1, 1]
const graphite = 0x333234,
  steel = 0x8c8781,
  joint = 0x585452
type Point = [chord: number, span: number]

// Coordinates in each panel's own plane. The span dimension of the wings
// is specified in top view. Account for foreshortening before rotating.
function foil(b: Yard, side: number) {
  const slope = side ? 0.487 : 0
  const spanScale = Math.hypot(1, slope)
  const theta = -side * (Math.PI / 2 + Math.atan(slope))
  const offset = side ? -0.047 : 0
  const half = side ? 0.068 : 0.09
  const outline: Point[] = side
    ? [
        [-2.34, 1.38],
        [-2.33, 1.57],
        [-2.08, 1.97],
        [-1.15, 2.45],
        [-0.11, 3.95],
        [3.61, 3.95],
        [4.0, 1.97],
        [3.41, 1.47],
        [0.24, 1.415],
        [-0.1, 1.74],
        [-0.82, 1.74],
        [-1.64, 1.33],
      ]
    : [
        [0.61, 1.79],
        [1.92, 3.0],
        [4.13, 2.97],
        [4.055, 1.73],
        [0.63, 1.745],
      ]

  const shape = (pts: Point[]) => new T.Shape(pts.map(([z, s]) => new T.Vector2(-z, s * spanScale)))
  function place(g: T.BufferGeometry, tint: number) {
    if (side) {
      const p = g.attributes.position
      const uv = g.attributes.uv
      for (let i = 0; i < p.count; i++)
        uv.setXY(i, (-p.getX(i) + 2.5) / 6.7, 1 - (p.getY(i) / spanScale - 1.2) / 3)
      g.userData.keepUV = true
    }
    b.add(
      g
        .rotateY(Math.PI / 2)
        .rotateZ(theta)
        .translate(0, offset, 0),
      tint,
      side ? wingEnamel : enamel,
    )
  }
  // Return both faces into a narrow edge. The small negative bevel offset
  // keeps the tips inside the collision footprint and clear of the ground.
  const bevel = 0.044
  const shell = new T.ExtrudeGeometry(shape(outline), {
    depth: 2 * (half - bevel),
    bevelThickness: bevel,
    bevelSize: 0.039,
    bevelOffset: -0.039,
    bevelSegments: 2,
  })
  place(shell.translate(0, 0, bevel - half), viperWhite)
  function paint(pts: Point[], tint: number, depth = 0.004) {
    for (const face of sides) {
      const geo = new T.ShapeGeometry(shape(pts))
      if (face < 0) {
        // Turn the reverse side outward without mirroring the pattern.
        const index = geo.index!
        for (let i = 0; i < index.count; i += 3) {
          const first = index.getX(i)
          index.setX(i, index.getX(i + 1))
          index.setX(i + 1, first)
        }
        geo.computeVertexNormals()
      }
      place(geo.translate(0, 0, face * (half + depth)), tint)
    }
  }
  function seam(points: Point[], width = 0.012, tint = joint, depth = 0.008) {
    for (let i = 1; i < points.length; i++) {
      const [z, s] = points[i - 1],
        [Z, S] = points[i]
      const scale = (width * 0.5) / Math.hypot(z - Z, s - S)
      const dz = (S - s) * scale,
        ds = (z - Z) * scale
      paint(
        [
          [z + dz, s + ds],
          [Z + dz, S + ds],
          [Z - dz, S - ds],
          [z - dz, s - ds],
        ],
        tint,
        depth,
      )
    }
  }

  // Screen paint runs across the chord and turns in line with the red
  // rings on the engine cans. Scribed inspection panels interrupt it.
  if (side) {
    paint(
      [
        [-0.49, 3.29],
        [2.58, 3.29],
        [2.58, 1.57],
        [2.83, 1.57],
        [2.83, 3.57],
        [-0.3, 3.57],
      ],
      viperRed,
    )
    seam([
      [-1.9, 1.86],
      [-1.02, 2.32],
      [0.02, 3.83],
      [3.55, 3.83],
      [3.91, 1.99],
    ])
    seam([
      [-0.88, 2.3],
      [0.04, 3.49],
      [3.05, 3.49],
      [3.35, 1.59],
    ])
    seam([
      [-0.78, 1.83],
      [-0.16, 3.07],
      [1.18, 3.07],
      [1.12, 1.53],
    ])
    seam([
      [-0.69, 2.02],
      [1.14, 2.02],
    ])
    seam([
      [-0.58, 2.23],
      [1.15, 2.23],
    ])
    seam([
      [3.15, 3.83],
      [3.49, 1.71],
    ])
    for (const z of [-0.41, 0.09, 1.04, 2.98]) {
      seam(
        [
          [z, 2.08],
          [z + 0.076, 2.08],
        ],
        0.045,
        steel,
      )
    }
  } else {
    paint(
      [
        [1.64, 2.66],
        [1.89, 2.9],
        [2.83, 2.885],
        [2.83, 1.8],
        [2.58, 1.8],
        [2.58, 2.66],
      ],
      viperRed,
    )
    seam([
      [0.94, 1.8],
      [2.08, 2.84],
      [4.0, 2.82],
      [3.94, 1.81],
    ])
    seam([
      [1.63, 1.79],
      [2.55, 2.68],
      [3.49, 2.67],
    ])
    seam([
      [1.07, 1.92],
      [1.78, 1.92],
    ])
    seam([
      [1.34, 2.17],
      [2.03, 2.17],
    ])
    seam(
      [
        [3.44, 1.82],
        [3.5, 2.92],
      ],
      0.018,
    )
    seam([
      [1.96, 2.84],
      [2.01, 2.92],
    ])
    for (const s of [2.01, 2.51])
      seam(
        [
          [3.96, s],
          [3.96, s + 0.135],
        ],
        0.042,
        steel,
      )
  }
  const [z, s] = side ? [0.93, 2.92] : [2.47, 2.62]
  paint(
    [
      [z, s],
      [z + 0.2, s],
      [z + 0.23, s + 0.09],
      [z + 0.03, s + 0.09],
    ],
    0xb9b6aa,
    0.012,
  )
  seam(
    [
      [z, s],
      [z + 0.2, s],
      [z + 0.23, s + 0.09],
    ],
    0.017,
    joint,
    0.016,
  )
  const wear = rng(481 + side)
  for (let i = 0; i < 28; i++) {
    const z = i % 2 ? 2.58 : 2.83
    const s = 1.87 + wear() * (side ? 1.38 : 0.725)
    const length = (0.004 + wear() ** 3 * 0.038) * (i % 2 ? 1 : -1)
    const height = 0.004 + wear() ** 2 * 0.028
    paint(
      [
        [z, s],
        [z + length, s + 0.003],
        [z + length * 0.64, s + height * 0.69],
        [z, s + height],
      ],
      wear() < 0.7 ? 0xd3c7b4 : 0x918375,
      0.01,
    )
  }
}

// Inboard cannon and its cranked mounting shoe, independent of the inlet.
// The slim, stepped sleeve ends in a bored muzzle with a turned lip.
function cannon(b: Yard, side: number) {
  const x = side * 1.52,
    y = -0.631
  function section(start: number, end: number, r: number, color: number, back = r) {
    b.tube(x, y, (start + end) / 2, r, end - start, color, metal, back)
  }
  b.box(x, y - 0.12, -1.94, 0.26, 0.079, 0.73, joint)
  b.box(x, y - 0.081, -1.96, 0.31, 0.06, 0.65, steel)
  section(-2.375, -1.668, 0.132, 0xaca396, 0.146)
  section(-1.668, -1.51, 0.146, steel, 0.078)
  section(-1.51, -1.48, 0.078, graphite)
  for (const z of [-2.32, -2.26, -1.82, -1.7]) section(z, z + 0.026, 0.151, joint)
  for (const k of [-1, 0, 1]) {
    const at = x + 0.099 * side
    rod(b, [at, y + k * 0.044, -2.23], [at + 0.052 * side, y + k * 0.044, -2.23], 0.016, steel)
  }
  section(-2.51, -2.375, 0.076, graphite, 0.125)
  section(-2.61, -2.51, 0.059, steel)
  section(-2.58, -2.535, 0.086, joint)
  section(-3.09, -2.61, 0.074, 0xaaa296, 0.093)
  for (const z of [-3.07, -3.0, -2.72, -2.65]) section(z, z + 0.027, 0.091, steel)
  section(-3.14, -3.09, 0.054, graphite)
  section(-3.295, -3.14, 0.052, joint, 0.065)
  section(-3.297, -3.295, 0.046, 0x0c0c10)
  b.add(new T.TorusGeometry(0.048, 0.01, 6, 16).translate(x, y, -3.3), steel)
}

function skid(b: Yard, x: number, z: number) {
  const nose = x === 0
  const top = nose ? 0.485 : -1.05
  const scale = nose ? 1 : 0.84
  // The steel ski turns up at the toe. A bank of three recessed rollers
  // per side rides in the cheek pieces above the sole.
  function runner(profile: Point[], width: number, color: number) {
    const shape = new T.Shape(profile.map(([u, y]) => new T.Vector2(-u * scale, y)))
    const shoe = new T.ExtrudeGeometry(shape, {
      depth: width - 0.024,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 1,
    })
    b.add(shoe.rotateY(Math.PI / 2).translate(x - width / 2 + 0.012, 0, z), color, enamel)
  }
  runner(
    [
      [-0.82, -1.969],
      [-0.59, -2.058],
      [0.68, -2.058],
      [0.66, -2.008],
      [-0.49, -2.008],
    ],
    0.52,
    graphite,
  )
  runner(
    [
      [-0.74, -1.963],
      [-0.27, -1.806],
      [0.45, -1.806],
      [0.61, -2.011],
      [-0.52, -2.011],
    ],
    0.365,
    joint,
  )
  const braceTop = nose ? -0.62 : -1.13
  if (!nose) b.box(x, -1.115, z + 0.17, 0.38, 0.12, 0.38, joint)
  for (const side of sides) {
    for (const u of [-0.25, 0.064, 0.378]) {
      const wheel = (r: number, from: number, to: number, tint: number) =>
        b.add(
          new T.CylinderGeometry(r, r, to - from, 16)
            .rotateZ(Math.PI / 2)
            .translate(x + (side * (from + to)) / 2, -1.952, z + scale * u),
          tint,
        )
      wheel(0.114, 0.18, 0.233, 0x201f21)
      wheel(0.087, 0.233, 0.246, steel)
      wheel(0.062, 0.246, 0.25, graphite)
      wheel(0.031, 0.25, 0.258, 0xbab4a6)
    }
    const at = x + side * 0.137
    rod(b, [at, braceTop, z + 0.18], [at, -1.76, z + 0.39], 0.037, steel)
    rod(b, [at, -1.79, z + 0.39], [at, -1.79, z + 0.035], 0.039, joint)
    rod(b, [at, -1.27, z + 0.13], [at, -1.51, z - 0.093], 0.031, graphite)
    rod(b, [at, -1.51, z - 0.093], [at, -1.7, z + 0.044], 0.034, steel)
    for (const [h, u] of [
      [-1.27, 0.13],
      [-1.51, -0.093],
      [-1.7, 0.044],
    ]) {
      rod(b, [x, h, z + u], [at + side * 0.027, h, z + u], 0.042, joint)
      rod(b, [at + side * 0.027, h, z + u], [at + side * 0.038, h, z + u], 0.022, 0xccc6ba)
    }
  }
  const point = (h: number) => [x, h, z + 0.046 + (h + 1.76) * 0.165]
  rod(b, point(top), point(-1.82), 0.076, 0xbbb7aa)
  rod(b, point(top), point(-1.25), 0.106, joint)
  rod(b, point(-1.46), point(-1.81), 0.119, steel)
  for (const h of [-1.19, -1.26, -1.46, -1.51, -1.75]) rod(b, point(h), point(h - 0.028), 0.129, graphite)
  if (nose) {
    b.box(x, -0.58, z + 0.24, 0.72, 0.116, 0.56, steel, enamel)
    const line = new T.CatmullRomCurve3([
      new T.Vector3(x + 0.16, -0.61, z + 0.37),
      new T.Vector3(x + 0.19, -1.01, z + 0.25),
      new T.Vector3(x + 0.195, -1.49, z + 0.32),
      new T.Vector3(x + 0.16, -1.74, z + 0.23),
      new T.Vector3(x + 0.085, -1.73, z + 0.08),
    ])
    b.add(new T.TubeGeometry(line, 12, 0.017, 6), 0x222225)
    rod(b, point(-0.62), point(-0.705), 0.154, graphite)
    rod(b, point(-0.72), point(-0.748), 0.14, steel)
  }
}

export function addPlanes(b: Yard, parked: boolean) {
  b.box(0, 1.703, 2.235, 0.21, 0.106, 2.94, joint)
  for (let i = 0; i < 11; i++) b.box(0, 1.73, 0.92 + i * 0.245, 0.254, 0.067, 0.133, steel)
  foil(b, 0)
  for (const side of sides) {
    foil(b, side)
    // Tie the inner bevel into the side of the nacelle.
    for (const z of [0.36, 1.77, 2.29, 3.04]) {
      b.add(
        new T.BoxGeometry(0.29, 0.144, 0.18).rotateZ(-side * 0.454).translate(side * 1.577, -0.784, z),
        steel,
      )
      b.add(
        new T.BoxGeometry(0.058, 0.023, 0.133).rotateZ(-side * 0.454).translate(side * 1.632, -0.718, z),
        joint,
      )
    }
    cannon(b, side)
  }
  if (parked) for (const [x, z] of skids) skid(b, x, z)
}
