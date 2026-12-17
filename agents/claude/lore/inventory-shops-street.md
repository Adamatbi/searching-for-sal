# Inventory: ground level and outdoors

Scope: the eight shops (interior and shopfront), sidewalks and road, the Perry and Charles ends, the eight back yards and the eight roofs. Flats, stair halls and everything below ground are covered elsewhere; they are mentioned here only where a way in or down starts at ground level. Sections 1 to 9 are the shops, 10 the street, 11 the two ends, 12 the yards, 13 the roofs; section 14 is a digest of all of it (what answers, what is tried and inert, where each written pointer ends, what is emptiest).

Written from the source, not from play. `file:line` refers to `src/` at commit `04e3f9b`. Nothing was run.

While this was being written another session was editing the working tree: an untracked `src/works.js` (`mover`, `swing`, `slide`, `lightSwitch`, `wire`) with uncommitted changes to `src/landings.js`, `src/illumination.js`, `src/touch.js` and `src/main.js`. As last seen, that work replaces the inert switch plate of section 1 with a working rocker (wired to the stair hall's lamp, not to the shop's ceiling lights), makes every lamp that lights a room, from the shop floor to the top flats, its own switch within arm's reach (the reach shrinks with the visitor), and makes the flat doors swing. `slide` (drawers) has no caller yet, and nothing in a yard, on a roof or in the street is wired. None of that is described here. Every "does nothing" below is true of `04e3f9b`; check the working tree before attaching behaviour to a switch, a lamp or a door.

## 0. How to read the coordinates

- **World frame**: metres, +Y up. Hudson Street runs along Z. Roadway x 1.66 … 9.64 (surface y = -0.12), west sidewalk x -4 … 1.66, east sidewalk x 9.64 … 15.35 (y = 0). North (Perry) is -Z, south (Charles) is +Z. `geography.js:147-165`.
- **Lots**: 10 m wide, centres at z = 12, 2, -8, -18. West side (x < -4): 44, 46, 48, 50. East side (x > 15.35): 45, 47, 49, 51. `block.js:425-431`.
- **Shop frame** (used by `interiors.js` and every per-shop module): origin at the middle of the shopfront on the building line, +X to the right as you face the shop from the street, +Z out toward the street, so the room is x -4.94 … 4.94, z 0 … -7.94, ceiling 3.82-3.94. Back wall at z = -7.94 (`geography.js:82`).
  - West shops: world x = -4 + z_shop, world z = centre - x_shop.
  - East shops: world x = 15.35 - z_shop, world z = centre + x_shop.
- **Yard frame** and **roof frame**: stated in sections 12 and 13.
- Sizes: the visitor is 1.75 m, 34 cm, 7 cm or 8 mm (`main.js:67`). Handholds and ledges only work at 7 cm or smaller (`perches.js:155`).
- Walking: no size steps up or down more than 0.16 m in one move (`main.js:305`), so a 12 cm kerb is climbed by everyone and a 0.24 m shelf by nobody without a handhold.
- Hides: Sal is found at one of three sizes, 1.75 m, 34 cm or 7 cm, never 8 mm (`main.js:69-73`, `183`). Each shop's list of hides gives its three spots in that order.
- Reading at a distance: Z, a double click on nothing, or the second mouse button narrows the view to ×3, and the wheel takes it to ×5 and ×9 (`main.js:357-391`, `914`, `936-962`). Lettering described below as out of reach (cornice panels, tank plates, high shelves) can be read this way; nothing else changes while zoomed.

### What "responds" means in this document

Everything interactive in the whole game goes through four mechanisms. Anything not listed under one of them is static geometry, however usable it looks.

1. `touch()` / `touchKey()` (`touch.js:7-18`): F or click on a target. The complete list of call sites in `src/`: bike bell (`curios.js:199`), piano keys and strings (`ivories.js:150`, `ivories.js:217`), intercom buzzers (`landings.js:620`), taxi meter (`livery.js:330`), payphone keypad (`payphone.js:202`), the pieces and squares of Manny's chess puzzle on the pavement (`pier-match.js:149-235`), shop bell at Brass & Bell (`timepieces.js:54`). Twelve call sites; nothing else in the world reacts to F.
2. Climbing (`climb.js`, `perches.js`): `handhold()` pull-ups onto named surfaces at 7 cm or 8 mm; the three roof tank ladders (44, 47, 51), at any size, to a lookout and back; the service mast; cellar and grate ladders.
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
- Hides: at full size behind the deli counter (-9.77, 3.39) and at the rear shelves (-9.69, -0.85); at 34 cm by the pears (-5.75, 1.39) and between back shelves and counter (-9.86, 4.04); at 7 cm in the skirting (-11.6, 4.43) (`main.js:81-111`).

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
- Sound: a looped recording of a fire at the oven mouth, with a louder pop every 9 to 14 s (`sound.js:147`, `170-172`).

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
- Framed photograph of two men at a chess table by the Washington Square arch, captioned "WASHINGTON SQUARE • 1972", at (2.43, 2.12, -7.74); two uncaptioned frames at x 3.82 and 3.89 (the Brooklyn Bridge walkway; a snowy street under the El) (`espresso.js:328-331`; all framed photographs in the shops are tiles of `art/neighbours.webp`, a 4 × 4 contact sheet). Travel posters BROOKLYN, CATSKILLS, HUDSON over the banquette at y 2.29, z -1.69, -3.81, -5.93.
- Palm in a teal pot at (-3.71, -0.98).
- Sound: three recordings play in the empty room: footsteps on a loop from mid-floor at (0.79, -3.84), milk being steamed at the bar by the machine every 26 to 57 s, and a cup set down at about (-0.9, -3.3) every 10 to 27 s (`sound.js:145`, `164-169`). Nobody is there to make any of them.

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
- Under the last 1.9 m of the banquette (x 3.87 … 4.57, z -7.27 … -5.48, 0.30 m high), entered through a torn opening in the facing at z -6.93 … -6.50, 0.17 m high (`espresso.js:65-192`): eleven seat slats overhead, five hanging coil springs, a torn strip of cotton backing, a dime balanced on the torn lip, a loyalty card "VILLAGE COFFEE / ONE MORE" dated 29 OCT 2026 with nine of ten stamps (the ninth in red), a 1944 wheat cent, a 1964 dime, a "HUDSON SAVINGS • 1983" ballpoint, a red rubber ring, 67 crumbs. The 7 cm hide is in here.
- Under the planter outside (world x -3.3 … -2.75, z -7.0 … -6.0, 0.26 m headroom between the iron legs): a pebble floor with a path kept clear to the footpath, 135 moss tufts (every sixth one on the edges carries a glowing bead), 11 orange-capped mushrooms 9 cm tall among the pebbles, 11 red or orange spotted toadstools 6-16 cm tall along the back board, hanging roots, one brass button (`shops.js:662-686`, `793-868`).
- The bar top at 7 cm: the machine's drip tray, the bean hopper and the cake stand are all reachable after the pull-up; none has anything hidden on or behind it.

**Dull or empty**
- The aisle behind the bar is 1.6 × 4.9 m of bare floor. The bar is one solid block: no shelf under it, no fridge, no sink, no till, no bins, nothing a barista would use. A hide is placed there and there is nothing to look at while searching it.
- No one works here, though the room plays footsteps, a steam wand and cups. The only person connected to the café is the writer outside.
- The middle of the room is 34 m² of empty boards. Two sacks and a palm are the only floor objects.
- The banquette is 6.9 m of identical cushions with nothing left on it: no coat, bag, book or sleeping cat. The cavity under its last third is the only part with content.
- Shelf stock is 48 items in three repeating rows of the generic cup and bottle used elsewhere.
- The story material is good and all of it is paper: the receipt made out to Sal, the loyalty card stamped the same day, the cello note, the cufflink, the scarf, the wrong rook. None of it can be picked up, none leads to a second object, and the two that point elsewhere (reward at no. 51, "ask at the Owl") have nothing waiting at the other end (see sections 7 and 9).
- The windows display nothing.

## 7. 49 Hudson · The Night Owl (east, centre z = -8)

**Built by**: `interiors.js:903-935` `jazz()`, `898-901` `piano()`, `1442-1465` finishing; `owl.js:43-144` double bass, `145-179` microphone, `180-233` `cocktail()`, `234-338` `rack()` (back bar and mirror), `340-458` `club()`, `462-642` `traps()` (drum kit); `ivories.js:28-80` chart, `81-243` `upright()`; `trio.js` (the recorded tune) and `sound.js:149`; `mirrors.js:10-15`; `shopfronts.js:796-817` fascia, `459-501` owl sign, `241-244` piers.

**Layout** (shop frame; world x = 15.35 - z, world z = -8 + x)
- The room is x -4.94 … 3.48: the strip beyond x 3.48 is the street lobby for the flats, with its own door (section 1). Shop door at x 0.08, leaf propped open on the left jamb. Bays x -4.5 … -0.8 and 0.96 … 3.48.
- Left wall: a full-height velvet drape made of 31 rods at x -4.57, z -7.54 … -0.79 (`interiors.js:905-908`), with a 3.8 × 1.1 m sign "THE NIGHT OWL / Live jazz • every night" hung in front of it at y 2.61.
- Band area, on the shop floor with no riser, along the left wall: drum kit centred (-3.39, -2.21) facing the room; PA speaker on a cradle at (-1.98, -2.44); microphone stand at (-2.71, -3.36); double bass leaning at (-3.70, -3.93); upright piano with its back to the wall at (-3.97, -5.62), keyboard edge at x -3.67, 1.64 m wide (z -6.44 … -4.80), bench at (-3.18, -5.62); standing table at (-1.71, -6.46). Two black can lights hang over it at y 3.17.
- Bar on the right: solid block x 1.87 … 2.57, z -6.41 … -2.08, top y 1.15 (slab 0.82 × 4.42 m), brass foot rail on the room side, four fixed stools at x 1.34, z -2.73, -3.76, -4.79, -5.83.
- Back bar against the lobby partition: cabinet x 3.10 … 3.44, z -6.77 … -1.99, 0.98 high; over it a real mirror 4.64 × 1.92 m (centre y 2.0) and three bottle shelves at y 1.09, 1.54, 2.00. The aisle between bar and back bar is 0.54 m wide.
- Back wall: "TONIGHT" board at (-2.94, 2.12), three framed photographs at x 0.69, 1.78, 2.85 with two sconces.
- Front: one table 1.09 × 0.66 m at (2.15, -1.07), no chairs.
- Floor: a worn wine-red runner 1.33 × 4.98 m centred (-1.61, -4.02) (`owl.js:407-440`). Free floor: x -1.0 … 1.1 for the whole depth.

