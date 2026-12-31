import * as T from 'three'
import { type Yard, rod, glass } from '../yard'
import { forwardEnamel, shellEnamel, viperWhite, viperRed } from './finish'

type Point = [number, number, number]
const seam = 0x58534b
const edge = 0xaca699
const graphite = 0x302e2d

// Cross sections run from the dorsal centre over one shoulder and turn
// inboard at the chine. A second, continuous surface returns up inside.
// No polygon bridges the two lower chines, even at the scarf-cut tip.
function section(z: number, width: number, top: number, bottom: number, throat: number, cut = 0) {
  const h = top - bottom
  function point(x: number, t: number): Point {
    return [x * width, bottom + t * h, z + cut * (1 - t)]
  }
  const shell = [
    point(0, 1),
    point(0.32, 0.986),
    point(0.56, 0.95),
    point(0.77, 0.899),
    point(0.92, 0.816),
    point(0.985, 0.695),
    point(1, 0.57),
    point(1, 0.444),
    point(0.995, 0.239),
    point(0.93, 0.115),
    point(0.815, 0.04),
    point(throat + 0.084, 0.012),
    point(throat + 0.076, -0.006),
    point(throat + 0.018, -0.012),
    point(throat, 0.013),
  ]
  const inside = [
    point(throat, 0.013),
    point(throat, 0.105),
    point(0.77, 0.28),
    point(0.787, 0.53),
    point(0.732, 0.767),
    point(0.554, 0.884),
    point(0.291, 0.927),
    point(0, 0.94),
  ]
  // Only the scarf is radiused. Keep the longer fuselage panels faceted.
  const flare = T.MathUtils.smoothstep(throat, 0.47, 0.69)
  inside[2][0] += width * 0.115 * flare
  inside[3][0] += width * 0.12 * flare
  inside[4][0] += width * 0.085 * flare
  inside[5][0] += width * 0.056 * flare
  inside[7][1] += h * 0.011 * flare
  return { shell, inside }
}

function panels(yard: Yard, side: number) {
  return (points: Point[], color: number, material: T.Material = forwardEnamel, rows?: number[]) => {
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        points.flatMap(([x, y, z]) => [x * side, y, z]),
        3,
      ),
    )
    if (rows) {
      g.userData.keepUV = true
      g.setAttribute(
        'uv',
        new T.Float32BufferAttribute(
          points.flatMap((p, i) => [(p[2] + 8.5) / 9, 1 - rows[i] / 14]),
          2,
        ),
      )
    }
    const triangles = []
    for (let j = 2; j < points.length; j++) triangles.push(0, side > 0 ? j - 1 : j, side > 0 ? j : j - 1)
    g.setIndex(triangles)
    return yard.add(g, color, material)
  }
}

