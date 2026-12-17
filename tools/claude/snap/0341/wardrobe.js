// Paper patterns follow the fitted shape, including the seam allowance.
// y is height from the sole. Angles measure distance around the front.
import { variation } from './street-trees.js';

const { sin, cos, abs, PI, pow, exp, max, min } = Math;
function smoothstep(x, lo, hi) {
  const t = min(1, max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}
const gauss = (x, w) => exp(-(x * x) / (w * w));
const ink = 0x221e1c,
  brass = 0xbc904d,
  leather = 0x513221;
export function panel(b, cols, rows, point, colour, mode = 3) {
  for (let row = 0; row <= rows; row++) {
    for (let k = 0; k <= cols; k++) {
      const u = k / cols,
        v = row / rows;
      const [x, y, z, light = 1] = point(u, v);
      const i = b.p.length / 3;
      b.v(x, y, z, colour, light, mode, u, v);
      if (k && row) b.i.push(i - cols - 2, i - cols - 1, i, i, i - 1, i - cols - 2);
    }
  }
}
export function stitch(b, count, at, colour, r = 1.14, run = 1, mode = 3) {
  for (let k = 0; k < count; k++) {
    b.tube(at(k / count).slice(0, 3), at((k + run) / count).slice(0, 3), r, colour, r, 5, mode);
  }
}
function button(b, p, r, col, metal = false) {
  const [x, y, z] = p;
  b.ell(x, y, z, r, r, 2.86, col, 0, 12, metal ? 11 : 0);
  b.ell(x, y, z + 1.23, r * 0.726, r * 0.737, 1.87, metal ? col : 0x382e24, 0, 10, metal ? 11 : 0);
  if (!metal) {
    for (const s of [-1, 1]) b.ell(x + s * r * 0.301, y + s * 0.67, z + 2.63, 0.985, 0.985, 0.93, ink, 0, 6);
    b.tube([x - 1.93, y - 0.48, z + 3.27], [x + 1.93, y + 0.48, z + 3.27], 0.566, 0x9d8668, 0.542, 5);
  }
}
function neckline(b, id, skin) {
  const w = [0.88, 1.08, 0.931, 1, 0.978, 0.847, 1.16, 0.95][id];
  // Forward chin sits ahead of the trapezius. The neck sinks slightly
  // into the base of the skull through a nod.
  b.loft(
    [
      [1422, 97, 97],
      [1457, 87, 78, 0, -7],
      [1486, 73, 64, 0, -8],
      [1514, 60, 59, 0, -8, 0.966],
      [1539, 57, 59, 0, -8, 0.879],
      [1576, 57, 57, 0, -10, 0.778],
      [1614, 51, 53, 0, -13, 0.785],
    ].map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]),
    skin,
    8,
    34,
    0.534,
  );
  if (id === 6 || id === 2) b.ell(0, 1502, 46 * w, 19, 23, 8, skin, 0, 14, 8);
}
// Across the grain, at each station the side seam relaxes and the front
// follows the chest. Bias folds run diagonally from the waist to the arm.
function cutCoat(id) {
  const sal = id === 6,
    seated = id === 0 || id === 7;
  const hem = [866, 937, 904, 902, 922, 955, 984, 921][id];
  const size = [0.917, 1.045, 1.012, 0.968, 1.022, 0.863, 1.108, 0.972][id];
  const depth = [0.951, 0.996, 1.032, 1.045, 0.983, 0.876, 1.064, 0.954][id];
  const waist = [0.931, 0.979, 0.994, 0.947, 0.988, 0.884, 1.042, 1.064][id];
  const lock = [1341, 1406, 1318, 1411, 1345, 1407, 1432, 1397][id];
  const stations = [
    [hem, 204, 169, 0],
    [hem + 13, 207, 166, 0],
    [hem + 38, 205, 154, 0],
    [max(1053, hem + 56), 185, 137, 1],
    [1116, 177 * waist, 134 * waist, 2],
    [1186, 172 * waist, 128 * waist, 2],
    [1241, 178, 130, 2],
    [1314, 193, 138, 4],
    [1361, 205, 140, 0],
    [1409, 214, 132, -3],
    [1438, 208, 118, -5],
    [1468, 187, 101, -9],
    [1483, 161, 91, -10],
    [1498, 123, 78, -9],
    [1511, 85, 70, -9],
    [1516, 61, 59, -9],
  ];
  const opening = (y, s = 1) => {
    const v = smoothstep(y, lock, 1532);
    const hemline = (1 - smoothstep(y, hem, 1021)) * (seated ? 0.286 : id === 2 ? 0.109 : 0);
    return (sal ? 0.779 : id === 1 || id === 5 ? 0.489 : 0.727) * v + hemline + 0.036;
  };
  function point(a, y, extra = 0) {
    let j = 0;
    while (j < stations.length - 2 && stations[j + 1][0] < y) j++;
    const [y0, w0, d0, z0] = stations[j],
      [y1, w1, d1, z1] = stations[j + 1];
    const t = (y - y0) / (y1 - y0),
      w = (w0 + t * (w1 - w0)) * size,
      d = (d0 + t * (d1 - d0)) * depth;
    const offset = (z0 + t * (z1 - z0)) * depth;
    const s = sin(a),
      c = cos(a),
      edge = abs(s);
    const wave =
      sin(a * 6.66 - 0.00511 * y) + 0.78 * sin(a * 12.077 + 0.0113 * y) + 0.36 * sin(a * 23 + 0.019 * y);
    const buckle = gauss(y - 1098 - 65 * cos(2 * a - 0.1), 121);
    const drift = y + 76 * s + 4.58 * sin(8.114 * a + y * 0.021);
    const bias = 0.497 * sin(0.073 * drift) + 0.689 * sin(0.157 * drift);
    const crease = wave * 1.563 + max(edge * 0.58, buckle) * (2.84 * wave + 2.71 * bias);
    const ribbed =
      id === 5 ? 0.35 * gauss(y - 1230, 238) * gauss(Math.sin((y + 24 * c + 18 * s) / 23.33), 0.16) : 0;
    const fold = crease - 11 * gauss(abs(a) - 1.71, 0.227) * gauss(y - 1302, 103) - ribbed * 11;
    const belly = sal
      ? 17.48 * gauss(y - 1116, 147) * max(0, c)
      : id === 7
        ? 11.3 * gauss(y - 1137, 151) * max(0, c)
        : 0;
    const x = s * (w + fold + extra),
      z = c * (d + fold + extra + belly) + offset;
    const rise = (gauss(y - hem, 61) + gauss(y - 1267, 104) * 0.166) * (5 * sin(a * 3) + 3 * sin(a * 9));
    const light =
      1 +
      0.0148 * crease -
      ribbed -
      0.163 * gauss(y - hem, 8) -
      0.236 * gauss(abs(a) - 1.52, 0.68) * gauss(y - 1253, 223);
    return [x, y + rise, z, light];
  }
  return { hem, lock, size, depth, opening, point };
}
function collar(b, id, j, shirt, trim) {
  const { point, opening, lock } = j;
  const sal = id === 6,
    high = id === 1 || id === 5 || id === 7;
  for (const s of [-1, 1]) {
    // Fall of the lapel cut back into a notch. The roll has real
    // thickness so the shadow edge stays in place from the side.
    const place = (u, t, under = 0) => {
      const Y = lock + (1507 - lock) * t;
      const dart = sal ? 1 : 1 - 0.562 * max(0, 1 - abs(0.773 - t) * 22.27);
      const sweep = sal ? 0.012 + 0.414 * t : high ? 0.029 + 0.283 * t : 0.016 + 0.391 * sin(t * 2.09);
      const y = Y - (sal ? 31 : high ? 5 : 13) * u + min(1, 3 * t) * pow(t, 4) * 24;
      const angle = opening(min(1514, Y)) + sweep * dart * u;
      const [x, base, z, l] = point(
        s * angle,
        min(1514, y),
        7 + 14.6 * sin(u * PI) * sin(PI * t * 0.71) - under,
      );
      return [x, base + max(0, y - 1514), z + 3.21 * t, l * (0.798 + 0.331 * u)];
    };
    panel(b, 7, 21, (u, v) => place(u, v, 5), trim);
    panel(b, 7, 21, (u, v) => place(u, v), shirt, sal ? 1 : 3);
    for (const k of [0, 1]) panel(b, 1, 21, (u, v) => place(k, v, u * 5), trim);
    for (const k of [0, 1]) panel(b, 7, 1, (u, v) => place(u, k, v * 5), trim);
    stitch(b, 41, (t) => place(0.936, t), sal ? 0xffcf4b : trim, 0.811, 0.716);
    stitch(b, 26, (t) => place(0.005, t), trim, 1.728);
    if (sal) button(b, place(0.824, 0.267), 4.91, 0x9d742c);
  }
  const band = (u, v) => {
    const a = (u - 0.5) * (2 * PI - 1.271);
    const fade = smoothstep(abs(a), 2.04, 2.501);
    const c = cos(a);
    const y = 1487 + v * (high ? 51 : 45) - fade * 7;
    const rx = (sal ? 87 : 79) - 6 * v + 2.1 * sin(4 * a);
    return [rx * sin(a), y - 11 * c, -c * ((sal ? 84 : 81) - 10 * v) - 6, 0.72 + 0.29 * v];
  };
  panel(b, 32, 6, band, shirt, sal ? 1 : 3);
  stitch(b, 38, (t) => band(t, 1), trim, 2.41);
}
function centre(b, id, j, shirt, trim, skin) {
  const { point, opening, hem, lock } = j,
    sal = id === 6;
  const zip = id === 1 || id === 3 || id === 5 || id === 7;
  const under = [0x464336, 0x596374, 0x4d3424, 0xceb789, 0x545349, 0x205058, 0xe8d9b8, 0x443d35][id];
  const vest = (u, v, d = 0) => {
    const y = hem + v * (1515 - hem),
      a = (u * 2 - 1) * (opening(y) + 0.078);
    return point(a, y, -3 + d);
  };
  panel(b, 12, 42, vest, under, 3);
  if (sal) {
    // The V of his undershirt ends between two open collar points.
    panel(
      b,
      12,
      5,
      (u, v) => {
        const y = 1473 + (u - 0.5) ** 2 * 27 + v * 34;
        return point((u - 0.5) * 0.874, y, 0.47);
      },
      skin,
      8,
    );
    stitch(b, 14, (t) => point((t - 0.5) * 0.831, 1473 + (t - 0.5) ** 2 * 27, 1), 0xc7b18d, 2.78);
  } else {
    b.loft(
      [
        [1449, 75, 72],
        [1491, 71, 68],
        [1496, 77, 73],
        [1525, 73, 72],
        [1530, 67, 62],
      ],
      under,
      10,
      28,
      1.52,
    );
    if (id === 2 || id === 4) {
      for (let i = 0; i < 3; i++) button(b, point(-0.014, lock + 54 + i * 71, 1.6), 5, 0x906d48);
    }
  }
  for (const s of [-1, 1]) {
    const at = (u, t, add = 0) => {
      const y = hem + t * (lock + 26 - hem);
      return point(
        s * (opening(y) - u * 0.065),
        y,
        3 + max(-0.31, 3 * sin(u * PI)) + add + (s === 1 ? 1.312 : 0),
      );
    };
    panel(b, 3, 31, at, zip ? trim : shirt, sal ? 1 : 3);
    stitch(b, 31, (t) => at(0.74, t), trim, zip ? 2.23 : 1.2);
    if (zip) {
      const tape = id === 5 ? 0xe6ceaa : 0xbe9463;
      stitch(b, 56, (t) => at(0.899, t, 0.9), tape, 1.318, 0.628, 11);
      if (s > 0) {
        b.tube(at(0.93, 0.99).slice(0, 3), at(0.89, 0.93, 9).slice(0, 3), 2.939, brass, 3.44, 7, 11);
        b.ell(...at(0.85, 0.923, 9).slice(0, 3), 4.6, 6.34, 2.3, brass, 0, 8, 11);
      }
    } else {
      stitch(b, 62, (t) => at(0.18, t, 1.6), sal ? 0xb18031 : trim, 0.648, 0.62);
    }
  }
  if (!zip) {
    const count = sal ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const y = hem + 53 + ((lock - hem - 86) * i) / (count - 1);
      button(b, point(0.004, y, 9.58), sal ? 6.23 : 10.42, sal ? 0xc49751 : ink, sal);
    }
  }
  collar(b, id, j, shirt, trim);
}

