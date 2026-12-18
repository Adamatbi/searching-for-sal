import { hand } from './handwriting.js';
import * as T from 'three';
import {
  add,
  box,
  solid,
  pole,
  ring,
  group,
  ball,
  pi,
  line,
  plane,
  shapes,
  canvas,
  wall,
  animateParts,
} from './render.js';
import {
  editions,
  plate,
  ellipse,
  ink,
  stains,
  flat,
  paper,
  paperOnWall as sign,
  print,
  till,
} from './printshop.js';
import { variation } from './street-trees.js';
import { brass, cream, iron } from './block.js';
const { cos, sin } = Math;
const r = variation(7834);
const labels = [
  [
    'Rigatoni',
    'Farfalle',
    'Sea Salt',
    'Panko',
    'Couscous',
    'Arborio',
    'Polenta',
    'Cannellini',
    'Fusilli',
    'Fine Flour',
  ],
  [
    'Quince',
    'Raspberry',
    'Bitter Orange',
    'Wild Plum',
    'Fig',
    'Apricot',
    'Concord',
    'Sour Cherry',
    'Pear',
    'Peach',
  ],
  ['Dark Roast', 'Assam', 'Espresso', 'Ginger', 'Decaf', 'Jasmine', 'Chai', 'Irish Breakfast', 'Cocoa', 'Chicory'],
  [
    'Oat Bran',
    'Rice Crisps',
    'Toasted Corn',
    'Rye',
    'Grits',
    'Oatmeal',
    'Granola',
    'Cinnamon',
    'Wheat',
    'Maple',
  ],
  [
    'Oliva',
    'Balsamico',
    'Cider',
    'Aceto',
    'Chili Oil',
    'Rice Vinegar',
    'Peanut',
    'Olive Oil',
    'Sesame',
    'Vino Rosso',
  ],
  [
    'Pelati',
    'San Marzano',
    'Pears',
    'Sweet Corn',
    'Tuna',
    'Peas',
    'Anchovies',
    'Chickpeas',
    'Black Beans',
    'Artichokes',
  ],
  ['Ginger Ale', 'Birch Beer', 'Cola', 'Cream Soda', 'Arancia', 'Seltzer', 'Coffee Soda', 'Lime', 'Celery Tonic', 'Lemon'],
];
const cities = ['MOLINO', 'SHADY LANE', 'RAVEN', 'DAYLIGHT', 'FIORINO', 'Bella Casa', 'PIER 5'];
const hues = [
  '#193574',
  '#237f65',
  '#deab27',
  '#8e2219',
  '#e14721',
  '#ffbf23',
  '#3c4563',
  '#f9dbac',
  '#ad261a',
  '#144c37',
  '#873346',
  '#f6efcc',
  '#ebe4b4',
  '#829039',
  '#e77245',
];
function artwork(c, i, r) {
  const k = Math.floor(i / 10),
    a = i % 10;
  const bg = i === 50 || i === 51 ? '#edc543' : hues[(a * 11 + 5 * k) % 15],
    fg = (k * 4 + a) % 3 ? '#32221b' : '#05304b';
  const accent = hues[(a * 13 + 2 * k) % 11];
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  rect(0, 0, 240, 240, bg);
  if (a % 3 === 1) for (let j = 0; j < 22; j++) rect(11 * j, 0, 4, 240, '#ffdb9941');
  if (a % 4 === 3) {
    c.save();
    c.translate(127, 138);
    for (let j = 0; j < 18; j++) {
      c.rotate(pi / 9);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-12, -176);
      c.lineTo(8, -176);
      c.fillStyle = '#f9e4ca45';
      c.fill();
    }
    c.restore();
  }
  rect(0, 16, 240, 37, fg);
  ink(c, '#ffebc0', 'bold 26px Georgia', cities[k], 120, 43, 185, 'center');
  if (k === 5 && a <= 1) {
    for (let j = 0; j < 5; j++) {
      ellipse(c, 54 + j * 31, 156 + 17 * sin(j * 3), 27, 39, '#cf2a17', 0.526);
      ellipse(c, 70 + j * 29, 129, 11, 21, '#39642c', 1.24);
    }
  } else if (k === 1 || k === 4 || k === 6) {
    for (let j = 0; j < 6; j++) {
      ellipse(
        c,
        111 + 38 * cos(j * 1.1),
        145 + 22 * sin(j * 1.1),
        23,
        31,
        k === 4 ? '#616823' : accent,
        r(-0.8, 0.8),
      );
      ellipse(c, 119 + 38 * cos(j * 1.1), 132 + 22 * sin(j * 1.1), 5, 8, '#ffffff88');
    }
    ellipse(c, 121, 116, 35, 11, '#42723b', -0.5);
  } else {
    ellipse(c, 120, 151, 73, 43, fg);
    ellipse(c, 120, 146, 69, 41, '#e9bc66');
    for (let j = 0; j < 21; j++) {
      const x = r(71, 169),
        y = r(123, 169);
      ellipse(c, x, y, 5, 13, j % 3 ? '#fff3aa' : accent, r(-1, 1));
    }
  }
  rect(12, 61, 216, 47, '#fff4ce');
  ink(c, fg, a % 2 ? 'italic bold 34px Georgia' : 'bold 33px Arial', labels[k][a], 120, 97, 195, 'center');
  rect(0, 202, 240, 25, accent);
  ink(
    c,
    '#fffce4',
    'bold 16px Arial',
    ['NET WT 16 OZ (454 g)', 'PRODUCT OF ITALY', 'STORE IN A COOL PLACE', 'PACKED IN BROOKLYN'][a % 4],
    120,
    221,
    160,
    'center',
  );
  stains(c, r, 129);
}
const shelfColors = [0x304384, 0x6a2221, 0xa96b35, 0xce8236, 0x4a5223, 0xb72c19, 0xb78931];
export function groceries(idx, row, y, width, rows) {
  if (!shapes.wrapLabel) {
    shapes.wrapLabel = new T.CylinderGeometry(0.5, 0.5, 1, 22, 1, true, -1.367, 2.734);
    editions('grocer', artwork, 110, 70);
  }
  const headroom = 2.206 / rows - 0.061;
  let x = -width / 2 + 0.078;
  let lot = 0;
  while (x < width / 2 - 0.16) {
    const a = (row * 3 + lot * 7 + idx * 2) % 10,
      num = idx * 10 + a;
    const jar = idx === 1 || (idx === 2 && a % 2 === 0),
      bottle = idx === 4 || idx === 6,
      tin = idx === 5;
    const h = headroom * r(0.613, 0.982);
    const b = bottle ? r(0.077, 0.126) : tin || jar ? r(0.109, 0.162) : r(0.123, 0.216);
    const depth = jar || tin || bottle ? b : 0.168;
    const pitch = r(0.009, 0.031) + b;
    const stack = tin && a % 3 === 0 ? 2 : 1;
    const count = Math.min(Math.floor((width / 2 - x - 0.06) / pitch), Math.floor(r(2.44, 5.1)));
    if (count === 0) break;
    const color = jar
      ? [0x812b28, 0xab4a13, 0x591822, 0x4f3518][a % 4]
      : bottle
        ? [0x293d1c, 0x676828, 0x3f211b][a % 3]
        : shelfColors[idx];
    for (let j = 0; j < count; j++) {
      const X = x + pitch * (j + 0.5),
        z = r(0.319, 0.358) - depth / 2;
      if (r() < 0.091) continue;
      for (let l = 0; l < stack; l++) {
        const H = h / stack,
          Y = y + l * H;
        group(X, Y, z, r(-0.112, 0.128), () => {
          if (tin || jar || bottle) {
            const H1 = H * (bottle ? 0.662 : 0.895),
              cap = tin || a % 2 === 1 ? 0x976d35 : 0x3e291d;
            pole(0, H1 / 2, 0, b * 0.49, H1, color, 'white', tin ? 'metal' : 'dew');
            const top = H - 0.015;
            if (bottle) {
              add('cap', 0, H1 + 0.031, 0, b, 0.065, b, color, 'white', 0, 0, 0, 'dew');
              pole(0, 0.5 * (top + H1 + 0.043), 0, b * 0.193, top - H1 - 0.043, color, 'white', 'dew');
              pole(0, H1 + 0.064, 0, b * 0.209, 0.015, cap);
            }
            pole(
              0,
              (H + top) / 2 - 0.002,
              0,
              b * (bottle ? 0.22 : 0.506),
              tin ? 0.008 : 0.019,
              cap,
              'white',
              'metal',
            );
            if (!bottle) pole(0, (H1 + top) * 0.5, 0, b * 0.441, Math.max(0.006, top - H1), color);
            if (tin) pole(0, 0.003, 0, b * 0.503, 0.006, brass, 'white', 'metal');
            const height = H1 * (tin ? 0.981 : jar ? 0.656 : 0.805);
            add('wrapLabel', 0, H1 * 0.496, 0, b, height, b, num, 'grocer', 0, 0, 0, 'edition');
          } else {
            box(0, H * 0.5, 0, b, H, depth, hToColor(num));
            plate('grocer', num, 0, H * 0.5, depth / 2 + 0.001, b, H);
            box(0, H - 0.013, 0, b + 0.001, 0.004, depth + 0.001, 0xc49969);
          }
        });
      }
    }
    const rate = 2 + ((num + idx) % 9) + ['.29', '.99', '.49', '.25'][num % 4];
    sign(
      'deliPrice' + num,
      '$' + rate,
      x + 0.093,
      y - 0.028,
      0.376,
      0.114,
      0.047,
      a % 4 === 1 ? '#f8cb2c' : '#ffead0',
      '#302119',
      'Arial',
      0,
      r(-0.09, 0.09),
    );
    x += count * pitch + 0.015;
    lot++;
  }
}
function hToColor(n) {
  return parseInt(hues[((n % 10) * 11 + 5 * Math.floor(n / 10)) % 15].slice(1), 16);
}
const kraft = 0xd0a46b,
  wine = 0x892826,
  spruce = 0x1d5044;
