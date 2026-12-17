import { canvas } from './render.js';
import { variation } from './street-trees.js';
import { panel, stitch } from './wardrobe.js';
const { sin, cos, PI, abs, max, pow } = Math;

// Pocket-sized printed matter travels with its owner, packed in six
// cells instead of allocating separate materials for animated props.
export function pocketPrint() {
  canvas(
    'personal',
    768,
    512,
    (c) => {
      const ink = '#242523',
        blue = '#2c4858',
        gold = '#ce9c48',
        cream = '#f6ead3',
        red = '#98342b';
      const paper = (i, col) => {
        c.setTransform(1, 0, 0, 1, (i % 3) * 256, Math.floor(i / 3) * 256);
        c.fillStyle = col;
        c.fillRect(0, 0, 256, 256);
        c.textAlign = 'center';
      };
      function type(text, x, y, font, col, max = 227) {
        c.font = font;
        c.fillStyle = col;
        c.fillText(text, x, y, max);
      }
      paper(0, '#c3955c');
      c.strokeStyle = '#773320';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(128, 121, 103, 64, -0.04, 0, PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(128, 121, 96, 58, -0.04, 0, PI * 2);
      c.stroke();
      type('HUDSON', 128, 119, 'bold 39px Georgia', '#712e1d', 173);
      type('M A R K E T', 129, 143, 'bold 18px Arial', '#712e1d', 156);
      type('46 HUDSON  •  WE DELIVER', 128, 215, 'bold 13px Arial', '#712e1d');
      type('USE ME AGAIN', 129, 235, 'bold 10px Arial', '#712e1d');
      paper(1, '#d2452d');
      c.fillStyle = '#1d5541';
      c.fillRect(0, 4, 256, 42);
      type('POMODORI PELATI', 128, 33, 'bold 23px Georgia', cream);
      c.fillStyle = cream;
      c.fillRect(0, 62, 256, 41);
      type('SAN MARZANO', 128, 92, 'bold 34px Georgia', red);
      type('Conserva  •  Napoli', 128, 132, 'italic 22px Georgia', cream);
      type('NET WT 28 OZ', 128, 236, 'bold 18px Arial', cream);
      paper(2, '#e2e5e4');
      c.fillStyle = '#263e51';
      c.fillRect(0, 0, 256, 47);
      type('5:05                          5G', 128, 17, 'bold 17px Arial', cream);
      type('NIGHT FARE   •   SET', 128, 37, 'bold 17px Arial', cream);
      function bubble(x, y, message, mine = false) {
        c.fillStyle = mine ? '#207560' : '#fdfdfa';
        c.fillRect(x, y, 199, 20);
        type(message, x + 100, y + 15, 'bold 16px Arial', mine ? cream : ink, 188);
      }
      bubble(13, 63, 'Did we get the cab?');
      bubble(43, 93, '37B. take six.', true);
      bubble(43, 116, 'Did you see his face?', true);
      bubble(13, 147, 'The glove killed me.');
      bubble(13, 171, 'Bring him to wrap.');
      type('Message…', 75, 235, '17px Arial', blue);
      paper(3, '#d0933b');
      c.fillStyle = blue;
      c.fillRect(21, 17, 214, 222);
      type('EARL', 128, 93, 'bold 56px Georgia', cream);
      type('GREY', 128, 153, 'bold 54px Georgia', cream);
      type('BERGAMOT', 128, 201, 'bold 23px Arial', gold);
      paper(4, cream);
      type('8G47     •     TRIPS', 128, 41, 'bold 24px Arial', blue);
      c.fillStyle = red;
      c.fillRect(15, 49, 226, 4);
      type('29 OCT   /   SAL', 128, 83, 'italic 27px Georgia', ink);
      type('15:55    W. 10    CASH', 128, 121, '21px monospace', blue);
      type('16:12    CHARLES    $0', 128, 154, '21px monospace', blue);
      type('16:25    BREAK', 128, 185, '21px monospace', blue);
      paper(5, cream);
      type('No. 289', 128, 105, 'bold 46px Georgia', ink);
      type('BRASS & BELL', 128, 169, 'bold 22px Arial', red);
      c.resetTransform();
    },
    false,
    768 * 512,
    true,
  );
}
function baguette(b, r) {
  const crust = (u, v, gain = 0) => {
    const a = u * 2 * PI;
    const w =
      (41.4 + 2 * sin(3 * a + v * 14) + 0.944 * sin(11 * a - 27 * v)) * pow(max(0.007, sin(v * PI)), 0.273);
    const s = sin(a),
      c = cos(a);
    return [
      -61 - 88 * v + (w + gain) * s,
      1167 + 357 * v + 5 * s * w * 0.049,
      237 + 29 * v + c * (w * 0.873 + gain),
      0.938 + 0.078 * sin(5 * a + 12 * v),
    ];
  };
  panel(b, 27, 34, crust, 0xca7c36, 21);
  for (let k = 0; k < 4; k++) {
    const slash = (u, v) =>
      crust(0.411 * (u - 0.5), 0.342 + 0.153 * k + 0.097 * u + 0.061 * sin(PI * u) * v, 2.878 * sin(PI * u));
    panel(b, 16, 4, slash, 0xefa951, 21);
    stitch(b, 16, (t) => slash(t, 0.088), 0xa0592b, 1.44);
    stitch(b, 16, (t) => slash(t, 0.658), 0xedbd80, 1.59);
  }
  for (let k = 0; k < 76; k++) {
    const u = r(-0.34, 0.34),
      v = r(0.34, 0.956);
    const [x, y, z] = crust(u, v, 0.517);
    b.ell(x, y, z, r(0.67, 1.9), r(0.69, 2.34), 0.743, k % 4 ? 0xdfb17f : 0x8f4929, -0.24, 6);
  }
}
function tin(b) {
  const x = 11,
    z = 294;
  b.loft(
    [
      [1196, 48, 48, x, z],
      [1313, 48, 48, x, z],
    ],
    0xa72c1a,
    0,
    24,
  );
  panel(
    b,
    19,
    1,
    (u, v) => [x + 49 * sin((u - 0.5) * 3.07), 1198 + 113 * v, z + 49 * cos((u - 0.5) * 3.07)],
    0xffffff,
    16,
  );
  for (const y of [1194, 1309, 1314])
    b.loft(
      [
        [y, 49, 49, x, z],
        [y + 3, 49, 49, x, z],
      ],
      0xb6a285,
      11,
      27,
    );
  for (let j = 0; j < 3; j++)
    stitch(
      b,
      24,
      (t) => [x + (33 + j * 5) * sin(PI * 2 * t), 1317.5, z + (33 + j * 5) * cos(PI * 2 * t)],
      0xccb99d,
      0.92,
      1,
      11,
    );
  b.ell(x + 11, 1319, z, 17, 2.4, 6.6, 0x766656, 0, 10, 11);
}

function greens(b, r) {
  for (let i = 0; i < 9; i++) {
    const x = 43 + r(-32, 26),
      z = 224 + r(-33, 26),
      bent = r(24, 93),
      fall = r(-47, 46);
    b.tube([x, 1177, z], [x + 13, 1301, z + 6], 6.4, 0xc7cc87, 5.63, 9);
    b.ell(x, 1224, z, 8.89, 38.7, 8.62, 0xc4c484, -0.05, 10);
    for (let j = 0; j < 3; j++) {
      const h = r(61, 168);
      const phi = r(0, PI * 2),
        dx = bent + r(-23, 46),
        dz = fall + r(-31, 31);
      const leaf = (u, t) => {
        const w = (u - 0.5) * (8.11 + 3 * sin(PI * t)) * (1 - 0.851 * t * t * t);
        const x0 = x + 12 + t * dx + w * cos(phi);
        const y = 1283 + t * h + sin(PI * t) * (0.543 * h) + pow(abs(w) * 0.298, 2.4);
        const z0 = z + 5 + t * t * dz + sin(phi) * w;
        return [x0, y, z0, 0.683 + 0.186 * t + 0.274 * abs(u - 0.5)];
      };
      panel(b, 3, 10, leaf, [0x6d8938, 0x8caa47, 0x486d33, 0x407a4f][(i + j) % 4]);
      if (j === 0) stitch(b, 10, (t) => leaf(0.73, t), 0x88b447, 0.74);
    }
  }
}
function folded(b) {
  const colour = 0xc3955c;
  const front = (u, v, s = 1) => {
    const x = 2 * u - 1,
      y = 1014 + 254 * v;
    const gap = sin(21 * u + 2 * v) + 1.4 * sin(36 * u - 4 * v);
    const tension = sin(PI * u) * sin(PI * v);
    const crease = sin(22 * v + 12 * u) * pow(abs(x), 3);
    const lip = pow(v, 5) * (3.5 * gap + 2.81 * sin(49 * u + 3 * s));
    const w = 121 + 6 * v + 1.3 * cos(v * 11);
    const shift = -25 - (1 - v) * 8;
    return [
      shift + x * w,
      y + lip + 2.976 * crease,
      276 + s * (90 + 3 * v + 9.5 * tension + 3 * crease + 1.7 * gap * sin(PI * u)),
      0.954 + 0.042 * crease + 0.029 * gap - 0.087 * (1 - v),
    ];
  };
  for (const s of [-1, 1]) {
    panel(b, 30, 15, (u, t) => front(u, t, s), 0xffffff, 15);
    panel(
      b,
      30,
      2,
      (u, t) => {
        const p = front(u, 1 - t * 0.054, s);
        p[2] += s * 1.227;
        return p;
      },
      colour,
    );
    const side = (u, v) => {
      const a = front(s > 0 ? 1 : 0, v, -1),
        c = front(s > 0 ? 1 : 0, v, 1);
      const t = 1 - abs(2 * u - 1),
        bend = 17 * t * sin(v * 1.76);
      return [
        a[0] - s * bend + 1.336 * sin(31 * v + 6 * u),
        a[1] + u * (c[1] - a[1]) + 4.651 * sin(31 * u) * v ** 9,
        a[2] + (c[2] - a[2]) * u,
        0.918 - 0.239 * t,
      ];
    };
    panel(b, 11, 17, side, colour);
    stitch(b, 17, (t) => side(0.5, t), 0x89643e, 0.671);
  }
  b.flap(
    0xa57646,
    ...[
      [0, -1],
      [0, 1],
      [1, 1],
      [1, -1],
    ].map(([u, s]) => front(u, 0, s).slice(0, 3)),
  );
  b.flap(
    0x704325,
    ...[
      [0, -1],
      [0, 1],
      [1, 1],
      [1, -1],
    ].map(([u, s]) => front(u, 0.723, s).slice(0, 3)),
  );
}
export function groceries(b) {
  const r = variation(301);
  folded(b);
  // The top of the bag sticks a little to the wet stems.
  b.ell(-67, 1268, 309, 38, 39, 35, 0xb23c1b, 0, 16);
  b.tube([-67, 1301, 309], [-70, 1318, 308], 2.67, 0x624328, 1.498, 7);
  b.ell(-79, 1313, 309, 13, 4.41, 6.19, 0x648338, 0.377, 10);
  b.ell(57, 1254, 322, 28, 32, 31, 0x9b9942, 0.133, 12);
  b.ell(-24, 1252, 216, 34, 43, 36, 0x78803b, 0, 12);
  baguette(b, r);
  tin(b);
  greens(b, r);
}
