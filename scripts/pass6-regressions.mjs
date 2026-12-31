// Compare fixed production frames against a separately built pre-pass
// checkout, using the same browser, DPI and WebGL backend in both runs.
import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const [round, baseline] = process.argv.slice(2)
assert(
  /^[1-5]$/.test(round) && baseline && existsSync(resolve(baseline, 'dist/index.html')),
  'Usage: node scripts/pass6-regressions.mjs ROUND PRE_PASS_PROJECT_ROOT',
)
const out = 'verification/pass6-round-' + round + '/regression'
const errors = []
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=gl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader',
  ],
})
try {
  for (const [name, root] of [
    ['before', resolve(baseline)],
    ['after', process.cwd()],
  ]) {
    const dir = out + '/' + name
    mkdirSync(dir, { recursive: true })
    const server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 4393 } })
    try {
      const base = server.resolvedUrls.local[0]
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
      const fail = (e) => errors.push([name, String(e)])
      page.on('console', (m) => {
        if (m.type() === 'error') fail(m.text())
      })
      page.on('pageerror', fail)
      page.on('requestfailed', (r) => fail(r.url() + ' ' + r.failure()?.errorText))
      page.on('response', (r) => {
        if (r.status() >= 400) fail(r.url() + ' ' + r.status())
      })
      async function capture(id, selector) {
        await page.waitForSelector('body[' + selector + ']', { state: 'attached', timeout: 90000 })
        await page.evaluate(() => document.fonts.ready.then(() => true))
        await page.screenshot({ path: dir + '/' + id + '.png' })
        console.log(name, id)
      }
      await page.goto(base + '?plates')
      await page.waitForSelector('body[data-frame]', { state: 'attached' })
      for (const detail of [1, 2]) {
        await page.evaluate((detail) => window.dispatchEvent(new CustomEvent('plate', { detail })), detail)
        await capture(detail === 1 ? 'tube' : 'cockpit', 'data-frame="' + detail + '"')
      }
      await page.goto(base + '?deckPlate=approach')
      for (const id of ['approach', 'bridge', 'launch', 'corridor', 'ready', 'lounge']) {
        if (id !== 'approach')
          await page.evaluate((detail) => window.dispatchEvent(new CustomEvent('deckPlate', { detail })), id)
        await capture(id, 'data-ready="' + id + '"')
      }
      for (const planet of ['caprica', 'kobol', 'carillon']) {
        const modes = planet === 'caprica' ? ['studio', 'studio-low', 'poses', 'poses-low'] : ['poses', 'poses-low']
        for (const mode of modes) {
          await page.goto(base + '?assault=' + planet + '&plate=' + mode)
          await capture(planet + '-' + mode, 'data-ready')
        }
      }
      await page.close()
    } finally {
      await server.close()
    }
  }
  assert.deepEqual(errors, [])
  execFileSync(
    'python3',
    [
      '-c',
      `
from PIL import Image,ImageChops
from pathlib import Path
import json,sys
dest=Path(sys.argv[1])
diff={}
for f in sorted((dest/'before').glob('*.png')):
    a=Image.open(f).convert('RGB')
    b=Image.open(dest/'after'/f.name).convert('RGB')
    d=ImageChops.difference(a,b)
    maximum=max(pair[1] for pair in d.getextrema())
    diff[f.name]=dict(maxDelta=maximum,boundingBox=d.getbbox())
print(json.dumps(diff,indent=2))
(dest/'comparison.json').write_text(json.dumps(diff,indent=2)+'\\n')
assert len(diff)==16 and all(d['maxDelta']==0 for d in diff.values())
`,
      out,
    ],
    { stdio: 'inherit' },
  )
} finally {
  writeFileSync(out + '/errors.json', JSON.stringify(errors, null, 2))
  await browser.close()
}
