import { splitBlock, lode, escarpment, outcrop } from './erosion'
import { turbulence, patina } from './weathering'
import * as T from 'three'
import { Yard, rng, halo, metal as shipMetal, glow, amber } from '../models'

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
      float sun=distance(d,normalize(vec3(-.92,.83,-.58)));
      float light=texture2D(cloud,uv+vec2(.01,.005)).r-n;
      ${
        p === 'caprica'
          ? `
      vec3 c=mix(vec3(.255,.314,.41),vec3(.021,.043,.089),smoothstep(.0,.57,h));
      c*=.88+(.5-n)*1.2+light*.41;
      c+=vec3(.48,.29,.14)*pow(fog,2.)*smoothstep(.50,.82,n);
      c=mix(c,vec3(.174,.224,.307),fog*.72);`
          : p === 'kobol'
            ? `
      vec3 c=mix(vec3(.91,.83,.73),vec3(.29,.435,.55),smoothstep(.00,.58,h));
      c=mix(c,vec3(.99,.91,.82),smoothstep(.47,.8,n)*.57);
      c+=vec3(1.,.86,.66)*(.056/(.018+sun)+(1.-smoothstep(.016,.02,sun)));
      c=mix(c,vec3(.86,.78,.66),fog*.53);`
            : `
      vec3 c=mix(vec3(.68,.30,.16),vec3(.092,.112,.17),smoothstep(.0,.53,h));
      c=mix(c,vec3(.12,.115,.135),smoothstep(.34,.73,n)*.94);
      c+=vec3(.33,.24,.17)*(.4-n+light*.8)*fog;
      c+=vec3(.28,.11,.06)*exp(-distance(d,normalize(vec3(-.21,.2,-1.)))*3.2);
      c=mix(c,vec3(.43,.31,.28),fog*.52);`
      }
      // Under the visible horizon, converge to the same haze as the far
      // terrain. This prevents vertical cloud streaks during steep descents.
      c=mix(${p === 'caprica' ? 'vec3(.18,.22,.31)' : p === 'kobol' ? 'vec3(.84,.725,.60)' : 'vec3(.376,.341,.361)'},c,smoothstep(-.031,.071,d.y));
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const skydome = new T.Mesh(new T.SphereGeometry(1, 32, 16), material)
  skydome.frustumCulled = false
  skydome.renderOrder = -10
  scene.add(skydome)
  return material.uniforms.t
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
  scene.environmentIntensity = desert ? 0.56 : 0.84
  const fog = cap ? 0x374357 : desert ? 0xd6b999 : 0x60575c
  scene.fog = new T.FogExp2(fog, cap ? 0.016 : desert ? 0.0081 : 0.012)
  const sun = new T.DirectionalLight(
    mine ? 0xffb077 : cap ? 0xbacfff : 0xffead1,
    mine ? 3.55 : cap ? 1.83 : 5.87,
  )
  sun.position.set(-46, desert ? 32 : mine ? 26 : 36, desert ? -16 : -29)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 0.5, far: 125 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.00027
  sun.shadow.normalBias = 0.035
  const bounce = new T.HemisphereLight(
    mine ? 0xb3d4fa : cap ? 0xbed7f9 : 0xe8f2ff,
    mine ? 0x744840 : cap ? 0x6d5f59 : 0xd8b993,
    mine ? 0.59 : desert ? 0.53 : 0.43,
  )
  const edge = new T.DirectionalLight(mine ? 0x8fbdef : 0xc7e5ff, mine ? 1.15 : desert ? 0.12 : 0.38)
  edge.position.set(18, 9, 4)
  scene.add(sun, bounce, edge)

  const cover: Block[] = []
  const material = (kind: Parameters<typeof patina>[0], roughness = 1, metalness = 0) =>
    new T.MeshStandardMaterial({ ...patina(kind), vertexColors: true, roughness, metalness })
  const stone = material(mine ? 'basalt' : desert ? 'sandstone' : 'limestone')
  const land = material(mine ? 'basalt' : desert ? 'sand' : 'tile', 1, cap ? 0.23 : 0)
  // Project the wet-plaza reflections in the ground shader. The ray from
  // the viewer through each tile meets the arc of practical lamps. This
  // keeps the streaks attached at grazing angles, with no decal geometry.
  if (cap)
    land.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      roughnessFactor = .114+.865*roughnessFactor;
      vec2 pavement = vMapUv*5.;
      vec2 ray = pavement-cameraPosition.xz;
      float eyeDistance = max(.001,length(ray));
      ray /= eyeDistance;
      float radial = dot(pavement,ray);
      float gap = 27.*27.-dot(pavement,pavement);
      float reach = sqrt(max(.0,radial*radial+gap))-radial;
      if(reach>.0 && reach<46. && gap>0.){
        vec2 source = pavement+ray*reach;
        // Lamps sit on alternating poles spaced 0.226 radians apart.
        float phase = (atan(source.x,-source.y)/.113+21.)*.5;
        float cluster = floor(phase+.5);
        float graze = eyeDistance / max(.1, cameraPosition.y-1.4);
        float smear = smoothstep(1.5,4.9,graze)*(1.-smoothstep(38.,46.,reach));
        float fissure = texture2D(roughnessMap,vMapUv).r-.63;
        float scar = texture2D(roughnessMap, vMapUv*vec2(.31,1.74)).g-.42;
        float offAxis = (phase-cluster)*6.1+(fissure+.24*scar)*(.91+reach*.11);
        float width = .088+reach*.008;
        float band = exp(-abs(offAxis)/width) * exp(-reach*.046);
        float gloss = 1.-smoothstep(.16,.81,roughnessFactor);
        float reflectance = (.09+.91*gloss) * band * smear * (.49+.49*scar);
        vec3 lamp = mix(vec3(1.,.024,.012),vec3(.024,.67,.29),mod(cluster,2.));
        if(cluster>=0. && cluster<=21.) totalEmissiveRadiance += lamp*reflectance;
      }
    `,
      )
    }
  // Mix the same terrain field in oblique UV frames at two additional scales.
  // The smallest grains fade into larger windblown patches at distance.
  if (desert)
    land.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      float ripple=sin(vMapUv.y*143.+sin(vMapUv.x*21.)+7.*sin(vMapUv.y*22.+vMapUv.x*11.));
      vec2 crossWind=mat2(.83,.56,-.56,.83)*vMapUv;
      float drift=texture2D(map,crossWind*.29).g;
      float grit=texture2D(map,crossWind*3.72).g;
      diffuseColor.rgb *= .54+.37*drift+.43*grit+.065*ripple*smoothstep(.29,.63,drift)*(1.-smoothstep(4.,11.,length(vViewPosition)));
      diffuseColor.rgb *= mix(vec3(.78,.69,.59),vec3(1.11,1.055,.93),smoothstep(.15,.86,drift));
    `,
      )
    }
  const metal = material('rust', 0.94, 0.44)
  const blockMat = cap ? material('concrete') : stone
  const rubbleMat = cap ? material('scorch') : stone
  const yard = new Yard(5)
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    paint: number | T.Color,
    mat: T.Material = metal,
    angle = 0,
  ) => {
    if (
      mat !== glow &&
      min(w, h, d) > 0.24 &&
      max(w, h, d) > 0.96 &&
      hypot(x, z) < (mat === metal ? 19 : 29)
    ) {
      const wear = mat === metal ? 0.043 : desert ? 0.205 + 0.071 * sin(x + y * 5) : 0.136
      yard.add(
        splitBlock(w, h, d, x + 2 * y + 11 * z, wear)
          .rotateY(angle)
          .translate(x, y, z),
        paint,
        mat,
      )
    } else yard.box(x, y, z, w, h, d, paint, mat, angle)
  }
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
    const terrain = cap
      ? slope * 1.4
      : desert
        ? slope * 2.4 +
          0.134 * cos(x * 0.51 + z * 0.31) +
          0.16 * sin(x * 0.64 - z * 0.33 + sin(x * 0.77)) +
          0.105 * cos(z * 0.97 + sin(x * 0.74)) +
          0.039 * sin(z * 2.2 + x * 0.92 + cos(z * 0.73))
        : slope * 2.1 + 0.18 * sin(x * 0.52 + z * 0.4) + 0.27 * cos(z * 0.37)
    // Keep the entire undercarriage footprint level on every planet.
    const approach = hypot(max(0, -x, x - 9), max(0, 8 - z, z - 21))
    return 1 + (terrain - 1) * T.MathUtils.smoothstep(approach, 0, desert ? 5.8 : 4.6)
  }
  const grid = desert ? 116 : 84
  const floor = new T.PlaneGeometry(74, 74, grid, grid).rotateX(-PI / 2)
  const points = floor.attributes.position
  // Use a fine grid in the playable area with coarser outer skirts.
  const widen = (v: number) => v + Math.sign(v) * max(0, Math.abs(v) - 25) ** 2 * 1.2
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
    for (let i = 0; i < 9; i++) {
      const fire = i < 4
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: smoke,
          color: fire ? (i % 2 ? 0xff7410 : 0xff3308) : i % 3 === 1 ? 0x48474b : i % 2 ? 0x16161a : 0x292f38,
          depthWrite: false,
          blending: fire ? T.AdditiveBlending : T.NormalBlending,
        }),
      )
      scene.add(sprite)
      animated.push((t) => {
        const f = (t * (fire ? 1.14 : 0.096) + i / (fire ? 4 : 5) + Math.abs(x) * 0.482) % 1
        const size = s * (fire ? 1.36 - 0.78 * f : 4.6 + 7 * f)
        sprite.scale.set(size, size * (fire ? 2.28 : 1.17), 1)
        sprite.material.opacity = fire ? 0.84 * (1 - f * f) : 0.96 * (1 - f * f)
        sprite.material.rotation = fire ? 0.34 * sin(i + t * 4) : sin(i + t * 0.52)
        sprite.position.set(
          x + s * (sin(i * 5.2) * 0.68 + (fire ? 0.14 * sin(t * 6 + i) : f * (3 + sin(x) * 3))),
          y + s * (fire ? f * 2.22 : 1.5 + f * 13),
          z + cos(i) * s * 0.5,
        )
      })
    }
  }

  // Low sheets of ash, drifting sand and steam. A single scalar clock drives
  // wind advection and dissipation, including during approach and departure.
  const wind = rng(291)
  for (let i = 0; i < (desert ? 28 : 19); i++) {
    const z = 1 - 37 * wind()
    const x = wind() * 58
    const sheet = new T.Sprite(
      new T.SpriteMaterial({
        map: smoke,
        color: desert ? 0xffd59e : cap ? 0x8293ae : 0x847367,
        transparent: true,
        depthWrite: false,
      }),
    )
    scene.add(sheet)
    const w = 11 + wind() * 24
    sheet.scale.set(w, w * (cap ? 0.53 : desert ? 0.19 : 0.34), 1)
    const drift = desert ? 2.4 + wind() * 2.2 : 0.55 + wind() * 1.2
    animated.push((t) => {
      const u = ((x + t * drift) % 58) - 29
      sheet.position.set(u, height(u, z) + 0.53 + 0.6 * sin(t * 0.62 + i), z)
      sheet.material.opacity =
        (desert ? 0.36 : 0.17) * (1 - (u * u) / 841) * (0.81 + 0.19 * sin(i + t * 0.46))
    })
  }

  const ivory = 0xd7d3c5,
    steel = 0x73797c,
    gold = 0x998267,
    ebony = 0x2b2b2a
  const sandstone = 0xd3ab7f,
    clay = 0xb08559,
    copper = 0x89725c
  let shuttle: T.Group | undefined
  if (cap) {
    // Tiny unoccluded windows in the city beyond the plaza.
    const windows = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
    // Receding, illuminated terraces with a radio spire on the crown.
    const skyline = rng(2029)
    for (let i = 0; i < 43; i++) {
      const a = i * 2.4,
        r = 42 + rand() * 38,
        x = r * cos(a),
        z = r * sin(a)
      if (z > 0 && Math.abs(x - 4.4) < 18) continue
      const floors = 4 + Math.floor(skyline() * 9)
      const w = 4 + skyline() * 6.7
      const octagonal = i % 3 !== 0
      const faces = octagonal ? 8 : 4
      const setback = 1 + Math.floor(skyline() * 3)
      const tierHeight = 2.3 + skyline() * 1.23
      const roomColor = i % 3 === 1 ? 0x9dacb9 : i % 3 === 0 ? 0xbdb49c : 0xc79e78
      for (let f = 0; f < floors; f++) {
        const level = Math.floor(f / setback)
        const radius = w * (1 - (0.68 * level * setback) / floors)
        const rise = f * tierHeight
        cylinders(
          x,
          rise,
          z,
          radius,
          radius * 0.978,
          tierHeight * 1.03,
          faces,
          i % 2 ? 0x354054 : 0x27272f,
          metal,
        )
        if ((f + 1) % setback === 0)
          cylinders(
            x,
            rise + tierHeight * 0.44,
            z,
            radius * 1.05,
            radius * 1.05,
            0.24,
            faces,
            0x53565c,
            metal,
          )
        // Occupied room clusters and dark gaps beneath the parapet.
        for (let j = 0; j < faces; j++) {
          const theta = (tau * j) / faces
          const facing = -x * sin(theta) - z * cos(theta)
          if (facing < 0 || skyline() < 0.4) continue
          const chord = 2 * radius * sin(PI / faces)
          const wall = radius * cos(PI / faces)
          const n = Math.ceil(chord / 0.93)
          for (let k = 0; k < n; k++) {
            if (skyline() < 0.31) continue
            const across = chord * ((k + 0.5) / n - 0.5)
            // A pair of narrow panes on the outward face of the floor.
            // Unseen sides need no geometry at this distance.
            const h = 0.123 + 0.208 * skyline()
            const strength = 0.125 + 1.29 * skyline() ** 2
            const w = chord / n
            const count = sin(x + k * 9 + f) > 0.18 ? 1 : 2
            for (let pane = 0; pane < count; pane++) {
              const edge = across + (count === 1 ? 0 : (pane - 0.5) * 0.38 * w)
              const y = rise - 0.25 + 0.15 * cos(x + f * 13) + 0.042 * sin(k + x)
              yard.add(
                new T.PlaneGeometry(w * (count === 1 ? 0.52 : 0.315), h)
                  .rotateY(theta)
                  .translate(
                    x + sin(theta) * wall + cos(theta) * edge,
                    y,
                    z + cos(theta) * wall - sin(theta) * edge,
                  ),
                color(roomColor, strength * (1 - 0.38 * pane)),
                windows,
              )
            }
          }
        }
      }
      if (i % 3 !== 1) {
        const top = (floors - 0.5) * tierHeight,
          mast = 2.3 + skyline() * 6.3
        cylinders(x, top + mast * 0.5, z, 0.25, 0.08, mast, 6, steel)
        box(x, top + mast, z, 0.17, 0.21, 0.17, 0xff5535, windows)
      }
      if (i % 10 === 1) inferno(x, floors * tierHeight - 2, z, 2.65)
    }
    // The surviving sweep of the peace plaza, hung with narrow pennants.
    for (let i = 0; i < 43; i++) {
      const a = (i - 21) * 0.113
      const x = 28 * sin(a),
        z = -28 * cos(a)
      const height = 5.2 + (i > 28 ? 1.4 : 0)
      if (i === 15 || i === 31) continue
      box(x, height * 0.5, z, 3.42, height, 1.25, 0x8b8c89, blockMat, -a)
      box(x, height, z, 3.23, 1.56, 1.83, color(ivory, 2.15), stone, -a)
      box(x, height - 0.91, z, 3.23, 0.088, 1.83, 0x96886f, glow, -a)
      box(x, height + 0.86, z, 3.43, 0.11, 1.94, steel, metal, -a)
      if (i % 2) continue
      const light = i % 4 === 0 ? 0xff391e : 0x65ffae
      cylinders(x, height + 3.8, z, 0.065, 0.042, 6.2, 6, steel, metal)
      box(x, height + 6.55, z, 1.46, 0.062, 0.1, gold, metal, -a)
      for (const [u, c] of [
        [-0.39, 0xbf3529],
        [0, 0xffdfa1],
        [0.39, 0x378779],
      ]) {
        const cloth = new T.PlaneGeometry(0.39, 4.8, 3, 6)
        const p = cloth.attributes.position
        for (let j = 0; j < p.count; j++) {
          const q = p.getX(j) + u,
            v = p.getY(j)
          const f = (2.4 - v) / 4.8
          p.setXYZ(
            j,
            q + f * f * (0.21 + 0.2 * cos(i)),
            v + 0.11 * sin(q * 4 + i) * f * f,
            0.08 + 0.067 * sin(q * 14 + f * 4 + i) + 0.2 * f * sin(i + f * 5 + q * 0.25),
          )
        }
        cloth.computeVertexNormals()
        yard.add(cloth.rotateY(-a).translate(x, height + 4.15, z), color(c, 1.85), stone)
      }
      box(x, height + 1.21, z, 0.25, 0.32, 0.32, color(light, 2.2), windows)
      box(x - 0.86 * sin(a), 1.66, z + 0.86 * cos(a), 0.46, 0.14, 0.61, color(light, 1.4), windows, -a)
      shine(x - 1.09 * sin(a), 1.66, z + 1.09 * cos(a), color(light, 0.91), 1.25)
      shine(x, height + 1.2, z, color(light, 1.17), 1.42)
      lights.push({ x: x * 0.84, z: z * 0.84, c: color(light, 0.29) })
    }
    // The broken triumphal arch to port and the surviving gate to starboard.
    for (const [x, z, h] of [
      [-12, -2, 10],
      [15, -7, 7.3],

      [-13, 28, 9],
      [17, 28, 9],
      [-25, 12, 10],
      [25, 8, 10],
    ]) {
      for (const side of [-1, 1]) {
        const u = x + side * 4,
          broken = x === -12 && side > 0
        const top = broken ? 3 : h
        const y = block(u, z, 2.45, top, 2.4)
        // Smoke-blackened courses with separately chipped edges.
        const courses = Math.ceil((top + 1) / 1.34)
        for (let k = 0; k < courses; k++) {
          const rise = (top + 1) / courses
          const soot = 0.54 + 0.23 * cos(u + 2 * z + k * 0.49) + 0.12 * sin(k * 3.39)
          box(
            u,
            y - 1 + (k + 0.5) * rise,
            z,
            2,
            rise + 0.012,
            2.2,
            color(ivory, soot),
            k % 3 ? stone : blockMat,
          )
        }
        for (const dy of [0, 0.55, top - 1]) {
          box(u, y + dy, z, 2.46, 0.39, 2.45, ivory, stone)
          box(u, y + dy + 0.28, z, 2.37, 0.13, 2.36, gold)
        }

        if (!broken) {
          girder(u, y + top - 3, z, -side * 2.5, 3, 1.2, ivory, stone)
          girder(u, y + top - 3, z + 1.1, -side * 2.5, 3, 0.18, gold)
          box(u, y + top * 0.61, z + 1.16, 1.03, 4.2, 0.085, 0x622a25, stone)
          girder(u - 0.45, y + top * 0.61 + 0.6, z + 1.23, 0.9, 0.25, 0.08, gold)
        }
      }
      const y = height(x, z) + h
      if (x === 15 || x === 17) {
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
        for (let i = 0; i < 6; i++)
          girder(-13, y - 0.4 - i * 0.18, z + rand(), 2 + rand(), -rand(), 0.12, steel)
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
      cylinders(x, 5, z, 1.26, 0.46, 12, 4, ivory)
      cylinders(x, 11.75, z, 0.475, 0, 1.5, 4, gold)
      box(x, 8, z + 0.484, 0.34, 0.072, 0.13, amber, glow)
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
      girder(
        x + 1.48,
        y + 1.56,
        z + 1.15 - j * 0.25,
        1.3,
        -0.96,
        0.22,
        j % 3 === 0 ? 0x583a34 : 0x63534c,
        stone,
      )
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
          r = chip() ** 1.7 * 3.2 + 0.93
        const xx = u + r * cos(a),
          zz = v + r * sin(a) * 0.79
        yard.add(
          lode(0, 0, 0, 0.08 + chip() * 0.36, 0.14 + chip() ** 2 * 0.58, 0.13 + chip() * 0.24, 6, 2)
            .rotateZ(chip() * 2)
            .rotateY(chip() * tau)
            .translate(xx, height(xx, zz) + 0.09, zz),
          color(chip() < 0.73 ? 0x534d48 : ivory, chip() * 0.64 + 0.23),
          rubbleMat,
        )
      }
    }
    const fire = (x: number, y: number, z: number) => {
      const hot = new T.PointLight(0xff7733, 42, 11, 1.8)
      hot.position.set(x, y, z)
      scene.add(hot)
      animated.push((t) => (hot.intensity = 43 + 6 * sin(t * 9.3 + z) + 4 * sin(t * 23 + x)))
    }
    fire(x - 0.8, y + 2.7, z + 1.28)
    fire(5.3, 2.37, 3.5)
    inferno(x - 0.8, y + 1.16, z, 1.05)
    inferno(6, 0.35, 3, 1.23)
    inferno(4, 1, -19, 2.12)
    inferno(-19, 2, -15, 2.7)
    // Thin twisted strips catch firelight among the collapsed trusses.
    for (const [x, z] of [
      [6, 3.8],
      [-7, 4],
      [8, -15],
      [-8, -1.2],
    ]) {
      for (let i = 0; i < 16; i++) {
        const u = x - 1.6 + chip() * 3.2,
          v = z + chip() * 1.7 - 0.85
        const w = chip() * 0.98 - 0.49,
          h = 0.27 + chip() ** 2 * 1.42
        const y = height(u, v)
        girder(u, y, v, w, h, 0.034 + chip() * 0.087, i % 2 ? steel : ebony)
        girder(u + w, y + h, v, -chip() * 0.53, -chip() * 0.22, 0.031, ebony)
      }
    }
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
    ship.box(0, 0.4, 4.84, 3.36, 0.58, 0.38, ebony)
    for (let i = -2; i <= 2; i++) ship.box(i * 0.53, 0.4, 5.04, 0.061, 0.66, 0.12, ivory)
    for (let i = -3; i <= 3; i++) ship.box(i * 0.41, -0.57, 5.02, 0.28, 0.22, 0.12, steel)
    ship.box(0, 1.48, 0, 2.6, 0.5, 2.8, steel)
    for (const s of [-1, 1]) {
      ship.box(2.34 * s, 0, 0, 0.45, 0.45, 6.75, 0xcd4824)
      ship.tube(3.4 * s, 0, -1, 1.08, 7, steel)
      ship.tube(3.4 * s, 0, 2.61, 0.89, 0.34, ebony)
      for (let j = 0; j < 5; j++) ship.tube(3.4 * s, 0, -3.6 + j * 1.36, 1.12, 0.14, ivory)
      for (let j = 0; j < 7; j++) ship.box(2.51 * s, 0.31, -2.29 + j * 0.75, 0.15, 0.55, 0.54, ebony)
      ship.tube(3.4 * s, -0.9, -1, 0.53, 3, amber, glow)
      ship.box(1.8 * s, -1.45, -1, 0.4, 1.1, 3, steel)
    }
    shuttle = ship.finish()
    shuttle.position.set(-14, 3.4, -26)
    shuttle.rotation.y = 0.63
    scene.add(shuttle)
  }
  if (desert) {
    const courses = rng(42019)
    const casing = material('casing')
    // Mirrored solar seal, wing reliefs and nested pylons frame the tomb.
    for (const [x, z, size] of [
      [-36, -53, 34],
      [35, -57, 31],
      [-45, 2, 25],
      [37, 45, 28],
      [52, 12, 23],
    ]) {
      // Battered casing stones step back course by course.
      const levels = Math.round(size / 0.58)
      for (let i = 0; i < levels; i++) {
        const rise = size / levels
        const radius = (levels - i) * rise * 1.05
        const taper = rise * (0.56 + courses() * 0.35)
        const block = new T.CylinderGeometry(radius - taper, radius, rise * 1.11, 4)
          .rotateY(0.035 + sin(x) * 0.19 + 0.004 * sin(i * 17 + x))
          .translate(x, rise * (i + 0.5) - 2, z)
          .toNonIndexed()
        block.computeVertexNormals()
        yard.add(block, color(0xb3865c, 0.89 + 0.064 * courses()), casing)
        block.userData.wrap = true
        // Use one continuous field of erosion across the casing courses.
        const { position, uv } = block.attributes
        for (let j = 0; j < position.count; j++) {
          const u = position.getX(j),
            v = position.getY(j),
            w = position.getZ(j)
          const nx = block.attributes.normal.getX(j),
            nz = block.attributes.normal.getZ(j)
          uv.setXY(j, (u * nz - w * nx) / 6.6, (v + 0.041 * sin(w * 0.52 + u * 0.27)) / 9.3)
        }
      }
    }
    const lettering = material('inscription')
    const glyph = (
      x: number,
      y: number,
      z: number,
      width: number,
      rise: number,
      slope: number,
      paint: number,
    ) => {
      const cell = Math.floor(16 * courses())
      const face = new T.PlaneGeometry(width, rise)
      const pos = face.attributes.position
      for (let i = 0; i < pos.count; i++) pos.setZ(i, -slope * pos.getY(i))
      face.computeVertexNormals()
      const surface = face.toNonIndexed().translate(x, y, z)
      surface.userData.wrap = true
      yard.add(surface, paint, lettering)
      const { position, uv } = surface.attributes
      for (let i = 0; i < position.count; i++)
        uv.setXY(
          i,
          ((position.getX(i) - x) / width + 0.5 + (cell % 4)) / 4,
          ((position.getY(i) - y) / rise + 0.5 + Math.floor(cell / 4)) / 4,
        )
    }
    function relief(x: number, y: number, z: number, n: number) {
      for (let i = 0; i < n; i++) glyph(x, y + 0.295 + i * 0.59, z + 0.029, 0.52, 0.59, 0, sandstone)
    }
    const tomb = new Map([...yard.groups].map(([m, gs]) => [m, gs.length]))
    for (let i = 0; i < 9; i++) box(0, 2.36 + i * 0.26, -25 - i * 0.64, 12, 0.34, 1.25, sandstone, stone)
    // Recessed lintels recede into a blue-lit burial passage.
    box(0, 8, -42, 12, 11, 4, 0x110e1e, stone)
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
    shine(0, 4.8, -35, color(0x1778eb, 0.8), 6.5, 8)
    box(0, 6, -39, 0.12, 3, 0.31, 0x9af3ff, glow)
    for (const s of [-1, 1]) {
      const x = s * 10
      for (let i = 0; i < 18; i++) {
        const width = 12 - 0.13 * i
        const blocks = i % 2 ? 4 : 3
        for (let j = 0; j < blocks; j++) {
          const unit = width / blocks
          const u = x - width / 2 + (j + 0.5) * unit
          const broken = s === 1 && i >= 14 && j === blocks - 1
          if (broken && i >= 16) continue
          box(
            u,
            i + 0.5,
            -32,
            unit,
            0.99,
            9 - 0.13 * i,
            color(i % 4 ? clay : sandstone, 0.75 + 0.32 * rand()),
            stone,
          )
        }
      }
      for (let i = 0; i < 4; i++)
        box(
          x - (s > 0 ? 1.6 : 0),
          18 + i * 0.34,
          -32,
          (s > 0 ? 6.8 : 10) + i * 0.6,
          0.32,
          6.94 + i * 0.64,
          sandstone,
          stone,
        )
      for (const dx of [-3, 0, 3]) {
        box(x + dx, 11, -27.85, 0.97, 13, 1.07, sandstone, stone)
        relief(x + dx, 5, -27.27, 20)
      }
      for (let i = 0; i < 3; i++) {
        box(s * (3.6 + i * 0.52), 7, -28.25, 0.48, 12, 2 + i * 0.35, i === 1 ? copper : sandstone, stone)
        box(0, 11.3 + i * 0.52, -28.25, 7.5 + i, 0.51, 2 + i * 0.35, i === 1 ? copper : sandstone, stone)
      }
      // Sun seal and fan of narrow radial channels from the tomb wall.
      for (let i = 1; i <= 5; i++) {
        const run = s * i * 0.814,
          fall = -2.87 + i * 0.224
        girder(0, 14.9, -25.974, run, fall, 0.139, 0x674424, stone)
        girder(0.014, 14.96, -25.894, run, fall, 0.058, 0xfce0b5, stone)
        yard.add(
          new T.OctahedronGeometry(0.167).scale(0.78, 1.17, 0.74).translate(run, 14.9 + fall, -25.884),
          copper,
          stone,
        )
      }
    }
    box(0, 14.6, -26.75, 10.8, 5.4, 1.46, sandstone, stone)
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.59
      box(x, 16.35, -26, 0.49, 1.68, 0.062, clay, stone)
      relief(x, 15.54, -25.958, 3)
    }
    yard.tube(0, 14.9, -25.99, 0.98, 0.34, 0x3a1f13, stone)
    yard.tube(0, 14.9, -25.828, 0.83, 0.091, gold, metal)
    yard.tube(0, 14.9, -25.78, 0.66, 0.21, sandstone, stone)
    yard.tube(0, 14.9, -25.64, 0.102, 0.087, 0xcbf3ff, glow)
    for (const [m, parts] of yard.groups)
      for (const g of parts.slice(tomb.get(m) ?? 0)) g.scale(0.82, 0.78, 1)
    shine(0, 11.62, -25.48, color(0x86c7ff, 0.88), 6.1, 0.11)
    shine(0, 11.62, -25.48, color(0x2278ef, 0.61), 2.37)
    const beam = new T.PointLight(0x428aff, 8, 3)
    beam.position.set(0, 11.62, -25.14)
    scene.add(beam)
    shine(0, 4.8, -28, color(0x479fee, 0.88), 5.3, 0.29)
    for (const [x, z, h] of [
      [-9.6, 2, 4.75],
      [10.8, -1, 7.3],
      [-6, -12, 11],
      [7, -13, 5.8],
      [-17, -8, 9.2],
      [19, -9, 8],
      [-15, 11, 12],
      [15, 12, 14],
      [-8, 21, 8],
      [15, 21, 12],
    ]) {
      const y = block(x, z, 3.06, h, 3.06)
      for (let i = 0; i < 4; i++)
        box(x, y + i * 0.39 - 0.16, z, 3 - i * 0.23, 0.44, 3 - i * 0.23, i === 2 ? copper : sandstone, stone)
      const broken = h < 8
      // Fist-sized spalls and a fan of larger detritus at each monument.
      for (let i = 0; i < 18; i++) {
        const a = rand() * tau
        const r = 1.12 + rand() ** 2 * 1.45
        const u = x + r * sin(a),
          v = z + r * cos(a)
        const size = 0.12 + rand() ** 2 * (broken ? 0.82 : 0.37)
        yard.add(
          lode(u, height(u, v) - 0.042, v, size * 1.3, size, size * 0.87, 5, 2),
          i % 3 ? clay : sandstone,
          stone,
        )
      }
      // The face narrows continuously above the plinth, with the
      // inscription carried in a deeply cut chase down the dressed side.
      const base = y + 1.17
      const span = h - 1.17
      const half = 0.86 + 0.12 * sin(3 * x + z)
      const tip = broken ? half * 0.78 : 0.478
      const taper = (half - tip) / span
      const profile = [
        [-0.25, -0.084],
        [0.25, -0.084],
        [0.322, 0],
        [half - 0.143, 0],
        [half, -0.143],
        [half, -2 * half + 0.143],
        [half - 0.143, -2 * half],
        [-half + 0.143, -2 * half],
        [-half, -2 * half + 0.143],
        [-half, -0.143],
        [-half + 0.143, 0],
        [-0.322, 0],
      ]
      const shape = new T.Shape(profile.map(([a, b]) => new T.Vector2(a, -b)))
      const shaft = new T.ExtrudeGeometry(shape, { depth: span, bevelEnabled: false, steps: 8 }).rotateX(
        -PI / 2,
      )
      const p = shaft.attributes.position
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i),
          v = p.getY(i),
          b = p.getZ(i)
        const distance = v * taper
        const carved = Math.abs(a) < 0.33
        const notch = Math.sin(11.1 * a + 2.79 * v + 5.7 * b + x)
        const chip = carved ? 0 : (0.013 + 0.071 * Math.max(0, notch - 0.36)) * (1 + sin(b * 21.7 + z * v))
        const width = carved ? a : a - Math.sign(a) * (distance + chip)
        const depth = b + half - (b < -half ? -distance : distance) - chip
        const fracture = broken
          ? Math.min(1, Math.max(0, (v / span - 0.71) * 3.5)) * (0.47 * width + 0.28 * depth + 0.098 * notch)
          : 0
        p.setXYZ(i, x + width, base + v + fracture, z + depth)
      }
      shaft.computeVertexNormals()
      yard.add(shaft, color(sandstone, 0.95 + 0.14 * sin(x)), stone)
      const length = span - (broken ? 0.38 : 0)
      const count = Math.round(length / 0.69)
      for (let j = 0; j < count; j++) {
        const row = ((j + 0.5) * length) / count
        glyph(x, base + row, z + half - row * taper - 0.074, 0.501, length / count, taper, sandstone)
      }
      if (broken) {
        for (let j = 0; j < 7; j++) {
          const u = x + rand() * 0.8 - 0.4,
            v = z + rand() * 0.88 - 0.44
          yard.add(
            lode(
              u,
              base + span - 0.24 + 0.47 * (u - x) + 0.28 * (v - z),
              v,
              0.21,
              0.29 + rand() * 0.18,
              0.22,
              6,
              2,
            ),
            clay,
            stone,
          )
        }
      } else {
        cylinders(x, base + span + 0.63, z, tip * 1.414, 0.018, 1.27, 4, clay)
        box(x, base + span - 0.087, z, tip * 2.11, 0.13, tip * 2.11, clay, stone)
      }
    }
    for (let i = 0; i < 22; i++) {
      const a = (tau * i) / 22,
        x = 32 * sin(a),
        z = 32 * cos(a),
        h = 3 + rand() * 6
      if ((z > 0 && Math.abs(x - 4.4) < 12) || (z < 0 && Math.abs(x) < 14)) continue
      const shaft = h * (0.54 + 0.35 * cos(i * 1.46)) + 2.5
      const fracture = new T.CylinderGeometry(1.28, 1.76, shaft, 14, 5)
      const p = fracture.attributes.position
      for (let j = 0; j < p.count; j++) {
        const a = p.getX(j),
          b = p.getY(j),
          c = p.getZ(j)
        const cut = T.MathUtils.smoothstep(b, shaft * 0.14, shaft * 0.5)
        const n = sin(i + a * 5.66 + 2.39 * c)
        const worn = 1 - 0.072 * n * cut
        p.setXYZ(
          j,
          x + a * worn + b * 0.11 * sin(x),
          shaft * 0.5 + b + cut * (0.53 * n + 0.76 * a * cos(i)),
          z + c * worn,
        )
      }
      const part = fracture.toNonIndexed()
      part.computeVertexNormals()
      yard.add(part, clay, stone)
      for (let j = 0; j < 8; j++) {
        const u = x + cos(j * 2.4) * 2.28,
          v = z + sin(j * 2.4) * 2.28
        const size = 0.32 + rand() * 0.94
        yard.add(
          lode(u, height(u, v) - 0.14, v, size, size * 1.33, size, 6, 3, 0.34),
          j % 2 ? clay : sandstone,
          stone,
        )
      }
      // The upper course lies half buried in the sand at the base.
      const fallen = new T.CylinderGeometry(1.17, 1.47, 3.66, 10)
        .rotateZ(1.2 + 0.44 * sin(x))
        .rotateY(i * 0.83)
      yard.add(fallen.translate(x - 1.55, height(x, z) - 0.49, z + 1.68), sandstone, stone)
    }
  }
  if (mine) {
    // Fractured basalt laccoliths and narrow, near-vertical columnar joints.
    // Leave the +Z valley open for the descent to the pad.
    const mineral = material('ore', 0.89, 0.86)
    mineral.metalnessMap = mineral.roughnessMap
    mineral.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
      diffuseColor.rgb += vec3(.21,.38,.361)*metalnessFactor;
      totalEmissiveRadiance += vec3(.008,.014,.018)*metalnessFactor;
`,
      )
    }
    for (let i = 0; i < 94; i++) {
      const angle = i * 2.4,
        r = 34 + rand() * 38,
        x = r * sin(angle),
        z = r * cos(angle)
      if (z > 0 && Math.abs(x - 4.4) < 24) continue
      const h = (16 + rand() * 36) * (z < 0 && Math.abs(x) < 23 ? 0.34 : 1)
      const b = 7 + rand() * 7
      yard.add(lode(x, -4, z, b, h, b * 0.88, 9, 6, 0.62), color(0x525c5f, 0.46 + rand()), stone)
      if (r < 47) {
        for (let k = 0; k < 7; k++) {
          const u = x * 0.86 + rand() * 9 - 4.5
          const v = z * 0.86 + rand() * 9 - 4.5
          yard.add(
            lode(u, -1, v, 1.7, h * (0.21 + rand() * 0.63), 1.7, 5, 3),
            color(0x535355, 0.45 + rand()),
            stone,
          )
        }
      }
    }
    const strata = rng(4128)
    const ridge = escarpment(field)
    yard.add(ridge, 0x63564d, mineral)
    ridge.userData.wrap = true
    const { position, normal, color: rgb } = ridge.attributes
    for (let k = 0; k < position.count; k++) {
      const x = position.getX(k),
        y = position.getY(k)
      const depth = position.getZ(k)
      ridge.attributes.uv.setXY(k, (x + 0.21 * depth) / 7.6, (y + 0.18 * depth) / 11.2)
      const rake = max(0, normal.getY(k) - normal.getX(k) * 0.45)
      const hot = T.MathUtils.smoothstep(y, 6, 16) * rake
      const cavity = T.MathUtils.smoothstep(depth, -35, -29)
      const shadow =
        (0.49 + 0.34 * normal.getZ(k) + 0.21 * cos(x * 0.77 + sin(y * 0.88))) * (0.36 + 0.89 * cavity)
      rgb.setXYZ(
        k,
        rgb.getX(k) * shadow + hot * 0.79,
        rgb.getY(k) * shadow + hot * 0.23,
        rgb.getZ(k) * shadow + hot * 0.064,
      )
    }
    // Collapsed dikes rise above the central haul line in irregular
    // ledges. Split faces catch the last amber light over the mine.
    for (let i = 0; i < 53; i++) {
      const side = i % 2 ? 1 : -1
      const arc = i / 52,
        x = (4.52 + arc * 21 + strata() * 2) * side
      const y = 0.78 + strata() * 3.66
      const z = -29.6 + strata() * 2
      const r = 0.74 + strata() * 1.49,
        h = 4.55 + arc * 7 + strata() * 7
      yard.add(
        lode(x, -0.65, z, r, h + y + 0.65, r, 7, 6, 0.49),
        color(0x7e7268, 0.72 + 0.47 * strata()),
        mineral,
      )
      if (i % 3 === 1)
        yard.add(
          lode(x - 0.51, y + h * 0.61, z + 0.48, r * 1.58, 1.62, r * 1.42, 6, 3, 0.31),
          color(0x79584a, 0.84 + 0.45 * strata()),
          mineral,
        )
    }
    const rim = new T.DirectionalLight(0xffb069, 0.92)
    rim.position.set(-16, 3, 1)
    scene.add(rim)
    // Sagging power runs and bundled steam lines behind the perimeter wall.
    for (const s of [-1, 1]) {
      const truss = s < 0 ? -1 : -12
      for (let k = 0; k < 5; k++) {
        const pipe = k > 2
        const path = new T.CatmullRomCurve3([
          new T.Vector3(8 * s, pipe ? 5.7 - k * 0.3 : (s < 0 ? 7 : 10) - k * 0.47, -24),
          new T.Vector3(11 * s, pipe ? 5.4 - k * 0.3 : 9 - k * 0.63, -20.5),
          new T.Vector3(17 * s, pipe ? 5.4 - k * 0.3 : 7.8 - k * 0.59, truss - 6),
          new T.Vector3(17.4 * s, pipe ? 4.7 - k * 0.3 : 10 - k * 0.38, truss),
        ])
        yard.add(
          new T.TubeGeometry(path, 17, pipe ? 0.19 : 0.043, pipe ? 8 : 4, false),
          pipe ? copper : ebony,
          metal,
        )
      }
      const lamp = new T.PointLight(0xffb76c, 29, 10, 2)
      lamp.position.set(s * 7, 5.7, -19)
      scene.add(lamp)
      for (let k = 0; k < 7; k++) {
        const steam = new T.Sprite(
          new T.SpriteMaterial({ map: smoke, color: 0xc7c9c2, transparent: true, depthWrite: false }),
        )
        scene.add(steam)
        animated.push((t) => {
          const f = (t * 0.23 + k / 7) % 1
          steam.position.set(8 * s + (s < 0 ? -1.25 : 0) + f * 6, (s < 0 ? 7 : 11) + f * 10, -24)
          steam.material.rotation = sin(f * 3.4 + s)
          steam.material.opacity = 0.41 * (1 - f)
          steam.scale.setScalar(1.1 + f * 8)
        })
      }
    }
    // Reflective inclusions follow the host rock instead of separate luminous crystals.
    for (const [x, z, h] of [
      [-5.4, 5, 3.6],
      [6, 5, 2.5],
      [14, 1, 6],
      [-14, -8, 7],
      [-10, 12, 4],
      [14, 16, 3],
      [4, -10, 2],
      [19, -16, 6],
      [-17, -17, 5],
      [-9, 21, 3],
      [20, 6, 4],
    ]) {
      const y = block(x, z, 2.9, h * 0.84, 2.6)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4
        const u = x + cos(a) * j * 0.12,
          v = z + sin(a) * j * 0.121
        const s = j === 0 ? 1.37 : 0.26 + 0.61 * rand()
        const prominence = x < 0 ? 0.78 + 0.24 * cos(4.7 * j + 0.83) : 0.92 + 0.16 * sin(6.86 * j - 1.47)
        const length = (1 - j / 15) * h * (0.87 + 0.24 * rand()) * prominence
        const near = Math.abs(x) < 8 && z > 0
        const slab =
          j < 4
            ? outcrop(u, y - 0.18, v, s, length + 0.18, j === 0 && near)
            : lode(u, y - 0.24, v, s, length + 0.19, s * 0.91, 6, 5, 0.31)
        const uv = slab.attributes.uv
        yard.add(slab, color(0x697274, 0.59 + 0.49 * rand()), j < 4 ? mineral : stone)
        if (slab.userData.wrap) slab.setAttribute('uv', uv)
      }
      // Flakes of broken basalt form an apron around exposed ore.
      for (let j = 0; j < 22; j++) {
        const a = j * 2.39,
          radius = 0.87 + strata() ** 2 * 1.39
        const u = x + cos(a) * radius,
          v = z + sin(a) * radius
        const b = 0.14 + strata() ** 2 * 0.76
        yard.add(
          lode(u, height(u, v) - 0.09, v, b * 1.4, b * (2.2 - radius * 0.77), b, 6, 2, 0.26),
          color(0x696763, 0.53 + 0.59 * strata()),
          stone,
        )
      }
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
      [22, 22, 13],
    ]) {
      block(x, z, 3, h, 3)
      for (const s of [-1, 1]) steelwork(x, z + s, h, 2.1)
      box(x, h - 1, z, 3, 1.8, 3, steel)
      for (let j = 0; j < 4; j++)
        box(x - 1.13 + j * 0.75, h - 0.61, z + 1.5, 0.55, 0.29, 0.09, j === 2 ? ebony : amber, glow)
      box(x, h - 1.8, z + 1.93, 3.44, 0.16, 1.67, steel)
      for (const dy of [0.82, 1.27]) box(x, h - dy, z + 2.63, 3.41, 0.07, 0.075, ebony)
      for (let j = 0; j < 6; j++) box(x - 1.65 + j * 0.66, h - 1.25, z + 2.63, 0.09, 1.03, 0.08, steel)
      const dir = x < 0 ? 1 : -1
      for (let i = 0; i < 8; i++) {
        const u = x + dir * (i * 1.85 - 2)
        box(u, h - 0.23, z, 0.56, 0.21, 0.74, steel)
        if (i % 3 === 1) box(u, h - 0.39, z, 0.29, 0.11, 0.29, amber, glow)
      }
      for (const dy of [h, h + 1.4]) box(x + dir * 4, dy, z, 15, 0.26, 1.72, steel)
      for (let i = 0; i < 15; i++) girder(x + dir * 4 - 7.5 + i, h, z + 0.83, 1, 1.4, 0.21, steel)
      if (x < 0) continue
      for (const dx of [-0.45, 0.45]) box(x + dir * 11 + dx, h - 2, z, 0.13, 5, 0.13, steel)
      box(x + dir * 11, h - 4.5, z, 1.7, 1, 0.85, ebony)
      box(x + dir * 11, h - 4.55, z, 1.72, 0.1, 0.87, amber, glow)
      for (const s of [-1, 1]) girder(x, h + 4, z, s * 3, -2.6, 0.17, steel)
    }
    for (const s of [-1, 1]) {
      const mark = new Map([...yard.groups].map(([m, gs]) => [m, gs.length]))
      const x = s * 8
      const towerScale = s < 0 ? 0.48 : 0.77
      cylinders(x, 5, -25, 4.6, 3, 10, 8, steel, metal)
      for (const y of [8, 9.5, 12, 12.5]) {
        cylinders(x, y, -25, 4, 4.3, 0.42, 8, ebony, metal)
        cylinders(x, y + 0.25, -25, 4, 4, 0.13, 8, 0x916745, metal)
      }
      cylinders(x, 10.7, -25, 3.2, 3.44, 2.75, 8, steel, metal)
      cylinders(x, 10.76, -25, 3.5, 3.46, 0.27, 12, 0x9b653f, glow)
      shine(x + (s < 0 ? -1.25 : 0), 10.7 * towerScale, s < 0 ? -23.5 : -21.6, color(0xff7413, 0.32), 8, 2)
      for (let j = 0; j < 13; j++) {
        const a = (j - 6) * 0.25
        box(x + 3.53 * sin(a), 10.74, -25 + 3.53 * cos(a), 0.27, 2.59, 0.38, 0x584c3b, metal, a)
      }
      for (let i = 0; i < 5; i++)
        cylinders(x + rand() * 3 - 1.5, 13, -25, 0.13, 0.072, rand() * 9 + 2, 6, steel, metal)
      for (let i = 0; i < 12; i++) {
        const angle = (i * tau) / 12
        const u = x + sin(angle) * 4.1,
          v = -25 + cos(angle) * 4.1
        cylinders(u, 5, v, 0.14, 0.19, 10.2, 8, i % 3 ? steel : copper, metal)
        for (const dy of [4, 6.3, 9.1]) cylinders(u, dy, v, 0.23, 0.23, 0.21, 8, ebony, metal)
      }
      for (let i = 0; i < 7; i++) {
        const u = x - 3 + i
        box(u, 7.9, -20.6, 0.074, 1.28, 0.074, ebony)
      }
      for (const y of [7.32, 7.88, 8.46]) box(x, y, -20.6, 6.13, 0.061, 0.068, steel)
      box(x, 7.24, -21, 6.21, 0.15, 1.08, steel)
      for (const [m, parts] of yard.groups) {
        for (const g of parts.slice(mark.get(m) ?? 0)) {
          g.scale(1, towerScale, 1)
          if (s < 0) g.translate(-1.25, 0, -1.9)
        }
      }
      // Thin catwalk and safety rails carry the eye along the cliff foot.
      for (let i = 0; i < 14; i++) {
        const u = s * (4.5 + i * 1.15)
        box(u, 4.36, -19.92, 0.077, 1.18, 0.086, steel)
        if (i % 3 === 0) box(u, 3.18, -20.18, 0.16, 1.78, 0.19, ebony)
      }
      box(12 * s, 3.74, -20.41, 15.32, 0.15, 1.17, steel)
      // Deck handrails around the ore crushers and a narrow service ladder.
      for (let j = 0; j < 20; j++) {
        const a = (tau * j) / 20
        box(
          x + (s < 0 ? -1.25 : 0) + 4.26 * sin(a),
          towerScale * 12.7 + 0.46,
          -25 + (s < 0 ? -1.9 : 0) + 4.26 * cos(a),
          0.059,
          1.04,
          0.059,
          steel,
        )
        for (const dy of [0.47, 0.96]) {
          const edge = a + 0.157
          box(
            x + (s < 0 ? -1.25 : 0) + 4.2 * sin(edge),
            towerScale * 12.7 + dy,
            -25 + (s < 0 ? -1.9 : 0) + 4.2 * cos(edge),
            1.37,
            0.052,
            0.054,
            0xbaa48d,
            metal,
            edge,
          )
        }
      }
      for (const u of [-0.31, 0.31]) box(5 * s + u, 5.32, -19.83, 0.056, 3.35, 0.064, steel)
      for (let j = 0; j < 11; j++) box(5 * s, 3.78 + j * 0.3, -19.84, 0.61, 0.056, 0.065, 0xbb9e7c)
      for (const y of [4.22, 4.88]) box(12 * s, y, -19.92, 15.1, 0.072, 0.07, 0xb49d79)
      box(x * 2, 3, -26, 12, 6, 3, ebony)
      box(x * 2, 6, -26, 12, 0.35, 3.4, steel)
    }
    const portal = new Map([...yard.groups].map(([m, gs]) => [m, gs.length]))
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
        if (sign > 0) box(x, 8.94, z, 0.21, 0.86, 0.21, 0xff8b47, glow)
      }
      for (let j = 0; j < 5; j++) box(sign * 0.84, 2.36 + j * 0.73, -23.01, 0.55, 0.062, 0.12, 0xff5921, glow)
      girder(0, 10, -24.61, sign * 4, -1.93, 0.2, ebony)
    }
    box(0, 9.97, -24.31, 1, 0.8, 1, steel)
    box(0, 9.97, -23.7, 0.81, 0.23, 0.3, 0xff2711, glow)
    shine(0, 7.37, -23.44, color(0xff1604, 0.93), 6, 1.8)
    for (let i = 0; i < 11; i++) box(0, 2 + i * 0.45, -23.3, 6.1, 0.37, 0.48, ebony)
    for (const s of [-1, 1]) {
      box(s * 3.4, 4, -23, 0.39, 6, 0.45, 0x8f6552, metal)
      girder(s * 3, 7, -23, -s * 3, 1.3, 0.52, steel)
      for (let i = 0; i < 4; i++)
        girder(s * (1 + i * 0.4), 7.2, -22.62, -s * 0.6, 0.34, 0.12, 0xbf733f, metal)
    }
    for (const [m, parts] of yard.groups) for (const g of parts.slice(portal.get(m) ?? 0)) g.scale(1, 0.74, 1)
  }

  for (const [x, z, w, h, d] of [
    [-4, -3, 3, 1.07, 1.25],
    [5.8, 1.2, 2.8, 1.3, 1.35],
    [-10, 8, 4, 1.28, 1.6],
    [12, 8, 4, 1, 1.4],
    [-18, 1, 2, 1.9, 3],
    [18, 7, 2, 1.24, 3],
    [-16, 17, 2, 2, 3],
    [17, 16, 2, 1.5, 3],
    [-10, -17, 4, 1.38, 2],
    [13, -15, 4, 1.2, 1.51],
    [3, -8, 3, 1.6, 1.5],
    [-6, 18, 3, 1.44, 1.45],
    [13.6, 19, 4, 1.2, 1.4],
  ]) {
    const y = block(x, z, w, h, d)
    if (desert && x === 3) {
      // Split lintel resting on a mound of scree at the foot of the tomb.
      const broken = splitBlock(w, h * 0.51, d, x + z, 0.29)
      yard.add(
        broken
          .rotateZ(-0.31)
          .rotateY(0.21)
          .translate(x, y + 0.73, z),
        sandstone,
        stone,
      )
      for (let j = 0; j < 20; j++) {
        const u = x + cos(j * 2.4) * rand() * 1.43,
          v = z + sin(j * 2.4) * rand()
        const size = 0.37 + 0.86 * rand()
        yard.add(
          lode(u, height(u, v) - 0.12, v, size * 0.84, size * 1.01, size * 0.83, 7, 3, 0.48),
          clay,
          stone,
        )
      }
    } else if (desert && x > 0) {
      // Broken drum and half sunken cornice, with the original cover footprint.
      const axis = new T.CylinderGeometry(h * 0.53, h * 0.64, w, 12, 4)
        .rotateZ(Math.PI * 0.526)
        .rotateY(0.13 * sin(z))
      const p = axis.attributes.position
      for (let j = 0; j < p.count; j++) {
        const u = p.getX(j),
          v = p.getY(j),
          q = p.getZ(j)
        p.setX(j, u + 0.095 * cos(v * 12 + q * 4))
      }
      axis.computeVertexNormals()
      yard.add(axis.translate(x, y + h * 0.37, z), clay, stone)
      for (let i = 0; i < 12; i++) {
        const u = x + (rand() - 0.5) * (w + 0.66),
          v = z + (rand() - 0.5) * (d + 1.6),
          s = 0.17 + rand() * 0.34
        yard.add(lode(u, height(u, v) - 0.14, v, s * 1.41, s, s, 6, 2, 0.43), i % 2 ? sandstone : clay, stone)
      }
      const cap = splitBlock(0.49, 1.34, 1.48, x + z, 0.17)
      yard.add(
        cap
          .rotateZ(-0.32)
          .rotateY(0.11)
          .translate(x - w * 0.41, y + 0.45, z),
        sandstone,
        stone,
      )
    } else if (desert) {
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
          0.147 * sin(i + x),
        )
      box(x, y + h - 0.18, z, w, 0.09, d + 0.23, copper, stone)
      for (let i = -2; i <= 2; i++)
        girder(x + i * 0.35 - 0.18, y + 0.1, z + d * 0.5 + 0.05, 0.25, h * 0.53, 0.07, copper, stone)
    } else {
      box(x, y + h * 0.5 - 0.28, z, w, h + 0.48, d, cap ? ivory : steel, cap ? blockMat : metal)
      for (const edge of [-1, 1]) {
        const v = z + edge * (d * 0.5 + 0.022)
        if (mine) {
          box(x, y + h * 0.43, v, w * 0.41, h * 0.55, 0.13, ebony)
          for (let j = 0; j < 6; j++)
            box(x, y + h * (0.25 + 0.064 * j), v + edge * 0.061, w * 0.31, 0.039, 0.07, steel)
        } else {
          for (let j = 0; j < 6; j++)
            girder(x + w * (j - 3) * 0.11, y + 0.07, v, 0.25, h * 0.65, 0.09, j % 2 ? steel : ebony)
        }
      }
      box(x, y + h - 0.26, z, w + 0.03, 0.12, d + 0.06, cap ? gold : ebony)
      for (const s of [-1, 1]) {
        box(x + s * w * 0.44, y + h * 0.5, z, 0.15, h + 0.04, d + 0.13, cap ? gold : ebony)
        box(x + s * w * 0.32, y + h * 0.52, z, 0.32, 0.07, d + 0.04, amber, glow)
      }
    }
  }

  // One instanced draw for scattered scree. Debris fans out from cover and
  // pulverized vehicle parts, with smaller chips reaching the center lanes.
  const splinter = new T.OctahedronGeometry(0.625)
  const facets = splinter.attributes.position
  const faceColor = new T.BufferAttribute(new Float32Array(facets.count * 3), 3)
  for (let i = 0; i < facets.count; i++) {
    const value = 0.67 + facets.getY(i) * 0.53
    faceColor.setXYZ(i, value, value, value)
    const u = facets.getX(i),
      v = facets.getY(i),
      w = facets.getZ(i)
    facets.setXYZ(i, u + v * 0.21, v * (0.71 + u * 0.37), w + u * v)
  }
  splinter.computeVertexNormals()
  splinter.setAttribute('color', faceColor)
  const fragments = new T.InstancedMesh(splinter, rubbleMat, 875)
  const pebble = new T.Object3D()
  for (let i = 0; i < fragments.count; i++) {
    const wall = cover[i % cover.length]
    const grouped = i >= (desert ? 625 : 480)
    const front = desert && i < 155
    const spread = rand() - 0.5
    const x = front ? spread * 12 : grouped ? wall.x + spread * (wall.w + 3.3) : spread * 48
    const z = front
      ? 8.5 + sin(x * 1.19) * 1.4 + (rand() - 0.5) * 3
      : grouped
        ? wall.z + (rand() - 0.5) * (wall.d + 3.3)
        : rand() * 48 - 24
    const s = (0.033 + rand() ** 4 * (grouped ? 0.82 : 0.28)) * (x > 0 && x < 9 && z > 8 ? 0.34 : 1)
    const tint = mine ? 0x594d45 : desert ? (rand() < 0.52 ? clay : sandstone) : rand() < 0.45 ? ivory : steel
    pebble.scale.set(s * (1 + rand() * 0.72), s * (0.29 + rand() * 0.37), s * 0.74)
    pebble.rotation.set(rand() * 0.49, rand() * tau, rand() * 0.49)
    pebble.position.set(x, height(x, z), z)
    pebble.updateMatrix()
    fragments.setMatrixAt(i, pebble.matrix)
    fragments.setColorAt(i, color(tint, 0.39 + rand() * 0.8))
  }
  fragments.receiveShadow = true
  fragments.castShadow = desert
  scene.add(fragments)

  // Pre-bake contact darkening and local fire spill into terrain colours.
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i),
      r = hypot(x, z)
    const y = height(x, z) + (r > 27 ? min(44, r - 27) * (0.09 + sin(x * 0.27 + cos(z * 0.24)) * 0.06) : 0)
    points.setY(i, y)
    let ao = 1
    for (const b of cover) {
      const d = max(Math.abs(x - b.x) - b.w * 0.5, Math.abs(z - b.z) - b.d * 0.5)
      ao = min(ao, 0.14 + 0.86 * T.MathUtils.smoothstep(d, 0, 1.7))
    }
    const c = color(
      cap ? 0x5e595a : desert ? 0xc69f71 : 0x5f6568,
      ao * (0.97 + 0.16 * cos(x + sin(z * 0.67)) + 0.09 * sin(x * 4 + z)),
    )
    for (const l of lights) {
      const intensity = 1 / (1 + 0.37 * ((x - l.x) ** 2 + (z - l.z) ** 2))
      c.r += l.c.r * intensity
      c.g += l.c.g * intensity
      c.b += l.c.b * intensity
    }
    if (cap) {
      const wear = field[(Math.floor(x * 6.1) & 511) + 512 * (Math.floor(z * 7.1) & 511)]
      c.multiplyScalar(0.86 + wear * 1.03)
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
    if (!cap) {
      const { position, uv } = ground.attributes
      const u = position.getX(i),
        v = position.getZ(i)
      uv.setXY(i, u / 4.4 + sin(v * 0.41) * 0.14, v / 5.6 + sin(u * 0.52) * 0.072 + cos(v * 0.28) * 0.11)
    }
  }
  // Preserve horizontal strata on east/west cliff faces and tapered pylons.
  for (const [mat, parts] of yard.groups) {
    if (mat === land || mat === glow) continue
    for (const g of parts) {
      const ox = rand(),
        oy = rand()
      const { normal, position, uv, color } = g.attributes
      for (let i = 0; i < position.count; i++) {
        const ax = Math.abs(normal.getX(i)),
          ay = Math.abs(normal.getY(i)),
          az = Math.abs(normal.getZ(i))
        if (!g.userData.wrap && max(ax, az) > ay) {
          const u = ax > az ? position.getZ(i) : position.getX(i)
          const v = position.getY(i)
          const scale = mine && mat === stone ? 4.2 + ox * 3.6 : mat === metal ? 2.8 : 2.8 + oy * 2.7
          uv.setXY(
            i,
            u / scale + ox,
            (v + (mine ? sin(u * 0.7 + sin(v * 0.27)) * 0.56 : u * (ox - 0.5) * 0.51)) / scale + oy,
          )
        }
        const x = position.getX(i),
          y = position.getY(i),
          z = position.getZ(i)
        let dark = 0.28 + 0.72 * T.MathUtils.smoothstep(y - height(x, z), 0, desert ? 1.78 : 2.7)
        if (desert && z < -35 && normal.getX(i) > 0.15) dark *= 0.48
        color.setXYZ(i, color.getX(i) * dark, color.getY(i) * dark, color.getZ(i) * dark)
      }
    }
  }
  const world = yard.finish()
  for (const m of world.children) {
    if ((m as T.Mesh).material === shipMetal) (m as T.Mesh).material = metal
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
      map: smoke,
      color: cap ? 0xff8333 : desert ? 0xdbba84 : 0xba997f,
      size: cap ? 0.069 : 0.043,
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
  return { height, cover, update, shuttle, grid }
}
