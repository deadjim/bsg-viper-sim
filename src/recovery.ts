import * as T from 'three'
import { GALACTICA_ROT, type Controls, type State } from './shared'
import { Glide, eye, mouth, relative, rollout, station } from './bayCourse'
import { Runways } from './runway'
import { mobile, viewHeight } from './mobileViewport'
import './recovery.css'

const { clamp, smoothstep, damp } = T.MathUtils
const quiet: Controls = { yaw: 0, pitch: 0, roll: 0, throttle: 0, fire: false, turbo: false }

export class Recovery {
  active = false
  flash = 0
  private runways?: Runways
  private side = 1
  private start = new T.Quaternion()
  private lockTime = 0
  private progress = 0
  private course = new T.CatmullRomCurve3()
  private duration = 0
  private position = new T.Vector3()
  private glide = new Glide()
  private hud = document.querySelector<HTMLCanvasElement>('#hud')!.getContext('2d')!
  private strip = document.createElement('div')
  private toggle = document.createElement('button')
  private guidance = document.createElement('span')
  private numbers = document.createElement('span')
  private panel = document.createElement('div')
  private stage: 'intercept' | 'final' | 'locked' = 'intercept'
  private angle = 0
  private gate = 0
  private forward = new T.Vector3()
  private upright = new T.Vector3(0, 1, 0)
  private aim = new T.Matrix4()
  private bearing = new T.Quaternion()

  constructor(
    private scene: T.Scene,
    private s: State,
    private clamps?: () => void,
  ) {
    this.strip.id = 'bayGuidance'
    this.strip.hidden = true
    this.panel.append(this.guidance, this.numbers)
    this.toggle.id = 'autoLand'
    this.toggle.onclick = () => this.switchMode()
    this.strip.append(this.panel, this.toggle)
    document.body.append(this.strip)
    window.addEventListener(
      'keydown',
      (event) => {
        if (
          !this.active ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          !['KeyL', 'KeyP', 'Tab', 'KeyC'].includes(event.code)
        )
          return
        event.stopImmediatePropagation()
        event.preventDefault()
        if (event.code === 'KeyL' && !event.repeat && document.querySelector<HTMLElement>('#manual')?.hidden)
          this.switchMode()
      },
      true,
    )
  }

  private get field() {
    return (this.runways ??= new Runways(this.scene))
  }

  // Both physical thresholds are visible to the pilot before the handoff.
  beacons(show: boolean) {
    if (this.active) return
    if (show && this.s.pos.distanceToSquared(mouth(station(this.s))) < 1500 ** 2)
      this.field.show(true, this.s.time)
    else this.runways?.show(false, this.s.time)
  }

  private switchMode() {
    if (this.stage === 'locked') return
    this.glide.auto = !this.glide.auto
    this.readout()
  }

  begin(side: number, auto: boolean) {
    const s = this.s
    this.active = true
    this.side = side
    this.stage = 'intercept'
    this.progress = this.angle = this.lockTime = this.flash = 0
    this.strip.hidden = false
    document.body.setAttribute('data-recovery', '')
    this.start.copy(s.rot)
    s.target = s.lead = null
    s.boosting = false
    s.bolts.length = 0
    s.bay = { auto, canopy: 0 }
    const g = (this.glide = new Glide())
    g.auto = auto
    const p = relative(s, side)
    const short = p.z < 165 && p.z >= -15 && Math.abs(p.x) < 37 && Math.abs(p.y) < 25
    const finalZ = short ? Math.max(0, p.z * 0.7) : 140
    g.range = rollout + finalZ
    g.drift = short ? clamp(p.x * 0.4, -6, 6) : 1.7 * side
    g.altitude = short ? clamp(p.y + 6.8, 4, 9) : 8.7
    const points = [p]
    // Route around the outer edge of a pod when returning from ahead of
    // Galactica. The last leg always meets the runway tangent.
    if (!short && p.z < 155) {
      points.push(new T.Vector3(side * 245, Math.sign(p.y) * 90, 90))
      points.push(new T.Vector3(side * 117, 39, 265))
    }
    if (!short) points.push(new T.Vector3(18 * side, 11, 255))
    points.push(new T.Vector3(g.drift, g.altitude + eye, finalZ))
    this.course = new T.CatmullRomCurve3(points)
    this.duration = short
      ? Math.max(0.36, (p.z - finalZ) / 69)
      : clamp(2.35 + this.course.getLength() / 930, 2.8, 6.8)
    this.gate = short ? 1 - smoothstep(finalZ, 15, 88) : 0
    this.readout()
  }

  private lineUp(dt: number) {
    this.progress = Math.min(1, this.progress + dt / this.duration)
    const k = this.progress
    this.course.getPointAt(k * k * (2 - k), this.position)
    // Blend the old attitude into a sightline toward the gate. On the
    // home stretch the magnetic lane damps roll, pitch and residual yaw.
    this.forward.set(0, 0, -26)
    this.aim.lookAt(this.position, this.forward, this.upright)
    this.bearing.setFromRotationMatrix(this.aim).premultiply(GALACTICA_ROT)
    this.s.rot
      .copy(this.start)
      .slerp(this.bearing, smoothstep(k, 0, 0.56))
      .slerp(GALACTICA_ROT, smoothstep(k, 0.45, 1))
    this.s.speed = damp(this.s.speed, 85, 2.6, dt)
    if (k === 1) {
      this.stage = 'final'
      this.glide.speed = this.s.speed
    }
  }

