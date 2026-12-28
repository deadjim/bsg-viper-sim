import { Negative } from './ground/negative'
import * as T from 'three'
import { mobile, viewHeight } from './mobileViewport'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

// Keep grain in display space. Streaks sample linear HDR highlights before tonemapping.
const finish = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    film: { value: false },
    damage: { value: 0 },
    flash: { value: 0 },
    boost: { value: 0 },
  },
  vertexShader: `
    varying vec2 uv0;
    void main() {
      uv0 = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float time,damage,flash,boost;
    uniform bool film;
    varying vec2 uv0;
    float grain(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * .1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    void main() {
      vec3 color = texture2D(tDiffuse,uv0).rgb;
      vec2 p = uv0 * 2. - 1.;
      float edge = smoothstep(.23,1.65,dot(p,p));
      color *= 1. - edge * .32;
      color += edge * (vec3(.32,.028,.01)*damage + vec3(.04,.3,.95)*boost*.28);
      color += vec3(.52,.79,1.)*flash;
      if(film) {
        vec3 flare=vec3(0.);
        for(int i=1;i<9;i++){
          vec2 d=vec2(.00115*float(i*i),0.);
          vec3 a=texture2D(tDiffuse,uv0+d).rgb;
          vec3 b=texture2D(tDiffuse,uv0-d).rgb;
          flare+=(max(a-1.25,0.)+max(b-1.25,0.))*(1.-float(i)*.11);
        }
        color = (color + flare*.034)*vec3(1.16,1.015,.84);
        color += .006;
      }
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      if(film) {
        float noise=grain(gl_FragCoord.xy + floor(time*24.)*2.417)-.5;
        gl_FragColor.rgb += noise*.088;
      }
    }`,
}

export class Post {
  private stock?: Negative
  private pass: RenderPass
  private composer: EffectComposer
  get renderer() {
    return this.composer.renderer
  }
  private bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.4, 0.35, 0.86)
  private output = new ShaderPass(finish)

  constructor(canvas: HTMLCanvasElement, scene: T.Scene, camera: T.PerspectiveCamera) {
    const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    this.composer = new EffectComposer(renderer)
    this.pass = new RenderPass(scene, camera)
    this.composer.addPass(this.pass)
    this.composer.addPass(this.bloom)
    this.composer.addPass(this.output)
  }

  prime(scene: T.Scene, camera: T.Camera) {
    const renderer = this.composer.renderer
    const target = new T.WebGLRenderTarget(64, 40, { type: T.HalfFloatType })
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    target.dispose()
  }

  resize(scale: number) {
    const w = Math.round(innerWidth * scale),
      h = Math.round(viewHeight() * scale)
    this.composer.renderer.setSize(w, h, false)
    this.composer.setSize(w, h)
    this.bloom.enabled = !mobile && scale >= 0.72
    this.bloom.setSize(w * 0.58, h * 0.58)
  }

  releaseDeck() {
    this.stock?.dispose()
    this.stock = undefined
  }

  deck(scene: T.Scene, camera: T.Camera, time: number, film: boolean, flash: number) {
    if (this.renderer.domElement.width >= innerWidth * 0.78) {
      this.stock ??= new Negative(this.renderer, 'ship')
      this.stock.begin(false)
      this.renderer.render(scene, camera)
      this.stock.expose(time, film, flash)
      return
    }
    if (!film && flash === 0) {
      this.renderer.render(scene, camera)
      return
    }
    const originalScene = this.pass.scene,
      originalCamera = this.pass.camera
    this.pass.scene = scene
    this.pass.camera = camera
    this.draw(time, film, 0, flash, 0)
    this.pass.scene = originalScene
    this.pass.camera = originalCamera
  }

  draw(time: number, film: boolean, damage: number, flash: number, boost: number) {
    const u = this.output.uniforms
    u.time.value = time
    u.film.value = film
    u.damage.value = damage
    u.flash.value = flash
    u.boost.value = boost
    this.bloom.strength = film ? 0.54 : 0.29
    this.composer.render()
  }
}
