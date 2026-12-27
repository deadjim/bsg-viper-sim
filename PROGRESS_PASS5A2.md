# Pass 5A.2 | Costume and exterior sets

## Pre-build checklist and measurements

Measured on the supplied JPEGs in source pixels, origin upper left. Treat these as projected landmarks (roughly ±2–5 pixels, more for obscured joints). Use the lower of the two soles. Heights are above that line. Chin means the **bottom of the grille**, excluding the neck and collar. The belt mark is the middle of the front buckle, the hip proxy is the bottom of the ribbed abdomen, crotch is the trouser split, and knee is the center of the kneecap above the shin shell.

| Photograph | Crest | Eye | Chin | Belt | Hip | Crotch | Knee | Sole | Helmet span | Shoulder span |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Propstore chrome 734 |31|105|161|371|418|447|547|701|341–429|282–468|
| Planetary chrome 882 × 1800 |77|257|395|907|1027|1090|1340|1719|377–592|233–689|
| Planetary command 734 |43|115|168|357|424|441|546|708|339–419|272–452|

The larger chrome photo is another crop of the same view. Propstore chest x 300–449, y 210–321, collar x 301–435, elbow ~302, wrist ~391 and fingertips ~438. Gold is turned, making spans lower bounds. SF Worlds 800 × 657 close-up has crest 28, eye 232, grille bottom 388, helmet x 268–523, gorget 217–630, shoulders 65–745. Helmet width / height is 0.71 there vs 0.68 Propstore. No calibrated side view for true depth. Preserve the swept profile and check obliquely. Use the full costumes for whole-body ratios.

Pass 5A neutral rig, mm from nominal ground, before pose transforms. Crest 1080 + 767 + 213 × 1.006 × 1.104 = 2084, grille 1847 − 164 × 1.104 = 1666. Helmet 307 wide, ~375 deep. Shoulder 752, collar 496, chest 496 × 315. Buckle 1160, hip pivot 1000, crotch 935, knee 540, ankle 140 in extension, tread bottom −12. Upper arm 315 and forearm to grip 303. In the archived studio image chrome projects from y 103 to 880 with chin ~278, buckle ~491 and knee ~701. That is only 4.44 visible helmets due to stance and foreshortening, versus 4.99 neutral and 5.15 photographed.

- [x] Target ~5.15 full helmets, helmet width ~13.1%, shoulders ~27.8%, gorget ~20%, chest ~22 × 16.6%, belt ~49.3%, hip proxy ~42%, crotch ~38%, knee ~23%. Verify shared rig, scanner, reach, grip, terrain contact, both LODs and hit volumes.
- [x] Caprica wet paving, glyph, varied damaged facades and cover. Kobol asymmetry, carved stone, erosion and lee sand. Carillon layered basalt, industrial dressing and mineral glints. Keep routes and LZ open.
- [x] Fixed full and adaptive captures, matched-height guide sheet, fresh blind review, independent production play, desktop and both mobile loops, tests, build, flight regression and error counts. No interiors or published reference imagery.

## Calibrated neutral rig

Dimensions use mm. The assigned neutral height is a scale convention. The performer's actual height is unknown. Percentages use the same landmarks as above. Distinguish the mathematical hip and knee pivots from visible costume boundaries. The former cannot be seen precisely in a photograph. The camera sheet shows the mean projected knee pivot and the lowest visible outsole. Gold has the same rig.

