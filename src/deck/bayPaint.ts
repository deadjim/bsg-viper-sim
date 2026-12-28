import * as T from 'three'
import type { Room } from './kit'
import { rng } from '../models'

// Deck paint follows the parking marks in world coordinates. The scratch,
// seam and grease pattern also drives micro-relief and specular response.
export function apron(r: Room, w: number, d: number) {
  const bay = w === 36,
    k = bay ? 44 : 55,
    random = rng(1978)
  const canvas = document.createElement('canvas')
  canvas.width = w * k
  canvas.height = d * k
  const c = canvas.getContext('2d')!
  c.translate(canvas.width * 0.5, canvas.height * 0.5)
  c.scale(k, k)
  function rect(x: number, z: number, sx: number, sz: number, color: string) {
    c.fillStyle = color
    c.fillRect(x - sx * 0.5, z - sz * 0.5, sx, sz)
  }
  function stencil(text: string, x: number, z: number, height: number) {
    c.fillStyle = '#d7d6bf'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + height + 'px Orbitron, sans-serif'
    c.fillText(text, x, z)
  }
  function stripe(x: number, z: number, width: number, length: number) {
    const n = Math.round(width / 0.57)
    rect(x, z, width, length, '#2d3234')
    c.save()
    c.translate(x, z)
    c.beginPath()
    c.rect(-width * 0.5, -length * 0.5, width, length)
    c.clip()
    c.transform(1, 0, -0.72, 1, 0, 0)
    for (let i = -1; i <= n + 1; i++) rect((i - n * 0.5) * 0.57, 0, 0.25, length, '#d79953')
    c.restore()
  }
  rect(0, 0, w, d, '#686b6d')
  const unit = w / (bay ? 12 : 10)
  for (let x = -w / 2; x < w / 2 - 0.1; x += unit)
    for (let z = -d / 2; z < d / 2; z += d / (bay ? 18 : 8)) {
      const gray = 94 + Math.floor(random() * 18)
      rect(
        x + unit * 0.5,
        z + unit * 0.5,
        unit,
        unit,
        'rgb(' + gray + ',' + (gray + 3) + ',' + (gray + 7) + ')',
      )
    }
  const oxide = '#b74b27',
    ivory = '#c4bfab'
  if (bay) {
    for (const s of [-1, 1]) {
      rect(2.2 + s * 2.33, 0, 0.15, 54, oxide)
      rect(2.2 + s * 2.56, 0, 0.044, 54, ivory)
      rect(s * 15.9, 0, 0.17, 54, oxide)
      for (let z = -25; z < 27; z += 3) {
        rect(2.2 + s * 2.11, z, 0.36, 0.113, ivory)
        rect(2.2 + s * 1.98, z, 0.065, 0.63, ivory)
      }
    }
    for (let z = -25; z < 27; z += 2.25) rect(2.2, z, 0.086, 0.87, ivory)
    for (const [x, z, label] of [
      [-5.6, 8, '01'],
      [10, 8, '02'],
      [10, -9, '03'],
      [-10, -9, '04'],
    ] as const) {
      for (const s of [-1, 1]) {
        rect(x + s * 4.59, z + 2, 0.18, 14, oxide)
        rect(x + s * 4.75, z + 2, 0.039, 14, ivory)
        for (let j = -4; j <= 8; j += 3) rect(x + s * 4.32, z + j, 0.36, 0.112, ivory)
      }
      rect(x, z - 5, 9.34, 0.09, oxide)
      rect(x, z + 1.98, 0.13, 13.92, ivory)
      for (const y of [-2.22, 4.4]) rect(x, z + y, 4.86, 0.11, ivory)
      rect(x, z + 9.1, 9.3, 0.15, oxide)
      stripe(x, z - 5.47, 7.7, 0.57)
      stencil(label, x + 2.63, z + 7.2, 2.24)
      stencil('KEEP CLEAR', x - 2.34, z + 8.49, 0.42)
    }
    for (const x of [-12, 0, 12]) stripe(x, -25, 11, 0.86)
  } else {
    for (const s of [-1, 1]) {
      rect(s * 4.88, -3, 0.14, 17, oxide)
      rect(s * 5.08, -3, 0.072, 17, ivory)
      rect(s * 10.1, -3, 0.14, 17, oxide)
      stripe(s * 2.5, 4.98, 4.79, 0.55)
      stripe(s * 9.38, -3.42, 7, 0.55)
    }
    stencil('STAND CLEAR', 0, 5.9, 0.68)
    for (const x of [-9, 9]) stencil('KEEP CLEAR', x, -2.66, 0.45)
  }
  // Worn paint and boot scuffs.
  for (let i = 0; i < 18000; i++)
    rect(
      (random() - 0.5) * w,
      (random() - 0.5) * d,
      0.012 + random() * 0.052,
      0.02 + random() ** 4 * 0.32,
      random() < 0.5 ? '#26262329' : '#c4c4af1e',
    )
  const zStep = d / (bay ? 18 : 8)
  for (let x = -w / 2; x < w / 2 - 0.1; x += unit)
    for (let z = -d / 2; z < d / 2; z += zStep) {
      rect(x, z + zStep * 0.5, 0.041, zStep, '#1b1919b2')
      rect(x + 0.034, z + zStep * 0.5, 0.014, zStep, '#bbbbbc96')
      rect(x + unit * 0.5, z, unit, 0.035, '#1b1919aa')
      rect(x + unit * 0.5, z + 0.026, unit, 0.016, '#bbbbbc66')
      for (const dx of [0.113, unit - 0.113])
        for (const dz of [0.113, zStep - 0.113]) rect(x + dx, z + dz, 0.038, 0.038, '#252326d9')
    }
  for (let i = 0; i < 74; i++) {
    const x = (random() - 0.5) * w,
      z = (random() - 0.5) * d
    for (const s of [-1, 1]) {
      c.save()
      c.translate(x, z)
      c.rotate(0.32 * Math.sin(i * 2))
      rect(s * 0.6, 0, 0.21, random() * 3.6, '#251b1317')
      rect(s * 0.6, 0.1, 0.021, 2, '#3428231a')
      c.restore()
    }
  }
  for (let i = 0; i < 275; i++) {
    const x = (random() - 0.5) * w,
      z = (random() - 0.5) * d,
      radius = 0.3 + random() ** 3 * 3
    const smudge = c.createRadialGradient(x, z, 0, x, z, radius)
    smudge.addColorStop(0, i % 3 ? '#14151447' : '#cacad227')
    smudge.addColorStop(1, '#00000000')
    c.fillStyle = smudge
    c.fillRect(x - radius, z - radius, radius * 2, radius * 2)
  }
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  const surface = new T.MeshStandardMaterial({
    map,
    metalness: 0.38,
    roughness: 0.9,
    bumpMap: map,
    bumpScale: 0.037,
    roughnessMap: map,
  })
  // Shift the low to mid albedo range up to satin roughness.
  surface.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\n roughnessFactor = .29 + .58 * roughnessFactor;',
    )
  }
  const floor = new T.Mesh(new T.PlaneGeometry(w, d), surface)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  floor.userData.dynamic = true
  r.root.add(floor)
}

