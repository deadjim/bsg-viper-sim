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
  c.fillStyle = '#acaca9'
  c.fillRect(0, 0, 512, 512)
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; ) {
      const width = Math.min(512 - x, 32 * (1 + Math.floor(random() * 5)))
      const l = 90 + random() * 4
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
  red = 0xf33c1d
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
    // Retain analytic normals on cylinders, blisters and swept canopy bows.
    // Lofted armor without authored normals keeps hard edges between panels.
    if (!g.hasAttribute('normal')) g.computeVertexNormals()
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
    this.add(
      new T.CylinderGeometry(r2, r, len, r > 0.48 && r < 1 ? 48 : 20).rotateX(Math.PI / 2).translate(x, y, z),
      paint,
      mat
    )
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
    for (const [m, gs] of this.groups) {
      const baked = mergeGeometries(gs)!
      baked.userData.partSizes = gs.map((g) => g.attributes.position.count)
      group.add(new T.Mesh(baked, m))
    }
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

// The paint on the fighter miniatures is a finer, less regular pattern than
// the plated capital ships. Streaks trail the panel breaks along the hull.
function fighterFinish(weathered = false) {
  const c = canvas(1024),
    random = rng(9823)
  c.fillStyle = '#f5f2ee'
  c.fillRect(0, 0, 1024, 1024)
  for (let x = 0; x < 1024; ) {
    const width = 64 * Math.ceil(random() * 4)
    for (let y = -Math.floor(random() * 154); y < 1024; ) {
      const length = 48 * Math.ceil(random() * 7)
      c.fillStyle = 'rgba(45,28,19,' + random() * 0.17 + ')'
      c.fillRect(x, y, width, length)
      c.strokeStyle = '#20171360'
      c.lineWidth = 1.75
      c.strokeRect(x, y, width, length)
      c.strokeStyle = '#ffffffc0'
      c.strokeRect(x + 2, y + 2, width - 4, length - 4)
      for (const dx of [6, width - 6])
        for (const dy of [6, length - 6]) {
          c.fillStyle = '#09080885'
          c.fillRect(x + dx, y + dy, 3, 3)
        }
      for (let j = 0; j < 16; j++) {
        c.fillStyle = '#220e080b'
        c.fillRect(x + random() * width, y, random() * 18, random() ** 4 * 100)
      }
      y += length
    }
    x += width
  }
  for (let i = 0; i < 38000; i++) {
    c.fillStyle = random() > 0.4 ? '#361d1414' : '#ffffff56'
    c.fillRect(random() * 1024, random() * 1024, random() * 5, random() ** 8 * 15 + 1)
  }
  if (weathered) {
    // Project streaks aft from the service doors, worn racing stripe and
    // nozzle flanges. The Viper's UVs repeat every five hull units.
    for (const [z, strength] of [
      [0.224, 0.25],
      [1.14, 0.27],
      [2.2, 0.09],
      [2.54, 0.13],
      [3.09, 0.34],
    ]) {
      const y = 1024 * (1 - z / 5)
      const wash = c.createLinearGradient(0, y - 64, 0, y + 32)
      wash.addColorStop(0, '#351b0b00')
      wash.addColorStop(0.665, 'rgba(44,24,14,' + strength + ')')
      wash.addColorStop(1, '#351b0b00')
      c.fillStyle = wash
      c.fillRect(0, y - 64, 1024, 96)
      for (let i = 0; i < 580; i++) {
        c.fillStyle = random() > 0.18 ? '#34201119' : '#fff8ec33'
        c.fillRect(
          random() * 1024,
          y + random() * 4 - 2,
          1 + random() * 8,
          (0.29 - random()) * (1 + random() ** 3 * 77)
        )
      }
    }
  }
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

const enamel = metal.clone()
enamel.map = enamel.bumpMap = fighterFinish(true)
chrome.map = fighterFinish()
enamel.bumpScale = 0.016
enamel.metalness = 0.18
chrome.roughness = 0.253
chrome.metalness = 0.87
chrome.envMapIntensity = 1.19
chrome.bumpMap = chrome.map
// Keep the exhaust staining on the aft panels and off the nose.
const forwardEnamel = enamel.clone()
forwardEnamel.map = forwardEnamel.bumpMap = chrome.map
chrome.bumpScale = 0.025
// Brushed silver edge panels diffuse direct reflections near the insignia.
const satin = chrome.clone()
satin.roughness = 0.65
satin.metalness = 0.64
satin.envMapIntensity = 0.99
const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  color: 0x15212c,
  metalness: 0.25,
  roughness: 0.18,
  envMap,
  envMapIntensity: 1.48,
})

// Fine rails, cannon details, seams and pipework share the hull batches.
function rod(b: Yard, start: number[], end: number[], radius: number, color: Paint, mat: T.Material = metal) {
  const a = new T.Vector3(...start),
    v = new T.Vector3(...end).sub(a)
  const mid = a.addScaledVector(v, 0.5)
  const geo = new T.CylinderGeometry(radius, radius, v.length(), 8)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()))
  b.add(geo.translate(mid.x, mid.y, mid.z), color, mat)
}

// Shared spacecraft finishes survive battlefield disposal.
for (const mat of [metal, enamel, forwardEnamel, glow, chrome, satin, glass]) {
  mat.userData.cached = true
  if(mat.map) mat.map.userData.cached = true
}
haloTexture.userData.cached = map.userData.cached = envMap.userData.cached = true

