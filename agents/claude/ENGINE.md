# Working on Searching for Sal: start here

For any agent about to change the game. Read this page, then
[CANON.md](CANON.md) (what the block is and how its papers are written), then
the parts of [lore/engine-notes.md](lore/engine-notes.md) your job touches.
The three surveys in `lore/` list what exists: `inventory-shops-street.md`,
`inventory-flats-below.md` and `texts.md`.

## What Hart asked for

Hart, the owner, is away and reads the result when back. In Hart's words:

- "The vast majority of the time that I have tried to do something, it has not
  worked." If a visitor would expect a thing to work (a switch, a drawer, a
  tap, a door, the space behind a shelf), it works or it is not there.
- "The notes feel like a bad YA novel, not compelling world building."
- "A digital twin of a mysterious and magical city block from a fictional
  story where no matter where you look you find wonder and amazement."
- "No matter where you are there are a plentiful number of little worlds, such
  that even if you don't see them, when you get smaller, you realize they're
  there."
- "Look at any given environment and ideate on lists of things you could add,
  review them, criticize them (be a harsh critic, as I have been), and build
  them out."
- Lighting with "far more contrast, shadows cast" is "the most important thing
  for realism". The look "still feels really Half-Life 2-esque", and most
  environments are "boring".

How Hart wants work judged: against real photographs and paintings. Say what
is ugly or dull first. No praise for basic progress. Beauty outranks literal
accuracy.

## Your checkout

You work in your own git worktree on your own branch. First:

```
sh tools/claude/worktree.sh
```

It links `node_modules` and copies the browser profile with the compiled
shaders. Then:

- Edit under `src/`. Never edit `index.html` by hand and do not rebuild it
  (`node build.mjs` without `--test`); the lead does that after merging.
- Commit on your branch **after every working step** (a build that loads
  with `claude.errors()` empty is a working step), **with explicit paths**
  (`git add src/a.js src/b.js && git commit -m "…"`). Never `git add -A`.
  An agent can be stopped without warning, and what it has not committed is
  lost: a whole wave of agents lost hours of work that way.
  Do not push, do not touch `main`, do not open a pull request.
- The lead merges finished jobs into the branch `main-3s1yg3` while you
  work. Before your final checks run `git merge main-3s1yg3`, keep both
  sides of any conflict, rebuild and look again: you know your change best.
- Everything committed is published. No personal details, no machine paths,
  no pictures (working pictures go in `tools/claude/shots/tmp/`, which git
  ignores), no model names.
- Commit messages are a plain sentence saying what changed, ending with the
  trailer lines your brief names.
- Stop only programs you started.

## Seeing the game

The machine has four processor cores and no GPU. A software renderer builds
the world in about 45 s when the machine is quiet (several times that when
other agents are drawing) and draws a 1600 by 900 frame in many seconds;
480 by 270 is many times faster. Four browser slots are shared by all the
agents and the lead, and four pictures being drawn at once is all the
machine can do. A browser nobody has used for a minute and a half is given
to whoever is waiting, and a tool waits up to eight minutes for one. So a
look is a sitting: write a good deal of code first, then reload once and
take every picture and reading you need in a row (a views file with
`cam.mjs views`, or several calls one after another), then `cam.mjs stop`.
Take large pictures only to judge beauty.

```
node tools/claude/cam.mjs reload --w 480 --h 270     build src + probes, restart the browser, load
node tools/claude/cam.mjs walk  x z yaw pitch [n] [feet] [name]      stand there and take a picture
node tools/claude/cam.mjs fly   x y z yaw pitch [n] [name]           eye anywhere, no collision
node tools/claude/cam.mjs eval  "claude.prompt()"                    run JavaScript in the page
node tools/claude/cam.mjs stop                                       give the slot back
```

- Pictures land in `tools/claude/shots/` (use `--dir tmp/<job>`); read them
  with the Read tool. Add `--w 480 --h 270` for checks you only need to see
  roughly, the default 1600 by 900 for anything you judge for beauty.
- Yaw 0 looks toward −z (north); +yaw turns left (π/2 looks west). `n` is
  the size: 0 = 1.75 m, 1 = 34 cm, 2 = 7 cm, 3 = 8 mm. For `walk`, the sixth
  number is the **height of the feet in metres** (4.1 for the first floor),
  not a floor number.
