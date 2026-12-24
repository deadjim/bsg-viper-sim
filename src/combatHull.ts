import { Euler, Quaternion, Vector3 } from 'three'
import { GALACTICA, BASESTAR } from './shared'

// Match the Basestar's pose in Space.
const toLocal = new Quaternion().setFromEuler(new Euler(0.22, 0.18, -0.13)).invert()
const local = new Vector3()

// Interior hit volumes. Heights and half-widths follow the major sections of
// the capital ship meshes, leaving protruding surface details clear for flybys.
function section(x: number, y: number, width: number, height: number) {
  return (x / width) ** 2 + (y / height) ** 2 < 1
}

export function insideHull(point: Vector3): boolean {
  const z = point.z - GALACTICA.z
  if (z < -893 || z > 905) {
    if (point.distanceToSquared(BASESTAR) > 610 ** 2) return false
    local.subVectors(point, BASESTAR).applyQuaternion(toLocal)
    const dy = Math.abs(local.y)
    if (dy > 330) return false
    const r = dy < 68 ? 177 : dy < 206 ? 226 + (dy - 68) * 2.34
      : dy < 231 ? 542 : 480 - 2.9 * (dy - 231)
    return local.x ** 2 + local.z ** 2 < r ** 2
  }
  const x = Math.abs(point.x - GALACTICA.x)
  const y = point.y - GALACTICA.y
  if (x > 710 || Math.abs(y) > 190) return false

  if (z >= -620 && z <= 606) {
    const taper = Math.max(0, Math.abs(z) - 336)
    if (section(x - 590, y, 105 - 0.15 * taper, 65 - 0.09 * taper)) return true
  }
  // The two pairs of pylons support both flight pods.
  if (x < 545 && Math.abs(Math.abs(z) - 274) < 60 && Math.abs(y + 6) < 27) return true

  if (z < -316) {
    if (z < -450 && z > -810 && section(x, y - 84, 115, 40)) return true
    if (z < -505 && z > -695 && section(x, y - 125, 53, 52)) return true
    const taper = Math.max(0, -z - 693, z + 510)
    return section(x, y, 232 - 0.63 * taper, 96 - 0.26 * taper)
  }
  if (z < 419) return section(x, y, 132, 82)
  if (z <= 863) return section(x, y, 218, 98)
  return section(x - 146, Math.abs(y) - 47, 37, 37) || section(x - 51, Math.abs(y) - 47, 37, 37)
}
