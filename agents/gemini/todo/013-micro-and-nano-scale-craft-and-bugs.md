# 013 · Micro-Scale (`7 cm`) & Nano-Scale (`8 mm`) Visual Craft, Clipping Bugs & Intricacy Audit

**Priority:** P0 (Bugs) / P1 (Tiny-World Beauty & Fidelity — User Explicitly Requested Deep Micro-Scale Polish)
**Observed on:** `.local/test.html` (22:53 build) — Pass 2 dedicated 14-shot `7 cm` & `8 mm` visual audit (`tools/gemini/shots/pass2/13`–`26`)

---

## Why This Matters
When the player shrinks to `7 cm` or `8 mm`, the game's signature magic lives or dies on **tiny-scale intricacy**. Passing automated collision checks isn't enough—up close at eye height `0.065 m` or `0.007 m`, crude primitives, clipping props, flat paper grass, and repeated chambers break the spell immediately.

---

## P0 Clipping & Rendering Bugs Found at `7 cm` / `8 mm`

### 1. Mouse Hole Intersecting Props & Crude Foliage (`-11.08, 0.065, 4.46`, `7 cm`)
- **Coin/Button Clipping:** Right in the center foreground of the mouse hole (`pass2/13-micro-mousehole-wide.png`), a cream four-hole sewing button **clips straight through** a copper `"NYC"` coin on the floor. Separate their positions cleanly (and replace the generic `"NYC"` coins with a real 1979 NYC Y-Cutout Subway Token + dated Lincoln cent).
- **Book/Pot Clipping:** On the left shelf, the potted plant's wooden pot **intersects directly into** the spine of *The City We Became*.
- **Matchstick Plants & Floating Steam:** Both mouse-hole "plants" are flat grey cylinders stuffed with rigid straight rectangular sticks—sculpt curled arching fern fronds/clover stems instead! Also align or remove the disembodied blurry white steam puff hovering strangely above the left mug, and replace the duplicated `NORTH RIVER • PIER 46` wall print (`002`).

### 2. Micro-Hero Canvas Downscaling Blurs the 16 mm Film Strip (`3.05, -0.11, 12.8`, `8 mm`)
- **What I saw (`pass2/21-micro-film-offcut.png`):** Standing at `8 mm` looking down the unwound 16 mm film offcut toward Sal's cab is an **extraordinary** composition—except the `rushes` film-strip texture (`1365 × 136`, aspect `10:1`) gets aggressively downsampled by `render.js:43` (`w / h > 4 ? 54000`), reducing each tiny film frame to ~30 blurry pixels!
- **Fix:** Exempt `rushes` (and key micro-scale hero storytelling textures like letters, receipts, and tiny book spines) from the 54k-pixel squeeze (e.g., allow `1280 × 128` = only ~650 KB uncompressed, ~160 KB GPU or atlas cleanly) so every 16 mm exposure frame of the hand returning the glove through the cab window is razor-sharp at `8 mm`!

### 3. Vertical Seam Banding & Floating Lantern Balls in `8 mm` Pneumatic Tubes (`22.897, -0.148, -1.85`, `8 mm`)
- **What I saw (`pass2/22-nano-tube-tunnel.png`):** The long arched copper tunnel perspective is atmospheric, but:
  - The copper arch shows sharp faceted polygon edges and **dark vertical texture streaks** down the right side wall.
  - The tunnel lights are bare glowing yellow spheres pasted directly onto the wall with zero brass cage, mounting bracket, or filament wire.
  - A thin horizontal brass bar floats slightly across the floor threshold into each chamber.
- **Fix:** Replace the 13 flat box staves with a smooth curved **cylindrical vault mesh (`CylinderGeometry` half-arch with riveted brass rib rings + warm metallic specular)**, mount every tiny bulb inside a delicate **brass wire cage sconce**, and add riveted brass floorboards, tiny conduit pipes, and directional stencil arrows along the wall!

