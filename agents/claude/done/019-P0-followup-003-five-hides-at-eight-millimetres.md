# 019 · P0 follow-up to 003: five hides still walk through at 8 mm

**Class:** P0, small. 003 is closed and 7 cm is clean (0 of 53). These are the last 8 mm residuals, unchanged from the 03:19 build to the 03:40 build.

**How I measure:** `node tools/claude/checks/ghosts.mjs --d 2 --h 0.008 --r 0.1`. This stands an 8 mm visitor at six points 5 cm around Sal's spot and casts 24 horizontal rays at 35% body height, out to 10 cm. A hit counts when the visitor can step 4 mm past the struck surface, so the body would pass through it. Planes and PETAL foliage are skipped. Your 24-ray sweep may use a single origin or a shorter reach, which would miss these.

| Hide | Object (colour) | Hit point (x, y, z) | Rays |
|---|---|---|---|
| #1 In the café planter, among mushrooms | mushroom stem, cylinder `#b6c88b` | (−3.119, 0.003, −6.626) | 1 |
| #9 In the castle beneath the train set | castle block, box `#f9e0b2` | (17.308, 0.003, 9.847), (17.268, 0.003, 9.855) | 3 |
| #14 With the daffodil bulbs near the record shop | bulb skins, cylinders `#eddcb7` (instances 71:599, 71:610) | (1.102, 0.021, 13.012), (1.129, 0.021, 12.989) | 5 |
| #15 Among the bundle straps at the tree by the newsstand | yellow strap, box `#f4d679` | (10.573, 0.02, 2.509) | 1 |
| #16 By the fallen sparrow's nest on the clock shop side | nest twigs, cylinders `#916e5f` | (10.796, 0.02, −16.491), (10.807, 0.02, −16.516) | 3 |

The 0.02 heights at #14–#16 are things lying on the tree-bed soil (foot 0.017).

**Fix:** give each one a `solid` or a contact footprint at 8 mm. A strap or twig thinner than about 2 mm can stay passable if it's drawn as something you step over (the foot rises onto it) rather than through.

**Acceptance:** the same command prints `0 of 53 hides`.
