# Pass 5A · Continuous sorties

All times UTC. Session started 2026-12-26 23:22:45. Budget ends about 00:07 UTC on Dec 27.

## Decision

**Five rounds used. The independent reviews did not sign off on Pass 5A.** The live loop and touch operation cleared 9. The sets, suits, secondary instrument readability and playfeel fell short. The worst world and armor trait set their respective gates. For mobile, use the lower of the static and hands-on results. Continuity and playfeel below are from real-input testing. The still-image judgements are listed separately in each round.

| Round | Caprica / Kobol / Carillon | Chrome / Gold / legs | Loop | Mobile visual / live | Playfeel | Space |
| --- | --- | --- | ---: | --- | ---: | --- |
| [1](verification/pass5a-round-1/) | 6.7 / 5.7 / 5.2 | 6.5 / 7 / 5.5 | 8.5 | 8 / 8.6 | 8 | PASS |
| [2](verification/pass5a-round-2/) | 7.4 / 6.8 / 6.7 | 7.5 / 7.7 / 6.5 | 8.6 | 8 / 9 | 8.1 | PASS |
| [3](verification/pass5a-round-3/) | 7.5 / 7.3 / 6.7 | 7.7 / 8 / 7 | 9 | 8.5 / 9.1 | 8.4 | PASS |
| [4](verification/pass5a-round-4/) | 7.5 / 7.4 / 7.2 | 8 / 8.2 / 7.6 | 9.2 | 8.5 / 9.2 | 8.6 | PASS |
| [5](verification/pass5a-round-5/) | 8 / 7.5 / 7.3 | 8.1 / 8.3 / 7.5 | 9.3 | 8.5 / 9.5 | 8.8 | PASS |

### Evidence

| Fixed view | Final capture |
| --- | --- |
| Chrome and command armor | [01-centurion-photoreal.png](screenshots/pass5a/01-centurion-photoreal.png) |
| Caprica | [02-caprica-gritty.png](screenshots/pass5a/02-caprica-gritty.png) |
| Kobol | [03-kobol-gritty.png](screenshots/pass5a/03-kobol-gritty.png) |
| Carillon | [04-carillon-gritty.png](screenshots/pass5a/04-carillon-gritty.png) |
| Fleet and planetary markers | [05-space-planets.png](screenshots/pass5a/05-space-planets.png) |
| Entry | [06-reentry-landing.png](screenshots/pass5a/06-reentry-landing.png) |
| iPhone landscape | [07-mobile-unified.png](screenshots/pass5a/07-mobile-unified.png) |
| iPhone portrait | [08-mobile-portrait.png](verification/pass5a-round-5/08-mobile-portrait.png) |
| Tube | [09-launch-tube.png](verification/pass5a-round-5/09-launch-tube.png) |

Compare [planets and armor](verification/pass5a-round-5/comparison-worlds.jpg) and [flight and touch controls](verification/pass5a-round-5/comparison-flight.jpg) to the supplied references. The seven handoff images are byte-identical to the archived frames, verified with [SHA-256](verification/pass5a-round-5/screenshots.sha256). Each round has a new visual critic with no inherited builder context. The ground stills use fixed simulation steps and fixed cameras for comparison. Independent browser pilots use the live loop and ordinary controls.

## Round 1 · started 23:22:45

- 23:23:53 • Reference lock after visual inspection. See [checklist](references/pass5a/CHECKLIST.md). All 38 raster files are local. No additional stills needed. Contact sheets are in verification/pass5a-round-1.
- 23:24 • Parallel ownership of planetary arenas, armor and weapons, orbital navigation, and the shared flight and ground session. Reuse the flight renderer and on-foot simulation. No Galactica interior work.
- 23:29:48 • First production build succeeded. Keyboard fixture had no document.body and 19/20 tests passed. Guarded the context check, then added tests for controlled descent, reverse thrust, auto-land, victory movement and orbital resumption. All 25 tests passed at 23:31:17.
- 23:31:56 • Nine fixed frames and two comparison sheets captured from production with zero render errors. Desktop launched, steered, manually landed, fought, left the ship's vicinity, returned and extracted without a completion mark or navigation. SwiftShader showed long frame gaps, particularly during concurrent rendering. The tester identified missing LZ glyph support and radio label overlap.
- 23:33 • Fresh critic 1 reviewed all nine fixed images and both sheets. Scores below use the weakest planet, the weakest armor trait and the lower of mobile scores for their respective gates. Dynamic gates come from the independent browser tester. Static immersion and continuity serve as additional vetoes when a visual discontinuity is obvious.

