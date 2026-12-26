import * as T from 'three'
import { Yard, rng, halo, metal, glow, amber } from '../models'

type Planet = 'caprica' | 'kobol' | 'carillon'
type Block = { x: number; z: number; w: number; h: number; d: number }
const { sin, cos, PI, hypot, max, min } = Math
const tau = 2 * PI
const color = (n: number, l = 1) => new T.Color(n).multiplyScalar(l)

function paper(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c.getContext('2d')!
}

// A tileable, multi-scale noise field feeds sky, terrain and plume textures.
function turbulence(rand: () => number, n = 512) {
  const sum = new Float32Array(n * n)
  for (let k = 4; k <= n; k *= 2) {
    const grid = Float32Array.from({ length: k * k }, () => rand() - 0.5)
    const intensity = 0.65 * (4 / k) ** 0.54
    for (let y = 0; y < n; y++) {
      const i = Math.floor((y * k) / n),
        dy = (y * k) / n - i,
        a = i * k,
        b = ((i + 1) % k) * k
      for (let x = 0; x < n; x++) {
        const j = Math.floor((x * k) / n),
          dx = (x * k) / n - j,
          l = (j + 1) % k
        sum[x + y * n] +=
          intensity *
          ((grid[a + j] * (1 - dx) + grid[a + l] * dx) * (1 - dy) +
            (grid[b + j] * (1 - dx) + grid[b + l] * dx) * dy)
      }
    }
  }
  return sum
}
function sky(scene: T.Scene, p: Planet, field: Float32Array) {
  const texture = new T.DataTexture(
    Uint8Array.from(field, (v) => 255 * T.MathUtils.clamp(v + 0.5, 0, 1)),
    512,
    512,
    T.RedFormat,
  )
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.needsUpdate = true
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { cloud: { value: texture }, t: { value: 0 } },
    vertexShader: `varying vec3 ray;
    void main(){ray=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);gl_Position=clip.xyww;}`,
    fragmentShader: `
    varying vec3 ray;
    uniform sampler2D cloud;
    uniform float t;
    void main(){
      vec3 d=normalize(ray);
      float h=max(.001,d.y);
      vec2 uv=d.xz/(h+.09)*.21 + vec2(.003*t,0.);
      float fog=1.-smoothstep(.00,.32,h);
      float n=texture2D(cloud,uv).r*.73+texture2D(cloud,uv*2.6).r*.21+texture2D(cloud,uv*8.).r*.06;
      float sun=distance(d,normalize(vec3(-.48,.39,-1.)));
      ${
        p === 'caprica'
          ? `
      vec3 c=mix(vec3(1.,.51,.23),vec3(.21,.09,.23),smoothstep(.0,.70,h));
      c=mix(c,mix(vec3(1.,.24,.05),vec3(.20,.11,.18),smoothstep(.43,.70,n)),smoothstep(.36,.53,n));
      c+=vec3(1.,.57,.24)*(.14/(.07+sun)*(.7-n*.55)+(1.-smoothstep(.07,.074,sun))*.85);
      c=mix(c,vec3(1.,.62,.33),fog*.68);`
          : p === 'kobol'
            ? `
      vec3 c=mix(vec3(1.,.80,.52),vec3(.09,.38,.59),smoothstep(.04,.7,h));
      c=mix(c,vec3(.99,.87,.69),smoothstep(.50,.73,n)*.65);
      c+=vec3(1.,.85,.58)*(.07/(.08+sun)+(1.-smoothstep(.04,.046,sun)));
      c=mix(c,vec3(1.,.82,.57),fog*.57);`
            : `
      vec3 c=mix(vec3(.94,.36,.30),vec3(.045,.02,.17),smoothstep(.0,.54,h));
      c+=vec3(.49,.16,.56)*smoothstep(.45,.74,n);
      vec2 stars=floor(d.xy*320.);
      float light=fract(sin(dot(stars,vec2(12.9898,78.233)))*43758.54);
      if(light>.995)c+=vec3(.7,.8,1.)*(light-.995)*165.;
      vec3 delta=(d-normalize(vec3(.42,.4,-1.)))/.154;
      float r=length(delta);
      c+=vec3(.20,.12,.35)*exp(-abs(r-1.)*5.);
      if (r<1.) {
        float rim=1.-sqrt(1.-r*r);
        c=mix(vec3(.18,.12,.34),vec3(.82,.64,1.),rim*rim-delta.x*.35+delta.y*.29);
        c+=vec3(.11,.085,.18)*texture2D(cloud,delta.xy*vec2(.6,1.5)).r;
      }
      c=mix(c,vec3(.94,.37,.42),fog*.62);`
      }
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const skydome = new T.Mesh(new T.SphereGeometry(1, 32, 16), material)
  skydome.frustumCulled = false
  skydome.renderOrder = -10
  scene.add(skydome)
  return material.uniforms.t
}

function weathered(field: Float32Array, rand: () => number, surface: Planet | 'cliff' | 'wall') {
  const tile = surface === 'caprica'
  const c = paper(512),
    bitmap = c.createImageData(512, 512)
  for (let i = 0; i < field.length; i++) {
    const x = i % 512,
      y = i >> 9
    let v = 188 + field[i] * 150 + rand() * 43 + field[((x * 8) % 512) + 512 * ((y * 8) % 512)] * 44
    if (surface === 'cliff') {
      const bias = field[i] + sin((x * tau) / 512) * 0.19
      v += sin(((y * tau) / 512) * 8 + bias * 11) * 21 + sin(((y * tau) / 512) * 29 + bias * 24) * 9
    }
    if (surface === 'carillon') {
      const vein = Math.abs(field[i] + 0.04 * cos((x * tau) / 128))
      v += 30 * sin((x * tau) / 512 + field[i] * 6) - 70 * Math.exp(-vein * 110)
    }
    if (surface === 'kobol') {
      const ripple = sin(((x * 3 + y * 24) * tau) / 512 + field[i] * 7 + sin((tau * x) / 256))
      v = 205 + field[i] * 88 + rand() * 31 + ripple * (8 + field[i] * 17)
    }
    if (tile) {
      if (((x >> 7) + (y >> 7)) % 2) v *= 0.56
      if (x % 128 < 3 || y % 128 < 3) v *= 0.42
      if (x % 128 === 3 || y % 128 === 3) v += 55
    }
    const j = i * 4
    bitmap.data[j] = bitmap.data[j + 1] = bitmap.data[j + 2] = v
    bitmap.data[j + 3] = 255
  }
  c.putImageData(bitmap, 0, 0)
  for (let k = 0; k < 95; k++) {
    c.fillStyle = tile ? '#22181266' : '#23141627'
    let x = rand() * 512,
      y = rand() * 512
    for (let i = 0; i < 25; i++) {
      if (!tile) c.fillRect(rand() * 512, rand() * 512, 1.7, 1.7)
      else c.fillRect(x, y, 1.9, 3)
      x += rand() * 4 - 2
      y += rand() * 3
    }
  }
  const tex = new T.CanvasTexture(c.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
function plume(field: Float32Array) {
  const c = paper(128),
    bitmap = c.createImageData(128, 128)
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const j = (y * 128 + x) * 4
      const noise = field[x * 4 + y * 2048],
        radius = hypot(x - 64, y - 64) / 64
      bitmap.data[j] = bitmap.data[j + 1] = bitmap.data[j + 2] = 255
      bitmap.data[j + 3] = min(1 - radius, 0.84 - radius + noise * 1.1) * 370
    }
  c.putImageData(bitmap, 0, 0)
  return new T.CanvasTexture(c.canvas)
}

export function makeArena(scene: T.Scene, planet: Planet) {
  const cap = planet === 'caprica',
    desert = planet === 'kobol',
    mine = planet === 'carillon'
  const rand = rng(2348),
    field = turbulence(rand),
    clock = sky(scene, planet, field)
  const fog = cap ? 0xff8755 : desert ? 0xffd193 : 0xc260a5
  scene.fog = new T.FogExp2(fog, cap ? 0.013 : desert ? 0.015 : 0.0115)
  const sun = new T.DirectionalLight(mine ? 0xbcc9ff : cap ? 0xffbd84 : 0xffe2b4, mine ? 2.3 : cap ? 3.15 : 3.65)
  sun.position.set(-29, desert ? 33 : 23, -24)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 0.5, far: 125 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.00027
  sun.shadow.normalBias = 0.035
  const bounce = new T.HemisphereLight(
    mine ? 0xcdbaff : 0xfff0eb,
    mine ? 0xd07492 : 0xe7b490,
    mine ? 1.25 : desert ? 1.68 : 1.17,
  )
  const edge = new T.DirectionalLight(mine ? 0xff6b3f : 0xaccfff, mine ? 1.65 : 1.1)
  edge.position.set(18, 12, 11)
  scene.add(sun, bounce, edge)

  const cover: Block[] = []
  const rock = weathered(field, rand, mine ? 'cliff' : 'wall')
  const stone = new T.MeshLambertMaterial({ map: rock, vertexColors: true })
  const terrainMap = weathered(field, rand, planet)
  const land = new T.MeshPhongMaterial({
    map: terrainMap,
    vertexColors: true,
    specular: cap ? 0x908590 : 0x151017,
    shininess: cap ? 28 : 6,
    bumpMap: terrainMap,
    bumpScale: cap ? 0.065 : 0.12,
  })
  const yard = new Yard(5),
    box = yard.box.bind(yard)
  const cylinders = (
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    h: number,
    n: number,
    c: number,
    mat: T.Material = stone,
    angle = PI / n,
  ) => {
    const geo = new T.CylinderGeometry(t, r, h, n).rotateY(angle).translate(x, y, z).toNonIndexed()
    // Each face needs one UV projection plane, including the corner vertices.
    geo.computeVertexNormals()
    yard.add(geo, c, mat)
  }
  function girder(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    s: number,
    c: number,
    mat: T.Material = metal,
  ) {
    yard.add(
      new T.BoxGeometry(hypot(w, h), s, s).rotateZ(Math.atan2(h, w)).translate(x + w / 2, y + h / 2, z),
      c,
      mat,
    )
  }
  const height = (x: number, z: number) => {
    const slope = T.MathUtils.smoothstep(max(Math.abs(x) * 1.24, -z, z * 0.97), 7, 20)
    if (cap) return slope * 1.4
    if (desert) return slope * 2.4 + 0.065 * cos(x * 0.64 + z * 0.34)
    return slope * 2.1 + 0.18 * sin(x * 0.52 + z * 0.4) + 0.27 * cos(z * 0.37)
  }
  const floor = new T.PlaneGeometry(74, 74, 84, 84).rotateX(-PI / 2)
  const points = floor.attributes.position
  // Use a fine grid in the playable area with coarser outer skirts.
  const widen = (v: number) => v + Math.sign(v) * max(0, Math.abs(v) - 25) ** 2 * 0.21
  for (let i = 0; i < points.count; i++) points.setXYZ(i, widen(points.getX(i)), 0, widen(points.getZ(i)))
  const tint: number[] = []
  const block = (x: number, z: number, w: number, h: number, d: number) => {
    cover.push({ x, z, w, h, d })
    return height(x, z)
  }
  const lights: { x: number; z: number; c: T.Color }[] = []
  function shine(x: number, y: number, z: number, c: T.Color, w: number, h = w) {
    const s = halo(c, w, h)
    s.position.set(x, y, z)
    scene.add(s)
    return s
  }
  const smoke = plume(field)
  const animated: ((t: number) => void)[] = []
  function inferno(x: number, y: number, z: number, s: number) {
    lights.push({ x, z, c: color(0xff5010, 0.74) })
    const flame = shine(x, y + s, z, color(0xff3f06, 0.61), s * 5.4, s * 5.4)
    animated.push((t) => (flame.material.opacity = 0.77 + 0.16 * sin(t * 17 + x) + 0.07 * sin(t * 33)))
    for (let i = 0; i < 11; i++) {
      const fire = i < 5
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: smoke,
          color: fire ? (i % 2 ? 0xffb02a : 0xff4408) : i % 3 === 1 ? 0x634745 : i % 2 ? 0x271922 : 0x3c3442,
          depthWrite: false,
          blending: fire ? T.AdditiveBlending : T.NormalBlending,
        }),
      )
      scene.add(sprite)
      animated.push((t) => {
        const f = (t * (fire ? 1.14 : 0.096) + i / (fire ? 5 : 6) + Math.abs(x) * 0.482) % 1
        const size = s * (fire ? 1.52 - 0.87 * f : 3.8 + 5 * f)
        sprite.scale.set(size, size * (fire ? 2.45 : 1.17), 1)
        sprite.material.opacity = fire ? 0.88 * (1 - f * f) : 0.96 * (1 - f * f)
        sprite.material.rotation = fire ? 0.34 * sin(i + t * 4) : sin(i + t * 0.52)
        sprite.position.set(
          x + s * (sin(i * 5.2) * 0.68 + (fire ? 0.14 * sin(t * 6 + i) : f * (3 + sin(x) * 3))),
          y + s * (fire ? f * 2.6 : 1.5 + f * 13),
          z + cos(i) * s * 0.5,
        )
      })
    }
  }

  const ivory = 0xfff6dc,
    steel = 0x47516b,
    gold = 0xefab50,
    ebony = 0x211f2b
  const sandstone = 0xffca80,
    clay = 0xc88957,
    copper = 0xa66b3e
  let shuttle: T.Group | undefined
  if (cap) {
    // Receding, illuminated terraces with a radio spire on the crown.
    for (let i = 0; i < 47; i++) {
      const a = i * 2.4,
        r = 42 + rand() * 38,
        x = r * cos(a),
        z = r * sin(a)
      const floors = z < -18 && Math.abs(x) < 18 ? 3 : 3 + Math.floor(rand() * 8),
        w = 3 + rand() * 5
      for (let f = 0; f < floors; f++) {
        const radius = w * (1 - (0.44 * f) / floors) * (i % 3 === 2 && f > floors - 3 ? 0.73 : 1)
        cylinders(x, f * 3.2, z, radius, radius * 0.93, 3.3, 8, steel, metal)
        for (let j = 0; j < 7; j++) {
          const a = (i + j) * 0.7854
          if (sin(i + j * 23 + f * 5.78) < -0.3) continue
          box(
            x + sin(a) * radius * 0.924,
            f * 3.2 - 0.4,
            z + cos(a) * radius * 0.924,
            radius * 0.37,
            0.14,
            0.28,
            i % 3 === 1 ? 0xade6ef : 0xffca94,
            glow,
            a,
          )
        }
        cylinders(x, f * 3.2 + 1.35, z, radius * 1.04, radius * 1.04, 0.4, 8, ivory)
        cylinders(x, f * 3.2 + 0.95, z, radius, radius, 0.16, 8, rand() < 0.45 ? 0xffa044 : 0xb6f3ff, glow)
      }
      cylinders(x, floors * 3.2, z, 0.35, 0.13, 9, 6, steel)
      box(x, floors * 3.2 + 4.5, z, 0.27, 0.33, 0.27, 0xff3310, glow)
      if (i % 10 === 1) inferno(x, floors * 3.2 - 2, z, 2.65)
    }
    // The broken triumphal arch to port and the surviving gate to starboard.
    for (const [x, z, h] of [
      [-12, -2, 10],
      [13, -7, 12],
      [0, -28, 11],
      [-11, 28, 9],
      [12, 28, 9],
      [-25, 12, 10],
      [25, 8, 10],
    ]) {
      for (const side of [-1, 1]) {
        const u = x + side * 4,
          broken = x === -12 && side > 0
        const top = broken ? 3 : h
        const y = block(u, z, 2.45, top, 2.4)
        box(u, y + top * 0.5 - 1, z, 2, top + 2, 2.2, ivory, stone)
        for (const dy of [0, 0.55, top - 1]) {
          box(u, y + dy, z, 2.46, 0.39, 2.45, ivory, stone)
          box(u, y + dy + 0.28, z, 2.37, 0.13, 2.36, gold)
        }
        for (const dx of [-0.73, 0.73]) box(u + dx, y + top * 0.5, z + 1.12, 0.13, top, 0.11, gold)
        if (!broken) {
          girder(u, y + top - 3, z, -side * 2.5, 3, 1.2, ivory, stone)
          girder(u, y + top - 3, z + 1.1, -side * 2.5, 3, 0.18, gold)
          box(u, y + top * 0.61, z + 1.16, 1.03, 4.2, 0.085, 0x982a21, stone)
          for (let j = 0; j < 4; j++)
            girder(u - 0.45, y + top * 0.61 + j * 0.25, z + 1.23, 0.9, 0.25, 0.08, 0xffd681, glow)
        }
      }
      const y = height(x, z) + h
      if (x === 13 || x === 12) {
        for (const side of [-1, 1]) {
          const u = x + side * 5.5
          const length = side < 0 ? 4.4 : 4.95
          const fall = side < 0 ? -1.52 : -0.23
          girder(u, y, z, -side * length, fall, 1.84, ivory, stone)
          for (const dz of [-1, 1]) {
            girder(u, y + 0.78, z + dz, -side * length, fall, 0.24, gold)
            for (let i = 0; i < 7; i++) {
              const a = (i * 32.673) % 1
              const end = u - side * (length - 0.15)
              girder(
                end,
                y + fall + a * 1.6 - 0.94,
                z + dz * 0.56,
                -side * (0.4 + a * 0.9),
                -0.2 - 0.74 * a,
                0.08,
                ebony,
              )
              yard.add(
                new T.BoxGeometry(0.93, 0.71, 0.56)
                  .rotateZ(i)
                  .translate(end + side * a * 0.65, y + fall + a * 1.45 - 0.81, z + dz * 0.84),
                color(ivory, 0.22 + 0.48 * a),
                stone,
              )
            }
          }
        }
      } else if (x !== -12) {
        box(x, y, z, 11, 1.55, 2.8, ivory, stone)
        box(x, y + 0.85, z, 11.6, 0.35, 3, gold)
        box(x, y - 0.63, z + 1.45, 10, 0.12, 0.2, amber, glow)
        for (const s of [-1, 1])
          for (let i = 0; i < 4; i++)
            girder(x, y - 0.45 + i * 0.25, z + 1.48, s * (1.5 + i * 0.4), 0.55, 0.14, gold)
      } else {
        girder(-16, y, z, 4, -1, 1.74, ivory, stone)
        for (let i = 0; i < 6; i++) girder(-13, y - 0.4 - i * 0.18, z + rand(), 2 + rand(), -rand(), 0.12, steel)
        inferno(-8, 4, z, 1)
      }
    }
    for (const [x, z] of [
      [-5, -12],
      [6, -16],
      [-17, 7],
      [19, 3],
    ]) {
      if (x === 6) {
        const y = block(x, z, 2, 5, 2)
        cylinders(x, y + 2.3, z, 1.44, 1.08, 4.85, 4, ivory)
        for (let j = 0; j < 8; j++)
          girder(x + cos(j) * 0.37, y + 4.5, z + sin(j) * 0.53, 0.66, 1 + sin(j * 23) * 0.68, 0.09, steel)
        girder(x, y + 4.95, z, 5.65, -4.3, 1.49, ivory, stone)
        girder(x + 5.65, y + 0.65, z, 1.2, -0.36, 0.94, gold)
        block(x + 2.8, z, 5.34, 2.36, 1.4)
        continue
      }
      block(x, z, 2, 10, 2)
      cylinders(x, 5, z, 1.44, 0.7, 12, 4, ivory)
      cylinders(x, 11.75, z, 0.74, 0, 1.5, 4, gold)
      for (let i = 0; i < 5; i++) box(x, 8 + i * 0.45, z + 0.62, 0.64, 0.19, 0.13, amber, glow)
    }
    // Overturned tracked landram, tread blocks and exposed running gear.
    const x = -6.1,
      z = 4,
      y = block(x, z, 4.2, 2.01, 2.25)
    const before = new Map([...yard.groups].map(([m, gs]) => [m, gs.length]))
    box(x, y + 0.77, z, 4, 1.53, 2.13, 0x857771, stone)
    box(x, y + 0.45, z + 1.1, 3.9, 0.45, 0.17, ebony)
    box(x, y + 1.08, z + 1.1, 3.9, 0.31, 0.12, 0x782f23)
    for (let i = 0; i < 7; i++) box(x - 0.23, y + 0.76 + i * 0.09, z + 1.16, 0.7, 0.055, 0.08, steel)
    for (const dx of [-1.71, 1.71]) {
      for (const dy of [0.9, 1.16])
        box(x + dx, y + dy, z + 1.17, 0.25, 0.13, 0.14, dx < 0 ? amber : ebony, dx < 0 ? glow : metal)
      box(x + dx * 0.86, y + 0.48, z + 1.21, 0.085, 0.56, 0.12, steel)
      box(x + dx * 0.61, y + 0.48, z + 1.21, 0.08, 0.56, 0.12, steel)
    }
    girder(x - 1.72, y + 1.44, z + 1.14, 1.74, -0.17, 0.11, ebony)
    box(x + 2.05, y + 0.68, z, 0.21, 1.28, 2, steel)
    for (let i = 0; i < 9; i++) box(x + 2.18, y + 0.69, z - 0.84 + i * 0.21, 0.13, 0.89, 0.08, ebony)
    for (const s of [-0.76, 0.76]) {
      box(x, y + 1.68, z + s, 4, 0.64, 0.44, ebony)
      for (let i = 0; i < 7; i++) {
        const mid = x - 1.68 + i * 0.56
        yard.tube(mid, y + 1.69, z + s + 0.24, 0.26, 0.08, steel)
        yard.tube(mid, y + 1.69, z + s + 0.28, 0.18, 0.092, ebony)
        yard.tube(mid, y + 1.69, z + s + 0.33, 0.095, 0.11, ivory)
      }
      for (let i = 0; i < 24; i++) box(x - 1.94 + i * 0.17, y + 2, z + s, 0.12, 0.07, 0.5, steel)
    }
    const chip = rng(831)
    // Crushed nose plating, thrown track and twisted antennae.
    for (let j = 0; j < 9; j++) {
      girder(x + 1.48, y + 1.56, z + 1.15 - j * 0.25, 1.3, -0.96, 0.22, j % 3 === 0 ? 0x583a34 : 0x63534c, stone)
    }
    for (let j = 0; j < 3; j++)
      girder(x - 1.2 + j * 0.1, y + 0.18, z + 1.27, -1.1 + j * 0.27, 1.5 + j * 0.36, 0.06, steel)
    for (let j = 0; j < 48; j++) {
      const u = x + chip() * 3.72 - 1.88
      const v = y + 0.19 + chip() * 1.24
      girder(
        u,
        v,
        z + 1.25,
        0.024 + chip() * 0.21,
        -0.02 - chip() * 0.066,
        0.02 + chip() * 0.082,
        chip() < 0.8 ? ebony : steel,
      )
    }
    for (let j = 0; j < 13; j++) {
      box(x - 0.52 - j * 0.13, y + 2.03 - j * j * 0.011, z + 1.27, 0.23, 0.12, 0.55, ebony, metal, j * 0.05)
    }
    const tilt = new T.Matrix4()
      .makeTranslation(-x, -y, -z)
      .premultiply(new T.Matrix4().makeRotationZ(0.147))
      .premultiply(new T.Matrix4().makeRotationY(0.23))
      .premultiply(new T.Matrix4().makeTranslation(x, y - 0.19, z))
    for (const [m, gs] of yard.groups) for (const g of gs.slice(before.get(m) ?? 0)) g.applyMatrix4(tilt)
    for (const [u, v] of [
      [x, z],
      [6, 2.4],
      [-8, -2],
      [8, -15],
    ]) {
      for (let j = 0; j < 96; j++) {
        const a = chip() * tau,
          r = chip() * 2.12 + 1.24
        const xx = u + r * cos(a),
          zz = v + r * sin(a) * 0.79
        yard.add(
          new T.BoxGeometry(0.1 + chip() * 0.56, 0.18, 0.22 + chip() * 0.45)
            .rotateZ(chip() * 2)
            .rotateY(chip() * tau)
            .translate(xx, height(xx, zz) + 0.09, zz),
          color(chip() < 0.8 ? 0x31292a : ivory, chip() * 0.67 + 0.13),
          stone,
        )
      }
    }
    inferno(x - 0.8, y + 1.16, z, 1.05)
    inferno(6, 0.35, 3, 1.23)
    inferno(4, 1, -19, 2.12)
    inferno(-19, 2, -15, 2.7)
    const ship = new Yard(4)
    ship.loft(
      [
        [-5, 3, 2],
        [-3, 5, 3],
        [3, 5, 3],
        [5, 3.4, 2, -0.42],
      ],
      ivory,
    )
    ship.box(0, 0.4, 4.1, 3.7, 0.64, 0.38, ebony)
    for (const s of [-1, 1]) {
      ship.box(2.34 * s, 0, 0, 0.45, 0.45, 6.75, 0xcd4824)
      ship.tube(3.4 * s, 0, -1, 1.08, 7, steel)
      ship.tube(3.4 * s, -0.9, -1, 0.53, 3, amber, glow)
      ship.box(1.8 * s, -1.45, -1, 0.4, 1.1, 3, steel)
    }
    shuttle = ship.finish()
    shuttle.position.set(-14, 3.4, -26)
    shuttle.rotation.y = 0.63
    scene.add(shuttle)
  }
  if (desert) {
    // Mirrored solar seal, wing reliefs and nested pylons frame the tomb.
    for (const [x, z, size] of [
      [-29, -55, 34],
      [29, -51, 29],
      [-45, 2, 25],
      [22, 45, 28],
      [52, 12, 23],
    ]) {
      cylinders(x, size * 0.5 - 2, z, size * 1.15, 0, size, 4, clay)
      cylinders(x, size * 0.94 - 2, z, size * 0.14, 0, size * 0.12, 4, gold, metal)
    }
    const relief = (x: number, y: number, z: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const row = y + i * 0.59
        const sign = i % 2 ? 1 : -1
        const ink = 0x673824
        const mark = (a: number, b: number, w: number, h: number) =>
          girder(x + sign * a, row + b, z, sign * w, h, 0.061, ink, stone)
        const symbol = Math.floor(Math.abs(sin(x * 2.58 + z * 1.73 + i * 1.712 + sin(i * 3.71 + x) * 3)) * 7)
        if (symbol === 0) {
          mark(-0.21, 0.21, 0.21, 0.23)
          mark(0, 0.44, 0.21, -0.23)
          mark(-0.21, 0.21, 0.42, 0)
          mark(0, 0.21, 0, -0.17)
        } else if (symbol === 1) {
          mark(0.16, 0.46, 0, -0.39)
          mark(-0.17, 0.27, 0.33, -0.14)
          mark(-0.17, 0.27, 0, 0.16)
        } else if (symbol === 2) {
          for (let j = 0; j < 3; j++) mark(-0.21, j * 0.16 + 0.1, 0.33, 0.11)
        } else if (symbol === 3) {
          mark(-0.2, 0.12, 0.39, 0)
          mark(0, 0.12, 0, 0.26)
          mark(-0.12, 0.46, 0.24, 0)
        } else if (symbol === 4) {
          mark(-0.2, 0.1, 0.37, 0.39)
          mark(0.17, 0.49, 0, -0.4)
          mark(-0.17, 0.46, 0.17, 0)
        } else if (symbol === 5) {
          mark(-0.24, 0.4, 0.48, 0)
          mark(-0.12, 0.4, 0, -0.28)
          mark(0.12, 0.4, 0, -0.28)
        } else {
          mark(-0.24, 0.27, 0.22, 0.14)
          mark(-0.02, 0.41, 0.28, -0.14)
          mark(-0.24, 0.27, 0.22, -0.14)
          mark(-0.02, 0.13, 0.28, 0.14)
        }
      }
    }
    for (let i = 0; i < 9; i++) box(0, 2.36 + i * 0.26, -25 - i * 0.64, 12, 0.34, 1.25, sandstone, stone)
    // Recessed lintels recede into a blue-lit burial passage.
    box(0, 8, -43, 12, 11, 4, 0x110e1e, stone)
    box(0, 4.39, -36, 10, 0.34, 12, copper, stone)
    box(0, 11.4, -35, 10, 0.56, 11, 0x3b2231, stone)
    for (let i = 0; i < 5; i++) {
      const z = -28.6 - i * 2.45,
        half = 3.11 - i * 0.41
      const lintel = 10.62 - i * 0.58
      box(0, lintel, z, half * 2 + 0.43, 0.49, 0.84, i % 2 ? copper : 0x492a29, stone)
      for (const s of [-1, 1]) {
        box(s * half, 6.3, z, 0.54, lintel - 2, 0.94, 0x4d2f29, stone)
        box(s * half, lintel - 0.47, z, 0.84, 0.54, 1.21, gold)
        box(s * half, lintel - 0.84, z + 0.51, 0.31, 0.08, 0.24, 0x49baf6, glow)
      }
    }
    shine(0, 6, -35, color(0x1778eb, 0.8), 6.5, 8)
    box(0, 6, -39, 0.12, 3, 0.31, 0x9af3ff, glow)
    for (const s of [-1, 1]) {
      const x = s * 10
      for (let i = 0; i < 18; i++) {
        box(x, i + 0.5, -32, 12 - 0.13 * i, 0.98, 9 - 0.13 * i, i % 4 ? clay : sandstone, stone)
      }
      for (let i = 0; i < 4; i++) box(x, 18 + i * 0.34, -32, 10 + i * 0.6, 0.32, 6.94 + i * 0.64, sandstone, stone)
      for (const dx of [-3, 0, 3]) {
        box(x + dx, 11, -27.85, 0.97, 13, 1.07, sandstone, stone)
        relief(x + dx, 5, -27.27, 20)
      }
      for (let i = 0; i < 3; i++) {
        box(s * (3.6 + i * 0.52), 7, -28.25, 0.48, 12, 2 + i * 0.35, i === 1 ? copper : sandstone, stone)
        box(0, 11.3 + i * 0.52, -28.25, 7.5 + i, 0.51, 2 + i * 0.35, i === 1 ? copper : sandstone, stone)
      }
      for (let i = 0; i < 6; i++) girder(0, 12 + i * 0.29, -26.03, s * (3 + i * 0.56), 1.1, 0.21, gold)
    }
    yard.tube(0, 13, -25.9, 1.37, 0.66, gold)
    yard.tube(0, 13, -25.5, 0.94, 0.35, 0x3ccef4, glow)
    shine(0, 13, -24.8, color(0x279fff), 15, 1)
    shine(0, 13, -24.8, color(0x45baff), 7)
    for (const [x, z, h] of [
      [-7, 2, 11],
      [8, -1, 13],
      [-7, -12, 15],
      [7, -13, 14],
      [-16, -8, 19],
      [17, -9, 19],
      [-15, 11, 12],
      [15, 12, 14],
      [-8, 21, 8],
      [10, 21, 12],
    ]) {
      const y = block(x, z, 3.06, h, 3.06)
      for (let i = 0; i < 4; i++)
        box(x, y + i * 0.39 - 0.16, z, 3 - i * 0.23, 0.44, 3 - i * 0.23, i === 2 ? copper : sandstone, stone)
      cylinders(x, y + h * 0.5, z, 1.38, 0.9, h, 4, sandstone)
      cylinders(x, y + h + 0.76, z, 0.93, 0, 1.52, 4, gold, metal)
      for (let i = 0; i < 3; i++) box(x, y + h - 0.2 - i * 0.24, z, 1.5, 0.13, 1.5, copper, stone)
      box(x, y + h * 0.5, z + 0.78, 0.82, h - 0.62, 0.44, clay, stone)
      relief(x, y + 1.6, z + 1.02, Math.floor((h - 2.5) / 0.59))
      for (const s of [-1, 1]) box(x + s * 0.42, y + h * 0.5, z + 1, 0.08, h - 0.52, 0.09, copper, stone)
    }
    for (let i = 0; i < 22; i++) {
      const a = (tau * i) / 22,
        x = 32 * sin(a),
        z = 32 * cos(a),
        h = 3 + rand() * 6
      cylinders(x, h * 0.5, z, 1.7, 1.42, h, 10, clay)
      cylinders(x, h, z, 1.52, 2.24, 1.42, 10, sandstone)
    }
  }
  if (mine) {
    // Striated mesa stacks with eroded, overhanging caps.
    for (let i = 0; i < 43; i++) {
      const angle = i * 2.4,
        r = 39 + rand() * 20,
        x = r * sin(angle),
        z = r * cos(angle)
      const h = (9 + rand() * 33) * (z < 0 && Math.abs(x) < 29 ? 0.37 : 1),
        b = 4 + rand() * 6
      for (let j = 0; j < 9; j++) {
        const radius = b * (j === 8 ? 0.91 : j === 7 ? 0.75 : 1.55 - j * 0.132)
        const stoneIndex = [
          0x563556, 0x5b406e, 0x583963, 0x6e4970, 0x674075, 0x6a456c, 0x553866, 0x975466, 0xa55257,
        ]
        cylinders(
          x + cos(i + j * 0.3),
          (h * (j + 0.42)) / 9,
          z,
          radius,
          radius * (0.77 + rand() * 0.29),
          h * 0.16,
          7,
          stoneIndex[j],
          stone,
          angle,
        )
      }
    }
    const glass = new T.MeshPhongMaterial({
      transparent: true,
      opacity: 0.83,
      vertexColors: true,
      shininess: 42,
      specular: 0x9988bb,
      emissive: 0x100914,
    })
    const core = new T.MeshBasicMaterial({ vertexColors: true })
    for (const [x, z, h, blue] of [
      [-5.4, 5, 3.6, 1],
      [6, 5, 2.5, 0],
      [14, 1, 6, 1],
      [-14, -8, 7, 0],
      [-10, 12, 4, 0],
      [12, 16, 3, 1],
      [4, -10, 2, 1],
      [19, -16, 6, 0],
      [-17, -17, 5, 1],
      [-9, 21, 3, 1],
      [20, 6, 4, 0],
    ]) {
      const y = block(x, z, 2.9, h * 0.73, 2.6)
      const rubble = rng(187 + Math.abs(x * 97 + z))
      for (let j = 0; j < 24; j++) {
        const a = j * 2.4,
          r = 0.77 + rubble() * 1.3
        const u = x + r * cos(a),
          v = z + r * sin(a)
        const s = 0.17 + rubble() ** 2 * 0.53
        yard.add(
          new T.IcosahedronGeometry(s).scale(1, 0.56, 1).rotateY(a).translate(u, height(u, v), v),
          j % 4 ? 0x4a354d : blue ? 0x1eb4cb : 0xe17015,
          stone,
        )
        if (j % 3 === 0)
          yard.add(
            new T.ConeGeometry(0.12, s * 1.55, 5).rotateZ(0.7 * sin(a)).translate(u, height(u, v) + s * 0.6, v),
            blue ? 0x65ffff : 0xffbc39,
            core,
          )
      }
      const aura = color(blue ? 0x12dcff : 0xff6321, 0.65)
      lights.push({ x, z, c: aura.clone().multiplyScalar(1.6) })
      for (let j = 0; j < 11; j++) {
        const a = j * 2.4,
          r = rand() * 0.92
        const length = h * (1 - 0.066 * j) * (0.9 + 0.12 * cos(x + j * 32)),
          b = length * (0.146 + 0.064 * cos(x * 1.5 + j * 2.61))
        const geo = new T.CylinderGeometry(b * 0.83, b, length, 5, 4, true).toNonIndexed()
        const tip = new T.ConeGeometry(b * 0.83, length * 0.31, 5).toNonIndexed().translate(0, length * 0.655, 0)
        const rotation = new T.Matrix4().makeRotationZ(r * 0.98).premultiply(new T.Matrix4().makeRotationY(a))
        const translate = new T.Vector3(x - r * cos(a), y - 0.27, z + r * sin(a))
        for (const g of [geo, tip]) {
          g.translate(0, length * 0.5, 0)
            .applyMatrix4(rotation)
            .translate(translate.x, translate.y, translate.z)
          const pos = g.attributes.position
          // Colour adjacent facets differently under a luminous inner core.
          if (g === geo) {
            const vein = new T.CylinderGeometry(0.014, b * 0.55, length, 5).translate(0, length * 0.48, 0)
            vein.applyMatrix4(rotation).translate(translate.x, translate.y, translate.z)
            yard.add(vein, blue ? 0xcfffff : 0xffdaa0, core)
          }
          yard.add(g, 0xffffff, glass)
          const ca = g.attributes.color
          for (let k = 0; k < pos.count; k++) {
            const f = (pos.getY(k) - y) / length,
              face = Math.floor(k / (g === geo ? 24 : 3))
            const c = color(blue ? 0x12538b : 0xb32513).lerp(
              color(blue ? 0x34faff : 0xffb215),
              min(1, max(0, f + sin(face * 2.4) * 0.64 + 0.16 * sin(f * 15.2 + x))),
            )
            if (f > 0.86) c.lerp(color(blue ? 0xc2ffff : 0xfff59e), 0.45 + 0.33 * sin(face))
            if (g === geo && k % 6 === 1) c.lerp(color(blue ? 0x72ffff : 0xfffd86), 0.33)
            ca.setXYZ(k, c.r, c.g, c.b)
          }
        }
      }
      const auraLight = shine(x, y + h * 0.55, z, aura, h * 3, h * 2.4)
      shine(x, y + 0.45, z + 0.38, aura, h * 2.1, h * 0.61)
      animated.push((t) => (auraLight.material.opacity = 0.56 + 0.09 * sin(t * 2 + x)))
    }
    const steelwork = (x: number, z: number, h: number, w: number) => {
      for (const s of [-1, 1]) {
        const u = x + s * w * 0.5
        box(u, h * 0.5, z, 0.49, h, 0.52, steel)
        box(u, 1.4, z, 0.84, 3, 0.81, ebony)
        box(u, h, z, 0.16, 0.27, 0.16, 0xff3111, glow)
      }
      const n = Math.ceil(h / 2.5)
      for (let i = 0; i < n; i++) {
        const y = (i * h) / n
        box(x, y, z, w, 0.18, 0.3, steel)
        for (const s of [-1, 1]) girder(x - w * 0.5 * s, y, z, w * s, h / n, 0.18, steel)
      }
    }
    for (const [x, z, h] of [
      [-17, -1, 9.3],
      [18, -12, 11],
      [15, 22, 13],
    ]) {
      block(x, z, 3, h, 3)
      for (const s of [-1, 1]) steelwork(x, z + s, h, 2.1)
      box(x, h - 1, z, 3, 1.8, 3, steel)
      box(x, h - 0.61, z, 3.1, 0.48, 3.11, amber, glow)
      const dir = x < 0 ? 1 : -1
      for (const dy of [h, h + 1.4]) box(x + dir * 4, dy, z, 15, 0.26, 1.72, steel)
      for (let i = 0; i < 15; i++) girder(x + dir * 4 - 7.5 + i, h, z + 0.83, 1, 1.4, 0.21, steel)
      if (x < 0) continue
      for (const dx of [-0.45, 0.45]) box(x + dir * 11 + dx, h - 2, z, 0.13, 5, 0.13, steel)
      box(x + dir * 11, h - 4.5, z, 1.7, 1, 0.85, ebony)
      box(x + dir * 11, h - 4.55, z, 1.72, 0.1, 0.87, amber, glow)
      for (const s of [-1, 1]) girder(x, h + 4, z, s * 3, -2.6, 0.17, steel)
    }
    for (const s of [-1, 1]) {
      const x = s * 8
      cylinders(x, 5, -25, 4.6, 3, 10, 8, steel, metal)
      for (const y of [8, 9.5, 12, 12.5]) {
        cylinders(x, y, -25, 4, 4.3, 0.42, 8, ebony, metal)
        cylinders(x, y + 0.25, -25, 4, 4, 0.13, 8, 0xff4411, glow)
      }
      cylinders(x, 10.7, -25, 3.2, 3.44, 2.75, 8, steel, metal)
      cylinders(x, 10.76, -25, 3.5, 3.46, 0.66, 8, 0xff5716, glow)
      shine(x, 10.7, -21.6, color(0xff4013, 0.57), 12, 3)
      for (let i = 0; i < 5; i++)
        cylinders(x + rand() * 3 - 1.5, 13, -25, 0.13, 0.072, rand() * 9 + 2, 6, steel, metal)
      box(x * 2, 3, -26, 12, 6, 3, ebony)
      box(x * 2, 6, -26, 12, 0.35, 3.4, steel)
    }
    box(0, 4, -26, 15, 8, 5, steel)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const x = sign * (11 + j * 1.95)
        box(x, 3.21, -24.36, 0.54, 6.6, 0.39, steel)
        girder(x, 4.2, -24.11, 1.9, 1.45, 0.17, steel)
        box(x, 4.33, -24.04, 0.16, 0.12, 0.25, amber, glow)
      }
      for (let j = 0; j < 5; j++) {
        const x = sign * 8 + (j - 2) * 1.28
        const z = -21.3 + 0.2 * (j - 2) ** 2
        box(x, 5.8, z, 0.21, 3, 0.32, steel)
        box(x, 6.3, z + 0.12, 0.12, 0.8, 0.26, 0xff5919, glow)
        box(x, 8.94, z, 0.21, 0.86, 0.21, 0xff8b47, glow)
      }
      for (let j = 0; j < 5; j++) box(sign * 0.84, 2.36 + j * 0.73, -23.01, 0.55, 0.062, 0.12, 0xff5921, glow)
      girder(0, 10, -24.61, sign * 4, -1.93, 0.2, ebony)
    }
    box(0, 9.97, -24.31, 1, 0.8, 1, steel)
    box(0, 9.97, -23.7, 0.81, 0.23, 0.3, 0xff2711, glow)
    shine(0, 9.97, -23.44, color(0xff1604, 0.93), 6, 1.8)
    for (let i = 0; i < 11; i++) box(0, 2 + i * 0.45, -23.3, 6.1, 0.37, 0.48, ebony)
    for (const s of [-1, 1]) {
      box(s * 3.4, 4, -23, 0.39, 6, 0.45, 0xff3722, glow)
      girder(s * 3, 7, -23, -s * 3, 1.3, 0.52, steel)
      for (let i = 0; i < 4; i++) girder(s * (1 + i * 0.4), 7.2, -22.62, -s * 0.6, 0.34, 0.12, 0xff5533, glow)
    }
  }

  for (const [x, z, w, h, d] of [
    [-4, -3, 3, 1.07, 1.25],
    [5.8, 1.2, 2.8, 1.3, 1.35],
    [-10, 8, 4, 1.28, 1.6],
    [10, 8, 4, 1, 1.4],
    [-18, 1, 2, 1.9, 3],
    [18, 7, 2, 1.24, 3],
    [-16, 17, 2, 2, 3],
    [17, 16, 2, 1.5, 3],
    [-10, -17, 4, 1.38, 2],
    [13, -15, 4, 1.2, 1.51],
    [3, -8, 3, 1.6, 1.5],
    [-4, 18, 4, 1.44, 1.45],
    [8, 19, 5, 1.2, 1.4],
  ]) {
    const y = block(x, z, w, h, d)
    if (desert) {
      for (let i = 0; i < 3; i++)
        box(
          x,
          y + (h * (i + 0.25)) / 3,
          z,
          w - 0.14 * i,
          h * 0.33,
          d,
          i === 2 ? sandstone : clay,
          stone,
          0.05 * sin(i + x),
        )
      box(x, y + h - 0.18, z, w, 0.09, d + 0.23, copper, stone)
      for (let i = -2; i <= 2; i++)
        girder(x + i * 0.35 - 0.18, y + 0.1, z + d * 0.5 + 0.05, 0.25, h * 0.53, 0.07, copper, stone)
    } else {
      box(x, y + h * 0.5 - 0.28, z, w, h + 0.48, d, cap ? ivory : steel, cap ? stone : metal)
      box(x, y + h - 0.26, z, w + 0.03, 0.12, d + 0.06, cap ? gold : ebony)
      for (const s of [-1, 1]) {
        box(x + s * w * 0.44, y + h * 0.5, z, 0.15, h + 0.04, d + 0.13, cap ? gold : ebony)
        box(x + s * w * 0.32, y + h * 0.52, z, 0.32, 0.07, d + 0.04, amber, glow)
      }
    }
  }

  // Scatter fragments, chipped masonry and gravel at wall bases and in the lanes.
  for (let i = 0; i < 1050; i++) {
    const wall = cover[i % cover.length]
    const x = i < 410 ? rand() * 52 - 26 : wall.x + (rand() - 0.5) * (wall.w + 3)
    const z = i < 410 ? rand() * 52 - 26 : wall.z + (rand() - 0.5) * (wall.d + 3)
    const s = 0.05 + rand() ** 4 * (i < 410 ? 0.28 : 0.82)
    const c = mine ? 0x65465f : desert ? (rand() < 0.52 ? clay : sandstone) : rand() < 0.45 ? ivory : steel
    const geo = cap
      ? new T.BoxGeometry(s, 0.45 * s, 0.56 * s)
      : new T.IcosahedronGeometry(s * 0.65).scale(1, 0.6, 0.8)
    yard.add(
      geo
        .rotateZ(rand())
        .rotateY(rand() * tau)
        .translate(x, height(x, z), z),
      color(c, 0.4 + rand() * 0.76),
      stone,
    )
  }

  // Pre-bake contact darkening and local crystal/fire spill into terrain colours.
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i),
      r = hypot(x, z)
    const y = height(x, z) + (r > 27 ? (r - 27) * (0.09 + sin(x * 0.27 + cos(z * 0.24)) * 0.06) : 0)
    points.setY(i, y)
    let ao = 1
    for (const b of cover) {
      const d = max(Math.abs(x - b.x) - b.w * 0.5, Math.abs(z - b.z) - b.d * 0.5)
      ao = min(ao, 0.14 + 0.86 * T.MathUtils.smoothstep(d, 0, 1.7))
    }
    const c = color(
      cap ? 0x958b8a : desert ? 0xfcc681 : 0x715673,
      ao * (0.97 + 0.16 * cos(x + sin(z * 0.67)) + 0.09 * sin(x * 4 + z)),
    )
    for (const l of lights) {
      const intensity = 1 / (1 + 0.37 * ((x - l.x) ** 2 + (z - l.z) ** 2))
      c.r += l.c.r * intensity
      c.g += l.c.g * intensity
      c.b += l.c.b * intensity
    }
    if (cap) {
      const d = max(Math.abs(x + 6.1) - 2.27, Math.abs(z - 4) - 1.48)
      c.multiplyScalar(0.08 + 0.92 * T.MathUtils.smoothstep(d, 0, 1.6))
    }
    tint.push(c.r, c.g, c.b)
  }
  floor.computeVertexNormals()
  floor.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  yard.add(floor, 0xffffff, land)
  const ground = yard.groups.get(land)![0]
  const colors = ground.attributes.color
  for (let i = 0; i < colors.count; i++) {
    const k = floor.index!.getX(i) * 3
    colors.setXYZ(i, tint[k], tint[k + 1], tint[k + 2])
  }
  // Preserve horizontal strata on east/west cliff faces and tapered pylons.
  for (const g of yard.groups.get(stone)!) {
    const { normal, position, uv } = g.attributes
    for (let i = 0; i < position.count; i++) {
      const ax = Math.abs(normal.getX(i)),
        ay = Math.abs(normal.getY(i)),
        az = Math.abs(normal.getZ(i))
      if (max(ax, az) > ay) {
        const u = ax > az ? position.getZ(i) : position.getX(i)
        const v = position.getY(i)
        const scale = mine ? 13 : 5
        uv.setXY(i, u / scale, (v + (mine ? sin(u * 0.7 + sin(v * 0.27)) * 0.56 : 0)) / scale)
      }
    }
  }
  const world = yard.finish()
  for (const m of world.children) {
    m.castShadow = (m as T.Mesh).material !== land
    m.receiveShadow = true
  }
  scene.add(world)
  const dust = new T.BufferGeometry()
  const particleCount = cap ? 710 : 430
  const dustPosition = new T.BufferAttribute(
    Float32Array.from({ length: particleCount * 3 }, () => rand() * 40 - 20),
    3,
  )
  dust.setAttribute('position', dustPosition)
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: cap ? 0xff8333 : desert ? 0xffedbc : 0x74ffff,
      size: cap ? 0.044 : 0.028,
      opacity: cap ? 0.88 : 0.52,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  motes.frustumCulled = false
  scene.add(motes)
  const update = (time: number) => {
    clock.value = time
    for (const fn of animated) fn(time)
    for (let i = 0; i < particleCount; i++) {
      dustPosition.setY(i, (i * 15.33389 + time * (cap ? 1.52 : 0.36)) % 13)
      dustPosition.setX(i, ((i * 31.29325 + time * (desert ? 1.88 : 0.51)) % 40) - 20)
    }
    dustPosition.needsUpdate = true
  }
  update(0)
  return { height, cover, update, shuttle }
}
