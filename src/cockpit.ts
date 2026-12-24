import * as T from 'three'
import type { Controls, State } from './shared'
import { Metal } from './cockpitMetal'
import { screen, label, director, hsi, scope, spectrum, status } from './cockpitScreens'

const black = 0x0e1013,
  rubber = 0x222328,
  slate = 0x454b54,
  alloy = 0x93989a,
  ivory = 0xe9e5db
const red = 0xff240c,
  amber = 0xff851c

function screw(m: Metal, x: number, y: number, z: number) {
  m.disc(black, x, y, z, 4.8, 3)
  m.disc(alloy, x, y, z + 1.8, 3.3, 2)
  m.box(rubber, x, y, z + 3, 5, 1, 1, x * 0.43)
}

function canopy() {
  const m = new Metal()
  for (const side of [-1, 1]) {
    const path = new T.CurvePath<T.Vector3>()
    const foot = new T.Vector3(side * 636, -245, -132)
    const elbow = new T.Vector3(side * 432, 356, -60)
    const crown = new T.Vector3(side * 344, 422, -56)
    path.add(new T.LineCurve3(foot, elbow))
    path.add(new T.QuadraticBezierCurve3(elbow, new T.Vector3(side * 411, 421, -56), crown))
    path.add(
      new T.QuadraticBezierCurve3(crown, new T.Vector3(side * 184, 432, -56), new T.Vector3(0, 432, -56))
    )
    for (const [x, z, r, color] of [
      [0, -10, 20, black],
      [0, -3, 16, alloy],
      [0, 2, 13, ivory],
      [5, 9, 4, 0xc8c3b9],
    ]) {
      m.add(new T.TubeGeometry(path, 64, r, 10, false), color, x * side, 0, z)
    }
    for (let i = 0; i <= 8; i++) {
      const a = path.getPointAt((i + 0.4) / 9)
      screw(m, a.x, a.y, a.z + 15)
    }
    for (const [offset, shade, w] of [
      [0, black, 29],
      [4, ivory, 19],
      [12, alloy, 5],
    ]) {
      m.bar(shade, 443 * side, 327 + offset, 935 * side, 129 + offset, -85, w, 34)
      m.bar(shade, 571 * side, -166 + offset, 934 * side, -54 + offset, -85, w, 34)
    }
  }
  return m.mesh()
}

// Curved cross sections and raised chines run the full length of the bonnet.
// The last ring rolls over the chamfered titanium cap.
function cowling() {
  const panel = document.createElement('canvas')
  panel.width = 1024
  panel.height = 2048
  const c = panel.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#e5ded2'
  c.fillRect(0, 0, 1024, 2048)
  c.fillStyle = '#c6380e'
  c.fillRect(375, 0, 274, 2048)
  c.fillStyle = '#4d4b49'
  c.fillRect(0, 0, 1024, 104)
  let seed = 923
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 16000; i++) {
    c.fillStyle = i % 2 ? '#ffffff13' : '#2418070e'
    c.fillRect(random() * 1024, random() * 2048, random() * 5, random() * 74)
  }
  for (const x of [198, 826]) {
    const dir = x < 512 ? -1 : 1
    const relief = c.createLinearGradient(x - 45 * dir, 0, x + 115 * dir, 0)
    relief.addColorStop(0, '#29262500')
    relief.addColorStop(0.25, '#292625ac')
    relief.addColorStop(0.43, '#39383290')
    relief.addColorStop(0.48, '#ffffff89')
    relief.addColorStop(0.69, '#f3efe800')
    relief.addColorStop(0.83, '#312e2882')
    relief.addColorStop(1, '#463e3400')
    c.fillStyle = relief
    c.fillRect(x - 45 * dir, 0, 160 * dir, 2048)
    c.fillStyle = '#322e2b'
    c.fillRect(x, 0, 5, 2048)
    for (let y = 38; y < 2048; y += 88) c.fillRect(x - 13, y, 6, 8)
    c.fillStyle = '#fffc'
    c.fillRect(x + 6, 0, 3, 2048)
  }
  for (const y of [104, 296, 774, 1295, 1622, 1870, 1910]) {
    c.fillStyle = '#4a4846'
    c.fillRect(0, y, 1024, 9)
    for (let x = 80; x < 1024; x += 96) c.fillRect(x, y + 24, 6, 10)
    c.fillStyle = '#fffa'
    c.fillRect(0, y + 10, 1024, 4)
  }
  const map = new T.CanvasTexture(panel)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const vertices: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const profile = [
    [0, 0],
    [0.47, -11],
    [0.54, -21],
    [0.6, -25],
    [0.65, -10],
    [0.68, -5],
    [0.73, -4],
    [0.78, -11],
    [0.82, -38],
    [0.9, -52],
    [1, -136],
    [1, -440],
  ]
  const cross = [
    ...profile
      .slice(1)
      .reverse()
      .map(([x, y]) => [-x, y]),
    ...profile,
  ]
  for (const [z, width, height, v] of [
    [-5000, 107, -288, 0],
    [-4830, 134, -240, 0.05],
    [-4520, 145, -238, 0.13],
    [-2330, 230, -252, 0.54],
    [-320, 316, -269, 1],
  ]) {
    for (let i = 0; i < cross.length; i++) {
      const [x, y] = cross[i],
        n = vertices.length / 3,
        j = n - cross.length
      vertices.push(x * width, height + y, z)
      uv.push(0.5 + x * 0.5, 1 - v)
      if (i && j >= 0) index.push(j - 1, n - 1, n, j - 1, n, j)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0.36 }))
}

