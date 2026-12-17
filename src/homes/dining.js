import { add, box, ball, group, line, ring, pi } from '../render.js';

const cream = 0xffeabc,
  gold = 0xfbb642,
  red = 0xd63a26,
  ink = 0x192438,
  wood = 0x995733;
const sides = [-1, 1];
function disc(x, y, z, r, c) {
  add('pole', x, y, z, 2 * r, 0.012, 2 * r, c, 'white', pi / 2);
}

// The twins' version of Forty-sixth Street, in painted scraps of wood.
function sunsetPark() {
  box(0, 1.65, 0.027, 2.17, 1.36, 0.055, wood, 'wood');
  box(0, 1.65, 0.058, 2.09, 1.28, 0.012, cream);
  box(0, 1.65, 0.071, 1.96, 1.16, 0.016, 0x25566b);
  disc(0.68, 1.998, 0.086, 0.155, gold);
  box(0, 1.36, 0.093, 0.84, 0.53, 0.035, 0xc26345);
  box(0, 1.63, 0.106, 0.84, 0.054, 0.049, cream);
  box(0, 1.253, 0.117, 0.202, 0.301, 0.014, ink);
  disc(0, 1.394, 0.122, 0.1, ink);
  for (const side of sides) {
    const x = side * 0.474;
    box(x, 1.463, 0.113, 0.29, 0.72, 0.04, 0xedaa5d);
    box(x, 1.812, 0.143, 0.333, 0.06, 0.032, cream);
    // The lower half of each diamond tucks behind its tower.
    box(x, 1.836, 0.091, 0.296, 0.296, 0.021, red, 'white', 0, 0, pi / 4);
    line(x, 2.026, 0.094, x, 2.183, 0.094, 0.008, cream);
    box(x + 0.078, 2.148, 0.094, 0.155, 0.068, 0.013, red);
    for (const y of [1.302, 1.629]) {
      box(x, y, 0.142, 0.12, 0.195, 0.016, ink);
      box(x, y, 0.154, 0.085, 0.147, 0.009, gold);
      box(x, y, 0.163, 0.105, 0.016, 0.008, ink);
    }
    box(side * 0.218, 1.395, 0.126, 0.104, 0.14, 0.016, cream);
    line(side * 0.107, 1.312, 0.13, side * 0.107, 1.098, 0.278, 0.006, ink);
  }
  box(0, 1.078, 0.139, 2.06, 0.044, 0.19, wood, 'wood');
  box(0, 1.114, 0.207, 0.214, 0.03, 0.167, 0xd99451, 'wood');
  // Sun's little blue car, parked across from the house.
  box(-0.768, 1.172, 0.174, 0.288, 0.084, 0.103, 0x289bd5);
  box(-0.781, 1.241, 0.174, 0.168, 0.065, 0.091, 0x98d5ef);
  for (const x of [-0.853, -0.69]) disc(x, 1.144, 0.23, 0.043, ink);
}

// Clara's five windows and the tangerines she ate in the O.
function canalStreet() {
  box(0, 1.72, 0.03, 2.25, 0.87, 0.06, wood, 'wood');
  // Each pair of digits indexes a point on a small sign painter's grid.
  const strokes = [
    ['00063645433202', '2240'],
    ['002640', '1333'],
    ['00062645412000'],
    ['0646', '2620', '0040'],
    ['103041453616050110'],
  ];
  strokes.forEach((glyph, i) => {
    const x = (i - 2) * 0.435;
    box(x, 1.72, 0.068, 0.389, 0.774, 0.018, ink);
    box(x, 1.961, 0.083, 0.389, 0.024, 0.018, wood);
    for (const path of glyph) {
      for (let j = 2; j < path.length; j += 2)
        line(
          x + 0.058 * (path[j - 2] - 2),
          1.444 + path[j - 1] * 0.072,
          0.102,
          x + 0.058 * (path[j] - 2),
          1.444 + path[j + 1] * 0.072,
          0.102,
          0.016,
          gold,
        );
    }
  });
  box(0, 1.277, 0.075, 2.32, 0.059, 0.159, wood, 'wood');
  for (let i = 0; i < 3; i++) ball(0.74 + i * 0.081, 1.348, 0.099, 0.084, 0.08, 0.083, 0xff8f22);
}

