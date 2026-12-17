# Engine notes: the parts outside render / main / touch / illumination / weather / photography / lens / geography

Read from the working tree on 17 Dec 2026, 17:25 UTC: HEAD `04e3f9b` plus uncommitted edits to `src/render.js` (1622 lines), `main.js` (1116), `sound.js` (581), `life.js`, `landings.js` (691), `saddles.js`, `illumination.js`, `touch.js`, `visibility.js` and the new `src/works.js`. Line numbers in those files drift while they are being edited, so every citation also names the symbol. All other files cited were unmodified. Nothing here was verified by running the game; where a conclusion is an inference it says so.

Paths are relative to `src/` unless they start with `tests/`, `notes/` or `docs/`.

## 0. Facts that cut across everything

- **Build order** (`main.js` `init` stages, :1045–1086): `preload` → `block` → `shops` → street (`street`, `litter`, `pigeons`, `furnishSidewalk`) → `underways`, `stationWorks`, **`indexBlock()`** → `finish()` → `warm()` (shader compile, then `sunlight()`) → `atmosphere`, `reflections`, `animateStreet`, `wire`, `lastSteps`, `streetScale`. Everything that must collide, be instanced or cast baked light has to exist before `indexBlock()`/`finish()`.
- **Baked once, at start** (and again only on `webglcontextrestored`, `render.js:1546`): sun shadow map 2560² (`render.js:464`, `sunlight()` :1522), window light map (`daylight.js:54`), five floor AO canvases drawn from `solids` and one `detailAO` drawn from `contact()` calls (`finish()` :1409–1458), the 384² street cube map taken from (5.6, 1.81, −0.2) (`reflections()` :1532), the `solids` cell index (`main.js:156`), fine-contact buckets, perch cells, the remembered floor surfaces. A part that moves later does not move its shadow, its window shadow, its AO blob or its reflection.
- **`rand()` is one global LCG** (`render.js:27–31`, seed 355). Any new `rand()` call in a build path shifts every random placement built after it (litter, leaves, pebbles, anything `rand`-placed). New content should carry its own generator (examples: `hash()` in `ground-life.js:88`, `rng` seeded per tile in `grains.js:42`, `generator(s)` in `masonry.js:15`). `canvas()` paint functions also draw from `rand()`; `draw()` saves and restores the seed around `readNearby` (:1563–1565).
- **Two flat global name spaces**: `shapes[kind]` and `textures[name]`. A second `canvas(name…)` or `shapes.x =` with an existing name silently replaces the first, for every instance, because `finish()` resolves both at the end (`render.js:1463–1464`).
- **Clocks.** `draw(clock)` (`main.js:759`) feeds `animateParts` poses and the shader `time` uniform with the *city clock*: it advances by `dt * cityRate(stature)` (`time.js:5`: 1 at 1.75 m, 0.72 at 0.34, 0.45 at 0.07, 0.28 at 8 mm) and stops when the menu's "Street motion" is Off (`main.js:743`, :863). Mechanisms that answer a touch in real time read `performance.now()` instead (`payphone.js:198`, `timepieces.js:45`, `curios.js:190`, `pier-match.js:221`).
- **What `add()` does behind your back** (`render.js:391–440`):
  - a static `box` taller than 0.5 m, unrotated about x/z, whose top is within 2 mm of a storey line (`floors = [0, 4.1, 7.25, 10.4, 13.55]`) is shortened by 24 mm (:397–406). `solid()` is not adjusted;
  - a `plane`/`box` within 6 cm of y = 0, wider than 7.8 m, at x < −7 or x > 19, with map `wood` or `floor-*`, has its mode forced to `'slab'` (:407–414), which cuts the eight letter-box holes;
  - `mode === 'glow'` passes through `fixture(e)` (`illumination.js:16`): inside a room (depth 0.28–8 m, 0.51 m to 3.73/3.01 m above the storey floor, larger than 6 cm) it becomes a real lamp in that room's row; a row lights with its eight strongest lamps only (`writeRow`, :44–51);
  - kind `clod`, and `ball` in mode `dew`, register loose soil for the dig (`dig.js:24`);
  - static pieces register fine contacts (section 2) and flat floors (section 3). Pieces built inside `animateParts`, or in a `'stairs'` section, do not register contacts (:415); pieces inside `animateParts` do not register floors (:416).
- `wall(x,y,z,w,h,d,c,map)` (`render.js:443`) = `box` + `solid`, and switches a plain map to `limewash` when `h > 1.94` or both `w, d > 2.33`.

## 1. Visibility and detail culling

Three independent mechanisms. All three only apply to pieces made with `add()`.

### 1.1 Rooms (`section()` `render.js:237`, `draw()` :1578–1615)

A batch belongs to the section that was open when it was added. Per frame a whole section's meshes are shown or hidden:

| section level | shown when |
|---|---|
| `'local'`, `'train'` | camera underground: `y < −0.222`, or `y < 1.96` within 2.16 m of a grate; the train also needs `−49 < express(t) < 128` |
| `'below'` | `camera.y < 0.25` |
| `'post'` | `camera.y < 0.13` and (more than 5 m inside a building, or `camera.y < −0.131`) |
| `'deck'` | `camera.y > 11.12` and within 35.1 m in z |
| `'yard'` | same side of the street, and (inside by 0.12 m or above 11.1 m), and (within 16.2 m in z or above 11.1 m) |
| `'stairs'` | camera in that building; or above 11.6 m on that side within 17.1 m; or the facade box test below |
| `'shop'`, `'home'`, 1–3 | camera in that building and within that storey's height ±0.1 m; **or** (camera on the other side of the street, or less than 0.2 m inside its own facade) and the section's facade box (`front`: ±0.2 m × ±5 m × storey height) is in the view frustum |

So from inside a room, every other room on the same side of the street is not drawn at all. A piece added outside any section (`current == null`) is always drawn and also gets layer 1 (:1465–1466: no room, or `'deck'`, or mode `frontage`; never kind `pebble` or mode `vitrine`), which puts it into the street mirror cameras (`mirrors.js:131`).

Each batch is also frustum-culled by three.js on the bounding sphere of all its instances (`computeBoundingSphere`, :1481), except moving batches and modes `crown`, `tenement`, `curtainwall` (`frustumCulled = false`, :1474, :1480).

### 1.2 Size against distance (`visibility.js`)

`distanceGroups(mesh, kind, mode, moving, room)` (:25), called for every batch outside the train (`render.js:1484`):

- returns without doing anything for modes `crown, tenement, curtainwall, ledge, slab, ground` (:26). Those batches are always drawn whole.
- **moving batches get no distance cull** (`limits = null`, :31). They only swap to a coarse shape when one exists.
- for a static batch it stores per instance the world centre and an *extent* `r = 0.691·w + 0.309·b`, `w` the largest and `b` the middle of the three world dimensions (:44–48). Mode `glow` uses `2.5·w + 0.309·b`, so lamps survive about 3.6 times farther.
- coarse shapes (`alternate`, :14): `ball` → 6×4 sphere, `pole` and `hub` → 8-sided, `seed` → icosahedron, `twig` → 4-sided, `ring0.xxx` → 4×12 torus. No other kind has one.

`sort(g, p, pixels)` (:66) is a three-way partition of the instance buffer in place (matrix, colour, limits and any `userData.tags` handle swap together):

```js
if (d > (0.61 + pixels * r) ** 2) { flip(i, --end); continue; }          // :118  not drawn by the eye
if (d < (0.58 + r * pixels * 0.081) ** 2) coarseEnough = false;          // :124  keep the fine shape
if (d < (0.23 + 41 * r) ** 2) flip(i++, front++);                        // :125  also drawn in mirrors
```

`pixels = max(246, H / (2·tan(fov/2)) · 0.58)` (:134), `H` the drawing-buffer height. At 1080 px and the 66° lens `pixels` = 482: a piece is dropped when its extent projects under about 1.7 px.

| extent `r` | eye stops drawing beyond | mirrors stop beyond |
|---|---|---|
| 0.5 mm | 0.85 m | 0.25 m |
| 1 mm | 1.09 m | 0.27 m |
| 5 mm | 3.0 m | 0.44 m |
| 1 cm | 5.4 m | 0.64 m |
| 5 cm | 24.7 m | 2.3 m |
| 10 cm | 48.8 m | 4.3 m |
| 1 m | always (far plane 460) | 41 m |

Zooming narrows `fov`, raises `pixels` and so keeps small pieces farther. A long thin piece counts by its length: a 30 cm hair-thin wire has `r` ≈ 0.21 m and is kept to 100 m.

Upper-storey rooms (`sill = floors[layer]`, set for levels ≥ 1; `null` for shops and service levels, `render.js:252`) get one more test when the camera is more than 0.8 m out in the street (:79, :107–116): an instance more than 0.34 m behind the facade is dropped unless the sight line to it crosses the facade between `sill + 0.43` and `sill + 2.56`, with a margin of `0.417 + 1.26·r`.

The partition is redone for *all* groups only after the camera has moved more than √0.106 = 0.33 m, or `pixels` changed (:135). Each frame then runs `reflectedDetail` (count = mirror prefix, coarse shape) → `mirrors.refresh` → `eyeDetail` (count = eye prefix, coarse shape if no visible instance is close) → camera pass → `allDetail` (full count and true shape, so ray casts and the checks see everything) (`render.js:1617–1621`).

### 1.3 Prints (`prints.js`)

- `shelve(texture, mesh, redraw)` (:7), called from `finish()` for every static batch whose map is not `grain, pool, white, shellStripe, menu` (`render.js:1482–1483`). Ignores canvases under 11 800 px² and live ones (no `redraw`). A batch sphere wider than 3.4 m pins the sheet at full size for good (`wide = hold = true`, :26).
- `trimDistant()` (:42) at the end of `finish()` shrinks every other sheet to 0.36× (0.247× when over 68 000 px²).
- `readNearby(eye, reading)` (:48), first thing in `draw()`: a sheet is repainted at full size when the eye, or the point a zoomed view looks at, is within `min(2.3·R, 2.9) + (0.89 | 1.3 if over 520 000 px²)` of a batch that uses it, and shrunk again 0.84 m farther out. At most 7 repaints a frame.

### 1.4 What an author must do so thousands of mm-scale pieces cost nothing from far away

