# 010 · Overhaul the 8 mm Pneumatic Post Network & Hide Magical Easter Eggs at Every Scale

**Priority:** P1 (Multi-Scale Wonder & UX Bugfix — Direct from `notes/ideas-and-issues-v4.md` & User Prompt)
**Observed on:** `.local/test.html` (22:33 build) — Pass 1 shots `22-nano-post-chute` (`22.45, 0.007, -1.64`, `8 mm`) and `23-nano-post-chamber` (`22.88, -0.148, -1.64`, `8 mm`)

---

## 1. Fixing & Elevating the Pneumatic Post System (`src/conduit.js`, `src/underways.js`)

### Pass-1 Visual & UX Issues Found
1. **Murky, Bare Chambers (`23-nano-post-chamber`):** Currently each underground relay chamber is a dark muddy brown box containing two identical giant red thread spools, a bare flat slab with red/white cylinders, and one bright flat sign (`47 LUCA'S`). All 8 chambers share the exact same matchbox-bed + spool-table template!
2. **Fiddly, Glitch-Prone Entry/Exit (`22-nano-post-chute`):** At `8 mm`, the vent slot opening (`offset < 0.019`) is razor-narrow so walking even 1.5 cm off-center hits an invisible `NaN` wall in `conduit.js:24` and stops dead; the floor around the chute is dark featureless brown; and the exit ramp alignment back up into the shop is unintuitive without turning carefully.
3. **Lack of Motion / Temporality Inside the Tubes:** For a "pneumatic post network," nothing actually travels through the pipes!

### Concrete Overhaul Plan
- **Bulletproof Smooth Entry & Exit Funnel:**
  - Widen the chamfered brass intake ramp (`offset < 0.032` tapering smoothly into the `0.022` chute) with curved brass guide rails that **gently slide** the `8 mm` player into the ramp instead of dead-stopping on `NaN`!
  - Put warm amber-lit miniature directional enamel plaques at every chamber T-junction (`← 45 TINY TOWN | 49 NIGHT OWL → | ↑ UP TO LUCA'S`) and brass floor-chevron runner strips leading straight up the exit ramp so players never get disoriented!
- **Live Passing Pneumatic Mail Canisters (25-Second Temporal Rhythm!):**
  - Run a parallel **glass-and-brass express inspection tube** alongside the walkable maintenance gallery! Every **25 seconds**, a gleaming machined **brass mail capsule** (with felt bumper rings and a rolled tiny message peeking through its side window!) whooshes past with a soft warm headlight glint, a gentle *thwump-hiss* pneumatic sound, and a brief flicker of the chamber's tiny Edison lanterns!
- **Make ALL 8 Underground Relay Chambers Uniquely Bespoke (Zero Cloned Spools!):**
  1. **Under `44 · Side B`:** Acoustic cork-lined sorting nook—tiny stacked 45-rpm adapter spiders used as tables, copper wire coiled like an old phonograph horn, warm tube-amp glow seeping through the floorboards above!
  2. **Under `45 · Tiny Town`:** Playful paint-splattered micro-workshop—tin soldier crates, glass marble skylights refracting colored rainbows onto the floorboards, miniature balsa-wood cargo sled!
  3. **Under `46 · Hudson Market`:** Pantry relay depot—tiny dried bay-leaf hammock, peppercorns stacked like cannonballs, an old brass scale weight used as a desk, warm clove-and-cinnamon spice jars!
  4. **Under `47 · Luca's Pizza`:** Brick-warmed hearth station—actual miniature terracotta tile floor warmed by the pizza oven hearth directly above, tiny bundles of dried oregano hanging from copper hooks, warm flickering orange hearth-glow leaking through a tiny mortar crack!
  5. **Under `48 · Village Coffee`:** Espresso-scented espresso-bean depot—tiny burlap-cloth lounge cushion, single roasted coffee beans stacked like boulders, gleaming brass pressure gauge repurposed as a wall clock!
  6. **Under `49 · The Night Owl`:** Velvet-draped subterranean jazz lounge—crimson felt carpet scrap, tiny brass mute & piano-felt hammer repurposed as an armchair, muffled bass notes vibrating the hanging bead curtains!
  7. **Under `50 · Lenox Books`:** The Miniature Sorting Post Office—tiny postage-stamp wallpaper (real varied vintage stamps!), miniature wooden sorting pigeonholes stuffed with microscopic stamped envelopes addressed between Hudson Street residents!
  8. **Under `51 · Brass & Bell`:** Horological Junction Master Station—interlocking brass watch-gear wall clock ticking away, tiny ruby-jewel lantern lens casting rose-gold light, brass dispatch ledger!
