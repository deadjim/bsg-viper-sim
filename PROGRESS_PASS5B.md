# Pass 5B — Galactica recovery and exploration

Started 2026-12-28 17:28 UTC. Budget through approximately 18:13 UTC.

## Reference audit

Reviewed the full checklist, notes and 34 images before implementation. Independent researcher matched all 34 unique JPEGs to the source list. The pack includes 33 stills and a Colonial insignia. The ready room combines the 1978 training and classroom sets. The large viewport, tactical table, lockers and briefing layout are gameplay adaptations. No stills imported into the application.

## Scorecard

| Round (UTC) | Approach | Interiors | Continuity | Mobile | Playfeel | Flight / planets | Tests / errors / build |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · 17:36–17:44 | 7.6 / 8.5 | 7.7 | 8.5 | 8.5 / 9 | 7 | PASS | 39/39 · 0 · PASS |
| 2 · 17:45–17:52 | 8.3 / 9.0 | 8.7 | 9.0–9.2 | 9.0 / 9.2 | 8.5–8.8 | PASS | 42/42 · 0 · PASS |
| 3 · 17:52–17:59 | 9.0 / 9.0 | 8.8 | 9.3 | 9.0 / 9.2 | 8.5–8.9 | PASS | 42/42 · 0 · PASS |
| 4 · 17:59–18:08 | 8.8 / 9.0 | 8.8 | 9.5 | 9.0 / 9.2 | 8.5–9.1 | Incomplete¹ | 42/42 · 0 · PASS |
| 5 · 18:04–18:12 | 9.0 / 9.1 | 8.7 | 9.4–9.5 | 9.0 / 9.2 | 8.5–8.8 | PASS | 44/44 · 0 · PASS |

¹ The flight checks passed. The portrait planetary test timed out on its manual approach. Desktop and landscape passed 59/59 combined.

A slash separates visual and live scores. Ranges show the independent browser assessments. All relevant scores must pass. A visual review cannot establish continuity, input response or regressions.

## Implementation

17:30 UTC — Assigned parallel builders to recovery, flight decks and command / crew rooms. Integrating shared materials, real walking routes, touch and keyboard controls, briefing, navigation and verification in the same document and renderer.

### Round 1 • 17:36 UTC

Production bundle built. 39/39 tests passed. No reference JPEGs in dist. Fixed camera review at 1440×900 and both iPhone layouts produced 0 browser errors. Independent critic rated the approach 7.6, interior fidelity 7.7, mobile visuals 8.5. Dynamic scores reserved for Eyes.

| Landing | Launch | Corridors | Ready | Bridge | Lounge |
| --- | --- | --- | --- | --- | --- |
| 7.9 | 7.2 | 8.2 | 7.5 | 6.9 | 8.4 |

Worst issues were the open bridge pit, repeated freighter hulls, undifferentiated steel, weak launch-tunnel light, identical desks and overlapping portrait guidance. Eyes reproduced a quick-walk failure at the parked Viper's stair corner on desktop and landscape. Initial failures archived under eyes/corner. WebKit confirmed a blank first frame on disembarkation. Recovery and briefing trials ongoing. WebKit Carillon passed all 11 steps with 0 errors.

Round 1 ended at 17:44 UTC. [Chromium evidence](verification/pass5b-round-1/eyes/chromium-review.md) covers both boarding routes, manual desktop and landscape, assisted portrait and the return to the bridge. All loops completed after stepping back at the stair corner. WebKit detected a blank frame during recovery. Chromium planetary and flight checks passed 89/89. No game browser errors. The test harness initially tried to read a deck object after unintended boarding in the failed corner attempts. A redundant portrait attempt was canceled. Both were separate from the completed input traces.

### Round 2 • 17:45 UTC

Reworked the Fleet with distinct passenger, botanical, transport and tanker silhouettes. Added lower launch control, a dual helm, CRT hoods, raked training partitions, worn glassware, flanged lines and differentiated signs. Adapted the existing 5A.2 emulsion and contact shading to the high-quality ship view. Moved the portrait guidance into the instrument tray and included a transit bearing. Immediate rendering after resize prevents the blank handoff. The new route finder starts from the actual position and connects visible grid cells, including at the previously failing corner. Offset the bridge stop. Shifted the manual intercept limits for slower renderers. Production build and 42/42 tests passed, including deck-boundary, round-trip and stair-corner tests.

