import { hand } from '../handwriting.js';
// Iris hangs the five impressions to dry above the paint box. Dee
// takes the same walk with a camera and sees five quite different things.
import * as T from 'three';
import {
  add,
  box,
  ball,
  wall,
  ring,
  pole,
  plane,
  solid,
  group,
  pi,
  line,
  animateParts,
  shapes,
  canvas,
  point,
} from '../render.js';
import { variation } from '../street-trees.js';
import { ink, flat, paperOnWall, photograph, framed, ellipse, stains } from '../printshop.js';
import { handhold } from '../perches.js';
import { armchair, carpet, wallBooks, stack, standardLamp } from './interiors.js';
import { pencil, envelope, cup, jot } from './post.js';
import { eased } from '../edges.js';
const half = pi / 2,
  tau = pi * 2,
  { sin, cos } = Math;
const wood = 0x60321e,
  red = 0xa22c1c,
  brass = 0xbb8444,
  iron = 0x232627,
  green = 0x365c39,
  oak = 0xe1aa6f,
  white = 0xf2dfbd,
  steel = 0xbdbdaf;
function edition(i, x, y, z, w) {
  const key = 'edition-' + i;
  canvas(
    key,
    388,
    83,
    (c, W, H) => {
      c.fillStyle = '#ede4ce';
      c.fillRect(0, 0, W, H);
      ink(c, '#514c43', hand('iris', 23, 'pencil'), '2 / 5', 9, 47, 56);
      ink(
        c,
        '#393c36',
        hand('iris', 23, 'pencil'),
        ['Last Show', 'North River', 'Soho', 'Stars', 'Garment'][i],
        90,
        48,
        153,
      );
      c.rotate(-0.043);
      ink(c, '#4b4c41', hand('iris', 25, 'pencil'), 'I. Mora', 260, 64, 119);
    },
    false,
    29900,
  );
  box(x, y, z, w, 0.001 + w * 1.28, 0.003, 0xede3c6);
  plane(x, y + 0.014, z + 0.0019, w * 0.923, 1.099 * w, 0xf0e2cc, 'print' + i, 0, 0, 0, 'sign');
  plane(x, y - w * 0.54, z + 0.002, w, w * 0.196, 0xffffff, key, 0, 0, 0, 'sign');
}
function back(w, h, i) {
  // Each corner has a mitre, a diagonal key in each direction, and
  // two staples driven across the folded canvas.
  wall(0, h / 2, 0, w, h, 0.026, i ? 0xd8bc8d : 0xd4bd99, 'pinetwill');
  for (let s of [-1, 1]) {
    box((w * 0.5 - 0.036) * s, h * 0.5, 0.027, 0.051, h, 0.034, oak, 'wood');
    box(0, h * 0.5 + (h * 0.5 - 0.033) * s, 0.027, w - 0.069, 0.047, 0.034, oak, 'wood');
    for (let j = 0; j < 9; j++) {
      let a = ((j - 4) * (w - 0.074)) / 8,
        b = h * 0.5 + (h * 0.5 - 0.018) * s;
      box(a, b, 0.0449, 0.014, 0.002, 0.0013, steel);
      for (let k of [-1, 1]) box(a + k * 0.007, b, 0.044, 0.002, 0.0024, 0.0021, steel);
    }
    for (let k of [-1, 1]) {
      let x = s * (w * 0.5 - 0.061),
        y = h * 0.5 + k * (h * 0.5 - 0.062);
      box(x, y, 0.032, 0.097, 0.017, 0.014, wood, 'wood', 0, 0, s * k * 0.796);
      box(x - s * 0.015, y - k * 0.009, 0.039, 0.052, 0.016, 0.009, 0x905738, 'wood', 0, 0, -0.82 * s * k);
    }
  }
  for (let s of [-1, 1]) line(0, h * 0.791, 0.04, s * (w * 0.5 - 0.031), h * 0.608, 0.041, 0.0016, 0x6a6858);
  paperOnWall(
    'irisBack' + i,
    [
      'Taxi at 3:55     /     Eighth Ave.         I. M.     26',
      'WAITING FOR EVA      •     LIGHT STUDY    2',
    ][i],
    0,
    0.033,
    0.045,
    0.613 * w,
    0.029,
    '#d3a96e',
    '#413329',
    'hand:iris:pencil',
  );
}
export function iris() {
  group(-4.696, 0.0002, -1.402, half, () => {
    group(-0.223, 0, 0, -0.031, () => back(0.89, 1.141, 1), 1, -0.072);
    group(0.134, 0, 0.156, 0.042, () => back(0.766, 0.641, 0), 1, -0.154);
    // Cadmium lake with a dry edge and one bristle from the mop.
    const r = variation(712);
    for (let j = 0; j < 56; j++) {
      let t = j * 0.119,
        R = r(0.024, 0.047);
      ball(-0.011 + R * cos(t), 0.00032, 0.317 + 0.53 * R * sin(t), 0.015, 0.00087, 0.007, 0x6d1f0b);
    }
    add('ball', 0, 0.0007, 0.317, 0.087, 0.0021, 0.041, 0xb31f0c, 'white', 0, 0.043, 0, 'porcelain');
    line(-0.04, 0.0021, 0.297, 0.039, 0.0022, 0.316, 0.00033, 0xe8b86c);
    for (let i = 0; i < 15; i++)
      ball(
        0.038 + 0.079 * sin(i * 2.236),
        0.00066,
        0.348 - 0.071 * cos(i * 2.322),
        0.005,
        0.0012,
        0.006,
        i % 2 ? 0xbd290e : 0xa87629,
      );
  });
  group(-4.617, 0, -2.303, half, () => {
    for (let j = 0; j < 6; j++) {
      let X = -1.982 + j * 0.668;
      line(X, 2.309 + 0.02 * X * X, 0, X + 0.668, 2.309 + 0.02 * (X + 0.668) ** 2, 0, 0.0045, 0x87613a);
    }
    for (let i = 0; i < 5; i++) {
      let x = -1.519 + i * 0.709,
        y = 2.31 + 0.02 * x * x;
      group(x, y, 0, 0, () => {
        edition(i, 0, -0.293, 0, 0.439);
        for (let s of [-1, 1]) {
          box(s * 0.154, -0.013, 0.013, 0.017, 0.079, 0.02, oak, 'wood', 0, 0, 0.117 * s);
          box(s * 0.154, -0.013, -0.013, 0.017, 0.079, 0.02, oak, 'wood');
          line(s * 0.154 - 0.011, -0.011, 0, s * 0.154 + 0.011, -0.011, 0, 0.006, iron);
        }
      });
    }
  });
  // Paint spattered drop cloth around the easel.
  canvas(
    'irisFloor',
    418,
    668,
    (c, w, h) => {
      const r = variation(38521);
      c.fillStyle = '#ac956f';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        c.fillStyle = '#57412f50';
        c.fillRect(0, i * h * 0.33 + 11, w, 4);
        c.fillStyle = '#fceaae38';
        c.fillRect(0, i * h * 0.33 + 15, w, 5);
      }
      const inks = ['#802f23', '#2a4741', '#f8ecce', '#ba7d22', '#193547', '#6d3659'];
      for (let j = 0; j < 93; j++) {
        let x = r(40, 395),
          y = r(85, 574);
        for (let i = 0; i < 25; i++)
          ellipse(
            c,
            x + r(-47, 47),
            y + r(-31, 31),
            r(0.2, 5),
            r(0.3, 4),
            inks[j % 6] + (i % 2 ? 'bc' : '5f'),
            i,
          );
      }
      stains(c, r, 21911, w, h);
    },
    false,
    119000,
  );
  plane(-3.794, 0.002, -3.552, 1.92, 2.263, 0xffffff, 'irisFloor', -0.014, -half);
  group(-1.582, 0, -3.888, -0.016, () => {
    wall(0, 0.258, -0.171, 1.351, 0.507, 0.469, 0x518281, 'wood');
    for (let i = 0; i < 6; i++) {
      let y = 0.051 + i * 0.083;
      box(0, y, 0.077, 1.333, 0.074, 0.023, i % 2 ? 0x396763 : 0x47675c);
      for (let k of [-1, 1]) box(k * 0.411, y, 0.097, 0.137, 0.019, 0.024, brass);
    }
    handhold('print drawer', point(0, 0, -0.126), point(1, 0, -0.126), 1.461, 0.622, 0.574, false, 0.358);
    wall(0, 0.544, -0.126, 1.461, 0.06, 0.622, wood, 'wood');
    box(-0.409, 0.585, -0.114, 0.44, 0.019, 0.399, 0x543326, 'wood', 0.079);
    // This is the carved block, hence the backwards lettering.
    plane(-0.409, 0.596, -0.114, -0.274, 0.358, 0xbc9372, 'print2', 0.079, -half);
    box(0.124, 0.589, -0.122, 0.478, 0.029, 0.463, 0x263340);
    for (let i = 0; i < 7; i++)
      ball(
        0.104 + i * 0.019,
        0.605,
        -0.138,
        0.245,
        0.005,
        0.345,
        i % 3 ? 0x34233c : 0x282430,
        'white',
        'porcelain',
      );
    line(0.047, 0.654, -0.088, 0.234, 0.654, -0.088, 0.046, iron);
    for (let x of [0.04, 0.243]) {
      line(x, 0.654, -0.088, x, 0.69, 0.013, 0.005, steel);
      line(x, 0.689, 0.013, 0.141, 0.689, 0.013, 0.008, steel);
    }
    line(0.141, 0.689, 0.013, 0.141, 0.719, 0.17, 0.023, 0xa43f26);
    for (let i = 0; i < 4; i++) {
      pole(0.516, 0.603 + 0.057 * i, -0.137, 0.085, 0.055, [red, green, oak, steel][i]);
      ring(0.516, 0.63 + 0.057 * i, -0.137, 0.083, 0.006, iron, half);
    }
  });
  armchair(1.184, -3.941, 0.516, 0xa15634, true);
  standardLamp(0.439, -4.278, 1.694, 0xe4c97a);
  group(4.628, 0, -3.781, -half, () => {
    wallBooks(0, 1.233, 0, 1.261, [12, 16, 9, 25, 78, 72, 29, 44, 83, 38, 92, 3]);
    framed(14, 0, 2.08, -0.146, 0.738);
  });
}
function seedling(x, z, scale, n) {
  const r = variation(384 + n);
  group(
    x,
    0,
    z,
    0.073 * n,
    () => {
      const pot = n === 1 ? 0xa04d30 : 0xac6544;
      pole(0, 0.013, 0, 0.147, 0.026, pot);
      pole(0, 0.019, 0, 0.132, 0.009, 0x817464, 'white', 'porcelain');
      ring(0, 0.024, 0, 0.139, 0.009, pot, half);
      add('cap', 0, 0.152, 0, 0.276, 0.257, 0.276, pot, 'white', pi, 0, 0, 'lit');
      pole(0, 0.257, 0, 0.151, 0.039, pot);
      ring(0, 0.273, 0, 0.145, 0.006, 0xe28358, half);
      pole(0, 0.267, 0, 0.133, 0.019, 0x493329);
      for (let j = 0; j < 80; j++) {
        let a = r(0, tau),
          t = r(0.033, 0.128);
        ball(t * cos(a), 0.278, t * sin(a), 0.013, 0.009, 0.012, j % 4 ? 0x563625 : 0xe0d5bf);
      }
      for (let j = 0; j < 68; j++) {
        let a = 0.12 * j,
          y = 0.047 + 0.004 * sin(4 * a) + r(-0.009, 0.021),
          rad = 0.089 + 0.196 * (y - 0.02);
        ball(
          rad * sin(a),
          y,
          rad * cos(a),
          r(0.004, 0.031),
          r(0.003, 0.019),
          r(0.007, 0.016),
          j % 3 ? 0xd6bb96 : 0x97614c,
        );
      }
      // A young avocado from a glass of water, still tied to a pencil.
      line(0, 0.278, 0, 0.017, 0.823, 0.021, 0.005, green, 'twig');
      line(0.031, 0.28, -0.001, 0.034, 0.695, 0.005, 0.004, 0xd7ac32);
      ring(0.018, 0.524, 0.005, 0.022, 0.0023, 0xbd9872, half);
      for (let i = 0; i < 12; i++) {
        let t = i / 12,
          a = i * 2.403 + n,
          d = 0.192 - 0.11 * t;
        let u = cos(a) * d,
          v = sin(a) * d,
          y = 0.486 + t * 0.282;
        line(0.01, y, 0.01, u, y + 0.077, v, 0.0035, green, 'twig');
        add(
          'blade',
          u,
          y + 0.076,
          v,
          0.107,
          0.234,
          0.121,
          i % 2 ? 0x718640 : 0x3c6533,
          'white',
          0.897,
          a,
          -0.196,
        );
      }
      box(0.071, 0.364, 0.064, 0.074, 0.164, 0.006, 0xe6ddc6, 'white', 0, 0.174);
      paperOnWall(
        'potId' + n,
        ['A', 'B', 'C'][n] + '   /   17',
        0.071,
        0.402,
        0.075,
        0.066,
        0.041,
        '#f4e4cc',
        '#1c311f',
        'Courier',
      );
      // One gnat rises off the water when the last ray passes the rim.
      animateParts(
        0,
        0.065,
        0.147,
        (m, t) =>
          m.makeTranslation(0.016 * cos(6.644 * t), 0.039 + 0.039 * sin(t * 3.41), 0.017 * cos(4.331 * t)),
        () => {
          ball(0, 0.065, 0.147, 0.002, 0.0023, 0.005, iron);
          for (let s of [-1, 1]) {
            add('ball', 0.002 * s, 0.066, 0.145, 0.0023, 0.0004, 0.0046, 0xcfd1c5, 'white', 0, 0.736 * s);
            for (let i = 0; i < 3; i++)
              line(0, 0.065, 0.146, 0.003 * s, 0.062, 0.144 + i * 0.002, 0.00021, iron);
          }
        },
        3,
      );
    },
    scale,
  );
}
export function fern() {
  seedling(2.291, -1.38, 0.975, 1);
  seedling(2.516, -0.999, 1.351, 0);
  seedling(1.744, -1.11, 0.674, 2);
  const r = variation(18764);
  for (let j = 0; j < 69; j++) {
    let t = r(0, 0.137),
      a = r(0, tau),
      x = 2.086 + cos(a) * t,
      z = -1.477 + sin(a) * t;
    add(
      'pebble',
      x,
      0.0012,
      z,
      r(0.002, 0.009),
      r(0.002, 0.004),
      r(0.003, 0.009),
      j % 4 ? 0x382718 : 0xffeed0,
    );
  }
  // Fern's drawing of a bench, the view from the window above.
  jot(
    'bench42',
    -2.217,
    0.784,
    -4.893,
    0.298,
    0.047,
    'spiral',
    'Platanus x acerifolia, Hudson at Perry|wk 8 — bark off on the south side|bench, 7:40 a.m.: the same man, one pigeon',
    {
      who: 'fern',
      pen: 'brown',
      draw: (c, w, h, writing) => {
        if (!writing) return;
        // The bench and the bird, from the window above, in a few strokes.
        c.lineWidth = 2.5;
        for (let i = 0; i < 4; i++) c.strokeRect(150, 250 + i * 17, 330, 11);
        c.beginPath();
        c.ellipse(260, 236, 44, 30, 0, 0, 7);
        c.moveTo(410, 336);
        c.ellipse(400, 336, 13, 9, 0.3, 0, 7);
        c.moveTo(414, 330);
        c.arc(412, 326, 6, 0, 7);
        c.stroke();
      },
    },
  );
  group(-4.648, 0, -4.661, half, () => {
    wallBooks(0, 1.688, 0, 1.676, [28, 16, 33, 14, 74, 75, 12, 51, 87, 68, 33, 26, 88, 92, 11, 7, 31]);
    framed(9, 0, 2.368, -0.14, 0.537);
  });
}
export function darkroom() {
  // A blackout shade on the exposed end of the block.
  for (let i = 0; i < 18; i++)
    pole(4.742, 0.996, -3.036 - 0.123 * i, 0.093, 1.968, i % 2 ? 0x371d19 : 0x271616);
  wall(4.77, 1.462, -4.085, 0.046, 2.89, 2.3, 0x331718);
  for (let i = 0; i < 18; i++)
    pole(4.742, 2.391, -3.036 - 0.123 * i, 0.093, 0.861, i % 2 ? 0x371d19 : 0x271616);

  // Five-second exposures along a strip, printed from the same negative
  // as the picture in the tray under the enlarger.
  group(2.895, 0.00082, -4.272, -0.19, () => {
    box(0, 0.001, 0, 0.334, 0.0017, 0.188, white);
    for (let j = 0; j < 6; j++) {
      plane(-0.129 + 0.052 * j, 0.00194, 0, 0.0513, 0.145, j + 1, 'neighbours', 0, -half, 0, 'teststrip');
      flat(
        'exposure' + j,
        '' + (5 * j + 5),
        -0.133 + j * 0.052,
        0.00204,
        0.082,
        0.037,
        0.013,
        '#ebe1c4',
        '#343124',
        'Courier',
      );
    }
  });
  const r = variation(9481);
  ring(2.908, 0.00061, -4.547, 0.021, 0.00064, 0xe7deca, half);
  for (let i = 0; i < 159; i++) {
    let a = r(0, tau),
      d = r(0.018, 0.024);
    box(
      2.908 + sin(a) * d,
      0.00057,
      -4.547 + cos(a) * d,
      r(0.00072, 0.0021),
      r(0.00066, 0.002),
      0.0012,
      0xf9f1dc,
      'white',
      a,
      0.128 * cos(a),
      0,
      'metal',
    );
  }
  handhold(
    'developing trays',
    point(3.671, 0, -4.936),
    point(4.671, 0, -4.936),
    1.94,
    0.661,
    0.901,
    false,
    0.019,
  );
  // Enlarger, bellows, easel and focus crank. The head is adjustable.
  group(4.402, 0, -3.856, -half, () => {
    wall(0, 0.824, 0, 1.074, 0.062, 0.616, wood, 'wood');
    for (let i of [-1, 1]) for (let j of [-1, 1]) pole(0.457 * i, 0.401, 0.247 * j, 0.028, 0.802, iron);
    handhold('enlarger', point(0, 0, 0), point(1, 0, 0), 1.074, 0.616, 0.855, false, -0.352);
    box(0.104, 0.881, 0.012, 0.523, 0.052, 0.397, iron);
    box(0.104, 0.912, 0.032, 0.367, 0.009, 0.336, white);
    photograph(7, 0.104, 0.918, 0.023, 0.227, 0.046, -half);
    for (let i of [-1, 1]) box(0.104 + 0.134 * i, 0.931, 0.032, 0.015, 0.019, 0.329, brass);
    pole(0.104, 1.476, -0.178, 0.027, 1.181, steel);
    for (let i = 0; i < 49; i++) box(0.132, 1.17 + i * 0.0154, -0.173, 0.01, 0.003, 0.024, iron);
    line(0.104, 1.723, -0.178, 0.104, 1.723, 0.076, 0.062, iron);
    pole(0.104, 1.778, 0.041, 0.131, 0.236, 0x484641);
    add('cap', 0.104, 1.934, 0.041, 0.267, 0.102, 0.267, iron);
    pole(0.104, 2.011, 0.041, 0.062, 0.095, iron);
    paperOnWall('omega', 'OMEGA|D-II', 0.104, 1.784, 0.174, 0.138, 0.085, '#171519', '#ecdfc4', 'Georgia');
    box(0.104, 1.641, 0.053, 0.324, 0.022, 0.263, steel);
    for (let j = 0; j < 9; j++)
      box(0.104, 1.633 - j * 0.021, 0.053, 0.235 - 0.01 * j, 0.026, 0.21 - 0.01 * j, j % 2 ? 0x34302c : iron);
    pole(0.104, 1.431, 0.053, 0.067, 0.094, iron);
    for (let j = 0; j < 5; j++) ring(0.104, 1.406 + j * 0.008, 0.053, 0.067, 0.002, steel, half);
    line(0.209, 1.682, -0.012, 0.338, 1.682, -0.012, 0.014, iron);
    line(0.338, 1.682, -0.012, 0.357, 1.682, -0.012, 0.063, steel);
    // Printing notes on the negative sleeve's envelope.
    jot(
      'contact4',
      -0.327,
      0.855,
      0.078,
      0.23,
      0.02,
      'kraft',
      'Roll 27  Tri-X at 400, D-76 1:1, 9 1/2 min|fr. 7: 8x10, grade 3, 14 sec, hold back elbow 3|fr. 12: grade 2 1/2, burn sky 6|Gia: 2 of fr. 7, 5x7',
      { who: 'dee', pen: 'pencil', head: 'NEGATIVES|do not bend' },
    );
  });
  for (let j = 0; j < 3; j++) {
    let x = 3.163 + j * 0.519;
    for (let s of [-1, 1]) {
      box(x + s * 0.199, 0.977, -4.896, 0.016, 0.059, 0.377, 0x484b54);
      box(x, 0.977, -4.896 + s * 0.18, 0.414, 0.059, 0.017, 0x484b54);
      box(x + s * 0.127, 0.984, -4.711, 0.083, 0.013, 0.076, j ? white : red, 'white', s * 0.177);
    }
  }
  group(-3.739, 0, -4.172, pi, () => {
    wallBooks(0, 1.236, -0.367, 1.296, [43, 42, 48, 40, 5, 18, 94, 65, 67, 87, 93, 16, 44]);
  });
}
export function proofMail(n, s) {
  if (n === 5) {
    jot(
      'field41',
      0.494,
      0.802,
      0.144,
      0.244,
      -0.107,
      'graph',
      'No. 41   Ginkgo biloba (male), tree pit|Hudson St. north of Perry, Oct. 27|leaves 60% gold, all down by Fri.?|in the gutter by the pit: a little brass boat',
      {
        who: 'fern',
        pen: 'brown',
        loose: 1.2,
        draw: (c, w, h, writing) => {
          if (!writing) return;
          c.globalAlpha = 0.7;
          c.beginPath();
          c.moveTo(300, 420);
          c.lineTo(330, 350);
          c.quadraticCurveTo(220, 305, 280, 280);
          c.lineTo(340, 272);
          c.lineTo(345, 304);
          c.lineTo(357, 272);
          c.quadraticCurveTo(470, 294, 390, 325);
          c.lineTo(330, 351);
          c.fill();
          c.globalAlpha = 1;
        },
      },
    );
    return true;
  }
  if (n === 13) {
    jot(
      'exposures',
      0.485,
      0.803,
      0.174,
      0.226,
      0.09,
      'kraft',
      'G. Bose: Sunday at the river|roll 27, frame 7. Two 5x7, matte|one to Mrs. Ortiz, Lenox Ave.|paid $12',
      { who: 'gia', pen: 'blue', head: 'PRINT ORDER|D. Ruiz, 50 Hudson, 4th fl.' },
    );
    return true;
  }
}
