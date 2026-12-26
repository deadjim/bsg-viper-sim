import * as T from 'three'

function enamel() {
  const panel = document.createElement('canvas')
  panel.width = 1024
  panel.height = 1024
  const c = panel.getContext('2d')!
  c.fillStyle = '#e5ded2'
  c.fillRect(0, 0, 1024, 1024)
  c.fillStyle = '#514e49'
  c.fillRect(0, 0, 1024, 48)

  // Streaks, scratches, and shadows inside the shoulder recesses.
  let seed = 923
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = i % 2 ? '#ffffff16' : '#24180712'
    c.fillRect(random() * 1024, random() * 1024, random() * 5, random() * 36)
  }
  for (const side of [-1, 1]) {
    const x = 512 + side * 350
    const relief = c.createLinearGradient(x - 52 * side, 0, x + 94 * side, 0)
    relief.addColorStop(0, '#211e1c00')
    relief.addColorStop(0.34, '#251e17cf')
    relief.addColorStop(0.56, '#39383290')
    relief.addColorStop(0.6, '#ffffffa6')
    relief.addColorStop(0.75, '#ffffff00')
    relief.addColorStop(1, '#322a2000')
    c.fillStyle = relief
    c.fillRect(x - 52 * side, 0, 146 * side, 1024)
    c.fillStyle = '#211e1b'
    c.fillRect(x, 0, 7 * side, 1024)
    for (let y = 64; y < 1024; y += 50) c.fillRect(x - 12 * side, y, 7 * side, 6)
    c.fillStyle = '#fffd'
    c.fillRect(x + 8 * side, 0, 6 * side, 1024)
  }
  for (const y of [48, 355, 670, 816]) {
    c.fillStyle = '#4a4846'
    c.fillRect(0, y, 1024, 6)
    for (const side of [-1, 1])
      for (const x of [206, 280, 458]) c.fillRect(512 + side * x, y + 15, 6 * side, 6)
    c.fillStyle = '#fffc'
    c.fillRect(0, y + 6, 1024, 4)
  }
  const map = new T.CanvasTexture(panel)
  map.colorSpace = T.SRGBColorSpace
  map.flipY = false
  map.anisotropy = 8
  return map
}

export function cowling() {
  // Each chine runs in one straight line between the tip and the dash.
  // All offsets, even recess depth, taper in proportion to the half-width.
  const profile = [
    [0, 0],
    [0.57, 0],
    [0.63, -0.014],
    [0.68, -0.04],
    [0.73, -0.035],
    [0.76, 0],
    [0.84, 0.008],
    [0.93, -0.005],
    [1, -0.034],
    [1.14, -0.092], // extra margin for analytic edge coverage
  ]
  const cross = [...profile.slice(1).reverse().map(([x, y]) => [-x, y]), ...profile]
  const positions: number[] = [],
    uv: number[] = [],
    index: number[] = []
  const tipWidth = 99, baseWidth = 250
  for (const [z, width, height] of [[-4950, tipWidth, -220], [-770, baseWidth, -290]]) {
    for (const [i, [x, y]] of cross.entries()) {
      const n = positions.length / 3, j = n - cross.length
      positions.push(x * width, height + y * width, z)
      // Interpolate the numerator and denominator independently. Interpolating
      // normalized U here would shear the paint at every triangle diagonal.
      uv.push(x * width, width)
      if (i && j >= 0) index.push(j - 1, n - 1, n, j - 1, n, j)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const material = new T.MeshStandardMaterial({
    map: enamel(),
    roughness: 0.88,
    metalness: 0.32,
    transparent: true,
    depthWrite: false,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      float u = vMapUv.x / vMapUv.y;
      float v = (vMapUv.y - ${tipWidth.toFixed(1)}) / ${(baseWidth - tipWidth).toFixed(1)};
      vec3 paint = texture2D(map, vec2(.5 + .5*u, v)).rgb;
      float pixel = fwidth(u);
      float stripe = 1. - smoothstep(.33 - .6*pixel, .33 + .6*pixel, abs(u));
      stripe *= smoothstep(.05 - .5*fwidth(v), .05 + .5*fwidth(v), v);
      diffuseColor.rgb *= paint * mix(vec3(1.), vec3(.68,.04,.018), stripe);
      diffuseColor.a *= 1. - smoothstep(1. - .65*pixel, 1. + .65*pixel, abs(u));
    `)
  }
  return new T.Mesh(geo, material)
}
