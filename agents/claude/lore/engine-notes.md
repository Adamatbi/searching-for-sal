# Engine notes: the parts outside render / main / touch / illumination / weather / photography / lens / geography

Read at commit `ba8ed4b` (17 Dec 2026). Line numbers are those of that commit; every citation also names the symbol, because the files keep moving. Paths are relative to `src/` unless they start with `tests/`, `notes/`, `docs/`, `scripts/`, `art/`, `agents/`, or are `build.mjs` / `README.md`. No cited file changed between that commit and `7e11442` (only `handwriting.js` was added). Nothing here was checked by running the game: it is all from reading the code and its history, plus, where a number is called "emulated", repeating a shader's arithmetic in 32-bit floats outside the game. Inferences are marked. "Not found" means looked for and absent.

Sections: 0 facts that cut across everything · 1 visibility and culling · 2 collision, footing, climbs, ways underground · 3 surface detail and scatter · 4 modes, maps, shape names · 5 animation, people, the ants · 6 sound · 7 window daylight, the glitchy floor, flicker at small sizes · 8 dust · 9 budgets and `?check` · 10 seen in passing.

## 0. Facts that cut across everything

- **Build order** (`main.js` `stages`, :1045–1089): `preload` → `block` (also every shop interior, `block.js:373 interior(i, left)`) → `shops` → `street`, `litter`, `pigeons`, `furnishSidewalk` → `underways`, `stationWorks`, **`indexBlock()`** (:1065) → **`finish`** (:1068) → **`warm`** (:1069: compile, then `sunlight()`) → last stage (:1070–1088): `atmosphere`, `reflections`, `animateStreet`, `wire`, `lastSteps`, `streetScale` (:1079), then Sal. A `solid()` made after `indexBlock()` never collides. An `add()` made after `finish()` is never drawn (`finish` empties the batch table, `render.js:1496`). Nothing built after `warm()` casts baked light or shade: Sal and the neighbours do not.
- **Baked once at start**, and again only on `webglcontextrestored` (`render.js:1545`): sun shadow map 2560², 16-bit (:464, `sunEye` :468, `sunlight()` :1522); window light map (`daylight.js:54`); five floor-AO canvases drawn from `solids` (every solid with `min.y ≤ floor + 0.85` and `max.y ≥ floor + 0.004`, `render.js:1428–1457`); one `detailAO` canvas from `contact()` calls (:1410–1427); the 384² street cube from (5.6, 1.81, −0.2) (`reflections()` :1532); the `solids` cell index (`main.js:156`); fine-contact bins; perch cells; remembered floor surfaces. A part that moves later leaves its shadow, its window shadow, its AO and its reflection where it stood.
- `contact(x, z, w, d)` (`render.js:379`) darkens the floor only inside two 2 × 2 m patches of the ground storey, within 6.4 cm of the floor (shader :769–775): x −12.1…−10.1, z 3.46…5.46 and x −4…−2.2, z −7.5…−5.5. Users: `kiosk.js:517`, `shops.js:515, :567, :761, :803, :829`. Anywhere else it does nothing.
- Station sections and the skyline cast nothing in either bake: `if(baking)discard;` (`transit-light.js:30`, `horizon.js:19`).
- **Random numbers.** `rand()` is one global LCG (`render.js:28`, seed 355), imported by `block.js, flowers.js, life.js, shops.js, skyline.js, street.js` and used by `render.js` itself. A new `rand()` call in one of those build paths shifts everything they place afterwards. The other generators are private: `drains.js, homes/editions.js, interiors.js` (:187, reseeded for each shop at :449), `perry.js, soil.js, street-gardens.js, street-trees.js, yards.js`; `post-houses.js` takes one as an argument; `sound.js` uses `Math.random`. Reusable: `variation(seed)` (`street-trees.js:7`). New content should bring its own.
- **Canvas paint functions run more than once.** `canvas()` (`render.js:45`) paints once to measure the smallest print, again if it grows the sheet (:97–112), again on every `readNearby` repaint (when a print comes near *and* when it leaves, `prints.js:68–70`) and on context restore. Each repaint rewinds only the global seed (`seed = initialSeed`). So a paint function must depend only on its arguments and the global `rand()`. One that draws from a module-private generator comes out different on each repaint (`interiors.js:430–432` does). `draw()` saves and restores the global seed around `readNearby` (`render.js:1563–1565`). A non-live canvas gives up its backing store after upload (`t.onUpdate`).
- **Two flat name spaces**: `shapes[kind]` and `textures[name]`, both resolved in `finish()` (`render.js:1463–1464`). A second `shapes.x =` or `canvas(name, …)` with an existing name silently replaces the first for every instance. Section 4.4 lists the shape names in use.
- **Clocks.**
  - City clock: `if (streetMotion) clock += dt * rate` (`main.js:743`), `rate = cityRate(stature)` (`time.js:5`: 1 at 1.75 m, 0.72 at 0.34, 0.45 at 0.07, 0.28 at 8 mm, interpolated). It feeds `draw(clock)` (:759), so every `animateParts` pose and the shader `time` uniform, `audio.listen` (:745) and the seven neighbours. It stands still when the menu's "Street motion" is Off (:805, :863).
  - `characterTime += dt * (won ? 1 : rate)` (:744) never stops. Only Sal's pose uses it.
  - `performance.now()`: mechanisms that answer a hand: `payphone.js:198`, `timepieces.js:45` and `:75`, `curios.js:190`, `pier-match.js:221`, `ivories.js:133`, `works.js:86`.
  - `hands(m, t, period)` `time.js:22`, `trainTime` :25 (a train a minute), `mailTime` :26 (a capsule every 25 s).
- **What `add()` does behind your back** (`render.js:391–440`; signature `add(kind, x, y, z, w, h, d, col, map = 'white', rx = 0, ry = 0, rz = 0, mode = 'lit')`):
  - `mode === 'glow'` goes through `fixture(e)` (`illumination.js:16`): on storeys 0–3, a piece at depth 0.28–8 m and 0.51–3.73 m (shops) or 0.51–3.01 m (flats) above its storey floor joins the lamp within 0.42 m of it if there is one; otherwise, if 6 cm or larger, it becomes a new real lamp of that building storey; smaller, it waits for a lamp to be built round it. At depth 8–11.02 m and more than 1.2 m up it joins the building's stair-hall lamp. A building storey lights with its first eight lamps that are on, strongest first (`writeRow` :43–51).
  - kind `clod`, and `ball` in mode `dew`, register loose soil for the dig (`dig.js:24`).
  - a `box` taller than 0.5 m, not tilted about x or z, whose top is within 2 mm of a storey line (`floors = [0, 4.1, 7.25, 10.4, 13.55]`, zero included) is shortened by 24 mm (:398–406). `wall()`'s solid is not.
  - a `plane` or `box` within 6 cm of y = 0, wider than 7.8 m, centred at x < −7 or x > 19, with map `wood` or `floor-*`, has its mode forced to `'slab'` (:407–414): the floor with the eight letter-box holes.
  - a static piece registers fine contacts (section 2.2), except in a `'stairs'` section (:415), and its flat top is remembered as a floor surface (section 3) (:416). Pieces built inside `animateParts` do neither.
  - batch key `kind:map:mode:section:moving` (:417).
- Primitives: `box` :441, `wall` :443 (= `box` + `solid`; a plain map becomes `limewash` when `h > 1.94` or both `w, d > 2.33`), `pole(x, y, z, r, h, …)` :448, `ball` :450, `plane` :451, `line(x, y, z, X, Y, Z, r, col, kind, map, mode)` :453, `ring(x, y, z, r, t, c, rx, ry, mode)` :459. Note the argument order: `box(…, c, map, ry, rx, rz, mode)` but `add(…, col, map, rx, ry, rz, mode)`.

## 1. Visibility and detail culling

Three mechanisms. All of them apply only to pieces made with `add()`.

### 1.1 Rooms (`section(i, left, level, build)` `render.js:237`; `draw()` :1578–1615)

A batch belongs to the section that was open when it was added. Each frame a section's meshes are all shown or all hidden. `inside` = camera within 5.1 m in z of the section's centre and behind its facade (x < −3.8 west, x > 15.15 east). `roomX` = depth of the camera inside either row. `sameSide` = camera on the section's side of x = 5.6.

| section level | shown when |
|---|---|
| `'local'`, `'train'` | camera underground: `y < −0.222`, or `y < 1.96` within 2.16 m of a grate. The train also needs `−49 < express(t) < 128`; its meshes get `position.z = express(t)` (:1584) |
| `'below'` | `camera.y < 0.25` |
| `'post'` | `camera.y < 0.13` and (`roomX > 5` or `camera.y < −0.131`) |
| `'deck'` | `camera.y > 11.12` and within 35.1 m in z |
| `'yard'` | `sameSide`, and (`roomX > 0.12` or `camera.y > 11.1`), and (within 16.2 m in z or `camera.y > 11.1`) |
| `'stairs'` | `inside`; or `camera.y > 11.6`, `sameSide`, within 17.1 m in z; or the facade test below |
| `'shop'` (0), `'home'` (1), 1, 2, 3 | `inside` and camera height within the storey (`floors[n] − 0.12 … floors[n+1]`, ±0.1); **or** (camera on the other side of the street, or less than 0.2 m inside its own row) and the section's facade box `front` (x ±0.2, z ±5, the storey's height; :259–262) is in the view frustum |

There is one hand-written exception (level 3 at z = −18, east, seen from the roof; :1603–1608).

So from inside a room, no other room on the same side of the street is drawn, nor any other storey of the same building. Rooms across the street are drawn whenever their facade is in view.

A piece added outside any section is always drawn. It, every `'deck'` piece and every `frontage` pane also get layer 1 (:1465–1466; never kind `pebble` or mode `vitrine`), and layer 1 is all that the outdoor mirror cameras draw (`mirrors.js:131`). Nothing inside a room appears in the wet road or in a shop window seen from the street.

Each batch is also frustum-culled as one sphere round all its instances (`computeBoundingSphere`, :1481), except moving batches (:1474) and modes `crown`, `tenement`, `curtainwall` (:1480).

Mirrors (`mirrors.js` `refresh` :138): up to two shop-window views 716 × 416 (eye above −0.015 m, x between −11.5 and 22.85; from inside a shop the view draws layer 0), one horizontal view 584 × 336 (wet road, tree bed, roof), one `silvered` view 604 × 344 for the nearest `lookingGlass(center, normal, w, h, range = 6)` (:10) on the same storey. At rest the outdoor views take turns, one a frame.

### 1.2 Size against distance (`visibility.js`)

`distanceGroups(mesh, kind, mode, animated, room)` (:25), called for every batch outside the train (`render.js:1484`):

- does nothing for modes `crown, tenement, curtainwall, ledge, slab, ground` (:26): those batches are always drawn whole;
- a **moving batch is never culled by distance** (`limits = null`, :31). If its kind has a coarse shape, the mirrors use it; otherwise the batch is not registered at all (:33);
- for a static batch it stores, per instance, the world centre and an extent `r = 0.691·w + 0.309·b` (:44–48), `w` the largest and `b` the middle of the three world dimensions of the shape's bounding box. Mode `glow` uses `2.5·w + 0.309·b`, which keeps lamps about 3.6 times farther;
- coarse shapes (`alternate`, :14): `ball` → 6 × 4 sphere, `pole` and `hub` → 8 sides, `seed` → icosahedron, `twig` → 4 sides, `ring0.xxx` → 4 × 12 torus. No other kind has one.

`sort(g, p, pixels)` (:66) partitions the instance buffer in place into three runs (matrix, colour, limits and any `userData.tags` handle travel together, :86–93):

```js
if (d > (0.61 + pixels * r) ** 2) { flip(i, --end); continue; }          // :118  not drawn by the eye
if (d < (0.58 + r * pixels * 0.081) ** 2) coarseEnough = false;          // :124  someone is close: keep the fine shape
if (d < (0.23 + 41 * r) ** 2) flip(i++, front++);                        // :125  also drawn in mirrors
```

`pixels = max(246, H / (2·tan(fov/2)) · 0.58)` (:134), `H` the drawing-buffer height. At 1080 px and the 66° lens `pixels` = 482: an instance is dropped when its extent projects under about 1.7 px.

| extent `r` | eye stops drawing beyond | mirrors stop beyond |
|---|---|---|
| 0.5 mm | 0.85 m | 0.25 m |
| 1 mm | 1.09 m | 0.27 m |
| 5 mm | 3.0 m | 0.44 m |
| 1 cm | 5.4 m | 0.64 m |
| 5 cm | 24.7 m | 2.3 m |
| 10 cm | 48.8 m | 4.3 m |
| 1 m | never (far plane 460 m) | 41 m |

The distances do not depend on the visitor's size, only on resolution and field of view. A long thin piece counts by its length: a 30 cm hair-thin wire has `r` ≈ 0.21 m and is kept to 100 m. Zooming narrows `fov`, raises `pixels` and keeps small pieces farther.

