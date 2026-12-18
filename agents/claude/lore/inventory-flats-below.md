# Inventory: stair halls, flats and everything below the street

Scope: (A) the eight stair halls from street door to roof headhouse, (B) the 24 households on floors 2 to 4, (C) the pneumatic post, the subway station and tracks, the bakery cellar under 45, the dig at 44 and every other space below street level. Shops, sidewalks, yards and roofs are in `inventory-shops-street.md`; they appear here only where a route starts or ends.

Written from the source, not from play; nothing was run. `file:line` refers to `src/` **as committed at `04e3f9b`** (every file cited here except `main.js`, `block.js` and `render.js` is unchanged since `5920f42`).

**Work in progress that this document does not describe.** While it was being finished another session had uncommitted changes in the tree: a new `src/works.js` (`swing()`, `slide()`, `lightSwitch()`, and a `wire()` that makes every lamp its own switch) and edits to `landings.js`, `saddles.js`, `illumination.js`, `touch.js`, `render.js`, `sound.js`, `life.js`, `visibility.js` and `main.js`. As read, that work makes the flat doors swing or answer `Bolted on the inside. A line of light shows under the door.`, replaces the static plate behind each shop with a working hall switch, and moves the peephole to 1.6 m. Sections A.4 and A.6, the "what responds" lists and the lamp paragraphs describe the committed state; line numbers in those nine files will differ in the tree. Everything else (layouts, contents, the lists of inert objects, the judgements) is unaffected.

## 0. How to read the coordinates

- **World frame**: metres, +Y up. Floors at y = 0, 4.1, 7.25, 10.4, roof 13.55 (`geography.js:8-10`). "Floor 2/3/4" below means the first, second and third residential storeys (y 4.1, 7.25, 10.4), which is how the doors are numbered (`2 • R. Ellison`, `3A`, `4B`).
- **Building frame** (used for every hall and flat; `block.js:425-433`, `geography.js:11-24`): origin on the building line at the middle of the lot. **x = u**, positive to the right as you face the building from Hudson Street. **z = -depth**: z = 0 is the street wall, z = -7.94 the back wall of the shop and of every flat (`geography.js:82`), z -7.94 … -11.0 the stair hall, z = -11 the rear wall onto the yard. Inside width u -4.93 … 4.93.
  - West side (44, 46, 48, 50): world x = -4 - depth, world z = centre - u. East side (45, 47, 49, 51): world x = 15.35 + depth, world z = centre + u. Lot centres z = 12 (44/45), 2 (46/47), -8 (48/49), -18 (50/51).
  - `id` = 0…7 for 44…51. Even ids are the west side.
- **Sizes**: the visitor is 1.75 m, 34 cm, 7 cm or 8 mm. Eye height is 0.923 × stature (`main.js:417`), so 1.615 m, 31 cm, 6.5 cm, 7 mm.
- **Culling**: each storey of each building is a `section()` (`upstairs.js:225-392`): 'stairs', 'home' (floor 2), 2 (floor 3), 3 (floor 4). Whatever is added to a flat must be inside the right section callback.

### What "responds" means here

Same four mechanisms as the ground-level inventory. For the spaces in this document the complete list is:

1. `touch()` (`touch.js:7-18`): **nothing upstairs and nothing below ground.** The only `touch` belonging to the flats is the street intercom, three buttons per building, each plays a buzzer and shows one overheard line (`landings.js:534-575`, `620`). The playable piano (`ivories.js:150`, `217`) is the Night Owl's, not June's or the Duet's.
2. `handhold()` pull-ups at 7 cm or 8 mm (`perches.js`, `climb.js`): named table and desk tops only. Complete list for the flats in section B.0.
3. Walkable micro-terrain (`terrain()`/`ledge()`/`liftedSheet()`): door saddles, a curled menu, a fabric swatch pile, a film strip, and others listed per flat.
4. Self-running animation (`animateParts`): clock hands, a pendulum, a gear train, projector reels, a breathing cat, a trembling dust ball. None can be started or stopped.

There is **no light switch anywhere upstairs or below ground**. The only switch object in the game is `toggle()` (`landings.js:194-203`), one plate on each shop's back wall at y 1.405 beside the way to the stairs (`landings.js:156`), and it is static. No lamp, pendant, sconce, safelight, television or projector can be turned on or off; `lampPower` (`moment.js:15-23`) brings the street lanterns up once after the first find. Apart from that the only light that changes anywhere is below ground: candles, one flickering work lamp and the passing train in the station (C.2), the capsule lamp in the post (C.1).

---

# A. The eight stair halls

## A.1 Common construction

**Built by**: `landings.js:489-529` `stairs()` (walls, flights, calls `landing()` for each level), `landings.js:369-432` `landing()`, `landings.js:433-488` `flight()`, `landings.js:317-368` `nook()`, `landings.js:279-313` `entrancesAt()`, `landings.js:204-277` `flatDoor()`, `landings.js:74-101` `lobby()`, `landings.js:103-191` `shopBack()`, `landings.js:60-71` `mail()`, `landings.js:47-58` `light()`, `saddles.js:217-324` `saddle()`, `yards.js:34-98` `rearExit()`, `yards.js:99-114` `sash()`, `yards.js:117-154` `back()`, `headhouse.js:11-140` `exteriorDoor()`, `headhouse.js:265-280` `headhouse()`. Survey numbers: `geography.js:28-56` `plan()`/`plans`, `geography.js:58-65` `stairPortal()`, `geography.js:66-81` yard door, roof door, headhouses, `geography.js:84-100` `entrances`.

**Layout** (building frame). The stair hall is the strip z -7.94 … -11.0 across the whole width of the lot, on every level. It has three parts:

1. **The corridor**: z -7.94 … -`divide`, full width u -4.93 … 4.93. It is 1.12 to 1.79 m deep. The flat doors are in its street-side wall (z = -7.94, some recessed up to 0.6 m into the flat). Three identical pendant globes hang along its centre line at u = -3.25, 0, 3.25, y 2.55 (`landings.js:390`).
2. **The stair core**: behind a full-height wall at z = -`divide` (`landings.js:500`). Toward the corridor this wall carries a 1.14 m wainscot with three brass rails and a brass sign `44 HUDSON / FLOOR 2` (`landings.js:397-414`). The core can only be entered at its ends.
3. **Two end bays**: floor slabs from the core's ends out to the side walls, z -`divide` … -10.95 (`landings.js:387-388`). The flights start and finish in these bays.

Two stair types (`geography.js:47-56`, `turn` flag):

- **Straight stair** (44, 46, 49, 51): one flight per storey, the full length of the core in a single lane. The way **up** starts in the bay at the `start` end; the way **down** is in the bay at the other end. Both bays are circulation. The visitor walks the whole corridor between flights on every floor.
- **Return (dog-leg) stair** (45, 47, 48, 50): two half flights in two parallel lanes with a half landing (`landings.js:515-527`). Both the way up and the way down open into the bay at the `start` end (`geography.js:58-65`: "Both flights of a dog-leg open on the same side"). **The bay at the other end leads nowhere.** That is the dead end the owner describes; see A.2.

Flights are ramps with painted string boards, a runner with two brass stripes and two handrails (`landings.js:443-468`). Walkable width is `lane - 0.032`: 1.45 m (44), 0.87 (45), 1.24 (46), 0.90 (47), 0.83 (48), 1.57 (49), 0.85 (50), 1.16 (51). The four return stairs are under 0.9 m, which is the owner's "staircases are really narrow". Along the rear wall of each flight are globe sconces over a small brass plate `2 → 3` (three per straight flight, one per return flight; `landings.js:470-487`).

Signs on every landing: the floor plate, `UP →` / `← DOWN` / `ROOF →` plates at the portals (`landings.js:415-430`), and in the return-stair buildings the bay's title. All are brass-framed cream plates in Georgia capitals made by one function (`landings.js:31-46`).

