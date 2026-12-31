# Pass 6 · 1978 Colonial Viper Mk I

Started 2026-12-31 01:13:34 UTC (Dec 30, 17:13:34 Pacific). Five rounds maximum, 30–35 minutes, stop after two unimproved rounds. Independent visual threshold 9 in every column, plus browser, tests, regressions and build.

## Review scorecard

Each row is a different critic working from the reference pack, frames and rubric alone. Scores are out of ten. The sum only tracks progress. The five gates must each pass. Browser totals cover the four primary runs. Supplemental tests are listed separately below. Times overlap when a new round starts during a previous build's browser tests.

| Round | Nose | Silhouette | Engines and guns | Finish and gear | Integration | Sum | Browser | Outcome |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [1](verification/pass6-round-1/) | 9.1 | 8.6 | 9.1 | 7.6 | 9.0 | 43.4 | 239/239 | Silhouette and finish below 9 |
| [2](verification/pass6-round-2/) | 9.3 | 9.1 | 9.2 | 9.0 | 9.2 | 45.8 | 239/239 | Visual pass, LZ collision gap found |
| [3](verification/pass6-round-3/) | 9.4 | 9.2 | 9.1 | 8.6 | 9.2 | 45.5 | 239/239 | Finish below 9 |
| [4](verification/pass6-round-4/) | 9.4 | 9.1 | 9.3 | 9.0 | 9.2 | 46.0 | 239/239 | All gates passed |

## Initial audit · 01:14 UTC

Read references/pass6/CHECKLIST.md and opened the locked images. No external references. The miniature determines geometry, with screen stills for paint and the full-size prop for gear. From my reading of propgallery-miniature-vipermincro22-5.jpg the length is 1175−71 = 1104 px, windscreen base x≈690 (44%), crest x≈584 y≈310, lip y≈390 to x≈1114 y≈460 (49°), belly y≈485 near canopy, canopy sill y≈390. Side machinery x≈570–730 sits below the fuselage seam. At 12.34 model units long and y=0 at pixel 427, scale is 0.01118/unit pixel. The -6 underside and crop show the lip flaring around a rounded aperture then narrowing to a long trough. See [independent readings](verification/pass6-measurements.md).

* src/models.ts makeViper uses a closed octagonal loft and solid grey cap. The lower skin seals the whole belly. Its blunt section, broad nose, heavy horizontal rail, thick raised stripe and exposed box plumbing miss the slim shoulder, countersunk side channel and narrow shadowed chine. The stepped nose-to-canopy transition is missing.
* The bulging superellipse canopy and curved bows run too far aft and too high. There is no consistent seat well, glass backface or hinge hardware across parked and flying builds. The separate Pass 3 cockpit view must remain untouched.
* Three oversize nacelles start at staggered longitudinal stations, including a dorsal mouth encroaching on the canopy. Capped front and rear disks, short sparse ribs, shallow emissive circles and sparse central structure differ from the miniature. Retain dynamic plumes and service detail.
* The slab planes share a generic outline. Wing drop is shallow, the fin too tall and narrow at its top, edges square, stripes raised and misregistered. Guns are out on the tips at |x|=3.91 instead of beside the inlets. Pads meet y=−2.07 but lack the small wheels and sprung hardware on the full-size prop.
* PBR paint exists, but projected UVs jump on curved parts, repeating rectangular plates and vivid orange-red paint dominate, and the wear positions are tied to old collars.
* src/deck/bays.ts mutates merged triangles and normals on the parked ship, then noseCap closes the diagonal with a solid fan and parkedEngines adds separate lips. Deck-only cheek, suspension, seat and ram meshes are hard-coded to obsolete stations. All three spares clone the modified hero. Check the overhead line, stair posts and platform against inboard guns, retain access and deck contact. src/deck/ship.ts tests boarding within 4.85 of (-2.5,15). src/deck/plan.ts routes and room obstacles govern quick-walk.
* src/ground/parking.ts clones and recolors materials with a separate roughness and ash shader. Preserve the LZ transform, scale .8 and contact shadows. src/ground/play.ts animates the hinge through 1.02 rad, src/ground/view.ts controls exit. Check src/ground/battle.ts collision and cover boxes for new inboard barrels and wing edges. src/ground/landing.ts and visor.ts own proximity (4.95) and prompts.
* src/ground/spectacle.ts and src/space.ts both use makeViper() with live plumes. They inherit the original closed belly, tip guns and flat exhausts. No separate flight geometry required. Launch Bay has cradle and tube, no separate fighter.

## Round 1 · 01:13:34–01:21:15 UTC for build and visual review (7m41s)

