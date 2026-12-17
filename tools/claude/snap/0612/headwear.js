// The crowns sit on the same eye-line datum as the heads. Each dart is
// sewn from a point on the band towards the shared top button.
const { sin, cos, PI, abs, max, pow } = Math;
function crown(b, contours, shape, colour, finish, segments = 52) {
  for (let j = 0; j < contours.length; j++) {
    for (let k = 0; k < segments; k++) {
      const t = (2 * PI * k) / segments;
      const [x, y, z] = shape(t, contours[j]);
      b.v(x, y, z, colour, contours[j][4] ?? 1, finish, k / segments, j / (contours.length - 1));
    }
    if (j) b.band(segments);
  }
}
function watchCap(b, id) {
  const red = id === 7,
    base = red ? 0x722b23 : 0x332f2e,
    fold = red ? 0x923f2d : 0x463a34;
  const size = red ? 0.978 : 1;
  const fit = (t, [y, w, d, z]) => {
    const rise = 1 - y / 145;
    const pinch = (2.43 * sin(t * 8 + 0.011 * y) + 1.108 * sin(4 * t - 0.049 * y)) * (1 - 0.55 * rise);
    return [
      (w + pinch) * sin(t) * size + 14.21 * (1 - rise) ** 3,
      y + (11 * cos(t) - 4.63 * sin(t - 1)) * rise,
      z + (d + pinch) * cos(t),
    ];
  };
  crown(
    b,
    [
      [4, 72, 99, -16],
      [13, 84, 108, -15],
      [53, 89, 116, -18],
      [68, 88, 114, -21],
      [84, 86, 113, -24],
      [95, 82, 106, -24],
      [110, 73, 96, -27],
      [119, 61, 83, -27],
      [126, 44, 69, -28],
      [130, 26, 48, -31],
      [132, 21, 29, -37],
      [129, 3, 1, -34],
    ],
    fit,
    base,
    10,
  );
  crown(
    b,
    [
      [9, 83, 109, -15, 0.68],
      [7, 88, 115, -13, 0.84],
      [11, 93, 119, -14],
      [18, 95, 121, -14],
      [32, 94, 122, -15],
      [42, 93, 121, -15],
      [48, 92, 120, -16],
      [51, 88, 117, -16],
      [51, 84, 112, -16, 0.63],
    ],
    fit,
    fold,
    10,
    72,
  );
  if (red) {
    const a = -0.94;
    const at = (u, v) => fit(a + u, [v, 97, 124, -14.4]);
    b.flap(0xaf7752, at(-0.13, 12), at(0.13, 12), at(0.13, 38), at(-0.13, 38));
    b.flap(0x36231a, at(-0.044, 16), at(0.066, 16), at(0.012, 31));
    b.ell(...at(0.092, 34), 1.54, 1.54, 1.54, 0xcb9d66, 0, 8, 11);
  }
}
// The stiffener and its underside, bound edge and concentric topstitch.
function peak(b, flat, c) {
  const n = 36;
  const at = (u, t, h = 0) => {
    const a = u * 1.441,
      w = flat ? 78 : 87;
    const x = w * sin(a) * (0.866 + 0.168 * t);
    const crown = flat ? 38 : 35;
    const y = crown - (flat ? 5.21 : 11.76) * u * u - (flat ? 5.91 : 12.41) * t + h;
    const z = 44 + (flat ? 41 : 43) * cos(a) + t * (17 + (flat ? 33 : 56) * pow(cos(a), 0.583));
    return [x, y, z];
  };
  const N = n + 1;
  const section = [
    [0, 0],
    [0.48, 0],
    [0.96, 0],
    [1, -0.9],
    [1.01, -2.1],
    [1, -3.32],
    [0.96, -4.13],
    [0.5, -4.13],
    [0, -4.13],
    [0, 0],
  ];
  for (let k = 0; k < section.length; k++) {
    const [t, h] = section[k];
    for (let j = 0; j <= n; j++) {
      const i = b.p.length / 3;
      b.v(...at((j * 2) / n - 1, t, h), k < 5 ? c : flat ? 0x372a22 : 0x23292a, 1, 3);
      if (k && j) b.i.push(i, i - 1, i - N - 1, i - N - 1, i - N, i);
    }
  }
  for (const s of [-1, 1]) {
    b.flap(c, at(s, 0), at(s, 1), at(s, 1, -4.1), at(s, 0, -4.1));
  }
  for (let k = 0; k < (flat ? 1 : 3); k++) {
    for (let j = 0; j < 58; j++) {
      const u = j / 29 - 1,
        t = 0.929 - 0.074 * k;
      b.tube(at(u, t, 0.12), at(u + 0.0242, t, 0.12), 0.383, flat ? 0xad8666 : 0x576476, 0.33, 4);
    }
  }
}
export function hat(b, id) {
  if (id === 4 || id === 7) return watchCap(b, id);
  const flat = id === 6;
  const c = flat ? 0x57483c : 0x233047;
  const seam = flat ? 0x352a20 : 0x1b2438;
  const sections = flat
    ? [
        [29, 77, 90, -14],
        [25, 87, 115, -13, 0.76],
        [32, 92, 118, -10],
        [37, 92, 119, -11, 0.66],
        [42, 103, 128, -6],
        [48, 106, 134, -4],
        [57, 107, 133, -5],
        [67, 107, 126, -9],
        [76, 104, 119, -12],
        [86, 98, 108, -15],
        [96, 90, 99, -19],
        [105, 81, 87, -22],
        [114, 68, 76, -25],
        [121, 54, 62, -27],
        [127, 34, 42, -29],
        [131, 16, 22, -29],
        [132, 0.49, 0.48, -29],
      ]
    : [
        [17, 79, 102, -15],
        [16, 88, 114, -16, 0.68],
        [23, 89, 118, -16],
        [32, 90, 119, -16],
        [43, 91, 123, -16],
        [58, 91, 124, -17],
        [73, 90, 123, -18],
        [89, 86, 119, -19],
        [103, 79, 112, -22],
        [114, 69, 100, -24],
        [124, 58, 85, -25],
        [132, 48, 68, -25],
        [137, 31, 48, -26],
        [140, 13, 21, -27],
        [141, 0.16, 0.16, -27],
      ];
  const shape = (t, [y, w, d, z]) => {
    const r = 1 - y / 142;
    const wrinkled = (0.818 * sin(11 * t + 0.02 * y) + 1.24 * sin(5 * t - 0.027 * y)) * r;
    const lean = flat ? -5.87 : 2.36;
    const run = flat ? -14.39 * max(0, cos(t)) ** 1.182 : 10.61 * cos(t);
    return [
      sin(t) * (w + wrinkled) + lean * (1 - r),
      y + r * (run + 1.149 * sin(6 * t)),
      z + cos(t) * (d + wrinkled),
    ];
  };
  crown(b, sections, shape, c, flat ? 12 : 3, 64);
  const darts = flat ? 8 : 6;
  for (let j = 0; j < darts; j++) {
    const t = (j * PI * 2) / darts;
    for (let k = flat ? 5 : 2; k < sections.length; k++) {
      const p = shape(t, sections[k - 1]),
        q = shape(t, sections[k]);
      b.tube(p, q, 0.89, seam, 0.81, 6);
      if (k >= sections.length - 2) continue;
      for (let side of [-1, 1]) {
        const distance = (side * 1.951) / sections[k][1];
        const A = shape(t + distance, sections[k - 1]),
          B = shape(t + distance, sections[k]);
        b.tube(A, B, 0.483, flat ? 0x786454 : 0x414c60, 0.412, 5);
      }
    }
    if (!flat) {
      const mid = t + PI / darts;
      const p = shape(mid, sections[8]);
      b.ell(...p, 4.11, 4.45, 4.26, 0x3a4e6a, 0, 10, 3);
      b.ell(p[0] + 2.28 * sin(mid), p[1] + 1.93, p[2] + 2.28 * cos(mid), 2.34, 2.28, 2.27, 0x0d1323, 0, 8);
    }
  }
  b.ell(...shape(0, sections.at(-1)), 7.53, 3.92, 7.92, c, 0, 12, 3);
  peak(b, flat, flat ? 0x49382b : 0x1e283a);
  if (flat) {
    b.ell(-1, 32.8, 125.29, 4.93, 3.97, 4.34, 0x65503b, 0, 10, 11);
    return;
  }
  // Chain-stitched suspension bridge on the front and a worn buckle.
  const point = (x, y) => [x, y, 109.81 - x * x * 0.0072 - 0.048 * (y - 71)];
  const stitch = (x, y, u, v, w = 1.24, col = 0xe0cfb0) => b.tube(point(x, y), point(u, v), w, col, w, 6, 3);
  for (const s of [-1, 1]) {
    stitch(13 * s, 58, 13 * s, 84, 2.36);
    stitch(13 * s, 84, 17 * s, 84, 1.21, 0xdd8c36);
    stitch(18 * s, 58, 18 * s, 85, 1.33);
    stitch(0, 63, 29 * s, 63, 1.73);
    for (let k = 0; k < 6; k++) {
      const x = k * 2.34,
        y = (u) => 68 + u * u * 0.064;
      stitch(x * s, y(x), s * (x + 2.34), y(x + 2.34), 0.81);
      stitch(x * s, 64, x * s, y(x), 0.56);
    }
    stitch(18 * s, 82, 31 * s, 66, 1.03);
  }
  b.tube([-28, 17, -129], [27, 17, -130], 6.36, seam, 6.36, 10);
  for (const y of [11, 24]) b.tube([6, y, -136], [24, y, -134], 1.82, 0xb78d5b, 1.57, 7, 11);
  for (const x of [6, 24]) b.tube([x, 11, -136], [x, 24, -136], 1.73, 0xad8b5d, 1.72, 7, 11);
}
