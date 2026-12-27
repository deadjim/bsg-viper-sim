import { Negative } from './negative'
import * as T from 'three'
import { parkedViper } from './parking'
import { mobile } from '../mobileViewport'
import { makeArena } from './arena'
import { chromeEnvironment, createCenturion } from './centurion'
import { createArms } from './arms'
import { Battle } from './battle'
import type { Planet } from './brief'
import type { Radio } from './radio'
import { spectacle } from './spectacle'
import { adaptiveDetail } from './detail'
import { visor } from './visor'
import { landingView, type CockpitView } from './view'
import { instruments } from './approach'
import { canBoard, Landing, lz, type SurfacePhase } from './landing'
import { release } from './resources'

const { smoothstep, clamp } = T.MathUtils
type Exit = 'space' | 'retry' | 'title'

// Spread CPU-side scene construction over the incoming plasma frames. No
// input handlers or canvas changes until the cockpit actually reaches cloud.
export function* prepare(planet: Planet, sound: Radio) {
  const scene = new T.Scene()
  const cam = new T.PerspectiveCamera(62, 1, 0.055, 480)
  const arena = makeArena(scene, planet)
  scene.environment = chromeEnvironment(planet)
  yield
  const arms = createArms(planet)
  arms.scene.environment = scene.environment
  const game = new Battle(planet, arena, (cue) => sound.play(cue), mobile)
  yield
  const { ship, hinge } = parkedViper(planet)
  scene.add(ship)
  yield
  const animate = spectacle(scene, game)
  const detail = adaptiveDetail(scene)
  return { scene, cam, arena, arms, game, ship, hinge, animate, detail }
}

