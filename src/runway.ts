import * as T from 'three'
import { Yard, glow, rng, metal } from './models'
import { patina } from './ground/weathering'
import { mouth } from './bayCourse'
import { GALACTICA_ROT } from './shared'

const ember = new T.Color(6, 1.76, 0.25)
const field = new T.Color(0.74, 2.17, 3.4)
const lowQuartz = new T.Color(0.96, 1.28, 1.61)
const quartz = new T.Color(2.2, 2.92, 4.1)
const warning = new T.Color(3.65, 0.134, 0.019)
const iron = 0x33373d,
  slate = 0x696c70,
  zinc = 0x94969a,
  tar = 0x16191f
const floorY = -9.32

function stencil(text: string, width: number, height: number, marked = false) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 192
  const c = canvas.getContext('2d')!
  const random = rng(169)
  c.fillStyle = marked ? '#883222' : '#242528'
  c.fillRect(0, 0, 1024, 192)
  c.fillStyle = '#ede2c8'
  c.textAlign = 'center'
  c.font = 'bold 144px Orbitron, sans-serif'
  c.fillText(text, 512, 147, 974)
  for (let i = 0; i < 1800; i++) {
    c.fillStyle = random() < 0.6 ? '#0002' : '#fff1'
    c.fillRect(random() * 1024, random() * 192, 2 + random() * 7, 3)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }))
}

