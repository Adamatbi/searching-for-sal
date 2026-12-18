import {
  add,
  ball,
  box,
  canvas,
  group,
  line,
  pi,
  plane,
  point,
  pole,
  ring,
  solid,
  wall,
  shapes,
} from './render.js';
import { iron, cream, brass, steam } from './block.js';
import { handhold, ledge } from './perches.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';
import { flat, paperOnWall as sign, ink, stains, ellipse, photograph, framed, print } from './printshop.js';
import { cup } from './pavement-cafe.js';
import { chessman } from './pier-match.js';
const { sin, cos } = Math;
const copper = 0xdb8841,
  white = 0xffeed5,
  silver = 0xc9bbb0,
  ebony = 0x291e16,
  green = 0x274d41;
export function bentwood(x, z) {
  group(x, 0, z, -pi / 2 + (z < -5 ? 0.24 : z < -3 ? -0.126 : 0.041), () => {
    for (let s of [-1, 1])
      for (let t of [-1, 1]) {
        let u = 0.139 * s,
          v = 0.118 * t;
        line(u, 0.416, v, u * 1.29, 0, v * 1.47, 0.011, iron);
        solid(1.17 * u, 0.211, v * 1.26, 0.044, 0.422, 0.061);
      }
    ring(0, 0.194, 0, 0.197, 0.009, iron, pi / 2);
    pole(0, 0.446, 0, 0.208, 0.042, 0x8e4019, 'wood');
    ring(0, 0.427, 0, 0.208, 0.01, iron, pi / 2);
    solid(0, 0.447, 0, 0.376, 0.04, 0.38);
    for (let r of [0.095, 0.18]) {
      for (let s of [-1, 1]) line(s * 0.144, 0.429, 0.13, s * r, 0.731, 0.209, 0.011, iron);
      for (let i = 0; i < 16; i++) {
        let a = (i * pi) / 16,
          b = a + pi / 16;
        line(
          r * cos(a),
          0.731 + r * sin(a),
          0.209 + 0.18 * r * sin(a),
          r * cos(b),
          0.731 + r * sin(b),
          0.209 + 0.18 * r * sin(b),
          0.011,
          iron,
        );
      }
    }
    solid(0, 0.676, 0.192, 0.36, 0.441, 0.059);
  });
}
// A broken spring, a slit in the facing and a service opening in the skirt.
// Seat cushions above retain their own collision and legs support the rail.
export function seam() {
  wall(4.219, 0.173, -2.974, 0.915, 0.346, 5.013, 0x784c29, 'wood');
  wall(4.624, 0.167, -6.415, 0.105, 0.334, 1.869, 0x473121, 'wood');
  wall(4.223, 0.17, -7.311, 0.911, 0.34, 0.08, 0x825132, 'wood');
  for (let [z, d] of [
    [-5.989, 1.017],
    [-7.129, 0.397],
  ])
    wall(3.814, 0.146, z, 0.106, 0.292, d, 0x775031, 'wood');
  wall(3.809, 0.254, -6.716, 0.099, 0.163, 0.457, 0x593117, 'wood');
  for (let i = 0; i < 11; i++) {
    let z = -5.564 - i * 0.159;
    box(4.177, 0.313, z, 0.823, 0.036, 0.102, 0x8f6030, 'wood');
  }
  for (let j of [0, 1, 2, 3, 4]) {
    let x = 3.936 + 0.131 * j,
      z = -5.892 - 0.198 * j;
    for (let k = 0; k < 36; k++) {
      let a = k * 0.688,
        b = a + 0.688;
      line(
        x + 0.044 * cos(a),
        0.309 - 0.0034 * k,
        z + 0.044 * sin(a),
        x + 0.044 * cos(b),
        0.309 - 0.0034 * (k + 1),
        z + 0.044 * sin(b),
        0.0027,
        iron,
        'twig',
      );
    }
  }
  // A second dime balances against the torn lip of the panel.
  add('round', 3.749, 0.009, -6.512, 0.021, 0.002, 0.021, 0xdabda3, 'white', 0.471, 0, 1.211, 'alloy');
  for (let i = 0; i < 12; i++)
    ball(
      3.777 + i * 0.029,
      0.003,
      -6.542 + 0.018 * sin(i * 5),
      0.009,
      0.006,
      0.012,
      i % 3 ? 0xecba6c : 0xffe2a1,
    );
  // torn strip of cotton backing
  for (let j = 0; j < 29; j++) {
    let x = 3.767 + 0.014 * j;
    line(
      x,
      0.179,
      -6.55,
      x + 0.004 * sin(j),
      0.147 - 0.018 * cos(j * 7),
      -6.541 - 0.009 * j,
      0.0014,
      0xd8ac76,
      'twig',
    );
  }
  group(4.143, 0, -6.506, 0.313, () => {
    box(0, 0.00076, 0, 0.092, 0.00143, 0.054, 0xf8ddac);
    flat(
      'coffeeStamp',
      'VILLAGE COFFEE     /    ONE MORE',
      0,
      0.00157,
      -0.017,
      0.085,
      0.009,
      '#ffebbb',
      '#432529',
      'Georgia',
    );
    flat('date9', '29 OCT    2026', 0.022, 0.00162, 0.022, 0.037, 0.006, '#ffe4b3', '#79382b', 'Courier');
    for (let j = 0; j < 10; j++) {
      let x = ((j % 5) - 2) * 0.016,
        z = j < 5 ? -0.004 : 0.011;
      ring(x, 0.00158, z, 0.0064, 0.00037, green, pi / 2);
      if (j < 9) {
        add('ball', x, 0.00169, z, 0.006, 0.0003, 0.01, j === 8 ? 0xb33215 : green, 'white', 0, j * 0.297);
        box(x, 0.00184, z, 0.0007, 0.00014, 0.011, cream, 'white', j * 0.297);
      }
    }
  });
  group(4.103, 0, -6.458, -0.753, () => {
    pole(0, 0.00089, 0, 0.00952, 0.00178, 0xaa642d);
    ring(0, 0.0018, 0, 0.00898, 0.00038, 0xe0a360, pi / 2);
    flat('wheatCent', 'ONE|CENT|1944', 0, 0.00183, 0, 0.011, 0.012, '#ae6835', '#63391f', 'Georgia');
    for (let i = 0; i <= 33; i++) {
      let a = i * 0.19;
      add(
        'ball',
        0.0076 * sin(a),
        0.00199,
        0.0076 * cos(a),
        0.00071,
        0.00056,
        0.001,
        0xe69855,
        'white',
        0,
        a,
      );
    }
  });
  group(4.26, 0, -6.631, -0.517, () => {
    pole(0, 0.00091, 0, 0.009, 0.00182, silver);
    ring(0, 0.00177, 0, 0.00841, 0.00026, iron, pi / 2);
    flat('dime64', 'LIBERTY|1964', 0, 0.00185, 0, 0.012, 0.009, '#c9c6bc', '#67655a', 'Georgia');
  });
  group(4.43, 0.006, -6.474, 0.23, () => {
    line(-0.08, 0, 0, 0.069, 0, 0, 0.0059, 0xe1b36d);
    line(-0.073, 0, 0, -0.011, 0, 0, 0.0064, green);
    box(-0.043, 0.0064, 0, 0.054, 0.001, 0.004, brass);
    line(0.065, 0, 0, 0.081, 0, 0, 0.0047, brass, 'twig');
    line(0.079, 0, 0, 0.085, 0, 0, 0.00128, iron, 'twig');
    flat('penBank', 'HUDSON SAVINGS  •  1983', 0.027, 0.00593, 0, 0.06, 0.006, '#edd092', '#372619', 'Arial');
  });
  ring(4.147, 0.003, -6.651, 0.034, 0.003, 0x75192c, pi / 2);
  const r = variation(184);
  for (let j = 0; j < 55; j++) {
    let x = r(3.829, 4.552),
      z = r(-7.042, -5.644);
    if (Math.hypot(x - 4.289, z + 6.154) > 0.11 && Math.abs(x - 4.274) > 0.066)
      add('pebble', x, 0.002, z, r(0.002, 0.008), r(0.002, 0.005), 0.007, j % 3 ? 0xcc863c : 0xffc074);
  }
}
function clubTable() {
  // From the last round on the pier. A story about trading the two
  // rooks is pinned by the back stairs. The next move is on the page.
  group(0, 0.778, 0, -pi / 2, () => {
    const b = 0.043;
    box(0, 0.006, 0, 0.391, 0.012, 0.391, 0x63351c, 'wood');
    ledge(point(0, 0, 0), point(1, 0, 0), 0.391, 0.391, 0.012);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = (i - 3.5) * b,
          z = (j - 3.5) * b;
        box(x, 0.0122, z, b, 0.001, b, (i + j) % 2 ? 0x66412e : 0xf3d1a1);
        const name = { 60: 'king', 51: 'pawn', 61: 'pawn', 71: 'pawn', 46: 'rook', 67: 'king' }[10 * i + j];
        if (name) group(x, 0.013, z, 0, () => chessman(name, j > 2 ? white : ebony));
      }
    // The knight left at Pier 46. Manny lent the café a spare.
    group(-0.107, 0.013, 0.151, 0, () => {
      pole(0, 0.006, 0, 0.015, 0.012, white);
      add('ball', -0.003, 0.024, 0, 0.019, 0.033, 0.013, white, 'white', 0, 0, 0.221);
      add('ball', 0.003, 0.04, 0, 0.026, 0.015, 0.013, white, 'white', 0, 0, -0.395);
      for (let t of [-1, 1]) {
        ball(-0.004, 0.047, 0.004 * t, 0.004, 0.01, 0.003, white);
        ball(0.005, 0.042, t * 0.006, 0.002, 0.002, 0.002, iron);
      }
    });
    flat(
      'mannySecret',
      'PIER    46|Oct 24   /    1–0|Gita  v.  Manny|He’d saved the|wrong rook.',
      0.267,
      0.0013,
      -0.03,
      0.105,
      0.156,
      '#ead5a6',
      '#3f3321',
      'Courier',
      -0.13,
    );
  });
}
export function drinks() {
  for (let [i, z] of [-1.583, -3.902, -6.183].entries()) {
    group(3.16, 0, z, 0, () => {
      handhold('Marble café table', point(0, 0, 0), point(1, 0, 0), 0.932, 0.932, 0.778, true);
      ring(0, 0.76, 0, 0.466, 0.006, brass, pi / 2);
      if (!i) {
        cup(0.143, -0.193, false, 0.778);
        print(-0.034, 0.779, 0.071, 0.456, 0.308, 'eveningPaper', pi / 2 + 0.178, -pi / 2);
        line(-0.108, 0.784, -0.268, 0.057, 0.784, -0.184, 0.004, 0xb18623);
      } else if (i === 1) {
        cup(0.17, -0.192, true, 0.778);
        cup(-0.104, 0.207, false, 0.778);
        pole(0.135, 0.785, 0.04, 0.102, 0.014, white);
        ring(0.135, 0.793, 0.04, 0.091, 0.0041, 0xe1581c, pi / 2);
        line(0.083, 0.818, 0.033, 0.186, 0.818, 0.045, 0.022, 0xb76121);
        ball(0.185, 0.82, 0.046, 0.035, 0.04, 0.04, white);
        ball(0.084, 0.82, 0.033, 0.035, 0.04, 0.04, white);
        line(0.048, 0.791, 0.131, 0.164, 0.788, 0.165, 0.004, silver);
      } else {
        clubTable();
        cup(0.269, -0.176, true, 0.778);
      }
    });
  }
}

