import { books, stack, armchair, standardLamp, carpet } from './interiors.js';
import { group, pi, pole, box, line, ball, ring, add, solid, point, wall, animateParts } from '../render.js';
import { eased } from '../edges.js';
import { handhold } from '../perches.js';
import { keepsake } from './editions.js';
import { ellipse, framed, flat } from '../printshop.js';
import { pencil, cup, jot } from './post.js';
const wood = 0x88522e,
  bronze = 0xc19459,
  blue = 0x1e559c,
  ash = 0xe2c483,
  dark = 0x222222,
  steel = 0xd3cfd0,
  half = pi * 0.5;
const { sin, cos } = Math;
function birthday() {
  // A finger on the blue dot. All the arms turn about the real axle.
  const polish = 0x155aff;
  for (let j = 0; j < 3; j++)
    pole(
      0,
      0.004 + j * 0.008,
      0,
      0.081 - j * 0.007,
      0.008,
      j === 2 ? bronze : wood,
      'white',
      j === 2 ? 'metal' : 'lit',
    );
  pole(0, 0.098, 0, 0.008, 0.164, bronze);
  ball(0, 0.18, 0, 0.052, 0.052, 0.052, 0xf6c040, 'white', 'metal');
  for (let i = 0; i < 6; i++) {
    const r = 0.046 + i * 0.0252,
      h = 0.147 - i * 0.0191,
      size = [0.007, 0.012, 0.014, 0.01, 0.027, 0.022][i];
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationY(i * 2.67 + t * (0.433 / (0.771 + 0.33 * i) ** 1.5)),
      () => {
        pole(0, h, 0, 0.014, 0.01, bronze, 'white', 'metal');
        line(0, h, 0, r, h, 0, 0.0026, bronze);
        pole(r, (0.177 + h) / 2, 0, 0.0022, 0.177 - h, bronze);
        ball(
          r,
          0.177,
          0,
          size,
          size,
          size,
          [0xb4633a, 0xeab773, 0x458277, 0xb74a27, 0xda9751, 0xdba95b][i],
          'white',
          'porcelain',
        );
        if (i === 2) ball(r, 0.181, 0.0053, 0.007, 0.007, 0.0048, polish, 'white', 'porcelain');
        if (i === 5) ring(r, 0.177, 0, 0.02, 0.0023, 0xcca263, 1.15);
      },
      5,
    );
  }
  ball(0.237, 0.023, 0, 0.039, 0.049, 0.038, polish, 'white', 'porcelain');
  pole(0.237, 0.052, 0, 0.011, 0.032, dark);
  flat('azure', 'NO. 14|AZURE', 0.249, 0.001, 0.054, 0.049, 0.039, '#e3d6b7', '#132579', 'Arial', -0.192);
}
function plate() {
  pole(0, 0.005, 0, 0.129, 0.01, 0xc5bfa4);
  add('cap', 0, 0.018, 0, 0.305, 0.029, 0.305, 0xf9f4e8, 'white', pi, 0, 0, 'porcelain');
  ring(0, 0.036, 0, 0.15, 0.005, 0x3b6c9b, half);
  pole(0, 0.033, 0, 0.138, 0.004, 0xfbf2d4);
  // Two quarters gone. The two cut ends have a darker pastry base.
  for (let j = 0; j < 17; j++) {
    const a = ((0.5 + j) * pi) / 17,
      X = 0.061 * cos(a),
      Z = -0.061 * sin(a);
    box(X, 0.051, Z, 0.118, 0.032, 0.022, 0xefbd78, 'white', a);
    box(X, 0.067, Z, 0.12, 0.009, 0.022, 0xf7e3be, 'white', a);
    ball(X * 2, 0.059, Z * 2, 0.028, 0.04, 0.027, j % 3 ? 0xd49849 : 0xc27534);
    for (let k = 1; k <= 4; k++)
      add(
        'pebble',
        X * k * 0.464,
        0.072,
        Z * k * 0.464,
        0.011,
        0.006,
        0.008,
        k % 3 ? 0xf8f3dd : 0xd49562,
        'white',
        0,
        k + 2 * a,
      );
  }
  for (let k = 1; k < 31; k++)
    ball(
      0.121 * sin(k * 2.341),
      0.036,
      0.056 + 0.038 * cos(k * 1.82),
      0.003 + (k % 5) * 0.0008,
      0.004,
      0.005,
      k % 2 ? 0xc59246 : 0xe7c598,
    );
  for (let j = 0; j < 2; j++)
    group(0.012, 0.039, 0.055 + j * 0.031, -0.122 + 0.051 * j, () => {
      const y = 0.002;
      line(-0.115, y, 0, 0.023, y, 0, 0.0032, steel, 'pole', 'white', 'metal');
      ball(-0.11, y, 0, 0.047, 0.003, 0.012, steel, 'white', 'metal');
      eased(0.032, y, 0, 0.032, 0.004, 0.016, steel, 0, 0, 0, 'metal');
      for (let k = 0; k < 4; k++)
        line(
          0.041,
          y,
          0.004 * k - 0.006,
          0.077,
          y + 0.005,
          0.004 * k - 0.006,
          0.0011,
          steel,
          'twig',
          'white',
          'metal',
        );
    });
}
function tea() {
  group(-2.388, 0.899, -5.719, 0.056, () => {
    group(-0.271, 0.001, 0.036, -0.159, plate);
    // The auction ticket, gone round twice: Connie's sums, Asha's rings.
    jot(
      'birdFriday',
      0.287,
      0.001,
      -0.018,
      0.219,
      0.071,
      'plain',
      '#P.S. 3 SPRING AUCTION    LOT 16|;One hour at the telescope, 51 Hudson St.|;Admit two.  Donated by A. Rao|@connie|veal 12.95 x 3 = 38.85 !|@asha|Good for dinner Friday. In any weather.',
      {
        who: 'asha',
        pen: 'blue',
        paper: '#f3ead3',
        print: '#7a2f2a',
        draw: (c, w, h, writing) => {
          if (!writing) return;
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(470, 150, 92, 24, -0.26, 0, 7);
          c.stroke();
          c.beginPath();
          c.arc(470, 150, 36, 0, 7);
          c.stroke();
          c.beginPath();
          c.ellipse(250, 196, 246, 50, -0.04, 0, 7);
          c.stroke();
        },
      },
    );
    pencil(0.45, 0.001, -0.011, 1.32);
    cup(-0.589, 0, -0.087, 0x457378, -1.8);
    cup(0.631, 0, 0.08, 0xe1cb9c);
    // A card from Connie's mother's recipe box.
    jot(
      'clams',
      -0.81,
      0.001,
      0.052,
      0.18,
      -0.036,
      'card',
      'BAKED CLAMS (Ma)|14 littlenecks, opened, on the half shell|1/2 c. crumbs from yesterday’s loaf|garlic, parsley, a splash of white|425°, 8 min. Lemons. Extra ice.',
      { who: 'connie’s mother, 1958', pen: 'blue' },
    );
  });
}
export function friday(c) {
  // Recessed shelf and a cushioned window seat.
  group(-2.409, 0, -0.719, pi, () => {
    handhold('window seat', point(0, 0, 0), point(1, 0, 0), 3.642, 0.671, 0.524, false, -0.802);
    for (let x of [-1.797, -0.301, 0.727, 1.799]) wall(x, 0.245, 0, 0.044, 0.49, 0.635, wood, 'wood');
    box(0, 0.245, -0.301, 3.622, 0.49, 0.042, wood, 'wood');
    for (let y of [0.051, 0.503]) wall(0, y, 0, 3.642, 0.042, 0.671, wood, 'wood');
    books(
      [3, 40, 65, 18, 9, 13, 4, 2, 1, 89, 56, 73, 70, 24, 22, 95, 26, 13, 25, 29, 31, 10, 58, 17, 33, 19],
      -1.637,
      0.073,
      0.231,
    );
    stack([56, 74, 23], -0.592, 0.073, 0.087, 0.039, 1.179);
    books([20, 6, 62, 74, 3, 60, 31, 55, 54, 29], -0.222, 0.073, 0.214, 0.49, 0.269);
    box(0.425, 0.182, 0.059, 0.313, 0.221, 0.321, 0xbf9266);
    group(-1.261, 0.524, 0, -0.04, birthday);
    group(0.941, 0.524, 0, 0.077, () => {
      add('cushion', 0, 0.068, 0, 1.514, 0.131, 0.646, 0xc6933b, 'velvet');
      add('cushion', 0.418, 0.341, -0.107, 0.596, 0.506, 0.214, c, 'pinetwill', -0.18, -0.16, 0.198);
      add('cushion', 0.038, 0.291, -0.112, 0.516, 0.433, 0.217, 0xf5dca1, 'velvet', -0.43, 0.028, -0.144);
    });
    keepsake('asha', -0.51, 0.525, 0.043, -0.057);
  });
  carpet(1, 0.055, -3.824, 4.346, 2.312, -0.041);
  armchair(-1.887, -3.822, 2.496, 0x2d6059, true);
  standardLamp(-2.463, -2.9, 1.406);
  stack([6, 20, 13, 39, 36, 50, 46], -2.594, 0.001, -3.699, -0.17, 1.136);
  // Family photos and the ladder folded into the narrow end of the room.
  for (let j = 0; j < 3; j++)
    framed(
      [9, 12, 14][j],
      3.157 + j * 0.574,
      1.844 + (j === 1 ? 0.083 : 0),
      -2.562,
      0.449,
      0,
      wood,
      [0.032, -0.021, 0.011][j],
    );
  framed(10, 3.78, 1.731, -2.786, 0.918, pi, bronze);
  for (let j = 0; j < 2; j++) framed([11, 14][j], -4.799, 2.029, -4.49 + 0.738 * j, 0.594, half);
  group(1.139, 0, -5.109, -0.18, () => {
    for (let s of [-1, 1]) {
      const x = s * 0.233;
      line(x, 0.009, 0.133, x, 1.675, -0.112, 0.026, ash);
      line(x, 0.009, 0.066, x, 1.193, -0.051, 0.024, wood);
      ball(x, 1.205, -0.051, 0.063, 0.062, 0.067, bronze);
    }
    for (let j = 0; j < 5; j++)
      box(0, 0.219 + j * 0.259, 0.092 - 0.036 * j, 0.466, 0.043, 0.137, ash, 'wood', 0, -0.15);
  });
}
export function supper() {
  tea();
  group(-2.149, 0.899, -5.923, 0.24, () => {
    ball(0, 0.083, 0, 0.227, 0.176, 0.211, 0x934023, 'white', 'porcelain');
    pole(0, 0.167, 0, 0.073, 0.013, bronze);
    ball(0, 0.19, 0, 0.049, 0.037, 0.049, dark);
    ring(0, 0.151, 0, 0.114, 0.009, dark);
    line(0.082, 0.056, 0, 0.161, 0.177, 0, 0.031, bronze, 'twig');
  });
}
export function gouge() {
  const x = 0.505;
  pole(x, 0.00052, 0, 0.028, 0.001, 0x754728);
  ring(x, 0.0009, 0, 0.021, 0.0019, 0xe6af69, pi / 2);
  pole(x, 0.0012, 0, 0.015, 0.001, 0x32180d);
  for (let j = 0; j < 5; j++)
    line(
      x - 0.019 - 0.002 * j,
      0.0014,
      -0.016 + j * 0.0067,
      x - 0.038 - 0.003 * sin(j * 2),
      0.0014,
      -0.021 + j * 0.006,
      0.00079,
      0x815430,
      'twig',
    );
}