// One instanced pass supplies optical glow even without a bloom framebuffer.
// Each lamp includes an elongated reflection on the worn metal deck.
class Lamps {
  private lights: number[] = []
  private colors: number[] = []
  add(x: number, y: number, z: number, size: number, color: T.Color) {
    this.lights.push(x, y, z, size)
    this.colors.push(color.r, color.g, color.b)
  }
  bake() {
    const geometry = new T.InstancedBufferGeometry()
    const quad = new T.PlaneGeometry()
    geometry.index = quad.index
    geometry.attributes = { ...quad.attributes }
    geometry.setAttribute('beacon', new T.InstancedBufferAttribute(new Float32Array(this.lights), 4))
    geometry.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(this.colors), 3))
    geometry.instanceCount = this.lights.length / 4
    const material = new T.ShaderMaterial({
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 } },
      vertexShader: `
        attribute vec4 beacon;
        attribute vec3 hue;
        varying vec3 tint;
        varying vec2 vUv;
        uniform float clock;
        void main() {
          vec4 p=modelViewMatrix*vec4(beacon.xyz,1.);
          float sweep=fract(beacon.z/90.+clock*1.4);
          float pulse=1.+step(beacon.y,-7.)*smoothstep(.68,.99,sweep)*1.9;
          float falloff=1.-.69*smoothstep(37.,186.,-p.z);
          tint=hue*pulse*falloff;
          vUv=uv*2.-1.;
          p.xy+=position.xy*beacon.w*vec2(1.9,.92);
          p.z+=.38;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader: `
        varying vec3 tint;
        varying vec2 vUv;
        void main() {
          float r=length(vUv*vec2(2.,1.));
          float halo=exp(-r*6.)*.52+exp(-r*2.7)*.048;
          float streak=exp(-abs(vUv.y)*65.)*pow(max(0.,1.-abs(vUv.x)),2.)*.1;
          gl_FragColor=vec4(tint*(halo+streak)*smoothstep(0.,.3,1.-length(vUv)),1.);
        }`,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    return mesh
  }
}

function runway() {
  const yard = new Yard(10),
    lamps = new Lamps()
  const steel = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.37,
    roughness: 0.85,
    ...patina('steel'),
  })
  const concrete = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.18,
    ...patina('concrete'),
  })
  const random = rng(1958)
  function bar(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    z: number,
    w: number,
    d: number,
    shade: number,
  ) {
    const g = new T.BoxGeometry(Math.hypot(x2 - x1, y2 - y1), w, d)
    yard.add(g.rotateZ(Math.atan2(y2 - y1, x2 - x1)).translate((x1 + x2) / 2, (y1 + y2) / 2, z), shade)
  }
  function lamp(x: number, y: number, z: number, w: number, h: number, color: T.Color, radius: number) {
    yard.box(x, y, z, w, h, 0.22, color, glow)
    lamps.add(x, y, z + 0.12, radius, color)
  }
  // Nested load-bearing sill, angled upper cheeks and bolted armor bands.
  for (const side of [-1, 1]) {
    for (const [width, thickness, depth, z, shade] of [
      [27, 4.4, 7, 0, slate],
      [25, 2.2, 4, 4, iron],
      [24, 2.1, 3, 6, zinc],
      [22, 2, 4, 4, tar],
      [21, 1.4, 2, 6, slate],
    ]) {
      yard.box(width * side, -3, z, thickness, 14, depth, shade)
      bar(width * side, 3, (width - 7) * side, 10, z, thickness, depth, shade)
    }
    for (let j = 0; j < 8; j++) {
      const x = (23.9 - j * 0.96) * side,
        y = 4 + j * 0.95
      bar(
        x + 0.46 * side,
        y - 0.47,
        x - 0.45 * side,
        y + 0.45,
        7.53,
        1.72,
        0.35,
        j === 2 || j === 6 ? 0x883629 : slate,
      )
      for (const u of [-1, 1]) yard.tube(x + 0.42 * side * u, y + 0.42 * u, 7.82, 0.11, 0.23, iron)
    }
    for (let j = 0; j < 11; j++) {
      const y = -8.7 + j * 1.16
      yard.box(22 * side, y, 7.16, 1.25, 1.1, 0.55, j % 4 === 0 ? 0x963624 : iron, steel)
      for (let b = 0; b < 4; b++) yard.box(22 * side, y - 0.32 + b * 0.21, 7.48, 0.93, 0.08, 0.11, slate)
    }
    yard.box(30 * side, 0.1, 1, 6.5, 21, 6, iron)
    for (let i = 0; i < 7; i++) {
      yard.box(30 * side, -8.2 + i * 2.9, 4, 5.8, 2.7, 0.7, i === 5 ? 0x963624 : slate, steel)
      for (const dx of [-2, 2]) yard.tube(30 * side + dx, -8 + i * 2.9, 4.43, 0.17, 0.18, tar)
    }
    for (let j = 0; j < 18; j++) {
      yard.box(24 * side, -9 + j * 0.71, 7.6, 1.7, 0.27, 0.45, iron)
    }
    for (let j = 0; j < 4; j++) {
      const y = -6.3 + j * 3
      yard.box(21 * side, y, 7, 0.95, 2.27, 0.7, tar)
      lamp(21 * side, y, 7.5, 0.46, 1.23, j === 3 ? warning : quartz, 5)
    }
    for (let j = 0; j < 7; j++) {
      yard.tube((20 - j) * side, 7 + j * 0.68, 6, 0.35, 1.2, iron)
      lamp((20 - j) * side, 7 + j * 0.68, 6.65, 0.28, 0.28, ember, 2.3)
    }
    for (let j = 0; j < 4; j++) {
      yard.box((24 + j * 1.5) * side, 9.8, 4, 1.28, 2.3, 3, slate)
      lamp((24 + j * 1.5) * side, 9.8, 5.6, 0.62, 0.6, warning, 4)
    }
  }
  yard.box(0, 10.15, 2, 39, 6, 6, iron)
  yard.box(0, 10.9, 4.8, 31.6, 4.1, 2.8, zinc)
  yard.box(0, 10.9, 6, 22.6, 3.65, 0.69, tar)
  for (const side of [-1, 1]) {
    yard.box(side * 13.4, 10.9, 6.1, 4.1, 3.6, 1, 0x892a1d)
    for (let i = 0; i < 5; i++) yard.box(side * 13.4, 9.7 + i * 0.58, 6.63, 3.48, 0.15, 0.17, tar)
    for (let i = 0; i < 6; i++) lamp(side * (1 + i * 2), 7.84, 5.2, 1.4, 0.15, quartz, 2.3)
  }
  // Match the containment lip and the broken cyan tracking strips seen
  // looking back out of the recovery deck after disembarking.
  for (const side of [-1, 1]) {
    yard.box(17.53 * side, -3.72, 7.37, 0.68, 10.76, 0.92, iron, steel)
    bar(17.53 * side, 1.56, 10.5 * side, 6.1, 7.37, 0.71, 0.91, iron)
    for (let j = 0; j < 8; j++) {
      const x = 17.18 - j * 0.878
      const y = 1.77 + j * 0.567
      bar((x + 0.27) * side, y - 0.175, (x - 0.27) * side, y + 0.175, 7.914, 0.118, 0.112, 0x91cced)
      lamps.add(x * side, y, 8, 0.81, field)
      lamp(side * 17.53, 1 - j * 1.28, 7.95, 0.109, 0.653, field, 0.89)
    }
    for (const x of [9.34, 10.28]) {
      yard.box(x * side, 10.9, 6.5, 0.67, 3.22, 0.32, iron, steel)
      for (let j = 0; j < 6; j++)
        yard.box(
          x * side,
          9.76 + 0.467 * j,
          6.71,
          0.58,
          0.225,
          0.115,
          j === 0 || j === 5 ? zinc : slate,
          steel,
        )
    }
  }
  yard.box(0, 5.582, 7.65, 20.55, 0.091, 0.14, field, glow)
  yard.box(0, floorY + 0.181, 11.87, 34.95, 0.115, 0.33, field, glow)
  // Deck wear, edge channels, raised guide strips and threshold markings.
  yard.box(0, floorY - 0.35, -114, 46, 0.68, 256, iron)
  yard.box(0, 7.65, -122, 46, 0.7, 250, tar)
  for (let k = 0; k < 20; k++) {
    const z = 6 - k * 12
    for (let i = -4; i <= 4; i++) {
      const tint = new T.Color(0x73747a).multiplyScalar(0.76 + random() * 0.33)
      yard.box(i * 4.7, floorY, z, 4.66, 0.048, 11.92, tint, concrete)
    }
    for (const side of [-1, 1]) {
      yard.box(side * 21.65, -1, z, 1, 17, 12.02, slate, steel)
      yard.box(side * 21, -2, z, 1, 5.8, 11.94, tar)
      yard.box(side * 21, 4.2, z, 0.9, 3.9, 11.94, iron, steel)
      for (let h = 0; h < 8; h++) yard.box(side * 20.53, -4 + h * 0.56, z, 0.18, 0.21, 11.2, iron)
      // Repeated voluminous transverse ribs with triangularly braced legs.
      for (const [d, size, shade] of [
        [2, 1.6, iron],
        [1.7, 1.3, slate],
        [0.85, 0.67, tar],
      ]) {
        bar(20 * side, -9, 17 * side, 2, z, size, d, shade)
        bar(17 * side, 2, 10 * side, 6.5, z, size, d, shade)
      }
      bar(20.4 * side, -8, 17.9 * side, 2, z, 1, 0.8, tar)
      bar(17.9 * side, 2, 20.4 * side, 4, z, 0.68, 0.9, zinc)
      bar(14 * side, 4, 16 * side, 7, z, 0.8, 0.76, slate)
      for (const [x, y] of [
        [17, 2],
        [19, -5],
        [11, 6],
      ])
        yard.tube(x * side, y, z + 1, 0.27, 0.35, tar)
      for (const [x, y, r] of [
        [18, -6.2, 0.57],
        [18, -7.5, 0.42],
        [15, 5.7, 0.33],
        [8, 5.9, 0.29],
      ]) {
        yard.tube(x * side, y, z, r, 12, zinc)
        yard.tube(x * side, y, z, r * 1.25, 0.59, iron)
        if (k === 0) {
          // End the overhead and deck lines in a recessed flanged manifold.
          yard.tube(x * side, y, 11.4, r * 1.18, 1.45, iron, steel)
          yard.tube(x * side, y, 11.98, r * 1.26, 0.42, 0x9b6f45)
          yard.tube(x * side, y, 12.21, r * 1.03, 0.16, tar)
          yard.tube(x * side, y, 12.31, r * 0.73, 0.15, slate)
          yard.tube(x * side, y, 12.4, r * 0.42, 0.04, tar)
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3
            yard.tube(
              x * side + r * 0.91 * Math.sin(a),
              y + r * 0.91 * Math.cos(a),
              12.32,
              r * 0.1,
              0.12,
              zinc,
            )
          }
          // Reinforced elbows carry the pipes into the upper and lower sills.
          const sy = y > 0 ? 1 : -1
          yard.box(x * side, y + (y > 0 ? 0.97 : -1.27), 11.4, 1.31, y > 0 ? 1.66 : 2.53, 0.76, iron, steel)
          for (const t of [-1, 1]) {
            const dx = side * x + t * 0.57
            bar(dx, y + sy * 0.09, dx + t * 0.52, y + sy * 1.46, 11.56, 0.145, 0.55, slate)
            yard.tube(dx, y + sy * 0.55, 11.89, 0.083, 0.21, zinc)
          }
          for (let u = 0; u < 4; u++)
            yard.box(x * side, y + sy * (0.76 + 0.18 * u), 11.8, 0.91, 0.09, 0.075, tar)
        }
      }
      for (const [x, y] of [
        [17.4, -0.4],
        [19.1, -7],
        [9.8, 5.81],
      ]) {
        yard.box(side * x, y, z, 1.8, 0.84, 1.45, iron)
        lamp(
          side * x,
          y,
          z + 0.83,
          1.34,
          0.34,
          y === -0.4 ? (k % 4 === 0 ? ember : warning) : y === -7 ? ember : k % 3 === 0 ? quartz : lowQuartz,
          y === -0.4 ? 3.15 : 4.1,
        )
      }
      yard.box(5.2 * side, floorY + 0.041, z, 1.05, 0.032, 11.97, 0xb94324, steel)
      yard.box(4.53 * side, floorY + 0.048, z, 0.1, 0.032, 11.97, 0xd2c2af, steel)
      yard.box(6.46 * side, floorY + 0.044, z, 0.53, 0.021, 1.89, 0xcfc8b8, steel)
      yard.box(12 * side, floorY + 0.073, z, 1.2, 0.13, 12, tar)
      yard.box(11 * side, floorY + 0.07, z, 0.19, 0.08, 12, 0xb9411a)
      for (const x of [5.2, 12]) {
        const color = x === 12 ? (k % 4 === 1 ? quartz : lowQuartz) : k % 4 === 3 ? field : ember
        yard.box(x * side, floorY + 0.18, z, 0.71, 0.3, 1.28, iron)
        lamp(x * side, floorY + 0.36, z + 0.5, 0.52, 0.18, color, x === 12 ? 3.49 : 3.97)
        yard.box(x * side, floorY + 0.39, z, 0.32, 0.14, 0.89, color, glow)
      }
      for (let j = 0; j < 3; j++) {
        const z1 = z + 2 + j * 3
        yard.box(side * (13.6 + random()), 6.78, z1, 2 + random() * 3, 0.9, 2, slate)
        yard.box(side * 5, 6.84, z1, 3, 0.7, 2.76, iron)
      }
    }
    // Open-web gantries span the landing slot, with deep plated end gussets.
    if (k % 3 === 0) {
      yard.box(0, 7.03, z, 23, 0.28, 1.57, slate, steel)
      yard.box(0, 5.58, z, 21, 0.18, 1.57, zinc, steel)
      for (let j = -7; j < 7; j++) {
        const x = j * 1.5
        bar(x, j % 2 ? 6.97 : 5.6, x + 1.5, j % 2 ? 5.6 : 6.97, z, 0.19, 1.03, j % 2 ? iron : slate)
        yard.box(x, j % 2 ? 6.81 : 5.77, z + 0.61, 0.61, 0.44, 0.21, iron, steel)
        yard.tube(x, j % 2 ? 6.81 : 5.77, z + 0.78, 0.104, 0.19, zinc)
      }
    } else yard.box(0, 6.35, z, 22, 1, 1.67, slate, steel)
    yard.box(0, 5.74, z, 20, 0.29, 2.06, iron)
    yard.box(0, floorY + 0.034, z, 0.25, 0.035, 5.5, 0xe9e1c0)
    if (k === 0)
      for (let i = -8; i <= 8; i++) yard.box(i * 1.33, floorY + 0.06, z, 0.7, 0.058, 6.5, 0xd3c194, steel)
  }
  // Approach lights mounted in pairs on short cantilever beams.
  for (let i = 1; i <= 14; i++) {
    const z = 8 + i * 8.5
    const x = 9 + i * 0.22
    for (const side of [-1, 1]) {
      yard.tube(x * side, -9, z - 4.25, 0.16, 8.52, iron)
      yard.box(x * side, -8.75, z, 1.6, 0.6, 1.9, slate)
      yard.box(x * side, -8.51, z, 1.11, 0.31, 1.32, tar)
      lamp(x * side, -8.23, z + 0.76, 0.84, 0.32, i % 4 ? ember : quartz, 6)
      if (i < 7) yard.box(x * side, -9.58, z, 2.4, 0.27, 8.5, iron)
    }
  }
  yard.box(0, -1, -220, 46, 18, 2, iron)
  for (let i = 0; i < 30; i++) yard.box(0, -9 + i * 0.54, -218.6, 38, 0.41, 0.81, slate, steel)
  for (let k = -3; k <= 3; k++) lamp(2 * k, 0.5, -217, 1, 0.5, warning, 4)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const z = -121 - j * 14
      const x = s * 12
      yard.box(x, -9.2, z, 6, 0.036, 0.115, 0xe6c59a)
      yard.box(s * 15, -9.21, z + 7, 0.13, 0.036, 14, 0xcd6328)
      yard.box(x, 5.51, z, 5, 0.44, 1, iron)
      lamp(x, 5.36, z + 0.51, 3, 0.13, quartz, 3)
      for (const t of [-1, 1]) {
        yard.box(x + t * 2, 2.26, z, 0.13, 5.96, 0.2, iron)
        yard.box(x + t * 2, -0.64, z, 0.49, 0.71, 0.57, 0xbf873d)
      }
    }
  }
  const group = yard.finish()
  const name = stencil('GALACTICA', 16.79, 3.02)
  name.position.set(0, 10.9, 6.39)
  const end = stencil('DECK  07', 14, 2.5, true)
  end.position.set(0, -2.6, -217)
  const lights = lamps.bake()
  group.add(name, end, lights)
  for (const side of [-1, 1]) {
    const tag = stencil('07   /   RECOVERY', 9, 1.17)
    tag.position.set(side * 13.36, 3.25, -149)
    group.add(tag)
  }
  return { group, lights }
}

function door() {
  const y = new Yard(10)
  y.box(10.2, -0.86, -2, 20.3, 16.8, 1.7, iron)
  for (let i = 0; i < 5; i++) {
    y.box(2 + i * 4, -0.88, -0.92, 3.85, 15.5, 0.68, slate, metal)
    y.box(2 + i * 4, -0.88, -0.52, 3.54, 15.3, 0.45, i === 0 ? 0x9b3525 : zinc, metal)
    for (let j = 0; j < 8; j++) y.box(2 + i * 4, -8 + j * 2, -0.2, 3, 0.26, 0.2, iron)
  }
  for (const h of [-8, 6]) y.box(10, h, 0, 20, 0.86, 1, tar)
  for (let i = 0; i < 14; i++) y.box(0.62, -7.5 + i, 0, 0.57, 0.41, 0.59, i % 2 ? 0xe0953c : tar)
  return y.finish()
}

// Geometry and materials are shared for both pods and all future landings.
export class Runways {
  private field = runway()
  private leaf = door()
  private sets = [-1, 1].map((side) => {
    const root = this.field.group.clone()
    const label = stencil(side === 1 ? 'STBD' : 'PORT', 3.75, 1.24, true)
    label.position.set(13.4 * side, 10.9, 6.77)
    const leaves = [-1, 1].map((direction) => {
      const leaf = this.leaf.clone()
      leaf.scale.x = direction
      root.add(leaf)
      return leaf
    })
    root.add(label)
    root.position.copy(mouth(side))
    root.quaternion.copy(GALACTICA_ROT)
    return { side, root, leaves }
  })
  constructor(scene: T.Scene) {
    for (const { root } of this.sets) {
      root.visible = false
      scene.add(root)
    }
  }
  show(enabled: boolean, time: number, side = 0, openness = 0) {
    this.field.lights.material.uniforms.clock.value = time
    for (const set of this.sets) {
      set.root.visible = enabled && (!side || side === set.side)
      for (const leaf of set.leaves) leaf.position.x = leaf.scale.x * openness * 21
    }
  }
}
