import { Vector3, type PerspectiveCamera } from 'three'
import type { State } from './shared'
import type { Input } from './input'
import { inFiringCone } from './combat'

const v = new Vector3()
const amber = '#ffbe63'
const phosphor = '#a2ffc4'
const tau = Math.PI * 2

export class Hud {
  private canvas = document.querySelector<HTMLCanvasElement>('#hud')!
  private c = this.canvas.getContext('2d', { willReadFrequently: true })!
  private kills = 0
  private confirmUntil = 0

  resize() {
    const dpr = Math.min(2, devicePixelRatio)
    this.canvas.width = innerWidth * dpr
    this.canvas.height = innerHeight * dpr
    this.c.scale(dpr, dpr)
  }

  draw(s: State, camera: PerspectiveCamera, input: Input, chase: boolean, low = false) {
    const c = this.c,
      w = innerWidth,
      h = innerHeight
    c.clearRect(0, 0, w, h)
    if (s.phase !== 'flight') {
      this.confirmUntil = 0
      this.kills = s.kills
      return
    }
    if (s.kills > this.kills) this.confirmUntil = s.time + 0.8
    this.kills = s.kills
    const cx = w / 2,
      cy = h / 2
    const stroke = (color: string, width = 1.7) => {
      // A thin keyline keeps the sight clear against an explosion or bright armor.
      c.strokeStyle = '#030409ac'
      c.lineWidth = width + 2
      c.stroke()
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    }
    const label = (value: string, x: number, y: number, color: string) => {
      c.lineWidth = 3
      c.strokeStyle = '#060810db'
      c.strokeText(value, x, y)
      c.fillStyle = color
      c.fillText(value, x, y)
    }
    const line = (x: number, y: number, X: number, Y: number) => {
      c.moveTo(x, y)
      c.lineTo(X, Y)
    }
    c.font = '500 13px "IBM Plex Mono", monospace'
    c.textAlign = 'center'
    c.lineJoin = 'round'
    const upper = 0.12 * h,
      lower = h * (chase ? 0.89 : 0.64)
    const locked = inFiringCone(s)
    const targetColor = locked ? phosphor : amber
    const focal = cy * camera.projectionMatrix.elements[5]
    // At low internal resolution, draw the same world-space trails directly
    // at display resolution so thin, converging beam pairs remain distinct.
    if (low) {
      c.save()
      c.lineCap = 'round'
      const tail = new Vector3()
      for (const b of s.bolts) {
        const length = b.hostile ? 12 : Math.min(27, b.pos.distanceTo(s.pos))
        tail.copy(b.vel).normalize().multiplyScalar(-length).add(b.pos).applyMatrix4(camera.matrixWorldInverse)
        v.copy(b.pos).applyMatrix4(camera.matrixWorldInverse)
        if (v.z >= -1 || tail.z >= -1) continue
        const width = Math.max(1.5, Math.min(8, (0.27 * focal) / -v.z))
        c.shadowColor = c.strokeStyle = b.hostile ? '#248cff' : '#ff3610'
        c.beginPath()
        c.moveTo(cx - (focal * tail.x) / tail.z, cy + (focal * tail.y) / tail.z)
        c.lineTo(cx - (focal * v.x) / v.z, cy + (focal * v.y) / v.z)
        c.lineWidth = width * 2.2
        c.shadowBlur = width * 3
        c.stroke()
        c.strokeStyle = b.hostile ? '#c5faff' : '#ffe5a3'
        c.lineWidth = width
        c.stroke()
      }
      c.restore()
    }
    // Project contacts in camera space, preserving their turn direction behind
    // the pilot even when an offset chase camera is selected.
    for (const r of s.raiders) {
      const tracked = r === s.target
      const range = s.pos.distanceTo(r.pos)
      v.copy(r.pos).applyMatrix4(camera.matrixWorldInverse)
      const depth = Math.max(0.01, -v.z)
      const x = cx + (v.x * focal) / depth,
        y = cy - (v.y * focal) / depth
      if (x < 32 || x > w - 32 || y < upper || y > lower || v.z >= 0) {
        if (!tracked) continue
        const theta = Math.atan2(-v.y, v.x)
        c.save()
        c.translate(
          cx + w * 0.36 * Math.cos(theta),
          (upper + lower) / 2 + (lower - upper) * 0.42 * Math.sin(theta)
        )
        c.rotate(theta)
        c.beginPath()
        for (const k of [-9, 0]) {
          c.moveTo(k - 7, -7)
          c.lineTo(k + 1, 0)
          c.lineTo(k - 7, 7)
        }
        stroke(amber, 2.4)
        c.restore()
        continue
      }
      const radius = Math.max(18, Math.min(w * 0.18, (focal * 11) / depth + 6))
      const dy = radius * 0.54
      c.beginPath()
      if (tracked) {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const X = x + radius * a,
              Y = y + dy * b
            c.moveTo(X - a * 11, Y)
            c.lineTo(X, Y)
            c.lineTo(X, Y - b * 8)
          }
        stroke(targetColor, 2)
        const tag = (locked ? 'LOCK  ' : 'RAIDER  ') + Math.round(range) + ' M'
        const baseline = y - dy >= upper + 24 ? y - dy - 9 : y + dy + 19
        label(tag, Math.max(58, Math.min(w - 58, x)), baseline, targetColor)
        if (s.lead) {
          v.copy(s.lead).project(camera)
          const lx = (1 + v.x) * cx,
            ly = (1 - v.y) * cy
          if (v.z <= 1 && ly < lower && ly > upper) {
            c.save()
            c.translate(lx, ly)
            c.rotate(Math.PI / 4)
            c.beginPath()
            c.rect(-5.5, -5.5, 11, 11)
            stroke(phosphor, 2)
            c.restore()
          }
        }
      } else {
        const top = y - dy - 4
        c.moveTo(x - 7, top - 5)
        c.lineTo(x, top)
        c.lineTo(x + 7, top - 5)
        stroke('#ffac65', 2.2)
      }
    }

