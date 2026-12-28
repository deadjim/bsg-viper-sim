import * as T from 'three'
import { makeViper, rng } from '../models'
import type { Room } from './kit'
import { apron, cylinderWear, pressureDial } from './bayPaint'

// The service bay and catapult hall share the same shop stock.
const enamel = 0xa8a99e,
  putty = 0x84857a,
  iron = 0x494f54,
  graphite = 0x292d32
const warning = 0xbe592a,
  yellow = 0xc1944c,
  red = 0x953625
const half = Math.PI / 2,
  sides = [-1, 1]
type Finish = Parameters<Room['mat']>[0]
type V = [number, number, number]

function beam(r: Room, from: V, to: V, width: number, depth: number, m: Finish, g = r.root) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to)
  const p = a.clone().lerp(b, 0.5)
  const part = r.box(p.x, p.y, p.z, width, a.distanceTo(b), depth, m, 0, g)
  part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
  return part
}
function pipe(r: Room, from: V, to: V, radius: number, m: Finish, g = r.root) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to)
  const p = a.clone().lerp(b, 0.5)
  const part = r.cyl(p.x, p.y, p.z, radius, a.distanceTo(b), m, radius < 0.05 ? 8 : 16, g)
  part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
  return part
}
function hose(r: Room, points: V[], radius: number, m: Finish, g = r.root) {
  const spline = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  g.add(new T.Mesh(new T.TubeGeometry(spline, points.length * 5, radius, 8, false), r.mat(m)))
}

// Soft contact shadows, oil on the ground, and diffuse lamp spill complement
// the sharp key-light shadows. One radial mask per room.
function spill(r: Room) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.38, '#ffffffbf')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(c)
  const cache = new Map<number, T.MeshBasicMaterial>()
  return (x: number, z: number, w: number, d: number, color = 0, opacity = 0.75, y = 0.022, g = r.root) => {
    const id = color + opacity
    let m = cache.get(id)
    if (!m) {
      m = new T.MeshBasicMaterial({
        map,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: color ? T.AdditiveBlending : T.NormalBlending,
      })
      cache.set(id, m)
    }
    const plane = new T.Mesh(new T.PlaneGeometry(w, d), m)
    plane.rotation.x = -half
    plane.position.set(x, y, z)
    g.add(plane)
  }
}
type Spill = ReturnType<typeof spill>

function hoist(r: Room, x: number, z: number, g: T.Group) {
  const unit = r.group(x, 0, z, 0, g)
  r.box(0, 8.92, 0, 1.28, 0.43, 0.98, warning, 0.07, unit)
  for (const s of sides) {
    r.box(s * 0.51, 9.2, 0, 0.25, 0.4, 1, graphite, 0.05, unit)
    pipe(r, [s * 0.16, 8.8, 0], [s * 0.16, 6.9, 0], 0.018, 'rubber', unit)
  }
  r.box(0, 6.82, 0, 0.47, 0.4, 0.25, warning, 0.06, unit)
  pipe(r, [0, 6.82, -0.14], [0, 6.82, 0.14], 0.114, iron, unit)
  hose(
    r,
    [
      [0, 6.7, 0],
      [0, 6.53, 0],
      [0.1, 6.4, 0],
      [0, 6.22, 0],
      [-0.19, 6.27, 0],
      [-0.22, 6.39, 0],
    ],
    0.046,
    'steel',
    unit,
  )
}

function gantry(r: Room, z: number, width: number, h: number) {
  const g = r.group(0, h, z)
  const n = Math.round(width / 2)
  for (const s of sides) {
    for (const y of [0, -1.14]) r.box(0, y, s * 0.42, width, 0.15, 0.18, iron, 0, g)
    for (let i = 0; i < n; i++) {
      const x = width * (i / n - 0.5)
      beam(
        r,
        [x, i % 2 ? -1.14 : 0, s * 0.42],
        [x + width / n, i % 2 ? 0 : -1.14, s * 0.42],
        0.14,
        0.16,
        putty,
        g,
      )
      r.box(x, i % 2 ? -1.11 : -0.03, s * 0.42, 0.33, 0.25, 0.18, iron, 0, g)
    }
  }
  r.box(0, -1.27, 0, width, 0.12, 0.6, graphite, 0, g)
  for (const x of [-0.32, -0.16, 0.16, 0.32])
    pipe(r, [-width * 0.5, -0.24, x], [width * 0.5, -0.24, x], 0.07, graphite, g)
}

function deckLamp(r: Room, x: number, z: number, pool: Spill, warm = true) {
  r.box(x, 0.015, z, 0.26, 0.045, 0.74, graphite, 0.015)
  r.box(x, 0.044, z, 0.1, 0.02, 0.49, r.glow(warm ? 0xff9a47 : 0xb4ddff, 2.3), 0)
  pool(x, z, 1.16, 2.3, warm ? 0xff7e20 : 0x80caff, 0.11, 0.058)
}

// Servicing equipment. Low pressure bottles and the torpedo trolley have
// different loadouts on the same four-wheel tractor frame.
function cart(r: Room, x: number, z: number, fuel: boolean, pool: Spill) {
  const g = r.group(x, 0, z, 0)
  const paint = fuel ? warning : putty
  r.block(x, z, 1.6, 3.3)
  pool(x, z, 3.92, 5.76, 0, 0.91)
  pool(x, z, 2.41, 4.64, 0, 0.71)
  r.box(0, 0.43, 0, 1.38, 0.19, 2.72, paint, 0.05, g)
  r.box(0, 0.55, 0, 1.22, 0.068, 2.57, graphite, 0.015, g)
  for (const s of sides) {
    for (const p of sides) {
      const zz = p * 0.92
      pipe(r, [s * 0.47, 0.254, zz], [s * 0.78, 0.254, zz], 0.255, 'rubber', g)
      pipe(r, [s * 0.78, 0.254, zz], [s * 0.808, 0.254, zz], 0.168, iron, g)
      pipe(r, [s * 0.808, 0.254, zz], [s * 0.837, 0.254, zz], 0.08, 'steel', g)
      r.box(s * 0.57, 0.56, zz, 0.51, 0.074, 0.72, paint, 0.03, g)
    }
    // Rosette hubs, tie-down eyes and bayonet locks around both loads.
    for (const zz of [-0.92, 0.92]) {
      pipe(r, [s * 0.827, 0.254, zz], [s * 0.846, 0.254, zz], 0.052, graphite, g)
      for (let i = 0; i < 5; i++) {
        const a = 2 * Math.PI * i / 5
        const y = 0.254 + 0.116 * Math.cos(a), at = zz + 0.116 * Math.sin(a)
        pipe(r, [s * 0.804, y, at], [s * 0.826, y, at], 0.014, 'chrome', g)
      }
    }
    r.box(s * 0.693, 0.439, 0, 0.04, 0.113, 0.867, graphite, 0.011, g)
    for (let i = -2; i <= 2; i++)
      r.box(s * 0.723, 0.44, i * 0.154, 0.022, 0.109, 0.066, yellow, 0, g).rotation.x = 0.43
    const xx = s * 0.3
    const color = fuel ? yellow : enamel
    pipe(r, [xx, 0.89, -1.05], [xx, 0.89, 0.88], 0.24, color, g)
    for (const y of [-0.77, 0.53, 0.76])
      pipe(r, [xx, 0.89, y], [xx, 0.89, y + 0.081], 0.254, y === 0.53 ? 'steel' : graphite, g)
    const cap = new T.Mesh(new T.SphereGeometry(0.24, 20, 12), r.mat(color))
    cap.position.set(xx, 0.89, 0.88)
    cap.scale.z = fuel ? 0.74 : 1.85
    g.add(cap)
    for (const at of [-0.71, 0.79]) {
      r.box(s * 0.586, 0.711, at, 0.076, 0.248, 0.141, iron, 0.016, g)
      pipe(r, [s * 0.565, 0.827, at], [s * 0.637, 0.827, at], 0.05, 'steel', g)
      pipe(r, [s * 0.631, 0.827, at], [s * 0.652, 0.827, at], 0.027, graphite, g)
      pipe(r, [xx, 0.89, at - 0.024], [xx, 0.89, at + 0.008], 0.258, 'chrome', g)
    }
    if (fuel) {
      r.cyl(xx, 1.156, 0.317, 0.058, 0.165, 'brass', 10, g)
      r.cyl(xx, 1.19, 0.317, 0.072, 0.06, iron, 6, g)
      const handle = new T.Mesh(new T.TorusGeometry(0.111, 0.016, 6, 18), r.mat(red))
      handle.position.set(xx, 1.25, 0.317)
      handle.rotation.x = half
      g.add(handle)
      for (const angle of [0, half]) r.box(xx, 1.25, 0.317, 0.213, 0.024, 0.019, red, 0, g).rotation.y = angle
      pipe(r, [xx, 0.89, 1.03], [xx, 0.89, 1.21], 0.072, 'brass', g)
      pipe(r, [xx, 0.89, 1.19], [xx, 0.89, 1.25], 0.121, red, g)
      hose(
        r,
        [
          [xx, 0.89, 1.24],
          [xx * 2, 0.97, 1.31],
          [s * 0.79, 0.62, 0.87],
          [s * 0.83, 0.12, 0.12],
          [s * 0.81, 0.32, -0.81],
          [xx, 0.87, -1.08],
        ],
        0.037,
        'rubber',
        g,
      )
    } else {
      pipe(r, [xx, 0.89, 0.985], [xx, 0.89, 1.019], 0.236, warning, g)
      pipe(r, [xx, 0.89, 1.284], [xx, 0.89, 1.352], 0.088, iron, g)
      pipe(r, [xx, 0.89, 1.348], [xx, 0.89, 1.376], 0.063, graphite, g)
      for (const turn of [0, half])
        r.box(xx, 0.9, -0.91, 0.09, 0.68, 0.47, warning, 0.012, g).rotation.z = turn
    }
    pipe(r, [s * 0.47, 0.57, -1.24], [s * 0.47, 1.24, -1.62], 0.037, 'steel', g)
    r.box(s * 0.36, 0.44, 1.37, 0.17, 0.085, 0.034, r.glow(0xff5626, 0.68), 0.01, g)
  }
  pipe(r, [-0.51, 1.24, -1.62], [0.51, 1.24, -1.62], 0.042, graphite, g)
  r.sign(fuel ? 'DANGER  •  FUEL' : 'ORDNANCE', 0, 0.44, 1.37, 0.54, 0.13, '#d3c6a6', '#281d1a', g)
}

