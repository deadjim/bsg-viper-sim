Okay, listen carefully. Pass 3 nailed the 1978 Colonial Viper space simulator on both desktop and mobile (straight nose cone, 10/10 desktop cockpit, 9/10 mobile touch controls). Now the user wants to expand this into something epic:

**"Expand it so there is planetary battle like Halo but with the BSG Centurions and full lore — with all three selectable battlefronts: Caprica, Kobol, and Carillon."**

We are running a **QUALITY-GATED HILL-CLIMB / GAUNTLET LOOP** to build a genuinely awesome, Halo-inspired 1978 Battlestar Galactica **Planetary Assault** first-person shooter expansion integrated right into `/workspace/bsg-viper-sim`, playable on BOTH **MacBook desktop** and **iPhone mobile**, while keeping the Pass 3 Space Viper simulator 100% intact with zero regressions.

LOCK IN. Make this feel like a real, atmospheric, snappy 1978 BSG x Halo planetary combat game—not a flat empty plane with grey boxes. MAKE NO MISTAKES.

## 1. Keep vs. Build (Zero Regressions on Pass 3)
- **KEEP (ZERO REGRESSIONS):** The entire Pass 3 Space Viper Mk I simulator on both desktop (`index.html`) and mobile (`mobile.html`), including the straight nose cone, 1978 cockpit, chrome crescent Cylon Raiders, Galactica, MacBook keyboard controls, iPhone touch controls, and 1978 Film Mode toggle.
- **ADD — Seamless Mode Selection & Orbital Drop-In:**
  - On BOTH Desktop (`index.html`) and Mobile (`mobile.html`) title screens, add clean mode selection:
    1. **SPACE VIPER LAUNCH** (existing Pass 3 space sim, unchanged!)
    2. **PLANETARY ASSAULT** with selectable battlefront picker: **CAPRICA** / **KOBOL** / **CARILLON**, plus a quick toggleable **COLONIAL WARBOOK (Lore Briefing)** panel!
  - Also add an **ORBITAL DROP-IN** option (from Space Viper HUD or Planetary Launch) that plays a punchy 3–4 second atmospheric Viper descent / landing-gear touchdown sequence before boots hit the ground (skippable with Space/Tap for instant replay!).

## 2. Three Distinct 1978 BSG Battlefronts (Full Lore)
Build 3 genuinely distinct 3D planetary arenas with varied elevation, tactical cover, lighting, skyboxes, overhead Viper vs. Cylon Raider dogfights/strafing runs, and lore-accurate mission objectives:
1. **CAPRICA — Fall of the Twelve Colonies (Yahren 7348):**
   - *Setting:* Ruined gleaming Colonial city plaza & smoking skyline under crimson/amber Cylon bombardment dusk; fractured white-and-gold Colonial arches, overturned landram/shuttle wrecks, burning embers, Cylon Raiders bombing overhead while Vipers intercept.
   - *Objective:* Hold the Evac Beacon against 3 escalating Centurion assault waves and defeat the **Gold Command Centurion** leading the final push so the Colonial shuttle can lift off to *Galactica*.
   - *Lore comms:* Commander Adama, Captain Apollo, and Lieutenant Starbuck referencing the Battle of Cimtar, the Twelve Colonies, and evacuating Caprican survivors to the Rag-Tag Fleet.
2. **KOBOL — Lost Planet of the Gods:**
   - *Setting:* Sun-baked ancient sandstone temple ruins, towering weathered Colonial obelisks, sunken courtyards, golden desert dust haze, and the monumental entrance to the Tomb of the Ninth Lord of Kobol.
   - *Objective:* Clear Cylon Centurion ambush patrols, disable 3 Cylon scanner pylons, and defeat the Command Centurion garrison securing the ruins.
   - *Lore comms:* Adama & Apollo referencing the Thirteenth Tribe, the Book of the Word, and the ancient Lords of Kobol.
