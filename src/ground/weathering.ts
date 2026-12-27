import * as T from 'three'
import { rng } from '../models'

// A tileable, multi-scale noise field feeds sky, terrain and plume textures.
export function turbulence(rand: () => number, n = 512) {
  const sum = new Float32Array(n * n)
  for (let k = 4; k <= n; k *= 2) {
    const grid = Float32Array.from({ length: k * k }, () => rand() - 0.5)
    const intensity = 0.65 * (4 / k) ** 0.54
    for (let y = 0; y < n; y++) {
      const i = Math.floor((y * k) / n),
        dy = (y * k) / n - i,
        a = i * k,
        b = ((i + 1) % k) * k
      for (let x = 0; x < n; x++) {
        const j = Math.floor((x * k) / n),
          dx = (x * k) / n - j,
          l = (j + 1) % k
        sum[x + y * n] +=
          intensity *
          ((grid[a + j] * (1 - dx) + grid[a + l] * dx) * (1 - dy) +
            (grid[b + j] * (1 - dx) + grid[b + l] * dx) * dy)
      }
    }
  }
  return sum
}

// Albedo and surface relief are generated together. The red channel of the
// second texture is height, green is microsurface roughness. Both tile in UV.
const depth = {
  basalt: 0.13,
  ore: 0.17,
  sand: 0.033,
  sandstone: 0.072,
  casing: 0.077,
  inscription: 0.024,
  limestone: 0.083,
  scorch: 0.115,
  tile: 0.037,
  steel: 0.001,
  rust: 0.012,
  concrete: 0.078,
}
type Kind = keyof typeof depth
const cache = new Map<Kind, ReturnType<typeof generate>>()
// Once a pilot engages cruise, prepare one surface at a time in the
// gaps between flight frames. Only three immutable sets can be queued.
const prepared = new Set<string>()
export function preheat(planet: 'caprica' | 'kobol' | 'carillon') {
  if (prepared.has(planet)) return
  prepared.add(planet)
  const tasks: Kind[] =
    planet === 'caprica'
      ? ['tile', 'limestone', 'rust', 'scorch', 'concrete']
      : planet === 'kobol'
        ? ['sand', 'sandstone', 'rust', 'inscription', 'casing', 'scorch']
        : ['basalt', 'ore', 'rust', 'scorch']
  function run() {
    if (!tasks.length) return
    const prepare = () => {
      patina(tasks.shift()!)
      run()
    }
    if (window.requestIdleCallback) window.requestIdleCallback(prepare, { timeout: 400 })
    else window.setTimeout(prepare, 280)
  }
  run()
}

export function patina(kind: Kind) {
  if (!cache.has(kind)) cache.set(kind, generate(kind))
  return cache.get(kind)!
}

const N = 512
const index = (x: number, y: number) => (x & 511) + ((y & 511) << 9)
let field: Float32Array
const clamp = (v: number) => Math.max(0, Math.min(v, 1))

