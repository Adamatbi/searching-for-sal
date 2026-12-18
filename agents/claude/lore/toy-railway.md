# The railway at Tiny Town (45 Hudson): route and clearances

Built by `src/railway.js`, called from `tinyTown()` in `src/toyroom.js`.
All figures are in the shop's own frame (x along the street, 0 at the door's
centre line, west wall −4.94, lobby partition 3.48; z 0 at the front glass,
negative into the shop, back wall −7.84), in metres. World x = 15.35 − z,
world z = 12 + x. Heights are rail tops.

## The line, in the direction the train runs

| # | piece | from → to | rail top |
|---|---|---|---|
| 1 | floor run along the front glass, both bays and across the door (level crossing at x −1.175…0.575) | (−4.00, −0.50) → (1.60, −0.50) | 0.018 |
| 2 | **the up spiral** in the right bay, centre (1.60, −1.00), radius 0.50, 5¾ turns | front point (1.60, −0.50) → left point (1.10, −1.00) | 0.018 → 2.86 |
| 3 | sweep over the door to the window head, radius 0.78 | (1.10, −1.00) → (0.32, −0.22) | 2.86 |
| 4 | **window head**, seen from the street through the prism glass | (0.32, −0.22) → (−4.38, −0.22) | 2.86 |
| 5 | corner, radius 0.40, then **left wall** on brackets, then on top of shelf unit A | (−4.78, −0.62) → (−4.78, −7.30) | 2.86 |
| 6 | corner, radius 0.40, then **back wall** on top of shelf unit C | (−4.38, −7.72) → (−0.02, −7.72) | 2.86 |
| 7 | **the down spiral** behind the Ferris wheel, centre (−0.02, −7.38), radius 0.34, 7¼ turns | back point → right point (0.32, −7.38) | 2.86 → 0.018 |
| 8 | floor run forward up the aisle side | (0.32, −7.38) → (0.20, −4.60) | 0.018 |
| 9 | curve, radius 0.45, and the low girder bridge (stepped over at full size) | → (−0.25, −4.15) | 0.018 |
| 10 | floor run west behind the train table | (−0.25, −4.15) → (−3.95, −4.15) | 0.018 |
| 11 | curve, radius 0.45, and the **tunnel** along the west wall beside the table | (−4.40, −3.70) → (−4.40, −0.95) | 0.018 |
| 12 | curve, radius 0.45, back to piece 1 | → (−4.00, −0.50) | 0.018 |

Stations: the **floor halt** in the left bay, x −3.6…−1.8, platform on the room
side z −0.60…−0.80; the **shelf station** on top of shelf unit A, z −5.0…−6.3,
platform x −4.70…−4.40 at 2.86 with a waiting room.

## Loading gauge to keep clear

- 0.20 m wide centred on the line, from the rail top to 0.30 m above it.
- Above shelf units A (west wall) and C (back wall): nothing taller than
  2.70 within 0.55 m of the wall, and nothing at all on top of unit A
  between z −4.9 and −6.4 (the shelf station). Things standing on the top
  boards more than 0.55 m from the wall are clear.
- Above unit B (lobby partition): the line does not pass there.
- The two spirals are solid towers of track: nothing within 0.62 m of
  (1.60, −1.00) or within 0.46 m of (−0.02, −7.38).
- Floor runs are 18 mm high; the sleepers are a step at every size and the
  rails do not collide. Keep floor things 0.12 m off the line.

## Removed and kept

- Removed: the oval on the train table and its five-car train.
- Kept: the table, its trees and houses (they become the town), the control
  panel under the table, which now works the line (points, town lights,
  regulator).
