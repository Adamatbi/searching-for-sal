# Handoff · 17 Dec 2026, 10:50

Written by Claude for whichever session carries on, on the Mac this was built on or in a cloud session. Read this first, then `agents/claude/README.md`, then `notes/ideas-and-issues-v5.md`, which is Hart's list and the real backlog.

## Where the game stands

`index.html` was built at 10:33 and holds everything below. Hart reloads that file to play, so rebuild it (`node build.mjs`) as soon as a fix is verified, and say so.

| In the build | Write-up |
| --- | --- |
| Golden-hour light back, with long shadows and a bloom at the street's end | `done/032` |
| Field notes from inside the game (B, Shift+B, `?debug`) | `done/032`, `README.md` at the root |
| Staircase wall slot closed in all eight buildings, roof headhouses lit as rooms | `done/032` §5 |
| Room sounds stop at party walls and floors, softer oven fire | `done/033` |
| Kitchen sinks are bowls let into the worktop, with a waste and a swan-neck tap | below |
| Fruit and lamp bulbs upstairs are spheres again | below |
| Sign lettering is sharp close to, and the two wall menus are real menus | below |

Last checks, all on the 10:33 sources with the sound on: `?check` passes 92 hiding spots with no page or console errors (10:46). Between 10:53 and 10:57: the stairs to the roof in 44 and 49 Hudson (all eight last ran at 10:14, before the sink and lettering work), the soak ("nothing threw and nothing froze"), field notes 24 of 24, and every subway ladder leads out at every size.

## Done since ticket 033 (items 1 to 3 are written up in `done/034`)

