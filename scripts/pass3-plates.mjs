// Production-only fixed-camera proofs. The inset is a nearest-neighbor crop
// of the unmodified desktop screenshot, never a separate high-resolution render.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const round = process.argv[2]
assert(/^[1-6]$/.test(round), 'Usage: npm run pass3:plates -- N')
for (const file of ['index.html', 'mobile.html']) assert(existsSync('dist/' + file), 'Run npm run build')
const dir = process.argv[3] ?? 'verification/pass3-round-' + round
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4191 } })
const launchBrowser = () => chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
let browser = await launchBrowser()
const log = { browser: browser.version(), errors: [], frames: [] }

async function open(width, height, mobile = false) {
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile,
  })
  page.setDefaultTimeout(90000)
  page.on('console', m => { if (m.type() === 'error') log.errors.push(m.text()) })
  page.on('pageerror', e => log.errors.push(e.message))
  page.on('requestfailed', r => log.errors.push(r.url()))
  page.on('response', r => { if (r.status() >= 400) log.errors.push([r.url(), r.status()]) })
  await page.goto(server.resolvedUrls.local[0] + (mobile ? 'mobile.html' : '') + '?plates&telemetry')
  await page.waitForSelector('body[data-frame="0"]', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function capture(page, index, name) {
  const snapshot = await page.evaluate(i => {
    window.dispatchEvent(new CustomEvent('plate', { detail: i }))
    const { phase, mode, time, film, raiders } = window.viper
    return { phase, mode, time, film, raiders, size: [innerWidth, innerHeight, devicePixelRatio] }
  }, index)
  assert.equal(snapshot.phase, index ? 'flight' : 'idle')
  assert.equal(snapshot.film, index === 6)
  assert.equal(snapshot.mode, name.includes('mobile') ? 'touch' : 'keyboard')
  log.frames.push({ name, ...snapshot })
  const path = dir + '/' + name + '.png'
  await page.screenshot({ path, animations: 'disabled' })
  console.log(path)
}

async function detail(page) {
  const data = file => 'data:image/png;base64,' + readFileSync(file).toString('base64')
  const after = data(dir + '/02-desktop-space.png')
  const before = existsSync('verification/round-4/02-cockpit-space.png')
    ? data('verification/round-4/02-cockpit-space.png') : null
  const { inset, metrics } = await page.evaluate(async ({ after, before }) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1440
    canvas.height = 900
    const c = canvas.getContext('2d', { willReadFrequently: true })
    // Interpolate the red/chroma threshold on each scanline. Fit each
    // edge independently, excluding the nose cap and the dashboard lip.
    async function measure(src) {
      const shot = new Image()
      shot.src = src
      await shot.decode()
      c.drawImage(shot, 0, 0)
      const pixels = c.getImageData(660, 503, 120, 85).data
      const edges = [-1, 1].map(side => {
        const positions = []
        for (let y = 0; y < 85; y++) {
          const red = x => {
            const i = 4 * (y * 120 + x)
            return (pixels[i] - pixels[i + 1]) / Math.max(1, pixels[i])
          }
          // Search inward so cross-panel seams inside the stripe cannot be
          // mistaken for its outer boundary.
          for (let x = 60 + 55 * side; x !== 60; x -= side) {
            if (red(x) >= .22 && red(x + side) < .22) {
              positions.push([y, x + side * (red(x) - .22) / (red(x) - red(x + side))])
              break
            }
          }
        }
        const mean = f => positions.reduce((sum, [y, x]) => sum + f(y, x), 0) / positions.length
        const center = mean(y => y)
        const intercept = mean((y, x) => x)
        const slope = mean((y, x) => (y - center) * (x - intercept)) / mean(y => (y - center) ** 2)
        const rms = Math.sqrt(mean((y, x) => (x - intercept - slope * (y - center)) ** 2))
        return { rows: positions.length, slope, rmsPixels: rms }
      })
      return { shot, edges }
    }
    const previous = before && (await measure(before)).edges
    const { shot, edges } = await measure(after)
    c.imageSmoothingEnabled = false
    c.fillStyle = '#121b24'
    c.fillRect(325, 14, 790, 370)
    c.drawImage(shot, 590, 486, 260, 116, 330, 31, 780, 348)
    c.fillStyle = '#ffe4b4'
    c.font = '11px monospace'
    c.fillText('COCKPIT    /    3× PIXEL DETAIL', 333, 26)
    return { inset: canvas.toDataURL().split(',')[1], metrics: { previous, current: edges } }
  }, { before, after })
  log.stripe = metrics
  const path = dir + '/01-nose-closeup.png'
  writeFileSync(path, Buffer.from(inset, 'base64'))
  console.log(path, metrics)
}

try {
  const desktop = await open(1440, 900)
  await desktop.evaluate(() => window.dispatchEvent(new CustomEvent('plate', { detail: 1 })))
  await capture(desktop, 2, '02-desktop-space')
  await detail(desktop)
  await desktop.close()
  const landscape = await open(852, 393, true)
  await capture(landscape, 0, '03-mobile-title-landscape')
  await capture(landscape, 2, '04-mobile-flight-landscape')
  await landscape.locator('#film').tap()
  // Wait for the 150 ms pressed-state transition to settle before capturing.
  await landscape.waitForTimeout(220)
  await capture(landscape, 6, '06-mobile-film-mode')
  await landscape.close()
  // Isolate portrait rasterization from the previous landscape touch state.
  await browser.close()
  browser = await launchBrowser()
  const portrait = await open(393, 852, true)
  await capture(portrait, 0, '07-mobile-title-portrait')
  await capture(portrait, 2, '05-mobile-portrait')
  await portrait.close()
  assert.deepEqual(log.errors, [])
} finally {
  writeFileSync(dir + '/browser.json', JSON.stringify(log, null, 2) + '\n')
  await browser.close()
  await server.close()
}
