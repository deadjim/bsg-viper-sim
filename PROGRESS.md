# Viper visual and flight gauntlet

The pass threshold is 9/10 in all four visual categories and playfeel, a clean production build and unit tests, and zero console, page or request errors. Only the visual sum counts toward the plateau. Stop after two consecutive rounds with no increase over the preceding round, or at eight rounds.

Each visual review uses a new agent with access limited by instruction to the reference pack, checklist, and that round’s six views and comparison sheet. Eyes flies the production build in headless Chromium at 1440×900 with real keyboard events. SwiftShader runs on the CPU here. Its frame times describe this environment and cannot establish the frame rate on a MacBook GPU.

The [reference pack](references/CHECKLIST.md) separates show stills and miniature photos from secondary models and requested changes. The tunnel view is taken 0.51 s into launch. The five space views share one instant 4.75 s into the run. Views 03–05 use fixed external observation cameras for silhouette comparisons. The keyboard flight captures show the live chase camera and actual HUD.

| Round | Cockpit | Viper exterior | Cylon Raider | Galactica | Visual /40 | Playfeel | No gain streak | Result |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [1](verification/round-1/contact-sheet.png) | 8 | 8 | 8 | 6 | 30 | [7.6](verification/round-1/playtest/REPORT.md) | 0 | FAIL |
| [2](verification/round-2/contact-sheet.png) | 9 | 9 | 9 | 8 | 35 | [8.2](verification/round-2/playtest/REPORT.md) | 0 | FAIL |
| [3](verification/round-3/contact-sheet.png) | 9 | 9 | 9 | 8 | 35 | [8.8](verification/round-3/playtest/REPORT.md) | 1 | FAIL |
| [4](verification/round-4/contact-sheet.png) | 9 | 9 | 9 | 8 | 35 | [9.0](verification/round-4/playtest/REPORT.md) | 2 | FAIL · plateau |

**Stopped at round 4 under the plateau rule.** Rounds 3 and 4 both matched the preceding visual total of 35. Keyboard play passed. Galactica remains one point below its threshold. The workspace and production build retain round 4.

### 1 • Initial rebuild

- Replaced the cockpit, flight instruments, cowling, ship hulls and paint. Changed the opening formation and Galactica placement. Added steering response tests, amber-red twin fire, staggered detonations and lock feedback.
- The critic ranked the rounded prow, repeating ladders and mottled Galactica plating first. Other issues were thick Raider lips, identical Viper engine pipes, bright nozzles, a flat horizon ball and crowded grip labels.
- Eyes measured 6.805 s to launch and 5.84 fps in flight. Shader stalls and whiteout hurt playability. All key bindings passed. Production build and 10 tests passed, with zero browser errors.

### 2 • Launch and silhouettes

- Added an offscreen shader warmup, a cheaper launch bore at low resolution and adaptive detail. Reduced combined explosion and damage glare. Reworked the instrument glass, grip labels, CRT vectors, Viper plumbing and nozzles, Raider wing camber, Galactica ledges, three angled pylons on each side and pod height.
- The critic still saw a rounded Galactica head, an empty shoulder recess, blocky waist and repetitive drive housing. Smaller issues included clean engine paint, a clipped wingtip highlight and thin-looking cowling rails.
- Eyes measured 4.291 s to launch, with the exit stall resolved, and 6.59 fps in flight. Softened text and stepped edges remained visible under reduced resolution. Build, 10 tests, bindings and error checks passed.

### 3 • Native-resolution panel and carrier lighting

- Added a native-resolution cached cockpit and projected laser trails for slow renderers, with live controls and instrument canvases. Added static carrier shadows, a narrower waist, raised drive housing and denser shoulder machinery. Added Viper heat wear, softer jets, a tighter Raider eye and raised cowling rails.
- The fresh critic again scored Galactica 8. The lower lip, aft bridge placement, repeated stern fins, bay collars and limited view of the forward hull were the main mismatches. Smaller issues included engine facets, louver depth, stick height and rail profile.
- Eyes measured a 4.280 s launch and 12.27 fps in flight. Labels and fire were clearer. The lighter rendering path reduced exterior detail. Build, 10 tests, controls and error checks passed.

### 4 • Egress framing, prop finish and input latency

- Moved Galactica's bridge forward, slimmed the jaw, stepped the drive pipes and changed the carrier's bank and bearing to open a sightline to the prow. Recessed the pod mouths, altered the roof machinery, and added cheek paint and pod lettering. Refined Viper canopy curvature, engine normals and jet edges. Revised Raider louvers and wing reflections. Softened the nose rails and adjusted grip height.
- Used CPU-backed instrument canvases to avoid repeated transfers between rendering contexts. Restored hull texture detail at reduced resolution. Paused rendering behind the help sheet while continuing to poll input. The full-quality cameras and launch times in the comparison harness remained fixed.
- Eyes signed off at 9 each for responsiveness, launch, HUD, camera and combat. Launch took 4.208 seconds. The 46 measured flight intervals outside image capture averaged 23.47 fps, with 43.4 ms median and 56.3 ms p95. Keyboard attitude and throttle events reached the next callback in 23–52 ms. The first volley destroyed one Raider. Pause and resume, boost, chase, film and mute all passed.
- [Production build](verification/round-4/build.txt), [10 unit tests](verification/round-4/tests.txt), [browser verification](verification/round-4/verify.txt), [plate browser checks](verification/round-4/browser.json) and [playtest error checks](verification/round-4/playtest/errors.json) passed.

### Remaining issues in priority order

1. Galactica's waist has repeated blocks, the aft pylon has an empty triangular face and the engine flutes have ragged ends. The reviewer called for recessed side walls, plated joints and connected backing behind beveled flutes.
2. The prow's square grille and rectangular front bays dominate. The critic wanted a deeper central recess, less grille contrast, a narrower bridge spine, sharper pod tapers and circular launch ports in the side channels.
3. The Viper's canopy looks too round beside the squared intake housings. The fin's red return could run farther forward. The Raider's lower louvers disappear into dark glass and the aft gun channels have evenly spaced bars. The cropped grip partly hides its triangular shape and the three buttons appear nearly collinear.
4. Eyes noted a one-frame delay between first HUD lock and CRT acquisition. Small targets have stepped edges and can blend into the hull. The adaptive path on the software renderer uses reduced scene resolution, lighter geometry and a cached cockpit with live displays. Check the actual [keyboard frames](verification/round-4/playtest/combat-05.png) and [chase view](verification/round-4/playtest/chase.png) alongside the full-quality comparison images.

The critic assessed appearance in stills. These views do not independently demonstrate eye movement, control motion, turbo response or the hidden rear vents. The playtest used simulated keys in Chromium. Mouse and gamepad coverage comes from unit tests.

### Final comparison images

- [verification/round-4/01-cockpit-tube.png](verification/round-4/01-cockpit-tube.png)
- [verification/round-4/02-cockpit-space.png](verification/round-4/02-cockpit-space.png)
- [verification/round-4/03-viper-chase.png](verification/round-4/03-viper-chase.png)
- [verification/round-4/04-raider-closeup.png](verification/round-4/04-raider-closeup.png)
- [verification/round-4/05-galactica-launch.png](verification/round-4/05-galactica-launch.png)
- [verification/round-4/06-film-mode.png](verification/round-4/06-film-mode.png)
- [verification/round-4/contact-sheet.png](verification/round-4/contact-sheet.png) pairs every reference with a simulator frame.
