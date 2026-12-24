import * as T from 'three'
import type { State } from './shared'
import { EXIT } from './shared'
import { Metal } from './cockpitMetal'

const pitch = 12
const radius = 11
const span = radius * Math.tan(Math.PI / 8)
const steel = 0x4d5d74,
  edge = 0x7e95a5,
  black = 0x101821
const white = 0xb5dcff,
  amber = 0xff8024

function section() {
  const shell = new Metal(),
    lamps = new Metal(),
    alarms = new Metal()
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const frame = new T.Matrix4().makeRotationZ(angle)
    frame.setPosition(-radius * Math.sin(angle), radius * Math.cos(angle), 0)
    shell.frame = lamps.frame = alarms.frame = frame
    // Wall panels, cable trays and transverse ribs.
    shell.box(0x1e2a37, 0, 0.32, 0, span * 2 + 0.4, 0.6, pitch)
    for (let k = -1; k <= 1; k++) {
      const x = k * 2.86
      for (let j = -1; j <= 1; j++) {
        shell.box((k + j + i) % 2 ? 0x283643 : 0x374456, x, -0.04, j * 3.68, 2.76, 0.25, 3.59)
        shell.box(0x23313d, x + 1.04, -0.175, j * 3.68, 0.044, 0.04, 3.55)
      }
    }
    shell.box(0x182430, 0, -0.42, -5.4, span * 2, 0.85, 1.2)
    shell.box(steel, 0, -0.66, -5.28, span * 2 - 0.3, 0.87, 0.7)
    shell.box(0x2f3e4b, 0, -0.69, -4.91, span * 2 - 0.4, 0.6, 0.18)
    shell.box(edge, 0, -1.1, -4.95, span * 2 - 0.6, 0.055, 0.1)
    shell.box(black, 0, -0.74, -4.79, span * 2 - 0.82, 0.2, 0.06)
    for (const s of [-1, 1]) {
      shell.box(black, 3.66 * s, -0.54, 0, 0.89, 0.82, pitch)
      for (let j = -1; j <= 1; j++) {
        shell.box(j === 1 ? edge : steel, s * (3.63 + 0.25 * j), -0.98, 0, 0.17, 0.25, pitch)
      }
      shell.box(0x394855, 3.58 * s, -0.9, -5.26, 1.06, 0.87, 1.18)
      shell.box(0x182331, 3.58 * s, -1.32, -5.26, 0.88, 0.18, 0.95)
      shell.box(edge, 3.58 * s, -1, -4.67, 0.66, 0.2, 0.035)
      // Recessed rectangular work lamps on each facet.
      const x = (i % 2 ? 2.34 : 2.55) * s
      shell.box(black, x, -0.35, 0.54, 0.97, 0.46, 9.74)
      shell.box(edge, x, -0.57, 0.54, 0.73, 0.09, 9.36)
      const warm = i % 2 ? s * Math.sin(angle * 2) > 0 : i === 4
      for (let j = -1; j <= 1; j++)
        lamps.box(
          warm ? amber : white,
          x,
          -0.63,
          0.54 + 3.15 * j,
          warm ? 0.29 : 0.33,
          0.11,
          2.98,
          0,
          warm ? 2.3 : 1.9
        )
      lamps.box(i % 2 ? amber : white, s * 2.05, -0.76, -4.71, 1.69, 0.095, 0.08, 0, 1.6)
      shell.disc(0xa8b5bb, 3.7 * s, -0.88, -4.63, 0.08, 0.1, true)
    }
    shell.box(black, 0, -0.27, 0, 2.51, 0.33, 7.62)
    for (let j = -6; j <= 6; j++) shell.box(0x2f4356, 0, -0.46, j * 0.57, 2.26, 0.28, 0.21)
    if (i === 2 || i === 6) {
      shell.box(black, 0, -0.72, -4.71, 1.68, 0.6, 0.4)
      alarms.box(0xff1710, 0, -0.78, -4.45, 1.38, 0.39, 0.23)
      for (let j = -2; j <= 2; j++) {
        lamps.box(0xff670b, 0.33 * j, -0.21, -4.72, 0.19, 0.09, 0.08)
      }
    } else {
      shell.box(steel, 0, -0.72, -4.73, 1.54, 0.55, 0.17)
      for (let j = -2; j <= 2; j++) {
        shell.box(i % 2 ? 0xd99726 : black, 0.29 * j, -0.72, -4.63, 0.13, 0.48, 0.05, -0.43)
      }
    }
  }
  return [shell.mesh(), lamps.mesh(true), alarms.mesh(true)]
}

