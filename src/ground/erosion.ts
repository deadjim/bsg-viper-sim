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

// A continuous basalt wall with columns eroded at their joints. Climb up the
// exposed face, roll across the broken rim, then close the rear for flyovers.
export function escarpment(field: Float32Array) {
  const sample = (u: number, v: number) => field[(Math.floor(u) & 511) + 512 * (Math.floor(v) & 511)]
  const ridge = new T.PlaneGeometry(2, 2, 212, 42)
  const p = ridge.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = 1 + p.getY(i)
    const x = 34 * u
    const t = Math.min(1, v * 0.59)
    const basalt = x + 0.51 * Math.sin(t * 3 + x * 0.27) + t * Math.sin(x * 0.21)
    const strata = sample(basalt * 6.6, t * 41)
    const chips = sample(x * 17, t * 149)
    const crown = sample(x * 5.6, 117) * 10 + sample(x * 14.9, 198) * 5
    const h = 11.8 + Math.abs(x) * 0.56 + 4.3 * Math.sin(x * 0.55) + 3.6 * Math.sin(x * 0.86) + crown
    const crack = Math.abs(Math.sin(basalt * 1.9 + Math.sin(0.71 * basalt)))
    const split = Math.exp(-crack * 5.1)
    const shelf = Math.tanh(Math.sin(t * 31 + basalt * 0.22 + strata * 4.7) * 4)
    const recess = Math.exp(-((x * x) / 101)) * Math.max(0, 1 - t * 1.7)
    const z =
      -31.7 +
      2.23 * Math.sin(x * 0.29) +
      1.52 * Math.sin(x * 0.81) +
      2.18 * strata +
      chips +
      shelf * 1.08 -
      3.13 * split -
      3.66 * recess
    const back = Math.max(0, (v - 1.69) / 0.31)
    p.setXYZ(
      i,
      x + strata * 0.25,
      (h - 3.7 * split) * t - 1.2 + chips * 0.81 + Math.sin(5 * t + x * 0.23) * 0.49 - back ** 3 * h,
      z - back * 6.6,
    )
  }
  ridge.computeVertexNormals()
  return ridge.toNonIndexed()
}

// Weathered runnels share vertices across each exposed seam. Cylindrical
// texture coordinates wrap the surface without hard projection changes.
export function outcrop(x: number, y: number, z: number, r: number, h: number, large: boolean) {
  const sectors = large ? 21 : 11,
    rows = large ? 19 : 9
  const g = new T.CylinderGeometry(0.74 + 0.13 * Math.sin(x), 1, h, sectors, rows)
  const p = g.attributes.position
  const seed = x * 4.73 + z * 1.66
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i) / h + 0.5,
      w = p.getZ(i)
    const a = Math.atan2(u, w)
    const joint = a + 0.097 * Math.sin(v * 3.71 + seed) + 0.08 * Math.cos(a * 3 + seed)
    const split = Math.exp(-7 * Math.abs(Math.sin(4 * joint + seed)))
    const ledge = Math.tanh(3.4 * Math.sin(v * 23.9 + seed + 2.6 * Math.sin(a)))
    const facet = 0.13 * Math.sin(a * 5 + seed) + 0.067 * Math.sin(joint * 11 + 3 * v)
    const flake = 0.036 * Math.sin(17 * a + seed + v * 11) * Math.cos(a * 3 + v * 32 + seed)
    const f = (1.16 + facet + 0.091 * ledge + flake - 0.296 * split) * (1 - 0.11 * v ** 7)
    p.setXYZ(
      i,
      x + r * (u * f + 0.62 * (v - 0.47) * Math.sin(seed)),
      y +
        h *
          (v +
            (0.115 * Math.sin(a * 3 + seed) + 0.16 * u * Math.cos(seed)) * v ** 3 +
            0.018 * Math.sin(a * 5 + v * 6.1) +
            flake * 0.36 -
            0.082 * split * v),
      z + r * (w * f + v * 0.21 * Math.cos(seed)),
    )
  }
  g.computeVertexNormals()
  const cut = g.toNonIndexed()
  // Keep the original longitudinal UV split and the planar endcaps.
  // Projecting the tilted crown radially would stretch its mineral seams.
  const uv = cut.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    if (i < sectors * rows * 6) {
      uv.setXY(i, u + seed * 0.061, (h * v + 0.073 * Math.sin(u * 6 * Math.PI + seed + v * 1.2) + y) / 3.6)
    } else {
      uv.setXY(i, u * r * 0.47, v * r * 0.47)
    }
  }
  cut.userData.wrap = true
  return cut
}
