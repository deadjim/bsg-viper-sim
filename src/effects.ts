import * as T from 'three'
import type { State } from './shared'

type Burst = { pos: T.Vector3; scale: number; age: number }
const forward = new T.Vector3(0, 0, 1)
const direction = new T.Vector3()
const obj = new T.Object3D()
const tint = new T.Color()

// One batch each for hot laser cores, their colored halos, shrapnel and flames.
function batch(scene: T.Scene, shape: T.BufferGeometry, count: number, opacity = 1) {
  const material = new T.MeshBasicMaterial({
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity === 1,
    blending: opacity === 1 ? T.NormalBlending : T.AdditiveBlending,
  })
  const mesh = new T.InstancedMesh(shape, material, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count = 0
  // Allocate even before the first effect so the shader doesn't change in combat.
  mesh.setColorAt(0, tint)
  scene.add(mesh)
  return mesh
}
type Batch = ReturnType<typeof batch>
function place(mesh: Batch) {
  if (mesh.count >= mesh.instanceMatrix.count) return
  obj.updateMatrix()
  mesh.setMatrixAt(mesh.count, obj.matrix)
  mesh.setColorAt(mesh.count++, tint)
}
function commit(mesh: Batch) {
  mesh.visible = mesh.count > 0
  if (mesh.visible) {
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
  }
}

function fireTexture(turbulence = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.37, '#ffffffca')
  grad.addColorStop(0.55, '#ffffff70')
  grad.addColorStop(0.69, '#ffffff2c')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  if (turbulence) {
    // Rippling, feathered edges keep individual lobes visible through bloom.
    const img = ctx.getImageData(0, 0, 128, 128)
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        const low = Math.sin(x * 0.24 + Math.sin(y * 0.29) * 1.6) * Math.cos(0.29 * y + 0.1 * x)
        const mid = Math.cos(0.58 * x - 0.14 * y) * Math.sin(0.43 * y - low * 4)
        const high = Math.sin(x * 4.9 - y * 5.2)
        img.data[(128 * y + x) * 4 + 3] *= 0.78 + 0.38 * low + 0.28 * mid + 0.1 * high
      }
    ctx.putImageData(img, 0, 0)
  }
  return new T.CanvasTexture(canvas)
}

export class Effects {
  private cores: Batch
  private halos: Batch
  private fire: Batch
  private flash: Batch
  private shock: Batch
  private shards: Batch
  private bursts: Burst[] = []
  private light = new T.PointLight(0xff751d, 0, 145)
  constructor(scene: T.Scene) {
    const bolt = new T.CylinderGeometry(1, 1, 1, 8).rotateX(Math.PI / 2)
    this.cores = batch(scene, bolt, 96)
    this.halos = batch(scene, bolt, 96, 0.32)
    this.shards = batch(scene, new T.TetrahedronGeometry(), 480)
    this.fire = batch(scene, new T.PlaneGeometry(), 384, 0.95)
    this.fire.material.map = fireTexture(true)
    this.flash = batch(scene, new T.PlaneGeometry(), 48, 0.92)
    this.flash.material.map = fireTexture()
    this.shock = batch(scene, new T.RingGeometry(0.979, 1, 72), 16, 0.9)
    scene.add(this.light)
  }

  burst(pos: T.Vector3, big: boolean) {
    this.bursts.push({ pos, age: 0, scale: big ? 1 : 0.22 })
  }

  update(s: State, camera: T.Camera, dt: number, low = false) {
    this.cores.count = this.halos.count = this.shards.count = this.fire.count = 0
    this.flash.count = this.shock.count = 0
    this.light.intensity = 0
    if (s.phase === 'launch') this.bursts.length = 0
    if (!low)
      for (const b of s.bolts) {
        // The bolt position is its leading edge. Limit the hot trail near the
        // muzzle so convergence remains visible from the pilot's viewpoint.
        const length = b.hostile ? 12 : Math.min(27, b.pos.distanceTo(s.pos))
        direction.copy(b.vel).normalize()
        obj.position.copy(b.pos).addScaledVector(direction, -length * 0.5)
        obj.quaternion.setFromUnitVectors(forward, direction)
        obj.scale.set(0.104, 0.104, length)
        if (b.hostile) tint.setRGB(0.25, 2.3, 8)
        else tint.setRGB(10, 0.83, 0.18)
        place(this.cores)
        obj.scale.x = obj.scale.y = 0.31
        if (b.hostile) tint.setRGB(0.02, 0.67, 4)
        else tint.setRGB(6, 0.09, 0.005)
        place(this.halos)
      }
    this.bursts = this.bursts.filter((b) => {
      const t = (b.age += dt) / Math.sqrt(b.scale)
      if (t > 2.25) return false
      const energy = b.scale * Math.exp(-3 * t)
      if (energy * 22000 > this.light.intensity) {
        this.light.intensity = energy * 22000
        this.light.position.copy(b.pos)
      }
      // Two short, offset detonations precede the slower burning fragments.
      obj.quaternion.copy(camera.quaternion)
      if (t < 0.72 && b.scale === 1) {
        obj.position.copy(b.pos)
        obj.scale.setScalar(5 + 55 * Math.sqrt(t))
        const rim = (1 - t / 0.72) ** 3
        tint.setRGB(2.1 * rim, 0.83 * rim, 0.25 * rim)
        place(this.shock)
      }
      for (let stage = 0; stage < 2; stage++) {
        const delay = t - stage * 0.185
        if (delay < 0 || delay > 0.42) continue
        const strength = (1 - delay / 0.42) ** 5
        obj.position.copy(b.pos).addScaledVector(direction.set(-7, 4, 3), stage * b.scale)
        obj.scale.setScalar((47 + delay * 90) * b.scale)
        tint.setRGB(5 * strength, 3 * strength, 1.4 * strength)
        place(this.flash)
        obj.scale.set(124, 5, 1).multiplyScalar(b.scale)
        tint.setRGB(4 * strength, 1.35 * strength, 0.28 * strength)
        place(this.flash)
      }
      for (let i = 0; i < 34; i++) {
        direction.set(Math.sin(7 * i), Math.cos(i * 2.421), Math.sin(3.14 + i * 5)).normalize()
        const size = 0.23 + 0.74 * Math.sin(i * 37) ** 2
        obj.position.copy(b.pos).addScaledVector(direction, b.scale * size * (7 + 37 * t))
        obj.rotation.set(i + t * 5, i * 9 + t * 4, -t * 6)
        obj.scale.set(0.39, 0.52, 1.67).multiplyScalar(b.scale * size * (1 - t / 2.25))
        tint.setRGB(0.14 + energy * 6, 0.084 + energy * 1.6, 0.05)
        place(this.shards)
        if (i > 22) continue
        const life = t - (i % 6) * 0.055
        if (life < 0 || life > 1.3) continue
        const radius = Math.sqrt(life) * size * b.scale
        obj.position.copy(b.pos).addScaledVector(direction, radius * 23)
        obj.quaternion.copy(camera.quaternion)
        obj.rotateZ(i * 7 + life * (i % 2 ? 0.7 : -0.7))
        obj.scale.setScalar(b.scale * (i === 0 ? 34 : 5 + radius * 24))
        const k = (1 - life / 1.3) ** 3
        tint.setRGB(3 * k, 1.12 * k * k, 0.37 * k ** 5)
        place(this.fire)
      }
      return true
    })
    commit(this.cores)
    commit(this.halos)
    commit(this.fire)
    commit(this.flash)
    commit(this.shock)
    commit(this.shards)
  }
}
