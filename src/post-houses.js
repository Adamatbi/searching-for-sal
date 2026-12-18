// The people down here salvage materials from the business overhead.
// Local centimetres. The clear maintenance aisle begins at 3.8 cm.
import { box, wall, group, line, add, ring, solid, ball, pole, pi, animateParts, canvas } from './render.js';
import { variation } from './street-trees.js';
import { gear } from './timepieces.js';
import { paperOnWall as label, flat, print } from './printshop.js';
import { mailTime } from './time.js';
const gold = 0xeeb853,
  bronze = 0xab6632,
  iron = 0x372b28,
  cream = 0xffe8bc,
  red = 0xb62826,
  blue = 0x418298,
  jade = 0x479086;
const { sin, cos } = Math;
const half = pi / 2;
function pennant(id, word, x, z, w, tint) {
  const h = w * 0.273;
  box(x, h * 0.5 + 0.018, z, w, h, 0.027, tint, 'wood', -0.13);
  label(
    'pneumo' + id,
    word,
    x - 0.003,
    h * 0.5 + 0.018,
    z + 0.019,
    w * 0.971,
    h * 0.871,
    '#203334',
    '#ffe29b',
    'Georgia',
    -0.13,
  );
}
function bulb(x, y, z, c, r = 0.145) {
  line(x, y + r, z, x, 4.56, z, 0.019, iron);
  pole(x, y + r, z, 0.74 * r, 0.88 * r, bronze, 'white', 'metal');
  ball(x, y, z, r * 1.53, r * 2, r * 1.53, c, 'white', 'glow');
  add('cap', x, y + r, z, r * 3.31, 0.83 * r, r * 3.31, bronze, 'white', 0, 0, 0, 'metal');
}
function shopDisc() {
  // Hairpin adaptors cut from yellow plastic, the pins bite into a 45.
  for (let k = 0; k < 6; k++) {
    const y = 0.078 + k * 0.158;
    group(-6.12, y, 1.76, k * 0.081, () => {
      const c = k % 3 === 0 ? 0xe87b1e : 0xffbf28;
      ring(0, 0, 0, 0.47, 0.08, c, half);
      for (let j = 0; j < 3; j++)
        group(0, 0, 0, (2 * pi * j) / 3, () => {
          box(0, 0, 0.814, 0.41, 0.147, 0.68, c, 'white', 0.36);
          box(0.349, 0, 1.194, 1.174, 0.147, 0.27, c, 'white', 0.137);
          pole(-0.315, 0, 1.062, 0.278, 0.146, c);
          pole(0.59, 0.05, 1.067, 0.087, 0.123, iron);
        });
    });
  }
  solid(-6.12, 0.459, 1.76, 2.68, 0.92, 2.75);
  group(-6.12, 1, 1.76, 0, () => {
    pole(0, 0, 0, 1.59, 0.119, 0x18141e);
    for (let j = 0; j < 9; j++) ring(0, 0.059, 0, 0.741 + 0.087 * j, 0.0062, 0x73647a, half);
    pole(0, 0.067, 0, 0.673, 0.034, red);
    pole(0, 0.091, 0, 0.081, 0.054, cream);
    flat('take6', 'NIGHT FARE', 0, 0.087, 0.314, 0.882, 0.143, '#b12425', '#fff8d2');
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationY(t * 1.57),
      () => {
        box(-0.34, 0.121, -0.23, 0.463, 0.084, 0.221, cream);
      },
      4,
    );
  });
  // Salvaged tubes. The room started as the missing half of a hi-fi.
  wall(6.86, 0.318, 1.35, 6.68, 0.634, 2.24, 0x573627, 'wood');
  for (let j = -2; j <= 2; j++) {
    const x = 6.86 + j * 1.232;
    pole(x, 0.732, 1.2, 0.511, 0.231, iron);
    pole(x, 1.742, 1.2, 0.492, 1.783, 0xc6cbc0, 'white', 'vitrine');
    ball(x, 2.604, 1.2, 0.963, 0.572, 0.963, 0xaaaaaa, 'white', 'vitrine');
    for (let a of [-1, 1]) {
      pole(x + a * 0.204, 1.533, 1.2, 0.037, 1.403, bronze);
      for (let k = 0; k < 6; k++)
        ring(x + a * 0.204, 1.443 + 0.134 * k, 1.2, 0.116, 0.016, 0xff8427, half, 0, 'glow');
    }
    box(x, 0.397, 2.492, 0.622, 0.271, 0.041, cream);
    pole(x, 0.963, 1.2, 0.31, 0.259, 0xff8137, 'white', 'glow');
  }
  label(
    'valves',
    'V6      V5      V4      V3      V2',
    6.86,
    0.331,
    2.575,
    5.96,
    0.392,
    '#421f1b',
    '#f9dd94',
  );
  for (let j = 0; j < 7; j++) ring(1.82, 1.142, 0.295 + j * 0.116, 0.98, 0.058, bronze, 0, 0, 'metal');
  pennant(0, '45 ONLY', -4.01, 3.08, 1.824, bronze);
  bulb(-6.22, 2.86, 2.768, 0xffc867);
}
function kites(rand) {
  // Kites for the autumn roof meet, clay marbles and a half painted sled.
  for (let j = 0; j < 7; j++) {
    let x = -9.58 + (j % 4) * 1.49,
      z = 1.034 + (j > 3 ? 0.82 : 0),
      y = 0.761 + (j > 3 ? 1.015 : 0);
    const c = [blue, jade, red, gold][j % 4];
    ball(x, y, z, 1.54, 1.54, 1.54, c, 'white', 'vitrine');
    add('ball', x, y, z, 0.439, 1.39, 0.618, c, 'white', j, -j / 7, 0.392);
    for (let k = -2; k <= 2; k++)
      add(
        'ball',
        x + 0.11 * k,
        y,
        z - 0.195,
        0.063,
        1.133,
        0.219,
        k == 0 ? cream : c,
        'white',
        j,
        -j / 7,
        0.68,
      );
    if (j < 4) solid(x, 0.647, z, 1.368, 1.294, 1.368);
  }
  group(5.78, 0, 1.839, 0.044, () => {
    for (let s of [-1, 1]) {
      box(0, 0.157, s * 0.715, 5.113, 0.297, 0.131, 0xcf8739, 'wood');
      line(-2.548, 0.112, s * 0.715, -2.898, 0.535, s * 0.715, 0.084, bronze);
      ring(-2.58, 0.56, s * 0.715, 0.311, 0.064, red);
      line(-2.91, 0.617, s * 0.715, -3.167, 0.013, s * 1.19, 0.027, red);
    }
    for (let j = 0; j < 11; j++)
      box(-2.234 + 0.45 * j, 0.362, 0, 0.413, 0.117, 2.23, j % 3 === 0 ? red : 0xedc582, 'wood');
    solid(0, 0.217, 0, 4.87, 0.434, 2.227);
    for (let i = 0; i < 2; i++) {
      const x = -1.33 + 1.918 * i;
      wall(x, 1.042, 0, 1.81, 1.24, 1.742, 0xd8a756, 'wood');
      for (let j of [-1, 1]) box(x + j * 0.69, 1.065, 0, 0.144, 1.38, 1.822, bronze);
      label('kiteParcel' + i, i ? 'TAILS ↑' : 'A. PARK', x, 1.064, 0.877, 1.144, 0.453, '#f7d396', '#392016');
    }
  });
  for (let i = 0; i < 49; i++) {
    ball(
      rand() * 19 - 9.5,
      0.003,
      2.54 + rand() * 0.99,
      0.039 + rand() * 0.28,
      0.016,
      0.06 + rand() * 0.234,
      [blue, gold, red, jade][i % 4],
    );
  }
  for (let j = 0; j < 2; j++) {
    const x = -4.8 + j * 10.21;
    box(x, 2.91, 0.572, 1.442, 1.442, 0.028, j ? red : blue, 'white', 0, 0, 0.7854);
    box(x, 2.91, 0.601, 0.044, 2.092, 0.054, cream);
    box(x, 2.91, 0.601, 2.092, 0.044, 0.054, cream);
    for (let i = 1; i <= 6; i++)
      box(
        x + 0.329 * sin(i),
        1.921 - i * 0.178,
        0.633,
        0.28,
        0.085,
        0.069,
        i % 2 ? blue : gold,
        'white',
        0,
        0,
        i,
      );
  }
  bulb(1.222, 3.62, 2.68, 0xa5f2ef);
}
function groceries(rand) {
  // A dried bay leaf on cotton twine. Model the curl and the veins.
  for (let s of [-1, 1]) {
    pole(-6.39 + s * 3.45, 1.66, 1.341, 0.073, 3.312, bronze);
    solid(-6.39 + s * 3.45, 1.66, 1.341, 0.15, 3.312, 0.15);
    line(-6.39 + s * 3.45, 2.84, 1.341, -6.39 + s * 2.55, 1.927, 1.341, 0.031, cream);
  }
  for (let j = -12; j <= 12; j++) {
    const a = j / 12,
      x = -6.39 + a * 2.531,
      y = 0.783 + 1.148 * a * a,
      w = 0.271 + 1.412 * cos(a * half);
    box(x, y, 1.341, 0.312, 0.058, w, j % 2 ? 0x888545 : 0xa4a055, 'white', 0, 0, a * 0.748);
    box(x, y + 0.037, 1.341, 0.319, 0.044, 0.061, 0xd1ba79, 'white', 0, 0, a * 0.748);
    if (j % 3 === 0)
      for (const s of [-1, 1])
        line(x, y - 0.038, 1.341, x + 0.14, y - 0.038, 1.341 + s * w * 0.49, 0.017, 0xd8c36e);
    if (j % 2 === 0) solid(x, y, 1.341, 0.329, 0.113, w);
  }
  add('cap', 0, 0.586, 1.56, 2.472, 1.169, 2.472, bronze, 'white', 0, 0, 0, 'metal');
  pole(0, 1.185, 1.56, 1.086, 0.195, gold, 'white', 'metal');
  solid(0, 0.636, 1.56, 2.17, 1.272, 2.17);
  label('balance', '10  GR', 0, 0.294, 2.721, 1.141, 0.408, '#845126', '#fff0ac');
  for (let j = 0; j < 4; j++)
    for (let k = j; k < 4; k++)
      for (let q = 0; q < 3 && q + j < 4; q++)
        add(
          'pebble',
          3.42 + (k - j * 0.5) * 0.536,
          0.258 + j * 0.397,
          1.09 + q * 0.526 + 0.265 * j,
          0.529,
          0.512,
          0.525,
          rand() > 0.5 ? 0x382522 : 0x211921,
          'stone',
          rand(),
          rand(),
          rand(),
        );
  solid(4.219, 0.539, 1.747, 2.13, 1.078, 1.834);
  for (let j = 0; j < 2; j++) {
    const x = 7.64 + 1.88 * j;
    pole(x, 1.028, 1.42, 0.787, 2.056, j ? 0x953c2c : 0x9c6f2f);
    pole(x, 2.137, 1.42, 0.838, 0.248, gold, 'white', 'metal');
    solid(x, 1.263, 1.42, 1.574, 2.526, 1.574);
    label('stores' + j, j ? 'CANELA' : 'CLOVE', x, 1.062, 2.211, 1.286, 0.581, '#e9d194', '#583324');
  }
  bulb(-5.11, 3.454, 2.337, 0xffd379);
}