| Landmark | Pass 5A | Pass 5A.2 | Propstore chrome | Command photo |
|---|---:|---:|---:|---:|
| Crown to nominal floor | 2084 | 2080 | 670 px | 665 px |
| Crown to grille | 418 (20.1%) | 404 (19.4%) | 130 (19.4%) | 125 (18.8%) |
| Full helmets per figure | 4.99 | 5.15 | 5.15 | 5.32 |
| Helmet width | 307 (14.7%) | 273 (13.1%) | 88 (13.1%) | 80 (12.0%) |
| Helmet depth | 375 | 346 | not measurable | not measurable |
| Outer shoulders | 752 (36.1%) | 602 (28.9%) | 186 (27.8%) | 180 (27.1%) |
| Collar span | 496 (23.8%) | 416 (20.0%) | 134 (20.0%) | obscured |
| Breastplate W × H | 496 × 315 | 461 × 339 | 149 × 111 px | ~141 × 105 px |
| Visor above sole | 1847 (88.6%) | 1851 (89.0%) | 89.0% | 89.2% |
| Belt above sole | 1160 (55.7%) | 1037 (49.9%) | 49.3% | 52.8% |
| Hip pivot above sole | 1000 (48.0%) | 894 (43.0%) | ~42% | ~43% |
| Crotch above sole | 935 (44.9%) | 812 (39.0%) | ~38% | ~40% |
| Knee above sole | 540 (25.9%) | 484 (23.3%) | ~23–25% | ~24% |

The buckle centers at y 367–371 depending on which side is sampled. Knee estimates span y 535–547 above the greave, and the seam is around 440–447. The rig uses 367, 545 and 440. Torso width and belt height changed substantially more than full helmet height. The limb solver uses 378 mm shoulder to elbow and 338 mm elbow to grip. PMREM and scanner animation remain active. Fixed plates use a 19° camera at 7.25 m for the pair and the existing gameplay cameras for the planets. The sheet uses one uniform scale per subject with the reference at left. Dashed lines are the reference, cyan ticks are posed landmarks in the render.

## Round 1

First production build started at 14:18 UTC. Added the calibrated rig, planted-stance solver, moving helmet target, terrain contact, separate cover and collision layouts, Caprica practical lamps and evac chevrons, buried and broken Kobol stonework, wind drifts and a continuous Carillon basalt escarpment.

Round 1 result • 35/35 tests. The browser-side source scenarios won each mission and checked idle defeat, shield recovery, approach paths to all seven objective locations, and six LZ clearance samples per world. Space regression passed. Independent desktop playtest 31/31, playfeel **8.3**. The initial view showed little of the parked fighter. Concurrent capture under SwiftShader recorded a 1512 ms entry gap, 250 ms median ground interval and 317 ms fire response. No page, request or console failures. [Production evidence](verification/pass5a2-round-1/)

Fresh critic 1 reviewed full and low plates and the sheet. Full / low scores were proportions 8.7 / 8.6, overall fidelity 7.9 / 7.3, pose and grounding 6.8 / 6.2, Caprica 8.3 / 7.9, Kobol 7.6 / 7.1 and Carillon 7.3 / 7.0. Worst first were the raised rifle on death and sideways knee bend, cushion-shaped mine outcrops, banded pyramid masonry, flat cheeks and eye bloom, straight reflections and hidden terrace, then abdomen width. Measured on the 880 px sheet, grille spans were 171 reference, 170 chrome and 168 gold. Knee centers were 13 and 20 px high.

## Round 2

Prioritize fallen and firing poses, finger detail and visor, clearer ledges and talus, stronger tomb relief and granular pyramid surfaces, curved plaza staging and water distortion. Add shoulder guides and a separate adaptive comparison. Preserve cameras.

The knee pivot moved from 509 to 484 mm after the first audit. The weapon now falls independently of the gloves. New tests measure the fallen rifle and both palms. The adaptive camera buffer now measures a full interval before increasing resolution after a stall. Covered sky and ground now render after closer opaque objects, and opaque cloud frames skip hidden surface updates.

Round 2 • [Evidence](verification/pass5a2-round-2/). 35/35 tests, all model scenarios passed, all 57 checks across the two phone orientations passed. Playfeel **7.0**, with ground median/p95 159/344 ms in landscape and 156/243 ms in portrait under concurrent software capture. Trigger to observed shot 140–176 ms. No warnings or page, console or request errors.

