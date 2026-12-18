import { hand } from './handwriting.js';
import { timepieces } from './timepieces.js';
import * as T from 'three';
import {
  add,
  box,
  ball,
  pole,
  wall,
  group,
  line,
  ring,
  solid,
  plane,
  pi,
  canvas,
  shapes,
  animateParts,
} from './render.js';
import { label, brass, cream, glow, iron } from './block.js';
import { eased } from './edges.js';
import { variation } from './street-trees.js';
import { sheet } from './paper.js';
import { strikers } from './brass/strikes.js';
const { sin, cos } = Math;
const burl = 0x723721,
  heart = 0x59291d,
  figured = 0x904529,
  black = 0x1b191b,
  gold = 0xe2a750,
  silver = 0xb3b6b2,
  ink = 0x191b1b,
  ox = 0x471420;
const sides = [-1, 1];

function turned(x, y, z, r, H, c, mode = 'metal') {
  pole(x, y, z, r, H, c, 'white', mode);
  for (let s of sides) {
    const Y = y + s * (H / 2 - r * 0.33);
    pole(x, Y, z, r * 1.11, r * 0.67, brass, 'white', 'metal');
    ring(x, Y - s * r * 0.55, z, r, 0.091 * r, c, pi / 2);
  }
}
function moulding(x, y, z, w, h, d, c) {
  eased(x, y, z, w, h, d, c, 0, 0, 0, 'lit', 'wood');
  eased(x, y - 0.47 * h, z, w + 0.027, h * 0.31, d + 0.022, heart, 0, 0, 0, 'lit', 'wood');
  box(x, y - 0.335 * h, z + d * 0.509, w - 0.011, 0.0043, 0.011, 0xc38542);
}
function halfMoon() {
  // A hand-painted lunar arch. Brass with a dark blue night sky,
  // repoussé stars, a face and two small bits of river bank.
  canvas(
    'lunette',
    624,
    324,
    (c, w, h) => {
      const r = variation(74673);
      c.translate(312, 313);
      c.beginPath();
      c.arc(0, 0, 309, pi, pi * 2);
      c.closePath();
      c.clip();
      c.fillStyle = '#d2a44c';
      c.fillRect(-312, -312, 624, 315);
      c.fillStyle = '#1b2934';
      c.font = 'bold 18px Georgia';
      c.textAlign = 'center';
      for (let i = -14; i <= 14; i++) {
        c.save();
        c.rotate((i * pi) / 29.5);
        c.fillText(i + 15, 0, -282);
        c.fillRect(-1, -274, 2, 7);
        c.restore();
      }
      function coin(x, y, r, bg) {
        c.fillStyle = bg;
        c.beginPath();
        c.arc(x, y, r, 0, pi * 2);
        c.fill();
      }
      coin(0, 0, 263, '#162b3d');
      coin(0, 0, 257, '#294861');
      for (let j = 0; j < 63; j++) {
        const a = r(-pi, 0),
          v = r(42, 252);
        coin(v * cos(a), v * sin(a), r(1, 3.6), '#ffe6a1');
      }
      coin(-73, -95, 111, '#1e3541');
      coin(-73, -95, 107, '#d89f47');
      coin(-78, -97, 101, '#f9d98c');
      c.lineWidth = 4;
      c.strokeStyle = '#81451f';
      for (let s of sides) {
        const x = -73 + s * 47;
        c.beginPath();
        c.ellipse(x, -128, 25, 7, 0, pi, 2 * pi);
        c.stroke();
        c.beginPath();
        c.ellipse(x, -109, 17, 8, 0, 0, 2 * pi);
        c.stroke();
        coin(x + 2, -112, 8, '#61291c');
        const g = c.createRadialGradient(x, -75, 0, x, -75, 31);
        g.addColorStop(0, '#c95132a1');
        g.addColorStop(1, '#ae482000');
        coin(x, -75, 33, g);
      }
      c.beginPath();
      c.moveTo(-70, -115);
      c.lineTo(-83, -82);
      c.lineTo(-68, -80);
      c.stroke();
      c.beginPath();
      c.ellipse(-69, -59, 33, 14, 0.03, 0.24, pi - 0.28);
      c.stroke();
      for (let s of sides) {
        const x = s * 254;
        coin(x, 17, 112, '#bc9138');
        coin(x, 17, 106, '#8dbea9');
        c.fillStyle = '#234535';
        for (let j = -4; j <= 4; j++) {
          c.beginPath();
          c.moveTo(x + j * 17, -8);
          c.lineTo(x + j * 17 + 12, -r(22, 67));
          c.lineTo(x + j * 17 + 29, -8);
          c.fill();
        }
        c.fillStyle = '#f1ce89';
        c.fillRect(x - 12, -45, 36, 41);
        c.fillStyle = '#a34720';
        c.fillRect(x - 15, -51, 42, 8);
        c.fillRect(x - 3, -23, 12, 20);
      }
    },
    false,
    128000,
  );
}
function swan() {
  for (let s of sides) {
    const name = s === 1 ? 'swanR' : 'swanL';
    const a = new T.Shape();
    a.moveTo(s * 0.458, 0);
    a.bezierCurveTo(0.326 * s, 0.007, 0.319 * s, 0.229, 0.159 * s, 0.245);
    a.bezierCurveTo(0.029 * s, 0.258, 0.021 * s, 0.112, 0.129 * s, 0.126);
    a.bezierCurveTo(0.203 * s, 0.129, 0.166 * s, 0.211, 0.129 * s, 0.169);
    a.bezierCurveTo(0.079 * s, 0.183, 0.112 * s, 0.227, 0.161 * s, 0.211);
    a.bezierCurveTo(0.276 * s, 0.171, 0.238 * s, 0.002, 0.382 * s, -0.069);
    a.lineTo(s * 0.458, -0.066);
    a.closePath();
    shapes[name] = new T.ExtrudeGeometry(a, {
      depth: 0.213,
      bevelSize: 0.004,
      bevelThickness: 0.008,
      curveSegments: 13,
    });
    add(name, 0, 2.402, 0.117, 1, 1, 1, burl, 'wood');
    ring(s * 0.133, 2.57, 0.344, 0.028, 0.0054, gold);
    ball(s * 0.133, 2.57, 0.345, 0.034, 0.035, 0.025, brass, 'white', 'metal');
  }
  for (const s of [-1, 0, 1]) {
    const y = s ? 2.382 : 2.502,
      x = 0.411 * s;
    pole(x, y + 0.052, 0.221, 0.041, 0.116, heart, 'wood');
    pole(x, y + 0.116, 0.221, 0.047, 0.012, gold);
    ball(x, y + 0.173, 0.221, 0.102, 0.112, 0.102, gold, 'white', 'metal');
    add('cap', x, y + 0.252, 0.221, 0.042, 0.078, 0.042, gold, 'white', 0, 0, 0, 'metal');
    pole(x, y + 0.291, 0.221, 0.007, 0.042, brass);
  }
}
function dates() {
  canvas(
    'service',
    630,
    222,
    (c, w, h) => {
      const random = variation(2004);
      c.save();
      c.translate(23, 65);
      c.rotate(0.044);
      for (const [i, mark] of ['cl’d   J.A.   1908', 'M.K.    3/71', 'S.B.   10/26'].entries()) {
        const x = i === 1 ? 255 : i === 2 ? 113 : 9;
        const y = i === 0 ? 0 : i === 1 ? 48 : 111;
        c.save();
        c.translate(x, y);
        c.rotate(random(-0.135, 0.052));
        c.font = [hand('j auerbach 1908', 57), hand('m k clock repairer 1971', 49), hand('s b clock mark', 54)][i];
        c.fillStyle = '#1b0f0c';
        // The shadow of the scratch is the same stroke, a little lower.
        c.translate(0, 2.6);
        c.fillText(mark, 0, 0);
        c.translate(0, -2.6);
        c.fillStyle = ['#ddc795ad', '#9b9c978c', '#e9dec5bd'][i];
        c.fillText(mark, 0, 0);
        c.restore();
      }
      c.restore();
    },
    false,
    93000,
  );
  canvas(
    'setBack',
    410,
    240,
    (c, w, h) => {
      c.fillStyle = '#e3c87c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#5a3927';
      c.translate(31, 62);
      c.rotate(-0.085);
      c.font = hand('brass and bell bench', 50, 'pencil');
      c.fillText('Set back 1 hr', 3, 36);
      c.fillText('Sun.  Nov  1', 5, 112);
      c.fillRect(6, 121, 207, 3);
      c.fillRect(8, 125, 213, 2);
    },
    false,
    61000,
  );
}
function serviceDoor() {
  dates();
  const a = 0.148;
  group(0.334, 0, 0.308, a, () =>
    group(-0.334, 0, 0, 0, () => {
      // Split the narrow diagonal screen into collision strips so the
      // opening at the latch is passable despite the projecting lower rail.
      for (let i = 0; i < 9; i++) solid(0.0742 * (i - 4), 0.753, 0, 0.0743, 1.5, 0.025);
      for (let s of sides) {
        box(s * 0.304, 0.757, 0, 0.059, 1.497, 0.029, figured, 'wood');
        pole(s * 0.276, 0.862, 0.021, 0.007, 1.127, brass);
        pole(s * 0.268, 0.862, 0.018, 0.005, 1.127, heart);
      }
      box(0, 0.148, 0, 0.554, 0.292, 0.031, heart, 'wood');
      eased(0, 0.157, 0.023, 0.481, 0.197, 0.036, burl, 0, 0, 0, 'lit', 'wood');
      box(0, 0.282, 0.025, 0.567, 0.024, 0.032, figured, 'wood');
      box(0, 1.45, 0, 0.554, 0.145, 0.031, burl, 'wood');
      plane(0, 0.836, 0.003, 0.549, 1.095, 0xffffff, 'white', 0, 0, 0, 'vitrine');
      plane(0.048, 0.112, -0.0158, 0.21, 0.074, 0xffffff, 'service', pi, 0, 0, 'sign');
      plane(-0.134, 0.172, -0.016, 0.142, 0.083, 0xffffff, 'setBack', pi, 0, 0.122);
      for (let y of [0.251, 0.914, 1.417]) turned(0.338, y, 0, 0.012, 0.086, gold);
      ball(-0.307, 0.65, 0.039, 0.042, 0.043, 0.056, brass, 'white', 'metal');
      add('pole', -0.307, 0.65, 0.018, 0.049, 0.027, 0.049, heart, 'white', pi / 2);
    }),
  );
}
// A seven-day movement. Each winding cylinder travels down
// the trunk over its run. Both strands feed the pulley as the weight descends.
function weights() {
  for (const s of sides) {
    const x = 0.214 * s,
      z = 0.151,
      drop = s > 0 ? 0.886 : 0.622;
    const fall = (t) => 0.257 * ((t / 604800) % 1);
    animateParts(
      x,
      1.548,
      z,
      (m, t) => m.makeScale(1, 1 + fall(t) / drop, 1),
      () => {
        for (let i = 0; i < 2; i++) {
          const X = x + (i - 0.5) * 0.037;
          pole(X, 1.548 - 0.5 * drop, z, 0.0029, drop, gold, 'white', 'metal');
          for (let k = 0; k < drop / 0.023; k++)
            ring(X, 1.548 - 0.023 * k, z, 0.004, 0.0013, brass, 0, ((k % 2) * pi) / 2);
        }
      },
      9,
    );
    const Y = 1.548 - drop;
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeTranslation(0, -fall(t), 0),
      () => {
        add('pole', x, Y, z, 0.049, 0.024, 0.049, brass, 'white', pi / 2, 0, 0, 'metal');
        pole(x, Y - 0.034, z, 0.007, 0.057, brass);
        turned(x, Y - 0.208, z, 0.051, 0.311, gold);
        for (let j = 0; j < 5; j++) ring(x, Y - 0.159 - j * 0.0037, z, 0.051, 0.0014, brass, pi / 2);
        ball(x, Y - 0.371, z, 0.024, 0.031, 0.024, gold, 'white', 'metal');
      },
    );
  }
}
function tallCase(clock) {
  group(4.09, 0, -3.63, -pi / 2, () => {
    wall(0, 0.792, -0.282, 0.775, 1.584, 0.046, heart, 'wood');
    for (let s of sides) {
      wall(0.364 * s, 0.793, -0.009, 0.052, 1.586, 0.557, burl, 'wood');
      box(0.38 * s, 0.069, -0.008, 0.078, 0.134, 0.573, heart, 'wood');
      turned(0.366 * s, 0.871, 0.249, 0.025, 1.137, figured, 'lit');
      for (let x of [-0.01, 0.01]) pole(0.366 * s + x, 0.874, 0.271, 0.004, 1.017, heart);
      pole(0.365 * s, 0.27, 0.249, 0.039, 0.053, heart, 'wood');
      ball(0.366 * s, 1.471, 0.249, 0.078, 0.068, 0.078, brass, 'white', 'metal');
      for (let j = 0; j < 4; j++)
        add('pole', 0.279 * s, 0.148 + j * 0.397, -0.258, 0.015, 0.004, 0.015, brass, 'white', pi / 2);
    }
    // Deep claret baize, with a worn brass winding key and the key shaft
    // socket hollow enough to see the dark square in its end.
    box(0, 0.00057, 0, 0.681, 0.0011, 0.519, ox);
    group(-0.187, 0.00113, 0.057, -0.583, () => {
      for (let s of sides) ring(0.014 * s, 0.0021, 0.014, 0.0145, 0.0022, gold, pi / 2);
      line(-0.014, 0.0023, 0.012, 0.014, 0.0023, 0.012, 0.0025, brass);
      line(0, 0.0039, -0.048, 0, 0.0039, 0.014, 0.0038, brass);
      ring(0, 0.004, -0.046, 0.004, 0.0008, gold);
      box(0, 0.004, -0.048, 0.004, 0.004, 0.00024, black);
    });
    serviceDoor();
    weights();
    animateParts(
      0,
      1.551,
      -0.091,
      (m, t) => m.makeRotationZ(0.144 * sin(pi * t)),
      () => {
        for (let i = -2; i <= 2; i++)
          pole(0.012 * i, 1.006, -0.091, 0.0049, 1.089, i % 2 ? silver : gold, 'white', 'metal');
        for (let y of [0.621, 1.374, 0.969])
          box(0, y, -0.091, 0.078, 0.022, 0.018, gold, 'white', 0, 0, 0, 'metal');
        ball(0, 0.433, -0.091, 0.273, 0.273, 0.05, brass, 'white', 'metal');
        ring(0, 0.433, -0.091, 0.134, 0.007, gold);
        for (let s of sides) {
          ring(0, 0.433, -0.091 + s * 0.022, 0.067, 0.0026, gold);
          ring(0, 0.433, -0.091 + s * 0.018, 0.093, 0.0031, gold);
        }
        pole(0, 0.286, -0.091, 0.009, 0.046, brass);
        pole(0, 0.269, -0.091, 0.02, 0.011, gold, 'white', 'metal');
      },
    );
    wall(0, 1.912, 0, 0.853, 0.766, 0.612, burl, 'wood');
    moulding(0, 1.552, 0, 0.928, 0.075, 0.716, figured);
    moulding(0, 1.618, 0.005, 0.884, 0.047, 0.672, burl);
    moulding(0, 2.349, 0, 0.912, 0.096, 0.662, figured);
    for (let s of sides) {
      turned(s * 0.386, 1.982, 0.307, 0.034, 0.673, heart, 'lit');
      for (let j = 0; j < 7; j++)
        pole(
          0.386 * s + 0.031 * sin(j * 0.594 - 1.81),
          1.98,
          0.307 + 0.031 * cos(j * 0.594 - 1.81),
          0.004,
          0.547,
          figured,
        );
      for (let y of [1.677, 2.283]) pole(0.386 * s, y, 0.307, 0.051, 0.026, gold);
    }
    halfMoon();
    // The hood's arched face and split scroll moulding.
    box(0, 1.966, 0.317, 0.65, 0.635, 0.024, 0xbd8237, 'white', 0, 0, 0, 'metal');
    for (let y of [1.705, 2.201])
      for (let s of sides) {
        const x = 0.252 * s;
        for (let j = 0; j < 8; j++)
          ball(
            x + 0.033 * cos((j * pi) / 4),
            y + 0.033 * sin((j * pi) / 4),
            0.336,
            0.031,
            0.035,
            0.018,
            brass,
            'white',
            'metal',
          );
        ball(x, y, 0.343, 0.042, 0.041, 0.018, heart);
      }
    for (let j = 0; j < 36; j++) {
      const a = (pi * j) / 36,
        b = (pi * (j + 1)) / 36;
      for (let k = 0; k < 2; k++) {
        const r = 0.248 + k * 0.022;
        line(
          r * cos(a),
          2.247 + r * sin(a),
          0.336,
          r * cos(b),
          2.247 + r * sin(b),
          0.336,
          k ? 0.013 : 0.012,
          k ? figured : heart,
        );
      }
    }
    plane(0, 2.364, 0.34, 0.481, 0.25, 0xffffff, 'lunette', 0, 0, 0, 'sign');
    clock(0, 1.952, 0.347, 0.302, 0, strikers[0].err);
    ring(0, 1.952, 0.385, 0.299, 0.011, brass);
    plane(0, 1.958, 0.474, 0.682, 0.627, 0xffffff, 'white', 0, 0, 0, 'vitrine');
    swan();
  });
}
export function clockRoom(clock) {
  timepieces(clock);
  tallCase(clock);
}