export function play(
  planet: Planet,
  entry: boolean,
  sound: Radio,
  film: boolean,
  render: T.WebGLRenderer,
  cockpit: CockpitView,
  startingScale: number,
  leave: (action: Exit, won: boolean, film: boolean) => void,
  stages = prepare(planet, sound),
) {
  const negative = new Negative(render, planet)
  let stage = stages.next()
  while (!stage.done) stage = stages.next()
  const { scene, cam, arena, arms, game, ship, hinge, animate, detail } = stage.value
  if (startingScale < 0.8) {
    scene.traverse((o) => {
      if (o instanceof T.DirectionalLight && o.castShadow) o.shadow.mapSize.set(768, 768)
    })
  }
  const land = new Landing()
  const root = document.createElement('div')
  root.id = 'surface'
  const hud = document.createElement('div'),
    pilot = document.createElement('div')
  root.append(pilot, hud)
  document.body.append(root)

  let viewport = render.domElement.clientHeight
  let phase: SurfacePhase = entry ? 'entry' : 'ground'
  let time = 0,
    age = 0,
    frames = 0,
    scale = 1,
    max = 1,
    total = 0
  const fog = scene.fog instanceof T.FogExp2 ? scene.fog : undefined
  const density = fog?.density ?? 0
  const dash = instruments(
    pilot,
    planet,
    land,
    () => phase,
    () => {
      if (phase === 'boarded') {
        change('liftoff')
      }
    },
  )
  let foot: ReturnType<typeof visor> | undefined
  const resetShadow = () => {
    render.shadowMap.needsUpdate = true
  }
  function change(next: SurfacePhase) {
    phase = next
    age = 0
    document.body.dataset.surface = phase
    if (mobile && phase === 'touchdown' && viewport !== innerHeight) {
      window.dispatchEvent(new Event('resize'))
    }
    dash.clear()
    pilot.hidden = phase === 'ground'
    hud.hidden = !pilot.hidden
    if (phase === 'ground') {
      foot = visor(
        game,
        sound,
        mobile,
        hud,
        () => {
          if (!canBoard(game.player) || game.failed || !foot || foot.state.paused) return
          film = foot.state.film
          foot.dispose()
          foot = undefined
          change('boarding')
        },
        () => leave('retry', false, foot!.state.film),
        () => leave('title', false, foot!.state.film),
      )
      if (film) foot.film()
      render.domElement.classList.toggle('vintage', film)
      sound.play('land')
    }
    if (phase === 'touchdown' || phase === 'boarding') sound.play('land')
    if (phase === 'entry' || phase === 'liftoff') sound.play('fly')
    if (!frames || phase === 'ground' || phase === 'boarded') resetShadow()
  }
  change(phase)
  render.autoClear = false
  render.toneMappingExposure = 1
  const ctx = document.querySelector<HTMLCanvasElement>('#hud')!.getContext('2d')!
  const launch = arena.shuttle?.position.clone()
  function resize() {
    max = Math.min(
      mobile ? 2 : 1.5,
      devicePixelRatio,
      Math.sqrt((mobile ? 1400000 : 2500000) / (innerWidth * innerHeight)),
    )
    scale = Math.min(max, startingScale)
    viewport = render.domElement.clientHeight
    cam.aspect = innerWidth / viewport
    const w = Math.round(innerWidth * scale),
      h = Math.round(viewport * scale)
    if (render.domElement.width !== w || render.domElement.height !== h) render.setSize(w, h, false)
  }
  resize()

  function step(dt: number) {
    time += dt
    age += dt
    if (phase === 'ground' && foot) {
      const t = game.time
      foot.step(dt)
      if ((t === 0 || Math.floor(t / 6) < Math.floor(game.time / 6)) && !game.ended) sound.play('fly')
      if (t < 0.3 && game.time >= 0.3) sound.play('command')
      if (
        Math.floor(t / 3) < Math.floor(game.time / 3) &&
        game.enemies.some((u) => u.pos.distanceTo(game.player) < 12)
      )
        sound.play('eye')
      if (game.won && launch && arena.shuttle)
        arena.shuttle.position
          .copy(launch)
          .addScaledVector(new T.Vector3(0.7, 1.5, -0.7), Math.min(12, game.ending) ** 2)
    } else if (phase === 'entry' && age >= 4.6) change('landing')
    else if (phase === 'landing' && dash.step(dt)) change('touchdown')
    else if (phase === 'touchdown' && age >= 2.4) change('ground')
    else if (phase === 'boarding' && age >= 1.45) change('boarded')
  }
  function paint(dt: number) {
    const low = scale < 0.8
    const onFoot = phase === 'ground'
    const exit =
      phase === 'touchdown'
        ? smoothstep(age, 0, 2.4)
        : phase === 'boarding'
          ? 1 - smoothstep(age, 0, 1.45)
          : onFoot
            ? 1
            : 0
    ship.visible = exit > 0.12
    hinge.rotation.x = smoothstep(exit, 0, 0.52) * 1.02
    const view = landingView(cam, game, phase, age, time, land, exit)
    if (fog) fog.density = density * (1 - 0.79 * smoothstep(cam.position.y, 12, 67))
    arena.update(time + 6)
    detail(low)
    animate(time, dt, 0, cam, low)
    cam.updateProjectionMatrix()
    // Peak cloud opacity completely obscures the terrain. Use one early
    // pass for shader setup, then save those draws until cloud break.
    const masked = view.cloud >= 1 && frames !== 3
    if (!masked) {
      negative.begin(low)
      if (view.cloud >= 1) {
        render.setScissor(0, 0, 8, 8)
        render.setScissorTest(true)
      }
      render.render(scene, cam)
      render.setScissorTest(false)
    }
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    if (foot) {
      const { state } = foot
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
      negative.weapon(arms.scene, arms.camera)
      negative.expose(time, state.film)
      foot.draw(cam)
    } else {
      negative.expose(time, film)
      if (view.opacity > 0)
        cockpit(
          view,
          phase === 'landing'
            ? land
            : {
                speed: phase === 'entry' ? 7 + 50 * view.heat : phase === 'liftoff' ? age * 29 : 0,
                lateral: 0,
                altitude: Math.max(0, cam.position.y - lz.y - 2.62),
                drift: cam.position.x - lz.x,
                range: cam.position.z - lz.z + 0.9,
              },
          time,
        )
      dash.draw(cam)
    }
    frames++
  }
  function frame(elapsed: number) {
    if (foot?.state.paused) return
    if (frames > 1 && !(phase === 'entry' && age < 1.85) && phase !== 'liftoff') {
      total += elapsed
      if (elapsed > 0.14 || frames % 16 === 0) {
        const next = clamp(
          scale * (elapsed > 0.14 ? 0.58 : total > 0.4 ? 0.84 : total < 0.29 ? 1.06 : 1),
          mobile ? 0.62 : 0.46,
          max,
        )
        if (next !== scale) render.setSize(Math.round(innerWidth * next), Math.round(viewport * next), false)
        scale = next
        total = 0
      }
    }
    const dt = frames ? Math.min(phase === 'ground' ? 0.1 : 0.25, elapsed) : 0
    for (let remaining = dt; remaining > 0 && !foot?.state.paused; remaining -= 1 / 60)
      step(Math.min(remaining, 1 / 60))
    if (phase === 'liftoff' && age > 3.65) {
      leave('space', game.won, film)
      return
    }
    paint(dt)
  }

  function plate(mode: string) {
    if (mode === 'studio') {
      hud.hidden = true
      ship.visible = false
      cam.fov = 26
      cam.position.set(0, lz.y + 1.14, 19)
      cam.lookAt(0, lz.y + 1.04, 14)
      for (const side of [-1, 1]) {
        const actor = createCenturion(side > 0)
        actor.root.position.set(side * 0.63, arena.height(side * 0.63, 14), 14)
        actor.root.rotation.y = side > 0 ? -0.42 : 0.065
        actor.animate(side > 0 ? 1.1 : 0.62, side > 0 ? 0 : 0.54, side > 0 ? 0 : 0.23, 0, 0, 0, 0)
        actor.root.traverse((o) => {
          if (o instanceof T.Mesh) o.castShadow = true
        })
        scene.add(actor.root)
      }
      cam.updateProjectionMatrix()
      negative.begin(false)
      render.render(scene, cam)
      negative.expose(time, film)
    } else {
      const ticks = mode === 'entry' ? 227 : mode === 'landing' ? 311 : 93
      for (let i = 0; i < ticks; i++) {
        step(1 / 60)
        if (i % 3 === 0) animate(time, 0.05, 0, cam)
      }
      if (planet === 'caprica' && phase === 'ground') {
        game.player.set(-2.6, arena.height(-2.6, 19.8), 19.8)
        game.yaw = 0.41
      }
      paint(0)
    }
    document.body.dataset.ready = 'true'
  }

  function telemetry() {
    return {
      planet,
      frames,
      phase,
      time: game.time,
      age,
      paused: !!foot?.state.paused,
      landing: { ...land },
      camera: cam.position.toArray(),
      orientation: cam.quaternion.toArray(),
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
      film: foot?.state.film ?? film,
      muted: sound.muted,
      enemies: game.enemies.map((u) => ({ pos: u.pos.toArray(), hp: u.hp, shield: u.shield })),
      nodes: game.nodes.map((n) => ({ pos: n.pos.toArray(), hp: n.hp })),
      loot: game.loot.map((v) => v.toArray()),
      heat: game.heat.slice(),
      hold: game.hold,
      lz: lz.toArray(),
      canBoard: canBoard(game.player),
      scale,
    }
  }
  return {
    planet,
    frame,
    resize,
    telemetry,
    plate,
    get phase() {
      return phase
    },
    dispose() {
      foot?.dispose()
      dash.dispose()
      root.remove()
      detail(false, true)
      negative.dispose()
      release(scene, arms.scene)
      render.autoClear = true
      render.toneMappingExposure = 1.15
      render.domElement.classList.remove('vintage')
      document.body.classList.remove('film')
      delete document.body.dataset.surface
      resetShadow()
    },
  }
}
