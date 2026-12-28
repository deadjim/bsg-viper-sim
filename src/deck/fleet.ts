import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rng } from '../models'

// The observation ports share one formation. Each miniature is lit in
// space, independent of the warm service lights in the room behind the glass.
export function fleet() {
  const exterior = new T.Group(),
    convoy = new T.Group(),
    rand = rng(718)
  const groups: T.BufferGeometry[][] = [[], [], []]
  const sun = new T.Vector3(-0.56, 0.78, -0.28).normalize()
  function vessel(
    kind: number,
    x: number,
    y: number,
    z: number,
    length: number,
    roll: number,
    yaw: number,
    layer: number,
  ) {
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.08, yaw, roll, 'YXZ'))
    matrix.scale(new T.Vector3().setScalar(length / 100)).setPosition(x, y, z)
    const paint = kind === 1 ? 0xaca79b : kind === 0 ? 0x9397a2 : 0x908b81
    const dark = 0x494b50,
      mid = 0x858994
    const normal = new T.Vector3()
    function part(
      dx: number,
      dy: number,
      dz: number,
      w: number,
      h: number,
      d: number,
      color: number,
      type = 'box',
      lit = false,
    ) {
      const solid =
        type === 'box'
          ? new T.BoxGeometry(w, h, d)
          : type === 'tank'
            ? new T.CylinderGeometry(h / 2, h / 2, w, 10).rotateZ(Math.PI / 2)
            : new T.SphereGeometry(1, 10, 7).scale(w / 2, h / 2, d / 2)
      solid.translate(dx, dy, dz).applyMatrix4(matrix)
      const tint = new T.Color(color).multiplyScalar(0.83 + rand() * 0.29)
      const n = solid.attributes.normal,
        arr = new Float32Array(n.count * 3)
      for (let j = 0; j < n.count; j++) {
        normal.fromBufferAttribute(n, j)
        const light = lit ? 2 : 0.052 + Math.max(0, normal.dot(sun)) * 0.94
        arr[j * 3] = tint.r * light
        arr[j * 3 + 1] = tint.g * (light + 0.018)
        arr[j * 3 + 2] = tint.b * (light + 0.084)
      }
      solid.setAttribute('color', new T.BufferAttribute(arr, 3))
      groups[layer].push(solid)
    }
    function windows(dx: number, dy: number, dz: number, n: number) {
      for (let j = 0; j < n; j++)
        if (rand() > 0.23)
          part(dx + j * 2.35, dy, dz, 1.33, 0.57, 0.32, rand() > 0.25 ? 0xffd195 : 0xb2ddff, 'box', true)
    }
    part(0, -2, 0, 89, 5.7, 10, dark)
    part(-4, 1, 0, 83, 3, 9, paint)
    if (kind === 0) {
      // Stepped passenger decks and a cantilevered flight bridge.
      for (let j = 0; j < 4; j++) {
        const w = 84 - j * 14
        part(-3 + j * 3, j * 3 - 1, 0, w, 2.8, 17 - j * 2, paint)
        part(-3 + j * 3, j * 3 - 0.8, 0, w - 2, 1.22, 17.4 - j * 2, dark)
        windows(-2 + j * 3 - w / 2, j * 3 - 0.8, 8.85 - j, Math.floor(w / 2.5))
      }
      part(8, 11, 0, 16, 5, 9, mid)
      part(5, 14, 0, 20, 2, 16, paint)
      part(-42, -3, 0, 19, 11, 17, paint, 'dome')
    } else if (kind === 1) {
      // Botanical domes on a truss keel.
      for (let i = 0; i < 3; i++) {
        const p = -25 + 25 * i
        part(p, 1.5, 0, 24, 24, 24, 0xa7b6b2, 'dome')
        part(p, 1, 0, 25, 1.4, 25, dark)
        part(p, -1, 0, 24, 2.9, 24, paint)
        part(p, -7, 0, 20, 10, 20, mid)
        windows(p - 9, -1, 12.2, 8)
      }
    } else if (kind === 2) {
      for (let j = 0; j < 6; j++) {
        const u = -31 + j * 12
        for (const s of [-1, 1]) {
          part(u, 1, s * 5, 10, 14, 9, j % 3 ? paint : 0xa26b4e)
          part(u, 0.3, s * 5, 11, 5, 9.5, dark)
          part(u, 2, s * 5, 8, 10, 10, mid)
        }
      }
      part(-37, 6, 0, 8, 21, 10, paint)
      part(-37, 15, 0, 16, 4, 15, mid)
      windows(-43, 15, 7.6, 5)
    } else {
      part(-1, -1, 0, 64, 16, 16, mid, 'tank')
      for (let j = -3; j <= 3; j++) part(j * 9, -1, 0, 2.4, 17, 17, paint, 'tank')
      part(-35, 4, 0, 17, 12, 12, paint)
      windows(-42, 6, 6.15, 7)
    }
    for (let j = 0; j < 21; j++)
      part(
        rand() * 75 - 39,
        -4 - rand() * 3,
        rand() * 12 - 5,
        2 + rand() * 8,
        1 + rand() * 4,
        3 + rand() * 4,
        rand() > 0.45 ? paint : dark,
      )
    for (let j = 0; j < 3; j++) {
      const u = 30 + rand() * 6
      part(u, 6, 0, 1, 9 + j * 2, 0.6, paint)
    }
    for (const s of [-1, 1]) {
      part(35, 0, s * 8, 15, 10, 7, mid)
      part(42, -1, s * 8, 14, 7, 7, dark, 'tank')
      part(45, -1, s * 8, 5, 7.6, 7.6, mid, 'tank')
      part(49, -1, s * 8, 2, 4.6, 4.6, 0x7cbbff, 'tank', true)
      part(50, -1, s * 8, 2, 2.9, 2.9, 0xcbe8ff, 'tank', true)
    }
  }
  vessel(0, -46, 12, -171, 31, -0.065, -0.5, 0)
  vessel(1, 18, -3, -139, 22, 0.098, -0.77, 1)
  vessel(2, 64, 16, -182, 29, -0.06, -0.32, 0)
  vessel(3, -11, 28, -230, 25, 0.13, -0.95, 2)
  for (let j = 0; j < 13; j++)
    vessel(
      j % 4,
      rand() * 274 - 137,
      rand() * 65 - 23,
      -255 - 80 * rand(),
      10 + rand() * 18,
      rand() * 0.4 - 0.2,
      -rand(),
      2,
    )
  const mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  for (const parts of groups) convoy.add(new T.Mesh(mergeGeometries(parts), mat))
  const stars = [],
    colors = []
  for (let i = 0; i < 3900; i++) {
    stars.push((rand() - 0.5) * 850, (rand() - 0.5) * 480, -370 - rand() * 60)
    const b = rand() ** 4 * 1.7 + 0.19
    colors.push(b * 0.86, b, b * 1.3)
  }
  const sky = new T.BufferGeometry()
  sky.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  sky.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  exterior.add(
    convoy,
    new T.Points(
      sky,
      new T.PointsMaterial({ size: 1.6, vertexColors: true, sizeAttenuation: false, fog: false }),
    ),
  )
  return {
    exterior,
    update(time: number) {
      convoy.children.forEach((g, i) => {
        g.position.x = Math.sin(time * 0.017 + i * 0.42) * [15, 23, 11][i] - i * 4
        g.position.y = Math.sin(time * 0.031 + i) * 1.7
      })
    },
  }
}