// On fill-rate limited devices, bake all wall relief into a repeating atlas.
// Keep raised ribs and the pulsing side markers in 3D so close flybys retain parallax.
function linedBore() {
  const atlas = document.createElement('canvas')
  atlas.width = 2048
  atlas.height = 672
  const c = atlas.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  for (let row = 0; row < 4; row++) {
    c.save()
    c.translate(row * 512, 0)
    c.beginPath()
    c.rect(0, 0, 512, 672)
    c.clip()
    rect('#152336', 0, 0, 512, 672)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) {
        rect((j + k) % 2 ? '#344255' : '#293848', 14 + 162 * j, 7 + 201 * k, 157, 197)
        rect('#53627a', 14 + 162 * j, 7 + 201 * k, 157, 2)
        rect('#152336', 144 + 162 * j, 7 + 201 * k, 3, 197)
      }
    rect('#0c131f', 185, 94, 142, 433)
    for (let j = 0; j < 13; j++) {
      rect('#34465c', 193, 110 + 32 * j, 126, 14)
      rect('#68788b', 193, 110 + 32 * j, 126, 3)
    }
    for (const sign of [-1, 1]) {
      const x = 256 + sign * 138
      const warm = row === 3 || (row === 1 && sign === 1) || (row === 2 && sign === -1)
      for (let j = -1; j <= 1; j++) {
        const rail = 256 + sign * 205 + 14 * j
        rect('#0d1725', rail - 7, 0, 14, 672)
        rect('#536981', rail - 6, 0, 10, 672)
        rect('#92a5b5', rail - 6, 0, 3, 672)
      }
      rect('#0f1621', x - 29, 20, 58, 546)
      rect('#738598', x - 21, 30, 42, 526)
      c.shadowColor = warm ? '#ff751f' : '#b4d8ff'
      c.shadowBlur = 36
      for (let j = 0; j < 3; j++) rect(warm ? '#ffc261' : '#def0ff', x - 10, 37 + j * 177, 20, 166)
      c.shadowBlur = 0
      rect('#aabccd', x - 16, 40, 3, 510)
    }
    rect('#0b121d', 0, 603, 512, 69)
    rect('#506278', 0, 606, 512, 39)
    rect('#acbcca', 0, 606, 512, 4)
    c.restore()
  }
  const texture = new T.CanvasTexture(atlas)
  texture.wrapT = T.RepeatWrapping
  texture.colorSpace = T.SRGBColorSpace
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const ribs = new Metal()
  const count = Math.ceil(EXIT / pitch) + 1
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      sin = Math.sin(a),
      cos = Math.cos(a)
    const row = [0, 1, 0, 2, 3, 1, 0, 2][i]
    for (const z of [pitch / 2, pitch / 2 - count * pitch])
      for (const sign of [-1, 1]) {
        position.push(sign * span * cos - radius * sin, sign * span * sin + radius * cos, z)
        uv.push((row + 0.5 + sign * 0.499) / 4, z > 0 ? 1 : 1 - count)
      }
    const n = i * 4
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    ribs.frame.makeRotationZ(a)
    ribs.box(0x2c3c50, 0, 10.38, -5.4, 8.83, 1.01, 0.74)
    ribs.box(edge, 0, 9.91, -5, 8.48, 0.09, 0.08)
    if (i !== 2 && i !== 6) {
      for (let k = -2; k <= 2; k++)
        ribs.box(i % 2 ? 0xe5a141 : black, k * 0.3, 10.34, -4.92, 0.14, 0.49, 0.06, -0.43)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  return { wall: new T.Mesh(geometry, new T.MeshBasicMaterial({ map: texture })), rib: ribs.mesh(true) }
}

function clamp() {
  const arm = new Metal(),
    lights = new Metal()
  arm.plate(0x273747, 3, 0, 0, 6, 1.46, 1.56, 0.37, 0.08)
  arm.box(black, 3.4, 0, 0.08, 4.64, 0.63, 0.22)
  arm.box(edge, 3.4, 0, 0.2, 4.59, 0.28, 0.22)
  arm.plate(steel, 3.8, 0, 0.39, 2.4, 0.96, 1.92, 0.18, 0.07)
  arm.plate(0x2a323f, 0, 0, 0.61, 1.31, 2.85, 2.48, 0.22, 0.09)
  for (let j = -1; j <= 1; j++) {
    arm.box(black, -0.762, 0.13, -0.64 + j * 0.65, 0.12, 1.85, 0.6)
    arm.box(steel, -0.85, 0.13, -0.64 + j * 0.65, 0.12, 1.77, 0.43)
    arm.box(black, -0.92, 0.13, -0.64 + j * 0.65, 0.04, 1.65, 0.27)
    arm.box(0xee9b19, -0.95, 0.89, -0.64 + j * 0.65, 0.05, 0.1, 0.3)
    for (let k = -2; k <= 2; k++) arm.box(0x414d59, -0.949, k * 0.25, -0.64 + j * 0.65, 0.06, 0.13, 0.32)
  }
  arm.plate(black, 0, 0.59, 0.72, 1.13, 1.16, 0.23, 0.12, 0.05)
  for (let j = -1; j <= 1; j++) {
    lights.box(amber, j * 0.32, 0.66, 0.764, 0.155, 0.68, 0.047, -0.33, 1.65)
  }
  for (const s of [-1, 1]) {
    arm.disc(edge, 0.45 * s, 1.02, 0.76, 0.061, 0.08, true)
    arm.disc(edge, 0.45 * s, 0.16, 0.76, 0.061, 0.08, true)
  }
  arm.disc(black, 0, -0.66, 0.72, 0.51, 0.25)
  arm.disc(edge, 0, -0.66, 0.87, 0.39, 0.21)
  arm.disc(0x394852, 0, -0.66, 1, 0.21, 0.16, true)
  const obj = new T.Group()
  obj.add(arm.mesh(), lights.mesh(true))
  return obj
}