The fresh critic scored full / low proportions 9.2 / 9.1, fidelity 8.5 / 7.7, pose and grounding 8.1 / 7.5, Caprica 9.0 / 8.2, Kobol 8.4 / 7.6, Carillon 8.0 / 7.5. Shoulder width was ~252 vs 244 pixels. The guide lines were within about 10 px, but the top of the grille was too high. Worst were overlapping walking legs and foot contact after death, repeated thin ledges in the mine, tall grille and glove definition, dotted casing seams and flat glyphs, duplicate centered entrances, and missing low-tier practicals.

## Round 3

Retain the measured rig. Fix the face, ankle, finger and casualty details, vary the mine entrance, integrate the ledges, adjust pavement and practicals, and refine carved stone and sand. Share the geometry of matching objective towers and remove subpixel bevels from narrow struts. Check live controls separately from most of the capture load.

[Round 3 production evidence](verification/pass5a2-round-3/) • 35/35 unit tests including measured gorget and chest spans and fallen heel vertices, all three model scenarios, Space Viper regression and 16 fixed captures passed. The grille top was lowered 23 mm, the walk and knee paths separated, and the gun grip now uses wrapped fingers. The mine entrance moved west 6.35 m. Casing edges follow a continuous eroded surface. The adaptive lamps and floor reflections use the same source intensities.

[Baseline projection data](verification/pass5a2-round-1/previous-rig.json) and [round 3 mesh data](verification/pass5a2-round-3/geometry.json) use the same flat, alert stance and time. The upright chrome body went from 4.89 to 5.09 helmets in this pose. This differs from the old crouched promotional frame. The 473 mm span across the whole torso includes the black suit behind the ~459 mm metal breastplate. The full-detail neutral helmet depth is 346 mm vs 375 before. The lowest tread sits 2–2.5 mm below the nominal plane to avoid a daylight gap.

Critic 3 gave full / low scores of 9.3 / 9.3 for proportions, 8.5 / 8.0 for costume fidelity, 8.1 / 7.8 for pose and grounding, 9.0 / 8.5 for Caprica, 8.3 / 7.7 for Kobol and 8.6 / 8.0 for Carillon. The main landmarks fell within about 10 px on the 880 px comparison. Chrome shoulders still read about 4% broad. Ranked concerns were patchy diagonal bands on the pyramids and a blocked tomb doorway, stiff command stride and heavy floor shadow, high gorget and joint rings, repeated mine ridges and pylon staging, weak lamp sources on adaptive Caprica, and overlapping shoulder and grille guides. The adaptive scores and Carillon improved enough to warrant the fourth pass.

Independent production play scored **7.8**. All 88 assertions passed (31 desktop, 27 landscape, 30 portrait), with zero warnings or errors. The test shell received SIGTERM during landscape. The tester resumed both touch cases against an unchanged bundle. Ground medians and p95 in ms were 207/537, 110/294, 153/299. A short developer capture overlapped part of portrait, so round four separates capture from live testing.

## Round 4

Leave camera, scale and helmet dimensions fixed. Roll the commander's trailing toe and turn the shoulders, soften the shadow, lower the rear collar 40 mm and refine the gloves, torso and boot profiles. Separate the shoulder brackets from the five horizontal photo guides. Break back the pyramid corners, soften facet normals, strengthen horizontal courses, raise the outer banks and vary wind ripples. Move Kobol's center pylon off the doorway and stagger Carillon's objective line to the west. Strengthen Caprica's lamp cores and halos. Recheck the routes against the changed objective coordinates.

Carillon now has a diagonal fault, deeper rock shelves, variable rim lighting and persistent mine lamps. The mine ridge stays outside the playable area. [Final build](verification/pass5a2-round-4/build.log) passed TypeScript and Vite. [36/36 tests](verification/pass5a2-round-4/unit.log) passed, including the new toe roll test. [Flight regression](verification/pass5a2-round-4/regression/result.txt) passed signed pitch, roll and yaw, throttle and turbo, guns, film, camera, mute, pause and resume. [Mission tests](verification/pass5a2-round-4/model/missions.json) finished all three missions with ideal targeting, broke the command shield, checked idle defeat and recharge, reached all seven objectives and cleared all 18 landing footprint samples.

