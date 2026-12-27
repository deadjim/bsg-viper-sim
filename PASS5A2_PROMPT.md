Okay, listen carefully. Shon reviewed Pass 5A of the 1978 Battlestar Galactica simulator in /workspace/bsg-viper-sim and said:

> "Do 5A and double check the centurians body aspect ratios. There's still something a little off about them and my gut is that it's maybe head size to body ratio or something"

This is **Pass 5A.2**, one focused polish pass. Done means both the Chrome Centurion and Gold Command Centurion match the measured proportions of the original 1978 costume, stand naturally and firmly on the ground, and all three planets look like gritty 1978 live-action sets. Pass 5B (Galactica interiors) comes later. **Leave Pass 5B alone.**

LOCK IN. MAKE NO MISTAKES.

## Keep working systems intact
KEEP the entire Pass 5A unified loop with zero regressions: Launch -> Space -> Orbital Approach -> Atmospheric Entry -> Manual/Auto LZ Landing -> Disembark beside Parked Viper -> Combat -> Re-board -> Turbo Liftoff -> Space. Keep Space Viper fidelity, MacBook keyboard-only and mouse/gamepad controls, and mobile touch controls on both / and mobile.html. Keep existing weapons, objectives, AI, animations, and mobile performance. Update hitboxes, collisions, eye heights and navigation if the Centurion or arena geometry changes.

## 1. TOP PRIORITY: 1978 Centurion body aspect ratios, proportions, pose and grounding
Before changing code, measure the exact proportions directly from:
- /workspace/bsg-viper-sim/references/pass5a/centurion-propstore-1978.jpg
- /workspace/bsg-viper-sim/references/pass5a/centurion-sf-worlds.jpg
- /workspace/bsg-viper-sim/references/planetary/1978-cylon-centurion/
- /workspace/bsg-viper-sim/references/planetary/1978-gold-command-centurion/

Record baseline measurements of the current Pass 5A model and the references in PROGRESS_PASS5A2.md, with clearly defined landmarks. Enforce the measured reference proportions numerically in code and add a unit test with a reasonable tolerance.

**The actual photographs govern.** A preliminary brief suggested making the Centurions 7.5–8.0 heads tall. A quick look at the Propstore costume shows a much bulkier figure: the full helmet, from the top of the crest to the bottom of the mouth grille, is roughly one fifth of total height, and the shoulders are broad. Do NOT force a tall, small-headed 7.5–8 head fashion-figure silhouette if it contradicts the 1978 costume. Measure it yourself and match the photos. If you also report a human-style head measurement (for example crest to the bottom of the visor), label it separately and use identical landmarks for before, after and reference.

Compare and correct every relevant aspect:
- Total height to head ratio, helmet width and depth. The current helmets and collars read slightly oversized. Make the helmet and collar match the reference's vertical, narrower helmet shape, with a crisp swept crest and a narrow glowing red visor slit sitting naturally inside the flared gorget/collar.
- Torso-to-leg ratio. Measure from boot sole to crotch, hip and belt. The reference legs are roughly half the figure depending on the landmark; use the photo. Build well-proportioned thighs, knee joints, tall sleek chrome/gold shin greaves and properly scaled armored boots, preserving the glossy black undersuit of the 1978 costume.
- Waist/belt line, chest plate width and length, shoulder pauldrons, arm length, elbows, wrists and hands. Match the reference torso rather than inventing a different body type.
- Natural combat stances and solid foot contact. Fix stiff toy-like poses and floating or weak sole contact. Every Centurion must stand firmly planted on the terrain with grounded contact shadows and a natural rifle-ready posture, with hands actually gripping the rifle. Check flat ground and slopes on all three planets, idle, walking, aiming and death, and both detail levels.
- Keep the realistic chrome and gold PMREM reflections and sweeping red eye. This is the 1978 original series Centurion, not the 2004 version.

