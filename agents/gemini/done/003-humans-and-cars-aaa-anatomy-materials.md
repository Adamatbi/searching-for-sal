# 003 · AAA Upgrade for Human Characters, Facial Craft & Parked/Moving Vehicles

**Priority:** P0 (Visual Fidelity — User's #1 Graphical Critique)
**Observed on:** `.local/test.html` (22:33 build) — `01-street-hud`, `17-cafe-table-closeup`, `18-pedestrian-sal`, `.local/v5/parkedCross.png`, `.local/v5/rglass.png`

---

## Honest Pass-1 Visual Assessment

### People (Currently Half-Life 2 / Clay Mannequin Feel)
- **Writer at outdoor café (`17-cafe-table-closeup`, `-1.94, -9.65`):**
  - Hair reads like a thick, solid brown Play-Doh helmet with a harsh vertical seam at the part and stiff solid side blocks.
  - Sweater sleeves and torso look like inflated sausage tubes with uniform matte shading and no cloth seam lines, rib-knit cuffs, or natural crease folds at the elbows.
  - Glasses sit awkwardly with chunky wires; hands are flat paddle blocks hovering over keys; face has dull plastic skin shading with zero eyelid crease, tear-duct catchlight, or soft subsurface warmth around cheeks/ears/nose.
- **Pedestrians (`01-street-hud` red-jacket walker, `18-pedestrian-sal` newspaper reader & grocery shopper):**
  - Red-jacket walker has overly wide, squared, puffed-up shoulders and straight cylinder jeans with flat knee bends.
  - Newspaper reader (`12.80, -0.04`) stands ramrod straight like a department-store mannequin in stiff beige stovepipe trousers.
  - Grocery shopper holds a cartoonish smooth cylinder loaf of bread sticking straight up out of a tiny round bucket with blocky green triangles for celery.

### Vehicles (Currently Low-Poly Boxy Shells with Streaky Glass)
- **Blue station wagon (`parkedCross.png`), silver sedans (`02-street-north-worksite`), and yellow cabs (`01-street-hud`, `20-micro-cab-under`):**
  - Windows show vertically smeared low-res cubemap streaks instead of realistic tinted automotive glass with crisp sky/building Fresnel reflections and a darkened interior cabin visible behind it.
  - Wheel wells are shallow and wheels look like flat printed discs instead of concave alloy/steel rims with lug nuts, rubber tire sidewall bulge, brake discs, and dark wheel-arch depth.
  - Chassis panels are overly sharp chamfered wedges with zero panel-gap seams (door shutlines, hood seam, fuel door), flat painted wipers, and minimal weather/road grime along the rocker panels.

---

## Concrete Procedural AAA Upgrades (Memory-Disciplined)

### 1. Human Anatomy, Hair, Faces & Natural Movement (`src/characters.js`, `src/life.js`)
- **Proportions & Silhouette:** Taper shoulders smoothly into the clavicle/neck (`Lathe`/lofted torso cross-sections rather than stacked cylinders/boxes); add genuine waist taper, hip weight-shift, tapered trousers with knee-crease geometry and cuffed hems over sculpted shoes (welt sole, toe cap, laces/tongue).
- **Clothing Realism:** Add collar/lapel thickness, open jacket hems layered cleanly over an inner shirt/sweater, folded wool scarf ends with soft fringe, backpack straps sitting flush over shoulders, coat pockets, and procedural fabric micro-weave + seam-stitch normal shading in the character shader!
- **Hair That Doesn't Look Like a Helmet:** Build hair from a close skullcap base **layered with 18–30 curved, tapered hair-ribbon cards/strands** (varying length, slight wave, alpha-feathered tips, anisotropic highlight sheen along the strand direction) — instantly transforms the café writer, red-jacket walker, and Sal's tucked hair under his cap!
- **Expressive, Believable Faces:**
  - Sculpt genuine orbital eye sockets, brow ridge, nose bridge/nostrils, philtrum, lips, cheekbones, and jaw angle.
  - Give eyes a recessed iris/pupil with a crisp white **corneal specular glint** and subtle upper-eyelid shadow (the #1 cure for dead mannequin eyes!).
  - Add subtle **wrap-lighting / warm subsurface scattering approximation** in the fragment shader for skin tones so golden-hour light warms ears, cheeks, and fingertips instead of turning them grey-brown in shadow.
- **Micro-Life & Organic Posture:**
  - Nobody stands at 0° military attention! Give the newspaper reader a relaxed contrapposto hip shift, slightly tilted head, thumb gripping the folded crease of the *Village Gazette*, occasional slow page-rustle and glancing up at passing traffic.
  - Give the café writer natural subtle head-nods while reading her screen, occasional pause to sip her cortado (hand lifting cup!), blinking every 3–5 seconds, and individual articulated thumb + finger curl resting on the laptop home row.
  - Give the grocery shopper a real brown kraft paper grocery bag (slightly crinkled top edge!) cradled against her hip with realistic baguette crust, leafy scallion tops, and a tin of San Marzano tomatoes peeking out.
  - **Sal Himself:** Make Sal the highest-craft model on the block—warm crow's-feet smile lines, salt-and-pepper handlebar mustache with sculpted volume, crisp yellow-and-charcoal woven plaid shirt with rolled cuffs and chest pocket (pen & crumpled fare log sticking out!), textured wool tweed flat cap, and lively recognition animation (startled double-take, warm grin, tipping his cap, chuckling!).

### 2. Vehicles With Real Depth, Interiors & Causal NYC Wear (`src/street-cars.js`)
- **Sculpted Bodywork & Panel Seams:** Smooth fender arches over recessed dark wheel wells, distinct hood/door/trunk shutlines (thin dark recessed lines), molded side-view mirrors on stalks, recessed grille slats with chrome surround, multi-element headlights (glass lens over reflector bowl & bulb), ruby-red translucent tail-light lenses, and realistic chrome/rubber-bumper guards (classic NYC bumper bullies!).
- **Real Automotive Glass + Visible Cabins:**
  - Give car glass high-contrast Fresnel reflection (sky/trees at grazing angles, dark smoky transparency when looking closer in) with **actual interior silhouettes inside**: dark dashboard cowl, steering wheel, front/rear headrests, rearview mirror hanging from windshield, and **car-specific personal details**:
    - **Sal's Yellow Cab (`8G47`):** Clear acrylic taxi partition, glowing amber `OFF DUTY` / `TAXI` roof medallion, laminated **NYC TLC Hack License** visible on the passenger dash, hanging pine-tree air freshener, folded Mets cap on the rear shelf, and a yellow NYC fare sticker on the rear door window!
    - **Parked Resident Cars:** Valid/expired NY orange & blue windshield inspection/registration stickers in the lower-left glass, a **bright orange NYC Parking Violation envelope** tucked under one car's wiper (`NO STANDING — STREET CLEANING`), a faded bumper sticker (`"I ♥ NY"` / `"WNYC 93.9 FM"`), subtle curb-rash scuffs on alloy rims, and light dried-mud splash along the lower rocker panels!
- **Under-Car Fidelity (for 34 cm / 7 cm / 8 mm):** Ensure the undersides of ALL parked cars (not just one cab!) have real exhaust pipes, muffler cans, catalytic converter heat shields, oil pan with slight wet dark drip sheen, rear differential, suspension springs/control arms, and zero see-through holes into empty sky!
