// Studio imports the real factory through Vite. In-game frames use the
// production bundle and the existing one-shot observation hooks.
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const round = process.argv[2]
assert.match(round || '', /^[1-5]$/, 'npm run pass6:plates -- ROUND')
const dir = 'verification/pass6-round-' + round
mkdirSync(dir, { recursive: true })
const studio = await createServer({ server: { host: '127.0.0.1', port: 4397, hmr: false } })
const errors = []
let browser, production
try {
  await studio.listen()
  browser = await chromium.launch({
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
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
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
  await page.route('**/studio.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Viper</title><link rel="icon" href="data:,">',
    }),
  )
  await page.goto(studio.resolvedUrls.local[0] + 'studio.html')
  const stats = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { makeViper } = await import('/src/models.ts')
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    const scene = new T.Scene()
    const parked = makeViper(true),
      clean = makeViper(false)
    for (const { core, flare } of clean.plumes) core.visible = flare.visible = false
    scene.add(parked.ship, clean.ship)
    const light = (x, y, z, tint, level) => {
      const sun = new T.DirectionalLight(tint, level)
      sun.position.set(x, y, z)
      scene.add(sun)
      return sun
    }
    const key = light(6, 10, -6, 0xfff2e4, 2.16)
    key.castShadow = true
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 35 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.normalBias = 0.012
    key.shadow.bias = -0.00012
    light(-5, 4, 4, 0xb7d5ff, 1.44)
    light(2, -5, -3, 0xf1e3d4, 0.97)
    scene.add(new T.HemisphereLight(0xe8f0ff, 0xd4c7b9, 1.48))
    const floor = new T.Mesh(
      new T.PlaneGeometry(240, 240),
      new T.MeshStandardMaterial({ color: 0x24272b, roughness: 1 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -2.071
    floor.receiveShadow = true
    scene.add(floor)
    scene.background = new T.Color(0x191c21)
    window.expose = ([eye, aim, width, fov, gear, h = 1000]) => {
      const aspect = width / h
      const cam = fov
        ? new T.PerspectiveCamera(fov, aspect, 0.1, 160)
        : new T.OrthographicCamera(-6.86, 6.86, 6.86 / aspect, -6.86 / aspect, 0.1, 160)
      cam.position.set(...eye)
      cam.lookAt(...aim)
      parked.ship.visible = gear
      clean.ship.visible = !gear
      floor.visible = gear && eye[1] > 1
      renderer.setSize(width, h)
      renderer.render(scene, cam)
      return renderer.domElement.toDataURL('image/png').split(',')[1]
    }
    const result = {}
    for (const [name, { ship }] of Object.entries({ parked, clean })) {
      const box = new T.Box3()
      let triangles = 0
      ship.updateMatrixWorld()
      ship.traverseVisible((m) => {
        if (!m.isMesh) return
        triangles += m.geometry.attributes.position.count / 3
        box.expandByObject(m, true)
      })
      result[name] = { triangles, box }
    }
    return result
  })
  console.log(stats)
  writeFileSync(dir + '/bounds.json', JSON.stringify(stats, null, 2))
  for (const [id, ...args] of [
    ['01-viper-nose-intake', [2.54, -4.15, -10.6], [0, -0.1, -6.93], 1600, 28, false],
    ['below', [14, -17, -8.2], [0, -0.2, -1.9], 1600, 26, false],
    ['front-low', [0.24, -2.55, -13.1], [0, -0.05, -6.84], 1600, 24, false],
    ['02-viper-front-3q', [10, 4.6, -17], [0, 0.07, -2.32], 1600, 27, true],
    ['head-on', [0.04, 1.06, -20.1], [0, 0.17, -1.32], 1600, 19, true],
    ['side', [22, 0.44, -2.065], [0, 0.44, -2.065], 1600, 0, true, 680],
    ['rear', [13, 6.7, 13], [0, -0.05, -1.3], 1600, 30, true],
  ]) {
    const data = await page.evaluate((args) => window.expose(args), args)
    writeFileSync(dir + '/' + id + '.png', Buffer.from(data, 'base64'))
    console.log(id)
  }
  execFileSync('python3', ['scripts/pass6-sheet.py', dir])
  if (!process.argv.includes('--studio')) {
    production = await preview({ preview: { host: '127.0.0.1', port: 4396 } })
    const shoot = async (id, query, frame) => {
      if (query) await page.goto(production.resolvedUrls.local[0] + query)
      if (frame) {
        await page.waitForSelector('body[data-frame]', { state: 'attached' })
        await page.evaluate((detail) => window.dispatchEvent(new CustomEvent('plate', { detail })), frame)
      }
      await page.waitForSelector(frame ? 'body[data-frame="' + frame + '"]' : 'body[data-ready]', {
        state: 'attached',
        timeout: 90000,
      })
      await page.evaluate(() => document.fonts.ready.then(() => true))
      await page.screenshot({ path: dir + '/' + id + '.png', timeout: 90000 })
      console.log(id)
    }
    await shoot('05-landing-bay-viper', '?deckPlate=landing')
    await shoot('06-caprica-lz-viper', '?assault=caprica&plate=viper')
    await shoot('cockpit', '?plates', 2)
    await shoot('chase', '', 3)
  }
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/render-errors.json', JSON.stringify(errors, null, 2))
  await browser?.close()
  await production?.close()
  await studio.close()
}
