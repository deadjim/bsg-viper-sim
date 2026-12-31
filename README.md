# Viper Mk I

A self-contained launch and combat simulator built with strict TypeScript, Three.js and Web Audio. All geometry, surface maps, sky and sound effects are generated locally. Fonts ship with the build.

## Run

Use Node.js 22.12 or newer and a WebGL2 browser.

```sh
npm ci
npm run build
npm run preview
```

Open the local address printed by Vite. For development use `npm run dev`.

## Pass 6 · 1978 Colonial Viper Mk I

The Landing Bay hero and three spares, parked planetary fighter, flybys and chase view use the same `makeViper` exterior. Look up from below the tip to see the rolled lip and the channel running back along the belly. The faceted canopy, three fluted engines, inboard guns, clipped wings and roller skids follow the [1978 reference pack](references/pass6/CHECKLIST.md). The windscreen starts about 43% back from the nose. Parked ships have deployed gear. Flight adds illuminated exhausts and plumes. The pilot's cockpit and cowling remain separate.

See the [audit and review log](PROGRESS_PASS6.md), [intake close-up](screenshots/pass6/01-viper-nose-intake.png), [comparison sheet](screenshots/pass6/04-viper-vs-ref.png), [Landing Bay](screenshots/pass6/05-landing-bay-viper.png) and [Caprica](screenshots/pass6/06-caprica-lz-viper.png). Reference photography is for verification only. Serve `dist/` alone.

### Reproduce Pass 6

Use Chrome with WebGL2, Python 3 with Pillow and DejaVu Sans, and Playwright WebKit with the host audio plugins. Set `CHROME_PATH` if Chrome is outside `/usr/bin/google-chrome`. Use a new round number from 1 to 5 to avoid replacing evidence. The locked references must be available locally to create the comparison sheet.

```sh
round=5
npm run build
npm test
npm run pass5b:paths
npm run pass6:plates -- "$round"
npm run pass6:eyes -- "$round" desktop landscape portrait webkit
PASS6_WING=1 npm run pass6:eyes -- "$round" desktop
```

The scripts start and close private local servers. The plates combine a neutral studio using the real model factory with fixed production views. The separate input runs use read-only telemetry and the public controls. They cover all six rooms, boarding, launch, combat, planetary auto-landing, early extraction, return and recovery. The optional wing run walks into the landing-zone wing edge. These captures go to `verification/pass6-round-N/`. The reviewed set is in `screenshots/pass6/`.

For an additional deterministic comparison, build the pre-pass revision (`3df1531`) in a separate directory and run `node scripts/pass6-regressions.mjs "$round" /path/to/pre-pass-checkout`. This compares 16 production views including the tube, cockpit, carrier approach, five unaffected rooms and high/low Centurion poses on all three worlds. The existing `npm run pass5a2:missions -- 6` checks all three objectives with ideal aim and writes to `verification/pass5a2-round-6/model/`.

## Pass 5B · Aboard Galactica

Choose **Start on Galactica (Explore Ship)** or press **X** at the desktop title. **Launch Sortie (Tube)** still goes straight to the catapult. **Quick drop · Warbook** opens the planetary scenarios. Touch devices automatically open the mobile entry on the first visit to the root URL. The whole sortie runs on the same page after that.

You start on Deck 07 beside the open Viper. Turn around for the sliding transit hatch. The passage leads to the bridge at the far end. Facing the bridge, the training consoles are on the left and the launch tubes are on the right at the first junction. The lounge is farther along on the left. Follow the transit arrow to leave a room.

| On deck | MacBook | iPhone |
| --- | --- | --- |
| Walk or sprint | WASD, hold Shift to sprint | Left stick, push to the rim to sprint |
| Look | Drag the view, arrows, Q/E to turn | Drag the right side of the view |
| Board, enter launch tube or open briefing | E at a prompt. Right arrow always turns | Tap the gold action |
| Deck plan | Tab, H or Esc | Deck Plan |
| Guided walk | 1–6, in deck plan order | Choose a destination in Deck Plan |
| Review and lock a mission | 1–3 or left/right, then Enter. Esc backs out | Select the planet and tap Lock |
| Film Mode | V or G | 1978 |

