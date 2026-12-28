import * as T from 'three'
import { mobile, viewHeight } from './mobileViewport'
import type { State } from './shared'
import type { Planet } from './ground/brief'
import { makeWorlds, makeConvoy, worlds } from './orbitWorlds'
import './orbit.css'
import type { Recovery } from './recovery'
import { inbound, mouth, station } from './bayCourse'
import { preheat } from './ground/weathering'

const names = Object.keys(worlds) as Planet[]
type Destination = Planet | 'galactica'
const destinations: Destination[] = [...names, 'galactica']
const altitude = (s: State, p: Destination) =>
  p === 'galactica' ? s.pos.distanceTo(mouth(station(s))) : s.pos.distanceTo(worlds[p].center) - worlds[p].radius
const earlyEntry = 620,
  entry = 235
const up = new T.Vector3(0, 1, 0)
const origin = new T.Vector3(0, 0, -1100)
const aim = new T.Matrix4()
const goal = new T.Quaternion()
const rotation = new T.Quaternion()
const offset = new T.Vector3()
const local = new T.Vector3()
const { clamp, damp } = T.MathUtils

function label(el: HTMLElement, text: string) {
  if (el.textContent !== text) el.textContent = text
}

function range(m: number) {
  return m >= 1000 ? (m / 1000).toFixed(1) + ' KM' : Math.round(Math.max(0, m)) + ' M'
}

export class Orbit {
  selected: Destination = 'caprica'
  cruise = false
  private worlds = makeWorlds()
  private convoy = makeConvoy()
  private panel = document.createElement('div')
  private nav = document.createElement('button')
  private approach = document.createElement('button')
  private tags = new Map<Destination, HTMLDivElement>()
  private velocity = 0
  private active = false