function hull(yard: Yard, side: number) {
  const face = panels(yard, side)
  // Front boundary is an arch in an inclined plane, with a narrow rolled
  // edge. The outer gunmetal cuff follows the same diagonal as the mouth.
  const rings = [
    section(-8.26, 0.375, 0.39, -0.335, 0.698, 0.645),
    section(-8.236, 0.391, 0.41, -0.349, 0.69, 0.645),
    section(-8.19, 0.4, 0.414, -0.357, 0.672, 0.645),
    section(-7.94, 0.417, 0.427, -0.37, 0.582, 0.645),
    section(-7.923, 0.418, 0.428, -0.37, 0.578, 0.645),
    section(-7.08, 0.456, 0.47, -0.39, 0.475),
    section(-6.15, 0.503, 0.519, -0.438, 0.46),
    section(-4.76, 0.585, 0.595, -0.519, 0.46),
    section(-3.44, 0.664, 0.659, -0.603, 0.46),
    section(-2.96, 0.695, 0.683, -0.628, 0.46),
    section(-1.66, 0.727, 0.439, -0.667, 0.46),
    section(-1.37, 0.733, 0.448, -0.668, 0.46),
    section(-0.86, 0.711, 0.46, -0.66, 0.46),
    section(-0.66, 0.65, 0.44, -0.64, 0.46),
    section(0.35, 0.65, 0.44, -0.64, 0.46),
  ]
  // The access slot remains nearly level across the cockpit step.
  for (const i of [8, 9, 10, 11]) {
    const { shell } = rings[i]
    shell[7][1] = -0.094 - (shell[7][2] + 3.44) * 0.038
    shell[8][1] = shell[7][1] - 0.258
  }
  function round(profile: Point[], j: number) {
    if (j > 4) return profile
    const curve = new T.CatmullRomCurve3(profile.map((p) => new T.Vector3(...p)))
    return curve.getPoints((profile.length - 1) * 4).map((v) => v.toArray())
  }
  const rounded = rings.map(({ shell, inside }, j) => ({ shell: round(shell, j), inside: round(inside, j) }))
  for (let j = 0; j < rings.length - 1; j++) {
    const inner = rings[j].inside,
      next = rings[j + 1]
    const steps = j < 5 ? 4 : 1
    const strip = (layer: 'shell' | 'inside', k: number, color: number) => {
      const a = rounded[j][layer],
        b = rounded[j + 1][layer]
      for (let n = (k - 1) * steps; n < k * steps; n++) {
        const at = (i: number): Point => {
          if (j !== 4) return b[i]
          const start = b[k - 1],
            end = b[k]
          return start.map((v, m) => T.MathUtils.lerp(v, end[m], i / steps - k + 1)) as Point
        }
        const pts = [a[n], at(n), at(n + 1), a[n + 1]]
        if (layer === 'shell' && j >= 4)
          face(pts, color, shellEnamel, [n / steps, n / steps, (n + 1) / steps, (n + 1) / steps])
        else if (layer === 'inside') {
          // Light falls off towards the inner roof. Interpolate a smooth
          // rolled lining without softening the outer panel boundaries.
          const g = face(pts, color)
          const { position, normal, color: paint } = g.attributes
          for (let i = 0; i < position.count; i++) {
            const x = position.getX(i),
              y = position.getY(i),
              z = position.getZ(i)
            const height = 0.755 + 0.53 * T.MathUtils.smoothstep(z, -8, -3.2)
            const fraction = T.MathUtils.clamp(y / height + 0.49, 0, 1)
            const rim = 1 - T.MathUtils.smoothstep(fraction, 0, 0.72)
            const intensity = 0.076 + 0.92 * rim ** 2 + 0.042 * Math.sin(4 * z + 0.6 * y) ** 2
            paint.setXYZ(i, 0.212 * intensity, 0.172 * intensity, 0.139 * intensity)
            const axis = new T.Vector3(-x, Math.min(0, 0.46 - fraction) * height, 0).normalize()
            normal.setXYZ(i, axis.x, axis.y, axis.z)
          }
        } else face(pts, color)
      }
    }
    for (let k = 1; k < rings[j].shell.length; k++) {
      if (k === 8 && j >= 8 && j < 11) continue
      let paint = k === 1 && j < 9 ? viperRed : viperWhite
      if (k === 13) paint = 0xc5bbaa
      if (k === 14) paint = seam
      if (j < 4) paint = [0xc5beaf, 0x83786e, 0x625b56, 0x403937][j]
      strip('shell', k, paint)
    }
    for (let k = 1; k < inner.length; k++) {
      strip('inside', k, 0xffffff)
    }
    if (j >= 5 && j < 12) {
      const p = inner[1],
        q = next.inside[1]
      rod(yard, [side * p[0], p[1], p[2]], [side * q[0], q[1], q[2]], 0.012, 0x655e54)
    }
  }
  // Triangulate just the thin concave shell cross-section. The inner
  // return and the outside share the exact same perimeter vertices.
  for (const end of [0, rounded.length - 1]) {
    const { shell, inside } = rounded[end]
    const lip = shell.concat(inside.slice(1))
    const tris = T.ShapeUtils.triangulateShape(
      lip.map(([x, y]) => new T.Vector2(x, y)),
      [],
    )
    for (const [a, b, c] of tris)
      face(end ? [lip[a], lip[b], lip[c]] : [lip[a], lip[c], lip[b]], end ? graphite : 0x989083)
    if (end) face([[0, inside[0][1], inside[0][2]], ...inside.slice().reverse()], 0x241f1b)
  }
  // Countersunk service bay. The side panel itself has been omitted
  // here so plumbing can sit behind the skin instead of on its surface.
  for (let j = 8; j < 11; j++) {
    const a = rings[j].shell,
      b = rings[j + 1].shell
    const inset = ([, y, z]: Point): Point => [0.601, y, z]
    face([a[7], b[7], inset(b[7]), inset(a[7])], seam)
    face([inset(a[8]), inset(b[8]), b[8], a[8]], edge)
    face([inset(a[7]), inset(b[7]), inset(b[8]), inset(a[8])], 0x151617)
    if (j === 8) face([a[7], inset(a[7]), inset(a[8]), a[8]], graphite)
    if (j === 10) face([b[8], inset(b[8]), inset(b[7]), b[7]], graphite)
  }
  // Round both ends of the opening, lining the inside of the
  // quadrant with metal, flush with the overlapping armour.
  for (const start of [true, false]) {
    const profile = rings[start ? 8 : 11].shell
    const [x, top, z] = profile[7]
    const sign = start ? 1 : -1
    const r = 0.123
    for (const half of [-1, 1]) {
      const y = top - 0.129 + half * 0.129
      const arc = (i: number): Point => {
        const a = (Math.PI * i) / 16
        return [
          x + 0.002 + sign * r * (1 - Math.cos(a)) * 0.045,
          y - half * r * (1 - Math.sin(a)),
          z + sign * r * (1 - Math.cos(a)),
        ]
      }
      for (let i = 0; i < 8; i++) {
        const a = arc(i),
          b = arc(i + 1)
        const f: Point[] = [[x + 0.002, y, z], a, b]
        const wall: Point[] = [a, [0.601, a[1], a[2]], [0.601, b[1], b[2]], b]
        if (sign === half) {
          f.reverse()
          wall.reverse()
        }
        face(f, 0xc7c2b4)
        face(wall, seam)
      }
    }
  }
  for (const y of [-0.198, -0.271]) {
    rod(yard, [side * 0.629, y + 0.047, -3.38], [side * 0.65, y - 0.032, -1.465], 0.024, 0x928e81)
    for (const z of [-3.25, -3.16, -2.57, -2.48, -1.81, -1.55]) {
      const h = y + 0.047 - (z + 3.44) * 0.038
      yard.tube(side * (0.629 + (z + 3.44) * 0.01), h, z, 0.039, 0.051, 0x776c5a)
    }
  }
  for (const [z, length, shade] of [
    [-3.16, 0.114, 0x807769],
    [-2.36, 0.28, 0x766d61],
    [-1.78, 0.185, 0x978c78],
  ]) {
    const y = -0.254 - (z + 2.36) * 0.038
    yard.box(side * 0.647, y, z, 0.091, 0.158, length, shade)
    if (length > 0.15) {
      yard.box(side * 0.699, y, z, 0.018, 0.121, length - 0.034, graphite)
      for (let k = -1; k <= 1; k++)
        yard.box(side * 0.715, y + k * 0.036, z, 0.019, 0.014, length - 0.062, edge)
    }
  }
  const pipe = new T.CatmullRomCurve3(
    [
      [-3.27, -0.285],
      [-3.15, -0.282],
      [-2.98, -0.201],
      [-2.48, -0.226],
      [-2.35, -0.285],
      [-2.09, -0.293],
      [-1.99, -0.235],
      [-1.75, -0.243],
    ].map(([z, y]) => new T.Vector3(side * (0.67 + 0.025 * (z + 3.27)), y, z)),
  )
  yard.add(new T.TubeGeometry(pipe, 26, 0.018, 8), 0xb2a58e)
  for (const z of [-2.12, -2.035, -1.522]) {
    const y = -0.258 - (z + 2.12) * 0.05
    rod(yard, [side * 0.607, y, z], [side * 0.717, y, z], 0.042, 0xa89574)
    rod(yard, [side * 0.716, y, z], [side * 0.73, y, z], 0.025, graphite)
  }
}

