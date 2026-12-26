import { measureViewport, mobile, viewHeight } from './mobileViewport'
import { MobileUI } from './mobile'
import * as T from 'three'
import { Cockpit } from './cockpit'
import { Tube } from './tube'
import { Space } from './space'
import { Flight } from './flight'
import { Sound } from './sound'
import { UI } from './ui'
import { Hud } from './hud'
import { Post } from './post'
import { GALACTICA } from './shared'
import { Effects } from './effects'

const canvas = document.querySelector<HTMLCanvasElement>('#view')!
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(65, innerWidth / innerHeight, 0.045, 30000)
const post = new Post(canvas, scene, camera)
const key = new T.DirectionalLight(0xfff4e3, 3.25)
// Bake the static carrier shadow once. Moving fighters receive direct light.
key.position.set(-2, 5, -7).setLength(2100).add(GALACTICA)
key.target.position.copy(GALACTICA)
scene.add(key.target)
key.castShadow = true
Object.assign(key.shadow.camera, { left: -980, right: 980, top: 980, bottom: -980, near: 800, far: 3300 })
key.shadow.camera.updateProjectionMatrix()
const shadowSize = mobile ? 1024 : 2048
key.shadow.mapSize.set(shadowSize, shadowSize)
key.shadow.normalBias = 0.65
key.shadow.bias = -0.00022
post.renderer.shadowMap.enabled = true
post.renderer.shadowMap.autoUpdate = false
post.renderer.shadowMap.needsUpdate = true
const fill = new T.DirectionalLight(0xc3dcff, 1.05)
fill.position.set(1, 1, 5)
camera.add(new T.PointLight(0xffe1b1, 0.36, 2))
scene.add(camera, key, fill, new T.HemisphereLight(0xc9e1ff, 0x636479, 1.03))

const cockpit = new Cockpit(camera)
const tube = new Tube(scene)
const space = new Space(scene)
const sound = new Sound()
const effects = new Effects(scene)
const hud = new Hud()
let damage = 0,
  flash = 0,
  boost = 0,
  shake = 0
const flight: Flight = new Flight((event, pos) => {
  sound.play(event, pos.distanceTo(flight.state.pos))
  if (event === 'explode' || event === 'impact') effects.burst(pos, event === 'explode')
  if (event === 'hit') {
    damage = 1
    shake = 0.04
  } else if (event === 'catapult') shake = 0.085
  else if (event === 'fire') shake = 0.007
})
const s = flight.state
const ui = mobile ? new MobileUI(flight, sound) : new UI(canvas, flight, sound)

let scale = 1,
  budget = 1