1. Make them static `add()` instances (not inside `animateParts`), inside the room's `section()`.
2. One instance per small thing. Do not weld a scatter into one custom shape, and do not stretch one instance across the scatter: the cull is per instance by its own extent.
3. Stay off modes `ground`, `slab`, `ledge`, `crown`, `tenement`, `curtainwall` (never culled).
4. Reuse an existing (kind, map, mode) in that section. The batch key is `kind:map:mode:section:moving` (`render.js:417`); each new key is one more draw call in every pass that sees the room. `'white'` plus a tint costs nothing extra. A new *mode* is a new shader program compiled in `warm()`.
5. Prefer `ball`, `pole`, `twig`, `seed`, `hub`, `ring()` where the shape allows: they have coarse versions.
6. Decide whether the piece should collide (section 2). A static `box`/`ball`/`pole`/… in mode `lit`, `metal` or `label` near a floor becomes an obstacle or a step for the three small sizes whether you meant it or not.

What remains when culled: 92 bytes an instance (16-float matrix, 3-float colour, 4-float limits) and its share of the O(n) partition every 0.33 m of travel. No vertex work.

## 2. Fine collision and footing

Sizes: `heights = [1.75, 0.34, 0.07, 0.008]` (`main.js:68`). Body radius `0.157·h`. Eye at `0.923·h`.

### 2.1 The chain (`main.js:289–327`)

```js
floorAt = excavation(x,z,from,h) ?? basementFloor(x,z,from,h) ?? underfoot(x,z,from,h)
          ?? surfaceAt(x, z, from, h, elevation(x, z, from));      // + markHeight on the road when h < 0.11
footing = fineFooting(x, z, floorAt, h);
fits(x, z, h, from):  y = footing;  finite(y) && |y − from| ≤ 0.161 && attic/roof rules
                      && fineFits(x, z, y, h, base)
                      && no solid with  x±r, z±r overlap  and  max.y > y + 0.002  and  min.y < y + h
```

- `solids` are world-space `Box3` (`solid()` `render.js:384`; a rotated box becomes its fat bounding box), indexed once into 1 m cells with a 0.31 m margin by `indexBlock()` (`main.js:156`). A solid whose underside is at or above `y + h` is overhead and does not block: a table carcass modelled as a raised solid is automatically a crawl space. A solid is never a floor.
- Nobody steps up or down more than 16.1 cm in one move. Stairs are `elevation()`.
- Changing `box.min.y` of an indexed solid at run time works (the cells hold the same object); `works.js` hides a rest that way (`hidden = 1e9`, :21). A solid created after `indexBlock()` is never tested.

### 2.2 Fine contacts (`contact.js`)

`registerContact(kind, mode, e)` (:20), called by `add()` with the world matrix:

- nothing inside `profiledSurface(draw)` (:13);
- kind `sack` is replaced by four stacked cylinders (:22–41);
- mode must be `lit`, `metal`, `velvet` or `label` (:42). (`velvet` is not used as a mode anywhere; it is a map name.)
- kind must be box-like (`box, upholstery, cushion, quilt, round:*`), ellipsoid (`ball, jewel, bead, pebble`) or cylinder (`cap, round, slim, tenon, pole, twig`) (:43–56). Custom shapes never collide.
- centre inside y −0.123…14.54, x −22.6…33.9, z −23.8…17.5 (:60); bounding half-sizes: `min(ex, ez) ≥ 1.32 mm`, `max(ex, ez) ≤ 1.266 m`, `0.82 mm ≤ ey ≤ 1.28 m` (:64); smallest scale ≥ 1.1 mm (:77);
- `ground = stockHeight(x, z, y, floor)` (:67): the storey floor (−0.12 on the road), or the top of a registered perch under the piece when the piece sits on it. Kept only if its underside is no more than 37.5 cm above that ground, no more than 9.2 cm below it, and its top at least 1.16 mm above it (:72). Things on a table that has no registered top are therefore not contacts at all.
- stored with its true shape (box, ellipsoid, cylinder; taper for `cap`/`twig`; tilt) in 25 cm bins, padded 5.4 cm, per storey (:97–105).

`limit(h) = min(0.048, 0.0048 + 0.232·h)` (:175): 4.8 cm at 0.34 m, 2.1 cm at 7 cm, 6.7 mm at 8 mm.

- `fineFooting(x, z, y, h)` (:176), `h ≤ 0.34` only: raises `y` to the top of any contact under the point whose top is within `limit(h)` of it. The 8 mm visitor gets a 3.95 mm toe patch on pieces thinner than 8 mm (:187).
- `fineFits(x, z, y, h, base)` (:194), `h ≤ 0.34` only: false when a contact overlaps the body cylinder anywhere between `base + limit(h)` and `y + h`.

At 1.75 m contacts are ignored altogether.

### 2.3 Perches (`perches.js`)

`surfaceAt(x, z, from, h, base)` (:97) runs every perch registered in that 1 m cell; each has a `sample(u, v, base, from, h)` in the prop's own axes, returning `undefined` (no opinion), `NaN` (cannot be here) or a floor height. Not consulted when `base < −0.122`. All take `o` = a world point (`point(x, y, z)`) and `axis` = the world point one local unit along the prop's width (`point(x + 1, y, z)`); rotation and scale come from the pair (`local`, :7).

| call | who can stand on it | notes |
|---|---|---|
| `handhold(name, o, axis, width, depth, height, round=false, side=0, overhang=0)` :138 | `h ≤ 0.071`; others get `NaN` once level with the top | a flat top at `o.y + height`; `o.y` must be within 2.3 cm of the floor under it. Registers a pull-up: foot at `(side, depth/2 + 0.054 + overhang)`, landing at `(side, depth/2 − 0.054)`. Also gives `stockHeight` a top, so things lying on it become contacts. |
| `ledge(o, axis, width, depth, rise, circular=false)` :52 | `h ≤ 0.071` | a raised part on a support whose top is within 3.4 mm of `o.y`; a wall (`NaN`) when the step exceeds `max(1.45·h, 8.4 mm)` |
| `terrain(o, axis, w, d, height)` :185 | every size | `height(u, v, from − o.y, h)` returns the height above `o.y`; applies where the floor is within 7.7 cm of `o.y` |
| `workshop(o, axis, width, depth, height, side, span, length, via)` :67 | `h ≤ 0.071` | a bench top with a ramp of `length` leading up one side |
| `liftedSheet(o, axis, width, depth, rise)` :39 | `h ≤ 0.071`; the 8 mm visitor walks under the curl | curled paper |
| `filmPath(o, axis)` :195, `band(o, axis, r, i)` :209 | `h ≤ 0.071` | a film strip, a rubber band |

`pullUp(pos, feet, yaw, h, fits)` (:154) offers "Climb *name*" / "Climb down" to `h ≤ 0.071` within 18.4 cm of the foot (12.8 cm sideways), facing it, with both ends and the walk to the foot clear.

Users of `handhold` (pattern to copy): `dwelling.js:288`, `kiosk.js:532`, `lenox.js:318`, `luca.js:429`, `owl.js:350`, `pavement-cafe.js:349`, `payphone.js:230`, `pier-match.js:93`, `paper.js:23`, `homes/bijou.js:290`. Users of `terrain`: `number45.js:31` (toy stairs), `saddles.js` (door saddles). Users of `profiledSurface`: `underways.js:391`, `bakeshop.js:30`, `number45.js:390`, `station.js:404`, `workbench.js:65`.

### 2.4 Climbs (`climb.js`)

`ladderControl(button)` (:36) returns `{approach, engage, cancel, travel, crossing, mast, fit, active}`. `approach(p, feet, yaw, h, fits, other)` (:57) looks, in this order, for:

1. a roof tank ladder: `ladders` (:8) is derived from `tanks` in `eaves.js:6`; only when standing on the roof;
2. `serviceMast` (`curb.js:28`), `h < 0.071` at street level;
3. `cellarLadder(p, feet, h)` (`subgrade.js:70`), which first asks `service(p, y, h)` (`survey.js:83`): post hatch (8 mm), the grates, the rail cable, the shrine; then the bakery pavement-light ladder and `bakerySteps`;
4. `pullUp(...)`, **only if no touch target is in reach** (`other` is `withinReach(eye)?.title`, `main.js:490`; `climb.js:74`).

There is no general "declare a ladder" call. A climb is a route object `{first, upper: [x, z, y], lower: [x, z, y], up, name, fit?}`; `scramble()` (:91) plays it in `0.43 + 1.16·rise` seconds. `passage(p, y, upper, lower, descend, ascend, range, rise)` (`survey.js:59`, private) builds one. `fit` is the height the way needs: when it is smaller than the visitor, the way is offered only if a visitor of that size could walk to its foot (`openWalk`, :19), and `use()` shrinks the visitor before the climb (`main.js:623–629`, `climb.fit`).

`use()` order (`main.js:619`): `climb.engage()` → `tag()` → `activate()` (touch targets).

### 2.5 Ways underground

| way | floor function | entry |
|---|---|---|
| letter boxes, eight shops | `underfoot(x, z, from, h)` `conduit.js:31` | walk in at 8 mm only (`h ≤ 0.012`). Slot at depth `slot = 7.235 … end = 7.466` from the facade, at `stops[id]` along z, half-width `lip(d)` (:28); ramp to `invert = −0.155`; the tube at `track = 7.547`; branches at `crossing = −3.46` down to `feederY = −0.327`. The hole in the floor is a shader `discard` (`#ifdef SLAB`, `render.js:597–602`) on the auto-`slab` floor, 2 mm wider than `lip(d)`. Geometry: `underways.js` (`tube` :283, `exchange` :316, `underways` :385, sections of level `'post'`). |
| street grates → station | `stationFloor` `survey.js:31` via `basementFloor` `subgrade.js:60` | `service()` passages at `grates` (`survey.js:9`), `platform = −5.52`; from below any size gets "Shrink and climb to Hudson" (`wayUp`, :70, `fit: 0.07`) |
| bakery cellar | `bakeryFloor` `subgrade.js:42`, `cellarFloor = −2.68` | pavement-light ladder at `bakeryHole` (:5), 7 cm and smaller |
| the dig | `excavation` `dig.js:42` | walk down the cut at 7 cm and smaller; `NaN` for bigger |
| roofs | `roofProfile` `eaves.js:25`, `safeRoof` :58, `fitsAttic` :83 | stairs; tank ladders |
| yards | `gardenHeight` `garden-height.js:29` | through `elevation()` |

