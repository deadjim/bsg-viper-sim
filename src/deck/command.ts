import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rng } from '../models'
import type { Room } from './kit'
import { face, print, crt, briefing, insignia, servicePanel } from './commandDisplays'

type Finish = Parameters<Room['mat']>[0]
type XYZ = [number, number, number]
const sides = [-1, 1],
  pi = Math.PI
const putty = 0xaba99f,
  shell = 0x787e7b,
  blue = 0x8c9dad,
  graphite = 0x34373a,
  warm = 0xffdaa7
const orange = 0xb65631
const ao = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: print(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 60)
    g.addColorStop(0, '#000e')
    g.addColorStop(0.53, '#0007')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }),
})
function contact(g: T.Group, x: number, z: number, w: number, d: number, y = 0) {
  face(g, x, y + 0.009, z, w, d, ao, -pi / 2)
}

function cable(r: Room, g: T.Group, points: XYZ[], radius: number, mat: Finish, closed = false) {
  const path = new T.CatmullRomCurve3(
    points.map((v) => new T.Vector3(...v)),
    closed,
  )
  const mesh = new T.Mesh(new T.TubeGeometry(path, points.length * 3, radius, 8, closed), r.mat(mat))
  g.add(mesh)
  return mesh
}

function band(
  r: Room,
  g: T.Group,
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  mat: Finish,
  angle = 0,
  arc = 2 * pi,
) {
  const m = new T.Mesh(
    new T.TorusGeometry(radius, thickness, 8, Math.max(12, Math.round(10 * arc)), arc),
    r.mat(mat),
  )
  m.position.set(x, y, z)
  m.rotation.order = 'YXZ'
  m.rotation.set(-pi / 2, angle, 0)
  g.add(m)
  return m
}

function disk(
  r: Room,
  g: T.Group,
  x: number,
  y: number,
  z: number,
  inner: number,
  outer: number,
  mat: Finish,
  angle = 0,
  arc = 2 * pi,
) {
  const m = new T.Mesh(
    new T.RingGeometry(inner, outer, Math.max(16, Math.round(16 * arc)), 1, angle, arc),
    r.mat(mat),
  )
  m.rotation.x = -pi / 2
  m.position.set(x, y, z)
  g.add(m)
}

const weave = print(256, 256, (c) => {
  const cloth = c.createImageData(256, 256)
  const rand = rng(4)
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const t = 194 + rand() * 53 + Math.sin((x + y) * 1.7) * 10
      const index = (256 * y + x) * 4
      cloth.data[index] = cloth.data[index + 1] = cloth.data[index + 2] = t
      cloth.data[index + 3] = 255
    }
  c.putImageData(cloth, 0, 0)
  const edge = c.createRadialGradient(128, 128, 64, 128, 128, 179)
  edge.addColorStop(0, '#452b1500')
  edge.addColorStop(1, '#35190988')
  c.fillStyle = edge
  c.fillRect(0, 0, 256, 256)
})
function fabric(color: number) {
  return new T.MeshStandardMaterial({
    color,
    map: weave,
    bumpMap: weave,
    bumpScale: 0.0014,
    roughness: 0.96,
  })
}
const cloth = fabric(0x7b6068),
  rust = fabric(0xbb5d39),
  brown = fabric(0x94644b)

// Sewn upholstery with a narrow waist, rounded shoulders and swept side
// bolsters. Fabric grain follows each panel around the back rather than
// projecting separately onto six faces.
const cushions = new Map<boolean, T.BufferGeometry>()
function seatBack(r: Room, g: T.Group, cover: Finish, club = false) {
  let shell = cushions.get(club)
  if (!shell) {
    // elevation, half width, depth, fore/aft shift
    const shape = club
      ? [
          [-0.019, 0.112, 0.016, 0.016],
          [0.013, 0.199, 0.047, 0],
          [0.049, 0.238, 0.072, 0],
          [0.117, 0.245, 0.079, 0.003],
          [0.251, 0.239, 0.081, 0.001],
          [0.404, 0.227, 0.077, 0],
          [0.466, 0.218, 0.072, -0.013],
          [0.495, 0.193, 0.048, -0.012],
          [0.513, 0.154, 0.026, -0.012],
          [0.517, 0.001, 0.001, -0.012],
        ]
      : [
          [-0.011, 0.153, 0.045, 0],
          [0.031, 0.251, 0.078, 0],
          [0.128, 0.282, 0.089, 0.014],
          [0.273, 0.266, 0.084, 0.011],
          [0.427, 0.28, 0.091, -0.004],
          [0.583, 0.309, 0.105, -0.005],
          [0.703, 0.293, 0.111, -0.002],
          [0.762, 0.262, 0.102, 0.012],
          [0.797, 0.218, 0.071, 0.018],
          [0.817, 0.167, 0.043, 0.02],
          [0.823, 0.001, 0.001, 0.02],
        ]
    const points: number[] = [],
      uv: number[] = [],
      tri: number[] = []
    const curve = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), 0.553)
    const N = 20
    shape.forEach(([y, w, d, shift], row) => {
      for (let k = 0; k <= N; k++) {
        const a = (k * 2 * pi) / N
        const x = curve(Math.sin(a)),
          z = curve(Math.cos(a))
        const edge = Math.pow(Math.abs(x), 3.5) * Math.min(1, w / 0.19)
        points.push(x * w, y, z * d + shift - edge * (club ? 0.067 : 0.083))
        uv.push(k / N, y / (club ? 0.52 : 0.823))
        if (row > 0 && k > 0) {
          const at = row * (N + 1) + k
          tri.push(at - N - 2, at - N - 1, at, at - N - 2, at, at - 1)
        }
      }
    })
    shell = new T.BufferGeometry()
    shell.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    shell.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    shell.setIndex(tri)
    shell.computeVertexNormals()
    cushions.set(club, shell)
  }
  g.add(new T.Mesh(shell, r.mat(cover)))
  if (club) {
    for (const s of sides) {
      cable(
        r,
        g,
        [
          [s * 0.211, 0.034, 0.02],
          [s * 0.221, 0.209, 0.023],
          [s * 0.21, 0.404, 0.017],
          [s * 0.167, 0.491, 0.011],
          [0, 0.508, 0.021],
        ],
        0.0046,
        brown,
      )
    }
    return
  }
  const piping = 0x56382e
  for (const s of sides) {
    cable(
      r,
      g,
      [
        [s * 0.214, 0.052, 0.044],
        [s * 0.226, 0.28, 0.052],
        [s * 0.242, 0.538, 0.052],
        [s * 0.233, 0.701, 0.071],
        [s * 0.178, 0.781, 0.08],
        [0, 0.803, 0.081],
      ],
      0.0059,
      piping,
    )
    r.cyl(0.223 * s, 0.355, 0.063, 0.018, 0.019, 'brass', 8, g).rotation.x = pi / 2
  }
  for (const y of [0.2, 0.414, 0.584]) {
    for (const s of sides) r.cyl(s * 0.107, y, 0.093, 0.015, 0.012, brown, 8, g).rotation.x = pi / 2
  }
}

function partitionShape() {
  const shape = new T.Shape()
  // In side elevation, the high forward edge tapers beside the pilot
  // and kicks back towards the console at shin height.
  shape.moveTo(0.31, 0.015)
  shape.lineTo(0.38, 1.117)
  shape.lineTo(0.282, 1.235)
  shape.lineTo(-0.32, 1.087)
  shape.lineTo(-0.88, 0.811)
  shape.lineTo(-0.672, 0.538)
  shape.lineTo(-0.201, 0.408)
  shape.lineTo(-0.16, 0.019)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.061,
    bevelSize: 0.014,
    bevelThickness: 0.011,
    bevelSegments: 2,
  })
  const p = geo.attributes.uv
  for (let j = 0; j < p.count; j++) p.setXY(j, p.getX(j) * 0.64, p.getY(j) * 0.64)
  return geo
}
let partition: T.ExtrudeGeometry | undefined
function trainingPartition(r: Room, g: T.Group, side: number) {
  const panel = new T.Mesh((partition ??= partitionShape()), r.mat(blue))
  panel.rotation.y = pi / 2
  panel.position.set(-side * 0.631 - 0.031, 0, 0)
  const high = Math.abs(g.position.x) < 2 || Math.abs(g.position.x) > 4.25
  const rise = high ? 1.19 : 1.06
  panel.scale.y = rise
  const strip = r.group(-side * 0.631, 0, 0, 0, g)
  strip.scale.y = rise
  // Brass edging follows the sloping upper lip of each aisle partition.
  cable(
    r,
    strip,
    [
      [0, 1.135, -0.368],
      [0, 1.232, -0.279],
      [0, 1.092, 0.317],
      [0, 0.813, 0.88],
    ],
    0.019,
    high ? 'steel' : graphite,
  )
  if (high) {
    r.box(0, 0.744, 0.589, 0.092, 0.085, 0.318, graphite, 0.014, strip).rotation.x = 0.436
    r.cyl(0, 0.779, 0.595, 0.023, 0.105, 'brass', 8, strip).rotation.z = pi / 2
  }
  g.add(panel)
  const cheek = r.group(-side * 0.631, 0.697, 0.72, pi / 2, g)
  for (const t of sides) {
    r.box(0, 0.086, t * 0.046, 0.18, 0.037, 0.01, 'steel', 0.004, cheek)
    for (let k = 0; k < 3; k++)
      r.cyl(0.076 * (k - 1), 0.088, t * 0.054, 0.011, 0.009, 'dark', 6, cheek).rotation.x = pi / 2
  }
}

// The commander's seat has a wraparound cushion and sewn piping over
// the side bolsters, with the metal seat frame just visible from behind.
function headrest(r: Room, back: T.Group, cover: Finish) {
  const pad = new RoundedBoxGeometry(0.635, 0.264, 0.238, 4, 0.112)
  const p = pad.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    p.setZ(i, p.getZ(i) - x * x * 0.78)
    p.setY(i, p.getY(i) - x * x * 0.27)
  }
  pad.computeVertexNormals()
  const cushion = new T.Mesh(pad, r.mat(cover))
  cushion.position.set(0, 0.91, 0.021)
  back.add(cushion)
  for (const s of sides) {
    const wing = new T.Mesh(new RoundedBoxGeometry(0.121, 0.611, 0.223, 3, 0.052), r.mat(cover))
    wing.position.set(s * 0.28, 0.568, -0.064)
    wing.rotation.y = 0.425 * s
    back.add(wing)
    cable(
      r,
      back,
      [
        [s * 0.295, 0.35, 0.043],
        [s * 0.297, 0.612, 0.059],
        [s * 0.273, 0.774, 0.034],
        [s * 0.158, 0.79, 0.092],
        [0, 0.802, 0.111],
      ],
      0.006,
      graphite,
    )
    r.cyl(s * 0.17, 0.733, 0.059, 0.019, 0.23, 'chrome', 10, back)
    r.box(s * 0.16, 0.66, 0.091, 0.085, 0.032, 0.037, 'brass', 0.01, back)
  }
  for (const j of [-1, 1]) {
    const seam: XYZ[] = []
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.044
      seam.push([x, 0.91 + j * 0.082 - x * x * 0.27, 0.109 - x * x * 0.78])
    }
    cable(r, back, seam, 0.0047, 0x593e33)
  }
}

