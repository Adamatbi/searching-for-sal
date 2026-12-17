import { panel, stitch } from './wardrobe.js';
import { variation } from './street-trees.js';

const { sin, cos, PI, abs, max, exp } = Math;
const brass = 0xb58a49,
  ink = 0x221d1b;
const gauss = (v, w) => exp((-v * v) / (w * w));

// Trouser creases and blouse folds run across the limb on the bias.
// The central shoulder cap slopes into the clavicle, away from the cuff.
function piece(b, rows, tint, side, mode, amount, seam, peak = 0, ny = 30) {
  const base = rows[0][0],
    length = rows.at(-1)[0] - base;
  const contour = (t, u, extra = 0) => {
    let y = base + u * length,
      k = 0;
    while (k < rows.length - 2 && rows[k + 1][0] < y) k++;
    const [y0, w, d, x = 0, z = 0] = rows[k],
      [y1, r, q, X = 0, Z = 0] = rows[k + 1];
    const v = (y - y0) / (y1 - y0),
      a = PI * 2 * t,
      s = sin(a),
      c = cos(a);
    const edge = gauss(y - peak, 64),
      wave = y + 32 * sin(a * 1.94 + y * 0.006) + 28 * s;
    const diagonal = 3.63 * sin(wave * 0.109) * sin(1.6 * a + y * 0.028) + 3 * sin(wave * 0.258 + a * 0.92);
    const wrinkle =
      amount * (1.632 * sin(7 * a - y * 0.014) + 0.871 * sin(11 * a + 0.0078 * y) + edge * diagonal);
    const warp = 2.7 * amount * sin(3 * a + 1.17) + 1.13 * amount * cos(11 * a) + edge * sin(a) * 3;
    return [
      x + (X - x) * v + s * (w + (r - w) * v + wrinkle + extra),
      y + warp,
      z + (Z - z) * v + c * (d + (q - d) * v + wrinkle + extra),
      0.992 + 0.021 * wrinkle - 0.064 * edge,
    ];
  };
  panel(b, 24, ny, contour, tint, mode);
  for (const u of [0, 1]) {
    const [_, , , cx = 0, cz = 0] = u ? rows.at(-1) : rows[0];
    panel(
      b,
      24,
      1,
      (t, v) => {
        const [x, y, z] = contour(t, u);
        return [cx + (x - cx) * v, y, cz + (z - cz) * v, 0.68];
      },
      tint,
      mode,
    );
  }
  if (seam) {
    const angle = side < 0 ? 0.728 : 0.272;
    stitch(b, ny, (t) => contour(angle, t, 1.1), seam, 1.147);
    stitch(b, 43, (t) => contour(angle + 0.009, t, 1.27), seam, 0.739, 0.722);
  }
  return contour;
}
function cuff(b, s, shirt, fit, id, at) {
  const runner = id === 5,
    sal = id === 6;
  const atHem = (t, v) => {
    const u = sal ? v * 0.166 : v * 0.114;
    return at(t, u, 4.81 + 2.79 * sin(v * 2 * PI) + 1.41 * sin(v * 12));
  };
  const c = runner ? 0x222229 : shirt;
  panel(b, 24, 8, atHem, c, sal ? 1 : runner || id === 1 ? 10 : 3);
  const trim = [0x905338, 0x304a63, 0x35231c, 0x39392d, 0x191a1d, 0x171416, 0xc18c28, 0x20342a][id];
  for (const v of [0, 0.976]) stitch(b, 24, (t) => atHem(t, v), trim, 1.629);
  stitch(b, 39, (t) => atHem(t, 0.158), trim, 0.71, 0.739);
  if (!runner) {
    const side = s < 0 ? 0.753 : 0.247;
    const p = atHem(side, 0.443).slice(0, 3);
    b.ell(...p, 4.72, 6.12, 6.28, id === 1 || id === 2 || sal ? brass : ink, 0, 12, 11);
  }
}
function timepiece(b, smart) {
  const h = smart ? -251 : -219;
  // Worn on the outside of a wrist with a real face and radial indices.
  b.loft(
    [
      [h - 13, 42, 49],
      [h - 11, 44, 52],
      [h + 12, 44, 52],
      [h + 14, 42, 48],
    ],
    smart ? ink : 0x55301d,
    3,
    24,
  );
  const mount = (x, r, depth, c, m = 11) => b.ell(-x, h, 0, depth, r, r, c, 0, 20, m);
  mount(42, 19.9, 6.5, smart ? 0x363638 : brass);
  mount(46, 17, 4, smart ? 0x10151b : 0x261f19, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const point = (r) => [-50.42, h + cos(a) * r, sin(a) * r];
    b.tube(
      point(14.86),
      point(i % 3 === 0 ? 10.81 : 12.73),
      i % 3 ? 0.59 : 0.84,
      smart ? 0x739999 : 0xeaddbd,
      0.6,
      5,
    );
  }
  for (let i = 0; i < 2; i++)
    b.tube(
      [-50.63, h, 0],
      [-50.72, h + (i ? 11 : -6), i ? 5 : 5.74],
      1.147,
      smart ? 0x87cfdb : 0xebd6b2,
      0.69,
      5,
    );
  b.ell(-51, h, 0, 0.62, 1.37, 1.37, brass, 0, 6, 11);
}
export function sleeve(upper, lower, id, s, skin, shirt) {
  const sal = id === 6;
  const w = [0.916, 1.014, 0.971, 0.938, 0.991, 0.797, 1.095, 0.954][id];
  const suit = (rows) => rows.map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]);
  const shade = [0x936547, 0x2b435b, 0x3f3029, 0x474933, 0x19191c, 0x581a20, 0xa16a27, 0x253429][id];
  const cap = [
    [-137, 65, 74],
    [-70, 70, 82],
    [-40, 72, 82],
    [-12, 68, 79, -3 * s],
    [8, 62, 73, -8 * s],
    [28, 54, 63, -13 * s],
    [38, 48, 53, -19 * s],
    [52, 38, 43, -26 * s],
    [58, 31, 31, -31 * s],
    [64, 11, 14, -41 * s],
  ];
  if (sal) {
    piece(
      upper,
      suit([
        [-336, 5, 6],
        [-331, 27, 32],
        [-323, 41, 47],
        [-300, 49, 52],
        [-273, 50, 55],
        [-200, 54, 66],
        [-167, 54, 65],
      ]),
      skin,
      s,
      8,
      0,
      null,
      0,
      13,
    );
    const top = piece(
      upper,
      suit([[-207, 66, 74], [-188, 68, 75], [-171, 64, 75], ...cap]),
      shirt,
      s,
      1,
      0.874,
      shade,
      -176,
      27,
    );
    cuff(upper, s, shirt, w, id, top);
    piece(
      lower,
      suit([
        [-267, 28, 31],
        [-218, 31, 36],
        [-150, 37, 44],
        [-81, 48, 54],
        [-34, 52, 55],
        [1, 48, 53],
        [28, 37, 38],
        [37, 19, 21],
        [41, 2, 2],
      ]),
      skin,
      s,
      8,
      0,
      null,
      0,
      15,
    );
    lower.ell(0, 0, 0, 55, 53, 57, skin, 0, 24, 8);
    if (s < 0) timepiece(lower, false);
  } else {
    piece(
      upper,
      suit([
        [-349, 3, 4],
        [-333, 41, 46],
        [-312, 53, 58],
        [-288, 58, 61],
        [-257, 61, 65],
        [-236, 57, 61],
        [-208, 64, 71],
        ...cap,
      ]),
      shirt,
      s,
      3,
      1,
      shade,
      -253,
      33,
    );
    const end = id === 5 && s < 0 ? -229 : -264;
    const low = piece(
      lower,
      suit([
        [end, 42, 45],
        [-211, 46, 49],
        [-173, 49, 53],
        [-119, 51, 59],
        [-86, 52, 59],
        [-54, 57, 63],
        [-38, 58, 62],
        [-11, 59, 65],
        [11, 54, 62],
        [28, 45, 54],
        [44, 23, 29],
        [48, 2, 3],
      ]),
      shirt,
      s,
      3,
      id === 5 ? 0.81 : 1,
      shade,
      -69,
      32,
    );
    lower.ell(0, 0, 0, 58 * w, 58 * w, 63 * w, shirt, 0, 18, 3);
    cuff(lower, s, shirt, w, id, low);
    if (s < 0 && id === 5) {
      lower.loft(
        [
          [-273, 28, 33],
          [-222, 32, 37],
        ],
        skin,
        8,
      );
      timepiece(lower, true);
    }
  }
}