Upper-storey rooms (`sill = floors[n]` for levels 1–3, `null` for shops and service levels, `render.js:252`) get one more test while the camera is more than 0.8 m out from their facade (:79, :109–117): an instance more than 0.34 m behind the facade is dropped unless the sight line to it crosses the facade plane between `sill + 0.43` and `sill + 2.56`, with a margin of `0.417 + 1.26·r`. The rule assumes an upper room is seen from outside only through that band; a taller opening there would show missing contents.

When the partition runs (:135): for **every** group, shown or hidden, each time the eye has moved 0.33 m (√0.106) from where it last ran, or `pixels` changed (every frame while a zoom is easing). A batch in which any instance changed run re-uploads its whole matrix and colour buffers (:128). Each frame then: `reflectedDetail` (count = mirror run, coarse shape) → `mirrors.refresh` → `eyeDetail` (count = eye run; coarse shape only if no kept instance is close) → camera pass → `allDetail` (full count, true shape, so ray casts and the checks see everything) (`render.js:1617–1621`). A batch whose run is empty issues no draw.

### 1.3 Prints (`prints.js`)

- `shelve(texture, mesh, redraw)` (:7), from `finish()` for every static batch whose map is not `grain, pool, white, shellStripe, menu` (`render.js:1482–1483`). Skips live canvases (no `redraw`), batches that are not frustum-culled, and sheets under 11 800 px². **A batch whose sphere is wider than 3.4 m pins its sheet at full size for good** (`wide = hold = true`, :26): one print used at both ends of a room is never shrunk.
- `trimDistant()` (:42), end of `finish()`: every other sheet is shrunk to 0.36× a side (0.247× when over 68 000 px²).
- `readNearby(eye, reading)` (:48), first thing in `draw()`: a sheet is repainted at full size when the eye, or the point a zoomed view looks at, comes within `min(2.3·R, 2.9) + 0.89` m (`+ 1.3` when over 520 000 px²) of the centre of a batch sphere that uses it, and repainted then shrunk again once 0.84 m farther out. At most 7 repaints a frame.

### 1.4 What an author must do so thousands of millimetre-scale pieces cost nothing from far away

1. Make each a static `add()` instance (not inside `animateParts`), inside the room's `section()`.
2. One instance for each small thing. Do not weld a scatter into one custom shape and do not stretch one instance over it: the cull is per instance, by its own extent.
3. Stay off modes `ground`, `slab`, `ledge`, `crown`, `tenement`, `curtainwall`: never culled.
4. Reuse an existing (kind, map, mode) of that section. Each new key is one more batch, drawn in every pass that sees the room. `'white'` and a tint costs no texture. A new *mode* is a new shader program compiled in `warm()` ("Compiling a hundred shader programs is the longest single wait of the build", `render.js:1500`).
5. Prefer `ball`, `pole`, `twig`, `seed`, `hub`, `ring()` where the shape allows: they have coarse versions.
6. Decide whether it should collide (section 2.2). A static `box`, `ball`, `pole`… in mode `lit`, `metal`, `label` (or `velvet`) near a floor is an obstacle or a step for the three small sizes whether meant or not.
7. A printed map on small things: keep all uses in one section within a 3.4 m sphere (1.3).

What an instance costs when culled: 92 bytes in memory (16-float matrix, 3-float colour, 4-float limits) plus the same matrix and colour on the GPU, and its turn in the partition every 0.33 m of travel. No vertex work and, when the whole batch is culled or its room hidden, no draw.

## 2. Fine collision and footing

Sizes `heights = [1.75, 0.34, 0.07, 0.008]` (`main.js:68`). Body radius `0.157·h` (27.5 cm, 5.3 cm, 1.1 cm, 1.3 mm). Eye at `0.923·h`.

### 2.1 The chain (`main.js:289–328`)

```js
floorAt(x, z, from, h) = excavation(…) ?? basementFloor(…) ?? underfoot(…)          // :289
                         ?? surfaceAt(x, z, from, h, elevation(x, z, from));        // + markHeight on the road when h < 0.11
footing = fineFooting(x, z, floorAt, h);                                            // :297
fits(x, z, h, from):  y = footing; finite(y) && |y − from| ≤ 0.161 && roof/attic rules   // :301
                      && fineFits(x, z, y, h, base)
                      && no solid with x, z within r of it and  max.y > y + 0.002  and  min.y < y + h
```

- Each floor function answers `undefined` (not mine), `NaN` (nobody can be here) or a height.
- `solids` are world-space boxes (`solid()` `render.js:384`; a turned solid becomes its fat bounding box), indexed once into 1 m cells with a 0.31 m margin (`indexBlock()` `main.js:156`). A solid whose underside is at or above `y + h` is overhead: a carcass modelled as a raised solid is a crawl space for free. **A solid is never a floor**: to stand on one, a floor function must return its top.
- Nobody moves up or down more than 16.1 cm in one step. `stepMotion` (`footstep.js:4`) plays a rise or drop between `max(0.35·h, 5.2 mm)` and 16.1 cm as a timed step (a drop falls under real gravity), adds the landing dip and calls `audio.land`.
- A solid's `min`/`max` may be changed at run time, within the cells it was indexed in: `works.js` parks a rest out of the way with `hidden = 1e9` (:21). `pier-match.js:216` moves a solid with its piece. A solid created after `indexBlock()` is never tested by `fits`, but it does hide touch targets (`withinReach` scans `solids` itself, `touch.js:71`).

### 2.2 Fine contacts (`contact.js`)

`registerContact(kind, mode, e)` (:20), called by `add()` with the world matrix. A piece is kept when all of these hold:

- not built inside `profiledSurface(draw)` (:13);
- mode `lit`, `metal`, `velvet` or `label` (:42);
- kind box-like (`box, upholstery, cushion, quilt, round:*`), ellipsoid (`ball, jewel, bead, pebble`) or cylinder (`cap, round, slim, tenon, pole, twig`) (:43–57). Kind `sack` is replaced by four stacked cylinders (:22–41). **No other custom shape ever collides**;
- centre inside y −0.123…14.54, x −22.6…33.9, z −23.8…17.5 (:61);
- bounding half-sizes: the smaller of x, z at least 1.32 mm, the larger at most 1.266 m, y between 0.82 mm and 1.28 m (:65); smallest scale at least 1.1 mm (:78);
- with `ground = stockHeight(x, z, y, storey floor)` (:68; the road is −0.12; the top of a `handhold` or `workshop` perch when the piece stands on one): underside no more than 37.5 cm above `ground` and no more than 9.2 cm below it, top at least 1.16 mm above it (:73). Indoors on the ground storey, nothing reaching below −3.3 cm (:74).

So a thing on a table whose top is not a registered perch is not a contact at all. Kept pieces are stored with their true shape (box, ellipsoid, cylinder, the taper of `cap` and `twig`, tilt) in 25 cm bins padded 5.4 cm, one set a storey (:81–108).

`limit(h) = min(0.048, 0.0048 + 0.232·h)` (:175): 4.8 cm at 0.34 m, 2.1 cm at 7 cm, 6.7 mm at 8 mm.

- `fineFooting(x, z, y, h)` (:176), for `h ≤ 0.34` and `y ≥ −0.121`: raises the footing onto a contact under the point **if its top is within `limit(h)` of the floor beneath** (`y`, the base floor, not the previous tread). The 8 mm visitor gets a 3.95 mm toe patch on pieces thinner than 8 mm (:188).
- `fineFits(x, z, y, h, base)` (:194), same range: false when a contact reaching above `base + limit(h)` overlaps the body cylinder between `y` and `y + h`.

So each contact is either a step (top within `limit(h)` of the floor) or an obstacle (taller), and a visitor walks under one whose underside clears their head. **Contacts do not stack into stairs**: a second tread is measured from the floor, not from the first. At 1.75 m contacts do not exist.

### 2.3 Perches (`perches.js`)

`surfaceAt(x, z, from, h, base)` (:97) runs every perch registered in that 1 m cell, in order of registration; each has `sample(u, v, base, from, h)` in the prop's own axes and may replace the running `base`. Not consulted when `base < −0.122`. All take `o`, a world point (`point(x, y, z)`), and `axis`, the world point one local unit along the prop's width (`point(x + 1, y, z)`): position, turn and scale come from the pair (`local`, :7). Widths, depths and offsets are in the prop's units; heights are added to `o.y` in metres.

| call | who stands on it | notes |
|---|---|---|
| `handhold(name, o, axis, width, depth, height, round = false, side = 0, overhang = 0)` :138 | `h ≤ 0.071` | A flat top at `o.y + height`; `o.y` must be within 2.3 cm of the floor under it. The top exists only for someone already within 10.8 cm below it, so a visitor on the floor walks underneath; a handhold lower than 10.8 cm is a direct step for the two small sizes and a wall (`NaN`) for the two big ones. Registers a pull-up: foot at `(side, depth/2 + 0.054 + overhang)`, landing at `(side, depth/2 − 0.054)`. Gives `stockHeight` a top, so things lying on it become contacts. |
| `ledge(o, axis, width, depth, rise, circular = false)` :52 | `h ≤ 0.071` | A raised part on a support whose top is within 3.4 mm of `o.y`. A wall when the step exceeds `max(1.45·h, 8.4 mm)`. |
| `terrain(o, axis, w, d, height)` :185 | every size | `height(u, v, from − o.y, h)` returns metres above `o.y`; applies where the floor is within 7.7 cm of `o.y`. The only perch that carries a full-size visitor. |
| `workshop(o, axis, width, depth, height, side, span, length, via)` :67 | `h ≤ 0.071` | A bench top with a ramp of `length` up to it. Also a `stockHeight` top. |
| `liftedSheet(o, axis, width, depth, rise)` :39 | `h ≤ 0.071`; the 8 mm visitor walks under the curl | curled paper |
| `filmPath(o, axis)` :197, `band(o, axis, r, i)` :209 | `h ≤ 0.071` | one film strip, one rubber band |

`pullUp(pos, feet, yaw, h, fits)` (:154) offers "Climb *name*" or "Climb down" to `h ≤ 0.071` within 18.4 cm of the foot (12.8 cm sideways), facing it, with both ends and the walk to the foot passing `fits`. A top higher than 16.1 cm cannot be walked off: the pull-up is the only way down.

Users, as patterns to copy:

- `handhold`: `dwelling.js:288`, `espresso.js:236, :355`, `kiosk.js:532`, `lenox.js:318, :562`, `luca.js:429`, `owl.js:350`, `pavement-cafe.js:349`, `payphone.js:230`, `side-b.js:430, :651`, `suites.js:811, :1127, :1448, :1501`, `homes/afterwork.js:135, :300`, `homes/bijou.js:290, :391`, `homes/family.js:124`, `homes/fortyeight.js:373`, `homes/friday.js:169`, `homes/prints.js:189, :415, :429`. For instance `handhold('phone shelf', point(0, 0, 0), point(1, 0, 0), 0.518, 0.484, table, false, 0.079);` (`payphone.js:230`).
- `terrain`: `number45.js:31` (toy stairs), `saddles.js:154, :255` (door saddles), `homes/family.js:183`.
- `ledge`: `espresso.js:199`, `lenox.js:547`, `pier-match.js:93`, `workbench.js:54, :64`. `workshop`: `workbench.js:252` only. `liftedSheet`: `paper.js:23`. `filmPath`: `street-secrets.js:132`. `band`: `october.js:352`.
- `profiledSurface`: `archaeology.js:401`, `bakeshop.js:30`, `number45.js:390`, `pier-match.js:94`, `station.js:404, :406, :417`, `street-gardens.js:817`, `towers.js:325, :335`, `underways.js:391`, `workbench.js:65, :283`.

### 2.4 Climbs (`climb.js`)

`ladderControl(button)` (:36) returns `{approach, engage, cancel, travel, crossing, mast, fit, active}` (:132–150). `approach(p, feet, yaw, h, fits, other)` (:58) looks, in this order, for:

1. a roof tank ladder: `ladders` (:8), derived from `tanks` (`eaves.js:6`); only standing on the roof;
2. `serviceMast` (`curb.js:28`), `h < 0.071`, at street level;
3. `cellarLadder(p, feet, h)` (`subgrade.js:70`), which first asks `service(p, y, h)` (`survey.js:83`: the post hatch at 8 mm, the three grates, the rail cable, the shrine), then the flour bin (`bakerySteps` :28) and the pavement-light ladder;
4. `pullUp(…)`, **only when no touch target is in reach**: `if (!near && !other) near = pullUp(…)` (:74), `other` being `withinReach(eye)?.title` (`main.js:490`).

There is no general "declare a ladder" call. Two kinds of route exist: the fixed ladders above, played by `travel` (:114), and a *scramble* object `{first, upper: [x, z, y], lower: [x, z, y], up, name, fit?}`, played by `scramble()` (:92) in `0.43 + 1.16·rise` seconds. `passage(p, y, upper, lower, descend, ascend, range, rise)` (`survey.js:59`, private) builds one; `pullUp` returns one. `fit` is the height the way needs: when the visitor is taller, the way is offered only if a visitor of that height could walk to its foot (`openWalk`, :19), and `use()` shrinks the visitor first (`main.js:623–629`, reading `climb.fit`).

`use()` (`main.js:619`): `climb.engage()` (:622), else `tag(u, v) || activate(eye, u, v, audio, notify)` (:632).

