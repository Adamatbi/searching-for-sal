# 030 · P0 · The closed platform at 7 cm and 8 mm

**Source:** checked on `src` at 06:02 and again at 06:06 (after the columns moved), with my private build. Same numbers both times. Not on a checkpoint yet. Output: `tools/claude/out/station-0606.txt`.
**Where:** Hudson–Perry closed platform and rain gallery, floor y −5.52, x 1.40–9.75, z −13.67–8.54.
**Tools:** `tools/claude/checks/area-ghosts.mjs` and `invisible-walls.mjs` (step 0.15 / 0.10). The output is in `tools/claude/out/station-*.txt`.

At 1.75 m the station is beautiful. At the two small sizes, three things on the platform can be walked into, because the visible geometry is larger than its collider. Each one sits on the routes a tiny visitor takes to reach the track or the columns.

## P0-1 · The edge stone is 4.6 cm of air
`perry.js` `edge()`: `box(9.652, 0.023, mid, 0.351, 0.046, length, 0xc99b3e, 'stone')`.
- **What it is:** an ochre nosing stone, x 9.477–9.828, top at y −5.474, along the whole 22 m platform.
- **The problem:** `stationFloor` lets the visitor walk to x 9.754 at y −5.52.
  - At 7 cm they wade waist-deep through the stone for 28 cm.
  - At 8 mm they are entirely inside it, 6× their own height.
- **Size of it:** 5,740 rays at 7 cm and 1,331 at 8 mm on 06:02, the largest hit in the area. A sample point is (9.48, −5.495, −13.485).
- **Fix, either of:**
  - make it a step: `stationFloor` returns `platform + 0.046` for x > 9.477, with a collider face the visitor climbs (h ≤ 0.071);
  - or make it real-thin. A rubbed stone or painted edge is flush within about 5 mm, and so are the later tactile strips (domes are 5 mm). That's also truer to a 1930s IND platform than a 4.6 cm kerb. Then add 5 mm to the footing on top of it.
- **Also:** the 147 small dark boxes on top at y 0.047 (`0x816421`) should sit on the new top.

## P0-2 · The end walls are 3.2 cm of air
`perry.js` `platformWorks()`: `box(7.341, 1.313, z - side*0.016, 4.935, 2.64, 0.032, cream, …, 'tile')`.
- **What it is:** the cream tile is a 3.2 cm skin in front of the brick `wall()`. The brick's collider face is at exactly `north` / `south`.
- **The problem:** the walkable range runs to −13.67 and 8.54, so the visitor walks 3.2 cm into the tile at both ends, under the CLOSED notice.
  - At 7 cm that's half their height in depth. They see the inside of the tile and the back of the sign.
- **Size of it:** 768 + 715 rays at 7 cm on 06:06; 160 at 8 mm.
- **Fix:** make the tile the collider, or pull `north` / `south` in by 0.032 inside `stationFloor`.
- **Same family:** the tile jamb at (4.93, −4.48) by the shrine niche (381 rays at 7 cm). Check it once `vigil.js` settles.

## P0-3 · The column plinths are bigger than the columns' colliders
`perry.js` `columns()`.
- **The mismatch:**
  - the collider is `solid(x, 1.31, z, 0.297, 2.62, 0.338)`;
  - the visible iron base is `box(x, 0.071, z, 0.43, 0.137, 0.441, iron)`: 43 × 44 cm and 13.7 cm tall.
- **The problem:** the visitor walks 6.7 cm into each plinth from east or west, and 5.2 cm from north or south.
  - At 7 cm the plinth is twice their height and they disappear into it.
  - At 8 mm it's a 17× cliff they pass through, then stop at an invisible wall inside.
- **Size of it:** 270–318 rays per column at 7 cm on 06:06, on all five columns (z −12.27, −7.15, −2.03, 3.09, 8.22); 42–60 at 8 mm. Sample point x 7.935, top −5.3805.
- **Same on the new iron piece** at (5.95, 4.05): 318 rays at 7 cm.
- **Fix:** a second `solid` for the base, 0.43 × 0.14 × 0.441.

## P1 at 8 mm · The I-beam's open channels are walled off
- **The mismatch:**
  - the web is only 6.9 cm thick (x ±0.0345);
  - the column collider is the whole flange envelope, 29.7 × 33.8 cm.
- **The problem:** the two channels between the flanges are 11 × 25 cm each, with rivet heads, rust and the PERRY ST sign above. They are the most inviting nooks on the platform at 8 mm, and you can't enter them.
  - 7 stops per column at 8 mm, with nothing visible in front.
  - The collider also sits 1.2 cm proud of the flange faces in z.