Guided walks use the physical hatches and stop when you take over movement. On the ready-room aisle, approach the briefing console to see the orders, history and clearance status for Caprica, Kobol and Carillon. The locked destination is selected in space after either launch. Completed planetary objectives are kept for this session.

In flight, cycle **P / Tab** or **NAV** to Galactica Landing Bay. Press **L** or **Land on Galactica** for assisted recovery. Press **L** again or tap **Manual** for the stick. Flying into the illuminated approach lane behind either pod starts a manual approach. The **BAY TRACK** display shows alignment, range and altitude. Steer with A/D, descend with S or climb with W, and use F to brake or R to add power. On touch, steer and descend with the flight stick and slide THR to brake. Center within 3 m, slow to 55 m/s or less and descend at the pad. Press **L** or tap **Auto-land** to hand back control. After gear lock, the canopy opens and you step down the service stairs beside the parked Viper.

### Reproduce Pass 5B

Use Node, Chromium, Playwright WebKit and Python 3 with Pillow. Set `CHROME_PATH` if Chrome is outside `/usr/bin/google-chrome`. Choose a round number 1–5. Reusing a number overwrites the corresponding evidence. Run the tests individually for more representative frame times.

```sh
npm run build
npm test
npm run pass5b:plates -- 1
npm run pass5b:paths
npm run pass5b:eyes -- 1 desktop landscape portrait
npm run pass5b:planets -- 1 desktop landscape portrait
npm run pass5b:webkit-deck -- 1 --planet
npm run pass5b:webkit -- 1
```

The Chromium ship and planet scripts accept individual cases such as `desktop`, `landscape` or `portrait`. The WebKit deck script uses the landscape touch layout. With `--planet` it includes Kobol combat and extraction in the same sortie.

The paths script checks all 30 directed routes against the modeled prop footprints at 1 cm intervals. The plate script uses fixed camera poses and the production shaders. It writes individual screenshots to `screenshots/pass5b/` and archives them alongside the reference comparisons in `verification/pass5b-round-N/`. Live tests use browser input with read-only `?telemetry` on `window.viper` and `window.assault`. No reference photos are included in the production build. See [the Pass 5B log](PROGRESS_PASS5B.md) for results, test conditions and limitations.

## Fly

Choose a control scheme and launch with Space, L or the Launch button. Center the green gunsight on a Raider's lead diamond. Amber brackets mark the tracked contact. If it is behind the ship, turn toward the amber arrow. Short bursts of turbo help open up space after a head-on pass. Shields recover after four seconds without a hit. Destroy the entire wave to restore hull, shield and turbo before a larger formation arrives in the same sector. Losing the Viper resets the wave counter.

| Action | Keyboard | Mouse + keyboard | Standard gamepad |
| --- | --- | --- | --- |
| Pitch and yaw | W/S up/down, A/D left/right | Move from center | Left stick |
| Roll | Q/E | Q/E | Right stick X |
| Throttle | R/F up/down | R/F | RB/LB |
| Fire | Space | Left button | RT |
| Turbo | Shift | Right button | LT |
| Launch or relaunch | Space or L | Launch button | A |
| Change view | C | C | B |
| Film Mode | G or V | G or V | Y |
| Mute | M | M | X |
| Pause, change controls | H | H | Start |

The pointer starts unlocked. In mouse flight use K to toggle pointer lock or Escape to release. If a controller is asleep, press a face button to connect. Browsers may require a click or keystroke to enable sound.

## Verify

`npm test` exercises flight, collisions, waves and input with simulated devices. After a production build, `npm run verify` serves dist on localhost, starts headless Chromium with SwiftShader, drives the keyboard and saves two screenshots in verification/. It looks for Linux Chrome or Chromium, an executable at CHROME_PATH, or the browser installed with `npx playwright install chromium`. The query string ?telemetry exposes read-only flight snapshots on window.viper.

The capital ships use approximate hull collisions. The flight model uses assisted aiming and banking. The title's primary **Launch Sortie (Tube)** action starts one continuous flight and ground session. The cockpit, Galactica decks, atmospheric approach and ground scenes share the same WebGL canvas.

## Reproduce an inspection round

Run the three commands below with the same round number (1–8). Existing images for that round are overwritten. Both browser scripts use the production output. The contact sheet loads the reference images locally in a separate page. The simulator itself has no network dependency.

```sh
npm run build && npm test
npm run plates -- 1
node scripts/eyes.mjs 1
```

