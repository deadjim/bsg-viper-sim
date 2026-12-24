import * as T from 'three'
import type { State } from './shared'
import { EXIT } from './shared'
import { Metal } from './cockpitMetal'

const pitch = 12
const radius = 11
const span = radius * Math.tan(Math.PI / 8)
const steel = 0x4d5d74, edge = 0x7e95a5, black = 0x101821
const white = 0xb5dcff, amber = 0xff8024

function section() {
  const shell = new Metal(), lamps = new Metal(), alarms = new Metal()
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4
    const frame = new T.Matrix4().makeRotationZ(angle)
    frame.setPosition(-radius * Math.sin(angle), radius * Math.cos(angle), 0)
    shell.frame = lamps.frame = alarms.frame = frame
    // Wall panels, cable trays and transverse ribs.
    shell.box(0x1e2a37, 0, .32, 0, span * 2 + .4, .6, pitch)
    for (let k = -1; k <= 1; k++) {
      const x = k * 2.86
      for (let j = -1; j <= 1; j++) {
        shell.box((k + j + i) % 2 ? 0x283643 : 0x374456, x, -.04, j * 3.68, 2.76, .25, 3.59)
        shell.box(0x23313d, x + 1.04, -.175, j * 3.68, .044, .04, 3.55)
      }
    }
    shell.box(0x182430, 0, -.42, -5.4, span * 2, .85, 1.2)
    shell.box(steel, 0, -.66, -5.28, span * 2 - .3, .87, .7)
    shell.box(0x2f3e4b, 0, -.69, -4.91, span * 2 - .4, .6, .18)
    shell.box(edge, 0, -1.1, -4.95, span * 2 - .6, .055, .1)
    shell.box(black, 0, -.74, -4.79, span * 2 - .82, .2, .06)
    for (const s of [-1, 1]) {
      shell.box(black, 3.66 * s, -.54, 0, .89, .82, pitch)
      for (let j = -1; j <= 1; j++) {
        shell.box(j === 1 ? edge : steel, s * (3.63 + .25 * j), -.98, 0, .17, .25, pitch)
      }
      shell.box(0x394855, 3.58 * s, -.9, -5.26, 1.06, .87, 1.18)
      shell.box(0x182331, 3.58 * s, -1.32, -5.26, .88, .18, .95)
      shell.box(edge, 3.58 * s, -1, -4.67, .66, .2, .035)
      // Recessed rectangular work lamps on each facet.
      const x = (i % 2 ? 2.34 : 2.55) * s
      shell.box(black, x, -.35, .54, .97, .46, 9.74)
      shell.box(edge, x, -.57, .54, .73, .09, 9.36)
      const warm = i % 2 ? s * Math.sin(angle * 2) > 0 : i === 4
      for (let j = -1; j <= 1; j++)
        lamps.box(warm ? amber : white, x, -.63, .54 + 3.15 * j, warm ? .29 : .33, .11, 2.98, 0, warm ? 2.3 : 1.9)
      lamps.box(i % 2 ? amber : white, s * 2.05, -.76, -4.71, 1.69, .095, .08, 0, 1.6)
      shell.disc(0xa8b5bb, 3.7 * s, -.88, -4.63, .08, .1, true)
    }
    shell.box(black, 0, -.27, 0, 2.51, .33, 7.62)
    for (let j = -6; j <= 6; j++)
      shell.box(0x2f4356, 0, -.46, j * .57, 2.26, .28, .21)
    if (i === 2 || i === 6) {
      shell.box(black, 0, -.72, -4.71, 1.68, .6, .4)
      alarms.box(0xff1710, 0, -.78, -4.45, 1.38, .39, .23)
      for (let j = -2; j <= 2; j++) {
        lamps.box(0xff670b, .33 * j, -.21, -4.72, .19, .09, .08)
      }
    } else {
      shell.box(steel, 0, -.72, -4.73, 1.54, .55, .17)
      for (let j = -2; j <= 2; j++) {
        shell.box(i % 2 ? 0xd99726 : black, .29 * j, -.72, -4.63, .13, .48, .05, -.43)
      }
    }
  }
  return [shell.mesh(), lamps.mesh(true), alarms.mesh(true)]
}

