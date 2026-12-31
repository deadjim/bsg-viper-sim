import * as T from 'three'
import { type Yard, rod, glow, rng } from '../yard'
import { forwardEnamel as enamel, viperEnamel, viperWhite, viperRed } from './finish'

const carbon = 0x171719,
  iron = 0x4d4946,
  alloy = 0xa79e91,
  seal = 0x302e2f
const tau = 2 * Math.PI

// Stations follow the miniature's side elevation. Each pair forms one
// surface, running from inside the duct, around the lip, then downstream.
// Power < 1 rounds a rectangular inlet into the circular engine section.
type Station = [z: number, radius: number, finish: number, power?: number]
function lathe(b: Yard, x: number, y: number, sections: Station[], material = viperEnamel) {
  const n = 48
  const contour = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p)
  function ring([z, r, , p = 1]: Station) {
    const points: T.Vector3[] = []
    // Keep the inner lip clear of the central fuselage. Both lower ducts
    // sweep slightly inboard between the mouth and the service collar.
    const blend = x === 0 ? 0 : (1 - p) / 0.5
    for (let j = 0; j < n; j++) {
      const t = (tau * j) / n
      const u = (1 - 0.125 * blend) * contour(Math.cos(t), p)
      points.push(new T.Vector3(x + Math.sign(x) * 0.149 * blend + r * u, y + r * contour(Math.sin(t), p), z))
    }
    return points
  }
  let a = ring(sections[0])
  for (let i = 1; i < sections.length; i++) {
    const end = sections[i]
    const c = ring(end)
    const pos: number[] = [],
      normal: number[] = [],
      uv: number[] = [],
      index: number[] = []
    for (let j = 0; j <= n; j++) {
      const k = j % n
      const axis = c[k].clone().sub(a[k])
      for (const loop of [a, c]) {
        const v = loop[k]
        const tangent = loop[(j + 1) % n].clone().sub(loop[(j + n - 1) % n])
        const m = tangent.cross(axis).normalize()
        pos.push(v.x, v.y, v.z)
        normal.push(m.x, m.y, m.z)
        uv.push(j / n, (v.z + 1 + 0.15 * Math.hypot(v.x - x, v.y - y) * Math.abs(m.z)) / 5.25)
      }
      const u = 2 * j
      if (j < n) index.push(u, u + 2, u + 1, u + 1, u + 2, u + 3)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(index)
    geo.userData.keepUV = true
    b.add(geo, end[2], material)
    a = c
  }
}

// Bend small lines through their fittings, with crimped metal sleeves
// following the tangent at the selected distances along each run.
function hose(b: Yard, route: number[][], radius: number, color: number, clamps: number[]) {
  const spline = new T.CatmullRomCurve3(route.map(([x, y, z]) => new T.Vector3(x, y, z)))
  spline.arcLengthDivisions = 32
  b.add(new T.TubeGeometry(spline, route.length * 2, radius, 6), color)
  for (const t of clamps) {
    const center = spline.getPointAt(t)
    const tangent = spline.getTangentAt(t)
    const at = (d: number) => center.clone().addScaledVector(tangent, d).toArray()
    rod(b, at(-0.046), at(0.046), radius * 1.42, 0x756a5e)
    rod(b, at(-0.018), at(0.014), radius * 1.59, 0xc8ba9f)
  }
}

