import { jackets, topLights, shelfRow, newYork } from './lenox.js';
import { ladder, lenoxHands, lenoxShelf } from './lenox/hands.js';
import { hiddenCase } from './lenox/press.js';
import { club, traps } from './owl.js';
import { upright } from './ivories.js';
import { machine, pastry, bentwood, drinks, seam, board } from './espresso.js';
import { pie, woodbox, makeLine, wallMemories, pizzaBoard, condiment } from './luca.js';
import { tinyTown } from './toyroom.js';
import { railTown } from './railway.js';
import { sideB } from './side-b.js';
import { cuckoo } from './timepieces.js';
import { clockRoom } from './horology.js';
import { jeweller } from './workbench.js';
import { brassAndBell } from './brass/answers.js';
import { shopPlaster } from './plaster.js';
import { shopBack } from './landings.js';
import { hands } from './time.js';
import { shopLife } from './shop-life.js';
import { volume } from './reading.js';
import { gazetteFront } from './gazette.js';
// Each ground floor is built in metres, facing the street (+Z). Keep an aisle
// from the storefront to the door at the back, even at full player scale.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  animateParts,
  capture,
  ring,
  group,
  wall,
  solid,
  box,
  add,
  plane,
  canvas,
  lettering,
  textures,
  point,
  shapes,
  pi,
} from './render.js';
import { steam, glow, cream, label } from './block.js';
import { building, world } from './geography.js';

const walnut = 0x956349,
  oak = 0xf6c080,
  ebony = 0x211918,
  gilt = 0xd6a051,
  milk = 0xffe3ad,
  porcelain = 0xfaf2d1,
  pewter = 0xb4b5a8,
  tomato = 0xc74025,
  pine = 0x224b45,
  navy = 0x233646,
  copper = 0xba6941,
  oxblood = 0x842e26,
  ink = 0x151719;
const specs = [
  // order within each side is south to north
  ['Side B Records', 0x315067, 0, records],
  ['Hudson Market', pine, -2.58, null],
  ['Village Coffee Co.', 0x92322a, 0.22, coffee],
  ['Lenox Books', 0x244337, 0, books],
  ['Tiny Town Toys', 0x437771, -0.3, toys],
  ['Luca’s Pizza', 0x983024, 0.3, pizza],
  ['The Night Owl', 0x3b2c50, 0.08, jazz],
  ['Brass & Bell', 0x73513d, -0.25, clocks],
];
const number = (i, left) => i + (left ? 1 : 5);
export function storeInfo(i, left) {
  const [name, color, door] = specs[number(i, left)];
  return { name, color, door };
}

// Coordinates are metres in the shop frame. Optional bends route around furniture.
export const shopHides = [[], [], []];
function include(index, locations) {
  const at = (x, z) => world((index % 4) - 1, index < 4, x, -z);
  const entry = specs[index][2];
  locations.forEach(([description, x, z, bends], size) => {
    const route = [at(entry, 0.77), at(entry, -1.04)];
    if (bends) route.push(...bends.map(([x, z]) => at(x, z)));
    else if (z < -2.3) route.push(at(0, z));
    shopHides[size].push([description, ...at(x, z), ...route]);
  });
}
include(0, [
  ['By the listening station at Side B Records', 2.4, -5.12],
  ['Beside the record bins', -2, -3.45],
  [
    'Between the sleeves in the dollar bin at Side B',
    1.318,
    -4.171,
    [
      [0.379, -3.241],
      [1.367, -3.414],
    ],
  ],
]);
include(2, [
  [
    'Behind the espresso bar at Village Coffee',
    -3.47,
    -5.64,
    [
      [0, -6.58],
      [-3.47, -6.58],
    ],
  ],
  ['By the front window seat at Village Coffee', 2.916, -1.103],
  [
    'Through the torn panel behind the last bench seat at Village Coffee',
    4.289,
    -6.154,
    [
      [0, -6.717],
      [4.289, -6.717],
    ],
  ],
]);
include(3, [
  ['In the reading corner at Lenox Books', 2.76, -4.56],
  ['Beside the library ladder', -2.035, -5.47],
  [
    'In the shoebox of things found in books at Lenox',
    1.878,
    -3.836,
    [
      [0.7, -3.068],
      [1.879, -3.068],
    ],
  ],
]);
include(4, [
  ['Among the toys at Tiny Town', -2.793, -5.017],
  ['By the Ferris wheel at Tiny Town', 2.09, -4.67],
  [
    'Under the awning of the model of 45 at Tiny Town',
    -1.658,
    -5.867,
    [
      [0, -4.219],
      [-1.646, -4.66],
      [-1.651, -5.41],
    ],
  ],
]);
include(5, [
  ['Near the oven at Luca’s Pizza', -2.13, -5.54],
  ['Next to the pizza boxes at Luca’s', -2.05, -2.21],
  [
    'In the spilled flour between the stacks of oak at Luca’s',
    -4.11,
    -5.954,
    [
      [0, -5.954],
      [-3.078, -5.954],
    ],
  ],
]);
include(6, [
  ['By the piano at The Night Owl', -1.83, -4.39],
  ['By the bar stools at The Night Owl', 1.619, -5.02],
  [
    'Inside the upright at the Night Owl, by the bass strings',
    -3.954,
    -5.166,
    [
      [0, -5.066],
      [-3.641, -5.066],
      [-3.94, -5.066],
    ],
  ],
]);
include(7, [
  ['In the clockmaker’s workshop at Brass & Bell', -2.39, -4.38],
  ['By the regulator at Brass & Bell', 3.31, -5.61],
  [
    'Inside the tall-case clock at Brass & Bell',
    4.132,
    -3.648,
    [
      [0, -4.22],
      [3.73, -4.217],
      [3.73, -3.841],
      [3.918, -3.835],
    ],
  ],
]);

