import type { Effect, State } from './shared'

// All loops and envelopes run on the audio clock, independently of rendering.
export class Sound {
  muted = false
  private context?: AudioContext
  private master!: GainNode
  private noise!: AudioBuffer
  private turbines: OscillatorNode[] = []
  private raider!: OscillatorNode
  private proximity!: GainNode
  private wash!: GainNode

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume()
      return
    }
    const c = this.context = new AudioContext()
    this.master = c.createGain()
    this.master.gain.value = this.muted ? 0 : .64
    const limiter = c.createDynamicsCompressor()
    this.master.connect(limiter).connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const samples = this.noise.getChannelData(0)
    for (let i = 0; i < samples.length; ++i) samples[i] = Math.random() * 2 - 1
    this.wash = this.gain(.045)
    const wind = c.createBufferSource()
    const filter = c.createBiquadFilter()
    wind.buffer = this.noise
    wind.loop = true
    filter.frequency.value = 390
    wind.connect(filter).connect(this.wash)
    wind.start()
    for (const frequency of [43, 86.7, 229]) {
      const motor = c.createOscillator()
      motor.frequency.value = frequency
      motor.connect(this.gain(frequency > 100 ? .016 : .052))
      motor.start()
      this.turbines.push(motor)
    }
    this.proximity = this.gain(0)
    this.raider = c.createOscillator()
    this.raider.type = 'triangle'
    this.raider.connect(this.proximity)
    this.raider.start()
    void c.resume()
  }

  private gain(volume: number) {
    const gain = this.context!.createGain()
    gain.gain.value = volume
    gain.connect(this.master)
    return gain
  }

  update(s: State, paused: boolean) {
    if (!this.context) return
    const now = this.context.currentTime
    this.master.gain.setTargetAtTime(this.muted || paused ? 0 : .64, now, .025)
    const power = s.throttle * .72 + (s.boosting ? 1 : 0) + (s.phase === 'launch' ? s.launch : 0)
    this.wash.gain.setTargetAtTime(.045 + power * .25, now, .15)
    this.turbines.forEach((motor, i) => {
      motor.frequency.setTargetAtTime([43, 86.7, 229][i] * (1 + power), now, .17)
    })
    let range = 260
    for (const r of s.raiders) range = Math.min(range, s.pos.distanceTo(r.pos))
    this.raider.frequency.setTargetAtTime(340 - range * .78 + 12 * Math.sin(21 * s.time), now, .06)
    this.proximity.gain.setTargetAtTime(.094 * (1 - range / 260), now, .1)
  }

  // A null waveform selects a resonant noise sweep.
  private sweep(type: OscillatorType | null, start: number, end: number, duration: number, volume: number, delay = 0) {
    const c = this.context!
    const t = c.currentTime + delay
    const gain = this.gain(0)
    let source: AudioBufferSourceNode | OscillatorNode
    let freq: AudioParam
    if (type) {
      source = c.createOscillator()
      source.type = type
      freq = source.frequency
      source.connect(gain)
    } else {
      source = c.createBufferSource()
      source.buffer = this.noise
      source.loop = true
      const low = c.createBiquadFilter()
      freq = low.frequency
      source.connect(low).connect(gain)
    }
    freq.setValueAtTime(start, t)
    freq.exponentialRampToValueAtTime(end, t + duration)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume, t + .012)
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration)
    source.start(t)
    source.stop(t + duration)
    source.onended = () => gain.disconnect()
  }

  deck(event:'step'|'door'|'mute'){
    if(!this.context)return
    const t=this.context.currentTime
    this.master.gain.setTargetAtTime(this.muted?0:.29,t,.05)
    this.proximity.gain.setTargetAtTime(0,t,.05)
    this.wash.gain.setTargetAtTime(.036,t,.1)
    this.turbines.forEach((motor,i)=>motor.frequency.setTargetAtTime([39,78.4,145][i],t,.1))
    if(event==='step'){
      this.sweep(null,1130,120,.22,.13)
      this.sweep('sine',98,53,.16,.06)
    }else if(event==='door')this.sweep(null,2100,250,.69,.16)
  }

  clamps() {
    if (!this.context) return
    for (const d of [0, .39]) {
      this.sweep(null, 5400, 190, .7, .3, d)
      this.sweep('triangle', 150, 45, .19, .33, d + .21)
    }
  }

  play(event: Parameters<Effect>[0], range: number) {
    if (!this.context || this.muted) return
    const v = 1 / (1 + range * .005)
    switch (event) {
      case 'catapult':
        this.sweep(null, 560, 5300, 3.6, .96)
        this.sweep('sine', 136, 29, 2.3, .57)
        this.sweep('triangle', 208, 1400, 2.7, .073)
        break
      case 'fire':
        this.sweep('triangle', 1680, 82, .28, .28)
        this.sweep('sine', 2110, 120, .32, .21, .026)
        this.sweep(null, 4100, 250, .11, .28)
        break
      case 'enemy':
        this.sweep('sawtooth', 695, 96, .43, .2 * v)
        break
      case 'hit':
        this.sweep('triangle', 95, 1270, .33, .43)
        this.sweep(null, 6500, 340, .56, .75)
        break
      case 'impact':
        this.sweep(null, 3500, 160, .36, .64 * v)
        break
      case 'explode':
        this.sweep('sine', 185, 24, 1.1, v)
        this.sweep(null, 4500, 73, 2.6, 2.2 * v)
        this.sweep(null, 1200, 66, 1.9, 1.6 * v, .17)
        break
    }
  }
}