function swivel(r: Room, g: T.Group, cover: Finish, command = false, training = false) {
  const tall = command ? 1.48 : 1.26
  contact(g, 0, 0, 1.26, 1.14)
  r.cyl(0, 0.034, 0, 0.31, 0.056, 'dark', 20, g)
  r.cyl(0, 0.24, 0, 0.078, 0.4, 'chrome', 12, g)
  r.cyl(0, 0.35, 0, 0.128, 0.125, graphite, 12, g)
  r.box(0, 0.404, 0, 0.56, 0.086, 0.51, graphite, 0.043, g)
  r.box(0, 0.49, 0, 0.612, 0.151, 0.539, cover, 0.062, g)
  const back = r.group(0, 0.44, 0.223, 0, g)
  back.rotation.x = 0.115
  if (training) {
    seatBack(r, back, cover)
    for (const side of sides) {
      for (let row = 0; row < 3; row++) {
        r.cyl(side * 0.123, 0.204 + row * 0.154, 0.087, 0.013, 0.012, graphite, 8, back).rotation.x = pi / 2
      }
      cable(
        r,
        back,
        [
          [side * 0.204, 0.12, 0.068],
          [side * 0.212, 0.42, 0.071],
          [side * 0.16, 0.629, 0.076],
        ],
        0.005,
        0x5e3a2c,
      )
    }
    r.box(0, 0.719, -0.065, 0.403, 0.172, 0.165, cover, 0.061, back)
    r.box(0, 0.598, 0.103, 0.272, 0.086, 0.023, graphite, 0.01, back)
    r.box(0, 0.59, 0.116, 0.148, 0.019, 0.009, 'brass', 0.004, back)
    for (const side of sides) {
      r.box(side * 0.271, 0.248, -0.099, 0.068, 0.384, 0.129, rust, 0.029, back)
      r.box(side * 0.302, 0.624, 0, 0.053, 0.263, 0.087, 'chrome', 0.02, g)
      r.box(side * 0.302, 0.746, -0.064, 0.087, 0.066, 0.315, cover, 0.027, g)
    }
    return
  }
  seatBack(r, back, cover)
  r.box(0, 0.33, -0.068, 0.51, 0.652, 0.144, cover, 0.058, back)
  if (!command) r.box(0, tall - 0.548, -0.04, 0.52, 0.229, 0.197, cover, 0.083, back)
  for (const i of sides) {
    if (!command)
      r.box(0.274 * i, 0.401, -0.089, 0.121, 0.757, 0.191, cover, 0.058, back).rotation.y = 0.31 * i
    r.box(i * 0.32, 0.604, 0, 0.054, 0.326, 0.14, graphite, 0.02, g)
    r.box(i * 0.32, 0.734, -0.036, 0.113, 0.09, 0.467, cover, 0.04, g)
    r.box(i * 0.32, 0.688, -0.036, 0.094, 0.02, 0.446, 'chrome', 0.006, g)
    if (command) {
      r.box(i * 0.355, 0.61, -0.088, 0.125, 0.49, 0.471, putty, 0.045, g)
      r.box(i * 0.355, 0.855, -0.06, 0.129, 0.038, 0.414, graphite, 0.009, g)
      for (let k = 0; k < 5; k++)
        r.box(
          i * 0.355,
          0.878,
          -0.21 + 0.06 * k,
          0.069,
          0.021,
          0.039,
          k === 2 ? r.glow(warm, 2) : 'steel',
          0,
          g,
        )
    }
  }
  if (command) {
    headrest(r, back, cover)
    r.box(0, 0.738, 0.124, 0.524, 0.027, 0.018, 'brass', 0, back)
    r.sign('COMMAND', 0, 0.569, 0.105, 0.33, 0.069, '#302a2c', '#f5dfaa', back)
  }
}

const service = [0, 1, 2, 3].map(servicePanel)
const keys = new T.MeshStandardMaterial({
  map: print(512, 256, (c) => {
    c.fillStyle = '#2a2a26'
    c.fillRect(0, 0, 512, 256)
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 14; x++) {
        const l = x * 36 + 4,
          t = y * 49 + 6
        if (y === 4 && x > 4 && x < 10) continue
        const w = y === 4 && x === 4 ? 210 : 32
        c.fillStyle = '#5e5751'
        c.fillRect(l, t, w, 42)
        c.fillStyle = x > 11 ? '#96836d' : '#b0aea2'
        c.fillRect(l, t, w, 35)
        c.fillStyle = '#2c2d29'
        c.font = 'bold 16px monospace'
        c.fillText(String.fromCharCode(65 + ((x + 6 * y) % 26)), l + 10, t + 21)
      }
  }),
  roughness: 0.68,
})
keys.bumpMap = keys.map
keys.bumpScale = 0.003

// Convex glass face with pinched corners just inside the dark bezel.
function tubeFace(g: T.Group, x: number, y: number, z: number, w: number, h: number, m: T.Material) {
  const surface = new T.PlaneGeometry(w, h, 10, 8)
  const p = surface.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (2 * p.getX(i)) / w,
      v = (2 * p.getY(i)) / h
    p.setXYZ(
      i,
      p.getX(i) * (1 - 0.061 * v ** 6),
      p.getY(i) * (1 - 0.068 * u ** 6),
      0.055 * w * (1 - u * u) * (1 - v * v),
    )
  }
  const tube = new T.Mesh(surface, m)
  tube.position.set(x, y, z)
  g.add(tube)
}
function consoleBank(r: Room, g: T.Group, w: number, display: T.Material, joystick = false, station = 0) {
  const black = 'dark'
  r.box(0, 0.433, -0.135, w - 0.16, 0.85, 0.478, shell, 0.042, g)
  r.box(0, 0.11, -0.04, w - 0.09, 0.181, 0.714, graphite, 0.028, g)
  r.box(0, 0.808, 0.047, w, 0.14, 0.914, shell, 0.046, g)
  r.box(0, 0.888, 0.057, w - 0.008, 0.042, 0.899, putty, 0.018, g)
  r.box(0, 1.091, -0.211, w - 0.075, 0.533, 0.407, shell, 0.031, g)
  r.box(0, 0.263, -0.384, w - 0.322, 0.243, 0.031, 'dark', 0.004, g)
  for (let k = 0; k < 5; k++) r.box(0, 0.172 + k * 0.044, -0.402, w - 0.357, 0.021, 0.016, shell, 0, g)

  const offset = station === 1 ? -0.252 : station === 2 ? 0.24 : 0
  const inset = r.group(offset, 1.215, -0.054, 0, g)
  inset.rotation.x = station === 1 ? -0.236 : -0.162
  if (station === 1 || station === 2) {
    inset.rotation.y = offset > 0 ? -0.123 : 0.123
    inset.scale.set(1.13, 1.22, 1.15)
    inset.position.y += 0.075
  }
  const ivory = 0xc6bda7
  if (station === 3) {
    r.box(0, 0, 0.022, 0.754, 0.531, 0.343, putty, 0.035, inset)
    face(inset, 0, 0.031, 0.204, 0.654, 0.341, service[1])
    for (let k = 0; k < 8; k++)
      r.cyl(
        (k - 3.5) * 0.077,
        -0.189,
        0.215,
        0.023,
        0.041,
        k % 2 === 0 ? 'chrome' : 'dark',
        8,
        inset,
      ).rotation.x = pi / 2
  } else {
    r.box(0, 0.005, -0.046, 0.759, 0.596, 0.407, ivory, 0.058, inset)
    r.box(0, 0, 0.143, 0.626, 0.467, 0.048, black, 0.023, inset)
    for (const i of sides) {
      for (const j of sides)
        r.cyl(i * 0.339, j * 0.227, 0.297, 0.014, 0.012, 'steel', 8, inset).rotation.x = pi / 2
      r.box(i * 0.333, 0, 0.211, 0.083, 0.549, 0.175, ivory, 0.024, inset)
      r.box(i * 0.292, 0, 0.189, 0.022, 0.448, 0.059, graphite, 0.006, inset)
    }
    tubeFace(inset, 0, 0, 0.172, 0.569, 0.425, display)
    // Recessed black liner and a formed upper hood cast a lip shadow.
    r.box(0, 0.225, 0.255, 0.604, 0.021, 0.187, graphite, 0.008, inset)
    for (const side of sides) {
      r.box(side * 0.301, 0, 0.26, 0.028, 0.475, 0.171, graphite, 0.011, inset)
      r.box(side * 0.337, 0, 0.319, 0.075, 0.557, 0.082, ivory, 0.023, inset)
    }
    r.box(0, 0.268, 0.177, 0.757, 0.074, 0.355, ivory, 0.025, inset)
    r.box(0, -0.261, 0.185, 0.743, 0.078, 0.241, ivory, 0.023, inset)
    r.box(0, -0.26, 0.307, 0.498, 0.027, 0.006, graphite, 0, inset)
    for (let k = 0; k < 5; k++)
      r.cyl(
        -0.149 + k * 0.044,
        -0.26,
        0.311,
        0.008,
        0.008,
        k === 3 ? r.glow(0xffc365, 1.42) : 'brass',
        8,
        inset,
      ).rotation.x = pi / 2
  }
  const keyboard = r.group(offset, 0.935, 0.345, 0, g)
  keyboard.rotation.x = 0.115
  r.box(0, 0, 0, 0.544, 0.05, 0.252, 0xbdb8a8, 0.015, keyboard)
  face(keyboard, 0, 0.027, 0, 0.484, 0.223, keys, -pi / 2)
  const seq = [r.glow(0xe96d36, 1.45), r.glow(0x99efe1, 1.45), black, r.glow(0xffdb80, 2.34), black, black]
  for (const i of sides) {
    r.box(i * w * 0.41, 0.585, 0.11, 0.088, 0.63, 0.653, putty, 0.03, g)
    const panel = r.group((i * (w + 0.69)) / 4 + offset * 0.5, 1.13, 0.097, 0, g)
    panel.rotation.x = -0.39
    const width = (w - 0.878) * 0.5 - offset * i
    r.box(0, 0, 0, width, 0.426, 0.143, shell, 0.019, panel)
    r.box(0, 0, 0.072, width - 0.04, 0.345, 0.012, graphite, 0.004, panel)
    if (width > 0.588) {
      face(panel, 0, 0.009, 0.083, width - 0.079, 0.309, service[station])
      const auxiliary = r.group(panel.position.x, 0.922, 0.362, 0, g)
      r.box(0, 0, 0, width - 0.085, 0.042, 0.205, graphite, 0.009, auxiliary)
      for (let k = 0; k < 6; k++) {
        r.box(
          ((k - 2.5) * (width - 0.167)) / 6,
          0.029,
          0,
          0.057,
          0.022,
          0.079,
          k % 3 === 0 ? r.glow(0xff8953, 1.62) : 'steel',
          0.006,
          auxiliary,
        )
      }
      continue
    }
    for (let k = 0; k < 10; k++) {
      const x = (((k % 5) - 2) * (width - 0.1)) / 5,
        y = k < 5 ? 0.078 : -0.023
      r.box(
        x,
        y,
        0.09,
        (width - 0.12) / 6,
        0.049,
        0.019,
        seq[(k + station + (i === 1 ? 1 : 3)) % 6] as Finish,
        0,
        panel,
      )
    }
    r.box(0, -0.116, 0.095, width * 0.66, 0.041, 0.057, black, 0.01, panel)
    face(panel, 0, 0.138, 0.083, width - 0.065, 0.061, service[i > 0 ? 3 : 1])
    for (let j = 0; j < 3; j++)
      r.cyl((j - 1) * (width - 0.152) * 0.25, -0.116, 0.126, 0.017, 0.019, 'steel', 12, panel).rotation.x =
        pi / 2
  }
  if (joystick) {
    r.cyl(0.477, 0.93, 0.336, 0.115, 0.068, black, 12, g)
    r.cyl(0.477, 1.06, 0.31, 0.025, 0.229, 'chrome', 10, g).rotation.x = -0.2
    r.box(0.477, 1.184, 0.278, 0.087, 0.208, 0.112, black, 0.038, g).rotation.x = -0.34
    r.box(0.477, 1.274, 0.302, 0.048, 0.044, 0.027, 0xb03020, 0.01, g)
  }
}