function clamp() {
  const arm = new Metal(), lights = new Metal()
  arm.plate(0x273747, 3, 0, 0, 6, 1.46, 1.56, .37, .08)
  arm.box(black, 3.4, 0, .08, 4.64, .63, .22)
  arm.box(edge, 3.4, 0, .2, 4.59, .28, .22)
  arm.plate(steel, 3.8, 0, .39, 2.4, .96, 1.92, .18, .07)
  arm.plate(0x2a323f, 0, 0, .61, 1.31, 2.85, 2.48, .22, .09)
  for (let j = -1; j <= 1; j++) {
    arm.box(black, -.762, .13, -.64 + j * .65, .12, 1.85, .6)
    arm.box(steel, -.85, .13, -.64 + j * .65, .12, 1.77, .43)
    arm.box(black, -.92, .13, -.64 + j * .65, .04, 1.65, .27)
    arm.box(0xee9b19, -.95, .89, -.64 + j * .65, .05, .1, .3)
    for (let k = -2; k <= 2; k++) arm.box(0x414d59, -.949, k * .25, -.64 + j * .65, .06, .13, .32)
  }
  arm.plate(black, 0, .59, .72, 1.13, 1.16, .23, .12, .05)
  for (let j = -1; j <= 1; j++) {
    lights.box(amber, j * .32, .66, .764, .155, .68, .047, -.33, 1.65)
  }
  for (const s of [-1, 1]) {
    arm.disc(edge, .45 * s, 1.02, .76, .061, .08, true)
    arm.disc(edge, .45 * s, .16, .76, .061, .08, true)
  }
  arm.disc(black, 0, -.66, .72, .51, .25)
  arm.disc(edge, 0, -.66, .87, .39, .21)
  arm.disc(0x394852, 0, -.66, 1, .21, .16, true)
  const obj = new T.Group()
  obj.add(arm.mesh(), lights.mesh(true))
  return obj
}

export class Tube {
  private group = new T.Group()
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
    for (const mesh of sections) {
      const count = Math.ceil(EXIT / pitch) + 1
      const stack = new T.InstancedMesh(mesh.geometry, mesh.material, count)
      for (let j = 0; j < count; j++) stack.setMatrixAt(j, matrix.makeTranslation(0, 0, -pitch * j))
      this.group.add(stack)
    }
    // Final row of docking lamps outlines the exit before the catapult releases.
    const gate = new Metal()
    for (let i = 0; i < 8; i++) {
      gate.frame.makeRotationZ(i * Math.PI / 4)
      gate.box(white, 0, 9.3, -EXIT, 7.6, .78, 1.4, 0, 5)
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
      lines.box(i % 3 ? white : amber, Math.cos(a) * 8, Math.sin(a) * 8,
        0, .018, .018, len, 0, 2)
    }
    const streak = lines.mesh(true)
    const mat = streak.material as T.MeshBasicMaterial
    mat.transparent = true
    mat.blending = T.AdditiveBlending
    mat.depthWrite = false
    this.streaks = new T.Mesh(streak.geometry, mat)
    this.group.add(this.streaks)
  }

  update(s: State) {
    this.group.visible = s.phase === 'idle' || s.phase === 'launch'
    const active = s.phase === 'launch'
    const pulse = active ? Math.max(0, Math.sin(s.time * 16)) ** 2 : 0
    this.red.color.setScalar(.44 + pulse * 6)
    this.siren.position.set(0, 5, s.pos.z - 7)
    this.siren.intensity = pulse * 220
    this.wash.position.set(0, 2, s.pos.z - 13)
    this.wash.intensity = this.group.visible ? 130 : 0
    const slide = T.MathUtils.smootherstep(s.launch, .04, .32)
    this.locks.forEach((arm, i) => arm.position.set((2 * i - 1) * (5.46 + 3.2 * slide), -1.28 - slide * 2, -7))
    this.streaks.position.z = s.pos.z - 17 + (s.time * 60) % 7
    this.streaks.material.opacity = active ? T.MathUtils.smoothstep(s.launch, .32, .88) * .75 : 0
  }
}
