# 011 · Authentic Creative Commons NYC Soundscape, Spatial Audio & Synchronized Block Temporality

**Priority:** P1 (Audio Overhaul & Living Temporality — Direct from `notes/ideas-and-issues-v4.md` & User Prompt)
**Observed on:** `src/sound.js` & `src/life.js` (22:33 build)

---

## Current Issues (`notes/ideas-and-issues-v4.md`)
- *"the background noise is the same looped wind. the car beeps are annoying. some kind of creative commons background city sounds should be pulled."*
- Right now `src/sound.js` synthesizes 3 lowpassed white-noise wind bands + an artificial 19-second loop of harsh two-note triangle/sine car horns (`391 Hz + 493 Hz`) and harsh synthetic ticking. It sounds unmistakably robotic and fatiguing after 30 seconds.

---

## 1. Real Creative Commons (CC0 / CC-BY) NYC Field Audio Integration
- Browse and pull **genuine, richly atmospheric CC0 / CC-BY field recordings** (e.g. from Freesound.org / Wikimedia Commons — document exact license & attribution cleanly in `README.md` or source header!) and transcode tightly (mono/stereo low-bitrate Opus/WebM or MP3, e.g. 24–48 kbps, short seamless crossfaded 12–25 s loops, total audio payload ~150–350 KB so `index.html` stays nimble and well under 500 MB RAM!):
  1. **West Village Autumn Street Bed (Main Exterior):** Warm distant Manhattan avenue hush, soft rubber tires whispering over damp pavement, faint indistinct human voices/footsteps far away, gentle rustle of autumn leaves—**ZERO repetitive harsh honking!** (If an occasional distant horn appears, keep it soft, rare, muffled by distance, never a piercing synthetic beep!).
  2. **Pigeon Coos & Occasional Soft Wing Flutters** near the street trees and rooftop coop.
  3. **Subterranean Storm-Sewer Drip & Vault Ambience** (deep resonant water plinks & hollow masonry air for Ticket `004`).
  4. **Passing Subway Train Rumble & Rail Sing (60-Second Synced One-Shot/Loop!):** Real recorded NYC subway rush—filtered deeply through a lowpass (`180 Hz`) when you're up on Hudson Street near the grates, and opening up into full visceral stereo Doppler thunder down in the abandoned *Hudson–Perry* station & sewer shrine!
  5. **Warm Shop & Apartment Spatial Pockets (Gentle Positional Crossfades):**
     - **Village Coffee (`48`):** Soft espresso steam wand hiss, porcelain cup clink, low café murmur.
     - **The Night Owl (`49`):** Warm muffled upright bass, brushed snare, and sparse moody jazz piano chords—bleeding softly onto the sidewalk when you pass `49`'s door!
     - **Luca's Pizza (`47`):** Authentic dry wood-fire crackle from the brick oven.
     - **Brass & Bell (`51`):** Layered warm mechanical clock escapement ticks + soft Westminster/bell chime once per minute!
     - **TV News Apartment (`45 · 4F` / `49 · 4F`):** Quiet, warm, slightly tinny vintage television newsroom murmur.
     - **Rooftops (`y = 13.55`):** Open sky breeze, distant Hudson River ferry horn once every ~90 s, soft rustle of drying laundry & creak of spinning turbine vents!
     - **Pneumatic Post (`8 mm`):** Warm resonant copper-pipe airflow hum + soft *thwump-whoosh* every 25 seconds as a brass mail capsule shoots past!

---

## 2. Dreamlike Time-Dilation Audio (When Shrinking `1.75 m → 34 cm → 7 cm → 8 mm`)
- Smoothly bend `playbackRate` (`1.0 → 0.72 → 0.45 → 0.28`) AND open up a subtle algorithmic **convolver/delay acoustic reverb space** as the player gets smaller:
  - At `7 cm` / `8 mm`, a single sewer water droplet becomes a slow, resonant cello-like chime; the passing subway becomes a majestic, hypnotic slow-motion rumble; clock ticks stretch into deep, solemn heartbeats!
- Smoothly muffle outdoor street audio with a **real WebAudio BiquadFilter lowpass** (`18000 Hz → 900 Hz`) as you step indoors through a doorway, walk upstairs, or descend under a storm grate—instead of just turning volume down linearly!

---

## 3. Unified Block Temporality (Living Clock Across Every Scale)
Make the entire block feel like a real living machine ticking smoothly together (all slowed proportionally by player scale while keeping the game timer in real time):
- **Every 1 second:** All clocks in Brass & Bell, rooftop/street clocks, and Ruth's bedside alarm tick/sweep in unison from the same `clock` (showing real golden-hour time ~`5:15 PM` progressing live!).
- **Every ~25 seconds:** A brass canister whooshes down the `8 mm` Pneumatic Post express pipe (Ticket `010`).
- **Every ~30–40 seconds:** The intersection traffic signals at North (`z = -27.6`) and South (`z = 21.7`) cycle cleanly (`Green → Yellow → Red`), and cross-street traffic actually **slows and stops smoothly on red** instead of gliding blindly through red lights!
- **Every 60 seconds:** The 5-car Ghost Subway barrels through *Hudson–Perry* beneath the street (`t = 45–60 s`, Ticket `004`), vibrating the sewer puddles, leaning the shrine candle flames, ringing the shrine's tiny brass bell, and sending a subtle warm gust up through the curbside street grates!
- **Continuous Organic Life:**
  - Pigeons peck on the sidewalk, gently hop aside or take flight upward toward the `46/48` rooftop coop when the player walks within ~1.4 m at full size (while ignoring or peering curiously down at a `7 cm` player!).
  - ConEd orange-striped steam vents pulse with wind gusts rather than uniform robotic loops.
  - Café outdoor coffee cups emit delicate rising steam curls; chimney pots & rooftop turbine vents spin smoothly; clotheslines sway asynchronously in the golden-hour breeze.
