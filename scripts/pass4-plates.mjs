// Render gameplay at a reproducible simulation tick in the production bundle.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const n = process.argv[2]
assert(/^[1-6]$/.test(n), 'npm run pass4:plates -- N')
const dir = 'verification/pass4-round-' + n
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4314 } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const [name, planet, mode] of [
    ['01-centurion-closeup', 'caprica', 'studio'],
    ['02-caprica-fps', 'caprica'],
    ['03-kobol-fps', 'kobol'],
    ['04-carillon-fps', 'carillon'],
    ['05-mobile-fps-landscape', 'caprica', 'touch'],
    ['07-mobile-portrait', 'carillon', 'portrait'],
  ]) {
    const mobile = ['touch', 'portrait'].includes(mode)
    const page = await browser.newPage({
      viewport: !mobile
        ? { width: 1440, height: 900 }
        : mode === 'touch'
          ? { width: 852, height: 393 }
          : { width: 393, height: 852 },
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
    })
    function error(e) {
      console.error(name, String(e))
      errors.push([name, String(e)])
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
        '?assault=' +
        planet +
        '&plate=' +
        (mode || 'fps'),
    )
    await page.waitForSelector('body[data-ready]', { timeout: 60000 })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: dir + '/' + name + '.png' })
    console.log(name)
    await page.close()
  }
  execFileSync('python3', ['scripts/pass4-sheet.py', dir])
  assert.equal(errors.length, 0)
} finally {
  writeFileSync(dir + '/render-errors.json', JSON.stringify(errors, null, 2))
  await browser.close()
  await server.close()
}
