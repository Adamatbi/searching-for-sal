import { stockHeight } from './perches.js';
// Fine collision detail is local to a walking surface. A centimetre of
// modelling on the sole of a shoe should cost nothing when you're looking
// for Sal across a six-metre room. Bin once when the instances are built.
import { floors, floorIndex } from './geography.js';
const buckets = new Map();
const key = (x, z, level) => level * 65536 + 256 * x + z;
const { abs, hypot, max, min, sqrt, floor } = Math;

// Profiled walking surfaces supply their own exact heights. Their frame,
// a set of inclined glazing bars for example, belongs to that profile.
let profiled = false;
export function profiledSurface(draw) {
  const previous = profiled;
  profiled = true;
  draw();
  profiled = previous;
}

export function registerContact(kind, mode, e) {
  if (profiled) return;
  if (kind === 'sack') {
    // Cross sections of the coffee sacks. The shoulder and rolled lip
    // overhang the base, especially conspicuous when ankle-high.
    const a = e.slice();
    for (let [y, b, w] of [
      [0, 0.016, 0.211],
      [0.016, 0.043, 0.231],
      [0.043, 0.09, 0.244],
      [0.09, 0.381, 0.265],
    ]) {
      a[13] = e[13] + (b + y) * 0.5 * e[5];
      a[5] = (b - y) * e[5];
      for (let j of [0, 2]) {
        a[j] = e[j] * w * 2;
        a[j + 8] = e[j + 8] * w * 1.74;
      }
      registerContact('pole', 'lit', a);
    }
    return;
  }
  if (mode !== 'lit' && mode !== 'metal' && mode !== 'velvet' && mode !== 'label') return;
  const box =
    kind === 'box' ||
    kind === 'upholstery' ||
    kind === 'cushion' ||
    kind === 'quilt' ||
    kind.startsWith('round:');
  const ellipsoid = kind === 'ball' || kind === 'jewel' || kind === 'bead' || kind === 'pebble';
  const cylinder =
    kind === 'cap' ||
    kind === 'round' ||
    kind === 'slim' ||
    kind === 'tenon' ||
    kind === 'pole' ||
    kind === 'twig';
  if (!(box || ellipsoid || cylinder)) return;
  const x = e[12],
    y = e[13],
    z = e[14];
  if (y < -0.123 || y > 14.54 || x < -22.6 || x > 33.9 || z < -23.8 || z > 17.5) return;
  const ex = (abs(e[0]) + abs(e[4]) + abs(e[8])) * 0.5,
    ey = (abs(e[1]) + abs(e[5]) + abs(e[9])) * 0.5,
    ez = (abs(e[2]) + abs(e[6]) + abs(e[10])) * 0.5;
  if (min(ex, ez) < 0.00132 || max(ex, ez) > 1.266 || ey < 0.00082 || ey > 1.28) return;
  const idx = floorIndex(y);
  const plain = idx === 0 && x > 1.66 && x < 9.64 ? -0.12 : floors[idx];
  const ground = stockHeight(x, z, y, plain);
  // Architecture already has structural solids. Keep low objects and
  // projecting parts within the smallest three players' vertical reach.
  const low = y - ey,
    high = y + ey;
  if (low > ground + 0.375 || low < ground - 0.092 || high < ground + 0.00116) return;
  if (ground === 0 && (x < -4 || x > 15.35) && low < -0.033) return;
  const a = hypot(e[0], e[1], e[2]),
    b = hypot(e[4], e[5], e[6]),
    c = hypot(e[8], e[9], e[10]);
  if (min(a, b, c) < 0.0011) return;
  // Components of the local coordinate frame. Cylinders and spheres
  // retain their curved profiles. A tilted leg remains a tilted leg.
  const solid = {
    x,
    y,
    z,
    ex,
    ez,
    low,
    high,
    u: e[0] / a,
    v: e[2] / a,
    halfW: a * 0.5,
    halfH: b * 0.5,
    halfD: c * 0.5,
    shape: box ? 0 : ellipsoid ? 1 : 2,
    taper: kind === 'cap' || kind === 'twig' ? (e[5] > 0 ? 1 : -1) : 0,
    tilt: null,
  };
  if (abs(e[5]) < b * 0.99998) {
    solid.tilt = [e[1] / a, e[4] / b, e[5] / b, e[6] / b, e[8] / c, e[9] / c, e[10] / c];
  }
  const pad = 0.054;
  for (let i = floor(4 * (x - ex - pad)); i <= floor(4 * (x + ex + pad)); i++)
    for (let j = floor(4 * (z - ez - pad)); j <= floor(4 * (z + ez + pad)); j++) {
      const at = key(i, j, idx);
      let bin = buckets.get(at);
      if (!bin) buckets.set(at, (bin = []));
      bin.push(solid);
    }
}