- `cam.mjs snap` can return a black frame after a reload. Use `walk`/`fly`.
- In `eval`: `claude.walk(x, z, yaw, pitch, n, feet)`, `claude.fly(…)`,
  `claude.state()`, `claude.prompt()` (the action prompt, the note on screen,
  the heading), `claude.press('KeyF')` (a real key press), `await
  claude.play(2)` (let the game run two seconds), `claude.errors()`,
  `claude.info()`, `claude.pick(0, 0)` (what the centre dot is on),
  `claude.within(min, max)` (pieces in a box), `claude.textures()`,
  `claude.textureURL(name)` (a lettering or canvas texture as a PNG data
  URL: the quickest way to read a sign or a note you drew),
  `claude.peek('expression')` (anything in `main.js` scope, for example
  `claude.peek('fits(-11.9, 12.6, 1.75, 4.1)')`).
- After a change always check `claude.errors()` is empty.

Without a browser: `node tools/claude/sheets.mjs --list [regexp]` lists
every painted sheet (sign, note, label, newspaper) with its size and its
smallest print, and `node tools/claude/sheets.mjs name…` writes them as
PNGs to read. It takes seconds and needs no slot: use it for words.
`node tools/claude/random-views.mjs --n 16 --seed 5 --where flats` picks
places a visitor can stand, for a look at what you did not build.

Checks that take minutes (run them when your brief says, not after every
edit): `node build.mjs --test && node tools/claude/checks/suite.mjs` runs the
game's own `?check` (routes to every hiding place at every size, stairs,
handholds, shop aisles, the walkers).

## The block

- Hudson Street runs along z. West side x < −4: 44 Side B Records, 46 Hudson
  Market, 48 Village Coffee, 50 Lenox Books. East side x > 15.35: 45 Tiny
  Town toys, 47 Luca's Pizza, 49 The Night Owl, 51 Brass & Bell clocks. Lot
  centres z = 12, 2, −8, −18 (44/45 at 12, 50/51 at −18).
- Floors at y = 0 (shops), 4.1, 7.25, 10.4 (flats), roof 13.55. One flat on
  each upper floor of each building: 24 households, 36 residents
  (`docs/people/`, `docs/residents.md`). The stair hall lies behind the flats.
- A visitor is 1.75 m, 34 cm, 7 cm or 8 mm tall (Q and E change size) and
  the eye is at 0.923 of the height. Sal hides in 92 places.

## Rules for anything you build

1. **Reuse.** Draw with `box, pole, ball, plane, line, ring, wall, solid` and
   existing shapes, maps and modes. The batch key is
   `kind:map:mode:section:moving`; each new key is a draw call, each new mode
   a shader program. `'white'` plus a tint is free.
2. **Memory is spent.** The target is 500 MB of tracked resources and the
   last figures on paper add up to about 510 MB. Nothing has measured it
   since. A new 512 by 512 canvas costs 1.4 MB, a 1024 one 5.6 MB. Put many
   small texts on one sheet, reuse existing sheets, size each drawing to how
   closely it can be seen, and say in your report exactly what you added.
   The lead measures the total when work is merged.
3. **Never call `rand()`** in new content. It is one global generator and a
   new call moves every random thing built after it. Carry your own
   (`hash()` in `ground-life.js`, `generator(s)` in `masonry.js`).
4. **Names are global.** `shapes[kind]` and `textures[name]` are flat tables.
   A name used twice silently replaces the first. Prefix yours.
5. **Build inside the room's `section()`**, as static `add()` instances, one
   instance for each small thing, so the engine can cull them by size.
6. **Collision.** `solid()` or `wall()` for full size. For the small sizes a
   static piece in mode `lit`, `metal`, `label` or `velvet` near a floor is an
   obstacle or a step whether you meant it or not. Leave 0.70 m on every way
   through a shop and keep off hiding places, handhold feet and landings. A
   touch target in reach beside a handhold hides the pull-up prompt there,
   and no check tests for that: try the pull-up yourself.
7. **Things baked at start do not follow a part that moves later**: sun
   shadows, window light, floor shading, reflections.
8. **A moving thing** is built with `animateParts`, or with the helpers below.
9. **New places are new files.** Put a new little world in its own module and
   call it from the nearest existing builder with one line. It keeps merges
   between agents trivial.

## Things that work: `src/works.js`

