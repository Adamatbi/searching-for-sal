# 004 · Scale is time: real micro-places instead of miniature models

**Class:** Expansion (P1). This is the main content answer to the user's small-scale request ("the beauty and intricacy of all the tiny hidden environments").
**Data:** `agents/claude/lore/micro-places.json` proposes a replacement for each of the 50 hard hides: label, place, dated finds, one wonder, light.
**Shots:** `tools/claude/shots/tiny-hard/sheet-1..6.jpg` (all 50 at 7 cm), `tiny-tube/sheet.jpg`, `audit-8mm-all-s11/`
**Overlaps:** Gemini 010 (tube chambers, lamp-post handhole, payphone), 012 (tree pits, puddles), 013 (snail and ladybug anatomy, film-strip texture). I don't repeat those here. This ticket supplies the *rule* that decides what goes where.

## What the 7 cm tour shows
- **8 of 50** hard hides are places a small thing really ends up: under a taxi, under a news rack, by a hydrant. Four of those carry a story (pearls, film, letters, oil pan), and they are the best hides in the game.
- **42 of 50** are a *miniature arranged for you*: a model cinema, castle, paper village, model subway, two toy trains, two orreries, three chessboards, a fort, a schooner, a puppet stage, a concert, fairy-garden tea sets. Most sit under a table. `docs/residents.md` says this was the design: "the little display beneath [the worktable]". The user's v4 notes reject it twice ("remove things under tables", "hidden things relevant to environment").
- They're built from boxes and cylinders sharing one cork-noise texture, so at 7 cm they read as blocks. They also aren't solid (see 003-A).

## The rule
1. **Tiny places are real places.** Every small environment is somewhere that physically exists on an old city block, and that a lost thing could really reach: inside a wall, down the back of a banquette, under a radiator, inside a piano, in a tree pit, under a car. The wonder is in seeing the real thing at a scale nobody sees it, not in a model of a big thing.
2. **Scale is time.** The smaller you are, the older the things you find:

| size | finds date from | examples on this block |
|---|---|---|
| 1.75 m | today | today's paper, Celeste's swan costume for Saturday's parade |
| 34 cm | this season and the last few years | an obsolete MetroCard, a scratch-off ticket, a Knicks schedule |
| 7 cm | decades | subway tokens (1953–2003), wheat pennies (to 1958), a 1964 silver dime, piano tuners' and clock repairers' dated marks, layered price stickers, tyre DOT codes |
| 8 mm | centuries and deep time | an 1822 large cent, clay pipe stems, Lenape oyster shell, 380-million-year-old ripple marks in the bluestone sidewalk |

   Every find carries a **readable date or cause**: a mark, a stamp, a code. That gives a reason to look closely, and makes each find a small piece of the tapestry.
3. **One quiet wonder per place, grounded in real physics or biology.** Examples (all in the JSON): ink-cap mushrooms dissolving into usable ink; a planted daffodil bulb already showing green; the Night Owl piano's hammers moving when the trio plays; dust ripples where the oven's draught crosses Luca's floor; Asian lady beetles gathering in a sunlit west-facing sash in late October. If a tiny society exists (the tube messages imply one), it stays offstage and builds only from real lost objects.

## Deep time at 8 mm: three setpieces only 8 mm reaches
1. **The bluestone sidewalk.** Older Village sidewalks are bluestone flags, a Devonian sandstone from upstate quarries, and they often carry fossil ripple marks. Lay one old flag in front of 48 (the 1829 house). At 8 mm its ripples are a landscape of hills, with mica glinting and a pavement-ant trail threading the low ground. Plaque-free; the find is the find.
2. **The gutter at the curb.** A granite curb with a steel nosing. In the gutter seam: sand, tyre rubber, red tail-light fragments like rubies, a sequin from last year's parade, tempered-glass cubes from a car break-in that glitter like diamonds, and wedged deepest, a 1953 Y-cut token.
3. **The water-main trench at the north closure.** The north end is already a water-main job. Open it to a section you can walk down at 8 mm:
   - asphalt
   - concrete base
   - Belgian block
   - a cut steel streetcar rail
   - cinders
   - sand with oyster shell
   - the end of a **bored-log water pipe**. New York's first mains (from 1799) were hollow logs, and real ones still turn up in Lower Manhattan digs.

   In the sand at 8 mm: a Dutch clay pipe stem, a hand-forged nail, an 1822 large cent (the yellow-fever year that filled the Village). The workers' own layer sits on top: a coffee cup lid, a union sticker, a hard-hat sticker.

## The tube line (adds to Gemini 010; doesn't replace it)
- **Kundt's tube.** Put fine dust on the tube floor. Every time the 60 s train (Gemini 004) rumbles past, the dust gathers into evenly spaced ridges at the nodes of the standing sound wave, then slowly relaxes. This is a real 1866 physics demonstration and looks like magic at 8 mm.
- **A date for the line itself.** Brass footage markers stamped `H.S.M.D. 1911 · 40 FT` (a fictional Hudson Street Merchants' Dispatch), a dent where a carrier jammed in 1934, and the jammed carrier still at the line's north end. Inside it: a 1958 prescription from the drugstore at 50 (DRUGS · SODA, in `buildings.json`) and an undelivered letter for the mysteries.

## Acceptance
- No hard hide is a model of a large thing. No hide label contains "under … table" or "beneath … desk" unless the table itself is the place (as with the café table in the JSON).
- Each 7 cm and 8 mm hide has at least 3 dated or caused finds that read clearly at that scale.
- Rerunning `node tools/claude/cam.mjs views tools/claude/views/tiny-hard.json --dir tiny-hard-2` shows a different place in each of the 50 shots, with no repeated composition.
