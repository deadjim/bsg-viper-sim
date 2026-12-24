import { Vector3, type PerspectiveCamera } from 'three'
import { GALACTICA, GALACTICA_ROT, type State } from './shared'

// Fixed observation points in each subject's local frame. The two cockpit
// photographs and all three external ones share a single simulated instant.
export function observe(index: number, s: State, camera: PerspectiveCamera) {
  const aim = new Vector3()
  const raider = s.raiders[0]
  camera.up.set(0, 1, 0)
  if (index === 3) {
    camera.fov = 42
    camera.position.set(9, 5.85, 9.65).applyQuaternion(s.rot).add(s.pos)
    aim.copy(s.pos).add(new Vector3(0, 0.45, -0.5))
  } else if (index === 4) {
    camera.fov = 40
    camera.position.set(12, 12, -17).applyQuaternion(raider.rot).add(raider.pos)
    camera.up.applyQuaternion(raider.rot)
    aim.copy(raider.pos)
  } else if (index === 5) {
    camera.fov = 35
    camera.position.set(-1530, 1060, -1420).applyQuaternion(GALACTICA_ROT).add(GALACTICA)
    camera.up.applyQuaternion(GALACTICA_ROT)
    aim.set(0, 0, -100).applyQuaternion(GALACTICA_ROT).add(GALACTICA)
  } else {
    camera.position.copy(s.pos)
    camera.quaternion.copy(s.rot)
    camera.fov = 65
    camera.updateProjectionMatrix()
    return
  }
  camera.lookAt(aim)
  camera.updateProjectionMatrix()
}