    // Project the bore axis for the offset chase view.
    v.set(0, 0, -280).applyQuaternion(s.rot).add(s.pos).project(camera)
    const X = (1 + v.x) * cx,
      Y = (1 - v.y) * cy
    c.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4
      const r = locked ? 15 : 19
      c.moveTo(X + Math.cos(a + 0.26) * r, Y + Math.sin(a + 0.26) * r)
      c.arc(X, Y, r, a + 0.26, a + 1.31)
      line(
        X + Math.cos(a) * (r - 4),
        Y + Math.sin(a) * (r - 4),
        X + Math.cos(a) * (r + 8),
        Y + Math.sin(a) * (r + 8)
      )
    }
    stroke(phosphor, 1.4)
    c.fillStyle = phosphor
    c.fillRect(X - 1.5, Y - 1.5, 3, 3)
    if (this.confirmUntil > s.time) {
      const age = this.confirmUntil - s.time
      c.globalAlpha = Math.min(1, age * 4)
      label('KILL  ' + String(s.kills).padStart(2, '0'), X, Y + 46, amber)
      c.globalAlpha = 1
    }
    if (input.mode === 'mouse') {
      const x = cx * (1 + input.stick.x),
        y = cy * (1 + input.stick.y)
      c.beginPath()
      line(X, Y, x, y)
      c.moveTo(x + 6, y)
      c.arc(x, y, 6, 0, tau)
      stroke('#fff8', 1)
    }
    if (s.boosting) label('TURBO  ' + Math.ceil(s.boost * 100) + '%', cx, upper + 20, phosphor)
    if (chase) {
      label(
        'THR ' +
          Math.round(s.throttle * 100) +
          '%   /   TURBO ' +
          Math.round(s.boost * 100) +
          '%   /   SHD ' +
          Math.round(s.shield * 100) +
          '%   /   HULL ' +
          Math.round(s.hull * 100) +
          '%',
        cx,
        h - 32,
        phosphor
      )
    }
  }
}