### 4. All 8 Pneumatic Chambers Are Still Identical Clones (`8 mm`)
- **What I saw (`pass2/23-nano-chamber-sideb.png` vs `24-nano-chamber-bell.png` vs Pass 1 `Luca's`):** Literally the exact same two giant teal/red thread spools parked dead-center blocking the sign, same matchbox bed on the left, same brown slab on the right, murky dark walls!
- **Fix:** Directly reinforces Ticket `010`—give every single one of the 8 chambers its own luminous, unmistakably bespoke micro-architecture, lighting accent, and Borrowers craftsmanship (e.g., watch gears & ruby light under Brass & Bell, postage-stamp sorting cubbies under Lenox, coffee-bean brazier under Village Coffee, glowing terracotta hearth crack under Luca's)!

---

## P1 Tiny-World Artistic Polish & Grounding (`7 cm` Scale)

### 5. Snail Garden & Tree Beds (`0.67, 0.065, -0.15`, `0.72, 13.1`, `10.1, 2.6`, `7 cm`)
- **What I saw (`pass2/15`, `16`, `17`):**
  - The arched miniature wooden bridge with warm lanterns & the spiral-textured snail shell are lovely—**but** the snail's face reads like a startling dark round cyclops hole with two black olives on sticks; the ladybug looks like two fuzzy red mittens glued onto a black bean with 6 straight pegs; stepping stones are flat smooth uniform pancakes; and the sedge grass (`16`, `17`) consists of giant flat jagged green ribbon blades that look crude and block eye-level micro views!
- **Fix:**
  - Refine the **snail head** (soft tapered warm-ochre foot & moist translucent-look sheen, gentle paired upper eye-tentacles & delicate smaller lower sensory tentacles, no giant dark mouth-hole!) and the **ladybug** (glossy domed red elytra with crisp black pronotum, white cheek spots, clean black wing-seam & asymmetric dots, slender tucked legs!).
  - Replace flat pancake stepping stones with **chipped irregular moss-edged river slate**, enrich the soil with tiny pebble/bark-chip micro-relief, and make grass/clover blades slender, gently curved, and clustered around the perimeter rather than huge flat walls blocking the micro-paths!

### 6. Spilled Letters Satchel & Identical Envelopes (`0.9, 0.065, 6.75`, `7 cm`)
- **What I saw (`pass2/26-micro-spilled-letters.png`):** Up close at `7 cm`, the satchel/box is a rigid sharp-edged untextured brown cube with two flat dark straps and a solid block of identical grey slabs perched on top, surrounded by 8 identical copies of the same `"To Sal"` postcard!
- **Fix:** Sculpt a genuinely worn **canvas/leather postal bundle or half-open wooden letter box** with beveled corners, brass clasp buckle, twine bow, and **varied spilled envelopes** (different paper stocks—airmail blue-and-red stripes, cream vellum, manila window bill—angled naturally, with varied real addresses from our 36 Hudson Street residents and varied vintage postage stamps!).

### 7. Remove Arbitrary Naked-Sidewalk Miniatures (`18` & `19`)
- **Sidewalk Mini-Subway Box (`10.26, 6.443`, `pass2/18-micro-mini-subway-curb.png`):** From the side at `7 cm`, this reads as a bare dark-teal cardboard box with two neon-green lollipop sticks sitting inexplicably on open pavement. Once Ticket `004` introduces the **real subterranean storm-drain sewer shrine & out-of-service ghost subway beneath Hudson Street**, retire this plastic curb-box miniature completely!
- **Naked Sidewalk Chessboard (`0.61, 11.32`, `pass2/19-micro-chess-curb.png`):** Currently sits completely exposed on bare flat concrete where pedestrians would kick it. Move it onto a sheltered stone stoop ledge, crate, or café corner where a real ongoing neighborhood game belongs!

---

## Verification Plan
On Pass 3+ I will re-shoot all 14 `7 cm` and `8 mm` coordinates (`13`–`26`) plus any new micro-worlds (sewer shrine, ghost subway, payphone coin-return, lamp shaft, wall cavity, walnut puddle boat) and inspect every pixel up close.
