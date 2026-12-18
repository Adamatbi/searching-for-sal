import * as T from 'three';
import { animateParts, add, box, group, wall, solid, ball, pole, ring, line, plane, pi } from './render.js';
import { label, brass, cream, iron } from './block.js';
import { blade } from './vines.js';
import { variation } from './street-trees.js';
import { lightsAlong } from './patio.js';

const pine = 0xa06f3d,
  walnut = 0x674328,
  zinc = 0x9a9584,
  ivy = 0x566b29;
const { cos, sin } = Math;
function tomato(x, z, r) {
  group(x, 0, z, 0, () => {
    for (let s of [-1, 1]) line(0.212 * s, 0.136, 0.063, 0.03 * s, 1.75, 0.09, 0.014, pine, 'twig', 'wood');
    let a = 0,
      b = 0.284,
      c = 0;
    for (let i = 0; i < 16; i++) {
      const X = 0.087 * sin(i * 0.87),
        Y = 0.392 + i * 0.081,
        Z = 0.108 * cos(i * 0.681);
      line(a, b, c, X, Y, Z, 0.008, ivy, 'twig');
      a = X;
      b = Y;
      c = Z;
      const u = X + r(-0.32, 0.27),
        v = Y + r(-0.096, 0.166),
        w = Z + r(-0.19, 0.19);
      line(a, b, c, u, v, w, 0.005, ivy, 'twig');
      for (let j = 0; j < 6; j++) {
        const q = (j + 1) / 6;
        blade(
          X + (u - X) * q,
          Y + (v - Y) * q,
          Z + (w - Z) * q,
          r(0.117, 0.221),
          0.073,
          j * 2.394,
          r(-0.861, 0.583),
          [0x44642a, 0x897d2f, 0x7f9731][(i + j) % 3],
          'lanceolate',
          j * 0.217,
        );
      }
      if (i % 3 === 1) {
        for (let j = 0; j < 5; j++) {
          const d = r(0.041, 0.069),
            X = u + 0.046 * cos(j * 2.39),
            Y = v - 0.035 - 0.03 * j,
            Z = w + 0.04 * sin(j * 2.39);
          line(u, v, w, X, Y, Z, 0.0024, 0x69803b, 'twig');
          ball(X, Y, Z, d, d * 1.05, d, [0xe94617, 0xb92911, 0xdd7d19, 0xaba12e][Math.floor(r(0, 4))]);
          for (let t = 0; t < 4; t++)
            blade(X, Y + d * 0.5, Z, 0.022, 0.007, t * 1.571, 0.336, ivy, 'lanceolate');
        }
      }
    }
    for (let y of [0.73, 1.314]) ring(0, y, 0.066, 0.162, 0.004, 0xdbc493, pi / 2);
  });
}
function daubs(x, z, r) {
  for (let i = 0; i < 21; i++) {
    const a = 2.399 * i,
      t = Math.sqrt(i / 21),
      u = x + 0.286 * t * sin(a),
      v = 0.761 - 0.178 * t * t + r(-0.113, 0.103),
      q = z + 0.285 * t * cos(a);
    line(x, 0.283, z, u, v, q, 0.004, ivy, 'twig');
    for (let k = 0; k < 5; k++) {
      const j = k / 7;
      blade(
        x + (u - x) * j,
        0.304 + (v - 0.304) * j,
        z + (q - z) * j,
        0.171,
        0.046,
        k * 2.399,
        a * 0.003 - 0.276,
        ivy,
        'lanceolate',
      );
    }
    ball(u, v, q, 0.079, 0.064, 0.078, i % 4 === 0 ? 0xd54e14 : 0xd68015);
    for (let k = 0; k < 18; k++) {
      const rad = 0.046 * Math.sqrt(k / 19),
        b = k * 2.399;
      add(
        'pebble',
        u + rad * sin(b),
        v + 0.032 - rad * 0.373,
        q + rad * cos(b),
        0.032,
        0.026,
        0.029,
        [0xeb5812, 0xffce20, 0xff9721][i % 3],
        'white',
        0.031 * k,
        b,
        0,
        'petal',
      );
    }
  }
}
function crate(x, z, turn, c, sowing, seed) {
  const r = variation(seed);
  group(x, 0, z, turn, () => {
    for (let s of [-1, 1]) {
      for (let h of [0.029, 0.101, 0.257, 0.328]) {
        box(0, h, 0.239 * s, 0.521, 0.033, 0.017, c);
        box(0.251 * s, h, 0, 0.019, 0.029, 0.484, c);
      }
      for (let j = -5; j <= 5; j++) {
        const t = 0.047 * j;
        box(t, 0.173, s * 0.239, 0.015, 0.316, 0.024, c);
        box(0.252 * s, 0.172, t, 0.026, 0.31, 0.013, c);
      }
      box(0, 0.283, 0.248 * s, 0.208, 0.055, 0.032, c);
      box(0, 0.283, 0.269 * s, 0.151, 0.026, 0.006, iron);
    }
    box(0, 0.154, 0, 0.474, 0.288, 0.447, 0x3c3127, 'stone');
    solid(0, 0.17, 0, 0.508, 0.331, 0.492);
    if (sowing === 'gold') daubs(0, 0, r);
    if (sowing === 'heirloom') tomato(0, 0, r);
    if (sowing === 'runners') {
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * pi) / 3;
        line(
          0.21 * sin(a),
          0.24,
          0.21 * cos(a),
          -0.052 * sin(a),
          2.051,
          -0.052 * cos(a),
          0.012,
          pine,
          'twig',
          'wood',
        );
        let x = 0.21 * sin(a),
          z = 0.21 * cos(a),
          y = 0.33;
        for (let j = 1; j < 22; j++) {
          const t = 0.211 - j * 0.011;
          const u = t * sin(a) + 0.042 * sin(j * 1.311),
            v = 0.33 + j * 0.069,
            q = t * cos(a) + 0.042 * cos(j * 1.311);
          line(x, y, z, u, v, q, 0.004, ivy, 'twig');
          blade(u, v, q, 0.164, 0.149, j * 2.4, r(-0.39, 0.712), j % 4 ? 0x718639 : 0xc1a627);
          if (j % 5 === 0) line(u, v, q, u + 0.028, v - 0.151, q + 0.039, 0.0125, 0x899626, 'twig');
          x = u;
          y = v;
          z = q;
        }
      }
      for (let z of [1.569, 1.581, 1.596]) ring(0, z, 0, 0.069, 0.006, 0xd9bd92, pi / 2 - 0.063);
    }
  });
}
function loft() {
  group(-3.97, 0, -2.61, pi / 2, () => {
    for (let s of [-1, 1])
      for (let j of [-1, 1]) {
        box(s * 0.984, 1.036, j * 0.424, 0.073, 2.072, 0.074, walnut, 'wood');
        solid(s * 0.984, 1.036, j * 0.424, 0.074, 2.072, 0.074);
      }
    for (let j = 0; j < 18; j++)
      box(-0.968 + j * 0.114, 1.253, -0.442, 0.112, 1.61, 0.027, j % 3 ? pine : 0xae7041, 'wood');
    for (let s of [-1, 1])
      for (let j = 0; j < 12; j++) {
        box(s * 0.956, 0.53 + j * 0.127, 0, 0.05, 0.125, 0.87, pine, 'wood');
      }
    for (let h of [0.459, 1.188, 1.917]) box(0, h, 0, 2.085, 0.068, 0.956, pine, 'wood');
    solid(0, 1.198, 0, 2.034, 1.562, 0.903);
    box(0, 2.123, 0, 2.291, 0.071, 1.217, zinc, 'white', 0, 0.102);
    for (let k = 0; k < 20; k++)
      box(-1.086 + 0.114 * k, 2.169, 0, 0.037, 0.032, 1.223, iron, 'white', 0, 0.102);
    for (let k = -1; k <= 1; k++) {
      const x = k * 0.644;
      for (let j = 0; j < 2; j++) {
        const y = 0.846 + 0.718 * j;
        for (let s of [-1, 1]) {
          box(x + 0.294 * s, y, 0.463, 0.056, 0.697, 0.067, pine, 'wood');
          box(x, y + 0.294 * s, 0.463, 0.584, 0.068, 0.066, pine, 'wood');
        }
        if (j && k === 1) {
          wall(x, y - 0.25, 0.68, 0.701, 0.049, 0.607, walnut, 'wood');
          continue;
        }
        for (let i = -4; i <= 4; i++) {
          box(x + 0.061 * i, y, 0.466, 0.007, 0.544, 0.008, zinc);
          box(x, y + 0.061 * i, 0.466, 0.543, 0.008, 0.007, zinc);
        }
        for (let i = -1; i <= 1; i++)
          box(x + 0.141 * i, y - 0.019, 0.526, 0.022, 0.543, 0.039, walnut, 'wood');
        box(x - 0.271, y + 0.023, 0.529, 0.168, 0.039, 0.022, brass);
        for (let q of [-1, 1]) box(x + 0.291, y + q * 0.179, 0.527, 0.113, 0.041, 0.014, iron);
      }
    }
    box(0, 1.986, 0.505, 1.648, 0.202, 0.044, 0x234a46);
    plane(
      0,
      1.987,
      0.53,
      1.591,
      0.18,
      cream,
      label('homing', 'DO NOT SHUT THE TRAP  •  BIRDS OUT TILL DARK', '#214138', '#f8d288', 'Georgia', 9),
      0,
      0,
      0,
      'sign',
    );
    ring(-0.572, 0.037, 1.164, 0.194, 0.015, zinc, pi / 2);
    pole(-0.572, 0.019, 1.164, 0.201, 0.039, zinc, 'white', 'metal');
    pole(-0.572, 0.04, 1.164, 0.173, 0.003, 0x668682, 'white', 'metal');
    solid(-0.572, 0.025, 1.164, 0.341, 0.05, 0.346);
  });
}
// A racing pigeon heads out across the avenue and folds its primaries
// as it drops back to the open trap. Reuse the same transform for every
// feather on a wing. The two wing strokes have independent pivots.
function returnFlight() {
  const path = new T.CatmullRomCurve3(
    [
      [0, 0, 0],
      [2.141, 1.071, 0.723],
      [4.64, 3.946, 5.407],
      [10.4, 5.86, 11.413],
      [19, 7.3, 14.53],
      [23, 8.25, 8.41],
      [16.3, 7.106, 0.973],
      [8.882, 4.603, 0.911],
      [2.071, 0.976, 0.221],
      [0, 0, 0],
    ].map((v) => new T.Vector3(...v)),
    false,
    'catmullrom',
    0.471,
  );
  const pos = new T.Vector3(),
    fwd = pos.clone(),
    wing = new T.Matrix4(),
    rot = new T.Euler();
  let last = -1,
    roll = 0,
    heading = 0,
    lean = 0,
    up = 0;
  function frame(t) {
    if (t === last) return;
    last = t;
    const age = (t + 2) % 27.72;
    const q = Math.max(0, Math.min(1, (age - 7.5) / 12.546));
    path.getPointAt(q, pos);
    path.getTangentAt(q, fwd);
    heading = Math.atan2(fwd.x, fwd.z);
    const active = q > 0 && q < 1;
    if (q === 1) {
      const turn = Math.min(1, Math.max(0, (age - 21.2) * 0.61));
      if (heading < 0) heading += pi * 2;
      heading += turn * (1.2418 - heading);
    }
    const hop = !active && age > 5.12 && age < 5.48 ? sin(((age - 5.12) * pi) / 0.36) : 0;
    up = Math.min(1, q * 24, (1 - q) * 24);
    lean = -0.28 * fwd.y * up;
    const bank = 0.3 * sin(q * 10);
    roll = up * bank;
    pos.y += 0.097 * hop + 0.0044 * sin(t * 5.194);
  }
  group(-3.133, 1.339, -3.254, 0, () => {
    const moving = (pose, build) => animateParts(0, 0, 0, pose, build, 86);
    function move(m, t) {
      frame(t);
      return m.makeRotationFromEuler(rot.set(lean, heading, roll, 'YXZ')).setPosition(pos);
    }
    moving(move, () => {
      add('ball', 0, 0.081, 0, 0.108, 0.098, 0.241, 0x74767d, 'white', -0.184);
      add('ball', 0, 0.129, 0.078, 0.084, 0.131, 0.071, 0x405259, 'white', 0.513);
      ball(0, 0.184, 0.102, 0.068, 0.065, 0.077, 0x3a3c47);
      for (let s of [-1, 1]) {
        ball(0.032 * s, 0.189, 0.117, 0.007, 0.008, 0.008, 0xef9b51);
        line(s * 0.02, 0.062, 0.014, s * 0.02, 0.006, -0.014, 0.004, 0xbd6764, 'twig');
        line(s * 0.02, 0.005, -0.014, s * 0.02, 0.004, 0.028, 0.004, 0xd08d73, 'twig');
      }
      line(0, 0.179, 0.146, 0, 0.176, 0.166, 0.008, iron, 'twig');
      for (let i = -3; i <= 3; i++)
        add('ball', i * 0.011, 0.085, -0.121, 0.032, 0.018, 0.167, 0x36393e, 'white', 0.106, -i * 0.097);
    });
    for (let s of [-1, 1]) {
      moving(
        (m, t) => {
          move(m, t);
          const stroke = 0.837 * sin(2 * pi * t * 5.21) + 0.143;
          const spread = 0.102 + 1.446 * up;
          const sweep = rot.set(-stroke * up, s * (pi - spread), -0.243 * s * up, 'YXZ');
          m.multiply(wing.makeTranslation(s * 0.039, 0.103, 0.024)).multiply(
            wing.makeRotationFromEuler(sweep),
          );
        },
        () => {
          ball(0, 0, 0.089, 0.148, 0.046, 0.233, 0x989499);
          for (let j = 0; j < 10; j++) {
            add(
              'ball',
              (j - 4.5) * 0.012,
              0,
              0.19,
              0.037,
              0.017,
              0.29 - 0.003 * j * j,
              j % 3 ? 0x666a71 : 0x3c404a,
              'white',
              0,
              0.057 * (j - 4.5),
              0,
            );
          }
        },
      );
    }
  });
}
export function terraceGarden() {
  loft();
  returnFlight();
  const colors = [0x30453d, 0x20385a, 0x813b27, 0x6d261c, 0x38493c];
  for (let i = 0; i < 5; i++)
    crate(
      -1.863 + 0.759 * i,
      -0.913 - 0.173 * sin(i * 0.914),
      0.109 * sin(i),
      colors[i],
      ['gold', 'heirloom', 'gold', 'runners', 'heirloom'][i],
      827 + i,
    );
  for (let j = 0; j < 3; j++)
    crate(3.922, -1.512 - j * 0.894, 0.104 * j, colors[j + 1], ['gold', 'runners', 'heirloom'][j], 8293 + j);
  for (let k = 0; k < 20; k++) {
    const x = -2.465 + 0.235 * k;
    box(x, 0.006, -1.681, 0.219, 0.014, 0.617, k % 3 ? 0x7e6145 : 0x896446, 'wood');
    for (let s of [-1, 1]) pole(x, 0.014, -1.679 + s * 0.231, 0.007, 0.002, 0x777267);
  }
  for (let [x, z] of [
    [-4.263, -0.935],
    [3.463, -0.943],
    [3.597, -4.062],
  ]) {
    pole(x, 1.456, z, 0.028, 2.916, iron);
    solid(x, 1.456, z, 0.059, 2.917, 0.061);
  }
  lightsAlong([-4.263, 2.841, -0.935], [3.46, 2.839, -0.94], 0.561, 18);
  lightsAlong([3.46, 2.846, -0.94], [3.601, 2.85, -4.051], 0.203, 7);
  lightsAlong([3.597, 2.842, -4.062], [3.849, 1.472, -4.552], 0.128, 3);
}
