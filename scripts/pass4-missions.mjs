// Supplemental scenario checks. Load the source Battle and terrain modules in a browser
// because the terrain builder needs Canvas2D. No live game state or plate controls are used.
// This is a model test with perfect aim. For real browser input see pass4-eyes.mjs.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const round = process.argv.slice(2).find(arg=>arg!=='--sortie')
assert(/^[1-6]$/.test(round), 'Usage: node scripts/pass4-missions.mjs N')
const sortie = process.argv.includes('--sortie')
const dir = sortie ? (process.env.PASS5A2 ? 'verification/pass5a2-round-' : 'verification/pass5a-round-') + round + '/model' : 'verification/pass4-round-' + round + '/playtest'
mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 4297, hmr: false } })
await server.listen()
let browser
const report = { modelOnly: true, idealAim: true, accelerated: true, checks: [], errors: [] }
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  const page = await browser.newPage()
  page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()) })
  page.on('pageerror', e => report.errors.push(e.stack || e.message))
  page.on('requestfailed', r => report.errors.push([r.url(), r.failure()]))
  page.on('response', r => { if (r.status() >= 400) report.errors.push([r.url(), r.status()]) })
  await page.route('**/scenario.html', route => route.fulfill({
    contentType: 'text/html', body: '<link rel="icon" href="data:,"><title>Scenario checks</title>',
  }))
  await page.goto(server.resolvedUrls.local[0] + 'scenario.html')
  for (const planet of ['caprica', 'kobol', 'carillon']) {
    const result = await page.evaluate(async planet => {
      const { Battle } = await import('/src/ground/battle.ts')
      const { makeArena } = await import('/src/ground/arena.ts')
      const { Scene } = await import('/node_modules/three/build/three.module.js')
      const map = makeArena(new Scene(), planet)
      const volleys=[]
      for(const touch of [false,true]){
        const patrol=new Battle(planet,map,()=>{},touch)
        // Standard centered aim during the first volley after leaving the cockpit.
        for(let i=0; i<54; i++) patrol.step(1/60,0,0,false,i>=24)
        volleys.push(patrol.kills)
      }
      const cues = []
      const b = new Battle(planet, map, cue => cues.push(cue))
      // Flood from the disembark point on the live collision layout.
      // Leave room for the pilot at corners and approach nodes from outside.
      const queue = [[0, 14]]
      const visited = new Set(['0,14'])
      const routes = b.nodes.map(() => false)
      for (let i = 0; i < queue.length; i++) {
        const [x,z] = queue[i]
        for (const [index,{pos}] of b.nodes.entries()) {
          if (Math.hypot(pos.x-x, pos.z-z) <= 1.8) routes[index] = true
        }
        for (const [u,v] of [[x-.5,z],[x+.5,z],[x,z-.5],[x,z+.5]]) {
          const key = u + ',' + v
          if (Math.abs(u)>23 || Math.abs(v)>22 || visited.has(key)) continue
          visited.add(key)
          if (b.blocked({x:u,y:map.height(u,v),z:v}, .44)) continue
          if (b.nodes.some(({pos}) => Math.hypot(u-pos.x,v-pos.z)<1)) continue
          queue.push([u,v])
        }
      }
      const pad = [[1.2,12],[7.6,12],[1.2,17],[7.6,17],[4.4,7.9],[4.4,14]]
      const clearance = pad.every(([x,z]) => Math.abs(map.height(x,z)-1)<.005 &&
        !map.cover.some(c => Math.abs(x-c.x)<c.w/2 && Math.abs(z-c.z)<c.d/2))
      const waves = [], radio = new Set(), objectives = new Set()
      let commander = 0, broken = false, lowShield = 100, stuck = 0, detour = 0
      const dt = 1 / 60
      // Aim from the current eye at a reachable enemy or relay. Rotate through the
      // available weapons to manage heat. Walk forward to get into the garrison.
      for (let i = 0; i < 180 * 60 && !b.ended; ++i) {
        lowShield = Math.min(lowShield, b.shield)
        if (waves.at(-1) !== b.wave) waves.push(b.wave)
        radio.add(b.radio.join(' — '))
        objectives.add(b.orders)
        const gold = b.enemies.find(u => u.gold)
        if (gold) {
          commander = Math.max(commander, gold.shield)
          if (commander && !gold.shield) broken = true
        }
        const options = b.enemies.sort((a, c) => a.pos.distanceTo(b.player) - c.pos.distanceTo(b.player))
        if (!b.defend) options.push(...b.nodes.filter(n => n.hp > 0))
        let fire = false
        for (const target of options) {
          const vec = target.pos.clone().sub(b.eye)
          vec.y += 'gold' in target ? 1.87 : 1.6
          b.yaw = Math.atan2(vec.x, -vec.z)
          b.pitch = Math.atan2(vec.y, Math.hypot(vec.x, vec.z))
          if (b.target().best === target) { fire = true; break }
        }
        if (b.jam[b.weapon]) b.equip(b.rifle && b.weapon !== 2 ? 2 : b.weapon === 0 ? 1 : 0)
        const breach = planet === 'carillon' && !b.breached
        const advance = breach || !fire && options.length
        const direction = breach || !advance ? 0 :
          Math.atan2(options[0].pos.x - b.player.x, b.player.z - options[0].pos.z)
        // If direct pursuit runs into a pillar, strafe across its face for a few metres.
        if (stuck >= 8) { detour = 28; stuck = 0 }
        const turn = direction - b.yaw + (detour-- > 0 ? Math.PI / 2 : 0)
        if (advance) b.jump()
        const previous = b.player.clone()
        b.step(dt, advance ? Math.sin(turn) : 0, advance ? Math.cos(turn) : 0, true, fire)
        stuck = advance && Math.hypot(previous.x - b.player.x, previous.z - b.player.z) < dt * 3 ? stuck + 1 : 0
      }
      radio.add(b.radio.join(' — '))
      const success = b.ended === 'Mission complete' && commander > 0 && broken &&
        (planet === 'caprica' ? waves.join('') === '123' : b.remaining === 0) &&
        (planet !== 'carillon' || b.breached) && cues.includes('command') && cues.includes('break')
      // Idle session should end in defeat. Check the alarm and shield break path.
      const warnings = []
      const idle = new Battle(planet, map, cue => warnings.push(cue))
      while (idle.time < 181 && !idle.ended) idle.step(dt, 0, 0, false, false)
      const loss = !!idle.ended && idle.ended !== 'Mission complete' &&
        warnings.includes('alarm') && warnings.includes('break')
      // Delay check isolates the timer from follow-up impacts and loot.
      const sounds = []
      const wounded = new Battle(planet, map, cue => sounds.push(cue))
      wounded.hurtPlayer(46)
      const afterHit = wounded.shield
      let started, full
      for (let i = 0; i < 6 * 60; i++) {
        // Break line of sight behind the parked Viper before attempting to recover.
        if (planet === 'kobol') wounded.step(dt, i < 65 ? 0 : 1, i < 65 ? -1 : 0, true, false)
        else wounded.step(dt, i < 100 ? 1 : -1, -0.4, true, false)
        if (wounded.shield > afterHit && !started) started = wounded.time
        if (wounded.shield === 100) { full = wounded.time; break }
      }
      const regen = started > 3.5 && started < 3.7 && full > 5 && sounds.includes('regen')
      return { planet, success, loss, regen, volleys, routes, clearance, waves, kills: b.kills, time: b.time, commander, broken, lowShield,
        fired: b.fired, ended: b.ended, remaining: b.remaining, position: b.player.toArray(),
        objectives: [...objectives], radio: [...radio], cues: [...new Set(cues)],
        defeat: idle.ended, afterHit, started, full }
    }, planet)
    report.checks.push(result)
    console.log(result)
    if (!result.success || !result.loss || !result.regen || !result.clearance || !result.routes.every(Boolean)) process.exitCode = 1
  }
} finally {
  await browser?.close()
  await server.close()
  console.log('Errors', report.errors)
  if (report.errors.length) process.exitCode = 1
  writeFileSync(dir + '/missions.json', JSON.stringify(report, null, 2) + '\n')
}
