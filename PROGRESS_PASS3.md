# Pass 3 inspection log

## What made the nose ripple

In the [Pass 2 frame](verification/round-4/02-cockpit-space.png), the paint crosses several diagonal triangles between stations of different widths. The previous cowling interpolated a normalized texture coordinate across each triangle. Along the taper that coordinate should be the ratio of distance from center to local half-width. Interpolating the ratio directly made the stripe change slope at each diagonal. Uneven station spacing and offsets also bent the rail profiles. The stripe shared a texture with the hull, ruling out overlapping decals. The film shader samples the scene at the original coordinates.

The [new cowling](src/cowling.ts) uses one span per shoulder face, with proportional recess depth. It interpolates transverse distance and local half-width separately and divides them per fragment. The stripe and both outer edges use screen-space derivatives for antialiasing. The cached cockpit uses this same mesh. No flight physics or exterior models are involved in the repair.

## Evaluation

Each visual reviewer starts with the supplied exterior references, the Pass 2 cockpit frame and that round's fixed views only. The independent tester drives a live production build with Playwright and records the input events and read-only flight telemetry. The total sums the three visual scores and touch score out of 40. Desktop, build, unit tests and browser errors are separate gates.

The desktop frame is 1440×900. Its 3× inset is an unfiltered crop of the same pixels. Each round's browser.json reports the fitted slope and root-mean-square deviation of each stripe edge over rows 503–587. The phone frames use 852×393 and 393×852 CSS pixels at 2×. The Playwright checks use software rendering. They cannot measure an iPhone's hardware frame rate, heat, or physical comfort.

| Round | Nose | Desktop visual | Mobile layout | Touch | Total | Desktop test | Build / tests | Browser errors | Verdict |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| [1](verification/pass3-round-1/) | 9 | 10 | 7 | 8 | 34 | PASS | PASS / 12 of 12 | 4 aborted desktop requests on phone | FAIL |
| [2](verification/pass3-round-2/) | 9 | 10 | 9 | 9 | 37 | FAIL | PASS / 12 of 12 | 0 | FAIL |
| [3](verification/pass3-round-3/) | 9.5 | 10 | 9 | 9 | 37.5 | PASS | PASS / 12 of 12 | 0 | **PASS** |

## Round 1

- The critic saw a continuous taper, clean rails and a preserved desktop. In order of severity, portrait canopy sections were missing and a metal strip crossed the scanner, the right thumb covered landscape hull status, the lock bracket crowded the sight, and status text lost contrast over lit surfaces. Pixel steps remained visible at 3×.
- Both orientations supported concurrent steering, firing, a kill, turbo and recharge, the two-thumb glide gesture, throttle, roll and quick controls. The portrait chase transition clipped a wing. The [browser trace](verification/pass3-round-1/playtest/errors.json) showed four cancelled desktop downloads on automatic navigation. No console or page errors occurred. WebKit stayed on desktop because its emulated touch count was zero despite a coarse pointer and iPhone user agent.
- For round 2 the cockpit cache isolates the grip in clear glass in portrait, chase framing pulls back, and a shaded status panel exposes shield and hull. The sight has more clearance. Entry selection now happens before importing desktop assets and recognizes a coarse primary pointer or phone user agent independently. The measurement script now scans inward to avoid treating panel seams inside the stripe as its outer edge.

## Round 2

- The new critic passed all three visual categories. Portrait glass, CRT and landscape readouts were clear. The thumb cluster still covered the outer instruments, FIRE was close to THR, the desktop link sat close to the CRT, and the 3× inset showed faint pixel steps.
- Both orientations passed the [touch checks](verification/pass3-round-2/playtest/checks.json). The keyboard checks passed too. The live desktop reviewer found a regression in [combat frame 10](verification/pass3-round-2/playtest/desktop/combat-10.png). At reduced resolution the raised nose covered part of the kill confirmation. The desktop gate failed even though the stills and input assertions passed.
- The [WebKit run](verification/pass3-round-2/webkit.txt) passed at three sizes, including rotation and round-trip switching under the Pages path. The host initially lacked GStreamer audio plugins. Installing them enabled the existing PulseAudio output and the unmodified production build passed the rerun.
- For round 3 the cockpit kill label moves above the desktop sight. FIRE and THR have more space between them on the target iPhones. The boost button displays a numerical percentage during drain and recovery. The landscape launch menu sits higher.

## Round 3 • All gates passed

- The independent critic saw straight edges and continuous nose seams. The [stripe measurement](verification/pass3-round-3/browser.json) fell from 1.29 px left and 1.16 px right in Pass 2 to 0.093 px and 0.094 px. The [desktop comparison](verification/pass3-round-3/desktop-comparison.txt) confines the fixed-frame change to the nose region. Across ten live combat frames, all 9,764 sampled pixels inside the cached nose stayed identical, including both stripe edges.
- The [live desktop suite](verification/pass3-round-3/playtest/desktop/checks.json) passed all 25 checks. Launch took [4.224 seconds](verification/pass3-round-3/playtest/desktop/timing.json). The reviewer confirmed the kill message stayed visible over the explosion in frames [09](verification/pass3-round-3/playtest/desktop/combat-09.png) and [10](verification/pass3-round-3/playtest/desktop/combat-10.png). Keyboard was exercised live. Mouse and gamepad were covered by simulated inputs in the unit tests.
- The [touch suite](verification/pass3-round-3/playtest/checks.json) recorded 107 landscape and 125 portrait frames with concurrent touches. Both orientations destroyed a Raider, held steering and fire through a turbo tap, combined firing and boost with two thumbs, and passed throttle, roll, camera, film, audio, help, relaunch, scroll and zoom checks. The [mobile](verification/pass3-round-3/playtest/errors.json) and [desktop](verification/pass3-round-3/playtest/desktop/errors.json) error logs are empty.
- The [production build](verification/pass3-round-3/build.txt) and [12 unit tests](verification/pass3-round-3/tests.txt) passed. [WebKit](verification/pass3-round-3/webkit.txt) loaded at the project subpath, launched, rotated through 844×390, 390×844 and 932×430, and switched between both entries. A separate [safe area check](verification/pass3-round-3/safe-areas.txt) used Chromium inset overrides of 59 px on both landscape sides and 21 px below, or 59 px above and 34 px below in portrait. All measured controls stayed inside those boundaries at five viewport sizes.
- The critic's remaining observations, in descending order, were partial coverage of outboard switches and the right panel by the thumb controls, small instrument legends in landscape, the broad portrait toolbar and narrower peripheral view, and fine stepping at 3×. Separate shield, hull, throttle and boost indicators preserve the flight information. No physical iPhone was tested.

## Final renders

- [01 · Desktop cockpit with 3× nose detail](verification/pass3-round-3/01-nose-closeup.png)
- [02 · Desktop space](verification/pass3-round-3/02-desktop-space.png)
- [03 · Mobile launch in landscape](verification/pass3-round-3/03-mobile-title-landscape.png)
- [04 · Mobile combat in landscape](verification/pass3-round-3/04-mobile-flight-landscape.png)
- [05 · Mobile combat in portrait](verification/pass3-round-3/05-mobile-portrait.png)
- [06 · Mobile film mode](verification/pass3-round-3/06-mobile-film-mode.png)
- [07 · Mobile launch in portrait](verification/pass3-round-3/07-mobile-title-portrait.png)