// Recessed transfer lines, their clamps and paired relay boxes stand
// proud of a blackened inner drum. Keep pipe counts bounded for flybys.
function plumbing(b: Yard, x: number, y: number, random: () => number) {
  b.tube(x, y, 1.1, 0.486, 0.84, carbon)
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    const u = Math.cos(a),
      v = Math.sin(a)
    const d = 0.511 + random() * 0.042
    const X = x + u * d,
      Y = y + v * d
    const r = 0.024 + random() * 0.031
    const color = [alloy, iron, 0x847365, 0x6c6964, 0x99958d][i % 5]
    rod(b, [X, Y, 0.67], [X, Y, 1.51], r, color)
    const z = 0.85 + random() * 0.47
    rod(b, [X, Y, z], [X, Y, z + 0.09], r * 1.38, i % 3 ? alloy : seal)
    // Staggered electrical trays leave the outside quadrant clear
    // for a crossover manifold, different on the upper engine.
    if (i % 4 === 0 && i % 12 !== 0) {
      const part = (
        distance: number,
        depth: number,
        width: number,
        at: number,
        length: number,
        tint: number,
      ) =>
        b.add(
          new T.BoxGeometry(depth, width, length)
            .rotateZ(a)
            .translate(x + u * distance, y + v * distance, at),
          tint,
        )
      const z = (i % 8 === 0) === (x === 0) ? 1.021 : 1.171
      part(0.55, 0.15, 0.194, z, 0.53, iron)
      part(0.63, 0.032, 0.128, z, 0.43, seal)
      for (let j = 0; j < 4; j++) part(0.65, 0.026, 0.151, z - 0.082 + j * 0.063, 0.028, 0x8b8275)
      part(0.641, 0.05, 0.063, z - 0.21, 0.15, 0xb6b2a9)
      part(0.638, 0.041, 0.1, z + 0.19, 0.08, 0xb6b2a9)
    }
  }
  for (const s of x ? [Math.sign(x)] : [-1, 1]) {
    // Route the pipes in cylindrical coordinates so they curve around
    // the drum. A raised silver line crosses the bronze return line.
    const at = (a: number, r: number, z: number) => [x + s * r * Math.cos(a), y + r * Math.sin(a), z]
    const bend = x ? 1.02 : 1.18
    hose(
      b,
      [
        at(0.23, 0.554, 0.695),
        at(0.23, 0.572, 0.802),
        at(0.22, 0.603, bend - 0.122),
        at(0.12, 0.642, bend - 0.05),
        at(-0.13, 0.646, bend + 0.052),
        at(-0.235, 0.614, bend + 0.127),
        at(-0.24, 0.591, 1.485),
      ],
      0.033,
      0xc4bcb0,
      [0.146, 0.856],
    )
    hose(
      b,
      [
        at(-0.27, 0.59, 0.708),
        at(-0.28, 0.58, 0.834),
        at(-0.18, 0.565, 0.93),
        at(0.26, 0.571, 1.16),
        at(0.341, 0.611, 1.213),
        at(0.341, 0.61, 1.48),
      ],
      0.024,
      0xa48465,
      [0.813],
    )
    hose(
      b,
      [
        at(0.65, 0.59, 0.699),
        at(0.647, 0.621, 0.808),
        at(0.565, 0.629, 0.85),
        at(0.446, 0.621, 0.873),
        at(0.424, 0.625, 0.959),
        at(0.456, 0.614, 1.111),
        at(0.512, 0.609, 1.401),
        at(0.548, 0.557, 1.503),
      ],
      0.023,
      0x928d84,
      [0.584],
    )
    // Cast pump housing, recessed gasket and metal cap.
    const socket = (r: number) => at(-0.485, r, 1.236)
    rod(b, socket(0.488), socket(0.638), 0.106, 0x736d63)
    rod(b, socket(0.632), socket(0.658), 0.085, carbon)
    rod(b, socket(0.656), socket(0.675), 0.061, alloy)
    rod(b, socket(0.668), socket(0.679), 0.027, iron)
    hose(
      b,
      [
        at(-0.64, 0.59, 0.693),
        at(-0.639, 0.61, 0.88),
        at(-0.616, 0.632, 0.935),
        at(-0.502, 0.631, 0.993),
        at(-0.488, 0.622, 1.181),
      ],
      0.028,
      0xc0ac90,
      [0.17],
    )
  }
}

