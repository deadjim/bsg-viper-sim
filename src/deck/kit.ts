import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { patina, turbulence } from '../ground/weathering'
import { rng } from '../models'
import type { Planet } from '../ground/brief'

const colors = {
  steel: 0x83868a,
  dark: 0x35373c,
  brass: 0xbc8956,
  chrome: 0xcdd1d5,
  leather: 0xa45636,
  rubber: 0x252528,
  deck: 0x757881,
  grate: 0x868584,
}
type Finish = keyof typeof colors | number | T.Material
const materials = new Map<Finish, T.Material>()
const lamps = new Map<string, T.MeshBasicMaterial>()
const shapes = new Map<string, T.BufferGeometry>()
const edged = new Map<T.Material, T.MeshStandardMaterial>()
const labels = new Map<string, T.Material>()

// Albedo, scuffs, rivet wells and relief share the same periodic mask.
function plating(grate: boolean) {
  const steel = patina('steel')
  const a = new Uint8ClampedArray(steel.map.image.data)
  const b = new Uint8ClampedArray(steel.bumpMap.image.data)
  const random = rng(2017)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const i = (x + y * 512) * 4
      const u = x % 256,
        v = y % 256
      const edge = Math.min(u, v, 255 - u, 255 - v)
      const well = Math.hypot(Math.min(u, 255 - u) - 10, Math.min(v, 255 - v) - 10)
      const slot = Math.hypot(Math.max(0, Math.abs((x % 64) - 32) - 20), (y % 16) - 8)
      const cut = grate && edge > 5 ? slot < 5 : edge < 1 || well < 2
      const wear = a[i] / 255
      const variation = 0.92 + 0.05 * Math.sin(1.6 * (x >> 8) + 4 * (y >> 8)) + 0.11 * random()
      const light = (grate && slot < 6 && edge > 5) || edge === 1 || well < 3 ? 1.28 : 1
      const value = cut ? 34 : a[i] * light * variation - Math.max(0, 19 - edge) * 1.3
      a[i] = value
      a[i + 1] = value
      a[i + 2] = value * 1.015
      b[i] = cut ? 15 : b[i] * light
      b[i + 1] = cut ? 240 : b[i + 1] + (wear - 0.87) * 270
    }
  const tile = (data: Uint8ClampedArray) => {
    const t = new T.DataTexture(new Uint8Array(data.buffer), 512, 512)
    t.magFilter = T.LinearFilter
    t.minFilter = T.LinearMipmapLinearFilter
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.generateMipmaps = true
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }
  const map = tile(a),
    bumpMap = tile(b)
  map.colorSpace = T.SRGBColorSpace
  return { map, bumpMap, roughnessMap: bumpMap, bumpScale: grate ? 0.019 : 0.012 }
}

// Airbrushed enamel has broad uneven patches of oxide and fine chipped
// scratches. Unlike bare stock it shows no directional machining grooves.
let paint: ReturnType<typeof enamel> | undefined
function enamel() {
  const steel = patina('steel')
  const field = turbulence(rng(5193))
  const random = rng(768)
  const diffuse = new Uint8ClampedArray(512 * 512 * 4)
  const packed = new Uint8ClampedArray(diffuse.length)
  for (let i = 0; i < field.length; i++) {
    const j = i * 4
    const dirt = Math.max(0, -field[i] - 0.06)
    const chip = steel.bumpMap.image.data[j] < 70
    const value = 227 + field[i] * 40 - dirt * 64 + (random() - 0.5) * 13 - (chip ? 64 : 0)
    diffuse[j] = value
    diffuse[j + 1] = value - dirt * 22
    diffuse[j + 2] = value - dirt * 41
    packed[j] = chip ? 50 : 120 + field[i] * 29 + random() * 18
    packed[j + 1] = chip ? 121 : 192 + field[i] * 81 + random() * 18
    diffuse[j + 3] = packed[j + 3] = 255
  }
  const tile = (data: Uint8ClampedArray) => {
    const tex = new T.DataTexture(new Uint8Array(data.buffer), 512, 512)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.generateMipmaps = true
    tex.anisotropy = 2
    tex.needsUpdate = true
    return tex
  }
  const map = tile(diffuse),
    bumpMap = tile(packed)
  map.colorSpace = T.SRGBColorSpace
  return { map, bumpMap, roughnessMap: bumpMap, bumpScale: 0.006 }
}

