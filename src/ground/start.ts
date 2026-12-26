import './surface.css'
import { fronts, type Planet } from './brief'
import { mobile } from '../mobileViewport'
import { Radio } from './radio'
import { play, studio } from './play'

const url = new URL(location.href)
const param = url.searchParams
const el = (id: string) => document.getElementById(id)!
const planets = Object.keys(fronts) as Planet[]
let world = planets.find((p) => p === param.get('assault')) || 'caprica'
const sound = new Radio()
document.body.id = 'surface'
document.title = 'Planetary Assault • Battlestar Galactica'
document.body.innerHTML = `
  <main id="brief">
    <div class="series"><span></span>Planetary Assault<span></span></div>
    <div id="fronts">${planets.map((p, i) => `<button id="${p}"><i></i><small>0${i + 1}</small>${fronts[p].name}</button>`).join('')}</div>
    <div id="orders"></div>
    <div class="options"><button id="home">‹ Title</button><button id="book" aria-expanded="false">Colonial Warbook</button></div>
    <div class="options"><button id="direct">Deploy</button><button id="drop">Orbital Drop-In</button></div>
  </main>`
function select(p: Planet) {
  world = p
  for (const k of planets) el(k).setAttribute('aria-pressed', String(k === p))
  const f = fronts[p]
  el('orders').innerHTML =
    `<small>${f.sector}</small><h2>${f.title}</h2><p>${el('book').getAttribute('aria-expanded') === 'true' ? f.lore : f.orders}</p>`
}
function back() {
  param.delete('assault')
  param.delete('drop')
  location.assign(url)
}
function deploy(drop: boolean) {
  sound.unlock()
  document.body.replaceChildren()
  play(world, mobile, drop, sound)
}
select(world)
for (const p of planets) el(p).onclick = () => select(p)
el('home').onclick = back
el('book').onclick = () => {
  el('book').setAttribute('aria-expanded', String(el('book').getAttribute('aria-expanded') !== 'true'))
  select(world)
}
el('direct').onclick = () => deploy(false)
el('drop').onclick = () => deploy(true)
window.addEventListener('keydown', (e) => {
  if (!el('brief')) return
  if (e.code === 'Escape') back()
  if (e.code === 'Space' && document.activeElement === document.body) {
    e.preventDefault()
    deploy(true)
  }
})
if (param.has('retry')) {
  const drop = param.get('retry') === 'drop'
  param.delete('retry')
  history.replaceState(null, '', url)
  deploy(drop)
}
if (param.has('plate')) {
  document.body.replaceChildren()
  if (param.get('plate') === 'studio') studio()
  else play(world, mobile, false, sound)
}