**Contents**
- Fascia: chrome and gilt pinstripes, amber neon "T H E   N I G H T   O W L"; black glass piers with five pinstripes; a round projecting owl sign 1.38 m across at (-3.96, 3.68), z 1.25 out from the wall, whose two amber eyes blink every 5.3 s, one of them 37 ms behind the other (`shopfronts.js:457-501`). In the right-hand window a hanging panel reads "LIVE JAZZ" to the street and "LATE SET • 11" to the room (`owl.js:441-457`).
- Upright piano "CARNEGIE" (`ivories.js:81-130`): 88 keys, three brass pedals, brass music-desk light, and on the desk a handwritten chart "Autumn on Hudson — J. Lee, Swing ♩ = 111" with eight bars of changes and red notes "let it ring here!" and "two seats / reprise". A rocks glass stands on the lid at (-4.03, 1.36, -6.21).
- Drum kit (`owl.js:462-642`): kick with "NIGHT OWL" on the head and a chain pedal with spring and felt beater, rack tom, floor tom with a pair of brushes lying on it, snare on a stand with two sticks across it, ride, crash and hi-hat on stands, round stool. On the floor: four gaffer-tape crosses, a drum key, and a taped set list "PARK ROW / TWO SETS — 1 SUNDAY COAT Bb, 2 THE NEXT TRAIN F, 3 BLUE HOUR Ab, 4 THREE DOWN C — June on piano".
- Double bass (`owl.js:43-144`): carved body 1.2 m, scroll, four pegs, f-holes, bridge, four strings, endpin. Ribbon microphone badged "OWL" on a stand, cable coiled at its foot (`owl.js:145-179`).
- Bar top (`owl.js:349-379`, `interiors.js:930`, `1459-1464`): two cocktail shakers at (2.43, 1.26, -4.24); a tip jar "BAND FUND" with six notes at (2.14, 1.15, -2.61); three rocks glasses with ice at (2.04, 1.15, -4.95 / -4.07 / -3.20); a red-shaded lamp at (2.29, 1.15, -6.16); four small candle lamps at x 2.03.
- Back bar (`owl.js:282-337`): about 70 bottles in five shapes on three shelves, each with its own printed label from a sheet of 100 (a year from 1864 up, one of ten names such as FERRY, PARK ROW, EL CAPITÁN, and one of six cities); five stemmed glasses hanging from brass rails at y 2.5; three glow strips over the mirror. The mirror really reflects the room (`mirrors.js:10-15`).
- Standing table (`owl.js:396-406`): a glass with lipstick on the rim, a red candle holder, and a note on a card: "Watched you walk out at 9:15. Tell him I already knew. — A".
- Back wall: "T O N I G H T / June Lee Trio • 9 / No cover till eight / The Late Set • 11 / Sundays Jam 6–9" (`interiors.js:1443-1455`); framed photographs of a saxophonist, a singer at a microphone and hands on a keyboard (`owl.js:380-387`).
- Front table: lamp and a Village Gazette headed "MISSING CABBY SPOTTED AGAIN" (`interiors.js:1456-1458`, `1366-1393`).
- Sound: a 16-bar piano, bass and brushes recording ("Two Seats at the Back", the first title on June's set list) loops from a point at shop (-2.28, -4.37), y 1.16, audible about 6 m (`sound.js:149`, `trio.js`). Nobody is playing it.

**Tried, does nothing**
- Drum kit: every drum, cymbal, both pedals, sticks, brushes. It stands beside a piano that does respond, so it is the first thing a visitor will try next.
- Double bass strings. Microphone. PA speaker.
- Piano pedals (`ivories.js:99-103`), lid, music-desk light. The bench cannot be sat on.
- Bar: bottles, shakers, glasses, tip jar (nothing can be put in it), stools, candle lamps, lamp.
- Velvet drape: cannot be parted. Behind it is a 0.24 m slot against the wall with nothing in it.
- "TONIGHT" board, window panel, neon.
- Light switch at (3.30, 1.405, -7.87), 0.18 m from the lobby partition.
- Door leaf (fixed open).

**Responds**
- Piano keys: all 88 are `touchKey` targets named "Play C4" etc., reach 2.4 m; the key dips, its hammer swings inside the case and a note sounds (`ivories.js:139-212`). From inside the case, which a 7 cm or 8 mm visitor can enter, eight bass strings (every second note from C1 to D2) can be plucked, reach 0.24 m (`ivories.js:214-221`).
- Intercom at x 3.48.
- At 7 cm or smaller: pull-up onto "The bar" (`owl.js:350`).
- Post inlet at (3.08, -7.24), 8 mm only.
- Hides: by the piano (-1.83, -4.39); by the bar stools (1.62, -5.02); inside the upright by the bass strings (-3.95, -5.17) (`interiors.js:155-168`).

**Small-scale places**
- Inside the piano (`ivories.js:91-98`, `183-242`): the lower front panel is cut short at the bass end, leaving an opening 0.44 m wide and 0.18 m high at z -5.30 … -4.86 on the piano front (x -3.80), fringed with 19 felt threads. Inside is a floor 1.5 × 0.43 m under 198 strings, with 88 hammers that move when keys are played, an iron frame, and tuners' pencil marks on the frame: "A. Rossi 3/14/31 • 6/58 • Alvarez 1987 • Sol, 2019". On the floor: June's set list "OCT 29 / SET I — 1. Two seats at the back, 2. Autumn on Hudson, 3. Red door (in F) — M. on bass at nine"; a 1983 NYC subway token; a guitar pick stamped "J.B.".
- Under and around the drum kit at 7 cm: the taped set list and the drum key are readable from the floor; nothing else is there.
- Bar top at 7 cm: glasses, tip jar and shakers as obstacles; nothing hidden.

**Dull or empty**
- A club with a band's instruments and no band, no bartender and no audience. The trio recording plays from mid-air.
- There is nowhere for an audience: four bar stools, one table without chairs, one standing table. No cabaret tables, no stage riser, no door desk for the cover charge, no coat rail. The middle of the room is a bare strip 2 m wide and 8 m long.
- The aisle behind the bar is a 0.54 m slot with an empty floor. The bar and the back-bar cabinet are solid blocks: no taps, sink, ice, till or glass-washer, nothing under the counter.
- Both windows are empty apart from the hanging panel.
- Loose ends that point here and find nothing: the café's "FOR SALE Upright piano, you move it, Ask at the Owl" (the only upright is in use and carries no sign); the café menu's "Night Owl ticket stub" (no tickets exist); the cello note's "if he's sitting at the bar" (nobody is); "M. on bass at nine" (the bass leans unattended). The 9:15 note on the standing table names nobody and connects to nothing else in the shop.
- The drape hides nothing, the piano bench holds nothing, the back-bar cabinet has no doors.

## 8. 50 Hudson · Lenox Books (west, centre z = -18)

**Built by**: `interiors.js:619-702` `books()`, `612-618` floor stacks, `1267` rug, `1412-1416` palm, stacks, newspaper; `lenox.js:28-134` jacket art, `135-179` `shelfRow()`, `180-211` `topLights()` (section signs, staff-pick cards), `251-275` banker's lamp, `276-315` `parcel()`, `316-371` `checkout()` (desk), `373-553` `atlas()` (the shoebox), `554-572` `newYork()` (display table); `reading.js:4-41`, `159` (named volumes); `shopfronts.js:818-826` fascia, `570-588` hanging sign, `245-251` piers.

**Layout** (shop frame; world x = -4 + z, world z = -18 - x)
- The room is x -3.48 … 4.94: the strip left of x -3.48 is the street lobby for the flats (section 1). Door at x 0, recessed 0.37 m, leaf propped open on the left jamb. Bays x -3.48 … -0.88 and 0.88 … 4.5, both empty.
- Four bookcases 3.09 m high with seven shelves each (shelf tops at y 0.21 + 0.39 k) and a lit valance (`interiors.js:621-676`):
  - left, against the lobby partition, facing the room: front face x -2.87, z -7.26 … -0.72, six bays, sign "ESSAYS / FICTION";
  - right wall: front face x 4.30, z -7.10 … -1.64, five bays, "ART • NEW YORK";
  - back wall right: x 1.04 … 4.32, front face z -7.27, three bays, "POETRY";
  - back wall left: x -2.89 … -0.70, two bays, "SMALL PRESS".
- Desk 2.26 × 1.15 m, top y 0.85, at x 1.41 … 3.67, z -2.70 … -1.54, sign "O R D E R S • H O L D S" on the street side (`interiors.js:677`, `lenox.js:369`).
- "Staff picks" table, two tiers (y 0.48 and 0.97), at x 1.25 … 3.64, z -4.24 … -3.45 (`lenox.js:557-571`).
- Leather sofa 1.4 m wide at (2.87, -6.03) facing the street, side table with lamp at (1.50, -6.01) (`interiors.js:685-701`).
- Library ladder leaning on the left case at (-2.45, -3.79), nine rungs to y 2.70 (`interiors.js:679-683`).
- Runner rug 3.4 × 5.0 m centred (-0.32, -4.16). Free floor: the rug, and the back wall between the two back cases (x -0.70 … 1.04).

**Contents**
- Fascia: dark green board with gilt "L E N O X   B O O K S"; a cream stone tablet "THE PERRY" over the flats' door at x -4.0; hanging double-sided sign "LENOX BOOKS" with a brass open book at (4.12, 3.51), z 1.39 out; a round column at x 4.28 (`shopfronts.js:818-826`, `245-251`).
- Shelves: 16 bays × 7 shelves. Most hold randomly sized coloured blocks with an occasional gilt band (`interiors.js:653-672`). 27 of the 112 shelf-bays, in whole rows, instead show four face-out jackets each, and a few hold three flat piles (`lenox.js:135-179`). One bay of the left case (third and fourth shelves up) holds 22 lettered spines of real books, Jazz to The Beautiful and Damned (`interiors.js:639-650`, `reading.js:19-40`; the first 14 titles of the same list are in Min's nook at Hudson Market).
- Jackets (52 designs, `lenox.js:58-134`): 36 real titles plus 16 invented local ones, among them "The Fare" by A. Levin (the novel the writer outside the café is typing), "The Eighth Avenue Local" by M. Ortiz, "Autumn on Hudson" by June Lee, "Two Seats at the Back" by The Night Owl, "Watches in Winter" by Sol Bell, "The Flowers of 48" by Ruth Ellison, "A History of Buttons" by C. Lee, "Birds of the Piers" by Lee & Park.
- Staff-pick cards, one per case at y 1.35: "Ask me about the last line. — Gita"; "This is what the river used to look like."; "June reads here on Wednesdays at six."; "A new printing, sewn by hand on 11th." (`lenox.js:191-210`).
- Desk top (`lenox.js:316-368`): a till showing 15.25 at (1.83, 0.85, -2.29); a brass call bell at (2.14, 0.89, -1.98); an open two-ring ledger at (1.75, 0.85, -1.84); ink pad, rubber date stamp and a slip stamped "OCT 29 2026"; six red cards "LENOX BOOKS / West Village / since 1971"; a green banker's lamp with a pull chain at (3.41, 0.85, -2.33); two piles of books; a score slip "SAT / 24 OCT / GITA 1 MANNY 0 / … 28. Re8# / Time left 0:04 / Knight never moved. / Buy him a coffee."
- Also on the desk (`lenox.js:276-315`): a wrapped parcel "HOLD FOR MIN / M Train • Patti Smith / PAID / slide under pantry after six", banded "HOLD • MIN / 46" (Min is the mouse whose nook is under the shelving at Hudson Market, section 4); and a book with a letter on blue paper: "C — You left your striped umbrella at Side B after the late set. I didn't want to hand it over in front of A. Meet me on the 50 roof at sunset? Bring the thermos. — M", with one ginkgo leaf (its pair is upstairs at 48).
- Staff picks table: 20 piles of one to five books on top, seven piles on the lower tier, six piles of seven to ten on the floor in front (`lenox.js:564-570`).
- Sofa: russet leather, ten gilt buttons, a green cushion, a closed navy book on the seat. Palm at (-1.32, -1.05), three floor stacks beside it and three more at (-2.39, -1.1 … -1.76), a newspaper on the floor at (-1.68, -2.60).

**Tried, does nothing**
- Books: none can be taken down, opened or read. This is the shop where a visitor will try hardest.
- Library ladder: a solid prop. No handhold, no climb entry; it cannot be climbed at any size (`interiors.js:679-683`).
- Call bell on the desk (`lenox.js:332-335`): no `touch` (the only working counter bell is at Brass & Bell).
- Till, banker's lamp chain, date stamp, ledger (cannot turn a page), Min's parcel, the letter (readable only by looking down at it).
- Sofa and side-table lamp. Case lights.
- Light switch at (-3.29, 1.405, -7.87): it is inside a pocket about 0.55 × 0.68 m (x -3.48 … -2.92, z -7.94 … -7.26) closed off where the left case and the back-left case meet in the corner, so it cannot be seen or reached at full size; the only gaps into it are the slits of about 0.1 m behind the two cases. Check in play; if so, this is ready-made dead space for a hidden room.
- Door leaf (fixed open).

**Responds**
- Intercom at x -3.48.
- At 7 cm or smaller: pull-ups onto "Lenox desk" (`lenox.js:318`) and "New York table" (`lenox.js:562`); the magnifying glass in the shoebox is a `ledge`, a 6 mm step (`lenox.js:547`).
- Post inlet at (-0.39, -7.24), in the bare gap of the back wall, 8 mm only.
- Hides: in the reading corner (2.76, -4.56); beside the library ladder (-2.04, -5.47); in the box of things readers left in books (1.88, -3.84) (`interiors.js:115-127`).

**Small-scale places**
- The shoebox under the staff picks table, on the floor at x 1.66 … 2.08, z -3.99 … -3.62 (`lenox.js:406-552`): a shoebox 0.42 × 0.40 m and 0.15 m high with one end missing, maker's label "VELMA • NEW YORK / 307 CALF 8½ B / CORDOVAN 2471", a card "FOUND IN BOOKS" and a divider "LETTERS & SUCH". An 1898 borough atlas stands crooked beside it and a map of Manhattan from it is propped behind. Inside: a library slip "50 HUDSON / DUE DATE" with five dates from 1954 to 1961; twenty envelope edges; a curled strip of four photographs (wedding, friends eating pizza, cyclists, grandmother and granddaughter); a "THIRD AVE. EL / TRANSFER / MAY 1955"; a ticket "THE BIJOU / NIGHT FARE / 29 OCT 2026 / RUTH / 7 PM / CIRCLE A 6"; a pressed four-leaf clover; a brass magnifying glass. The 7 cm hide is here.
- Desk top at 7 cm: the letter, the score slip and Min's parcel are the reward for the pull-up.
- Under the sofa: 21 cm legs are modelled but a collision box fills the space (`interiors.js:685`), and nothing is under it.

**Dull or empty**
- No bookseller. Gita is named on a card and on the chess slip and is not here.
- Both windows are empty. The header comment in `lenox.js:26-27` says the same stock fills the windows; no window display is built.
- Of roughly 110 shelf-bays, all but a handful are anonymous coloured blocks. There is no shelf with a gap, a book pulled half out, a bookmark, a ladder-height secret, or anything behind a row.
- The middle of the shop is a 17 m² rug with nothing on it. The back wall between the cases is 1.7 m of bare plaster.
- Under the desk: four legs and air. No drawers, no wastebasket, no safe, no cat, no box of returns.
- The reading corner is a sofa and a lamp. Nothing to read on the side table.
- The ladder is the obvious invitation to the top shelves and neither it nor they hold anything.
- The story objects are the best on the street (the C / M / A letter, Min's hold, the chess result, the 1954 library slip, tonight's Bijou ticket) and each is a flat card that leads to nothing you can act on. The letter is the exception in one respect: its destination is built. On the roof of 50 (section 13) there are two chairs, the thermos, one poured cup and a wireless playing the Night Owl's trio. Nothing marks the connection when the visitor gets there.

## 9. 51 Hudson · Brass & Bell (east, centre z = -18)

**Built by**: `interiors.js:938-1028` `clock()` (one running clock, seven dial kinds), `1031-1105` `clocks()` (dials, sign, drawer bank); `timepieces.js:39-66` counter bell, `67-91` cuckoo, `92-140` chronometer, `142-165` carriage clock, `167-188` metronome, `190-238` domed watches, `239-259` station clock, `261-294` regulator, `297-376` skeleton clock, `378-452` `counter()`, `454-478` mantel clock, `479-536` `walnutWall()`, `537-578` back cabinet; `horology.js:47-135` moon dial, `216-241` trunk door, `244-280` weights, `281-386` `tallCase()`; `workbench.js:16-95` bench mat, `96-137` lamp, `138-200` tools, `201-244` velvet tray and tickets, `247-309` canvas strap, `310-391` open drawer, `392-429` stool, `430-459` `jeweller()`; `movement.js:101-176` the open watch, `177-230` repair tickets; `time.js:22-24`; `shopfronts.js:827-872` fascia and window card.

**Layout** (shop frame; world x = 15.35 - z, world z = -18 + x)
- Door at x -0.25, recessed 0.33 m between curved glass returns, leaf propped open on the left jamb. Bays x -4.5 … -1.13 and 0.63 … 4.5.
- Front right: glazed counter, base x 0.78 … 3.15, z -2.14 … -1.44, 0.74 high, glass case above to y 1.21 (`timepieces.js:378-452`).
- Front left: watchmaker's bench, top 2.62 × 1.15 m at y 0.94, x -3.84 … -1.22, z -2.68 … -1.53, a six-drawer pedestal at each end and a kneehole between; stool pulled back to (-1.48, -3.23) (`workbench.js:430-459`).
- Left wall: walnut boarding from y 1.24 to 3.31, z -4.95 … -0.19, carrying ten wall clocks; a three-drawer chest under it at (-4.47, -4.54), top y 1.25; a black double-faced station clock on an iron bracket, drum centre (-3.91, 2.32, -5.80).
- Back left: a bank of 36 drawers (3 columns × 12), x -4.07 … -1.91, z -7.65 … -6.76, 2.38 high (`interiors.js:1097-1104`). Stair doorway x -1.73 … -0.61. Back right: a sideboard on eight feet, x 0.85 … 4.46, z -7.59 … -6.92, top y 1.12, six doors; over it the sign "BRASS & BELL / Fine watches · Repairs".
- Right wall, front to back: skeleton clock (dial 1.43 m) at z -1.94, y 2.09; tall-case clock at z -3.63, 0.78 wide, 0.56 deep, about 2.8 m tall; Vienna regulator at z -5.61, y 0.94 … 2.95.
- Free floor: x -1.2 … 0.8 for the whole depth, and everything behind z -2.7 except the stool. No rug.

**Contents**
- Fascia: gilt mouldings and rosettes, "BRASS  &  BELL"; reeded colonnettes on the piers. A card hangs in the right window at (1.84, 1.38): "CLOCKS GO BACK / SUNDAY 2 AM / We'll set yours free" (`shopfronts.js:847-870`).
- Twenty running clocks. All show the game's own time (29 October 2026 from 17:05, `moment.js:3-9`, `time.js:22-24`), with sweeping hour and minute hands and a stepping second hand: ten on the left wall in six styles, five with price tags from $69 to $426 (`timepieces.js:490-525`); skeleton clock with three meshing brass wheels of 48, 24 and 32 teeth turning (`297-376`); station clock; regulator with swinging pendulum; tall-case clock; a chronometer and a carriage clock in the counter; a deco mantel clock and a carriage clock on the sideboard; a cuckoo clock and a square tram-dial clock on the back wall at (0.71, 2.29 / 1.62, -7.71).
- Counter case, on green baize: gimballed marine chronometer "HARRIS & CO. MARINE CHRONOMETERS No. 421 • 1937", box lettered "S. S. ALBANY"; three pocket watches on stands under glass domes ("Elgin • 1885", "Schaffhausen", "Bolton • 1917"); brass carriage clock. Plaque on the front: "APPRAISALS • ESTATES". On the glass top: a wooden pyramid metronome at (2.91, 1.21, -1.88) swinging once a second, and a nickel counter bell at (1.25, 1.24, -1.63) with a folded card "If I'm in back / ring twice, please".
- Bench top (`workbench.js`, positions in the shop frame): a green cutting mat "No. 46 / CUTTING MAT" at (-2.41, 0.94, -1.82); on it a brass case holder with an open 52 mm railroad pocket watch modelled to the screw (plates engraved "992 B / 21 JEWELS / 5 POSITIONS / C 412 373", two ratchet wheels, five rubies, balance with 14 timing screws, and one deliberately empty hole by the balance) (`movement.js:101-176`); ticket No. 352 "Ed Vega / Railroad • 992 B / Esc. wheel lost on bench Tue 27th. Reordered." (the wheel is modelled: it lies in a sparrow's nest on the roof of this building, section 13); a loose screw, a case back, tweezers, a loupe; a ten-screwdriver carousel; three glass jars "HAIRSPRINGS", "RUBY JEWELS", "BALANCE STAFFS"; an articulated brass lamp with a green shade, lit.
- Velvet tray at (-3.16, 0.94, -1.77): two pocket watches and between them a clean circle and a pin, with ticket No. 314 circled in red: "Mrs. Hall / 1922 • Gold repeater locket / STOLEN OCT 14 / case 26–104". Beside it ticket No. 289: "Sal • Cab 8G47 / Waltham 1938 / Regulated / Ready for pickup" (`workbench.js:201-244`).
- Top right bench drawer pulled out at (-1.52, 0.69, -1.43): a felt tray of eight compartments holding key blanks, punched waste, mainsprings, two winding keys, small tins; label "A – D" (`workbench.js:310-391`).
- A canvas tool-roll strap, lettered "B & B Nº 4", caught in the bench and trailing to the floor at (-2.57, 0, -0.77), ending in a brass ring (`workbench.js:245-309`).
- Tall-case clock (`horology.js`): burl case, swan-neck pediment with three gilt finials, painted moon-phase arch numbered 1 to 29, glazed trunk door standing ajar, gridiron pendulum with a 27 cm bob (2 s period), two brass weights on chains that descend 26 cm per week of game time, so they never visibly move.
- Sideboard top: mantel clock between two green globe bookends, carriage clock, a stack of four boxes.
- Sound: the metronome ticks every half second and the tall-case clock every second, audible anywhere in the north-east corner of the block at ground level (`sound.js:215-229`); a four-note chime sounds on every game minute from the middle of the shop (`sound.js:231-234`).

**Tried, does nothing**
- Every clock: none can be wound, set, opened or stopped. No clock strikes or does anything on the hour.
- The 36 drawers of the back-left bank, eleven closed bench drawers, six sideboard doors, three chest drawers: all are fronts on solid blocks.
- The open bench drawer: contents cannot be taken. The tickets cannot be picked up. "Ready for pickup" for Sal: neither tray watch is identified as the Waltham, and nothing can be collected.
- Tall-case trunk door (fixed ajar), the winding key on its floor, the weights, the pendulum.
- Metronome (cannot be stopped or re-set), glass domes, chronometer.
- Bench lamp, loupe, screwdrivers, jars, tweezers, the watch crown.
- Stool. Window card. Door leaf.
- Light switch at (-0.39, 1.405, -7.87) on the bare strip of back wall between the stair doorway and the sideboard.

**Responds**
- Counter bell: "Ring bell", reach 1.59 m (`timepieces.js:54-65`). The plunger dips and a bell sounds. Rung twice within 2.6 s, both cuckoo clocks (left wall at z -2.23, y 2.67, and back wall) put their bird out for about 3 s, two cuckoo calls play and the caption reads "A cuckoo answers above the bench." Nobody comes. This is the only shop fitting on the street, apart from the piano, that answers the visitor.
- Intercom at x 4.71.
- At 7 cm or smaller: "Down the canvas strap" (`workbench.js:252`) is a walkable ramp between the floor and the bench top; the cutting mat and the open watch are `ledge`s (`workbench.js:54`, `64`).
- Post inlet at (2.29, -7.24), under the sideboard between its feet (9 cm clearance; the code comment calls it "an inspection slot for the lost postal tube"), 8 mm only.
- Hides: in the workshop (-2.39, -4.38); by the regulator (3.31, -5.61); inside the tall-case clock (4.13, -3.65) (`interiors.js:169-183`).

**Small-scale places**
- Inside the tall-case clock (`horology.js:281-325`): the door stands open about 10 cm at the latch side and its collision is cut into strips so a small visitor can pass. Inside: 0.68 × 0.52 m of claret baize, the pendulum bob swinging overhead, the two weights, a 6 cm brass winding key on the floor, and on the inside of the door three service marks ("cl'd J.A. 1908", "M.K. 3/71", "S.B. 10/26") and a note "Set back 1 hr / Sun. Nov 1". The 7 cm hide is here.
- The bench top, reached by the strap: the open watch is a landscape at 8 mm, and the tickets tell three stories (a lost escape wheel, a stolen repeater, Sal's own watch waiting). Only the first has an answer within this inventory, and it is four floors up.
- Under the sideboard: 9 cm of clearance over the post inlet.

**Dull or empty**
- No clockmaker and no apprentice (a comment says the apprentice "has gone for coffee"). The card says to ring twice if the owner is in back; there is no back room, only the stair doorway, and ringing twice produces a cuckoo.
- Two windows of a watch and clock shop with one card in them and no watch or clock.
- The middle of the shop is bare floor from the door to the back wall, and the whole rear half (z -2.7 to -6.7) holds one stool.
- The drawer bank is the most suggestive object in the room (36 identical drawers) and is a painted block. Same for the sideboard and the chest.
- All twenty clocks are one mechanism with different faces; none has a behaviour of its own except the cuckoo.
- The stolen locket (Mrs. Hall, 14 October, case 26–104) is the strongest plot hook in any shop. The evening paper reports it (section 10) and the thread goes on upstairs (`homes/hall.js:65`, `299`, `531`, `homes/channel.js:34`; outside this inventory). No object in a shop, on the street, in a yard or on a roof answers it. The café's "LOST silver cufflink, reward at no. 51" has no counterpart here either.
- The kneehole under the bench and the floor behind the counter are empty.

## 10. Sidewalks and road (world frame)

**Built by**: `block.js:379-412` `paving()` (flags, kerbs, road slab); `street.js:628-653` `street()`, which calls `publicWorks()` (`street-furniture.js:279-319`: sign posts, pay station, mailbox, stripped bicycle, standpipes), `utilities()` (`municipal.js:387`), `secrets()` (`street-secrets.js:135-143`), `trees()` (`street-trees.js:136`), `gardens()` (`street-gardens.js:788-857`), eight `lamp()`s (`street.js:263-277`, `municipal.js:149-386`), `callBox()` (`payphone.js:219-312`), `curbFinds()` (`sweepings.js:179-281`), `bicycle()` (`street.js:278-496`, `curios.js:24-217`), two `hydrant()`s (`street.js:165-261`), nine `car()`s (`street-cars.js:548-739`, `cabin.js`, `livery.js`), `delineators()` (`street.js:657-732`), `sidewalkClock()` (`clockpost.js:7-122`), `manhole()` (`street.js:562-627`), `newsstand()` (`kiosk.js:514-608`). Road paint `asphalt.js:48-127`. Fixed positions of cars, hydrants, covers and the service mast: `curb.js:4-28`. People: `characters.js:861-951`, `errands.js:4-35`, `sidewalk.js:92-115` and `173-284`, `pier-match.js:266-291`. Leaves, loose paper and pigeons: `life.js:106-161`, `pigeons.js:138-154`, called from `main.js:1053-1054`. The café tables are in section 6 and the grocer's pavement display in section 4.

**Layout**
- Across (x): west shop line -4 | sidewalk | kerb 1.66 | bike lane 1.77 … 2.85 (painted green only at the two ends, z -28.9 … -16.6 and 11.7 … 22.4) | hatched buffer centred 3.08 with nine rebound posts | parking lane centred 4.3 | one travel lane centred 6.46 between dashed lines at 5.34 and 7.58 | parking lane centred 8.55 | kerb 9.64 | sidewalk | east shop line 15.35. Sidewalk y 0, road y -0.12.
- Along (z): barriers at -22.71 (Perry) and 16.75 (Charles), 39.5 m between them. Nothing drives on Hudson.
- Each sidewalk is three rows of 1.9 m flags. Almost everything fixed stands in the kerb row: west x 0.2 … 1.2, east x 10.1 … 11.2. The two rows nearer the shops (west x -4 … -0.2, east x 11.5 … 15.35) are open flags apart from the three café tables, the grocer's crates, the newsstand, the vault lights and Manny.
- West kerb row, north to south (z): tree pit with a spider's web -20.6; valve cap -19.52; lamp -18.27; lamp -14.77; pay station -13.52; valve cap -12.88; tree pit with basil pot -11.2; lamp with the hollow base -5.81; tree pit with the snail garden -0.84; bicycle and lamp 3.15; hydrant 5.84 with spilled letters beside it; valve cap 6.32; parking sign 7.99; pumpkin crate 10.77; tree pit with bulbs 12.35. Further in: café tables at x -1.94, z -11.47, -8.97, -4.67; the bluestone flag at (-1.2, -5.73); two pigeons at (-1.07, 1.36) and (-0.66, 1.54); grocer's chalkboard (-2.25, 2.43) and crates (x -3.02, z 6.3 … 8.3); Manny at (-1.21, 16.44).
- East kerb row, north to south (z): lamp -20.49; sidewalk clock -18.72; tree pit with a fallen nest -17.1; stripped bicycle -14.44; lamp -12.62; payphone -9.09; tree pit with tiny pumpkins -6.12; hydrant -5.08; lamp and valve cap -3.3; one pigeon at (11.73, -3.10); parking sign -1.75; tree pit with bundle straps 1.9; lamp 6; valve cap 7.06; tree pit with the paper boat 10.2; mailbox 14.05. Further in: newsstand (13.25, -1); vault lights (12.51, 9.55); hopscotch (13.17, 12.9). On the east wall: standpipes at z 6.72 and -13.29.

**Contents: road**
- Paint (`asphalt.js:48-80`): bike symbols and arrows every 13.48 m, lane arrows every 22.13 m, hatching in the buffer; the paint has measurable thickness for a visitor under 11 cm (`asphalt.js:107-127`). The asphalt is wet from the 14:40 shower, with a dry rectangle under each of the eight cars that sat through it and one more in an empty space of the east parking lane at (8.61, -5.62), where a car has since driven off (`asphalt.js:6-9`, `70-78`, `moment.js:10-13`). Under Sal's cab the road is wet: it arrived at 16:12, after the rain.
- Nine rebound posts in the buffer at z -20.3, -16.47 (leaning), -11.85, -7.63, -1.26, 2.39, 5.89 (snapped to a stub), 9.26, 15.39 (`street.js:657-732`).
- Three steaming manhole covers (`street.js:562-627`): (3.91, 3.51) "CON ED / NEW YORK", (7.4, -2.1) "NYC SEWER / MADE IN INDIA", (6.11, -17.81) "ECS / EMPIRE CITY".
- Three street grates (`survey.js:9-13`): (9.18, -9.46) by the east kerb, (2.146, -6.88) and (2.146, 6.15) by the west kerb. See "Responds".
- In the gutters (`sweepings.js:160-281`): a silver cufflink monogrammed "S.B." at (9.586, 1.728), which is the one the café notice offers a reward for (its mate is upstairs); an "UPTOWN ROOT BEER" bottle cap at (1.79, -0.13); a drift of sequins, tail-light chips, a purple button and a subway token at (9.61, -4.76); four safety pins.

**Contents: nine parked cars** (all facing north; `curb.js:4-14`). Body details in `street-cars.js:57-282` and `321-444`, interiors in `cabin.js:24-211`, loose contents in `livery.js:338-534`.

| # | key | what | plate | centre (x, z) | in, on or under it |
|---|---|---|---|---|---|
| 0 | sal | yellow taxi, checker stripe | 8G47 | (4.32, -4.14) | Sal's cab. Door lettering "NIGHT FARE 37B". Pine air freshener swinging from the mirror, navy cap on the rear shelf, hack licence on the dash "NYC TLC TAXICAB DRIVER / SALVATORE C. • 8G47 / 29 OCT 2026 / S. Caruso", partition with a route map, card reader, fare card "$3.00 + 70¢ per 1/5 mile", a meter that is running ($32.40 and 70¢ more every 46 s) (`livery.js:256-337`, `60-199`). Underneath: an oil drip and a garage sticker "10 W 30 • 5 QT / SERVICE 09/26". |
| 1 | estate | dark station wagon | N62 9K8 | (4.38, -9.93) | Child seat; orange envelope under the wiper "NO STANDING / STREET CLEANING / 10/27/26 9:42 AM"; "WNYC 93.9 FM" sticker. Underneath: a drop falls from the oil pan every 4.7 s (hide). |
| 2 | cherry | red coupe | MV 926 | (8.57, 7.41) | Dog-eared charts and one loose pearl on the rear shelf. Underneath: a broken string of pearls with a clasp engraved "D + N" (`street-secrets.js:28-61`; hide). |
| 3 | uptown | yellow taxi | 2S41 | (8.56, -13.22) | Beads on the mirror, a dispatch handset. |
| 4 | unit | station wagon with roof rack | GHO 98 | (4.36, 13.18) | Camera bags and a tripod in the back; on the rack a fibre film case "BIJOU / PRINT 2 / R. ELLISON • 44 HUDSON / NIGHT FARE B / 37 / DO NOT X-RAY • RETURN TO BOOTH" (`street-cars.js:472-547`). Underneath: a 16 mm reel and a loop of unwound workprint, 21 frames of a hand returning a glove, leader "NIGHT FARE / B 37 / 6" (`street-secrets.js:62-134`; hide). |
| 5 | ivory | cream coupe | BGY 42 | (8.63, 13.15) | A paper shopping bag with scallions. |
| 6 | jade | green sedan | DUR 5171 | (4.34, -15.43) | A brown hat on the rear shelf, "I ♥ NY" sticker. |
| 7 | silver | silver wagon | CLP 1332 | (8.61, -19.12) | A blanket over the back seat. |
| 8 | marine | blue coupe | CP 15T | (8.52, 1.66) | A paper shopping bag with scallions (the same prop as the ivory coupe). |

Every dashboard radio reads "93.9 WNYC 5:05" (`cabin.js:109-203`). Each car is a 1.89 × 4.96 m collision box with a second box for the cabin (`street-cars.js:548-739`), so none can be entered at any size. The body clears the road by about 0.2 m, so a visitor of 7 cm or 8 mm walks underneath, where rails, exhaust, differential, springs and drain plug are modelled (`street-cars.js:321-444`).

**Contents: lamp posts and their handbills** (`street.js:263-277`; post and plate `municipal.js:149-317`; bills `municipal.js:33-148`, `318-386`). Every post carries a bronze plate "CITY OF NEW YORK / BUREAU OF GAS & ELECTRICITY / 1928", 22 old staples and paper scraps, and one bill:
- West (x 1.11): z 3.15 "Marmalade / HAVE YOU SEEN HER? / ANSWERS TO A CAN OPENER / TORTOISESHELL • 212 555 0169"; z -5.81 the curled "MISSING / HAVE YOU SEEN SAL?" flyer, four tear-off tabs left, "212 555 0107"; z -14.77 "CURB NOTICE / KEEP THE MAIN CLEAR / PERRY STREET CREW"; z -18.27 "PRESS CHECK / SAT. 11 AM • 49 HUDSON / Bring your own type".
- East (x 10.26): z 6 "BOATS WANTED / Early morning crossing / Pier 46 • Ask for Lou"; z -3.31 "LESSONS / Piano & cello / ARI & LUIS / 48 HUDSON • 3F / Beginners welcome", with a foil sticker "PARK ROW TRIO / WED 8 PM • NIGHT OWL"; z -12.62 "HALLOWEEN / Stitch a swan with Celeste / FRIDAY / 48 HUDSON"; z -20.49 "Night Fare / BACKGROUND CALL 5 PM / Enter from Charles".
- The lamps come on after the first successful find, not at dusk.

**Contents: eight tree pits** (`garden-height.js:3-12`; each 1.11 × 1.63 m with Belgian-block edging, mulch, about 520 grass blades, flowers, a fern, six mushrooms and a honey locust whose trunk is a 0.5 m collision square; `street-gardens.js:334-537`, `soil.js:163-265`, `street-trees.js:136-314`). One set piece each:
- 0 (1.06, -0.84): the snail garden. An arched plank footbridge 43 cm long with two glowing lamps, a puddle "creek" ringed with 59 pebbles, 18 slate stepping stones, a red bottle cap, two snails with moving eye stalks and one empty shell, a bee that visits the actual flowers, two ladybirds (`street-gardens.js:164-333`, `575-742`). Hide.
- 1 (1.06, -11.2): a terracotta pot of basil with a stake "BASIL / sweet • May 11" (`october.js:30-170`). Hide.
- 2 (1.06, -20.6): an orb web strung between two twigs, with its spider (`street-gardens.js:538-574`). No hide.
- 3 (1.06, 12.35): five daffodil bulbs half planted, a stake "BULBS • OCT 28 / please don't dig! / Ruth, 2F" and the bag "THE DAFFODIL PROJECT / New Yorkers for Parks / 10 NARCISSUS 2026" (`october.js:171-255`). Hide.
- 4 (10.6, 10.2): a paper boat folded from a Tiny Town flyer ("THE HUDSON TOY LIBRARY / Bring one • borrow one • Saturdays at ten / 45 HUDSON STREET"), rocking in a puddle (`october.js:430-517`). Hide.
- 5 (10.6, 1.9): cut yellow bundle straps, an expired MetroCard, a "Lucky Five" scratch card, three rubber bands (`october.js:256-362`). Hide.
- 6 (10.6, -6.12): three thumb-sized pumpkins (`street-gardens.js:743-769`). Hide.
- 7 (10.6, -17.1): a fallen sparrow's nest woven from 106 grass strands and a torn scrap of MetroCard (`october.js:363-429`). Hide.

**Contents: street furniture**
- Payphone at (10.514, -9.091), keypad facing the shops (`payphone.js:219-312`): hood "Telephone", number card "212 555 1953", "Local 25¢", "Use last four digits for local calls / * clears • # ends", and on both side panels "NIGHT FARE / PROPERTY DEPT. / 37 B • HERO" (it is a film prop that happens to work). Orange handset on an armoured cord (`123-154`).
- Newsstand at (13.25, -1), 1.14 wide × 0.93 deep, open side facing the road, sign "THE VILLAGE PRESS • OPEN 5 – 7", two lamps, nobody inside (`kiosk.js:514-608`). Four stacks of papers on the front shelf (Village Gazette "WHERE DID SAL GO? / Meter left running on Hudson • Watch missing at 51"; MUSIC WEEK "PARK ROW TRIO / June Lee talks about the Night Owl"; WEST SIDE "NIGHT OWL / Inside the diner that never sleeps"). About twenty magazine covers in three rows, clipped overhead and in side racks (`kiosk.js:34-279`, `389-427`), each naming someone on the block: INDIE WEEKLY "Night Fare"; NY Almanac "Forgotten local / Hudson–Perry, closed since 1962"; the borough "Last blooms / Fern Dalton draws the block"; ENDGAME "White to move / The sisters take the river title"; MOUTH "Supper at Luca's / A second spring for the fig tree"; SIXTH AVE "Make a swan / The costume issue"; FIELD NOTES "Night on the piers"; REGULATOR "A missing jewel / On the bench with Sol Bell / Inside the 992 B"; Camera Club "After the rain / Dee Ruiz develops in her loft"; Booked "The long way home / Chapter seven of The Fare / Plus a new poem by Ruth Ellison". On the counter (`428-513`): four boxes "MINTS 25¢", a brass tray with twelve coins, a red flask, and a memo "Manny — saved you Sunday's chess page. — Al". At its foot (`280-388`): cut bundle straps, rubber bands, a MetroCard "EXP 10/26 • 112477", a "FIVES" scratch ticket and a delivery slip "VILLAGE DISTRIBUTION / 29 OCT / 04:57 / HUDSON • DROP 18".
- The evening paper itself is one two-page texture (`gazette.js:5-135`), shown open on a table inside the café (`espresso.js:240`), in the hands of the reader by the newsstand (`sidewalk.js:119-172`) and in one stair hall: "Where did Sal go? / METER LEFT RUNNING ON HUDSON STREET", byline "By Mel, at the window"; the pearls ("One half of a clasp is in the gutter … The other was in the cab"); "HEIRLOOM WATCH … a repeater vanished from Brass & Bell"; an "After Five" column (the Park Row Trio: "The new drummer is the old pianist and nobody has told the bass"; the film company on Charles; the swan parade, "Meet at 48"); and a crossword whose filled grid contains WABASH, WATCH, GREEN, SAL and ASTORIA. The stacks at the newsstand show only the headline.
- Sidewalk clock at (10.127, -18.717): a green two-dial post 4 m tall, dials "AUERBACH / NEW YORK / No. 0764", base plates "BRASS & BELL / HUDSON ST.", hands on game time (`clockpost.js:7-122`).
- Bicycle at (0.596, 3.14), cable-locked to the lamp post (`street.js:278-496`, `curios.js:24-217`): teal frame, a front basket holding two rolled papers, a potted rosemary tagged "ROSEMARY $4.50" and a folded "Subway Map"; sticker "WEST VILLAGE CYCLES / BLEECKER ST"; a maple leaf caught in the spokes; a bell on the bar.
- Hydrants at (1.07, 5.84) "O'BRIEN / 1933" and (10.27, -5.08) "A. P. SMITH / 1946", chained caps, pentagon nut (`street.js:165-261`); beside each a brass survey disc "NYC TOPOGRAPHICAL BUREAU • DO NOT DISTURB / ELEV 14.2 FT" (`curios.js:218-256`).
- Mailbox at (10.381, 14.054): "U.S. MAIL", collection plate "HUDSON & CHARLES / MON – FRI 5:30 PM / SAT 1:00 PM", pull-down door (`street-furniture.js:24-105`).
- Parking signs at (1.022, 7.987) and (10.274, -1.749): "NO PARKING 9 – 10:30 AM TUES & FRI", and on the west one "2 HOUR METERED 8 am – 7 pm MON – SAT" (`street-furniture.js:106-130`). Pay station at (1.015, -13.524): "Pay by plate / HUDSON 105192 / $5.00 / hr", a 33-key pad, "REPORT PROBLEMS DIAL 311" (`131-187`).
- Stripped bicycle frame locked to a hoop at (10.3, -14.44), tagged "NOTICE / 14 DAYS" (`street-furniture.js:188-234`).
- Two red siamese connections "FIRE DEPT. STANDPIPE" on the east wall at z 6.72 and -13.29, chained caps (`street-furniture.js:235-278`). Five water valve caps in the flags (`455-488`).
- Vault lights at (12.51, 9.55) in front of Tiny Town: a cast-iron frame of 11 × 13 amethyst glass prisms, plate "RUGGIERO • BAKERY 1921", one prism replaced with granite and one missing at (12.83, 9.87) with glass splinters round it (`bakeshop.js:26-124`). Hide on the glass.

**Contents: paper and small finds on the pavement**
- Pumpkin crate at (0.745, 10.768) (`market-day.js:51-238`): slatted crate with one loose slat, stencilled "KINDERHOOK 10.26" and "TACONIC • NY — LOT 14", card "PIE PUMPKINS 3 for $10", eleven pumpkins, straw, and a crushed Concord grape with a wasp fanning its wings. Hide behind the slat.
- Spilled post by the southern hydrant, (0.68 … 1.17, 6.17 … 6.56) (`market-day.js:278-392`): a seed packet addressed "FERN DALTON / 46 HUDSON ST FL 4"; "JURY DIVISION • 60 CENTRE ST / JULES / 46 HUDSON 3F / CHANGE OF DATE ENCLOSED"; "CON EDISON / PLEASE FORWARD / LOU BYRNE • 45 HUDSON ST"; an invitation "PARK ROW TRIO / THE NIGHT OWL 8 PM / Wednesday • November 4" on top of a banded packet of fourteen more; "RETURN SERVICE REQUESTED / Brass & Bell • 51 Hudson St"; a rubber band. Hide.
- Bluestone flag at (-1.2, -5.73) in front of the café (`sweepings.js:23-107`, `ripples.js`): one rippled slab among the concrete, with 31 ants walking its grooves, some carrying crumbs.
- Hopscotch chalked 1 to 9 with "L + R" at (13.17, 12.9) and five chalk stubs at (12.8, 14.3) (`sweepings.js:108-159`). 93 flattened gum spots across both sidewalks (`183-200`).
- Eighteen loose sheets lying on the west sidewalk (`life.js:144-160`), among them "Reward $50 / GREEN WALLET • ID INSIDE / Leave at Hudson Market"; 1,850 fallen and 123 falling leaves, 2,900 pebbles (`life.js:106-143`, `224-288`).

**Contents: people** (`characters.js:861-951`). Seven figures, all outdoors:
- "Writer", seated at the middle café table (-1.94, -9.65) (section 6).
- "Smoke break", standing against the wall between the café and the grocer at (-3.45, -2.68), phone in hand, cigarette with smoke (`characters.js:656-696`).
- "Evening edition", standing at (12.80, -0.04) just south of the newsstand, reading the Gazette (`734-761`).
- "Shopping", carrying a grocery bag round the east sidewalk between z -8.9 and 12.9; stops at the newsstand, the toy window and the kerb (`errands.js:6-14`).
- "Commuter", on the west sidewalk between z -18.6 and -2.1; looks in the bookshop window, waves at the café, tries to hail a cab (`15-24`).
- "Runner", on the west sidewalk between z -0.2 and 14.1; stretches, checks a watch, waves to Manny, looks in the record shop window (`25-34`).
- "Manny Ortiz", seated on a blue crate at (-1.21, 16.44) in the gap in the Charles barrier, facing up the street, holding the newspaper chess page ("Chess by the Pier / White to move • Mate in one", and a column "The Sunday Walk" about him: "In the box, marbles, dice and a bottle cap for a missing knight … 'My grandfather played every Sunday on these very tables … He never let me win.'"). Beside him a sage canvas duffel with a rolled quilt strapped on top, and a cardboard sign: "Sleeping outside. / Know of a room for rent? / Please ask for Manny. / Thank you, neighbors." His board is on the flags at about (-1.78, 15.89), the missing white knight replaced by a bottle cap; by it a steaming "Village Coffee on the house" cup, a copy of "Winning Endings" and a slip "ROOM TO LET / Charles St. • Call 5–7 / 212 555 0141" (`sidewalk.js:181-284`, `pier-match.js:33-291`).

**Contents: animals**
- Three pigeons on the flags at (-1.07, 1.36), (-0.66, 1.54) and (11.73, -3.10), each pecking at 21 crumbs on a 5.7 s loop (`pigeons.js:7-149`).
- A flock of nine circling over the avenue beyond Perry at about y 15 (`crossings.js:157-224`).
- Snails, bee, ladybirds, spider, wasp and ants as listed above. No dog and no cat on the street (the tom is in a yard, section 12; Biscuit is inside the grocer's).

**Contents: sound** (`sound.js:141-208`, `309-328`)
- A traffic bed and an engine bed over the whole street; a car passing every 26 to 44 s and one turning at a crossing every 16 to 37 s, both beyond the barriers; doves cooing every 9 to 26 s from the pigeons' spots at (-1.02, 1.33) or (11.79, -3.11).
- Once a minute, from :45, a low rumble of a train under the roadway, loudest over the centre line. It is the express that passes the third grate at :54.
- The shops' own sounds (the trio, the oven, the café, the clocks) carry out through their fronts for a few metres.

**Tried, does nothing**
- Cars: no door, boot or bonnet opens on any of the nine; handles, mirrors, wipers, lamps and both taxi roof lights are fixed. The envelope under the estate's wiper, the film case on the roof rack and everything on a rear shelf can be seen and not taken. The uptown cab's dispatch handset and every radio are fixed.
- Payphone: the handset cannot be lifted, the hook, coin slot and coin-return flap do not move, and no coin is needed. Numbers printed elsewhere on the block do not answer: Side B's bass-player notice (555 0124), Luca's and the café's "CHelsea 2-0147", the pay station's 311.
- Newsstand: no paper or magazine can be taken or opened, the mints, coin tray and flask are fixed, the two lamps cannot be switched, and there is no shutter, door or drawer.
- Lamp posts: the tear-off tabs on Sal's flyer cannot be torn. Seven of the eight posts are solid castings; the handhole door at the foot is open only on the one at z -5.81.
- Sidewalk clock: no access door, no winding square, cannot be set. It carries the watch shop's name and the shop has nothing about it.
- Mailbox: the pull-down door is modelled and fixed. Nothing can be posted, although five addressed letters lie on the pavement 9 m away.
- Pay station: 33 keys, a card slot and a screen; inert. Parking signs: fixed.
- Hydrants and standpipes: caps on chains, operating nuts; inert. No water anywhere.
- Manhole covers, valve caps, survey discs: none lifts. Steam rises from the covers whatever is done.
- Bicycle: wheels, pedals, lock, basket contents (the papers, the rosemary, the map) are fixed; only the bell works. The stripped frame is a prop.
- Pumpkin crate: the "loose slat" is fixed; the hide is beside it.
- Vault lights: the other 142 positions are solid; only the missing prism is a way through.
- Pigeons never walk, turn or fly; at full size a wing-clatter sound plays when the visitor comes within 1.3 m and the birds stay where they are (`sound.js:141-275`). Snails, bee and ants ignore the visitor.
- People: none speaks and none can be addressed. The three seated or standing figures run fixed loops; the three walkers step round the visitor and nothing else. Manny's only line is a caption.
- Rebound posts do not bend. Café chairs do not move.

**Responds**
- Payphone keypad: twelve keys, "Dial 1" … "Dial #", reach 0.96 m (`payphone.js:202-216`). Each press sounds a tone and shows the digits so far; `*` clears; `#` or a tenth digit ends the call. The last four digits are matched: 0107 (the tabs on Sal's flyer) gives "A recording clicks on. 'Sal here. Try me at the pier after six.'"; 0141 (Manny's room slip) "'It's the single room, up three flights. I'll hold it for Mr Ortiz till seven.'"; 0169 (the Marmalade poster) "A can lid rattles. Someone whispers, 'She's home.'"; 1953 (the phone's own number) "'Hudson line. Test complete.' A train passes in the background." Anything else: "A hollow ring. The line clicks off." (`payphone.js:158-163`).
- Sal's taxi meter: "Check meter", aimed at the kerb-side flank of the cab at about (3.43, 1.0, -4.41), reach 1.37 m (`livery.js:330-336`). Prints a receipt strip ("8 G 4 7 / 29 OCT / 15:55 / CASH / 16:12 / CHARLES / UNIT 37B") and the line "Last paid trip at 3:55. The meter's been running since the 4:12 take on Charles."
- Bicycle bell: "Ring bike bell" (`curios.js:199-216`); the lever flicks and a bell sounds.
- Manny's chess puzzle (`pier-match.js:149-246`): "Move knight" ("'A fine knight,' Manny says. 'Can't get there in one, though.'"), "Move king" ("'Your king's safe. Look for a line to mine.'"), "Move rook" and then any of the fourteen squares on its file and rank ("'e4? Then I get another move.'"; on e8, the rook slides up the board and "'Mate. Took Sal two tries.' Manny grins. 'We played down on Pier 46.'"), and "Reset puzzle". Walking up to him produces the caption "'White to move. Mate in one.' Manny nods at the board by his feet." (`sidewalk.js:173-180`). He is the only figure in the game who answers anything.
- Intercoms on the eight shopfronts (section 1).
- Climbing, 7 cm or smaller: pull-ups onto the newsstand counter (y 0.92, `kiosk.js:532`), the phone shelf (y 0.97, `payphone.js:230`) and the three café tables. The hollow lamp post at (1.11, -5.81): a visitor under 7.1 cm standing in the base rides the ladder to a lip under the lantern at y 4.11 (`climb.js:60-75`, `curb.js:28`). Under the wagon the unwound film is a real surface for a visitor of 7 cm or less, a strip to walk along whose first curl stands 2 cm high (`street-secrets.js:132`, `perches.js:194-208`); the rubber bands in tree pit 5 have their thickness underfoot (`october.js:352`).
- Ways down: the missing vault light at (12.83, 9.87), "Descend through glass" at 7 cm or smaller, a 55-rung wire ladder to the bakery cellar at y -2.68 (`subgrade.js`); the three grates, "Descend the grate" at 7 cm or smaller within 0.22 m, to the closed Hudson–Perry platform at y -5.52 (`survey.js:69-117`).
- Thirteen street hides at 7 cm (`street.js:33-47`): seven tree pits, the pumpkin crate, the vault lights, under three cars, the spilled letters. Seventeen more in `main.js:81-116`. At full size: near the coffee tables (-2.82, -8.14), beside Sal's cab, across from the market (12.06, 4.83), by the newsstand (13.54, -2.52), near the Perry corner (-0.03, -14.25), beside the red coupe. At 34 cm: by the café chairs (-2.34, -4.57), behind the grocer's chalkboard (-2.82, 2.86), by the bicycle wheel (0.28, 3.79), by the cab's rear wheel, near the newsstand (12.4, -0.28), by the east hydrant. At 7 cm: in the café planter among the mushrooms (-3.05, -6.57), under the newspaper rack (13.26, -0.91), under Sal's cab by the engine, by the last café chair (-1.65, -11.73), under the uptown cab.

**Small-scale places**
- Inside the payphone's coin return (`payphone.js:38-122`): a chute behind the half-open flap sized so that "the 7 cm head clears the shelf, only the 8 mm head clears the lip and the baffle". Inside: a subway token, a dime, a cent and one more coin, an amber pilot lamp and a slip "If you can read this, try the third grate at :54 past the minute." (the express passes under the grate at (2.146, 6.15) at :54 of every minute, `survey.js:129-136`). This is the one place on the street where a note sends the small visitor somewhere that pays off.
- Inside the lamp post at (1.11, -5.81) (`municipal.js:149-317`): a canted handhole door, three cloth-covered conductors on porcelain insulators, a 74-step bronze spiral ladder, a pilot lamp, a brass tag "E. MORALES / OCT 1953 / HUDSON LINE OK". The top is a bare lip under the lantern with a view and nothing on it.
- The eight tree pits at 7 cm and below: the snail garden is a built landscape (bridge, creek, stepping stones, lamps); the other seven are one prop each on the same bed of mulch and grass.
- Under the cars: three have something (pearls, film, oil pan), six have only the modelled underbody.
- The bluestone flag: an ant road at 8 mm.
- Paving joints: within 3 m of an eye lower than 0.56 m, pebbles, chips and clover appear in the joints (`grains.js:9-113`). Within 12.5 mm of the ground, about half of all 10 cm cells show one find: on stone an ants' nest with six ants, a scatter of seed husks or a single black seed; on asphalt a tyre shaving (`ground-life.js:111-504`).
- Kerb: a 12 cm cliff with the gutter finds at its foot. The bottle cap, the cufflink and the token are furniture-sized at 8 mm and nothing happens at any of them.

**Dull or empty**
- The street has plenty to read and four things to work (phone, meter, bell, chess). Everything else on this list is a casting. A visitor who tries the car doors, the mailbox, the hydrant, the newsstand and the clock gets no answer from any of them.
- Nine cars modelled down to the drain plug, sealed. No door opens, no boot, no glovebox, nothing to climb into at 7 cm, although the interiors hold the best clue objects on the street (Sal's cap and licence, the pearl, the film case). Two coupes carry the same bag of scallions.
- Seven people for a whole block at five in the evening, three of them fixed in place, none of whom says anything. Nobody is in the newsstand, at the phone, in a car, at the film set or looking for Sal. Hopscotch and chalk with no child; a "dog stopped at the iron plug" in the hints and no dog.
- Nothing arrives or leaves. No car, cyclist or delivery moves on Hudson; the only traffic is the unreachable loop on the cross streets.
- Pigeons are statues with a sound effect.
- The two inner rows of flags are bare for most of the block. In front of Lenox Books and Brass & Bell (z -23 … -13) the two sidewalks together hold three lamps, a pay station, a clock, a stripped frame and two trees. There is no bench and no litter basket on the block (the only baskets are scenery beyond the crossings, `skyline.js:484`).
- Seven lamp posts, both hydrants, three manholes, five valve caps, the clock post and the mailbox are closed. Each is an obvious lid on something; only one post has an inside.
- The closed subway station has no trace at street level beyond three anonymous grates and a rumble under the road once a minute. The pointers to it are a slip inside the phone, the phone's own number, a magazine cover and the tag inside the lamp post.
- The paper trail is dense and well written (bills, mail, Gazette, receipts, tickets, slips), and it is all flat and fixed. A tab cannot be torn, a letter cannot be picked up or delivered, the reward notices (cufflink, green wallet, Marmalade) cannot be claimed although the cufflink is lying in the gutter.
- The phone's four answers end there: "try me at the pier after six" and "I'll hold it till seven" change nothing in the world.
- Seven of the eight tree pits are the same bed with one prop and nothing to do. The web has a spider and no hide, fly or thread to climb.

## 11. The Perry and Charles ends (world frame)

**Built by**: `ends.js:204-219` `ends()` with `barricade()` 36-76, `signboard()` 77-97, `worksite()` 98-119, `cases()` 120-154, `shoot()` 155-203, `crosstown()` 10-35; cross-street houses `neighbors.js`; avenue beyond the crossings `skyline.js`, `horizon.js`; signals, crosswalks, cross traffic and the flock `crossings.js:7-224`, `street-furniture.js:377-454`; kerb ramps `street-furniture.js:320-376`, `curb.js:30-38`; side walls of the four corner buildings `returns.js:13-190`. Manny's corner: `sidewalk.js:181-284`.

**Layout**
- Both ends are closed from wall to wall by concrete jersey barriers 0.78 m high, built with `wall()`: north at z -22.71 (orange and white, an amber flasher on every other unit), south at z 16.75 (blue-green, lettered "HUDSON • LOCATION UNIT"). Ten units at each end: three on each sidewalk, four across the road. Timber cribbing levels them at the kerb ramps. Nothing beyond z -23.8 or 17.5 is given fine collision (`contact.js:61`). The visitor cannot leave the block at any size, and the barriers have no gap at ground level for a small visitor.
- One unit is left out at the Charles end, on the west sidewalk at x -2.17 … -0.25. Manny sits in the gap and an invisible wall closes it (`sidewalk.js:248`).
- Reachable ground at the Perry end (z -22.7 … -19): the last tree pit with the web, two lamps, the silver wagon, the sidewalk clock. Reachable at the Charles end (z 14 … 16.7): Manny and his board (west), the mailbox, two single flight cases and a stack of three (east), two film lights.
- Cross streets: Perry's centre line is z -27.6, Charles's z 21.7, each roadway 7.26 m wide, 5 to 9 m beyond the barriers.

**Contents: Perry end**
- On the barrier in the road at (8.17, -22.65): signboard "WATER MAIN WORK / ROAD CLOSED" (`ends.js:118`).
- Beyond the barrier, out of reach (`ends.js:98-117`): three rust-red lengths of water main lying at x 1.75 … 3.11, z -24.4, each with three iron bands; two orange-and-white steam stacks 2.1 m tall at (-2.14, -23.42) and (11.97, -23.42), steaming; seven traffic cones in a row at z -23.8, x 4.4 … 11.5.
- Related paper inside the block: the lamp-post bill "CURB NOTICE / KEEP THE MAIN CLEAR / PERRY STREET CREW" at (1.11, -14.77) and "Night Fare / BACKGROUND CALL 5 PM / Enter from Charles" at (10.26, -20.49).

**Contents: Charles end**
- On the barrier in the road at (5.60, 16.69): signboard "QUIET • ROLLING / NIGHT FARE" (`ends.js:156`).
- East sidewalk (`ends.js:120-178`): flight cases 0.97 × 0.61 × 0.46 m with aluminium edging and two latches each. A stack of three at (13.58, 15.98) labelled, bottom to top, "C • 05 / PRIME SET", "B • 02 / BATTERIES", "A • 11 / CAMERA" (the top one dark red); singles at (12.46, 15.96) and (12.50, 15.22), both labelled "C • 05 / PRIME SET". On the last one, at y 0.46, a clapper slate: "NIGHT FARE / 16 MM / SCENE 37B TAKE 6 / SAL LEAVES THE METER ON".
- Two film lights on tripod stands 2.8 m tall, lit, with barn doors and eight turns of coiled cable at the foot: (-2.52, 15.63) beside Manny and (11.35, 15.63) (`ends.js:179-201`).
- Manny Ortiz and the chess puzzle (section 10).
- Mailbox at (10.38, 14.05), hopscotch at (13.17, 12.9) (section 10).

**Beyond the barriers** (scenery; none of it can be reached)
- At each crossing: signal masts at x 0.3 and 10.95 with street-name blades ("Perry St" or "Charles St", "Hudson St"), pedestrian heads and red signals; crosswalk bars; a stop line.
- Nine cars loop along each cross street, five one way at 6.5 m/s and four the other at 6.8 m/s (`crossings.js:7-156`). They are the only moving vehicles in the game.
- Row houses with stoops, railings and street trees along Perry and Charles (`neighbors.js:184-313`), including the clapboard house "121 Charles" behind a locked gate.
- Hudson continues past each crossing with parked cars, lamps, litter baskets with bundled papers and sixteen painted shopfronts (MONTROSE BAKERY, ORCHARD HARDWARE, PERLA TRATTORIA, FULTON OPTICAL, PAPER & INK, HARBOR CLEANERS, VILLAGE ANTIQUES, BROOME FLORAL, PETIT DÉJEUNER, SANTOS FRAMING, DOROTHY'S PIES, EDWARDS PHARMACY, BOULEVARD PRINT, M. TSUI • TAILOR, THE LAST WORD, PRIMROSE WINES) and the "WHITE HORSE TAVERN" (`skyline.js:1-529`); towers, water tanks and distant landmarks behind (`horizon.js`).
- Side walls of 44 and 45 (facing Charles, z 17) and of 50 and 51 (facing Perry, z -23), outside the barriers (`returns.js:80-190`): painted-over double doors lettered "RECEIVING • 44" (45, 50, 51); a latticed grille 2.9 × 1.8 m over a ground-floor window; blinds in the side windows of three floors; a drainpipe; faded wall advertisements "O'SHEA'S / DRY GOODS" (44), "RUGGIERO / BREAD • CAKES" (45), "DRUGS / SODA — CIGARS" (50), "A. AUERBACH / WATCHES • CLOCKS" (51), which match the mosaic thresholds; and on 44 and 51 a three-level fire escape with ladders. These walls are seen only from the corner flats' side windows and from the roofs.

**Tried, does nothing**
- Barriers: cannot be climbed, moved or squeezed past. Flashers blink on their own.
- Flight cases: latches and lids are fixed; "CAMERA", "BATTERIES" and "PRIME SET" open on nothing. The slate's clapper does not clap.
- Film lights: lit and fixed. No switch, no dimmer, the barn doors do not move, the cable goes nowhere (there is no generator or distribution box).
- Signboards. Cones, pipes and stacks (out of reach).
- "RECEIVING" doors and the side fire escapes (out of reach, and painted shut).

**Responds**
- Manny's puzzle and greeting (section 10). Nothing else at either end.

**Small-scale places**
- None. There is no crack under a barrier, no pipe to walk into (the three mains lie outside the barrier), no case left ajar. The 8 mm visitor meets the same wall as the 1.75 m one.

**Dull or empty**
- The Perry end is a wall with a signboard. The water-main works that close the street are three pipes and seven cones placed just out of reach; there is no trench, no plate, no pump, no worker, no tool inside the block. The "Perry Street crew" of the handbill does not exist.
- The Charles end is a film location with no film crew: no camera, no dolly, no chair, no monitor, nobody. Take 6 of "Sal leaves the meter on" is the premise of the whole game and the set that explains it is five closed boxes and two lamps. The background call "5 PM, enter from Charles" is now (17:05) and nobody has come.
- Two of the three case labels are repeated on the single cases.
- Everything with life in it (moving cars, lit windows, the tavern, sixteen shop names, 121 Charles) is on the far side and flat. A visitor at the barrier can see a more varied street than the one they are allowed to walk on.
- The side walls carry the best historical signage on the block (four ghost advertisements matching the four corner thresholds) and cannot be seen from the street at all.

## 12. The eight back yards

**Frame**: the shop frame carried on behind the building: x across the lot (-5 … 5, same sense as in the shop), z = minus the distance behind the shopfront. The building's rear wall is at z = -11 and the yard's back wall at z = -17.96, so every yard is 10 × 6.96 m. West yards: world x = -4 + z (so -15 … -21.96), world z = centre - x. East yards: world x = 15.35 - z (26.35 … 33.31), world z = centre + x. `geography.js:22-24`, `yards.js:326-338`.

**Built by**: `facades.js:472-478` calls `yards.js:326-338` `backyard(id)`: `back()` 117-180 (rear wall, sashes, drainpipe, painted rules), `rearExit()` 34-98 (the door), `facing()` 272-325 (the row of houses behind), `pavers()` 227-268 (flags and back wall), `fence()` 185-226, `binBay()` `street-furniture.js:491-593`, then `court-life.js:759-840` `courtyard(id)`, which calls `patio.js:330-337` and the per-yard pieces listed below. Plants: `vines.js:74-186`. Washing: `drying.js:120-149`. The dig behind 44: `archaeology.js:16-25`, `385-495`, `dig.js:4-75`, `shellbank.js:98-251`. The cat: `tabby.js:173-428`. Yard hides: `beyond.js:6-12`.

### Common to all eight

- **Way in**: one door from the stair hall, in the rear wall at x = -4.15 (44), 4.00 (45), 3.70 (46), -3.06 (47), 2.52 (48), 4.13 (49), -3.82 (50), -3.61 (51) (`geography.js:67`). A half-glazed leaf 1.01 m wide in a 1.07 m opening with a brass knob on each face, a slate step, and a caged lamp glowing beside it at y 1.9 (`yards.js:39-97`).
- **Only two of the eight doors are open** (`geography.js:68`): 45 Tiny Town and 48 Village Coffee, where the leaf is swung out at a right angle and fixed. The other six are shut, fixed, and carry a painted tin sign at y 1.52 on the yard face: 44 "KEEP LATCHED", 46 "SORT GLASS", 47 "BACK YARD", 49 "STILL HOT", 50 "NO SMOKING", 51 "MIND THE CAT" (`yards.js:65-89`). No door moves.
- The shut leaves stop short of the step: 9.6 cm (44), 14.6 cm (46), 13.4 cm (47), 8.5 cm (49), 10.2 cm (50), 20.4 cm (51) (`yards.js:32`, `48-52`). A visitor of 7 cm or 8 mm walks under; a 34 cm or 1.75 m visitor cannot get into those six yards at all.
- **Between yards**: board fences 1.75 … 1.88 m high on the party lines, 44 planks each (`yards.js:185-226`). In each fence the planks stop 14.6 cm above the ground for a width of about 0.6 m, at z = -12.86 (44|46), -15.25 (46|48), -14.05 (48|50) on the west side and -15.93 (45|47), -12.86 (47|49), -15.25 (49|51) on the east (`yards.js:184`, `202`). So at 7 cm the four yards of one side are one continuous run; there is no way between them at larger sizes and no way from one side of the street to the other. The outer sides of the four corner yards are brick walls 2.4 m high.
- **Back wall**: brick, 2.1 m, stone coping, at z = -17.96 (`yards.js:256-267`). Behind 46, 47, 48 and 49 the back of another row of houses rises beyond it: flat blocks 12 or 15 m tall with 12 to 15 windows each, a few lit with a blind and a chair-back, fire escapes with ladders and flower pots (`yards.js:272-325`). Scenery only.
- **Rear wall of the building**: brick to the roof at 13.55 m, one or two sash windows per upper floor (the stair-hall windows; fixed, `yards.js:99-114`), a drainpipe at x = ±4.75 (verdigris green at 51). Painted on the wall at y 2.17: "NO BALL PLAYING" at 45 (x -1.57) and "PLEASE CLOSE GATE" at 50 (x 1.90) (`yards.js:164-179`).
- **Bin bay** against the rear wall, centre z -11.75, 1.2 m wide, at x = -2.53 (44), 2.97 (45), -2.66 (46), 1.86 (47), 1.11 (48), -2.71 (49), 2.60 (50), -2.45 (51): two slatted sides and a slatted gate holding a black wheeled "NYC Bin" 0.94 m tall and a brown "FOOD SCRAPS" bin 0.74 m tall, each stencilled "44 HUDSON" etc. (`street-furniture.js:491-593`). Lids, wheels and gate are fixed.
- **Ground**: 11 to 18 flags across by 8 to 13 deep, a different stone colour per yard (`yards.js:227-254`); 188 dry leaves drifted against the back wall and the fences (`court-life.js:823-839`). Ivy on the back wall in most yards (`court-life.js:762-781`).

### 44 Side B (west, centre z 12). Door shut, "KEEP LATCHED"

- **Layout**: brick wall on the south (x -4.94), fence to 46 on the north (x 5). Washing line front to back, right of centre; the dig on the left at mid-depth; potting border at the back left; fern bed at the back right.
- **Contents**
  - Washing line 6.5 m long on two iron posts 3.75 m tall with pulleys, running front to back at x 1.37, z -11.3 … -17.8: two striped shirts and a red check tablecloth 2 × 1.2 m, each with wooden pegs (`court-life.js:784-788`, `drying.js:120-149`).
  - A black folding chair at (-0.04, -14.93) (`court-life.js:789`).
  - The dig (`dig.js:4-11`, `archaeology.js:385-495`): one flag lifted at (-3.64, -14.94), leaving a pit 0.68 × 0.71 m and 0.30 m deep with a spoil slope down one side. In its faces: three strata (topsoil, a pale ash and lime band, dark fill) with hanging rootlets; seven header bricks of a curved shaft lining with lime in the joints (`shellbank.js:98-173`); an oyster valve with four growth layers (`shellbank.js:7-97`); a sherd of blue willow-pattern transferware and nine rim crumbs (`archaeology.js:266-347`); half a bone toothbrush handle with its empty tuft holes; a bisque doll's leg with a painted boot, broken at the knee; a banded clay marble; a length of clay pipe stem (`archaeology.js:439-492`). On the floor a film of rainwater with 27 springtails, four of which jump every 2.8 s, and nine worm casts (`shellbank.js:176-251`).
  - Potting border at (-2.43, -16.45), 1.78 × 0.87 m, brick-edged, two potted plants (`court-life.js:507-521`). On the flags along its front edge, finds washed and set out (`archaeology.js:61-265`): an aqua druggist's bottle 17 cm tall embossed "H.STERN / N.Y." in raised glass letters, two umbrella ink bottles (green and cobalt), a stoneware bottle 23 cm tall with soil still on it, a clay pipe with its bowl, a sieve resting on a flattened sack "CATSKILL GRAIN / 50 LB • FEED" with a heap of screened soil, and a trowel. The code comment says the border "opened an old privy layer".
  - Fern bed 2.8 m long at (2.99, -17.38) (`court-life.js:575-585`, `790`).
- **Tried, does nothing**: every find (nothing can be picked up, turned or pocketed); sieve and trowel; the washing (cannot be taken down, the line does not run on its pulleys); the chair; bins; the door.
- **Responds**: the pit is real ground for a visitor of 7 cm or less, entered by the spoil slope and stepping over individual clods (`dig.js:42-75`); full-size and 34 cm visitors are kept out of it. The feed sack has thickness underfoot (`paper.js` `sheet`). No touch, no hide.
- **Small-scale**: the pit is the best small place in any yard: at 8 mm a quarry 85 body-lengths across with a brick wall, an oyster shell 13 body-lengths long and live springtails. The bottles on the border are the size of towers and the raised letters on the druggist's bottle are legible only from beside it.
- **Dull or empty**: nobody is digging and nothing says who is. The finds point at the block's past (a druggist, a child, a kitchen, a well) and connect to nothing: the mosaic "O'SHEA DRY GOODS" and the wall sign on this building are about a different trade, and "DRUGS ✦ SODA" is at 50. The centre and the whole north half of the yard are bare flags. The record shop has left no trace out here: no crates, no speaker carcass, no chair anyone sits in.

### 45 Tiny Town (east, centre z 12). Door open

- **Layout**: fence to 47 on the north (x -5), brick wall on the south (x 4.94). Back wall painted cream. Rocket at the front right, bicycle and chalk at the back, a chalk lane from the back wall to the door.
- **Contents**
  - "Rocket" at (3.62, -13.02) (`patio.js:219-254`): a shipping pallet 1.2 × 1.13 m as a launch pad, two white posts with side boards, a picket backboard with a red rail, a board lettered "MISSION 3 / O T I S TO MARS / Crew needed!", and a stick with an orange flag at y 1.64.
  - Child's red bicycle with stabilisers, standing at (-1.61, -17.23): cream saddle, brass bell, four streamers on each grip, one stabiliser bent loose (`court-life.js:114-185`). Hide ("By the bicycle behind Tiny Town", 34 cm).
  - Chalk on the flags (`court-life.js:70-112`, `187-200`): a pink start line at z -16.68 with five chalked letters, an arrow, a yellow sun with eleven rays and a face at (0.52, -16.01), a worn stub of pink chalk with its dust at (-0.82, -16.74), and two wavy lane lines running 4.7 m from the start to a zigzag finish by the rear wall of the building at x 0.8 … 1.7, z -12.
  - White trellis 3 m wide on the back wall at x 2.22; fern bed 3.75 m long at (2.32, -17.43); a potted shrub 1.3 m tall at (-3.62, -16.80).
- **Tried, does nothing**: the bicycle (its bell is modelled and, unlike the one on the street, has no touch; wheels and pedals fixed); the chalk stub (draws nothing); the rocket (nothing to sit in, pull or launch; the flag does not move); the trellis (not climbable).
- **Responds**: the hide. Nothing else.
- **Small-scale**: none built. The pallet's slats have 9 cm of dark space under them, closed by a collision box (`patio.js:223`).
- **Dull or empty**: the liveliest idea in the yards (a child's first ride, a Mars mission for the cat next door but three) and no child, no helmet, no toy, no crew. Nothing from the toy shop has come outside. The south half of the yard is empty flags.

### 46 Hudson Market (west, centre z 2). Door shut, "SORT GLASS"

- **Layout**: fences on both sides. Cold frame front left, raised bed along the back, rain barrel back right.
- **Contents**
  - Cold frame at (-2.99, -14.02), turned 28°, 2.2 × 1.34 m, built from old storm windows: 21 clay pots of seedlings in three rows, two glazed lids, the left one propped open on a stick (`patio.js:82-147`).
  - Raised bed 3.04 × 0.94 m, 0.47 m high, at (0.33, -16.95): five wire tomato cages with spent plants and seed-packet stakes "BLACK KRIM", "TINY TIM", "LEMON BOY", "COSTOLUTO", "RED PEAR" (`court-life.js:586-641`).
  - Rain barrel at (2.40, -15.82): a teal steel drum 1.22 m tall with four hoops and a brass tap with a red handwheel (`court-life.js:642-659`).
  - Potted shrub at (-2.40, -16.65).
- **Tried, does nothing**: the tap; the cold-frame lids; the cages; the bins. The door sign says "SORT GLASS" and there is no glass, crate or bottle bank out here.
- **Responds**: nothing. No hide.
- **Small-scale**: none built. The cold frame is a collision box (`patio.js:145`), so the pots under the open lid cannot be walked among.
- **Dull or empty**: a grocer's yard with no crates, no pallets, no produce boxes, no hand truck, no scale, no hose. Three garden props against the walls and 40 m² of bare flags.

### 47 Luca's (east, centre z 2). Door shut, "BACK YARD"

- **Layout**: fences on both sides. An air shaft runs back from the rear wall at the right (x 3.1 … 4.9, z -11.1 … -15). The wrapped fig stands at the back right, the stepladder in the middle of the back, a fern bed at the back left.
- **Contents**
  - Fig tree wrapped for winter at (1.96, -16.43) on a 2.2 × 1.85 m bed (`court-life.js:314-420`): three stems, five burlap wraps tied with twine, a collar of 19 old boards bound with three turns of rope, an upturned blue bucket on top at y 2.54, four ferns, and a stake with a board "FICO NERO • AVELLINO / Ferrara 1899 / third cutting" at y 0.73.
  - Wooden stepladder 1.9 m tall at (0.56, -16.15), five treads, with a ball of garden twine on its top and the loose end hanging ("not quite enough to finish") (`court-life.js:421-444`).
  - Air shaft (`court-life.js:701-757`): two brick walls 13.5 m high, 1.57 m apart, 3.5 and 3.9 m long, open toward the yard and to the sky. Four windows up each side, the lowest on the right lit. On that window's sill (y 0.91): a small pot plant and a wooden radio 32 cm wide with a dial "89 92 97 104 / T U N E • F M" and a brass knob on top. On the ground: a blue aerogramme lying open at (4.32, -13.32), "18 April 1971 / Luigi — the figs took! Both cuttings. I have them in the blue pot near the stove. Save two slips for me. Love, Ida", with a brass curtain ring and a bead on its corner (`shaft.js:8-99`); a tinplate wind-up milk van 12.5 cm long at (3.64, -12.74), "LUTZ'S DAIRY / MILK BUTTER CREAM / 46", rusted, key in its side, rear doors standing open on a crate of five bottles, a blue marble and eight matchsticks beside it (`shaft.js:145-262`); a grey striped sock with its clothes peg at (3.63, -13.78).
  - Fern bed 4 m long at (-2.15, -17.33).
- **Tried, does nothing**: the stepladder (cannot be climbed); the twine; the radio (no touch, no sound); the van (key does not turn, wheels do not roll, the doors are fixed open and the body is one collision box, `shaft.js:235`); the aerogramme (readable, not liftable); the fig's wrapping.
- **Responds**: hide "In the narrow brick shaft behind Luca's" at (3.79, -13.49), set for the 7 cm visitor, who gets in under the door. The aerogramme has paper thickness underfoot.
- **Small-scale**: the shaft floor is laid out for 7 cm: letter, van, marble, sock. At 8 mm the van is a bus with an open back and a cargo that cannot be entered.
- **Dull or empty**: this is the yard with a story (Ferrara the barber's fig of 1899, Ida's cuttings of 1971, the dairy at 46 whose name is under the grocer's threshold) and every piece of it is a still life. A pizzeria's yard has no flour sacks, tomato tins, wood for the oven, empty crates or back-door stool. The middle of the yard is bare.

### 48 Village Coffee (west, centre z -8). Door open

- **Layout**: fences on both sides. A pergola covers the back two-thirds (posts at x ±3.8, z -13.49 and -17.46). Tree at the back left. Fern bed against the rear wall of the building.
- **Contents**
  - Pergola 2.9 m high: four posts on slate pads, two side beams, eight rafters, vine with autumn leaves on every other rafter, ivy up the back posts (`patio.js:162-216`). Two strings of bulbs, 13 and 16 lamps, one dead bulb on each (`patio.js:148-161`, `198-199`). Two last bunches of grapes hanging at x -1.54 and -1.77, y 2.75, z -15.83.
  - Tree of heaven at (-2.79, -17.41): trunk to 3.5 m, seven boughs to 6.7 m, yellowing leaflets (`court-life.js:446-506`).
  - Five folding chairs, folded and leaning in a row on the back wall at x 0.06 … 2.40, z -17.53 (`court-life.js:808-809`). A potted shrub at (-3.06, -16.16). Fern bed 2.75 m long at (-1.17, -11.69).
- **Tried, does nothing**: the chairs (cannot be unfolded or moved); the lamp strings (no switch; the dead bulbs stay dead); the grapes (out of reach and fixed).
- **Responds**: hide "In the grape arbor behind Village Coffee" at (-1.01, -14.78), full size. Nothing else.
- **Small-scale**: none.
- **Dull or empty**: the one yard a full-size visitor is most likely to walk into, straight through the café, and it is put away for winter: 30 m² of empty flags under a pergola, chairs stacked, no table, no cup, no ashtray, no crate of milk bottles, nobody on a break (the smoker is out on the street). The grapes are the only detail and they are overhead.

### 49 The Night Owl (east, centre z -8). Door shut, "STILL HOT"

- **Layout**: fences on both sides. Bar at the back right, grill at the back left, two chairs between.
- **Contents**
  - Outdoor bar at (2.34, -16.91): a green boarded counter 1.98 × 0.57 m, 0.88 high, under a slatted lean-to roof on two posts, with a board "STAFF MEAL • 4:15"; on the top five green bottles and a tall steel shaker or flask (`patio.js:255-286`).
  - Kettle grill on a wheeled stand under a cinched grey cover at (-2.02, -16.18) (`court-life.js:661-697`).
  - Two folding chairs, green at (-0.61, -15.84) and red at (1.72, -15.33).
- **Tried, does nothing**: bottles, shaker, grill cover, chairs. "STILL HOT" on the door and nothing here is hot: no smoke, no glow, no pan.
- **Responds**: nothing. No hide.
- **Small-scale**: none. The counter is a solid block; nothing behind or under it.
- **Dull or empty**: the staff meal was fifty minutes ago and has left no plate, glass, cigarette end or person. A jazz club's yard with no instrument case, keg, crate of empties or back-door conversation. No ivy, no bed: the barest yard of the eight.

### 50 Lenox Books (west, centre z -18). Door shut, "NO SMOKING"

- **Layout**: fence to 48 on the south (x -5), brick wall on the north. Back wall painted ochre. Birch at the back left, fern bed along the back, one chair.
- **Contents**: a clump of three white birch stems with yellow leaves at (-2.73, -17.43) (`patio.js:13-80`); a cream folding chair at (1.42, -14.18); fern bed 3.5 m long at (-0.10, -17.36); a potted shrub at (2.89, -16.82); ivy at the back right. "PLEASE CLOSE GATE" is painted on the building and there is no gate.
- **Tried, does nothing**: the chair. There is nothing else to try.
- **Responds**: nothing. No hide.
- **Small-scale**: none.
- **Dull or empty**: a bookshop's yard with one empty chair and no book, cup, box of returns or reading lamp. Four generic plants. This yard and the Night Owl's could be swapped without anyone noticing.

### 51 Brass & Bell (east, centre z -18). Door shut, "MIND THE CAT"

- **Layout**: brick wall on the north (x -4.94), fence to 49 on the south. Fountain front left, the cat and his shelter at the back right, fern bed at the back left.
- **Contents**
  - Fountain at (-2.49, -14.78): three stone tiers to 1.5 m with a brass ball on top, thin streams and four falling drops that loop five times a second (`patio.js:288-329`; the code calls it a copy of a 1906 finial).
  - Otis, a tabby tom with a clipped left ear, sitting 0.32 m tall at (1.03, -16.63) (`court-life.js:524`, `tabby.js:173-428`). His head sways slowly and his tail twitches.
  - Feeding shelter at (2.13, -17.51): a teal board roof 1.29 × 0.79 m on two side boards 0.4 m high, under it a cream bowl of kibble and a green bowl of water, on top a note held down by a pebble: "THURS / 4:30 / Otis ate. Water changed. / Back at 8. — A." (`court-life.js:525-573`).
  - Fern bed 3.1 m long at (-2.51, -17.40); ivy at the back left.
- **Tried, does nothing**: the fountain (no tap, basin water is a flat disc); the bowls; the note.
- **Responds**: Otis turns his head and eyes to follow a visitor who is within 2 m, in front of him, and whose eyes are lower than 0.3 m, and his tail flicks harder (`tabby.js:242-262`, `400-407`). So he reacts to the 7 cm and 8 mm visitor, who are the only ones who can get into this yard, and never to anyone he could be picked up by. He cannot be touched and does not move from the spot. No hide.
- **Small-scale**: under the shelter roof there is 0.4 m of headroom with the two bowls: a room at 7 cm. The 20 cm gap under this yard's door, the largest of the six, is the cat's way in and out.
- **Dull or empty**: the best-furnished yard for its size and still two props and a cat. The watchmaker has left nothing here (no bench by the fountain, no cuttings of brass, no sundial). Otis is named on the rocket at 45 and by the feeder's note and nowhere else at ground level; "A." is not identified. A clipping upstairs (`homes/hall.js:531`, outside this inventory) says the stolen repeater went missing "after delivery through rear of 51 Hudson", which is this yard's door, and nothing here refers to it.

### All eight: what responds and what is thin

- **Responds**: three hides (45 at 34 cm, 47 at 7 cm, 48 at full size); the pit at 44 as terrain for small visitors; Otis's gaze. There is no `touch` in any yard, no handhold or ledge, nothing to climb, and no way down: none of the eight yards has a cellar door, grating, drain you can enter or coal hole.
- **Thin**:
  - Six of the eight yards do not exist for a full-size visitor. The door is shut and does not answer a push. A visitor who has learned that doors on this block never move will not guess that 7 cm is the way in.
  - Each yard is one or two set pieces pushed against a wall, on 70 m² of flags with nothing in the middle. The same five-fern bed appears in six yards, the same potted shrub in four, the same folding chair in four.
  - Only 44, 45, 47 and 51 have anything that is about somebody. 46, 48, 49 and 50 are generic gardens with no trace of the shop in front of them.
  - Every yard is uninhabited. The washing, the staff meal, the chalk lap, the feeding note and the dig all imply someone who left a minute ago; nobody is ever there, and nothing changes with the clock.
  - The party-fence gaps are a good idea with nothing built on it: no worn track, no dropped thing in a gap, nothing on the far side that rewards going through.
  - The rear windows are blank glass. Nothing can be seen in, and nothing looks out.

## 13. The eight roofs

**Frame**: the shop frame lifted to the roof membrane: x across the lot (-5 … 5), z = minus the distance back from the street wall, y measured up from the roof surface, which is at world y 13.55 (`facades.js:472-475`, `geography.js:8-10`). West roofs: world x = -4 + z, world z = centre - x. East roofs: world x = 15.35 - z, world z = centre + x.

**Built by**: `facades.js:448-479` `facade(id)` (deck at 470-471, `pitched()` 344-447 for the two slate roofs); `headhouse.js:265-280` `headhouse(id)` with `exteriorDoor()` 11-140 (stair bulkhead and roof door), `streetEdge()` 141-211 (parapets, guard rails, party walls and their gaps), `chimney()` 212-226, `turbine()` 227-263; `towers.js:321-356` `rooftopWorks(id)` with `tower()` 95-237 (water tanks), `turret()` 238-284 and `skylight()` 294-320 (both at 51); `high-life.js:239-286` `roofLife(id)`; `loft.js:325-356` (46); `roof-night.js:172-212` (50); `roof-craft.js:59-202` (slate at 48, glass at 51); `lint.js:166-227` (nest at 51); `drains.js:12-206` (roof drains, tank plates, aerial); `moss.js:52-96`; `bitumen.js:9-18`, `104-130`; `ballooning.js:33-84`; `eaves.js:6-79` (tank table, where a visitor may walk); roof pigeons `pigeons.js:150-153`; ladders `climb.js:8-14`; roof hides `beyond.js:5-13`; roof sounds `sound.js:148`, `173-184`, `195-198`.

### Common to all eight

- **Way up**: the stairs. Every stair ends in a brick or metal-clad bulkhead standing on the back 3 m of the roof (z -7.94 … -11.04), 2.5 to 3.1 m high. Its door is in the face toward the street at x = 0.85 (44), -0.33 (45), -1.10 (46), 1.38 (47), -0.43 (48), -0.79 (49), 1.11 (50), -1.23 (51) (`geography.js:72`). **All eight roof doors are open**: the steel leaf is folded flat against the outside wall beside the opening "on a wall hook", with a kick plate, four hinges, a brass lever handle and a plate "44 HUDSON / STAIR W" (E on the east side) (`headhouse.js:61-97`). "ROOF EXIT" in red over the opening on the inside; a caged lamp glows beside it outside. So every roof is reachable at full size, unlike the yards.
- **Along the row**: the party walls between neighbouring roofs are 0.37 m high to the top of the coping, with no rail, and stop every size (the most any visitor steps up is 0.16 m, `main.js:305`). Each is left out for 1.46 m at z -5.86 … -7.32, where nine boards are laid flush across the line (`headhouse.js:185-203`). Through these gaps a visitor of any size can walk the four roofs of one side of the street end to end from a single staircase. There is no way across the street at roof level.
- **Edges**: toward the street a brick parapet 0.23 to 0.92 m high with two rails at 1.00 and 1.10 m (`headhouse.js:144-160`, `180`); at the rear a 0.41 m parapet with the same rails; on the outer sides of the four corner buildings a 0.44 m parapet. The visitor can look over all of them and cannot leave the deck. The deck runs on past both sides of each bulkhead to the rear parapet, and from those two bays the visitor looks straight down into the yards, including the six that cannot be entered at full size.
- **Deck**: black tar with ten lapped seams, crazing, pooled water after the rain (`bitumen.js:19-100`). One cast-iron dome drain per roof at (2.62, -5.22) on 44, (-3.26, -4.86) 45, (-2.72, -4.64) 46, (3.51, -5.08) 47, (3.90, -5.47) 48, (-3.68, -4.94) 49, (-3.44, -5.08) 50, (3.86, -4.72) 51: a strainer 0.17 m high with 7 to 21 fallen leaves, a few grass blades, a fan of about 150 washed-out ballast pebbles and 125 cushions of moss, a few with spore capsules; six tar blisters nearby (`drains.js:12-99`, `moss.js:52-84`, `bitumen.js:104-116`).
- **Chimney**: one brick stack per roof with one to three clay pots, 1.1 to 2.4 m tall, at (3.94, -1.14) 44, (-4.12, -2.94) 45, (3.85, -4.55) 46, (-3.92, -3.84) 47, (-4.15, -5.32) 48, (4.38, -3.91) 49, (-4.08, -2.69) 50, (3.92, -1.16) 51 (`headhouse.js:268-278`). Spinning turbine ventilators on 44 and 47 at (-0.05, -1.08) and on 49 at (-3.34, -3.61) (`headhouse.js:227-263`, `279`).
- **Water tanks** on 44, 47 and 51 (`eaves.js:6-10`, `towers.js:95-237`): cedar staves, ten iron hoops with lugs, a conical cap, on four steel legs with cross straps; a feed and an overflow pipe down the middle, and on the feed, 0.9 m above the roof, a valve with a red handwheel and a spout. A plate 0.47 × 0.25 m on the back of each, halfway up the staves behind the ladder rungs (3.8, 5.2 and 3.6 m above the roof): "S. KAPLAN & SONS / CEDAR TANK CO. • NY / NO. 519 1976" (44), "NO. 630 1981" (47), "NO. 778 2007" (51) (`drains.js:100-127`). An iron ladder runs up the back of each tank and curls over the rim. The space between the legs is left open for a small visitor (`towers.js:120-121`); apart from the gossamer and ladybirds listed below there is a ring of dark grit on the tar under each tank and nothing else.
- **Front fire escapes** hang on the street faces of 44, 47, 49 and 51 (`facades.js:165-251`, `459`): a bar-grating balcony 5.4 × 1.2 m with a railing at each upper floor (4.3, 7.5 and 10.6 m above the sidewalk), a stair of 15 treads between balconies, a counterweighted drop ladder stowed at x -2.13 with its foot 4.0 m above the sidewalk, and from the top balcony a vertical ladder at x 2.31 whose stiles hook over the front parapet 0.9 m above the roof (at 49, over the foot of the mansard). Four potted plants in flower on the middle balcony of 44; a bicycle wheel on the middle balcony of 47. None of it has collision or a climb entry: the balconies cannot be stood on, the roof ladder cannot be gone down and the drop ladder cannot be pulled down.
- **Cornice** (seen from across the street or the opposite roofs, `facades.js:252-340`): a panel "THE CARMODY • 1888" on 44 and "THE FERRARA • 1899" on 47; a small clock in the cornice of 51, running on game time.
- **View**: the far side of the street, the yards below at the back, and painted skyline beyond (`skyline.js`, `horizon.js`). A boat horn sounds every 73 to 116 s while the visitor is at roof height (`sound.js:195-198`).

### 44 Side B, "The Carmody" (west, centre z 12)

- **Layout**: tank at the left, centre (-2.27, -3.02), radius 1.52, on 2.32 m legs, staves 3.03 m tall. Chimney and old aerial in the front right corner. Drain at the right rear. Everything else is open tar.
- **Contents**: the tank, with one strand of gossamer under it (`ballooning.js:64-66`); a 3.5 m television mast lashed to the chimney at (3.95, -1.51) with an eight-element aerial at the top (`towers.js:337-355`); a turbine ventilator; a tennis ball at (4.33, -1.63) and a red crown cap marked "2¢" at (3.77, -1.94) (`high-life.js:157-190`); louvres in the bulkhead wall.
- **Tried, does nothing**: the handwheel under the tank; the ball (cannot be kicked or picked up); the aerial; the ventilator.
- **Responds**: "Climb ladder" at the back of the tank (ladder foot at about (-2.27, -4.77)), any size, to a lookout 5.2 m above the roof, just under the rim (`climb.js:8-14`, `58-69`). The visitor stays on the rungs. The maker's plate is passed on the way up; there is no hatch, the cap cannot be stood on and nothing is at the top.
- **Small-scale**: the tank's sill beams are 6 cm steps (`eaves.js:30-35`); nothing is built under this tank.
- **Dull or empty**: about 75 m² of bare tar with a ball and a bottle cap in one corner. The tank is the obvious landmark and the climb ends at a view.

### 45 Tiny Town, "Ruggiero" (east, centre z 12)

- **Layout**: washing line across the roof near the front; basket in the middle right; chimney on the left.
- **Contents**: a line 7.1 m long at z -2.0, 2.2 m high, on two posts, carrying a pair of jeans, a flying-geese patchwork quilt 2.2 × 1.5 m, a striped towel and a shirt (`high-life.js:245-250`, `drying.js`). A cream laundry basket 0.61 × 0.37 m at (1.72, -3.53) holding seven folded towels, with a pillowcase trailing over the lip whose hem is stitched "F. Byrne" in red, and three sprung wooden pegs on the tar beside it (`high-life.js:30-143`).
- **Tried, does nothing**: the washing and the line's two pulleys (the line does not run; each hung piece is a collision block for a full-size visitor, and smaller visitors walk under); basket; pegs.
- **Responds**: hide "At the laundry basket on the roof at 45" at (1.91, -3.25), 7 cm.
- **Small-scale**: the stitched name is placed to be read from under the basket lip by a 7 cm visitor (`high-life.js:30-31`). The pegs are bench-sized at that scale.
- **Dull or empty**: one line and one basket. The toy shop's roof has nothing of a toy shop or a child on it, though the yard below is all chalk and rockets. Most of the deck is empty.

### 46 Hudson Market, "Hudson" (west, centre z 2)

- **Layout**: pigeon loft against the left parapet; a row of planter crates along the front and three more down the right; a duckboard path behind the front row; three poles carrying strings of lamps round the front and right; television aerial at the right rear.
- **Contents**
  - Pigeon loft at (-3.97, -2.61), 2.1 m long, 0.96 deep, 2.1 high, facing into the roof: slatted sides, zinc roof, six wire-fronted traps in two rows with brass catches, the upper right one open with a landing board at (-3.29, -3.25), 1.3 m up, and a board "WEST VILLAGE • HOMING CLUB" (`loft.js:161-220`). The box is solid from 0.42 m up; the 0.42 m under its floor, between the four legs, is open and empty. A zinc water pan on the tar at (-2.81, -2.04).
  - One racing pigeon on a 27.7 s loop: it waits on the board, hops, flies out about 23 m over the avenue and 8 m up, and comes back to the open trap (`loft.js:221-324`). Wing-beats sound at take-off and landing (`sound.js:177-181`). Two more pigeons stand at about (-2.63, -2.49) and (-2.35, -3.11), pecking (`pigeons.js:150-153`); doves coo from the loft. A grey feather at (-2.77, -3.63).
  - Eight slatted crates 0.5 m square planted up (`loft.js:106-160`, `328-339`): in the front row at z -0.9, x -1.86 … 1.17: marigolds, tomatoes on canes, marigolds, runner beans on a 2 m tripod, tomatoes; down the right at x 3.92, z -1.5 … -3.3: marigolds, beans, tomatoes. Ripe and green fruit on the tomatoes.
  - Duckboards, 20 boards, x -2.47 … 2.00 at z -1.68 (`loft.js:340-344`).
  - Three iron poles 2.9 m tall at (-4.26, -0.94), (3.46, -0.94) and (3.60, -4.06) with 25 lamps strung between them and down to the chimney; three are dead (`loft.js:345-355`).
  - Television mast 4.4 m tall at (3.85, -4.98), bracketed to the chimney, with three guys and a ten-element aerial; a wire coat hanger takes the strain of the twin-lead at the mast head, and the lead runs down the mast, across the tar and over the front parapet at x 2.73 to a top-floor window (`drains.js:163-206`).
  - On the roof door: "LATCH BULKHEAD / HEAT ESCAPES! / — SUPER", and a brick holding it open (`headhouse.js:98-113`).
- **Tried, does nothing**: the loft traps and catches (five are shut and fixed; the inside cannot be seen into or entered); the pigeons (the flier keeps its timetable whatever the visitor does; the two by the pan never move off); tomatoes and beans (cannot be picked); the lamp strings; the aerial; the door that the notice asks to be latched.
- **Responds**: hide "Beside the marigolds on the market roof" at (2.96, -1.33), 34 cm. Nothing else.
- **Small-scale**: the duckboards are a 13 mm step (`eaves.js:26-29`). The crates are solid blocks of soil; nothing lives in them.
- **Dull or empty**: the most complete roof. Still nobody tends it, the loft is a closed box with one bird, and a homing club has left no clock, band, basket or feed bin. The grocer downstairs sells flowers and tomatoes; nothing links the two.

### 47 Luca's, "The Ferrara" (east, centre z 2)

- **Layout**: the tallest tank, right of centre at (1.98, -3.03), radius 1.63, on 3.44 m legs, staves 3.76 m. Washing line front to back on the left. Chair at the left rear, beside the chimney.
- **Contents**: the tank; on its staves three clusters of overwintering ladybirds (6, 4 and 9) with one walking, and two strands of gossamer (`ballooning.js:60-83`). A line 4.5 m long at x -1.93, z -1.0 … -5.5, 2.45 m high, with a blue shirt, a red check cloth and a towel (`high-life.js:258-262`). An aluminium folding chair with green webbing at (-3.19, -3.90) (`high-life.js:191-203`). Turbine ventilator.
- **Tried, does nothing**: handwheel, washing, chair, ventilator.
- **Responds**: "Climb ladder" (foot at about (1.98, -4.89)) to a lookout 7.0 m above the roof, 20.6 m above the street: the highest point a visitor can reach.
- **Small-scale**: the ladybirds on the staves, 0.2 m above the top of the legs, are out of reach of a small visitor: nothing leads up to them.
- **Dull or empty**: the best climb on the block ends with nothing at the top. One chair, nobody in it, nothing beside it. The pizzeria's oven flue, which ought to be the feature of this roof, is an ordinary chimney.

### 48 Village Coffee, "A. Schulte" (west, centre z -8)

- **Layout**: the front 4.5 m is a pitched slate roof over the top-floor attic (`facades.js:344-447`, `addresses.js:25-28`, `eaves.js:11-17`, `36-40`). The copper-capped ridge is at z -3.61, 0.57 m above the flat deck; from it the slates fall 2.8 m at about 38° to the eaves on the street wall, 2.2 m below deck level, and 0.9 m back down to the deck behind. Two dormers at x -2.83 and 2.97. The flat deck is only z -4.77 … -8, behind a low wall with rails at z -4.64.
- **Contents**: four potted plants in a row on the deck at z -5.05, x -2.93 … -0.88 (`high-life.js:266-277`). On the slates (`roof-craft.js:59-128`): about 40 cushions of moss; a nylon shuttlecock with one split vane at (1.97, -1.22), 1.2 m below deck level; a half-round copper gutter hung 0.17 m outside the eaves, holding a few millimetres of water behind a dozen leaves near x 4.1. Louvres in the bulkhead.
- **Tried, does nothing**: the pots. At full size the slate is out of bounds (`eaves.js:60-66`).
- **Responds**: the low wall has an opening 0.67 m wide and 0.29 m high under its coping at x -0.33 … 0.33 (`headhouse.js:173-179`; the comment calls it the roofer's removable coping stone "at the foot of the roof ladder", and no roof ladder is modelled). A visitor of 7 cm or smaller can go through it and walk the whole slate slope, over the ridge and down to the eaves, keeping 0.96 m clear of each dormer (`eaves.js:56-66`). Larger visitors are refused on the slate. No hide, no touch.
- **Small-scale**: the slate slope is the only roof surface built for the small visitor to explore: moss cushions as boulders, the shuttlecock as a wreck. Nothing is hidden under, behind or inside any of it, and the gutter can be looked into from the eaves and not entered.
- **Dull or empty**: the flat part is 30 m² with four pots. The slope has a route in and nothing at the end of it.

### 49 The Night Owl (east, centre z -8)

- **Layout**: the front 1.6 m is a mansard of pink fish-scale slate with four dormers and an iron cresting of 35 finials along its top (`facades.js:412-446`); the flat deck starts at z -1.61. Radio right of centre; ventilator at the left; chimney at the right.
- **Contents**: a wooden box 0.77 × 0.52 m, 0.34 high, with brass corners, at (2.40, -3.59); on it a wooden portable radio with a slatted grille, two knobs and a 0.67 m whip aerial, and a scorecard in four lines ("1969 WORLD SERIES", "BATTER 1 2 3 4 5", "H. /// x o / x", "R. o o // x /") with a yellow pencil (`high-life.js:204-238`). The code comment names the listener: "Mike is keeping score by ear."
- **Tried, does nothing**: the radio (no touch and, unlike the one on 50, no sound); the box (does not open); the scorecard.
- **Responds**: nothing. No hide.
- **Small-scale**: none.
- **Dull or empty**: the club's roof is one radio on a box in 60 m² of tar. No chair for the listener. Nothing of the club reaches the roof: no skylight over the stage, no sign bracket, no musician.

### 50 Lenox Books, "The Perry" (west, centre z -18)

- **Layout**: two chairs and a crate left of centre near the front; chimney on the left; open deck otherwise. The north side (x 4.86) is the Perry Street parapet.
- **Contents** (`roof-night.js:172-212`): two aluminium lawn chairs with woven webbing, a sage-green one at (-1.97, -2.43) and a red one at (-0.15, -2.60), angled toward each other and the street. Between them an upturned slatted crate stencilled "HUDSON MARKET / NY" at (-1.05, -2.42) as a table, and on it a steel vacuum flask with a red cup-lid, a teal mug that is empty, a cream mug that is full and steaming, and a small wooden wireless with a cloth grille, a dial "88 90 93 97 104", a carrying handle and a whip aerial. On the seat of the green chair a spiral sketchbook open at a watercolour of the skyline at sunset with a water tank, the facing page pencilled "Oct 29 / Two hours earlier, the tank shadow hit the cornice." and four ruled shadow studies; two pencils and a pebble on it (`roof-night.js:57-136`).
- This is where the letter in the bookshop below sends its reader ("Meet me on the 50 roof at sunset? Bring the thermos. — M", section 8). The flask has come; one cup is poured; the code comment says whoever brought the second mug "has already spent long enough here to see the tower shadow move".
- **Sound**: the wireless is a live source. It plays the same trio recording that plays in the Night Owl, audible only at roof level (`sound.js:148`, `321-323`).
- **Tried, does nothing**: the wireless (cannot be tuned, turned down or off); the flask and mugs; the sketchbook (one spread, cannot be turned); the chairs (cannot be sat in).
- **Responds**: hide "At the lookout above Lenox Books" at (1.24, -2.99), full size. Nothing else.
- **Small-scale**: none. Under the crate is a collision block; nothing under the chairs.
- **Dull or empty**: the one roof with a scene that pays off something read elsewhere, and the scene is furniture. Sunset is at 17:52 and the visit starts at 17:05; nobody is here, nobody arrives, and the scene is the same at any hour. Away from the two chairs the roof is bare.

### 51 Brass & Bell, "The Auerbach" (east, centre z -18)

- **Layout**: copper turret in the front left (Perry) corner; wired-glass skylight left of centre; tank right of centre at (2.07, -3.11), radius 1.41, on 2.10 m legs, staves 3.23 m; a low drying rack beside the tank on the right; chimney in the front right corner.
- **Contents**
  - Turret at (-3.96, -0.84) (`towers.js:238-284`): a verdigris copper drum 2.7 m across with sixteen louvred panels, a dome rising to 3.2 m and a brass ball finial at 3.8 m.
  - Skylight (`towers.js:294-320`, `roof-craft.js:132-202`): a ridged lantern of wired glass 2.4 × 2.1 m on a zinc curb, centred (-2.12, -3.14), ridge 0.69 m above the deck, nine glazing bars a side. Raindrops stand on the glass; a fig leaf is stuck to it by a thread; one of the nine ridge rivets is missing and lies on the deck. It lights the room below (the ceiling is cut to match, `towers.js:286-293`). A length of scaffold board 0.47 m wide, centred on x -2.12, is wedged against the rear curb as a ramp, from the deck at z -4.92 up to the curb at z -4.19.
  - The tank is new cedar and leaks (`towers.js:77-94`, `222`): a drop falls 0.6 m every 2.4 s into a pool on the tar at (2.76, -3.11), with two rings of ripples and a drip sound in time with it (`bitumen.js:61-91`, `sound.js:182-183`); a ring of over 100 moss cushions round the pool (`moss.js:85-95`). Round the tank's legs and sills four strands of gossamer and three clusters of seven-spot ladybirds (8, 3 and 5) with three more walking (`ballooning.js:42-59`); three more clusters (6, 4 and 9) and one walker between the staves 2.3 m up (`ballooning.js:68-83`).
  - A low slatted rack, seven elm slats 1.07 × 0.97 m on two bearers 0.24 m high, at (3.85, -2.86) (`high-life.js:144-156`; the comment says the watchmaker's bench cloth is put out to dry here; no cloth is modelled). Under it (`lint.js:166-227`): a sparrow's winter roost 0.23 m across, woven from about 600 strips of dry grass and lined with 68 feathers, with a length of blue thread worked in and two cigarette filter ends; a torn ticket "BIJOU 1948 / BALC B 12 / 25¢ 00184"; and, caught sideways in a tuft of lint on the street side of the nest at about (3.69, -2.63), 7 mm off the tar, a gilt escape wheel with fifteen teeth and five spokes, 5 mm across (`lint.js:83-127`). This is the part ticket No. 352 on the bench downstairs says was "lost on bench Tue 27th" (section 9).
- **Tried, does nothing**: the turret (no door; the louvres are solid); the skylight (does not open; full-size visitors are kept off the glass); the handwheel under the leaking tank; the escape wheel (it can be found and stood beside and that is all: no touch, no caption, nothing downstairs changes).
- **Responds**: "Climb ladder" (foot at about (2.07, -4.75)) to a lookout 5.2 m above the roof. Hide "By the sparrow's nest on the watchmaker's roof" at (4.04, -2.64), 7 cm. At 7 cm or smaller the board is a ramp onto the skylight and the glass can be walked between the bars up to the ridge (`eaves.js:41-52`, `67-77`). The ticket has paper thickness underfoot.
- **Small-scale**: the nest under the drying rack is the best small place on any roof: a room 0.22 m high with a real object from the shop's story in it. The skylight glass at 7 cm is a hillside with a view straight down into a flat. The pool under the tank has live ripples and a moss shore.
- **Dull or empty**: finding the wheel earns nothing: no caption, no change at the bench, nothing to carry down. The shop's larger hook, the stolen repeater (section 9), has no trace up here. The turret is the most room-like object on any roof and is a solid of revolution. The tank climb, again, ends at a view.

### All eight: what responds and what is thin

- **Responds**: three tank ladders; four hides (50 at full size, 46 at 34 cm, 45 and 51 at 7 cm); the slate at 48 and the glass at 51 as ground for the 7 cm visitor; the walk along each row through the parapet gaps. By themselves: the racing pigeon, three ventilators, the leak and its pool, the ladybirds, steam from one mug, the cornice clock, the wireless on 50. There is no `touch` on any roof.
- **Thin**:
  - No way down or in except the stairs: no hatch, no skylight that lifts, no chimney pot, drain, downpipe, vent or turret that a small visitor can enter. Each is a closed casting, and several (the turret, the loft, the tank, the drain strainer) look like rooms.
  - Three tanks are the block's landmarks. All three ladders pass a maker's plate and stop under the rim with nothing there: no hatch to look through, no float, no initials, no nest. The red handwheels under them are the most turnable-looking objects on the roofs and do nothing, including the one on the tank that is leaking.
  - Four fire escapes on the street fronts are pure decoration without collision. They are what a visitor on a roof or a sidewalk most expects to climb, and their top ladders hook over the front parapets of 44, 47 and 51 at x 2.31.
  - Two radios: one plays and cannot be touched, one is silent.
  - Six of the eight roofs have one cluster of props and are otherwise empty tar, 60 to 80 m² each. 44 and 49 have almost nothing.
  - Nobody is on any roof at 5 pm on a dry evening with washing out, tea poured and a pigeon race on.
  - The roofs carry the two best pay-offs in the game's paper trail (the rendezvous on 50, the escape wheel on 51) and neither is acknowledged when found.

## 14. Across the whole scope

A digest of sections 1 to 13 for deciding what to add where. Nothing here is new; positions and line numbers are in the section named.

### Everything that answers the visitor today

- **F or click** (`touch`): 24 intercom buttons on the eight shopfronts (1); 88 piano keys at the Night Owl, and eight bass strings from inside the case (7); the counter bell at Brass & Bell, which brings out two cuckoos when rung twice (9); the payphone keypad, where four numbers answer (10); Sal's taxi meter (10); the bicycle bell (10); Manny's chess puzzle: three pieces, fourteen squares, reset (10).
- **By coming near**: Manny's one caption (10); Otis looks at a visitor whose eyes are below 0.3 m (12); a wing-clatter near the street pigeons, which do not move (10).
- **Climbing**: the tank ladders on roofs 44, 47 and 51, any size, to a view (13). At 7 cm or smaller: fifteen pull-ups (turntable desk and repair stool at 44; counter at 47; three tables and the bar at 48 and the three pavement tables; bar at 49; desk and staff-picks table at 50; newsstand counter; phone shelf); the canvas strap up to the bench at 51; the ladder inside one lamp post.
- **Ways down**: the missing vault light outside 45 and the three street grates at 7 cm or smaller; a post inlet in every shop floor at 8 mm (1, 10).
- **Ground built for small visitors**, walkable and with nothing to operate: the dollar crate (2); the floor model of 45 and the copy inside it (3); the mouse's room under the pantry shelf (4); the flour slot under the oven (5); the cavity under the banquette and the planter outside (6); the inside of the piano (7); the shoebox (8); the tall-case clock and the bench top (9); the phone's coin return, one lamp post, the snail garden, the underside of the cars, the bluestone flag (10); the dig behind 44 and the shaft behind 47, with six yards entered only under their doors (12); the slate at 48, the skylight and the nest at 51 (13).

### What a visitor will try first, by kind. All of it is inert

- **Light switches**: one on the back wall of every shop (1). At 48 it is behind the notice board and at 50 inside a closed pocket between two bookcases.
- **Doors**: five shop leaves propped open and three shops with no leaf (1); six yard doors shut for good, which keep every visitor over 7 cm out of six yards (12); eight roof doors hooked open, one under a notice asking for it to be latched (13); nine cars (10); the mailbox (10); five flight cases (11); six loft traps (13); the tall-case clock door, the sideboards at 47 and 51, the cold frame behind 46.
- **Drawers**: 36 in the bank, eleven in the bench and three in the chest at Brass & Bell, with one more standing open whose contents are fixed (9); six drawers and two sliding panels in the deli case (4); the tills at 44, 45, 46 and 50.
- **Bells and telephones**: the call bell at Lenox (8); "Ring twice for Benny" with no bell to ring (4); the payphone's handset, hook and coin return (10); the dispatch handset in the uptown cab. No shop has a telephone, though Luca's chalks up a number.
- **Things that should play**: two turntables, headphones, the hi-fi stack, the valve amplifier and pedals (2); drum kit, double bass, microphone, piano pedals (7); nine car radios (10); three portable radios: silent in the shaft behind 47, silent on roof 49, playing and untouchable on roof 50 (12, 13); the café's chess set, in the same position as Manny's working one (6).
- **Machines**: espresso machine and grinder (6); oven and peel (5); deli scale and number dispenser (4); the train's three toggles, the Ferris wheel, the top (3); twenty clocks and the metronome (9); the pay station and the sidewalk clock (10).
- **Water**: two hydrants and two standpipes (10); the rain barrel tap behind 46 and the fountain behind 51 (12); the handwheel under each of the three tanks, one of which is leaking (13).
- **Ladders**: the library ladder (8); the stepladder behind 47 and the trellis behind 45 (12); four front fire escapes with drop ladders over the shops and ladder heads over the parapets (13); the bunk ladder in the toy model (3).
- **Lamps**: every desk, picture, banker's and candle lamp in the shops; the lamp strings on roof 46 and behind 48; the two film lights (11).
- **Paper and small objects**: nothing anywhere can be picked up, torn off, opened, turned over, posted or handed in. That covers every tab, ticket, letter, parcel, coin, key, record, book and toy listed in this document.
- **Animals and people**: Biscuit (4), the pigeons (10, 13), Otis (12), and six of the seven people (10).

### Where each pointer ends

| pointer | found at | leads to | state |
|---|---|---|---|
| "Meet me on the 50 roof at sunset? Bring the thermos" | letter on the Lenox desk (8) | roof of 50: two chairs, thermos, one poured cup, a radio playing the trio (13) | built; a still life; not acknowledged |
| "Esc. wheel lost on bench", ticket 352 | bench at Brass & Bell (9) | the wheel in a sparrow's nest under the rack on roof 51 (13) | built, 5 mm across; not acknowledged |
| "try the third grate at :54" | slip in the payphone coin return (10) | the grate at (2.146, 6.15) | pays off below ground |
| "HOLD FOR MIN … slide under pantry after six" | parcel on the Lenox desk (8) | Min's room under the pantry shelf at 46, where the hold slip hangs framed (4) | both ends built; the parcel cannot be moved |
| "HAVE YOU SEEN a red scarf?" | café notice board (6) | the scarf on the spare chair at the writer's table (6) | built |
| "LOST silver cufflink … Reward at no. 51" | café notice board (6) | the cufflink "S.B." in the east gutter (10); the same initials are on a service mark inside the tall-case clock (9) | cannot be picked up; nothing at 51 |
| 212 555 0107 | tabs on Sal's flyer (10) | payphone: "Try me at the pier after six" | no pier in the world |
| 212 555 0141 | room slip by Manny's board (10) | payphone: the room is held for Mr Ortiz till seven | nothing changes for Manny |
| 212 555 0169 | Marmalade poster (10) | payphone: "She's home" | no such cat in this scope |
| 555 0124; CHelsea 2-0147 | bass-player notice (2); Luca's menu and the café tabs (5, 6) | payphone | hollow ring |
| "ring twice, please" | card by the bell at Brass & Bell (9) | two cuckoos | nobody comes |
| "FOR SALE upright piano … Ask at the Owl"; "Night Owl ticket stub? Drip is on us" | café (6) | the Night Owl (7) | nothing there for either |
| NIGHT FARE, scene 37B | cab door, meter receipt, payphone prop plates, film case and reel at the wagon, handbill, Bijou tickets (8, 10) | the Charles end: five closed cases, a slate, two lamps (11) | no camera, no crew |
| "WATER MAIN WORK"; "Perry Street crew" | barrier and handbill (10, 11) | three pipes and seven cones beyond the barrier | no works inside the block |
| Sal's afternoon: last paid trip 15:55, take on Charles 16:12, coffee at 16:18 | meter (10), receipt on the café table (6) | also his cassette and a staff-pick card (2), a deli ticket (4), a loyalty card stamped the same day under the banquette (6), a watch "ready for pickup" (9), his cap and licence in the cab (10) | consistent; all paper; nothing reacts to being found |
| "2 LRG PLAIN. NIGHT SHIFT. by the old platform" | carbon copy in the flour under Luca's oven (5) | the closed station | below ground, outside this inventory |
| Gold repeater locket, stolen 14 October | ticket 314 on the bench (9), the evening paper (10) | upstairs, outside this inventory | nothing in a shop, yard or roof; it left "through rear of 51" and that yard is silent (12) |
| The fig | FICO NERO 1899 and Ida's letter of 1971 behind 47 (12) | a magazine cover at the newsstand (10); one fig leaf stuck to the skylight of 51 (13) | still lifes |
| Lutz | "H. LUTZ · GROCER" under the threshold at 46 (1) | the tin van "LUTZ'S DAIRY … 46" in the shaft behind 47 (12) | still lifes |
| Otis | "O T I S TO MARS" on the rocket behind 45 (12) | the cat behind 51 and the feeder's note (12) | the cat looks; nothing else |
| Byrne | "F. Byrne" on a pillowcase on roof 45 (13) | "F.B.", Frances's boat and the block-and-tackle book in the model (3); Lou Byrne's post on the pavement (10) | nobody to meet |
| "A." | the letter was not to be handed over "in front of A." (8); "A" signs the card at the Owl (7) and "A." Otis's feeding note (12) | candidates: "A. North / 50" on a deli ticket (4); "A. Levin", author of the novel being typed outside the café (8); "Al" at the newsstand (10) | never identified at ground level |
| Four corner thresholds (O'Shea, Ruggiero, Drugs ✦ Soda, Auerbach) | shop doorways (1) | matching painted advertisements on the four side walls (11) | visible only from side windows and roofs |

### Where the small visitor finds nothing

- Both street ends: no gap, pipe or open case (11).
- Yards 45, 46, 48, 49 and 50 (12). Roofs 44, 46, 47, 49 and 50 (13).
- Seven of the eight lamp posts, seven of the eight tree pits beyond one prop each, six of the nine car undersides (10).
- In the shops: under every counter, bar, case, shelf unit, bin, banquette (except the last third at 48), sofa and sideboard there is a solid block (2 to 9). Each shop has one built small place; Tiny Town, the café (counting its planter outside) and Brass & Bell have two.

### The emptiest places

1. The two street ends, which hold the two events that explain the evening (the film shoot and the water main) as closed boxes behind a wall (11).
2. Yards 49, 50, 46 and 48: garden props against the walls and no trace of the shop (12).
3. Roofs 44, 49, 47 and 45: one or two props on 60 to 80 m² of tar (13).
4. The middle of every shop floor: 4 × 7 m at Luca's, 34 m² at the café, a 2 × 8 m strip at the Night Owl, a 17 m² rug at Lenox, the whole rear half of Brass & Bell (5 to 9).
5. Shop windows: empty at 44, 48 and 50; one panel at 49 and one card at 51; a sign and a cat at 46; nothing made for the glass at 45. Luca's slice window is the only one with a purpose and nobody serves from it.
6. Behind the counters: the clerk's side of the cash desk at 44, the deli case at 46 (painted drawer fronts) and the bars at 48 and 49 is a solid block over bare floor, with no stool, shelf, sink or tool, and Luca's working aisle is empty. No shop has a back room. Work in progress is shown on top of things (the watch on the bench, dough on Luca's counter, the amplifier on its stool, the half-unloaded hand truck) and never behind or under them.
7. People: nobody indoors, in a yard or on a roof at five on a weekday evening. The café plays the sounds of staff who are not modelled.