function hearth(rand) {
  for (let i = -7; i <= 7; i++)
    for (let j = 0; j < 5; j++)
      box(
        i * 1.4,
        0.009,
        0.811 + j * 1.4,
        1.364,
        0.018,
        1.364,
        [0x984735, 0xab583a, 0xaa5139][Math.floor(rand() * 3)],
        'stone',
      );
  for (let i = -3; i < 3; i++) {
    const x = -5.84 + i * 0.986;
    line(x, 4.51, 1, x, 3.26, 1, 0.021, cream);
    ring(x, 3.251, 1, 0.114, 0.018, bronze);
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3,
        v = x + 0.302 * sin(a),
        w = 1 + 0.328 * cos(a),
        y = 1.841 - 0.447 * rand();
      line(x, 3.184, 1, v, y, w, 0.027, 0x868131);
      for (let k = 0; k < 4; k++)
        add(
          'ball',
          v + (x - v) * k * 0.142,
          y + k * 0.182,
          w,
          0.23,
          0.402,
          0.105,
          k % 2 ? 0x929245 : 0x5f722f,
          'white',
          0.49 * j,
          a,
          0.87,
        );
    }
  }
  // A mica jack light through a joint in the hearth.
  box(6.558, 1.363, 0.251, 6.108, 2.733, 0.477, 0x884329, 'brick');
  for (let i = 0; i < 7; i++) {
    box(6.55, 0.634 + i * 0.227, 0.496, 4.836, 0.061, 0.034, 0xff923b, 'white', 0, 0, 0.005, 'glow');
    box(4.12 + i * 0.714, 1.372, 0.572, 0.084, 2.782, 0.149, iron);
  }
  for (let j = 0; j < 2; j++) {
    wall(4.88 + j * 3.214, 0.388, 1.996, 2.962, 0.776, 1.849, cream, 'wood');
    label(
      'luCargo' + j,
      j ? 'NO  SALT' : 'LUCA’S',
      4.88 + j * 3.214,
      0.391,
      2.93,
      2.631,
      0.454,
      '#f1d9ac',
      '#983419',
    );
    for (let k = 0; k < 4; k++) box(4.88 + j * 3.214, 0.17 + 0.162 * k, 1.992, 3.002, 0.026, 1.892, red);
  }
  group(-0.77, 0, 1.677, -0.236, () => {
    box(0, 0.321, 0, 4.073, 0.645, 2.293, 0x965131, 'wood');
    solid(0, 0.321, 0, 4.073, 0.645, 2.293);
    flat('receiptFood', 'BACK DOOR  •  5:15', -0.913, 0.651, 0.395, 1.583, 0.607, '#fff1cc', '#342214');
    for (let i = 0; i < 18; i++)
      add(
        'ball',
        rand() * 1.62,
        0.695,
        0.87 - rand() * 1.553,
        0.113,
        0.078,
        0.277,
        0x868748,
        'white',
        0,
        6 * rand(),
      );
  });
  bulb(-1.781, 3.777, 2.551, 0xffac3b);
}
function cafe(rand) {
  group(6.737, 0, 1.614, -0.141, () => {
    for (let j = -1; j <= 1; j++) {
      add('ball', j * 1.563, 0.573, 0, 2.252, 1.145, 2.314, 0xbe853e, 'wood');
      add('ball', j * 1.494, 1.326, -0.739, 2.129, 2.269, 0.878, 0x92622e, 'wood', -0.347);
      for (let k = 0; k < 14; k++)
        box(
          j * 1.562 + 0.878 * sin(0.227 * k),
          0.591,
          1.142 * cos(0.227 * k),
          0.113,
          0.029,
          0.035,
          cream,
          'white',
          0.226 * k,
        );
    }
    solid(0, 0.549, 0, 5.044, 1.098, 2.254);
  });
  for (let k = 0; k < 12; k++) {
    const x = -9.629 + 1.532 * (k % 5) + 0.561 * Math.floor(k / 5),
      y = 0.61 + 0.96 * Math.floor(k / 5);
    group(x, y, 1.487, rand() * 0.94 - 0.561, () => {
      add('ball', -0.363, 0, 0, 0.751, 1.33, 1.316, k % 2 ? 0x6b301c : 0x4a1d10, 'wood', 0, 0, 0.19);
      add('ball', 0.381, 0, 0, 0.83, 1.336, 1.279, k % 2 ? 0x712c18 : 0x452116, 'wood', 0, 0, 0.157);
      box(-0.011, 0, 0.379, 0.316, 0.946, 0.281, 0x351810, 'white', 0.17, 0, 0.157);
      if (k < 5) solid(0, 0, 0, 1.283, 1.182, 1.07);
    });
  }
  // A boiler gauge measures the pressure between dispatches.
  group(0.019, 1.344, 0.707, 0, () => {
    add('pole', 0, 0, 0, 2.646, 0.58, 2.646, bronze, 'white', half, 0, 0, 'metal');
    add('pole', 0, 0, 0.329, 2.491, 0.108, 2.491, cream, 'white', half);
    ring(0, 0, 0.392, 1.264, 0.091, gold, 0, 0, 'metal');
    for (let i = -12; i <= 12; i++) {
      const a = i * 0.189;
      box(
        1.014 * sin(a),
        1.014 * cos(a),
        0.387,
        0.044,
        i % 3 ? 0.132 : 0.284,
        0.021,
        i > 8 ? red : iron,
        'white',
        0,
        0,
        -a,
      );
    }
    label('boilerpressure', 'LB  /  SQ IN', 0, -0.504, 0.417, 1.18, 0.246, '#ffebc5', '#3e3331');
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationZ(1.66 - mailTime(t) * 0.133),
      () => box(0, 0.359, 0.452, 0.066, 1.227, 0.051, red),
      4,
    );
    ball(0, 0, 0.478, 0.242, 0.242, 0.184, bronze);
    solid(0, -0.261, 0, 2.191, 1.982, 0.662);
  });
  bulb(4.45, 3.333, 2.732, 0xffcb86);
}
function night() {
  box(0, 0.012, 2.96, 20.442, 0.024, 5.732, 0x7a213e);
  for (let j = -6; j <= 6; j++) {
    const x = -6.162 + j * 0.541;
    add('ball', x, 2.23, 0.351, 0.734, 4.718, 0.472, j % 2 ? 0x761435 : 0x561225);
    const d = 1.231 + 1.021 * cos(j * 0.482);
    animateParts(
      x,
      4.34,
      2.382,
      (m, t) => m.makeRotationZ(0.021 * sin(t * 14 + j) * (0.4 + cos(t * 3.5))),
      () => {
        line(x, 4.42, 2.381, x, 4.431 - d, 2.381, 0.009, cream);
        for (let i = 0; i < d / 0.187; i++)
          ball(
            x,
            4.425 - 0.187 * i,
            2.381,
            0.119,
            0.194,
            0.119,
            i % 4 ? gold : red,
            'white',
            i % 4 ? 'metal' : 'glow',
          );
        ball(x, 4.409 - d, 2.381, 0.226, 0.281, 0.226, bronze, 'white', 'metal');
      },
      4,
    );
  }
  // Piano hammer still bearing the tool number. Three velvet pads.
  for (let j = -1; j <= 1; j++)
    group(5.916 + j * 3.261, 0, 1.982, -0.19 * j, () => {
      ball(0, 0.614, 0, 2.709, 1.241, 2.38, 0xceae7c);
      add('ball', 0, 1.221, -0.71, 2.832, 2.399, 0.897, 0x9d2244, 'white', -0.43);
      for (const s of [-1, 1]) ball(s * 1.125, 1.044, 0, 0.556, 0.517, 1.982, 0x88283d);
      solid(0, 0.602, 0, 2.482, 1.204, 2.08);
    });
  const x = -5.756;
  pole(x, 0.322, 1.321, 1.064, 0.612, iron);
  add('cap', x, 1.373, 1.321, 1.649, 1.462, 1.649, gold, 'white', 0, 0, 0, 'metal');
  ring(x, 1.982, 1.321, 0.596, 0.063, bronze, half);
  solid(x, 0.821, 1.321, 1.941, 1.642, 1.941);
  pennant(5, 'SET  II   •   9:30', -0.51, 1.373, 3.031, gold);
  for (const x of [-8.91, -3.514, 4.585, 8.62]) bulb(x, 2.953, 2.05, 0xff905c);
}
function sorting(rand) {
  // A family of woodcut stamp designs. Each stamp is also a wall tile.
  canvas('postage', 576, 136, (c) => {
    for (let j = 0; j < 4; j++) {
      c.save();
      c.translate(j * 144, 0);
      c.fillStyle = '#fee5b0';
      c.fillRect(0, 0, 144, 136);
      c.fillStyle = ['#256464', '#984323', '#483768', '#343c5b'][j];
      c.fillRect(7, 7, 130, 122);
      c.fillStyle = '#ffe8be';
      c.font = 'bold 24px Georgia';
      c.fillText(3 + 2 * j + '¢', 49, 35);
      c.font = 'bold 13px Georgia';
      c.fillText('HUDSON  POST', 16, 119);
      c.beginPath();
      c.arc(95, 59, 18, 0, 2 * pi);
      c.fill();
      for (let k = 0; k < 9; k++) {
        const h = 23 + 18 * sin(k * 4 + j);
        c.fillRect(16 + k * 12, 97 - h, 11, h);
      }
      c.restore();
    }
  });
  for (let k = -2; k <= 2; k++)
    for (let j = 0; j < 5; j++) print(k * 4.474, 0.452 + 0.892 * j, 0.026, 4.441, 0.875, 'postage');
  for (let side of [-1, 1]) {
    group(side * 6.847, 0, 0.84, 0, () => {
      box(0, 1.617, -0.654, 6.529, 3.226, 0.149, 0x341918, 'wood');
      for (let j = 0; j <= 4; j++) box(0, 0.069 + j * 0.766, 0, 6.525, 0.129, 1.554, 0xad6936, 'wood');
      for (let k = -2; k <= 2; k++) box(1.61 * k, 1.592, 0, 0.102, 3.184, 1.574, 0x98502d, 'wood');
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) {
          const count = Math.floor(rand() * 6);
          for (let n = 0; n < count; n++) {
            const x = -2.414 + k * 1.61,
              y = 0.194 + 0.766 * j + 0.111 * n,
              z = 0.361 + 0.221 * rand();
            box(x, y, z, 1.346, 0.109, 1.111, n % 2 ? cream : 0xe8c99c, 'white', 0, 0, 0.02 * rand());
            box(x + 0.271, y, z + 0.562, 0.077, 0.112, 0.022, red);
            print(x + 0.371, y + 0.062, z, 0.438, 0.127, 'postage', 0, -half);
          }
        }
      solid(0, 1.591, 0, 6.539, 3.182, 1.548);
    });
  }
  // Counter letter from the watchmaker. One number has been crossed out.
  wall(-0.264, 0.276, 1.551, 5.33, 0.552, 2.378, 0xb66b3a, 'wood');
  for (let j = 0; j < 3; j++) {
    const x = -1.97 + j * 1.719;
    box(x, 0.617, 1.531, 1.596, 0.127, 1.232, cream);
    flat(
      'parcels' + j,
      ['M. ADLER|48 – 2F', 'E. VEGA|51 – 2F', 'MRS HALL|314'][j],
      x,
      0.686,
      1.688,
      1.523,
      0.708,
      '#fff0c9',
      '#314775',
    );
    print(x + 0.436, 0.695, 1.126, 0.541, 0.18, 'postage', 0, -half);
  }
  label('undelivered', 'RETURN  TO  SENDER', -0.246, 0.286, 2.749, 4.982, 0.441, '#812121', '#ffe4b0');
  bulb(-2.613, 2.59, 2.277, 0xffd784);
  bulb(2.286, 3.442, 1.878, 0xffcb62);
}
function timekeeper() {
  group(
    -6.686,
    2.017,
    0.069,
    0,
    () => {
      gear(0, 0, 0.392, 36, 1 / 15, gold);
      gear(0.619, 0, 0.218, 20, -0.12, bronze, pi / 20);
      gear(-0.619, 0, 0.218, 20, -0.12, gold, pi / 20);
      gear(0, 0.619, 0.218, 20, -0.12, bronze, pi / 20);
      gear(0, -0.619, 0.218, 20, -0.12, bronze, pi / 20);
    },
    2.224,
  );
  for (let j = 0; j < 6; j++) {
    const x = 4.352 + j * 1.075;
    add('cap', x, 0.694, 1.241, 0.987, 1.379, 0.987, j % 2 ? gold : bronze, 'white', 0, 0, 0, 'metal');
    ring(x, 1.423, 1.241, 0.231, 0.054, gold);
    line(x, 1.543, 1.241, x, 3.21 + 0.311 * cos(j), 1.241, 0.018, gold);
  }
  solid(7.053, 0.704, 1.241, 6.427, 1.409, 0.913);
  wall(0.046, 0.389, 1.95, 5.982, 0.778, 2.196, bronze, 'white');
  flat(
    'lastDispatch',
    'No. 4471    4.58    51 → 50    3¢|No. 4472    4.58    51 → 45    7¢|No. 4473    4.59    51 → 47    9¢',
    0,
    0.787,
    1.956,
    4.414,
    2.092,
    '#ffeac0',
    '#78291c',
  );
  label('dispatch', 'DESPATCH  BOOK', 0.058, 0.397, 3.052, 4.573, 0.492, '#614226', '#ffe2a2');
  for (const x of [-9.973, 3.764, 9.624]) bulb(x, 2.782, 1.636, 0xff3b37, 0.322);
}
export function stalls(id) {
  [shopDisc, kites, groceries, hearth, cafe, night, sorting, timekeeper][id](variation(1981 + id));
}