function vent(
  r: Room,
  g: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  finish: Finish = shell,
) {
  r.box(x, y, z, w, h, 0.078, 'dark', 0.017, g)
  const count = Math.max(4, Math.floor(h / 0.085))
  for (let i = 0; i < count; i++) {
    r.box(
      x,
      y + ((i + 0.5) / count - 0.5) * h,
      z + 0.041,
      w - 0.04,
      (h / count) * 0.684,
      0.048,
      finish,
      0.006,
      g,
    ).rotation.x = -0.37
  }
}

function wall(r: Room, g: T.Group, w: number, h: number, material: Finish, segments: number) {
  r.box(0, h / 2, -0.09, w, h, 0.18, graphite, 0, g)
  r.box(0, 0.133, 0.036, w, 0.266, 0.098, 'dark', 0.016, g)
  r.box(0, h - 0.229, 0.069, w, 0.448, 0.216, shell, 0.018, g)
  r.box(0, h - 0.506, 0.019, w, 0.079, 0.091, 'dark', 0.019, g)
  for (let i = 0; i < segments; i++) {
    const x = w * ((i + 0.5) / segments - 0.5),
      width = w / segments
    r.box(x, h * 0.5 - 0.137, 0.037, width - 0.046, h - 0.89, 0.125, material, 0.038, g)
    r.box(x, h - 0.965, 0.116, width - 0.157, 0.593, 0.074, material, 0.027, g)
    for (const side of sides)
      for (let k = 0; k < 3; k++) {
        r.cyl(
          x + side * (width * 0.5 - 0.163),
          0.439 + ((h - 2) * k) / 2,
          0.111,
          0.026,
          0.02,
          'steel',
          6,
          g,
        ).rotation.x = pi / 2
      }
    if (i % 3 === 1) vent(r, g, x, 0.828, 0.107, width * 0.76, 0.725)
    if (i % 3 === 2) r.box(x, 1.728, 0.104, width * 0.57, 2.15, 0.151, material, 0.047, g)
  }
}

function column(r: Room, x: number, z: number, h: number, rad = 0.47) {
  const g = r.group(x, 0, z)
  contact(g, 0, 0, rad * 4, rad * 4)
  r.cyl(0, h / 2, 0, rad, h, shell, 32, g)
  for (const y of [0.25, 1.43, h - 1.117, h - 0.293]) {
    r.cyl(0, y, 0, rad + 0.046, 0.167, graphite, 32, g)
    r.cyl(0, y, 0, rad + 0.056, 0.111, 'brass', 32, g)
    for (const side of sides) r.cyl(0, y + side * 0.068, 0, rad + 0.059, 0.024, 'chrome', 32, g)
  }
  for (const i of sides) {
    for (const j of [-1, 0, 1]) r.cyl(i * rad, h / 2, j * 0.073, 0.039, h - 0.31, 'steel', 10, g)
    for (const y of [1.11, h - 1.475]) r.box(i * rad, y, 0, 0.21, 0.399, 0.384, putty, 0.048, g)
  }
  r.block(x, z, 2 * rad + 0.13, 2 * rad + 0.13)
}

function ceiling(r: Room, w: number, d: number, h: number, n: number, finish: Finish = graphite) {
  const g = r.group(0, h, 0)
  g.userData.noShadow = true
  r.box(0, 0.071, 0, w, 0.14, d, 'dark', 0, g)
  for (let i = 0; i < n; i++) {
    const z = d * ((i + 0.5) / n - 0.5)
    r.box(0, -0.05, z, w, 0.096, d / n - 0.14, finish, 0.022, g)
    r.box(0, -0.181, z + (d / n) * 0.5, w, 0.307, 0.172, shell, 0.021, g)
    r.box(0, -0.338, z + (d / n) * 0.5, w, 0.034, 0.228, 'steel', 0.007, g)
    for (const s of sides) {
      const x = w * 0.303 * s
      r.box(x, -0.122, z, 2.21, 0.126, 0.63, 'dark', 0.04, g)
      r.box(x, -0.181, z, 1.974, 0.054, 0.369, r.glow(warm, 2.5), 0.02, g)
      for (const side of sides) r.box(x + side * 0.786, -0.203, z, 0.062, 0.054, 0.46, graphite, 0.013, g)
    }
  }
  return g
}

function floor(r: Room, w: number, d: number, n: number) {
  r.box(0, -0.122, 0, w, 0.184, d, 'dark', 0)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      r.box(
        ((i + 0.5) / n - 0.5) * w,
        -0.036,
        ((j + 0.5) / n - 0.5) * d,
        w / n - 0.018,
        0.072,
        d / n - 0.018,
        'deck',
        0.008,
      )
    }
}

// Concentric nosings allow the pilot to descend from either side of the pit.
const pitZ = -1.56,
  rim = 4.78,
  steps = 5,
  tread = 0.284,
  drop = 0.16
function pitHeight(rad: number) {
  return -drop * T.MathUtils.clamp(Math.ceil((rim - rad) / tread), 0, steps)
}
function gallery(r: Room) {
  const walkway = new T.Shape()
  walkway.moveTo(-11, -11)
  walkway.lineTo(11, -11)
  walkway.lineTo(11, 11)
  walkway.lineTo(-11, 11)
  walkway.closePath()
  const opening = new T.Path()
  opening.absarc(0, -pitZ, rim, 0, 2 * pi, true)
  walkway.holes.push(opening)
  const geo = new T.ShapeGeometry(walkway, 48)
  const uv = geo.attributes.uv
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / 4, uv.getY(j) / 4)
  const mesh = new T.Mesh(geo, r.mat('deck'))
  mesh.rotation.x = -pi / 2
  mesh.receiveShadow = true
  r.root.add(mesh)
  r.height = (x, z) => {
    const podium = Math.max(Math.abs(x) / 2.08, Math.abs(z - 5.34) / 1.64)
    if (podium <= 1) return Math.min(5, 1 + Math.floor((1 - podium) * 10)) * 0.16
    return pitHeight(Math.hypot(x, z - pitZ))
  }
  for (let j = 0; j < 5; j++) {
    const w = 2.08 * (1 - 0.1 * j),
      d = 1.64 * (1 - 0.1 * j)
    r.box(0, j * 0.16 + 0.08, 5.34, w * 2, 0.16, d * 2, 'dark', 0.014)
    r.box(0, j * 0.16 + 0.135, 5.34, w * 2 + 0.012, 0.048, d * 2 + 0.012, j === 4 ? 'deck' : 'steel', 0.013)
    for (const s of sides)
      r.box(s * (w - 0.27), j * 0.16 + 0.07, 5.34 + d, 0.31, 0.028, 0.012, r.glow(warm, 1.41), 0)
  }
  for (let j = 0; j <= steps; j++) {
    const radius = rim - tread * j,
      y = -drop * j
    if (j === 0) {
      disk(r, r.root, 0, 0.006, pitZ, rim, rim + 0.2, 'steel')
      disk(r, r.root, 0, 0.008, pitZ, rim + 0.156, rim + 0.192, 'brass')
    } else {
      disk(
        r,
        r.root,
        0,
        y,
        pitZ,
        j === steps ? 0 : radius,
        radius + tread + 0.009,
        j === steps ? 'deck' : graphite,
      )
      disk(r, r.root, 0, y + 0.006, pitZ, radius, radius + 0.044, 'steel')
    }
    if (j === steps) break
    const geo = new T.CylinderGeometry(radius, radius, drop + 0.01, 96, 1, true)
    geo.scale(-1, 1, 1)
    const riser = new T.Mesh(geo, r.mat('rubber'))
    riser.position.set(0, y - 0.081, pitZ)
    r.root.add(riser)
    for (let a = 0; a < 12; a++) {
      const angle = (a * pi) / 6
      r.box(
        (radius - 0.012) * Math.sin(angle),
        y - 0.083,
        pitZ - (radius - 0.012) * Math.cos(angle),
        0.288,
        0.026,
        0.021,
        r.glow(0xffb55d, 1.96),
        0,
      ).rotation.y = -angle
    }
  }
  for (const a of [0.28, pi + 0.28]) {
    for (const y of [0.375, 0.91]) {
      band(
        r,
        r.root,
        0,
        y,
        pitZ,
        rim + 0.088,
        y === 0.91 ? 0.041 : 0.019,
        y === 0.91 ? 'chrome' : 'steel',
        a,
        pi - 0.56,
      )
    }
    for (let j = 0; j <= 12; j++) {
      const angle = a + (j * (pi - 0.56)) / 12
      const x = (rim + 0.088) * Math.cos(angle),
        z = pitZ - (rim + 0.088) * Math.sin(angle)
      r.cyl(x, 0.45, z, 0.031, 0.91, 'steel', 10)
      r.cyl(x, 0.062, z, 0.068, 0.124, 'brass', 12)
      r.block(x, z, 0.067, 0.067)
      if (j < 12) {
        const mid = angle + (pi - 0.56) / 24
        r.block(
          (rim + 0.088) * Math.cos(mid),
          pitZ - (rim + 0.088) * Math.sin(mid),
          Math.max(0.16, Math.abs(Math.sin(mid))),
          Math.max(0.16, Math.abs(Math.cos(mid))),
        )
      }
    }
  }
}

