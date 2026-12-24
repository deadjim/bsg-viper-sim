import { chromium } from 'playwright'
import { preview } from 'vite'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const number = process.argv[2]
assert(/^[1-8]$/.test(number), 'usage: npm run plates -- 1')
const dir = 'verification/round-' + number
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4183 } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
const names = [
  'cockpit-tube',
  'cockpit-space',
  'viper-chase',
  'raider-closeup',
  'galactica-launch',
  'film-mode',
]
const files = names.map((name, i) => dir + '/0' + (i + 1) + '-' + name + '.png')
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('requestfailed', (r) => errors.push(r.url()))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto(server.resolvedUrls.local[0] + '?plates')
  await page.waitForSelector('body[data-frame="0"]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  for (const [i, path] of files.entries()) {
    if (i === 5) await page.keyboard.press('g')
    const frame = await page.evaluate((index) => {
      window.dispatchEvent(new CustomEvent('plate', { detail: index }))
      return document.body.dataset.frame
    }, i + 1)
    assert.equal(frame, String(i + 1), errors.join('\n'))
    await page.screenshot({ path })
    console.log(path)
  }
  assert.deepEqual(errors, [])
  await page.close()

  // Pair every original, uncropped, with the corresponding full frame.
  const groups = { 'viper-cockpit': [1, 0, 5], 'viper-exterior': [2], 'cylon-raider': [3], galactica: [4] }
  const rows = []
  for (const [group, indices] of Object.entries(groups)) {
    const folder = 'references/' + group
    const refs = readdirSync(folder)
      .filter((x) => /\.(png|jpe?g|webp)$/i.test(x))
      .sort()
    assert(refs.length > 0, group)
    refs.forEach((name, i) => rows.push([folder + '/' + name, files[indices[i % indices.length]]]))
  }
  const sheet = await browser.newPage({ viewport: { width: 1460, height: rows.length * 440 + 70 } })
  const data = {}
  for (const path of new Set(rows.flat()))
    data[path] =
      'data:image/' +
      path.split('.').pop().replace('jpg', 'jpeg') +
      ';base64,' +
      readFileSync(path).toString('base64')
  await sheet.evaluate(
    async ({ rows, data }) => {
      document.body.style = 'margin:0;background:#101419;color:#ffe6c0;font:17px monospace'
      const header = document.createElement('div')
      header.style = 'padding:20px;height:30px;font:bold 22px monospace;white-space:pre'
      header.textContent = '01   /   ORIGINAL SERIES                               02   /   SIMULATOR'
      document.body.append(header)
      for (const row of rows) {
        const line = document.createElement('div')
        line.style = 'display:flex;height:440px'
        document.body.append(line)
        for (const path of row) {
          const cell = document.createElement('div')
          cell.style = 'padding:0 12px;line-height:38px'
          const image = new Image()
          image.src = data[path]
          image.style = 'display:block;width:706px;height:397px;object-fit:contain;background:#050609'
          cell.append(image, path)
          line.append(cell)
          await image.decode()
        }
      }
    },
    { rows, data }
  )
  await sheet.screenshot({ path: dir + '/contact-sheet.png' })
  console.log(rows.length + ' pairs / ' + browser.version() + ' / 0 console, page or request errors')
} finally {
  writeFileSync(dir + '/browser.json', JSON.stringify({ browser: browser.version(), errors }, null, 2))
  await browser.close()
  await server.close()
}
