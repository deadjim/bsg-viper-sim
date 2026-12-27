import * as T from 'three'
import { Yard, rng } from '../models'
import { splitBlock } from './erosion'

// The landram and evac tower anchor a broad central avenue. Keep its mouth
// and the eastern approach to the parked ship clear. Collision uses these
// same positions and dimensions in the arena builder.
export const plazaCover = [
  [-5.45, -4.1, 4.1, 1.17, 1.56],
  [5.8, 1.2, 2.8, 1.3, 1.35],
  [-10, 8, 4, 1.28, 1.6],
  [-12.85, 9.4, 1.62, 1.13, 4.3],
  [13.2, 8.2, 3.5, 1.13, 1.62],
  [-18, 1, 2, 1.9, 3],
  [18, 7, 2, 1.24, 3],
  [-14, 17, 2.1, 1.17, 4.6],
  [16, 15, 2, 1.5, 3],
  [-10, -17, 4, 1.38, 2],
  [13, -15, 4, 1.2, 1.51],
  [3.9, -9.1, 4.3, 1.1, 1.5],
  [-8.2, 17.9, 2.8, 1.23, 1.52],
  [13.6, 19, 4, 1.2, 1.4],
]

// The practicals at the foot of the arc are the sources for the wet floor.
// Use the same candlepower for the fixtures, their spill and their streaks.
export const lampArc = 0.113
export const lampRadius = 26.91
export const lampPower = [
  0.64, 1.07, 0.48, 0.92, 1.08, 0, 0.41, 0.74, 0.7, 1.14, 0.85, 0.55, 1.12, 0.88, 0.29, 0, 0.88, 0.47, 0,
  1.12, 0.9, 0.5,
]