**Rear wall** (z = -11, `yards.js:117-154`): on the ground floor a service door to the yard in the `start` bay at u = `dir × (start - 0.637)`; on floors 2 to 4 a sash window above it, and a second sash in the opposite bay where that bay is wider than 1.1 m (every building; 1.22 m wide except 46's at 0.95 m). Sashes are a 'vitrine' plane with a collision solid: they do not open, there is no sill to stand on and nothing stands on them.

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
- **49, floor 4**: a vestibule 1.65 m wide and 0.8 m deep cut into the flats (z -7.16 … -7.94) with two facing doors and a plate `THE NEWSROOM ← Mel   Hal →` (`landings.js:290-296`, `geography.js:93-97`).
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

**Mailboxes** (`mail()`, `landings.js:60-71`): a painted case 1.08 × 0.96 m with three wooden flaps, each with an iron slot, a brass knob and a brass name strip (`2   R. Ellison`, `3   Clara  /  Theo`, `4   Zoe  /  Ken` and so on from `directory`, `landings.js:21-30`). One flap per building has a blank cream envelope sticking out: floor 4 at 44, 47 and 50; floor 3 at 45, 48 and 51; floor 2 at 46 and 49 (`landings.js:68-69`). Static. The flaps do not open and the envelope has no writing. Ken's apology note at 44 (`homes/hall.js:192-276`: `Mr Bell, … Check your mail slot Friday.`) refers to the watchmaker's own slot at Brass & Bell (51); the words "mail slot" occur nowhere else in `src/`, and these blank flaps are the only letter boxes behind any street door.

**Yard door** (`yards.js:34-98`): in the rear wall of the `start` bay. Open (leaf swung out 90°) at 45 and 48 only (`geography.js:68`). At the other six it is shut, half-glazed, with a plate on the inside: `KEEP LATCHED` (44), `SORT GLASS` (46), `BACK YARD` (47), `STILL HOT` (49), `NO SMOKING` (50), `MIND THE CAT` (51) (`yards.js:74-78`). Shut doors stand clear of the sill by 9.6 cm (44), 14.6 (46), 13.4 (47), 8.5 (49), 10.2 (50), 20.4 (51) (`yards.js:32`), so a 7 cm visitor walks under; a 34 cm visitor does not. A caged lamp hangs outside over each.

## A.4 Flat doors (floors 2 to 4)

**Built by**: `landings.js:204-277` `flatDoor()`, placed by `landings.js:279-313` from `geography.js:84-100`.

- Opening 1.05 m wide, 2.38 m high, in a painted frame with a brass strip on each jamb. Brass plate above the head: `2    •    R. Ellison`, `3A    •    Clara`, `4B    •    Ken` (`landings.js:217`).
- Leaf: four raised panels, a brass plate and knob at y 1.0 on both faces, two hinge barrels, and a **peephole** modelled as a brass tube through the leaf at y 1.538 (`landings.js:265`). The peephole is 8 cm below a full-size visitor's eye, has no lens and no view; this is the owner's line 22.
- **Shut doors** are solid, with a 9.8 cm gap at the bottom (`landings.js:219`, `251`), a warm glowing patch on the hall floor and in the gap (`landings.js:268-271`) and a weatherstrip. A 7 cm or 8 mm visitor walks under; nobody else gets in.
- **Open doors** are swung 90° into the flat, flat against the wall return (`landings.js:250`). They cannot be shut.
- A flat woven doormat 0.94 × 0.49 m on the hall side (`landings.js:276`).
- 45, floor 4 (Mrs Park): a paper height chart on the inside of the jamb, eight marks `Lou` / `Robin` with dates Oct 23 to Oct 26 (`landings.js:221-249`). The only door in the block with anything on it.

Which doors are shut (S) and open (O), u position, left to right as seen from the street (`geography.js:84-100`):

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

**Built by**: `headhouse.js:11-140` (door), `141-211` (street parapet), `212-264` (chimneys and turbine vents), `265-280`; top landing from `landings.js:385` with `headhouses` (`geography.js:75-81`).

- The last flight lands on a short slab inside a brick box 2.5 to 3.1 m high. Plate `44 HUDSON / ROOF`. Inside over the door a plate `ROOF   EXIT` (`headhouse.js:123`) and a caged bulkhead lamp.
- The roof door is a steel-faced leaf held open on a wall hook at every building (stencil `44 HUDSON  STAIR W/E`, `headhouse.js:87`). At 46 a hand-painted board `LATCH BULKHEAD / HEAT ESCAPES! / — SUPER` and a brick doorstop (`headhouse.js:106`). This is the only trace of a superintendent anywhere in the eight buildings.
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
| Rear sash windows | z -11, centre y = floor + 1.59 | `yards.js:99-114` |
| Yard door (knob, latch, glazing) | z -11, u = `yardDoor[id]`: -4.15 (44), 4.00 (45), 3.70 (46), -3.06 (47), 2.52 (48), 4.13 (49), -3.82 (50), -3.61 (51) | `yards.js:34-98` |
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
- **Lighting is one formula** (`illumination.js:92-98`): the hall is lit in the shader by a virtual lamp repeated every 3 m along the corridor, 2.39 m above each floor, the same strength and tint on every landing of every building. The modelled globes and sconces light nothing themselves: fixtures deeper than 8 m are left out of the lamp table (`illumination.js:15-24`). So there is no dark landing, no flicker, no pool under a particular lamp, no shadow on a stair, no daylight from the rear sashes (window light is `exp(-0.372 × depth)` from the street wall only, `illumination.js:104`) and no difference between a headhouse and a ground-floor lobby.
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
- **Armchair, standard lamp, carpet, book rows** (`homes/interiors.js:169-454`): used by the hand-dressed rooms. The standard lamp has a pull chain (`homes/interiors.js:218-246`) that does nothing. `wallBooks` and `stack` draw from a list of 100 real-looking spine titles (`homes/interiors.js:29-130`); these are the only readable books upstairs. Books made by `suites.js:268-274` and `flats.js` jars are blank blocks.
- **Lamps**: floor 2 has two brass ceiling pendants at (±2.38, 2.07, -3) (`upstairs.js:365-370`), a desk lamp, the bedside lamp and a ceiling globe in the bath. Floors 3 and 4 have a `hanging()` pendant over each table (`suites.js:115-119`) and `lamp()` table lamps. Every one is always on. **How they light** (`illumination.js:5-41`, `70-102`): each emissive piece larger than 6 cm, between 0.5 and 3 m above its floor and less than 8 m from the street wall is a point source, strength 2.58 if it hangs above 1.9 m, 0.68 or 0.56 for a table lamp. The shader uses the eight strongest per storey of a building, with a pool under each and inverse-square falloff. There are no lamp shadows and partitions do not stop light, so a bathroom globe lights the bedroom through the wall. Every upstairs lamp has one tint, `vec3(1., .708, .452)` (`illumination.js:99`); Dee's red safelight (`suites.js:1321`) is counted as an ordinary 2.58 tungsten source. Daylight is a falloff from the street windows plus a sun patch with real shadows. In a flat with more than eight ceiling fittings the table lamps contribute nothing. All 24 flats therefore share one recipe: bright at the windows, the same pendant pools at the back, the same colour. No lamp is off; nobody has left a single light on, which is the title of Iris's story.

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

## B.1 Floor 2: eight one-person flats on one plan

**Built by**: `upstairs.js:273-391` (assembly), `flats.js:37-169` `galley()` (bathroom wall, kitchen, bath), `flats.js:182-257` `flat()` (bed alcove, chest, stools), `flats.js:17-31` `studios`/`workroom()` (where the desk, equipment and sofa go), `dwelling.js:185-284` `entry()`, `dwelling.js:285-416` `studio()`, `dwelling.js:417-425` `dress()`, `keepsakes.js:209-264`, `homes/afterwork.js:129-296` `teaTable()`, `:299-462` `homeDesk()`, `homes/supper.js:195-230` `headboard()`.

**Plan** (all eight; `s` = +1 at 44, 46, 48, 50 and -1 at 45, 47, 49, 51; mirror u accordingly):

- **Flat door** in the rear wall near the middle (u from the table in A.4). It opens into an **entry zone** about 3 m wide between the bathroom's side wall (u = `edge`·s) and the bedside chest (u = -1.63·s), z -7.94 … -5.6. A pair of shoes, one untied, lies at (-1.14·s, -5.84) (`dwelling.js:264-283`).
- **Wet block** on the s side at the rear: a wall at z = `Zk` from u = `edge`·s to the party wall. Kitchen on its street face. Bathroom behind it (z `Zk` … -7.88), entered from the entry zone through a doorless opening 1.1 m wide in the side wall u = `edge`·s (`flats.js:46-50`). Basin and toilet on the rear wall, bath along the party wall at u = 4.34·s.
- **Bed alcove** on the other side at the rear (u toward -4.84·s, z -4.74 … -7.94), open to the entry zone. Its street side is closed by one of three things: a full wall (44, 47, 49, 50), a screen of fifteen oak slats 10 cm apart that a 7 cm visitor can step through (45, 51), or a 1 m bookcase with nineteen titled volumes on top (46, 48) (`flats.js:185-216`). The bed's head is to the street except at 46 and 49. On the rear wall behind the bed: a boarded dado with a brass rail and one to three prints (`supper.js:195-221`); at 46, 49 and 51 a string of ten fairy lights (`:222-228`).
- **The dead end inside the flat**: the slot between the far side of the bed and the party wall, 0.7 m wide and 1.9 m long, closed at the street end. `entry()` calls it "the recess opposite the bed" and puts "the things to take tomorrow" there: a chalkboard with the tenant's three jobs, two small prints, a 2.45 m shelf at y 1.12 with a jar of brushes and three bottles (even ids) or four books (odd ids), and two trunks at 44, 48 and 51 (`dwelling.js:185-263`). It is the only wall in each flat that says what the tenant does, and it is the least visible wall in the flat.
- **Living room**: everything forward of z -4.7 (about 9.8 × 4.7 m). Two ceiling pendants. The window desk (2.36 × 1.19 m, top 0.87), the tenant's equipment, a three-seat sofa and a low tea table go where `studios[id]` and `keepsakes.js:248-262` say. A woven rug lies under the sofa group everywhere except 44 and 50. A pot plant stands by the window at z -0.66 (`dwelling.js:423-424`).

| No. | Tenant | s | `edge` | `Zk` | Oven / sink / fridge (u) | Basin / WC (u) | Desk (u, z) | Equipment (u, z) | Sofa (u, z) faces | Tea table (u, z) |
|---|---|---|---|---|---|---|---|---|---|---|
| 44 | Ruth Ellison | +1 | 1.57 | -5.69 | 2.53 / 3.17 / 4.51 | 2.59 / 3.35 | 3.91, -2.01 | cart -3.51, -1.34 | -1.92, -2.15 rear | walnut table -1.62, -3.36 |
| 45 | Lou Byrne | -1 | 1.32 | -5.46 | -2.37 / -3.08 / -4.51 | -2.46 / -3.23 | -2.60, -1.13 | bench -4.31, -3.03 | 2.62, -2.20 west | 1.37, -2.21 |
| 46 | Iris Mora | +1 | 1.63 | -5.80 | 2.56 / 3.19 / 4.51 | 2.61 / 3.38 | -2.71, -1.64 | easel -4.19, -3.49 | 3.26, -1.06 rear | 3.04, -2.26 |
| 47 | Sol Bell | -1 | 1.75 | -5.48 | -2.64 / -3.24 / -4.51 | -2.67 / -3.44 | -3.97, -2.04 | clock -2.31, -0.88 | 3.89, -2.21 west | 2.82, -2.45 |
| 48 | Mina Adler | +1 | 1.25 | -5.77 | 2.33 / 3.05 / 4.51 | 2.43 / 3.19 | 2.39, -1.59 | machine -4.31, -1.86 | -2.26, -3.95 street | -2.11, -2.88 |
| 49 | June Lee | -1 | 1.64 | -5.75 | -2.57 / -3.20 / -4.51 | -2.62 / -3.39 | -2.22, -1.38 | piano -4.43, -2.83 | 2.66, -3.93 street | 2.64, -2.79 |
| 50 | Artie North | +1 | 1.52 | -5.60 | 2.50 / 3.15 / 4.51 | 2.56 / 3.33 | 3.98, -2.06 | typewriter desk -4.33, -1.95 | -2.06, -1.05 rear | -1.79, -2.35 |
| 51 | Ed Vega | -1 | 1.37 | -5.84 | -2.41 / -3.10 / -4.51 | -2.49 / -3.25 | -1.32, -1.30 | trunk desk -4.36, -2.28 | 3.93, -2.73 west | 2.68, -2.69 |

Kitchen fronts are at z = `Zk` + 0.74; counter y 0.95; basin mirror at y 1.63, z -7.71.

**Does nothing, same in all eight** (positions from the table): oven door, three oven knobs, four rings and pot; sink tap; fridge doors and magnets; wall cabinet knobs; hanging pans; toilet, cistern, paper roll; basin taps; medicine cabinet; bath taps, shower rose, curtain, three bottles; the four drawers of the bedside chest and its lamp (`flats.js:170-181`); the desk lamp (`upstairs.js:375-390`); two pendants; the radiator and its bleed valve; window locks, blinds, cords; the chalkboard; trunks (`dwelling.js:109-119`, lids shut); the untied shoe; the throw on the sofa arm; the pot plant.

**Dull, same in all eight**: the kitchen and bathroom are the same model with a different tint, with nothing in any cupboard and nothing on the counter beyond one mug, one board and three fruit. The bed alcove is a platform, two pillows and stock prints: no clothes, no wardrobe, no slippers, no book by the bed, no glass of water, no alarm clock (Ruth's excepted), no laundry (Ruth's paper birds excepted). There is no coat, bag, key hook, mirror, umbrella or post by any front door. No flat has a telephone, radio, record player or television. The two pendants light all eight rooms identically.

### 44, floor 2: Ruth Ellison, projectionist. Door shut.

- **Built by**: `homes/bijou.js:384-449` (and `:36-383`), `homes/ruth.js:166-171` (and `:13-165`), `homes/afterwork.js:299-462` case 0, `flats.js:189-195` (screen).
- **Layout**: the alcove wall is a **cinema screen** 2.54 × 1.50 m (centre u -3.06, y 1.59, z -4.59) between two velvet drapes, showing the stock photo sheet in 'cinema' mode. The sofa (green) faces it with its back to the windows. The **projector cart** stands at (-3.82, -1.18): a 16 mm machine lettered `BIJOU • 16` whose two reels turn, throwing a visible cone of light with drifting dust onto the screen (`bijou.js:36-158`). Window desk on the east side under the `NIGHT FARE — A PICTURE BY RUTH ELLISON` poster (east wall, z -1.98; `ruth.js:41-97`). Carpet, armchair, standard lamp, a walnut table at (-1.62, -3.36).
- **Contents**:
  - Film cans, each labelled (`bijou.js:159-184`): `BIJOU • 1967  LUCA 21/7`, `REEL TWO  NORTH PIER 1958`, `MARA • 6.24.67  SAFETY`, `HUDSON 1978  SNOW / 4`, `FERRY • 12 MAY  KODAK 7222`; a reel tagged `A-D • 10/29  return to cold storage`.
  - Walnut table (`bijou.js:384-449`): two cups, a vase of marigolds, notes `BIJOU • Oct 29 / Matinee 26 + 2 / The turnstile sticks. / Ask Dot about the reel. / Call the boy on Perry.` and `Tonight • 7 pm / 16 mm / The other end / R. Ellison, at the booth. Two seats held. DOT + SAL`.
  - Window desk (`afterwork.js:299-462`): a light table with four strips of eleven frames, a loupe, a note `Rough cut / 2:10 …`, and Sal's card "Keep me two seats in the back. / I finally got Saturday off." (`dwelling.js:20-59`).
  - Ethel, a black and white cat, asleep on the sofa at (-1.98, 0.46, -2.19), breathing (`bijou.js:308-383`).
  - Three paper birds pegged to a line over the bath (`ruth.js:13-40`, `98-116`); a wrapped sandwich on the kitchen counter at (1.89, 0.95, -5.07) (`ruth.js:117-133`); an alarm clock with running hands on the bedside chest (`ruth.js:134-165`).
  - Four framed photo tiles on the west wall; a stack of books.
  - Recess: chalkboard `BIJOU CINEMA / Matinée 2 PM / Evening 7 PM / Last show 10 PM`, two trunks.
  - Behind the radiator (u 1.81, z -0.44): a Bijou programme, `NIGHT FARE / Row M • 16 / 12 October`, with a pressed leaf in it (`keepsakes.js:228-246`).
- **Does nothing**: the projector has no switch, lamp house door or threading path that responds, and the reels cannot be stopped; the screen always shows the same still; film cans do not open; the loupe magnifies nothing; the cat does not wake, purr or move; the alarm clock cannot be set; the cinema drapes do not draw.
- **Responds**: handholds `projector cart`, `walnut table`, `editing table`.
- **Small-scale**: a strip of outtakes standing on its edge on the floor at (-4.25, -2.50), nine frames with light coming through onto the boards, made to be walked along at 8 mm (`bijou.js:185-287`). The hiding place is "past Ruth's silver film cans" at (-4.18, depth 2.60) (`homes/places.js:5`). The programme behind the radiator.
- **Dull or empty**: the best-dressed room in the block, and it still shows a film that is a still photograph of the neighbours. The bed alcove behind the screen is bare apart from three stock prints (`supper.js:212`: this flat alone gets `print1-3` instead of its own art). Nothing in the kitchen but the sandwich.

### 45, floor 2: Lou Byrne, navigator. Door open.

- **Built by**: `homes/river.js:206-291` `schooner()`, `:292-381` `cordage()`, `:382-401` `lou()`, `dwelling.js:285-307`, `afterwork.js` cases 1.
- **Layout**: boat bench against the west wall at (-4.31, -3.03) with book shelves over it; armchair (-1.43, -3.61), lamp and carpet in the middle; sofa on the east side facing west; slat screen in front of the bed (east). Two `artFor('lou')` prints on the east wall at z -3.01 and -2.01 (`upstairs.js:319-324`).
- **Contents**:
  - On the bench: a chart `NORTH RIVER  1:4800 • 1939` under a cedar lapstrake model yacht, sail number `NY 146`, tag `PIER 46 • JUNIOR CLASS / NY 146 / FRANCES P.` (`river.js:83-291`).
  - Floor at (-3.95, -4.25): a coil of three-strand rope with a fid and a tag `HUDSON • NO 45 / DUMBWAITER ROPE / REPLACED MAY 1987` (`river.js:292-381`).
  - Window desk: books, a drawing, spectacles; Sal's card "There's a little sailboat in my trunk. / Can you fix her mast again?"
  - Tea table: kettle, pencil, cup; note `Frances, / No white gloves on the boat … PIER 46 • DAY SAIL 06:10` (`afterwork.js:103-128`).
  - Recess: chalkboard `WHARF 46 / Fenders / Dock lines / Check the tide`.
  - Two framed photo tiles and nineteen titled books on the west wall.
- **Does nothing**: the model (rudder, sail, mast), the kettle, the rope, the bench's six drawer pulls (`dwelling.js:299-302`).
- **Responds**: handholds `boat bench`, the tea table, `Lou's writing desk`.
- **Small-scale**: the hiding place is "by Lou's coil of rope" (-3.62, depth 4.24). The chart under the hull is readable from the bench top.
- **Dull or empty**: a navigator's flat with no instruments: no sextant, dividers, tide table, barometer, radio, lamp from a boat, oilskins, sea boots. The one live thread (a dumbwaiter at 45) leads nowhere. The wall art is the generic set.

### 46, floor 2: Iris Mora, painter. Door shut.

- **Built by**: `homes/prints.js:38-224` `iris()`, `dwelling.js:124-184` `portrait()`, `:308-336`, `afterwork.js` case 2, `flats.js:245-255` (paint stool).
- **Layout**: easel in the west part at (-4.19, -3.49), turned to the room, on a paint-spattered drop cloth 1.9 × 2.3 m (`homes/prints.js:146-181`); a print chest at (-1.58, -3.89); armchair and lamp; sofa under the east window with its back to the glass; a low bookcase in front of the bed.
- **Contents**:
  - On the easel: an unfinished painting of a yellow cab, signed Iris (`dwelling.js:124-184`, texture `iriscab`); 24 paint tubes on the ledge, six pots and 34 spatters on the floor.
  - Two stretched canvases leaning face to the west wall at (-4.70, -1.2 … -1.5), their backs lettered `Taxi at 3:55 / Eighth Ave.   I. M.  26` and `WAITING FOR EVA • LIGHT STUDY 2`, with mitre keys and staples modelled (`homes/prints.js:67-107`).
  - A drying line along the west wall at y 2.3 with five pegged impressions, each pencilled `2 / 5`, a title (`Last Show`, `North River`, `Soho`, `Stars`, `Garment`) and `I. Mora` (`homes/prints.js:38-66`, `128-145`). The images are the stock `print0-4`.
  - Print chest: six drawers with brass pulls; on top the carved block (lettering reversed), an inking slab, a brayer and four ink tins (`homes/prints.js:182-217`).
  - Window desk: a box easel with 32 pans, a brush pot, a teapot; Sal's card "I sat for you all summer. / How come you only painted the cab?"
  - Tea table: playing cards and a `FIFTH AVE.` pack; note `Please return the tray / Bring the cards on Sunday. Your father cheats … Eva`.
  - Recess: chalkboard `WINTER SALON / Hang on Friday / Sketch new cover / Pick up ochre`.
  - East wall: twelve titled books and one photo tile.
- **Does nothing**: the six print drawers; the brayer and block (no print can be pulled); paint tubes; the canvases cannot be turned round; cards.
- **Responds**: handholds `print drawer` (top of the chest), `Iris's drafting table`, the tea table.
- **Small-scale**: a spill of cadmium red on the floor at (-4.38, -1.40) with a dried rim and one bristle in it (`homes/prints.js:108-126`); the hiding place "behind the canvases" (-4.35, depth 1.32).
- **Dull or empty**: the canvases that would tell the story face the wall and cannot be seen; the five "editions" are the building posters everyone else has on the fridge. Story title "One light on" and all lights are on.

### 47, floor 2: Sol Bell, watchmaker. Door shut.

- **Built by**: `dwelling.js:337-362`, `afterwork.js:483-541` `repair()`, `:608-694` `weights()`, `:695-729` `pendulum()`, cases 3 of `teaTable`/`homeDesk`.
- **Layout**: a longcase clock stands between the two west windows at (-2.31, -0.88) facing the room; the repair bench is the window desk turned against the west wall at (-3.97, -2.04); book shelves on the west wall; armchair, lamp, carpet mid-room; sofa on the east wall.
- **Contents**:
  - Longcase clock 2.2 m: dial with 60 ticks, hands that keep time, a swinging pendulum, two brass weights at different heights, a green trunk beside it.
  - Floor by the clock at (-2.96, -0.62) (`afterwork.js:608-666`): a third weight on its side stamped `8 LB CHIME`, a job note `BRASS & BELL / 51  Tall case … Three weights, only two to wind. Return chime weight to Eli …`, and a 39-link chain lying loose.
  - Repair bench: a velvet mat with a six-wheel brass train (32/19/37/16/24/18 teeth) that turns continuously, a tag `LUCY + SOL`, a note `B & B // bench 2 / Quarter train … won't chime till Friday.`; Sal's card "Your old watch keeps perfect time. / My fares keep asking to buy it."
  - Pinned by the books: `Lucy — … silver links? One fell out hailing a taxi …` (`afterwork.js:676-687`).
  - Tea table: three painted toy cabs and three blocks still in primer; note `Lucille, / The first cab is too long. Can you get a hacksaw up here? Don't let Mr. Bell see.  S.`
  - Recess: chalkboard `BENCH / 3290 — chime weight / 3318 — Okada, deliver / Mutual: 26-0331`.
  - Behind the radiator: the Bijou programme (as at 44).
- **Does nothing**: the clock case door, weights and pendulum cannot be touched, wound or stopped; it never strikes; the gear train cannot be stopped or turned by hand; the toy cabs do not roll.
- **Responds**: handholds `repair bench`, the tea table.
- **Small-scale**: the chain on the floor and the hiding place "by Sol's brass clock weights" (-3.26, depth 0.61); the gear train is at the right scale for an 8 mm visitor on the bench.
- **Dull or empty**: a watchmaker with one clock. No loupe, no movement under a dome, no drawers of parts, no ticking wall. The Hall watch plot runs through this man and the flat holds only the job note.

### 48, floor 2: Mina Adler, tailor. Door open.

- **Built by**: `homes/fortyeight.js:327-450` `mina()`, `:149-185`, `dwelling.js:363-377`, `flats.js:223-243` (pattern table), `homes/family.js:311-326`.
- **Layout**: sewing table against the west wall at (-4.31, -1.86) with a pattern table beside it; three paper slopers hang from a pine strip on the wall behind (`A BODICE`, `B SKIRT`, `C SLEEVE`, `CUT 2 / 5⁄8`); a rack of about fifty thread reels on the west wall at z -3.80; five bolts and a pile of folded cloth by the west window; sofa mid-room facing the street; desk under the east window.
- **Contents**:
  - Sewing machine (block model with a brass wheel), ten reels in two rows (`dwelling.js:363-377`).
  - Pattern table: notes `Mina — / I lost my grandmother's pearls getting out of 8G47, at 3.55. I left my number with you. The clasp has our initials.  D.` and `M. ADLER / 355 / D + N • shorten navy coat / Pick up by 4 on the 29th / Return spare pearl button.`; shears; and, 4 mm across, half of a gold clasp engraved `D + N` with five pearls still on the thread (`fortyeight.js:372-408`).
  - Cloth pile at (-3.79, -0.58): a hand-sewn tape reading `LEO • JANE • ROSE / JOE • ROBIN • LOU` (`fortyeight.js:409-449`).
  - Window desk: a blotter and `D — / The clasp let go in the cab. I have counted 48 pearls …`; Sal's card "Found the spare button. / It was in the meter all along."
  - Tea table: a velvet tray of eighteen pearls, spectacles; note `The little red purse / Check the lining …  D.`
  - Recess: chalkboard `ALTERATIONS / Hem, two inches / Stitch pockets / Sal's buttons`, two trunks.
- **Does nothing**: the machine (wheel, needle, treadle absent), shears, reels, trunks, the slopers.
- **Responds**: handholds `sewing table`, `pattern table`, `Mina's writing desk`, the tea table.
- **Small-scale**: "Mina's last stitch": sequins, beads and a needle on the floor at (-3.60, -0.82) (`family.js:314-326`); the clasp and pearls on the pattern table; the hiding place "by Mina's remnants of silk" (-3.41, depth 0.72).
- **Dull or empty**: no garment anywhere: a tailor's flat with no coat on a hanger, no dress form (they are upstairs at Celeste's), no iron, no mirror. The navy coat named in two notes is not in the room.

### 49, floor 2: June Lee, pianist. Door shut.