function resize() {
  // Cap the pixel cost of Retina screens, keeping UI and sighting marks native.
  measureViewport(canvas)
  const pixels = mobile ? 1050000 : 2750000
  budget = Math.min(1.6, devicePixelRatio, Math.sqrt(pixels / (innerWidth * viewHeight())))
  scale = budget
  post.resize(scale)
  hud.resize()
  camera.aspect = innerWidth / viewHeight()
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

let frames = 0,
  previous = performance.now(),
  measured = 0,
  samples = 0
function adapt(elapsed: number) {
  if (frames < 2 || ui.paused) return
  // Drop early if the initial tube render is taking hundreds of milliseconds.
  if (elapsed > 0.15 && scale > 0.6) {
    post.resize((scale = 0.54))
    samples = measured = 0
    return
  }
  measured += elapsed
  if (++samples < 12) return
  const factor = measured > 1.2 ? 0.71 : measured > 0.32 ? 0.88 : measured < 0.215 ? 1.06 : 1
  const next = Math.min(budget, Math.max(0.5, scale * factor))
  if (Math.abs(next - scale) > 0.022) post.resize((scale = next))
  samples = measured = 0
}

const offset = new T.Vector3()
let chaseBlend = 0
let wasChasing = false
function updateCamera(dt: number) {
  const launching = s.phase === 'launch'
  const thrust = launching ? T.MathUtils.smoothstep(s.launch, 0.25, 0.94) : 0
  boost = T.MathUtils.damp(boost, s.boosting ? 1 : 0, 6, dt)
  flash = Math.max(0, flash - 2.25 * dt)
  shake *= Math.exp(-9 * dt)
  damage *= Math.exp(-4.2 * dt)
  const tremor = shake + thrust * 0.041 + boost * 0.018
  if (ui.chase !== wasChasing) {
    chaseBlend = ui.chase ? 1 : 0
    wasChasing = ui.chase
  }
  chaseBlend = T.MathUtils.damp(chaseBlend, 0, 2.7, dt)
  camera.fov = T.MathUtils.damp(camera.fov, (ui.chase ? 56 : 65) + thrust * 15 + boost * 13, 6, dt)
  camera.updateProjectionMatrix()
  camera.quaternion.copy(s.rot)
  offset.set(0, 0, 0)
  if (ui.chase) {
    // A narrow viewport needs more distance for the wingspan and less of
    // the sideways camera sweep during the first second of chase view.
    const narrow = mobile ? Math.max(0, 1 / camera.aspect - 1) : 0
    const sweep = chaseBlend * Math.max(0, 1 - 2 * narrow)
    offset.set(7 * sweep, 5.65, 14.5 - 4 * sweep + 18 * narrow)
    camera.rotateY(0.49 * sweep)
    camera.rotateX(-0.113 - 0.24 * sweep)
  } else if (s.phase === 'idle') offset.y = Math.sin(s.time * 1.8) * 0.022
  offset.x += tremor * Math.sin(s.time * 97)
  offset.y += tremor * Math.sin(s.time * 123)
  camera.position.copy(s.pos).add(offset.applyQuaternion(s.rot))
  camera.rotateZ(tremor * 0.086 * Math.sin(s.time * 59))
}

function frame(now: number) {
  const elapsed = (now - previous) / 1000
  previous = now
  const input = ui.input.read()
  ui.refresh()
  // Leave the last frame behind the help sheet while continuing to poll
  // the gamepad and keyboard for resume.
  if (ui.paused) {
    frames++
    requestAnimationFrame(frame)
    return
  }
  const inTube = s.phase === 'launch'
  const dt = T.MathUtils.clamp(elapsed, 0, inTube ? 0.45 : 0.1)
  flight.step(dt, input)
  if (inTube && s.phase === 'flight') flash = 0.42
  ui.refresh()
  sound.update(s, false)
  updateCamera(dt)
  adapt(elapsed)
  tube.update(s, scale < 0.75)
  cockpit.update(s, ui.chase, input, mobile || scale < 0.75)
  space.update(s, ui.chase, ui.film, scale < 0.75)
  effects.update(s, camera, dt, scale < 0.75)
  post.draw(s.time, ui.film, damage, flash, boost)
  hud.draw(s, camera, ui.input, ui.chase, scale < 0.75)
  cockpit.overlay(post.renderer, scene, mobile || scale < 0.75, ui.film)
  frames++
  requestAnimationFrame(frame)
}

// Read-only telemetry for browser automation. No commands or state overrides.
if (new URLSearchParams(location.search).has('telemetry')) {
  Object.defineProperty(window, 'viper', {
    get: () => ({
      frames,
      phase: s.phase,
      time: s.time,
      launch: s.launch,
      position: s.pos.toArray(),
      orientation: s.rot.toArray(),
      speed: s.speed,
      throttle: s.throttle,
      turbo: s.boosting,
      boost: s.boost,
      shots: s.shots,
      kills: s.kills,
      raiders: s.raiders.length,
      hostileBolts: s.bolts.filter((b) => b.hostile).length,
      mode: ui.input.mode,
      film: ui.film,
      chase: ui.chase,
      paused: ui.paused,
      muted: sound.muted,
      fov: camera.fov,
    }),
  })
}
// Opt-in proof session. Drive the real flight model once, never from wall time.
if (new URLSearchParams(location.search).has('plates')) {
  import('./plates').then(({ observe }) => {
    const controls = ui.input.read()
    if (!mobile) post.resize(1.4)
    window.addEventListener('plate', (event) => {
      const index = (event as CustomEvent<number>).detail
      // Index 0 leaves the pilot at standby. Retain the Pass 2 substeps for
      // an identical launch pose, formation and approach in both layouts.
      if (index > 0 && s.phase === 'idle') {
        flight.launch()
        flight.step(0.51, controls)
      }
      if (index > 1 && s.phase === 'launch') flight.step(4.24, controls)
      ui.refresh()
      const external = index >= 3 && index <= 5
      observe(index, s, camera)
      if (index === 2) post.renderer.shadowMap.needsUpdate = true
      tube.update(s)
      cockpit.update(s, external, controls, mobile)
      space.update(s, index === 3 || index === 5, ui.film)
      effects.update(s, camera, 0)
      post.draw(s.time, ui.film, 0, 0, 0)
      document.querySelector('header')!.hidden = external
      document.querySelector('#hud')!.toggleAttribute('hidden', external)
      if (!external) hud.draw(s, camera, ui.input, false)
      cockpit.overlay(post.renderer, scene, mobile, ui.film)
      document.body.dataset.frame = String(index)
    })
    document.body.dataset.frame = '0'
  })
} else {
  // Prepare shaders and upload buffers for the first sortie before launch.
  // A small offscreen pass avoids an expensive first PBR compile at egress.
  const preview = new Flight(() => {})
  preview.launch()
  preview.step(4.4, ui.input.read())
  space.update(preview.state, true, false)
  tube.update(preview.state)
  camera.position.set(0, 5, 14).add(preview.state.pos)
  camera.rotateX(-0.24)
  cockpit.update(s, true, ui.input.read())
  post.prime(scene, camera)
  space.update(preview.state, false, false, true)
  post.prime(scene, camera)
  previous = performance.now()
  requestAnimationFrame(frame)
}
