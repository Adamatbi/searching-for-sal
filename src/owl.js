import * as T from 'three';
import {
  add,
  box,
  plane,
  pole,
  ball,
  group,
  wall,
  point,
  solid,
  pi,
  ring,
  line,
  canvas,
  shapes,
} from './render.js';
import { iron, brass, cream } from './block.js';
import {
  flat,
  paperOnWall as sign,
  ink,
  ellipse,
  print,
  stains,
  framed,
  editions,
  plate,
} from './printshop.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';
import { lookingGlass } from './mirrors.js';
import { handhold } from './perches.js';
const { sin, cos } = Math;
const rose = 0x983b35,
  amber = 0xd2882c,
  bronze = 0xb77a3a,
  silver = 0xbdc0bd,
  black = 0x1d1a21,
  brandy = 0x6f2f14;
// Carved double bass. The blocks, bouts and ribs come off the same
// outline. The fingerboard continues past the neck onto the belly.
function bass() {
  const outline = new T.Shape();
  outline.moveTo(0, 0.192);
  for (let s of [-1, 1]) {
    const points = [
      [
        [0.212, 0.114],
        [0.376, 0.254],
        [0.321, 0.508],
      ],
      [
        [0.305, 0.563],
        [0.264, 0.592],
        [0.259, 0.659],
      ],
      [
        [0.137, 0.632],
        [0.136, 0.799],
        [0.213, 0.821],
      ],
      [
        [0.262, 0.981],
        [0.146, 1.146],
        [0.061, 1.158],
      ],
      [
        [0.058, 1.172],
        [0.044, 1.193],
        [0, 1.193],
      ],
    ];
    if (s < 0) for (let [[a, b], [c, d], [e, f]] of points) outline.bezierCurveTo(-a, b, -c, d, -e, f);
    else
      for (let j = 4; j >= 0; j--) {
        let [[a, b], [c, d]] = points[j],
          [e, f] = j ? points[j - 1][2] : [0, 0.192];
        outline.bezierCurveTo(c, d, a, b, e, f);
      }
  }
  outline.closePath();
  shapes.bassBody = new T.ExtrudeGeometry(outline, {
    depth: 0.165,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.016,
    curveSegments: 12,
  });
  group(
    -3.695,
    0.004,
    -3.928,
    0.801,
    () => {
      solid(0, 0.812, 0, 0.575, 1.17, 0.251);
      solid(0, 0.217, -0.052, 0.221, 0.077, 0.151);
      pole(0, 0.151, -0.083, 0.011, 0.29, silver);
      ball(0, 0.02, -0.083, 0.047, 0.038, 0.047, black);
      add('bassBody', 0, 0, -0.166, 1, 1, 1, 0xa55a23, 'wood');
      box(0, 1.409, -0.027, 0.078, 0.671, 0.092, 0xa1581b, 'wood');
      box(0, 1.259, 0.051, 0.087, 0.814, 0.043, black, 'white', 0, -0.062);
      add('ball', 0, 1.759, -0.046, 0.084, 0.255, 0.119, 0x743c20, 'white', -0.197);
      line(-0.052, 1.901, -0.104, 0.052, 1.901, -0.104, 0.048, 0x813b11);
      for (let side of [-1, 1]) {
        ring(0.051 * side, 1.901, -0.104, 0.029, 0.006, 0xba6c24, 0, pi / 2);
        for (let j = 0; j < 2; j++) {
          let y = 1.719 + j * 0.081;
          line(0, y, -0.041, 0.081 * side, y, -0.041, 0.009, brass);
          ball(0.084 * side, y, -0.041, 0.012, 0.036, 0.033, brass);
        }
        for (let j = 0; j < 14; j++) {
          let t = j * 0.462;
          let X = (a) => side * (0.129 + 0.014 * sin(a) - (0.036 * a) / 6.53);
          line(
            X(t),
            0.545 + 0.037 * t,
            0.018,
            X(t + 0.462),
            0.545 + 0.037 * (t + 0.462),
            0.018,
            0.008,
            0x1d120e,
            'twig',
          );
        }
        ball(side * 0.129, 0.548, 0.018, 0.027, 0.024, 0.008, black);
        ball(side * 0.096, 0.784, 0.018, 0.024, 0.024, 0.008, black);
        box(0.052 * side, 0.574, 0.055, 0.017, 0.086, 0.074, 0xeec282);
      }
      box(0, 0.614, 0.097, 0.178, 0.069, 0.012, 0xe3ae72);
      add('cap', 0, 0.361, 0.052, 0.093, 0.305, 0.034, black, 'white', pi + 0.185);
      for (let j = -1.5; j <= 1.5; j++) {
        line(j * 0.019, 0.396, 0.082, j * 0.026, 0.641, 0.107, 0.002, brass, 'twig');
        line(j * 0.026, 0.641, 0.107, j * 0.013, 1.672, 0.049, 0.0017, silver, 'twig');
      }
    },
    1,
    -0.087,
    0.124,
  );
}
function mic() {
  group(-2.711, 0, -3.362, 0.663, () => {
    pole(0, 0.028, 0, 0.181, 0.053, black);

    pole(0, 0.411, 0, 0.019, 0.826, silver);
    pole(0, 1.127, 0, 0.012, 0.643, silver);
    pole(0, 0.838, 0, 0.03, 0.076, black);
    solid(0, 0.722, 0, 0.041, 1.444, 0.041);
    box(0, 1.423, 0, 0.172, 0.023, 0.026, silver);
    for (let s of [-1, 1]) {
      box(s * 0.078, 1.496, 0, 0.018, 0.151, 0.027, silver);
      line(s * 0.05, 1.564, 0, s * 0.09, 1.564, 0, 0.018, iron);
    }
    eased(0, 1.57, 0, 0.117, 0.222, 0.091, silver, 0, 0, 0, 'alloy', 'white', 0.343);
    for (let j = -5; j <= 5; j++) box(0, 1.57 + j * 0.016, 0.046, 0.089, 0.009, 0.003, black);
    box(0, 1.558, 0.049, 0.014, 0.134, 0.005, silver);
    sign('owlSound', 'OWL', 0, 1.533, 0.052, 0.033, 0.023, '#a02927', '#f6cb8a', 'Arial');
    for (let i = 0; i < 22; i++) {
      let a = i * 0.296,
        b = a + 0.296;
      line(
        -0.225 + 0.143 * sin(a),
        0.006,
        0.04 + 0.187 * cos(a),
        -0.225 + 0.143 * sin(b),
        0.006,
        0.04 + 0.187 * cos(b),
        0.005,
        black,
        'twig',
      );
    }
    line(-0.086, 0.009, 0.093, -0.014, 1.421, -0.033, 0.005, black);
  });
}
function cocktail(x, y, z, note = false) {
  group(x, y, z, 0, () => {
    pole(0, 0.002, 0, 0.057, 0.004, 0xefe1cb);
    add('round', 0, 0.056, 0, 0.084, 0.105, 0.084, 0xefdbbd, 'white', 0, 0, 0, 'bottleglass');
    pole(0, 0.021, 0, 0.076 / 2, 0.026, 0x893810);
    ring(0, 0.109, 0, 0.041, 0.0016, silver, pi / 2);
    for (let j = 0; j < 2; j++)
      eased(
        0.013 * j - 0.009,
        0.036,
        0.005 * cos(j * 3),
        0.028,
        0.022,
        0.022,
        0xdac9af,
        1.74 * j,
        0,
        0.15,
        'bottleglass',
      );
    if (!note) return;
    for (let j = 0; j < 14; j++) {
      let a = 0.796 + j * 0.058;
      add(
        'ball',
        0.042 * sin(a),
        0.107,
        0.042 * cos(a),
        0.004,
        0.006 + 0.002 * cos(a * 12),
        0.002,
        0xb9232f,
        'white',
        0,
        a,
      );
    }
    group(0.026, 0.002, 0.104, -0.212, () => {
      box(0, 0, 0, 0.117, 0.003, 0.109, 0xc19d6f);
      flat(
        'owlnine',
        'Vic — 2nd set|Theo sits in on 3|June takes 2nd chorus|on NEXT TRAIN|ask re: Sat. money — A',
        0,
        0.0016,
        0,
        0.114,
        0.105,
        '#efd2a6',
        '#402027',
        'hand:napkin at the night owl bar',
      );
    });
  });
}
function rack() {
  editions(
    'cellar',
    (c, i, r) => {
      let bg = ['#edd6a1', '#873525', '#e9d7a3', '#24503f', '#3d3052', '#f6e2bc'][i % 6],
        fg = i % 6 === 2 || i % 6 === 0 || i % 6 === 5 ? '#362719' : '#f8cd77';
      c.fillStyle = bg;
      c.fillRect(0, 0, 240, 240);
      c.strokeStyle = fg;
      c.lineWidth = 4;
      c.strokeRect(10, 10, 220, 220);
      ellipse(c, 120, 62, r(20, 43), 31, fg);
      ink(c, bg, 'bold italic 33px Georgia', String(2014 + ((i * 7 + Math.floor(i / 10) * 3) % 10)), 120, 71, 65, 'center');
      ink(
        c,
        fg,
        i % 2 ? 'bold 43px Georgia' : 'italic 39px Georgia',
        [
          'BARBERA',
          'Rioja',
          'CÔTES DU RHÔNE',
          'CHIANTI',
          'MALBEC',
          'R O S A T O',
          'RIESLING',
          'Sancerre',
          'NERO D’AVOLA',
          'CABERNET',
        ][i % 10],
        120,
        145,
        207,
        'center',
      );
      ink(
        c,
        fg,
        '24px Arial',
        ['PIEMONTE', 'CRIANZA', 'RHÔNE', 'TOSCANA', 'MENDOZA', 'ABRUZZO', 'FINGER LAKES', 'LOIRE', 'SICILIA', 'NORTH FORK'][i % 10],
        120,
        193,
        206,
        'center',
      );
      stains(c, r, 214);
    },
    76,
  );
  group(3.386, 0, -4.38, -pi / 2, () => {
    // 3D reflections in the silvered surface, with a narrow bevel.
    const c = point(0, 2, 0);
    lookingGlass(c, point(0, 2, 1).sub(c), 4.638, 1.92, 8.925);
    plane(0, 2, 0, 4.638, 1.92, 0xffffff, 'white', 0, 0, 0, 'silvered');
    for (let x of [-2.351, -0.826, 0.826, 2.351]) box(x, 2, 0.022, 0.059, 2.132, 0.068, bronze);
    for (let y of [1.025, 3.027]) box(0, y, 0.048, 4.796, 0.145, 0.135, 0x512b16, 'wood');
    for (let x of [-1.73, 0, 1.73])
      box(x, 2.946, 0.162, 1.217, 0.031, 0.062, 0xffc270, 'white', 0, 0, 0, 'glow');
    wall(0, 0.49, 0.113, 4.781, 0.98, 0.341, 0x592f21, 'wood');
    let r = variation(387);
    let index = 0;
    for (let j = 0; j < 3; j++) {
      let y = 1.091 + j * 0.453;
      box(0, y - 0.039, 0.17, 4.79, 0.078, 0.383, 0x684020, 'wood');
      box(0, y - 0.012, 0.36, 4.794, 0.018, 0.011, brass);
      for (let k = 0; k < 27; k++) {
        if (r(0, 1) < 0.12 || (j === 2 && k >= 11 && k <= 15)) continue;
        let x = -2.188 + k * 0.169 + r(-0.012, 0.013),
          z = r(0.128, 0.255);
        const tall = (k + j * 3) % 5,
          c = [0x173929, 0x62361b, 0x941e16, 0x3d1c1d, 0x24282b][tall];
        group(x, y, z, r(-0.332, 0.524), () => {
          let h = r(0.157, 0.214),
            neck = r(0.064, 0.139),
            w = r(0.083, 0.119);
          if (tall === 1) {
            eased(0, 0.094, 0, 0.124, 0.186, 0.116, c);
            box(0, 0.181, 0, 0.122, 0.017, 0.118, bronze);
            h = 0.168;
            neck = 0.079;
            w = 0.122;
          } else if (tall === 2) {
            h = 0.091;
            neck = 0.083;
            ball(0, 0.061, 0, 0.109, 0.12, 0.107, c);
          } else {
            pole(0, h / 2, 0, w * 0.5, h, c);
            ball(0, h, 0, w, 0.09, w, c);
          }
          pole(0, h + neck * 0.5, 0, 0.021, neck, c);
          pole(0, h + neck, 0, 0.024, 0.035, [bronze, cream, brass, rose, black][k % 5]);
          plate('cellar', index++, 0, h * 0.514, 0.5 * w + 0.002, w * 0.849, h * 0.623);
        });
      }
    }
    // Stemware suspended by the feet from brass rails.
    for (let x of [-0.337, -0.171, 0, 0.171, 0.337]) {
      line(x, 2.649, 0.021, x, 2.649, 0.337, 0.009, brass);
      line(x + 0.058, 2.649, 0.021, x + 0.058, 2.649, 0.337, 0.009, brass);
      pole(x + 0.028, 2.665, 0.251, 0.042, 0.007, silver);
      pole(x + 0.028, 2.609, 0.251, 0.004, 0.111, silver);
      ball(x + 0.028, 2.509, 0.251, 0.099, 0.129, 0.099, 0xe3d2b8, 'white', 'bottleglass');
      ring(x + 0.028, 2.466, 0.251, 0.043, 0.00158, silver, pi / 2);
    }
  });
}

