// Under a dry fallen leaf, at eight millimetres. The blade keeps the
// pavement damp beneath it: a film of water on the stone, drops hanging
// from the ribs, white fungal threads fanning out over the wet patch. In
// the film, the animals of the water between grains: tardigrades half a
// millimetre long walking slowly on eight stub legs, a nematode thrashing
// in place, a bdelloid rotifer anchored by its foot with its two wheels of
// cilia turning. On the damp stone: grey springtails, which flick
// themselves away on their tails when something comes close, and
// oribatid mites like dark beads, with a pale predatory mite running
// among them. Everything is at its real size, made fresh each frame for
// the one or two leaves nearest the eye.
import { solarTime } from './render.js';
import { beds } from './garden-height.js';
import { smallPool, blob, rod } from './ants.js';
import { fallenLeaves, leafRise } from './leaf-litter.js';

const { sin, cos, abs, min, max, hypot, sqrt, floor, PI } = Math;
const tau = 2 * PI,
  up = [0, 1, 0];

// A small hash for everything that must stay the same between frames.
function hash(n) {
  n = (n ^ 61) ^ (n >>> 16);
  n = Math.imul(n, 9);
  n ^= n >>> 4;
  n = Math.imul(n, 0x27d4eb2d);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}
const seeded = (s) => {
  let i = 0;
  return (a = 0, b = 1) => a + (b - a) * hash(s * 7919 + i++ * 104729 + 13);
};

let grid = null;
const cell = (x, z) => floor(x * 2) * 4096 + floor(z * 2);
function leafGrid() {
  grid = new Map();
  fallenLeaves.forEach((l, i) => {
    const [x, y, z, k, lift, , , , damp] = l;
    if (damp || lift < 0.009 || k < 0.09) return;
    if (beds.some(([bx, bz, s]) => abs(x - bx) < 0.62 && abs(z - bz) < 0.86 * s)) return;
    const c = cell(x, z);
    if (!grid.has(c)) grid.set(c, []);
    grid.get(c).push(i);
  });
}
// A leaf's own square to the street, and back.
function toWorld(l, lx, lz) {
  const [x, , z, k, , a] = l;
  return [x + k * (cos(a) * lx + sin(a) * lz), z + k * (-sin(a) * lx + cos(a) * lz)];
}
function toLeaf(l, X, Z) {
  const [x, , z, k, , a] = l,
    dx = X - x,
    dz = Z - z;
  return [(cos(a) * dx - sin(a) * dz) / k, (sin(a) * dx + cos(a) * dz) / k];
}
function roof(l, lx, lz) {
  const r = leafRise(l[6], l[7], lx, lz);
  return r < 0 ? -1 : l[4] * r;
}

// Where each leaf's tenants live, worked out once per leaf.
const homes = new Map();
function homesOf(i) {
  if (homes.has(i)) return homes.get(i);
  const l = fallenLeaves[i],
    r = seeded(i + 1),
    spots = [];
  for (let n = 0; n < 400 && spots.length < 40; n++) {
    const lx = r(-0.4, 0.4),
      lz = r(-0.4, 0.3),
      h = roof(l, lx, lz);
    if (h > 0.0045) spots.push([lx, lz, h]);
  }
  spots.sort((p, q) => q[2] - p[2]);
  const h = { spots, r, springs: [] };
  if (spots.length < 6) h.spots = [];
  homes.set(i, h);
  return h;
}

