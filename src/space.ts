import * as T from 'three'
import { BASESTAR, GALACTICA } from './shared'
import type { State } from './shared'
import { makeViper, makeRaider, makeGalactica, makeBasestar, rng } from './models'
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

export class Space {
  private sky = makeSky()
  private fleet = new T.Group()
  private viper = makeViper()
  private raider = makeRaider()
  private force: { model: T.Group; scanner: T.Object3D }[] = []

  constructor(scene: T.Scene) {
    const galactica = makeGalactica(),
      basestar = makeBasestar()
    galactica.position.copy(GALACTICA)
    basestar.position.copy(BASESTAR)
    basestar.rotation.set(0.22, 0.18, -0.13)
    this.sky.renderOrder = -20
    this.fleet.add(galactica, basestar, makeMotes())
    scene.add(this.sky, this.fleet, this.viper.ship)
  }

  update(s: State, chase: boolean, film: boolean) {
    this.sky.position.copy(s.pos)
    this.fleet.visible = s.phase !== 'idle' && s.phase !== 'launch'
    this.viper.ship.visible = chase && s.phase !== 'dead'
    if (this.viper.ship.visible) {
      this.viper.ship.position.copy(s.pos)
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
      const next = this.raider.clone()
      this.force.push({ model: next, scanner: next.getObjectByName('scanner')! })
      this.fleet.add(next)
    }
    for (let i = 0; i < this.force.length; i++) {
      const { model, scanner } = this.force[i]
      const r = s.raiders[i]
      model.visible = Boolean(r)
      if (!r) continue
      model.position.copy(r.pos)
      model.quaternion.copy(r.rot)
      const phase = s.time * 5.4 + r.id
      scanner.position.x = 1.85 * Math.sin(phase)
      scanner.scale.set(5.7 + Math.sin(phase * 2), 2.4, 1)
    }
  }
}
