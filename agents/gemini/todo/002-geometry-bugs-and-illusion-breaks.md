# 002 · Pass-1 Visual Bugs, World Contradictions & Copy-Paste Illusion Breaks

**Priority:** P0 (Bugs & Realism Breaks — Immediate Visual Fixes)
**Observed on:** `.local/test.html` (22:33 build) — Pass 1 automated capture

---

## Specific Bugs Caught (with Coordinates & Scale)

### 1. Exterior Shop Fascia Bleeds Inside Floor-2 Apartments
- **Where:** All Floor-2 street-facing walls, e.g. `44 Hudson · 2F (Ruth)` at `(-9.5, 5.72, 12.2)` and `50 Hudson · 2F (Artie)` at `(-9.5, 5.72, -18.0)`, scale `1.75 m`.
- **What I saw:** A bright **cyan/blue or teal horizontal stripe** runs along the entire length of the interior brick baseboard beneath the four windows and radiator! It is the top edge of the ground-floor retail storefront fascia (`y ≈ 3.68 + 0.425 = 4.105` in `src/block.js:240`) poking cleanly through the Floor-2 floor slab (`y = 4.1`).
- **Fix:** Cap the exterior retail fascia top below `y = 4.06` (or flush outside the interior brick face) and add proper painted/wooden interior baseboard molding along every apartment's window wall. Verify across all 8 Floor-2 flats.

### 2. Pendant Lamp Clips Directly Through Sign in Tiny Town Toys
- **Where:** `45 Hudson · Tiny Town Toys` at `(16.8, 1.62, 12.0)` looking east (`yaw = -1.57`), scale `1.75 m`.
- **What I saw:** The left ceiling pendant shade hangs directly over the `TINY TOWN • TOYS` wall sign on the back wall, slicing it into `TIN [lamp] OWN • TOYS`.
- **Fix:** Relocate/raise the shop's fixture layout (and give Tiny Town its own bespoke brass/enamel chandelier or track lighting instead of the identical 4-pendant grid).

### 3. Floating White/Grey Rectangle Above Hudson Market Stairway Door
- **Where:** `46 Hudson · Hudson Market` at `(-5.5, 1.62, 3.8)` looking west (`yaw = 1.35`), scale `1.75 m`.
- **What I saw:** Above the `46 • APARTMENTS` doorway behind the deli counter, a flat bright pale-grey vertical rectangle sticks up onto the brick wall above the sign, looking like an unclipped stairwell wall or untextured header patch.
- **Fix:** Align the stairwell plaster/header strictly behind the brick partition wall with a proper dark timber doorframe and transom.

