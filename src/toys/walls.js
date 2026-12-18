// The wall of wooden animals over the tunnel on the left of Tiny Town, and
// the kites tied up under its ceiling.
import * as T from 'three';
import { add, box, ball, pole, line, ring, group, shapes, pi } from '../render.js';
import { paint, generator } from './kit.js';

const { sin, cos, floor } = Math;
const woods = [paint.beech, 0xc8925a, paint.pine, 0xe3c08a, paint.walnut];
const dyes = [paint.red, paint.blue, paint.gold, paint.olive, 0x2d7a5a, 0xd86a2a];

// One animal, facing +z, its feet at the origin, about 'u' metres long.
function animal(kind, u, wood, dye) {
  const leg = (x, z, h, c = wood) => pole(x, h / 2, z, 0.07 * u, h, c, 'wood');
  if (kind === 0) {
    // elephant
    ball(0, 0.42 * u, 0, 0.55 * u, 0.45 * u, 0.85 * u, wood, 'wood');
    ball(0, 0.5 * u, 0.45 * u, 0.36 * u, 0.36 * u, 0.32 * u, wood, 'wood');
    line(0, 0.45 * u, 0.6 * u, 0, 0.1 * u, 0.7 * u, 0.05 * u, wood, 'pole', 'wood');
    for (const s of [-1, 1]) {
      add('ball', s * 0.2 * u, 0.52 * u, 0.4 * u, 0.06 * u, 0.32 * u, 0.26 * u, dye, 'white', 0, s * 0.4);
      for (const z of [-0.25, 0.25]) leg(s * 0.15 * u, z * u, 0.25 * u);
    }
  } else if (kind === 1) {
    // giraffe
    ball(0, 0.6 * u, 0, 0.3 * u, 0.3 * u, 0.6 * u, wood, 'wood');
    line(0, 0.65 * u, 0.2 * u, 0, 1.3 * u, 0.32 * u, 0.06 * u, wood, 'pole', 'wood');
    ball(0, 1.33 * u, 0.4 * u, 0.13 * u, 0.12 * u, 0.24 * u, wood, 'wood');
    for (let k = 0; k < 5; k++) ball(0.13 * u * (k % 2 ? 1 : -1), 0.62 * u, (-0.2 + 0.1 * k) * u, 0.08 * u, 0.08 * u, 0.04 * u, dye, 'white');
    for (const s of [-1, 1]) for (const z of [-0.2, 0.2]) leg(s * 0.08 * u, z * u, 0.5 * u);
  } else if (kind === 2) {
    // duck on wheels
    ball(0, 0.25 * u, 0, 0.4 * u, 0.3 * u, 0.6 * u, dye, 'white');
    ball(0, 0.48 * u, 0.22 * u, 0.24 * u, 0.24 * u, 0.24 * u, dye, 'white');
    add('cap', 0, 0.46 * u, 0.38 * u, 0.1 * u, 0.12 * u, 0.1 * u, paint.gold, 'white', pi / 2);
    for (const s of [-1, 1])
      for (const z of [-0.18, 0.18]) add('pole', s * 0.2 * u, 0.09 * u, z * u, 0.18 * u, 0.03 * u, 0.18 * u, wood, 'wood', 0, 0, pi / 2);
  } else if (kind === 3) {
    // whale
    ball(0, 0.22 * u, 0, 0.42 * u, 0.38 * u, 0.95 * u, dye, 'white');
    ball(0, 0.12 * u, 0.05 * u, 0.36 * u, 0.12 * u, 0.8 * u, paint.cream, 'white');
    for (const s of [-1, 1]) add('ball', s * 0.12 * u, 0.32 * u, -0.5 * u, 0.3 * u, 0.04 * u, 0.12 * u, dye, 'white', 0, s * 0.6);
    pole(0, 0.42 * u, 0.15 * u, 0.02 * u, 0.06 * u, paint.cream);
  } else if (kind === 4) {
    // bear, sitting
    ball(0, 0.3 * u, 0, 0.42 * u, 0.5 * u, 0.36 * u, wood, 'wood');
    ball(0, 0.68 * u, 0.02 * u, 0.32 * u, 0.3 * u, 0.3 * u, wood, 'wood');
    ball(0, 0.65 * u, 0.15 * u, 0.12 * u, 0.1 * u, 0.1 * u, 0xe3c08a, 'wood');
    for (const s of [-1, 1]) {
      ball(s * 0.12 * u, 0.82 * u, 0, 0.1 * u, 0.1 * u, 0.06 * u, wood, 'wood');
      ball(s * 0.12 * u, 0.1 * u, 0.15 * u, 0.13 * u, 0.13 * u, 0.2 * u, wood, 'wood');
    }
    ring(0, 0.52 * u, 0, 0.14 * u, 0.025 * u, dye, pi / 2);
  } else if (kind === 5) {
    // rocking horse
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const a = -0.75 + 0.25 * k,
          b = a + 0.25;
        line(s * 0.12 * u, (0.62 - 0.6 * cos(a)) * u, 0.75 * sin(a) * u, s * 0.12 * u, (0.62 - 0.6 * cos(b)) * u, 0.75 * sin(b) * u, 0.025 * u, paint.walnut, 'pole', 'wood');
      }
    box(0, 0.5 * u, 0, 0.18 * u, 0.2 * u, 0.6 * u, wood, 'wood');
    line(0, 0.55 * u, 0.25 * u, 0, 0.85 * u, 0.38 * u, 0.07 * u, wood, 'pole', 'wood');
    box(0, 0.88 * u, 0.45 * u, 0.1 * u, 0.12 * u, 0.22 * u, wood, 'wood');
    box(0, 0.62 * u, 0, 0.2 * u, 0.04 * u, 0.2 * u, dye);
    for (const s of [-1, 1]) for (const z of [-0.22, 0.22]) line(s * 0.07 * u, 0.42 * u, z * u, s * 0.12 * u, 0.12 * u, z * 1.3 * u, 0.03 * u, wood, 'pole', 'wood');
  } else if (kind === 6) {
    // fox
    ball(0, 0.25 * u, 0, 0.26 * u, 0.22 * u, 0.55 * u, 0xd86a2a, 'white');
    add('cap', 0, 0.36 * u, 0.33 * u, 0.2 * u, 0.26 * u, 0.2 * u, 0xd86a2a, 'white', pi / 2);
    ball(0, 0.25 * u, -0.38 * u, 0.16 * u, 0.16 * u, 0.36 * u, 0xd86a2a, 'white');
    ball(0, 0.25 * u, -0.56 * u, 0.1 * u, 0.1 * u, 0.1 * u, paint.cream, 'white');
    for (const s of [-1, 1]) {
      add('cap', s * 0.07 * u, 0.48 * u, 0.3 * u, 0.07 * u, 0.1 * u, 0.04 * u, 0xd86a2a);
      for (const z of [-0.15, 0.15]) leg(s * 0.07 * u, z * u, 0.16 * u, paint.ink);
    }
  } else {
    // owl
    ball(0, 0.3 * u, 0, 0.4 * u, 0.6 * u, 0.36 * u, wood, 'wood');
    ball(0, 0.26 * u, 0.12 * u, 0.26 * u, 0.36 * u, 0.14 * u, 0xe3c08a, 'wood');
    for (const s of [-1, 1]) {
      ring(s * 0.09 * u, 0.48 * u, 0.15 * u, 0.06 * u, 0.02 * u, dye);
      ball(s * 0.09 * u, 0.48 * u, 0.16 * u, 0.05 * u, 0.05 * u, 0.02 * u, paint.ink);
      add('cap', s * 0.12 * u, 0.62 * u, 0, 0.06 * u, 0.1 * u, 0.06 * u, wood, 'wood');
    }
  }
}