// Local stream keeps changes to the interior dressing from moving parked cars,
// trees, street clutter or other tenants' belongings.
let seed = 31;
function rand(a = 0, b = 1) {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return a + ((b - a) * seed) / 4294967296;
}
const pick = (items) => items[Math.floor(rand(0, items.length))];
const colors = [oxblood, navy, pine, copper, milk, walnut, gilt, 0x477781, 0x9a5549, 0x593442];
const signs = new Map();
function type(text, bg = '#26201d', fg = '#f8dfa5', aspect = 4, font = 'Georgia') {
  const key = [text, bg, fg, aspect, font].join(';');
  if (signs.has(key)) return signs.get(key);
  const id = 'type' + signs.size;
  signs.set(key, id);
  const w = Math.min(640, Math.ceil(512 * aspect)),
    h = Math.round(w / aspect);
  lettering(id, w, h, bg, fg, (c, w, h) => {
    if (bg) {
      c.lineWidth = 1.5;
      c.strokeRect(5, 5, w - 10, h - 10);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const lines = text.split('|');
    let size = Math.min((h / lines.length) * 0.67, w * (text.length === 1 ? 0.78 : 0.31));
    c.font = 'bold ' + size + 'px ' + font;
    // A long line is set smaller. Squeezing it to fit made thin, tall
    // letters that no sign painter would draw.
    const widest = Math.max(...lines.map((s) => c.measureText(s).width));
    if (widest > w * 0.92) c.font = 'bold ' + (size *= Math.max(0.5, (w * 0.92) / widest)) + 'px ' + font;
    lines.forEach((s, i) => c.fillText(s, w / 2, (h * (i + 0.535)) / lines.length, w * 0.92));
  });
  return id;
}
// The board over the back bar, 3.3 m long, lettered the way a cafe
// letters one: four short lists in a hand about three centimetres tall.
function coffeeMenu() {
  const id = 'coffeeMenu';
  if (textures[id]) return id;
  const W = 1716,
    H = 512;
  lettering(
    id,
    W,
    H,
    '#1d302a',
    '#e7dcb9',
    (c) => {
      c.lineWidth = 2;
      c.strokeRect(10, 10, W - 20, H - 20);
      c.strokeRect(17, 17, W - 34, H - 34);
      c.textBaseline = 'alphabetic';
      // House block.
      c.textAlign = 'center';
      c.font = 'bold 50px Georgia';
      c.fillText('VILLAGE', 172, 118);
      c.fillText('COFFEE CO.', 172, 172);
      c.fillRect(82, 196, 180, 2);
      c.font = 'italic 23px Georgia';
      c.fillText('roasted round the corner', 172, 234);
      c.fillText('on Perry Street', 172, 263);
      c.fillText('since 1981', 172, 292);
      c.font = '19px Georgia';
      c.fillText('oat or almond  +.75', 172, 368);
      c.fillText('decaf, just ask', 172, 394);
      c.font = 'italic 19px Georgia';
      c.fillText('Night Owl ticket stub?', 172, 440);
      c.fillText('Drip is on us after the late set.', 172, 466);
      const lists = [
        ['ESPRESSO', ['Espresso', '3'], ['Macchiato', '3.50'], ['Cortado', '4.25'], ['Cappuccino', '5'], ['Flat white', '5'], ['Latte', '5.50'], ['Mocha', '6'], ['Extra shot', '1']],
        ['FILTER', ['Drip, bottomless', '3'], ['Pour over', '5'], ['   Ethiopia Guji'], ['   Colombia Huila'], ['   Sumatra, dark'], ['Cold brew', '4.50'], ['Café au lait', '4'], ['Beans, the pound', '16']],
        ['NOT COFFEE', ['Masala chai', '5'], ['Hot cider', '4'], ['Hot chocolate', '4.50'], ['Steamed milk, honey', '3'], ['Pot of tea', '4'], ['   Assam · Earl Grey'], ['   Mint · Chamomile'], ['Seltzer', '2']],
        ['FROM THE CASE', ['Cardamom bun', '5'], ['Butter croissant', '4'], ['Pear danish', '5.50'], ['Rye toast, plum jam', '3.50'], ['Olive oil cake', '4.50'], ['Soft egg, toast', '6'], ['Day-olds, after 4', '2'], ['Biscotti', '1.50']],
      ];
      lists.forEach(([title, ...rows], k) => {
        const x = 372 + k * 334,
          wide = 292;
        c.textAlign = 'left';
        c.font = 'bold 31px Georgia';
        c.fillText(title, x, 78);
        c.fillRect(x, 92, wide, 2);
        rows.forEach(([item, price], i) => {
          const y = 138 + i * 44;
          c.textAlign = 'left';
          c.font = (item.startsWith('   ') ? 'italic 22px' : '25px') + ' Georgia';
          c.fillText(item, x, y);
          if (!price) return;
          const from = x + c.measureText(item).width + 10;
          c.textAlign = 'right';
          c.fillText(price, x + wide, y);
          const to = x + wide - c.measureText(price).width - 10;
          for (let d = from; d < to; d += 9) c.fillRect(d, y - 3, 2, 2);
        });
      });
    },
    W * H,
  );
  return id;
}
function print(x, y, z, w, h, map, ry = 0, rx = 0, rz = 0) {
  plane(x, y, z, w, h, 0xffffff, map, ry, rx, rz, 'label');
}
function glass(x, y, z, w, h, yaw = 0) {
  plane(x, y, z, w, h, 0xffffff, 'white', yaw, 0, 0, 'vitrine');
}
// Low polygon meshes for details smaller than a finger. Rounded chamfers
// stay visibly separate from the larger silhouettes even up close.
function dot(x, y, z, w, h, d, c, rz = 0) {
  add('jewel', x, y, z, w, h, d, c, 'white', 0, 0, rz);
}
function cylinder(x, y, z, r, h, c, rx = 0, ry = 0, rz = 0, mode) {
  add('round', x, y, z, r * 2, h, r * 2, c, 'white', rx, ry, rz, mode);
}
const disc = (x, y, z, r, d, c, mode) => cylinder(x, y, z, r, d, c, pi / 2, 0, 0, mode);
const rod = (x, y, z, r, h, c) => add('slim', x, y, z, r * 2, h, r * 2, c);
const bulb = (x, y, z, r, c = 0xffc359) => add('jewel', x, y, z, r, r, r, c, 'white', 0, 0, 0, 'glow');
function metal(x, y, z, w, h, d, c = gilt, ry = 0, rx = 0, rz = 0) {
  box(x, y, z, w, h, d, c, 'white', ry, rx, rz, 'metal');
}
function legs(x, z, w, d, h, c = walnut, t = 0.074) {
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const X = x + a * (w / 2 - t * 1.1),
        Z = z + b * (d / 2 - t * 1.1);
      wall(X, h * 0.5, Z, t, h, t, c, 'wood');
      metal(X, 0.052, Z, t + 0.008, 0.104, t + 0.008);
    }
}
function table(x, z, w, d, h, c = oak) {
  legs(x, z, w, d, h - 0.066);
  wall(x, h - 0.033, z, w, 0.066, d, c, 'wood');
  metal(x, h - 0.052, z, w + 0.004, 0.009, d + 0.004);
}
function rail(x, y, z, w, d, c = oak) {
  box(x, y, z, w, 0.064, d, c, 'wood');
  metal(x, y - 0.004, z + d / 2, w, 0.022, 0.014);
}
function cup(x, y, z, c = porcelain) {
  cylinder(x, y + 0.006, z, 0.099, 0.012, c);
  add('cap', x, y + 0.06, z, 0.129, 0.104, 0.129, c, 'white', pi);
  cylinder(x, y + 0.113, z, 0.061, 0.002, 0x5b2c12);
  add('handle', x + 0.069, y + 0.069, z, 0.032, 0.031, 0.028, c);
}
function wallArt(x, y, z, w, h, tex, rot = 0) {
  group(x, y, z, rot, () => {
    box(0, 0, 0, w + 0.096, h + 0.096, 0.067, walnut, 'wood');
    metal(0, 0, 0.037, w + 0.04, h + 0.04, 0.011);
    print(0, 0, 0.044, w, h, tex);
  });
}
function makePrints() {
  if (textures['press0']) return;
  travelPosters();
  shapes.ovenDome = new T.SphereGeometry(0.5, 32, 12, 0, 2 * pi, 0, pi / 2);
  shapes.jewel = new T.SphereGeometry(0.5, 7, 5);
  shapes.round = new T.CylinderGeometry(0.5, 0.5, 1, 19);
  shapes.slim = new T.CylinderGeometry(0.5, 0.5, 1, 7);
  shapes.handle = new T.TorusGeometry(1, 0.184, 5, 16);
  shapes.upholstery = new RoundedBoxGeometry(1, 1, 1, 1, 0.14);
  leafGeometry();
  cloth();
  // Offset-printed gig posters, LP artwork and vintage book jackets.
  ['BLUE HOUR', 'GANSEVOORT', 'SIXTH AVE LOCAL', 'LATE SET', 'TANGERINE', 'WEST STREET', 'NORTH RIVER DUB', 'BANK STREET'].forEach(
    (title, i) => {
      canvas('press' + i, 320, 416, (c, w, h) => {
        const col = ['#204258', '#852625', '#253630', '#22202a', '#bc562c', '#d59a52', '#306567', '#502633'][
          i
        ];
        c.fillStyle = col;
        c.fillRect(0, 0, w, h);
        c.save();
        c.beginPath();
        c.rect(20, 77, 280, 274);
        c.clip();
        const inks = ['#eab961', '#efe3be', '#122c31', '#ba3525', '#578481'];
        for (let j = 0; j < 9; j++) {
          c.fillStyle = inks[(i + j) % inks.length];
          c.save();
          c.translate(45 + ((j * 87 + i * 43) % 246), 128 + ((j * 53 + i * 29) % 198));
          c.rotate(j * 0.14 - i * 0.28);
          c.beginPath();
          if ((i + j) % 3 === 1) c.arc(0, 0, 18 + ((j * 11) % 64), 0, pi * 2);
          else c.rect(-12, -91, 14 + ((j * 16) % 60), 152);
          c.fill();
          c.restore();
        }
        c.restore();
        c.fillStyle = '#fcebc9';
        c.textAlign = 'center';
        c.font = 'bold 40px Arial';
        c.fillText(title, 160, 56, 279);
        c.font = 'bold 15px Georgia';
        c.fillText('PERRY ST. RECORDS    •    PSR 11' + (i + 1) + '    •    33⅓', 160, 388, 281);
        for (let k = 0; k < 3000; k++) {
          c.fillStyle = k % 2 ? '#ffe8b627' : '#2a0f0927';
          c.fillRect(rand(0, w), rand(0, h), 1.5, 1.5);
        }
      });
    },
  );
}
function floorArt(kind) {
  const name = 'floor-' + kind;
  if (!textures[name])
    canvas(name, 1200, 976, (c, w, h) => {
      c.fillStyle = '#503c32';
      c.fillRect(0, 0, w, h);
      const parquet = kind === 'oak',
        tiles = kind === 'azulejo';
      if (parquet) {
        c.save();
        c.translate(w / 2, h / 2);
        c.rotate(pi / 4);
        for (let i = -38; i < 38; i++)
          for (let j = -8; j <= 8; j++) {
            let x = 22 * i + 88 * j,
              y = 22 * i - 88 * j;
            for (let k = 0; k < 2; k++) {
              c.fillStyle = pick(['#976244', '#845237', '#a87550', '#905c44', '#734731', '#aa7451']);
              c.fillRect(x + (k ? 88 : 0), y, k ? 21 : 87, k ? 87 : 21);
              for (let q = 0; q < 10; q++) {
                c.fillStyle = q % 2 ? '#2a140f29' : '#ecc89c16';
                c.fillRect(x + (k ? 88 + q * 2 : 0), y + (k ? 0 : q * 2), k ? 1 : 87, k ? 87 : 1);
              }
            }
          }
        c.restore();
      } else
        for (let i = 0; i < w; i += 48)
          for (let j = 0; j < h; j += 48) {
            c.fillStyle = tiles ? '#d1b791' : (i + j) % 96 ? '#492d28' : '#e6c79b';
            c.fillRect(i + 1, j + 1, 46, 46);
            if (tiles) {
              c.strokeStyle = '#6c6657';
              c.lineWidth = 2;
              c.strokeRect(i + 5, j + 5, 38, 38);
              c.save();
              c.translate(i + 24, j + 24);
              c.rotate(pi / 4);
              c.fillStyle = '#326064';
              c.fillRect(-9, -9, 18, 18);
              c.restore();
            }
          }
      for (let i = 0; i < 40000; i++) {
        c.fillStyle = i % 2 ? '#23140921' : '#fff2be19';
        c.fillRect(rand(0, w), rand(0, h), 1.5, 1.5);
      }
    });
  return name;
}
function shell(n, id) {
  const accent = [navy, pine, 0x39675a, 0x653224, 0x477879, 0x9a3725, 0x543244, 0x513121][n];
  shopBack(id, accent);
  const floor = n === 5 ? 'check' : n === 2 ? 'azulejo' : n === 3 || n === 7 ? 'oak' : null;
  if (floor) plane(0, 0, -3.965, 9.88, 7.94, 0xffffff, floorArt(floor), 0, -pi / 2);
  else box(0, -0.041, -3.965, 9.88, 0.082, 7.94, n === 6 ? 0xb87364 : 0xeec79d, 'wood');
  shopPlaster(id, accent);
}
export function interior(i, left) {
  const n = number(i, left);
  if (!specs[n]?.[3]) return;
  makePrints();
  seed = 107 + n * 1281;
  shell(n, building(i, left));
  specs[n][3]();
  finishRoom(n);
  shopLife(i, left);
}

