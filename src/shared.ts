import { Euler, Vector3, Quaternion } from 'three'

export type Mode = 'keyboard' | 'mouse' | 'gamepad'
export type Phase = 'idle' | 'launch' | 'flight' | 'dead' | 'clear'
export interface Controls {
  pitch: number
  yaw: number
  roll: number
  throttle: number
  throttleTarget?: number
  turbo: boolean
  fire: boolean
}
export interface Ship {
  pos: Vector3
  rot: Quaternion
  vel: Vector3
}
export interface Raider extends Ship {
  id: number
  hp: number
}
export interface Bolt {
  pos: Vector3
  vel: Vector3
  hostile: boolean
}
export interface State extends Ship {
  bay?: { auto:boolean; canopy:number }
  landing?: { drift:number; range:number; altitude:number }
  phase: Phase
  time: number // total elapsed seconds since app boot
  launch: number // launch progress 0..1
  throttle: number // 0..1
  speed: number
  boosting: boolean
  boost: number // 0..1
  shield: number // 0..1
  hull: number // 0..1
  wave: number
  kills: number
  shots: number
  raiders: Raider[]
  bolts: Bolt[]
  target: Raider | null
  lead: Vector3 | null // world position
}
export type Effect = (event: 'fire' | 'enemy' | 'hit' | 'explode' | 'impact' | 'catapult', pos: Vector3) => void
// All ships face local -Z. Start at (0,0,0), launch to (0,0,-300).
export const EXIT = 300
export const GALACTICA = new Vector3(-774,273,-1200)
export const BASESTAR = new Vector3(2470, 650, -6800)
export const GALACTICA_ROT = new Quaternion().setFromEuler(new Euler(.277,-.155,-.436))
export const GALACTICA_POD = new Vector3(445,-35,-450).applyQuaternion(GALACTICA_ROT).add(GALACTICA)
