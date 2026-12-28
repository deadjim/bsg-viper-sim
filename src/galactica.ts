import * as T from 'three'
import { Yard, rng, glow } from './models'

const skin = 0xb5b7b6,
  ash = 0x808384,
  rim = 0xdcd9cf,
  steel = 0x666a6c
const trench = 0x27292c,
  oxide = 0x78291b
const windowLight = new T.Color(2.1, 1.68, 0.96)
type Station = [z: number, halfWidth: number, height: number]

export function makeGalactica() {
  const b = new Yard(204),
    random = rng(82)
  // Stack the upper and lower shells around a continuous exposed service deck.
  // Each station gives the chine beam and rise above the deck at that point.
  function shell(stations: Station[], x: number, y: number, taper: number, paint: number) {
    const verts: number[] = [],
      indices: number[] = []
    for (const [z, r, h] of stations) {
      const base = verts.length / 3
      for (const [u, v] of [
        [-taper, 1],
        [-0.94, 0.36],
        [-1, 0],
        [1, 0],
        [0.94, 0.36],
        [taper, 1],
      ])
        verts.push(x + r * u, y + v * h, z)
      if (base)
        for (let i = 0; i < 6; i++) {
          const a = base + i,
            c = base + ((i + 1) % 6)
          indices.push(a - 6, c - 6, a, c - 6, c, a)
        }
      for (let j = 1; j < 5; j++) {
        if (!base) indices.push(0, j + 1, j)
        if (base === (stations.length - 1) * 6) indices.push(base, base + j, base + j + 1)
      }
    }
    if (stations[0][2] < 0) indices.reverse()
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    b.add(g.setIndex(indices), paint)
  }
  // A second, fine-scale kit of ribs, hydraulic lines and windows, baked in two batches.
  const cube = new T.BoxGeometry().toNonIndexed()
  const kit = [[], []] as [number[], number[]]
  const paints = [[], []] as [number[], number[]]
  const tint = new T.Color()
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    shade: number | T.Color,
    angle = 0
  ) {
    const k = typeof shade === 'number' ? 0 : 1
    tint.set(shade)
    const a = Math.cos(angle),
      c = Math.sin(angle)
    const p = cube.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * w,
        v = p.getY(i) * h
      kit[k].push(x + u * a - v * c, y + v * a + u * c, z + p.getZ(i) * d)
      paints[k].push(tint.r, tint.g, tint.b)
    }
  }
  function conduit(x: number, y: number, z: number, length: number, depth: number, sign: number) {
    part(x, y, z, 9, depth, length, trench)
    for (let i = 0; i < length; i += 7) {
      const u = z - length / 2 + i
      const a = random()
      part(x + sign * 5, y, u, 5 + 4 * a, depth * (0.36 + 0.5 * random()), 4 + 2 * a, a < 0.3 ? steel : ash)
      if (random() < 0.34) part(x + sign * 10, y - 2, u, 2, 1.5, 3, windowLight)
    }
    for (const t of [-1, 1]) part(x + sign * 6, y + t * depth * 0.5, z, 7, 3, length, rim)
  }
  const head: Station[] = [
    [-884, 94, 12],
    [-833, 126, 24],
    [-713, 189, 48],
    [-593, 234, 68],
    [-370, 238, 68],
    [-289, 214, 58],
    [-222, 139, 53],
  ]
  shell(head, 0, 24, 0.43, skin)
  shell(
    head.map(([z, r, h]) => [z - 6, r * 0.995, -h * 0.62]),
    0,
    -37,
    0.71,
    ash
  )
  for (const [base, rise, shade, extra] of [
    [0, 60, trench, -17],
    [-34, 7, skin, 1],
    [24, 7, rim, 0],
    [-19, 6, steel, 1],
  ]) {
    b.loft(
      head.map(([z, r]) => [z + (base < 0 ? -6 : 0), (r + extra) * 2, rise, base]),
      shade
    )
  }
  // Double ledge and sunken mechanical muzzle.
  b.box(0, -4, -883, 178, 53, 6, trench)
  b.box(0, -34, -892, 173, 6, 10, ash)
  b.box(0, 24, -886, 177, 9, 11, ash)
  for (let i = -2; i <= 2; i++) {
    const x = i * 34
    const d = i === 0 ? 20 : i % 2 ? 7 : 14
    b.box(x, 0, -883 - d * 0.5, 32, 47, d, steel)
    b.box(x, 1, -884 - d, 27, 38, 4, trench)
    b.box(x, -14, -890 - d, 24, 9, 10, ash)
    for (const u of [-1, 1]) {
      b.tube(x + 6 * u, 9, -889 - d, 6, 13, ash)
      b.tube(x + 6 * u, 9, -896 - d, 4, 2, trench)
      b.box(x + u * 12, -8, -890 - d, 4, 22, 9, skin)
    }
  }
  // Cap rail, windows, pipes and nested armor plates around the head.
  for (const s of [-1, 1]) {
    for (let i = 1; i < head.length; i++) {
      const [z0, r0, h0] = head[i - 1],
        [z1, r1, h1] = head[i]
      for (let z = z0; z < z1; z += 8) {
        const t = (z - z0) / (z1 - z0),
          r = r0 + (r1 - r0) * t,
          h = h0 + (h1 - h0) * t
        part((r - 8) * s, -1, z, 14, 8 + random() * 24, 4, random() < 0.64 ? steel : ash)
        part((r - 4) * s, 14, z, 8, 9, 8, random() < 0.3 ? steel : ash)
        if (random() < 0.55) part((r + 1) * s, 6, z, 2, 1.8, 4, windowLight)
        if (((z > -758 && z < -699) || (z > -485 && z < -313)) && random() < 0.65) {
          part(r * 0.73 * s, 24 + 0.746 * h, z, h * 0.55, 3, 6, random() < 0.8 ? ash : skin, -s * 0.61)
        }
      }
    }
    // Recesses framed with diagonal cheek ribs and fuel lines.
    conduit(236 * s, -1, -488, 200, 16, s)
    const recess = (u: number, y: number, z: number, w: number, h: number, d: number, tint: number) => {
      part((172 + 0.94 * u + 0.34 * y) * s, 65 - 0.34 * u + 0.94 * y, z, w, h, d, tint, -s * 0.35)
    }
    recess(0, 0, -398, 118, 8, 133, 0x383c3d)
    for (let i = -3; i <= 3; i++) {
      const u = i * 15
      for (let j = 0; j < 6; j++) {
        const z = -448 + j * 19
        recess(u, 6, z, 13, 3 + random() * 7, 17, random() < 0.47 ? steel : ash)
        recess(u, 11, z, 9, 3, 9, random() < 0.6 ? ash : skin)
      }
      if (i % 2 === 0) b.tube((176 + 0.94 * u) * s, 78 - 0.34 * u, -399, 3, 114, ash)
    }
    for (const side of [-1, 1]) {
      recess(0, 9, -398 + side * 66, 121, 12, 9, skin)
      recess(side * 56, 8, -398, 8, 12, 132, skin)
    }
    for (const z of [-576, -565, -554, -543, -488, -480]) {
      recess(0, 1, z, 138, 3, 3, steel)
      recess(0, 3, z - 3, 138, 3, 3, skin)
    }
    // Continuous pipes and a thin break along the lower jaw.
    for (let i = 1; i < head.length; i++) {
      const [z, r] = head[i],
        [z0, r0] = head[i - 1]
      for (const y of [-13, -8, 5]) {
        const a = new T.Vector3(s * r0, y, z0),
          c = new T.Vector3(s * r, y, z)
        const axis = c.clone().sub(a),
          mid = a.lerp(c, 0.5)
        b.add(
          new T.CylinderGeometry(2, 2, axis.length(), 6)
            .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()))
            .translate(mid.x, mid.y, mid.z),
          y > 0 ? skin : steel
        )
      }
    }
    for (let i = 0; i < 3; i++) b.tube(240 * s, -14 + i * 5, -485, 2.3, 193, i === 2 ? steel : ash)

    // Paired faded recognition marks on the forward cheek plates.
    for (const [z, depth, col] of [
      [-805, 12, oxide],
      [-795, 3, steel],
    ]) {
      part(79 * s, 51, z, 36, 4, depth, col, -s * 0.26)
    }
    for (let i = 0; i < 4; i++) b.tube(s * (58 + i * 9), 92, -524, 4, 154, i % 2 ? ash : rim)
  }
  // Low slung bridge, overhanging the observation gallery.
  b.loft(
    [
      [-838, 41, 10, 52],
      [-725, 84, 26, 73],
      [-586, 96, 16, 94],
      [-437, 112, 15, 94],
    ],
    ash
  )
  b.loft(
    [
      [-813, 54, 14, 70],
      [-760, 75, 18, 83],
      [-638, 64, 10, 94],
    ],
    skin
  )
  for (const [y, r, h, color] of [
    [86, 78, 10, ash],
    [94, 69, 7, trench],
    [100, 95, 5, skin],
    [105, 67, 5, ash],
  ]) {
    b.loft(
      [
        [-819, r * 0.72, h, y],
        [-808, r, h, y],
        [-762, r * 1.1, h, y],
        [-721, r * 0.66, h, y],
      ],
      color
    )
  }
  for (let j = -5; j <= 5; j++) part(j * 4, 94, -821, 2, 2, 4, windowLight)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) part(s * (35 + j * 0.55), 94, -808 + j * 6, 4, 2, 3, windowLight)
    b.tube(s * 43, 99, -590, 6, 132, steel)
    for (let j = 0; j < 9; j++) part(s * (26 + j * 10), 99, -453, 6, 11, 60, j % 2 ? ash : skin)
    for (let j = 0; j < 3; j++) part(s * (6 + j * 10), 109, -763, 8, 6, 42, skin)
    part(29 * s, 76, -662, 32, 25, 117, ash)
  }
  // Box spine, inset flank and repeated bulkheads.
  b.loft(
    [
      [-290, 265, 157],
      [-99, 245, 167],
      [305, 217, 157],
      [505, 257, 160],
    ],
    steel
  )
  for (const y of [-1, 1]) {
    b.box(0, y * 80, 101, 228, 16, 695, skin)
    for (let i = 0; i < 4; i++) {
      b.add(
        new T.CylinderGeometry(i % 2 ? 41 : 48, 49, 6, 32).translate(0, y * (90 + i * 4), -106),
        [steel, oxide, skin, ash][i]
      )
    }
  }
  for (let z = -233; z < 454; z += 29) {
    b.loft(
      [
        [z, 252, 178],
        [z + 7, 252, 178],
      ],
      ash
    )
    for (const s of [-1, 1]) {
      part(101 * s, 91, z, 31, 6, 25, ash)
      for (let i = 0; i < 6; i++)
        part(119 * s, 22 * i - 54, z + 14, random() * 30 + 10, 16, 12, random() < 0.5 ? ash : steel)
    }
  }
  const pod: Station[] = [
    [-450, 29, 10],
    [-419, 69, 35],
    [-368, 93, 51],
    [-230, 101, 54],
    [286, 101, 54],
    [382, 92, 47],
    [436, 65, 30],
    [451, 42, 14],
  ]
  for (const s of [-1, 1]) {
    const x = 445 * s
    // Three waisted, downward-raked outriggers.
    for (const z of [-197, 0, 242]) {
      const rake = z === 0 ? 0 : Math.sign(z) * 43
      // An armored elbow gives each outrigger a shallow inboard run and
      // a steeper drop at its outboard end.
      for (const [u, v, h0, h1, offset, shift] of [
        [112, 232, 62, 55, 0, 0.15],
        [232, 372, 55, -17, 0.15, 1],
      ]) {
        const a = new T.Vector3(u * s, h0, z + rake * offset),
          c = new T.Vector3(v * s, h1, z + rake * shift)
        const direction = c.clone().sub(a),
          mid = c.clone().lerp(a, 0.5)
        const rotation = new T.Quaternion().setFromUnitVectors(
          new T.Vector3(1, 0, 0),
          direction.clone().normalize()
        )
        const width = (z === 0 ? 62 : 90) * (u === 112 ? 1.15 : 1)
        for (const [y, h, d, w, color] of [
          [0, 45, 0, width, steel],
          [16, 21, 0, width - 4, skin],
          [27, 5, 0, width - 23, ash],
          [31, 4, 0, width - 32, skin],
          [15, 9, -width / 2, 5, rim],
          [15, 9, width / 2, 5, rim],
        ]) {
          b.add(
            new T.BoxGeometry(direction.length() + 8, h, w)
              .translate(0, y, d)
              .applyQuaternion(rotation)
              .translate(mid.x, mid.y, mid.z),
            color
          )
        }
      }
      for (let i = 0; i < 4; i++) {
        part(s * (126 + i * 14), 69 - i * 5, z, 20, 48, 121 - i * 8, i % 2 ? ash : skin, -s * 0.22)
      }
      for (const dir of [-1, 1]) {
        part(161 * s, 58, z + dir * 53, 62, 49, 11, steel, -s * 0.19)
        for (let j = 0; j < 7; j++)
          part((134 + j * 8) * s, 60 - j * 1.5, z + dir * 58, 5, 33, 7, ash, -s * 0.19)
        part(153 * s, 84, z + dir * 32, 51, 5, 12, steel, -s * 0.19)
        part(153 * s, 87, z + dir * 32, 47, 4, 6, skin, -s * 0.19)
      }
      part(s * 228, 55, z + rake * 0.15, 32, 56, 96, ash, -s * 0.22)
      part(s * 229, 83, z + rake * 0.15, 28, 8, 92, skin, -s * 0.22)
    }
    const floor = -35
    // The end markings are sections of the actual armor, so the stripes
    // follow every bevel without coplanar overlap.
    const sections: Station[] = [
      pod[0],
      [-438, 44.5, 19.7],
      [-427, 58.7, 28.6],
      ...pod.slice(1, -2),
      [415, 75.5, 36.6],
      [425, 70.5, 33.5],
      ...pod.slice(-2),
    ]
    const breaks = [0, 1, 2, sections.length - 4, sections.length - 3, sections.length - 1]
    for (let i = 1; i < breaks.length; i++) {
      const segment = sections.slice(breaks[i - 1], breaks[i] + 1)
      const band = !(i % 2)
      shell(segment, x, floor + 8, 0.51, band ? oxide : skin)
      shell(
        segment.map(([z, r, h]) => [z, r, -h * 0.86]),
        x,
        floor - 12,
        0.58,
        band ? oxide : ash
      )
    }
    // Leave a real, continuous opening through the aft recovery deck.
    b.loft(pod.slice(0, 4).map(([z, r]) => [z, 2 * r - 10, 28, floor - 1, x]), trench)
    for (const edge of [-1, 1])
      b.loft(
        pod.slice(3).map(([z, r]) => [z, r - 28, 28, floor - 1, x + edge * (r + 18) * 0.5]),
        trench
      )
    b.loft(
      pod.map(([z, r]) => [z, 2 * r, 6, floor - 15, x]),
      rim
    )
    for (const dir of [-1, 1]) {
      const z = dir * 451
      if (dir < 0) b.box(x, floor, z, 53, 20, 3, 0x040408)
      for (const edge of [-1, 1]) {
        b.box(x, floor + edge * 11, z + dir * 1, 57, 3, 4, ash)
        b.box(x + edge * 27, floor, z + dir, 3, 23, 4, ash)
        for (const y of [-4, 0, 4]) part(x + edge * 24, floor + y, z + dir * 2, 2, 2, 2, windowLight)
      }
      if (dir < 0) for (let k = -4; k <= 4; k++) part(x + 5 * k, floor - 8, z + dir * 2, 3, 2, 2, windowLight)
      part(x + dir * 94, floor + 1, 0, 5, 19, 645, 0x22262a)
      for (let z = -315; z < 325; z += 132) {
        part(x + dir * 98, floor - 1, z + 54, 8, 16, 89, ash)
        conduit(x + dir * 95, floor - 4, z + 119, 33, 12, dir)
        for (let i = 0; i < 6; i++) {
          part(x + dir * 98, floor - 2, z + 24 + i * 12, 8, 14, 11, ash)
          part(x + dir * 104, floor - 2, z + 24 + i * 12, 5, 10, 8, 0x090909)
          part(x + dir * 107, floor - 5, z + 24 + i * 12, 2, 1, 3, windowLight)
        }
      }
      for (let z = -336; z < 340; z += 27) {
        part(x + dir * 44, floor + 62, z, 7, 5, 25, ash)
        part(x + dir * 74, floor + 37, z, 68, 3, 3, ash, -dir * 0.8)
      }
    }
    for (let i = 0; i < 95; i++) {
      part(
        x + random() * 72 - 36,
        floor + 61,
        random() * 636 - 318,
        8 + random() * 14,
        random() * 6,
        15 + random() * 19,
        random() < 0.32 ? ash : skin
      )
    }
    for (const [z, u, w, d] of [
      [-287, 4, 37, 35],
      [-187, -21, 37, 46],
      [41, 2, 65, 84],
      [215, 21, 24, 65],
      [270, -23, 29, 22],
    ]) {
      part(x + u, floor + 63, z, w, 4, d, steel)
      for (let j = 0; j < 7; j++)
        part(x + u - w * 0.41 + j * w * 0.134, floor + 65, z, w * 0.11, 5, d * (0.6 + 0.3 * random()), ash)
      part(x + u, floor + 67, z - d * 0.2, w, 3, 6, skin)
    }
    for (const dir of [-1, 1]) {
      part(x + dir * 96, floor + 8, 0, 9, 7, 635, steel)
      for (let i = -4; i <= 4; i++) part(x + dir * 97, floor + 11, i * 71, 12, 7, 66, skin)
    }
  }
  // Raised drive housing with paired rectangular exhaust wells.
  b.loft(
    [
      [375, 263, 146],
      [483, 446, 248],
      [733, 454, 253],
      [869, 368, 206],
    ],
    ash
  )
  b.loft(
    [
      [385, 85, 17, 87],
      [505, 201, 86, 120],
      [711, 185, 73, 127],
      [834, 134, 54, 111],
    ],
    steel
  )
  b.loft(
    [
      [409, 71, 13, 104],
      [514, 159, 67, 137],
      [700, 149, 63, 141],
      [842, 107, 46, 113],
    ],
    skin
  )
  for (const s of [-1, 1]) {
    // Bundled drive pipes ramp up onto the long raised spine.
    for (let j = 0; j < 5; j++) {
      const x = s * (38 + j * 18)
      const stations = [
        [313 + j * 13, 92],
        [392 + j * 13, 103],
        [486 + j * 13, 168 - j * 3],
        [625, 175 - j * 3],
        [737, 167 - j * 3],
      ]
      for (let k = 1; k < stations.length; k++) {
        const [z0, h0] = stations[k - 1],
          [z, h] = stations[k]
        const pitch = Math.atan2(z - z0, h - h0)
        b.add(
          new T.CylinderGeometry(9, 9, Math.hypot(z - z0, h - h0) + 2, 12)
            .rotateX(pitch)
            .translate(x, (h0 + h) * 0.5, (z0 + z) * 0.5),
          j % 2 ? ash : skin
        )
        b.add(new T.CylinderGeometry(11, 11, 10, 12).rotateX(pitch).translate(x, h, z), steel)
      }
    }
    b.tube(s * 43, 167, 615, 8, 196, ash)
    b.tube(s * 82, 156, 610, 13, 203, skin)
    for (let j = 0; j < 7; j++) {
      const z = 510 + j * 37
      part(s * 135, 144, z, 99, 17, 32, steel, -s * 0.46)
      part(s * 142, 149, z, 92, 18, 25, skin, -s * 0.46)
      part(s * 142, 157, z, 45, 8, 21, ash, -s * 0.46)
    }
    for (const t of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const z = 495 + j * 41
        part(191 * s, t * 89, z, 132, 31, 39, trench, -s * t * 0.69)
        part(198 * s, t * 97, z, 120, 25, 34, ash, -s * t * 0.69)
        part(214 * s, t * 91, z, 68, 27, 25, steel, -s * t * 0.69)
        part(245 * s, t * 60, z, 29, 24, 31, trench, -s * t * 0.69)
        part(198 * s, t * 117, z, 78, 14, 25, skin, -s * t * 0.69)
        part(210 * s, t * 113, z, 42, 11, 16, ash, -s * t * 0.69)
        for (let k = -1; k <= 1; k++) part(245 * s, t * 72, z + k * 7, 16, 6, 5, ash, -s * t * 0.69)
      }
      part(s * 90, t * 51, 862, 162, 91, 40, steel)
      part(s * 90, t * 51, 884, 147, 79, 6, trench)
      part(s * 90, t * 51, 888, 128, 58, 3, new T.Color(0.59, 1.05, 1.65))
      for (let i = -4; i <= 4; i++) part(s * 90 + i * 14, t * 51, 892, 3, 61, 5, steel)
    }
    for (const y of [-1, 1]) {
      part(229 * s, y * 33, 621, 35, 33, 284, steel)
      part(246 * s, y * 34, 621, 12, 26, 278, ash)
      for (let i = 0; i < 4; i++) {
        part(254 * s, y * 34, 516 + i * 69, 7, 23, 65, skin)
        part(258 * s, y * 34, 517 + i * 69, 2, 9, 46, ash)
      }
      b.tube(235 * s, y * 12, 621, 8, 280, ash)
      for (let j = 0; j < 7; j++) {
        part(248 * s, y * 70, 495 + j * 41, 17, 26, 32, trench)
        part(250 * s, y * 70, 495 + j * 41, 17, 19, 24, steel)
      }
    }
    conduit(s * 224, 0, 616, 264, 30, s)
    for (let i = 0; i < 4; i++) b.tube(s * (17 + i * 27), 121, 658, 12, 268, i % 2 ? skin : ash)
  }
  // Broken service runs leave the upper armor and circular hatches clear.
  for (const side of [-1, 1]) {
    b.tube(65 * side, 92, 112, 5, 620, steel)
    for (let i = 0; i < 230; i++) {
      const z = random() * 592 - 174
      part(
        (47 + random() * 32) * side,
        94,
        z,
        random() * 10 + 4,
        random() * 10,
        random() * 15 + 4,
        random() < 0.36 ? ash : skin
      )
    }
    for (let i = 0; i < 32; i++) {
      const z = 112 + i * 7
      part(side * 21, 90, z, 38, 5, 5, i % 4 ? ash : steel)
    }
    b.box(side * 21, 92, 12, 36, 11, 128, skin)
  }
  const hull = b.finish()
  for (const k of [0, 1]) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(kit[k], 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(paints[k], 3))
    geom.computeVertexNormals()
    geom.userData.boxBatch = true
    hull.add(new T.Mesh(geom, k ? glow : new T.MeshLambertMaterial({ vertexColors: true })))
  }
  hull.traverse((obj) => {
    if (obj instanceof T.Mesh && !obj.material.isMeshBasicMaterial) {
      obj.castShadow = true
      obj.receiveShadow = true
    }
  })
  const placard = document.createElement('canvas')
  placard.width = 1024
  placard.height = 192
  const lettering = placard.getContext('2d')!
  lettering.textAlign = 'center'
  lettering.font = 'bold 142px sans-serif'
  lettering.fillStyle = '#171717'
  lettering.fillText('GALACTICA', 512, 152)
  const map = new T.CanvasTexture(placard)
  map.colorSpace = T.SRGBColorSpace
  const stencil = new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false })
  for (const sign of [-1, 1]) {
    const mark = new T.Mesh(new T.PlaneGeometry(109, 21), stencil)
    mark.rotation.set(-Math.PI / 2, 0, (sign * Math.PI) / 2)
    mark.rotateX(0.674)
    mark.position.set(sign * 512, 14, -286)
    hull.add(mark)
  }
  return hull
}
