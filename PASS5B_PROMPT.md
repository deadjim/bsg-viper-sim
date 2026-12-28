Okay, listen carefully. Shon wants the 1978 Battlestar Galactica simulator in /workspace/bsg-viper-sim to become ONE continuous experience. He said: **"I want to be able to land on the Galactica and explore the Galactica. I want it to be a very high-resolution replica of Galactica available once, once you land the Viper and you can walk out and get out."** And earlier: **"I don't want it to be two separate games."**

This is **Pass 5B**. Done means: Shon can land his Viper on Galactica, step out, walk through six detailed 1978 interiors, launch again, fight in space or on a planet, and return to the ship, all without a page reload, on MacBook and iPhone. Independent critics and playtesters must sign off. **For this pass, lock in on Galactica landing and the six interiors.** Do not redesign the existing space or planetary gameplay.

LOCK IN. MAKE NO MISTAKES.

## 1. Reference pack — already locked before code
The reference pack is in **/workspace/bsg-viper-sim/references/pass5b/**: 34 real original-series stills, NOTES.md with sources, and **CHECKLIST.md** with architectural geometry, palette, lighting and hero props for all six rooms. Actually open the images and read the checklist before writing code. If you add references, verify they are from the 1978 series, never the 2004 reimagining, and record sources. Never ship reference photos in dist/.

Restate the goal, reference pack, swarm split and gates in 6 lines or less, then start building immediately. Do not wait for approval.

## 2. Landing on Galactica from space — manual and assisted
- While flying the Mk I Viper in space around Galactica, the player can target **Galactica Landing Bay** with the **P/TAB** nav selector, or fly into the starboard/port landing bay approach cone. Press **L** or tap mobile **LAND ON GALACTICA**, or fly manually into the bay approach lights.
- Play a smooth, cinematic **Landing Bay Approach & Touchdown** with zero page reload: classic 1978 glowing runway approach lights, heavy armored bay doors and trusses rushing past the canopy, and live **BAY TRACK** CRT guidance.
- Support both **manual stick touchdown** (real control over steering, speed and descent) and one-press **AUTO-LAND** assist. Both must feel great on MacBook and iPhone.
- On touchdown, landing gear locks, the canopy slides/pops open, and the player **disembarks on foot right onto the Landing Bay deck beside the parked Mk I Viper**.

## 3. High-resolution walkable 1978 Galactica — six interconnected interiors
Every room must match the **gritty, grounded 1978 Panavision live-action cinema look** of Pass 5A/5A.2. Use procedural PBR weathered steel, brushed metal, grated floors and ribbed bulkheads with diffuse, bump/normal and roughness maps; practical warm amber/cyan/tungsten lighting; subtle atmospheric haze; real shadows. **NO cartoony flat plastic primitives.** Shon previously rejected the cartoony look, so be strict.

All six rooms must be physically walkable and connected through corridors, hatches and turbolift doors, with clear Colonial deck signage and quick-walk/waypoint signage so players never get lost. Optional quick-walk assistance must not replace physical walking routes.

1. **Landing Bay:** Player's parked open-canopy Mk I Colonial Viper on the deck. Walk up and press **E** / tap **BOARD VIPER** to climb back in and launch. Include spare Vipers, fuel/ordnance deck carts, heavy overhead steel gantry trusses, and a glowing magnetic containment mouth looking out live at space and the Fleet.
2. **Viper Launch Bay:** Pre-launch tube prep area with numbered 1978 launch tube doors, hydraulic catapult rails/cradle, amber/red launch klaxon lamps, pilot flight lockers and helmets. Interactive **ENTER LAUNCH TUBE** prompt (**E** / mobile button) puts the player into the classic 1978 catapult tube launch into space.
3. **Corridors & Connecting Decks:** Classic 1978 ribbed gray metal wall panels, hexagonal/trapezoidal bulkhead doorways, recessed amber/blue light strips, floor deck grates, and legible Colonial signage pointing between all six spaces.
4. **Pilots' Ready Room (Briefing Room):** Tiered Colonial pilot seating, illuminated tactical star-chart projection screen displaying live sortie status for **Caprica, Kobol and Carillon**, and an interactive **MISSION BRIEFING CONSOLE** to review lore/objectives and lock the next planetary target before walking to the Viper. The locked target must actually become the selected navigation target in space.
5. **Main Bridge (CIC):** Legendary 1978 circular/curved recessed command pit, glowing amber and cyan central tactical scanner table, Adama's elevated command chair, radial radar/comms stations with animated retro CRT readouts, overhead bridge structural ribs, and a massive forward viewport looking out live at the Rag-Tag Fleet and space.
6. **Officer's Lounge:** Retro-1978 Colonial social lounge with warm tungsten/amber lighting, curved cushioned seating booths, illuminated bar/refreshment counter, Pyramid/triad game table, Colonial banners/wall art, and starfield observation windows.

## 4. Full-circle seamless gameplay and title entry
Complete continuous loop, zero page reloads:
**Galactica Interior (walk all 6 rooms) -> Board Viper in Landing Bay or Launch Bay -> Catapult Launch Tube into Space -> Dogfight Raiders / Land on Caprica, Kobol or Carillon -> Combat -> Liftoff to Space -> Fly into Galactica Landing Bay -> Touchdown & Disembark on Deck -> Explore Ship.**

Both boarding routes must work. Preserve mission status across the loop. No blank screens, no separate-game menu hops, no immediate re-triggering of landing after launch. Clear held inputs between states.

Offer both **LAUNCH SORTIE (TUBE)** and **START ON GALACTICA (EXPLORE SHIP)** clearly on desktop and mobile title screens (mobile.html and auto-detected mobile on /). Keep existing quick-drop options available.

## 5. MacBook and iPhone parity; preserve existing work
- **MacBook:** WASD walk, mouse look plus keyboard-only turning with Arrows/Q/E, Shift sprint, E interact/board/launch, V 1978 Film Mode, and a minimap or subtle deck-compass banner showing the current room. Resolve the E conflict contextually: E interacts when an interaction is available; otherwise E can turn right, and Arrow keys always turn. The entire game must remain playable with keyboard only.
- **iPhone:** mobile.html plus auto-detect on /. Clean landscape and portrait dual-thumb walking and look-drag, with context-aware **BOARD VIPER / LAUNCH TUBE / BRIEFING / LAND ON GALACTICA / AUTO-LAND** touch buttons. Hit targets >= 44 px, touch-action: none, safe-area insets. No overlapping or offscreen controls.
- **KEEP** Space Viper (Pass 2/3 cockpit, straight cowling, launch tube) and Pass 5A.2 planetary battlefronts and Centurion proportions unchanged. **CHANGE** only what is needed to connect them to Galactica, because Shon already approved those parts. Resolve any conflicts with existing P, TAB and L bindings contextually.
- Keep mobile performance reasonable: cache textures, instance repeated geometry, render only the active area where possible, use adaptive quality, and dispose resources across repeated transitions.

## 6. Role-based SWARM and Quality-Gated Gauntlet Loop
Spawn real Codex subagents with separate roles:
- **Researchers:** verify the locked reference pack and checklist.
- **Builders:** work in parallel with clear file ownership across Galactica bay landing, the six interiors, interactive consoles and mobile UI. Integrate carefully.
- **Fresh Unbiased Critics:** a **brand-new critic every round**, with zero builder history and no forked context. Critics never edit code. Give them only actual fixed-camera renders, side-by-side comparison sheets, reference material and the scoring rubric. They score every room and every gate, and rank mismatches from worst to smallest.
- **Independent Browser Playtesters (Eyes):** run the real build in Playwright and test the **ENTIRE continuous circle**: Explore Galactica all 6 rooms -> Board Viper / Launch Tube -> Space -> Approach & Land on Galactica Landing Bay -> Disembark beside Parked Viper -> Walk to Main Bridge. Test desktop **1280×800** and iPhone mobile **844×390 landscape + 390×844 portrait**, including auto-detect from /. Cover both boarding routes, both manual and assisted Galactica landings, and the briefing console across the test set. Also run Pass 5A.2 planetary (Space -> Planet -> Combat -> Liftoff -> Space) and Space Viper regression checks.
- Use real keyboard, mouse and touch input. Read-only telemetry is fine; do not replace tested transitions with debug teleports. Disclose any accelerated simulation or other test shortcuts. Verify no page navigation occurred. Check frame times, camera motion, collisions and HUD readability. Run WebKit mobile checks if available.

If subagents are unavailable, launch fresh separate Codex CLI processes for critics and playtesters. Never let the builder grade its own work.

### Fixed screenshots
Save final images in **/workspace/bsg-viper-sim/screenshots/pass5b/** and archive every round in verification/pass5b-round-N/. Keep cameras fixed across rounds and make side-by-side reference comparison sheets. Also capture individual views of every room for critics, including separate corridor and ready-room views.
- **01-galactica-bay-approach.png** — Viper cockpit approaching Galactica Landing Bay with runway lights & BAY TRACK CRT
- **02-landing-bay.png** — On foot in Landing Bay beside parked open-canopy Mk I Viper
- **03-main-bridge.png** — 1978 Main Bridge / CIC with recessed console pit, central glowing scanner table, Adama's chair, Fleet viewport
- **04-launch-bay.png** — Viper Launch Bay with tube doors, catapult cradle, status lights
- **05-corridors-ready-room.png** — 1978 ribbed hexagonal corridors & Pilots' Ready Room briefing console
- **06-officers-lounge.png** — 1978 Officer's Lounge with warm booths, bar, triad table, starfield window
- **07-mobile-galactica.png** — iPhone mobile view walking Galactica / Landing Bay controls

### Hard quality gates — ALL must pass
- Galactica Landing Bay Approach & Touchdown: >= 9/10
- High-Res 1978 Interior Fidelity (all 6 rooms, gritty PBR, zero cartoony primitives): >= 9/10
- Seamless Full-Circle Continuity (Ship -> Tube -> Space -> Bay -> Ship + Space -> Planet -> Space): >= 9/10
- Mobile Controls & Readability: >= 9/10
- Playfeel & Exploration: >= 9/10
- Space Viper & Pass 5A.2 Planetary Regression: PASS
- Unit tests: 100% passing; Browser console/page/network errors: 0
- Clean production build (npm run build).

A 9 for interiors means every room genuinely reads as a gritty live-action 1978 set. If any room looks cartoony, interior fidelity must score below 9.

Loop: **build -> fixed renders -> fresh critic + independent playtest -> fix worst issues -> repeat**. Log every round's scores, issues and fixes in **/workspace/bsg-viper-sim/PROGRESS_PASS5B.md** as you go, with start and end times and a summary scorecard table.

**Budget:** about **40–45 minutes** total, maximum **5 rounds**. Stop successfully only when every gate passes. Stop as a plateau if scores fail to improve for 2 consecutive rounds. Parallelize and get a complete playable loop to the first review within roughly 15–20 minutes. Don't spend the whole budget on setup. If the budget ends with failing gates, leave the best working build and report honest scores; never inflate them.

## 7. Handoff
Update README.md with the new controls and Pass 5B verification commands. Add a live verification script for Pass 5B if practical, based on existing live verification scripts. Leave the working tree ready for review, commit and deployment. **Do not commit, push or deploy.** Don't delete unrelated files. Stop any servers you started. Finish with the round-by-round scorecard, exact verification results, screenshot paths and honest remaining limitations.