function serviceSteps(r: Room, pool: Spill) {
  // Staggered tread, handrail and washboard beside the open flight seat.
  const x = -3.8,
    z = 10.95
  const g = r.group(x, 0, z)
  r.block(x, z + 0.82, 1.53, 4.14)
  pool(x, z + 0.67, 3.2, 6.54, 0, 0.81)
  r.box(0, 1.74, -0.29, 1.4, 0.14, 1.82, 'grate', 0.012, g)
  for (let i = 0; i < 8; i++) {
    const y = 1.54 - i * 0.208,
      zz = 0.82 + i * 0.317
    r.box(0, y, zz, 1.33, 0.079, 0.345, 'grate', 0.01, g)
    r.box(0, y + 0.028, zz + 0.159, 1.33, 0.03, 0.057, yellow, 0, g)
  }
  for (const s of sides) {
    const xx = s * 0.65
    for (const zz of [-0.98, 0.46, 3.09]) pool(xx, zz, 0.58, 0.58, 0, 0.89, 0.025, g)
    beam(r, [xx, 1.65, 0.39], [xx, 0.08, 3.09], 0.13, 0.13, iron, g)
    pipe(r, [xx, 2.66, 0.46], [xx, 1.07, 3.09], 0.032, iron, g)
    for (const [zz, h] of [
      [-0.98, 1.8],
      [0.46, 2.66],
      [3.09, 1.07],
    ]) {
      pipe(r, [xx, 0.09, zz], [xx, h, zz], 0.034, iron, g)
      pipe(r, [xx, 0, zz], [xx, 0.17, zz], 0.089, 'rubber', g)
    }
    if (s > 0) {
      pipe(r, [xx, 1.7, -0.98], [xx, 2.66, -0.98], 0.034, iron, g)
      for (const y of [2.21, 2.66]) pipe(r, [xx, y, -0.98], [xx, y, 0.46], 0.034, iron, g)
    }
  }
}

function parked(r: Room, pool: Spill) {
  const { ship, hinge, plumes, exhaust } = makeViper(true)
  for (const { core, flare } of plumes) {
    ship.remove(core, flare)
    core.geometry.dispose()
    flare.material.dispose()
  }
  exhaust.dispose()
  for (const child of [...ship.children]) if (!child.visible) ship.remove(child)
  // Glass needs an inner surface once the rear canopy hinge is raised.
  hinge.traverse((o) => {
    if (o instanceof T.Mesh && o.material.envMap) {
      const glass = o.material.clone()
      glass.side = T.DoubleSide
      glass.transparent = true
      glass.opacity = 0.78
      glass.depthWrite = false
      o.material = glass
    }
  })
  noseCap(ship)
  // Average adjacent panel normals on the parked fighter only. Keep the
  // canopy frame, guns, vent slots and aft compressor rings hard-edged.
  ship.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    o.castShadow = !o.material.transparent
    o.receiveShadow = true
    const geo = o.geometry as T.BufferGeometry
    const pos = geo.attributes.position,
      n = geo.attributes.normal
    if (!pos || !n) return
    const normals = new Map<string, T.Vector3>()
    const key = (i: number) => [pos.getX(i), pos.getY(i), pos.getZ(i)].join(',')
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) > -1.74 || Math.abs(pos.getX(i)) > 0.84 || pos.getY(i) > 0.7) continue
      const k = key(i),
        v = normals.get(k) ?? new T.Vector3()
      normals.set(k, v.add(new T.Vector3().fromBufferAttribute(n, i)))
    }
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) > -1.74) continue
      const v = normals.get(key(i))
      if (!v) continue
      const u = new T.Vector3().fromBufferAttribute(n, i)
      if (u.dot(v.normalize()) > 0.54) {
        u.lerp(v, 0.83).normalize()
        n.setXYZ(i, u.x, u.y, u.z)
      }
    }
  })
  const locations = [
    [-5.6, 8],
    [10, 8],
    [10, -9],
    [-10, -9],
  ]
  for (const [i, [x, z]] of locations.entries()) {
    const fighter = i ? ship.clone() : ship
    fighter.position.set(x, 2.07, z)
    fighter.rotation.y = Math.PI
    fighter.userData.dynamic = true
    r.root.add(fighter)
    r.block(x, z - 0.84, 8, 6.47)
    r.block(x, z + 5.14, 1.55, 6.24)
    pool(x, z, 13.9, 10.95, 0, 0.86)
    pool(x, z + 3.38, 5.4, 11.6, 0, 0.75)
    pool(x + 0.36, z + 5.8, 3.12, 7.68, 0, 0.49)
    for (const [dx, dz] of [
      [0, 4.4],
      [1.05, -2.25],
      [-1.05, -2.25],
    ]) {
      pool(x + dx, z + dz, 1.9, 2.8, 0, 0.92)
    }
  }
  hinge.rotation.x = 1.03
  for (const side of sides) {
    const xx = -5.6 + side * 0.64
    pipe(r, [xx, 2.87, 9.4], [xx, 3.53, 8.49], 0.026, 'chrome')
    pipe(r, [xx, 2.87, 9.4], [xx, 3.23, 8.9], 0.048, iron)
  }

  // Fuselage access panels on the exposed starboard shoulder. The lettering
  // and fasteners follow the subtle taper from the nose to the windscreen.
  const cheek = r.group(-4.986, 1.968, 13.21, half - 0.039)
  const jet = r.group(0, 0, 0, 0, cheek)
  jet.rotation.z = 0.035
  r.sign('GALACTICA', 0.96, -0.024, 0.015, 0.88, 0.133, 'transparent', '#3b3935', jet)
  r.sign('V   •   01', 1.77, -0.024, 0.022, 0.43, 0.129, 'transparent', '#353433', jet)
  r.box(-0.41, -0.019, 0.018, 0.54, 0.274, 0.024, putty, 0.01, jet)
  r.box(-0.41, -0.019, 0.036, 0.498, 0.232, 0.033, iron, 0.013, jet)
  for (let k = 0; k < 6; k++)
    r.box(-0.59 + 0.072 * k, -0.019, 0.061, 0.036, 0.167, 0.021, graphite, 0.003, jet).rotation.z = 0.23
  for (let j = 0; j < 5; j++) r.box(-1.13 + j * 0.044, -0.028, 0.032, 0.025, 0.079, 0.021, red, 0, jet)
  for (const x of [-0.632, -0.177, 0.12, 0.186, 1.537, 1.96]) {
    for (const y of [0.111, -0.142]) pipe(r, [x, y, 0.009], [x, y, 0.054], 0.013, iron, jet)
  }
  // Retractable pneumatic line and machined connector.
  hose(
    r,
    [
      [-6.39, 8.87, 12],
      [-6.65, 6.28, 11.22],
      [-6.24, 5.14, 8.04],
      [-6.56, 3.82, 6.66],
      [-6.24, 2.92, 6.56],
    ],
    0.051,
    'rubber',
  )
  pipe(r, [-6.24, 2.91, 6.56], [-6.31, 3.14, 6.56], 0.092, 'brass')
  for (const y of [0.03, 0.12])
    pipe(r, [-6.24 - y * 0.3, 2.91 + y, 6.56], [-6.25 - y * 0.3, 2.94 + y, 6.56], 0.1, iron)
  serviceFittings(r)
  serviceSteps(r, pool)
}

function sideWall(r: Room, s: number, w: number, h: number, d: number, bay: boolean) {
  const g = r.group((s * w) / 2, 0, 0, -s * half)
  const n = bay ? 6 : 3,
    span = d / n
  r.box(0, h / 2, -0.18, d, h, 0.38, graphite, 0, g)
  const trim = r.glow(0xb1def9, 1.68)
  for (let i = 0; i < n; i++) {
    const xx = (i - (n - 1) / 2) * span
    const panel = r.group(xx, 0, 0, 0, g)
    // Rolling shutters recessed under the service gallery.
    r.box(0, 2.86, 0.022, span - 0.66, 5.7, 0.17, putty, 0, panel)
    r.box(0, 2.42, 0.14, span - 2.1, 4.84, 0.09, graphite, 0, panel)
    for (let j = 0; j < 29; j++) {
      const part = r.box(
        0,
        0.1 + j * 0.16,
        0.203,
        span - 2.25,
        0.143,
        0.098,
        i % 3 === 0 ? putty : iron,
        0,
        panel,
      )
      part.rotation.x = -0.27
    }
    for (const p of sides) {
      r.box(p * (span / 2 - 0.92), 2.38, 0.23, 0.18, 4.82, 0.24, iron, 0, panel)
      r.box(p * (span / 2 - 1.04), 2.42, 0.38, 0.046, 4.77, 0.09, 'steel', 0, panel)
      r.box(p * (span / 2 - 0.61), 2.1, 0.45, 0.29, 0.72, 0.25, graphite, 0.022, panel)
      r.box(p * (span / 2 - 0.61), 2.29, 0.59, 0.16, 0.17, 0.04, trim, 0, panel)
    }
    r.box(0, 5.11, 0.36, span - 0.82, 0.63, 0.71, iron, 0.04, panel)
    r.box(0, 4.89, 0.69, 3.2, 0.29, 0.21, graphite, 0.05, panel)
    r.box(0, 4.9, 0.813, 2.81, 0.092, 0.06, trim, 0.01, panel)
    r.box(0, 5.54, 0.6, span, 0.22, 1.53, 'grate', 0, panel)
    r.box(0, 5.58, 1.39, span, 0.37, 0.15, graphite, 0, panel)
    for (let j = -2; j <= 2; j++) r.box((j * span) / 5, 6.15, 1.39, 0.059, 1.15, 0.066, 'steel', 0, panel)
    for (const y of [6.17, 6.73]) r.box(0, y, 1.39, span, 0.054, 0.065, 'steel', 0, panel)
    if (bay) {
      for (let j = -1; j <= 1; j++) {
        const a = (j * (span - 1.52)) / 3
        r.box(a, 7.21, 0.11, (span - 1.69) / 3, 2.68, 0.19, putty, 0, panel)
        r.box(a, 7.08, 0.22, (span - 2.18) / 3, 1.32, 0.13, graphite, 0.055, panel)
        r.box(
          a,
          7.08,
          0.278,
          (span - 2.64) / 3,
          1.12,
          0.09,
          (i + j) % 4 === 0 ? r.glow(0x6d6553, 0.81) : 0x1f2528,
          0.026,
          panel,
        )
        r.box(a, 7.61, 0.33, (span - 3.1) / 3, 0.026, 0.06, trim, 0, panel)
        r.box(a, 7.11, 0.33, 0.056, 1.19, 0.06, iron, 0, panel)
      }
      for (let j = 0; j < 3; j++)
        pipe(r, [-span / 2, 8.88 + j * 0.41, 0.38], [span / 2, 8.88 + j * 0.41, 0.38], 0.174, iron, panel)
      if (i % 2 === 0)
        r.sign('S E C T O R   0' + (i + 1), 0, 3.36, 0.38, 2.7, 0.55, '#3d4245', '#b8b2a1', panel)
    }
  }
  // Heavy A-frame supports meeting the overhead gantry.
  for (let i = 1; i < n; i++) {
    const x = (i - n / 2) * span
    const pier = r.group(x, 0, 0.11, 0, g)
    const inset = bay ? 1.58 : 1.08
    r.block(s * (w / 2 - inset * 0.47), s * x, inset + 0.55, 1.63)
    r.box(0, h / 2, 0, 0.8, h, 1.04, iron, 0.057, pier)
    for (const p of sides) {
      beam(r, [p * 0.61, 0, 0.31], [p * 0.09, 4.9, inset], 0.36, 0.47, putty, pier)
      beam(r, [p * 0.61, 0, 0.55], [p * 0.09, 4.9, inset + 0.23], 0.23, 0.04, 'steel', pier)
      r.box(p * 0.6, 0.28, 0.4, 0.48, 0.52, 0.72, graphite, 0.044, pier)
    }
    beam(r, [0, 4.61, inset], [0, h - 0.57, 4.91], 0.72, 0.65, iron, pier)
    beam(r, [0, 4.61, inset + 0.34], [0, h - 0.57, 5.26], 0.82, 0.13, putty, pier)
    r.box(0, 4.77, inset, 0.95, 0.84, 0.81, iron, 0.083, pier)
    r.box(0, 4.75, inset + 0.42, 0.74, 0.29, 0.08, graphite, 0, pier)
    for (const p of sides)
      r.box(p * 0.15, 4.75, inset + 0.47, 0.19, 0.168, 0.046, r.glow(0xff541b, 2.5), 0, pier)
  }
}

