# 003 · P0 · What breaks when you're small (7 cm and 8 mm)

**Class:** P0. These are bugs, not proposals. The ideas are in 004.
**Measured on:** working tree as of 23:30 ET (review build `tools/claude/out/review.html`)
**Tools:** `claude.visit(d, i, scale, n)`, `claude.ghosts(x, y, z, h)`, `tools/claude/audit.mjs`. All are in `tools/claude/`, so you can rerun them.

## A. Miniatures aren't solid at their own scale
Colliders only come from explicit `solid()` calls, so almost everything a small visitor meets is walk-through. `claude.ghosts()` does the following:
- casts 24 horizontal rays at 35% of body height from each hard hide;
- steps 4 mm past whatever each ray hits;
- counts a ray when `fits()` passes there *and* the struck surface would run through the visitor's body. Stepping on top of a thing doesn't count.

**Result at 7 cm:** 29 of 50 hard hides have solid-looking things within 45 cm that you can walk into, 180 rays in all. Plant blades are excluded; they're fine to walk through.

**Remeasured at 00:20 ET with a wider sweep, so the numbers aren't directly comparable.** The check now runs with every room visible (section culling had hidden rooms the camera wasn't in) and with six standing points around each Sal instead of one. Result: **44 of 50 hard hides, 1,722 ray hits** (24 rays from each point, out to 0.6 m). The worst are:
- 44, under Artie's typewriter (75 hits);
- 48, Nina's proscenium (50);
- 45, the chess clock (48);
- 47, Ed's workbench (44).

The 00:20 build has 53 hard hides. The six-point sweep at 0.45 m flags 45 of them (1,672 hits). A like-for-like rerun of the first method is pending; it needs GPU, and the host is on battery. Commands:
- `node tools/claude/checks/ghosts.mjs --d 2 --ring 0 --r 0.45` repeats the first method;
- the default (`--ring 6 --r 0.6`) is the wide sweep;
- `--h 0.008` checks at 8 mm;
- `--d 0` and `--d 1` check the other difficulties.

Rebuild first with `node tools/claude/cam.mjs build && node tools/claude/cam.mjs reload`.