export function legsCloth(upper, lower, id, s, pants) {
  const w = [0.86, 0.968, 0.974, 0.857, 0.928, 0.785, 1.031, 0.982][id];
  const trim = [0x4e5e6e, 0x514b45, 0x917150, 0x252030, 0x282323, 0x748d96, 0x181725, 0x495567][id];
  const cut = (rows) => rows.map(([y, x, z, ...rest]) => [y, x * w, z * w, ...rest]);
  const upperLeg = piece(
    upper,
    cut([
      [-455, 33, 39],
      [-442, 48, 56],
      [-422, 62, 70],
      [-391, 64, 76],
      [-372, 67, 79],
      [-325, 72, 81],
      [-242, 76, 88],
      [-163, 82, 93],
      [-98, 86, 99],
      [-46, 86, 93, -s * 2],
      [-16, 86, 91, -s * 3],
      [36, 79, 81, -s * 9],
      [56, 53, 69, -s * 16],
    ]),
    pants,
    s,
    3,
    0.884,
    trim,
    -367,
    38,
  );
  const low = piece(
    lower,
    cut([
      [-408, 63, 72],
      [-393, 67, 73],
      [-379, 66, 73],
      [-362, 68, 73],
      [-334, 64, 72],
      [-297, 58, 63],
      [-233, 63, 72, 0, -7],
      [-171, 65, 73, 0, -9],
      [-113, 65, 71, 0, -8],
      [-63, 62, 67, 0, -3],
      [-37, 64, 71],
      [8, 62, 68],
      [42, 51, 53],
      [58, 26, 31],
    ]),
    pants,
    s,
    3,
    0.946,
    trim,
    -355,
    35,
  );
  if (id === 0) {
    const boot = piece(
      lower,
      cut([
        [-411, 71, 82],
        [-349, 77, 89],
        [-215, 81, 94, 0, -10],
        [-155, 83, 97, 0, -9],
        [-142, 84, 98, 0, -8],
      ]),
      0x4a2b20,
      s,
      13,
      0.316,
      0x271813,
      -364,
      16,
    );
    stitch(lower, 36, (t) => boot(t, 0.861, 1.6), 0x9a6c46, 1.112, 0.631);
    stitch(lower, 24, (t) => boot(t, 0.986, 1.9), 0x321d14, 2.693);
    return;
  }
  // Turned-back hem and the two rows of contrasting thread on jeans.
  const rolled = id === 5 || id === 1 || id === 7;
  const hem = (t, u) => low(t, (rolled ? 0.083 : 0.045) * u, 3.1 + 1.46 * sin(u * PI));
  panel(lower, 23, 4, hem, rolled ? trim : pants);
  for (const u of [0, 1]) stitch(lower, 26, (t) => hem(t, u), trim, 1.76);
  stitch(lower, 59, (t) => hem(t, 0.296), rolled ? 0xb09a76 : trim, 0.722, 0.611);
  if (rolled) {
    const r = variation(2143 + id + 3 * s);
    for (let j = 0; j < 33; j++) {
      const a = r(0.384, 0.647),
        [x, y, z] = hem(a, 0);
      lower.tube(
        [x, y, z],
        [x + r(-3, 3), y - r(1.68, 9.5), z - r(2, 6)],
        r(0.263, 0.941),
        j % 6 ? trim : 0xac9d8e,
        0.216,
        4,
      );
    }
  }
  if (id === 2 || id === 6) {
    // The pressed crease resumes on the far side of the bent knee.
    stitch(upper, 22, (t) => upperLeg(0.0002, 0.143 + t * 0.618, 1.17), trim, 0.917);
    stitch(lower, 20, (t) => low(0.0002, 0.16 + t * 0.642, 1.04), trim, 0.953);
  }
}