function lamp(x, y, z, c = 0xac5f24) {
  rod(x, y + 0.18, z, 0.017, 0.36, gilt);
  cylinder(x, y + 0.019, z, 0.105, 0.038, gilt);
  add('cap', x, y + 0.422, z, 0.349, 0.228, 0.349, c);
  bulb(x, y + 0.32, z, 0.09);
  glow(x, y + 0.31, z, 0.54);
}
function speaker(x, y, z, s = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      box(0, 0.65, 0, 0.64, 1.3, 0.53, oak, 'wood');
      box(0, 0.65, 0.27, 0.575, 1.217, 0.024, ink);
      for (const [h, r] of [
        [0.393, 0.24],
        [0.878, 0.15],
        [1.14, 0.065],
      ]) {
        disc(0, h, 0.29, r, 0.025, 0x836b4c);
        disc(0, h, 0.31, r * 0.905, 0.022, 0x151014);
        disc(0, h, 0.324, r * 0.644, 0.011, 0x4b4241);
        disc(0, h, 0.343, r * 0.32, 0.028, 0x1a1817);
      }
    },
    s,
  );
}
function records() {
  sideB();
  table(2.66, -2.38, 2.39, 1.11, 0.99);
  for (let j = 0; j < 2; j++) {
    const x = 2.35 + j * 0.812;
    box(x, 1.036, -2.33, 0.762, 0.09, 0.65, pewter);
    cylinder(x, 1.09, -2.33, 0.274, 0.02, ink);
    cylinder(x, 1.101, -2.33, 0.09, 0.009, j ? tomato : milk);
    animateParts(
      x,
      1.107,
      -2.33,
      (m, t) => m.makeRotationY(-t * 3.49),
      () => {
        box(x + 0.164, 1.102, -2.33, 0.053, 0.003, 0.002, pewter);
        box(x - 0.038, 1.107, -2.33, 0.033, 0.002, 0.014, ink);
      },
    );
    cylinder(x + 0.31, 1.136, -2.581, 0.041, 0.09, ebony);
    metal(x + 0.223, 1.154, -2.369, 0.012, 0.012, 0.482, pewter, -0.39);
    box(x + 0.137, 1.131, -2.15, 0.054, 0.051, 0.062, tomato);
  }
  lamp(1.79, 0.992, -2.284, pine);
  for (const x of [1.913, 3.713]) {
    speaker(x, 0, -6.72);
    solid(x, 0.65, -6.72, 0.64, 1.3, 0.53);
  }
  print(0, 3.009, -7.82, 3.3, 0.435, type('C L E A N I N G   $ 2   A   S I D E   •   N E E D L E S   •   R E P A I R S', '#1d3541', '#ffdaa1', 7));
}

