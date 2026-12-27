import * as T from 'three'

// The same spatial sample displaces every copy of a corner, including UV
// splits. A bias towards the arrises leaves large ashlar faces mostly flat.
export function splitBlock(w: number, h: number, d: number, seed: number, wear: number) {
  const radius = Math.min(w * 0.29, h * 0.28, d * 0.29, wear)
  const dim = (length: number) => Math.min(5, Math.max(3, Math.ceil(length / 1.82) + 2))
  const block = new T.BoxGeometry(2, 2, 2, dim(w), dim(h), dim(d))
  const points = block.attributes.position
  const rest = new T.Vector3(),
    bevel = new T.Vector3()
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    const phase = x * 15.1 + y * 8.3 + z * 3.2 + seed
    const noise = Math.sin(phase * 12.8 + Math.cos(phase * 9.7))
    const axis = (n: number, size: number) =>
      Math.sign(n) * Math.min(1, (Math.abs(n) * dim(size)) / (dim(size) - 2))
    rest.set(axis(x, w) * (w / 2 - radius), axis(y, h) * (h / 2 - radius), axis(z, d) * (d / 2 - radius))
    bevel.set(Math.abs(x) === 1 ? x : 0, Math.abs(y) === 1 ? y : 0, Math.abs(z) === 1 ? z : 0)
    const edge = bevel.lengthSq() - 1
    bevel.setLength(radius * (1 + (edge ? 0.12 : 0.055) * noise - edge * Math.max(0, noise - 0.54) * 0.43))
    rest.add(bevel)
    points.setXYZ(i, rest.x, rest.y, rest.z)
  }
  const chipped = block.toNonIndexed()
  chipped.computeVertexNormals()
  return chipped
}

// A lode is a single split extrusion. Rings carry the rock's characteristic
// vertical cleavage, while angular breaks and variable cap heights interrupt it.
export function lode(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  sectors = 9,
  rings = 7,
  ledges = 0,
) {
  const rock = new T.CylinderGeometry(0.78, 1.22, 1, sectors, rings)
  const p = rock.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i)
    const base = x + 2.47 * z
    const fault = Math.cos(6.1 * a + 5.1 * c + base)
    const layer = Math.sin(19.4 * b + base + 1.7 * c)
    const step = Math.sin(21.8 * b + base + 0.53 * a)
    const cap = 1 - Math.max(0, b * 2) ** 4 * ledges * 0.36
    const scale =
      cap *
      (0.81 +
        0.19 * fault +
        0.12 * layer +
        0.082 * Math.sin(base + 9 * b + 7 * a + 21 * c) +
        ledges * (0.22 * step + 0.12 * Math.sin(7.3 * a + 6.1 * b)))
    const crown = 0.083 * fault + 0.084 * a + 0.054 * layer
    p.setXYZ(
      i,
      x + w * (a * scale + 0.31 * b * Math.cos(base)),
      y + h * (b + 0.44 + crown * (1 - ledges * 0.69) + ledges * 0.028 * Math.cos(21.8 * b + base)),
      z + d * (c * scale + b * 0.19 * Math.sin(base)),
    )
  }
  const g = rock.toNonIndexed()
  g.computeVertexNormals()
  return g
}

// Leave a straight route to the breach between the pump station and the
// unloading pad. The deep pressure vessels shield the flanks of the ore yard.
export const mineCover = [
  [-4.7, -2.9, 4.1, 1.16, 1.58],
  [5.93, 5.6, 3.9, 1.43, 1.66],
  [-10.9, 7.1, 2.3, 1.86, 4.6],
  [12.6, 9, 3.6, 1.27, 1.7],
  [-18.5, 5.1, 2.3, 1.8, 4.3],
  [18.4, 2.5, 3.1, 1.25, 1.6],
  [-17.6, 16.2, 4.4, 1.54, 1.5],
  [16.8, 18.6, 2.3, 1.76, 3.7],
  [-11.9, -17.4, 4.3, 1.41, 2],
  [13.9, -14.5, 2.4, 1.84, 4.1],
  [-6.6, 16.8, 2.1, 1.36, 3.3],
]

