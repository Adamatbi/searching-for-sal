import * as T from 'three';
import { dress } from './dwelling.js';
import { shapes, animateParts } from './render.js';
import {
  box,
  wall,
  pole,
  plane,
  ball,
  group,
  rand,
  pick,
  add,
  line,
  ring,
  canvas,
  solid,
  pi,
  point,
} from './render.js';
import { glow, label, cream, brass, iron, green, red } from './block.js';
import { world, top } from './geography.js';
const oak = 0xe2af79,
  dark = 0x372c27;
const homes = [
  ['The Projectionist', 0x78292e, 0xbcaa87, 'LAST SHOW', 'BIJOU'],
  ['The Navigator', 0x23485a, 0xcdc6b2, 'NORTH RIVER', 'PIER 46'],
  ['The Painter', 0x30675d, 0xb9aa8b, 'SOHO', 'ART CLUB'],
  ['The Watchmaker', 0x304048, 0xc1a785, 'STARS', '23:15'],
  ['The Tailor', 0x8f4351, 0xeac9aa, 'GARMENT', 'DISTRICT'],
  ['The Pianist', 0x503e58, 0xba926c, 'BLUE HOUR', 'LIVE'],
  ['The Writer', 0x9c613b, 0xd9cbaf, 'LETTERS', 'NEW YORK'],
  ['The Conductor', 0x395040, 0xc9b694, 'GRAND', 'CENTRAL'],
];
const index = (i, left) => 2 * (i + 1) + (left ? 0 : 1);
export const apartmentName = (i, left) => homes[index(i, left)][0];
export const upstairsHides = [];
function stairs(i, left, id) {
  // The staircase is separated from both landings by a spine. The low
  // door gap is the only entrance to the apartment, from either side.
  const trim = homes[id][1];
  for (let side of [-1, 1]) wall(side * 4.93, 3.58, -9.47, 0.14, 7.24, 3.03, 0x674c3c, 'brick');
  wall(0, 3.58, -11, 10, 7.24, 0.16, 0xd4b997, 'brick');
  box(0, -0.05, -9.47, 10, 0.1, 3, oak, 'wood');
  box(0, top - 0.085, -8.74, 10, 0.17, 1.55, oak, 'wood');
  box(4.2, top - 0.088, -10.19, 1.57, 0.174, 1.43, oak, 'wood');
  box(0, 7.22, -9.48, 10, 0.13, 3.04, 0xe0cdab);
  wall(0, 3.59, -9.54, 6.94, 7.28, 0.128, 0xb8a686);
  wall(4.2, 1.96, -9.54, 1.6, 4.04, 0.13, 0xa79a89);
  wall(-4.2, 5.6, -9.54, 1.6, 3.16, 0.13, 0xb2a795);
  for (let floor of [0, top]) {
    const s = floor ? -1 : 1;
    for (let x of [-3, 0, 3]) {
      const z = x === 0 ? -9.1 : -8.84,
        y = floor + 2.69;
      line(x, floor + 3, z, x, y, z, 0.018, iron);
      ball(x, y, z, 0.22, 0.24, 0.22, 0xffce7b, 'white', 'glow');
      glow(x, y, z, 0.88);
    }
    for (let j = -2; j <= 2; j++) {
      box(j * 1.25, floor + 1.4, -9.44, 0.78, 0.95, 0.044, dark, 'wood');
      plane(
        j * 1.25,
        floor + 1.4,
        -9.411,
        0.68,
        0.84,
        0xd2baa5,
        'print' + ((id + j + 8) % 8),
        0,
        0,
        0,
        'label',
      );
    }
    for (let y of [0.1, 1.1]) box(0, floor + y, -9.438, 6.91, 0.06, 0.04, trim);
    for (let x of [-0.61, 0.61]) box(x, floor + 1.23, -8.06, 0.09, 2.46, 0.16, trim);
    box(0, floor + 2.46, -8.06, 1.31, 0.095, 0.16, trim);
    if (!floor) {
      plane(0, 2.642, -7.846, 0.82, 0.153, cream, label('private', 'UPSTAIRS', '#233432'), 0, 0, 0, 'label');
    }
  }
  for (let s of [-1, 1]) wall(2.785 * s, 5.65, -7.94, 4.43, 3.1, 0.12, 0xc5b9a3);
  wall(0, 5.73, -7.946, 1.15, 3.024, 0.114, trim);
  for (let y of [4.77, 5.8])
    for (let x of [-0.262, 0.262]) {
      box(x, y, -8.012, 0.44, 0.85, 0.02, 0x956e4c, 'wood');
      box(x, y, -8.027, 0.39, 0.795, 0.019, trim);
    }
  plane(
    0,
    5.91,
    -8.043,
    0.276,
    0.14,
    cream,
    label('apt' + id, '2' + String.fromCharCode(65 + id), '#251f16', cream, 'Georgia', 2),
    pi,
    0,
    0,
    'label',
  );
  ball(0.41, 5.18, -8.117, 0.102, 0.102, 0.132, brass, 'white', 'metal');
  const angle = Math.atan(top / 6.88);
  for (let j = 0; j < 26; j++) {
    const x = -3.44 + ((j + 0.5) * 6.88) / 26,
      h = ((j + 1) * top) / 26;
    box(x, h - 0.111, -10.24, 6.88 / 26 + 0.001, 0.19, 1.34, oak, 'wood');
    box(x - 0.131, h - 0.006, -10.24, 0.026, 0.02, 1.32, brass);
    for (let s of [-1, 1]) box(x, h - 0.004, -10.24 + s * 0.375, 0.24, 0.018, 0.037, trim);
  }
  // continuous centre runner gives even a 7 cm player a walkable incline
  box(0, top / 2 + 0.055, -10.24, 8.02, 0.054, 0.705, trim, 'white', 0, 0, angle);
  for (let z of [-10.58, -9.9]) box(0, top / 2 + 0.086, z, 8.02, 0.013, 0.026, brass, 'white', 0, 0, angle);
  for (let z of [-10.84, -9.659]) line(-3.44, 1, z, 3.44, top + 1, z, 0.036, brass);
  for (let j = 0; j < 8; j++) {
    const x = -3.06 + j * 0.87,
      y = 1.58 + ((x + 3.44) / 6.88) * top;
    plane(x, y, -10.907, 0.58, 0.76, 0xffeebb, 'print' + j, 0, 0, 0, 'label');
    if (j % 2 === 0) {
      ball(x, y + 0.57, -10.776, 0.11, 0.15, 0.12, cream, 'white', 'glow');
      glow(x, y + 0.57, -10.776, 0.61);
    }
  }
}
export function apartmentArt() {
  // Slightly pleated upholstery with pinched seams around the sides.
  const pillow = (shapes.cushion = new T.SphereGeometry(0.5, 20, 12)),
    pos = pillow.attributes.position;
  function square(t) {
    return Math.sign(t) * Math.pow(Math.abs(2 * t), 0.482) * 0.5;
  }
  for (let i = 0; i < pos.count; i++) {
    const x = square(pos.getX(i)),
      y = square(pos.getY(i)),
      z = square(pos.getZ(i));
    pos.setXYZ(
      i,
      x * (1 + 0.028 * Math.cos(z * 22) * Math.sin(y * 24)),
      y * (1 + 0.026 * Math.sin(29 * x) * Math.cos(z * 34)),
      z * (1 + 0.039 * Math.sin(24 * y) * Math.cos(22 * x)),
    );
  }
  pillow.computeVertexNormals();
  const cloth = (shapes.drape = new T.PlaneGeometry(1, 1, 18, 6)),
    fabric = cloth.attributes.position;
  for (let i = 0; i < fabric.count; i++) {
    const x = fabric.getX(i),
      y = fabric.getY(i);
    fabric.setXYZ(
      i,
      x * (1 - y * 0.376),
      y + 0.007 * Math.sin(23 * x),
      0.12 * Math.sin(26 * x + y * 0.52) + 0.088 * Math.cos(13 * x + y),
    );
  }
  cloth.computeVertexNormals();
  canvas('velvet', 256, 256, (c, w, h) => {
    c.fillStyle = '#efe8d9';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#63585655';
    for (let i = 0; i < w; i += 3) {
      c.fillRect(0, i, w, 1);
      c.fillRect(i, 0, 1, h);
    }
    c.fillStyle = '#87775665';
    for (let i = 0; i < 1320; i++) c.fillRect((43 * i) % 256, Math.sin(i * 1.212) * 128 + 128, 2, 2);
  });
  for (let i = 0; i < 8; i++) {
    const [, base, paper, l1, l2] = homes[i];
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    canvas('print' + i, 360, 464, (c, w, h) => {
      c.fillStyle = hex(paper);
      c.fillRect(0, 0, w, h);
      c.fillStyle = hex(base);
      c.fillRect(13, 13, w - 26, h - 26);
      c.fillStyle = '#ffe6bf';
      c.textAlign = 'center';
      c.font = 'bold 42px Georgia';
      c.fillText(l1, w / 2, 75, 294);
      c.font = 'bold 28px Georgia';
      c.fillText(l2, w / 2, 413, 300);
      c.fillStyle = pick(['#ffa771', '#ffca5c', '#ebdfc2']);
      c.beginPath();
      c.arc(176, 215, 103, 0, pi * 2);
      c.fill();
      for (let j = 0; j < 23; j++) {
        c.fillStyle = pick([hex(base), '#231f22', '#504536']);
        c.fillRect(rand(28, 315), rand(182, 317), rand(4, 24), 134);
      }
      c.fillStyle = hex(base);
      c.fillRect(16, 345, 328, 42);
    });
    canvas('woven' + i, 512, 768, (c, w, h) => {
      c.fillStyle = hex(base);
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++) {
        const t = 6 + 4 * j;
        c.lineWidth = (j % 3) + 1;
        c.strokeStyle = j % 2 ? hex(paper) : '#271921';
        c.strokeRect(t, t, w - 2 * t, h - 2 * t);
      }
      for (let a = 0; a < 7; a++)
        for (let b = 0; b < 11; b++) {
          const x = 70 + 62 * a,
            y = 68 + 63 * b;
          c.save();
          c.translate(x, y);
          c.rotate(pi / 4);
          c.fillStyle = (a + b) % 2 ? '#331e1e' : hex(paper);
          c.fillRect(-21, -21, 42, 42);
          c.fillStyle = hex(base);
          c.fillRect(-15, -15, 30, 30);
          c.rotate(pi / 4);
          c.fillStyle = '#db9b58';
          c.fillRect(-7, -7, 14, 14);
          c.restore();
        }
      c.fillStyle = '#0002';
      for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    });
  }
}
function desk(x, z, w, d, h) {
  box(x, h, z, w, 0.083, d, oak, 'wood');
  solid(x, h, z, w, 0.09, d);
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      const px = x + a * (w / 2 - 0.104),
        pz = z + b * (d / 2 - 0.104);
      pole(px, h / 2, pz, 0.044, h, dark);
      solid(px, h / 2, pz, 0.095, h, 0.095);
      pole(px, 0.06, pz, 0.048, 0.115, brass);
    }
}
function volumes(x, y, z, n) {
  let colors = [0x413f38, 0xaa4f30, 0x27565b, 0x703337, 0xd99b57, 0x5b482f];
  for (let j = 0; j < n; j++) {
    const a = x + 0.072 * j,
      h = rand(0.185, 0.315);
    box(a, y + h / 2, z, 0.067, h, 0.161, pick(colors));
    for (let s of [-1, 1]) box(a, y + h / 2, z + s * 0.081, 0.046, 0.014, 0.003, brass);
  }
}
function miniature(id) {
  // Each desk hides its owner's private project down among the feet.
  group(-2.71, 0, -1.64, pi + (id - 3) * 0.039, () => {
    box(0, 0.003, 0, 0.926, 0.006, 0.574, 0x8a7256, 'wood');
    switch (id) {
      case 0: // neighbourhood cinema
        box(0, 0.126, -0.223, 0.524, 0.243, 0.029, red);
        plane(0, 0.132, -0.206, 0.41, 0.18, 0xffedd1, 'white', 0, 0, 0, 'cinema');
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 3; b++) {
            let x = -0.174 + 0.086 * a,
              z = 0.022 + 0.076 * b;
            box(x, 0.026, z, 0.056, 0.041, 0.048, red);
            box(x, 0.052, z + 0.024, 0.056, 0.055, 0.01, red);
          }
        for (let k = 0; k < 15; k++)
          ball(-0.21 + k * 0.03, 0.237, -0.205, 0.011, 0.011, 0.008, brass, 'white', 'glow');
        break;
      case 1: // sailing regatta
        box(0, 0.009, 0, 0.872, 0.009, 0.468, 0x356877);
        for (let j = 0; j < 5; j++) {
          const x = -0.32 + j * 0.153,
            z = 0.092 * Math.cos(j * 3);
          ball(x, 0.024, z, 0.128, 0.043, 0.058, j % 2 ? red : cream);
          pole(x, 0.113, z, 0.003, 0.195, dark);
          for (let k = 0; k < 11; k++)
            box(x + 0.003 * k, 0.187 - k * 0.012, z, 0.007 * k + 0.008, 0.012, 0.003, k % 4 ? cream : red);
        }
        break;
      case 2: // miniature gallery
        for (let j = 0; j < 5; j++) {
          let x = -0.361 + j * 0.18;
          for (let s of [-1, 1]) line(x + 0.067 * s, 0, -0.08, x, 0.264, -0.08, 0.005, oak);
          plane(x, 0.133, -0.067, 0.127, 0.154, cream, 'print' + j);
        }
        break;
      case 3: // orrery
        ball(0, 0.145, 0, 0.087, 0.087, 0.087, 0xffc04c, 'white', 'glow');
        for (let j = 0; j < 7; j++) {
          let r = 0.061 + j * 0.029,
            a = j * 2.38;
          ring(0, 0.145, 0, r, 0.0016, brass, pi / 2);
          animateParts(
            0,
            0.145,
            0,
            (m, t) => m.makeRotationY((t * 1.5) / (1 + j)),
            () => {
              ball(
                r * Math.cos(a),
                0.145,
                r * Math.sin(a),
                0.026,
                0.026,
                0.026,
                pick([green, red, cream, brass]),
              );
            },
          );
        }
        pole(0, 0.067, 0, 0.009, 0.14, iron);
        pole(0, 0.018, 0, 0.077, 0.027, brass);
        break;
      case 4: // spools, pins, thread
        for (let j = 0; j < 10; j++) {
          const x = -0.318 + j * 0.071,
            z = 0.113 * Math.sin(j * 2);
          pole(x, 0.046, z, 0.029, 0.078, pick([brass, red, green, cream]));
          for (let y of [0.008, 0.086]) pole(x, y, z, 0.034, 0.008, oak);
          line(x, 0.079, z, x + 0.032, 0.196, z, 0.001, iron);
          ball(x + 0.032, 0.196, z, 0.012, 0.012, 0.012, red);
        }
        break;
      case 5: // tiny drum kit
        for (let j = 0; j < 4; j++) {
          let x = -0.151 + j * 0.1;
          pole(x, 0.054, 0, 0.046, 0.086, red);
          pole(x, 0.101, 0, 0.048, 0.006, cream);
          for (let i = 0; i < 8; i++)
            pole(
              x + 0.046 * Math.cos((i * pi) / 4),
              0.054,
              0.046 * Math.sin((i * pi) / 4),
              0.002,
              0.086,
              brass,
            );
        }
        for (let s of [-1, 1]) {
          pole(0.22 * s, 0.123, -0.1, 0.003, 0.22, iron);
          pole(0.22 * s, 0.211, -0.1, 0.069, 0.005, brass);
        }
        break;
      case 6: // pocket printing press
        for (let j = 0; j < 20; j++) {
          const x = -0.355 + 0.128 * (j % 6),
            z = -0.192 + 0.119 * Math.floor(j / 6);
          box(x, 0.018, z, 0.09, 0.02, 0.089, oak, 'wood');
          plane(
            x,
            0.03,
            z,
            0.088,
            0.087,
            cream,
            label('letterpress' + j, 'THEVILLAGECHRONICLES'[j], '#30231d', cream, 'Georgia', 1),
            0,
            -pi / 2,
          );
        }
        break;
      case 7: // toy train on trestles
        for (let s of [-1, 1]) box(0, 0.022, s * 0.022, 0.846, 0.006, 0.005, iron);
        for (let j = 0; j < 24; j++) box(j * 0.036 - 0.419, 0.013, 0, 0.017, 0.014, 0.08, oak);
        animateParts(
          0,
          0,
          0,
          (m, t) => m.makeTranslation(0.051 * Math.sin(t * 1.37), 0, 0),
          () => {
            for (let j = 0; j < 5; j++) {
              let x = -0.303 + j * 0.15;
              box(x, 0.069, 0, 0.133, 0.079, 0.063, j ? green : red);
              box(x, 0.113, 0, 0.139, 0.013, 0.066, black);
              for (let k = 0; k < 3; k++)
                box(x - 0.037 + k * 0.037, 0.075, 0.034, 0.026, 0.032, 0.004, cream);
              for (let s of [-1, 1])
                add('pole', x + 0.041 * s, 0.044, 0.035, 0.032, 0.009, 0.032, black, 'white', pi / 2);
            }
            pole(-0.332, 0.136, 0, 0.015, 0.076, iron);
          },
        );
    }
    line(-0.39, 0.007, -0.219, -0.39, 0.298, -0.219, 0.006, brass);
    line(-0.39, 0.298, -0.219, -0.32, 0.298, -0.219, 0.007, brass);
    ball(-0.32, 0.287, -0.219, 0.041, 0.034, 0.041, cream, 'white', 'glow');
    glow(-0.32, 0.272, -0.219, 0.214);
  });
}
const black = 0x201f1c;
export function apartment(i, left) {
  const id = index(i, left),
    [name, accent, plaster] = homes[id];
  stairs(i, left, id);
  // Stairs and the gap are reached from the rear of the shop.
  const way = [
    [0, 8.68],
    [-4.15, 8.68],
    [-4.15, 10.26],
    [4.15, 10.26],
    [4.15, 8.68],
    [0, 8.68],
    [0, 7.58],
  ].map(([u, d], n) => [...world(i, left, u, d), n >= 3 ? top : 0]);
  const spot = ['Upstairs at ' + name + '’s desk', ...world(i, left, -2.04, 1.32), ...way];
  spot.upper = true;
  upstairsHides.push(spot);
  group(0, top, 0, 0, () => {
    box(0, -0.06, -4, 10, 0.12, 8, 0xf5c68a, 'wood');
    box(0, 3.08, -4, 10, 0.16, 8, 0xfbe9c9);
    solid(0, 1.51, -0.065, 9.91, 3.05, 0.132);
    box(0, 0.219, -0.065, 10, 0.438, 0.132, plaster, 'brick');
    box(0, 2.81, -0.065, 10, 0.58, 0.132, plaster, 'brick');
    for (let x of [-4.69, -2.485, 0, 2.485, 4.69])
      box(x, 1.48, -0.065, Math.abs(x) > 4 ? 0.64 : 1.19, 2.1, 0.132, plaster, 'brick');
    for (const s of [-1, 1]) {
      wall(4.933 * s, 1.5, -4, 0.135, 3, 8, plaster);
      for (let y of [0.125, 2.85]) box(4.833 * s, y, -4, 0.092, 0.17, 8, cream);
      for (let j = 0; j < 2; j++) {
        const x = (1.25 + j * 2.47) * s;
        plane(x, 1.48, -0.146, 1.32, 2.11, 0xffffff, 'white', pi, 0, 0, 'vitrine');
        for (let a of [-1, 1]) {
          box(x + a * 0.691, 1.48, -0.186, 0.083, 2.23, 0.131, cream);
          box(x, 1.48 + a * 1.072, -0.19, 1.51, 0.114, 0.157, cream);
          add('drape', x + a * 0.698, 1.433, -0.327, 0.363, 2.58, 0.471, accent, 'velvet');
          for (let n = -2; n <= 2; n++)
            ring(x + a * 0.705 + n * 0.063, 2.737, -0.324, 0.043, 0.006, brass, 0, pi / 2);
        }
        box(x, 1.42, -0.19, 1.36, 0.064, 0.088, cream);
        box(x, 1.46, -0.183, 0.044, 2.08, 0.095, cream);
        line(x - 0.861, 2.741, -0.331, x + 0.861, 2.741, -0.331, 0.022, brass);
      }
    }
    // A sleeping alcove, sitting area, shelves, lights and a workbench.
    plane(0, 0.004, -3.98, 3.6, 5.03, 0xfce4c4, 'woven' + id, 0, -pi / 2);
    group(id % 2 ? 2.76 : -2.8, 0, -5.84, pi, () => {
      wall(0, 0.224, 0, 2.49, 0.43, 2.04, dark, 'wood');
      add('cushion', 0, 0.515, 0, 2.454, 0.19, 2.07, cream, 'velvet');
      add('cushion', 0, 0.63, -0.29, 2.51, 0.138, 1.48, accent, 'velvet');
      for (let a of [-1, 1]) box(0, 0.705, -0.77 + a * 0.044, 2.38, 0.009, 0.036, brass);
      box(0, 0.648, 0.921, 2.57, 1.31, 0.103, dark, 'wood');
      for (let s of [-1, 1])
        add('cushion', s * 0.542, 0.726, 0.597, 0.965, 0.235, 0.52, cream, 'velvet', -0.148, 0.093 * s);
    });
    group(id % 2 ? -3.51 : 3.51, 0, -5.42, 0, () => {
      for (let j = 0; j < 3; j++) {
        wall(-0.411 + j * 0.402, 0.495, 0, 0.396, 0.96, 0.764, accent);
        ball(-0.41 + j * 0.402, 0.69, 0.388, 0.062, 0.062, 0.057, brass);
      }
      box(0, 0.986, 0, 1.31, 0.074, 0.801, oak, 'wood');
      volumes(-0.51, 1.023, 0, 8);
    });
    desk(-2.71, -1.64, 2.36, 1.19, 0.832);
    miniature(id);
    volumes(-3.57, 0.875, -1.18, 12);
    for (let j = 0; j < 6; j++)
      plane(
        -2.932 + j * 0.1,
        0.882 + j * 0.002,
        -1.682,
        0.33,
        0.423,
        cream,
        'print' + ((id + j) % 8),
        j * 0.21,
        -pi / 2,
      );
    for (let j = 0; j < 3; j++) {
      let v = -4.32 + j;
      plane(4.844, 1.78, v, 0.754, 0.974, cream, 'print' + ((id + j) % 8), -pi / 2);
      for (let a of [-1, 1]) box(4.816, 1.78 + a * 0.5, v, 0.05, 0.037, 0.823, brass);
    }
    group(2.77, 0, -2.05, -pi / 2, () => {
      wall(0, 0.214, 0, 2.57, 0.096, 0.703, dark, 'wood');
      solid(0, 0.32, 0, 2.825, 0.578, 0.966);
      add('cushion', 0, 0.32, 0, 2.87, 0.448, 0.962, accent, 'velvet');
      for (let s of [-1, 1]) for (let j of [-1, 1]) pole(1.208 * s, 0.119, 0.316 * j, 0.055, 0.238, dark);
      solid(0, 0.713, -0.398, 2.82, 0.706, 0.193);
      add('cushion', 0, 0.743, -0.398, 2.92, 0.775, 0.274, accent, 'velvet', -0.062);
      for (let j = -1; j <= 1; j++) {
        add('cushion', j * 0.85, 0.536, 0.05, 0.866, 0.238, 0.925, accent, 'velvet');
        add('cushion', j * 0.91, 0.858, -0.212, 0.962, 0.584, 0.369, accent, 'velvet', -0.137);
        if (j)
          add(
            'cushion',
            j * 0.93,
            0.887,
            0.016,
            0.511,
            0.513,
            0.221,
            j === 1 ? brass : plaster,
            'velvet',
            -0.296,
            0.382 * j,
            0.227 * j,
          );
      }
      for (let s of [-1, 1]) add('cushion', s * 1.406, 0.559, 0, 0.256, 0.664, 1.018, accent, 'velvet');
    });
    for (const x of [-2.38, 2.38]) {
      line(x, 3, -3, x, 2.281, -3, 0.018, iron);
      add('cap', x, 2.269, -3, 0.801, 0.412, 0.801, brass);
      ball(x, 2.073, -3, 0.28, 0.176, 0.28, cream, 'white', 'glow');
      glow(x, 2.02, -3, 1.135);
    }
    dress(id, accent, plaster);
    pole(-1.91, 0.902, -1.535, 0.094, 0.054, iron);
    pole(-1.91, 1.158, -1.535, 0.024, 0.51, brass);
    add('cap', -1.91, 1.457, -1.535, 0.391, 0.26, 0.391, green);
    ball(-1.91, 1.31, -1.535, 0.128, 0.109, 0.128, cream, 'white', 'glow');
    glow(-1.91, 1.297, -1.535, 0.55);
  });
}
