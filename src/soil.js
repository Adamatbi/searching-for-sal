// A Belgian block is split off a quarry face, then rounded by wheel wear.
// Keep four profiles of the same battered corner rather than a stage of boxes.
import * as T from 'three';
import { add, canvas, shapes, line, group, solid, pi } from './render.js';
import { loam } from './garden-height.js';
import { variation } from './street-trees.js';
const { sin, cos, max, abs } = Math;
const TAU = 2 * pi;
const rnd = variation(38011);
function shape(name, pos, uv, ix) {
  const g = (shapes[name] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function worn(name, n) {
  const p = [],
    uv = [],
    idx = [];
  const rim = [];
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.5) * TAU) / n;
    const m = rnd(0.895, 1) / max(abs(cos(a)), abs(sin(a)));
    rim.push([cos(a) * m * 0.5, sin(a) * m * 0.5, rnd(-0.033, 0.028)]);
  }
  // The top is a little flatter than the sides. Keep the water-polished lip.
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < n; j++) {
      const [u, v, h] = rim[j],
        m = [0.893, 1, 0.942, 0.79][k] * rnd(0.943, 1.042);
      p.push(u * m, [0, 0.216, 0.887, 0.978][k] + h, v * m);
      uv.push(0.5 + u * 0.89 * m, 0.5 + v * 0.89 * m);
      const i = k * n + j,
        t = k * n + ((j + 1) % n);
      if (k) idx.push(i - n, i, t, t, t - n, i - n);
      if (k === 3) idx.push(4 * n, t, i);
    }
  }
  p.push(0.048, 1.01, 0.033);
  uv.push(0.5, 0.5);
  shape(name, p, uv, idx);
}
function sedge() {
  // Ribbons narrow to a tip and hook back toward the soil. Indices are
  // shared along the arc so the specular line runs down the blade.
  const p = [],
    uv = [],
    ix = [];
  for (let j = 0; j < 8; j++) {
    const a = 2.4 * j + 1,
      x = sin(a),
      z = cos(a),
      h = rnd(0.027, 0.103),
      r = rnd(0.021, 0.069),
      drop = rnd(0.13, 0.61),
      half = rnd(0.001, 0.00252);
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        b = p.length / 3,
        m = half * (1 - t ** 3) * (0.8 + 0.2 * t),
        bend = a + t * 0.93,
        dx = r * (0.06 + 0.94 * t * t);
      for (const s of [-1, 1]) {
        p.push(
          dx * x + m * s * cos(bend),
          h * (t + drop * 4 * t * (1 - t) - drop * t) - 0.002,
          dx * z - m * s * sin(bend),
        );
        uv.push(0.5 + 0.5 * s, t);
      }
      if (i) ix.push(b - 2, b, b - 1, b - 1, b, b + 1);
    }
  }
  shape('sedge', p, uv, ix);
}
export function soilAssets() {
  const p = [],
    uv = [],
    ix = [],
    W = 32,
    H = 48;
  for (let i = 0; i <= H; i++)
    for (let j = 0; j <= W; j++) {
      const x = (j / W - 0.5) * 1.11,
        z = (i / H - 0.5) * 1.63,
        k = p.length / 3;
      p.push(x, loam(x, z), z);
      uv.push(j / W, 1 - i / H);
      if (i && j) ix.push(k - W - 2, k - 1, k, k - W - 2, k, k - W - 1);
    }
  shape('mulch', p, uv, ix);
  for (let n = 0; n < 3; n++) worn('sett' + n, 12 + 4 * n);
  sedge();
  canvas(
    'granite',
    256,
    144,
    (c, w, h) => {
      c.fillStyle = '#ccc5b8';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 12911; i++) {
        const k = rnd(0.2, i < 2000 ? 4.2 : 1.6);
        c.fillStyle = i % 3 ? (i % 5 ? '#62636f42' : '#19131387') : '#fff4e5bd';
        c.fillRect(rnd(0, w), rnd(0, h), k * 1.34, k);
      }
    },
    true,
  );
}
const fresh = [0x666531, 0x70732f, 0x3f5528, 0x637136, 0x487233, 0x989848];
function cushion(x, y, z, r, n) {
  for (let k = 0; k < n; k++) {
    const a = 2.4 * k,
      l = r * Math.sqrt(k / n) * 0.78;
    const size = r * rnd(0.17, 0.42);
    add(
      'seed',
      x + l * sin(a),
      y + rnd(-0.0015, 0.001),
      z + l * cos(a),
      size,
      size * rnd(0.49, 0.82),
      size * 0.86,
      fresh[k % 6],
      'humus',
      0,
      a,
      0,
      'petal',
    );
  }
}
function clover(x, z, s) {
  const y = loam(x, z) - 0.001;
  for (let i = 0; i < 5; i++) {
    const a = 2.4 * i,
      h = rnd(0.009, 0.042) * s,
      u = x + sin(a) * 0.024 * s,
      v = z + cos(a) * 0.025 * s;
    line(x, y, z, u, y + h, v, 0.00057 * s, 0x728432, 'rod');
    for (let j = 0; j < 3; j++) {
      const b = a + (TAU * j) / 3;
      add(
        'seed',
        u + 0.0054 * s * sin(b),
        y + h + 0.0015 * s,
        v + 0.0054 * s * cos(b),
        0.012 * s,
        0.00125 * s,
        0.013 * s,
        i % 3 ? 0x78af42 : 0x566f2a,
        'meadow',
        -0.268,
        b,
        0.06,
        'petal',
      );
    }
  }
}
// The drawn earth is the loam sampled on this grid and cut into
// triangles; anything that must sit on it (an ant, a grain) asks here.
export function mulchHeight(u, v) {
  const fx = Math.min(31.999, Math.max(0, (u / 1.11 + 0.5) * 32)),
    fz = Math.min(47.999, Math.max(0, (v / 1.63 + 0.5) * 48));
  const j = Math.floor(fx),
    i = Math.floor(fz),
    tx = fx - j,
    tz = fz - i;
  const at = (a, b) => loam((b / 32 - 0.5) * 1.11, (a / 48 - 0.5) * 1.63);
  const A = at(i, j),
    C = at(i + 1, j + 1);
  if (tz >= tx) return A + tz * (at(i + 1, j) - A) + tx * (C - at(i + 1, j));
  return A + tx * (at(i, j + 1) - A) + tz * (C - at(i, j + 1));
}
// What lies on each pit's earth, in the pit's own frame: [x, z, radius,
// top] for stones and moss, [x, z, X, Z, radius, y, Y] for fallen twigs.
export const bedLitter = [];
export function bed(i) {
  const rand = variation(249791 + i * 137);
  const lying = (bedLitter[i] = { stones: [], twigs: [] });
  // Unturned, so the earth drawn is the earth walked on.
  add('mulch', 0, 0, 0, 1, 1, 1, 0xffffff, 'humus', 0, 0);
  const tint = [0xe9ddca, 0xb6bcb6, 0x828392, 0x868997, 0xe7d6ce, 0xaba097, 0xefdbb7, 0xc5b6a9][i];
  const top = [0.066, 0.095, 0.062, 0.116, 0.083, 0.058, 0.071, 0.104][i];
  function sett(x, z, l, yaw, k) {
    const d = rand(0.081, 0.114),
      h = top * rand(0.7, 1.15);
    group(x, -0.004, z, yaw, () => {
      add(
        'sett' + (k % 3),
        0,
        0,
        0,
        l,
        h,
        d,
        tint,
        'granite',
        rand(-0.055, 0.055),
        rand(-0.048, 0.048),
        rand(-0.053, 0.053),
      );
      // A shallow mortar bed fills only the joint at the foot.
      add('box', 0, 0.008, 0, l + 0.018, 0.016, d * 0.714, 0x504c43, 'stone');
      solid(0, h * 0.48, 0, l * 0.97, h * 0.96, d * 0.99);
      if (k % 3 === 1) cushion(l * 0.428, 0.022, d * 0.351, rand(0.021, 0.046), 14);
    });
  }
  for (const hand of [-1, 1]) {
    // The city's drain gaps face the gutter. On the first pit two
    // missing blocks expose the washed-out bank along the snail trail.
    const n = i % 3 === 2 ? 8 : 7;
    for (let j = 0; j < n; j++) {
      const side = hand * 0.533,
        z = ((j + 0.5 - n * 0.5) * 1.514) / n;
      if (i === 0 && hand < 0 && (j >= 4 || j === 3)) continue;
      if ((((i + 1) * hand) % 3 === 1 && j === 1) || (i === 6 && hand < 0 && j === 2)) continue;
      sett(side, z, 1.54 / n, pi / 2, j + i);
    }
    for (let s of [-1, 1]) {
      const l = rand(0.244, 0.373);
      if (!i && s < 0) continue;
      sett((0.579 - l * 0.5) * s, 0.783 * hand, l, 0, i + 2 + s);
    }
  }
  for (let j = 0; j < 334; j++) {
    const x = rand(-0.637, 0.637),
      z = rand(-0.927, 0.927),
      y = loam(x, z);
    if (x * x + z * z < 0.072) continue;
    if (!i && ((x < -0.18 && z > 0.089 && z < 0.36) || abs(x + 0.387) < 0.116)) continue;
    if (i && abs(x) < 0.19 && abs(z) > 0.488) continue;
    const d = rand(0.0027, 0.016);
    if (j % 12 === 0 && y > 0.009) {
      const u = x + rand(-0.056, 0.082),
        v = z + rand(-0.062, 0.082);
      line(x, y + 0.002, z, u, loam(u, v) + 0.002, v, 0.0022, j % 5 ? 0x48281d : 0x906447, 'twig');
      lying.twigs.push([x, z, u, v, 0.0022, y + 0.002, loam(u, v) + 0.002]);
      if (j % 36 === 0) line(x, y + 0.001, z, x - 0.034, y + 0.006, z + 0.041, 0.00156, 0x7c5946, 'twig');
    }
    // Grit, wood chips, flaked plane bark and the occasional acorn cup.
    const chip = j % 3 === 0 && y > 0.003;
    lying.stones.push([x, z, (chip ? d * 2.6 : Math.max(d, d * 0.73)) * 0.5, y - 0.00026 + (chip ? d * 0.45 : d * 0.68) * 0.5]);
    add(
      'pebble',
      x,
      y - 0.00026,
      z,
      d,
      chip ? d * 0.45 : d * 0.68,
      chip ? d * 2.6 : d * 0.73,
      [0x684430, 0x403728, 0x95633c, 0x2a1610, 0xb78e55, 0x482d1e][j % 6],
      'white',
      rand(-0.21, 0.224),
      rand(-pi, pi),
    );
    if (j % 27 === 0 && abs(x) < 0.44 && abs(z) < 0.65) {
      if (j % 108 === 0) clover(x, z, rand(0.56, 1.07));
      else {
        const r = rand(0.023, 0.058);
        lying.stones.push([x, z, r * 0.8, y + r * 0.3]);
        cushion(x, y + 0.001, z, r, 18);
      }
    }
  }
}
export function slate(x, z, j) {
  const d = rnd(0.042, 0.078);
  const t = loam(x - 1.06, z + 0.84);
  const h = rnd(0.0032, 0.0062);
  const a = rnd(-0.46, 0.46);
  add(
    'sett' + (j % 3),
    x,
    t - 0.0016,
    z,
    d,
    h + 0.0012,
    rnd(0.038, 0.054),
    [0x8f979b, 0xbebdb6, 0x9c897a, 0x898684][j % 4],
    'granite',
    0.014,
    a,
    0.011,
  );
  // A recessed step supplies support inside the ragged perimeter.
  add('box', x, t + 0.33 * h, z, d * 0.83, h * 0.69, 0.032, 0x5e5345, 'stone', 0, a);
}