`footstep.js` `stepMotion(land, reduced)` (:4) is only the view bob and the footfall trigger (`audio.land`).

### 2.6 What to do

- **(a) Solid at full size.** `solid(x, y, z, w, h, d)` in the group's frame, or `wall()`. Before `indexBlock()`. Keep it axis-aligned or accept the fat box. On any tested route leave a 0.70 m gap (body 0.55 m plus the 0.15 m flood grid; section 9).
- **(b) Solid for 7 cm or 8 mm.** Nothing to call: a static piece of a listed kind in mode `lit`, `metal` or `label`, with its underside within 37.5 cm of the floor (or of a `handhold` top), blocks any small visitor it rises above by more than `limit(h)`, and is a step below that. A custom shape needs a plain `box`/`pole` of the same colour inside it to collide. To keep a small ornament from colliding, give it a mode outside the three (for instance `porcelain`, `alloy`, `petal`, `dew`) or build it inside `profiledSurface`.
- **(c) Walkable on top.** For 0.34 m and below, a run of contacts each no more than `limit(h)` higher than the last is already a staircase. A top higher than that: `handhold()` (two smallest sizes; adds the climb), `ledge()` for a raised part on it, `terrain()` for a shaped surface at any size. At 1.75 m only `elevation()` and `terrain()` make floors.
- **(d) A ladder or a way into a small space.** Up onto furniture: `handhold()`; the rise may be large, but `?check` gives a climb 2.8 s, about 2.0 m (section 9). Under furniture: lift the solid so `min.y ≥` the visitor's height and keep legs as their own small solids or contacts. Under paper: `liftedSheet()`. Below the street, or a climb for the large sizes: a new branch returning a route object in `service()`/`cellarLadder()` and, if the floor is new, a floor function chained into `floorAt` (`main.js:289`); a hole in a rendered floor needs either modelled edges or a shader discard like `SLAB`.
- A touch target placed at a table edge suppresses the pull-up prompt there while it is in reach.

## 3. Surface detail systems

Four layers, nearest last.

1. **Shader relief, no geometry.** `closeSurface` (`relief.js:117`) runs for modes `lit, ground, slab, tar, shingles` when `stock > 0 && dist < 1.54 && pass == 0`. `stock(map)` (:108): 6 rugs (`woven|carpet|cloth|tartan|persian|jazzrug|runner|irisFloor` prefixes), 1 `wood`/`floor-oak`, 2 `road`, 3 `humus`, 4 `stone` and every other `floor-*`, 5 `limewash`, else 0. It reads `reliefMap`, a 512² four-channel height texture built by `surfaces(renderer)` (:6). The main shader adds two more octaves of `grain` under 19 cm (`render.js:718–737`). `leavesOfPaper` (:194) is the `paper` mode: two-sided sheet, fibres, back light. A new floor material gets close relief by naming its map so `stock()` classes it, or by adding a line to `stock()`.
2. **Authored static scatter**: ordinary `add()` instances at millimetre size, culled by section 1.2. Examples: `sweepings.js` (`bluestone`: a carved flag, `shapes.devonian` :24, 227 pebbles, walking ants), `october.js` (`shapes.basil` :31, `cotto` :86, `daffodil` :183, `fareScrap` :416, `paperBoat` :481, `runoff` :488, mode `rainpool`), `soil.js` (`shape(name, pos, uv, ix)` :11 → `sedge`, `mulch`, `sett0–2`), `moss.js` (`shapes.silverMoss` :9, mode `bryum`), `lint.js` (a nest on the roof: `ribbons(name, colour, draw)` :10 → `floss0–3`, `roost0–5`; `shapes.shaftFeather` :70), `striping.js` (road paint).
3. **`grains.js` `streetScale()`** (:9), returned closure called each frame as `updateDetails(feet)` (`main.js:1079`, :754). Three dynamic batches made directly (not through `add()`, so no culling, no collision): `pebble` 5000, `chip` 1000, `reed` 1300 (`shapes.spear`, mode `petal`) (:34–36). Active when the eye is under 0.56 m above the feet and `feet > −0.15` (:95). Rebuilt when the eye changes metre cell or storey: 7 × 7 one-metre tiles, each seeded from `(i, j, level)` (:42), 16 pebbles a tile indoors and 85 outdoors, radius 0.5–6.2 mm, laid at `elevation(x, z, level)` (:50); skipped behind the back wall (`depth > 7.75`, :52) and outdoors on upper levels. Outdoors on the ground, clover and grass in the slab joints (:70–90).
4. **`ground-life.js` `groundLife()`** (:111), called from the same closure. Only at 8 mm: `active = p.y − feet < 0.0125 && feet >= −0.127 && p.y − feet > 0` (:390). Rebuilt when the eye changes 2.5 cm cell or level (:399–405). Eight dynamic batches (:146–153): `flint` 6600, `chip` 4100, `disc` 431, `pearl` 643, `curl` 80 (mode `scatter`), `tuft` 7120 (`pile`), `ant` 176 and `leg` 505 (`forager`). Extra instances beyond a capacity are dropped silently (:137).
   - `rememberSurface(kind, map, mode, e)` (:19), called by `add()` for static pieces: remembers flat `plane`/`box` tops at least 12.8 × 11.9 cm and 0.068 m², classed by name: rug prefixes → rug; `bathCatalogue`, `floor-azulejo`, `floor-check` → tile; `wood`, `floor-oak` → oak; mode `ground` → tar if map `road`, else slate; mode `tar` → roof; `stone`, `granite` → slate; `humus` → soil. `layer(x, z, y)` (:60) returns the topmost remembered surface within −7…+11 mm of `y`.
   - `ground(x, z, feet)` (:76): road → `−0.12 + markHeight`; sidewalk → `elevation(x, z, 0)`; indoors → `elevation(x, z, feet)` when the feet are within 3.8 cm of the storey floor, otherwise the remembered surface at that height or `NaN` (so grit also grows on table tops and shelves that are remembered).
   - *Finds*: one per 10 cm cell with probability 0.51, within 0.332 m, where `|y − feet| < 0.028` (:411–426), drawn by `found(x, y, z, class, t)` (:257). Oak, tile, rug: a hair (`t < 0.147`), an earring back (`bauble`, < 0.23), a broken crumb (< 0.58), else a lint cloud. Slate: an ant colony (`t < 0.205`, :316), a dark grit spiral (< 0.553), else a husked seed. Tar and roof: a tyre shaving with sand. Soil: nothing. Where no surface is remembered the class defaults to oak indoors and slate outdoors (:421), which is why ant colonies also turn up on tree-pit earth.
   - *Grit*: every 1 cm cell within 0.218 m, where `|ground − feet| ≤ 0.039` (:428–436): 1 grain on rug, 2 on oak, 3 elsewhere, coloured from `rubble[class]` (:95); on oak, rug and tile 14 % are hairs (`bent`).
   - Rug: `pile(rug, X, Z)` (:357) stands the rug's own tufts up round the camera.
   - `atAnkle` (:484), spliced into the vertex shader: shrinks every instance to nothing between 13.6 and 19.6 cm from the camera (pile: 3.1–5.1 cm, and bends it away from the eye).

**Adding a new kind of tiny thing.**
- Somewhere particular: build it with `add()` at true size in the room's section. It is culled by size and collides if its kind and mode say so.
- Everywhere on one kind of floor, at 8 mm: a new `t` range in the matching branch of `found()`, drawn with the put-functions `flint, chip, disc, pearl, curl, bent(x, y, z, len, yaw, turn, n, thick, colour, arch)`; random numbers only from `r()` (seeded per cell at :415), never `rand()`. A new floor class needs a line in `rememberSurface`, a `rubble[]` palette and a `found()` branch.
- Visible from 7 cm and 34 cm as well: `tile()` in `grains.js`.
- A new shape for either: a new dynamic batch through `make(geometry, capacity, mode)` (`ground-life.js:123`) or `batch(geo, capacity, map, style)` (`grains.js:18`).

## 4. Material modes, maps, shapes

### 4.1 How a mode becomes a look

`material(map, mode = 'lit', service = null)` (`render.js:1370`): one `ShaderMaterial` for each (map, mode, service) (:1462). `defines: { [mode.toUpperCase()]: 1, INK, TRAIN }` (:1400). `side: DoubleSide` always. Sections of level `'local'` and `'train'` use `passageFragment` (`transit-light.js:14`) instead of the main fragment shader. Transparent and without depth write: `glass, powder, bottleglass, prism, engineOil, gearOil, auto, scar, haze, lightgap, projected, wired, glaze, vitrine, frontage` (:1373–1386); additive: `haze, lightgap, projected`. An unknown mode string compiles as plain `lit` minus the `closeSurface` relief, at the price of a program of its own.

`pass`: 0 the camera, 1 the wet-road mirror, 2 the upright mirrors (`mirrors.js:132`). `baking`: the two depth bakes.

### 4.2 Every mode

Main shader (`render.js` unless noted). "Cube" = one `streetscape` lookup. "Mirror" = reads a planar reflection target.

