// Compare the unchanged in-flight views with the saved final Pass 3 frames.
// Menu captures intentionally differ because both titles now offer two modes.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const n = process.argv[2]
assert(/^[1-6]$/.test(n))
const base = 'verification/pass3-round-3/'
const dir = 'verification/pass4-round-' + n + '/flight-plates/'
execFileSync(process.execPath, ['scripts/pass3-plates.mjs', n, dir], { stdio: 'inherit' })
const results = {}
for (const name of ['01-nose-closeup', '02-desktop-space', '04-mobile-flight-landscape', '05-mobile-portrait', '06-mobile-film-mode']) {
  const file = name + '.png'
  results[file] = readFileSync(base + file).equals(readFileSync(dir + file))
}
console.log(results)
writeFileSync(dir + 'identical.json', JSON.stringify(results, null, 2) + '\n')
assert(Object.values(results).every(Boolean))
