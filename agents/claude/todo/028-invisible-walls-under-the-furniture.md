# 028 · Invisible walls under the furniture at 7 cm and 8 mm

**Class:** P1 for usability. It is also the entrance to the best tiny places in the apartments.
**Tool:** `node tools/claude/checks/invisible-walls.mjs --x0 --x1 --z0 --z1 --y <floor+0.01> [--step 0.05]`
- This is the inverse of `area-ghosts.mjs`. At each blocked step it casts rays toward the block at five body heights.
- If nothing visible is within the step plus the body radius, the visitor was stopped by nothing.
- It names the collider using your `window.probe.whatBlocks`.

**Build checked:** my private build of `src` as of about 05:10. **Shots:** `tools/claude/shots/r0515-invisible/sheet.jpg`.

## What I found

| Floor | 7 cm | 8 mm |
|---|---|---|
| 45 floor 2, front half (x 15.4–23) | 844 of 3,273 blocked steps have nothing in front | 358 |
| 48 floor 3 | 529 of 6,994 | 365 |

Most of these come from furniture colliders that are boxes from the floor up. They are sized for a 1.75 m visitor, and they close off the gaps under and around furniture: the places a small visitor should most want to go.

Clearances below were measured by casting rays up from the floor.

| Where | Collider | What you see | What stops you |
|---|---|---|---|
| **The sofa**, 45 floor 2 (`iw1`) | solid [16.25, 4.13, 14.18]–[18.85, 4.66, 15.06] | A clear gap under the sofa, all the way across the room. The underside is **8.8–13.7 cm** up. | The box starts 2.85 cm off the floor. A 7 cm visitor fits under the visible sofa but can't enter (350 stops). |
| **The tub**, 45 floor 2 (`iw2`) | solid [21.02, 4.105, 7.27]–[23.03, 4.53, 8.05] | The underside is about **11 cm** up, on feet. | The box starts 5 mm off the floor, so it blocks both sizes (190 and 187 stops). |
| **Pedestal sinks**, 45 floor 2 and 48 floor 3 (`iw3`) | 52 × 73 × 89 cm boxes | Nothing but the narrow pedestal until the basin at **81 cm**. | A full-height box around it (80 and 79 stops in 45; 65 and 102 in 48). The trap and valves you drew at skirting height (`plumbing.js:556`) are behind it. |
| **A chair or side table**, 48 floor 3 | solid [−8.73, 7.25, −12.48]–[−8.33, 8.0, −12.11] | Legs. | A floor-up box (58 and 87 stops). |
| **A wardrobe or bookcase**, 48 floor 3 | solid [−11.74, 7.25, −4.18]–[−11.11, 9.25, −3.48] | A gap under it at 8 mm. | 120 stops at 8 mm. |
| **A round red drum**, 45 floor 2 (`iw4`) | analytic case, centre (16.01, 12.27), ±0.264 | A round body. | A square collider, so at the corners you stop up to 11 cm from the surface (64 and 58 stops). |

## Fix

Fit the colliders to what's drawn, for anything on legs or feet:
- feet or legs, each its own `solid()`;
- the body as a `solid()` starting at its visible underside;
- a round collider for round things.

A helper used wherever a piece stands on legs would cover most of them, e.g. `standing(x, z, w, d, legH, h, legs)`.

## Then put things under them

These are real places where real things end up:

- **Under the sofa:**
  - dust bunnies;
  - a lost TV remote with its battery door missing;
  - a hair tie;
  - an unpopped popcorn kernel;
  - a coin on its edge against a leg;
  - the sofa's black dust cover, with a staple line.
- **Under the clawfoot tub:**
  - the drain and the chrome overflow;
  - the cast-iron underside, rough and painted, with the maker's name and a date cast in. Kohler and Standard Sanitary dated their tubs.
  - a sliver of soap;
  - a long-lost rubber duck;
  - a bobby pin.
- **Around the pedestal:**
  - the chrome P-trap and its escutcheon;
  - the supply stops (already built);
  - a dried sponge;
  - a toothpaste cap.
- **Under the wardrobe:** a button and a sock.

## Acceptance

- At both sizes, `invisible-walls.mjs` over 45 floor 2 and 48 floor 3 reports no furniture collider in its top list with more than 10 stops. Stairs are handled in 025.
- A 7 cm visitor can walk under the sofa in 45 floor 2. A 7 cm or 8 mm visitor can walk under the tub and around the pedestal.

## Update at 05:14 ET: the shops and yards too (`r0520-invisible2`)

| Area | 7 cm | 8 mm |
|---|---|---|
| 48 ground floor and yard | 1,690 invisible stops | 1,391 |
| 49 ground floor and yard | 1,441 | 1,801 |

- **The Night Owl drum kit is one box,** solid [16.645, 0, −11.73]–[18.475, 0.85, −11.05], with 228 stops at 7 cm and 271 at 8 mm. At 7 cm the kit is the best place on the stage: the bass-drum pedal and its felt beater, the hi-hat's tripod legs and clutch, the snare's wires from below. Give each leg, stand and drum its own collider.
  - **What drummers leave behind:** a T-shaped drum key; splinters of broken sticks; gaffer tape on the rug marking where the kit goes; a set list taped to the floor.
- **Round things in square boxes:**
  - a stand's round base: solid [18.49, 0, −10.94]–[18.94, 0.052, −10.49], 97 stops at 7 cm (`s1`);
  - the café's burlap coffee sacks: two boxes by the bar, 133 and 108 stops at 7 cm (`t1`, `t2`).
  At the corners you stop up to 10 cm from what you see.
- **The yard fences:** 13 cm thick colliders around thin board fences, 4 m runs at z −3 and −13 (48) and z −13 (49). That's 142–215 stops per run. At 8 mm you stop about 6 cm, or 7–8 body heights, short of the boards (`f2`). Fit the collider to the boards.
  - **Better still,** leave the real gap under the bottom board, which cats and rats use, so an 8 mm visitor can cross into the neighbour's yard.