### 2.5 Ways underground

| way | floor function | entry |
|---|---|---|
| letter boxes, eight shops | `underfoot(x, z, from, h)` `conduit.js:31` | 8 mm only (`h ≤ 0.012`), walking in at the street-side end of the slot (the first 6 mm past `slot`, within `lip(d)` of the centre line; from any other side the slot is a wall). Slot from depth `slot = 7.235` to `end = 7.466` behind the facade, at `stops[id]` (:4) along z, half-width `lip(d)` (:28); ramp `invert·(d − slot)/(end − slot)` down to `invert = −0.155`; tube at `track = 7.547`; branches at `crossing = −3.46` down to `feederY = −0.327`; `station(x, z)` (:15) gives `{id, d, offset}`. **The hole in the floor is only a shader `discard`** on the auto-`slab` floor (`#ifdef SLAB`, `render.js:597–602`, half-width `lip(d) + 0.002`). Geometry: `underways.js` (`tube` :283, `exchange` :316, `underways` :385, sections of level `'post'`); helpers `steerPost` :52, `tunnelGuide` :63, `capsuleZ` :76, `relayLight` :82. |
| street grates → station | `stationFloor` `survey.js:31` through `basementFloor` `subgrade.js:60` | `service()` passages at `grates` (`survey.js:9`), 7 cm and smaller. From below, any size gets "Shrink and climb to Hudson" (`wayUp` :70, `fit: 0.07`). `stationRoute` :118, `express(t)` :129, `surge(t)` :133. |
| bakery cellar | `bakeryFloor` `subgrade.js:42`, `cellarFloor = −2.68` | pavement-light ladder at `bakeryHole` (:5), 7 cm and smaller; "Shrink and climb to the street" from below |
| the dig | `excavation` `dig.js:42` | walk down the cut at 7 cm and smaller; `NaN` for bigger |
| roofs | `roofProfile` `eaves.js:25`, `safeRoof` :58, `fitsAttic` :83 | stairs; tank ladders |
| yards, tree pits | `gardenHeight` `garden-height.js:29` | through `elevation()` |

`basementFloor` answers only for a visitor already below −0.404; `underfoot` only at or below 0.

### 2.6 What to do

- **(a) Solid at full size.** `solid(x, y, z, w, h, d)` in the group's frame, or `wall()`, before `indexBlock()`. Axis-aligned, or accept the fat box. On any tested route leave 0.70 m (body 0.55 m and the 0.15 m flood grid; section 9).
- **(b) Solid for a 7 cm or 8 mm visitor.** Nothing to call. A static piece of a listed kind in mode `lit`, `metal`, `label` or `velvet`, with its underside within 37.5 cm of the floor (or of a `handhold` top), blocks every small visitor it out-tops by more than `limit(h)` and is a step below that. A custom shape needs a plain `box` or `pole` inside it to collide. To keep an ornament from colliding, give it a mode outside the four (`porcelain`, `alloy`, `petal`, `dew`…) or build it inside `profiledSurface`.
- **(c) Walkable on top.** Up to `limit(h)` high (4.8 cm, 2.1 cm, 6.7 mm) a contact is walked onto as it is. Higher: `handhold()` for the two smallest sizes (it adds the climb), `ledge()` for a raised part on that top, `terrain()` for a shaped surface at any size, or a new floor function chained into `floorAt`. At 1.75 m only `elevation()`, `terrain()` and the bespoke floors exist. Put a solid or contacts under the top if the big sizes must not walk through it.
- **(d) A ladder, or a way into a small space.** Up onto furniture: `handhold()`. `?check` allows a climb 155 frames at 55 Hz, so a rise of about 2.0 m (section 9). Under furniture: lift the solid so its underside clears the visitor's height and keep the legs as their own solids or contacts. Under paper: `liftedSheet()`. Below the street, or a climb for the large sizes: a new branch returning a route object from `service()` or `cellarLadder()`, and, if the floor is new, a floor function in `floorAt` (`main.js:289`). A hole in a drawn floor needs modelled edges or a shader discard like `SLAB`, and the scatter of section 3 must be told about it (section 8).
- A touch target at a table edge hides the pull-up prompt while it is in reach. `checkPull` does not test for this (section 9).

## 3. Surface detail systems

Four layers, nearest last. Only the second is authored piece by piece.

1. **Shader relief, no geometry.**
   - Every surface: grain from the 512² `grain` texture; with a non-zero `tiling`, bump relief within 9 m (`render.js:726`); under 19 cm, two more octaves (pits, tooth; brushed grooves on `metal, alloy, porcelain, sign, label`) (:736–756). `wood` (tiling 0.67) gets plank fibres (:702–706) and, on the upper storey floors, drawn board joints (:708–714). Untiled maps get flecks, and outdoors below 4 m a crust (:718–725).
   - `closeSurface` (`relief.js:117`) for modes `lit, ground, slab, tar, shingles`, when `stock > 0 && dist < 1.54 && pass == 0` (:118–119). `stock(map)` (:108): 6 for rugs (map prefix `woven, carpet, cloth, tartan, persian, jazzrug, runner, irisFloor`), 1 `wood` and `floor-oak`, 2 `road`, 3 `humus`, 4 `stone` and every other `floor-*`, 5 `limewash`, else 0. It reads `reliefMap`, a 512² four-channel height texture built once by `surfaces(renderer)` (:6). A new floor material gets close relief by a map name `stock()` already classes, or by a line in `stock()`.
   - `leavesOfPaper` (`relief.js:194`) is mode `paper`: a two-sided sheet with fibres and back light.
2. **Authored static scatter**: ordinary `add()` instances at true millimetre size, culled by section 1.2 and colliding by 2.2. Existing sets, each a function called from a room or street builder: `sweepings.js` (`bluestone` :23: a carved flag `shapes.devonian` :24, 227 pebbles in mode `metal` :31, 31 walking ants :59; `link` :160; `curbFinds` :179), `october.js` (`pot` :69, `bulbs` :171, `straps` :275, `nest` :363, `puddle(x, y, z, w, d)` :486 in mode `rainpool`, `skiff` :498), `soil.js` (`soilAssets` :78, `bed(i)` :163 for the eight tree pits, `slate` :244), `moss.js` (`colonise(id)` :52, mode `bryum`), `lint.js` (`winterNest` :166, a nest on the roof), and `striping.js` (the road paint as a 222 × 222 displaced mesh, re-sampled round the eye; shown only on the road with the eye under 1.3 cm and less than 10.6 cm above the feet).
3. **`grains.js` `streetScale()`** (:9). Its closure is `updateDetails(feet)`, called each frame (`main.js:754`). Three dynamic batches made directly, not through `add()` (no culling, no collision, no section): `pebble` 5000, `chip` 1000, `reed` 1300 (`shapes.spear`, mode `petal`) (:34–36). Active when the eye is less than 0.56 m above the feet and `feet > −0.15` (:97). Rebuilt when the eye changes metre cell or storey: 7 × 7 one-metre tiles, each `tile(i, j, level)` (:41) seeded from its own indices (:42); 16 pebbles a tile indoors, 85 outdoors (:46), radius 0.5–6.2 mm, laid at `elevation(x, z, level)` (:50); none deeper than 7.75 m into a building (:52), none outdoors above the ground (:53). Outdoors, clover and grass in the slab joints (:69–90).
4. **`ground-life.js` `groundLife()`** (:111), called from the same closure (`grains.js:95`). Only at 8 mm: `active = p.y − feet < 0.0125 && feet >= −0.127 && p.y − feet > 0` (:390). Rebuilt whenever the eye changes 2.5 cm cell or level (:399–405). Eight dynamic batches (:146–153): `flint` 6600, `chip` 4100, `disc` 431, `pearl` 643, `curl` 80 (mode `scatter`), `tuft` 7120 (mode `pile`), `ant` 176 and `leg` 505 (mode `forager`). Instances past a capacity are dropped silently (:135).
   - `rememberSurface(kind, map, mode, e)` (:19), called by `add()` for static pieces, remembers level `plane` and `box` tops of at least 12.8 × 11.9 cm and 0.068 m², classed by name: rug prefixes → rug; `bathCatalogue`, `floor-azulejo`, `floor-check` → tile; `wood`, `floor-oak` → oak; mode `ground` → tar if the map is `road`, else slate; mode `tar` → roof; `stone`, `granite` → slate; `humus` → soil. Anything else is not remembered. `layer(x, z, y)` (:60) returns the topmost remembered surface within −7…+11 mm of `y`.
   - `ground(x, z, feet)` (:74–83): on the road `−0.12 + markHeight`; on the pavement `elevation(x, z, 0)`; indoors `elevation(x, z, feet)` while the feet are within 3.8 cm of the storey floor, otherwise the remembered surface at that height, or `NaN`. So grit also grows on remembered table tops and shelves.
   - *Finds* (:411–427): one to each 10 cm cell with probability 0.51, within 0.332 m, where `|y − feet| < 0.028` (:424), drawn by `found(x, y, z, class, t)` (:257). Oak, tile, rug: a hair 4–13 cm long (`t < 0.147`), an earring back (`bauble` :247, `t < 0.23`), a broken crumb (`t < 0.58`), else a lint cloud. Slate: an ant colony (`t < 0.205`, :316), a dark grit spiral (`t < 0.553`), else a husked seed. Tar and roof: a tyre shaving with sand. Soil: nothing. With no remembered surface the class is oak indoors and slate outdoors (:423). Tree-pit earth is the custom shape `mulch` with map `humus` (`soil.js:165`), so it is not remembered and counts as slate: that is why colonies turn up "in the dirt".
   - *Grit* (:428–469): every 1 cm cell within 0.218 m (:434), where `|ground − feet| ≤ 0.039` (:436): 1 grain on rug, 2 on oak, 3 elsewhere, coloured from `rubble[class]` (:92); on oak, rug and tile 14 % are hairs up to 7.3 mm (:452).
   - Rug: `pile(rug, X, Z)` (:357) stands the rug's own tufts up round the eye.
   - `atAnkle` (:484–504), spliced into the vertex shader: shrinks every instance to nothing between 13.6 and 19.6 cm from the camera (pile: 3.1–5.1 cm, and bends it away from the eye).

**Adding a new kind of tiny thing.**

- In one particular place: `add()` it at true size in the room's section. It is culled by size and collides if its kind and mode say so. A `rand`-free generator of its own (`variation(seed)`).
- Everywhere on one class of floor, at 8 mm: a new `t` range in the matching branch of `found()`, drawn with the put-functions `flint, chip, disc, pearl, curl` (`(x, y, z, w, h, d, colour, yaw, pitch, roll)`) and `bent(x, y, z, len, yaw, turn, n, thick, colour, arch)` (:155); random numbers only from `r()` (seeded for each cell at :415), never `rand()`. Mind the capacities above. A new floor class needs a line in `rememberSurface`, a `rubble[]` palette and a `found()` branch.
- Visible from 7 cm and 34 cm too: `tile()` in `grains.js`.
- A new shape for either: one more dynamic batch through `make(geometry, capacity, mode)` (`ground-life.js:123`) or `batch(geo, capacity, map, style)` (`grains.js:18`).
- Both scatters lay things at `elevation()` or on a remembered top. Neither knows about holes, props or perches (section 8).

## 4. Material modes, maps, shapes

### 4.1 How a mode becomes a look

`material(map, mode = 'lit', service = null)` (`render.js:1370`): one `ShaderMaterial` for each (map, mode, service) (key :1462). `defines: { [mode.toUpperCase()]: 1, INK, TRAIN }` (:1400). `side: DoubleSide` always. Sections of level `'local'` and `'train'` take `passageFragment` (`transit-light.js:14`) instead of the main fragment shader (:1402).

- Any mode string is accepted. One the shader does not know compiles as plain lighting without the `closeSurface` relief, at the price of a program of its own; it collides only if it is one of the four in 2.2.
- Every mode discards texels with alpha under 0.47 (:653), except `powder` (:650).
- Transparent, with no depth write (:1373–1386): `glass, powder, bottleglass, prism, engineOil, gearOil, auto, scar, haze, lightgap, projected, wired, glaze, vitrine, frontage`. Additive: `haze, lightgap, projected`. three.js orders transparent batches back to front by the centre of each batch's whole sphere and draws the instances of a batch in buffer order, which the distance partition shuffles. Two overlapping transparent things can therefore draw in the wrong order.
- `pass`: 0 the camera, 1 the horizontal mirror, 2 the upright mirrors (`mirrors.js:132`). `baking`: the two depth bakes; they skip modes `city, ledge, vitrine, frontage, wired, glaze, auto, engineOil, gearOil` (:606), `scar, lightgap, projected, powder`, and everything beyond |z + 3| > 21.91 (:655).

### 4.2 Every mode

Main shader, `render.js` lines unless noted. "Cube" = a `streetscape` lookup. "Mirror" = reads a planar reflection target.