// The sill changes slope at the windscreen bow. Each pane is planar
// or split along its frame, with the aft rail rotating around the shoe.
function canopy(b: Yard, lid: Yard, side: number, pane: T.Material) {
  const draw = panels(lid, side)
  const skin = panels(b, side)
  const rail = (yard: Yard, p: Point, q: Point, r: number, paint = viperWhite) =>
    rod(yard, [p[0] * side, p[1], p[2]], [q[0] * side, q[1], q[2]], r, paint, forwardEnamel)
  const toe: Point = [0, 0.707, -2.98],
    sill: Point = [0.407, 0.667, -2.98]
  const bow: Point = [0.445, 1.283, -1.66],
    crown: Point = [0, 1.306, -1.66]
  const post: Point = [0.632, 0.442, -1.66],
    heel: Point = [0.612, 0.46, -0.86]
  const back: Point = [0.41, 1.234, -1.104],
    top: Point = [0, 1.257, -1.104]
  draw([toe, crown, bow, sill], viperWhite, pane)
  draw([sill, bow, post], viperWhite, pane)
  draw([post, bow, back, heel], viperWhite, pane)
  draw([crown, top, back, bow], viperWhite, pane)
  draw([top, [0, 0.46, -0.86], heel, back], edge)
  for (const [a, c] of [
    [toe, sill],
    [sill, bow],
    [bow, crown],
    [bow, post],
    [bow, back],
    [top, back],
    [back, heel],
    [sill, post],
    [post, heel],
  ])
    rail(lid, a, c, 0.032)
  for (const [p, q] of [
    [sill, post],
    [post, heel],
  ]) {
    rail(b, p, q, 0.059, edge)
    rail(b, p, q, 0.045, graphite)
    const down = ([x, y, z]: Point): Point => [x, y - 0.13, z]
    skin([p, q, down(q), down(p)], viperWhite)
  }
  skin([heel, [0, 0.46, -0.86], [0, 0.472, -0.047], [0.425, 0.472, -0.047]], viperWhite)
  b.box(side * 0.604, 0.454, -0.869, 0.142, 0.131, 0.227, 0x676661)
  rail(b, [0.523, 0.46, -0.86], [0.719, 0.46, -0.86], 0.047, 0xaba694)
  for (let i = 0; i < 3; i++) {
    const z = -1.72 + i * 0.062
    rail(b, [0.709, 0.179, z], [0.727, 0.066, z + 0.028], 0.015, seam)
  }
}

