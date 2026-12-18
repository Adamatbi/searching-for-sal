// On top of shelf unit B, out of reach and in view from the door: a globe
// on its meridian, a brass telescope on a tripod pointed out of the window,
// and the games that came in this week, still in their stacks.
import { add, box, ball, pole, line, ring, group, pi } from '../render.js';
import { plate } from '../printshop.js';
import { paint, generator } from './kit.js';

const { sin, cos } = Math;

function globe() {
  pole(0, 0.01, 0, 0.08, 0.02, paint.walnut, 'wood');
  pole(0, 0.09, 0, 0.012, 0.15, paint.walnut, 'wood');
  group(0, 0.32, 0, 0, () => {
    ball(0, 0, 0, 0.26, 0.26, 0.26, 0x3f6f8a);
    // Land in the old tan of a schoolroom globe.
    const r = generator(808);
    for (let k = 0; k < 22; k++) {
      const a = r(0, 2 * pi),
        b = r(-1.1, 1.2);
      add('ball', 0.128 * cos(b) * sin(a), 0.128 * sin(b), 0.128 * cos(b) * cos(a), r(0.03, 0.09), r(0.03, 0.07), 0.012, 0xd9c089, 'white', -b, a);
    }
    group(0, 0, 0, 0, () => ring(0, 0, 0, 0.142, 0.006, paint.brass, 0, 0, 'metal'), 1, 0, 0.41);
  });
}

function telescope() {
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * pi) / 3;
    line(0, 0.34, 0, 0.16 * sin(a), 0, 0.16 * cos(a), 0.007, paint.walnut);
  }
  group(0, 0.36, 0, 0, () => {
    // Pointed up and out through the prism glass.
    group(0, 0, 0, 0, () => {
      add('pole', 0, 0, 0, 0.05, 0.5, 0.05, paint.brass, 'white', 0, 0, pi / 2, 'metal');
      add('pole', 0.29, 0, 0, 0.034, 0.12, 0.034, 0xb08a3c, 'white', 0, 0, pi / 2, 'metal');
      add('pole', -0.25, 0, 0, 0.064, 0.05, 0.064, paint.brass, 'white', 0, 0, pi / 2, 'metal');
      ball(-0.276, 0, 0, 0.002, 0.05, 0.05, 0x6a8a9a);
      ring(-0.05, 0, 0, 0.028, 0.004, 0x8a6a30, 0, pi / 2, 'metal');
    }, 1, 0, -0.35);
  });
}

export function topShelf() {
  // Shop frame: unit B stands against the lobby partition, its top at 2.69.
  group(3.12, 2.69, -0.9, 0, globe);
  group(3.1, 2.69, -1.6, -pi / 2, telescope);
  const r = generator(5310);
  for (const [z, n] of [[-2.35, 5], [-2.85, 4], [-3.3, 6]]) {
    let y = 2.69;
    for (let k = 0; k < n; k++) {
      const h = r(0.05, 0.09),
        w = r(0.28, 0.4);
      group(3.1 + r(-0.02, 0.02), y + h / 2, z, -pi / 2 + r(-0.12, 0.12), () => {
        box(0, 0, 0, w, h, 0.3, [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0xefe1b6][k % 5]);
        plate('games', (7 * k + 13 * n) % 100, 0, 0, 0.151, w - 0.004, h - 0.004);
      });
      y += h;
    }
  }
}
