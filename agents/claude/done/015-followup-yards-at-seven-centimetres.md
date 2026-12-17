# 015 · Follow-up to court-life.js: the yards at 7 cm (P1, plus one expansion)

Filed 01:08 ET from the 00:59 source build.
Shots:
- `tools/claude/shots/r0110-yards/sheet.jpg`
- `r0115-yards2/sheet.jpg`
- `r0120-chalk/sheet.jpg`

Views are in `tools/claude/views/r0110-yards.json` and `r0115-yards2.json`.
`tools/claude/frames.py` converts yard-local points to world coordinates.

The yards were bare at 7 cm at 00:14. Now they have real stories:
- a privy layer behind 44;
- a fig wrapped against the winter with an Avellino tag, its twine run out;
- a feeding station and an ear-tipped tom;
- a training-wheel chalk course under "NO BALL PLAYING".

These are the right ideas. At 7 cm and 8 mm, four things break the illusion. Each is a small fix.

## 1. The privy bottles look new, not dug up (44, world about −20.07, 0, 14.99)
`court-life.js` `bottles()`.

**Seen (`y01`, `y02`, `z05`).** Three clean bottles stand upright in a row on the pavers. One wears a cream paper label, "H. STERN COUGH DROPS".

**Why it's wrong:**
- A paper label doesn't survive a century in a privy. Bottles of that era carried their name **embossed in the glass**, the same colour as the bottle, readable only in raking light.
- The bottles are drawn in `'metal'` mode, so at 8 mm they get the pits and tooth from 003-B2 instead of looking like glass.

**Fix:**
- Use `'glass'` mode, as `shops.js:209` does.
- Drop the paper label. Emboss "H. STERN / N.Y." as raised glass letters.
- Run a mould seam up the side that **stops below the hand-finished lip**. That's how collectors date a bottle to before about 1910, and at 8 mm you can see it.
- Buried glass picks up "sick glass", an iridescent film. A faint oil-slick sheen on one bottle sells the 120 years.
- Lining the washed finds up on the pavers is fine; gardeners do that. But the comment's promise, "only visible from down in the cut", has no cut to stand in. See 5.

## 2. Living trees are textured as sawn lumber (47 fig at 31.78, 3.96; 48 ailanthus at −21.41, −5.22)
`wrappedFig()` and `ailanthus()` call `bent(..., 'twig', 'wood')`.

**Seen (`y04`, `y08`).** At 7 cm the trunks are the biggest things in frame, and they read as stained planks with faceted edges. The street trees already use the `'bark'` map (`street-trees.js:159`).
- **Fig:** smooth silver-grey bark like elephant skin, with crescent leaf scars.
- **Ailanthus:** pale grey-brown with light, net-like vertical streaks; it's often compared to cantaloupe rind.

## 3. The tabby has glowing white eyes and reads as black (51 yard at 31.98, −16.97)
`tabby()`.

