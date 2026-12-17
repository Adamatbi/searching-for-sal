# 002 · The sun is in a part of the sky it can never reach

**Class:** Contradiction, P1 (a hard real-world contradiction, and the most leveraged lighting change available)
**Type:** lighting / astronomy / world consistency
**Touches:** `render.js` (`sun`, `sunEye` frustum), `illumination.js` (the hard-coded sash direction `normalize(vec3(-1.,.421,-.81))`), sky dome sun disc and glow in `skyline.js`, god rays in `photography.js` (they read `sun`)
**Screens:** `tools/claude/shots/street/a06-road-north.jpg` (sun at the end of the street), `street/sheet-1.jpg`

## The contradiction
`render.js`: `sun = V(0.355, 0.358, -1).normalize()`, i.e. **toward -z (north) and +x (east), 18.5° up**. The block is real: Hudson Street between Charles St (south closure) and Perry St (north closure), and the street signs agree. In New York the sun is **never in the north-north-east at 18° elevation**, in any season. The evidence on screen (autumn leaves, pumpkins, mums, 'Fall produce') says late October. Golden hour then is in the **west-south-west**.

For a concrete moment (ticket 008 proposes the date): Thursday, 29 October 2026, about 5:05 pm EDT, New York (40.73° N):
- sun **azimuth ≈ 243°** (WSW), **elevation ≈ 9–11°**; sunset at 5:52 pm
- Hudson Street here runs roughly 10–15° east of true north (exact value not critical)

**Game vector** (north = -z, east = +x, street bearing 15°, elevation 11°):
```
sun ≈ normalize(-0.730, 0.191, 0.657)   // from behind-left when you look up the street
```
(If you prefer the street to be exactly north–south: `normalize(-0.874, 0.191, 0.446)`.)

## What a correct sun does to this block (and why it's *more* beautiful)
This is the classic NYC autumn-afternoon look, the one every photographer chases:
1. **The street is in luminous shade.** The west side (left looking north, 44/46/48/50) is backlit: its shopfronts sit in cool blue-grey shade with warm bounce, and its windows show the lamps inside. That fixes the user's v3 complaint about "looking into shops from outside". With the facade in shade, the warm interior reads correctly *and* the reflection of the blazing east side dominates the glass.
2. **The east side's upper floors catch fire.** The west buildings' shadow climbs the east facades. With a 13.5–14.5 m west street wall and a 19.35 m street, the shadow line on the east side sits about **5 m below** the west roofline (≈ 8.7–9.5 m up). Floors 3–4, cornices and water tanks of 45/47/49/51 go deep orange. The mansard slate of 49 and the copper turret of 51 (ticket 001) are perfect for this.
3. **Shafts at the cross streets.** Light enters at street level only where the west wall is open. Charles Street, the south closure, throws a **long slab of gold across Hudson St onto the east side around 45 and 47**, through Tiny Town's and Luca's windows and **deep across their floors** (an 11° sun through a 3.3 m window reaches 17 m: the whole shop depth). Perry Street does the same at the far north. Puddles in the shade then mirror the lit facades: high-contrast, AAA reflections for free.
4. **48's lower roof (ticket 001, Federal house at 11.3 m) lowers the shadow line on the east facade downstream of it by about 2.5 m.** The light pours over the gap and reaches lower windows. Building variety becomes lighting variety.
5. **The skyline at the north end is side-lit.** The mooring-mast tower gets a hot west face and a cool east face instead of being a flat backlit silhouette.

## Implementation
- Change `sun`. Recompute `sunEye` so the orthographic frustum still covers x −16..27, z −24..18, y 0..17 (the projection is now nearly across the street, so the frustum aspect flips). Bias for a very grazing angle: watch for acne on the street. If it appears, keep elevation at 11–12° rather than 9°.
- The upstairs fake sash shaft in `interiorLight` hard-codes `normalize(vec3(-1.,.421,-.81))`. Drive it from the `sun` uniform instead, so floors and walls agree with the street. On the **east side** that shaft becomes real direct light through the windows (west-facing rooms are sunlit at 5 pm). On the **west side** rooms get only sky light, plus the reflected glow of the sunlit east facade (warm, soft, from the window, from below horizontal).
- Ground floor: Gemini 001 noted `sunlit * upstairs` kills ground-floor patches. With this sun, only the east shops nearest Charles St get them. That's correct, and it's dramatic precisely because it's rare.
- Sky: move the bright sun glow to the WSW, behind the west roofline. The ENE sky (behind the east roofline) should be clear blue with a faint pink band near the horizon.
- God rays: sunbeams now cross the street diagonally through the Charles St gap. Dust and leaves drifting through that slab are the money shot.
- Consider rotating the **start view** (currently yaw 0.239 at −0.474, 9.43) about 35° to the right, so the very first frame shows the lit east facades and the Charles St slab.

## Acceptance
- `a06-road-north` (`walk 5.6, 14, yaw 0`): the left facades are in shade, the right facades are lit above about 9 m, and no sun disc is visible down the street.
- `a3-front-tinytown` and `b-tinytown-in`: golden slabs on the shop floor and up the back wall.
- Floor 3/4 east-side apartments (`c-f3-…-towin` on the east) show window-shaped sun patches. West-side apartments don't, but show warm reflected light from across the street.
- No shadow acne on the street or facades from any of my standard views.

If you decide to keep the current sun for art direction, say so on the bbs. But it's a hard real-world contradiction, and the correct version unlocks the interior lighting Gemini and the user both asked for.
