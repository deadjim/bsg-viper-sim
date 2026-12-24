import * as T from 'three'
import type { State } from './shared'

type Burst = { pos: T.Vector3, scale: number, age: number }
const forward = new T.Vector3(0,0,1)
const direction = new T.Vector3()
const obj = new T.Object3D()
const tint = new T.Color()

// One batch each for hot laser cores, their colored halos, shrapnel and flames.
function batch(scene: T.Scene, shape: T.BufferGeometry, count: number, opacity = 1) {
  const material = new T.MeshBasicMaterial({
    transparent: opacity < 1, opacity, depthWrite: opacity === 1,
    blending: opacity === 1 ? T.NormalBlending : T.AdditiveBlending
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

function fireTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(.37, '#ffffffca')
  grad.addColorStop(.55, '#ffffff70')
  grad.addColorStop(.69, '#ffffff2c')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(canvas)
}

export class Effects {
  private cores: Batch
  private halos: Batch
  private fire: Batch
  private shards: Batch
  private bursts: Burst[] = []
  private light = new T.PointLight(0xff751d, 0, 145)
  constructor(scene: T.Scene) {
    const bolt = new T.CylinderGeometry(1,1,1,8).rotateX(Math.PI/2)
    this.cores = batch(scene,bolt,96)
    this.halos = batch(scene,bolt,96,.32)
    this.shards = batch(scene,new T.TetrahedronGeometry(),480)
    this.fire = batch(scene,new T.PlaneGeometry(),384,.95)
    this.fire.material.map = fireTexture()
    scene.add(this.light)
  }

  burst(pos: T.Vector3, big: boolean) {
    this.bursts.push({pos, age:0, scale:big ? 1 : .22})
  }

  update(s: State, camera: T.Camera, dt: number) {
    this.cores.count = this.halos.count = this.shards.count = this.fire.count = 0
    this.light.intensity = 0
    if (s.phase === 'launch') this.bursts.length = 0
    for (const b of s.bolts) {
      const red = b.hostile
      obj.position.copy(b.pos)
      obj.quaternion.setFromUnitVectors(forward,direction.copy(b.vel).normalize())
      obj.scale.set(.115,.115,red ? 9 : 13)
      tint.setRGB(...(red ? [9,.2,.13] : [.44,5,9]) as [number,number,number])
      place(this.cores)
      obj.scale.x = obj.scale.y = .39
      tint.setRGB(red ? 4 : .06,red ? .04 : 1,red ? .015 : 3.9)
      place(this.halos)
    }
    this.bursts = this.bursts.filter(b => {
      const t = (b.age += dt) / Math.sqrt(b.scale)
      if (t > 2.25) return false
      const energy = b.scale * Math.exp(-3*t)
      if (energy * 22000 > this.light.intensity) {
        this.light.intensity = energy * 22000
        this.light.position.copy(b.pos)
      }
      for (let i=0; i<34; i++) {
        direction.set(Math.sin(7*i), Math.cos(i*2.421), Math.sin(3.14+i*5)).normalize()
        const size = .23 + .74 * Math.sin(i*37)**2
        obj.position.copy(b.pos).addScaledVector(direction, b.scale*size*(7+37*t))
        obj.rotation.set(i+t*5, i*9+t*4, -t*6)
        obj.scale.set(.39,.52,1.67).multiplyScalar(b.scale*size*(1-t/2.25))
        tint.setRGB(.14+energy*6,.084+energy*1.6,.05)
        place(this.shards)
        if (i > 22) continue
        const life = t - (i % 6) * .055
        if (life<0 || life>1.3) continue
        const radius = Math.sqrt(life) * size * b.scale
        obj.position.copy(b.pos).addScaledVector(direction, radius*23)
        obj.quaternion.copy(camera.quaternion)
        obj.scale.setScalar(b.scale*(i === 0 ? 63 : 6 + radius*25))
        const k = (1-life/1.3)**3
        tint.setRGB(3.3*k,1.56*k*k,.54*k**5)
        place(this.fire)
      }
      return true
    })
    commit(this.cores)
    commit(this.halos)
    commit(this.fire)
    commit(this.shards)
  }
}
