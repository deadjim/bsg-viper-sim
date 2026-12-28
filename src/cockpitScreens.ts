import * as T from 'three'
import type { State } from './shared'

type Ctx = CanvasRenderingContext2D
export type Painter = (c: Ctx, s: State) => void
const amber = '#ffad47',
  white = '#d5d6c9',
  red = '#ff4320'
const rotation = new T.Euler()

// Paint each instrument at twice the nominal screen resolution. A static face
// only uploads once, even when it moves with its lever or flight stick.
export function screen(
  group: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  draw: Painter,
  dynamic = true
) {
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(2, 2)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true })
  mat.color.setScalar(1.36)
  const panel = new T.Mesh(new T.PlaneGeometry(w, h), mat)
  if (dynamic) panel.userData.display = canvas
  panel.position.set(x, y, z)
  group.add(panel)
  let updated = false
  return (s: State) => {
    if (!dynamic && updated) return
    c.clearRect(0, 0, w, h)
    c.save()
    draw(c, s)
    c.restore()
    tex.needsUpdate = updated = true
  }
}

function line(c: Ctx, color: string, width: number, ...pts: number[]) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.stroke()
}
export function label(c: Ctx, txt: string, x: number, y: number, size = 10, color = white) {
  c.textAlign = 'center'
  c.font = 'bold ' + size + 'px monospace'
  c.fillStyle = color
  c.fillText(txt, x, y)
}

function digits(c: Ctx, n: number, x: number, y: number, w: number) {
  c.save()
  c.translate(x, y)
  c.scale(w / 10, w / 10)
  for (const numeral of Math.round(n).toString().padStart(3, '0')) {
    const mask = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111][Number(numeral)]
    c.shadowColor = '#ff5b00'
    c.shadowBlur = 8
    const end = [
      [0, 0, 8, 0],
      [9, 1, 9, 8],
      [9, 10, 9, 17],
      [8, 18, 0, 18],
      [-1, 17, -1, 10],
      [-1, 8, -1, 1],
      [0, 9, 8, 9],
    ]
    end.forEach((p, i) => line(c, mask & (1 << i) ? '#ffc062' : '#32190d', 1.9, ...p))
    c.translate(15, 0)
  }
  c.restore()
}

// Darkened edge of the ball and a curved reflection on the cover glass.
function glass(c: Ctx) {
  c.save()
  c.beginPath()
  c.arc(0, 0, 62, 0, 2 * Math.PI)
  c.clip()
  const shade = c.createRadialGradient(6, -10, 7, 0, 0, 62)
  shade.addColorStop(0, '#d8ebff0e')
  shade.addColorStop(0.5, '#00001115')
  shade.addColorStop(0.87, '#02051258')
  shade.addColorStop(1, '#000000db')
  c.fillStyle = shade
  c.fillRect(-62, -62, 124, 124)
  const reflection = c.createRadialGradient(-36, -23, 2, -34, -15, 52)
  reflection.addColorStop(0, '#d4e6ff2a')
  reflection.addColorStop(1, '#d4e6ff00')
  c.fillStyle = reflection
  c.beginPath()
  c.ellipse(-21, -22, 53, 29, -0.63, 0, 2 * Math.PI)
  c.fill()
  c.restore()
}

export function hsi(c: Ctx, s: State) {
  rotation.setFromQuaternion(s.rot, 'YXZ')
  const a = -rotation.y
  c.fillStyle = '#0c0c0c'
  c.fillRect(0, 0, 154, 154)
  digits(c, Math.round(360 + (a * 180) / Math.PI) % 360, 11, 4, 9)
  digits(c, s.speed, 109, 4, 9)
  label(c, 'HDG', 30, 30, 8, amber)
  label(c, 'VEL', 128, 30, 8, amber)
  c.translate(77, 89)
  c.save()
  c.rotate(-a)
  for (let i = 0; i < 72; i++) {
    line(c, white, i % 6 ? 1 : 2, 0, -61, 0, i % 2 ? -57 : -54)
    if (i % 6 === 0) label(c, String(['N', 3, 6, 'E', 12, 15, 'S', 21, 24, 'W', 30, 33][i / 6]), 0, -42, 12)
    c.rotate(Math.PI / 36)
  }
  c.restore()
  c.save()
  if (s.lead) {
    const t = s.lead.clone().sub(s.pos).applyQuaternion(s.rot.clone().invert())
    c.rotate(Math.atan2(t.x, -t.z))
  }
  line(c, '#98cd32', 2, 0, 57, 0, -56, -4, -48, 4, -48, 0, -56)
  line(c, '#98cd32', 2, -5, 55, -5, 40, 5, 40, 5, 55)
  line(c, '#de341f', 2, -4, 24, 4, 24, 0, 18, -4, 24)
  line(c, '#de341f', 1.5, -4, -23, 4, -23, 4, -15, -4, -15, -4, -23)
  for (let i = -2; i < 3; i++) line(c, white, 2, i * 12, -2, i * 12, 2)
  c.restore()
  glass(c)
  line(c, '#b92716', 2, 65, 0, 74, -4, 74, 4, 65, 0)
  line(c, '#92c527', 1.5, -65, 12, -70, 8, -70, 16, -65, 12)
  line(c, amber, 2, 0, -21, 0, 16, -8, 17, 8, 17)
  line(c, amber, 2, -20, 1, 0, -5, 20, 1)
  line(c, red, 3, -3, -63, 0, -59, 3, -63)
  line(c, '#808280', 1, 60, 20, 70, 20, 70, -20, 60, -20)
}

