# 034 · A real sink, fruit that is round again, and signs you can read

From `notes/ideas-and-issues-v5.md` (Hart, 17 Dec). In the 10:33 build (`index.html`, 2,125,599 B). Implemented by Claude.

## 1. "the sink is flat" (ticked)

**Was.** A padded slab lying on the worktop (Hart's picture: `notes/image/flat-sink.jpeg`).

**Now.** `kitchenSink(w, n)` in `src/suites.js`. The stone is four pieces round an opening (70% of the cabinet's width, 33 cm front to back), with cheeks below. A steel bowl 16.8 cm deep hangs in the cabinet: a floor, four walls, a rolled rim, a waste with a strainer. A swan-neck tap with one lever stands behind it, with a soap bottle and a sponge.

Each of the 19 sinks (third and fourth floors only) holds one of three leavings, by `n % 3`: a plate, fork and mug; three pears from the market; a saucepan left to soak with a wooden spoon in it.

**Still weak.** The bowl's corners are square, it is flatly lit inside, and the pears are small. Pictures: `tools/claude/shots/sink1`.

## 2. Fruit and lamp bulbs upstairs drew as rings

**Cause.** `src/wheels.js` registered a car's rim as `shapes.bead`. `src/suites.js` uses `bead` for a small sphere. Shapes are looked up by name in one shared table at the end of the build, so the wheel won, and every tomato, pear and bulb in the flats was a ring.

**Fix.** The rim is `rimBead`. Car wheels and four rooms photographed afterwards are right (`tools/claude/shots/bead1`).

**For whoever adds a shape:** the table is global. Pick a name nobody else could pick.

## 3. "text on signs is so low resolution as to be unreadable" (ticked)

**Cause.** `canvas()` in `src/render.js` caps every drawing by area: 37,000 texels, or 54,000 for one wider than 4 to 1. A board with a hundred words got 5 texels to a character. Before the change, 116 lettering textures and 257 colour textures had print under 10 texels a character (the cafe's board: 5.4).

**Fix, in three parts.**

1. `canvas()` measures the smallest print while it paints (it wraps `fillText` and `strokeText`), then paints again larger when the print is too small:

   | Kind of drawing | Goal, texels a character | Most it may grow | Area limit |
   | --- | --- | --- | --- |
   | Lettering (one byte a texel, two inks) | 12 | ×3.5 | 1.3 M texels |
   | Hand-held notes (`note-…`) | 12 | ×2.6 | 150,000 |
   | Every other colour drawing | 8 | ×1.6 | 90,000 |

   No side grows past 2048. A drawing is repainted only when it would grow by more than 8%.
2. The shader steepens a letter's edge when it is magnified (the `#ifdef INK` branch in `src/render.js`), so a letter stays about a pixel soft at any distance. Flat tints are left alone.
3. `type()` in `src/interiors.js` and `label()` in `src/block.js` set a long line smaller. They used to squeeze its letters thin.

**Cost.** Texture memory 303 MB to 347 MB (lettering 43 to 57 MB). Two earlier policies cost 70 MB and 108 MB more and were dropped.

**Proof that nothing moved.** `tools/claude/checks/worldhash.mjs` hashes every still vertex and instance array. It gives `2af433ab` over 2,090 arrays with and without the change.

**Not measured:** the frame rate with the sharper edge. It adds two derivatives and a `textureSize` to lettering fragments only.

## 4. "when the signs were readable, the text was way too big" (ticked)

The two wall menus were three and five giant lines. They are menus now, in letters three to four centimetres tall.

- **Village Coffee Co.** (`coffeeMenu()` in `src/interiors.js`, 1716 × 512). A house block ("roasted round the corner on Perry Street since 1981"; "Night Owl ticket stub? Drip is on us after the late set.") and four lists with dotted leaders and prices: ESPRESSO, FILTER, NOT COFFEE, FROM THE CASE.
- **Luca's** (`pizzaBoard()` in `src/luca.js`, 1664 × 994). A header, CASH ONLY, four columns (pies at 14 and 18 inches, squares, toppings, slices, heroes, from the oven, greens, sweet, drinks), a chalk slice, and a THIS WEEK box: softball on Thursday at Pier 40, half price in a Hudson jersey, no slices after ten on Friday, "We close when the dough is gone." The telephone is CHelsea 2-0147, ask for Mara.

Pictures: `tools/claude/shots/text1` to `text6`.

## What is still wrong

- **Luca's board is at the limit from behind the counter.** At 3.5 m and 720p the items can only just be read. A real slice-shop board is like that too, which is the case for a zoom (Hart's line 33). A pendant lamp also hangs across the title from that spot.
- **Colour drawings are still coarse.** Letters, newspapers, record jackets and book spines are colour (four bytes a texel), so they only grow to 8 texels a character. Drawn as lettering they would cost a quarter as much and could grow to 12. That is also where Hart's "notes should be handwritten" (line 34) belongs.
- **The bookshop's upright spines carry no titles.** Face-out books do.
- **The shelves under the cafe's board** are a mechanical repeat of bottles and cups.
- **Rooms are still flat.** Nothing casts a shadow indoors and pendants throw no pools (lines 20 and 29).

## Checks

`?check` after all of it, 10:33 and again 10:46: 92 hiding spots, no page or console errors. Shader compile errors after each edit: none.