// Ceramic café counter, lever machine, hand chalked prices and chessboard.
function dining(x, z, linen = false) {
  const top = 0.778;
  cylinder(x, top - 0.027, z, 0.466, 0.054, linen ? milk : 0xdfb587);
  rod(x, 0.375, z, 0.045, 0.75, ebony);
  cylinder(x, 0.012, z, 0.28, 0.024, ebony);
  solid(x, 0.379, z, 0.091, 0.758, 0.091);
  solid(x, top - 0.027, z, 0.841, 0.054, 0.841);
  if (linen) plane(x, top + 0.002, z, 0.662, 0.662, 0xffffff, 'gingham', 0.16, -pi / 2);
  if (!linen) return bentwood(x - 0.689, z);
  group(x - 0.689, 0, z, -pi / 2, () => {
    legs(0, 0, 0.423, 0.402, 0.433, walnut, 0.036);
    box(0, 0.45, 0, 0.465, 0.053, 0.451, oak, 'wood');
    solid(0, 0.449, 0, 0.464, 0.053, 0.452);
    for (let i = -2; i <= 2; i++) box(0.095 * i, 0.665, 0.2, 0.029, 0.408, 0.04, walnut, 'wood');
    box(0, 0.867, 0.2, 0.452, 0.084, 0.042, oak, 'wood');
    solid(0, 0.665, 0.2, 0.463, 0.427, 0.052);
  });
}
function banquette(color) {
  if (color === 0x30574e) seam();
  else wall(4.219, 0.173, -3.909, 0.915, 0.346, 6.883, walnut, 'wood');
  solid(4.219, 0.41, -3.909, 0.915, 0.14, 6.883);
  for (let j = 0; j < 6; j++) cushion(4.135, 0.401, -1.041 - 1.147 * j, 0.885, 0.178, 1.146, color);
  wall(4.583, 0.76, -3.909, 0.208, 1.15, 6.868, color);
  for (let i = 0; i < 23; i++) {
    const z = -0.65 - i * 0.297;
    cushion(4.452, 0.932, z, 0.141, 0.817, 0.28, color);
    dot(4.389, 0.965, z, 0.016, 0.028, 0.028, gilt);
  }
  if (color === 0x30574e)
    for (let i = 0; i < 3; i++)
      wallArt(
        4.716,
        2.291,
        -1.69 - i * 2.121,
        1.02,
        1.315,
        'travel' + ((color === 0x30574e ? 0 : 3) + i),
        -pi / 2,
      );
}
function bottle(x, y, z, s = 1, c = pine) {
  group(
    x,
    y,
    z,
    0,
    () => {
      rod(0, 0.105, 0, 0.046, 0.21, c);
      rod(0, 0.23, 0, 0.018, 0.141, c);
      rod(0, 0.296, 0, 0.022, 0.033, gilt);
      rod(0, 0.115, 0, 0.047, 0.091, milk);
    },
    s,
  );
}
function coffee() {
  banquette(0x30574e);
  for (const z of [-1.583, -3.902, -6.183]) dining(3.16, z);
  drinks();
  wall(-2.477, 0.509, -3.387, 0.934, 1.018, 4.872, 0xe6b17b, 'wood');
  box(-2.477, 1.058, -3.387, 1.045, 0.08, 5.021, 0xd8af8c);
  for (let k = 0; k < 36; k++) box(-1.995, 0.521, -1.04 - k * 0.132, 0.025, 0.956, 0.036, oak, 'wood');
  for (let s of [0.109, 0.913]) metal(-1.958, s, -3.392, 0.034, 0.026, 4.966);
  machine();
  pastry();
  board();
  for (let i = 0; i < 3; i++) {
    const z = -4.22 - i * 0.357;
    cylinder(-2.41, 1.296, z, 0.105, 0.392, 0x563426);
    cylinder(-2.41, 1.371, z, 0.11, 0.113, milk);
    cylinder(-2.41, 1.509, z, 0.118, 0.04, gilt);
  }
  group(-4.652, 0, -3.71, pi / 2, () => {
    for (let i = 0; i < 3; i++) {
      rail(0, 1.18 + i * 0.359, 0, 4.428, 0.239);
      for (let k = 0; k < 16; k++) {
        let x = -2.039 + 0.271 * k;
        if ((k + i) % 3 === 1) cup(x, 1.212 + i * 0.359, 0.028);
        else bottle(x, 1.212 + i * 0.359, 0.01, 0.94, pick([0x5d381c, 0x416456, pine]));
      }
    }
    wallArt(
      0,
      2.618,
      0.01,
      3.312,
      0.989,
      coffeeMenu(),
    );
  });
}

// Cases are built volume by volume. A mixture of widths, gilded bands,
// pages and stacks gives every bay a different silhouette.
function stacks(x, y, z, count) {
  for (let j = 0; j < count; j++) {
    const a = rand(-0.125, 0.125);
    box(x, y + 0.034 + j * 0.067, z, 0.316, 0.062, 0.221, pick(colors), 'white', a);
    box(x, y + 0.035 + j * 0.067, z, 0.31, 0.048, 0.224, milk, 'white', a);
  }
}
function books() {
  jackets();
  for (const [x, z, r, n] of [
    [-3.126, -3.991, pi / 2, 6],
    [4.56, -4.372, -pi / 2, 5],
    [2.68, -7.525, 0, 3],
    [-1.794, -7.525, 0, 2],
  ])
    group(x, 0, z, r, () => {
      const w = n * 1.091;
      topLights(n, w);
      // The left bay of the small-press case swings open (lenox/press.js):
      // the case's own back, solid, uprights and rails stop at its hinge.
      const half = n === 2,
        a0 = half ? 0 : -w / 2,
        span = half ? w / 2 : w,
        mid = a0 + span / 2;
      wall(mid, 1.505, -0.155, span, 3.01, 0.173, ebony);
      if (n === 6) {
        // The first bay is open below the second shelf: the lending shelf
        // behind its books is reached from the floor at 7 cm.
        solid(0.5455, 1.4, 0, w - 1.091, 2.8, 0.455);
        solid(0.5455 - w / 2, 1.71, 0, 1.091, 2.18, 0.455);
        solid(0.5455 - w / 2, 0.1, 0, 1.091, 0.2, 0.455);
      } else solid(mid, 1.4, 0, span, 2.8, 0.455);
      for (let i = half ? 1 : 0; i <= n; i++) box(i * 1.091 - w / 2, 1.545, 0, 0.066, 3.09, 0.52, oak, 'wood');
      for (let k = 0; k <= 7; k++) {
        const h = 0.212 + k * 0.392;
        rail(mid, h, 0, span, 0.508);
        if (k === 7) break;
        for (let j = half ? 1 : 0; j < n; j++) {
          const end = (j + 1) * 1.091 - w / 2 - 0.043;
          if ((k === 2 || k === 3) && j === 0 && n === 6) {
            for (let t = 0; t < 11; t++)
              volume(
                14 + (k - 2) * 11 + t,
                end - 0.956 + t * 0.09,
                h + 0.032,
                0.245,
                0.087,
                0.303 + 0.032 * Math.sin(t * 1.21),
                0.264,
              );
            continue;
          }
          if (lenoxShelf(n, j, k, end, h) || shelfRow(n, j, k, end, h)) continue;
          let a = end - 1.005;
          while (a < end - 0.066) {
            const b = rand(0.041, 0.13),
              d = rand(0.195, 0.284),
              l = rand(0.24, 0.35),
              x = a + b * 0.5;
            if (a + b > end) break;
            box(x, h + 0.032 + l / 2, -0.039 + d / 2, b - 0.005, l, d, pick(colors));
            if (rand() > 0.46)
              box(
                x,
                h + 0.032 + l * 0.78,
                d - 0.039,
                b - 0.009,
                rand(0.004, 0.024),
                0.006,
                pick([gilt, porcelain]),
              );
            a += b;
          }
        }
      }
      rail(mid + (half ? 0.035 : 0), 3.11, 0, span + (half ? 0.07 : 0.139), 0.604);
      if (half) hiddenCase(w);
    });
  table(2.54, -2.119, 2.262, 1.153, 0.85);
  newYork();
  ladder();
  for (let i = 0; i < 3; i++) stacks(-2.387, 0.001, -1.1 - i * 0.328, i + 3);
  solid(2.872, 0.281, -6.027, 1.4, 0.562, 1.11);
  solid(2.872, 0.817, -6.495, 1.4, 0.928, 0.231);
  legs(2.872, -6.027, 1.178, 0.97, 0.214, ebony, 0.11);
  cushion(2.872, 0.323, -6.027, 1.361, 0.241, 1.123, 0x863c28);
  cushion(2.872, 0.491, -5.962, 1.18, 0.218, 0.951, 0xb26442);
  cushion(2.872, 0.916, -6.42, 1.397, 0.997, 0.336, 0xa95432);
  for (let i = 0; i < 5; i++)
    for (const y of [0.811, 1.136]) dot(2.398 + i * 0.232, y, -6.246, 0.043, 0.044, 0.029, gilt);
  for (const x of [2.249, 3.501]) {
    solid(x, 0.66, -6.057, 0.176, 0.42, 0.921);
    cushion(x, 0.61, -6.055, 0.182, 0.53, 0.979, 0x7b332e);
    cushion(x, 0.865, -6.018, 0.276, 0.183, 1.029, 0xb4643a);
  }
  cushion(3.19, 0.801, -6.023, 0.436, 0.433, 0.267, 0x4e765d, 0.19, 0.277);
  box(2.689, 0.618, -5.844, 0.432, 0.04, 0.301, navy, 'white', 0.31);
  table(1.501, -6.01, 0.537, 0.54, 0.678);
  lamp(1.496, 0.681, -6.062);
  lenoxHands();
}