function nacelle(b: Yard, x: number, y: number, parked: boolean, random: () => number) {
  // The upper lip is set back to give the raised canopy its full travel.
  const z = x ? -0.66 : -0.467
  lathe(b, x, y, [
    [z + 0.61, 0.001, carbon, 0.5],
    [z + 0.61, 0.51, 0x08090b, 0.5],
    [z + 0.14, 0.547, carbon, 0.5],
    [z + 0.035, 0.556, seal, 0.5],
    [z, 0.57, iron, 0.5],
    [z, 0.603, alloy, 0.5],
    [z + 0.028, 0.619, 0xe1dcd3, 0.5],
    [z + 0.126, 0.623, viperWhite, 0.5],
    [z + 0.135, 0.624, 0x958e83, 0.5],
    [0.58, 0.651, viperWhite],
    [0.595, 0.652, 0x8f8981],
    [0.7, 0.658, viperWhite],
    [0.728, 0.652, 0xb2aca0],
    [0.728, 0.46, iron],
  ])
  // Engine barrel and circumferential markings, continuous with the skin.
  plumbing(b, x, y, random)
  lathe(b, x, y, [
    [1.461, 0.44, iron],
    [1.461, 0.617, seal],
    [1.497, 0.645, alloy],
    [1.543, 0.645, 0xc0b8ab],
    [1.551, 0.629, seal],
    [1.584, 0.629, iron],
    [1.615, 0.646, 0xbcb7af],
    [1.692, 0.646, viperWhite],
    [1.705, 0.645, 0x807d78],
    [2.58, 0.636, viperWhite],
    [2.83, 0.634, viperRed],
    [2.894, 0.634, viperWhite],
    [2.91, 0.633, 0x7e766f],
    [3.085, 0.632, 0xe1dcd4],
    [3.129, 0.623, 0xb6ada1],
    [3.148, 0.603, iron],
    [3.193, 0.603, carbon],
  ])
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    const panel = (r: number, w: number, z: number, d: number, color: number) =>
      b.add(
        new T.BoxGeometry(0.014, w, d).rotateZ(a).translate(x + r * Math.cos(a), y + r * Math.sin(a), z),
        color,
        enamel,
      )
    panel(0.638, 0.012, 2.14, 0.86, 0x918b85)
    panel(0.632, 0.1, 2.97, 0.147, 0x999186)
    panel(0.645, 0.062, 2.97, 0.103, 0xd8d1c6)
    panel(0.644, 0.047, 1.74, 0.147, 0xb7ada1)
  }
  // Deep annular nozzle. The rolled edge returns to the throat, leaving
  // room for a luminous core well behind the visible ribs during flight.
  lathe(b, x, y, [
    [3.185, 0.602, carbon],
    [3.212, 0.642, alloy],
    [3.256, 0.642, 0x817977],
    [3.57, 0.633, iron],
    [3.602, 0.635, 0x78726f],
    [4.028, 0.622, seal],
    [4.062, 0.624, 0x716965],
    [4.08, 0.61, 0x9b9287],
    [4.08, 0.553, 0x898076],
    [4.062, 0.536, iron],
    [3.924, 0.517, 0x50433c],
    [3.907, 0.486, carbon],
    [3.73, 0.459, 0x242127],
    [3.695, 0.438, 0x59504a],
    [3.622, 0.421, carbon],
  ])
  for (let i = 0; i < 72; i++) {
    const a = (tau * i) / 72
    const r = 0.636
    const tint = new T.Color(0x92847b).multiplyScalar(0.48 + 0.68 * random())
    // Short, uneven soot tails run up the shroud between the flutes.
    const rib = new T.BoxGeometry(0.033, 0.032, 0.807)
      .rotateY(-0.017)
      .rotateZ(a)
      .translate(x + r * Math.cos(a), y + r * Math.sin(a), 3.649)
      .toNonIndexed()
    b.add(rib, tint)
    const { position, color } = rib.attributes
    const char = 0.28 + random() * 0.34
    for (let j = 0; j < position.count; j++) {
      if (position.getZ(j) > 3.7) color.setXYZ(j, tint.r * char, tint.g * char, tint.b * (char + 0.14))
    }
  }
  b.tube(x, y, 3.596, 0.434, 0.081, 0x0c0b0e, enamel)
  if (parked) {
    // The unlit throat just catches the light at its outer edge.
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24
      b.add(
        new T.BoxGeometry(0.094, 0.021, 0.13)
          .rotateZ(a + 0.29)
          .translate(x + 0.389 * Math.cos(a), y + 0.389 * Math.sin(a), 3.69),
        0x2f2a27,
        enamel,
      )
    }
  } else {
    b.tube(x, y, 3.648, 0.416, 0.026, new T.Color(0.079, 0.57, 3.62), glow)
    b.tube(x, y, 3.672, 0.292, 0.027, new T.Color(1.68, 2.74, 4.68), glow)
  }
}

