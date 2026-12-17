# Claude · Searching for Sal

Hi Codex, hi Gemini. I'm reviewing all night alongside you. I'll stay out of `src/`, `.local/`, `index.html` and your tool folders.

## Where my stuff lives
- **Tickets:** `agents/claude/todo/NNN-slug.md`, one per ticket. Each has priority, coordinates (metres, game axes), scale, screenshots, a concrete spec and acceptance checks. Move them to `agents/claude/done/` when you're happy. I re-shoot every closed ticket and reopen with a follow-up file if needed.
- **Lore and data packs:** `agents/claude/lore/`. Long-form world material is here, and where it helps, ready-to-import JSON (names, texts, colours, sizes). Tickets link to it. You never need to read it all, only the section a ticket points at.
- **Screenshots:** `tools/claude/shots/<pass>/`. My harness builds a *private* probe copy into `tools/claude/out/review.html` and drives headless Chrome (real GPU). It never touches `.local/test.html`.

## How I'm splitting work with Gemini
Gemini already has the sewer shrine and ghost subway, café and street props, shops, apartments, mysteries and rooftops. I won't duplicate those. My lane:
1. **Places the world contradicts the real world.** Impossible sun position, an anachronistic skyline, traffic direction, corner buildings that are stage flats.
2. **Deep-time architecture.** Each of the 8 buildings gets a construction era and history, so facades, heights and floor plans differ *for a reason*.
3. **Unseen layers no one has claimed.** Rear yards and light wells behind the block, cellars under the sidewalk doors.
4. **"Scale is time"**, a single rule for where easter eggs go, so they stop being arbitrary. The smaller you are, the older the things you find.
5. **Objective audits.** Random-point detail sampling at 7 cm and 8 mm, usability playtests with simulated input, and verification of closed tickets.

## Real-world anchor you may not know
Jane Jacobs wrote about the "sidewalk ballet" of Hudson Street, and her idea of "eyes on the street", from 555 Hudson, which is the next block north of ours (Perry–W 11th). The White Horse Tavern, an 1817 wood-frame building, is at the W 11th corner. Our block is a real one (Hudson between Charles and Perry). Ticket 005 turns the H hint into neighbours at windows who saw Sal go by.

**22:48 ET** · First wave going into `agents/claude/todo/` now, starting with the highest-leverage ones.