| mode | look | cost and side effects |
|---|---|---|
| `lit` (default) | sun, sky, room light, AO, grain; close relief by `stock(map)` | baseline. Collides (small sizes). |
| `metal` | fresnel, sun glint, synthetic room reflections indoors, cube above 0.25 m (:1273–1317) | cube. Collides. No grit layer. |
| `label` | lit like a sign: `mix(.9, 1.17, shade)` whatever the room light (:964) | Collides. Both faces drawn. |
| `sign` | same light; **back face discarded** (:603) | does not collide |
| `alloy` | polished: sky bands, cube when outdoors (:1203) | cube |
| `porcelain` | glaze: cube by fresnel, sun point (:1107) | cube |
| `glow` | self-lit `(1.32, 1.15, .94)`, no AO, no film curve (:960) | becomes a lamp (section 0); kept 3.6× farther by the cull |
| `neon` / `relay` | emissive × (1.71, 1.33, 1.17), front face only; `relay` drops out for 0.42 s every 9.17 s (:967) | early return |
| `lantern` | street-lamp lens, filament by `lanternPower` (:953) | front face only |
| `display` | emissive screen, scan lines, cube by fresnel (:687) | cube; early return |
| `crosswalk` | signal head from a 4×4 atlas on a 49 s cycle (:677) | early return |
| `cinema` | 24 fps film from a 4×4 atlas with weave and scratches (:989) | early return |
| `fire` | procedural flame, discards outside the tongue (:1019) | opaque, early return |
| `projected` | additive dust column of the Bijou beam, 12-step integral (:977) | additive; room-specific constants |
| `haze`, `lightgap` | additive glow planes; `lightgap` is the line of light under a shut door (:581) | additive, pass 0 only |
| `scar` | unlit transparent decal, texture as is (:576) | pass 0 only |
| `glass` | grey-blue tint, sun streak, cube outdoors (:1267) | flagged transparent but alpha 1 |
| `frontage` | shop-window glass with the real mirror image of the street (:1042) | mirror; on layer 1; skipped in bakes |
| `vitrine` | display-case glass, glints only (:1067) | transparent; skipped in bakes and mirrors' layer 1 |
| `glaze` / `wired` | skylight glass, plain / wired (:929) | transparent |
| `bottleglass`, `prism` | coloured bottle; violet vault-light glass with cube (:1150, :1161) | transparent |
| `powder` | alpha-textured dusting, front face only (:651, :1363) | transparent |
| `silvered` | a mirror: real image within 2.63 m of the nearest `lookingGlass` (`mirrors.js:10`), else flat grey (:1029) | mirror |
| `dew` | wet highlight + cube by rim (:1183) | cube; `ball` in this mode is loose soil |
| `rainpool` | rippled puddle, cube + wet-road mirror (:1191) | cube + mirror |
| `petal`, `leaf`, `sprig`, `linen` | translucent in back light; `leaf`, `sprig`, `linen` sway in the vertex shader (:519–531, :936–952) | — |
| `fur` | rim light, pore mottling (:940) | — |
| `paper` | `leavesOfPaper` (`relief.js:194`) | — |
| `edition`, `silverprint`, `teststrip` | one cell of an atlas (10×10, 4×4, 6 steps); **the cell number travels in the colour's blue channel** (:613–627) | front face only for the first two; tint is not applied |
| `chalk` | chalk on the yard paving at 45, breaks at joints (:642) | world-specific constants |
| `ground` | pavement and road: damp, puddles with the wet-road mirror, oil, road paint (`asphalt.js:48`) (:1113) | mirror; never culled; discarded in pass 1 |
| `striping` | thermoplastic line with glass beads (:1235) | — |
| `tar` | roof felt (`bitumen.js:19`) | discarded in pass 1 |
| `shingles` | slate courses (:877) | — |
| `slab` | set by `add()`; a floor with the letter-box holes (:597) | never culled |
| `bryum`, `gossamer` | moss cushion; spider silk, discarded beyond 3.5 m (:1170, :1165) | — |
| `enamel`, `auto`, `mirror` | car paint, car glass, car mirror, reflecting the street canyon (`clearcoat.js:3–64`) | cube; `auto` transparent |
| `engineOil`, `gearOil` | iridescent drip slick with a ring every 5.8 / 4.73 s (`clearcoat.js:66`) | transparent decal |
| `sidewall`, `vinyl` | tyre rubber; seat vinyl (:1228, :1260) | — |
| `coal` | anthracite sheen, cellar only (`below-light.js:54`) | — |
| `city`, `ledge`, `crown`, `tenement`, `curtainwall` | the skyline (`horizon.js:8`, :17); the last three are refitted into the back of the depth range | never culled; skipped in bakes (`city`, `ledge`) |
| `scatter`, `forager`, `pile` | ground-life batches (`ground-life.js:484`) | — |
| `tile`, `vault`, `stream`, `silk`, `glazed`, `flame` | station shader only (`transit-light.js:77–118`, :217) | meaningless above ground |