function roof(x, y, z, w, c) {
  for (const a of [-1, 1]) box(x + a * w * 0.239, y, z, w * 0.654, w * 0.081, w, c, 'white', 0, 0, -a * 0.63);
}
function house(x, z, w, y, color, roofColor) {
  box(x, y + w * 0.53, z, w, w * 1.06, w * 0.862, color);
  roof(x, y + w * 1.236, z, w, roofColor);
  box(x, y + w * 0.221, z + w * 0.435, 0.26 * w, 0.44 * w, w * 0.021, walnut);
  for (const dx of [-1, 1])
    box(
      x + dx * w * 0.269,
      y + w * 0.715,
      z + w * 0.435,
      w * 0.253,
      w * 0.287,
      w * 0.027,
      0xffbe4a,
      'white',
      0,
      0,
      0,
      'glow',
    );
}
function toys() {
  // Brass tabletop railway running between a village and an alpine wall.
  const cx = -2.469,
    cz = -2.15;
  table(cx, cz, 3.133, 2.39, 0.864);
  const bright = [tomato, 0x338379, gilt, 0x3379aa, 0xed7a39];
  group(cx, 0.866, cz, 0, () => {
    box(0, 0.007, 0, 3.053, 0.014, 2.351, 0x376445);
    // The oval that ran here is gone: the line now runs round the whole shop (railway.js).
    for (let j = 0; j < 14; j++) {
      const x = rand(-0.79, 0.79),
        z = rand(-0.6, -0.39);
      rod(x, 0.103, z, 0.02, 0.184, walnut);
      add('twig', x, rand(0.26, 0.35), z, 0.238, 0.378, 0.238, pick([pine, 0x557e3a, 0x31663f]));
    }
    railTown(
      capture(() => {
        for (let j = 0; j < 4; j++)
          house(-0.672 + j * 0.395, 0.089, 0.273, 0.017, pick([milk, 0xf7b47f]), pick(bright));
      }),
    );
  });
  // Wooden Ferris wheel with two outer rims, spokes, little gondolas.
  group(1.91, 0.006, -5.89, -0.34, () => {
    solid(0, 1.116, 0, 2.83, 2.493, 0.75);
    for (const s of [-1, 1]) {
      for (const a of [-1, 1])
        box(a * 0.312, 0.747, s * 0.351, 0.089, 1.667, 0.093, 0x418798, 'white', 0, 0, a * 0.399);
      for (let k = 0; k < 28; k++) {
        const t = (k * pi) / 14;
        box(
          1.221 * Math.sin(t),
          1.468 + 1.221 * Math.cos(t),
          0.23 * s,
          0.293,
          0.052,
          0.065,
          milk,
          'white',
          0,
          0,
          -t,
        );
      }
    }
    for (let i = 0; i < 12; i++) {
      const t = (i * pi) / 6,
        x = 1.213 * Math.sin(t),
        y = 1.467 + 1.213 * Math.cos(t);
      animateParts(
        0,
        1.467,
        0,
        (m, v) => m.makeRotationZ(-v * 0.21),
        () => {
          box(x / 2, 1.467 + (y - 1.467) / 2, 0.226, 0.032, 1.218, 0.039, gilt, 'white', 0, 0, -t);
          bulb(x, y, 0.292, 0.081);
        },
      );
      animateParts(
        x,
        y,
        0,
        (m, v) =>
          m.makeTranslation(
            1.213 * Math.sin(t + v * 0.21) - x,
            1.467 + 1.213 * Math.cos(t + v * 0.21) - y,
            0,
          ),
        () => {
          for (let s of [-1, 1]) rod(x + s * 0.1, y - 0.109, 0, 0.011, 0.227, pewter);
          box(x, y - 0.169, 0, 0.262, 0.13, 0.266, bright[i % 5]);
        },
      );
    }
    disc(0, 1.467, 0, 0.249, 0.786, tomato);
    disc(0, 1.467, 0.397, 0.159, 0.023, gilt);
    ring(0, 1.467, 0.419, 0.194, 0.007, 0xffce76, 0, 0, 'glow');
    print(0, 1.46, 0.412, 0.231, 0.185, type('NY', null, '#381d16', 1.2));
  });
  tinyTown();
}

// Glazed tile, a wood-fired pizza oven, checker cloth and a pocket trattoria.
function pizza() {
  canvas('gingham', 512, 512, (c, w, h) => {
    c.fillStyle = '#f0dfc5';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b72017a6';
    for (let i = 0; i < 16; i += 2) {
      c.fillRect(0, i * 32, w, 32);
      c.fillRect(i * 32, 0, 32, h);
    }
    for (let j = 0; j < h; j += 3) {
      c.fillStyle = '#ca744a3d';
      c.fillRect(j, 0, 1, h);
      c.fillRect(0, j, w, 1);
    }
  });
  banquette(0x8e2d2a);
  for (const [i, z] of [-1.644, -3.726, -5.731].entries()) {
    dining(3.153, z, true);
    condiment(3.153, z, i);
    if (i !== 2) pie(3.097, 0.782, z + 0.089, 0.813, i === 0 ? 3 : 7);
  }
  group(-4.27, 0, -5.909, pi / 2, () => {
    woodbox();
    box(0, 1.182, 0.266, 2.612, 0.118, 1.55, 0xd3a07c, 'stone');
    box(0, 1.253, 0.051, 2.436, 0.036, 1.238, 0xba6e4b, 'brick');
    add('ovenDome', 0, 1.262, 0.087, 2.516, 2.079, 1.412, 0xc47d53, 'brick');
    box(0, 1.59, 0.837, 1.692, 0.667, 0.048, 0x1c1311);
    for (let j = 0; j <= 14; j++) {
      const a = (j * pi) / 14;
      box(
        0.913 * Math.cos(a),
        1.265 + 0.808 * Math.sin(a),
        0.824,
        0.201,
        0.187,
        0.196,
        j % 2 ? copper : 0x963d28,
        'white',
        0,
        0,
        a,
      );
    }
    for (let j = 0; j < 6; j++) {
      box(
        -0.57 + 0.235 * j,
        1.288,
        0.937,
        0.279,
        0.071,
        0.101,
        j % 2 ? 0x392117 : 0x64331c,
        'wood',
        j * 0.21,
        0,
        0.1 * Math.cos(j),
      );
    }
    plane(0, 1.584, 0.883, 1.626, 0.644, 0xffffff, 'white', 0, 0, 0, 'fire');
    plane(0, 1.486, 0.97, 1.332, 0.412, 0xffffff, 'white', 0, 0, 0, 'fire');
    glow(0, 1.381, 0.937, 2.089, 0.763);
    cylinder(0, 2.901, 0.055, 0.341, 1.821, ebony);
    for (let j = 0; j < 4; j++) cylinder(0, 2.333 + j * 0.339, 0.055, 0.363, 0.045, copper);
  });
  makeLine();
  group(-4.656, 0, -2.424, pi / 2, () => {
    wallArt(0, 2.233, 0, 3.33, 1.99, pizzaBoard());
    rail(0, 1.023, 0.045, 3.55, 0.31);
    for (let i = 0; i < 17; i++)
      bottle(i * 0.196 - 1.572, 1.055, 0, rand(0.73, 1.05), pick([pine, 0x71181d, 0xbc8f35]));
  });
  wallArt(-2.2, 2.254, -7.707, 1.37, 1.774, 'travel5');
  wallMemories();
}

