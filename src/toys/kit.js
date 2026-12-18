// What the toys of Tiny Town share: a private generator, the shop's paint,
// and a part that runs for a while by the wall clock after a hand starts it.
import { animateParts } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { variation } from '../street-trees.js';

export const paint = {
  red: 0xb63826,
  blue: 0x287887,
  gold: 0xe49722,
  navy: 0x355182,
  orange: 0xd96135,
  olive: 0x6c7636,
  rose: 0xab5060,
  cream: 0xefe1b6,
  pine: 0x99633d,
  beech: 0xd6a572,
  walnut: 0x5a3824,
  ink: 0x1d1a1c,
  tin: 0xb9b6ac,
  brass: 0xc79a46,
  steel: 0x8e959b,
  green: 0x3d6f4c,
};
export const colours = [paint.red, paint.blue, paint.gold, paint.navy, paint.orange, paint.olive, paint.rose, paint.cream];
export const generator = (seed) => variation(seed);
export const now = () => performance.now() / 1000;

// A part posed by the time since it was last started. 'pose(m, e, state)'
// gets e in seconds (Infinity before the first use) and returns true when it
// has come to rest, so it sleeps until the next start.
export function running(x, y, z, pose, build, radius = 9) {
  const state = { t0: -Infinity, n: 0 };
  const motion = animateParts(
    x,
    y,
    z,
    (m) => pose(m, now() - state.t0, state),
    build,
    radius,
  );
  state.start = () => {
    state.t0 = now();
    state.n++;
    motion.asleep = false;
  };
  state.motion = motion;
  return state;
}
// A place to put the hand, in the current frame.
export function handle(x, y, z, radius, title, use, reach = 1.7) {
  return touch(x, y, z, radius, reach, title, use);
}
// The achievements hear of an easter egg once it has been found.
export function egg(id, name, line) {
  worked.listen?.('egg', { id, name, line });
}
export const smooth = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));
