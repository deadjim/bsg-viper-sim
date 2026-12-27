import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { Quaternion } from 'three'

const folder = process.env.VERIFY_DIR || 'verification'
mkdirSync(folder, { recursive:true })
assert(existsSync('dist/index.html'), 'Build the simulator before running verification.')
const server = await preview({ preview: { host:'127.0.0.1', port:4173 } })
let browser
const consoleErrors = [], pageErrors = [], requests = []
try {
  const chrome = process.env.CHROME_PATH || ['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync)
  browser = await chromium.launch({
    headless:true, executablePath:chrome,
    args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']
  })
  const page = await browser.newPage({viewport:{width:1440,height:900}})
  page.setDefaultTimeout(150000)
  page.on('console', m => {
    if (m.type()==='error') {
      consoleErrors.push(m.text())
      console.error(m.text())
    }
  })
  page.on('pageerror', e => {
    pageErrors.push(e.message)
    console.error(e)
  })
  page.on('requestfailed', r => requests.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) requests.push(r.url()) })
  await page.goto(server.resolvedUrls.local[0]+'?telemetry')
  const read = () => page.evaluate(()=>window.viper)
  const until = async (fn, arg) => {
    const handle = await page.waitForFunction(fn,arg)
    await handle.dispose()
  }
  const advance = async seconds => {
    const before = await read()
    await until(time => window.viper.time >= time, before.time+seconds)
  }
  const snap = async name => {
    const path=folder+'/'+name+'.png'
    await page.screenshot({path})
    console.log(path)
  }
  await until(()=> window.viper?.frames >= 3)
  await page.evaluate(()=>document.fonts.ready)
  const webgl = await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    const canvas=document.querySelector('#view')
    const gl=canvas.getContext('webgl2')
    const grid=document.createElement('canvas')
    grid.width=160
    grid.height=100
    const ctx=grid.getContext('2d')
    ctx.drawImage(canvas,0,0,160,100)
    const pixels=ctx.getImageData(0,0,160,100).data
    let bright=0, dark=0
    for(let i=1;i<pixels.length;i+=4) {
      if (pixels[i]>140) bright++
      if (pixels[i]<80) dark++
    }
    resolve({live:!!gl && !gl.isContextLost(), bright, dark, error:gl.getError()})
  })))
  assert(webgl.live && webgl.bright > 50 && webgl.dark > 50 && webgl.error === 0, JSON.stringify(webgl))
  const idle=await read()
  assert.equal(idle.phase,'idle')
  assert.equal(idle.mode,'keyboard')
  assert.equal(idle.film,false)
  console.log('Chromium '+browser.version()+' / WebGL2 canvas rendered / keyboard / film off')
  for (const selector of ['#identity', '.modes', '#launch']) {
    const rect = await page.locator(selector).boundingBox()
    assert(Math.abs(rect.x+rect.width/2-page.viewportSize().width/2)<1,selector+' off center')
  }
  console.log('Title, selector and launch button aligned') 
  await snap('launch-tube')
  await page.keyboard.press('Space')
  await until(()=>window.viper.phase==='launch' && window.viper.position[2] < -5)
  const moving=await read()
  assert(moving.speed>0 && moving.launch<1)
  await until(()=>window.viper.phase==='flight')
  const open=await read()
  assert(open.position[2]<=-300 && open.raiders>0 && !open.chase)
  console.log('Space: idle -> launch -> flight, 300 m traversed, '+open.raiders+' Raiders')
  await advance(1.35)
  assert((await read()).hostileBolts>0)
  await snap('cockpit-raiders')

  // Each input goes through Chromium keydown and keyup. Check signs in local
  // space to distinguish commanded yaw from the induced bank.
  for (const [code,axis,sign] of [['w',0,1],['s',0,-1],['a',1,1],['d',1,-1],['q',2,1],['e',2,-1]]) {
    const before=await read()
    await page.keyboard.down(code)
    await advance(.21)
    await page.keyboard.up(code)
    const after=await read()
    const delta=new Quaternion().fromArray(before.orientation).invert()
      .multiply(new Quaternion().fromArray(after.orientation))
    assert(delta.toArray()[axis]*sign>.01, code+' '+JSON.stringify(delta.toArray()))
    assert(Math.abs(delta.length()-1)<1e-6)
  }
  console.log('W/S pitch, A/D yaw, Q/E roll: all 6 signed orientation changes passed')
  for (const [key,sign] of [['r',1],['f',-1]]) {
    const before=await read()
    await page.keyboard.down(key)
    await advance(.13)
    await page.keyboard.up(key)
    assert(((await read()).throttle-before.throttle)*sign>0)
  }
  const normal=await read()
  await page.keyboard.down('Space')
  await page.keyboard.down('Shift')
  await advance(.24)
  const turbo=await read()
  await page.keyboard.up('Shift')
  await page.keyboard.up('Space')
  assert(turbo.turbo && turbo.boost<1 && turbo.speed>normal.speed && turbo.fov>normal.fov)
  assert(turbo.shots>=2 && turbo.shots%2===0)
  console.log('R/F throttle, Space twin shots, Shift speed, FOV and boost drain passed')
  for (const expected of [true,false]) {
    await page.keyboard.press('g')
    await advance(.05)
    assert.equal((await read()).film,expected)
    assert.equal(await page.getAttribute('#film','aria-pressed'),String(expected))
  }
  console.log('G: 1978 Film Mode off -> on -> off')
  for (const [key,prop] of [['c','chase'],['m','muted'],['h','paused']]) {
    await page.keyboard.press(key)
    const paused=await read()
    await until(frame=>window.viper.frames>frame,paused.frames)
    assert.equal((await read())[prop],true)
    if (key==='h') assert.equal((await read()).time,paused.time)
    await page.keyboard.press(key)
    assert.equal((await read())[prop],false)
  }
  await advance(.05)
  assert.equal((await read()).phase,'flight')
  console.log('C camera, M mute and H pause/resume passed')
  assert.deepEqual([consoleErrors,pageErrors,requests],[[],[],[]])
  console.log('Console errors: 0 / uncaught page errors: 0 / failed requests: 0')
} finally {
  await browser?.close()
  await new Promise(resolve=>server.httpServer.close(resolve))
}
