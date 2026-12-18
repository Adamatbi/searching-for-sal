// What each household keeps behind its doors. The tinned and dry goods are
// the grocer's own, with the labels that stand on his shelves at No. 46
// (groceries.js). The rest is told by a short list for each household, read
// from the stories in docs/people: Ruth keeps film cold, Lou's mother
// brings cookies on Mondays, Hal's pencils roll under the stove.
import { add, ball, box, group, line, pi, pole, ring } from '../render.js';
import { butcher, cell, chance, foil, half, lines, steel, tag, tape, ticket, tint } from './handy.js';
import { hand } from '../handwriting.js';

// ---- The grocer's goods --------------------------------------------------
const hues = [
  0x193574, 0x237f65, 0xdeab27, 0x8e2219, 0xe14721, 0xffbf23, 0x3c4563, 0xf9dbac, 0xad261a, 0x144c37, 0x873346,
  0xf6efcc, 0xebe4b4, 0x829039, 0xe77245,
];
const shelfColor = (n) => hues[((n % 10) * 11 + 5 * Math.floor(n / 10)) % 15];
const wrap = (n, y, b, h) => add('wrapLabel', 0, y, 0, b, h, b, n, 'grocer', 0, 0, 0, 'edition');
function tin(x, y, z, n, turn = 0, b = 0.076, h = 0.11) {
  group(x, y, z, turn, () => {
    pole(0, h / 2, 0, b * 0.49, h, 0x9a9c99, 'white', 'metal');
    wrap(n, h / 2, b, h * 0.94);
  });
}
function jar(x, y, z, n, turn = 0, b = 0.07, h = 0.115, c = 0x812b28, lid = 0x976d35) {
  group(x, y, z, turn, () => {
    pole(0, h * 0.45, 0, b * 0.49, h * 0.9, c, 'white', 'dew');
    pole(0, h * 0.95, 0, b * 0.5, h * 0.1, lid, 'white', 'metal');
    if (n >= 0) wrap(n, h * 0.44, b, h * 0.6);
  });
}
function bottle(x, y, z, n, turn = 0, b = 0.066, h = 0.27, c = 0x293d1c, cap = 0x976d35) {
  group(x, y, z, turn, () => {
    const body = h * 0.62;
    pole(0, body / 2, 0, b * 0.49, body, c, 'white', 'dew');
    add('cap', 0, body + 0.03, 0, b, 0.062, b, c, 'white', 0, 0, 0, 'dew');
    pole(0, (body + h) / 2 + 0.02, 0, b * 0.19, h - body - 0.045, c, 'white', 'dew');
    pole(0, h - 0.008, 0, b * 0.22, 0.016, cap, 'white', 'metal');
    if (n >= 0) wrap(n, body * 0.5, b, body * 0.78);
  });
}
function carton(x, y, z, n, turn = 0, w = 0.12, h = 0.19, d = 0.062) {
  group(x, y, z, turn, () => {
    box(0, h / 2, 0, w, h, d, shelfColor(n));
    add('plane', 0, h / 2, d / 2 + 0.001, w, h, 1, n % 100, 'grocer', 0, 0, 0, 'edition');
    box(0, h - 0.012, 0, w + 0.001, 0.004, d + 0.001, 0xc49969);
  });
}

// ---- Labels of our own -----------------------------------------------------
const print = 'bold #px Arial',
  serif = 'bold #px Georgia',
  small = '#px Arial';
cell('milk', 0.78, (c, w, h) =>
  lines(c, w, h, print, [['HUDSON MARKET', small, 0.7], 'WHOLE', 'MILK', ['ONE QUART', small, 0.7], ['SELL BY NOV 03', small, 0.7]]),
);
cell('juice', 0.78, (c, w, h) =>
  lines(c, w, h, print, [['DAYLIGHT', serif, 0.8], 'ORANGE', 'JUICE', ['ONE QUART', small, 0.7], ['SELL BY NOV 09', small, 0.7]]),
);
cell('eggs', 2.6, (c, w, h) =>
  lines(c, w, h, print, ['ONE DOZEN LARGE', ['GRADE A   •   PACKED OCT 21', small, 0.8]]),
);
cell('butter', 2.2, (c, w, h) => lines(c, w, h, serif, ['SWEET BUTTER', ['SALTED   •   4 OZ', small, 0.8]]));
cell('matches', 1.5, (c, w, h) => lines(c, w, h, serif, ['STRIKE', ['ON BOX', small, 0.8], ['250 KITCHEN MATCHES', small, 0.6]]));
cell('soda', 1.1, (c, w, h) => lines(c, w, h, print, ['BAKING', 'SODA', ['1 LB', small, 0.7]]));
cell('bleach', 0.9, (c, w, h) => lines(c, w, h, print, ['BLEACH', ['ONE QUART', small, 0.7], ['KEEP FROM CHILDREN', small, 0.5]]));
cell('scour', 0.9, (c, w, h) => lines(c, w, h, print, ['SCOURING', 'POWDER', ['14 OZ', small, 0.7]]));
cell('aspirin', 1.3, (c, w, h) => lines(c, w, h, print, ['ASPIRIN', ['325 MG   •   100 TABLETS', small, 0.6]]));
cell('plasters', 1.5, (c, w, h) => lines(c, w, h, print, ['BANDAGES', ['30 ASSORTED   •   STERILE', small, 0.6]]));
cell('iodine', 1, (c, w, h) => lines(c, w, h, serif, ['TINCTURE', 'OF IODINE', ['POISON   •   1 FL OZ', small, 0.6]]));
cell('blades', 1.6, (c, w, h) => lines(c, w, h, serif, ['10 BLADES', ['DOUBLE EDGE', small, 0.7]]));
cell('salts', 0.9, (c, w, h) => lines(c, w, h, serif, ['EPSOM', 'SALT', ['2 LB', small, 0.7]]));
cell('film', 1.9, (c, w, h) => lines(c, w, h, print, ['RETURN TO', 'COLD STORAGE']));
cell('pan400', 1.5, (c, w, h) => lines(c, w, h, print, ['PAN 400', ['36 EXP   •   DEVELOP BY 03/27', small, 0.6]]));
// The deli man's grease pencil on butcher paper: what, how much, the sum.
const deli = (key, what, lb, per) =>
  cell('deli-' + key, 1.5, (c, w, h) =>
    lines(c, w, h, (px) => hand('benny at the deli counter', px, 'bold grease'), [what, lb + ' lb   ' + (parseFloat(lb) * per).toFixed(2)]),
  );
deli('turkey', 'turkey roll', '.52', 13.99);
deli('ham', 'boiled ham', '.50', 11.49);
deli('chops', '2 pork chops', '1.12', 8.99);
deli('swiss', 'swiss', '.26', 14.99);
deli('prov', 'provolone', '.34', 15.49);
deli('bacon', 'slab bacon', '.75', 9.99);
deli('liver', 'chicken livers', '.48', 4.99);
deli('salami', 'felino', '.22', 21.99);
// Masking tape and whoever wrote on it.
const taped = (key, who, rows) => cell('tape-' + key, 2.6, (c, w, h) => lines(c, w, h, (px) => hand(who, px, 'bold'), rows, 0.05));
taped('soup', 'mina', ['chicken soup', 'Mon 10/26']);
taped('sauce', 'ari', ['Ma’s gravy', '10/21']);
taped('stock', 'asha', ['veal stock', 'do not ask']);
taped('punch', 'park', ['persimmon', 'made 10/25']);
taped('seeds', 'fern', ['milkweed', 'in 10/12  out 1/11']);
taped('starter', 'kay', ['rye starter', 'feed Sat']);
taped('fix', 'dee', ['FIXER', 'mixed 10/19']);
taped('buster', 'ken', ['Buster', 'liver, plain']);
taped('ethel', 'ruth', ['Ethel', 'half at 6']);
taped('clams', 'asha', ['Connie’s dish', 'give back']);
taped('glaze', 'imani', ['piping gel', 'blue']);
taped('tide', 'theo', ['Pier 40', '10/24  low water']);

