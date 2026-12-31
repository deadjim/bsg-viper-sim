Okay, listen carefully. Shon played the 1978 Battlestar Galactica simulator in /workspace/bsg-viper-sim and said: **"It's good but kick off a review of the viper model design. Nose looks off.. I think it should be open like an intake of sorts but check it and all other aspects and refine."**

This is **Pass 6: 1978 Colonial Viper Mk I Model Audit & Refinement**. Done means: every exterior Viper in the simulator (Landing Bay hero Viper, spare Landing Bay Vipers, planetary LZ parked Viper, flying/chase Vipers in space and over planets) is one shared, screen-accurate 1978 Mk I with the **open underside nose intake** and correct proportions, materials and details, while every existing gameplay loop still works exactly as before. Independent fresh critics and playtesters must sign off.

**For this pass, lock in on the Viper exterior model.** Do not redesign planets, Centurions, Galactica interiors, flight handling, HUD or controls. Keep Pass 3's crisp, non-wavy cockpit interior cowling untouched.

LOCK IN. MAKE NO MISTAKES.

## 1. Reference pack — already locked before code
The pack is in **/workspace/bsg-viper-sim/references/pass6/**. Read **CHECKLIST.md** first and actually OPEN the images. The key discovery: the original filming miniature underside photo (**propgallery-miniature-vipermincro22-6.jpg** and **ref-crop-underside-nose-intake.png**) shows the forward fuselage belly is **open** — a long recessed intake-like trough running back from a rounded open mouth at the nose tip, with a raised rim and a dark interior cavity. In side profile the nose is a sharp chisel with a steep diagonal chin cut. The current in-game nose (baseline-pass5b-landing-bay-viper.png) is a blunt, rounded, closed bulb. Shon is right.
If you add references, verify they are the 1978 original series (never the 2004 reimagining) and record sources. Never ship reference images in dist/.

Restate the goal, reference pack, swarm split and gates in 6 lines or less, then start immediately. Do not wait for approval.

## 2. Audit every Viper mesh
- Inspect every file that builds or renders a Viper exterior: src/models.ts (makeViper), src/deck/bays.ts (Landing Bay hero + spare Vipers, stairs, boarding), src/ground/parking.ts (planetary LZ parked Viper), src/ground/spectacle.ts (Vipers flying over planets), src/space.ts (chase Viper), plus any collision, prompt or stair alignment code that depends on Viper geometry.
- Write the audit findings (every flaw, nose + all other aspects) into PROGRESS_PASS6.md BEFORE or alongside the first fix.
- **Unify and upgrade** the shared Mk I exterior so all exterior Vipers use the high-fidelity screen-accurate geometry and PBR weathered hull materials. Sensible LOD is allowed for distant flying Vipers, but their silhouette must still read correctly (including the chisel nose).

## 3. What must change (and what must stay)
- **Nose:** replace the blunt closed bulb with the filmed miniature's sharp chisel nose and the **open recessed underside intake**: rounded open mouth at the tip, raised lip/rim with real thickness, dark recessed interior, trough running aft along the belly, steep diagonal chine visible from the side. It must read as open from front-below, below and front 3/4-below. No nose probe, no round jet intake pasted on the front face.
- **Proportions:** match nose-to-canopy length (~42% of overall length), slender tapering forward fuselage, faceted cross-section, nose-to-canopy step, raked faceted canopy frame, open canopy hinge.
- **Engines:** three cylindrical nacelles (one dorsal centre, two lower outboard) with ribbed exhaust shrouds, recessed exhaust interiors, service collars/plumbing, glowing interiors in flight.
- **Wings, cannons, fin:** swept anhedral wings with beveled leading edges and clipped tips; twin inboard wing-root laser cannons with authentic barrel/fairing; tall swept trapezoidal dorsal fin with correct angle and thickness.
- **Gear and finish:** tricycle landing gear struts/pads sitting on the deck; weathered off-white/light-grey studio miniature hull with panel lines, subtle soot behind engines and vents, crisp non-cartoon Colonial red stripes.
- **Keep:** all gameplay, controls, camera, HUD, Galactica rooms, planets, Centurions, the cockpit interior and cowling, boarding stairs, open canopy animation, parked Viper collision, and the [E] BOARD VIPER / mobile BOARD VIPER prompts. Stairs, canopy, collision and prompts must stay cleanly aligned with the refined geometry: zero clipping, zero broken quick-walk routes.

## 4. Role-based SWARM and Quality-Gated Gauntlet Loop
Spawn real Codex subagents with separate roles:
- **Researchers:** verify the reference pack, measure ratios on the reference images, and record them.
- **Builders:** implement the shared Viper in parallel where useful (nose/forward fuselage; engines/rear; wings/cannons/fin/gear/materials; integration/alignment), with clear file ownership, then integrate.
- **Fresh Unbiased Critics:** a **brand-new critic every round**, zero builder history, no forked context. Critics never edit code. Give them only the actual fixed-camera renders, side-by-side comparison sheets, the reference images and the rubric. They score each gate out of 10 and rank every mismatch from worst to smallest.
- **Independent Browser Playtesters (Eyes):** run the real build in Playwright with real keyboard/mouse/touch: desktop 1280×800, iPhone landscape 844×390 and portrait 390×844 (including auto-detect from /), plus WebKit if available. Walk the Landing Bay around the Viper and stairs, board, launch, fly, land on a planet, step out beside the LZ Viper, re-board, return and land on Galactica. Check stair/canopy/prompt alignment, clipping, frame times and HUD readability. Do not replace tested transitions with debug teleports; disclose any shortcuts.
If subagents are unavailable, launch fresh separate Codex CLI processes for critics and playtesters. The builder NEVER grades its own work.

### Fixed screenshots
Same cameras every round. Archive each round in verification/pass6-round-N/ and save finals in **/workspace/bsg-viper-sim/screenshots/pass6/**.
- **01-viper-nose-intake.png** — closeup on the open recessed forward nose intake and lip (from front-below / below so the cavity is visible)
- **02-viper-front-3q.png** — front 3/4 studio turnaround: nose, canopy, wings, laser cannons, landing gear
- **03-viper-side-rear.png** — side profile + rear 3/4: dorsal fin, fuselage taper, 3-engine cluster
- **04-viper-vs-ref.png** — side-by-side comparison sheet against the 1978 miniature / screen photos
- **05-landing-bay-viper.png** — in-game Landing Bay view of the refined parked Viper + boarding stairs
- **06-caprica-lz-viper.png** — in-game Caprica LZ view of the refined parked Viper beside combat
A neutral studio turnaround mode (e.g. a query flag) is fine for 01–04 as long as it renders the real shared game model.

### Hard quality gates — ALL must pass
- Open Nose Intake & Forward Fuselage: >= 9.0/10
- Overall 1978 Silhouette & Proportions (nose, canopy, dorsal fin, wings): >= 9.0/10
- 3-Engine Cluster & Wing-Root Laser Cannons: >= 9.0/10
- Hull Materials, Paneling, Weathering & Landing Gear: >= 9.0/10
- In-Game Integration (Landing Bay + Planetary LZ + Space Vipers, stair alignment, zero clipping): >= 9.0/10
- Full Regressions (Space Viper cockpit/cowling, Pass 5A.2 planets/Centurions, Pass 5B Galactica 6 rooms + landing, desktop & mobile loops, pass5b:paths): PASS
- Unit tests: 100% passing; Browser console/page/network errors: 0
- Clean production build (npm run build).

Loop: **build -> fixed renders -> fresh critic + independent playtest -> fix worst issues -> repeat**. Log every round's scores, issues and fixes in **/workspace/bsg-viper-sim/PROGRESS_PASS6.md** as you go, with start/end times, elapsed time, and a summary scorecard table.

**Budget:** about **30–35 minutes** total, maximum **5 rounds**. Stop successfully only when every gate passes. Stop as a plateau if scores fail to improve for 2 consecutive rounds. Get a complete first review within roughly 10–12 minutes. If the budget ends with failing gates, leave the best working build and report honest scores; never inflate them.

## 5. Handoff
Update README.md with Pass 6 notes and verification commands. Leave the working tree ready for review, commit and deployment. **Do not commit, push or deploy.** Don't delete unrelated files. Stop any servers you started. Finish with: the audit flaw list and fixes, the round-by-round scorecard, exact verification results, screenshot paths and honest remaining limitations.
