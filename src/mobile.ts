import { MathUtils } from 'three'
import type { Flight } from './flight'
import type { Controls, Phase, State } from './shared'
import type { Sound } from './sound'

const el = (selector: string) => document.querySelector<HTMLElement>(selector)!
const pressed = (node: HTMLElement, active: boolean) => node.setAttribute('aria-pressed', String(active))
const clamp = (value: number) => MathUtils.clamp(value, 0, 1)

const actions = ['steer', 'fire', 'turbo', 'roll-left', 'roll-right', 'throttle'] as const
type Action = (typeof actions)[number]

export class TouchInput {
  readonly mode = 'touch'
  readonly stick = { x: 0, y: 0 }
  private origin = { x: 0, y: 0, radius: 1 }
  private nub = el('#nub')
  private fingers = new Map<number, Action>()
  private taps = new Set<Action>()
  private boostUntil = 0
  private combo = false
  private target?: number
  enabled = false

  constructor(private state: State) {
    for (const action of actions) {
      const button = el('#' + action)
      button.onpointerdown = e => {
        if (!this.enabled || e.button !== 0) return
        e.preventDefault()
        if (this.held(action)) return
        button.setPointerCapture(e.pointerId)
        this.fingers.set(e.pointerId, action)
        this.taps.add(action)
        button.classList.add('down')
        if (action === 'steer') {
          const box = el('#stick').getBoundingClientRect()
          this.origin = { x: box.x + box.width / 2, y: box.y + box.height / 2, radius: box.width * .36 }
        }
        if (action === 'turbo') this.boostUntil = this.state.time + .35
        this.move(e, action)
      }
      button.onpointermove = e => {
        if (this.fingers.get(e.pointerId) === action) this.move(e, action)
      }
      const release = (e: PointerEvent) => {
        if (!this.fingers.delete(e.pointerId)) return
        button.classList.remove('down')
        if (action === 'steer') this.center()
        if (action === 'fire') this.combo = false
      }
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = release
    }
    window.addEventListener('blur', () => this.reset())
    window.addEventListener('resize', () => this.reset())
  }

  private move(e: PointerEvent, action: Action) {
    if (action === 'steer') {
      const { x, y, radius } = this.origin
      const dx = e.clientX - x, dy = e.clientY - y
      const length = Math.hypot(dx, dy)
      const reach = Math.min(1, radius / Math.max(length, 1))
      this.nub.style.transform = `translate(${dx * reach}px, ${dy * reach}px)`
      // Circular dead zone and continuous radial response preserve diagonal aim.
      const r = clamp((length / radius - .085) / .915)
      const gain = (.38 * r + .62 * r ** 2.3) / Math.max(length, 1)
      this.stick.x = dx * gain
      this.stick.y = dy * gain
    } else if (action === 'throttle') {
      const track = el('#track').getBoundingClientRect()
      this.target = clamp((track.bottom - e.clientY) / track.height)
      el('#lever').style.bottom = this.target * 100 + '%'
    } else if (action === 'fire') {
      // Let a single firing thumb slide up for turbo without releasing the guns.
      const box = el('#turbo').getBoundingClientRect()
      const inside = Math.hypot(e.clientX - box.x - box.width/2, e.clientY - box.y - box.height/2) <= box.width * .6
      if (!this.combo && inside) this.boostUntil = this.state.time + .35
      this.combo = inside
    }
  }

  private held(action: Action) {
    for (const finger of this.fingers.values()) if (finger === action) return true
    return false
  }

  private center() {
    this.nub.style.transform = ''
    this.stick.x = this.stick.y = 0
  }

  reset() {
    for (const [id, action] of this.fingers) {
      const button = el('#' + action)
      button.classList.remove('down')
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id)
    }
    this.center()
    this.fingers.clear()
    this.taps.clear()
    this.boostUntil = 0
    this.combo = false
    this.target = undefined
  }

  read(): Controls {
    const active = (action: Action) => this.held(action) || this.taps.has(action)
    const controls = {
      pitch: -this.stick.y,
      yaw: -this.stick.x,
      roll: Number(active('roll-left')) - Number(active('roll-right')),
      throttle: 0,
      throttleTarget: this.target,
      fire: active('fire'),
      turbo: active('turbo') || this.combo || this.state.time < this.boostUntil,
    }
    this.taps.clear()
    return controls
  }

  update(throttle: number) {
    if (this.target === undefined) el('#lever').style.bottom = throttle + '%'
  }
}

export class MobileUI {
  input: TouchInput
  paused = false
  film = false
  chase = false
  private lastPhase?: Phase
  private contacts = -1
  private throttle = -1
  private charge = -1
  private boost = el('#boost')
  private remaining = el('#remaining')
  private turbo = el('#turbo')
  private shield = el('#shield')
  private hull = el('#hull')
  private speed = el('#speed')