export function club() {
  for (let z of [-5.377, -3.76]) {
    line(-3.377, 3.814, z, -3.377, 3.221, z, 0.018, bronze);
    pole(-3.377, 3.169, z, 0.147, 0.22, black);
    pole(-3.377, 3.049, z, 0.114, 0.025, 0xffc889, 'white', 'glow');
  }
  bass();
  mic();
  rack();
  group(2.217, 0, -4.243, -pi / 2, () => {
    handhold('The bar', point(0, 0, 0), point(1, 0, 0), 4.42, 0.819, 1.15, false, -1.077);
    for (let z of [0.449, 0.514])
      line(-2.156, 0.213, z, 2.156, 0.213, z, 0.022, brass, 'pole', 'white', 'alloy');
    for (let u of [-2, -1, 0, 1, 2]) line(u, 0.213, 0.353, u, 0.213, 0.564, 0.021, brass);
    for (let j of [-1, 1]) {
      add('cap', j * 0.093, 1.261, -0.217, 0.103, 0.222, 0.103, silver, 'white', 0, 0, 0, 'alloy');
      pole(j * 0.093, 1.391, -0.217, 0.029, 0.039, bronze);
    }
    group(1.636, 1.15, 0.082, 0.31, () => {
      add('round', 0, 0.108, 0, 0.165, 0.216, 0.165, 0xf9e4b6, 'white', 0, 0, 0, 'bottleglass');
      ring(0, 0.216, 0, 0.082, 0.006, brass, pi / 2);
      for (let j = 0; j < 6; j++) {
        box(
          0.032 * sin(6 * j),
          0.091,
          j * 0.021 - 0.05,
          0.074,
          0.143,
          0.001,
          0x779365,
          'white',
          j * 0.485,
          0,
          j * 0.183,
        );
      }
      sign('tips49', 'BAND   FUND', 0, 0.118, 0.087, 0.123, 0.064, '#fbe2a6', '#441e20', 'Courier', 0, 0.12);
    });
    for (let j of [-1, 0, 1]) cocktail(0.872 * j + 0.17, 1.15, 0.181);
  });
  for (let [j, x] of [0.692, 1.779, 2.848].entries())
    framed([1, 3, 2][j], x, 2.027 + 0.178 * cos(j * 3), -7.712, 0.994, 0, brass);
  // Gold line around each picture, with milk-glass sconces above.
  for (let x of [0.901, 2.73]) {
    line(x, 2.866, -7.86, x, 2.866, -7.48, 0.016, brass);
    pole(x, 2.971, -7.473, 0.09, 0.214, 0xffbc71, 'white', 'glow');
    ring(x, 3.078, -7.473, 0.094, 0.009, bronze, pi / 2);
  }
  cocktail(-4.03, 1.363, -6.208);
  // Snare brushes.
  for (let dx of [-0.049, 0.058]) {
    let z = -2.21 + 0.587 + dx;
    line(-3.727, 0.616, z, -3.599, 0.616, z - 0.011, 0.009, black);
    for (let t = -4; t <= 4; t++)
      line(-3.599, 0.616, z - 0.011, -3.483, 0.614, z + t * 0.01, 0.001, silver, 'twig');
  }
  // A little standing-room table to the piano player's right.
  group(-1.714, 0, -6.464, 0.09, () => {
    pole(0, 0.48, 0, 0.027, 0.942, black);
    pole(0, 0.016, 0, 0.217, 0.032, bronze);
    pole(0, 0.962, 0, 0.391, 0.056, 0x774324, 'wood');
    solid(0, 0.481, 0, 0.057, 0.962, 0.057);
    solid(0, 0.962, 0, 0.717, 0.056, 0.721);
    cocktail(0.055, 0.99, 0.093, true);
    pole(0.128, 1.056, -0.18, 0.048, 0.132, 0xad2926);
    ball(0.126, 1.14, -0.18, 0.024, 0.046, 0.019, 0xffba70, 'white', 'glow');
  });
  // An old Heriz-inspired runner. The pattern is interrupted where feet
  // have worn the wool through to the cotton warp.
  canvas(
    'wineRunner',
    467,
    813,
    (c, w, h) => {
      let r = variation(72835);
      c.fillStyle = '#782026';
      c.fillRect(0, 0, w, h);
      for (let [n, v] of [2, 8, 14, 42, 47, 55, 69].entries()) {
        c.strokeStyle = n === 3 ? '#291e32' : n % 2 ? '#a97b49' : '#d7a968';
        c.lineWidth = n === 3 ? 21 : 3;
        c.strokeRect(v, v, w - 2 * v, h - 2 * v);
      }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) {
          let x = 127 + j * 106,
            y = 138 + i * 134;
          for (let k = 0; k < 10; k++) {
            let a = k * 0.628;
            ellipse(c, x + 31 * sin(a), y + 31 * cos(a), 11, 22, k % 2 ? '#bb7741' : '#b59c64', -a);
            ellipse(c, x + 34 * sin(a), y + 34 * cos(a), 4, 13, '#5f2633', -a);
          }
          ellipse(c, x, y, 20, 26, '#222435');
          ellipse(c, x, y, 12, 11, '#a68c53');
        }
      for (let j = 0; j < 2171; j++) ellipse(c, r(48, w - 49), r(121, 745), r(2, 15), r(1, 2.3), '#b388562a');
      stains(c, r, 53181, w, h);
    },
    false,
    213444,
  );
  print(-1.606, 0.00071, -4.018, 1.332, 4.976, 'wineRunner', 0.042, -pi / 2);
  // The amber sign faces out through the glass.
  sign('owlGlass', 'LIVE  JAZZ', 2.811, 2.28, -0.284, 1.879, 0.427, '#34121d', '#ff893f', 'cursive');
  sign(
    'owlGlassIn',
    'LATE   SET   •   11',
    2.811,
    2.28,
    -0.29,
    1.879,
    0.427,
    '#34121d',
    '#ffe4b8',
    'cursive',
    pi,
  );
  box(2.811, 2.28, -0.287, 1.886, 0.434, 0.002, black);
  for (let x of [2.035, 3.586]) line(x, 2.482, -0.285, x, 3.328, -0.285, 0.007, black);
}

