import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import type { Battle } from './battle'
import { lz, type Landing, type SurfacePhase } from './landing'
import { mobile } from '../mobileViewport'

const { smoothstep, lerp } = MathUtils
type Overlay = { heat: number; cloud: number; opacity: number }
export type CockpitView = (
  view: Overlay,
  land: Pick<Landing, 'lateral' | 'speed' | 'range' | 'altitude' | 'drift'>,
  time: number,
) => void

export function landingView(
  cam: PerspectiveCamera,
  game: Battle,
  phase: SurfacePhase,
  age: number,
  time: number,
  land: Landing,
  exit: number,
): Overlay {
  const incoming = phase === 'entry'
  const outgoing = phase === 'liftoff'
  const approach = phase === 'landing' || incoming
  const capture = phase === 'touchdown' ? 1 - smoothstep(age, 0, 0.54) : 0
  const descent = incoming ? Math.max(0, 1 - age / 4.6) : 0
  const climb = outgoing ? age / 3.65 : 0
  const heat = incoming ? 1 - smoothstep(age, 1.5, 4.15) : smoothstep(climb, 0.15, 0.77)
  const cloud = incoming ? 1 - smoothstep(age, 1.85, 4.38) : smoothstep(climb, 0.4, 0.89)
  const altitude = approach ? land.altitude + 121 * descent ** 2 : 112 * climb ** 2
  const range = approach ? land.range + 62 * descent ** 2 : land.range * capture - 31 * climb ** 2
  const drift = approach ? land.drift + 10 * descent : land.drift * capture
  const shake = heat * 0.042
  cam.position.copy(lz).add(new Vector3(drift, altitude + 2.62, range - 0.9))
  cam.position.x += shake * Math.cos(time * 74)
  cam.position.y += shake * Math.sin(time * 57)
  cam.fov = (cam.aspect < 1 ? 83 : mobile ? 64 : 62) + heat * 14 + (game.speed > 6 ? 5 : 0) * exit
  // Flare progressively over the pad. At gear lock pitch is continuous,
  // and the small remaining drift is taken up by the settling struts.
  const pitch = approach
    ? lerp(
        -0.071,
        -Math.min(0.93, Math.atan2(altitude + 4, Math.max(5, range - 4))),
        smoothstep(altitude, 0, 6.5),
      )
    : -0.071 + smoothstep(climb, 0, 0.86) * 1.24
  cam.rotation.set(
    pitch,
    0,
    descent * 0.18 -
      (approach ? land.lateral * 0.018 : land.lateral * 0.018 * capture) +
      shake * Math.sin(time * 47),
    'YXZ',
  )
  if (exit > 0) {
    const port = game.eye
    port.y += Math.sin(game.stride) * 0.035
    cam.position.lerp(port, exit)
    const arc = Math.sin(Math.PI * exit)
    cam.position.x -= 1.48 * arc
    cam.position.y += 1.59 * arc
    cam.position.z += 0.85 * arc
    cam.rotation.set(
      lerp(-0.071, game.pitch + game.recoil * 0.012, exit) - arc * 0.56,
      -Math.atan2(Math.sin(game.yaw), Math.cos(game.yaw)) * exit - arc * 0.69,
      Math.sin(51 * time) * game.hurt * 0.021,
      'YXZ',
    )
  }
  return { heat, cloud, opacity: 1 - smoothstep(exit, 0, 0.16) }
}