- **Built by**: `dwelling.js:378-402`, `afterwork.js:730-766` `pedals()`, `:784-801` `june()`, `homes/fortyeight.js:454-486` `hearth()`, `flats.js:245-255` (bench).
- **Layout**: upright piano against the west wall at (-4.43, -2.83) with a bench; book shelves and three photo tiles on the west wall; a stopped-up fireplace on the street face of the alcove wall at (3.10, -4.41) with a true mirror over it; armchair (-0.10, -3.88) and lamp; sofa on the east side. *Not checked in play*: the sofa (2.66, -3.93) and the hearth occupy almost the same spot; the sofa's back appears to stand against the grate.
- **Contents**: piano with 42 keys and a sheet of four staves with 84 dots (not a real score); three books on its lid; ten more stacked on the floor. Window desk: two sheets, a pencil, Sal's card "The tune you played last night / was our wedding song. Thank you." Tea table: a wrapped sandwich; note `THE NIGHT OWL / Guest list / THU 29 / June Lee Trio • S. + 1 / No charge for a driver in uniform`. Recess: chalkboard `BLUE HOUR / Sound check / One last dance / Home before dawn`. Mantel: two candlesticks, two photo tiles.
- **Does nothing**: **the piano**. The keys, lid and pedals are static, while the upright in the club two floors down plays every note (`ivories.js:150`). Fireplace, fire irons, candlesticks.
- **Responds**: handholds `June's writing desk`, the tea table. The overmantel mirror reflects.
- **Small-scale**: the pedals, with a maker's label `HAMBURG` and a coin stamped `NO. 4` beside them (`afterwork.js:730-766`); the hiding place "beside June's piano pedals" (-3.95, depth 2.99).
- **Dull or empty**: the sheet music is dots. No metronome, no records, no gig bag, no dress for tonight, though the board says there is a show at the Night Owl downstairs.

### 50, floor 2: Artie North, writer. Door shut.

- **Built by**: `homes/royal.js:139-276`, `afterwork.js:802-845` `artie()`, `dwelling.js:403-406`.
- **Layout**: typing desk against the west wall at (-4.33, -1.95); wastebasket at (-4.35, -3.32); a bookcase 2.25 m wide with about 140 titled books on the street face of the alcove wall at (-2.95, -4.41); armchair (0.06, -3.19); sofa under the west-centre windows with its back to the glass; a second desk against the east wall under the side windows. No rug.
- **Contents**:
  - A Royal typewriter with 43 lettered keycaps, two ribbon spools, a carriage lever, and page 114 in the platen: `NORTH / THE OTHER SHIFT … SEVEN  THE LONG BLOCK / At four-thirty the shadow of the water tower crossed Hudson like a closing curtain. Sal left the meter at $4.80 and got out …`, with red-pencil notes `glittering` and `Why just the two?` (`royal.js:17-74`).
  - Beside it: a cup with a tea-bag string, a ring stain, two pencils, Sal's card propped up ("You left chapter seven on the seat. / Please let the cabbie live."), five loose sheets topped `VII • extra innings / Queensboro Plaza. Wind. / Vic, on the platform, tries to comb his last seven hairs across his head.` (`royal.js:182-218`).
  - Wastebasket: 25 crumpled sheets, two on the floor, and a letter on the boards: `FRONT STREET / Books / Dear Mr. North, Thank you for sending Chapter Six. We are looking for fiction. We know who drove that cab. Cordially, R. Clay` (`royal.js:219-276`).
  - Second desk: envelopes `M. Russell, 7 Grove Street`, `EDITOR / The Gazette`, and `Draft / for Lenox / Dear Manny, I owe you two books and my life …`.
  - Pinned on the west wall: a clipping `HERE COMES THE 7 …`. Tea table: books, spectacles, `READER'S REPORT … Please send seven again.  M.`
  - Recess: chalkboard `SUBMISSIONS / City Pages / The Hudson Post / Try again`. Behind the radiator: the Bijou programme.
- **Does nothing**: **the typewriter** (keys, carriage, platen knob); crumpled sheets cannot be opened; the bookcase.
- **Responds**: handholds `Artie's desk`, `the other desk`, the tea table.
- **Small-scale**: the keyboard is lettered and sized to walk on at 8 mm; the rejection letter and paper balls on the floor; hiding place "by Artie's wastebasket" (-3.75, depth 3.31).
- **Dull or empty**: the best text in the block and the right furniture, but the bed alcove, kitchen and bath are the common kit and the walls carry the generic set.

### 51, floor 2: Ed Vega, conductor. Door open.

- **Built by**: `afterwork.js:545-606` `edDesk()`, `:846-916` `ed()`, `dwelling.js:407-414`.
- **Layout**: a desk against the west wall at (-4.36, -2.28) carrying two trunks and a railway lantern; a leather bag on the floor by the west window; two photo tiles and two book shelves on the west wall; armchair (-1.56, -3.68), lamp, carpet; score table under the west-centre window; sofa on the east wall; slat screen in front of the bed. *Not checked in play*: the west wall here is the corner wall with windows at z -1.43 and -3.78, and the photographs (z -1.23, -2.07) and book shelves (z -3.67) are hung at those positions (`afterwork.js:906-910`).
- **Contents**:
  - Lantern with a red glass that glows (`dwelling.js:410-413`).
  - Bag at (-3.72, -0.88): lettered `E. ROONEY / EASTERN DIV.`, open, papers showing, a `TRAIN ORDER • 19 …`, and three ticket-punch chads on the floor (`afterwork.js:846-905`).
  - Score table: scorecards headed `FLUSHING • 9/26` with a line "Dad calls it a hit. I have it down E4.", two salt shakers; Sal's card "Took the train for once. / You were right about the view."
  - Tea table: a photograph, a baseball, a cup; note `From Dad / Ed, I've marked the seat. You take the aisle. I won't be getting up this time.`
  - Recess: chalkboard `DESK Hudson Line / Thu 3–11 / Fri off — Mets plan / Sat 7–3`, two trunks.
- **Does nothing**: the lantern (always red, no wick, no shutter), trunks, the bag's flap, the baseball.
- **Responds**: handholds `dispatch desk`, `Ed's score table`, the tea table.
- **Small-scale**: the punch chads; hiding place "by Ed's dispatch bag" (-3.63, depth 1.22).
- **Dull or empty**: a railwayman 60 m from a disused subway platform and nothing connects the two: no timetable, no uniform cap, no punch, no watch, no map. The bag belongs to someone called Rooney and nothing says why.

## B.2 Floors 3 and 4: four plans

**Built by**: `suites.js:1177-1203` `suites()` (dispatch, bath, kitchen, hall pendant), `:949-972` `studio()`, `:973-1081` `twoBedrooms()`, `:1082-1176` `gallery()`, `:1206-1357` `feature()`, `:1416-1512` `penthouse()`, `:808-885` `workshop()` (window desk), `:585-806` `project()` (table-top models), `:318-340` `bath()`, `:341-506` kitchen. Household table: `suites.js:43-61`. Room names for the HUD: `suites.js:63-70`.

Common to all four: the **bathroom** is a box in a rear corner (x 2.44 … 4.87 on the bath side, z -5.42 … -7.88) entered through a doorless opening in its side wall at about z -6.5; bath along the party wall, basin and toilet on the rear wall, a towel rail on the inside of its front wall (`suites.js:318-340`). A pendant hangs in the entry at (0.03, -6.26) (`suites.js:1202`). Each **window desk** is 1.49 × 0.79 m, top 0.80, with a stool (`suites.js:808-885`): on it either a green mat with the generic "study", four pencils, an eraser and a pencil pot (Zoe, Fern, Celeste, Hal, Otis, Sun & Joe, Rosie, Gia & Gita, Nina), or a small block model of the resident's project (everyone else, `suites.js:585-806`); plus a lamp or a row of blank books, the resident's keepsake and card, and one or two notes.

1. **Studio pair** (44 floor 4, 46 floor 3, 49 floor 4), `suites.js:949-972`. A solid partition down the middle (x = 0) makes two studios 4.9 × 7.9 m with **no way between them**, so the studio behind the shut door (Zoe, Imani, Hal) is reachable only at 7 cm or less. In each (s = -1 left, +1 right): kitchen 3.0 m long against the centre partition, z -3.1 … -6.1; bath in the outer rear corner; entry between them; window desk at (1.20·s, -0.98); single bed at (3.63·s, -1.63), head to the party wall; open coat rack on the party wall at (4.49·s, -4.65); sideboard at (4.52·s, -3.15); a small table 1.04 × 0.66 m, top 0.70, with a stool at (2.74·s, -3.66), a pot plant and a bowl on it; a rug; one `artFor` print on the party wall at z -3.63; a pendant at (2.46·s, -3.29).
2. **Two front bedrooms and a common room** (44, 45, 47, 49, 51 on floor 3), `suites.js:973-1081`. A cross partition at z = -d (d = 3.88, 3.48, 3.81, 3.61, 3.72) and a centre partition from it to the windows (at x = 0, 0.31, -0.39, 0.24, 0) make two bedrooms, each with a doorless opening at x = ±1.30. In each bedroom: window desk at (±1.52, -0.98), bed at (±3.63, -1.42 or -1.60), a rug, a pendant, one print on the centre partition, and against the cross partition either a sideboard or a coat rack. Behind the cross partition, the common room: kitchen along the rear wall on the left (x -4.5 … -1.0); a wall shelf with a trailing plant, five jars, three folded cloths and three `artFor` prints on the west wall (`homes/supper.js:91-125`); a dining worktop 1.23 × 0.80 m with two stools, two place settings and a pendant at (-2.27, -5.59); a made-for-this-flat relief on the rear face of the cross partition at x -3.37 (`homes/dining.js`); a pinboard or mirror on the same face at x 0; bath rear right. **The pocket in front of the bath** (x 2.44 … 4.87, z -d … -5.42, about 1.6 m deep) is a dead end holding one piece: an archive bookcase, a sideboard or a dance barre.
3. **One bedroom** (45 floor 4, 48 floor 3, 50 floor 3), `suites.js:1082-1176`. Partitions at x = -1.32 (from the windows to z -4.45, doorless opening at z -3.2) and z = -4.45 make a bedroom front left: double bed at (-3.65, -1.68), sideboard, rug, pendant. Dining spot behind the bedroom at (-2.8, -5.8) in front of the kitchen. Living room front right: window desk at (2.23, -0.98), a coffee table 1.73 × 0.82 m, top 0.47, at (2.18, -3.54), seating, three pictures on the east wall at z -1.75, -2.66, -3.57 (not at 48), a sideboard on the rear wall at (1.38, -7.49) (not at 48). The pocket in front of the bath carries the household's wall feature.
4. **Loft** (46, 47, 48, 50, 51 on floor 4), `suites.js:1416-1512`, `1553-1701`. One room with the bath rear right and the kitchen rear left (on the west wall at 47 and 50). Each is laid out by hand; see the entries.

**Does nothing, all sixteen**: everything in B.0 (kitchen, bath, sideboard drawers, coat-rack garments and boxes, archive boxes, lamps, pendants, windows), plus the keepsake radio/teapot/film can on each desk, the stool, the pot plants, and the project model. The window desk can be climbed; nothing on it reacts.

**Dull, all sixteen**: the same bed, sideboard, coat rack, stool, worktop, archive and kitchen in sixteen tints, placed by formula. A household's identity is carried by (a) what is on the window desk, (b) one object on the bed, (c) one wall feature, (d) the notes. Rooms with a hand-written module (`homes/*.js`) have a fifth layer and are much better; rooms without one (Theo, Zoe, Jules, Rosie, Hal's half, Sun & Joe, Dario, Nina's own room) are a catalogue page. No upper flat has a radiator, a clock, a telephone, a mirror outside the bathroom (except Celeste, Ari & Luis and the dancers), a bookshelf with titles (except where `wallBooks` is used), slippers, laundry, a bin, a broom, a pet, a newspaper, post on the mat, or anything on the floor that is not a rug.

## B.3 The sixteen upper households

Positions are in the building frame of that storey. "Desk" means the window desk.

### 44, floor 3: Clara and Theo ("Greenwich House"). Plan 2. Clara's door open, Theo's shut; both open into the common room.

- **Built by**: `suites.js:973-1081` (n = 0), `homes/river.js:402-556` `survey()`, `:766-810` `riverMail()`, `homes/dining.js:47-78`.
- **Clara's room** (u < 0; she is a land surveyor, key `architect`): desk with a five-tower block model ("Canal Street model"), a radio keepsake with the card `THE O IN RADIO / Save the last window / for me, please.`, and a notice `44 HUDSON • 3F  RTP-8 / LEASE RENEWAL … $2,416 per month … can I still keep the studio?`. On the floor at (-0.52, -2.52) a linen survey sheet `GREENWICH VILLAGE / Lot lines • West of Sixth / C. Lin / Sheet 14  1:2500` with divider punctures; a canvas carry-all lettered `C. LIN  LAND SURVEY` holding four drawing rolls; dividers; titled books and photo tiles (`river.js:402-556`). On the bed: a tangerine on a plate. Sideboard against the cross partition.
- **Theo's room** (u > 0): desk with a glass tank model ("Tide pool": eight weeds and shells behind a pane), radio keepsake `THE PELHAM BAY HOUR / Sunday. Meet me upstairs. / I know which exit.`, note `THE BATTERY / THU, OCT 29 / ebb tide …`. On the bed: a cassette (comment: "Nell's sound effects tape"). Coat rack.
- **Common room**: cork pinboard with six pinned sheets (two "studies", four stock posters) over a shelf with a plant and six blank books (`suites.js:1051-1062`); the relief by the table is five dark window panels with gold strokes spelling R A D I O and three tangerines on the ledge (`dining.js:47-78`); archive bookcase in the bath pocket; clawfoot bath.
- **Does nothing**: the tide pool (no water movement, nothing swims), the survey rolls, the radio, the lease notice.
- **Small-scale**: the survey sheet lies flat on the floor and is drawn to be read from on top of it; hiding places "beside Clara's survey rolls" (-0.37, depth 3.02) and "Theo's room near the tide pool" (`upstairs.js:45-54`).
- **Dull or empty**: Theo's room has no hand-made content at all beyond the tank model and one note. `docs/plans.md` calls this household "Mina and Theo"; code and `docs/residents.md` say Clara.

### 44, floor 4: Zoe and Ken ("Grad Row"). Plan 1. Zoe's door shut, Ken's open.

- **Built by**: `suites.js:949-972` (n = 1), `homes/hall.js:65-376`, `:615-626`.
- **Zoe** (u < 0, cellist or violinist; shut in): an **upright piano** against the west wall at (-4.40, -3.09) in place of the sideboard and table (`suites.js:962-963`, `934-948`: 36 keys, three pedals, lamp, stool); desk with the generic "String recital" study; note "Watch the rubato at 42 …" (`hall.js:327-338`); ticket keepsake `THE REST OF IT / Start at the pencil line. / Give me a little nod.`; a photo tile on the west wall; four titled books stacked at (-3.94, -4.24). On the bed: seven peeled tangerine segments on a plate ("Esther brings Zoe hers already peeled"). Under the bed: red shoes.
- **Ken** (u > 0, typographer; the Hall watch is here): desk with a 15-drawer type cabinet model, notes `FINAL NOTICE • RENT … K. SATO … short 580` and `BOWERY LOAN & PAWN … DECLINED / Known piece, reported missing`, a proof with one inverted `e`, type blocks spelling `BEANS` (`hall.js:277-326`); letter keepsake `SIX O'CLOCK PEOPLE / Bring your coffee. / We still go at six.` A low bookcase at (3.53, -2.57) holds a book box lettered `TYPE IV`, hollowed, with **the gold repeater** inside: running hands, dial `BRASS & BELL  NEW YORK  SWISS`, lid engraved `E. H. / For all our Sundays / MAY • 1922` and nine service marks, a tag `314 • E. H.`, and a slip `Mr Bell, I lost my nerve at the door. I never meant to keep it. Check your mail slot Friday. I am sorry.` (`hall.js:65-276`). On the small table: an envelope `Evelyn / for Beans`, a pencil, a cup. Under the bed: a dog cushion, a collar and a brass tag (comment: "Buster's cushion and collar"); there is no dog.
- **Does nothing**: Zoe's piano; the watch (lid, crown, chime: it is a repeater and never repeats); the type cabinet drawers.
- **Small-scale**: the watch in its book is the best 7 cm set piece upstairs; hiding place "at Ken's specimen library" (3.81, depth 2.47).
- **Dull or empty**: Zoe has a piano, a "string recital" and no string instrument, case, stand or score in the room. Both studios are otherwise the kit.

### 45, floor 3: Sun, Joe, Little Lou and Robin Park ("The Parks"). Plan 2. Door open.

- **Built by**: `suites.js:973-1081` (n = 2), `homes/family.js:39-179` `twins()`, `homes/linen.js:35-78`, `homes/dining.js:13-45`.
- **Parents' room** (u < 0): a wider bed with a photo album on it; desk with the generic "Our house" study, a ticket `ACROSS THE WAY / For sitting on the car. / One picture of me.` and a radio `THE LATE GAME / Visiting announcer / Please do the voices`; coat rack.
- **Twins' room** (u > 0): a **bunk bed** at (3.63, -1.60) with Mrs Park's quilt hung over the rail as a fort, and on the lower bunk an airmail envelope and a letter (comment: "Frances's window envelope"); the letter is six blue lines, not text (`linen.js:58-77`). Desk with a block castle; a letter keepsake `A JOB FOR LOU / Dear Lou, / Can you come down to play?` and pencils `DEAR ROBIN / He did his own bangs. / Yours truly, Frances`. By the east wall at (4.11, -2.65) a toy-brick station lettered `GRANDMA'S` built of individually solid bricks; height marks `L | R` on a jamb; a low table with a permission slip `P.S. 3 / GROUP B / Class outing  Pier 46 … Signed Sun Park`, a crayon card `HAPPY BIRTHDAY HALMONI / WE DREW YOUR QUILT / LOU + ROBIN`, crayons, dumplings and an orange; a pinned sign `MEMBERS ONLY / Robin / roof / Lou / subway / Grandma / both` (`family.js:95-179`). Sideboard.
- **Common room**: three stock posters and eleven height ticks on the partition (`suites.js:1009-1014`); by the table a painted wooden relief of the family's street, two towers with red diamonds, a porch, and "Sun's little blue car, parked across from the house" (`dining.js:13-45`); sideboard and four small prints in the bath pocket. Bathroom: a red step stool and a rubber duck.
- **Does nothing**: the toy bricks (cannot be moved or stacked), the bunk ladder (six rungs, no climb), the crayons, the quilt fort (cannot be entered from the side, it is a row of pads).
- **Responds**: handhold `the twins' table`; `window desk` ×2.
- **Small-scale**: the brick station is built for 8 mm (`family.js:39-73`); hiding places "at the end of the twins' bunk" (4.47, depth 2.79) and "Park twins' bunk bed".
- **Dull or empty**: the parents' room is the kit with an album. No toys outside the one corner, no school bags, no drawings on the fridge (the magnets hold blank paper).

