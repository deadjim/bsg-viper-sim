import * as T from 'three'
import { Room } from './kit'
import { cabins, door, plan, labels, type Area } from './plan'

const both = [-1, 1],
  quarter = Math.PI / 2
const frame = 0x767776,
  sand = 0xa19c8c,
  graphite = 0x383b3d
export function back(r: Room, id: Area) {
  const { w, h, d } = plan[id]
  const z = d / 2
  for (const s of both) {
    const span = (w - 3.2) / 2
    const n = Math.ceil(span / 2.55),
      b = span / n
    for (let i = 0; i < n; i++) {
      const x = s * (1.6 + (i + 0.5) * b)
      r.box(x, h * 0.5, z, b - 0.012, h, 0.19, frame)
      r.box(x, 1.7, z - 0.1, b - 0.15, 2.83, 0.13, sand, 0.062)
      r.box(x, 0.22, z - 0.135, b - 0.06, 0.34, 0.16, 'dark')
      r.box(x, 2.41, z - 0.17, b * 0.73, 0.78, 0.05, 'dark')
      for (let j = 0; j < 8; j++) r.box(x, 2.1 + 0.09 * j, z - 0.217, b * 0.69, 0.037, 0.082, 0x63605a, 0.006)
      for (let j = 0; j < 3; j++) r.box(x, 0.47 + j * 0.081, z - 0.18, b * 0.65, 0.035, 0.04, graphite, 0)
      if (i % 2 === 0) {
        r.box(x, 3.32, z - 0.16, b * 0.62, 0.27, 0.23, 'dark')
        r.box(x, 3.32, z - 0.285, b * 0.53, 0.11, 0.046, r.glow(0xffdeb1, 2))
      }
      if (h > 5) {
        r.box(x, h * 0.5 + 1.9, z - 0.15, b - 0.11, h - 4, 0.15, 0x626462)
        for (let j = 0; j < 12; j++) r.box(x, 4.2 + 0.23 * j, z - 0.245, b - 0.3, 0.15, 0.09, 0x484843)
      }
    }
  }
  r.box(0, (h + 3.2) / 2, z, 3.21, h - 3.2, 0.2, frame)
  r.box(0, 3.5, z - 0.18, 3.15, 0.46, 0.22, 'dark')
  r.sign('TRANSIT   /   DECK 07', 0, 3.5, z - 0.3, 2.91, 0.32, '#e1ab68').rotation.y = Math.PI
}
export interface Hatch {
  id: Area
  x: number
  z: number
  leaves: T.Group[]
}
export function corridor(r: Room) {
  const warm = r.glow(0xffc175, 2.4),
    cool = r.glow(0x9edcff, 1.65)
  const hatches: Hatch[] = []
  for (const id of cabins) {
    const { x, z } = door(id)
    const arch = r.group(x, 0, z - 47, plan[id].yaw)
    const hatch: Hatch = { id, x, z, leaves: [] }
    hatches.push(hatch)
    for (const s of both) {
      const leaf = r.group(s * 0.8, 0, 0, 0, arch)
      leaf.userData.dynamic = true
      hatch.leaves.push(leaf)
      r.box(0, 1.57, 0, 1.6, 3.14, 0.12, 0x767672, 0.045, leaf)
      for (const face of both) {
        r.box(0, 1.05, face * 0.07, 1.32, 1.64, 0.045, 'dark', 0.055, leaf)
        for (let j = 0; j < 12; j++)
          r.box(0, 0.32 + 0.13 * j, face * 0.096, 1.29, 0.099, 0.055, frame, 0.012, leaf)
        r.box(0, 2.32, face * 0.07, 0.88, 0.58, 0.09, graphite, 0.065, leaf)
        r.box(0, 2.32, face * 0.12, 0.73, 0.42, 0.02, 0x212b30, 0.01, leaf)
      }
      r.box(-s * 0.74, 1.57, 0, 0.086, 3.14, 0.24, graphite, 0.009, leaf)
      r.box(s * 1.65, 1.61, 0, 0.38, 3.22, 0.55, 'dark', 0.045, arch)
      r.box(s * 1.68, 1.61, 0.28, 0.25, 3.22, 0.1, frame, 0.015, arch)
      r.box(s * 1.46, 1.62, 0.21, 0.048, 2.28, 0.06, cool, 0.005, arch)
      r.box(s * 1.31, 2.88, 0.22, 0.26, 0.89, 0.27, frame, 0.025, arch).rotation.z = s * 0.76
      for (const k of [0, 1]) {
        const x = s * (1.81 + k * 0.083)
        r.cyl(x, 2.45, 0.21, 0.029, 1.69, k ? 'brass' : 'steel', 10, arch)
        for (let j = 0; j < 3; j++) r.cyl(x, 1.82 + j * 0.49, 0.21, 0.042, 0.066, graphite, 8, arch)
      }
      r.box(s * 1.73, 1.42, 0.37, 0.31, 0.59, 0.16, 'dark', 0.018, arch)
      for (let j = 0; j < 4; j++)
        r.box(
          s * 1.73,
          1.24 + 0.112 * j,
          0.46,
          0.19,
          0.065,
          0.019,
          j === 3 ? warm : j === 0 ? cool : frame,
          0.004,
          arch,
        )
    }
    r.box(0, 3.32, 0, 3.7, 0.58, 0.62, graphite, 0.05, arch)
    r.sign(labels[id].toUpperCase(), 0, 3.32, 0.32, 3.18, 0.39, '#e89350', '#19191a', arch)
    r.box(0, 3.01, 0.095, 2.17, 0.06, 0.14, warm, 0.01, arch)
    if (x === 0) {
      for (const s of both) r.box(s * 2.24, 2, 0, 1.12, 4.1, 0.2, frame, 0.03, arch)
      r.box(0, 3.81, 0, 3.6, 0.6, 0.2, frame, 0.03, arch)
    }
  }
  r.box(0, -0.12, 0, 5.32, 0.22, 40.2, 'deck', 0)
  r.box(0, 4.12, 0, 5.38, 0.18, 40, 'dark', 0)
  for (const s of both) {
    r.box(s * 1.58, 0.003, 0, 0.46, 0.019, 40, 'grate', 0)
    r.box(s * 1.297, 0.004, 0, 0.063, 0.012, 40, 0xb27c3a, 0)
    for (let j = 0; j < 3; j++)
      r.cyl(s * (0.55 + j * 0.16), 3.84, 0, 0.068, 40, j === 0 ? 'brass' : 'steel', 10).rotation.x = quarter
  }
  for (let i = 0; i < 20; i++) {
    const z = -19 + i * 2
    r.box(0, 3.87, z, 1, 0.27, 1.93, 0x494b48)
    r.box(0, 3.7, z, 0.76, 0.13, 1.64, 0x2d2f31)
    for (const s of both) {
      r.box(s * 0.205, 3.622, z, 0.32, 0.047, 1.43, i % 3 !== 0 ? r.glow(0xffe3b7, 1.68) : cool, 0.018)
      if (Math.abs(z + 6) < 2 || (Math.abs(z - 10) < 2 && s === 1)) {
        r.box(s * 2.61, 3.65, z, 0.16, 0.91, 2, frame)
        r.box(s * 2.61, 1.62, z + (z === -5 || z === 11 ? 0.85 : -0.85), 0.17, 3.26, 0.33, frame)
        continue
      }
      const g = r.group(s * 2.63, 0, z, -s * quarter)
      r.box(0, 1.99, 0, 2, 4, 0.125, graphite, 0.01, g)
      r.box(0, 1.38, 0.092, 1.92, 2.63, 0.16, i % 3 === 2 ? 0x88877f : sand, 0.054, g)
      r.box(0, 3.17, 0.43, 1.94, 1.38, 0.155, 0x8b8b81, 0.03, g).rotation.x = 0.62
      r.box(0, 0.48, 0.21, 1.84, 0.84, 0.13, 0x63645c, 0.04, g).rotation.x = -0.22
      const access = (i + (s === 1 ? 0 : 2)) % 4 === 0
      const trim = access ? 0x706858 : frame
      // Recess the louvers behind a sloping metal lip. Service bays have a
      // smaller removable plate with an engraved number and quarter-turn locks.
      r.box(0, 1.947, 0.182, 1.62, 0.903, 0.061, 0x171b1e, 0.022, g)
      r.box(0, 2.42, 0.247, 1.85, 0.363, 0.162, sand, 0.032, g).rotation.x = 0.39
      r.box(0, 1.433, 0.219, 1.76, 0.222, 0.123, trim, 0.025, g).rotation.x = -0.23
      for (const end of both) {
        r.box(0.814 * end, 1.93, 0.232, 0.112, 0.93, 0.169, trim, 0.015, g)
        for (let k = 0; k < 7; k++) {
          r.cyl(0.814 * end, 1.562 + k * 0.123, 0.317, 0.018, 0.026, graphite, 6, g).rotation.x = quarter
        }
      }
      if (access) {
        r.box(0, 1.914, 0.221, 1.451, 0.661, 0.106, frame, 0.03, g)
        r.box(-0.38, 1.941, 0.284, 0.55, 0.367, 0.024, graphite, 0.015, g)
        r.sign('DC   /   07', -0.38, 1.941, 0.301, 0.504, 0.148, '#756048', '#ebd5ad', g)
        for (let j = 0; j < 5; j++) r.box(0.32, 1.769 + j * 0.086, 0.281, 0.614, 0.034, 0.025, graphite, 0, g)
        for (const x of [-0.66, 0.66])
          for (const y of [1.668, 2.16]) r.cyl(x, y, 0.286, 0.027, 0.023, 'brass', 8, g).rotation.x = quarter
      } else {
        for (let j = 0; j < 8; j++)
          r.box(0, 1.612 + j * 0.082, 0.22, 1.488, 0.041, 0.065, 0x78766f, 0.007, g).rotation.x = -0.47
      }
      const length = access ? 0.65 : i % 3 === 0 ? 1.28 : 1.615
      r.box(0, 0.917, 0.185, 1.84, 0.16, 0.084, graphite, 0.012, g)
      r.box(0, 0.917, 0.235, length, 0.044, 0.031, i % 4 === 0 ? cool : warm, 0.008, g)
      if (i % 5 === 1) {
        r.box(0.38, 1.1, 0.28, 0.35, 0.94, 0.21, 'rubber', 0.04, g)
        r.cyl(0.38, 1.09, 0.47, 0.128, 0.72, 0xa43123, 18, g)
        r.cyl(0.38, 1.49, 0.47, 0.067, 0.11, 'brass', 12, g)
        r.box(0.35, 1.58, 0.47, 0.26, 0.042, 0.075, 'dark', 0.008, g)
        r.cyl(0.38, 1.19, 0.47, 0.13, 0.14, 0xc0b5a3, 18, g)
        r.cyl(0.19, 1.2, 0.46, 0.023, 0.57, 'rubber', 8, g)
      }
    }
    if (i % 2 === 0) {
      for (const s of both) {
        for (const [w, depth, color] of [
          [0.42, 0.36, graphite],
          [0.32, 0.406, frame],
          [0.155, 0.42, 0x929185],
        ]) {
          r.box(s * 2.34, 1.28, z, w, 2.58, depth, color)
          r.box(s * 1.86, 3.09, z, w, 1.55, depth, color).rotation.z = s * 0.695
        }
        for (let j = 0; j < 12; j++)
          for (const t of both)
            for (const k of both)
              r.cyl(
                2.34 * s + 0.106 * k,
                0.16 + j * 0.205,
                z + t * 0.218,
                0.027,
                0.024,
                'dark',
                6,
              ).rotation.x = quarter
        r.box(s * 2.34, 0.24, z, 0.51, 0.5, 0.51, graphite)
        r.box(s * 2.34, 2.5, z, 0.45, 0.17, 0.428, 'brass')
      }
      r.box(0, 3.72, z, 2.89, 0.28, 0.38, frame)
      r.box(0, 3.57, z, 2.77, 0.062, 0.42, graphite)
      r.box(0, 0.011, z, 3.94, 0.012, 0.033, graphite, 0)
      r.light(
        i % 8 === 0 ? -0.45 : 0.75,
        3.18,
        z + 1,
        i % 6 === 0 ? 0xb5d7ff : 0xffe1bd,
        i % 8 === 2 ? 6 : 11,
        5.2,
      )
    }
  }
  for (const z of [-11, 1, 15])
    for (const s of both) {
      const g = r.group(0, 0, z, s === 1 ? 0 : Math.PI)
      const line = s === 1 ? 'LANDING BAY   ↑' : 'MAIN BRIDGE   ↑'
      const side = (s === 1 ? z > 10 : z > -6) ? 'LOUNGE' : 'READY'
      const sub =
        z === 15 && s < 0
          ? 'FORWARD  /  CORE COMMAND'
          : z === -11 && s > 0
            ? 'AFT   /   VIPER RECOVERY'
            : side === 'LOUNGE'
              ? s === 1
                ? 'LOUNGE  →'
                : '←  LOUNGE'
              : s === 1
                ? '←  LAUNCH    •    READY  →'
                : '←  READY    •    LAUNCH  →'
      r.box(0, 3.18, 0.22, 2.86, 0.73, 0.12, graphite, 0.035, g)
      r.sign(line, 0, 3.33, 0.29, 2.64, 0.307, '#e6ab65', '#211e1b', g)
      r.sign(sub, 0, 3.01, 0.29, 2.64, 0.26, '#283539', '#cde9ed', g)
    }
  return hatches
}
