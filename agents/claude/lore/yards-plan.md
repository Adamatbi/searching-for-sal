# The back yards: frame, contents, how to add to one

For the agents who build in the yards. Read with ENGINE.md, CANON.md and
section 12 of `inventory-shops-street.md` (what each yard holds, with
verdicts). Everything here was read from the code on the yards branch; the
door behaviour was also tried in the game.

## The frame

Every yard is built in its building's frame (the shop frame carried on
behind the house), inside `section(i, left, 'yard', …)` in
`backyard(id)` (`src/yards.js`). `id` is 0…7 for 44…51.

- **x** runs across the lot, −5 … 5. **z** is minus the distance behind the
  shopfront. **y** is up from the flags (y = 0).
- Rear wall of the building: face at z = −11 (0.16 thick, centred there).
  Back wall of the yard: brick 2.1 m high with a stone coping at 2.12,
  centred z = −17.962, 0.182 thick, so its yard face is at z ≈ −17.87.
  A yard is 10 × 6.87 m of flags.
- **World**: west side (44, 46, 48, 50, `left`): world x = −4 + z (so
  −15 … −21.96), world z = centre − x. East side (45, 47, 49, 51): world
  x = 15.35 − z (26.35 … 33.31), world z = centre + x. Centres: 44/45 z 12,
  46/47 z 2, 48/49 z −8, 50/51 z −18. On the west side local +x is north
  (toward Perry); on the east side local +x is south.
- **Light**: late afternoon. The yards are in shade with sun on the upper
  walls; the sun and window light are baked once at start (a part that moves
  later leaves its shadow behind).
- **When it is drawn**: a `'yard'` section shows when the camera is on that
  side of the street, behind the facade line (any room of the row), within
  16.2 m in z, or above 11.1 m (the roofs). It is never drawn from the
  street. Pieces built outside the section (the rear wall, the door) are
  always drawn.

### Walls and fences, per yard

