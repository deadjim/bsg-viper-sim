// The live flight harness remains separate. These fixed camera exposures
// exercise the production shaders at both adaptive detail settings.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const round = process.argv[2]
assert(/^[1-4]$/.test(round), 'npm run pass5a2:plates -- N')
const dir = 'verification/pass5a2-round-' + round
const final = 'screenshots/pass5a2'
for (const path of [dir, final, dir + '/low', dir + '/poses']) mkdirSync(path, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4315 } })
let browser
const errors = []
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync),
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  })
  const worlds = ['caprica', 'kobol', 'carillon']
  const shots = [
    ['01-centurion-proportions', 'caprica', 'studio'],
    ...worlds.map((p, i) => ['0' + (i + 3) + '-' + p + '-polished', p, 'fps']),
  ]
  for (const low of [false, true]) {
    for (const [name, planet, mode] of [...shots, ...worlds.map((p) => ['poses/' + p, p, 'poses'])]) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
      })
      const file = mode === 'poses' ? name + (low ? '-low' : '') : (low ? 'low/' : '') + name
      function error(e) {
        errors.push([file, String(e)])
        console.error(file, String(e))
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
        server.resolvedUrls.local[0] + '?assault=' + planet + '&plate=' + mode + (low ? '-low' : ''),
      )
      await page.waitForSelector('body[data-ready]', { timeout: 60000, state: 'attached' })
      const marks = await page.evaluate(async () => {
        await document.fonts.ready
        return document.body.dataset.marks
      })
      await page.screenshot({ path: dir + '/' + file + '.png' })
      if (mode === 'studio') {
        const folder = low ? dir + '/low' : dir
        writeFileSync(folder + '/landmarks.json', JSON.stringify(JSON.parse(marks), null, 2))
        execFileSync('python3', ['scripts/pass5a2-sheet.py', folder])
      }
      console.log(file)
      await page.close()
    }
  }
  assert.equal(errors.length, 0)
  for (const [name] of [...shots, ['02-centurion-vs-ref']])
    copyFileSync(dir + '/' + name + '.png', final + '/' + name + '.png')
} finally {
  writeFileSync(dir + '/render-errors.json', JSON.stringify(errors, null, 2))
  await browser?.close()
  await server.close()
}