  constructor(
    scene: T.Scene,
    private s: State,
    private enter: (p: Planet) => void,
    private completed: Set<Planet>,
    private recover: (side: number, auto: boolean) => void,
    private recovery: Recovery,
  ) {
    scene.add(this.worlds.group, this.convoy)
    this.worlds.group.visible = this.convoy.visible = false
    this.panel.id = 'orbital'
    this.panel.hidden = true
    for (const planet of destinations) {
      const tag = document.createElement('div')
      tag.className = 'orbit-tag'
      this.panel.append(tag)
      this.tags.set(planet, tag)
    }
    const bar = document.createElement('div')
    bar.id = 'orbit-strip'
    this.nav.id = 'navPlanet'
    this.approach.id = 'approach'
    this.nav.title = 'Next destination (P / Tab)'
    this.nav.onclick = () => this.cycle()
    this.approach.onclick = () => this.assist()
    bar.append(this.nav, this.approach)
    this.panel.append(bar)
    document.body.append(this.panel)
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.ready || e.metaKey || e.ctrlKey || e.altKey) return
        if (!['KeyP', 'Tab', 'KeyL'].includes(e.code)) return
        e.preventDefault()
        e.stopImmediatePropagation()
        if (e.repeat) return
        if (e.code === 'KeyL') this.assist()
        else this.cycle()
      },
      true,
    )
  }

  get distance() {
    return altitude(this.s, this.selected)
  }
  private get ready() {
    return this.active && this.s.phase === 'flight' && !document.querySelector('#manual:not([hidden])')
  }

  private cycle() {
    if (!this.ready) return
    this.selected = destinations[(destinations.indexOf(this.selected) + 1) % destinations.length]
    this.cruise = false
    this.controls()
  }

  private recoverAt(side: number, auto: boolean) {
    this.selected = 'galactica'
    this.cruise = false
    this.hide()
    this.recover(side, auto)
  }

  private assist() {
    if (!this.ready) return
    if (this.selected === 'galactica') return this.recoverAt(station(this.s), true)
    if (this.distance <= earlyEntry) return this.arrive(this.selected)
    this.velocity = this.s.speed
    this.cruise = !this.cruise
    if (this.cruise) preheat(this.selected)
    this.controls()
  }

  hide() {
    this.recovery.beacons(false)
    this.active = false
    this.panel.hidden = true
  }

  private arrive(p: Planet) {
    this.selected = p
    this.cruise = false
    this.hide()
    this.enter(p)
  }

  depart(p: Planet) {
    const { center, radius } = worlds[p]
    const s = this.s
    this.cruise = false
    this.selected = p
    // Exit above the near limb with the nose pointing out toward the fleet.
    // Even at idle the ship moves away from both entry thresholds.
    s.pos
      .subVectors(origin, center)
      .setLength(radius + 1460)
      .add(center)
    s.rot.setFromRotationMatrix(aim.lookAt(s.pos, origin, up))
    s.vel.set(0, 0, -90).applyQuaternion(s.rot)
    s.speed = 90
    s.throttle = 0.6
    s.boosting = false
    s.bolts.length = 0
  }

  private flyAssist(dt: number, camera: T.PerspectiveCamera) {
    if (this.selected === 'galactica') return
    const s = this.s,
      center = worlds[this.selected].center
    // Keep the camera offset and bank established by the cockpit/chase rig.
    offset.subVectors(camera.position, s.pos)
    rotation.copy(s.rot).invert()
    goal.setFromRotationMatrix(aim.lookAt(s.pos, center, up))
    s.rot.slerp(goal, 1 - Math.exp(-4.6 * dt))
    rotation.premultiply(s.rot)
    const alignment = T.MathUtils.smoothstep(Math.PI - s.rot.angleTo(goal), Math.PI - 0.65, Math.PI)
    const target = clamp((this.distance - entry) * 1.35, 450, 1240)
    this.velocity = damp(this.velocity, target * alignment, 2.4, dt)
    // Flight already integrated ordinary throttle. Only add the cruise impulse.
    local.subVectors(center, s.pos).normalize()
    s.pos.addScaledVector(local, Math.max(0, this.velocity - s.speed) * dt)
    s.speed = Math.max(s.speed, this.velocity)
    s.vel.copy(local).multiplyScalar(s.speed)
    camera.position.copy(s.pos).add(offset.applyQuaternion(rotation))
    camera.quaternion.premultiply(rotation)
  }

  private controls() {
    const p = this.selected.toUpperCase()
    label(this.nav, mobile ? 'NAV  ›' : 'P / TAB   NAV  ›')
    const inRange = this.distance <= earlyEntry
    const action = inRange || this.selected === 'galactica' ? 'LAND ON' : this.cruise ? 'CANCEL' : 'CRUISE TO'
    label(this.approach, (mobile ? '' : 'L   ') + action + ' ' + p)
    this.approach.classList.toggle('in-range', inRange)
  }

  private markers(camera: T.PerspectiveCamera) {
    const h = viewHeight(),
      w = innerWidth
    const focal = h * 0.5 * camera.projectionMatrix.elements[5]
    const top = mobile ? 71 : Math.max(95, h * 0.12)
    const bottom = mobile && innerWidth > innerHeight ? h * 0.44 : h * 0.61
    const occupied: [number, number, number][] = []
    // Selected worlds keep a bearing cue even when behind the ship.
    const ordered = [this.selected, ...destinations.filter((p) => p !== this.selected)]
    for (const p of ordered) {
      const tag = this.tags.get(p)!
      const active = p === this.selected
      const bay = p === 'galactica'
      const { center, radius } = bay ? { center: mouth(station(this.s)), radius: 15 } : worlds[p]
      local.copy(center).applyMatrix4(camera.matrixWorldInverse)
      const k = focal / Math.max(0.001, -local.z)
      const x = w * 0.5 + local.x * k,
        y = h * 0.5 - local.y * k
      const off = local.z >= 0 || x < 0 || x > w || y < 0 || y > h * 0.71
      tag.hidden = (off || (bay && this.s.pos.distanceTo(center) > 1500)) && !active
      if (tag.hidden) continue
      const half = bay ? (mobile ? 103 : 117) : (mobile ? 60 : 74)
      const left = clamp(x, half, w - half)
      let line = clamp(y - k * radius - (mobile ? 13 : 19), top, bottom)
      const arrow = off
        ? Math.abs(local.x) > Math.abs(local.y)
          ? local.x > 0
            ? '→ '
            : '← '
          : local.y > 0
            ? '↑ '
            : '↓ '
        : ''
      const step = mobile ? 22 : 27
      const blocked = () =>
        occupied.some(([a, b, width]) => Math.abs(a - left) < width + half && Math.abs(b - line) < step)
      for (let j = 0; j < 3 && blocked(); j++) line = line + step > bottom ? top : line + step
      if (blocked()) {
        tag.hidden = true
        continue
      }
      occupied.push([left, line, half])
      const done = !bay && this.completed.has(p)
      label(
        tag,
        (done ? arrow + '✓ ' : arrow || (active ? '◆ ' : '◇ ')) +
          (bay ? 'GALACTICA LANDING BAY' : p.toUpperCase()) +
          '  ' +
          range(altitude(this.s, p)),
      )
      tag.classList.toggle('target', active)
      tag.classList.toggle('complete', done)
      tag.style.transform =
        'translate(' + Math.round(left) + 'px,' + Math.round(line) + 'px) translate(-50%,-50%)'
    }
  }

  update(dt: number, camera: T.PerspectiveCamera, active: boolean) {
    this.worlds.group.visible = this.convoy.visible = this.s.phase === 'flight'
    this.worlds.time.value = this.s.time
    if (!active || this.s.phase !== 'flight') {
      if (this.s.phase !== 'flight') this.cruise = false
      this.hide()
      return
    }
    this.active = true
    this.recovery.beacons(true)
    if (this.cruise) this.flyAssist(dt, camera)
    const side = inbound(this.s)
    if (side && !this.cruise) return this.recoverAt(side, false)
    for (const planet of names) if (altitude(this.s, planet) <= entry) return this.arrive(planet)
    camera.updateMatrixWorld()
    this.panel.hidden = false
    this.controls()
    this.markers(camera)
  }
}
