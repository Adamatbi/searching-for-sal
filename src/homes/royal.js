import { hand, typed } from '../handwriting.js';
// Artie's office machine. The carriage moves along X, the typist faces
// -Z. The scale of a key, the paper and the two ribbons all agree.
import { group, canvas, pole, line, plane, add, box, solid, ring, pi, ball } from '../render.js';
import { eased } from '../edges.js';
import { plate, editions, stains, flat, paperOnWall } from '../printshop.js';
import { variation } from '../street-trees.js';
import { note, pencil, cup, jot, sheet } from './post.js';
const black = 0x212226,
  rubber = 0x101217,
  gun = 0x3d4145,
  chrome = 0xc3beae,
  ivory = 0xfceccf,
  gold = 0xba8d4b,
  scarlet = 0xbc2d26,
  half = pi * 0.5;
const steel = (x, y, z, X, Y, Z, r, c = chrome) => line(x, y, z, X, Y, Z, r, c, 'pole', 'white', 'metal');
function manuscript() {
  // Not the book: the work that pays for it, a reader's report for the
  // house that sends him manuscripts at $85 apiece.
  const page = [
    'READER’S REPORT   FRONT STREET BOOKS        A.N.',
    '',
    'FERRY WEATHER, by Lena Okafor.  388 pp.',
    '',
    'Two sisters run the snack bar on the Staten',
    'Island ferry from 1979 to 1994. Nothing happens',
    'and I could not put it down. The younger one',
    'keeps a list of every passenger who has ever',
    'cried on the boat, and the list is the best',
    'thing in it. The last forty pages try to be a',
    'thriller. Ask her to cut them and keep the list.',
    '',
    'Recommend: take it, with the ending reworked.',
    'I would buy it in a store.',
  ];
  canvas(
    'page114',
    864,
    838,
    (c, w, h) => {
      const r = variation(5511);
      c.fillStyle = '#fbf4e3';
      c.fillRect(0, 0, w, h);
      stains(c, r, 4183, w, h);
      c.font = typed(26);
      page.forEach((line, j) => {
        for (let i = 0; i < line.length; i++) {
          c.fillStyle = r() > 0.31 ? '#282535' : '#453f48';
          c.fillText(line[i], 56 + i * 15.2, 73 + j * 48 + r(-0.8, 1.1));
        }
      });
      c.fillStyle = '#4d4b4a';
      c.font = hand('artie', 34, 'pencil');
      c.fillText('ck. due Nov 15', 56, 802);
      c.fillRect(404, 465, 306, 3);
    },
    false,
    521000,
  );
  // The exposed page curls back over the steel paper rest.
  group(
    0,
    0.204,
    -0.144,
    0,
    () => {
      box(0, 0.105, -0.0014, 0.218, 0.21, 0.0015, 0xd2c8ac);
      plane(0, 0.105, 0, 0.218, 0.21, 0xffffff, 'page114', 0, 0, 0, 'paper');
    },
    1,
    -0.239,
  );
}
function keys() {
  const rows = ['234567890-=', 'QWERTYUIOP½', 'ASDFGHJKL;’', 'ZXCVBNM,./'];
  editions(
    'keycap',
    (c, i) => {
      c.fillStyle = '#282529';
      c.fillRect(0, 0, 240, 240);
      c.fillStyle = '#f5eee2';
      c.textAlign = 'center';
      c.font = 'bold 129px Georgia';
      c.fillText(rows.join('')[i] || '', 120, 166);
    },
    52,
    43,
  );
  for (let j = 0, ix = 0; j < 4; j++) {
    let y = 0.118 - j * 0.0159,
      z = 0.061 + j * 0.028;
    for (let k = 0; k < rows[j].length; k++, ix++) {
      const x = (k - (rows[j].length - 1) / 2) * 0.026 + (j === 1 ? -0.005 : j === 2 ? 0.004 : 0);
      line(x, 0.041, z, x, 0.038, -0.056, 0.0023, 0x8b774c);
      steel(x, 0.041, z, x, y - 0.005, z, 0.0024);
      pole(x, y - 0.004, z, 0.0106, 0.0065, chrome, 'white', 'metal');
      pole(x, y, z, 0.0096, 0.002, rubber);
      plate('keycap', ix, x, y + 0.00109, z, 0.014, 0.014, 0, -half);
    }
  }
  for (let s of [-1, 1]) {
    eased(0.151 * s, 0.063, 0.143, 0.036, 0.013, 0.023, black);
    steel(0.106 * s, 0.026, 0.166, 0.106 * s, 0.054, 0.172, 0.0031);
    for (let j = 0; j < 2; j++) {
      const z = 0.057 + j * 0.038;
      eased(0.159 * s, 0.119 - j * 0.021, z, 0.024, 0.01, 0.022, rubber);
      box(0.159 * s, 0.125 - j * 0.021, z, 0.016, 0.001, 0.0034, chrome);
    }
  }
  eased(0, 0.054, 0.174, 0.231, 0.014, 0.019, black);
}
function carriage() {
  const y = 0.221,
    z = -0.142;
  for (let s of [-1, 1]) {
    const x = s * 0.189;
    eased(x, y - 0.018, z, 0.019, 0.081, 0.104, gun);
    steel(x, y, z, x * 1.243, y, z, 0.009);
    steel(x * 1.102, y, z, x * 1.194, y, z, 0.024, rubber);
    steel(x * 1.084, y, z, x * 1.109, y, z, 0.02);
    steel(0.01 * s, y + 0.006, z + 0.047, 0.03 * s, y + 0.038, z + 0.039, 0.003);
    steel(x, y + 0.02, z - 0.039, x, y + 0.051, z - 0.058, 0.005);
  }
  steel(-0.184, y, z, 0.184, y, z, 0.032, rubber);
  steel(-0.113, y, z, 0.113, y, z, 0.0324, ivory);
  steel(-0.194, 0.246, -0.116, 0.194, 0.246, -0.116, 0.0026);
  for (let x of [-0.151, -0.087, 0.084, 0.135])
    steel(x - 0.008, 0.246, -0.116, x + 0.008, 0.246, -0.116, 0.006, rubber);
  steel(-0.179, 0.191, -0.098, 0.179, 0.191, -0.098, 0.0036);
  for (let j = -19; j <= 19; j++) box(0.009 * j, 0.192, -0.093, 0.0009, j % 5 ? 0.005 : 0.009, 0.001, ivory);
  // Sleek bent lever clears the housing before returning to the typist.
  steel(-0.19, 0.241, -0.168, -0.233, 0.26, -0.122, 0.0046);
  steel(-0.233, 0.26, -0.122, -0.241, 0.257, 0.013, 0.004);
  steel(-0.241, 0.257, 0.013, -0.284, 0.247, 0.049, 0.0044);
  eased(-0.284, 0.247, 0.05, 0.02, 0.029, 0.009, chrome, 0.76, 0.19, 0, 'metal');
  manuscript();
}
export function royal() {
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) pole(0.152 * s, 0.01, 0.154 * j, 0.018, 0.02, rubber);
    eased(0.181 * s, 0.041, 0, 0.021, 0.056, 0.397, black);
    eased(0.181 * s, 0.078, 0.081, 0.02, 0.044, 0.21, black, 0, 0.394);
  }
  eased(0, 0.036, 0.194, 0.368, 0.038, 0.02, black);
  eased(0, 0.091, -0.077, 0.375, 0.146, 0.249, black);
  box(0, 0.035, 0.113, 0.345, 0.009, 0.157, rubber);
  eased(0, 0.163, -0.058, 0.378, 0.014, 0.213, chrome);
  eased(0, 0.178, -0.003, 0.381, 0.033, 0.113, gun);
  eased(0, 0.193, 0.005, 0.366, 0.031, 0.088, gun, 0, 0.184, 0, 'lit', 'white', 0.38);
  for (let s of [-1, 1]) {
    const x = 0.137 * s;
    steel(x, 0.139, 0.048, x, 0.139, 0.056, 0.008);
    pole(x, 0.183, -0.079, 0.036, 0.041, black);
    for (let a of [-1, 1]) pole(x, 0.195 + a * 0.0033, -0.079, 0.032, 0.0066, a === 1 ? rubber : scarlet);
    pole(x, 0.201, -0.079, 0.035, 0.0028, gun, 'white', 'metal');
    pole(x, 0.203, -0.079, 0.0046, 0.0048, chrome);
    for (let j = 0; j < 6; j++)
      pole(
        x + Math.sin(j * 1.0472) * 0.024,
        0.2027,
        -0.079 + Math.cos(j * 1.0472) * 0.024,
        0.0057,
        0.001,
        rubber,
      );
    for (let j of [0, 1])
      box(0.07 * s, 0.206 + 0.006 * j, -0.107, 0.14, 0.006, 0.001, j ? rubber : scarlet, 'white', -0.073 * s);
  }
  for (let j = -19; j <= 19; j++) {
    const a = j * 0.0612,
      x = 0.088 * Math.sin(a),
      z = -0.114 + 0.065 * Math.cos(a);
    steel(0.31 * x, 0.159, -0.096, x, 0.198, z, 0.0013, 0x8e897d);
    box(x, 0.198, z, 0.004, 0.013, 0.009, 0xaba497, 'white', a);
  }
  eased(0, 0.184, 0.057, 0.077, 0.026, 0.007, rubber);
  paperOnWall('royal', 'R O Y A L', 0, 0.184, 0.0607, 0.067, 0.02, '#18191d', '#f1cc84', 'Georgia');
  keys();
  carriage();
}
export function artiesDesk() {
  group(-0.174, 0.815, 0.043, -0.04, royal, 1.12);
  cup(0.2, 0.814, 0.173, 0x456166, 0.36);
  line(0.183, 0.915, 0.19, 0.183, 0.916, 0.221, 0.00058, ivory);
  line(0.183, 0.916, 0.221, 0.183, 0.857, 0.227, 0.00058, ivory);
  box(0.183, 0.857, 0.227, 0.016, 0.019, 0.001, 0xd8a540);
  ring(0.287, 0.815, 0.219, 0.043, 0.00079, 0x965626, half);
  pencil(-0.34, 0.814, -0.247, -0.108, 0xc23824);
  pencil(0.074, 0.814, 0.144, 0.93, 0xead065, 0.138);
  // The one bill still up here by the keys, waiting for January.
  const [print, pen, ratio] = sheet(
    'mail6',
    'form',
    ':Lot owner: Arthur North, 50 Hudson St.|:Section 9, Range 7, Lot 41 (one grave, 2017)|:Annual care, 2027\t>$140.00|:Planting, Memorial Day (if wanted)\t>$35.00|:Please return this stub with payment.||both. Jan.',
    { who: 'artie', head: 'MOUNT HOPE CEMETERY ASSOCIATION|Box 112, Maspeth NY 11378|STATEMENT OF ANNUAL CARE', pen: 'blue' },
  );
  group(
    -0.641,
    0.815,
    -0.032,
    -0.294,
    () => {
      const w = 0.2,
        d = w * ratio;
      box(0, d / 2 + 0.006, -0.0025, w, d, 0.003, ivory);
      plane(0, d / 2 + 0.006, -0.0008, w, d, 0xffffff, print, 0, 0, 0, 'sign');
      plane(0, d / 2 + 0.006, 0, w, d, 0xffffff, pen, 0, 0, 0, 'sign');
      box(0, 0.005, -0.013, 0.219, 0.01, 0.054, 0x8c583b, 'wood');
    },
    1,
    -0.226,
  );
  for (let j = 0; j < 5; j++)
    box(-0.633, 0.816 + j * 0.002, 0.206, 0.278, 0.002, 0.177, ivory, 'white', j * 0.042);
  // The yellow pad he bought for the 7 train: the page he got out of it.
  jot(
    'inning',
    -0.633,
    0.825,
    0.206,
    0.256,
    0.163,
    'legal',
    'Queensboro Plaza. Wind off the river|like a door left open. Vic on the|platform holding down the last ~six~|seven hairs with one hand and the|scorecard with the other. The 7|comes round the curve and he will not|let go of ~either~ the hairs.',
    { who: 'artie', pen: 'ballpoint' },
  );
}
export function wastebasket() {
  const r = variation(449);
  group(-4.349, 0, -3.317, 0.279, () => {
    pole(0, 0.009, 0, 0.113, 0.014, gun);
    for (let j = 0; j < 6; j++)
      ring(0, 0.013 + 0.067 * j, 0, 0.112 + 0.007 * j, j === 5 ? 0.004 : 0.0017, gun, half);
    for (let j = 0; j < 32; j++) {
      const a = (j * pi) / 16;
      for (let s of [-1, 1])
        steel(
          0.111 * Math.cos(a),
          0.009,
          0.111 * Math.sin(a),
          0.146 * Math.cos(a + 0.45 * s),
          0.348,
          0.146 * Math.sin(a + 0.45 * s),
          0.001,
          gun,
        );
    }
    solid(0, 0.164, 0, 0.222, 0.327, 0.222);
    for (let j = 0; j < 25; j++) {
      let a = j * 2.39,
        d = r(0.02, 0.094);
      crumple(Math.sin(a) * d, 0.071 + 0.0123 * j, Math.cos(a) * d);
    }
  });
  function crumple(x, y, z) {
    for (let k = 0; k < 5; k++)
      add(
        'pebble',
        x + r(-0.017, 0.017),
        y + r(-0.014, 0.014),
        z + r(-0.017, 0.017),
        0.096,
        0.069,
        0.09,
        k % 2 ? ivory : 0xeed4a7,
        'white',
        r(0, 6),
        r(0, 6),
        r(0, 6),
      );
  }
  crumple(-4.127, 0.049, -3.472);
  crumple(-3.869, 0.049, -3.21);
  // A printed slip that missed the basket, with a line in ink under it.
  jot(
    'reject',
    -3.985,
    0.0003,
    -3.604,
    0.216,
    1.133,
    'plain',
    '#HARROW & LYLE|=11 East 36th Street, New York|=|=We thank you for letting us see your manuscript,|=which we regret we are unable to use.||Not for us. But the ballpark chapter|is the real thing. Send the next one.  E.S.',
    { who: 'harrow editor e s', pen: 'black', print: '#38332e' },
  );
}