export function wetPlaza(land: T.MeshStandardMaterial) {
  land.onBeforeCompile = (shader) => {
    shader.uniforms.lampPower = { value: lampPower }
    shader.fragmentShader =
      `
      uniform float lampPower[${lampPower.length}];
      // Approximate the shadows of the landram, fallen column and gates
      // along the reflected ray. No extra render pass on mobile.
      float occult(vec2 p, vec2 ray, float reach, vec2 center, float radius){
        vec2 d = center-p;
        float r = length(d - ray*clamp(dot(d,ray),0.,reach));
        return smoothstep(.55*radius,1.54*radius,r);
      }
      ` +
      shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      // Yard projects the tile atlas once per five metres. Work in world
      // metres for the lamp arc, never in screen coordinates or fract(UV).
      vec2 pavement = vMapUv*5.;
      vec2 ray = pavement-cameraPosition.xz;
      float eyeDistance = max(.001,length(ray));
      ray /= eyeDistance;
      float radial = dot(pavement,ray);
      float gap = ${lampRadius * lampRadius}-dot(pavement,pavement);
      float reach = sqrt(max(.0,radial*radial+gap))-radial;
      vec2 source = pavement+ray*reach;
      float phase = (atan(source.x,-source.y)/${lampArc}+21.)*.5;
      float cluster = floor(phase+.5);
      float footprint = clamp(fwidth(phase)*3.,.0,.26);
      vec2 relief = texture2D(roughnessMap,vMapUv).rg;
      float rain = texture2D(roughnessMap,mat2(.23,.18,-.8,1.32)*vMapUv).g;
      // Disturb the reflected core along wind-sheared puddles. Keep a
      // wide unbroken penumbra beneath the small high-frequency ripples.
      vec2 puddleUV = vec2(pavement.x*.48+pavement.y*.17,pavement.y*1.83);
      float puddle = texture2D(roughnessMap,puddleUV).g;
      float wave = sin(dot(pavement,vec2(3.9,9.7))+rain*13.);
      float ripple = clamp((puddle-.37)*4.5+.43*wave,-.93,.93);
      roughnessFactor = .07+.68*roughnessFactor+.096*rain;
      if(reach>.0 && reach<46. && gap>0. && cluster>=0. && cluster<=21.){
        float graze = eyeDistance / max(.6, cameraPosition.y-.95);
        float smear = smoothstep(.7,3.2,graze)*(1.-smoothstep(37.,46.,reach));
        // Keep a soft penumbra through tile joints. Surface ripples can
        // displace the brighter core by at most a fraction of its width.
        float width = (.087+reach*.0065+footprint)*(.96+.38*ripple);
        float grain = clamp((relief.r-.59)*5.+(rain-.4)*1.47,-.75,.75);
        float offset = (phase-cluster)*6.08/width;
        float offAxis = abs(offset+grain+.88*ripple);
        float band = (.86*exp(-offAxis*offAxis)+.24*exp(-abs(offset)*.55));
        float gloss = .48+.52*(1.-smoothstep(.16,.82,roughnessFactor));
        float energy = band * smear * gloss * lampPower[int(cluster)] * exp(-reach*.047);
        if(offAxis<6.){
          float visible = occult(pavement,ray,reach,vec2(-6.1,4.),1.65)
            * occult(pavement,ray,reach,vec2(7.6,-16.),2.11)
            * occult(pavement,ray,reach,vec2(11.,-7.),1.18)
            * occult(pavement,ray,reach,vec2(-8.,-2.),1.18)
            * occult(pavement,ray,reach,vec2(-5.,-12.),.92);
          // The rubble fan runs from the roadblock towards the parked
          // ship. Dust and chips dull puddles within it. The blue vertex
          // channel also carries baked contact darkening around cover,
          // with little contamination from the orange light of the fires.
          vec2 fan = pavement - vec2(-4.2,10.74);
          float along = clamp(dot(fan,vec2(3.6,4.18))/30.43,0.,1.);
          float d = length(fan-vec2(3.6,4.18)*along);
          float clear = smoothstep(.35,1.95,d+.41*grain+.32*ripple);
          float clean = smoothstep(.018,.14,vColor.b);
          energy *= mix(.14,1.,visible)*mix(.29,1.,clean)
            * mix(.21+.52*along,1.,clear);
        }
        vec3 lamp = mix(vec3(1.,.018,.024),vec3(.03,.79,.29),mod(cluster,2.));
        totalEmissiveRadiance += lamp * energy * (.77+.43*grain-.29*ripple);
      }
      `,
      )
  }
}

// Destroyed planter walls and thrown chunks of the limestone cornice.
// Keep the construction batches shared with the arches in both detail tiers.
export function plazaBarrier(
  yard: Yard,
  stone: T.Material,
  concrete: T.Material,
  metal: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const random = rng(Math.floor(739 * x + 97 * z))
  const pale = 0xcac4b6
  const long = w > d
  const length = Math.max(w, d)
  const depth = Math.min(w, d)
  const angle = long ? 0 : Math.PI * 0.5
  function add(geo: T.BufferGeometry, color: number, material: T.Material) {
    yard.add(geo.rotateY(angle).translate(x, y, z), color, material)
  }
  add(splitBlock(length, h * 0.68 + 0.48, depth, x, 0.107).translate(0, h * 0.34 - 0.24, 0), pale, concrete)
  const breakAt = (0.16 - random() * 0.48) * length
  for (const side of [-1, 1]) {
    const size = length * 0.5 - side * breakAt
    const middle = breakAt + side * size * 0.5
    const pitch = (side < 0 ? 0.033 : -0.145) * random()
    const loose = side > 0 && z < 2
    add(
      splitBlock(size, h * 0.38, depth * 0.96, z + side, 0.155)
        .rotateZ(pitch)
        .rotateY(loose ? 0.14 : 0.018)
        .translate(middle, h * (loose ? 0.72 : 0.8), 0),
      loose ? 0x706864 : pale,
      stone,
    )
    for (const edge of [-1, 1]) {
      add(
        new T.BoxGeometry(size, 0.065, 0.045)
          .rotateZ(pitch)
          .translate(middle, h * (loose ? 0.7 : 0.805), edge * depth * 0.488),
        0x9c8661,
        metal,
      )
      if (!loose) continue
      for (let i = 0; i < 4; i++) {
        const rod = new T.CatmullRomCurve3([
          new T.Vector3(breakAt + 0.01, h * 0.84, edge * 0.24),
          new T.Vector3(breakAt + 0.17, h * (1 + 0.29 * random()), edge * random() * 0.4),
          new T.Vector3(breakAt + 0.11 + random() * 0.43, h * (0.97 + random() * 0.31), edge * 0.4),
        ])
        add(new T.TubeGeometry(rod, 5, 0.022, 4, false), 0x56473f, metal)
      }
    }
  }
}