function generate(kind: Kind) {
  field ??= turbulence(rng(714))
  const random = rng(8002 + kind.length * 33)
  const ore = kind === 'ore'
  const basalt = kind === 'basalt' || ore
  const sand = kind === 'sand'
  const steel = kind === 'steel'
  const rust = kind === 'rust'
  const tile = kind === 'tile'
  const rock = kind === 'sandstone' || kind === 'inscription'
  const script = kind === 'inscription' ? chisel() : undefined
  const soot = kind === 'scorch'
  const cracks = new Float32Array(N * N)
  // Branching stress fractures. Paint across both edges of the repeating tile.
  function fracture(x: number, y: number, angle: number, length: number, width: number) {
    for (let i = 0; i < length; i++) {
      const size = width * (1 - (0.73 * i) / length)
      const r = Math.ceil(size)
      for (let v = -r; v <= r; v++)
        for (let u = -r; u <= r; u++) {
          const k = index(Math.floor(x) + u, Math.floor(y) + v)
          cracks[k] = Math.max(cracks[k], clamp(size + 0.3 - Math.hypot((x % 1) - u, (y % 1) - v)))
        }
      angle += (random() - 0.5) * (steel ? 0.03 : 0.46)
      if (!steel && random() < 0.06) {
        angle += random() - 0.5
        if (width > 0.95 && random() < 0.32)
          fracture(x, y, angle + (random() > 0.5 ? 1.1 : -1.1), length * 0.48, width * 0.58)
      }
      x = (x + Math.cos(angle) + N) % N
      y = (y + Math.sin(angle) + N) % N
    }
  }
  if (!sand) {
    const count = steel ? 160 : ore ? 14 : basalt ? 34 : tile ? 6 : 11
    for (let i = 0; i < count; i++) {
      fracture(
        random() * N,
        random() * N,
        random() * 6.28,
        12 + random() * (steel ? 75 : 230),
        steel ? 0.38 : ore ? 1.11 + random() * 1.81 : 0.53 + random() * 1.5,
      )
    }
  }
  const diffuse = new Uint8ClampedArray(N * N * 4)
  const packed = new Uint8ClampedArray(diffuse.length)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const k = x + N * y
      const low = field[k]
      const grit = field[index(x * 7, y * 7)]
      const pitting = field[index(x * 19, y * 19)]
      const grain = random() - 0.5
      const seam = cracks[k]
      const bedding = Math.sin((y * Math.PI) / 8 + 8 * low + 0.8 * grit)
      const damp = field[index(x * 4, y + low * 20)]
      const pit = clamp((-pitting + grain * 0.36 - 0.2) * 5)
      const stain = clamp(-low * 2.6 - damp * 1.2 - grit * 0.7 - 0.11)
      let value = 205 + 72 * low + 87 * grit + 63 * pitting + grain * 80 - 49 * pit - stain * 37
      let elevation = 155 + 51 * grit + 39 * pitting + grain * 33 - pit * 112
      let roughness = 208 + 65 * low + pit * 47 + grain * 24
      let oxide = 0
      let geode = 0
      if (sand) {
        const dune = field[index(x + 34 * low, y + 41 * low)]
        const crest = Math.sin((y * Math.PI) / 16 + 17 * dune + 0.76 * grit)
        const ripple = Math.sin((y * Math.PI) / 8 + 34 * dune + 1.52 * grit)
        const drifts = (0.41 + 0.36 * crest - 0.21 * ripple) * clamp(dune * 3.2 + 0.53)
        value = 192 + low * 38 + grit * 29 + grain * 57 + drifts * 67 - 33 * pit
        elevation = 119 + 35 * grit + grain * 32 + 97 * drifts
      } else if (tile) {
        const joint = Math.min(x % 128, y % 128)
        const inset = clamp(2.5 - joint + pitting * 3)
        if (((x >> 7) + (y >> 7)) % 2) value *= 0.31 + 0.25 * stain
        value = value * 0.92 - 81 * inset
        elevation = 160 + (elevation - 160) * 0.33 - inset * 123
        roughness = 65 + stain * 146 + grit * 95 + grain * 24 + inset * 130
      } else if (steel || rust) {
        oxide = rust ? clamp((stain * 0.64 + 0.39 * grit - 0.1) * 1.8) : 0
        value = 223 + low * 37 + grain * 33 + field[index(x, y * 83)] * 72 - oxide * 56
        elevation = 140 + grain * 24 + oxide * pitting * 187
        roughness = 165 + low * 108 + grain * 60 + oxide * 90
      } else if (basalt) {
        const fault = Math.abs(damp + 0.65 * low + 0.03 * pitting)
        const vein = clamp(1 - 73 * fault)
        roughness -= vein * 149
        const split = clamp(1 - 9 * fault)
        value += 8 * bedding + vein * 71 - 84 * split
        elevation -= 87 * split
        elevation += bedding * 20 + 63 * damp + vein * 32
        if (ore) {
          // Branching inclusions follow fractures; the surrounding cleavage
          // stays dull while the mica veins reflect bright parts of the sky.
          const fracture = clamp(1 - 31 * fault)
          const seamlets = clamp((seam - 0.27) * 1.6)
          geode =
            (0.91 * seamlets + 0.65 * fracture) * clamp(0.67 + grit * 1.41 + pitting * 0.91 + grain * 0.29)
          roughness -= 147 * geode
          elevation += geode * 77
        }
      } else if (kind === 'casing') {
        // Weather-worn fine limestone on the surviving pyramid courses.
        const course = Math.floor(y / 32)
        const edge = Math.min(y % 32, (x + course * 37) % 64)
        const gap = clamp(1.2 - edge + grit * 2.3)
        const block = field[index((x >> 6) * 57, course * 63)]
        value = 201 + low * 58 + grit * 47 + grain * 31 + block * 33 - 32 * pit - 39 * gap
        elevation = 128 + grit * 36 + grain * 19 - pit * 76 - gap * 96
      } else if (rock) {
        value += 7 * bedding + 8 * Math.sin((y * Math.PI) / 64 + low * 4.4) - stain * 9
        elevation += bedding * 11
        if (script) {
          const depth = script[k]
          const bevel = script[index(x - 2, y + 2)] - depth
          value = value * (1 - 0.73 * depth) + 42 * bevel
          elevation -= 181 * depth
          roughness += depth * 32
        }
      } else if (soot) {
        value -= 78 * clamp(0.5 - low + grit)
        oxide = clamp(low * 3.6)
      }
      value *= 1 - seam * (steel ? -0.48 : 0.72)
      value += 187 * geode
      const j = 4 * k
      diffuse[j] = value * (1 - 0.14 * geode)
      diffuse[j + 1] = value * (1 - oxide * 0.44)
      diffuse[j + 2] = value * (1 - oxide * 0.69)
      packed[j] = elevation - 135 * seam
      packed[j + 1] = roughness + seam * (ore ? 0 : 85)
      packed[j + 2] = 249 * geode
      diffuse[j + 3] = packed[j + 3] = 255
    }
  function texture(array: Uint8ClampedArray) {
    const map = new T.DataTexture(new Uint8Array(array.buffer), N, N)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.magFilter = T.LinearFilter
    map.minFilter = T.LinearMipmapLinearFilter
    map.generateMipmaps = true
    map.anisotropy = 4
    map.userData.cached = true
    map.needsUpdate = true
    return map
  }
  const map = texture(diffuse)
  const bumpMap = texture(packed)
  map.colorSpace = T.SRGBColorSpace
  return { map, bumpMap, roughnessMap: bumpMap, bumpScale: depth[kind] }
}