export function director(c: Ctx, s: State) {
  rotation.setFromQuaternion(s.rot, 'YXZ')
  c.fillStyle = '#0b0c10'
  c.fillRect(0, 0, 154, 154)
  c.translate(77, 73)
  c.save()
  c.beginPath()
  c.arc(0, 0, 61, 0, Math.PI * 2)
  c.clip()
  c.rotate(rotation.z)
  c.translate(0, rotation.x * 84)
  c.fillStyle = '#16345a'
  c.fillRect(-70, -240, 140, 240)
  line(c, white, 1, -65, 0, 65, 0)
  for (let i = -9; i <= 9; i++)
    if (i) {
      const w = i % 2 === 0 ? 20 : 9
      line(c, white, 1, -w, 14 * i, w, 14 * i)
      if (i % 2 === 0) label(c, String(Math.abs(i) * 10), -w - 10, i * 14 + 3, 8)
    }
  c.restore()
  glass(c)
  for (let i = -6; i <= 6; i++) {
    c.save()
    c.rotate((i * Math.PI) / 12)
    line(c, white, i % 2 ? 1 : 2, 0, -70, 0, i % 2 ? -66 : -63)
    c.restore()
  }
  line(c, white, 3, -3, -71, 0, -67, 3, -71)
  line(c, amber, 3, -53, 0, -9, 0, 0, 6, 9, 0, 53, 0)
  line(c, '#c54224', 2, -33, -5, 33, -5)
  line(c, '#9bcd65', 1, 3, -26, 3, 32)
  for (const sign of [-1, 1]) line(c, white, 3, sign * 72, -3, sign * 63, 0, sign * 72, 3)
  line(c, red, 4, 69, 9, 69, 31)
  line(c, red, 3, -39, 53, -26, 58)
  c.beginPath()
  c.roundRect(-27, 62, 54, 16, 6)
  c.fillStyle = '#010101'
  c.fill()
  c.strokeStyle = '#404044'
  c.lineWidth = 1
  c.stroke()
  line(c, '#aa9e8b', 3, -22, 68, -11, 69, 11, 69, 22, 68)
  for (let i = -3; i < 4; i++) line(c, '#77746c', 1, i * 7, 70, i * 7, 74)
  line(c, white, 2, 0, 65, 0, 74)
}