// Follow a horseshoe around the mine. At each cooling joint, cut into
// the cliff and round over both lips. Vary the dip of the successive
// lava flows independently of the joints. The last rows roll over the
// crest and return to ground on the far side, visible during approach.
export function escarpment(field: Float32Array, far: boolean) {
  const { abs, sin, cos, exp, min, max, tanh } = Math
  const noise = (u: number, v: number) => field[(Math.floor(u) & 511) + 512 * (Math.floor(v) & 511)]
  // Reserve enough rows to resolve the partly exposed far wall above the
  // mine. Allocate fewer vertices to the outer limbs and buried return.
  const ridge = new T.PlaneGeometry(2, 2, far ? 222 : 324, far ? 20 : 35)
  const { position: p, uv } = ridge.attributes
  for (let i = 0; i < p.count; i++) {
    // Concentrate columns above the portal rather than the valley mouth.
    const side = p.getX(i)
    const a = side * (1.62 + 0.74 * side * side)
    const x = a * 34 + (far ? 37 : 0)
    const row = (p.getY(i) + 1) * 0.5
    const t = min(1, row * 1.175)
    const back = max(0, (row - 0.851) * 6.72)
    const drift = x + 1.61 * sin(0.23 * x + t * 1.81) + 0.34 * sin(7 * t + x * 0.92)
    const fracture = abs(sin(0.91 * drift + 0.62 * sin(1.03 * drift)))
    const joint = exp(-4.9 * fracture)
    const chips = noise(9.1 * x, t * 243)
    const grain = noise(29.3 * drift, t * 137)
    // A diagonal fault emerges between two offset shelves behind the
    // portal. Recess the fractured channel and drop one side of the rim.
    const offset = x - (far ? 34.7 : -8.5)
    const fault = offset + 3.1 * (t - 0.6) + 0.44 * sin(t * 13.4)
    const width = far ? 1.33 : 1.63
    const ravine = exp(-((fault / width) ** 2))
    // Use a single crest height for each column so the undercut can
    // bend in depth without folding triangles back down onto the wall.
    const notch = exp(-(((offset + 1.56) / width) ** 2))
    const rise = 1.18 * sin(x * 0.29) + 0.85 * sin(0.62 * x + cos(x * 0.53))
    const peak = far
      ? 24.5 + 4.4 * tanh(rise) + 2.5 * cos(x * 0.48) + 2.8 * tanh(0.9 * (offset + 1.56))
      : 12 + 16 * (1 - exp(-(((x + 4) / 18) ** 2))) + 3.6 * tanh(rise) + 1.2 * cos(x * 0.86)
    const h = max(7, peak + 5.4 * noise(x * 9, 64) - 1.7 * exp(-5 * abs(sin(x * 1.42))) - 5.4 * notch)
    // Use a common elevation for the lower rows so each ledge runs
    // across multiple columns. Compress the rows only at the broken crown.
    const y = Math.min(t * 28 + (h - 28) * t ** 4, h * (0.38 + 0.62 * t)) + 0.36 * chips
    const layer = (far ? 1.16 : 1.72) * y - 0.38 * x + rise + 1.3 * grain + 0.63 * sin(drift)
    const lip = tanh(2.6 * sin(layer))
    const ledge = tanh(3.4 * cos(layer * 0.38 + x * 0.31 + 0.67 * sin(0.94 * x)))
    const shelf = tanh(1.42 * (y - 13.5 - rise - 2.3 * tanh(fault)))
    const overhang = shelf * (0.89 + 1.52 * cos(0.51 * x + rise * 0.55))
    const depth =
      1.61 * sin(0.32 * x + t) +
      1.21 * cos(0.72 * drift) +
      1.22 * grain -
      2.1 * joint +
      (1.17 + 0.53 * cos(x * 0.75)) * lip +
      1.17 * ledge +
      1.46 * chips +
      overhang -
      6.8 * ravine -
      t * t * 1.88
    const dx = sin(a)
    const dz = -cos(a)
    const radius = ((far ? 61 : 32) - min(5.6, depth) + 14 * back) / (dx ** 8 + dz ** 8) ** 0.125
    const level = (y - back ** 3 * h - 0.18 * lip) * T.MathUtils.smoothstep(2.36 - abs(a), 0, 0.23)
    p.setXYZ(i, dx * radius, level - 1.8, dz * radius)
    uv.setXY(i, x / 7.8, (y + 0.46 * rise + 0.23 * grain - x * 0.19) / 5.6)
  }
  ridge.computeVertexNormals()
  return fractureNormals(ridge, far ? 0.17 : 0.24)
}

