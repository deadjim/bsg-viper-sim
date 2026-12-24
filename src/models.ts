import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function rng(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

function canvas(size: number) {
  const el = document.createElement('canvas')
  el.width = size
  el.height = size
  return el.getContext('2d')!
}

// Individually stained armor plates, seams, bolts and exhaust streaks.
function plating() {
  const c = canvas(512)
  const random = rng(347)
  c.fillStyle = '#65656a'
  c.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; ) {
      const width = Math.min(512 - x, 32 * (1 + Math.floor(random() * 5)))
      const l = 76 + random() * 22
      c.fillStyle = 'hsl(36 9% ' + l + '%)'
      c.fillRect(x + 1, y + 1, width - 2, 62)
      c.fillStyle = '#fff5'
      c.fillRect(x + 2, y + 1, width - 3, 2)
      c.fillStyle = '#0005'
      for (const u of [x + 4, x + width - 6]) for (const v of [y + 5, y + 57]) c.fillRect(u, v, 2, 2)
      if (random() < 0.21) for (let k = 0; k < 6; k++) c.fillRect(x + 8, y + 13 + k * 5, width - 16, 3)
      x += width
    }
  }
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = random() < 0.5 ? '#14100f09' : '#ffffff10'
    c.fillRect(random() * 512, random() * 512, random() * 4, random() * 57)
  }
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

// Narrow light strips and the reflected blue horizon give the chrome definition in space.
function reflections() {
  const c = canvas(256)
  const g = c.createLinearGradient(0, 0, 0, 256)
  for (const [n, s] of [
    [0, '#263452'],
    [0.26, '#bac9e1'],
    [0.35, '#3f5569'],
    [0.43, '#fef6dc'],
    [0.5, '#859aaa'],
    [0.51, '#101221'],
    [0.7, '#28334c'],
    [0.85, '#7d8b93'],
    [1, '#131928'],
  ] as const)
    g.addColorStop(n, s)
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = '#ffffff'
  for (const x of [19, 23, 59, 61, 167, 177, 219]) c.fillRect(x, 45, 2, 88)
  const tex = new T.CanvasTexture(c.canvas)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
const map = plating(),
  envMap = reflections()
const metal = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.69,
  metalness: 0.33,
  map,
  bumpMap: map,
  bumpScale: 0.055,
})
const chrome = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.15,
  metalness: 0.94,
  envMap,
  envMapIntensity: 2.2,
  map,
})
const glow = new T.MeshBasicMaterial({ vertexColors: true })
const dark = 0x252b36,
  grey = 0x878e97,
  light = 0xd6d5cf,
  red = 0xd63220
const cyan = new T.Color(0.46, 1.8, 7),
  ruby = new T.Color(6, 0.03, 0.005),
  amber = new T.Color(3.4, 1.7, 0.48)
type Paint = number | T.Color
type Ring = [z: number, width: number, height: number, y?: number, x?: number]

// Merge by material per ship. Project plate UVs onto each face's dominant plane.
class Yard {
  groups = new Map<T.Material, T.BufferGeometry[]>()
  constructor(private unit: number) {}
  add(geo: T.BufferGeometry, paint: Paint, mat: T.Material = metal) {
    const g = geo.index ? geo.toNonIndexed() : geo
    g.computeVertexNormals()
    const tint = new T.Color(paint)
    const pos = g.getAttribute('position'),
      normals = g.getAttribute('normal')
    const colors: number[] = [],
      uv: number[] = []
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      const a = Math.abs(normals.getX(i)),
        b = Math.abs(normals.getY(i)),
        c = Math.abs(normals.getZ(i))
      uv.push((a > b && a > c ? y : x) / this.unit, (c > b && c > a ? y : z) / this.unit)
      colors.push(tint.r, tint.g, tint.b)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (!this.groups.has(mat)) this.groups.set(mat, [])
    this.groups.get(mat)!.push(g)
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    paint: Paint,
    mat?: T.Material,
    angle = 0
  ) {
    this.add(new T.BoxGeometry(w, h, d).rotateY(angle).translate(x, y, z), paint, mat)
  }
  tube(x: number, y: number, z: number, r: number, len: number, paint: Paint, mat?: T.Material, r2 = r) {
    this.add(new T.CylinderGeometry(r2, r, len, 20).rotateX(Math.PI / 2).translate(x, y, z), paint, mat)
  }
  loft(rings: Ring[], paint: Paint, mat?: T.Material) {
    const verts: number[] = [],
      idx: number[] = []
    for (const [z, w, h, y = 0, x = 0] of rings) {
      const start = verts.length / 3
      for (const [u, v] of [
        [-0.65, 1],
        [-1, 0.44],
        [-1, -0.44],
        [-0.65, -1],
        [0.65, -1],
        [1, -0.44],
        [1, 0.44],
        [0.65, 1],
      ])
        verts.push(x + (u * w) / 2, y + (v * h) / 2, z)
      for (let i = 0; i < 8; i++) {
        const a = start + i,
          b = start + ((i + 1) % 8)
        if (start) idx.push(a - 8, b - 8, a, b - 8, b, a)
        if (i >= 1 && i <= 6) {
          if (!start) idx.push(0, b, a)
          if (start === 8 * (rings.length - 1)) idx.push(start, a, b)
        }
      }
    }
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geom.setIndex(idx)
    this.add(geom, paint, mat)
  }
  // Wing polygons are drawn in the XZ plane.
  wing(pts: number[][], y: number, depth: number, paint: Paint, mat?: T.Material) {
    const path = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))
    const g = new T.ExtrudeGeometry(path, { depth, bevelEnabled: false })
    this.add(g.rotateX(-Math.PI / 2).translate(0, y, 0), paint, mat)
  }
  finish() {
    const group = new T.Group()
    for (const [m, gs] of this.groups) group.add(new T.Mesh(mergeGeometries(gs)!, m))
    return group
  }
}

