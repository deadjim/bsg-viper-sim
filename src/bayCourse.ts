import { MathUtils, Vector3 } from 'three'
import { GALACTICA, GALACTICA_ROT, type Controls, type State } from './shared'

const inverse = GALACTICA_ROT.clone().invert()
const heading = new Vector3()
const { clamp, damp } = MathUtils

export function mouth(side: number) {
  return new Vector3(side * 445, -35, 451).applyQuaternion(GALACTICA_ROT).add(GALACTICA)
}

const offset = new Vector3()
export function station(s: State) {
  offset.subVectors(s.pos, GALACTICA).applyQuaternion(inverse)
  return offset.x < 0 ? -1 : 1
}

export function relative(s: State, side: number) {
  return new Vector3().subVectors(s.pos, mouth(side)).applyQuaternion(inverse)
}

// Use the actual attitude of the pod rather than a spherical arrival radius.
// A fighter crossing the lane sideways or launching away cannot be captured.
export function inbound(s: State) {
  const side = station(s)
  const { x, y, z } = relative(s, side)
  if (z < -14 || z > 175 || Math.abs(x) > 18 + z * 0.14 || Math.abs(y) > 7 + z * 0.09) return 0
  heading.set(0, 0, -1).applyQuaternion(s.rot).applyQuaternion(inverse)
  return heading.z < -0.68 ? side : 0
}

export const rollout = 155
export const eye = -6.8

// Coordinates measured in metres from the arresting pad. The skid field
// keeps a low pass clear of the runway until it is safe to set down.
export class Glide {
  auto = false
  drift = 0
  altitude = 8
  range = 0
  speed = 65
  lateral = 0
  vertical = 0
  throttle = 0.5

  get cue() {
    if (Math.abs(this.drift) > 3) return this.drift > 0 ? 'LEFT' : 'RIGHT'
    if (this.speed > 55 && this.range < 120) return 'BRAKE'
    if (this.altitude > 0.5 && this.range < 140) return 'DESCEND'
    return 'ON TRACK'
  }

  advance(dt: number, stick: Controls) {
    if (this.auto) {
      this.throttle = clamp(this.range / 310, 0.09, 0.86)
      this.lateral = damp(this.lateral, clamp(-this.drift * 1.85, -9, 9), 6, dt)
      const slope = Math.max(-0.8, this.range * 0.031 - 0.75)
      this.vertical = damp(this.vertical, clamp((slope - this.altitude) * 2.7, -6, 2), 7, dt)
    } else {
      this.throttle = stick.throttleTarget ?? clamp(this.throttle + stick.throttle * 0.74 * dt, 0, 1)
      this.lateral = damp(this.lateral, -stick.yaw * 8, 9, dt)
      this.vertical = damp(this.vertical, stick.pitch * 5, 9, dt)
    }
    this.speed = damp(this.speed, 21 + 76 * this.throttle, 4, dt)
    this.drift = clamp(this.drift + this.lateral * dt, -10, 10)
    this.range = Math.max(0, this.range - this.speed * dt)
    const safe = Math.abs(this.drift) <= 3 && this.speed <= 55
    const floor = Math.max(safe ? 0 : 0.6, this.range * 0.018 - 0.12)
    this.altitude = clamp(this.altitude + this.vertical * dt, floor, 10.5)
    return safe && this.range <= 6 && this.altitude < 0.1
  }
}