export function makeViper(parked = false) {
  const b = new Yard(5)
  const white = 0xfff8e7
  const nose: Ring[] = [
    [-8.25, 0.82, 0.065, 0.07],
    [-8.02, 0.94, 0.31, -0.03],
    [-7.49, 1.07, 0.82, -0.21],
    [-3, 1.42, 1.22, -0.045],
    [-1.75, 1.63, 1.43],
    [0.4, 1.89, 1.76],
    [3.4, 1.77, 1.28],
  ]
  b.loft(nose, white, forwardEnamel)
  b.loft(
    nose.slice(0, 6).map(([z, w, h, y = 0]) => [z, w * 0.37, 0.028, y + h * 0.5]),
    red,
    forwardEnamel
  )
  b.loft(
    nose.slice(0, 2).map(([z, w, h, y]) => [z - 0.017, w + 0.02, h + 0.05, y]),
    0x837c78,
    forwardEnamel
  )
  // A shallow domed windscreen retaining the trapezoidal forward rake.
  // A superellipse keeps the broad flat crown of the miniature while
  // rounding into the side windows. Sweep the bows on the same surface.
  const sections = [
    [-2.78, 0.587, 0.612, 0.604],
    [-2.52, 0.655, 0.599, 0.822],
    [-2.03, 0.71, 0.604, 1.244],
    [-1.66, 0.751, 0.611, 1.483],
    [-1.32, 0.772, 0.63, 1.524],
    [-1.01, 0.783, 0.643, 1.532],
    [-0.63, 0.798, 0.659, 1.489],
    [-0.36, 0.816, 0.69, 1.445],
    [-0.05, 0.84, 0.71, 1.381],
  ]
  const shell = new T.BufferGeometry()
  const positions: number[] = [],
    indices: number[] = []
  const hoops: T.Vector3[][] = []
  const steps = 32
  sections.forEach(([z, half, base, top], j) => {
    const hoop: T.Vector3[] = []
    for (let i = 0; i <= steps; i++) {
      const angle = (Math.PI * i) / steps
      const u = Math.cos(angle),
        v = Math.sin(angle)
      const x = half * Math.sign(u) * Math.abs(u) ** 0.66
      const y = base + (top - base) * Math.pow(v, 0.61)
      const k = positions.length / 3
      positions.push(x, y, z)
      hoop.push(new T.Vector3(x, y, z))
      if (i && j) indices.push(k - steps - 2, k, k - 1, k - steps - 2, k - steps - 1, k)
    }
    hoops.push(hoop)
  })
  // Cap the aft windscreen where it joins the upper intake.
  const aft = (sections.length - 1) * (steps + 1)
  for (let i = 1; i < steps; i++) indices.push(aft, aft + i, aft + i + 1)
  shell.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  shell.setIndex(indices)
  shell.computeVertexNormals()
  const lid = parked ? new Yard(5) : b
  lid.add(shell, white, glass)
  function bow(points: T.Vector3[], r: number) {
    const rail = new T.CatmullRomCurve3(points)
    lid.add(new T.TubeGeometry(rail, points.length * 2, r, 10, false), white, enamel)
  }
  for (const j of [3, 6]) bow(hoops[j], 0.042)
  for (const i of [0, 8, steps - 8, steps])
    bow(
      hoops.map((h) => h[i]),
      i === 0 || i === steps ? 0.061 : 0.037
    )

  // Three matching swept, clipped planes, with the red border returning
  // across the chord. Extrude in local coordinates before adding anhedral.
  function plane(sign: number) {
    function plate(outline: number[][], thickness: number, paint: Paint, offset = 0) {
      const path = new T.Shape(outline.map(([z, y]) => new T.Vector2(-z, y)))
      const geo = new T.ExtrudeGeometry(path, { depth: thickness, bevelEnabled: false })
      geo.rotateY(Math.PI / 2).translate(offset - thickness / 2, 0, 0)
      if (sign) geo.rotateZ(-sign * (Math.PI / 2 + 0.275))
      b.add(geo, paint, enamel)
    }
    const tip = sign ? 4.1 : 3.75,
      front = sign ? -1.32 : -0.8,
      lead = sign ? 0.68 : 1.86
    plate(
      [
        [front, 0.72],
        [lead, tip],
        [3.54, tip],
        [3.61, 0.72],
      ],
      0.175,
      white
    )
    plate(
      [
        [lead - 0.05, tip - 0.48],
        [2.21, tip - 0.48],
        [2.21, 1],
        [2.54, 1],
        [2.54, tip - 0.21],
        [lead - 0.05, tip - 0.21],
      ],
      0.199,
      red
    )

    plate(
      [
        [3.12, 1.69],
        [3.16, tip - 0.11],
        [3.45, tip - 0.11],
        [3.44, 1.69],
      ],
      0.185,
      0xc0b8aa
    )
    // Small chips expose the ivory undercoat beside the red return.
    const chips = rng(479 + sign)
    for (let i = 0; i < 51; i++) {
      const y = 1.53 + chips() * (tip - 1.89)
      const z = i % 2 ? 2.211 : 2.54
      const len = (0.008 + chips() ** 2 * 0.074) * (i % 2 ? 1 : -1)
      plate(
        [
          [z, y],
          [z + len, y + 0.008],
          [z + len * 0.45, y + 0.017],
          [z, y + 0.023 + chips() * 0.033],
        ],
        0.203,
        chips() > 0.55 ? 0xcebcab : 0x877567
      )
    }
    for (let i = 0; i < 5; i++) {
      const y = tip - 0.58 - i * 0.21
      plate(
        [
          [2.81, y],
          [3.09, y],
          [3.09, y - 0.066],
          [2.81, y - 0.066],
        ],
        0.2,
        0x5d6060
      )
    }
  }
  plane(0)
  for (const s of [-1, 1]) {
    plane(s)
    // Shoulder line, canopy sills and struts.
    for (let i = 2; i < 5; i++) {
      const [z, w, h, y = 0] = nose[i],
        [Z, W, H, Y = 0] = nose[i + 1]
      rod(b, [(s * w) / 2, y, z], [(s * W) / 2, Y, Z], 0.018, dark)
      rod(b, [s * w * 0.29, y + h / 2, z], [s * W * 0.29, Y + H / 2, Z], 0.019, light, enamel)
    }
    b.box(s * 0.783, 0.11, -2, 0.11, 0.44, 1.72, dark)
    for (const level of [-0.037, 0.116, 0.248]) {
      const span = level < 0 ? 0.52 : 1.3
      b.tube(s * 0.851, level, -2.046, 0.039, span, level > 0.19 ? light : grey)
      for (let i = 0; i < 3; i++)
        b.tube(s * 0.851, level, -2.046 + span * (i - 1) * 0.398, 0.055, 0.067, 0x806d5a)
    }
    b.box(s * 0.861, 0.099, -2.56, 0.058, 0.19, 0.26, grey)
    b.box(s * 0.895, 0.087, -2.56, 0.018, 0.12, 0.204, 0x393838)
    // Long, low paired cannon pods.
    const x = 3.91 * s,
      y = -1.11
    b.tube(x, y, 1.53, 0.143, 3.21, dark)
    b.tube(x, y, -0.98, 0.056, 2.31, grey)
    b.tube(x, y, -2.11, 0.087, 0.51, dark)
    b.tube(x, y, -2.36, 0.072, 0.045, 0x18171a)
    for (let i = 0; i < 8; i++) b.tube(x, y, 0.06 + i * 0.094, 0.171, 0.043, grey)
    b.tube(x, y, 2, 0.156, 1.88, white, enamel)
    b.tube(x, y, 2.39, 0.165, 0.34, red, enamel)
    b.tube(x, y, 3.15, 0.146, 0.4, grey)
    b.tube(x, y, 3.37, 0.091, 0.07, ruby, glow)
  }
  const engines = [
    [0, 1.04],
    [-0.98, -0.32],
    [0.98, -0.32],
  ]
  const random = rng(737)
  for (const [x, y] of engines) {
    const start = x ? -1.52 : -0.48
    b.loft(
      [
        [start, 1.39, 1.29, y, x],
        [start + 0.17, 1.58, 1.43, y, x],
        [0.21, 1.56, 1.47, y, x],
      ],
      white,
      enamel
    )
    b.loft(
      [
        [start - 0.03, 1.23, 1.14, y, x],
        [start + 0.08, 1.27, 1.17, y, x],
      ],
      0x15171b
    )
    for (let i = -3; i <= 3; i++) b.box(x, y + i * 0.115, start - 0.043, 1.09, 0.025, 0.03, 0x46423d)
    b.tube(x, y, 1.21, 0.519, 2.61, 0x0a0b0d)
    b.tube(x, y, 0.084, 0.79, 0.29, white, enamel, 0.73)
    // Exposed dark service collar and fluted titanium pipe sleeves.
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        dx = Math.cos(a),
        dy = Math.sin(a)
      const depth = 0.56 + random() * 0.123
      const u = x + depth * dx,
        v = y + depth * dy,
        r = 0.019 + random() ** 2 * 0.069
      const pipeColor = [0x604c3d, 0x414649, 0x797775, 0x353539, 0xb0b0af][i % 5]
      b.tube(u, v, 0.615, r, 0.845, pipeColor)
      const coupler = 0.29 + random() * 0.43
      if (i % 3 !== 2) {
        b.tube(u, v, coupler, r * 1.45, 0.14, 0x9a917f)
        b.tube(u, v, coupler, r * 1.56, 0.061, 0x333139)
      }
      if (i % 4 === 0) {
        b.add(
          new T.BoxGeometry(0.155, 0.281, 0.244)
            .rotateZ(a)
            .translate(x + 0.634 * dx, y + 0.634 * dy, coupler),
          0x6d6d6b
        )
        b.add(
          new T.BoxGeometry(0.043, 0.23, 0.185).rotateZ(a).translate(x + 0.716 * dx, y + 0.716 * dy, coupler),
          0x323032
        )
        rod(
          b,
          [x + 0.72 * dx, y + 0.72 * dy, coupler],
          [x + 0.61 * Math.cos(a + 0.29), y + 0.61 * Math.sin(a + 0.29), 0.91],
          0.027,
          light
        )
      }
      b.add(
        new T.BoxGeometry(0.063, 0.123, 0.67).rotateZ(a).translate(x + 0.634 * dx, y + 0.634 * dy, 3.57),
        [0x938378, 0x6a5141, 0x443e46, 0x74594d, 0x302a25, 0x504247][Math.floor(random() * 6)]
      )
    }
    b.tube(x, y, 1.08, 0.76, 0.19, 0x81715f)
    b.tube(x, y, 2.19, 0.785, 2.08, white, enamel, 0.764)
    b.tube(x, y, 2.38, 0.79, 0.351, red, enamel)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      const rivet = (z: number, length: number, shade: number) =>
        b.add(
          new T.BoxGeometry(0.055, 0.11, length)
            .rotateZ(a)
            .translate(x + 0.775 * Math.cos(a), y + 0.775 * Math.sin(a), z),
          shade
        )
      rivet(1.345, 0.24, 0x928c83)
      rivet(1.36, 0.14, 0x504c47)
      rivet(2.99, 0.17, 0x9b9084)
    }
    // Abraded enamel beside break lines, soot around the rear flange.
    for (const [z, r] of [
      [1.156, 0.786],
      [2.206, 0.791],
      [2.555, 0.791],
      [3.075, 0.775],
    ]) {
      b.tube(x, y, z, r, 0.024, 0x7e7165)
      for (let k = 0; k < 16; k++) {
        const a = random() * Math.PI * 2
        const len = 0.021 + random() ** 3 * 0.158
        b.add(
          new T.BoxGeometry(0.018, 0.015 + random() * 0.044, len)
            .rotateZ(a)
            .translate(x + r * Math.cos(a), y + r * Math.sin(a), z - len * 0.46),
          k % 3 ? 0xa69a8a : light
        )
      }
    }
    b.tube(x, y, 3.165, 0.787, 0.13, 0x978878)
    b.tube(x, y, 3.59, 0.67, 0.79, 0x26252a, metal, 0.59)
    for (let i = 0; i < 3; i++) b.tube(x, y, 3.815 + i * 0.083, 0.663 - i * 0.018, 0.044, 0x837972)
    b.tube(x, y, 3.994, 0.548, 0.041, 0x13151e)
    b.tube(x, y, 4.019, 0.372, 0.032, new T.Color(0.08, 0.589, 3.2), glow)
    b.tube(x, y, 4.046, 0.271, 0.03, new T.Color(1.56, 2.68, 4.45), glow)
  }
  // Warm oxidized metal around each flange transitions to uneven blue-black
  // scorching on the exhaust petals. Keep the luminous cores independent.
  for (const mesh of b.groups.get(metal) ?? []) {
    const { position: p, color } = mesh.attributes
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i)
      if (z < 3.11) continue
      const fade = T.MathUtils.smoothstep(z, 3.25, 3.95)
      const streak = Math.sin(16 * p.getX(i) + 22 * p.getY(i))
      color.setXYZ(
        i,
        color.getX(i) * (1.21 + streak * 0.22 - 0.95 * fade),
        color.getY(i) * (0.86 + streak * 0.13 - 0.57 * fade),
        color.getZ(i) * (0.67 + streak * 0.17 - 0.12 * fade)
      )
    }
  }
  const ship = b.finish()
  // Integrate a Gaussian intensity profile across the projected plume,
  // widening the outer sheath and fading it independently from the core.
  const exhaust = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, boost: { value: 0 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 jet;
      void main(){
        jet = vec2(2.*uv.x-1., uv.y);
        vec4 eye = modelViewMatrix * vec4(0.,0.,jet.y,1.);
        vec3 lateral = cross(modelViewMatrix[2].xyz,eye.xyz);
        lateral /= max(length(lateral), .0001);
        eye.xyz += jet.x * lateral * (.675 + .22*jet.y);
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying vec2 jet;
      uniform float time;
      uniform float boost;
      void main(){
        float d = jet.y;
        float x = jet.x + .021*d*sin(41.*d-21.*time);
        float pressure = .88+.12*cos(25.*d-8.*time);
        float hot = exp(-10.*x*x) * pressure;
        float haze = exp(-4.8*x*x) * (1.-smoothstep(.78,1.,abs(x)));
        float fade = pow(max(0.,1.-d),1.81);
        vec3 color = hot*vec3(.046,.437,2.89) + haze*vec3(.003,.078,.566);
        gl_FragColor = vec4(color*(1.+boost*1.8),fade);
      }
    `,
  })
  exhaust.forceSinglePass = true
  const plumes = engines.map(([x, y]) => {
    const core = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 6), exhaust)
    core.frustumCulled = false
    core.position.set(x, y, 4)
    const flare = halo(new T.Color(0.003, 0.034, 0.32), 3)
    flare.position.set(x, y, 4.22)
    ship.add(core, flare)
    return { core, flare }
  })
  const hinge = new T.Group()
  if (parked) {
    const cover = lid.finish()
    hinge.position.set(0, 0.69, -0.05)
    cover.position.copy(hinge.position).negate()
    hinge.add(cover)
    ship.add(hinge)
    for (const { core, flare } of plumes) core.visible = flare.visible = false
    for (const part of ship.children) {
      if (part instanceof T.Mesh && part.material === glow) part.visible = false
    }
    const gear = new Yard(5)
    for (const [x,z] of [[0,-4.4],[-1.05,2.25],[1.05,2.25]]) {
      const y = x ? -0.95 : -0.44
      rod(gear, [x,y,z],[x,-1.9,z+0.15],0.106,grey)
      rod(gear, [x,y,z+0.62],[x,-1.7,z+0.14],0.057,light)
      rod(gear, [x,-1.39,z+0.1],[x,-1.87,z+0.15],0.14,dark)
      for (let i=0;i<5;i++) {
        const f = i*.2
        rod(gear,[x,-1.39-.48*f,z+.1+.05*f],[x,-1.44-.48*f,z+.106+.05*f],.166,i===0 ? light:grey)
      }
      for (const side of [-1,1]) {
        const at = x+side*.13
        rod(gear,[at,y,z-.26],[at,-1.61,z-.36],.053,grey)
        rod(gear,[at,-1.61,z-.36],[at,-1.84,z+.12],.051,light)
        gear.tube(at,-1.81,z+.22,.075,.2,dark)
      }
      gear.box(x,-1.92,z,0.48,0.16,1.12,grey)
      gear.box(x,-2.035,z,0.51,0.07,1.16,dark)
    }
    gear.box(0,0.81,-1.28,1.14,0.13,1.92,dark)
    gear.box(0,1.03,-0.65,0.76,0.54,0.18,0x514332)
    for (const side of [-1,1]) gear.box(side*0.58,0.91,-1.41,0.17,0.17,1.63,grey)
    ship.add(gear.finish())
    ship.traverse(m => { m.castShadow = m.receiveShadow = true })
  }
  return { ship, plumes, exhaust, hinge }
}

export function makeRaider() {
  const b = new Yard(13.5)
  const soot = 0x12151b,
    steel = 0x979899,
    pearl = 0xd1d0cb
  // Heights follow the convex armored skin. Break the crescent at the
  // gun trenches, so the guns stand proud between the two curved shells.
  const crown = (x: number, z: number) => {
    // Step the leading lip back across each gun recess, and carry a
    // shallow double curvature from that lip into a high shoulder.
    const wing = x > 7
    const lip = wing ? -5.55 + 0.415 * (x - 7.28) + 0.151 * (x - 7.28) ** 2 : -6.71 + 0.0407 * (x - 1.71) ** 2
    const chord = Math.max(0.001, (z - lip) / (6.5 - lip))
    const arch = Math.max(0.01, 4 * chord * (1 - chord)) ** 0.92
    const rise = wing ? 1.39 - 0.077 * (x - 7.25) ** 2 : 1.82 - 0.067 * (x - 4.04) ** 2
    return 0.048 + arch * rise
  }
  type Station = [z: number, inner: number, outer: number]
  const inner: Station[] = [
    [-6.71, 1.86, 2.11],
    [-6.56, 1.74, 3.84],
    [-6.18, 1.73, 5.35],
    [-5.86, 1.71, 6.14],
    [-5.57, 1.68, 6.17],
    [-5.05, 1.63, 6.21],
    [-4.3, 1.56, 6.25],
    [-3.3, 1.59, 6.33],
    [-2.3, 1.58, 6.38],
    [-1.21, 1.5, 6.44],
    [0, 1.47, 6.47],
    [1.03, 1.46, 6.49],
    [2, 1.47, 6.55],
    [3.9, 1.58, 6.61],
    [4.7, 1.7, 6.56],
    [5.23, 1.74, 5.93],
    [6.3, 1.84, 4.55],
  ]
  const outer: Station[] = [
    [-5.52, 7.28, 7.45],
    [-5.16, 7.29, 8.09],
    [-4.65, 7.31, 8.69],
    [-3.94, 7.31, 9.47],
    [-2.91, 7.33, 10.21],
    [-1.98, 7.35, 10.65],
    [-0.61, 7.34, 10.94],
    [0.79, 7.31, 10.92],
    [1.78, 7.28, 10.51],
    [2.92, 7.2, 9.76],
    [3.81, 7.15, 8.91],
    [4.6, 7.09, 7.83],
    [4.96, 7.07, 7.17],
  ]

  for (const sign of [-1, 1]) {
    // Variable cross-section, from the deep vertical slot wall
    // across the dome to the thin seam around the leading edge.
    function cheek(stations: Station[], stripe: boolean) {
      const vertices: number[] = [],
        indices: number[] = []
      const bands = [0, 0.06, 0.17, 0.31, 0.49, 0.62, 0.75, 0.83, 0.88, 0.93, 0.96, 1]
      const n = bands.length * 2
      for (const [z, x0, x1] of stations) {
        const offset = vertices.length / 3
        for (const side of [1, -1]) {
          for (const t of side === 1 ? bands : [...bands].reverse()) {
            const x = x0 + (x1 - x0) * t
            const bevel = stripe && t > 0.88 ? (t - 0.88) * 1.96 : 0
            const h = (side === 1 ? 1 : 0.61) * Math.max(0.046, crown(x, z) - bevel)
            vertices.push(sign * x, side * h, z)
            if (side === 1 && t === 1 && (stripe || z < -5.85)) vertices[vertices.length - 2] = 0.048
            if (side < 0 && t === 1 && (stripe || z < -5.85)) vertices[vertices.length - 2] = -0.039
          }
        }
        const face = (a: number, c: number, d: number) =>
          sign > 0 ? indices.push(a, c, d) : indices.push(a, d, c)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          if (offset) {
            face(offset - n + i, offset + i, offset + j)
            face(offset - n + i, offset + j, offset - n + j)
          }
          if (i > 0 && j > 0) {
            if (!offset) face(0, i, j)
            if (offset === (stations.length - 1) * n) face(offset, offset + j, offset + i)
          }
        }
      }
      const surface = new T.BufferGeometry()
      surface.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      surface.setIndex(indices)
      const finish = stripe ? satin : chrome
      b.add(surface, pearl, finish)
      // Darken the recess under the bridge and inside both gun channels.
      const plates = b.groups.get(finish)!.at(-1)!
      const { position: p, color, normal } = plates.attributes
      for (let i = 0; i < p.count; i++) {
        const x = Math.abs(p.getX(i)),
          z = p.getZ(i)
        // Smooth within each shell but retain the crisp edge of the trench.
        if (normal.getY(i) > 0.73 && (!stripe || x < 10.47)) {
          const dx = (crown(x - 0.01, z) - crown(x + 0.01, z)) / 0.02
          const dz = (crown(x, z - 0.01) - crown(x, z + 0.01)) / 0.02
          const n = Math.hypot(1, dx, dz)
          normal.setXYZ(i, (sign * dx) / n, 1 / n, dz / n)
        }
        const occlusion =
          0.92 * Math.exp(-3.6 * (x - 6.83) ** 2) + 0.84 * Math.exp(-1.6 * (x - 2) ** 2 - 0.027 * z * z)
        const gain =
          (1 - occlusion) *
          (1 - 0.62 * T.MathUtils.smoothstep(x, 10.12, 10.69)) *
          (0.63 + 0.31 * Math.exp(-0.29 * (z + 2.71) ** 2) + 0.06 * Math.cos(x * 2.7 + z * 0.2))
        color.setXYZ(i, color.getX(i) * gain, color.getY(i) * gain, color.getZ(i) * gain)
      }
    }
    cheek(inner, false)
    cheek(outer, true)
    // Black tapering livery and a vermilion pinstripe, following skin curvature.
    function ribbon(
      z0: number,
      z1: number,
      lo: (z: number) => number,
      hi: (z: number) => number,
      color: number,
      dy: number
    ) {
      const vertices: number[] = [],
        indices: number[] = []
      for (let i = 0; i <= 28; i++) {
        const z = T.MathUtils.lerp(z0, z1, i / 28)
        for (const x of [lo(z), hi(z)]) vertices.push(sign * x, crown(x, z) + dy, z)
        const k = 2 * i
        if (i)
          indices.push(
            ...(sign > 0 ? [k - 2, k, k + 1, k - 2, k + 1, k - 1] : [k - 2, k + 1, k, k - 2, k - 1, k + 1])
          )
      }
      const strip = new T.BufferGeometry()
      strip.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      strip.setIndex(indices)
      b.add(strip, color, enamel)
    }
    const boundary = (z: number) => 7.78 + 0.074 * (z + 4.76)
    const lip = (z: number) => 7.94 + 0.205 * (z + 4.76)
    ribbon(
      -4.88,
      2.74,
      (z) => boundary(z) - 0.048,
      (z) => lip(z) + 0.048,
      0xba3d25,
      0.009
    )
    ribbon(-4.82, 2.65, boundary, lip, soot, 0.023)
    ribbon(
      -6.07,
      3.44,
      (z) => 4.34 + 0.062 * z,
      (z) => 4.39 + 0.062 * z,
      0x666464,
      0.021
    )
    const contour = (x0: number, z0: number, x1: number, z1: number, r: number, color: number) => {
      rod(b, [x0 * sign, crown(x0, z0) + 0.026, z0], [x1 * sign, crown(x1, z1) + 0.026, z1], r, color, enamel)
    }
    // Stencilled rings follow the skin, including the bowed outer edge.
    // Draw the outlines as thin ribbons, without raised rod sides.
    for (const size of [1, 0.66]) {
      const pts = [
        [0, -0.79],
        [0.39, -0.26],
        [0.39, 0.26],
        [0, 0.79],
        [-0.39, 0.26],
        [-0.39, -0.26],
      ]
      const trace: number[] = []
      const point = (i: number, k: number) => {
        const [u, v] = pts[i % pts.length]
        const x = 9.92 + u * (size + 0.073 * k),
          z = -0.7 + v * (size + 0.057 * k)
        return [x * sign, crown(x, z) + 0.008, z]
      }
      for (let i = 0; i < pts.length; i++) {
        const a = point(i, 1),
          b = point(i, -1),
          c = point(i + 1, 1),
          d = point(i + 1, -1)
        if (sign === 1) trace.push(...a, ...b, ...c, ...b, ...d, ...c)
        else trace.push(...a, ...c, ...b, ...b, ...c, ...d)
      }
      const stencil = new T.BufferGeometry()
      stencil.setAttribute('position', new T.Float32BufferAttribute(trace, 3))
      b.add(stencil, 0x225644, enamel)
    }
    for (const x of [5.24, 5.69, 7.57]) {
      for (const z of [-1.18, 1.56]) {
        const y = crown(x, z)
        b.box(x * sign, y + 0.01, z, 0.28, 0.057, 0.48, grey)
        b.box(x * sign, y + 0.044, z, 0.23, 0.072, 0.36, light, chrome)
      }
    }
    for (let i = 0; i < 6; i++) contour(5.5, 2.09 + i * 0.32, 5.52, 2.23 + i * 0.32, 0.08, steel)
    contour(6, 1.23, 6.53, 1.74, 0.033, dark)
    // Recessed longitudinal dark channel, linked at the back.
    const x = 6.87 * sign
    b.loft(
      [
        [-3.6, 0.94, 0.36, 0, x],
        [-1.1, 1.24, 0.8, 0, x],
        [3.91, 1.7, 0.96, 0, x],
        [4.63, 1.51, 0.49, 0, x],
      ],
      soot
    )
    b.tube(x, 0.28, -0.65, 0.217, 6.68, dark)
    b.tube(x, 0.296, -3.1, 0.302, 1.81, steel, chrome, 0.25)
    b.tube(x, 0.296, -4.07, 0.269, 0.35, dark, metal, 0.328)
    for (let i = 0; i < 5; i++) b.tube(x, 0.296, -3.95 + i * 0.19, 0.332, 0.054, light, chrome)
    b.tube(x, 0.296, -4.88, 0.115, 1.45, dark)
    b.tube(x, 0.296, -5.56, 0.146, 0.36, steel, chrome)
    b.tube(x, 0.296, -5.75, 0.098, 0.045, ruby, glow)
    for (let i = 0; i < 7; i++) b.box(x, 0.413, -1.66 + i * 0.65, 0.88, 0.18, 0.18, grey)

    // Engine decks, stepped exhaust shutters, and twin glowing rear ports.
    const bay = sign * 3.69
    b.loft(
      [
        [3.36, 4.54, 1.43, 0.21, bay],
        [4.2, 4.42, 2, 0.11, bay],
        [6.61, 3.72, 1.43, 0.09, bay],
      ],
      steel,
      chrome
    )
    for (let j = 0; j < 4; j++) {
      const z = 4.32 + j * 0.59
      b.loft(
        [
          [z, 4.22 - j * 0.1, 2.12 - j * 0.13, 0.11, bay],
          [z + 0.36, 4.17 - j * 0.1, 1.98 - j * 0.13, 0.12, bay],
        ],
        pearl,
        chrome
      )
    }
    b.box(bay, 0.13, 6.63, 3.71, 1.53, 0.42, dark)
    b.box(bay, 0.13, 6.86, 3.39, 0.97, 0.13, soot)
    for (let j = -1; j <= 1; j++) b.box(bay, 0.13 + j * 0.24, 6.94, 3.2, 0.145, 0.19, amber, glow)
    // Twin spherical weapon blisters and exposed engine couplers.
    const bx = sign * 1.72
    b.add(new T.CylinderGeometry(0.77, 0.84, 0.32, 20).translate(bx, 1.85, 2.13), grey)
    b.add(new T.SphereGeometry(0.761, 32, 16).scale(1, 0.75, 1).translate(bx, 2, 2.13), pearl, chrome)
    b.add(new T.CylinderGeometry(0.39, 0.42, 0.084, 18).translate(bx, 2.51, 2.13), dark)
    b.add(new T.CylinderGeometry(0.25, 0.28, 0.09, 18).translate(bx, 2.53, 2.13), steel, chrome)
    b.tube(bx, 1.93, 3.21, 0.184, 1.49, dark)
    for (let j = 0; j < 7; j++) b.tube(bx, 1.93, 2.7 + j * 0.17, 0.237, 0.068, steel, chrome)
  }

  b.loft(
    [
      [-6.93, 4.27, 0.79, 0.03],
      [-6.32, 4.49, 1.23, 0.16],
      [-3.64, 5.47, 2.53, 0.31],
      [-1.52, 5.87, 3.41, 0.44],
      [1.21, 5.44, 3.32, 0.4],
      [4.56, 5.12, 2.93, 0.14],
      [6.32, 4.69, 1.39, 0.05],
    ],
    steel,
    chrome
  )
  // Inset black trapezoid across the sloping front of the raised bridge.
  b.loft(
    [
      [-6.46, 3.33, 0.43, 0.71],
      [-2.41, 4.9, 1.78, 1.53],
      [-1.88, 4.78, 1.69, 1.54],
    ],
    0x101219
  )
  for (let i = 0; i < 10; i++) {
    const t = i / 10
    const height = 1.005 + 1.487 * t,
      z = -6.24 + 4.05 * t,
      width = 3.28 + t * 1.28
    if (i < 7) {
      b.box(0, height, z, width, 0.076, 0.164, 0x18191e)
      b.box(0, height + 0.032, z - 0.074, width, 0.017, 0.044, 0x4c4b4b)
    } else {
      // Deep overlapping visors above the smoked, subdivided windscreen.
      b.box(0, height - 0.019, z, width, 0.149, 0.327, 0x252629)
      b.add(
        new T.BoxGeometry(width, 0.053, 0.252).rotateX(-0.25).translate(0, height + 0.086, z - 0.115),
        steel,
        enamel
      )
      b.box(0, height + 0.059, z - 0.233, width, 0.044, 0.054, light)
    }
  }
  for (const u of [-1, -0.37, 0.37, 1])
    rod(b, [u * 1.53, 0.971, -6.46], [u * 2.26, 2.56, -2.31], 0.064, pearl, enamel)
  for (const s of [-1, 1]) {
    b.loft(
      [
        [-6.49, 0.36, 0.48, 0.496, s * 1.735],
        [-5.72, 0.53, 0.72, 0.686, s * 1.83],
        [-3.8, 0.85, 1.13, 1.219, s * 2.202],
        [-3.61, 0.984, 1.27, 1.327, s * 2.32],
        [-2.36, 1.021, 1.14, 1.845, s * 2.33],
        [-1.14, 0.78, 1.07, 1.84, s * 2.36],
      ],
      steel,
      enamel
    )
    b.tube(s * 1.86, 0.025, -6.915, 0.158, 0.205, soot)
    b.tube(s * 1.86, 0.025, -7.016, 0.084, 0.041, grey, chrome)
    b.tube(s * 1.86, 0.025, -7.044, 0.058, 0.025, dark)
    b.tube(s * 1.15, 2.24, -0.49, 0.24, 2.39, grey, chrome)
    for (let i = 0; i < 5; i++) b.box(s * 1.94, 2.17, -1.81 + i * 0.48, 0.68, 0.31, 0.32, steel, chrome)
    for (let i = 0; i < 6; i++) b.box(s * (0.22 + 0.24 * i), 2.37, -1.95, 0.19, 0.16, 0.64, light, chrome)
  }
  const fittings = rng(657)
  // Plumbing under the armored upper engine shroud.
  for (const side of [-1, 1]) {
    const x = side * 1.23
    b.box(x, 2.24, 0.02, 0.92, 0.39, 3.16, 0x242324)
    b.tube(x, 2.44, 0.21, 0.143, 2.83, steel)
    for (let k = 0; k < 7; k++) {
      b.tube(x, 2.44, -0.68 + k * 0.307, 0.186, 0.083, k % 2 ? grey : light)
      const z = -1.25 + k * 0.368
      const height = 0.08 + fittings() * 0.14
      b.box(side * 1.54, 2.44, z, 0.153, height, 0.24, k % 3 ? steel : grey)
      if (fittings() > 0.52) b.box(side * 1.54, 2.455 + height / 2, z, 0.092, 0.069, 0.138, dark)
      if (k % 2 === 0) {
        rod(b, [side * 1.69, 2.29, z + 0.18], [x, 2.612, z], 0.048, steel, chrome)
        b.box(x, 2.599, z, 0.144, 0.092, 0.119, k % 4 ? grey : light)
      }
    }
    rod(b, [side * 0.83, 2.54, -0.81], [side * 0.83, 2.54, 2.02], 0.076, 0x4e4b49)
    rod(b, [side * 0.83, 2.54, 2.02], [side * 0.83, 1.64, 3.43], 0.076, 0x4e4b49)
    const u = side * 3.07
    b.add(new T.CylinderGeometry(0.34, 0.41, 0.17, 18).translate(u, 1.589, 2.39), dark)
    b.add(new T.CylinderGeometry(0.274, 0.274, 0.097, 18).translate(u, 1.702, 2.39), light, chrome)
    b.add(new T.CylinderGeometry(0.17, 0.2, 0.06, 18).translate(u, 1.772, 2.39), grey)
  }
  b.box(0, 2.13, 0.39, 1.76, 0.39, 3.85, dark)
  b.box(0, 2.48, 0.76, 1.56, 0.24, 2.61, dark)
  for (let k = 0; k < 9; k++) b.box(0, 2.61, 0.42 + k * 0.18, 1.39, 0.104, 0.112, k % 3 ? 0x646569 : steel)
  b.box(0, 2.61, -0.316, 0.93, 0.162, 0.91, grey)
  for (let k = -2; k <= 2; k++) b.box(k * 0.15, 2.7, -0.376, 0.067, 0.051, 0.7, dark)
  for (let j = -3; j <= 3; j++) b.box(j * 0.24, 2.39, 0.51, 0.172, 0.19, 3.26, j % 2 ? steel : grey, chrome)
  b.box(0, 0.08, -6.938, 3.45, 0.617, 0.157, soot)
  b.box(0, 0.1, -7.028, 3.25, 0.108, 0.035, 0xb90003, glow)
  b.box(0, 0.449, -6.91, 3.67, 0.141, 0.444, grey, enamel)
  b.box(0, -0.386, -6.81, 2.15, 0.29, 0.435, steel, enamel)
  for (let i = -2; i <= 2; i++) b.box(i * 0.31, -0.552, -6.53, 0.218, 0.36, 0.69, grey)
  const ship = b.finish()
  const eye = new T.Group()
  eye.name = 'scanner'
  eye.position.set(0, 0.106, -7.066)
  const lightCore = new T.Mesh(
    new T.PlaneGeometry(0.093, 0.059),
    new T.MeshBasicMaterial({
      color: new T.Color(6, 0.13, 0.005),
      side: T.DoubleSide,
    })
  )
  const scannerGlow = halo(new T.Color(1.71, 0.008, 0.002), 0.343, 0.236)
  scannerGlow.position.z = -0.037
  eye.add(lightCore, scannerGlow)
  eye.scale.set(5.7, 2.4, 1)
  ship.add(eye)
  return ship
}

export { Yard, metal, glow, dark, grey, cyan, amber, ruby }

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