// Heat-discolored sleeves and crackled enamel. Shared UVs wrap the hydraulic
// shafts, with axial scratches and grease collecting at each coupling.
export function cylinderWear() {
  const random = rng(5622)
  const sheet = document.createElement('canvas')
  sheet.width = 512
  sheet.height = 512
  const c = sheet.getContext('2d')!
  c.fillStyle = '#d2ccc3'
  c.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 280; j++) {
    const x = random() * 512,
      y = random() * 512
    const stain = c.createRadialGradient(x, y, 0.1, x, y, 1 + random() ** 2 * 47)
    stain.addColorStop(0, j % 3 ? '#301a0c36' : '#13171943')
    stain.addColorStop(1, '#00000000')
    c.fillStyle = stain
    c.fillRect(x - 53, y - 53, 106, 106)
  }
  for (let j = 0; j < 6000; j++) {
    c.fillStyle = j % 2 ? '#29171042' : '#fff2d835'
    c.fillRect(random() * 512, random() * 512, random() * 2, random() ** 5 * 63 + 1)
  }
  for (const y of [1, 62, 143, 257, 356, 479, 511]) {
    c.fillStyle = '#28222080'
    c.fillRect(0, y - 1, 512, 3)
    for (let j = 0; j < 450; j++) {
      c.fillStyle = j % 3 ? '#45281943' : '#0e101043'
      c.fillRect(random() * 512, y, random() * 9, (random() - 0.5) * random() ** 3 * 74)
    }
  }
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const finish = (color: number) =>
    new T.MeshStandardMaterial({
      color,
      map,
      bumpMap: map,
      bumpScale: 0.009,
      roughnessMap: map,
      roughness: 0.91,
      metalness: 0.47,
    })
  return { alloy: finish(0xa4a5ab), cream: finish(0xc4c7bb), safety: finish(0xd68e4c) }
}

