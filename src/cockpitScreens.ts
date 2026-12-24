import * as T from 'three'
import type { State } from './shared'

type Ctx = CanvasRenderingContext2D
const gold = '#ffb33d', white = '#e9f5ec', green = '#7fffc5', sky = '#6ee9ff'

// Separate phosphor faces let the clock, scopes and mechanical needles update
// independently of the renderer's frame rate.
export function screen(group: T.Group, x: number, y: number, w: number, h: number,
    px: number, py: number, round: boolean, draw: (ctx: Ctx, s: State) => void, stamp?: (s: State) => number) {
  const canvas = document.createElement('canvas')
  canvas.width = px
  canvas.height = py
  const ctx = canvas.getContext('2d')!
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  const mat = new T.MeshBasicMaterial({ map: tex })
  mat.color.setScalar(1.42)
  const panel = new T.Mesh(round ? new T.CircleGeometry(.5, 64) : new T.PlaneGeometry(), mat)
  panel.position.set(x, y, 0)
  panel.scale.set(w, h, 1)
  group.add(panel)
  let lastStamp: number | undefined
  return (s: State) => {
    if (stamp) {
      const value = stamp(s)
      if (value === lastStamp) return
      lastStamp = value
    }
    ctx.save()
    draw(ctx, s)
    ctx.restore()
    tex.needsUpdate = true
  }
}

function line(c: Ctx, x: number, y: number, u: number, v: number, clr: string, w = 1) {
  c.lineWidth = w
  c.strokeStyle = clr
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}

function label(c: Ctx, txt: string, x: number, y: number, size: number, clr: string) {
  c.font = 'bold ' + size + 'px monospace'
  c.fillStyle = clr
  c.fillText(txt, x, y)
}

function scanlines(c: Ctx, w: number, h: number) {
  c.fillStyle = '#00070b32'
  for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1)
}

export function telemetry(left: boolean) {
  return (c: Ctx, s: State) => {
    const crt = c.createRadialGradient(158, 128, 45, 165, 116, 214)
    crt.addColorStop(0, left ? '#231604' : '#032120')
    crt.addColorStop(1, '#050907')
    c.fillStyle = crt
    c.fillRect(0, 0, 384, 248)
    const values = left ? [s.throttle, s.boost] : [s.shield, s.hull]
    const names = left ? ['THROTTLE', 'TURBO'] : ['SHIELD', 'HULL']
    for (let j = 0; j < 2; j++) {
      const value = values[j]
      const y = j * 113 + 17
      const shade = left ? j ? sky : gold : value < .3 ? '#ff4326' : j ? green : sky
      c.shadowBlur = 8
      c.shadowColor = shade
      c.textAlign = 'left'
      label(c, names[j], 16, y + 44, 34, shade)
      c.textAlign = 'right'
      label(c, Math.round(value * 100) + '%', 368, y + 44, 44, shade)
      for (let i = 0; i < 24; i++) {
        c.fillStyle = value > i / 24 ? shade : shade + '32'
        c.shadowBlur = value > i / 24 ? 7 : 0
        c.fillRect(17 + i * 14.7, y + 61, 11, 28)
      }
      c.shadowBlur = 0
      line(c, 17, y + 100, 367, y + 100, shade + '90', 2)
    }
    scanlines(c, 384, 248)
  }
}

export function dial(index: number) {
  return (c: Ctx, s: State) => {
    c.fillStyle = '#060f14'
    c.fillRect(0, 0, 256, 256)
    c.translate(128, 128)
    c.textAlign = 'center'
    const value = [s.speed / 250, .1 + s.throttle * .79, s.shield, s.hull][index]
    const tint = index >= 2 ? green : gold
    const angle = (i: number) => Math.PI * (i * 1.5 - 1.25)
    for (let i = 0; i <= 40; i++) {
      const major = i % 5 === 0
      c.save()
      c.rotate(angle(i / 40))
      line(c, 0, -121, 0, major ? -97 : -107, i >= 36 && index < 2 ? '#ff5620' : white, major ? 6 : 3)
      c.restore()
      if (major) {
        const a = angle(i / 40)
        label(c, String(i / 5), 79 * Math.sin(a), 9 - 79 * Math.cos(a), 23, white)
      }
    }
    c.shadowBlur = 5
    c.shadowColor = tint
    label(c, ['VEL', 'RPM', 'DEF', 'SYS'][index], 0, 52, 24, tint)
    c.rotate(angle(Math.max(.024, Math.min(1, value))))
    line(c, 0, 26, 0, -103, '#ff732e', 8)
    line(c, 0, 13, 0, -95, '#ffdcc4', 2)
    c.fillStyle = '#b1c1ca'
    c.beginPath()
    c.arc(0, 0, 16, 0, Math.PI * 2)
    c.fill()
  }
}

const delta = new T.Vector3(), inverse = new T.Quaternion()

export function radar(c: Ctx, s: State) {
  const tau = Math.PI * 2
  c.translate(192, 192)
  const face = c.createRadialGradient(-30, -60, 0, 0, 0, 195)
  face.addColorStop(0, '#063d30')
  face.addColorStop(.78, '#03291e')
  face.addColorStop(1, '#000805')
  c.fillStyle = face
  c.fillRect(-192, -192, 384, 384)
  for (const r of [39, 78, 117, 156, 185]) {
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.strokeStyle = r === 185 ? green : '#34cf86ba'
    c.lineWidth = r === 185 ? 3 : 2
    c.stroke()
  }
  for (let i = 0; i < 72; i++) {
    c.rotate(tau / 72)
    line(c, 0, -181, 0, i % 6 ? -174 : -163, green, i % 6 ? 2 : 4)
    if (!(i % 9)) line(c, 0, -156, 0, -9, '#61eca097', 2)
  }
  c.save()
  c.rotate(s.time * 1.2)
  const sweep = c.createConicGradient(-Math.PI / 2, 0, 0)
  sweep.addColorStop(.81, '#48ff8100')
  sweep.addColorStop(1, '#48ff819c')
  c.beginPath()
  c.arc(0, 0, 157, 0, tau)
  c.fillStyle = sweep
  c.fill()
  line(c, 0, 0, 0, -157, '#a3ffb6', 3)
  c.restore()
  c.shadowBlur = 8
  c.shadowColor = green
  c.textAlign = 'center'
  for (const [txt, x, y] of [['0', 0, -132], ['90', 133, 7], ['180', 0, 146], ['270', -131, 7]] as const)
    label(c, txt, x, y, 22, green)
  line(c, -11, 11, 0, -10, white, 5)
  line(c, 11, 11, 0, -10, white, 5)
  inverse.copy(s.rot).invert()
  for (const r of s.raiders) {
    if (r.hp <= 0) continue
    delta.subVectors(r.pos, s.pos).applyQuaternion(inverse)
    const dist = delta.length()
    const k = 149 / (dist + 350)
    const x = delta.x * k, base = delta.z * k, y = base - delta.y * k * .58
    line(c, x - 6, base, x + 6, base, gold, 2)
    line(c, x, base, x, y, gold, 3)
    c.shadowColor = '#ff6113'
    c.fillStyle = gold
    c.fillRect(x - 6, y - 6, 12, 12)
    if (s.target === r) {
      c.strokeStyle = white
      c.lineWidth = 2
      c.strokeRect(x - 13, y - 13, 26, 26)
    }
  }
  c.translate(-192, -192)
  c.shadowBlur = 0
  scanlines(c, 384, 384)
}
