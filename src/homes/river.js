// The North River from three windows. The working model, the retired
// ferry hand's old flags and a chart Clara's client couldn't use.
import * as T from 'three';
import {
  add,
  box,
  plane,
  wall,
  solid,
  group,
  point,
  line,
  ball,
  ring,
  pole,
  pi,
  shapes,
  canvas,
  animateParts,
} from '../render.js';
import { flat, paperOnWall, framed, photograph, stains, ink } from '../printshop.js';
import { hand } from '../handwriting.js';
import { variation } from '../street-trees.js';
import { pencil, envelope, cup, jot, tack } from './post.js';
import { books, wallBooks, stack, armchair, standardLamp, carpet } from './interiors.js';
import { handhold } from '../perches.js';
import { eased } from '../edges.js';
const half = pi / 2,
  tau = pi * 2,
  { sin, cos, abs, pow } = Math;
const steel = 0x9a9fa0,
  brass = 0xd4a253,
  red = 0xa52e23,
  green = 0x516253,
  teal = 0x274354,
  iron = 0x252121,
  pine = 0xc69762,
  ivory = 0xf1deb1,
  wood = 0x723621;
function surface(id, nu, nv, f) {
  const shape = (shapes[id] = new T.PlaneGeometry(1, 1, nu, nv));
  const p = shape.attributes.position;
  for (let j = 0; j < p.count; j++) p.setXYZ(j, ...f(p.getX(j) + 0.5, p.getY(j) + 0.5));
  shape.computeVertexNormals();
}
function cable(id, pts, r, tint, n = 36) {
  shapes[id] = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, 6);
  add(id, 0, 0, 0, 1, 1, 1, tint);
}
function compass(c, x, y, r, north = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(north);
  c.strokeStyle = '#483e2a';
  c.lineWidth = 1.6;
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.arc(0, 0, r + i * 7, 0, tau);
    c.stroke();
  }
  for (let i = 0; i < 32; i++) {
    c.beginPath();
    c.moveTo(0, -r - 7);
    c.lineTo(0, i % 4 ? -r + 3 : -r * 0.49);
    c.stroke();
    if (!(i % 4)) {
      c.fillStyle = i === 0 ? '#8c3323' : '#34434e';
      c.beginPath();
      c.moveTo(0, -r * (i % 8 ? 0.65 : 0.97));
      c.lineTo(-r * 0.12, 0);
      c.lineTo(r * 0.12, 0);
      c.fill();
      c.fillStyle = '#ebdec6';
      c.beginPath();
      c.moveTo(0, -r * (i % 8 ? 0.65 : 0.97));
      c.lineTo(0, 0);
      c.lineTo(r * 0.11, 0);
      c.fill();
    }
    c.rotate(tau / 32);
  }
  c.restore();
}
function oldChart() {
  canvas(
    'northRiver',
    864,
    507,
    (c, W, H) => {
      const r = variation(4098);
      c.fillStyle = '#8ea6a4';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#d2c8a6';
      c.fillRect(604, 0, 268, H);
      c.fillStyle = '#ede2bd';
      c.fillRect(624, 0, 17, H);
      c.fillRect(734, 0, 12, H);
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = '#605339';
        c.lineWidth = 2;
        c.strokeRect(606, i * 95 - 52, 263, 74);
        c.fillRect(603, i * 95 + 24, 269, 18);
      }
      for (let j = 0; j < 14; j++)
        for (let i = 0; i < 11; i++)
          ink(
            c,
            '#263644',
            'italic 15px Georgia',
            '' + Math.floor(r(19, 39) - (i > 6 ? (i - 6) * 4 : 0)),
            i * 54 + r(5, 22),
            36 * j + r(7, 21),
            24,
          );
      for (let [n, y, name] of [
        [46, 129, 'Charles St'],
        [45, 319, 'Christopher St'],
      ]) {
        c.fillStyle = '#cec399';
        c.strokeStyle = '#534924';
        c.lineWidth = 4;
        c.strokeRect(393, y - 10, 214, 32);
        c.fillRect(393, y - 10, 215, 32);
        ink(c, '#453922', 'bold 23px Georgia', 'PIER ' + n, 451, y + 14, 126);
        ink(c, '#312a21', '20px Georgia', name, 650, y + 8, 207);
      }
      c.strokeStyle = '#a4402b';
      c.setLineDash([11, 5]);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(283, 34);
      c.bezierCurveTo(223, 260, 435, 221, 303, 473);
      c.stroke();
      c.setLineDash([]);
      compass(c, 101, 94, 61);
      c.fillStyle = '#dcccac';
      c.fillRect(20, 377, 308, 112);
      c.strokeStyle = '#473a29';
      c.strokeRect(27, 385, 294, 96);
      ink(c, '#393229', 'bold 36px Georgia', 'NORTH RIVER', 35, 424, 277);
      ink(c, '#453d2d', '20px Georgia', 'Scale 1:4,800     •     1939', 53, 452, 234);
      ink(c, '#453d2d', 'italic 16px Georgia', 'Soundings in feet at mean low water', 49, 474, 262);
      // Lou Byrne's pencil: the slip the marina gave the Margaret D.
      c.save();
      c.globalAlpha = 0.92;
      ink(c, '#1d1d22', hand('lou', 27, 'pencil'), 'slip C-14: 9 ft at the end', 300, 176, 300);
      ink(c, '#1d1d22', hand('lou', 25, 'pencil'), 'dredged since?', 330, 204, 200);
      c.restore();
      stains(c, r, 16400, W, H);
    },
    false,
    221000,
  );
  plane(0, 0.81422, 0, 1.122, 0.685, 0xffffff, 'northRiver', 0, -half);
}
function linenSail(id, aw, ah, number) {
  canvas(
    id,
    392,
    580,
    (c, w, h) => {
      c.fillStyle = '#f0e4c2';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#87664c7a';
      for (let j = 0; j < 7; j++) {
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 53 + j * 81);
        c.lineTo(w, 29 + j * 81);
        c.stroke();
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, 58 + j * 81);
        c.lineTo(w, 34 + j * 81);
        c.stroke();
      }
      c.fillStyle = '#45352a13';
      for (let j = 0; j < w; j += 3) c.fillRect(j, 0, 1, h);
      if (number) {
        ink(c, '#873329', 'bold 54px Georgia', 'NY', 223, 205, 111);
        ink(c, '#20353c', 'bold 61px Arial', number, 204, 278, 131);
      }
    },
    false,
    86100,
  );
  surface(id, 14, 26, (u, v) => {
    const roach = (1 - v) * (1 + v * 0.36);
    return [
      aw * ((u - 1) * roach),
      v * ah + (0.019 + 0.023 * v) * (1 - u) * roach,
      0.05 * sin(u * pi) * roach * (1 - 0.3 * v) + 0.004 * sin(24 * v) * u * roach,
    ];
  });
  add(id, 0, 0, 0, 1, 1, 1, ivory, id);
  line(-aw, 0.019, 0, 0, 0, 0, 0.007, wood);
  for (let j = 0; j < 4; j++) {
    let v = 0.19 + j * 0.182,
      t = (1 - v) * (1 + v * 0.36);
    line(
      -aw * t,
      v * ah + (0.019 + 0.023 * v) * t,
      0,
      -aw * t * 0.722,
      v * ah + (0.014 + 0.016 * v) * t,
      0.038 * t,
      0.002,
      ivory,
    );
    ring(0.004, ah * v, 0.004, 0.015, 0.002, brass, half);
  }
}
export function schooner() {
  oldChart();
  // A cedar lapstrake hull, narrower at the stem. The waterline follows
  // the entry and run of each plank rather than a scaled sphere.
  function hull(u, v) {
    const radius = pow(Math.max(0, sin(pi * u)), 0.715) * (1.12 - u * 0.27);
    return [
      (u - 0.5) * (1.593 - 0.216 * (1 - v)),
      1.105 + 0.041 * (2 * u - 1) ** 2 - 0.174 * radius * cos(v * half),
      0.159 * radius * sin(v * half),
    ];
  }
  surface('racingHull', 48, 12, (u, v) => hull(u, v * 2 - 1));
  surface('yachtDeck', 48, 2, (u, v) => {
    let p = hull(u, 1);
    p[2] *= v * 2 - 1;
    return p;
  });
  add('racingHull', 0, 0, 0, 1, 1, 1, 0x78311b, 'wood');
  add('yachtDeck', 0, -0.0005, 0, 1, 1, 1, 0xc79760, 'wood');
  for (let v of [-1, -0.766, -0.684, 0.684, 0.766, 1]) {
    let p = Array.from({ length: 26 }, (_, j) => hull(j / 25, v));
    cable('strake' + v, p, abs(v) === 1 ? 0.008 : 0.003, abs(v) === 1 ? wood : ivory, 44);
  }
  for (let s of [-1, 1]) {
    box(s * 0.414, 0.836, 0, 0.159, 0.041, 0.403, 0x533228, 'wood');
    for (let k of [-1, 1]) line(s * 0.415, 0.841, k * 0.041, s * 0.419, 1.024, k * 0.107, 0.015, brass);
  }
  // Lead bulb, fin and tiller.
  box(-0.088, 0.913, 0, 0.218, 0.147, 0.032, iron, 'white', 0, 0, 0.24);
  ball(-0.095, 0.85, 0, 0.394, 0.061, 0.066, steel, 'white', 'metal');
  box(-0.569, 0.993, 0, 0.092, 0.184, 0.014, teal, 'white', 0, 0, -0.25);
  line(-0.597, 1.099, 0, -0.311, 1.167, 0.042, 0.009, pine);
  for (let [x, h, w, n] of [
    [-0.132, 0.906, 0.525, '146'],
    [0.322, 0.697, 0.381, ''],
  ]) {
    pole(x, 1.099 + h / 2, 0, 0.011, h + 0.058, wood);
    group(x, 1.175, 0, 0, () => linenSail(n ? 'sail146' : 'sail46', w, h - 0.089, n));
    for (let s of [-1, 1]) line(x, h + 1.121, 0, x - 0.09, 1.113, s * 0.122, 0.0022, iron);
    for (let j = 0; j < 6; j++) {
      let d = 1.125 + ((h - 0.106) * j) / 6;
      line(x - 0.067, d, 0.093 * (1 - j / 6), x + 0.036, d, 0.104 * (1 - j / 6), 0.0015, wood);
    }
  }
  line(-0.152, 2.004, 0, 0.325, 1.81, 0, 0.0022, brass);
  line(0.497, 1.145, 0, 0.937, 1.193, 0, 0.011, pine);
  line(0.32, 1.816, 0, 0.902, 1.189, 0, 0.0021, iron);
  surface('jib', 14, 18, (u, v) => [
    0.361 + (1 - v) * u * 0.499,
    1.208 + v * 0.541,
    0.043 * sin(u * pi) * (1 - v),
  ]);
  add('jib', 0, 0, 0, 1, 1, 1, ivory, 'sail46');
  for (let j = 0; j < 2; j++) {
    let x = -0.45 + j * 0.471;
    eased(x, 1.143, 0, 0.183, 0.077, 0.118, red);
    eased(x, 1.185, 0, 0.202, 0.012, 0.138, ivory);
    for (let i = -1; i < 2; i++) line(x + i * 0.052, 1.14, 0.058, x + i * 0.052, 1.14, 0.064, 0.016, brass);
  }
  for (let i = -4; i <= 4; i++) {
    let x = i * 0.132;
    line(x, 1.059, 0.138 * (1.083 - x * x), x, 1.059, 0.152 * (1.083 - x * x), 0.016, brass);
    line(x, 1.059, 0.152 * (1.083 - x * x), x, 1.059, 0.156 * (1.083 - x * x), 0.011, iron);
  }
  // The pennant and short tails of halyard.
  surface('pennant', 13, 3, (u, v) => [
    -0.217 * u,
    2.017 - (1 - v) * 0.073 * (1 - u) - 0.044 * u,
    0.013 * sin(8 * u),
  ]);
  add('pennant', -0.134, 0, 0, 1, 1, 1, red);
  flat(
    'pondRace',
    'CONSERVATORY  WATER  •  36 IN.  CLASS|NY 146     /     FRANCES   B.',
    -0.651,
    0.8145,
    0.204,
    0.204,
    0.111,
    '#ebc77e',
    '#553322',
    'Courier',
    0.04,
  );
}
function cordage() {
  group(-3.946, 0, -4.25, 0.093, () => {
    // Three right-laid strands, four coils below the cut end.
    for (let k = 0; k < 3; k++) {
      const dye = [0xbd9768, 0xb48852, 0xe1ad68][k],
        pts = [];
      for (let n = 0; n <= 364; n++) {
        let t = n / 364,
          a = t * tau * 16 + (tau * k) / 3,
          b = t * tau,
          r = 0.182 + 0.0084 * cos(a);
        pts.push([r * cos(b), 0.017 + 0.0086 * sin(a), -r * sin(b)]);
      }
      cable('coil' + k, pts, 0.0078, dye, 243);
      for (let j = 1; j < 4; j++) add('coil' + k, 0, j * 0.0236, 0, 1, 1, 1, dye, 'white', 0, 0.63 * j);
    }
    for (let j = 0; j < 28; j++) {
      const a = (tau * j) / 28;
      solid(
        0.183 * cos(a),
        0.055,
        0.183 * sin(a),
        0.028 + 0.043 * abs(sin(a)),
        0.112,
        0.028 + 0.043 * abs(cos(a)),
      );
    }
    for (let k = 0; k < 3; k++) {
      let pts = [];
      for (let j = 0; j <= 472; j++) {
        const t = j / 472,
          u = 1.368 + 6.267 * t,
          taper = Math.max(0, (t - 0.814) / 0.186);
        let a = t * 2 * pi * 16 + (tau * k) / 3,
          r = 0.179 + 0.0085 * cos(a);
        pts.push([
          cos(u) * r + 0.146 * taper,
          0.108 + 0.008 * sin(a) - 0.092 * taper * taper,
          -sin(u) * r + 0.036 * taper,
        ]);
      }
      cable('ropeEnd' + k, pts, 0.0078, [0xbd9768, 0xb48852, 0xe1ad68][k], 322);
      let [x, y, z] = pts.at(-1);
      for (let j = 0; j < 16; j++) {
        let a = j * 2.342;
        line(
          x,
          y,
          z,
          x - 0.056 - 0.027 * sin(j),
          0.0011 + 0.011 * (1 + sin(a * k)) * 0.5,
          z + 0.034 * cos(a),
          0.00069,
          j % 2 ? ivory : pine,
        );
      }
    }
    const whipping = [];
    for (let i = 0; i <= 138; i++) {
      let f = i / 138,
        t = 0.939 + 0.037 * f,
        a = 1.368 + 6.267 * t,
        u = (t - 0.814) / 0.186,
        theta = f * tau * 12;
      whipping.push([
        cos(a) * 0.179 + 0.146 * u + 0.012 * cos(theta),
        0.108 - 0.092 * u * u - 0.011 * cos(theta),
        -sin(a) * 0.179 + 0.036 * u + 0.016 * sin(theta),
      ]);
    }
    cable('whipping', whipping, 0.0021, red, 158);
    solid(0.201, 0.038, -0.141, 0.041, 0.069, 0.038);
    flat(
      'dumbwaiter',
      'HUDSON    •    NO 45|DUMBWAITER ROPE|REPLACED    MAY 1987',
      -0.015,
      0.003,
      -0.016,
      0.209,
      0.106,
      '#d7b88d',
      '#391d14',
      'Courier',
      -0.31,
    );
    line(-0.247, 0.018, -0.018, -0.24, 0.018, 0.281, 0.021, pine, 'twig', 'wood');
    ring(-0.241, 0.017, 0.218, 0.017, 0.003, brass);
    ring(-0.241, 0.017, 0.239, 0.017, 0.003, brass);
  });
}
export function lou() {
  cordage();
  framed(15, -4.794, 1.758, -1.206, 0.613, half, wood);
  framed(12, -4.794, 1.541, -1.864, 0.518, half, wood, 0.017);
  group(-4.677, 0, -3.045, half, () => {
    wallBooks(
      0,
      2.237,
      0,
      1.827,
      [94, 11, 49, 13, 54, 61, 81, 18, 32, 19, 67, 76, 82, 23, 61, 65, 4, 13, 25],
      wood,
    );
  });
  stack([11, 25, 47, 52, 71], -2.842, 0, -4.181, 0.24);
  armchair(-1.434, -3.611, 0.946, 0x274c58, false);
  standardLamp(-2.219, -3.838, 1.764, 0xe4ac61);
  carpet(3, -1.7, -3.143, 2.551, 1.958, -0.031);
}