Not modes: `STEAM` (`life.js` particle material), `CABBIE` (`tailoring.js:14`, Sal's cloth), `INK`, `TRAIN`.

Light that is not a mode: several lamps are constants in the shader keyed to world coordinates (Tiny Town bulbs :1076, the oven ember at (21.307, 0.09, −2.293) :1087, the television :1092, three "micro" lamps :853). A prop moved away from those coordinates loses its light.

### 4.3 Maps and `tiling`

- Default map `'white'` (2×2). `'limewash'` is the same texture under a name that gives stock 5. `'grain'` is the 512² noise every shader reads.
- Art maps loaded by `preload()` (`render.js:179`): `brick, citizens, faces, flowers, leaves, market, neighbours, road, sal, salFace, sky, stone, wood` (`brick, stone, road, wood` repeat).
- Everything else is a `canvas(name, w, h, paint, repeat, pixels, live, ink)` (:45) or `lettering(name, w, h, paper, print, paint, pixels)` (:144, one byte a texel, two ink colours, define `INK`). Area budget by name unless `pixels` is given (:53–68): `floor-*` 310 000, `edition*` 29 500, `note-*` 22 900, `binding*` 17 500, wider than 4:1 54 000, else 37 000 px²; small print is then grown (:95–110).
- `tiling` uniform (:1396): `{brick: 0.38, wood: 0.67, granite: 5.7, road: 0.21, stone: 0.5}[map] || bondScale[map] || 0`, `bondScale` (`masonry.js:5`) = `saloonTin, oldTin` 1/0.61; `fieldRed, tapestry, flemish, lime, ashlar` 1/2.4; `fishScale` 1/1.92. When non-zero the texture is laid in **world space**, in repeats per metre, by the dominant axis (:611, :629): the instance's own UVs are ignored and the pattern runs unbroken across pieces. Zero means the shape's UVs, stretched over the instance. `wood` (0.67) also switches on plank fibres and, on storey floors, drawn board joints (:701–713); a non-zero tiling adds bump relief within 9 m (:724).

### 4.4 Every shape registration

Base (`render.js:268`): `box, plane, ball (12×8), pebble (icosahedron), pole (14), twig (0.32/0.5 taper, 7), cap (same taper, 20)`.

Direct, `shapes.name =` (name:line):

- `archaeology.js`: shard:316, clod:390, spoil:408
- `bakeshop.js`: amethyst:36, ovenMouth:198
- `change.js`: minted:128, faceDie:135
- `court-life.js`: shortChalk:101, rind:256, grillCover:691
- `curios.js`: surveyDisc:253
- `drivetrain.js`: spring:17, baffle:19
- `facades.js`: pediment:374, cheek:375
- `fascia.js`: reflector:57, optical:61
- `flowers.js`: petal:33, spear:34
- `groceries.js`: wrapLabel:190
- `high-life.js`: heapedCloth:33, byrne:82
- `homes/bijou.js`: projection:113
- `homes/family.js`: pinked:224
- `homes/fortyeight.js`: unwound:323
- `homes/interiors.js`: throwWool:281
- `homes/plumbing.js`: shaveMirror:324, marbleSlab:404
- `horizon.js`: tankCap:250 (`??=`; also `skyline.js:54`, `towers.js:192`, same shape)
- `interiors.js`: ovenDome:339, jewel:340, round:341, slim:342, handle:343, upholstery:344, **frond:1329**
- `lint.js`: shaftFeather:70
- `livery.js`: freshener:417
- `market-day.js`: sugarPumpkin:27
- `moss.js`: silverMoss:9
- `movement.js`: turnedCase:103
- `municipal.js`: cutEdges:159, hollowIron:294, curlHandbill:354, lanternGlass:389
- `october.js`: basil:31, cotto:86, daffodil:183, fareScrap:416, paperBoat:481, runoff:488
- `owl.js`: bassBody:83, ride:587
- `paper.js`: paperCurl:15
- `pavement-cafe.js`: cupEar:86, cortadoSlip:144, muffler:425
- `payphone.js`: subwayToken:58, armored:135
- `pigeons.js`: bill:139, plume:140
- `riders.js`: overcoat:218
- `saddles.js`: wornMarble:117, dustBall:141
- `shaft.js`: tinVan:129
- `shellbank.js`: oysterValve:8, header:102, filmOfRain:218
- `shop-life.js`: sack:189
- `side-b.js`: plectrum:490
- `station.js`: barrel:223, vaultPortal:351
- `street-cars.js`: rod:284, hub:285, nut:286
- `street-furniture.js`: dome:353, cityCap:456
- `street-gardens.js`: whorl:70, mantle:124, toadstool:414, fungusStem:464, elytra:577, **frond:776**
- `street-secrets.js`: cutting:125, seed:136
- `street-trees.js`: planeLeaf:140, lastShoot:141, bough:142
- `street.js`: trunk:116, chain:142, cast:143, hydrantDrive:190
- `suites.js`: foresail:137, tenon:138, blade:156, bead:161, appliance:162, quilt:163, loop:164, swanNeck:165, turned:166, fruit:167
- `sweepings.js`: devonian:24
- `tabby.js`: tipped:285, pinna:286
- `timepieces.js`: pyramidTempo:168, bellGlass:199, counterBell:428
- `towers.js`: turret:258, prismEnd:303
- `toyroom.js`: turnedDoll:188, gaff:228
- `upstairs.js`: cushion:57, drape:74
- `vigil.js`: paperBird:246

Through a helper, `shapes[name] =` (line of the assignment; names as passed):

- `render.js:461` `ring()`: `'ring' + (t / r).toFixed(3)`
- `edges.js:27`: `'round:' + a + ':' + b + ':' + c + ':' + edge` (rounded boxes; collide as boxes)
- `archaeology.js:27` `vessel`: umbrellaInk, chemist, stoneware
- `cinders.js:111` `carbon`: anthracite0–4
- `coachwork.js:107` `bake`: `'shell-' + key + type`
- `drying.js:108` `shape`: hungShirt, hungCloth
- `homes/fortyeight.js:72` `loft`: celloCase; also keys `'bias' + n` (:122), `'sloper' + j` (:333)
- `homes/plumbing.js:98` `profile`: `'closet' + which` and names held in variables (`foot, loop, cover, basin, under, name`)
- `homes/river.js:40` `surface`: racingHull, yachtDeck, jib, pennant; `:46` `cable`: `'strake' + v`, `'coil' + k`, `'ropeEnd' + k`, whipping, whitespool, `'becket' + s`
- `horizon.js:135` `form`: oneWorld, yards
- `horology.js:148`: swanR, swanL
- `kiosk.js:294`: `'bundling' + k`
- `life.js:14`: cupped, rolled
- `lint.js:30` `ribbons`: floss0–3, roost0–5
- `livery.js:53` `film`: `'decal-' +` stamp*, violation, fares*
- `luca.js:153`: `'slice' + variant`
- `movement.js:81` `ratchet`: `'cog' + teeth`
- `municipal.js:152` `arc`: LIBERTY, UNITED STATES OF AMERICA, ONE DIME, E PLURIBUS UNUM, ironFoot, ironThroat, ironRim
- `pavement-cafe.js:28` `profile`: demi, saucer, ashBasin, spoon
- `saddles.js:190`: dumplings99, dumplings26
- `soil.js:11` `shape`: sedge, mulch, sett0–2
- `street-cars.js:49` `surface`: bonnet, flank, lip, `'windows' | 'sideglass' | 'roof' + suffix`, wheelTub, belly; `:96`: `'cab-' + key + s`
- `street-furniture.js:326`: `'ramp' + side + k`
- `tabby.js:162` `pelt`/`coat`: barnCoat, tomFace and others passed by name
- `timepieces.js:316` `gear`: `'greatWheel' + n`
- `vigil.js:29` `lathe`: swallowTea, oliveGreen, lostBell; `:251` `'paperBird' + j`
- `vines.js:66`: cordate, lanceolate, figLeaf
- `wheels.js:9` `spun`: tyre, rimBead, boss; `:64`: `'forged' + style` (0–4)

**Existing clash:** `shapes.frond` is assigned unconditionally twice, with different geometry: `interiors.js:1329` (shop palms, used at :1348) and `street-gardens.js:776` (used at :518). Whichever runs second draws both.

## 5. Animation

### 5.1 `animateParts`

```js
export function animateParts(x, y, z, pose, build, radius = 22)      // render.js:281, returns the mechanism
```

Every `add()` inside `build()` goes into a *moving* batch and is remembered with its rest matrix. Each frame `windClocks(time)` (:303) runs `pose(m, time)` with `m` reset to identity; the pose writes a transform **about the pivot (x, y, z) in the group's frame**, and every part gets `pivot · m · pivot⁻¹ · rest`. Rules read from the code:

- skipped when the pivot is farther than `radius` from the eye (the parts stay where the last pose left them), and for a `'train'` section unless the eye is below −0.25 m and within 24 m of `express(time)`;
- `pose` returning `true` puts the mechanism to sleep (`m.asleep`); whoever works it next must set `asleep = false`;
- one mechanism, one rigid transform. An articulated thing is several mechanisms (the tabby is four);
- moving parts: no fine contacts, no remembered floor, no distance cull, no frustum cull, and their baked shadow stays at the rest pose;
- `time` is the city clock (section 0).
- `capture(build)` (:324) returns handles `{mesh, i, rgb}` for pieces added inside it; `tintPart(part, gain)` (:331), `boundsOf(parts)` (:340). Handles stay valid through the distance partition (`visibility.js:84–92`).

### 5.2 Every use (file:line, enclosing function, what moves, radius; 22 when not given)

Clocks and instruments
- `clockpost.js:99` `sidewalkClock`: three hands through `hands(m, t, period)` (`time.js:22`; period 43200, 3600, 60).
- `facades.js:329` `cornice`: facade clock hands.
- `interiors.js:1001`, `:1018` `clock`: wall clock hour/minute, second hand.
- `homes/ruth.js:154` `alarm`; `homes/hall.js:117` `locket` (r 2); `homes/afterwork.js:697` hands (r 9), `:717` pendulum (r 11); `timepieces.js:115` `chronometer` hands (r 6), `:362` `skeleton` hands (r 13), `:277` `regulator` pendulum, `:174` `metronome` (r 11), `:323` `gear` wheels (r 15); `horology.js:250`, `:266` `weights`: chains stretch and weights fall (r 9, 22), `:306` `tallCase` gridiron pendulum; `homes/afterwork.js:495` `repair`: a train of gears (r 6).
- `side-b.js:329` `hiFi`: meter needles (r 7). `post-houses.js:365` `cafe`: a gauge needle following `mailTime` (r 4). `livery.js:308` `taximeter`: the fare readout (r 16).

Worked by touch (real time, `performance.now()`)
- `payphone.js:194` `keys`: a key dips (r 1.55). `ivories.js:165`, `:200` `upright`: piano key and hammer (r 6, 4.45). `timepieces.js:40` `serviceBell`: plunger (r 6). `timepieces.js:70` `cuckoo`: the bird comes out. `curios.js:185` `onBicycle`: bell lever (r 3). `pier-match.js:216` `board`: a chess piece lifts and slides (r 6).
- `works.js:79` `mover` (uncommitted): doors, drawers, switches; on the city clock.

Rotating things
- `interiors.js:494` `records`: turntable at 3.49 rad/s. `post-houses.js:63` `shopDisc`: a disc at 1.57 rad/s (r 4). `shop-life.js:291` `toys`: a spinning top. `headhouse.js:233` `turbine`: roof ventilator. `homes/bijou.js:40` `reel`: projector reels (r 7). `homes/friday.js:36` `birthday`: six arms round a post, each at its own rate (r 5).
- `interiors.js:787`, `:797` `toys` and `number45.js:229`, `:240` `wheel` (r 4): Ferris wheels; spokes rotate, each car is translated round the rim so it stays upright.

Things that sway, drip, flicker
- `toyroom.js:280` `puppet` (r 8), `:426` `balloon`; `livery.js:419` `fir` air freshener (r 7); `post-houses.js:384` `night`: hanging strings shiver (r 4); `october.js:123` `pot`: basil stalks (r 5); `october.js:502` `skiff`: paper boat rocks (r 6); `saddles.js:294` `saddle`: dust ball rocks under a door (r 1.31); `street-gardens.js:201` `snail`: eye stalks.
- `drivetrain.js:67` `leak`: an oil drop falls (r 4); `towers.js:81` `leak`: tank drip; `patio.js:320` `grotto`: fountain drops; `station.js:179` `descent`: drips (r 9).
- `vigil.js:162` `votives`: candle flames (r 8); `:376` `toll` (r 15) and `:92` `porcelain` (r 5) tremble; `station.js:98` `catchBasin` (r 4) and `perry.js:632` `damp` (r 17) are stirred by `surge(t)` (`survey.js:133`) when the train passes.
- `shopfronts.js:470` `owl`: the sign blinks. `homes/bijou.js:144`: 34 dust motes in the projector beam (r 5).

Animals
- `pigeons.js:84` `bird`: head and neck peck (two dips and a glance); five birds; bodies never move.
- `loft.js:273`, `:278`, `:292` `returnFlight`: one pigeon flies a spline circuit, hops and settles; body and two wings as three mechanisms sharing `move()` (r 86).
- `tabby.js:242` head turns to a visitor within 2 m; `:369`, `:384` eyelids and pupils; `:400` tail (all r 12). `groceries.js:621` `biscuit`: a cat breathes (scale y, r 12), `:652` ears twitch (r 8). `homes/bijou.js:311` `cat` breathes (r 4).
- `street-gardens.js:690`, `:719` `nectar`: a bee, body and wings, on the path `fly`. `market-day.js:212` `wasp`: wings (r 2). `homes/prints.js:301` `seedling`: one gnat (r 3). `ballooning.js:19` `crawl`: beetles shuttle along a seam and turn round at each end (r 3.8). `shellbank.js:201` `collembolan`: a springtail jumps (r 2.7). `riders.js:454` `person`: a rider waves (r 125).
- **`sweepings.js:59` `bluestone`: 31 ants walk** (r 2.4), see 5.5.

Transport
- `toyroom.js:473` `train`: five cars round an ellipse, `a = t·0.533 − 0.361·j`, heading from the tangent (r 16). `underways.js:257` `express`: the pneumatic capsule, `capsuleZ(side, t)` (`conduit.js:112`) (r 21).

### 5.3 Animation that is not `animateParts`

- Vertex shader: `linen`, `sprig`, `leaf` sway (`render.js:519–531`); `forager` wobble (5.5).
- Fragment shader, from `time`: `fire`, `cinema`, `crosswalk`, `relay`, oil slicks, `rainpool`, puddle rings, the television's spill.
- Whole sections: the train's meshes get `position.z = express(t)` (`render.js:1588`).
- `T.Points`: street dust, window motes, close glints (section 8); `particleLayer` lamp halos and 22 steam particles moved in their own vertex shader (`life.js:172`).
- Falling leaves: one `InstancedMesh` of 123 planes rewritten each frame (`life.js:240–297`; 38 under reduced motion).
- Live canvases: the television (`homes/channel.js:215` `tv`, redrawn by `bulletin(t, p)` :208 at 18 fps when the viewer is near), the taximeter.

### 5.4 People

- `characters.js`: each person is a `T.Group` joint tree (root → body scaled 1/1750, modelled in millimetres → spine → torso → head; shoulder → elbow → hand; legs), one merged mesh a joint. They are **not** in the batch system: no sections, no distance groups. `person(map, h, x, y, z)` (:270). `updatePeople(t, crowdTime)` (:476) poses actors (`pose` :354) and neighbours (`animateNeighbor` :854). Two-link IK `reach` (:485). Activities: `write` :614, `breakTime` :656, `puzzle` :697, `read` :734, `walk` :762.
- `spawnNeighbors()` (:943): Writer (0), Smoke break (1), Evening edition (2), Shopping (3), Commuter (4), Runner (5), Manny Ortiz (7); Sal is 6.
- `errands.js`: `plans` (:5) for ids 3–5, stages `[x, z, yaw, pause, gesture, ...via]` joined by Catmull-Rom curves; speeds 0.96, 1.21, 2.14 m/s (:47); `errand(id, t)` (:59) → `{x, z, heading, drive, action, gesture, stop, meters}`. `walk()` takes the gait phase from `meters` and side-steps the visitor by up to 0.59 m unless `blocked()` (:846).
- People run on `characterTime` (`main.js:744`), the city clock except after a win.
- `life.js` `animateStreet()` (:234) returns `(t, peopleTime, animate)`: traffic (`crossings()`), rider faces, leaves, `updatePeople`, the dust cloud.

### 5.5 The ants

**Bobbing ants** are the colonies of `ground-life.js`, slate-class find `t < 0.205` (:316). `ants(x, y, z, yaw)` (:218) lays a ring of 78 sand grains, a dark disc for the hole, and six ants in a rough line through the hole:

```js
for (let i = 0; i < 6; i++) {
  let along = (i - 2) * 0.0121 + r() * 0.003,
    side = 0.0059 * sin(i * 0.881);
  trailingAnt(x + along * cos(yaw) + side * sin(yaw), y, z - along * sin(yaw) + side * cos(yaw),
              yaw - 0.379 * cos(i * 0.881), i === 1 || i === 5);          // :234–244
}
```

`trailingAnt` (:179) builds each ant from 4–5 `ant` spheres and 18 `leg` boxes, all separate instances of mode `forager`. Their only motion is in the vertex shader (`atAnkle`, :495–502):

```glsl
float radius=1.-smoothstep(.136,.196,distXZ);
#ifdef FORAGER
 P.x+=.0035*sin(time*5.28+P.z*15.);
 P.z+=.004*sin(.73+time*4.26+P.x*16.);
 P.y+=.000069*sin(time*64.+P.x*219.);
#endif
P=m[3].xyz+(P-m[3].xyz)*radius;
```

Why it reads as bobbing in circles: every vertex is pushed ±3.5 mm in x at 5.28 rad/s and ±4 mm in z at 4.26 rad/s. The phase terms (`P.z*15.`, `P.x*16.`) change by 0.05 rad over a 3.4 mm ant, so the whole ant slides as a rigid body round a Lissajous loop wider than its own length, centred on the point where it was built. Nothing moves it along its heading, the heading (`yaw − 0.379·cos(…)`) is fixed in the instance matrix, the legs are rigid, and the 0.07 mm term is only a shiver. The colony is also rebuilt, not advanced, each time the eye crosses a 2.5 cm cell, and the same `time` phase applies to all six. At 8 mm `time` runs at 0.28, so a loop takes about 4 s.

**Walking ants already exist** in `sweepings.js:55–100`: 31 `animateParts` rigs on the carved bluestone flag.

```js
const path = (x, v) => 0.1083 * v - 0.163 * x - 0.084 * cos(3 * x) - 0.013 * cos(12 * x);
const at = (x, s) => [x, ridge(x, path(x, s)) + 0.00054, path(x, s)];
(m, age) => {
  const u = sign * (((age * 0.031 + t * 1.88) % 1.88) - 0.94);
  const [x, y, z] = at(u, sign);
  const a = Math.atan2(path(x - 0.001, sign) - path(x + 0.001, sign), 0.002) + (sign < 0 ? pi : 0);
  m.makeTranslation(x, y - at(0, sign)[1] + 0.000057 * sin(age * 48), z - path(0, sign))
   .multiply(R.makeRotationY(a + 0.067 * sin(age * 8 + k)));
}
```

Position is a function of time along a curve, heading is the curve's tangent, the wrap at ±0.94 m is the "endless stream". Legs do not step there either.

**Fix for the colonies**, two workable routes:

1. *On the CPU, inside `groundLife`'s closure.* While building, record for each ant the index ranges of its parts in the `ant` and `leg` batches, their rest matrices, the hole, and a distance `s0` along a trail. Each frame (the closure needs the clock passed in from `main.js:754` through `grains.js:93`) set `s = (s0 − v·t) mod L`, place the ant at `hole − s·dir` plus a small sideways meander, turn it to the tangent, and for the last 4 mm pitch it down, sink it and scale it to nothing. Wrapping at `L` ≥ 0.2 m makes the far end invisible for free, because `atAnkle` already shrinks everything beyond 19.6 cm. About 140 matrices a colony a frame. Delete the three `FORAGER` displacement lines, or keep only the shiver.
2. *In the shader.* Give the `ant` and `leg` geometries one instanced attribute `vec4 march = (antCentre.xz, s0, trailYaw)`, declare it above `main()` under `#ifdef FORAGER`, and replace the three lines with a translation along the trail by `s0 − mod(s0 − v·time, L)`, a rotation about the ant's centre, and the dive near `s = 0`.

Capacity: `ant` 176 and `leg` 505 instances hold six and a half colonies of bodies but only four and a half of legs (26 and 108 a colony); more ants need bigger batches (:152–153).

## 6. Sound (`sound.js`)

### 6.1 Public API

`soundscape()` (:8) returns (:433):

| method | use |
|---|---|
| `listen(p, feet, speed, yaw, t, animate)` | once a frame (`main.js:745`); remixes at most every 37 ms; `speed` = city rate, repitches every voice |
| `heard()` | what is audible now, loudest first, for a field note |
| `piano(midi)` | `ivories.js:219` |
| `bytes()` | decoded sample bytes, for `?budget` |
| `toggle()`, `pause(state)` | sound on/off (creates the `AudioContext` on first use); suspend |
| `depth(n)` | the size index, for the reverb and filter |
| `land(force)` | footfall, from `stepMotion` |
| `hand(kind = 'door', opening = true)` | **uncommitted.** Dry one-shots built from synthetic samples (`knock` :89, `creak` :105): kinds `switch, locked, door, cupboard, drawer, fridge, lid, paper, cloth, glass, metal, ding, thud, key`, anything else a small tock |
| `travel(up)` | the brushed tone of a size change |
| `buzzer(index)` | `landings.js` door buzzers |
| `bicycle()` | `curios.js:202` |
| `keypad(row, column, calling)` | `payphone.js:210` |
| `receipt()` | `livery.js:334` |
| `counter(twice)` | `timepieces.js:59` |
| `win()` | |

A touch handler is called as `use(audio, notify)` (`touch.js:80` `activate`), `audio` being this object. **Not found:** any public way to play one of the *recordings*, or any sound at a position, from a handler. `start()` is private. Handlers have only the cues above, all non-positional. A positional one-shot needs a new method wrapping `start(key, space, volume, point, range, pitch)`.

### 6.2 Recordings and where each is used

`art/sound/*.mp3` are embedded by `build.mjs:39–42` as `window.field` and decoded in `init()` (:55). Sources and licences: `docs/field-recordings.md`; recipes: `scripts/sound.mjs`.

| file | used |
|---|---|
| `avenue` | bed, space `road`, 0.395 (:200) |
| `motors` | bed `road` 0.287 (:201); bed `duct` at pitch 0.46, heard only in the tubes and vault (:207) |
| `footsteps` | bed `cafe` at (−7.84, 1.4, −8.79) range 4.21 (:202); bed `telly` at (17.176, 11.356, 11.337) range 2.35 (:203) |
| `oven` | bed `pizza` and pops, 6.4 |
| `traffic` | a passing car every 26–44 s, `road` (:217) |
| `turn` | a car turning at either end of the block every 16–37 s (:218) |
| `wand` | milk steaming, `cafe`, every 26–57 s (:221) |
| `cup` | cup on saucer, `cafe`, every 10–27 s (:224) |
| `dove` | space `bird`, every 9–26 s, from the roof or either pavement (:230) |
| `wings` | `bird`: roof (:238) and when the visitor comes close to the pigeons |
| `drip` | `bird` at the tank (:240); space `water` underground (:243) |
| `local` | the train, space `train`, timed by `trainTime` (:264) |

Synthetic: `trio` (`trio.js`, rendered once) is the `radio` bed on the roof at (−6.578, 14.121, −16.743) and the `club` bed at (19.72, 1.16, −10.28); `tick`, `tock`, `landing`, `catch` and the new `snap`, `latch`, `wood`, `runners`, `leaf` (`impact` :128, `rush` :77); bells and chimes (`chime` :141, `ring` :163).

### 6.3 Declaring a positional sound

A loop is a row in `addBeds()` (:198), started by `listen()` as soon as its sample is decoded:

```js
[key, space, volume, point | null, range, pitch, loop, offset]
['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true],
```

An occasional one-shot is a line in `events()` (:216): `occasional(key, early, late, first, fn)` (:210) fires `fn` at a random interval of `early…late` seconds of *street time*, first after `first`; `fn` calls `start(key, space, volume, point, range, pitch)` (:174). Each voice is `source → lowpass → gain → panner → master`, with a send to the reverb.

### 6.4 The oven fire, exactly

```js
['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true],                 // :204, the looping bed
occasional('oven', 9.2, 14.1, 5.99, () =>
  start('oven', 'pizza', 0.2, [21.31, 1.7, -1.38], 2.5, rand(0.66, 1.02)),     // :227
);
```

One recording does both jobs: the bed loops it at 0.463 from the oven mouth with a 3.44 m range, and every 9.2–14.1 s a second copy of the *whole* cut is laid over it at 0.2, repitched 0.66–1.02, from a point 29 cm higher with a 2.5 m range. There is no separate crackle sample and no synthesis. The cut itself is `oven: [852107, 0.32, 7.97, 87, 7980, 0.681]` plus the `finish.oven` filter chain in `scripts/sound.mjs:22`, :33 (being reworked in the uncommitted edit).

### 6.5 How walls and floors muffle (`listen`, :335–428)

`depth = max(0, −4 − p.x, p.x − 15.35)`; `vault = feet < −0.404`; `pipe = below(p.x, feet)`; `roof = p.y > 13.49`; `room = clamp(depth / 2.98) · (1 − 0.68·clamp((depth − 10.502) / 1.438))`, 0 on the roof; `up = p.y > 3.94 && !roof`.

Distance: `gain /= 1 + (d / range)^2.88`, the vertical part of `d` weighted 1.21; pan from the bearing.

By `space`:

- `road`, `bird`: gain × `(1 − 0.741·room)`, × 0.74 upstairs, 0.698 on the roof, 0.041 underground; low-pass `15350 / (1 + room·(11 | 17 upstairs) + …)`, 263 Hz underground.
- `radio`: full on the roof, × 0.019 elsewhere. `train`, `duct`, `water`: by `vault`/`pipe`.
- **Any other space name is a room** (`cafe, telly, pizza, club, heirloom, watch`, or a new one; :391–421). With `storey(y) = y < 3.94 ? 0 : 1 + min(3, floor((y − 3.94) / 3.15))`, `house(z) = round((2 − z) / 10)`, and side of the street by `x < 5.675`:

| listener | gain × | low-pass |
|---|---|---|
| same house, same storey, inside | 1 | 12 900 Hz (`telly` 2510, `heirloom` 1527) |
| in the street, in front of that house (within 5.24 m in z) | 0.42 | 2060 |
| same house, another storey | 0.063 | 650 |
| next door, same side, same storey | 0.05 | 300 |
| any other house, across the street indoors, the tubes, the vault | 0.015 | 507 |

The model knows houses and storeys only. It has no partitions within a flat and no doors: a new room sound is muffled by its coordinates alone, and a `mover` door changes nothing.

`homes/channel.js` has no audio code. The television's sound is the `telly` bed above.

## 7. Daylight through windows (`daylight.js`)

### 7.1 Bake

- One target for both rows: 2304 × 1600, `RedFormat` colour plus `DepthTexture(…, UnsignedShortType)` (:22–23), nearest filtering (the `DepthTexture` default). Each row of buildings gets a 2304 × 800 viewport (:63).
- The "camera" is a sheared orthographic matrix a row (:25–51). With `d` = distance in from the facade, a point maps to the place on the glass plane its light came through: `u = (z − dz·d + 23) / 40`, `v = (y + dy·d) / 14` plus the row offset, depth `(d + 2.4) / 12` (`projectWindow`, :84–88). So a row's map covers 40 m of street by 14 m of height, from 2.4 m outside the glass to 9.6 m inside.
- `slope` (:14–18) is `[dz, dy]` a row. `roomSun = [0.806, 0.309, −0.504]` (`weather.js:12`) gives the west row (`sunward = 0`) `[0.6253, 0.3834]`: its glass takes the beam. The east row keeps `[0.18, 0.16]`, "a broad return from the lit fronts". `beamRow` (:20) is the GLSL test `P.x<0.`.
- `bake()` (:54) renders the whole scene twice with `baking = true`: fragments are alpha-tested and then written white (`render.js:656`), modes `city, ledge, vitrine, frontage, wired, glaze, auto, engineOil, gearOil, scar, lightgap, projected, powder` discard, and so does anything beyond |z + 3| > 21.91. Shop glass does not block; sashes, awnings, furniture and people-less geometry do. Called once from `sunlight()`.

### 7.2 Sampling

`openPane(p, normal, incidence, depth)` (:93–108), used by `interiorLight` (`illumination.js:135`):

```glsl
if(depth<.01||depth>7.94||p.y>13.48||p.y<-.002||incidence<.001)return 0.;
vec3 uvw=projectWindow(p+normal*(.012+.013*(1.-incidence)));
...
float r=(p.x<0.)==true?1.21+.43*depth:6.+4.2*depth;            // beam row : other row, in texels
float t=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
for(int i=0;i<9;i++){
  vec2 d=disk*(sqrt(float(i)+.38)*r*.333)/vec2(2304.,1600.);
  a+=step(uvw.z-.0013,texture(daylight,uvw.xy+d).r);
  disk=mat2(-.737,.675,-.675,-.737)*disk;
}
return a/9.;
```

- Nine hard depth comparisons on a spiral whose start angle is a hash of the **screen pixel**. Ten grey levels, dithered per pixel; no hardware comparison, no bilinear weights.
- A texel is 17.4 mm along z and 17.5 mm up the glass. On a floor that is 17.4 mm by 17.5 / 0.3834 = **45.6 mm** in depth for the beam row, and 109 mm for the other row. The spiral reaches 0.96·r texels: 1.2 to 4.5 texels across a shop for the beam row.
- Depth: 16 bits over 12 m is 0.18 mm; bias 0.0013 is 15.6 mm; the sample point is pushed 12–25 mm along the normal.
- The result is used as `amb += day*aperture*strength*vec3(1.883,1.22,.551)*incidence` (`illumination.js:153`). In the beam row `strength` also takes the street shadow map at the point where the ray leaves the glass (:137–143), so roofs and trees opposite cut the beam.

`windowMotes(scene, sampler)` (:113) and `closeAir(scene, sampler, common)` (:169) are in section 8.

### 7.3 The pale saw-tooth strip in `notes/image/glitchy-floor.jpeg`

**It is not daylight.** It is two faces at exactly the same height fighting for depth: the head of the door lintel of the storey below, and the wood floor of the storey the camera is on.

Evidence, from history and code:

- The picture was added in `8bd282d` ("codex: v3", 16 Dec 20:45) with the note "glitchy floor when moving". In that tree every flat's back partition was built per storey at the same place (`git show 8bd282d:src/landings.js`):

  ```js
  for (const side of [-1, 1]) wall(side * 2.785, level + 1.575, -7.94, 4.43, 3.15, 0.12, plaster);   // :63
  for (const x of [-0.627, 0.627]) { box(x, level + 1.26, -7.855, 0.12, 2.52, 0.084, trim); … }       // :64  jamb casings
  wall(0, level + 2.775, -7.94, 1.15, 0.75, 0.12, plaster);                                           // :70  the lintel
  ```

  The lintel's top is `level + 3.15`: exactly the floor of the next storey, whose slab is `box(0, -0.06, -4, 10, 0.12, 8, 0xe6c294, 'wood')` (then `upstairs.js:339`, now `shell()` :182), top face at that same height and covering z = −8…0. On the storey above, the side partitions stand on the heads of the ones below, but the doorway is open: the lintel head below, 1.15 m × 0.12 m of pale plaster, lies in the opening flush with the wood.
- The picture matches item for item: a pale strip about 1 : 10, running between two posts in the trim colour with cream edges (the casings at x = ±0.627), teal being `paint[2]`, 46 Hudson (`landings.js:19`), a doormat beside it.
- The next commit, `77334a3` ("codex: v4", 22:16), added both the cure and the test that names the place:
  - `add()`: "Cap wall heads and door lintels inside the slab above. A flush head otherwise competes with the parquet for exactly the same depth on the GPU." (`render.js:393–406`)
  - `tests/probe.js:246` `thresholds()`: "At 46 Hudson the lintel projection used to intersect the floor exactly."
- It cannot be the window map: the strip is paler and *less* saturated than the floor (a beam multiplies by `(1.883, 1.22, .551)`, which reddens); it has exactly three tones; its teeth are aligned to the screen, not to world texels of 17 × 46 mm.

Why the edge is jagged: both faces produce the same depth up to rounding. The two are different triangles, so the interpolated depth of each differs by a few units in the last place, and the sign of that difference flips along lines that are straight in screen space. The camera pass is 2× multisampled (`photography.js:115`), and the test is made per sample: a pixel shows wood, plaster or the half-and-half mix, which are the three tones. One long edge of the strip is the true edge of the lintel (straight); inside it the winner alternates in screen-aligned triangles. It moves when the camera moves because the rounding does.

State now: the lintel is still nominally flush (`landings.js:205` `wall(0, 2.746, 0, 2 * half, 0.808, 0.12, plaster[id])`, top 3.15), and `add()` lowers it 24 mm into the 12 cm slab. By reading, the strip in the picture can no longer occur. Not checked on screen.

What the cap does not cover (each can make the same picture again):

- boxes 0.5 m tall or less, boxes tilted about x or z, every kind that is not `box` (`pole`, custom shapes), planes laid at exactly a floor height;
- any plane other than the five storey lines: landings, the road at −0.12, roof decks, table tops (an inlay flush with a top);
- `thresholds()` looks only at door midpoints on upper storeys and only at `BoxGeometry`.

Fix proposals, smallest first:

1. Keep the rule for new content: nothing visible from above ends exactly on a floor line. Stop wall heads 2 cm short, or run them through the slab.
2. Give the `slab` material a small negative polygon offset (`polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1` in `material()` for that mode) so a floor wins every exact tie; decals a fraction of a millimetre above still win.
3. Widen `thresholds()`: for every storey, cast down on a 10 cm grid and fail on a second up-facing face within 1 mm of the floor.

About the separate, still open note 17 ("at a small scale when moving slightly textures often glitch"), **not found** as a single cause by reading. What the code does say:

- Decals just above a floor (doormat +0.6 mm `landings.js:318`, light gap +0.92 mm :255, lobby strip +4 mm :94) are safe for a visitor standing on that floor at any size, because `eye.near = min(0.078, 0.113·stature)` (`main.js:487`) shrinks with the eye height. With a 24-bit depth buffer (`photography.js:116`) a decal `δ` above a plane, seen from height `hc` above it, starts to fight beyond `z ≈ δ·near·2²⁴ / hc`. Standing: `z ≈ δ·2·10⁶`, never. An 8 mm visitor 1 m up (a counter, a sill): 9 m for the doormat. An 8 mm visitor at a roof edge looking at road paint 1.8 mm proud: 2 m. Small size plus height is the case that fights.
- Both shadow filters (`shadowAt` `render.js:558`, 12 taps, and `openPane`, 9 taps) rotate by a hash of `gl_FragCoord`. The dither is fixed to the screen, so it crawls over surfaces at the slightest move, and their footprints are fixed in metres (shadow texel 25 mm; penumbra to 55 mm; window texel 17 × 46 mm). At 8 mm a penumbra is several body lengths wide: the visitor stands inside the noise. This is the likeliest reading of "textures glitch when moving slightly"; it is an inference.
- Vertices are transformed in 32-bit floats at world coordinates up to 34 m (`P=(m*vec4(position,1.)).xyz`, then `viewMatrix*vec4(P,1.)`, `render.js:517`, :532). One unit in the last place at 16–32 m is 1.9 µm; a pixel at 1 cm from an 8 mm visitor's eye is about 12 µm. The subtraction can cost a few units, a quarter to a whole pixel of wobble at the closest distances. Also an inference.

If beam edges do show steps at small sizes: sample the depth texture with hardware comparison and linear filtering (`compareFunction` on the `DepthTexture`, `sampler2DShadow`), or weight the nine taps bilinearly, and tie the dither to world position instead of `gl_FragCoord`.

## 8. Dust and motes

### 8.1 Everything that draws floating or lying dust

| what | where | rules |
|---|---|---|
| street dust | `life.js:256–275`, `mote` | `T.Points`, 1050 points at `rand(−11, 15) × rand(0.1, 5) × rand(−18, 13)`, `PointsMaterial` size 0.016 (attenuated: about 8.6 px at 1 m, 86 px at 10 cm, at 1080 px), additive, warm; the whole cloud drifts ±0.53, ±0.15, ±0.6 m (:281). Never hidden: it fills the street and reaches 7.5 m into the west shops and their first storey. |
| window motes | `daylight.js:113` | 412 additive points; shown when the eye is inside a building (−0.42 … 7.92 m deep, 0 < y < 13.41). Snapped to the eye's storey floor and address centre (`render.js:1616`); spread 0.2–4.8 m in from the glass, ±4.35 m along it, 0–2.85 m up. Lit only where one tap of the window map says so; 1–4 px; fade 4–7.9 m away. |
| close glints | `daylight.js:169`, `closeAir` | 322 additive points in a box of 54 body heights wrapped round the eye; only when `lens.height < 0.137` (7 cm and 8 mm). Lit by the street shadow map outdoors and by the window map indoors (depth ≤ 7.91, y ≥ 0); from 0.5 to 26 body heights away, 1–6 px. |
| projector beam | `homes/bijou.js:144` (34 moving specks), mode `projected` | one room |
| dust ball | `saddles.js:294` | under each flat door |
| flour, dustings | mode `powder` planes (`luca.js`, `homes/bijou.js`, `homes/hall.js`) | static |
| guide glints | `last-steps.js` | the route hint |
| **grit and finds on the ground** | `ground-life.js` (8 mm) | section 3 |
| **pebbles and chips** | `grains.js` (34 cm and below) | section 3 |

### 8.2 Why dust floats over the open letter boxes

The note is "the dust on the ground persists, floating over open letter boxes". It is the two ground scatters, not the airborne points.

The letter box exists in two places only: the fragment shader throws away the floor there (`#ifdef SLAB`, `render.js:597–602`), and `underfoot()` (`conduit.js:31`) lets an 8 mm visitor down the ramp. Neither scatter asks either of them where the floor is:

- `ground-life.js` `ground(x, z, feet)` (:76–85) returns `elevation(x, z, feet)` indoors, which is the storey floor, 0. Grit is kept wherever `|0 − feet| ≤ 0.039` (:436) and finds where `|y − feet| < 0.028` (:424). So grains, hairs and crumbs are laid at y = 0 straight across the 23 cm × 5–7 cm opening, where there is no floor to lie on, and they are still generated at y = 0 while the visitor walks down the first 3.9 cm of the ramp (five body heights): the dust stays up in the mouth overhead.
- `grains.js` `tile()` (:41–68) puts pebbles at `elevation(x, z, level)` (:50) and only skips `depth > 7.75` (:52). The slot is at depth 7.235–7.466. With 16 pebbles a square metre indoors about one slot in five has a pebble hanging in it, visible from 34 cm down.

The street dust cloud and the close glints also pass over the openings, but they float everywhere by design.

### 8.3 Fix

Ask the conduit. In `ground-life.js`:

```js
import { station, slot, end, lip } from './conduit.js';
// Nothing lies on a hole. The margin covers the longest find (a hair, 7 mm).
const overSlot = (x, z, pad = 0.008) => {
  if (x >= -4 && x <= 15.35) return false;
  const { d, offset } = station(x, z);
  return d > slot - pad && d < end + pad && offset < lip(d) + 0.002 + pad;
};
function ground(x, z, feet) {
  if (x > 1.66 && x < 9.64) return -0.12 + markHeight(x, z);
  if (x >= -4 && x <= 15.35) return elevation(x, z, 0);
  if (overSlot(x, z)) return NaN;            // both callers already skip a non-finite ground
  …
```

and in `grains.js` `tile()`, beside the existing skips: `if (indoors && !level && overSlot(x, z, 0.004)) continue;` (export `overSlot`, or repeat the test). `lip(d) + 0.002` is the half-width the shader discards. Tiles and cells are seeded independently, so no other scatter moves. Laying the grit on the ramp instead (`invert·(d − slot)/(end − slot)`) is possible but the ramp is brass and swept by feet; bare is right.

If the airborne points are also wanted out of the shops: hide `mote` when the eye is more than 0.3 m inside a building (`mote.visible = depth < 0.3` in the closure at `life.js:276`), or give it the window-map test the other two clouds use.

## 9. Budgets and checks

### 9.1 Builds

`node build.mjs` → `index.html`. `node build.mjs --test` → `.local/test.html` with `tests/probe.js` appended to `main.js` (same module scope, so it sees `fits`, `heights`, `hides`). `?check` and `?budget` are query strings of the test build (`tests/probe.js:828`, :846).

### 9.2 Budgets

- **Memory: 500 MB of tracked resources** (`README.md:81`). `tests/budget.js` hooks WebGL2 allocation calls and exposes `window.budget()` → `{buffers, textures, targets, heap}`; the `?budget` overlay adds decoded audio and canvas backing bytes. No threshold is enforced in code. Last recorded: 463 MB at 1080p after collection, 548 MB transient (`docs/overnight-checks.md:25`); textures went from 303 to 350 MB with the small-print change (`agents/claude/HANDOFF.md:27`). Head-room is about 35 MB. A canvas costs its area × 4 bytes × 4/3 (lettering × 1); section 4.3 gives the default areas.
- **Draw calls, triangles: not found.** No number anywhere. `probe.passes()` (`tests/probe.js:352`) reports `[calls, thousand triangles]` for each scene render of a frame; that is the only instrument. The frame-time guard in `main.js:761–768` lowers resolution after sustained frames over 39 ms.
- Shader programs: one for each distinct mode (× `INK`, × station shader), compiled in `warm()`.

### 9.3 What `?check` runs (`tests/probe.js:846–872`) and what new solid objects break

Fails if any of these returns a failure:

1. `check()` (:763). For each difficulty `d` = 0, 1, 2 (`h` = 1.75, 0.34, 0.07):
   - flood fill with `fits` from (−0.474, 9.43, 0) on a grid of 0.15 / 0.084 / 0.038 m, heights from `elevation()`, steps ≤ 0.161. Throws `Escaped block at …` if it reaches x < −22.09, x > 33.421, z < −23.2, z > 17.2, or upstairs x outside −15.5…26.75.
   - for each hide of that difficulty: one of 48 points on a spiral of radius `h·(1.24 + 0.035·i)` must be flooded, `fits`, and tag Sal from there (`reachable`); the hide's own spot must `fits` (`free`); `route(fits, …)` from the start must exist and every leg be `clear` (`route`).
   - Breaks when: a new solid stands on a hide (lists: `street.js:33` `streetHides`, `interiors.js:70` `shopHides`, `upstairs.js:45` `upstairsHides`, `beyond.js:4` `additionalHides`), fills every spiral point round it, hides Sal from all of them, or narrows the only way to it below the flood (safe widths: 0.70 m at 1.75, 0.19 m at 0.34, 0.06 m at 0.07). Removing a wall or adding a floor outside the block trips `Escaped`.
2. `thresholds()` (:246): section 7.3.
3. `tubes()` (:140): 8 mm routes through every letter box, junction and hatch levels; 7 cm must not fit.
4. `station()` (:175): grate ladders, scupper, rail shelf, arches at all four sizes, steps, the train.
5. `rooms()` (:413), per building:
   - stair arrows; **`main aisle`**: a full-size route from the street to the stairs through each shop, every leg `clear` (:436–440). A new fixture in a shop's through-way fails here first;
   - stairs at every size both ways; flat doors (a shut one passes 7 cm and 8 mm only); `entrance landing`; `outbound` routes from each flat door; roof doors, passages, railings, edges; yard doors, links, pickets, fence posts;
   - `checkPull` (:520) for **every `handhold` whose base is above y = 3** and for twelve named ground-floor tables (:546–557): at 7 cm and at 8 mm, approach at the foot, climb within 155 frames at 55 Hz, arrive within 0.2 mm of the top with `fits` true and `footing` equal to the top. A contact lying on the landing spot of a table top, or a solid at the foot, gives `missing handhold` or `bad landing`. New upstairs handholds are tested automatically;
   - lamp mast, tank ladders, flour bin and bakery ladder, ash slot; `covered opening`: only `petal`-mode instances may lie over the dig and the bakery pavement light; the yard cut, the excavation, the garden bridge.
6. `roofWalk()` (:110), `workshopChecks()` (:48: Tiny Town stairs, entrance and lintel, payphone, strap, latch, long-case clock, "992 B", the roost, Vera's lock, Lou's sofa crawl, the folded page), `hallViews()` (:390).
7. `street()` (:708): road paint step 1.8–3.4 mm; the parking meter's touch target in reach and unoccluded; all 88 piano keys; **the walkers `Commuter`, `Runner`, `Shopping` sampled 920 times at 0.1 s must satisfy `fits(x, z, 1.4, 0)`**: a solid on a path from `errands.js:5` fails with "… intersects a street prop near"; both street closures shut to 7 cm and 8 mm.
8. `cast()` (:705 → `tests/cast.js`): eight rigs, finite vertices, wrists within 7 mm, cup to lip, feet above ground.

Other tools: `tests/clearance.js` `clearance(scene, fit, ground)` → `{at, audit}` finds floating or buried pieces by ray cast; `probe.whatBlocks(x, z, h, from)` (:32) names what stops a visitor; `probe.canStand` (:45); `probe.at(…)` (:326) places the camera.

Rules of thumb for new solids: keep clear of the three walkers' curves and of each shop's line from door to stairs; leave 0.70 m; do not put anything on a hide or on a handhold's foot and landing; run `?check` after every batch of furniture.

## 10. Seen in passing

- `shapes.frond` is defined twice (section 4.4).
- `works.js` `mover` (uncommitted) integrates the city clock (`dt` from `t − state.last`, :84). With "Street motion" Off the clock stands still: a door that is used never finishes, its old solid is already lifted and its new one never set. At 8 mm it takes 3.6 times as long. `performance.now()` would cure both.
- `add()`'s flush-head rule also shortens any new box over 0.5 m tall that happens to end on a storey line, such as a full-height fixture meeting the ceiling plane of a 3.15 m flat.
- Street dust (`life.js:263`) is drawn inside the west shops and is sized in world units; a speck a few centimetres from an 8 mm visitor is a disc tens of pixels wide.
- A touch target in reach hides the pull-up prompt (`climb.js:74`).
- The sound model has no doors; opening one changes nothing audible.
- Every `glow` piece of 6 cm or more inside a room is a lamp, and a room lights with eight.