// Atlas of chisel strokes shared by lintel and monolith. Sample a narrow
// V section along each cut so the shadow and brightly bevelled lip rotate
// with the actual light and viewer. The masks are consumed by generate().
function chisel() {
  const cut = new Float32Array(N * N)
  for (let cell = 0; cell < 16; cell++) {
    const symbol = cell
    const mark = (left: number, bottom: number, w: number, h: number) => {
      const x0 = 128 * (cell % 4) + 64 + 217 * left
      const y0 = 128 * Math.floor(cell / 4) + 7 + 204 * bottom
      const dx = w * 217,
        dy = h * 204
      const length2 = dx * dx + dy * dy
      for (let y = Math.floor(y0 + Math.min(0, dy)) - 8; y <= y0 + Math.max(0, dy) + 8; y++) {
        for (let x = Math.floor(x0 + Math.min(0, dx)) - 8; x <= x0 + Math.max(0, dx) + 8; x++) {
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / length2)
          const k = index(x, y)
          const width = 7.4 + 2.5 * field[k] + 1.1 * field[index(11 * x, 11 * y)]
          const d = Math.hypot(x - x0 - t * dx, y - y0 - t * dy)
          cut[k] = Math.max(cut[k], clamp((width - d) * 0.26))
        }
      }
    }
    if (symbol >= 11) {
      // A finer, asymmetric hand for the long temple cartouches.
      const x = (symbol - 13) * 0.054
      mark(x, 0.46, -0.092, -0.22)
      mark(x - 0.092, 0.24, symbol % 2 ? 0.24 : 0.08, -0.14)
      mark(0.16, symbol % 2 ? 0.36 : 0.12, 0.02, 0.14)
      if (symbol < 14) mark(-0.21, 0.14, 0.02, 0.11)
      else mark(-0.17, 0.42, 0.11, -0.036)
    } else if (symbol === 7) {
      mark(-0.18, 0.14, 0.36, 0.26)
      mark(-0.18, 0.4, 0.36, -0.26)
      mark(-0.18, 0.09, 0.33, 0)
    } else if (symbol === 8) {
      mark(-0.16, 0.08, 0, 0.37)
      mark(-0.16, 0.08, 0.34, 0.18)
      mark(-0.16, 0.45, 0.34, -0.19)
    } else if (symbol === 9) {
      mark(-0.1, 0.31, 0, 0.11)
      mark(0.1, 0.31, 0, 0.11)
      mark(-0.18, 0.19, 0.37, 0)
      mark(-0.18, 0.19, -0.03, 0.12)
      mark(0.19, 0.19, 0.03, 0.12)
    } else if (symbol === 10) {
      mark(-0.19, 0.48, 0.1, -0.37)
      mark(0.19, 0.48, -0.1, -0.37)
      mark(-0.1, 0.11, 0.2, 0)
      mark(0, 0.11, 0, 0.33)
    } else if (symbol === 0) {
      mark(-0.21, 0.21, 0.21, 0.23)
      mark(0, 0.44, 0.21, -0.23)
      mark(-0.21, 0.21, 0.42, 0)
      mark(0, 0.21, 0, -0.17)
    } else if (symbol === 1) {
      mark(0.16, 0.46, 0, -0.39)
      mark(-0.17, 0.27, 0.33, -0.14)
      mark(-0.17, 0.27, 0, 0.16)
    } else if (symbol === 2) {
      for (let j = 0; j < 3; j++) mark(-0.21, j * 0.16 + 0.1, 0.33, 0.11)
    } else if (symbol === 3) {
      mark(-0.2, 0.12, 0.39, 0)
      mark(0, 0.12, 0, 0.26)
      mark(-0.12, 0.46, 0.24, 0)
    } else if (symbol === 4) {
      mark(-0.2, 0.1, 0.37, 0.39)
      mark(0.17, 0.49, 0, -0.4)
      mark(-0.17, 0.46, 0.17, 0)
    } else if (symbol === 5) {
      mark(-0.24, 0.4, 0.48, 0)
      mark(-0.12, 0.4, 0, -0.28)
      mark(0.12, 0.4, 0, -0.28)
    } else {
      mark(-0.24, 0.27, 0.22, 0.14)
      mark(-0.02, 0.41, 0.28, -0.14)
      mark(-0.24, 0.27, 0.22, -0.14)
      mark(-0.02, 0.13, 0.28, 0.14)
    }
  }
  return cut
}
