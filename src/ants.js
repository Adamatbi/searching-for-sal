// Pavement ants (Tetramorium immigrans), about three millimetres long.
// Each nest is a hole in a joint of the flags or in the earth of a tree
// pit, ringed by the grains the workers carried up from below. One trail
// leaves it: along the joint to something dropped on the pavement, or
// across the pit, over the roots and up the trunk to the aphids, out of
// sight. The workers are simulated, not posed: they walk the trail both
// ways keeping to the right, stop and touch antennae when they meet,
// crowd the food, and go down the hole with what they carry. A scout or
// two wanders off the trail. Legs move in two tripods.
import * as T from 'three';
import { scene, material, shapes, add, solarTime, solids } from './render.js';
import { beds } from './garden-height.js';
import { elevation } from './geography.js';
import { variation } from './street-trees.js';
import { bedLitter, mulchHeight } from './soil.js';
import { lumpsNear } from './ground-life.js';

const { sin, cos, abs, min, max, hypot, sqrt, atan2, floor, PI } = Math;
const tau = 2 * PI;

// ---- One pool of moving instances for everything small that lives.
function batch(geometry, n, mode) {
  const mesh = new T.InstancedMesh(geometry, material('white', mode), n);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0, new T.Color());
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.name = 'small life / ' + mode;
  scene.add(mesh);
  const M = mesh.instanceMatrix.array,
    C = mesh.instanceColor.array;
  // Columns: the shape's x, y and z axes in the world, then its centre.
  function put(ax, ay, az, bx, by, bz, cx, cy, cz, px, py, pz, col) {
    const i = mesh.count;
    if (i === n) return;
    mesh.count++;
    const o = i * 16;
    M[o] = ax;
    M[o + 1] = ay;
    M[o + 2] = az;
    M[o + 3] = 0;
    M[o + 4] = bx;
    M[o + 5] = by;
    M[o + 6] = bz;
    M[o + 7] = 0;
    M[o + 8] = cx;
    M[o + 9] = cy;
    M[o + 10] = cz;
    M[o + 11] = 0;
    M[o + 12] = px;
    M[o + 13] = py;
    M[o + 14] = pz;
    M[o + 15] = 1;
    C[i * 3] = ((col >> 16) & 255) / 255;
    C[i * 3 + 1] = ((col >> 8) & 255) / 255;
    C[i * 3 + 2] = (col & 255) / 255;
  }
  return { mesh, put, n };
}
let pool = null;
export function smallPool() {
  if (pool) return pool;
  const sphere = new T.SphereGeometry(0.5, 9, 6);
  pool = {
    // A worker's cuticle is glossy: it catches the sky along every edge.
    body: batch(sphere, 1700, 'dew'),
    limb: batch(shapes.box, 4400, 'forager'),
    glass: batch(sphere, 700, 'petal'),
    thread: batch(shapes.box, 1500, 'petal'),
    wet: batch(new T.CylinderGeometry(0.5, 0.5, 1, 20), 90, 'dew'),
    begin() {
      for (const k of ['body', 'limb', 'glass', 'thread', 'wet']) pool[k].mesh.count = 0;
    },
    end() {
      for (const k of ['body', 'limb', 'glass', 'thread', 'wet']) {
        const m = pool[k].mesh;
        m.visible = m.count > 0;
        if (!m.count) continue;
        for (const b of [m.instanceMatrix, m.instanceColor]) {
          b.clearUpdateRanges();
          b.addUpdateRange(0, m.count * b.itemSize);
          b.needsUpdate = true;
        }
      }
    },
  };
  return pool;
}
// An ellipsoid or box with its axes along f, u, s.
export function blob(b, x, y, z, f, u, s, L, H, W, col) {
  b.put(f[0] * L, f[1] * L, f[2] * L, u[0] * H, u[1] * H, u[2] * H, s[0] * W, s[1] * W, s[2] * W, x, y, z, col);
}
// A rod from A to B, t thick, its flat side towards `up`.
export function rod(b, ax, ay, az, bx, by, bz, t, col, up) {
  let dx = bx - ax,
    dy = by - ay,
    dz = bz - az;
  const L = hypot(dx, dy, dz) || 1e-7;
  dx /= L;
  dy /= L;
  dz /= L;
  let k = up[0] * dx + up[1] * dy + up[2] * dz,
    ux = up[0] - dx * k,
    uy = up[1] - dy * k,
    uz = up[2] - dz * k,
    m = hypot(ux, uy, uz);
  if (m < 1e-4) {
    ux = -dz;
    uy = 0;
    uz = dx;
    m = hypot(ux, uz) || 1;
  }
  ux /= m;
  uy /= m;
  uz /= m;
  const cx = dy * uz - dz * uy,
    cy = dz * ux - dx * uz,
    cz = dx * uy - dy * ux;
  b.put(dx * L, dy * L, dz * L, ux * t, uy * t, uz * t, cx * t, cy * t, cz * t, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, col);
}

