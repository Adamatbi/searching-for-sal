# The art on the walls: how it is made and where it hangs

Every picture on the block is painted by code onto a canvas. No image
assets. This page is for the agents who add pieces and hang them.

## Files

- `src/art/kit.js`: seeded numbers (`rng(seed)`: `r()`, `r.range`,
  `r.int`, `r.pick`, `r.gauss`), smooth `noise(seed)` with `.fbm`,
  colour (`rgb`, `css`, `mix`, `tone`, `jitter`), paper (`paper`, `fade`,
  `foxing`), `halftone`, `salt`, `rough`, `signature`, and `sheet(w, h, k)`,
  one spare canvas shared by every painter for working drawings.
- `src/art/type.js`: setting type for posters (`type`, `stack`, `arc`,
  `wrap`, faces such as `fair`, `gothic`, `slab`, `line`).
- `src/art/sheet.js`: a print's paper: `stock()` (margins, plate mark),
  `inscribe()` (edition, title, signature in pencil in the artist's hand
  through `hand()`), `chop()` (the printer's blind stamp), `print()` (all
  three round an image).
- `src/art/registry.js`: `piece(name, spec)` and `art(name)`, which paints a
  piece the first time a wall asks for it. Texture names are `art-<name>`.
- `src/art/math.js`, `sky.js`, `pixel.js`: the pieces so far.
- `src/art/frames.js`: mouldings, mounts, glass, wire and nail, picture
  light, the ghost of a picture taken down.
- `src/art/hanging.js`: **the plan**, one row a wall, and `hang(key, w, h)`.

## How to add a piece

In a file of your own under `src/art/` (say `posters.js`), then add one
`import './posters.js';` at the top of `hanging.js`:

```js
import { piece } from './registry.js';
import { print } from './sheet.js';
piece('green-coat', {
  family: 'stupid',          // math · pixel · poster · stupid · painted · photo
  w: 1000, h: 1300,          // design units; the canvas keeps these proportions
  px: 200000,                // texels at full size (see memory below)
  by: 'Iris Mora', title: 'Green coat', edition: '1/40', year: 2026,
  paint(g, w, h, r) {        // r is this piece's own generator
    print(g, w, h, r, this, (x, y, iw, ih) => { /* the image */ }, { mark: true, press: 'VS' });
  },
});
```

Rules for a painter:

1. Depend only on `(g, w, h, r)`. A painter runs at build, again at full
   size whenever somebody walks up, and again when they leave. Never the
   global `rand()`; never `Math.random()`.
2. Anything slow (a simulation, an iteration, a field of noise) is worked out
   once and kept in a module `Map` (see `keep()` in `math.js`), then only
   drawn on each paint. Keep each paint under about 50 ms; the whole set of
   pieces now paints in well under a second.
3. Design units are not pixels: the canvas is `px` texels in the proportions
   of `w × h`, and the context is scaled for you. Ask `texel(g)` (math.js)
   if line width must not fall under one texel.
4. No captions (CANON.md). A print carries a pencilled title, edition and
   signature; a chart carries its date and place; a poster carries what a
   poster prints.

## How to hang it

Add a row to `plan` in `hanging.js`:

```js
'8:hall0': { piece: 'reaction', frame: 'oak', mat: 0.06, why: 'Ari: …' },
```

