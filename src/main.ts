import { Recovery } from './recovery'
import { Ship } from './deck/ship'
import { rooms, type Area } from './deck/plan'
import { Orbit } from './orbit'
import { picker } from './ground/start'
import { play, prepare } from './ground/play'
import { Radio } from './ground/radio'
import { fronts, type Planet } from './ground/brief'
import { atmosphere } from './ground/approach'
import type { CockpitView } from './ground/view'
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

const params = new URLSearchParams(location.search)
const radio = new Radio()
const completed = new Set<Planet>()
// A transit owns the controls between the orbital and local coordinate
// systems. New destinations can hand off here without changing Flight.
let transit: { planet: Planet; age: number; prep: ReturnType<typeof prepare>; step: number } | undefined
const recovery = new Recovery(scene, s, () => sound.clamps())
function cockpitControls() {
  ui.input.reset()
  ui.chase = false
  document.body.classList.remove('chase')
  document.querySelector('#camera')?.setAttribute('aria-pressed', 'false')
}
const orbit = new Orbit(
  scene,
  s,
  (planet) => {
    transit = { planet, age: 0, step: 0, prep: prepare(planet, radio) }
    ui.input.reset()
    ui.chase = false
    document.body.dataset.surface = 'plasma'
    if (radio.muted !== sound.muted) radio.toggle()
    radio.play('fly')
  },
  completed,
  (side, auto) => {
    cockpitControls()
    recovery.begin(side, auto)
  },
  recovery,
)
const glass = document.querySelector<HTMLCanvasElement>('#hud')!
const glassCtx = glass.getContext('2d')!
let surface: ReturnType<typeof play> | undefined
let clearing = 0
let previousSurface = ''
const cockpitView: CockpitView = (view, land, time) => {
  atmosphere(glassCtx, view.cloud, view.heat, time)
  const input = { yaw: -land.lateral / 7, pitch: 0, roll: 0, throttle: 0, fire: false, turbo: false }
  cockpit.update(
    {
      ...s,
      landing: land,
      target: null,
      lead: null,
      time: s.time + time,
      speed: land.speed,
      throttle: Math.min(1, Math.abs(land.speed) / 15),
    },
    false,
    input,
    true,
  )
  cockpit.overlay(post.renderer, scene, true, ui.film, surface?.planet ?? transit?.planet)
  glass.style.opacity = String(view.opacity)
}

let ship: Ship | undefined
let exiting = 0
function board(target: Planet) {
  post.releaseDeck()
  delete document.body.dataset.surface
  cockpitControls()
  orbit.selected = target
  orbit.cruise = false
  const { kills, shots, wave } = s
  flight.launch(true)
  Object.assign(s, { kills, shots, wave })
  sound.clamps()
  ui.refresh()
  const deckScale = scale
  resize()
  if (scale > deckScale) post.resize((scale = deckScale))
  camera.fov = 65
  shake = flash = damage = boost = 0
  updateCamera(0)
  drawFlight(0, ui.input.read())
  previous = performance.now()
}
function prepareDeck() {
  return (ship ??= new Ship(post, completed, ui, board, (event) => {
    if (event === 'mute') {
      sound.muted = !sound.muted
      document.getElementById('audio')!.setAttribute('aria-pressed', String(sound.muted))
    }
    sound.deck(event)
  }))
}
function explore() {
  orbit.hide()
  cockpitControls()
  document.body.dataset.surface = 'ship'
  sound.unlock()
  sound.deck('mute')
  prepareDeck().enter()
  const previousScale = scale
  resize()
  if (!params.has('deckPlate')) {
    if (previousScale < scale) post.resize((scale = previousScale))
    ship!.update(0)
  }
  previous = performance.now()
}
document.getElementById('explore')!.onclick = () => explore()
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyX' && !e.repeat && !document.body.dataset.surface && !ui.paused && s.phase === 'idle')
    explore()
})
function drawRecovery(input: ReturnType<typeof ui.input.read>) {
  const low = scale < 0.75
  space.update(s, false, ui.film, low)
  tube.update(s, true)
  cockpit.update(s, false, input, mobile || low)
  if (low) post.draw(s.time, ui.film, 0, recovery.flash, 0)
  else post.deck(scene, camera, s.time, ui.film, recovery.flash)
  cockpit.overlay(post.renderer, scene, mobile || low, ui.film)
}