function tactical(r: Room, screen: T.Material) {
  const g = r.group(0, -drop * steps, pitZ)
  contact(g, 0, 0, 4.8, 4.8)
  r.block(0, pitZ, 3.25, 3.25)
  const amber = r.glow(0xff9a32, 2.8),
    cyan = r.glow(0x75e9ff, 2.4)
  const layers: [number, number, number, Finish][] = [
    [0.12, 0.24, 1.38, graphite],
    [0.36, 0.43, 1.149, shell],
    [0.57, 0.07, 1.233, amber],
    [0.747, 0.29, 1.459, 'steel'],
    [0.964, 0.26, 1.899, putty],
    [1.084, 0.046, 1.91, graphite],
    [1.12, 0.045, 1.91, amber],
    [1.198, 0.123, 1.956, 'steel'],
    [1.257, 0.023, 1.905, 'dark'],
    [1.27, 0.02, 1.45, cyan],
  ]
  for (const [y, h, radius, m] of layers) r.cyl(0, y, 0, radius, h, m, 64, g)
  const top = new T.Mesh(new T.CircleGeometry(1.42, 96), screen)
  top.rotation.x = -pi / 2
  top.position.y = 1.282
  g.add(top)
  for (let i = 0; i < 24; i++) {
    const angle = (i * pi) / 12
    const panel = r.group(Math.sin(angle) * 1.655, 1.279, -Math.cos(angle) * 1.655, -angle, g)
    r.box(0, 0.014, 0, 0.379, 0.05, 0.281, i % 3 === 0 ? 'brass' : shell, 0.017, panel)
    r.box(0, 0.045, 0.049, 0.277, 0.016, 0.074, i % 3 === 0 ? cyan : 'dark', 0.004, panel)
    for (let k = 0; k < 5; k++)
      r.box(
        (k - 2) * 0.058,
        0.046,
        -0.048,
        0.044,
        0.022,
        0.04,
        (k + i) % 4 === 0 ? amber : 'rubber',
        0,
        panel,
      )
    if (i % 2 === 0) r.box(0, -0.622, 0.44, 0.139, 0.696, 0.105, graphite, 0.029, panel)
  }
  band(r, g, 0, 1.294, 0, 1.446, 0.025, 'chrome')
  band(r, g, 0, 1.259, 0, 1.915, 0.027, 'chrome')
  r.light(0, 1.16, pitZ, 0x66d9ff, 8.5, 5.8)
}

function visor(r: Room, g: T.Group, w: number, h: number, y: number, round: number) {
  // The sill, offset inner bezel and rolled gasket frame a real opening.
  const x = w / 2 - round,
    b = h / 2 - round
  const outline = new T.Shape()
  outline.moveTo(-w / 2 - 0.2, -h / 2 - 0.2)
  outline.lineTo(w / 2 + 0.2, -h / 2 - 0.2)
  outline.lineTo(w / 2 + 0.2, h / 2 + 0.2)
  outline.lineTo(-w / 2 - 0.2, h / 2 + 0.2)
  outline.closePath()
  const hole = new T.Path()
  hole.moveTo(-x, -h / 2)
  hole.lineTo(x, -h / 2)
  hole.absarc(x, -b, round, -pi / 2, 0)
  hole.lineTo(w / 2, b)
  hole.absarc(x, b, round, 0, pi / 2)
  hole.lineTo(-x, h / 2)
  hole.absarc(-x, b, round, pi / 2, pi)
  hole.lineTo(-w / 2, -b)
  hole.absarc(-x, -b, round, pi, pi * 1.5)
  hole.closePath()
  outline.holes.push(hole)
  const frame = new T.Mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 0.221,
      bevelSize: 0.028,
      bevelThickness: 0.032,
      bevelSegments: 2,
      curveSegments: 8,
    }),
    r.mat(putty),
  )
  frame.position.set(0, y, 0)
  g.add(frame)
  const path = new T.CurvePath<T.Vector3>()
  const pts = hole.getPoints(10).map((p) => new T.Vector3(p.x, p.y + y, 0.231))
  for (let j = 1; j < pts.length; j++) path.add(new T.LineCurve3(pts[j - 1], pts[j]))
  const seal = new T.Mesh(new T.TubeGeometry(path, 128, 0.046, 8, true), r.mat('rubber'))
  g.add(seal)
  r.box(0, y - h / 2 - 0.089, 0.152, w + 0.48, 0.131, 0.518, shell, 0.026, g)
}

// Vectors and docking chevrons on the pair of steering displays. The
// astrogator has a second, fixed overlay with a chart and target solution.
function horizon(astro: boolean) {
  const paint = print(512, 320, (c) => {
    c.fillStyle = '#071516'
    c.fillRect(0, 0, 512, 320)
    c.lineWidth = 2
    c.strokeStyle = '#9ee3b9'
    c.fillStyle = '#eebf6a'
    c.font = 'bold 23px monospace'
    c.fillText(astro ? 'ASTROGATION' : 'HELM', 20, 32)
    c.fillText(astro ? 'LOCKED' : '0.17 L', 388, 32)
    c.strokeRect(14, 54, 484, 244)
    c.translate(256, 177)
    c.strokeStyle = '#598675'
    for (let j = -9; j <= 9; j++) {
      c.beginPath()
      c.moveTo(j * 25, -119)
      c.lineTo(j * 25, 121)
      c.stroke()
    }
    for (let j = -4; j <= 4; j++) {
      c.beginPath()
      c.moveTo(-239, j * 24)
      c.lineTo(239, j * 24)
      c.stroke()
    }
    c.strokeStyle = astro ? '#97f7cf' : '#fed691'
    if (astro) {
      const rand = rng(111)
      for (let j = 0; j < 55; j++) {
        const x = (rand() - 0.5) * 423,
          y = (rand() - 0.5) * 204
        c.fillRect(x, y, 4, 4)
        if (j % 7 === 0) {
          c.beginPath()
          c.arc(x, y, 7, 0, pi * 2)
          c.stroke()
          c.fillText(String(j), x + 11, y)
        }
      }
      c.beginPath()
      c.moveTo(-188, 42)
      c.lineTo(-54, -59)
      c.lineTo(154, 36)
      c.stroke()
    } else {
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(-206, 0)
      c.lineTo(-48, 0)
      c.lineTo(-18, 28)
      c.lineTo(18, 28)
      c.lineTo(48, 0)
      c.lineTo(206, 0)
      c.stroke()
      for (let j = 1; j <= 3; j++) {
        c.beginPath()
        c.arc(0, 0, 22 * j, 0, pi * 2)
        c.stroke()
      }
    }
    c.fillStyle = '#0003'
    for (let i = -166; i < 134; i += 4) c.fillRect(-256, i, 512, 1)
  })
  return new T.MeshBasicMaterial({ map: paint, color: new T.Color().setScalar(1.6) })
}

function lowerStations(r: Room, display: T.Material, communications: T.Material) {
  // The paired helm sits one level below the rail on a common plinth.
  // Two independent launch desks wrap its flanks, leaving both stairs clear.
  const helm = r.group(0, -0.5, pitZ - 3.837)
  r.box(0, -0.166, 0.181, 3.618, 0.33, 1.589, graphite, 0.072, helm)
  r.box(0, 0.036, 0.632, 3.61, 0.072, 1.493, 'deck', 0.029, helm)
  r.box(0, 0.544, 0, 3.43, 0.932, 0.544, shell, 0.065, helm)
  r.box(0, 0.844, 0.173, 3.62, 0.178, 0.94, putty, 0.067, helm)
  r.box(0, 0.931, 0.613, 3.594, 0.053, 0.08, 'rubber', 0.026, helm)
  r.box(0, 1.141, -0.133, 3.592, 0.706, 0.644, graphite, 0.081, helm)
  r.box(0, 1.451, -0.052, 3.634, 0.106, 0.744, putty, 0.042, helm)
  r.box(0, 1.406, 0.266, 3.466, 0.027, 0.026, r.glow(warm, 2), 0.008, helm)
  r.sign('HELM     •     ASTROGATION', 0, 1.601, 0.14, 2.394, 0.215, '#292c30', '#ffc580', helm)
  r.box(0, 1.602, 0.079, 2.469, 0.261, 0.103, 'steel', 0.023, helm)
  r.block(0, pitZ - 3.747, 3.623, 1.065)
  for (const s of sides) {
    const station = r.group(s * 0.873, 0, 0, 0, helm)
    const panel = r.group(0, 1.189, 0.181, 0, station)
    panel.rotation.x = -0.203
    r.box(0, 0, 0, 1.702, 0.448, 0.181, shell, 0.029, panel)
    r.box(0, 0, 0.076, 0.784, 0.438, 0.19, 0xbfb69f, 0.044, panel)
    r.box(0, 0, 0.17, 0.703, 0.392, 0.021, 'rubber', 0.009, panel)
    face(panel, 0, 0, 0.184, 0.65, 0.349, horizon(s === 1))
    for (const t of sides) {
      face(panel, 0.612 * t, 0, 0.098, 0.428, 0.298, service[t === 1 ? 1 : 2])
      const x = 0.596 * t
      r.box(x, 0.946, 0.429, 0.421, 0.024, 0.304, graphite, 0.012, station)
      for (let k = 0; k < 5; k++) {
        const lamp = k === 1 ? r.glow(0xfaba57, 1.88) : k === 4 ? r.glow(0xb3d6d3, 1.46) : 'rubber'
        r.box(x + (k - 2) * 0.071, 0.968, 0.471, 0.055, 0.021, 0.078, lamp, 0.005, station)
        r.cyl(x + (k - 2) * 0.071, 0.975, 0.357, 0.023, 0.054, 'steel', 8, station)
      }
    }
    r.cyl(0, 0.977, 0.525, 0.156, 0.094, 'rubber', 18, station)
    r.cyl(0, 1.09, 0.56, 0.046, 0.243, 'chrome', 12, station).rotation.x = 0.273
    cable(
      r,
      station,
      [
        [-0.232, 1.279, 0.59],
        [-0.166, 1.15, 0.59],
        [0, 1.124, 0.59],
        [0.166, 1.15, 0.59],
        [0.232, 1.279, 0.59],
      ],
      0.033,
      'steel',
    )
    for (const t of sides) {
      r.box(0.215 * t, 1.236, 0.605, 0.072, 0.167, 0.089, 'rubber', 0.031, station).rotation.z = -0.22 * t
      r.cyl(0.232 * t, 1.318, 0.605, 0.026, 0.016, 0xb14826, 12, station)
    }
    swivel(r, r.group(0.024 * s, 0.066, 1.048, -0.171 * s, station), cloth)
    r.block(0.901 * s, pitZ - 2.79, 0.689, 0.626)

    const a = 0.92 * s
    const x = Math.sin(a) * 3.803,
      z = pitZ - Math.cos(a) * 3.803
    const control = r.group(x, -0.517, z, -a)
    r.box(0, -0.164, 0.257, 1.771, 0.336, 1.571, graphite, 0.069, control)
    r.box(0, 0.022, 0.654, 1.783, 0.059, 1.523, 'deck', 0.022, control)
    consoleBank(r, control, 1.735, s > 0 ? display : communications, false, s > 0 ? 2 : 1)
    r.sign(
      s > 0 ? 'STARBOARD  /  LAUNCH' : 'PORT  /  LAUNCH',
      0,
      1.58,
      0.069,
      1.705,
      0.213,
      '#393635',
      '#f5bf66',
      control,
    )
    r.box(0, 1.584, -0.001, 1.756, 0.271, 0.114, 'steel', 0.012, control)
    r.box(0, 1.414, -0.061, 1.38, 0.168, 0.092, graphite, 0.016, control)
    swivel(r, r.group(0, 0.041, 0.966, -0.192 * s, control), brown)
    r.block(x, z, 1.561, 1.446)
    r.block(x - 0.966 * Math.sin(a), z + 0.966 * Math.cos(a), 0.66, 0.618)
  }
}