// Preserve a little of each fracture plane without flat-shading every
// triangle. Cavity lighting uses the same normals as the mineral highlights.
function fractureNormals(g: T.BufferGeometry, weight: number) {
  const cut = g.toNonIndexed()
  const smooth = cut.attributes.normal
  cut.deleteAttribute('normal')
  cut.computeVertexNormals()
  const normal = cut.attributes.normal
  const v = new T.Vector3(),
    n = new T.Vector3()
  for (let i = 0; i < normal.count; i++) {
    v.fromBufferAttribute(smooth, i).lerp(n.fromBufferAttribute(normal, i), weight).normalize()
    normal.setXYZ(i, v.x, v.y, v.z)
  }
  return cut
}

// Cooling lobes with broad flat fractured ends, inset shelves and
// cross-cutting fissures. Concentrate tessellation near the landing zone.
export function outcrop(x: number, y: number, z: number, r: number, h: number, large: boolean) {
  const { sin, cos, abs, tanh, exp } = Math
  const sectors = large ? 42 : r > 1 ? 18 : 9
  const rows = large ? 29 : r > 1 ? 12 : 6
  const g = new T.CylinderGeometry(1, 1, 1, sectors, rows)
  const { position: p, uv } = g.attributes
  const seed = x * 4.73 + z * 1.66
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      t = p.getY(i) + 0.5,
      w = p.getZ(i)
    const a = Math.atan2(u, w)
    const fault = a * 4 + seed + 0.47 * sin(a * 3 + t * 2.6) + 0.25 * cos(8 * a - t)
    const split = exp(-5 * abs(sin(fault)))
    const fold = large ? 0.12 * sin(2 * a + 6.12 * t) + 0.04 * cos(5 * a + 3 * t) : 0
    const level = t + fold + 0.121 * u * cos(seed) - 0.056 * w + 0.011 * sin(a * 2 + seed + 3 * t)
    const flow = (large ? 12.26 : 29) * level + seed + 0.23 * sin(6 * a + 3.21 * t)
    const lip = tanh((large ? 2.16 : 5.8) * sin(flow))
    const chips = sin(11 * a + seed + 4 * t) * cos(13 * a + t * 21.3)
    const spall = sin(5 * a + 0.71 * seed + t * 2.6)
    const section = 1 / Math.max(0.8, (u ** 6 + w ** 6) ** (1 / 6))
    const broken = Math.max(0, sin(a + seed + 0.4) + 0.17 * spall) * t ** 2
    // The foreground joint widens where the two main flows meet.
    const fissure = large ? 0.27 * exp(-9 * abs(sin(a * 2 + 1.34 * t + 0.52 * cos(5 * t)))) : 0
    const radius =
      (1 - 0.21 * t - 0.29 * broken) *
      section *
      (1 +
        0.041 * spall +
        0.053 * chips -
        0.22 * split -
        fissure +
        (large ? 0.107 : 0.067) * lip +
        0.083 * sin(a * 3 + seed))
    const top = t + (0.105 * u * sin(seed) + 0.023 * spall - 0.03 * split) * t ** 2
    const v = top + 0.012 * chips - (large ? 0.026 : 0.007) * lip - 0.21 * broken ** 2
    p.setXYZ(
      i,
      x + r * (u * radius + 0.41 * (t - 0.49) * sin(seed)),
      y + h * v,
      z + r * (w * radius * 0.92 + t * 0.16 * cos(seed)),
    )
    if (i < (sectors + 1) * (rows + 1))
      uv.setXY(i, uv.getX(i) * Math.ceil(r * 1.8) + seed * 0.4, (h * level + 0.05 * w + seed) / 2.83)
  }
  g.computeVertexNormals()
  // The two sides of the UV cut lie at the same point in space.
  const normal = g.attributes.normal
  const average = new T.Vector3(),
    other = new T.Vector3()
  for (let row = 0; row <= rows; row++) {
    const start = row * (sectors + 1),
      end = start + sectors
    average.fromBufferAttribute(normal, start).add(other.fromBufferAttribute(normal, end)).normalize()
    for (const index of [start, end]) normal.setXYZ(index, average.x, average.y, average.z)
  }
  return fractureNormals(g, large ? 0.34 : 0.41)
}
