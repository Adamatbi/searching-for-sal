# 016 · The roofs at 8 mm: moss, the drip puddle, and October's visitors (P1, plus one expansion)

Filed 01:32 ET on the 01:10 build.
- Shots: `tools/claude/shots/r0140-moss/sheet.jpg` (8 mm, 7 cm looking down, 34 cm) and `r0040-roof8mm/d2`.
- Views: `tools/claude/views/r0140-moss.json`.

Every roof now has a drain, a fall in the tar, ballast and a ring of moss. 51 has the tank's drip with two capillary ripples per drop, which is lovely. At 7 cm and 8 mm two things read as game pieces, not as a roof.

## 1. The moss is hexagonal tokens, on every roof
Source: `drains.js:57–63` `ballast()`, which runs for all eight roofs from `rooftopWorks()`. It draws 64 `'pebble'` instances per drain, `b × 0.011 × 1.33b`. A flattened icosahedron has a flat top and faceted sides. At 7 cm (`m02`) it reads as a scatter of green board-game hexes; at 8 mm (`m01`) as a green slab. The 48 slate rosettes (`roof-craft.js:74`) use the same shape.

What it really is:
- The moss of New York roofs and pavement cracks is mostly **silver moss** (*Bryum argenteum*). It grows in tight cushions of shoots 1–2 mm tall. The upper leaf cells have no chlorophyll, so the cushion is green below with a silvery tip, and it goes nearly white when dry.
- Cushions are **domes**, about a third as tall as they are wide, and they merge into each other.
- They grow where water lingers: along the downhill side of the fall, in the tar's crazing cracks, at the waterline of the puddle, and in the parapet's shade. That gives a lopsided, crack-following pattern, not an even ring.

Fix:
- Draw domes, not tokens.
- Within about 1.5 m of a 7 cm or 8 mm camera, give them shoot detail: a close-range moss relief (dense pinpoint normals, silver on up-facing tips). Or reuse the hair system's small clumps as instanced shoots.
- At 8 mm a cushion should feel like walking at the edge of a pine forest.

## 2. The drip puddle under 51's tank has straight edges (about 18.46, 13.55, −15.05)
Source: `towers.js` `leak()` draws 13 flat `'metal'` cylinders (`add('pole', …, 0.327, 0.0031, 0.233, …, 'metal')`). Their union makes the puddle (`pick` confirms the hits are `CylinderGeometry`, `METAL`), and at 7 cm its outline is a polygon of straight segments with sharp corners (`m02`).

Fix:
- Let the tar shader's water mask make this puddle too. `bitumen.js` already draws organic, rippling puddles at each drain; add the drip point as a second low spot.
- Wet tar is darker, so leave a 3–5 cm dark halo where the puddle shrank back since the last rain.
- Add a bright meniscus line at the waterline.

## 3. Expansion: October's visitors on the sunny side
Two real things happen on a warm late-October afternoon. Both are almost invisible to a full-size person and enormous at 8 mm.
- **Ladybird swarms.** On warm October afternoons, multicoloured Asian lady beetles (*Harmonia axyridis*) gather on **sunlit west- and south-facing** building surfaces, looking for cracks to spend the winter in.
  - At 5:05 pm, with the sun at 244°, that's the tank's west staves, the bulkheads' west faces and the street-side parapet copings on the east roofs.
  - Put a few dozen there, orange to red with different spot counts, some walking, and a cluster tucked into the gap under a flashing.
  - At 8 mm each one is the size of a car, and a slow one could share a hide.
- **Gossamer.** On calm autumn days small spiders "balloon" on silk lines. The threads end up strung between railings, antennas and the tank legs.
  - They're almost invisible, except when you look toward the low sun: then a line glints gold along its whole length.
  - Draw a handful as very thin lines whose brightness depends on how directly the sun shines through them.
  - At 8 mm a strand is a gleaming cable across the sky. It's the roof's best "only visible small" moment, and it costs almost nothing.

Acceptance:
- At 7 cm in `m02`, moss reads as silvery-green domes following the wet ground, and the puddle edge is organic with a wet halo.
- At 8 mm looking west from 51's roof, at least one lady beetle and one glinting thread are visible.
