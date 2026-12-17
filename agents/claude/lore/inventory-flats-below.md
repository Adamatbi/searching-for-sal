# Inventory: stair halls, flats and everything below the street

Scope: (A) the eight stair halls from street door to roof headhouse, (B) the 24 households on floors 2 to 4, (C) the pneumatic post, the subway station and tracks, the bakery cellar under 45, the dig at 44 and every other space below street level. Shops, sidewalks, yards and roofs are in `inventory-shops-street.md`; they appear here only where a route starts or ends.

Written from the source, not from play. `file:line` refers to `src/` at commit `5920f42` (several files were being edited by other sessions while this was written, so a line can be off by a few). Nothing was run.

## 0. How to read the coordinates

- **World frame**: metres, +Y up. Floors at y = 0, 4.1, 7.25, 10.4, roof 13.55 (`geography.js:8-10`). "Floor 2/3/4" below means the first, second and third residential storeys (y 4.1, 7.25, 10.4), which is how the doors are numbered (`2 • R. Ellison`, `3A`, `4B`).
- **Building frame** (used for every hall and flat; `block.js:421-428`, `geography.js:11-24`): origin on the building line at the middle of the lot. **x = u**, positive to the right as you face the building from Hudson Street. **z = -depth**: z = 0 is the street wall, z = -7.94 the back wall of the shop and of every flat (`geography.js:82`), z -7.94 … -11.0 the stair hall, z = -11 the rear wall onto the yard. Inside width u -4.93 … 4.93.
  - West side (44, 46, 48, 50): world x = -4 - depth, world z = centre - u. East side (45, 47, 49, 51): world x = 15.35 + depth, world z = centre + u. Lot centres z = 12 (44/45), 2 (46/47), -8 (48/49), -18 (50/51).
  - `id` = 0…7 for 44…51. Even ids are the west side.
- **Sizes**: the visitor is 1.75 m, 34 cm, 7 cm or 8 mm. Eye height is 0.923 × stature (`main.js:416`), so 1.615 m, 31 cm, 6.5 cm, 7 mm.
- **Culling**: each storey of each building is a `section()` (`upstairs.js:225-392`): 'stairs', 'home' (floor 2), 2 (floor 3), 3 (floor 4). Whatever is added to a flat must be inside the right section callback.

### What "responds" means here

Same four mechanisms as the ground-level inventory. For the spaces in this document the complete list is:

1. `touch()` (`touch.js:7-18`): **nothing upstairs and nothing below ground.** The only `touch` belonging to the flats is the street intercom, three buttons per building, each plays a buzzer and shows one overheard line (`landings.js:534-575`, `620`). The playable piano (`ivories.js:150`, `217`) is the Night Owl's, not June's or the Duet's.
2. `handhold()` pull-ups at 7 cm or 8 mm (`perches.js`, `climb.js`): named table and desk tops only. Complete list for the flats in section B.0.
3. Walkable micro-terrain (`terrain()`/`ledge()`/`liftedSheet()`): door saddles, a curled menu, a fabric swatch pile, a film strip, and others listed per flat.
4. Self-running animation (`animateParts`): clock hands, a pendulum, a gear train, projector reels, a breathing cat, a trembling dust ball. None can be started or stopped.

There is **no light switch anywhere upstairs or below ground**. The only switch object in the game is `toggle()` (`landings.js:194-203`), one plate on each shop's back wall at y 1.405 beside the way to the stairs (`landings.js:156`), and it is static. No lamp, pendant, sconce, safelight, television or projector can be turned on or off; `lampPower` in `moment.js` rises once after the first find and that is the only change of light in the game.

---

# A. The eight stair halls

## A.1 Common construction

**Built by**: `landings.js:489-529` `stairs()` (walls, flights, calls `landing()` for each level), `landings.js:369-432` `landing()`, `landings.js:433-488` `flight()`, `landings.js:317-368` `nook()`, `landings.js:279-313` `entrancesAt()`, `landings.js:204-277` `flatDoor()`, `landings.js:74-101` `lobby()`, `landings.js:103-191` `shopBack()`, `landings.js:60-71` `mail()`, `landings.js:47-58` `light()`, `saddles.js:217-324` `saddle()`, `yards.js:34-93` `rearExit()`, `yards.js:95-113` `sash()`, `yards.js:116-154` `back()`, `headhouse.js:11-140` `exteriorDoor()`, `headhouse.js:265-280` `headhouse()`. Survey numbers: `geography.js:28-58` `plan()`/`plans`, `geography.js:61-66` `stairPortal()`, `geography.js:68-81` yard door, roof door, headhouses, `geography.js:83-100` `entrances`.

**Layout** (building frame). The stair hall is the strip z -7.94 … -11.0 across the whole width of the lot, on every level. It has three parts:

