import { MathUtils } from 'three'
import type { Controls, Mode } from './shared'

const padCommands = new Map([
  [0, 'KeyL'], [1, 'KeyC'], [2, 'KeyM'], [3, 'KeyG'], [9, 'KeyH'],
])

// Remap the live range continuously so crossing the deadzone doesn't bump the nose.
function axis(value: number, deadzone: number): number {
  const magnitude = Math.max(0, Math.abs(value) - deadzone) / (1 - deadzone)
  return Math.sign(value) * Math.min(1, 0.54 * magnitude + 0.46 * magnitude ** 2)
}

export class Input {
  mode: Mode = 'keyboard'
  connected = false
  stick = { x: 0, y: 0 }

  private active = false
  private keys = new Set<string>()
  // Preserve taps that begin and end between animation frames.
  private taps = new Set<string>()
  private clicks = 0
  private heldButtons = new Set<number>()
  private buttons = 0
  private canPollPad = true

  constructor(private canvas: HTMLCanvasElement, private command: (code: string) => void) {
    window.addEventListener('keydown', event => {
      if (document.body?.dataset.surface) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return
      if (event.code === 'Space') event.preventDefault()
      if (event.repeat) return
      this.keys.add(event.code)
      if (this.active) this.taps.add(event.code)
      if (event.code === 'KeyK') this.toggleLock()
      else this.command(event.code)
    })
    window.addEventListener('keyup', event => this.keys.delete(event.code))
    window.addEventListener('blur', () => {
      this.keys.clear()
      this.taps.clear()
      this.center()
    })
    document.addEventListener('pointerlockchange', () => this.center())

    canvas.addEventListener('contextmenu', event => event.preventDefault())
    canvas.addEventListener('mousedown', event => {
      if (!this.active || this.mode !== 'mouse') return
      event.preventDefault()
      this.buttons = event.buttons
      this.clicks |= event.buttons
    })
    window.addEventListener('mouseup', event => { this.buttons &= event.buttons })
    canvas.addEventListener('mouseleave', () => {
      if (document.pointerLockElement !== canvas) this.center()
    })
    document.addEventListener('mousemove', event => {
      if (!this.active || this.mode !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      if (document.pointerLockElement === canvas) {
        this.stick.x = MathUtils.clamp(this.stick.x + 2 * event.movementX / rect.width, -1, 1)
        this.stick.y = MathUtils.clamp(this.stick.y + 2 * event.movementY / rect.height, -1, 1)
      } else if (event.target === canvas) {
        this.stick.x = 2 * (event.clientX - rect.left) / rect.width - 1
        this.stick.y = 2 * (event.clientY - rect.top) / rect.height - 1
      }
    })
  }

  set enabled(value: boolean) {
    this.active = value
    if (!value) this.taps.clear()
    if (!value || this.mode !== 'mouse') {
      this.center()
      if (document.pointerLockElement === this.canvas) document.exitPointerLock()
    }
  }
  get enabled(): boolean { return this.active }

  reset() {
    this.keys.clear()
    this.taps.clear()
    this.enabled = false
  }

  private center() {
    this.clicks = this.buttons = this.stick.x = this.stick.y = 0
  }

  private toggleLock() {
    if (!this.active || this.mode !== 'mouse') return
    if (document.pointerLockElement === this.canvas) document.exitPointerLock()
    else this.canvas.requestPointerLock?.()?.catch(() => this.center())
  }

  read(): Controls {
    let pad: Gamepad | null | undefined
    if (this.canPollPad) {
      try {
        pad = Array.from(navigator.getGamepads?.() ?? []).find(controller => controller?.connected)
      } catch {
        // Cross-origin frames can deny the Gamepad API. Other controls remain available.
        this.canPollPad = false
      }
    }
    this.connected = !!pad
    const pressed = (index: number) => pad?.buttons[index]?.pressed ?? false
    for (const [index, command] of padCommands) {
      if (pressed(index)) {
        if (!this.heldButtons.has(index) && this.mode === 'gamepad') this.command(command)
        this.heldButtons.add(index)
      } else this.heldButtons.delete(index)
    }
    const down = (code: string) => this.keys.has(code) || this.taps.has(code)
    const key = (letter: string) => Number(down('Key' + letter))
    // Positive pitch looks up, positive yaw turns left and positive roll banks left.
    const input: Controls = {
      pitch: key('W') - key('S'),
      yaw: key('A') - key('D'),
      roll: key('Q') - key('E'),
      throttle: key('R') - key('F'),
      fire: down('Space'),
      turbo: down('ShiftLeft') || down('ShiftRight'),
    }
    if (this.mode === 'mouse') {
      input.yaw ||= -axis(this.stick.x * 1.45, 0.055)
      input.pitch ||= -axis(this.stick.y * 1.45, 0.055)
      input.fire ||= !!((this.buttons | this.clicks) & 1)
      input.turbo ||= !!((this.buttons | this.clicks) & 2)
    } else if (this.mode === 'gamepad' && pad) {
      input.yaw ||= -axis(pad.axes[0] ?? 0, 0.14)
      input.pitch ||= -axis(pad.axes[1] ?? 0, 0.14)
      input.roll ||= -axis(pad.axes[2] ?? 0, 0.14)
      input.throttle ||= Number(pressed(5)) - Number(pressed(4))
      input.fire ||= pressed(7)
      input.turbo ||= pressed(6)
    }
    this.taps.clear()
    this.clicks = 0
    return input
  }
}