function containment(r: Room) {
  const g = r.group(0, 0, -26.86)
  r.box(0, 9.95, -0.14, 36, 2.13, 1.13, iron, 0.12, g)
  for (const s of sides) {
    const x = s * 14.2
    r.box(x, 4.5, 0, 7.8, 9.02, 0.98, graphite, 0, g)
    for (let j = 0; j < 4; j++) {
      r.box(x, 1.13 + j * 2.24, 0.56, 7.64, 2.16, 0.34, putty, 0.077, g)
      r.box(x, 1.15 + j * 2.24, 0.76, 6.91, 1.86, 0.2, iron, 0.08, g)
      r.box(x, 1.19 + j * 2.24, 0.88, 5.62, 0.14, 0.08, graphite, 0, g)
    }
    r.block(x, -26.44, 7.85, 1.8)
    beam(r, [s * 13.54, 0, 1], [s * 6.86, 9.78, 1], 2.9, 0.42, putty, g)
    beam(r, [s * 13.54, 0, 1.24], [s * 6.86, 9.78, 1.24], 2.28, 0.16, iron, g)
    r.box(s * 10.36, 3, 0.97, 0.88, 6, 1.15, graphite, 0.056, g)
    r.box(s * 10.36, 2.5, 1.6, 0.43, 5, 0.35, 'steel', 0.055, g)
    for (let j = 0; j < 6; j++) {
      r.box(s * 10.36, 0.41 + j * 0.81, 1.86, 0.19, 0.55, 0.16, r.glow(0xabe4ff, 2.7), 0, g)
      r.box(s * 7.57, 9.56, 0.86, 0.84, 0.19, 0.23, r.glow(0xfe6c21, 2.5), 0, g)
      r.box(
        s * (8.94 - j * 0.46),
        7.57 + j * 0.329,
        1.67,
        0.39,
        0.182,
        0.2,
        r.glow(0xbdedff, 2.58),
        0.012,
        g,
      ).rotation.z = s * -0.63
    }
  }
  r.box(0, 9.06, 0.88, 14.3, 0.58, 1.32, graphite, 0.066, g)
  r.box(0, 8.74, 1.51, 13.44, 0.09, 0.17, r.glow(0x8edeff, 3.21), 0.021, g)
  r.box(0, 0.13, 0.88, 20, 0.26, 1.54, graphite, 0.02, g)
  r.box(0, 0.245, 1.67, 19, 0.09, 0.076, r.glow(0x96e4ff, 2.44), 0.012, g)
  r.sign('DECK  07   /   MAGNETIC CONTAINMENT', 0, 9.82, 1.12, 11.4, 0.76, '#24282b', '#b6b9ae', g)
  const field = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 } },
    vertexShader:
      'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float time;
    void main(){
      vec2 d=abs(2.*p-1.);
      float band=0.012*pow(0.5+0.5*sin(700.*p.y+time*2.),6.);
      float rim=.6*pow(max(d.x,d.y),19.);
      float pulse=sin(19.*p.y+time*.8)*.2+.8;
      gl_FragColor=vec4(.16,.53,.87,(.025+band+rim)*pulse);
    }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(20.28, 8.87), field)
  plane.position.set(0, 4.55, 0.56)
  g.add(plane)
  r.tick.push((t) => (field.uniforms.time.value = t))
}

function overhead(r: Room, w: number, h: number, d: number) {
  r.box(0, h + 0.15, 0, w, 0.3, d, 0x212327, 0)
  const light = r.glow(0xc5ddff, 1.98)
  for (const s of sides) {
    for (const a of [0.12, 0.32]) {
      const x = w * a * s
      r.box(x, h - 0.34, 0, 0.65, 0.68, d, iron, 0)
      r.box(x, h - 0.76, 0, 1, 0.18, d, graphite, 0)
      pipe(r, [x + s * 0.58, h - 0.59, -d * 0.5], [x + s * 0.58, h - 0.59, d * 0.5], 0.126, putty)
      for (let i = 0; i < (d > 30 ? 9 : 4); i++) {
        const z = d * ((i + 0.5) / (d > 30 ? 9 : 4) - 0.5)
        if (d < 30 && z < -4) continue
        r.box(x, h - 1.64, z, 1.3, 0.29, 3.8, graphite, 0.041)
        r.box(x, h - 1.81, z, 1.14, 0.14, 3.41, iron, 0.043)
        for (const p of sides) {
          r.box(x + p * 0.24, h - 1.89, z, 0.37, 0.068, 3.23, light, 0)
          r.box(x + p * 0.42, h - 1.19, z, 0.057, 0.73, 0.092, iron, 0)
        }
      }
    }
  }
}

export function landing(r: Room) {
  apron(r, 36, 54)
  const pool = spill(r)
  for (const s of sides) {
    sideWall(r, s, 36, 11, 54, true)
    for (let i = 0; i < 16; i++) deckLamp(r, 2.2 + s * 2.57, -24 + 3.12 * i, pool, i % 4 !== 0)
  }
  overhead(r, 36, 11, 54)
  for (let z = -24; z <= 24; z += 6) gantry(r, z, 36, 10.8)
  hoist(r, -6.4, 12, r.root)
  hoist(r, 8.2, -6, r.root)
  const flares: Parameters<typeof scatter>[1] = []
  for (const s of sides) {
    for (const z of [-18, -9, 0, 9, 18]) {
      flares.push([s * 16.99, 4.87, z, 1.87, 1.32, 0x88bfff, 0.14])
      flares.push([s * 5.1, 8.97, z, 3.26, 1.25, 0xaacaff, 0.063])
    }
    for (let i = 0; i < 16; i++)
      flares.push([2.2 + s * 2.57, 0.12, -24 + 3.12 * i, 0.68, 0.45, i % 4 ? 0xff9c4f : 0x96d2ff, 0.29])
  }
  scatter(r, flares)
  containment(r)
  parked(r, pool)
  cart(r, 3.36, 6.73, true, pool)
  cart(r, -12.91, 13.32, false, pool)
  cart(r, 13.7, -5.22, true, pool)
  cart(r, 8.78, 18.7, false, pool)
  r.light(-5.14, 6.92, 10.69, 0x84acff, 118, 11.1)
  r.light(-2.67, 4.78, 15.17, 0xe6d1be, 8, 6.9)
  r.light(9.41, 8.56, 8.13, 0xffd2a2, 113, 16)
  r.light(-6.51, 7.6, -8.4, 0xe7e6ff, 110, 16)
  r.light(0, 5.49, -22, 0x6fb7ff, 138, 17)
}

// Pairs of split shields in the two adjoining firing lanes. The center door
// is open so the original tapered cross-section is visible into the bore.
const bore: [number, number][] = [
  [4.83, 0],
  [4.93, 1.46],
  [4.23, 2.21],
  [4.44, 3.11],
  [3.95, 3.48],
  [3.62, 3.48],
  [1.02, 6.55],
  [0.34, 6.55],
  [0.18, 6.81],
  [0, 6.81],
]

