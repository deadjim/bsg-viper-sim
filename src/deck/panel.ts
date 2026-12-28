import { fronts, type Planet } from '../ground/brief'
import { mobile } from '../mobileViewport'
import { labels, rooms, type Area } from './plan'
import './panel.css'

const planets = Object.keys(fronts) as Planet[]
const $ = (id: string) => document.getElementById(id)!
const button = (id: string, text: string, key = '') =>
  '<button id="' + id + '">' + (key && !mobile ? '<kbd>' + key + '</kbd>' : '') + text + '</button>'

export class Panel {
  root = document.createElement('div')
  keys = new Set<string>()
  stick = { x: 0, y: 0 }
  look = { x: 0, y: 0 }
  mode: 'walk' | 'chart' | 'brief' = 'walk'
  target: Planet = 'caprica'
  private selection: Planet = 'caprica'
  private lastAction = ''
  private drag?: { id: number; x: number; y: number }
  private thumb?: number
  constructor(
    private completed: Set<Planet>,
    private goto: (area: Area) => void,
    private use: () => void,
    private film: () => void,
    private stop: () => void,
    private mute: () => void,
  ) {
    const root = this.root
    root.id = 'ship'
    root.hidden = true
    root.innerHTML = `
      <div id="deckLocation"><i></i><div><small>GALACTICA  /  07</small><b></b><span id="deckExit"></span></div></div>
      <div id="deckTools">${button('deckFilm', '1978', 'V')}${button('deckChart', 'Deck plan', 'Tab')}</div>
      ${button('deckUse', '')}${button('walking', '')}
      ${
        mobile
          ? '<div id="walkPad" aria-label="Walk stick"><i></i></div><div id="lookPad">‹ &nbsp;LOOK&nbsp; ›</div>'
          : '<div id="walkKeys">WASD &nbsp; Move　 Shift &nbsp; Sprint　 Drag / Arrows &nbsp; Look</div>'
      }
      <div id="shipSheet" hidden>
       <section role="dialog" aria-label="Deck plan" id="shipChart">
        <small>DECK 07　 /　 GALACTICA</small><h2>Quick walk</h2>
        <div>${rooms.map((id, i) => button('walk-' + id, labels[id], String(i + 1))).join('')}</div>
        <p>${mobile ? 'Drag to look. Use the stick to take over.' : 'Move to take over. Use Q / E or arrows to turn and E to interact.'}</p>
       </section>
       <section id="briefing" role="dialog" aria-label="Mission briefing">
        <small>BLUE SQUADRON　 /　 MISSION BRIEFING</small>
        <div>${planets.map((p, i) => button('brief-' + p, fronts[p].name, String(i + 1))).join('')}</div>
        <h2></h2><p></p><strong></strong>${button('lockTarget', 'Lock target', 'Enter')}
       </section>
       ${button('deckClose', 'Back to deck', 'Esc')}
      </div>`
    document.body.append(root)
    $('deckUse').onclick = () => this.use()
    $('deckFilm').onclick = () => this.film()
    $('deckChart').onclick = () => this.show('chart')
    $('deckClose').onclick = () => this.show('walk')
    $('walking').onclick = () => this.stop()
    $('lockTarget').onclick = () => {
      this.target = this.selection
      this.show('walk')
    }
    for (const id of rooms)
      $('walk-' + id).onclick = () => {
        this.show('walk')
        this.goto(id)
      }
    for (const p of planets) $('brief-' + p).onclick = () => this.select(p)
    window.addEventListener('keydown', (e) => {
      if (root.hidden || e.ctrlKey || e.altKey || e.metaKey) return
      const k = e.code
      if (k === 'Tab' || k.startsWith('Arrow')) e.preventDefault()
      if (e.repeat) return
      if (['Tab', 'Escape', 'KeyH'].includes(k)) {
        this.show(this.mode === 'walk' ? 'chart' : 'walk')
        return
      }
      const n = Number(k.at(-1)) - 1
      if (this.mode === 'brief') {
        if (k.startsWith('Digit') && planets[n]) this.select(planets[n])
        if (k === 'Enter' || k === 'KeyE') $('lockTarget').click()
        if (k === 'ArrowLeft' || k === 'ArrowRight')
          this.select(planets[(planets.indexOf(this.selection) + (k === 'ArrowLeft' ? 2 : 1)) % 3])
      } else if (k.startsWith('Digit') && rooms[n]) $('walk-' + rooms[n]).click()
      else if (this.mode === 'walk') {
        if (k === 'KeyE' && this.lastAction) {
          this.use()
          return
        }
        if (k === 'KeyV' || k === 'KeyG') this.film()
        if (k === 'KeyM') this.mute()
        if (/^Key[WASDQE]$|^Arrow/.test(k)) this.stop()
        this.keys.add(k)
      }
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    window.addEventListener('blur', () => this.reset())
    window.addEventListener('resize', () => this.reset())
    root.onpointerdown = (e) => {
      if (this.mode !== 'walk' || (e.target as Element).closest('button') || e.button !== 0) return
      e.preventDefault()
      root.setPointerCapture(e.pointerId)
      if (mobile && (e.target as Element).closest('#walkPad')) {
        this.stop()
        this.thumb = e.pointerId
        this.move(e)
      } else this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    root.onpointermove = (e) => this.move(e)
    root.onlostpointercapture =
      root.onpointerup =
      root.onpointercancel =
        (e: PointerEvent) => {
          if (this.drag?.id === e.pointerId) this.drag = undefined
          if (this.thumb === e.pointerId) this.center()
        }
  }
  private center() {
    this.thumb = undefined
    this.stick.x = this.stick.y = 0
    if (mobile) $('walkPad').firstElementChild!.removeAttribute('style')
  }
  reset() {
    this.keys.clear()
    this.center()
    this.drag = undefined
    this.look.x = this.look.y = 0
  }
  private move(e: PointerEvent) {
    if (e.pointerId === this.thumb) {
      const rect = $('walkPad').getBoundingClientRect()
      const x = e.clientX - rect.x - rect.width / 2,
        y = e.clientY - rect.y - rect.height / 2
      const range = rect.width * 0.345,
        dist = Math.max(range, Math.hypot(x, y))
      this.stick.x = x / dist
      this.stick.y = y / dist
      $('walkPad').firstElementChild!.setAttribute(
        'style',
        'transform:translate(' + this.stick.x * range + 'px,' + this.stick.y * range + 'px)',
      )
    }
    if (e.pointerId === this.drag?.id) {
      const k = mobile ? 0.006 : 0.004
      this.look.x += (e.clientX - this.drag.x) * k
      this.look.y += (e.clientY - this.drag.y) * k
      this.drag.x = e.clientX
      this.drag.y = e.clientY
    }
  }
  private select(p: Planet) {
    this.selection = p
    for (const id of planets) $('brief-' + id).setAttribute('aria-pressed', String(p === id))
    const f = fronts[p],
      el = $('briefing')
    el.querySelector('h2')!.textContent = f.title
    el.querySelector('p')!.textContent = f.lore
    el.querySelector('strong')!.textContent = (this.completed.has(p) ? 'CLEARED  /  ' : '') + f.orders
    $('lockTarget').innerHTML = (mobile ? '' : '<kbd>Enter</kbd>') + 'Lock ' + f.name
  }
  show(mode: Panel['mode']) {
    this.reset()
    this.mode = mode
    $('shipSheet').hidden = mode === 'walk'
    $('briefing').hidden = mode !== 'brief'
    $('shipChart').hidden = mode !== 'chart'
    if (mode === 'brief') this.select(this.target)
    if (mode !== 'walk') this.stop()
  }
  bearing(angle: number, distance: number) {
    const exit = $('deckExit')
    const direction = ['↑', '↖', '←', '↙', '↓', '↘', '→', '↗'][(8 + Math.round((angle * 4) / Math.PI)) % 8]
    const label = distance > 1.5 ? direction + '  TRANSIT    ' + Math.round(distance) + ' m' : ''
    if (exit.textContent !== label) exit.textContent = label
  }
  refresh(area: Area, action: string, going: Area | undefined, film: boolean) {
    const tag = $('deckLocation').querySelector('b')!
    if (tag.textContent !== labels[area]) {
      tag.textContent = labels[area]
      for (const id of rooms) $('walk-' + id).setAttribute('aria-current', String(area === id))
    }
    const nav = $('deckLocation').querySelector('small')!
    const course = '07   /   NAV   ' + this.target.toUpperCase()
    if (nav.textContent !== course) nav.textContent = course
    $('deckFilm').setAttribute('aria-pressed', String(film))
    this.lastAction = going ? '' : action
    const use = $('deckUse')
    use.hidden = !action || !!going
    if (action && use.dataset.action !== action) {
      use.innerHTML = (mobile ? '' : '<kbd>E</kbd>') + action
      use.dataset.action = action
    }
    $('walking').hidden = !going
    if (going && $('walking').textContent !== labels[going] + '   ×')
      $('walking').textContent = labels[going] + '   ×'
  }
}
