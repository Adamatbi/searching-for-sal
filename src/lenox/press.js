// The left bay of the small-press case is a door. It hangs on two piano
// hinges at its right-hand upright and swings out when the red book near
// the hinge is pulled. Behind it is the press: the shop's rare stock,
// its day books since 1971, the safe, and a typescript in a box.
// Built in the frame of the case (x along it, +z into the shop), from
// books() in interiors.js.
import { add, box, group, line, pi, pole, ring, solid } from '../render.js';
import { swing, worked } from '../works.js';
import { brass, iron } from '../block.js';
import { cell, slip, tag } from './sheet.js';

const oak = 0xf6c080,
  ebony = 0x211918,
  gilt = 0xd6a051;
const cloth = [0x5c2a22, 0x2f4a3f, 0x223a52, 0x6e5a3a, 0x3a2f3d, 0x7a4a28, 0x41503a, 0x8a6a46, 0x8a2a1a, 0x1e2a3a];
const r = (k) => ((Math.sin(k * 91.17 + 3.1) * 43758.5453) % 1 + 1) % 1;

cell('lxBooks', 9, (c, w, h) => {
  c.font = 'bold ' + h * 0.42 + 'px Georgia';
  for (let k = 0; k < 11; k++) c.fillText(String(1971 + k * 5), 6 + k * (w / 11), h * 0.66);
});
cell('lxScript', 0.77, (c, w, h) => {
  c.font = 'bold 19px Courier';
  c.fillText('ADVICE IN WRITING', 22, 70);
  c.font = '15px Courier';
  ['', 'Gita', '50 Hudson Street, 3rd floor', '', 'draft 4', 'pp. 1-31 (I, II)', 'III not typed'].forEach((t, k) => c.fillText(t, 22, 100 + k * 22));
});
cell('lxRare', 2.2, (c, w, h) => {
  c.font = 'bold 17px Courier';
  c.fillText('ABBOTT, Berenice.', 12, 30);
  c.font = '15px Courier';
  c.fillText('Changing New York. Dutton,', 12, 52);
  c.fillText('1939. 1st, d.j.  $1,800', 12, 72);
});