The six fixed views, image pairings and run logs are in `verification/round-1/`. Timing samples and keyboard combat frames are in its `playtest/` directory. See [PROGRESS.md](PROGRESS.md) for independent scores, review conditions and limitations.

## Touch flight

Touch phones open `mobile.html` automatically from the site root. The two pages share the flight model, sound, scene and cockpit. Open **Controls → Switch to touch controls** on desktop, or **Desktop version** on the phone's launch or help screen. The desktop override is `index.html?desktop`. Serve all of `dist/` together, keeping both HTML files beside `assets/`. The relative URLs work under a GitHub Pages project path.

Fly in landscape for the widest view. Portrait keeps a dedicated instrument area below the cockpit. Drag the left stick a short distance for fine aiming or to the rim for a banked turn. Release to center. Hold **FIRE** to fire in pairs. Slide the firing thumb onto **TURBO** to accelerate while shooting, or press **TURBO** independently. Its arc shows charge. Slide **THR** vertically to set throttle. **L** and **R** roll the Viper. Open **?** to pause.

## Reproduce Pass 3

After `npm run build` and `npm test`, use a round number from 1 through 6. Running the commands again with the same number replaces the corresponding captures.

```sh
npm run pass3:plates -- 1
node scripts/pass3-eyes.mjs 1
```

The fixed views, browser report and live playtest traces are in `verification/pass3-round-1/`. For an additional WebKit check, install Playwright WebKit and its system dependencies and run `node scripts/pass3-webkit.mjs`. See [the Pass 3 scorecard](PROGRESS_PASS3.md) for the review results.

## Pass 5A · From Galactica to the LZ and back

1. Select **Launch Sortie (Tube)**. On a keyboard, Space or L releases the clamps. After tube exit, the nearest three worlds have orbital bearings and distances to the atmosphere.
2. Press P or Tab to cycle Caprica, Kobol, Carillon and Galactica Landing Bay. On touch, tap **NAV**. With a planet selected, press L or **Cruise to** to turn and accelerate toward it. Tap again to cancel cruise. You can also fly directly to any planet. Inside 620 m, L or **Land on** commits to entry. Flying within 235 m begins entry automatically.
3. During entry or approach, press L or tap **Auto-land** once to finish the descent. For manual touchdown, center the LZ and slow below 9 m/s near the pad. The landing thrusters brake a slow approach inside 5 m. Settle within 2.1 m of center and under 3 m/s on both axes, then descend to zero. Reverse thrust can recover an overshoot.
4. When the gear locks and canopy opens, walk out beside your Viper. The cyan marker and direction arrow lead back to the aircraft. You can leave early or complete the objective first.
5. Within boarding range, press E or tap **Board Viper**. After the canopy closes, press Space or Shift, or tap **Turbo Liftoff**. The ship returns to orbit facing away from the planet. Select another destination or resume space combat. Only completed objectives earn a mark in the current session.

| Manual approach | Keyboard | Touch |
| --- | --- | --- |
| Steer laterally | A/D or left/right arrows | Stick left/right |
| Climb / descend | W/S or up/down arrows | Stick up/down |
| Accelerate / brake and reverse | R/F | Hold FWD / REV |
| Automatic landing | L | Auto-land |

**Quick drop · Warbook** on the title screen opens mission orders and the Colonial Warbook. **At LZ** starts beside the ship. **Atmospheric entry** starts the cockpit descent. Both support the same extraction and orbital flight. From the ground pause screen, **Warbook** displays mission lore and **Title** abandons the current encounter.

### On foot

| Battlefront | Orders |
| --- | --- |
| Caprica | Defend the double-chevron evac beacon against three waves. Return to the beacon to restore integrity. Destroy the gold command unit and escort the last shuttle out. |
| Kobol | Shoot the three red scanners around the tomb and clear the patrol and command garrison. |
| Carillon | Advance eight metres past the perimeter, destroy the three relays and clear the heavy guard before the three-minute timer expires. |

Move with WASD. Hold Shift to sprint and press Space to jump. Click the scene to capture the mouse, or aim with the arrow keys and turn with Q/E away from the Viper. The right arrow always turns, including inside boarding range. Hold left click or F to fire. G throws a timed charge. Select the laser pistol, pulse carbine and recovered Cylon rifle with 1, 2 and 3. V toggles film, M toggles mute and H or Escape pauses.

