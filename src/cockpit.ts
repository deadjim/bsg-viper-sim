import * as T from 'three'
import type { State } from './shared'
import { Metal } from './cockpitMetal'
import { screen, dial, radar, telemetry } from './cockpitScreens'

const black = 0x070b11, graphite = 0x18212b, gunmetal = 0x303b47, alloy = 0x64717c
const amber = 0xff9322, cyan = 0x69edff, red = 0xff310a

function screw(m: Metal, x: number, y: number, z: number) {
  m.disc(black, x, y, z - .003, .013, .005)
  m.disc(alloy, x, y, z, .009, .005, true)
  m.box(graphite, x, y, z + .003, .013, .003, .001, x * 21)
}

function key(m: Metal, lights: Metal, x: number, y: number, z: number,
             w: number, h: number, tint: number, active = true) {
  m.box(black, x, y, z - .005, w + .012, h + .013, .024)
  m.box(alloy, x, y, z + .005, w + .004, h + .005, .009)
  if (active) {
    lights.box(tint, x, y, z + .013, w, h, .016, 0, 1.28)
    lights.box(0xfff1c7, x, y + h * .3, z + .022, w * .9, h * .09, .002, 0, 1.2)
  } else {
    m.box(tint, x, y, z + .013, w, h, .016)
  }
}

function bezel(m: Metal, x: number, y: number, r: number) {
  m.disc(black, x, y, -.04, r * 1.24, .06)
  m.disc(alloy, x, y, -.019, r * 1.16, .031)
  m.disc(graphite, x, y, -.012, r * 1.12, .016)
  m.disc(black, x, y, -.005, r * 1.04, .005)
}

function canopy() {
  const m = new Metal(), lights = new Metal()
  for (const s of [-1, 1]) {
    // The closer roof spars and the inner sliding frame have separate contours.
    const rail = (c: number, offset: number, z: number, width: number, d: number) => {
      m.bar(c, s * (.87 + offset), -.82, s * (.58 + offset), .85, z, width, d)
    }
    rail(black, 0, -.245, .089, .092)
    rail(alloy, -.043, -.24, .009, .048)
    rail(gunmetal, .005, -.195, .062, .047)
    rail(black, .004, -.166, .039, .024)
    rail(0x29333d, .005, -.153, .028, .024)
    rail(0x63788b, .06, -.265, .014, .023)
    rail(black, .058, -.242, .016, .025)
    for (let i = 0; i < 9; i++) {
      const t = i / 8, x = s * (.875 - t * .29), y = -.82 + t * 1.67
      if (!(i % 3)) {
        m.box(black, x, y, -.17, .103, .08, .045, s * .17)
        m.box(gunmetal, x, y, -.15, .095, .061, .035, s * .17)
        m.box(alloy, x, y + .018, -.13, .095, .004, .008, s * .17)
      }
      screw(m, x, y, -.125)
    }
    // Small painted warnings and release latches on the two canopy rails.
    for (let j = 0; j < 4; j++) {
      const y = -.084 + j * .022
      const x = .73 - y * .174
      lights.box(0xffad41, s * x, y, -.119, .026, .009, .002, s * .35, .52)
    }
    m.bar(black, .58 * s, .787, .34 * s, 1.12, -.21, .116, .19)
    m.bar(gunmetal, .58 * s, .805, .34 * s, 1.125, -.13, .082, .099)
    m.bar(alloy, .58 * s, .804, .34 * s, 1.125, -.079, .009, .01)
    m.bar(black, .57 * s, .82, 1.45 * s, .18, -.208, .111, .155)
    m.bar(gunmetal, .57 * s, .82, 1.45 * s, .18, -.136, .073, .047)
    m.bar(alloy, .57 * s, .779, 1.45 * s, .139, -.127, .008, .032)
    m.plate(graphite, .58 * s, .829, -.108, .159, .16, .132, .041, .007)
    m.plate(black, .58 * s, .829, -.093, .119, .127, .031, .028, .006)
    for (let i = -1; i <= 1; i++) {
      lights.box(amber, .58 * s, .829 + i * .028, -.084, .075, .011, .02, 0, .94)
    }
    m.bar(black, .87 * s, -.58, 1.4 * s, -.36, -.21, .12, .09)
    m.bar(gunmetal, .87 * s, -.575, 1.4 * s, -.355, -.162, .078, .04)
    m.bar(alloy, .87 * s, -.535, 1.4 * s, -.315, -.163, .007, .04)
  }
  const group = new T.Group()
  group.add(m.mesh(), lights.mesh(true))
  return group
}

export class Cockpit {
  private root = new T.Group()
  private struts = canopy()
  private panel = new T.Group()
  private displays: ((s: State) => void)[] = []
  private nextRefresh = 0

