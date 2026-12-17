import { wall, point, group, plane, box, pi, add, pole, solid, ring, line, ball } from './render.js';
import { profiledSurface } from './contact.js';
import { terrain } from './perches.js';
import { cream, brass, iron } from './block.js';
import { flat, paperOnWall as sign } from './printshop.js';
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
    if (x <= 0.39 || Math.abs(z) > 0.178) return storey(landing);
    const lane = x > 0.564 ? 1 : 0;
    const part = (0.178 + (lane ? z : -z)) / 0.356;
    const t = Math.min(1, Math.ceil(part * treads) / treads);
    if (lane === 0) return storey((last > storey(1.51) ? 2 : 0) + t);
    if (last < storey(0.5) || last > storey(2.5)) return storey(landing);
    return storey(1 + t);
  });
  for (let j = 0; j < 4; j++) {
    const y = storey(j),
      paint = [0x337a7c, 0xd5a466, 0xf5daba, 0x92bbad][j];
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
    wall(0.389, y + 0.098, -doorSide * 0.072, 0.009, 0.203, 0.497, cream);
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
function parlor() {
  // A red chair and a blue one. A small boat on the bench is
  // the 1:20 version of the one Frances takes to the pond.
  for (let s of [-1, 1]) {
    wall(-0.267 + s * 0.241, 0.029, -0.171, 0.148, 0.046, 0.103, s < 0 ? red : teal);
    box(-0.267 + s * 0.241, 0.073, -0.217, 0.149, 0.064, 0.028, cream);
  }
  wall(0.205, 0.045, -0.131, 0.164, 0.089, 0.081, walnut, 'wood');
  add('ball', 0.197, 0.101, -0.132, 0.114, 0.029, 0.03, red);
  pole(0.197, 0.135, -0.132, 0.002, 0.074, cream);
  box(0.177, 0.138, -0.132, 0.038, 0.049, 0.002, cream);
  flat(
    'smallReceipt',
    'MONDAY  /  F.B.',
    0.137,
    0.091,
    -0.1,
    0.061,
    0.027,
    '#eee0c4',
    '#22575c',
    'Arial',
    0.11,
  );
}
function upstairs() {
  group(0, storey(1), 0, 0, () => {
    // Byrne's block and tackle and a line stretched across to the window.
    box(-0.314, 0.005, 0.065, 0.537, 0.007, 0.236, 0x547771);
    for (let s of [-1, 1]) pole(-0.326 + 0.244 * s, 0.104, 0.066, 0.003, 0.198, walnut);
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
    for (let x of [-0.664, -0.363]) for (let z of [-0.264, -0.116]) pole(x, 0.084, z, 0.005, 0.167, cream);
    for (let k = 0; k < 7; k++) box(-0.403, 0.016 + k * 0.02, -0.11, 0.053, 0.004, 0.008, brass);
    for (let x of [-0.431, -0.375]) pole(x, 0.071, -0.11, 0.003, 0.147, brass);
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
    // The double recursion is only readable at insect size.
    group(0.101, 0, -0.24, 0, () => {
      for (let j = 0; j < 4; j++) {
        wall(0, 0.017 + j * 0.034, 0, 0.161, 0.034, 0.091, j ? 0xe6b37b : teal);
        for (let k = -2; k <= 2; k++)
          box(0.029 * k, 0.018 + 0.034 * j, 0.046, 0.016, 0.022, 0.003, 0xf7c97d, 'white', 0, 0, 0, 'glow');
      }
      box(0, 0.139, 0, 0.178, 0.011, 0.102, teal);
      sign('oneMore', '45 HUDSON', 0, 0.143, 0.053, 0.093, 0.011, null, '#e9e1ba');
    });
  });
}
export function miniature() {
  group(-1.475, 0, -5.863, 0, () => {
    profiledSurface(() => {
      stairs();
      parlor();
      upstairs();
    });
    for (let s of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        box(0.757 * s, 0.07 + k * 0.106, 0, 0.009, 0.098, 0.625, k % 2 ? 0xbc7549 : 0xb16740, 'brick');
      }
    }
  });
}