| mode | look | cost and side effects |
|---|---|---|
| `lit` (default) | sun, sky, room lamps, window light, AO, grain; close relief by `stock(map)` | the baseline. Collides. |
| `metal` | fresnel, sun glint, synthetic room reflections indoors, cube outdoors (:1272–1317) | cube. Collides. No grit layer (:697). |
| `label` | lit like a sign, `mix(vec3(.9,.82,.73), vec3(1.17,1.04,.87), shade)`, whatever the room light (:953) | Collides. Both faces drawn. |
| `sign` | the same light; back face discarded (:603) | does not collide |
| `velvet` | no shader block: plain lighting | a program of its own; **collides**. One use, `groceries.js:527`. Elsewhere `'velvet'` is a map. |
| `alloy` | polished: sky bands, cube outdoors (:1218) | cube |
| `porcelain` | glaze: cube by fresnel, a sun point (:1109) | cube |
| `glow` | self-lit, `irradiance = vec3(1.32, 1.15, .94)`, no AO, no film curve (:949, :1351) | becomes a lamp (section 0); kept 3.6 times farther by the cull |
| `neon`, `relay` | emissive × (1.71, 1.33, 1.17), front face only; `relay` drops out for 0.42 s every 9.17 s (:956) | returns early |
| `lantern` | street-lamp lens and filament, front face only (:942) | returns early |
| `display` | emissive screen with scan lines, cube by fresnel (:681) | cube; returns early |
| `crosswalk` | pedestrian signal from a 4 × 4 atlas on a 49 s cycle, LED dot grid; the two ends of the block are 9 s apart (:672) | unlit; returns early |
| `cinema` | 24 frames a second from a 4 × 4 atlas, with gate weave, scratches and one drawn shot (:982) | unlit; returns early |
| `fire` | procedural flame from the piece's UVs; discards outside the tongue (:1019) | opaque, unlit; returns early |
| `projected` | additive dust column of the projector beam (:965) | additive; constants of one room |
| `lightgap` | the line of light under a shut door (:581) | additive; camera pass only |
| `haze` | glow planes round the station's lamps and candles (`transit-light.js:213`); all three uses are in station sections (`vigil.js:174`, `station.js:161`, `express.js:62`). **The main shader has no block for it**: above ground it would be an additive plain-lit plane | additive |
| `scar` | unlit transparent decal, the texture as it is (:576) | camera pass only |
| `glass` | grey-blue tint, sun streak, cube outdoors (:1266) | transparent |
| `frontage` | shop-window glass carrying the real mirror image of the street (:1044, :1048) | mirror; layer 1; skipped in bakes |
| `vitrine` | display-case glass, glints only (:1073) | transparent; not in outdoor mirrors; skipped in bakes |
| `glaze`, `wired` | skylight glass, plain and wired (:896) | transparent; skipped in bakes |
| `bottleglass`, `prism` | coloured bottle glass; violet vault-light glass with cube (:1162, :1173) | transparent |
| `powder` | alpha-textured dusting, front face only (:650, :1363) | transparent; skipped in bakes |
| `silvered` | a mirror: the real image within 2.63 m of the nearest `lookingGlass`, else flat `vec3(.146,.124,.096)` (:1030) | mirror; needs a `lookingGlass()` call |
| `dew` | wet highlight, cube at the rim (:1194) | cube; a `ball` in this mode is loose soil for the dig |
| `rainpool` | rippled puddle: cube and the horizontal mirror (:1202) | cube + mirror |
| `petal`, `leaf`, `sprig`, `linen` | translucent against the light (:917–937); `leaf`, `sprig`, `linen` sway in the vertex shader (:521–531) | — |
| `fur` | rim light, mottling (:923) | — |
| `paper` | `leavesOfPaper` (`relief.js:194`) | — |
| `edition`, `silverprint`, `teststrip` | one cell of an atlas: 10 × 10, 4 × 4, six steps. **The cell number rides in the colour's blue channel** (:612–628) | front face only for the first two; the tint is not a tint |
| `chalk` | chalk on the yard paving of one address, broken at the joints (:642, :1159) | constants of one place |
| `ground` | pavement and road: damp, puddles through the horizontal mirror, oil, road paint (`asphalt.js:48`) (:1117) | mirror; never culled; not drawn in pass 1 (:593) |
| `striping` | thermoplastic line with glass beads (:1245) | the `striping.js` mesh |
| `tar` | roof felt (`bitumen.js:19`, spliced at :1116) | not drawn in pass 1 |
| `shingles` | slate courses (:878) | — |
| `slab` | set by `add()`; the shop floor with the letter-box holes (:597–602) | never culled |
| `bryum`, `gossamer` | moss cushion (:1188); spider silk, discarded beyond 3.5 m (:1183) | — |
| `enamel`, `auto`, `mirror` | car paint, car glass, car mirror, reflecting the street canyon (`clearcoat.js:3`, :18, :46; spliced at :1265) | cube; `auto` transparent |
| `engineOil`, `gearOil` | iridescent drip slick with a spreading ring (`clearcoat.js:66`) | transparent decal |
| `sidewall`, `vinyl` | tyre rubber; seat vinyl (:1239, :1260) | — |
| `coal` | anthracite sheen (`below-light.js:54`) | cellar only |
| `city`, `ledge`, `crown`, `tenement`, `curtainwall` | the skyline (`horizon.js:8` `farPosition`, :17 `cityLight`); the last three are refitted into the back of the depth range | never culled or frustum-culled; skipped in bakes |
| `scatter`, `forager`, `pile` | the ground-life batches (`ground-life.js:484`) | — |
| `tile`, `vault`, `stream`, `silk`, `glazed`, `flame` | station shader only (`transit-light.js:34`, :77–109, :183, :196, :217) | mean nothing above ground |

