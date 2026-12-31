import * as T from 'three'
import { rng } from '../yard'

export const viperWhite = 0xfdfbf4
export const viperRed = 0xbc3928

// Four UV layouts. The forebody unwraps from spine to keel. Cylindrical
// engines have a common axial scale. Small fittings use planar projection.
type Area = 'shell' | 'engine' | 'trim' | 'wing'
function paint(area: Area) {
  const random = rng({ shell: 231, engine: 971, wing: 185, trim: 507 }[area])
  const canvas = document.createElement('canvas')
  const w = (canvas.width = area === 'shell' ? 2048 : 1024)
  const h = (canvas.height = area === 'shell' ? 512 : 1024)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f5f4f0'
  ctx.fillRect(0, 0, w, h)

  // Keep chips in the roughness texture's spare red channel. The armour
  // and paint share each UV layout, including the circumferential bands.
  const abrasion = new Uint8Array(w * h)
  function chips(x: number, y: number, vertical = false) {
    const count = 3 + random() ** 2 * 31
    const length = 3 + random() ** 3 * 19
    for (let j = 0; j < count; j++) {
      const u = (random() - 0.5) * length,
        v = (random() - 0.5) * (1 + random() * 12)
      const a = Math.round(x + (vertical ? v : u)),
        b = Math.round(y + (vertical ? u : v))
      const size = 1 + Math.floor(random() ** 3 * 3)
      const exposure = 96 + random() * 155
      for (let i = 0; i < size; i++) {
        const pos = (b + (vertical ? i : 0)) * w + a + (vertical ? 0 : i)
        abrasion[pos] = exposure
        abrasion[pos + w] = exposure * 0.76
      }
    }
  }
  function wash(x: number, y: number, rx: number, ry: number, alpha: number, tint = '#352920') {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, tint)
    g.addColorStop(0.32, tint + '91')
    g.addColorStop(1, tint + '00')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  function panel(x: number, y: number, width: number, height: number, opacity = 0.38) {
    ctx.fillStyle = 'rgba(70,58,43,' + random() * 0.087 + ')'
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = '#fff9e7ba'
    ctx.lineWidth = 2
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4)
    ctx.strokeStyle = 'rgba(32,28,23,' + opacity + ')'
    ctx.strokeRect(x, y, width, height)
    ctx.fillStyle = '#382a2285'
    for (const u of [x + 6, x + width - 6])
      for (const v of [y + 6, y + height - 6]) {
        ctx.beginPath()
        ctx.arc(u, v, 1.8, 0, 2 * Math.PI)
        ctx.fill()
      }
  }
  // Mottled pigment and airbrush overspray, then dirt concentrated at
  // joints. Keep the broad areas of enamel relatively quiet.
  for (let i = 0; i < 520; i++)
    wash(
      random() * w,
      random() * h,
      4 + random() ** 2 * 175,
      4 + random() ** 2 * 84,
      (0.02 + random() * 0.08) * (area === 'wing' ? 0.44 : 1),
      random() < 0.4 ? '#fffcf0' : '#594739',
    )

  if (area === 'wing') {
    // Unwrap along the chord. Airflow runs to the right, with heavier
    // dirt along the pylon, gun shoe and trailing access covers.
    const u = (z: number) => ((z + 2.5) / 6.7) * w
    const v = (span: number) => ((span - 1.2) / 3) * h
    for (let i = 0; i < 120; i++) {
      const span = i % 2 ? 3.29 : 3.57
      chips(u(-0.36 + random() * 3.16), v(span) + random() * 4 - 2)
      if (i % 2 === 1) chips(u(i % 4 === 1 ? 2.58 : 2.83), v(1.64 + random() * 1.89), true)
    }
    for (const [z, span, l, d] of [
      [0.31, 2.25, 104, 33],
      [2.11, 2.68, 146, 54],
      [2.61, 2.13, 128, 90],
      [1.26, 3.52, 152, 26],
      [-0.04, 2.97, 93, 115],
    ]) {
      wash(u(z), v(span), l, d, 0.146, '#735e48')
    }
    for (const [z, span, length, spread, opacity] of [
      [-1.63, 1.53, 162, 98, 0.56],
      [0.23, 1.61, 156, 165, 0.53],
      [0.88, 1.64, 98, 118, 0.49],
      [1.83, 1.63, 214, 97, 0.47],
      [3.02, 1.62, 194, 96, 0.53],
      [3.55, 1.68, 152, 104, 0.44],
      [1.11, 3.02, 46, 45, 0.15],
      [-0.09, 3.92, 38, 47, 0.13],
    ]) {
      wash(u(z), v(span), length, spread, opacity)
      for (let i = 0; i < 36; i++) {
        const size = length * random() ** 3
        wash(
          u(z) + size * 0.26,
          v(span) + (random() - 0.5) * spread * 1.55,
          5 + size,
          1 + random() ** 2 * 20,
          0.095 + random() * 0.13,
        )
      }
    }
    for (let i = 0; i < 260; i++) {
      const span = 1.56 + random() * 2.38
      const z = i % 2 ? 3.49 - 0.17 * (span - 1.71) : span < 3.08 ? 1.103 : 2.83
      wash(
        u(z) + random() * 12 - 4,
        v(span),
        7 + 58 * random() ** 3,
        1 + 8 * random(),
        0.05 + random() * 0.17,
      )
    }
    for (let i = 0; i < 120; i++) {
      const z = -0.22 + random() * 3.67
      const span = i % 2 ? 3.83 : 3.29
      wash(u(z), v(span) + random() * 7 - 3, random() * 48, 1 + random() * 12, 0.12)
    }
    // Sparse chipped inspection fasteners on the bevel and aft strip.
    for (let i = 0; i < 16; i++) {
      const span = 1.98 + i * 0.114
      const x = u(3.56 - 0.17 * (span - 1.71))
      ctx.fillStyle = '#5b5141ac'
      ctx.fillRect(x, v(span), 2.8, 4)
      ctx.fillStyle = '#ffffffad'
      ctx.fillRect(x + 3, v(span), 1.5, 4)
    }
  } else if (area === 'shell') {
    const at = (z: number) => ((z + 8.5) * w) / 9
    const row = (i: number) => (i * h) / 14
    for (const [z, a, b, c] of [
      [-6.15, 2, -4.76, 5],
      [-5.54, 8, -4.76, 10],
      [-4.76, 6, -3.44, 10],
      [-4.23, 2, -3.44, 4],
      [-3.44, 8, -2.96, 10],
      [-2.96, 9, -1.66, 10],
    ])
      panel(at(z), row(a), at(b) - at(z), row(c) - row(a), 0.32)
    for (let i = 0; i < 81; i++) chips(at(-7.915 + 4.94 * random()), row(1) + random() * 4 - 2)
    for (const z of [-7.08, -6.15, -4.76, -3.44]) chips(at(z), row(0.73), true)
    for (const k of [1, 6, 10, 12]) {
      ctx.fillStyle = k === 1 ? '#714336b0' : '#473a3180'
      ctx.fillRect(0, row(k) - 1, w, 2.2)
      for (let i = 0; i < 40; i++)
        wash(random() * w, row(k) + random() * 4 - 2, 12 + random() * 83, 2 + random() * 13, 0.12)
    }
    for (const z of [-7.08, -6.15, -4.76, -3.44, -2.96, -1.37, -0.86]) {
      const x = at(z)
      ctx.fillStyle = '#3f3528a6'
      ctx.fillRect(x - 1, 0, 2, row(z === -2.96 ? 7 : 12))
      for (let i = 0; i < 68; i++) {
        const y = random() * h
        wash(x + 3, y, random() ** 3 * 70 + 3, random() * 8 + 1, 0.11)
      }
    }
    for (let i = 0; i < 119; i++) {
      const y = row(random() < 0.5 ? 7 : 8)
      wash(at(-3.4 + random() * 2.3), y + random() * 7 - 3, 7 + random() * 72, 4 + random() ** 2 * 21, 0.12)
    }
    wash(at(-1.38), row(7.48), 159, 58, 0.47)
    wash(at(-1.26), row(7.72), 92, 21, 0.29)
    for (let i = 0; i < 27; i++)
      wash(
        at(-1.335 + random() * 0.22),
        row(6.9 + random() * 1.22),
        18 + random() ** 2 * 89,
        1 + random() * 8,
        0.15,
      )
    wash(at(-0.58), row(5), 160, 145, 0.47)
    wash(at(-1.75), row(4), 170, 26, 0.28)
    for (let i = 0; i < 49; i++) {
      const y = random() * h
      wash(at(-7.94 + (0.645 * y) / h), y, random() * 63 + 15, random() * 16 + 4, 0.23)
    }
    panel(at(-4.26), row(6.33), 72, 31, 0.67)
    // Scribed inspection cover and twin latch slots.
    ctx.fillStyle = '#433b34b8'
    for (const x of [at(-4.21), at(-4.03)]) ctx.fillRect(x, row(6.63), 9, 4)
  } else if (area === 'engine') {
    const at = (z: number) => h * (1 - (z + 1) / 5.25)
    for (let i = 0; i < 98; i++) chips(w * random(), at(i % 2 ? 2.58 : 2.83) + random() * 4 - 2)
    for (const [z, extent, opacity] of [
      [-0.59, 30, 0.29],
      [-0.1, 14, 0.18],
      [0.705, 48, 0.46],
      [1.521, 84, 0.58],
      [2.58, 16, 0.23],
      [2.83, 16, 0.18],
      [3.15, 88, 0.68],
      [4, 100, 0.56],
    ]) {
      const y = at(z)
      const g = ctx.createLinearGradient(0, y - extent, 0, y + extent)
      g.addColorStop(0, '#28222000')
      g.addColorStop(0.44, '#3228249c')
      g.addColorStop(0.5, '#221f1e')
      g.addColorStop(0.63, '#342c2890')
      g.addColorStop(1, '#32262000')
      ctx.fillStyle = g
      ctx.globalAlpha = opacity
      ctx.fillRect(0, y - extent, w, extent * 2)
      ctx.globalAlpha = 1
      for (let i = 0; i < 124; i++) {
        const length = random() ** 2 * extent
        const x = random() * w
        wash(
          x,
          y + (z > 3 ? 0.33 : -0.31) * length,
          random() ** 3 * 23 + 1,
          length + 9,
          opacity * 0.66,
          i % 5 ? '#2d2622' : '#938071',
        )
      }
    }
    for (let k = 0; k < 8; k++) {
      const x = (k * w) / 8
      wash(x, at(1.68), 17, 80, 0.34)
      wash(x, at(2.98), 26, 43, 0.39)
      if (k % 3 !== 2) panel(x + 28, at(2.42), 42 + random() * 44, 29, 0.3)
      if (k % 2 === 1) panel(x + 43, at(2.91), 41, 88, 0.33)
      wash(x + 27, at(3), 56, 55 + random() * 60, 0.24)
    }
  } else {
    for (let i = 0; i < 375; i++) chips(w * random(), h * random())
    for (let i = 0; i < 150; i++)
      wash(random() * w, random() * h, random() * 12 + 1, random() ** 2 * 97 + 5, 0.085)
    for (const x of [110, 388, 692, 904])
      panel(x, random() * 725, 72 + random() * 87, 105 + random() * 126, 0.22)
  }

  // Fine irregular pigment. The green channel of the packed map stores
  // roughness separately so soot is matte and rubbed sections catch light.
  const pixels = ctx.getImageData(0, 0, w, h)
  const packed = new Uint8Array(w * h * 4)
  // Break up airbrushed streaks with correlated grains at several
  // scales. Oxidation follows the darker panel boundaries and heat wash.
  const field = new Float32Array(w * h)
  for (let step = 64; step >= 2; step /= 2) {
    const cols = w / step,
      rows = h / step
    const grid = Float32Array.from({ length: cols * rows }, () => random() - 0.5)
    const weight = step ** 0.28
    for (let y = 0; y < h; y++) {
      const a = ((y / step) | 0) * cols,
        b = (a + cols) % grid.length
      const fraction = (y % step) / step
      for (let x = 0; x < w; x++) {
        const left = (x / step) | 0,
          right = (left + 1) % cols
        const near = grid[a + left] + fraction * (grid[b + left] - grid[a + left])
        const far = grid[a + right] + fraction * (grid[b + right] - grid[a + right])
        field[y * w + x] += weight * (near + ((far - near) * (x % step)) / step)
      }
    }
  }
  for (let k = 0; k < field.length; k++) {
    const i = k * 4
    const grain = (random() + random() - 1) * 21
    const tone = pixels.data[i + 1]
    const chips = abrasion[k] / 255
    const patina = field[k]
    const darkening = patina * (4.5 + Math.max(0, 246 - tone) * 0.203)
    const pit = random() > 0.994 ? -random() * 91 : 0
    const shade = grain + pit + darkening
    pixels.data[i] += shade - chips * 27
    pixels.data[i + 1] += shade * 1.05 - chips * 28
    pixels.data[i + 2] += shade * 1.12 - chips * 31
    const fade = Math.max(0, 0.011 - patina * 0.027 + (random() > 0.997 ? 0.29 : 0))
    packed[i] = 255 * Math.min(1, chips + fade)
    packed[i + 1] = T.MathUtils.clamp(
      158 + (240 - tone) * 0.81 + grain * 1.72 - patina * 14 - chips * 29,
      75,
      255,
    )
    packed[i + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const roughnessMap = new T.DataTexture(packed, w, h)
  roughnessMap.flipY = true
  roughnessMap.magFilter = T.LinearFilter
  roughnessMap.minFilter = T.LinearMipmapLinearFilter
  roughnessMap.generateMipmaps = true
  roughnessMap.needsUpdate = true
  for (const tex of [map, roughnessMap]) {
    tex.wrapS = tex.wrapT = area === 'trim' ? T.RepeatWrapping : T.ClampToEdgeWrapping
    tex.anisotropy = 4
    tex.userData.cached = true
  }
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    metalness: 0.16,
    map,
    roughnessMap,
    bumpMap: map,
    bumpScale: 0.009,
  })
  // Mipped primer exposure varies the red paint without displacing or
  // blurring its straight outline. The map sample is shared with roughness.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      float stripe = smoothstep(.16,.37,vColor.r-vColor.g);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.64,.578,.49),stripe*texelRoughness.r);
    `,
    )
  }
  mat.userData.cached = true
  return mat
}
export const forwardEnamel = paint('trim')
export const shellEnamel = paint('shell')
export const viperEnamel = paint('engine')
export const wingEnamel = paint('wing')
