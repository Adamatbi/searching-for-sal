# Inventory: ground level and outdoors

Scope: the eight shops (interior and shopfront), sidewalks and road, the Perry and Charles ends, the eight back yards and the eight roofs. Flats, stair halls and everything below ground are covered elsewhere; they are mentioned here only where a way in or down starts at ground level.

Written from the source, not from play. `file:line` refers to `src/` at commit `5920f42`. Nothing was run.

## 0. How to read the coordinates

- **World frame**: metres, +Y up. Hudson Street runs along Z. Roadway x 1.66 … 9.64 (surface y = -0.12), west sidewalk x -4 … 1.66, east sidewalk x 9.64 … 15.35 (y = 0). North (Perry) is -Z, south (Charles) is +Z. `geography.js:147-165`.
- **Lots**: 10 m wide, centres at z = 12, 2, -8, -18. West side (x < -4): 44, 46, 48, 50. East side (x > 15.35): 45, 47, 49, 51. `block.js:421-428`.
- **Shop frame** (used by `interiors.js` and every per-shop module): origin at the middle of the shopfront on the building line, +X to the right as you face the shop from the street, +Z out toward the street, so the room is x -4.94 … 4.94, z 0 … -7.94, ceiling 3.82-3.94. Back wall at z = -7.94 (`geography.js:82`).
  - West shops: world x = -4 + z_shop, world z = centre - x_shop.
  - East shops: world x = 15.35 - z_shop, world z = centre + x_shop.
- **Yard frame** and **roof frame**: stated in sections 12 and 13.
- Sizes: the visitor is 1.75 m, 34 cm, 7 cm or 8 mm (`main.js:67`). Handholds and ledges only work at 7 cm or smaller (`perches.js:155`).

### What "responds" means in this document

Everything interactive in the whole game goes through four mechanisms. Anything not listed under one of them is static geometry, however usable it looks.