// ---- The trunks, exactly as street.js turns and bends the lathe.
const profile = [
  [0.334, 0.0],
  [0.303, 0.045],
  [0.293, 0.093],
  [0.29, 0.183],
  [0.232, 0.403],
  [0.203, 0.932],
  [0.202, 1.481],
  [0.215, 1.97],
  [0.161, 2.41],
  [0.15, 2.73],
  [0, 2.81],
];
function lathe(i, k) {
  const [r, y] = profile[i],
    phi = (k / 19) * tau;
  const x = r * sin(phi),
    z = r * cos(phi),
    a = atan2(x, z);
  const m = 1 + 0.079 * cos(a * 7 + y * 0.86) + 0.057 * sin(a * 4 - y * 1.75);
  return [x * m + 0.055 * sin(y * 1.9), y, z * m - 0.067 * sin(y * 1.1)];
}
function barkAt(phi, Y) {
  let i = 0;
  while (i < profile.length - 2 && profile[i + 1][1] < Y) i++;
  const ty = min(1, max(0, (Y - profile[i][1]) / (profile[i + 1][1] - profile[i][1])));
  const f = ((((phi / tau) % 1) + 1) % 1) * 19,
    k = floor(f),
    tk = f - k;
  const a = lathe(i, k),
    b = lathe(i, k + 1),
    c = lathe(i + 1, k),
    d = lathe(i + 1, k + 1);
  const out = [];
  for (let j = 0; j < 3; j++) out.push((a[j] * (1 - tk) + b[j] * tk) * (1 - ty) + (c[j] * (1 - tk) + d[j] * tk) * ty);
  return out;
}
function treeOf(i) {
  const [x, z, s] = beds[i];
  const rand = variation(16283 + i * 7634);
  const west = x < 5 && z < 0,
    lift = west ? (i === 0 ? 1.1 : 1.36) : 0;
  const spin = rand(-PI, PI),
    height = rand(0.946, 1.077) + 0.19 * lift;
  const roots = [];
  for (let j = 0; j < 11; j++) {
    const a = 2.4 * j + spin;
    if (i === 0 && sin(a) < -0.29) continue;
    const X = 0.465 * sin(a),
      heading = cos(a),
      short = i !== 0 && (i % 2 ? 1 : -1) * heading > 0.53 && abs(X) < 0.257,
      Z = (short ? 0.426 : 0.717) * heading,
      mx = X * 0.72,
      mz = Z * 0.702;
    roots.push([0, 0.376, 0, mx, 0.066, mz, 0.079], [mx, 0.08, mz, X, 0.008, Z, 0.046]);
    roots.push([mx, 0.073, mz, X * 0.806 + 0.058, 0.019, Z * 0.963, 0.028]);
  }
  return { x, z, s, spin, height, roots, angles: roots.map((r) => atan2(r[3], r[5])) };
}
// The top of a tapered rod lying from A to B, above the point (u, v).
function rodTop(r, u, v) {
  const [ax, ay, az, bx, by, bz, ra] = r;
  const dx = bx - ax,
    dz = bz - az,
    l2 = dx * dx + dz * dz;
  const t = min(1, max(0, ((u - ax) * dx + (v - az) * dz) / (l2 || 1)));
  const d = hypot(ax + dx * t - u, az + dz * t - v),
    rad = ra * (1 - 0.36 * t);
  if (d >= rad) return -1;
  const slope = sqrt(l2 + (by - ay) ** 2) / (sqrt(l2) || 1e-6);
  return ay + (by - ay) * t + sqrt(rad * rad - d * d) * slope;
}

// ---- Where the nests are.
const rnd = variation(70913);
let nests = null;
const cleared = new Set(),
  cell = (x, z) => floor(x * 100) * 65536 + floor(z * 100);
// Workers carry off anything small lying on their way.
export function onTrail(x, z) {
  return nests !== null && cleared.has(cell(x, z));
}
function clear(x, z, r) {
  for (let i = floor((x - r) * 100); i <= floor((x + r) * 100); i++)
    for (let j = floor((z - r) * 100); j <= floor((z + r) * 100); j++) cleared.add(i * 65536 + j);
}
// The nearest point of an obstacle to (x, z), and its radius there: a
// rock is [x, z, r], a root lying along the ground [ax, az, bx, bz, ra, rb].
function nearest(o, x, z) {
  if (o.length === 3) return o;
  const [ax, az, bx, bz, ra, rb] = o,
    dx = bx - ax,
    dz = bz - az,
    t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return [ax + dx * t, az + dz * t, ra + (rb - ra) * t];
}
// Bend a dense line of points round the obstacles, then ease it.
function bend(points, rocks) {
  for (let pass = 0; pass < 40; pass++) {
    for (let k = 1; k < points.length - 1; k++) {
      const p = points[k];
      for (const o of rocks) {
        const [x, z, r] = nearest(o, p[0], p[1]);
        const d = hypot(p[0] - x, p[1] - z),
          want = r + 0.0016;
        if (d < want && d > 1e-6) {
          p[0] = x + ((p[0] - x) * want) / d;
          p[1] = z + ((p[1] - z) * want) / d;
        }
      }
    }
    if (pass < 36)
      for (let k = 1; k < points.length - 1; k++) {
        const a = points[k - 1],
          b = points[k],
          c = points[k + 1];
        b[0] = 0.5 * b[0] + 0.25 * (a[0] + c[0]);
        b[1] = 0.5 * b[1] + 0.25 * (a[1] + c[1]);
      }
  }
  return points;
}
// What lies near a line on the ground and stands above it.
function rocksAlong(ax, az, bx, bz, ground) {
  const mx = (ax + bx) / 2,
    mz = (az + bz) / 2;
  return lumpsNear(mx, mz, hypot(bx - ax, bz - az) / 2 + 0.03)
    .filter(([x, z, r, top]) => top > ground(x, z) + 0.0012)
    .map(([x, z, r]) => [x, z, r]);
}
const clearOf = (points, rocks) =>
  points.every(([x, z]) =>
    rocks.every((o) => {
      const [u, v, r] = nearest(o, x, z);
      return hypot(x - u, z - v) > r + 0.0006;
    }),
  );