// ---- Things -----------------------------------------------------------------
const white = 0xf4efe2;
function milk(x, y, z, a, k, key = 'milk', c = 0xf1ede0, band = 0x2f5d8c) {
  group(x, y, z, (chance(k) - 0.5) * 0.5, () => {
    box(0, 0.085, 0, 0.07, 0.17, 0.07, c);
    box(0, 0.169, 0, 0.05, 0.05, 0.071, c, 'white', 0, 0, pi / 4);
    box(0, 0.207, 0, 0.004, 0.02, 0.07, c);
    box(0, 0.03, 0, 0.0705, 0.03, 0.0705, band);
    tag(key, 0, 0.1, 0.0358, 0.058);
  });
}
function eggs(x, y, z, a, k) {
  group(x, y, z, (chance(k) - 0.5) * 0.2, () => {
    box(0, 0.03, 0, 0.29, 0.06, 0.1, 0xa9a59b);
    box(0, 0.064, 0, 0.292, 0.008, 0.102, 0x9c988e);
    ticket('eggs', 0, 0.035, 0.0515, 0.2, 0xe6e0cf);
  });
}
function butter(x, y, z) {
  box(x, y + 0.006, z, 0.15, 0.012, 0.09, white);
  box(x, y + 0.03, z, 0.115, 0.036, 0.06, 0xe9c96a);
  ticket('butter', x, y + 0.031, z + 0.0308, 0.09, 0xf1e6c0);
}
function pot(x, y, z, a, k) {
  const c = [0x3d4a57, 0xa33a2a, 0xd8d4c8, 0x4a6b55, 0x2c2b2a][Math.floor(chance(k) * 5)];
  pole(x, y + 0.055, z, 0.095, 0.11, c, 'white', 'porcelain');
  pole(x, y + 0.114, z, 0.098, 0.008, c, 'white', 'porcelain');
  ball(x, y + 0.126, z, 0.03, 0.022, 0.03, 0x2a2624);
  for (const s of [-1, 1]) box(x + s * 0.11, y + 0.09, z, 0.03, 0.012, 0.03, c);
}
function bowl(x, y, z, a, k) {
  // Leftovers under a plate.
  add('cap', x, y + 0.035, z, 0.17, 0.07, 0.17, [0xe9e2cf, 0x9ab0b8, 0xd9b84f][Math.floor(chance(k) * 3)], 'white', pi);
  pole(x, y + 0.074, z, 0.095, 0.008, white, 'white', 'porcelain');
}
function parcel(x, y, z, a, k, w = 0.17, d = 0.11) {
  // Butcher paper from the counter downstairs, tied in red and white.
  group(x, y, z, (chance(k) - 0.5) * 0.5, () => {
    add('cushion', 0, 0.028, 0, w, 0.056, d, butcher);
    line(-w / 2, 0.058, 0, w / 2, 0.058, 0, 0.0016, 0xba3026);
    line(0, 0.058, -d / 2, 0, 0.058, d / 2, 0.0016, 0xf1e8d6);
    if (a) tag('deli-' + a, 0.035, 0.0575, 0.025, 0.085, 0.1, -half);
  });
}
function wrapped(x, y, z, a, k, w = 0.15, d = 0.1, h = 0.05) {
  // Foil, and a strip of tape saying what it was.
  group(x, y, z, (chance(k) - 0.5) * 0.6, () => {
    add('cushion', 0, h / 2, 0, w, h, d, foil, 'white', 0, 0, 0, 'metal');
    if (a) ticket('tape-' + a, 0, h + 0.0012, 0, 0.075, tape, 0, -half);
  });
}
function taped_jar(x, y, z, a, k, c = 0xb9a15a, b = 0.09, h = 0.15) {
  group(x, y, z, (chance(k) - 0.5) * 0.3, () => {
    pole(0, h * 0.45, 0, b * 0.49, h * 0.9, c, 'white', 'dew');
    pole(0, h * 0.95, 0, b * 0.5, h * 0.1, 0xc9ccce, 'white', 'metal');
    if (a) ticket('tape-' + a, 0, h * 0.5, b * 0.49 + 0.0012, 0.07);
  });
}
function fruit(x, y, z, a, k, c = 0xc6a43e, n = 3, r = 0.066, squash = 1) {
  for (let j = 0; j < n; j++)
    ball(
      x + (j - (n - 1) / 2) * r * 0.92,
      y + (r * squash) / 2,
      z + (chance(k, j) - 0.5) * 0.06,
      r,
      r * squash,
      r * 0.95,
      j % 2 ? tint(c, 0.92) : c,
    );
}
function greens(x, y, z, a, k) {
  ball(x, y + 0.06, z, 0.15, 0.12, 0.14, 0x7f9c4a);
  ball(x + 0.03, y + 0.07, z + 0.02, 0.11, 0.1, 0.1, 0x9db45c);
}
function carrots(x, y, z, a, k) {
  for (let j = 0; j < 4; j++)
    add('cap', x + j * 0.022 - 0.03, y + 0.014 + (j % 2) * 0.012, z, 0.028, 0.16, 0.028, 0xd9742a, 'white', half, 0.2 * (j - 1.5));
}
function cheese(x, y, z) {
  box(x, y + 0.022, z, 0.09, 0.044, 0.06, 0xe5c25a, 'white', 0.4);
}
function wax(x, y, z, a, k) {
  // Little cheeses in red wax jackets, in their net.
  for (let j = 0; j < 4; j++) ball(x + (j % 2) * 0.042 - 0.02, y + 0.018, z + (j > 1 ? 0.04 : 0), 0.04, 0.03, 0.04, 0xb3261c);
}
function takeout(x, y, z, a, k) {
  group(x, y, z, (chance(k) - 0.5) * 0.7, () => {
    add('cap', 0, 0.045, 0, 0.1, 0.09, 0.1, white, 'white', pi);
    box(0, 0.093, 0, 0.098, 0.006, 0.098, white);
    line(-0.05, 0.09, 0, 0, 0.135, 0, 0.0015, steel);
    line(0.05, 0.09, 0, 0, 0.135, 0, 0.0015, steel);
  });
}
function bakery(x, y, z, a, k, c = 0xf3d9d2, w = 0.2, d = 0.15, h = 0.07) {
  // A cake box and its string.
  group(x, y, z, (chance(k) - 0.5) * 0.3, () => {
    box(0, h / 2, 0, w, h, d, c);
    line(-w / 2, h + 0.001, 0, w / 2, h + 0.001, 0, 0.0014, 0xba3026);
    line(0, h + 0.001, -d / 2, 0, h + 0.001, d / 2, 0.0014, 0xba3026);
  });
}
function pie(x, y, z, a, k) {
  add('cap', x, y + 0.016, z, 0.23, 0.032, 0.23, 0xa9abac, 'white', pi, 0, 0, 'metal');
  pole(x, y + 0.03, z, 0.1, 0.012, 0xf2e3b5);
  box(x + 0.05, y + 0.032, z + 0.05, 0.11, 0.014, 0.11, 0xa9abac, 'white', 0.78, 0, 0, 'metal');
}
function dish(x, y, z, a, k) {
  // An oven dish under foil, someone else's, to go back.
  box(x, y + 0.03, z, 0.26, 0.06, 0.17, 0xe5dcc6, 'white', 0, 0, 0, 'porcelain');
  box(x, y + 0.062, z, 0.265, 0.004, 0.175, foil, 'white', 0, 0, 0, 'metal');
  if (a) ticket('tape-' + a, x, y + 0.0655, z, 0.085, tape, 0.2, -half);
}
function hero(x, y, z, a, k) {
  // What is left of a long sandwich, in its paper.
  add('pole', x, y + 0.035, z, 0.075, 0.2, 0.07, 0xf3ecd9, 'white', 0, 0.3, half);
  pole(x + 0.097, y + 0.035, z - 0.03, 0.03, 0.004, 0xb98a4e, 'white');
}
function rolls(x, y, z, a, k) {
  // A paper bag with the top rolled over.
  box(x, y + 0.06, z, 0.13, 0.12, 0.09, 0xb89464);
  add('pole', x, y + 0.125, z, 0.03, 0.13, 0.03, 0xb89464, 'white', 0, 0, half);
}
function cans(x, y, z, a, k) {
  // Film on the core, in its can.
  const n = a === 'few' ? 2 : 4;
  for (let j = 0; j < n; j++) pole(x, y + 0.02 + j * 0.041, z, 0.095, 0.039, j % 2 ? 0x8d9193 : 0x9da1a3, 'white', 'metal');
  ticket('film', x, y + n * 0.041 + 0.0012, z, 0.12, 0xe9dcb8, 0.3, -half);
}
function rollfilm(x, y, z, a, k) {
  for (let j = 0; j < 5; j++) {
    pole(x + (j % 3) * 0.034 - 0.034, y + 0.024, z + (j > 2 ? 0.036 : 0), 0.015, 0.048, 0x222222);
    pole(x + (j % 3) * 0.034 - 0.034, y + 0.05, z + (j > 2 ? 0.036 : 0), 0.016, 0.006, 0x8d9193);
  }
  box(x + 0.09, y + 0.02, z, 0.06, 0.04, 0.04, 0xe2c54a);
  ticket('pan400', x + 0.09, y + 0.02, z + 0.0205, 0.052, 0xe2c54a);
}
function envelopes(x, y, z, a, k) {
  // Seed in paper packets, stood in a tin to winter.
  box(x, y + 0.03, z, 0.13, 0.06, 0.09, 0x6c7f86, 'white', 0, 0, 0, 'metal');
  for (let j = 0; j < 7; j++) box(x - 0.045 + j * 0.015, y + 0.055, z, 0.004, 0.07, 0.075, j % 3 ? 0xe6d9b8 : 0xd8c49a, 'white', 0, 0, (chance(k, j) - 0.5) * 0.3);
  ticket('tape-seeds', x, y + 0.03, z + 0.0455, 0.09);
}
function beer(x, y, z, a, k) {
  for (let j = 0; j < 3; j++) bottle(x + j * 0.062 - 0.062, y, z, -1, 0, 0.058, 0.23, 0x5a3516, 0xc9a23c);
}
function punch(x, y, z, a, k) {
  // Persimmon punch, the cinnamon still in it.
  taped_jar(x, y, z, 'punch', k, 0x7a3b1c, 0.13, 0.21);
}
function icetray(x, y, z, a, k) {
  // Iris's mother found the last chapter here, stuck under the tray.
  if (a === 'pages') {
    box(x + 0.012, y + 0.004, z + 0.012, 0.21, 0.008, 0.15, 0xe9e2cf, 'white', 0.12);
    box(x + 0.004, y + 0.0085, z + 0.016, 0.21, 0.001, 0.15, 0xf3ecd9, 'white', 0.08);
    y += 0.009;
  }
  box(x, y + 0.016, z, 0.27, 0.032, 0.11, 0xc9ccce, 'white', 0, 0, 0, 'metal');
  for (let j = 0; j < 12; j++) box(x - 0.11 + (j % 6) * 0.044, y + 0.03, z + (j > 5 ? 0.026 : -0.026), 0.034, 0.012, 0.04, 0xdfe9ea, 'white', 0, 0, 0, 'dew');
}
function frozen(x, y, z, a, k) {
  carton(x, y, z, a === 'peas' ? 55 : 53, 0, 0.14, 0.19, 0.045);
}
function icebag(x, y, z, a, k) {
  add('cushion', x, y + 0.04, z, 0.2, 0.08, 0.14, 0xd4e0e2, 'white', 0, 0.2, 0, 'dew');
}
function plateful(x, y, z, a, k) {
  // A plate with a plate turned over it.
  pole(x, y + 0.006, z, 0.11, 0.012, white, 'white', 'porcelain');
  add('cap', x, y + 0.035, z, 0.2, 0.045, 0.2, white, 'white', 0, 0, 0, 'porcelain');
}
function mustard(x, y, z) {
  pole(x, y + 0.03, z, 0.026, 0.06, 0xc9a227, 'white', 'dew');
  pole(x, y + 0.064, z, 0.027, 0.008, 0x8e2219);
}
function gum(x, y, z, a, k) {
  for (let j = 0; j < 6; j++) box(x + (j % 3) * 0.03 - 0.03, y + 0.006 + (j > 2 ? 0.012 : 0), z, 0.026, 0.011, 0.075, j % 2 ? 0x3d8a5a : 0xd8d4c8);
}
function nets(x, y, z, a, k) {
  // Oranges by the sack.
  for (let j = 0; j < 6; j++) ball(x + (j % 3) * 0.07 - 0.07, y + 0.036 + (j > 2 ? 0.06 : 0), z + (j % 2) * 0.03, 0.075, 0.072, 0.075, 0xe0842a);
}
// width, depth, maker(x, y, z, argument, seed). The argument follows a colon.
const kit = {
  tin: [0.08, 0.08, (x, y, z, a, k) => tin(x, y, z, +a, (chance(k) - 0.5) * 0.7)],
  tins: [
    0.08,
    0.08,
    (x, y, z, a, k) => {
      tin(x, y, z, +a, (chance(k) - 0.5) * 0.7);
      tin(x, y + 0.111, z, +a, (chance(k, 1) - 0.5) * 0.9);
    },
  ],
  jar: [0.074, 0.074, (x, y, z, a, k) => jar(x, y, z, +a, (chance(k) - 0.5) * 0.7, 0.07, 0.115, [0x812b28, 0xab4a13, 0x591822, 0x4f3518][+a % 4])],
  bot: [0.07, 0.07, (x, y, z, a, k) => bottle(x, y, z, +a, (chance(k) - 0.5) * 0.7, 0.066, 0.27, [0x293d1c, 0x676828, 0x3f211b][+a % 3])],
  box: [0.125, 0.07, (x, y, z, a, k) => carton(x, y, z, +a, (chance(k) - 0.5) * 0.25)],
  milk: [0.075, 0.075, milk],
  juice: [0.075, 0.075, (x, y, z, a, k) => milk(x, y, z, a, k, 'juice', 0xf0a531, 0x2f7d3c)],
  eggs: [0.3, 0.11, eggs],
  butter: [0.155, 0.095, butter],
  pot: [0.24, 0.2, pot],
  bowl: [0.18, 0.18, bowl],
  deli: [0.18, 0.12, parcel],
  foil: [0.16, 0.11, wrapped],
  kept: [0.095, 0.095, taped_jar],
  pears: [0.2, 0.08, (x, y, z, a, k) => fruit(x, y, z, a, k, 0xb9b04a, 3, 0.066, 1.25)],
  apples: [0.2, 0.08, (x, y, z, a, k) => fruit(x, y, z, a, k, 0xab3924, 3, 0.07)],
  tangerines: [0.24, 0.08, (x, y, z, a, k) => fruit(x, y, z, a, k, 0xe0842a, 4, 0.058, 0.85)],
  lemons: [0.13, 0.07, (x, y, z, a, k) => fruit(x, y, z, a, k, 0xe6c93a, 2, 0.06, 0.85)],
  greens: [0.16, 0.15, greens],
  carrots: [0.11, 0.17, carrots],
  cheese: [0.1, 0.07, cheese],
  wax: [0.09, 0.09, wax],
  takeout: [0.11, 0.11, takeout],
  cake: [0.21, 0.16, bakery],
  buns: [0.21, 0.16, (x, y, z, a, k) => bakery(x, y, z, a, k, 0xf1c9c9)],
  cookies: [0.19, 0.15, (x, y, z, a, k) => bakery(x, y, z, a, k, white, 0.18, 0.14, 0.06)],
  pie: [0.24, 0.24, pie],
  dish: [0.27, 0.18, dish],
  hero: [0.22, 0.09, hero],
  rolls: [0.14, 0.1, rolls],
  cans: [0.2, 0.2, cans],
  rollfilm: [0.17, 0.09, rollfilm],
  seeds: [0.14, 0.1, envelopes],
  beer: [0.19, 0.07, beer],
  punch: [0.14, 0.14, punch],
  icetray: [0.28, 0.12, icetray],
  frozen: [0.15, 0.06, frozen],
  icebag: [0.21, 0.15, icebag],
  plate: [0.22, 0.22, plateful],
  mustard: [0.06, 0.06, mustard],
  gum: [0.1, 0.08, gum],
  oranges: [0.22, 0.12, nets],
};
// Stand a row of things on a shelf 'w' wide and 'd' deep whose top is the
// floor of this frame and whose front edge is at +d/2. What does not fit
// is left out, so the first things in a list are the ones that matter.
export function stand(list, w, d, seed = 0, y = 0, pad = null) {
  // A second row goes behind the first where the shelf is deep enough, and
  // 'pad' is what fills a row out: nobody's shelf stops where the list does.
  const rows = d > 0.3 ? 2 : 1;
  let k = 0;
  for (let r = 0; r < rows; r++) {
    let x = -w / 2 + 0.02 + (r ? 0.04 : 0);
    const items = r ? [] : [...list];
    for (let guard = 0; guard < 30; guard++) {
      let code = items.shift();
      if (!code) {
        if (!pad?.length) break;
        code = pad[Math.floor(chance(seed, 90 + k) * pad.length)];
      }
      const [name, arg] = code.split(':');
      if (!kit[name]) throw Error('Nothing called ' + name);
      const [wide, deep, make] = kit[name];
      if (x + wide > w / 2 - 0.01) {
        if (items.length || !pad) continue;
        break;
      }
      const room = Math.max(0, d / rows - deep - 0.04);
      const z = r ? -d / 2 + deep / 2 + 0.02 + chance(seed, k) * room * 0.4 : d / 2 - deep / 2 - 0.025 - chance(seed, k) * room * 0.55;
      make(x + wide / 2, y, z, arg, seed * 31 + k);
      x += wide + 0.012 + chance(seed, k + 50) * 0.018;
      k++;
    }
  }
}