export function bridge(r: Room) {
  gallery(r)
  const standby = new T.MeshBasicMaterial({ color: 0x162126 })
  const amberScope = crt(r, 3)
  const scanner = crt(r, 0),
    communications = crt(r, 1),
    display = crt(r, 2)
  tactical(r, scanner)
  lowerStations(r, display, communications)
  const roof = ceiling(r, 22, 22, 6, 8)
  for (const i of [0, 1]) {
    const radius = i === 0 ? 3.096 : 6.212
    band(r, roof, 0, -0.655, pitZ, radius, 0.304, graphite)
    band(r, roof, 0, -0.659, pitZ, radius + 0.259, 0.088, 'steel')
    band(r, roof, 0, -0.964, pitZ, radius, 0.021, 'brass')
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8
      const x = radius * Math.sin(a),
        z = pitZ - radius * Math.cos(a)
      r.cyl(x, -0.958, z, 0.192, 0.121, 'rubber', 16, roof)
      r.cyl(x, -1.025, z, 0.111, 0.022, r.glow(i === 0 ? warm : 0xb9ddff, 3.8), 16, roof)
      if (i === 1) r.box(x, -0.405, z, 0.437, 0.344, 8.61, shell, 0.054, roof).rotation.y = -a
    }
  }
  const forward = r.group(0, 0, -11)
  visor(r, forward, 13.151, 3.211, 2.896, 0.646)
  r.box(0, 0.611, -10.946, 22, 1.222, 0.236, graphite)
  r.box(0, 5.274, -10.926, 22, 1.532, 0.292, shell)
  for (let j = 0; j < 6; j++) r.box(0, 4.572 + j * 0.099, -10.736, 13.326, 0.074, 0.161, 'steel', 0.017)
  r.sign('CORE COMMAND', 0, 4.704, -10.584, 3.948, 0.331, '#262529', '#f1c481')
  for (const s of sides) {
    r.box(s * 8.867, 3, -10.946, 4.627, 6, 0.219, shell)
    r.box(s * 4.309, 2.83, -10.71, 0.154, 3.38, 0.418, graphite, 0.049).rotation.z = -s * 0.23
    wall(r, r.group(s * 11, 0, 0, (-s * pi) / 2), 22, 6, shell, 11)
    for (const z of [-7.7, 8.04]) {
      const g = r.group(s * 8.834, 0, z, (-s * Math.sign(-z) * pi) / 4 + (z > 0 ? pi : 0))
      wall(r, g, 6, 6, putty, 3)
      vent(r, g, 0, 2.93, 0.129, 1.699, 2.27)
      r.block(s * 10.32, z, 1.39, 5)
    }
    // Raised comms racks follow the curvature of the lower operator stations.
    for (let j = 0; j < 8; j++) {
      const angle = s * (0.768 + j * 0.218)
      const x = 9.591 * Math.sin(angle),
        z = pitZ - 9.591 * Math.cos(angle)
      const rack = r.group(x, 0, z, -angle)
      if (j % 3 !== 0) {
        r.box(0, 3.18, -0.17, 2.03, 0.88, 0.77, shell, 0.042, rack)
        r.box(0.22 * s, 3.17, 0.23, 1.43, 0.69, 0.09, graphite, 0.017, rack)
        if (j % 2 === 0) vent(r, rack, 0.22 * s, 3.19, 0.29, 1.21, 0.57, putty)
        else face(rack, 0.22 * s, 3.17, 0.284, 1.32, 0.57, service[j % 4])
        for (let k = 0; k < 3; k++)
          r.cyl(s * (-0.93 + k * 0.13), 3.19, 0.23, 0.052, 1.1, k === 2 ? putty : 'steel', 10, rack)
      }
      r.box(0, 1.387, 0, 2.062, 2.736, 1.134, graphite, 0.048, rack)
      r.box(0, 1.695, 0.587, 2.081, 1.936, 0.261, shell, 0.043, rack)
      r.box(0, 1.639, 0.729, 1.867, 1.373, 0.117, graphite, 0.024, rack)
      r.box(0, 2.508, 0.583, 1.991, 0.215, 0.474, putty, 0.047, rack)
      r.box(0, 2.404, 0.726, 1.864, 0.027, 0.147, r.glow(0xffd396, 1.6), 0.005, rack)
      if ((j + s + 3) % 3 === 0) {
        // One wide surveillance scope flanked by a channel selector.
        const bay = r.group(-s * 0.294, 1.941, 0.811, 0, rack)
        r.box(0, 0, 0, 1.197, 0.741, 0.234, 0xc0b8a4, 0.052, bay)
        r.box(0, 0, 0.126, 1.07, 0.643, 0.051, graphite, 0.022, bay)
        tubeFace(bay, 0, 0, 0.154, 1.018, 0.595, j % 2 ? communications : amberScope)
        r.box(0, 0.346, 0.177, 1.185, 0.083, 0.266, putty, 0.028, bay)
        face(rack, s * 0.607, 1.996, 0.797, 0.502, 0.664, service[j % 4])
        for (let k = 0; k < 4; k++)
          r.cyl(s * (0.428 + k * 0.122), 1.609, 0.814, 0.042, 0.083, 'steel', 10, rack).rotation.x = pi / 2
      } else
        for (const t of sides) {
          if (t * s === 1 && j % 2 === 0) {
            r.box(0.436 * t, 2.031, 0.808, 0.832, 0.457, 0.067, putty, 0.027, rack)
            tubeFace(rack, 0.436 * t, 2.031, 0.846, 0.731, 0.363, j === 2 ? standby : communications)
          } else face(rack, 0.436 * t, 2.031, 0.799, 0.837, 0.427, service[(j + t + 4) % 4])
        }
      vent(r, rack, 0, 1.473, 0.811, 1.644, 0.418, graphite)
      r.block(x, z, 1.793, 1.628)
    }
    for (const [x, z] of [
      [6.565, -7.513],
      [8.806, 2.431],
      [5.662, 7.546],
    ]) {
      column(r, x * s, z, 6)
      for (let j = 0; j < 3; j++) {
        const a = s * (x + 0.49 + 0.125 * j)
        r.cyl(a, 4.6, z, 0.043, 2.68, j === 2 ? 'brass' : 'steel', 10)
        for (const h of [3.31, 3.47, 4.92, 5.41]) r.cyl(a, h, z, 0.06, 0.069, graphite, 9)
        r.box(a, 3.15, z, 0.161, 0.324, 0.223, putty, 0.027)
      }
    }
    for (let j = 0; j < 6; j++) {
      const angle = s * (0.838 + j * 0.237)
      const x = 8.32 * Math.sin(angle),
        z = pitZ - 8.32 * Math.cos(angle)
      const workstation = r.group(x, 0, z, -angle)
      consoleBank(
        r,
        workstation,
        1.923,
        j === 1 ? amberScope : j === 4 ? standby : j % 2 === 0 ? communications : display,
        false,
        (j + (s > 0 ? 1 : 3)) % 4,
      )
      if (j % 3 === 1) {
        const y = 1.674
        r.box(0, y, -0.274, 1.71, 0.234, 0.213, graphite, 0.033, workstation)
        r.sign(
          s === 1 ? 'COMSCAN' : 'TRAFFIC CONTROL',
          0,
          y,
          -0.161,
          1.51,
          0.168,
          '#272722',
          '#ecc084',
          workstation,
        )
      }
      const chair = r.group(0, 0, 1.007, 0.427 * Math.sin(j * 14 + s * 0.77), workstation)
      swivel(r, chair, j % 3 === 0 ? brown : cloth)
      r.block(x, z, 1.66, 1.464)
      r.block(x - Math.sin(angle), z + Math.cos(angle), 0.662, 0.673)
    }
    // The shutter-drive housings under the view ports are lower than
    // the sight line from both helm seats.
    for (let j = 0; j < 3; j++) {
      const x = s * (1.021 + j * 2.046)
      const low = r.group(x, 0, -10.272)
      r.box(0, 0.56, 0, 2.01, 1.12, 0.737, graphite, 0.048, low)
      r.box(0, 1.084, 0.011, 2.016, 0.116, 0.852, shell, 0.041, low)
      r.box(0, 0.248, 0.373, 1.941, 0.389, 0.097, putty, 0.022, low)
      if (j === 0) {
        for (const t of sides) face(low, 0.463 * t, 0.802, 0.375, 0.843, 0.375, service[t === 1 ? 1 : 3])
      } else vent(r, low, 0, 0.76, 0.407, 1.866, 0.502)
      for (let t = 0; t < 3; t++) r.box((t - 1) * 0.521, 0.25, 0.428, 0.404, 0.087, 0.027, 'dark', 0.009, low)
      r.block(x, -10.272, 1.997, 0.788)
    }
    r.light(s * 6.215, 3.883, -3.949, 0xc0ddff, 19, 8.7)
    r.light(s * 2.8, 3.865, 5.062, 0xffdaa3, 15, 7.5)
  }
  const throne = r.group(0, 0.8, 5.684, -0.22)
  swivel(r, throne, brown, true)
  r.block(0, 5.684, 0.819, 0.832)
  consoleBank(r, r.group(0, 0.8, 4.817), 1.628, display, true)
  r.block(0, 4.823, 1.6, 0.867)
  for (const s of sides) {
    const wing = r.group(s * 0.948, 0.8, 5.462, -s * 1.028)
    r.box(0, 0.74, 0, 1.17, 0.25, 0.474, shell, 0.04, wing)
    r.box(0, 0.877, 0, 1.038, 0.091, 0.403, graphite, 0.016, wing)
    for (let i = 0; i < 10; i++)
      r.box(
        i * 0.089 - 0.45,
        0.928,
        0,
        0.051,
        0.014,
        0.064,
        i % 4 === 2 ? r.glow(0xffc585, 1.8) : 'steel',
        0,
        wing,
      )
    for (const end of sides) {
      r.box(end * 0.52, 0.901, 0, 0.068, 0.108, 0.43, putty, 0.022, wing)
      r.cyl(end * 0.52, 0.961, 0.143, 0.016, 0.019, graphite, 8, wing)
      r.box(end * 0.249, 0.925, 0.123, 0.446, 0.031, 0.099, 0x343030, 0.009, wing)
      face(wing, end * 0.249, 0.943, 0.123, 0.421, 0.083, service[end === s ? 2 : 3], -pi / 2)
      for (let k = 0; k < 4; k++) {
        const x = end * (0.081 + 0.109 * k)
        r.cyl(x, 0.936, -0.129, 0.028, 0.036, k === 0 ? 'brass' : 'steel', 9, wing)
        r.cyl(x, 0.974, -0.129, 0.012, 0.066, graphite, 8, wing).rotation.x = 0.25 * k
      }
    }
    for (const i of sides) r.cyl(0.434 * i, 0.327, 0, 0.074, 0.655, 'steel', 12, wing)
    r.block(s * 0.948, 5.462, 0.55, 1.091)
  }
}