function tubeMouth(r: Room, x: number, number: number, alarm: T.MeshBasicMaterial) {
  const g = r.group(x, 0, -10.5)
  const center = x === 0,
    w = center ? 5.44 : 4.29
  const contour = bore.map(([u, v]) => [u * (center ? 1 : 0.73), v * (center ? 1 : 0.89)])
  const white = r.glow(0xffe4b3, 1.6)
  const block = new T.Shape()
  block.moveTo(w, 0)
  for (const [u, v] of contour) block.lineTo(u, v)
  block.lineTo(0, 8.12)
  block.lineTo(w, 8.12)
  block.closePath()
  for (const s of sides) {
    const frame = new T.ExtrudeGeometry(block, {
      depth: 0.8,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelThickness: 0.041,
      bevelSize: 0.057,
    })
    if (s < 0) frame.rotateY(Math.PI).translate(0, 0, 0.8)
    g.add(new T.Mesh(frame, r.mat(putty)))
    if (!center) {
      // Heavy horizontal members and diagonal bracing on the armored leaves.
      r.box(s * (w * 0.5 + 0.022), 4, -0.23, w - 0.086, 8, 0.35, iron, 0.065, g)
      for (const y of [0.73, 2.92, 5.11]) {
        r.box(s * 1.88, y, -0.036, 3.52, 1.99, 0.093, graphite, 0.085, g)
        r.box(s * 1.88, y, -0.013, 3.28, 1.78, 0.11, putty, 0.072, g)
        r.box(s * 1.88, y, 0.052, 3.08, 1.57, 0.082, iron, 0.04, g)
      }
      r.box(s * 0.18, 3, 0.16, 0.24, 6.3, 0.2, 'steel', 0.034, g)
      beam(r, [s * 0.18, 0.25, 0.16], [s * 2.94, 3.33, 0.16], 0.31, 0.22, enamel, g)
      for (const y of [0.67, 1.43, 2.19, 2.95]) {
        r.box(s * 0.19, y, 0.29, 0.26, 0.31, 0.12, graphite, 0.024, g)
        pipe(r, [s * 0.19, y, 0.31], [s * 0.19, y, 0.37], 0.076, 'chrome', g)
      }
    }
    for (let i = 1; i < contour.length; i++) {
      const [u, v] = contour[i - 1],
        [a, b] = contour[i]
      beam(r, [s * u, v, 0.83], [s * a, b, 0.83], 0.28, 0.33, graphite, g)
      beam(r, [s * u, v, 1.07], [s * a, b, 1.07], 0.15, 0.18, center ? enamel : iron, g)
      if (i === 6) {
        for (let j = 0; j < 10; j++) {
          const t = (j + 0.5) / 10
          pipe(
            r,
            [s * (u + t * (a - u)), v + t * (b - v), 1.14],
            [s * (u + t * (a - u)), v + t * (b - v), 1.19],
            0.039,
            graphite,
            g,
          )
        }
        beam(r, [s * (u + 0.54), v + 0.28, 0.84], [s * (a + 0.54), b + 0.28, 0.84], 0.48, 0.09, iron, g)
        beam(
          r,
          [s * (u + 0.54), v + 0.28, 0.92],
          [s * (a + 0.54), b + 0.28, 0.92],
          0.13,
          0.076,
          center ? white : graphite,
          g,
        )
      }
    }
    const x = s * (w - 0.72)
    r.box(x, 5.52, 0.87, 1.02, 1.88, 0.28, graphite, 0.06, g)
    r.box(x, 5.52, 1.01, 0.81, 1.63, 0.086, iron, 0.043, g)
    for (let j = 0; j < 8; j++) r.box(x, 4.93 + j * 0.163, 1.093, 0.68, 0.098, 0.078, 'dark', 0, g)
    const lampX = s * (w - 2)
    r.box(lampX, 6.62, 0.95, 0.82, 1.18, 0.44, iron, 0.09, g)
    r.box(lampX, 6.62, 1.16, 0.64, 1.04, 0.24, graphite, 0.05, g)
    for (const y of [6.41, 6.82]) {
      pipe(r, [lampX, y, 1.21], [lampX, y, 1.35], 0.188, 'steel', g)
      pipe(r, [lampX, y, 1.35], [lampX, y, 1.53], 0.14, y < 6.6 ? alarm : r.glow(0xff8b19, 2.16), g)
    }
    r.box(s * (w - 0.51), 1.74, 1.19, 0.52, 2.87, 0.52, iron, 0.04, g)
    for (const y of [1.23, 1.54, 1.85, 2.16]) {
      r.box(s * (w - 0.51), y, 1.46, 0.36, 0.168, 0.05, graphite, 0.013, g)
      r.box(s * (w - 0.51), y, 1.52, 0.21, 0.049, 0.076, white, 0.012, g)
    }
  }
  const signY = center ? 7.35 : 5.28
  // Small back-lit number plates fixed to the lintel, with the dormant
  // doors carrying dark enamel plates and exposed metal retainers.
  const wSign = center ? 2.57 : 2.12,
    hSign = center ? 0.65 : 0.56
  r.box(0, signY, 0.74, wSign - 0.15, 0.31, 1.42, iron, 0.03, g)
  r.box(0, signY, 1.45, wSign + 0.16, hSign + 0.13, 0.23, graphite, 0.047, g)
  r.sign(
    'TUBE   0' + number,
    0,
    signY,
    1.571,
    wSign,
    hSign,
    center ? '#874326' : '#313332',
    center ? '#eed9ad' : '#c5c3ad',
    g,
  )
  for (const s of sides) {
    r.box(s * (wSign * 0.5 + 0.038), signY, 1.577, 0.057, hSign, 0.033, putty, 0, g)
    r.box(s * (wSign * 0.45), signY + hSign * 0.56, 1.151, 0.173, 0.183, 0.86, iron, 0.016, g)
  }
}

function launchTunnel(r: Room) {
  const g = r.group(0, 0, -10.57)
  const white = r.glow(0xbbd9ff, 2.4)
  const crimson = r.glow(0xff351a, 1.17)
  // Reflected blue work light is baked into the facing of the tunnel
  // armor. Alternating shadow bays keep the rhythm of the exposed ribs.
  const frost = (r.mat(0xb8c0be) as T.MeshStandardMaterial).clone()
  frost.emissive.setHex(0x4c5a69)
  const cool = (r.mat(0x9eacba) as T.MeshStandardMaterial).clone()
  cool.emissive.setHex(0x344155)
  const work = r.glow(0xb1cbdf, 1.11)
  r.box(0, 0, -19, 10, 0.08, 39, graphite, 0, g)
  r.box(0, 3.5, -38, 10, 7, 0.5, 'rubber', 0, g)
  for (const s of sides) {
    for (let i = 1; i < bore.length; i++) {
      const [u, v] = bore[i - 1],
        [a, b] = bore[i]
      beam(r, [s * u, v, -19], [s * a, b, -19], 0.26, 38, iron, g)
    }
    for (let j = 0; j < 11; j++) {
      const z = -0.12 - j * 3.58
      const pale = j === 0 || j === 1 || j === 2 || j === 6 || j === 7
      const color = pale ? work : j % 4 === 0 ? white : crimson
      for (let i = 1; i < bore.length; i++) {
        const [u, v] = bore[i - 1],
          [a, b] = bore[i]
        beam(r, [s * u, v, z], [s * a, b, z], 0.65, 0.52, j === 0 ? iron : pale ? cool : putty, g)
        beam(r, [s * u, v, z + 0.26], [s * a, b, z + 0.26], 0.43, 0.099, graphite, g)
        if ([2, 4, 6, 7].includes(i))
          beam(r, [s * u, v, z + 0.319], [s * a, b, z + 0.319], 0.056, 0.049, j === 0 ? iron : color, g)
      }
      const depth = z - 1.87
      for (let i = 0; i < 3; i++) {
        const a = 3.64 - 0.86 * i,
          b = 3.52 + 1.01 * i
        beam(
          r,
          [s * a, b, depth],
          [s * (a - 0.83), b + 0.98, depth],
          0.378,
          2.82,
          pale ? ((i + j) % 3 === 1 ? cool : frost) : putty,
          g,
        )
        if (j < 4 && i === (s > 0 ? 1 : 0)) {
          beam(
            r,
            [s * (a - 0.12), b + 0.13, depth],
            [s * (a - 0.81), b + 0.93, depth],
            0.41,
            1.67,
            graphite,
            g,
          )
          for (let k = 0; k < 3; k++)
            beam(
              r,
              [s * (a - 0.16), b + 0.18, depth - 0.59 + k * 0.53],
              [s * (a - 0.76), b + 0.88, depth - 0.59 + k * 0.53],
              0.45,
              0.21,
              iron,
              g,
            )
        }
      }
      if (j < 4) {
        // Light rake across the lower beveled armor, stopping at each flange.
        beam(r, [s * 4.84, 1.36, depth], [s * 4.14, 2.07, depth], 0.41, 2.83, pale ? frost : putty, g)
        beam(r, [s * 4.21, 2.34, depth], [s * 4.31, 3.09, depth], 0.51, 2.84, pale ? cool : iron, g)
        r.box(s * 3.87, 2.81, depth, 0.14, 0.054, 2.17, j === 2 ? crimson : work, 0, g)
      }
      for (let i = 0; i < 5; i++) {
        r.box(s * 4.69, 0.72, z - 0.57 - i * 0.52, 0.37, 1.13, 0.35, putty, 0, g)
        r.box(s * 4.48, 0.72, z - 0.57 - i * 0.52, 0.05, 0.91, 0.19, graphite, 0, g)
      }
      pipe(r, [s * 3.61, 0.92, z - 0.27], [s * 3.61, 0.92, z + 0.26], 0.36, iron, g)
      pipe(r, [s * 3.61, 0.92, z - 0.17], [s * 3.61, 0.92, z + 0.1], 0.39, yellow, g)
      r.box(s * 1.75, 0.19, z, 0.41, 0.33, 3.59, iron, 0, g)
      r.box(s * 1.75, 0.41, z, 0.31, 0.12, 3.59, 'chrome', 0, g)
      r.box(s * 1.79, 0.501, z, 0.06, 0.09, 2.62, color, 0, g)
      r.box(s * 3.93, 2.17, z - 1.51, 0.37, 0.58, 1.78, graphite, 0.052, g)
      r.box(s * 3.68, 2.17, z - 1.51, 0.17, 0.21, 1.35, color, 0, g)
    }
    pipe(r, [s * 3.61, 0.92, 0], [s * 3.61, 0.92, -38], 0.28, enamel, g)
  }
  r.box(0, 6.28, -19, 0.26, 0.49, 38, graphite, 0, g)
  r.box(0, 6.04, -19, 0.059, 0.095, 38, white, 0, g)
  for (const [x, y] of [
    [-0.53, 1.5],
    [0.53, 1.5],
    [0, 2.43],
  ])
    pipe(r, [x, y, -38], [x, y, -37], 0.31, white, g)
}