Row fields: `piece`, `frame` (`black`, `oak`, `walnut`, `gilt`, `metal`,
`box`, `painted`, or `clips` / `pinned` for an unframed sheet), `mat`
(metres; 0 for none), `glass` (false for none), `tilt` (radians; the one
nobody straightens), `light` (a brass picture light: its tube is a real lamp
that switches when used, so use it rarely, a storey lights its first eight
lamps), `ghost` (nothing hangs: a cleaner patch and the nail; give `wall`,
the wall's colour), `scale` and `drop` (metres up).

A key is `household:slot`. Households are the sixteen flats above the
second floor, numbered as `homes` in `src/suites.js`: 0 Clara and Theo
(44/3), 1 Zoe and Ken (44/4), 2 the Parks (45/3), 3 Mrs Park (45/4), 4 Jules
and Imani (46/3), 5 Fern (46/4), 6 Otis and Bea (47/3), 7 Vera (47/4), 8
Ari and Luis (48/3), 9 Celeste (48/4), 10 Kay and Rosie (49/3), 11 Hal and
Mel (49/4), 12 Gia and Gita (50/3), 13 Dee (50/4), 14 Nina and Dario
(51/3), 15 Asha (51/4).

Slots (the walls `picture()` in `suites.js` builds; a slot with no row keeps
the old picture):

| slot | where | slot size (m) | households |
| --- | --- | --- | --- |
| `bed-1`, `bed1` | over the bed, left and right tenant (the lofts have one bed: 5, 7, 15 use `bed1`, 9 and 13 `bed-1`) | 0.52 × 0.63 | all |
| `room-1`, `room1` | the two bedrooms of a shared flat, on the partition | 0.93 × 1.17 | 0, 2, 6, 10, 14 |
| `studio-1`, `studio1` | the studio's side wall | 0.81 × 1.04 | 1, 4 (not 11) |
| `bedroom` | the one-bedroom flat's bedroom partition | 0.92 × 1.17 | 3, 8, 12 |
| `hall0`, `hall1`, `hall2` | three over the bedroom side, facing the room | 0.68 × 0.85 | 3, 8, 12 |
| `east0`, `east1`, `east2` | three on the east wall over the sofa; at 50/3 they hang across the windows, so do not use them until that is mended | 0.71 × 0.95 | 3, 12 |
| `dining0`…`dining3` | four small ones over the sideboard at 44/4 | 0.37 × 0.47 | 1 (id 1 only) |
| `sideboard<x>` | a framed piece leaning on top of a sideboard (`lean()`); x is the sideboard's rounded local x, e.g. `sideboard-3` | 0.34 × 0.44 | wherever `sideboard()` is built |

To hang somewhere that has no slot yet: in the builder that draws the room,
call `hang('your-key', w, h)` inside a `group(x, y, z, yaw, …)` facing into
the room, wall surface at local z = −0.017. Add the key to the table above.

## Memory

A canvas costs texels × 4 bytes × 4/3 on the card while it is at full
size. The engine's print system (`src/prints.js`) keeps every sheet over
68 000 texels at 0.247 of its side (6 % of its area) until a visitor comes
within about 3 m, then paints it full size, and shrinks it again when they
leave. So:

- `px` is the full-size area. 300 000 texels (1.6 MB) is right for a
  picture a metre high looked at from a step away; 160 000–200 000 for a
  bedroom print; under 100 000 for anything smaller than a postcard.
- A piece used on several walls is one canvas.
- `art()` paints nothing until a wall asks, so an unhung piece costs
  nothing.
- `picture()` in `suites.js` takes its old map as a function for every slot,
  so a wall the plan takes over no longer paints the screenprint it replaced.

## What hangs where now

The rows of `plan` in `hanging.js` carry a `why` each. In short:

| key | piece | frame |
| --- | --- | --- |
| 0:room-1 | hilbert (Clara) | walnut, picture light |
| 0:room1 | flowfield (Theo) | oak, crooked |
| 0:bed-1 | island (Clara) | black |
| 1:studio-1 | harmonograph (Zoe) | black |
| 1:bed-1 | gameboy (Zoe) | black |
| 2:bed1 | sprites (Lou and Robin) | taped up |
| 4:studio-1 | onebit (Jules) | black |
| 4:bed1 | tenprint (Imani) | metal |
| 5:bed1 | sunflower (Fern) | oak |
| 6:room-1 | lorenz (Otis) | gilt |
| 6:room1 | moire (Bea) | black |
| 7:bed1 | tide (Vera) | bulldog clips |
| 8:bedroom | mandelbrot (Luis) | gilt, picture light |
| 8:hall0 | reaction (Ari) | oak |
| 8:hall1 | isoblock (Ari) | metal |
| 8:hall2 | ghost of a print given away | — |
| 9:bed-1 | voronoi (Celeste) | painted |
| 10:room-1 | truchet (Kay) | oak |
| 12:bedroom | sphere (Gita) | black |
| 12:sideboard-3 | harmonograph, leaning on the sideboard | oak |
| 14:room1 | moire (Dario) | metal |
| 15:bed1 | stars (Asha) | black, picture light |

Every other slot still shows an Iris Mora screenprint (`artFor()` in
`src/homes/editions.js`), a study (`sketch()` in `suites.js`) or one of the
eight `print0`…`print7` posters (`src/upstairs.js`). Walls with pictures
outside this mechanism, not yet in the plan: the second-floor flats
(`src/upstairs.js`, `artFor(second[id])` at x = ±4.844), the homes files in
`src/homes/` (`framed()` photographs, `artFor` in `supper.js` and
`afterwork.js`), Dee's display wall (`suites.js`, household 13), the
pinboards (`print` + n), and the shops (`src/interiors.js`). Mina's green
coat (Iris Mora style 3 in her tint, `editionmina0`) stays exactly as it is.

## The invented artists

- **Agnes Whitlow**, etcher and ink draughtswoman: lorenz, harmonograph,
  sunflower, island.
- **Teodor Brill**, pen plotter: truchet, flowfield, hilbert, sphere.
- **Mariko Senn**, colour relief and screen: voronoi, reaction, mandelbrot,
  moire.
- **Pell Gomez**, pixel work, editions printed on giclée paper: isoblock,
  onebit, gameboy.
- **Iris Mora** (46/2) is the block's own printmaker: the screenprints.
- Printer of the first three: Varick Street Press, blind stamp VS.