// Hand notices, thumbtacks and the ragged row of telephone tabs
// where two neighbours have already inquired after the missing silver.
export function board() {
  group(-1.107, 1.976, -7.643, 0, () => {
    box(0, 0, -0.056, 3.54, 1.979, 0.097, 0x794723, 'wood');
    box(0, 0, 0, 3.428, 1.861, 0.053, 0xb98458, 'wood');
    let r = variation(4839);
    const items = [
      ['TEACHING|CELLO   &   PIANO|Beginners welcome|48 HUDSON     3F', '#ffe6c7', '#6d2420'],
      ['BIJOU|THE THIRD MAN|Fri  &  Sat   7 • 9:30|$9  •  cash only', '#1e3a3e', '#fad98d'],
      ['CHESS LESSONS|$15 the hour|any level|Manny, Pier 46', '#fff086', '#542613'],
      ['LOST   /   SILVER|oval cufflink|two initials|Reward at no. 47', '#a5d8cb', '#322226'],
      ['FRESH NO. 1|O A X A C A|cupping     nov. 3', '#91392d', '#efc782'],
      ['VILLAGE OPEN|Saturdays|3 pm   /   Chess|Bring a clock', '#eb9c4d', '#3b271b'],
      ['FOR SALE|Upright piano|you move it|Ask at the Owl', '#ece3cc', '#30292d'],
      ['THURSDAY|Guess the move|black to play|Lenox Books', '#fcf0c7', '#352544'],
      ['JUNE  LEE|T R I O|TONIGHT   •   9|49 Hudson', '#1d263b', '#e9a474'],
      ['ALTERATIONS|M. Adler|48   •   2nd floor', '#f2d6e7', '#57395e'],
      ['FOUND  10/26|child’s glove, red|on the hydrant|ask at the counter', '#afd5e5', '#22273b'],
      ['VILLAGE GAZETTE|classifieds $1 a word|copy by Monday noon|49 Hudson', '#ffebd0', '#8c280e'],
      ['TREE PIT CLEAN-UP|Sat 10 AM|bring gloves|Hudson St. Block Assn.', '#254735', '#ffeda2'],
      ['WANTED|used slide projector|Ask at Side B', '#ebcc6c', '#422f17'],
      ['SUBLET  Dec–Feb|studio, Bank St.|$1,900 incl. heat|no pets', '#eadfd0', '#ab281b'],
    ];
    for (let [i, [words, bg, fg]] of items.entries()) {
      let x = (i % 5) * 0.633 - 1.265 + r(-0.068, 0.068),
        y = 0.579 - 0.571 * Math.floor(i / 5) + r(-0.036, 0.028),
        w = r(0.418, 0.551),
        h = r(0.303, 0.483);
      group(
        x,
        y,
        0.036 + 0.002 * i,
        0,
        () => {
          sign('postHere' + i, words, 0, 0, 0, w, h, bg, fg, i % 3 ? 'Georgia' : 'Courier');
          if (i === 3 || i === 6 || i === 13 || i === 14)
            for (let k = 0; k < 10; k++) {
              if (i === 3 && (k === 2 || k === 3)) continue;
              let X = (k - 4.5) * w * 0.1;
              box(X, -h * 0.5 - 0.039, 0.002, w * 0.09, 0.084, 0.005, white);
              sign(
                'callBells' + i,
                { 3: '212 • 0163', 6: '212 • 0158', 13: '212 • 0131', 14: '212 • 0176' }[i],
                X,
                -h * 0.5 - 0.039,
                0.005,
                0.077,
                0.026,
                '#fff3db',
                '#30221a',
                'Arial',
                0,
                pi / 2,
              );
            }
          ball(0.011, h / 2 - 0.012, 0.002, 0.022, 0.024, 0.02, i % 3 ? 0xad2419 : brass);
        },
        1,
        0,
        r(-0.142, 0.167),
      );
    }
    for (let x of [-1.001, 1.001]) {
      line(x, 1.018, -0.202, x, 1.154, 0.312, 0.017, brass);
      box(x, 1.156, 0.312, 1.12, 0.103, 0.123, 0x29624d);
      box(x, 1.1, 0.312, 1.114, 0.019, 0.107, 0xffdf97, 'white', 0, 0, 0, 'glow');
    }
  });
  framed(7, 2.428, 2.118, -7.74, 1.528);
  sign('club48', 'WASHINGTON SQUARE    •    1972', 2.428, 1.442, -7.697, 0.846, 0.073, '#f3ebd6', '#3f2d22');
  framed(5, 3.823, 2.417, -7.74, 0.737, 0, brass, -0.048);
  framed(4, 3.888, 1.546, -7.74, 0.728, 0, 0xa0623b);
}
function gauge() {
  canvas('nineBar', 228, 228, (c, w, h) => {
    c.fillStyle = '#fcf4d5';
    c.fillRect(0, 0, w, h);
    ink(c, '#212526', 'bold 16px Arial', 'BAR', 114, 158, 63, 'center');
    c.translate(114, 114);
    c.rotate(-2.1);
    for (let i = 0; i <= 24; i++) {
      c.fillStyle = i > 19 ? '#bc3021' : '#352827';
      c.fillRect(-1, -102, 2, i % 2 ? 11 : 18);
      if (!(i % 4)) ink(c, '#262825', 'bold 18px Georgia', String(i / 2), 0, -62, 36, 'center');
      c.rotate(0.175);
    }
    c.rotate(-1.26);
    c.fillStyle = '#b71412';
    c.fillRect(-2, -76, 4, 95);
    ellipse(c, 0, 0, 9, 9, '#271920');
  });
}
export function machine() {
  gauge();
  group(-2.477, 0, -3.388, pi / 2, () => {
    handhold('Espresso bar', point(0, 0, 0), point(1, 0, 0), 5.021, 1.045, 1.098);
  });
  group(-2.462, 1.099, -2.58, pi / 2, () => {
    eased(0, 0.058, 0, 1.075, 0.103, 0.663, silver, 0, 0, 0, 'alloy');
    for (let i = -25; i <= 25; i++) box(i * 0.019, 0.111, 0.184, 0.011, 0.008, 0.246, iron);
    eased(0, 0.294, -0.157, 1.064, 0.506, 0.316, green);
    eased(0, 0.526, -0.024, 1.105, 0.234, 0.622, copper, 0, 0, 0, 'alloy');
    box(0, 0.581, 0.28, 1.086, 0.032, 0.024, brass, 'white', 0, 0, 0, 'alloy');
    for (let s of [-1, 1]) {
      let x = 0.206 * s;
      pole(x, 0.366, 0.146, 0.088, 0.122, silver, 'white', 'alloy');
      pole(x, 0.303, 0.146, 0.094, 0.038, ebony);
      pole(x, 0.269, 0.146, 0.08, 0.037, silver, 'white', 'alloy');
      for (let u of [-1, 1]) line(x, 0.261, 0.146, x + 0.028 * u, 0.219, 0.146, 0.005, brass);
      line(x, 0.286, 0.213, x + 0.039, 0.279, 0.307, 0.013, silver);
      line(x + 0.039, 0.279, 0.29, x + 0.097, 0.259, 0.473, 0.021, 0x532817, 'pole', 'wood');
      line(x, 0.49, 0.189, x, 0.49, 0.311, 0.077, brass);
      print(x, 0.49, 0.313, 0.129, 0.129, 'nineBar');
      ring(x, 0.49, 0.317, 0.064, 0.004, brass);
      for (let j of [-1, 0, 1])
        line(x + j * 0.051, 0.611, 0.284, x + j * 0.051, 0.611, 0.302, 0.016, j === 1 ? 0xa33024 : white);
      cup(x, 0.135, s === 1, 0.116);
      for (let z of [-0.237, 0.218]) if (s > 0) line(-0.52, 0.723, z, 0.52, 0.723, z, 0.009, brass);
      for (let z of [-0.237, 0.218]) pole(s * 0.514, 0.681, z, 0.01, 0.094, brass);
      // Two separate steam wands, one resting over the milk pitcher.
      line(0.461 * s, 0.496, 0.289, 0.461 * s, 0.496, 0.335, 0.04, ebony);
      line(0.461 * s, 0.406, 0.197, 0.539 * s, 0.263, 0.276, 0.012, silver);
      line(0.539 * s, 0.263, 0.276, 0.539 * s, 0.166, 0.276, 0.009, silver);
    }
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < (i === 1 ? 1 : 2); j++) {
        let x = 0.177 * i;
        add('cap', x, 0.687 + 0.082 * j, -0.028, 0.137, 0.084, 0.137, i % 2 ? white : 0xd58b37);
        ring(x + 0.077, 0.679 + 0.082 * j, -0.028, 0.024, 0.006, white);
      }
    add('cap', 0.543, 0.188, 0.266, 0.129, 0.154, 0.129, silver, 'white', 0, 0, 0, 'alloy');
    ring(0.607, 0.185, 0.266, 0.041, 0.008, silver);
    steam.push([point(0.54, 0.261, 0.266), 0.158]);
    sign('cafeMaker', 'V  I  L  L  A  G  E', 0, 0.509, 0.289, 0.208, 0.057, '#402a1c', '#ffdda1');
  });
  // A hopper of whole beans tapering into the burrs, dose adjustment wheel and knock box.
  group(-2.409, 1.099, -3.501, pi / 2, () => {
    eased(0, 0.043, 0.031, 0.327, 0.089, 0.411, green);
    eased(0, 0.282, -0.047, 0.281, 0.448, 0.253, green);
    pole(0, 0.514, -0.047, 0.145, 0.039, silver);
    for (let i = 0; i < 28; i++)
      pole(0.144 * cos(0.2244 * i), 0.513, -0.047 + 0.144 * sin(0.2244 * i), 0.007, 0.031, iron);
    add('cap', 0, 0.69, -0.047, 0.285, 0.331, 0.285, 0xe9ebe7, 'white', pi, 0, 0, 'bottleglass');
    add('cap', 0, 0.618, -0.047, 0.225, 0.181, 0.225, 0x472b1f, 'white', pi);
    pole(0, 0.86, -0.047, 0.151, 0.034, ebony);
    for (let i = 0; i < 230; i++) {
      let a = i * 2.4,
        r = i < 119 ? 0.113 * Math.sqrt(i / 119) : 0.111;
      let y = i < 119 ? 0.731 - 0.024 * (r / 0.113) ** 2 : 0.691 + 0.013 * cos(a * 43);
      add(
        'ball',
        r * cos(a),
        y,
        -0.047 + r * sin(a),
        0.018,
        0.012,
        0.012,
        i % 3 ? 0x65321a : 0x472412,
        'white',
        0,
        a,
      );
    }
    pole(0, 0.33, 0.132, 0.089, 0.188, silver, 'white', 'alloy');
    pole(0, 0.238, 0.132, 0.075, 0.036, ebony);
    pole(0.34, 0.071, 0.137, 0.121, 0.14, iron);
    pole(0.34, 0.14, 0.137, 0.113, 0.009, 0x4b2919);
    line(0.211, 0.156, 0.137, 0.47, 0.156, 0.137, 0.014, ebony);
  });
}

