import { MathUtils, PerspectiveCamera } from 'three'
import { rng } from '../models'
import { Landing, lz, type SurfacePhase } from './landing'
import { fronts, type Planet } from './brief'
import { mobile } from '../mobileViewport'

const { clamp } = MathUtils
let cloud: HTMLCanvasElement | undefined
// A continuous bank of backlit turbulence. The cockpit is composited over
// this layer so the glass stays in view even at peak opacity.
function clouds() {
  if (cloud) return cloud
  cloud = document.createElement('canvas')
  cloud.width = cloud.height = 512
  const rand = rng(519)
  const c = cloud.getContext('2d')!
  c.fillStyle = '#8e939e'
  c.fillRect(0, 0, 512, 512)
  for (let n = 5; n < 512; n *= 2) {
    const oct = document.createElement('canvas')
    oct.width = oct.height = n
    const o = oct.getContext('2d')!
    const data = o.createImageData(n, n)
    for (let i = 0; i < data.data.length; i += 4) {
      const b = 255 * rand()
      data.data.set([b * 1.04, b * 1.07 + 5, b * 1.12 + 12, 255], i)
    }
    o.putImageData(data, 0, 0)
    c.globalAlpha = 1.35 / Math.sqrt(n)
    c.drawImage(oct, 0, 0, 512, 512)
  }
  return cloud
}

export function atmosphere(c: CanvasRenderingContext2D, opacity: number, heat: number, t: number) {
  const { width: w, height: h } = c.canvas
  c.save()
  c.resetTransform()
  c.clearRect(0, 0, w, h)
  if (opacity > 0) {
    c.globalAlpha = clamp(opacity, 0, 1)
    const d = Math.max(w, h) * (1.15 + 0.53 * t)
    c.drawImage(clouds(), (w - d) / 2 + d * 0.044 * Math.sin(t), (h - d) / 2, d, d)
    c.globalAlpha *= 0.38
    c.globalCompositeOperation = 'screen'
    c.drawImage(clouds(), (w - d) * 0.42, (h - d) * 0.63, d, d)
  }
  if (heat > 0) {
    c.globalAlpha = heat
    c.globalCompositeOperation = 'lighter'
    c.translate(w / 2, h * 0.45)
    c.scale(w, h)
    const edge = c.createRadialGradient(0, 0, 0.12, 0, 0, 0.57)
    edge.addColorStop(0, '#ff370000')
    edge.addColorStop(0.68, '#fc39005a')
    edge.addColorStop(1, '#ffb435ef')
    c.fillStyle = edge
    c.fillRect(-1, -1, 2, 2)
    const rand = rng(216)
    for (let i = 0; i < 146; i++) {
      const a = rand() * Math.PI * 2
      const x = Math.cos(a),
        y = Math.sin(a)
      const r = 0.14 + ((t * (0.4 + rand() * 0.6) + rand()) % 1) * 0.67
      c.strokeStyle = i % 3 ? '#ff6b2288' : '#ffdba698'
      c.lineWidth = rand() * 0.004
      c.beginPath()
      c.moveTo(r * x, r * y)
      c.quadraticCurveTo(r * x * 1.2, r * y * 1.2, r * x * 1.47, r * y * 1.38 + 0.022)
      c.stroke()
    }
  }
  c.restore()
}