const smokeKeys = keys.clone()
smokeKeys.color.set(0x98a7ad)
const glassBell = new T.MeshStandardMaterial({
  color: 0x92c6c8,
  transparent: true,
  opacity: 0.49,
  roughness: 0.18,
  depthWrite: false,
})
function cadetDesk(r: Room, x: number, y: number, z: number, s: number) {
  const g = r.group(x, y, z)
  r.box(0, 0.436, -0.216, 1.292, 0.87, 0.151, blue, 0.039, g)
  r.box(0, 0.771, 0.025, 1.293, 0.129, 0.567, blue, 0.032, g)
  r.box(0, 0.903, -0.082, 1.286, 0.249, 0.43, blue, 0.031, g).rotation.x = -0.36
  const version = Math.abs(Math.round(x * 2 + z * 6.1)) % 5
  const keyshelf = r.group(0, 0.919, 0.173, 0, g)
  keyshelf.rotation.x = -0.81
  r.box(0, 0, 0, 0.743, 0.217, 0.041, shell, 0.014, keyshelf)
  if (version === 1 || version === 4) {
    // Alternate flight-trainer and status consoles share the same desk.
    face(keyshelf, -0.079, 0, 0.023, 0.393, 0.175, service[version === 1 ? 0 : 3])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        r.box(
          0.153 + 0.052 * i,
          0.048 * j - 0.048,
          0.034,
          0.044,
          0.041,
          0.023,
          j === 0 && i === 2 ? orange : j === 2 ? putty : graphite,
          0,
          keyshelf,
        )
    for (let j = 0; j < 2; j++)
      r.cyl(-0.325, 0.043 - j * 0.089, 0.036, 0.027, 0.036, 'steel', 10, keyshelf).rotation.x = pi / 2
  } else {
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 14; col++)
        r.box((col - 6.5) * 0.04, (row - 2) * 0.033, 0.03, 0.036, 0.028, 0.017, graphite, 0, keyshelf)
    face(keyshelf, 0, 0, 0.039, 0.562, 0.167, version === 3 ? smokeKeys : keys)
  }
  for (let k = 0; k < 3; k++)
    r.box(
      -s * 0.323,
      0.043 - k * 0.047,
      0.039,
      0.064,
      0.042,
      0.032,
      k === 0 ? orange : k === 1 ? putty : 'dark',
      0,
      keyshelf,
    )
  r.box(0, 1.039, -0.058, 0.94, 0.127, 0.078, blue, 0.029, g).rotation.x = -0.27
  const lights = r.group(0, 1.04, -0.012, 0, g)
  lights.rotation.x = -0.27
  r.box(0, 0, 0, 0.648, 0.072, 0.017, graphite, 0.007, lights)
  for (let j = 0; j < 8; j++)
    r.box(
      (j - 3.5) * 0.066,
      0,
      0.013,
      0.037,
      0.041,
      0.014,
      j === version + 1 ? r.glow(warm, 1.5) : (j + version) % 3 === 0 ? 'rubber' : putty,
      0,
      lights,
    )
  r.cyl(s * 0.452, 0.876, 0.178, 0.059, 0.164, orange, 12, g)
  for (let j = 0; j < 4; j++) r.cyl(s * 0.452, 0.823 + 0.031 * j, 0.178, 0.066, 0.012, 'brass', 12, g)
  const buzzer = new T.Mesh(new T.SphereGeometry(0.066, 12, 8), glassBell)
  r.cyl(s * 0.452, 0.956, 0.178, 0.026, 0.083, r.glow(Math.sin(x + z) > 0 ? 0xff8737 : 0xc1e5e8, 1.8), 10, g)
  buzzer.position.set(s * 0.452, 0.981, 0.178)
  g.add(buzzer)
  trainingPartition(r, g, s)
  if (Math.abs(x) > 4.2) trainingPartition(r, g, -s)
  const instrument = r.group(-s * 0.398, 0.984, 0.088, 0, g)
  instrument.rotation.x = -0.379
  face(instrument, 0, 0.02, 0.003, 0.244, 0.115, service[2])
  for (let j = 0; j < 3; j++) {
    r.box(
      -s * 0.421,
      0.989 + j * 0.01,
      0.148,
      0.041,
      0.021,
      0.021,
      j === 0 ? 'rubber' : r.glow(warm, 2),
      0,
      g,
    ).position.x += s * 0.057 * j
  }
  const seat = r.group(0, 0, 0.75 + 0.09 * Math.cos(x + z * 4), 0.405 * Math.sin(x * 9 + z), g)
  swivel(r, seat, Math.sin(x * 3 - z) > 0.63 ? cloth : brown, false, true)
}

export function ready(r: Room) {
  floor(r, 14, 16, 6)
  ceiling(r, 14, 16, 4.5, 5, shell)
  wall(r, r.group(0, 0, -8), 14, 4.5, shell, 7)
  const insign = insignia()
  for (const s of sides) {
    const side = r.group(s * 7, 0, 0, (-s * pi) / 2)
    wall(r, side, 16, 4.5, blue, 8)
    for (const j of [-1, 1]) {
      const sub = r.group(j * 4.05, 0, 0.13, 0, side)
      vent(r, sub, 0, 1.446, 0.075, 2.515, 1.827, 'steel')
      r.box(0, 2.749, 0.089, 2.548, 0.467, 0.18, 'dark', 0.027, sub)
      r.box(0, 2.743, 0.194, 2.165, 0.183, 0.04, r.glow(0xffdfac, 2.48), 0.015, sub)
    }
    face(side, 0, 2.111, 0.234, 1.158, 2.036, insign)
    column(r, s * 5.54, -6.829, 4.5, 0.324)
    column(r, s * 6.553, -0.794, 4.5, 0.298)
    r.light(s * 3.793, 3.397, 1.857, 0xfce2b7, 13, 7)
    r.light(s * 2.715, 2.724, -5.654, 0x93d9f7, 7.3, 6)
  }
  // Tall, padded training stations in two banks, with a level central aisle.
  const front = -2.234,
    stride = 1.955
  for (let i = 0; i < 4; i++)
    for (const s of sides) {
      const z = front + i * stride,
        h = (i + 1) * 0.187
      r.box(3.162 * s, h / 2, z + stride / 2, 4.114, h, stride - 0.014, graphite, 0.016)
      r.box(1.132 * s, h - 0.022, z + stride / 2, 0.058, 0.047, stride - 0.018, 'steel', 0.006)
      r.box(1.103 * s, h * 0.536, z + stride / 2, 0.017, 0.029, 0.399, r.glow(warm, 1.42), 0.004)
      r.box(5.192 * s, h - 0.022, z + stride / 2, 0.049, 0.047, stride - 0.018, 'steel', 0.006)
      for (let j = 0; j < 3; j++) {
        const x = s * (1.842 + j * 1.292)
        cadetDesk(r, x, h, z + 0.457, s)
      }
      r.block(3.162 * s, z + 0.879, 4.069, 1.422)
    }
  r.height = (x, z) => {
    if (Math.abs(x) < 1.104 || Math.abs(x) > 5.214 || z < front || z > front + 4 * stride) return 0
    return (1 + Math.floor((z - front) / stride)) * 0.187
  }
  const chart = briefing(r)
  const g = r.group(0, 0, -7.53)
  r.box(0, 2.106, 0, 8.461, 3.737, 0.521, graphite, 0.116, g)
  r.box(0, 2.157, 0.252, 8.071, 3.333, 0.229, putty, 0.094, g)
  r.box(0, 2.157, 0.37, 7.822, 3.162, 0.084, 'rubber', 0.042, g)
  face(g, 0, 2.157, 0.419, 7.51, 3, chart)
  for (const s of sides) {
    vent(r, g, s * 4.415, 2.151, 0.409, 0.579, 3.338)
    r.box(s * 4.757, 2.151, 0.407, 0.069, 3.331, 0.098, r.glow(warm, 2.1), 0.026, g)
    r.box(s * 4.415, 2.061, 0.481, 0.653, 1.162, 0.136, putty, 0.022, g)
    for (let j = 0; j < 3; j++) face(g, s * 4.415, 1.728 + j * 0.333, 0.554, 0.561, 0.298, service[j])
    r.sign(
      s > 0 ? 'FIRE CONTROL' : 'FLIGHT OPS',
      s * 4.415,
      2.793,
      0.525,
      0.659,
      0.139,
      '#a55a32',
      '#151716',
      g,
    )
    for (let i = 0; i < 7; i++)
      r.cyl(s * 3.966, 1.036 + i * 0.376, 0.385, 0.033, 0.057, 'steel', 6, g).rotation.x = pi / 2
  }
  const podium = r.group(0, 0, -4.85)
  contact(podium, 0, 0, 3.28, 1.799)
  r.cyl(0, 0.077, 0, 0.624, 0.144, graphite, 24, podium)
  r.cyl(0, 0.337, 0, 0.316, 0.579, putty, 24, podium)
  r.cyl(0, 0.475, 0, 0.324, 0.062, r.glow(0xffbb55, 1.52), 24, podium)
  consoleBank(r, podium, 2.246, crt(r, 2))
  r.box(0, 0.524, 0.263, 1.837, 0.347, 0.153, graphite, 0.031, podium)
  r.sign('MISSION BRIEFING', 0, 0.514, 0.348, 1.584, 0.225, '#b06037', '#13191a', podium)
  r.block(0, -4.85, 2.261, 1.033)
  r.light(0, 2.379, -3.548, 0xffdba7, 6, 4)
}

function clubChair(r: Room, g: T.Group) {
  contact(g, 0, 0, 1.076, 0.886)
  r.box(0, 0.4, 0, 0.54, 0.127, 0.505, rust, 0.054, g)
  r.box(0, 0.471, 0.021, 0.48, 0.072, 0.433, rust, 0.031, g)
  cable(
    r,
    g,
    [
      [-0.241, 0.44, 0.164],
      [-0.241, 0.44, -0.173],
      [-0.178, 0.44, -0.229],
      [0.178, 0.44, -0.229],
      [0.241, 0.44, -0.173],
      [0.241, 0.44, 0.164],
    ],
    0.0051,
    brown,
  )
  const back = r.group(0, 0.46, 0.215, 0, g)
  back.rotation.x = 0.174
  seatBack(r, back, brown, true)
  for (let i = -2; i <= 2; i++)
    r.box(
      0.09 * i,
      0.225,
      -0.083 - 0.008 * i * i,
      0.094,
      0.463 - 0.018 * Math.abs(i),
      0.083,
      rust,
      0.04,
      back,
    )
  for (const s of sides) {
    const x = s * 0.279
    cable(
      r,
      g,
      [
        [x, 0.709, 0.256],
        [x, 0.68, 0.11],
        [x, 0.662, -0.172],
        [x, 0.58, -0.246],
        [x, 0.104, -0.246],
        [x, 0.036, -0.19],
        [x, 0.027, 0.18],
        [x, 0.068, 0.237],
        [x, 0.347, 0.093],
        [x, 0.39, -0.153],
      ],
      0.017,
      'chrome',
    )
    r.box(x, 0.679, -0.055, 0.066, 0.047, 0.244, rust, 0.021, g).rotation.x = -0.08
  }
  cable(
    r,
    g,
    [
      [-0.279, 0.7, 0.249],
      [-0.216, 0.714, 0.334],
      [0, 0.714, 0.353],
      [0.216, 0.714, 0.334],
      [0.279, 0.7, 0.249],
    ],
    0.018,
    'chrome',
  )
  r.cyl(0, 0.35, 0, 0.017, 0.589, 'chrome', 8, g).rotation.z = pi / 2
}

