import * as T from 'three'
import type { Battle } from './battle'
import type { createCenturion } from './centurion'

function spacing(game: Battle) {
  const mesh = game.terrain as typeof game.terrain & { grid?: number }
  return 74 / (mesh.grid ?? (game.planet === 'kobol' ? 116 : 84))
}

// Match each foot to the actual floor triangle instead of a point on the
// continuous height function. Cache samples as the patrol traverses the map.
export function contactHeight(game: Battle) {
  const size = spacing(game)
  const values = new Float32Array(128 * 128).fill(NaN)
  function sample(i: number, j: number) {
    const index = i + 64 + (j + 64) * 128
    if (Number.isNaN(values[index])) values[index] = game.terrain.height(i * size, j * size)
    return values[index]
  }
  return (x: number, z: number) => {
    const i = Math.floor(x / size),
      j = Math.floor(z / size)
    const u = x / size - i,
      v = z / size - j
    const b = sample(i + 1, j),
      c = sample(i, j + 1)
    return u + v <= 1
      ? (1 - u - v) * sample(i, j) + u * b + v * c
      : (u + v - 1) * sample(i + 1, j + 1) + (1 - v) * b + (1 - u) * c
  }
}

// A small patch of terrain receives a projection of the moving skeleton.
// Project the terrain towards the sun in the same plane as each capsule. A
// single union gives the overlap one opacity without touching the static atlas.
export function cast(scene: T.Scene, game: Battle, actor: ReturnType<typeof createCenturion>) {
  const desert = game.planet === 'kobol'
  const light = scene.children.find((o) => o instanceof T.DirectionalLight && o.castShadow)!
  const sun = new T.Vector2(-light.position.x, -light.position.z).multiplyScalar(1 / light.position.y)
  const { root, body, head, sides, weapon, muzzle } = actor
  const links = [
    [body, head, 0.228],
    [head, head, 0.161],
    [weapon, muzzle, 0.066],
    ...sides.flatMap(({ thigh, boot, foot, heel, toe, upper, wrist, hand }) => [
      [thigh, boot, 0.096],
      [boot, foot, 0.081],
      [foot, heel, 0.091],
      [heel, toe, 0.09],
      [upper, wrist, 0.096],
      [wrist, hand, 0.081],
    ]),
  ] as [T.Object3D, T.Object3D, number][]
  // The lattice includes several square metres outside the projection.
  // Reject those pixels before evaluating the articulated silhouette.
  const bounds = new T.Vector4()
  const bones = links.map(() => new T.Vector4())
  // Match the battlefield triangle lattice exactly. Snapping under the
  // actor avoids both z-fighting on slopes and a per-frame height upload.
  const grid = spacing(game)
  const geometry = new T.PlaneGeometry(grid * 8, grid * 6, 8, 6)
    .rotateX(-Math.PI / 2)
    .translate(grid * 2, 0, grid)
  const origin = new T.Vector3()
  if (geometry.attributes.position instanceof T.BufferAttribute)
    geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  const patch = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: {
        origin: { value: origin },
        sun: { value: sun },
        bone: { value: bones },
        bounds: { value: bounds },
        radius: { value: links.map((l) => l[2]) },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 p;
      uniform vec2 sun;
      uniform vec3 origin;
      void main(){
        p=position.xz + origin.xz + sun*(position.y+origin.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform vec4 bounds;
      uniform vec4 bone[${links.length}];
      uniform float radius[${links.length}];
      void main(){
        if(any(lessThan(p,bounds.xy)) || any(greaterThan(p,bounds.zw))) discard;
        float d=4.;
        for(int i=0;i<${links.length};i++){
          vec2 a=p-bone[i].xy;
          vec2 b=bone[i].zw-bone[i].xy;
          vec2 v=a-b*clamp(dot(a,b)/max(dot(b,b),1.e-5),0.,1.);
          d=min(d,length(v)-radius[i]);
        }
        // Diffuse sky fill in open sand softens the broad projection.
        // Keep a darker loaded-boot contact from the sole patches.
        float penumbra=.018+min(.064,length(p)*.018);
        float shadow=(1.-smoothstep(-penumbra,penumbra,d))*${desert ? '0.56' : '0.59'};
        gl_FragColor=vec4(.005,.004,.009,shadow);
      }`,
    }),
  )
  patch.frustumCulled = false
  let lastX = Infinity,
    lastZ = Infinity
  root.add(patch)
  const a = new T.Vector3(),
    b = new T.Vector3()
  function project(node: T.Object3D, v: T.Vector3) {
    v.setFromMatrixPosition(node.matrixWorld).sub(root.position)
    v.x += sun.x * v.y
    v.z += sun.y * v.y
  }
  return (distance: number) => {
    patch.visible = distance < 28
    if (!patch.visible) return
    patch.rotation.y = -root.rotation.y
    const x = Math.round(root.position.x / grid) * grid,
      z = Math.round(root.position.z / grid) * grid
    origin.set(x - root.position.x, -root.position.y, z - root.position.z)
    // The patch inherits actor yaw. Undo the rotation on the lattice
    // offset as well, or the heel drifts off its shadow on uneven ground.
    patch.position.copy(origin).applyAxisAngle(T.Object3D.DEFAULT_UP, -root.rotation.y)
    patch.position.y += 0.012
    root.updateMatrixWorld(true)
    if (lastX !== x || lastZ !== z) {
      const p = geometry.attributes.position
      for (let j = 0; j < p.count; j++) p.setY(j, game.terrain.height(p.getX(j) + x, p.getZ(j) + z))
      lastX = x
      lastZ = z
      p.needsUpdate = true
    }
    bounds.set(Infinity, Infinity, -Infinity, -Infinity)
    for (let i = 0; i < links.length; i++) {
      project(links[i][0], a)
      project(links[i][1], b)
      bones[i].set(a.x, a.z, b.x, b.z)
      const margin = links[i][2] + 0.09
      bounds.x = Math.min(bounds.x, Math.min(a.x, b.x) - margin)
      bounds.y = Math.min(bounds.y, Math.min(a.z, b.z) - margin)
      bounds.z = Math.max(bounds.z, Math.max(a.x, b.x) + margin)
      bounds.w = Math.max(bounds.w, Math.max(a.z, b.z) + margin)
    }
  }
}