Create a **side-by-side proportion check**: our Centurion render next to centurion-propstore-1978.jpg, scaled to the same full-body height, with horizontal proportion guide lines for crown, chin, belt, knees and soles. Include the SF Worlds close-up as a secondary panel if useful. Fresh critics must audit this sheet.

## 2. Close the remaining Pass 5A planetary realism gaps
- **Caprica:** Fix the broken colored reflections on the plaza paving, fix the missing/unclear evac beacon glyph, break up plaza and window repetition, and sharpen the gritty 1978 Universal Studios twilight ruins look.
- **Kobol:** Break up repetitive stonework/masonry and repeated glyphs/stumps. Vary pyramid and obelisk weathering and wind-blown sand drifts so it reads like a real sun-baked desert location shoot.
- **Carillon:** Replace faceted rock slabs/shards with richly sculpted, layered volcanic basalt cliff faces and organic rocky ground, with realistic industrial mining clutter and restrained mineral sheen.
- **Arena variety:** Vary cover and landmark staging across Caprica, Kobol and Carillon so the three battlefields don't share the same compositional template.
- Check both full-detail and adaptive low-quality rendering, because mobile players see the adaptive path. Keep landing zones and combat routes clear and traversable.

Use references/pass5a/, references/planetary/ and references/pass5a/CHECKLIST.md. Write a short Pass 5A.2 checklist with the measured proportions before building. If you need more references and can't fetch them, say so rather than guessing. Never ship reference images in the game build.

Restate the goal, reference plan, swarm split and gates in 6 lines or less, then begin. Don't wait for approval.

## Role-based SWARM and Gauntlet Loop
Spawn real Codex subagents:
- **Builders:** parallel builders with clear ownership, one for Centurions and others for the planets.
- **Fresh Unbiased Critics:** a brand-new critic every round, with zero builder history and no forked context. Critics never edit code. Give them only current fixed-camera renders, comparison sheets, reference images and the rubric. They rank mismatches from worst to smallest.
- **Browser Playtesters:** independent agents verify the real production build.

The builder NEVER grades its own work. Be strict: 9/10 means the result closely matches the 1978 references.

### Fixed screenshots
Save final images in **/workspace/bsg-viper-sim/screenshots/pass5a2/** and archive every round in verification/pass5a2-round-N/. Keep cameras fixed across rounds.
- 01-centurion-proportions.png — full-body Chrome & Gold Centurion closeup showing 1978 proportions and grounded boots
- 02-centurion-vs-ref.png — side-by-side comparison sheet with 1978 reference still and proportion guide lines
- 03-caprica-polished.png
- 04-kobol-polished.png
- 05-carillon-polished.png

### Hard gates
- Centurion proportions and overall fidelity: >= 9/10
- Centurion pose and grounding: >= 9/10
- Caprica: >= 9/10
- Kobol: >= 9/10
- Carillon: >= 9/10
- Playfeel: >= 9/10
- Unified loop on desktop 1280×800 and iPhone 844×390 landscape and 390×844 portrait: PASS
- Space Viper regression: PASS
- Clean npm run build; unit tests 100% passing; 0 console/page/network errors

Reuse and adapt the existing Pass 5A verification scripts without overwriting Pass 5A evidence. The final round must run the full unit tests, Space Viper regression and the complete unified loop on desktop and mobile.

Loop: **build -> fixed renders -> fresh critic + independent playtest -> fix worst issues -> repeat**. Log every round's scores, issues and fixes in **/workspace/bsg-viper-sim/PROGRESS_PASS5A2.md** as you go, and include a summary scorecard table plus a before/after/reference proportion table.

**Budget:** about **25–30 minutes**, up to **3–4 focused rounds**. Stop early only when every gate passes. Stop if scores plateau for 2 consecutive rounds. Get the first reviewed build done quickly, around 10 minutes in. If time runs out with failing gates, report honest scores. Never inflate them.

Update README.md with the Pass 5A.2 verification commands. **Do not commit, push or deploy**; I will handle that. Don't delete unrelated files. Stop servers you started. Finish with before/after proportions, the scorecard, verification results, screenshot paths and honest remaining limitations.
