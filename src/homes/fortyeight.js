import * as T from 'three';
import {
  group,
  box,
  wall,
  ball,
  pole,
  ring,
  solid,
  point,
  plane,
  canvas,
  add,
  pi,
  line,
  shapes,
  textures,
} from '../render.js';
import { eased } from '../edges.js';
import { framed, paperOnWall, stains, flat, ellipse } from '../printshop.js';
import { lookingGlass } from '../mirrors.js';
import { ginkgo } from '../lenox.js';
import { variation } from '../street-trees.js';
import { handhold } from '../perches.js';
import { pencil, envelope, cup, jot } from './post.js';
import { armchair, carpet, stack, books, wallBooks, standardLamp } from './interiors.js';
const red = 0xb63937,
  ink = 0x21242a,
  gold = 0xc18e3e,
  oak = 0x6d3921,
  ivory = 0xfbeace,
  blue = 0x24385a,
  steel = 0xa4a2a2,
  green = 0x406857;
const { sin, cos, abs, pow, max } = Math,
  half = pi / 2;
// A fitted draping form. The neck ring, shoulder cap, underarm seam and
// chalk line all follow the same contours as the unbleached linen cover.
const stations = [
  [0.902, 0.161, 0.117, 0],
  [0.943, 0.188, 0.13, -0.009],
  [1.012, 0.197, 0.143, -0.012],
  [1.081, 0.181, 0.131, -0.004],
  [1.179, 0.14, 0.097, 0.007],
  [1.236, 0.128, 0.096, 0.006],
  [1.311, 0.145, 0.107, 0.002],
  [1.378, 0.163, 0.129, 0.012],
  [1.427, 0.166, 0.143, 0.019],
  [1.486, 0.179, 0.129, 0.009],
  [1.536, 0.202, 0.103, -0.004],
  [1.566, 0.208, 0.086, -0.002],
  [1.593, 0.17, 0.079, -0.001],
  [1.616, 0.095, 0.073, 0.004],
  [1.641, 0.067, 0.066, 0],
  [1.699, 0.064, 0.064, 0],
  [1.701, 0.001, 0.001, 0],
];
function loft(key, p, fn, n = 64) {
  if (shapes[key]) return;
  const positions = [],
    uv = [],
    index = [];
  for (let j = 0; j < p.length; j++)
    for (let k = 0; k <= n; k++) {
      let t = k / n,
        v = fn(t * 2 * pi, p[j], j);
      positions.push(...v);
      uv.push(t, j / (p.length - 1));
      let l = positions.length / 3 - 1;
      if (j && k) index.push(l - n - 2, l - n - 1, l, l - n - 2, l, l - 1);
    }
  const g = (shapes[key] = new T.BufferGeometry());
  g.setIndex(index);
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
}
function tailor(t, [y, w, d, z], i) {
  const x = w * sin(t),
    c = cos(t);
  const eye = i > 5 && i < 10 ? 0.022 * max(0, c) * Math.exp(-((x / 0.041) ** 2)) : 0;
  return [x, y, z + c * d - eye];
}
function form(n) {
  const body = 'duckBust';
  loft(body, stations, tailor);
  add(body, 0, 0, 0, 1, 1, 1, 0xe1c59c, 'velvet', 0, 0, 0, 'linen');
  for (let u of [0, 0.489, -0.489, 1.56, -1.56, pi])
    for (let i = 1; i < stations.length - 1; i++)
      line(
        ...tailor(u, stations[i - 1], i - 1),
        ...tailor(u, stations[i], i),
        i % 2 ? 0.0017 : 0.0022,
        0xb09069,
        'twig',
      );
  pole(0, 1.696, 0, 0.072, 0.031, oak, 'wood');
  pole(0, 1.733, 0, 0.031, 0.043, gold, 'white', 'metal');
  ball(0, 1.768, 0, 0.081, 0.063, 0.081, oak, 'wood');
  for (let s of [-1, 1]) {
    line(0.165 * s, 1.502, -0.008, 0.192 * s, 1.51, -0.008, 0.063, 0xc8b48b);
    line(0.191 * s, 1.51, -0.008, 0.198 * s, 1.511, -0.008, 0.041, oak);
  }
  for (let k = 0; k < 4; k++) {
    let h = 1.302 + k * 0.031;
    line(-0.058, h, 0.123, -0.032, h + 0.009, 0.121, 0.00091, steel);
    ball(-0.059, h, 0.124, 0.006, 0.006, 0.006, k % 2 ? red : blue);
  }
  for (let j = 0; j < 3; j++) {
    group(0, 0, 0, (2 * j * pi) / 3, () => {
      line(0, 0.253, 0, 0.101, 0.123, 0, 0.044, oak, 'twig', 'wood');
      line(0.1, 0.122, 0, 0.263, 0.064, 0, 0.034, oak, 'twig', 'wood');
      ball(0.257, 0.068, 0, 0.083, 0.073, 0.069, oak, 'wood');
      pole(0.259, 0.03, 0, 0.024, 0.06, gold);
    });
  }
  pole(0, 0.56, 0, 0.018, 0.968, gold, 'white', 'metal');
  pole(0, 0.289, 0, 0.043, 0.236, oak, 'wood');
  for (let k = 0; k < 7; k++)
    pole(0, 0.104 + 0.049 * k, 0, 0.049 + 0.014 * sin(2 * k), 0.041, k % 3 ? oak : gold);
  for (let h of [0.156, 0.453, 0.866]) ball(0, h, 0, 0.127, 0.096, 0.127, oak, 'wood');
  const key = 'bias' + n,
    shade = n === 1 ? 0x8d3541 : 0x2b6157;
  const hem = (t, u) => {
    const r = 0.137 + (0.273 + 0.036 * cos(22 * t + u) + 0.018 * sin(t * 9 - u * 4)) * pow(u, 0.698);
    return [
      sin(t) * r,
      1.213 - u * (n === 1 ? 0.702 : 0.523) + u * u * (0.018 * sin(5 * t) + 0.021 * sin(11 * t + u)),
      cos(t) * r * 0.89,
    ];
  };
  loft(
    key,
    Array.from({ length: 21 }, (_, i) => i / 20),
    hem,
    128,
  );
  add(key, 0, 0, 0, 1, 1, 1, shade, 'velvet', 0, 0, 0, 'linen');
  for (let i = 0; i < 97; i++) {
    let a = (pi * 2 * i) / 96,
      b = (pi * 2 * (i + 1)) / 96;
    if (i < 96) line(...hem(a, 0.993), ...hem(b, 0.993), 0.0049, n === 1 ? ivory : gold);
    if (!(i % 4)) ball(...hem(a, 0.914), 0.012, 0.013, 0.013, ivory, 'white', 'metal');
  }
  for (let j = 0; j < 40; j++)
    line(...hem((j * pi) / 20, 0.023), ...hem(((j + 1) * pi) / 20, 0.023), 0.017, 0xd6b688);
  solid(0, 0.88, 0, 0.34, 1.693, 0.259);
}
function rack(x, y, z, yaw, small) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      box(0, 0, 0, 1.197, 0.791, 0.043, oak, 'wood');
      for (let j = 0; j < 5; j++) {
        const h = -0.335 + j * 0.16;
        box(0, h, 0.07, 1.198, 0.021, 0.132, 0xcd9a5c, 'wood');
        for (let k = 0; k < 11; k++) {
          if (k === j * 2 && j < 4) continue;
          const X = -0.511 + 0.1022 * k;
          const tint = new T.Color()
            .setHSL((k + j * 2) / 17, 0.381 + j * 0.07, 0.332 + (k % 4) * 0.111)
            .getHex();
          pole(X, h + 0.061, 0.078, 0.034, 0.087, tint, 'velvet');
          for (let y of [0.018, 0.106]) pole(X, h + y, 0.078, 0.043, 0.011, ivory);
          pole(X, h + 0.113, 0.078, 0.006, 0.014, oak);
        }
      }
    },
    small ? 0.728 : 1,
  );
}
function shears(x, y, z, a) {
  group(x, y, z, a, () => {
    for (let s of [-1, 1]) {
      const h = 0.003 + (s + 1) * 0.001;
      ring(s * 0.024, h, 0.059, s === 1 ? 0.021 : 0.018, 0.0034, gold, half, 0, 'metal');
      line(s * 0.017, h, 0.048, 0, h, 0.001, 0.0036, gold);
      line(0, h, 0, -s * 0.019, h, -0.107, 0.0058, steel, 'twig', 'white', 'metal');
    }
    pole(0, 0.006, 0, 0.005, 0.004, gold);
  });
}
export function mirror(x, y, z, a, w, h) {
  group(x, y, z, a, () => {
    box(0, 0, -0.009, w + 0.091, h + 0.091, 0.044, oak, 'wood');
    for (let s of [-1, 1]) {
      box(s * (w / 2 + 0.007), 0, 0.019, 0.019, h + 0.043, 0.017, gold);
      box(0, s * (h / 2 + 0.007), 0.019, w + 0.029, 0.019, 0.017, gold);
    }
    plane(0, 0, 0.017, w, h, 0xffffff, 'white', 0, 0, 0, 'silvered');
    const o = point(0, 0, 0.017);
    lookingGlass(o, point(0, 0, 1.017).sub(o), w, h, 4.219);
  });
}
export function celeste() {
  // Distinct fitting areas occupy the dormers. Mirrors are unwarped in
  // room coordinates, with the ginkgo taped to the wooden rail.
  group(-0.994, 0, -2.897, 0.68, () => form(1));
  group(-0.802, 0, -3.927, 1.729, () => form(-1));
  mirror(-1.96, 1.23, -2.29, half, 0.78, 1.875);
  wall(-2.021, 1.073, -2.29, 0.057, 2.143, 0.863, oak, 'wood');
  group(-1.926, 1.492, -2.641, half, () => {
    group(0, 0, 0, 0, () => ginkgo(0, 0, 0, 0.153, 1.538), 1, half);
    box(0, -0.045, 0.002, 0.039, 0.021, 0.001, 0xebdaac, 'white', 0, 0, -0.263);
  });
  group(2.744, 0.914, -3.473, pi, () => {
    box(-0.223, 0.005, 0.019, 1.481, 0.01, 0.948, 0x48655a);
    // A satin bias roll and a folded, gold-flecked remnant.
    line(-0.785, 0.098, 0.386, 0.809, 0.098, 0.386, 0.099, 0xc28a87, 'pole', 'velvet');
    for (let a of [-1, 1]) line(0.781 * a, 0.099, 0.386, 0.921 * a, 0.099, 0.386, 0.037, 0xe6b377);
    for (let j = 0; j < 6; j++) {
      let x = -0.815 + j * 0.087;
      box(
        x,
        0.0135 + j * 0.001,
        -0.046,
        0.101,
        0.005,
        0.371,
        [0xe2c89f, red, 0x6a7568, 0xe7ad80, blue, 0x98524e][j],
        'velvet',
        -0.016 * j,
      );
      ball(x, 0.023, 0.115, 0.01, 0.009, 0.009, ivory);
    }
    jot(
      'hem812',
      -0.613,
      0.022,
      0.182,
      0.218,
      0.06,
      'pad',
      'C. Lewis, 48 Hudson, loft|ivory silk bodice — hand clean|NO STEAM|Fri.\t>$14.00|paid',
      { who: 'harbor cleaners counter', pen: 'ballpoint', head: 'HARBOR CLEANERS|Tailoring • French cleaning • Hudson St.', number: '812', wide: 0.15 },
    );

    jot(
      'cornerM',
      0.248,
      0.012,
      0.133,
      0.224,
      0.074,
      'kraft',
      'C. —|navy silk, 18 in., the rest of|the Novak coat lining. One corner|went to a sleeve. For your forms,|no charge.   M.',
      { who: 'mina', pen: 'blue', head: 'ADLER|48 Hudson' },
    );

    // The late set: a bar check for a table of three.
    jot(
      'dearA',
      -0.192,
      0.012,
      -0.143,
      0.242,
      0.174,
      'pad',
      'Thu 10/22   tbl 9   3 guests|late set, cover x 3\t>$45.00|2 Manhattan\t>$28.00|1 club soda\t>$3.00|2 Manhattan\t>$28.00|C. Lewis   12:48\t>$104.00',
      { who: 'night owl waiter', pen: 'black', head: 'THE NIGHT OWL|Hudson Street • The Late Set at 11', number: '0731', wide: 0.16 },
    );

    // The almanac's October page, one evening ringed.
    jot(
      'dearM',
      0.089,
      0.013,
      -0.147,
      0.237,
      -0.166,
      'plain',
      '.SUN AND MOON, NEW YORK — OCTOBER|;Mon 26   rises 7:19   sets 6:00|;Tue 27   rises 7:20   sets 5:59|;Wed 28   rises 7:21   sets 5:57|;Thu 29   rises 7:22   sets 5:56|Tues. — 50, up top',
      {
        who: 'celeste',
        pen: 'pencil',
        paper: '#f2ead6',
        print: '#2d2a26',
        draw: (c, w, h, writing) => {
          if (!writing) return;
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(196, 178, 178, 25, -0.02, 0, 7);
          c.stroke();
        },
      },
    );

    shears(0.337, 0.012, -0.113, 0.536);
    pencil(-0.281, 0.016, 0.165, 0.041);
  });
  rack(4.744, 1.622, -2.121, -half, true);

  group(-0.212, 0, -2.611, -0.192, () => {
    wall(0, 0.102, 0, 0.7, 0.204, 0.56, oak, 'wood');
    box(0, 0.22, 0, 0.719, 0.034, 0.583, 0xe0be95, 'velvet');
    for (let j = 0; j < 9; j++) ball(-0.307 + j * 0.077, 0.112, 0.287, 0.013, 0.013, 0.012, bronze);
  });
  // Dot still has to pick a few of the green sequins out of the floor.
  let r = variation(163);
  for (let j = 0; j < 41; j++) {
    let x = r(0.227, 0.592),
      z = r(-2.833, -2.186);
    ring(x, 0.00076, z, 0.0033, 0.0012, j % 2 ? gold : 0x199773, r(1.15, 1.82), r(-0.38, 0.33), 'metal');
  }
  const t = shapeThread();
  add(t, 0.363, 0.00099, -2.533, 1, 1, 1, 0xd9b99a);
}
const bronze = 0xb48a4c;
function shapeThread() {
  if (!shapes.unwound) {
    const path = new T.CatmullRomCurve3(
      [
        [-0.249, 0, -0.19],
        [-0.135, 0, -0.159],
        [-0.056, 0.00041, -0.095],
        [0.078, 0.00041, -0.064],
        [0.08, 0.00041, 0.023],
        [0.017, 0, -0.002],
        [0.081, 0.00041, -0.079],
        [0.293, 0, 0.131],
      ].map((v) => new T.Vector3(...v)),
    );
    shapes.unwound = new T.TubeGeometry(path, 52, 0.00096, 6);
  }
  return 'unwound';
}
export function mina() {
  // The pattern paper hangs from a strip of pine behind Mina's machine.
  group(-4.766, 1.808, -1.807, half, () => {
    box(0, 0.618, 0, 2.147, 0.071, 0.05, oak, 'wood');
    for (let j = 0; j < 3; j++) {
      const x = 0.611 - 0.616 * j,
        key = 'sloper' + j;
      canvas(key, 340, 660, (c, w, h) => {
        const r = variation(425 + j);
        c.fillStyle = '#d8af78';
        c.fillRect(0, 0, w, h);
        stains(c, r, 4900, w, h);
        const path = new Path2D(
          [
            'M74 45 L105 112 Q168 175 249 70 L304 92 Q257 211 286 312 L310 593 L27 603 L66 348 Q88 277 36 190 Z',
            'M39 75 L279 75 Q242 139 270 306 L322 557 L20 563 L67 264 Z',
            'M28 137 Q57 -9 225 57 Q274 87 317 219 L278 560 L134 614 L95 487 Z',
          ][j],
        );
        c.strokeStyle = '#483728';
        c.lineWidth = 4;
        c.stroke(path);
        c.save();
        c.translate(169, 321);
        c.scale(0.932, 0.945);
        c.translate(-169, -321);
        c.lineWidth = 2;
        c.setLineDash([9, 6]);
        c.stroke(path);
        c.restore();
        c.fillStyle = '#603922';
        c.textAlign = 'center';
        c.font = 'bold 63px Georgia';
        c.fillText('ABC'[j], 173, 291);
        c.font = '21px Courier';
        c.fillText(['BODICE', 'SKIRT', 'SLEEVE'][j], 172, 339);
        c.fillText('CUT 2  /  5⁄8', 169, 373);
        c.fillRect(167, 387, 2, 127);
        c.fillText('↑', 168, 411);
      });
      plane(x, 0.084, -0.002, 0.574, 1.104, 0xffffff, key, 0, 0, 0.019 * j - 0.047, 'paper');
      line(x - 0.127, 0.601, 0, x - 0.127, 0.601, 0.039, 0.011, gold);
    }
  });
  rack(-4.743, 1.674, -3.796, half, false);
  group(-4.313, 0, -1.86, half, () => {
    handhold('pattern table', point(0, 0, 1.319), point(1, 0, 1.319), 1.994, 0.709, 0.838, false, -0.424);
    jot(
      'pearls',
      -0.583,
      0.844,
      1.387,
      0.297,
      0.104,
      'pad',
      'Mrs. D. Novak, 61 Jane St.|pearls, restring, knot between|47 rec’d — strand was 49|silk No. 4, white|clasp: one half only (D + N)\t>$85.00|paid 40\t>bal. 45|ready Thurs. 29th',
      { who: 'mina', pen: 'blue', head: 'ADLER ALTERATIONS|48 Hudson Street • second floor', number: '2214', wide: 0.2 },
    );

    jot(
      'repair',
      -0.625,
      0.844,
      1.108,
      0.201,
      -0.119,
      'kraft',
      'No. 355   Novak — navy coat|shorten 1 1/2 in., reline|pearl button — return spare|Thurs. 29th by 4',
      { who: 'mina', pen: 'blue', head: 'M. ADLER|48 Hudson' },
    );

    shears(-0.349, 0.845, 1.409, 0.136);
    // The other half of the engraved clasp snagged inside the cuff.
    group(-0.426, 0.847, 1.16, 0.21, () => {
      ring(0, 0.0023, 0, 0.004, 0.00072, gold, half, 0, 'metal');
      box(0, 0.002, 0.008, 0.005, 0.003, 0.007, gold);
      flat('DN', 'D + N', 0, 0.00356, 0.008, 0.004, 0.002, '#cd9a4c', '#452618', 'Georgia', half);
      let z = -0.007;
      for (let i = 0; i < 5; i++) {
        ball(0.004 * sin(i), 0.004, z, 0.008, 0.008, 0.008, ivory, 'white', 'porcelain');
        z -= 0.0084;
      }
    });
  });
  // Tail ends and a hand-sewn tape of all the children in one family.
  group(-3.787, 0, -0.58, -0.068, () => {
    for (let i = 0; i < 5; i++) {
      const x = 0.063 * i - 0.191;
      pole(x, 0.41, 0, 0.031, 0.818, i % 2 ? ivory : blue, 'pinetwill');
      pole(x, 0.82, 0, 0.024, 0.004, ink);
      ring(x, 0.82, 0, 0.028, 0.003, 0xdfbb79, half);
    }
    for (let j = 0; j < 4; j++)
      add(
        'cushion',
        0.226,
        0.036 + j * 0.063,
        0.047,
        0.29,
        0.071,
        0.248,
        [green, blue, ivory, green][j],
        'velvet',
        0,
        0.099 * j,
      );
    flat(
      'growing',
      'LEO  •  JANE  •  ROSE|JOE  •  ROBIN  •  LOU',
      0.218,
      0.262,
      0.057,
      0.222,
      0.052,
      '#efd9a7',
      '#353422',
      'Courier',
      0.179,
    );
    for (let i = 0; i < 6; i++) {
      let a = i * 0.014;
      line(0.352 + a, 0.005, 0.016, 0.391 + a, 0.004, -0.039, 0.007, blue, 'pole', 'velvet');
      line(0.352 + a, 0.011, 0.016, 0.391 + a, 0.011, -0.039, 0.00091, gold);
    }
  });
}