function sausage(x, y, z) {
  const hue = r() < 0.74 ? 0xb05b3d : 0xca934c;
  const length = r(0.31, 0.552);
  const a = r(-0.054, 0.109);
  group(
    x,
    y,
    z,
    a,
    () => {
      line(0, 0, 0, 0, -0.092, 0, 0.003, cream);
      add('ball', 0, -0.097 - length / 2, 0, 0.119, length, 0.118, hue, 'stone');
      for (let j = 0; j < 10; j++) {
        const t = (j - 4.5) / 5;
        ring(0, -0.097 - (1 + t) * length * 0.5, 0, 0.061 * Math.sqrt(1 - t * t), 0.0028, 0xc8a77a, pi / 2);
      }
      pole(0, -0.11 - length * 0.5, 0, 0.061, 0.096, cream);
      sign('salameMer', 'FELINO|CASA', 0, -0.111 - length * 0.5, 0.062, 0.081, 0.071, null, '#a3391f');
    },
    1,
    0.03,
    r(-0.075, 0.062),
  );
}
function dairy(x, y, z) {
  const h = r(0.53, 0.84);
  line(x, y, z, x, y - 0.31, z, 0.005, kraft);
  group(x, y - h * 0.577, z, 0.17, () => {
    add('cap', 0, -0.019, 0, 0.255, h * 0.72, 0.259, 0xefbd6f);
    ball(0, -h * 0.337, 0, 0.254, 0.188, 0.251, 0xdeb064);
    ball(0, h * 0.315, 0, 0.168, 0.159, 0.169, 0xf0c373);
    for (let k = 0; k < 4; k++) {
      const a = k * pi * 0.5 + 0.59;
      line(
        0.087 * sin(a),
        h * 0.341,
        0.087 * cos(a),
        0.133 * sin(a),
        -0.334 * h,
        0.133 * cos(a),
        0.0037,
        0x886439,
      );
      line(0.133 * sin(a), -0.334 * h, 0.133 * cos(a), 0, -h * 0.34 - 0.093, 0, 0.0035, 0x886439);
      line(0.087 * sin(a), h * 0.341, 0.087 * cos(a), 0, h * 0.577, 0, 0.0046, pale);
    }
    for (let j = -2; j <= 2; j++) ring(0, j * h * 0.146, 0, 0.11 - 0.011 * j, 0.003, 0x927137, pi / 2);
    ring(0, h * 0.319, 0, 0.092, 0.008, 0xab7847, pi / 2);
    sign(
      'prov',
      'PROVOLONE|affumicato',
      0,
      0.005,
      0.117,
      0.136,
      0.098,
      '#922c25',
      '#ffeabb',
      'Georgia',
      0,
      -0.11,
    );
  });
}
const pale = 0xeddfbb;
function bulb(x, y, z) {
  for (let k = 0; k < 7; k++) {
    let a = (k * 2 * pi) / 7;
    add(
      'ball',
      x + 0.017 * sin(a),
      y,
      z + 0.017 * cos(a),
      0.027,
      0.037,
      0.022,
      k % 2 ? 0xe4cea8 : 0xd6b996,
      'white',
      0.44,
      a,
    );
  }
  pole(x, y - 0.016, z, 0.009, 0.006, 0xa77347);
  line(x, y, z, x + 0.009, y + 0.044, z, 0.009, pale, 'twig');
}
function garlic(x, y, z) {
  line(x, y, z, x, y - 0.116, z, 0.0052, pale);
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4;
    const v = y - 0.127 - j * 0.027;
    const X = x + 0.029 * sin(a),
      Z = z + 0.031 * cos(a);
    line(x, v + 0.064, z, X, v, Z, 0.009, 0xae8c51, 'twig');
    bulb(X, v, Z);
  }
}
function herbs(x, y, z) {
  line(x, y, z, x, y - 0.166, z, 0.003, pine);
  for (let k = 0; k < 13; k++) {
    const a = 2.4 * k;
    const d = r(0.028, 0.16),
      l = r(0.15, 0.416);
    const at = (v) => [x + d * sin(a) * v, y - 0.117 - v * l, z + d * cos(a) * v];
    line(...at(0), ...at(1), 0.003, 0x735d29, 'twig');
    for (let i = 0; i < 8; i++) {
      const [X, Y, Z] = at(0.27 + i * 0.087);
      line(
        X,
        Y,
        Z,
        X + 0.04 * sin(a + i),
        Y - 0.042,
        Z + 0.04 * cos(a + i),
        0.005,
        [0x697632, 0x587033, 0x445517][i % 3],
        'twig',
      );
    }
  }
}
const pine = 0x7c4b29;
export function delicatessen() {
  for (let s of [-1, 1]) {
    line(s * 1.541, 2.964, -0.144, s * 1.541, 3.882, -0.144, 0.017, iron);
    line(s * 1.021, 3.223, -0.721, s * 1.021, 3.871, -0.721, 0.014, brass);
  }
  line(-1.697, 2.994, -0.144, 1.712, 2.994, -0.144, 0.022, brass);
  line(-1.324, 3.212, -0.721, 1.284, 3.212, -0.721, 0.012, brass);
  for (let j = 0; j < 9; j++) sausage(-0.682 + j * 0.167, 3.211, -0.721);
  for (let s of [-1, 1]) {
    dairy(s * 1.013, 2.994, -0.144);
    dairy(s * 1.32, 2.994, -0.144);
    garlic(s * 1.586, 2.994, -0.147);
    herbs(s * 0.721, 2.994, -0.144);
  }
  for (let j = 0; j < 3; j++) garlic(-0.519 + j * 0.109, 2.994, -0.144);
  box(0.261, 2.681, -0.144, 0.504, 0.251, 0.081, dark);
  for (let x of [0.095, 0.43]) line(x, 2.994, -0.144, x, 2.777, -0.144, 0.0037, iron);
  const now = paper('nowServing', 'NOW SERVING|42', 0.465, 0.219, '#331916', '#ff7140', 'Courier');
  print(0.261, 2.68, -0.102, 0.465, 0.219, now, 0, 0, 0, 'display');
  // Ticket 43 is next up. Benny tears the number tabs along the V.
  group(-1.303, 1.483, -0.147, -0.221, () => {
    pole(0, 0.12, 0, 0.019, 0.242, iron);
    add('pole', 0, 0.271, 0, 0.231, 0.117, 0.231, 0xd3442b, 'white', 0, 0, pi / 2);
    box(0, 0.242, 0.089, 0.118, 0.088, 0.087, 0xc63a1f, 'white', 0, 0.182);
    box(0, 0.236, 0.134, 0.094, 0.013, 0.027, 0x221c14);
    add('pole', -0.061, 0.271, 0, 0.061, 0.012, 0.061, brass, 'white', 0, 0, pi / 2);
    print(
      0,
      0.212,
      0.171,
      0.076,
      0.079,
      paper('deli43', '43', 0.076, 0.079, '#ffecca', '#a01f14', 'Arial'),
      0,
      -0.735,
    );
  });
  group(-0.889, 1.481, -0.535, 0, () => {
    for (let s of [-1, 1]) box(s * 0.303, 0.122, 0, 0.024, 0.239, 0.043, iron);
    add('pole', 0, 0.179, 0, 0.188, 0.577, 0.188, cream, 'white', 0, 0, pi / 2);
    box(0, 0.031, -0.104, 0.617, 0.009, 0.173, 0xffebbf);
    line(-0.305, 0.053, -0.129, 0.305, 0.053, -0.129, 0.008, brass);
    add('pole', 0, 0.178, 0, 0.033, 0.64, 0.033, 0x714422, 'white', 0, 0, pi / 2);
  });
  // Condiments and stacks of prepared paper. A length of red and
  // white butcher's twine is still looped over the brass handle.
  for (let j = 0; j < 42; j++) {
    const x = 0.741,
      Y = 1.505 + j * 0.004;
    ring(
      x,
      Y,
      -0.357,
      0.054 + 0.024 * sin((j * pi) / 42),
      0.008,
      j % 3 ? cream : 0xba3026,
      pi / 2 + 0.041 * sin(j * 0.74),
    );
  }
  for (let j = 0; j < 42; j++) {
    const t = j / 42,
      v = (j + 1) / 42;
    const at = (q) => [0.804 + 0.282 * q, 1.569 - 0.073 * sin(q * pi), -0.376 + 0.073 * q];
    line(...at(t), ...at(v), 0.0021, j % 2 ? red : cream);
  }
  box(-0.317, 1.483, -0.736, 0.673, 0.006, 0.211, 0xe9d9b6);
}
const dark = 0x242420,
  red = 0xc73921;
