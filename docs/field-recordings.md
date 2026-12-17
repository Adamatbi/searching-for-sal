# The sound of Hudson Street

The windows and doors act as acoustic boundaries. The player hears passing traffic and the subway through a low-pass filter inside the buildings. At small scales the sounds stretch with the simulation and a longer, stereo tail becomes audible. Sal’s search timer keeps real time.

## Recordings

Each original sound below is released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The links lead to the recordings and their individual licence notices. These are edited excerpts from the Freesound high-quality previews.

| Location in the game | Recording and contributor | Cuts |
| --- | --- | --- |
| Manhattan street, corridor voices and subway | [Walk out my front door down to subway station](https://freesound.org/people/overmedium/sounds/714343/) by overmedium | avenue, motors, turn, footsteps, local |
| Passing vehicles | [120308_Manhattan59th01.wav](https://freesound.org/people/blaukreuz/sounds/212197/) by blaukreuz | traffic |
| Birds | [Pigeon cooing](https://freesound.org/people/Fsu2001/sounds/795558/) by Fsu2001 and [Pigeon, Flies Away, Flapping Wings](https://freesound.org/people/Kinoton/sounds/689998/) by Kinoton | dove, wings |
| Village Coffee | [Steaming Milk (Low)](https://freesound.org/people/sokworks/sounds/868483/) by sokworks and [Tea cup set down 2](https://freesound.org/people/TheHiraHira/sounds/460241/) by TheHiraHira | wand, cup |
| Luca’s oven | [Fireplace](https://freesound.org/people/myLoop/sounds/852107/) by myLoop | oven |
| Water underground | [Water Droplets](https://freesound.org/people/GammaGool/sounds/860797/) by GammaGool | drip |

The Night Owl plays an original sixteen-bar piece, *Two Seats at the Back*. [The score](../src/trio.js) renders the piano, plucked bass and brushes locally. The clock chimes, mechanical clicks and game cues use short envelopes and oscillators. No online audio service is needed.

The oven cut has one more step. As recorded, its pops stood 24 dB over the roar of the fire, about four a second, and it read as harsh. A 3.6 kHz ceiling and a look-ahead limiter at −19 dBFS leave the pops 12 dB over the roar. The filter is `finish.oven` in `scripts/sound.mjs`. The checked-in cut was made by running that filter over the previous cut.

That was still a crackle. A second pass took the ceiling down to 1.4 kHz and limited harder: `volume=3,lowpass=f=1400:p=2,alimiter=limit=0.1:attack=1:release=60:level=0`, run over three copies of the cut end to end, keeping the middle copy so the loop point carries no filter transient, and set back to the level it had. Measured in 5 ms windows, the loudest pops stood 8.9 dB over the median before the pass and 4.8 dB after it. The fire now reads as a low roar with soft ticks.

## How to reproduce the edits

The cuts are in [art/sound](../art/sound) and ship inside the HTML. The normal build reads these MP3s directly. To remaster from source, put the eight HQ MP3 previews in one directory, naming each with the Freesound ID, for example `714343.mp3`. With FFmpeg and Node installed, run `node scripts/sound.mjs /path/to/that/directory`. The [edit list](../scripts/sound.mjs) gives the in points, lengths, filters, crossfades, gain and compression. Run `npm run build` to include the new cuts.
