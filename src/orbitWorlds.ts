import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rng } from './models'
import type { Planet } from './ground/brief'

export const worlds = {
  caprica: { center: new T.Vector3(-410, 1200, -4600), radius: 705, sky: 0x67bdff },
  kobol: { center: new T.Vector3(1440, 1850, -5850), radius: 560, sky: 0xffc086 },
  carillon: { center: new T.Vector3(5070, 1860, -7980), radius: 1380, sky: 0xff7657 },
}

// The two channels store adjacent Z slices of a periodic volume. Hardware
// bilinear interpolation leaves one lerp per 3D noise sample in the shader.
function weatherNoise() {
  const bits = new Uint8Array(256 * 256 * 2)
  const random = rng(78021)
  for (let i = 0; i < bits.length; i += 2) bits[i] = random() * 256
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++)
      bits[2 * (x + 256 * y) + 1] = bits[2 * (((x + 37) & 255) + 256 * ((y + 17) & 255))]
  const tex = new T.DataTexture(bits, 256, 256, T.RGFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

const vertexShader = `
  varying vec3 sphere, viewRay;
  void main(){
    sphere = normal;
    viewRay = cameraPosition - (modelMatrix * vec4(position,1.)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`

const fragmentShader = `
  varying vec3 sphere, viewRay;
  uniform vec3 air;
  uniform sampler2D field;
  uniform float time;
  float noise3(vec3 p) {
    vec3 cell=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    vec2 address=cell.xy+vec2(37.,17.)*cell.z+f.xy;
    vec2 pair=texture2D(field,(address+.5)/256.,0.).rg;
    return mix(pair.x,pair.y,f.z)-.5;
  }
  float terrain(vec3 p){
    float sum=0., a=1.;
    for(int i=0;i<7;i++){
      sum+=a*noise3(p);
      p=p.yzx*2.08+3.72;
      a*=.57;
    }
    return sum;
  }
  void main(){
    vec3 n=normalize(sphere), v=normalize(viewRay), sun=normalize(vec3(-.83,.51,.25));
    float light=dot(n,sun);
    float day=smoothstep(-.12,.26,light);
    float limb=1.-max(0.,dot(n,v));
    float spec=max(0.,dot(normalize(sun+v),n));
    vec3 p=n*3.1;
    float ridge=terrain(p*1.8);
    float land=terrain(p+ridge*.19+vec3(8.,2.,4.));
    float rock=terrain(p*12.+ridge*.48);
    float haze=terrain(p*vec3(1.3,2.6,1.3)+land*.5+time*.003);
    vec3 color;
    #ifdef CAPRICA
      // Broken coastlines, shelf waters and storm bands curling around a low.
      float shore=smoothstep(.047,.095,land);
      vec3 ocean=mix(vec3(.009,.04,.102),vec3(.016,.146,.18),smoothstep(-.08,.057,land));
      ocean+=vec3(.44,.48,.49)*pow(spec,95.);
      color=mix(ocean,mix(vec3(.076,.105,.062),vec3(.32,.229,.115),smoothstep(.11,.67,land+rock*.42)),shore);
      color=mix(color,vec3(.68,.70,.69),smoothstep(.77,.94,abs(n.y)+ridge*.2));
      vec2 offset=p.xy-vec2(-.82,.61);
      float turn=1.9*exp(-dot(offset,offset)*.97);
      vec3 wind=vec3(mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*offset,p.z);
      float veil=terrain(wind*vec3(3.,6.,3.)+haze*.85);
      float storm=smoothstep(.01,.71,veil+haze*.6+turn*.14);
      color=mix(color*(1.-storm*.45),vec3(.7,.79,.86)*(1.+rock*.24),storm*.92);
      color+=vec3(.1,.16,.22)*smoothstep(-.18,.58,haze);
    #elif defined(KOBOL)
      // Cut mesas crossing pale basins and long streamers of wind-blown dust.
      float channels=abs(land+.23*ridge);
      color=mix(vec3(.17,.056,.022),vec3(.66,.39,.185),smoothstep(.0,.40,channels));
      color*=1.+ridge*.38+rock*.32;
      color=mix(color,vec3(.81,.63,.4),smoothstep(.05,.6,haze+rock*.17)*.61);
    #else
      float faults=abs(land+.29*ridge+.11*rock);
      color=mix(vec3(.025,.019,.023),vec3(.25,.19,.2),smoothstep(0.,.37,faults));
      color*=1.+rock*.8+ridge*.64;
      color=mix(color,vec3(.55,.22,.126),smoothstep(.23,.76,haze+rock*.27));
    #endif
    color*=vec3(.95,.94,1.)*(.018+day*pow(max(0.,light+.05),.81));
    #ifdef CARILLON
      color+=vec3(1.5,.165,.019)*(1.-smoothstep(.0,.029,faults))*smoothstep(.03,.51,ridge+rock*.7);
    #endif
    color+=air*(.025+.89*day)*(pow(limb,3.)*.39+pow(limb,14.)*.9);
    gl_FragColor=vec4(color+vec3(.0005,.001,.003),1.);
  }
`

export function makeWorlds() {
  const group = new T.Group()
  const field = weatherNoise()
  const sphere = new T.SphereGeometry(1, 96, 64)
  const time = { value: 0 }
  for (const id of Object.keys(worlds) as Planet[]) {
    const { radius, center, sky } = worlds[id]
    const air = { value: new T.Color(sky) }
    const planet = new T.Mesh(
      sphere,
      new T.ShaderMaterial({
        uniforms: { air, field: { value: field }, time },
        defines: { [id.toUpperCase()]: 1 },
        vertexShader,
        fragmentShader,
      }),
    )
    planet.position.copy(center)
    planet.scale.setScalar(radius)
    const glow = new T.Mesh(
      sphere,
      new T.ShaderMaterial({
        uniforms: { air },
        side: T.BackSide,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        vertexShader,
        fragmentShader: `
        varying vec3 sphere, viewRay;
        uniform vec3 air;
        void main(){
          vec3 n=normalize(sphere);
          float sun=dot(n,normalize(vec3(-.83,.51,.25)));
          float angle=abs(dot(n,normalize(viewRay)));
          float intensity=(.04+smoothstep(-.25,.51,sun))*.72;
          gl_FragColor=vec4(air*intensity*pow(min(1.,angle*3.58),6.),1.);
        }`,
      }),
    )
    glow.position.copy(center)
    glow.scale.setScalar(radius * 1.042)
    group.add(planet, glow)
  }
  return { group, time }
}

// A convoy of tankers, passenger liners and cargo trains. Batch the whole
// formation into two draws, including the individual portholes and engines.
export function makeConvoy() {
  const random = rng(2052)
  const hulls: T.BufferGeometry[] = [],
    lamps: T.BufferGeometry[] = []
  for (let i = 0; i < 16; i++) {
    const pos = new T.Vector3(-320 - random() * 530, -340 + random() * 410, -1440 - random() * 1500)
    const rot = new T.Quaternion().setFromEuler(new T.Euler(0.18, 0.95 + random() * 0.37, -0.21))
    const scale = new T.Vector3().setScalar(0.54 + random() * 0.9)
    const matrix = new T.Matrix4().compose(pos, rot, scale)
    function part(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      tint: number,
      lamp = false,
      round = false,
    ) {
      const geo = round
        ? new T.CylinderGeometry(w / 2, w / 2, d, 10).rotateX(Math.PI / 2)
        : new T.BoxGeometry(w, h, d)
      geo.translate(x, y, z).applyMatrix4(matrix)
      const color = new T.Color(tint).multiplyScalar(lamp ? 4 : 0.82 + random() * 0.3)
      const data = new Float32Array(geo.attributes.position.count * 3)
      for (let j = 0; j < data.length; j += 3) color.toArray(data, j)
      geo.setAttribute('color', new T.BufferAttribute(data, 3))
      ;(lamp ? lamps : hulls).push(geo)
    }
    part(0, 0, 0, 14, 11, 112, 0x767982)
    part(0, 2, -49, 20, 13, 20, 0xb7afa1)
    part(0, 10, -46, 14, 5, 15, 0x777885)
    for (const side of [-1, 1]) {
      part(10 * side, 0, 46, 15, 15, 26, 0x565861, false, true)
      part(10 * side, 0, 60, 10, 10, 3, 0x8bcfff, true, true)
      part(0, 9, -54, 13, 2, 1, 0xffcf81, true)
      for (let j = 0; j < 5; j++) {
        const z = -31 + j * 14
        if (i % 3 === 0) part(side * 10, 1, z, 15, 15, 12, 0xb9ada1, false, true)
        if (i % 3 === 1) part(side * 8, 1, z, 13, 17, 12, j === 3 ? 0x955744 : 0xaba7a2)
        if (i % 3 === 2) {
          part(side * 6, 1, z, 12, 17, 14, 0x9e9ca4)
          part(side * 12, 4, z, 2, 2, 8, 0xeec98c, true)
          part(side * 7, 10, z, 11, 3, 12, 0x636675)
        }
      }
    }
  }
  return new T.Group().add(
    new T.Mesh(mergeGeometries(hulls), new T.MeshLambertMaterial({ vertexColors: true })),
    new T.Mesh(mergeGeometries(lamps), new T.MeshBasicMaterial({ vertexColors: true })),
  )
}
