import * as T from 'three'
import { fleet } from './fleet'
import type { Planet } from '../ground/brief'
import { mobile } from '../mobileViewport'
import type { Post } from '../post'
import { landing, launch } from './bays'
import { bridge, ready, lounge } from './command'
import { Room } from './kit'
import { corridor, back, type Hatch } from './corridor'
import { Panel } from './panel'
import { local, plan, radius, route, world, zone, inside, type Area, type Point } from './plan'

const { clamp, damp, smoothstep } = T.MathUtils
const build = { landing, launch, ready, bridge, lounge }
const delta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
const view = new T.Vector3()

// Dim workshop reflection probe, with fluorescent battens and a warm service
// hatch. Three prefilters it once for the different material roughness levels.
function probe() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#272b34'
  ctx.fillRect(0, 0, 512, 256)
  ctx.fillStyle = '#514e4a'
  ctx.fillRect(0, 125, 512, 131)
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ffda9a' : '#e1f5ff'
    ctx.fillRect(64 * i, 60, 45, 15)
    ctx.fillRect(64 * i + 50, 88, 5, 44)
  }
  const t = new T.CanvasTexture(c)
  t.mapping = T.EquirectangularReflectionMapping
  t.colorSpace = T.SRGBColorSpace
  return t
}

export class Ship {
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(65, 1, 0.055, 480)
  private sun = new T.DirectionalLight(0xfff2df, 1.77)
  private ambient = new T.HemisphereLight(0xd5e4ff, 0x998675, 1.25)
  private rooms = new Map<Area, Room>()
  private gates: Hatch[] = []
  private lamps = Array.from({ length: 5 }, () => new T.PointLight())
  private fleet = fleet()
  private frustum = new T.Frustum()
  private clip = new T.Matrix4()
  private portal = new T.Box3()
  private shadow?: Area
  private panel: Panel
  private pos: Point = { x: 0, z: 19 }
  private yaw = 0.49
  private pitch = 0.092
  private walking?: Area
  private path: Point[] = []
  private elevation = 0
  private bob = 0
  private steps = 0
  private time = 0
  private warming = false
  // Once aboard, use quiet moments to prepare one adjoining set at a time.
  // The same cached, batched scene is used on every visit. Keep everything
  // outside the open hatches out of the draw list.
  private warm() {
    if (this.warming || !this.active || this.rooms.size === 6) return
    this.warming = true
    const next = () => {
      this.warming = false
      if (!this.active) return
      if (!this.walking && !this.panel.keys.size && !this.panel.stick.x && !this.panel.stick.y) {
        const id = (['launch', 'ready', 'lounge', 'bridge'] as const).find((id) => !this.rooms.has(id))
        if (id) {
          const r = this.room(id)
          r.root.visible = false
          for (const o of r.root.children) {
            if (o instanceof T.Mesh && o.material.map && !o.material.map.isRenderTargetTexture)
              this.post.renderer.initTexture(o.material.map)
          }
        }
      }
      this.warm()
    }
    window.setTimeout(() => {
      if (window.requestIdleCallback) window.requestIdleCallback(next, { timeout: 600 })
      else next()
    }, 750)
  }
  private entry = 0
  private stall = 0
  constructor(
    private post: Post,
    private completed: Set<Planet>,
    private ui: { film: boolean },
    launch: (p: Planet) => void,
    private sound: (what: 'step' | 'door' | 'mute') => void,
  ) {
    this.panel = new Panel(
      completed,
      (id) => this.guide(id),
      () => {
        if (!this.action()) return
        if (this.area === 'ready') this.panel.show('brief')
        else {
          this.panel.root.hidden = true
          this.panel.reset()
          this.stop()
          launch(this.panel.target)
        }
      },
      () => {
        ui.film = !ui.film
        document.getElementById('film')!.setAttribute('aria-pressed', String(ui.film))
      },
      () => this.stop(),
      () => sound('mute'),
    )
    this.scene.background = new T.Color(0x030813)
    this.scene.environment = probe()
    this.scene.environmentIntensity = 0.45
    this.scene.fog = new T.FogExp2(0x606b7a, 0.013)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
    this.sun.shadow.normalBias = 0.018
    this.sun.shadow.bias = -0.00018
    this.sun.shadow.radius = 2
    this.scene.add(this.sun, this.sun.target, this.ambient, ...this.lamps, this.fleet.exterior)
    this.room('corridor')
    this.room('landing')
  }
  private room(area: Area) {
    let r = this.rooms.get(area)
    if (r) return r
    const p = plan[area]
    r = new Room(this.completed, this.panel.target)
    if (area === 'corridor') {
      this.gates = corridor(r)
      // Independent hatches stay visible when the service passage is culled.
      for (const hatch of this.gates) {
        const g = hatch.leaves[0].parent!
        for (const panel of hatch.leaves) r.batch(p.h, panel)
        r.batch(p.h, g)
        g.position.z += p.z
        this.scene.add(g)
      }
    } else {
      build[area](r)
      back(r, area)
    }
    r.batch(p.h)
    r.root.position.set(p.x, 0, p.z)
    r.root.rotation.y = p.yaw
    r.root.updateMatrixWorld(true)
    r.lights.forEach((l) => (l.visible = false))
    this.scene.add(r.root)
    this.rooms.set(area, r)
    return r
  }
  get active() {
    return !this.panel.root.hidden
  }
  private get area() {
    return zone(this.pos.x, this.pos.z)
  }
  private action() {
    const a = this.area,
      p = local(a, this.pos.x, this.pos.z)
    if (a === 'landing' && Math.hypot(p.x + 2.5, p.z - 15) < 4.85) return 'Board Viper'
    if (a === 'launch' && Math.hypot(p.x, p.z - 5.8) < 3.55)
      return mobile ? 'Launch tube' : 'Enter launch tube'
    if (a === 'ready' && Math.hypot(p.x, p.z + 4.85) < 2.7)
      return mobile ? 'Briefing' : 'Mission briefing console'
    return ''
  }
  private exitPath = new T.CatmullRomCurve3([
    new T.Vector3(-5.05, 3.67, 9.46),
    new T.Vector3(-4.35, 3.82, 10.18),
    new T.Vector3(-3.86, 3.68, 10.43),
    new T.Vector3(-3.8, 3.46, 11.32),
    new T.Vector3(-3.78, 3.16, 11.92),
    new T.Vector3(-3.74, 2.74, 12.55),
    new T.Vector3(-3.74, 2.18, 13.33),
    new T.Vector3(-3.6, 1.65, 14.64),
    new T.Vector3(-2.36, 1.65, 16.66),
    new T.Vector3(0, 1.65, 19),
  ])
  disembark(t: number, dt: number) {
    this.time += dt
    const k = t * t * (3 - 2 * t)
    const pos = this.exitPath.getPoint(k, this.camera.position)
    this.pos = { x: pos.x, z: pos.z }
    const settle = smoothstep(t, 0.51, 0.99)
    const glance = smoothstep(t, -0.15, 0.29) - smoothstep(t, 0.48, 0.82)
    this.yaw = T.MathUtils.lerp(
      Math.PI + 0.78 * (1 - smoothstep(t, 0.03, 0.34)),
      innerWidth < innerHeight ? 0.56 : 0.49,
      settle,
    )
    this.pitch = 0.092 - 0.94 * glance
    this.camera.rotation.set(this.pitch, this.yaw, 0.025 * Math.sin(t * Math.PI * 8), 'YXZ')
    this.entry = 1 - smoothstep(t, 0, 0.21)
    if (Math.floor(8 * t) > Math.floor(8 * (t - dt / 3.45)) && t < 0.89) this.sound('step')
    this.draw()
  }
  enter() {
    this.panel.root.hidden = false
    this.panel.show('walk')
    this.pos = world('landing', ...plan.landing.stop)
    this.yaw = innerWidth < innerHeight ? 0.56 : 0.49
    this.pitch = 0.092
    this.steps = this.bob = this.elevation = 0
    this.entry = 0
    this.panel.refresh(this.area, this.action(), undefined, this.ui.film)
  }
  private stop() {
    this.stall = 0
    this.walking = undefined
    this.path = []
  }
  private guide(to: Area) {
    this.stop()
    this.room(to)
    const destination = world(to, ...plan[to].stop)
    this.path = route(this.pos, destination, (x, z) => this.canMove(x, z))
    if (this.path.length) this.walking = to
  }
  private canMove(x: number, z: number) {
    const a = zone(x, z)
    if (!inside(a, x, z)) return false
    const q = local(a, x, z)
    const blocks = this.rooms.get(a)?.blocks
    return !blocks?.some(
      (b) => Math.abs(q.x - b.x) < b.w * 0.5 + radius && Math.abs(q.z - b.z) < b.d * 0.5 + radius,
    )
  }
  private move(dt: number) {
    const { keys, stick, look } = this.panel
    const k = (s: string) => Number(keys.has(s))
    const area = this.walking
    let dx = 0,
      dz = 0
    if (area) {
      const next = this.path[0]
      if (next && dist(this.pos, next) < 0.002) this.path.shift()
      const point = this.path[0]
      const d = point ? dist(this.pos, point) : 0
      const yaw = point
        ? Math.atan2(this.pos.x - point.x, this.pos.z - point.z)
        : plan[area].yaw + plan[area].view[0]
      const turn = delta(this.yaw, yaw)
      this.yaw += clamp(turn, -dt * 3.6, dt * 3.6)
      this.pitch = damp(this.pitch, point ? -0.034 : plan[area].view[1], 6, dt)
      if (!point && Math.abs(turn) < 0.025 && Math.abs(this.pitch - plan[area].view[1]) < 0.02) this.stop()
      if (point && Math.abs(turn) < 0.78) {
        const speed = Math.min(dt * 7.8, d)
        dx = ((point.x - this.pos.x) * speed) / d
        dz = ((point.z - this.pos.z) * speed) / d
      }
    } else {
      this.yaw += dt * 1.98 * (k('ArrowLeft') + k('KeyQ') - k('ArrowRight') - k('KeyE')) - look.x
      this.pitch = clamp(this.pitch + dt * 1.35 * (k('ArrowUp') - k('ArrowDown')) - look.y, -1.25, 1.18)
      const x = k('KeyD') - k('KeyA') + stick.x,
        z = k('KeyS') - k('KeyW') + stick.y
      const speed =
        ((k('ShiftLeft') || k('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.91 ? 6.65 : 3.84) * dt) /
        Math.max(1, Math.hypot(x, z))
      dx = (x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * speed
      dz = (z * Math.cos(this.yaw) - x * Math.sin(this.yaw)) * speed
    }
    look.x = look.y = 0
    const p = this.pos,
      x = p.x,
      z = p.z
    if (this.canMove(x + dx, z)) p.x += dx
    if (this.canMove(p.x, z + dz)) p.z += dz
    const length = Math.hypot(p.x - x, p.z - z)
    this.stall = length < 0.0001 && Math.abs(dx) + Math.abs(dz) > 0.001 ? this.stall + dt : 0
    if (this.stall > 0.35) this.stop()
    this.bob = damp(this.bob, length > 0.001 ? 1 : 0, 10, dt)
    const prev = this.steps
    this.steps += length * 3.6
    if (Math.floor(prev / Math.PI) !== Math.floor(this.steps / Math.PI)) this.sound('step')
    const a = this.area,
      q = local(a, p.x, p.z)
    this.elevation = damp(this.elevation, this.room(a).height(q.x, q.z), 14, dt)
  }
  update(dt: number) {
    if (this.panel.mode === 'walk') for (let t = dt; t > 0; t -= 1 / 90) this.move(Math.min(t, 1 / 90))
    this.warm()
    this.entry = Math.max(0, this.entry - dt * 1.6)
    this.time += dt
    this.camera.position.set(
      this.pos.x,
      1.65 + this.elevation + 0.025 * this.bob * Math.sin(this.steps * 2) + this.entry * 0.21,
      this.pos.z,
    )
    this.camera.rotation.set(this.pitch, this.yaw, 0.007 * this.bob * Math.cos(this.steps), 'YXZ')
    this.draw()
  }
  private draw() {
    const a = this.area,
      p = plan[a],
      camera = this.camera
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 0.8 ? 84 : 68
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(
      this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const visible = new Set<Area>([a])
    for (const gate of this.gates) {
      const d = dist(this.pos, gate)
      const cross = gate.x !== 0
      const w = cross ? 0.36 : 2.1,
        h = cross ? 2.1 : 0.36
      this.portal.min.set(gate.x - w, 0, gate.z - h)
      this.portal.max.set(gate.x + w, 4, gate.z + h)
      const inView = d < 1.2 || this.frustum.intersectsBox(this.portal)
      gate.leaves[0].parent!.visible = inView && (a === 'corridor' || a === gate.id || d < 6)
      const f = 1 - smoothstep(d, 2, 4.9)
      if (inView && d < 5.3 && (a === gate.id || a === 'corridor')) {
        visible.add(gate.id)
        visible.add('corridor')
        this.room(gate.id)
      }
      if (f > 0 && gate.leaves[1].position.x === 0.8) this.sound('door')
      gate.leaves[0].position.x = -0.8 - f * 1.55
      gate.leaves[1].position.x = 0.8 + f * 1.55
    }
    const sources: T.PointLight[] = []
    this.rooms.forEach((r, id) => {
      r.root.visible = visible.has(id)
      if (!r.root.visible) return
      r.target = this.panel.target
      for (const tick of r.tick) tick(this.time)
      if (a === 'corridor' || a === id) sources.push(...r.lights)
    })
    const range = (l: T.PointLight) => l.getWorldPosition(view).distanceToSquared(camera.position)
    sources.sort((a, b) => range(a) - range(b))
    this.lamps.forEach((l, i) => {
      const source = sources[i]
      l.intensity = source?.intensity ?? 0
      if (!source) return
      l.color.copy(source.color)
      l.distance = source.distance
      source.getWorldPosition(l.position)
    })
    if (this.shadow !== a) {
      const size = Math.max(p.w, p.d) * 0.52
      this.sun.position.set(p.x - 9, 33, p.z + 8)
      this.sun.target.position.set(p.x, 0, p.z)
      this.sun.color.set(a === 'lounge' ? 0xffd69d : a === 'landing' ? 0xc3d8ff : 0xfff2da)
      this.sun.intensity = a === 'lounge' ? 0.83 : a === 'landing' ? 0.91 : a === 'bridge' ? 1.03 : 1.24
      ;(this.scene.fog as T.FogExp2).density = a === 'launch' ? 0.007 : a === 'landing' ? 0.011 : 0.013
      this.ambient.intensity = a === 'lounge' ? 0.72 : a === 'landing' ? 0.79 : 0.87
      Object.assign(this.sun.shadow.camera, {
        left: -size,
        right: size,
        top: size,
        bottom: -size,
        near: 1,
        far: 70,
      })
      this.sun.shadow.camera.updateProjectionMatrix()
      this.post.renderer.shadowMap.needsUpdate = true
      this.shadow = a
    }
    const { exterior } = this.fleet
    const outside = a === 'corridor' ? this.gates.find((g) => visible.has(g.id))?.id : a
    exterior.visible = outside === 'landing' || outside === 'bridge' || outside === 'lounge'
    if (outside && exterior.visible) {
      const v = plan[outside]
      exterior.rotation.y = v.yaw
      exterior.position.set(v.x, 0, v.z)
      this.fleet.update(this.time)
    }
    this.panel.refresh(a, this.action(), this.walking, this.ui.film)
    const hatch = this.gates.find((g) => g.id === a)
    this.panel.bearing(
      hatch ? delta(this.yaw, Math.atan2(this.pos.x - hatch.x, this.pos.z - hatch.z)) : 0,
      hatch ? dist(this.pos, hatch) : 0,
    )
    this.post.deck(this.scene, camera, this.time, this.ui.film, this.entry * 0.15)
  }
  // Fixed poses used for art reviews only. Live input never calls this.
  plate(a: Area) {
    const pose: Record<Area, number[]> = {
      landing: [0, 1.65, 19, -5.6, 2.74, 8.5],
      launch: [0, 1.65, 8.5, 0, 2.5, -7],
      corridor: [-0.35, 1.62, -16, 0.44, 1.8, -7],
      ready: [0.45, 2.82, 5.2, -0.4, 1.38, -5],
      bridge: [2.16, 3.42, 7.75, -1.42, 0.92, -0.83],
      lounge: [0.12, 1.84, 3.88, -1.36, 1.27, -1.32],
    }
    this.time = 14
    this.room(a)
    const [x, y, z, tx, ty, tz] = pose[a]
    this.pos = world(a, x, z)
    const target = world(a, tx, tz)
    this.camera.position.set(this.pos.x, y, this.pos.z)
    this.camera.lookAt(target.x, ty, target.z)
    this.draw()
  }
  telemetry() {
    if (!this.active) return
    return {
      area: this.area,
      ...this.pos,
      yaw: this.yaw,
      pitch: this.pitch,
      mode: this.panel.mode,
      walking: this.walking,
      target: this.panel.target,
      action: this.action(),
      camera: this.camera.position.toArray(),
    }
  }
}
