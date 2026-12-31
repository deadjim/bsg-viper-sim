import { addEngines } from './viper/engines'
import { addPlanes } from './viper/planes'
import { addFuselage, addFairing } from './viper/fuselage'
import * as T from 'three'
import { Yard, metal, glow, dark, grey, amber, ruby, light, enamel, chrome, satin, rng, rod, halo } from './yard'
export { Yard, metal, glow, dark, grey, cyan, amber, ruby, rng, halo } from './yard'

export function makeViper(parked: true): { ship: T.Group; openCanopy: (angle: number) => void }
export function makeViper(parked?: false): ReturnType<typeof powerUp>
export function makeViper(parked = false) {
  const b = new Yard(5)
  const lid = parked ? new Yard(5) : b
  addFuselage(b, lid, parked)
  const engines = addEngines(b, parked)
  addPlanes(b, parked)
  // Short spans here are structural (lip, inlet and duct returns).
  // Keep the terrain detail filter from dropping them as small trim.
  const ship = b.finish(false)
  ship.name = 'Colonial Viper Mk I'
  const fairing = new Yard(5)
  addFairing(fairing)
  const shroud = fairing.finish(false)
  shroud.position.z = -0.151
  ship.add(shroud)
  if (!parked) return powerUp(ship, engines)

  const hinge = new T.Group()
  const cover = lid.finish(false)
  hinge.position.set(0, 0.46, -0.86)
  cover.position.copy(hinge.position).negate()
  hinge.add(cover)
  ship.add(hinge)
  ship.traverse((part) => {
    if (part instanceof T.Mesh) {
      part.castShadow = !part.material.transparent
      part.receiveShadow = true
    }
  })
  function openCanopy(angle: number) {
    hinge.rotation.x = angle
    shroud.scale.z = 1 - Math.sin(angle) * 1.04
  }
  return { ship, openCanopy }
}