// Bandstand with piano keys and pedals, brass hoops and drum tension rods.
function piano() {
  upright();
  table(0, 0.793, 0.871, 0.429, 0.491, ebony);
}
const steel = 0x9a907f;
function jazz() {
  club();
  for (let i = 0; i < 31; i++) {
    const z = -7.541 + i * 0.225;
    rod(-4.568, 1.906, z, 0.136, 3.794, i % 2 ? oxblood : 0x5d2023);
  }
  group(-3.972, 0, -5.623, pi / 2, piano);
  group(-3.393, 0, -2.21, pi / 2, traps);
  wallArt(
    -4.355,
    2.61,
    -3.57,
    3.793,
    1.112,
    type('Two-drink minimum at the tables|No talking during the ballads, please', '#160f1f', '#ffd994', 3.41),
    pi / 2,
  );
  wall(2.217, 0.536, -4.243, 0.696, 1.072, 4.335, 0xca8c54, 'wood');
  box(2.217, 1.111, -4.243, 0.819, 0.078, 4.42, walnut, 'wood');
  for (let j = 0; j < 4; j++) {
    const z = -2.726 - j * 1.034;

    cylinder(1.34, 0.386, z, 0.051, 0.772, ink);
    cylinder(1.34, 0.023, z, 0.225, 0.046, gilt);
    cylinder(1.34, 0.767, z, 0.252, 0.122, oxblood);
    solid(1.34, 0.767, z, 0.366, 0.122, 0.366);
  }
  lamp(2.285, 1.15, -6.159, oxblood);
  speaker(-1.982, 0.434, -2.437, 0.83);
  solid(-1.982, 1.008, -2.437, 0.527, 1.13, 0.435);
  for (const x of [-2.235, -1.73]) wall(x, 0.218, -2.437, 0.049, 0.436, 0.474, walnut, 'wood');
  box(-1.982, 0.196, -2.639, 0.524, 0.456, 0.03, ebony);
}

// Eli sets every working movement to the same broadcast time.
// Each clock keeps its own time: 'err' is how many seconds it is fast (or,
// below nought, slow). Left out, it comes from where the clock hangs, so no
// two in the shop agree, and the one in three that was set this week is
// within a few seconds.
function clock(x, y, z, r, kind = 0, err) {
  if (err === undefined) {
    const k = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + r * 4.581) * 43758.5453) % 1;
    err = k < 0.33 ? (k - 0.165) * 30 : (k - 0.66) * 520;
  }
  const face = ['romanDial', 'tram', 'starburst', 'kitchen', 'diver', 'deco', 'blackforest'][kind];
  if (kind === 1) {
    box(x, y, z - 0.02, r * 2.14, r * 2.14, 0.112, greenDial);
    for (const s of [-1, 1]) box(x, y + r * 1.032 * s, z + 0.041, r * 2.2, 0.035, 0.025, pewter);
  } else if (kind === 2) {
    for (let k = 0; k < 24; k++) {
      const a = (pi * k) / 12;
      add(
        'twig',
        x + 1.39 * r * Math.sin(a),
        y + 1.39 * r * Math.cos(a),
        z,
        0.051,
        r * (k % 2 ? 0.84 : 1.23),
        0.052,
        k % 3 ? gilt : walnut,
        'white',
        0,
        0,
        -a,
        'metal',
      );
    }
  } else if (kind === 3) {
    disc(x, y, z, r * 1.14, 0.096, redDial);
    for (const s of [-1, 1]) dot(x + s * 0.79 * r, y + r * 0.84, z, 0.141, 0.132, 0.136, redDial);
  } else if (kind === 4) {
    disc(x, y, z, r * 1.17, 0.081, copper);
    for (let j = 0; j < 8; j++)
      disc(
        x + r * 1.079 * Math.sin((j * pi) / 4),
        y + r * 1.079 * Math.cos((j * pi) / 4),
        z + 0.056,
        0.016,
        0.021,
        gilt,
      );
  } else if (kind === 5) {
    for (let j = 1; j <= 5; j++)
      box(
        x,
        y,
        z - 0.06 + j * 0.014,
        r * (3.66 - j * 0.245),
        r * (0.48 + j * 0.374),
        0.048,
        j % 2 ? walnut : gilt,
        'wood',
      );
  } else if (kind === 6) {
    box(x, y + 0.035, z - 0.042, r * 2.25, r * 2.94, 0.131, oak, 'wood');
    roof(x, y + 1.76 * r, z - 0.053, r * 3.21, walnut);
    for (const k of [-1, 1]) {
      rod(x + 0.088 * k, y - r * 1.49, z, 0.006, 0.189 + k * 0.042, gilt);
      dot(x + 0.088 * k, y - r * 1.49 - 0.0945 - k * 0.021, z, 0.056, 0.116, 0.056, walnut);
    }
    cuckoo(x, y, z, r);
  }
  disc(x, y, z, r, 0.081, gilt);
  disc(x, y, z + 0.047, r * 0.94, 0.022, ebony);
  print(x, y, z + 0.062, 1.782 * r, 1.782 * r, face);
  for (const d of [0.41, 0.68]) {
    animateParts(
      x,
      y,
      z,
      (m, t) => hands(m, t + err, d > 0.6 ? 3600 : 43200),
      () =>
        box(
          x,
          y + r * d * 0.5,
          z + 0.071 + d * 0.009,
          0.046 * r,
          d * r,
          0.007,
          [2, 4, 5].includes(kind) ? porcelain : ink,
        ),
    );
  }
  animateParts(
    x,
    y,
    z,
    (m, t) => hands(m, t + err, 60),
    () => {
      box(x, y + r * 0.318, z + 0.089, 0.016 * r, 0.852 * r, 0.004, tomato);
    },
  );
  disc(x, y, z + 0.094, 0.054 * r, 0.044, gilt);
}
const redDial = 0xbd4330,
  greenDial = 0x3c7170;
