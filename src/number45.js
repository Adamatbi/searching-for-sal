import {
  animateParts,
  canvas,
  wall,
  point,
  group,
  plane,
  box,
  pi,
  add,
  pole,
  solid,
  ring,
  line,
  ball,
} from './render.js';
import { profiledSurface } from './contact.js';
import { terrain } from './perches.js';
import { cream, brass, iron } from './block.js';
import { flat, paperOnWall as sign, plate } from './printshop.js';
// 45 Hudson, as built by its tenants. Widths are generous so a
// seven-centimetre visitor can turn on each half-landing.
const rise = 0.208,
  treads = 16,
  lip = 0.0035,
  walnut = 0x633622,
  teal = 0x376969,
  red = 0xa52e2a;
const storey = (j) => lip + j * rise;
function stairs() {
  terrain(point(0, 0, 0), point(1, 0, 0), 1.5, 0.648, (x, z, last, h) => {
    if (h > 0.071 || last > 0.867) return NaN;
    // Two flights share a landing but never the same run. Choose the
    // stair below the feet when approaching a landing from either end.
    const landing = Math.max(0, Math.min(3, Math.round((last - lip) / rise)));
    if (landing === 1 && Math.abs(x + 0.314) < 0.273 && Math.abs(z - 0.065) < 0.122) return storey(1) + 0.006;
    // Tape spans the first and last nosings, on a continuous slope.
    if (Math.abs(x - 0.477) < 0.008 && last < storey(1.46) && z >= -0.178 && z <= 0.20025)
      return storey(Math.min(1, (0.20025 - z) / 0.356)) + 0.00044;
    if (x <= 0.39 || Math.abs(z) > 0.178) return storey(landing);
    const lane = x > 0.564 ? 1 : 0;
    const part = (0.178 + (lane ? z : -z)) / 0.356;
    const t = Math.min(1, Math.ceil(part * treads) / treads);
    if (lane === 0) return storey((last > storey(1.51) ? 2 : 0) + t);
    if (last < storey(0.5) || last > storey(2.5)) return storey(landing);
    return storey(1 + t);
  });
  const run = Math.hypot(rise, 0.356);
  canvas('clothMeasure', 72, 1760, (c, w, h) => {
    c.fillStyle = '#ffe786';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#291d17';
    c.textAlign = 'center';
    c.font = 'bold 32px Georgia';
    for (let i = 0; i <= 132; i++) {
      const y = h - (i * 0.0254 * h) / (8 * run),
        size = i % 2 ? 7 : i % 4 ? 14 : i % 8 ? 19 : 30;
      c.fillRect(0, y, size, 2);
      if (i % 8 === 0) c.fillText(i / 8, 43, y - 11);
    }
  });
  group(
    0.477,
    lip + rise * 0.5,
    0.02225,
    0,
    () => {
      box(0, 0.00016, 0, 0.016, 0.00034, run, 0xf2b645);
      plane(0, 0.0004, 0, 0.016, run, 0xffffff, 'clothMeasure', 0, -pi / 2);
    },
    1,
    Math.atan2(rise, 0.356),
  );
  box(0.477, storey(1) + 0.00028, -0.172, 0.016, 0.00055, 0.032, brass);
  for (let j = 0; j < 4; j++) {
    const y = storey(j),
      paint = [0x337a7c, 0xd5a466, 0xf5daba, 0x92bbad][j];
    lamp(y, j);
    box(-0.181, y - 0.005, 0, 1.14, 0.01, 0.648, 0xc3986e, 'wood');
    for (let s of [-1, 1]) box(0.567, y - 0.005, s * 0.251, 0.357, 0.01, 0.146, 0x966546, 'wood');
    if (j === 0 || j === 3) box(0.651, y - 0.005, 0, 0.174, 0.01, 0.357, walnut, 'wood');
    if (j < 3)
      for (let k = 0; k < treads; k++) {
        const z = (j % 2 ? 1 : -1) * (((k + 0.5) * 0.356) / treads - 0.178);
        box(
          j % 2 ? 0.651 : 0.477,
          y + ((k + 0.5) * rise) / treads,
          z,
          0.174,
          rise / treads,
          0.356 / treads,
          0x946334,
          'wood',
        );
        box(j % 2 ? 0.651 : 0.477, y + ((k + 1) * rise) / treads - 0.001, z, 0.174, 0.002, 0.024, 0xecd1a1);
      }
    for (let s of [-1, 1]) {
      wall(0.748 * s, y + 0.101, 0, 0.014, rise, 0.641, paint);
      box(0.738 * s, y + 0.072, 0, 0.009, 0.008, 0.641, cream);
    }
    wall(0, y + 0.102, -0.319, 1.5, 0.21, 0.012, paint);
    // Stair screen, open at the end where that flight discharges.
    const doorSide = j % 2 ? -1 : 1;
    wall(0.389, y + 0.098, -doorSide * 0.072, 0.011, 0.203, 0.498, cream);
    wall(0.389, y + 0.17, doorSide * 0.25, 0.009, 0.076, 0.141, cream);
    if (j < 3) {
      wall(0.566, y + 0.101, 0, 0.007, 0.206, 0.354, 0xc49f74);
    }
    sign(
      'tiny-stair' + j,
      ['STORE', '2', '3', '4'][j],
      0.466,
      y + 0.099,
      -0.312,
      0.061,
      0.027,
      '#354f43',
      '#ffffda',
    );
    for (let k = 0; k < 4; k++) {
      let X = -0.611 + 0.279 * k;
      box(X, y + 0.111, -0.311, 0.139, 0.148, 0.011, cream);
      box(X, y + 0.114, -0.303, 0.121, 0.125, 0.005, 0xd68b52, 'white', 0, 0, 0, 'glow');
      for (let b of [-1, 0, 1]) box(X + 0.061 * b, y + 0.114, -0.299, 0.004, 0.131, 0.005, teal);
      box(X, y + 0.109, -0.298, 0.13, 0.005, 0.005, teal);
    }
    // Two walls of the front are swung out. Visitors walk in through
    // the small opening below the striped awning.
    if (j > 0) {
      wall(-0.185, y + 0.021, 0.318, 1.126, 0.047, 0.014, paint);
      box(-0.179, y + 0.047, 0.32, 1.169, 0.006, 0.024, cream);
    } else {
      for (let s of [-1, 1]) {
        wall(-0.176 + 0.322 * s, y + 0.077, 0.316, 0.465, 0.156, 0.016, teal);
        box(-0.176 + 0.321 * s, y + 0.099, 0.325, 0.411, 0.084, 0.003, 0xfaba7f, 'white', 0, 0, 0, 'glow');
        for (let k = -1; k <= 1; k++)
          box(-0.176 + 0.321 * s + k * 0.108, y + 0.099, 0.33, 0.008, 0.093, 0.004, teal);
      }
      wall(-0.176, y + 0.182, 0.316, 1.127, 0.049, 0.016, teal);
      sign(
        'miniToy',
        'TINY TOWN    /    No. 45',
        -0.176,
        y + 0.181,
        0.327,
        0.621,
        0.039,
        '#932d23',
        '#f5dda0',
      );
      for (let k = -8; k <= 8; k++)
        box(
          -0.174 + k * 0.066,
          y + 0.153,
          0.352,
          0.066,
          0.005,
          0.071,
          k % 2 ? cream : red,
          'white',
          0,
          0.321,
        );
    }
  }
  wall(0, storey(4), 0, 1.56, 0.026, 0.677, teal);
  for (let y of [0.837, 0.867]) box(0, y, 0.334, 1.611, 0.021, 0.045, cream);
  for (let i = -10; i <= 10; i++) box(i * 0.074, 0.852, 0.339, 0.037, 0.032, 0.036, walnut);
}
function parlor(copyCounter) {
  // Copy the checkout down to the mechanical buttons and dolls.
  group(-0.057, 0, 0.242, 0.271, copyCounter, 0.05);
  solid(-0.0586, 0.018, 0.053, 0.066, 0.036, 0.044);
  group(0.104, 0, -0.016, 0, wheel);
  group(-0.254, 0, -0.154, 0, innerShop);
  group(-0.571, 0, 0.096, 0, () => {
    wall(0, 0.022, 0, 0.111, 0.044, 0.049, red);
    for (let j = 0; j < 3; j++) {
      let x = (j - 1) * 0.035;
      wall(x, 0.063, 0, 0.033, 0.039, 0.017, [teal, red, brass][j]);
      plate('games', j, x, 0.063, 0.0086, 0.031, 0.037);
    }
  });
  // A red chair and a blue one. A small boat on the bench is
  // the 1:20 version of the one Frances takes to the pond.
  for (let s of [-1, 1]) {
    wall(-0.267 + s * 0.241, 0.029, -0.171, 0.148, 0.046, 0.103, s < 0 ? red : teal);
    box(-0.267 + s * 0.241, 0.073, -0.217, 0.149, 0.064, 0.028, cream);
  }
  wall(0.205, 0.045, -0.171, 0.164, 0.089, 0.081, walnut, 'wood');
  add('ball', 0.197, 0.101, -0.172, 0.114, 0.029, 0.03, red);
  pole(0.197, 0.135, -0.172, 0.002, 0.074, cream);
  box(0.177, 0.138, -0.172, 0.038, 0.049, 0.002, cream);
  flat(
    'smallReceipt',
    'MONDAY  /  F.B.',
    0.137,
    0.091,
    -0.142,
    0.061,
    0.027,
    '#eee0c4',
    '#22575c',
    'Arial',
    0.11,
  );
}
function pin(x, y, z, r, h, tint) {
  pole(x, y, z, r, h, tint);
  solid(x, y, z, r * 2, h, r * 2);
}
function wheel() {
  // The same gear ratio as upstairs in the human-sized shop. Each
  // car hangs from its own pin and stays upright through the turn.
  const hub = 0.049,
    r = 0.039;
  wall(0, 0.004, 0, 0.087, 0.008, 0.036, teal);
  solid(0, 0.004, 0, 0.091, 0.008, 0.041);
  solid(0, 0.049, 0, 0.081, 0.086, 0.024);
  for (let s of [-1, 1]) {
    for (let b of [-1, 1]) line(0.026 * b, 0.006, 0.016 * s, 0, hub, 0.016 * s, 0.0019, teal);
    ring(0, hub, 0.011 * s, r, 0.0012, cream);
  }
  line(0, hub, -0.019, 0, hub, 0.019, 0.003, brass);
  for (let k = 0; k < 12; k++) {
    const t = (k * pi) / 6,
      x = r * Math.sin(t),
      y = r * Math.cos(t);
    animateParts(
      0,
      hub,
      0,
      (m, v) => m.makeRotationZ(-v * 0.21),
      () => {
        for (let s of [-1, 1]) line(0, hub, s * 0.011, x, hub + y, s * 0.011, 0.00072, brass);
        ball(x, hub + y, 0.012, 0.0034, 0.0034, 0.0027, 0xffce66, 'white', 'glow');
      },
      4,
    );
    animateParts(
      x,
      hub + y,
      0,
      (m, v) => m.makeTranslation(r * Math.sin(t + v * 0.21) - x, r * Math.cos(t + v * 0.21) - y, 0),
      () => {
        const paint = [red, cream, 0x468e82, 0xe4a432][k % 4];
        box(x, hub + y - 0.004, 0, 0.012, 0.0059, 0.017, paint);
        box(x, hub + y - 0.00086, 0, 0.0128, 0.0009, 0.0176, brass);
        line(x, hub + y, -0.012, x, hub + y, 0.012, 0.0008, iron);
      },
      4,
    );
  }
}
function innerShop() {
  for (let s of [-1, 1]) {
    wall(0.078 * s, 0.017, 0, 0.005, 0.034, 0.095, teal);
    solid(0.078 * s, 0.017, 0, 0.0082, 0.034, 0.096);
    wall(0.046 * s, 0.017, 0.043, 0.069, 0.034, 0.005, teal);
    const X = 0.046 * s;
    for (let face of [-1, 1]) {
      const z = 0.043 + 0.0028 * face;
      box(X, 0.015, z, 0.047, 0.017, 0.00045, 0xe3a460, 'white', 0, 0, 0, 'glow');
      box(X, 0.015, z + 0.00046 * face, 0.047, 0.0008, 0.0006, cream);
      for (let k of [-1, 0, 1]) box(X + 0.015 * k, 0.015, z + 0.00046 * face, 0.001, 0.017, 0.0006, cream);
    }
  }
  wall(0, 0.028, 0.043, 0.024, 0.012, 0.005, teal);
  wall(0, 0.017, -0.044, 0.157, 0.034, 0.003, teal);
  // A view through the back window. The pinprick in the next copy
  // has a four-poster silhouette, like the one in the top apartment.
  box(0, 0.015, -0.042, 0.045, 0.025, 0.00075, cream);
  box(0, 0.015, -0.0415, 0.042, 0.023, 0.00041, 0x353153);
  box(0.001, 0.011, -0.0402, 0.019, 0.015, 0.002, red);
  box(0.001, 0.019, -0.0402, 0.022, 0.002, 0.002, teal);
  box(-0.004, 0.0157, -0.039, 0.003, 0.003, 0.0007, 0xffc65f, 'white', 0, 0, 0, 'glow');
  for (let x of [-0.015, 0.015]) box(x, 0.015, -0.038, 0.0011, 0.024, 0.001, cream);
  sign('moreToys', 'TINY TOWN  /  45', 0, 0.028, 0.046, 0.083, 0.0046, '#932d23', '#ffe2b3');
  for (let i = -8; i <= 8; i++)
    box(0.00891 * i, 0.024, 0.049, 0.009, 0.00065, 0.011, i % 2 ? cream : red, 'white', 0, 0.321);
  for (let j = 1; j < 4; j++) {
    const y = 0.017 + j * 0.034;
    wall(0, y, 0, 0.161, 0.034, 0.091, j === 2 ? 0xaf6344 : 0xe6b37b);
    for (let k = -2; k <= 2; k++) {
      const x = 0.029 * k;
      box(x, y, 0.046, 0.019, 0.025, 0.002, cream);
      box(x, y, 0.047, 0.016, 0.022, 0.0015, 0xf7c97d, 'white', 0, 0, 0, 'glow');
      box(x, y, 0.048, 0.017, 0.001, 0.001, teal);
      box(x, y, 0.048, 0.001, 0.022, 0.001, teal);
      box(x, y - 0.012, 0.048, 0.022, 0.002, 0.004, cream);
    }
  }
  box(0, 0.139, 0, 0.178, 0.011, 0.102, teal);
  sign('oneMore', '45 HUDSON', 0, 0.139, 0.0513, 0.077, 0.0087, null, '#e9e1ba');
  wall(0.046, 0.004, -0.016, 0.037, 0.008, 0.017, walnut);
  for (let i = 0; i < 6; i++) {
    const x = 0.0325 + 0.0053 * i;
    box(x, 0.0107, -0.016, 0.005, 0.005, 0.006, [red, cream, teal][i % 3]);
    sign('ABC' + 'HUDSON'[i], 'HUDSON'[i], x, 0.0107, -0.0129, 0.0048, 0.0048, null, '#fff1ce');
  }
  wall(-0.048, 0.003, 0, 0.031, 0.006, 0.011, red);
  ring(-0.048, 0.017, 0, 0.012, 0.0007, brass);
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4,
      x = -0.048 + 0.012 * Math.cos(a),
      y = 0.017 + 0.012 * Math.sin(a);
    line(-0.048, 0.017, 0, x, y, 0, 0.00038, brass);
    ball(x, y, 0, 0.003, 0.003, 0.003, j % 2 ? cream : red);
  }
  line(-0.048, 0.006, 0, -0.048, 0.017, 0, 0.001, teal);
  pole(0, 0.03, 0, 0.00052, 0.008, iron);
  ball(0, 0.025, 0, 0.003, 0.004, 0.003, 0xffc768, 'white', 'glow');
}
function lamp(y, j) {
  const copper = 0xaf5426,
    x = [-0.115, -0.191, -0.251, -0.062][j];
  for (let s of [-1, 1]) {
    const u = x + s * 0.0025;
    box(-0.19, y + 0.012 + 0.004 * s, -0.311, 1.106, 0.0027, 0.001, copper, 'white', 0, 0, 0, 'metal');
    box(u, y + 0.101, -0.31, 0.0026, 0.18, 0.001, copper);
    box(u, y + 0.189, -0.157, 0.0022, 0.001, 0.312, copper);
    line(u, y + 0.19, 0, u, y + 0.156, 0, 0.00053, iron);
    line(u, y + 0.012 + 0.004 * s, -0.312, u, y + 0.012 + 0.004 * s, -0.308, 0.0014, brass);
    if (!j) line(-0.759, 0.009, -0.274 + 0.006 * s, -0.759, 0.813, -0.274 + 0.006 * s, 0.0019, copper);
  }
  pole(x, y + 0.158, 0, 0.006, 0.009, brass);
  add('cap', x, y + 0.151, 0, 0.047, 0.014, 0.047, j % 2 ? teal : red);
  ring(x, y + 0.144, 0, 0.0233, 0.0011, brass, pi / 2);
  ball(x, y + 0.144, 0, 0.004, 0.006, 0.004, 0xffdb91, 'white', 'glow');
}
function upstairs() {
  group(0, storey(1), 0, 0, () => {
    // Byrne's block and tackle and a line stretched across to the window.
    box(-0.314, 0.003, 0.065, 0.537, 0.006, 0.236, 0x547771);
    for (let s of [-1, 1]) pin(-0.326 + 0.244 * s, 0.104, 0.066, 0.003, 0.198, walnut);
    line(-0.571, 0.161, 0.066, -0.081, 0.161, 0.066, 0.0012, walnut);
    for (let k = 0; k < 3; k++)
      box(-0.474 + k * 0.118, 0.112, 0.066, 0.102, 0.094, 0.0012, [cream, teal, red][k]);
    wall(0.159, 0.036, -0.17, 0.239, 0.072, 0.118, walnut);
    box(0.146, 0.079, -0.17, 0.138, 0.013, 0.074, cream);
    pole(0.145, 0.102, -0.17, 0.005, 0.043, brass);
  });
  group(0, storey(2), 0, 0, () => {
    for (let y of [0.042, 0.131]) {
      wall(-0.517, y, -0.196, 0.317, 0.016, 0.159, walnut);
      box(-0.516, y + 0.013, -0.195, 0.311, 0.014, 0.156, y > 0.07 ? 0x92221d : teal);
      ball(-0.637, y + 0.024, -0.187, 0.061, 0.012, 0.102, cream);
    }
    for (let x of [-0.664, -0.363]) for (let z of [-0.264, -0.116]) pin(x, 0.084, z, 0.005, 0.167, cream);
    for (let k = 0; k < 7; k++) box(-0.403, 0.016 + k * 0.02, -0.11, 0.053, 0.004, 0.008, brass);
    for (let x of [-0.431, -0.375]) pin(x, 0.071, -0.11, 0.003, 0.147, brass);
    wall(-0.045, 0.038, -0.205, 0.171, 0.076, 0.117, teal);
    for (let j = 0; j < 3; j++) ball(-0.045, 0.014 + 0.022 * j, -0.145, 0.006, 0.006, 0.009, brass);
    sign('twinstiny', 'LOU    /    ROBIN', -0.507, 0.163, -0.115, 0.193, 0.034, '#9e4331', '#fbedbc');
  });
  group(0, storey(3), 0, 0, () => {
    wall(-0.302, 0.039, -0.153, 0.294, 0.078, 0.166, walnut);
    box(-0.225, 0.085, -0.154, 0.092, 0.014, 0.049, iron);
    box(-0.199, 0.107, -0.154, 0.034, 0.049, 0.036, iron);
    box(-0.232, 0.127, -0.154, 0.086, 0.026, 0.028, iron);
    pole(-0.265, 0.108, -0.154, 0.001, 0.038, brass);
    plane(-0.359, 0.081, -0.142, 0.158, 0.159, 0xffffff, 'clothgeese', 0, -pi / 2);
    plane(-0.359, 0.048, -0.069, 0.155, 0.068, 0xffffff, 'clothgeese');
    // The curtains for the copy are still pinned to the pattern.
    line(0.128, 0.152, -0.281, 0.344, 0.152, -0.281, 0.0021, brass);
    for (let x of [0.166, 0.312]) {
      for (let j = -4; j <= 4; j++) {
        box(x + j * 0.007, 0.097, -0.276 + 0.004 * (j % 2), 0.008, 0.107, 0.005, j % 2 ? cream : red);
        ring(x + j * 0.007, 0.151, -0.28, 0.005, 0.0009, brass, 0, pi / 2);
      }
    }
    wall(0.177, 0.013, -0.241, 0.147, 0.026, 0.091, teal);
    flat(
      'fabricCut',
      '45    /    ⅝ in',
      0.177,
      0.0262,
      -0.241,
      0.119,
      0.033,
      '#f7d49b',
      '#462519',
      'Georgia',
      -0.176,
    );
  });
}
export function miniature(copyCounter) {
  group(-1.475, 0, -5.863, 0, () => {
    profiledSurface(() => {
      stairs();
      group(0, lip, 0, 0, () => parlor(copyCounter));
      upstairs();
    });
    for (let s of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        box(0.757 * s, 0.07 + k * 0.106, 0, 0.009, 0.098, 0.625, k % 2 ? 0xbc7549 : 0xb16740, 'brick');
      }
    }
  });
}