1. `touch()` / `touchKey()` (`touch.js:7-18`): F or click on a target. The complete list of call sites in `src/`: bike bell (`curios.js:199`), piano keys and strings (`ivories.js:150`, `ivories.js:217`), intercom buzzers (`landings.js:620`), taxi meter (`livery.js:330`), payphone keypad (`payphone.js:202`), the pieces and squares of Manny's chess puzzle on the pavement (`pier-match.js:149-235`), shop bell at Brass & Bell (`timepieces.js:54`). Twelve call sites; nothing else in the world reacts to F.
2. Climbing (`climb.js`, `perches.js`): `handhold()` pull-ups onto named surfaces at 7 cm or 8 mm; three roof tank ladders at full size; the service mast; cellar and grate ladders.
3. Ways down (`subgrade.js`, `conduit.js`, `survey.js`): the missing vault light by the bakery, three street grates, eight pneumatic-post inlets (one on each shop floor), the post hatch to the station.
4. Animation with no input (`animateParts`): things that move by themselves (clock hands, Ferris wheel, turntable labels, VU needles, the owl sign's blink).

## 1. Things every shop has

**Built by**: `block.js:297-378` `retail()`; `interiors.js:437-454` `shell()`/`interior()`; `landings.js:103-191` `shopBack()`; `plaster.js:109-144` `shopPlaster()`; `block.js:181-296` `fitLights()`; `shopfronts.js:875-887` `shopfront()`; `landings.js:576-649` `callPanel()`; `underways.js:67-160` `chute()`. Hudson Market (46) is the exception: its frontage is in `block.js:307-365` and its room in `shops.js:189-513`.

- **Shopfront** (`shopfronts.js`): two glazed bays (`bay()` 278-381) either side of a 1.75 m door opening (`entrance()` 383-446), two piers (`pier()` 194-260), a fascia with the shop name (`fascia()` 611-874) and a mosaic threshold naming a previous tenant (`threshold()` 34-152).
  - Door centre x (shop frame): 44: 0, 45: -0.3, 46: -2.58 (opening -3.6 … -1.55), 47: 0.3, 48: 0.22, 49: 0.08, 50: 0, 51: -0.25 (`interiors.js:52-62`).
  - A glazed door leaf is modelled, propped open against a jamb, at 44, 48, 49, 50, 51 (`shopfronts.js:399-419`). 45, 46 and 47 have an empty opening and no leaf at all. No shop door moves, and no shop can be found shut.
  - Threshold names: 44 O'SHEA DRY GOODS, 45 RUGGIERO • PANE • 1921, 46 H M 1958 over a peeled patch reading H. LUTZ · GROCER, 47 F. FERRARA · BARBER 1899, 48 A. SCHULTE TOBACCO, 49 THE NIGHT OWL • 1933, 50 DRUGS ✦ SODA, 51 J. AUERBACH • WATCHES • DIAMONDS (`shopfronts.js:36-45`, `89-113`). This is the best implied history on the street and nothing inside any shop refers back to it.
- **Intercom** (responds): a three-button panel on every frontage at y 1.42. x = -3.48 (44), 3.48 (45), -3.61 (46), -4.71 (47), 4.71 (48), 3.48 (49), -3.48 (50), 4.71 (51). Each button buzzes and shows one line of overheard speech from that floor, 24 lines in all (`landings.js:534-575`, `620`).
- **Street door to the flats**: 44, 45, 49 and 50 have a separate lobby strip beyond |x| = 3.48 with its own door, one leaf swung in and fixed open (`landings.js:74-101`). At 46, 47, 48, 51 the way up is an open doorway 1.12 m wide in the shop's back wall at x = 0.73 (46), -0.82 (47), -3.18 (48), -1.17 (51), under a brass sign reading "46 • APARTMENTS" etc. (`landings.js:143-153`). No door leaf in that opening.
- **Light switch** (does nothing): a toggle plate on the back wall of every shop at y 1.405, z -7.867; x = -0.70 (44), 3.25 (45), 1.51 (46), -0.04 (47), -2.40 (48), 3.30 (49), -3.29 (50), -0.39 (51) (`landings.js:156`, `194-203`). Modelled down to the two slotted screws. No `touch`. It is the single most obvious "press me" object in each shop.
- **Ceiling lights** (cannot be switched): track spots at 44 and 51, a six-arm brass chandelier plus two opal globes at 45, enamel shades at 47, opal globes at 48 and 50, small amber shades at 49 (`block.js:181-296`). 46 has three fluorescent battens, one tube dead (`shops.js:198-221`).
- **Pneumatic-post inlet** (responds at 8 mm only): on every shop floor near the back wall, at shop-frame z -7.24 … -7.47, a 7 cm brass funnel under a bent red enamel vent tab with a 2.4 cm note beside it. x = 3.84 (44), 2.66 (45), 1.48 (46), -3.64 (47), 2.13 (48), 3.08 (49), -0.39 (50), 2.29 (51) (`conduit.js:4`, `underways.js:67-160`). Walking into it at 8 mm takes you down the ramp. At any larger size it is a brown fleck on the floor with no hint that it is a place.
- **Walls and ceiling** (`plaster.js`): a wainscot band and two rails on each side wall, a pressed-tin, boarded, beamed or coffered ceiling by shop. The side walls above the wainscot are a single flat colour unless a shop module hangs something on them.

## 2. 44 Hudson · Side B Records (west, centre z = 12)

**Built by**: `interiors.js:486-514` `records()`; `side-b.js:585-675` `sideB()` with `racks()` 113-244, `bin()` 41-112, `hiFi()` 245-340, `dollarCrate()` 341-426, `amplifier()` 427-494, `tickets()` 495-533, `rainCheck()` 534-584; sleeve art `sleeves.js:100-268`; cartons and till `printshop.js:64-140`; `shop-life.js:45-129` `records()`; `interiors.js:1396-1408` (palm, lounge chair); frontage `shopfronts.js:197-217`, `619-649`. Shop frame; world x = -4 + z, world z = 12 - x.

**Layout** (shop frame, room is x -3.48 … 4.94 because the lobby strip takes the left 1.4 m):
- Door x -0.875 … 0.875, leaf propped open on the right jamb. Window bays x -3.48 … -0.875 and 0.875 … 4.5.
- Left wall (x -3.3): three record shelves at y 1.36, 1.93, 2.50 running z -0.35 … -7.5, over a row of floor bins at x -2.99 … -2.32, z -1.2 … -6.55 ("NEW ARRIVALS", "LPs / SOUL / BLUES").
- Centre island at x -1.03, z -2.75 … -5.2: two bins back to back ("7″ SINGLES" facing west, "STAFF PICKS / $5" facing east).
- Right wall (x 4.75): the same three shelves over a 1.17 m high cassette cabinet, z -0.35 … -7.5.
- Listening desk 2.39 × 1.11 m, top 0.99, centre (2.66, -2.38). Lounge chair at (2.74, -4.05). Dollar crate on the floor at (1.32, -4.19).
- Back zone: cash desk 1.85 × 0.62, top 0.96, centre (-1.50, -6.48); repair stool with amp at (1.03, -6.17); hi-fi cabinet at (2.82, -6.70); floor speakers at (1.91, -6.72) and (3.71, -6.72).
- Free floor: the aisle x -0.4 … 1.4 from the door to z -5.5; the strip x 1.4 … 4.4 between desk and chair; 1.1 m of bare floor between the cash desk and the back wall.

**Contents**
- Fascia: blue canvas valance "SIDE B RECORDS", a hanging blade sign shaped like an LP with a red label and a "B" (`shopfronts.js:619-649`, `590-606`). Left pier is cast iron with a foundry plate "J.B. & W.W. CORNELL IRON WORKS N.Y." at y 0.33 (`shopfronts.js:197-217`).
- About 100 distinct LP jackets drawn procedurally: 44 artist names × 33 titles × 11 layouts, each with a price sticker (`sleeves.js:4-99`, `100-267`). June Lee Trio "Night Owl" is jacket 0 at $33. Face-out copies on the wall shelves, a front jacket in every bin slot, 22 covers on the back wall (`side-b.js:238-243`).
- Bin dividers with 22 genre tags (`side-b.js:73-98`); "USED • VG+" stickers (`side-b.js:169-183`); six handwritten staff-pick cards including "Sal played this song at his wedding" and "June Lee Trio. Track 3 — Night Owl" (`side-b.js:219-229`).
- Hanging sign "JUST IN $5" / "45s • B SIDES" at (-1.04, 2.36, -2.65) (`side-b.js:233-237`, `648`).
- Two turntables on the listening desk at (2.35, 1.09, -2.33) and (3.16, 1.09, -2.33); a marker on each label turns at 33 rpm (`interiors.js:489-507`). Brass desk lamp (1.79, 0.99, -2.28). Card "PLEASE / ONE SIDE AT A TIME" (`side-b.js:653-664`). A coiled headphone lead (`side-b.js:665-669`).
- Lounge chair with a folded Village Gazette ("MISSING CABBY SPOTTED AGAIN") and a pair of headphones on the back (`interiors.js:1399-1407`, `1366-1393`).
- Hi-fi stack: four components, 32 knobs, a tuner scale, two VU meters whose needles twitch, "Hudson STEREO 830" (`side-b.js:245-340`).
- Valve amplifier under repair on a stool: four glowing valves, two transformers with copper windings, resistors with colour bands, a label "LEFT CHANNEL / TEST 2", a tortoiseshell plectrum printed "B-SIDE ’79" (`side-b.js:427-494`).
- Cash desk: front faced with 12 jackets, "WE BUY RECORDS • ASK FOR JUNE", a till reading 15.25, a pile of 16 loose records, three pen pots, "TRADE / CASH. No returns on cutouts" on two brass posts (`side-b.js:587-640`).
- Two shipping cartons, one sealed "HANDLE WITH CARE / MERCER DISTRIBUTION", one open with 26 records (`side-b.js:641-647`).
- Notice wall at (2.89, 2.25, -7.75): 21 overlapping gig posters, "JUNE LEE / TRIO. Night Owl • SAT 31", "WANTED. Bass player for nights. 212 555 0124" with four of five tear-off tabs left (`side-b.js:495-533`).
- Umbrella stand by the door at (0.95, -0.45) holding a navy striped umbrella with a brass tag "C. L. • 48 HUDSON 4F" (Celeste's; `side-b.js:534-584`).
- A DJ's milk crate of 25 records labelled "Night shift. S A L • C 90" at (-1.81, -1.35), and a cassette with the same label and a loop of spilled tape on the floor at (-1.43, -1.57) (`shop-life.js:45-98`).
- A jack lead from the hi-fi coiled across the floor to a three-pedal effects board with red LEDs at (3.64, -5.54) (`shop-life.js:99-128`).
- Back wall: the ghost of a removed sign, cleaner paint, two anchors and a pencilled "27 May 94. JACK + R." at (0, 1.63, -7.88) (`landings.js:157-189`). Painted band "S I D E B • S T E R E O" at y 3.0 (`interiors.js:513`).
- Potted palm at (4.07, -0.74) (`interiors.js:1397`).

**Tried, does nothing**
- Both turntables: platter marker spins forever; the tonearm, the cue lever and the red start button (2.49, 1.13, -2.15) are fixed boxes (`interiors.js:489-507`). No record can be put on and nothing is heard from them.
- Headphones on the chair (2.74, 1.15, -4.05) (`interiors.js:1405-1406`).
- Hi-fi stack knobs, tuner and the big volume knob (2.82, 0.12 … 0.85, -6.32) (`side-b.js:272-339`). Speakers (`interiors.js:463-485`, `509-512`).
- Valve amp (1.03, 0.36 … 0.55, -6.17) and effects pedals (3.64, 0.05, -5.54): look switched on, cannot be touched.
- Till (-1.10, 0.99, -6.49): keys, drawer, display (`printshop.js:108-140`).
- Every record: bins hold about 230 front jackets and 900 spine slabs; none can be flipped, pulled or read on the back (`side-b.js:47-69`). The cassette cabinet is 89 plain slats (`side-b.js:186-191`).
- Sal's cassette on the floor (-1.43, 0.01, -1.57): cannot be picked up or played.
- Bass-player notice tabs (3.55, 1.65, -7.66): cannot be torn off; the number cannot be dialled from the payphone (see section 10).
- Light switch (-0.70, 1.405, -7.87). Desk lamp (1.79, 0.99, -2.28).
- Umbrella (0.95, 0.2 … 1.0, -0.45). Cartons (-0.25, -6.40) and (-2.66, -6.55). Shop door leaf.

**Responds**
- Intercom on the frontage (x -3.48). Lines for 44: seats at a concert, Theo's keys, a scale with a missed F (`landings.js:535-539`).
- Pull-up "turntable desk" at 7 cm, top 0.99 (`side-b.js:650-652`); pull-up "repair stool", top 0.362 (`side-b.js:430`).
- Post inlet at (3.84, -7.24), 8 mm.
- Hides: by the listening station (2.4, -5.12), beside the bins (-2, -3.45), inside the dollar crate (1.32, -4.17) (`interiors.js:81-93`).

**Small-scale places**
- Dollar crate: a broken slat gives a 7 cm way in between two leaning lots of sleeves; inside are four peeled price stickers, a Fillmore East stub "APR 5 1968 • $3.50", a brass disc cut with a Y (reads as a subway token) and a yellow 45 adaptor (`side-b.js:341-425`).
- Top of the repair stool: the amplifier chassis at valve height with the plectrum (`side-b.js:450-492`).
- The spilled cassette tape and the pedal board are floor-level scenes for 7 cm (`shop-life.js:72-128`).

**Dull or empty**
- Both shop windows are empty. Nothing is placed between z 0 and -0.35 except the palm and the umbrella stand. A record shop with no window display.
- No one is behind the counter and nothing says where June is. The clerk's side of the cash desk is a solid block: no shelf, stool, bag, mug, order book or hold pile (`side-b.js:588`). The 1.1 m behind it is bare floor.
- The "listening station" is the shop's main promise and it is inert. Same for the hi-fi wall.
- Under every bin is a solid plinth (`side-b.js:43-44`); under the listening desk is clear floor with nothing on it; behind the speakers and the hi-fi cabinet nothing. The mouse-scale visitor finds one crate and two table tops in 65 m².
- No back room, stock room or office: the back wall is the building's back wall.
- The lore is good but thin and all on paper: Sal's mixtape, the wedding song, Celeste's umbrella, JACK + R. None of it leads anywhere you can follow.

## 3. 45 Hudson · Tiny Town Toys (east, centre z = 12)

**Built by**: `interiors.js:727-819` `toys()` (train table, Ferris wheel); `toyroom.js:547-555` `tinyTown()` with `stock()` 308-383, `letters()` 385-417, `balloon()` 418-467, `train()` 468-504, `electrics()` 505-546, box art `play()` 30-172; the floor model `number45.js:388-401` `miniature()` with `stairs()` 30-169, `parlor()` 170-207, `wheel()` 212-254, `innerShop()` 255-313, `upstairs()` 331-387; `shop-life.js:227-307` `toys()`; `interiors.js:1417-1436` (wall sign, glider); frontage `shopfronts.js:218-221`, `261-277`, `650-685`. Shop frame; world x = 15.35 - z, world z = 12 + x.

**Layout** (room is x -4.94 … 3.48; the lobby strip is on the right):
- Door x -1.175 … 0.575, no leaf. Bays x -4.5 … -1.175 and 0.575 … 3.48, with a band of coloured saw-tooth prism glass above (`shopfronts.js:261-277`).
- Train table 3.13 × 2.39 m, top 0.864, centre (-2.47, -2.15), i.e. x -4.04 … -0.90, z -0.96 … -3.35.
- Shelf unit A on the left wall, x -4.6, z -4.3 … -7.6. Shelf unit B on the lobby partition, x 3.17, z -0.4 … -3.6. Shelf unit C on the back wall, z -7.57, x -4.66 … -0.47. Each 2.69 m high with six levels.
- Counter 1.19 × 0.72, top 0.82, centre (0.98, -3.65), turned 15°.
- Floor model of 45 Hudson 1.5 × 0.65 × 0.87 m at (-1.475, -5.863), front facing the street.
- Ferris wheel 2.44 m across on a 2.8 × 0.75 footprint at (1.91, -5.89), turned 19°.
- Free floor: the aisle x -0.8 … 0.4; a 2 × 2 m patch at x 1 … 3, z -1 … -3 holding the wagon, dominoes and top; the back right corner x 2.5 … 3.4, z -6.6 … -7.9 behind the wheel.

**Contents**
- Fascia "TINY TOWN Toys" in two hands on a cream board with copper roundels (`shopfronts.js:650-685`).
- Tabletop railway: oval of 64 sleepers and two rails, 14 trees, 4 lit houses (`interiors.js:733-759`); a five-car train, 29 cm cars, engine with headlamp and lit coach windows, lapping every 11.8 s (`toyroom.js:468-504`). Under the table: red and blue feeder wires to the rails and a control panel "OUTER / RETURN / LIGHTS" with three brass toggles and pilot lamps at (-1.80, 0.63, -0.95) (`toyroom.js:505-546`).
- Ferris wheel: two rims, 12 spokes with bulbs, 12 gondolas that stay level, hub lettered "NY", one turn in 30 s (`interiors.js:761-817`).
- Shelves: roughly 150-200 game and puzzle boxes showing 100 distinct faces drawn from 40 titles (Cross Town, Zoo Train, SAVE THE PIE, MIXTAPE, After Five …) with price stickers (`toyroom.js:30-172`, `349-379`); 15 toy sailboats with cloth sails (`toyroom.js:216-244`); 3 jars of 88 marbles each (`245-275`); 19 nesting dolls in descending sets (`173-215`); a row of 9 marionettes that sway on their strings (`276-307`, `334-337`).
- Counter: six alphabet blocks spelling HUDSON across the front, "FREE GIFT WRAP", till, three nesting dolls, four ribbon spools (`toyroom.js:385-417`).
- Two hot-air balloon mobiles hung at y 2.7 (`toyroom.js:418-467`, `551-552`). A balsa glider with a 2.7 m span hung at (-2.83, 2.51, -3.45) (`interiors.js:1427-1435`).
- Red pull wagon "Comet Nº 9 • EXPRESS" at (1.96, -2.47) carrying a mohair bear with a mended ear and bow tie and a ring-stacker (`shop-life.js:228-272`). A curved run of 33 dominoes starting at (2.06, -1.55), the first nine fallen and the tenth tipping (`273-289`). By the numbers the arc continues to x 3.82, which puts pieces 12-21 inside shelf unit B and pieces 22-32 beyond the lobby partition at x 3.48; check this in play. A tin top spinning at (1.61, -1.20) (`290-306`).
- Chandelier: brass ring, six arms, alternating red and green cups (`block.js:258-270`).
- Back wall sign "T I N Y T O W N • T O Y S" at y 3.1 (`interiors.js:1418-1425`).

**Tried, does nothing**
- Train controls: the three toggles (-1.94/-1.80/-1.66, 0.63, -0.95) and their lamps (`toyroom.js:539-544`). The train cannot be stopped, reversed or derailed. The house lights cannot be switched.
- Ferris wheel: no crank, switch or brake.
- Spinning top: never slows. Dominoes: frozen mid-fall; walking through the standing ones does nothing (no solids).
- Marionettes: strings and crossbars at y 2.56, z -7.24.
- Game boxes, marble jars, nesting dolls: sealed. Sailboats and bear: fixed.
- Till on the counter (1.31, 0.82, -3.61) (`toyroom.js:389`). Alphabet blocks.
- Wagon handle (2.84, 0.02, -1.97).
- Light switch at (3.25, 1.405, -7.87).
- In the model: every lamp is wired to a visible copper bus (`number45.js:314-330`) and nothing switches; the bunk ladder is seven loose rungs with no climb; the little Ferris wheel turns by itself.

**Responds**
- Intercom at x 3.48: varnish, "he's still counting", the kids' good scissors (`landings.js:540-544`).
- The floor model is walkable terrain at 7 cm: in under the striped awning, up three flights of 16 treads (a cloth tape measure lies up the first flight as a ramp) to storeys 2, 3 and 4 (`number45.js:31-47`, `62-74`).
- The copy-inside-the-copy has a 2.3 cm doorway that an 8 mm visitor walks through (`number45.js:256-268`).
- Post inlet at (2.66, -7.24), 8 mm, behind the Ferris wheel.
- Hides: among the toys (-2.79, -5.02), by the Ferris wheel (2.09, -4.67), through the awning of the model (-1.66, -5.87) (`interiors.js:128-141`).

**Small-scale places**
- Model ground floor (`number45.js:170-207`): a 1:20 copy of the shop counter complete with till and HUDSON blocks, a working 8 cm Ferris wheel, a shelf of three game boxes, a red and a blue chair, a bench with a toy boat ("the 1:20 version of the one Frances takes to the pond") and a slip "MONDAY / F.B.".
- Model storey 2: a washing line with three cloths, a bench with a book ("Byrne's block and tackle"). Storey 3: bunk beds labelled "LOU / ROBIN", ladder, chest of drawers. Storey 4: sewing machine, goose-print cloth, half-made striped curtains for the model itself pinned to a pattern, a slip "45 / ⅝ in" (`number45.js:331-387`).
- Second copy (16 cm wide, four storeys, lit windows, own awning and sign) at model-frame (-0.254, -0.154): inside at 8 mm are six 5 mm HUDSON blocks, a 2.4 cm wheel, one lamp, and a back window showing a four-poster silhouette "like the one in the top apartment" (`number45.js:255-313`).
- Under the train table: the wiring loom, readable at 34 cm and below.

**Dull or empty**
- This is the shop where "I tried it and nothing happened" is worst, because every object is a toy. Train, wheel, top, dominoes, puppets, blocks, marbles: all either loop forever or are frozen. Not one can be started, stopped, wound, pushed or picked up.
- No shopkeeper, and no sign of one beyond the counter. Lou and Robin's panel and Frances's boat name people who are not here.
- The copy-within-a-copy stops after two levels with a painted pinprick. The third level is described in a comment, not built.
- The model's upper storeys are three or four props each on an open tray; storey 2 is nearly bare.
- The two window bays have no display made for the street: the train table sits a metre back and the right bay shows the end of a shelf. Nothing at child height in the glass.
- Left wall z 0 … -4.3 and the partition wall z -3.6 … -7.9 are blank above the wainscot. The back right corner behind the wheel is empty floor that only the post inlet uses.
- The shelves are 2.7 m of boxes with the same four captions; no open box, no demo toy, no half-wrapped present at the "FREE GIFT WRAP" counter, no repair bench for the things "Lou" maintains.

## 4. 46 Hudson · Hudson Market (west, centre z = 2)

**Built by**: frontage and awning `block.js:120-174`, `307-365`, `376`; room `shops.js:189-513` `market()` with `shelf()` 159-188, `crate()`/`fruit()` 28-103, deli case 282-484, baseboard and `burrow()` 486-601, `cozy()` 695-792; `groceries.js:188-272` (shelf stock), `400-466` `delicatessen()`, `472-597` `restock()`, `599-678` `biscuit()`, `683-858` `readingRoom()`; mouse's books `reading.js:4-41`, `159-194`; sidewalk display `shops.js:104-148` `produce()`; flowers `flowers.js`; back wall `landings.js:132-142`; neon blade `shopfronts.js:686-692`, `563-569`.
**Frame**: this shop alone is written in **world** coordinates. Room is x -4 (front) … -12 (back), z -2.94 (north wall) … 6.94 (south wall). Shop-frame equivalent: x_shop = 2 - z, z_shop = x + 4.

**Layout** (world x, z)
- Front: door opening z 3.55 … 5.6 (south end of the frontage), no leaf. Fixed window north of it with mullions at z 2.15, 0.59, -0.96 (`block.js:354`). Four enamel pendants just inside the glass at y 2.51.
- North wall, facing in: shelf "TEA & COFFEE" at x -5.74 and "OIL & VINEGAR" at x -8.57 (each 2.65 m wide, 2.44 high). South wall: "CEREALS" at x -5.74 and "TINNED GOODS" at x -8.57. Inside the front wall north of the window: "CORDIALS" at (-4.56, -1.08). Back wall: "PRESERVES" at (-11.6, -1.21) and "PANTRY" at (-11.3, 4.46), the latter raised 24 cm on a baseboard.
- Deli case 3.24 m long, centre (-8.84, 3.4), running z 1.78 … 5.02; glass front at x -8.40 facing the street, clerk's side at x -9.27. Clerk's aisle x -9.3 … -11.0.
- Small till cabinet at the south end of the case (-8.77, 5.23). Green cabinet with the cat by the front window (-4.55, 2.99).
- Way to the stairs: doorway z 0.71 … 1.83 in the back wall under a salvaged fanlight.
- Free floor: the 2.5 m wide centre aisle from the door to the back doorway; the north-west corner around the potato sacks (-10.3, -2.0).

**Contents**
- Striped green awning "H U D S O N   M A R K E T" with 21 festoon bulbs (`block.js:120-174`); a 2.9 m vertical blade sign with M-A-R-K-E-T in neon, the R on a flickering relay (`shopfronts.js:563-569`, `689`). Gilt window card "HUDSON • 46. Provisions since 1958. Daily 7 am – 10 pm"; on its inside face "For neighborhood delivery ask for Benny" (`block.js:320-353`). "MISSING. HAVE YOU SEEN SAL?" flyer on the south pier (`block.js:356`, `109-118`).
- Sidewalk display (`shops.js:104-148`): three stacks of three crates at x -3.02, z 6.34/7.33/8.32 topped with Macouns, pears and sugar pumpkins, a fourth pumpkin crate; nine zinc buckets of cut flowers along x -3.22, z 2.5 … -2.2 on stepped boxes; an A-frame chalkboard at (-2.25, 2.43): "FALL PRODUCE. Macouns $2 / lb. Sugar pumpkins. Cider hot or cold. Mums 2 for $9. From Red Hook."
- Seven shelf units, 40 shelf rows, stocked from 70 drawn labels in seven product families (pasta, preserves, tea and coffee, cereals, oils, tins, sodas) under seven invented brands (MOLINO, SHADY LANE, RAVEN, DAYLIGHT, FIORINO, Bella Casa, PIER 5), each lot with a price ticket (`groceries.js:34-98`, `116-272`).
- Deli case (`shops.js:282-484`): six pairs of cheese wheels and 18 cured meats with brass price holders (EDAM … HAM), a green enamel scale with a 46-tick dial, nine condiment jars, "DELICATESSEN" board; on the clerk's side "ORDERS • Ring twice for Benny. 46 HUDSON / WE DELIVER" and four order tickets clipped to a rail: "A. North / 50. Pastrami on rye. No pickle this time", "Unit truck / south end. 12 egg sandwiches. 3 extra coffees", "Ellison / 44. 2 turkey on rolls. Mustard on the side", "Sal / cab stand. Half a pound of Swiss. Save the crumbs" (`shops.js:427-450`).
- Over the case (`groceries.js:400-466`): a brass rail with nine salami "FELINO CASA", four smoked provolone in string, five garlic braids, two herb bunches, a "NOW SERVING 42" display; on the counter a red take-a-number dispenser showing 43, a roll of deli paper on a cutter, a cone of red-and-white twine with a length looped off.
- Chalkboard hung at the back (-11.49, 3.05, -1.2): "Soup today. LENTIL & THYME. CUP 4 / BOWL 6. HEROES ON SEEDS. ASK FOR A PICKLE" (`groceries.js:553-579`).
- Mid-restock scene at (-7.33, -0.97): a red hand truck with two orchard crates, three loose apples with "4045" stickers, a delivery note on the floor "DELIVERY 0046. BARD FARM, Red Hook, NY. 2 Macoun, 3 Seckel, 5 Fresh cider. Paid • Benny" (`shops.js:231-280`).
- Two burlap sacks "POTATOES 5 LB 3.99" on a pallet (-10.33, -1.99); two clip strips of snack packets at (-5.02, -2.12) and (-9.48, -2.12) (`groceries.js:475-551`).
- Three produce crates inside the door at x -5.11, z 2.34/1.37/0.39 (`shops.js:512`).
- Biscuit: a ginger tabby asleep on a stack of boards on the green cabinet, (-4.55, 0.94, 2.99); flanks rise and fall, each ear flicks now and then (`groceries.js:599-678`).
- Ceiling: three rows of three twin fluorescent battens; the one at (-9.85, 3.3, 5.98), over the south end of the deli, is dead (`shops.js:198-221`). Two pendants over the deli.

**Tried, does nothing**
- "Ring twice for Benny": there is no bell on or near the case. Nothing to ring.
- Take-a-number dispenser (-8.57, 1.70, 4.70) and the NOW SERVING sign (-8.52, 2.68, 3.14) (`groceries.js:415-436`).
- Scale (-8.84, 1.5 … 2.0, 2.18): pan and needle fixed (`shops.js:452-477`).
- Tills: on the cabinet at (-8.77, 0.92, 5.23) (`groceries.js:513-522`).
- Six drawers and two sliding glass panels on the clerk's side of the case, x -9.28 (`shops.js:290-294`, `421-426`); three drawers of the till cabinet. All painted fronts.
- Every jar, tin, bottle and box on the shelves; the fruit; the flower buckets; the hanging sausages.
- Hand truck (-7.3, 0 … 1.4, -1.5). Delivery note on the floor (cannot be picked up; readable as it lies).
- Biscuit the cat: no reaction to approach or F.
- Dead fluorescent fitting; light switch on the back wall (-11.87, 1.405, 0.49).
- Chalkboard, A-frame, flyer: read only.

**Responds**
- Intercom on the door post (shop-frame x -3.61) with a "NO MENUS" sticker: a portrait sitter, a sleeping night nurse, a sketchbook with a walnut in it (`landings.js:545-549`, `635-647`).
- Post inlet at world (-11.24, 0.52), 8 mm.
- Mouse hole: an arched notch 29 cm wide in the baseboard at (-11.05, 4.46), facing the clerk's aisle; a 7 cm visitor walks in (`shops.js:491-499`; route waypoints `main.js:77-78`).
- Hides: behind the deli counter (-9.77, 3.39), rear shelves (-9.69, -0.85), by the pears (-5.75, 1.39), between back shelves and counter (-9.86, 4.04), in the skirting (-11.6, 4.43) (`main.js:81-111`).

**Small-scale places**
- The mouse's reading room inside the baseboard, a cavity 3.2 m long, 0.8 deep and 0.23 high under the PANTRY shelf (`shops.js:486-601`, `695-792`; `groceries.js:683-858`): a string of 12 fairy bulbs; 14 real novels shelved spine-out (The Power Broker, Just Kids, Invisible Cities, Here Is New York, The Borrowers, Stuart Little, From the Mixed-Up Files … ; two with ribbon markers); a framed hold slip "LENOX BOOKS • ON HOLD. Mrs. Frisby and the Rats of NIMH. For Min / collect after closing"; a matchbox bed with a woven blanket and pillow; four cotton-reel stools; a bobbin table with a thimble cup and an acorn cup, steaming; a pocket-watch face for a wall clock; two candle lamps; six buttons as rugs; a 1983 Brooklyn Bridge centennial stamp hung as a picture; a subway token and a 1979 cent on a fare slip; exposed lath with a plasterer's pencil line "Wm. Doyle • Oct 1871 / Whoever reads this, good luck"; a nest of shredded till receipts on a sheet of "THE MORNING PAPER / NOV 12 1918. ARMISTICE".
- The delivery note and fruit stickers on the floor are sized for 34 cm and 7 cm.

**Dull or empty**
- The mouse room is the best small place on the block, and it is the only one in this shop. Under the deli case is a solid plinth; under every shelf unit is solid; the potato pallet, the crates and the cabinet have nothing beneath or behind them.
- Benny is named six times (window, case, note, tickets) and is not in the shop; the clerk's aisle has no stool, apron, slicer, knife block, sandwich in progress, radio or phone for the call-in orders the sign advertises. There is no slicer anywhere in a delicatessen.
- No refrigeration: no milk, eggs, drinks cooler or ice-cream chest, though a comment mentions an "end refrigeration bank" (`groceries.js:552`). The back north corner is two sacks of potatoes.
- Shelves are dense but uniform: seven units built by one loop, nothing knocked over, no gap with a "back Tuesday" card, no ladder or step stool for the top row at 2.2 m.
- The front window has a sign and a cat and otherwise no display.
- The four order tickets are the best writing in the shop and cannot be followed up: no bag waiting for "A. North", no parcel for 44.

## 5. 47 Hudson · Luca's Pizza (east, centre z = 2)

**Built by**: `interiors.js:822-895` `pizza()` (oven, booth, tables, menu wall); `interiors.js:517-557` `dining()`/`banquette()`; `luca.js`: `pie()` 160-216, `condiment()` 261-279, `woodbox()` 326-426 with `flour()` 281-325, `makeLine()` 427-534, `wallMemories()` 536-639, `pizzaBoard()` 643-829; `shop-life.js:309-427` (log rack, peel, tomato crate); `interiors.js:1437-1440`; frontage `shopfronts.js:222-233`, `292-297`, `346-358`, `693-745`. Shop frame; world x = 15.35 - z, world z = 2 + x.

**Layout** (full-width room, x -4.94 … 4.94)
- Door x -0.575 … 1.175, no leaf. Left bay is a plain window lettered in gold "LUCA'S • EST. 1967". Right bay x 1.175 … 4.5 is a slice window: the sash is modelled lifted from y 0.74 to 1.93 with a chrome order ledge 0.57 deep (`shopfronts.js:292-297`). Red tile stall riser, cream tile piers.
- Marble counter 4.47 × 1.14 m, top 1.20, running z -0.52 … -4.99 at x -3.30 … -2.17. Customers stand on the +x side; the working aisle is x -4.9 … -3.3 against the left wall.
- Wood-fired oven against the left wall, dome 2.5 m wide, centre (-4.27, -5.91), mouth facing +x at x -3.4, hearth at y 1.25, wood store beneath, flue to the ceiling.
- Booth: a red banquette the length of the right wall, x 3.76 … 4.69, z -0.47 … -7.35; three round tables with gingham cloths at x 3.15, z -1.64/-3.73/-5.73, one slat chair each at x 2.46.
- Back wall: log rack and peel at x -3.6 … -2.0; doorway to the stairs x -1.38 … -0.26; plate sideboard 1.97 m wide at (2.27, -7.39).
- Free floor: the whole middle, x -2.1 … 2.1 from the door to the back wall, apart from a tomato crate at (-1.82, -3.76) and a palm at (-3.88, -0.75).

**Contents**
- Fascia: cream ribbed board "Luca's PIZZA" in red with a brown drop shadow, striped coral awning and scalloped valance, small neon "PIZZA" box sign in the slice window (`shopfronts.js:693-745`). NYC health grade "A" card in the glass (`luca.js:625-638`).
- Chalk menu 3.3 × 2.0 m on the left wall at y 2.23: 36 priced lines in nine lists (pies, squares, toppings, slices, heroes, from the oven, greens, sweet, to drink), "CASH ONLY", "pies to go, allow fifteen minutes", a boxed note "Softball Thursday at Pier 40. Anybody in a Hudson jersey eats for half. No slices after ten on Friday. We close when the dough is gone.", a doodled slice, "Telephone CHelsea 2-0147. Ask for Mara." (`luca.js:643-829`). Shelf of 17 bottles below it (`interiors.js:887-892`).
- Counter (`luca.js:427-534`): green diamond tiles on the customer face; a whole Margherita and a pepperoni pie with four slices gone under a glass guard with price cards; eight stacked pizza boxes, the top one printed "LUCA'S ★★★ WEST VILLAGE. HOT • FRESH • 1967"; a floured patch with a stretched dough round; a steel bowl of tomato purée with a ladle; a proofing tray of seven dough balls ticketed "47 / MON 72 h". Each pie is eight separately modelled slices with basil or pepperoni (`luca.js:43-216`).
- Oven (`interiors.js:843-885`): brick dome, arch of 15 alternating voussoirs, six logs in the mouth, an animated fire (shader), four copper bands on the flue. Wood store: two stacks of 14 split oak logs with end grain and bark (`luca.js:326-390`).
- Tables: three glass shakers each (oregano, chili, cheese); a candle in a straw-covered bottle on two tables, a napkin dispenser on the third; a pie with three slices eaten on table 1, a single slice and crumbs on table 2 (`luca.js:217-279`, `interiors.js:838-842`).
- Right wall: a framed pennant "HUDSON • 1986. WEST SIDE SOFTBALL" over a shelf with two brass cups; an old enamel sign "PIZZA A TAGLIO. HOT • 25¢" (`luca.js:567-624`).
- Back wall: a 1.4 m framed opening-day photograph with a picture lamp and a plate "LUCA & MARA • 1967"; six pinned snapshots signed "Zio Carlo, '69", "To you, Ma", "Grazie! — Gio", "One year today", "Aldo '76", "Don't forget us!" (`luca.js:537-565`); a NAPOLI travel poster (`interiors.js:893`).
- Sideboard: three doors with brass knobs, stacks of 6, 9 and 12 plates, two green water bottles (`luca.js:595-610`).
- Log rack with 22 logs and a 1.55 m peel hung by a leather strap on a brass hook at (-2.07, 0 … 1.55, -7.43); a crate "POMODORI. NAPOLI • EXTRA" with 32 tomatoes, two rolled onto the floor, three garlic heads (`shop-life.js:309-427`).
- Folded Gazette on the banquette at (3.80, 0.49, -2.60).

**Tried, does nothing**
- The oven: fire cannot be fed, the peel cannot be lifted, nothing can go in or come out.
- The slice window: open sash, order ledge, neon. Nobody serves and nothing can be ordered from the sidewalk.
- No till exists. The board says CASH ONLY and mentions "whoever was minding the till"; there is no cash drawer, no order spike, no bell.
- Pies and slices on the counter and tables; pizza boxes; dough balls; ladle.
- Shakers, napkin dispenser, candles (lit, cannot be blown out).
- Sideboard doors (1.64/2.27/2.90, 0.49, -7.10). Bottles on the menu shelf.
- "CHelsea 2-0147": see the payphone in section 10 for which numbers it accepts.
- Light switch (-0.04, 1.405, -7.87). Picture lamp over the photograph.

**Responds**
- Intercom at x -4.71: "If it's about the watch, I've already made a statement", someone signalling, a ferry horn (`landings.js:550-554`).
- Pull-up "Luca's marble" at 7 cm onto the counter top (`luca.js:429`).
- Post inlet at (-3.64, -7.24), 8 mm, beside the oven at the back wall. This is the one the README sends people to.
- Hides: near the oven (-2.13, -5.54), by the pizza boxes (-2.05, -2.21), in the flour between the log stacks (-4.11, -5.95) (`interiors.js:142-154`).

**Small-scale places**
- The slot between the two log stacks under the oven, 0.5 m wide and 0.7 high, floored with a 0.8 × 1.06 m drift of spilled flour that carries 17 mouse footprints and a clean wedge where a ticket lay; a carbon copy "LUCA'S / OCT 29. 2 LRG PLAIN. NIGHT SHIFT. by the old platform. PAID 36.00"; a Rheingold bottle cap; bark chips; 12 vent slots in the back plate (`luca.js:281-325`, `392-425`).
- The counter top at 7 cm: pies as terrain-sized objects, the flour patch, the dough tray.

**Dull or empty**
- Luca and Mara are on the wall and on the menu; the working aisle is empty and has no stool, apron hook, order pad, radio, phone (a number is advertised), dough mixer, sink, fridge or soda fountain (fountain soda is on the menu).
- The middle of the room is 4 × 7 m of bare checker floor. Three identical tables hug one wall; there is no second row, no high chair, no coat stand, no jukebox or cigarette machine, nothing on the floor but a crate.
- Under the counter: a solid tiled block on both sides, no shelves on the working side. Under the banquette: solid. Under the sideboard: solid.
- The slip in the flour ("night shift, by the old platform") is the only thread connecting this shop to the tube and the station below, and it is 8 cm long on the floor of a firewood slot.
- The left wall forward of the menu (z 0 … -0.7) and the right wall above the booth between the pennant and the enamel sign are blank.


## 6. 48 Hudson · Village Coffee Co. (west, centre z = -8)

**Built by**: `interiors.js:573-608` `coffee()`, `222-284` `coffeeMenu()`, `517-534` `dining()`, `535-557` `banquette()`, `1109-1216` travel posters, `1409-1411` palm; `espresso.js:30-62` bentwood chair, `65-192` `seam()` (banquette base and the cavity under it), `193-257` table settings, `261-332` `board()` (notice board), `352-429` `machine()` (espresso machine, grinder), `431-497` `pastry()`; `shop-life.js:132-225` spilled coffee sack; `shopfronts.js:746-795` fascia and canopies, `234-240` iron columns; outside, `shops.js:602-687` and `793-868` (tables, planter), `pavement-cafe.js` (table settings), `sidewalk.js:92-115` (the writer's table).

**Layout** (shop frame; world x = -4 + z, world z = -8 - x)
- Door at x 0.22, leaf propped open on the right jamb (`shopfronts.js:399-419`). Window bays x -4.5 … -0.66 and 1.1 … 4.5, stall riser 0.46 m, three lights each, nothing displayed in either.
- Bar along the left: a solid block x -2.94 … -2.01, z -5.82 … -0.95, top at y 1.10 (slab 1.05 × 5.02 m), 36 oak battens and two brass rails on the customer face (`interiors.js:577-580`). The gap between the bar's far end and the back wall (z -5.9 … -7.8) is the only way behind it.
- Behind the bar: an aisle x -4.53 … -2.94, 1.6 m wide. Three shelves on the left wall at y 1.18, 1.54, 1.90, z -5.92 … -1.50, carrying 16 cups and 32 bottles in a fixed 1-in-3 pattern; the menu board (3.3 × 1.0 m) above them at y 2.62 (`interiors.js:590-607`).
- Right wall: green tufted banquette, seat x 3.69 … 4.68, z -0.47 … -7.35, back to y 1.34, 23 buttoned back pads; three round marble tables (r 0.47, top y 0.778) at x 3.16, z -1.58, -3.90, -6.18, one bentwood chair each at x 2.47.
- Back wall: stair doorway x -3.74 … -2.62 with a salvaged five-light fanlight over it (`landings.js:132-142`); cork notice board 3.54 × 1.98 m centred x -1.11, y 1.98; three framed photographs at x 2.43 … 3.89.
- Free floor: everything between x -1.9 and 2.4 for the full depth (4.3 × 7.9 m), bare boards, no rug.

**Contents**
- Fascia: dark green band, italic gilt "Village Coffee Co." 6.4 m long, 28 dentils; two red barrel canopies (left 3.84 m wide centred x -2.50, right 3.38 m centred x 2.70) projecting 1.07 m, each with nine glowing pendant bulbs under the front edge at y 2.41 … 2.67 (`shopfronts.js:746-795`).
- Espresso machine at (-2.46, 1.10, -2.58), 1.08 m wide (`espresso.js:357-394`): green body, copper top, two group heads with wood-handled portafilters, a cup under each, two pressure gauges reading a fixed 9 bar, three buttons per group (one red), two steam wands, a milk pitcher that steams, nine cups on the top rail, badge "V I L L A G E". Its working face points at the customers, not at the aisle.
- Grinder at (-2.41, 1.10, -3.50): glass hopper with 230 beans, 28-tooth dose wheel, knock box beside it at (-2.27, 1.17, -3.84) (`espresso.js:396-428`).
- Glass cake dome on a brass stand at (-2.47, 1.10, -1.50): three cardamom buns, two croissants, card "CARDAMOM 5.00 / CROISSANT 4.00" (`espresso.js:432-478`). Three coffee canisters with gilt lids at (-2.41, 1.30, -4.22 … -4.93) (`interiors.js:584-589`).
- Menu board (`interiors.js:222-284`): "VILLAGE COFFEE CO. roasted round the corner on Perry Street since 1981", four lists of eight (espresso, filter, not coffee, from the case), and "Night Owl ticket stub? Drip is on us after the late set."
- Two burlap sacks on the customer side of the bar: "YIRGACHEFFE / ETHIOPIA / washed 22 kg" at (-1.57, 0, -2.90) (`espresso.js:479-496`) and "OAXACA / FINCA SOL / 22 kg" at (-1.65, 0, -2.24) with 130 beans heaped on top and 105 spilled across the floor up to 0.7 m away (`shop-life.js:194-224`). The comment promises "a much smaller cleanup crew"; no crew is modelled.
- Table 1 (z -1.58): steaming cup, the evening paper, a yellow pencil. Table 2 (z -3.90): one hot and one cold cup, a pastry on a plate, a knife. Table 3 (z -6.18): a 39 cm chessboard set to the same mate-in-one as Manny's pavement puzzle (white Kg1, Re2, black Kg8 and three pawns), a spare white knight ("Manny lent the café a spare"), a cold cup and a score slip "PIER 46 / Oct 24 / 1-0 / Gita v. Manny / He'd saved the wrong rook." (`espresso.js:193-257`).
- Notice board, 15 pinned notices under two green picture lights (`espresso.js:261-327`): cello and piano lessons at 48 Hudson 3F; Bijou "Night Fare" Saturday; "SEEKING A ROOM? Ask Manny at the pier"; "LOST / SILVER oval cufflink, two initials, Reward at no. 51"; Oaxaca cupping Nov. 3; Village Open chess Saturdays 3 pm "Bring a clock" (the receipt outside says Saturday chess is at 10); "FOR SALE Upright piano, you move it, Ask at the Owl"; "Guess the move, black to play, Lenox Books"; June Lee Trio tonight at 9; alterations at 48, 4th floor; "Returning gloves? Leave with Lou, 45 Hudson"; Village Gazette press tours Friday 4 pm; "What grows in your tree pit? Meet Ruth 10AM"; "WANTED used slide projector, Ask at Side B"; "HAVE YOU SEEN a red scarf? I left it outside." Three notices have ten tear-off tabs reading "212 • 0147"; two tabs are gone from the cufflink notice.
- Framed photo captioned "WASHINGTON SQUARE • 1972" at (2.43, 2.12, -7.74) and two uncaptioned frames at x 3.82 and 3.89 (`espresso.js:328-331`). Travel posters BROOKLYN, CATSKILLS, HUDSON over the banquette at y 2.29, z -1.69, -3.81, -5.93.
- Palm in a teal pot at (-3.71, -0.98).

**Pavement tables and planter** (world frame; built with the café, listed again in section 10)
- Three round tables (r 0.45, top y 0.786) on the west sidewalk at x -1.94, z -4.67, -8.97, -11.47 (`shops.js:602-641`).
  - z -4.67: two chairs; a hot cup; a note on brown paper, "Don't bring the cello Thursday if he's sitting at the bar. — R", pinned under the saucer; a curled till receipt "VILLAGE COFFEE CO. 48 HUDSON ST. … 29 OCT 16:18 #104 / CORTADO 4.25 / CARDAMOM BUN 5.00 / CASH 10.00 / CHANGE .75 / Thank you, Sal! / Saturday chess at 10"; two torn sugar packets, 79 grains of sugar, 51 crumbs, three coffee rings and "A + L '21" scratched in the top (`pavement-cafe.js:113-143`, `158-180`, `319-403`).
  - z -8.97: the writer's table. A seated figure ("Writer") at (-1.94, -9.65) types on a laptop whose screen shows "The Fare / Chapter 3" being written, selected and deleted on a 21.6 s loop, and sips tea; a canvas tote with an umbrella handle sticking out stands by the table leg; the second chair at (-1.84, -8.26) has a dark red plaid scarf over its back, which is the scarf from the notice indoors (`sidewalk.js:13-115`, `pavement-cafe.js:424-485`, `characters.js:614-655`).
  - z -11.47: a half-drunk cold cup in teal china, a cutting from the Village Gazette "Chess by the Pier … October 18, 2026", a glass sugar jar, an ashtray holding a maple leaf; one of its two chairs is green and pushed askew (`pavement-cafe.js:181-206`, `404-420`).
- Planter box "Village Coffee Co." on legs against the front at world x -3.34 … -2.75, z -7.28 … -5.72, soil at y 0.83 with four bunches of flowers (`shops.js:642-661`).

**Tried, does nothing**
- Espresso machine: portafilters, buttons, steam wands, gauges (`espresso.js:363-383`). Grinder dose wheel and hopper lid. Knock box. Cake dome (brass knob on top). Canisters.
- Chess set on table 3: same position as the working puzzle outside, but no `touch` on any piece (`espresso.js:200-207`).
- Tear-off phone tabs on the notice board; picture lights over it.
- Light switch at (-2.40, 1.405, -7.87): it sits behind the cork board (the board's back face is at z -7.75 and its left edge at x -2.88), so at this shop the switch cannot even be seen. By the same arithmetic the board overlaps the right jamb of the stair doorway (x -2.62) and the fanlight by about 0.25 m; check in play.
- Door leaf (fixed open). Bentwood chairs (fixed). Cups, sacks, newspaper, pencil.
- No till, no tip jar, no order bell, no sink, no fridge, no milk, no bin: nothing was modelled, so there is nothing to try behind the bar.
- Outside: laptop keys, the writer (runs a fixed loop and does not react to the visitor at all), the receipt, the tote, the scarf, the sugar jar.

**Responds**
- Intercom at x 4.71 on the frontage (section 1).
- At 7 cm or smaller: pull-ups onto each indoor table ("Marble café table", `espresso.js:236`) and the bar top ("Espresso bar", `espresso.js:355`); the chessboard is a `ledge` (`espresso.js:199`). Pull-up onto each of the three pavement tables (`pavement-cafe.js:349`).
- Post inlet at (2.13, -7.24), 8 mm only.
- Hides: behind the espresso bar (-3.47, -5.64); by the front window seat (2.92, -1.10); through the torn panel behind the last café seat (4.29, -6.15) (`interiors.js:94-114`).

**Small-scale places**
- Under the last 1.9 m of the banquette (x 3.87 … 4.57, z -7.27 … -5.48, 0.30 m high), entered through a torn opening in the facing at z -6.93 … -6.50, 0.17 m high (`espresso.js:65-192`): eleven seat slats overhead, five hanging coil springs, a torn strip of cotton backing, a dime balanced on the torn lip, a loyalty card "VILLAGE COFFEE / ONE MORE" dated 29 OCT 2026 with nine of ten stamps (the ninth in red), a 1944 wheat cent, a 1964 dime, a "HUDSON SAVINGS • 1983" ballpoint, a red rubber ring, 67 crumbs. The 8 mm hide is in here.
- Under the planter outside (world x -3.3 … -2.75, z -7.0 … -6.0, 0.26 m headroom between the iron legs): a pebble floor with a path kept clear to the footpath, 135 moss tufts (every sixth one on the edges carries a glowing bead), 11 orange-capped mushrooms 9 cm tall among the pebbles, 11 red or orange spotted toadstools 6-16 cm tall along the back board, hanging roots, one brass button (`shops.js:662-686`, `793-868`).
- The bar top at 7 cm: the machine's drip tray, the bean hopper and the cake stand are all reachable after the pull-up; none has anything hidden on or behind it.

**Dull or empty**
- The aisle behind the bar is 1.6 × 4.9 m of bare floor. The bar is one solid block: no shelf under it, no fridge, no sink, no till, no bins, nothing a barista would use. A hide is placed there and there is nothing to look at while searching it.
- No one works here. The only person connected to the café is the writer outside.
- The middle of the room is 34 m² of empty boards. Two sacks and a palm are the only floor objects.
- The banquette is 6.9 m of identical cushions with nothing left on it: no coat, bag, book or sleeping cat. The cavity under its last third is the only part with content.
- Shelf stock is 48 items in three repeating rows of the generic cup and bottle used elsewhere.
- The story material is good and all of it is paper: the receipt made out to Sal, the loyalty card stamped the same day, the cello note, the cufflink, the scarf, the wrong rook. None of it can be picked up, none leads to a second object, and the two that point elsewhere (reward at no. 51, "ask at the Owl") have nothing waiting at the other end (see sections 7 and 9).
- The windows display nothing.
