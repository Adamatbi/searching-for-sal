# 032 · Golden hour again, light in the rooms, and notes filed from inside the game

From `notes/ideas-and-issues-v5.md` (Hart, 17 Dec):
- "The light is not as nice. Used to be beautiful golden hour and now feels overcast" (**ticked**)
- "the lighting is the most important thing for realism I feel, and right now its still just so flat. there needs to be far more contrast, shadows cast" (street done, rooms part done, **not ticked**)
- "lighting is still bad ... illumination feels flat and unnatural inside" (better, **not ticked**)
- "should be debug mode ... capturing coordinates, screenshots, quickly saving the bug report to a specified directory" (**ticked**)

In the 09:36 build of 17 Dec, with section 5 added in the 09:56 build (`index.html`, 2,120,079 B). Implemented by Claude.

## 1. The overcast look was my ticket 002

Ticket 002 ("the sun is in the wrong sky") asked for an astronomically correct sun. Codex moved it to the west-south-west at 8.6° of height. That is right for Manhattan in late October, and it put the entire street floor in shade. The picture Hart liked in v4 had the sun raking down the street from beyond Perry.

I compared a v4 build (commit `77334a3`) with v5 from the same 14 viewpoints. Two causes:

1. **Direction.** v4: sun at (0.317, 0.320, −0.893), 18.6° up, 19.5° off the street axis. West sidewalk and fronts lit, long shadows towards the camera, the opening view looks into the light. v5: nothing at street level was in sun.
2. **Ratio.** The sky fill was nearly as strong as the sun. Sunlit to shaded pavement measured 1.44 to 1 on screen. A real golden hour is about 5 to 1. A fill near the strength of the key is the definition of an overcast day.

**Decision: the sun is back where v4 had it, which is a place no New York sun can stand** (north-north-east, in the afternoon). Every believable direction either shades the street or turns the opening view away from the light. Hart's rule is that beauty outranks literal accuracy. The effect of 002 is withdrawn. `src/weather.js` says so in the comment above `sunBearing`.

## 2. What changed on the street

All the numbers for this hour now sit in one place, `hourLight` in `src/weather.js` (`sunGain`, `skyGain`, `toe`, `knee`, the haze terms and the room terms), so a day and night cycle has one table to vary.

- **Key and fill** (`src/render.js`): sun ×1.75, sky ×0.72 and bluer in shade. The fake "street light" lift is gone.
- **Bounce**: the lit west fronts and pavement return warm light onto the shaded east fronts, strongest low down.
- **Haze**: scatters forwards. It glows towards the sun and thins to a cool veil the other way. Before, it was one grey-pink everywhere.
- **Sky** (`skyPaint`): a wider warm bloom around the sun and a warm band at the horizon under it.
- **Film curve**: on luminance, so hue survives. Darks sink a little (toe 0.1) and sunlit highlights roll off to warm white (knee 0.6) in place of clipping. It replaced an indoor-only shoulder.
- Leaves, sprigs and petals take the same key and fill.

Pictures: `tools/claude/shots/light-0926/before-after.jpg` (six pairs, 08:32 build against now) and the 14 views beside it.

## 3. What changed in the rooms

- **The beam comes through the windows that face the sun.** `src/daylight.js` picks the sunward row from the sun's direction (it was fixed to the east row). The other row takes a broad, soft return.
- **The rooms have their own sun** (`roomSun`). The street sun is nearly parallel to the glass. A faithful beam enters each window as a sliver behind its own jamb and curtain. I traced it: the 2 m brick piers, curtain panels, casings, sash rails and an AC unit ate almost all of it. The room sun stands at the same height, swung to 32° off the glass normal. A film crew does the same with a lamp outside a window. Flats 46 2F, 48 3F and 50 4F now have window-shaped patches with muntin shadows on the floor.
- **A window does not light its own wall** (`src/illumination.js`). Skylight is weighted by how far a surface faces into the room. The window wall drops, so the glass reads as bright against it. Ceilings get little and floors get most.
- **Furniture throws a soft shadow away from the glass** (`src/render.js`). The floor contact maps are read again one and two steps nearer the window.
- Lamps ×1.35 and the room base lowered. The soft return on the row that faces away from the sun went from 0.216 to 0.5.

Pictures: `tools/claude/shots/rooms3/` and `light-0926-rooms/`.

## 4. Notes from inside the game

`node tools/reports.mjs` (or `npm run notes`) serves the current `index.html` at `http://127.0.0.1:4747/` and saves into `notes/reports/`. `--dir` picks another folder.