function line2(ax, az, bx, bz, wiggle, phase) {
  const n = max(2, floor(hypot(bx - ax, bz - az) / 0.002)),
    nx = -(bz - az),
    nz = bx - ax,
    l = hypot(nx, nz) || 1,
    out = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n,
      w = wiggle * sin(PI * t) * sin(t * 7.1 + phase);
    out.push([ax + (bx - ax) * t + (nx / l) * w, az + (bz - az) * t + (nz / l) * w]);
  }
  return out;
}
// Resample [x, y, z, nx, ny, nz] points to one a millimetre.
function trailOf(raw) {
  const len = [0];
  for (let k = 1; k < raw.length; k++)
    len.push(len[k - 1] + hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1], raw[k][2] - raw[k - 1][2]));
  const L = len.at(-1),
    n = floor(L / 0.001) + 1,
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const s = i * 0.001;
    while (k < raw.length - 2 && len[k + 1] < s) k++;
    const t = (s - len[k]) / (len[k + 1] - len[k] || 1);
    for (let j = 0; j < 3; j++) {
      P[i * 3 + j] = raw[k][j] + (raw[k + 1][j] - raw[k][j]) * t;
      N[i * 3 + j] = raw[k][j + 3] + (raw[k + 1][j + 3] - raw[k][j + 3]) * t;
    }
  }
  // Normals turn over a few millimetres where the earth meets the bark.
  const S = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = 0,
      y = 0,
      z = 0;
    for (let d = -4; d <= 4; d++) {
      const j = min(n - 1, max(0, i + d));
      x += N[j * 3];
      y += N[j * 3 + 1];
      z += N[j * 3 + 2];
    }
    const m = hypot(x, y, z) || 1;
    S[i * 3] = x / m;
    S[i * 3 + 1] = y / m;
    S[i * 3 + 2] = z / m;
  }
  return { P, N: S, L: (n - 1) * 0.001, n };
}
function normalAt(ground, x, z) {
  const e = 0.0015,
    gx = (ground(x + e, z) - ground(x - e, z)) / (2 * e),
    gz = (ground(x, z + e) - ground(x, z - e)) / (2 * e),
    m = hypot(gx, 1, gz);
  return [-gx / m, 1 / m, -gz / m];
}
function drape(points, ground) {
  return points.map(([x, z]) => [x, ground(x, z), z, ...normalAt(ground, x, z)]);
}
function pitNest(i) {
  const tree = treeOf(i),
    { x: bx, z: bz, s, spin, height, roots } = tree;
  const lying = bedLitter[i] ?? { stones: [], twigs: [] };
  const ground = (x, z) => {
    const u = (x - bx) / s,
      v = (z - bz) / s;
    let g = mulchHeight(u, v);
    for (const [sx, sz, sr, top] of lying.stones) {
      const d = hypot(u - sx, v - sz);
      if (d < sr) g = max(g, (top - g) * sqrt(1 - (d / sr) ** 2) + g);
    }
    for (const [ax, az, cx, cz, r, ay, cy] of lying.twigs) g = max(g, rodTop([ax, ay, az, cx, cy, cz, r / 0.64], u, v));
    return g * s;
  };
  // Choose the widest gap between buttress roots, clear of the plants
  // and the little worlds at the ends of each pit.
  const avoid = [
    [-0.344, 0.458],
    [0.335, -0.46],
    [-0.317, -0.364],
    [0, 0.664],
    [0, -0.664],
  ];
  const choices = [];
  for (let k = 0; k < 120; k++) {
    const a = (k / 120) * tau,
      hx = 0.44 * sin(a),
      hz = 0.68 * cos(a);
    if (i === 0 && hx < 0.15) continue;
    if (avoid.some(([x, z]) => hypot(hx - x, hz - z) < 0.16)) continue;
    let gap = 9;
    for (const r of tree.roots) gap = min(gap, abs(((a - atan2(r[3], r[5]) + 3 * PI) % tau) - PI));
    choices.push([gap + 0.25 * abs(cos(a)), a]);
  }
  choices.sort((p, q) => q[0] - p[0]);
  let hx, hz, jx, jz, phi, Y, flat;
  const stones = lying.stones.filter(([x, z, r]) => r > 0.0012 / s).map(([x, z, r]) => [bx + x * s, bz + z * s, r * s]);
  for (const [, angle] of choices) {
    hx = 0.44 * sin(angle);
    hz = 0.68 * cos(angle);
    // Walk in towards the trunk until the bark is reached.
    jx = hx;
    jz = hz;
    for (let k = 0; k < 400; k++) {
      const t = 1 - k / 400;
      const u = hx * t,
        v = hz * t,
        lx = u * cos(spin) - v * sin(spin),
        lz = u * sin(spin) + v * cos(spin);
      phi = atan2(lx, lz);
      Y = ground(bx + u * s, bz + v * s) / s / height;
      const b = barkAt(phi, Y);
      if (hypot(u, v) <= hypot(b[0], b[2]) + 0.002) break;
      jx = u;
      jz = v;
    }
    const ax = bx + hx * s,
      az = bz + hz * s,
      ex = bx + jx * s,
      ez = bz + jz * s;
    // Roots lying on the earth are gone round, not climbed: their bark
    // is too irregular to put feet on from here.
    const rootRocks = roots.map((r) => [bx + r[0] * s, bz + r[2] * s, bx + r[3] * s, bz + r[5] * s, r[6] * s, r[6] * s * 0.64]);
    const rocks = [...rootRocks, ...stones.filter(([x, z, r]) => hypot(x - (ax + ex) / 2, z - (az + ez) / 2) < hypot(ex - ax, ez - az) / 2 + r + 0.03), ...rocksAlong(ax, az, ex, ez, ground)];
    if (rocks.some((o) => {
      const [x, z, r] = nearest(o, ax, az);
      return hypot(x - ax, z - az) < r + 0.012;
    }))
      continue;
    flat = bend(line2(ax, az, ex, ez, 0.006, i), rocks);
    if (clearOf(flat.slice(0, -8), rocks)) break;
  }
  const raw = drape(flat, ground);
  // Up the bark, drifting a little round the trunk.
  const world = (p, y) => {
    const b = barkAt(p, y);
    return [bx + s * (b[0] * cos(spin) + b[2] * sin(spin)), s * y * height, bz + s * (-b[0] * sin(spin) + b[2] * cos(spin))];
  };
  const top = 0.85 / (s * height);
  for (let y = Y + 0.002; y < top; y += 0.003) {
    const p = phi + 0.05 * sin(y * 9 + i),
      a = world(p, y);
    // Outward from the trunk's own axis at this height.
    const ox = 0.055 * sin(y * 1.9),
      oz = -0.067 * sin(y * 1.1),
      cx = bx + s * (ox * cos(spin) + oz * sin(spin)),
      cz = bz + s * (-ox * sin(spin) + oz * cos(spin)),
      m = hypot(a[0] - cx, a[2] - cz) || 1,
      nx = (a[0] - cx) / m,
      nz = (a[2] - cz) / m;
    raw.push([a[0] + nx * 0.0003, a[1], a[2] + nz * 0.0003, nx, 0, nz]);
  }
  for (const [x, z] of flat) clear(x, z, 0.006);
  clear(bx + hx * s, bz + hz * s, 0.016);
  return {
    hole: [bx + hx * s, ground(bx + hx * s, bz + hz * s), bz + hz * s],
    trail: trailOf(raw),
    ground,
    pit: i,
    count: 70,
    soil: true,
    food: null,
    within: (x, z) => abs((x - bx) / s) < 0.5 && abs((z - bz) / s) < 0.75 && hypot((x - bx) / s, (z - bz) / s) > 0.36,
  };
}
function paved(x, z) {
  if (x > -3.62 && x < 1.36) return !beds.some(([bx, bz]) => abs(x - bx) < 0.64 && abs(z - bz) < 0.92) && !(abs(x + 1.2) < 1 && abs(z + 5.73) < 1);
  if (x > 9.92 && x < 15.05) return !beds.some(([bx, bz]) => abs(x - bx) < 0.64 && abs(z - bz) < 0.92);
  return false;
}
function blocked(x, z) {
  for (const b of solids)
    if (b.min.y < 0.12 && b.max.y > 0 && x > b.min.x - 0.012 && x < b.max.x + 0.012 && z > b.min.z - 0.012 && z < b.max.z + 0.012)
      return true;
  return false;
}
function pavementNest(x, z, k) {
  const dir = rnd() < 0.5 ? -1 : 1,
    length = rnd(0.13, 0.3),
    fx = x + dir * length,
    fz = z + rnd(-0.03, 0.03);
  for (let t = 0; t <= 1; t += 0.05) if (!paved(x + (fx - x) * t, z + (fz - z) * t) || blocked(x + (fx - x) * t, z + (fz - z) * t)) return null;
  const ground = (u, v) => elevation(u, v, 0);
  // A stone dropped near the middle of the line puts a bend in it.
  const t = rnd(0.35, 0.65),
    side = rnd() < 0.5 ? -1 : 1,
    rock = [x + (fx - x) * t, z + (fz - z) * t + side * rnd(0.0008, 0.0026), rnd(0.0028, 0.0042)];
  const food = { x: fx, z: fz, kind: k % 4, r: [0.0042, 0.006, 0.0095, 0.005][k % 4] };
  // The trail ends at the near edge of the food.
  const reach = 1 - (food.r + 0.0016) / hypot(fx - x, fz - z);
  const rocks = rocksAlong(x, z, fx, fz, ground);
  if (rocks.some(([u, v, r]) => hypot(u - x, v - z) < r + 0.015 || hypot(u - fx, v - fz) < r + 0.012)) return null;
  const flat = bend(line2(x, z, x + (fx - x) * reach, z + (fz - z) * reach, 0.004, k), [rock, ...rocks]);
  if (!clearOf(flat, [rock, ...rocks])) return null;
  // Stop at the near side of the food.
  for (const [u, v] of flat) clear(u, v, 0.006);
  clear(x, z, 0.016);
  clear(fx, fz, 0.016);
  return {
    hole: [x, ground(x, z), z],
    trail: trailOf(drape(flat, ground)),
    ground,
    rock,
    food,
    count: floor(length / 0.0105),
    soil: false,
    within: (u, v) => hypot(u - x, v - z) < 0.1 && paved(u, v),
  };
}
export function antNests() {
  if (nests) return nests;
  nests = [];
  for (let i = 0; i < beds.length; i++) nests.push(pitNest(i));
  let k = 0;
  for (let n = -12; n <= 8; n++) {
    const z = (n + 0.5) * 1.91;
    for (const [a, b] of [
      [-3.45, 1.2],
      [10.1, 14.9],
    ]) {
      if (rnd() > 0.5) continue;
      const x = rnd(a, b),
        jz = z + rnd(-0.004, 0.004);
      if (!paved(x, jz) || blocked(x, jz)) continue;
      const nest = pavementNest(x, jz, k++);
      if (nest) nests.push(nest);
    }
  }
  return nests;
}
// The grains carried up, the hole, the food and the stone. Static, so
// they are culled by size and cost nothing from a distance.
export function antSpoil() {
  const sand = [0xb9a68a, 0x9c8b72, 0xd8c9a8, 0x7e705d, 0xc4b08c],
    earth = [0x8a7258, 0xa48a68, 0x6c5a46, 0xb9a07c, 0x7a6450];
  for (const nest of antNests()) {
    const [x, y, z] = nest.hole,
      tones = nest.soil ? earth : sand;
    for (let k = 0; k < 190; k++) {
      const a = rnd(0, tau),
        r = 0.0024 + rnd() ** 0.8 * 0.0125,
        heap = 0.0026 * Math.exp(-(((r - 0.0068) / 0.0042) ** 2)),
        u = x + r * sin(a),
        v = z + r * cos(a),
        d = rnd(0.00035, 0.00095);
      add('pebble', u, nest.ground(u, v) + heap * rnd(0.2, 1) + d * 0.25, v, d * 1.2, d * 0.8, d, tones[k % 5], 'white', rnd(-1, 1), rnd(0, tau), 0);
    }
    // The mouth: dark, a little sunken, with a rim of damp grains.
    add('pebble', x, y + 0.00008, z, 0.0034, 0.0002, 0.0031, 0x0b0806, 'white', 0, rnd(0, tau), 0, 'petal');
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * tau,
        u = x + 0.0019 * sin(a),
        v = z + 0.0018 * cos(a);
      add('pebble', u, nest.ground(u, v) + 0.0002, v, 0.0008, 0.0005, 0.0007, nest.soil ? 0x251a12 : 0x5d5345, 'white', 0, a, 0);
    }
    // The lane is worn and the grains along it are the dry ones from below.
    const { P, n } = nest.trail;
    for (let i = 0; i < n; i += 3) {
      const x0 = P[i * 3],
        z0 = P[i * 3 + 2];
      if (abs(P[i * 3 + 1] - nest.ground(x0, z0)) > 0.002) break;
      const a = rnd(0, tau),
        r = rnd(0, 0.003),
        u = x0 + r * sin(a),
        v = z0 + r * cos(a),
        d = rnd(0.0003, 0.0007);
      add('pebble', u, nest.ground(u, v) + d * 0.3, v, d * 1.2, d * 0.7, d, tones[(i >> 1) % 5] | 0x202020, 'white', 0, a, 0);
    }
    if (nest.rock) {
      const [u, v, r] = nest.rock;
      add('pebble', u, nest.ground(u, v) + r * 0.3, v, r * 2.1, r * 1.2, r * 1.8, [0x7d7872, 0x9a8f80, 0x5f5a55][floor(rnd(0, 3))], 'white', rnd(-0.3, 0.3), rnd(0, tau), rnd(-0.3, 0.3));
    }
    const f = nest.food;
    if (!f) continue;
    const g = nest.ground(f.x, f.z);
    if (f.kind === 0) {
      // A crumb of a roll: crust on one side, open crumb on the other.
      for (let k = 0; k < 7; k++)
        add('pebble', f.x + rnd(-0.003, 0.003), g + 0.0012 + rnd(0, 0.0012), f.z + rnd(-0.003, 0.003), rnd(0.002, 0.0036), rnd(0.0016, 0.0026), rnd(0.002, 0.0034), k % 3 ? 0xeedcb4 : 0xb97a3c, 'white', rnd(-1, 1), rnd(0, tau), 0, 'petal');
    } else if (f.kind === 1) {
      // A housefly on its back, the wings still on.
      add('pebble', f.x, g + 0.0016, f.z, 0.0068, 0.0032, 0.0034, 0x1e1b19, 'white', 0, 0.4, 0, 'petal');
      add('pebble', f.x + 0.0042 * cos(0.4), g + 0.0018, f.z - 0.0042 * sin(0.4), 0.0026, 0.0024, 0.0031, 0x3a1414, 'white', 0, 0.4, 0, 'petal');
      for (const w of [-1, 1])
        add('box', f.x - 0.001, g + 0.0005, f.z + w * 0.0036, 0.0064, 0.00008, 0.0026, 0xc9cfd2, 'white', 0.08 * w, 0.4 + w * 0.35, 0, 'petal');
    } else if (f.kind === 2) {
      // Dried soda, still sticky.
      add('round', f.x, g + 0.00012, f.z, f.r * 2, 0.00024, f.r * 1.7, 0x6e2a0b, 'white', 0, rnd(0, tau), 0, 'dew');
    } else {
      // Millet from the pigeon feed.
      for (let k = 0; k < 9; k++)
        add('pebble', f.x + rnd(-0.004, 0.004), g + 0.0007, f.z + rnd(-0.004, 0.004), 0.0019, 0.0014, 0.0015, k % 4 ? 0xdcb75a : 0xb98d3c, 'white', 0, rnd(0, tau), 0, 'petal');
    }
  }
}

