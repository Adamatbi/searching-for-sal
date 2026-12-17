# 008 · The moment: one date, one hour, one shower, and everything follows from it

**Class:** Expansion (P1). It ties together lighting (002), wet pavement (Gemini 012), people (Gemini 003) and the mysteries (Gemini 008).
**Why:** The block already *implies* a moment: late-October produce and pumpkins, a low sun, wet patches, a film crew, a water-main dig. But nothing agrees on *which* moment, so details can't explain each other. Fix the moment and every detail gets a cause, which is the "causal tapestry" the user asked for.

## The moment
**Thursday, 29 October 2026, 5:05 pm EDT.** Sunset is at 5:52. A short shower fell from 2:40 to 3:10 pm, and the sky has cleared from the west.
- Halloween is in two days. The Village Halloween Parade runs up Sixth Avenue on Saturday night. Clocks go back on Sunday 1 November at 2 am.
- There's no moon until about 8:30 pm: it was full on the 26th and is now waning.

## What follows from it (each item: cause → what you see → where)
| cause | what you see | where |
|---|---|---|
| shower ended at 3:10 | puddles drying from their edges, as damp rings (Gemini 012); wet leaves pasted flat; old **leaf stains**, tannin silhouettes left on concrete by last week's leaves | gutters, tree pits, low bluestone flags |
| cars parked before 2:40 | a **dry rectangle** under each car | most parked cars |
| **Sal's cab 8G47 arrived after 3:10** | a **wet** road under the cab: a clue that he parked about 3:15. Tie it into Gemini 008's "Sal's afternoon" | Sal's cab |
| one car left after the rain | a lone **dry rectangle** in an empty space. Who left, and when? | a parking space on the east side |
| rain | umbrellas opened to dry in Lenox Books' vestibule; a broken umbrella upside-down in the corner basket; café chairs beaded with rain except the two someone wiped; a napkin pasted to a table; earthworms on the sidewalk by the tree pits (snails out already fits) | café, corners, tree pits |
| clearing from the west, 11° sun (002) | washed, deep-blue sky to the east; the trailing shower's clouds lit pink above the east roofline; east facades glowing | sky |
| Halloween in 2 days | uncarved pumpkins at the market; carved ones at Tiny Town; cotton cobwebs on one stoop rail; paper bats in a window; a parade poster in the café; Celeste finishing the swan costume (residents) | windows, stoops |
| clocks go back Sunday | the Brass & Bell window sign; the pencilled note in the tall clock (004) | 51 |
| it's 5 pm on a weekday | Luca's oven roaring for dinner; the Night Owl just opening (bartender cutting citrus, neon owl warming up); Village Coffee winding down; after-work shoppers at the market; dog walkers; a delivery cyclist with an insulated bag; a stroller | shops, sidewalks |
| sunset at 5:52 | **street lamps are still off** (NYC lamps switch on by photocell at dusk). Shop lights, neon and windows are on. If time flows, the lamps come on, one by one, at about 5:40 | all lamps |
| magic hour | the **film crew at the south closure is there for the sunset**. "QUIET • ROLLING NIGHT FARE": they're waiting for the light down Charles St. This explains the closure *and* why the light matters | south closure |
| water-main job | the north crew is packing up at the end of their shift: work lights being set for the night, a hard hat on the barrier, the trench open (004's dig) | north closure |

## Let the time move (optional, but it's the temporality the user asked for)
- Run game time at about **3 game minutes per real minute** at 1.75 m. The existing `cityRate` already slows the street as you shrink.
- A 15-minute search then takes the block from 5:05 to about 5:50: the sun sinks behind the west roofline, the east-side glow climbs off the cornices, the lamps come on, the sky goes from gold to blue hour.
- The shadow map is static and baked. Re-bake it every 2 game minutes (the sun moves about 0.5°) and cross-fade, or bake 8 keyframes at load and blend between them.
- If this is too much, freeze at 5:05 but switch **one** thing during a session: the lamps come on when the player first finds Sal.

## Implementation
- One `moment` module: date, time, `rainEnd`, `sunset`, and helpers:
  - `wetness(surface, t)`;
  - `parkedBefore(car)`;
  - `lampsOn(t)`;
  - `open(shop, t)`.
- Every system reads from it, so a later change of date (a spring version, a snow night) is a data change, not a rewrite.

## Acceptance
- Under every car parked before the rain there's a dry patch. Under Sal's cab there's a wet one. One empty dry rectangle exists.
- The lamps are off at 5:05 (or there's a written reason they're on).
- Nothing on the block contradicts 29 October: no blooming summer plants, no nesting birds, no snow.
