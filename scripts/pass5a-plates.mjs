import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const round = process.argv[2]
assert(/^[1-5]$/.test(round), 'npm run pass5a:plates -- N')
const dir = 'verification/pass5a-round-' + round
const final = 'screenshots/pass5a'
for (const path of [dir, final]) mkdirSync(path, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4315 } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const [name, planet, mode] of [
    ['01-centurion-photoreal', 'caprica', 'studio'],
    ['02-caprica-gritty', 'caprica', 'fps'],
    ['03-kobol-gritty', 'kobol', 'fps'],
    ['04-carillon-gritty', 'carillon', 'fps'],
    ['05-space-planets', null, 'space'],
    ['06-reentry-landing', 'caprica', 'entry'],
    ['07-mobile-unified', 'kobol', 'landing'],
    ['08-mobile-portrait', 'carillon', 'landing'],
    ['09-launch-tube', null, 'tube'],
  ]) {
    const mobile = mode === 'landing'
    const page = await browser.newPage({
      viewport: !mobile
        ? { width: 1440, height: 900 }
        : name.startsWith('07')
          ? { width: 844, height: 390 }
          : { width: 390, height: 844 },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
    })
    function error(e) {
      errors.push([name, String(e)])
      console.error(name, String(e))
    }
    page.on('console', (m) => {
      if (m.type() === 'error') error(m.text())
    })
    page.on('pageerror', error)
    page.on('requestfailed', (r) => error(r.url() + r.failure()?.errorText))
    page.on('response', (r) => {
      if (r.status() >= 400) error(r.status() + ' ' + r.url())
    })
    await page.goto(
      server.resolvedUrls.local[0] +
        (mobile ? 'mobile.html' : 'index.html') +
        (planet ? '?assault=' + planet + '&plate=' + mode : '?plates'),
    )
    if (!planet) {
      await page.waitForSelector('body[data-frame]', { state: 'attached' })
      await page.evaluate(
        async (index) => {
          await document.fonts.ready
          window.dispatchEvent(new CustomEvent('plate', { detail: index }))
        },
        mode === 'tube' ? 1 : 2,
      )
    } else await page.waitForSelector('body[data-ready]', { timeout: 60000, state: 'attached' })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: dir + '/' + name + '.png' })
    if (+name.slice(0, 2) <= 7) copyFileSync(dir + '/' + name + '.png', final + '/' + name + '.png')
    console.log(name)
    await page.close()
  }
  execFileSync('python3', ['scripts/pass5a-sheet.py', dir])
  assert.equal(errors.length, 0)
} finally {
  writeFileSync(dir + '/render-errors.json', JSON.stringify(errors, null, 2))
  await browser.close()
  await server.close()
}
