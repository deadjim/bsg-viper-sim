import * as T from 'three'
import { halo, makeRaider, makeViper } from '../models'
import { makePickupRifle } from './arms'
import { createCenturion } from './centurion'
import type { Battle, Unit, Shot, Fx } from './battle'

const V = T.Vector3
const prism = new T.BoxGeometry()
const round = new T.CylinderGeometry(0.5, 0.5, 1, 12)
const lit = (color: number) => new T.MeshBasicMaterial({ color, fog: false })
const metal = new T.MeshStandardMaterial({ color: 0x485469, metalness: 0.76, roughness: 0.35 })
const dark = new T.MeshStandardMaterial({ color: 0x171820 })
const red = lit(0xff2e0c),
  ice = lit(0x81fcff),
  white = lit(0xfff3cb)
function piece(
  parent: T.Object3D,
  material: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  geometry: T.BufferGeometry = prism,
) {
  const obj = new T.Mesh(geometry, material)
  obj.scale.set(w, h, d)
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
// The same transient material is shared by bolts of each colour.
const bloom = new Map<number, T.Sprite>()
function glow(color: number) {
  if (!bloom.has(color)) bloom.set(color, halo(new T.Color(color).multiplyScalar(2), 0.65))
  return bloom.get(color)!.clone()
}
const shells = new Map<number, T.MeshBasicMaterial>()
function line(parent: T.Object3D, color: number) {
  const group = new T.Group()
  const core = piece(group, white, 0, 0, 0, 0.029, 0.029, 1)
  if (!shells.has(color))
    shells.set(
      color,
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.62,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
  const sleeve = shells.get(color)!
  piece(group, sleeve, 0, 0, 0, 0.088, 0.088, 1)
  const light = glow(color)
  group.add(light)
  parent.add(group)
  return {
    group,
    draw(a: T.Vector3, b: T.Vector3) {
      group.position.lerpVectors(a, b, 0.5)
      group.lookAt(b)
      group.scale.z = a.distanceTo(b)
      core.visible = group.scale.z > 0.01
    },
  }
}
function air(scene: T.Scene, game: Battle) {
  const viper = makeViper(),
    raider = makeRaider()
  const landing = viper.ship.clone()
  const gear = new T.Group()
  for (const [x, z] of [
    [-1.55, 2],
    [1.55, 2],
    [0, -4.2],
  ]) {
    piece(gear, metal, x, -1.52, z, 0.26, 2.9, 0.26, round)
    piece(gear, white, x, -2.2, z, 0.37, 0.7, 0.37, round)
    piece(gear, dark, x, -2.98, z, 0.94, 0.28, 2.2)
    piece(gear, red, x, -2.83, z + 0.95, 0.62, 0.1, 0.14)
  }
  landing.add(gear)
  scene.add(viper.ship, raider, landing)
  viper.ship.scale.setScalar(0.35)
  raider.scale.setScalar(0.3)
  for (const p of viper.plumes) p.core.scale.set(1.25, 8, 1)
  const beams = [line(scene, 0x44ceff), line(scene, 0xff2010), line(scene, 0xff2206)]
  const flare = halo(new T.Color(4, 0.58, 0.09), 4)
  scene.add(flare)
  return (time: number, drop: number, cam: T.PerspectiveCamera) => {
    const x = (((time + 1.45) % 6) - 3) * 22
    const v = viper.ship
    v.position.set(x - 6.7, 7.75 + 1.15 * Math.sin(time), -9 + Math.sin(time) * 2)
    v.rotation.set(-0.12, -1.41, -0.64 + 0.29 * Math.sin(time * 3), 'YXZ')
    viper.exhaust.uniforms.time.value = time
    raider.position.set(x + 5.85, 8.25 + Math.cos(time * 2.5), -5.8 + 1.1 * Math.sin(time))
    raider.rotation.set(-0.14, -0.72, -0.49 + 0.28 * Math.cos(time * 2), 'YXZ')
    // A low pursuit in the plaza, a reverse pass across the tomb, then a
    // bank out of the canyon while the Raider dives toward the mine.
    const aim = new V(x + 11, game.terrain.height(x + 11, 1), 1)
    if (game.planet === 'kobol') {
      v.position.set(7.25 - x, 10 + 0.6 * Math.cos(time * 2), -12 + Math.sin(time) * 2)
      v.rotation.set(0.18, 1.64, 0.72, 'YXZ')
      raider.position.set(-4.9 - x, 8.1 + 0.6 * Math.sin(3 * time), -8 + 2 * Math.cos(time))
      raider.rotation.set(-0.4, 2.26, 0.24, 'YXZ')
      aim.set(-x - 3.8, 0, 1)
    } else if (game.planet === 'carillon') {
      v.position.set(3.55 + x, 8 + Math.sin(time * 2), -7.3)
      v.rotation.set(0.34, -1.06, 0.57, 'YXZ')
      raider.position.set(-4.25 + x * 1.3, 9.5 + 1.6 * Math.cos(2 * time), -4.8 + Math.sin(time * 2))
      raider.rotation.set(-0.34, -2.65, 0.34, 'YXZ')
      aim.set(x - 9, 0, 3)
    } else {
      v.position.x += 1.37
      raider.rotation.set(-0.16, -2.37, -0.56, 'YXZ')
    }
    beams.forEach((beam, i) => {
      const a = i ? raider.position : v.position,
        b = i ? aim : raider.position
      const t = (time * 2.2 + i * 0.23) % 1
      beam.group.visible = !i || t < 0.83
      beam.draw(a.clone().lerp(b, t), a.clone().lerp(b, t + 0.22))
    })
    flare.position.copy(aim)
    flare.scale.setScalar(2 + 2 * Math.sin(time * 17))
    landing.visible = drop > 0
    if (drop > 0) {
      const flight = Math.max(0, (drop - 0.52) / 3.08)
      const altitude = flight * flight * 91
      landing.position.set(0, altitude + 3.12 + game.terrain.height(0, 14), 14 + flight * 23)
      gear.scale.y = 1 - 0.94 * T.MathUtils.smoothstep(drop, 0.62, 1.35)
      landing.rotation.set(-0.5 * flight, 0, 0.48 * Math.sin(5 * flight) * flight)
      const arc = T.MathUtils.smoothstep(drop, 0.3, 2)
      cam.position.copy(landing.position).add(new V(-13 + 10 * arc, -1.94 + 7 * arc, 6 + 10 * arc))
      cam.lookAt(0, altitude * 0.88 + 2.9, 10 + flight * 25)
      cam.rotateZ(Math.sin(drop * 4) * flight * 0.18)
    }
  }
}
function tower(scene: T.Scene, pos: T.Vector3, beacon: boolean, relay: boolean) {
  const root = new T.Group(),
    color = beacon ? ice : red
  root.position.copy(pos)
  scene.add(root)
  for (let i = 0; i < 4; i++)
    piece(root, i % 2 ? metal : dark, 0, 0.1 + i * 0.15, 0, 1.8 - 0.22 * i, 0.2, 1.8 - 0.22 * i, round)
  piece(root, dark, 0, -0.48, 0, 1.78, 1.24, 1.78, round)
  piece(root, color, 0, 1.64, 0, 0.56, 2.22, 0.56, round)
  if (relay) {
    for (const s of [-1, 1]) {
      piece(root, metal, s * 0.66, 1.67, 0, 0.32, 2.24, 0.65)
      for (let j = 0; j < 6; j++) piece(root, j % 2 ? red : dark, s * 0.66, 1 + j * 0.28, 0, 0.34, 0.13, 0.7)
      piece(root, red, s * 0.66, 2.95, 0, 0.1, 0.7, 0.12)
    }
    piece(root, metal, 0, 3, 0, 1.85, 0.14, 0.58)
    piece(root, red, 0, 3.21, 0, 1.62, 0.11, 0.38)
  }
  if (beacon) {
    for (let i = 0; i < 3; i++) {
      const ring = new T.Mesh(new T.TorusGeometry(0.72 - i * 0.1, 0.029, 6, 32), ice)
      ring.rotation.x = Math.PI / 2
      ring.position.y = 3.2 + i * 0.2
      root.add(ring)
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    piece(root, metal, Math.sin(a) * 0.47, 1.52, Math.cos(a) * 0.47, 0.24, 2.2, 0.24)
  }
  for (let i = 0; i < 7; i++) piece(root, dark, 0, 0.8 + i * 0.24, 0, 0.75, 0.069, 0.75, round)
  piece(root, metal, 0, 2.65, 0, 1, 0.32, 1, round)
  piece(root, color, 0, 2.86, 0, 0.73, 0.11, 0.73, round)
  const beam = new T.MeshBasicMaterial({
    color: color.color,
    transparent: true,
    opacity: 0.38,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  piece(root, beam, 0, 8, 0, 0.11, 10, 0.11, round)
  const glow = halo(color.color.clone().multiplyScalar(3), 2.1)
  glow.position.y = 3
  root.add(glow)
  return root
}
export function spectacle(scene: T.Scene, game: Battle) {
  const fly = air(scene, game)
  const spot = document.createElement('canvas')
  spot.width = spot.height = 64
  const ctx = spot.getContext('2d')!,
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#050304ee')
  gradient.addColorStop(0.45, '#100d0a75')
  gradient.addColorStop(1, '#120f0400')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const shadeMat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(spot),
    transparent: true,
    depthWrite: false,
  })
  const shadow = new T.PlaneGeometry(1.65, 1.46)
  // Align contact shading to the ground tangent at the feet or foundation.
  const normal = new V(),
    axis = new V(0, 0, 1)
  function ground(object: T.Object3D, p: T.Vector3, yaw: number) {
    const h = game.terrain.height
    normal.set(h(p.x - 0.5, p.z) - h(p.x + 0.5, p.z), 1, h(p.x, p.z - 0.5) - h(p.x, p.z + 0.5))
    normal.normalize().applyAxisAngle(T.Object3D.DEFAULT_UP, -yaw)
    object.quaternion.setFromUnitVectors(axis, normal)
    object.position.y = 0.053
  }
  const shades = new WeakMap<T.Group, T.Mesh>()
  const actors = new Map<Unit, ReturnType<typeof createCenturion>>()
  const reserves = new Map<Unit, ReturnType<typeof createCenturion>>()
  const drops = new Map<T.Vector3, T.Group>()
  const towers = game.nodes.map((n) => tower(scene, n.pos, game.defend, game.planet === 'carillon'))
  for (const tower of towers) {
    const shade = new T.Mesh(shadow, shadeMat)
    shade.scale.setScalar(2.55)
    shade.rotation.x = -Math.PI / 2
    shade.position.y = 0.06
    tower.add(shade)
    shades.set(tower, shade)
  }
  const shots = new Map<Shot, ReturnType<typeof projectile>>()
  const effects: { object: T.Object3D; age: number; duration: number; update: (t: number) => void }[] = []
  function projectile(s: Shot) {
    if (s.kind !== 'grenade') return line(scene, 0xff1206)
    const group = new T.Group()
    piece(group, dark, 0, 0, 0, 0.26, 0.19, 0.3)
    for (const x of [-0.08, 0, 0.08]) piece(group, metal, x, 0, 0, 0.035, 0.21, 0.32)
    const light = glow(0xff270e)
    group.add(light)
    scene.add(group)
    return {
      group,
      draw(a: T.Vector3) {
        group.position.copy(a)
        group.rotation.x = game.time * 9
        light.scale.setScalar(s.pulse < 0.1 ? 1 : 0.27)
      },
    }
  }
  function addFx(f: Fx) {
    if (f.end) {
      const beam = line(scene, f.kind === 'red' ? 0xff2010 : 0x3ad7ff)
      beam.draw(f.pos, f.end)
      effects.push({
        object: beam.group,
        age: 0,
        duration: 0.09,
        update: (t) => (beam.group.scale.x = beam.group.scale.y = 1 - t),
      })
      return
    }
    const blast = f.kind === 'blast'
    const group = new T.Group()
    scene.add(group)
    group.position.copy(f.pos)
    const burst = glow(f.kind === 'shield' ? 0x4dfaff : 0xff8a37)
    group.add(burst)
    const sparks = Array.from({ length: blast ? 34 : 9 }, (_, i) => {
      const spark = i % 4 === 0 && blast ? glow(0xff5409) : new T.Mesh(prism, i % 2 ? white : red)
      group.add(spark)
      const vel = new V(Math.cos(i * 2.4), Math.sin(i * 8.1) + 0.5, Math.sin(i * 2.4)).multiplyScalar(
        0.4 + 0.6 * Math.sin(i * 17) ** 2,
      )
      spark.lookAt(vel)
      return { vel, spark }
    })
    effects.push({
      object: group,
      age: 0,
      duration: blast ? 0.93 : 0.26,
      update(t) {
        burst.scale.setScalar((blast ? 13 : 1.5) * Math.min(1, 4 * t + 0.5) * (1 - t) ** 2)
        for (const { vel, spark } of sparks) {
          const width = spark instanceof T.Sprite ? 4 : 0.04
          spark.position.copy(vel).multiplyScalar(t * (blast ? 6 : 1.2))
          spark.position.y -= t * t * (blast ? 3 : 0.52)
          spark.scale.set(width * (1 - t), width * (1 - t), 0.37 * (1 - t))
        }
      },
    })
  }
  return (time: number, dt: number, drop: number, cam: T.PerspectiveCamera, low = false) => {
    fly(time, drop, cam)
    towers.forEach((t, i) => {
      t.visible = game.nodes[i].hp > 0
      t.rotation.y = time * 0.45
      ground(shades.get(t)!, t.position, t.rotation.y)
    })
    for (const [unit, art] of actors)
      if (!game.units.includes(unit)) {
        scene.remove(art.root)
        actors.delete(unit)
        reserves.delete(unit)
      }
    for (const u of game.units) {
      let actor = actors.get(u)
      const distant = low || u.pos.distanceTo(cam.position) > 11
      if (!actor || actor.root.userData.distant !== distant) {
        const stored = reserves.get(u)
        if (actor) {
          scene.remove(actor.root)
          reserves.set(u, actor)
        }
        actor = stored ?? createCenturion(u.gold, distant)
        actor.root.userData.distant = distant
        if (!stored) {
          const shade = new T.Mesh(shadow, shadeMat)
          shade.rotation.x = -Math.PI / 2
          shade.position.y = 0.032
          actor.root.add(shade)
          shades.set(actor.root, shade)
        }
        scene.add(actor.root)
        actors.set(u, actor)
      }
      actor.root.position.copy(u.pos)
      actor.root.rotation.y = u.yaw
      ground(shades.get(actor.root)!, u.pos, u.yaw)
      actor.animate(
        time + u.id * 0.42,
        u.walk,
        Math.max(0, 1 - (u.next - game.time) * 1.7),
        u.recoil,
        u.hit,
        u.death,
        u.shield / 170,
      )
      actor.muzzle.getWorldPosition(u.muzzle)
    }
    for (const [pos, obj] of drops)
      if (!game.loot.includes(pos)) {
        scene.remove(obj)
        drops.delete(pos)
      }
    for (const pos of game.loot) {
      let obj = drops.get(pos)
      if (!obj) {
        obj = makePickupRifle()
        piece(obj, ice, 0, 0.2, 0, 0.14, 0.28, 0.14, round)
        obj.add(halo(new T.Color(0.03, 1, 0.8), 1))
        scene.add(obj)
        drops.set(pos, obj)
      }
      obj.position.copy(pos)
      obj.position.y += 0.4 + 0.07 * Math.sin(time * 3)
      obj.rotation.y = time
    }
    for (const [s, shot] of shots)
      if (!game.shots.includes(s)) {
        scene.remove(shot.group)
        shots.delete(s)
      }
    for (const s of game.shots) {
      if (!shots.has(s)) shots.set(s, projectile(s))
      shots.get(s)!.draw(s.pos, s.pos.clone().addScaledVector(s.vel, -0.058))
    }
    for (const e of game.fx.splice(0)) addFx(e)
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i]
      if (e.age >= e.duration) {
        scene.remove(e.object)
        effects.splice(i, 1)
      } else {
        e.update(e.age / e.duration)
        e.age += dt
      }
    }
  }
}
