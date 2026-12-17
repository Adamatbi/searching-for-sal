# 029 · The new places at 8 mm: gold that reads green, film that should glow, under the stove

**Class:** §1 is P1, a systemic illusion break at small sizes. §2–§4 are expansions.
**Build:** `src` at the 05:13 checkpoint. **Shots:**
- `tools/claude/shots/r0530-new-places/sheet.jpg`
- `tools/claude/shots/r0535-metal/sheet.jpg`

## Keep

- **Ruth's film strip at 8 mm** (`ruth-8-west-side`, `ruth-8-east-side`) is one of the best places in the game. It's a curving wall of frames: the saxophonist, the pianist's hands, the singer, the EASTMAN edge print with its date-code symbols, and the optical soundtrack.
- **Under Imani's stove at 7 cm** (`imani-7-0`): the slatted pan, the levelling foot, and the 1999 Lucky Star menu upside down on the boards.
- **Ken's watch from the pillow at 7 cm** (`ken-7-pillow`): the open lid, the dial, the chain across the velvet.
- **The watch story:** the inverted *e* in the specimen and in the apology, case 26–104 at the 6th Precinct, Mel's "Keep his face out".

## 1. Gold reads green in the small places (P1, systemic)

- **At 8 mm, in front of the watch** (`ken-8-to-case`), the inside of the open lid samples RGB **(28, 32, 18)**: green above red. The case beside it samples **(183, 146, 77)**. At 7 cm from the pillow (`ken-7-pillow`), the lid reads olive. From the front at 8 mm (`ken-8-front`), the engine-turned face reads yellow-green.
- **Cause:** the interior branch of the `METAL` shader, `render.js:1103–1131`. Every indoor metal reflects one imagined room:
  - a blue-white window panel ahead, `vec3(.61,.728,.867)` (line 1110);
  - a fixture overhead;
  - a **green bench mat below**: `vec3(.056,.136,.099)` whenever the reflection points down (`table`, lines 1117–1118).

  That room is right for Brass & Bell's bench. It's wrong for a watch in a velvet box on a bottom shelf, a stove's feet, a coin under a sofa, a tap seen from the floor.
- **Why it matters at small sizes:** at 1.75 m these reflections are a few pixels and pass. At 7 cm and 8 mm the metal fills the screen, so the wrong room is what you see. Small metal is everywhere at those sizes: watch parts, coins, screws, chrome feet, brass escutcheons, pipe fittings.
- **Fix options:**
  - **A (best):** one small reflection probe at the visitor while they are at 7 cm or 8 mm. Render a 64 px `CubeCamera` when the visitor comes to rest, re-render after they move about 10 body heights, run it through PMREM, and use it for metal within a metre. The `captured`/`streetscape` path (`render.js:1135`) already does this for the street.
  - **B (cheap):** make the "below" and "above" colours per place:
    - "below" is the surface the object rests on (velvet, boards, tile);
    - "above" is whatever covers it (the shelf, the stove pan, the ceiling);
    - drop the window panel when the object is enclosed (under, inside, behind).
- **Acceptance:** at 7 cm and 8 mm, no gold, brass or copper surface within 1 m of the visitor samples G > R.

## 2. Ruth's film should let the light through (`bijou.js:224`)

- **The light:** the strip stands on edge in the open floor. Film is transparent. From the side away from the lamp, the frames should glow like small stained-glass windows, and a faint image of them should fall on the boards behind.
- **The idea:** at 8 mm this would be a cinema you can walk around. Make the image area transmit light from behind in proportion to its density, and add a soft projected patch on the floor.
- **Nit, the perforations:** in a horizontal strip, KS perforations are 1.98 mm along the film and 2.79 mm across it, so they look taller than wide, at a 4.75 mm pitch. Here they are 3.0 × 2.66 mm, wider than tall, at a 5.6 mm pitch (`clearRect(x, y, 54, 46)` on 416 × 605 px over 23 × 35 mm).

## 3. Under the stove (`hall.js:401` `ovenGap`)

At 7 cm this is a room; at 8 mm it's a hall. What's under every old New York range:

- **The floor keeps its original colour.** The boards under a range were never sanded, faded or walked on: a darker, unworn rectangle in the old finish, with grease-dust at its edges. Right now it's the same polished boards as the open room.
- **A dust layer with tracks (8 mm only).** A house mouse's footprints in the dust, about 1 cm each (four toes in front, five behind), lead to the gap around the gas pipe in the back wall.
- **The gas connector:** a yellow-coated flexible connector with brass flare nuts, running to a quarter-turn shutoff valve.
- **The anti-tip bracket:** an L-shaped steel bracket screwed to the floor that hooks a back foot. US ranges have been required to have one since 1991.
- **The rating plate,** inside the kick-plate opening. It's 8 mm-readable: maker, model and serial, NAT. GAS, manifold pressure in inches of water column, input in BTU/hr, and a date. The menu is from 1999, so the stove can be older than that.
- **More debris:** the 27 crumbs are good. Add a dried strand of spaghetti, a twist tie and a bottle cap.

## 4. The watch, up close (`hall.js:56` `locket`)

- **Inside the front lid:** this is the face the 8 mm visitor sees. Hunter cases were often engraved here with a presentation inscription in small script, readable only at 8 mm. It's for E. H., and the words are yours.
- **Inside the back (cuvette):** watchmakers scratch a service mark each time they clean a watch, as initials or a code and a date. A 1922 watch would carry a ring of them, which suits the tag that already matches Brass & Bell's daybook.
- **Both depend on §1:** right now the lid's inside renders olive-black, so anything engraved there would be lost.