function powerUp(ship: T.Group, engines: number[][]) {
  // Integrate a Gaussian intensity profile across the projected plume,
  // widening the outer sheath and fading it independently from the core.
  const exhaust = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, boost: { value: 0 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 jet;
      void main(){
        jet = vec2(2.*uv.x-1., uv.y);
        vec4 eye = modelViewMatrix * vec4(0.,0.,jet.y,1.);
        vec3 lateral = cross(modelViewMatrix[2].xyz,eye.xyz);
        lateral /= max(length(lateral), .0001);
        eye.xyz += jet.x * lateral * (.675 + .22*jet.y);
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying vec2 jet;
      uniform float time;
      uniform float boost;
      void main(){
        float d = jet.y;
        float x = jet.x + .021*d*sin(41.*d-21.*time);
        float pressure = .88+.12*cos(25.*d-8.*time);
        float hot = exp(-10.*x*x) * pressure;
        float haze = exp(-4.8*x*x) * (1.-smoothstep(.78,1.,abs(x)));
        float fade = pow(max(0.,1.-d),1.81);
        vec3 color = hot*vec3(.046,.437,2.89) + haze*vec3(.003,.078,.566);
        gl_FragColor = vec4(color*(1.+boost*1.8),fade);
      }
    `,
  })
  exhaust.forceSinglePass = true
  const plumes = engines.map(([x, y]) => {
    const core = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 6), exhaust)
    core.frustumCulled = false
    core.position.set(x, y, 4)
    const flare = halo(new T.Color(0.003, 0.034, 0.32), 3)
    flare.position.set(x, y, 4.22)
    ship.add(core, flare)
    return { core, flare }
  })
  return { ship, plumes, exhaust }
}

export function makeRaider() {
  const b = new Yard(13.5)
  const soot = 0x12151b,
    steel = 0x979899,
    pearl = 0xd1d0cb
  // Heights follow the convex armored skin. Break the crescent at the
  // gun trenches, so the guns stand proud between the two curved shells.
  const crown = (x: number, z: number) => {
    // Step the leading lip back across each gun recess, and carry a
    // shallow double curvature from that lip into a high shoulder.
    const wing = x > 7
    const lip = wing ? -5.55 + 0.415 * (x - 7.28) + 0.151 * (x - 7.28) ** 2 : -6.71 + 0.0407 * (x - 1.71) ** 2
    const chord = Math.max(0.001, (z - lip) / (6.5 - lip))
    const arch = Math.max(0.01, 4 * chord * (1 - chord)) ** 0.92
    const rise = wing ? 1.39 - 0.077 * (x - 7.25) ** 2 : 1.82 - 0.067 * (x - 4.04) ** 2
    return 0.048 + arch * rise
  }
  type Station = [z: number, inner: number, outer: number]
  const inner: Station[] = [
    [-6.71, 1.86, 2.11],
    [-6.56, 1.74, 3.84],
    [-6.18, 1.73, 5.35],
    [-5.86, 1.71, 6.14],
    [-5.57, 1.68, 6.17],
    [-5.05, 1.63, 6.21],
    [-4.3, 1.56, 6.25],
    [-3.3, 1.59, 6.33],
    [-2.3, 1.58, 6.38],
    [-1.21, 1.5, 6.44],
    [0, 1.47, 6.47],
    [1.03, 1.46, 6.49],
    [2, 1.47, 6.55],
    [3.9, 1.58, 6.61],
    [4.7, 1.7, 6.56],
    [5.23, 1.74, 5.93],
    [6.3, 1.84, 4.55],
  ]
  const outer: Station[] = [
    [-5.52, 7.28, 7.45],
    [-5.16, 7.29, 8.09],
    [-4.65, 7.31, 8.69],
    [-3.94, 7.31, 9.47],
    [-2.91, 7.33, 10.21],
    [-1.98, 7.35, 10.65],
    [-0.61, 7.34, 10.94],
    [0.79, 7.31, 10.92],
    [1.78, 7.28, 10.51],
    [2.92, 7.2, 9.76],
    [3.81, 7.15, 8.91],
    [4.6, 7.09, 7.83],
    [4.96, 7.07, 7.17],
  ]

  for (const sign of [-1, 1]) {
    // Variable cross-section, from the deep vertical slot wall
    // across the dome to the thin seam around the leading edge.
    function cheek(stations: Station[], stripe: boolean) {
      const vertices: number[] = [],
        indices: number[] = []
      const bands = [0, 0.06, 0.17, 0.31, 0.49, 0.62, 0.75, 0.83, 0.88, 0.93, 0.96, 1]
      const n = bands.length * 2
      for (const [z, x0, x1] of stations) {
        const offset = vertices.length / 3
        for (const side of [1, -1]) {
          for (const t of side === 1 ? bands : [...bands].reverse()) {
            const x = x0 + (x1 - x0) * t
            const bevel = stripe && t > 0.88 ? (t - 0.88) * 1.96 : 0
            const h = (side === 1 ? 1 : 0.61) * Math.max(0.046, crown(x, z) - bevel)
            vertices.push(sign * x, side * h, z)
            if (side === 1 && t === 1 && (stripe || z < -5.85)) vertices[vertices.length - 2] = 0.048
            if (side < 0 && t === 1 && (stripe || z < -5.85)) vertices[vertices.length - 2] = -0.039
          }
        }
        const face = (a: number, c: number, d: number) =>
          sign > 0 ? indices.push(a, c, d) : indices.push(a, d, c)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          if (offset) {
            face(offset - n + i, offset + i, offset + j)
            face(offset - n + i, offset + j, offset - n + j)
          }
          if (i > 0 && j > 0) {
            if (!offset) face(0, i, j)
            if (offset === (stations.length - 1) * n) face(offset, offset + j, offset + i)
          }
        }
      }
      const surface = new T.BufferGeometry()
      surface.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      surface.setIndex(indices)
      const finish = stripe ? satin : chrome
      b.add(surface, pearl, finish)
      // Darken the recess under the bridge and inside both gun channels.
      const plates = b.groups.get(finish)!.at(-1)!
      const { position: p, color, normal } = plates.attributes
      for (let i = 0; i < p.count; i++) {
        const x = Math.abs(p.getX(i)),
          z = p.getZ(i)
        // Smooth within each shell but retain the crisp edge of the trench.
        if (normal.getY(i) > 0.73 && (!stripe || x < 10.47)) {
          const dx = (crown(x - 0.01, z) - crown(x + 0.01, z)) / 0.02
          const dz = (crown(x, z - 0.01) - crown(x, z + 0.01)) / 0.02
          const n = Math.hypot(1, dx, dz)
          normal.setXYZ(i, (sign * dx) / n, 1 / n, dz / n)
        }
        const occlusion =
          0.92 * Math.exp(-3.6 * (x - 6.83) ** 2) + 0.84 * Math.exp(-1.6 * (x - 2) ** 2 - 0.027 * z * z)
        const gain =
          (1 - occlusion) *
          (1 - 0.62 * T.MathUtils.smoothstep(x, 10.12, 10.69)) *
          (0.63 + 0.31 * Math.exp(-0.29 * (z + 2.71) ** 2) + 0.06 * Math.cos(x * 2.7 + z * 0.2))
        color.setXYZ(i, color.getX(i) * gain, color.getY(i) * gain, color.getZ(i) * gain)
      }
    }
    cheek(inner, false)
    cheek(outer, true)
    // Black tapering livery and a vermilion pinstripe, following skin curvature.
    function ribbon(
      z0: number,
      z1: number,
      lo: (z: number) => number,
      hi: (z: number) => number,
      color: number,
      dy: number
    ) {
      const vertices: number[] = [],
        indices: number[] = []
      for (let i = 0; i <= 28; i++) {
        const z = T.MathUtils.lerp(z0, z1, i / 28)
        for (const x of [lo(z), hi(z)]) vertices.push(sign * x, crown(x, z) + dy, z)
        const k = 2 * i
        if (i)
          indices.push(
            ...(sign > 0 ? [k - 2, k, k + 1, k - 2, k + 1, k - 1] : [k - 2, k + 1, k, k - 2, k - 1, k + 1])
          )
      }
      const strip = new T.BufferGeometry()
      strip.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      strip.setIndex(indices)
      b.add(strip, color, enamel)
    }
    const boundary = (z: number) => 7.78 + 0.074 * (z + 4.76)
    const lip = (z: number) => 7.94 + 0.205 * (z + 4.76)
    ribbon(
      -4.88,
      2.74,
      (z) => boundary(z) - 0.048,
      (z) => lip(z) + 0.048,
      0xba3d25,
      0.009
    )
    ribbon(-4.82, 2.65, boundary, lip, soot, 0.023)
    ribbon(
      -6.07,
      3.44,
      (z) => 4.34 + 0.062 * z,
      (z) => 4.39 + 0.062 * z,
      0x666464,
      0.021
    )
    const contour = (x0: number, z0: number, x1: number, z1: number, r: number, color: number) => {
      rod(b, [x0 * sign, crown(x0, z0) + 0.026, z0], [x1 * sign, crown(x1, z1) + 0.026, z1], r, color, enamel)
    }
    // Stencilled rings follow the skin, including the bowed outer edge.
    // Draw the outlines as thin ribbons, without raised rod sides.
    for (const size of [1, 0.66]) {
      const pts = [
        [0, -0.79],
        [0.39, -0.26],
        [0.39, 0.26],
        [0, 0.79],
        [-0.39, 0.26],
        [-0.39, -0.26],
      ]
      const trace: number[] = []
      const point = (i: number, k: number) => {
        const [u, v] = pts[i % pts.length]
        const x = 9.92 + u * (size + 0.073 * k),
          z = -0.7 + v * (size + 0.057 * k)
        return [x * sign, crown(x, z) + 0.008, z]
      }
      for (let i = 0; i < pts.length; i++) {
        const a = point(i, 1),
          b = point(i, -1),
          c = point(i + 1, 1),
          d = point(i + 1, -1)
        if (sign === 1) trace.push(...a, ...b, ...c, ...b, ...d, ...c)
        else trace.push(...a, ...c, ...b, ...b, ...c, ...d)
      }
      const stencil = new T.BufferGeometry()
      stencil.setAttribute('position', new T.Float32BufferAttribute(trace, 3))
      b.add(stencil, 0x225644, enamel)
    }
    for (const x of [5.24, 5.69, 7.57]) {
      for (const z of [-1.18, 1.56]) {
        const y = crown(x, z)
        b.box(x * sign, y + 0.01, z, 0.28, 0.057, 0.48, grey)
        b.box(x * sign, y + 0.044, z, 0.23, 0.072, 0.36, light, chrome)
      }
    }
    for (let i = 0; i < 6; i++) contour(5.5, 2.09 + i * 0.32, 5.52, 2.23 + i * 0.32, 0.08, steel)
    contour(6, 1.23, 6.53, 1.74, 0.033, dark)
    // Recessed longitudinal dark channel, linked at the back.
    const x = 6.87 * sign
    b.loft(
      [
        [-3.6, 0.94, 0.36, 0, x],
        [-1.1, 1.24, 0.8, 0, x],
        [3.91, 1.7, 0.96, 0, x],
        [4.63, 1.51, 0.49, 0, x],
      ],
      soot
    )
    b.tube(x, 0.28, -0.65, 0.217, 6.68, dark)
    b.tube(x, 0.296, -3.1, 0.302, 1.81, steel, chrome, 0.25)
    b.tube(x, 0.296, -4.07, 0.269, 0.35, dark, metal, 0.328)
    for (let i = 0; i < 5; i++) b.tube(x, 0.296, -3.95 + i * 0.19, 0.332, 0.054, light, chrome)
    b.tube(x, 0.296, -4.88, 0.115, 1.45, dark)
    b.tube(x, 0.296, -5.56, 0.146, 0.36, steel, chrome)
    b.tube(x, 0.296, -5.75, 0.098, 0.045, ruby, glow)
    for (let i = 0; i < 7; i++) b.box(x, 0.413, -1.66 + i * 0.65, 0.88, 0.18, 0.18, grey)

    // Engine decks, stepped exhaust shutters, and twin glowing rear ports.
    const bay = sign * 3.69
    b.loft(
      [
        [3.36, 4.54, 1.43, 0.21, bay],
        [4.2, 4.42, 2, 0.11, bay],
        [6.61, 3.72, 1.43, 0.09, bay],
      ],
      steel,
      chrome
    )
    for (let j = 0; j < 4; j++) {
      const z = 4.32 + j * 0.59
      b.loft(
        [
          [z, 4.22 - j * 0.1, 2.12 - j * 0.13, 0.11, bay],
          [z + 0.36, 4.17 - j * 0.1, 1.98 - j * 0.13, 0.12, bay],
        ],
        pearl,
        chrome
      )
    }
    b.box(bay, 0.13, 6.63, 3.71, 1.53, 0.42, dark)
    b.box(bay, 0.13, 6.86, 3.39, 0.97, 0.13, soot)
    for (let j = -1; j <= 1; j++) b.box(bay, 0.13 + j * 0.24, 6.94, 3.2, 0.145, 0.19, amber, glow)
    // Twin spherical weapon blisters and exposed engine couplers.
    const bx = sign * 1.72
    b.add(new T.CylinderGeometry(0.77, 0.84, 0.32, 20).translate(bx, 1.85, 2.13), grey)
    b.add(new T.SphereGeometry(0.761, 32, 16).scale(1, 0.75, 1).translate(bx, 2, 2.13), pearl, chrome)
    b.add(new T.CylinderGeometry(0.39, 0.42, 0.084, 18).translate(bx, 2.51, 2.13), dark)
    b.add(new T.CylinderGeometry(0.25, 0.28, 0.09, 18).translate(bx, 2.53, 2.13), steel, chrome)
    b.tube(bx, 1.93, 3.21, 0.184, 1.49, dark)
    for (let j = 0; j < 7; j++) b.tube(bx, 1.93, 2.7 + j * 0.17, 0.237, 0.068, steel, chrome)
  }

  b.loft(
    [
      [-6.93, 4.27, 0.79, 0.03],
      [-6.32, 4.49, 1.23, 0.16],
      [-3.64, 5.47, 2.53, 0.31],
      [-1.52, 5.87, 3.41, 0.44],
      [1.21, 5.44, 3.32, 0.4],
      [4.56, 5.12, 2.93, 0.14],
      [6.32, 4.69, 1.39, 0.05],
    ],
    steel,
    chrome
  )
  // Inset black trapezoid across the sloping front of the raised bridge.
  b.loft(
    [
      [-6.46, 3.33, 0.43, 0.71],
      [-2.41, 4.9, 1.78, 1.53],
      [-1.88, 4.78, 1.69, 1.54],
    ],
    0x101219
  )
  for (let i = 0; i < 10; i++) {
    const t = i / 10
    const height = 1.005 + 1.487 * t,
      z = -6.24 + 4.05 * t,
      width = 3.28 + t * 1.28
    if (i < 7) {
      b.box(0, height, z, width, 0.076, 0.164, 0x18191e)
      b.box(0, height + 0.032, z - 0.074, width, 0.017, 0.044, 0x4c4b4b)
    } else {
      // Deep overlapping visors above the smoked, subdivided windscreen.
      b.box(0, height - 0.019, z, width, 0.149, 0.327, 0x252629)
      b.add(
        new T.BoxGeometry(width, 0.053, 0.252).rotateX(-0.25).translate(0, height + 0.086, z - 0.115),
        steel,
        enamel
      )
      b.box(0, height + 0.059, z - 0.233, width, 0.044, 0.054, light)
    }
  }
  for (const u of [-1, -0.37, 0.37, 1])
    rod(b, [u * 1.53, 0.971, -6.46], [u * 2.26, 2.56, -2.31], 0.064, pearl, enamel)
  for (const s of [-1, 1]) {
    b.loft(
      [
        [-6.49, 0.36, 0.48, 0.496, s * 1.735],
        [-5.72, 0.53, 0.72, 0.686, s * 1.83],
        [-3.8, 0.85, 1.13, 1.219, s * 2.202],
        [-3.61, 0.984, 1.27, 1.327, s * 2.32],
        [-2.36, 1.021, 1.14, 1.845, s * 2.33],
        [-1.14, 0.78, 1.07, 1.84, s * 2.36],
      ],
      steel,
      enamel
    )
    b.tube(s * 1.86, 0.025, -6.915, 0.158, 0.205, soot)
    b.tube(s * 1.86, 0.025, -7.016, 0.084, 0.041, grey, chrome)
    b.tube(s * 1.86, 0.025, -7.044, 0.058, 0.025, dark)
    b.tube(s * 1.15, 2.24, -0.49, 0.24, 2.39, grey, chrome)
    for (let i = 0; i < 5; i++) b.box(s * 1.94, 2.17, -1.81 + i * 0.48, 0.68, 0.31, 0.32, steel, chrome)
    for (let i = 0; i < 6; i++) b.box(s * (0.22 + 0.24 * i), 2.37, -1.95, 0.19, 0.16, 0.64, light, chrome)
  }
  const fittings = rng(657)
  // Plumbing under the armored upper engine shroud.
  for (const side of [-1, 1]) {
    const x = side * 1.23
    b.box(x, 2.24, 0.02, 0.92, 0.39, 3.16, 0x242324)
    b.tube(x, 2.44, 0.21, 0.143, 2.83, steel)
    for (let k = 0; k < 7; k++) {
      b.tube(x, 2.44, -0.68 + k * 0.307, 0.186, 0.083, k % 2 ? grey : light)
      const z = -1.25 + k * 0.368
      const height = 0.08 + fittings() * 0.14
      b.box(side * 1.54, 2.44, z, 0.153, height, 0.24, k % 3 ? steel : grey)
      if (fittings() > 0.52) b.box(side * 1.54, 2.455 + height / 2, z, 0.092, 0.069, 0.138, dark)
      if (k % 2 === 0) {
        rod(b, [side * 1.69, 2.29, z + 0.18], [x, 2.612, z], 0.048, steel, chrome)
        b.box(x, 2.599, z, 0.144, 0.092, 0.119, k % 4 ? grey : light)
      }
    }
    rod(b, [side * 0.83, 2.54, -0.81], [side * 0.83, 2.54, 2.02], 0.076, 0x4e4b49)
    rod(b, [side * 0.83, 2.54, 2.02], [side * 0.83, 1.64, 3.43], 0.076, 0x4e4b49)
    const u = side * 3.07
    b.add(new T.CylinderGeometry(0.34, 0.41, 0.17, 18).translate(u, 1.589, 2.39), dark)
    b.add(new T.CylinderGeometry(0.274, 0.274, 0.097, 18).translate(u, 1.702, 2.39), light, chrome)
    b.add(new T.CylinderGeometry(0.17, 0.2, 0.06, 18).translate(u, 1.772, 2.39), grey)
  }
  b.box(0, 2.13, 0.39, 1.76, 0.39, 3.85, dark)
  b.box(0, 2.48, 0.76, 1.56, 0.24, 2.61, dark)
  for (let k = 0; k < 9; k++) b.box(0, 2.61, 0.42 + k * 0.18, 1.39, 0.104, 0.112, k % 3 ? 0x646569 : steel)
  b.box(0, 2.61, -0.316, 0.93, 0.162, 0.91, grey)
  for (let k = -2; k <= 2; k++) b.box(k * 0.15, 2.7, -0.376, 0.067, 0.051, 0.7, dark)
  for (let j = -3; j <= 3; j++) b.box(j * 0.24, 2.39, 0.51, 0.172, 0.19, 3.26, j % 2 ? steel : grey, chrome)
  b.box(0, 0.08, -6.938, 3.45, 0.617, 0.157, soot)
  b.box(0, 0.1, -7.028, 3.25, 0.108, 0.035, 0xb90003, glow)
  b.box(0, 0.449, -6.91, 3.67, 0.141, 0.444, grey, enamel)
  b.box(0, -0.386, -6.81, 2.15, 0.29, 0.435, steel, enamel)
  for (let i = -2; i <= 2; i++) b.box(i * 0.31, -0.552, -6.53, 0.218, 0.36, 0.69, grey)
  const ship = b.finish()
  const eye = new T.Group()
  eye.name = 'scanner'
  eye.position.set(0, 0.106, -7.066)
  const lightCore = new T.Mesh(
    new T.PlaneGeometry(0.093, 0.059),
    new T.MeshBasicMaterial({
      color: new T.Color(6, 0.13, 0.005),
      side: T.DoubleSide,
    })
  )
  const scannerGlow = halo(new T.Color(1.71, 0.008, 0.002), 0.343, 0.236)
  scannerGlow.position.z = -0.037
  eye.add(lightCore, scannerGlow)
  eye.scale.set(5.7, 2.4, 1)
  ship.add(eye)
  return ship
}


export function makeBasestar() {
  const b = new Yard(96),
    random = rng(148)
  const disc = (y: number, r: number, r2: number, h: number, paint: number) =>
    b.add(new T.CylinderGeometry(r, r2, h, 72).translate(0, y, 0), paint)
  disc(0, 178, 178, 199, dark)
  for (let i = -3; i <= 3; i++) disc(i * 22, 204, 204, 10, grey)
  for (const s of [-1, 1]) {
    disc(137 * s, s > 0 ? 550 : 226, s > 0 ? 226 : 550, 137, grey)
    disc(206 * s, 554, 554, 28, dark)
    disc(231 * s, s > 0 ? 428 : 551, s > 0 ? 551 : 428, 41, light)
    for (let j = 0; j < 6; j++) disc((253 + 13 * j) * s, 412 - 48 * j, 412 - 48 * j, 16, j % 2 ? grey : light)
    for (let i = 0; i < 250; i++) {
      const a = (i / 250) * Math.PI * 2
      const r = 551
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      b.box(x, s * 206, z, 11, random() * 24 + 4, 13, grey, metal, a)
      if (i % 3) b.box(x, s * 206, z, 7, 5, 16, i % 5 ? amber : ruby, glow, a)
    }
  }
  return b.finish()
}