function switchBank(m: Metal, lights: Metal, x: number, y: number) {
  for (let i = -2; i <= 2; i++) {
    const X = x + i * 41
    m.disc(black, X, y, 2, 12, 7)
    m.disc(alloy, X, y, 7, 9, 7, true)
    m.disc(rubber, X, y, 12, 6, 6)
    const toggle = new T.CylinderGeometry(4, 2.6, 26, 12)
    toggle.rotateX(i === -1 || i === 2 ? 2.35 : 0.8)
    const h = i === -1 || i === 2 ? -9 : 9
    m.add(toggle, ivory, X, y + h, 21)
    m.disc(alloy, X, y + h * 2, 30, 4, 5)
    m.box(black, X, y - 36, 0, 37, 24, 9)
    m.box(alloy, X, y - 36, 5, 34, 20, 4)
    lights.box([amber, red, 0xffebba, amber, red][i + 2], X, y - 36, 10, 30, 16, 6, 0, i === 1 ? 0.25 : 1.3)
    lights.box(0xffddb0, X, y - 31, 14, 26, 1.5, 1, 0, i === 1 ? 0.15 : 1.35)
  }
}

function controls() {
  const stick = new T.Group(),
    throttle = new T.Group()
  const body = new Metal(),
    handle = new Metal()
  const outline = new T.Shape()
  outline.moveTo(-28, -94)
  outline.lineTo(-35, -50)
  outline.quadraticCurveTo(-94, -14, -57, 9)
  outline.lineTo(35, 38)
  outline.quadraticCurveTo(70, 46, 66, 14)
  outline.lineTo(23, -51)
  outline.lineTo(18, -94)
  outline.closePath()
  body.add(
    new T.ExtrudeGeometry(outline, { depth: 37, bevelThickness: 6, bevelSize: 7, bevelSegments: 4 }),
    rubber,
    0,
    0,
    -37
  )
  for (const [x, y, color] of [
    [-52, -6, 0xcd1309],
    [-3, 10, ivory],
    [46, 25, ivory],
  ]) {
    body.disc(black, x, y, 6, 16, 8)
    body.disc(alloy, x, y, 11, 13, 6)
    body.disc(black, x, y, 15, 12, 5)
    body.disc(color, x, y, 19, 10, 9)
    body.add(new T.SphereGeometry(10, 18, 10), color, x, y, 23, 1, 1, 0.45)
  }
  stick.add(body.mesh())
  stick.position.y = -374
  stick.scale.set(0.96, 0.89, 1)
  handle.plate(alloy, 0, -59, 0, 21, 133, 25, 5, 2)
  handle.plate(black, 0, -56, 3, 12, 104, 6, 3, 2)
  handle.plate(rubber, 0, 0, 19, 105, 44, 57, 9, 7)
  for (const x of [-53, 53]) {
    handle.plate(alloy, x, 0, 22, 9, 48, 52, 3, 2)
    screw(handle, x, 0, 22)
  }
  for (let i = -7; i <= 7; i++) handle.box(black, i * 6, -11, 21, 3, 14, 3)
  throttle.add(handle.mesh())
  throttle.scale.x = 0.84
  return { stick, throttle }
}