// ---- The workers.
const K = 0.00112; // a millimetre of the drawing, so the ant is 3.4 mm
// Tetramorium workers are brown, the gaster darkest and glossy, the legs
// and antennae paler: dark enough on the flags, light enough on earth.
const gasterTone = 0x3a2416,
  bodyTone = 0x6b3d22,
  legTone = 0x9a6a3e;
function workers(nest, seed) {
  const r = variation(seed);
  const ants = [];
  for (let k = 0; k < nest.count; k++) {
    const dir = k % 2 ? 1 : -1;
    ants.push({
      s: r(0, nest.trail.L),
      dir,
      v: r(0.0135, 0.019),
      wait: 0,
      at: 0,
      meet: 0,
      cool: 0,
      walked: r(0, 1),
      carry: dir < 0 && r() < 0.35 ? 1 + floor(r(0, 3)) : 0,
      full: dir < 0 && r() < 0.5,
      id: k,
      ring: r(0, tau),
    });
  }
  const scouts = [];
  for (let k = 0; k < 2; k++) {
    const a = r(0, tau),
      d = r(0.02, 0.06);
    scouts.push({ x: nest.hole[0] + d * sin(a), z: nest.hole[2] + d * cos(a), h: r(0, tau), walked: 0, id: 100 + k });
  }
  return { ants, scouts, r };
}
// Cargo: 1 a crumb, 2 a wing, 3 a seed or an aphid.
function cargoFor(nest, r) {
  if (!nest.food) return r() < 0.3 ? 2 : r() < 0.5 ? 3 : 0;
  return [1, 2, 0, 3][nest.food.kind];
}
const f = [0, 0, 0],
  u = [0, 0, 0],
  s = [0, 0, 0];
