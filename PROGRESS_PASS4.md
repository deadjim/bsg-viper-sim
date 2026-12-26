# Pass 4 • Planetary Assault

The visual reviewer changes every round and has no builder history. Independent Eyes tests the live production build with trusted input. The total is the sum of the four visual scores and playfeel. Success requires every score ≥9, Space Viper passing, a clean build, passing unit tests and zero browser errors. Stop after two successive rounds without a higher total or six rounds.

| Round | Centurions | Worlds | View and HUD | Mobile | Playfeel | Total | Space | Build / tests | Browser errors¹ | Gate |
|---|---:|---:|---:|---:|---:|---:|---|---|---|---|
| [1](verification/pass4-round-1/) | 8 | 7 | 8 | 8 | 7.5 | 38.5 | PASS | PASS · 17/17 | 0 | FAIL |
| [2](verification/pass4-round-2/) | 9 | 8 | 9 | 9 | 9 | 44 | PASS | PASS · 18/18 | 0 | FAIL |
| [3](verification/pass4-round-3/) | 9 | 9 | 9 | 9 | 9 | 45 | PASS | PASS · 20/20 | 0 | PASS |

¹ Console errors, page exceptions, failed requests and HTTP errors in the completed browser runs. Raw first attempts and harness failures are documented separately. The software-rendered browser runs cannot establish frame rates, thermal behaviour, speaker quality or ergonomics on physical Apple hardware.

## Round 1

**Fresh critic • FAIL**. The [comparison](verification/pass4-round-1/06-contact-sheet.png) showed overlapping Centurions and repeated staging. A bolt appeared below a lowered rifle. The aircraft were clipped. The visor was wide, cheeks open, collar flat and brass bright. The heat panel covered the mobile gun. Contact shadows looked artificial, Caprica was too clean, the tomb looked shallow and the Carillon mesas and crystals repetitive. The pistol needed a more pronounced emitter and grip.

**[Eyes • 7.5/10](verification/pass4-round-1/playtest/README.md)**. Pistol kill, loot and rifle pickup, carbine, grenade, keyboard and pointer lock worked. The jump command failed running downhill. Under simultaneous software GPU workloads the drop stretched to 17.86 seconds. The original harness polled the countdown and comms at incorrect times, sampled movement before touch release and used an unsupported CDP method. The corrected safe area test passed separately. WebKit initially lacked host audio plugins. Both WebKit suites passed after installing GStreamer base, good and PulseAudio plugins. The Space Viper checks passed in both orientations and on desktop. Ideal-aim scenario tests completed all three missions.

**Changes for round 2**. Reworked Centurion helmets, collar, cape, hands and recoil. Changed attack formations, objective positions, relay geometry and fighter paths. Added shadow falloff, ruins, crystal and temple details. Moved the heat readout, enhanced pistol details and outlined distances. Added downhill ground snapping with a unit test, a real-time descent clock and reduced geometry for distant actors and slow renderers. See [round 1 evidence](verification/pass4-round-1/playtest/).

## Round 2

**Fresh critic • FAIL**. [Centurion, HUD and touch presentation](verification/pass4-round-2/06-contact-sheet.png) all passed. Kobol had a leg intersecting an obelisk and an apparent floating scanner. Air passes looked alike across planets. The transmission panel overlapped the beacon distance. Smaller issues included purple shadows, narrow gauntlets, repetitive glyphs, low tile contrast, thin-looking crystals, bright pistol hardware and warning placement.

**[Eyes • 9/10](verification/pass4-round-2/playtest/README.md)**. All 131 planetary checks passed. Sprint jumps registered on all three fronts. The automated mission pilot initially walked straight into a pillar on Kobol. With a strafe around the obstacle the pilot completed all three missions. The combined and desktop flight checks and WebKit rotation suite passed. Cold startup added time to a 3.73 s desktop and 3.63 s mobile animation clock under software rendering. The lower weapon grip remained partly covered in portrait.