| Landing | Launch | Corridors | Ready | Bridge | Lounge |
| --- | --- | --- | --- | --- | --- |
| 8.5 | 8.0 | 9.0 | 8.8 | 8.6 | 9.1 |

Round 2 ended 17:52 UTC. Critic flagged a faceted nose, mirrored launch equipment and bright red bore, blank upper bridge walls, repeated keyboards and an under-detailed portal. [Chromium](verification/pass5b-round-2/eyes/chromium-review.md) passed 139/139 with no corner failure, no reloads and zero errors. All 89 flight and planet checks passed. WebKit completed 17/17 captures through Kobol combat and return, plus 13/13 on a separate deck run. No blank frame on disembark. Concurrent software rendering gave ship frame medians of 452–652 ms in Chromium and 76 ms in WebKit. [Isolated WebKit](verification/pass5b-round-2/eyes/webkit-deck/report.json) achieved 30 ms median, 81 ms p95 with stalls on room reveal. WebKit rated continuity 9.0, controls 9.2 and playfeel 8.8 in isolation. Chromium rated continuity 9.2 and playfeel 8.5. These measurements do not establish physical device performance.

### Round 3 • 17:52 UTC

Added a camera climb down the steps after canopy release, plated open-web gantries, flanged portal hardware, revised launch bay bore and prep accessories, a smoother parked Viper nose, upper comms racks, raised keycaps and lower lamp intensity. Reduced tessellation on small details, culled out-of-view hatches and adjoining rooms, and hid the exterior in enclosed compartments. Built production and passed 42/42 tests.

| Landing | Launch | Corridors | Ready | Bridge | Lounge |
| --- | --- | --- | --- | --- | --- |
| 9.0 | 8.4 | 9.1 | 9.0 | 8.6 | 9.2 |

The third independent visual review rated the approach and mobile layout 9.0, interiors 8.8. The gauge, oversized plates and mirrored cradle stood out on the launch deck, as did repeated bridge instruments and flat cushions. The mobile guidance obscured a pod marking. Mid-descent live captures showed the camera aimed too far over the steps. WebKit completed the full Kobol route with 17/17 nonblank captures, a final control handoff of 85 ms and no browser errors. Under concurrent load its ship p50/p95 was 64/231 ms and recovery 109/196 ms. A Chromium planetary test process was terminated externally during the first desktop attempt. Its evidence remains in eyes/planets/first-attempt.

[Chromium](verification/pass5b-round-3/eyes/chromium-review.md) completed 145/145 checks with no reloads or errors. Both manual landings and the assisted landing ended at the bridge. The gameplay scores were 9.0 for approach, 9.3 for continuity, 9.2 for mobile and 8.5 for playfeel. Median deck times under concurrent software rendering were 678, 502 and 384 ms. WebKit scored 9.3 for continuity, 9.2 for controls and 8.9 for playfeel.

Round 3 ended 17:59 UTC. Rerun against the same production bundle passed all 89 flight and planet checks. All fixed renders recorded zero errors.

### Round 4 • 17:59 UTC

Refined the step-down path and angle, finished the pipe mountings and relocated the pod label to the side of the nameplate. Reworked the cradle, pressure gauge, pale tube lining, service lockers and helmets. Added formed bridge CRT glass with overhead reflections, deeper hoods, varied workstation equipment, channel selectors and a contoured command headrest. Revised the desk globes, keys and seat angles. Reindexed rounded panels, batched moving hatch hardware, warmed nearby room geometry while idle, tightened navigation label spacing and released the ship postprocessing target on boarding. Production build and 42/42 tests passed.

| Landing | Launch | Corridors | Ready | Bridge | Lounge |
| --- | --- | --- | --- | --- | --- |
| 8.7 | 9.0 | 8.8 | 8.6 | 9.0 | 9.1 |

