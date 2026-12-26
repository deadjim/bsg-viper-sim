// Isolate raster variation by running both builds in one browser process.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const [n, archive, mode='portrait'] = process.argv.slice(2)
const film=mode==='film'
assert(/^[1-6]$/.test(n) && archive, 'Pass a round number and path to an extracted Pass 3 build')
const dir = 'verification/pass4-round-' + n + '/flight-plates/'
const errors = []
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const shots = []
  for (const [name, path] of [['archived', archive], ['current', 'dist']]) {
    const server = await preview({ configFile: false, build: { outDir: resolve(path) },
      preview: { host: '127.0.0.1', port: 4339 } })
    try {
      const page = await browser.newPage({ viewport: film?{width:852,height:393}:{ width: 393, height: 852 },
        deviceScaleFactor: 2, isMobile: true, hasTouch: true })
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      page.on('pageerror', e => errors.push(e.message))
      page.on('requestfailed', r => errors.push(r.url()))
      page.on('response', r => { if (r.status() >= 400) errors.push([r.url(), r.status()]) })
      await page.goto(server.resolvedUrls.local[0] + 'mobile.html?plates&telemetry')
      await page.waitForSelector('body[data-frame="0"]', { state: 'attached' })
      assert.equal(await page.locator('#assault').count(), Number(name === 'current'))
      await page.evaluate(() => document.fonts.ready)
      for (const detail of (film?[0,2,6]:[0,2])) {
        if(detail===6){await page.locator('#film').tap();await page.waitForTimeout(220)}
        await page.evaluate(detail => window.dispatchEvent(new CustomEvent('plate', {detail})),detail)
        const image = await page.screenshot({ animations:'disabled' })
        if (detail===(film?6:2)) {
          writeFileSync(dir + name + '-'+mode+'.png', image)
          shots.push(image)
        }
      }
      await page.close()
    } finally { await server.close() }
  }
  const cached = readFileSync('verification/pass3-round-3/'+(film?'06-mobile-film-mode.png':'05-mobile-portrait.png'))
  const result = { errors, archivedMatchesOriginal:shots[0].equals(cached),
    currentMatchesOriginal:shots[1].equals(cached), pairedBuildsIdentical:shots[0].equals(shots[1]) }
  console.log(result)
  writeFileSync(dir + (film?'paired-film.json':'paired.json'),JSON.stringify(result,null,2)+'\n')
  assert.deepEqual(errors,[])
  assert(result.pairedBuildsIdentical)
} finally { await browser.close() }
