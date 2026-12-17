import { figLetter, tinVan } from './shaft.js';
import { patio } from './patio.js';
import * as T from 'three';
import {
  box,
  add,
  wall,
  group,
  pole,
  line,
  pi,
  ball,
  ring,
  solid,
  plane,
  animateParts,
  textures,
  canvas,
  shapes,
} from './render.js';
import { label, cream, iron, brass } from './block.js';
import { variation } from './street-trees.js';
import { blade, potPlant, creeper, fern } from './vines.js';
import { laundry } from './drying.js';
import { eased } from './edges.js';

const clay = 0xb75730,
  green = 0x365446,
  dark = 0x322e2a,
  cedar = 0xa45c33,
  honey = 0xc08141,
  steel = 0x8a8e87,
  wood = 0x795039;
const { sin, cos } = Math;
function bent(points, r, c, kind = 'twig', map) {
  let p = points[0];
  for (const q of points.slice(1)) {
    line(...p, ...q, r, c, kind, map);
    p = q;
  }
}
function chalk(x, z, x1, z1, c) {
  line(x, 0.0027, z, x1, 0.0027, z1, 0.0027, c, 'twig');
}
// A chalk course for the first day off the training wheels.
function littleBike() {
  group(-1.61, 0, -17.225, -0.14, () => {
    const red = 0xd04829;
    const rim = (x, z, r, n) => {
      ring(x, r, z, r * 0.872, r * 0.128, 0x383031);
      ring(x, r, z, r * 0.762, r * 0.056, 0xe5d5a9);
      add('pole', x, r, z, r * 0.345, 0.106, r * 0.345, steel, 'white', pi / 2, 0, 0, 'metal');
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * pi) / n;
        line(
          x,
          r,
          z + (i % 2 ? -0.033 : 0.033),
          x + cos(a) * r * 0.74,
          r + sin(a) * r * 0.74,
          z,
          0.0026,
          steel,
          'twig',
        );
      }
      solid(x, r, z, r * 1.67, r * 1.923, 0.05);
    };
    for (let s of [-1, 1]) rim(0.335 * s, 0, 0.203, 16);
    const head = [0.225, 0.473, 0],
      post = [-0.132, 0.501, 0],
      bb = [-0.043, 0.179, 0];
    for (let s of [-1, 1]) {
      for (let anchor of [post, bb]) line(-0.334, 0.204, 0.034 * s, ...anchor, 0.012, red);
      line(0.335, 0.204, 0.037 * s, ...head, 0.014, red);
      const k = bb[0] + s * 0.102;
      line(bb[0], 0.183, s * 0.061, k, 0.146, s * 0.061, 0.012, steel);
      box(k, 0.146, s * 0.096, 0.049, 0.023, 0.076, iron);
    }
    bent([bb, post, [0.158, 0.371, 0], head, bb], 0.021, red);
    line(-0.043, 0.179, 0.095, -0.043, 0.179, -0.096, 0.023, steel);
    line(0.223, 0.461, 0, 0.179, 0.602, 0, 0.018, steel);
    for (let s of [-1, 1]) {
      bent(
        [
          [0.179, 0.602, 0],
          [0.196, 0.617, 0.083 * s],
          [0.141, 0.672, 0.18 * s],
          [0.061, 0.666, 0.18 * s],
        ],
        0.011,
        steel,
      );
      line(0.057, 0.666, 0.18 * s, 0.163, 0.67, 0.18 * s, 0.019, 0xf6be72);
      for (let i = 0; i < 4; i++)
        line(
          0.062,
          0.673,
          0.18 * s,
          0.007 + i * 0.014,
          0.535 + i * 0.007,
          s * (0.19 + i * 0.014),
          0.005,
          i % 2 ? red : 0xec9c3e,
        );
    }
    ball(0.166, 0.67, 0.12, 0.054, 0.041, 0.05, brass, 'white', 'metal');
    ball(-0.157, 0.529, 0, 0.187, 0.063, 0.129, 0xf7debb);
    for (let [z, r] of [
      [-0.166, 0.057],
      [0.166, 0.057],
    ]) {
      line(-0.335, 0.202, 0.036 * Math.sign(z), -0.341, 0.069, z, 0.012, steel);
      rim(-0.34, z, r, 5);
    }
    solid(-0.034, 0.362, 0, 0.584, 0.299, 0.107);
  });
  // The chalk lane winds around the loose stabilizer.
  for (let s of [-1, 1]) {
    for (let k = 0; k < 24; k++) {
      const p = k / 24,
        q = (k + 1) / 24;
      const X = (t) => -0.37 + s * 0.534 + 0.482 * sin(8 * t) + 1.761 * t;
      chalk(X(p), -16.67 + p * 4.696, X(q), -16.67 + q * 4.696, s < 0 ? 0xe8dbbd : 0xdfad63);
    }
  }
  for (let k = 0; k < 4; k++) {
    const u = 0.761 + 0.224 * k;
    chalk(u, -12.111, u + 0.119, -11.972, 0xebdbb7);
    chalk(u + 0.119, -11.972, u + 0.224, -12.111, 0xebdbb7);
  }
}
function foldingChair(x, z, yaw, paint, closed = false) {
  group(x, 0, z, yaw, () => {
    for (const s of [-1, 1]) {
      const u = s * 0.241;
      const b = closed ? 0.085 : 0.24;
      bent(
        [
          [u, 0, -b],
          [u, 0.483, b],
          [u, 0.721, closed ? -0.09 : -0.2],
          [u, 0.901, closed ? -0.14 : -0.278],
        ],
        0.018,
        paint,
      );
      line(u, 0.018, b, u, 0.471, -b, 0.019, paint);
      ball(u, 0.238, 0, 0.038, 0.036, 0.046, steel);
    }
    line(-0.249, 0.132, closed ? 0.037 : 0.124, 0.249, 0.132, closed ? 0.037 : 0.124, 0.016, paint);
    for (let k = 0; k < 4; k++) {
      const y = 0.68 + k * 0.066;
      box(
        0,
        y,
        closed ? -0.065 - k * 0.023 : -0.177 - k * 0.025,
        0.492,
        0.058,
        0.023,
        honey,
        'wood',
        0,
        -0.29,
      );
    }
    for (let k = -3; k <= 3; k++)
      box(
        0,
        0.475 + (closed ? k * 0.057 : 0),
        closed ? 0.064 : k * 0.064,
        0.491,
        0.028,
        0.059,
        honey,
        'wood',
        0,
        closed ? 1.413 : 0,
      );
    solid(0, 0.466, closed ? -0.029 : 0, 0.486, 0.936, closed ? 0.254 : 0.471);
  });
}
export function wrappedFig() {
  const r = variation(6745);
  group(1.963, 0, -16.429, 0, () => {
    box(0, 0.015, 0, 2.215, 0.041, 1.851, 0x664438, 'stone');
    for (let j = 0; j < 3; j++) {
      const a = j * 2.489;
      bent(
        [
          [0.04, 0, 0],
          [0.063, 0.442, 0],
          [sin(a) * 0.286, 1.163, 0.183 * cos(a)],
          [0.278 * sin(a), 2.214, 0.236 * cos(a)],
        ],
        0.094,
        0x493421,
        'twig',
        'wood',
      );
      for (let k = 0; k < 6; k++) {
        const x = 0.266 * sin(a),
          z = 0.178 * cos(a),
          y = 1.424 + k * 0.134;
        const h = r(0.406, 0.866),
          d = r(0.291, 0.526),
          u = 0.541 * sin(k * 4.79 + a),
          b = 0.514 * cos(k * 4.79 + a);
        line(x, y, z, u, y + h, b, 0.016, 0x795339, 'twig');
        if (k % 2 === 0)
          blade(u, y + h, b, d * 0.573, 0.217, a + k, 0.132, 0.5 < r() ? 0x749944 : 0xb39925, 'figLeaf');
      }
    }
    // A blue rug folds back just before the last (unbound) fork.
    if (!textures.sisal)
      canvas('sisal', 512, 256, (c, w, h) => {
        const r = variation(622);
        c.fillStyle = '#b48e60';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < w; i += 3) {
          c.fillStyle = i % 2 ? '#61371987' : '#f8d49180';
          c.fillRect(i, 0, 1, h);
          c.fillRect(0, i, w, 1);
        }
        for (let i = 0; i < 1521; i++) {
          c.fillStyle = '#34190255';
          c.fillRect(r(0, w), r(0, h), r(2, 9), 1);
        }
        for (let i of [16, 22, 25, 213, 219, 225]) {
          c.fillStyle = '#704523';
          c.fillRect(0, i, w, 2);
        }
      });
    for (let j = 0; j < 5; j++) {
      const y = 0.604 + j * 0.396,
        diam = 0.633 + 0.051 * j;
      add('cap', 0, y, 0, diam, 0.506, diam, 0xffedca, 'sisal', j % 2 ? 0 : pi, 1.51 * j, 0);
      // Clove hitches, two turns at the top of each wrap.
      for (let k of [-1, 1]) ring(0, y + 0.026 * k, 0, diam * 0.439, 0.012, 0x986732, pi * 0.5 + 0.024 * k);
      ball(0.011, y, diam * 0.431, 0.048, 0.052, 0.044, 0x935d2d);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.233 - 0.782;
      box(
        0.42 * sin(a),
        1.108,
        0.414 * cos(a),
        0.111,
        1.044,
        0.038,
        i % 3 === 1 ? 0x573321 : 0x404450,
        'wood',
        a,
        0,
        -0.057,
      );
    }
    for (let k = 0; k < 3; k++) ring(0, 1.125 + k * 0.019, 0, 0.461, 0.0095, 0xc7ab82, pi / 2 + 0.124);
    add('cap', 0, 2.538, 0, 0.561, 0.385, 0.562, 0x63858d);
    pole(0, 2.348, 0, 0.298, 0.044, 0x597172);
    for (let i = 0; i < 9; i++)
      line(
        0.227 * cos(i * 0.39),
        2.383,
        0.227 * sin(i * 0.39),
        0.227 * cos((i + 1) * 0.39),
        2.383,
        0.227 * sin((i + 1) * 0.39),
        0.014,
        steel,
      );
    solid(0, 1.321, 0, 0.846, 2.641, 0.851);
    for (let k = 0; k < 4; k++)
      fern(-0.867 + r(-0.204, 0.07), 0.042, r(-0.621, 0.739), 0.356 + r(-0.06, 0.163), 492 + k, k < 2);
    const bound = label(
      'cutting',
      'FICO NERO   •   AVELLINO|Ferrara   1899   /   third cutting',
      '#d6bd89',
      '#50331e',
      'Georgia',
      3.52,
    );
    box(0.241, 0.338, 0.403, 0.033, 0.672, 0.039, wood, 'wood');
    group(0.236, 0.727, 0.462, 0.207, () => {
      box(0, 0, 0, 0.43, 0.149, 0.019, 0xccaa7d, 'wood');
      plane(0, 0, 0.011, 0.401, 0.117, 0xffffff, bound, 0, 0, 0, 'sign');
    });
  });
  group(0.563, 0, -16.147, 0.379, () => {
    for (let s of [-1, 1])
      for (let t of [-1, 1])
        line(0.323 * s, 0.026, 0.542 * t, 0.231 * s, 1.9, 0.064 * t, 0.047, honey, 'twig', 'wood');
    for (let i = 1; i < 6; i++)
      box(0, i * 0.306, 0.539 - i * 0.077, 0.695 - i * 0.03, 0.05, 0.14, wood, 'wood');
    box(0, 1.909, 0, 0.634, 0.071, 0.314, cedar, 'wood');
    solid(0, 0.911, 0, 0.537, 1.861, 0.975);
    // A ball of garden twine, not quite enough to finish.
    ball(0.157, 2.018, 0.019, 0.172, 0.153, 0.169, 0xc29963, 'sisal');
    for (let k = -5; k <= 5; k++)
      ring(0.157, 2.018, 0.019, 0.079, 0.004, 0xb38753, 0.098 * k, 0.71 + 0.236 * k);
    bent(
      [
        [0.181, 2.084, 0.085],
        [0.186, 2.067, 0.153],
        [0.193, 1.913, 0.164],
        [0.158, 1.621, 0.171],
        [0.162, 1.321, 0.239],
      ],
      0.004,
      0xc39f65,
    );
  });
}
function ailanthus() {
  const r = variation(2723);
  group(-2.785, 0, -17.412, 0, () => {
    bent(
      [
        [0, 0, 0],
        [-0.047, 0.737, 0.036],
        [0.129, 1.824, 0.13],
        [0.196, 3.543, 0.218],
      ],
      0.179,
      0x6b594c,
      'twig',
      'wood',
    );
    solid(0.039, 1.617, 0.061, 0.325, 3.274, 0.341);
    for (let i = 0; i < 7; i++) {
      const u = r(-1.459, 2.468),
        d = r(-0.273, 1.462),
        h = r(3.16, 6.732),
        q = r(1.89, 3.139);
      bent(
        [
          [0.176, q, 0.198],
          [u * 0.643, h * 0.741, d * 0.582],
          [u, h, d],
        ],
        0.093,
        r() < 0.5 ? 0x7d6043 : 0x64462f,
        'twig',
        'wood',
      );
      for (let j = 0; j < 8; j++) {
        const a = 2.4 * j + i * 0.62,
          b = cos(a) * r(0.53, 1.339),
          c = sin(a) * r(0.462, 1.328),
          y = r(0.211, 1.231);
        line(u, h, d, u + b, h + y, d + c, 0.016, 0x674e37, 'twig');
        for (let k = 0; k < 6; k++) {
          const v = (k + 1) / 6;
          for (let s of [-1, 1]) {
            const w = r(0.146, 0.369);
            blade(
              u + b * v,
              h + y * v,
              d + c * v,
              w,
              w * 0.39,
              pi * 0.5 - a + s * 1.016,
              -0.282 + 0.319 * v,
              [0x709642, 0xcf9624, 0xf1bf49, 0x8b9632, 0x9e9228][Math.floor(r(0, 5))],
              'lanceolate',
              s * 0.23,
            );
          }
        }
      }
    }
  });
}
function bottles() {
  const rng = variation(5285);
  group(-2.429, 0.004, -16.453, -0.583, () => {
    // The potting border opened an old privy layer. Blue glass and the
    // letters on a mold seam are only visible from down in the cut.
    wall(0, 0.124, 0, 1.777, 0.247, 0.867, 0x523723, 'stone');
    for (let i = 0; i < 9; i++)
      box(-0.817 + i * 0.204, 0.174, 0.466, 0.197, 0.343, 0.113, 0x95553a, 'fieldRed');
    for (let i = 0; i < 15; i++)
      add('pebble', rng(-0.72, 0.72), 0.262, rng(-0.397, 0.363), 0.21, 0.115, 0.245, 0x5a4839, 'stone');
    potPlant(-0.611, 0.258, 0, 0.182, 0.522, 713);
    potPlant(0.138, 0.266, -0.085, 0.166, 0.711, 311);
    for (let i = 0; i < 3; i++) {
      const x = -0.42 + i * 0.16,
        c = i === 0 ? 0x363f59 : 0x315f58;
      pole(x, 0.053, 0.626, 0.047, 0.106, c, 'white', 'metal');
      ball(x, 0.106, 0.626, 0.094, 0.059, 0.094, c, 'white', 'metal');
      pole(x, 0.143, 0.626, 0.019, 0.052, c, 'white', 'metal');
      pole(x, 0.168, 0.626, 0.025, 0.016, 0x698979);
      pole(x, 0.185, 0.626, 0.017, 0.027, 0x674431);
      if (i === 1)
        plane(
          x,
          0.067,
          0.674,
          0.071,
          0.065,
          cream,
          label('drops', 'H. STERN|COUGH|DROPS', '#c7bf95', '#462517', 'Georgia', 1),
          0,
          0,
          0,
          'sign',
        );
    }
    bent(
      [
        [0.133, 0.009, 0.621],
        [0.245, 0.012, 0.702],
        [0.272, 0.024, 0.712],
      ],
      0.008,
      0xd7cdbb,
    );
    add('cap', 0.273, 0.023, 0.712, 0.046, 0.046, 0.046, 0xe7d1ac, 'white', pi);
    pole(0.273, 0.047, 0.712, 0.014, 0.005, 0x3d2922);
    const skin = 0xe3caad;
    ball(0.012, 0.023, 0.837, 0.126, 0.042, 0.041, skin);
    ball(0.061, 0.022, 0.838, 0.037, 0.041, 0.042, skin);
    for (let j = 0; j < 4; j++) ball(0.08, 0.016, 0.823 + j * 0.009, 0.024, 0.011, 0.01, skin);
  });
}

