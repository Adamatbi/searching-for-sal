# The claude-code branch: small details

This branch adds small details that make Hudson Street feel lived in. It is a
fork of a friend's repo whose agents keep adding upstream, so every change has
to merge without effort.

## Rules for merging (strict)

- Work on `claude-code` (made from `main-3s1yg3`). Push only there. Never push
  to `main` or `main-3s1yg3`, and open no pull requests.
- Only add new files. One detail is one file: `src/cc-<name>.js`, exporting
  one function.
- `src/claudecode.js` is the hub. Add the detail's import and its call there.
  `src/main.js` has exactly two lines for the hub (an import after the
  `pigeons` import, and `claudecode();` between `stationWorks();` and
  `indexBlock();`). Edit no other existing file.
- After each detail: `node build.mjs` (rebuilds `index.html`), look at it in
  the browser, commit that one detail on its own (its `cc-*.js`, the hub and
  `index.html`), and push with `git push -u origin claude-code`.

## Read before building

- `agents/claude/CANON.md`: what is true on the block and how any text must
  read. The day is **Thursday 29 October 2026, late afternoon, after a
  shower**. Two days before the Halloween parade. A film, *Night Fare*, is
  shooting at the Charles Street (south) end. A water main is being repaired
  at Perry Street (north). The June Lee Trio plays the Night Owl at nine.
  Not cute, no jokes as endings, no "magic": things have a keeper, a cost, a
  date, a maker's mark.
- `agents/claude/ENGINE.md`: coordinates, the drawing helpers, collision,
  memory, `works.js` (swing, slide, mover), `touch.js`, `peephole.js`
  (`scope`), sounds, and the camera tool. Read "Rules for anything you build".
- `docs/residents.md` and `docs/people/*.md`: the 36 residents and their
  stories. Tie details to them by name.
- `agents/claude/lore/`: the existing texts and micro-places.

## The block in brief

- Hudson Street runs along z; north is −z (toward Perry Street). Lot centres
  z = 12, 2, −8, −18.
- West side (x < −4): 44 Side B Records, 46 Hudson Market, 48 Village Coffee,
  50 Lenox Books.
- East side (x > 15.35): 45 Tiny Town toys, 47 Luca's Pizza, 49 The Night
  Owl, 51 Brass & Bell clocks.
- Floors at y = 0 (shops), 4.1, 7.25, 10.4 (flats), roof 13.55.
- `section(i, left, level, build)`: i = 0..3 from the south (44/45 = 0), left
  = west side, level `'shop'`, `'home'` (with a floor), `'yard'`, `'stairs'`…
  The street itself needs no section.
- Visitor sizes: 1.75 m, 34 cm, 7 cm, 8 mm (eye at 0.923 of the height).
  Sal (cab 8G47) hides in 92 places; keep off them.

## Building a detail

- Copy the shape of an existing small module. Good models on the
  `claude-duet` branch: `git show origin/claude-duet:src/duet-red-glove.js`
  (static, in a shop section), `duet-squirrel.js` (animated, reacts to the
  player), `duet-wind-chime.js` (F to use, with a sound), `duet-airliner.js`
  (follows the time of day).
- Prefix every texture and shape name with `cc` (`canvas('ccSeedPacket', …)`):
  the tables are global.
- Never call `rand()` from `render.js`; use a local seeded hash.
- Small canvases (64–256 px). Reuse maps and modes; `'white'` plus a tint is
  free.
- Hidden finds: `touch()` / `touchBox()` (F), `scope()` (put the eye to it),
  `swing` / `slide` (open something), or simply place it where only 7 cm or
  8 mm visitors look. Report a find with
  `worked.listen?.('egg', { id, name, line })`.

## Already taken: do not repeat

Read the list before choosing an idea; repeat neither the idea nor the spot.

```
git ls-tree --name-only origin/claude-duet src/ | grep duet-
git show origin/claude-duet:src/duet.js
```

At the time this branch was made, claude-duet had: a dandelion garden under
the mailbox, an airliner with contrails, change and a receipt behind the café
bar, Mr Bell's cufflink in 47's doorway, the red glove from the café's found
notice, Canada geese overhead, Robin Park's paper airplane on 44's fire
escape, a painting on gum outside 46, a squirrel in the Night Owl's tree pit,
Fern's purslane by the market, birthday balloons in the tree outside 46, the
Park twins' ant toll bridge outside 45, a canary on Manny's cab roof light, a
Lucky Star fortune at grate 03, moths at the hollow lamp post, cat paw prints
in a flag outside the café, Lou Park's frog umbrella on the pay station, a
sugar-packet house on a café table, a toy tea party on a window ledge, pink
rubber balls on the market awning, WASH ME on the green sedan, a dog bowl
outside Lenox Books, a wind chime on 44's top fire escape, a paper ghost in a
window at 48, a mantis on the street-cleaning sign, Ed Vega's tomatoes on
51's fire escape, a nest on the Lenox Books sign, a paperback on 46's ledge,
Mel's crossword at the payphone, sneakers on 49's fire-escape ladder, a
goldfish bowl in 44's window, a knitted sock on a sign pole, a monarch on a
window ledge, a postcard in the Night Owl's door slot, and moss and a puddle
under a dripping AC unit at 45. Check the branch again: it keeps growing.

For what is already on `main-3s1yg3`, grep `src/` for the object before
building (for example `grep -ril "acorn" src/`), and look at the spot.

## Looking at it

`tools/claude/` has a headless camera that works in this cloud container
(Chromium at `/opt/pw-browsers/chromium`, software WebGL). One time only:
`(cd tools/claude && npm ci)`.

```
node tools/claude/cam.mjs reload --w 480 --h 270
node tools/claude/cam.mjs walk x z yaw pitch n feet name --w 960 --h 540
node tools/claude/cam.mjs fly x y z yaw pitch n name
node tools/claude/cam.mjs eval "claude.errors()"
node tools/claude/cam.mjs stop
```

Yaw 0 looks north (−z), +yaw turns left (π/2 looks west). n is the size index
(0 = 1.75 m … 3 = 8 mm). The world takes a minute or more to build, so write
the detail, reload once, then take every picture you need. Pictures land in
`tools/claude/shots/`; open them with the Read tool. That folder is **not**
git-ignored, so use `--dir` pointing outside the repo or never `git add` it:
commit only the detail's files by name. Check
`claude.errors()` is empty, the detail shows, sits on its surface and does
not clip. `claude.prompt()` reads back the action prompt for F targets.