export function instruments(
  root: HTMLElement,
  planet: Planet,
  land: Landing,
  phase: () => SurfacePhase,
  lift: () => void,
) {
  const controller = new AbortController()
  const { signal } = controller
  const keys = new Set<string>()
  const name = fronts[planet].name
  root.innerHTML = `<div id="guidance"></div>
    <div id="gate"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12"/><path d="M20 1v12m0 14v12M1 20h12m14 0h12"/></svg><b>LZ</b></div>
    <div id="drift" aria-label="Steer and change altitude"><i></i><span>↑<br>ALT<br>↓</span><b>←</b><b>→</b></div>
    <div id="thrust"><button id="faster">FWD +</button><button id="slower">REV −</button></div>
    <button id="assist">${mobile ? '' : '[L] '}Auto-land</button>
    <button id="lift">${mobile ? '' : '[Space / Shift] '}Turbo Liftoff</button>`
  const el = (id: string) => document.getElementById(id)!
  const stick = el('drift'),
    nub = stick.querySelector('i')!
  let lateral = 0,
    vertical = 0
  const clear = () => {
    keys.clear()
    lateral = vertical = 0
    nub.style.transform = ''
  }
  const auto = () => {
    if (['entry', 'landing'].includes(phase())) land.auto = true
    clear()
  }
  el('assist').onclick = auto
  el('lift').onclick = lift
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || phase() === 'ground') return
      if (e.code === 'Space') e.preventDefault()
      if (e.code === 'KeyL') auto()
      if (phase() === 'boarded' && ['Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) lift()
      if (phase() === 'landing') keys.add(e.code)
    },
    { signal },
  )
  window.addEventListener('keyup', (e) => keys.delete(e.code), { signal })
  window.addEventListener('blur', clear, { signal })
  const move = (e: PointerEvent) => {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const b = stick.getBoundingClientRect()
    lateral = clamp((e.clientX - b.x - b.width / 2) / (b.width * 0.32), -1, 1)
    vertical = clamp((b.y + b.height / 2 - e.clientY) / (b.height * 0.32), -1, 1)
    nub.style.transform = `translate(${lateral * 30}px,${-vertical * 30}px)`
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    move(e)
  }
  stick.onpointermove = move
  stick.onlostpointercapture = () => {
    lateral = vertical = 0
    nub.style.transform = ''
  }
  for (const [id, key] of [
    ['faster', 'KeyR'],
    ['slower', 'KeyF'],
  ]) {
    const button = el(id)
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId)
      keys.add(key)
    }
    button.onlostpointercapture = () => keys.delete(key)
  }
  const key = (...codes: string[]) => Number(codes.some((code) => keys.has(code)))
  return {
    clear,
    step(dt: number) {
      return land.step(
        dt,
        lateral + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
        key('KeyR') - key('KeyF'),
        vertical + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown'),
      )
    },
    draw(cam: PerspectiveCamera) {
      const mode = phase()
      const manual = mode === 'landing' && !land.auto
      el('assist').hidden = land.auto || (mode !== 'entry' && mode !== 'landing')
      el('lift').hidden = mode !== 'boarded'
      stick.hidden = el('thrust').hidden = !manual || !mobile
      const marker = el('gate')
      marker.hidden = mode !== 'landing'
      let label = ''
      if (mode === 'entry') label = 'Atmospheric re-entry' + (land.auto ? ' · AUTO' : '')
      if (mode === 'touchdown') label = 'Gear locked · Canopy opening'
      if (mode === 'boarding') label = 'Boarding · Canopy closing'
      if (mode === 'boarded') label = 'Engines ready'
      if (mode === 'liftoff') label = 'Turbo liftoff'
      if (mode === 'landing') {
        const p = lz.clone().project(cam)
        marker.style.left = 50 + clamp(p.x * 50, -36, 36) + '%'
        marker.style.top = 50 - clamp(p.y * 50, -10, 21) + '%'
        const { drift, range, altitude, speed } = land
        const align =
          speed >= 9 && range > 0
            ? 'BRAKE &lt;9'
            : Math.abs(drift) > 1.4
              ? drift < 0
                ? 'RIGHT'
                : 'LEFT'
              : Math.abs(range) > 1.45
                ? range > 0
                  ? 'FORWARD'
                  : 'REVERSE'
                : Math.abs(speed) > 3
                  ? 'BRAKE'
                  : 'DESCEND'
        const guide = !manual
          ? ''
          : mobile
            ? ' · Stick ↓ to descend'
            : '<small>A D steer · W S climb / descend · R F thrust</small>'
        label =
          (manual ? (mobile && ['RIGHT', 'LEFT'].includes(align) ? 'STEER ' + align : align) : 'AUTO') +
          ' · ALT ' +
          altitude.toFixed(1) +
          ' m · ' +
          speed.toFixed(1) +
          ' m/s<br>LZ ' +
          Math.hypot(range, drift).toFixed(1) +
          ' m' +
          guide
      }
      el('guidance').innerHTML = '<strong>' + name + '</strong> · ' + label
    },
    dispose() {
      controller.abort()
    },
  }
}