// From the drummer's stool the paper is the right way up. One singer
// has crossed out a song on both copies, here and upstairs at June's.
export function traps() {
  const half = pi / 2,
    twopi = 2 * pi,
    shell = 0x852c25;
  function stand(x, z, h, r, swing = 0) {
    pole(x, h * 0.5, z, 0.008, h, silver, 'white', 'metal');
    pole(x, h * 0.289, z, 0.014, h * 0.572, iron);
    for (let t of [0.141, 0.2, h * 0.56, h - 0.022]) {
      pole(x, t, z, 0.019, 0.023, silver);
      line(x, t, z, x + 0.024, t, z + 0.024, 0.004, brass);
      box(x + 0.026, t, z + 0.027, 0.017, 0.009, 0.005, iron, 'white', 0.441);
    }
    for (let k = 0; k < 3; k++) {
      let a = (k * twopi) / 3 + swing,
        X = r * cos(a),
        Z = r * sin(a);
      line(x, 0.151, z, x + X, 0.016, z + Z, 0.009, silver);
      line(x, 0.211, z, x + X * 0.671, 0.061, z + Z * 0.671, 0.004, iron);
      pole(x + X, 0.011, z + Z, 0.013, 0.022, black);
    }
  }
  function drum(x, y, z, r, d, k) {
    group(
      x,
      y,
      z,
      0,
      () => {
        pole(0, 0, 0, r, d, k === 1 ? 0xa98668 : shell, k === 1 ? 'white' : 'wood');
        for (let j of [-1, 1]) {
          const h = (j * d) / 2;
          pole(0, h, 0, r, 0.009, k === 2 ? 0x342421 : cream);
          ring(0, h, 0, r + 0.006, 0.007, silver, half, 0, 'metal');
          ring(0, h - j * 0.013, 0, r + 0.007, 0.0034, black, half);
          for (let i = 0; i < 10; i++) {
            let a = (i * twopi) / 10,
              X = (r + 0.012) * sin(a),
              Z = (r + 0.012) * cos(a);
            pole(X, h - j * d * 0.178, Z, 0.0037, d * 0.446, silver);
            pole(X, h + j * 0.009, Z, 0.006, 0.009, iron);
            eased(X, h - j * d * 0.373, Z, 0.016, 0.033, 0.016, silver, a);
          }
        }
        if (k === 1) {
          for (let j = 0; j < 15; j++)
            line(
              -r + 0.002,
              -d / 2 - 0.006,
              (j - 7) * 0.0035,
              r - 0.002,
              -d / 2 - 0.006,
              (j - 7) * 0.0035,
              0.00074,
              silver,
            );
          for (let t of [-1, 1]) box((r - 0.013) * t, -d / 2 - 0.006, 0, 0.018, 0.004, 0.054, brass);
          line(-0.121, d * 0.5 + 0.012, -0.113, 0.121, d * 0.5 + 0.012, 0.11, 0.0056, 0xcfac64);
          line(-0.137, d * 0.5 + 0.021, -0.064, 0.119, d * 0.5 + 0.024, 0.063, 0.0058, pineStick);
        }
      },
      1,
      k === 3 ? half : 0,
    );
  }
  const pineStick = 0xd7b282;
  // The kick sits on two angled spurs. Leave an air gap to the floor.
  drum(0, 0.301, 0, 0.278, 0.341, 3);
  sign('owlDrum', 'NIGHT  OWL', 0, 0.321, 0.177, 0.351, 0.078, '#ecdebd', '#32253a', 'Georgia');
  line(0.127, 0.221, 0.172, 0.127, 0.221, 0.179, 0.049, black);
  ring(0.127, 0.221, 0.179, 0.046, 0.004, silver);
  solid(0, 0.422, 0, 0.414, 0.364, 0.299);
  for (let s of [-1, 1]) {
    line(0.231 * s, 0.171, 0.12, 0.322 * s, 0.014, 0.211, 0.011, silver);
    pole(0.322 * s, 0.012, 0.211, 0.014, 0.025, black);
  }
  // Heel plate, chain, return spring and felt beater.
  box(0, 0.011, -0.318, 0.103, 0.017, 0.262, iron);
  box(0, 0.042, -0.306, 0.069, 0.013, 0.189, silver, 'white', 0, -0.204);
  for (let j = 0; j < 6; j++) box(0, 0.062 - 0.006 * j, -0.237 - j * 0.028, 0.052, 0.004, 0.004, black);
  for (let s of [-1, 1]) line(0.043 * s, 0.018, -0.218, 0.042 * s, 0.14, -0.218, 0.01, black);
  line(-0.061, 0.141, -0.218, 0.061, 0.141, -0.218, 0.006, silver);
  for (let i = 0; i < 11; i++) ring(0.054, 0.048 + i * 0.007, -0.215, 0.0067, 0.0011, brass, half);
  for (let k = 0; k < 9; k++) box(0.001, 0.067 + k * 0.008, -0.235, 0.012, 0.005, 0.004, black);
  line(0.013, 0.122, -0.221, 0.013, 0.319, -0.281, 0.003, silver);
  ball(0.013, 0.319, -0.281, 0.044, 0.046, 0.058, 0xf2e2c7, 'velvet');
  // Birch toms sit at different angles, a floor tom and a wire snare.
  line(0, 0.514, 0.018, 0, 0.722, 0.018, 0.014, silver);
  line(-0.212, 0.684, 0, 0.186, 0.649, 0, 0.012, silver);
  drum(0.063, 0.704, 0.016, 0.149, 0.204, 0);
  drum(-0.451, 0.433, -0.189, 0.19, 0.362, 0);
  for (let j = 0; j < 3; j++) {
    let a = (twopi * j) / 3;
    line(
      -0.451 + 0.193 * cos(a),
      0.397,
      -0.189 + 0.193 * sin(a),
      -0.451 + 0.221 * cos(a),
      0.007,
      -0.189 + 0.221 * sin(a),
      0.009,
      silver,
    );
    pole(-0.451 + 0.221 * cos(a), 0.012, -0.189 + 0.221 * sin(a), 0.015, 0.024, black);
  }
  stand(0.354, -0.25, 0.53, 0.177);
  drum(0.354, 0.616, -0.25, 0.169, 0.132, 1);
  // Spun bell, bow, edge, felt washer and wing nut.
  function cymbal(x, y, z, r, a, up = 1) {
    group(
      x,
      y,
      z,
      0,
      () => {
        if (!shapes.ride) {
          const profile = [
            [0.022, 0.14],
            [0.11, 0.14],
            [0.169, 0.127],
            [0.225, 0.087],
            [0.282, 0.053],
            [0.51, 0.04],
            [0.835, 0.017],
            [1, 0],
          ].map(([x, y]) => new T.Vector2(x, y));
          shapes.ride = new T.LatheGeometry(profile, 48);
        }
        add('ride', 0, 0, 0, r, r * up, r, 0xc29b4e, 'white', 0, 0, 0, 'metal');
        for (let j = 0; j < 38; j++) {
          let t = 0.295 + 0.019 * j;
          ring(0, r * 0.073 * (1 - t) * up, 0, t * r, 0.00059, j % 4 ? 0xd9ab5f : 0x916635, half, 0, 'metal');
        }
        pole(0, 0.041, 0, 0.018, 0.018, black);
        box(0, 0.057, 0, 0.053, 0.019, 0.009, silver);
      },
      1,
      0,
      a,
    );
  }
  stand(-0.617, 0.214, 1.114, 0.201, 0.33);
  cymbal(-0.617, 1.035, 0.214, 0.258, -0.145);
  stand(0.465, 0.274, 1.216, 0.167, 0.73);
  cymbal(0.465, 1.14, 0.274, 0.214, 0.19);
  stand(0.704, -0.379, 0.937, 0.16, 0.023);
  cymbal(0.704, 0.811, -0.379, 0.164, 0, -1);
  cymbal(0.704, 0.844, -0.379, 0.164, -0.031);
  box(0.677, 0.033, -0.498, 0.063, 0.022, 0.23, black, 'white', 0.19, -0.22);
  stand(-0.036, -0.7, 0.428, 0.168);
  pole(-0.036, 0.496, -0.7, 0.179, 0.102, black);
  ring(-0.036, 0.531, -0.7, 0.18, 0.004, brass, half);
  solid(-0.036, 0.48, -0.7, 0.297, 0.119, 0.29);
  // A strip of gaffer tape and the drummer's own tuning key.
  for (let [x, z] of [
    [-0.457, -0.205],
    [0.351, -0.254],
    [0.711, -0.37],
    [-0.15, 0.215],
  ]) {
    box(x, 0.00041, z, 0.135, 0.00072, 0.022, 0xc2a684);
    box(x, 0.00045, z, 0.02, 0.00077, 0.145, 0xbaad93);
  }
  line(0.461, 0.004, -0.54, 0.509, 0.004, -0.549, 0.003, silver);
  line(0.486, 0.004, -0.545, 0.489, 0.005, -0.571, 0.004, silver);
  box(0.491, 0.006, -0.577, 0.011, 0.011, 0.012, 0x9899a1);
  flat(
    'owlSet',
    'JUNE LEE TRIO   /   TWO SETS|1     SUNDAY COAT    Bb|2    THE NEXT TRAIN   F|3     BLUE HOUR    Ab|4     THREE DOWN   C|       June on piano',
    -0.313,
    0.0012,
    -0.514,
    0.211,
    0.239,
    '#e8cc90',
    '#251b17',
    'hand:night owl drummer:felt',
    2.842,
  );
  for (let k of [-1, 1])
    box(-0.313 + 0.028 * k, 0.0014, -0.514 - 0.107 * k, 0.049, 0.00074, 0.022, 0x766a59, 'white', 0.157 * k);
}
