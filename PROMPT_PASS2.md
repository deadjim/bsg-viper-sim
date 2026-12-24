Okay, listen carefully. Pass 1 compiled and ran, but the user looked at it and immediately said: "Cockpit doesn't look like a viper." They are right. Pass 1 built a generic modern sci-fi fighter cockpit (thick black A-pillars with yellow stripes, car-style round dials, a giant circular green WWII radar dish, cyan bar graphs, and no visible Viper nose out the canopy), enemy Raiders that read like grey saucers at distance, and a Galactica that is barely visible when you exit the launch tube.

We are running a **QUALITY-GATED HILL-CLIMB / GAUNTLET LOOP** to overhaul visual authenticity, 1978 Battlestar Galactica show accuracy, and flight/combat feel until fresh, unbiased critic agents sign off. Done does NOT mean "npm run build passed with 0 console errors." Done means a brand-new critic agent comparing our rendered screenshots side-by-side against real 1978 Battlestar Galactica (Original Series / TOS) reference images scores EVERY category >= 9/10 and a Playtester agent confirms the game feels awesome on a MacBook keyboard.

LOCK IN. Take the time needed. Never swap in an easier goal or call a generic approximation "done." MAKE NO MISTAKES.

## 1. Keep vs. Change (Protect What Works)
- **KEEP:** The clean TypeScript + Vite + Three.js (`base: './'`) architecture, the launch-tube-to-space flow, all 3 control modes (MacBook Keyboard-Only `W/S/A/D/Q/E/R/F/Shift/Space/C/G/M/H`, Mouse+Keys, Gamepad), the toggleable 1978 Film Mode (`G`), and the procedural Web Audio foundation.
- **OVERHAUL:**
  1. **1978 Colonial Viper Mk I Cockpit (TOP PRIORITY):**
     - You MUST see the iconic long, tapered white-and-red-striped **Viper Mk I nose cone** and twin forward cowling ridges extending out through the front canopy—that silhouette is unmistakable.
     - Replace the thick black mech A-pillars with the sleek **1978 domed bubble canopy** with thin angled light-grey/off-white Colonial framing and padded dark-charcoal/slate-grey 1970s aviation coaming.
     - Rebuild the instrument console to match the real **1978 Universal Studios TOS Viper cockpit**:
       - Recessed **rectangular blue-tinted Tektronix-style CRT scanner/targeting display** (vector wireframe Cylon target + scanner grid) — REMOVE the generic giant round green radar dish.
       - **Collins-style Flight Director / Artificial Horizon + HSI** with glowing red/amber 7-segment heading digits.
       - Iconic **port-side flashing red/amber LED scanner bar strip** (the famous Cylon/life-form scanner) and spectrum-bar LED cluster.
       - 1970s matte charcoal/slate aviation panel with beveled instrument recesses, brushed aluminum toggle switches, and glowing rectangular amber/red/white push-button annunciators (NO car tachometers, NO bright cyan modern sci-fi bars).
       - Visible **3-button Colonial Viper flight stick** (`FIRE`, `TURBO`, `IM`) at the bottom center that animates subtly with your pitch/roll/yaw inputs, plus left-hand throttle lever.
  2. **1978 Viper Mk I Exterior (Chase Cam `C`):**
     - Unmistakable long pointed white nose, bold red Colonial racing stripes down the nose and wings, three clustered rear turbo-thruster pods (two lower, one upper center) with glowing blue-white exhaust & Turbo Boost flare, dorsal tail fin, and domed canopy.
  3. **1978 Chrome Crescent Cylon Raiders:**
     - Must read immediately as classic 1978 flying-wing / crescent-shaped **reflective chrome/silver Cylon Raiders** with wide swept curved wings, twin forward laser nacelles, dark central canopy slot with a bright **pulsing sweeping red Cylon scanner eye**, and glowing rear vents — NOT flat grey saucers.
  4. **1978 Battlestar Galactica Framing & Launch Sequence:**
     - Classic weathered ribbed grey Battlestar with the iconic alligator-head prow and massive twin side flight pods.
     - Right as the Viper bursts out of the launch tube, frame *Galactica*'s colossal hull and flight pod dramatically alongside/behind you (and make sure the launch-tube catapult sequence is snappy and punchy, ~4–6 seconds, not sluggish).
  5. **Flight & Combat Feel (MacBook Keyboard-Only First):**
     - Crisp banking jet-fighter turns, responsive pitch/roll/yaw without sluggish drift, readable targeting bracket & lead indicator, satisfying twin red/orange Viper laser bolts, punchy multi-stage 80s explosions, and smooth frame pacing.

