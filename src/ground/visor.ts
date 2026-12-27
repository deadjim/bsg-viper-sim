import { PerspectiveCamera, Vector3, MathUtils } from 'three'
import { fronts, weapons } from './brief'
import type { Battle } from './battle'
import { canBoard, lz } from './landing'
import type { Radio } from './radio'

const el = (id: string) => document.getElementById(id)!
const html = (id: string, str: string) => {
  const node = el(id)
  if (node.dataset.value !== str) {
    node.innerHTML = str
    node.dataset.value = str
  }
}
const { PI } = Math
const glyph = (path: string) => `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`
export function visor(
  game: Battle,
  sound: Radio,
  mobile: boolean,
  root: HTMLElement,
  board: () => void,
  retry: () => void,
  title: () => void,
) {
  const f = fronts[game.planet]
  const controller = new AbortController()
  const { signal } = controller
  const listen = <K extends keyof WindowEventMap>(type: K, handler: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(type, handler, { signal })
  root.innerHTML = `
    <div id="field" aria-label="Planetary Assault"></div>
    <div id="overlay">
      <div id="hit"></div>
      <canvas id="marks"></canvas><canvas id="radar" width="400" height="400"></canvas>
      <div id="panel"></div>
      <div id="vigor"><div id="power"><i></i></div><div id="armor"><i></i></div><span></span></div>
      <div id="tools"><button id="vintage" aria-label="1978 Film Mode">1978</button>
        <button id="mute" aria-label="Mute">${glyph('M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14')}</button>
        <button id="pause" aria-label="Pause and controls">${glyph('M8 5h2v14H8z M14 5h2v14h-2z')}</button></div>
      <div id="mag"></div><div id="comms"></div><div id="toast"></div>
      <div id="padMove" aria-label="Move" ${mobile ? '' : 'hidden'}><i></i></div>
      <div id="triggers" ${mobile ? '' : 'hidden'}>
        <button id="hop">${glyph('M4 15l8-8 8 8M4 21l8-8 8 8')}Jump</button>
        <button id="charge">${glyph('M10 7h6l3 5v6l-3 3H8l-3-3v-6l3-5zM10 7V3h6l5 7M6 14h12M12 8v12')}Grenade</button>
        <button id="cycle">${glyph('M3 8h17l-4-4M21 16H4l4 4')}Weapon</button>
        <button id="trigger"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/></svg>Fire</button>
      </div>
      <button id="board">Board Viper</button><div id="extract"></div>
    </div>
    <main id="report" hidden><small>${f.name} / ${f.sector}</small><h2></h2><p></p>
      <div class="options"><button id="title">Title</button><button id="warbook">Warbook</button><button id="again">Resume</button></div>
    </main>`
  const canvas = el('field')
  const marks = (el('marks') as HTMLCanvasElement).getContext('2d')!
  const radar = (el('radar') as HTMLCanvasElement).getContext('2d')!
  const keys = new Set<string>(),
    pointers = new Map<number, { name: string; x: number; y: number }>()
  let stickX = 0,
    stickZ = 0,
    tap = false,
    mouse = false,
    turnTime = 0
  const state = { paused: false, film: false, swayX: 0, swayY: 0 }
  const reset = () => {
    keys.clear()
    for (const { name } of pointers.values()) el(name).classList.remove('down')
    pointers.clear()
    stickX = stickZ = 0
    mouse = tap = false
    el('padMove').firstElementChild!.removeAttribute('style')
  }
  function pause(active: boolean) {
    state.paused = active
    reset()
    if (document.pointerLockElement) document.exitPointerLock()
    el('report').hidden = !active
    if (!active) return
    el('again').innerText = game.failed ? 'Replay' : 'Resume'
    el('report').querySelector('h2')!.innerText = game.ended || 'Assault paused'
    el('report').querySelector('p')!.innerHTML = game.failed
      ? game.kills + ' kills  •  ' + Math.floor(game.time) + ' seconds<br>' + game.radio.join(' — ')
      : f.orders +
        '<br><br>' +
        (mobile
          ? '<b>Move</b> with the stick. Push to the rim to sprint.<br>Drag on the scene or FIRE to aim. Hold FIRE to shoot.'
          : '<b>WASD</b> move · <b>Shift</b> sprint · <b>Space</b> jump<br><b>Click</b> to lock mouse · <b>Arrows</b> aim · <b>Q / E</b> turn · <b>E</b> board near ship<br><b>F / Click</b> fire · <b>G</b> grenade · <b>1 / 2 / 3</b> weapons<br><b>V</b> film · <b>M</b> mute · <b>H / Esc</b> pause') +
        '<br>Walk over drops to recover rifles, shields and charges.'
  }
  const film = () => {
    state.film = !state.film
    document.body.classList.toggle('film', state.film)
    el('view').classList.toggle('vintage', state.film)
    el('vintage').classList.toggle('on', state.film)
  }
  const showAudio = () => {
    el('mute').classList.toggle('on', sound.muted)
    el('mute').innerHTML = sound.muted
      ? glyph('M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6')
      : glyph('M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14')
  }
  showAudio()
  const mute = () => {
    sound.toggle()
    showAudio()
  }
  el('mute').onclick = mute
  el('vintage').onclick = film
  el('pause').onclick = () => pause(true)
  el('again').onclick = () => (game.failed ? retry() : pause(false))
  el('title').onclick = title
  el('warbook').onclick = () => {
    const p = el('report').querySelector('p')!
    if (p.textContent === f.lore) pause(true)
    else p.textContent = f.lore
  }
  el('board').onclick = board
  const aim = (x: number, y: number) => {
    game.yaw += x
    game.pitch = MathUtils.clamp(game.pitch - y, -1.35, 1.3)
    state.swayX = MathUtils.clamp(state.swayX + x * 5, -1, 1)
    state.swayY = MathUtils.clamp(state.swayY + y * 5, -1, 1)
  }
  listen('keydown', (e) => {
    sound.unlock()
    if (e.repeat || game.failed || e.metaKey || e.ctrlKey || e.altKey) return
    if (['Escape', 'KeyH'].includes(e.code)) {
      pause(!state.paused)
      return
    }
    if (state.paused) return
    if (e.code === 'Space') {
      e.preventDefault()
      game.jump()
    }
    if (e.code === 'KeyV') film()
    if (e.code === 'KeyM') mute()
    if (e.code === 'KeyE' && canBoard(game.player)) {
      board()
      return
    }
    if (e.code === 'KeyG') game.grenade()
    if (e.code === 'KeyF') tap = true
    if (/^Digit[123]$/.test(e.code)) game.equip(Number(e.code.slice(-1)) - 1)
    keys.add(e.code)
  })
  listen('keyup', (e) => keys.delete(e.code))
  listen('blur', () => {
    if (!state.paused && !game.failed) pause(true)
  })
  listen('resize', reset)
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && !game.failed) pause(true)
    },
    { signal },
  )
  document.addEventListener(
    'pointerlockchange',
    () => {
      if (!document.pointerLockElement && !state.paused && !game.failed) pause(true)
    },
    { signal },
  )
  document.addEventListener(
    'mousemove',
    (e) => {
      if (document.pointerLockElement === canvas && !state.paused)
        aim(e.movementX * 0.0023, e.movementY * 0.0023)
    },
    { signal },
  )
  const motion = (e: PointerEvent) => {
    const finger = pointers.get(e.pointerId)
    if (!finger) return
    if (finger.name === 'padMove') {
      const box = el('padMove').getBoundingClientRect()
      const dx = e.clientX - box.left - box.width / 2,
        dy = e.clientY - box.top - box.height / 2
      const r = box.width * 0.32,
        scale = Math.max(r, Math.hypot(dx, dy))
      stickX = dx / scale
      stickZ = -dy / scale
      el('padMove').firstElementChild!.setAttribute(
        'style',
        `transform:translate(${stickX * r}px,${-stickZ * r}px)`,
      )
    } else if ((finger.name === 'field' || finger.name === 'trigger') && !document.pointerLockElement) {
      const gain = mobile ? 0.0046 : 0.0023
      aim((e.clientX - finger.x) * gain, (e.clientY - finger.y) * gain * 0.82)
    }
    finger.x = e.clientX
    finger.y = e.clientY
  }
  for (const name of ['field', 'padMove', 'trigger', 'cycle', 'hop', 'charge']) {
    const button = el(name)
    button.onpointerdown = (e) => {
      if (state.paused || game.failed || e.button !== 0) return
      sound.unlock()
      e.preventDefault()
      if (name === 'field' && !mobile) {
        if (!document.pointerLockElement) canvas.requestPointerLock?.()?.catch(() => {})
        mouse = tap = true
      }
      if (name === 'hop') game.jump()
      if (name === 'trigger') tap = true
      if (name === 'charge') game.grenade()
      if (name === 'cycle') game.equip((game.weapon + 1) % (game.rifle ? 3 : 2))
      if (!document.pointerLockElement && button.hasPointerCapture(e.pointerId) === false && mobile)
        button.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { name, x: e.clientX, y: e.clientY })
      button.classList.add('down')
      motion(e)
    }
  }
  const release = (e: PointerEvent) => {
    const p = pointers.get(e.pointerId)
    if (!p) return
    if (p.name === 'field') mouse = false
    if (p.name === 'padMove') {
      stickX = stickZ = 0
      el('padMove').firstElementChild!.removeAttribute('style')
    }
    el(p.name).classList.remove('down')
    pointers.delete(e.pointerId)
  }
  listen('pointermove', motion)
  listen('pointerup', release)
  listen('pointercancel', release)
  if (mobile) listen('lostpointercapture', release)
  const held = (...codes: string[]) => Number(codes.some((c) => keys.has(c)))
  function step(dt: number) {
    const dx = held('ArrowRight', 'KeyE') - held('ArrowLeft', 'KeyQ')
    const dy = held('ArrowDown') - held('ArrowUp')
    turnTime = dx || dy ? turnTime + dt : 0
    const gain = 0.62 + Math.min(1, turnTime * 3.5) * 1.65
    aim(dx * gain * dt, dy * gain * 0.65 * dt)
    state.swayX *= Math.exp(-9 * dt)
    state.swayY *= Math.exp(-9 * dt)
    const fire = tap || mouse || keys.has('KeyF') || [...pointers.values()].some((p) => p.name === 'trigger')
    const stride = game.stride
    game.step(
      dt,
      stickX + held('KeyD') - held('KeyA'),
      stickZ + held('KeyW') - held('KeyS'),
      !!held('ShiftLeft', 'ShiftRight') || Math.hypot(stickX, stickZ) > 0.96,
      fire,
    )
    if (game.grounded && Math.floor(game.stride / PI) !== Math.floor(stride / PI)) sound.play('step')
    tap = false
    if (game.failed && game.ending > 1.5) pause(true)
  }
  function tracker() {
    const ctx = radar
    ctx.clearRect(0, 0, 400, 400)
    ctx.save()
    ctx.translate(200, 200)
    const circle = (r: number, fill?: string) => {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, 2 * PI)
      if (fill) {
        ctx.fillStyle = fill
        ctx.fill()
      }
      ctx.stroke()
    }
    ctx.lineWidth = 3
    ctx.strokeStyle = '#98f8ffba'
    circle(189, '#021524d9')
    ctx.strokeStyle = '#83dfec55'
    for (const r of [60, 120, 176]) circle(r)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, 176, -2.38, -0.76)
    ctx.closePath()
    ctx.fillStyle = '#61daff2b'
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 60; i++) {
      ctx.rotate(PI / 30)
      ctx.fillStyle = '#b1f6ffa8'
      ctx.fillRect(-1.4, 177, 3, i % 5 ? 5 : 11)
    }
    ctx.rotate(-game.yaw)
    const plot = (pos: Vector3, color: string, kind: string) => {
      const dx = pos.x - game.player.x,
        dz = pos.z - game.player.z
      const gain = 165 / Math.max(28, Math.hypot(dx, dz))
      ctx.save()
      ctx.translate(dx * gain, dz * gain)
      ctx.rotate(game.yaw + PI / 4)
      ctx.shadowColor = color
      ctx.shadowBlur = 15
      ctx.fillStyle = ctx.strokeStyle = color
      if (kind === 'node') {
        ctx.lineWidth = 5
        ctx.strokeRect(-12, -12, 24, 24)
      } else if (kind === 'loot') ctx.fillRect(-6, -6, 12, 12)
      else circle(9, color)
      ctx.restore()
    }
    plot(lz, '#a8faff', 'node')
    game.loot.forEach((p) => plot(p, '#61ffd1', 'loot'))
    for (const n of game.nodes) if (n.hp > 0) plot(n.pos, '#ffd052', 'node')
    for (const u of game.enemies) plot(u.pos, u.gold ? '#ff962f' : '#ff4941', 'unit')
    ctx.rotate(game.yaw)
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(0, -14)
    ctx.lineTo(11, 11)
    ctx.lineTo(0, 6)
    ctx.lineTo(-11, 11)
    ctx.fill()
    ctx.restore()
  }
  function draw(cam: PerspectiveCamera) {
    const g = game
    const boardable = canBoard(g.player) && !g.failed
    el('board').hidden = !boardable
    el('board').textContent = (mobile ? '' : '[E] ') + 'Board Viper'
    el('extract').hidden = boardable || g.failed
    const delta = lz.clone().sub(g.player)
    const heading = Math.atan2(delta.x, -delta.z) - g.yaw
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((heading * 4) / PI) % 8) + 8) % 8]
    el('extract').textContent = arrow + ' VIPER  ' + Math.round(delta.length()) + ' m'
    tracker()
    const timer =
      g.planet === 'carillon' ? Math.floor(g.clock / 60) + ':' + String(g.clock % 60).padStart(2, '0') : ''
    const phase = g.defend ? 'Wave ' + g.wave + '/3' : timer || (g.wave === 3 ? 'Command' : 'Patrol')
    html(
      'panel',
      '<b>' + f.name + '  /  ' + phase + '</b>' + (g.won ? 'Mission complete · Return to Viper' : g.orders),
    )
    const w = g.weapon
    html(
      'mag',
      '<b>' +
        weapons[w] +
        '</b><div id="heat"><i style="width:' +
        Math.round(100 * g.heat[w]) +
        '%"></i></div>' +
        (g.jam[w] ? 'COOLING' : Math.round(100 * g.heat[w]) + '% HEAT') +
        '  /  ' +
        g.charges +
        ' CHG',
    )
    el('vigor').style.color = g.shield < 25 ? '#ff6558' : ''
    el('power').firstElementChild!.setAttribute('style', 'width:' + g.shield + '%')
    el('armor').firstElementChild!.setAttribute('style', 'width:' + g.armor + '%')
    el('vigor').lastElementChild!.textContent =
      (g.shield < 25 ? 'LOW SHIELD  ' : g.regen && g.shield < 100 ? 'RECHARGING  ' : 'SHIELD  ') +
      Math.ceil(g.shield)
    el('hit').style.color = g.shield ? '#52d8ff' : '#ff281a'
    el('hit').style.opacity = String(g.hurt * 0.82)
    el('toast').hidden = g.until < g.time
    if (el('toast').textContent !== g.message) el('toast').textContent = g.message
    el('comms').hidden = g.radioUntil < g.time
    html('comms', '<b>▥ &nbsp; ' + g.radio[0] + '</b>' + g.radio[1])
    const ctx = marks,
      dpr = Math.min(devicePixelRatio, 2),
      width = innerWidth,
      height = innerHeight
    if (ctx.canvas.width !== Math.round(width * dpr) || ctx.canvas.height !== Math.round(height * dpr)) {
      ctx.canvas.width = Math.round(width * dpr)
      ctx.canvas.height = Math.round(height * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, width * dpr * 0.5, height * dpr * 0.5)
    ctx.clearRect(-width / 2, -height / 2, width, height)
    ctx.shadowColor = '#000'
    ctx.shadowBlur = 4
    ctx.lineWidth = mobile ? 1.6 : 2
    ctx.font = (mobile ? '11' : '14') + 'px "IBM Plex Mono"'
    ctx.textAlign = 'center'
    for (const n of g.nodes) {
      if (n.hp <= 0) continue
      const p = n.pos.clone()
      p.y += 3.65
      p.project(cam)
      const bearing = (g.defend || (mobile && width < height)) && Math.abs(p.x) > 0.8
      if (p.z > 1 || (!bearing && Math.abs(p.x) > 0.92) || (!g.defend && p.y > 0.77)) continue
      const x = ((bearing ? Math.sign(p.x) * 0.8 : p.x) * width) / 2
      const direction = bearing ? (p.x < 0 ? '← ' : '→ ') : ''
      let y = (-p.y * height) / 2
      if (g.defend) y = Math.max(y - 4, (mobile ? 93 : 111) - height / 2)
      // Preserve the bearing to each beacon even when the radio occupies its label.
      const reserved = (mobile ? (width < height ? 215 : 116) : 0.04 * height + 217) - height / 2
      if (x < -width * 0.115 && y < reserved + 27 && !el('comms').hidden) {
        if (y < reserved - 78 && !g.defend) continue
        y = Math.max(y, reserved + 30)
      }
      ctx.fillStyle = ctx.strokeStyle = '#ffdc7a'
      if (g.defend) {
        ctx.fillStyle = '#091221ee'
        ctx.beginPath()
        ctx.arc(x, y, mobile ? 10 : 12, 0, 2 * PI)
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        for (const shift of [-3, 2]) {
          ctx.moveTo(x - 5, y + shift + 2)
          ctx.lineTo(x, y + shift - 1)
          ctx.lineTo(x + 5, y + shift + 2)
        }
        ctx.stroke()
        ctx.fillStyle = '#ffdc7a'
      } else {
        ctx.beginPath()
        ctx.moveTo(x, y - 7)
        ctx.lineTo(x - 7, y)
        ctx.lineTo(x, y + 7)
        ctx.lineTo(x + 7, y)
        ctx.closePath()
        ctx.stroke()
      }
      const caption = direction + (g.defend ? 'EVAC  ' : '') + Math.round(g.player.distanceTo(n.pos)) + ' m'
      ctx.strokeStyle = '#1c1019'
      ctx.lineWidth = 3
      const labelY = y - (g.defend ? 17 : 13)
      const room = (width - ctx.measureText(caption).width) * 0.5 - 6
      const labelX = g.defend ? Math.min(room, Math.max(-room, x)) : x
      ctx.strokeText(caption, labelX, labelY)
      ctx.fillText(caption, labelX, labelY)
      ctx.lineWidth = mobile ? 1.6 : 2
    }
    const target = g.target().best
    ctx.strokeStyle = ctx.fillStyle = g.confirmed > 0 ? '#ffb543' : target ? '#ff6045' : '#dcfdff'
    ctx.beginPath()
    ctx.arc(0, 0, 1.8, 0, 2 * PI)
    ctx.fill()
    if (g.confirmed > 0) {
      if (g.headshot) ctx.fillText('CRITICAL', 0, -30)
      ctx.rotate(PI / 4)
    }
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.arc(0, 0, mobile ? 10 : 16, 0.24, 1.33)
      ctx.stroke()
      ctx.fillRect(-1, mobile ? 6 : 10, 2, mobile ? 6 : 10)
      ctx.rotate(PI * 0.5)
    }
  }
  return {
    state,
    draw,
    step,
    film,
    dispose() {
      controller.abort()
      if (document.pointerLockElement === canvas) document.exitPointerLock()
      root.replaceChildren()
    },
  }
}
