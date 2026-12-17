# Searching for Sal · December 17 playtest

The release is a single offline file, [index.html](../index.html). For the authoring version, use [the build instructions](../README.md#building-and-checking-the-game). The visual tour and printable stories are local review files. Neither is required to play.

## What I checked

- Ran the release with network access disabled in headless Chrome. Checked pointer lock, WASD, shrinking to 7 cm and 8 mm, returning home, difficulty, the three stages of hints, sound, pausing, motion settings and hiding the interface. Repeated touch movement, turning and resizing in a landscape phone viewport. No external requests or uncaught errors in the final run.
- Ran the test build against its actual collision and elevation data. All 92 hiding places passed position, route, reachability and tag checks. The tests include 29 apartment doorways, 32 staircase levels, all eight roofs, all eight rear doors, the model stairs in both directions, the nested shop entrance, eight post stops, the connection across Hudson, the flour bin, three grate entrances, the altar and the signal ledge. The eight principal character rigs passed pose checks.
- Forced loss and restoration of the WebGL context. Compared the same storefront before and after restoration. Repeated the passing train with sound enabled after fixing the first strike of the bell.
- Sampled the clearance around each hard hiding spot separately. No hits at the centers at 7 cm or 8 mm, or at the six offset points tested around each at 8 mm. At 7 cm the wider ring still picks up some foliage, ground relief, straps and trim. A grid of points is a sample. It does not prove that every surface has collision at every angle.

## Local measurements

Chrome on the M2 Max, 1280 × 760, with street animation enabled. Each moving sample covers 66 consecutive frame intervals. Static views used a trimmed mean.

| View | Frames per second |
| --- | ---: |
| Walking forward from the opening view | 44 |
| Turning in the street | 59 |
| Turning in an apartment | 60 |
| Turning inside Tiny Town’s model | 60 |
| Walking toward the station ladder as the train passes | 60 |
| Stationary at each of six test positions | 60 |

At 1920 × 1080 the test meter recorded 463 MB with audio after the browser collected garbage. The browser was explicitly asked to collect garbage for the retained-memory measurement. A separate startup and rapid room-change test reached 548 MB before collection, with audio off. The 500 MB target is still exceeded transiently. The meter omits native browser, compositor, driver and shader allocations. These numbers are specific to this machine. A simulated touch viewport does not measure performance on a physical phone.

## Suggestions for the next playtest

1. Without using a hint, follow the sound of the band. Check whether the first cue to change size is clear enough.
2. From a grate, walk down the rain gallery. Listen for the bell and watch the candle flames as the train arrives. Try the cable beside SIG 12 in both directions.
3. Approach a printed letter, leave the apartment, then come back. Look for any hesitation or change in the print when the renderer restores its close-up version.
4. Check the live reflections by walking sideways past a window with a parked cab in it. Look again from inside.
