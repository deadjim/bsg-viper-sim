import { Input } from './input'
import type { Flight } from './flight'
import type { Sound } from './sound'
import type { Mode, Phase } from './shared'

const el = (selector: string) => document.querySelector<HTMLElement>(selector)!
const pressed = (node: HTMLElement, active: boolean) => node.setAttribute('aria-pressed',String(active))
const bindings = {
  keyboard: ['Pitch up / down|W / S','Turn left / right|A / D','Roll left / right|Q / E','Throttle up / down|R / F','Twin lasers|Space','Turbo boost|Shift'],
  mouse: ['Steer from center|Mouse','Pointer lock|K · Esc to exit','Roll left / right|Q / E','Throttle up / down|R / F','Twin lasers|Left click','Turbo boost|Right click'],
  gamepad: ['Steer|Left stick','Roll|Right stick X','Throttle up / down|RB / LB','Twin lasers|RT','Turbo boost|LT','Launch / relaunch|A','Chase / cockpit|B','1978 Film Mode|Y','Mute|X','Pause / controls|Start']
}
const shortcuts = ['Planet / Galactica|P / Tab','Cruise / land / auto|L','LZ drift / altitude|A D / W S','LZ speed|R / F','Launch / relaunch|Space / L','Chase / cockpit|C','1978 Film Mode|G / V','Mute|M','Pause / controls|H']

export class UI {
  input: Input
  paused = false
  film = false
  chase = false
  private modes = el('.modes')
  private lastPhase?: Phase
  private lastContacts = -1
  private lastPad = ''
  constructor(canvas: HTMLCanvasElement, private flight: Flight, private sound: Sound) {
    this.input = new Input(canvas, code => this.command(code))
    const activate = () => sound.unlock()
    window.addEventListener('pointerdown',activate)
    window.addEventListener('keydown',activate,true)
    window.addEventListener('click',event => {
      if (event.target instanceof Element) event.target.closest('button')?.blur()
    })
    for (const [button,key] of Object.entries({
      film:'KeyG', audio:'KeyM', help:'KeyH', close:'KeyH', resume:'KeyH', launch:'KeyL'
    })) el('#'+button).onclick = () => this.command(key)
    this.modes.querySelectorAll('button').forEach(b => {
      b.onclick = () => this.mode(b.dataset.mode as Mode)
    })
    this.mode('keyboard')
    document.addEventListener('visibilitychange', () => {
      if (!document.body.dataset.surface && document.hidden && !this.paused && ['flight','launch'].includes(flight.state.phase)) {
        this.command('KeyH')
      }
    })
  }

  private mode(mode: Mode) {
    this.input.mode = mode
    this.modes.querySelectorAll('button').forEach(b => pressed(b,b.dataset.mode === mode))
    const info = mode === 'gamepad' ? bindings.gamepad : [...bindings[mode], ...shortcuts]
    el('#keys').replaceChildren(...info.flatMap(item => {
      const [title, keys] = item.split('|')
      const dt = document.createElement('dt'), dd = document.createElement('dd')
      dt.textContent = title
      dd.textContent = keys
      return [dt,dd]
    }))
    el('#launch kbd').textContent = mode === 'gamepad' ? 'A' : 'Space'
  }

  private command(code: string) {
    const phase = this.flight.state.phase
    switch (code) {
      case 'KeyV':
      case 'KeyG':
        this.film = !this.film
        pressed(el('#film'), this.film)
        break
      case 'KeyM':
        this.sound.muted = !this.sound.muted
        pressed(el('#audio'), this.sound.muted)
        break
      case 'KeyC':
        if (phase === 'flight' && !this.paused) this.chase = !this.chase
        break
      case 'Escape':
        if (!this.paused) break
        // fall through
      case 'KeyH':
        this.paused = !this.paused
        el('#manual').hidden = !this.paused
        el('#resume').textContent = ['flight','launch'].includes(phase) ? 'Resume flight' : 'Back'
        if (this.paused) el('#modesSlot').append(this.modes)
        else el('#actions').prepend(this.modes)
        this.sound.update(this.flight.state,this.paused)
        break
      case 'Space':
      case 'KeyL':
        if (this.paused || phase === 'flight' || phase === 'launch') break
        this.sound.unlock()
        this.sound.clamps()
        this.chase = false
        this.flight.launch()
    }
    this.refresh()
  }

  refresh() {
    const {phase, wave, kills, raiders} = this.flight.state
    this.input.enabled = !this.paused && phase === 'flight'
    const pad = this.input.mode === 'gamepad' && !this.input.connected ? 'Press a button on your controller to connect' : ''
    if (this.lastPad !== pad) el('#pad').textContent = this.lastPad = pad
    if (phase !== this.lastPhase || this.lastContacts !== raiders.length) {
      const results = phase === 'clear' || phase === 'dead'
      el('#identity').hidden = results
      el('#results').hidden = !results
      el('#menu').hidden = el('#shade').hidden = !results && phase !== 'idle'
      if (results) {
        el('#results h2').textContent = phase === 'clear' ? 'Wave clear' : 'Viper lost'
        el('#results p').textContent = 'WAVE '+wave+'   /   '+kills+' RAIDERS DESTROYED'
        el('#launch span').textContent = phase === 'clear' ? 'Next wave' : 'Relaunch'
      }
      if (phase === 'idle') el('#launch span').textContent = 'Launch Sortie (Tube)'
      el('#location').textContent = phase === 'idle' || phase === 'launch' ? 'TUBE 01' : 'WAVE '+String(wave).padStart(2,'0')
      el('#status').textContent = phase === 'flight' ? raiders.length+' hostile'+(raiders.length===1?'':'s') :
        phase === 'idle' ? 'Standby' : phase === 'launch' ? 'Launching' : phase === 'clear' ? 'Secure' : 'Signal lost'
      this.lastPhase = phase
      this.lastContacts = raiders.length
    }
  }
}