// ---- The animals. Sizes in metres, real ones.
function tardigrade(b, x, y, z, a, t, col) {
  // Five rounded segments, the head blunt, four pairs of stub legs
  // stepping in a slow wave from back to front.
  const f = [sin(a), 0, cos(a)],
    s = [cos(a), 0, -sin(a)],
    L = 0.00042;
  for (let j = 0; j < 5; j++) {
    const u = (j - 2) * L * 0.2,
      w = L * (j === 0 || j === 4 ? 0.22 : 0.3);
    blob(b.glass, x + f[0] * u, y + w * 0.4, z + f[2] * u, f, up, s, L * 0.3, w * 0.8, w, col);
  }
  for (let p = 0; p < 4; p++) {
    const along = (p - 1.6) * L * 0.21,
      phase = t * 2.2 - p * 0.9;
    for (const side of [-1, 1]) {
      const swing = sin(phase + (side > 0 ? PI : 0)) * L * 0.06,
        lift = max(0, cos(phase + (side > 0 ? PI : 0))) * L * 0.03;
      const ax = x + f[0] * along + s[0] * side * L * 0.11,
        az = z + f[2] * along + s[2] * side * L * 0.11;
      const back = p === 3 ? -L * 0.08 : swing;
      rod(b.limb, ax, y + L * 0.1, az, ax + s[0] * side * L * 0.1 + f[0] * back, y + lift, az + s[2] * side * L * 0.1 + f[2] * back, L * 0.06, col, up);
    }
  }
}
function springtail(b, x, y, z, a, tumble, col) {
  const f = [sin(a) * cos(tumble), sin(tumble), cos(a) * cos(tumble)],
    s = [cos(a), 0, -sin(a)],
    u = [-sin(a) * sin(tumble), cos(tumble), -cos(a) * sin(tumble)],
    L = 0.0014,
    at = (k, h = 0.00022) => [x + f[0] * k * L + u[0] * h, y + f[1] * k * L + u[1] * h, z + f[2] * k * L + u[2] * h];
  const segs = [
    [0.42, 0.2, 0.26],
    [0.2, 0.26, 0.27],
    [0, 0.26, 0.28],
    [-0.22, 0.28, 0.3],
    [-0.42, 0.22, 0.24],
  ];
  for (const [k, l, w] of segs) {
    const [px, py, pz] = at(k);
    blob(b.body, px, py, pz, f, u, s, l * L, w * L * 0.8, w * L, col);
  }
  const [hx, hy, hz] = at(0.5, 0.00026);
  for (const side of [-1, 1]) {
    const mx = hx + (f[0] * 0.25 + s[0] * side * 0.12) * L,
      my = hy + 0.00018,
      mz = hz + (f[2] * 0.25 + s[2] * side * 0.12) * L;
    rod(b.limb, hx, hy, hz, mx, my, mz, 0.00004, col, up);
    rod(b.limb, mx, my, mz, mx + (f[0] * 0.18 + s[0] * side * 0.14) * L, my - 0.00004, mz + (f[2] * 0.18 + s[2] * side * 0.14) * L, 0.000035, col, up);
    for (let p = 0; p < 3; p++) {
      const [lx, ly, lz] = at(0.25 - p * 0.2, 0.0001);
      rod(b.limb, lx, ly, lz, lx + s[0] * side * 0.2 * L + f[0] * (0.08 - p * 0.08) * L, ly - 0.00012, lz + s[2] * side * 0.2 * L + f[2] * (0.08 - p * 0.08) * L, 0.00004, col, up);
    }
  }
}
function mite(b, x, y, z, a, t, L, col, legCol) {
  const f = [sin(a), 0, cos(a)],
    s = [cos(a), 0, -sin(a)];
  blob(b.body, x, y + L * 0.32, z, f, up, s, L, L * 0.62, L * 0.82, col);
  blob(b.body, x + f[0] * L * 0.48, y + L * 0.26, z + f[2] * L * 0.48, f, up, s, L * 0.34, L * 0.3, L * 0.3, col);
  for (let p = 0; p < 4; p++) {
    const along = (0.32 - p * 0.18) * L,
      phase = t * 9 + p * 1.6;
    for (const side of [-1, 1]) {
      const sw = sin(phase + (side > 0 ? PI : 0)) * L * 0.12,
        ax = x + f[0] * along + s[0] * side * L * 0.3,
        az = z + f[2] * along + s[2] * side * L * 0.3,
        reachF = (p < 2 ? 0.35 : -0.3) * L + sw,
        mx = ax + s[0] * side * L * 0.32 + f[0] * reachF * 0.6,
        mz = az + s[2] * side * L * 0.32 + f[2] * reachF * 0.6;
      rod(b.limb, ax, y + L * 0.3, az, mx, y + L * 0.42, mz, L * 0.06, legCol, up);
      rod(b.limb, mx, y + L * 0.42, mz, mx + s[0] * side * L * 0.22 + f[0] * reachF * 0.5, y, mz + s[2] * side * L * 0.22 + f[2] * reachF * 0.5, L * 0.05, legCol, up);
    }
  }
}
function nematode(b, x, y, z, a, t) {
  // A travelling wave along a translucent thread, nearly a millimetre
  // long, getting nowhere in a film too thin to swim in.
  const n = 14,
    L = 0.0009,
    pts = [];
  for (let j = 0; j <= n; j++) {
    const u = j / n - 0.5,
      w = sin(u * 9 - t * 6) * L * 0.09;
    pts.push([x + sin(a) * u * L + cos(a) * w, z + cos(a) * u * L - sin(a) * w]);
  }
  for (let j = 0; j < n; j++) {
    const th = 0.000028 * (1 - abs(j / n - 0.5) * 1.1);
    rod(b.thread, pts[j][0], y + 0.00002, pts[j][1], pts[j + 1][0], y + 0.00002, pts[j + 1][1], th, 0xe8e4d6, up);
  }
}
function rotifer(b, x, y, z, a, t) {
  // A bdelloid: foot glued to the stone, the body a telescope leaning
  // into the film, at its head two discs of cilia beating in waves that
  // look like turning wheels.
  const lean = 0.55 + 0.12 * sin(t * 0.7),
    f = [sin(a) * cos(lean), sin(lean), cos(a) * cos(lean)],
    s = [cos(a), 0, -sin(a)],
    u = [-sin(a) * sin(lean), cos(lean), -cos(a) * sin(lean)],
    L = 0.0003;
  for (let j = 0; j < 5; j++) {
    const k = j * 0.22 * L,
      w = L * (0.12 + 0.05 * sin((j / 4) * PI) + j * 0.012);
    blob(b.glass, x + f[0] * k, y + f[1] * k + w * 0.5, z + f[2] * k, f, u, s, L * 0.3, w, w, 0xe9dcc0);
  }
  const hx = x + f[0] * L * 1.0,
    hy = y + f[1] * L * 1.0 + L * 0.1,
    hz = z + f[2] * L * 1.0;
  for (const side of [-1, 1]) {
    const cx = hx + s[0] * side * L * 0.1,
      cy = hy,
      cz = hz + s[2] * side * L * 0.1;
    for (let c = 0; c < 10; c++) {
      const ph = (c / 10) * tau + t * 14 * side,
        rx = cx + (s[0] * cos(ph) + u[0] * sin(ph)) * L * 0.09,
        ry = cy + (s[1] * cos(ph) + u[1] * sin(ph)) * L * 0.09,
        rz = cz + (s[2] * cos(ph) + u[2] * sin(ph)) * L * 0.09;
      rod(b.thread, rx, ry, rz, rx + f[0] * L * 0.07, ry + f[1] * L * 0.07, rz + f[2] * L * 0.07, L * 0.012, 0xf4f0e6, up);
    }
  }
}