function potato(x, y, z, k) {
  add('ball', x, y, z, 0.074, 0.068, 0.094, k % 3 ? 0xe2b664 : 0xb58141, 'stone', r(), r(), r());
}
export function restock() {
  // Vertical strips of packets, clipped to spring hooks. They crowd
  // the counter without ever projecting into the through aisle.
  for (let s of [-1, 1]) {
    const X = s < 0 ? -5.02 : -9.476;
    group(X, 0, -2.12, 0, () => {
      for (let j = -1; j <= 1; j++) {
        const x = j * 0.189;
        line(x, 2.51, 0, x, 0.984, 0.113, 0.006, brass);
        for (let k = 0; k < 6; k++) {
          const yy = 2.361 - k * 0.231;
          box(
            x,
            yy,
            0.052 + k * 0.017,
            0.169,
            0.224,
            0.044,
            0xe5a536,
            'white',
            0.033 * k,
            0.067,
            0.04 * cos(k + j),
          );
          plate(
            'grocer',
            j < 0 ? 25 : j ? 52 : 1,
            x,
            yy,
            0.077 + k * 0.017,
            0.166,
            0.211,
            0.033 * k,
            0.067,
            0.04 * cos(k + j),
          );
          box(x, yy + 0.103, 0.099 + 0.016 * k, 0.026, 0.031, 0.012, iron);
        }
      }
    });
  }
  group(-8.771, 0, 5.228, pi / 2, () => {
    wall(0, 0.447, 0, 0.397, 0.894, 0.794, 0x3f5140);
    box(0, 0.901, 0, 0.411, 0.027, 0.811, 0x815130, 'wood');
    for (let i = 0; i < 3; i++) {
      const y = 0.119 + 0.254 * i;
      box(0, y, 0.415, 0.378, 0.191, 0.062, oak);
      plate('grocer', i + 2, 0, y, 0.448, 0.369, 0.184);
    }
    till(0, 0.916, 0, 0.759, 0x474340, '6.87');
  });
  group(-10.331, 0, -1.994, 0.139, () => {
    solid(0, 0.305, 0, 0.857, 0.619, 0.486);
    for (let k = -3; k <= 3; k++) box(0.142 * k, 0.053, 0, 0.132, 0.096, 0.493, 0xb68b65, 'wood');
    for (let x of [-0.221, 0.177]) {
      add('cap', x, 0.365, 0, 0.389, 0.562, 0.411, 0xc29c6f, 'white', 0, 0, 0, 'velvet');
      ring(x, 0.632, 0, 0.139, 0.023, 0xbfa07d, pi / 2);
      for (let k = 0; k < 24; k++)
        potato(
          x + 0.101 * sin(k * 2.39) * Math.sqrt(k / 24),
          0.683 - (0.048 * k) / 24,
          0.106 * cos(k * 2.39) * Math.sqrt(k / 24),
          k,
        );
      sign(
        'idaho',
        'POTATOES|5 LB   3.99',
        x,
        0.379,
        0.187,
        0.202,
        0.171,
        '#e3caa1',
        '#663520',
        'Arial',
        0,
        0.036,
      );
    }
  });
  // The chalk menu hangs above the end refrigeration bank.
  canvas(
    'chalkLentil',
    513,
    472,
    (c, w, h) => {
      c.fillStyle = '#1b2923';
      c.fillRect(0, 0, w, h);
      ink(c, '#f2cb64', hand('benny at the deli counter', 64, 'chalk'), 'Soup today', 25, 87, 420);
      ink(c, '#fff3da', hand('benny at the deli counter', 46, 'chalk'), 'LENTIL & THYME', 27, 154, 453);
      c.strokeStyle = '#e1e7ca';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(16, 172);
      c.lineTo(462, 183);
      c.stroke();
      for (let [j, t] of ['CUP  4    /   BOWL  6', 'HEROES ON SEEDS', 'ASK FOR A PICKLE'].entries())
        ink(c, j === 1 ? '#edb1a0' : '#e9eedf', hand('benny at the deli counter', 38, 'chalk'), t, 28, 263 + j * 69);
      stains(c, r, 1603, w, h);
    },
    false,
    146000,
  );
  group(-11.485, 0, -1.201, pi / 2, () => {
    box(0, 3.051, 0, 1.401, 1.115, 0.086, 0x935f36, 'wood');
    print(0, 3.061, 0.045, 1.316, 1.003, 'chalkLentil');
    for (let x of [-0.407, 0.407]) line(x, 3.536, 0, x, 3.885, 0, 0.013, iron);
  });
  group(-4.55, 0, 2.987, -pi / 2, () => {
    wall(0, 0.412, 0, 0.972, 0.823, 0.587, 0x29513b, 'wood');
    box(0, 0.833, 0, 1.041, 0.054, 0.641, 0x855330, 'wood');
    for (let k = 0; k < 5; k++)
      box(
        0.013 * k,
        0.871 + k * 0.014,
        0,
        0.676,
        0.012,
        0.484,
        [oak, 0xa6784d, 0x99774e][k % 3],
        'white',
        0.033 * k,
      );
    biscuit();
  });
}
const oak = 0xb27741;
function biscuit() {
  canvas('honeyStripes', 384, 192, (c, w, h) => {
    const r = variation(3511);
    c.fillStyle = '#d99a5a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 13; i++) {
      const x = i * 30;
      c.fillStyle = i % 2 ? '#a2592f' : '#a5643a';
      c.beginPath();
      c.moveTo(x - 8, 0);
      c.quadraticCurveTo(x + 14, 49, x - 2, r(116, 167));
      c.quadraticCurveTo(x - 13, 83, x - 8, 0);
      c.fill();
    }
    for (let i = 0; i < 8503; i++) {
      c.fillStyle = r() < 0.5 ? '#fff4df68' : '#52221859';
      c.fillRect(r(0, w), r(0, h), 0.771, r(1, 9));
    }
  });
  group(0, 0.94, 0, -0.147, () => {
    const fur = (x, y, z, w, h, d, shade = 0xffffff, rx = 0, rz = 0) =>
      add('ball', x, y, z, w, h, d, shade, shade === 0xffffff ? 'honeyStripes' : 'white', rx, 0, rz, 'fur');
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeScale(1, 1 + 0.022 * cos(t * 2.366), 1),
      () => {
        fur(0.022, 0.088, -0.049, 0.493, 0.224, 0.275);
        fur(0.168, 0.079, 0.028, 0.202, 0.187, 0.249);
        fur(-0.111, 0.079, -0.044, 0.249, 0.194, 0.238);
        fur(0.018, 0.081, 0.04, 0.239, 0.117, 0.143, cream);
      },
      12,
    );
    for (let j = 0; j < 24; j++) {
      let a = j * 0.093;
      fur(
        0.209 - 0.178 * (1 - cos(a)),
        0.049 - 0.001 * j,
        0.04 + 0.129 * sin(a),
        0.093 - j * 0.0018,
        0.077 - j * 0.0014,
        0.079 - j * 0.0016,
        j >= 20 ? cream : j % 5 < 2 ? 0xb56531 : 0xd59854,
      );
    }
    fur(-0.171, 0.088, 0.078, 0.162, 0.139, 0.151);
    for (let s of [-1, 1]) {
      fur(-0.174 + 0.044 * s, 0.026, 0.14, 0.065, 0.044, 0.084, cream);
      fur(-0.172 + s * 0.017, 0.067, 0.14, 0.043, 0.041, 0.049, 0xffe4b7);
      fur(-0.17 + s * 0.036, 0.091, 0.146, 0.042, 0.005, 0.005, 0x382216, 0.019, 0.12 * s);
      const x = -0.171 + s * 0.052;
      animateParts(
        x,
        0.137,
        0.067,
        (m, t) => m.makeRotationX(0.244 * (0.5 + 0.5 * cos(t * 1.96 + s * 0.719)) ** 32),
        () => {
          add('twig', x, 0.158, 0.067, 0.053, 0.07, 0.043, 0xc67e3b, 'white', 0.134, 0, -s * 0.46);
          add('twig', x, 0.158, 0.076, 0.041, 0.061, 0.037, 0xd9a48b, 'white', 0.134, 0, -s * 0.46);
        },
        8,
      );
      for (let j = -1; j < 3; j++)
        line(
          x - s * 0.031,
          0.066 + 0.004 * j,
          0.157,
          x + 0.042 * s,
          0.064 + j * 0.013,
          0.17,
          0.00036,
          cream,
          'rod',
        );
    }
    fur(-0.17, 0.07, 0.164, 0.019, 0.011, 0.009, 0x9f5143);
  });
}