// ---- Households ---------------------------------------------------------------
// cold: the fridge shelves from the top; door: the racks in its door;
// ice: the freezer; dry: wall cupboard shelves from the top; under: the
// cupboard under the worktop. Anything not said falls back to 'plain'.
const plain = {
  cold: [['milk', 'butter', 'jar:13'], ['bowl', 'eggs'], ['pot', 'lemons']],
  door: [['bot:60', 'mustard', 'jar:16'], ['milk', 'bot:44']],
  ice: [['icetray', 'frozen:peas']],
  dry: [['box:0', 'tin:50', 'tin:57', 'jar:27'], ['box:35', 'box:9', 'jar:11']],
  crisp: ['greens', 'carrots'],
};
const larders = {
  ruth: {
    cold: [['cans', 'milk', 'mustard'], ['deli:turkey', 'butter', 'kept:ethel'], ['bowl', 'eggs']],
    door: [['jar:22', 'mustard', 'bot:66'], ['milk', 'bot:42']],
    ice: [['icetray', 'cans:few']],
    dry: [['tins:54', 'tin:56', 'jar:20', 'box:5'], ['box:33', 'tin:53', 'jar:22']],
    crisp: ['apples'],
  },
  lou: {
    cold: [['cookies', 'juice', 'jar:18'], ['deli:ham', 'pears', 'butter'], ['pot', 'eggs']],
    door: [['juice', 'mustard', 'jar:14'], ['milk', 'beer']],
    ice: [['icetray', 'icebag']],
    dry: [['box:0', 'tins:52', 'tin:58', 'jar:24'], ['box:35', 'box:6', 'tin:57']],
    crisp: ['pears', 'greens'],
  },
  iris: {
    cold: [['milk', 'jar:12', 'cheese', 'lemons'], ['bowl', 'takeout', 'butter'], ['plate', 'eggs']],
    door: [['bot:45', 'jar:10', 'mustard'], ['milk', 'bot:63']],
    ice: [['icetray:pages', 'frozen']],
    dry: [['jar:25', 'box:4', 'tin:59', 'tin:51'], ['box:32', 'jar:21', 'box:7']],
    crisp: ['lemons', 'greens'],
  },
  sol: {
    cold: [['rolls', 'butter', 'milk'], ['deli:swiss', 'jar:15', 'eggs'], ['pot', 'apples']],
    door: [['jar:20', 'mustard', 'bot:62'], ['milk', 'bot:47']],
    ice: [['icetray', 'frozen:peas']],
    dry: [['jar:20', 'jar:22', 'tins:57', 'box:9'], ['box:38', 'tin:54', 'box:1']],
    crisp: ['apples', 'carrots'],
  },
  mina: {
    cold: [['kept:soup', 'butter', 'milk'], ['pot', 'eggs'], ['deli:liver', 'cheese', 'jar:19']],
    door: [['jar:17', 'mustard', 'bot:41'], ['milk', 'bot:60']],
    ice: [['icetray', 'foil:soup']],
    dry: [['jar:21', 'jar:27', 'box:2', 'tin:55'], ['box:36', 'box:8', 'tin:50']],
    crisp: ['carrots', 'greens'],
  },
  june: {
    cold: [['buns', 'takeout', 'milk'], ['beer', 'takeout', 'butter'], ['eggs', 'lemons']],
    door: [['bot:60', 'bot:61', 'bot:65'], ['beer', 'bot:48']],
    ice: [['icetray', 'icebag']],
    dry: [['jar:25', 'box:5', 'tin:56', 'tin:59'], ['box:31', 'jar:23', 'box:3']],
    crisp: ['lemons'],
  },
  artie: {
    cold: [['rolls', 'butter', 'milk'], ['deli:ham', 'jar:16', 'cheese'], ['pot', 'eggs']],
    door: [['jar:13', 'mustard', 'bot:62'], ['milk', 'beer']],
    ice: [['icetray', 'frozen']],
    dry: [['jar:20', 'tins:58', 'box:0', 'tin:51'], ['box:30', 'box:35', 'jar:29']],
    crisp: ['apples'],
  },
  ed: {
    cold: [['hero', 'milk', 'mustard'], ['deli:salami', 'deli:prov', 'butter'], ['beer', 'eggs']],
    door: [['bot:62', 'mustard', 'jar:11'], ['milk', 'bot:66']],
    ice: [['icetray', 'icebag']],
    dry: [['jar:26', 'tins:50', 'tin:54', 'box:8'], ['box:34', 'box:32', 'tin:57']],
    crisp: ['apples', 'carrots'],
  },
  // Clara and Theo: tangerines, three pots of tea, sea water from the pier.
  0: {
    cold: [['tangerines', 'milk', 'kept:tide'], ['bowl', 'butter', 'jar:12'], ['pot', 'eggs']],
    door: [['jar:21', 'mustard', 'bot:64'], ['milk', 'juice']],
    ice: [['icetray', 'frozen:peas']],
    dry: [['jar:21', 'jar:25', 'jar:27', 'box:55'], ['box:37', 'tin:55', 'box:4']],
    crisp: ['tangerines', 'greens'],
  },
  // Zoe: oranges by the sack.
  zoe: {
    cold: [['oranges', 'milk'], ['bowl', 'butter', 'eggs'], ['plate', 'jar:14']],
    door: [['juice', 'jar:22', 'mustard'], ['milk', 'bot:43']],
    ice: [['icetray', 'foil']],
    dry: [['jar:24', 'box:31', 'tin:52', 'box:6'], ['box:39', 'tin:58', 'box:2']],
    crisp: ['oranges'],
  },
  // Ken: coffee, and the last of what Buster ate.
  ken: {
    cold: [['kept:buster', 'milk', 'butter'], ['deli:liver', 'eggs'], ['pot', 'jar:11']],
    door: [['jar:20', 'mustard', 'bot:62'], ['milk', 'bot:46']],
    ice: [['icetray', 'foil']],
    dry: [['jar:20', 'jar:22', 'tin:54', 'box:8'], ['box:33', 'tin:57', 'box:0']],
    crisp: ['apples'],
  },
  // The Parks: eggs, peanut butter, cheese in red wax, orange juice.
  2: {
    cold: [['juice', 'milk', 'wax', 'jar:16'], ['eggs', 'butter'], ['pot', 'apples', 'cheese']],
    door: [['milk', 'juice', 'mustard'], ['bot:60', 'jar:15', 'bot:46']],
    ice: [['icetray', 'frozen:peas', 'frozen']],
    dry: [['box:31', 'box:32', 'jar:27', 'tin:53'], ['box:36', 'tins:57', 'jar:19', 'box:0']],
    crisp: ['apples', 'carrots'],
  },
  // Mrs Park: persimmon punch, ginger, cinnamon, pine nuts.
  3: {
    cold: [['punch', 'milk', 'jar:23'], ['bowl', 'kept', 'butter'], ['pot', 'eggs']],
    door: [['jar:23', 'bot:45', 'mustard'], ['milk', 'bot:48']],
    ice: [['icetray', 'foil']],
    dry: [['jar:23', 'box:37', 'jar:20', 'tin:52'], ['box:5', 'box:1', 'tin:59']],
    crisp: ['pears', 'greens'],
  },
  // Jules sleeps days; her father leaves a chop, Imani a turnover.
  jules: {
    cold: [['deli:chops', 'milk', 'jar:17'], ['rolls', 'butter', 'eggs'], ['pot', 'greens']],
    door: [['juice', 'jar:17', 'mustard'], ['milk', 'bot:61']],
    ice: [['icetray', 'icebag']],
    dry: [['jar:28', 'box:9', 'tin:52', 'tin:55'], ['box:35', 'jar:17', 'box:33']],
    crisp: ['greens', 'carrots'],
  },
  // Imani: bacon for her brothers, the blue gel, a box from work.
  imani: {
    cold: [['cake', 'milk'], ['deli:bacon', 'kept:glaze', 'butter'], ['eggs', 'jar:17', 'lemons']],
    door: [['juice', 'jar:16', 'mustard'], ['milk', 'bot:64']],
    ice: [['icetray', 'foil']],
    dry: [['box:9', 'box:9', 'jar:28', 'tin:52'], ['box:35', 'jar:17', 'box:33']],
    crisp: ['lemons', 'apples'],
  },
  // Fern winters seed in the cold.
  5: {
    cold: [['seeds', 'milk', 'pears'], ['bowl', 'butter', 'jar:18'], ['pot', 'eggs']],
    door: [['jar:25', 'mustard', 'bot:44'], ['milk', 'juice']],
    ice: [['icetray', 'frozen:peas']],
    dry: [['jar:25', 'box:36', 'tin:55', 'tin:57'], ['box:34', 'box:4', 'jar:18']],
    crisp: ['pears', 'greens', 'carrots'],
  },
  // Otis and Bea: potatoes, coffee, something for a niece after school.
  6: {
    cold: [['milk', 'juice', 'jar:11'], ['deli:ham', 'butter', 'cheese'], ['pot', 'eggs']],
    door: [['bot:62', 'mustard', 'jar:13'], ['milk', 'beer']],
    ice: [['icetray', 'frozen']],
    dry: [['jar:20', 'box:31', 'tins:54', 'box:8'], ['box:38', 'tin:53', 'jar:28']],
    crisp: ['apples', 'carrots'],
  },
  // Vera: tea, and fish in tins after nineteen years on the boat.
  7: {
    cold: [['milk', 'lemons', 'jar:12'], ['plate', 'butter'], ['pot', 'eggs']],
    door: [['jar:21', 'mustard', 'bot:60'], ['milk', 'bot:40']],
    ice: [['icetray', 'foil']],
    dry: [['jar:21', 'jar:27', 'tins:56', 'tin:54'], ['box:33', 'box:5', 'tin:54']],
    crisp: ['lemons', 'greens'],
  },
  // Ari and Luis: a third of Wednesday's hero, her mother's gravy.
  8: {
    cold: [['hero', 'kept:sauce', 'milk'], ['deli:prov', 'butter', 'jar:14'], ['pot', 'eggs']],
    door: [['bot:40', 'bot:47', 'mustard'], ['milk', 'bot:64']],
    ice: [['icetray', 'foil:sauce']],
    dry: [['tins:50', 'tins:51', 'box:0', 'box:8'], ['box:1', 'jar:21', 'box:35']],
    crisp: ['greens', 'lemons'],
  },
  // Celeste: her sister comes on Sundays and leaves a dish.
  9: {
    cold: [['dish', 'milk'], ['bowl', 'butter', 'jar:10'], ['eggs', 'lemons']],
    door: [['jar:27', 'mustard', 'bot:63'], ['milk', 'juice']],
    ice: [['icetray', 'frozen:peas']],
    dry: [['jar:27', 'box:36', 'tin:52', 'tin:57'], ['box:30', 'box:4', 'jar:15']],
    crisp: ['apples', 'greens'],
  },
  // Kay and Rosie: bread for burning, pork chops, a rye starter.
  10: {
    cold: [['kept:starter', 'milk', 'jar:16'], ['deli:chops', 'butter', 'cheese'], ['pot', 'eggs']],
    door: [['jar:20', 'mustard', 'bot:66'], ['milk', 'beer']],
    ice: [['icetray', 'frozen']],
    dry: [['jar:20', 'box:33', 'box:9', 'tin:58'], ['box:38', 'tins:50', 'jar:16']],
    crisp: ['apples', 'carrots'],
  },
  // Hal and Mel are newspaper people: not much, and most of it came in a carton.
  hal: {
    cold: [['takeout', 'milk', 'mustard'], ['beer', 'butter'], ['eggs']],
    door: [['bot:62', 'mustard'], ['milk', 'bot:60']],
    ice: [['icetray', 'icebag']],
    dry: [['jar:20', 'box:32', 'tin:57'], ['box:31', 'tin:50']],
    crisp: ['lemons'],
  },
  mel: {
    cold: [['takeout', 'takeout', 'milk'], ['bowl', 'butter', 'jar:12'], ['eggs', 'lemons']],
    door: [['bot:63', 'mustard', 'jar:15'], ['milk', 'juice']],
    ice: [['icetray', 'frozen']],
    dry: [['jar:22', 'box:34', 'tin:53', 'tin:56'], ['box:30', 'box:7']],
    crisp: ['apples'],
  },
  // Gia and Gita: ginger ale, and milk for the Sunday teapot.
  12: {
    cold: [['bot:60', 'bot:60', 'milk', 'milk'], ['bowl', 'butter', 'jar:11'], ['pot', 'eggs']],
    door: [['bot:60', 'bot:60', 'mustard'], ['milk', 'bot:60']],
    ice: [['icetray', 'icebag']],
    dry: [['jar:21', 'jar:27', 'box:5', 'tin:59'], ['box:37', 'box:3', 'tin:53']],
    crisp: ['apples', 'greens'],
  },
  // Dee keeps film cold and gum by the six-pack.
  13: {
    cold: [['rollfilm', 'kept:fix', 'milk'], ['gum', 'takeout', 'butter'], ['eggs', 'lemons']],
    door: [['jar:22', 'mustard', 'bot:62'], ['milk', 'bot:66']],
    ice: [['icetray', 'rollfilm']],
    dry: [['jar:22', 'jar:20', 'tin:54', 'box:8'], ['box:34', 'tin:57']],
    crisp: ['lemons'],
  },
  // Nina and Dario: eggs by the two dozen; the cartons become theatre seats.
  14: {
    cold: [['eggs', 'milk'], ['eggs', 'butter'], ['bowl', 'jar:13', 'apples']],
    door: [['juice', 'mustard', 'jar:10'], ['milk', 'bot:65']],
    ice: [['icetray', 'frozen:peas']],
    dry: [['box:36', 'box:30', 'jar:25', 'tin:55'], ['box:2', 'tin:52', 'jar:13']],
    crisp: ['apples', 'greens', 'carrots'],
  },
  // Asha: Connie's dishes, to go back; half a coconut custard pie.
  15: {
    cold: [['pie', 'milk'], ['dish:clams', 'butter'], ['kept:stock', 'eggs', 'lemons']],
    door: [['jar:23', 'mustard', 'bot:45'], ['milk', 'bot:67']],
    ice: [['icetray', 'foil:stock']],
    dry: [['jar:23', 'jar:21', 'box:3', 'tin:53'], ['box:5', 'box:37', 'tin:59']],
    crisp: ['greens', 'lemons', 'carrots'],
  },
};