function rail(x, y, z, w, d) {
  box(x, y, z, w, 0.064, d, oak, 'wood');
  box(x, y - 0.004, z + d / 2, w, 0.022, 0.014, gilt, 'white', 0, 0, 0, 'metal');
}
function row(end, h, k, gap) {
  let a = end - 1.005,
    n = k * 37;
  while (a < end - 0.066) {
    const b = 0.041 + 0.089 * r(n++),
      d = 0.195 + 0.089 * r(n++),
      l = 0.24 + 0.11 * r(n++);
    if (a + b > end) break;
    if (gap && a + b > gap[0] && a < gap[1]) {
      a = gap[1];
      continue;
    }
    box(a + b / 2, h + 0.032 + l / 2, -0.039 + d / 2, b - 0.005, l, d, cloth[Math.floor(r(n++) * 10)]);
    if (r(n++) > 0.5) box(a + b / 2, h + 0.032 + l * 0.78, d - 0.039, b - 0.009, 0.012, 0.006, gilt);
    a += b;
  }
}
// 'w' is the case's width. The bay runs from -w/2 to -w/2 + 1.091.
export function hiddenCase(w) {
  const left = -w / 2,
    hinge = left + 1.091,
    front = 0.26;
  let found = false;
  swing(
    hinge,
    0,
    front,
    pi / 2,
    {
      title: ['Take the book down', 'Push the case to'],
      sound: 'none',
      kind: 'door',
      time: 1.5,
      reach: 1.7,
      hit: [hinge - 0.13, 1.56, 0.2, 0.07, 0.3, 0.14],
      shut: [hinge - 0.5455, 1.4, 0, 1.091, 2.8, 0.455],
      ajar: [hinge - 0.26, 1.4, front + 0.5455, 0.5, 2.8, 1.091],
      then: (open, audio) => {
        audio.books?.('case', open);
        if (open && !found) {
          found = true;
          worked.listen?.('egg', {
            id: 'lenox-press',
            name: 'Behind the small press',
            line: 'Pulled a red book in the small-press case and the bay swung open on the press behind it.',
          });
        }
      },
    },
    () =>
      group(-hinge, 0, -front, 0, () => {
        const mid = left + 0.5455;
        box(mid, 1.505, -0.155, 1.091, 3.01, 0.173, ebony);
        box(left, 1.545, 0, 0.066, 3.09, 0.52, oak, 'wood');
        box(hinge - 0.02, 1.545, 0, 0.026, 3.09, 0.52, oak, 'wood');
        for (let k = 0; k <= 7; k++) {
          const h = 0.212 + k * 0.392;
          rail(mid, h, 0, 1.091, 0.508);
          if (k === 7) break;
          row(hinge - 0.043, h, k, k === 3 ? [hinge - 0.17, hinge - 0.09] : null);
        }
        rail(mid - 0.035, 3.11, 0, 1.16, 0.604);
        // The red book, standing a finger's width proud of its neighbours.
        const h = 0.212 + 3 * 0.392;
        box(hinge - 0.13, h + 0.032 + 0.15, 0.1, 0.05, 0.3, 0.25, 0x9a2418);
        for (const y of [0.05, 0.25]) box(hinge - 0.13, h + 0.032 + y, 0.2255, 0.051, 0.008, 0.002, gilt);
      }),
  );
  // Hinge knuckles on the fixed upright.
  for (const y of [0.4, 1.5, 2.6]) pole(hinge + 0.005, y, front - 0.01, 0.008, 0.16, brass, 'white', 'metal');
  press(left, hinge);
}
// What is behind it, against the back wall of the building (z -0.415 in
// this frame) and in the dead corner to the left of the case.
function press(left, hinge) {
  const back = -0.415,
    x0 = left - 0.58,
    x1 = hinge - 0.05,
    mid = (x0 + x1) / 2;
  // Shelves of planed pine on iron brackets.
  for (const [y, n] of [
    [0.95, 0],
    [1.35, 1],
    [1.75, 2],
    [2.15, 3],
  ]) {
    box(mid, y, back + 0.11, x1 - x0, 0.022, 0.22, 0xd8b888, 'wood');
    for (const x of [x0 + 0.1, mid, x1 - 0.1]) box(x, y - 0.06, back + 0.01, 0.012, 0.12, 0.02, iron);
    if (n === 0) {
      // The day books, one for every year since the shop opened.
      for (let k = 0; k < 52; k++) box(x0 + 0.04 + k * 0.03, y + 0.011 + 0.16, back + 0.12, 0.027, 0.32, 0.2, k % 2 ? 0x2a3a4a : 0x2e4252);
      slip('lxBooks', mid - 0.04, y + 0.26, back + 0.2212, 1.1, 0x2a3a4a);
    } else if (n === 1) {
      // Rare stock, each in a clear jacket.
      let a = x0 + 0.05,
        k = 0;
      while (a < x1 - 0.5) {
        const b = 0.03 + 0.04 * r(k + 100),
          l = 0.2 + 0.08 * r(k + 200);
        box(a + b / 2, y + 0.011 + l / 2, back + 0.12, b - 0.003, l, 0.19, cloth[(k * 3) % 10]);
        box(a + b / 2, y + 0.013 + l, back + 0.12, b - 0.002, 0.002, 0.19, 0xeef4f2);
        a += b;
        k++;
      }
      // Abbott's folio lying flat, its card on it.
      box(x1 - 0.25, y + 0.011 + 0.02, back + 0.12, 0.36, 0.04, 0.2, 0x1a1a1a);
      slip('lxRare', x1 - 0.25, y + 0.0525, back + 0.12, 0.17, 0xf6f0e0, 0, -pi / 2);
    } else {
      for (let k = 0; k < 6; k++) {
        const x = x0 + 0.1 + k * 0.22;
        box(x, y + 0.011 + 0.06, back + 0.12, 0.16, 0.12, 0.2, [0x8a6a46, 0x6e5a3a, 0x9a8a6a][k % 3]);
        box(x, y + 0.011 + 0.075, back + 0.2205, 0.06, 0.03, 0.001, 0xf2e8d0);
      }
    }
  }
  // The safe, in the dead corner, and the typescript in its box on top.
  group(left - 0.3, 0, back + 0.25, 0, () => {
    solid(0, 0.33, 0, 0.46, 0.66, 0.44);
    box(0, 0.3, 0, 0.46, 0.6, 0.44, 0x2b3a33);
    box(0, 0.3, 0.221, 0.4, 0.52, 0.004, 0x23302a);
    ring(0.0, 0.38, 0.226, 0.05, 0.008, brass, 0, 0, 'metal');
    add('round', 0, 0.38, 0.226, 0.08, 0.012, 0.08, 0x1a1a1a, 'white', pi / 2);
    line(0.1, 0.25, 0.226, 0.1, 0.18, 0.226, 0.01, brass);
    for (const x of [-0.18, 0.18]) box(x, 0.02, 0, 0.06, 0.04, 0.38, 0x1a1a1a);
    box(0, 0.62, 0, 0.24, 0.04, 0.31, 0x6a5a48);
    box(0, 0.645, 0.01, 0.215, 0.012, 0.28, 0xf6f0e2);
    slip('lxScript', 0, 0.6515, 0.01, 0.2, 0xf6f0e2, 0, -pi / 2, 0, 1.0);
    line(0.11, 0.652, -0.05, 0.11, 0.652, 0.1, 0.0035, 0x2f6a3a);
  });
  // A folded camp bed against the side, and a kettle on a hot plate.
  for (const s of [-1, 1]) line(x1 - 0.06 + s * 0.03, 0.02, back + 0.36, x1 - 0.04 + s * 0.03, 1.9, back + 0.3, 0.012, 0x6a6a5a);
  box(x1 - 0.05, 0.96, back + 0.33, 0.05, 1.8, 0.1, 0x7a7a5a, 'white', 0, 0.03);
  group(mid + 0.2, 0.0, back + 0.15, 0, () => {
    solid(0, 0.4, 0, 0.5, 0.8, 0.28);
    box(0, 0.3, 0, 0.5, 0.6, 0.28, 0x7a5a3a, 'wood');
    box(0, 0.62, 0, 0.24, 0.04, 0.2, 0xd8d8d0);
    add('round', 0, 0.645, 0, 0.13, 0.012, 0.13, 0x1a1a1a);
    add('cap', 0, 0.72, 0, 0.16, 0.14, 0.16, 0xc8c8c0, 'white', 0, 0, 0, 'metal');
    line(0.07, 0.72, 0, 0.13, 0.76, 0, 0.008, 0xc8c8c0);
  });
}
