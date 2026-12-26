const sweep = {
  laser: [1670, 148, 0.19, 0.22],
  pulse: [825, 62, 0.14, 0.16],
  rifle: [362, 36, 0.42, 0.33],
  enemy: [620, 80, 0.28, 0.095],
  hit: [177, 63, 0.13, 0.24],
  kill: [164, 40, 0.27, 0.24],
  switch: [440, 1020, 0.075, 0.13],
  beep: [970, 970, 0.075, 0.125],
  regen: [388, 1620, 0.62, 0.11],
  break: [750, 35, 0.48, 0.21],
  alarm: [390, 225, 0.21, 0.18],
  step: [89, 40, 0.12, 0.13],
  blast: [143, 23, 0.91, 0.58],
  fly: [205, 68, 1.73, 0.11],
  eye: [410, 930, 0.59, 0.046],
  land: [105, 28, 0.5, 0.4],
}
export type Cue = keyof typeof sweep | 'command'
export class Radio {
  ctx?: AudioContext
  bus?: GainNode
  noise?: AudioBuffer
  muted = false
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      this.bus = ctx.createGain()
      this.bus.gain.value = 0.68
      this.bus.connect(ctx.destination)
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const pcm = this.noise.getChannelData(0)
      for (let i = 0; i < pcm.length; i++) pcm[i] = Math.random() * 2 - 1
    }
    if (this.ctx.state !== 'running') void this.ctx.resume()
  }
  toggle() {
    this.muted = !this.muted
    if (this.bus) this.bus.gain.value = this.muted ? 0 : 0.68
  }
  play(cue: Cue) {
    const c = this.ctx,
      b = this.bus
    if (!c || !b || this.muted || c.state !== 'running') return
    const t = c.currentTime
    const shape = (start: number, d: number, g: number, attack = 0.008) => {
      const v = c.createGain()
      v.gain.setValueAtTime(0.0001, start)
      v.gain.linearRampToValueAtTime(g, start + attack)
      v.gain.exponentialRampToValueAtTime(0.0001, start + d)
      v.connect(b)
      return v
    }
    const hiss = (start: number, d: number, cut: number, g: number, attack = 0.01) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter()
      n.buffer = this.noise!
      f.frequency.value = cut
      n.connect(f).connect(shape(start, d, g, attack))
      n.start(start)
      n.stop(start + d)
    }
    if (cue === 'command') {
      // Voiced transitions b-ai / y-or / k-uh / m-ae-n-d through three resonators.
      const carrier = c.createOscillator()
      carrier.type = 'sawtooth'
      carrier.frequency.value = 88
      const phonemes = [
        [0, 240, 810, 2120],
        [0.04, 760, 1220, 2490],
        [0.18, 310, 2190, 2750],
        [0.25, 310, 2120, 2800],
        [0.33, 460, 920, 1550],
        [0.48, 350, 1020, 1410],
        [0.56, 510, 1290, 2450],
        [0.7, 245, 1050, 2110],
        [0.8, 730, 1720, 2430],
        [1.02, 590, 1690, 2360],
        [1.12, 240, 1210, 2070],
      ]
      for (let i = 1; i < 4; i++) {
        const f = c.createBiquadFilter(),
          v = c.createGain()
        f.type = 'bandpass'
        f.Q.value = 7
        for (const [j, p] of phonemes.entries()) {
          f.frequency.linearRampToValueAtTime(p[i], t + p[0])
          v.gain.linearRampToValueAtTime(
            [0, 1, 0.6, 0.28][i] * [0, 1, 0.64, 0.35, 1, 0, 1, 0.5, 1.4, 1, 0][j],
            t + p[0],
          )
        }
        carrier.connect(f).connect(v).connect(b)
      }
      carrier.start(t)
      carrier.stop(t + 1.14)
      hiss(t + 0.5, 0.075, 3900, 0.14)
      hiss(t + 1.12, 0.06, 2500, 0.1)
      return
    }
    const [a, z, d, g] = sweep[cue]
    const tone = c.createOscillator()
    tone.type = ['pulse', 'rifle', 'break', 'fly'].includes(cue) ? 'sawtooth' : 'sine'
    tone.frequency.setValueAtTime(a, t)
    tone.frequency.exponentialRampToValueAtTime(z, t + (cue === 'eye' ? d * 0.46 : d))
    if (cue === 'eye') {
      tone.frequency.exponentialRampToValueAtTime(a, t + d)
      const lfo = c.createOscillator(),
        depth = c.createGain()
      depth.gain.value = 81
      lfo.frequency.value = 23
      lfo.connect(depth).connect(tone.frequency)
      lfo.start(t)
      lfo.stop(t + d)
    }
    tone.connect(shape(t, d, g, cue === 'eye' || cue === 'fly' ? d * 0.43 : 0.009))
    tone.start(t)
    tone.stop(t + d)
    if (cue === 'fly') hiss(t, d, 660, 0.63, 0.75)
    if (cue === 'alarm') hiss(t + 0.27, 0.19, 1700, 0.21)
    if (['blast', 'land', 'step', 'hit', 'break', 'kill', 'rifle'].includes(cue)) hiss(t, d, 1200, g * 1.6)
    if (cue === 'blast') hiss(t + 0.13, 1.34, 380, 1.5)
  }
}
