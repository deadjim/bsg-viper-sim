import { MathUtils, Quaternion, Vector3 } from 'three'
import { EXIT } from './shared'
import type { Controls, Effect, State } from './shared'
import { Combat } from './combat'

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const RELEASE = 0.25
const LAUNCH_SECONDS = 4.25

function turn(rate: number, command: number, dt: number) {
  // Build rate progressively for fine taps. Brake faster on release and reversal.
  const response = !command ? 34 : command * rate < 0 ? 21 : 10
  return MathUtils.damp(rate, command, response, dt)
}

function initialState(): State {
  return {
    phase: 'idle', time: 0, launch: 0, pos: new Vector3(), rot: new Quaternion(),
    vel: new Vector3(), throttle: 0, speed: 0, boosting: false, boost: 1,
    shield: 1, hull: 1, wave: 1, kills: 0, shots: 0, raiders: [], bolts: [],
    target: null, lead: null,
  }
}

export class Flight {
  readonly state = initialState()
  private combat: Combat
  private rates = new Vector3()
  private delta = new Quaternion()
  private bank = 0
  private recharge = 0

  constructor(private effect: Effect) {
    this.combat = new Combat(effect)
  }

  launch(restart = false) {
    const s = this.state
    if (s.phase === 'launch' || (!restart && s.phase === 'flight')) return
    const advancing = s.phase === 'clear'
    Object.assign(s, initialState(), {
      phase: 'launch', time: s.time,
      wave: advancing ? s.wave + 1 : 1,
      kills: advancing ? s.kills : 0,
    })
    this.bank = this.recharge = 0
    this.rates.setScalar(0)
  }

  // A cleared sector is still navigable. Restore wave supplies and launch
  // reinforcements at the current location without resetting the Viper.
  reinforce() {
    const s = this.state
    if (s.phase !== 'clear') return
    s.phase = 'flight'
    s.bolts.length = 0
    s.wave++
    s.shield = s.hull = s.boost = 1
    this.combat.spawn(s)
  }

  resumeOrbit() {
    const s = this.state
    if (s.phase !== 'flight') {
      Object.assign(s, initialState(), { time:s.time, phase:'flight', launch:1 })
      s.pos.z = -EXIT
      this.combat.spawn(s)
    }
    this.rates.setScalar(0)
    this.bank = 0
  }

  standby() {
    Object.assign(this.state, initialState(), {time:this.state.time})
  }

  step(dt: number, controls: Controls) {
    // Substep on slower GPUs to keep rotation and bolt collisions frame-rate independent.
    const steps = Math.ceil(dt * 90)
    for (let i = 0; i < steps; i++) {
      const tick = dt / steps
      this.state.time += tick
      if (this.state.phase === 'launch') this.catapult(tick)
      else if (this.state.phase === 'flight') {
        this.fly(tick, controls)
        this.combat.step(this.state, tick, controls.fire)
      }
    }
  }

  private catapult(dt: number) {
    const s = this.state
    const held = s.launch < RELEASE
    s.launch = Math.min(1, s.launch + dt / LAUNCH_SECONDS)
    s.throttle = Math.min(0.54, s.launch * 1.6)
    if (s.launch < RELEASE) return
    if (held) this.effect('catapult', s.pos.clone())
    const t = (s.launch - RELEASE) / (1 - RELEASE)
    s.pos.z = -EXIT * t * t
    s.speed = 2 * EXIT * t / (LAUNCH_SECONDS * (1 - RELEASE))
    s.vel.z = -s.speed
    if (s.launch === 1) {
      s.phase = 'flight'
      this.combat.spawn(s)
    }
  }

  private fly(dt: number, input: Controls) {
    const s = this.state
    const rates = this.rates
    rates.x = turn(rates.x, input.pitch * 1.96, dt)
    rates.y = turn(rates.y, input.yaw * 1.84, dt)
    rates.z = MathUtils.damp(rates.z, input.roll * 2.96, input.roll ? 14 : 28, dt)
    // Take off the transient bank before steering so yaw alone makes a level turn.
    // Manual roll rotates the pilot's persistent frame of reference.
    s.rot.multiply(this.delta.setFromAxisAngle(Z, -this.bank))
    s.rot.multiply(this.delta.setFromAxisAngle(Y, rates.y * dt))
    s.rot.multiply(this.delta.setFromAxisAngle(X, rates.x * dt))
    this.bank = MathUtils.damp(this.bank, rates.y * 0.39, 9, dt)
    s.rot.multiply(this.delta.setFromAxisAngle(Z, this.bank + rates.z * dt)).normalize()

    s.throttle = input.throttleTarget === undefined
      ? MathUtils.clamp(s.throttle + input.throttle * dt * 0.68, 0, 1)
      : MathUtils.damp(s.throttle, input.throttleTarget, 19, dt)
    this.recharge -= dt
    s.boosting = input.turbo && (s.boosting || s.boost > 0.17)
    if (s.boosting) {
      this.recharge = 0.85
      s.boost = Math.max(0, s.boost - dt / 3)
      if (!s.boost) s.boosting = false
    } else if (this.recharge <= 0) s.boost = Math.min(1, s.boost + dt / 5.5)
    const target = s.boosting ? 215 : 12 + s.throttle * 88
    s.speed = MathUtils.damp(s.speed, target, s.boosting ? 8 : 4.5, dt)
    s.vel.set(0, 0, -s.speed).applyQuaternion(s.rot)
    s.pos.addScaledVector(s.vel, dt)
  }
}