```js
import { swing, slide, mover, lightSwitch, light, worked } from './works.js';

// A hinged leaf. Build it shut, in the current group's frame, hinge at
// (x, y, z). `angle` in radians; options.axis 'y' (default), 'x' or 'z'.
swing(x, y, z, angle, {
  title: ['Open cupboard', 'Close cupboard'],   // prompt at rest / when worked
  sound: 'cupboard',     // door cupboard drawer fridge lid paper cloth glass metal ding thud key switch
  time: 0.45,            // seconds
  reach: 1.7,            // metres at full size; scaled down for small visitors
  shut: [x, y, z, w, h, d],   // optional solid while at rest
  ajar: [x, y, z, w, h, d],   // optional solid while worked
  open: false,           // start worked
  locked: 'Locked.',     // or a function returning a string, true, or false
  then(open, audio, notify) {},   // after it settles; notify(text) shows a line
}, () => { box(…); pole(…); });   // the moving parts

// A part that slides by a vector: a drawer, a sash, a tray, a hatch.
slide(x, y, z, [dx, dy, dz], { title: ['Open drawer', 'Close drawer'], sound: 'drawer' }, () => { … });

// Any other pose between two rests.
mover(x, y, z, (s, part) => { /* s runs 0…1, eased */ }, options, build);

// A switch plate facing local +z that finds the lamps in front of it.
lightSwitch(x, y, z, yaw, { into: 1.5, within: 2.9 });
```

Every lamp in a room (a `glow` piece of 6 cm or more) already switches when
it is used directly. What is inside a cupboard or a drawer is ordinary static
content built behind the leaf: that is the reward for opening it, so there
must always be something there, and it must be worth the look.

Handwriting: `src/handwriting.js` gives `hand(who, px, style)` (a font
string for that writer: a resident's file name in `docs/people`, or any
words naming one writer), `typed(px)` for a typewriter, and
`write(ctx, text, x, y, options)` for a block that looks written. Anything
a person wrote by hand uses them. Printed matter keeps its printing type.

Other ways to make a thing answer: `touch()`/`touchBox()` in `touch.js` (a
target with a title and a function). Its function is handed the `audio`
object of `src/sound.js`, whose methods are all a handler can reach:
`hand(kind, opening)`, `piano(midi)`, `buzzer(i)`, `bicycle()`, `keypad()`,
`receipt()`, `counter(twice)`, `land(force)`, `travel(up)`, `win()`. The
synthesis helpers `impact()`, `chime()` and `ring()` are private inside
`soundscape()`: a new sound is a new method added there, in one small
section of your own, built from those helpers. There is no positional
one-shot. Existing examples: the payphone (`payphone.js`), the counter bell
and the cuckoo (`timepieces.js`), the piano (`ivories.js`), the parking
meter, the flat doors (`landings.js`).

Putting the eye to a thing: `scope(x, y, z, options)` in `src/peephole.js`
(read the comment above it). It makes a place to aim at with its own
prompt, moves the eye to the instrument while it is used, and draws what is
seen in a round glass (`kind: 'lens'`, with `fov` in degrees: a telescope is
4 to 8, a loupe 20), bent wide (`'fisheye'`), through a keyhole
(`'keyhole'`), folded by mirrors (`'kaleidoscope'`), or as pictures held in
the instrument (`'slide'`, with `slides: [texture names]`; F goes on to the
next). `toward` or `world` says what it is aimed at, so aim it at something
worth seeing. The flat doors' viewers and keyholes are examples
(`landings.js`). It tells `worked.listen('scope', { id, kind })`.

A find worth an achievement is reported the same way from anywhere:
`worked.listen?.('egg', { id: 'short-id', name: 'A short title', line: 'One
plain sentence in the past tense saying what the visitor did.' })`.

People: `tests/cast.js` fails unless the actors and neighbours number
exactly eight. Do not add a figure built on those rigs without reading it.

`worked.listen` receives `(kind, detail)` whenever a mover is used. The
achievements read it.

## What to send back

At most 40 lines, plain sentences:

1. What now works or exists, with where to stand to see it
   (`x z yaw pitch n feet`).
2. What you checked and how (prompt read back, picture looked at, check run),
   and what you did not check.
3. What is still ugly, dull or broken, harshest first.
4. Memory added (canvases, shapes, modes, batches).
5. Your branch name and the last commit.