* Builders remeasured -5 engine stations x496/373/304/152/71, dorsal y273–388 and lower y411–526. In -4 five central pipes fan outward. Screen band runs z2.58–2.83. Fin x66–380 y159–271, clipped wing x113–444, gun x570–730. Landing still at 1000 px width shows a three-roller skid x304–379 y249–268.
* Built one folded hollow shell with a scarf-cut arch, rim, inner walls, longitudinal trough, inset pipework, raked glass, folding fairing, ribbed nacelles, inset cores and paired inboard guns. Replaced deck-only surgery, moved the detail to the factory, kept stairs, contact points and original prompt ranges. Added cannon cover and clearance to both collision systems. The LZ and flight meshes use the same finishes.
* Independent preflight found that src/ground/detail.ts treated whole short spans as disposable trim. Excluded exterior batches from that filter. The new anhedral reached the bottom of the chase frame so the model now sits 0.34 above the player origin in chase only. No change to flight or camera.
* Independent blind critic 1 rejected the finish (uniform speckle, repetitive red chips, weak localized soot) and silhouette (triangular gap behind rear canopy, slight gap under fairing, shallow wing drop). Smaller issues were straight plumbing, rectangular vent ends, angular rim, abrupt throat, aliasing on panel lines and portrait crop. Visual clearance alone does not certify motion.
* Production desktop-DE7vwJt9.js built, 44/44 tests passed, paths 30/30 over 89,345 samples. One-shot studio and in-game plates have no browser errors. The comparison is a verification-only image. Playtest started 01:20:20 UTC.
* Round 1 ended at 01:23:46 UTC, elapsed 10m12s. [Independent gameplay report](verification/pass6-round-1/eyes/review.md) passed 239/239 across four full sorties, including WebKit and both mobile orientations. The first two WebKit attempts logged a host audio error and a partial GStreamer setup crashed. The tester supplied the missing Linux plugins in /tmp, then reran cleanly. No errors on the four sign-off runs. All three supplemental Pass 5A.2 ideal-aim scenarios passed success, defeat, regeneration, clearance and routes. Early extraction in live combat, onboard auto landing and manual/assisted recovery are detailed in the report.

## Round 2 · visual refinements began 01:21:30 UTC during round 1 browser tests

New shell and engine UV layouts tie the mottled enamel, scuffs, streaks and matte soot to actual panel, vent, service and nozzle stations. The seam lines now use mip filtering. Reshaped the rear canopy gasket, headrest fairing and wing drop. Rounded the intake return and service corners, varied fittings and added a bent pipe. Split common Yard and materials out of models.ts to keep dependencies one-way.

Fresh critic 2 signed off the stills at 9.3 / 9.1 / 9.2 / 9.0 / 9.2, in rubric order. Remaining issues ranked by the critic were repeating patches of wing dirt, slightly shallow overall height and boxy canopy fairing, regular bridge and pipe detail and staggered inlets, broad rim crown and visible interior facets, then front gear visible through the open duct. The four [independent browser runs](verification/pass6-round-2/eyes/review.md) ended at 01:27:17 UTC (5m47s for the round, 13m43s total), 239/239 checks and no errors. Full loops included every room, three planets across devices and both return modes. Production desktop-0uX5ziOH.js and fixed plates passed.

A new geometry test exposed 36 sampled LZ wing-edge locations outside the collision envelope on this build. The visual and live input results stand, but the geometric finding requires another build and retest. The other four new mesh tests passed.

## Round 3 · 01:27:18 UTC

Extended the collision boxes to cover the swept leading edges, kept the same boarding radius and preserved the paths. Added chord-based wing weathering concentrated behind fittings and flaps, bent return pipes on the tail, a more tapered canopy fairing, closer scoop alignment and a finer rim crown. Wing tips retain 5.5 cm deck clearance in the room coordinate system. Inspecting the new geometry with additional ray, canopy and gear checks.

Round 3 production desktop-DPfuSiap.js passed 50/50 tests including six exterior tests. The canopy sweep samples 81 positions, the intake tests cast rays up and aft into the parked and flying shells, and the LZ test compares mesh samples with player collision after switching detail. All 30 paths and the three ideal-aim missions passed. The initial isolated missions run served raw TypeScript from a symlink. Repeating from an actual source copy fixed that harness issue.

Fresh critic 3 scored 9.4 / 9.2 / 9.1 / 8.6 / 9.2 and rejected the finish. Main issues in order were repeated streaks and uniform paint, regular central plumbing and plain belly, wing drop and fairing weight, lip thickness and longitudinal facets, then low wing clearance and partial framing. The total dipped from 45.8 to 45.5, first non-improvement.

The [independent flight review](verification/pass6-round-3/eyes/review.md) ended at 01:33:39 UTC (6m21s for this round, 20m05s total). All four runs passed 239/239 and the extra desktop wing-contact sortie passed 66/66. Zero errors in those runs. Two interrupted browser runs were restarted from the title. A sprint past the rear crossing reached a spare and blocked the first supplemental walk. The tester allowed more turning distance on the retry. The [production comparison](verification/pass6-round-3/regression/comparison.json) with pre-pass HEAD matched all 12 protected views exactly.