### Final measurement audit

In the [final rig sample](verification/pass5a2-round-4/geometry.json), the alert pose measures 5.09 helmets on Chrome (formerly 4.89) and 5.10 on Gold (formerly 5.05). Both grip errors are below 1 mm. The full and adaptive soles penetrate the flat plane by 2.5 and 2 mm respectively. The final breastplate spans about 461 mm after the lower lobe change. The entire torso including the black suit measures 473 mm. The four costume tests allow ±1 percentage point of stature for helmet dimensions, ±0.9 for collar and torso width, ±1.5–2 for the belt and leg landmarks, and ±2.5 for the posed outer shoulder span.

[Photo comparison](screenshots/pass5a2/02-centurion-vs-ref.png) using the [projected landmarks](verification/pass5a2-round-4/landmarks.json), measured in pixels down from the crest after uniform scaling. The shoulder row gives cap height. Shoulder brackets show width lower down, separated from the grille guide. Gold is turned and its projected width is foreshortened.

| 880 px silhouette | Propstore | Chrome | Command |
|---|---:|---:|---:|
| Crown | 0 | 0 | 0 |
| Grille base | 170.7 | 170.3 | 168.3 |
| Shoulder top | 179.9 | 181.6 | 175.2 |
| Shoulder span | 244.3 | 253.5 | 220.0 |
| Belt | 446.6 | 443.0 | 439.0 |
| Knee | 677.7 | 675.1 | 668.5 |
| Sole | 880 | 880 | 880 |

The normalized camera spans differ from the unloaded dimensions and the flat alert sample because the boots and helmet are at different distances from the camera. The 1978 gold photograph has a different stance and yaw. The two playable costumes share the same anatomical rig. True helmet depth remains an estimate.

The fourth independent critic reviewed [all 16 plates](verification/pass5a2-round-4/), including [the adaptive comparison](verification/pass5a2-round-4/low/02-centurion-vs-ref.png) and [six terrain lineups](verification/pass5a2-round-4/poses/). The browser recorded zero capture errors. Issues ranked in order of impact follow.

1. Kobol shows evenly spaced sand ripples, regular casing courses and rectangular glow boundaries behind the portal at low detail.
2. Carillon still has repeated vertical folds. Its three red objectives, frontal approach and right-side Viper echo Kobol despite different locations and cover.
3. Gold’s rear hand reads open from the side and the stock sits forward. The fallen commander intersects Carillon. The adaptive Kobol shadows still overlap.
4. Cheek planes are too vertical, arm and leg segments appear rigid and belt edging loses contrast at low detail.
5. Caprica’s evac chevrons and colored pavement read clearly. Some plaza lamps appear as large squares in the pose views.
6. Main landmarks align closely at both levels. The shin shells appear a little tall and toe caps broad.

A [post-review vertex check](verification/pass5a2-round-4/fallen.json) reproduced the fallen pose on each terrain with both costumes. The signed minima and maxima are in mm relative to the local floor triangle. On Carillon the full Gold body mesh including cape reaches 164 mm below terrain, Chrome 136 mm and the Gold helmet 31 mm. The Gold boot minima there are −20 and −14 mm. Those boots pass the 25 mm tolerance. The heel test and helmet center test do not establish clearance for every fallen vertex. Remaining work includes resolving back, collar and cape contact separately on slopes. The reviewed build is unchanged.

## Scorecard

Each visual cell shows full / adaptive, out of ten. Each review used a different critic with no builder context. Playfeel is the independent production tester’s score. Rounds 1 and 2 used different viewport subsets. A score below 9 on either tier misses that gate.

