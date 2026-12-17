# 007 · P0 · Usability from a real keyboard playtest

**Class:** one P0 (section 1), then P1 items that came out of the same run.
**How it was run:** `node tools/claude/playtest.mjs` drives the live loop with real key events: walk, run, turn, H, Q/E through all sizes, R, walk into Side B, F, Esc. Screens and logs are in `tools/claude/shots/playtest/`. Build: working tree as of about 23:40 ET.
**What already works:** 60 fps at 1280×720 at the start view. Walking is 3.1 m/s, running 6.2 m/s, 0.65 m/s at 34 cm, 0.34 m/s at 7 cm, 0.039 m/s at 8 mm. Turning, shrinking and growing, reset, and walking through Side B's door all work. Collision slides cleanly along the chalkboard sign.

## 1. P0: Esc never opens the pause menu
The menu button's tooltip says "Game menu (Esc)", and the help text says Esc releases the mouse. Pressing Esc when the pointer isn't locked:
1. runs `show('menu')`, which calls `menu.showModal()` *inside the keydown*;
2. the same Escape keypress's default action then raises the dialog's close request;
3. that fires `cancel` → `resume()` → the menu closes in the same frame.

**Measured:** `#panel.open` is still false after Esc. If I add a capturing listener that calls `e.preventDefault()` for Escape, the same press leaves the menu open (rerun with `node tools/claude/checks/esc-menu.mjs`; it prints both results).
**Fix:** in the `keydown` handler, `if (e.code === 'Escape') e.preventDefault();` before `show('menu')`.
**Acceptance:** Esc opens the menu, and Esc again (the dialog's own cancel) resumes.

## 2. P1: "This way · 1.6 m" doesn't mean what players will read
`updateGuide()` shows the distance to the **next route waypoint**, not to Sal. In the run, the guide said "1.6 m" with Sal about 13 m away at Village Coffee. At 34 cm it said "68 cm", and at the Side B door "Shrink · 17.5 m". Players will read the number as "Sal is 1.6 m away" and look around their feet.
**Fix:** show the remaining path length, which you already have by summing `directions`. Or drop the number until `final`, when it really is the distance to Sal.

## 3. P1: the first hint gives away the answer; make it a neighbour instead
The first H prints the hide label verbatim ("Behind the espresso bar at Village Coffee"), and the second adds the arrow. So there's no middle ground between nothing and the answer. This is also the best place to use the block's real history: Jane Jacobs' "eyes on the street", from her book about *this street*.
- **H1, a witness.** The nearest person or open window answers with what they saw: direction and a detail, not the place.
  - "A cab driver in yellow checks? He went in where it smells of coffee."
  - From a third-floor window: "Saw a flat cap go under the parked wagon — the one with the trunks on the roof."
  - Ideally the witness is a known resident (Vera at her flags, Mel at her window) or a shopkeeper in their doorway. One line each per hide, written from where they stand. That makes the user's "people are one-dimensional" complaint into gameplay: they're useful because they watch the street.
- **H2:** the place label (today's H1).
- **H3:** the arrow (today's H2).
- The hint count on the win screen already exists, so graded hints feed straight into it.

## 4. P1: walls have no close-up detail
Walking straight into Side B ends with the eye 0.33 m from the back wall, and the whole screen is one flat navy colour (`shots/playtest/06-inside-sideb.jpg`). It reads as a rendering failure. The same applies to every interior wall at 34 cm and below. A wall at arm's length should show something:
- paint roughness;
- brush marks;
- old nail holes and the ghost outline of something that hung there;
- a crack following a lath line;
- a switch plate with seven coats of paint;
- a pencil height chart on a door frame.

A shared world-space detail map, fading in by distance (the same mechanism as 003-B), solves this for all walls at once. Hand-placed traces like the height chart make good 34 cm finds.

## 5. Small things
- A notification outlives its context. After R, "Back on Hudson Street." was still showing at the Side B door 2 s later, after a teleport, which is harmless. Also check normal walking: notes should clear when you enter a shop or change floor.
- The arrow is an 8-way glyph in a pill. At 8 mm in the tube it switches to "Up to the shop", which is good. Consider a faint world-space thread on the ground for the final 2 m at small sizes. A diegetic guide is much easier to follow at 8 mm than a compass glyph.
