import './surface.css'
import { fronts, type Planet } from './brief'

const el = (id: string) => document.getElementById(id)!
export function picker(start: (planet: Planet, approach: boolean) => void) {
  const planets = Object.keys(fronts) as Planet[]
  let world = planets.find((p) => p === new URLSearchParams(location.search).get('assault')) || 'caprica'
  const root = document.createElement('div')
  root.id = 'pickerSheet'
  root.hidden = true
  root.innerHTML = `
    <main id="brief">
      <div class="series"><span></span>Quick drop<span></span></div>
      <div id="fronts">${planets.map((p, i) => `<button id="${p}"><i></i><small>0${i + 1}</small>${fronts[p].name}</button>`).join('')}</div>
      <div id="orders"></div>
      <div class="options"><button id="home">‹ Title</button><button id="book" aria-expanded="false">Colonial Warbook</button></div>
      <div class="options"><button id="direct">At LZ</button><button id="drop">Atmospheric entry</button></div>
    </main>`
  document.body.append(root)
  function select(p: Planet) {
    world = p
    for (const k of planets) el(k).setAttribute('aria-pressed', String(k === p))
    const f = fronts[p]
    el('orders').innerHTML =
      `<small>${f.sector}</small><h2>${f.title}</h2><p>${el('book').getAttribute('aria-expanded') === 'true' ? f.lore : f.orders}</p>`
  }
  const close = () => {
    root.hidden = true
    delete document.body.dataset.surface
    el('menu').inert = false
  }
  el('assault').onclick = () => {
    root.hidden = false
    el('menu').inert = true
    document.body.dataset.surface = 'picker'
    el(world).focus()
  }
  window.addEventListener('keydown', (e) => {
    if (!root.hidden && e.code === 'Escape') close()
  })
  select(world)
  for (const p of planets) el(p).onclick = () => select(p)
  el('home').onclick = close
  el('book').onclick = () => {
    el('book').setAttribute('aria-expanded', String(el('book').getAttribute('aria-expanded') !== 'true'))
    select(world)
  }
  el('direct').onclick = () => {
    close()
    start(world, false)
  }
  el('drop').onclick = () => {
    close()
    start(world, true)
  }
}