function frame(fx, fy, fz, nx, ny, nz) {
  let k = fx * nx + fy * ny + fz * nz;
  f[0] = fx - nx * k;
  f[1] = fy - ny * k;
  f[2] = fz - nz * k;
  let m = hypot(f[0], f[1], f[2]) || 1;
  f[0] /= m;
  f[1] /= m;
  f[2] /= m;
  u[0] = nx;
  u[1] = ny;
  u[2] = nz;
  s[0] = f[1] * u[2] - f[2] * u[1];
  s[1] = f[2] * u[0] - f[0] * u[2];
  s[2] = f[0] * u[1] - f[1] * u[0];
}
const at = (ox, oy, oz, a, h, w, sc) => [
  ox + (f[0] * a + u[0] * h + s[0] * w) * K * sc,
  oy + (f[1] * a + u[1] * h + s[1] * w) * K * sc,
  oz + (f[2] * a + u[2] * h + s[2] * w) * K * sc,
];
// Draw one worker standing at (ox, oy, oz) on the surface, facing f.
function worker(ox, oy, oz, walked, sc, legs, cargo, full, look, time, id) {
  const P = smallPool(),
    body = P.body,
    limb = P.limb;
  const stride = 1.25,
    phase = (walked / (stride * K)) % 1,
    bob = 0.03 * sin(phase * tau * 2),
    hb = 0.62 + bob;
  const part = (a, h, L, H, W, col) => {
    const [x, y, z] = at(ox, oy, oz, a, hb + h, 0, sc);
    blob(body, x, y, z, f, u, s, L * K * sc, H * K * sc, W * K * sc, col);
  };
  const g = full ? 1.32 : 1;
  part(-1.08 - (g - 1) * 0.4, 0.06, 1.08 * g, 0.66 * g, 0.86 * g, full ? 0x6a4a26 : gasterTone);
  part(-0.42, 0.04, 0.3, 0.32, 0.32, bodyTone);
  part(-0.17, 0.1, 0.24, 0.36, 0.24, bodyTone);
  part(0.3, 0.04, 0.9, 0.5, 0.5, bodyTone);
  part(1.0, 0.06, 0.74, 0.52, 0.68, 0x5c331c);
  if (cargo) {
    const [x, y, z] = at(ox, oy, oz, 1.75, hb + 0.25, 0, sc);
    if (cargo === 1) blob(body, x, y, z, f, u, s, 1.3 * K * sc, 1.0 * K * sc, 1.2 * K * sc, 0xe8d2a6);
    else if (cargo === 2) blob(limb, x, y + 0.6 * K * sc, z, f, u, s, 0.9 * K * sc, 0.05 * K * sc, 2.4 * K * sc, 0xbcc2c4);
    else blob(body, x, y, z, f, u, s, 1.3 * K * sc, 0.75 * K * sc, 0.75 * K * sc, 0xd9b44c);
  }
  if (!legs) return;
  for (const side of [-1, 1]) {
    for (let p = 0; p < 3; p++) {
      const inA = side < 0 === (p !== 1);
      let q = (phase + (inA ? 0 : 0.5)) % 1,
        off,
        lift = 0;
      if (q < 0.5) off = stride * (0.25 - q);
      else {
        q = (q - 0.5) * 2;
        off = stride * (-0.25 + 0.5 * q);
        lift = 0.32 * sin(PI * q);
      }
      const coxa = at(ox, oy, oz, [0.55, 0.3, 0.06][p], hb - 0.08, side * 0.2, sc);
      const foot = at(ox, oy, oz, [1.25, 0.2, -0.9][p] + off, lift, side * [0.95, 1.28, 1.15][p], sc);
      const knee = [
        coxa[0] + (foot[0] - coxa[0]) * 0.42 + (u[0] * 0.6 + s[0] * side * 0.12) * K * sc,
        coxa[1] + (foot[1] - coxa[1]) * 0.42 + (u[1] * 0.6 + s[1] * side * 0.12) * K * sc,
        coxa[2] + (foot[2] - coxa[2]) * 0.42 + (u[2] * 0.6 + s[2] * side * 0.12) * K * sc,
      ];
      rod(limb, ...coxa, ...knee, 0.1 * K * sc, legTone, u);
      rod(limb, ...knee, ...foot, 0.075 * K * sc, legTone, u);
    }
    // Antennae: an elbowed scape and a clubbed whip that taps the ground.
    const sweep = look ? look * side * 0.25 : 0.18 * sin(time * 9 + id * 1.7 + side);
    const root = at(ox, oy, oz, 1.2, hb + 0.18, side * 0.14, sc),
      elbow = at(ox, oy, oz, 1.6, hb + 0.52, side * 0.45, sc),
      tip = at(ox, oy, oz, 2.2 + (look ? 0.25 : 0), hb + (look ? 0.25 : -0.1 + 0.15 * sin(time * 6 + id)), side * (0.55 + sweep), sc);
    rod(limb, ...root, ...elbow, 0.07 * K * sc, legTone, u);
    rod(limb, ...elbow, ...tip, 0.06 * K * sc, legTone, u);
    blob(body, ...tip, f, u, s, 0.22 * K * sc, 0.14 * K * sc, 0.14 * K * sc, legTone);
    const jaw = at(ox, oy, oz, 1.42, hb - 0.08, side * (0.16 + 0.06 * sin(time * 5 + id)), sc);
    blob(limb, ...jaw, f, u, s, 0.3 * K * sc, 0.08 * K * sc, 0.12 * K * sc, 0x5a2f18);
  }
}
const live = new Map();
let lastClock = null;
export function antTraffic() {
  return (p, feet) => {
    const clock = solarTime.value,
      dt = lastClock === null ? 0 : min(0.1, max(0, clock - lastClock));
    lastClock = clock;
    const e = p.y - feet;
    if (e > 0.4 || feet < -0.2 || feet > 0.4 || !nests) return;
    const far = 0.7 + 1.6 * e,
      near = 0.26 + 0.6 * e;
    for (let index = 0; index < nests.length; index++) {
      const nest = nests[index];
      const [hx, , hz] = nest.hole;
      const reach = nest.soil ? 0.45 : nest.trail.L;
      if (hypot(hx - p.x, hz - p.z) > far + reach) continue;
      if (!live.has(index)) live.set(index, workers(nest, 5011 + index * 97));
      const crew = live.get(index),
        { P, N, L, n } = nest.trail,
        r = crew.r;
      // Walk, meet, wait.
      for (const a of crew.ants) {
        if (a.wait > 0) {
          a.wait -= dt;
          if (a.wait <= 0) {
            if (a.s >= L) {
              a.dir = -1;
              a.carry = r() < 0.7 ? cargoFor(nest, r) : 0;
              a.full = !a.carry && (nest.soil || nest.food.kind === 2);
            } else {
              a.dir = 1;
              a.carry = 0;
              a.full = false;
            }
          }
          continue;
        }
        if (a.meet > 0) {
          a.meet -= dt;
          continue;
        }
        a.cool -= dt;
        a.s += a.dir * a.v * dt;
        a.walked += a.v * dt;
        if (a.s >= L) {
          a.s = L;
          a.wait = r(0.8, 3.2);
        } else if (a.s <= 0) {
          a.s = 0;
          a.wait = r(0.6, 4);
        }
      }
      const list = crew.ants;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (a.cool > 0 || a.wait > 0 || a.meet > 0) continue;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (b.dir === a.dir || b.cool > 0 || b.wait > 0 || b.meet > 0) continue;
          if (abs(a.s - b.s) < 0.0021 && a.s > 0.01 && a.s < L - 0.01) {
            a.meet = b.meet = r(0.22, 0.5);
            a.cool = b.cool = r(1.2, 2.4);
            break;
          }
        }
      }
      // Draw.
      for (const a of list) {
        if (a.wait > 0 && a.s <= 0) continue;
        let s0 = a.s,
          i = min(n - 2, floor(s0 / 0.001)),
          t = s0 / 0.001 - i;
        if (a.wait > 0 && a.s >= L && nest.food) {
          // Round the food, facing in, working at it.
          const fd = nest.food,
            ang = a.ring + 0.3 * sin(clock * 0.7 + a.id),
            rr = fd.r + 0.0012,
            ox = fd.x + rr * sin(ang),
            oz = fd.z + rr * cos(ang),
            oy = nest.ground(ox, oz);
          const d = hypot(ox - p.x, oy - p.y, oz - p.z);
          if (d > far) continue;
          frame(-sin(ang), 0, -cos(ang), 0, 1, 0);
          worker(ox, oy, oz, a.walked + 0.0002 * sin(clock * 3 + a.id), min(1, (far - d) / 0.12), d < near, 0, false, 0, clock, a.id);
          continue;
        }
        const k3 = i * 3;
        let ox = P[k3] + (P[k3 + 3] - P[k3]) * t,
          oy = P[k3 + 1] + (P[k3 + 4] - P[k3 + 1]) * t,
          oz = P[k3 + 2] + (P[k3 + 5] - P[k3 + 2]) * t;
        const nx = N[k3],
          ny = N[k3 + 1],
          nz = N[k3 + 2];
        const j0 = max(0, i - 2) * 3,
          j1 = min(n - 1, i + 3) * 3;
        let tx = (P[j1] - P[j0]) * a.dir,
          ty = (P[j1 + 1] - P[j0 + 1]) * a.dir,
          tz = (P[j1 + 2] - P[j0 + 2]) * a.dir;
        frame(tx, ty, tz, nx, ny, nz);
        // Keep to the right, with a little weave; none at the mouth.
        const fade = min(1, s0 / 0.006, (L - s0) / 0.004 + (nest.soil ? 1 : 0)),
          w = (0.00075 + 0.00035 * sin(s0 * 260 + a.id)) * fade,
          turn = 0.09 * cos(s0 * 260 + a.id) * a.dir * fade;
        ox += s[0] * w;
        oy += s[1] * w;
        oz += s[2] * w;
        frame(f[0] + s[0] * turn, f[1] + s[1] * turn, f[2] + s[2] * turn, nx, ny, nz);
        let look = 0;
        if (a.meet > 0) {
          look = 1;
          frame(f[0] - s[0] * 0.35, f[1] - s[1] * 0.35, f[2] - s[2] * 0.35, nx, ny, nz);
        }
        // Into the hole nose first, or out of it head up.
        if (s0 < 0.0042) {
          const k = (0.0042 - s0) / 0.0042;
          ox -= nx * k * 0.0032;
          oy -= ny * k * 0.0032;
          oz -= nz * k * 0.0032;
          const tilt = k * 1.1 * (a.dir < 0 ? -1 : 1);
          // Tip the body itself; u stays the ground's normal.
          f[0] += u[0] * tilt * 0.6;
          f[1] += u[1] * tilt * 0.6;
          f[2] += u[2] * tilt * 0.6;
          const m = hypot(f[0], f[1], f[2]);
          f[0] /= m;
          f[1] /= m;
          f[2] /= m;
        }
        const d = hypot(ox - p.x, oy - p.y, oz - p.z);
        if (d > far) continue;
        worker(ox, oy, oz, a.walked, min(1, (far - d) / 0.12), d < near, a.carry, a.full, look, clock, a.id);
      }
      // Scouts: a slow random walk that keeps coming back to the nest.
      for (const sc of crew.scouts) {
        const go = max(0, sin(clock * 0.53 + sc.id) + 0.35);
        sc.h += dt * (1.9 * sin(clock * 1.3 + sc.id) + 1.2 * sin(clock * 2.9 + 2 * sc.id));
        const step = 0.012 * go * dt;
        let nx = sc.x + sin(sc.h) * step,
          nz = sc.z + cos(sc.h) * step;
        if (!nest.within(nx, nz) || hypot(nx - hx, nz - hz) > 0.09) {
          sc.h = atan2(hx - sc.x, hz - sc.z) + 0.6 * sin(sc.id + clock);
          nx = sc.x;
          nz = sc.z;
        }
        sc.walked += hypot(nx - sc.x, nz - sc.z);
        sc.x = nx;
        sc.z = nz;
        const oy = nest.ground(sc.x, sc.z),
          d = hypot(sc.x - p.x, oy - p.y, sc.z - p.z);
        if (d > far) continue;
        const nrm = normalAt(nest.ground, sc.x, sc.z);
        frame(sin(sc.h), 0, cos(sc.h), ...nrm);
        worker(sc.x, oy, sc.z, sc.walked, min(1, (far - d) / 0.12), d < near, 0, false, 0, clock, sc.id);
      }
    }
  };
}
