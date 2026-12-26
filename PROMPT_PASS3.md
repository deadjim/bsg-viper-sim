Okay, listen carefully. Pass 2 nailed the 1978 Viper cockpit avionics, chrome crescent Cylon Raiders, Galactica framing, and MacBook keyboard flight feel—the user liked it, and gave two specific orders for Pass 3:
1. "Something funky in that nose cone it's all wavy." Look at `verification/round-4/02-cockpit-space.png`: the white-and-red Viper nose cone extending out the front canopy has visible wavy/rippled edges and distortion. Fix it completely so the nose cone is razor-straight, crisp, and rock-solid from every angle and frame.
2. "Also make a mobile version with good controls and feels good to play. If it needs to be a discrete version that's fine just as long as it's good." Build a first-class, dedicated mobile experience (tuned for modern iPhone / mobile Safari, landscape primary + clean portrait handling) that feels genuinely awesome to fly with thumbs—while keeping the desktop version 100% intact with zero regressions.

We are running a **QUALITY-GATED HILL-CLIMB / GAUNTLET LOOP** until fresh, unbiased critics score EVERY Pass 3 category >= 9/10 AND both a Mobile Touch Playtester and Desktop Regression Check pass.

LOCK IN. Take the time needed. Never ship lazy floating HTML buttons slapped on top of a squished desktop UI—make the mobile version feel like a native iPhone flight sim. MAKE NO MISTAKES.

## 1. Keep vs. Change (Protect What Already Scored 9/10)
- **KEEP (ZERO REGRESSIONS):** All Pass 2 desktop wins—the 1978 Viper cockpit console (blue Tektronix CRT scanner, Collins horizon, HSI, port LED scanner bars, 3-button FIRE/TURBO/IM stick), the 1978 chrome crescent Cylon Raiders, Battlestar Galactica framing, MacBook keyboard-only + mouse + gamepad controls, 4.2s catapult launch, procedural Web Audio, and 1978 Film Mode (`G`) toggle.
- **FIX #1 — Razor-Sharp Viper Nose Cone:**
  - Diagnose the exact root cause of the waviness/rippling on the cockpit-view nose cone (check vertex displacement, curved/twisted geometry, low-res canvas/overlay warp, Z-fighting between red stripe and white hull, near-plane depth precision, anisotropic filtering / mipmaps, or film/heat shader distortion affecting the nose).
  - Rebuild/fix the cockpit-visible nose cone so the tapered white hull, crisp Colonial red center stripe, recessed nose rails, and bevel lines are 100% straight, clean, free of Z-fighting, free of shimmer, and match the 1978 Viper Mk I reference in `references/viper-exterior/`.
- **BUILD #2 — Dedicated Mobile Version (Auto-Routed + Direct URL):**
  - Provide a clean, discrete mobile entry point (`/mobile.html` AND automatic mobile/touch detection on `/` with a clean switch link between Mobile and Desktop so Shon can just tap `https://deadjim.github.io/bsg-viper-sim/` on his iPhone 17 and immediately get the mobile version, or open `/mobile.html` directly!). Make sure Vite builds BOTH `index.html` and `mobile.html` cleanly with `base: './'` so GitHub Pages serves both with zero 404s.
  - **Mobile Safari & iPhone 17 Ergonomics:**
    - `viewport-fit=cover`, `user-scalable=no`, CSS `env(safe-area-inset-*)` padding so nothing sits under the Dynamic Island / notch or home indicator.
    - `touch-action: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none` across the play surface so frantic dogfighting NEVER triggers iOS pinch-zoom, rubber-band scroll, pull-to-refresh, or text-selection loupes.
    - Clean Web Audio unlock on the very first touch/Launch tap.
    - **Landscape primary, portrait handled gracefully:** In landscape (`844x390` / `932x430` iPhone aspect), frame the 1978 Viper cockpit, straight nose cone, and combat view cleanly so the thumbs sit in the lower-left and lower-right corners WITHOUT obscuring the targeting reticle, Raiders, or central CRT scanner. In portrait (`390x844`), either provide a genuinely playable portrait cockpit framing OR a sleek, responsive layout with an optional "Rotate for best cockpit view" hint that never traps the player.
  - **Touch Flight Controls That Actually Feel Good:**
    - **Left thumb — Responsive Virtual Flight Stick:** Floating or generous anchored touch zone in the lower-left quadrant with subtle translucent retro-amber/colonial ring + thumb nub, smooth deadzone, progressive exponential curve (fine aiming near center, fast banking turns at outer ring), and automatic jet-fighter bank-into-turn so one-thumb steering feels effortless and show-accurate!
    - **Right thumb — Tactile Combat Cluster:** Large, unmistakable ergonomic **FIRE** button (hold for rapid twin lasers with subtle visual press feedback) and **TURBO** boost button (with live circular/arc boost meter right around or beside it), plus compact, thumb-reachable **ROLL L / R** taps or swipe if the pilot wants manual roll, and a smooth vertical **THROTTLE** slider along the outer edge.
    - **Multi-touch support:** Steering with the left thumb while simultaneously holding FIRE, tapping TURBO, or adjusting throttle with the right thumb MUST work seamlessly using tracked `pointerId` / `Touch.identifier` multi-touch state—never single-touch mouse emulation that drops steering when firing!
    - **Mobile HUD & Performance:** Clean top-edge quick buttons (Launch/Relaunch, Camera `C`, 1978 Film Mode `G`, Audio Mute, Controls/Help). Tune mobile DPR cap (e.g. `Math.min(devicePixelRatio, 2)`) and mobile-friendly post-processing so it stays silky smooth on iPhone GPUs without overheating.

