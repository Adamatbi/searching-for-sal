# 006 · The horizon: wrong era, wrong distance, wrong direction

**Class:** Contradiction (P1), with a small expansion for the cross streets.
**Touches:** `skyline.js`: the mooring-mast tower (`X = -2.08, Z = -158`), the four setback towers, the random tower rows (z ±84…290), `moreStreet`, `corner()`.
**Screens:** `tools/claude/shots/street/` (road north and south views), `probe2/q05-north-corner-from-perry`, `q06-south-corner-from-charles`.

Codex said at 23:02 that skyline is next, so this is written to slot straight into that pass. Bearings come from map coordinates and are approximate, to within a few degrees. Check them against a photo if you have one.

## 1. Era: the south skyline shows two tall towers that read as the pre-2001 Twin Towers
Everything else is 2020s: Patti Smith's 2010 and 2015 books in Lenox, modern cabs, obsolete MetroCards. Downtown from the West Village today is dominated by **One World Trade Center**:
- built 2014, 541 m to the spire tip;
- a square base, then chamfered corners tapering to a square top with a needle spire.

Beside it are **4 WTC** (2013, a slim faceted glass slab) and **3 WTC** (2018). There are photos of One WTC rising over the West Village (New York YIMBY, 2012).
- From Hudson & Charles it is about 2.5 km away. Looking straight down Hudson St to the south, it sits roughly 10° to the right (west) of the street axis and stands about 12° high, so it clears the west rooflines.
- Make sure no pair of equal, parallel slab towers appears anywhere in the south view.

## 2. Distance: the city is a stage flat that slides as you walk
The mooring-mast tower is 158 m up the street and about 62 m tall, so it appears 21° high. The real Empire State Building is about 2.3 km from this block and would appear about 11° high. At 158 m it swings about 15° across the view as you walk the 40 m block. At its true distance it would barely move, which is what makes a skyline feel far away.
- **Fix:** draw the landmark layer with a *3D-skybox camera*: render it first with the eye position scaled by about 1/16 and the layer built at 1/16 scale, then clear depth and draw the block. That makes parallax correct with no depth-precision trouble, at the cost of one extra cheap pass.

## 3. Direction: the Empire State is not at the end of Hudson Street
From Hudson & Charles the Empire State Building is to the **north-east, about 45–50° true**, so it's well to the right of the street axis. For most of the block it is hidden behind the east-side buildings. That's better: it becomes a *found view*. Let its crown and mast show above the lowest east roofline, the 49 mansard (from 001), only from a few spots on the west sidewalk.

Roughly straight up Hudson St at the far north end, about 2 km away, is the **Hudson Yards** cluster (2019 on; 30 Hudson Yards is 387 m), glassy and angular above the Meatpacking District's low roofs.

## 4. The next blocks are real places
Today the continuation blocks and cross streets are plain colour boxes, and our two corner buildings show blank side walls on Perry and Charles (`q05`, `q06`). Charles and Perry are two of the loveliest streets in Manhattan: 1830s–1850s brick rowhouses with stoops, iron railings and street trees.
- **Charles St and Perry St, first 2–3 houses each way:** real rowhouse facades. Reuse 001's generator with Greek Revival and Italianate settings, and add stoops. Generated boxes can take over farther out.
- **The corner side walls:** give 44, 45, 50 and 51 a real side elevation. Corner buildings have windows on both streets; `buildings.json` already gives 50 a chamfered corner entrance and 51 a copper turret.
- **North, the next block (Perry → W 11th):** this is Jane Jacobs' block. She lived at 555 Hudson and wrote about the sidewalk ballet of this street. At its far corner, W 11th, is the **White Horse Tavern** (567 Hudson, a tavern since 1880 in an early-1800s wood-frame building). Its corner sign should be visible about 80 m away from the north closure.
- **West down Charles St, two blocks, at Washington St:** **Cobble Court** (121 Charles), a small white 19th-century farmhouse behind an ivy wall. It was moved on a flatbed from York Ave & E 71st in 1967. Margaret Wise Brown wrote *Goodnight Moon* in it when it stood uptown. From the south closure, the ivy wall and a pale clapboard gable close the Charles St vista. For a game about being small in a big city, this is a lovely hidden link. A reader in 004 could carry a copy, or a token could be found near it.
- **Traffic:** the cars beyond the closures are parked solid. Hudson is a live one-way avenue (northbound; see the street-realism ticket). Let a car or bicycle cross at Charles and at Perry every 15–30 s, with headlights coming on after sunset.

## Acceptance
- From `walk 5.6 14 3.14 0` (looking south), One WTC is the tallest object, slightly right of the street axis, with no twin slabs.
- Walking from z = 14 to z = −20, the landmark layer moves about 1°, not about 15°.
- From the north closure looking north, there's a real next block with the White Horse sign at its end. Looking west down Charles, rowhouses with stoops lead to an ivy wall.
- No blank corner side walls.