function survey() {
  // The tattered linen is a working copy. In one corner a divider's
  // punctures describe the radius from Clara's front door to the fireplug.
  canvas(
    'surveyWest',
    1040,
    756,
    (c, w, h) => {
      const r = variation(99534),
        blue = '#334c65';
      c.fillStyle = '#d4cdb2';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#47382218';
      for (let j = 0; j < w; j += 3) {
        c.fillRect(j, 0, 1, h);
        c.fillRect(0, j, w, 1);
      }
      c.lineWidth = 2;
      c.strokeStyle = '#693e28';
      c.strokeRect(11, 13, w - 22, h - 25);
      c.save();
      c.translate(302, 98);
      c.rotate(0.5);
      c.fillStyle = blue;
      c.lineWidth = 2;
      c.strokeStyle = blue;
      for (let j = 0; j < 6; j++)
        for (let a = 0; a < 2; a++) {
          const x = 23 + a * 271,
            y = -166 + j * 81;
          c.strokeRect(x, y, 229, 61);
          for (let k = 0; k < 16; k++) {
            c.fillStyle = '#8b836950';
            c.fillRect(x + k * 14.1 + 1, y + 1, 12.8, 27);
            c.fillStyle = '#4a3126a6';
            c.fillRect(x + k * 14.1, y, 0.8, 61);
          }
          ink(
            c,
            blue,
            '15px Georgia',
            j < 3 ? 'W. ' + (15 - j) + ' ST.' : j < 5 ? 'W. ' + (15 - j) + ' ST.' : 'W. 10 ST.',
            x + 112,
            y + 77,
            125,
            'center',
          );
        }
      c.translate(15, 352);
      c.rotate(-0.89);
      for (let j = -2; j < 1; j++) {
        let y = j * 72;
        c.strokeRect(0, y, 253, 52);
        c.strokeRect(281, y, 121, 52);
        ink(
          c,
          blue,
          '15px Georgia',
          j === -2 ? 'W. 4 ST.' : j === -1 ? 'BLEECKER' : 'HUDSON',
          73,
          y + 68,
          185,
        );
      }
      c.restore();
      c.fillStyle = '#d4cdb2';
      c.fillRect(721, 82, 265, 327);
      compass(c, 845, 216, 86, 0.501);
      c.strokeStyle = '#28282f';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(845, 328);
      c.lineTo(845, 67);
      c.stroke();
      ink(c, blue, 'bold 21px Georgia', 'TRUE N', 805, 59);
      ink(c, '#8e362b', 'bold 18px Arial', 'GRID', 889, 107);
      ink(c, blue, 'italic 22px Georgia', '29° east of north', 768, 359);
      c.strokeRect(568, 556, 451, 178);
      c.strokeRect(573, 562, 441, 166);
      ink(c, blue, 'bold 30px Georgia', 'GREENWICH VILLAGE', 593, 603, 381);
      ink(c, blue, '25px Georgia', 'Lot lines   •   West of Sixth', 595, 648, 397);
      ink(c, blue, '20px Arial', 'C. Lin      /       Sheet 14       1  :  2500', 594, 704, 408);
      c.strokeStyle = '#a52922';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(304, 532, 143, 1.415, 4.822);
      c.stroke();
      for (let [X, Y] of [
        [304, 532],
        [176, 465],
        [206, 637],
        [171, 582],
      ]) {
        c.fillStyle = '#f0e3b5';
        c.beginPath();
        c.arc(X, Y, 5, 0, tau);
        c.fill();
        c.fillStyle = '#281b16';
        c.beginPath();
        c.arc(X + 1, Y, 3, 0, tau);
        c.fill();
      }
      stains(c, r, 18000, w, h);
    },
    false,
    398000,
  );
  group(-0.518, 0, -2.524, 0.026, () => {
    plane(-0.05, 0.00042, 0, 0.71, 0.497, 0xffffff, 'surveyWest', pi, -half, 0, 'sign');
    for (let i = 0; i < 4; i++) {
      let x = 0.27 + 0.027 * (i % 2),
        z = (i - 1.46) * 0.183,
        h = 0.747 + 0.148 * cos(i * 2);
      pole(x, h / 2, z, 0.069, h, [0xded2ae, 0xf7efe0, 0x60748a, 0xb2c6c1][i], 'pinetwill');
      pole(x, h, z, 0.062, 0.0015, 0x564537);
      for (let j = 0; j < 4; j++) ring(x, h + 0.0008, z, 0.064 - j * 0.004, 0.0013, ivory, half);
      for (let y of [0.121, 0.137, 0.313]) ring(x, y, z, 0.068, 0.0035, i % 2 ? red : brass, half);
    }
    // A soft canvas carry-all, its zipper open, cradles the rolls.
    for (let k of [-1, 1]) {
      wall(0.272 + 0.131 * k, 0.205, 0, 0.018, 0.409, 0.736, 0x345345, 'velvet');
      wall(0.272, 0.205, 0.359 * k, 0.268, 0.409, 0.018, 0x314637, 'velvet');
      line(0.272 + 0.13 * k, 0.371, -0.188, 0.272 + 0.13 * k, 0.515, -0.141, 0.018, pine);
      line(0.272 + 0.13 * k, 0.371, 0.188, 0.272 + 0.13 * k, 0.515, 0.141, 0.018, pine);
      line(0.272 + 0.13 * k, 0.515, -0.141, 0.272 + 0.13 * k, 0.515, 0.141, 0.018, pine);
    }
    wall(0.272, 0.015, 0, 0.264, 0.03, 0.725, green);
    paperOnWall(
      'drawingBag',
      'C. LIN|44 HUDSON  3F',
      0.129,
      0.199,
      -0.036,
      0.282,
      0.114,
      '#bfaa7d',
      '#363e37',
      'Arial',
      -half,
    );
    // Field dividers left open.
    line(-0.246, 0.005, -0.11, -0.084, 0.004, -0.075, 0.0032, brass);
    line(-0.246, 0.005, -0.11, -0.119, 0.004, 0.036, 0.0032, brass);
    pole(-0.246, 0.005, -0.11, 0.012, 0.007, steel);
    ring(-0.246, 0.009, -0.11, 0.007, 0.0018, iron, half);
    pencil(-0.278, 0.002, 0.12, -1.12, 0x425171);
  });
  group(-4.68, 0, -2.732, half, () => {
    wallBooks(0, 1.137, 0, 1.097, [5, 28, 33, 74, 63, 71, 57, 19, 11, 27]);
    wallBooks(0, 1.552, 0, 1.097, [16, 96, 65, 71, 25, 15, 62]);
    framed(5, 0, 2.19, -0.115, 0.533);
  });
  framed(15, 4.792, 1.813, -1.227, 0.802, -half);
  group(4.682, 0, -2.64, -half, () => wallBooks(0, 1.263, 0, 0.953, [43, 54, 13, 16, 4, 8, 77, 56, 22, 13]));
}
function signal(x, reverse = false) {
  group(x, 0, -0.324, 0, () => {
    line(-0.615, 2.319, 0, 0.615, 2.293, 0, 0.004, 0xbd8f61);
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.31;
      box(
        x,
        2.16 - 0.007 * j,
        0,
        0.258,
        0.298,
        0.009,
        [0x133c75, 0xfff5d2, 0xbc2423][reverse ? 2 - j : j],
        'pinetwill',
        0.068 - 0.042 * j,
        0,
        -0.021,
      );
      for (let s of [-1, 1]) box(x + 0.085 * s, 2.294, 0, 0.012, 0.057, 0.017, pine);
    }
  });
}
function sailmaker() {
  signal(3.57);
  group(-4.451, 0.002, -2.425, 0.019, () => {
    for (let i = 0; i < 6; i++)
      add(
        'cushion',
        0.036 * cos(i),
        0.015 + i * 0.022,
        0,
        0.497,
        0.036,
        0.329,
        i % 2 ? 0xbeb3a3 : 0xded4ad,
        'pinetwill',
        0,
        0.057 * cos(i * 1.381),
      );
    box(0, 0.151, 0, 0.423, 0.025, 0.31, ivory, 'pinetwill', -0.049);
    flat(
      'sailmark',
      'NY    •    146|CONSERVATORY   WATER',
      0,
      0.165,
      0.017,
      0.278,
      0.117,
      '#f2e5be',
      '#23314f',
      'Arial',
      pi - 0.049,
    );
    for (let x of [-0.182, 0.182])
      for (let z of [-0.119, 0.119]) {
        ring(x, 0.165, z, 0.017, 0.004, brass, half);
        pole(x, 0.164, z, 0.013, 0.002, iron);
      }
    for (let j = 0; j < 63; j++) box(-0.192 + 0.0061 * j, 0.164, -0.087, 0.0033, 0.0011, 0.0009, 0xa18252);
    ring(0.185, 0.005, -0.264, 0.024, 0.004, brass, half, 0, 'metal');
    ring(0.185, 0.005, -0.264, 0.011, 0.003, brass, half);
    group(0, -0.002, 0, 0, () =>
      cable(
        'whitespool',
        [
          [-0.197, 0.0007, -0.186],
          [-0.156, 0.0007, -0.231],
          [0.006, 0.0007, -0.194],
          [0.093, 0.0007, -0.27],
          [0.158, 0.0007, -0.288],
          [0.113, 0.0007, -0.313],
        ],
        0.00058,
        ivory,
      ),
    );
    // Sailmaker's palm. Punched steel socket wrapped in hide.
    group(-0.169, 0.006, -0.253, -0.293, () => {
      solid(0, 0.029, 0, 0.09, 0.049, 0.094);
      solid(0.043, 0.039, 0.039, 0.044, 0.019, 0.044);
      ring(0, 0.034, 0, 0.046, 0.009, wood, half);
      ring(0.043, 0.039, 0.039, 0.02, 0.006, wood, 0.082);
      for (let i = 0; i < 6; i++) ring(0, 0.011 + i * 0.007, 0, 0.047, 0.006, wood, half);
      line(0, 0.033, -0.047, 0, 0.033, -0.059, 0.019, steel);
      for (let j = 0; j < 23; j++) {
        let a = j * 2.41,
          r = 0.016 * Math.sqrt(j / 23);
        ball(r * cos(a), 0.033 + r * sin(a), -0.059, 0.0023, 0.0023, 0.0021, iron);
      }
    });
  });
  framed(4, -4.793, 1.904, -2.574, 0.736, half, wood);
  framed(10, -4.793, 1.699, -1.438, 0.948, half, wood, 0.041);
}
function vera() {
  signal(3.57, true);
  group(-0.019, 0, -0.791, pi, () => {
    // Front opens into a light well. The hatch is a child's addition,
    // with folding steps cut into the back and a pull-cord.
    const w = 1.085,
      h = 0.567,
      d = 0.59;
    const cedar = 0x6c3825,
      green = 0x28433e;
    for (let i = 0; i < 5; i++) {
      wall(0, 0.06 + i * 0.112, -0.279, w, 0.109, 0.033, cedar, 'wood');
      for (let s of [-1, 1]) wall(s * 0.521, 0.06 + i * 0.112, 0, 0.042, 0.109, d, cedar, 'wood');
    }
    for (let s of [-1, 1]) wall(s * 0.31, 0.011, 0, 0.421, 0.022, 0.554, wood, 'wood');
    plane(0, 0.00063, 0, 0.21, 0.554, wood, 'wood', 0, -half);
    for (let s of [-1, 1]) {
      wall(s * 0.301, h / 2, 0.281, 0.476, h, 0.029, green, 'wood');
      for (let i = 1; i < 5; i++) box(s * 0.302, 0.113 * i, 0.298, 0.477, 0.006, 0.006, iron);
      for (let k of [0.195, 0.489]) {
        box(k * s, 0.286, 0.301, 0.048, 0.566, 0.019, k < 0.3 ? iron : brass);
        for (let j = 0; j < 5; j++) ball(k * s, 0.062 + 0.11 * j, 0.31, 0.02, 0.02, 0.009, brass);
      }
      // Beckets on iron eyes, spliced with three collars at either end.
      const x = s * 0.57;
      for (let z of [-0.169, 0.169]) {
        line(0.522 * s, 0.363, z, x, 0.363, z, 0.017, iron);
        ring(x, 0.331, z, 0.032, 0.008, brass, 0, half);
        for (let i = 0; i < 6; i++) ring(x, 0.299 - i * 0.006, z, 0.016 + i * 0.00032, 0.004, 0xa17d46, half);
      }
      cable(
        'becket' + s,
        [
          [x, 0.318, -0.169],
          [x, 0.238, -0.145],
          [x, 0.173, 0],
          [x, 0.238, 0.145],
          [x, 0.318, 0.169],
        ],
        0.013,
        0xd7b17b,
      );
    }
    wall(0, 0.382, 0.282, 0.132, 0.371, 0.03, green, 'wood');
    for (let s of [-1, 1]) box(s * 0.071, 0.108, 0.305, 0.049, 0.216, 0.01, brass);
    // Open door panels around an actual keyhole.
    for (let a of [-1, 1]) {
      wall(0.066 * a, 0.096, 0.31, 0.033, 0.184, 0.013, brass);
    }
    wall(0, 0.17, 0.314, 0.123, 0.089, 0.02, brass);
    for (let i = -12; i <= 12; i++) {
      let a = (i * pi) / 16;
      ball(0.047 * sin(a), 0.098 + 0.047 * cos(a), 0.322, 0.015, 0.016, 0.009, iron);
    }
    // A strip of warm light grazes the chest lining.
    ball(0.316, 0.445, -0.124, 0.036, 0.039, 0.034, 0xffb85c, 'white', 'glow');
    for (let j = 0; j < 6; j++)
      box(-0.364, 0.061 + j * 0.061, 0.057, 0.242, 0.064, 0.248, j % 2 ? red : teal, 'velvet', j * 0.215);
    for (let i = 0; i < 4; i++)
      box(0.357, 0.061 + i * 0.093, -0.098, 0.316, 0.094, 0.223, i % 2 ? 0xc39e77 : ivory, 'wood', i * 0.06);
    tack(
      'ferryKid',
      0,
      0.164,
      -0.258,
      0.29,
      0,
      'form',
      ':Employee no. 40417. Deckhand; mate from 1996|:Entered service March 8, 1982|:Boats: Kennedy, Barberi, Newhouse, Molinari|:Retired June 27, 2014, after 32 years',
      { head: 'CITY OF NEW YORK — DEPT. OF TRANSPORTATION|Staten Island Ferry, Whitehall Terminal|RECORD OF SERVICE' },
    );
    photograph(15, 0.007, 0.362, -0.256, 0.149, 0, 0, -0.043);
    group(
      0,
      h,
      -0.298,
      0,
      () => {
        wall(0, 0.021, 0.292, w + 0.02, 0.047, d + 0.019, green, 'wood');
        for (let k of [-1, 1]) box(k * 0.459, 0.049, 0.292, 0.039, 0.019, d + 0.024, brass);
        box(0, 0.048, 0.307, 0.714, 0.017, 0.391, wood, 'wood');
        jot(
          'homeFerry',
          0,
          0.057,
          0.329,
          0.338,
          0.066,
          'plain',
          '=STATEN ISLAND FERRY||=PRESENTED TO VERA|=for 32 years at the rail|=and 76,104 crossings|=Whitehall, June 2014',
          { paper: '#f4ecd6', print: '#23314f', px: 40 },
        );
      },
      1,
      -0.406,
    );
  });
  // Bea's signal is still flying, but Vera has reversed it in her book.
  // A page of her signal book, with a private meaning pencilled in.
  jot(
    'snaps',
    2.324,
    0.65,
    -2.074,
    0.239,
    0.054,
    'plain',
    '.INTERNATIONAL CODE OF SIGNALS — THREE-FLAG HOISTS|;B W R   I require a tug|;R W B   I have a pilot on board|;W B R   Keep clear, I am maneuvering|Bea’s window, B W R: snaps — go down|mine, R W B: tin kept — come up',
    { who: 'vera', pen: 'pencil', paper: '#f1ead7', print: '#262422', px: 30 },
  );
}
export function waterfront(id, j) {
  if (id === 0 && j === 2) survey();
  if (id === 3 && j === 2) sailmaker();
  if (id === 3 && j === 3) vera();
}
export function riverMail(n, s) {
  // Each a stock, the words and their options, as for jot().
  let data;
  if (n === 0)
    data =
      s < 0
        ? [
            'lease44',
            'form',
            ':Tenant: C. Lin, 44 Hudson Street, Apt 3F|:Term: one year from December 1, 2026|:Legal regulated rent\t>$2,416.00|:Return both copies signed by November 15.||2416 / 2 = 1208 — and the studio?',
            { who: 'clara', pen: 'pencil', head: 'CARMODY ESTATES|31 Chambers Street, New York NY 10007|RENEWAL LEASE FORM (RTP-8)' },
          ]
        : [
            'tides44',
            'plain',
            '.TIDES AT THE BATTERY, N.Y. — EASTERN TIME|;Wed 28   high 4:01 a 4:19 p   low 10:12 a 10:40 p|;Thu 29   high 4:52 a 5:11 p   low 11:06 a 11:31 p|;Fri 30   high 5:44 a 6:02 p   low 11:58 a|Thu., low at 11 — the old ferry steps. Bring C.',
            { who: 'theo', pen: 'pencil', paper: '#ece6d6', print: '#262422', px: 30 },
          ];
  if (n === 6)
    data =
      s < 0
        ? [
            'otisStamp',
            'form',
            ':Boat: FRANCES B.   Sail no. NY 146|:Class: 36 in.   Owner: L. Byrne, 45 Hudson St.|:Entered on a wild card.|:Boats to be measured by 9:30 a.m.||patch seam at the clew. Bus Sat. 8:15',
            { who: 'otis', pen: 'pencil', head: 'CONSERVATORY WATER — FALL REGATTA|Model yachts, Central Park • Sat. Oct. 31, 10 a.m.|ENTRY' },
          ]
        : [
            'beaSignal',
            'card',
            'GINGER SNAPS (Vera’s)|2 1/4 c. flour, 2 tsp. ginger, 1 tsp. cinnamon|3/4 c. butter, 1 c. sugar, 1 egg|1/4 c. molasses — roll in sugar|350°, 10 min.  Makes 30, 8 to Vera',
            { who: 'bea', pen: 'felt' },
          ];
  if (n === 7)
    data = [
      'veraRest',
      'plain',
      '.STATEN ISLAND FERRY — WEEKDAYS FROM WHITEHALL|;4:30   4:40   4:50   5:00   5:10   5:20   5:30|;5:40   5:50   6:00   6:15   6:30   6:45   7:00|5:10 — Dolly’s boat. Sat., supper for 4',
      { who: 'vera', pen: 'pencil', paper: '#f3ede0', print: '#23314f', px: 32 },
    ];
  if (data) {
    const [key, stock, words, opts] = data;
    jot(key, 0.501, 0.801, 0.185, 0.238, -0.088, stock, words, opts);
    return true;
  }
}