| World | Silhouette | Proportion | Materials and lighting | Texture | Atmosphere | Realism | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Caprica | 6 | 7 | 7 | 6 | 8 | 6 | 6.7 |
| Kobol | 6 | 6 | 6 | 5 | 6 | 5 | 5.7 |
| Carillon | 5 | 5 | 5 | 5 | 6 | 5 | 5.2 |

Chrome 6.5, gold 7, armored legs 5.5, mobile 8, visual immersion 6 and visual continuity 6. Space PASS. Ranked findings were weak performer shadows and scale, glaring cockpit and detached portrait bows, slab cliffs and matching towers, narrow chest and smooth limbs, obscured pyramids and repeated masonry, then missing plaza curve and localized weathering.

- 23:36:08 • Independent Eyes completed [desktop](verification/pass5a-round-1/eyes/desktop.json) 31/31, [landscape](verification/pass5a-round-1/eyes/landscape.json) 27/27, [portrait](verification/pass5a-round-1/eyes/portrait.json) 30/30 on retry and [victory from quick drop](verification/pass5a-round-1/eyes/mission.json) 20/20. A manual portrait pass overshot at 9.93 m/s and timed out awaiting gear lock. Evidence preserved in eyes/overshoot. Tester braked earlier and landed. No accelerated clock. Mouse aim used read-only positions after the opening kill in the extra victory run. No post-title navigation, context loss or browser errors on completed runs. Ground median intervals 297/234/189 ms in SwiftShader with overlapping jobs. Loop 8.5, touch 8.6, playfeel 8, Space PASS.
- Round 1 ended 23:36:20 UTC. Gates failed.

## Round 2 · started 23:36:20 UTC

- Refinements started as feedback arrived. Corrected cockpit exposure at quick entry, extended the bows, added a landing CRT and vector crosshair, revised instrument and touch spacing, separated radio and beacon labels, and let the last defeated unit finish collapsing. Added linear HDR lens diffusion, highlight bleed, restrained grain and palette adjustments on the higher quality tier. Integrated world, costume and contact-shadow changes. Reused current display scale on scene switches, reduced redundant shadow updates and masked terrain during peak cloud cover.
- 23:37:08 • Build and 25 tests passed. Fixed rendering captured all nine images and both comparison sheets without browser errors. Round 2 visual review used this build. Final formatting and flyby adjustments after this build roll into the next one.
- 23:39:33 • Critic 2 gave Chrome 7.5, gold 7.7, armored legs 6.5, mobile controls 8, readability 8.5, immersion 7, continuity 7.5 and Space PASS. Ranked issues were actor contact and rigidity, an orange patch and straight mineral border on Carillon, repeated stumps and ground on Kobol, armor highlights and anatomy, repetitive Caprica lighting, staging and landing struts, then mobile ALT arrows and missing cockpit in fixed frame 07.

| World | Silhouette | Proportion | Materials and lighting | Texture | Atmosphere | Realism | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Caprica | 8 | 7.5 | 7.5 | 7 | 8 | 6.5 | 7.4 |
| Kobol | 8 | 7 | 6.5 | 6 | 7.5 | 6 | 6.8 |
| Carillon | 7.5 | 7 | 6.5 | 6 | 7.5 | 6 | 6.7 |