function clocks() {
  for (const [j, [key, paper, ink, name]] of [
    ['tram', '#efeada', '#173937', 'IND • 1932'],
    ['starburst', '#362923', '#ffcf60', 'Solar'],
    ['kitchen', '#fff3c7', '#b12517', 'Minute Maidens'],
    ['diver', '#173a51', '#d7eddd', 'NORTH RIVER'],
    ['deco', '#14211e', '#ffcb72', 'MERCURY'],
    ['blackforest', '#edd39d', '#4f271a', 'Wald'],
  ].entries())
    canvas(key, 300, 300, (c) => {
      c.translate(150, 150);
      c.fillStyle = paper;
      c.beginPath();
      c.arc(0, 0, 149, 0, pi * 2);
      c.fill();
      c.fillStyle = ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = j === 2 ? 'italic bold 33px Georgia' : 'bold 27px Arial';
      for (let k = 0; k < 60; k++) {
        c.fillRect(k % 5 ? -1 : -4, -144, k % 5 ? 2 : 8, k % 5 ? 6 : j === 1 ? 32 : 15);
        if (k % 5 === 0 && j !== 1 && (j % 2 === 0 || k % 15 === 0)) {
          c.save();
          c.translate(0, -106);
          c.rotate((-k * pi) / 30);
          c.fillText(k / 5 || 12, 0, 0);
          c.restore();
        }
        c.rotate(pi / 30);
      }
      c.font = 'bold 16px Georgia';
      c.fillText(name, 0, 54, 144);
    });
  canvas('romanDial', 384, 384, (c, w, h) => {
    c.translate(192, 192);
    c.fillStyle = '#f3ddac';
    c.beginPath();
    c.arc(0, 0, 191, 0, pi * 2);
    c.fill();
    c.fillStyle = '#383025';
    c.font = 'bold 34px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0)
        c.fillText(
          ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
          0,
          -133,
        );
      c.fillRect(-2, -178, 4, i % 5 === 0 ? 15 : 6);
      c.rotate(pi / 30);
    }
    c.font = 'bold 17px Georgia';
    c.fillText('BRASS & BELL', 0, 59);
  });
  clockRoom(clock);
  jeweller();
  wallArt(
    2.745,
    2.186,
    -7.716,
    2.944,
    0.963,
    type('We do not fit batteries or repair quartz|Estimates $25, credited to the work', '#282422', '#efc56e', 3.04),
  );
  brassAndBell();
}

// Screen prints in the restaurants are drawn with a reduced ink palette.
// The bridge, the Hudson and the coast change with the printing plate.
function travelPosters() {
  ['BROOKLYN 1883–1983', 'HUDSON RIVER DAY LINE', 'NEW YORK CENTRAL', '', '', 'NAPOLI  •  E.N.I.T.'].forEach((title, i) => {
    if (!title) return;
    canvas('travel' + i, 352, 448, (c, w, h) => {
      const warm = i > 2;
      const sky = warm ? '#d47636' : ['#549198', '#457078', '#b74726'][i],
        sun = warm ? '#ffdd7c' : '#ef9852',
        dark = warm ? '#173f4a' : '#213539',
        sea = warm ? '#378692' : '#43626a',
        white = '#f6e5ac';
      c.fillStyle = white;
      c.fillRect(0, 0, w, h);
      c.save();
      c.beginPath();
      c.rect(12, 12, w - 24, h - 90);
      c.clip();
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      const sx = 94 + ((i * 79) % 178);
      c.fillStyle = sun;
      c.beginPath();
      c.arc(sx, 96 + (i % 3) * 27, 64, 0, 2 * pi);
      c.fill();
      for (let j = 0; j < 14; j++) {
        c.fillStyle = '#ffedd17a';
        c.fillRect(rand(0, w), rand(36, 180), rand(48, 131), rand(1, 4));
      }
      if (i === 0) {
        for (let x = 0; x < w; x += 26) {
          const top = rand(90, 185);
          c.fillStyle = dark;
          c.fillRect(x, top, 22, 225);
          c.fillRect(x + 6, top - rand(3, 31), 10, 40);
          c.fillStyle = white;
          for (let q = 0; q < 11; q++) if (rand() < 0.4) c.fillRect(x + 4, top + q * 12, 5, 6);
        }
      } else
        for (let k = 0; k < 3; k++) {
          c.fillStyle = k % 2 ? sea : dark;
          c.beginPath();
          c.moveTo(0, 299);
          for (let x = 0; x <= 370; x += 10)
            c.lineTo(x, 146 + k * 42 + Math.sin(0.019 * x + k * 3 + i) * 46 + rand(-4, 4));
          c.lineTo(370, 299);
          c.fill();
        }
      c.fillStyle = sea;
      c.fillRect(0, 237, w, 177);
      for (let j = 0; j < 95; j++) {
        c.fillStyle = j % 3 ? '#ccdfca9e' : '#1a353980';
        c.fillRect(rand(0, w), rand(244, 373), rand(8, 61), 2);
      }
      if (i === 0) {
        c.strokeStyle = '#b24a2d';
        c.lineWidth = 9;
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.moveTo(0, 15 + j * 44);
          c.quadraticCurveTo(155, 300, 380, 84 + j * 19);
          c.stroke();
        }
        c.lineWidth = 21;
        c.beginPath();
        c.moveTo(0, 308);
        c.lineTo(356, 215);
        c.stroke();
        c.fillStyle = '#cc6a40';
        for (const x of [66, 106]) c.fillRect(x, 101, 26, 247);
        c.fillRect(55, 94, 88, 28);
      } else {
        const x = 200 + ((i % 3) - 1) * 61;
        c.fillStyle = white;
        c.beginPath();
        c.moveTo(x - 11, 170);
        c.lineTo(x + 44, 283);
        c.lineTo(x - 11, 283);
        c.fill();
        c.fillStyle = sun;
        c.beginPath();
        c.moveTo(x - 16, 188);
        c.lineTo(x - 44, 283);
        c.lineTo(x - 16, 283);
        c.fill();
        c.fillStyle = dark;
        c.fillRect(x - 49, 286, 98, 12);
        for (let j = 0; j < 9; j++) {
          let x = rand(-33, 115),
            y = 236 - (134 - x) * 0.58 + rand(-21, 18);
          if (i % 2 === 0) x = w - x - 29;
          c.fillStyle = j % 2 ? sun : white;
          c.fillRect(x, y, 36, 261 - y);
          c.fillStyle = dark;
          c.fillRect(x, y - 8, 39, 8);
          for (let k = 0; k < 3; k++) c.fillRect(x + k * 9 + 5, y + 8, 5, 9);
        }
      }
      c.restore();
      c.fillStyle = dark;
      c.textAlign = 'center';
      c.font = 'bold 42px Georgia';
      c.fillText(title, w / 2, h - 29, 308);
      for (let j = 0; j < 2600; j++) {
        c.fillStyle = j % 3 ? '#fff7cd34' : '#110e0e42';
        c.fillRect(rand(0, w), rand(0, h), 2, 1.4);
      }
    });
  });
}

// The woven runner's small diamonds and knots are visible near floor level.
function rug(x, z, w, d, angle, tint) {
  if (!textures.runner)
    canvas('runner', 768, 1152, (c, w, h) => {
      const inks = ['#b5442c', '#273344', '#e8c993', '#57766c', '#7a2c21'];
      c.fillStyle = '#f9e3ac';
      c.fillRect(0, 0, w, h);
      function tile(x, y, r, j) {
        c.save();
        c.translate(x, y);
        c.rotate(pi / 4);
        c.fillStyle = inks[j];
        c.fillRect(-r, -r, 2 * r, 2 * r);
        c.restore();
      }
      for (let i = 0; i < 8; i++) {
        const s = [1, 4, 7, 12, 24, 28, 59, 66][i];
        c.fillStyle = inks[[4, 2, 1, 4, 2, 1, 2, 0][i]];
        c.fillRect(s, s, w - s * 2, h - s * 2);
      }
      for (let i = 0; i < 35; i++)
        for (let j = 0; j < 23; j++) {
          let a = 32 * j + 32,
            b = 32 * i + 32;
          if (i === 0 || i === 34 || j === 0 || j === 22) {
            tile(a, b, 9, 2);
            tile(a, b, 6, 4);
          } else if (i % 2 && j % 2) {
            tile(a, b, 12, 2);
            tile(a, b, 8, 1);
            tile(a, b, 5, 3);
          } else if (!(i % 2 || j % 2)) {
            tile(a, b, 24, 4);
            tile(a, b, 16, 0);
            tile(a, b, 7, 2);
            c.fillStyle = inks[3];
            c.fillRect(a - 3, b - 3, 6, 6);
          }
        }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 10; i++)
          tile(w / 2, 266 + j * 310, 109 - i * 11, [1, 2, 4, 2, 1, 3, 2, 4, 0, 2][i]);
      c.fillStyle = '#31120830';
      for (let i = 0; i < w; i += 3) c.fillRect(i, 0, 1, h);
      for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1.5);
    });
  plane(x, 0.0018, z, w, d, tint, 'runner', angle, -pi / 2);
}
function finishRoom(n) {
  if (n === 3) rug(-0.32, -4.158, 3.398, 4.96, 0.08, 0xffffff);

  finishingTouches(n);
}