1. **The corridor**: z -7.94 … -`divide`, full width u -4.93 … 4.93. It is 1.12 to 1.79 m deep. The flat doors are in its street-side wall (z = -7.94, some recessed up to 0.6 m into the flat). Three identical pendant globes hang along its centre line at u = -3.25, 0, 3.25, y 2.55 (`landings.js:390`).
2. **The stair core**: behind a full-height wall at z = -`divide` (`landings.js:500`). Toward the corridor this wall carries a 1.14 m wainscot with three brass rails and a brass sign `44 HUDSON / FLOOR 2` (`landings.js:397-414`). The core can only be entered at its ends.
3. **Two end bays**: floor slabs from the core's ends out to the side walls, z -`divide` … -10.95 (`landings.js:387-388`). The flights start and finish in these bays.

Two stair types (`geography.js:49-58`, `turn` flag):

- **Straight stair** (44, 46, 49, 51): one flight per storey, the full length of the core in a single lane. The way **up** starts in the bay at the `start` end; the way **down** is in the bay at the other end. Both bays are circulation. The visitor walks the whole corridor between flights on every floor.
- **Return (dog-leg) stair** (45, 47, 48, 50): two half flights in two parallel lanes with a half landing (`landings.js:515-527`). Both the way up and the way down open into the bay at the `start` end (`geography.js:61-66`: "Both flights of a dog-leg open on the same side"). **The bay at the other end leads nowhere.** That is the dead end the owner describes; see A.2.

Flights are ramps with painted string boards, a runner with two brass stripes and two handrails (`landings.js:443-468`). Walkable width is `lane - 0.032`: 1.45 m (44), 0.87 (45), 1.24 (46), 0.90 (47), 0.83 (48), 1.57 (49), 0.85 (50), 1.16 (51). The four return stairs are under 0.9 m, which is the owner's "staircases are really narrow". Along the rear wall of each flight are globe sconces over a small brass plate `2 → 3` (three per straight flight, one per return flight; `landings.js:470-487`).

Signs on every landing: the floor plate, `UP →` / `← DOWN` / `ROOF →` plates at the portals (`landings.js:415-430`), and in the return-stair buildings the bay's title. All are brass-framed cream plates in Georgia capitals made by one function (`landings.js:31-46`).