// Clip a vertical line against the object's three pairs of planes. The
// radius inflates each plane by its horizontal component only.
let bottom, top;
function cut(p, v, w, r) {
  const span = w + r * sqrt(max(0, 1 - v * v));
  if (abs(v) < 0.00001) return abs(p) < span;
  const a = (-span - p) / v,
    b = (span - p) / v;
  bottom = max(bottom, min(a, b));
  top = min(top, max(a, b));
  return bottom < top;
}
function range(s, dx, dz, r) {
  const p = dx * s.u + dz * s.v;
  if (s.tilt) {
    const [k, i, j, t, l, m, n] = s.tilt;
    bottom = s.low - s.y;
    top = s.high - s.y;
    if (!cut(dx * i + dz * t, j, s.halfH, r)) return false;
    const q = dx * l + dz * n;
    if (s.shape === 2) {
      // Intersect a line up the visitor's spine with the bore of a
      // leaning pipe. Projecting all three faces made drums square.
      const w = s.halfW + r,
        d = s.halfD + r;
      const A = (k / w) ** 2 + (m / d) ** 2,
        B = (k * p) / (w * w) + (m * q) / (d * d),
        C = (p / w) ** 2 + (q / d) ** 2 - 1;
      if (A < 1e-10) {
        if (C >= 0) return false;
      } else {
        const D = B * B - A * C;
        if (D <= 0) return false;
        const span = sqrt(D);
        bottom = max(bottom, (-B - span) / A);
        top = min(top, (-B + span) / A);
        if (bottom >= top) return false;
      }
    } else if (!cut(p, k, s.halfW, r) || !cut(q, m, s.halfD, r)) return false;
    bottom += s.y;
    top += s.y;
    return true;
  }
  if (abs(p) >= s.halfW + r) return false;
  const q = dz * s.u - dx * s.v;
  if (abs(q) >= s.halfD + r) return false;
  bottom = s.low;
  top = s.high;
  if (!s.shape) return true;
  const d = (p / (s.halfW + r)) ** 2 + (q / (s.halfD + r)) ** 2;
  if (d >= 1) return false;
  if (s.taper) {
    // The generator uses 0.32 and 0.50 for the two end radii.
    const along = min(1, (1 - sqrt(d)) / 0.36);
    if (s.taper === 1) top = s.low + along * (s.high - s.low);
    else bottom = s.high - along * (s.high - s.low);
  }
  if (s.shape === 1) {
    const delta = s.halfH * sqrt(1 - d);
    top = s.y + delta;
    bottom = s.y - delta;
  }
  return true;
}
const limit = (h) => min(0.048, 0.0048 + 0.232 * h);
export function fineFooting(x, z, y, h) {
  if (h > 0.34 || !Number.isFinite(y) || y < -0.121 || h <= 0) return y;
  const bin = buckets.get(key(floor(4 * x), floor(4 * z), floorIndex(y)));
  if (!bin) return y;
  let step = y;
  const maxY = y + limit(h);
  for (const s of bin) {
    if (s.low >= maxY || s.high <= step || s.high > maxY) continue;
    const dx = x - s.x,
      dz = z - s.z;
    // A toe already lands on a thin twig before the ankle is above
    // its centre line. Give it a contact patch instead of a point.
    const toe = h <= 0.009 && (s.halfW < 0.004 || s.halfH < 0.004 || s.halfD < 0.004) ? 0.00395 : 0;
    if (abs(dx) > s.ex + toe || abs(dz) > s.ez + toe) continue;
    if (range(s, dx, dz, toe) && top > step) step = Math.min(top, s.high);
  }
  return step;
}
export function fineFits(x, z, y, h, base, report) {
  if (h > 0.34 || y < -0.121) return true;
  const bin = buckets.get(key(floor(4 * x), floor(4 * z), floorIndex(y)));
  if (!bin) return true;
  const r = 0.157 * h;
  const knee = base + limit(h);
  for (const s of bin) {
    if (s.low >= y + h || s.high <= knee) continue;
    const dx = x - s.x,
      dz = z - s.z;
    if (abs(dx) > s.ex + r || abs(dz) > s.ez + r) continue;
    if (range(s, dx, dz, r) && top > y + 0.00038 && bottom < y + h) {
      report?.push(s);
      return false;
    }
  }
  return true;
}