  constructor(private flight: Flight, private sound: Sound) {
    this.input = new TouchInput(flight.state)
    // Mobile Safari can require touchend for activation in addition to pointerdown.
    const unlock = () => sound.unlock()
    window.addEventListener('pointerdown', unlock, true)
    window.addEventListener('touchend', unlock, { capture: true, passive: true })
    for (const event of ['gesturestart', 'gesturechange', 'contextmenu']) {
      document.addEventListener(event, e => e.preventDefault(), { passive: false })
    }
    el('#launch').onclick = el('#restart').onclick = () => {
      if (this.paused || flight.state.phase === 'launch') return
      unlock()
      sound.clamps()
      this.chase = false
      pressed(el('#camera'), false)
      flight.launch(true)
      this.refresh()
    }
    el('#camera').onclick = () => {
      if (flight.state.phase !== 'flight' || this.paused) return
      this.chase = !this.chase
      pressed(el('#camera'), this.chase)
      document.body.classList.toggle('chase', this.chase)
    }
    el('#film').onclick = () => pressed(el('#film'), this.film = !this.film)
    el('#audio').onclick = () => {
      pressed(el('#audio'), sound.muted = !sound.muted)
      sound.update(flight.state, this.paused)
    }
    el('#help').onclick = el('#close').onclick = el('#resume').onclick = () => this.pause(!this.paused)
    document.addEventListener('visibilitychange', () => {
      if (!document.body.dataset.surface && document.hidden && ['flight','launch'].includes(flight.state.phase)) this.pause(true)
    })
    this.refresh()
  }

  private pause(value: boolean) {
    this.paused = value
    if (value) this.input.reset()
    el('#manual').hidden = !value
    el('#resume').textContent = ['flight','launch'].includes(this.flight.state.phase) ? 'Resume flight' : 'Back'
    for (const selector of ['header', '#deck', '#menu']) el(selector).inert = value
    this.sound.update(this.flight.state, value)
    this.refresh()
  }

  refresh() {
    const s = this.flight.state
    const { phase, raiders, wave, kills } = s
    this.input.enabled = !this.paused && phase === 'flight'
    if (phase !== this.lastPhase || this.contacts !== raiders.length) {
      if (phase !== 'flight') {
        this.input.reset()
        this.throttle = -1
      }
      this.contacts = raiders.length
      this.lastPhase = phase
      document.body.dataset.phase = phase
      document.body.classList.toggle('chase', this.chase)
      const results = phase === 'dead' || phase === 'clear'
      el('#identity').hidden = results
      el('#results').hidden = !results
      el('#menu').hidden = el('#shade').hidden = !results && phase !== 'idle'
      if (results) {
        el('#results h2').textContent = phase === 'clear' ? 'Wave clear' : 'Viper lost'
        el('#results p').textContent = `WAVE ${wave}   /   ${kills} RAIDERS DESTROYED`
        el('#launch span').textContent = phase === 'clear' ? 'Next wave' : 'Relaunch'
      }
      if (phase === 'idle') el('#launch span').textContent = 'Launch Sortie (Galactica)'
      el('#location').textContent = phase === 'idle' || phase === 'launch' ? 'TUBE 01' : 'WAVE ' + String(wave).padStart(2,'0')
      el('#status').textContent = phase === 'flight' ? raiders.length + (raiders.length === 1 ? ' hostile' : ' hostiles') :
        phase === 'idle' ? 'Standby' : phase === 'launch' ? 'Launching' : phase === 'clear' ? 'Secure' : 'Signal lost'
    }
    if (phase !== 'flight' || this.paused) return
    this.turbo.classList.toggle('lit', s.boosting)
    const charge = Math.round(s.boost * 100)
    if (this.charge !== charge) {
      this.boost.setAttribute('stroke-dashoffset', String(100 - charge))
      this.remaining.hidden = charge === 100
      this.remaining.textContent = charge + '%'
      this.charge = charge
    }
    const throttle = Math.round(s.throttle * 100)
    if (this.throttle !== throttle) {
      this.throttle = throttle
      this.input.update(throttle)
      el('#throttle').setAttribute('aria-valuenow', String(throttle))
      el('#throttle b').textContent = String(throttle)
    }
    this.digits(this.shield, s.shield * 100)
    this.digits(this.hull, s.hull * 100)
    this.digits(this.speed, s.speed)
  }

  private digits(node: HTMLElement, value: number) {
    const digits = String(Math.round(value)).padStart(3, '0')
    if (node.textContent !== digits) node.textContent = digits
  }
}
