import { baysFor } from './addresses.js';
// Little prints, in the same inks as the tenants' rugs. Cut-paper shapes
// are drawn in canvas space to preserve fine lettering at tiny scales.
import { pi, group, wall, box, pole, plane, ball, ring, add, line } from './render.js';
import { label, brass, cream, iron } from './block.js';

export function printArt(c, i, ink, paper) {
  const black = '#282327',
    ochre = '#eeae59',
    ivory = '#ffeac7';
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  function disc(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fill();
  }
  function stroke(x, y, u, v, w, col) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function shape(points, col) {
    c.fillStyle = col;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
  }
  c.save();
  c.beginPath();
  c.rect(23, 94, 314, 269);
  c.clip();
  switch (i) {
    case 0:
      disc(182, 228, 123, ochre);
      for (const [x, y, r] of [
        [124, 167, 59],
        [239, 159, 53],
      ]) {
        disc(x, y, r, black);
        disc(x, y, 8, ivory);
        for (let k = 0; k < 6; k++)
          disc(
            x + 0.63 * r * Math.cos((k * pi) / 3),
            y + 0.63 * r * Math.sin((k * pi) / 3),
            r * 0.225,
            paper,
          );
      }
      rect(90, 218, 171, 74, black);
      shape(
        [
          [261, 239],
          [315, 219],
          [315, 292],
          [261, 269],
        ],
        black,
      );
      for (let k = 0; k < 8; k++) rect(99 + 10 * k, 229, 5, 44, ink);
      stroke(176, 285, 121, 366, 11, black);
      stroke(176, 285, 242, 366, 11, black);
      break;
    case 1:
      disc(225, 194, 80, ochre);
      for (let k = 0; k < 35; k++) rect(24, 269 + k * 3, 312, 1, k % 3 ? paper : black);
      shape(
        [
          [48, 251],
          [165, 109],
          [165, 247],
        ],
        ivory,
      );
      shape(
        [
          [186, 138],
          [268, 248],
          [186, 248],
        ],
        black,
      );
      stroke(175, 106, 175, 284, 6, ivory);
      shape(
        [
          [39, 272],
          [318, 272],
          [274, 309],
          [92, 309],
        ],
        black,
      );
      for (let j = 0; j < 5; j++) disc(119 + j * 32, 291, 5, ochre);
      break;
    case 2:
      // November still life.
      rect(49, 106, 258, 241, paper);
      disc(175, 214, 92, ink);
      for (let j = 0; j < 6; j++) {
        const x = 118 + 32 * j,
          y = 184 - 38 * Math.sin(j * 4);
        stroke(179, 279, x, y, 6, ivory);
        disc(x, y, 26, j % 2 ? ochre : '#993123');
        disc(x, y, 9, black);
      }
      shape(
        [
          [123, 221],
          [241, 221],
          [216, 319],
          [147, 319],
        ],
        black,
      );
      for (let j = -3; j <= 3; j++) stroke(179 + j * 15, 225, 179 + j * 11, 308, 3, ivory);
      break;
    case 3:
      for (const [x, y, r] of [
        [113, 170, 77],
        [246, 284, 75],
        [115, 316, 41],
        [247, 142, 36],
      ]) {
        disc(x, y, r, ivory);
        disc(x, y, r - 5, ink);
        for (let j = 0; j < 24; j++) {
          const a = (j * pi) / 12;
          stroke(
            x + (r - 16) * Math.cos(a),
            y + (r - 16) * Math.sin(a),
            x + r * Math.cos(a),
            y + r * Math.sin(a),
            7,
            ochre,
          );
        }
        disc(x, y, r * 0.52, black);
        disc(x, y, 14, ochre);
      }
      break;
    case 4:
      for (let j = 0; j < 7; j++) {
        const x = 49 + 44 * j,
          y = 123 + 72 * (0.5 + 0.5 * Math.sin(j * 9));
        rect(x - 16, y, 32, 322 - y, j % 2 ? black : ochre);
        for (let k = y; k < 316; k += 6) stroke(x - 16, k, x + 16, k + 6, 2, paper);
        for (const h of [y, 322]) rect(x - 21, h, 42, 8, ivory);
      }
      break;
    case 5:
      disc(148, 205, 102, ochre);
      for (let j = 0; j < 15; j++) {
        rect(j * 23, 297 - 4 * j, 20, 114, ivory);
        if (![2, 6].includes(j % 7)) rect(j * 23 + 14, 294 - 4 * j, 13, 57, black);
      }
      for (let i = 0; i < 3; i++) {
        disc(78 + i * 47, 218 - i * 27, 19, black);
        stroke(94 + i * 47, 218 - i * 27, 94 + i * 47, 132 - i * 27, 7, black);
      }
      break;
    case 6:
      rect(82, 114, 196, 139, paper);
      for (let k = 0; k < 6; k++) rect(93, 134 + 12 * k, k === 5 ? 73 : 161, 4, black);
      rect(57, 207, 246, 36, black);
      rect(43, 214, 274, 20, ivory);
      shape(
        [
          [76, 235],
          [284, 235],
          [324, 332],
          [39, 332],
        ],
        black,
      );
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 10; j++) disc(79 + 22 * j + (k % 2) * 6, 251 + 22 * k, 8, ochre);
      rect(107, 313, 141, 9, ivory);
      break;
    case 7:
      for (let k = 0; k < 9; k++) stroke(180, 188, -112 + k * 71, 360, 6, paper);
      shape(
        [
          [45, 109],
          [315, 109],
          [261, 244],
          [101, 244],
        ],
        ochre,
      );
      rect(98, 136, 164, 63, black);
      for (let j = 0; j < 4; j++) rect(105 + 40 * j, 144, 29, 43, ink);
      disc(134, 221, 11, ivory);
      disc(224, 221, 11, ivory);
      break;
  }
  c.restore();
  for (let k = 0; k < 4700; k++)
    rect((k * 3619) % 359, (k * k * 83) % 463, 1 + (k % 3), 1, k % 2 ? '#f6d48922' : '#22131828');
}