function pockets(b, id, j, shirt, trim) {
  const { point, hem } = j;
  if (id !== 6)
    for (const s of [-1, 1]) {
      const at = (u, v) => {
        const y = max(1007, hem + 86) + u * 108 - 27 * v;
        const a = s * (0.454 + 0.562 * u + 0.161 * v);
        return point(a, y, 4.71 + 2.56 * sin(v * PI));
      };
      panel(b, 10, 4, at, shirt);
      stitch(b, 15, (t) => at(t, 0), trim, 4.21);
      stitch(b, 31, (t) => at(t, 0.83), trim, 0.822, 0.71);
      if (id !== 5) button(b, at(0.61, 0.5), 5.868, ink);
    }
  if (![6, 7, 1, 3].includes(id)) return;
  const sal = id === 6;
  const s = id === 3 ? -1 : 1;
  const at = (u, v, t = 0) => {
    const a = s * (0.18 + 0.539 * u);
    const y = (sal ? 1218 : 1191) + v * 123 + 29 * abs(u - 0.5) * (1 - v);
    return point(a, y, 4.68 + 3 * sin(u * PI) + t);
  };
  panel(b, 11, 10, at, shirt, sal ? 1 : 3);
  for (const i of [0, 1]) stitch(b, 22, (t) => at(i, t), trim, 0.792, 0.648);
  stitch(b, 22, (t) => at(t, 0.028), trim, 0.754, 0.687);
  if (!sal) {
    const lid = (u, v) => at(u, 0.776 + v * 0.279 + 0.091 * abs(u - 0.5), 3.61);
    panel(b, 9, 5, lid, trim);
    stitch(b, 11, (t) => lid(t, 1), shirt, 2.14);
    button(b, lid(0.5, 0.36), 7.44, brass, true);
    return;
  }
  // A printed trip log folded in thirds. One ragged blue carbon copy
  // remains in the pocket. Thumb crease and two mismatched staples.
  const slip = (u, v) => {
    const a = 0.389 + u * 0.319;
    const y = 1331.6 + v * 42 + u * 9.17 + 2.1 * sin(u * 10.71);
    return point(a, y, 4.027 + 1.41 * sin(u * 13 + 3.1 * v));
  };
  panel(b, 12, 6, slip, 0xfffbee, 19);
  stitch(b, 2, (t) => slip(0.643 + t * 0.234, 0.913), brass, 0.928);
  panel(b, 12, 3, (u, v) => at(u, 0.892 + 0.118 * v, 1.81), shirt, 1);
  stitch(b, 29, (t) => at(t, 0.906, 2.08), trim, 0.736, 0.682);
  const pen = (y, r = 8) => point(0.289, y, r).slice(0, 3);
  b.tube(pen(1338), pen(1391), 5.43, 0x182033, 5.37, 12);
  b.ell(...pen(1391), 5.54, 3.39, 5.53, brass, 0, 10, 11);
  b.tube(pen(1372), pen(1378), 5.51, brass, 5.51, 12, 11);
  b.tube(pen(1388, 13), pen(1321, 15), 1.947, brass, 1.84, 7, 11);
  b.ell(...pen(1321, 15), 2.24, 2.74, 2.24, brass, 0, 8, 11);
}
function scarf(b, id, point) {
  const c = id === 0 ? 0x7c2a37 : 0xa64423;
  const edge = id === 0 ? 0xac5261 : 0xd27a43;
  const random = variation(230 + id);
  for (let layer = 0; layer < 3; layer++) {
    const at = (u, v) => {
      const a = u * PI * 2 + 0.596 * layer;
      const sag = 21 * cos(a) - 12 * sin(a * 2 + layer * 1.451);
      const w = 111 - layer * 4 + 8.12 * sin(PI * v) + 2.45 * sin(5 * PI * v) + 4 * cos(a * 8 + v);
      const y = 1414 + 48 * layer * 0.721 + 63 * v - sag;
      return [w * sin(a), y, (w + 16) * cos(a) + 5, 0.854 + 0.094 * sin(PI * v) + 0.075 * sin(4 * PI * v)];
    };
    panel(b, 43, 11, at, c);
    for (let i = 0; i <= 1; i++) stitch(b, 44, (t) => at(t, i), c, 2.66);
  }
  const long = id === 0;
  for (const s of long ? [-1, 1] : [1]) {
    const base = long ? (s > 0 ? 1094 : 1171) : 1241;
    const at = (u, t) => {
      const a = s * (0.081 + 0.476 * u + 0.128 * sin(2.91 * t) - 0.112 * t);
      const y = base + t * (1457 - base) + 9.54 * u + 4 * sin(u * PI * 3);
      const [x, y0, z] = point(a, y, 24 + 4.81 * sin(4.11 * PI * u + 0.019 * y) + (s < 0 ? 1.1 : 11.64));
      return [x, y0, z, 0.931 + 0.125 * cos(u * PI * 3.8 + 0.016 * y)];
    };
    panel(b, 13, 22, at, c);
    for (const i of [0, 1]) stitch(b, 22, (t) => at(i, t), c, 2.479);
    for (const v of [0.036, 0.057, 0.079]) stitch(b, 15, (t) => at(t, v), edge, 1.31);
    for (let j = 0; j < 29; j++) {
      const [x, y, z] = at(j / 28, 0);
      const length = random(27, 43);
      const slant = random(-4, 7);
      b.tube([x, y, z], [x + slant, y - length, z + 3], 1.67, j % 5 ? c : edge, 0.63, 5, 3);
    }
  }
}
function hood(b, shirt) {
  const at = (u, v) => {
    const a = (u - 0.5) * 5.27,
      w = 109 + 45 * sin(v * 2.92);
    const y = 1346 + 154 * v + 57 * (1 - cos(a)) * (1 - v);
    return [w * sin(a), y + 14 * sin(4 * a + 2 * v), -109 * cos(a) - 67 + 29 * v, 0.799 + 0.272 * v];
  };
  panel(b, 38, 13, at, shirt);
  for (let k = 0; k < 2; k++) stitch(b, 41, (t) => at(t, k), k ? 0x4b191d : shirt, 5.61);
  for (let s of [-1, 1]) {
    const cord = (t) => [s * (66 - 13 * t), 1469 - 158 * t, 91 + 44 * sin(1.7 * t)];
    stitch(b, 13, cord, 0xc8c4aa, 1.87);
    b.tube(cord(0.92), cord(1), 2.73, ink, 2.93, 6);
  }
}