## Round 4 · 01:30:30 UTC during round 3 browser tests

Varied the paint finish at multiple scales and linked the scratches, primer showing through the red stripes and roughness. Reworked the panel wear on the wings, smoothed the inside of the rolled return and refined the crown. Added bent pipes, sockets and fittings to the central cluster, and a recessed service well beneath the tail. Kept the fixed cameras unchanged. Production desktop-D0FEsWoJ.js built, 50/50 tests passed, all 89,345 route samples cleared and the three ideal-aim scenarios passed.

Fresh critic 4 signed off all five categories at 9.4 / 9.1 / 9.3 / 9.0 / 9.2. The windscreen measures about 42.5% back in the fixed profile. The critic ranked the remaining differences as follows.

1. The model is 40.5% as tall as it is long versus roughly 44% in the miniature profile. A steeper wing drop would use up the 0.055 units of deck clearance.
2. The rear canopy pane is larger and the frame and fairing step are heavier.
3. The pipe layout repeats and the gun barrels look cleaner than the hull.
4. The nose has a slightly thicker, more regular lip. The front strut is visible through the open channel from straight ahead.
5. The fin stripe is farther inboard than in the landing still. Some seams are very regular in studio light.
6. The stairs hide the near gun and part of the gear. The close Caprica view crops the wingtip and obscures the aft gear. No definite intersections were seen in the stills.

## Verification of the reviewed build

* `npm run build` passed TypeScript and Vite 7.3.8. The production output contains 18 HTML, font, CSS and JS files, no photographs or reference paths. The six [final screenshots](screenshots/pass6/) were decoded and checked byte for byte against round 4. [Additional views](verification/pass6-round-4/) include below, front-low, head-on, rear, cockpit and chase. The fixed views use one-shot camera positions, separate from browser gameplay. [Render errors](verification/pass6-round-4/render-errors.json) were empty.
* `npm test` passed 50/50, including the original 44, without skips. `npm run pass5b:paths` passed all 30 directed routes, 89,345 samples and zero faults. The three [accelerated mission checks](verification/pass6-round-4/model/missions.json) passed success and defeat, regeneration, route and clearance checks using ideal aim on a copy of the same source.
* [Independent browser sign-off](verification/pass6-round-4/eyes/review.md) covered 121 images and 239/239 checks from 01:35:02 to 01:37:10 UTC. Desktop 1280×800 on Caprica passed 65/65. Chromium touch at 844×390 on Kobol and 390×844 on Carillon passed 61/61 and 60/60. Touch WebKit at 844×390 on Kobol passed 53/53. Zero console, page, request, HTTP and WebGL errors on all four. Automatic phone routing was exercised from the root. No visible stair, canopy, gear or pilot clipping in the sampled runs.
* The tester used the deck chart, cruise, planetary auto-landing, live combat and early extraction. Galactica recovery was manual on desktop and Chromium landscape, assisted in portrait and WebKit. WebKit used taps from the initial position on the ground. Chromium exercised walking and returning to the prompt. No debug transitions. Full mission outcomes are separate model tests.
* Software rendering under concurrent load produced median frame intervals of 51–85 ms on deck, 33–89 ms in flight and 102–169 ms on the ground. See the independent report for p95 and recovery measurements. This is phone emulation. Physical iPhone performance is unknown. Portrait crops the parked nose and part of the physical briefing board. The HUD and prompts remained readable.
* [Direct title routing](verification/pass6-round-4/eyes/root.json) also passed 4/4 from bare `/` with no query or telemetry. Desktop stayed at `/`. Both Chromium phone sizes and WebKit redirected to `/mobile.html` with zero errors. The continuous flights used `/?telemetry` to record read-only state.
* [Before and after](verification/pass6-round-4/regression/comparison.json) matched 16/16 frames with maximum RGB delta zero, no browser errors. A separate build of `3df1531` supplied the baseline. The frames are the tube, cockpit including cowling, carrier approach, bridge, launch room, corridor, ready room, lounge, high and low Centurion studio views and high and low Centurion poses on each of Caprica, Kobol and Carillon. The Landing Bay was reviewed separately because its fighter changed.
* The [fifth continuous sortie](verification/pass6-round-4/eyes/desktop-wing.json) passed 66/66 with zero errors. On Caprica, the pilot stopped at x=0.733, z=14 and stayed there while lateral input continued. The tester then left prompt range, returned, boarded and recovered. This brings the final build to 305/305 browser checks. The last flight ended at 01:39:26 UTC (8m56s since round 4 work began, 25m52s since the pass started).

Final sign-off 2026-12-31 01:40:01 UTC, elapsed 26m27s. Independent review covered 154 browser captures. All gates passed in round 4. Production hashes matched after testing. The local preview servers are stopped. No commit, push or deployment.