// Backlit Bourdon gauge. Draw the engraving rather than placing separate
// white meshes for every gradation and digit. The glass lip and needle are
// separate from the dial so there is parallax at a walking pilot's height.
export function pressureDial() {
  const c = document.createElement('canvas')
  c.width = c.height = 384
  const ctx = c.getContext('2d')!
  ctx.translate(192, 192)
  const rim = ctx.createRadialGradient(4, 26, 74, 0, 0, 192)
  rim.addColorStop(0, '#d3d1b8')
  rim.addColorStop(0.72, '#a6a58e')
  rim.addColorStop(0.89, '#777668')
  rim.addColorStop(1, '#312e2a')
  ctx.fillStyle = rim
  ctx.fillRect(-192, -192, 384, 384)
  function arc(radius: number, from: number, to: number, width: number, tint: string) {
    ctx.strokeStyle = tint
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(0, 0, radius, from - Math.PI / 2, to - Math.PI / 2)
    ctx.stroke()
  }
  const ink = '#1e2220'
  arc(161, -2.4, 2.4, 3, ink)
  arc(156, -2.4, -1.56, 14, '#a06b28')
  arc(156, -0.88, 1.32, 14, '#37584c')
  arc(154, 1.62, 2.4, 21, '#9b2d1e')
  ctx.font = 'bold 24px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= 50; i++) {
    const angle = (i - 25) * 0.096
    ctx.save()
    ctx.rotate(angle)
    ctx.fillStyle = ink
    ctx.fillRect(i % 5 ? -1 : -3, -144, i % 5 ? 2.5 : 6, i % 5 ? 12 : 24)
    ctx.restore()
    if (i % 5 === 0) ctx.fillText(String(i * 2), Math.sin(angle) * 98, -Math.cos(angle) * 98)
  }
  ctx.font = 'bold 28px monospace'
  ctx.fillText('BAR', 0, 50)
  ctx.font = 'bold 15px monospace'
  ctx.fillText('BG  •  HYD', 0, 112)
  ctx.fillStyle = '#463b35'
  ctx.fillRect(-56, 63, 112, 3)
  for (const x of [-63, 63]) {
    ctx.beginPath()
    ctx.arc(x, 19, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#b3b19f'
    ctx.fillRect(x - 6, 17, 12, 2)
    ctx.fillStyle = ink
  }
  ctx.rotate(0.89)
  ctx.fillStyle = '#0006'
  ctx.fillRect(0, -133, 9, 184)
  ctx.rotate(-0.89)
  const rngDial = rng(345)
  for (let i = 0; i < 1250; i++) {
    ctx.fillStyle = i % 4 ? '#4a392445' : '#fff3ce65'
    ctx.fillRect(rngDial() * 384 - 192, rngDial() * 384 - 192, rngDial() * 2 + 1, rngDial() * 2 + 1)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map })
}