### 45, floor 4: Mrs Park ("The Sewing Room"). Plan 3. Door shut.

- **Built by**: `suites.js:1082-1176` (n = 3), `:1208-1229`, `homes/family.js:180-310` `sewing()`, `homes/channel.js:215-332`, `landings.js:221-249`.
- **Layout**: bedroom front left; living room front right with the desk, a sofa on the east wall at (4.22, -2.72), the coffee table, a **television** on a rosewood cabinet against the bedroom partition at (-0.92, -1.74) facing east; a half-finished "flying geese" quilt 1.96 × 1.59 m on a rail in the bath pocket.
- **Contents**:
  - Television (`channel.js:215-294`): **live picture**, `HUDSON / EVENING NEWS`, channel 1, an anchor who blinks, talks and looks down at her script, a clock, a ticker, four stories in rotation every 8 s: `WATER MAIN REPAIRS AT PERRY`; `NIGHT FARE FILMS DOWNTOWN / A real New York cab in the final shot`; `GOLD WATCH STILL MISSING / Family hopes for return of 1922 heirloom`; `METER RUNNING, DRIVER MISSING? / Neighbors on the lookout for cabbie Sal`. It repaints only when the viewer is within about 13 m (`channel.js:208-214`). Two dials, a tuner plate `NORTH STAR`, rabbit ears, four tapes labelled `PARKS • 1991`, `TAP CLASS`, `WEDDING`, `FIRST STEPS`, a photo tile.
  - Coffee table (`channel.js:295-332`): a lacquer tray with five cups on saucers and a ring where the sixth stood; a recipe card `수정과  Persimmon tea / Ginger in a second pot. / Steep cinnamon 20 minutes. / Bring the sugar down a bit. / A pine nut for each of you.`; a teapot.
  - Desk: five cotton reels and a small patchwork frame; reels keepsake `TWO-MINUTE VACATION / Roll up your pants. / Have a nice trip.`; note `To my good Mrs Park / If you are still missing a cup there is a man at the grate. I saw him fishing there with a bent spoon.  Lou` (`family.js:327-356`).
  - By the design wall: a pile of folded cloth with pinked swatches stamped `DAEGU • LOT 53 / COTTON POPLIN`, a pincushion, chalk, pins in the quilt, a pinned note `Lot 53 / The red from Daegu. For Robin when she's 18 …`, a standard lamp, titled books, a photo tile (`family.js:180-310`).
  - On the bed: fifteen patchwork squares. On the door jamb: the twins' height chart (A.4).
- **Does nothing**: the television's dials and the four tapes (it cannot be switched off, retuned or fed a tape); the teapot and cups; no sewing machine is in "The Sewing Room".
- **Responds**: handholds `coffee table`, `window desk`; the swatch pile is walkable (`family.js:183`).
- **Small-scale**: the swatch pile; hiding place "by the red remnants in Mrs Park's room" (3.33, depth 4.87).
- **Dull or empty**: one of the three best upper flats. The television is the only screen in the block that shows anything and the only place the game's plot is stated outright; it sits behind a shut door.

### 46, floor 3: Jules and Imani ("The Corner Flats"). Plan 1. Jules's door open, Imani's shut.

- **Built by**: `suites.js:949-972` (n = 4), `homes/hall.js:378-516`, `:627-632`, `saddles.js:151-198`.
- **Jules** (u < 0, night nurse): desk with five pill bottles, a stethoscope loop and a watch disc; radio keepsake `HUDSON STREET NIGHTS / Send the score. / I fell asleep.`; on the kitchen worktop a jury summons `MONDAY NOV 2 / 9 AM / Juror 0473` and a note of "Mel's court list / 26–104  K. Sato / Petty larceny. The watch? …" (`hall.js:378-405`). On the bed: a cassette.
- **Imani** (u > 0, baker; shut in): desk with a three-tier cake and three candles; a candle keepsake `THREE TIMES THROUGH / Sunday. Come hungry. / Learn the words.`; an order slip `IMANI • SAT 5 pm / Ari & Luis / 48 Hudson 3F / 3 tiers …` (`hall.js:339-350`); on the worktop a `Honey cake` order and three candles (`hall.js:406-428`); three stacked cake boxes at (3.83, -4.94). On the bed: three ribbons.
- **Small-scale**: **under Imani's range** (`hall.js:429-516`), entered through an 11 cm gap where the kick plate is off: a patch of unfaded floor with mouse tracks in the dust, a maker's plate `EMPIRE RANGE  No. 930116D`, the gas connector, crumbs, and a 1999 Lucky Star menu. Hiding place "through the open kick plate on Imani's oven" (0.44, depth 3.91). A 2026 menu lies under her door (A.7).
- **Does nothing**: both ovens; the cake (candles are lamp bulbs, always lit); pill bottles; the summons.
- **Dull or empty**: Jules's studio is the kit plus two notes; a night nurse asleep by day would have a blacked-out window, and the intercom line for this floor says "The night nurse is asleep", but the room is as bright as every other and the bed is made.

### 46, floor 4: Fern Dalton ("The Winter Garden"). Plan 4. Door open.

- **Built by**: `suites.js:1553-1701` `conservatory()`, `homes/prints.js:225-366` `fern()`, `:471-498`.
- **Layout**: bed at (3.66, -3.88) behind a cane screen 1.2 m high with an iron trellis over it (z -2.68); two-shelf plant stand on the west wall at (-4.45, -1.93) with ten pots; two rails across the window end at y 2.83 with nine hanging pots trailing; four small pots on brackets over the screen; a bay tree with oranges at (3.93, -1.41); a round table at (-2.48, -4.91) with a flowering pot and two club chairs on a jute rug; sideboard on the rear wall; desk in the middle of the window wall at (-0.41, -1.20).
- **Contents**: three seedling pots on the floor near (2.2, -1.2), each "a young avocado from a glass of water, still tied to a pencil", labelled `A / 17`, `B / 17`, `C / 17`, with spilt compost and **one gnat circling** over a saucer (`homes/prints.js:225-341`); a drawing of a park bench with a note `Anthony / week 8 / The old man came back today. He feeds one pigeon by name.` at (-2.22, 0.78, -4.89); a field note on the desk `FIELD NOTES / 41 / Hudson, north pit. Ginkgo. / Also a small brass boat down in the gutter.` with a painted ginkgo leaf (`homes/prints.js:471-498`); plant keepsake `BROADLEAF PLANTAIN / Miss Fern from above. / Also seen this way.`; a pressed specimen on the bed; seventeen titled books and a photo tile on the west wall.
- **Does nothing**: no watering can, tap, mister or secateurs exists; pots cannot be moved; the oranges cannot be picked.
- **Small-scale**: the gnat and spilt soil; hiding place "among Fern's plant pots" (1.95, depth 1.42). The pots are solid so there is no "inside a pot".
- **Dull or empty**: the "Herbarium" on the desk is the generic circles study and three pot plants. Plants are all one leaf shape in six greens.

### 47, floor 3: Otis and Bea West ("Pier Nine"). Plan 2. Door open.

- **Built by**: `suites.js:973-1081` (n = 6), `:1198-1201`, `homes/river.js:557-650` `sailmaker()`, `homes/dining.js:80-115`.
- **Otis's room** (u < 0): desk with the generic "Schooner" study; note `Pier 46  10/31 / O. — patch the seam at the clew …`; letter keepsake `BY PARCEL POST / Next piece is heavy. / Meet the five ten.`; folded sailcloth stencilled `NY • 146 / CONSERVATORY WATER`, grommets, waxed thread and a sailmaker's palm on the floor (`river.js:579-650`); shoes under the bed; coat rack.
- **Bea's room** (u > 0, a child): a hoist of blue, white and red signal flags in the east window at u 3.57 (`river.js:557-578`); desk with a string of five flags between two posts; note `8 butters, 2 molasses …`; pencils keepsake `TWO FISH IN A TANK / Do you know how to / drive this thing?`; three folded flags on the bed; sideboard.
- **Common room**: a brass porthole ring with twelve bolts and a model schooner on a shelf (`suites.js:1016-1030`); by the table Bea's flag: two orange fish on a teal field, slung from a spar (`dining.js:80-115`); archive in the bath pocket; an extra coat rack and stock poster on the rear wall at (1.37, -7.46).
- **Small-scale**: hiding places "by Otis's spare sailcloth" (-4.43, depth 2.71) and "signal flags in Bea's room".
- **Does nothing**: the flag hoist (no halyard to pull, though the story is that Bea signals Vera upstairs and the intercom line says "she's trying to signal you"); the porthole does not open.
- **Dull or empty**: the signalling between floors 3 and 4 is the best idea in the building and nothing lets a visitor read or send a signal.

### 47, floor 4: Vera Low ("The Chart Room"). Plan 4. Door open.

- **Built by**: `suites.js:1421-1437`, `:1230-1266`, `homes/river.js:651-760` `vera()`, `:766-810`.
- **Layout**: kitchen on the west wall; bed at (3.65, -4.22) with a shelf of six folded blankets above it; sofa under the east windows at (3.26, -1.03); a low planked table at (2.88, -2.31) carrying a model schooner on a striped floorcloth; dining worktop at (-2.29, -5.80); archive and sideboard on the rear wall; coat rack on the west wall at (-4.47, -2.95); desk at (-3.22, -1.07). **Eight signal flags** hang from a rod across the whole room at z -3.06, y 2.68. A soundings chart 1.94 × 1.28 m in the bath pocket.
- **Contents**: a **sea chest** at (-0.02, -0.79) with its doors open around a real keyhole and a lit interior, holding a note `THE 7 O'CLOCK / I got to take the wheel …  O.`, a photo tile, a plaque `Staten Island Ferry / PRESENTED TO VERA / For 32 years at the rail and 76,104 safe crossings. / WHITEHALL • 2014`, and a note of "Bea's code" (`river.js:651-760`); the same hoist as Bea's in the window, reversed; desk with a compass on a chart; a letter `Dear Whitehall, I dream about the turnstiles …`; teapot keepsake `THE FIVE TEN / Supper for four. / Bring the good teapot.`; three folded flags on the bed.
- **Does nothing**: the chest's lid and key; the compass needle (fixed); the flags.
- **Small-scale**: the chest interior is lit and entered through the keyhole side; hiding place "by Vera's sea chest" (0.75, depth 0.70).
- **Dull or empty**: the soundings chart is a grid of numbers with a compass rose, with no coast, no route and no place name (`suites.js:1231-1257`).

### 48, floor 3: Ari and Luis ("The Duet"). Plan 3. Door shut.

- **Built by**: `suites.js:1082-1176` (n = 8), `:1267-1279`, `homes/fortyeight.js:454-585`.
- **Layout**: bedroom front left; an **upright piano** against the bedroom partition at (-0.83, -1.54) facing east (`suites.js:1171`); a stopped fireplace on the east wall at (4.56, -2.71) with a true mirror over it, two photo tiles and candlesticks; sofa at (2.10, -4.77) on a round jute rug; coffee table; nine timber acoustic strips and three framed gold records in the bath pocket; a cello travelling case standing at (4.29, -4.53) labelled `L. G. • NYC / BAY RIDGE`.
- **Contents**: coffee table (`fortyeight.js:536-585`): a programme `SATURDAY / 6 pm / Ari & Luis • Piano and cello / 48 Hudson, third floor / A song our mothers sang / The Blue Danube / Repeat until the cake comes.`; an envelope `Sal / 8G47` and a card `Sal, Thank you for driving us to City Hall in the rain. Two years this Saturday. Ari & Luis`; an unfinished note `C — / I heard the last song. I was still there when you left with M. / I can't ask you to`; a cello bow, a cake of rosin, a photo tile. Desk: a music stand with a ten-line sheet and a small cello and bow; letter keepsake `SIDE B / Anyone going to Bay Ridge? / I am. Wait by the piano.`; ticket `SECOND CELLO / Grand Central Oyster Bar / Good for two`. On the bed: two sheets of ruled music and a red pencil. Clawfoot bath.
- **Does nothing**: **the piano** (36 keys, three pedals); the cello case does not open and there is no cello; the gold records; the fireplace.
- **Responds**: handholds `coffee table`, `window desk`; the mirror reflects.
- **Small-scale**: hiding place "beside the instrument case" (3.96, depth 4.42).
- **Dull or empty**: a flat for two musicians where neither instrument can make a sound and the "sheet music" is ruled lines.

### 48, floor 4: Celeste Lewis ("The Costume Shop"). Plan 4, under the roof slope with two dormers. Door shut.

- **Built by**: `suites.js:1438-1464`, `:1280-1283`, `homes/fortyeight.js:37-326`.
- **Layout**: bed front left at (-3.62, -1.45) behind a five-leaf fabric screen (z -2.87); two **dress forms** on turned stands at (-0.99, -2.90) and (-0.80, -3.93), one in a wine bias skirt, one in teal, with pin lines and hem beads; a **true cheval mirror** 0.78 × 1.88 m at (-1.96, 1.23, -2.29) with a ginkgo leaf taped to its rail; a low fitting platform at (-0.21, -2.61); a cutting table 2.1 × 1.05 m, top 0.91, at (2.74, -3.47); six lengths of cloth hanging on the east wall; a 1.9 m coat rack in the bath pocket; a rack of thread on the east wall at z -2.12; club chair; dining worktop at (-2.82, -5.65); desk at (3.55, -1.09).
- **Contents**: cutting table (`fortyeight.js:209-290`): a roll of satin, six folded remnants, shears, and four notes: `HARBOR CLEANERS / 812 • C. Lewis / Ivory silk bodice / Pick up Friday. No steam. / Paid $14.00`; `Navy silk • 18 in / Mina sent it up this way. Where did the gold corner go? Look down through the grate after the rain.`; `A — / I thought I'd have time to tell you before Thursday. We didn't mean for you to sit through that set alone.  C.`; and a struck-through start `M — / I'll bring the thermos. What if A comes too? / I won't go up there unless`. Desk: the generic "Swan costume" study; a cleaner's ticket `HARBOR CLEANERS No. 812 / IVORY BODICE … Two loose seed pearls`; reels keepsake `THE OTHER SWAN / Save me a seat. / Love, Celeste`. On the bed: a pincushion.
- **Does nothing**: dress forms (do not turn), shears, thread, the screen (does not fold), the garments on the rack.
- **Responds**: handholds `cutting table`, `window desk`; the mirror reflects the room.
- **Small-scale**: forty-one green and gold sequins and a length of unwound thread on the floor near (0.4, -2.5) (comment: "Dot still has to pick a few of the green sequins out of the floor", `fortyeight.js:298-306`); hiding place "near Celeste's dress forms" (0.53, depth 2.61).
- **Dull or empty**: the swan costume itself is nowhere; the desk has circles where the design should be. Otherwise among the best.

### 49, floor 3: Kay and Rosie ("The Union Flat"). Plan 2. Kay's door shut, Rosie's open; both open into the common room.