**Changes for round 3**. The obelisk collision volume now accounts for the full stepped base. Scanners have deeper foundations and shadows follow slopes. Each planet has its own flight path, approach angle, enemy timing and opening formation. Changed the armor reflections, gauntlets, pistol lights, glyph arrangement, crystal facets, plaza finish, label clearance and portrait weapon framing. Added unit tests for beacon defence and grenade physics.

## Round 3 • Success gate reached

**[Fresh critic • PASS](verification/pass4-round-3/critic.md)**. Each category met the 9/10 threshold. Remaining issues in order were similar enemy stances and reflections, a repeated central encounter layout, simplified helmet details, plain outpost surfaces, reticle contrast in fire and sand, and some grip overlap on phones. See also [round 1](verification/pass4-round-1/critic.md) and [round 2](verification/pass4-round-2/critic.md) for the earlier ranked findings.

**[Eyes • 9/10](verification/pass4-round-3/playtest/README.md)**. All 55 desktop, 60 Chromium touch and 16 WebKit assault checks passed. The interruption test released both touches. Live checks exercised weapons, loot, damage, regeneration, radar, comms, real pointer lock and keyboard-only aim. The [mission sweep](verification/pass4-round-3/playtest/missions.json) used ideal aim to complete all three missions, break command shields and check loss paths. A scanner distance briefly falls behind comms when approaching on portrait Kobol. The trigger cluster covers some of the grip. [Build](verification/pass4-round-3/build.txt), [20 tests](verification/pass4-round-3/tests.txt) and browser error checks passed.

**Space Viper • PASS**. The 25 desktop and 44 combined regression checks passed, as did WebKit orientation and entry switching. The opening title intentionally adds two mode choices. The desktop nose, cockpit, touch flight in both orientations and mobile film frames each reproduced the Pass 3 PNG exactly in at least one run. Strict byte equality varied between runs. A [first concurrent comparison](verification/pass4-round-3/first-comparison/identical.json) showed a slight portrait control-area difference with a full-frame mean absolute error of 0.023/255. The scene itself matched. A [paired rerun](verification/pass4-round-3/flight-plates/paired.json) loaded the archived Pass 3 and new production builds in the same browser and both matched the saved portrait PNG byte for byte.

**Film comparison**. The first Film Mode image matched the saved Pass 3 PNG. The [second comparison](verification/pass4-round-3/second-comparison/identical.json) differed around the touch controls. After waiting for the button transition, the [full-frame check](verification/pass4-round-3/flight-plates/identical.json) differed from the saved Film Mode PNG only in the pressed button rectangle. The [paired film diagnostic](verification/pass4-round-3/flight-plates/paired-film.json) with the archived build under the same conditions did not pass strict byte equality. The [measured difference](verification/pass4-round-3/flight-plates/pixel-differences.json) was 25 of 1,339,344 pixels at one channel level at most, confined to the stick and trigger regions. These diagnostic assertions are separate from console, page and network errors. No changes were made to the flight simulation, models, cockpit, flight HUD, audio, touch logic or film renderer.

**Performance**. In [isolated SwiftShader runs](verification/pass4-round-3/playtest/timing.txt) the descent clock measured 3.67 s desktop and 3.70 s mobile. Including startup, deployment to landing took 6.82 s and 5.03 s respectively. Median combat frames took 270 ms desktop and 83 ms mobile on the software renderer. These runs were visibly slow. Physical MacBook and iPhone performance and audio intelligibility remain unverified.

## Final renders

- [01 · Chrome and gold Centurions](verification/pass4-round-3/01-centurion-closeup.png)
- [02 · Caprica](verification/pass4-round-3/02-caprica-fps.png)
- [03 · Kobol](verification/pass4-round-3/03-kobol-fps.png)
- [04 · Carillon](verification/pass4-round-3/04-carillon-fps.png)
- [05 · Mobile landscape](verification/pass4-round-3/05-mobile-fps-landscape.png)
- [06 · Reference comparison](verification/pass4-round-3/06-contact-sheet.png)
- [07 · Mobile portrait](verification/pass4-round-3/07-mobile-portrait.png)

Use the [run and verification guide](README.md) to reproduce a round. The [reference checklist](references/planetary/CHECKLIST.md) distinguishes original mission dialogue and equipment from the supplied prop and screen references.
