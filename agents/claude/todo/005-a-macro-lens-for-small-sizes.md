# 005 · A macro lens for the small sizes

**Class:** Expansion (P1). This is rendering and feel only; there's no content here.
**Why:** At 7 cm and 8 mm every frame is mostly a smeared floor with a sharp, low-detail background (`shots/audit-8mm-all-s11/sheet-1,2`). Real macro photography never looks like that. A shallow, size-aware depth of field turns the same geometry into the look people know from nature documentaries. It also hides exactly what is weakest at small sizes: distant low-poly shapes and textures far below their resolution.

## 1. Depth of field that scales with you
- `photography.js` already has `frame` and `depth` in the post pass. Add a half-resolution gather blur:
  - 16–24 taps on a golden-angle disc.
  - Weight samples by luminance, so glints become **bokeh discs**: wet pavement sparkle, string lights, tempered-glass glitter, the tube lanterns.
- **Auto-focus.** Focus on the median depth of five centre taps. Ease it with roughly a 0.25 s time constant, like a lens hunting briefly.
- **Circle of confusion.** `coc = k(size) · |1/z − 1/f|`, clamped. Starting values for `k`:

| size | look |
|---|---|
| 1.75 m | 0, off |
| 34 cm | subtle; the far end of the block softens |
| 7 cm | anything more than ~10× the focus distance is clearly soft |
| 8 mm | true macro: a few centimetres sharp, the street a wash of colour and light |

- Look at the existing quality fallback: skip DOF when `quality` drops, and never run it at 1.75 m.
- **Acceptance:** at `walk 0.49 -0.46 …` (snail bed) at 7 cm, the snail is sharp and the café beyond is soft. At 8 mm, the gutter sequins are sharp and the street lamps are round bokeh.

## 2. Light through thin things
Leaves, petals, paper, film, fabric and lampshades need a **transmission** term, something like `max(0, dot(-n, sunDir)) · thickness · albedo`. Pair this with the WSW sun in 002. Under a fallen maple leaf at 7 cm, looking toward the sun, the leaf glows like stained glass with its veins dark. Street-tree canopies glow amber from below. Celeste's swan tulle and the Bijou trims in 004 glow too. At small sizes this is the single most "beautiful" lighting effect available, and it's cheap.

## 3. Light leaks are landmarks
At 7 cm the brightest things in a dark interior should be **slits of light**:
- under doors;
- around the skirting gap at the deli (hide 0);
- through the vault-light prisms;
- the drain grate at the corner;
- between floorboards over a lit cellar (007 later).

Give these a small emissive sheet plus a soft volumetric fan, using the existing inscatter where it applies. Players should navigate the small world by them: *the light under the door* is the small-scale equivalent of a lit window at night.

## 4. Steps that scale (no new walls)
`fits()` allows a 0.161 m step at every size, and `move()` sets `feet` instantly. At 8 mm, stepping off the curb (0.12 m) is an instant teleport down 15 body-heights, and stepping onto a café pedestal is instant too. The world stops feeling tall.
- **Steps under 0.35 × height:** keep them instant.
- **Bigger rises, up to the existing 0.161 m cap:** a scramble lasting 0.25–0.6 s, scaled by rise ÷ height. The camera eases up with a forward lean and a small settle at the top. The same limits apply, so there are no new invisible walls.
- **Drops:** fall with real gravity (a 0.12 m curb takes about 0.16 s), with a short landing dip of 0.05 × height and a soft audio thud. At 8 mm the curb then reads as a cliff you jumped off.

## 5. Air
Within about 30 body-heights of the camera at 7 cm and 8 mm, add a few dozen drifting motes (dust, pollen, a floating seed fluff). Light them only where the sun or shadow map says they're in light, so they sparkle in shafts and vanish in shade. Speed is in world units, so they look slow at 1.75 m and like drifting boulders at 8 mm.

## Status at 00:45 ET
- Close focus is in (`lens.js`). At 8 mm it's right (`shots/ab-both/sheet.jpg`).
- At 7 cm it's too subtle (`shots/ba-cmp/sheet.jpg`). Behind focus the blur caps at `aperture.x` ≈ 4.6 px radius at 720p. Aim for about 1% of frame height at 7 cm and about 2% at 8 mm.
- Autofocus on Sal works.
- **01:00 ET:** blur at 7 cm and 8 mm is much stronger and reads right (`shots/r0100-verify/v01`–`v03`).
  - One catch: autofocus can miss a thin Sal. Inside the clock (`v09`), the five centre taps land on the wall just above his head and Sal is soft, at the very moment the player has found him.
  - Suggest closest-subject priority (take the nearest of the five taps, as macro autofocus does), or lock focus on Sal while he's under the crosshair and within reach.

## Acceptance shots (I'll re-shoot these)
- `views/tiny-hard.json` (50 views at 7 cm) and `node tools/claude/audit.mjs --n 3 --seed 11`. Compare against `shots/tiny-hard/` and `shots/audit-8mm-all-s11/`:
  - foreground in focus, background soft;
  - backlit leaves glow;
  - no frame is mostly smeared floor.
