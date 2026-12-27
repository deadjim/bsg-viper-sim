import * as T from 'three'
import type { Planet } from './brief'

// A distant light probe in latitude/longitude. Three filters this linear HDR
// texture into its PMREM mip chain on the first physical draw for each world.
// Near lights (muzzle, sun, burning wreckage) still come from the scene.
const skies = new Map<Planet, T.DataTexture>()
export function chromeEnvironment(planet: Planet = 'caprica') {
  const known = skies.get(planet)
  if (known) return known
  const w = 512,
    h = w / 2
  const pixels = new Uint16Array(w * h * 4)
  const desert = planet === 'kobol',
    mine = planet === 'carillon'
  const sky = desert ? [0.23, 0.33, 0.51] : mine ? [0.21, 0.18, 0.31] : [0.082, 0.126, 0.196]
  const ground = desert ? [0.49, 0.28, 0.115] : mine ? [0.054, 0.033, 0.029] : [0.045, 0.051, 0.075]
  const horizon = desert ? [1.22, 1.06, 0.79] : mine ? [0.93, 0.25, 0.14] : [0.37, 0.51, 0.75]
  const { sin, cos, abs, exp, max } = Math
  for (let x = 0; x < w; x++) {
    const a = (2 * Math.PI * x) / w
    const ridge = sin(3 * a) * 0.052 + cos(9 * a) * 0.04 + sin(50 * a) * 0.008
    const block = Math.floor(x / 14)
    const roof = mine
      ? 0.66 + ridge + sin(45 * a) * 0.014
      : desert
        ? 0.55 + ridge * 0.35 + max(0, 0.21 - 0.075 * abs((x % 109) - 51))
        : 0.67 + 0.11 * sin(block * 19.83) + ridge * 0.68
    // A few broad walls and isolated pools of warmth interrupt the
    // reflection. Stagger the roof breaks and half-buried street lamps.
    const portal = abs(cos(a * 2 + 0.54) + 0.4 * sin(a * 5))
    const wreck = max(0, cos(a * 3 + 0.4 * sin(a * 7) - 0.48)) ** 14
    for (let y = 0; y < h; y++) {
      const v = y / h
      const haze = exp(-9 * abs(v - 0.51))
      const shade = abs(sin(8 * v + a) + 0.5 * sin(7 * a - v * 23))
      const sun = exp(-0.22 * ((x - 69) ** 2 + (y - 177) ** 2)) * (desert ? 120 : 45)
      const fire = desert
        ? 0
        : wreck *
          exp(-abs(v - 0.43 - 0.04 * sin(a * 24)) * 16) *
          (3.5 + 4 * shade + 2.1 * sin(83 * a + 0.3 * y))
      const foot = 0.385 + ridge * 0.3
      const inWall = v > foot && v < roof && portal > 0.12
      // Narrow strip lights, chipped window frames and the occasional
      // open slice of sky. Keep most of the architecture in silhouette.
      const edging = x % 14 === 0 || y % 10 === 0
      const lit = x % 14 < 6 && y % 29 < 4 && sin(block * 52 + y) > 0.8
      const strip =
        (portal > 0.24 && portal < 0.265 && v > 0.47 && v < roof && sin(a * 5) > 0.12) ||
        (Math.abs(v - roof) < 0.005 && shade > 1.06 && !desert)
      const glint =
        29 * exp(-0.053 * ((x - 357) ** 2 + (y - 138) ** 2)) +
        9 * exp(-0.028 * ((x - 411) ** 2 + (y - 105) ** 2))
      const practical = glint + (strip ? 4 : inWall && !desert && lit ? 0.73 : 0)
      const start = (y * w + x) * 4
      for (let c = 0; c < 3; c++) {
        let radiance =
          v < 0.5
            ? ground[c] * (0.13 + shade * 0.69) * (v < 0.27 ? 0.42 : 1)
            : sky[c] * (0.087 + shade * 0.47) + horizon[c] * haze
        if (inWall) radiance = ground[c] * (edging ? 0.31 : 0.026 + 0.051 * shade)
        const bounce = 0.54 * max(0, sin(4 * a - 0.7)) ** 3 * exp(-abs(v - 0.33) * 10)
        radiance +=
          (practical + bounce) * (0.86 + c * 0.1) + sun + fire * (c === 0 ? 0.87 : c === 1 ? 0.19 : 0.033)
        pixels[start + c] = T.DataUtils.toHalfFloat(radiance)
      }
      pixels[start + 3] = T.DataUtils.toHalfFloat(1)
    }
  }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.HalfFloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.userData.cached = true
  map.needsUpdate = true
  skies.set(planet, map)
  return map
}

function scratches() {
  const n = 512
  let seed = 729
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, n, n)
  for (let i = 0; i < 1140; i++) {
    const x = n * rand(),
      y = n * rand(),
      len = 1 + rand() ** 4 * 125
    const a = rand() < 0.55 ? rand() * 0.058 : rand() * Math.PI
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.08 + 0.8 * rand() ** 2) + ')'
    ctx.lineWidth = 0.4 + rand() * 0.93
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + len * Math.cos(a), y + len * Math.sin(a))
    ctx.stroke()
  }
  const wear = ctx.getImageData(0, 0, n, n).data
  const polish = new Uint8Array(n * n * 4)
  const steel = new Uint8Array(n * n * 4)
  const relief = new Uint8Array(n * n * 4)
  const { sin, cos } = Math
  for (let y = 0; y < n; y++) {
    const brushing = (rand() - 0.5) * 0.14
    for (let x = 0; x < n; x++) {
      const u = (x * Math.PI) / 256,
        v = (y * Math.PI) / 256
      const dust =
        0.16 * sin(3 * u + cos(4 * v)) * cos(5 * v + sin(3 * u)) +
        0.125 * sin(23 * u + 2 * cos(13 * v)) * sin(11 * v - 3 * cos(15 * u)) +
        0.12 * (rand() - 0.5)
      const k = (y * n + x) * 4
      const scratch = Math.min(1, (1.4 * wear[k]) / 255 + (rand() > 0.995 ? 0.5 : 0))
      const wearLevel = brushing + dust + 1.35 * scratch
      for (let i = 0; i < 3; i++) {
        steel[k + i] = Math.min(255, 188 + 176 * wearLevel)
        polish[k + i] = Math.min(255, 218 + 68 * dust - 148 * scratch)
      }
      relief[k] = 137 + 65 * dust + 17 * brushing - 98 * scratch
      relief[k + 1] = Math.min(255, 118 + 117 * wearLevel)
      relief[k + 2] = 0
      steel[k + 3] = polish[k + 3] = relief[k + 3] = 255
    }
  }
  function texture(data: Uint8Array) {
    const t = new T.DataTexture(data, n, n)
    t.userData.cached = true
    t.generateMipmaps = true
    t.magFilter = T.LinearFilter
    t.minFilter = T.LinearMipmapLinearFilter
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 2
    t.needsUpdate = true
    return t
  }
  return { polish: texture(polish), steel: texture(steel), relief: texture(relief) }
}

export const wear = scratches()
