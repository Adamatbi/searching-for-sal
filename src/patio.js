import { box, wall, group, pole, solid, ring, add, line, ball, plane, pi, animateParts } from './render.js';
import { label, brass, cream, iron, glow } from './block.js';
import { blade, creeper, potPlant } from './vines.js';
import { eased } from './edges.js';
import { variation } from './street-trees.js';

const pine = 0x98673f,
  slate = 0x535152,
  enamel = 0x285048,
  zinc = 0x9ca1a3;
const { sin, cos } = Math;
// Chipped white birch trunks across the narrow side return.
function birch(x, z) {
  const r = variation(87086);
  group(x, 0, z, 0, () => {
    for (let j = -1; j <= 1; j++) {
      let a = j * 0.068,
        b = 0,
        c = 0.122;
      for (let i = 0; i < 8; i++) {
        const u = a + r(-0.098, 0.128) + j * 0.116,
          h = b + r(0.453, 0.766),
          d = c + r(0.007, 0.198),
          w = 0.074 - i * 0.006;
        line(a, b, c, u, h, d, w, 0xddd7c4, 'twig', 'stone');
        for (let k = 1; k < 6; k++) {
          const t = r(0.024, 0.981);
          const X = a + (u - a) * t,
            Z = c + (d - c) * t,
            Y = b + (h - b) * t;
          ball(
            X,
            Y,
            Z,
            2 * w * (1.092 - t * 0.326),
            0.026,
            2 * w * (1.08 - t * 0.327),
            k % 2 ? 0x796654 : 0xb3ac96,
          );
        }
        if (i >= 3) {
          for (let k of [-1, 1]) {
            const dir = r(0, pi * 2),
              x = u + cos(dir) * 1.319 * k,
              z = d + sin(dir) * 1.311 * k,
              y = h + r(0.337, 0.798);
            line(u, h, d, x, y, z, 0.022, 0x968173, 'twig');
            for (let m = 0; m < 5; m++) {
              const p = (m + 1) / 5;
              const tx = u + p * (x - u),
                ty = h + p * (y - h),
                tz = d + p * (z - d);
              const X = tx + r(-0.611, 0.423),
                Z = tz + r(-0.482, 0.496),
                Y = ty + r(-0.617, 0.226);
              line(tx, ty, tz, X, Y, Z, 0.007, 0x644631, 'twig');
              for (let l = 0; l < 8; l++) {
                const t = (l + 1) / 8;
                blade(
                  tx + t * (X - tx),
                  ty + t * (Y - ty),
                  tz + t * (Z - tz),
                  r(0.1, 0.253),
                  0.154,
                  2.4 * l,
                  r(-0.32, 1.23),
                  [0xe6a838, 0xddbf35, 0xd0922e, 0xcc7f1c][l % 4],
                );
              }
            }
          }
        }
        a = u;
        b = h;
        c = d;
      }
    }
    solid(0, 0.813, 0.217, 0.491, 1.626, 0.32);
  });
}
// The slide and two wood frames began as discarded storm windows.
function coldFrames() {
  group(-2.987, 0, -14.024, 0.487, () => {
    const w = 2.199;
    box(0, 0.061, 0, w, 0.123, 1.342, 0x36251d, 'stone');
    wall(0, 0.157, 0.69, w, 0.315, 0.078, pine, 'wood');
    wall(0, 0.362, -0.69, w, 0.727, 0.078, pine, 'wood');
    for (let s of [-1, 1]) wall(s * 1.061, 0.161, 0, 0.086, 0.324, 1.343, pine, 'wood');
    for (let i = -3; i <= 3; i++)
      for (let j = -1; j <= 1; j++) {
        const x = i * 0.291,
          z = j * 0.421;
        pole(x, 0.184, z, 0.092, 0.127, 0x99442a, 'stone');
        for (let k = 0; k < 14; k++) {
          const t = k / 14;
          blade(
            x,
            0.237 + t * 0.031,
            z,
            0.156 - 0.101 * t,
            0.059,
            k * 2.399,
            -t * 1.297 - 0.07,
            k % 2 ? 0x54853d : 0x7a913c,
            'lanceolate',
          );
        }
      }
    for (let side of [-1, 1]) {
      const angle = side === -1 ? -0.588 : 0.297,
        x = 0.548 * side,
        z = -0.665 + 0.71 * cos(angle),
        y = 0.732 - 0.71 * sin(angle);
      for (let s of [-1, 1]) {
        box(x + s * 0.511, y, z, 0.067, 0.044, 1.475, cream, 'wood', 0, angle);
        box(
          x,
          y + s * 0.689 * sin(angle),
          z - s * 0.689 * cos(angle),
          1.082,
          0.044,
          0.087,
          cream,
          'wood',
          0,
          angle,
        );
        box(
          x,
          y + s * 0.258 * sin(angle),
          z - s * 0.258 * cos(angle),
          1.086,
          0.036,
          0.026,
          cream,
          'wood',
          0,
          angle,
        );
      }
      box(x, y, z, 0.027, 0.033, 1.379, cream, 'wood', 0, angle);
      if (side === -1) line(-0.922, 0.26, 0.573, -0.922, 1.479, 0.449, 0.023, pine, 'twig', 'wood');
      plane(x, y, z, 1.072, 1.448, 0xcedfce, 'white', 0, -pi * 0.5 + angle, 0, 'vitrine');
    }
    solid(0, 0.332, 0, w, 0.658, 1.372);
  });
}
export function lightsAlong(a, b, dip, n, lit = true) {
  const at = (t) => a.map((u, i) => u + t * (b[i] - u) - (i === 1 ? dip * 4 * t * (1 - t) : 0));
  for (let i = 1; i <= n; i++) {
    const p = at((i - 1) / n),
      q = at(i / n);
    line(...p, ...q, 0.009, 0x252221, 'twig');
    if (i === n) continue;
    const [x, y, z] = q;
    pole(x, y - 0.049, z, 0.031, 0.097, 0x1b2421);
    const on = lit && i !== n - 2;
    ball(x, y - 0.139, z, 0.088, 0.126, 0.092, on ? 0xffd994 : 0x909185, 'white', on ? 'glow' : 'metal');
    if (on) glow(x, y - 0.156, z, 0.27);
  }
}
function vineRoof() {
  // A retractable awning has gone in for winter. The last two grapes
  // and a broken string lamp are still there.
  for (let x of [-3.831, 3.8]) {
    for (let z of [-17.464, -13.488]) {
      wall(x, 1.438, z, 0.132, 2.882, 0.132, pine, 'wood');
      box(x, 0.181, z, 0.21, 0.391, 0.212, slate);
      line(x, 2.291, z, x - 0.137 * x, 2.794, z, 0.043, pine, 'twig', 'wood');
    }
    box(x, 2.783, -15.476, 0.17, 0.236, 4.425, pine, 'wood');
    group(x, 0, -17.395, 0, () => creeper(0, 0, 0, 3.16, Math.round((x + 5) * 74), true));
  }
  const r = variation(617);
  for (let i = 0; i < 8; i++) {
    const z = -13.278 - i * 0.633;
    box(0, 2.953, z, 8.182, 0.153, 0.098, 0x6d4b30, 'wood');
    if (i % 2) continue;
    for (let j = 0; j < 37; j++) {
      const x = -3.86 + j * 0.214,
        t = 3 + 0.059 * sin(j * 0.527);
      line(x, t, z, x + 0.214, 3 + 0.059 * sin((j + 1) * 0.527), z, 0.023, 0x5b3624, 'twig');
      for (let k of [0, 1, 2])
        if (r() > 0.134)
          blade(
            x,
            t,
            z,
            0.416,
            0.316,
            2.4 * k + j * 0.053,
            r(-0.311, 0.893),
            [0xaa4624, 0x69833e, 0xc9802c, 0xe29737, 0xa95022][Math.floor(r(0, 5))],
            'figLeaf',
          );
    }
  }
  lightsAlong([-3.83, 2.74, -13.475], [3.802, 2.74, -13.475], 0.329, 14);
  lightsAlong([-3.831, 2.708, -17.46], [3.801, 2.741, -13.477], 0.398, 17);
  potPlant(-3.061, 0, -16.156, 0.382, 0.837, 514);
  for (let x of [-1.45, -1.674]) {
    line(x, 2.934, -15.83, x - 0.092, 2.726, -15.834, 0.009, 0x694f34, 'twig');
    for (let k = 0; k < 23; k++) {
      const r = 0.052 * (1 - k / 27);
      ball(
        x - 0.092 + r * sin(2.4 * k),
        2.754 - 0.008 * k,
        -15.833 + r * cos(2.4 * k),
        0.033,
        0.041,
        0.034,
        k % 4 ? 0x39243b : 0x632e3e,
      );
    }
  }
}
// City kids in October. A pallet is a launch pad, and a broken fence
// board makes a perfectly good backboard.
function play() {
  group(3.619, 0, -13.017, -0.251, () => {
    for (let i = -3; i <= 3; i++) box(i * 0.177, 0.083, 0, 0.149, 0.037, 1.175, 0xab855b, 'wood');
    for (let k of [-1, 1]) box(0, 0.033, k * 0.424, 1.218, 0.066, 0.106, 0x7b654a, 'wood');
    solid(0, 0.048, 0, 1.194, 0.094, 1.132);
    for (let s of [-1, 1]) {
      wall(0.541 * s, 0.509, 0, 0.061, 1.024, 0.069, cream, 'wood');
      box(0.541 * s, 0.561, 0, 0.057, 0.334, 1.065, 0xcdb188, 'wood');
    }
    for (let i = -1; i <= 1; i++) box(0, 0.151 + i * 0.021, i * 0.324, 1.094, 0.082, 0.301, 0x7d4b38, 'wood');
    wall(0, 0.423, -0.491, 1.115, 0.605, 0.049, pine, 'wood');
    for (let j = 0; j < 6; j++) {
      const x = -0.451 + j * 0.179;
      box(x, 0.693, -0.444, 0.016, 0.475, 0.033, cream);
    }
    box(0, 0.932, -0.468, 1.146, 0.056, 0.056, 0xd84b1f);
    group(0, 0.611, 0.525, 0, () => {
      box(0, 0, 0, 0.747, 0.413, 0.035, 0x685240, 'wood');
      plane(
        0,
        0,
        0.021,
        0.705,
        0.392,
        cream,
        label('rocket', 'MISSION  3|PILOT ROBIN    ENGINEER LOU|LAUNCH SAT. 10 A.M.', '#f3c369', '#772114', 'Arial', 1.85),
        0,
        0,
        0,
        'sign',
      );
    });
    pole(0.541, 1.362, 0.011, 0.016, 0.861, cream);
    plane(0.723, 1.64, 0.014, 0.354, 0.243, 0xffc26a, 'white');
  });
}
function backBar() {
  group(2.336, 0, -16.911, 0.115, () => {
    wall(0, 0.44, 0, 1.981, 0.879, 0.57, 0x355850, 'wood');
    for (let i = 0; i < 18; i++) box(i * 0.106 - 0.896, 0.426, 0.297, 0.061, 0.793, 0.034, 0x284b45, 'wood');
    box(0, 0.889, 0, 2.113, 0.053, 0.704, 0xeaab63, 'wood');
    for (let u of [-0.657, -0.347, 0.261, 0.457, 0.693]) {
      pole(u, 1.011, 0, 0.053, 0.19, 0x356742, 'white', 'metal');
      ball(u, 1.109, 0, 0.101, 0.073, 0.102, 0x31573a);
      pole(u, 1.168, 0, 0.021, 0.101, 0x263b2d);
      pole(u, 1.036, 0, 0.0536, 0.087, 0xcaaf84);
    }
    pole(0.05, 1.051, 0.043, 0.071, 0.271, steel, 'white', 'metal');
    ring(0.05, 1.187, 0.043, 0.069, 0.004, iron, pi / 2);
    for (let x of [-0.907, 0.918]) wall(x, 1.343, -0.352, 0.086, 2.69, 0.087, pine, 'wood');
    for (let i = 0; i < 4; i++)
      box(0, 2.56 - 0.047 * i, -0.386 + 0.263 * i, 2.289, 0.054, 0.282, 0x547168, 'wood', 0, 0.174);
    box(0, 2.108, -0.357, 1.829, 0.432, 0.074, 0x653d2a, 'wood');
    plane(
      0,
      2.108,
      -0.312,
      1.578,
      0.386,
      0xffffff,
      label('staff', 'STAFF   MEAL   •   4:15', '#41483c', '#f5ebda', 'Georgia', 4),
      0,
      0,
      0,
      'sign',
    );
  });
}
const steel = 0x91918a;
function grotto() {
  // A milk-churn copy of an old 1906 finial, used as a fountain.
  group(-2.489, 0, -14.781, -0.32, () => {
    for (let j = 0; j < 3; j++) {
      const y = 0.23 + j * 0.48,
        r = 0.523 - 0.174 * j;
      add('cap', 0, y, 0, r * 2, 0.189, r * 2, 0xad9783, 'stone', pi);
      ring(0, y + 0.089, 0, r, 0.034, 0x8b7d6a, pi / 2);
      pole(0, y + 0.094, 0, r * 0.931, 0.009, 0x557373, 'white', 'metal');
      pole(0, y + 0.204, 0, r * 0.217, 0.506, 0x795b45, 'stone');
    }
    ball(0, 1.464, 0, 0.174, 0.16, 0.174, brass, 'white', 'metal');
    pole(0, 0.079, 0, 0.351, 0.159, 0x847367, 'stone');
    solid(0, 0.213, 0, 0.948, 0.417, 0.948);
    solid(0, 0.82, 0, 0.553, 1.22, 0.557);
    for (let j = 0; j < 2; j++)
      for (let s of [-1, 1]) {
        const w = 0.351 - j * 0.174;
        for (let i = 0; i < 7; i++) {
          const d = i / 7;
          line(
            s * (w + d * 0.092),
            0.799 + 0.482 * j - 0.364 * d * d,
            0,
            s * (w + (d + 0.146) * 0.092),
            0.8 + 0.482 * j - 0.364 * (d + 0.146) ** 2,
            0,
            0.0056,
            0x93bcc1,
            'twig',
          );
        }
        animateParts(
          s * (w + 0.088),
          0.439 + j * 0.482,
          0,
          (m, t) => m.makeTranslation(0, -0.131 * ((t * 5 + 0.2 * s + 0.31 * j) % 1), 0),
          () => ball(s * (w + 0.089), 0.439 + j * 0.482, 0, 0.013, 0.016, 0.014, 0xb1ced2, 'white', 'metal'),
        );
      }
  });
}
export function patio(id) {
  if (id === 1) play();
  if (id === 2) coldFrames();
  if (id === 4) vineRoof();
  if (id === 5) backBar();
  if (id === 6) birch(-2.727, -17.433);
  if (id === 7) grotto();
}
