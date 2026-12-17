# 009 · Explorable Golden-Hour Rooftops, Water Towers & Sky-Level Secrets

**Priority:** P1 (New Playable Vertical Layer — Direct from `notes/ideas-and-issues-v4.md`)
**Observed on:** `.local/test.html` (22:33 build) — Pass 1 shot `24-rooftop-view` confirmed `roof = 13.55` is currently unwalkable and `floors` stops at Floor 4 (`10.4`).

---

## Why This Will Transform the Block
Right now, every stairwell dead-ends on Floor 4 (`y = 10.4`). Opening the rooftops to `y = 13.55` delivers one of the most iconic, magical New York City experiences—stepping out of a dim, warm tenement stairwell through a heavy painted steel bulkhead door into **blazing golden-hour sky, sweeping Manhattan skyline vistas, fluttering clotheslines, cedar water towers, and secret rooftop sanctuaries**!

---

## 1. Physical Access & Walkable Topology (Zero Invisible Walls!)
- Extend the stair flights from Floor 4 up into **brick rooftop stair bulkheads** on at least **two buildings per side** (e.g., `46 Hudson` & `50 Hudson` on the West side, `45 Hudson` & `51 Hudson` on the East side) so players can climb naturally up the real stairs and push/walk straight out onto the roof deck (`y = 13.55`).
- Keep **low stepped brick party-wall parapets** (`~0.35 m` curb with wooden step-over duckboards!) between adjoining roofs (`44 ↔ 46 ↔ 48 ↔ 50` on the West terrace run, and `45 ↔ 47 ↔ 49 ↔ 51` on the East terrace run), allowing players to stroll across an entire block-length of interconnected West Village roofs!
- **Natural Perimeter Boundaries:** Authentic chest-high (`~1.15 m`) weathered brick street-facing parapets topped with terracotta/limestone coping stones + wrought-iron railing extensions keep full-size AND shrunk players safely off the drop without any invisible barrier! (At `7 cm` / `8 mm`, add stone coping lip collision so you can still climb onto a safe rooftop bench/crate perch to gaze down at the tiny sunlit avenue 14 metres below!).

---

## 2. Rooftop Architecture, Weathering & Atmospheric Details
- **Rolled Tar-Paper & Gravel Roofing:** Seamed dark asphalt roofing strips patched with silver elastomeric aluminum tar near chimney flashings, standing puddles of yesterday's rain mirroring the burning orange sky and silhouetted water towers, brick chimney stacks with terracotta flue pots, and **animated spinning galvanized turbine vents** turning lazily in the autumn breeze!
- **Iconic NYC Cedar Water Towers (`block.js:162` upgraded!):**
  - Give the rooftop water towers authentic detail up close: weathered cedar staves bound by riveted rust-streaked iron tension hoops, steel I-beam trestle stilts, diagonal cross-bracing, a wooden service ladder climbing up to the conical tarred roof, and a **slow rhythmic leak drip** plinking from a brass float-pipe down into a tiny moss-rimmed puddle on the tar below!
- **Sunset Vistas & Distant Skyline:**
  - From `y = 13.55`, ensure the surrounding skyline (`src/skyline.js`) looks breathtaking in 360° (no flat gaps or floating building bottoms visible when looking east/west across adjacent blocks!): staggered brownstone roofs, distant Empire State Building spire glowing amber in the low sun, warm lit windows across midtown/downtown silhouettes, subtle golden horizon haze, and **distant rooftop steam plumes** rising into the late sun!

---

## 3. Bespoke Rooftop Worlds & Activities (Causal Stories Up High!)

### West Roof Run (`44 – 50 Hudson`)
1. **`46 / 48 Roof` — The Secret Community Roof Garden & Pigeon Coop:**
   - Weathered wooden slat duckboards leading to milk-crate planters overflowing with late-season heirloom cherry tomatoes, marigolds, and climbing bean poles tied with kitchen twine.
   - Overhead café string lights draped loosely between two brick chimneys (switching on warm amber glow against the twilight-blue eastern sky!).
   - A handcrafted weathered-pine **rooftop pigeon loft** (`"WEST VILLAGE HOMING CLUB"`) with slatted wire doors, tin water dish, scattered grain, and **animated pigeons** cooing, hopping on the roof ledge, and periodically launching out to wheel over Hudson Street before circling back!
   - A hand-stenciled metal sign bolted beside the 46 bulkhead door: **`PLEASE LATCH BULKHEAD — HEAT ESCAPES! — SUPER`** (with a bent brass latch and a brick propping it slightly open!).
2. **`50 Roof` — The Sunset Viewing Chairs & Sketching Perch:**
   - Two mismatched vintage folding aluminum-and-webbing lawn chairs angled straight toward the Empire State Building and golden sunset.
   - Between them on an upturned wooden produce crate (`HUDSON MARKET`): a gleaming **stainless thermos + two chipped enamel camping mugs** (tied directly to the unkept sunset rendezvous in Mystery Ticket `008`!), a weighted open watercolor sketchbook showing a golden study of the street below, charcoal sticks, and a small vintage **transistor radio** softly playing warm muffled evening jazz!

### East Roof Run (`45 – 51 Hudson`)
3. **`45 / 47 Roof` — Hanging Clotheslines & Drying Quilts:**
   - Classic pulley-mounted **NYC rooftop clotheslines** stretching between iron T-poles, swaying gently in the wind shader with varied garments (work shirts, blue jeans, dish towels, and one of **Mrs. Park's colorful flying-geese patchwork quilts** airing in the golden breeze!).
   - A weathered plastic laundry basket with wooden spring clothespins scattered around its base.
4. **`51 Roof` — The Skylight & Hidden Sparrow Shrine (`7 cm` / `8 mm` Easter Egg!):**
   - A sloped ribbed-glass **artist skylight** (looking down dimly into the stairwell/loft below!), plus a sheltered micro-world tucked **beneath the raised wooden duckboards under the cedar water tower**:
     - An urban sparrow's treasure nest woven from twigs, blue twine, shiny foil gum wrappers, a stolen tiny **brass watch gear from Brass & Bell**, and a lost red theater ticket from the Bijou—perched with a jaw-dropping tiny-scale panorama overlooking the entire glowing canyon of Hudson Street!

---

## 4. Hiding Spot & Route Integration
- Add 3–4 optional randomized Sal hiding spots across Easy/Medium/Hard on the rooftops (e.g. leaning against the water-tower rail admiring the sunset on Easy, tucked behind the marigold milk-crates on Medium, perched by the sparrow treasure nest under the water-tower duckboards on Hard!) and ensure `probe.rooms()` / `route.js` cleanly navigate Floor 4 ↔ Roof bulkheads!