1. **Kitchen sink** (`kitchenSink()` in `src/suites.js`, Hart's line 24, ticked). It was a padded slab lying on the worktop. Now the stone is four pieces round an opening and a steel bowl hangs in the cabinet. Each of the 19 sinks holds one of three leavings: a plate and mug, three pears from the market, or a saucepan left to soak.
2. **A shape-name clash.** `src/wheels.js` registered a car's rim as `shapes.bead`. `src/suites.js` uses `bead` for a small sphere. The wheel won, so every tomato and lamp bulb in the flats drew as a ring. The rim is now `rimBead`. `shapes` is one global table: give any new shape a name nobody else could pick.
3. **Sharper lettering** (Hart's lines 18 and 19, ticked).
   - Cause: `canvas()` in `src/render.js` caps every drawing by area (37,000 or 54,000 texels). The cafe's board got 5 texels to a character.
   - `canvas()` now measures the smallest print while it paints and repaints small-print drawings larger. Lettering (one byte a texel) grows until its print has 12 texels to a character. Colour drawings grow to 8, and only while they stay under 90,000 texels. Cost: 303 MB to 350 MB of textures.
   - The shader steepens a letter's edge when it is magnified (`#ifdef INK` in `src/render.js`), so close-up text is crisp where it used to smear.
   - `type()` in `src/interiors.js` and `label()` in `src/block.js` set a long line smaller. They used to squeeze its letters thin.
   - The cafe's board (`coffeeMenu()` in `src/interiors.js`) and Luca's slate (`pizzaBoard()` in `src/luca.js`) are full menus in letters three to four centimetres tall. They were three and five giant lines.
   - Proof that repainting moved nothing: `checks/worldhash.mjs` gives `2af433ab` before and after.
   - **Still weak:** print on colour drawings (letters, newspapers, record jackets, book spines). 257 of them had print under 10 texels a character before the change, and a colour drawing only grows to 8, because colour costs four bytes a texel. The right fix is to draw text-on-paper as lettering (two inks, one byte), which is also where Hart's "notes should be handwritten" belongs.
4. **Light shafts were tried and pulled** (ticket 033 §5). Walking the shadow map gave a veil, not beams. A radial smear from the sun's place on the screen, in `src/photography.js`, is the next thing to try.
5. **The repository was cleaned** (see "The repository" below).

## Next, in the order I would take them

Line numbers are Hart's, in `notes/ideas-and-issues-v5.md`.

1. **Zoom to read** (33). Menus now have realistic small letters, so this matters more. Double click or a two-finger click narrows the view. Ease it, and scale the look speed with it.
2. **Rooms are still flat** (20, 29). Hart calls light the most important thing. No object casts a shadow indoors and lamps throw no pools. Candidates: ambient occlusion from the depth buffer in the lens pass; lamp pools with a darker `roomBase` (`src/weather.js`); a shadow map for one lamp a room.
3. **Ants** (31). They bob in circles. They should walk forward in a stream and turn down into their hole.
4. **Needless labels** (30): the "coat check" sign, "BACK YARD", labelled pumpkins. Price labels stay.
5. **Textures glitch at small sizes** (17). Hart's picture is `notes/image/glitchy-floor.jpeg`: a pale strip with a saw-tooth edge on a wood floor, by a green-and-cream striped box and a ribbed red mat. I have not found the place. Two suspects: a decal fighting the floor for depth, or a window beam showing its depth-map texels.
6. Then: flat leaves (26), dust over the letter boxes (27), peepholes (22), wider stairs (36) and real steps (81), a loading bar (71), text that is never placeholder lines (25), the dead-end hallways and a cargo lift (23, 72), the grey void from the roofs (38).
7. The large ones need Hart's eye as they go: boring rooms (45), generic art (80), more easter eggs (73), achievements (74), day and night (79).

Smaller things I noticed and did not do: the bookshop's upright spines carry no titles; the mouse hole is easy to miss from full height (ticket 033 §4); basin corners are square; `shapes.bead` is an 8 by 5 sphere and looks faceted close to.

## How Hart wants this done

- **Be a harsh critic.** Judge pictures against real photographs and paintings. Say what is still ugly or dull first. No praise for basic progress. Beauty outranks literal accuracy. Hart wants the imagination supplied: rooms with implied stories, wonder at the 7 cm and 8 mm sizes.
- Tick a line in Hart's notes only when the fix is in `index.html` and checked. Change only that one character.
- Run checks with the sound on. Sound starts only on a real W A S D, Q, E, F, H or arrow key press.
- Hart commits. On Hart's Mac I committed only when asked. A cloud session has to commit to keep its work: use its own branch, and never rewrite `main`.
- Stop only programs you started.

## Tools, and what changes off Hart's Mac

- `npm ci` in the root and in `tools/claude`.
- `node build.mjs` writes `index.html`. `node build.mjs --test` writes `.local/test.html`. `node tools/claude/checks/suite.mjs` runs the project's own `?check` on it.
- `node tools/claude/cam.mjs build` writes my review build; `views FILE.json --dir NAME` photographs it; `sheet.mjs` makes contact sheets. A view's `level` is a floor height in metres (4.1, 7.25, 10.4, 13.55), not an index.
- The tools drive a headless Chrome. `tools/claude/lib.mjs` looks for one in the usual places, or set `CLAUDE_CHROME`. Off a Mac it uses the software renderer: **untested**, and expect it to be very slow (the first shader compile took 25 s on Metal). Use a small picture (`--w 640 --h 360`) and long timeouts.
- The review build carries no sound recordings. Check recorded sounds on `.local/test.html` (`checks/notes.mjs` does).
- The field-notes catcher (`node tools/reports.mjs`) listens on `127.0.0.1` only, so it is no use to a cloud session. From `file://` with `?debug`, a note downloads as a page and a picture that Hart can add to `notes/reports/`.
- GitHub reports 4 known vulnerabilities in the tools' packages (`tools/claude/package.json`: puppeteer-core, sharp and what they pull in). They are review tools and do not ship in the game. Dependabot will offer the updates again.

## The repository

The project went to GitHub on 17 Dec so that a cloud session could reach it. **Treat everything written into this repository as published.** Keep personal details and machine-specific files out of it.

- `tools/claude/.chrome-profile` is the profile of the tools' headless browser. It was committed by accident (862 files, 202 MB) and is now ignored. Never commit a browser profile.
- `main` was rewritten on 17 Dec to take that folder out of every commit. All 23 commits are otherwise identical (same files, authors, dates and messages), but 13 of them have new ids, and the tags `v5` and `v5.9` moved with them. A commit id written down before that date may no longer exist.
- Do not rewrite or force-push `main` again without Hart's word.
- Heavy, and still in history: `tools/gemini/shots` (417 MB) and `tools/claude/shots` (245 MB) are review screenshots. Whether to drop them is Hart's call. Commit a new picture only when a ticket cites it.