// Rear-lit reeded glass and short amber pools, one per shelf. The glass
// catches the same narrow edge lights as the bottles and stemware in front.
function shelfLight() {
  const map = print(512, 512, (c) => {
    const rand = rng(13)
    for (let n = 0; n < 4; n++) {
      const y = n * 128
      const gradient = c.createLinearGradient(0, y, 0, y + 128)
      gradient.addColorStop(0, '#f1cd91')
      gradient.addColorStop(0.08, '#d49d60')
      gradient.addColorStop(0.51, '#794526')
      gradient.addColorStop(0.92, '#3c251d')
      gradient.addColorStop(1, '#190d0c')
      c.fillStyle = gradient
      c.fillRect(0, y, 512, 128)
    }
    for (let x = 0; x < 512; x += 5) {
      c.fillStyle = 'rgba(14,8,4,' + (0.064 + rand() * 0.23) + ')'
      c.fillRect(x, 0, 2, 512)
      c.fillStyle = '#ffc88825'
      c.fillRect(x + 2, 0, 1, 512)
    }
    for (const x of [0, 512]) {
      const falloff = c.createLinearGradient(x, 0, 256, 0)
      falloff.addColorStop(0, '#170c07cf')
      falloff.addColorStop(1, '#21060702')
      c.fillStyle = falloff
      c.fillRect(x === 0 ? 0 : 256, 0, 256, 512)
    }
  })
  return new T.MeshBasicMaterial({ map })
}

function glassBottle(color: number) {
  const dye = new T.Color(color)
  const map = print(128, 128, (c) => {
    const grad = c.createLinearGradient(0, 0, 128, 0)
    grad.addColorStop(0, '#674237')
    grad.addColorStop(0.12, '#261e23')
    grad.addColorStop(0.16, '#ffc888')
    grad.addColorStop(0.19, '#513632')
    grad.addColorStop(0.31, '#fffed4')
    grad.addColorStop(0.34, '#594b3b')
    grad.addColorStop(0.51, '#6c5452')
    grad.addColorStop(0.58, '#c1a38f')
    grad.addColorStop(0.73, '#403430')
    grad.addColorStop(0.88, '#6a574d')
    grad.addColorStop(0.921, '#ffeb96')
    grad.addColorStop(1, '#674237')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#27211e7a'
    c.fillRect(0, 92, 128, 27)
  })
  return new T.MeshStandardMaterial({
    map,
    color: dye,
    emissive: dye,
    emissiveMap: map,
    emissiveIntensity: 0.74,
    roughness: 0.154,
    metalness: 0.236,
  })
}
const carafe = new T.LatheGeometry(
  [
    new T.Vector2(0.78, 0),
    new T.Vector2(0.97, 0.026),
    new T.Vector2(1, 0.073),
    new T.Vector2(1, 0.648),
    new T.Vector2(0.936, 0.73),
    new T.Vector2(0.424, 0.855),
    new T.Vector2(0.378, 0.888),
    new T.Vector2(0.356, 1.101),
    new T.Vector2(0.447, 1.118),
    new T.Vector2(0.447, 1.169),
    new T.Vector2(0.348, 1.174),
  ],
  14,
)

function pewterFinish() {
  const map = print(256, 128, (c) => {
    const rand = rng(171)
    c.fillStyle = '#afaca7'
    c.fillRect(0, 0, 256, 128)
    for (let i = 0; i < 550; i++) {
      c.fillStyle = rand() > 0.6 ? '#7b726228' : '#dcf1ef37'
      c.fillRect(rand() * 256, rand() * 128, rand() * 86, rand())
    }
    for (let n = 0; n < 64; n++) {
      const x = rand() * 256,
        y = rand() * 128
      c.strokeStyle = '#352e2892'
      c.lineWidth = 0.55
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + rand() * 36, y + rand() * 16)
      c.stroke()
    }
    for (const y of [4, 11, 115, 122]) {
      c.fillStyle = '#494742'
      c.fillRect(0, y, 256, 1)
      c.fillStyle = '#e4d8cf'
      c.fillRect(0, y - 1, 256, 1)
    }
  })
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.0008,
    metalness: 0.75,
    roughness: 0.44,
    roughnessMap: map,
  })
}
const pewter = pewterFinish()

function tankard(r: Room, g: T.Group, x: number, z: number, angle: number) {
  const m = r.group(x, 0.854, z, angle, g)
  r.cyl(0, 0.081, 0, 0.061, 0.157, pewter, 20, m)
  for (const y of [0.019, 0.145]) band(r, m, 0, y, 0, 0.061, 0.002, 'chrome')
  m.scale.setScalar(1.112)
  r.cyl(0, 0.006, 0, 0.067, 0.012, 'chrome', 20, m)
  r.cyl(0, 0.161, 0, 0.056, 0.005, 0x3d2119, 20, m)
  band(r, m, 0, 0.163, 0, 0.059, 0.005, 'chrome')
  cable(
    r,
    m,
    [
      [0.051, 0.153, 0],
      [0.102, 0.152, 0],
      [0.11, 0.122, 0],
      [0.107, 0.045, 0],
      [0.055, 0.034, 0],
    ],
    0.009,
    'chrome',
  )
  r.cyl(0, 0.088, 0.059, 0.027, 0.009, 'brass', 6, m).rotation.x = pi / 2
}

function bell(r: Room, g: T.Group, x: number, z: number) {
  r.cyl(x, 0.869, z, 0.073, 0.027, 'dark', 24, g)
  const bell = new T.Mesh(new T.SphereGeometry(0.062, 16, 8, 0, pi * 2, 0, pi / 2), r.mat('brass'))
  bell.position.set(x, 0.88, z)
  g.add(bell)
  r.cyl(x, 0.944, z, 0.007, 0.029, 'chrome', 10, g)
  r.cyl(x, 0.958, z, 0.012, 0.008, 'brass', 12, g)
}

function dome(r: Room, g: T.Group) {
  contact(g, 0, 0, 2.1, 2.1)
  r.cyl(0, 0.041, 0, 0.351, 0.077, 'steel', 32, g)
  for (let i = 0; i < 4; i++) {
    const stem = r.group(0, 0, 0, (i * pi) / 2, g)
    cable(
      r,
      stem,
      [
        [0.245, 0.064, 0],
        [0.095, 0.287, 0],
        [0.095, 0.561, 0],
        [0.365, 0.822, 0],
        [0.225, 0.975, 0],
        [0.225, 1.169, 0],
      ],
      0.027,
      putty,
    )
  }
  disk(r, g, 0, 0.854, 0, 0.342, 0.719, graphite)
  band(r, g, 0, 0.84, 0, 0.713, 0.017, 'chrome')
  band(r, g, 0, 0.84, 0, 0.339, 0.017, 'steel')
  const bulb = new T.Mesh(new T.SphereGeometry(0.254, 32, 14, 0, pi * 2, 0, pi / 2), r.glow(0xffebcf, 1.88))
  bulb.position.y = 1.19
  g.add(bulb)
  band(r, g, 0, 1.195, 0, 0.249, 0.014, putty)
  for (let j = 0; j < 25; j++) {
    const a = (j * 2 * pi) / 25
    const y = 0.45 + 0.06 * Math.sin(j)
    r.cyl(
      Math.cos(a) * 0.212,
      (1.19 + y) / 2,
      Math.sin(a) * 0.212,
      0.0042,
      1.19 - y,
      j % 5 === 0 ? 'chrome' : r.glow(0xffecd9, 0.49),
      6,
      g,
    )
  }
  bell(r, g, 0.415, 0.338)
  tankard(r, g, -0.446, 0.347, 0.7)
  tankard(r, g, 0.325, -0.441, -1.8)
}

const pyramid = new T.MeshStandardMaterial({
  map: print(256, 256, (c) => {
    c.fillStyle = '#f3e4bb'
    c.fillRect(0, 0, 256, 256)
    c.strokeStyle = '#503428'
    c.lineWidth = 5
    c.translate(128, 128)
    c.beginPath()
    for (let j = 0; j < 7; j++) c.lineTo(114 * Math.sin((j * pi) / 3), 114 * Math.cos((j * pi) / 3))
    c.stroke()
    c.fillStyle = '#172639'
    c.fillRect(-14, -14, 28, 28)
    for (let j = 0; j < 3; j++) {
      c.rotate((2 * pi) / 3)
      c.fillStyle = j === 2 ? '#31365b' : '#85311c'
      c.beginPath()
      c.moveTo(0, -92)
      c.lineTo(-31, -24)
      c.lineTo(31, -24)
      c.fill()
    }
  }),
  roughness: 0.67,
})
function triad(r: Room, x: number, z: number) {
  const g = r.group(x, 0, z)
  contact(g, 0, 0, 3, 3)
  r.cyl(0, 0.043, 0, 0.577, 0.081, graphite, 8, g)
  r.cyl(0, 0.372, 0, 0.246, 0.72, putty, 16, g)
  r.cyl(0, 0.269, 0, 0.257, 0.077, 'brass', 16, g)
  r.cyl(0, 0.775, 0, 1.103, 0.134, graphite, 8, g)
  r.cyl(0, 0.822, 0, 1.118, 0.018, 'brass', 8, g)
  r.cyl(0, 0.845, 0, 1.068, 0.018, 0x616664, 8, g)
  bell(r, g, 0.421, -0.388)
  const random = rng(1809)
  const chips = [0xbc3b28, 0x27b786, 0xd49022, 0xb84a7d, 0x2c4f84, 0xd5cd91]
  for (let j = 0; j < 4; j++) {
    const hand = r.group(0, 0, 0, 0.26 + j * pi * 0.5, g)
    if (j !== 0) {
      clubChair(r, r.group(0, 0, 1.253, 0.23 * random(), hand))
      const a = hand.rotation.y
      r.block(x + 1.253 * Math.sin(a), z + 1.253 * Math.cos(a), 0.527, 0.545)
    }
    tankard(r, hand, -0.368, 0.75, 0.34)
    for (let k = 0; k < 4; k++) {
      const card = r.group(
        0.129 * k - 0.183,
        0.857 + k * 0.0038,
        0.676 + random() * 0.136,
        random() * 0.5 - 0.24,
        hand,
      )
      r.cyl(0, -0.001, 0, 0.099, 0.002, 0xc6b58c, 6, card)
      const top = new T.Mesh(new T.CircleGeometry(0.099, 6, pi / 2), pyramid)
      top.position.y = 0.0012
      top.rotation.x = -pi / 2
      card.add(top)
    }
    for (let k = 0; k < 21; k++) {
      const h = Math.round(random() * 2)
      const px = random() * 0.192 + 0.18,
        pz = 0.44 + random() * 0.208
      r.cyl(
        px,
        0.87 + 0.01 * h,
        pz,
        0.023,
        0.026,
        chips[Math.floor(random() * chips.length)],
        8,
        hand,
      ).rotation.x = 0.35 * random()
    }
  }
  r.block(x, z, 1.885, 1.872)
}