- **Cross-Street Connection:** Link the East and West pneumatic lines via a short **under-street cross-conduit** passing right through an observation grille in the **Brick Sewer Shrine** (Ticket `004`)—letting an `8 mm` explorer traverse the entire hidden underside of Hudson Street seamlessly!

---

## 2. Magical Easter Eggs Across EVERY Scale (All Organically Rooted — Zero Under-Table Gimmicks!)

Add at least **6 brand-new hidden wonders** distributed cleanly across all four player scales so *"anywhere you think 'could there be detail there?', there IS"*:

1. **Inside a Classic Street Payphone Coin-Return Chute (`7 cm` / `8 mm`, sidewalk near `49 Night Owl` or `45 Tiny Town`):**
   - Place one authentic weathered **NYC blue-and-chrome sidewalk payphone booth/pedestal** (graffiti-scratched aluminum, curly armored handset cord, tattered directory hook, faint green glowing dial-pad LED!).
   - Shrink to `8 mm` and step inside the slightly propped-open **chrome coin-return flap**: inside is a gleaming cathedral of brushed steel reflecting warm street amber, three tarnished dimes & a stuck **1979 NYC Subway Token**, and a tiny folded slip of paper wedged behind the coin baffle:
     > *"If you're small enough to read this, check the third storm grate at :54 past the minute."* (Directly pointing curious players to the Ghost Subway in Ticket `004`!!)

2. **Inside an Open Cast-Iron Lamppost Base Handhole (`7 cm` / `8 mm`, lamppost at `x ≈ 1.1, z ≈ -0.6`):**
   - One lamppost's bolted oval cast-iron maintenance plate is loosened and swung 3 cm ajar on its bottom bolt.
   - Peer/step inside at `7 cm`: a vertical hollow iron chimney lined with vintage cloth-braided electrical cables, glazed white ceramic porcelain insulators, a warm soft amber maintenance pilot-bulb, and a **1953 electrician's stamped brass tag** hanging on wire (`"E. MORALES · OCT 1953 · HUDSON LINE OK"`), plus a tiny spiral wire ladder climbing upward into the glowing lantern head!

3. **Inside a Brownstone Wall-Cavity "Borrowers" Stud Passage (`7 cm` / `8 mm`, between `46 · 3F` Jules & Imani's adjoining studios):**
   - Behind the brass floor escutcheon collar where the steam radiator riser passes through the party wall (`~8 cm` tall mouse-arched gap in the plaster behind the radiator!), a real **timber-framed lath-and-plaster stud bay** connects the two apartments!
   - Inside the wall cavity: weathered horizontal wood lath strips, plaster keys oozing between slats, warm copper heating pipe rising vertically, a **thimble brass lantern**, a **safety-pin climbing ladder**, and a tiny penciled wall calendar keeping track of when the neighbors turn the heat on!

4. **The Curb-Puddle Walnut-Shell Harbor (`8 mm`, gutter edge outside `46 Hudson Market`, `x ≈ 1.65, z ≈ 1.8`):**
   - Tucked behind a dam of three golden autumn leaves along the granite curbstone puddle: a **tiny carved walnut-shell sailboat** rigged with a toothpick mast and a torn corner of a cream receipt as a sail, moored by crimson sewing thread to a rusted nail in the mortar!
   - At `8 mm`, standing beside this miniature shoreline looking up across the rippled puddle reflects the towering Empire State Building and golden street trees overhead—pure magic! *(Cross-referenced in Fern's botanical field note upstairs in Ticket `007`!)*

5. **Inside a Stairwell Dumbwaiter / Mail-Chute Hatch (`34 cm` / `7 cm`, `48 Hudson` Floor-2/3 Landing):**
   - A weathered oak brass-handled **old prewar dumbwaiter service door** on the stair landing is latched slightly cracked open (`~12 cm`).
   - Shrink to `7 cm` and peer/step onto the narrow ledge: a vertical dark-timber shaft with braided hemp pull-ropes, hanging cast-iron counterweights, warm shaft light filtering from a floor above, and an old **1940s glass milk bottle** (`SHEFFIELD FARMS · NY`) & brass skeleton key resting quietly on the stuck wooden dumbwaiter tray!

6. **High-Floor Window Box / Ledge Greenhouse (`7 cm`, outside an openable/cracked sash on `46 · 4F` Fern's Winter Garden):**
   - Behind Fern's terracotta window pots sits a miniature mossy shard-garden (broken blue-and-white porcelain cup repurposed as a succulent planter, tiny brass watering can, sunbathing ladybug) with a breathtaking golden-hour miniature vista straight down onto the moving taxis and tree canopies of Hudson Street!
