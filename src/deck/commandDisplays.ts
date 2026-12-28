import * as T from 'three'
import type { Room } from './kit'
import { rng } from '../models'
import type { Planet } from '../ground/brief'

type Draw = CanvasRenderingContext2D
export function print(width: number, height: number, paint: (c: Draw) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = width
  sheet.height = height
  const c = sheet.getContext('2d')!
  paint(c)
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function face(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  m: T.Material,
  tilt = 0,
) {
  const screen = new T.Mesh(new T.PlaneGeometry(w, h), m)
  screen.position.set(x, y, z)
  screen.rotation.x = tilt
  g.add(screen)
  return screen
}

export function insignia() {
  const map = print(512, 896, (c) => {
    c.fillStyle = '#25233e'
    c.fillRect(0, 0, 512, 896)
    c.strokeStyle = c.fillStyle = '#dec47a'
    c.lineWidth = 8
    for (const a of [18, 33]) c.strokeRect(a, a, 512 - a * 2, 896 - a * 2)
    c.font = 'bold 46px Orbitron, sans-serif'
    c.textAlign = 'center'
    c.fillText('GALACTICA', 256, 665, 396)
    c.fillRect(96, 705, 320, 3)
    c.font = 'bold 28px monospace'
    c.fillText('X  I  I', 256, 775)
    c.translate(256, 339)
    c.beginPath()
    c.arc(0, 0, 202, 0, Math.PI * 2)
    c.stroke()
    for (const direction of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        for (let j = 0; j <= i; j++) {
          const x = (j - i / 2) * 61,
            y = (-156 + 53 * i) * direction
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x - 30, y + 52 * direction)
          c.lineTo(x + 30, y + 52 * direction)
          c.fill()
        }
    }
  })
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.002 })
}

function scope(c: Draw, time: number, seed: number) {
  const random = rng(seed)
  c.strokeStyle = '#66c8cb'
  c.lineWidth = 1.3
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.arc(0, 0, 23 + i * 43, 0, Math.PI * 2)
    c.stroke()
  }
  for (let i = 0; i < 120; i++) {
    c.rotate(Math.PI / 60)
    c.fillStyle = '#a0e8cc'
    c.fillRect(-1, 196, 2, i % 5 === 0 ? 14 : 5)
    if (i % 10 === 0) c.fillRect(-0.5, 4, 1, 190)
  }
  for (let i = 0; i < 20; i++) {
    const x = (random() - 0.5) * 250,
      y = (random() - 0.5) * 230
    c.fillStyle = i % 3 === 0 ? '#fff68b' : '#ff984a'
    c.fillRect(x, y, 7, 3)
    c.fillRect(x + 2, y - 2, 3, 7)
    if (i % 4 === 0) c.fillText('V' + (i + 1), x + 11, y + 3)
  }
  c.rotate(time * 1.3 + seed)
  for (let i = 0; i < 45; i++) {
    c.rotate(0.012)
    c.fillStyle = 'rgba(122,246,213,' + i / 240 + ')'
    c.fillRect(-1, 0, 3, 196)
  }
  c.fillStyle = '#ddfff2'
  c.fillRect(-1, 0, 3, 197)
}

function phosphor(c: Draw, w: number, h: number) {
  const gl = c.createRadialGradient(w / 2, h / 2, h * 0.13, w / 2, h / 2, w * 0.54)
  gl.addColorStop(0, '#30606138')
  gl.addColorStop(1, '#00080a66')
  c.fillStyle = gl
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#05051136'
  for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1)
}

export function crt(r: Room, seed: number) {
  let frame = -1
  const draw = (c: Draw, t = 0) => {
    c.fillStyle = '#08171e'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#badba3'
    c.font = 'bold 20px monospace'
    if (seed === 3) {
      c.fillStyle = '#211c15'
      c.fillRect(0, 0, 512, 512)
      c.fillStyle = '#ffb15f'
      c.font = 'bold 23px monospace'
      for (let j = 0; j < 10; j++) {
        c.fillText('0' + j + '  ' + (124 + j * 73), 43, 103 + j * 34)
        const n = 9 + Math.round(6 * Math.cos(j * 3.74 + t * 0.83))
        for (let x = 0; x < n; x++) c.fillRect(188 + x * 17, 84 + 34 * j, 12, 21)
      }
    } else if (seed !== 1) {
      c.save()
      c.translate(256, 256)
      scope(c, t, seed)
      c.restore()
    } else {
      c.fillStyle = '#87d8ed'
      c.fillText('FLEET    /    COMSCAN', 23, 92)
      for (let j = 0; j < 4; j++) {
        const y = 174 + j * 74
        for (let i = 0; i < 416; i += 2)
          c.fillRect(i + 38, y + Math.sin(i * 0.051 + t + j) * Math.cos(i * 0.023) * 22, 2, 4)
        c.fillText('0' + (j + 1), 3, y)
      }
    }
    c.fillStyle = '#ffd880'
    c.fillText(seed === 1 ? 'CHANNEL  17' : 'RANGE   6000', 21, 33)
    c.fillText('BDR   /  07', 355, 33)
    c.fillText('MARK   ' + ((Math.round(t * 6) % 600) + 141), 19, 490)
    c.fillText('GALACTICA', 370, 490)
    phosphor(c, 512, 512)
    if (seed !== 0) {
      const glass = c.createRadialGradient(188, -14, 6, 212, -25, 380)
      glass.addColorStop(0, '#c7e3eb4a')
      glass.addColorStop(0.55, '#9fbbce14')
      glass.addColorStop(1, '#25374304')
      c.fillStyle = glass
      c.fillRect(0, 0, 512, 512)
      c.beginPath()
      c.moveTo(31, 93)
      c.quadraticCurveTo(102, 34, 292, 52)
      c.lineTo(233, 78)
      c.quadraticCurveTo(97, 66, 30, 127)
      c.fillStyle = '#f1f9ff21'
      c.fill()
    }
  }
  const map = print(512, 512, draw)
  r.tick.push((t) => {
    if (frame === Math.floor(t * 8)) return
    frame = Math.floor(t * 8)
    draw(map.image.getContext('2d'), t)
    map.needsUpdate = true
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(seed === 0 ? 2.2 : 1.5) })
}