// ---- Behind the cupboard doors and in the drawers ----------------------------
// Printed labels of the things kept there, and the few words people wrote on
// what they keep.
cell('exciter', 1.6, (c, w, h) => lines(c, w, h, print, ['EXCITER LAMP', ['4 V   0.75 A   •   BRP', small, 0.7], ['FOR 16 MM SOUND', small, 0.6]]));
cell('tides', 0.62, (c, w, h) =>
  lines(c, w, h, small, [
    ['THE BATTERY', print, 0.9],
    ['OCTOBER 2026', print, 0.75],
    '27 TU   H 2:41a  3:02p',
    '28 WE   H 3:24a  3:48p',
    '29 TH   H 4:09a  4:36p',
    '30 FR   H 4:57a  5:27p',
    '31 SA   H 5:48a  6:21p',
    ['LOW WATER 6 H 13 M LATER', small, 0.7],
  ]),
);
cell('crystals', 1.5, (c, w, h) => lines(c, w, h, serif, ['WATCH GLASSES', ['ASSORTED   •   28 TO 31 MM', small, 0.7], ['MADE IN SWITZERLAND', small, 0.55]]));
cell('hooks', 1.25, (c, w, h) => lines(c, w, h, serif, ['HOOKS & EYES', ['No. 2   •   BLACK', small, 0.8], ['24 SETS', small, 0.7]]));
cell('local802', 1.6, (c, w, h) =>
  lines(c, w, h, small, [['LOCAL 802   A. F. of M.', print, 0.9], 'Associated Musicians of Greater New York', ['JUNE LEE', print, 0.9], 'Piano   •   Dues paid to Dec. 31, 2026']),
);
cell('ribbon', 1.3, (c, w, h) => lines(c, w, h, serif, ['ROYAL', ['TYPEWRITER RIBBON', small, 0.7], ['BLACK RECORD   •   NYLON', small, 0.6]]));
cell('hudson', 0.7, (c, w, h) =>
  lines(c, w, h, small, [
    ['HUDSON LINE', print, 0.9],
    ['Weekdays from Sept. 8', small, 0.7],
    'POUGHKEEPSIE  5:12  6:20',
    'BEACON  5:38  6:46',
    'CROTON  6:04  7:12',
    'YONKERS  6:31  7:39',
    'HARLEM 125  6:47  7:55',
    'GRAND CENTRAL  6:58  8:06',
  ]),
);
cell('strings', 1.5, (c, w, h) => lines(c, w, h, serif, ['A STRING', ['STEEL CORE   •   MEDIUM', small, 0.7], ['VIOLA', small, 0.7]]));
cell('cstring', 1.5, (c, w, h) => lines(c, w, h, serif, ['C STRING', ['TUNGSTEN WOUND   •   CELLO', small, 0.6], ['4/4   MEDIUM', small, 0.7]]));
cell('gauge', 4.5, (c, w, h) => lines(c, w, h, small, ['PICA   •   AGATE   •   POINTS     6   12   18   24   30   36   42   48   54   60   66   72']));
cell('peas', 1.1, (c, w, h) => lines(c, w, h, print, ['SPLIT', 'PEAS', ['GREEN   •   1 LB', small, 0.7]]));
cell('candles', 1.6, (c, w, h) => lines(c, w, h, print, ['BIRTHDAY', 'CANDLES', ['24 WITH HOLDERS', small, 0.6]]));
cell('ferry', 1.6, (c, w, h) => lines(c, w, h, small, [['CITY OF NEW YORK', small, 0.8], ['DEPARTMENT OF MARINE AND AVIATION', small, 0.55], ['DECKHAND', print, 1], 'V. LOW   No. 2117']));
cell('pins', 1.3, (c, w, h) => lines(c, w, h, serif, ['DRESSMAKER PINS', ['No. 17   •   1 1/16 IN.', small, 0.7], ['ONE QUARTER POUND', small, 0.6]]));
cell('gaffer', 1.8, (c, w, h) => lines(c, w, h, print, ['GAFFER TAPE', ['2 IN.  x  55 YD   •   BLACK', small, 0.7]]));
cell('safelight', 1.6, (c, w, h) => lines(c, w, h, print, ['SAFELIGHT FILTER', ['OC  LIGHT AMBER', small, 0.75], ['FOR B&W PAPER', small, 0.6]]));
cell('pencils', 1.6, (c, w, h) => lines(c, w, h, print, ['DRAWING PENCILS', ['2B   •   ONE DOZEN', small, 0.75]]));
cell('tacks', 1.3, (c, w, h) => lines(c, w, h, print, ['THUMB TACKS', ['STEEL   •   100', small, 0.75]]));
cell('seedtin', 1.7, (c, w, h) => lines(c, w, h, print, ['TWIST TIES', ['PAPER WIRE   •   4 IN.', small, 0.7]]));
taped('ethel2', 'ruth', ['Ethel', 'vet Tues 10']);
taped('timer', 'littlelou', ['ticks', 'upside down']);
taped('fuses', 'sol', ['15 amp', 'kitchen']);
taped('keys', 'mina', ['Dinah', 'spare']);
taped('roof', 'theo', ['roof door', 'not yours']);
taped('fixer2', 'dee', ['stop bath', 'old']);
taped('rao', 'asha', ['red cello', 'for the eye']);
taped('gels', 'lights', ['R26  R80', 'cut 4']);

