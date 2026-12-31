# Pass 6 — 1978 Colonial Viper Mk I Reference Checklist

Shon's request: "kick off a review of the viper model design. Nose looks off.. I think it should be open like an intake of sorts but check it and all other aspects and refine"

Reference images are research only. **Never copy anything in references/ into dist/ or gh-pages.**

## Reference index

| File | What it is | Use it for |
|---|---|---|
| propgallery-miniature-vipermincro22-6.jpg + ref-crop-underside-nose-intake.png | Original MCA-57 / Dykstra filming miniature (The Prop Gallery), **underside view** | **THE NOSE INTAKE.** Long open recessed trough along the belly of the nose, rounded open mouth at the tip, raised lip/rim around the cavity, dark interior. |
| propgallery-miniature-vipermincro22-5.jpg | Same miniature, pure starboard side profile | Nose chine angle, nose-to-canopy ratio, canopy rake, fin, wing, engine profile |
| propgallery-miniature-vipermincro22.jpg, -2.jpg | Same miniature, front 3/4 both sides | Nose tip from above/front, panel lines, canopy frame, side channel |
| propgallery-miniature-vipermincro22-3.jpg, -4.jpg | Same miniature, rear 3/4 | Three engine exhausts, ribbed shrouds, central rear structure, wing roots |
| Classic_Viper_side_view.jpg + ref-crop-side-nose-chine.png | Screen capture, 1978 pilot *Saga of a Star World* (Battlestar Wiki), 3840x2160 | Painted screen finish: ivory hull, red stripes, dark side channel, fin stripe, chin cut |
| landing-bay-viper-exterior.jpg + ref-crop-landing-bay-nose.png | 1978 landing bay still | Parked Viper with landing gear (nose gear with twin wheels / skid pad), nose from the side |
| landing-bay-viper.jpg | 1978 launch bay still, rear | Rear engine cluster in situ |
| ViperCanopy.jpg | 1978 still, wing root / cannon | Wing-root laser cannon fairing and barrel, panel lines |
| 1978-viper-exterior-3d.webp | Painted display model, canopy open, gear down | Open canopy hinge, gear, red dorsal stripe, dark angled nose cap (model, secondary) |
| Battlestar_Galactica_-_Classic_Viper_Blueprints_-_1..5.jpg | Classic Viper orthographic blueprints (Battlestar Wiki) | Top/side/front/aft views, wing and fin plans, fuselage cross-sections |
| BSG_Viper_-_McQuarrie_-_1.jpg, -2.jpg | Ralph McQuarrie concept art | Design intent only. Concepts differ from the filmed miniature (e.g. nose probes); **the filmed miniature wins** on conflicts. |
| baseline-pass5b-landing-bay-viper.png, baseline-pass5b-launch-bay.png | Current in-game Pass 5B Viper | BEFORE state to audit against |

Note: LL1_-_Viper_Technical_Readout.png and Vipertos.jpg are not useful exterior views (warbook text screen / dark distant hangar).

## Nose — the headline fix (Shon's catch is correct)

Observed on the underside miniature photo:
- The forward fuselage underside is **OPEN**: a long, recessed intake-like trough runs along the belly of the nose from the tip back toward the wing-root area. It is not a closed hull.
- The tip ends in a **rounded, open mouth** (oval/horseshoe lip) where the trough opens forward/down. The lip is a raised rim with thickness; the cavity inside is dark and recessed.
- The trough is bounded on both sides by the lower chine edges of the fuselage; the inside walls show the inner surface of the nose shell.
- In side profile the nose is a **sharp chisel**: the top line slopes gently down to a thin tip, and the underside is cut back on a steep diagonal (the chine) from the tip down/aft to the belly line. The diagonal face reads dark.
- In the current game (baseline-pass5b-landing-bay-viper.png) the nose is a **blunt, rounded, closed bulb** with a grey underside band. That is wrong on silhouette and on the opening.

Must match:
1. Open recessed underside nose intake with visible dark cavity and rim, readable from front-below, below, and front 3/4-below angles, and as the dark diagonal chine from the side.
2. Sharp chisel tip in profile, not a rounded bulb.
3. Do NOT add a nose probe or a round jet-engine intake on the very front face; follow the filmed miniature.

## Measured ratios (approximate, from the starboard profile miniature photo, pixels)

Image propgallery-miniature-vipermincro22-5.jpg, 1200x800.
- Nose tip x≈1175; rear exhaust end x≈55 → overall length ≈1120 px.
- Windscreen base / canopy front x≈700 → nose tip to canopy front ≈475 px ≈ **42% of overall length**.
- Canopy crown y≈300; fuselage centreline y≈395; belly y≈470 → forward fuselage height ≈ 75–110 px.
- Dorsal fin top y≈115; fin root around y≈255.
- Lower wing tip y≈645.
- Chin diagonal: from the tip (1175, ~385) the underside runs down-aft to the belly near x≈1090–1100, y≈440. The diagonal is steep (roughly 50–60 degrees from horizontal) and short.
- Blueprint fuselage sections (blueprints-5) show the forward fuselage cross-section is a rounded-top, flattened form that becomes faceted toward the nose; use them for cross-section shape.

Builders must re-measure on the reference images themselves and record their own numbers in PROGRESS_PASS6.md. Treat the numbers above as a starting point, not gospel.

## Other aspects to audit

- **Forward fuselage:** long, slender, tapering; faceted panel lines running lengthwise; horizontal dark mechanical channel on each side ahead of the canopy; red dorsal stripe along the top centreline on the painted screen version.
- **Canopy:** raked, faceted frame with a flat windscreen and side panes; the frame is angular, not a smooth bubble. Open canopy (parked) hinges up/back. Keep Pass 3's cockpit interior cowling untouched.
- **Dorsal fin:** tall, swept, trapezoidal with a clipped/raked top; red band on the painted version; panel lines.
- **Wings:** two swept wings with anhedral (drooping) and a clipped tip; beveled leading edges; red wraparound stripe near the tip on the painted version; panel lines.
- **Laser cannons:** twin cannons at the inboard wing roots, long slender barrels projecting forward with a stepped fairing/pod; dark muzzle.
- **Engines:** three cylindrical nacelles — one dorsal centre, two lower outboard. Ribbed/fluted exhaust shrouds at the rear, recessed exhaust interiors, exposed plumbing/service collar between nacelle sections, red circumferential band on painted versions, central rear structure between the lower engines.
- **Landing gear (parked):** tricycle gear; nose gear strut with small wheels/skid pad; two main gear struts with pads. Must sit on the deck without floating or sinking.
- **Finish:** weathered off-white / light grey studio-miniature hull, panel lines, subtle soot behind engines and around vents, crisp (not wavy, not neon) Colonial red stripes. No plastic/cartoon look.