  constructor(private camera: T.PerspectiveCamera) {
    camera.add(this.root)
    this.root.add(this.struts, this.panel)
    this.root.position.z = -1
    const m = new Metal(), lights = new Metal()
    const needle = [
      (s: State) => Math.round(s.speed),
      (s: State) => Math.round(s.throttle * 200),
      (s: State) => Math.round(s.shield * 200),
      (s: State) => Math.round(s.hull * 200),
    ]
    m.plate(black, 0, -1.114, -.152, 7.5, .7, .21, .1, .044)
    m.plate(black, 0, -.927, -.103, 1.93, .698, .18, .121, .032)
    m.plate(gunmetal, 0, -.937, -.065, 1.79, .71, .155, .126, .017)
    for (const s of [-1, 1]) {
      // Glare shields and sloping shoulder panels.
      m.bar(black, .251 * s, -.53, 1.58 * s, -.737, -.109, .172, .19)
      m.bar(gunmetal, .251 * s, -.484, 1.58 * s, -.691, -.055, .115, .094)
      m.bar(alloy, .251 * s, -.46, 1.58 * s, -.667, -.047, .005, .096)
      m.bar(black, .251 * s, -.50, 1.58 * s, -.707, -.008, .053, .026)
      for (let i = 0; i < 22; i++) {
        const x = .364 + .049 * i
        m.box(0x36444f, s * x, -.51 - (x - .3) * .155, .005, .029, .032, .008, s * .35)
      }
      // Twin banks of old rectangular annunciators.
      m.plate(graphite, .561 * s, -.788, -.031, .491, .422, .059, .035, .008)
      m.plate(black, .559 * s, -.788, -.011, .45, .294, .024, .013, .009)
      this.displays.push(screen(this.panel, s * .559, -.79, .42, .271, 384, 248, false, telemetry(s < 0),
        s < 0 ? p => Math.round(p.throttle * 1000) * 1024 + Math.round(p.boost * 1000)
              : p => Math.round(p.shield * 1000) * 1024 + Math.round(p.hull * 1000)))
      for (const j of [-1, 1]) {
        screw(m, .787 * s, -.787 + .14 * j, -.015)
        screw(m, .331 * s, -.787 + .14 * j, -.015)
      }
      for (let i = 0; i < 7; i++) {
        key(m, lights, s * (.37 + .061 * i), -.61, -.008, .04, .034,
          i === 0 ? red : i % 3 === 1 ? 0x3b4549 : s === 1 ? cyan : amber, i % 3 !== 1)
      }
      for (let i = 0; i < 5; i++) {
        const x = (.375 + .089 * i) * s
        m.box(black, x, -.989, -.016, .073, .066, .053)
        m.box(alloy, x, -.977, .017, .05, .034, .039)
        m.box(gunmetal, x, -.983, .041, .05, .024, .014)
      }
      // Independent mechanical dials and outer switch panels.
      m.plate(black, 1.102 * s, -.908, -.05, .617, .463, .126, .043, .013)
      m.plate(graphite, 1.102 * s, -.908, -.036, .579, .438, .069, .037, .008)
      for (let i = 0; i < 2; i++) {
        const x = s * (.949 + .289 * i), y = -.828 - i * .02
        bezel(m, x, y, .116)
        const index = s < 0 ? i : 2 + i
        this.displays.push(screen(this.panel, x, y, .232, .232, 256, 256, true, dial(index), needle[index]))
        screw(m, x - .11, y - .1, -.007)
        screw(m, x + .11, y + .1, -.007)
        for (let j = -1; j <= 1; j++)
          key(m, lights, x + .078 * j, y - .178, -.017, .051, .065, j === 1 ? cyan : amber)
      }
      m.plate(gunmetal, 1.62 * s, -.999, -.045, .417, .562, .12, .041, .018)
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 4; i++) {
          const on = (j * 2 + i + s) % 3 !== 0
          key(m, lights, s * (1.489 + j * .105), -.792 - i * .069, -.028, .079, .043,
            on ? j === 0 ? red : i % 3 ? amber : 0xfff6bc : gunmetal, on)
        }
      }
    }
    // Circular CRT projects from the rest of the panel on a heavy octagonal mount.
    m.plate(black, 0, -.74, -.044, .623, .67, .25, .117, .021)
    m.plate(gunmetal, 0, -.74, -.023, .581, .635, .117, .106, .013)
    m.plate(graphite, 0, -.738, -.015, .559, .617, .034, .104, .008)
    // Recessed vents crown the radar housing.
    for (let i = -5; i <= 5; i++) {
      lights.box(0x090e16, i * .029, -.381, -.169, .019, .012, .142)
    }
    bezel(m, 0, -.702, .227)
    for (const j of [-1, 1]) {
      screw(m, j * .235, -.522, -.003)
      screw(m, j * .235, -.882, -.003)
      for (let i = 0; i < 3; i++)
        key(m, lights, j * (.044 + .079 * i), -.98, -.012, .05, .026, i === 2 ? amber : cyan)
    }
    this.displays.push(screen(this.panel, 0, -.702, .454, .454, 384, 384, true, radar))
    this.panel.add(m.mesh(), lights.mesh(true))
  }

  update(s: State, chase: boolean) {
    this.root.visible = !chase
    if (chase) return
    const tangent = Math.tan(T.MathUtils.degToRad(this.camera.fov / 2))
    this.root.scale.set(tangent, tangent, 1)
    this.struts.scale.x = this.camera.aspect
    const size = Math.min(1, this.camera.aspect / 1.17)
    this.panel.scale.set(size, size, 1)
    this.panel.position.y = size - 1
    if (s.time >= this.nextRefresh) {
      this.nextRefresh = s.time + 1 / 24
      this.displays.forEach(render => render(s))
    }
  }
}