function cradle(r: Room, pool: Spill) {
  const wear = cylinderWear()
  r.block(0, -3.04, 9.23, 14.92)
  pool(0, -2, 12.14, 17.33)
  r.box(0, 0.057, -3.07, 8.83, 0.113, 14.79, 0x17191c, 0.046)
  for (let j = 0; j < 12; j++) {
    const z = 4.11 - j * 1.19
    r.box(0, 0.186, z, 1.29, 0.23, 0.37, 0x27292a, 0.025)
    for (const s of sides) {
      r.box(s * 0.564, 0.382, z, 0.27, 0.185, 0.31, iron, 0.021)
      r.cyl(s * 0.551, 0.488, z, 0.061, 0.038, 'chrome', 6)
    }
  }
  r.box(0, 0.33, -3.03, 0.37, 0.34, 14.77, 'steel')
  for (let i = 0; i < 33; i++) r.box(0, 0.22, -10.21 + i * 0.44, 1.46, 0.23, 0.15, putty, 0.018)
  for (const s of sides) {
    r.box(s * 3.11, 0.25, -3.02, 2.27, 0.15, 14.8, 'grate')
    r.box(s * 0.74, 0.445, -3.02, 0.32, 0.39, 14.82, iron, 0.034)
    r.box(s * 0.74, 0.666, -3.02, 0.263, 0.083, 14.77, 'chrome')
    r.box(s * 0.74, 0.716, -3.02, 0.078, 0.027, 14.71, graphite, 0.006)
    r.box(s * 1.75, 0.35, -3.02, 0.41, 0.39, 14.8, putty, 0.04)
    r.box(s * 1.75, 0.59, -3.02, 0.33, 0.15, 14.77, 'chrome')
    for (let j = 0; j < 10; j++) {
      const z = 3.56 - j * 1.45
      r.box(s * 1.79, 0.68, z, 0.07, 0.04, 0.97, r.glow(0xffbd6d, 1.8), 0)
      r.box(s * 4.26, 0.42, z, 0.38, 0.42, 1.37, putty, 0.05)
      r.box(s * 4.26, 0.63, z, 0.26, 0.12, 0.83, graphite, 0.03)
      r.box(s * 4.26, 0.71, z, 0.086, 0.04, 0.61, r.glow(0xbfe1ff, 1.8), 0)
      if (j % 2 === 0) {
        r.box(s * 3.63, 0.62, z, 0.36, 0.59, 0.29, graphite, 0.03)
        pipe(r, [s * 3.63, 0.95, z - 0.11], [s * 3.63, 0.95, z + 0.11], 0.27, iron)
        pipe(r, [s * 3.63, 0.95, z + 0.11], [s * 3.63, 0.95, z + 0.19], 0.25, yellow)
      }
    }
    pipe(r, [s * 3.63, 0.95, -10.54], [s * 3.63, 0.95, 4.32], 0.186, wear.cream)
    pipe(r, [s * 3.63, 0.95, 4.31], [s * 3.63, 0.95, 4.44], 0.199, iron)
    pipe(r, [s * 3.63, 0.95, 4.44], [s * 3.63, 0.95, 4.48], 0.126, graphite)
    for (let j = 0; j < 8; j++) {
      const z = 4.03 - j * 1.81
      pipe(r, [s * 3.63, 0.95, z], [s * 3.63, 0.95, z + 0.13], 0.211, iron)
      pipe(r, [s * 3.63, 0.95, z + 0.035], [s * 3.63, 0.95, z + 0.069], 0.216, 'chrome')
      pipe(r, [s * 3.63, 0.95, z + 0.131], [s * 3.63, 0.95, z + 0.167], 0.202, yellow)
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      pipe(
        r,
        [s * 3.63 + 0.159 * Math.cos(a), 0.95 + 0.159 * Math.sin(a), 4.39],
        [s * 3.63 + 0.159 * Math.cos(a), 0.95 + 0.159 * Math.sin(a), 4.476],
        0.015,
        'chrome',
      )
    }
    // Hydraulic saddle, nickel ram, pivot and pressure hoses.
    for (const z of [1.03, -5.13]) {
      r.box(s * 1.24, 0.68, z, 1.28, 0.31, 1.53, graphite, 0.043)
      r.box(s * 1.27, 0.948, z, 1.01, 0.235, 1.22, putty, 0.032)
      r.box(s * 1.29, 1.09, z, 0.89, 0.12, 0.78, 'rubber', 0.041)
      pipe(r, [s * 1.37, 0.41, z + 0.51], [s * 1.37, 0.41, z + 2.75], 0.215, wear.alloy)
      pipe(r, [s * 1.37, 0.41, z + 2.74], [s * 1.37, 0.41, z + 3.11], 0.187, 'chrome')
      for (const offset of [0.69, 0.96, 2.43, 2.59])
        pipe(r, [s * 1.37, 0.41, z + offset], [s * 1.37, 0.41, z + offset + 0.089], 0.24, yellow)
      pipe(r, [s * 2.97, 0.5, z], [s * 2.42, 1.47, z], 0.109, 'steel')
      pipe(r, [s * 2.97, 0.5, z], [s * 2.64, 1.1, z], 0.157, wear.safety)
      pipe(r, [s * 2.42, 1.47, z - 0.51], [s * 2.42, 1.47, z + 0.51], 0.21, 'dark')
      beam(r, [s * 2.49, 1.47, z], [s * 1.65, 0.84, z], 0.189, 0.58, iron)
      beam(r, [s * 2.42, 1.6, z], [s * 1.58, 0.97, z], 0.122, 0.53, 'rubber')
      pipe(r, [s * 2.99, 0.67, z], [s * 2.99, 0.67, z + 0.19], 0.077, 'brass')
      pipe(r, [s * 2.41, 1.41, z + 0.51], [s * 2.41, 1.41, z + 0.62], 0.072, 'brass')
      hose(
        r,
        [
          [s * 2.99, 0.67, z + 0.18],
          [s * 3.15, 0.43, z + 0.39],
          [s * 2.17, 0.51, z + 0.95],
          [s * 2.41, 1.41, z + 0.62],
        ],
        0.044,
        'rubber',
      )
    }
    for (const dz of s < 0 ? [1.78, 1.96, 2.16] : [0.42, 0.63]) {
      pipe(r, [s * 3.58, 0.95, dz], [s * 3.42, 0.71, dz], 0.079, 'brass')
      hose(
        r,
        [
          [s * 3.42, 0.71, dz],
          [s * 3.15, 0.42, dz + 0.37],
          [s * 2.4, 0.37, dz + 1.05],
          [s * 2.14, 0.54, dz + 1.45],
          [s * 1.89, 0.5, dz + 1.37],
        ],
        0.041,
        'rubber',
      )
      pipe(r, [s * 1.84, 0.5, dz + 1.37], [s * 2, 0.5, dz + 1.37], 0.063, 'steel')
    }
    r.box(s * 1.17, 0.345, 4.33, 1.72, 0.35, 0.42, iron, 0.038)
    r.box(s * 1.17, 0.352, 4.536, 1.56, 0.287, 0.033, graphite, 0.009)
    for (const y of [0.19, 0.515]) r.box(s * 1.17, y, 4.557, 1.66, 0.037, 0.029, 'steel', 0.009)
    for (let i = -3; i <= 3; i++)
      r.box(s * 1.17 + i * 0.2, 0.349, 4.556, 0.087, 0.27, 0.018, wear.safety, 0).rotation.z = -0.46
  }
  // Ground engineer's umbilical: a pressure gauge and loose hose hang off
  // the right rail, with a service pendant on the opposite side.
  const rack = r.group(3.13, 0, 3.17, -0.48)
  r.box(0, 0.43, 0, 0.59, 0.18, 0.42, iron, 0.033, rack)
  pipe(r, [0, 0.49, 0], [0, 1.14, 0], 0.061, 'brass', rack)
  for (const y of [0.562, 0.857, 0.913]) {
    r.cyl(0, y, 0, 0.083, 0.058, iron, 6, rack)
    r.cyl(0, y + 0.037, 0, 0.072, 0.016, 'chrome', 18, rack)
  }
  const housing = r.group(0, 1.143, 0, 0, rack)
  housing.rotation.x = -0.16
  r.box(0, 0, 0, 0.451, 0.447, 0.207, iron, 0.041, housing)
  r.box(0, 0, 0.093, 0.413, 0.407, 0.093, wear.alloy, 0.024, housing)
  for (const a of sides)
    for (const b of sides) {
      pipe(r, [a * 0.173, b * 0.17, 0.132], [a * 0.173, b * 0.17, 0.158], 0.014, 'chrome', housing)
      r.box(a * 0.173, b * 0.17, 0.159, 0.018, 0.004, 0.004, graphite, 0, housing).rotation.z = b * 0.56
    }
  pipe(r, [0, 0, 0.138], [0, 0, 0.156], 0.186, graphite, housing)
  const face = new T.Mesh(new T.CircleGeometry(0.154, 40), pressureDial())
  face.position.z = 0.16
  housing.add(face)
  const bezel = new T.Mesh(new T.TorusGeometry(0.161, 0.019, 8, 40), r.mat('chrome'))
  bezel.position.z = 0.175
  housing.add(bezel)
  const seal = new T.Mesh(new T.TorusGeometry(0.144, 0.007, 6, 40), r.mat('rubber'))
  seal.position.z = 0.165
  housing.add(seal)
  beam(r, [-0.021, -0.017, 0.166], [0.084, 0.068, 0.166], 0.008, 0.005, 0x661d15, housing)
  pipe(r, [0, 0, 0.166], [0, 0, 0.18], 0.016, graphite, housing)
  pipe(r, [0, 0, 0.18], [0, 0, 0.184], 0.009, 'chrome', housing)
  pipe(r, [0, 0.721, 0], [0.31, 0.721, 0], 0.047, 'brass', rack)
  for (const x of [0.084, 0.144, 0.266]) pipe(r, [x, 0.721, 0], [x + 0.032, 0.721, 0], 0.066, iron, rack)
  pipe(r, [-0.11, 0.721, 0], [0, 0.721, 0], 0.038, 'chrome', rack)
  pipe(r, [-0.112, 0.721, -0.052], [-0.112, 0.721, 0.126], 0.043, 'brass', rack)
  const valve = new T.Mesh(new T.TorusGeometry(0.071, 0.014, 6, 18), r.mat(red))
  valve.position.set(-0.112, 0.721, 0.119)
  rack.add(valve)
  for (const rotation of [0, half])
    r.box(-0.112, 0.721, 0.119, 0.133, 0.019, 0.019, red, 0, rack).rotation.z = rotation
  hose(
    r,
    [
      [3.39, 0.721, 3.31],
      [3.31, 0.51, 3.52],
      [2.74, 0.4, 3.91],
      [2.23, 0.4, 3.73],
      [2.25, 0.41, 3.24],
      [2.76, 0.5, 2.53],
      [3.48, 0.86, 2.27],
    ],
    0.038,
    'rubber',
  )
  const pad = r.group(-2.9, 0.8, 3.38, 0.38)
  pad.scale.setScalar(0.83)
  pipe(r, [0, -0.54, 0], [0, 0.02, 0], 0.089, iron, pad)
  r.box(0, 0, 0, 0.68, 0.82, 0.26, graphite, 0.075, pad)
  r.box(0, 0, 0.123, 0.6, 0.74, 0.08, wear.alloy, 0.028, pad)
  r.box(0, 0.115, 0.181, 0.51, 0.33, 0.075, 'rubber', 0.025, pad)
  r.sign('PRESSURE', 0, 0.165, 0.224, 0.43, 0.13, '#162625', '#76ab9a', pad)
  for (let i = 0; i < 11; i++)
    r.box(-0.191 + 0.038 * i, 0.046, 0.225, 0.023, 0.06, 0.021, i > 8 ? iron : r.glow(0xffb458, 1), 0, pad)
  for (let i = 0; i < 4; i++)
    pipe(
      r,
      [-0.18 + 0.12 * i, -0.165, 0.15],
      [-0.18 + 0.12 * i, -0.165, 0.256],
      0.042,
      i === 3 ? red : graphite,
      pad,
    )
  hose(
    r,
    [
      [-3.12, 0.73, 3.46],
      [-3.12, 0.58, 3.96],
      [-2.61, 0.49, 4.13],
      [-2.36, 0.56, 3.8],
      [-2.91, 0.62, 2.52],
    ],
    0.029,
    'rubber',
  )
  r.box(0, 0.342, 4.53, 0.796, 0.238, 0.171, graphite, 0.021)
  r.sign('CATAPULT', 0, 0.342, 4.621, 0.741, 0.155, '#2c2d2b', '#beb4a0')
}