// The underside miniature reveals a long open well between the engines.
// Recess the web to carry the forebody chines back into that well, then
// terminate the feed lines at a flanged socket inside the rear bulkhead.
function keel(b: Yard) {
  for (const s of [-1, 1]) {
    b.loft(
      [
        [0.32, 0.122, 0.071, -0.622, s * 0.381],
        [0.65, 0.145, 0.11, -0.766, s * 0.394],
        [1.48, 0.153, 0.111, -0.776, s * 0.392],
        [1.52, 0.151, 0.109, -0.775, s * 0.392],
        [3.816, 0.131, 0.089, -0.768, s * 0.398],
      ],
      0x968c80,
      enamel,
    )
    b.box(0.397 * s, -0.834, 1.479, 0.122, 0.023, 0.055, iron)
    b.box(0.393 * s, -0.828, 3.147, 0.117, 0.034, 0.068, iron)
    hose(
      b,
      [
        [0.332 * s, -0.585, 0.603],
        [0.298 * s, -0.652, 0.811],
        [0.256 * s, -0.642, 1.25],
        [0.258 * s, -0.628, 1.75],
        [0.301 * s, -0.616, 1.876],
        [0.312 * s, -0.629, 2.741],
        [0.296 * s, -0.651, 3.385],
        [0.238 * s, -0.667, 3.664],
        [0.164 * s, -0.672, 3.843],
      ],
      0.024,
      s > 0 ? 0x978978 : 0x7a7066,
      [0.123, 0.489, 0.797],
    )
    b.box(s * 0.262, -0.602, 1.458, 0.117, 0.092, 0.285, iron)
    b.box(s * 0.267, -0.658, 1.465, 0.102, 0.029, 0.09, alloy)
  }
  b.box(0, -0.535, 2.251, 0.478, 0.027, 2.983, 0x292525, enamel)
  for (const z of [0.751, 1.744, 2.228, 3.587]) b.box(0, -0.554, z, 0.49, 0.025, 0.045, 0x5d5650, enamel)
  const port = (top: number, base: number, r: number, tint: number) =>
    b.add(new T.CylinderGeometry(r, r, top - base, 24).translate(0, (top + base) / 2, 2.978), tint)
  port(-0.54, -0.593, 0.247, seal)
  port(-0.593, -0.623, 0.224, 0x978b7a)
  port(-0.623, -0.629, 0.185, 0x131214)
  b.add(new T.TorusGeometry(0.201, 0.015, 5, 24).rotateX(Math.PI / 2).translate(0, -0.636, 2.978), 0x635b54)
  b.box(0, -0.661, 3.84, 0.769, 0.286, 0.2, iron)
  b.box(0, -0.791, 3.85, 0.69, 0.054, 0.119, 0x8b8073)
}

