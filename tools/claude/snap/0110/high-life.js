import { winterNest, plume } from './lint.js';
import { box, wall, add, pi, solid, group, pole, line, plane, ball, ring, animateParts } from './render.js';
import { label, cream, iron, brass } from './block.js';
import { laundry } from './drying.js';
import { blade, potPlant } from './vines.js';
import { eased } from './edges.js';

const { sin, cos } = Math;
const silver = 0x918d80,
  elm = 0xa27a4d,
  copper = 0x664737;
function basket() {
  group(1.724, 0, -3.53, 0.217, () => {
    eased(0, 0.029, 0, 0.613, 0.054, 0.373, cream);
    solid(0, 0.141, 0, 0.62, 0.251, 0.381);
    for (let s of [-1, 1]) {
      for (let i = 0; i <= 14; i++) box(0.042 * i - 0.294, 0.171, s * 0.191, 0.018, 0.26, 0.02, cream);
      for (let i = 0; i <= 8; i++) box(0.305 * s, 0.171, i * 0.044 - 0.174, 0.02, 0.26, 0.018, cream);
      for (let h of [0.107, 0.168, 0.245, 0.298]) {
        box(0, h, 0.191 * s, 0.646, 0.019, 0.024, cream);
        box(0.309 * s, h, 0, 0.032, 0.019, 0.381, cream);
      }
      box(s * 0.31, 0.277, 0, 0.047, 0.044, 0.142, 0x426250);
    }
    for (let j = 0; j < 8; j++) {
      const X = 0.223 * sin(8.116 * j),
        z = 0.064 * cos(j);
      add(
        'ball',
        X,
        0.116 + 0.015 * j,
        z,
        0.122,
        0.14,
        0.229,
        j % 2 ? 0xf7dbac : 0x88a098,
        'white',
        0.277 * j,
        0.279 * j,
        0.181 * j,
      );
    }
    // A wooden peg left on its side. The wire spring wraps both beaks.
    for (let [x, z, a] of [
      [-0.479, 0.097, 0.351],
      [0.173, 0.32, -0.274],
      [0.208, 0.382, 1.423],
    ]) {
      group(x, 0, z, a, () => {
        for (let s of [-1, 1]) box(0, 0.009, 0.008 * s, 0.086, 0.015, 0.012, elm, 'wood', s * 0.072);
        ring(0, 0.01, 0, 0.009, 0.0019, iron, pi / 2);
        ring(0, 0.014, 0, 0.009, 0.0019, iron, pi / 2);
      });
    }
  });
}
// The watchmaker's bench cloth goes out to dry above the yard.
function sparrow() {
  group(3.854, 0, -2.855, 0, () => {
    for (let j = -3; j <= 3; j++) {
      box(0, 0.244, j * 0.139, 1.067, 0.042, 0.123, elm, 'wood');
      for (let s of [-1, 1]) pole(0.419 * s, 0.266, j * 0.139, 0.008, 0.006, iron);
    }
    for (let s of [-1, 1]) wall(0.479 * s, 0.116, 0, 0.087, 0.236, 0.969, copper, 'wood');
    solid(0, 0.242, 0, 1.071, 0.041, 0.977);
    group(-0.107, 0, 0.103, -0.236, winterNest);
    plume(0.232, 0.0004, 0.234, -0.326, 0.16, 0.059, 0x837e79);
  });
}
function ballGame() {
  group(4.333, 0.035, -1.634, -0.746, () => {
    ball(0, 0, 0, 0.069, 0.069, 0.069, 0xc2cc59, 'stone');
    for (let i = 0; i < 30; i++) {
      const p = (t) => {
        const a = t * pi * 2,
          b = 0.61 * sin(a * 2);
        return [0.0344 * cos(b) * sin(a), 0.0344 * sin(b), 0.0344 * cos(a) * cos(b)];
      };
      line(...p(i / 30), ...p((i + 1) / 30), 0.00125, cream, 'twig');
    }
  });
  // An old red bottle cap, with the scoring visible on the liner.
  group(3.774, 0, -1.944, 0.05, () => {
    pole(0, 0.0016, 0, 0.015, 0.003, 0xecdfaf);
    for (let i = 0; i < 21; i++) {
      const a = (i * 2 * pi) / 21;
      box(0.015 * sin(a), 0.004, 0.015 * cos(a), 0.004, 0.009, 0.002, 0xb33926, 'white', a, 0.243);
    }
    plane(
      0,
      0.0033,
      0,
      0.019,
      0.013,
      0xffffff,
      label('soda', '2¢', '#eadab7', '#af2627', 'Georgia', 1.5),
      0,
      -pi / 2,
      0,
      'sign',
    );
  });
}
function oldChair() {
  group(-3.188, 0, -3.897, 1.16, () => {
    for (let s of [-1, 1]) {
      line(s * 0.297, 0.024, 0.146, s * 0.297, 0.983, -0.135, 0.019, silver);
      line(s * 0.265, 0.023, 0.009, s * 0.265, 0.651, 0.143, 0.019, silver);
    }
    for (let k of [0.039, 0.197, 0.517, 0.913]) {
      line(-0.308, k + 0.051, 0.146 - k * 0.28, 0.309, k + 0.051, 0.146 - k * 0.28, 0.021, silver);
      box(0, k, 0.141 - k * 0.28, 0.597, 0.087, 0.035, k < 0.5 ? 0x35493d : 0x426858, 'white', 0, -0.263);
    }
    solid(0, 0.501, 0, 0.566, 0.974, 0.223);
  });
}
// Mike is keeping score by ear. A roof aerial is pointed at a different
// borough from the one picked out in the miniature schedule.
function receiver() {
  group(2.401, 0, -3.586, -0.163, () => {
    wall(0, 0.173, 0, 0.768, 0.342, 0.524, 0x524239, 'wood');
    for (let s of [-1, 1])
      for (let k = 0; k < 2; k++) box(0.359 * s, 0.05 + k * 0.248, 0.267, 0.045, 0.051, 0.029, brass);
    eased(-0.142, 0.473, -0.067, 0.337, 0.241, 0.149, 0x6b452c, 0, 0, 0, 'lit', 'wood');
    for (let y = 0; y < 16; y++) box(-0.197, 0.409 + y * 0.01, 0.012, 0.163, 0.006, 0.012, 0x303333);
    for (let y of [0.424, 0.522])
      add('pole', -0.042, y, 0.02, 0.063, 0.03, 0.063, 0xb3a581, 'white', pi / 2, 0, 0, 'metal');
    line(-0.248, 0.578, -0.106, -0.471, 1.205, -0.236, 0.005, silver, 'twig');
    plane(
      0.15,
      0.345,
      0.114,
      0.244,
      0.198,
      0xffefa7,
      label(
        'scores',
        '1969    WORLD   SERIES|BATTER     1   2   3   4   5| H.   ///   x    o    /    x| R.    o   o    //   x    /',
        '#e8d5ad',
        '#252732',
        'Georgia',
        1.31,
      ),
      0,
      -pi / 2,
      -0.076,
      'sign',
    );
    line(0.258, 0.349, 0.012, 0.289, 0.349, 0.144, 0.004, 0xe0a21b, 'twig');
  });
}
export function roofLife(id) {
  switch (id) {
    case 0:
      ballGame();
      break;
    case 1: {
      laundry(0.178, 2.206, -2.003, 0.093, 7.148, [
        [-2.306, 0.718, 1.03, 'jeans'],
        [-0.589, 2.194, 1.511, 'geese'],
        [1.251, 0.765, 0.782, 'towel'],
        [2.468, 1.194, 0.869, 'shirt'],
      ]);
      basket();
      break;
    }
    case 2:
      plume(-2.766, 0.00028, -3.632, 0.521, 0.164, 0.047, 0xa59c8e);
      break;
    case 3: {
      laundry(-1.927, 2.449, -3.267, pi / 2, 4.522, [
        [-1.427, 1.008, 0.739, 'shirt', 0xa5b7cb],
        [-0.228, 0.651, 0.811, 'check'],
        [0.973, 0.815, 0.823, 'towel'],
      ]);
      oldChair();
      break;
    }
    case 4: {
      for (let k = 0; k < 4; k++)
        potPlant(
          -2.933 + 0.683 * k,
          0,
          -5.052,
          0.201,
          0.423 + k * 0.09,
          524 + k,
          k % 2 ? 0x938866 : 0x75523d,
        );
      break;
    }
    case 5:
      receiver();
      break;
    case 7:
      sparrow();
      break;
  }
}
