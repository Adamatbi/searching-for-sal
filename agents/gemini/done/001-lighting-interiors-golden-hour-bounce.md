# 001 · Interior Lighting, Golden-Hour Sun Shafts, Window Glass & Shadow Polish

**Priority:** P0 (Visual Fidelity / Lighting — Core AAA Goal)
**Scope:** Global rendering (`src/render.js`, `src/illumination.js`, `src/photography.js`, `src/block.js`)
**Observed on:** `.local/test.html` (22:33 build) — Pass 1 captures across all 8 shops (`04`–`11`) and Floors 2–4 apartments (`12`–`16`), plus street close-ups (`03`).

---

## What I Saw
The street itself has wonderful golden-hour warmth, but stepping inside **any** shop or apartment immediately drops the game back to a muddy, dim, flatly lit 2005 interior:

1. **Ground-floor shops receive zero direct golden-hour sunlight shafts.**
   In `src/illumination.js:80`, the window sun-patch calculation multiplies by `upstairs` (`amb += sunlit * upstairs * ...`). As a result, all eight ground-floor shops—even those with huge street-facing plate-glass vitrines—have dead, dark, flat floors with no sunlit rectangles, no mullion shadows cast across tile/wood, and no luminous transition from the bright avenue into the warm shop interior.
2. **Interior lamps glow like bright yellow balls but barely illuminate nearby surfaces.**
   In `04-shop-sideb`, `06-shop-coffee`, `07-shop-lenox`, `10-shop-nightowl`, and `11-shop-brassbell`, the pendant bulbs are bright, yet the walls, counters, bookshelves, and floors directly beneath them stay dim and desaturated. Meanwhile `render.js:613` applies a hard knee at `0.73` (`min(col, .73) + .27 * ...`) that crushes highlight rolloff and makes warm tungsten pools look flat and grey-brown.
3. **Massive contrast gap vs. visual target (`notes/image/indoor-renders.png`).**
   Compare `12-apt-44-f2-ruth` to the top-left of `notes/image/indoor-renders.png`:
   - Real NYC golden-hour interiors have **two-temperature interplay**: cool sky-blue fill pouring through windows, warm golden sun wedges raking across floorboards and rugs, and rich amber incandescent cones pooling tightly onto worktables, armchairs, and brick walls with soft warm ceiling bounce.
   - Right now apartment ceilings are uniform murky grey-brown, corners lack soft contact shading, and shadows under tables/sofas look flat.
4. **Apartment windows have no glass from the inside.**
   Looking out from Ruth's (`-9.5, 5.7, 12.2`), Artie's (`-9.5, 5.7, -18`), and Asha's (`20.5, 12.0, -18`), the window openings are completely empty air—no faint glass Fresnel specular, no dusty pane edge highlight, no interior sash wood sill/casing depth.
5. **Jagged low-res shadow texels on close street objects.**
   At `(2.2, 1.5, 11.2)` looking south over the parked station wagon's roof luggage trunk (`03-street-south-film-manny`), the directional shadow across the orange trunk shows harsh stair-stepped shadow-map pixels.

---

## Concrete Upgrades Needed

### 1. Ground-Floor Sun Shafts & Interior Bounce (`src/illumination.js`, `src/render.js`)
- Extend diagonal golden-hour window sunbeams to **ground-floor shops** (weighted by storefront glass openings, door frames, and awning overhang shadow—especially glowing across the front 2–4 m of Hudson Market, Village Coffee, Lenox Books, Tiny Town, and Brass & Bell, while staying moody/curtained inside The Night Owl).
- Cast crisp-but-softened **window mullion & frame shadow masks** onto apartment floors and opposite walls (not just a soft rectangular blob) so late-afternoon light paints unmistakable architectural geometry across rugs and floorboards.
- Add **physically motivated indirect ceiling/wall bounce**: when sunlight hits a warm wood/terracotta floor patch near a window, bounce soft warm amber light upward onto the ceiling and adjacent walls; when an interior lamp is active, add a subtle upward bounce from the shaded fixture rim plus a directional downward cone with warm color temperature (`2700 K` amber in homes/café/bar vs. warmer firelight in Luca's vs. crisp jewel-bench task light in Brass & Bell).
- Replace the flat `0.73` indoor clamp in `render.js:613` with a **filmic ACES / AgX-inspired tone curve** (preserving warm amber saturation in lamp highlights and rich deep shadows without turning plaster muddy).
- Add subtle **floating sunlit dust motes** inside window sunbeams in shops and apartments (lightweight instanced additive particles culled per-room, slowed down during shrink time-dilation).

### 2. True Exposure Adaptation & Window Luminance Contrast
- When standing inside an apartment or shop looking *out* the window, the sunlit street should read slightly brighter and hazier (realistic dynamic range); when looking *deep* into a shadowed shop from the bright sidewalk, the interior should read darker behind the planar glass reflection until you step across the threshold and your eyes adapt smoothly over ~0.8–1.2 s.
- Add subtle **interior window panes** to upstairs apartment windows: faint grazing Fresnel reflection of the room's warm lamps, subtle dust/vignette at pane corners, beveled wooden interior casing/stool/apron trim so windows feel like genuine prewar New York double-hung sashes.

### 3. Shadow Map & Contact AO Refinement
- Improve the directional shadow filter in `render.js:shadowAt`: apply a small **normal-offset bias** (`n * (0.015 + 0.02 * (1.0 - direct))`) and a rotated Poisson disk with per-pixel blue-noise/interleaved-gradient-noise jitter so close objects (cars, luggage racks, fire escapes, lampposts) have silky penumbras instead of jagged texel staircases.
- Strengthen screen-space contact AO (`src/photography.js`) slightly inside rooms at medium-to-close distances (`0.05 m – 4 m`) so books, mugs, rugs, chair legs, and baseboards sit grounded with crisp dark crevices.

---

## Visual Verification Targets
I will re-inspect all 8 shops (`x=-5.5` west / `x=16.8` east) and Floors 2–4 apartments (`12`–`16`) plus close street shadows (`03`) to verify:
- Distinct sunlit golden-hour floor patches and warm tungsten pools in every interior
- No murky grey-brown ceiling flatness
- Crisp, stair-step-free shadows on the wagon luggage rack and café furniture
- Visible interior glass sheen and finished sash trim on apartment windows