function geometry(key: string, create: () => T.BufferGeometry) {
  if (!shapes.has(key)) shapes.set(key, create())
  return shapes.get(key)!
}

// RoundedBoxGeometry expands its 3x3 face grids to triangle soup to paint
// the UVs. Restore the face-local indices after painting. This preserves
// seams between faces while sharing 96 vertices instead of uploading 324.
const grid = new T.BoxGeometry(1, 1, 1, 3, 3, 3)
const samples = new Uint16Array(grid.attributes.position.count)
for (let i = 0; i < grid.index!.count; i++) samples[grid.index!.getX(i)] = i
function indexedBox(g: RoundedBoxGeometry) {
  const result = new T.BufferGeometry()
  for (const [name, a] of Object.entries(g.attributes)) {
    const out = new T.Float32BufferAttribute(new Float32Array(samples.length * a.itemSize), a.itemSize)
    samples.forEach((source, i) => out.copyAt(i, a as T.BufferAttribute, source))
    result.setAttribute(name, out)
  }
  result.setIndex(grid.index!)
  return result
}

export class Room {
  root = new T.Group()
  blocks: { x: number; z: number; w: number; d: number }[] = []
  tick: ((time: number) => void)[] = []
  height: (x: number, z: number) => number = () => 0
  lights: T.PointLight[] = []
  constructor(
    public completed: Set<Planet>,
    public target: Planet,
  ) {}
  block(x: number, z: number, w: number, d: number) {
    this.blocks.push({ x, z, w, d })
  }
  mat(key: Finish): T.Material {
    if (typeof key === 'object') return key
    if (!materials.has(key)) {
      const chrome = key === 'chrome' || key === 'brass'
      const soft = key === 'leather' || key === 'rubber'
      const color = typeof key === 'number' ? key : colors[key]
      const surface =
        key === 'deck' || key === 'grate'
          ? plating(key === 'grate')
          : chrome || key === 'steel'
            ? { ...patina('steel'), bumpScale: 0.002 }
            : (paint ??= enamel())
      const material = new T.MeshStandardMaterial({
        color,
        ...surface,
        metalness: chrome ? 0.82 : soft ? 0.02 : 0.23,
        roughness: chrome ? 0.37 : soft ? 1 : 0.81,
      })
      materials.set(key, material)
    }
    return materials.get(key)!
  }
  glow(hex: number, intensity = 1) {
    const key = hex + '-' + intensity
    if (!lamps.has(key))
      lamps.set(key, new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(intensity) }))
    return lamps.get(key)!
  }
  group(x: number, y: number, z: number, yaw = 0, parent: T.Object3D = this.root) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = yaw
    parent.add(g)
    return g
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Finish,
    bevel = 0.025,
    parent: T.Object3D = this.root,
  ) {
    const mat = this.mat(m)
    const scale = m === 'grate' ? 1.9 : m === 'deck' ? 3.8 : 2.5
    const isMetal = mat instanceof T.MeshStandardMaterial && !!mat.bumpMap && materials.has(m)
    const radius = Math.min(bevel, Math.min(w, h, d) * 0.43)
    const shape = geometry([w, h, d, radius, isMetal ? scale : 0].join(','), () => {
      const geo =
        radius > 0.015 && Math.max(w, h, d) > 0.28
          ? new RoundedBoxGeometry(w, h, d, 1, radius)
          : new T.BoxGeometry(w, h, d)
      if (isMetal) {
        // Wear at the rolled lip of the panel; dirt collects on the lower
        // return. Vertex color survives both instancing and merging.
        const normals = geo.attributes.normal
        const colors = new Float32Array(normals.count * 3)
        for (let i = 0; i < normals.count; i++) {
          const ny = normals.getY(i),
            bevel = Math.abs(normals.getX(i)) + Math.abs(ny) + Math.abs(normals.getZ(i)) - 1
          const n = 0.985 + 0.51 * bevel + 0.22 * Math.min(ny, 0)
          colors.fill(n, 3 * i, 3 * i + 3)
        }
        geo.setAttribute('color', new T.BufferAttribute(colors, 3))
        const uv = geo.attributes.uv
        for (let i = 0; i < uv.count; i++) {
          const face = Math.floor((i * 3) / uv.count)
          uv.setXY(
            i,
            (uv.getX(i) * (face === 0 ? d : w)) / scale,
            (uv.getY(i) * (face === 1 ? d : h)) / scale,
          )
        }
      }
      return geo instanceof RoundedBoxGeometry ? indexedBox(geo) : geo
    })
    if (isMetal && !edged.has(mat)) {
      const paint = mat.clone()
      paint.vertexColors = true
      edged.set(mat, paint)
    }
    const mesh = new T.Mesh(shape, isMetal ? edged.get(mat)! : mat)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  cyl(
    x: number,
    y: number,
    z: number,
    radius: number,
    height: number,
    m: Finish,
    segments = 16,
    parent: T.Object3D = this.root,
  ) {
    if (radius < 0.055) segments = Math.min(segments, 9)
    const shape = geometry(
      'c' + [radius, height, segments],
      () => new T.CylinderGeometry(radius, radius, height, segments),
    )
    const mesh = new T.Mesh(shape, this.mat(m))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  light(x: number, y: number, z: number, color: number, intensity: number, distance: number) {
    const lamp = new T.PointLight(color, intensity, distance)
    lamp.position.set(x, y, z)
    this.root.add(lamp)
    this.lights.push(lamp)
    return lamp
  }
  sign(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg = '#ad582d',
    fg = '#171812',
    parent: T.Object3D = this.root,
  ) {
    const key = [text, w / h, bg, fg].join(':')
    if (!labels.has(key)) {
      const c = document.createElement('canvas')
      c.width = Math.min(1536, Math.round((165 * w) / h))
      c.height = 165
      const ctx = c.getContext('2d')!
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, c.width, 165)
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '800 101px Orbitron, sans-serif'
      ctx.fillText(text, c.width / 2, 87, c.width * 0.9)
      ctx.fillStyle = '#0004'
      ctx.fillRect(0, 0, c.width, 6)
      ctx.fillRect(0, 159, c.width, 6)
      const map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      labels.set(key, new T.MeshBasicMaterial({ map, transparent: bg === 'transparent' }))
    }
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), labels.get(key)!)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  // Batch immutable set pieces in room space. Preserve moving subtrees,
  // transparency sorting and authored instancing on the original models.
  batch(ceiling: number, root: T.Object3D = this.root) {
    const buckets = new Map<string, T.Mesh[]>()
    root.updateMatrixWorld(true)
    const inverse = root.matrixWorld.clone().invert()
    const pos = new T.Vector3()
    const visit = (node: T.Object3D) => {
      if (!node.visible || (node !== root && node.userData.dynamic)) return
      if (
        node instanceof T.Mesh &&
        !(node instanceof T.InstancedMesh) &&
        node.children.length === 0 &&
        node.material instanceof T.Material &&
        !node.material.transparent
      ) {
        const geo = node.geometry as T.BufferGeometry
        pos.setFromMatrixPosition(node.matrixWorld).applyMatrix4(inverse)
        const shadow =
          !node.userData.noShadow &&
          pos.y < ceiling * 0.84 &&
          pos.y > 0.03 &&
          !(node.material instanceof T.MeshBasicMaterial)
        node.castShadow = shadow
        node.receiveShadow = true
        const key = [node.material.uuid, shadow, !!geo.index, Object.keys(geo.attributes).sort()].join('/')
        if (!buckets.has(key)) buckets.set(key, [])
        buckets.get(key)!.push(node)
      }
      for (const child of node.children) visit(child)
    }
    visit(root)
    for (const meshes of buckets.values()) {
      if (meshes.length < 2) continue
      const repeats = new Map<T.BufferGeometry, T.Mesh[]>()
      for (const m of meshes) {
        if (!repeats.has(m.geometry)) repeats.set(m.geometry, [])
        repeats.get(m.geometry)!.push(m)
      }
      const single: T.Mesh[] = []
      for (const [geo, parts] of repeats) {
        if (parts.length < 10) {
          single.push(...parts)
          continue
        }
        const instances = new T.InstancedMesh(geo, parts[0].material, parts.length)
        parts.forEach((part, i) => {
          instances.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld))
          part.removeFromParent()
        })
        instances.castShadow = parts[0].castShadow
        instances.receiveShadow = true
        root.add(instances)
      }
      if (single.length < 2) continue
      const combined = mergeGeometries(
        single.map((m) =>
          new T.BufferGeometry()
            .copy(m.geometry)
            .applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, m.matrixWorld)),
        ),
      )
      const mesh = new T.Mesh(combined, single[0].material)
      mesh.castShadow = single[0].castShadow
      mesh.receiveShadow = true
      root.add(mesh)
      single.forEach((m) => m.removeFromParent())
    }
  }
}