function tabby() {
  const gray = 0x6a655e,
    black = 0x332f2d,
    white = 0xe6dbbf,
    eye = 0xe2b75e;
  // A watchful brown tabby with white socks. The tom has already had
  // his left ear tipped at the neighbourhood spay/neuter clinic.
  const fur = (x, y, z, w, h, d, tint = gray, rx = 0, rz = 0) =>
    add('ball', x, y, z, w, h, d, tint, 'stone', rx, 0, rz);
  fur(0, 0.143, -0.046, 0.176, 0.228, 0.241);
  fur(0, 0.197, 0.034, 0.158, 0.193, 0.17, gray, 0.299);
  fur(0, 0.234, 0.052, 0.136, 0.164, 0.132, gray, 0.228);
  fur(0, 0.181, 0.102, 0.084, 0.159, 0.056, white, 0.159);
  for (let s of [-1, 1]) {
    fur(s * 0.056, 0.104, -0.073, 0.097, 0.157, 0.127, gray, 0.44, s * 0.13);
    fur(s * 0.07, 0.038, -0.012, 0.043, 0.054, 0.123, white);
    fur(s * 0.043, 0.111, 0.069, 0.052, 0.179, 0.057, gray, 0.093);
    fur(s * 0.043, 0.043, 0.077, 0.044, 0.073, 0.054, white);
    fur(s * 0.043, 0.019, 0.089, 0.05, 0.036, 0.077, white);
    for (let i = 0; i < 3; i++) fur(s * 0.043 + 0.013 * (i - 1), 0.014, 0.12, 0.019, 0.026, 0.024, white);
    for (let j = 0; j < 4; j++)
      fur(s * (0.067 + j * 0.003), 0.121 + j * 0.023, -0.042, 0.057, 0.011, 0.072, black, -0.4);
  }
  animateParts(
    0,
    0.263,
    0.058,
    (m, t) => m.makeRotationY(0.17 * sin(t * 1.81) + 0.33 * sin(0.57 * t)),
    () => {
      fur(0, 0.308, 0.077, 0.149, 0.126, 0.138);
      fur(0, 0.298, 0.111, 0.121, 0.09, 0.088);
      fur(0, 0.275, 0.123, 0.083, 0.043, 0.062, white);
      fur(0, 0.306, 0.133, 0.023, 0.044, 0.027, 0x92816c, 0.341);
      for (let s of [-1, 1]) {
        fur(s * 0.018, 0.284, 0.137, 0.049, 0.032, 0.044, white);
        fur(s * 0.033, 0.314, 0.134, 0.037, 0.026, 0.022, black, 0, 0.239 * s);
        fur(s * 0.032, 0.314, 0.137, 0.028, 0.021, 0.019, eye, 0, 0.239 * s);
        fur(s * 0.032, 0.314, 0.146, 0.01, 0.021, 0.006, 0x0e1013);
        ball(s * 0.029, 0.319, 0.15, 0.006, 0.006, 0.004, 0xffffff, 'white', 'glow');
        fur(s * 0.016, 0.349, 0.115, 0.01, 0.047, 0.031, black, -0.628, 0.33 * s);
        fur(s * 0.059, 0.298, 0.109, 0.014, 0.009, 0.04, black, 0.532);
        if (!shapes.tipped) {
          shapes.tipped = new T.CylinderGeometry(0.235, 0.5, 1, 8);
          shapes.pinna = new T.CylinderGeometry(0.031, 0.5, 1, 8);
        }
        const left = s < 0;
        for (let front = 0; front < 2; front++)
          add(
            left ? 'tipped' : 'pinna',
            0.053 * s,
            left ? 0.361 : 0.371,
            0.073 + 0.009 * front,
            0.066 - front * 0.023,
            (left ? 0.057 : 0.086) - front * 0.016,
            0.038 - front * 0.012,
            front ? 0xae8070 : gray,
            'stone',
            -0.206,
            0.201 * s,
            -0.282 * s,
          );
        for (let j = 0; j < 6; j++) {
          const x = s * (0.085 + 0.011 * sin(j));
          bent(
            [
              [0.021 * s, 0.291 - j * 0.002, 0.152],
              [0.06 * s, 0.297 - 0.004 * j, 0.159],
              [x, 0.306 - j * 0.011, 0.16 + 0.009 * cos(j)],
            ],
            0.00046,
            0xf8edd2,
          );
        }
      }
      fur(0, 0.294, 0.156, 0.021, 0.013, 0.016, 0x764235);
      line(0, 0.288, 0.155, 0, 0.278, 0.155, 0.001, black);
    },
  );
  // A twitch at the tip of the tail as the clothesline moves.
  bent(
    [
      [0, 0.093, -0.121],
      [-0.05, 0.032, -0.181],
      [-0.129, 0.023, -0.124],
      [-0.154, 0.024, -0.026],
    ],
    0.022,
    gray,
    'pole',
    'stone',
  );
  animateParts(
    -0.154,
    0.018,
    -0.026,
    (m, t) => m.makeRotationY(0.093 * sin(t * 1.8) + 0.281 * Math.pow(0.5 + 0.5 * cos(t * 1.481), 8)),
    () => {
      for (let i = 0; i < 8; i++) {
        const x = (t) => -0.154 + 0.069 * t * t;
        line(
          x(i / 8),
          0.024,
          -0.026 + i * 0.019,
          x((i + 1) / 8),
          0.024,
          -0.007 + i * 0.019,
          0.024 - i * 0.0012,
          i % 3 === 0 ? black : gray,
          'pole',
          'stone',
        );
      }
      fur(-0.085, 0.024, 0.126, 0.029, 0.028, 0.038, black);
    },
  );
  solid(0, 0.178, -0.008, 0.16, 0.347, 0.272);
}
function shelter() {
  group(1.029, 0, -16.627, 0.399, tabby);
  group(2.13, 0, -17.512, -0.112, () => {
    for (let s of [-1, 1]) {
      wall(0.531 * s, 0.196, 0, 0.068, 0.397, 0.615, wood, 'wood');
      add('cap', 0.19 * s, 0.04, 0, 0.258, 0.077, 0.263, s < 0 ? 0xe0d8b6 : green, 'white', pi);
      pole(0.19 * s, 0.081, 0, 0.12, 0.004, s < 0 ? 0x5a3926 : 0x577778, 'white', 'metal');
      if (s < 0)
        for (let i = 0; i < 35; i++) {
          const x = 0.11 * Math.sqrt(i / 35);
          add(
            'pebble',
            -0.19 + x * cos(i * 2.4),
            0.089 + x * 0.079,
            x * sin(i * 2.4),
            0.023,
            0.017,
            0.022,
            i % 4 ? 0xb46f36 : 0x754628,
          );
        }
      ring(0.19 * s, 0.083, 0, 0.121, 0.008, cream, pi / 2);
      solid(0.19 * s, 0.046, 0, 0.236, 0.092, 0.236);
    }
    box(0, 0.416, 0, 1.293, 0.065, 0.79, 0x537472, 'wood', 0, 0.05);
    solid(0, 0.418, 0, 1.28, 0.075, 0.778);
    group(0, 0.461, 0.044, -0.256, () => {
      box(0, 0.003, 0, 0.354, 0.006, 0.202, 0xe2cca3);
      plane(
        0,
        0.0074,
        0,
        0.342,
        0.193,
        cream,
        label(
          'fed',
          'THURS   /   4:30|Otis ate. Water changed.|Back at 8.   — A.',
          '#e4d3ad',
          '#313633',
          'Georgia',
          1.81,
        ),
        0,
        -pi / 2,
        0,
        'sign',
      );
      add('pebble', -0.146, 0.022, 0.022, 0.043, 0.041, 0.042, slate);
    });
  });
}
function ironBed(x, z, l, id) {
  group(x, 0, z, 0, () => {
    box(0, 0.024, 0, l, 0.051, 0.745, 0x473227, 'stone');
    for (let j = 0; j < Math.floor(l / 0.29); j++) {
      const a = l / Math.floor(l / 0.29);
      wall(-0.5 * l + (j + 0.5) * a, 0.068, 0.419, a - 0.005, 0.133, 0.133, 0xa15342, 'fieldRed');
    }
    for (let k = 0; k < 5; k++)
      fern(l * (k - 2) * 0.192, 0.041, 0, 0.331 + 0.139 * sin(k * 12.78), id * 13 + k, k === 2);
  });
}
function marketBeds() {
  group(0.331, 0, -16.952, 0, () => {
    wall(0, 0.239, 0, 3.036, 0.473, 0.942, 0x8c6140, 'wood');
    box(0, 0.482, 0, 2.937, 0.017, 0.864, 0x412b1a, 'stone');
    for (let s of [-1, 1])
      for (let v of [-1, 1]) box(1.474 * s, 0.293, 0.462 * v, 0.101, 0.585, 0.107, wood, 'wood');
    for (let j = -2; j <= 2; j++) {
      const X = j * 0.542;
      for (let k of [0.691, 1.034, 1.398]) ring(X, k, 0.009, 0.21, 0.006, steel, pi / 2);
      for (let k = 0; k < 4; k++)
        line(
          X + 0.207 * cos((k * pi) / 2),
          0.441,
          0.207 * sin((k * pi) / 2),
          X + 0.207 * cos((k * pi) / 2),
          1.428,
          0.207 * sin((k * pi) / 2),
          0.006,
          steel,
          'twig',
        );
      for (let i = 0; i < 6; i++) {
        bent(
          [
            [X, 0.482, 0.044],
            [X + 0.11 * cos(i), 0.617, 0.112 * sin(i)],
            [X + 0.176 * cos(i), 0.538, (i - 3) * 0.081],
          ],
          0.007,
          0x90713a,
        );
        blade(X + 0.163 * cos(i), 0.616, (i - 3) * 0.081, 0.188, 0.083, 2.4 * i, 0.4, 0xb77a29, 'lanceolate');
      }
      box(X, 0.567, 0.399, 0.056, 0.177, 0.007, cream, 'wood', 0, 0.16, -0.045);
      plane(
        X,
        0.62,
        0.411,
        0.054,
        0.036,
        0xffffff,
        label(
          'packet' + j,
          ['BLACK|KRIM', 'TINY|TIM', 'LEMON|BOY', 'COSTO|LUTO', 'RED|PEAR'][j + 2],
          '#eee3c6',
          '#3c4527',
          'Arial',
          1.5,
        ),
        0,
        0.16,
        -0.045,
        'sign',
      );
    }
  });
  group(2.403, 0, -15.822, 0.515, () => {
    pole(0, 0.611, 0, 0.323, 1.216, 0x497278, 'white', 'metal');
    for (let i = 0; i < 4; i++) pole(0, 0.064 + i * 0.368, 0, 0.341, 0.037, 0x224343);
    ring(0, 1.211, 0, 0.334, 0.019, iron, pi / 2);
    pole(0, 1.218, 0, 0.301, 0.005, 0x283e40, 'white', 'metal');
    solid(0, 0.617, 0, 0.631, 1.233, 0.635);
    bent(
      [
        [0, 0.329, 0.247],
        [0, 0.336, 0.428],
        [0, 0.246, 0.452],
      ],
      0.032,
      brass,
    );
    ring(0, 0.429, 0.353, 0.055, 0.007, 0x8a251c, pi / 2);
    line(0, 0.354, 0.364, 0, 0.423, 0.364, 0.013, brass);
  });
}
function cookout() {
  group(-2.019, 0, -16.178, -0.186, () => {
    for (let s of [-1, 1]) {
      for (let t of [-1, 1]) line(0.274 * s, 0, 0.29 * t, 0.194 * s, 0.694, 0.187 * t, 0.023, steel);
      ring(s * 0.25, 0.083, -0.285, 0.068, 0.017, iron, 0, pi / 2);
    }
    solid(0, 0.527, 0, 0.712, 1.079, 0.689);
    // Cover cinched beneath the bowl and creased over the handle.
    const p = [],
      indices = [];
    const profile = [
      [0.323, 0.133],
      [0.317, 0.491],
      [0.314, 0.555],
      [0.416, 0.737],
      [0.404, 0.894],
      [0.358, 0.932],
      [0.192, 1.067],
      [0.093, 1.117],
      [0, 1.107],
    ];
    for (let i = 0; i < profile.length; i++) {
      for (let j = 0; j <= 32; j++) {
        const a = (j * pi) / 16,
          r = profile[i][0] * (1 + 0.082 * cos(8 * a + i * 0.141));
        p.push(r * sin(a), profile[i][1] + 0.017 * cos(8 * a), r * cos(a));
        const k = p.length / 3 - 1;
        if (i && j) indices.push(k - 34, k - 1, k, k - 34, k, k - 33);
      }
    }
    const g = (shapes.grillCover = new T.BufferGeometry());
    g.setIndex(indices);
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    add('grillCover', 0, 0, 0, 1, 1, 1, 0x415864, 'stone');
    ring(0, 0.527, 0, 0.341, 0.008, 0x878276, pi / 2);
  });
  foldingChair(-0.611, -15.836, 0.079, green);
  foldingChair(1.72, -15.331, -0.566, 0xa03020);
}
// A very small air shaft. Cold light from above and a warm window
// point to the finds at its foot. Its mouth is just wide enough to enter.
function shaft() {
  group(3.976, 0, -11.12, 0, () => {
    wall(0.879, 6.732, -1.931, 0.186, 13.484, 3.852, 0xa06d54, 'fieldRed');
    wall(-0.872, 6.732, -1.731, 0.184, 13.484, 3.467, 0xcc9773, 'fieldRed');
    for (const s of [-1, 1]) {
      const c = s < 0 ? 0x985033 : 0x4b564a;
      for (const y of [1.778, 5.427, 8.461, 11.572]) {
        box(0.774 * s, y, -1.23, 0.063, 1.836, 1.279, iron);
        plane(
          0.724 * s,
          y,
          -1.23,
          1.128,
          1.746,
          y < 2 && s > 0 ? 0xf6b563 : 0x4f595e,
          'white',
          (-s * pi) / 2,
          0,
          0,
          y < 2 && s > 0 ? 'glow' : 'metal',
        );
        for (let j of [-1, 1]) box(s * 0.684, y, -1.231 + 0.583 * j, 0.131, 1.787, 0.079, c);
        for (let k of [0, -0.857, 0.857]) box(0.684 * s, y + k, -1.221, 0.143, 0.067, 1.258, c);
        box(0.676 * s, y - 0.913, -1.218, 0.305, 0.094, 1.418, cream, 'stone');
      }
    }
    potPlant(0.552, 0.913, -0.963, 0.107, 0.223, 139);
    group(0.535, 0.914, -1.489, pi * 0.5, () => {
      eased(0, 0.124, 0, 0.317, 0.238, 0.124, wood);
      plane(
        0,
        0.138,
        0.065,
        0.263,
        0.16,
        cream,
        label('airFM', '89     92     97   104|T U N E   •   F M', '#312b22', '#e49e55', 'Arial', 2.31),
        0,
        0,
        0,
        'sign',
      );
      pole(0, 0.255, 0, 0.016, 0.043, brass);
    });
    figLetter();
    tinVan();
    group(-0.347, 0.007, -2.66, 0.174, () => {
      ball(0, 0, 0, 0.282, 0.021, 0.104, 0x4b575c);
      ball(0.086, 0.002, 0.034, 0.124, 0.023, 0.11, 0x566569);
      for (let j = 0; j < 3; j++) box(-0.098 + j * 0.014, 0.011, 0, 0.007, 0.003, 0.06, 0xebcbad);
      for (let k of [-1, 1])
        box(0.114, 0.008, 0.13 + k * 0.008, 0.099, 0.018, 0.012, honey, 'wood', 0.16 * k);
    });
  });
}
const slate = 0x6b645b;
export function courtyard(id) {
  const r = variation(id + 293709);
  patio(id);
  for (let i = 0; i < 2; i++) {
    const x = i ? 3.431 : -3.295;
    if (
      [
        [3, 1],
        [0, 0],
        [1, 0],
        [2, 0],
        [4, 1],
        [5, 0],
        [5, 1],
        [6, 0],
        [7, 1],
      ].some(([k, j]) => id === k && i === j)
    )
      continue;
    group(x, 0, -17.819, 0, () =>
      creeper(0, 0, 0.042, r(1.491, 2.926), 510 + id * 5 + i, (id + i) % 3 === 1),
    );
  }
  if (id === 0) {
    bottles();
    laundry(1.37, 3.749, -14.537, pi / 2, 6.49, [
      [-2.18, 1.126, 0.796, 'shirt'],
      [-0.832, 0.996, 0.741, 'shirt', 0xd6d3b7],
      [0.974, 1.976, 1.241, 'check'],
    ]);
    foldingChair(-0.041, -14.925, 1.994, iron);
    ironBed(2.986, -17.377, 2.809, id);
  } else if (id === 1) {
    littleBike();
    potPlant(-3.623, 0, -16.803, 0.298, 1.286, 48);
    group(2.221, 0, -17.632, 0, () => {
      for (let j = 0; j < 6; j++) box(-1.455 + j * 0.551, 0.858, 0, 0.039, 1.698, 0.027, cream, 'wood');
      for (let y of [0.191, 0.978, 1.673]) box(0, y, 0.029, 3, 0.051, 0.033, cream, 'wood');
    });
    ironBed(2.323, -17.429, 3.748, id);
  } else if (id === 2) {
    marketBeds();
    potPlant(-2.396, 0, -16.652, 0.33, 0.931, 68);
  } else if (id === 3) {
    wrappedFig();
    shaft();
    ironBed(-2.149, -17.332, 4.013, id);
  } else if (id === 4) {
    ailanthus();
    for (let j = 0; j < 5; j++)
      foldingChair(0.061 + j * 0.584, -17.532, 0.038 * j, j % 2 ? green : iron, true);
    ironBed(-1.168, -11.691, 2.749, id);
  } else if (id === 5) {
    cookout();
  } else if (id === 6) {
    foldingChair(1.421, -14.183, 2.929, cream);
    ironBed(-0.096, -17.358, 3.455, id);
    potPlant(2.89, 0, -16.82, 0.358, 0.795, 61);
  } else {
    shelter();
    ironBed(-2.508, -17.404, 3.111, id);
  }
  // Dry leaves settle at fence feet in eddies. Keep the centre paths
  // uncovered where footsteps scatter them.
  for (let i = 0; i < 188; i++) {
    let x = r(-4.78, 4.78),
      z = -17.634 + r(0, 1) ** 3 * 6.273;
    if (i % 4 === 2) x = (i % 8 > 4 ? 1 : -1) * r(4.336, 4.872);
    const d = r(0.073, 0.217);
    plane(
      x,
      r(0.001, 0.0038),
      z,
      d,
      d,
      [0xe9a735, 0xae6524, 0xa24d2a, 0xbf7822][i % 4],
      'maple',
      r(0, 6.28),
      -pi / 2,
    );
  }
}