function booth(r: Room, x: number, z: number, yaw: number, y: number) {
  const g = r.group(x, y, z, yaw)
  contact(g, 0, 0, 3.91, 3.91)
  for (let i = 0; i < 16; i++) {
    const a = (i - 7.5) * 0.228
    const part = r.group(Math.sin(a) * 1.241, 0, -Math.cos(a) * 1.241, -a, g)
    r.box(0, 0.235, 0, 0.301, 0.399, 0.548, 0x64392c, 0.037, part)
    r.box(0, 0.462, 0, 0.31, 0.164, 0.578, rust, 0.061, part)
    r.box(0, 0.815, -0.21, 0.344, 0.724, 0.206, brown, 0.07, part).rotation.x = -0.113
    for (const h of [0.694, 0.948])
      r.cyl(0, h, -0.097 - (h - 0.815) * 0.113, 0.02, 0.023, 0x633426, 8, part).rotation.x = pi / 2
    r.box(0, 1.145, -0.221, 0.351, 0.181, 0.219, rust, 0.059, part)
    r.box(0, 0.166, 0.265, 0.264, 0.041, 0.049, 'chrome', 0.01, part)
  }
  for (let i = 0; i < 8; i++) {
    const a = yaw + (i - 3.5) * 0.448
    r.block(x - Math.sin(a) * 1.241, z - Math.cos(a) * 1.241, 0.549, 0.542)
  }
  dome(r, g)
  r.block(x, z, 1.31, 1.291)
  r.light(x, y + 1.594, z, 0xffc586, 4.61, 5.2)
}

function spirits(r: Room, x: number, z: number, yaw: number) {
  const g = r.group(x, 0, z, yaw)
  const random = rng(1813)
  const bottles = [0x9b4c35, 0x977835, 0x436b52, 0xab6931, 0x539784].map(glassBottle)
  const backlight = shelfLight()
  r.box(0, 1.829, -1.002, 6.59, 3.641, 0.307, 0x4c3931, 0.08, g)
  r.box(0, 1.811, -0.814, 6.266, 3.27, 0.147, graphite, 0.04, g)
  r.box(0, 3.432, -0.659, 6.495, 0.314, 0.479, 0x68392a, 0.048, g)
  for (const s of [-1, 0, 1]) {
    r.box(s * 2.021, 3.297, -0.569, 1.732, 0.036, 0.187, r.glow(warm, 2.5), 0.011, g)
    face(g, s * 2.021, 2.242, -0.703, 1.967, 2.041, backlight)
  }
  for (let k = 0; k < 4; k++) {
    const y = 1.218 + 0.508 * k
    r.box(0, y, -0.543, 6.17, 0.078, 0.345, putty, 0.016, g)
    r.box(0, y, -0.366, 6.207, 0.061, 0.02, 'brass', 0.006, g)
    r.box(0, y - 0.036, -0.461, 6.154, 0.023, 0.139, r.glow(warm, 1.362), 0.005, g)
    for (let j = 0; j < 28; j++) {
      if (random() < 0.197) continue
      const bx = (j - 13.5) * 0.204 + random() * 0.04
      const h = 0.14 + random() * 0.144
      const color = bottles[Math.floor(random() * 5)]
      const radius = 0.047 + random() * 0.031
      const bottle = new T.Mesh(carafe, color)
      const height = h + 0.092
      bottle.position.set(bx, y + 0.042, -0.527)
      bottle.scale.set(radius, height, radius)
      bottle.rotation.y = random() * 0.824
      g.add(bottle)
      r.cyl(bx, y + 0.042 + height * 1.195, -0.527, radius * 0.426, 0.024, 'brass', 12, g)
      if (random() > 0.114) {
        r.cyl(
          bx,
          y + 0.042 + height * 0.379,
          -0.527,
          radius + 0.002,
          height * 0.319,
          random() > 0.6 ? putty : graphite,
          14,
          g,
        )
        r.cyl(bx, y + 0.042 + height * 0.391, -0.523 + radius, 0.018, 0.008, 'brass', 6, g).rotation.x =
          pi / 2
      }
    }
  }
  for (const i of [-3, -1, 1, 3]) r.box(i * 1.015, 2.084, -0.503, 0.092, 2.507, 0.449, 'brass', 0.018, g)
  r.box(0, 0.493, 1.011, 6.76, 0.983, 0.688, 0x753b27, 0.051, g)
  const enamel = new T.MeshStandardMaterial({ color: 0x46392f, metalness: 0.57, roughness: 0.21 })
  r.box(0, 1.048, 0.991, 7.068, 0.158, 0.924, enamel, 0.064, g)
  r.box(0, 1.031, 1.453, 6.96, 0.022, 0.009, 'brass', 0.005, g)
  r.box(0, 0.933, 1.364, 6.738, 0.078, 0.036, r.glow(0xffb965, 2.542), 0.012, g)
  r.cyl(0, 0.177, 1.576, 0.037, 6.705, 'brass', 16, g).rotation.z = pi / 2
  for (let i = -3; i <= 3; i++) {
    r.box(i * 0.945, 0.547, 1.352, 0.844, 0.551, 0.064, 0x8d5b3c, 0.031, g)
    r.box(i * 0.945, 0.548, 1.381, 0.777, 0.491, 0.031, 0x543423, 0.015, g)
    r.cyl(i * 0.969, 0.176, 1.458, 0.033, 0.261, 'brass', 12, g).rotation.x = pi / 2
    if (i % 2 === 0) {
      r.cyl(i * 0.942, 0.049, 1.891, 0.226, 0.084, 'chrome', 18, g)
      r.cyl(i * 0.942, 0.387, 1.891, 0.058, 0.708, 'steel', 12, g)
      r.cyl(i * 0.942, 0.744, 1.891, 0.248, 0.101, rust, 24, g)
      band(r, g, i * 0.942, 0.334, 1.891, 0.156, 0.021, 'chrome')
    }
  }
  for (let j = 0; j < 5; j++) tankard(r, r.group(0, 0.273, 0, 0, g), 1.641 + j * 0.186, 1.091, -0.44)
  const wine = glassBottle(0xb54832)
  const goblet = new T.LatheGeometry(
    [
      new T.Vector2(0.008, 0),
      new T.Vector2(0.045, 0.017),
      new T.Vector2(0.061, 0.057),
      new T.Vector2(0.05, 0.1),
    ],
    16,
  )
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const bx = s * (0.205 + j * 0.156)
      r.cyl(bx, 1.136, 1, 0.05, 0.014, 'chrome', 12, g)
      r.cyl(bx, 1.2, 1, 0.011, 0.13, 'steel', 12, g)
      const glass = new T.Mesh(goblet, wine)
      glass.position.set(bx, 1.249, 1)
      g.add(glass)
      r.cyl(bx, 1.326, 1, 0.055, 0.004, 0x561c18, 16, g)
      band(r, g, bx, 1.349, 1, 0.05, 0.003, 'chrome')
    }
    r.light(
      x + Math.sin(yaw) * 0.543 + s * 1.697 * Math.cos(yaw),
      2.571,
      z + Math.cos(yaw) * 0.543 - s * 1.697 * Math.sin(yaw),
      0xffab56,
      6.4,
      5.6,
    )
  }
}

export function lounge(r: Room) {
  floor(r, 16, 16, 7)
  ceiling(r, 16, 16, 4.5, 6, 0x71685c)
  const art = insignia()
  for (const s of sides) {
    const g = r.group(s * 8, 0, 0, (-s * pi) / 2)
    wall(r, g, 16, 4.5, 0x898475, 8)
    for (const z of [-5.848, 5.798]) {
      column(r, s * 7.438, z, 4.5, 0.387)
      if (s === 1 || z > 0) face(g, z, 2.253, 0.34, 1.464, 2.564, art)
    }
    r.box(s * 6.278, 2.25, -8, 3.444, 4.5, 0.187, putty)
    face(r.root, s * 6.192, 2.352, -7.862, 1.304, 2.282, art)
  }
  r.box(0, 0.665, -8, 9.365, 1.33, 0.195, putty)
  r.box(0, 4.025, -8, 9.365, 0.956, 0.195, putty)
  for (let i = -1; i <= 1; i++) {
    const g = r.group(3.163 * i, 0, -7.895)
    visor(r, g, 2.74, 2.107, 2.457, 0.291)
    for (const side of sides) r.box(side * 1.584, 2.435, -0.031, 0.407, 2.19, 0.176, putty, 0.018, g)
  }
  for (let i = 0; i < 2; i++) {
    r.box(0, 0.088 + i * 0.18, -6.056 - i * 0.216, 15.824, 0.176, 3.908 - 0.432 * i, 'deck', 0.018)
    r.box(0, 0.126 + i * 0.18, -4.103 - i * 0.432, 15.562, 0.028, 0.023, r.glow(0xffbd76, 1.426), 0.005)
  }
  r.height = (_x, z) => (z < -4.535 ? 0.356 : z < -4.103 ? 0.176 : 0)
  booth(r, 1.611, -6.217, -0.33, 0.356)
  booth(r, -2.08, -6.215, 0.391, 0.356)
  booth(r, 5.781, -2.035, -pi / 2, 0)
  booth(r, 5.811, 3.699, -pi / 2, 0)
  spirits(r, -6.552, -0.104, pi / 2)
  r.block(-6.193, 0, 2.509, 7.019)
  for (const i of [-2, 0, 2]) r.block(-4.655, -i * 0.942, 0.44, 0.44)
  triad(r, 1.269, -0.192)
  const table = r.group(-2.098, 0, -0.632)
  dome(r, table)
  r.block(-2.098, -0.632, 1.275, 1.275)
  for (const a of [-pi / 2, 0.02, 1.181]) {
    const x = Math.sin(a),
      z = Math.cos(a)
    clubChair(r, r.group(x, 0, -z, -a + pi + 0.123, table))
    r.block(-2.098 + x, -0.632 - z, 0.619, 0.588)
  }
  r.light(-2.098, 1.642, -0.632, 0xffd4ac, 5.911, 5.531)
  r.light(1.438, 2.835, -0.298, 0xffc790, 8.553, 5.381)
}
