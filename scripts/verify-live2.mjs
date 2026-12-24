import { chromium } from 'playwright'
const url = 'https://deadjim.github.io/bsg-viper-sim/'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', e => errors.push(String(e)))
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(2000)
await page.keyboard.press('Space')
for (let i = 0; i < 12; i++) {
  await page.waitForTimeout(3000)
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 80))
  console.log((i + 1) * 3 + 's:', t)
}
await page.screenshot({ path: 'screenshots/live-space-combat.png' })
await page.keyboard.down('w'); await page.waitForTimeout(700); await page.keyboard.up('w')
await page.keyboard.press('Space')
await page.waitForTimeout(500)
console.log('errors:', errors.length, errors)
await browser.close()