  update(dt: number, input: Controls, camera: T.PerspectiveCamera) {
    const g = this.glide,
      s = this.s
    s.time += dt
    if (this.stage === 'intercept') this.lineUp(dt)
    else {
      if (this.stage === 'final') {
        // Integrate the stick and magnetic brake on short, consistent steps.
        for (let t = dt; t > 0; t -= 1 / 90) {
          if (g.advance(Math.min(1 / 90, t), input)) {
            this.stage = 'locked'
            this.clamps?.()
            break
          }
        }
      }
      if (this.stage === 'locked') {
        this.lockTime += dt
        g.altitude = 0
        g.speed = damp(g.speed, 0, 4, dt)
        g.throttle = 0
        g.lateral = damp(g.lateral, 0, 8, dt)
        g.range -= g.speed * dt
        s.bay!.canopy = smoothstep(this.lockTime, 0.53, 1.47)
      }
      const bounce = 0.26 * Math.sin(this.lockTime * 19) * Math.exp(-this.lockTime * 5)
      this.position.set(g.drift, eye + g.altitude - bounce + s.bay!.canopy * 0.7, g.range - rollout)
      this.angle = damp(this.angle, -g.lateral * 0.018, 6, dt)
      this.bearing.setFromEuler(
        new T.Euler(
          -0.081 * smoothstep(g.altitude, 0, 6) + g.vertical * 0.007 - bounce * 0.12,
          -0.009 * g.lateral,
          this.angle,
          'YXZ',
        ),
      )
      s.rot.copy(GALACTICA_ROT).multiply(this.bearing)
      s.speed = g.speed
      s.throttle = g.throttle
    }
    s.pos.copy(this.position).applyQuaternion(GALACTICA_ROT).add(mouth(this.side))
    s.vel.set(0, 0, -s.speed).applyQuaternion(s.rot)
    s.bay!.auto = g.auto
    const intercept = this.stage === 'intercept'
    s.landing = intercept
      ? {
          drift: this.position.x,
          range: Math.hypot(this.position.x, this.position.z + rollout),
          altitude: Math.max(0, this.position.y - eye),
        }
      : { drift: g.drift, range: Math.max(0, g.range), altitude: g.altitude }
    camera.position.copy(s.pos)
    camera.quaternion.copy(s.rot)
    camera.fov = damp(camera.fov, intercept ? 65 : 56 + g.speed * 0.075, 5, dt)
    camera.updateProjectionMatrix()
    this.gate = Math.max(this.gate, 1 - smoothstep(this.position.z, 23, 138))
    this.field.show(true, s.time, this.side, this.gate)
    this.flash =
      0.055 * Math.exp(-Math.abs(this.position.z) * 0.18) + smoothstep(this.lockTime, 1.55, 1.92) * 0.25
    this.hud.clearRect(0, 0, innerWidth, viewHeight())
    this.readout()
    return this.lockTime > 1.9
  }

  private readout() {
    const g = this.glide
    const locked = this.stage === 'locked'
    const side = this.side === 1 ? 'STBD' : 'PORT'
    this.toggle.hidden = locked
    this.toggle.textContent = (mobile ? '' : 'L   ') + (g.auto ? 'MANUAL' : 'AUTO-LAND')
    this.toggle.classList.toggle('auto', !g.auto)
    const hand = mobile ? 'STICK ↓' : 'S ↓'
    const command = {
      LEFT: mobile ? 'STEER LEFT' : 'A  LEFT',
      RIGHT: mobile ? 'STEER RIGHT' : 'D  RIGHT',
      BRAKE: mobile ? 'THROTTLE ↓' : 'F  BRAKE',
      DESCEND: hand + ' DESCEND',
      'ON TRACK': 'ON TRACK',
    }[g.cue]
    const action = locked
      ? this.lockTime > 0.53
        ? 'CANOPY OPEN'
        : 'GEAR LOCK'
      : this.stage === 'intercept'
        ? side + ' • ALIGN'
        : g.auto
          ? 'AUTO-LAND'
          : command
    this.guidance.textContent = 'BAY TRACK  /  ' + action
    const l = this.s.landing
    const meters = Math.round(l?.range ?? 0)
    this.numbers.textContent = locked
      ? 'GALACTICA  •  DECK 07'
      : meters + ' M   ALT ' + (l?.altitude ?? 0).toFixed(1) + '   ' + Math.round(this.s.speed) + ' M/S'
  }

  telemetry() {
    if (!this.active) return undefined
    return { stage: this.stage, side: this.side, speed: this.s.speed, ...this.s.bay, ...this.s.landing }
  }

  finish() {
    this.active = false
    this.field.show(false, this.s.time)
    this.strip.hidden = true
    document.body.removeAttribute('data-recovery')
    this.s.bay = this.s.landing = undefined
  }

  plate(camera: T.PerspectiveCamera) {
    this.s.phase = 'flight'
    this.begin(1, true)
    this.stage = 'final'
    this.glide.range = rollout + 39
    this.glide.altitude = 8
    this.glide.drift = 1.7
    this.glide.speed = 76
    this.angle = -0.035
    this.gate = 0.91
    this.s.time = 4.75
    this.update(0, quiet, camera)
  }
}
