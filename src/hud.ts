import { Vector3, type PerspectiveCamera } from 'three'
import type { State } from './shared'
import { viewHeight } from './mobileViewport'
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
  private headerBottom = 0

  resize() {
    const dpr = Math.min(2, devicePixelRatio)
    const width = Math.floor(innerWidth * dpr), height = Math.floor(viewHeight() * dpr)
    // A duplicate mobile resize can arrive between paint and compositing.
    // Resetting width or height clears the cached cockpit even if unchanged.
    if (this.canvas.width !== width) this.canvas.width = width
    if (this.canvas.height !== height) this.canvas.height = height
    this.c.setTransform(dpr,0,0,dpr,0,0)
    this.headerBottom = document.querySelector('header')!.getBoundingClientRect().bottom
  }

  draw(s: State, camera: PerspectiveCamera, input: { mode: string; stick: { x: number; y: number } }, chase: boolean, low = false) {
    const c = this.c,
      w = innerWidth,
      h = viewHeight()
    const touch = input.mode === 'touch'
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
    c.font = touch ? '500 10px "IBM Plex Mono", monospace' : '500 13px "IBM Plex Mono", monospace'
    c.textAlign = 'center'
    c.lineJoin = 'round'
    const upper = touch ? this.headerBottom + 8 : 0.12 * h,
      lower = h * (chase ? 0.89 : 0.64)
    // In landscape the lower corners belong to the pilot's hands. Keep the
    // bearing cue in open sky even when a tracked contact passes behind them.
    const thumbZones = touch && w > innerHeight
    const margin = thumbZones ? Math.min(w * 0.32, 260) : 32
    const cueWidth = thumbZones ? cx - margin : w * 0.36
    const locked = inFiringCone(s)
    const targetColor = locked ? phosphor : amber
    const focal = cy * camera.projectionMatrix.elements[5]
    // Project the bore axis for the offset chase view.
    v.set(0, 0, -280).applyQuaternion(s.rot).add(s.pos).project(camera)
    const boreX = (1 + v.x) * cx, boreY = (1 - v.y) * cy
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
      const inset = thumbZones && y > h - 200 ? margin : 32
      if (x < inset || x > w - inset || y < upper || y > lower || v.z >= 0) {
        if (!tracked) continue
        const theta = Math.atan2(-v.y, v.x)
        c.save()
        c.translate(
          cx + cueWidth * Math.cos(theta),
          (upper + lower) / 2 + (lower - upper) * 0.42 * Math.sin(theta)
        )
        c.rotate(theta)
        if (touch) c.scale(.8, .8)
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
      const radius = Math.max(touch ? 12 : 18, Math.min(w * 0.18, (focal * 11) / depth + (touch ? 4 : 6)))
      const dy = radius * 0.54
      c.beginPath()
      if (tracked) {
        // Leave room for the sight between the two lower corners when a
        // small target crosses the bore. Keep the brackets centered on it.
        const span = radius + (touch ? 9 : 0)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const X = x + span * a, Y = y + dy * b
            c.moveTo(X - a * (touch ? 5 : 11), Y)
            c.lineTo(X, Y)
            c.lineTo(X, Y - b * (touch ? 5 : 8))
          }
        stroke(targetColor, touch ? 1.4 : 2)
        const tag = (locked ? 'LOCK  ' : 'RAIDER  ') + Math.round(range) + ' M'
        const baseline = y - dy >= upper + 24 ? y - dy - (touch ? 6 : 9) : y + dy + 19
        label(tag, Math.max(58, Math.min(w - 58, x)), baseline, targetColor)
        if (s.lead) {
          v.copy(s.lead).project(camera)
          const lx = (1 + v.x) * cx,
            ly = (1 - v.y) * cy
          if (v.z <= 1 && ly < lower && ly > upper && (!touch || Math.hypot(lx - boreX, ly - boreY) > 15)) {
            c.save()
            c.translate(lx, ly)
            c.rotate(Math.PI / 4)
            if (touch) c.scale(.66, .66)
            c.beginPath()
            c.rect(-5.5, -5.5, 11, 11)
            stroke(phosphor, 2)
            c.restore()
          }
        }
      } else {
        const top = y - dy - 4
        const half = touch ? 5 : 7
        c.moveTo(x - half, top - (touch ? 3.5 : 5))
        c.lineTo(x, top)
        c.lineTo(x + half, top - (touch ? 3.5 : 5))
        stroke('#ffac65', touch ? 1.5 : 2.2)
      }
    }

    const X = boreX, Y = boreY
    c.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4
      const r = touch ? (locked ? 8 : 11) : locked ? 15 : 19
      const tick = touch ? 2 : 4
      c.moveTo(X + Math.cos(a + 0.26) * r, Y + Math.sin(a + 0.26) * r)
      c.arc(X, Y, r, a + 0.26, a + 1.31)
      line(
        X + Math.cos(a) * (r - tick),
        Y + Math.sin(a) * (r - tick),
        X + Math.cos(a) * (r + 2 * tick),
        Y + Math.sin(a) * (r + 2 * tick)
      )
    }
    stroke(phosphor, touch ? 1 : 1.4)
    c.fillStyle = phosphor
    c.fillRect(X - 1.5, Y - 1.5, 3, 3)
    if (this.confirmUntil > s.time) {
      const age = this.confirmUntil - s.time
      c.globalAlpha = Math.min(1, age * 4)
      // The cached cockpit is composited after this canvas. Keep the
      // confirmation above the sight, clear of the cowling at every FOV.
      const confirmationY = touch ? upper + 16 : chase ? Y + 46 : Y - 38
      label('KILL  ' + String(s.kills).padStart(2, '0'), X, confirmationY, amber)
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
    if (s.boosting && !touch) label('TURBO  ' + Math.ceil(s.boost * 100) + '%', cx, upper + 20, phosphor)
    if (chase && !touch) {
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
