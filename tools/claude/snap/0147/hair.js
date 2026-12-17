// A lock has a convex cross-section, a direction of comb, and a changing
// width. Its longitudinal fibres separate as they reach the tip. All of
// these are part of the head mesh, with no transparent sorting or sprites.
import { variation } from './street-trees.js';

const { sin, cos, abs, pow, PI, max, min, sqrt } = Math;
function strand(b, path, axis, width, color, brightness, phase, steps = 8, columns = 3) {
  const first = b.p.length / 3;
  const pts = Array.from({ length: steps + 1 }, (_, i) => path(i / steps));
  for (let j = 0; j <= steps; j++) {
    const p = pts[j],
      v = j / steps;
    const from = pts[max(0, j - 1)],
      to = pts[min(steps, j + 1)];
    const tx = to[0] - from[0],
      ty = to[1] - from[1],
      tz = to[2] - from[2];
    const length = Math.hypot(tx, ty, tz) || 1;
    const [nx, ny, nz] = axis(p, v);
    const x = ny * tz - nz * ty,
      y = nz * tx - nx * tz,
      z = nx * ty - ny * tx;
    const scale = 1 / (Math.hypot(x, y, z) || 1);
    // The bending normal stays perpendicular to the centreline at twists.
    const dx = ((ty * z - tz * y) * scale) / length,
      dy = ((tz * x - tx * z) * scale) / length,
      dz = ((tx * y - ty * x) * scale) / length;
    const w = width * sqrt(0.046 + sin(pow(v, 0.786) * PI)) * (1.08 - 0.47 * v);
    for (let k = 0; k < columns; k++) {
      const u = k / (columns - 1),
        side = 2 * u - 1,
        wing = side * w * scale;
      const bow = (0.17 - 0.23 * side * side) * w;
      const i = first + j * columns + k;
      b.v(
        p[0] + wing * x + bow * dx,
        p[1] + wing * y + bow * dy,
        p[2] + wing * z + bow * dz,
        color,
        (0.93 + 0.086 * sin(PI * v) - 0.083 * side * side) * brightness,
        6,
        u,
        v,
        phase,
      );
      if (j && k) b.i.push(i - columns - 1, i - columns, i, i, i - 1, i - columns - 1);
    }
  }
}
const forward = () => [0, 0, 1];
function facial(b, f, hair, at, r) {
  const id = f.id;
  for (const s of [-1, 1]) {
    const m = { 2: 0xddd6cc, 4: 0x573326, 6: 0x44322a, 7: 0x786e61 }[id];
    if (m) {
      // Fan away from the philtrum, then turn around the smile.
      const span = f.sal ? 40 : id === 2 ? 33 : 29;
      const density = f.sal ? 74 : id === 2 ? 48 : 17;
      for (let j = 0; j < density; j++) {
        const t = j / density;
        const x = 0.6 + t * (span - 7),
          y = -43.6 - 4.27 * t - 3 * sin(t * PI) + r(-2, 0.67);
        const grey = f.age && r() < (f.sal ? 0.463 : 0.603);
        const w = grey ? 0.095 + r() * 0.354 : r(0.498, 1.659);
        const lift = r(0.41, 1.696);
        const turn = r(4.316, 9.161) * sin(t * 2.3);
        const fall = r(10.98, 16.213) + (f.sal ? 1 : 0) * 7 * t * t * t;
        strand(
          b,
          (u) => {
            const X = (x + turn * sin(u * 2.089) + 0.5 * sin(7 * u + t * 12)) * s;
            const Y = y - fall * u - s * 1.05 * t;
            return [X, Y, at(X, Y) + lift + 1.42 * sin(u * 3.73) - 1.23];
          },
          forward,
          w,
          grey ? 0xa59583 : m,
          r(0.749, 1.39),
          r(),
          6,
        );
      }
    }
    // Small clumps across the arches, changing direction at the tail.
    const [height, width] = [
      [15.3, 1.23],
      [16, 1.5],
      [12.2, 1.51],
      [14.37, 0.96],
      [13.71, 1.192],
      [15.78, 0.9],
      [17.51, 2.47],
      [14, 1.92],
    ][id];
    const brow = f.sal ? 0x2f211c : id === 2 ? 0x9e8d80 : hair;
    for (let j = 0; j < (f.sal ? 36 : 19); j++) {
      const t = r(),
        X = 11 + t * 37,
        y0 = height + 1.632 + 4.36 * sin(2.92 * t) - 2.63 * t + r(-2.913, 1.12);
      strand(
        b,
        (v) => {
          const x = (X + v * (5 + 6.63 * t)) * s,
            y = y0 + v * (4.97 - 9.92 * t);
          return [x, y, at(x, y) + -0.104 + 0.802 * sin(v * PI)];
        },
        forward,
        width * r(0.107, 0.354),
        f.age && j % 9 === 5 ? 0xb8aba2 : brow,
        r(0.61, 1.19),
        r(),
        3,
      );
    }
  }
}
function hairline(a, id) {
  const t = cos(a),
    u = sin(a);
  // Temples curve back into a shallow point just in front of each ear.
  const tall = id === 2 || id === 6;
  let y = 64 * t - 9 + 7 * u * u + 3.93 * sin(4 * a + 0.9);
  if (id === 2) y += 28 * max(0, t);
  if (id === 5) y += 3.3;
  y += 9.11 * max(0, t) * abs(sin(a * 2)) - (tall ? 20 : 28) * Math.exp(-(((t - 0.274) / 0.133) ** 2));
  y += 12.3 * Math.exp(-((t / 0.198) ** 2));
  return y;
}
function tied(b, id, hair, r) {
  const bun = id === 3;
  const runner = id === 5;
  const cy = bun ? 66 : runner ? 50 : -26;
  const length = runner ? 221 : 159;
  // Shape the mass gathered behind the ears before drawing the finer
  // locks over it. The elastic bends the flow sharply at the nape.
  if (bun) {
    b.ell(0, cy, -132, 51, 49, 40, hair, 0.09, 24, 4);
    for (let j = 0; j < 48; j++) {
      const a = (j * 2 * PI) / 48;
      strand(
        b,
        (t) => {
          const s = a + 2.4 * t;
          return [53.7 * sin(s) * sin(PI * t), cy + 51 * cos(s) * sin(PI * t), -132 - 43 * cos(PI * t)];
        },
        (p) => [p[0], p[1] - cy, p[2] + 132],
        r(3.8, 8.27),
        hair,
        r(0.81, 1.34),
        r(),
        10,
      );
    }
    // Two crossed amber hairpins.
    for (const s of [-1, 1]) {
      b.tube([32 * s, 39, -142], [-43 * s, 109, -126], 1.81, 0x893e18, 3.31, 8);
      b.ell(-43 * s, 109, -126, 5.24, 4.78, 4.97, 0xd6ad61, 0, 10, 11);
    }
    return;
  }
  const center = (t) => [
    (runner ? -37 : 29) * t + 11 * sin(t * 6.6),
    cy + 9 - t * length,
    -125 - (runner ? 39 : 25) * sin(1.3 * PI * t) - 21.3 * t,
  ];
  const radius = (t) => (17.2 + 20.2 * sin(pow(t, 0.62) * PI)) * (1.26 - 0.47 * t);
  const rows = Array.from({ length: 15 }, (_, j) => {
    const t = j / 14,
      [x, y, z] = center(t),
      w = radius(t);
    return [y, w, w * 0.67, x, z];
  }).reverse();
  b.loft(rows, hair, 4, 24, 1.21);
  for (let j = 0; j < 63; j++) {
    const a = (j * 2 * PI) / 63,
      drift = r(-0.46, 0.46),
      h = r(0.91, 1.18);
    const theta = (t) => a + t * drift + 0.16 * sin(a * 3 + t * 10);
    const rad = (t) => [sin(theta(t)), 0, cos(theta(t))];
    const w = r(1.4, 7.72),
      m = r(0.973, 1.17);
    strand(
      b,
      (t) => {
        const [x, y, z] = center(t * h),
          [u, _, v] = rad(t);
        const d = radius(t) * m;
        return [x + u * d, y, z + v * d * 0.72];
      },
      (p, t) => rad(t),
      w,
      hair,
      r(0.74, 1.4),
      r(),
      12,
    );
  }
  b.ell(0, cy + 3, -117, 26, 19, 24, runner ? 0x452834 : 0x21141a, 0, 16, 10);
}
export function groom(b, f, hair, at, skull) {
  const r = variation(1401 + f.id * 827);
  const { id, female } = f;
  const cropped = id === 1,
    capped = cropped || id === 6 || id === 7 || id === 4;
  const height = capped ? 3.26 : id === 2 ? 7.2 : 10.39;
  function surface(a, t, lift) {
    const start = hairline(a, id);
    const h = sin((min(1, t) * PI) / 2);
    const y = start + (114 - start) * h;
    const { w, d, z } = skull(y);
    const c = cos(a),
      s = sin(a);
    const amp = height * (0.466 + 0.549 * min(1, max(0, t * 8))) + lift;
    const up = Math.max(0, y / 114) ** 3.55;
    const l = sqrt(max(0, 1 - up * up));
    const bulge = !capped ? 0.923 + 0.119 * cos(11 * a + t * 1.99) : 0.983;
    return [(w + amp * l * bulge) * s, y + up * amp, z + c * (d + amp * l)];
  }
  const normal = ([x, y, z]) => [x, y * 0.81, z * 0.81 + 12];
  const n = 64;
  // First row tucks into the skin to avoid a hard open seam.
  for (let j = -1; j <= 18; j++) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        t = max(j, 0) / 18;
      const p = surface(a, t, j === -1 ? -9 : 0);
      b.v(...p, hair, j < 1 ? 0.836 : 1, 4, i / n, t);
    }
    if (j >= 0) b.band(n);
  }
  const count = capped ? 73 : 184;
  const dir = id === 2 ? 0.419 : id === 0 ? -0.381 : -0.168;
  for (let j = 0; j < count; j++) {
    const a = (2 * PI * (j + r(-0.52, 0.53))) / count;
    const bend = r(-0.167, 0.19) + dir;
    const reach = capped ? r(0.122, 0.322) : r(0.593, 1.03);
    const lift = cropped ? r(0.27, 1.41) : r(0.838, 4.712);
    const wave = r(-0.046, 0.046),
      wave0 = r(0, 6.28);
    const root = r(-0.031, 0.014);
    const c = id === 6 && r() < 0.52 ? 0x7d6b5b : hair;
    strand(
      b,
      (t) => {
        const angle = a + sin(t * 2.73) * bend + wave * sin(t * 9 + wave0);
        return surface(
          angle,
          root + t * reach,
          lift * sin(PI * t) ** 0.5 - 0.69 + 1.64 * sin(t * 8.1 + wave0),
        );
      },
      normal,
      r(1.524, 4.927),
      c,
      r(0.871, 1.23),
      r(),
      capped ? 6 : 11,
      4,
    );
  }
  if (!cropped) {
    for (const s of [-1, 1]) {
      // Loose waves follow the cheek and the back of the ear.
      const grey = f.sal || id === 2;
      for (let j = 0; j < (grey ? 42 : 23); j++) {
        const front = j % 3 === 0;
        const a = s * (front ? r(1.118, 1.401) : r(1.765, 2.784));
        const p = surface(a, r(0.116, 0.257), -0.92);
        const end = front ? (female ? r(-59, 4) : r(-28, -14)) : r(-72, -40);
        const amp = r(1.237, 4.618),
          theta = r(0, 2 * PI);
        const w = female ? r(0.285, 1.48) : r(0.54, 2.967);
        const color = grey && r() < 0.637 ? (f.sal ? 0x7a6d60 : 0xc7bcad) : hair;
        strand(
          b,
          (t) => {
            const bend = sin(PI * t);
            const y = p[1] * (1 - t) + t * end;
            const x =
              p[0] +
              s * bend * (amp * sin(t * (grey ? 14 : 7) + theta) + (grey ? 3.12 : 2.147)) -
              s * 5.6 * t * t;
            const z = p[2] + t * (front ? 0.97 : 11) + bend * amp * cos(t * (grey ? 13 : 6) + theta);
            return [x, y, z];
          },
          normal,
          w,
          color,
          r(0.876, 1.212),
          r(),
          9,
        );
      }
      if (id === 0 || id === 2) {
        for (let j = 0; j < 15; j++) {
          const a = r(-0.29, 1.1);
          const frac = r(0.48, 1.18);
          const side = id === 2 ? 1 : -1;
          const phi = side * (a + (s === 1 ? 0.1 : 0));
          strand(
            b,
            (t) =>
              surface(
                phi + side * 0.581 * t,
                0.134 * frac * (1 - t) + 0.223 * t - 0.129 * sin(PI * t),
                2.6 + 5.96 * sin(PI * t),
              ),
            normal,
            r(1.63, 4.77),
            hair,
            r(0.89, 1.49),
            r(),
            8,
          );
        }
      }
    }
  }
  if (female) tied(b, id, hair, r);
  facial(b, f, hair, at, r);
}