const haloTexture = (() => {
  const c = canvas(128),
    grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.14, '#ffffffbd')
  grad.addColorStop(0.42, '#ffffff3d')
  grad.addColorStop(1, '#ffffff00')
  c.fillStyle = grad
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c.canvas)
})()
export function halo(color: T.Color, w: number, h = w) {
  const s = new T.Sprite(
    new T.SpriteMaterial({ map: haloTexture, color, blending: T.AdditiveBlending, depthWrite: false })
  )
  s.scale.set(w, h, 1)
  return s
}

export function makeViper() {
  const b = new Yard(2.4)
  const white = 0xfff8ec
  b.loft(
    [
      [-5, 0.78, 0.62],
      [-4.9, 1, 0.95],
      [-1, 1.5, 1.24],
      [1.7, 2, 1.65],
      [3.4, 2, 1.3],
    ],
    white
  )
  b.loft(
    [
      [-5.01, 0.26, 0.64],
      [-4.89, 0.28, 0.97],
      [-1, 0.44, 1.27],
      [1, 0.54, 1.57],
    ],
    red
  )
  b.loft(
    [
      [-1.45, 1, 0.3, 0.48],
      [-0.38, 1.32, 1, 0.84],
      [0.72, 1.44, 1.1, 0.82],
      [1.12, 1.5, 1, 0.72],
    ],
    dark,
    chrome
  )
  for (const z of [-0.37, 0.57]) {
    b.loft(
      [
        [z, 1.48, 1.15, 0.83],
        [z + 0.088, 1.48, 1.15, 0.83],
      ],
      grey
    )
  }
  // Tall swept vertical stabilizer and livery.
  const fin = (pts: number[][], w: number, color: number) => {
    const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y))), {
      depth: w,
      bevelEnabled: false,
    })
    b.add(g.rotateY(Math.PI / 2).translate(-w / 2, 0, 0), color)
  }
  fin(
    [
      [0.78, 1],
      [3.13, 3.53],
      [3.95, 3.53],
      [3.6, 1],
    ],
    0.17,
    white
  )
  fin(
    [
      [1.98, 2.23],
      [2.52, 2.81],
      [3.86, 2.81],
      [3.78, 2.23],
    ],
    0.18,
    red
  )
  for (const s of [-1, 1]) {
    b.wing(
      [
        [0.52 * s, -1],
        [3.7 * s, 1.93],
        [3.64 * s, 3.15],
        [0.5 * s, 2.97],
      ],
      -0.49,
      0.24,
      white
    )
    b.wing(
      [
        [1.3 * s, -0.31],
        [1.85 * s, 0.19],
        [3.68 * s, 2.31],
        [3.68 * s, 2.94],
      ],
      -0.5,
      0.27,
      red
    )
    b.tube(3.5 * s, -0.33, 1.41, 0.18, 3.46, dark)
    b.tube(3.5 * s, -0.33, -0.8, 0.085, 1.8, grey)
    b.tube(3.5 * s, -0.33, -1.58, 0.114, 0.46, dark)
    for (let i = 0; i < 7; i++) b.tube(3.5 * s, -0.33, i * 0.095, 0.19, 0.047, grey)
    // Raised airbrakes and service hatches follow the swept trailing edge.
    for (let j = 0; j < 4; j++) {
      const x = (1.9 + j * 0.365) * s
      b.box(x, -0.232, 2.86, 0.339, 0.073, 0.31, grey)
      b.box(x, -0.191, 2.79, 0.27, 0.016, 0.108, dark)
    }
    b.box(3.7 * s, -0.35, 3, 0.1, 0.11, 0.26, ruby, glow)
  }
  const engines = [
    [0, 1.03],
    [-0.91, -0.36],
    [0.91, -0.36],
  ]
  for (const [x, y] of engines) {
    b.tube(x, y, 1.95, 0.764, 3.22, white, metal, 0.66)
    b.tube(x, y, 1.41, 0.77, 0.34, red)
    b.tube(x, y, 0.32, 0.65, 0.08, dark)
    b.tube(x, y, 3.64, 0.669, 0.66, dark, metal, 0.545)
    for (let i = 0; i < 7; i++) b.tube(x, y, 3.34 + i * 0.095, 0.69 - i * 0.015, 0.047, grey)
    b.tube(x, y, 3.965, 0.49, 0.07, cyan, glow)
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7
      b.box(x + Math.cos(a) * 0.703, y + Math.sin(a) * 0.703, 2.44, 0.097, 0.11, 0.96, i % 3 ? grey : dark)
    }
  }
  const ship = b.finish()
  // Layered ion jet. Its blue sheath fades along the axis and brightens at
  // compression rings, avoiding opaque cones in the pilot's chase view.
  const exhaust = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, boost: { value: 0 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 vUV;
      void main(){
        vUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 vUV;
      uniform float time;
      uniform float boost;
      void main(){
        float d = vUV.y;
        float band = pow(.5+.5*cos(22.*d-time*2.),3.);
        float flicker = .18*sin(113.1*vUV.x - time*19. + 8.*d);
        float opacity = pow(1.-d,1.6) * (.82 + .5*band + flicker);
        vec3 color = vec3(.012,.36,3.3)+boost*vec3(.08,.45,3.);
        gl_FragColor = vec4(color,opacity);
      }
    `,
  })
  exhaust.forceSinglePass = true
  const plumes = engines.map(([x, y]) => {
    const core = new T.Mesh(
      new T.CylinderGeometry(0.23, 0.46, 1, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      exhaust
    )
    core.position.set(x, y, 4)
    const flare = halo(new T.Color(0.009, 0.14, 1.2), 3)
    flare.position.set(x, y, 4.2)
    ship.add(core, flare)
    return { core, flare }
  })
  return { ship, plumes, exhaust }
}

export function makeRaider() {
  const b = new Yard(8)
  for (const s of [-1, 1]) {
    const rings: Ring[] = [
      [-7, 0.36, 0.27, 0, 4 * s],
      [-6.3, 3.1, 1.17, 0, 4.85 * s],
      [-4, 5.86, 1.86, 0, 6 * s],
      [-1, 7.39, 2.2, 0, 6.6 * s],
      [2.2, 9, 2.02, 0, 6.35 * s],
      [4.85, 8, 1.61, 0, 5.1 * s],
      [6.6, 5, 0.62, 0, 4.5 * s],
    ]
    b.loft(rings, 0xffffff, chrome)
    // Dark articular recess and sharp stepped armor ridges.
    b.loft(
      rings.slice(2, 6).map(([z, w, h, y, x]) => [z, w * 0.55, h + 0.19, y, x]),
      0x495059,
      chrome
    )
    for (const z of [-2, 0, 2, 4]) {
      b.loft(
        [
          [z, 3.3, 2.17, 0, s * 6.33],
          [z + 0.37, 3.32, 2.22, 0, s * 6.22],
        ],
        light,
        chrome
      )
    }
    for (let i = 0; i < 6; i++) {
      const z = -1.7 + i * 0.86
      const x = s * (6.3 + 0.38 * Math.sin(i * 0.69))
      for (const side of [-1, 1]) {
        b.box(x, side * 1.11, z, 2.46, 0.24, 0.13, grey, chrome)
        b.box(x, side * 1.14, z + 0.22, 0.89, 0.18, 0.17, light, chrome)
      }
    }
    for (const side of [-1, 1]) {
      b.box(s * 9.16, side * 0.71, 1.54, 0.54, 0.42, 2.7, dark)
      b.box(s * 9.16, side * 0.926, 0.9, 0.48, 0.042, 0.91, ruby, glow)
    }
    b.box(s * 4, 0, -6, 0.31, 0.4, 3, dark)
    b.box(s * 4, 0, -7.5, 0.23, 0.21, 0.19, ruby, glow)
    b.box(4.5 * s, 0, 6.45, 3.85, 0.7, 0.46, dark)
    b.box(4.5 * s, 0, 6.72, 3.21, 0.36, 0.14, amber, glow)
  }
  b.loft(
    [
      [-3.85, 5, 1.18],
      [-2, 7, 2.62],
      [1, 8, 3.4],
      [5, 6.14, 2.59],
      [6, 5, 1.27],
    ],
    light,
    chrome
  )
  b.loft(
    [
      [-2.2, 3, 1.4, 1],
      [0.4, 5, 2.16, 1.2],
      [3, 4, 1.7, 1.22],
      [5, 2, 1.1, 0.9],
    ],
    grey,
    chrome
  )
  b.loft(
    [
      [-2.33, 3.25, 0.35, 1.32],
      [-1.47, 3.81, 0.55, 1.59],
    ],
    0x090f1c
  )
  for (let i = -2; i <= 2; i++) {
    b.box(i * 0.64, 1.43, -2.29, 0.06, 0.49, 0.23, light, chrome)
    b.box(i * 0.68, -1.59, 1.26, 0.42, 0.41, 3.16, dark)
    b.box(i * 0.68, -1.82, 0.13, 0.32, 0.12, 0.48, grey, chrome)
  }
  b.loft(
    [
      [-4.02, 5.17, 0.83],
      [-3.76, 5.54, 1.04],
    ],
    0x100f1e
  )
  b.box(0, 0, -4.03, 4.51, 0.23, 0.12, 0xd01612, glow)
  b.box(0, 0.28, -4, 4.84, 0.12, 0.33, light, chrome)
  for (let i = -2; i <= 2; i++) b.box(i * 0.53, 2.22, 0.62, 0.27, 0.23, 2.4, dark)
  const ship = b.finish()
  const eye = halo(new T.Color(1.7, 0.008, 0.005), 4.3, 1.92)
  eye.name = 'scanner'
  eye.position.set(0, 0, -4.16)
  ship.add(eye)
  return ship
}

export function makeGalactica() {
  const b = new Yard(101),
    random = rng(82)
  const steel = 0xa6acb0
  // Alligator head, armored spine, drive block.
  b.loft(
    [
      [-893, 218, 72],
      [-846, 374, 142],
      [-653, 489, 207],
      [-390, 456, 192],
      [-279, 280, 110],
    ],
    steel
  )
  b.loft(
    [
      [-859, 258, 59, 63],
      [-707, 357, 98, 88],
      [-468, 306, 101, 89],
      [-380, 218, 67, 76],
    ],
    grey
  )
  b.loft(
    [
      [-696, 91, 68, 127],
      [-562, 170, 100, 141],
      [-495, 138, 86, 121],
    ],
    steel
  )
  b.loft(
    [
      [-429, 230, 169],
      [318, 273, 177],
      [720, 301, 156],
    ],
    grey
  )
  b.loft(
    [
      [361, 276, 153],
      [501, 474, 241],
      [773, 497, 221],
      [863, 417, 185],
    ],
    steel
  )
  for (let i = -2; i <= 2; i++) {
    b.box(i * 33, 0, -894, 28, 17, 8, dark)
    for (let j = -1; j <= 1; j++) b.box(i * 33 + j * 8, 0, -899, 5, 3, 3, amber, glow)
  }
  for (let i = -1; i <= 1; i++) {
    b.box(i * 56, 114, -736, 48, 18, 141, steel)
    b.box(i * 56, 125, -734, 41, 5, 119, grey)
    for (let j = 0; j < 7; j++) b.box(i * 56, 129, -776 + j * 11, 27, 7, 6, dark)
  }
  b.box(0, 189, -562, 98, 21, 83, steel)
  b.box(0, 199, -582, 109, 13, 47, dark)
  b.box(0, 206, -582, 107, 6, 44, steel)
  for (let j = -7; j <= 7; j++) b.box(j * 7, 198, -607, 4, 4, 7, cyan, glow)
  for (let z = -307; z < 417; z += 42) {
    b.loft(
      [
        [z, 290, 213],
        [z + 14, 290, 213],
      ],
      steel
    )
    b.box(0, 106, z, 89, 19, 26, grey)
  }
  for (const s of [-1, 1]) {
    for (const y of [-47, 47])
      for (const x of [51, 146]) {
        b.tube(x * s, y, 860, 46, 72, dark)
        b.tube(x * s, y, 893, 39, 14, grey)
        b.tube(x * s, y, 902, 31, 7, cyan, glow)
      }
    for (const z of [-273, 275]) {
      b.box(s * 339, -9, z, 449, 59, 127, grey)
      for (let i = -1; i <= 1; i++) b.box(s * 339, 21, z + 48 * i, 449, 21, 22, steel)
      for (let i = 0; i < 9; i++) b.box(s * (160 + 40 * i), 26, z, 14, 18, 131, dark)
    }
    const pod = 590 * s
    b.loft(
      [
        [-620, 119, 78, 0, pod],
        [-549, 173, 114, 0, pod],
        [-276, 221, 138, 0, pod],
        [334, 220, 137, 0, pod],
        [551, 176, 106, 0, pod],
        [606, 119, 78, 0, pod],
      ],
      steel
    )
    for (const end of [-1, 1]) {
      const z = end < 0 ? -623 : 609
      b.box(pod, 0, z, 100, 39, 9, 0x07090d)
      // Successive nested frames imply depth in the recessed launch bays.
      for (let j = 0; j < 4; j++) {
        const w = 47 - j * 7,
          h = 19 - j * 3
        const depth = z + end * (12 - j * 2)
        for (const side of [-1, 1]) {
          b.box(pod + side * w, 0, depth, 2, h * 2, 2, j === 0 ? grey : dark)
          b.box(pod, side * h, depth, w * 2, 1.8, 2, j === 0 ? steel : dark)
          for (let k = -3; k <= 3; k++)
            b.box(
              pod + k * w * 0.27,
              side * h,
              depth + end * 1.15,
              w * 0.18,
              1,
              0.66,
              j === 0 ? amber : 0xd8a963,
              glow
            )
        }
      }
      for (let j = -5; j <= 5; j++) {
        b.box(pod + j * 8, 28, z, 6, 5, 8, dark)
        b.box(pod + j * 8, 28, z + end * 5, 4, 2, 4, j === 0 ? ruby : amber, glow)
      }
    }
    for (let i = -7; i <= 7; i++) {
      const z = i * 44
      b.loft(
        [
          [z, 227, 142, 0, pod],
          [z + 11, 227, 142, 0, pod],
        ],
        grey
      )
      b.box(pod + s * 111, 0, z + 23, 6, 42, 32, dark)
      for (let j = 0; j < 3; j++) b.box(pod + s * 114, -5, z + 13 + j * 10, 3, 4, 5, amber, glow)
      b.box(pod, 67, z + 10, 106, 11, 24, grey)
    }
    for (let i = 0; i < 440; i++) {
      const z = random() * 1320 - 684
      const x = random() * 121
      const y = z < -410 ? 139 : z > 451 ? 116 : 104
      b.box(
        x * s,
        y,
        z,
        random() * 16 + 5,
        random() * 24 + 6,
        random() * 44 + 6,
        random() < 0.5 ? grey : steel
      )
      if (i % 4 === 0) b.box(x * s, y + 18, z, 6, 4, 3, i % 3 ? amber : cyan, glow)
      if (i < 230)
        b.box((541 + random() * 92) * s, 65, z * 0.66, 12, random() * 27, 27, random() < 0.5 ? grey : steel)
    }
    for (let i = 0; i < 24; i++) {
      const z = -781 + i * 16
      b.box(s * 206, 0, z, 52, random() * 45 + 9, 10, grey)
      b.box(s * 233, 0, z, 4, 5, 5, amber, glow)
    }
  }
  return b.finish()
}

export function makeBasestar() {
  const b = new Yard(96),
    random = rng(148)
  const disc = (y: number, r: number, r2: number, h: number, paint: number) =>
    b.add(new T.CylinderGeometry(r, r2, h, 72).translate(0, y, 0), paint)
  disc(0, 178, 178, 199, dark)
  for (let i = -3; i <= 3; i++) disc(i * 22, 204, 204, 10, grey)
  for (const s of [-1, 1]) {
    disc(137 * s, s > 0 ? 550 : 226, s > 0 ? 226 : 550, 137, grey)
    disc(206 * s, 554, 554, 28, dark)
    disc(231 * s, s > 0 ? 428 : 551, s > 0 ? 551 : 428, 41, light)
    for (let j = 0; j < 6; j++) disc((253 + 13 * j) * s, 412 - 48 * j, 412 - 48 * j, 16, j % 2 ? grey : light)
    for (let i = 0; i < 250; i++) {
      const a = (i / 250) * Math.PI * 2
      const r = 551
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      b.box(x, s * 206, z, 11, random() * 24 + 4, 13, grey, metal, a)
      if (i % 3) b.box(x, s * 206, z, 7, 5, 16, i % 5 ? amber : ruby, glow, a)
    }
  }
  return b.finish()
}