- A line at the top shows x, z, y, compass heading, size, place, frames per second and when the file was built. It says "new build ready · reload" when `index.html` changes.
- **B** opens a note about the view. Tab changes the kind (broken, issue, regression, idea, love). Enter saves. Esc cancels. **Shift+B** saves the view with no words. The game holds still while the form is open.
- Each note is a `.md` page and a `.jpg`. The page has the words, the place, feet and eye position, heading and pitch, the point under the centre dot and its distance, the round (mode, hide, time, hints), the street clock, the settings, the browser, the last console faults, and a **Retake** line in the format `tools/claude/cam.mjs views` reads.
- From `file://`, add `?debug`. The two files download instead.
- `sh tools/claude/watch-notes.sh` exits when a note lands, which wakes an agent.

The catcher listens on 127.0.0.1 only and takes notes only from the page it served: a key made per run, Host and Origin checks, no CORS, JPEG checked by its first bytes, names reduced to letters, digits and hyphens, no overwriting. Source: `src/report.js`, `tools/reports.mjs`. README has a section on it.

## 5. The slot in the staircase wall (Hart's note of 09:31)

"there's a horizontal opening in the wall of the staircase spanning the width of the staircase that makes the outside visible" (**ticked**). In the 09:56 build.

- **Cause.** `add()` in `src/render.js` cuts 24 mm off the head of any upright box whose top lands on a floor line, so the head sits inside the slab above and does not fight the parquet for depth. The rear wall of each building is built storey by storey, and the stair hall has no slab. So all eight rear walls had a 23 mm slot at 4.1, 7.25, 10.4 and 13.55 m, the full width of the hall, with the yard showing through. Hart saw the one at the roof line because the eye passes it on the last flight.
- **Fix.** `src/yards.js`: the storey panels lap 2 mm, a hair above each line, and are never cut. `src/headhouse.js`: the headhouse's rear wall laps the top panel.
- **Found on the way: the light changed at the roof line.** The headhouse over the stair was lit as outdoors, in the shade, so the wall went dark blue at the line where the hall's warm light stopped. The shader now treats each headhouse as a room (`headhouse[8]` in `src/render.js`, judged by the side a wall faces, so the outer faces stay in the sun).
- **Its inner walls wore the roof's cladding.** Tin, copper or facing brick, dark under a lamp. Each headhouse wall is now two leaves: cladding outside, and inside the rear wall's own brick and the hall's plaster.
- **Bands at every floor line in the stairwell.** A stair wall just above a floor line took the lamp of its own storey, 2.4 m up, and the wall just below took the lamp 0.8 m under it. It also took floor-contact shading with no floor beside it. Both are eased for walls in the hall (`src/illumination.js`).
- **Checked.** A ray scan from floor to headhouse at half-millimetre steps on three rear walls: no ray passes. 6,912 level rays from inside all eight halls at the four floor lines: none leave the six standard halls. Pictures before and after: `tools/claude/shots/gap1/` and `hh4/`.
- **Not checked:** every other wall in the game whose head lands on a floor line beside a shaft or a double-height space. The same cut applies to all of them. Worth a sweep.

## Verified

- `tools/claude/checks/notes.mjs`: 21 of 21 with real key presses on the minified build (form, kinds, save, page contents, picture, resume, quick view, cancel, over the pause menu, wrong key, foreign Host, foreign Origin, form post, non-JPEG, `../` name, no overwrite, nothing else served, no CORS, clean console).
- `checks/stairs.mjs` 8 of 8 to the roof with sound on. `checks/subway.mjs` 16 of 16. `checks/soak.mjs` clean. The project's `?check`: 92 hiding spots, no page or console errors (run again on the 09:36 sources).
- Shaders compile with no error in the review build after every pass. The first load after a shader edit takes 21 to 26 s; the next is 3.6 s.

## Still weak. Not done

- **Rooms are better, not good.** No object casts a true shadow indoors. The thrown shadow is a smear from the contact map. Lamps glow and do not throw pools on the floor. East-row flats (47, 49) are even. Flat 44 2F shows no sun patch.
- **No shafts of light in the air** on the street or in a room. It is the single effect that would do most for wonder, and the shadow map is there to march through.
- The shaded road is dark and has little wet sheen. Shaded east fronts read flat. The roof bulkheads are a garish yellow-green.
- The market's back shelves are dim under their tubes.
- One sun for the street and another for the rooms means a window patch does not line up with the street shadows seen through the same window. Nobody will measure it. Somebody may feel it.
