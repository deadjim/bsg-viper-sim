import * as T from 'three'
import { rng } from './models'

const random = rng(913)
const noise = new Float32Array(1 << 16)
for (let i = 0; i < noise.length; i++) noise[i] = random() * 2 - 1

function sample(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y)
  let a = x - i,
    b = y - j
  a *= a * (3 - 2 * a)
  b *= b * (3 - 2 * b)
  const p = (i & 255) + ((j & 255) << 8),
    q = (p + 256) & 65535
  const r = (p & 65280) + ((i + 1) & 255),
    s = (r + 256) & 65535
  return (noise[p] + a * (noise[r] - noise[p])) * (1 - b) + (noise[q] + a * (noise[s] - noise[q])) * b
}

function fbm(x: number, y: number, n: number) {
  let sum = 0,
    amp = 0.54
  for (let k = 0; k < n; k++) {
    sum += amp * sample(x, y)
    const xx = 1.6 * x + 1.2 * y + 32.7
    y = 1.6 * y - 1.2 * x + 11.3
    x = xx
    amp *= 0.58
  }
  return sum
}

function paint(w: number, h: number, fn: (x: number, y: number, out: Uint8ClampedArray, i: number) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const pixels = ctx.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) fn((i + 0.5) / w, (j + 0.5) / h, pixels.data, (j * w + i) * 4)
  ctx.putImageData(pixels, 0, 0)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function dust() {
  const tex = paint(2048, 1024, (u, v, p, i) => {
    const theta = u * Math.PI * 2
    const h = (v - 0.5) * Math.PI
    const y = h - 0.33 * Math.cos(theta) + 0.18
    const band = Math.exp(-7 * y * y)
    let r = 3,
      g = 6,
      b = 13
    if (band > 0.001) {
      // The cloud follows an inclined great circle, with warped, filamentary gaps.
      const x = Math.cos(theta) * 5 + Math.sin(theta) * 2
      const w = y * 3 - Math.sin(theta) * 3
      const blur = fbm(x, w, 3)
      const knots = fbm(x * 2.2 + blur, w * 3.2 - blur * 0.6, 7)
      const l = fbm(x * 4 + knots * 0.68, w * 5 + blur, 5)
      const density = Math.max(0, 0.55 + knots + 0.53 * l + blur * 0.18)
      const smoke = .57 * band * density * density * (1.2 - Math.abs(l))
      const glow = .57 * Math.exp(-17 * (y + 0.055 * l) ** 2) * density
      const rose = Math.max(0, blur * 0.76 + knots * 0.34)
      r += 9 * band + smoke * (19 + 95 * rose) + glow * 11
      g += 14 * band + smoke * (35 + 32 * rose) + glow * 18
      b += 25 * band + smoke * 54 + glow * 30
    }
    const d = (random() - 0.5) * 3
    p[i] = r + d
    p[i + 1] = g + d
    p[i + 2] = b + d
    p[i + 3] = 255
  })
  tex.wrapS = T.RepeatWrapping
  const cloud = new T.Mesh(
    new T.SphereGeometry(11000, 48, 32),
    new T.MeshBasicMaterial({
      map: tex,
      side: T.BackSide,
      depthTest: false,
      depthWrite: false,
    })
  )
  cloud.renderOrder = -12
  return cloud
}