export function addFuselage(b: Yard, lid: Yard, parked: boolean) {
  const pane = parked ? glass.clone() : glass
  pane.side = T.DoubleSide
  if (parked) {
    pane.userData.cached = false
    pane.transparent = true
    pane.depthWrite = false
    pane.opacity = 0.69
  }
  for (const s of [-1, 1]) {
    hull(b, s)
    canopy(b, lid, s, pane)
    b.box(s * 0.491, 0.49, -1.509, 0.13, 0.163, 1.095, graphite)
    for (const z of [-1.24, -1.56, -1.88]) b.box(s * 0.49, 0.575, z, 0.085, 0.02, 0.074, edge)
    rod(b, [s * 0.172, 0.568, -1.79], [s * 0.223, 0.584, -1.22], 0.035, 0x967b59)
    rod(b, [s * 0.223, 0.584, -1.22], [s * 0.197, 0.954, -1.18], 0.039, 0x967b59)
    b.box(s * 0.214, 0.792, -1.166, 0.106, 0.078, 0.05, 0xbdb6a8)
  }
  b.box(0, 0.494, -1.681, 0.952, 0.082, 1.11, 0x29292a)
  b.box(0, 0.55, -1.478, 0.659, 0.068, 0.665, 0x513229)
  b.box(0, 0.756, -1.088, 0.656, 0.451, 0.154, 0x452824)
  b.box(0, 1.03, -1.079, 0.389, 0.139, 0.136, 0x52322a)
  b.box(0, 0.624, -2.312, 0.748, 0.091, 0.271, graphite)
}

// The fairing slides back into the dorsal intake as the lid rises.
// Build relative to the fixed aft end so the hinge never cuts through it.
export function addFairing(b: Yard) {
  for (const s of [-1, 1]) {
    const face = panels(b, s)
    const front: Point[] = [
      [0, 1.261, -0.951],
      [0.409, 1.235, -0.951],
      [0.613, 0.46, -0.71],
      [0.612, 0.284, -0.71],
      [0, 0.284, -0.71],
    ]
    const end: Point[] = [
      [0, 1.192, 0],
      [0.39, 1.174, 0],
      [0.495, 0.47, 0],
      [0.55, 0.28, 0],
      [0, 0.28, 0],
    ]
    for (let i = 1; i < front.length; i++) {
      face([front[i - 1], end[i - 1], end[i], front[i]], i === 4 ? seam : viperWhite)
    }
    face(front, graphite)
    face(end.reverse(), seam)
  }
}