const gold = 0xc98c39,
  china = 0xf3ecdf;
function plates(x, y, z, a, k) {
  const c = [china, 0xe9e0c8, 0xdde6e8][Math.floor(chance(k) * 3)];
  for (let j = 0; j < 6; j++) pole(x, y + 0.006 + j * 0.0115, z, 0.118 - 0.003 * (j % 2), 0.011, j % 2 ? tint(c, 0.94) : c, 'white', 'porcelain');
  ring(x, y + 0.071, z, 0.1, 0.005, a === 'gold' ? gold : 0x3b5f8a, half, 0, 'porcelain');
}
function bowls(x, y, z, a, k) {
  const c = [0xe9e0c8, 0xb9cbd2, 0xe3b86c][Math.floor(chance(k) * 3)];
  for (let j = 0; j < 3; j++) add('cap', x, y + 0.03 + j * 0.016, z, 0.15, 0.06, 0.15, c, 'white', pi, 0, 0, 'porcelain');
}
function cups(x, y, z, a, k) {
  for (let j = 0; j < 3; j++) {
    const c = [china, 0x9a3429, 0x2f5d8c, 0x3f7a4c][Math.floor(chance(k, j) * 4)];
    pole(x + (j - 1) * 0.085, y + 0.045, z, 0.037, 0.09, c, 'white', 'porcelain');
    ring(x + (j - 1) * 0.085 + 0.04, y + 0.05, z, 0.022, 0.004, c, 0, 0, 'porcelain');
  }
}
function glasses(x, y, z, a, k) {
  for (let j = 0; j < 4; j++) pole(x + (j - 1.5) * 0.068, y + 0.06, z + (j % 2) * 0.02, 0.032, 0.12, 0xdfe8e6, 'white', 'dew');
}
function pan(x, y, z, a, k) {
  pole(x - 0.05, y + 0.02, z, 0.12, 0.04, 0x26231f, 'white', 'metal');
  box(x + 0.13, y + 0.035, z, 0.18, 0.016, 0.03, 0x26231f, 'white', 0, 0, 0.12);
}
function colander(x, y, z) {
  add('cap', x, y + 0.05, z, 0.22, 0.1, 0.22, 0xc9ccce, 'white', pi, 0, 0, 'metal');
  for (const s of [-1, 1]) ring(x + s * 0.115, y + 0.09, z, 0.02, 0.004, steel);
}
function roaster(x, y, z, a, k) {
  // Speckled enamel, the lid on.
  const c = a === 'black' ? 0x232220 : 0x1f2e4a;
  box(x, y + 0.04, z, 0.34, 0.08, 0.22, c, 'white', 0, 0, 0, 'porcelain');
  add('cap', x, y + 0.095, z, 0.33, 0.04, 0.21, c, 'white', 0, 0, 0, 'porcelain');
  pole(x, y + 0.12, z, 0.02, 0.02, c);
}
function sheet(x, y, z, a, k) {
  box(x, y + 0.006, z, 0.36, 0.012, 0.25, 0x9a9c99, 'white', 0, 0, 0, 'metal');
  if (a === 'cookies') for (let j = 0; j < 9; j++) pole(x - 0.11 + (j % 3) * 0.11, y + 0.016, z - 0.07 + Math.floor(j / 3) * 0.07, 0.028, 0.009, 0xc99a55);
}
function caketin(x, y, z, a, k) {
  const c = [0xa8322a, 0x2f5d8c, 0xc9ccce][Math.floor(chance(k) * 3)];
  pole(x, y + 0.045, z, 0.11, 0.09, c, 'white', 'metal');
  pole(x, y + 0.093, z, 0.113, 0.01, tint(c, 0.85), 'white', 'metal');
}
function bucket(x, y, z, a, k) {
  pole(x, y + 0.12, z, 0.11, 0.24, 0x9da1a3, 'white', 'metal');
  ring(x, y + 0.24, z, 0.11, 0.005, 0x6f7375, half, 0, 'metal');
  add('cushion', x, y + 0.235, z, 0.17, 0.04, 0.15, 0xe8d9a8);
}
function brush(x, y, z) {
  box(x, y + 0.02, z, 0.2, 0.025, 0.055, 0xb98a4e, 'wood');
  box(x, y + 0.006, z, 0.19, 0.012, 0.05, 0x2a2624);
}
function bleach(x, y, z) {
  group(x, y, z, 0.3, () => {
    pole(0, 0.11, 0, 0.042, 0.22, 0xf1ede0);
    pole(0, 0.23, 0, 0.018, 0.02, 0x2f5d8c);
    ticket('bleach', 0, 0.1, 0.043, 0.06, 0x2f5d8c);
  });
}
function scour(x, y, z) {
  pole(x, y + 0.07, z, 0.038, 0.14, 0x3f7a4c, 'white', 'metal');
  ticket('scour', x, y + 0.07, z + 0.039, 0.05, 0xe6c44f);
}
function soda(x, y, z) {
  box(x, y + 0.06, z, 0.09, 0.12, 0.055, 0xd23a2a);
  ticket('soda', x, y + 0.06, z + 0.0285, 0.07, 0xe6c44f);
}
function matches(x, y, z) {
  box(x, y + 0.012, z, 0.11, 0.024, 0.06, 0xe0c46a);
  ticket('matches', x, y + 0.0245, z, 0.08, 0xb3261c, 0, -half);
}
function cutlery(x, y, z, a, k) {
  // A wooden tray of four bays: forks, knives, spoons, the odd one out.
  box(x, y + 0.004, z, 0.3, 0.008, 0.26, 0xc9a26e, 'wood');
  for (let j = 0; j < 5; j++) box(x - 0.15 + j * 0.075, y + 0.025, z, 0.006, 0.04, 0.26, 0xc9a26e, 'wood');
  for (let j = 0; j < 4; j++)
    for (let n = 0; n < 4; n++)
      box(x - 0.112 + j * 0.075 + (n - 1.5) * 0.012, y + 0.012 + n * 0.002, z, 0.012, 0.004, j === 1 ? 0.2 : 0.17, steel, 'white', 0, 0, 0, 'metal');
}
function towels(x, y, z, a, k) {
  for (let j = 0; j < 3; j++) box(x, y + 0.012 + j * 0.022, z, 0.2, 0.021, 0.14, [0xe9e2cf, 0xc94f3f, 0x6c8aa8][(j + k) % 3], 'pinetwill', 0.05 * (j - 1));
}
function candles(x, y, z, a, k) {
  for (let j = 0; j < 4; j++) add('pole', x, y + 0.011 + (j % 2) * 0.02, z - 0.03 + j * 0.02, 0.02, 0.24, 0.02, 0xf4efe2, 'white', 0, 0.06 * j, half);
}
function twine(x, y, z) {
  ball(x, y + 0.035, z, 0.075, 0.07, 0.075, 0xc8ad7a);
  line(x + 0.03, y + 0.02, z, x + 0.11, y + 0.002, z + 0.04, 0.0015, 0xc8ad7a);
}
function bands(x, y, z) {
  ball(x, y + 0.025, z, 0.05, 0.048, 0.05, 0x9c5a3a);
}
function key(x, y, z, a, k) {
  box(x, y + 0.002, z, 0.05, 0.003, 0.012, gold, 'white', 0.3, 0, 0, 'metal');
  ring(x - 0.03, y + 0.003, z - 0.01, 0.012, 0.003, gold, half, 0, 'metal');
  if (a) ticket('tape-' + a, x + 0.04, y + 0.002, z + 0.02, 0.05, 0xf1e8d6, 0.5, -half);
}
function cells(x, y, z) {
  for (let j = 0; j < 4; j++) add('pole', x, y + 0.008, z - 0.03 + j * 0.017, 0.015, 0.05, 0.015, j % 2 ? 0xc9a23c : 0x2a2624, 'white', 0, 0, half);
}
function torch(x, y, z, a, k) {
  // A flashlight; the battery is flat.
  add('pole', x, y + 0.02, z, 0.04, 0.17, 0.04, a === 'red' ? 0x8e2219 : 0x9da1a3, 'white', 0, 0.2, half, 'metal');
  add('pole', x + 0.09, y + 0.022, z + 0.018, 0.05, 0.03, 0.05, 0x9da1a3, 'white', 0, 0.2, half, 'metal');
}
function timer(x, y, z, a, k) {
  // The egg timer that still ticks if you hold it upside down.
  pole(x, y + 0.03, z, 0.04, 0.06, 0xf1e3b8);
  pole(x, y + 0.062, z, 0.036, 0.006, 0xd23a2a);
  ticket('tape-timer', x, y + 0.03, z + 0.041, 0.06);
}
function card(x, y, z, a, k) {
  // A printed card or folder lying flat.
  ticket(a, x, y + 0.002, z, 0.11, 0xf1ead2, (chance(k) - 0.5) * 0.4, -half);
}
function slip(x, y, z, a, k) {
  ticket(a, x, y + 0.002, z, 0.075, 0xf1ead2, (chance(k) - 0.5) * 0.5, -half);
}
function carton1(x, y, z, a, k) {
  // A small printed carton: a lamp, a ribbon, a box of pins.
  const c = { exciter: 0xd9c38a, ribbon: 0x6b2a20, hooks: 0x2f3e57, pins: 0xb3261c, candles: 0xf0b8c0, pencils: 0x2f5d3a, tacks: 0xd9a13b, crystals: 0x3b4f6b, safelight: 0xa13b20, seedtin: 0x5f7a3a, gaffer: 0x2a2624 }[a] ?? 0xd9c38a;
  box(x, y + 0.016, z, 0.1, 0.032, 0.065, c);
  ticket(a, x, y + 0.0325, z, 0.085, tint(c, 1.6), 0, -half, 0, 1.04);
}
function spool(x, y, z, a, k) {
  pole(x, y + 0.012, z, 0.035, 0.024, a === 'tape' ? 0x2a2624 : 0x9da1a3, 'white', 'metal');
}
function pencil(x, y, z, a, k) {
  add('pole', x, y + 0.004, z, 0.008, 0.18, 0.008, a === 'green' ? 0x3d7a4c : 0xe6b33a, 'white', 0, (chance(k) - 0.5) * 0.8, half);
}
function lens(x, y, z) {
  // A watchmaker's loupe.
  add('cap', x, y + 0.018, z, 0.03, 0.036, 0.03, 0x232220, 'white', 0, 0, half);
}
function divider(x, y, z) {
  line(x, y + 0.004, z, x + 0.15, y + 0.004, z - 0.02, 0.0025, gold, 'pole', 'white', 'metal');
  line(x, y + 0.004, z, x + 0.15, y + 0.004, z + 0.02, 0.0025, gold, 'pole', 'white', 'metal');
}
function ticketPunch(x, y, z) {
  // A conductor's ticket punch.
  line(x, y + 0.008, z, x + 0.14, y + 0.008, z + 0.02, 0.006, 0x8d9193, 'pole', 'white', 'metal');
  line(x, y + 0.008, z, x + 0.13, y + 0.008, z - 0.03, 0.006, 0x8d9193, 'pole', 'white', 'metal');
  ring(x + 0.004, y + 0.008, z, 0.012, 0.004, 0x8d9193, half, 0, 'metal');
}
function stock(x, y, z) {
  // Heavy cream card with a deckle round the edge.
  for (let j = 0; j < 4; j++) box(x + j * 0.003, y + 0.002 + j * 0.0012, z - j * 0.002, 0.14, 0.0011, 0.09, 0xf4ead2);
}
function type(x, y, z) {
  // Two pieces of foundry type, sevens.
  for (let j = 0; j < 2; j++) box(x + j * 0.012, y + 0.0045, z, 0.008, 0.009, 0.024, 0x8b8f92, 'white', 0, 0, half, 'metal');
}
function tips(x, y, z) {
  for (let j = 0; j < 6; j++) add('cap', x + (j % 3) * 0.022, y + 0.008, z + Math.floor(j / 3) * 0.024, 0.016, 0.03, 0.016, steel, 'white', 0, 0, half, 'metal');
}
function fittings(x, y, z) {
  // Shackles and brass thimbles, put away again.
  for (let j = 0; j < 5; j++) ring(x + (j % 3) * 0.026, y + 0.004, z + Math.floor(j / 3) * 0.03, 0.012, 0.0035, gold, half, 0, 'metal');
}
function chopstick(x, y, z) {
  add('pole', x, y + 0.004, z, 0.007, 0.23, 0.007, 0xc49969, 'white', 0, 0.1, half);
}
function cones(x, y, z) {
  // Pine nuts and cinnamon in twists of paper.
  add('cushion', x, y + 0.02, z, 0.08, 0.04, 0.06, 0xf1e8d6);
  for (let j = 0; j < 3; j++) add('pole', x + 0.08, y + 0.008 + j * 0.01, z, 0.012, 0.09, 0.012, 0x8a4a22, 'white', 0, 0.3, half);
}
function socks(x, y, z, a, k) {
  for (let j = 0; j < 6; j++) ball(x - 0.08 + (j % 3) * 0.08, y + 0.03, z - 0.04 + Math.floor(j / 3) * 0.08, 0.08, 0.055, 0.07, [0x2a2a33, 0x6c5a48, 0x9a3429, 0xd9d2c0][(j + k) % 4]);
}
function folded(x, y, z, a, k) {
  // Sweaters, or shirts, folded the way the shop folded them.
  const c = a ? +a : [0x5f6b4a, 0x8e2219, 0x2f3e57, 0xc9b28f][k % 4];
  for (let j = 0; j < 3; j++) box(x, y + 0.02 + j * 0.04, z, 0.3, 0.038, 0.24, j % 2 ? tint(c, 0.85) : c, 'pinetwill');
}
function linen(x, y, z, a, k) {
  for (let j = 0; j < 4; j++) box(x, y + 0.012 + j * 0.022, z, 0.34, 0.021, 0.24, j % 2 ? 0xf4efe2 : 0xe9dfc9, 'pinetwill');
}
function letters(x, y, z, a, k) {
  group(x, y, z, (chance(k) - 0.5) * 0.4, () => {
    for (let j = 0; j < 7; j++) box(0, 0.003 + j * 0.004, 0, 0.16, 0.003, 0.095, [0xf4ead2, 0xdfe6ee, 0xf1e3b8][j % 3], 'white', 0.04 * (j % 3));
    line(-0.08, 0.031, 0, 0.08, 0.031, 0, 0.002, 0xb3261c);
    line(0, 0.031, -0.048, 0, 0.031, 0.048, 0.002, 0xb3261c);
  });
}
function snaps(x, y, z, a, k) {
  // Snapshots, loose, the top ones curling.
  for (let j = 0; j < (a === 'many' ? 9 : 4); j++) {
    const i = Math.floor(chance(k, j) * 16);
    add('plane', x + (chance(k, j + 9) - 0.5) * 0.12, y + 0.002 + j * 0.0012, z + (chance(k, j + 20) - 0.5) * 0.08, 0.09, 0.09, 1, i, 'neighbours', -half, (chance(k, j + 30) - 0.5) * 1.2, 0, 'silverprint');
  }
}
function game(x, y, z, a, k) {
  // A box of chessmen, the lid off.
  box(x, y + 0.025, z, 0.24, 0.05, 0.13, 0x6b3a22, 'wood');
  for (let j = 0; j < 16; j++) pole(x - 0.1 + (j % 8) * 0.028, y + 0.055, z - 0.03 + Math.floor(j / 8) * 0.06, 0.009, 0.03, j < 8 ? 0xe9dfc9 : 0x2a2624);
}
function shoes(x, y, z, a, k) {
  const c = a ? +a : 0x2a2220;
  for (const s of [-1, 1]) add('cushion', x + s * 0.06, y + 0.04, z, 0.09, 0.08, 0.26, c, 'white', 0, 0.1 * s, 0);
}
function hat(x, y, z, a, k) {
  pole(x, y + 0.06, z, 0.19, 0.12, a ? +a : 0xd9c8a8);
  pole(x, y + 0.124, z, 0.192, 0.008, 0x8e2219);
}
function scorecard(x, y, z) {
  box(x, y + 0.002, z, 0.2, 0.002, 0.13, 0xf4ead2, 'white', 0.2);
  for (let j = 0; j < 6; j++) box(x, y + 0.0032, z - 0.05 + j * 0.02, 0.18, 0.0004, 0.0015, 0x2f5d8c, 'white', 0.2);
}
Object.assign(kit, {
  plates: [0.25, 0.25, plates],
  bowls: [0.16, 0.16, bowls],
  cups: [0.26, 0.08, cups],
  glasses: [0.27, 0.09, glasses],
  pan: [0.38, 0.25, pan],
  colander: [0.27, 0.22, colander],
  roaster: [0.35, 0.23, roaster],
  sheet: [0.37, 0.26, sheet],
  caketin: [0.23, 0.23, caketin],
  bucket: [0.23, 0.23, bucket],
  brush: [0.21, 0.06, brush],
  bleach: [0.09, 0.09, bleach],
  scour: [0.08, 0.08, scour],
  soda: [0.1, 0.06, soda],
  matches: [0.12, 0.07, matches],
  cutlery: [0.31, 0.27, cutlery],
  towels: [0.21, 0.15, towels],
  candles: [0.25, 0.09, candles],
  twine: [0.13, 0.09, twine],
  bands: [0.06, 0.06, bands],
  key: [0.1, 0.05, key],
  cells: [0.06, 0.07, cells],
  torch: [0.19, 0.06, torch],
  timer: [0.09, 0.09, timer],
  card: [0.13, 0.12, card],
  slip: [0.09, 0.08, slip],
  carton: [0.11, 0.07, carton1],
  spool: [0.08, 0.08, spool],
  pencil: [0.19, 0.03, pencil],
  loupe: [0.05, 0.05, lens],
  dividers: [0.16, 0.06, divider],
  punch: [0.15, 0.07, ticketPunch],
  stock: [0.16, 0.1, stock],
  type: [0.04, 0.03, type],
  tips: [0.08, 0.06, tips],
  fittings: [0.08, 0.07, fittings],
  chopstick: [0.24, 0.02, chopstick],
  cones: [0.18, 0.07, cones],
  socks: [0.25, 0.16, socks],
  folded: [0.31, 0.25, folded],
  linen: [0.35, 0.25, linen],
  letters: [0.17, 0.11, letters],
  snaps: [0.2, 0.14, snaps],
  game: [0.25, 0.14, game],
  shoes: [0.22, 0.27, shoes],
  hat: [0.4, 0.4, hat],
  scorecard: [0.21, 0.14, scorecard],
});

