import { MathUtils } from 'three'
import type { Planet } from './brief'

const { sin, cos, hypot, max } = Math

// Wind piles sand against the western faces and trails away to the east.
// These dunes belong to the collision surface, including the boot probes.
const dunes = [
  [-9.9, 2.4, 1.08, 5.5, 1.71],
  [9.9, -0.6, 1.43, 6, 1.86],
  [-14.5, -8, 1.28, 6.7, 2.54],
  [6.9, -13.5, 1.68, 7, 2.13],
  [-5.9, -11.9, 0.95, 4.5, 1.51],
  [-11, 8, 0.86, 5.5, 1.62],
]
export function lee(x: number, z: number) {
  let sand = 0
  for (const [a, b, peak, length, width] of dunes) {
    const u = x - a
    if (u < -4 || u > length * 1.8) continue
    const v = (z - b + u * 0.32 + 0.27 * sin(1.31 * u + b)) / width
    sand += peak * Math.exp(-((u / (u < 0 ? 1.67 : length)) ** 2 + v * v))
  }
  return sand
}

export function terrainHeight(planet: Planet) {
  const cap = planet === 'caprica',
    desert = planet === 'kobol'
  return (x: number, z: number) => {
    const slope = MathUtils.smoothstep(max(Math.abs(x) * 1.24, -z, z * 0.97), 7, 20)
    const terrain = cap
      ? slope * 1.4
      : desert
        ? slope * 2.4 +
          lee(x, z) +
          0.134 * cos(x * 0.51 + z * 0.31) +
          0.16 * sin(x * 0.64 - z * 0.33 + sin(x * 0.77)) +
          0.105 * cos(z * 0.97 + sin(x * 0.74)) +
          0.039 * sin(z * 2.2 + x * 0.92 + cos(z * 0.73))
        : slope * 2.1 + 0.18 * sin(x * 0.52 + z * 0.4) + 0.27 * cos(z * 0.37)
    // Keep the entire undercarriage footprint level on every planet.
    const approach = hypot(max(0, -x, x - 9), max(0, 8 - z, z - 21))
    return 1 + (terrain - 1) * MathUtils.smoothstep(approach, 0, desert ? 5.8 : 4.6)
  }
}