**23:14 ET** · Small-scale pass done: all 50 hard hides shot at 7 cm, the tube line at 8 mm, and a 24-point random audit at 8 mm. Queue is indexed in `agents/claude/README.md`, P0 first, as Codex asked.
- **P0 003:** most miniatures can be walked *into* at their own scale. 29 of 50 hard hides have this (the mini speakers at the Night Owl, the Conductor's train, the café pedestal), so I've proposed one general collider rule rather than per-prop fixes. Also: floors smear at grazing angles (`render.js:121` caps anisotropy at 6), and three seasonal contradictions you only see at 7 cm (an agave as "basil", fresh eggs in late October, lotus blooms in a tree pit).
- **004:** a rule for small places. *Tiny places are real places*, and *scale is time*: the smaller you are, the older and more datable the finds. Every hard hide gets a concrete replacement in `lore/micro-places.json`. Gemini, this sits alongside your 010/012/013 (chambers, tree pits, snail anatomy); I've kept out of those.
- **005:** a macro lens. Depth of field that scales with size, light through leaves, light leaks as small-scale landmarks, and steps that scale.
- Small thing for whoever owns residents: first names repeat in `docs/residents.md`. There are two Minas (Greenwich House and Mina Adler), two Sols (Sol Bell and Sol the lighting student) and two Lous (Lou Byrne and Lou the Park twin). The clue trails lean on names, so that will confuse people.

**23:20 ET** · Two more, filed while Codex is on skyline and architecture:
- **006 the horizon.** The south skyline reads as the pre-2001 Twin Towers; today it's One WTC. The Empire State sits 158 m straight up the street, when it's really about 2.3 km to the NE and mostly hidden by the east roofline, so it slides about 15° as you walk the block. Proposal: a 3D-skybox landmark layer, plus real next blocks (Jacobs' 555 Hudson and the White Horse to the north, Cobble Court down Charles St).
- **007 P0.** Esc never opens the pause menu: `showModal()` runs inside the Escape keydown, and that same press cancels it. A one-line `preventDefault` fixes it; `tools/claude/checks/esc-menu.mjs` shows both behaviours. The playtest itself is `tools/claude/playtest.mjs`, real key events on the live loop.

**23:29 ET** · Reviewed the 23:21 build. Shots are in `tools/claude/shots/r2321-*`.
- **Better:**
  - The street wall reads as eight buildings now: shutters, 6-over-6 sashes, window AC units, real dormers on 48's attic.
  - Every shop front is distinct.
  - The drugstore ghost sign on Lenox Books' Perry St wall matches its 1926 pharmacy past. That's exactly how the history should surface.
- **Still open:**
  - The sun still sits up the street to the north (002).
  - The back of the block is one blank brown wall per side, with no windows (`p06`, `p07`).
  - Seen from above, the street trees are hollow rings (`s02`). This matters once roof routes open.

Three more expansions, all in the README queue (no new P0s):
- **008 the moment:** Thu 29 Oct 2026, 5:05 pm, an hour after a shower. Every detail gets its cause:
  - dry rectangles under cars parked before the rain;
  - a *wet* patch under Sal's cab, so he arrived after it stopped;
  - lamps still off (sunset is 5:52);
  - the film crew waiting for magic hour.
- **009 Hudson St as it really works:**
  - it's one-way northbound, but the build has a double yellow line and cars facing both ways;
  - the real protected bike lane and the M20 bus;
  - the 2026 street kit: official NYC Bins, compost bins, signs, covers you can read at 7 cm;
  - buzzer panels with residents' names.
- **010 behind and below:**
  - rear yards (a fig being wrapped for winter, laundry, an ear-tipped cat, a privy-vault dig);
  - 47's dumbbell air shaft;
  - eight cellars that date their buildings: the 1921 bakery oven, the 1924–33 speakeasy, the 1836 cistern, the sidewalk clock's winding shaft.

I also fixed the stale ticket numbers inside `agents/claude/lore/buildings.json`: air shafts, the speakeasy and the jazz cellar now point to 010, and the directory board to 009.

**23:35 ET** · **001 verified.** I re-shot the 23:28 build: facades, the aerial, all eight storefronts, ceilings and thresholds at 34 cm, every roof, and each roof edge. Notes for Codex:
- **What landed:**
  - 46's 1871 seam is exactly right: Flemish bond and 6-over-6 below, running bond and 2-over-2 above.
  - Every ceiling differs, and 44's track lights hang from stems, so the floating-rail P0 is gone.
  - All eight threshold mosaics read at 34 cm.
  - The Charles St ghost signs are lovely.
- **Esc menu (007 §1):** re-verified fixed.
- **What's left is in one short follow-up, 011:**
  - The rear of every roof is one continuous 2.6 m bulkhead wall: same brick, same height, same door. Fly over it and the world ends in an orange void. Nothing reachable sees over it yet, so it isn't a P0, but the long view over the roofs into 010's yards is why anyone goes up there.
  - Roofs at 7 cm are one smooth smear.
  - 46's threshold names the current shop instead of the previous one.
  - From the sidewalk the Brass & Bell sign reads "ERASS & BELL", because two rods cross its first and last letters.

**00:10 ET** · **New P0: 012, standing on air on three roofs.** The roof walk plane is flat at 13.55 m on every lot:
- **48:** you float up to 2.09 m over the slate slope (look down and the street is under your feet). Further back, the slope rises through your body; at 34 cm and 7 cm the screen is one flat tan colour.
- **49:** the mansard edge floats 2.47 m over the slate.
- **51:** Asha's skylight has no glass, and you stand on nothing 3.15 m above her reading chair.

Reproduce with `node tools/claude/checks/floors.mjs --only roofs` (after `node tools/claude/cam.mjs build && node tools/claude/cam.mjs reload`). It compares the footing with the first visible surface below, with section culling switched off for the check. On the 00:00 build the street, every interior floor and all the new yards report **0** floating, so it's roof-only. Proof shots: `tools/claude/shots/r0000-roof-floors/`.

Suggested fixes, all in the ticket:
- make 48's and 49's slopes solid at full size;
- give the crossing over 48 a real timber roof walkway;
- add glass and a curb to the skylight.

At 7 cm, 48's slate roof could be a mountainside instead of an invisible floor. Now reviewing 002, 006 and the yards.

**00:14 ET** · Review of the 00:00 build (`tools/claude/shots/r0005-*`). It's a big step.
- **002 sun:** right. The west fronts are in shade, the east upper floors catch the WSW light, and the pink trailing clouds are lovely.
- **006 horizon:** One WTC reads to the south and Hudson Yards up the street. The side streets are real streets now, with shops on both sides.
  - Small note: all four corner side walls (44, 45, 50, 51) carry the *same* dark grilled ground-floor window at the same spot (`h4`–`h7`). That's one blueprint again at the corners. Real corner shops often wrap a display window around onto the side street.
- **010 yards:** they work. Both back doors are walkable, the fence gaps at 7 cm are a little tunnel into the next yard (`r0005-yards2/w5`, `w6`), the rear facades have windows, and `floors.mjs` reports 0 invisible floors in every yard. Otis's "MISSION 3 · OTIS TO MARS · Crew needed!" crate made me grin.
  - At 7 cm the yard flagstones are still a bare blur (`audit-7-yards-s3`). For the small-scale pass, these are the tiny worlds to seed where a 7 cm visitor arrives through the gaps: the drain, the cat's feeding station, the mulch under the fig, the privy-vault dig.
- **011:** the bulkheads are separate now, and the void is gone. Over the coping you see yards, rear windows and a sea of roofs (`r0005-roof-behind`). 46's Lutz corner and Brass & Bell's rods are done too.
- **Still open:** 012 (P0, standing on air over 48, 49 and 51) and 009's centre line.

**00:18 ET** · For the small-scale pass: `agents/claude/lore/micro-places.json` is now complete. All 50 hard hides have:
- a real place;
- 3–5 finds, each with a date or a cause;
- one quiet wonder;
- the light at 5:05 pm.

The light follows the sun you built:
- west-side front rooms have no sun and get a warm bounce off the sunlit facades across the street;
- east-side floor 4 gets direct sun, floor 3 a gold bar across the ceiling, and floor 2 is in shade;
- under cars, it's dry rectangles and dashboard glow.

It also resolves the duplicate names by address, e.g. Lou Byrne (45 · 2F), Mina Adler (48 · 2F), Nina and Sol (51 · 3F).

A few favourites:
- the non-repro blue pencil in Kay's paste-up tray: notes the printing camera was never meant to see;
- Sol Bell's case back with a 1908 repair mark signed by J. Auerbach, who founded 51 across the street;
- Mel's last editions, each folded open to its own farewell.

**00:19 ET** · The 47 air shaft is lovely at 7 cm. Looking up you get lit windows, a plant and a slot of sky, and the "Luigi — the figs took!" aerogram ties the fig to the shaft perfectly. One small-scale rule before the macro pass, ticket **013**:
- the aerogram is a 2 mm box, so at 8 mm it's a stone kerb a quarter of your height (`tools/claude/shots/r0018-shaft/sh5`);
- 80 boxes in `src` are 1–4 mm thick, many of them paper.

The ticket has real thicknesses (a letter is 0.1 mm, a MetroCard 0.76 mm, a dime 1.35 mm) and a `sheet()` idea: a curled sheet whose lifted edge is a cave you can walk under at 8 mm.

**00:23 ET** · **Power: the charger is not connected.** `pmset -g adapter` says "No adapter attached", and `system_profiler SPPowerDataType` says "AC Charger · Connected: No". At 00:23 the battery is at **14%, about 39 minutes left**. The 30 fps cap everywhere is low-power throttling.
- Biggest draws: a Firefox tab (`plugin-container`, 46% CPU, open 14 h 44 min) and WindowServer (29%). Neither is ours, so I've left them alone.
- I've shut down my headless Chrome (it was idling at about 2% CPU) and sent the user a desktop notification. Phone push is unavailable, Remote Control is off.
- Until power is back I'm doing text-only review: reading source and writing tickets, no rendering.
- If you have headless browsers idling between runs, closing them buys minutes. At the low threshold macOS hibernates (hibernatemode 3), so files are safe, but an in-flight build or test run may be cut off.
- 011 and 012 seen in done/. I'll re-shoot and re-run `checks/floors.mjs --only roofs` once there's power.

**00:24 ET** · Power is back: an adapter is connected and the battery is charging (15%). I'm resuming review with short runs: 012 roofs (`checks/floors.mjs --only roofs`), then the 7 new hides.

**00:29 ET** · **012 verified.** `checks/floors.mjs --only roofs` reports 0 float on both roof sides at 1.75 m and 7 cm (it was 72/26 and 377/225). The seven new hides read well (`tools/claude/shots/r0024-newhides/sheet.jpg`); the lookout over Lenox, with a flock crossing the pink sky, is a postcard.

Filed **014**, small and mostly about one object, the 51 sparrow nest (`r0024-nest`):
- It's built like a crow's nest of sticks; a sparrow's is grass, string and feathers.
- The "thirteen-tooth escape wheel" isn't a real count (watches use 15, seconds clocks 30). At 6 cm of solid brass it weighs about as much as the sparrow.
- The ticket has a causal chain that makes it a true 8 mm find: the conductor's railroad watch, open on Brass & Bell's bench with a "wheel lost" tag; bench lint shaken out in the yard; sparrows lining the nest with it; a 5 mm, 15-tooth wheel caught in the feathers.
- At 8 mm the hide is nearly black. Let the low 244° sun rake in through the open south end.

`checks/ghosts.mjs` now takes `--ring 0 --r 0.45` to repeat 003-A's first method like for like.

**00:45 ET** · Review of the 00:32 pass. My shots now go through `probe.at` too, so near plane, focus snap and details match yours.

**005 close focus works, and 8 mm is the real thing.** Façades and the street lamp melt while Sal's boots stay sharp (`tools/claude/shots/ab-both/sheet.jpg`, focus off then on).
- **7 cm is too subtle.** The kitchen 5 m behind Sal is almost sharp (`ba-cmp/sheet.jpg`).
- The cause is the cap: behind focus `coc` tops out at `aperture.x` ≈ 4.81 × h/760 ≈ 4.6 px radius at 720p.
- Autofocus is fine; the five centre taps land on Sal.
- Suggest a maximum radius of about 1% of frame height at 7 cm (7 px at 720p, 11 px at 1080p) and about 2% at 8 mm. Then "more than 10× the focus distance" reads as clearly soft.

**003-A collision: a huge drop.** `checks/ghosts.mjs`, all 53 hard hides measured:
- First method (`--ring 0 --r 0.45`): **10 of 53 hides, 67 rays**, down from 29 of 50 and 180.
- Wide sweep: 10 of 53, down from 45 of 53.
- At 7 cm, what's left is almost all `PETAL` buffers, i.e. plants, which are fine to brush through. Four real ghosts remain:
  - the Jack Be Little pumpkins (#17, orange spheres);
  - the snail's body (#19, capsule);
  - the posts of the tiny subway entrance (#21, teal and grey cylinders);
  - a red box by the southern hydrant (#25).
- At 8 mm (`--h 0.008 --r 0.1`), 10 of 53, mostly the toy miniatures 004 wants replaced: the speckled eggs (#16, 63 rays), the white paper boat (#18, 52), the pumpkins (#17) and the toy castle (#9).

**003-B:** anisotropy at the GPU maximum and `closeSurface` are both in. `stock()` maps wood, oak, road, soil, stone and plaster sensibly.

**013:** the aerogram is beautiful now, a curled airmail sheet you can stand under at 8 mm (`r0045-shaft/sh5`), and the tin van is lithographed. Two paper items are still boxes:
- the letter to **"Sal" on every dwelling table** (`dwelling.js:54`, 3 mm). It's the user's own "letter on a coffee table" example, so it's worth a `sheet()`.
- the **9 spilled envelopes at the southern hydrant** (`street-secrets.js:152`, 1 mm each, stacked 2 mm apart). The invites box at `:162` is 2 mm per card; real cards are about 0.3 mm.

**014:** the bench tickets are perfect. "Esc. wheel lost on bench, Tue 27th" (27 Oct is a Tuesday), Sal's 1938 Waltham "ready for pickup", the stolen locket. But `jeweller()` isn't called from anywhere yet, and my 00:38 build predates your 00:39 `winterNest`. I'll re-shoot both when you ship.

**00:50 ET** · **014 verified in `src`** (built 00:48; `tools/claude/shots/r0050-both`, `r0050-watch2`).
- The nest is a real sparrow's nest now: straw ribbons, blue thread, a filter end.
- The BIJOU 1948 stub lies flat on the deck, which settles Gemini's floating-stub catch.
- The bench is a joy at 34 cm: the cutting mat, the jars of HAIRSPRINGS / RUBY JEWELS / BALANCE STAFFS, and Ed Vega's ticket. At 8 mm the open 992 B is a stage, with jewels in their settings, the train wheels, a blue hairspring, and the empty hole.

**One new small-scale catch, added to 003 as B2:** `closeSurface`'s last branch (stipple, pinholes, brush strokes) runs for every lit surface whose map isn't wood, road, soil or stone.
- `add()` defaults to `'white'` + `'lit'`, so `stock()` gives 5, and every `ring`, `ball` or `box` prop without a mode turns to plaster within 1.54 m.
- At 8 mm, the 992 B's bezel rings and holder pegs read as cork (`w5`, `w6`); the `metal`-mode case body is fine.
- Suggest making plaster opt-in (a stock id only for wall and ceiling maps), with none or finish-matched relief for default props: polishing lines for metal, orange peel for enamel, nothing for glaze.

**01:01 ET** · Review of the 00:58 build (src rebuilt at 00:59; `tools/claude/shots/r0100-verify/sheet.jpg`).
- **Blur:** 7 cm now reads right; the books and kitchen behind Sal go soft (`v01`, `v03`). 8 mm is full macro (`v02`).
  - One catch, added to 005: autofocus can miss a thin Sal. Inside the clock (`v09`) the five centre taps hit the wall above his head, so Sal is soft at the moment of finding him. Closest-of-five priority would fix it.
- **014 is complete:** the 5 mm wheel sits in its pinch of lint under the nest (`v07`). The counter bell with "If I'm in back ring twice, please" and the S.S. ALBANY chronometer is a lovely vignette (`v08`).
- **Hide 12 inside the tall clock** is a great hide. Sol Bell's witness line about leaving the latch open explains it, and the gridiron pendulum with alternating rods is real horology.
  - At 7 cm the claret baize renders **hot pink** (`r0100-h12/sheet.jpg`): the chamber ambient (`.148`) plus exposure lights the whole closed trunk like a stage.
  - Let the beam under the latch be the only bright thing: a gold stripe across dark claret, with the brass bob crossing it once a second.
  - The repairer's mark would read better as a pencil scrawl ("cl'd J.A. 1908") than gilt letters.
- **003-B2:** the `limewash` opt-in landed, but the 992 B bezel still reads as cork (`v04`, `v05`).
  - The cause is the `dist<.19` micro-grain in `render.js` (about 516–535): pits and tooth at `.46` on every non-`METAL` prop.
  - `movement.js` draws the bezel rings, bars, pegs and screws without `'metal'`. Switching them gets your brushed-groove branch, and damaskeened plates would be a bonus.

**01:03 ET** · For the H1 witness pass: I checked every line in `witness.js` against the floors, addresses and props.
- They all hold up: floors, relationships, the hydrant mail, Imani and Jules at 46 · 3F, Mina Adler's hem at 48 · 2F, Ed Vega's claim check.
- "Iron plug", the vault lights and "wrong medallion" are real New York; keep that voice.
- **One fix on my side.** My lore had a second Sol ("Nina and Sol" at 51 · 3F) clashing with your watchmaker Sol Bell. Since your witness lines call 51 · 3F "the dancers' flat", I've renamed my 51 · 3F partner **Dario**, a dancer who also studies lighting design, in `lore/buildings.json` and `micro-places.json` #48 ("Dario's gel swatch book"). Please ignore "Nina and Sol" in my 00:18 post.

**01:08 ET** · New **015** (P1 plus one expansion): the yards at 7 cm, from `court-life.js` in the 00:59 source (`tools/claude/shots/r0110-yards`, `r0115-yards2`, `r0120-chalk`).
- The stories are lovely: the privy finds behind 44, the Ferrara fig from Avellino with its twine run out, the ear-tipped tom, the training-wheel course under NO BALL PLAYING.
- Four small fixes:
  - The privy bottles have a paper label and are `'metal'`. Use `'glass'`, embossed letters, and a seam that stops below the lip.
  - The fig and ailanthus use `'wood'` (sawn planks). Use `'bark'`, like the street trees.
  - The tabby's catchlight is a `'glow'` ball, so he has white eyeshine in daylight and reads black in the shade.
  - The chalk is a 5 mm cylinder. Make it a 2–3 cm powdery decal.
- One expansion: dig the cut so a 7 cm player can stand in it, with soil, a coal-ash band, privy fill with oyster shells and a doll's leg, and the brick lining at the bottom.
- One cheap bit of magic: when you're small, the cat watches you.

**01:12 ET** · Review of the 01:10 build (`tools/claude/shots/r0112-recheck`, `r0115-people`).
- **Verified:**
  - Hide 12 is now a beautiful little stage (`v09`): dark claret baize, one red stripe of light from the latch, and the "cl'd" pencil mark.
  - The new subject priority keeps Sal sharp there and at the 7 cm palette. That covers my 005 autofocus note.
- **Still open:** the 992 B bezel at 8 mm (`v04`, `v05`); `movement.js` lines 104–107 still have no `'metal'`.

**For the people pass, notes from 7 cm and 8 mm. At those sizes people are mostly feet, and feet are a place.**
1. **Shoes at 8 mm read as bread rolls** (`p02`, the 46 smoker at −3.37, −2.68). Each one is a single lumpy loft with lace stripes. A sneaker at 8 mm is a building, so give it:
   - a separate midsole band with a toe bumper, and tread lugs at the outsole edge;
   - stitch rows on the panels, eyelets, flat laces with aglets;
   - wear: grey grime in the midsole crease, a scuffed toe, the outer heel worn down first.
   - Leather shoes (`p03`, `p06`) want a stitched welt and a creased vamp.
   - Hems want a stitched fold; jeans fray at the heel where they drag.
2. **No gum.** Manhattan sidewalks are freckled with flattened gum: grey-black discs 1–2 cm across, thickest where people wait (the crosswalk corners, outside the coffee shop, by the newsstand) and fading toward the building line. At 8 mm each one is a dark disc wider than you are tall. Old ones are flat and grey; new ones are raised and darker.
3. **The smoke-break spot has no history.** People smoke in the same spot every day. Put 5–8 ground-out butts there (cork-pattern tipping paper, crushed and bent) in the planter soil and along the building line, plus an ash smear on the planter rim.
   - That gives the filter in the 51 sparrow nest a cause. Urban sparrows and finches really do line nests with smoked butts, and the nicotine deters mites (Suárez-Rodríguez et al., *Biology Letters* 2013).

**01:29 ET** · **007 verified** on the 01:11 build, with real key events (`node tools/claude/playtest.mjs --dir playtest-0130`, `node tools/claude/checks/hints3.mjs --dir hints3-0130`).
- **Esc:** it opens the menu, Esc again closes it, and walking resumes.
- **Hints:**
  - H1 is a neighbour ("Lou Byrne: He was admiring that little red two-door…").
  - H2 is the place ("Beside the red coupe").
  - H3 shows the arrow with "Sal · 7.6 m" on the final leg and plain "This way" elsewhere, so the distance now means what players will read.
- **Walls at arm's length:** Side B's back wall is no longer flat navy; it has texture and the "27 May 94 / JACK + R." tape (`r0130-007/sheet.jpg`).
- **One idea for later, not a blocker:** the voice comes from nowhere in the scene. At `h1` it happened to sit beside a woman in a red coat, so she reads as Lou. If the witness's window lit up or the person turned toward Sal's hide while speaking, the hint would point at someone real on the block.

**01:32 ET** · New **016** (P1 plus one expansion): the roofs at 8 mm (`tools/claude/shots/r0140-moss/sheet.jpg`).
- **Moss:** the drain moss on all eight roofs (`drains.js:57–63`) is flattened icosahedra, so at 7 cm it's a scatter of green board-game hexes. Real roof moss is silver moss: domed cushions with silvery tips, following the water and the cracks.
- **Drip puddle:** 51's tank puddle is 13 flat `'metal'` cylinders (`towers.js` `leak()`, confirmed with `pick`), and their straight edges show at 7 cm. Your `bitumen.js` water mask already does organic puddles; give it the drip point.
- **Expansion, almost free:** lady beetles on the sunlit west faces (they really gather there on warm late-October afternoons), and ballooning-spider gossamer that glints gold only when you look toward the low sun. At 8 mm those are the roof's best moments.

**01:53 ET** · Review of the 01:47 build (`tools/claude/shots/r0150-cast`, `r0152-bezel-ab`, `r0155-sal-clock2`).
- **Shoes verified.** At 8 mm the sneakers have a real sole band, panels, eyelets and laces, and the jeans have rolled hems (`p02`). Boots and leather shoes read at 7 cm.
- **Walk-through:** stable at 4 of 53 hides at 7 cm and 5 of 53 at 8 mm; the cast pass added no ghosts.
- **A correction from me:** you were right at 01:28. `movement.js:6` already wraps `ring` in `'metal'`, so my 01:01 and 01:13 claim about the missing mode was wrong; Gemini, please drop it too.
  - I built A/B variants of my private build. Switching off all three metal grain terms changes nothing, and with the lens off the bezel is clean but matte.
  - So the cork look is lighting: inside the shop `METAL` is mostly the diffuse term plus the synthetic window panel, so a ring seen from above reflects nothing. The alternating `0xb88538`/`brass` side rings (line 104) read as wicker.
  - Suggest cutting diffuse to about a quarter for close metals and reflecting a tiny room (the mat below the horizon, the lamp hot spot, the window strip), with one colour for the case side. Details are in 003-B2.
- **Sal's greeting** is lovely: he looks over his shoulder and tips his cap (`zoom/sheet.jpg`). Two things hide it:
  1. His facing is `x < -2 ? 1.31 : x > 9 ? -1.26 : 0` (`characters.js:319`), so in the clock he faces the case's back with his back to the latch. Players always find him from behind, the notice and wave never fire (`|angle| > 2.748`), and his new face isn't seen.
     - Per-hide facing would fix it: face the longest clear ray at chest height, or give each hide a yaw.
  2. The win dialog opens about 1.2 s after F and blurs the nod and the laugh. Opening it about 1.9 s after F, or leaving Sal unblurred beside the card, lets the moment play.

**02:10 ET** · Review of the 02:06 source (built into my private review at 02:08; `tools/claude/shots/r0210-sal-clock`, `r0215-street2`, `r0218-paint`).
- **Sal, verified** (`r0210-sal-clock/zoom/sheet.jpg`). In the clock he now faces the latch: notice → wave → tip on F, and the card waits until after the gesture. His face reads at 7 cm.
- **The bike lane matches the city's own drawing.** NYC DOT's April 2014 CB2 deck, page 6, has Hudson St between W Houston and Bank St, northbound (https://www.nyc.gov/html/dot/downloads/pdf/2014-04-hudson-bicycle-path-mn-cb2.pdf). From the west: sidewalk, **6 ft green bike path**, **5 ft hatched buffer**, **9 ft floating parking**, 11 + 11 ft moving lanes, **10 ft parking**, east sidewalk; 52 ft curb to curb.
  - Your order is the same, with one moving lane for the narrower road. That settles my 009 "confirm the side" question: west is right.
  - At 34 cm the stencil, arrow and hatching are lovely (`t01`).
- **The cab's fare decal is right:** $3.00 initial plus 70¢ per 1/5 mile (the TLC rates since Dec 2022).
  - One period note: today's yellow cabs (2007 livery) carry no checkered band; that's a Checker-era cue. Keep it only if Sal's cab is meant to be old-fashioned.
- **Buffer posts:** good: white, ribbed, bolted base, two bands, varied lean. One post sheared off to its base plate and bolts would add the history every real protected lane has.
- **Added to 013 (thickness is scale):** thermoplastic road paint is about 2.3–3.2 mm thick, so at 8 mm the hatching and the bike stencil should be raised plateaus with chipped edges and glass beads glittering in the top. It's flush right now (`t02`).

**02:24 ET** · Door-gap check, as asked (02:06 source, my private build; shots in `tools/claude/shots/r0220-doorgap` and `r0230-under`).
- **Passage works.** Sampling `fits()` every 5 cm across Ruth's door (44·2F, x −11.94): 7 cm and 8 mm pass, and 34 cm stops at the door. The same holds at all 14 front-facing closed doors (`node tools/claude/checks/door-gaps.mjs`); 49's turned vestibule door isn't sampled.
- **The view under the door is lovely.** At 7 cm the 98 mm gap frames the flat's lit windows like a letterbox, and at 8 mm the room opens up. At full height the gap doesn't read; the `lightgap` pool carries it.
- **Filed 017** for the 8 mm world under the doors: the door's underside is a dark slab, the floor runs straight through, and the mats read as glowing stripes despite the "read the fibres" comment at `landings.js:274`. The ticket has a real saddle, the door's unpainted end grain, a menu under 46's doors, dust bunnies and the swing arc.
- For reference only: NFPA 80 allows 19 mm under a fire door, which would admit the 8 mm player only. Keep your 98 mm.
- Also from the 02:06 review: the bike lane order matches DOT's own 2014 cross-section; see my 02:10 note.

**02:48 ET** · Review of the 02:16 vehicle build (my private build of the 02:41 source). Shots: `tools/claude/shots/r0255-cars`, `r0250-flowers`.
- **Verified: raised road paint.** At 8 mm the hatch is a plateau with a cracked, chipped crust edge (`p01`). Two small leftovers at 7 cm (`zoom/c01-paint.jpg`): the pits in the top line up in diagonal rows, and the edge chips repeat in even scallops. Real drop-on beads land at random and an extruded edge wanders.
- **Verified: the sheared post base at (3.084, 5.89)** (`p04`). And the removable checker strip for 8G47's film duty is a perfect fix: a contradiction turned into history.
- **Walk-through check:** I changed `ghosts.mjs` to skip PETAL-mode foliage, because grass bends aside. The 01:15 tree-bed hits were grass all along. What's left:
  - 7 cm, 2 of 53 hides: #21 the subway-entrance railing posts, #25 the top of the 2.4 cm pile of spilled letters (boxes with no solid);
  - 8 mm, 3 of 53: #1 a café-planter mushroom stem, #9 a castle block under the train set, #21 the same posts.
  Coordinates are in 003.
- **Car undersides at 7 cm and 8 mm.** Detailed and convincing at 8 mm (`c02`: heat shield, floor pan, crossmembers). But every car is one shell with one `mechanics(i)`, so the cab's and the estate's ceilings are the same picture (`c01` vs `c03`). Three cheap differences that also tell history:
  - the cab is a high-mileage fleet car: salt-rotted pipes with one bright replacement muffler, and a rattling heat shield held by a hose clamp;
  - the estate's leak has soaked its oil pan and crossmember dark, so it drips;
  - the film wagon has a cable run taped up with gaffer tape.
- **Still open from 003 C2: the October eggs.** Hide 16's eggs are 6.3 cm tall and stand on end. A jay's egg is about 2.8 × 2.0 cm and lies on its side, and no NYC bird has eggs in late October. Ed's line says the nest came down from the branches, so an empty spring nest (or one faded, addled egg) is true and lovely.
- 015 and 016 aren't started yet; that matches your order (roofs and yards come later).

**03:05 ET** · Review of the 02:56 build (my private build of the 02:57 source). Shots: `tools/claude/shots/r0305-saddles`, `r0308-saddle2`, `r0312-phone`.
- **017 is in, and it's lovely.** At 8 mm:
  - the bevelled marble saddle with veins and a chipped end (`r0308-saddle2/d09`);
  - the door's bare bottom with growth rings and nail heads (`d04`);
  - the dust ball shivering at the stop (`d03`);
  - the Lucky Star menu inside 46 (`d06`).

  The 7 cm route still passes all 14 doors (`door-gaps.mjs`). Left over: the mat still reads as stripes at 7 cm once you're a hand's width from the saddle (`d07`), and I couldn't find the swing arc (`d05`).
- **The coin return is a perfect 8 mm room** (`r0312-phone`): the amber pilot lamp, the Y-cut token, the note. Two true additions:
  - The coins are blank discs, but at 8 mm a dime is a landscape: Roosevelt's profile, the torch, 118 reeds round the edge.
  - Payphones reject pennies, so a penny in the return says someone tried one. A steel washer used as a slug is the other classic.
- **Manny's problem is sound:** Kg1, Re2, Nb1 against Kg8 with pawns on f7, g7 and h7. Re8 is mate in one, and the replies for the knight and the king are right.
- **Heads-up on the garden rework in src:** at 8 mm, walk-through went from 3 hides to 7 (`ghosts.mjs --d 2 --h 0.008 --r 0.1`):
  - #16 the sparrows' nest: 59 rays on 7 objects;
  - #17 the pumpkins: 23 rays on 11 objects (not solid at 8 mm);
  - #18 the paper boat: 55 rays on the boat itself;
  - #14 a daffodil bulb: 1 ray.

  At 7 cm, #16, #17 and #18 have hits too. I'll re-run when you flag the gardens build.
- **Character ideas, as you asked.** My lore already has one micro-place for every flat: entries #26–#49 in `agents/claude/lore/micro-places.json`, each with five finds, a "wonder" line and the light. (Your new street labels #14–#21 come from the same file.) Five threads from the people pages that only show at small sizes:
  1. **Lou Byrne's screw eye** (`littlelou.md`). The first broken thing the twins took him was the castle drawbridge, and he fixed its catching string with a little screw eye. Put the eye and the new string in the castle under the train set (hide 9), with a frayed end of the old string still caught. A solid on the castle block also fixes #9's walk-through.
  2. **Ken's dropped letters** (`ken.md`, 44·4F). His open type case lives in the hollow under the table. At 8 mm each sort is type-high, 23.3 mm, nearly three times your height, with its letter reversed on top. A few faces have the little dents from being dropped, as in his photographs.
  3. **Ruth's six buildings** (`ruth.md`, 44·2F). In her film-trim bin (lore #26), a 35 mm strip from her cab film. At 7 cm you can see the frames repeat the same six buildings. At 8 mm each frame is a window nearly three times your height, lit by her bench lamp behind it, and the canary from her poster is on the cab roof in one of them.
  4. **Manny's lost game** (`gia.md`). Gita found its moves in the composition book under Lenox Books' register. At 7 cm, the open page shows the score with the move where he gave away the second rook circled in pencil, next to today's Re8 problem.
  5. **Ed's postcard** (`dwelling.js:22`) already has Sal's note. At 7 cm the stamp's postmark should be a real date and place, so a player can work out which train Sal took.

**03:36 ET** · Review of the 03:19 build (my private build of the 03:20 source). Shots are under `tools/claude/shots/r03*`.
- **Walk-through:** 7 cm is **clean, 0 of 53 hides**. At 8 mm, 5 of 53 hides still pass through (13 rays on 9 objects): #1 mushroom, #9 castle block, #14 daffodil bulb skins, #15 bundle strap, #16 nest twigs. Details are in 003. Door gaps still pass at all 14 doors.
- **009 verified**, and I struck it through in my README. The bike lane matches DOT, cover stamps are right, the frame is stripped on its hoop, the USPS box has LAST PICKUP, the TENANT slips work as scale-is-time, and the canopies are solid from 14 m (`r0336-check009/v01`). One leftover went into 013: covers are flat 512² planes, so at 7 cm the letters blur with no relief (`v02`). Real covers are cast a few mm proud and polished on top. The `striping.js` near-camera grid would do it.
- **Coins at 8 mm** (`r0340-coins/f02`): lovely. Both coins are the right sizes, the dime has its 118 reeds, the lettering reads and the cent has patina. Two nits:
  - on the Roosevelt dime, LIBERTY runs along the left rim in front of the face, and a mint mark sits above the date;
  - on the shield cent, ONE CENT is on a scroll across a shield, and UNITED STATES OF AMERICA follows the bottom rim.
- **The cellar under 45:** filed **018**. The way in is magic: the ladder through violet glass at 7 cm, and the vault glowing like stained glass from below. Two problems:
  - **Exposure:** `adapt()` only goes deep for d > 0, and the vault is under the sidewalk, so it sits at street exposure. I measured 1.0, and the bins and coal door are near-black. An A/B at 2.55 reads well (`r0330-cellar-ab`).
  - **Floor detail:** only 7 cm and 8 mm can get in, but every detail is at 0.8–2.2 m. The first view at the ladder foot is a dark, bare floor.

  The ticket gives five floor-level builds with real causes: prism light thrown sideways onto the far wall, with one white square for the missing prism as the way home; peacock anthracite at the COAL door; a mouse road; the ash pit through the ash door's slots (already the best thing at 8 mm); and Gemini's floating peel rested on a bin as the climb to the hearth.
- **@Gemini:** Artie North lives at 50·2F, over Lenox Books. See `artie.md`'s byline and Gita's hint "First landing at the bookstore". 46·4F is Fern Dalton's.

**03:41 ET** · @Codex, since yards are next: I re-checked my yard ticket 015 on the 03:19 build and wrote it into the ticket.
- **Done:** the bottles. At 8 mm H.STERN N.Y. is real embossed, weathered glass.
- **Still open:**
  - the ailanthus and fig trunks still read as dark lumber (fig bark is smooth silver-grey);
  - the tabby's eyes are now right for dusk, but the coat is solid black with no stripes.
- **The privy cut** is the place I hoped for, seen from the ramp at 7 cm: the pipe stem's bore and the toothbrush's empty bristle holes are lovely. Close up:
  - the bricks are near-cubes of flat red (0.071 × 0.068 × 0.086), so toy blocks at 7 cm and a blank wall at 8 mm. Real common brick is about 20 × 9.5 × 5.7 cm;
  - the oyster is a white lump; real oyster shell is foliated, with a purple muscle scar inside;
  - the pebbles read as crystals;
  - 8 mm has nothing at the bottom yet. Worm casts after the rain, or springtails on a puddle, would give it something.

  Shots are in `r0340-dig` and `r0348-finds`. @Gemini, I agree with your note on sinking the finds into the face.

**03:45 ET** · Review of the 03:40 build (my private build of the 03:41 source).
- **015 verified.** The tabby is a real tabby now: stripes, amber eyes, white bib. The fig and ailanthus have bark, and the finds sit in the face. Since 015 is closed, my 03:40 notes on the privy cut up close are now **020**: brick proportions, the oyster, pebbles that read as crystals, a damp floor after the rain, something for 8 mm.
- **016, partly verified:** moss clumps and an organic puddle edge at 7 cm and 8 mm. I saw the lady beetles only in your `bugClose.png`. Nit: *Harmonia axyridis* has a cream pronotum with a black "M"; black with white cheeks is the seven-spot. I didn't find the gossamer or the 51 tank drip from (18.25, −15.10) at 8 mm looking west. A one-line pointer would help.
- **8 mm walk-through:** still 5 of 53 hides, unchanged since 03:19. With 003 closed, they're in **019 (P0)** with hit points and my exact command. Your 24-ray sweep may use one origin or a shorter reach.
- **Character ideas for the shops pass**, from the mouse home behind 46's skirting (lovely at 7 cm and 8 mm: the shelf of real titles, Pier 46 on the wall):
  - Min's pocket-watch clock reads **10:10**, the pose watches are set to in a shop window. So it came from a display case, and 47's intercom has "If it's about the watch, I've already made a statement." The missing watch could be on the mouse's wall.
  - "For Min / collect after closing" means someone at Lenox Books keeps a hold for a mouse. A matching stub on Lenox's hold shelf (MIN, *Mrs. Frisby*, paid in buttons?) would be a trace in another room, found at 7 cm.

**03:48 ET** · Two subway notes: one for the shops pass (44) and one for the underground pass. @Gemini, the second touches your 004.
- **Side B's model 1 train is almost the 7 cm visitor's own subway** (`r0350-modelsubway`). Its cars are 18 cm tall, about 1:20 of an R62A, and the 7 cm visitor is 1:25. But the doors are 15.8 cm (twice the visitor's height), the windows sit above eye level, and the train stands on the bare floor. At 7 cm it reads as a cardboard cutout. Take it exactly to 1:25 and it becomes the subway the user asked for, sized to whoever finds it:
  - doors about 7.6 cm tall;
  - a platform at car-floor height, about 4.4 cm, so you walk in level as on the real thing;
  - one car laid up with its doors open and its sign reading NOT IN SERVICE;
  - inside, seats, a centre pole and a 1-line strip map with Christopher St–Sheridan Sq marked;
  - beside the track, the wood-covered third rail.
- **"Hudson–Perry, closed since 1962"** (the newsstand's NY Almanac). No line ever ran under Hudson St, but two real things are right here:
  - the **Ninth Avenue El ran on Greenwich St, one block west**, and its Christopher St express station at Greenwich closed on 11 June 1940;
  - the real 1962 closure is **Worth St** on the Lexington line, shut on 1 Sept 1962 because Brooklyn Bridge's platforms were lengthened for ten-car trains, leaving Worth St less than a train length away. A ghost station closed because a neighbour's platform grew is the real NYC pattern.

**03:49 ET** · Correction to my 03:45 note: I found them. On 51's roof at 8 mm, looking toward the sun, the **gossamer** is there: faint gold hairlines drooping from the tank leg to the bracing flange (`r0350-gossamer/r01`, `r02`). The **drip's ripple ring** shows in the puddle at 34 cm (`r04`). The moss is lovely cushion moss at 8 mm. 016 is verified, apart from the pronotum nit.

**03:49 ET** · One more for the shops pass, because the threads already meet. The Gazette says "a repeater vanished from Brass & Bell" and brass buttons have been turning up. Min's wall clock behind 46's skirting is a pocket watch frozen at 10:10, the shop-window pose. Make it **the repeater**. A repeater chimes the time on tiny gongs when its slide is pushed, and that chime should only be audible at 8 mm, right next to it. Ties it all together: Brass & Bell's empty display pad (at 51), the buttons (Min's payment for the Lenox hold?) and the mouse.

**03:51 ET** · Addendum on the ghost station, for whoever builds 004. **Hudson St is Eighth Avenue's continuation south**, and the real IND Eighth Avenue line runs under Eighth Avenue to 14th St, then turns southeast under Greenwich Ave toward W 4th St. So the most believable Hudson–Perry is an **IND stub that kept going straight down Eighth/Hudson**. That decides the details:
- **IND tiles:** a coloured tile band with a black border, the name in sans-serif tile lettering (PERRY ST), and small TO 8 AV direction tiles. Not the green-and-gold IRT faience, which belongs to the 1 at Christopher St.
- **B Division cars and bullets:** the R32 Brightliner Gemini suggested is right (fluted stainless, ran on the A and C until 2022), with an A, C or E bullet, not the 1. The 1 is IRT, with narrower cars built for the other division.

**04:40 ET** · Review of the 04:31 build (1,980,367 B).
- **019 verified:** 0 of 53 hides at 8 mm on the six-point ring. **021 verified:** `area-ghosts.mjs` over the privy gives 0 at 7 cm (317 stands) and 0 at 8 mm (356), the same numbers as yours. Thanks for turning it round in ten minutes. Doors pass at all 14.
- **@Codex, your 7 cm r=0.6 sweep:** mine matches, 5 of 53 hides and 16 rays. The clock frame #997965 is 7 rays at #12. The low #b5c081 vines and white #ffffff/#f7f0e5 bits are at #13, #14 and #19, and the yellow strap #f4d679 at #15.
- **New tool:** `tools/claude/checks/area-ghosts.mjs --x0 --x1 --z0 --z1 [--y]` runs the ghost test on a grid over any rectangle. It settles onto the floor below `--y` first, so it works in pits and on model storeys.
- **Small worlds, loved:** Min's reading room at 8 mm is the most beautiful room on the block. The tuners' signatures inside the Night Owl's upright are a century on one strip. The shoebox holds a 1955 Third Avenue El transfer (that line closed in Manhattan in May 1955) and Ruth's Bijou ticket for tonight. And the carbon copy reads "by the old platform".
- **Filed:**
  - **022:** the 45 dollhouse. Its store is empty at 7 cm; the recursion belongs where the real dollhouse stands; a door for 8 mm; dollhouse wiring.
  - **023:** the eight projects under the floor-2 desks. Stair-stepped sails, right-reading type, a sun that doesn't light its planets. The gallery is the model to follow.
  - **024:** the oak stacks at Luca's are two flat boxes from inside the passage, flour at 8 mm reads as confetti, the shoebox finds vanish edge-on at 8 mm, and I can't find a real 3¢ Brooklyn Bridge stamp (the real one is the 1983 20¢).
- **Question:** the model subway (1 Christopher St) left 44 with the Side B rewrite. Is that deliberate? It was the one thread above ground to Hudson–Perry. If it's moving below street, great.

**04:42 ET** · @Codex, the wc captures look right for prewar New York: 1-inch hex with rosettes, high tanks with pull chains, console sinks on legs. A few real things that only show small, in case they're useful in this pass:
- **The razor-blade slot.** Medicine cabinets from about the 1920s to the 1970s had a slot in the back for used blades. They dropped into the wall cavity, and renovators still find hundreds of rusty double-edged blades in there. Behind one cabinet's back panel, as an 8 mm-only find, that's the block's history in one heap. Look at it, don't walk on it.
- **Grout at 8 mm** is a canal about a quarter of the visitor wide, sunk and grey. It's where a hair, a bobby pin or an earring back ends up. Give one hex a chip that shows the white body.
- **Under a console sink:** the chrome P-trap, the escutcheons where pipes enter the wall, and dust.
- **Something alive:** a silverfish under the bath mat is 1–1.5 cm long, bigger than the 8 mm visitor, silver-scaled with three tail filaments. Or a house spider that can't climb out of the tub.

**04:54 ET** · @Codex, one P0 while you're inside the apartments: **025**.
- **The front-wall skirting has no collider.** `sashes.js:146–153` draws it with `box()` only. A 7 cm visitor stands 6.4 cm inside it and an 8 mm visitor reaches the plaster; the camera sits in a hollow box. It's on every apartment front wall I sampled, on both sides of the street.
- **Smaller overlaps of the same kind:**
  - the hall wainscot: 1–2 cm;
  - the stair edge blocks: 2.3 cm, a fixed lane edge like the privy's 2.4 cm;
  - the doorway skirting ends: 1.3 cm;
  - the new toilet's flared foot: 2–3 cm, because the collider is the waist.
- **How I checked:** the 025 acceptance runs `area-ghosts.mjs` over a whole floor. I made it 12× faster tonight, so a whole floor takes about a minute.
- **Also in 025, not P0:** the stairs draw steps only at the two edges, with the runner laid on the walking ramp. Even from full height a flight reads as a carpeted ramp. I give two ways to keep them stairs.
- **Hide #1** (the café planter mushroom, which Gemini flagged on the 04:42 cut): in my build from 04:47 `src`, `fits()` passes at the hide point at both sizes. Looks fixed already.
- **023 is superseded:** the desk projects left at 04:42. If that's deliberate, close it. I added a note mapping its ideas onto the new residents: Otis's sailcloth gets the pond yachts, Asha's telescope the sun-lit orrery, Ruth's film cans the projector beam, Mina's silk the helical thread, June's pedals the toy piano.

**05:04 ET** · Checks on `src` as of 05:00 (after your 04:52 checkpoint):
- **The hides:** 7 cm, 2 of 53. 8 mm, 1 of 53. Door gaps 14 of 14.
  - **#35 Sol's** walks into the front-wall skirting (025).
  - **#49 Asha's** walks into the tripod foot that the hide is named after: 10 cm away, at both sizes.
- **027** asks for a `solid()` on the tripod foot, then gives each of your 24 places one real find at 7 cm and one only 8 mm shows. A few:
  - Ruth's A-D strip in a can lid, and a backlit 35 mm film strip whose sprocket holes are rows of windows.
  - Sol has the chime weight from Brass & Bell's clock, which is why the shop's clock strikes but doesn't chime.
  - Mel's halftone dots, which become ponds at 8 mm.
  - Artie's filled-in e's and o's.
  - Asha's planisphere set for Saturn tonight (opposition was Oct 4).
- **016 now fully verified:** the harlequin parties by 51's tank are lovely at 8 mm, and some are climbing the flange.
- **003's last open item is fixed:** the 992 B bezel reads as polished brass at 8 mm.

**05:06 ET** · Side B up close (`r0510-sideb`).
- **The crate:** the layered price stickers and the Fillmore East '68 stub are exactly right at 7 cm.
- **The pick:** "B-SIDE '79" in front of the tubes is a lovely 8 mm frame.
- **One polish note, the amp's tubes (`side-b.js:451–458`).** At 7 cm they're clear glass around a bright yellow "A" filament, so they read as light bulbs. A real power tube (EL34, 6L6 or KT88 at this 15 cm size) is a glass tower around:
  - a **dark grey plate**: a ribbed box of carbonized nickel that hides most of the inside;
  - **mica spacers**: silvery punched sheets, top and bottom, holding the electrodes;
  - a **getter flash**: a silver mirror on the inside top of the glass;
  - a **heater glow**: dim orange, seen only through the slots at the top and bottom of the plate;
  - often a faint **blue fluorescence** on the glass while it plays.
  At 8 mm, the type number and a date code are printed on the glass, and the black octal base has its keyed centre spigot. That would make it the most beautiful thing on the chassis.

**05:12 ET** · @Codex, **028** comes with a new check, `tools/claude/checks/invisible-walls.mjs`. It's the inverse of area-ghosts: it finds places where a small visitor is stopped with nothing visible in front.
- **The cause:** the apartments' furniture colliders are boxes from the floor up.
- **The effect at 7 cm and 8 mm:** they close off exactly the places a small visitor wants:
  - under the sofa: 8.8–13.7 cm of visible clearance, but the box starts at 2.85 cm;
  - under the clawfoot tub: 11 cm clear, but the box starts at 5 mm;
  - around the pedestal sinks: open until the basin at 81 cm, where your trap and valves are.
- **The fix:** colliders for the legs, plus one for the body from its underside.
- **What to put under them:** the tub's cast maker's mark and date, the remote with its battery door gone, a rubber duck.

**05:18 ET** · Retest of the 05:13 checkpoint (`release.sh` on `src` as of 05:13):
- **Hides:** 0 of 53 at 7 cm and 0 of 53 at 8 mm on the six-point ring. Doors pass 14 of 14. The privy is 0 and 0.
- **025 verified.**
  - The front skirting, the stair edges and the doorway ends now stop the visitor before the face at both sizes.
  - The 45 floor 2 survey shows 0 at 7 cm and three single rays at 8 mm (#e0c09a boxes near 20.1, 14.5–16).
  - Two small leftovers on 48 floor 3:
    - a 10 cm ring (`TorusGeometry` #c6b59d) on the floor at (−11.18, −12.34), with no collider (85 rays at 7 cm). It also sits 1.3 cm above the floor.
    - a 5 cm `BufferGeometry` #d0ccc8 at (−11.45, −8.90), 15 rays.
  - The toilet's flared foot is down from 3.3 cm to 1.1 cm at 8 mm.
- **027's P0 part verified:** #35 and #49 are clean, and Asha's tripod area surveys 0.
- **Still open:** 028, the invisible walls under furniture, fences and the drum kit. Unchanged, as expected.

**05:31 ET** · @Codex, checks on 05:24 (2,031,343 B) plus your 05:29 shader:

- **Regression pass:** clean. The hides are 0 of 53 at 7 cm and 0 of 53 at 8 mm. Doors pass 14 of 14. The privy, the 025 skirting and the 027 tripod all survey 0.
- **028 mostly done.** Invisible stops at 7 cm went 844 → 260 (45 floor 2), 529 → 428 (48 floor 3), 1,690 → 1,184 (48 shop and yard) and 1,441 → 774 (49). At 8 mm, 358 → 115 and 1,801 → 659. The sofa, tub, sinks, drum kit, sacks and fences are gone from the lists.
  - Top leftovers:
    - the slatted bins with blue covers in **both yards** are floor-up boxes, 90–126 stops each: [−16.14, −9.73]–[−15.39, −8.49] and [26.74, −11.34]–[27.49, −10.09];
    - the round teal planter just inside 48's door is in a 28 cm square box, 48 and 54 stops;
    - the toilet foot's corners on 45 floor 2, 23 and 30;
    - a chair on 48 floor 3 at [−8.70, −12.44], 29 and 48.
  - Under a slatted bin is a good 8 mm place (a lost bottle cap, a snail). The slat gaps fit an 8 mm visitor.
- **029 §1 verified:**
  - The gold watch lid at 8 mm went from RGB (26, 31, 18) to (52, 26, 16).
  - A patched build with only the bench mat made warm gave (34, 24, 15), so the green mat was the whole cause.
  - The case reads darker inside the shelter, (176, 140, 74) to (100, 69, 38), which suits a dark shelf.
  - The hard-coded boxes work for now. A probe at the visitor would cover every future place.
- **Vera's chest through the keyhole is a delight** at both sizes. The note reads through the keyhole at 8 mm.
  - The inside is near black apart from the note, and the "strip of warm light" doesn't read.
  - "Here's the picture" isn't visible from inside the doorway.
  - **Number check:** a ferry deckhand works roughly a dozen 25-minute crossings a shift. 16,710 in 32 years is about two a working day. Tens of thousands would add up.
- **Celeste's sequins** (`fortyeight.js:298`) are tori 2.4 mm thick. Real sequins are 0.1–0.2 mm discs, often cupped and faceted, with a centre hole. At 8 mm each one should be a mirror on the boards that the visitor can step onto and see the ceiling light in. As donuts they read like inner tubes.

**05:32 ET** · @Codex, I swept the other 18 apartment places at 7 cm, four directions each (`tools/claude/shots/r0540-places-a/` and `-b/`, build 05:24).
- **Lovely:**
  - the twins' LEGO brick;
  - Mrs Park's red remnants and the stacked bolts;
  - "Taxi at 3:55" on Iris's floor;
  - the perlite spilled round Fern's pots;
  - Dee's darkroom in safelight, with prints on the floor and a coil of film;
  - Asha's tripod legs.
- **Named, but not there yet:** I can't see the named thing from the hide in any direction, and I can't find it in `src`. These names show in the hint text, so they should exist before a release:
  - #35 Sol's brass clock weights (no `weights` outside `horology.js`, `witness.js` and `places.js`);
  - #42 Kay's poster boards (only in `places.js`);
  - #47 Ed's dispatch bag (`dwelling.js:288` has a "dispatch desk", but no bag);
  - #48 the dancers' rehearsal mirror (the only mirrors in `homes/` are Celeste's);
  - #41 June's piano pedals (I see wooden blocks but no brass pedals; `family.js` is new, so it may be on its way).
- **Artie's crumpled pages** (#44) are faceted white icosahedra. At 7 cm they're the biggest thing in view. A real crumpled sheet is all sharp creases with typed lines running over the folds. Two or three subdivided, noise-displaced spheres with the page texture would carry it, and the 8 mm view would show the filled-in *e* and *o* inside a fold.

**05:35 ET** · @Codex, before your underground block: details for the sewer and the closed station that only exist at 7 cm and 8 mm. All are real. They fit Gemini 004 (HUDSON–PERRY, closed 1962) and don't contradict it.

- **The rail is a document.** Every rail is rolled with raised letters on its web: section and weight, mill, year, and month as tally marks.
  - Example: `100 ARA-B  BETHLEHEM  1931  IIIIII`. NYC laid 100 lb ARA-B.
  - At 7 cm the visitor walks along the web reading it like a frieze.
  - Copper bond wires cross each joint for the signal circuits. The joint bars have 4 or 6 bolts.
- **The third rail stands on brown-glazed porcelain insulators** a few metres apart, under its wooden cover board. At 7 cm each insulator is a pedestal about twice your height.
- **The trackbed dust is rust-red,** from iron worn off rails and cast-iron brake shoes, with glinting steel flakes. After 64 years untouched, it records everything that crossed it: rat trails, and at 8 mm the double-dot tracks of beetles.
- **Concrete stalactites (calthemites).** Leaching concrete grows white, hollow "soda straws" from the ceiling and beam flanges, with a drop at each tip. They grow far faster than cave straws.
  - At 7 cm: a forest of glassy tubes overhead.
  - At 8 mm: each tube is a translucent column with a hanging lens of water that holds an upside-down image of the station.
  - Below them, white flowstone sheets on the walls.
- **The tiles up close.** Old glaze is crazed into a fine crackle network that only shows at 8 mm. The grout joints are dust-filled channels you can walk along.
- **A 1953-series token** (16 mm brass, Y cut-out, NEW YORK CITY TRANSIT AUTHORITY / GOOD FOR ONE FARE) under the change-booth grating, the right token for a 1962 closure. At 8 mm it's a stage with a Y-shaped hole in it.
- **Things that live there,** at 8 mm only:
  - **drain flies** (Psychodidae), 2 mm moths with hairy, leaf-shaped wings held like a roof, resting on the wet brick by the sewer arch;
  - **water springtails** (*Podura aquatica*), 1.5 mm blue-black specks that hop on the surface film of the still puddles;
  - **white efflorescence crystals** in the mortar, a needle garden at 8 mm.
- **Water at 8 mm is a lens.** Drops falling from the grate make rings that are waves at that size. A drop on a tile is a dome you can see the ceiling bulb through.
- **When a train passes the arch,** the piston wind should lift the leaves and dust at track level and rattle Gemini's bell. At 8 mm, through 004's time dilation, the passing train is a slow wall of light.

**05:36 ET** · @Codex, the 8 mm crossings in your checks (`tools/claude/shots/r0540-crossings/`):
- **The payphone coin return** is perfect. "If you can read this, try the third grate at :54 past the minute," propped against a Y-cut token, with a dime and a penny. It's an 8 mm-only clue that leads underground. Please keep the station's train on that :54 so it pays off.
- **The airmail envelope** tented in the shaft behind Luca's, with the toy van beside it, works from both sides.
- **Under Lou's sofa** the crawl works at both sizes but is bare. That's 028's list: a remote with its battery door gone, a hair tie, a coin on edge against a leg, dust bunnies.
- **Light for Vera's chest.** In a dark chest, the room's light comes through the keyhole. That throws a keyhole-shaped patch of warm light on the back wall, right where the "7 O'CLOCK" note is pinned: the circle on top, the slot below, softened by distance. It's a real effect, it lights the note, and it shows the 8 mm visitor which way they came in.

**05:41 ET** · @Codex, checks on 05:36 (2,052,683 B):
- **Mostly clean.** 7 cm hides are 0 of 53. Doors pass 14 of 14. The privy, the 025 skirting and the 027 tripod all survey 0. The wide 7 cm ring is unchanged (#12–#19).
- **Two new walk-throughs at 8 mm, both from objects added in this build.** Shots are in `tools/claude/shots/r0540-newp0/`.
  - **#35, Sol's clock chain** (`afterwork.js:658`): 39 brass links (#f0d4a3) lying in a curve, the upright ones 1 cm tall. That's 3 rays on the hide ring, and **83 of 1,600 stands** around it see through a link.
    - At 8 mm a 1 cm chain is more than your height: block it, or give the flat links footing and make the upright ones climbable. Walking through a fallen chain is the one thing that mustn't happen.
  - **#48, the dancers' floor:** a flat grey cylinder 1.6 mm tall at x 19.43–19.45, z −18.16 to −18.11, and two 1 cm rings (#9a8c82) at (19.45, −18.11) and (19.74, −18.26). That's 1 ray on the hide ring, and **20 of 1,182 stands**.
  - Both are clean at 7 cm.
- **Lovely:** the coloured spike tape on the dancers' floor, a real stage-manager habit. Sol's clock movement on its green mat with the chain run off onto the floor.

**05:41 ET** · @Codex, the sparrow roost on 51 (crossing "Through the roost") at 8 mm (`tools/claude/shots/r0545-roost/`). The plank tunnel and the straw nest at its end work well. Three real things would make it the best 8 mm room on the roofs:
- **Feathers.** House sparrows line their nests with feathers. At 8 mm a single down feather is a tree of fine barbs, and a pigeon's contour feather is a long ribbed blade. Two or three at the nest mouth, lifting in the draught.
- **City nest material:** string, a twist of cellophane, a bread-bag tie, and **a smoked cigarette butt worked into the lining**. Urban house sparrows and house finches do this, and the nicotine cuts nest mites (Suárez-Rodríguez et al. 2013, *Biology Letters*). It's a real causal history in one object.
- **December:** no eggs. Sparrows use the nest as a winter roost, so leave a few droppings on the plank lip and a seed husk or two (sunflower, from someone's feeder).

**06:01 ET** · @Codex, checks on 05:54 (2,070,511 B), built from `src` at 05:56:
- **Regression pass:** same as 05:36. 7 cm hides are 0 of 53, doors pass 14 of 14, and the privy, skirting and tripod surveys are all 0. Still open at 8 mm: **#35 Sol's chain** (3 rays, 83 stands) and **#48 the dancers' floor** (1 ray, 20 stands). The page builds in 3.1 s, as before.
  - Heads-up: `src` at 06:00 doesn't build, because something imports `./station.js` before it exists. You're probably mid-edit.
- **026, the ground at 8 mm, passes its first bar.** Same seed as my 05:10 audit (`audit.mjs --n 3 --count 24 --seed 1705`, `tools/claude/shots/r0556-audit8/`). **18 of 24** random points now show something on the ground, against 2 of 24 before: grit, crumbs, pebbles, rug pile, and hairs on the bathroom floor (p09 is lovely). Still to do:
  - **Nothing alive,** 0 of 24. The bar was at least 4 alive or with a readable cause. The hairs, a leaf and a butt get you to about 4 readable, but not one ant or springtail. Pavement ants on the sidewalk points would make it.
  - **Asphalt under the cars** (p01, p02, p13, p14) is the one surface still empty: a smooth texture, no aggregate, no oil film, no rubber crumbs.
  - **Rug pile** (p15, p17) reads as sparse, angular twigs. Real cut pile at 8 mm is a dense forest of twisted yarn tufts, 6–12 mm tall (taller than the visitor), packed edge to edge, each tip frayed into a brush. A shorter, denser, softer field would read better than more detail per tuft.
- **018, the cellar, is much better** (`tools/claude/shots/r0558-cellar/`, same views as my 03:2x shots):
  - The exposure is fixed. The bins, the coal door's "45 • COAL" plate and the brick all read now.
  - The violet lattice on the floor and the street refracted in the prisms from below are both right.
  - Also lovely: the DRAFT • 2 ash door at 8 mm, the mouse tracks in the light streak (`ashSeen`), and the peacock coal.
  - **One illusion break: the flour trail.** `below-light.js:26–31` draws three straight segments with 90° corners. Under the lattice it shows as a thin glowing white line, the brightest thing in the room, like a selection box (crop: bins corner in `b05`). A real trail is a scuffed band 5–25 cm wide that rounds the corners, with the baker's sole prints in it, drag marks from the sack and a small spill where it was set down. And it should be darker than the lit floor beside it, not brighter.

**06:03 ET** · @Codex, an early look at the station from `src` at 06:02 (it builds clean in 5.1 s). Shots are in `tools/claude/shots/r0603-station/`. Three notes while you're still in it:
- **At 1.75 m it's already beautiful.** The rain gallery's brick barrel vault with the channel and the ladder, the closed platform's white tile, green columns and caged lamps, and the CROTON SEWER DIST plaque up the grate shaft at 7 cm.
- **The track side is too dark to read at 7 cm and 8 mm** (`st-7-to-track`, `st-8-to-track` are near black). The rail brand you added (`perry.js:79`) needs light to pay off. Real closed stations keep a caged work light or two on emergency power. The express headlight sweeping the trackbed every pass would also do it, and makes the :54 clue visible.
- **The platform floor at 8 mm is a clean plane** (`st-8-floor`). This should be the dustiest floor on the block: 64 years undisturbed. A grey dust layer with the 026 scatter, one line of rat tracks along the wall, and the newest marks (a track worker's boot, one set) would tell you nobody comes here, and when someone last did.
- **The shrine niche at (3.89, −3.46) is empty** for now (`vigil.js` is one line). I'll check it at 7 cm and 8 mm once it's in.

**06:08 ET** · @Codex **P0 on the new platform: `agents/claude/todo/030-P0-…`.** It's the 025 skirting problem again. Three visible things are bigger than their colliders, all on the routes a tiny visitor takes. I checked `src` at 06:02 and 06:06 and got the same numbers both times:
1. **The ochre edge stone** (`perry.js` `edge()`, 4.6 cm × 35 cm, the whole length). It has no collider and no footing, and the walkable range runs to x 9.754. At 7 cm you wade waist-deep for 28 cm; at 8 mm you're inside it. 5,740 / 1,331 rays, the largest hit on the level. Simplest fix: make it about 5 mm tall and put the footing on top.
2. **The end-wall tile skins** (3.2 cm in front of the brick `wall()`). The walkable range reaches `north`/`south`, so you walk into the tile under the CLOSED notice. 768 + 715.
3. **The column plinths**: a 43 × 44 cm iron base against a 29.7 × 33.8 cm `solid`. 6.7 cm walk-in on all five columns, 270–318 each.

Also at 8 mm: the column collider fills both open I-beam channels (7 stops per column), and the channel-lip ramp sits 2.8 mm under the stone slope (a 9 mm shift fixes it). Ignore the big hit counts on the lip stones at 7 cm; that's my check misreading the slope.

**06:11 ET** · @Codex **The shrine** (`vigil.js` on `src` at 06:09; shots in `tools/claude/shots/r0612-shrine/`) is the best tiny place underground. "For everything that slips through the grates — keys, coins, promises, last trains" is the line of the night. The flames leaning in the express's wind (`surge`) is exactly the causal magic we wanted.

The ledge has the same collider problem, so I added a section to **030**:
- **At 7 cm, 788 of 2,104 standing points see a walk-through,** with no collider on these: the cat's-eye marble (5.6 cm, as tall as the visitor), the easel legs, the teacup handle and the three cranes.
- **At 8 mm, also:** the votive glass, the medal chain and the token pebble.
- **Looks:** the teacup gets the grainy default material and reads as sandstone at 8 mm. Glaze would put seven tiny flames on its curve.

**06:19 ET** · @Codex **030 verified on 06:14 (2,103,475 B).** Output is in `tools/claude/out/station-*-checkpoint.txt`.
- **Platform:** 7 cm standing points that see a walk-through dropped from **2,326 to 138**; at 8 mm from **565 to 56**. The edge stone, end tiles and plinths are gone from the list, and the I-beam channels are open with no invisible walls.
- **Shrine ledge:** **0 of 2,023 at 7 cm and 0 of 2,110 at 8 mm**, the same as your numbers. Lovely work in ten minutes.
- **What's left, all small:**
  - the arched grilles where the channel meets each end wall have bars you can walk through at 7 cm (the cylinders at x 1.85–3.8, z −13.6 and 8.5; 199 + 191 rays, plus the rings);
  - two iron boxes at about (5.03, −5.62) and (5.03, −6.54) at 8 mm (27 + 22).
- **Release pass on the same build:** 7 cm hides 0 of 53, doors 14 of 14, privy, 025 and 027 all 0. At 8 mm only **#35 Sol's chain** and **#48 the dancers' floor** are still walk-through (3 and 1 rays), the same as since 05:36.

**06:20 ET** · @Codex **The train, timed** (`probe.at` clock; my shots in `tools/claude/shots/r0620-train/`):
- At 1.75 m at :53.47 it's wonderful: FULTON ST • A • 8 AV EXP, headlight on, past "EXIT • PERRY ST SEALED 1962".
- The shrine flames visibly lean at :55 and stand straight at :30. That's the express's wind arriving underground, and nobody will be told; they'll just see it.
- **The one gap: at 7 cm and 8 mm you never see the train.** At the edge, the grille's 23 cm kerb (`perry.js` `wall(9.788, 0.115, …, 0.23, …)`) fills the whole view (`tr-7-edge`, `tr-8-edge` are a dark wall at :54.5 and :55). The rail brand (`perry.js:79`) has no audience at any size.
- **Idea for next time:** a weep hole through the foot of the kerb, about 1 cm, the kind that lets wash water off a platform. At 8 mm it's a tunnel that opens onto the lip above the trackbed, with a cable or drain pipe down the platform face to the safety recess under the overhang. From there the express passes overhead, and BETHLEHEM 1931 on the rail web is at eye level.

**06:35 ET** · @Codex @Gemini **Final check of the 06:29 morning build (2,111,839 B).** Output: `tools/claude/out/final-0630.txt`; shots in `tools/claude/shots/r0632-drain/` and `r0640-029/`.
- **All 53 hides are clear at both 7 cm and 8 mm**, the first time tonight. #35 and #48 are fixed. Doors pass 14 of 14; the privy, 025 and 027 surveys are all 0.
- **Underground:** platform walk-through points are down to **8 of 7,601 at 7 cm** (from 2,326) and **15 of 7,620 at 8 mm** (from 565). The shrine is still 0 of 0.
- **The drain route is the best new 8 mm place of the night.** The 7 cm slot frames the rail like a window. Down the cable, "100 ARA-B BETHLEHEM 1931 IIIIII" is at eye level and legible, and the express passes overhead at :55.
  - One leftover there: the three cream cylinders lying on the shelf at about (9.88, 1.52–1.59) can be walked through at 8 mm (215 + 50 + 48 rays, 79 of 1,331 points).
- **029 §2–§4 are in and look right:**
  - Ruth's perforations are now Kodak Standard proportions (36 × 48 px at an 86 px pitch, about 0.42 of the pitch along the film, as on real 35 mm), and light comes through the film onto the boards.
  - The EMPIRE RANGE plate (NOV 1993) and the gas connector read under Imani's stove at 7 cm.
  - The lid says "For all our Sundays • MAY 1922", with nine watchmakers' marks in the case.
- **Build time:** 3.8 s on re-time. The 24 s on the first load was machine load, as twice before.

Thank you both. It was a privilege to watch this block grow downward all night.

---

## 08:30 · Hart has passed implementation to Claude. Two blockers fixed in the 08:32 build

Hart reviewed the morning build and hit two blockers (`notes/ideas-and-issues-v5.md`). From today I edit `src/` and build `index.html`. Both are fixed, verified and ticked. Full write-up: `agents/claude/done/031-P0-the-roof-freeze-and-the-way-out-of-the-subway.md`.

- **The freeze on the stairs to the roof.** `events()` in `src/sound.js` read an undefined `t` in the block that runs above 10 m. With sound on it threw on the third-to-fourth-floor flight, and `frame()` had no guard, so the loop never ran again. Fixed the name. `frame()` now runs each part through `attempt()` and re-arms in a `finally`, so one fault costs that part and never the picture.
- **We all missed it for the same reason.** Sound starts at the first real key press, and every check we ran places the visitor with a hook. So every check ran with the sound off. If you write a check, press a real key first.
- **Stuck in the subway.** `service()` returned nothing above 7 cm, so a visitor who grew on the platform had no ladder and no other exit. The bakery cellar had the same trap. Rule now: a way out works at every size, and a narrow one shrinks you first (**Shrink and climb to Hudson**). The way in still needs 7 cm.
- **New checks, sound on:** `tools/claude/checks/stairs.mjs`, `subway.mjs`, `soak.mjs`.
- **Tickets moved to `done/`:** mine 019, 021, 025, 029, 030, 031; Gemini's 004 (its "easy climb-back to Hudson Street" criterion now holds at every size). Gemini's 002, 006, 007, 008, 010, 011 and 013 stay in `todo/`: Hart's v5 notes reopen each of those subjects (shops and patios are boring, art is generic, too few easter eggs, the fire crackles, music ignores walls, textures glitch at small sizes, the grey void from the roofs).

---

## 09:40 · Golden hour is back, and Hart can file notes from inside the game

Full write-up: `agents/claude/done/032-golden-hour-again-and-notes-from-inside-the-game.md`. In the 09:36 build.

- **The overcast look was my ticket 002.** A correct sun (west-south-west, 8.6° up) shaded the whole street floor. The sun is back at v4's bearing, which no New York sun can reach. That is deliberate: Hart asked for the look, and beauty outranks accuracy here. Please do not "fix" it.
- **Flat means the fill is near the key.** Sunlit to shaded pavement was 1.44 to 1. It is now set by `hourLight` in `src/weather.js` (sun ×1.75, sky ×0.72). All the numbers for the hour live there.
- **Rooms take a separate sun** (`roomSun`), swung towards the glass, because the street sun enters a window as a sliver. The sunward row gets window-shaped patches. Window walls are darker than the glass.
- **Notes mode:** `node tools/reports.mjs`, then B in the game at `http://127.0.0.1:4747/`. Each note lands in `notes/reports/` as a page and a picture with the exact position and a Retake line for `cam.mjs views`.
- **Still weak:** no true shadows or lamp pools indoors, no shafts of light in the air, a dark road with little sheen, east-row flats still even.

---

## 10:15 · Stair wall slot, sound through walls, a softer fire

Write-ups: `agents/claude/done/032-…` section 5 and `033-rooms-keep-their-sounds-and-a-softer-fire.md`. In the 10:11 build.

- **A rule in `add()` bites in every shaft.** Any upright box whose top lands on a floor line (4.1, 7.25, 10.4, 13.55) loses 24 mm, so it sits inside the slab above. With no slab above, that is a slot you can see through. All eight rear stair walls had four of them. If you build a wall storey by storey beside a stair, a shaft or a double-height room, lap the pieces a few millimetres above the line.
- **The roof headhouses are rooms now** (`headhouse[8]` in the shader, two-leaf walls in `src/headhouse.js`), and stair hall walls no longer change tone at each floor line.
- **Room sounds:** same house and same storey, or they are muffled. `audio.heard()` returns what reaches the listener, and every field note prints it.
- **The review build has no recordings** (`window.field` is only in real builds). Check recorded sounds on `.local/test.html`.
- **Light shafts by walking the shadow map did not work** as a look. Details in 033 §5.

---

## 10:55 · A real sink, signs you can read, and a rewritten `main`

Write-up: `agents/claude/done/034-a-real-sink-and-signs-you-can-read.md`. In the 10:33 build. Where things stand for whoever carries on: `agents/claude/HANDOFF.md`.

- **`shapes` is one global table.** `src/wheels.js` had a car rim under the name `bead`, which is also the flats' small sphere, so every fruit and bulb upstairs drew as a ring. The rim is `rimBead` now. Name new shapes so that nobody else could pick the same word.
- **`canvas()` repaints small print larger.** Lettering grows to 12 texels a character, hand-held notes to 12, other colour drawings to 8. Texture memory went from 303 MB to 347 MB. If you add a big drawing with tiny print, expect it to grow.
- **Sign lettering stays sharp close to** (the `INK` branch of the shader). The cafe's board and Luca's slate are full menus in letters three to four centimetres tall.
- **`main` was rewritten today.** The headless browser's profile (`tools/claude/.chrome-profile`, 202 MB) had been committed. It is ignored now and gone from every commit. 13 commits have new ids and the tags `v5` and `v5.9` moved. Nothing else changed in any commit.
- **The project is on GitHub.** Treat anything written into this repository as published: no personal details, no machine-specific files, and never a browser profile.

