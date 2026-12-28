import { chromium, devices } from 'playwright'
import { preview } from 'vite'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const round = process.argv[2]
assert.match(round || '', /^[1-5]$/, 'npm run pass5b:plates -- ROUND')
const dir = 'verification/pass5b-round-' + round
const final = 'screenshots/pass5b'
for (const d of [dir, final]) mkdirSync(d, { recursive: true })
const shots = {
  approach: '01-galactica-bay-approach',
  landing: '02-landing-bay',
  bridge: '03-main-bridge',
  launch: '04-launch-bay',
  corridor: '05a-corridors',
  ready: '05b-ready-room',
  lounge: '06-officers-lounge',
}
const server = await preview({ preview: { host: '127.0.0.1', port: 4331 } })
const base = server.resolvedUrls.local[0]
const errors = []
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  })
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    const touch = viewport.width < 1000
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor: 1,
      ...(touch && {
        userAgent: devices['iPhone 13'].userAgent,
        isMobile: true,
        hasTouch: true,
      }),
    })
    const fail = (e) => {
      errors.push(String(e))
      console.error(e)
    }
    page.on('pageerror', fail)
    page.on('console', (m) => {
      if (m.type() === 'error') fail(m.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) fail(r.url() + ' ' + r.status())
    })
    page.on('requestfailed', (r) => fail(r.url() + ' ' + r.failure()?.errorText))
    await page.goto(base + '?deckPlate=approach')
    for (const [id, title] of Object.entries(shots)) {
      if (touch && !['landing', 'approach'].includes(id)) continue
      if (id !== 'approach')
        await page.evaluate((detail) => window.dispatchEvent(new CustomEvent('deckPlate', { detail })), id)
      await page.waitForSelector('body[data-ready="' + id + '"]', { state: 'attached', timeout: 60000 })
      const file = !touch
        ? title
        : id === 'approach'
          ? 'approach-' + viewport.width
          : '07-mobile-galactica' + (viewport.width === 390 ? '-portrait' : '')
      await page.screenshot({ path: dir + '/' + file + '.png', timeout: 60000 })
      console.log(file)
      if (!file.startsWith('approach-')) copyFileSync(dir + '/' + file + '.png', final + '/' + file + '.png')
    }
    await page.close()
  }
  execFileSync('python3', ['scripts/pass5b-sheet.py', dir])
  copyFileSync(dir + '/05-corridors-ready-room.png', final + '/05-corridors-ready-room.png')
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/render-errors.json', JSON.stringify(errors, null, 2))
  await browser?.close()
  await server.close()
}
