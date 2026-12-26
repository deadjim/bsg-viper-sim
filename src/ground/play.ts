import * as T from 'three'
import { makeArena } from './arena'
import { chromeEnvironment, createCenturion } from './centurion'
import { createArms } from './arms'
import { Battle } from './battle'
import type { Planet } from './brief'
import type { Radio } from './radio'
import { spectacle } from './spectacle'
import { adaptiveDetail } from './detail'
import { visor } from './visor'

export function studio() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(18, innerWidth / innerHeight, 0.01, 100)
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(innerWidth, innerHeight)
  document.body.append(renderer.domElement)
  scene.environment = chromeEnvironment()
  const key = new T.DirectionalLight(0xfffadb, 3)
  key.position.set(-4, 3, 2)
  scene.add(key, new T.HemisphereLight(0xffffee, 0x665543, 1))
  for (const s of [-1, 1]) {
    const a = createCenturion(s > 0)
    a.root.position.x = s * 0.599
    a.root.rotation.y = -s * 0.47
    a.animate(0.86 + s * 0.13, 0, 0, 0, 0, 0, 0)
    scene.add(a.root)
  }
  cam.position.set(0, 1.49, 4.45)
  renderer.render(scene, cam)
  document.body.dataset.ready = 'true'
}

export function play(planet: Planet, mobile: boolean, dropIn: boolean, sound: Radio) {
  const params = new URLSearchParams(location.search)
  const plate = params.has('plate')
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(62, 1, 0.055, 260)
  const arena = makeArena(scene, planet)
  scene.environment = chromeEnvironment()
  const arms = createArms()
  arms.scene.environment = scene.environment
  const game = new Battle(planet, arena, (cue) => sound.play(cue), mobile)
  const { canvas, state, draw, step } = visor(game, sound, mobile, dropIn)
  const render = new T.WebGLRenderer({
    canvas,
    antialias: devicePixelRatio < 1.5,
    powerPreference: 'high-performance',
  })
  render.autoClear = false
  render.shadowMap.enabled = true
  render.shadowMap.autoUpdate = false
  render.shadowMap.needsUpdate = true
  const animate = spectacle(scene, game)
  const detail = adaptiveDetail(scene)
  let frames = 0,
    previous = 0,
    scale = 1,
    max = 1,
    total = 0
  function resize() {
    max = Math.min(
      mobile ? 2 : 1.5,
      devicePixelRatio,
      Math.sqrt((mobile ? 1400000 : 2500000) / (innerWidth * innerHeight)),
    )
    scale = state.drop ? Math.min(max, 0.85) : max
    render.setSize(innerWidth, innerHeight, false)
    render.setPixelRatio(scale)
    cam.aspect = innerWidth / innerHeight
  }
  resize()
  window.addEventListener('resize', resize)
  let deploying = dropIn
  function action(dt: number) {
    const t = game.time
    if (state.drop > 0) {
      const old = state.drop
      state.drop = Math.max(0, old - dt)
      if (old > 0.55 && state.drop <= 0.55) sound.play('land')
      if (old > 2.8 && state.drop <= 2.8) sound.play('fly')
    } else {
      let remaining = dt
      while (remaining > 0 && !state.paused) {
        const h = Math.min(1 / 60, remaining)
        step(h)
        remaining -= h
      }
      if ((t === 0 || Math.floor(t / 6) < Math.floor(game.time / 6)) && !game.ended) sound.play('fly')
      if (t < 0.3 && game.time >= 0.3) sound.play('command')
      if (
        Math.floor(t / 3) < Math.floor(game.time / 3) &&
        game.enemies.some((u) => u.pos.distanceTo(game.player) < 12)
      )
        sound.play('eye')
    }
  }
  const liftoff = arena.shuttle?.position.clone()
  function paint(dt: number) {
    if (deploying && !state.drop) {
      deploying = false
      if (scale >= 0.8) render.setPixelRatio((scale = max))
    }
    const time = game.time + game.ending
    const upright = cam.aspect < 1
    const sprint = game.speed > 6
    cam.fov = (upright ? 83 : mobile ? 64 : 62) + (sprint ? 5 : 0) + state.drop * 4
    cam.position.copy(game.eye)
    cam.position.y += Math.sin(game.stride) * 0.035
    cam.rotation.set(game.pitch + game.recoil * 0.012, -game.yaw, Math.sin(51 * time) * game.hurt * 0.021, 'YXZ')
    if (game.ended === 'Mission complete' && liftoff && arena.shuttle) {
      arena.shuttle.position.copy(liftoff).addScaledVector(new T.Vector3(0.7, 1.5, -0.7), game.ending ** 2)
      cam.lookAt(arena.shuttle.position)
    }
    arena.update(time + 6 - state.drop)
    detail(scale < 0.8)
    animate(time, dt, state.drop, cam, scale < 0.8)
    cam.updateProjectionMatrix()
    render.clear()
    render.render(scene, cam)
    if (!state.drop) {
      arms.update(
        cam.aspect,
        game.weapon,
        time,
        game.speed / 7,
        game.recoil,
        state.swayX,
        state.swayY,
        game.heat[game.weapon],
        game.throwing,
        mobile,
      )
      render.clearDepth()
      render.render(arms.scene, arms.camera)
    }
    draw(cam)
    frames++
  }
  if (params.has('telemetry'))
    Object.defineProperty(window, 'assault', {
      get: () => ({
        planet,
        frames,
        time: game.time,
        drop: state.drop,
        paused: state.paused,
        player: game.player.toArray(),
        yaw: game.yaw,
        pitch: game.pitch,
        armor: game.armor,
        shield: game.shield,
        charges: game.charges,
        weapon: game.weapon,
        rifle: game.rifle,
        fired: game.fired.slice(),
        kills: game.kills,
        wave: game.wave,
        remaining: game.remaining,
        breached: game.breached,
        orders: game.orders,
        radio: game.radio,
        ended: game.ended,
        film: state.film,
        muted: sound.muted,
        enemies: game.enemies.map((u) => ({ pos: u.pos.toArray(), hp: u.hp, shield: u.shield })),
        loot: game.loot.map((v) => v.toArray()),
        radar: game.enemies.map((u) => u.pos.toArray()),
        heat: game.heat.slice(),
        hold: game.hold,
      }),
    })
  if (plate) {
    // Advance using the same muzzle transforms sampled by the live renderer.
    for (let i = 0; i < 93; i++) {
      action(1 / 60)
      if (i % 3 === 0) animate(game.time, 0.05, 0, cam)
    }
    paint(0)
    document.body.dataset.ready = 'true'
    return
  }
  function frame(now: number) {
    // Begin the countdown after first-frame shader compilation.
    const elapsed = previous && frames > 1 ? (now - previous) / 1000 : 0
    previous = now
    if (!state.paused) {
      if (frames > 0) {
        total += elapsed
        if (elapsed > 0.14 || frames % 16 === 0) {
          const next = Math.max(
            mobile ? 0.62 : 0.46,
            Math.min(max, scale * (elapsed > 0.14 ? 0.58 : total > 0.4 ? 0.84 : total < 0.29 ? 1.06 : 1)),
          )
          if (next !== scale) render.setPixelRatio((scale = next))
          total = 0
        }
      }
      const dt = state.drop ? elapsed : Math.min(elapsed, 0.1)
      action(dt)
      paint(dt)
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