- 23:39:43 • [Repeat check](verification/pass5a-round-2/eyes/repeat.json) passed 23/23. Four assisted sorties on one page with Caprica then Kobol three times. No blank frames in 866 compositor samples. Orbit geometry counts 89/90/90/90, texture counts 43/50/50/49, one document and 64 listeners after each trip. Median frame gap 67 ms, p95 333 ms, max 1833 ms. Entry delay still needs work.
- 23:42:11 • A second independent tester ran Chromium without acceleration or ideal aim. Passed 31/31 desktop, 27/27 landscape and 30/30 portrait on the first attempt. No app errors or in-loop navigation. Loop 8.6, mobile 9, playfeel 8.1 and Space PASS. Landing pitch snapped about 35 degrees to level. Cold entry gaps 1747/1626/2764 ms and ground medians 247/158/167 ms.
- Round 2 primary review ended at 23:42:11. Visual and dynamic scores improved. Gates failed.

## Round 3 · started 23:42:11 UTC

- Integrated work on physical contact, changing poses, local reflections, weathered landing gear and less repetitive scenery. Replaced the instant pitch and position change with a gradual flare and strut settling. Added thermal haze before changing scenes. Prevented duplicate viewport resets from clearing cockpit artwork. Switched to a cheaper diffuse and bump treatment for matte architecture when the GPU misses its frame budget. Precompute texture sets during cruise, cache immutable weapon batches, and lower shadow atlas resolution on slow entry.
- Supplemental round 2 WebKit 27.2 run finished 23:44:03. All 11 stages passed with 755 sampled frames, three orientation changes and one kill. Two harness issues were archived under eyes/webkit-preset and eyes/webkit-orbital. The rerun used the Pass 3 user-agent and viewport setup and waited for visible navigation controls on orbital return. No game error or post-title page change.
- Round 3 production build and 26/26 unit tests passed. Nine fixed frames, both comparison sheets and an empty render error list recorded at 23:45. The wrapping shell later returned 143. Rechecking that runner's exit status in round 4.
- 23:47:32 • Eyes 2 passed desktop 31/31, landscape 27/27 and portrait 30/30 without any browser errors, held-action carryover, blank captures or post-title navigation. Independent scores were loop 9.0, mobile 9.1, playfeel 8.4, Space PASS. Gear lock rotation stayed within 1.8° in each case. SwiftShader ground medians 231/130/152 ms and p95 607/381/433 ms. First entry gaps 1739/1517/2573 ms. Additional portrait run [without screenshots](verification/pass5a-round-3/eyes/no-captures/portrait.json) passed 30/30 at 23:48:35 but still saw a 3078 ms pause. The tester flagged broken colored reflections on the Caprica plaza and a boarding prompt overlapping the pistol in portrait.

| World | Silhouette | Proportions | Materials and lighting | Texture | Atmosphere | Realism | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Caprica | 8 | 7.5 | 7.5 | 7 | 8.5 | 7 | 7.5 |
| Kobol | 8.5 | 8 | 7 | 6.5 | 8 | 6.5 | 7.3 |
| Carillon | 7 | 6.5 | 7 | 6 | 7.5 | 6 | 6.7 |

- 23:48:08 • Critic 3 scored Chrome 7.7, Gold 8, armored legs 7, visual controls and readability 8.5 each, immersion 7.3 and continuity 8.2. Space PASS. Ranked findings were floating soles and poses, flat Carillon shards and scale, Kobol texture repetition, collar and reflection shape, plaza and window repetition, recurring dogfight staging, foreground color, and mobile steering cues.
- Round 3 primary review ended 23:48:08. Carillon stayed level and both other planets, armor and dynamic scores improved. Gates failed.

## Round 4 · started 23:48:08 UTC

- Began refinements as reports arrived. Spreading terrain, weapon, and Viper construction over atmospheric frames, warming the shaders through a small scissor while clouds fill the glass. Added depth-based local shading and distant lens softness on the full-detail path, colored cockpit bounce, explicit lateral steering cues, and repositioned boarding controls. Completion badges now remain visible off axis.
- 23:52:06 • Production build and 27/27 unit tests passed. The new wave test covers staying in flight after destroying the final Raider. New foot and wrist placement, shin light, terrain contacts, local color bounce, varied overhead paths. Caprica's colored decals have been replaced with surface response. Added a continuous fractured mine wall, uneven pyramids and wind-shaped sand. The temporary material preview harness warned about duplicate Three imports. Its server was stopped and the production review uses the normal bundle.
- 23:53:05 • Nine fixed captures, both comparison sheets and zero render errors. The full build, test and capture sequence exited 0.

