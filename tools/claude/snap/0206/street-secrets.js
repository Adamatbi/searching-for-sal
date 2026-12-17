import { nextTo } from './curb.js';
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
  solid,
} from './render.js';
import { brass, cream, green, iron, red, glow } from './block.js';

const white = 0xffefd9,
  oak = 0x914c25;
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
// A torn string where the passenger stepped out. Only one end of the
// clasp is here. The initials match the order slip in Mina's work room.
function pearls() {
  const thread = (t) => [Math.sin(4.3 * t) * 0.039, 0.004, 0.11 * t - 0.048];
  let p = thread(0);
  for (let i = 0; i < 28; i++) {
    const r = 0.0027 + 0.0016 * Math.sin((pi * i) / 30);
    const next = thread((i + 1) / 27);
    wire(p, next, 0.00027, cream);
    if (i % 2 === 0) ball(...p, 2 * r, 2 * r, 2 * r, i === 4 ? brass : 0xffedcf, 'white', 'metal');
    p = next;
  }
  ring(0, 0.004, -0.053, 0.003, 0.00065, brass, pi / 2);
  box(0.0004, 0.002, -0.059, 0.005, 0.003, 0.007, brass);
  for (let i = 0; i < 15; i++) {
    const t = 2.4 * i;
    const w = 0.0051 + 0.002 * (1 + 0.5 * Math.cos(i));
    ball(
      0.09 * Math.cos(t) + 0.0009 * i * i,
      w / 2,
      0.075 * Math.sin(t) + 0.03,
      w,
      w,
      w,
      0xffedd7,
      'white',
      'metal',
    );
  }
  writing('monogram', ['D   +   N'], '#cc9844', '#412919');
  plane(0, 0.00352, -0.059, 0.004, 0.002, cream, 'monogram', pi / 2, -pi / 2);
}

// An offcut of the location unit's 16 mm workprint has unwound under
// the car. Seen at eight millimetres the exposures show a second hand
// reaching back through a cab window to return a missing glove.
function offcut() {
  const reel = 0.056;
  solid(0, 0.01, 0, reel * 2, 0.02, reel * 2);
  add('hub', 0, 0.0095, 0, 0.112, 0.019, 0.112, 0x7c827d, 'white', 0, 0, 0, 'metal');
  for (const t of [0.027, 0.048, 0.055]) ring(0, 0.019, 0, t, 0.00079, 0x9d9d9d, pi / 2);
  add('hub', 0, 0.0203, 0, 0.101, 0.0011, 0.101, 0x443121);
  for (let i = 0; i < 18; i++)
    ring(0, 0.0208, 0, 0.05 - i * 0.0015, 0.00032, i % 4 ? 0x301e18 : 0x7e522d, pi / 2);
  pole(0, 0.021, 0, 0.018, 0.001, cream);
  const tape = () => writing('negative', ['NIGHT FARE', 'B 37 / 6'], '#d8ad56', '#413022');
  tape();
  plane(0, 0.0216, 0, 0.027, 0.014, white, 'negative', 0.27, -pi / 2);
  const count = 21;
  canvas(
    'rushes',
    count * 65,
    136,
    (c, w, h) => {
      c.fillStyle = '#7f4b30';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < count; j++) {
        c.save();
        c.translate(j * 65, 0);
        for (const y of [9, 127]) c.clearRect(-5, y - 5, 10, 10);
        c.fillStyle = '#281918';
        c.fillRect(1, 17, 63, 102);
        c.translate(32, 68);
        c.rotate(pi / 2);
        c.fillStyle = '#c38433';
        c.fillRect(-47, -29, 94, 58);
        c.fillStyle = '#472e2a';
        c.fillRect(-46, -28, 69, 36);
        c.fillStyle = '#d7c4a1';
        c.fillRect(-44, -28, 64, 31);
        c.fillStyle = '#412e25';
        c.beginPath();
        c.arc(-32, -12, 8, 0, tau);
        c.fill();
        c.fillRect(-40, -8, 15, 12);
        c.fillRect(-41, -20, 25, 2);
        const u = -9 + Math.min(j, 13) * 2.28,
          v = 43 - 1.81 * Math.min(j, 13);
        c.lineCap = 'round';
        c.lineWidth = 6;
        c.strokeStyle = '#4f3936';
        c.beginPath();
        c.moveTo(-34, 0);
        c.lineTo(u, -10);
        c.stroke();
        c.beginPath();
        c.moveTo(46, 18);
        c.lineTo(v, -8);
        c.stroke();
        c.fillStyle = '#933221';
        c.fillRect(j < 13 ? u : v, -10, 7, 15);
        c.fillStyle = '#453333';
        for (let i = 0; i < 11; i++) c.fillRect(-47 + i * 9, 15, 4, 4);
        c.restore();
      }
    },
    false,
    1365 * 136,
  );
  const geometry = (shapes.cutting = new T.PlaneGeometry(1, 1, count * 2, 1));
  const pos = geometry.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const t = pos.getX(k) + 0.5;
    pos.setXYZ(
      k,
      0.046 + t * 0.153,
      0.00025 + 0.021 * (1 - Math.min(1, 1.79 * t)) ** 2 + 0.009 * t ** 4,
      0.017 + pos.getY(k) * 0.016 - 0.015 * Math.sin(5 * t),
    );
  }
  geometry.computeVertexNormals();
  add('cutting', 0, 0, 0, 1, 1, 1, 0xffffff, 'rushes', 0, 0, 0, 'label');
}
export function secrets() {
  shapes.seed = new T.SphereGeometry(0.5, 7, 5);
  group(0.612, 0, 11.32, 0, chessClub);
  group(10.26, 0, 6.443, 0, station);
  const [x, z] = nextTo('cherry', -0.376, 0.551);
  group(x, -0.11994, z, -0.55, pearls);
  const [u, v] = nextTo('unit', -0.074, 0.434);
  group(u, -0.11989, v, pi - 0.24, offcut);
  letters();
}