// Slab cheek guards, striped pharaonic crest and brow lamp of the
// original-series warrior helmet. The inside stays dark in the rack.
function helmet(r: Room, x: number, y: number, z: number, g: T.Group) {
  const crown = r.group(x, y, z, Math.sin(g.position.x * 3.2 + 2.3) * 0.81, g)
  const shell = new T.Mesh(new T.SphereGeometry(0.224, 24, 12, 0, Math.PI * 2, 0, half), r.mat('brass'))
  shell.position.y = 0.19
  shell.scale.z = 1.09
  crown.add(shell)
  const insert = new T.Mesh(new T.SphereGeometry(0.19, 16, 12), r.mat('rubber'))
  insert.position.set(0, 0.171, 0.005)
  crown.add(insert)
  r.box(0, 0.239, 0.213, 0.35, 0.083, 0.076, graphite, 0.03, crown)
  r.box(0, 0.217, 0.249, 0.28, 0.013, 0.023, r.glow(0xa1d6ff, 1.92), 0, crown)
  for (const s of sides) {
    r.box(s * 0.176, 0.123, 0.032, 0.091, 0.239, 0.39, 'brass', 0.037, crown).rotation.z = s * 0.11
    r.box(s * 0.155, 0.123, 0.133, 0.051, 0.224, 0.15, iron, 0.025, crown).rotation.z = s * 0.35
    pipe(r, [s * 0.203, 0.149, -0.011], [s * 0.239, 0.149, -0.011], 0.083, iron, crown)
    pipe(r, [s * 0.239, 0.149, -0.011], [s * 0.247, 0.149, -0.011], 0.065, 'brass', crown)
    for (let i = 0; i < 4; i++) {
      const strip = new T.Mesh(new T.TorusGeometry(0.225, 0.011, 5, 18, 3.08), r.mat(i % 2 ? 'brass' : iron))
      strip.position.set(s * (i + 0.47) * 0.025, 0.196, 0)
      strip.rotation.y = half
      strip.scale.set(1.11 - i * 0.011, 1 - i * i * 0.008, 1)
      crown.add(strip)
    }
  }
  r.box(0, 0.327, 0.214, 0.051, 0.101, 0.027, 'brass', 0.009, crown)
}

function lockers(r: Room, s: number, pool: Spill) {
  const x = s < 0 ? -8.86 : 8.47,
    z = s < 0 ? -0.92 : 0.02
  const g = r.group(x, 0, z, -s * (s < 0 ? 0.63 : 0.72))
  r.block(x - s * 0.18, z + 0.31, 4.28, 3.64)
  pool(x, z, 5.65, 3.98)
  r.box(0, 1.28, 0, 3.86, 2.54, 0.86, iron, 0.055, g)
  r.box(0, 0.134, 0, 3.93, 0.21, 0.92, graphite, 0.026, g)
  const names = [
    'APOLLO',
    'STARBUCK',
    'BOOMER',
    'SHEBA',
    'BOJAY',
    'GREENBEAN',
    'JOLLY',
    'GILES',
    'CREE',
    'SERINA',
  ]
  for (let i = 0; i < 5; i++) {
    const xx = (i - 2) * 0.746
    const slot = r.group(xx, 0, 0.43, 0, g)
    if (s > 0 && i < 3) {
      // The ready-use station has drawer stacks under the helmet cubbies
      // instead of another bank of identical full-height door leaves.
      r.box(0, 0.899, 0.181, 0.747, 1.507, 0.353, graphite, 0.027, slot)
      for (let row = 0; row < 4; row++) {
        const y = 0.323 + row * 0.29
        const reach = row === 2 && i === 1 ? 0.154 : 0
        r.box(
          0,
          y,
          0.375 + reach * 0.5,
          0.697,
          0.262,
          0.12 + reach,
          row % 2 === 0 ? iron : 0x5d625d,
          0.022,
          slot,
        )
        r.box(0, y + 0.045, 0.441 + reach, 0.456, 0.08, 0.037, graphite, 0.009, slot)
        r.box(0, y + 0.076, 0.474 + reach, 0.429, 0.026, 0.047, 'steel', 0.006, slot)
        r.box(-0.204, y - 0.069, 0.444 + reach, 0.118, 0.041, 0.015, row === 3 ? yellow : putty, 0, slot)
      }
      r.box(0, 1.478, 0.323, 0.687, 0.262, 0.226, iron, 0.015, slot)
    } else if (s < 0 && i === 3) {
      // A partly open locker. The tether and shoulder harness are visible
      // in the gap, with a weathered buckle across the waist.
      r.box(0, 0.924, 0.001, 0.706, 1.509, 0.042, 0x121416, 0.012, slot)
      pipe(r, [-0.335, 1.549, 0.226], [0.335, 1.549, 0.226], 0.025, 'steel', slot)
      for (const edge of sides) {
        hose(
          r,
          [
            [edge * 0.101, 1.548, 0.196],
            [edge * 0.195, 1.438, 0.228],
            [edge * 0.222, 1.119, 0.26],
            [edge * 0.119, 0.873, 0.28],
            [edge * 0.174, 0.462, 0.233],
          ],
          0.048,
          0x65432f,
          slot,
        )
        r.box(edge * 0.132, 0.814, 0.273, 0.238, 0.106, 0.06, 0x886247, 0.012, slot)
        r.box(edge * 0.187, 1.182, 0.292, 0.121, 0.07, 0.048, 'chrome', 0.012, slot)
      }
      r.box(0, 0.81, 0.294, 0.128, 0.11, 0.038, 'brass', 0.012, slot)
      const leaf = r.group(-0.354, 0.916, 0.433, -1.035, slot)
      r.box(0.349, 0, 0, 0.692, 1.494, 0.055, putty, 0.022, leaf)
      for (let j = 0; j < 5; j++)
        r.box(0.349, -0.587 + j * 0.079, 0.032, 0.395, 0.033, 0.028, graphite, 0, leaf)
      r.box(0.559, 0.177, 0.054, 0.11, 0.233, 0.071, graphite, 0.017, leaf)
      r.sign(names[i], 0.346, 0.563, 0.031, 0.512, 0.132, '#2f3435', '#efe0c5', leaf)
    } else {
      r.box(0, 0.92, 0.22, 0.72, 1.52, 0.43, i % 3 === 0 ? 0x83847a : putty, 0.029, slot)
      for (let j = 0; j < 6; j++) r.box(0, 0.32 + j * 0.073, 0.44, 0.39, 0.031, 0.06, graphite, 0, slot)
      r.box(0.227, 1.17, 0.45, 0.129, 0.29, 0.047, graphite, 0.018, slot)
      pipe(r, [0.227, 1.07, 0.51], [0.227, 1.27, 0.51], 0.022, 'chrome', slot)
      if (i === 2 || i === 4) {
        const note = r.group(-0.114, 1.091, 0.442, 0, slot)
        note.rotation.z = i === 2 ? 0.089 : -0.16
        r.box(0, 0, 0, 0.195, 0.257, 0.009, 0xbcb398, 0, note)
        for (let k = 0; k < 5; k++)
          r.box(-0.012, 0.065 - 0.031 * k, 0.012, 0.124 - 0.014 * (k % 3), 0.006, 0.005, graphite, 0, note)
        r.box(0, 0.11, 0.021, 0.045, 0.04, 0.025, red, 0.005, note)
      }
    }
    r.box(0, 1.98, 0.033, 0.72, 0.58, 0.04, 0x171c22, 0, slot)
    for (const side of sides) r.box(side * 0.345, 1.98, 0.23, 0.046, 0.63, 0.46, iron, 0, slot)
    r.box(0, 1.69, 0.23, 0.739, 0.049, 0.44, 'steel', 0, slot)
    r.box(0, 2.37, 0.22, 0.72, 0.19, 0.43, putty, 0.023, slot)
    r.box(0, 2.25, 0.22, 0.45, 0.036, 0.33, r.glow(0xffcf83, 0.66), 0, slot)
    if (s > 0 || i !== 3)
      r.sign(names[i + (s > 0 ? 5 : 0)], 0, 1.48, 0.449, 0.52, 0.136, '#2f3435', '#efe0c5', slot)
    if ((s < 0 ? [1, 3, 4] : [0, 2, 3]).includes(i)) helmet(r, 0, 1.73, 0.29, slot)
    else if (i !== 1) {
      r.box(0, 1.82, 0.27, 0.48, 0.177, 0.32, 'leather', 0.066, slot)
      for (const edge of sides) r.box(0.146 * edge, 1.82, 0.27, 0.035, 0.186, 0.326, iron, 0.012, slot)
    }
  }
  r.box(0, 2.53, 0.19, 3.9, 0.13, 1.46, 'steel', 0.025, g)
  if (s < 0) {
    r.box(0.61, 2.766, 0.27, 1.94, 0.36, 0.23, graphite, 0.024, g)
    r.sign('BLUE   SQUADRON', 0.61, 2.766, 0.392, 1.842, 0.309, '#29394a', '#c4c0b2', g)
  } else {
    const bag = r.group(-0.916, 2.614, 0.333, -0.24, g)
    r.box(0, 0.217, 0, 0.89, 0.419, 0.533, 0x554433, 0.094, bag)
    r.box(0, 0.315, 0.038, 0.903, 0.178, 0.513, 0x65503f, 0.061, bag)
    for (const side of sides) {
      r.box(side * 0.274, 0.223, 0.014, 0.075, 0.43, 0.564, 'rubber', 0.024, bag)
      r.box(side * 0.274, 0.228, 0.312, 0.093, 0.084, 0.037, 'brass', 0.013, bag)
    }
    hose(
      r,
      [
        [-0.156, 0.391, 0],
        [-0.131, 0.547, 0],
        [0.125, 0.547, 0],
        [0.155, 0.391, 0],
      ],
      0.026,
      'rubber',
      bag,
    )
    r.sign('FLIGHT   GEAR', 0, 0.22, 0.311, 0.389, 0.086, '#312b25', '#b1a583', bag)
  }
}

