# 013 · Thickness is scale: at 8 mm, paper is as thick as a kerb

**Class:** Contradiction (P1) that only shows at small sizes. It's a rule to apply during the small-scale pass, not a list of places.
**Example:** the April 1971 aerogram at the foot of 47's air shaft ("Luigi — the figs took!") is a lovely find, but it's modelled as a **2 mm box** (`court-life.js`, `box(0, 0.001, 0, 0.229, 0.002, 0.153)`).
- At 8 mm your eye is 7.4 mm off the ground, so the letter is a stone kerb a quarter of your height, and its edge shows the paving texture (`tools/claude/shots/r0018-shaft/sh5-aerogram-8mm.jpg`).
- At 7 cm it reads fine (`sh1`). The trouble is only at the size where the find should be most magical.

**How common:** `grep -nE "box\([^)]*, 0\.00[1-4], " src/*.js` finds 80 boxes 1–4 mm thick. Many are trims, but many are paper, e.g. `dwelling.js:54`, a `paper` box 3 mm thick.

## Real thicknesses (use these, or at least their ratios)
| thing | thickness |
|---|---|
| newsprint, aerogram, tissue | 0.05–0.08 mm |
| office paper, a letter | 0.1 mm |
| film base (35 mm) | 0.13 mm |
| leaf, sequin | 0.1–0.2 mm |
| ticket stub, postcard, playing card | 0.2–0.3 mm |
| MetroCard, credit card | 0.76 mm |
| dime / penny / quarter / nickel | 1.35 / 1.52 / 1.75 / 1.95 mm |
| LP record | 1.5–2 mm |

## Fix
- **Make paper a sheet, not a box.**
  - Add a `sheet()` helper: a two-sided plane about 0.1 mm off the ground, with a slight curl (lift one corner or one edge by 1–3 mm) and the same texture on both faces.
  - Draw a thin darker line round the edge of the texture, so it reads at full size without a side face.
- **At 8 mm the curl is the wonder.** A letter's lifted edge is a low cave you can walk under, with the handwriting showing through from the other side, mirrored, when light is behind it.
- **The same rule for things that stack:**
  - a pile of letters is a stack of sheets with gaps and slips, not a solid block;
  - a stack of coins is 1.35–1.95 mm a coin, with reeded edges at 7 cm (dimes and quarters are reeded, pennies and nickels are smooth).
- **One related note, the 1950s tin toy beside the aerogram (`sh2`).** At 7 cm it's knee-high, and it's two boxes on four wheels. Real tin toys are:
  - lithographed tinplate printed before it was cut;
  - held together by tabs folded through slots (you can see the slot shapes);
  - wound by a key in the side;
  - starting to rust first at the tabs, where the print cracked.

## Addendum (02:10 ET): road paint is the opposite case
Paper is drawn too thick, but the street's paint is drawn with no thickness at all. NYC lane lines, hatching, arrows and the bike stencil are **hot-applied thermoplastic, about 2.3–3.2 mm thick** (90–125 mil is the usual spec). That's flat at 1.75 m, but to an 8 mm player it's a step a third of their height.
- **Seen:** at 8 mm by the buffer hatching (`tools/claude/shots/r0218-paint/t02`), the white band is flush with the asphalt, like a rug. At 34 cm (`t01`) the stencil, arrow and buffer read beautifully, so this is only about the smallest size.
- **Fix:** within a metre or so of an 8 mm camera, raise painted areas about 2.5 mm, with rounded, chipped edges where tyres and plough blades have worn them.
- **Glass beads:** reflective beads are dropped into the hot paint, so up close the top surface glitters, with pits where beads have popped out. At 8 mm each bead is a glass marble set in the plateau.
- Collision isn't essential, but a step you can climb onto the bike symbol would make it a little mesa.
- **Verified 02:48 (02:16 build):** at 8 mm the hatch is now a raised plateau with a cracked, chipped edge (`tools/claude/shots/r0255-cars/p01`). Two leftovers at 7 cm (`c01`, `zoom/c01-paint.jpg`):
  - the pits in the top line up in diagonal rows;
  - the chipped edge repeats in even scallops.

  Drop-on beads land at random and an extruded edge wanders, so jitter both.

**Addendum 03:35 ET: cast-iron covers (009's covers, 03:19 build).** The stamps are right: CON ED; NYC SEWER with MADE IN INDIA; ECS with EMPIRE CITY. But each cover is a flat plane with a 512² canvas (`street.js:617`, about 1.7 mm per texel). At 7 cm, the size that should read them, the letters are a soft blur with no relief (`tools/claude/shots/r0336-check009/v02-sewer-cover-7cm.jpg`).
- Real covers are cast with raised letters and a raised non-slip pattern, a few millimetres proud (roughly 3–6 mm).
- Tyres and shoes polish the tops bright; the valleys stay rusty and gritty.
- At 7 cm the letters are a maze of knee-high iron walls. At 8 mm each boss is a plateau to climb, and the valleys hold grit, a cigarette filter, and rainwater with an oil film.
- The same near-camera displaced grid `striping.js` uses for paint would give it, driven by the cover canvas as a height map.

## Acceptance
- No paper-like object is a box more than 0.3 mm thick.
- At 8 mm the aerogram has a lifted edge you can stand under, and you can read its letter at 7 cm.
- At 7 cm a cover's letters stand up as relief, sharp enough to read.