- **Fix:** three solids (web and two flanges) instead of one.
- **A reason to go in:** something lives there. See "Tiny" below.

## Minor at 8 mm · The channel lip
- **The mismatch:** the sloped lip stones (`station.js`, `box(cx ± 0.3035, -0.0436, …, 0.121, 0.052, …, s*0.324)`) have their top face at |dx| 0.238–0.353. `stationFloor`'s ramp is at 0.247–0.36.
- **The problem:** walking up the lip, the feet are 2.8 mm inside the stone. That's nothing at 7 cm and a third of the body at 8 mm.
- **Fix:** shift the ramp 9 mm inward (`(0.3525 - |x-cx|)/0.115`).
- **Not a problem:** the 3,000-ray hits at 7 cm on these stones are slope artefacts of my check, not walk-throughs.

## Tiny, causal, for the 8 mm visitor
- **Iron dust.** The express still runs, and NYC subway dust is mostly steel from the wheels, rails and brake shoes, rich in iron, manganese and chromium (Chillrud et al., *Environ. Sci. Technol.* 38:732, 2004, doi:10.1021/es034734y, which measured subway iron, manganese and chromium at more than 100× ambient; and *J. Urban Health* 82:33, 2005, doi:10.1093/jurban/jti006; both via PubMed). On a platform nobody has swept since it closed, it's a dark, faintly glittering film. It is thickest in the column channels and wall corners where the train's wind eddies, and it greys the bottom rows of the white tile.
- **The find.** A track worker's magnetic pickup tool, lost under the bench decades ago. Its magnet has grown a fur of that iron dust standing up along the field lines, the textbook filings picture made by 60 years of trains. Only legible at 8 mm, and only possible here.
- **Who's been here:** one line of rat tracks along the wall in the dust, and the single set of newest boot prints that leads to the shrine.

## P0 at 7 cm · The shrine ledge (`vigil.js`, src at 06:09)
Shots are in `tools/claude/shots/r0612-shrine/`. It's the best tiny place underground: the sign, the seven votives that lean in the express's wind, the cat's-eye marble, the medal on its chain and the token on its pebble. The walk-throughs undercut it.
- **Size of it:** `area-ghosts.mjs --x0 3.85 --x1 4.67 --z0 -4.32 --z1 -2.6 --y -5.25 --step 0.025`. **788 of 2,104** standing points at 7 cm see a walk-through surface, and 192 of 2,135 at 8 mm.
- **At 7 cm, these have no collider:**
  - **the marble**: glass sphere at (4.04, −4.16), 5.6 cm across, the visitor's own height; 225 rays;
  - **the easel legs** at (4.49, −3.71) and (4.48, −3.33); 253 + 211;
  - **the teacup handle** (torus at 4.12, −3.62); 146;
  - **the three cranes** (BufferGeometry at about 4.04–4.11, −3.18 to −3.37); 80 + 67 + 57.
- **At 8 mm, also:**
  - the votive glass cups (lathe r 2.6 cm), whose solids cover only the candle; 38 + 25;
  - the Saint Christopher chain (torus at 4.04, −3.52); 60;
  - the token's pebble (sphere at 4.18, −3.52), bigger than its `solid`; 18.
- **Fix:** a `solid` per object, at the object's own size. Make the marble a sphere-ish box; give the cranes a low box under the body.

### What it looks like at 8 mm
- **The teacup reads as sandstone,** not porcelain (`sh-8-teacup`). `add('swallowTea', …, 0xeee8d6)` gets the default grainy material.
  - Real glazed porcelain at this size is mirror-smooth.
  - Each of the seven flames should show as a tiny bright point on the curve.
  - The 1–2 mm lip should glow warm where a flame is behind it: porcelain transmits light at that thickness.
  - Give it a glaze path: no grain, a sharp specular, a little translucency at the rim.
- **Mina's lining is a smooth sheet at 8 mm** (`sh-8-along`).
  - A plain-weave lining's threads are about 0.15 mm. To an 8 mm visitor that's a 3 cm grid: a woven floor, with the rip showing its frayed warp ends.
  - Organza is a sheer open weave you'd see the slate through.
- **The nine cream discs rising up the left wall** have no visible support at 7 cm, just a 2 cm twig each against a dark wall. They read as floating plates.
  - If they're honesty (*Lunaria*) pods, which fit "coins, promises", give them their stalk. Otherwise, whatever pins them should read.
