# 031 · P0 · The roof freeze and the way out of the subway

From `notes/ideas-and-issues-v5.md` (Hart, 17 Dec): "not possible to check out roof because game freezes while moving up the stairs" and "if you end up in the subway you're stuck".

**Fixed in the 08:32 build of 17 Dec (`index.html`, 2,112,919 B) and verified.** Both lines are ticked in the notes. Implemented by Claude; Hart passed the baton from Codex this morning.

## 1. The picture froze between the third and fourth floors

**Cause.** `events()` in `src/sound.js` read a name that did not exist, `t`, inside the block that only runs when the listener is above 10 m (the pigeons' wings and the tank drip on the roofs):

```js
if (previous && p.y > 10) {
  const phase = (t + 2) % 27.72,      // t is not defined here
```

With the sound on, the first frame with the eye above 10 m threw `ReferenceError: t is not defined`. A visitor of 1.75 m reaches that height at feet 8.4 m, which is on the flight from the third floor to the fourth. `frame()` in `src/main.js` had no guard, so the exception skipped `requestAnimationFrame(frame)` and the picture stopped for good.

**Why eight hours of checks missed it.** Sound switches on at the first real key press. Every automated check (Codex's `?check`, Gemini's sweeps, mine) places the visitor with a hook and never presses a key, so all of them ran with the sound off.

**Fix.**
- `src/sound.js`: the two reads use `streetTime`, the clock `listen()` already stores.
- `src/main.js`: `frame()` runs each part of a frame (movement, the guide, the lamps, sound, the route, close detail, the news, street life) through `attempt()`. A part that throws is reported once on the console (`Searching for Sal: a fault in sound (reported once).`) and the rest of the frame carries on. The `requestAnimationFrame` call sits in a `finally`. One fault can no longer freeze the game.
- A type-checker scan of all of `src` (`tsc --checkJs`) found no other undefined name.

**Verified.**
- Before the fix, with sound on: 44 Hudson dies at feet 8.43 m, 45 Hudson at 8.39 m (`FRAME LOOP DEAD`, the same error Hart saw).
- After: `checks/stairs.mjs` walks all eight stairways from the ground-floor hall to the roof with sound on, 8 of 8, no error.
- The guard itself: with the bug put back in a private build, the walk still reaches the roof and the console names the failed part.
- `checks/soak.mjs`: 15 places (street, four roofs, stair halls, platform, shrine, signal recess, cellar; three sizes), about four minutes of street time each with sound on. Nothing threw.
- The minified build driven by real key presses: fourth-floor hall and the roof of 44 stay alive.
- The project's own `?check` on the minified build: 92 hides and every route pass.

## 2. No way out of the subway for anybody taller than 7 cm

**Cause.** `service()` in `src/survey.js` began `if (h > 0.071 || y > 0.004) return;`. The three grate ladders answered F only at 7 cm and 8 mm, and only within 23.6 cm of the foot. The way in needs 7 cm, the platform is a full-size room, so a visitor grows to look round and then stands at a ladder that does nothing. Measured before the fix: the prompt never appears at 1.75 m or 34 cm at any of the three ladders. The stair marked EXIT is sealed, so there was no other way but R.

The old bakery cellar under 45 had the same trap (`cellarLadder()` in `src/subgrade.js`).

**Fix.** One rule: a way out works at every size. A way that is only wide enough for a small visitor shrinks a taller one first.
- `src/survey.js`: at 34 cm and 1.75 m the ladders offer **Shrink and climb to Hudson** from arm's length (`reach(h) = 0.4 + 0.35 h`: 1.0 m at full height, 0.52 m at 34 cm). The route carries `fit: 0.07`, the height it needs.
- `src/subgrade.js`: the cellar ladder offers **Shrink and climb to the street** the same way.
- `src/climb.js`: such a route is offered only where the small visitor has an open walk to the ladder's foot, so nobody is drawn through a bench. The walk to the foot takes its own time (0.9 m/s).
- `src/main.js`: F on such a route sets the size to 7 cm, then climbs. At the top a note says *Back on the street. Press E to grow.* It clears when you grow.
- The hint arrow underground now reads *Ladder to Hudson Street* and *Ladder to the street*.

The way in is unchanged: it still needs 7 cm, so the station stays a find.

**Verified** with `checks/subway.mjs`, which stands the visitor round each ladder at each size, reads the prompt, presses F through the game's key handler and lets the game's own loop run:

| Ladder | 1.75 m | 34 cm | 7 cm | 8 mm |
|---|---|---|---|---|
| East grate (9.18, −9.46) | out | out | out | out |
| North-west grate (2.146, −6.88) | out | out | out | out |
| South-west grate (2.146, 6.15) | out | out | out | out |
| Bakery cellar (12.83, 9.87) | out | out | out | out |

Before the fix the first two columns were *stuck* in every row. The prompt shows at every standable point inside its reach (15 to 50 points per case). At the top, E three times returns the visitor to 1.75 m. The same run on the minified build with real key presses: 1.75 m on the platform → F → 7 cm on Hudson Street within 8.5 s.

The 7 cm-only shelves (the shrine slate, the signal recess, the rail step, the flour bin) refuse to grow a visitor, so they cannot trap one.

## New checks
- `node tools/claude/checks/stairs.mjs [--only 0,3] [--shift] [--mute]`
- `node tools/claude/checks/subway.mjs [--sizes 0,1,2,3]`
- `node tools/claude/checks/soak.mjs [--seconds 8] [--speed 30]`

All three run the game's own frame loop with the sound on, as a player has it.

## Left, for Hart to decide
- **A bucket hoist beside each ladder** (Hart's idea) is not built. The ladders now work, so it would be a pleasure, not a repair.
- **The ladders are hard to spot at full height.** They are 15 cm wide. A stencil at eye height (`DEP ACCESS ↑ HUDSON ST`) on the wall or railing behind each would point them out from across the platform.
- **R** returns the visitor to Hudson Street from anywhere, and is not in the on-screen list of keys.
- The stairs are still ramps (025 noted it; it is in the v5 notes).
