// The trace of the work: a trolley of returns waiting to go back on the
// shelves, each with its slip; Gita's tea gone cold by the typewriter, and
// the books she was pricing; the kick stool left at the poetry case.
import { add, box, group, line, pi, pole, ring, solid, wall } from '../render.js';
import { brass, iron } from '../block.js';

const cloth = [0x5c2a22, 0x2f4a3f, 0x223a52, 0x6e5a3a, 0x3a2f3d, 0x7a4a28, 0x41503a, 0x8a6a46, 0xc9b48a, 0x9a3a2a];
const r = (k) => ((Math.sin(k * 78.233 + 1.7) * 43758.5453) % 1 + 1) % 1;

function trolley() {
  group(4.02, 0, -0.98, pi / 2 + 0.05, () => {
    solid(0, 0.45, 0, 0.84, 0.9, 0.44);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        pole(a * 0.39, 0.47, b * 0.19, 0.012, 0.86, 0x2c2a28, 'white', 'metal');
        add('round', a * 0.39, 0.03, b * 0.19, 0.05, 0.025, 0.05, 0x1c1c1c, 'white', pi / 2);
      }
    for (const y of [0.18, 0.62]) box(0, y, 0, 0.82, 0.02, 0.42, 0x7a5a3a, 'wood');
    line(-0.42, 0.9, 0.19, 0.42, 0.9, 0.19, 0.012, 0x2c2a28);
    // Upper shelf: returns standing, spines out both ways, a slip in each.
    let x = -0.38,
      k = 0;
    while (x < 0.36) {
      const t = 0.025 + 0.035 * r(k),
        h = 0.2 + 0.09 * r(k + 50),
        lean = x > 0.25 ? -0.3 : 0;
      for (const side of [-1, 1]) {
        box(x + t / 2, 0.63 + h / 2, side * 0.1, t - 0.003, h, 0.18, cloth[(k * 3 + (side > 0 ? 1 : 0)) % 10], 'white', 0, 0, lean);
        if ((k + (side > 0 ? 1 : 0)) % 2 === 0)
          box(x + t / 2, 0.63 + h + 0.025, side * 0.1 + 0.03, 0.002, 0.05, 0.04, k % 5 === 1 ? 0xf2c9b0 : 0xf4ecd6, 'white', 0, 0, lean);
      }
      x += t;
      k++;
    }
    // Lower shelf: two piles not yet sorted.
    for (const [px, n] of [
      [-0.2, 6],
      [0.18, 4],
    ])
      for (let j = 0; j < n; j++) {
        box(px, 0.19 + 0.017 + j * 0.034, 0, 0.2 + 0.03 * r(j + n), 0.032, 0.27, cloth[(j * 7 + n) % 10], 'white', 0.15 * (r(j * 3 + px) - 0.5));
        box(px, 0.19 + 0.017 + j * 0.034, 0.002, 0.19 + 0.03 * r(j + n) - 0.01, 0.024, 0.272, 0xefe3c6, 'white', 0.15 * (r(j * 3 + px) - 0.5));
      }
  });
}
// On the desk, in the desk's frame.
export function deskWork() {
  // Tea in a mug, gone cold, the tag over the side.
  group(0.42, 0.851, -0.48, 0, () => {
    add('round', 0, 0.045, 0, 0.08, 0.09, 0.08, 0x2f5a6a);
    add('round', 0, 0.086, 0, 0.07, 0.002, 0.07, 0x6a3a1a);
    add('handle', 0.048, 0.05, 0, 0.03, 0.05, 0.02, 0x2f5a6a);
    line(-0.036, 0.09, 0, -0.041, 0.04, 0.002, 0.0006, 0xe8e0d0);
    box(-0.042, 0.032, 0.003, 0.002, 0.022, 0.018, 0xe9c33a);
  });
  // The books being priced, and the pencil.
  group(0.02, 0.851, -0.05, 0.3, () => {
    for (let j = 0; j < 5; j++) {
      box(0, 0.017 + j * 0.034, 0, 0.15 + 0.02 * r(j), 0.032, 0.22, cloth[(j * 3 + 2) % 10], 'white', 0.1 * (r(j + 9) - 0.5));
      box(0, 0.017 + j * 0.034, 0.002, 0.14 + 0.02 * r(j), 0.024, 0.222, 0xefe3c6, 'white', 0.1 * (r(j + 9) - 0.5));
    }
  });
  line(-0.06, 0.856, 0.08, 0.1, 0.856, 0.12, 0.0035, 0x2f6a3a);
  pole(0.1, 0.856, 0.12, 0.002, 0.004, 0x2a2a2a);
}
function stool() {
  group(1.62, 0, -6.95, 0, () => {
    solid(0, 0.2, 0, 0.36, 0.4, 0.36);
    add('cap', 0, 0.2, 0, 0.36, 0.38, 0.36, 0x6a2a24, 'white', pi);
    add('round', 0, 0.395, 0, 0.27, 0.012, 0.27, 0x2a2420);
    for (const y of [0.12, 0.26]) ring(0, y, 0, 0.165 - y * 0.12, 0.006, 0x2a2420, pi / 2);
  });
}
export function stock() {
  trolley();
  stool();
}
