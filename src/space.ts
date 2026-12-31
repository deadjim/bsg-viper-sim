import { makeGalactica } from './galactica'
import * as T from 'three'
import { BASESTAR, GALACTICA, GALACTICA_ROT } from './shared'
import type { State } from './shared'
import { makeViper, makeRaider, makeBasestar, rng } from './models'
import { makeSky } from './spaceSky'

// A local volume of glinting motes reveals forward motion even far from the fleet.
// Wrap each coordinate independently to keep the density constant during turns.
function makeMotes() {
  const random = rng(4441)
  const points: number[] = []
  for (let i = 0; i < 680; i++) points.push(random() * 180, random() * 180, random() * 180)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying float alpha;
      void main() {
        vec3 p = mod(position-cameraPosition+90.,180.)-90.;
        float d = length(p);
        alpha = smoothstep(1.,10.,d)*(1.-smoothstep(42.,90.,d));
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix)*p,1.);
        gl_PointSize = 1.+22./max(d,5.);
      }
    `,
    fragmentShader: `
      varying float alpha;
      void main() {
        gl_FragColor = vec4(.56,.72,1.,alpha*.36);
      }
    `,
  })
  const obj = new T.Points(geometry, material)
  obj.frustumCulled = false
  return obj
}

// Omit complete fittings below the detail threshold. Never cut individual
// faces out of a shell. Use vertex lighting on the reduced geometry.
function lowPoly(model: T.Group, area: number) {
  const copy = model.clone()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  for (const mesh of copy.children) {
    if (!(mesh instanceof T.Mesh) || mesh.geometry.index) continue
    const source = mesh.geometry,
      p = source.attributes.position
    const geom = new T.BufferGeometry(),
      index: number[] = []
    const luminous = mesh.material.isMeshBasicMaterial
    for (let start = 0, part = 0; start < p.count; part++) {
      const count = source.userData.boxBatch ? 36 : (source.userData.partSizes?.[part] ?? p.count)
      let keep = luminous && (area < 1 || part % 3 === 0)
      for (let i = start; !keep && i < start + count; i += 3) {
        a.fromBufferAttribute(p, i)
        b.fromBufferAttribute(p, i + 1).sub(a)
        c.fromBufferAttribute(p, i + 2).sub(a)
        keep = b.cross(c).lengthSq() > area * area
      }
      if (keep) for (let i = start; i < start + count; i++) index.push(i)
      start += count
    }
    geom.attributes = { ...source.attributes }
    mesh.geometry = geom.setIndex(index)
    if (!luminous)
      mesh.material = new T.ShaderMaterial({
        defines: mesh.material.map ? { PLATES: 1 } : {},
        uniforms: { armor: { value: mesh.material.map } },
        vertexColors: true,
        vertexShader: `
        varying vec3 vTint;
        varying vec2 plateUV;
        void main() {
          plateUV=uv;
          vec3 n=normalize(mat3(modelMatrix)*normal);
          float key=max(dot(n,normalize(vec3(-2.,5.,-7.))),0.);
          float fill=max(dot(n,normalize(vec3(1.,1.,5.))),0.);
          vTint=color*(vec3(.125,.15,.205)+key*vec3(.86,.8,.73)+fill*vec3(.18,.21,.27));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec3 vTint;
        varying vec2 plateUV;
        uniform sampler2D armor;
        void main(){
          gl_FragColor=vec4(vTint,1.);
          #ifdef PLATES
            gl_FragColor.rgb*=texture2D(armor,plateUV).rgb;
          #endif
        }`,
      })
  }
  return copy
}

export class Space {
  private sky = makeSky()
  private fleet = new T.Group()
  private viper = makeViper()
  private raider = makeRaider()
  private distant = lowPoly(this.raider, 0.115)
  private capital: T.Group[]
  private force: { model: T.Group; scanner: T.Object3D; low: boolean }[] = []

  constructor(scene: T.Scene) {
    const galactica = makeGalactica(),
      basestar = makeBasestar()
    galactica.position.copy(GALACTICA)
    galactica.quaternion.copy(GALACTICA_ROT)
    basestar.position.copy(BASESTAR)
    basestar.rotation.set(0.22, 0.18, -0.13)
    this.sky.renderOrder = -20
    this.capital = [galactica, basestar, lowPoly(galactica, 210), lowPoly(basestar, 1080)]
    this.fleet.add(...this.capital, makeMotes())
    scene.add(this.sky, this.fleet, this.viper.ship)
  }

  update(s: State, chase: boolean, film: boolean, low = false) {
    this.capital.forEach((ship, i) => (ship.visible = i >= 2 === low))
    this.sky.position.copy(s.pos)
    for (const obj of this.sky.children)
      if (obj instanceof T.Points) obj.geometry.setDrawRange(0, low ? 6400 : Infinity)
    this.fleet.visible = s.phase !== 'idle' && s.phase !== 'launch'
    this.viper.ship.visible = chase && s.phase !== 'dead'
    if (this.viper.ship.visible) {
      // Offset the visual centre for the deeper anhedral. This leaves
      // the camera, pilot position and flight dynamics unchanged.
      this.viper.ship.position.set(0, 0.34, 0).applyQuaternion(s.rot).add(s.pos)
      this.viper.ship.quaternion.copy(s.rot)
      this.viper.exhaust.uniforms.time.value = s.time
      this.viper.exhaust.uniforms.boost.value = s.boosting ? 1 : 0
      for (const [i, { core, flare }] of this.viper.plumes.entries()) {
        const pulse = 0.96 + 0.04 * Math.sin(s.time * 63 + i)
        core.scale.z = pulse * (s.boosting ? 6.4 : 0.67 + 2.42 * s.throttle)
        const glow = (s.boosting ? 5.3 : 2.3 + s.throttle) * pulse
        flare.scale.set(glow * (film ? 2.6 : 1), glow, 1)
        flare.material.opacity = film ? 0.78 : 1
      }
    }
    if (!this.fleet.visible) return
    while (this.force.length < s.raiders.length) {
      const next = (low ? this.distant : this.raider).clone()
      this.force.push({ model: next, scanner: next.getObjectByName('scanner')!, low })
      this.fleet.add(next)
    }
    for (let i = 0; i < this.force.length; i++) {
      const entry = this.force[i]
      if (entry.low !== low) {
        const source = low ? this.distant : this.raider
        entry.model.children.forEach((child, j) => {
          if (child instanceof T.Mesh) {
            const src = source.children[j] as T.Mesh
            child.geometry = src.geometry
            child.material = src.material
          }
        })
        entry.low = low
      }
      const { model, scanner } = entry
      const r = s.raiders[i]
      model.visible = Boolean(r)
      if (!r) continue
      model.position.copy(r.pos)
      model.quaternion.copy(r.rot)
      const phase = s.time * 5.4 + r.id
      scanner.position.x = 1.4 * Math.sin(phase)
      scanner.scale.set(5.7 + Math.sin(phase * 2), 2.4, 1)
    }
  }
}