| World | Silhouette | Proportions | Materials and lighting | Texture | Atmosphere | Realism | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Caprica | 8 | 7.5 | 7.5 | 6.5 | 8.5 | 7 | 7.5 |
| Kobol | 8.5 | 8 | 7 | 6.5 | 8 | 6.5 | 7.4 |
| Carillon | 7 | 7.5 | 7.5 | 6.5 | 8 | 6.5 | 7.2 |

- 23:54:08 • Critic 4 gave Chrome 8, gold 8.2, legs 7.6, touch controls 9, readability 8.5, visual immersion 7.5, continuity 8.5 and Space PASS. In order, concerns were similar staging across worlds, cliff shapes and bright seams, repeated obelisks and glyphs, overly subdued reflective paving, helmet proportions and joint fabric, pylon glare and overhead aircraft, tube text contrast, then secondary gauges and throttle visibility.
- 23:55:39 • Eyes scored loop 9.2, mobile 9.2, playfeel 8.6 and Space PASS. 31/31 desktop, 27/27 landscape and 30/30 portrait on first attempt with no errors, warnings or post-title navigation. Flight to entry now 271/287/381 ms. Worst frame intervals 1205/978/981 ms, ground median 241/138/132 ms, p95 685/371/409 ms. Remaining problems were cold shader stalls, low software frame rates, the boarding prompt over part of the pistol and a clipped portrait target. Round 4 primary review ended 23:55:39. Two worlds and armor improved. Gates failed.
- 23:57:12 • Supplemental [direct keyboard flight](verification/pass5a-round-4/eyes/freeflight.json) 30/30. Steered using read-only orientation, traveled from 3712 to 232 m in 24.582 simulation seconds with no cruise and no L until the approach zone automatically triggered re-entry. Auto-land, fight, walk back and extraction all passed. No time acceleration or automated combat aim. Concurrent graphics profiling during this extra run.

- 23:58:51 • Supplemental [Caprica quick drop](verification/pass5a-round-4/eyes/mission.json) passed 20/20. After its first unaided kill the pilot aimed using mouse movements computed from read-only enemy positions. Recovered the rifle, killed 16 Centurions in three waves and extracted with the completion mark. No browser errors or navigation. The two additional runs brought round 4 to 138/138.

## Round 5 · started 23:55:39 UTC

- Final corrections began on receipt of visual feedback. Staggered patrols by location and changed flanking behavior, adjusted cockpit status contrast, enlarged the approach CRT lettering, repositioned the landing stick, added edge bearings for portrait objectives. Reduced the slow-device trim, debris and texture filtering cost. Moved Viper cover into Battle so every test model has the same parked hull.
- 23:57:31 • Extra source scenarios ran 60 Hz simulation steps without wall-clock waits and aimed at exposed enemies and nodes with perfect tracking. All three missions completed and all idle defeats triggered. First Kobol recharge attempt was interrupted by enemy fire. Switching the simulation's escape path to take cover behind the Viper made all three recovery checks pass. Six additional first volleys with centered aim each defeated one enemy. This supplements the live browser runs.
- 23:59:17 • Final scenario rerun after adjusting patrols, geometry and cover. See [model results](verification/pass5a-round-5/model/missions.json). All nine victory, idle defeat and recharge outcomes passed, with no browser errors. All six centered volleys recorded a kill.
- 23:59:38 • Clean production build, 27/27 unit tests, git diff --check clean. No reference images in dist. Revised brow and grille, fewer chrome glints, improved hip and knee cloth detail, staggered aircraft, receiver dishes on Kobol. Added carved shafts, interrupted colored reflections, ore fissures and finer tower windows. Simplified background meshes and queued rust and ore maps during travel. The isolated material preview harness warned about duplicate Three imports, then shut down before the production run.