// Bea's aquarium flag on a short spar.
function fish() {
  line(-1, 2.262, 0.088, 1, 2.262, 0.088, 0.029, wood);
  for (const s of sides) {
    line(0, 2.58, 0.014, s * 0.831, 2.262, 0.088, 0.008, cream);
    box(s * 0.74, 2.222, 0.087, 0.092, 0.132, 0.075, cream);
  }
  box(0, 1.646, 0.083, 1.76, 1.152, 0.024, cream);
  box(0, 1.604, 0.102, 1.633, 0.947, 0.021, 0x217481);
  for (const s of sides) {
    const x = s * 0.383,
      y = 1.612 - s * 0.147;
    ball(x, y, 0.123, 0.47, 0.244, 0.046, 0xff862c);
    box(x + s * 0.231, y, 0.122, 0.166, 0.166, 0.014, gold, 'white', 0, 0, pi / 4);
    disc(x - s * 0.129, y + 0.03, 0.15, 0.047, cream);
    disc(x - s * 0.139, y + 0.03, 0.165, 0.024, ink);
    for (let j = 0; j < 3; j++) {
      ring(x - s * (0.233 + j * 0.043), y + 0.079 + j * 0.085, 0.135, 0.022 + j * 0.009, 0.005, cream);
    }
  }
  for (let j = -2; j <= 2; j++)
    add(
      'ball',
      -0.593 + 0.072 * j,
      1.264,
      0.132,
      0.064,
      0.3,
      0.035,
      j % 2 ? 0x92bb55 : 0x629a4f,
      'white',
      0,
      0,
      -j * 0.38,
    );
}

// Rosie's folding chair with a duck on the seat, beside a red placard.
function chair() {
  for (const s of sides) {
    const x = -0.48 + s * 0.274;
    line(x, 1.056, 0.093, x, 2.211, 0.093, 0.03, 0xa7b7bb);
    line(x, 1.096, 0.054, x, 1.763, 0.118, 0.024, ink);
    box(x, 1.061, 0.087, 0.077, 0.103, 0.089, ink);
    disc(x, 1.627, 0.135, 0.047, gold);
  }
  box(-0.48, 2.049, 0.1, 0.543, 0.227, 0.058, 0x387e7b);
  box(-0.48, 1.575, 0.106, 0.512, 0.531, 0.054, 0x387e7b);
  ball(-0.499, 1.534, 0.142, 0.316, 0.167, 0.031, gold);
  disc(-0.411, 1.638, 0.151, 0.09, gold);
  disc(-0.388, 1.659, 0.163, 0.016, ink);
  ball(-0.31, 1.623, 0.161, 0.096, 0.038, 0.022, red);
  box(0.469, 1.509, 0.022, 0.072, 1.638, 0.043, wood, 'wood');
  box(0.469, 1.885, 0.058, 0.965, 0.682, 0.029, red);
  for (const [x, y, X, Y] of [
    [0.298, 2.078, 0.084, 2.078],
    [0.084, 2.078, 0.084, 1.886],
    [0.084, 1.886, 0.298, 1.886],
    [0.298, 1.886, 0.298, 1.69],
    [0.298, 1.69, 0.084, 1.69],
    [0.447, 2.078, 0.447, 1.69],
    [0.584, 2.078, 0.842, 2.078],
    [0.713, 2.078, 0.713, 1.69],
  ])
    line(x, y, 0.077, X, Y, 0.077, 0.029, cream);
}

// Two silver serving platters from Nina's mother, framed by theater drapes.
function ballroom() {
  box(0, 1.676, 0.033, 2.082, 1.279, 0.065, ink);
  for (const s of sides) {
    for (let j = 0; j < 4; j++)
      ball(s * (0.774 + j * 0.085), 1.68, 0.086, 0.14, 1.302, 0.095, j % 2 ? 0xa52b34 : red);
    const x = s * 0.346,
      y = 1.68 + s * 0.136;
    ball(x, y, 0.083, 0.594, 0.783, 0.087, 0xc6c7cf);
    ball(x, y, 0.112, 0.514, 0.7, 0.051, 0x708197);
    ball(x, y, 0.13, 0.456, 0.642, 0.04, s === 1 ? 0xffc1bc : cream);
  }
  for (let j = -2; j <= 2; j++) disc(0.31 * j, 2.265, 0.142, 0.044, gold);
}

const displays = { 0: canalStreet, 2: sunsetPark, 6: fish, 10: chair, 14: ballroom };
export function diningWall(n, depth) {
  group(-3.37, 0, -depth - 0.059, pi, displays[n]);
}
