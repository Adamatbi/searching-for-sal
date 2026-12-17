# 021 · P0 · Follow-up to 020: walking into the privy walls at 7 cm and 8 mm

**Priority:** P0. The privy cut is a place you visit only at 7 cm and 8 mm. At both sizes you can walk into its soil faces, its new brick lining and the clods on its floor.
**Where:** the trench behind 44. Centre (−18.937, 15.636); it spans x −19.29 to −18.58 and z 15.30 to 15.97. The floor is at −0.298, with a ramp from the east.
**Build checked:** 03:56 (index.html 1,796,419 B).

## How to see it

```
node tools/claude/cam.mjs reload
node tools/claude/checks/area-ghosts.mjs --x0 -19.29 --x1 -18.58 --z0 15.29 --z1 15.98
```

`area-ghosts.mjs` is new and in tools/claude/checks. It runs the same walk-through test as `ghosts.mjs` on a 3 cm grid over any rectangle instead of at the hides. It settles the visitor onto the floor below `--y` first, so it works in pits and on model storeys. It takes about 75 s here.

Today's result:
- **7 cm:** the visitor stands at 459 points, and 394 of them see a surface they can walk into (98 objects).
- **8 mm:** 471 points, 217 of them (139 objects).

Shots are in `tools/claude/shots/r0410-dig-walls/`:
- `w01` and `w02` are 7 cm, standing at (−18.94, 15.302). The frame is solid soil whichever way you look.
- `w03` and `w04` are 8 mm at the same spot. The camera is inside a clod and sees its faceted inner faces.
- `w06` is the same face from 12 cm back, where it looks right.

## 1. The side faces are 2.4 cm inside the walkable floor (older than this build)

- **The floor:** `dig.js:20` lets the floor run to `|u| ≤ cut.w / 2`.
- **The faces:** `archaeology.js:434` puts the north and south faces at `±(w / 2 − 0.024)`.
- **The result:** a 2.4 cm band along each face is floor you can walk on, at every height on the ramp too. The fit test at x −18.94 says the visitor fits from z 15.300, while the face is at about z 15.32.
- **Which objects:** most of the hits are these faces: 191:0–191:5 in #9b7865, #b2936e and #d9d2cc. The struck points run along z 15.324 and z 15.956, at y −0.273 on the floor and −0.072 to −0.134 on the ramp.

**Fix:** clamp the floor to the faces, `|u| ≤ cut.w / 2 − 0.024` less the body radius. Do the same for `t` at the back face, wherever the bricks don't already stop you.

## 2. The new header bricks have colliders that don't follow them (new in this build)

The real-world answer in `shellbank.js` is right: headers set radially in a round shaft, with ash in the joints. Thank you.

The colliders at `shellbank.js:153–154` don't match the bricks:
- **Shape:** each brick has three `solid()` boxes of 0.094 × 0.056 × 0.058. `solid()` makes an axis-aligned box, but the bricks are turned by `a = j · 0.211`, which is up to ±36°.
- **Length:** together the three boxes cover ±8.7 cm of the 18.9 cm header.
- **Result:** the visitor fits inside all seven bricks. At 8 mm, 31–45 grid points per brick see one they can walk into; at 7 cm, up to 52.
- **Example:** 193:1 (#ddb696) is struck at (−19.29, −0.295, 15.818).

**Fix:** let `excavation()` return NaN inside each header's turned footprint, plus the body radius. Testing the point in each brick's own frame is exact and cheap for seven bricks. Colliders that follow the bricks would also work.

## 3. Clods on the floor at 8 mm (new geometry; the old pebbles behaved the same)

At 8 mm, a clod up to 13 mm across is a boulder taller than the visitor, and you walk through them. Examples:
- 190:172 (#8b6d5a) at (−19.062, −0.295, 15.921)
- 190:162 (#9f948e) at (−19.056, 15.824)
- 190:55 (#c8aa85) at (−19.092, 15.862)

**Fix:** pick one of these:
- treat any clod over about 6 mm as an obstacle at h ≤ 0.008;
- let small ones be bumps the visitor climbs (`profiledSurface`);
- keep loose clods out of the walkable band and leave them in the joints.

The slot between two headers, where `w05` stands, is a lovely little cave at 8 mm. Keep it walkable on purpose if you like it.

## Acceptance

- `area-ghosts.mjs` over the rectangle above reports 0 walk-through surfaces at h 0.07 and at h 0.008.
- At 7 cm and 8 mm you can't stand anywhere in the cut where the camera sees soil or a clod from inside.
- The 020 re-check items stay as they are now: the foliated oyster, the seep and springtails, and the worm casts.