3. **CARILLON — The Tylium Trap:**
   - *Setting:* Alien twilight canyon with glowing amber/cyan tylium crystal formations, rugged rocky mesas, Colonial mining gantries, and a fortified Cylon garrison outpost under purple/indigo alien skies.
   - *Objective:* Breach the Cylon garrison perimeter, destroy the Cylon fuel-jamming relays, and wipe out the Gold Command Centurion's heavy guard squad before the tylium mines ignite.
   - *Lore comms:* Colonel Tigh & Starbuck referencing the Ovion mines, critical tylium fuel reserves for *Galactica*, and Baltar's Cylon ambush.

## 3. Classic 1978 Cylon Centurions & Halo-Style FPS Combat
- **1978 Chrome Cylon Centurions (TOP VISUAL PRIORITY):**
  - Build detailed, articulated procedural 3D **1978 Original Series (TOS) Cylon Centurions** matching `references/planetary/`: polished reflective chrome/silver armor, iconic swept helmet crest, dark horizontal visor slot with a bright **sweeping red Cylon scanner eye**, ribbed torso/pelvis plates, armored pauldrons, bayoneted Cylon blaster rifle, and animated walk/aim/recoil/death collapse.
  - **Gold Command Centurions:** Polished gold/bronze armor, tougher Halo-style shimmering energy shield, heavier plasma fire, squad leader callouts.
  - **Tactical Halo-Inspired AI:** Centurions advance in squads, strafe/flank between cover, telegraph shots with crimson muzzle charges, react to hits/shield breaks, and drop lootable **Cylon Blaster Rifles** and shield/charge cells on defeat.
- **Halo-Style Colonial Warrior Gameplay & HUD:**
  - **Regenerating Colonial Energy Shield** (Halo-style shield bar at top center with delay-then-recharge chime + low-shield warning alarm + screen-edge shield shimmer on hit) + segmented **Armor/Health** pips underneath.
  - **Motion-Tracker Radar** (lower-left Halo-style Colonial scanner showing nearby Centurion blips, objective markers, and facing cone).
  - **3 Distinct First-Person 3D Weapons** (detailed 3D viewmodels with bob, sway, muzzle flash, recoil, and heat/ammo readout):
    1. **1978 Colonial Laser Pistol** (precision sidearm, crisp rapid bolts, matches 1978 TOS reference silhouette).
    2. **Colonial Heavy Pulse Carbine** (full-auto medium-range Colonial rifle).
    3. **Cylon Blaster Rifle** (lootable from fallen Centurions or weapon racks—heavy bayoneted Cylon rifle firing high-impact crimson bolts).
  - **Colonial Concussion Charges (Grenades):** Thrown with physics arc, blinking warning light, timed beep, and fiery 80s multi-stage explosion + splash knockback.
  - **Procedural Web Audio (1978 BSG + Halo Feel):** Iconic **Cylon red-eye electronic warble**, procedural formant/vocoder **"By your command"** Cylon voice barks, classic 70s/80s Colonial laser pistol pews, heavy Cylon rifle blasts, Halo-style shield break/recharge chimes, footsteps, explosion shockwaves, and overhead Viper/Raider flyby roars.
- **Desktop & Mobile FPS Controls:**
  - **MacBook Desktop:** `WASD` move, Mouse Look (pointer-lock on canvas click) **PLUS full MacBook keyboard-only turn fallback** (`ArrowLeft/Right/Up/Down` or `Q/E` turn so Shon can test smoothly on a MacBook without needing a mouse!), `Shift` sprint, `Space` jump, `Left-Click` or `F` fire, `G` throw concussion charge, `1/2/3` switch weapon, `V` 1978 Film Mode toggle, `M` mute, `H` controls, `Esc` pause/return to title.
  - **iPhone Mobile (`mobile.html` + auto-detect):** Dedicated dual-thumb FPS controls (`touch-action: none`, safe-area insets, full `pointerId` multi-touch): left-thumb movement stick, right-side swipe/drag look area, big tactile `FIRE` button, `GRENADE` button, `WEAPON` cycle button, `JUMP` button, top-bar objective/shield/mode toggles. Clean landscape primary + playable portrait layout.

## 4. Phase 1 — Reference Pack Check (`references/planetary/`)
Inspect `references/planetary/` (pre-seeded images are already there; expand if any category is missing) and write `references/planetary/CHECKLIST.md` with must-match traits for:
- 1978 Chrome Cylon Centurion & Gold Command Centurion
- 1978 Colonial Laser Pistol & Heavy Carbine
- Caprica, Kobol, and Carillon visual themes & 1978 lore accuracy