- **Built by**: `suites.js:973-1081` (n = 10), `homes/afterwork.js:917-962` `posterBoards()`, `:1094-1144`, `homes/dining.js:117-145`.
- **Kay's room** (u < 0): desk with a model type bed and roller ("Letterpress"); note `Meeting at 7 … Good for one vote …`; ticket keepsake `THE OTHER SEVEN / Good for one vote / Admit the chair`; two tickets on the bed. Against the centre partition at (-0.24, -2.78): **four poster boards leaning with a gap behind them**, seven drawing pins on the floor, and a pinned bill `ONE VOTE EACH / No more standing all day. Put a chair at every till …` (`afterwork.js:917-957`); eleven titled books on the west wall. Coat rack.
- **Rosie's room** (u > 0): desk with the generic "Picket signs" study; note `Yes, even on Sunday …`; pencils keepsake `HOSIERY / Thanks from the night boy / I'm sitting down to write`; a photo tile on the east wall; sideboard.
- **Common room**: three shelves of nine small prints (`suites.js:1032-1049`); by the table, Rosie's folding chair with a duck on the seat beside a red placard lettered SIT (`dining.js:117-145`); archive in the bath pocket.
- **Does nothing**: the boards (cannot be flipped; their faces are blank), the model press.
- **Small-scale**: the gap behind the boards is the hiding place (-0.52, depth 2.89); also "picket signs in Rosie's room".
- **Dull or empty**: the picket signs have no slogans on them; the only words of the campaign are on one pinned bill.

### 49, floor 4: Hal and Mel ("The Newsroom"). Plan 1 with a shared vestibule, under a low front slope. Hal's door shut, Mel's open.

- **Built by**: `suites.js:949-972` (n = 11), `:1184-1187`, `homes/hall.js:47-64`, `:351-376`, `:517-649`, `homes/linen.js:110-131`, `homes/washroom.js:8-25`.
- **Hal** (u < 0; shut in): desk with the generic "Press pass" study and a 1984 clipping `LOST / Hudson at Perry / Silver St. Christopher medal fell through the curb grate …` (`hall.js:351-362`); pencils keepsake `PENCIL CUP / Dad, roll up the rug. / I told him about Soup.`; a corkboard on the west wall at z -3.40 (`hall.js:517-614`). Under the bed: a green bank pencil with a long hair wound round it (comment: "The ninth race at Hudson Street Downs"). In the bathroom: three toothbrushes, two of them a child's.
- **Mel** (u > 0): desk with six stacked papers and a press card; an envelope `Mel / 49 Hudson, 4F` and a note `Three down / If you got GREEN, I still have it. / 5 across, at the pool.`; letter keepsake `THURSDAY NIGHT / If you got green, / I still have it.`; a corkboard on the east wall; seven tied bundles of back issues with an evening paper on top at (3.87, -5.16) (`hall.js:633-648`). On the bed: a crossword grid and a pencil.
- **The two corkboards** between them carry (`hall.js:517-614`): `VILLAGE GAZETTE / PROOF / GOLD REPEATER GONE …`; `CROP 6B / Keep his face out …`; a contact frame `06 B / 14 OCT 16.53 / ALLEY`; `Last nights on the desk …`; `6th Precinct / Case 26–104 …`.
- **Does nothing**: no typewriter, telephone, camera or radio in a newsroom; the bundles cannot be untied; the press card.
- **Small-scale**: the hair on the pencil; hiding place "at Mel's back issues of the Gazette" (3.62, depth 5.09).
- **Dull or empty**: neither studio has an `artFor` print on the party wall (the corkboards replace it), which helps. Otherwise two kit studios; all the interest is on two boards.

### 50, floor 3: Gia and Gita ("The Gambit"). Plan 3. Door open.

- **Built by**: `suites.js:1082-1176` (n = 12), `:1284-1294`, `homes/afterwork.js:963-1026` `gambit()`.
- **Layout**: bedroom front left; two club chairs facing each other across the coffee table on a tartan cloth; a second chess table (round, on a pedestal, two stools) in the dining spot at (-2.51, -5.81); a **wall chessboard** 1.76 m square in the bath pocket with discs for pieces and one brass disc marking the last move; a bookcase against the bedroom partition at (-1.00, -1.65).
- **Contents**: coffee table: a chessboard model at 1.4 scale, a chess clock and two cups at (2.70, 0.47, -3.71); the bookcase has lost its foot rail and **a dark pawn has rolled into the gap** (`afterwork.js:963-988`); a postcard carbon `Manny Ortiz / 34. Rd8+ / Your move, old friend …`; a photo tile. Desk: generic "Endgame" study; pencils keepsake `THE SECOND ROOK / Bring two soft pencils. / I want him to show me.`; teapot `ADVICE IN WRITING / Let her help this once. / It's her birthday.` On the bed: a chequered diagram with a green counter and a pencil.
- **Does nothing**: **every chess set** (three boards and a clock here; the playable set is on the pier, `pier-match.js`); the bookcase.
- **Responds**: handholds `coffee table`, `window desk`.
- **Small-scale**: the pawn under the bookcase; hiding place "by the bookcase" (-0.43, depth 1.88).
- **Dull or empty**: the wall position and the table position are not a real game (discs placed by `(i*43+j*7) % 11`, `suites.js:1291`). *Not checked in play*: three pictures hang on the east wall at z -1.75, -2.66, -3.57, where this corner building has side windows at depths 1.20, 2.79 and 4.33.

### 50, floor 4: Dee Ruiz ("Gallery West"). Plan 4. Door shut.

- **Built by**: `suites.js:1465-1491`, `:1295-1323`, `homes/prints.js:367-470` `darkroom()`, `:499-512`.
- **Layout**: kitchen on the west wall; bed front left at (-3.68, -1.80) with a partition behind it and a coat rack as a divider at (-2.12, -1.79); a **darkroom** boxed in at x 2.18 … 4.88, z -2.93 … -5.42, entered through a doorless opening in its west wall; four prints on its street face under a rail of four spotlights; a club chair and a small round table by the east window; desk at (0.25, -1.73).
- **Darkroom**: a blackout of eighteen dark drapes over the east side windows (`homes/prints.js:367-373`); a bench with three trays, each with a print and tongs; two drying lines with ten pegged prints (all tiles of the one photo sheet); a **red safelight**, the only coloured light upstairs, at (3.77, 2.69, -4.88); an enlarger on its own table at (4.40, -3.86), lettered `OMEGA / D-II`, with bellows, column scale, easel and focus crank (comment: "The head is adjustable"; it is not); a note `DARKROOM / 27 / Before frame one. / Enlarge the elbow in 7. / Sunday 10 am / Two soft pencils for Gia. / One roll of film for me.`
- **Contents elsewhere**: desk with a model camera; note `Sunday at the river / Dee, can you make two prints? I want to send his mother one. And the photographer will be in the picture this time.  Gia` (`homes/prints.js:499-512`); film keepsake `BEFORE FRAME ONE / Two soft pencils for Gia. / One roll of film for me.`; an album on the bed; three boxes of printing paper under it (`linen.js:147-154`); thirteen titled books. Clawfoot bath.
- **Does nothing**: the enlarger (head, crank, lamp), trays, tongs, safelight, the blackout, the gallery spots.
- **Responds**: handholds `developing trays`, `enlarger`, `window desk`.
- **Small-scale**: on the darkroom floor at (2.90, -4.27) a test strip of six exposures marked 5 to 30 seconds "printed from the same negative as the picture in the tray under the enlarger", and beside it at (2.91, -4.55) a ring 4 cm across with 159 pale flecks round its edge, which reads as the dried mark of a chemical bottle (uncommented; `homes/prints.js:374-413`); hiding place "in the red light of Dee's darkroom" (2.80, depth 4.57).
- **Dull or empty**: the darkroom is red only at the lamp: the room is lit like the rest of the flat. Every photograph Dee has taken is a face from the stock sheet; the eight "gallery" prints are the ten generic layouts.

### 51, floor 3: Nina Evans and Dario Cole ("Barre House"). Plan 2. Door open.

