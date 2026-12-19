// Pupil line at y=0 in millimetres. The four landmarks allow each
// sitter's colour to follow the underlying bones without baking a shadow
// or the white of the eye into a second, raised surface.
import { MathUtils } from 'three';
import { groom } from './hair.js';

const { sin, cos, abs, sqrt, max, min, PI } = Math;
const { smoothstep: soft, clamp } = MathUtils;
const gauss = (v, w) => Math.exp((-v * v) / (w * w));
const poses = [
  // optical centre, left/right pupil spacing, alar base, lip line, chin
  [129.5, 101.6, 75, 152, 181, 234],
  [385.4, 97.5, 77.6, 143, 175, 241],
  [641.45, 94, 75.5, 138, 173, 244],
  [130.9, 354.9, 70, 404, 438, 511],
  [386, 352.4, 71, 402, 433, 506],
  [642.8, 356, 74, 411, 443, 492],
  [644.1, 515.2, 294, 704, 807, 1052],
  [386, 352.4, 71, 402, 433, 506],
];
export const irises = [0x65412a, 0x3a2015, 0x5a685c, 0x38211b, 0x657064, 0x2a1a17, 0x522b17, 0x61543b];
const sections = [
  [-121, 0.3, 0.4, 38],
  [-117, 27, 32, 32],
  [-108, 43, 54, 17],
  [-98, 53, 71, 2],
  [-84, 58, 83, -7],
  [-69, 64, 89, -10],
  [-49, 69, 94, -12],
  [-26, 74, 97, -12],
  [-8, 74, 98, -14],
  [9, 73, 99, -15],
  [28, 75, 99, -15],
  [52, 75, 99, -19],
  [71, 69, 95, -23],
  [87, 57, 81, -24],
  [101, 39, 55, -24],
  [110, 22, 27, -23],
  [114, 0.12, 0.15, -22],
];
function cubic(a, b, c, d, t) {
  // Monotone cubic across widely spaced cross-sections.
  const delta = c - b,
    u = 0.5 * (c - a),
    v = 0.5 * (d - b);
  return b + t * (u + t * (3 * delta - 2 * u - v + t * (-2 * delta + u + v)));
}
function skull(y, f) {
  y = clamp(y, -121, 114);
  const i = sections.findIndex((s, j) => j && s[0] >= y);
  const a = sections[i - 1],
    b = sections[i],
    t = (y - a[0]) / (b[0] - a[0]);
  const sample = (k) =>
    cubic(sections[max(i - 2, 0)][k], a[k], b[k], sections[min(i + 1, sections.length - 1)][k], t);
  const width = sample(1) * f.width * (1 + f.jaw * gauss(y + 78, 31));
  return { y, w: width, d: sample(2), z: sample(3) };
}
function sitter(id) {
  const [cx, cy, span, noseY, lipY, chinY] = poses[id];
  return {
    id,
    cx,
    cy,
    span,
    noseY,
    lipY,
    chinY,
    iris: irises[id],
    half: [31, 32, 32, 31.5, 31.4, 31.2, 31.9, 31][id],
    width: [0.946, 1.035, 1.057, 1.099, 0.987, 0.997, 1.107, 0.957][id],
    jaw: [-0.027, 0.074, 0.078, 0.064, 0.032, -0.028, 0.116, 0.004][id],
    mouth: [-66, -64, -65, -67, -67, -69, -63, -64][id],
    aw: [0.879, 1.226, 1.055, 1.07, 0.99, 0.87, 1.19, 1.04][id],
    bridge: [0.919, 0.769, 0.995, 0.861, 0.939, 0.728, 0.979, 0.996][id],
    cheek: [1, 0.92, 1.24, 1.19, 0.87, 1.01, 1.17, 0.76][id],
    female: id === 0 || id === 3 || id === 5,
    age: id === 2 || id === 7 || id === 6,
    sal: id === 6,
  };
}
// Distances in the sagittal plane. The bridge slopes into the brow.
// The cheeks blend into the bridge, and the lower lip rolls over the
// hollow between the mouth and the pad of the chin.
function sculpt(x, y, front, f) {
  const u = abs(x),
    ex = u - f.half;
  const orbit = gauss(ex, 20),
    pupil = gauss(ex, 12);
  const socket =
    orbit *
    (-9.1 * gauss(y, 14.4) +
      (f.female ? 3.84 : 5.6) * gauss(y - 15 + ex * 0.063, 8.3) -
      1.37 * gauss(y + 11.7 + 0.005 * ex * ex, 3.6));
  const lids = pupil * (5.4 * gauss(y, 7) - 1.47 * gauss(y - 6.7, 1.64) + 2.67 * gauss(y + 5, 3.64));
  const septum =
    f.bridge *
    (16.07 * gauss(y + 21.7, 23.7) * gauss(x, 10.17 * f.aw) +
      9.88 * gauss(y + 32.39, 9.643) * gauss(x, 10.774 * f.aw) +
      3.94 * gauss(y + 37, 6.87) * gauss(x, 6.12 * f.aw) +
      3.1 * gauss(y + 4, 24) * gauss(x, 16.72));
  const nostril =
    gauss(u - 12.68 * f.aw, 6.04 * f.aw) * (9.73 * gauss(y + 36.57, 8.68) - 4.1 * gauss(y + 41.4, 3.77));
  const ala = -2.31 * gauss(u - 18.81 * f.aw, 2.78) * gauss(y + 39.4, 9);
  const cheeks =
    f.cheek *
      (8.2 * gauss(y + 24.91, 21) * gauss(u - 39.7, 21.8) +
        3.4 * gauss(y + 34, 18) * gauss(u - 21.71, 11.5)) -
    3.8 * gauss(y + 58, 22.064) * gauss(u - 48, 14);
  const fold = -gauss(u - 19.81 + (y + 43) * 0.491, 3.77) * gauss(y + 54, 14) * (f.age ? 3.17 : 1.65);
  const delta = y - f.mouth - 0.00304 * x * x + (f.sal ? 0.058 * x : 0) + 1.12 * gauss(x, 3);
  const lips =
    gauss(x, 23.96) *
    (4.6 * gauss(delta, 19.243) +
      4.15 * gauss(delta - 3.38, 3.53) +
      4.999 * gauss(delta + 3.96, 5.01) -
      2.391 * gauss(delta, 1.781));
  const whiskers = (f.sal ? 7.7 : f.age ? 4.2 : 0) * gauss(y + 54, 11.32) * gauss(x, 32);
  const philtrum = gauss(y + 50.86, 8.55) * (2.16 * gauss(u - 4.72, 3.63) - 1.26 * gauss(x, 4));
  const chin =
    (f.age ? 6.643 : 3.957) * gauss(y + 99.62, 14) * gauss(u, 25.7) -
    2.158 * gauss(y + 81.1, 6.71) * gauss(x, 24);
  return (
    max(0, front) *
    (septum + ala + nostril + cheeks + socket + lids + lips + fold + chin + philtrum + whiskers)
  );
}
function faceColour(x, y, f) {
  const { cx, cy, span, noseY, lipY, chinY, mouth, sal } = f;
  const roll = sal ? -0.014 : f.id === 2 ? -0.012 : 0.0;
  const X = cx + x * (span / (2 * f.half));
  const t = (-y - 40) / (-mouth - 40),
    g = (-y + mouth) / (118 + mouth);
  const Y =
    (y > 0
      ? cy - (y * span) / 64
      : y > -40
        ? cy + (noseY - cy) * (-y / 40)
        : y > mouth
          ? noseY + t * (lipY - noseY)
          : lipY + g * (chinY - lipY)) +
    roll * (X - cx);
  return [X / (sal ? 1254 : 768), 1 - Y / (sal ? 1254 : 512)];
}
function front(x, y, f) {
  const q = skull(y, f),
    z = sqrt(max(0, 1 - (x * x) / (q.w * q.w)));
  return q.z + z * q.d + sculpt(x, y, z, f);
}
function faceShell(b, f, skin, hair) {
  const n = 84;
  const cuts = [];
  for (let k = 0; k <= 9; k++) cuts.push(-121 + 4 * k);
  for (let k = 0; k < 23; k++) cuts.push(-82 + k * 2.206);
  for (let k = 0; k < 15; k++) cuts.push(-32 + k * 1.31);
  for (let k = 0; k < 19; k++) cuts.push(-12 + k * 1.54);
  for (let k = 0; k <= 17; k++) cuts.push(18 + (k * 96) / 17);
  for (let k = 0; k < cuts.length; k++) {
    const y = cuts[k],
      q = skull(y, f);
    for (let j = 0; j < n; j++) {
      const a = (2 * PI * j) / n,
        p = a - 0.554 * sin(a),
        face = cos(p);
      const x = q.w * sin(p),
        u = abs(x);
      // The base of the cranium rounds into the nape behind the ear.
      const base = (1 - soft(face, -0.183, 0.767)) * soft(-y, 43, 120);
      const Y = y + base * (f.female ? 26 : 18);
      const z = q.z + face * q.d + sculpt(x, y, face, f) - base * 8;
      const [tx, ty] = faceColour(x, y, f);
      const chin = soft(y, -119, -105);
      const crown = 1 - soft(y, f.sal ? 72 : 61, 88);
      const fade = soft(face, 0.252, 0.749) * crown * chin;
      const beard = f.id === 1 || f.id === 4 || f.id === 7;
      const temple = soft(0.96 - face, 0.32, 0.813);
      const line = -68.2 + temple * 47 + 20 * gauss(face - 0.256, 0.179);
      const density = beard ? soft(line - y, -9, 14) * soft(face, -0.136, 0.308) : 0;
      const w = f.id === 1 ? 0.89 : f.id === 7 ? 0.6 : 0.73;
      const c = (k) => ((skin >> k) & 255) + (((hair >> k) & 255) - ((skin >> k) & 255)) * w * density;
      const color = density > 0 ? (c(16) << 16) | (c(8) << 8) | c(0) : skin;
      const ao =
        1 -
        0.273 * soft(-y, 90, 123) -
        0.157 * gauss(y + 42, 4) * gauss(x, 16) -
        0.161 * soft(y, 11, 57) * Number(f.id === 1 || f.id === 4 || f.id === 7 || f.id === 6);
      const safeY = f.sal ? ty : clamp(ty, f.id < 3 ? 0.502 : 0.002, f.id < 3 ? 0.998 : 0.498);
      b.v(x, Y, z, color, ao, f.id === 7 ? 5 : 2, tx, safeY, fade);
    }
    if (k) b.band(n);
  }
}
function eye(b, f, s) {
  // A lens bounded by the inner and outer canthi. The lid follows the
  // top edge on a blink. Pupil, limbus and tear film are in eye space.
  const n = 22,
    row = 9;
  const aperture = [0.916, 0.881, 0.765, 0.904, 0.871, 0.824, 0.811, 0.824][f.id];
  const at = (t, h) => {
    const a = clamp(t * 2 - 1, -1, 1);
    const x = s * (f.half + 14.068 * a);
    const open = Math.pow(max(0.001, 1 - a * a), 0.783) * aperture;
    const y = (f.id === 5 ? 1.04 : 0.22) * a + (h * 9.27 - 4.16 - 0.753 * a) * open;
    const z = front(x, y, f) + 0.453 + open * (0.271 + 0.796 * sin(PI * h));
    return [x, y, z];
  };
  for (let k = 0; k < row; k++) {
    const v = k / (row - 1);
    const base = b.p.length / 3;
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        [x, y, z] = at(t, v),
        i = base + j;
      b.v(x, y, z, f.iris, 1, 7, t, v, f.id / 255);
      if (j && k) b.i.push(i - 1, i - n - 2, i, i, i - n - 2, i - n - 1);
    }
  }
  // Lid margins and tear ducts remain distinct at the outer corners.
  for (let j = 0; j < n; j++) {
    const a = j / n,
      d = (j + 1) / n;
    const c = f.id === 1 ? 0x462319 : 0x91584d;
    b.tube(at(a, 0), at(d, 0), 0.35, c, 0.32, 4);
    b.tube(at(a, 1), at(d, 1), 0.27, 0x291d16, 0.193, 4);
  }
  const end = at(0.018, 0.5);
  b.ell(...end, 1.46, 0.94, 0.627, f.id === 1 ? 0x83433b : 0xac5d55, 0, 8);
}
function ear(b, s, f, skin) {
  const x = s * 72.3 * f.width;
  b.ell(x, -17, -8, 11.5, 29.5, 15.8, skin, -s * 0.146, 16, 8);
  b.ell(x + s * 8.37, -16.5, -5.68, 4.6, 16, 10, f.id === 1 ? 0x703b2f : 0xac6f54, -s * 0.179, 12, 8);
  const loop = (a) => [
    x + s * (8.13 + 5.42 * cos(a)),
    -17 + 25.5 * cos(a),
    -10 + 13.11 * sin(a) - 3.85 * cos(a),
  ];
  for (let k = 0; k < 21; k++)
    b.tube(loop((k * 2 * PI) / 21), loop(((k + 1) * 2 * PI) / 21), 3.53, skin, 3.47, 7, 8);
  b.ell(x + s * 12, -15, -10, 3.34, 10.4, 4, skin, 0.14 * s, 12, 8);
  b.ell(x + s * 11, -23, 2, 4.58, 7, 5.84, skin, 0, 12, 8);
  if (f.female) {
    const c = f.id === 5 ? 0xc1bbb3 : 0xdbb278;
    b.ell(x + s * 6.1, -41.7, -1.44, 3.2, 4.5, 3, c, 0, 10, 11);
    if (f.id === 0)
      for (let j = 0; j < 19; j++) {
        const t = (j * PI * 2) / 19;
        const e = (a) => [x + s * (7.3 + 0.84 * sin(a)), -50.6 + 8.9 * cos(a), -1.74 + 8 * sin(a)];
        b.tube(e(t), e(t + (PI * 2) / 19), 0.792, c, 0.82, 5, 11);
      }
  }
}