- 00:00:24 UTC, Dec 27 • Round 5 fixed rendering completed successfully, no console, page or network errors. Verified 45 archived PNGs and 10 comparison sheets across five rounds.
- 00:01:45 • Critic 5 inspected all nine final frames and both sheets. Chrome 8.1, command gold 8.3, legs 7.5. Visual mobile controls 9, readability 8.5. Visual immersion 7.5 and continuity 8.4. Space regression PASS on the pictured evidence. The critic did not compare an earlier build or assess motion.

| World | Silhouette | Proportions | Materials and lighting | Texture | Atmosphere | Realism | Overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Caprica | 8.5 | 8 | 8.2 | 7.3 | 8.6 | 7.5 | 8 |
| Kobol | 8.5 | 8 | 7.2 | 6.8 | 7.8 | 6.9 | 7.5 |
| Carillon | 7.3 | 7.5 | 7.5 | 6.8 | 7.8 | 6.8 | 7.3 |

### Outstanding visual issues, in the critic's order

1. The Viper nose and pistol enter at similar angles on Kobol and Carillon. Similar cover and pylon spacing remain noticeable despite changes to the patrols.
2. Carillon has narrow peaks, faceted boulders and smooth distant ridges. The mine reference has broad fractured walls and irregular overhangs.
3. Kobol still has repetitive stone texture and symbols, a lost seal inscription and a too-even dust strip.
4. The chrome collar is too round. The commander's spine looks stiff. Hands merge with rifles, the knees look mechanical and sole contact is weak. Moving shadows use a simplified projection of the skeleton.
5. Caprica's smoke and reflections work, but window repetition and low paving contrast flatten the city. The live low-resolution view also shows interrupted red and green streaks.
6. Distances in orbit are compressed for travel time. Clean hulls and repeating tube lights still look synthetic.
7. Secondary legends remain small in landscape and outer instruments are cropped in portrait.

The five-round cap is reached. No changes to game code after round 5 capture. The photorealism and costume gates remain below 9.

### Final live checks

- 00:00:30–00:02:52 UTC • Eyes ran production Chromium 157 through SwiftShader with real keyboard, mouse and touch events and read-only telemetry. All three primary cases passed on the first attempt. No ideal aim or clock changes. Each went from Galactica through landing and a confirmed kill, out of boarding range and back, then into orbit. Early extractions did not set completion flags. Each case kept one flight canvas and the same document after the title. Landscape followed the initial route from / to mobile.html. Portrait used mobile.html directly.
- Eyes scored loop **9.3**, mobile **9.5**, playfeel **8.8**, Space **PASS**. All three objective bearings fit portrait and Board Viper cleared the pistol. The tester flagged the broken runway reflections, combat stalls, less detail on the adaptive path and limited initial side view of the parked ship.

| Run | Landing | Checks | Flight median | Entry handoff | Gear lock rotation | Ground median / p95 | Longest gap |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [1280×800 Caprica](verification/pass5a-round-5/eyes/desktop.json) | Manual | 31/31 | 53 ms | 271 ms | 0.22° | 188 / 463 ms | 1159 ms |
| [844×390 Kobol](verification/pass5a-round-5/eyes/landscape.json) | Auto | 27/27 | 30 ms | 266 ms | 0.19° | 99 / 341 ms | 1051 ms |
| [390×844 Carillon](verification/pass5a-round-5/eyes/portrait.json) | Manual | 30/30 | 19 ms | 418 ms | 0.43° | 123 / 391 ms | 1032 ms |

[Timing summary](verification/pass5a-round-5/timings.json) uses animation-frame intervals including capture overhead. The first shader draws are slow. The three primary cases recorded zero console, network or page errors, zero warnings and zero post-title navigations. No physical MacBook or iPhone measurements.