export function launch(r: Room) {
  apron(r, 28, 22)
  const pool = spill(r)
  overhead(r, 28, 8, 22)
  for (const z of [-2.9, 4.9]) gantry(r, z, 28, 7.91)
  const alarm = new T.MeshBasicMaterial({ color: 0xff2812 })
  const random = rng(819)
  for (const s of sides) {
    sideWall(r, s, 28, 8, 22, false)
    tubeMouth(r, s * 9.71, 8 + s, alarm)
    lockers(r, s, pool)
    for (let j = 0; j < 6; j++) {
      const x = s * (6.5 + j * 1.27)
      deckLamp(r, x, -3.87, pool)
      r.box(x, 0.23, -6.54, 1.22, 0.46, 4.74, 'grate', 0.012)
      r.box(x, 0.61, -6.54, 0.19, 0.29, 4.74, iron, 0.027)
      r.box(x, 0.77, -6.54, 0.136, 0.066, 4.74, 'chrome', 0.011)
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (8.48 + random() * 0.49),
        z = (s < 0 ? -1.05 : -0.17) + random() * 0.11
      hose(
        r,
        [
          [x, 2.51, z],
          [x, 5.42, z - 0.42],
          [x + s * 1.02, 5.57, z - 3.26],
          [x, 5.94, -5.23],
          [x, 5.96, -9.3],
        ],
        0.031 + random() * 0.037,
        'rubber',
      )
    }
    r.block(s * 9.72, -7.59, 8.69, 6.79)
    r.light(s * 6.66, 3.84, s < 0 ? 1.83 : 2.79, s < 0 ? 0xffdbc2 : 0xbed1f8, 33, 8.13)
  }
  tubeMouth(r, 0, 8, alarm)
  launchTunnel(r)
  cradle(r, pool)
  details(r)
  const pulse = r.light(-0.6, 2.75, -26.1, 0xff4927, 81, 13.6)
  r.light(-3.81, 4.99, -8.51, 0xb6d7ff, 67, 11.34)
  r.light(4.15, 3.29, -6.4, 0xffb268, 41, 8.4)
  r.tick.push((t) => {
    const level = Math.pow(0.5 + 0.5 * Math.sin(6 * t), 2)
    alarm.color.setRGB(0.72 + level * 4, 0.052 + 0.071 * level, 0.008)
    pulse.intensity = 58 + level * 82
  })
}

