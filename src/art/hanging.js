// The hanging plan: which piece hangs on which wall, in what frame. One row
// a wall. A wall with no row keeps whatever its room hung there before.
//
// The key names the household and the wall (see art-plan.md for the list):
//   'n:slot'  n = household 0…15 above the second floor (suites.js `homes`),
//             slot = room-1 / room1 (the two bedrooms of a shared flat or the
//             Parks'), studio-1 / studio1, bed-1 / bed1 (over the bed),
//             bedroom, hall0…2, east0…2 (the one-bedroom flats), dining0…3.
// A row:
//   piece   a name from the registry (math.js, pixel.js, …), or none for a ghost
//   frame   black · oak · walnut · gilt · metal · box · painted · clips · pinned
//   mat     width of the mount in metres (0 for none; default 0.06)
//   tilt    radians off true (the one that is never straightened)
//   light   true: a brass picture light over it (a lamp that switches)
//   ghost   true: nothing hangs; a cleaner patch and the nail are left
//   scale   of the slot (1); drop: metres lower (+ up)
//   why     who owns it and why, in a few words (read by people, not code)
import './math.js';
import './sky.js';
import './pixel.js';
import { frame, ghost } from './frames.js';
import { group } from '../render.js';

export const plan = {
  // 44, third floor: Clara surveys, Theo records the river.
  '0:room-1': { piece: 'hilbert', frame: 'walnut', mat: 0.07, light: true, why: 'Clara is an architect; an atlas plate of a city that is one line' },
  '0:room1': { piece: 'flowfield', frame: 'oak', mat: 0.05, tilt: 0.035, why: 'Theo records the tide; slack water, bought at a print fair, never straightened' },
  '0:bed-1': { piece: 'island', frame: 'black', mat: 0.05, why: 'Clara again: contour lines are her trade' },
  // 44, fourth floor: Zoe plays the cello.
  '1:studio-1': { piece: 'harmonograph', frame: 'black', mat: 0.08, why: 'Zoe: a pendulum drawing of a fifth, three to two' },
  '1:bed-1': { piece: 'gameboy', frame: 'black', mat: 0.06, why: 'Zoe: four greens, from the handheld she grew up with' },
  // 45, third floor: the Park children's room.
  '2:bed1': { piece: 'sprites', frame: 'pinned', why: 'Lou and Robin: a sprite sheet stuck up with tape' },
  // 46, third floor: Jules on nights, Imani.
  '4:studio-1': { piece: 'onebit', frame: 'black', mat: 0.07, why: 'Jules: a one-bit portrait from a friend, Mac-paint dither' },
  '4:bed1': { piece: 'tenprint', frame: 'metal', mat: 0.05, why: 'Imani: the one-line maze, framed as a joke about her job' },
  // 46, fourth floor: Fern grows things.
  '5:bed1': { piece: 'sunflower', frame: 'oak', mat: 0.07, why: 'Fern: seeds on the golden angle; she counts spirals' },
  // 47, third floor: Otis builds the schooner, Bea makes flags.
  '6:room-1': { piece: 'lorenz', frame: 'gilt', mat: 0.08, why: 'Otis: a sailor’s weather, the butterfly in a junk-shop gilt frame' },
  '6:room1': { piece: 'moire', frame: 'black', mat: 0.06, why: 'Bea: two patterns laid over each other, like flags in a wind' },
  // 47, fourth floor: Vera worked the ferry for thirty-two years.
  '7:bed1': { piece: 'tide', frame: 'clips', why: 'Vera keeps her own tide graph for the week, on graph paper' },
  // 48, third floor: Ari and Luis.
  '8:bedroom': { piece: 'mandelbrot', frame: 'gilt', mat: 0.09, light: true, why: 'Luis bought it at the benefit auction and paid too much' },
  '8:hall0': { piece: 'reaction', frame: 'oak', mat: 0.06, why: 'Ari: a coral of numbers, over the hall table' },
  '8:hall2': { ghost: true, wall: 0xeedac0, why: 'the third print went to Luis’s mother; the patch is still there' },
  // 48, fourth floor: Celeste dresses the benefit.
  '9:bed-1': { piece: 'voronoi', frame: 'painted', mat: 0.05, why: 'Celeste: glass colours she uses for costume' },
  // 49, third floor: Kay sets type.
  '10:room-1': { piece: 'truchet', frame: 'oak', mat: 0.07, why: 'Kay: a coin-toss lino block, printed on her own press' },
  // 50, third floor: Gia and Gita play chess.
  '12:bedroom': { piece: 'sphere', frame: 'black', mat: 0.09, why: 'Gita: a plotter study, all line and no tone' },
  // 51, third floor: Dario lights the stage.
  '14:room1': { piece: 'moire', frame: 'metal', mat: 0.05, why: 'Dario: interference, the same edition as Bea’s; they met at the fair' },
  '12:east0': { piece: 'isoblock', frame: 'metal', mat: 0.06, why: 'Gita: this corner of the block in sixty-four pixels, a present from a nephew who makes games' },
  '12:sideboard-3': { piece: 'harmonograph', frame: 'oak', mat: 0.04, nail: false, why: 'Gia: the same edition as Zoe’s, never hung, leaning on the sideboard' },
  // 51, fourth floor: Asha watches the sky.
  '15:bed1': { piece: 'stars', frame: 'black', mat: 0.05, light: true, why: 'Asha: tonight’s sky, drawn for the roof of 51' },
};

// Called from inside a room's picture group. True when the plan hung it.
export function hang(key, w, h) {
  const row = plan[key];
  if (!row) return false;
  if (row.ghost) return ghost(row, w, h);
  return frame(row, w, h);
}
// A framed piece standing on a shelf or a sideboard and leaning on the
// wall behind it: (x, y, z) is the middle of its bottom edge.
export function lean(key, x, y, z, w = 0.34, h = 0.44) {
  const row = plan[key];
  if (!row || row.ghost) return false;
  group(x, y, z, 0, () => group(0, h / 2 - 0.01, 0.017, 0, () => frame({ nail: false, ...row }, w, h)), 1, -(row.lean ?? 0.14));
  return true;
}
