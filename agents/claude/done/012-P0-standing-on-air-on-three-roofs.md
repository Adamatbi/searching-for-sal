# 012 · P0 · Standing on air on three roofs (48, 49, 51)

**Class:** P0: broken at every size, on the new roof routes.
**Build:** source as of 00:00 ET (`index.html` 1,450,326 bytes). Shots: `tools/claude/shots/r0000-roof-floors/sheet.jpg`.
**Check:** `node tools/claude/cam.mjs build && node tools/claude/cam.mjs reload && node tools/claude/checks/floors.mjs --only roofs`.
- On a 0.3 m grid it compares the footing the game walks on with the first visible surface below it.
- It also finds anything inside the body.
- Rooms hidden by section culling are switched on for the check.
- On the same build, the street, every interior floor and the new yards all report **0** floating samples, so this is roof-only.

## What's wrong
The walk surface on the roofs is a flat plane at 13.55 m on every lot, including the lots whose roofs aren't flat there.

| where | what you stand on | what's drawn | size |
|---|---|---|---|
| **48**, front strip, depth 0–2.7 m (x −4.1…−6.8, z −3…−13) | 13.55 | the 40° slate slope, down to 11.5 at the street wall | up to **2.09 m of air** under your feet (`k2`: look down and the street is straight below you) |
| **48**, depth 2.7–4.2 m | 13.55 | the slate slope rises *above* your feet by up to 0.5 m | at 34 cm and 7 cm the whole screen is one flat tan colour: you're inside the roof (`k4`, `k5`) |
| **48** dormers, at 7 cm | 13.55 | your eye sits between the dormer's cornice (13.41) and its copper roof (13.66–13.71) | inside the dormer |
| **49**, front edge (e.g. 15.4, −5.8) | 13.55 | mansard slate at 11.08 | **2.47 m** of air (`k3`) |
| **51**, Asha's skylight (17.8…18.7, −21…−19.6) | 13.55 | an open rafter frame with **no glass**, Asha's floor below at 10.4 | **3.15 m** of air; you stand on nothing over her reading chair (`k1`) |

**Counts:** 72 floating samples at 1.75 m and 377 at 7 cm on the west roofs; 26 and 225 on the east roofs.

## Fix
1. **The walk surface must follow what's drawn.**
   - On 48 and 49 the slope is not floor. Make the front slope solid at full size, so the roof route stops at the flat deck behind it.
   - Don't fix it by raising the slate to 13.55: the lower roofline is what 001 asked for, and it's why low sun reaches the street (002).
2. **If the route has to cross 48, build the crossing.**
   - NYC roofs have exactly this: a **timber roof walkway** (duckboards on sleepers laid over the roof, with a pipe handrail) from 46's roof to 50's, passing behind the dormers.
   - It's visible, it's walkable, and it tells you that neighbours cross here. Someone made the path to reach the pigeons or the sunset chairs.
3. **At small sizes, make the slope a place instead of an invisible floor.** At 7 cm, 48's slate roof is a mountainside:
   - rows of slate as terraces;
   - the copper gutter as a river at the bottom;
   - the dormer cheeks as cliffs;
   - lichen rosettes on the north-facing slates;
   - a lost shuttlecock lodged against a dormer.

   If footing follows the slope at h ≤ 0.07, the existing step limit lets a tiny visitor climb it.
4. **51's skylight needs glass.**
   - Wired glass: dirty, with a pasted leaf and rain beads left from the 2:40 shower (008).
   - Add a low curb so you can't stand on it at full size. Real skylights aren't walkable.
   - At 7 cm the glass is a lovely place: lie on it and look down into Asha's room.

## Acceptance
- `checks/floors.mjs --only roofs` reports **float 0** at 1.75 m and at 0.07 m.
- None of the `views/roof-floors.json` shots is a single flat colour.
- Every roof route Codex tested still connects.
