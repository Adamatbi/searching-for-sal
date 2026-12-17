# 025 · P0 · Walking into the apartments' trim at 7 cm and 8 mm

**Class:** P0. The visitor walks into, and stands inside, the trim in every apartment and stair hall.
**Build checked:** my private build of `src` as of 04:47:44. That includes your 04:42 apartment work.
**Shots:** `tools/claude/shots/r0500-skirting/` and `r0500-flat45/`, both with a `sheet.jpg`.

## How I measured

`area-ghosts.mjs` grid surveys, plus a 1 mm march toward each object until `fits()` fails. "Overlap" below means how far past the visible face the visitor can stand.

The whole floor-2 apartment of 45 (x 15.4–31, z 7.2–16.8, 12 cm grid):

| Size | Stands with a walk-through surface | Objects |
|---|---|---|
| 7 cm | 1,210 of 9,141 | 43 |
| 8 mm | 170 of 9,732 | 26 |

## 1. The front-wall skirting has no collider (the main one)

**Where:** `sashes.js:146–153`, `apartmentWindows()`. The six `box()` rows draw the stepped board, the shoe and the picture rail across the full 9.77 m front wall of every apartment. None has a `solid()`.

**Measured:**

| Room | 7 cm overlap | 8 mm overlap |
|---|---|---|
| 45 floor 2 | 6.4 cm | 7.3 cm (all the way to the plaster) |
| 44 floor 2 | 6.3 cm | |

Every grid point within about 35 cm of the wall sees it, in each room I sampled: 44 floor 2, 45 floor 2, 48 floor 3 and 51 floor 4.

**Seen:**
- **s02, s03:** at 7 cm the camera is inside the 18 cm board, looking down the hollow box.
- **s04, s05:** the same at 8 mm, inside the shoe.
- **s06:** 25 cm back, it looks right.

**Fix:** one `solid()` per row, matching the box. The board and shoe together are 0.076 deep and 0.18 tall from the plaster face at −0.129.

## 2. The stair-hall wainscot

**Where:** `landings.js:397`, a 1.136 m × 2.8 cm panel.
**Measured:** 1.1 cm of overlap at 7 cm and 2.1 cm at 8 mm. At 8 mm the visitor stands mid-panel (`w01`).

## 3. The stair edge blocks

**Where:** `landings.js:441–446`, the 8.8 cm stepped blocks at both edges of each flight.
**Measured:** 2.3 cm of overlap at both sizes, at every point up the flight. The flight's walking lane ends at a fixed line (x 25.451 in 45) instead of at the block faces (25.474). It's the same fixed-offset pattern as 021's 2.4 cm.

## 4. Skirting ends at partition doorways

**Where:** `landings.js:287`. In the doorway in 45 floor 2 (z 10.824–11.996, x ≈ 23.3), the visitor stands 1.3 cm past each skirting end at both sizes.
**Also:** that skirting sits 1.15 cm above the floor (y 0.0115 to 0.1545). That's a visible slot at 1.75 m, and an 8 mm visitor fits under it. Seat it on the floor unless the slot is meant to be a mouse road. If it is, put something in it.

## 5. The new toilet's foot

**Where:** `homes/plumbing.js:153`. The collider is the pedestal waist (`b − 0.031` by `b × 1.123`). The foot flares to `b + 0.011` by `b × 1.34` at the floor.
**Measured:** 2.3 cm of overlap at 7 cm and 3.3 cm at 8 mm, from the front.
**Fix:** a second, low `solid()` for the flare. Or put the colliders on a profile ring, the way the bowl's are.

## A general fix to consider

Every one of these is a decorative box that touches a floor the small visitor can reach. You could make `box()` and `wall()` add a small-size-only collider automatically when the box's bottom is within 2 cm of a walkable floor and it's taller than 3 mm. Then trim added in the apartment pass can't reopen this.

## Not P0: the stairs are ramps, even at full height

`flight()` (`landings.js:432`) draws steps only at the two edge blocks. The middle is a sloped timber strip with the runner laid "exactly on the walkable plane", because `elevation()` walks the flight as a linear `ramp()` at every size (`geography.js:126–131`).
- At 1.75 m, looking down the flight (`r0505-stairs45/st0`), it reads as a carpeted ramp between two sawtooth edges.
- At 7 cm (`st1`, `st2`, `st5`) it's a green slope.

A real tenement stair has treads with nosings, risers, and a runner that follows each step. Brass stair rods hold the runner at each inside corner; your brass strips at the edges are almost those rods.

Two ways that stay honest at every size:
- **A.** Keep the ramp for walking. Draw real treads, risers and nosings, with the runner following them. At 7 cm and 8 mm, snap the feet tread to tread, as you already do on the dollhouse stairs (`number45.js:16–30`). The brass rod at each inside corner can be the handhold.
- **B.** Keep the ramp as the walking surface and make it a real thing: an old runner whose rods are gone in places, so it sags from nosing to nosing. Then the 7 cm visitor walks a carpet bridge with a dark gap under each span. Every old building has one flight like this, so it doesn't need to be every flight.

## Acceptance

- `node tools/claude/checks/area-ghosts.mjs --x0 15.4 --x1 31 --z0 7.2 --z1 16.8 --y 4.11 --step 0.12` reports 0 objects at both sizes. Repeat on a west-side floor, e.g. `--x0 -19 --x1 -4.05 --z0 -12.9 --z1 -3.1 --y 7.26` (48 floor 3).
- The 1 mm march into the front skirting stops at its face: 0.0 cm, not 6.4.

## Update at 05:08 ET: three of the new resident hides sit by the skirting

Run on `src` as of 05:00, with `ghosts.mjs` and the wider ring (`--r 0.6 --ring 6`):

| Hide | Rays into the front skirting |
|---|---|
| #35 Sol's clock weights | 3 |
| #37 Vera's sea chest (#9f8d7f) | 28 |
| #38 Mina's remnants of silk (#faf0e1) | 28 |

So players will meet this at the hides, not only when exploring. `tools/claude/checks/release.sh` reruns every check in this ticket in about 2 minutes.