Critic 4 scored the approach 8.8, interiors 8.8 and mobile layout 9.0. The largest remaining gaps were the Viper's nose profile, the visual connection between the approach and the bay, the uniform classroom furniture, the repeating vents and a partly clipped catapult plaque. The flight and deck visuals remained above the threshold for mobile readability. One round without overall improvement after the third review.

[Isolated WebKit](verification/pass5b-round-4/eyes/webkit-deck-planet/report.json) passed 18/18 captures on the complete Kobol-assisted loop. The tester scored continuity 9.5, mobile controls 9.2 and playfeel 9.1. Ship frame times were 23/70 ms p50/p95, recovery 45/71 ms. First deck handoff 40 ms, first title entry 799 ms. One room reveal took 321 ms. The [mid-descent view](verification/pass5b-round-4/eyes/webkit-deck-planet/stairs.png) now shows the treads and handrails. The path diagnostic checked 89,345 positions across all 30 ordered routes with the actual obstacle footprints. No failures. The planetary suite was interrupted by SIGTERM during the second case. The independent tester retained the interrupted trace and restarted the mobile cases on a pinned copy.

Round 4 live checks continued on a pinned copy while final assets were being rendered. [Chromium](verification/pass5b-round-4/eyes/chromium-review.md) passed 145/145 by 18:07:50 UTC. The three deck medians were 768, 524 and 432 ms with shared CPU rendering. All three staircase views captured the revised sightline. The planetary portrait controller overshot the stop in the loaded environment and timed out waiting on thrust. See the [missed approach](verification/pass5b-round-4/eyes/planets/missed-approach/portrait.json). The page itself did not report an error.

Round 4 closed at 18:08 UTC. Chromium scored approach 9.0, continuity 9.5, mobile 9.2 and playfeel 8.5. Both the parked Viper and the launch tube worked. All three Chromium runs returned to the bridge.

### Round 5 • 18:04:44 UTC

Final production revision. Refined the parked Viper's sloping underside, engine throats, valve handles and cart fittings. Matched the portal lip, segmented cyan lamps and painted guide stripes on both sides of the landing sequence. Tapered the distant lamps, resized the nameplate and corrected the catapult stencil. Raised the aisle partitions, mixed two trainer console styles with keyboards, added chair piping and varied the CRT states. Varied the recessed corridor wall fittings and added fasteners to the frames. The original space Viper mesh and battlefront assets remain unchanged.

The clean production build passed. Unit tests passed 44/44 with no skips. Geometry checks passed 30/30 routes across 89,345 samples with all prop footprints loaded. All 12 fixed images and three comparison sheets were archived. The ten images in screenshots/pass5b match the corresponding archive copies. Fixed renders recorded no console, network or page errors. The live test bundle checksums match dist.

[WebKit](verification/pass5b-round-5/eyes/webkit-deck-planet/report.json) passed 18/18 nonblank checks. The pilot used 21 trusted taps, locked Kobol, launched, fired in orbit, killed a Centurion, extracted, landed aboard Galactica, climbed down and returned to the bridge. All 22 controls passed hit testing. 684 frames, 52 frames of monotonic disembarkation, 85 ms handoff. One redirect at startup from the mobile root, no subsequent navigation. WebKit scored continuity 9.4, controls 9.2, playfeel 8.8 under simultaneous software rendering. Ship frame time was 101/312 ms p50/p95, recovery 110/184 ms.

| Landing | Launch | Corridors | Ready | Bridge | Lounge |
| --- | --- | --- | --- | --- | --- |
| 8.7 | 8.5 | 9.1 | 8.3 | 8.9 | 9.0 |

The fifth fresh visual critic gave the approach 9.0, interior fidelity 8.7 and mobile layout 9.0. No room was judged cartoonish overall. The ranked discrepancies were the thin trainer partitions and repetitive keyboard and chair treatment, indistinct silhouette beyond the launch cradle, the parked Viper nose and canopy reflections, the relationship between the long approach runway and open hangar, and repeated instruments around the bridge. The bridge, lounge and corridors earned the strongest marks. The visual assessment reserves movement, touchdown, controls and continuity for the independent browser runs.

