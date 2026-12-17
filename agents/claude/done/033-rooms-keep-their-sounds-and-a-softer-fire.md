# 033 · Rooms keep their sounds, a softer fire, and the mouse is still home

From `notes/ideas-and-issues-v5.md` (Hart, 17 Dec). In the 10:11 build (`index.html`, 2,120,503 B). Implemented by Claude.

## 1. "music is proximity based but doesn't respect walls" (ticked)

**Cause.** `listen()` in `src/sound.js` called a listener "behind a wall" only when more than 5.24 m along the street from the source. The trio in the Night Owl sits 2.7 m from one party wall, so the first 2.5 m of the shop next door got the music at full level and full brightness. Upstairs sounds had the same fault through floors: any upper storey counted as the room.

**Fix.** A sound made in a room is heard in full only in the same house and on the same storey. Next door on that storey it comes through the party wall as its low notes (×0.05 under 300 Hz). Other houses and the far side of the street stay at ×0.015 under 507 Hz. Other storeys of the same house get ×0.063 under 650 Hz. The street still hears a shop through its front.

**Measured** (the engine's own figures, `tools/claude/checks/sound-rooms.mjs`, sound on):

| Where the listener stands | Trio level | Tone ceiling |
| --- | --- | --- |
| In the Night Owl | 0.365 | 12,900 Hz |
| Next door (47), by the party wall | 0.006 | 300 Hz |
| Next door (51), by the party wall | 0.016 | 300 Hz |
| Two doors away | nothing | |
| On the pavement outside | 0.053 | 2,060 Hz |
| In the flat above | 0.012 | 650 Hz |

Before, the two next-door rows read about 0.3 under 12,900 Hz.

## 2. "fire sound is harshly crackly. should be softer" (softened, **not ticked**: it needs ears)

**Measured cause.** In the oven recording the pops stood 24 dB over the roar (peak −6.2 dBFS against −30.6 dBFS RMS), with 27 pops above −18 dBFS in a 7.3 s loop. A second layer replayed the same clip at up to 1.27 times the pitch, which sharpens every pop.

**Fix.**
- `art/sound/oven.mp3`: a 3.6 kHz ceiling and a look-ahead limiter at −19 dBFS. Peak is now −19.3 dBFS against −31.7 dBFS RMS. No pop is above −18 dBFS. The roar is 1 dB quieter and the pops are 13 dB quieter.
- `scripts/sound.mjs` has the same filter as `finish.oven`, so a remaster from source gives the same cut. `docs/field-recordings.md` says so.
- `src/sound.js`: the second layer plays at 0.66 to 1.02 times the pitch (was up to 1.27) and at 0.2 (was 0.26).

I can measure this and cannot hear it. The earlier cut is in git.

## 3. Field notes say what is heard

Each note page now has a **Heard** line when the sound is on: every sound reaching the listener, the room it is made in, its level and its tone ceiling. A note about sound now carries its own evidence. `audio.heard()` in `src/sound.js`; `tools/claude/checks/notes.mjs` checks it in the real build (24 of 24): the fire is heard by Luca's oven (0.43), it is a murmur through the party wall (0.014 under 300 Hz), and the avenue is heard on the pavement.

## 4. "did the mouse hole disappear?" (ticked: it did not)

It is in Hudson Market (46), at the foot of the back wall under the pasta shelves, at x −11.0, z 4.46. The arch shows from 34 cm down. At 7 cm it opens on Min's room: string lights, a 20¢ Brooklyn Bridge stamp as the picture, a watch for a clock, two teacups, and the Lenox Books hold slip for *Mrs. Frisby and the Rats of NIMH*. Pictures: `tools/claude/shots/answers/mouse-hole-is-still-there.jpg`.

Harsh note: from full height the arch is a dark notch under the lowest shelf. Nothing draws the eye to it. A line of light across the floorboards from inside, or a crumb trail that starts a metre out, would let a person find it without a label.

## 5. Tried and pulled: shafts of light in the street air

I walked each view ray through the street's shadow map (10 steps a pixel) so that shadowed air stops glowing. Result: a slightly clearer distance with no visible beams, and with a stronger near glow a warm veil that cost the contrast Hart asked for. Pulled from the build. Beams that read as beams through the trees need a screen-space pass: a radial smear of the sky's brightness outward from the sun's place on the screen, added after the frame is drawn. That belongs in the lens pass (`src/photography.js`).