// Tiny archival finds inside the baseboard. An ordinary subway token,
// a Lincoln cent, a bridge centennial stamp and the imprint of the
// plasterer's hand survive behind Benny's provisions.
export function readingRoom() {
  const r = variation(73471);
  canvas(
    'bridge1983',
    466,
    245,
    (c, w, h) => {
      c.fillStyle = '#f6e0ae';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#393258';
      c.fillRect(8, 8, w - 16, h - 16);
      c.strokeStyle = '#ead5ac';
      c.lineWidth = 2;
      c.strokeRect(17, 17, w - 34, h - 34);
      ink(c, '#ffe8c0', 'bold 21px Georgia', 'BROOKLYN BRIDGE   •   1883 – 1983', 234, 43, 360, 'center');
      ink(c, '#ffe8c0', 'bold 19px Georgia', 'UNITED STATES POSTAGE', 232, 220, 312, 'center');
      for (let s of [-1, 1]) {
        ink(c, '#f4deb0', 'bold 36px Georgia', '20¢', 232 + s * 181, 216, 61, 'center');
        let x = 232 + s * 113;
        c.fillStyle = '#e8c8a4';
        c.fillRect(x - 20, 71, 42, 115);
        for (let j of [-1, 0, 1]) {
          c.fillRect(x - 3 + 19 * j, 57, 7, 28);
          c.fillStyle = '#321f49';
          c.fillRect(x - 14 + j * 10, 91, 5, 42);
          c.fillStyle = '#efd7ad';
        }
        c.beginPath();
        c.moveTo(x, 70);
        c.quadraticCurveTo(x - 69 * s, 145, 232, 126);
        c.stroke();
        for (let j = 0; j < 14; j++) {
          const t = j / 14;
          c.fillRect(232 + s * 113 * t, 128 - t * t * 57, 1.5, 19 + t * t * 57);
        }
      }
      c.fillRect(29, 139, 408, 9);
      for (let j = 0; j < 49; j++) c.fillRect(r(57, 406), r(164, 194), r(5, 54), 1.8);
      const p = variation(1757);
      stains(c, p, 2401, w, h);
    },
    false,
    92000,
  );
  print(-0.08, 0.133, -0.808, 0.251, 0.126, 'bridge1983');
  canvas('pocketChange', 219, 219, (c, w, h) => {
    c.fillStyle = '#bb6a3d';
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    const bright = '#f2b571';
    ink(c, bright, 'bold 14px Georgia', 'LIBERTY', -99, 9, 73);
    ink(c, bright, 'bold 18px Georgia', '1979', 42, 37, 43);
    for (let j = 0; j < 2; j++) {
      c.translate(-1, -3);
      c.fillStyle = j ? bright : '#51260e';
      c.beginPath();
      c.moveTo(-53, 65);
      c.lineTo(-16, 16);
      c.bezierCurveTo(-79, -74, 31, -96, 26, -36);
      c.lineTo(39, -12);
      c.lineTo(29, -12);
      c.lineTo(27, 14);
      c.lineTo(15, 18);
      c.lineTo(41, 62);
      c.fill();
    }
    c.rotate(-1.19);
    for (let l of 'IN GOD WE TRUST') {
      ink(c, bright, 'bold 12px Georgia', l, 0, -86, 14, 'center');
      c.rotate(0.156);
    }
  });
  group(0.089, 0, -0.367, 0.412, () => {
    box(0, 0.00017, 0, 0.118, 0.00034, 0.069, 0xe3ba77);
    flat('fareTiny', 'ONE FARE  •  CHANGE', 0, 0.00039, -0.023, 0.104, 0.014, null, '#594632', 'Courier');
    add('subwayToken', -0.027, 0.00041, 0, 1, 1, 1, 0xb37e3a, 'white', -pi / 2, 0.038, 0, 'alloy');
    print(-0.027, 0.00207, 0, 0.023, 0.023, 'tokenPress', 0.038, -pi / 2);
    pole(0.022, 0.00113, 0.006, 0.00961, 0.00153, 0xa85229, 'white', 'metal');
    add(
      'pole',
      0.022,
      0.00196,
      0.006,
      0.0186,
      0.000114,
      0.0186,
      0xffffff,
      'pocketChange',
      0,
      0.137,
      0,
      'metal',
    );
    ring(0.022, 0.002, 0.006, 0.00947, 0.00022, 0xe6966a, pi / 2);
  });
  for (let k = 0; k < 7; k++) {
    let y = 0.02 + k * 0.032;
    box(1.139, y, -0.799, 0.704, 0.024, 0.009, k % 2 ? 0x8e694a : 0x96663c, 'wood');
    for (let j = 0; j < 24; j++) {
      add(
        'seed',
        0.824 + j * 0.026,
        y - 0.016,
        -0.795,
        0.038,
        r(0.008, 0.021),
        r(0.008, 0.031),
        0xbaa285,
        'stone',
      );
    }
  }
  sign(
    'plasterMark',
    'Wm. Doyle   •   Oct 1871   /   Whoever reads this, good luck',
    1.143,
    0.131,
    -0.786,
    0.617,
    0.042,
    '#ae8352',
    '#503624',
    'hand:wm doyle plasterer 1871:pencil',
    0,
    -0.011,
  );
  group(1.181, 0, -0.339, 0.034, () => {
    const p = variation(815);
    for (let k = 0; k < 63; k++) {
      const a = 2.399 * k,
        d = p(0.049, 0.105);
      box(
        d * sin(a),
        0.001 + 0.00093 * k,
        d * cos(a),
        p(0.052, 0.105),
        0.0012,
        0.013,
        k % 13 === 0 ? 0xd6a028 : k % 3 ? 0xddd6b8 : 0x8d5c3c,
        'white',
        a,
        0.133 * cos(a),
        p(-0.33, 0.34),
      );
    }
    for (let k = 0; k < 6; k++) {
      const a = 2.3 * k;
      flat(
        'tillNest' + k,
        ['46 HUDSON', 'PICKLE   .50', 'TOTAL  7.62', 'RECEIPT', 'OCT 28', 'NO CHANGE'][k],
        0.086 * sin(a),
        0.061,
        0.086 * cos(a),
        0.071,
        0.014,
        '#f2eddb',
        '#333127',
        'Courier',
        a,
      );
    }
    flat(
      'nov12',
      'THE MORNING PAPER    /   NOV 12 1918|ARMISTICE  —  CROWDS IN THE STREETS',
      0.122,
      0.00032,
      0.142,
      0.211,
      0.089,
      '#d4b985',
      '#372922',
      'Georgia',
      -0.354,
    );
  });
}