**Rear wall** (z = -11, `yards.js:116-154`): on the ground floor a service door to the yard in the `start` bay at u = `dir × (start - 0.637)`; on floors 2 to 4 a sash window above it, and a second sash in the opposite bay where that bay is wider than 1.1 m (every building; 1.22 m wide except 46's at 0.95 m). Sashes are a 'vitrine' plane with a collision solid: they do not open, there is no sill to stand on and nothing stands on them.

| No. | Way in | Stair | Corridor depth | Flight width | Up/down portals (u) | End bays (u range, width) |
|---|---|---|---|---|---|---|
| 44 | own street door, lobby strip u -4.82 … -3.48 | straight, rises toward +u | 1.50 | 1.45 | up -3.51, down 3.16 | -4.93 … -3.51 (1.42); 3.16 … 4.93 (1.77) |
| 45 | own street door, lobby strip u 3.48 … 4.82 | return, rises toward -u | 1.18 | 0.87 | both 3.36 | 3.36 … 4.93 (1.57) used; **-4.82 … -1.37 (3.45) dead end** |
| 46 | doorway in the market's back wall at u 0.73 | straight, rises toward -u | 1.71 | 1.24 | up 3.06, down -3.56 | 3.06 … 4.93 (1.87); -4.93 … -3.56 (1.37) |
| 47 | doorway in Luca's back wall at u -0.82 | return, rises toward +u | 1.12 | 0.90 | both -2.42 | -4.93 … -2.42 (2.51) used; **2.13 … 4.82 (2.69) dead end** |
| 48 | doorway in the café's back wall at u -3.18 | return, rises toward -u | 1.25 | 0.83 | both 1.88 | 1.88 … 4.93 (3.05) used; **-4.82 … -3.04 (1.78) dead end** |
| 49 | own street door, lobby strip u 3.48 … 4.82 | straight, rises toward -u | 1.38 | 1.57 | up 3.49, down -2.82 | 3.49 … 4.93 (1.44); -4.93 … -2.82 (2.11) |
| 50 | own street door, lobby strip u -4.82 … -3.48 | return, rises toward +u | 1.21 | 0.85 | both -3.18 | -4.93 … -3.18 (1.75) used; **2.08 … 4.82 (2.74) dead end** |
| 51 | doorway in Brass & Bell's back wall at u -1.17 | straight, rises toward +u | 1.79 | 1.16 | up -2.97, down 3.24 | -4.93 … -2.97 (1.96); 3.24 … 4.93 (1.69) |

## A.2 The dead ends

**The return-stair bays** (`landings.js:315-368`, called at `landings.js:431` for ground, floor 2, floor 3 and floor 4, so sixteen bays in four vertical stacks). The code comment says what they are: "The rear bay beside a return stair is usable floor area. Low shelves, parcels and drying racks leave room to turn into the bay at full size." Each bay is the area z -`divide` … -10.95 (about 1.8 m deep) beyond the end wall of the stair core (`landings.js:502`), reached only by walking to the far end of the corridor and turning into it. Every bay has a 0.47 m low cabinet with a timber top against the rear wall (z -10.64, `landings.js:324-325`), one pendant (`landings.js:367`), a wide sash in the rear wall above the cabinet (`yards.js:136-137`) and a brass title plate at y 1.98 (`landings.js:366`). What is "shoved in":

| No. | Bay (u) | Plate | Fill | Lines |
|---|---|---|---|---|
| 45 | -4.82 … -1.37 | `Parcel shelf` | brown cartons with a tape stripe and a cream label on the cabinet: one on the ground floor, two on floor 2, three on floor 3, four on floor 4 | `landings.js:347-353` |
| 47 | 2.13 … 4.82 | `Coat check` | a timber rail at y 1.54 with three brass hooks; one or two bare wooden hangers depending on the floor; no coats | `landings.js:354-365` |
| 48 | -4.82 … -3.04 | `Steam heat` | twelve grey radiator sections 0.87 m tall on iron feet, standing on the cabinet | `landings.js:328-334` |
| 50 | 2.08 … 4.82 | `Book exchange` | two shelves over the cabinet and 21 columns × 3 rows of plain coloured blocks with a brass strip (no titles, a few gaps) | `landings.js:335-346` |

The same prop is repeated on all four levels of a building; only the carton count and hanger count change. The plates are exactly the "sign saying coat check" the owner objects to.

**Other dead ends in the halls:**

- **Ground floor, straight-stair buildings**: the bay at the high end of the first flight (44: u 3.16 … 4.93; 46: -4.93 … -3.56; 49: -4.93 … -2.82; 51: 3.24 … 4.93) has no flight arriving in it at ground level and the space under the stair is walled off (`landings.js:505-507`). Empty floor, one sconce-less wall.
- **Ground floor, all buildings**: there is no cupboard under any stair; the underside is closed by a plain wall (`landings.js:507`).
- **Lobby strips** (44, 45, 49, 50): a corridor 1.29 m wide and 7.9 m long from the street door to the stair, with nothing in it but the mailboxes and three ceiling beams (`landings.js:74-101`).
- **49, floor 4**: a vestibule 1.65 m wide and 0.8 m deep cut into the flats (z -7.16 … -7.94) with two facing doors and a plate `THE NEWSROOM ← Mel   Hal →` (`landings.js:290-296`, `geography.js:92-96`).
- **Inside each floor-2 flat**: the "recess opposite the bed" (`dwelling.js:185-284`), see B.1.

**For the cargo-lift idea** (owner's note, line 23 and 72): the four return-stair bays are already vertically stacked, identical on four levels, 1.8 m deep and 1.8 to 3.45 m wide, each with a window. They are the only shaft-shaped voids in the buildings. No. 45 already has a line of evidence for a lift: Lou's rope coil on floor 2 is tagged `HUDSON • NO 45  DUMBWAITER ROPE  REPLACED MAY 1987` (`homes/river.js:292-381`) and nothing else in the building mentions a dumbwaiter. The four straight-stair buildings have no spare bay; their only slack is the ground-floor bay listed above.

## A.3 Ground floor: lobbies, mailboxes, yard door

**Street lobbies (44, 45, 49, 50)**, `landings.js:74-101`:
- Partition at u = ±3.48 from the street to z -7.92; the strip between it and the party wall is the lobby. Fascia plate `44 | APARTMENTS` over the door (`landings.js:84`).
- One door leaf, glazed with three brass bars, a brass kick plate and a knob, swung in and fixed open at (±4.43, z -0.48) (`landings.js:86-92`). There is no closed state and no second leaf.
- Floor: a pale strip 1.29 × 7.83 m, stone at 45 and 49, wood at 44 and 50 (`landings.js:93`).
- Mailboxes on the party wall at (±4.73, z -1.92), centre y 1.43 (`landings.js:94`).
- Two pendants at z -2.19 and -5.85; three beams with posts at z -3.06, -4.88, -6.70 (`landings.js:96-100`); three horizontal rails on the partition.
- Nothing else: no notice board, no radiator, no umbrella stand, no parcels, no super's note, no inner buzzer, no bicycle, no pram.

**Shop-entry buildings (46, 47, 48, 51)**, `landings.js:103-191`: an open doorway 1.12 m wide in the shop's back wall under a plate `46  •  APARTMENTS`; 46 has a salvaged fanlight of five amber panes over it (`landings.js:132-142`). No leaf. The mailboxes hang on the hall side of that wall at u = -2.41 (46) or 2.72 (47, 48, 51), z -8.06 (`landings.js:190`).

**Mailboxes** (`mail()`, `landings.js:60-71`): a painted case 1.08 × 0.96 m with three wooden flaps, each with an iron slot, a brass knob and a brass name strip (`2   R. Ellison`, `3   Clara  /  Theo`, `4   Zoe  /  Ken` and so on from `directory`, `landings.js:21-30`). One flap per building has a blank cream envelope sticking out: floor 4 at 44, 47 and 50; floor 3 at 45, 48 and 51; floor 2 at 46 and 49 (`landings.js:68-69`). Static. The flaps do not open, the envelope has no writing, and Ken's apology note in 44 (`homes/hall.js:192-276`: "Check your mail slot Friday") points at a mail slot in 47 that holds nothing.

**Yard door** (`yards.js:34-93`): in the rear wall of the `start` bay. Open (leaf swung out 90°) at 45 and 48 only (`geography.js:69`). At the other six it is shut, half-glazed, with a plate on the inside: `KEEP LATCHED` (44), `SORT GLASS` (46), `BACK YARD` (47), `STILL HOT` (49), `NO SMOKING` (50), `MIND THE CAT` (51) (`yards.js:74-78`). Shut doors stand clear of the sill by 9.6 cm (44), 14.6 (46), 13.4 (47), 8.5 (49), 10.2 (50), 20.4 (51) (`yards.js:32`), so a 7 cm visitor walks under; a 34 cm visitor does not. A caged lamp hangs outside over each.

## A.4 Flat doors (floors 2 to 4)

**Built by**: `landings.js:204-277` `flatDoor()`, placed by `landings.js:279-313` from `geography.js:83-100`.

- Opening 1.05 m wide, 2.38 m high, in a painted frame with a brass strip on each jamb. Brass plate above the head: `2    •    R. Ellison`, `3A    •    Clara`, `4B    •    Ken` (`landings.js:217`).
- Leaf: four raised panels, a brass plate and knob at y 1.0 on both faces, two hinge barrels, and a **peephole** modelled as a brass tube through the leaf at y 1.538 (`landings.js:265`). The peephole is 8 cm below a full-size visitor's eye, has no lens and no view; this is the owner's line 22.
- **Shut doors** are solid, with a 9.8 cm gap at the bottom (`landings.js:219`, `251`), a warm glowing patch on the hall floor and in the gap (`landings.js:268-271`) and a weatherstrip. A 7 cm or 8 mm visitor walks under; nobody else gets in.
- **Open doors** are swung 90° into the flat, flat against the wall return (`landings.js:250`). They cannot be shut.
- A flat woven doormat 0.94 × 0.49 m on the hall side (`landings.js:276`).
- 45, floor 4 (Mrs Park): a paper height chart on the inside of the jamb, eight marks `Lou` / `Robin` with dates Oct 23 to Oct 26 (`landings.js:221-249`). The only door in the block with anything on it.

Which doors are shut (S) and open (O), u position, left to right as seen from the street (`geography.js:83-100`):

| No. | Floor 2 | Floor 3 | Floor 4 |
|---|---|---|---|
| 44 | Ruth -0.64 **S** | Clara -0.27 O (recessed), Theo 1.54 **S** | Zoe -1.61 **S**, Ken 1.40 O |
| 45 | Lou -0.59 O (recessed) | the Parks 1.53 O | Mrs Park -0.36 **S** |
| 46 | Iris 0.79 **S** (recessed) | Jules -0.85 O, Imani 1.83 **S** (recessed) | Fern 1.61 O |
| 47 | Sol -1.01 **S** | Otis & Bea -0.40 O (recessed) | Vera -0.74 O |
| 48 | Mina -0.87 O | Ari & Luis 1.31 **S** (recessed) | Celeste 0.48 **S** |
| 49 | June 0.49 **S** (recessed) | Kay -0.32 **S**, Rosie 1.47 O | Hal -0.83 **S**, Mel 0.83 O (facing doors in the vestibule) |
| 50 | Artie 0.83 **S** | Gia & Gita -0.15 O | Dee -0.93 **S** (recessed) |
| 51 | Ed 0.95 O (recessed) | Nina/Dario 1.48 O (recessed) | Asha -0.32 **S** |

Fifteen of 29 doors are shut. Ten households are wholly behind a shut door and can only be entered at 7 cm or smaller: Ruth, Iris, Sol, June, Artie (floor 2), Ari & Luis (floor 3), Mrs Park, Celeste, Dee, Asha (floor 4). Where a floor has two doors, one of the pair is open; whether the shut half can be reached from the open half depends on the plan (shared flats: yes; paired studios: no, see B.3).

## A.5 Roof headhouse

**Built by**: `headhouse.js:11-140` (door), `141-211` (street parapet), `212-264` (chimneys and turbine vents), `265-280`; top landing from `landings.js:385` with `headhouses` (`geography.js:76-81`).

- The last flight lands on a short slab inside a brick box 2.5 to 3.1 m high. Plate `44 HUDSON / ROOF`. Inside over the door a plate `ROOF   EXIT` (`headhouse.js:123`) and a caged bulkhead lamp.
- The roof door is a steel-faced leaf held open on a wall hook at every building (stencil `44 HUDSON  STAIR W/E`, `headhouse.js:85`). At 46 a hand-painted board `LATCH BULKHEAD / HEAT ESCAPES! / — SUPER` and a brick doorstop (`headhouse.js:106`). This is the only trace of a superintendent anywhere in the eight buildings.
- Louvred vents at 44, 48, 49; spinning turbine vents at 44, 47, 49 (`headhouse.js:227-264`, animated).

## A.6 Does nothing / does respond

**Looks usable, does nothing** (all positions building frame; every item repeats per building):

| Object | Where | Lines |
|---|---|---|
| Street door leaf, knob, kick plate | lobby, (±4.43, 0…2.27, -0.48) | `landings.js:86-92` |
| Mailbox flaps, knobs, slots, the protruding envelope | lobby (±4.73, 1.13…1.72, -1.92) or hall (-2.41 / 2.72, same heights, -8.06) | `landings.js:60-71` |
| Light switch | shop side of the back wall, y 1.405, z -7.87; u = -0.70 (44), 3.25 (45), 1.51 (46), -0.04 (47), -2.40 (48), 3.30 (49), -3.29 (50), -0.39 (51) | `landings.js:156`, `194-203` |
| Pendant globes (three per corridor, two per lobby, one per dead-end bay) and flight sconces | y 2.55 | `landings.js:47-58`, `390`, `485` |
| Flat door knobs, peephole, hinges, name plate | each door at (u, 0…2.38, -depth) from the table in A.4 | `landings.js:250-267` |
| Doormats | hall side of each door | `landings.js:276` |
| Cartons on the parcel shelf (45) | bay, on the cabinet at y 0.5…0.77, z -10.66 | `landings.js:347-353` |
| Coat rail, hooks, hangers (47) | bay, y 1.36…1.62, z -10.68…-10.88 | `landings.js:354-365` |
| Radiators (48) | bay, y 0.5…1.4, z -10.66 | `landings.js:328-334` |
| Exchange books (50) | bay, three rows y 0.51…1.6, z -10.67 | `landings.js:335-346` |
| Rear sash windows | z -11, centre y = floor + 1.59 | `yards.js:95-113` |
| Yard door (knob, latch, glazing) | z -11, u = `yardDoor[id]`: -4.15 (44), 4.00 (45), 3.70 (46), -3.06 (47), 2.52 (48), 4.13 (49), -3.82 (50), -3.61 (51) | `yards.js:34-93` |
| Roof door, hook | headhouse | `headhouse.js:11-140` |
| Handrails, brass floor plates and arrow plates | every flight and landing | `landings.js:397-430`, `459-467` |

**Responds today**:
- Intercom at the street door: `Buzz 2F` / `3F` / `4F` (`landings.js:576-649`). Twenty-four overheard lines (`landings.js:534-575`), the best writing attached to the halls, and it is outside them. Nothing answers from inside: no buzzer sounds on a landing, no door opens.
- Door saddles are walkable terrain at small sizes (`saddles.js:233`).
- The turbine vents turn; one dust ball per shut door trembles (`saddles.js:289`).

## A.7 Small-scale places in the halls

- **Under every shut door** (`saddles.js:217-324`): a worn marble saddle with sand grains, coir fibres from the mat and a maple leaf; a wear arc on the floor from the leaf; the door's bottom rail left bare and unpainted with nail heads (`bareRail`); eleven paint layers visible at the hinge edge; a dust ball with hairs that trembles in the draught; a small brass ring. Fifteen instances, identical apart from tint.
- **46 only**: a 2026 `LUCKY STAR HANDMADE DUMPLINGS` take-away menu slid half under each shut door, its corner curled and walkable (`saddles.js:151-198`; shut doors at 46 are Iris, floor 2 and Imani, floor 3). The street intercom at 46 carries a `NO MENUS` sticker (`landings.js:576-649`), and a 1999 copy of the same menu lies under Imani's range (`homes/hall.js:429-516`). This three-part joke is the only running story the halls have.
- **Light under the door** (`landings.js:268-271`): a warm patch, two tints. It is the same patch whoever lives there; nothing moves in it.
- **44, shop side of the hall wall**: a paint scar where a sign was unscrewed, with a label `27 May 94  JACK + R.` (`landings.js:157-189`).

## A.8 Dull or empty

- **Every landing is the same kit.** Corridor, wainscot, three pendants, brass plates. Thirty-two landings and not one has anything a tenant left: no bicycle, pram, umbrella, boots, shopping trolley, milk crate, newspaper, wet footprints, pot plant, child's chalk, taped note, fire bucket, meter cupboard, fuse box, bell wire, radiator (except the wall of them at 48), pay phone, notice board, bulb that is out. There is not one picture, mirror or stain on a hall wall.
- **The dead-end bays repeat on four levels** with the same prop and a name plate. A coat check with no coats, a parcel shelf where every parcel is the same blank carton, a book exchange where no book has a title, a wall of radiators standing on a cupboard.
- **Lighting is uniform**: every hall light is the same emissive globe registered with `glow()`; there is no dark landing, no flicker, no light from a window, no difference between a top-lit headhouse and a ground-floor lobby.
- **No trace of the neighbours in the common parts** apart from names on plates. Nothing in a hall says who is in, who is away, who owes whom, who is feuding. The intercom lines prove the material exists.
- **No super, no landlord, no building history** below the roof door of 46. The lease-renewal letter is on Clara's desk; the halls show no notice of it.
- **Mailboxes are blank.** Three flaps and one empty envelope per building. With 35 residents and a plot that turns on a mail slot this is the thinnest object for its importance in the block.
- **The peephole, knob and bell do nothing** and there is no bell or knocker on any flat door at all.
- **Stairs**: no worn treads, no carpet rods, no half-landing window seat, nothing on any half landing in the four return stairs (`landings.js:516-525` is a bare slab).

---

# B. The 24 households

## B.0 Kit that every flat shares

Read this first; the per-flat entries below only list what differs.

### Structure

- **Flat footprint**: every flat fills its whole storey in front of the stair hall: u -4.93 … 4.93, z 0 … -7.94, ceiling 3.0 (`upstairs.js:181-224`). One flat per storey, except the three "studio pair" storeys, which are split down the middle.
- **Window wall**: the street wall only (z = 0). Bays (window centres, u): 44: ±1.615, ±3.57; 45: -3.326, -0.697, 2.916; 46: -3.614, -0.947, 2.643; 47: ±1.282, ±3.57; 48: -3.23, 0, 3.23 (floor 4: two dormers at -2.83 and 2.97 under a raked ceiling); 49: ±1.237, ±3.691; 50: 0, ±1.82, ±3.868; 51: ±1.192, ±3.706 (`addresses.js:4-29`). 51 floor 4 also has a skylight cut (`upstairs.js:199`).
- **Side windows, corner buildings only** (`returns.js:5-57`): 44 on the u = -4.93 wall, 45 on +4.93, 50 on +4.93, 51 on -4.93. Floor 2: at depths 1.43, 3.78, 6.25 (50: 1.20, 2.79, 4.33, 5.91, 7.27). Floors 3 and 4: the front two only (50: front three); "the two back bays were bricked in for the painted ad". Sill 0.70, head 2.42. *Not checked in play:* at 44 and 45 the rearmost floor-2 side window falls behind the chalkboard recess (B.1), and at 50 and 51 behind the bath tiles.
- **The rear wall has no windows.** Every bed alcove and bathroom on every floor is windowless.
- **Windows** (`sashes.js:138-211`): double-hung sash, brass lock and two lifts, a 0.46 m deep stool at y 0.43 (solid, no handhold), one of six dressings per window: velvet curtains on a rod, linen curtains, roman shade, roller shade with a ring pull, slat blind with a cord, or bare (`sashes.js:75-137`). Sixteen windows carry a summer air conditioner with two dials, a duplex outlet and a flex (`sashes.js:5-74`). None of it moves. No window opens, no blind draws, nothing stands on any stool.
- **No interior doors.** Every bathroom, bedroom and darkroom is entered through a doorless framed opening 1.1 to 1.2 m wide (`flats.js:46-50`, `suites.js:234-253`). There is not one door leaf, curtain or bead screen inside any flat, so nothing indoors can be opened or closed and every bathroom is in view of the room outside it.
- **No radiators on floors 3 and 4.** Each floor-2 flat has one under a window (`keepsakes.js:209-227`: 14 ribs, a bleed valve with a red wheel; u = 1.62 (44), -0.70 (45), -0.95 (46), -1.28 (47), 0 (48), 1.24 (49), -1.82 (50), 1.19 (51), z -0.32). The sixteen households above have no heat source at all.
- **No switches, sockets (except the A/C outlets), thermostats, doorbells, telephones, intercom handsets or fuse boxes** in any flat. The street intercom has nothing at the other end.

### Kitchens

- **Floor 2** (`flats.js:37-169`, `homes/supper.js:144-194`): a galley on the living-room face of the bathroom wall. From the middle of the flat outward: a base cabinet with one mug; an **oven** (door, window, three knobs, four rings, a pot, a spoon handle); a **sink** (steel inset, swan-neck tap, no handles); a cabinet with a chopping board and three fruit; a **fridge** (two doors, bar handles, three magnets each holding a thumbnail of one of the eight stock posters). Above: wall cabinets with brass knobs, or two open shelves with three jars each; a tiled splashback with two under-shelf light strips; a rail with four hooks carrying two pans and a wooden spoon. Counter top y 0.95.
- **Floors 3 and 4** (`suites.js:341-506`, `homes/supper.js:9-54`): five modules. Fridge (two doors, three magnets with blank paper); **sink** with a real bowl, strainer, trap and a one-lever swan-neck tap, and one of three leavings chosen by `n % 3`: a plate, fork and mug; three pears draining; a saucepan soaking with a wooden spoon (`suites.js:472-506`); a worktop with a board and three fruit under two open shelves of jars; **oven** with door, window, three knobs, four rings and a kettle; a worktop with three canisters; wall cabinets; a tiled splashback with a shelf, three hooked cups and six plates on top.
- **All of it is static.** No cabinet, drawer, oven or fridge opens. No tap runs. No ring lights. Every cupboard is a solid box, so there is nothing behind any door.
- The only kitchen with a gap to get into is Imani's (46, floor 3): the oven's kick plate is open 11 cm (`suites.js:369-370`, `homes/hall.js:429-516`).

### Bathrooms

- **Built by** `homes/plumbing.js:542-581` (`bathroom`), `:584-682` (`bathtub`), `:309-344` (medicine cabinet), `:345-459` (basin), `:107-304` (toilet and cistern), `homes/washroom.js:86-113`.
- 27 fixture sets keyed by resident (`plumbing.js:39-67`): seven cistern types (exposed pipe, high tank with pull chain, low tank, close-coupled, step, pressure valve, in-wall), six bowl shapes, six basin stands, a tile colour and dado height each. This is the most varied element in the flats.
- **Toilet**: seat, lid, cistern, lever or chain, stop valve, supply pipe, paper holder with a roll (a hanging sheet on half of them). **Basin**: taps, waste, trap. **Mirror or medicine cabinet** at y 1.63 over the basin: a true reflecting mirror (`mirrors.js:10`, range 2.7 m) with two glowing sconces or a strip light; the cabinet does not open. **Bath**: clawfoot roll-top or built-in, riser, shower rose, two cross-head taps (red and blue buttons on floor 2), soap shelf or a board across the tub, a shower curtain of nine velvet drapes on rings (floor 2), three bottles, a towel rail with one towel (floors 3 and 4).
- **Personal items** (`washroom.js`): a tumbler with one toothbrush per resident (children's are shorter; Hal's glass holds his own and two child-size ones, comment: "Ellie had already packed a toothbrush when Hal bought another one"), a soap pump, and one of three kits: a comb; a sprig rooting in a jar; a powder compact and lipstick. The Parks' bath has a red step stool and a rubber duck (`washroom.js:100-109`).
- **Nothing works**: no flush, no tap, no plug, no cabinet, no curtain, no light.
- **Small-scale**: the clawfoot baths stand 13 cm clear of the floor and a 7 cm visitor can walk under them; the underside carries a raised foundry stamp, face down, e.g. `ALBION • USA / 1902   No. 1808` (`plumbing.js:641-671`). Clawfoot baths: floor 2 at 44, 45, 46, 49, 50; above at 44 floor 3 and floor 4, 46 floor 4, 48 floor 3, 50 floor 4. Nothing else is under them.

### Beds

- **Floor 2** (`upstairs.js:299-314`): a platform 2.3 × 1.9 m on a solid plinth 0.43 high, a quilt, two pillows, a 1.3 m headboard panel. The plinth is solid: **there is no under-bed space on floor 2**. A bedside chest of four drawers with a lamp (`flats.js:170-181`) stands at (∓1.63, -7.04).
- **Floors 3 and 4** (`suites.js:508-540`): a bed on four legs, 26 cm clear underneath (a 7 cm visitor walks under, a 34 cm visitor does not), headboard to the party wall, one framed `artFor` print over the head. `homes/linen.js` puts one small object on each spread and, for six residents, something under the foot of the bed (listed per flat). The other sixteen beds have nothing beneath.

### Seating, storage, lamps

- **Floor-2 sofa** (`upstairs.js:325-364`): three seats, velvet, a throw over one arm, 8 to 11 cm clear underneath. Nothing is under or behind any of them except the film strip and cat at 44.
- **Suites sofa, club chair, stool, worktop, sideboard, coat rack, archive** (`suites.js:541-569`, `888-933`, `1399-1415`): the same seven pieces furnish all sixteen upper households in different tints.
  - **Sideboard**: three drawer fronts with two brass pulls each, nine blank books and a lamp on top. Does not open.
  - **Coat rack** ("A closet is a rack of clothes, hangers and storage boxes with a clear front"): an open frame with a rail, six hangers each with a plain coloured garment, two lidded boxes on the floor. This is the only wardrobe in any flat. Garments are single padded boxes; nothing can be pushed aside and nothing is behind them.
  - **Archive**: an open bookcase, four shelves of blank books or stacked boxes, a framed "study" and a pot plant on top.
- **Armchair, standard lamp, carpet, book rows** (`homes/interiors.js:169-454`): used by the hand-dressed rooms. The standard lamp has a pull chain (`interiors.js:218-246`) that does nothing. `wallBooks` and `stack` draw from a list of 100 real-looking spine titles (`interiors.js:29-130`); these are the only readable books upstairs. Books made by `suites.js:268-274` and `flats.js` jars are blank blocks.
- **Lamps**: floor 2 has two brass ceiling pendants at (±2.38, 2.07, -3) (`upstairs.js:365-370`), a desk lamp, the bedside lamp and a ceiling globe in the bath. Floors 3 and 4 have a `hanging()` pendant over each table (`suites.js:115-119`) and `lamp()` table lamps. Every one is an emissive ball, always on, the same warm tint, registered with `glow()`. No room is darker than another; no lamp is off; nobody has left a single light on, which is the title of Iris's story.

### Art on the walls: why it reads as generic

Four generators supply almost every picture upstairs:

1. **`artFor(key, variant)`** (`homes/editions.js:70-283`): ten procedural poster layouts (ferry silhouette, lit tenement window, concentric arcs, paper-cut coat, jazz sleeve, giant letters, diamond and eye, plant stem, tile triangles, stars and arcs) recoloured per resident and captioned with that resident's story title. Used over every bed, on every bedroom partition, in every pantry (three per pantry), in Dee's gallery (eight) and for the floor-2 prints. A visitor sees the same ten compositions roughly a hundred times.
2. **`print0` … `print7`** (`keepsakes.js:8-207`, `upstairs.js:55-168`): eight stock posters, one per building, reused as fridge magnets, pinboard sheets, coffee-table sheets and Iris's own editions.
3. **`sketch(title, c)`** (`suites.js:196-233`): the "study" for a resident's project. It is a tinted rectangle with thirteen random circles and the project title in italics. It stands in for Zoe's score, Fern's herbarium sheet, Gia and Gita's endgame, Hal's press pass, Otis's schooner plan, the Parks' house, Rosie's picket sign, Celeste's swan costume and Nina's stage, on desks, in archives and on walls.
4. **`framed(i)` / `photograph(i)`** (`printshop.js:145-163`): one of sixteen tiles of a single photo sheet (`neighbours`). The same sixteen faces are every family photograph in every flat, and Dee's ten drying prints, and Ruth's cinema screen.

Pictures that were made for one place only are listed in the entries below; there are about fifteen in 24 homes.

### Notes and mail

All written matter upstairs is made by `homes/post.js:8-121` (`note`, `pinned`, `sheet`, eight paper styles) and `envelope` (`:122-161`). Text is set in italic or bold Georgia, Courier or a system cursive: printed, not handwritten (owner's line 34). The content is the strongest thing in the flats and is quoted in the entries. Each floor-2 desk also carries Sal's postcard to that tenant (`dwelling.js:20-59`).

`keepsake(key, …)` (`homes/editions.js:350-374`) puts one of ten small objects (spectacles, radio, film can, cotton reels, teapot, candle, pot plant, pencils, ticket, letter) with a two-line card on every upper-floor window desk. The radio is a box with a dial; it does not play.

### What responds in the flats today (complete)

| Where | What | Lines |
|---|---|---|
| 44 floor 2 | handhold `projector cart`, `walnut table`, `editing table` | `homes/bijou.js:290`, `:391`, `homes/afterwork.js:300` |
| 45 floor 2 | handhold `boat bench`, `pedestal table`/`low table`, `Lou's writing desk` | `dwelling.js:288`, `homes/afterwork.js:135`, `:300` |
| 46 floor 2 | handhold `Iris's drafting table`, `print drawer`, tea table | `homes/afterwork.js:300`, `homes/prints.js:189` |
| 47 floor 2 | handhold `repair bench`, tea table | `homes/afterwork.js:300`, `:135` |
| 48 floor 2 | handhold `sewing table`, `pattern table`, `Mina's writing desk`, tea table | `dwelling.js:288`, `homes/fortyeight.js:373` |
| 49 floor 2 | handhold `June's writing desk`, tea table | `homes/afterwork.js:300` |
| 50 floor 2 | handhold `Artie's desk`, `the other desk`, tea table | `dwelling.js:288`, `homes/afterwork.js:300` |
| 51 floor 2 | handhold `dispatch desk`, `Ed's score table`, tea table | same |
| every floor 3/4 room with a desk | handhold `window desk` | `suites.js:811` |
| 45 floor 3 | handhold `the twins' table` | `homes/family.js:124` |
| 45 floor 4, 48 floor 3, 50 floor 3 | handhold `coffee table` | `suites.js:1127` |
| 45 floor 4 | walkable pile of fabric swatches | `homes/family.js:183` |
| 48 floor 4 | handhold `cutting table` | `suites.js:1448` |
| 50 floor 4 | handhold `developing trays`, `enlarger` | `homes/prints.js:415`, `:429` |
| 51 floor 4 | handhold `window seat`, `breakfast counter` | `homes/friday.js:169`, `suites.js:1501` |

Handholds work at 7 cm and 8 mm only (`climb.js`, `perches.js:155`). They are the single interaction upstairs: press F to be lifted onto a table top. Nothing on any table top then responds.

Self-running: Ruth's projector reels, beam and dust (`bijou.js:36-158`), her cat's breathing (`:308-383`) and alarm clock (`ruth.js:134-165`); Sol's longcase clock and pendulum (`dwelling.js:337-362`, `afterwork.js:695-729`) and gear train (`:483-541`); Mrs Park's television (`homes/channel.js:165-214`); Asha's orrery (`homes/friday.js:16-65`); a gnat over one of Fern's seedlings (`homes/prints.js:300-316`).