On touch screens, drag the left stick to its rim to sprint. Swipe the scene to aim or slide your firing thumb while holding **Fire**. The other buttons jump, cycle weapons and throw charges. Rotate the phone at any time.

The tracker shows hostile contacts in red, objectives as gold diamonds and recoverable equipment in mint. Walk over drops to replenish armor, shield and concussion charges and unlock the rifle. Switch weapons to let a hot barrel cool. Stay out of fire for 3.6 seconds to start shield recovery.

## Reproduce Pass 5A.2 verification

Use Node, Chrome or Chromium, Python 3 with Pillow, and DejaVu Sans Bold. Set `CHROME_PATH` for a custom browser. Choose a round from 1 through 4. Reusing a number replaces that round’s evidence. The fixed views also update `screenshots/pass5a2/`.

```sh
round=1
out="verification/pass5a2-round-$round"
npm run build
npm test
npm run pass5a2:plates -- "$round"
npm run pass5a2:missions -- "$round"
VERIFY_DIR="$out/regression" npm run verify
npm run pass5a2:eyes -- "$round" desktop landscape portrait
npm run pass5a2:eyes -- "$round" mission
```

The live production runs cover manual Caprica landing at 1280×800, assisted Kobol landing at 844×390 via `/`, and manual Carillon landing at 390×844 via `mobile.html`. They use trusted browser inputs and capture timing in the round’s `eyes/` folder. The supplemental `mission` run uses enemy telemetry for mouse aiming during a full Caprica quick drop. The optional `npm run pass5a2:webkit -- "$round"` requires Playwright WebKit. The separate missions script uses ideal targeting to check objective completion, defeat, regeneration, landing clearance and routes in the source model.

The plate runner archives the full and adaptive views, combat poses, landmark projections and browser errors under `$out`. The comparison sheet aligns crown and tread at 880 pixels using uniform scaling. Amber rules show the local Propstore photograph’s measurements and cyan ticks show the posed models. Width brackets mark the outer shoulder shells. Reference photos stay outside the playable build. See [measurements and reviews](PROGRESS_PASS5A2.md).

## Reproduce Pass 5A verification

Run from the repository root with Node, Chrome or Chromium, Python 3 with Pillow, and DejaVu Sans Bold. Set `CHROME_PATH` when Chrome is outside the standard Linux path. The optional cross-engine check requires Playwright WebKit and its system dependencies. Choose a round number 1–5. Reusing a number replaces evidence for that round. The plate command also updates `screenshots/pass5a/`.

```sh
npm run build
npm test
npm run pass5a:plates -- 1
npm run pass5a:eyes -- 1 desktop landscape portrait
npm run pass5a:eyes -- 1 freeflight
npm run pass5a:eyes -- 1 repeat
npm run pass5a:eyes -- 1 mission
npm run pass5a:webkit -- 1
npm run pass5a:missions -- 1
```

The plate and live input scripts serve the production build locally, then stop their servers. The separate missions command runs source model checks in Chromium with 60 Hz simulation steps, no real-time waits and ideal targeting. It checks each objective, defeat and shield recovery and records results in the round’s model folder. Check `verification/pass5a-round-1/` for fixed views, side-by-side reference sheets and rendering errors. The `eyes/` subfolder holds Playwright frames, input events, navigation checks and timing traces. Main loops use real input with read-only telemetry. The freeflight case steers with keyboard inputs using heading feedback and enters the atmosphere without cruise assist. The extra mission case uses enemy positions to aim the mouse after its opening kill. Repeat checks track renderer counts after consecutive visits and inspect sampled compositor frames for blanks. Emulated touch viewports and software-rendered frame intervals cannot certify performance on physical Apple hardware.

Use `?telemetry` to inspect `window.viper` for the active sortie phase, orbital selection, cruise, completion and renderer counts. `window.assault` reports the landing controls, surface camera, pilot and battle while on a planet. Fixed cameras are reserved for plate capture. The reference pack is used by the offline sheet generator and stays outside the production build.

See the [Pass 5A log](PROGRESS_PASS5A.md), [reference checklist](references/pass5a/CHECKLIST.md) and [archived Pass 4 results](PROGRESS_PASS4.md).