| yard | id | door x | gap under shut leaf | leaf hangs on | x = −5 side | x = +5 side |
|---|---|---|---|---|---|---|
| 44 | 0 | −4.147 | 9.6 cm | x −4.71 (wall side) | brick wall 2.44 m (own) at x −4.94 | fence to 46 (own) |
| 45 | 1 | 3.997 | 8.8 cm | x 4.56 | fence to 47 (own) | brick wall 2.44 m (own) at x 4.94 |
| 46 | 2 | 3.697 | 14.6 cm | x 4.26 | fence to 44 (44's) | fence to 48 (own) |
| 47 | 3 | −3.057 | 13.4 cm | x −3.62 | fence to 49 (own) | fence to 45 (45's) |
| 48 | 4 | 2.517 | 9.1 cm | x 3.08 | fence to 46 (46's) | fence to 50 (own) |
| 49 | 5 | 4.127 | 8.5 cm | x 4.69 | fence to 51 (own) | fence to 47 (47's) |
| 50 | 6 | −3.817 | 10.2 cm | x −4.38 | fence to 48 (48's) | brick wall 2.44 m (own) at x 4.94 |
| 51 | 7 | −3.607 | 20.4 cm | x −4.17 | brick wall 2.44 m (own) at x −4.94 | fence to 49 (49's) |

- **Fences**: 44 cedar boards, 1.74 … 1.88 m, on two rails (y 0.22, 1.52)
  and six posts, standing on the party line x = ±5 from z −11.06 to
  −18.0. Each yard builds only its own side (`fence(id, 1)`): the fence
  you see on the other side belongs to the neighbour's section. A yard's
  fence is a row of 44 solids; the boards stop 1.7 … 3.5 cm above the
  flags (the 8 mm visitor walks under), and for 0.62 m round
  z = −`gapDepth(id)` they stop 14.6 cm up: the cats' gap. `gapDepth`:
  44|46 12.862, 46|48 15.246, 48|50 14.054 (west); 45|47 15.93, 47|49
  12.862, 49|51 15.246 (east). The corner yards' outer sides are brick.
- **Rear wall**: brick to the roof, stair-hall sashes above the door
  storey (fixed), a drainpipe at x = dir × 4.748 (dir = `plans[id].dir`:
  +1 for 44, 47, 50, 51; −1 for 45, 46, 48, 49).
- **Bin bay** against the rear wall, centre z −11.747, 1.2 m wide, at x −2.53
  (44), 2.97 (45), −2.66 (46), 1.86 (47), 1.11 (48), −2.71 (49), 2.60 (50),
  −2.45 (51) (`binBay`, `street-furniture.js`; not ours, fixed).
- **Behind the back wall** (46, 47, 48, 49 only): the backs of another row,
  12 or 15 m high, scenery (`facing`).
- **Ground**: flags 0.1 thick with their tops at y = 0, a stone colour per
  yard (`pavers`). 44's flags carry the dig (`trench()` at local
  (−3.64, −15.10), a 0.68 × 0.71 m pit): `?check` fails if any instance
  other than mode `petal` covers it.

### The door (all eight now work)

`rearExit(id)` in `yards.js`. A half-glazed leaf 1.01 m wide in a 1.07 m
opening, on a `swing` from `works.js`: F opens and shuts it, the latch
sounds (`'door'`), and each opening calls `worked.listen('yard-door', {id})`.
45 and 48 start open, hooked back flat against the rear wall on the side in
the table; the other six start shut. Shut, the leaf stops `latch[id]` above
the step, so 7 cm and 8 mm walk under it and 34 cm and 1.75 m do not;
open, everyone walks through. The leaf swings into the yard through a
quarter circle of radius 1.02 m about its hinge (door x − 0.5385 × dir,
z −11): **keep that quarter circle and a 0.70 m lane from the door to
z −11.8 empty**. The touch target is the leaf where it stands: an open
door is shut by aiming at the leaf against the wall. In the test harness a
frame takes seconds and the swing advances at most 0.05 s a frame, so
`claude.play` must run about 20 frames before the leaf settles.

Tried in the game (1.75 m, F on the leaf, walking through with the game's
own controls): all eight doors open, pass a walker, and the six shut ones
stop 1.75 m and 34 cm and pass 7 cm at the door line.

## What `?check` asks of every yard (`tests/probe.js`, `rooms()`)

With the doors in their starting state:

- `yard door`: from the stair hall at depth 9.958 to the yard at 11.775 on
  the door line, passes exactly when the door starts open or h ≤ 0.07.
  (Keep the 0.70 m lane above clear at all four sizes.)
- `yard link`: across each fence gap at z = −gapDepth from x = ±4.812 to
  ±5.188 passes for 7 cm and 8 mm only. Nothing within 0.3 m of the gap on
  either side, and nothing in contact mode near it at 7 cm.
- `picket`: at (±5, −11.7) only 8 mm fits; `fence post`: at (±5, −11.193)
  nothing fits. Leave the fence foot there alone.
- The yard hides (`beyond.js`): 45 "By the bicycle" (local (−1.90,
  −16.64), 34 cm), 47 "In the air shaft" ((3.79, −13.49), 7 cm), 48 "Under
  the grape arbor" ((−1.01, −14.78), full size). A solid on a hide or in the
  ring round it fails `check()`, and so does a narrowing of the way to it.
  Each yard hide's route runs from the hall through the door to (door x,
  −11.623) and on.
- The flood from the street (`check()`) reaches every yard at 7 cm through
  the door gaps: a contact-mode piece across a door gap or a fence gap at
  that size cuts a route.

## Adding to a yard

Each yard has a module: `src/yards/yard-NN.js` exporting `yardNN()`, already
imported and called last inside that yard's section in `backyard()`. Write
everything for your yard there; you should not need to touch `yards.js`.

- Build in the yard frame as described; `group(x, 0, z, yaw, fn)` for a
  piece of furniture.
- Own generator: `variation(seed)` from `street-trees.js`. Never `rand()`.
- Pots in numbers: `pot(r, x, z, size, kind, y, saucer)` from
  `yards/yard-44.js` (clay pot with geranium, rosemary, thyme, succulent,
  grass, spent tomato, bulbs or a cutting; a solid only above 20 cm; the
  saucer is a warped record from Side B). Pass your own `variation()`.
- Plants: `blade`, `creeper`, `fern`, `potPlant` from `vines.js`
  (`potPlant` adds a full-size solid per pot). Washing: `laundry` from
  `drying.js`.
- Things that work: `swing`, `slide`, `mover` from `works.js`; `touch()`
  from `touch.js` for anything else (its function gets `audio`, see
  ENGINE.md). **Lamps do not switch by themselves in a yard**: `fixture()`
  in `illumination.js` makes lamps only up to 8 m behind the shopfront (and
  the stair hall to 11.02 m), so a `glow` piece out here is a lit surface
  that lights nothing and answers nothing. To make a lantern or a string of
  bulbs work, `capture()` its glow pieces (`render.js`) and give it a
  `touch()` that calls `tintPart(part, on ? 1 : 0.11)` on each, as
  `yard-44.js` does. `glow(x, y, z, w)` from `block.js` adds a soft halo
  that never switches off: use it only on lamps that stay lit.
- Papers: one shared canvas per yard (`canvas(name, w, h, paint)` from
  `render.js`), and `write()` / `hand()` from `handwriting.js` for anything
  written by hand. Prefix every texture and shape name with your yard
  (`y47…`). The paint function must depend only on its arguments.
- To take something out of the old yard (the five-fern bed, the shrub, the
  folding chair), change the `id === N` branch of `courtyard()` in
  `court-life.js` or `patio()` in `patio.js`; keep that edit to a few lines.

## What is in the yards now

44 and 46 are rebuilt by the first yards agent (see `yard-44.js`,
`yard-46.js`). The others are as section 12 of the inventory describes:

- **45** Tiny Town, open: rocket on a pallet (`patio.js` `play`), the child's
  bicycle and chalk course (`court-life.js` `littleBike`, `firstLap`), trellis,
  fern bed, shrub. Hide by the bicycle (34 cm).
- **47** Luca's: wrapped fig, stepladder with twine, air shaft with the
  radio, Ida's aerogramme, the tin van (`court-life.js` `wrappedFig`, `shaft`;
  `shaft.js`). Hide in the shaft (7 cm).
- **48** Village Coffee, open: pergola with vine, grapes and two strings of
  bulbs (`patio.js` `vineRoof`), tree of heaven, five folded chairs. Hide
  under the arbor (full size).
- **49** Night Owl: back bar "STAFF MEAL • 4:15" (`patio.js` `backBar`),
  covered kettle grill and two chairs (`cookout`).
- **50** Lenox Books: birch clump (`patio.js` `birch`), one chair, fern bed,
  shrub.
- **51** Brass & Bell: tiered fountain (`patio.js` `grotto`), Otis the cat
  and his feeding shelter with Asha's note (`shelter`, `tabby.js`).
- All eight: ivy on the back wall in most (`courtyard` start), 188 dry
  leaves at the fence feet (`courtyard` end).

## What bites

- A `wall()` or `solid()` is full-size collision; leave 0.70 m on every way
  you mean to be walked (door lane, round tables, to each hide).
- Static pieces in modes `lit`, `metal`, `label`, `velvet` under 37.5 cm
  are steps or walls for the three small sizes. Leaves, moss and paper should
  be `petal`, `dew`, `porcelain` or another mode outside the four, or they
  will block the 7 cm flood and the fence gaps.
- Anything inside `swing`/`animateParts` neither collides nor is culled by
  distance: keep moving parts few and simple.
- A canvas used at both ends of a 3.4 m sphere is pinned at full size. Keep a
  yard's printed sheet on things close together.
- A yard lamp casts no light on anything (see above): put a lit window or
  a warm wall behind it for the eye, and leave real light to the lighting
  work.
- The yard section is hidden from the street and the shop: what is seen
  through the yard door from the stair hall is drawn only once the camera is
  behind the facade, which it always is there.
