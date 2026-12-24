Okay, listen carefully. We are building a high-fidelity, browser-based 1978 Battlestar Galactica Colonial Viper Mk I flight simulator that runs smoothly in a modern web browser (including on a MacBook). Done looks like a runnable, zero-error production web build where you launch out of Galactica's catapult tube into space, fly a show-accurate Viper with full keyboard-only, mouse+keyboard, or gamepad controls, fight waves of classic 1978 chrome Cylon Raiders, and toggle a 1978 Film Mode at will—empirically verified in a real browser.

LOCK IN. Make this 10x better than a generic Three.js space shooter. It should feel theatrical, crisp, and tactile.

## 1. Big Vision vs. Locked-In Slice (Pass 1)
Big vision: A full 1978 Battlestar Galactica combat flight simulator with Galactica launch/landing, multiple missions, capital-ship defense, and cinematic dogfighting.
For this pass, LOCK IN on the core playable vertical slice:
- Galactica launch-tube catapult sequence -> open-space combat around Galactica -> waves of 1978 Cylon Raiders -> instant relaunch from the launch tube.
Leave landing back inside Galactica's flight pod, multi-mission campaigns, multiplayer, and external 3D asset downloads alone for Pass 2. Everything must be procedurally modeled and textured in code so there are zero broken external assets.

## 2. Experience Walkthrough (Exact Order)
First, the player lands on a sleek 1978-inspired title overlay showing the live 3D Viper cockpit idling inside Galactica's ribbed launch tube, with control mode selector (Keyboard-Only / Mouse+Keyboard / Gamepad) and a Launch button.
Then, on launch (or pressing Space/L), hydraulic clamps retract, red bay warning strobes pulse, turbine audio spools up, and the catapult blasts the Viper down the lit launch tube with camera shake, FOV kick, and motion streaks—bursting straight into deep space with the massive weathered hull and twin flight pods of the classic 1978 Battlestar Galactica behind you.
Then, the player flies in show-accurate 1978 jet-fighter space handling: responsive banking turns, pitch/roll/yaw, smooth forward throttle, and an iconic blue-flame Turbo Boost with recharge meter and FOV surge.
Then, squadrons of reflective chrome crescent 1978 Cylon Raiders (with pulsing red scanner eyes and red laser bolts) peel in from a distant Cylon Basestar to engage you and harass Galactica. The player tracks them on an amber/green 3D cockpit radar scope, lines up the lead-target reticle, fires twin Viper laser cannons with retro synth audio, and blows Raiders into multi-stage fiery 80s explosions with debris and bloom.
Finally, the player can toggle 3D Cockpit / External Chase Camera (`C`), toggle 1978 Film Mode (`G`), pause/check controls (`H`), and trigger an instant relaunch from the launch tube on death or wave clear.

## 3. Visual & Control Constraints
- **Default visual bar:** Crisp, high-resolution modern PBR 3D (Three.js + WebGL2 + UnrealBloomPass). Detailed procedural 3D Mk I Viper cockpit (canopy struts, illuminated analog/CRT gauges, throttle/boost/hull/shield readouts, working radar scope) and white-with-red-stripe Mk I Viper exterior, weathered gray Battlestar Galactica with twin flight pods, chrome Cylon Raiders with red eye sweep, distant Cylon Basestar, and rich starfield + subtle nebula lighting.
- **1978 Film Mode toggle (`G`):** Keep crisp modern 3D as the default. Add a live toggle (`G` + HUD button) for subtle animated film grain, warm CRT glow, and subtle anamorphic flare on engines and explosions—because the user explicitly requires film grain to be optional and toggleable.
- **Flight & Controls (all 3 required):**
  - **Keyboard-Only (MacBook-first):** `W/S` pitch, `A/D` yaw/turn, `Q/E` roll, `R/F` throttle up/down, `Shift` Turbo Boost, `Space` twin lasers, `C` camera, `G` 1978 Film Mode, `H` controls overlay.
  - **Mouse + Keyboard:** Virtual flight stick (pointer-lock optional/toggleable so MacBook trackpads never trap the user) + `Q/E` roll, `R/F` throttle, left-click fire, right-click boost.
  - **Gamepad:** Standard Web Gamepad API with deadzones.
- **Procedural Web Audio:** Unlock cleanly on first user gesture. Synthesize catapult roar, throttle-scaled turbine hum, classic 70s/80s Viper twin-laser pews, Cylon laser/engine hum, shield hits, and punchy explosions, plus a mute toggle (`M`).

## 4. Execution Rules (SWARM)
First, restate the goal, locked-in slice, file architecture, and verification checks in 6 lines or less so alignment is locked before writing code.
Then SWARM the build—defined strictly as:
- Split only independent modules across at most 4 parallel workers (e.g., 1: Three.js scene + procedural 1978 models/cockpit/post-processing; 2: flight physics + 3-mode input + launch-tube state machine; 3: Cylon AI + combat/projectiles/explosions + HUD/radar; 4: procedural Web Audio synth + UI overlays).
- Keep clean TypeScript + Vite + Three.js architecture with strict typing.
- Run one combined integration and verification pass at the end.

## 5. Empirical Proof & Stop Rules
Do NOT claim "it works." Prove it:
1. Run `npm run build` (TypeScript + Vite production build) and show zero errors.
2. Boot the built app and verify in a headless browser (Playwright/Chromium) that:
   - The page renders the WebGL canvas with zero console errors and zero uncaught page errors.
   - Triggering launch transitions from launch tube -> space flight.
   - Keyboard-only inputs (`W/S/A/D/Q/E/Space/Shift`) update ship orientation/throttle/weapons cleanly.
   - Pressing `G` toggles 1978 Film Mode on and off without errors.
   - Save 2 verification screenshots (launch tube / cockpit in space with Raiders) so we can inspect visual quality directly.
Stop as soon as all checks pass cleanly, or after at most 2 fix passes if a blocker remains—report exact command outputs and screenshot paths. MAKE NO MISTAKES.