- **Built by**: `suites.js:973-1081` (n = 14), `:1003-1008`, `:1067-1072`, `homes/afterwork.js:1027-1081` `barre()`, `:1094-1144`, `homes/dining.js:147-160`.
- **Nina's room** (u < 0): desk with the generic "Little stage" study; note `Nina, I can see her feet from the aisle … Dolly cheats.  D.`; film keepsake `THE PEAS / Dolly cheats. / Watch her feet.`; pink shoes under the bed; coat rack.
- **Dario's room** (u > 0, stage electrician, key `lights`): desk with a model of lamps on a bar; a call sheet `UPSTAIRS / 5 pm / Bring blue and red gels. Tell Asha I'm sorry about the jumping during Saturn. / Row K, seats 5 & 7 • Late` with six gel swatches; ticket keepsake `LATE SEATING / Row K, seats 5 and 7 / Wait for the chain`; two tickets on the bed; sideboard.
- **Common room**: a **dressing-room mirror** 1.03 × 2.21 m with twelve bulbs on the partition (true reflection); a portable **barre** and a second mirror 1.97 × 1.66 m in the bath pocket; tape marks on the floor at (0, -4.27), a box of `PINE ROSIN`, two hairpins and rosin dust (`afterwork.js:1027-1079`); by the table two silver platters between red theatre drapes (`dining.js:147-160`); a photo tile on the west wall.
- **Does nothing**: the barre, the mirror bulbs, the gels.
- **Small-scale**: hairpins and rosin dust; hiding places "by the dancers' rehearsal mirror" (-0.18, depth 4.01) and "dancers' flat near the lighted mirror".
- **Dull or empty**: two mirrors make this the one upper flat where the visitor sees themself; nothing dances. Dario has "Spotlights" and the flat is lit by the same pendants as the rest.

### 51, floor 4: Asha Rao ("Asha's place"). Plan 4, with a ribbed skylight. Door shut.

- **Built by**: `suites.js:1492-1511`, `:1324-1356`, `:1513-1551` `refractor()`, `homes/friday.js:16-246`.
- **Layout**: a cushioned **window seat** 3.6 m long with book shelves under it across the west half of the window wall (centre -2.41, -0.72); a **brass refractor** on a wooden tripod at (0.85, -1.92) aimed over the opposite roofs; bed at (3.64, -3.91) behind a screen of five brass rods; sofa at (3.41, -2.05); archive on the west wall; a breakfast counter 1.93 m long, top 0.90, with two stools at (-2.39, -5.72); armchair, lamp and carpet mid-room; a folded step-ladder at (1.14, -5.11); a star wheel chart in the bath pocket; coat rack on the rear wall.
- **Contents**: on the window seat a brass **orrery** whose six arms turn at different rates, with a bottle of nail varnish `NO. 14 / AZURE` beside it and a dot of the same blue on the third planet (`friday.js:16-65`); ticket keepsake `LOT 16 / Good for dinner Friday. / In any weather.` On the counter (`friday.js:126-165`): a tart with two quarters gone, two forks, two cups, a teapot, an auction card `P.S. 3 • Spring auction / LOT 16  One hour at the telescope / Admit two • A. Sen / Veal 12.95 × 3 = 38.85 ! / Good for dinner Friday. / In any weather.  A.` with a ringed planet drawn on it, and a list `From Connie's box / 14 littlenecks • 2 lemons / Half a loaf, yesterday's / A splash of white / Ask for extra ice`. About 36 titled books under the seat; seven stacked on the floor; six photo tiles.
- **Does nothing**: **the telescope** (eyepiece, focus, finder, tripod rails: no view through it); the orrery cannot be stopped or turned by hand; the ladder; the skylight.
- **Responds**: handholds `window seat`, `breakfast counter`.
- **Small-scale**: under each tripod foot a brass shoe and a scar in the boards (`friday.js:229-246`); hiding place "by the foot of Asha's telescope" (1.28, depth 2.11).
- **Dull or empty**: the star chart is random dots on a grid (`suites.js:1327-1354`). A telescope the visitor cannot look through, in a game about looking.

---

# C. Below the street

World frame throughout: x runs across the street (west shop wall -4, west kerb 1.72, east kerb 9.58, east shop wall 15.35), z along the block (Perry end negative). The road surface is at y -0.12, sidewalks and shop floors at 0. Heights inside the station are given above the platform (y -5.52), inside the cellar above its floor (y -2.68), inside the post in centimetres.

## C.0 What is down there, and every way in and out

Three enclosed spaces and one pit. Nothing else below y = 0 is modelled.

| Space | Floor y | Plan | Who fits | HUD name (`main.js:491-497`, `survey.js:26-30`) |
|---|---|---|---|---|
| Pneumatic post | -0.155 (cross line -0.327) | a tube under the back of the shops on each side (x -11.55 and 22.90), eight chambers, one cross line at z -3.46 | 8 mm only (`conduit.js:42`) | `Pneumatic post`, `Pneumatic post · Cross line` |
| Hudson–Perry station | -5.52 | x 1.40 … 9.75, z -13.67 … 8.54: rain gallery and platform side by side; one track beyond a railing | every size on the floors; 7 cm or less on the shrine slate, the scupper steps and the signal shelf | `Hudson · Rain gallery`, `Hudson – Perry · Closed platform`, `The order of lost things`, `Hudson – Perry · Signal recess` |
| Old bakery | -2.68 | x 10.57 … 15.32, z 7.33 … 16.67: a vault under the east sidewalk in front of 45 | every size on the floor; 7 cm or less on the bin, peel, hearth and oven floor; 8 mm in the ash pit | `45 Hudson · The old bakery` |
| Dig | -0.30 | x -19.29 … -18.58, z 15.30 … 15.98, yard of 44 | 7 cm or less | none; stays `44 Hudson · Back yard` |

**Ways in and out (complete):**

| Where (world x, z) | Prompt down / up | Who | Levels | Lines |
|---|---|---|---|---|
| Eight shop-floor inlets at x -11.24 … -11.47 (west) and 22.59 … 22.82 (east); z 8.16 (44), 14.66 (45), 0.52 (46), -1.64 (47), -10.13 (48), -4.92 (49), -17.61 (50), -15.71 (51) | none: walk under the vent tab and down the ramp; a steering assist keeps the walker on the brass rail | 8 mm | 0 → -0.155 | `conduit.js:4-8`, `28-62`; `underways.js:67-160` |
| Post hatch on the cross line at (3.32, -3.46) | `Down to the local` / `Pneumatic post` | 8 mm | -0.327 → -5.52 | `survey.js:86-98`; `underways.js:360-383`; `station.js:139-143`, `408` |
| Three kerb grates: `DEP 01` (9.18, -9.46), `DEP 02` (2.15, -6.88), `DEP 03` (2.15, 6.15) | `Descend the grate` / `Climb to Hudson`; a taller visitor at the foot gets `Shrink and climb to Hudson` | 7 cm or 8 mm | -0.118 → -5.52 | `survey.js:9-13`, `65-82`, `99-111`; `station.js:41-191` |
| Missing vault light at (12.83, 9.87) | `Descend through glass` / `Back to the street`; taller: `Shrink and climb to the street` | 7 cm or 8 mm | 0.004 → -2.68 | `subgrade.js:4-6`, `70-98`; `bakeshop.js:93-123` |
| Dig: the spoil slope on its east side | none: walk | 7 cm or 8 mm | 0 → -0.30 | `dig.js:42-75` |

Inside the spaces there are three more prompt pairs: `Climb the slate` / `Climb down` and `Follow the cable` / `Up the cable` in the station (`survey.js:112-116`), `Climb the flour bin` / `Climb down` in the cellar (`subgrade.js:28-41`). **Those eight prompt pairs are everything that responds below ground.** No `touch`, `handhold`, `terrain`, `ledge` or `liftedSheet` call exists in `station.js`, `perry.js`, `vigil.js`, `express.js`, `riders.js`, `underways.js`, `post-houses.js`, `conduit.js`, `survey.js`, `subgrade.js`, `bakeshop.js`, `cinders.js`, `dig.js`, `archaeology.js` or `shellbank.js`. Nothing down there can be pressed, picked up, opened, lit, rung, moved or read aloud. There is no switch on any lamp.

- **How a passage runs** (`climb.js:58-113`): F starts an automatic move: a short approach, a vertical pull that takes 0.43 s plus 1.16 s per metre, a step over the rim. A grate takes 6.7 s, the hatch 6.5 s, the bakery ladder 3.5 s. The visitor can look round, and F reverses it part way (`Reverse`). Size cannot be changed until it ends (`main.js:330-333`).
- **Growing below ground** (`main.js:300-326`, `339-346`): allowed wherever the floor accepts the larger body. The platform, the rain gallery and the cellar floor take a full-height visitor; the README tells players to "grow on the platform". The post takes nobody over 8 mm, so `There’s no room to grow here. Step into the open first.` is the answer everywhere in it.
- **The clock slows with size** (`time.js:5-21`, `main.js:738-742`): city time runs at 0.28 of real time at 8 mm, 0.45 at 7 cm, 0.72 at 34 cm. The express comes every 60 city seconds and the post capsule every 25, so a 7 cm visitor waits 133 s between trains and an 8 mm visitor 89 s between capsules.
- **The guide points at the exit, never at anything to see** (`main.js:571-581`): below ground the search arrow is replaced by an arrow and one of ten texts: `Ladder to Hudson Street`, `Cross the channel`, `To the platform ladder`, `Climb off the slate`, `Return along the cable` (`survey.js:118-126`); `Ladder to the street`, `Climb off the flour bin`, `Along the peel` (`subgrade.js:22-27`); `Post junction`, `Up to the shop` (`conduit.js:63-74`).
- **Seen from the street**: the asphalt is cut away over the three grates and the hatch (`transit-light.js:8-13`) and the station is drawn whenever the camera is under y 1.96 and within 2.16 m of a grate (`render.js:1514-1516`), so a full-height visitor looking down through the bars sees the lit shaft and the floor 5.4 m below. The cellar is drawn when the camera is under y 0.25 (`render.js:1533-1534`).
- **Sound** (`sound.js:185-195`, `200-208`, `235-263`, `284-288`, as committed): street sound is filtered away; water drips at random beside the listener in all three spaces; the train has its own recording, starting nine seconds before it arrives; the shrine bell is struck six times as each train passes; a capsule passing overhead plays two notes.
- **Nobody is down there.** No figure is modelled below the street except the 41 riders inside the train. Sal never hides below ground: no entry in `main.js:79-167`, `homes/places.js`, `beyond.js` or `street.js:33-47` is below y 0. The nearest is `On the violet vault lights by the toy shop` at (12.41, 9.55) (`street.js:42`), which is on top of the cellar's glass.

## C.1 The pneumatic post: 8 mm only

### The line

- **Built by**: `underways.js:385-411` `underways()`; `:67-160` `chute()`; `:161-243` `chamber()`; `:283-315` `tube()`; `:316-384` `exchange()`; `:246-282` `express()` (the carrier); `:39-63` names, messages and `sign()`. Survey and floor `conduit.js:4-49`; steering `:52-62`; exit hints `:63-74`; carrier timing `:76-81`; light `:82-118`. Walking speed `main.js:430-442`. Built from `main.js:1062`.
- **Inlet**, one in each shop floor 0.5 m short of the back wall (shop frame: u 3.84 at 44, 2.66 at 45, 1.48 at 46, -3.64 at 47, 2.13 at 48, 3.08 at 49, -0.39 at 50, 2.29 at 51; depth 7.24 … 7.47). A brass-edged funnel 7 cm wide at the lip, narrowing to 4.8 cm, under a red enamel vent tab 3.6 × 6.6 cm bent up 1.3 cm; a floor grating of 25 bars over the ramp; two lamp beads; six screw heads a side ("Screw heads serve as bollards … The mouth is open for 8 mm travellers"); eighteen crumbs leading in from the shop; beside it a printed label 2.4 × 1.4 cm repeating the stop's sign (`underways.js:65-144`).
- **Chute**: a copper ramp 23 cm long falling 15.5 cm between brick cheeks, 27 iron cleats across it, a glow bead at every third cleat, a brass rail on each edge. At the foot two wooden door leaves stand open under an iron lintel signed `↑  44   SIDE B` (`underways.js:145-159`).
- **Chamber** (the owner's "post house"): floor 14.4 × 23.5 cm, ceiling at 4.7 cm, which is 18 × 29 × 6 body heights for the 8 mm visitor. The ramp enters one long side. The opposite long wall is brick with the stop's sign, 6.3 × 2.5 cm, at 3.3 cm; the furnished strip described in the next section runs along its foot, 3.8 cm deep. The through tube crosses between the two. Each end wall has the tube mouth in a brass ring under a board naming the next stop (`46   MARKET`), or at the four ends of the lines (44 and 45 at their +z ends, 50 and 51 at their -z ends) a blank boarded wall with a red `END OF LINE` (`underways.js:174-197`). Arrow boards `→  46   MARKET` face the ramp (`:203-218`). Floor: two rows of cream dashes along the walking line and four chevrons at the foot of the ramp, the README's "striped runner" (`:198-202`, `239-242`). Beside each tube mouth, a rack: a wooden sill with three brass standards, each holding a short cylinder, one red and two cream (`:219-225`).
- **Tubes**: bore 4.4 cm (23 metal staves), a wooden floor 4.3 cm wide with two brass rails, a ring every 15.3 cm (every third one brass), a brass sleeper and one glow lamp at each ring on alternate sides. West line at x -11.547 from z 8.16 to -17.61: 25.8 m, stops 7.6, 10.7 and 7.5 m apart. East line at x 22.897 from z 14.66 to -15.71: 30.4 m, stops 16.3, 3.3 and 10.8 m apart.
- **Cross line** at z -3.46 (`underways.js:316-359`): a T-junction on each line (between 46 and 48; between 47 and 49) with boards `EAST  •  CROSS POST →` / `← WEST  •  CROSS POST` and `EVEN    44 — 50` / `ODD    45 — 51`. A bridge 0.83 m long drops to -0.327, then a level tube runs under both sidewalks and the roadway from x -10.69 to 22.04 (32.7 m).
- **Hatch** at x 3.32 on the cross line (`underways.js:360-383`): two brass floor plates and a brass ring round the hole, wooden side boards lettered `↓   TO  THE  LOCAL`, an iron cover over it. Comment: "Boiler maker's inspection hatch. The centre of the tin floor opens into a narrow ladder shaft that runs down the west wall of the gallery." The shaft as built comes down in mid-gallery in front of the shrine (C.2), not at a wall.
- **Carrier** (`underways.js:244-282`): a second, clear pipe 9.5 mm across runs along each line 2.7 cm above the floor, on a brass hanger ring every 30 cm. One capsule a side: a cream barrel 1.5 cm long with brass collars, leather packing rings, a jewel lamp at each end and a red index mark ("a brass port with the address roll visible"). It crosses its whole line in 25 city seconds and jumps back to the start: west from 44 to 50, east from 51 to 45 (`conduit.js:76-81`).
- **Signs** (`underways.js:39-63`): each stop's board reads `44   SIDE B` and so on, with one line under it:

| Stop | Board | Line |
|---|---|---|
| 44 | `44   SIDE B` | `Cut the wax on the B side` |
| 45 | `45   TOYS` | `Kites dry by morning` |
| 46 | `46   MARKET` | `No more sugar. Bring rice.` |
| 47 | `47   LUCA’S` | `Two pies for the night shift` |
| 48 | `48   COFFEE` | `Save grounds for the roots` |
| 49 | `49   OWL` | `Tune to WNYC at nine` |
| 50 | `50   LENOX` | `The last page is in the post` |
| 51 | `51   BELL` | `Count the ticks between trains` |

- **Light** (`conduit.js:82-118`): its own shader branch. In the tubes a dim brown fill with a warm pool at each ring. In each chamber one coloured point source: orange (44), cyan (45), lime (46), deep orange (47), amber (48), rose (49), pale blue (50), red (51). A warm lamp travels with the capsule and the fill under it flickers. Daylight spills a few centimetres down each chute. Exposure is raised to 2.55 (`illumination.js:45-69`).
- **Moving through it** (`main.js:430-442`): 3.9 cm/s on foot at 8 mm. In a tube, more than 13 cm from a stop, a "tailwind" multiplies that by up to 32 (1.2 m/s); on the cross line by up to 40. A line takes well under a minute end to end.
- **Does nothing**: the capsule (it cannot be reached, ridden, stopped or opened, never halts at a stop and delivers nothing); the cylinders in the racks; the door leaves at the foot of each ramp; the tube lamps; every board; the hatch cover; the `END OF LINE` walls.
- **Responds**: walking in; the steering assist on the ramp (`conduit.js:50-62`); the tailwind; the hatch prompt; the capsule's lamp and two notes as it passes (`sound.js:251-263`).
- **Dull or empty**: 90 m of tube with one ring, one lamp and one sleeper repeated every 15.3 cm and nothing in it: no stuck carrier, dropped letter, side branch, patch, leak, chalk mark, lost traveller or chink of light from a shop floor above. The cross line is 33 m with two boards at each end and a hatch. The carrier runs out of reach overhead, so the post never brings anything a visitor can watch arrive or leave. About three quarters of every chamber floor is bare boards.

### The eight post houses

**Built by** `post-houses.js:530-532` `stalls(id)`; shared parts `post-houses.js:17-33` `pennant()` and `post-houses.js:34-39` `bulb()`; called from `underways.js:235`. The file opens: "The people down here salvage materials from the business overhead." Each house is a still life along the back wall of its chamber. Coordinates in the code are centimetres along the wall (-11.5 … 11.5), up, and out from the wall (0 … 3.8).

| Stop | Under | `post-houses.js` | What is there | Moves by itself |
|---|---|---|---|---|
| 44 | Side B Records | `post-houses.js:40-103` | A table of six stacked yellow 45-rpm adaptors carrying a 1.6 cm black disc with a red label `NIGHT FARE`. A wooden chassis 6.7 cm long with five glass valves, glowing heaters and a tag strip `V6      V5      V4      V3      V2` ("Salvaged tubes. The room started as the missing half of a hi-fi."). A coil of seven copper rings. Board `45 ONLY`. One amber bulb. | a cream tab circles on the disc |
| 45 | Tiny Town Toys | `post-houses.js:104-179` | Seven marbles 1.5 cm across, stacked four and three. A sled of eleven slats with red runner rings, carrying two crates `A. PARK` and `TAILS ↑`. Two diamond kites with bow tails on the wall. 49 dots of confetti on the floor. One cyan bulb. ("Kites for the autumn roof meet, clay marbles and a half painted sled.") | nothing |
| 46 | Hudson Market | `post-houses.js:180-229` | A dried bay leaf 5 cm long slung as a hammock on twine between two brass posts. A brass weight `10  G`. A pyramid of 26 peppercorns. Two spice tins `CLOVE` and `CANELA`. One bulb. | nothing |
| 47 | Luca’s Pizza | `post-houses.js:231-312` | A terracotta tile floor. Six bunches of herbs hung from the ceiling. A brick wall 6 cm long with seven glowing joints behind iron bars ("A mica jack light through a joint in the hearth"). Two slatted crates `LUCA’S` and `NO  SALT`. A counter with a receipt `BACK DOOR  •  5:15` and eighteen loose leaves. One orange bulb. | nothing |
| 48 | Village Coffee Co. | `post-houses.js:313-377` | A bench of three rounded wooden seats with stitched rims. Twelve coffee beans 1.3 cm long, stacked. A brass gauge 2.6 cm across lettered `LB  /  SQ IN`. One bulb. | the gauge needle climbs into the red over each 25 s dispatch cycle and drops back ("A boiler gauge measures the pressure between dispatches") |
| 49 | The Night Owl | `post-houses.js:378-423` | A crimson floor. Thirteen velvet drapes on the wall. Three armchairs of piano-hammer felt with crimson backs ("Piano hammer still bearing the tool number. Three velvet pads."; no number is drawn). A gold thimble on an iron foot. Board `SET  II   •   9:30`. Four red-orange bulbs. | thirteen strings of gold and red beads sway |
| 50 | Lenox Books | `post-houses.js:424-492` | The wall papered with 25 strips of `HUDSON  POST` stamps at 3¢, 5¢, 7¢ and 9¢. Two racks of sixteen pigeonholes holding stamped, sealed letters. A counter with three parcels `M. ADLER / 48 – 2F`, `L. VEGA / 47 – 3F`, `MRS HALL / 314` and the board `RETURN  TO  SENDER` ("Counter letter from the watchmaker. One number has been crossed out."; no crossing-out is drawn). Two bulbs. | nothing |
| 51 | Brass & Bell | `post-houses.js:493-529` | A five-wheel gear train on the wall. Six brass bells on wires. A counter with a register `5:04    50   —   HALL / 5:05    45   —   KITES / 5:06    47   —   TWO PIES` over the board `LOCAL  REGISTER`. Three large red bulbs. | the gears turn |

- **Does nothing**: every object in all eight. The turntable, valves, gauge, bells, thimble, pigeonhole letters, parcels, register, kites, sled and seats cannot be used. The bells never ring, the register never gains a line, no parcel ever leaves the return counter.
- **Small-scale**: all of it is reachable only at 8 mm, and the visitor can walk in among the pieces (most have collision). The pieces are life-size small things from the shop above, so they are not at the visitor's scale: counters stand 0.55 to 0.78 cm high, level with an 8 mm visitor's eyes, the "seats" are 1.2 cm high, over their head, and the valves are 2.9 cm tall. The rooms read as furnished for someone three or four times the visitor's size.
- **Dull or empty**: the header promises people and there are none: eight rooms with seats, counters and a register that is seconds old, and nobody in them, no bed, no food being eaten, no tool left mid-job. Each house is one-sided: a strip along one wall, with the ramp side and both end walls of the chamber bare. Only three houses answer the line on their own board (kites at 45, two pies at 47, ticks at 51). The parcels and the register are the only writing below ground that advances the main plot (C.6), and reading them means an 8 mm walk under the back of two shops.

## C.2 Hudson–Perry: the closed station

**Built by**: `station.js:403-418` `stationWorks()`; `:41-115` `catchBasin()`; `:116-191` `descent()`; `:193-326` `channel()`; `:327-339` `bulkhead()`; `:340-402` `partition()`; all called from `main.js:1063`. `vigil.js:446-488` `vigil()` with `:33-445`. `perry.js:265-298` `platformWorks()`; `:31-124` `way()`; `:125-178` `columns()`; `:179-226` `signalShelf()`; `:227-264` `edge()`; `:302-380` `mosaic()`; `:381-459` `poster()`; `:460-541` `waiting()`; `:543-591` `booth()`; `:592-648` `damp()`. `express.js:200-224` `localTrain()`; `riders.js:596-637`. Floors, names, prompts and timing: `survey.js:4-136`. Light: `transit-light.js:14-234`.

The station is two parallel rooms 22.2 m long separated by a wall 0.48 m thick (x 4.42 … 4.90): the **rain gallery** on the west (x 1.40 … 4.42) and the **platform** on the east (x 4.85 … 9.83), with the track beyond a railing. Three arches at z -10.37, 0.26 and 5.89 join them. The shrine stands in a fourth niche at z -3.46, open to the gallery only. Heights below are above the platform.

### Street grates, shafts and where each one lands

- **Catch basins** (`station.js:38-115`): at each grate an iron frame 0.56 × 0.71 m in the road by the kerb, eight load bars 6.8 cm apart with the middle pair rusted and 12.6 cm apart, a brass plate `DEP   •   01` (`02`, `03`), seven leaves stuck at one end and four that flutter when a train passes below. Comment: "A cracked pair of load bars marks the shaft with enough clearance to climb down. The brass number matches the message jammed behind the coin return at the payphone." That message is `If you can read this, / try the third grate / at :54 past the minute.` (`payphone.js:90-92`); :54 is when the head of the train passes mid-platform (`survey.js:127-132`). All three grates work, at any time.
- **Shaft and ladder** (`station.js:116-191`): a brick shaft 0.46 × 0.62 m, 1.48 m deep under the two west grates and 2.84 m under `DEP 01`; below it an iron ladder 15 cm wide hangs free to the floor, 56 rungs over 5.40 m; a green plate `↑  HUDSON` at 0.24; six translucent planes for the shaft of light; six drops of water falling in turn. *Not checked in play*: under the two west grates the brick shaft ends about 0.5 m below the vault it passes through.
- **Landings**: `DEP 01` comes down on the platform at (9.18, -9.46), 0.6 m from the railing. `DEP 02` and `DEP 03` come down on the west bank of the rain gallery; from `DEP 02` the shrine is 3.4 m away across the stream, from `DEP 03` the nearest crosswalk and arch (z 5.89) lead straight to the platform 2.7 m from the token booth.
- **Post hatch ladder** (`station.js:117-143`, `408`): 1.7 cm wide, 206 rungs over 5.19 m, a 2.5 cm square shaft for the top 1.1 m, a plate `POST   ↑` 4 cm above the floor. It lands at (3.32, -3.46), 0.44 m in front of the rungs of the shrine.

### Rain gallery

- **Layout** (`station.js:193-326`): a brick barrel vault (radius 1.51) to a crown at 4.61. Six brick ribs at z -12.77, -9.37, -5.87, -1.46, 2.85, 7.74 on stone-capped piers. Stone floor on both banks with a joint every 0.89 m. Down the middle at x 2.83 a trough 0.7 m wide and 4 cm deep carrying a stream 0.5 m wide; two level granite crosswalks at z 0.26 and 5.89. West wall: blank brick 3.1 m high with three cast pipes along it at 1.73, 2.20 and 2.66, the lowest 30 cm across, with bolted collars every 2.1 m ("Cast waste line with bolted collars. White salts powder the run."). East side: the partition with its three arches (2.3 m wide, crown at 2.98), a caged lamp each side of each arch at 2.47 (`:327-339`, `370-371`), and the shrine. Each end wall: a round outfall 2 m across behind seventeen iron rods 12 cm apart and a rusted cross bar, under a sign `CROTON  SEWER  DIST.  4 / •    1 8 8 8    •` at 2.09 (`:226-277`).
- **Contents**: the stream (it flows toward -z, ripples harder while a train passes, and has drip rings at (2.69, 6.09)). Nothing else. No object lies on either bank or in the water.
- **Does nothing**: the pipes (no valve, wheel, gauge or tap is modelled); the outfalls (a small visitor can stand between the rods, and the opening behind them is a flat black disc); the caged lamps; the water (the visitor's eye dips 4 cm in the trough; no splash, wake or current).
- **Dull or empty**: 67 m² with nothing in it. The shrine's card says things slip through the grates, "keys, coins, promises, last trains", and there is nothing under any of the three grates or anywhere in the trough: no key, coin, glove, ball, bottle cap, ticket. Everything lost has already been gathered onto one slab. Both outfalls are a sign over a dead end. The west wall is 22 m of brick and pipe.

### "The order of lost things": the shrine

- **Built by**: `vigil.js:446-488`; cloth `:396-445`; cup `:33-113`; candles `:114-177`; card `:178-221`; cranes `:223-275`; medal `:276-326`; token and pennies `:327-357`; bell `:358-394`. Floor and prompt `survey.js:16-18`, `33-35`, `116`.
- **Layout**: a dressed slate 1.73 × 0.83 m and 26 cm high standing out of the niche into the gallery: x 3.85 … 4.68, z -4.32 … -2.60. Four brass rungs 5.3 cm apart on its west face at z -3.46. `Climb the slate` from (3.77, -3.46); the top is floor for a visitor of 7 cm or less and the HUD then reads `The order of lost things`. It faces the gallery only: the platform side of the niche is blank tile carrying the Bijou poster.
- **Contents** (life-size objects; world x, z):
  - A cloth over the whole top: "A length of Mina's navy lining with two gold selvedges and a rip", navy with a gold leaf repeat, 47 cut strips hanging 15 cm down the front edge (`vigil.js:396-445`).
  - A card in a brass frame, 51 × 28 cm, propped at the back at (4.56, -3.52): `For everything that slips / through the grates — / keys, coins, promises, / last trains.`
  - Seven candles in a zigzag from z -4.14 to -2.83 at x 4.23 and 4.36: six in green glass, the third from the -z end in a bottle crown cap. Flames lean when a train passes.
  - A porcelain teacup at (4.12, -3.68): gold band, painted swallows, "A missing sliver in the lip", water inside with three floating leaves that bob.
  - Three paper cranes 4.4 cm long between z -3.36 and -3.16, folded from a `MetroCard / $1.50`, a receipt `8G47     FARE / 16:12` and a ticket `B I J O U / ROW M   16`.
  - A medal at (4.05, -3.52) lettered `SAINT CHRISTOPHER • PROTECT US •` on a "Broken double cable chain. The last loop has sprung open."
  - A subway token standing on a stone at (4.17, -3.49), and six pennies near (4.45, -3.10) dated 1968, 1984, 1986, 1997, 2001, 2024.
  - A bell at (4.43, -2.94), 0.41 above the slate: "A cracked porcelain knob and the bent wire that holds the waste bell". It swings when a train passes and is heard six times per train within 11 m (`sound.js:235-250`).
  - At the back -z corner (4.65, -4.19) a twig with nine pale paper tags, none with writing (`vigil.js:464-483`). A blue glass marble at (4.04, -4.17).
- **Does nothing**: the candles cannot be lit, snuffed or moved; the bell cannot be struck; the cup, medal, token, pennies, cranes and marble cannot be lifted or turned over; the tags cannot be read or written; nothing can be left on the slate.
- **Responds**: `Climb the slate` / `Climb down`. The flames, bell, tea leaves and candle flicker run by themselves.
- **Small-scale**: the best small place below ground. It is built for the 7 cm visitor: a ladder at their size, a cup as tall as they are, cranes to walk between, light from wicks at head height.
- **Dull or empty**: to a full-height visitor it is a knee-high slab seen from above in a dim niche, with nothing to invite kneeling or shrinking. Five of the objects come from named people upstairs (C.6) and nothing on the slate says so: the nine tags are the obvious place for a name and they are blank. Nobody tends it and nothing shows it being tended (no matches, spent wicks, fresh flower, broom).

### Closed platform

- **Layout** (`perry.js:265-298`): x 4.85 … 9.83, z -13.67 … 8.54, ceiling at 2.64. West side: the tiled face of the partition. Five green steel columns at x 8.15, z -12.27, -7.15, -2.03, 3.09, 8.22, with enamel plates `PERRY / ST` at 1.62 on two faces (`:125-157`). Four fluorescent fittings of two 1.7 m tubes at x 7.53, 2.39 up, centred z -9.71, -4.59, 0.53, 5.66 (`:158-176`). Both end walls tiled.
- **Contents**:
  - +z end wall: `STATION CLOSED  •  TRAINS DO NOT STOP`, 3.5 m wide at 1.74 (`perry.js:273-286`), and at x 8.05 a poster `HUDSON / THE  FERRY  IS  BACK / No change of trains` (`:540`). *Not checked in play*: the poster's frame reaches 1.64 and overlaps the bottom 9 cm of the notice.
  - Partition face, x 4.93 (`perry.js:300-380`): two mosaic name tablets `HUDSON – PERRY`, 2.43 × 0.67 m, centred 1.66 up at z -6.61 and 3.13: green and gold tesserae with pieces lost at one corner, rust runs and a pale scrawl ("Lost pieces reveal the mortar"). Tile bands at 0.37 and 2.43. At z -3.46, on the back of the shrine niche, a poster `BIJOU / A  WEEK  OF  WESTERNS / O C T   1 6  –  2 2`, 0.87 × 1.51 m, with four strips of paper peeling at its foot (`:381-459`; footer `INDEPENDENT DISPLAY  /  61  –  07`). A third design, `LAKE GEORGE / The early boat leaves at eight / Go by rail • $4.60`, is drawn by the same function and never hung.
  - Bench at (5.28, -6.51) under the -z tablet (`perry.js:461-496`): a five-slat seat 2.34 m long at 0.46 on three iron frames, a slatted back whose middle slat is broken out over 52 cm, and on the front rail "The slot cut for the missing plaque, with one screw still in place" at (5.52, -5.93).
  - Token booth at (5.43, 3.15) against the partition, facing the track (`perry.js:543-591`): a green boarded base 1.84 × 0.97 m and 0.95 high, glazed above, a fascia `TOKENS    •    CHANGE`; a window of 27 brass bars with a speaking ring at 1.58 and a rail at 1.28; a metal counter with seven grooves; `15¢ / EXACT  FARE` at (5.91, 2.61), 1.43 up; a `CLOSED` card hung crooked at 1.80. "At toe height a brass token leans against the bottom bar": at (6.03, 2.94), 1.6 cm across. The inside is an empty glazed box: no door, stool, till, ledger, lamp or calendar. *Not checked in play*: it stands directly in front of the z 3.13 name tablet, which can then only be seen through its two panes.
  - Sealed exit in the -z end wall at (6.45, -13.53) (`perry.js:497-520`): four stone steps 2.43 m wide, a brick infill from the top step to the ceiling, a gate of 21 green bars in front of it, two handrails, and `↑  EXIT  ·  PERRY ST / SEALED   1962`. Comment: "Original closed exit. The climb continued up the left wall."
  - Two hanging signs `DOWNTOWN    •    LOCAL` at x 7.02, 2.05 up, z -6.02 and 4.58, lettered on both faces (`perry.js:521-539`).
  - Four ceiling leaks at (5.26, -9.22), (6.44, -1.02), (7.61, 7.47), (8.99, -7.12) (`perry.js:592-648`): fourteen stalactites with a hanging drop each, nine beads of water on the floor, nine fallen fig leaves that lift and turn over when the train passes.
  - Edge (`perry.js:227-264`): a yellow nosing strip, a kick board 23 cm high and a green railing to 1.16 with 93 pickets for the whole length. "The locked grille is a physical limit at the platform nosing. It leaves the view through the car windows clear at eye height." It has no gate.
- **Does nothing**: the booth (window, rail, grooves, `CLOSED` card: nothing to buy and nobody to ask); the token (it cannot be picked up, and there is nowhere to spend it); the bench (no sitting; clear floor under it); the exit gate, steps and handrails; the hanging signs and column plates; the tubes and caged lamps (no switch in the station); the posters; the leaks (the drops hang and never fall).
- **Responds**: nothing on the platform itself. The leaves and the lean of the candle flames answer the train.
- **Small-scale**: the token at toe height. Under the bench: 0.44 m clear and empty. The scuppers, next.
- **Dull or empty**: 110 m² holding a bench, a booth, a sealed stair and two posters, all against the walls; the floor between the columns is bare apart from leaves under the leaks. Nothing was left by the last passengers or by anyone since: no newspaper, clock, phone, scale, vending machine, map, timetable, turnstile, broom, lantern, bucket under a leak. There is no fare line at all, so the booth sells tokens for nothing. The closure has one date on one sign. Luca's carbon upstairs says two large pies went to the "night shift, by the old platform" on October 29 (C.6); there is no box, crust, bottle, chair or shift here.

### Platform edge, scuppers and the signal recess

- **Built by**: `perry.js:179-226`, `231-246`; `survey.js:19-24`, `36-39`, `112-115`.
- Five gaps 12 cm wide in the kick board at z -11.14, -7.51, -3.89, 1.88 and 5.75 ("Gaps take wash water through the kick board"). A visitor of 7 cm or less can step into each. The one at z 1.88 is signed `SIG   12   ↓` with seven brass marks on the floor leading to it; there `Follow the cable` goes down nine brass cleats to an iron shelf 1.01 below the platform edge (x 9.87 … 9.97, z 1.27 … 2.49).
- **On the shelf**: three cables; a green box with a plate `R. DAVIS   /   1958 / TRIP   4B`; a blown glass fuse lying beside it ("A blown signal fuse, the old ID and the initials on the replacement"); an amber pilot lamp. Opposite, lit by that lamp, the maker's roll on the web of the near rail: `100 ARA-B   BETHLEHEM   1931   IIIIII` (`perry.js:77-89`). `survey.js:19-20`: "One slot opens over a narrow maintenance shelf, level with the rolled inscription on the web. No access to the line itself." HUD `Hudson – Perry · Signal recess`.
- **Does nothing**: fuse, box, plate, pilot, cables. It is a view of a rail and a way back.
- **Dull or empty**: the other four scuppers are a step 7 cm deep with nothing in them.

### Track and the express

- **Track** (`perry.js:29-124`): bed 1.2 below the platform; one track (rails at x 10.67 and 12.18) on timber ties with tie plates, four-hole joint bars and copper bonds; a third rail at x 13.05 under a timber cover board on insulator stacks; the far wall at x 13.5 carrying eleven sagging cables on posts, seven enamel signs `H – P / LOCAL`, one red signal lamp at z 2.25 and one green at z 8.99, both always lit. "One local track was taken up. The remaining through line still carries the express". The tunnel is modelled 44 m each way and ends in black.
- **Train** (`express.js:200-224`, `survey.js:127-136`): five cars 18.3 m long, numbers 3552 to 3556, an `A` bullet, `FULTON ST`, `8 AV EXP`, `8 AV   EXPRESS`. It runs toward +z at 18 m/s once every 60 city seconds and is in the station for about six. Inside: seats, poles, straps and car cards `BIJOU CINEMA   •   LATE SHOW`, `GO BY TRAIN   /   8 AVENUE`, `MISSING A GLOVE?    LOST + FOUND` (`express.js:178-190`).
- **Riders** (`riders.js:33-77`, `596-637`): 41, "Eight groups per car. The Kleins share a single two-seat window." Each has a coat, a lining, a pose (read, rest, stand, hang, asleep, window) and one thing in hand. Books: `Power Broker`, `Austerlitz`, `Nocturnes`, `Here Is New York`, `The Lonely City`, `Metamorphosis`, `Lunch Poems`, `The Mezzanine`, `Age of Innocence`. Papers: `Crossword`, `Oggi`, `Playbill`, `Night Fare`, `Brass & Bell`, `Side B`. Also a dog `Barnaby`, a `Rabbit`, a violin, a bass, a horn, a twin-lens camera, a fern, flowers, swatches, pottery, a thermos. The heads reuse the neighbours' sculpted heads. One rider at a window (`Last Fare`) turns their head while passing mid-platform (`riders.js:632`).
- **Does nothing**: the train never stops, slows, sounds a horn or opens; nothing can be waved, thrown or signalled; no rider reacts to the visitor; neither signal changes for the train.
- **Dull or empty**: the largest crowd in the game is on view for six seconds a minute at 65 km/h behind a railing. None of the 41 props can be read at that speed, and the one rider who looks out does so whether or not anyone is there.

### Light

`transit-light.js:14-234`. The station has its own shader and does not use the lamp table that lights the flats. Sources, all in the code: a rake of light with bar shadows under each grate, cool under `DEP 01` and warm under the other two (`:136-150`); a sodium-coloured caged lamp at each arch, the ones at the -z arch stuttering briefly every 7.7 s (`:151-159`); cool fluorescent light from the four fittings, on the platform side only (`:160-165`); the amber bulb under the lip raking across the rail brand (`:166-171`); seven candle wicks with their own jitter, gone within about half a metre and only on the gallery side (`:172-188`); the train: a headlamp sweep along the walls, then strobing window light on the tile, spilling through the arches into the gallery (`:55-63`, `189-195`); orange and cold reflections in the stream (`:196-201`); distance fog to blue-black from 2.5 m (`:228-229`). Every `glow` part pulses together once a second (`:222-224`). Exposure target 1.65 (`illumination.js:45-69`).

This is the only place in the game where the light is motivated by sources, differs from one end of a room to the other and changes over time. What it lacks: every lamp is on and none can be worked; no bay is dark; the grate shafts do not follow the hour or the weather; the visitor casts no shadow and carries no light.

## C.3 The old bakery: a vault under the east sidewalk in front of 45

- **Built by**: `bakeshop.js:26-129` `vaultLights()` (the glass, the hole, the ladder), `:130-279` `bakehouse()`, called from `block.js:406`; `cinders.js:10-27` `peel()`, `:28-95` `ashPit()`, `:113-165` `footprints()`, `:166-243` `storeFloor()`. Floors, prompts and guide texts `subgrade.js:4-98`. Light `below-light.js:1-63`.
- **What it is**: not under the toy shop but under the sidewalk in front of it; its east wall is on the building line. Comment: "The 1921 vault ends just shy of the water main. The modern cellar continues east at the same depth. Its brickwork bonds into this arch." (`bakeshop.js:180-181`). No modern cellar is modelled; the coal door in that wall is the end of the space.
- **Layout**: one brick room x 10.57 … 15.32, z 7.33 … 16.67 (4.75 × 9.34 m), about 2.5 m high, stone floor, plain brick on all four sides. Heights below are above its floor.
  - **Ceiling glass** centred (12.51, 9.55) (`bakeshop.js:26-109`): an iron frame of 13 × 11 violet prisms at 10.6 cm pitch, a cast plate `RUGGIERO   •   BAKERY      1921` along one edge, one prism replaced by a granite block with a crack, one missing at (12.83, 9.87), seven glass splinters on the ledge beside the gap.
  - **Ladder** under the gap at (12.83, 9.91) (`bakeshop.js:110-123`): two wires 5 cm apart and 55 rungs, 2.64 m. A ladder for the 7 cm visitor; anyone taller at its foot is shrunk to use it.
  - **Oven** on the west wall, centred z 9.55, facing east (`bakeshop.js:185-261`): brick, 2.1 m wide, 2.24 high, 0.9 deep. An arched mouth 1.23 m wide from the oven floor at 0.79 to a crown at 1.91, a ring of 29 voussoirs, two iron buck-stays with seven bolts each, an iron band lettered `M. BIANCHI  •  N.Y.    1921` at 2.15. No door, no fire. A stone hearth shelf 1.73 × 0.46 m at 0.84 in front of the mouth. Inside, 42 lumps of clinker and ash; on the shelf, 68 pale crumbs.
  - **Ash pit** under the hearth, z 9.43 … 10.07 (`cinders.js:28-95`): an iron door 0.49 × 0.37 m hung 4.7 cm clear of the floor, nine slider bars across its lower half ("A real slider leaves nine clear slots"), a ring pull at 0.20, a tag `DRAFT    •    2` at 0.34. Behind it a firebrick slot 0.64 m wide, 0.97 deep and 0.19 high with up to 237 cinders either side of a clear lane and seven clinker mounds across the back.
  - **Peel** (`cinders.js:10-27`): "A full size ash handle, diagonal in plan. Both ends now bear weight." A blade 41 × 44 cm lying on the hearth shelf, a bronze socket with two screws, and a 2.09 m handle with four bronze ferrules running from (12.00, 10.44) at 0.87 down to the lid of the first flour bin at (11.53, 12.46) at 0.64.
  - **Four flour bins** along the west wall (`bakeshop.js:152-179`): x 10.71 … 11.62, centred z 12.65, 13.66, 14.68, 15.69; each 0.76 m wide and 0.59 high with two battens on the lid and two on the face; stencils on the east faces at 0.26: `HIGH GLUTEN /   50 LB`, `SEMOLINA / 10  X  5 LB`, `BREAD TINS / LONG`, `LINERS • NO. 8 / 11/34`. On the first bin: ten bronze staples up its face at z 12.38 ("A proper foothold for a short climber") and a chalked `SCRUB / FRIDAYS`, 11 cm wide, at (11.62, 12.89), 0.48 up (`cinders.js:224-242`).
  - **Coal door** in the east wall at z 13.78 (`bakeshop.js:132-151`): boards 1.32 × 2.05 m between iron jambs, two iron straps, a latch bar 0.52 m long at 0.96, a sign `45    •    COAL / CLOSE AFTER USE` at 1.50. Shut. On the floor in front of it up to 149 lumps of anthracite from 0.4 to 2.2 cm, fanning 0.85 m into the room with a lane left clear through them, and in that lane one larger iridescent lump at (14.73, 13.84) (`cinders.js:166-195`, `below-light.js:54-61`).
  - **Lamp**: one caged bulb on a rod at (11.80, 10.34), 1.80 up, beside the oven mouth (`bakeshop.js:263-277`).
- **Contents on the floor** (legible from 7 cm down):
  - A mouse trail of 179 steps (`cinders.js:113-165`; "two small, four-toed front paws", a tail line, "A narrow trail turns behind the bins towards the coal hatch"): from (11.70, 12.16) along the faces of the bins to z 15.93, east along z 16.17, then back down x 14.93 to (14.93, 13.77), a third of a metre in front of the coal door. No mouse is modelled.
  - Flour, drawn in the shader along the same line (`below-light.js:22-44`), with a spill at (11.88, 15.58) at the foot of the fourth bin, a wavy drag mark and one boot print 10 × 24 cm at (11.98, 15.65). The comment names "the torn sack"; there is no sack.
  - At the foot of each bin 88 flour grains and seven pale scrapes in the wood; a dark line on the bin faces 5 cm up (`cinders.js:197-223`, `below-light.js:45`).
- **Light** (`below-light.js:1-63`): a grey fill, bluer toward +z; a violet shaft under the glass, full within 0.6 m of its centre and gone by 1.4 m; the bulb, warm, falling off with the square of distance; and the lattice of the prisms thrown onto the back of the vault (the +z end wall and the last two or three metres of floor and side walls) as violet squares that widen with distance, with one white square for the missing prism ("A clear white gap marks the ladder"). Inside the ash pit, warm bars between the slider bars, fading inward. Nothing changes with time. Exposure target 2.12 (`illumination.js:45-69`).
- **Does nothing**: the oven (no door to open, no fire to light, the clinker cannot be raked); the ash door, its ring pull and draught tag; the peel (cannot be lifted, slid or pushed into the oven); the bins (lids fixed, solid inside); the coal door and its latch bar; the bulb.
- **Responds**: `Descend through glass` / `Back to the street` (taller, at the foot: `Shrink and climb to the street`); `Climb the flour bin` / `Climb down` at (11.69, 12.38) (`subgrade.js:28-41`, `70-98`).
- **Small-scale** (`subgrade.js:42-59`): for 7 cm or less the first bin's lid, the peel handle (a walking line 4.6 cm wide and 2 m long), the hearth shelf and the oven floor 5 cm below it are floor, so the visitor walks up the peel and into the cold oven among the clinker. For 8 mm only, the gap under the ash door ("A slot at the foot of the furnace, open to a standing visitor of eight millimetres. The door is held off the floor by its lower hinge") leads into the cinder slot. The coal fan, the iridescent lump and the paw prints are at the same scale.
- **Dull or empty**: at full height this is a brick box with an oven, four crates and a door, and some 30 m² of bare floor. No table, trough, rack, sack, scale, tin, cloth, shelf, hook, calendar or tool other than the peel. Nothing is in the oven but clinker and nothing in the bins at all. The good material (prints, coal, cinders, flour, the violet lattice) is at floor level and needs 7 cm. The room is a 1921 bakery by two cast plates only: nothing says who Ruggiero or Bianchi were, when the baking stopped, or what the toy shop does with the space. The street does name it: 45 is the `RUGGIERO` building of 1852 (`addresses.js:7`), Tiny Town's doorstep mosaic reads `RUGGIERO  •  PANE  •  1921` (`shopfronts.js:33-38`), the painted ad on its side wall reads `RUGGIERO / BREAD   •   CAKES` (`returns.js:139-147`), and Lou Byrne's hint is `The old bakery is right under the toys. He found the part of the pavement that lets the light in.` (`witness.js:72-75`). None of that is answered below, and Sal never hides down here.

## C.4 The dig in the yard of 44: it does not lead below

- **Built by**: `dig.js:1-11` (`cut`), `:42-75` `excavation()`; `archaeology.js:385-495` `trench()`, `:366-384` `stratigraphy()`, `:266-347` `kitchen()`, called from `yards.js:237`; `shellbank.js:98-175` `shellBank()`, `:216-251` `seep()` with its springtails (`:176-215`). The yard around it is in `inventory-shops-street.md`.
- **Layout**: one flag lifted ("The first gardener lifted the second paving stone from the west end"), leaving a pit 0.68 × 0.71 m and 0.30 m deep at world x -19.29 … -18.58, z 15.30 … 15.98. The east side is a spoil slope 0.43 m long; the other three faces are cut earth.
- **Contents**:
  - Three strata in each cut face: 8 cm of topsoil, a 5 cm pale band, 17 cm of dark fill, with 18 rootlets hanging in each; 310 clods on the slope and bottom.
  - In the west face: a corner of blue willow transferware and nine rim fragments ("A surviving corner of blue underglaze transferware with a willow"); an oyster valve; a clay pipe stem; a bisque doll's leg with a painted boot, "the knee broken clean off".
  - By the +z side face, half a brush handle 12 cm long with twenty empty tuft holes; on the bottom a striped clay marble 2.2 cm across.
  - At the foot of the west face, one course of seven bricks laid as headers on an arc of radius 0.51 m, concave toward the pit ("A header bond. The narrow ends are exposed to the inside of a circular shaft. The radial joints collect lime and fragments of ash."). The visitor in the pit is standing inside the top of a round brick shaft about a metre across, on its fill.
  - On the bottom a film of seepage 16 cm long with 27 springtails, four of which jump every few seconds, and nine worm casts.
- **Responds**: real ground for a visitor of 7 cm or less, who walks down the slope and round individual clods and bricks (`dig.js:47-48`: "Ordinary walkers step around the trench. At smaller scales, the sloping side leads down a body length at a time"). Taller visitors are kept out.
- **Does nothing**: every find. Nothing can be picked up, brushed, turned over or read, and none has a label or a card.
- **Verdict**: a closed pit and the best-dressed half square metre in the yards. The curved lining is the one thing in the game that says there is a shaft under 44, and its fill is the floor. No opening, no prompt, no HUD name, no guide text; the pit is 7 m west of the post line under the back of the record shop and nothing joins them.

## C.5 Things that look like a way down and are not

- **Three manhole covers** in the roadway (`curb.js:20-24`, `street.js:562-626`): `C O N  E D` / `N E W   Y O R K` at (3.91, 3.51), `N Y C   S E W E R` / `MADE IN INDIA` at (7.40, -2.10), `E C S` / `E M P I R E   C I T Y` at (6.11, -17.81). Iron lids 0.85 m across with five slots and six nuts, each with a plume of steam. The first lies over the rain gallery, whose own sign reads `CROTON  SEWER`, and the second over the platform. None opens, and nothing joins them to the station 5.4 m below.
- **Five valve covers** in the sidewalks, 16 to 20 cm across, `NYC / WATER` or `N Y C / D E P` (`street-furniture.js:455-486`). Lids only.
- **Corner service doors** on the side walls of 44, 45, 50 and 51 (`returns.js:80-119`): a boarded double door under a plate `RECEIVING     •     45` and an iron grating 2.9 m wide, 0.8 to 2.6 m above the sidewalk. The comment calls them "The old coal chute, an iron grating and the painted-over delivery entrance". Wall dressing. The cellar's coal door is in a different wall and meets nothing.
- **Under every stair**: walled off (A.2). No shop, hall or yard has a cellar door, trap, bulkhead or basement stair.
- **Behind 47**: the yard shader has "Warm spill from a basement hopper facing the old shaft" (`render.js:778`), a warm light 1.6 m above the ground at world (30.06, 5.29). It is a light term only; no basement is modelled there or anywhere else.
- **Perry Street's houses** beyond the barricade have a "basement areaway" (`neighbors.js:103`), which is a railing; they are scenery out of reach.
- **Lamp posts**: seven are solid; the eighth, at (1.11, -5.81), is hollow and leads up to its lantern, not down (`curb.js:26-28`; ground-level inventory).
- For anyone searching the source: `cellar()` in `luca.js:217` is a table shaker, and `basementFloor`/`basementRoute` (`subgrade.js:60-69`) are the station and the bakery.

## C.6 Threads between below and above

Below ground is where the block's lost things end up, and most of what is there has a source upstairs or on the street. Almost none of the links is stated where the visitor stands: two are in `docs/residents.md` ("The cup and the chain"), two are code comments, the rest must be matched by eye.

| Below | Above | Stated? |
|---|---|---|
| Medal `SAINT CHRISTOPHER • PROTECT US •`, chain broken; a 1984 penny (`vigil.js:276-357`) | Hal's clipping at 49 floor 4: `Village Gazette   •   1984`, `CLASSIFIEDS     OCTOBER 17 / LOST   /   Hudson at Perry / Silver St. Christopher medal / fell through the curb grate. / Chain broken. Sentimental value. / Ask for Hal at this paper.` (`homes/hall.js:351-362`) | in the docs only |
| Gold-banded teacup with a sliver gone from the lip (`vigil.js:33-113`) | Mrs Park's tray at 45 floor 4: five gold-banded cups and a ring where the sixth stood (`homes/channel.js:295-312`) | in the docs only |
| "A length of Mina's navy lining with two gold selvedges and a rip" (`vigil.js:396-445`) | Mina Adler, tailor, 48 floor 2 | code comment only |
| Crane folded from a receipt `8G47     FARE / 16:12` (`vigil.js:223-275`) | Sal's cab: meter `8G47  •  FARE` and trip slip `8 G 4 7 / 29 OCT / 15:55 / CASH / 16:12 / CHARLES / UNIT 37B` (`livery.js:270`, `300-306`) | no |
| Crane folded from a ticket `B I J O U / ROW M   16` | the programme `BIJOU / NIGHT FARE / Row M   •   16 / 12 October` behind the radiator at 44, 47 and 50 floor 2 (`keepsakes.js:228-247`) | no |
| Crane folded from a `MetroCard / $1.50` | nothing | |
| The three grates themselves (`DEP 01`, `DEP 02`, `DEP 03`) | page 114 in Artie North's typewriter at 50 floor 2: `“Nobody walks away from a warm cab,” Vic said. / “Unless they spot something smaller than a dime shining by the grate.”` (`homes/royal.js:17-35`); payphone slip `If you can read this, / try the third grate / at :54 past the minute.` (`payphone.js:90-92`) | the slip, yes |
| `Two pies for the night shift` (board at 47), `5:06    47   —   TWO PIES` (register at 51), `BACK DOOR  •  5:15` (counter at 47) | Luca's carbon on the shop floor: `LUCA’S   /   OCT 29 / 2 LRG   PLAIN / NIGHT SHIFT / by the old platform / PAID      36.00` (`luca.js:407-411`, "Same request travels through the tube") | code comment only; no pies, boxes or shift are on the platform |
| Parcel `MRS HALL / 314` on the return counter at 50; `5:04    50   —   HALL` in the register at 51 | repair ticket 314 at Brass & Bell: `Mrs. Hall`, `1922  •  Gold repeater locket`, `STOLEN   OCT 14 / case 26–104` (`workbench.js:223-232`); Ken's tag `314   •   E. H.` and note `Check your mail slot Friday.` at 44 floor 4 (`homes/hall.js:226-254`) | no |
| Parcel `M. ADLER / 48 – 2F` | Mina Adler, 48 floor 2 | no |
| Parcel `L. VEGA / 47 – 3F` | nobody of that name at 47: Ed Vega is 51 floor 2, and 47 floor 3 is Otis and Bea West | no |
| Crate `A. PARK`, board `Kites dry by morning`, `5:05    45   —   KITES`, two kites on the wall | the Parks at 45; no kite is modelled anywhere above ground and no Park has that initial | no |
| `Tune to WNYC at nine` (board at 49) | the tuner in Sal's cab: `93.9 / WNYC / 5:05` (`cabin.js:193-202`) and a `WNYC / 93.9 FM` sticker (`livery.js:187-191`). The register's 5:04 to 5:06 is the same minute as the cab's clock. | no |
| `Cut the wax on the B side` (board at 44) | Side B's rack card `A dance floor filler / Ask for the B side` and sign `45s  •  B SIDES` (`side-b.js:220`, `648`) | by wording |
| `The last page is in the post` (board at 50) | possibly Artie North's manuscript, stopped at page 114 two floors above the bookshop; nothing says so | no |
| `Save grounds for the roots` (48), `No more sugar. Bring rice.` (46) | nothing found | |
| Station closed, exit `SEALED   1962` | news-stand cover `NY Almanac / Forgotten local / Hudson–Perry, closed since 1962 / The subway under our feet` (`kiosk.js:44-50`); Mrs Park's television ticker `TRANSIT   •   No plans to reopen old Perry St platform` (`homes/channel.js:34`) | by name |
| Signal plate `R. DAVIS   /   1958 / TRIP   4B` (`perry.js:201`) | tag `E. MORALES / OCT 1953 / HUDSON LINE OK` inside the hollow lamp post (`municipal.js:259`) | no; same idiom |
| Car card `BIJOU CINEMA   •   LATE SHOW`, platform poster `BIJOU / A  WEEK  OF  WESTERNS`, riders reading `Night Fare`, `Brass & Bell`, `Side B` | Ruth's cinema at 44 floor 2, the film shoot, the two shops | by name |
| Bakery plates `RUGGIERO … 1921`, `M. BIANCHI … 1921` | building name, doorstep mosaic and wall ad at 45 (C.3); the same ticker's `HUDSON ST   •   Crews repair water main at Perry` beside the code's "ends just shy of the water main" | by name |

What the threads leave open: who keeps the shrine and lights seven candles in a sealed station; who "the people down here" of the post houses are; who the night shift is; how Mina's lining, Mrs Park's cup and Sal's receipt reached the same slab; whether Hal knows his medal is under the street outside his window. Nothing below ground answers any of these, and nothing changes when the visitor has seen both ends of a thread.

---

# D. Register: things that look usable, by type

An index to the entries above, for attaching behaviour. "Inert" means modelled, no `touch`, no response. Counts are for the committed state; positions are in the sections named.

| Type | Modelled where | Builder | State |
|---|---|---|---|
| Light switch | eight plates, one on each shop's back wall (A.6). None in any hall, flat or space below. | `toggle()` `landings.js:194-203`, placed `:156` | inert |
| Hall lamps | three globes per corridor, two per lobby, one per dead-end bay, sconces on every flight | `light()` `landings.js:47-58`, `390`, `485` | always on, light nothing themselves (A.8) |
| Flat lamps | floor 2: two pendants, desk lamp, bedside lamp, bath globe. Floors 3 and 4: pendants over tables, table lamps, standard lamps with a pull chain, Dee's safelight | `upstairs.js:365-390`; `flats.js:170-181`; `suites.js:115-119`, `275-280`, `1321`; `homes/interiors.js:218-246` | always on |
| Lamps below | six caged lamps and four tube fittings (station), one caged bulb (cellar), one to four bulbs per post house, tube ring lamps, seven candles | `station.js:327-339`; `perry.js:158-176`; `bakeshop.js:263-277`; `post-houses.js:34-39`; `vigil.js:114-177` | always on; the candles and the two lamps at one arch flicker by themselves |
| Street doors | four leaves (44, 45, 49, 50), fixed open; four leafless doorways through shops | `landings.js:86-92`, `103-191` | inert |
| Flat doors | 29: fifteen shut, fourteen fixed open; knob both sides | `flatDoor()` `landings.js:204-277` | inert; 9.8 cm gap under the shut ones |
| Peephole | one per flat door, y 1.538 | `landings.js:265` | a tube, no view |
| Doorbell, knocker, inner buzzer | none | | |
| Intercom | street door of each building, three buttons | `callPanel()` `landings.js:576-649` | **responds**: buzzer and one line each |
| Mailboxes | eight cases of three flaps | `mail()` `landings.js:60-71` | inert, empty |
| Yard doors | eight: two open (45, 48), six shut with a gap | `rearExit()` `yards.js:34-98` | inert |
| Roof doors | eight, hooked open | `exteriorDoor()` `headhouse.js:11-140` | inert |
| Interior doors | none in any flat: openings only | `flats.js:46-50`, `suites.js:234-253` | |
| Doors below | coal door, ash door (cellar); exit gate (platform); chute leaves and hatch cover (post) | `bakeshop.js:132-151`; `cinders.js:28-51`; `perry.js:497-520`; `underways.js:145-159`, `360-383` | inert |
| Windows | street sashes with locks, lifts, blinds, cords, curtains; sixteen air conditioners; rear sashes in the halls | `sashes.js:138-211`, `18-74`, `80-137`; `yards.js:99-114` | inert |
| Radiators | one per floor-2 flat with a bleed valve; a wall of them in 48's dead-end bays | `keepsakes.js:209-227`; `landings.js:328-334` | inert |
| Fridge, oven, hob, sink, taps, wall cupboards | floor 2: eight galleys. Floors 3 and 4: every household | `flats.js:37-169`, `homes/supper.js:146-194`; `suites.js:341-506`, `homes/supper.js:9-54` | inert; cupboards are solid |
| Toilet, cistern, basin, bath, shower, medicine cabinet | 27 fixture sets | `homes/plumbing.js:107-308`, `309-344`, `345-459`, `542-682` | inert |
| Mirrors | over each basin, plus Celeste's, Ari and Luis's and the dancers' | `mirrors.js:10-15` | reflect; nothing else |
| Drawers | bedside chests, sideboards, Iris's print chest, Lou's bench, Ken's type cabinet | `flats.js:170-181`; `suites.js:541-551`; B.1, B.3 | inert, solid |
| Wardrobe | none; an open coat rack in the upper flats | `coatRack()` `suites.js:888-908` | inert |
| Trunks and chests | two in the recess at 44, 48 and 51 floor 2, two more on Ed's desk; Vera's sea chest (doors open, lit inside) | `trunk()` `dwelling.js:109-119`; B.3 | lids inert |
| Books | titled spines in the hand-dressed rooms; blank blocks everywhere else, including 50's book exchange | `homes/interiors.js:29-217`; `suites.js:268-274`; `landings.js:335-346` | inert; none opens |
| Radio | a keepsake box with a dial on some upper desks; no set in any flat. Sal's cab has a tuner (street). | `homes/editions.js:284-374` | inert, silent |
| Television | one: Mrs Park, 45 floor 4, behind a shut door | `tv()` `homes/channel.js:215-294`, picture `:165-214` | plays by itself; dials and tapes inert |
| Record player | none in any flat. The only turntable below the shops is the 1.6 cm one in the post house at 44. | `post-houses.js:40-103` | turns by itself |
| Telephone | none in any hall or flat or below | | |
| Pianos | June (49 floor 2), Zoe (44 floor 4), Ari and Luis (48 floor 3) | `dwelling.js:378-402`, pedals `homes/afterwork.js:730-766`; `upright()` `suites.js:934-948`; `suites.js:1171` | inert (the Night Owl's plays: `ivories.js:150`, `217`) |
| Other instruments | a cello case, bow and rosin and a desk model at 48 floor 3; none full-size. The riders' violin, bass and horn pass in the train. | B.3; `riders.js:33-77` | inert |
| Typewriter | one: Artie, 50 floor 2 | `homes/royal.js:75-181` | inert |
| Projector | one: Ruth, 44 floor 2 | `homes/bijou.js:36-158` | runs by itself; no control |
| Sewing machine | one: Mina, 48 floor 2. None in Mrs Park's "Sewing Room". | `dwelling.js:363-377` | inert |
| Telescope, orrery | Asha, 51 floor 4 | `refractor()` `suites.js:1513-1552`; `homes/friday.js:16-65` | telescope inert; orrery turns by itself |
| Clocks | Sol's longcase and bench train (47 floor 2), Ruth's alarm clock; no clock in any upper flat or below | `dwelling.js:337-362`, `homes/afterwork.js:483-541`, `695-729` | run by themselves; cannot be set |
| Enlarger, trays, safelight | Dee, 50 floor 4 | `darkroom()` `homes/prints.js:367-470` | inert (two handholds onto them) |
| Chess sets | Gia and Gita, 50 floor 3 | `suites.js:1284-1294`; `homes/afterwork.js:963-1026` | inert |
| Token booth, bench, exit stair | closed platform (C.2) | `perry.js:460-591` | inert |
| Bell, candles, cup, medal, token, cranes | shrine (C.2) | `vigil.js:33-445` | inert; bell and flames answer the train |
| Train | once a minute (C.2) | `express.js:200-224` | cannot be stopped, boarded or signalled |
| Post capsule, racks of cylinders | post line (C.1) | `underways.js:219-282` | out of reach |
| Valves, gauge, bells, register, parcels | post houses (C.1) | `post-houses.js:40-529` | inert |
| Oven, ash door, peel, bins, coal door | bakery (C.3) | `bakeshop.js:130-279`; `cinders.js:10-95` | inert |
| Manholes, valve covers | street (C.5) | `street.js:562-626`; `street-furniture.js:455-486` | lids only |

**Everything that does respond in the spaces this document covers**: the street intercom; handholds onto the named table tops (B.0); walking under shut doors, beds and clawfoot baths at 7 cm; the walkable small terrain listed per flat; and below ground the passages of C.0 (grates, hatch, vault-light ladder, slate, cable, flour bin), the post's ramp steering and tailwind, the peel and oven floor, and the dig's slope.