function cloth() {
  canvas('mohair', 256, 256, (c, w, h) => {
    c.fillStyle = '#ece4df';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 256; i += 4) {
      c.fillStyle = '#f5e3cd72';
      c.fillRect(0, i, w, 1);
      c.fillRect(i, 0, 1, h);
      c.fillStyle = '#37291530';
      c.fillRect(i + 1, 0, 1, h);
    }
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = i % 2 ? '#3f27143a' : '#ffffef75';
      c.fillRect(rand(0, w), rand(0, h), 1, rand(1, 4));
    }
  });
  canvas('jade', 128, 256, (c, w, h) => {
    c.fillStyle = '#e3d192';
    c.fillRect(0, 0, w, h);
    for (const s of [-1, 1])
      for (let j = 0; j < 59; j++) {
        c.beginPath();
        c.moveTo(64, j * 5);
        c.lineTo(64 + s * 64, j * 5 - 32);
        c.lineWidth = rand(0.5, 3.1);
        c.strokeStyle = pick(['#fff8da90', '#fae0b281', '#29251468']);
        c.stroke();
      }
    c.fillStyle = '#eee395';
    c.fillRect(62, 0, 4, h);
  });
}
function cushion(x, y, z, w, h, d, c, ry = 0, rz = 0) {
  add('upholstery', x, y, z, w, h, d, c, 'mohair', 0, ry, rz);
}
// A rolled leaf on a quadratic centre line, with the midrib slightly raised.
function leafGeometry() {
  const p = [],
    u = [],
    tri = [];
  for (let j = 0; j <= 6; j++) {
    const t = j / 6;
    for (let i = -1; i <= 1; i++) {
      const q = Math.pow(Math.sin(pi * t), 0.68);
      p.push(0.5 * q * i, t * (2.4 - 1.74 * t) - 0.068 * Math.abs(i * q), t * t);
      u.push(0.5 + 0.5 * i, t);
      if (j && i > -1) {
        const a = j * 3 + i + 1;
        tri.push(a - 4, a - 3, a, a - 4, a, a - 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(tri);
  g.computeVertexNormals();
  shapes.frond = g;
}
function palm(x, z, s, c, species = 0) {
  group(
    x,
    0.001,
    z,
    0,
    () => {
      add('cap', 0, 0.27, 0, 0.599, 0.54, 0.599, c, 'white', pi);
      cylinder(0, 0.546, 0, 0.318, 0.073, c);
      cylinder(0, 0.481, 0, 0.305, 0.019, gilt);
      cylinder(0, 0.582, 0, 0.296, 0.009, 0x25191a);
      solid(0, 0.278, 0, 0.472, 0.557, 0.472);
      for (let j = 0; j < 30; j++) {
        const a = 2.4 * j,
          H = rand(0.67, 1.93),
          reach = rand(0.42, 0.81) * (1.58 - H * 0.428);
        add(
          'frond',
          0,
          0.561,
          0,
          rand(0.091, 0.215) * (species ? 0.674 : 1),
          H * (species ? 1.31 : 1),
          reach,
          pick([0x498436, 0x396d28, 0x598739, 0x446636, 0x69a53e]),
          'jade',
          rand(-0.17, 0.13),
          a,
          rand(-0.137, 0.114),
        );
      }
    },
    s,
  );
}
function newspaper(x, y, z, a, w = 0.427) {
  // This week's front page: src/gazette.js. The rand() calls are the
  // ruled bars it once had, kept so what is built after stays put.
  if (!textures.gazette) gazetteFront(() => {
    for (let k = 0; k < 168; k++) rand();
  });
  print(x, y, z, w, w * 1.284, 'gazette', a, -pi / 2);
}
function finishingTouches(n) {
  switch (n) {
    case 0:
      palm(4.069, -0.739, 0.701, milk, 1);
      // A lounge chair at the listening station.
      group(2.738, 0, -4.047, pi - 0.453, () => {
        legs(0, 0, 0.772, 0.772, 0.282, ink, 0.039);
        cushion(0, 0.376, 0, 0.824, 0.23, 0.766, 0xc57846);
        cushion(0, 0.797, -0.294, 0.832, 0.831, 0.21, 0xb66639);
        solid(0, 0.449, 0, 0.803, 0.671, 0.748);
        newspaper(0, 0.499, 0.033, 0.22, 0.31);
        add('handle', 0, 1.149, -0.247, 0.17, 0.131, 0.219, ink);
        for (const x of [-0.162, 0.162]) dot(x, 1.108, -0.133, 0.118, 0.198, 0.176, ink);
      });
      break;
    case 2:
      palm(-3.713, -0.977, 0.598, 0x4f8776, 1);
      break;
    case 3:
      palm(-1.32, -1.052, 0.83, pine, 1);
      for (const x of [-1.641, -1.306, -0.944]) stacks(x, 0.003, -1.973, Math.floor(rand(3, 9)));
      newspaper(-1.676, 0.006, -2.603, -0.641);
      break;
    case 4:
      wallArt(
        -2.62,
        3.108,
        -7.68,
        3.561,
        0.462,
        type('T I N Y    T O W N    •    T O Y S', '#983320', '#ffecbc', 7.8),
      );
      // Balsa glider suspended above the tracks.
      group(-2.833, 2.507, -3.447, 0.842, () => {
        for (const x of [-0.82, 0.82]) rod(x, 0.628, 0, 0.004, 1.256, walnut);
        add('jewel', 0, 0, 0, 0.304, 0.325, 1.61, tomato);
        add('jewel', 0, 0, 0.185, 2.699, 0.113, 0.361, oak);
        add('jewel', 0, 0.072, -0.658, 0.954, 0.074, 0.225, milk);
        add('jewel', 0, 0.165, -0.661, 0.057, 0.397, 0.322, gilt);
        disc(0, 0, 0.822, 0.098, 0.116, walnut);
        add('jewel', 0, 0, 0.86, 0.075, 0.745, 0.033, ink, 'white', 0, 0, 0.61);
      });
      break;
    case 5:
      palm(-3.881, -0.754, 0.646, 0xae6040);
      newspaper(3.798, 0.492, -2.599, 1.367, 0.402);

      break;
    case 6:
      wallArt(
        -2.941,
        2.119,
        -7.704,
        1.675,
        1.341,
        type(
          'T O N I G H T|June Lee Trio    •    9|No cover till eight|The Late Set   •   11|Sundays   Jam  6–9',
          '#201525',
          '#e6bd7a',
          1.238,
        ),
      );
      table(2.147, -1.067, 1.093, 0.657, 0.811);
      lamp(2.446, 0.811, -1.095, oxblood);
      newspaper(1.969, 0.814, -1.079, 0.11, 0.384);
      for (let i = 0; i < 4; i++) {
        const z = -2.585 - i * 1.067;
        add('cap', 2.025, 1.287, z, 0.127, 0.126, 0.127, milk, 'white', pi);
        rod(2.025, 1.21, z, 0.008, 0.11, gilt);
        cylinder(2.025, 1.161, z, 0.059, 0.014, gilt);
      }
      break;
  }
}
