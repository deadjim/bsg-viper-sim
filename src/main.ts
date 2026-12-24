import './style.css'
import * as T from 'three'
import { Cockpit } from './cockpit'
import { Tube } from './tube'
import { Space } from './space'
import { Flight } from './flight'
import { Sound } from './sound'
import { UI } from './ui'
import { Hud } from './hud'
import { Post } from './post'
import { Effects } from './effects'

const canvas = document.querySelector<HTMLCanvasElement>('#view')!
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(65, innerWidth/innerHeight, .045, 30000)
const post = new Post(canvas, scene, camera)
const key = new T.DirectionalLight(0xfff8ef,2.3)
key.position.set(-5,4,-4)
const fill = new T.DirectionalLight(0xc3dcff,1.3)
fill.position.set(1,1,5)
camera.add(new T.PointLight(0xffe1b1,.36,2))
scene.add(camera,key,fill,new T.HemisphereLight(0xc9e1ff,0x636479,1.55))

const cockpit = new Cockpit(camera)
const tube = new Tube(scene)
const space = new Space(scene)
const sound = new Sound()
const effects = new Effects(scene)
const hud = new Hud()
let damage = 0, flash = 0, boost = 0, shake = 0
const flight: Flight = new Flight((event, pos) => {
  sound.play(event, pos.distanceTo(flight.state.pos))
  if (event === 'explode' || event === 'impact') effects.burst(pos, event === 'explode')
  if (event === 'hit') {
    damage = 1
    shake = .04
  } else if (event === 'catapult') shake = .085
  else if (event === 'fire') shake = .007
})
const s = flight.state
const ui = new UI(canvas,flight,sound)

let scale = 1, budget = 1
function resize() {
  // Cap the pixel cost of Retina screens, keeping UI and sighting marks native.
  budget = Math.min(1.6, devicePixelRatio, Math.sqrt(2750000/(innerWidth*innerHeight)))
  scale = budget
  post.resize(scale)
  hud.resize()
  camera.aspect = innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
window.addEventListener('resize',resize)
resize()

let frames = 0, previous = performance.now(), measured = 0, samples = 0
function adapt(elapsed: number) {
  if (elapsed > .12 || frames < 30 || ui.paused) return
  measured += elapsed
  if (++samples < 90) return
  const factor = measured > 2.1 ? .87 : measured < 1.68 ? 1.08 : 1
  const next = Math.min(budget, Math.max(.76,scale*factor))
  if (Math.abs(next-scale) > .04) post.resize(scale = next)
  samples = measured = 0
}

const offset = new T.Vector3()
function updateCamera(dt: number) {
  const launching = s.phase === 'launch'
  const thrust = launching ? T.MathUtils.smoothstep(s.launch,.32,.94) : 0
  boost = T.MathUtils.damp(boost, s.boosting ? 1 : 0, 6, dt)
  flash = Math.max(0,flash - 2.25*dt)
  shake *= Math.exp(-9*dt)
  damage *= Math.exp(-4.2*dt)
  const tremor = shake + thrust*.067 + boost*.018
  camera.fov = T.MathUtils.damp(camera.fov, 65+thrust*15+boost*13, 5, dt)
  camera.updateProjectionMatrix()
  camera.quaternion.copy(s.rot)
  offset.set(0,0,0)
  if (ui.chase) {
    offset.set(0,4.5,15)
    camera.rotateX(-.05)
  }
  else if (s.phase === 'idle') offset.y = Math.sin(s.time*1.8)*.022
  offset.x += tremor*Math.sin(s.time*97)
  offset.y += tremor*Math.sin(s.time*123)
  camera.position.copy(s.pos).add(offset.applyQuaternion(s.rot))
  camera.rotateZ(tremor*.086*Math.sin(s.time*59))
}

function frame(now: number) {
  const elapsed = (now-previous)/1000
  previous = now
  const input = ui.input.read()
  ui.refresh()
  if (!ui.paused) {
    const dt = T.MathUtils.clamp(elapsed,0,.1)
    const inTube = s.phase === 'launch'
    flight.step(dt,input)
    if (inTube && s.phase === 'flight') flash = .6
    ui.refresh()
    sound.update(s,false)
    updateCamera(dt)
    tube.update(s)
    cockpit.update(s,ui.chase)
    space.update(s,ui.chase,ui.film)
    effects.update(s,camera,dt)
    adapt(elapsed)
  }
  post.draw(s.time,ui.film,damage,flash,boost)
  hud.draw(s,camera,ui.input,ui.chase)
  frames++
  requestAnimationFrame(frame)
}

// Read-only telemetry for browser automation. No commands or state overrides.
if (new URLSearchParams(location.search).has('telemetry')) {
  Object.defineProperty(window, 'viper', {get: () => ({
    frames, phase:s.phase, time:s.time, launch:s.launch, position:s.pos.toArray(),
    orientation:s.rot.toArray(), speed:s.speed, throttle:s.throttle,
    turbo:s.boosting, boost:s.boost, shots:s.shots, kills:s.kills,
    raiders:s.raiders.length, hostileBolts:s.bolts.filter(b=>b.hostile).length,
    mode:ui.input.mode, film:ui.film, chase:ui.chase, paused:ui.paused, muted:sound.muted,
    fov:camera.fov
  })})
}
requestAnimationFrame(frame)