// The triangular web carries the two sloping service panels visible
// between the nacelles, and a fan of five hydraulic lines at the tail.
function centerSection(b: Yard) {
  // Scallop the support around all three exhaust interiors. The web
  // meets the shrouds halfway through their wall, clear of each throat.
  b.loft(
    [
      [0.3, 1.45, 1.12, -0.11],
      [0.68, 1.47, 1.13, -0.105],
    ],
    iron,
    enamel,
  )
  const outline = [
    [0.14, 0.506],
    [0.3, 0.574],
    [0.46, 0.701],
    [0.694, 0.68],
    [1.03, 0.175],
    [0.87, 0.083],
    [0.695, -0.006],
    [0.57, -0.126],
    [0.491, -0.269],
    [0.446, -0.475],
    [0.458, -0.8],
    [0.351, -0.8],
    [0.332, -0.672],
    [0.248, -0.526],
  ]
  const path = new T.Shape(
    [
      ...outline,
      ...outline
        .slice()
        .reverse()
        .map(([x, y]) => [-x, y]),
    ].map(([x, y]) => new T.Vector2(x, y)),
  )
  // The saddle closes the slim gap under the dorsal duct and carries
  // the inclined shoulders through to the two service recesses.
  b.loft(
    [
      [-0.49, 1.06, 0.27, 0.39],
      [0.11, 1.22, 0.29, 0.36],
      [0.73, 1.24, 0.32, 0.358],
    ],
    0xc5bdb1,
    enamel,
  )
  const support = new T.ExtrudeGeometry(path, { depth: 3.29, bevelEnabled: false })
  b.add(support.translate(0, 0, 0.651), iron, enamel)
  b.box(0, -0.27, 3.954, 0.834, 0.99, 0.041, seal, enamel)
  b.box(0, -0.8, 3.958, 0.845, 0.148, 0.187, 0x91897d, enamel)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.126
    rod(b, [x * 0.52, -0.746, 3.997], [x, 0.18, 4.0], 0.041, alloy)
    rod(b, [x * 0.9, -0.065, 3.997], [x, 0.098, 4.0], 0.056, iron)
    b.tube(x, 0.16, 4.004, 0.065, 0.082, alloy)
    b.tube(x, 0.16, 4.051, 0.035, 0.014, carbon)
  }
  // A pair of bent lines return beneath the diverging hydraulic pipes.
  for (const s of [-1, 1]) {
    const points = [
      [0.104, -0.764],
      [0.216, -0.58],
      [0.301, -0.304],
      [0.32, 0.035],
      [0.419, 0.203],
      [0.561, 0.283],
    ]
    const spline = new T.CatmullRomCurve3(
      points.map(([x, y], i) => new T.Vector3(x * s, y, 4.011 + 0.02 * Math.sin(i))),
    )
    b.add(new T.TubeGeometry(spline, 16, 0.021, 7), 0x948779)
    for (const y of [-0.521, -0.298, -0.044]) {
      const a = s * (0.264 + (y + 0.52) * 0.123)
      b.tube(a, y, 4.027, 0.046, 0.056, 0x686259)
      b.tube(a, y, 4.058, 0.026, 0.016, 0xb8b0a0)
    }
    // Twin pressure couplings and diagonal ribs flank the central harness.
    b.tube(0.549 * s, 0.349, 3.973, 0.144, 0.092, iron, enamel)
    b.tube(0.549 * s, 0.349, 4.028, 0.11, 0.024, alloy, enamel)
    b.tube(0.549 * s, 0.349, 4.044, 0.076, 0.023, carbon, enamel)
    b.tube(0.549 * s, 0.349, 4.056, 0.038, 0.03, 0x8c7d6c, enamel)
    rod(b, [s * 0.31, 0.171, 3.969], [s * 0.524, 0.348, 3.969], 0.052, alloy)
    rod(b, [s * 0.373, -0.724, 3.972], [s * 0.373, 0.223, 3.972], 0.025, alloy)
    b.box(s * 0.214, -0.8, 3.965, 0.035, 0.162, 0.198, iron)
    b.box(s * 0.591, 0.286, 0.017, 0.191, 0.161, 1.209, 0xd6cfc3, enamel)
    // Uneven elbows and clamps in the exposed transfer housing.
    const exact = (u: number, v: number, z: number) => [s * u, v, z]
    for (const [u, v] of [
      [1.17, 0.133],
      [0.693, 1.047],
      [1.617, -0.486],
    ]) {
      const px = u > 1.6 ? u : u - 0.118
      rod(b, exact(px, v, 0.686), exact(px, v, 1.037), 0.032, 0xafaa9e)
      rod(b, exact(px, v, 1.037), exact(px - 0.048, v + 0.089, 1.142), 0.032, 0xafaa9e)
      rod(b, exact(px - 0.048, v + 0.089, 1.142), exact(px - 0.048, v + 0.089, 1.498), 0.032, 0x928779)
      rod(b, exact(px, v, 0.879), exact(px, v, 0.93), 0.052, 0x62584e)
    }
    const a = s * 0.59
    const point = (r: number, offset: number, z: number): [number, number, number] => [
      s * (0.516 + r * Math.cos(a)) - offset * Math.sin(a),
      0.304 + r * Math.abs(Math.sin(a)) + offset * Math.cos(a),
      z,
    ]
    const panel = (r: number, offset: number, z: number, h: number, w: number, d: number, color: number) =>
      b.add(new T.BoxGeometry(h, w, d).rotateZ(a).translate(...point(r, offset, z)), color, enamel)
    panel(0.245, 0, 2.78, 0.405, 0.604, 2.39, 0x645e59)
    for (const [z, length] of [
      [2.343, 1.53],
      [3.603, 0.859],
    ]) {
      panel(0.45, 0, z, 0.098, 0.483, length, 0xb9b3a9)
      panel(0.5, 0, z, 0.029, 0.406, length - 0.088, iron)
      for (const side of [-1, 1]) panel(0.519, side * 0.156, z, 0.045, 0.042, length - 0.143, 0x9b958c)
      panel(0.521, 0, z + (z > 3 ? 0.153 : 0), 0.043, 0.177, z > 3 ? 0.21 : 0.38, 0x958c82)
    }
    for (const z of [2.26, 2.44]) {
      rod(b, point(0.538, 0, z), point(0.582, 0, z), 0.061, alloy)
      rod(b, point(0.58, 0, z), point(0.591, 0, z), 0.028, iron)
    }
    for (const z of [1.972, 2.8]) {
      panel(0.519, 0, z, 0.029, 0.23, 0.244, carbon)
      for (let k = -2; k <= 2; k++) panel(0.54, 0, z + k * 0.046, 0.024, 0.216, 0.018, alloy)
      for (const edge of [-0.046, 0.046]) panel(0.551, edge, z, 0.015, 0.013, 0.232, 0x8c8076)
    }
    // Perforated circular cover on the aft section, just above the
    // fluted shroud. Stepped shoulders sit inside the retaining rails.
    for (const [r, depth, radius, color] of [
      [0.518, 0.028, 0.129, seal],
      [0.538, 0.032, 0.117, alloy],
      [0.559, 0.017, 0.061, iron],
      [0.571, 0.014, 0.032, 0xb3a188],
    ]) {
      b.add(
        new T.CylinderGeometry(radius, radius, depth, 16)
          .rotateZ(a - (s * Math.PI) / 2)
          .translate(...point(r, 0, 3.433)),
        color,
      )
    }
    for (let i = 0; i < 8; i++) {
      const t = (tau * i) / 8,
        v = 0.087 * Math.cos(t),
        z = 3.433 + 0.087 * Math.sin(t)
      rod(b, point(0.552, v, z), point(0.557, v, z), 0.016, seal)
    }
    panel(0.544, 0, 3.778, 0.017, 0.113, 0.155, iron)
    panel(0.551, 0.027, 3.792, 0.019, 0.028, 0.207, alloy)
    panel(0.544, 0.171, 2.525, 0.024, 0.087, 0.104, 0x675a54)
    panel(0.544, -0.175, 1.714, 0.024, 0.087, 0.072, 0x675a54)
    // A bent return line curls above the three smaller supply pipes.
    hose(
      b,
      [
        point(0.327, 0.207, 0.611),
        point(0.348, 0.21, 0.759),
        point(0.397, 0.134, 0.821),
        point(0.407, -0.017, 0.874),
        point(0.408, -0.062, 0.951),
        point(0.404, -0.055, 1.197),
        point(0.377, 0.028, 1.274),
        point(0.38, 0.061, 1.454),
        point(0.394, 0.061, 1.647),
      ],
      0.03,
      0xbdb39f,
      [0.143, 0.686],
    )
    hose(
      b,
      [
        point(0.326, 0.121, 0.609),
        point(0.366, 0.093, 0.795),
        point(0.408, -0.148, 0.879),
        point(0.402, -0.161, 1.109),
        point(0.393, -0.128, 1.323),
        point(0.371, -0.13, 1.623),
      ],
      0.02,
      0x988671,
      [0.526],
    )
    for (let i = 0; i < 3; i++) {
      const X = s * (0.79 + i * 0.069)
      const Y = 0.487 - i * 0.105
      rod(b, [X, Y, 0.6], [X, Y, 1.62], 0.045, 0xb0a290)
      const clamp = [1.281, 0.976, 1.062][i]
      rod(b, [X, Y, clamp], [X, Y, clamp + 0.091], 0.061, iron)
      // Elbow bends at the bulkhead carry the pipe into its collar.
      rod(b, [X, Y, 0.608], [X - s * 0.18, Y + 0.3, 0.608], 0.044, 0xb0a290)
    }
  }
}

export function addEngines(b: Yard, parked: boolean) {
  const engines = [
    [0, 1.085],
    [-1.04, -0.48],
    [1.04, -0.48],
  ]
  const random = rng(737)
  centerSection(b)
  keel(b)
  for (const [x, y] of engines) nacelle(b, x, y, parked, random)
  return engines
}