function spectacles(b, s, f) {
  const amber = f.id === 0;
  const wire = amber ? 0xb68b4b : 0x271c17;
  const edge = (t, r = 1) => {
    const c = cos(t),
      u = sin(t),
      x = 31.3 + (amber ? 23.7 : 25.8) * c * r;
    return [
      s * (x + 0.96 * u),
      -2.6 + (amber ? 20.4 : 18.3) * u * r + (1.04 + 2.45 * c * c) * u * u + 0.69 * c,
      97.57 - x * x * 0.00484 + u * 1.9,
    ];
  };
  const radius = amber ? 0.971 : 1.89;
  const rim = b.p.length / 3;
  // Polished inside bevel and a continuous, very fine outside wire.
  for (let j = 0; j < 44; j++) {
    const t = (j * PI) / 22;
    for (let k = 0; k < 7; k++) {
      const u = cos((k * 2 * PI) / 7),
        v = sin((k * 2 * PI) / 7);
      const [x, y, z] = edge(t, 1 + (u * radius) / 22.5);
      b.v(x, y, z + radius * v, wire, 0.84 + 0.16 * u, amber ? 11 : 0);
      const i = rim + j * 7 + k,
        i1 = rim + j * 7 + ((k + 1) % 7);
      const i2 = rim + ((j + 1) % 44) * 7 + k,
        i3 = rim + ((j + 1) % 44) * 7 + ((k + 1) % 7);
      b.i.push(i, i1, i2, i1, i2, i3);
    }
  }
  const fit = [[0, 5.16, 99.23], [s * 4.7, 4.63, 98.97], edge(PI - 0.22)];
  const hinge = [
    edge(0.41),
    [s * 62, 6.2, 81.8],
    [s * 69, 6, 73],
    [s * 72.5 * f.width, 6, 48],
    [s * 77.7 * f.width, 6.4, 24],
    [s * 78 * f.width, 7.1, -7],
    [s * 78.8 * f.width, -0.68, -25],
    [s * 78.3 * f.width, -16, -34],
  ];
  for (const pts of [fit, hinge]) {
    for (let i = 1; i < pts.length; i++) {
      b.tube(
        pts[i - 1],
        pts[i],
        i > 3 ? 1.81 : radius * 1.22,
        i > 3 ? 0x311a16 : wire,
        i > 3 ? 2.03 : radius * 1.3,
        8,
        amber && i < 4 ? 11 : 0,
      );
    }
  }
  b.ell(s * 60.04, 6.44, 82.35, 3.9, 2.19, 2.42, wire, 0, 8, 11);
  b.tube(edge(PI + 0.14), [s * 11, -7, 89], 0.749, wire, 0.839, 6, 11);
  b.ell(s * 11, -8, 91, 1.7, 4.98, 3.19, 0xb19773, -s * 0.37, 10);
}
// bare: face, eyes and ears only (no glasses, no groom); duet-manny.js
// grows its own hair and beard.
export function portrait(b, id, skin, hair, bare = false) {
  const f = sitter(id);
  const at = (x, y) => front(x, y, f);
  faceShell(b, f, skin, hair);
  for (const s of [-1, 1]) {
    eye(b, f, s);
    ear(b, s, f, skin);
    if ((id === 0 || id === 7) && !bare) spectacles(b, s, f);
    // Sink each naris into the underside of its wing.
    const x = s * 10.36 * f.aw;
    b.ell(x, -39.92, at(x, -39.92) - 0.26, 3.42 * f.aw, 1.42, 1.83, 0x391e17, 0.386 * s, 10);
  }
  if (!bare) groom(b, f, hair, at, (y) => skull(y, f));
}
// The face surface and skull sections of one sitter, for hair grown elsewhere.
export function headSurface(id) {
  const f = sitter(id);
  return { f, at: (x, y) => front(x, y, f), skull: (y) => skull(y, f) };
}
