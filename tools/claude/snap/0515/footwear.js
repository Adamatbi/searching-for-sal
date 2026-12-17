// The last is measured along the long axis from heel to toe. Positive x
// is the outside of the right foot. The player can walk between individual
// teeth on the sole, so this remains full geometry down to the stitches.
import { panel, stitch } from './wardrobe.js';
import { variation } from './street-trees.js';

const { PI, sin, cos, sqrt, pow, abs, max, min, exp } = Math;
const ink = 0x231e1b;
const shoes = [
  // upper, welt, lace, toe bumper or cap, side panel, scale, style
  [0x603823, 0x382119, 0x261c14, 0x51301e, 0x4e2b1a, 0.898, 2],
  [0xc2b9aa, 0xc9bca6, 0xe8dac2, 0xcbc6b6, 0x2f4e6b, 1, 1],
  [0x673e28, 0x47291a, 0x301d17, 0x582f20, 0x7a4932, 0.984, 0],
  [0x342c2c, 0x211e1c, 0x2d2421, 0x2f2827, 0x392e2a, 0.933, 2],
  [0x8e623a, 0xaa8051, 0x643d22, 0x6e4423, 0x754a29, 1.024, 2],
  [0xbbb3a4, 0xe1decf, 0x623338, 0xada69b, 0x8c3b33, 0.917, 1],
  [0x543423, 0x3b2b21, 0x2a2117, 0x482d1e, 0x68422c, 1.034, 0],
  [0x4a2d22, 0x544236, 0x34251a, 0x462d24, 0x684731, 0.994, 2],
];
// z, half width, off centre, height
const profile = [
  [-87, 0.5, 0.2, 31],
  [-84, 18, 0.1, 68],
  [-78, 29, 0.1, 92],
  [-69, 38, 0, 112],
  [-57, 43.5, 0, 129],
  [-35, 48, 0, 139],
  [-10, 49.1, 0.8, 145],
  [14, 48, 1.63, 138],
  [38, 47.3, 2, 122],
  [58, 47.86, 2.19, 98],
  [83, 51, 2.78, 81],
  [97, 54, 2.12, 74],
  [111, 56, 1.18, 68],
  [126, 56, -0.58, 64],
  [140, 52, -3.66, 62],
  [154, 46, -7.22, 60],
  [166, 37, -9.87, 54],
  [175, 26, -10.31, 49],
  [180, 16, -9.76, 42],
  [183, 1.11, -10.42, 31],
];
function section(z) {
  let i = 0;
  while (i < profile.length - 2 && profile[i + 1][0] < z) i++;
  const p = profile[i],
    q = profile[i + 1],
    t = (z - p[0]) / (q[0] - p[0]);
  return [p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, p[3] + (q[3] - p[3]) * t];
}
const g = (x, r) => exp((-x * x) / (r * r));
export function shoesFor(b, id, s) {
  const [leather, edge, lace, cap, panelColour, scale, kind] = shoes[id];
  const sport = kind === 1,
    boot = kind === 2;
  const seed = variation(6712 + 23 * id + 108 * s);
  const sole = id === 5 ? 34 : sport ? 28 : boot ? 25 : 19;
  const pullOn = id === 0 || id === 3;
  const brogue = id === 2;
  const worn = (x, z) => 1.86 * g(z + 72, 14) * max(0, x) * max(0, x);
  const lift = (z) => 0.096 * max(0, z - 116) + 0.0026 * max(0, z - 154) ** 2;
  const base = (x, y, z, light = 1) => [x * scale * s, y - 86, z * scale, light];
  const floor = (x, z) =>
    (sport ? 0.931 : 1.763) * lift(z) + worn(x, z) + (sport ? 3.41 : 8.29) * g(z - 13, 39);
  const pad = (u, t, w = 1) => {
    const z = -87 + 270 * t;
    const [r, c] = section(z);
    const x = c + (r + 3.1) * u * w;
    return base(x, floor(u, z) + 0.879, z);
  };
  // Narrow waist and raised toe, heel counter and layers of rubber.
  panel(b, 6, 39, (u, v) => pad(2 * u - 1, v), ink, 14);
  for (const side of [-1, 1]) {
    const outsole = (u, v, d = 0) => {
      const z = -87 + 270 * u;
      const [w, c] = section(z);
      const ground = floor(side, z);
      const y = ground + (sole + lift(z) - ground) * v;
      return base(c + side * (w + 2.64 + 2.78 * sin(v * PI) + d), y, z, 0.879 + 0.124 * v);
    };
    panel(b, 43, 6, outsole, edge, 14);
    panel(b, 43, 2, (u, v) => outsole(u, 0.21 * v, 1.146), ink, 14);
    for (const k of [0.21, 0.847]) stitch(b, 43, (t) => outsole(t, k, 1.33), sport ? 0x8d8371 : ink, 1.21);
    stitch(b, 82, (t) => outsole(t, 0.697, 1.021), sport ? 0xe4ddca : 0xb7946e, 0.679, 0.659);
    // Chevron treads and flex slots wrap up the outer edge.
    for (let k = 0; k < (sport ? 21 : 16); k++) {
      const z = -79 + k * (sport ? 12.32 : 16.11),
        span = sport ? 7.79 : 10.62;
      const v = side;
      const edgePoint = (u, t, m = 0) => {
        const Z = z + t * span + 5.81 * sin(PI * u);
        const [w, c] = section(Z);
        const u1 = (0.077 + u * 0.971) * v;
        return base(c + u1 * (w + 3.03), floor(u1, Z) + m, Z);
      };
      const tone = sport && k % 6 === 0 ? panelColour : ink;
      panel(b, 4, 1, edgePoint, tone, 14);
      panel(b, 1, 1, (t, u) => edgePoint(1, t, u * (sport ? 6.1 : 3.4)), tone, 14);
      for (const row of [0, 1]) panel(b, 4, 1, (u, t) => edgePoint(u, row, t * 3.76), tone, 14);
    }
  }
  // Close the toe and heel slivers.
  for (const t of [0, 1]) {
    const z = -87 + 270 * t;
    const [w, c] = section(z);
    panel(
      b,
      4,
      3,
      (u, v) => base(c + (2 * u - 1) * (w + 4.88), floor(u, z) + v * (sole + lift(z) - floor(u, z)), z),
      edge,
      14,
    );
  }
  function top(u, z, f = 0) {
    const [w, c, h] = section(z);
    const foot = sole - 1.916 + lift(z);
    const curve = pow(max(0, 1 - abs(u) ** 2.53), 0.472);
    const wrinkle = (sport ? 0.739 : 1.487) * g(z - 106, 17) * sin(z * 0.468 + 4 * u);
    const toe = (h + (id === 5 ? 1.6 : id === 2 ? -3.61 : id === 1 ? 3 : 1.74) + wrinkle + f - foot) * curve;
    return base(c + u * (w + 2.1 + f), foot + toe + f * 0.31, z, 0.838 + 0.174 * curve + 0.066 * wrinkle);
  }
  panel(b, 28, 53, (u, v) => top(sin(PI * (u - 0.5)), -87 + 270 * v), leather, sport ? 3 : 13);

  // Separated quarters and a tongue that follows the incline of the instep.
  for (const side of [-1, 1]) {
    const vamp = (u, t) => {
      const z = -69 + t * (sport ? 169 : 166) - u * t * 17.433;
      const edge = 0.341 + 0.187 * sin(t * PI) + 0.217 * max(0, 1 - 6 * t);
      return top((edge + (0.997 - edge) * u) * side, z, 1.71);
    };
    panel(b, 10, 26, vamp, leather, sport ? 3 : 13);
    for (const u of [0.033, 0.104]) stitch(b, 38, (t) => vamp(u, t), sport ? 0xece2cb : edge, 0.686, 0.636);
    const patch = (u, v) => top(side * (0.577 + 0.391 * u), -78 + (sport ? 46 : 31) * v + 13 * u, 3.816);
    panel(b, 6, 10, patch, panelColour, 13);
    stitch(b, 19, (t) => patch(t, 0.968), edge, 0.819, 0.647);
    if (pullOn) {
      const gore = (u, v) => top(side * (0.643 + u * 0.315), -28 + 59 * v + 0.779 * sin(61 * v), 4.48);
      panel(b, 5, 19, gore, ink, 10);
      for (const k of [0, 1]) stitch(b, 13, (t) => gore(t, k), edge, 0.861, 0.567);
    }
    if (id === 5) {
      for (let k = 0; k < 3; k++) {
        panel(
          b,
          3,
          11,
          (u, v) => top(side * (0.507 + v * 0.421), 42 + 14 * k + 6.77 * u - 49 * v, 4.31),
          k === 1 ? 0xb1a59a : panelColour,
          13,
        );
      }
    } else if (sport) {
      const sweep = (u, v) =>
        top(side * (0.901 - 0.103 * sin(u * PI) + v * 0.083 - 0.229 * u * u), -39 + 164 * u + 6 * v, 4.08);
      panel(b, 17, 3, sweep, panelColour, 13);
      stitch(b, 36, (t) => sweep(t, 0.723), lace, 0.584, 0.596);
      // Perforations below the lace rail.
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 3; j++) {
          const point = top(side * (0.603 + j * 0.054), -1.724 + k * 8.13 + 3.714 * j, 2.8);
          b.ell(...point.slice(0, 3), 0.91, 1.73, 0.887, 0x564739, 0, 6);
        }
    }
  }
  const toe = (u, t) => {
    const a = u * 2 - 1;
    const z0 =
      (id === 5 ? 167 : sport ? 149 : pullOn ? 168 : 127) -
      (sport ? 21 : 5) * a * a -
      (brogue ? 42 * abs(a) + 6.27 * sin(2.667 * PI * abs(a)) : 0);
    const z = z0 + t * (183 - z0);
    return top(sin(a * PI * 0.5), z, 1.93);
  };
  panel(b, 23, 9, toe, cap, sport ? 14 : 13);
  for (let j = 0; j < 2; j++)
    stitch(b, 37, (t) => toe(t, 0.063 + 0.087 * j), sport ? 0xefe6d1 : 0x907157, 0.749, 0.683);
  if (brogue) {
    for (let k = 0; k < 23; k++) {
      const p = toe(0.077 + (0.846 * k) / 22, 0.222);
      b.ell(...p.slice(0, 3), 1.159, 1.71, 1.116, 0x281b15, 0, 6);
    }
    for (let k = 0; k < 31; k++) {
      const theta = (2 * PI * k) / 31;
      const p = toe(0.5 + 0.154 * cos(theta), 0.498 + 0.138 * sin(theta) + 0.079 * sin(3 * theta));
      b.ell(...p.slice(0, 3), 1.264, 1.256, 1.224, 0x2d1a0f, 0, 6);
    }
  }
  if (pullOn) return;
  // Scuff on the outside toe and on the brake-foot vamp.
  for (let j = 0; j < (id === 1 ? 8 : id === 4 ? 6 : 3); j++) {
    const u = seed(0.6, 0.856),
      v = seed(0.373, 0.873);
    stitch(b, 2, (t) => toe(u + 0.026 * t, v + 0.037 * t), sport ? 0x958b76 : 0x563b2b, 0.314, 0.841);
  }
  panel(
    b,
    10,
    9,
    (u, t) => top(0.818 * (u - 0.5), 33 + 68 * t, 2.97),
    sport ? 0x958d7d : leather,
    sport ? 3 : 13,
  );
  function eye(i, side) {
    const z = 97 - i * 12;
    return top(side * (0.441 - 0.024 * i), z, 4.09).slice(0, 3);
  }
  const n = boot ? 6 : sport ? 5 : 4;
  for (let i = 0; i < n; i++)
    for (const side of [-1, 1]) {
      const a = eye(i, side);
      b.ell(...a, 4.214, 2.463, 4.47, boot ? 0xbc8249 : 0x5a5049, 0, 8, 11);
      b.ell(a[0], a[1] + 1.56, a[2] + 0.51, 2.94, 1.34, 2.94, ink, 0, 8);
      if (i === n - 1 && side === -1) continue;
      const next = side === 1 ? i : i + 1;
      // A lace climbs the vamp instead of crossing it as a straight bar.
      const between = (t) => {
        const u = (0.441 - 0.024 * (i + (next - i) * t)) * side * (1 - 2 * t);
        const q = top(u, 97 - 12 * (i + (next - i) * t), 5.091 + sin(PI * t) * (1.349 + side * 0.957));
        q[2] += 1.4;
        return q;
      };
      stitch(b, 7, between, lace, sport ? 2.433 : 1.668, 1);
    }
  const p = top(0, 97 - 12 * (n - 1), 7.39);
  b.ell(...p.slice(0, 3), 8, 5.219, 4.491, lace, 0, 10, 3);
  for (const side of [-1, 1]) {
    const length = seed(19, 31);
    const loop = (t) => [
      p[0] + side * length * sin(t * PI),
      p[1] + sin(t * PI) * 4.536,
      p[2] + 8.22 * sin(t * 2 * PI),
    ];
    stitch(b, 13, loop, lace, sport ? 2.31 : 1.576);
    const drop = (t) => [p[0] + side * 34 * t, p[1] + 6 * sin(PI * t) - 19 * t, p[2] + 17 * t];
    stitch(b, 8, drop, lace, sport ? 2.22 : 1.496);
    b.tube(drop(0.896), drop(1.14), 1.86, sport ? 0x7e796d : ink, 1.731, 6);
  }
}