## 2. Phase 1 — Reference Pack First (MANDATORY BEFORE EDITING 3D CODE)
Check `references/` (some reference images may already be pre-seeded there). Use Researcher subagents to verify and complete a clean reference pack of real **1978 Original Series (TOS)** images in `references/` covering:
- `viper-cockpit`
- `viper-exterior`
- `cylon-raider`
- `galactica`
Write `references/CHECKLIST.md` detailing exact must-match traits (silhouette, proportions, canopy frame, console instruments, colors, materials, lighting) for each of the 4 assets.

## 3. Phase 2 — Role-Based SWARM & Quality-Gated Hill-Climb / Gauntlet Loop
First, restate the goal, reference pack plan, role-based swarm split, and critic/playtest bar in 6 lines or less.
Then run the **Hill-Climb / Gauntlet Loop** using **separate subagent roles** (NEVER let a builder grade its own work!):
- **Builder subagents:** Implement the 3D geometry, PBR/canvas textures, lighting, launch framing, and flight/combat polish in parallel.
- **Render harness (fixed cameras every round):** After every build, run a Playwright script that renders the EXACT same fixed camera views into `verification/round-N/`:
  1. `01-cockpit-tube.png` (cockpit forward inside launch tube, title hidden or shown cleanly)
  2. `02-cockpit-space.png` (cockpit forward in open space with Viper nose, CRT scanner, Raiders, and Galactica visible)
  3. `03-viper-chase.png` (external chase cam showing Viper Mk I exterior + 3 rear thrusters + red stripes)
  4. `04-raider-closeup.png` (close 3/4 view of a 1978 chrome crescent Cylon Raider with red scanner eye)
  5. `05-galactica-launch.png` (dramatic shot of Galactica's twin flight pods & hull right after exiting the tube)
  6. `06-film-mode.png` (cockpit in space with 1978 Film Mode toggled ON)
  Also generate side-by-side comparison contact sheets (`verification/round-N/contact-sheet.png`) pairing each `references/` image next to our rendered asset!
- **Fresh Unbiased Critic subagent (BRAND NEW SUBAGENT EVERY SINGLE ROUND):**
  - Give the fresh critic ONLY `references/`, `references/CHECKLIST.md`, and `verification/round-N/` images (including the contact sheets).
  - Do NOT pass builder history, code explanations, or excuses. The critic NEVER edits code.
  - The critic inspects every render side-by-side against the real 1978 references, scores each of the 4 visual categories from **1 to 10**, lists every specific visual mismatch ranked from worst to smallest, and issues a harsh **PASS** (only if ALL 4 categories >= 9/10 and unmistakably 1978 BSG) or **FAIL** with concrete geometry/material/lighting fix orders.
- **Playtester ("Eyes") subagent:**
  - Launches the built app in headless Chromium at MacBook viewport (`1440x900`), plays the full loop using keyboard-only controls (`Space` launch, `W/S/A/D/Q/E/R/F/Shift/Space/C/G/M/H`), captures sequential combat frames & frame-time stats, and grades responsiveness, launch pacing, HUD/target readability, camera feel, and combat fun (1–10 + concrete issues).
- **Progress Scorecard (`PROGRESS.md`):**
  - Append each round's exact scores (Cockpit, Viper Exterior, Cylon Raider, Galactica, Playfeel), top mismatches found, and fixes applied into `PROGRESS.md`.

## 4. Stop Rules (Quality-Gated with Plateau Guard)
Keep looping `build -> fixed-camera renders + contact sheets -> fresh unbiased critic -> playtester -> targeted fixes` until:
- **SUCCESS:** Fresh critic scores **>= 9/10** on ALL 4 visual categories AND Playtester signs off (**>= 9/10**) AND `npm run build` + unit tests + 0 console/page/request errors all pass;
- **OR PLATEAU GUARD:** Total critic score fails to improve for **2 consecutive rounds** (or a hard ceiling of **8 rounds** is reached).

Do NOT stop after round 1 just because the build compiles. Report the final `PROGRESS.md` scorecard, exact paths to the final round's renders and contact sheet, and any remaining mismatches honestly. MAKE NO MISTAKES.