function enter(planet: Planet, entry: boolean, prep?: ReturnType<typeof prepare>) {
  orbit.hide()
  ui.input.reset()
  ui.chase = false
  document.querySelector('#camera')?.setAttribute('aria-pressed', 'false')
  document.body.classList.remove('chase')
  sound.update(s, true)
  if (radio.muted !== sound.muted) radio.toggle()
  const startScale = params.has('plate') ? 2 : Math.min(scale, entry ? 0.85 : 1)
  document.body.dataset.surface = entry ? 'entry' : 'ground'
  tube.update({ ...s, phase: 'flight' })
  resize()
  previousSurface = ''
  surface = play(
    planet,
    entry,
    radio,
    ui.film,
    post.renderer,
    cockpitView,
    startScale,
    (action, won, film) => {
      surface!.dispose()
      surface = undefined
      ui.input.reset()
      ui.film = film
      sound.muted = radio.muted
      document.querySelector('#film')!.setAttribute('aria-pressed', String(film))
      document.querySelector('#audio')!.setAttribute('aria-pressed', String(sound.muted))
      glass.style.opacity = ''
      if (action === 'retry') return enter(planet, false)
      if (action === 'space') {
        if (won) completed.add(planet)
        flight.resumeOrbit()
        orbit.depart(planet)
        clearing = 1
        shake = 0.055
        flash = 0.11
      } else flight.standby()
      ui.refresh()
      resize()
      if (action === 'space') {
        // Restore the orbital controls in the same frame as the handoff.
        camera.position.copy(s.pos)
        camera.quaternion.copy(s.rot)
        orbit.update(0, camera, true)
        // Present the outgoing cloud deck until orbit is first drawn.
        cockpitView(
          { cloud: 1, heat: 0.26, opacity: 1 },
          { speed: 90, lateral: 0, altitude: 120, range: 0, drift: 0 },
          0,
        )
      }
      previous = performance.now()
    },
    prep,
  )
  if (!params.has('plate')) surface.frame(0)
  previous = performance.now()
}
picker(enter)
for (const event of ['pointerdown', 'keydown', 'touchend'])
  window.addEventListener(event, () => radio.unlock(), { capture: true, passive: true })

let scale = 1,
  budget = 1