### 4. Untextured Grey AC Boxes Sitting in Glassless Apartment Windows
- **Where:** `44 · 2F (Ruth)` window #3, `51 · 4F (Asha)` window #3 (`20.5, 12.02, -18.0`), and other flats where `block.js:122` spawns exterior window AC boxes.
- **What I saw:** From inside the apartment, a bare, untextured flat-grey rectangular box sits directly inside the open sash with floating gaps around its sides and (in Asha's window) two diagonal stray bars visible behind it.
- **Fix:** Whenever a window has an AC unit: (a) lower the bottom wooden sash rail so it actually rests flush on top of the AC housing, (b) add pleated dark accordion side-filler panels closing the left/right gaps, (c) model an interior beige/ivory louvered front grille with rotary control knobs, vent slats, subtle dust buildup, and a braided power cord dropping to a baseboard outlet!

### 5. Station Wagon Roof-Rack Bracket Piercing Metallic Roof Skin
- **Where:** South end of block near `(2.2, 1.5, 11.2)`, looking south over the parked blue station wagon (`03-street-south-film-manny`).
- **What I saw:** A blocky black roof-rack strut juts awkwardly through the faceted metallic roof sheet with zero mounting footplate, and the orange trunk box looks like a huge untextured bevel-less crate.

### 6. Low-Poly "Hamburger-Bun" Bathrooms & Identical Toilets Across All 27 Homes
- **Where:** Sampled at `46 · 2F (Iris)` bathroom `(-10.4, 5.72, 0.2)`, scale `1.75 m` (shared across `src/flats.js` and `src/suites.js`).
- **What I saw:**
  - The bathroom sink is a squished low-poly sphere with a flat grey oval slab on top (reads like a stone hamburger bun).
  - The bathtub is a solid white block with a flat grey-blue rectangle pasted on top—not recessed/hollowed at all!
  - The mirror is a dark flat matte grey box with vertical texture streaks (vertical banding also streaks down the bathroom plaster wall behind the tub!).
  - Every toilet in the entire block uses the exact same low-poly cylinder + ball + torus geometry.
- **Fix:**
  - Hollow out bathtubs cleanly (four thin rim walls + sunken basin floor + chrome drain/overflow escutcheon + slight glossy porcelain sheen).
  - Build at least **4 distinct bespoke bathroom fixture families** across the 27 apartments (e.g., prewar cast-iron clawfoot tub + pedestal fluted sink + high-tank pull-chain toilet; 1950s mint/pink/cream tiled alcove tub + wall-hung porcelain basin + two-piece rounded toilet; modern studio glass shower stall + vanity cabinet + compact dual-flush toilet; artist-loft deep utility tub + enameled steel console sink + vintage low-tank toilet).
  - Give bathroom mirrors actual subtle specular/environment sheen (or beveled medicine cabinet doors slightly ajar!) and eliminate the vertical UV stretching artifact on wet-room plaster walls (use subway tile / hex mosaic / painted beadboard wainscoting!).

---

## Copy-Paste Asset Contradictions That Break the Illusion (Zero Tolerance)
The user explicitly flagged reusing uniquely identifiable assets as lazy and immersion-breaking. Pass 1 caught **all** of these duplicates live in the current build:

1. **`NORTH RIVER • PIER 46` (`print1`) is cloned in 3 unrelated places:**
   - Lou's Floor-2 apartment (`45 · 2F`)
   - The Park family's Floor-3 hallway (`45 · 3F`, right beside `SOHO ART CLUB` and `LAST SHOW BIJOU` — ALL THREE are Floor-2 prints reused verbatim!)
   - **Inside the Hudson Market mouse hole** (`-11.2, 0.06, 4.46`, `7 cm`)!
2. **`MIDNIGHT` geometric print** appears identically in **Side B Records** (`44`) AND **The Night Owl** (`49`).
3. **Identical red-and-blue diamond rug** is pasted on the floor of **Lenox Books** (`50`), **The Night Owl** (`49`), AND **Brass & Bell** (`51`).
4. **Identical lone potted fern** sits dead-center against the back wall of **Side B**, **Village Coffee**, **Lenox Books**, **Luca's Pizza**, **The Night Owl**, AND **Brass & Bell**—and the same potted plant sits dead-center between windows 2 & 3 of every Floor-2 apartment!
5. **`AMALFI` and `NAPOLI` posters in Luca's Pizza** (`47`) are literally the exact same graphic with different bottom text.
6. **Mouse-hole copper coins** (`-11.2, 0.06, 4.46`) just say generic `"NYC"`—replace with an authentic **1979 NYC Subway Token** (brass with the iconic Y-cutout / "GOOD FOR ONE FARE" rim), a real dated Lincoln cent, or a brass watch gear! Also remove the disembodied blurry steam puff floating out of nowhere above the mouse table.
7. **Side B Records & Tiny Town Toys shelf grids:** Side B tiles the exact same 6 vector sleeves across both walls; Tiny Town tiles the exact same 4 box icons (`Rocket`, `Robots`, `Sailor`, `Bunny`) across an entire wall! (Detailed overhaul in Ticket `006`).
8. **Under-table / under-chair miniature gimmicks still present:** Still visible in `12-apt-44-f2-ruth` (mini cinema under desk), `13-apt-50-f2-artie` (mini print trays under desk), `09-shop-lucas` (mini dining set under a chair!), and all 8 shops/flats. Remove EVERY arbitrary under-table diorama and replace with organically motivated architectural secrets (see Tickets `006`, `007`, `010`).