// Scatter from caged practical lamps hanging in the haze. Camera-facing
// kernels share one draw and remain depth-tested against the machinery.
function scatter(r: Room, lamps: [number, number, number, number, number, number, number][]) {
  const pos: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  for (const [x, y, z, w, h, c, level] of lamps) {
    const col = new T.Color(c).multiplyScalar(level)
    const n = pos.length / 3
    for (const dx of sides)
      for (const dy of sides) {
        pos.push(x, y, z)
        uv.push(w * dx, h * dy)
        colors.push(col.r, col.g, col.b)
      }
    indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  const mat = new T.ShaderMaterial({
    vertexColors: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    transparent: true,
    vertexShader: `varying vec2 p;varying vec3 k;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        k=color*smoothstep(0.,2.,-v.z);p=sign(uv);
        v.xy+=uv;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `varying vec2 p;varying vec3 k;
      void main(){
        float d=dot(p,p);
        gl_FragColor=vec4(k,exp(-6.*d)+.18*exp(-2.75*d));
      }`,
  })
  const m = new T.Mesh(geometry, mat)
  m.userData.dynamic = true
  r.root.add(m)
}

function details(r: Room) {
  const alerts: Parameters<typeof scatter>[1] = []
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const z = -11.16 - i * 4.28
      const hot = i === 3 || i === 4
      alerts.push([s * 3.43, 2.7, z, 3, 4.5, hot ? 0xfd1308 : 0x8fcaff, hot ? 0.13 : 0.047])
      alerts.push([s * 2.53, 1.07, z, 1.21, 0.95, hot ? 0xff3411 : 0xa9d5ff, hot ? 0.16 : 0.03])
      r.box(s * 2.91, 0.12, z, 0.47, 0.23, 2.72, iron, 0.027)
      r.box(s * 2.91, 0.244, z, 0.118, 0.047, 2.23, r.glow(hot ? 0xff411a : 0xb9e2ff, 1.24), 0)
    }
    alerts.push([s * 3.44, 6.41, -8.8, 1.74, 1.74, 0xeb2d18, 0.28])
    alerts.push([s * 2.48, 3.89, -10.13, 4.6, 3.25, 0xe32814, 0.016])
    alerts.push([s * 3.34, 6, 2.26, 2, 2, 0x96c5f8, 0.092])
    // Hose couplings, grease caps and worn caution paint on the running gear.
    for (let i = 0; i < 4; i++) {
      const z = 3.68 - 2.87 * i
      for (const d of [-0.39, 0.35]) {
        pipe(r, [s * 3.63, 0.95, z + d], [s * 3.63, 0.95, z + d + 0.044], 0.189, iron)
        pipe(r, [s * 3.63, 0.95, z + d + 0.05], [s * 3.63, 0.95, z + d + 0.096], 0.191, putty)
      }
      r.box(s * 3.6, 0.42, z, 0.57, 0.12, 0.81, iron, 0.037)
      r.box(s * 3.6, 0.49, z, 0.46, 0.085, 0.64, putty, 0.019)
      for (const offset of [-0.19, 0.19]) r.cyl(s * 3.45, 0.56, z + offset, 0.035, 0.056, 'chrome', 6)
    }
    pipe(r, [s * 3.63, 0.95, 4.49], [s * 3.63, 0.95, 4.52], 0.069, putty)
    pipe(r, [s * 3.63, 0.95, 4.52], [s * 3.63, 0.95, 4.54], 0.047, 'rubber')
    for (const z of [1.03, -5.13]) {
      for (const x of [2.19, 2.42, 2.65]) {
        pipe(r, [s * x, 1.48, z + 0.51], [s * x, 1.48, z + 0.56], x === 2.42 ? 0.138 : 0.052, 'steel')
        pipe(r, [s * x, 1.48, z + 0.56], [s * x, 1.48, z + 0.593], x === 2.42 ? 0.097 : 0.028, 'rubber')
      }
      pipe(r, [s * 2.42, 1.48, z + 0.59], [s * 2.42, 1.48, z + 0.618], 0.073, 'chrome')
      pipe(r, [s * 2.64, 1.1, z], [s * 2.6, 1.18, z], 0.167, graphite)
      pipe(r, [s * 2.68, 1, z], [s * 2.66, 1.04, z], 0.163, putty)
      r.box(s * 2.98, 0.478, z, 0.64, 0.32, 0.71, iron, 0.049)
      r.box(s * 1.29, 1.16, z, 0.76, 0.058, 0.72, iron, 0.023)
      for (let j = -2; j <= 2; j++) r.box(s * 1.29, 1.2, z + j * 0.135, 0.73, 0.05, 0.103, 'rubber', 0.018)
      for (let j = -2; j <= 2; j++)
        r.box(s * 1.29 + j * 0.15, 0.944, z + 0.619, 0.049, 0.164, 0.034, iron, 0.011)
    }
    for (let j = -3; j <= 3; j++)
      for (const y of [0.19, 0.515]) {
        pipe(r, [s * 1.17 + j * 0.2, y, 4.55], [s * 1.17 + j * 0.2, y, 4.577], 0.019, 'steel')
      }
    for (let j = 0; j < 4; j++) {
      const z = -7.51 + j * 2.82
      r.box(s * 4.21, 0.746, z, 0.41, 0.167, 0.58, iron, 0.04)
      r.box(s * 4.21, 0.824, z, 0.3, 0.058, 0.49, graphite, 0.014)
      r.box(s * 4.21, 0.874, z, 0.115, 0.05, 0.23, r.glow(0xff7223, 3.61), 0.022)
      alerts.push([s * 4.21, 0.94, z, 0.91, 0.66, 0xff5a28, 0.32])
    }
  }
  alerts.push([0, 2.03, -45, 4.6, 4.6, 0x98c1fd, 0.17])
  scatter(r, alerts)
}

// Deck-only forward fairing. Its scarf joint follows the steep diagonal
// cut of the 1978 full-size prop, with a thin rolled lip across the top.
// Keep the existing enamel and match the aft ring to the loft at -7.49.
function noseCap(ship: T.Group) {
  const body = ship.children.find((o) => o instanceof T.Mesh && o.geometry.attributes.position.getZ(0) < -8)
  if (!(body instanceof T.Mesh)) return
  const p = body.geometry.attributes.position
  const keep: number[] = []
  for (let i = 0; i < p.count; i += 3) {
    if (Math.min(p.getZ(i), p.getZ(i + 1), p.getZ(i + 2)) > -7.5) keep.push(i, i + 1, i + 2)
  }
  body.geometry.setIndex(keep)

  // Right half, from keel to crown. Aft x/y and corresponding x/y on
  // the inclined front face. Add vertices along the straight edges for
  // the rounded bends at the sides and the narrow red dorsal stripe.
  const halfProfile = [
    [0, -0.62, 0, -0.597],
    [0.34775, -0.62, 0.304, -0.597],
    [0.441375, -0.5052, 0.412, -0.524],
    [0.535, -0.3904, 0.466, -0.382],
    [0.535, -0.21, 0.47, -0.214],
    [0.535, -0.0296, 0.456, -0.068],
    [0.441375, 0.0852, 0.417, 0.03],
    [0.34775, 0.2, 0.342, 0.085],
    [0.204, 0.2, 0.183, 0.098],
    [0.19795, 0.20616, 0.176, 0.098],
    [0.1286675, 0.214, 0.119, 0.098],
    [0, 0.214, 0, 0.098],
  ]
  const profile = [
    ...halfProfile,
    ...halfProfile.slice(1, -1).reverse().map(([x, y, u, v]) => [-x, y, -u, v]),
  ]
  // Fraction along each generator, radial inset and surface finish.
  const sections = [
    [0, 0, 0xfff8e7],
    [0.38, 0, 0xfff8e7],
    [0.73, 0, 0xf8f4ec],
    [0.749, 0.002, 0x514d49],
    [0.76, 0.002, 0x534e46],
    [0.775, 0, 0xb2aba4],
    [0.958, 0, 0xb4b0ac],
    [0.989, 0.004, 0xaaa5a0],
    [1, 0.015, 0x9b9893],
    [1, 0.036, 0x878581],
    [1, 0.076, 0x898783],
  ]
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], colors: number[] = []
  const count = profile.length
  const mix = T.MathUtils.lerp
  for (const [j, [fraction, inset, finish]] of sections.entries()) {
    for (const [k, [x0, y0, x1, y1]] of profile.entries()) {
      const x = mix(x0, x1, fraction) * (1 - inset)
      const y = mix(y0, y1, fraction) * (1 - inset) - 0.25 * inset
      const z = mix(-7.49, -7.562 - (y1 + 0.597) * 1.054, fraction) +
        (y1 + 0.25) * inset * 1.054
      const n = pos.length / 3
      const stripe = j < 3 && Math.abs(x0) < 0.199 && y0 > 0.18
      const tint = new T.Color(stripe ? 0xe43d21 : finish)
      colors.push(tint.r, tint.g, tint.b)
      pos.push(x, y, z)
      uv.push((x + y * 0.22) / 5, z / 5)
      if (j) {
        const next = k < count - 1 ? n + 1 : n + 1 - count
        idx.push(n - count, n, next, next, next - count, n - count)
      }
    }
  }
  const front = pos.length / 3 - count
  for (let i = 1; i < count - 1; i++) idx.push(front, front + i + 1, front + i)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  ship.add(new T.Mesh(geo, body.material))
  parkedEngines(ship, body.material)
}

// On an idle fighter the intakes are unlit. Extend the flanged lip around
// each octagonal inlet and return the dark inner wall to the shutter plane.
// The aft bells have circular, heat-stained rather than painted flanges.
function parkedEngines(ship: T.Group, finish: T.Material) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], colors: number[] = []
  const octagon = [
    [-0.65, 1], [-1, 0.44], [-1, -0.44], [-0.65, -1],
    [0.65, -1], [1, -0.44], [1, 0.44], [0.65, 1],
  ]
  const bell = Array.from({ length: 28 }, (_, i) => {
    const angle = -Math.PI * 2 * i / 28
    return [Math.cos(angle), Math.sin(angle)]
  })
  for (const [x, y, z] of [[-0.98, -0.32, -1.52], [0.98, -0.32, -1.52], [0, 1.04, -0.48]]) {
    const sweep = (loop: number[][], rings: number[][]) => {
      const count = loop.length
      for (const [j, [depth, w, h, shade]] of rings.entries()) {
        const tint = new T.Color(shade)
        for (const [k, [u, v]] of loop.entries()) {
          const n = pos.length / 3
          pos.push(x + u * w, y + v * h, depth)
          uv.push((x + u * w) / 5, (y + v * h + depth) / 5)
          colors.push(tint.r, tint.g, tint.b)
          if (j) {
            const next = k < count - 1 ? n + 1 : n + 1 - count
            idx.push(n - count, n, next, next, next - count, n - count)
          }
        }
      }
    }
    sweep(octagon, [
      [z, 0.695, 0.645, 0xf2ede1],
      [z - 0.109, 0.68, 0.633, 0xdeddd6],
      [z - 0.134, 0.672, 0.625, 0x918e86],
      [z - 0.141, 0.662, 0.614, 0xaba79e],
      [z - 0.136, 0.623, 0.586, 0x4a4843],
      [z - 0.121, 0.611, 0.571, 0x1d1e20],
      [z - 0.061, 0.578, 0.548, 0x07080b],
      [z - 0.05, 0.577, 0.54, 0x050506],
    ])
    sweep(bell, [
      [3.958, 0.598, 0.598, 0x383738],
      [4.036, 0.572, 0.572, 0x786a5c],
      [4.093, 0.566, 0.566, 0x433932],
      [4.105, 0.55, 0.55, 0x877d6f],
      [4.105, 0.516, 0.516, 0xa6a198],
      [4.089, 0.51, 0.51, 0x302c2a],
      [4.006, 0.461, 0.461, 0x080809],
    ])
  }
  const shell = new T.BufferGeometry()
  shell.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  shell.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  shell.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  shell.setIndex(idx)
  shell.computeVertexNormals()
  ship.add(new T.Mesh(shell, finish))
}


function serviceFittings(r: Room) {
  const g = r.group(-5.6, 0, 8)
  r.box(0, 3.171, 0.781, 0.669, 0.471, 0.143, 0x3c2924, 0.058, g)
  r.box(0, 3.466, 0.737, 0.49, 0.159, 0.18, 0x3c2924, 0.047, g)
  r.box(0, 2.986, 1.247, 0.73, 0.113, 0.83, 0x3c2924, 0.033, g)
  for (const s of sides) {
    const x = s * 0.709
    beam(r, [s * 0.112, 3.042, 1.31], [s * 0.219, 3.069, 0.875], 0.081, 0.035, iron, g)
    beam(r, [s * 0.219, 3.069, 0.875], [s * 0.22, 3.407, 0.867], 0.081, 0.035, iron, g)
    r.box(s * 0.218, 3.218, 0.889, 0.094, 0.064, 0.021, 'chrome', 0.006, g)
    // Hinged canopy shoe, pressure fittings and red safety catch.
    r.box(x, 2.801, 0.316, 0.155, 0.138, 0.47, iron, 0.028, g)
    for (const dz of [0.258, 0.406]) {
      r.box(x, 2.867, dz, 0.122, 0.143, 0.071, putty, 0.025, g)
      pipe(r, [x, 2.887, dz], [s * 0.807, 2.887, dz], 0.047, 'chrome', g)
      pipe(r, [s * 0.802, 2.887, dz], [s * 0.816, 2.887, dz], 0.025, 'rubber', g)
    }
    beam(r, [x, 2.892, 0.312], [s * 0.783, 3.514, 0.45], 0.068, 0.091, iron, g)
    pipe(r, [s * 0.638, 2.87, 1.4], [s * 0.64, 2.928, 1.31], 0.061, 'brass', g)
    r.box(s * 0.757, 2.785, 1.34, 0.14, 0.086, 0.276, red, 0.019, g)
    pipe(r, [s * 0.753, 2.82, 1.14], [s * 0.753, 2.82, 1.53], 0.023, 'chrome', g)
    // Nose skid scissors around a sprung oleo with external hydraulic line.
    const side = s * 0.206
    beam(r, [side, 1.38, 4.35], [side, 1.11, 4.68], 0.057, 0.098, putty, g)
    beam(r, [side, 1.11, 4.68], [side, 0.63, 4.34], 0.06, 0.081, iron, g)
    for (const [y, z, rr] of [
      [1.38, 4.35, 0.071],
      [1.11, 4.68, 0.064],
      [0.63, 4.34, 0.081],
    ]) {
      pipe(r, [0, y, z], [s * 0.237, y, z], rr, graphite, g)
      pipe(r, [s * 0.232, y, z], [s * 0.258, y, z], rr * 0.68, 'chrome', g)
    }
    hose(
      r,
      [
        [s * 0.3, 1.45, 4.56],
        [s * 0.28, 1.28, 4.4],
        [s * 0.239, 0.98, 4.03],
        [s * 0.244, 0.61, 4.04],
        [s * 0.15, 0.32, 4.33],
      ],
      0.023,
      'rubber',
      g,
    )
    for (const zz of [3.99, 4.81]) r.cyl(s * 0.144, 0.248, zz, 0.043, 0.05, 'steel', 6, g)
  }
  r.cyl(0, 1.32, 4.37, 0.148, 0.31, 'chrome', 20, g)
  r.cyl(0, 1.506, 4.385, 0.171, 0.052, iron, 20, g)
  for (const y of [0.719, 0.776, 0.833, 0.89]) r.cyl(0, y, 4.31, 0.122, 0.032, 'rubber', 18, g)
}
