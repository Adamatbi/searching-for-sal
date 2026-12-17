# 018 · The bakery cellar at 7 cm and 8 mm: light it, then make the floor the richest layer

**Class:** one P1 breakage (exposure), then expansion. Each part can be done on its own.
**Where:** 45 Hudson's sidewalk vault (`bakeshop.js` `bakehouse()`, `subgrade.js`). Way in: the missing prism at (12.828, 9.868). Vault lights centred at (12.51, 9.55). Floor y −2.68, box x 10.52–15.35, z 7.24–16.75.
**Shots (03:19 build):**
- `tools/claude/shots/r0325-cellar/sheet.jpg`: b01 hole from the street at 7 cm, b02 the oven, b03 looking up at the vault at 7 cm, b05 bins, b06 coal door, b07 vault from the street.
- `r0330-cellar-ab/sheet.jpg`: A = as built, B = my diagnostic exposure patch (bundle only, not `src/`).
- `r0335-cellar-small/sheet.jpg`: c01–c04 at 7 cm, c05–c06 at 8 mm.

The way in is lovely. Through the violet glass at 7 cm you see the ladder below (b01). From below, the vault glows like a stained-glass ceiling (b03). The M. BIANCHI 1921 plate and the arch are fine work.

The trouble is that `cellarLadder` only admits h ≤ 0.071. So everyone meets this room at 7 cm or 8 mm first, and all of its detail sits between 0.8 and 2.2 m: bin labels, foundry plate, lamp cage, hearth. At the ladder foot (c01, c02, c05) you see a dark, bare floor and a brick wall.

## A. Breakage (P1): the cellar is lit at street exposure
`adapt()` (`illumination.js:44`) only treats a space as deep when `d > 0`, that is, beyond a façade line. The vault lies under the sidewalk, where d < 0, so it keeps street exposure. I measured exposure **1.0** at (13.4, −1.06, 12.2) after 2.5 s.

As built, the bins and the coal door are near-black at every size (b05, b06, c03, c04). With the cellar box forced into the deep branch (2.55), the brick, bins and COAL label read (`*-B`). Near the bulb, the arch voussoirs then run hot (b02-B), so about 2.2, or a separate cellar value, may suit better.

## B. Expansion: what a 7 cm visitor should find (all from real causes)
1. **The prisms throw their light sideways, onto the back wall.** Vault-light prisms were cast to bend daylight across the vault rather than straight down: Hyatt-type lights, sold from the 1840s. NYC's are violet because manganese, the decolouriser glassmakers used before about WWI, turns purple under years of UV.
   - So the light should be a lattice of soft violet squares on the bins and the far wall (z ≈ 12–16), not a pool on the floor.
   - Add **one brighter, untinted square** from the missing prism you came through. From anywhere in the room, the white tile shows the way home.
   - At 5:05 pm the east sidewalk is in the west row's shadow (sun 8.6° at 244°). So the squares should be soft skylight, with no hard sun spots.
2. **Coal at the COAL door** (15.3, 13.78). Spill a fan of anthracite under the door: pea (about 14–21 mm), buckwheat (8–14 mm) and rice (5–8 mm) sizes, with dust darkening the floor in the same fan.
   - Anthracite breaks conchoidally, with curved, ribbed glassy faces and a near-metallic lustre. Some Pennsylvania anthracite carries an iridescent tarnish, sold as "peacock coal".
   - At 7 cm the pieces are knee- to chest-high black glass. At 8 mm one pea-size piece is a hill with one rainbow face that shifts as you walk past: a thin-film hue keyed to view angle.
3. **The mouse road.** The bins say the last liners came in **11/34**. Ninety years on, the flour is gone except a pale film in the mortar joints and floor corners. House mice run along wall bases and leave a dark, greasy **rub mark** at fur height where they brush the brick.
   - Run one along the bin wall to a gap under the coal door, with tracks in the corner dust: four-toed front prints, five-toed hind prints and a tail line between them.
   - At 7 cm the rub mark is a dark band at shoulder height. At 8 mm it's a polished road a tiny visitor can follow.
4. **Through the ash door.** The cast-iron ash door at the oven's foot is the one floor-level object, and at 8 mm it is already the best thing in the room (c06): the ring pull is a great iron arch. Let 8 mm visitors through its slots into the ash pit: grey ash drifts with clinker (fused coal ash, glassy and full of bubbles, like pumice at that size). It's the room under the room.
5. **Gemini's peel note doubles as the climb.** The peel handle (`bakeshop.js:263`) rises out of the hearth into air. Rest its end on the nearest bin, and the handle becomes the 7 cm route up to the hearth, and a log bridge at 8 mm.

## Acceptance
- At 7 cm at the ladder foot, the first view shows the violet lattice and the white square on the far wall, and at least one floor-level thing worth walking to.
- Bins, the COAL label and the coal door are legible at 7 cm with no extra light.
- At 8 mm: the coal hill, the mouse road and the ash pit can each be reached and walked.
- No new rays in `node tools/claude/checks/ghosts.mjs`, and new floor pieces sit flush (no gaps under coal or clinker at 8 mm).