export function pastry() {
  group(-2.471, 1.099, -1.504, pi / 2, () => {
    pole(0, 0.014, 0, 0.194, 0.028, brass);
    pole(0, 0.104, 0, 0.037, 0.184, brass);
    pole(0, 0.199, 0, 0.283, 0.029, white);
    ring(0, 0.213, 0, 0.274, 0.008, copper, pi / 2);
    add('ovenDome', 0, 0.313, 0, 0.571, 0.469, 0.571, 0xe0f1f1, 'white', 0, 0, 0, 'vitrine');
    add('round', 0, 0.269, 0, 0.572, 0.108, 0.572, 0xe0f1f1, 'white', 0, 0, 0, 'vitrine');
    ball(0, 0.574, 0, 0.083, 0.078, 0.083, brass);
    for (let i = -1; i <= 1; i++) {
      let x = i * 0.141;
      ball(x, 0.259, -0.091, 0.126, 0.089, 0.136, 0xb26524);
      for (let j = 0; j < 3; j++)
        ring(x, 0.302 - 0.0036 * j, -0.091, 0.017 + j * 0.013, 0.0059, 0xe5a557, pi / 2);
    }
    for (let i of [-1, 1])
      for (let j = -4; j <= 4; j++) {
        let a = 0.378 * j,
          x = i * 0.107 + sin(a) * 0.072,
          z = 0.122 - 0.073 * cos(a);
        add(
          'ball',
          x,
          0.233 + 0.006 * cos(a),
          z,
          0.036,
          0.047 + 0.025 * cos(a),
          0.037 + 0.041 * cos(a),
          j % 2 ? 0xe5943d : 0xb76c29,
          'white',
          0,
          -a,
        );
        if (Math.abs(j) < 4) ball(x, 0.272 + 0.002 * cos(a), z, 0.012, 0.007, 0.021, 0xffdc91);
      }
    sign(
      'morningBun',
      'CARDAMOM     5.00|CROISSANT     4.00',
      0,
      0.061,
      0.282,
      0.262,
      0.114,
      '#233332',
      '#ffe2ac',
      'hand:village coffee counter:chalk',
    );
  });
  group(-1.57, 0, -2.897, 0.917, () => {
    solid(0, 0.454, 0, 0.314, 0.167, 0.333);
    add('sack', 0, 0, 0, 0.943, 0.964, 0.991, 0xb6a888, 'burlap', 0, pi);
    ball(0, 0.553, 0, 0.377, 0.076, 0.373, 0x99734a);
    ring(0, 0.573, 0, 0.176, 0.021, 0x64451c, pi / 2);
    sign(
      'coffeeLot',
      'YIRGACHEFFE|E T H I O P I A|washed     22 kg',
      0,
      0.285,
      0.27,
      0.271,
      0.164,
      '#d6b37b',
      '#56351c',
      'Courier',
    );
  });
}
