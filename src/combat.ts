import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import { BASESTAR, GALACTICA_POD as pod } from './shared'
import { insideHull } from './combatHull'
import type { Bolt, Effect, Raider, Ship, State } from './shared'

// Use the same convergence cone for the guns and director.
export function inFiringCone(s: State) {
  if (!s.lead) return false
  ahead.set(0, 0, -1).applyQuaternion(s.rot)
  return offset.subVectors(s.lead, s.pos).normalize().dot(ahead) > 0.991
}

const GUN_SPEED = 520
const RAIDER_GUN_SPEED = 228
const UP = new Vector3(0, 1, 0)
const PITCH = new Vector3(1, 0, 0)
const ROLL = new Vector3(0, 0, 1)
const origin = new Vector3()
const ahead = new Vector3()
const offset = new Vector3()
const aim = new Vector3()
const heading = new Vector3()
const frame = new Matrix4()
const attitude = new Quaternion()
const bank = new Quaternion()

interface Pilot {
  evade: number
  cooldown: number
  attackPod: boolean
}

// Solve |offset + velocity * t| = boltSpeed * t for the first positive impact time.
function intercept(from: Vector3, ship: Ship, boltSpeed: number, result: Vector3) {
  offset.subVectors(ship.pos, from)
  const a = boltSpeed ** 2 - ship.vel.lengthSq()
  const b = offset.dot(ship.vel)
  // Ignore unreachable solutions during the first few frames of catapult overspeed.
  const t = a > 0 ? (b + Math.sqrt(b * b + a * offset.lengthSq())) / a : 0
  return result.copy(ship.pos).addScaledVector(ship.vel, t)
}

function lookAlong(ship: Ship, direction: Vector3, angle: number, dt: number) {
  frame.lookAt(origin, direction, UP)
  attitude.setFromRotationMatrix(frame).multiply(bank.setFromAxisAngle(ROLL, angle))
  // Nose down into the attack, presenting the curved dorsal armor.
  attitude.multiply(bank.setFromAxisAngle(PITCH, -0.29))
  ship.rot.slerp(attitude, 1 - Math.exp(-6 * dt))
}

export class Combat {
  private pilots: Pilot[] = []
  private expiry = new WeakMap<Bolt, number>()
  private cooldown = 0
  private triggerHeld = false
  private bufferedShot = 0
  private recharge = 0
  private elapsed = 0
  private lead = new Vector3()

  constructor(private effect: Effect) {}

  spawn(s: State) {
    this.pilots.length = 0
    this.elapsed = this.cooldown = this.bufferedShot = this.recharge = 0
    this.triggerHeld = false
    // Lead section is already on final approach, following sections peel off
    // from the bearing of the Basestar to strafe Galactica's forward flight pod.
    const formation = [
      [13, 10, -227], [74, 37, -268], [-107, 43, -391],
      [164, 5, -428], [126, 109, -465], [50, 82, -595],
    ]
    const count = Math.min(10, s.wave + 4)
    for (let id = 0; id < count; id++) {
      const pos = s.pos.clone()
      if (formation[id]) pos.add(new Vector3(...formation[id]))
      else pos.lerp(BASESTAR, 0.14 + (id - 6) * 0.035).add(new Vector3((id % 2 ? 1 : -1) * 93, 0, 0))
      const vel = pos.clone().sub(BASESTAR).normalize().multiplyScalar(29)
      const r = { pos, rot: new Quaternion(), vel, id, hp: 4 }
      lookAlong(r, vel, Math.sin(id + 1) * 0.5, 1)
      s.raiders.push(r)
      this.pilots.push({ evade: 0, cooldown: 0.65 + id * 0.38, attackPod: id === 2 || id === 4 })
    }
    this.selectTarget(s)
  }

  step(s: State, dt: number, fire: boolean) {
    this.elapsed += dt
    this.cooldown -= dt
    this.recharge -= dt
    if (this.recharge < 0) s.shield = Math.min(1, s.shield + dt * 0.06)
    for (const r of s.raiders) this.moveRaider(s, r, dt)
    this.selectTarget(s)
    // Remember a new trigger pull during the previous pair's recycle time.
    // Holding the trigger still stops immediately on release.
    if (fire && !this.triggerHeld) this.bufferedShot = .15
    this.triggerHeld = fire
    this.bufferedShot -= dt
    if ((fire || this.bufferedShot > 0) && this.cooldown <= 0) {
      this.shoot(s)
      this.bufferedShot = 0
    }
    for (let i = s.bolts.length - 1; i >= 0; i--) {
      const bolt = s.bolts[i]
      bolt.pos.addScaledVector(bolt.vel, dt)
      if (s.time >= (this.expiry.get(bolt) ?? 0) || this.hit(s, bolt)) s.bolts.splice(i, 1)
    }
    if (insideHull(s.pos)) s.hull = 0
    if (s.hull === 0 || s.raiders.length === 0) {
      s.phase = s.hull ? 'clear' : 'dead'
      s.boosting = false
      if (!s.hull) this.effect('explode', s.pos.clone())
    }
  }