export class Tube {
  private group = new T.Group()
  private bore = linedBore()
  private stacks: T.InstancedMesh[] = []
  private locks = [clamp(), clamp()]
  private siren = new T.PointLight(0xff2610, 0, 23)
  private red: T.MeshBasicMaterial
  private streaks: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private wash = new T.PointLight(0x9fd5ff, 180, 35)

  constructor(scene: T.Scene) {
    scene.add(this.group)
    const sections = section()
    this.red = sections[2].material as T.MeshBasicMaterial
    const matrix = new T.Matrix4()
    this.group.add(this.bore.wall)
    for (const mesh of [...sections, this.bore.rib]) {
      const count = Math.ceil(EXIT / pitch) + 1
      const stack = new T.InstancedMesh(mesh.geometry, mesh.material, count)
      for (let j = 0; j < count; j++) stack.setMatrixAt(j, matrix.makeTranslation(0, 0, -pitch * j))
      this.stacks.push(stack)
      this.group.add(stack)
    }
    // Final row of docking lamps outlines the exit before the catapult releases.
    const gate = new Metal()
    for (let i = 0; i < 8; i++) {
      gate.frame.makeRotationZ((i * Math.PI) / 4)
      gate.box(white, 0, 9.3, -EXIT, 7.6, 0.78, 1.4, 0, 5)
    }
    this.group.add(gate.mesh(true))
    this.locks[0].scale.x = -1
    // Keep the light count constant across launch to avoid shader recompiles.
    this.group.add(...this.locks)
    scene.add(this.siren, this.wash)
    const lines = new Metal()
    for (let i = 0; i < 110; i++) {
      const a = i * 2.4
      const len = 3 + 13 * Math.sin(i) ** 2
      lines.box(i % 3 ? white : amber, Math.cos(a) * 8, Math.sin(a) * 8, 0, 0.018, 0.018, len, 0, 2)
    }
    const streak = lines.mesh(true)
    const mat = streak.material as T.MeshBasicMaterial
    mat.transparent = true
    mat.blending = T.AdditiveBlending
    mat.depthWrite = false
    this.streaks = new T.Mesh(streak.geometry, mat)
    this.group.add(this.streaks)
  }

  update(s: State, lowDetail = false) {
    this.group.visible = s.phase === 'idle' || s.phase === 'launch'
    const first = Math.max(0, Math.floor(-s.pos.z / pitch))
    this.bore.wall.visible = lowDetail
    for (const [i, stack] of this.stacks.entries()) {
      // Sections behind the pilot no longer contribute to the view.
      stack.position.z = -first * pitch
      stack.count = Math.max(0, stack.instanceMatrix.count - first)
      stack.visible = i === 2 || (lowDetail ? i === 3 : i < 2)
    }
    const active = s.phase === 'launch'
    const pulse = active ? Math.max(0, Math.sin(s.time * 16)) ** 2 : 0
    this.red.color.setScalar(0.44 + pulse * 6)
    this.siren.position.set(0, 5, s.pos.z - 7)
    this.siren.intensity = pulse * 220
    this.wash.position.set(0, 2, s.pos.z - 13)
    this.wash.intensity = this.group.visible ? 130 : 0
    const slide = T.MathUtils.smootherstep(s.launch, 0.02, 0.25)
    this.locks.forEach((arm, i) => arm.position.set((2 * i - 1) * (5.46 + 3.2 * slide), -1.28 - slide * 2, -7))
    this.streaks.visible = active && s.launch > 0.25
    this.streaks.position.z = s.pos.z - 17 + ((s.time * 60) % 7)
    this.streaks.material.opacity = active ? T.MathUtils.smoothstep(s.launch, 0.25, 0.88) * 0.75 : 0
  }
}
