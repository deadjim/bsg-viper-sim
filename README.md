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

## Fly

Choose a control scheme and launch with Space, L or the Launch button. Center the green gunsight on a Raider's lead diamond. Amber brackets mark the tracked contact. If it is behind the ship, turn toward the amber arrow. Short bursts of turbo help open up space after a head-on pass. Shields recover after four seconds without a hit. Destroy the entire wave and launch again for a larger formation. Losing the Viper resets the wave counter.

| Action | Keyboard | Mouse + keyboard | Standard gamepad |
| --- | --- | --- | --- |
| Pitch and yaw | W/S up/down, A/D left/right | Move from center | Left stick |
| Roll | Q/E | Q/E | Right stick X |
| Throttle | R/F up/down | R/F | RB/LB |
| Fire | Space | Left button | RT |
| Turbo | Shift | Right button | LT |
| Launch or relaunch | Space or L | Launch button | A |
| Change view | C | C | B |
| Film Mode | G | G | Y |
| Mute | M | M | X |
| Pause, change controls | H | H | Start |

The pointer starts unlocked. In mouse flight use P to toggle pointer lock or Escape to release. If a controller is asleep, press a face button to connect. Browsers may require a click or keystroke to enable sound.

## Verify

`npm test` exercises flight, collisions, waves and input with simulated devices. After a production build, `npm run verify` serves dist on localhost, starts headless Chromium with SwiftShader, drives the keyboard and saves two screenshots in verification/. It looks for Linux Chrome or Chromium, an executable at CHROME_PATH, or the browser installed with `npx playwright install chromium`. The query string ?telemetry exposes read-only flight snapshots on window.viper.

The capital ships use approximate hull collisions. The flight model uses assisted aiming and banking. Space flight is a standalone sortie. Planetary landing is available from the separate assault picker.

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

## Planetary Assault

Choose **Planetary Assault** on either title screen. Select a planet, open **Colonial Warbook** for its story, then pick **Deploy** or **Orbital Drop-In**. Space or a tap skips the descent. On the pause screen, **Battlefronts** returns to the picker and **Title** returns to launch control. The space and ground entries load separate simulations.

| Battlefront | Orders |
| --- | --- |
| Caprica | Defend the cyan beacon against three waves. Return to the beacon to restore integrity. Destroy the gold command unit and escort the last shuttle out. |
| Kobol | Shoot the three red scanners around the tomb and clear the patrol and command garrison. |
| Carillon | Advance eight metres past the perimeter, destroy the three relays and clear the heavy guard before the three-minute timer expires. |

Move with WASD. Hold Shift to sprint and press Space to jump. Click the scene to capture the mouse, or aim with the arrow keys and turn with Q/E. Hold left click or F to fire. G throws a timed charge. Select the laser pistol, pulse carbine and recovered Cylon rifle with 1, 2 and 3. V toggles film, M toggles mute and H or Escape pauses.

On touch screens, drag the left stick to its rim to sprint. Swipe the scene to aim or slide your firing thumb while holding **Fire**. The other buttons jump, cycle weapons and throw charges. Rotate the phone at any time.

The tracker shows hostile contacts in red, objectives as gold diamonds and recoverable equipment in mint. Walk over drops to replenish armor, shield and concussion charges and unlock the rifle. Switch weapons to let a hot barrel cool. Stay out of fire for 3.6 seconds to start shield recovery.

### Pass 4 verification

Use a round number from 1 through 6. Reusing a number replaces that round's evidence. The plates run against the production build and require Chromium, Python 3, Pillow and DejaVu Sans Bold. The live tests use Chrome and Playwright WebKit with working Web Audio. The mission sweep runs the combat model on each generated map with an ideal-aim test pilot.

```sh
npm run build && npm test
npm run pass4:plates -- 1
node scripts/pass4-missions.mjs 1
node scripts/pass4-eyes.mjs 1
node scripts/pass4-timing.mjs 1
node scripts/pass3-eyes.mjs 1 verification/pass4-round-1/playtest/space
node scripts/pass3-webkit.mjs
```

See [Pass 4 results](PROGRESS_PASS4.md) and the [visual checklist](references/planetary/CHECKLIST.md). Add `?telemetry` before selecting Planetary Assault for read-only snapshots on `window.assault`.


For a separate strict PNG diagnostic, run `node scripts/pass4-compare.mjs 1`. This compares the saved Pass 3 flight PNGs byte for byte. The command fails on any difference, including antialiasing variation and the pressed-state color of the Film button. To render a paired comparison from a saved Pass 3 production build, run `node scripts/pass4-paired.mjs 1 /path/to/extracted/pass3 portrait` or use `film` as the final argument. See the round 3 scorecard for observed differences. These optional diagnostics are separate from the live browser checks.