// What every kitchen has, and what each household has besides. Lists follow
// the household tables above: 'pots' the floor and shelf of the cupboard by
// the range, 'sink' what stands round the trap, 'oven' the rack, 'junk' the
// drawer everybody has, 'cloths' the drawer of tea towels, 'chest' four
// drawers of a chest by the bed, 'board' the three drawers of a sideboard.
const usual = {
  pots: [['pot', 'pan', 'colander'], ['bowls', 'caketin', 'sheet']],
  sink: ['bucket', 'bleach', 'scour', 'brush', 'soda'],
  oven: ['sheet'],
  junk: ['matches', 'twine', 'bands', 'cells', 'candles'],
  cloths: ['towels', 'towels'],
  chest: [['socks'], ['folded'], ['folded'], ['letters']],
  board: [['linen', 'candles'], ['cutlery', 'matches'], ['letters', 'snaps']],
  dishes: [['plates', 'bowls', 'plates'], ['cups', 'glasses', 'cups']],
};
const kept = {
  ruth: { junk: ['carton:exciter', 'spool:tape', 'key:ethel2', 'matches', 'twine'], oven: ['roaster:black'], chest: [['socks'], ['folded'], ['folded:2236962'], ['snaps', 'letters']] },
  lou: { junk: ['card:tides', 'dividers', 'twine', 'matches', 'bands'], oven: ['sheet:cookies'], board: [['linen'], ['cutlery'], ['letters', 'snaps']] },
  iris: { junk: ['pencil', 'pencil', 'candles', 'matches', 'bands', 'twine'], oven: ['sheet'], chest: [['socks'], ['folded:8462114'], ['folded'], ['snaps', 'letters']] },
  sol: { junk: ['carton:crystals', 'loupe', 'key:fuses', 'matches', 'cells'], oven: ['roaster'] },
  mina: { junk: ['carton:hooks', 'key:keys', 'twine', 'matches', 'bands'], oven: ['roaster'], chest: [['socks'], ['folded:3826227'], ['folded:15132098'], ['letters', 'snaps']] },
  june: { junk: ['card:local802', 'matches', 'candles', 'bands'], oven: ['sheet'], chest: [['socks'], ['folded:1710618'], ['shoes:9056800'], ['letters', 'snaps']] },
  artie: { junk: ['carton:ribbon', 'stock', 'pencil', 'matches', 'bands'], oven: ['caketin'] },
  ed: { junk: ['card:hudson', 'punch', 'matches', 'cells', 'twine'], oven: ['sheet'], chest: [['socks'], ['folded:2763306'], ['folded'], ['scorecard', 'letters']] },
  0: { junk: ['carton:pencils', 'key:roof', 'matches', 'bands', 'cells'], pots: [['pot', 'pan', 'colander'], ['plates', 'carton:peas']], oven: ['caketin'] },
  zoe: { junk: ['carton:strings', 'pencil', 'matches', 'bands'], oven: ['sheet'], board: [['linen'], ['folded:9055298', 'socks'], ['letters']] },
  ken: { junk: ['card:gauge', 'type', 'matches', 'twine'], oven: ['roaster:black'], board: [['linen'], ['cutlery'], ['letters', 'stock']] },
  2: { junk: ['timer', 'torch', 'matches', 'bands', 'cells'], oven: ['sheet:cookies'], board: [['linen'], ['snaps:many', 'snaps:many'], ['letters', 'pencil']] },
  3: { junk: ['cones', 'carton:pins', 'matches', 'twine'], oven: ['roaster'], board: [['linen', 'candles'], ['folded:12884292'], ['letters', 'snaps']] },
  jules: { junk: ['torch', 'matches', 'cells', 'bands', 'candles'], oven: ['sheet'], board: [['linen'], ['folded:4810875', 'socks'], ['letters']] },
  imani: { junk: ['carton:candles', 'tips', 'matches', 'twine'], oven: ['caketin', 'caketin'], board: [['linen'], ['towels'], ['letters']] },
  5: { junk: ['carton:seedtin', 'twine', 'matches', 'bands'], oven: ['sheet'] },
  6: { junk: ['fittings', 'twine', 'matches', 'cells'], oven: ['roaster'] },
  7: { junk: ['card:ferry', 'twine', 'matches', 'candles'], oven: ['roaster'] },
  8: { junk: ['carton:cstring', 'matches', 'candles', 'bands'], oven: ['caketin'], board: [['linen', 'candles'], ['cutlery'], ['letters', 'snaps']] },
  9: { junk: ['carton:pins', 'carton:hooks', 'matches', 'twine'], oven: ['sheet'] },
  10: { junk: ['type', 'carton:tacks', 'matches', 'twine', 'bands'], oven: ['sheet'] },
  hal: { junk: ['matches', 'pencil:green', 'twine', 'cells'], oven: ['sheet'], board: [['linen'], ['socks', 'folded'], ['letters']] },
  mel: { junk: ['chopstick', 'pencil', 'matches', 'bands'], oven: ['sheet'], board: [['linen'], ['folded', 'scorecard'], ['letters']] },
  12: { junk: ['carton:pencils', 'matches', 'bands', 'candles'], oven: ['caketin'], board: [['linen'], ['game'], ['letters', 'snaps']] },
  13: { junk: ['carton:safelight', 'key:fixer2', 'matches', 'cells'], oven: ['sheet'], board: [['linen'], ['snaps:many'], ['letters']] },
  14: { junk: ['carton:gaffer', 'key:gels', 'matches', 'bands'], oven: ['sheet'], board: [['linen'], ['shoes:15184328', 'socks'], ['letters']] },
  15: { junk: ['torch:red', 'key:rao', 'matches', 'twine'], oven: ['sheet', 'caketin'], board: [['linen'], ['cutlery'], ['letters', 'snaps']] },
};
export const larder = (key) => ({ ...plain, ...usual, ...(larders[key] ?? {}), ...(kept[key] ?? {}) });

