import { Euler, Quaternion, Vector3 } from 'three'
import { GALACTICA, GALACTICA_ROT, BASESTAR } from './shared'

const toLocal = new Quaternion().setFromEuler(new Euler(0.22, 0.18, -0.13)).invert()
const toCarrier = GALACTICA_ROT.clone().invert()
const local = new Vector3()

function section(x: number, y: number, width: number, height: number) {
  return (x / width) ** 2 + (y / height) ** 2 < 1
}

export function insideHull(point: Vector3): boolean {
  if (point.distanceToSquared(BASESTAR) < 610 ** 2) {
    local.subVectors(point, BASESTAR).applyQuaternion(toLocal)
    const dy = Math.abs(local.y)
    if (dy > 330) return false
    const r = dy < 68 ? 177 : dy < 206 ? 226 + (dy - 68) * 2.34 : dy < 231 ? 542 : 480 - 2.9 * (dy - 231)
    return local.x ** 2 + local.z ** 2 < r ** 2
  }
  const { y, z } = local.subVectors(point, GALACTICA).applyQuaternion(toCarrier)
  const x = Math.abs(local.x)
  if (x > 550 || Math.abs(y) > 177 || z < -895 || z > 895) return false
  if (z >= -450 && z <= 445) {
    const taper = Math.max(0, Math.abs(z) - 365)
    if (section(x - 445, y + 35, 98 - 0.67 * taper, 57 - 0.44 * taper)) return true
    if (
      x < 370 &&
      Math.abs(y - Math.min(63, 55 - (x - 232) * 0.51)) < 29 &&
      [-197, 0, 242].some(
        (station) => Math.abs(station + Math.sign(station) * Math.max(0, (x - 210) * 0.27) - z) < 42
      )
    )
      return true
  }
  if (z < -226) {
    const taper = Math.max(0, -z - 586, z + 410)
    return section(x, y, 240 - 0.58 * taper, 105 - 0.2 * taper)
  }
  if (z <= 443) return section(x, y, 117, 84)
  return section(x, y, 213, 127) || (z < 790 && section(x, y - 122, 94, 41))
}
