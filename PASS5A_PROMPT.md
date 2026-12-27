Okay, listen carefully. Shon played Pass 4 of the 1978 Battlestar Galactica simulator in /workspace/bsg-viper-sim and said: **"It's good, but the graphics on the planetary stuff are too cartoony. Make it do another pass that fixes that."** He also said: **"I don't want it to be two separate games. I want to be able to land on the planet and then go into combat and then have that sequence and then take off and all that stuff."**

This is **Pass 5A**. Done means: all three planets and the Centurions look like gritty 1978 live-action cinema, and space flight, planetary landing, ground combat and takeoff are ONE continuous game on MacBook and iPhone, signed off by independent critics and playtesters.

The bigger vision is a continuous 1978 Galactica experience. Pass 5B will add landing on Galactica and walkable interiors. **For this pass, lock in on Pass 5A. Leave the Galactica interiors for later.** Leave room in the state machine for Pass 5B, but don't build it now.

LOCK IN. MAKE NO MISTAKES.

## 1. Lock the reference pack before writing code
Inspect /workspace/bsg-viper-sim/references/, references/planetary/ (including its NOTES.md and CHECKLIST.md), and the new references/pass5a/. Actually open the images. Write references/pass5a/CHECKLIST.md with must-match silhouette, proportions, materials, colors and lighting for each planet and both Centurions. If you fetch more real 1978 live-action stills, verify them visually and record sources; don't use 2004 reimagined imagery. If references can't be fetched, report it rather than guessing. Never ship reference photos in the game build.

Restate the goal, reference pack, swarm split and gates in 6 lines or less, then start building. Do not wait for approval.

## 2. Kill the cartoony look on all planetary graphics and Centurions
Overhaul **Caprica, Kobol and Carillon** from bright, saturated, flat-shaded primitives into **gritty 1978 Panavision live-action cinema**.
- Generate rich procedural PBR textures (diffuse + bump/normal + roughness maps) for weathered limestone, cracked concrete, volcanic basalt, scorched rubble, rusted metal and sand/dirt. Zero flat plastic-looking solid-color primitives. Use irregular, eroded, beveled geometry with varied scale; a texture on an obvious low-poly box is not enough.
- Use ACESFilmic tone mapping, physically grounded directional sunlight + cast shadows + rim lighting, atmospheric depth fog/haze, and drifting ash/dust/smoke/ember particles.
- **Caprica:** Smoky bombed Colonial plaza, soot-stained weathered limestone and concrete rubble, warm burning wreckage and orange firelight cutting through cold ash haze.
- **Kobol:** Sun-baked, wind-scoured ochre/tan sandstone desert temple ruins, cracked carved glyph obelisks, harsh desert shadows, blowing dust. No bright cartoon yellow.
- **Carillon:** Dark volcanic basalt canyon and industrial mining outpost under a bruised twilight sky with subtle, realistic crystalline mineral sheen. NOT neon cyan/magenta cartoon crystals.
- Apply the same material treatment to first-person weapons, objectives and props so nothing nearby looks like a toy.

**1978 Chrome Centurion and Gold Command Centurion:**
- Add procedural PMREM environment reflection maps so chrome and gold armor genuinely reflect the surrounding sky, ground and firelight, with realistic specular highlights and subtle battle-scuff roughness.
- Fix the plain black toy-like legs from Pass 4: build **fully articulated armored greaves, knee guards, thigh plates and heavy metallic boots** matching 1978 Centurion costumes. Preserve the original costume's black glossy undersuit where the references show it, while giving the legs detailed, shaped, articulated armor and metallic shin guards and toe caps. Not the 2004 spindly Centurion.
- Keep animations: walk, aim, recoil, death collapse, sweeping red eye, warble and voice lines.

Keep mobile performance reasonable: cache generated textures, use instancing, LODs and adaptive quality. Dispose of resources across repeated transitions so repeated sorties don't leak WebGL contexts or memory.

## 3. Unify Space Viper + Planetary Battle into ONE seamless game
**KEEP** all Pass 2/3 Space Viper fidelity: Galactica launch tube catapult, straight non-wavy cowling, 1978 cockpit instruments, Cylon Raiders, MacBook keyboard-only and mouse/gamepad controls, iPhone mobile controls, Film Mode. Keep Pass 4 planetary objectives, weapons, loot, Warbook and radio comms. Resolve control conflicts (for example, existing P toggles pointer lock in mouse flight and L launches) by making bindings context-sensitive and preserving the existing controls through an alternative binding.

**Unified sortie loop, zero page reloads:**
1. **Space sector with live planets.** Launch from Galactica's tube into space. Galactica, the Rag-Tag Fleet, Cylon Raiders and all three massive 3D planets (**Caprica, Kobol, Carillon**) exist in the same space sector, with crisp HUD orbital markers, distances and a planet nav selector (**P/TAB** on desktop, nav button on mobile). Make planets visually distinct and atmospheric. Travel to a planet should take a reasonable, enjoyable amount of time; provide a cruise/approach assist if needed.
2. **Atmospheric entry and planetary landing.** Flying into a planet's orbital approach zone (or pressing **L** / mobile **LAND ON [PLANET]** when in range) triggers a seamless **Atmospheric Re-entry** sequence: cockpit plasma heat glow, camera shake, cloud deck punch-through, planet terrain rushing up beneath you. Transition directly into low-altitude flight over the **actual battlefield** and touchdown at the **Landing Zone (LZ)**. Support **BOTH manual LZ touchdown AND a 1-press AUTO-LAND assist**, so it feels great on MacBook and iPhone. Manual landing must give the player real control over steering, speed and descent, with clear LZ guidance.
3. **Disembark beside parked Viper and ground combat.** On touchdown, landing gear locks, canopy opens, and you seamlessly step out on foot **right next to your full-detail parked Mk I Colonial Viper** on the surface. Fight the 1978 Centurion assault and complete the planet's objective while Vipers and Raiders dogfight overhead.
4. **Re-board, turbo liftoff and return to space.** Walk back up to your parked Viper at the LZ (anytime, with a clear extraction prompt after victory). Press **E** / tap **BOARD VIPER** to climb back into the cockpit, hit **TURBO LIFTOFF** (**SPACE/SHIFT** or mobile **LIFTOFF**), roar skyward through the cloud deck, and emerge seamlessly back in the space sector with mission completion tracked. Prevent returning to space from immediately re-triggering entry. The player must be able to select another planet and repeat the loop. Early extraction should not mark an unfinished mission complete.

