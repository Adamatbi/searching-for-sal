// The Park twins' shuttlecock, on top of the street lamp in front of 45.
// Robin and Lou play badminton on the sidewalk after school with the net
// strung between the tree guard and the lamp, and on Tuesday Lou served
// one straight up. It came down on the lantern and stuck, its cork jammed
// between the top of the glass and the brim of the cap, its skirt
// hanging out over the sidewalk. You only see it if you look up: a yellow
// tuft against the glass, which stirs when the wind comes down the
// street, and at night shows dark against the lit lantern. Robin has
// written R+L on the cork.
import { add, ball, line, ring, group, animateParts, pi } from './render.js';

const { sin, cos } = Math;
// The yellow nylon kind from the hardware store, not feathers.
const nylon = 0xf2c81f,
  rib = 0xe8b818;

// Built standing on the cork at the origin, skirt opening upward.
function shuttle() {
  ball(0, 0.012, 0, 0.026, 0.026, 0.026, 0xe3d6b8, 'white', 'lit');
  add('pole', 0, 0.022, 0, 0.026, 0.006, 0.026, 0xffffff, 'white', 0, 0, 0, 'lit');
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 2 * pi;
    group(0, 0, 0, a, () => {
      line(0, 0.024, 0.011, 0, 0.078, 0.032, 0.0011, rib, 'pole', 'white', 'lit');
      // The skirt panel, leaning out at the same angle as its rib.
      add('box', 0, 0.06, 0.0262, 0.012, 0.037, 0.0008, nylon, 'white', 0.36, 0, 0, 'lit');
    });
  }
  // The two threads that bind the quills.
  ring(0, 0.035, 0, 0.0165, 0.0012, 0x5f6a8a, pi / 2, 0, 'lit');
  ring(0, 0.048, 0, 0.0215, 0.0012, 0x5f6a8a, pi / 2, 0, 'lit');
}

export function shuttlecock() {
  // The east-curb lamp at (10.26, 6). Its cap spans y 4.49 to 4.75, 0.353
  // m in radius at the brim; the lantern's ribs come up to radius 0.278
  // at 4.5. The cork is wedged under the brim on the sidewalk side, at
  // radius 0.31, and the skirt hangs down and sideways from it.
  group(10.26, 4.465, 6, pi / 2 - 0.25, () =>
    group(0, 0, 0.305, 0, () =>
      animateParts(
        0,
        0,
        0,
        (m, t) => {
          // A gust now and then; still air in between.
          const gust = Math.max(0, sin(t * 0.37) * sin(t * 0.91 + 1)) ** 2;
          // Skirt pointing along the brim and down, a little outward, so
          // that from the sidewalk it is seen side on.
          m.makeRotationZ(2.27 + 0.07 * gust * sin(t * 6.3)).multiply(
            m.clone().makeRotationX(0.3 + 0.05 * gust * cos(t * 4.7)),
          );
          return false;
        },
        shuttle,
        30,
      ),
    ),
  );
}