export class Cockpit {
  private root = new T.Group()
  private frame = canopy()
  private panel = new T.Group()
  private handles = controls()
  private displays: ((s: State) => void)[] = []
  private nextRefresh = 0
  private last = 0
  constructor(private camera: T.PerspectiveCamera) {
    camera.add(this.root)
    const {
      panel,
      displays,
      handles: { stick, throttle },
    } = this
    this.root.position.z = -1
    this.root.add(this.frame, panel, cowling())
    panel.add(stick, throttle)
    const m = new Metal(),
      light = new Metal()
    m.plate(black, 0, -449, -90, 2600, 310, 68, 12, 8)
    m.plate(slate, 0, -366, -68, 1510, 265, 40, 18, 10)
    m.plate(rubber, 0, -331, -46, 728, 270, 45, 26, 12)
    // Soft crash pad with a rolled edge and a stitched welt.
    for (const side of [-1, 1]) {
      const curve = new T.CatmullRomCurve3(
        [
          [0, 177],
          [279, 178],
          [355, 190],
          [397, 214],
          [659, 247],
          [1088, 294],
        ].map(([x, y]) => new T.Vector3(x * side, -y, -43))
      )
      for (const [y, z, r, color] of [
        [0, -19, 27, black],
        [0, 0, 22, 0x36393e],
        [4, 14, 5, 0x53545a],
        [-9, 13, 4, 0x1f2022],
      ]) {
        m.add(new T.TubeGeometry(curve, 68, r, 12), color, 0, y, z)
      }
      const x = side * 253
      m.plate(black, x, -309, -12, 197, 205, 46, 17, 4)
      m.plate(slate, x, -309, -5, 191, 199, 12, 16, 2)
      m.plate(black, x, -309, 0, 182, 189, 9, 14, 2)
      for (const i of [-1, 1]) for (const j of [-1, 1]) screw(m, x + i * 80, -309 + j * 81, 1)
      displays.push(screen(panel, x, -309, 2, 154, 154, side < 0 ? director : hsi))
      m.disc(black, x - 63, -379, 8, 14, 18)
      m.disc(rubber, x - 63, -379, 19, 11, 7)
      const X = side * 476
      m.plate(slate, X, -356, -20, 235, 245, 45, 12, 4)
      m.plate(rubber, X, -351, -8, 224, 211, 18, 6, 2)
      m.plate(black, X, -302, -2, 211, 96, 16, 8, 3)
      displays.push(screen(panel, X, -302, 0, 200, 85, side < 0 ? spectrum : status))
      switchBank(m, light, X, -391)
      displays.push(
        screen(
          panel,
          X,
          -361,
          1,
          202,
          19,
          (c) => {
            const names =
              side < 0 ? ['SCAN', 'AUX', 'GAIN', 'NAV', 'COMM'] : ['PWR', 'ARM', 'LASER', 'POD', 'EJCT']
            names.forEach((name, i) => label(c, name, 19 + i * 41, 14, 11))
          },
          false
        )
      )
      for (const i of [-1, 1]) {
        screw(m, X + i * 110, -252, -5)
        screw(m, X + i * 110, -395, -5)
      }
      const wing = side * 657
      m.plate(slate, wing, -366, -19, 126, 231, 50, 11, 3)
      m.plate(black, wing, -366, -11, 113, 212, 12, 4, 3)
      if (side === 1) {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 6; j++) {
            const a = wing + 36 * (i - 1),
              b = -286 - j * 29
            m.box(slate, a, b, -4, 34, 26, 15)
            const lit = (i * 2 + j) % 3 !== 0
            light.box([0xfff4cf, amber, red][i], a, b, 7, 29, 21, 9, 0, lit ? 0.92 : 0.09)
            light.box(0xffebc2, a, b + 6, 12, 25, 2, 1, 0, lit ? 1.05 : 0.19)
          }
      } else {
        m.plate(slate, wing, -368, -4, 35, 175, 11, 6, 2)
        m.plate(black, wing, -368, 1, 27, 161, 10, 5, 1)
        for (let i = 0; i < 13; i++) m.box(ivory, wing + 39, -292 - i * 12, 2, i % 3 ? 10 : 21, 2, 1)
      }
      for (let i = 0; i < 4; i++) {
        const a = side * (182 + 45 * i)
        m.plate(black, a, -434, -9, 42, 34, 32, 1, 2)
        const lit = !((i === 1 && side < 0) || i === 2)
        light.box([red, amber, 0xfff0d7, amber][i], a, -434, -1, 34, 22, 11, 0, lit ? 1.3 : 0.08)
        light.box(0xffdcc0, a, -427, 5, 31, 2, 1, 0, lit ? 1.45 : 0.13)
      }
    }
    // Green pilot jewel between the HSI and the scope hood.
    m.disc(black, 161, -218, 4, 12, 16)
    m.disc(alloy, 161, -218, 13, 9, 4)
    m.disc(rubber, 161, -218, 16, 8, 4)
    light.disc(0x008b53, 161, -218, 19, 7, 4)
    light.disc(0x16df85, 161, -218, 22, 5.5, 3)
    light.disc(0xb8ffee, 159, -216, 24, 1.8, 1)
    m.plate(black, 0, -291, -9, 303, 209, 66, 22, 6)
    m.plate(slate, 0, -291, 2, 289, 196, 29, 18, 4)
    m.plate(black, 0, -277, 9, 270, 166, 23, 14, 4)
    displays.push(screen(panel, 0, -277, 10, 248, 142, scope))
    for (const side of [-1, 1]) {
      for (const y of [-207, -377]) screw(m, side * 131, y, 3)
      m.disc(black, side * 107, -381, 9, 14, 24)
      m.disc(rubber, side * 107, -381, 22, 11, 6)
    }
    displays.push(
      screen(
        stick,
        0,
        -16,
        8,
        123,
        88,
        (c) => {
          for (const [t, x, y, angle] of [
            ['FIRE', 36, 56, 0.54],
            ['TURBO', 76, 52, 1.0],
            ['IM', 100, 36, 1.92],
          ] as const) {
            c.save()
            c.translate(x, y)
            c.rotate(angle)
            label(c, t, 0, 3, 11)
            c.restore()
          }
        },
        false
      )
    )
    panel.add(m.mesh(), light.mesh(true))
  }
  private cached?: ReturnType<Cockpit['bake']>
  private chasing = false
  private hud = document
    .querySelector<HTMLCanvasElement>('#hud')!
    .getContext('2d', { willReadFrequently: true })!

  // The cockpit is camera-relative. Changes in FOV cancel the scale in update(),
  // so a projected instrument's bounds remain valid until the viewport changes.
  private bake(renderer: T.WebGLRenderer, scene: T.Scene) {
    const {
      camera,
      root,
      handles: { stick, throttle },
      hud: {
        canvas: { width: w, height: h },
      },
    } = this
    const layers = new Map<T.Object3D, number>()
    const include = (obj: T.Object3D) => {
      layers.set(obj, obj.layers.mask)
      obj.layers.enable(9)
    }
    scene.traverse((obj) => {
      if (obj instanceof T.Light) include(obj)
    })
    root.traverse(include)
    const savedMask = camera.layers.mask
    const alpha = renderer.getClearAlpha(),
      color = renderer.getClearColor(new T.Color())
    const target = renderer.getRenderTarget()
    const cache = new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace })
    const base = document.createElement('canvas')
    base.width = w
    base.height = h
    const ctx = base.getContext('2d', { willReadFrequently: true })!
    const pixels = new Uint8Array(w * h * 4)
    const objects = [stick, throttle]
    const saved = objects.map((obj) => ({ position: obj.position.clone(), rotation: obj.rotation.clone() }))
    const faces = this.panel.children.filter((obj) => obj.userData.display)
    const project = (obj: T.Object3D, x = 0, y = 0) => {
      const p = new T.Vector3(x, y, 0).applyMatrix4(obj.matrixWorld).project(camera)
      return { x: ((p.x + 1) * w) / 2, y: ((1 - p.y) * h) / 2 }
    }
    const unit = (this.panel.scale.x * h) / 900
    // Pack the controls into unused space inside the windscreen on this same
    // pass. Crop the sprites before drawing the shell, avoiding extra readbacks.
    try {
      camera.layers.set(9)
      root.visible = true
      for (const face of faces) face.visible = false
      objects.forEach((obj, i) => {
        obj.position.set(i ? 122 : -122, 172 - this.panel.position.y / this.panel.scale.y, obj.position.z)
        obj.rotation.set(0, 0, 0)
      })
      renderer.setRenderTarget(cache)
      renderer.setClearColor(0, 0)
      renderer.clear()
      renderer.render(scene, camera)
      renderer.readRenderTargetPixels(cache, 0, 0, w, h, pixels)
      const image = ctx.createImageData(w, h)
      const stride = w * 4
      for (let j = 0; j < h; j++)
        image.data.set(pixels.subarray(j * stride, (j + 1) * stride), (h - 1 - j) * stride)
      ctx.putImageData(image, 0, 0)
    } finally {
      renderer.setRenderTarget(target)
      renderer.setClearColor(color, alpha)
      cache.dispose()
      for (const [obj, mask] of layers) obj.layers.mask = mask
      camera.layers.mask = savedMask
      for (const face of faces) face.visible = true
      root.visible = false
      objects.forEach((obj, i) => {
        obj.position.copy(saved[i].position)
        obj.rotation.copy(saved[i].rotation)
      })
    }
    // Matrices still correspond to the just-rendered pass.
    const handles = objects.map((obj) => {
      const p = project(obj)
      const sprite = document.createElement('canvas')
      const hw = Math.ceil(unit * 102),
        ht = Math.ceil(unit * 77)
      sprite.width = hw * 2
      sprite.height = ht + Math.ceil(unit * 151)
      const left = Math.round(p.x) - hw,
        top = Math.round(p.y) - ht
      sprite.getContext('2d', { willReadFrequently: true })!.drawImage(base, -left, -top)
      ctx.clearRect(left, top, sprite.width, sprite.height)
      return { sprite, obj, hw, ht }
    })
    const instruments = faces.map((obj) => {
      const display = obj.userData.display as HTMLCanvasElement
      const x = display.width / 4,
        y = display.height / 4
      const p = project(obj, -x, y),
        q = project(obj, x, -y)
      return { display, x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y }
    })
    const warm = document.createElement('canvas')
    warm.width = w
    warm.height = h
    const tint = warm.getContext('2d', { willReadFrequently: true })!
    tint.drawImage(base, 0, 0)
    tint.globalCompositeOperation = 'source-atop'
    tint.fillStyle = 'rgba(191,114,42,.085)'
    tint.fillRect(0, 0, w, h)
    return { base, warm, handles, instruments, project }
  }

  overlay(renderer: T.WebGLRenderer, scene: T.Scene, lowDetail: boolean, film: boolean) {
    const c = this.hud
    this.root.visible = !this.chasing && !lowDetail
    if (!lowDetail || this.chasing) return
    if (this.cached?.base.width !== c.canvas.width || this.cached.base.height !== c.canvas.height)
      this.cached = this.bake(renderer, scene)
    const { base, warm, handles, instruments, project } = this.cached
    c.save()
    c.resetTransform()
    c.drawImage(film ? warm : base, 0, 0)
    for (const { display, x, y, w, h } of instruments) c.drawImage(display, x, y, w, h)
    this.root.updateMatrixWorld(true)
    for (const { sprite, obj, hw, ht } of handles) {
      const p = project(obj)
      c.save()
      c.translate(p.x, p.y)
      c.rotate(-obj.rotation.z)
      c.scale(1, Math.cos(obj.rotation.x))
      c.drawImage(sprite, -hw, -ht)
      c.restore()
    }
    c.restore()
  }

  update(s: State, chase: boolean, input: Controls, lowDetail = false) {
    this.chasing = chase
    this.root.visible = !chase && !lowDetail
    const dt = s.time - this.last
    this.last = s.time
    if (chase) return
    const k = Math.tan(T.MathUtils.degToRad(this.camera.fov / 2)) / 450
    this.root.scale.set(k, k, 1 / 1100)
    this.frame.scale.x = this.camera.aspect / 1.6
    const size = Math.min(1, this.camera.aspect / 1.45)
    this.panel.scale.set(size, size, 1)
    this.panel.position.y = (size - 1) * 450
    const { stick, throttle } = this.handles
    const smooth = (a: number, b: number) => T.MathUtils.damp(a, b, 13, dt)
    stick.position.set(
      smooth(stick.position.x, -27 * input.roll - 19 * input.yaw),
      -374 + smooth(stick.position.y + 374, -7 * input.pitch),
      65
    )
    stick.rotation.z = smooth(stick.rotation.z, input.roll * 0.17 + input.yaw * 0.12)
    stick.rotation.x = smooth(stick.rotation.x, input.pitch * 0.18)
    throttle.position.set(-611, -360 + s.throttle * 71, 56)
    if (s.time >= this.nextRefresh) {
      this.nextRefresh = s.time + 1 / 24
      this.displays.forEach((render) => render(s))
    }
  }
}
