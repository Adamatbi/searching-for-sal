// The invitation and the miniature band echo the concert bill at the Night Owl.
// Distances are in metres.
import * as T from 'three';
import {
  add,
  box,
  ball,
  plane,
  ring,
  pole,
  line,
  group,
  pi,
  pick,
  rand,
  canvas,
  shapes,
  point,
  solid,
} from './render.js';
import { brass, cream, green, iron, red, glow, steam } from './block.js';

const white = 0xffefd9,
  oak = 0x914c25,
  bronze = 0xd89240,
  plum = 0x672341;
const tau = 2 * pi;
const wire = (a, b, r, c) => line(...a, ...b, r, c, 'rod');
const dot = (x, y, z, w, h, d, c) => add('seed', x, y, z, w, h, d, c);
const peg = (x, y, z, r, h, c) => add('nut', x, y, z, 2 * r, h, 2 * r, c);
function writing(id, rows, background, ink, face = 'Georgia') {
  canvas(id, 384, Math.round((384 * rows.length) / 4), (c, w, h) => {
    c.fillStyle = background;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.font = 'bold 54px ' + face;
    c.textAlign = 'center';
    c.fillStyle = ink;
    rows.forEach((str, i) => c.fillText(str, w / 2, 96 * i + 66, w - 30));
  });
}
function bulb(x, y, z) {
  ball(x, y, z, 0.005, 0.006, 0.005, 0xffd484, 'white', 'glow');
  glow(x, y, z, 0.029);
}
function snailGarden() {
  // A spiral shell assembled from a curving, tapering tube.
  const path = [];
  for (let j = 0; j < 80; j++) {
    const t = j / 79,
      r = 0.001 + 0.019 * t * t,
      a = t * 14.48;
    path.push(new T.Vector3(r * Math.cos(a), r * Math.sin(a), 0.007 * t));
  }
  shapes.shellRidge = new T.TubeGeometry(new T.CatmullRomCurve3(path), 58, 0.001, 5, false);
  function snail(x, z, rot, k) {
    group(
      x,
      0.017,
      z,
      rot,
      () => {
        ball(0, 0.011, 0, 0.103, 0.019, 0.017, 0x996231);
        ball(0, 0.031, 0, 0.053, 0.054, 0.028, 0xa35b25);
        add('shellRidge', 0, 0.031, 0.0125, 1, 1, 1, cream);
        add('shellRidge', 0, 0.031, -0.0125, 1, 1, 1, cream, 'white', 0, pi);
        line(0.032, 0.01, 0, 0.052, 0.03, 0, 0.008, 0x855224, 'twig');
        ball(0.052, 0.029, 0, 0.016, 0.012, 0.017, 0xba7941);
        for (const s of [-1, 1]) {
          wire([0.052, 0.032, 0.004 * s], [0.064, 0.048, s * 0.012], 0.0008, 0x855224);
          dot(0.064, 0.048, 0.012 * s, 0.004, 0.004, 0.004, iron);
        }
      },
      k,
    );
  }
  snail(0.826, -0.412, 1.211, 1.65);
  snail(0.646, -0.638, 0.72, 0.74);
  snail(0.582, -0.785, 1.21, 0.46);
  // A cotton-reel footbridge supported by two halves of a walnut shell.
  for (let k = 0; k < 21; k++) {
    const t = k / 20,
      a = t * pi;
    box(
      0.711,
      0.026 + 0.046 * Math.sin(a),
      -0.584 + 0.204 * t,
      0.09,
      0.006,
      0.0095,
      k % 2 ? oak : bronze,
      'white',
      0,
      -0.58 * Math.cos(a),
    );
    if (k % 5 === 0)
      for (const s of [-1, 1]) {
        peg(0.711 + s * 0.039, 0.043 + 0.046 * Math.sin(a), -0.584 + 0.204 * t, 0.0026, 0.043, oak);
        if (k < 20)
          wire(
            [0.711 + s * 0.039, 0.062 + 0.046 * Math.sin(a), -0.584 + 0.204 * t],
            [0.711 + s * 0.039, 0.062 + 0.046 * Math.sin(a + pi / 4), -0.584 + 0.204 * (t + 0.25)],
            0.0013,
            cream,
          );
      }
  }
  for (let i = 0; i < 28; i++) {
    let x = rand(0.606, 0.968),
      z = rand(-0.3, -0.208),
      h = rand(0.048, 0.112);
    wire([x, 0.018, z], [x, h, z], 0.0018, green);
    for (let j = 0; j < 5; j++)
      dot(
        x + 0.008 * Math.cos((tau * j) / 5),
        h,
        z + 0.008 * Math.sin((tau * j) / 5),
        0.011,
        0.006,
        0.01,
        cream,
      );
    dot(x, h + 0.003, z, 0.007, 0.005, 0.007, brass);
  }
}
function chessClub() {
  solid(0, 0.031, -0.015, 0.21, 0.062, 0.237);
  const w = 0.022;
  box(0, 0.015, 0, 0.21, 0.024, 0.21, oak, 'wood');
  box(0, 0.027, 0, 0.195, 0.003, 0.195, cream);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const x = (i - 3.5) * w,
        z = (j - 3.5) * w;
      box(x, 0.029, z, w, 0.002, w, (i + j) % 2 ? 0x294643 : 0xd8aa72);
    }
  // A late game with a pawn threatening promotion.
  const pieces = [
    [0, 5, 'r'],
    [1, 3, 'p'],
    [3, 4, 'b'],
    [3, 7, 'k'],
    [6, 7, 'r'],
    [7, 5, 'p'],
    [6, 4, 'p'],
    [2, 1, 'p'],
    [2, 0, 'r'],
    [7, 0, 'k'],
    [5, 1, 'b'],
    [6, 2, 'p'],
    [1, 0, 'q'],
  ];
  pieces.forEach(([i, j, p], idx) => {
    const x = (i - 3.5) * w,
      z = (j - 3.5) * w,
      c = idx < 8 ? white : 0x361e11,
      h = p === 'p' ? 0.022 : p === 'k' ? 0.039 : 0.032;
    peg(x, 0.033, z, 0.008, 0.006, c);
    add('twig', x, 0.033 + h * 0.41, z, 0.012, h * 0.82, 0.012, c);
    if (p === 'r') {
      peg(x, 0.032 + h, z, 0.008, 0.006, c);
      for (let i = 0; i < 4; i++)
        box(
          x + 0.005 * Math.cos((i * pi) / 2),
          0.037 + h,
          z + 0.005 * Math.sin((i * pi) / 2),
          0.004,
          0.004,
          0.004,
          c,
        );
    } else {
      peg(x, 0.026 + h, z, 0.006, 0.002, c);
      dot(x, 0.032 + h, z, 0.013, 0.013, 0.013, c);
      if (p === 'k') {
        peg(x, 0.041 + h, z, 0.0014, 0.012, c);
        box(x, 0.043 + h, z, 0.009, 0.002, 0.003, c);
      }
    }
  });
  box(0, 0.034, -0.13, 0.102, 0.062, 0.029, 0x76371f);
  for (const s of [-1, 1]) {
    add('hub', 0.023 * s, 0.038, -0.114, 0.037, 0.002, 0.037, cream, 'white', pi / 2);
    box(0.023 * s, 0.038, -0.111, 0.002, 0.026, 0.002, iron, 'white', 0, 0, s * 0.8);
    peg(0.023 * s, s === 1 ? 0.073 : 0.066, -0.13, 0.008, 0.012, brass);
  }
  writing('chess', ['PERRY  •  CHESS CLUB'], '#253432', '#ffe3b6');
  plane(0, 0.016, 0.106, 0.197, 0.024, 0xffffff, 'chess');
}
function station() {
  solid(0, 0.071, -0.053, 0.378, 0.142, 0.039);
  const steel = 0xacaca0;
  box(0, 0.066, -0.064, 0.366, 0.132, 0.014, 0xe3d6bc);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 10; i++)
      box(
        (i - 4.5) * 0.036,
        0.01 + j * 0.017,
        -0.054,
        0.034,
        0.015,
        0.004,
        j === 1 || j === 6 ? green : 0xbcb29e,
      );
  writing('tube', ['Hudson Street'], '#231f1e', '#fff4dd', 'Arial');
  plane(0, 0.096, -0.05, 0.226, 0.048, white, 'tube');
  for (let s of [-1, 1]) {
    box(0.182 * s, 0.067, -0.024, 0.012, 0.134, 0.094, 0x2a5246);
    peg(0.158 * s, 0.06, 0.083, 0.005, 0.12, green);
    ball(0.158 * s, 0.128, 0.083, 0.026, 0.026, 0.026, 0x4fb57a, 'white', 'glow');
    glow(0.158 * s, 0.128, 0.083, 0.043);
    for (let i = 0; i < 5; i++) peg(0.158 * s, 0.023, 0.08 - i * 0.022, 0.002, 0.045, green);
    wire([0.158 * s, 0.046, -0.024], [0.158 * s, 0.046, 0.085], 0.003, green);
  }
  box(0, 0.134, -0.021, 0.388, 0.014, 0.112, green);
  for (let i = -3; i <= 3; i++) bulb(i * 0.044, 0.125, 0.018);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.063;
    box(x, 0.027, -0.008, 0.015, 0.054, 0.056, steel);
    wire([x, 0.038, -0.014], [x + 0.042, 0.021, 0.001], 0.002, iron);
    wire([x, 0.038, -0.014], [x + 0.042, 0.054, 0.002], 0.002, iron);
    dot(x, 0.056, -0.008, 0.007, 0.003, 0.008, i === 1 ? red : green);
  }
}
function letters() {
  writing('post', ['To Sal', '46 Hudson St', 'New York, NY'], '#eedcaf', '#403530');
  writing('invite', ['PARK ROW TRIO', 'NIGHT OWL   •   WED 8 PM'], '#1e354e', '#efd7ae');
  for (let i = 0; i < 9; i++) {
    const x = rand(0.628, 1.04),
      z = rand(6.082, 6.46),
      a = rand(-0.65, 0.65);
    group(x, 0.006 + i * 0.002, z, a, () => {
      box(0, 0, 0, 0.131, 0.001, 0.087, pick([cream, white, 0xbfc89c]));
      plane(0, 0.001, 0, 0.129, 0.085, 0xffffff, i === 7 ? 'invite' : 'post', 0, -pi / 2);
      box(0.043, 0.002, -0.025, 0.021, 0.001, 0.028, red);
      for (let k = 0; k < 3; k++) box(0.038, 0.0029, -0.031 + k * 0.005, 0.037, 0.0007, 0.001, iron);
    });
  }
  group(0.932, 0, 6.59, 0.36, () => {
    box(0, 0.029, 0, 0.12, 0.058, 0.102, 0x835738);
    for (const x of [-0.031, 0.031]) box(x, 0.03, 0, 0.007, 0.065, 0.106, 0x47281a);
    for (let k = 0; k < 14; k++)
      box(0, 0.063 + k * 0.002, 0.009, 0.099, 0.002, 0.059, k % 2 ? cream : 0xc5a981, 'white', 0.03 * k);
    plane(0, 0.091, 0.009, 0.1, 0.055, white, 'invite', 0.39, -pi / 2);
  });
}
function jewels() {
  solid(0, 0.02, -0.005, 0.247, 0.04, 0.153);
  box(0, 0.017, 0, 0.25, 0.034, 0.143, 0x833044);
  box(0, 0.034, 0, 0.235, 0.003, 0.133, 0x3d1827);
  box(0, 0.08, -0.075, 0.251, 0.125, 0.021, plum);
  box(0, 0.081, -0.063, 0.239, 0.11, 0.006, cream);
  writing('rings', ['R O S E   &   C O.'], '#ebd5a4', '#52331a');
  plane(0, 0.102, -0.058, 0.209, 0.035, white, 'rings', 0, 0, 0, 'glow');
  for (let j = 0; j < 45; j++) {
    const t = (tau * j) / 45;
    dot(0.079 * Math.sin(t), 0.041, 0.048 * Math.cos(t), 0.012, 0.012, 0.012, j % 5 === 0 ? brass : white);
  }
  for (const x of [-0.023, 0.023]) {
    ring(x, 0.054, 0, 0.019, 0.003, brass);
    glow(x, 0.078, 0, 0.009);
    add('pebble', x, 0.078, 0, 0.018, 0.018, 0.018, x < 0 ? 0x61c5cc : 0xce4938, 'white', 0, 0, 0, 'metal');
  }
  for (let j = 0; j < 31; j++)
    dot(
      0.117 + j * 0.004,
      0.004,
      0.061 + 0.045 * Math.sin(j * 0.19),
      0.007,
      0.007,
      0.007,
      j % 3 ? cream : brass,
    );
}
function stage() {
  solid(0, 0.052, -0.002, 0.277, 0.104, 0.111);
  box(0, 0.007, 0, 0.281, 0.014, 0.112, 0x722638);
  box(0, 0.059, -0.049, 0.268, 0.097, 0.008, 0x312e49);
  writing('trio', ['PARK  ROW  TRIO'], '#152345', '#ffe198');
  plane(0, 0.091, -0.043, 0.186, 0.031, white, 'trio', 0, 0, 0, 'glow');
  for (let i = 0; i < 7; i++) bulb((i - 3) * 0.041, 0.107, -0.034);
  for (let j = 0; j < 12; j++) {
    let x = -0.131 + j * 0.005;
    box(x, 0.032, -0.001, 0.0049, 0.035, 0.046, cream);
    if (j % 3 !== 1) box(x + 0.002, 0.051, -0.011, 0.0025, 0.004, 0.025, iron);
  }
  box(-0.104, 0.046, -0.029, 0.064, 0.061, 0.015, 0x2c2526);
  box(-0.104, 0.074, -0.021, 0.03, 0.023, 0.002, cream);
  for (let j = 0; j < 5; j++) box(-0.104, 0.067 + j * 0.003, -0.019, 0.026, 0.001, 0.001, iron);
  // Brass drums and a suspended cymbal.
  add('hub', 0, 0.035, 0, 0.04, 0.028, 0.04, red, 'white', pi / 2);
  add('hub', 0, 0.035, 0.015, 0.038, 0.002, 0.038, cream, 'white', pi / 2);
  for (const s of [-1, 1]) {
    peg(0.031 * s, 0.037, -0.008, 0.001, 0.046, chrome);
    pole(0.031 * s, 0.052, -0.008, 0.014, 0.015, brass);
    pole(0.031 * s, 0.06, -0.008, 0.013, 0.002, white);
  }
  wire([0.047, 0.013, 0.008], [0.047, 0.079, 0.008], 0.0011, chrome);
  ball(0.047, 0.073, 0.008, 0.038, 0.004, 0.038, brass);
  // Double bass with bridge and four strings.
  for (const [y, w] of [
    [0.034, 0.04],
    [0.057, 0.031],
  ])
    ball(0.093, y, 0.006, w, 0.035, 0.014, oak);
  box(0.093, 0.068, 0.008, 0.007, 0.064, 0.009, iron);
  box(0.093, 0.036, 0.014, 0.023, 0.002, 0.006, cream);
  for (let k = 0; k < 4; k++)
    wire([0.09 + k * 0.002, 0.028, 0.016], [0.09 + k * 0.002, 0.098, 0.014], 0.00026, brass);
  for (let k = 0; k < 3; k++) {
    const x = k * 0.085 - 0.086;
    peg(x, 0.018, 0.094, 0.004, 0.031, iron);
    pole(x, 0.034, 0.094, 0.018, 0.004, brass);
    pole(x, 0.037, 0.094, 0.018, 0.004, plum);
  }
}
const chrome = 0xb6aca1;
function diner() {
  solid(0, 0.047, -0.018, 0.342, 0.094, 0.106);
  writing('diner', ['NIGHT  OWL  DINER'], '#295656', '#fed090');
  box(0, 0.065, -0.067, 0.385, 0.13, 0.018, green);
  plane(0, 0.105, -0.057, 0.281, 0.037, cream, 'diner', 0, 0, 0, 'glow');
  for (let i = -4; i <= 4; i++) bulb(i * 0.044, 0.131, -0.051);
  box(0, 0.034, 0, 0.317, 0.066, 0.072, 0xadb7ab);
  for (let i = 0; i < 17; i++) box((i - 8) * 0.018, 0.034, 0.036, 0.008, 0.064, 0.003, 0x787674);
  box(0, 0.067, 0, 0.327, 0.008, 0.087, red);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.063;
    pole(x, 0.007, 0.072, 0.016, 0.009, chrome);
    peg(x, 0.024, 0.072, 0.005, 0.034, chrome);
    pole(x, 0.043, 0.072, 0.019, 0.009, red);
    pole(x, 0.073, 0.017, 0.015, 0.003, cream);
    if (i === 1) {
      for (let k = 0; k < 4; k++) pole(x, 0.076 + k * 0.003, 0.017, 0.012, 0.003, bronze);
      box(x, 0.088, 0.017, 0.009, 0.002, 0.008, cream);
    } else {
      pole(x, 0.082, 0.017, 0.008, 0.016, cream);
      pole(x, 0.09, 0.017, 0.007, 0.001, oak);
      ring(x + 0.008, 0.082, 0.017, 0.004, 0.0014, cream);
    }
  }
  steam.push([point(-0.126, 0.091, 0.017), 0.021]);
  for (let i = 0; i < 4; i++) {
    const x = 0.083 + 0.017 * i;
    pole(x, 0.083, -0.022, 0.006, 0.024, i % 2 ? red : brass);
    peg(x, 0.098, -0.022, 0.003, 0.006, white);
  }
}
export function secrets() {
  shapes.seed = new T.SphereGeometry(0.5, 7, 5);
  snailGarden();
  group(0.612, 0, 11.32, 0, chessClub);
  group(10.26, 0, 6.443, 0, station);
  group(7.674, -0.118, 5.27, pi, jewels);
  group(3.747, -0.118, 12.906, -pi / 2, diner);
  group(3.099, -0.118, -11.901, pi / 2, stage);
  letters();
}