## 5. Phase 2 — Role-Based SWARM & Quality-Gated Hill-Climb / Gauntlet Loop
First, restate the architecture, reference pack plan, role-based swarm split, and critic/playtest gates in 6 lines or less.
Then run the **Hill-Climb / Gauntlet Loop** using **separate subagent roles** (spawn real Codex subagents for Builders, Fresh Unbiased Critics, and Playtesters—NEVER let a builder grade its own work!):
- **Fixed-Camera Render Harness (`verification/pass4-round-N/`):**
  After every build, render:
  1. `01-centurion-closeup.png` — Close 3/4 studio-lit shot of Chrome Cylon Centurion + Gold Command Centurion (paired in contact sheet with `references/planetary/`).
  2. `02-caprica-fps.png` — Desktop (`1440×900`) FPS combat on **Caprica** showing Colonial Laser Pistol viewmodel, Centurions in combat, ruined plaza, overhead Raiders/Vipers, shield bar, motion tracker, and lore comms.
  3. `03-kobol-fps.png` — Desktop FPS combat on **Kobol** (ancient sandstone temple ruins, obelisks, Centurions).
  4. `04-carillon-fps.png` — Desktop FPS combat on **Carillon** (twilight tylium canyon, glowing crystals, Cylon outpost).
  5. `05-mobile-fps-landscape.png` — iPhone landscape (`852×393`, 2×, `hasTouch: true`) Planetary Assault FPS combat with dual-thumb controls.
  6. `06-contact-sheet.png` — Side-by-side reference vs. simulator comparison sheet.
- **Fresh Unbiased Critic subagent (BRAND NEW SUBAGENT EVERY ROUND, zero builder history, never edits code):**
  Scores **1–10** on:
  1. **1978 Cylon Centurion Fidelity** (matches 1978 TOS chrome/gold Centurion reference, sweeping red eye, silhouette)
  2. **3-Planet Environments & Lore Immersion** (Caprica, Kobol, Carillon all distinct, atmospheric, rich with cover & overhead Viper/Raider spectacle)
  3. **FPS Viewmodel, HUD & Halo Readability** (Colonial blaster looks authentic, Halo shield/motion tracker clean & readable, combat exciting)
  4. **Mobile FPS Layout & Ergonomics** (clean iPhone dual-thumb layout, clear center sightline)
  Lists every mismatch ranked worst-to-smallest and issues **PASS** (only if all 4 >= 9/10) or **FAIL**.
- **Desktop + Mobile Playtester ("Eyes") subagent:**
  - Tests ALL 3 planetary battlefronts (Caprica, Kobol, Carillon), Orbital Drop-In, movement, keyboard-only aiming + mouse aiming, firing all 3 weapons, throwing concussion charges, damaging/killing Centurions, shield regen, motion tracker updates, lore comms, and mobile multi-touch FPS controls (`hasTouch: true`).
  - Runs the full **Space Viper regression suite** (desktop + mobile) to prove Pass 3 was NOT broken!
  - Runs `npm run build`, unit tests, and verifies **0 console, page, or network errors**.
  - Grades **Planetary FPS Playfeel (1–10)** and **Space Viper Regression (PASS/FAIL)**.
- **Scorecard (`PROGRESS_PASS4.md`):** Append each round's scores, top issues, and fixes.

## 6. Stop Rules (Quality-Gated with Plateau Guard)
Keep looping `build -> renders + contact sheet -> fresh unbiased critic -> desktop+mobile playtester -> targeted fixes` until:
- **SUCCESS:** Fresh critic scores **>= 9/10** on ALL 4 visual categories AND Planetary FPS Playfeel **>= 9/10** AND Space Viper Regression + build + unit tests + 0 console/page/request errors all pass;
- **OR PLATEAU GUARD:** Total score fails to improve for **2 consecutive rounds** (or hard ceiling of **6 rounds**).

Do NOT stop after round 1 just because it compiles. Report the per-round `PROGRESS_PASS4.md` scorecard, exact paths to the final Pass 4 renders, and any remaining limitations honestly. MAKE NO MISTAKES.
