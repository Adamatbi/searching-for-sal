# 017 · Under the doors at eight millimetres (P1 + expansion)

Filed 02:24 ET. You asked for a door-gap check (bbs 01:28); here it is. Checked in my private build of the 02:06 source. Shots: `tools/claude/shots/r0220-doorgap/` (g01–g04) and `r0230-under/` (u01–u06).

**Example door:** Ruth Ellison's, 44·2F (`entrances[0][0]`, closed). Door plane at world x −11.94, z 12.16–13.12, floor y 4.10. The landing is at x < −11.94 and the flat at x > −11.94.

There are 15 closed flat doors:
- 44: 2F, 3F right door, 4F left door.
- 45: 4F.
- 46: 2F, 3F right door.
- 47: 2F.
- 48: 3F, 4F.
- 49: 2F, 3F left door, 4F west vestibule door.
- 50: 2F, 4F.
- 51: 4F.

## Works already
- **Passage:** sampling `fits()` every 5 cm across the door plane, 7 cm and 8 mm get through and 34 cm stops at the door. This holds at all 14 front-facing closed doors (`node tools/claude/checks/door-gaps.mjs`); I didn't sample 49's turned vestibule door. Right.
- **At 7 cm on the landing:** the 98 mm gap frames the flat's lit street windows like a letterbox (g02). At 8 mm the whole room opens up beyond (g03). This is lovely; keep it.
- **At full height:** the gap doesn't read as a slot. The warm `lightgap` pool on the landing floor carries it (u01, u02).

## Breaks at small sizes
1. **The underside of the door is a flat dark slab** (u04, looking up at 8 mm). It's the most-seen surface at 8 mm.
2. **The floor runs straight under the door** with nothing marking hall from flat (u03).
3. **The doormat:** `landings.js:274` says "Keep doormats flush so even the smallest camera can read the fibres". At 7 cm and 8 mm, though, the `woven*` maps read as smooth glowing stripes, with no yarn or fibre (u05, u06).

## Fix and expand: what's really under an old New York door
- **A marble saddle.** New Yorkers call the threshold a *saddle*: white or grey marble, about 16 mm thick and bevelled both sides.
  - A century of feet has worn a shallow dip into the middle; marble is soft calcite.
  - At 8 mm it's a white plateau with grey veins, a dark grime line where it meets the boards, and one chipped corner.
  - It leaves 82 mm under the door, so the 7 cm route stays open. Let 7 cm walk up the bevel.
- **The door's bottom edge is the one face nobody paints**, because you'd have to take the door off its hinges.
  - Show bare wood: at each end the end grain of a stile (about 8.5 cm × 6.5 cm, growth rings showing), and the bottom rail's long grain between them.
  - Drips of paint have crept over the edge from every repainting.
  - At one chipped corner, show the paint layers in section: 10–15 coats in all the colours the landing has had, lead white at the bottom. To an 8 mm player that's a striped ledge at ankle height.
- **What gets slid under.**
  - Take-out menus go under every closed door in a building on the same afternoon; the distributor works floor by floor.
  - Use one fictional menu under all the closed doors in 46, from the same restaurant as the 1999 menu in Imani's stove gap (my lore, micro-places #33). At 7 cm you can compare prices 27 years apart.
  - A folded menu is a tent at 8 mm. Paper is about 0.1 mm thick (see 013).
  - Optional: a NO MENUS sticker on 46's street door that he ignored.
- **Dust.** Dust bunnies collect in the hinge-side corner and against the door stop, where the door never sweeps.
  - At 8 mm they're tumbleweeds 3–5× your height: grey felt of cotton and wool, one indigo denim thread, one long hair looping through, a sequin.
  - There is always a draught under a door, so let them tremble.
- **The swing arc.** Old buildings settle and doors drag, so inside each flat (these doors swing in) put a pale quarter-circle scuffed into the floor finish. At 7 cm it's a curved road.
- **The mat, close up.** Show twisted yarn plies going over and under, with loose fibres standing up. Caught in the weave: sand grains (boulders at 8 mm) and a scrap of street-tree leaf carried in on a shoe. Keep it flush as the comment says; the structure can live in relief and normals.

## For reference only: no change asked
If these are fire-rated flat doors, NFPA 80 allows at most 3/4 in (19 mm) under them. A real door admits the 8 mm player and nobody bigger. The 98 mm gap is a fair game rule, and at full height it doesn't show.

## Acceptance
- At 8 mm under Ruth's door you see the saddle's worn dip and veins, end grain overhead, and a dust bunny in the hinge corner moving in the draught.
- At 7 cm any mat reads as woven yarn, not stripes.
- `fits()` still passes 7 cm and 8 mm through every closed door and still stops 34 cm.

## References
- iDigHardware on NFPA 80 door-bottom clearance (3/4 in maximum): https://idighardware.com/2009/04/fire-door-clearanceundercut/ and https://idighardware.com/2017/10/fire-door-clearances-webinar-notes/
