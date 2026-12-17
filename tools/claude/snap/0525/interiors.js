import * as T from 'three';
import {
  box,
  wall,
  ball,
  ring,
  pole,
  plane,
  add,
  group,
  solid,
  point,
  line,
  pi,
  shapes,
  textures,
  canvas,
} from '../render.js';
import { editions, plate, ellipse, framed, stains } from '../printshop.js';
import { variation } from '../street-trees.js';
import { eased } from '../edges.js';
import { glow } from '../block.js';
const oak = 0x925d34,
  brass = 0xc39451,
  black = 0x1e2222,
  white = 0xffefd0;
const half = pi / 2,
  { sin, cos } = Math;
const spines = [
  'Ginger & Garlic',
  'The Sound of the City',
  '1955',
  'A Month in Rome',
  'The Orchard',
  'Jazz on 52nd',
  'The Joy of Cooking',
  'Dubliners',
  'Fogbound',
  'Three Lives',
  'Pride & Prejudice',
  'Flights of Fancy',
  'To the Lighthouse',
  'Local Calls',
  'A Tree Grows in Brooklyn',
  'The Age of Innocence',
  'City Atlas',
  'Theater District',
  'Village Lives',
  'Lighthouse Hill',
  'Jackson Heights • RECIPES',
  'The House on the Hill',
  'A Moveable Feast',
  'The Waves',
  'The Big Sleep',
  'The Ninth Inning',
  'Orlando',
  'Swimming Lessons',
  'Walden',
  'The Garden Club',
  'The City in Winter',
  'Leaves of Grass',
  'Botany for Beginners',
  'My Cousin Rachel',
  'The Met • 1978',
  'Anatomy of a Song',
  'Persuasion',
  'Ghost Signs',
  'The New Apartment',
  'Midtown',
  'The River Between',
  'Little Women',
  'The Beautiful and Damned',
  'The King in Yellow',
  'The Velvet Rope',
  'Night and Day',
  '31 One-Act Plays',
  'Chess Openings',
  'South Brooklyn',
  'Lyric Ballads',
  'Marching Band',
  'East of the River',
  'A Room with a View',
  'The Neighbor',
  'Middlemarch',
  'Canals',
  'Dance in America',
  'Elementary French',
  'The Great Gatsby',
  'Nocturnes',
  'Olive Oil',
  'The Knife Grinder',
  'Sailing Lessons',
  'Handmade Houses',
  'Selected Poems',
  'Uncommon Weather',
  'Thirty Seven',
  'A Season in Hell',
  'After the Ball',
  'Loose Leaves',
  'Moby-Dick',
  'Wuthering Heights',
  'A City of Strangers',
  'The Morning Paper',
  'The Tenant',
  'Persimmons',
  'The Fire Next Door',
  'Fire Escapes',
  'New York in the 30s',
  'A History of Film',
  'A Farewell to Arms',
  'Shadows',
  'How to Read a Score',
  'Beekeeping',
  'Cooking for Two',
  'Spring Training',
  'Riverside',
  'Filigree',
  'The Invisible Man',
  'An American Album',
  'Piers 1 to 63',
  'The House of Mirth',
  'New York by Bus',
  'East River Winds',
  'The Landlord',
  'Climbing Roses',
  'The Jungle',
  'Hamlet',
  'Short Stories',
  'Objects in Motion',
];
const colors = [
  0xdabd87, 0x792f22, 0x2d4550, 0x525534, 0xc57528, 0x683e29, 0xb29d7a, 0x352f2a, 0x26473d, 0x8f503a,
  0x50676a, 0xf7dca9,
];
const hex = (v) => '#' + v.toString(16).padStart(6, '0');
function spine(i) {
  editions(
    'homeSpines',
    (c, j, r) => {
      c.fillStyle = hex(colors[j % colors.length]);
      c.fillRect(0, 0, 240, 240);
      c.fillStyle = [0, 6, 11].includes(j % 12) ? '#4a2721' : '#ffe3a3';
      for (let y of [11, 13, 223, 225]) c.fillRect(11, y, 218, 1);
      if (j % 3 === 1) {
        c.fillRect(30, 36, 180, 2);
        c.fillRect(30, 186, 180, 2);
      }
      c.save();
      c.translate(116, 110);
      c.rotate(pi / 2);
      c.scale(1, 4.5);
      c.textAlign = 'center';
      c.font = j % 2 ? 'bold 21px Georgia' : 'bold 20px Arial';
      c.fillText(spines[j], 0, 5, 143);
      c.restore();
      c.font = 'bold 55px Georgia';
      c.textAlign = 'center';
      c.save();
      c.translate(120, 209);
      c.scale(1, 0.328);
      c.fillText(j % 3 ? '♦' : '✽', 0, 0);
      c.restore();
      stains(c, r, 175);
    },
    112,
  );
  return colors[i % colors.length];
}
export function books(ids, x, y, z, max = 1, s = 0.221, back = 0) {
  const r = variation(7012 + ids[0] * 93);
  let cursor = 0;
  for (const i of ids) {
    const w = (r(0.033, 0.059) * s) / 0.215;
    if (cursor + w > max) break;
    const h = s * r(0.91, 1.28),
      d = h * r(0.653, 0.762);
    const shade = spine(i);
    let X = x + w * 0.5 + cursor,
      Z = z + r(-0.012, 0.011);
    box(X, y + h * 0.494, Z - 0.5 * d, w, 0.99 * h, d, shade);
    box(X, y + h - 0.003, Z - 0.5 * d, w * 0.784, 0.006, d * 0.943, 0xdac196);
    plate('homeSpines', i, X, y + h * 0.5, Z + 0.0003, w, h);
    cursor += w + 0.0021;
  }
  return x + cursor;
}
export function stack(ids, x, y, z, a = 0, scale = 1) {
  for (let i of ids) {
    const h = 0.041 * scale;
    group(
      x,
      y + h * 0.5,
      z,
      a,
      () => {
        box(0, 0, 0, 0.242, 0.036, 0.182, 0xdecba7);
        for (let k of [-1, 1]) box(0, 0.019 * k, 0, 0.246, 0.003, 0.185, spine(i));
        box(0, 0, 0.092, 0.245, 0.041, 0.007, spine(i));
        plate('homeSpines', i, 0, 0, 0.0958, 0.041, 0.244, 0, 0, half);
      },
      scale,
    );
    a += 0.11 * sin(i * 3.92);
    y += h;
  }
  return y;
}
export function wallBooks(x, h, z, width, sequence, col = oak) {
  box(x, h - 0.024, z, width, 0.048, 0.288, col, 'wood');
  for (let s of [-1, 1]) {
    const X = x + (width * 0.5 - 0.141) * s;
    box(X, h - 0.169, z - 0.119, 0.042, 0.261, 0.038, brass);
    line(X, h - 0.276, z - 0.118, X, h - 0.048, z + 0.119, 0.011, brass);
  }
  const end = books(sequence, x - width / 2 + 0.064, h, z + 0.096, width - 0.326, 0.236);
  if (end < x + width / 2 - 0.302) stack(sequence.slice(-4), x + width / 2 - 0.169, h, z - 0.006, 0.086);
}
export function standardLamp(x, z, h = 1.63, shade = 0xffd99c) {
  const diam = 0.442;
  pole(x, 0.03, z, 0.181, 0.05, black);
  pole(x, 0.049, z, 0.155, 0.038, brass);
  pole(x, h / 2, z, 0.016, h, brass, 'white', 'metal');
  for (let y of [0.112, 0.131, h - 0.342, h - 0.265]) pole(x, y, z, 0.029, 0.034, brass, 'white', 'metal');
  ball(x, h - 0.287, z, 0.124, 0.199, 0.124, 0x425548, 'white', 'porcelain');
  add('cap', x, h, z, diam, 0.344, diam, shade, 'white', 0, 0, 0, 'glow');
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16;
    line(
      x + 0.221 * cos(a),
      h - 0.172,
      z + 0.221 * sin(a),
      x + 0.142 * cos(a),
      h + 0.172,
      z + 0.142 * sin(a),
      0.0028,
      shade,
    );
  }
  ring(x, h - 0.172, z, 0.222, 0.004, brass, half);
  ball(x, h + 0.188, z, 0.043, 0.059, 0.043, brass);
  line(x, h, z, x + 0.109, h - 0.267, z, 0.0017, brass);
  ball(x + 0.109, h - 0.266, z, 0.016, 0.032, 0.016, brass);
  glow(x, h - 0.157, z, 1.316);
}
// The thread floats above the ground colour at regular intervals. The
// long edges of the wool blanket are cut across the weft, leaving tassels.
function cloth() {
  if (textures.blanket) return;
  canvas(
    'blanket',
    424,
    636,
    (c, w, h) => {
      c.fillStyle = '#b53e27';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) c.rotate(half);
        for (let j = -6; j < 7; j++) {
          c.fillStyle = '#0e2a34ae';
          c.fillRect(j * 106, -780, 48, 1600);
          c.fillStyle = '#23494bac';
          c.fillRect(j * 106 + 9, -780, 32, 1600);
          c.fillStyle = '#f8e6acbb';
          c.fillRect(j * 106 + 53, -780, 4, 1600);
          c.fillStyle = '#f5b444cc';
          c.fillRect(j * 106 + 61, -780, 2, 1600);
        }
        c.restore();
      }
      for (let j = 0; j < 650; j += 2) {
        c.fillStyle = '#fadcbe22';
        c.fillRect(j, 0, 1, h);
        c.fillStyle = '#353a3538';
        c.fillRect(0, j, w, 1);
      }
    },
    false,
    138000,
  );
  const g = (shapes.throwWool = new T.PlaneGeometry(0.438, 1.4, 34, 28));
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      v = 0.7 - P.getY(i),
      z = Math.min(0.65, v) - 0.32;
    const s = v - 0.65,
      fold = 0.027 * sin(x * 51 + s * 3) + 0.012 * sin(x * 91 + s * 5);
    P.setXYZ(
      i,
      x + 0.049 * sin(s * 2),
      0.01 - Math.max(0, s) + fold * Math.min(1, Math.max(0, -s) * 7) + 0.032 * sin(x * 16 + s * 4),
      z + fold * Math.min(1, Math.max(0, s) * 10),
    );
  }
  g.computeVertexNormals();
}
export function plaid(x, y, z, yaw = 0, size = 1) {
  cloth();
  group(
    x,
    y,
    z,
    yaw,
    () => {
      add('throwWool', 0, 0, 0, 1, 1, 1, 0xffffff, 'blanket', 0, 0, 0, 'linen');
      const p = shapes.throwWool.attributes.position;
      for (let j = p.count - 35; j < p.count; j++) {
        const X = p.getX(j),
          Y = p.getY(j),
          Z = p.getZ(j);
        line(
          X,
          Y,
          Z,
          X + 0.012 * sin(j),
          Y - 0.055 + 0.016 * cos(j),
          Z + 0.009,
          0.0026,
          j % 4 ? 0xd0ac77 : black,
          'twig',
        );
      }
    },
    size,
  );
}
export function armchair(x, z, yaw, hide, throwIt = false) {
  group(x, 0, z, yaw, () => {
    for (let s of [-1, 1])
      for (let j of [-1, 1]) {
        line(s * 0.349, 0.02, j * 0.376, s * 0.327, 0.266, j * 0.346, 0.044, oak, 'twig');
        ball(s * 0.348, 0.027, j * 0.376, 0.091, 0.048, 0.091, brass);
      }
    solid(0, 0.419, 0, 0.872, 0.473, 0.814);
    add('cushion', 0, 0.293, 0, 0.942, 0.292, 0.871, hide, 'velvet');
    add('cushion', 0, 0.47, 0.059, 0.721, 0.226, 0.751, hide, 'velvet');
    add('cushion', 0, 0.694, -0.341, 0.952, 0.919, 0.274, hide, 'velvet', -0.148);
    solid(0, 0.883, -0.342, 0.906, 0.492, 0.239);
    for (let s of [-1, 1]) {
      add('cushion', s * 0.388, 0.518, 0.015, 0.226, 0.53, 0.826, hide, 'velvet');
      add('cushion', s * 0.387, 0.735, 0.017, 0.237, 0.194, 0.874, hide, 'velvet');
      for (let j = 0; j < 7; j++) ball(0.392 * s, 0.33 + 0.056 * j, 0.428, 0.013, 0.014, 0.015, brass);
    }
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        ball(i * 0.149, 0.741 + j * 0.128, -0.207 - j * 0.014, 0.027, 0.021, 0.022, hide);
    if (throwIt) plaid(0.356, 0.838, 0.145, -0.021, 1);
    else add('cushion', -0.082, 0.726, -0.085, 0.568, 0.412, 0.203, white, 'velvet', -0.207, 0.126, 0.139);
  });
}
const patterns = [
  ['#722a28', '#1d343b', '#ca9658', '#f4dcb6', '#576c64'],
  ['#354e47', '#a44d30', '#e3af65', '#eed4ad', '#38342d'],
  ['#b07b56', '#5d322e', '#243943', '#e9bc83', '#e7d3b7'],
  ['#2f364b', '#b65831', '#d68753', '#f2d4a4', '#84745a'],
];
export function carpet(i, x, z, w, d, a = 0, y = 0.006) {
  const id = 'carpet' + i;
  if (!textures[id])
    canvas(
      id,
      1024,
      780,
      (c, W, H) => {
        const [base, border, hot, pale, green] = patterns[i];
        function flower(u, v, r, col, petals) {
          c.save();
          c.translate(u, v);
          for (let k = 0; k < petals; k++) {
            c.rotate((2 * pi) / petals);
            ellipse(c, 0, -r * 0.67, r * 0.202, r * 0.457, col);
            ellipse(c, 0, -r * 0.707, r * 0.103, r * 0.327, base);
          }
          ellipse(c, 0, 0, r * 0.37, r * 0.37, hot);
          ellipse(c, 0, 0, r * 0.17, r * 0.17, pale);
          c.restore();
        }
        const r = variation(3312 + i);
        c.fillStyle = base;
        c.fillRect(0, 0, W, H);
        function diamond(x, y, t, h, col) {
          c.fillStyle = col;
          c.beginPath();
          for (let b = 0; b < 4; b++) c.lineTo(x + t * sin(b * half), y + h * cos(b * half));
          c.closePath();
          c.fill();
        }
        for (let j = -1; j < 8; j++)
          for (let k = 0; k < 9; k++) {
            let X = j * 144 + (k % 2 ? 72 : 0),
              Y = k * 97;
            diamond(X, Y, 71, 47, border);
            diamond(X, Y, 66, 44, hot);
            diamond(X, Y, 62, 41, base);
            flower(X, Y, 32, (j + k) % 2 ? green : pale, 8);
            flower(X + 73, Y, 22, (j + k) % 2 ? pale : green, 6);
          }
        c.save();
        c.translate(512, 390);
        for (let k = 0; k < 12; k++) {
          c.rotate(pi / 6);
          diamond(0, -135, 36, 56, border);
          diamond(0, -135, 32, 48, hot);
          flower(0, -141, 21, pale, 8);
        }
        for (let k = 0; k < 6; k++)
          ellipse(c, 0, 0, 126 - k * 7, 126 - k * 7, [border, hot, green, pale, border, base][k]);
        flower(0, 0, 72, pale, 12);
        flower(0, 0, 39, hot, 9);
        c.restore();
        for (let [p, col, b] of [
          [6, border, 12],
          [18, hot, 8],
          [25, pale, 3],
          [60, border, 61],
          [95, hot, 5],
          [102, pale, 3],
          [107, green, 3],
        ]) {
          c.lineWidth = b;
          c.strokeStyle = col;
          c.strokeRect(p, p, W - 2 * p, H - 2 * p);
        }
        for (let j = 0; j < 19; j++)
          for (let s of [60, H - 60]) flower(60 + (j * (W - 120)) / 18, s, 25, j % 2 ? hot : pale, 9);
        for (let j = 1; j < 14; j++)
          for (let s of [60, W - 60]) flower(s, 60 + (j * (H - 120)) / 14, 25, j % 2 ? pale : green, 7);
        stains(c, r, 14627, W, H);
        for (let k = 0; k < H; k += 3) {
          c.fillStyle = k % 2 ? '#fff9df24' : '#271a132d';
          c.fillRect(0, k, W, 1);
        }
      },
      false,
      425000,
    );
  group(x, y, z, a, () => {
    plane(0, 0, 0, w, d, 0xffffff, id, 0, -half);
    for (let k = 0; k < 74; k++)
      for (let s of [-1, 1])
        box(
          s * (w * 0.5 + 0.027),
          -0.001,
          d * (k / 74 - 0.492),
          0.061 + 0.018 * sin(k * 8.8),
          0.001,
          0.013,
          white,
          'white',
          s * 0.113 * cos(k),
        );
  });
}
export const rooms = [
  [0xcab59b, 0x94a095, 0xdeb98d],
  [0x86a5aa, 0xd4b890, 0x9a9c71],
  [0xe3d2a8, 0xb4c3b4, 0xa3b499],
  [0xc2af8e, 0xc1a383, 0x87a3ac],
  [0xc0a37a, 0xf3e0bf, 0xb28a84],
  [0x839793, 0xbbad93, 0xb2bcc3],
  [0x8a967a, 0xaaa378, 0x775756],
  [0xa6ae8a, 0xe0ad95, 0xa69d6a],
];
export function interior(id, j, s, edge) {
  // Rail with two beads. Carry it over interior walls only. The returns
  // on the four street corners are broken by real windows.
  if (s === [-1, 1, 0, 0, 0, 0, 1, -1][id]) return;
  const tone = rooms[id][j - 1],
    w = 8 - edge;
  const wallColor = [0xf2dbb8, 0xa08156, 0xe1ccaf, 0xebd5ba, 0x794d32][(id + j + Number(s > 0)) % 5];
  const rail = (id * 3 + j) % 4 !== 2;
  if (rail) {
    for (let [height, size] of [
      [2.633, 0.044],
      [2.587, 0.017],
      [0.179, 0.022],
    ])
      box(s * 4.842, height, -4 - edge / 2, 0.056, size, w, wallColor);
  }
  if ((id + j + s) % 3 === 0) {
    for (let k = 0; k < 6; k++) {
      let z = -edge - ((k + 0.5) * w) / 6,
        span = w / 6 - 0.16;
      for (let m of [-1, 1]) {
        box(s * 4.853, 1.461 + m * 1.021, z, 0.028, 0.029, span, wallColor);
        box(s * 4.853, 1.461, z + (m * span) / 2, 0.028, 2.069, 0.029, wallColor);
      }
    }
  }
}