| Round | Proportions | Costume fidelity | Pose and grounding | Caprica | Kobol | Carillon | Playfeel | Live checks |
|---|---|---|---|---|---|---|---|---|
| [1](verification/pass5a2-round-1/) | 8.7 / 8.6 | 7.9 / 7.3 | 6.8 / 6.2 | 8.3 / 7.9 | 7.6 / 7.1 | 7.3 / 7.0 | 8.3 | Desktop 31/31 |
| [2](verification/pass5a2-round-2/) | 9.2 / 9.1 | 8.5 / 7.7 | 8.1 / 7.5 | 9.0 / 8.2 | 8.4 / 7.6 | 8.0 / 7.5 | 7.0 | Touch 57/57 |
| [3](verification/pass5a2-round-3/) | 9.3 / 9.3 | 8.5 / 8.0 | 8.1 / 7.8 | 9.0 / 8.5 | 8.3 / 7.7 | 8.6 / 8.0 | 7.8 | All 88/88 |
| [4](verification/pass5a2-round-4/) | 9.4 / 9.4 | 8.7 / 8.3 | 8.5 / 8.1 | 9.1 / 8.6 | 8.5 / 7.9 | 8.6 / 8.3 | 7.0 | All 88/88 |

### Final production verification

[Live log](verification/pass5a2-round-4/live.log) and [screenshots and traces](verification/pass5a2-round-4/eyes/). All three primary cases passed on their first attempt. Each started with launch, reached space, approached the selected world, entered atmosphere, landed, disembarked beside the parked ship, fired and confirmed a kill, walked out of boarding range, returned, boarded, used turbo liftoff and continued in space. Each early departure kept the mission unfinished. No clock changes or artificial aiming in these cases. One flight canvas, no context losses, zero console, page, network or HTTP errors, zero warnings.

| Chromium 157 SwiftShader | Landing | Checks | Ground median / p95 ms | Previous Pass 5A round 5 ms | Worst entry gap ms |
|---|---|---:|---:|---:|---:|
| [Caprica 1280×800](verification/pass5a2-round-4/eyes/desktop.json) | Manual | 31/31 | 207 / 537 | 188 / 463 | 1171 |
| [Kobol 844×390](verification/pass5a2-round-4/eyes/landscape.json) | Assisted | 27/27 | 118 / 285 | 99 / 341 | 1129 |
| [Carillon 390×844](verification/pass5a2-round-4/eyes/portrait.json) | Manual | 30/30 | 112 / 264 | 123 / 391 | 1099 |

The final tester scored playfeel **7/10**. While firing, the desktop run had a gap of 608 ms. Keyboard and mouse flight input passed. The automated suite exercised standard gamepad mapping. Landscape followed the root redirect and portrait entered mobile.html directly. Both touch layouts passed simultaneous movement and firing, 44 px control checks and gesture continuity. These are browser emulations with screenshots. Desktop and landscape medians were slower than [Pass 5A](verification/pass5a-round-5/eyes/), while both phone p95 intervals improved. The sample counts are small. Physical MacBook, gamepad and iPhone frame rates and input latency remain unverified.

The final [five PNGs](screenshots/pass5a2/) match the archived production captures byte for byte. All four rounds retain their fixed views. The last three include a second guide sheet on adaptive. The [bundle checksums](verification/pass5a2-round-4/build.sha256) cover the production JavaScript. No reference assets or paths were found in dist. Pass 5B is untouched. The four-round limit ended visual changes with the overall gate **unmet**.

[WebKit 27.2](verification/pass5a2-round-4/eyes/webkit.json) passed all 11 stages, including three orientation changes, automatic Carillon landing, combat, reboarding and an orbital return. No errors. The first supplemental WebKit shell stopped with SIGTERM at the ground phase. The partial captures are in [webkit-interrupted](verification/pass5a2-round-4/eyes/webkit-interrupted/). The completed rerun used the same production files.

The additional [Caprica quick-drop mission](verification/pass5a2-round-4/mission-live.log) using telemetry-assisted mouse aiming passed pointer lock, a live kill and rifle pickup. I stopped it at the time limit during wave two. Full production victory and extraction after victory remain unverified. The three primary loops and WebKit had already finished successfully. The three objective victories reported above were source model tests.
