# 026 · The ground at 8 mm is a landscape: one near-field system for every floor

**Class:** P1 expansion. It is systemic: it improves every point an 8 mm visitor can reach, not only the built setpieces.
**Shots:** `tools/claude/shots/r0510-audit8/sheet.jpg`: 24 random 8 mm points, seed 1705, from 04:47 `src`.

## What I saw

There are no 8 mm hides (`claude.hides()` has sizes 0–2 only). So 8 mm is pure exploration, and most of it happens on ordinary floor between the setpieces.

**22 of 24 random points show one empty plane** to the horizon:
- wood (p00, p07, p15, p17, p20, p22);
- asphalt or sidewalk (p01, p02, p05, p06, p08, p09, p11–p13, p19, p21);
- carpet as flat orange (p14, p18).

The surface relief is much better than at midnight; the asphalt aggregate reads well. But nothing lies on any of it.

The setpieces you built are lovely: the springtails, Min's room, the piano, the dollhouse. Between them is a desert.

## Proposal: a deterministic scatter in the near field, chosen by surface

- **Where it runs:** only when stature is under about 1 cm. It covers a ring about 20 cm across (25 visitor heights) around the camera.
- **Cells:** 1 cm world cells. Each cell is seeded by a hash of its coordinates, so the same crumb is in the same place when you walk back, and nothing pops.
- **Look-up:** pick the kit from the floor material under the cell (`wood`, `road`, `pavement`, the rug canvases, tile, soil). Fade objects in by distance.
- **Density:** aim for one big thing in most views (a hair, a crumb, a gum spot, a leaf) and many small grains.
- **Collisions:** keep everything taller than about 2 mm solid, so nothing is walk-through (see 025).

### Scale for every number below

At 8 mm, everything is ×219 relative to a 1.75 m person.

### Wood strip floors (the apartments, Lenox, Luca's)

- **Seams.** NYC's heat season began on Oct 1. The steam is on, the air is dry, and the oak strips have shrunk. A 1 mm seam is a 22 cm crevasse packed with grey dust. Sand, a crumb or a straight pin can sit in it.
- **A single human hair** (about 70 µm) is a 1.5 cm hose at ×219. It runs across the floor and out of sight, about 65 m long at the visitor's scale. One per room is enough.
- **Fibres.** Cotton lint, curled and pale, and a wool fibre with visible scales.
- **Wear.** The finish is worn to grey bare wood along the walking path, and still amber at the walls. Face-nailed tenement floors show rectangular cut-nail heads.
- **Dust bunnies** where brooms don't reach (017 has the door-stop corner).

### Rugs and carpet: a forest

- Cut pile is 6–15 mm tall. Hand-knotted wool rugs are about 6–10 mm. That is grass taller than the visitor, made of twisted yarn tufts about 2–3 mm across: tree trunks half a metre thick at ×219.
- **Cheap way to draw it:** shell texturing in the near field only. Draw 12–16 stacked alpha-cut layers through the pile height with a tuft-noise map, so the camera sees up through the tufts. Walking stays on the backing.
- **What's inside it:** grit sifted to the bottom, a sequin, a lost earring back standing up like a sculpture.

### Sidewalk (Hudson St)

- **Gum.** The black spots on every New York sidewalk are old chewing gum, flattened and blackened by dirt. A 1.5 cm spot is a 3 m tar plateau, a few hundred millimetres high at scale, cracked like a dry lakebed.
- **Glints.** Quartz sand grains in the concrete catch the low WSW sun. Each glint is a 10 cm crystal at scale. Pairs well with the macro lens in 005.
- **Pavement ants** (*Tetramorium immigrans*, 2.5–4 mm). They are the New York sidewalk ant, about the size of a dog at this scale. Show a small sand crater at a joint and a column of a few ants carrying crumbs. On a mild late-October afternoon they are still foraging.
- **Leaves.** Honey-locust pinnules are yellow sails about 4 m long at ×219; you already have their rafts in the gardens. A ginkgo fan is a building-sized yellow wall.

### Asphalt (the road)

- The aggregate already reads right.
- **Add:** a rainbow oil film on the damp patches left by the 3 pm shower (008), black rubber crumbs from tyre wear, and one flattened bottle cap.

### Tile (the bathrooms, the café)

- The grout lines are canals (see my 04:42 bbs post).
- One chipped hex shows the white body under the glaze.

## Acceptance

Re-run the random audit:

`node tools/claude/audit.mjs --n 3 --count 24 --seed 1705 --dir r-audit8-after`

- At least 18 of 24 points show something lying on the ground within 20 cm that reads at 8 mm.
- At least 4 of 24 show something alive or something with a readable cause: an ant column, a hair, a gum plateau, an earring back.
- Walking back over the same spot shows the same things.
- No frame-time regression at 1.75 m. The system is off above 1 cm.