export function animalWall() {
  const r = generator(3307);
  // Four shelves on the left wall between the front and shelf unit A.
  const x = -4.86;
  for (const [j, y] of [1.0, 1.36, 1.72, 2.08].entries()) {
    box(x, y - 0.012, -2.6, 0.17, 0.024, 3.3, 0xdcb07a, 'wood');
    box(x + 0.085, y - 0.02, -2.6, 0.012, 0.04, 3.3, j % 2 ? paint.red : paint.blue);
    for (const z of [-1.1, -2.6, -4.1]) box(x - 0.02, y - 0.07, z, 0.12, 0.1, 0.02, 0xb88a56, 'wood');
    let z = -1.02;
    while (z > -4.18) {
      const kind = floor(r(0, 8)),
        u = r(0.13, 0.3) * (kind === 1 ? 0.62 : 1),
        long = kind === 1 || kind === 4 || kind === 7 ? 0.5 : 0.95;
      const half = (long * u) / 2 + 0.01;
      if (z - 2 * half < -4.18) break;
      z -= half;
      group(x + r(-0.01, 0.01), y, z, pi / 2 + r(-0.5, 0.5), () =>
        animal(kind, u, woods[floor(r(0, woods.length))], dyes[floor(r(0, dyes.length))]),
      );
      // Smaller ones walk in pairs behind the big.
      if (u > 0.22 && r() < 0.5)
        group(x - 0.05, y, z + 0.03, pi / 2, () => animal(kind, u * 0.45, woods[floor(r(0, 5))], dyes[floor(r(0, 6))]));
      z -= half + r(0.01, 0.05);
    }
  }
}

