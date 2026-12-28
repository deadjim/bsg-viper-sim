export const labels = {
  landing: 'Landing Bay',
  corridor: 'Connecting Decks',
  launch: 'Viper Launch Bay',
  ready: 'Pilots’ Ready Room',
  bridge: 'Main Bridge',
  lounge: 'Officer’s Lounge',
}
export type Area = keyof typeof labels
export const rooms = Object.keys(labels) as Area[]
export const cabins = rooms.filter((k): k is Exclude<Area, 'corridor'> => k !== 'corridor')
export type Point = { x: number; z: number }
export interface Layout extends Point {
  w: number
  d: number
  h: number
  yaw: number
  stop: [number, number]
  view: [number, number]
}
const pi = Math.PI
// Local -Z always looks into a room from its door.
export const plan: Record<Area, Layout> = {
  landing: { x: 0, z: 0, w: 36, d: 54, h: 11, yaw: 0, stop: [0, 19], view: [0.49, 0.092] },
  corridor: { x: 0, z: 47, w: 5.2, d: 40, h: 4.1, yaw: 0, stop: [0, -15], view: [pi, 0] },
  launch: { x: -13.6, z: 41, w: 28, d: 22, h: 8, yaw: pi / 2, stop: [0, 8.5], view: [0, 0.06] },
  ready: { x: 10.6, z: 41, w: 14, d: 16, h: 4.5, yaw: -pi / 2, stop: [0, -3.6], view: [0, 0.12] },
  bridge: { x: 0, z: 78, w: 22, d: 22, h: 6, yaw: pi, stop: [2.5, 7.5], view: [0.36, -0.07] },
  lounge: { x: 10.6, z: 57, w: 16, d: 16, h: 4.5, yaw: -pi / 2, stop: [0, 3], view: [-0.12, -0.08] },
}
export function local(id: Area, x: number, z: number) {
  const p = plan[id],
    c = Math.round(Math.cos(p.yaw)),
    s = Math.round(Math.sin(p.yaw))
  return { x: (x - p.x) * c - (z - p.z) * s, z: (z - p.z) * c + (x - p.x) * s }
}
export function world(id: Area, x: number, z: number) {
  const p = plan[id],
    c = Math.round(Math.cos(p.yaw)),
    s = Math.round(Math.sin(p.yaw))
  return { x: p.x + x * c + z * s, z: p.z + z * c - x * s }
}
export function zone(x: number, z: number): Area {
  if (z < 27) return 'landing'
  if (z > 67) return 'bridge'
  if (x < -2.6) return 'launch'
  if (x > 2.6) return z < 47 ? 'ready' : 'lounge'
  return 'corridor'
}
export function door(id: Area) {
  return world(id, 0, plan[id].d / 2)
}
export const radius = 0.31
export function inside(id: Area, x: number, z: number) {
  const p = plan[id],
    q = local(id, x, z)
  if (id === 'corridor') {
    if (Math.abs(x) < 1.22) return true
    if (Math.abs(z - 41) < 1.22 || (x > 0 && Math.abs(z - 57) < 1.22)) return true
    return Math.abs(x) < 1.93 && Math.abs(q.z) < 19.4
  }
  return (
    Math.abs(q.x) < p.w / 2 - 0.65 && q.z > -p.d / 2 + 0.66 && (Math.abs(q.x) < 1.22 || q.z < p.d / 2 - 0.6)
  )
}

// Breadth-first grid route, then string-pull across unobstructed sections.
// Manual walking and the optional guide share the very same collision test.
export function route(from: Point, to: Point, ok: (x: number, z: number) => boolean): Point[] {
  const cols = 128,
    rows = 241
  const index = (p: Point) => Math.round((p.z + 29) * 2) * cols + Math.round((p.x + 30) * 2)
  const at = (k: number) => ({ x: (k % cols) / 2 - 30, z: Math.floor(k / cols) / 2 - 29 })
  const parent = new Int32Array(cols * rows).fill(-1)
  const goal = index(to),
    queue: number[] = []
  // The pilot can be against two faces of a corner with no open cardinal
  // neighbor at the rounded grid location. Join all visible nearby grid
  // points to the actual feet before searching the unobstructed cells.
  const clear = (a: Point, p: Point) => {
    const dx = p.x - a.x,
      dz = p.z - a.z,
      n = Math.ceil(Math.hypot(dx, dz) / 0.045)
    for (let j = 1; j <= n; j++) if (!ok(a.x + (dx * j) / n, a.z + (dz * j) / n)) return false
    return true
  }
  if (clear(from, to)) return [to]
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++) {
      const next = index(from) + x + z * cols
      if (clear(from, at(next))) {
        parent[next] = next
        queue.push(next)
      }
    }
  for (let i = 0; i < queue.length && parent[goal] === -1; i++) {
    const k = queue[i]
    for (const next of [k + 1, k - 1, k + cols, k - cols]) {
      if (parent[next] !== -1) continue
      const p = at(next)
      if (!ok(p.x, p.z) || !clear(at(k), p)) continue
      parent[next] = k
      queue.push(next)
    }
  }
  if (parent[goal] === -1) return []
  const raw = [to]
  for (let k = goal; ; k = parent[k]) {
    raw.push(at(k))
    if (parent[k] === k) break
  }
  const result: Point[] = []
  let last = from
  for (let i = raw.length - 1; i >= 0;) {
    let j = 0
    while (j < i && !clear(last, raw[j])) j++
    last = raw[j]
    result.push(last)
    i = j - 1
  }
  return result
}