function resize() {
  // Cap the pixel cost of Retina screens, keeping UI and sighting marks native.
  measureViewport(canvas)
  const pixels = mobile ? 1050000 : 2750000
  budget = Math.min(1.6, devicePixelRatio, Math.sqrt(pixels / (innerWidth * viewHeight())))
  scale = budget
  if (surface) surface.resize()
  else if (!document.body.dataset.surface || transit || ship?.active || exiting > 0) post.resize(scale)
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

function drawFlight(dt: number, input: ReturnType<typeof ui.input.read>) {
  tube.update(s, scale < 0.75)
  cockpit.update(s, ui.chase, input, mobile || scale < 0.75)
  space.update(s, ui.chase, ui.film, scale < 0.75)
  effects.update(s, camera, dt, scale < 0.75)
  post.draw(s.time, ui.film, damage, flash, boost)
  hud.draw(s, camera, ui.input, ui.chase, scale < 0.75)
  if (clearing > 0) {
    atmosphere(glassCtx, clearing, clearing * 0.28, 1 - clearing)
    clearing = Math.max(0, clearing - dt * 1.4)
  }
  cockpit.overlay(post.renderer, scene, mobile || scale < 0.75, ui.film)
  glass.style.opacity = ''
}

function frame(now: number) {
  const elapsed = (now - previous) / 1000
  previous = now
  // Stay in the recovery sequence while climbing over the cockpit sill
  // and descending the same service stairs that are visible on foot.
  if (exiting > 0) {
    const tick = T.MathUtils.clamp(elapsed, 0, 0.12)
    s.time += tick
    exiting = Math.min(1, exiting + tick / 3.45)
    ship!.disembark(exiting, tick)
    if (exiting === 1) {
      exiting = 0
      recovery.finish()
      cockpitControls()
      ship!.enter()
    }
    frames++
    requestAnimationFrame(frame)
    return
  }
  if (ship?.active) {
    adapt(elapsed)
    const tick = T.MathUtils.clamp(elapsed, 0, 0.16)
    s.time += tick
    ship.update(tick)
    frames++
    requestAnimationFrame(frame)
    return
  }
  if (transit) {
    const dt = T.MathUtils.clamp(elapsed, 0, 0.095)
    transit.age += dt
    const fraction = T.MathUtils.smoothstep(transit.age, 0, 0.96)
    s.time += dt
    s.pos.addScaledVector(s.vel, dt * 0.24)
    shake = 0.045 * fraction
    updateCamera(dt)
    tube.update(s, true)
    space.update(s, false, ui.film, true)
    post.draw(s.time, ui.film, 0, 0, 0)
    cockpitView(
      { cloud: fraction, heat: Math.sqrt(fraction), opacity: 1 },
      { speed: 190, lateral: 0, range: 130, altitude: 250 - 115 * fraction, drift: 0 },
      transit.age,
    )
    if (transit.step < 3 && transit.age > 0.16 + 0.3 * transit.step) {
      transit.prep.next()
      transit.step++
    }
    if (transit.age > 1.03) {
      const { planet, prep } = transit
      transit = undefined
      enter(planet, true, prep)
    }
    frames++
    requestAnimationFrame(frame)
    return
  }
  if (surface) {
    if (surface.phase !== previousSurface) {
      previousSurface = surface.phase
      const silent = ['ground', 'boarding', 'touchdown'].includes(previousSurface)
      sound.muted = radio.muted
      sound.update(s, silent)
      if (previousSurface === 'liftoff') sound.play('catapult', 0)
    }
    surface.frame(elapsed)
    frames++
    requestAnimationFrame(frame)
    return
  }
  const input = ui.input.read()
  ui.refresh()
  // Leave the last frame behind the help sheet while continuing to poll
  // the gamepad and keyboard for resume.
  if (ui.paused) {
    orbit.hide()
    frames++
    requestAnimationFrame(frame)
    return
  }
  if (recovery.active) {
    adapt(elapsed)
    const done = recovery.update(T.MathUtils.clamp(elapsed, 0, 0.12), input, camera)
    sound.update(s, false)
    if (!done) drawRecovery(input)
    if (done) {
      cockpitControls()
      sound.deck('mute')
      document.body.dataset.surface = 'ship'
      const previousScale = scale
      prepareDeck()
      resize()
      post.resize((scale = Math.min(previousScale, scale)))
      exiting = 0.0001
      ship!.disembark(0, 0)
      previous = performance.now()
    }
    frames++
    requestAnimationFrame(frame)
    return
  }
  const inTube = s.phase === 'launch'
  const dt = T.MathUtils.clamp(elapsed, 0, inTube ? 0.45 : 0.1)
  flight.step(dt, input)
  flight.reinforce()
  if (inTube && s.phase === 'flight') {
    flash = 0.42
    ui.input.reset()
  }
  ui.refresh()
  sound.update(s, false)
  updateCamera(dt)
  orbit.update(dt, camera, s.phase === 'flight')
  if (surface || transit) {
    requestAnimationFrame(frame)
    return
  }
  adapt(elapsed)
  drawFlight(dt, input)
  frames++
  requestAnimationFrame(frame)
}

// Read-only telemetry for browser automation. No commands or state overrides.
if (new URLSearchParams(location.search).has('telemetry')) {
  Object.defineProperty(window, 'assault', { get: () => surface?.telemetry() })
  Object.defineProperty(window, 'viper', {
    get: () => ({
      frames,
      phase: ship?.active ? 'ship' : recovery.active ? 'recovery' : (surface?.phase ?? s.phase),
      deck: ship?.telemetry(),
      recovery: recovery.telemetry(),
      disembarking: exiting,
      scale,
      transit: !!transit,
      selected: orbit.selected,
      distance: orbit.distance,
      cruise: orbit.cruise,
      completed: Array.from(completed),
      memory: { ...post.renderer.info.memory },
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
if (params.has('deckPlate')) {
  document.fonts.ready.then(() =>
    requestAnimationFrame(() => {
      const take = (mode: string) => {
        if (mode === 'approach') {
          recovery.plate(camera)
          ui.refresh()
          post.resize(mobile ? 1.2 : 1.4)
          drawRecovery(ui.input.read())
        } else if (rooms.includes(mode as Area)) {
          if (recovery.active) recovery.finish()
          explore()
          post.resize(mobile ? 1.35 : 1.4)
          ship!.plate(mode as Area)
        }
        document.body.dataset.ready = mode
      }
      window.addEventListener('deckPlate', (event) => take((event as CustomEvent<string>).detail))
      take(params.get('deckPlate')!)
    }),
  )
} else if (params.has('plate')) {
  const mode = params.get('plate')!
  const world = params.get('assault') as Planet
  enter(Object.hasOwn(fronts, world) ? world : 'caprica', ['landing', 'entry'].includes(mode))
  // Let mobile viewport and fonts settle before taking the one-shot frame.
  document.fonts.ready.then(() => requestAnimationFrame(() => surface!.plate(mode)))
} else if (params.has('plates')) {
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
      orbit.update(0, camera, index === 2)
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
  if (params.has('assault')) document.getElementById('assault')!.click()
  previous = performance.now()
  requestAnimationFrame(frame)
}
