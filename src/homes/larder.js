// What each household keeps behind its doors. The tinned and dry goods are
// the grocer's own, with the labels that stand on his shelves at No. 46
// (groceries.js). The rest is told by a short list for each household, read
// from the stories in docs/people: Ruth keeps film cold, Lou's mother
// brings cookies on Mondays, Hal's pencils roll under the stove.
import { add, ball, box, group, line, pi, pole } from '../render.js';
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
    lines(c, w, h, hand('benny at the deli counter', '#', 'grease'), [what, lb + ' lb   ' + (parseFloat(lb) * per).toFixed(2)]),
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
const taped = (key, who, rows) => cell('tape-' + key, 2.6, (c, w, h) => lines(c, w, h, hand(who, '#', 'bold'), rows, 0.05));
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
export function stand(list, w, d, seed = 0, y = 0) {
  let x = -w / 2 + 0.025;
  list.forEach((code, k) => {
    const [name, arg] = code.split(':');
    if (!kit[name]) throw Error('Nothing called ' + name);
    const [wide, deep, make] = kit[name];
    if (x + wide > w / 2 - 0.01) return;
    const z = d / 2 - deep / 2 - 0.025 - chance(seed, k) * Math.max(0, d - deep - 0.07) * 0.55;
    make(x + wide / 2, y, z, arg, seed * 31 + k);
    x += wide + 0.012 + chance(seed, k + 50) * 0.018;
  });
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
export const larder = (key) => ({ ...plain, ...(larders[key] ?? {}) });
export { tin, jar, bottle, carton, kit };