const oak = 0xbc8150,
  walnut = 0x794128,
  ink = 0x252426;
function teaTable(id, accent) {
  // Built from the end of a packing crate. The taper of the legs leaves
  // open space underneath for little explorers.
  const h = 0.413;
  for (const s of [-1, 1])
    for (const a of [-1, 1]) {
      line(s * 0.492, 0, a * 0.273, s * 0.443, h, a * 0.225, 0.033, walnut);
      pole(s * 0.491, 0.023, a * 0.268, 0.032, 0.046, brass);
    }
  wall(0, h, 0, 1.157, 0.054, 0.694, oak, 'wood');
  for (let j = 0; j < 4; j++) {
    group(-0.229, 0.458 + j * 0.044, 0.051, j * 0.114 - 0.16, () => {
      box(0, 0, 0, 0.341, 0.044, 0.252, [ink, 0x612320, 0x2e4639, accent][j]);
      box(-0.004, 0, 0.005, 0.34, 0.037, 0.246, cream);
    });
  }
  plane(-0.229, 0.613, 0.051, 0.313, 0.242, cream, 'print' + ((id + 2) % 8), 0.181, -pi / 2);
  for (const x of [0.224, 0.42]) {
    pole(x, 0.447, 0, 0.093, 0.013, cream);
    pole(x, 0.501, 0, 0.054, 0.096, accent);
    pole(x, 0.552, 0, 0.049, 0.007, 0x453126);
    ring(x + 0.054, 0.506, 0, 0.027, 0.007, accent);
  }
  if (id === 1 || id === 5) {
    plane(
      0.021,
      0.443,
      -0.174,
      0.286,
      0.194,
      cream,
      label(
        'date' + id,
        id === 1
          ? 'DAY SAIL   •   PIER 46|Two passengers|06:10  •  bring gloves'
          : 'THE NIGHT OWL|June Lee Trio|Guest list     S. + 1',
        '#eddebe',
        '#4d211a',
        'Georgia',
        1.53,
      ),
      0.083,
      -pi / 2,
    );
  }
}
export function keepsakes(id, accent) {
  // Window radiators with cast ribs, elbows and a bright bleed valve.
  const x = baysFor(id, 1)[[2, 1, 1, 1, 1, 2, 1, 2][id]];
  group(
    x,
    0,
    -0.316,
    0,
    () => {
      for (const y of [0.11, 0.474]) line(-0.515, y, 0, 0.52, y, 0, 0.032, iron);
      for (let k = 0; k < 14; k++)
        add('cushion', -0.487 + k * 0.075, 0.298, 0, 0.066, 0.461, 0.173, 0x908676);
      for (const s of [-1, 1]) pole(0.441 * s, 0.087, 0, 0.022, 0.174, iron);
      line(-0.474, 0.112, 0, -0.621, 0.112, 0, 0.028, iron);
      pole(-0.62, 0.087, 0, 0.024, 0.17, brass);
      ring(-0.62, 0.183, 0, 0.04, 0.009, 0x862b1c, pi / 2);
    },
    0.765,
  );
  if (id === 0 || id === 3 || id === 6) {
    // A dry pressed leaf tucked into an old programme behind the heater.
    group(x + 0.19, 0.005, -0.441, 0.332, () => {
      plane(
        0,
        0,
        0,
        0.111,
        0.172,
        cream,
        label(
          'programme',
          'BIJOU|NIGHT FARE|Row M   •   16|12 October',
          '#ffe2af',
          '#582c22',
          'Georgia',
          0.68,
        ),
        0,
        -pi / 2,
      );
      for (let k = -1; k < 2; k++)
        add('pebble', k * 0.006, 0.003, -0.044, 0.029, 0.004, 0.043, 0x934320, 'white', 0, k * 0.681);
    });
  }
  const table = [
    null,
    [1.366, -2.206, -1.57],
    [3.04, -2.256, 0.03],
    [2.817, -2.447, -1.57],
    [-2.109, -2.876, 0.04],
    [2.64, -2.793, 0.09],
    [-1.792, -2.351, -0.13],
    [2.681, -2.694, 1.57],
  ][id];
  if (table) group(table[0], 0, table[1], table[2], () => teaTable(id, accent));
}