## 2. Role-Based SWARM & Quality-Gated Hill-Climb / Gauntlet Loop
First, restate the root-cause investigation plan, discrete mobile architecture, role-based swarm split, and critic/playtest bar in 6 lines or less.
Then run the **Hill-Climb / Gauntlet Loop** using **separate subagent roles** (NEVER let a builder grade its own work!):
- **Builder subagents:**
  - Fix the nose-cone waviness/geometry/rendering bug.
  - Build the dedicated mobile version (`mobile.html` + mobile touch controller + mobile HUD/framing + auto-detection on `index.html`).
- **Fixed-Camera Render Harness (`verification/pass3-round-N/`):**
  After every build, render:
  1. `01-nose-closeup.png` — Desktop cockpit forward view (1440×900) plus a zoomed crop of the Viper nose cone showing straight lines, zero waviness, zero Z-fighting.
  2. `02-desktop-space.png` — Desktop cockpit in space verifying zero Pass 2 regressions.
  3. `03-mobile-title-landscape.png` — iPhone landscape (`852×393`, `deviceScaleFactor: 2`, `hasTouch: true`) title/launch tube screen.
  4. `04-mobile-flight-landscape.png` — iPhone landscape in active space combat showing clean cockpit framing, straight nose cone, Raiders, virtual flight stick, FIRE/TURBO/throttle cluster, and zero overlap/clutter.
  5. `05-mobile-portrait.png` — iPhone portrait (`393×852`, `deviceScaleFactor: 2`, `hasTouch: true`) showing clean layout & usability.
  6. `06-mobile-film-mode.png` — iPhone landscape with 1978 Film Mode toggled ON.
  - **Fresh Unbiased Critic subagent (BRAND NEW SUBAGENT EVERY ROUND):**
  - Give the fresh critic ONLY `references/viper-exterior/`, `verification/round-4/02-cockpit-space.png` (the "before" wavy nose reference), and `verification/pass3-round-N/` images. Never pass builder history or excuses; the critic never edits code.
  - Score **1 to 10** on:
    1. **Nose Cone Fix** (100% straight, crisp, zero waviness/aliasing/Z-fighting vs. Pass 2 before shot)
    2. **Desktop Visual Integrity** (zero regressions vs. Pass 2)
    3. **Mobile Visual & Ergonomic Layout** (clean iPhone landscape & portrait framing, thumb zones clear of center sightline/CRT/reticle, sleek 1978 BSG aesthetic)
  - List every visual/UX mismatch ranked worst-to-smallest and issue **PASS** (only if all 3 >= 9/10) or **FAIL**.
- **Mobile Touch + Desktop Playtester ("Eyes") subagent:**
  - Runs Playwright with `hasTouch: true` at iPhone landscape (`852×393`) and portrait (`393×852`):
    - Verifies tapping Launch transitions tube -> space cleanly.
    - Verifies **simultaneous multi-touch** (dragging virtual stick with touch 1 while holding FIRE and tapping TURBO with touch 2) steers the Viper, fires twin lasers, drains/recharges Turbo Boost, and destroys Raiders without dropping either touch or scrolling the page.
    - Verifies throttle slider, camera toggle, Film Mode toggle, and relaunch all work via touch.
    - Verifies desktop (`1440×900`) keyboard-only regression suite + `npm run build` + unit tests + 0 console/page/request errors.
  - Grades **Mobile Touch Playfeel (1–10)** and **Desktop Regression (PASS/FAIL)**.
- **Progress Scorecard (`PROGRESS_PASS3.md`):** Append each round's scores, top issues, and fixes.

## 3. Stop Rules (Quality-Gated with Plateau Guard)
Keep looping `build -> renders -> fresh unbiased critic -> mobile+desktop playtester -> targeted fixes` until:
- **SUCCESS:** Fresh critic scores **>= 9/10** on Nose Cone Fix, Desktop Integrity, and Mobile Layout AND Mobile Touch Playtester scores **>= 9/10** AND Desktop Regression + build + unit tests + 0 console/page/request errors all pass;
- **OR PLATEAU GUARD:** Total score fails to improve for **2 consecutive rounds** (or hard ceiling of **6 rounds**).

Do NOT stop after round 1 just because it compiles. Report the root cause of the wavy nose cone, the per-round `PROGRESS_PASS3.md` scorecard, and exact paths to the final Pass 3 renders. MAKE NO MISTAKES.