  private moveRaider(s: State, r: Raider, dt: number) {
    const p = this.pilots[r.id]
    const side = r.id % 2 ? 1 : -1
    const phase = this.elapsed * 1.15 + r.id * 2.37
    const range = r.pos.distanceTo(s.pos)
    const diff = Math.min(6, s.wave - 1)
    p.cooldown -= dt
    p.evade -= dt
    // Break off at the merge. Hold course long enough to clear the player before turning.
    if (range < 76 && !p.attackPod && p.evade < -0.9) p.evade = 1.8 + r.id * 0.1
    if (p.attackPod && (r.pos.distanceToSquared(pod) < 160 ** 2 || this.elapsed > 5.5)) {
      p.attackPod = false
      p.evade = 1.3
    }
    if (p.attackPod) aim.copy(pod)
    else intercept(r.pos, s, RAIDER_GUN_SPEED, aim)

    if (p.evade > 0) {
      heading.copy(r.vel).normalize()
      heading.y += 0.27
      heading.x += side * 0.19
    } else if (p.attackPod) {
      heading.copy(aim)
      heading.y += 115
      heading.sub(r.pos)
    } else {
      heading.copy(s.pos)
      heading.x += side * 32 + 20 * Math.sin(phase)
      heading.y += 21 * Math.cos(phase * 0.7) + 14
      heading.sub(r.pos)
    }
    const catchUp = MathUtils.smoothstep(range, 390, 890) * MathUtils.smoothstep(this.elapsed, 3, 6)
    const speed = 49 + diff * 3 + catchUp * 110 + (p.evade > 0 ? 25 : 0)
    heading.normalize().multiplyScalar(speed)
    r.vel.lerp(heading, 1 - Math.exp(-1.75 * dt))
    r.pos.addScaledVector(r.vel, dt)
    lookAlong(r, r.vel, 0.59 * Math.sin(phase + 1), dt)
    heading.subVectors(aim, r.pos).normalize()
    if (p.cooldown > 0 || p.evade > 0 || range > 720 || r.vel.dot(heading) < 7) return
    p.cooldown = 2.5 + 0.49 * Math.sin(phase) - diff * 0.14
    // A slightly drifting aim leaves room for a last-moment defensive maneuver.
    aim.x += Math.sin(phase * 1.55) * 5
    aim.y += Math.cos(phase * 2.25) * 4
    this.addBolt(s, r.pos.clone(), aim, true)
    this.effect('enemy', r.pos.clone())
  }

  private selectTarget(s: State) {
    ahead.set(0, 0, -1).applyQuaternion(s.rot)
    let best = -Infinity
    let target = null
    for (const r of s.raiders) {
      offset.subVectors(r.pos, s.pos)
      const d = Math.max(0.1, offset.length())
      const score = offset.dot(ahead) / d - d / 12000 + (s.target === r ? 0.006 : 0)
      if (score > best) {
        best = score
        target = r
      }
    }
    s.target = target
    s.lead = target && intercept(s.pos, target, GUN_SPEED, this.lead)
  }

  private shoot(s: State) {
    this.cooldown = 0.139
    if (inFiringCone(s) && s.lead) aim.copy(s.lead)
    else aim.copy(s.pos).addScaledVector(ahead, 280)
    for (const side of [-1, 1]) {
      const muzzle = new Vector3(side * 3, -0.55, -2.6).applyQuaternion(s.rot).add(s.pos)
      this.addBolt(s, muzzle, aim, false)
      s.shots++
    }
    this.effect('fire', s.pos.clone())
  }

  private addBolt(s: State, pos: Vector3, target: Vector3, hostile: boolean) {
    const vel = target.clone().sub(pos).normalize().multiplyScalar(hostile ? RAIDER_GUN_SPEED : GUN_SPEED)
    const bolt = { pos, vel, hostile }
    s.bolts.push(bolt)
    this.expiry.set(bolt, s.time + (hostile ? 3.4 : 2.4))
  }

  private hit(s: State, bolt: Bolt): boolean {
    if (insideHull(bolt.pos)) {
      this.effect('impact', bolt.pos.clone())
      return true
    }
    if (bolt.hostile) {
      if (bolt.pos.distanceToSquared(s.pos) <= 23) {
        this.recharge = 4
        const damage = 0.095
        s.hull = Math.max(0, s.hull - Math.max(0, damage - s.shield))
        s.shield = Math.max(0, s.shield - damage)
        this.effect('hit', bolt.pos.clone())
        return true
      }
      return false
    }
    for (const r of s.raiders) {
      if (r.pos.distanceToSquared(bolt.pos) > 83) continue
      if (--r.hp === 0) {
        this.effect('explode', r.pos.clone())
        s.kills++
        s.raiders.splice(s.raiders.indexOf(r), 1)
        this.selectTarget(s)
      } else this.effect('impact', bolt.pos.clone())
      return true
    }
    return false
  }
}
