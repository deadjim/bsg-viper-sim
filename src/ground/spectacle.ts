import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { patina } from './weathering'
import { halo, makeRaider, makeViper } from '../models'
import { makePickupRifle } from './arms'
import { createCenturion } from './centurion'
import { cast, contactHeight } from './cast'
import type { Battle, Unit, Shot, Fx } from './battle'

const V = T.Vector3
const prism = new T.BoxGeometry()
const round = new T.CylinderGeometry(0.5, 0.5, 1, 12)
const lit = (color: number) => new T.MeshBasicMaterial({ color, fog: false })
const metal = new T.MeshStandardMaterial({
  color: 0x87857f,
  metalness: 0.79,
  roughness: 0.52,
  ...patina('steel'),
})
const dark = new T.MeshStandardMaterial({
  color: 0x383332,
  metalness: 0.68,
  roughness: 0.76,
  ...patina('rust'),
})
const frame = new RoundedBoxGeometry(1, 1, 1, 1, 0.09)
const red = lit(0xff2e0c),
  ice = lit(0xacc6bf),
  white = lit(0xfff3cb)
// Transient bolts share these fixed resources, including after detachment.
for (const a of [prism, round, frame, metal, dark, red, ice, white]) a.userData.cached = true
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
  if (!bloom.has(color)) {
    const mark = halo(new T.Color(color).multiplyScalar(1.4), 0.62)
    mark.material.userData.cached = true
    bloom.set(color, mark)
  }
  return bloom.get(color)!.clone()
}
const shells = new Map<number, T.MeshBasicMaterial>()
function line(parent: T.Object3D, color: number) {
  const group = new T.Group()
  const core = piece(group, white, 0, 0, 0, 0.018, 0.018, 1)
  if (!shells.has(color))
    shells.set(
      color,
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.48,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
  const sleeve = shells.get(color)!
  sleeve.userData.cached = true
  piece(group, sleeve, 0, 0, 0, 0.049, 0.049, 1)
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
  viper.ship.visible = raider.visible = false
  scene.add(viper.ship, raider)
  viper.ship.scale.setScalar(game.planet === 'kobol' ? 0.45 : 0.54)
  raider.scale.setScalar(game.planet === 'kobol' ? 0.285 : 0.42)
  for (const p of viper.plumes) p.core.scale.set(1.25, 8, 1)
  const beams = [line(scene, 0x44ceff), line(scene, 0xff2010), line(scene, 0xff2206)]
  const flare = halo(new T.Color(1.8, 0.29, 0.065), 1)
  const aim = new V(),
    beamStart = new V(),
    beamEnd = new V()
  flare.visible = false
  for (const beam of beams) beam.group.visible = false
  scene.add(flare)
  const interval = game.planet === 'carillon' ? 5.4 : game.planet === 'kobol' ? 7.8 : 6.3
  return (time: number) => {
    viper.ship.visible = raider.visible = true
    // Stagger subsequent passes and bank higher over the perimeter.
    const sweep = ((time + interval * 0.5 - 1.55) % interval) - interval * 0.5
    const pass = Math.floor((time + interval * 0.5 - 1.55) / interval)
    const speed = 31 + 7 * Math.sin(pass * 2.35)
    const x = sweep * speed + 2 * Math.sin(2 * sweep)
    const climb = Math.min(18, 0.012 * x * x) + 1.8 * Math.sin((time - 1.55) * 1.68)
    const v = viper.ship
    v.position.set(x - 6.7, 7.75 + 1.15 * Math.sin(time), -9 + Math.sin(time) * 2)
    v.rotation.set(-0.12, -1.41, -0.64 + 0.29 * Math.sin(time * 3), 'YXZ')
    viper.exhaust.uniforms.time.value = time
    raider.position.set(x + 5.85, 8.25 + Math.cos(time * 2.5), -5.8 + 1.1 * Math.sin(time))
    raider.rotation.set(-0.14, -0.72, -0.49 + 0.28 * Math.cos(time * 2), 'YXZ')
    // A pursuit over the plaza, a reverse pass across the tomb, then a
    // bank out of the canyon while the Raider dives toward the mine.
    aim.set(x + 11, game.terrain.height(x + 11, 1), 1)
    if (game.planet === 'kobol') {
      v.position.set(39.56 - x, 13.93 + 0.6 * Math.cos(time * 2), -12 + Math.sin(time) * 2)
      v.rotation.set(0.115, 1.78, 0.42, 'YXZ')
      raider.position.set(-24.36 - x, 21.94 + 0.6 * Math.sin(3 * time), -39 + 2 * Math.cos(time))
      raider.rotation.set(-0.21, 2.78, -0.28, 'YXZ')
      aim.set(-x - 3.8, 0, 1)
    } else if (game.planet === 'carillon') {
      v.position.set(-47.21 + x * 1.25, 9.16 + Math.sin(time * 2), -22.5)
      v.rotation.set(0.42, -1.06, 0.84, 'YXZ')
      raider.position.set(-3.88 + x * 1.3, 7.24 + 1.6 * Math.cos(2 * time), -8.2 + Math.sin(time * 2))
      raider.rotation.set(-0.24, -2.84, 0.41, 'YXZ')
      aim.set(x - 9, 0, 3)
    } else {
      v.position.x += 16.99
      v.position.y -= 0.76
      raider.position.x += 21.3
      raider.position.y += 1.98
      raider.rotation.set(-0.16, -2.37, -0.56, 'YXZ')
    }
    v.position.z -= 6.8
    raider.position.z -= 6.2
    v.position.y += 5.1 + climb
    raider.position.y += 6.4 + climb
    v.position.z -= 4 * Math.sin(pass * 1.38)
    raider.position.z -= 4.5 * Math.sin(pass * 3.41)
    v.rotation.z += 0.46 * Math.sin(pass * 12.18)
    raider.rotation.z += 0.51 * Math.sin(pass * 5.61)
    v.rotateX(Math.atan(0.024 * x))
    raider.rotateX(Math.atan(0.024 * x))
    beams.forEach((beam, i) => {
      const a = i ? raider.position : v.position,
        b = i ? aim : raider.position
      const t = (time * 2.2 + i * 0.23) % 1
      beam.group.visible = i ? t < 0.83 : t < 0.85 && a.distanceToSquared(b) < 1980
      beam.draw(beamStart.lerpVectors(a, b, t), beamEnd.lerpVectors(a, b, t + 0.092))
    })
    flare.position.copy(aim)
    flare.position.y = game.terrain.height(aim.x, aim.z) + 0.043
    const impact = (time * 2.2 + 0.23) % 1
    flare.visible = impact > 0.84 && Math.abs(x) < 19
    flare.scale.setScalar(0.22 + 0.72 * Math.max(0, Math.sin((Math.PI * (impact - 0.84)) / 0.16)))
  }
}
function tower(beacon: boolean, relay: boolean) {
  const root = new T.Group(),
    color = beacon ? ice : red
  // The ribbed base houses a recessed luminous tube. Tie the encircling
  // fins and four corner uprights back to the ground with armored conduits.
  const batch = new Map<T.Material, T.BufferGeometry[]>()
  function add(mat: T.Material, geo: T.BufferGeometry) {
    if (!batch.has(mat)) batch.set(mat, [])
    batch.get(mat)!.push(geo.index ? geo.toNonIndexed() : geo)
  }
  function ring(mat: T.Material, y: number, top: number, base: number, h: number) {
    add(mat, new T.CylinderGeometry(top, base, h, 24).translate(0, y, 0))
  }
  function strut(mat: T.Material, a: number, r: number, y: number, w: number, h: number, d: number) {
    // A bevel smaller than the firing reticle on a thin bracket was
    // costing 108 triangles per bracket, including on distant objectives.
    const profile = Math.min(w, h, d) < 0.15 ? prism : frame
    add(mat, profile.clone().scale(w, h, d).translate(0, y, r).rotateY(a))
  }
  ring(dark, -0.29, 0.82, 0.94, 1.1)
  ring(metal, 0.21, 0.82, 0.93, 0.12)
  ring(dark, 0.37, 0.57, 0.81, 0.22)
  ring(metal, 0.47, 0.65, 0.65, 0.1)
  ring(dark, 0.57, 0.56, 0.61, 0.16)
  ring(color, 1.59, 0.216, 0.25, 2)
  ring(metal, 2.58, 0.5, 0.49, 0.13)
  ring(dark, 2.72, 0.32, 0.46, 0.21)
  ring(color, 2.84, 0.28, 0.28, 0.055)
  ring(metal, 2.98, 0.094, 0.32, 0.22)
  for (let i = 0; i < 9; i++) {
    ring(dark, 0.72 + i * 0.215, 0.32, 0.36, 0.106)
    ring(metal, 0.79 + i * 0.215, 0.34, 0.35, 0.025)
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.25 + i * 0.5)
    strut(dark, a, 0.414, 1.55, 0.165, 2.18, 0.156)
    strut(metal, a, 0.45, 1.65, 0.114, 1.84, 0.139)
    for (const y of [0.64, 1.28, 2.27, 2.44]) strut(metal, a, 0.44, y, 0.21, 0.045, 0.196)
    for (const y of [1.33, 2.16]) strut(dark, a, 0.51, y, 0.14, 0.11, 0.071)
    for (let q = 0; q < 3; q++) strut(metal, a + 0.172 * q, 0.83, 0.168, 0.055, 0.19, 0.092)
    const lead = new T.CatmullRomCurve3([
      new V(0, 1.28, 0.49),
      new V(0, 0.56, 0.77),
      new V(0, 0.18, 0.97),
      new V(0.26, 0.06, 1.2),
      new V(0.53, -0.2, 1.32),
    ])
    add(dark, new T.TubeGeometry(lead, 13, 0.034, 6, false).rotateY(a))
    if (beacon) {
      // Double ascent chevron, repeated around the barrel so that the
      // physical beacon remains identifiable as the player circles it.
      const facing = a - Math.PI * 0.25
      const badge = (g: T.BufferGeometry, r: number) => g.translate(0, 1.72, r).rotateY(facing)
      add(metal, badge(new T.CylinderGeometry(0.365, 0.365, 0.14, 8).rotateX(Math.PI / 2), 0.423))
      add(dark, badge(new T.CylinderGeometry(0.322, 0.322, 0.045, 8).rotateX(Math.PI / 2), 0.506))
      for (const dy of [-0.084, 0.084])
        for (const side of [-1, 1])
          add(
            white,
            badge(
              frame
                .clone()
                .scale(0.255, 0.075, 0.026)
                .rotateZ(-side * 0.59)
                .translate(side * 0.096, dy, 0),
              0.54,
            ),
          )
      strut(dark, a, 0.31, 3.04, 0.086, 0.66, 0.082)
      strut(metal, a, 0.31, 3.35, 0.104, 0.13, 0.1)
    }
  }
  if (relay)
    for (const s of [-1, 1]) {
      const a = (s * Math.PI) / 2
      strut(dark, a, 0.67, 1.51, 0.42, 2.72, 0.27)
      strut(metal, a, 0.68, 1.63, 0.38, 2.53, 0.22)
      for (let i = 0; i < 8; i++) {
        strut(dark, a, 0.67, 0.79 + 0.25 * i, 0.5, 0.14, 0.37)
        strut(red, a, 0.67, 0.86 + 0.25 * i, 0.47, 0.035, 0.3)
      }
      strut(metal, a, 0.67, 3, 0.17, 0.74, 0.14)
    }
  if (beacon)
    for (let i = 0; i < 2; i++)
      add(
        metal,
        new T.TorusGeometry(0.35, 0.018, 6, 32).rotateX(Math.PI / 2).translate(0, 3.11 + i * 0.15, 0),
      )
  if (!beacon && !relay) {
    // Desert scanner head with a skeletal parabolic receiver.
    ring(dark, 3.23, 0.06, 0.088, 0.44)
    const dish = (geo: T.BufferGeometry) => geo.rotateX(-0.49).rotateY(-0.44).translate(0, 3.39, 0)
    for (const r of [0.19, 0.4, 0.61])
      add(metal, dish(new T.TorusGeometry(r, 0.027, 6, 22).translate(0, 0, r * r * 0.48)))
    for (let i = 0; i < 10; i++) {
      add(
        dark,
        dish(
          frame
            .clone()
            .scale(0.64, 0.04, 0.052)
            .rotateY(-0.29)
            .translate(0.3, 0, 0.088)
            .rotateZ((i * Math.PI) / 5),
        ),
      )
    }
    add(
      metal,
      dish(new T.CylinderGeometry(0.034, 0.054, 0.47, 10).rotateX(Math.PI / 2).translate(0, 0, 0.21)),
    )
    add(dark, dish(new T.CylinderGeometry(0.08, 0.065, 0.11, 10).rotateX(Math.PI / 2).translate(0, 0, 0.47)))
  }
  for (const [mat, geos] of batch) {
    const geo = mergeGeometries(geos)
    const mesh = new T.Mesh(geo, mat)
    mesh.castShadow = mesh.receiveShadow = mat !== color
    root.add(mesh)
  }
  const beam = new T.MeshBasicMaterial({
    color: color.color,
    transparent: true,
    opacity: 0.115,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  piece(root, beam, 0, 8, 0, 0.06, 10, 0.06, round)
  const lens = halo(color.color.clone().multiplyScalar(1.13), 0.79)
  lens.position.y = 3.15
  root.add(lens)
  return root
}
export function spectacle(scene: T.Scene, game: Battle) {
  const fly = air(scene, game)
  const footHeight = contactHeight(game)
  // The sortie owns the materials of both LOD variants, including actors
  // already removed from combat. Keep them reachable by the release pass.
  const reserve = new T.Group()
  reserve.visible = false
  scene.add(reserve)
  const spot = document.createElement('canvas')
  spot.width = spot.height = 64
  const ctx = spot.getContext('2d')!,
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#020102ff')
  gradient.addColorStop(0.45, '#0807078f')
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
  const shadows = new WeakMap<T.Group, ReturnType<typeof cast>>()
  const drops = new Map<T.Vector3, T.Group>()
  // Each world uses a single objective type. Share geometry and shader
  // resources but keep visibility and the grounding transform per node.
  const towerModel = tower(game.defend, game.planet === 'carillon')
  const towers = game.nodes.map((node, index) => {
    const model = index ? towerModel.clone() : towerModel
    model.position.copy(node.pos)
    scene.add(model)
    return model
  })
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
    piece(group, dark, 0, 0, 0, 0.26, 0.19, 0.3, frame)
    for (const x of [-0.08, 0, 0.08]) piece(group, metal, x, 0, 0, 0.035, 0.21, 0.32, frame)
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
  return (time: number, dt: number, _drop: number, cam: T.PerspectiveCamera, low = false) => {
    fly(time)
    towers.forEach((t, i) => {
      t.visible = game.nodes[i].hp > 0
      t.rotation.y = 0.22 * i
      ground(shades.get(t)!, t.position, t.rotation.y)
    })
    for (const [unit, art] of actors)
      if (!game.units.includes(unit)) {
        reserve.add(art.root)
        actors.delete(unit)
        reserves.delete(unit)
      }
    for (const u of game.units) {
      let actor = actors.get(u)
      const distance = u.pos.distanceTo(cam.position)
      const distant = distance > (low ? 4.25 : 12)
      if (!actor || actor.root.userData.distant !== distant) {
        const stored = reserves.get(u)
        if (actor) {
          reserve.add(actor.root)
          reserves.set(u, actor)
        }
        actor = stored ?? createCenturion(u.gold, distant)
        actor.root.userData.distant = distant
        if (!stored) {
          shadows.set(actor.root, cast(scene, game, actor))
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
      const duty = u.id + (game.planet === 'kobol' ? 7 : game.planet === 'carillon' ? 17 : 0)
      actor.animate(
        time + duty * 0.42,
        u.walk,
        Math.max(0, 1 - (u.next - game.time) * 1.7),
        u.recoil,
        u.hit,
        u.death,
        u.shield / 170,
        footHeight,
        duty,
      )
      shadows.get(actor.root)!(distance)
      actor.muzzle.getWorldPosition(u.muzzle)
      actor.head.getWorldPosition(u.helmet).sub(u.pos)
    }
    for (const [pos, obj] of drops)
      if (!game.loot.includes(pos)) {
        reserve.add(obj)
        drops.delete(pos)
      }
    for (const pos of game.loot) {
      let obj = drops.get(pos)
      if (!obj) {
        obj = makePickupRifle()
        const flash = halo(new T.Color(0.25, 0.58, 0.54), 0.83)
        flash.position.x = -0.13
        const shade = new T.Mesh(shadow, shadeMat)
        shade.rotation.set(-Math.PI / 2, Math.PI / 2, 0)
        shade.position.x = 0.11
        shade.scale.set(0.44, 1.04, 1)
        obj.add(flash, shade)
        scene.add(obj)
        drops.set(pos, obj)
      }
      obj.position.copy(pos)
      obj.position.y += 0.14
      obj.rotation.set(0, 0.74, -Math.PI / 2, 'YXZ')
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