// ---- One leaf's world, drawn.
function underOne(b, i, eye, clock) {
  const l = fallenLeaves[i],
    ground = l[1] - 0.00029,
    H = homesOf(i),
    { spots } = H;
  if (!spots.length) return;
  const r = seeded(i * 31 + 7),
    W = (s) => {
      const [X, Z] = toWorld(l, s[0], s[1]);
      return [X, Z];
    };
  // Water under the highest part, where it stays longest.
  const pools = spots.slice(0, 4).map((s, j) => {
    const [X, Z] = W(s),
      R = l[3] * r(0.03, 0.06) * (j ? 0.7 : 1);
    b.wet.put(R, 0, 0, 0, 0.00008, 0, 0, 0, R, X, ground + 0.00004, Z, 0x3a3631);
    return [X, Z, R];
  });
  // Drops on the underside, along the creases.
  for (let j = 0; j < 14; j++) {
    const s = spots[floor(r(0, spots.length))],
      lx = s[0] + r(-0.03, 0.03),
      lz = s[1] + r(-0.03, 0.03),
      h = roof(l, lx, lz);
    if (h < 0.003) continue;
    const [X, Z] = toWorld(l, lx, lz),
      d = r(0.0006, 0.0016);
    b.drop.put(d, 0, 0, 0, d * 0.82, 0, 0, 0, d, X, ground + h - d * 0.45, Z, 0xdfe6ea);
  }
  // Fungal threads fanning from where a crumb of leaf has rotted.
  for (let fan = 0; fan < 2; fan++) {
    const [ox, oz] = W(spots[floor(r(0, min(10, spots.length)))]);
    for (let k = 0; k < 9; k++) {
      let x = ox,
        z = oz,
        a = (k / 9) * tau + r(-0.3, 0.3);
      for (let j = 0; j < 7; j++) {
        const step = r(0.002, 0.0034),
          nx = x + sin(a) * step,
          nz = z + cos(a) * step;
        rod(b.thread, x, ground + 0.00003, z, nx, ground + 0.00003, nz, 0.000028, 0xefece2, up);
        if (j > 1 && r() < 0.35) {
          const ba = a + (r() < 0.5 ? -0.6 : 0.6);
          rod(b.thread, nx, ground + 0.00003, nz, nx + sin(ba) * step * 0.8, ground + 0.00003, nz + cos(ba) * step * 0.8, 0.000022, 0xefece2, up);
        }
        x = nx;
        z = nz;
        a += r(-0.35, 0.35);
      }
    }
  }
  // Tardigrades, a nematode and a rotifer in the film.
  pools.forEach(([X, Z, R], j) => {
    const n = j === 0 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const orbit = R * r(0.25, 0.6),
        speed = 0.00012 / orbit,
        a0 = r(0, tau),
        a = a0 + clock * speed * (k % 2 ? 1 : -1);
      const x = X + orbit * sin(a),
        z = Z + orbit * cos(a);
      tardigrade(b, x, ground + 0.00008, z, a + (k % 2 ? PI / 2 : -PI / 2), clock, j ? 0xdcc08e : 0xcfa872);
    }
    if (j === 1) nematode(b, X + R * 0.3, ground + 0.00008, Z - R * 0.2, r(0, tau), clock);
    if (j === 2 || (j === 0 && pools.length < 3)) rotifer(b, X - R * 0.35, ground + 0.00008, Z + R * 0.25, r(0, tau), clock);
  });
  // Oribatid mites, slow dark beads, and one pale hunter that runs.
  for (let k = 0; k < 4; k++) {
    const s = spots[floor(r(0, spots.length))],
      [X, Z] = W(s),
      hunter = k === 3,
      orbit = hunter ? 0.006 : 0.0025,
      speed = (hunter ? 0.0016 : 0.00025) / orbit,
      a = r(0, tau) + clock * speed + (hunter ? 0.6 * sin(clock * 1.7) : 0);
    mite(b, X + orbit * sin(a), ground + 0.00006, Z + orbit * cos(a), a + PI / 2, clock * (hunter ? 3 : 0.6), hunter ? 0.0004 : 0.00055, hunter ? 0xd2ac80 : 0x3b2418, hunter ? 0xe0c29c : 0x5a3a24);
  }
  // Springtails, which go off like sparks when the eye comes near.
  for (let k = 0; k < 5; k++) {
    const s = spots[floor(r(0, spots.length))],
      heading = r(0, tau);
    if (!H.springs[k]) {
      const [X, Z] = W(s);
      H.springs[k] = { x: X, z: Z, a: heading, t0: -1, from: null, to: null, rest: 0 };
    }
    const sp = H.springs[k],
      near = hypot(eye.x - sp.x, eye.z - sp.z) < 0.014 && eye.y - ground < 0.03;
    if (sp.t0 < 0 && near && clock > sp.rest) {
      const a = hash(floor(clock * 10) * 3 + k) * tau,
        d = 0.03 + 0.05 * hash(floor(clock * 10) + k);
      sp.t0 = clock;
      sp.from = [sp.x, sp.z];
      sp.to = [sp.x + sin(a) * d, sp.z + cos(a) * d];
    }
    let x = sp.x,
      z = sp.z,
      y = ground + 0.00006,
      tumble = 0;
    if (sp.t0 >= 0) {
      const u = (clock - sp.t0) / 0.28;
      if (u >= 1 || u < 0) {
        [sp.x, sp.z] = sp.to;
        sp.t0 = -1;
        sp.rest = clock + 0.5;
        x = sp.x;
        z = sp.z;
      } else {
        x = sp.from[0] + (sp.to[0] - sp.from[0]) * u;
        z = sp.from[1] + (sp.to[1] - sp.from[1]) * u;
        y += 4 * u * (1 - u) * 0.018;
        tumble = u * tau * 3;
      }
    }
    // Under the leaf a springtail keeps to the damp; if it lands out in
    // the open it is drawn there until the eye has gone.
    springtail(b, x, y, z, sp.a + sin(clock * 0.3 + k) * 0.4, tumble, k % 2 ? 0x6d7480 : 0x8a8f96);
  }
}

export function underLeaves(eye, feet) {
  if (eye.y - feet > 0.03) return;
  if (!grid) leafGrid();
  const near = [];
  for (let i = floor(eye.x * 2) - 1; i <= floor(eye.x * 2) + 1; i++)
    for (let j = floor(eye.z * 2) - 1; j <= floor(eye.z * 2) + 1; j++)
      for (const n of grid.get(i * 4096 + j) ?? []) {
        const l = fallenLeaves[n],
          d = hypot(l[0] - eye.x, l[2] - eye.z);
        if (d < l[3] * 0.6 + 0.12) near.push([d, n]);
      }
  near.sort((p, q) => p[0] - q[0]);
  const b = smallPool(),
    clock = solarTime.value;
  for (const [, n] of near.slice(0, 2)) underOne(b, n, eye, clock);
}