// Paint a spherical lunar height field with impact basins and raised rims.
// Relief is lit in tangent space so even shallow craters cast terminator shadows.
function moon() {
  const size = 768
  const height = new Float32Array(size * size)
  const profile = new Float32Array(size * size)
  const radius = size * 0.44
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x - size / 2) / radius,
        v = (y - size / 2) / radius
      const i = y * size + x
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v))
      const m = fbm(u * 3 + z, v * 3 + z * 0.6, 8)
      profile[i] = m + 0.29 * fbm(u * 18, v * 18, 6)
      height[i] = 2.3 * profile[i] + 0.67 * fbm(52 * u, 52 * v, 4)
    }
  for (let c = 0; c < 1900; c++) {
    const x = Math.floor(size * random()),
      y = Math.floor(size * random())
    const r = Math.floor(1 + random() ** 3 * (c < 85 ? 41 : c < 420 ? 13 : 4))
    const depth = Math.sqrt(r) * 1.5
    for (let v = -r; v <= r; v++)
      for (let u = -r; u <= r; u++) {
        if (y + v < 0 || y + v >= size || x + u < 0 || x + u >= size) continue
        const t = Math.hypot(u, v) / r
        if (t > 1) continue
        const i = (y + v) * size + x + u
        height[i] += depth * (0.52 * Math.exp(-((t - 0.72) ** 2) * 77) - Math.max(0, 0.65 - t))
        profile[i] += 0.14 * (0.9 - t)
      }
  }
  const map = paint(size, size, (u, v, p, i) => {
    const x = (u - 0.5) / 0.44,
      y = (0.5 - v) / 0.44
    const r = Math.hypot(x, y),
      k = i / 4
    const z = Math.sqrt(Math.max(0, 1 - r * r))
    const dot = -0.775 * x + 0.48 * y - 0.413 * z
    const dx = height[k + 1] - height[k - 1],
      dy = height[k + size] - height[k - size]
    const relief = (dx * 0.775 + dy * 0.48) * 0.41
    const surface = Math.max(0, dot + relief * (0.1 + 0.9 * z))
    const light = Math.sqrt(surface) * (0.81 + 0.57 * profile[k])
    const rim = Math.exp(-z * 9) * (0.05 + Math.max(0, dot + 0.2))
    const sky = 0.05 + 0.95 * Math.max(0, dot + 0.2)
    p[i] = 7 + 187 * light + 98 * rim
    p[i + 1] = 14 + 182 * light + 158 * rim
    p[i + 2] = 25 + 184 * light + 247 * rim
    p[i + 3] = 255
    if (r > 1) {
      p[i] = 106
      p[i + 1] = 184
      p[i + 2] = 255
      p[i + 3] = 255 * sky * (0.84 * Math.exp(-(r - 1) * 90) + 0.16 * Math.exp(-(r - 1) * 23))
    }
  })
  // Use alpha blending in the opaque queue so foreground vessels can occlude the limb.
  const mat = new T.MeshBasicMaterial({
    map,
    depthTest: false,
    depthWrite: false,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  })
  const obj = new T.Mesh(new T.PlaneGeometry(2750, 2750), mat)
  obj.renderOrder = -8
  obj.position.set(0.60, 0.25, -1).setLength(9000)
  obj.lookAt(0, 0, 0)
  return obj
}

function stars() {
  const geometry = new T.BufferGeometry()
  const positions: number[] = [],
    colors: number[] = [],
    radii: number[] = []
  for (let i = 0; i < 22500; i++) {
    const theta = random() * Math.PI * 2
    const y =
      i < 16000
        ? random() * 2 - 1
        : Math.sin(-0.33 * Math.cos(theta) + 0.18 + (random() + random() - 1) * 0.36)
    const rad = Math.sqrt(1 - y * y)
    positions.push(-rad * Math.cos(theta) * 10500, y * 10500, rad * Math.sin(theta) * 10500)
    const mag = random() ** 8
    const warmth = random()
    const intensity = (0.23 + 1.3 * mag) * (i < 16000 ? 1 : 0.64)
    colors.push(
      (0.46 + 0.54 * warmth) * intensity,
      (0.62 + 0.27 * warmth) * intensity,
      (1 - 0.46 * warmth ** 4) * intensity
    )
    radii.push(0.71 + mag * 1.52 + mag ** 22 * 2)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('radius', new T.Float32BufferAttribute(radii, 1))
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float radius;
      attribute vec3 tint;
      varying vec3 vTint;
      void main() {
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_Position = p;
        gl_PointSize = max(2.,radius * 3.);
        vTint = tint;
      }
    `,
    fragmentShader: `
      varying vec3 vTint;
      void main() {
        float r = length(gl_PointCoord-.5);
        float intensity = exp(-r*r*115.) + .057*exp(-r*r*18.);
        gl_FragColor = vec4(vTint*intensity, 1.);
      }
    `,
  })
  const points = new T.Points(geometry, material)
  points.renderOrder = -10
  return points
}

export function makeSky() {
  const sky = new T.Group()
  sky.add(dust(), stars(), moon())
  return sky
}