- 00:03:12 • [npm run verify](verification/pass5a-round-5/regression/result.txt) passed against a copy of the final dist in a temporary directory so the original flight captures remain untouched. WebGL2 output, alignment, tube, five Raiders, pitch/yaw/roll, throttle, twin shots, turbo speed and FOV, Film Mode, camera, mute and pause passed. Zero errors or failed requests.
- 00:05:06 • [WebKit 27.2](verification/pass5a-round-5/eyes/webkit.json) passed all 11 stages, 402 frame samples, 9 trusted touch events and 16 hit checks of targets at least 44 px wide and high. Three rotations, automatic Carillon landing, kill, reboarding and launch. Orbital range 1460 to 1534 m with no completion mark. First-entry gap 462 ms. Ground frame median 188 ms, p95 360 ms. No in-loop navigation, canvas change, zoom, scrolling, context loss or browser errors. In [attempt 1](verification/pass5a-round-5/eyes/webkit-first/webkit.json) and [attempt 2](verification/pass5a-round-5/eyes/webkit-second/webkit.json) four shots split damage across moving enemies and failed the tester's kill assertion. The tester moved screenshot capture after firing, tapped the measured center of Fire immediately and allowed 0.22 seconds between shots. The original kill assertion passed after two pistol shots. No game changes, ideal aim or clock changes.
- 00:05:08 • [Repeat](verification/pass5a-round-5/eyes/repeat.json) passed 23/23 over Caprica and three Kobol visits on one page. Zero blanks in 858 sampled compositor frames. Geometry counts 101/102/102/102 and textures 43/54/54/54 on return to orbit. Listener counts 79/64/102/64, one document throughout, no context loss, errors or warnings. No sustained growth observed over these visits. Compositor intervals median 83 ms, p95 350 ms, max 1067 ms. Extra regression, repeat, WebKit and mission runs overlapped after the primary three viewport tests.
- WebKit caveat from Eyes 2 • At the instant phase telemetry flipped, two captures still showed the prior HUD label for one paint during boarding and liftoff. The next frames and control responses were correct.
- 00:06:05 • Reran the tester's extra [quick drop and full Caprica victory](verification/pass5a-round-5/eyes/mission.json) against final production. Passed 20/20. Warbook, opening kill, mouse lock, rifle pickup, all three waves and 16 kills, boarding, launch, completion recorded, new target selection, and no navigation. Read-only enemy positions informed the mouse aim after the first pistol kill. The game clock ran normally. Other planets were completed in the accelerated source scenarios. Their live tests used early extraction.
- 00:06:14 • Verified all five successful Chromium reports, **131/131** checks with zero console, network, page or WebGL errors, zero warnings and no post-title navigation. This total excludes WebKit, the separate flight regression and the model scenarios. Test servers closed. No source files changed after the final build. No commit, push, deployment or Galactica interiors.

### Closeout

Stop at the five-round limit. The visual gates and playfeel remain open. The [README](README.md) includes the new controls and verification commands. All play runs used a single browser document after initial mobile routing. The simulation retains completion during the page session. Quick drop selects a surface or an atmospheric approach within that same game. Ground objectives and space combat use different local coordinates with the cloud deck covering the change of scene. Carrier interiors remain out of scope.

Round 5 and session ended 2026-12-27 00:06:32 UTC.

## Scorecard summary

| Round | Caprica | Kobol | Carillon | Chrome / Gold / Legs | Loop | Mobile visual / live | Playfeel | Space |
|---|---:|---:|---:|---|---:|---|---:|---|
| 1 | 6.7 | 5.7 | 5.2 | 6.5 / 7 / 5.5 | 8.5 | 8 / 8.6 | 8.0 | PASS |
| 2 | 7.4 | 6.8 | 6.7 | 7.5 / 7.7 / 6.5 | 8.6 | 8 / 9 | 8.1 | PASS |
| 3 | 7.5 | 7.3 | 6.7 | 7.7 / 8 / 7 | 9.0 | 8.5 / 9.1 | 8.4 | PASS |
| 4 | 7.5 | 7.4 | 7.2 | 8 / 8.2 / 7.6 | 9.2 | 8.5 / 9.2 | 8.6 | PASS |
| 5 | 8.0 | 7.5 | 7.3 | 8.1 / 8.3 / 7.5 | 9.3 | 8.5 / 9.5 | 8.8 | PASS |

Five rounds, 43 minutes 47 seconds. Stopped at the five-round limit without clearing every gate.