function kiteShape() {
  if (shapes.toyKiteHalf) return;
  // Half a diamond: the spine from (0, 1) to (0, -1.6), out to (1, 0).
  const g = new T.BufferGeometry();
  // Both faces, so it reads from the floor and from the stairs.
  const p = [0, 1, 0, 0, -1.6, 0, 1, 0, 0, 0, 1, 0.002, 1, 0, 0.002, 0, -1.6, 0.002];
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0.5, 1, 0.5, 0, 1, 0.6, 0.5, 1, 1, 0.6, 0.5, 0], 2));
  g.computeVertexNormals();
  shapes.toyKiteHalf = g;
}
function kite(x, y, z, yaw, tilt, size, a, b, seed) {
  kiteShape();
  const r = generator(seed);
  line(x, y + 0.3 * size, z, x, 3.76, z, 0.0012, 0xd8d0bc);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      add('toyKiteHalf', 0, 0, 0, 1, 1, 1, a);
      add('toyKiteHalf', 0, 0, 0, 1, 1, 1, b, 'white', 0, pi);
      line(0, 1, 0.01, 0, -1.6, 0.01, 0.012, paint.pine);
      line(-1, 0, 0.01, 1, 0, 0.01, 0.012, paint.pine);
      // The tail, with its bows, hangs from the foot.
      let p = [0, -1.6, 0];
      for (let k = 1; k <= 12; k++) {
        const q = [0.25 * sin(k * 0.7 + seed), -1.6 - k * 0.32, 0.15 * sin(k * 0.45)];
        line(...p, ...q, 0.006, 0xe9e2d0);
        if (k % 2 === 0) {
          for (const s of [-1, 1]) add('ball', q[0] + 0.05 * s, q[1], q[2], 0.12, 0.05, 0.02, k % 4 ? a : b, 'white', 0, 0, s * 0.4);
        }
        p = q;
      }
    },
    size,
    tilt,
    r(-0.2, 0.2),
  );
}

export function kites() {
  const list = [
    [-1.6, 3.35, -1.5, 0.3, 0.5, 0.26, paint.red, paint.gold],
    [-4.0, 3.3, -1.7, -0.6, 0.45, 0.3, paint.blue, paint.cream],
    [-0.35, 3.38, -2.8, 1.2, 0.55, 0.22, 0x2d7a5a, paint.orange],
    [1.25, 3.32, -3.1, -1.1, 0.5, 0.28, paint.navy, paint.red],
    [-2.2, 3.4, -5.6, 2.4, 0.4, 0.24, paint.gold, paint.rose],
    [2.4, 3.42, -2.0, 0.9, 0.5, 0.2, paint.orange, paint.blue],
  ];
  list.forEach(([x, y, z, yaw, tilt, s, a, b], k) => kite(x, y, z, yaw, tilt, s, a, b, 11 + k));
}