No page reloads, no separate-game menu hops, no blank screens. Mask scene swaps with clouds or continuous camera motion. Clear held inputs between states so one keypress doesn't trigger two actions.

Make the unified **LAUNCH SORTIE (GALACTICA)** the primary entry button on both desktop and mobile title screens. Keep a discreet quick-drop selector for jumping to a planet; quick drops should also allow boarding and liftoff into space.

Ensure full parity on **MacBook** (mouse look + WASD + keyboard-only fallback) and **iPhone** (mobile.html + auto-detect on /, landscape and portrait touch controls for space, landing/auto-land, FPS combat, boarding and liftoff). The entire game must be playable with only a MacBook keyboard.

## 4. Role-based SWARM and Quality-Gated Gauntlet Loop
Spawn real Codex subagents with separate roles:
- **Researchers:** lock references and the checklist.
- **Builders:** implement in parallel with clear ownership (for example environment materials, Centurions, unified flight/landing loop and mobile UI). Integrate carefully.
- **Fresh Unbiased Critics:** a **brand-new critic every round**, with zero builder history (no forked context). Critics never edit code. Give them only the actual fixed-camera renders, side-by-side comparison sheets, reference material and the scoring rubric. They score each trait and rank every mismatch from worst to smallest.
- **Browser Playtesters (Eyes):** independent agents run real Playwright verification of the **ENTIRE unified loop**: Launch Tube -> Space -> Approach Planet -> Atmospheric Entry -> LZ Touchdown -> Disembark beside Parked Viper -> Ground Combat -> Re-board Viper -> Turbo Liftoff -> Back in Space. Test desktop **1280×800** and iPhone mobile **844×390 landscape + 390×844 portrait**, including auto-detect from /. Use real keyboard, mouse and touch input. Test both manual landing and auto-land, and cover all three planets. Read-only telemetry is fine; don't replace the tested transitions with debug teleports. If any test uses accelerated simulation or ideal aim for combat, disclose exactly which parts. Verify no page navigation occurred during the loop. Check frame times, camera motion, enemy readability and HUD readability.

Shon rejected the Pass 4 look even though its critics gave it high scores. **Be much stricter about cartoonishness.** A 9 means the image genuinely reads as a gritty live-action 1978 set. If any planet still looks cartoony, the planet score must be below 9.

### Fixed screenshots
Save final images in **/workspace/bsg-viper-sim/screenshots/pass5a/** and archive each round under verification/pass5a-round-N/. Use the same fixed cameras every round and make side-by-side reference comparison sheets.
- 01-centurion-photoreal.png — closeup of Chrome & Gold Centurions showing metallic reflections + armored legs/boots
- 02-caprica-gritty.png — Caprica gritty combat with parked Mk I Viper visible at LZ
- 03-kobol-gritty.png — Kobol sun-baked weathered sandstone ruins
- 04-carillon-gritty.png — Carillon dark volcanic basalt canyon
- 05-space-planets.png — Space Viper cockpit view showing Galactica/Fleet + orbital planet targets
- 06-reentry-landing.png — Atmospheric re-entry / low-altitude LZ landing approach
- 07-mobile-unified.png — iPhone mobile view showing unified controls

### Hard gates — ALL must pass
- Photoreal 1978 Planets (non-cartoony grit, PBR textures, lighting, atmosphere): >= 9/10
- Centurion Realism & Armored Legs: >= 9/10
- Seamless Space → Entry → Land → Combat → Liftoff Loop: >= 9/10
- Mobile Unified Controls & Readability: >= 9/10
- Playfeel & Immersion: >= 9/10
- Space Viper Regression (Pass 2/3 nose cone, cockpit, launch): PASS
- Unit tests: 100% passing; Browser console/page/network errors: 0
- Clean production build (npm run build).

Loop: **build -> fixed renders -> fresh critic + independent playtest -> fix worst issues -> repeat**. Builders never grade their own work. Log every round's critic scores, issues and fixes in **/workspace/bsg-viper-sim/PROGRESS_PASS5A.md** as you go, with start and end times.

**Budget:** about **35–45 minutes** total, maximum **5 rounds**. Stop successfully only when every gate passes. Stop as a plateau if scores fail to improve for 2 consecutive rounds. Parallelize the initial build and get a complete playable loop to the first review within roughly 15–20 minutes. Don't spend the whole budget on setup. If the budget ends with failing gates, report that honestly; never inflate scores.

## 5. Handoff
Update README.md with the new controls and Pass 5A verification commands. Leave the working tree ready for me to review, commit and deploy. **Do not commit, push or deploy.** Don't delete unrelated files. Stop any servers you started. Finish with the round-by-round scorecard, exact verification results, screenshot paths and honest remaining limitations.