export function scope(c: Ctx, s: State) {
  const phosphor = '#87bfff'
  const glow = c.createRadialGradient(119, 69, 0, 119, 77, 154)
  glow.addColorStop(0, '#103865')
  glow.addColorStop(0.7, '#062443')
  glow.addColorStop(1, '#01081b')
  c.beginPath()
  c.roundRect(0, 0, 248, 142, 16)
  c.clip()
  c.fillStyle = glow
  c.fillRect(0, 0, 248, 142)
  for (let i = 0; i < 15; i++) line(c, '#5390df55', 0.6, i * 18 + 7, 0, i * 18 + 7, 142)
  for (let i = 0; i < 8; i++) line(c, '#5390df55', 0.6, 0, i * 18 + 8, 248, i * 18 + 8)
  const t = s.target
  c.shadowBlur = 5
  c.shadowColor = '#118aff'
  if (s.landing) {
    const { drift, range, altitude } = s.landing
    const ink = '#badfff'
    label(c, s.bay ? 'BAY TRACK' : 'LZ TRACK', 61, 23, s.bay ? 19 : 17, phosphor)
    label(c, 'ALT ' + altitude.toFixed(1), 61, 55, 18, ink)
    label(c, 'RNG ' + Math.hypot(drift, range).toFixed(1), 61, 82, 18, ink)
    label(c, s.bay ? (altitude === 0 ? 'GEAR LOCK' : s.bay.auto ? 'AUTO-LAND' : 'MANUAL') : altitude > 0 ? 'APPROACH' : 'GEAR LOCK', 61, 115, 16, phosphor)
    for (const r of [14, 32, 54]) {
      c.beginPath()
      c.arc(178, 70, r, 0, Math.PI * 2)
      c.strokeStyle = phosphor
      c.stroke()
    }
    const x = 178 - (s.bay ? T.MathUtils.clamp(drift * 4.9, -49, 49) : drift * 6),
      y = 70 - Math.min(49, range * (s.bay ? 0.16 : 2))
    line(c, white, 3, x - 9, y, x + 9, y)
    line(c, white, 3, x, y - 9, x, y + 9)
    return
  }
  label(c, 'CYLON RAIDER', 53, 22, 11, phosphor)
  label(c, t ? 'TRACK   ' + String(t.id + 1).padStart(2, '0') : 'STANDBY', 48, 45, 10, phosphor)
  label(
    c,
    'RNG  ' + (t ? String(Math.round(t.pos.distanceTo(s.pos))).padStart(4, '0') : '----'),
    48,
    60,
    10,
    phosphor
  )
  label(c, 'SCT     ' + String(s.raiders.length).padStart(2, '0'), 48, 75, 10, phosphor)
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(165, 47)
    c.scale(sign, 1)
    const path = (...p: number[]) => line(c, phosphor, 1, ...p)
    path(
      0,
      -36,
      13,
      -36,
      13,
      -30,
      26,
      -30,
      43,
      -24,
      54,
      -15,
      59,
      -4,
      59,
      9,
      49,
      21,
      39,
      27,
      28,
      29,
      15,
      29,
      15,
      35,
      0,
      35
    )
    path(0, -24, 8, -24, 13, -12, 13, -5, 0, -5)
    path(0, -30, 11, -30, 18, -8, 18, 12, 12, 27, 12, 33)
    path(0, 4, 8, 4, 10, 24, 0, 24)
    path(25, -29, 25, 28, 32, 28, 32, -27, 25, -29, 25, -36)
    path(40, -24, 40, 24, 37, 26, 37, -25)
    for (let i = -20; i < 25; i += 7) path(26, i, 31, i, 31, i + 3, 26, i + 3)
    for (let i = 0; i < 3; i++) path(0, 7 + i * 5, 8, 7 + i * 5)
    path(0, 45, 11, 45, 17, 51, 43, 57, 57, 65, 63, 71, 14, 71, 14, 75, 0, 75)
    path(0, 52, 9, 52, 14, 63, 0, 63)
    path(15, 53, 24, 58, 27, 70, 34, 70, 28, 56)
    path(39, 57, 45, 70, 52, 70, 45, 60)
    // Bridge mullions, longitudinal gun bays and paired rear drives.
    c.shadowBlur = 0
    const fine = (...p: number[]) => line(c, '#71b7ff', 0.78, ...p)
    for (let i = 0; i < 4; i++) fine(0, -20 + 4 * i, 8 + i, -20 + 4 * i)
    fine(3, -24, 5, -5, 9, -5, 7, -24)
    fine(0, -1, 13, -1, 13, 4, 18, 7)
    fine(19, -28, 22, -28, 22, 23, 16, 23, 19, 10, 19, -28, 16, -28, 16, -19)
    fine(2, 25, 2, 32, 8, 32, 8, 25, 2, 25)
    fine(46, -7, 53, -1, 46, 7, 46, -7)
    fine(10, 8, 14, 8, 14, 16, 10, 16)
    fine(0, 56, 10, 56, 10, 59, 0, 59)
    fine(4, 52, 5, 63, 10, 64, 10, 70, 3, 70, 3, 64)
    fine(17, 61, 22, 61, 22, 66, 17, 66, 17, 61)
    fine(35, 65, 41, 65)
    fine(46, 62, 53, 62)
    c.restore()
  }
  c.shadowBlur = 0
  c.fillStyle = '#00071d45'
  for (let y = 0; y < 142; y += 3) c.fillRect(0, y, 248, 0.9)
  c.fillStyle = '#b7dfff13'
  c.fillRect(0, ((s.time * 42) % 153) - 11, 248, 10)
}

export function spectrum(c: Ctx, s: State) {
  c.fillStyle = '#0e0b09'
  c.fillRect(0, 0, 200, 85)
  const pos = 11.5 + Math.sin(s.time * 5) * 11.5
  for (let i = 0; i < 24; i++) {
    const d = Math.abs(pos - i)
    c.shadowColor = red
    c.shadowBlur = d < 4 ? 12 : 0
    c.fillStyle = d < 1.2 ? '#ffab39' : d < 4 ? red : d < 6 ? '#97210a' : '#42150d'
    c.fillRect(5 + i * 8, 5, 6, 13)
    c.shadowBlur = 0
    const a = 2 + 6 * Math.sin(i * 0.34 + s.time * 2) ** 2 + 2 * Math.cos(s.time * 7 + i) ** 2
    for (let j = 0; j < 9; j++) {
      c.fillStyle = j < a ? (j < 6 ? amber : red) : '#352216'
      c.fillRect(6 + i * 8, 77 - j * 5, 5, 3)
    }
  }
}

export function status(c: Ctx, s: State) {
  c.fillStyle = '#130f0c'
  c.fillRect(0, 0, 200, 85)
  ;[s.shield, s.hull, s.throttle, s.boost].forEach((v, i) => {
    const x = (i % 2) * 100,
      y = i > 1 ? 42 : 0
    label(c, ['SHLD', 'HULL', 'THR', 'BST'][i], x + 22, y + 25, 12, v < 0.3 && i < 2 ? red : white)
    digits(c, 100 * v, x + 47, y + 11, 10)
  })
}
