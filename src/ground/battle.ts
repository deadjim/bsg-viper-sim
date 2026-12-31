import { costume } from './costume'
import { lz } from './landing'
import { Box3, MathUtils, Ray, Vector3 as V } from 'three'
import { fronts, weapons, type Planet } from './brief'
import type { Cue } from './radio'
type Cover = { x: number; z: number; w: number; d: number; h: number }
export type Terrain = { height: (x: number, z: number) => number; cover: Cover[] }
const { clamp } = MathUtils
const up = (n: number) => new V(0, n, 0)
const distance = (a: V, b: V) => Math.hypot(a.x - b.x, a.z - b.z)
export class Unit {
  hp = 85
  shield = 0
  hit = 0
  recoil = 0
  death = 0
  walk = 0
  next = 0
  yaw = 0
  kick = new V()
  muzzle = new V()
  // Animated visor centre relative to the moving root, in metres.
  helmet = new V(0, costume.visor / 1000, 0)
  goal?: V
  rethink = 0
  constructor(
    public pos: V,
    public id: number,
    public gold: boolean,
  ) {
    if (gold) {
      this.hp = 255
      this.shield = 170
    }
  }
}
export type Shot = {
  pos: V
  vel: V
  damage: number
  life: number
  kind: 'plasma' | 'heavy' | 'grenade'
  pulse: number
}
export type Fx = { pos: V; kind: 'hit' | 'blast' | 'shield' | 'laser' | 'red'; end?: V }
export type Node = { pos: V; hp: number }
export class Battle {
  player = new V(0, 0, 14)
  yaw = 0
  pitch = -0.071
  lift = 0
  grounded = true
  stride = 0
  speed = 0
  armor = 100
  shield = 100
  sinceHit = 10
  regen = false
  hurt = 0
  confirmed = 0
  headshot = false
  kick = new V()
  recoil = 0
  throwing = 0
  heat = [0, 0, 0]
  jam = [false, false, false]
  cooldown = 0
  charges = 3
  weapon = 0
  rifle = false
  fired = [0, 0, 0]
  kills = 0
  wave = 1
  hold = 100
  breached = false
  time = 0
  ended = ''
  ending = 0
  message = ''
  until = 0
  units: Unit[] = []
  nodes: Node[] = []
  loot: V[] = []
  shots: Shot[] = []
  fx: Fx[] = []
  walls: Box3[] = []
  comm = 0
  radioUntil = 7
  nextWave = 0
  private counter = 0
  constructor(
    public planet: Planet,
    public terrain: Terrain,
    public sound: (cue: Cue) => void,
    public touch = false,
  ) {
    this.player.y = terrain.height(0, 14)
    for (const c of terrain.cover) {
      const mid = new V(c.x, terrain.height(c.x, c.z) + (c.h - 3) / 2, c.z)
      this.walls.push(new Box3().setFromCenterAndSize(mid, new V(c.w, c.h + 3, c.d)))
    }
    const sites = this.defend
      ? [[-4.1, 8.35]]
      : planet === 'kobol'
        ? [
            [-10.6, -3.8],
            [12.8, -4.9],
            [3.55, -16.3],
          ]
        : [
            [-12.7, -6.6],
            [10, -11],
            [-2.9, -17.7],
          ]
    for (const [x, z] of sites) this.nodes.push({ pos: new V(x, terrain.height(x, z), z), hp: 120 })
    this.spawn()
    // Keep the approach to the port sill clear. The engine block and nose
    // also block incoming fire when used as cover.
    for (const [w, h, d, z] of [
      [2.87, 2.8, 4.4, 1.15],
      [1.3, 2.1, 5.6, -3.75],
      [2.74, 1.27, 1.62, -1.85], // inboard cannon fairings
      [4.14, 0.93, 1.71, -0.21], // swept inner wing, ahead of the clipped tips
      [5.41, 0.72, 1.07, 0.1],
      [6.4, 0.52, 0.75, 0.27],
      [6.4, 1.36, 2.35, 1.8],
    ])
      this.walls.push(new Box3().setFromCenterAndSize(lz.clone().add(new V(0, h / 2, z)), new V(w, h, d)))
  }
  get won() {
    return this.ended === 'Mission complete'
  }
  get failed() {
    return !!this.ended && !this.won
  }
  get defend() {
    return this.planet === 'caprica'
  }
  get clock() {
    return Math.max(0, 180 - Math.floor(this.time))
  }
  get remaining() {
    return this.nodes.filter((n) => n.hp > 0).length
  }
  get enemies() {
    return this.units.filter((u) => u.hp > 0)
  }
  get eye() {
    return this.player.clone().add(up(1.65))
  }
  get aim() {
    return new V(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    )
  }
  get orders() {
    if (this.defend) return 'Hold evac beacon  •  ' + Math.ceil(this.hold) + '%'
    if (this.planet === 'carillon' && !this.breached) return 'Breach perimeter  •  Advance 8 m'
    if (this.remaining)
      return (
        (this.planet === 'kobol' ? 'Shoot scanner pylons' : 'Destroy fuel relays') +
        '  ' +
        (3 - this.remaining) +
        '/3'
      )
    return this.wave === 1 ? 'Clear the patrol' : 'Eliminate command guard'
  }
  notify(s: string, seconds = 1.55) {
    this.message = s
    this.until = this.time + seconds
  }
  spawn() {
    const openings = {
      caprica: [
        [-2.9, 9.05], // pushing past the overturned landram
        [0.26, 3],
        [4.25, -2.85],
        [-6.8, -6],
      ],
      kobol: [
        [5.3, -1.8], // second rank behind the cut stone
        [-0.3, -1.4],
        [-3.14, 7.8],
        [-7.35, -8.2],
      ],
      carillon: [
        [-3.4, 4.4], // flanking out of the western rock face
        [0.32, 7.6],
        [0.48, -3.55],
        [-8.1, -4.8],
      ],
    }
    const positions =
      this.counter === 0
        ? openings[this.planet]
        : [
            [0, -10],
            [-9, -8],
            [10, -10],
            [-15, 4],
            [15, 6],
            [4, -17],
            [-6, -16],
          ]
    const count = this.counter === 0 ? 4 : this.wave === 3 ? 7 : 5
    for (let i = 0; i < count; i++) {
      let [x, z] = positions[i]
      let p = new V(x, this.terrain.height(x, z), z)
      for (let j = 0; j < 45 && (this.blocked(p) || distance(p, this.player) < 4); j++) {
        x = clamp(x + Math.cos(j * 2) * 0.28 * j, -21, 21)
        z = clamp(z + Math.sin(j * 2) * 0.28 * j, -20, 20)
        p.set(x, this.terrain.height(x, z), z)
      }
      const u = new Unit(p, this.counter++, this.wave === 3 && i === 0)
      if (this.planet === 'carillon' && this.wave === 3 && !u.gold) u.hp = 135
      u.next =
        this.time + (this.planet === 'kobol' ? 1.27 : this.planet === 'carillon' ? 1.71 : 1.41) + i * 0.46
      u.yaw = Math.atan2(this.player.x - p.x, this.player.z - p.z)
      this.units.push(u)
    }
    if (this.wave === 3) {
      this.comms(2)
      this.sound('command')
      this.notify('Gold Command • Shield active', 3)
    } else if (this.wave === 2) this.comms(1)
  }
  comms(i: number) {
    this.comm = i
    this.radioUntil = this.time + 6
  }
  blocked(p: V, r = 0.38) {
    return this.walls.some(
      (b) =>
        p.x > b.min.x - r &&
        p.x < b.max.x + r &&
        p.z > b.min.z - r &&
        p.z < b.max.z + r &&
        p.y < b.max.y - 0.03,
    )
  }
  private floor(p: V) {
    let y = this.terrain.height(p.x, p.z)
    for (const b of this.walls)
      if (p.x > b.min.x - 0.38 && p.x < b.max.x + 0.38 && p.z > b.min.z - 0.38 && p.z < b.max.z + 0.38)
        y = Math.max(y, b.max.y)
    return y
  }
  slide(p: V, delta: V, actor = false) {
    for (const k of ['x', 'z'] as const) {
      const old = p[k]
      p[k] = clamp(old + delta[k], k === 'x' ? -23 : -22, k === 'x' ? 23 : 22)
      if (
        this.blocked(p) ||
        this.nodes.some((n) => n.hp > 0 && distance(p, n.pos) < 0.97) ||
        this.units.some((u) => u.hp > 0 && p !== u.pos && distance(p, u.pos) < 0.8) ||
        (actor && distance(p, this.player) < 1.1)
      )
        p[k] = old
    }
    if (actor) p.y = this.terrain.height(p.x, p.z)
  }
  wall(ray: Ray, max = 80) {
    const hit = new V()
    for (const b of this.walls) if (ray.intersectBox(b, hit)) max = Math.min(max, ray.origin.distanceTo(hit))
    for (let t = 0.4; t < Math.min(55, max); t += 0.52) {
      ray.at(t, hit)
      if (hit.y < this.terrain.height(hit.x, hit.z)) return t
    }
    return max
  }
  hurtPlayer(n: number) {
    const old = this.shield
    this.shield = Math.max(0, old - n)
    this.armor = Math.max(0, this.armor - Math.max(n - old, 0))
    this.hurt = 1
    this.sinceHit = 0
    this.regen = false
    if (old >= 25 && this.shield < 25) this.sound('alarm')
    this.sound(old > 0 && !this.shield ? 'break' : 'hit')
  }
  damage(u: Unit, n: number, point: V) {
    if (u.hp <= 0) return
    this.confirmed = 0.23
    u.hit = 1
    const absorbed = Math.min(u.shield, n)
    u.shield -= absorbed
    if (absorbed && !u.shield) {
      this.sound('break')
      this.notify('Command shield down')
      u.next += 0.65
    }
    u.hp = Math.max(0, u.hp - n + absorbed)
    this.fx.push({ kind: absorbed ? 'shield' : 'hit', pos: point.clone() })
    if (!u.hp) {
      this.kills++
      this.sound('kill')
      this.loot.push(u.pos.clone())
      this.notify((u.gold ? 'Command unit' : 'Centurion') + ' down   +' + (u.gold ? 500 : 100))
    }
  }
  equip(w: number) {
    if (w === 2 && !this.rifle) {
      this.notify('Recover a rifle from a fallen Centurion')
      return
    }
    this.weapon = w
    this.sound('switch')
    this.notify(weapons[w], 0.75)
  }
  // A small aim cone helps discrete keyboard turns and thumb tracking.
  target() {
    const ray = new Ray(this.eye, this.aim)
    let limit = this.wall(ray)
    let best: Unit | Node | undefined,
      error = Infinity
    const test = (u: Unit | Node) => {
      if (u.hp <= 0) return
      const unit = u instanceof Unit
      const drop = unit ? costume.visor / 1000 - u.helmet.y : 0
      const center = u.pos.clone().add(up(unit ? 1.16 - drop * 0.5 : 1.6))
      const along = center.clone().sub(ray.origin).dot(ray.direction)
      if (along <= 0 || along > limit + 0.15) return
      const projected = ray.at(along, new V())
      const horizontal = distance(center, projected)
      const vertical = Math.max(0, Math.abs(center.y - projected.y) - (unit ? 0.56 - drop * 0.5 : 0.98))
      const gap = Math.hypot(horizontal, vertical)
      const alignment = (gap - (unit ? 0.36 : 0.64)) / along
      if (alignment > (this.touch ? 0.083 : 0.052)) return
      const to = center.clone().sub(ray.origin)
      if (
        this.wall(new Ray(ray.origin, to.clone().normalize()), to.length()) < to.length() - 0.3 &&
        alignment > 0
      )
        return
      const score = Math.max(0, alignment) * 160 + along * 0.02
      if (score < error) {
        best = u
        error = score
      }
    }
    this.units.forEach(test)
    if (!this.defend) this.nodes.forEach(test)
    if (best) limit = best.pos.distanceTo(ray.origin)
    const point = ray.at(limit, new V())
    let head = false
    if (best instanceof Unit) {
      const visor = best.pos.clone().add(best.helmet)
      const offset = ray.closestPointToPoint(visor, new V()).sub(visor)
      // Tight head bonus inside the ordinary touch/keyboard aim cone.
      head = offset.y > -0.17 && offset.y < 0.23 && Math.hypot(offset.x, offset.z) < 0.19
      if (head) point.copy(visor)
      else point.copy(best.pos).add(up(best.helmet.y - 0.49))
    } else if (best) point.copy(best.pos).add(up(1.35))
    return { best, point, head }
  }
  shoot() {
    const w = this.weapon
    if (this.cooldown > 0 || this.jam[w]) return
    this.cooldown = [0.21, 0.092, 0.38][w]
    this.heat[w] = Math.min(1, this.heat[w] + [0.155, 0.09, 0.245][w])
    if (this.heat[w] >= 1) {
      this.jam[w] = true
      this.sound('alarm')
    }
    this.fired[w]++
    this.recoil = 1
    this.sound((['laser', 'pulse', 'rifle'] as const)[w])
    const { best, point, head } = this.target()
    this.headshot = head
    this.fx.push({
      pos: this.eye
        .clone()
        .addScaledVector(this.aim, 1.6)
        .add(new V(0.32 * Math.cos(this.yaw), -0.24, 0.32 * Math.sin(this.yaw))),
      kind: w === 2 ? 'red' : 'laser',
      end: point,
    })
    if (best) {
      const n = [44, 24, 92][w]
      if (best instanceof Unit) this.damage(best, n * (head ? 2 : 1), point)
      else {
        best.hp -= n
        this.confirmed = 0.22
        if (best.hp <= 0) this.explode(point)
      }
    } else this.fx.push({ pos: point, kind: 'hit' })
  }
  grenade() {
    if (this.throwing > 0) return
    if (!this.charges) {
      this.notify('No charges • Collect cells')
      return
    }
    this.charges--
    this.throwing = 1
    this.sound('switch')
    this.shots.push({
      pos: this.eye,
      vel: this.aim.multiplyScalar(13).add(up(4)),
      damage: 155,
      life: 1.65,
      kind: 'grenade',
      pulse: 0,
    })
  }
  explode(p: V) {
    this.sound('blast')
    this.fx.push({ pos: p.clone(), kind: 'blast' })
    for (const u of this.enemies) {
      const d = u.pos.distanceTo(p)
      if (d > 6) continue
      u.kick.copy(u.pos).sub(p).normalize().multiplyScalar(16)
      this.damage(u, Math.max(0, 180 - d * 27), u.pos.clone().add(up(1)))
    }
    for (const node of this.nodes) if (!this.defend && node.hp > 0 && node.pos.distanceTo(p) < 4) node.hp = 0
    const dist = this.player.distanceTo(p)
    if (dist < 5) {
      this.kick.copy(this.player).sub(p).normalize().multiplyScalar(13)
      this.hurtPlayer((5 - dist) * 10)
    }
  }
  private projectiles(dt: number) {
    this.shots = this.shots.filter((s) => {
      s.life -= dt
      if (s.kind === 'grenade') {
        s.vel.y -= 16 * dt
        s.pulse -= dt
        if (s.pulse < 0) {
          this.sound('beep')
          s.pulse = 0.085 + s.life * 0.22
        }
        if (s.life <= 0) {
          this.explode(s.pos)
          return false
        }
      }
      const p = s.pos.clone().addScaledVector(s.vel, dt)
      if (this.blocked(p, 0.06) || p.y < this.terrain.height(p.x, p.z) + 0.08) {
        if (s.kind !== 'grenade') {
          this.fx.push({ pos: p, kind: 'hit' })
          return false
        }
        if (this.blocked(p, 0.06)) {
          s.vel.x *= -0.46
          s.vel.z *= -0.46
        }
        if (s.vel.y < 0) s.vel.y *= -0.39
        s.vel.multiplyScalar(0.7)
      } else s.pos.copy(p)
      if (
        s.kind !== 'grenade' &&
        distance(s.pos, this.player) < 0.61 &&
        Math.abs(s.pos.y - this.player.y - 1) < 1
      ) {
        this.hurtPlayer(s.damage)
        return false
      }
      return s.life > 0
    })
  }
  private tactics(u: Unit, dt: number) {
    u.hit = Math.max(0, u.hit - dt * 4)
    u.recoil = Math.max(0, u.recoil - dt * 3.7)
    this.slide(u.pos, u.kick.clone().multiplyScalar(dt), true)
    u.kick.multiplyScalar(Math.exp(-6 * dt))
    if (!u.hp) {
      u.death = Math.min(1, u.death + dt * 1.4)
      return
    }
    const d = distance(this.player, u.pos)
    const to = this.player.clone().sub(u.pos)
    u.yaw = Math.atan2(to.x, to.z)
    const side = u.id % 2 ? 1 : -1
    const toward = to.setY(0).normalize()
    const lateral = new V(toward.z, 0, -toward.x)
    if (this.time > u.rethink) {
      u.rethink = this.time + 2 + (u.id % 4) * 0.39
      u.goal = undefined
      if (d > 9 || u.hit > 0) {
        let cost = 11
        for (const box of this.walls) {
          const corner = box.getCenter(new V())
          corner.x = side > 0 ? box.max.x + 0.85 : box.min.x - 0.85
          corner.z += 0.65
          const rank = distance(corner, u.pos) + distance(corner, this.player) * 0.36
          if (rank < cost && !this.blocked(corner)) {
            cost = rank
            u.goal = corner
          }
        }
      }
    }
    const rushing = this.defend && u.id % 3 === 0 && this.time > 5
    let move = toward
      .clone()
      .multiplyScalar(d > 8 ? 1 : d < 4 ? -0.65 : 0.18)
      .addScaledVector(lateral, Math.sin(this.time * 1.2 + u.id * 3) * 0.85)
    if (this.planet === 'kobol' && u.id === 2 && this.time < 3) move.set(0.22, 0, 0.5)
    else if (this.planet === 'carillon' && u.id === 0 && this.time < 2) move.set(0.66, 0, 0.12)
    else if (this.planet === 'carillon' && u.id === 1 && this.time >= 0.96 && this.time < 3.1)
      move.set(1, 0, -0.25)
    else if (u.id === 1 && this.time < 2.4) move = toward.clone().multiplyScalar(0.62)
    else if (u.goal) move = u.goal.clone().sub(u.pos).setY(0)
    if (rushing) move = this.nodes[0].pos.clone().sub(u.pos).setY(0)
    u.walk = (u.next - this.time < 0.55 ? 0.15 : 1) * (u.hit > 0.4 ? 0.15 : 1) * Math.min(move.length(), 1)
    const prev = u.pos.clone()
    this.slide(u.pos, move.normalize().multiplyScalar(dt * u.walk * (u.gold ? 1.6 : 2.05)), true)
    if (distance(prev, u.pos) < dt * 0.1 && u.walk > 0.2) {
      this.slide(u.pos, lateral.multiplyScalar(side * dt * 1.75), true)
      u.goal = undefined
    }
    if (this.time >= u.next) {
      // Give the squad time to move out from behind hard cover.
      const ray = new Ray(u.pos.clone().add(up(1.3)), this.eye.sub(u.pos).sub(up(1.3)).normalize())
      if (this.wall(ray, d) < d - 0.15) {
        u.next = this.time + 0.82
        u.goal = undefined
        u.rethink = this.time + 1
        return
      }
      const pos = u.muzzle.lengthSq()
        ? u.muzzle.clone()
        : u.pos.clone().add(up(1.36)).addScaledVector(toward, 1)
      const vel = this.player.clone().add(up(1.2)).sub(pos)
      const miss = Math.sin(u.id * 7 + this.time * 5) * (u.gold ? 0.33 : 0.078 * d)
      vel.addScaledVector(new V(toward.z, 0, -toward.x), miss)
      this.shots.push({
        pos,
        vel: vel.normalize().multiplyScalar(u.gold ? 24 : 18),
        kind: u.gold ? 'heavy' : 'plasma',
        life: 2.8,
        damage: u.gold ? 24 : 13,
        pulse: 0,
      })
      u.recoil = 1
      u.next = this.time + (u.gold ? 1.42 : 2.4 + (u.id % 4) * 0.28)
      this.sound(u.gold ? 'rifle' : 'enemy')
    }
  }
  private mission(dt: number) {
    if (this.planet === 'carillon' && !this.breached && this.player.z <= 6) {
      this.breached = true
      this.comms(1)
      this.notify('Perimeter breached')
    }
    if (this.defend) {
      const base = this.nodes[0].pos
      const contest = this.enemies.some((u) => distance(base, u.pos) < 3)
      const close = distance(base, this.player) < 7.1
      this.hold = clamp(this.hold + dt * (contest && !close ? -5 : close ? 3 : 0), 0, 100)
      if (contest && !close) this.notify('Beacon contested • Return to defend', 0.4)
    }
    if (this.time > 6 && this.comm === 0 && this.planet !== 'carillon') this.comms(1)
    if (!this.armor || !this.hold || (!this.clock && this.planet === 'carillon')) {
      this.ended = !this.armor ? 'Warrior lost' : !this.hold ? 'Beacon lost' : 'Mines ignited'
      return
    }
    if (
      this.enemies.length ||
      (!this.defend && (this.remaining || (!this.breached && this.planet === 'carillon')))
    )
      return
    if (this.wave === 3) {
      this.shots.length = 0
      this.ended = 'Mission complete'
      this.comms(3)
      this.sound('regen')
      return
    }
    if (!this.nextWave) {
      this.nextWave = this.time + 3
      this.notify('Reinforcements inbound', 3)
    }
    if (this.time >= this.nextWave) {
      this.nextWave = 0
      this.wave += this.defend ? 1 : 2
      this.spawn()
    }
  }
  step(dt: number, x: number, z: number, sprint: boolean, fire: boolean) {
    if (this.ended) {
      this.ending += dt
      if (!this.won) return
    }
    this.time += dt
    this.sinceHit += dt
    if (this.sinceHit > 3.6 && this.shield < 100) {
      if (!this.regen) this.sound('regen')
      this.regen = true
      this.shield = Math.min(100, this.shield + dt * 31)
    }
    this.cooldown -= dt
    this.recoil = Math.max(0, this.recoil - 6.5 * dt)
    this.throwing = Math.max(0, this.throwing - 2.5 * dt)
    this.hurt = Math.max(0, this.hurt - 2 * dt)
    this.confirmed = Math.max(0, this.confirmed - dt)
    this.heat.forEach((v, i) => {
      this.heat[i] = Math.max(0, v - dt * (this.jam[i] ? 0.62 : fire && this.weapon === i ? 0.18 : 0.46))
      if (this.heat[i] < 0.15) this.jam[i] = false
    })
    this.lift -= dt * 19
    this.player.y += this.lift * dt
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw)
    const delta = new V(x * c + z * s, 0, x * s - z * c).clampLength(0, 1).multiplyScalar(sprint ? 8.6 : 5.5)
    this.speed = delta.length()
    this.stride += dt * this.speed * 2.1
    this.slide(this.player, delta.add(this.kick).multiplyScalar(dt))
    this.kick.multiplyScalar(Math.exp(-6 * dt))
    const floor = this.floor(this.player)
    // Follow smooth downhill slopes without treating each step as a fall.
    const snap = this.grounded && this.lift <= 0 ? 0.12 : 0.001
    this.grounded = this.player.y <= floor + snap
    if (this.grounded) {
      this.player.y = floor
      this.lift = 0
    }
    if (fire && !this.won) this.shoot()
    this.units.forEach((u) => this.tactics(u, dt))
    this.units = this.units.filter((u) => u.death < 1)
    if (this.won) return
    this.projectiles(dt)
    this.loot = this.loot.filter((p) => {
      if (distance(p, this.player) > 2) return true
      this.shield = Math.min(100, this.shield + 42)
      this.armor = Math.min(100, this.armor + 18)
      this.charges = Math.min(5, this.charges + 1)
      this.notify(this.rifle ? 'Shield cell + charge' : 'Cylon rifle acquired • Slot 3')
      this.rifle = true
      this.sound('switch')
      return false
    })
    this.mission(dt)
  }
  get radio() {
    return fronts[this.planet].comms[this.comm]
  }
  jump() {
    if (this.grounded) {
      this.lift = 7.4
      this.grounded = false
      this.sound('step')
    }
  }
}