export function briefing(r: Room) {
  const names: Planet[] = ['caprica', 'kobol', 'carillon']
  let last = ''
  const draw = (c: Draw) => {
    const random = rng(1916)
    c.fillStyle = '#07181a'
    c.fillRect(0, 0, 1536, 640)
    c.fillStyle = '#1e393a'
    for (let x = 0; x < 1536; x += 64) c.fillRect(x, 0, 1, 640)
    for (let y = 0; y < 640; y += 64) c.fillRect(0, y, 1536, 1)
    for (let i = 0; i < 820; i++) {
      c.fillStyle = i % 4 === 0 ? '#78aba6' : '#385760'
      c.fillRect(random() * 1536, random() * 640, 2, 2)
    }
    c.save()
    c.translate(308, 311)
    c.scale(1.24, 1.24)
    c.font = '16px monospace'
    scope(c, 2.7, 19)
    c.restore()
    c.fillStyle = '#efd18e'
    c.shadowBlur = 7
    c.shadowColor = '#83eaab86'
    c.font = 'bold 44px monospace'
    c.fillText('BLUE SQUADRON   /   SORTIE BOARD', 620, 96)
    c.fillRect(620, 124, 850, 3)
    names.forEach((p, i) => {
      const y = 238 + i * 110
      c.fillStyle = p === r.target ? '#eec68d' : '#96dcac'
      c.font = 'bold 52px monospace'
      c.fillText((p === r.target ? '► ' : '  ') + p.toUpperCase(), 625, y)
      c.font = 'bold 38px monospace'
      c.fillText(r.completed.has(p) ? 'CLEARED' : 'ON STANDBY', 1198, y)
      c.fillStyle = '#52887a'
      c.fillRect(622, y + 32, 840, 1)
    })
    c.fillStyle = '#f9c97e'
    c.font = 'bold 32px monospace'
    c.fillText('NAV LOCK  /  ' + r.target.toUpperCase(), 630, 568)
    c.shadowBlur = 0
    phosphor(c, 1536, 640)
  }
  const map = print(1536, 640, draw)
  r.tick.push(() => {
    if (last === r.target + r.completed.size) return
    last = r.target + r.completed.size
    draw(map.image.getContext('2d'))
    map.needsUpdate = true
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(1.39) })
}

// Photographed instruments on the original consoles sit behind an engraved
// bezel. Each strip has a different mix of analog scales and tungsten lamps.
export function servicePanel(seed: number) {
  const map = print(512, 256, (c) => {
    const rand = rng(seed * 331)
    c.fillStyle = '#24292c'
    c.fillRect(0, 0, 512, 256)
    c.font = 'bold 15px monospace'
    c.fillStyle = '#d9d2bd'
    c.fillText(['TUBE  /  TRACKING', 'SHIELD  CONTROL', 'SCANNER  CONTROL', 'SIGNAL  MONITOR'][seed], 16, 24)
    c.fillRect(16, 34, 482, 2)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = '#111518'
      c.fillRect(15 + j * 100, 53, 94, 94)
      c.fillStyle = rand() > 0.3 ? '#facd8e' : '#b8dbeb'
      c.fillRect(21 + j * 100, 59, 81, 71)
      c.save()
      c.translate(61 + j * 100, 123)
      for (let i = -6; i <= 6; i++) {
        c.save()
        c.rotate(0.094 * i)
        c.fillStyle = i > 4 ? '#9c2823' : '#383230'
        c.fillRect(-1, -58, 2, i % 3 === 0 ? 14 : 6)
        c.restore()
      }
      c.rotate(rand() - 0.5)
      c.fillRect(-1, -48, 2, 48)
      c.restore()
    }
    for (let k = 0; k < 4; k++) {
      c.fillStyle = '#0e1517'
      c.fillRect(324 + k * 43, 53, 34, 170)
      for (let i = 0; i < 13; i++) {
        c.fillStyle = i > 9 ? '#8e200a' : rand() > 0.76 ? '#ffb04a' : '#65543c'
        c.fillRect(332 + k * 43, 57 + i * 13, 18, 9)
      }
    }
    for (let j = 0; j < 10; j++) {
      const x = 16 + j * 30
      c.fillStyle = '#141315'
      c.fillRect(x, 166, 24, 45)
      c.fillStyle = rand() > 0.4 ? '#676767' : '#bcb9a7'
      c.fillRect(x + 3, rand() > 0.4 ? 169 : 180, 18, 24)
      c.fillStyle = '#afa998'
      c.fillText('0' + j, x + 2, 232)
    }
  })
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.0019,
    emissiveMap: map,
    emissive: 0x999595,
    roughness: 0.56,
  })
}