// Stopped-up fireplace. The chimney breast gives the room two recesses:
// family photographs in one, the cello travelling case in the other.
export function hearth(x, z, yaw, n) {
  group(x, 0, z, yaw, () => {
    const limestone = n ? 0xffeac3 : 0xd9c8ae;
    wall(0, 1.48, -0.096, 1.56, 2.96, 0.204, limestone);
    box(0, 0.55, 0.028, 1.14, 1.09, 0.051, 0x211814);
    for (let i = 0; i < 14; i++)
      box(0, 0.038 + i * 0.078, 0.059, 1.127, 0.073, 0.014, i % 3 ? 0x382d2a : 0x352521);
    for (let s of [-1, 1]) {
      wall(0.642 * s, 0.564, 0.07, 0.225, 1.128, 0.306, limestone);
      for (let k = -1; k <= 1; k++) pole(0.642 * s + k * 0.05, 0.568, 0.227, 0.018, 0.879, limestone);
      for (let y of [0.081, 1.051]) box(0.642 * s, y, 0.093, 0.266, 0.133, 0.327, limestone);
    }
    box(0, 1.147, 0.084, 1.535, 0.164, 0.321, limestone);
    box(0, 1.243, 0.086, 1.617, 0.053, 0.394, oak, 'wood');
    box(0, 1.271, 0.086, 1.681, 0.052, 0.396, limestone);
    box(0, 0.023, 0.193, 1.599, 0.046, 0.612, 0x433d36, 'stone');
    for (let s of [-1, 1]) {
      pole(0.419 * s, 0.231, 0.257, 0.023, 0.374, ink);
      ball(0.419 * s, 0.436, 0.257, 0.081, 0.082, 0.08, gold);
    }
    for (let y of [0.151, 0.221, 0.294]) box(0, y, 0.254, 0.852, 0.024, 0.021, ink);
    for (let i = 0; i < 13; i++) pole(0.059 * (i - 6), 0.218, 0.247, 0.009, 0.201, ink);
    add('cushion', 0, 0.118, 0.172, 0.336, 0.095, 0.19, 0xb0a28e);
    mirror(0, 2.036, 0.033, 0, 0.903, 1.216);
    for (let i = 0; i < 2; i++)
      framed(n ? [8, 2][i] : [3, 9][i], i ? 0.486 : -0.442, 1.451, 0.131, 0.303, i ? -0.256 : 0.218);
    for (let s of [1, -1]) {
      pole(0.669 * s, 1.412, 0.091, 0.021, 0.224, gold);
      pole(0.669 * s, 1.308, 0.091, 0.061, 0.019, gold);
      pole(0.669 * s, 1.602, 0.091, 0.026, 0.163, ivory);
    }
  });
}
export function duet() {
  hearth(4.56, -2.713, -half, 1);
  group(4.606, 0, -1.09, -half, () =>
    wallBooks(0, 1.787, 0, 1.037, [7, 67, 11, 17, 82, 59, 63, 2, 73, 72, 40, 45]),
  );
  group(4.294, 0, -4.529, -1.105, () => {
    const rows = [
      [0, 0.23, 0.182],
      [0.028, 0.345, 0.216],
      [0.123, 0.537, 0.299],
      [0.327, 0.501, 0.313],
      [0.467, 0.327, 0.275],
      [0.561, 0.34, 0.25],
      [0.612, 0.461, 0.257],
      [0.811, 0.39, 0.239],
      [0.866, 0.178, 0.193],
      [1.23, 0.133, 0.157],
      [1.309, 0.157, 0.154],
      [1.377, 0.079, 0.092],
      [1.399, 0.01, 0.014],
    ];
    loft('celloCase', rows, (a, [y, w, d]) => [0.5 * w * sin(a), y, 0.5 * d * cos(a)], 38);
    add('celloCase', 0, 0, 0, 1, 1, 1, 0x382521, 'velvet');
    for (let j = 1; j < rows.length; j++)
      for (let s of [-1, 1]) {
        const [h, w] = rows[j - 1],
          [Y, W] = rows[j];
        line(w * 0.5 * s, h, 0, W * 0.5 * s, Y, 0, 0.0052, 0x895f3c);
        if (j % 3 === 1) box(s * W * 0.5, Y, 0, 0.024, 0.064, 0.063, gold);
      }
    for (let x of [-1, 1]) ball(x * 0.094, 0.019, 0, 0.024, 0.037, 0.023, gold);
    solid(0, 0.425, 0, 0.371, 0.664, 0.251);
    solid(0, 0.053, 0, 0.276, 0.106, 0.192);
    paperOnWall(
      'cityHall',
      'L. G.   •   NYC|BAY RIDGE',
      0,
      0.288,
      0.158,
      0.182,
      0.077,
      '#e6cc8d',
      '#78412b',
      'Georgia',
      0,
      -0.188,
    );
  });
}
export function firstRecital() {
  group(2.177, 0.469, -3.536, 0, () => {
    jot(
      'recital',
      -0.461,
      0.002,
      0.02,
      0.316,
      -0.113,
      'plain',
      '=ARI & LUIS, AT HOME|=48 Hudson Street, third floor|=Saturday, October 31, at six||=J. S. Bach, Suite No. 1 in G, Prelude|=Fauré, Après un rêve|=J. Strauss, The Blue Danube (arr. for two)',
      { print: '#2c2a2e', paper: '#f8f3e6', px: 38 },
    );

    envelope(0.36, 0.001, 0.025, -0.099, 'Sal|cab 8G47', 0xf4eedf, { who: 'ari', when: null });
    jot(
      'cityHallRain',
      0.361,
      0.006,
      0.044,
      0.191,
      0.069,
      'plain',
      'Sal —|Two years Saturday since you|drove us to City Hall in the|rain and wouldn’t take the fare.|Come at six. There’s cake.|Ari & Luis',
      { who: 'ari', pen: 'blue', paper: '#f4eedf' },
    );

    jot(
      'apart',
      -0.122,
      0.001,
      0.056,
      0.172,
      -0.163,
      'card',
      'Cello (French, c. 1890) — L.|reset soundpost, new bridge|plane fingerboard|$420 — ready Wed. 10/28',
      { who: 'kowal luthier repair', pen: 'black' },
    );

    group(0.023, 0.002, -0.193, 0.079, () => {
      line(-0.369, 0.009, 0, 0.368, 0.009, 0, 0.0042, oak);
      line(-0.345, 0.009, 0.016, 0.368, 0.009, 0.016, 0.0028, ivory);
      box(-0.316, 0.009, 0.009, 0.066, 0.015, 0.018, ink);
      box(0.365, 0.009, 0.008, 0.014, 0.017, 0.022, ivory);
    });
    pole(0.104, 0.018, 0.02, 0.029, 0.033, 0xae5e15, 'white', 'porcelain');
    pole(0.104, 0.004, 0.02, 0.034, 0.009, oak);
    photographHere();
  });
}
function photographHere() {
  framed(8, 0.679, 0.112, -0.148, 0.224, -0.229);
}