// A cupboard shelf: 'what' is pots, sink, oven, dry or dishes; 'k' the shelf
// counted from the floor of the cupboard.
const fillers = {
  cold: ['jar:12', 'jar:17', 'bot:61', 'takeout', 'bowl', 'cheese', 'mustard', 'plate', 'jar:21'],
  dry: ['tin:50', 'tin:53', 'tin:56', 'box:3', 'box:31', 'jar:24', 'tins:57', 'box:7'],
  door: ['jar:15', 'mustard', 'bot:63', 'jar:22'],
};
export { fillers };
export function cupboardStock(key, what, k, w, d, seed = 0) {
  const l = larder(key);
  const list =
    what === 'pots'
      ? l.pots[k]
      : what === 'sink'
        ? l.sink
        : what === 'oven'
          ? l.oven
          : what === 'dry'
            ? (l.dry[1 - k] ?? l.dishes[1])
            : (l.dishes[k] ?? l.dry[0]);
  stand(list ?? [], w, d, seed * 7 + k, 0, what === 'dry' ? fillers.dry : null);
}
// What lies in a drawer whose floor is y = 0 of this frame: 'what' is
// cutlery, junk or cloths, or a list of its own.
export function drawerStock(key, what, w, d, h, seed = 0) {
  const l = larder(key);
  const list = Array.isArray(what) ? what : what === 'cutlery' ? ['cutlery', 'cutlery'] : what === 'junk' ? l.junk : l.cloths;
  stand(list, w, d, seed * 13 + 5);
}
export { tin, jar, bottle, carton, kit };
