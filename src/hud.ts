import { Vector3, type PerspectiveCamera } from 'three'
import type { State } from './shared'
import type { Input } from './input'

const v = new Vector3()
const orange = '#ffc266'
const mint = '#78ffd0'
const tau = Math.PI*2

export class Hud {
  private canvas = document.querySelector<HTMLCanvasElement>('#hud')!
  private c = this.canvas.getContext('2d')!

  resize() {
    const dpr = Math.min(2, devicePixelRatio)
    this.canvas.width = innerWidth*dpr
    this.canvas.height = innerHeight*dpr
    this.c.scale(dpr,dpr)
  }

  draw(s: State, camera: PerspectiveCamera, input: Input, chase: boolean) {
    const c = this.c, w = innerWidth, h = innerHeight
    c.clearRect(0,0,w,h)
    if (s.phase !== 'flight') return
    const cx = w/2, cy = h/2
    const line = (x: number,y: number,X: number,Y: number) => {
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); c.stroke()
    }
    const arc = (x:number, y:number, r:number, a=0, b=tau) => {
      c.beginPath(); c.arc(x,y,r,a,b); c.stroke()
    }

    c.lineWidth = 1.5
    c.shadowColor = '#000'
    c.shadowBlur = 4
    c.font = '500 13px "IBM Plex Mono", monospace'
    c.textAlign = 'center'
    const upper = .12*h, lower = h*(chase ? .89 : .68)
    // Project contact brackets and a time-of-flight lead diamond. An arrow
    // stays on the canopy when the selected contact crosses behind the pilot.
    for (const r of s.raiders) {
      const tracked = r === s.target
      const range = s.pos.distanceTo(r.pos)
      v.copy(r.pos).project(camera)
      const x = (1+v.x)*cx, y = (1-v.y)*cy
      const behind = v.z>1
      if (x<25 || x>w-25 || y<upper || y>lower || behind) {
        if (!tracked) continue
        const theta = Math.atan2(y-cy,x-cx) + (behind ? Math.PI : 0)
        c.save()
        c.translate(cx+w*.33*Math.cos(theta), (upper+lower)/2+h*.215*Math.sin(theta))
        c.rotate(theta)
        c.strokeStyle=orange
        c.lineWidth=3
        line(-8,-7,2,0); line(2,0,-8,7)
        c.restore()
        continue
      }
      const radius = Math.max(16, Math.min(92, h*10/range+6))
      c.strokeStyle = tracked ? orange : '#ff815ae0'
      const dy = radius*.59
      if(tracked) {
        for (const a of [-1,1]) for (const b of [-1,1]) {
          const X=x+radius*a,Y=y+dy*b
          line(X,Y,X-a*9,Y); line(X,Y,X,Y-b*8)
        }
        c.fillStyle = orange
        c.fillText('RAIDER  '+Math.round(range)+' M',x,y+dy+18)
        if (s.lead) {
          v.copy(s.lead).project(camera)
          const lx=(1+v.x)*cx, ly=(1-v.y)*cy
          if (v.z<=1 && ly<lower) {
            c.save()
            c.strokeStyle=mint
            c.translate(lx,ly)
            c.rotate(Math.PI/4)
            c.strokeRect(-5,-5,10,10)
            c.restore()
          }
        }
      } else {
        const top = y-dy-4
        line(x-6,top-4,x,top); line(x,top,x+6,top-4)
      }
    }

    c.strokeStyle = c.fillStyle = mint
    // Project the gun boresight in chase view to correct for camera parallax.
    v.set(0,0,-280).applyQuaternion(s.rot).add(s.pos).project(camera)
    const X = (1+v.x)*cx, Y = (1-v.y)*cy
    c.fillRect(X-1.5,Y-1.5,3,3)
    for (let i=0;i<4;i++) {
      const a = i*tau/4
      arc(X,Y,19,a+.23,a+1.34)
      line(X+Math.cos(a)*12,Y+Math.sin(a)*12,X+Math.cos(a)*29,Y+Math.sin(a)*29)
    }
    if (input.mode === 'mouse') {
      const x = cx*(1+input.stick.x), y = cy*(1+input.stick.y)
      c.strokeStyle='#fff8'
      line(cx,cy,x,y)
      arc(x,y,6)
    }
    if (s.boosting) c.fillText('TURBO  '+Math.ceil(s.boost*100)+'%',cx,upper+20)
    if (chase) {
      c.fillText('THR '+Math.round(s.throttle*100)+'%   /   TURBO '+Math.round(s.boost*100)+'%   /   SHD '+Math.round(s.shield*100)+'%   /   HULL '+Math.round(s.hull*100)+'%',cx,h-32)
    }
  }
}