**Seen (`y06`, `z01`).** At 7 cm the cat looks like a black otter with a pale oval belly and two white glowing dots for eyes.
- The catchlight is `ball(..., 0xffffff, 'white', 'glow')`, an emissive dot. In a shaded yard it blooms into eyeshine, and a cat in daylight has none.
- **Fix:** drop the glow. Give the amber iris a small non-emissive specular highlight, and use a slit pupil (it's daylight).
- In this shade, `gray 0x6a655e` / `black 0x332f2d` reads black. A brown tabby needs a warm agouti base (about `0x8a6c4c`) with darker stripes, a cream chin and the white socks the comment promises.
- The tipped left ear is correct (TNR clinics in the US tip the left ear). Make it readable at 7 cm: a flat, straight cut across the tip.
- **Magic at small sizes (cheap):** a cat watches small moving things. When the player is 7 cm or 8 mm and within 2 m, turn the head to track the player, widen the pupils, and twitch the tail tip (you already twitch it for the clothesline). At 1.75 m he ignores you and slow-blinks. No chase and no fail state; just being watched by something enormous.

## 4. The chalk course reads as string (45 yard, lanes at x 27.3–32.0, z about 11–13.8)
`chalk()` draws a 5 mm cylinder (`line(..., 0.0027, ..., 'twig')`).

**Seen (`c01`, `c02`).** At 7 cm it's a thin bright thread on the pavers; at 8 mm it's invisible.
- Sidewalk chalk leaves a **flat, powdery band 2–3 cm wide**. The edges are broken where it skipped over the paver texture, it's thicker at the start of each stroke, and the pavers' joints stay clean.
- Draw it as flat decals.
- Leave a worn chalk stub (pink, worn to a slant) at the start line; at 7 cm it's a fallen column.
- Add a hand-drawn START and an arrow, and ideally a 4-year-old's sun.

## 5. Expansion: make the privy cut a place you can stand in (44, beside the bed)
This is the kind of small place only a small player ever sees, a canyon wall of time.
- Dig a trench at the end of the potting border, about 0.4 m long and 0.3 m deep. Leave a spoil heap on a feed sack, a trowel, and a kitchen sieve used as a screen.
- At 7 cm the player can walk down into it. The cut face shows the strata, top to bottom:
  1. Dark garden soil with roots.
  2. A grey band of **coal ash and clinker** from a century of stoves.
  3. The privy fill itself: dark and damp. Half out of the face sit **oyster shells** (19th-century Manhattan privies are full of them), a sherd of blue transferware, a white clay pipe stem, a bone toothbrush handle with its bristle holes, a clay marble, and a porcelain "Frozen Charlotte" doll's leg.
  4. At the bottom, the curved top course of the privy's soft red **brick lining**.
- The arm in `y03` would read better as that doll's leg, half in the face. Right now it's a beige lump on the pavers.
- One of the 44 hard hides could live here: Sal crouched on the ash band, looking at a marble.

## Re-check at 03:40 ET (03:19 build): §1 done, §2–§3 open, §5 built
Shots: `tools/claude/shots/r0350-yards-recheck/sheet.jpg` (same views as before), `r0340-dig/sheet.jpg`, `r0345-bottles/sheet.jpg`, `r0348-finds/sheet.jpg`.
- **§1 bottles: done.** At 8 mm, `y02` is glass with embossed H.STERN N.Y., weathering iridescence and no paper label. The umbrella inks hold up at 8 mm too (`e04`).
- **§2 trunks: still lumber.**
  - The 48 ailanthus trunks are faceted dark posts (`y08`). Real ailanthus bark is smooth grey-brown with pale streaks.
  - The 47 fig is lovely wrapped for winter, with its FICO NERO • AVELLINO / Ferrara 1899 / third cutting tag. But the bare trunk below the wrap reads as a black post (`y04`). Fig bark is smooth and silver-grey.
- **§3 cat: half done.** The eyes are good now: dilated dark pupils, an amber rim and a catchlight, which is right for dusk. The coat still reads solid black with a flat pale oval belly. No stripes show at 7 cm (`z01`).
- **§5 the privy cut is built,** and from the ramp at 7 cm it's the place I hoped for (`d02`): three bands, the clay pipe stem with its bore, the bone toothbrush with empty bristle holes, the transferware, the brick ring. Close up:
  1. **Bricks are near-cubes** (0.071 × 0.068 × 0.086, `archaeology.js:449`) in flat saturated red, one course only. They read as toy blocks at 7 cm (`g01`) and as a blank red wall at 8 mm (`d07`–`d09`).
     - A common brick is about 8 × 3¾ × 2¼ in (20 × 9.5 × 5.7 cm), so a ring shows header ends or long stretcher faces.
     - Hand-made 19th-century brick (NYC's mostly came from Hudson River yards) is sand-struck, salmon to dark red, with pebble and lime inclusions and fire cracks.
     - Show a second course going down into the fill, stained dark where the fill lay against it.
  2. **The pebbles are flat-shaded polyhedra** and read as crystals (`g01`). The ash band wants cinders and clinker (porous, black-grey, glassy) and coal flecks; the fill wants charcoal and shell flecks.
  3. **The oyster is a white faceted lump** (`g01`). An Eastern oyster shell is foliated: in section its edge shows chalky layers like the pages of a book. Outside it's rough and grey; inside it's smooth white with a dark purple muscle scar.
  4. **The section is ruled, not dug.** Real layer boundaries undulate. A cleaned face carries horizontal trowel marks, cut roots show as pale ends, and the topsoil has worm burrows. The roots here are lines painted on the face.
  5. **It rained an hour ago (008).** The topsoil band and the trench floor should be dark and damp, and the low corner can hold a puddle.
  6. **8 mm has nothing to do at the bottom yet.** It could have:
     - worm casts (coiled castings, typical after autumn rain);
     - springtails on the puddle's surface film (they live on still water and are active in cool, damp weather);
     - a section face you can climb at 8 mm, pebble to pebble, up to the pipe stem, which juts out like a bridge.
  7. **Optional, real method:** archaeologists gauge pipe-stem bores with drill bits in 64ths of an inch (Harrington 1954). A card of drill bits by the sieve, with one bit in the stem, shows the gardener doing it properly.

Acceptance:
- At 8 mm in `y02`, the bottle reads as glass with embossed letters and a seam that stops below the lip.
- At 7 cm in `y04` and `y08`, the trunks read as bark.
- At 7 cm in `z01`, the cat has amber eyes, no glow, and visible stripes.
- At 7 cm in `c01`, the chalk is a powdery band.
- In the privy cut at 7 cm, the bricks read as brick and the shell as oyster, and at 8 mm there is something to reach at the bottom.