The interior scores plateaued after round 3. Round 5 reached the five-round limit. Retained the last integrated revision for its matching threshold lighting, corrected catapult plate, animated stairway, performance work and complete controls. Interior fidelity remains below 9.0. No additional art round or self-grading.

The initial Round 5 desktop and landscape planetary test processes exited with signal 15 before the last checks. The first attempts are [archived here](verification/pass5b-round-5/eyes/planets/first-attempt/). The tester retried the same harness and production bundle directly with Node.

## Reproduction and evidence

- [Final fixed views](screenshots/pass5b/) include both phone orientations and separate corridor and training room views.
- The final comparison sheets cover [approach and flight decks](verification/pass5b-round-5/comparison-1.jpg), [passage and ready room](verification/pass5b-round-5/comparison-2.jpg), and [bridge and lounge](verification/pass5b-round-5/comparison-3.jpg).
- The [README](README.md#reproduce-pass-5b) lists the build, unit, path, fixed camera, Chromium and WebKit commands. Each round has its own verification directory. Files named results.json summarize the recorded checks. A missing or incomplete trace is not a pass.
- Fixed camera review used the same poses across all rounds. The geometry diagnostic samples routes independently of gameplay. Neither was used to advance live runs. The browser teams used normal time and real browser input, including keyboard, mouse and touch. Tests use read-only telemetry for synchronization, the in-game quick walk, and both manual and assisted recovery. WebKit used assisted recovery.
- The tests emulate desktop and phone viewports with software rendering. Real MacBook and iPhone hardware remains unverified. Frame times include shader setup, screenshot capture and contention. Rounds overlap because the testers pinned copies of already-built bundles while the next revision was prepared. Browser errors refer to in-game console, page and network failures. Harness errors, interruptions and first-attempt failures are recorded separately.
- Tests include firing in space and early extraction after planetary combat. The completion list remained empty in those sorties. The briefing lock was verified through launch and return. No claim is made for a live clear of every planetary objective, both unaided approach cones in-browser, or a full physical-device benchmark. Unit tests cover both pod cones and manual correction. There is one initial mobile redirect from the root URL.

## Final verification

The [last production evidence](verification/pass5b-round-5/results.json) records 145/145 Chromium ship checks, 89/89 Chromium flight and planetary checks, 18/18 WebKit nonblank views and 44/44 unit tests. No browser console, page, network or WebGL errors in the completed runs. No reloads after initial routing. The production build, bundle checksum comparison and git diff whitespace check passed.

| Chromium case | Board | Briefing lock | Recovery | Ship checks | Planet regression | Deck p50 / p95 ms | Recovery p50 / p95 ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop 1280×800 | Parked Viper | Kobol | Manual | 52/52 | Caprica 32/32 | 725 / 1608 | 501 / 1251 |
| iPhone landscape 844×390 from root | Launch tube | Carillon | Manual | 47/47 | Kobol 27/27 | 538 / 1343 | 347 / 911 |
| iPhone portrait 390×844 from mobile.html | Parked Viper | Kobol | Assisted | 46/46 | Carillon 30/30 | 410 / 1136 | 291 / 610 |

The flight and planet column covers separate sorties from the title. WebKit also exercised the integrated ship, planet and recovery loop in one document. All Chromium ship routes finished on the bridge. The software renderer under load missed the playfeel gate. The isolated Round 4 WebKit run is included for context only.

[Independent Chromium review](verification/pass5b-round-5/eyes/chromium-review.md) scored approach 9.1, continuity 9.5, mobile 9.2 and playfeel 8.5. The controls met the 44 px minimum and had no measured overlaps. Manual drift at lock was −0.220 m on desktop and −0.663 m in landscape. Portrait assisted drift was below 0.001 m.

Round 5 ended at 18:12:24 UTC. Pass closed at 18:12 UTC after approximately 45 minutes. The complete loop works in the tested browsers. Sign-off withheld on fidelity and playfeel. All project test servers stopped. No commit, push or deployment.
