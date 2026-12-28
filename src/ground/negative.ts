import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import type { Planet } from './brief'

// Keep the lens response in scene-linear light. Subpixel highlights bleed
// onto the emulsion before exposure. Grain is added after the display curve.
// The same path treats the sky, armor, hull, rifle and smoke together.
const stock = {
  ship: [0.98, 1, 1.02],
  caprica: [0.93, 0.98, 1.03],
  kobol: [1.04, 1.01, 0.97],
  carillon: [1.02, 0.97, 1.03],
}

export class Negative {
  private depth = new T.DepthTexture(1, 1)
  private target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthTexture: this.depth })
  private sheet = new T.ShaderMaterial({
    uniforms: {
      frame: { value: this.target.texture },
      depthMap: { value: this.depth },
      pixel: { value: new T.Vector2() },
      clock: { value: 0 },
      flash: { value: 0 },
      tint: { value: new T.Vector3() },
      film: { value: false },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D frame, depthMap;
      uniform vec2 pixel;
      uniform float clock, flash;
      uniform vec3 tint;
      uniform bool film;
      vec3 readFrame(vec2 p) { return texture2D(frame,coord + p*pixel).rgb; }
      vec3 highlights(vec2 offset) {
        return clamp(readFrame(offset)-.72,0.,5.);
      }
      float noise(vec2 p) {
        vec3 s=fract(vec3(p.xyx)*.1031);
        s+=dot(s,s.yzx+31.32);
        return fract((s.x+s.y)*s.z);
      }
      // Sample opposite sides of a small projected disk. A plane returns
      // cancelling slopes while a crevice receives less diffuse skylight.
      float distanceAt(vec2 offset){
        float d=texture2D(depthMap,coord+offset*pixel).r;
        return .055*480./(480.-d*(480.-.055));
      }
      float occlusion(float z) {
        if(z<.1 || z>46.) return 1.;
        float radius=clamp(.24/(pixel.y*z),3.,39.);
        float phase=6.283*noise(gl_FragCoord.xy);
        vec2 ray=vec2(cos(phase),sin(phase));
        float sum=0.;
        for (int i=0;i<7;i++) {
          float r=1.4+radius*(.06+.135*float(i));
          float base=1.28*z*pixel.y*r;
          vec2 h=z-vec2(distanceAt(ray*r),distanceAt(-ray*r));
          vec2 weight=1.-smoothstep(.12,.84,abs(h));
          vec2 slope=weight*h*inversesqrt(h*h+base*base);
          sum+=max(0.,slope.x+slope.y-.085);
          ray=mat2(-.737,.676,-.676,-.737)*ray;
        }
        return 1.-min(.50,sum*.103);
      }
      void main(){
        vec2 p=coord*2.-1.;
        vec3 center=readFrame(vec2(0));
        vec3 fringe=readFrame(vec2(.74,.55))+readFrame(vec2(-.74,.55))+
                    readFrame(vec2(-.74,-.55))+readFrame(vec2(.74,-.55));
        vec3 c=mix(center,fringe*.25,.35+.14*dot(p,p));
        float z=distanceAt(vec2(0.));
        // Focus follows the action in the near and mid field. The far
        // skyline softens slightly, allowing the silhouettes to separate.
        float farBlur=smoothstep(21.,68.,z);
        if(farBlur>0.){
          vec2 a=vec2(1.44,.72), b=vec2(-.72,1.44);
          c=mix(c,.25*(readFrame(a)+readFrame(-a)+readFrame(b)+readFrame(-b)),.42*farBlur);
        }
        c*=occlusion(z);
        vec3 glow=vec3(0.);
        for(int i=1;i<5;i++){
          float r=float(i*i);
          vec2 off=vec2(r*1.65,.04*r);
          glow+=(highlights(off)+highlights(-off))*(1.-float(i)*.18);
          vec2 d=vec2(r*.5,r*.43);
          glow+=(highlights(d)+highlights(-d)+highlights(vec2(-d.x,d.y))+highlights(vec2(d.x,-d.y)))*.22;
        }
        c+=glow*vec3(.053,.039,.033)*(film?1.55:1.);
        c=mix(c,vec3(dot(c,vec3(.24,.65,.11))),.105);
        c*=tint*(1.-smoothstep(.08,1.94,dot(p,p))*.38);
        if(film)c*=vec3(1.105,1.01,.885);
        gl_FragColor=vec4(c+vec3(.62,.76,1.)*flash,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float g=noise(gl_FragCoord.xy+floor(clock*24.)*1.173)-.5;
        gl_FragColor.rgb=gl_FragColor.rgb*.984+vec3(.011,.012,.015)+g*(film?.092:.045);
      }`,
  })
  private quad = new FullScreenQuad(this.sheet)
  constructor(
    private render: T.WebGLRenderer,
    planet: Planet | 'ship',
  ) {
    this.sheet.uniforms.tint.value.fromArray(stock[planet])
  }
  // Reserve near depth for the first-person weapon, keeping the scene
  // depth texture available for contact shading in the lens pass.
  weapon(scene: T.Scene, camera: T.Camera) {
    const gl = this.render.getContext()
    gl.depthRange(0, 0.085)
    this.render.render(scene, camera)
    gl.depthRange(0, 1)
  }
  begin(low: boolean) {
    if (!low) {
      const { width, height } = this.render.domElement
      this.target.setSize(width, height)
      this.sheet.uniforms.pixel.value.set(1 / width, 1 / height)
      this.render.setRenderTarget(this.target)
    }
    this.render.clear()
  }
  expose(time: number, film: boolean, flash = 0) {
    if (!this.render.getRenderTarget()) return
    this.render.setRenderTarget(null)
    this.sheet.uniforms.flash.value = flash
    this.sheet.uniforms.clock.value = time
    this.sheet.uniforms.film.value = film
    this.quad.render(this.render)
  }
  dispose() {
    this.target.dispose()
    this.sheet.dispose()
    this.quad.dispose()
  }
}
