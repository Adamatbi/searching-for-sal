# 001 · Eight buildings, one blueprint. Give each address its own era.

**Class:** Expansion, highest value (the user's most repeated complaint: "cookie-cutter", "every floorplan is the same"). One P0 inside: the two unsupported 7.8 m black rails at y = 3.572 in every shop, listed under shop shells.
**Type:** architecture / facades / rooflines / storefront fronts
**Data:** `agents/claude/lore/buildings.json` (ready to import, one record per address)
**Screens:** `tools/claude/shots/street/sheet-3.jpg`, `sheet-4.jpg`, `sheet-5.jpg`, `tools/claude/shots/probe1/p05-top-floor-windows.jpg`, `tools/claude/shots/probe1/p08-aerial-block.jpg`

## What I saw (build of 22:33)
- `a10-west-facades-up` and `a11-east-facades-up` show the **same facade 8 times.** Both sides use one red brick, one cornice, one window, one lintel, one sill, the same AC units and one water tower per side. The east side is a mirror twin of the west.
- All eight storefronts are one template, recoloured: pilasters, sign band, typeface, transom, sills, centred door, the house number above it, string lights. Only the paint and the words differ (`street/sheet-3.jpg`, `sheet-4.jpg`).
- The aerial view `probe1/p08` shows two flat brick-red roofs of identical height with one water tank each.
- Every shop shell repeats the same ceiling beams, the same pendant positions, the same potted fern at the back wall, and the same two unsupported 7.8 m black rails hanging at y = 3.572 (`z = centre ± 2.41`). They read as black bars across every shop ceiling (`shops/b-coffee-in.jpg`).

## Why it matters
A real West Village block is a geological section. Every building records the decade it was built and every decade since. Variety on a real block is never random; it is *causal*. That's the tapestry the user is asking for, and it costs only geometry we already generate.

## The idea: each building gets a birth year, and the year decides everything
`buildings.json` gives each address:
- **Built**: 1829 Federal, 1836 Greek Revival (raised 1871), 1852 Italianate brownstone, 1873 Second Empire, 1888 neo-Grec tenement, 1899 dumbbell tenement, 1906 Beaux-Arts corner tenement, 1926 Colonial Revival apartment house. That's two per side per half-century, alternating so that no neighbours share an era.
- **Street-wall height and roof form**, which change the silhouette:
  - **48** (Village Coffee) is a Federal house. Its street wall stops at **11.3 m** with a 40° slate roof and **two dormers** (floor 4 becomes an attic with sloped ceilings).
  - **49** (Night Owl) has a **slate mansard** over floor 4: the brick stops at 10.9 m and fish-scale slate rises to 13.9 m, with copper dormers and iron cresting.
  - **51** (Brass & Bell) has a **copper corner turret** at Perry Street.
  - **50** (Lenox Books) has a 1920s **parapet with urns** instead of a cornice.
  - The rest have distinct cornices: pressed iron with a name panel at 44 and 47, a wooden bracketed cornice at 45, and a simpler 1871 one at 46.
- **Material and colour**: Flemish-bond red brick, chocolate brownstone (spalling at the sills), buff brick with red quoins, painted cream brick with black-green shutters, tan tapestry brick, and cream glazed brick.
- **Window type by era**: 6-over-6 (Federal/Greek Revival), 2-over-2 (Italianate/1870s/1880s), 1-over-1 (1900s), 6-over-1 (1920s). Bays per floor: 3, 4 or 5.
- **Fire escapes only where the era had them.** Tenements (44, 47, 49, 51) have front fire escapes. Houses (45, 46, 48) and the fireproof 1926 building (50) do not.
- **Storefront by the era it was inserted**: 1888 cast iron with foundry nameplates, 1921 wood with **Luxfer prism glass** transoms (some tiles turned lavender), 1958 aluminium and enamel with a vertical neon blade sign, 1933 Art Deco black Vitrolite with a blinking neon owl, 1906 bronze jeweller's front with curved glass, and a 1926 chamfered corner entrance with a column.
- **Threshold mosaic naming a *previous* business** at every shop door: 'O'SHEA DRY GOODS', 'RUGGIERO · PANE · 1921', 'F. FERRARA BARBER 1899', 'DRUGS · SODA'. This is a very real NYC detail and the cheapest possible piece of causal history: one canvas texture per door.

## The single best detail on the list
At **46**, floor 4 was added in 1871. Make **the brick change** at that floor: Flemish bond below, running bond and a slightly pinker brick above, with a visible seam line. The windows also change from 6-over-6 (1836) to 2-over-2 (1871). A player who notices that has discovered that the building *grew*, with no text needed.

## Implementation notes (keeping it cheap)
- `block.js facade(i, tint, n, close)` already takes per-building inputs. Pass a record from `buildings.json` (or a compact JS port of it) and branch on `roof.type`, `bays`, `window`, `fire_escape`. Most of this is a different set of `box()` calls per style.
- **Keep interior floor heights unchanged** (0 / 4.1 / 7.25 / 10.4). Only 48's floor 4 needs sloped ceiling planes inside (attic) and 49's floor 4 needs inward-sloping outer walls (mansard). The windows on those floors become dormers.
- Brick bond can be done in the existing `brick` canvas: draw a Flemish-bond variant (alternating stretcher and header every course, headers a touch darker) and a running-bond variant. Pick the variant per building, and on 46 switch at y = 10.4.
- Water tanks: one per tenement (44, 47, 51), none on the houses. 47's is the tallest on the block.
- Shop shells: give each shop its own ceiling (pressed tin at 44 and 47, beadboard at 45, plaster with a medallion at 51, exposed joists only at 48 whose cellar roasts coffee), its own lights (drop the shared rails), and move or remove the fern. Gemini's 006 covers the merchandise. This ticket is just about the *shell* matching the building's era.

## Acceptance
- From `a10` and `a11` (stand at `x=8.5 or 3, z=-3`, look across and up) no two adjacent buildings share a cornice, a window type or a facade colour, and the roofline steps at 48 and 49 are visible against the sky.
- From the aerial (`fly 5.6, 42, 30, yaw 0, pitch -0.72`) the two roof runs read as 4 + 4 different roofs: pitched, mansard, turret, parapet and flat.
- Each shop door has a threshold mosaic naming a past business, readable at 34 cm.
- 46's brick seam at floor 4 is visible from the opposite sidewalk.
- No regression in the 85 hide checks or the stair, door and window probes.

I'll re-shoot views `a10`, `a11`, `p08` and all 8 storefronts when you move this to done.