function satchel(b, j) {
  for (const s of [-1, 1]) {
    const over = (u, t, d = 0) => {
      const a = s * 115 + (u - 0.5) * 47;
      const angle = PI * t;
      return [
        a * (1 + 0.101 * cos(3.4 * t)),
        1321 + sin(angle) * 181 - 7 * abs(u - 0.5),
        134 * cos(angle) - 5 + d,
      ];
    };
    panel(b, 4, 17, over, leather);
    for (let i = 0; i < 2; i++) stitch(b, 27, (t) => over(i, t), 0x885940, 1.62);
    const belt = (u, t) => j.point(s * (0.564 + 0.217 * u + 1.423 * t * t), 1376 - 295 * t, 11.84);
    panel(b, 3, 22, belt, leather);
    for (let i = 0; i < 2; i++) stitch(b, 36, (t) => belt(i, t), 0xb2815f, 0.931, 0.723);
    for (let k = 0; k < 2; k++) stitch(b, 5, (t) => belt(t, 0.26 + 0.053 * k), brass, 2.46);
  }
  b.loft(
    [
      [946, 96, 61, 0, -172],
      [963, 143, 91, 0, -188],
      [1123, 159, 101, 0, -197],
      [1262, 152, 104, 0, -201],
      [1329, 142, 103, 0, -194],
      [1369, 116, 89, 0, -181],
      [1382, 71, 52, 0, -171],
    ],
    0x524333,
    3,
    28,
    1.261,
  );
  b.loft(
    [
      [968, 93, 43, 0, -255],
      [1001, 116, 51, 0, -266],
      [1114, 113, 46, 0, -268],
      [1133, 97, 43, 0, -269],
    ],
    leather,
    3,
    21,
  );
  for (const side of [-1, 1]) {
    const strap = (u, t) => [
      side * 75 + 24 * (u - 0.5),
      1026 + 326 * t,
      -310 + 37 * abs(t - 0.39) + 44 * max(0, t - 0.72),
    ];
    panel(b, 3, 15, strap, 0x462b1a);
    for (const t of [0.28, 0.33]) stitch(b, 5, (u) => strap(u, t), brass, 2.3);
    for (let k = 0; k < 3; k++) b.ell(...strap(0.5, 0.098 + 0.057 * k), 2.6, 2.6, 2.6, brass, 0, 8, 11);
    stitch(b, 27, (t) => [143 * side, 961 + 392 * t, -190 - 43 * sin(t * PI)], ink, 4);
  }
}
function keys(b) {
  b.loft(
    [
      [944, 185, 137],
      [950, 193, 139],
      [981, 194, 139],
      [992, 185, 136],
    ],
    0x422719,
  );
  const at = (t) => [34 * cos(t * 2 * PI), 965 + 17 * sin(t * 2 * PI), 142];
  stitch(b, 30, at, brass, 3.416, 1, 11);
  b.tube([-27, 964, 142], [18, 967, 143], 2.462, brass, 1.91, 7, 11);
  b.loft(
    [
      [947, 15, 9, -108, 117],
      [1003, 15, 9, -108, 117],
    ],
    leather,
  );
  stitch(b, 21, (t) => [-108 + 17 * sin(t * 2 * PI), 937 + 17 * cos(t * 2 * PI), 125], brass, 1.524, 1, 11);
  for (let s of [-1, 1]) {
    const key = (t) => [-108 + s * (6.846 + 13 * t), 911 - 36 * t, 127 + 6 * t];
    const c = s > 0 ? brass : 0xb1b4b6;
    b.ell(...key(-0.12), 10.68, 10.68, 2.8, c, 0.21 * s, 10, 11);
    b.tube(key(0), key(1), 3.423, c, 3.24, 7, 11);
    for (let i = 0; i < 3; i++) {
      const p = key(0.645 + 0.162 * i);
      b.tube(p, [p[0] + s * (i === 1 ? 8 : 6), p[1], p[2]], 2.17, c, 1.759, 6, 11);
    }
  }
}
export function jacket(b, id, skin, shirt) {
  const j = cutCoat(id);
  const { point, opening, hem, size } = j;
  const trim = [0x90613b, 0x1e2d3e, 0x38241b, 0x394026, 0x1e1d1c, 0x522029, 0xa77926, 0x293629][id];
  neckline(b, id, skin);
  for (const s of [-1, 1]) {
    const around = (u, t, offset = 0) => {
      const y = hem + t * (1515 - hem),
        start = opening(y, s);
      return point((start + (PI - start) * u) * s, y, offset);
    };
    panel(b, 22, 47, around, shirt, id === 6 ? 1 : 3);
    for (let k = 0; k < 2; k++) {
      panel(b, 22, 2, (u, v) => around(u, k, -v * 13), trim);
      stitch(b, 32, (t) => around(t, k), trim, 1.23);
    }
    stitch(b, 47, (t) => around(0.0121, t, 0.94), trim, 1.341);
    stitch(b, 43, (t) => around(0.434, t, 0.24), trim, 1.161);
    stitch(b, 46, (t) => around(t, 0.0191), trim, 0.713, 0.729);
  }
  // Lined neck and hem. Fill the section even looking straight upwards.
  for (const y of [hem, 1506]) {
    panel(
      b,
      47,
      2,
      (t, v) => {
        const [x, yy, z] = point(2 * PI * t, y, -6);
        return [x * v, yy, z * v, 0.617];
      },
      trim,
    );
  }
  centre(b, id, j, shirt, trim, skin);
  pockets(b, id, j, shirt, trim);
  if (id === 6) keys(b);
  if (id === 0 || id === 3) scarf(b, id, point);
  if (id === 4) satchel(b, j);
  if (id === 5) hood(b, shirt);
  return size;
}
