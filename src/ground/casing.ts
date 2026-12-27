import * as T from 'three'

// A continuous pyramid, including the worn horizontal return on each bed.
// The same corner sample belongs to both neighboring faces. A missing edge
// can recede into the next course without opening a hole in the skyline.
export function pyramid(x: number, z: number, size: number, random: () => number) {
  const west = x < 0
  const distant = z > -40
  const levels = Math.round(size / (distant ? 1.05 : west ? 0.58 : 0.63))
  const angle = west ? 0.32 : -0.56
  const corners = Array.from(
    { length: 4 },
    (_, i) => new T.Vector3(Math.sin(angle + (i * Math.PI) / 2), 0, Math.cos(angle + (i * Math.PI) / 2)),
  )
  const vertices: number[] = [],
    tex: number[] = []
  const radius = size * (west ? 1.16 : 1.06)
  const a = new T.Vector3(),
    b = new T.Vector3()
  const irregular = Array.from({ length: levels }, () => random() * 0.2)
  const ranges: number[] = []
  for (let face = 0; face < 4; face++) {
    const first = corners[face],
      last = corners[(face + 1) % 4]
    const n = distant ? 3 : first.z + last.z > 0.1 ? 13 : 3
    const ring: T.Vector3[] = []
    for (let row = 0; row <= levels * 2; row++) {
      const bed = Math.floor(row / 2)
      const f = bed / levels
      const rim = row % 2
      const r = radius * (1 - f)
      for (let i = 0; i <= n; i++) {
        const u = i / n
        const phase = face + u
        const corner = phase === 4 ? 0 : phase
        const noise = Math.sin(32.19 * corner + 71.13 * bed + x) * 738.63
        const fracture = 2 * (noise - Math.floor(noise)) - 1
        const loss = (irregular[bed] || 0) + (i === 0 || i === n ? 0.88 : 0.33) * Math.max(0, fracture) ** 2
        const step = (0.16 + 0.24 * loss) * rim
        const range = bed === levels ? 0 : Math.max(0.03, r - step - loss * Math.min(1, r * 0.38))
        const v = a.copy(first).lerp(last, u).multiplyScalar(range)
        v.y = size * f - 2 + (bed === levels ? 0 : 0.079 * fracture + 0.023 * rim)
        // The weathered cap lists away from the prevailing wind.
        v.x += x + (west ? -0.46 : 0.67) * f ** 8
        v.z += z
        if (row && i) {
          const prev = ring[i - 1],
            next = ring[i]
          const emit = (p: T.Vector3) => {
            vertices.push(p.x, p.y, p.z)
            tex.push(((p.x - x) * (last.x - first.x) + (p.z - z) * (last.z - first.z)) / 9.3, p.y / 9.3)
          }
          emit(prev)
          emit(next)
          emit(v)
          if (bed < levels) {
            emit(prev)
            emit(v)
            emit(b)
          }
        }
        if (row && i) ring[i - 1].copy(b)
        if (row && i === n) ring[i].copy(v)
        b.copy(v)
        if (!row) ring.push(v.clone())
      }
    }
    ranges.push(vertices.length / 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  g.computeVertexNormals()
  // Mortar softens chisel facets without smoothing across a pyramid edge.
  const normal = g.attributes.normal
  const v = new T.Vector3()
  let offset = 0
  for (let face = 0; face < 4; face++) {
    const first = corners[face],
      last = corners[(face + 1) % 4]
    const plane = first.clone().add(last)
    plane.y = radius / size
    plane.normalize()
    const end = ranges[face]
    for (; offset < end; offset++) {
      v.fromBufferAttribute(normal, offset).lerp(plane, 0.76).normalize()
      normal.setXYZ(offset, v.x, v.y, v.z)
    }
  }
  return g
}
