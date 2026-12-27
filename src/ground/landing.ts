import { MathUtils, Vector3 } from 'three'

export const lz = new Vector3(4.4, 1, 14)
export type SurfacePhase = 'entry' | 'landing' | 'touchdown' | 'ground' | 'boarding' | 'boarded' | 'liftoff'
const { clamp, damp } = MathUtils

// Local approach coordinates. Positive range is short of the pad. The
// retro-thrusters allow backing out of an overshoot without a circuit.
export class Landing {
  drift = -2.5
  range = 32
  altitude = 14
  speed = 7
  lateral = 0
  auto = false

  step(dt: number, steer: number, thrust: number, climb: number) {
    if (this.auto) {
      this.speed = damp(this.speed, clamp(this.range * 1.45, -7, 12), 6, dt)
      this.lateral = damp(this.lateral, clamp(-this.drift * 1.9, -6, 6), 6, dt)
    } else {
      this.speed = clamp(this.speed + thrust * 11 * dt, -8, 15)
      this.lateral = damp(this.lateral, steer * 7, 10, dt)
      // Magnetic braking captures slow approaches, preserving overshoot
      // and reverse thrust for pilots who arrive too fast.
      if (!thrust && Math.abs(this.range) < 5 && Math.abs(this.speed) < 9)
        this.speed = damp(this.speed, this.range * 1.2, 6, dt)
    }
    this.drift = clamp(this.drift + this.lateral * dt, -6, 6)
    this.range = clamp(this.range - this.speed * dt, -6, 46)
    if (this.range === -6 || this.range === 46) this.speed = 0
    const miss = Math.hypot(this.range, this.drift)
    const floor =
      miss < 2.1 && Math.abs(this.speed) < 3 && Math.abs(this.lateral) < 3 ? 0 : Math.max(1.35, miss * 0.31)
    const sink = this.auto ? -clamp(this.altitude + 1, 2, 5) : climb * 4.7
    this.altitude = clamp(this.altitude + sink * dt, floor, 26)
    return this.altitude === 0
  }
}

export function canBoard(p: Vector3) {
  return Math.hypot(p.x - lz.x, p.z - lz.z + 0.75) <= 4.95
}