Not modes: `STEAM` (the `life.js` particle material), `CABBIE` (`tailoring.js:14`, Sal's cloth), `INK`, `TRAIN`, `USE_INSTANCING`. `conduit.js` `relayLight` (:82) relights `metal`, `sign` and `label` inside the post tubes (:110, :114). `cellarLight` (`below-light.js:1`) relights the cellar.

**Light that is not a mode.** Several lamps are constants in the fragment shader, keyed to world coordinates. A prop moved away from them loses its light, and a new prop gets none: small lamps at (−11.31, 0.155, 4.46), (−2.93, 0.16, −6.5), (12.9, 0.13, −1) and two at (−11.71, 0.106, 4.46 ± 0.41) (:850–861); the roof nest (:864); the Tiny Town bulbs (:1085–1096); the oven ember at (21.307, 0.09, −2.293) (:1097–1100); the television's spill from (17.176, 11.356, 11.337) (:1101–1106); the darkroom lamp (:1320–1325); the projector on a loose slide (:1326–1332).

### 4.3 Maps and `tiling`

- Default map `'white'` (2 × 2). `'limewash'` is the same white under a name that gives stock 5. `'grain'` is the 512² noise every shader reads.
- Art maps embedded by `build.mjs:30–37` and loaded by `preload()` (`render.js:179`): `brick, faces, neighbours, road, sal, salFace, stone, wood` (`brick, stone, road, wood` repeat). `sky, citizens, flowers, leaves, market` are in `art/` but are left out of the build.
- Everything else is `canvas(name, w, h, paint, repeat = false, pixels, live = false, ink = false)` (:45) or `lettering(name, w, h, paper, print, paint, pixels)` (:144: one byte a texel, two ink colours, define `INK`). `w, h` are design units, not pixels. Unless `pixels` is given the sheet is scaled to an area budget by name (:53–68): `floor-*` 310 000 px², wider than 4 : 1 54 000, `edition*` 29 500, `note-*` 22 900, `binding*` 17 500, else 37 000; exact size for `ao*`, `detailAO`, `grain`, `shellStripe`, `menu`. Then small print grows the sheet until a character has `goal` texels (:97–112): `[goal, most, room] = ink ? [12, 3.5, 1.3e6] : note- ? [12, 2.6, 1.5e5] : [8, 1.6, 9e4]` (most = largest growth, room = largest area), longest side 2048. A `live` canvas keeps its backing store and is never shelved.
- `tiling` (:1396–1398): `{brick: 0.38, wood: 0.67, granite: 5.7, road: 0.21, stone: 0.5}[map] || bondScale[map] || 0`; `bondScale` (`masonry.js:5`): `saloonTin, oldTin` 1/0.61; `fieldRed, tapestry, flemish, lime, ashlar` 1/2.4; `fishScale` 1/1.92. Non-zero means the texture is laid in **world space**, in repeats a metre, on the dominant axis (:611, :629): the instance's own UVs are ignored and the pattern runs unbroken from piece to piece. Zero means the shape's UVs, stretched over the instance.

### 4.4 Every shape registration

Base (`render.js:268`): `box, plane, ball` (12 × 8), `pebble` (icosahedron), `pole` (14 sides), `twig` (taper 0.32 : 0.5, 7 sides), `cap` (the same taper, 20 sides).

Direct, `shapes.name =` (117 sites; name:line):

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
- `horizon.js`: tankCap:250 (`??=`; the same shape again at `skyline.js:54` and `towers.js:192`)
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

Through a helper, `shapes[name] =` (34 sites; the line of the assignment, then the names passed):

- `render.js:461` `ring()`: `'ring' + (t / r).toFixed(3)`
- `edges.js:27`: `'round:' + a + ':' + b + ':' + c + ':' + edge` (rounded boxes; they collide as boxes)
- `archaeology.js:27` `vessel`: umbrellaInk, chemist, stoneware
- `cinders.js:111` `carbon`: anthracite0–4
- `coachwork.js:107` `bake`: `'shell-' + key + type`
- `drying.js:108` `shape`: hungShirt, hungCloth
- `homes/fortyeight.js:72` `loft`: duckBust, celloCase, `'bias' + n`, `'sloper' + j`
- `homes/plumbing.js:98` `profile`: `'closet' + which`, `'foot' + which`, `'seat' + which`, `'wcLid' + which`, `'washbowl' + (i % 3)`, `'undermount' + (i % 3)`, `'rolltop' + story` or `'enameledTub' + story`
- `homes/river.js:40` `surface`: racingHull, yachtDeck, jib, pennant, sail46, sail146; `:46` `cable`: `'strake' + v`, `'coil' + k`, `'ropeEnd' + k`, whipping, whitespool, `'becket' + s`
- `horizon.js:135` `form`: oneWorld, yards
- `horology.js:148`: swanR, swanL
- `kiosk.js:294`: `'bundling' + k`
- `life.js:14`: cupped, rolled
- `lint.js:30` `ribbons`: `'floss' + k`, `'roost' + k`
- `livery.js:53` `film`: `'decal-stamp' + type`, `decal-violation`, `'decal-fares' + s`
- `luca.js:153`: `'slice' + variant`
- `movement.js:81` `ratchet`: `'cog' + teeth`
- `municipal.js:152` `arc`: ironFoot, ironThroat, ironRim
- `pavement-cafe.js:28` `profile`: demi, saucer, ashBasin, spoon, sugarJar
- `saddles.js:190`: dumplings99, dumplings26
- `soil.js:11` `shape`: sedge, mulch, sett0–2
- `street-cars.js:49` `surface`: bonnet, flank, lip, `'windows' + suffix`, `'sideglass' + suffix`, `'roof' + suffix`, wheelTub, nose, tail, belly; `:96`: `'cab-' + key + s`
- `street-furniture.js:326`: `'ramp' + side + k`
- `tabby.js:162` `pelt`: barnCoat, tomFace
- `timepieces.js:316` `gear`: `'greatWheel' + n`
- `vigil.js:29` `lathe`: swallowTea, oliveGreen, lostBell
- `vines.js:66`: cordate, lanceolate, figLeaf
- `wheels.js:9` `spun`: tyre, rimBead, boss; `:64`: `'forged' + style`

The live list is `Object.keys(shapes)` in the test build.

**Existing clash:** `shapes.frond` is assigned twice with different geometry. `interiors.js:1329` (`leafGeometry()`, run in the `block` stage for the shop palms drawn at :1348) and `street-gardens.js:776` (`gardenAssets()`, run in the later street stage). Shapes are resolved in `finish()`, so the garden frond is the one drawn for both.

## 5. Animation

### 5.1 `animateParts`

```js
export function animateParts(x, y, z, pose, build, radius = 22)      // render.js:281, returns the mechanism
```

Every `add()` inside `build()` goes into a *moving* batch and is remembered with its rest matrix. Each frame `windClocks(time)` (:303) calls `pose(m, time)` with `m` reset to identity; the pose writes a transform **about the pivot (x, y, z) in the group's frame**, and every part gets `pivot · m · pivot⁻¹ · rest`. Read from the code:

- skipped while the pivot is farther than `radius` from the eye (the parts stay where the last pose left them), and for a `'train'` section unless the eye is below −0.25 m and within 24 m of the train;
- a `pose` that returns `true` puts the mechanism to sleep (`m.asleep`); whoever works it next must set `asleep = false`;
- one mechanism is one rigid transform. An articulated thing is several mechanisms (the tabby is four). A call nested inside another's `build` makes an independent mechanism, not a child;
- moving parts get no fine contacts, no remembered floor, no distance cull, no frustum cull, and their baked shadows stay at the rest pose. Each awake mechanism in range re-uploads the instance buffer of every batch it has parts in, every frame;
- `time` is the city clock (section 0): slower for small visitors, stopped by "Street motion" Off. A mechanism that answers a hand should read `performance.now()` as `works.js:86` does;
- `capture(build)` (:324) returns handles `{mesh, i, rgb}` for pieces added inside it, static or moving; `tintPart(part, gain)` (:331); `boundsOf(parts)` (:340). The handles follow their instances through the distance partition (`visibility.js:86–93`).

### 5.2 Every use (76 call sites; file:line, enclosing function, what moves; radius when it is not 22)

Clocks and instruments (city clock)

- `clockpost.js:99` `sidewalkClock`: three hands through `hands(m, t, period)` (`time.js:22`; periods 43 200, 3600, 60).
- `facades.js:329` `cornice`: facade clock hands.
- `interiors.js:1001`, `:1018` `clock`: wall clock, hour and minute hands, second hand.
- `homes/ruth.js:154` `alarm`; `homes/hall.js:117` `locket` (r 2); `homes/afterwork.js:697` hands (r 9), `:717` pendulum (r 11); `timepieces.js:115` `chronometer` hands (r 6), `:362` `skeleton` hands (r 13), `:277` `regulator` pendulum, `:174` `metronome` (r 11), `:323` inside `gear()`: each wheel of a train (r 15); `horology.js:250`, `:266` `weights`: chains stretch and weights fall (r 9, 22), `:306` `tallCase`: gridiron pendulum; `homes/afterwork.js:495` `repair`: a train of gears (r 6).
- `side-b.js:329` `hiFi`: meter needles (r 7). `post-houses.js:365` `cafe`: a gauge needle that follows `mailTime` (r 4). `livery.js:308` `taximeter`: nothing moves; the pose repaints the fare readout when it changes (r 16).

Worked by a hand (wall clock, `performance.now()`)

- `payphone.js:194` `keys`: a key dips (r 1.55). `ivories.js:165`, `:200` `upright`: piano key and hammer (r 6, 4.45). `timepieces.js:40` `serviceBell`: plunger (r 6). `timepieces.js:70` `cuckoo`: the bird comes out. `curios.js:185` `onBicycle`: bell lever (r 3). `pier-match.js:216` `board`: a chess piece lifts and slides, and its solid goes with it (r 6).
- `works.js:79` `mover`: doors, drawers, lids, switches; sleeps when settled.

Things that turn

- `interiors.js:494` `records`: turntable at 3.49 rad/s. `post-houses.js:63` `shopDisc`: a turntable at 1.57 rad/s (r 4). `shop-life.js:291` `toys`: a spinning top. `headhouse.js:233` `turbine`: roof ventilator. `homes/bijou.js:40` `reel`: projector reels (r 7). `homes/friday.js:36` `birthday`: six arms round a post, each at its own rate (r 5).
- `interiors.js:787`, `:797` `toys` and `number45.js:229`, `:240` `wheel` (r 4): Ferris wheels. The spokes rotate; each car is translated round the rim so it stays upright.

Things that sway, drip, flicker

- `toyroom.js:280` `puppet` (r 8), `:426` `balloon`; `livery.js:419` `fir`: air freshener (r 7); `post-houses.js:384` `night`: bead strings shiver (r 4); `october.js:123` `pot`: basil stalks (r 5); `october.js:502` `skiff`: a paper boat rocks (r 6); `saddles.js:294` `saddle`: a dust ball rocks under a door (r 1.31); `street-gardens.js:201` `snail`: eye stalks.
- `drivetrain.js:67` `leak`: an oil drop falls (r 4); `towers.js:81` `leak`: tank drip; `patio.js:320` `grotto`: fountain drops; `station.js:179` `descent`: drips (r 9).
- Stirred by the passing train through `surge(t)` (`survey.js:133`): `vigil.js:162` `votives`: candle flames lean (r 8); `vigil.js:376` `toll`: a bell trembles (r 15); `station.js:98` `catchBasin` (r 4); `perry.js:632` `damp`: nine fig leaves lift (r 17). `vigil.js:92` `porcelain`: three small sprays turn and bob (r 5).
- `shopfronts.js:470` `owl`: the sign's eyes blink. `homes/bijou.js:144`: 34 dust specks in the projector beam (r 5).

Animals

- `pigeons.js:84` `bird`: head and neck peck (two dips and a glance); five birds; the bodies never move.
- `loft.js:273`: one call inside the wrapper `moving` (r 86), used three times: the body and the two wings of one pigeon that flies a spline circuit, hops and settles. The three mechanisms share `move()`.
- `tabby.js:242`: the head turns to a visitor within 2 m; `:369`, `:384`: eyelids and pupils; `:400`: tail (all r 12). `groceries.js:621` `biscuit`: a cat breathes (scale y, r 12), `:652`: ears twitch (r 8). `homes/bijou.js:311` `cat`: breathes (r 4).
- `street-gardens.js:690`, `:719` `nectar`: a bee, body and wings, along the path `fly`. `market-day.js:212` `wasp`: wings (r 2). `homes/prints.js:301` `seedling`: one gnat (r 3). `ballooning.js:19` `crawl`: beetles shuttle along a seam and turn round at each end (r 3.8). `shellbank.js:201` `collembolan`: a springtail jumps (r 2.7). `riders.js:454` `person`: a rider waves (r 125).
- **`sweepings.js:59` `bluestone`: 31 ants that walk** (r 2.4); see 5.5.

Transport

- `toyroom.js:473` `train`: five cars round an ellipse, `a = t·0.533 − 0.361·j`, heading from the tangent (r 16).
- `underways.js:257` `express`: the pneumatic capsule at `capsuleZ(side, t)` (`conduit.js:76`), one run every 25 s (r 21).

### 5.3 Animation that is not `animateParts`

- Vertex shader: `linen`, `sprig`, `leaf` sway (`render.js:521–531`); the `forager` wobble (5.5).
- Fragment shader, from `time`: `fire`, `cinema`, `crosswalk`, `relay`, the oil slicks, `rainpool`, puddle rings, the television's spill.
- A whole section: the train's meshes get `position.z = express(t)` (`render.js:1584`).
- `T.Points`: street dust, window motes, close glints (section 8); `particleLayer` (`life.js:172`): lamp halos and steam, moved in their own vertex shader.
- Falling leaves: one `InstancedMesh` of 123 planes rewritten each frame (`life.js:240–253`, :283–296; 38 under reduced motion; hidden when "Street motion" is Off).
- Live canvases: the television (`homes/channel.js:215` `tv`, repainted by `bulletin(t, p)` :208), the taximeter.

### 5.4 People

- `characters.js`: each person is a `T.Group` joint tree (root → body scaled 1/1750 and modelled in millimetres → spine → torso → head; shoulder → elbow → hand; legs), one merged mesh a joint. They are **not** in the batch system: no section, no distance group, no baked shadow.
- Sal is the only *actor*: `person('sal', 1.73, 0, 0, 0)` (`main.js:1081`; `person` `characters.js:270`, rig id 6), posed by `pose(r, t)` (:354) on `characterTime`, which never stops.
- The seven *neighbours* (`spawnNeighbors()` :943): Writer (id 0), Smoke break (1), Evening edition (2), Shopping (3), Commuter (4), Runner (5), Manny Ortiz (7). `animateNeighbor` (:854) → `write` :614, `breakTime` :656, `read` :734, `puzzle` :697, `walk` :762. They run on the **city clock**: `updatePeople(peopleTime, t)` (`life.js:280`) → `updatePeople(t, crowdTime)` (`characters.js:476`).
- Two-link IK: `reach(first, second, tip, pole, a, b)` (:485).
- `errands.js`: `plans` (:5) for ids 3–5, stages `[x, z, yaw, pause, gesture, ...via]` joined by Catmull-Rom curves; speeds 0.96, 1.21, 2.14 m/s (:47); `errand(id, t)` (:59) → `{x, z, heading, drive, action, gesture, stop, meters}`. `walk()` takes the gait phase from `meters` and side-steps the visitor by up to 0.59 m unless `blocked()` (:846).
- `life.js` `animateStreet()` (:234) returns `(t, peopleTime, animate)`: traffic (`crossings()`), rider faces, leaves, `updatePeople`, the dust cloud.
- Pigeons: `pigeons.js` `bird` :7, `pigeons` :138. The cat: `tabby.js` `tabby` :173.

### 5.5 The ants

The note (v5, 31): "the ants that can be found in the dirt are just bobbing in circles without even turning. this is not how ants move - they walk forward. they should walk forward and turn down into their little ant hole. there can be an endless stream of them coming maybe from above the tree from a point where their spawning into existence is not visible".

**These are the colonies of `ground-life.js`**: the slate-class find with `t < 0.205` (:316), which also turns up on tree-pit earth (section 3). `ants(x, y, z, yaw)` (:218) lays a ring of 78 sand grains, a dark disc for the hole, and six ants in a rough line through the hole:

```js
for (let i = 0; i < 6; i++) {                                              // :235–245
  let along = (i - 2) * 0.0121 + r() * 0.003,
    side = 0.0059 * sin(i * 0.881);
  trailingAnt(
    x + along * cos(yaw) + side * sin(yaw),
    y,
    z - along * sin(yaw) + side * cos(yaw),
    yaw - 0.379 * cos(i * 0.881),
    i === 1 || i === 5,
  );
}
```

`trailingAnt` (:179) builds each ant from four or five `ant` spheres and 18 `leg` boxes, all separate instances of mode `forager`, written once when the patch of ground is built. Their only motion is in the vertex shader (`atAnkle`, :495–502):

```glsl
float radius=1.-smoothstep(.136,.196,distXZ);
#ifdef FORAGER
 P.x+=.0035*sin(time*5.28+P.z*15.);
 P.z+=.004*sin(.73+time*4.26+P.x*16.);
 P.y+=.000069*sin(time*64.+P.x*219.);
#endif
P=m[3].xyz+(P-m[3].xyz)*radius;
```

Why it reads as bobbing in circles:

- every vertex is pushed ±3.5 mm along world x at 5.28 rad/s and ±4 mm along world z at 4.26 rad/s. The phase terms `P.z*15.` and `P.x*16.` change by 0.05 rad over a 3.4 mm ant, so the whole ant slides as a rigid body round a closed Lissajous loop wider than the ant is long, centred on the spot where it was built;
- nothing moves it along its heading. The heading (`yaw − 0.379·cos(…)`) is frozen in the instance matrix, so it never turns; the legs are rigid; the 0.07 mm term is a shiver;
- the phases differ by at most 0.9 rad from one end of the 6 cm line to the other, so all six circle nearly in step;
- at 8 mm `time` runs at 0.28: a loop takes 4.3 s in x and 5.3 s in z;
- the colony is rebuilt, not advanced, every time the eye crosses a 2.5 cm cell.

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

Position is a function of time along a curve, the heading is the curve's tangent, and the wrap at ±0.94 m is the endless stream. The legs do not step there either.

**Fixes for the colonies**, in order of preference:

1. *On the CPU, inside `groundLife`'s closure, with no state.* While building, record for each ant the index ranges of its parts in the `ant` and `leg` batches, their rest matrices, the hole and a starting distance `s0` along a trail. Each frame set `s = (s0 − v·clock) mod L`, place the ant at `hole − s·dir` with a small sideways meander, turn it to the tangent, and over the last 4 mm pitch it down, sink it and scale it to nothing. Because the place is a function of the clock and of a phase taken from the cell's own generator, a rebuild does not make the ants jump. The clock has to be passed in: `main.js:754` → `grains.js:93` → `grains.js:95`. With `L` ≥ 0.2 m the far end needs no hiding: `atAnkle` already shrinks everything beyond 13.6–19.6 cm from the camera. On tree-pit earth the trail can run to the trunk and up it, as the note asks. About 140 matrices a colony a frame. Delete the three displacement lines, or keep only the shiver.
2. *In the shader.* Give the `ant` and `leg` geometries one instanced `vec4` attribute (ant centre x and z, `s0`, trail yaw), declared above `main()` under `#ifdef FORAGER` (a change to the vertex shader in `render.js`, not only to `atAnkle`), and replace the three lines with a translation along the trail, a rotation about the ant's centre and the dive near `s = 0`. The fade must then use the moved centre, not `m[3]`.
3. *Authored.* Drop the procedural colony and build colonies at the eight tree pits with the `sweepings.js` pattern. Simplest, but ants then appear only where they are built.

Capacity: the `ant` batch holds 176 instances and `leg` 505 (:152–153); a colony uses 26 and 108, so the legs run out during the fifth colony. On slate-class ground a find is a colony in one 10 cm cell in ten, about 3.6 colonies within the 0.33 m radius on average (derived from the constants, not counted on screen), so legless ants are already possible. More ants need bigger batches.

## 6. Sound (`sound.js`)

### 6.1 Public API

`soundscape()` (:8) returns (:433–580):

| method | use |
|---|---|
| `listen(p, feet, speed, yaw, t, animate)` :335 | once a frame (`main.js:745`). Remixes at most every 37 ms. `speed`, the city rate, repitches every voice. `animate` false ("Street motion" Off) stops `events()`, so every occasional one-shot; the looping beds go on. |
| `heard()` :436 | what reaches the listener now, loudest first: `[key, space, gain, lowpass]` |
| `piano(midi)` :441 | `ivories.js:161`, `:219` |
| `bytes()` :458 | decoded sample bytes, for `?budget` |
| `toggle()` :463, `pause(state)` :472 | sound on or off (the `AudioContext` is created on first use); suspend |
| `depth(n)` :476 | the size index, for the reverb and the street filter |
| `land(force)` :480 | footfall, from `stepMotion` |
| `hand(kind = 'door', opening = true)` :492 | small dry cues: `switch, locked, door, cupboard, drawer, fridge, lid, paper, cloth, glass, metal, ding, thud, key`; anything else a small tock. `opening` false is the way back (a door meeting its frame). Users: `works.js:121, :131, :226`. |
| `travel(up)` :532 | the brushed tone of a size change |
| `buzzer(index)` :539 | `landings.js:666` |
| `bicycle()` :543 | `curios.js:202` |
| `keypad(row, column, calling)` :550 | `payphone.js:210` |
| `receipt()` :557 | `livery.js:334` |
| `counter(twice)` :566 | `timepieces.js:59` |
| `win()` :577 | |

A touch handler is called as `use(audio, notify)` (`touch.js:85` `activate`), `audio` being this object. All of the cues above are non-positional, are not muffled by walls and are not repitched by the city rate.

**Not found:** any public way to play one of the *recordings*, or any sound at a position, from a handler. `start()` is private. A positional one-shot needs a new method that wraps `start(key, space, volume, point, range, pitch)`; a room-space voice must be given a `point` (the room branch reads `point[0]`).

Private building blocks: `rush(length, peak)` :77 (a breath of noise), `knock(key, volume, rate, delay)` :89 (a sample, dry, with a reverb send), `creak(length, from, to, volume, delay)` :105, `impact(length, hz, decay, noise)` :128, `chime(freq, offset, length, volume, type, pan)` :141, `ring(root, delay, vol, pan, scale)` :163.

### 6.2 Recordings and where each is used

`art/sound/*.mp3` are embedded by `build.mjs:38–41` as `window.field` and decoded in `init()` (:55). Sources and licences: `docs/field-recordings.md`. Recipes: `scripts/sound.mjs` (22.05 kHz, mono except `traffic`).

| file | used |
|---|---|
| `avenue` | bed, space `road`, 0.395 (:200) |
| `motors` | bed `road` 0.287 (:201); bed `duct` at pitch 0.46, heard only in the tubes and the vault (:207) |
| `footsteps` | bed `cafe` at (−7.84, 1.4, −8.79), range 4.21 (:202); bed `telly` at (17.176, 11.356, 11.337), range 2.35 (:203) |
| `oven` | bed `pizza` (:204) and pops (:227–229); see 6.4 |
| `traffic` | a passing car every 26–44 s, `road` (:217) |
| `turn` | a car turning at one end of the block every 16–37 s (:219) |
| `wand` | milk steaming, `cafe`, every 26–57 s (:222); and, at pitch 1.62, the post capsule passing in the tubes (:319, with the synthetic `catch` :318) |
| `cup` | cup on saucer, `cafe`, every 10–27 s (:225) |
| `dove` | space `bird`, every 9–26 s, from the roof or from either pavement (:232) |
| `wings` | `bird`: on the roof (:238), and when the visitor comes within 1.3 m of the street pigeons (:328) |
| `drip` | `bird`, at the roof tank (:240); space `water` underground (:243) |
| `local` | the train, space `train`, timed by `trainTime` (:264) |

Synthetic: `trio` (`trio.js`, rendered once when idle) is the `radio` bed on the roof at (−6.578, 14.121, −16.743) (:205) and the `club` bed at (19.72, 1.16, −10.28), range 5.74 (:206); `tick` and `tock` for the `heirloom` clock (:271) and the `watch` shop (:274); `landing`, `catch`, `snap`, `latch`, `wood`, `runners`, `leaf` (:66–74); the chimes.

### 6.3 Declaring a positional sound

A loop is a row in `addBeds()` (:198–209); `listen()` starts it as soon as its sample is decoded:

```js
[key, space, volume, point | null, range, pitch, loop, offset]
```

An occasional one-shot is a line in `events()` (:216): `occasional(key, early, late, first, fn)` (:210) calls `fn` at a random interval of `early…late` seconds of city time, the first after `first`; `fn` calls `start(key, space, volume, point = null, range = 1, pitch = 1, loop = false, offset = 0)` (:174). Each voice is `source → lowpass → gain → stereo pan → master`, with a send to the reverb.

### 6.4 The oven fire, exactly

```js
['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true],                 // :204, the looping bed
occasional('oven', 9.2, 14.1, 5.99, () =>                                      // :227–229
  start('oven', 'pizza', 0.2, [21.31, 1.7, -1.38], 2.5, rand(0.66, 1.02)),
);
```

One recording does both jobs. The bed loops it at 0.463 from the oven mouth with a 3.44 m range. Every 9.2–14.1 s a second copy of the *whole* cut is laid over it at 0.2, repitched 0.66–1.02, from a point 29 cm higher with a 2.5 m range. There is no separate crackle sample and no synthesis. The pops stop when "Street motion" is Off; the bed does not.

The cut (`scripts/sound.mjs`):

```js
oven: [852107, 0.32, 7.97, 87, 7980, 0.681],          // :22  source id, start s, length s, high-pass Hz, low-pass Hz, loop overlap s
const finish = { oven: 'lowpass=f=3600:p=2,alimiter=limit=0.11:attack=1:release=40:level=0' };   // :33
```

and, by the comment at :26–32 and `docs/field-recordings.md:20`, the checked-in `art/sound/oven.mp3` has had a second pass over three copies end to end, keeping the middle one: `volume=3,lowpass=f=1400:p=2,alimiter=limit=0.1:attack=1:release=60:level=0`. The loop is 7.29 s long (7.97 less the 0.681 s cross-fade), 32 kbit/s. Softening it further is a matter of that filter chain, of the two volumes, or of dropping the overlaid copy.

### 6.5 How walls and floors muffle (`listen`, :335–428)

`depth = max(0, −4 − p.x, p.x − 15.35)`; `vault = feet < −0.404`; `pipe = below(p.x, feet)`; `roof = p.y > 13.49`; `room = clamp(depth / 2.98) · (1 − 0.68·clamp((depth − 10.502) / 1.438))`, 0 on the roof; `up = p.y > 3.94 && !roof`.

Distance: `gain /= 1 + (d / range)^2.88`, the vertical part of `d` weighted 1.21; pan from the bearing.

By `space`:

- `road`, `bird`: gain × `(1 − 0.741·room)`, × 0.74 upstairs; 0.698 on the roof; 0.041 underground. Low-pass `15350 / (1 + room·11 + …)` (17 in place of 11 upstairs); 263 Hz underground.
- `radio`: full on the roof, × 0.019 elsewhere. `train`, `duct`, `water`: by `vault` and `pipe`.
- **Any other space name is a room** (`cafe, telly, pizza, club, heirloom, watch`, or a new one; :392–421). With `storey(y) = y < 3.94 ? 0 : 1 + min(3, floor((y − 3.94) / 3.15))`, `house(z) = round((2 − z) / 10)`, and the side of the street decided at x = 5.675:

| listener | gain × | low-pass |
|---|---|---|
| same house, same storey, indoors | 1 | 12 900 Hz (`telly` 2510, `heirloom` 1527) |
| in the street within 5.24 m in z of the source, source on the ground storey | 0.42 | 2060 |
| same house on another storey; or in the street or on the roof within 5.24 m in z of an upstairs source | 0.063 | 650 |
| next door, same side, same storey | 0.05 | 300 |
| anywhere else: two doors away, next door on another storey, indoors across the street, the tubes, the vault | 0.015 | 507 |

The model knows houses and storeys only. It has no partitions within a flat and no doors: a new room sound is muffled by its coordinates alone, and a `mover` door changes nothing audible.

`homes/channel.js` has no audio code. The television's sound is the `telly` bed.

## 7. Daylight through windows (`daylight.js`)

### 7.1 The bake

- One depth texture holds both rows of houses: `width = 2304, height = 800` (:8–9), `new T.WebGLRenderTarget(width, 2 * height, { format: T.RedFormat })` with `new T.DepthTexture(width, 2 * height, T.UnsignedShortType)` (:22–23). So 2304 × 1600 texels of 16-bit depth, nearest-filtered (the `DepthTexture` default), no comparison sampler. The west row is drawn into rows 0–799, the east row into 800–1599 (`target.viewport.set(0, i * height, width, height)`, :67).
- Each row is one `OrthographicCamera` whose projection is written out by hand as a shear (:26–51). With `d` the distance in from the façade plane (x = −4 west, 15.35 east): `u = (z − dz·d + 23) / 40`, `v = (y + dy·d) / 14`, `depth = (d + 2.4) / 12`. A texel is one line of light crossing the façade plane, and the map stores how far along that line the first surface is. It covers z −23…17, y 0…14, d −2.4…9.6 (awnings and sashes outside; the room and the stair hall inside).
- `slope` holds `[dz, dy]` for each row (:14–18). `sunward = roomSun[0] > 0 ? 0 : 1` (:12). With `roomSun = [0.806, 0.309, −0.504]` (`weather.js:12`) the west row (index 0) takes the true sun direction, `[0.6253, 0.3834]`; the east row keeps `[0.18, 0.16]`, a stand-in for light returned by the lit fronts opposite. `beamRow` (:20) is the GLSL test for "this point is in the row with the beam", here `'P.x<0.'`.
- `bake()` (:54–76) renders the scene twice into that target with the `baking` uniform set. It is called by `sunlight()` (`render.js:1522`), which then renders the sun shadow map. What shades and what does not (`render.js` fragment shader): the texture cut-out still applies (`tex.a<.47`, :653); every transparent mode writes no depth at all (`depthWrite: !glass`, `material()` :1372–1390: `glass, powder, bottleglass, prism, engineOil, gearOil, auto, scar, haze, lightgap, projected, wired, glaze, vitrine, frontage`); `city` and `ledge` are discarded (:606–607); nothing beyond |z + 3| > 21.91 (:655); station sections (`transit-light.js:30`) and the skyline (`horizon.js:19`) not at all. Everything else writes depth and returns (:656).
- Baked at the end of `warm()` (`render.js:1520`) and again on `webglcontextrestored` (:1545–1554, which first makes every section visible). Only what was built before `warm()`, in the pose it had then, shades the window light: a `works.js` door or lid leaves the light as it was with the part at rest.

### 7.2 Sampling

`openPane` (:93–108), complete, with the template values filled in (`sunward` is 0, the size is 2304 × 1600):

```glsl
float openPane(vec3 p,vec3 normal,float incidence,float depth){
 if(depth<.01||depth>7.94||p.y>13.48||p.y<-.002 ||incidence<.001)return 0.;
 vec3 uvw=projectWindow(p+normal*(.012+.013*(1.-incidence)));
 vec2 edge=vec2(uvw.x,2.*uvw.y-step(0.,p.x));
 if(min(edge.x,edge.y)<.002||max(edge.x,edge.y)>.998)return 0.;
 float r=(p.x<0.)==true?1.21+.43*depth:6.+4.2*depth;      // the beam row : the other row, in texels
 float t=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
 vec2 disk=vec2(cos(t),sin(t));
 float a=0.;
 for(int i=0;i<9;i++){
  vec2 d=disk*(sqrt(float(i)+.38)*r*.333)/vec2(2304.,1600.);
  a+=step(uvw.z-.0013,texture(daylight,uvw.xy+d).r);
  disk=mat2(-.737,.675,-.675,-.737)*disk;
 }
 return a/9.;
}
```

- Called once a fragment from `interiorLight` (`illumination.js:96`, the call at :135) for every surface inside a building. The result scales one term: `amb+=day*aperture*strength*vec3(1.883,1.22,.551)*incidence` (:153). In the beam row `strength` also asks the street shadow map whether the sun reaches that pane, at the point where the ray leaves the glass (:137–143).
- Resolution. A texel is 17.4 mm along z by 17.5 mm up the façade. On a floor that is 17.4 mm × 45.6 mm (17.5 / 0.3834) in the beam row and 17.4 mm × 109 mm in the other; on a side wall 27.8 mm × 17.5 mm in the beam row. Depth: 16 bits over 12 m, 0.18 mm.
- Filter. Nine nearest-texel lookups on a spiral, tap i at `sqrt(i + .38)·r/3` texels, the outermost at 0.96 r. `r` is 1.2 to 4.6 texels across a shop in the beam row and 6 to 39 in the other (a deliberate blur). Each tap is a hard comparison, so there are ten levels. The spiral's starting angle is a hash of the screen pixel, not of the world position. No hardware comparison, no bilinear weights.
- Bias. The sample point is first pushed 12–25 mm off the surface along its normal (21 mm on a floor in the beam row, where `incidence` is 0.31), then the test allows 0.0013 × 12 m = 15.6 mm. So nothing lower than 2 cm casts a window shadow on the floor it stands on, every shadow on a floor ends 5.5 cm short, and an occluder must be 1.6 cm nearer the glass than what it shades.
- The sun shadow map is filtered the same way (`shadowAt`, `render.js:558–571`): 12 taps, radius up to 2.2 texels of 2560 (a texel is 25 mm × 14 mm; `sunEye` :468), bias 0.00061 × 111 m = 6.8 cm, the same screen-pixel hash.
- What a beam edge looks like, by construction: one-texel steps softened over 1–4 texels by nine dithered taps. The grain is fixed to the screen, so it crawls across a surface whenever the camera moves; on a floor in the beam row the filter is 4–15 cm across along z and 10–40 cm in depth, which at 8 mm fills the view. If that is to be cured: bilinear weights on the four texels round each tap (`textureGather`), or a comparison sampler with linear filtering (then `windowMotes` and `closeAir`, which read the same texture as plain depth, need their own copy of the test); and key the dither to `P` instead of `gl_FragCoord`.

### 7.3 The pale saw-tooth strip in `notes/image/glitchy-floor.jpeg`

It is not daylight. It is two surfaces at exactly the same height competing for the depth buffer.

- The picture arrived with the note "glitchy floor when moving" (`notes/ideas-and-issues-v3.md:13`) in commit `8bd282d`. In that tree the doorway in each flat's back partition had a plaster head `wall(0, level + 2.775, -7.94, 1.15, 0.75, 0.12, plaster)` (`landings.js:70` there), top at `level + 3.15`: the floor line of the storey above. That storey's floor was `box(0, -0.06, -4, 10, 0.12, 8, 0xe6c294, 'wood')` (`upstairs.js:339` there), top on the same line. So in every upstairs doorway a 1.15 m × 0.12 m rectangle of plaster lay in the plane of the boards, between the two door casings. Those are the teal posts in the picture, and the strip is that 1:10 rectangle seen at a slant.
- Why teeth. Both faces give the same depth to within rounding, so the depth test is decided by the last bit. On a level surface, seen by a camera that is not rolled, depth is constant along a screen row: within one row the winner changes at one or two places, and from row to row those places jump. The result is horizontal runs of plaster of unrelated lengths, aligned with the rows of the screen and not with the boards or with any texel grid. One long side of the strip is straight because it is the real edge of the rectangle. The two pale tones are the 2× multisampling (`photography.js:115`): the test runs for each sample, so a pixel is boards, plaster, or half of each. It "glitches when moving" because any change of the camera changes the rounding.
- Why it is not the window map. The strip is paler and greyer than the boards and of constant tone, where a beam multiplies by (1.883, 1.22, 0.551) and grades through ten levels; its teeth follow screen rows, where a beam's steps would follow 17 mm × 46 mm texels fixed in the room; it begins and ends at the door casings.
- Already fixed, in commit `77334a3`. `add()` shortens a flush head (`render.js:398–406`):

```js
if (kind === 'box' && e[5] > 0.5 && Math.abs(e[1]) + Math.abs(e[9]) < 1e-5 &&
    floors.some((y) => Math.abs(e[13] + e[5] * 0.5 - y) < 0.002)) { e[5] -= 0.024; e[13] -= 0.012; }
```

  and `probe.thresholds()` (`tests/probe.js:246–271`) takes the midpoint of every door on every storey (street doors excepted), casts a ray down from 9 mm above the floor line of the storey over it, and fails with `['door head', x, z, j, n]` unless exactly one upward box face lies within 0.03 mm of that line. Today's head, `wall(0, 2.746, 0, 2 * half, 0.808, 0.12, plaster[id])` (`landings.js:205`), is still written flush and is lowered 24 mm into the 12 cm slab (`upstairs.js:182`) by that rule. By reading, the strip can no longer occur; this was not looked at on screen.
- What the rule does not cover, so the same artefact can be built again: a box 0.5 m tall or less; a box tilted about x or z; any kind other than `box` (a `plane` laid at a floor height, a `pole` end, a custom shape); two faces in one plane at any height that is not a storey line (a landing, the road at −0.12, a roof deck, a table top with an inlay) or in any vertical plane. `thresholds()` looks only over door midpoints and only at `BoxGeometry`.
- Fixes, smallest first. (1) A rule for authors: no visible face ends in the plane of another visible face. Stop 2 cm short or run through; a decal sits proud by an amount read from the table below. (2) In `material()` (`render.js:1370`) give the decal modes `polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2`. No polygon offset is used anywhere in `src/` now; it costs nothing and compiles no new program; the price is that at a grazing angle a decal can show through the last pixel row of a thing standing on it. A plain `lit` plane used as a decal (the doormat, for one) shares its material with boxes, so it needs a variant of the material for kind `plane`. (3) Widen the test: cast down on a 10 cm grid over every storey and fail on a second upward face within 1 mm of the first.

**"Especially at a small scale when moving slightly textures often glitch"** (`notes/ideas-and-issues-v5.md:17`). Cause not found: nothing in the code is wrong at one place. Three things get worse as the visitor shrinks. They are given likeliest first; the ranking is an inference from the constants, and none of them was observed.

1. *Depth precision.* `eye.near = Math.min(0.078, stature * 0.113)` (`main.js:487`), far plane 460 m, 24-bit depth (`photography.js:116`). One depth step at distance z is about `z² / (near × 2²⁴)`, so a layer δ proud of the surface behind it, seen square-on, starts to fight beyond `sqrt(δ × near × 2²⁴)`:

| visitor | near | step at 3 m | at 8 m | at 20 m | δ = 0.5 mm fights beyond | 1 mm | 2 mm | 4 mm |
|---|---|---|---|---|---|---|---|---|
| 1.75 m | 78 mm | 0.007 mm | 0.05 mm | 0.31 mm | 26 m | 36 m | 51 m | 72 m |
| 34 cm | 38 mm | 0.014 mm | 0.10 mm | 0.62 mm | 18 m | 25 m | 36 m | 51 m |
| 7 cm | 7.9 mm | 0.068 mm | 0.48 mm | 3.0 mm | 8.1 m | 11.5 m | 16 m | 23 m |
| 8 mm | 0.90 mm | 0.59 mm | 4.2 mm | 26 mm | 2.8 m | 3.9 m | 5.5 m | 7.8 m |

   The decals in the game are 0.19–0.46 mm (`powder` planes: `homes/bijou.js:271`, `homes/hall.js:452`, `luca.js:394`), 0.6 mm (doormats, `landings.js:318`), 0.92 mm (`lightgap`, :255), 2 mm (`scar`, :188) and 4 mm (the lobby strip, :94) proud. At 8 mm every one of them is inside its fighting distance across a room, when it is seen from above or face-on: a poster or a scar on the far wall, a floor decal seen from a shelf, a stair or a table. A decal on the floor the visitor stands on is safe (seen at a graze the gap along the ray grows: it fights only beyond `δ × near × 2²⁴ / eye height`, about δ × 2·10⁶). The zoom (`easeZoom`, `main.js:374`) magnifies exactly the unsafe cases. Cure: the polygon offset of fix (2) above. The structural cure is a float depth buffer with reversed depth (three 0.187 has `reversedDepthBuffer`, which needs `EXT_clip_control`), and then every depth read in `photography.js`, `lens.js`, the bakes and `farPosition` must be turned round.
2. *Shadow grain fixed to the screen* (section 7.2). Both filters dither by `gl_FragCoord`. A penumbra that is a hand wide at full size is the whole field of view at 8 mm, and its grain reshuffles with every small move.
3. *World coordinates in 32-bit floats.* The vertex shader computes `P=(m*vec4(position,1.)).xyz` in world metres and `gl_Position=projectionMatrix*viewMatrix*vec4(P,1.)` (`render.js:517`, :533). A float near x = 21 or z = −18 has steps of 1.9 µm (0.95 µm between 8 and 16 m, 0.48 µm between 4 and 8), and one pixel at 1080 rows covers 12 µm on a surface 1 cm away. Two effects, both emulated (the shader's arithmetic repeated in 32-bit floats outside the game): (a) the relief normal is built from screen derivatives of `P` (`vec3 a1=dFdx(P),a2=dFdy(P)`, `relief.js:181–185`; the same construction at `render.js:730–732` and `transit-light.js:121–123`). For an 8 mm visitor in the east shops the bump vector comes out at least 3–8 % wrong on average within 3 cm, and more than 0.1 off on 2–6 % of pixels within 1.5 cm, in a pattern that changes with every move of the eye; half that in the west shops, under 0.5 % near x = z = 0, under 1 % at 7 cm and above beyond 3 cm. (b) Vertices 3 mm from an 8 mm eye land 0.2 px off on average and up to 1 px (east shops), at most 0.3 px at 1 cm. Cure for (a): pass `P − cameraPosition` from the vertex shader as its own varying and take the derivatives of that (the subtraction is exact; the small numbers interpolate cleanly). Cure for (b): transform that same relative position with `mat3(viewMatrix)`.

   To tell the three apart on screen: (1) flickers in patches on things metres away and stops when `eye.near` is raised; (2) is grain inside shadow edges only; (3) is confined to the nearest centimetres, is stronger east of the street and north of z = −16, and vanishes near the origin.

## 8. Dust and motes

### 8.1 Everything that draws dust

| what | where | when it is drawn | where it can be |
|---|---|---|---|
| street dust | `life.js:254–275`: `T.Points`, 1050 points, `PointsMaterial` size 0.016 in world units, additive, 0xffd98a at 0.61 | always (never hidden) | fixed box x −11…15, y 0.1…5, z −18…13, the whole cloud swaying ±0.53, ±0.15, ±0.6 m (:281). It is not clipped to the street: it reaches 7.5 m into the west shops and 1 m up their first storey. With size attenuation a point is about a centimetre across in the world, whatever the visitor's size |
| window motes | `windowMotes` `daylight.js:113–165`: 412 additive points | eye inside a building, or within 0.42 m outside the façade, 0 < y < 13.41 (:161) | snapped to the visitor's storey floor and address centre (`render.js:1616`); 0.4–4.6 m in from the glass, ±4.35 m along z, 0.09–2.7 m above the floor; a point shows only where one tap of the window map says it is lit (:140), fading out between 4 and 7.9 m from the eye |
| close glints | `closeAir` `daylight.js:169–234`: 322 points | `lens.height < 0.137` (the 7 cm and 8 mm sizes), set each frame at `render.js:1566` | a cube of 54 body heights round the eye that wraps as the eye moves, seen from 0.5 to 26 body heights away; outdoors lit by one tap of the sun shadow map; indoors by one tap of the window map, and only at y ≥ 0 and depth ≤ 7.91 (:208–211) |
| projector specks | `homes/bijou.js:144` (an `animateParts`) and mode `projected` | with their section | the beam in the Bijou flat |
| dust ball | `saddles.js:294` (an `animateParts`) | with its section | under a saddle stand |
| `powder` planes | mode `powder` (section 4.2) | with their section | flat stains 0.2–0.5 mm above a surface |
| grit and finds | `ground-life.js` (section 3) | 8 mm size only: `p.y - feet < 0.0125` (:390) | within 22 cm (grit) or 33 cm (finds) of the eye, laid on `ground()` |
| pebbles and chips | `grains.js` `tile()` :41 (section 3) | eye less than 0.56 m above the feet (:97): 34 cm and below | 7 × 7 one-metre tiles round the eye, laid on `elevation()` |

Also `particleLayer` (`life.js:172`: lamp halos and steam, two draws; `setGlint` :164 switches a halo off) and the guide's glints (`last-steps.js:15`). Neither is dust.

### 8.2 Why dust floats over the open letter boxes

The letter box in a shop floor is not a hole in any mesh. It exists in two places only: a `discard` in the floor's shader (`#ifdef SLAB`, `render.js:597–602`) and the walking surface `underfoot()` (`conduit.js:31`). The opening is 23 cm long (depth 7.235–7.466 from the façade) and 5.2–7.3 cm wide, at the eight `stops`.

The ground-level scatter knows neither. `ground()` (`ground-life.js:74–83`) ends with `return elevation(x, z, feet)`, and `elevation()` indoors is `floors[floorIndex(from)]` (`geography.js:164`): 0 right across the opening. So at the 8 mm size the grit and hairs (two pieces for each square centimetre of an oak floor, :428–468) and the finds are laid at y = 0 over the hole exactly as on the boards beside it: some 280 pieces across one opening. They also persist on the way down: `worldY` stays the storey floor while the feet are within 3.1 cm of it (:402), grit is kept while `abs(g - feet) <= 0.039` (:436) and finds while `abs(y - feet) < 0.028` (:424), so the carpet hangs overhead for the first 3–4 cm of the descent, five body heights. `grains.js` does the same for the larger sizes: `y = elevation(x, z, level)` (:50), and its only indoor exception is `address(x, z).depth > 7.75` (:52), while the opening is at 7.24–7.47. At 16 pieces a square metre that is a pebble over about one opening in five, in the same place every time.

The airborne points are not the cause. The street dust holds 0.27 points a cubic metre, barely reaches the west openings (x −11.47…−11.24 against a cloud that ends near −11.5) and never the east ones. The motes and the close glints hang in the air over boards and opening alike, only where the window map says lit, and the glints are not drawn below y = 0 indoors.

### 8.3 Fix

In `ground-life.js` (`conduit.js` imports only `time.js`, so there is no cycle):

```js
import { station, slot, end, lip } from './conduit.js';
// The floor shader cuts lip(d) + 0.002 either side of the stop (render.js:601).
export const overSlot = (x, z, reach = 0.011) => {
  if (x >= -4 && x <= 15.35) return false;
  const { d, offset } = station(x, z);
  return d > slot - reach && d < end + reach && offset < lip(d) + 0.002 + reach;
};
// in ground(), in place of the last line:
if (feet < 1 && overSlot(x, z)) return NaN;      // ground storey only
return elevation(x, z, feet);
```

Both callers already drop a non-finite ground (:424, :436). The 11 mm margin is the jitter of a piece round its cell point (±2.55 mm on each axis, :448–449) plus the longest grit hair (7.3 mm, :457); it also covers the small finds. One find does not fit in it: the long hair of `found()` (:260–273, `0.039 + r() * 0.09` m long, the branch `t < 0.147`, that is `kind < 0.075` in the loop at :416). Add `&& !(level === 0 && kind < 0.075 && overSlot(u, v, 0.13))` to the test at :424. Every cell is seeded on its own (`hash(i, j, …)`, :415 and :430), so nothing else moves.

In `grains.js` `tile()` the test must not `continue` before the remaining random draws of that piece, or every later piece in the tile changes. Compute `const over = indoors && !level && overSlot(x, z, 0.01);` after line 53 (`level` there is a height, 0 for the ground storey; 1 cm is half the longest chip) and call `(over ? skip : chip)(…)` and `(over ? skip : pebble)(…)` with `const skip = () => {};`, so the arguments are still evaluated.

Optional, a separate matter: the street dust is drawn inside the west shops at a size that ignores the visitor's size. Hide `mote` when the eye is more than 0.3 m inside a building (`address(x, z).depth > 0.3`), or clip its box to x −3.5…14.9.

## 9. Budgets and checks

### 9.1 Builds and entry points

- `node build.mjs --test` appends `tests/probe.js` to `main.js` before bundling (`build.mjs:15`), so the probe runs in the game's own scope and reads `fits`, `footing`, `heights`, `hides`, `eye`, `scene` directly. Output `.local/test.html`. `tests/budget.js` is pasted ahead of the bundle in the test build only, and runs only for `?budget` (`build.mjs:54`).
- `?check` (`tests/probe.js:848–872`) waits for `gameReady`, runs `check()` and nine more lists, and shows the failures as JSON or "N hiding spots passed collision, route and tag checks…".
- `?budget` (:831–847) shows a live table: `buffers`, `textures`, `targets`, `heap` from `tests/budget.js`, `audio` (`audio.bytes()`), `images` (`probe.stats().backingBytes`, :132), and their sum as "Tracked".
- Also on `window.probe`: `whatBlocks(x, z, h, from)` :32, `canStand(x, z, h, y)` :45 (`{fits, feet}`), `at(x, z, yaw, pitch, n, level, aerial, seconds)` :326 (place the eye), `passes()` :352, `state()` :272, `track()` :367, `aim(d, i, offset)` :374, `clearance()` :29.
- `tests/clearance.js` `clearance(scene, fit, ground)` returns `{ at, audit }`; `audit(xa, xb, za, zb, h, y, step = 0.3, n = 5)` counts samples that `float` or are `buried`. It is not part of `?check`.

### 9.2 Budgets

- **Memory: a 500 MB target for tracked resources** (`README.md:81`). No code enforces it. `tests/budget.js` hooks `bufferData`, `texStorage2D` and the two `renderbufferStorage` calls. A texture counts `w × h × bytes × (1 − 4^−levels) × 4/3`: 5.33 bytes a texel for a colour canvas with its mipmaps (512² = 1.4 MB, 1024² = 5.6 MB, 2048² = 22 MB), 1.33 for lettering (one byte a texel, `t.format = T.RedFormat`, `render.js:165`), 1 for an AO mask (:121). `images` adds 4 bytes a texel for every canvas that still holds its backing store (live canvases). An instance is 64 bytes of matrix and 12 of colour.
- **There is no measured head-room.** The last recorded total is 463 MB after a forced collection and 548 MB transient, at 1920 × 1080 (`docs/overnight-checks.md:25`). That was before the lettering change that took textures from 303 MB to 347–350 MB (`agents/claude/done/034-a-real-sink-and-signs-you-can-read.md:41`, `agents/claude/HANDOFF.md:27`), and before everything built since. On paper the total is already about 510 MB. Treat the budget as spent: measure with `?budget` before and after, and pay for a new sheet by shrinking or sharing another.
- **Draw calls and triangles: not found.** There is no numeric budget anywhere in the repository. `probe.passes()` (:352) returns `[calls, thousand triangles]` for each render of the scene inside one `draw` (the camera pass and any mirror or reflection pass that is live). Each new batch key `kind:map:mode:section:moving` is one more draw in every pass that sees its section. The only run-time guard is the resolution governor (`main.js:761–768`): a counter gains 1 for a frame over 39 ms and loses 2 otherwise; past 85, `quality *= 0.84`, while `quality > 0.64`.
- **Shader programs:** one for each combination in use of mode, `INK` and station shader (section 4.1). All are compiled in `warm()` before play, which is the longest wait of the build (`render.js:1500`). A new mode lengthens it; a new map or shape does not.
- **Fixed capacities** that fail silently when exceeded: the pebble, chip and reed batches of `grains.js` (5000, 1000, 1300, :34–36; a full batch drops the piece, :27); the eight batches of `ground-life.js` (`flint` 6600, `chip` 4100, `disc` 431, `pearl` 643, `curl` 80, `tuft` 7120, `ant` 176, `leg` 505, :146–153; same rule, :135); eight lamps for each building storey (section 0).

### 9.3 What `?check` runs

| function (`tests/probe.js`) | asserts | new content that fails it |
|---|---|---|
| `check()` :763–829 | for the three hide lists (1.75 m, 34 cm, 7 cm): a flood from (−0.474, 9.43) over a 15 / 8.4 / 3.8 cm grid using `fits` and `elevation` (steps up to 0.161); throws `Escaped block at` if it reaches x < −22.09, x > 33.421, z < −23.2, z > 17.2, or upstairs x outside −15.5…26.75 (:791). Then for every hide: one of 48 spiral points at radius `h(1.24 + 0.035 i)` is flooded, fits, and tags Sal from there (`reachable`); the hide itself fits (`free`); `route()` reaches it with every leg `clear` at that size (`route`) | a solid on a hide (`street.js:33 streetHides`, `interiors.js:70 shopHides`, `upstairs.js:45 upstairsHides`, `beyond.js:4 additionalHides`) or filling the ring round it; anything between that ring and Sal; narrowing the only way to a hide below body width plus one grid step (0.70 m, 0.19 m, 0.06 m); a gap in a boundary wall |
| `thresholds()` :246 | exactly one upward box face on the floor line over every door midpoint (section 7.3) | a box whose top lies in the plane of a floor in a doorway; a missing floor there |
| `tubes()` :140 | an 8 mm visitor walks, millimetre by millimetre, down each of the eight letter-box ramps, along the run, up the next, and across the east–west crossing, ending at the exact levels `invert`, 0 and `feederY`; 7 cm fits nowhere in it | a solid or a contact-mode piece (section 2.2) on the line through a stop, from 10 cm in front of its slot to the back of it, or in a run |
| `station()` :175 | grate ladders, the exchange, rail step, scupper, rail shelf, vigil ledge, the arches at all four sizes, the platform steps to 0.1 mm, train continuity | anything on the platform edge, in an arch, or on those steps |
| `rooms()` :413 | for all eight houses: stair arrows; a full-size route from the street start to the stairs with every leg clear (`main aisle`, :436–441); every stair leg at all four sizes both ways (:442–452); every door both ways, where a shut door passes only 7 cm and 8 mm (:453–462); roof passages, landings, railings and edges (:468–497); yard doors, links, pickets, posts (:498–518); a pull-up and return at 7 cm and 8 mm on every `handhold` whose base is above 3 m and at thirteen fixed ground-floor points (:542–557: landing within 0.2 mm, `missing handhold`, `bad landing`); the service mast; the tank ladders at four sizes; the flour bin, the bakery ladder, the ash slot; `covered opening` (:666: no instance other than mode `petal` over the dig cut at (−19.099, 15.636) or the bakery hole); the yard cut; the garden bridge | furniture across a shop's door-to-stairs line (leave 0.70 m); anything on a stair, in a door swing or on a roof passage; a contact-mode piece on a handhold's foot or landing (it changes `footing` by more than 0.2 mm); a prop over the two openings |
| `roofWalk()` :110 | two sloping roof walks at 7 cm and 8 mm, and that 34 cm and 1.75 m cannot follow | solids on those two strips |
| `workshopChecks()` :48 | named crossings at 7 cm and 8 mm that must end within 2.4 mm of a stated height: the toy house stairs at No. 45, the payphone, the watch bench, the long-case clock, a roost, a lock, a sofa, a folded page; and three places where 7 cm or 34 cm must not fit | any new piece in those miniatures |
| `hallViews()` :390 | from the pavement at each shop door, at 7 cm, the stair hall behind the shop is still being drawn | changes to `section()` culling; moving a stair hall's boxes |
| `street()` :708–762 | road paint is a 1.8–3.4 mm step; `Check meter` is reachable and not through a car; all 88 piano keys answer by name; the three walkers (`Commuter`, `Runner`, `Shopping`, exactly three) never fail `fits(x, z, 1.4, 0)` over 920 samples at 0.1 s (:742–753); both street closures shut to 7 cm and 8 mm | a solid on a walker's curve (`errands.js:5`); a touch target between the eye and the meter or the keys; renaming those titles |
| `cast()` :705 → `tests/cast.js` | exactly eight people (`Missing member of cast`; the arrays are sized 8), finite vertices, wrists within 7 mm, `Cup missed lip` within 1 mm at t = 15 s, feet above ground; 225 samples at 0.1 s | a ninth person in `actors` or `neighbors`; a rig id above 7 |

### 9.4 What `?check` does not see

- Fine contacts count in `fits`, so floor clutter in a contact mode (`lit`, `metal`, `velvet`, `label`; `contact.js:42`) can break the 34 cm and 7 cm floods and any stair or door line without a single `solid()`. The tests see that; the author often does not expect it.
- `checkPull` calls `ride.approach(p, from, yaw, h, fits)` with no sixth argument (:525). The game passes the title of any touch target in reach (`main.js:490`), and `climb.js:74` then offers no pull-up. A new touch target beside a handhold hides its prompt, and no test notices.
- Nothing checks that a prop rests on something, that two things do not overlap, or that a mover has room to swing; `clearance().audit` is the tool for the first, by hand.
- Nothing looks at the picture: depth fights away from door midpoints, a missing texture, a mode with no shader block.
- Nothing measures memory or frame time; `?budget` and `passes()` report and never fail.

### 9.5 Rules that keep it green

Keep clear of the three walkers' curves and of each shop's line from door to stairs. Leave 0.70 m on any way that must stay open at full size, 0.19 m at 34 cm, 0.06 m at 7 cm: the body plus one step of the flood's grid. Put nothing on a hide, in the ring round it, or on a handhold's foot or landing. Keep solids and fine contacts 10 cm away from the letter boxes and off the stairs. Run `?check` after each batch of solids, not at the end.

## 10. Seen in passing

- `shapes.frond` is registered twice with different geometry (section 4.4); the later one wins for every instance.
- Mode `velvet` is used once (`groceries.js:527`) and has no shader block: it draws as `lit`, compiles a program of its own, and registers fine contacts (`contact.js:42`). Everywhere else `'velvet'` is a map.
- The flush-head rule in `add()` shortens any untilted box taller than 0.5 m whose top is on a storey line, y = 0 included: a 60 cm plinth sunk to end at the pavement loses 24 mm.
- Every `glow` piece of 6 cm or more in range becomes a real lamp, and a building storey lights with eight of them. A new glowing ornament can take a lamp's place.
- `contact()` darkens the floor only in two patches of the ground storey (section 0).
- The sound model has no doors and no partitions (section 6.5). There is no positional one-shot: `audio.hand` and the chimes are not placed in the room.
- The seven neighbours run on the city clock and stop with "Street motion"; only Sal runs on `characterTime` (section 5.4).
- Fine contacts do not stack into stairs: footing is measured from the floor the visitor stands on (section 2.6).
- Transparent batches are sorted by the centre of the whole batch, not by instance: two transparent things in one batch can draw in the wrong order.
- Station sections and the skyline cast no baked shadow and no window shade.
- A paint function that draws from a module-private generator comes out different on each repaint (`interiors.js:430–432`).
- `homes/hall.js:19` and `homes/river.js:25` import `handhold` and never call it.
- The `ant` and `leg` batches of `ground-life.js` hold 176 and 505 instances (section 5.5); a walking colony must fit in them or bring its own batch.
- The street dust is drawn inside the west shops and is sized in world units (section 8.3).
- `tests/budget.js` has no thresholds, and the recorded memory figures predate two rounds of additions (section 9.2).