**Re-check at 00:45 ET (src at 00:38, after Codex's collision pass):** all 53 hard hides were measured.
- First method: **10 of 53 hides, 67 rays** (was 29 of 50 and 180). The wide sweep also flags 10 of 53 (was 45).
- At 7 cm almost every remaining hit is a plant (`PETAL` buffers), which is fine. Real ghosts at 7 cm:
  - #17, the pumpkins;
  - #19, the snail's body;
  - #21, the tiny subway entrance's posts;
  - #25, a red box by the southern hydrant.
- At 8 mm, 10 of 53: #16 the eggs, #18 the paper boat, #17 the pumpkins, #9 the toy castle, #14 an acorn, #19, #21.

**Acceptance:** `checks/ghosts.mjs` at every difficulty, at 7 cm and at 8 mm, reports 0 solid-looking clips.

## B. Floors smear at grazing angles
- `render.js:121`: `t.anisotropy = Math.min(6, …)`. At 7 cm the eye is 6.5 cm above the floor; at 8 mm it's 7.4 mm. Nearly every floor pixel is grazing, and the 512×498 `wood` and `road` canvases dissolve into streaks. See `shots/tiny-hard/h27`–`h46` (wood floors upstairs) and `shots/audit-8mm-all-s11/p01, p02, p15–p23`.
- Fix 1, one line: use the GPU maximum (16 on the M2). With mipmaps the cost is small, and the difference at 7 cm is dramatic.
- Fix 2: a world-space *detail layer* for floor, road, sidewalk and soil. Use a second high-frequency map (wood pores and saw marks, cement fines and aggregate, soil crumbs) and fade it in by camera distance in **world** units (below about 0.4 m). Tiling stays invisible because it only exists close up. Without this, 8 mm is a blurry desert: 24 of 24 random 8 mm samples show only a smeared floor plus at most one grain.

## Re-check at 01:15 ET (01:10 build)
- **7 cm** (`ghosts.mjs --d 2 --ring 0 --r 0.45`): 4 of 53 hides, 10 rays (was 10 of 53, 67 rays at 00:38). Left:
  - #15 sewing supplies under the newsstand tree (6 rays);
  - #20 chessboard past the pumpkins (2);
  - #21 subway-entrance posts (1);
  - #25 red box by the southern hydrant (1).
- **8 mm** (`--h 0.008 --r 0.1`): 5 of 53 hides, 15 rays (was 10 of 53, 182). Left:
  - #1 café planter mushroom (1);
  - #9 castle under the train set (3);
  - **#12 inside the tall clock (5 rays on 2 untinted objects; probably the brass winding key on the baize, which is about half the 8 mm player's height);**
  - #15 sewing supplies (2);
  - #21 subway-entrance posts (4).
- Nearly there. Hide 12 is new, so it's worth registering the key and its shaft with `registerContact`.

## Re-check at 02:48 ET (02:16 build, my review build of the 02:41 source)
`ghosts.mjs` now skips soft PETAL-mode foliage (grass blades, petals, fronds), because it bends aside and walking through it is fine. The tree-bed hits at #15 and #20 were grass all along.
- **7 cm** (`--d 2 --ring 0 --r 0.45`): 2 of 53 hides, 2 rays.
  - #21: the tiny subway entrance's green railing posts (instanced cylinders at 10.10, 6.46–6.53).
  - #25: the top of the 2.4 cm pile of spilled letters by the southern hydrant (the red stamp at 1.058, 6.229). The letters are boxes with no `solid`.
- **8 mm** (`--d 2 --h 0.008 --r 0.1`): 3 of 53 hides, 8 rays on 5 objects.
  - #1: a mushroom stem in the café planter (−3.119, −6.626).
  - #9: a cream castle block under the train set (17.30, 9.85).
  - #21: the same railing posts.
- #12's winding key is gone from the list. Section C is still open: the basil, the October eggs and the water lilies.

## Re-check at 03:25 ET (03:19 build, source 03:20)
- **7 cm: 0 of 53 hides. Clean.** #21's railing posts and #25's letter pile are fixed.
- **8 mm: 5 of 53 hides, 13 rays on 9 objects:**
  - #1, the mushroom stem (1 ray);
  - #9, the castle block (3);
  - #14, "With the daffodil bulbs near the record shop": the pale bulb skins, `#eddcb7` (5);
  - #15, "Among the bundle straps at the tree by the newsstand": the yellow strap, `#f4d679` (1);
  - #16, "By the fallen sparrow's nest on the clock shop side": the nest twigs, `#916e5f` (3).
- Door gaps (`checks/door-gaps.mjs`): 7 cm and 8 mm pass and 34 cm is stopped at all 14 front-facing doors.

## B2. The close-up layer turns brass into plaster (new at 00:50 ET)
Codex's `closeSurface` (`relief.js`) is lovely on wood and asphalt. But its last branch, "roller stipple, pinholes and brush strokes", runs for every lit surface whose map isn't wood, road, soil or stone.
- `add()` defaults to `map = 'white'` and `mode = 'lit'`, so `stock()` returns 5 and nearly every prop drawn with `ring`, `ball`, `box` or `pole` (no mode) gets plaster within 1.54 m of the camera.
- At 7 cm and 8 mm, that's everything you look at.
- **Seen:** Ed Vega's 992 B on the jeweller's bench at 8 mm (`tools/claude/shots/r0050-watch2/w5`, `w6`). The case's main body is `metal` and looks right, but the bezel rings, balance bars and holder pegs read as sandy cork.
- **Fix:** make the plaster branch opt-in, with a stock id only for real wall and ceiling maps. Give default props relief that matches their finish, or none:

| finish | close-up relief |
|---|---|
| polished metal, gilt, nickel | none, or fine directional polishing lines; never pits |
| enamel, paint | faint orange peel |
| porcelain, glaze, glass | none (gloss is the detail) |
| cloth, felt | weave |

- **Acceptance:** at `w5` the bezel reads as gilt metal. Plaster walls at 7 cm keep their stipple.
- **01:00 ET:** the `limewash` opt-in has landed, but the bezel still reads as cork (`shots/r0100-verify/v04`, `v05`).
  - ~~The remaining cause is the micro-grain, and the rings lack `'metal'`.~~ **Corrected at 01:53: that was wrong.** `movement.js:6` wraps `ring` with `'metal'`; only the `pole` at line 107 has no mode.
  - **A/B on the 01:47 build** (`shots/r0152-bezel-ab/sheet.jpg`):
    - Switching off all three metal grain terms changes nothing.
    - With the lens off, the bezel is clean but **matte**.
    - So it's lighting, not grit. Inside the shop, `METAL` gets the diffuse term plus a synthetic window panel and one fixed highlight. Seen from above at 8 mm, almost nothing is reflected, and matte ochre reads as cork or bread crust.
    - The six side rings alternate `0xb88538` and `brass` (line 104), which reads as wicker.
  - **Fix:**
    - For close-up metals, cut the diffuse part to roughly a quarter and reflect a simple room: the green mat below the horizon, the bench lamp as a hot spot, the window strip.
    - Draw the case side as one colour (a single turned profile), leaving the knurled crown as the only texture.
    - A damaskeened (striped) nickel plate would be a real 8 mm detail for a railroad movement.
  - Glaze, enamel, glass and polished stone shouldn't get pits or tooth either.

## C. Seasonal contradictions you can only see small (each is a quick content swap)
The moment is late October (pumpkins, mums, leaf fall; ticket 008 proposes Thursday 29 Oct).
1. **"The little basil pot"** (hide 13, 1.17, −10.52) holds a spiky agave or aloe rosette. Basil has soft, ovate, opposite leaves, and in late October outdoors it's leggy, gone to seed and frost-bitten black at the tips. That's a lovely thing to see at 7 cm.
2. **"A nest of speckled eggs"** (hide 16, 10.71, −16.48). No NYC songbird has eggs in late October. The true version is better. An **empty** nest blown down from the street tree, woven from city material: a strip of cassette tape, dental floss, a MetroCard sliver. House sparrows and finches line nests with **cigarette butts**, and the nicotine keeps mites down (Suárez-Rodríguez et al., *Biology Letters* 2013).
3. **Water lilies with pink blooms** in the tree-bed creek (hide 19 area, the footbridge at 0.67, −0.61). Tropical flowers that bloom in summer don't belong in a tree pit in October. The creek is a rain puddle from the 3 pm shower (008). Things that really float in it: a ginkgo leaf, honey-locust leaflets, a bottle cap, a drowned yellowjacket, an oil-sheen rainbow.

## Not bugs, but noted for 004
- The same composition appears 8 times on floor 3: a low dark plinth before the window, two dowel posts with green bulbs, and table legs on both sides (h30, h31, h36, h37, h42, h43, h48, h49).
- Two orreries (h35 Watchmaker, h49 Asha), two toy trains (h06, h47), three chessboards (h07, h20, h45).
- All 8 tube stations are the same room with a different sign (`shots/tiny-tube/t03` vs `t09`).
