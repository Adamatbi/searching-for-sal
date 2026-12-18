// The railway at Tiny Town, 45 Hudson. One line round the whole shop: along
// the front glass on the floor, up a spiral in the right-hand window, across
// the window head, along the west wall and the back wall on the shelf tops,
// down a second spiral behind the Ferris wheel, and back along the floor
// past the table. A train runs it all day and stands at two stations. A
// visitor of 7 cm or 8 mm can board it and be carried round.
//
// Everything is built in the shop's own frame (x along the street, z into
// the shop is negative). World x = 15.35 - z, world z = 12 + x.
import * as T from 'three';
import { add, box, pole, line, ball, solid, animateParts, capture, tintPart } from './render.js';
import { mover, worked } from './works.js';

const { sin, cos, atan2, hypot, abs, min, max, sqrt, PI: pi } = Math;
const F = 0.018, // rail top on the floor
  H = 2.86; // rail top on the shelves
const steel = 0x8f969c,
  tie = 0x4e3423,
  plank = 0x6f4b2f,
  iron = 0x2b2a28,
  brass = 0xc8a050;

// ---------------------------------------------------------------- the line
const X = [],
  Y = [],
  Z = [],
  S = [0];
function put(x, y, z) {
  const n = X.length;
  if (n) S.push(S[n - 1] + hypot(x - X[n - 1], y - Y[n - 1], z - Z[n - 1]));
  X.push(x);
  Y.push(y);
  Z.push(z);
}
function run(fn, length) {
  const n = max(1, Math.ceil(length / 0.01));
  for (let i = 1; i <= n; i++) put(...fn(i / n));
}
function to(x, y, z) {
  const a = X.at(-1),
    b = Y.at(-1),
    c = Z.at(-1);
  run((t) => [a + (x - a) * t, b + (y - b) * t, c + (z - c) * t], hypot(x - a, y - b, z - c));
}
function arc(cx, cz, r, a0, a1, y1) {
  const y0 = Y.at(-1);
  run((t) => {
    const a = a0 + (a1 - a0) * t;
    return [cx + r * cos(a), y0 + (y1 - y0) * t, cz + r * sin(a)];
  }, hypot(r * abs(a1 - a0), y1 - y0));
}
// Marks along the line, by name, for building and for stopping.
const mark = {};
const here = (name) => (mark[name] = S.at(-1));
put(-3.95, F, -0.5);
to(-1.75, F, -0.5);
here('halt');
to(1.6, F, -0.5);
here('upBottom');
arc(1.6, -1.0, 0.5, pi / 2, -11 * pi, H); // the up spiral, 5¾ turns
here('upTop');
arc(0.32, -1.0, 0.78, 0, pi / 2, H);
to(-4.38, H, -0.22);
arc(-4.38, -0.62, 0.4, pi / 2, pi, H);
to(-4.78, H, -6.28);
here('shelf');
to(-4.78, H, -7.32);
arc(-4.38, -7.32, 0.4, pi, 1.5 * pi, H);
to(-0.02, H, -7.72);
here('downTop');
arc(-0.02, -7.38, 0.34, -pi / 2, 14 * pi, F); // the down spiral, 7¼ turns
here('downBottom');
to(0.32, F, -4.6);
arc(-0.13, -4.6, 0.45, 0, pi / 2, F);
here('bridge');
to(-3.95, F, -4.15);
arc(-3.95, -3.7, 0.45, -pi / 2, -pi, F);
here('tunnelIn');
to(-4.4, F, -0.95);
here('tunnelOut');
arc(-3.95, -0.95, 0.45, pi, pi / 2, F);
const L = S.at(-1);

function index(s) {
  s = ((s % L) + L) % L;
  let a = 0,
    b = S.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (S[m] <= s) a = m;
    else b = m;
  }
  const t = (s - S[a]) / (S[b] - S[a] || 1);
  return [a, b, t];
}
function at(s, out = [0, 0, 0]) {
  const [a, b, t] = index(s);
  out[0] = X[a] + (X[b] - X[a]) * t;
  out[1] = Y[a] + (Y[b] - Y[a]) * t;
  out[2] = Z[a] + (Z[b] - Z[a]) * t;
  return out;
}
const p0 = [0, 0, 0],
  p1 = [0, 0, 0];
// Heading (yaw about y, the turn of a piece built along +x) and grade at s.
function frame(s, ds = 0.05) {
  at(s - ds, p0);
  at(s + ds, p1);
  const dx = p1[0] - p0[0],
    dy = p1[1] - p0[1],
    dz = p1[2] - p0[2];
  return [atan2(-dz, dx), atan2(dy, hypot(dx, dz))];
}

// ---------------------------------------------------------------- the track
function track() {
  const q = [0, 0, 0];
  // Sleepers every 6 cm, on a plank wherever the line is off the floor.
  for (let s = 0.03; s < L; s += 0.06) {
    at(s, q);
    const [yaw, grade] = frame(s);
    const high = q[1] > 0.05;
    box(q[0], q[1] - 0.015, q[2], 0.022, 0.006, 0.15, tie, 'wood', yaw, 0, grade);
    if (high) box(q[0], q[1] - 0.027, q[2], 0.064, 0.018, 0.2, plank, 'wood', yaw, 0, grade);
  }
  // Two rails, laid in 12 cm lengths so they follow the spirals.
  const a = [0, 0, 0],
    b = [0, 0, 0];
  for (let s = 0; s < L - 0.01; s += 0.12) {
    const e = min(L, s + 0.12);
    at(s, a);
    at(e, b);
    const [yaw] = frame((s + e) / 2);
    const lx = sin(yaw) * 0.045,
      lz = cos(yaw) * 0.045;
    for (const k of [-1, 1])
      line(a[0] + k * lx, a[1] - 0.006, a[2] + k * lz, b[0] + k * lx, b[1] - 0.006, b[2] + k * lz, 0.0042, steel, 'box', 'white', 'alloy');
  }
  // Iron brackets under the plank along the walls where no shelf carries it.
  const bracket = (x, z, dx, dz) => {
    box(x, H - 0.05, z, 0.02, 0.03, 0.02, iron, 'white', atan2(-dz, dx));
    line(x + dx * 0.11, H - 0.04, z + dz * 0.11, x + dx * 0.11, H - 0.3, z + dz * 0.11, 0.008, iron);
    line(x + dx * 0.11, H - 0.29, z + dz * 0.11, x - dx * 0.04, H - 0.05, z - dz * 0.04, 0.006, iron);
    line(x - dx * 0.11, H - 0.04, z - dz * 0.11, x + dx * 0.11, H - 0.04, z + dz * 0.11, 0.008, iron);
  };
  for (let x = 0.0; x > -4.3; x -= 0.55) bracket(x, -0.22, 0, 1);
  for (let z = -0.75; z > -4.3; z -= 0.55) bracket(-4.78, z, -1, 0);
  // The spirals stand on turned posts, with a lamp on the top of each.
  for (const [cx, cz, r] of [
    [1.6, -1.0, 0.5],
    [-0.02, -7.38, 0.34],
  ]) {
    for (let k = 0; k < 4; k++) {
      const a = (k + 0.5) * (pi / 2);
      for (const rr of [r - 0.13, r + 0.13]) pole(cx + rr * cos(a), H / 2, cz + rr * sin(a), 0.011, H - 0.02, 0x7a5232, 'wood');
    }
    pole(cx, H / 2 + 0.05, cz, 0.03, H + 0.1, 0x5c3b25, 'wood');
    ball(cx, H + 0.12, cz, 0.05, 0.05, 0.05, 0xffd890, 'white', 'glow');
  }
}

// ---------------------------------------------------------------- stations
// The shelf station's platform, as walkable floor in the shop frame.
const platform = { x0: -4.7, x1: -4.4, z0: -6.3, z1: -5.0, top: H };
const room = { x0: -4.64, x1: -4.42, z0: -5.82, z1: -5.5, door: [-5.69, -5.63] };
function walkable(x, z) {
  if (x < platform.x0 || x > platform.x1 || z < platform.z0 || z > platform.z1) return false;
  const inOuter = x > room.x0 - 0.006 && x < room.x1 + 0.006 && z > room.z0 - 0.006 && z < room.z1 + 0.006;
  const inInner = x > room.x0 + 0.006 && x < room.x1 - 0.006 && z > room.z0 + 0.006 && z < room.z1 - 0.006;
  const inDoor = x < room.x0 + 0.02 && z > room.door[0] && z < room.door[1];
  return !inOuter || inInner || inDoor;
}
function stations() {
  // The floor halt in the west window: a low plank platform and two lamps.
  box(-2.7, 0.009, -0.7, 1.8, 0.018, 0.2, 0x8a6a4a, 'wood');
  box(-2.7, 0.019, -0.605, 1.8, 0.003, 0.012, 0xe8dcc0);
  for (const x of [-3.4, -2.0]) {
    pole(x, 0.09, -0.76, 0.004, 0.16, iron, 'white', 'metal');
    ball(x, 0.175, -0.76, 0.014, 0.018, 0.014, 0xffe0a0, 'white', 'glow');
  }
  box(-2.7, 0.03, -0.79, 0.16, 0.024, 0.03, 0x5a3a24, 'wood');
  // The shelf station on top of unit A.
  const { x0, x1, z0, z1 } = platform;
  box((x0 + x1) / 2, H - 0.01, (z0 + z1) / 2, x1 - x0, 0.02, z1 - z0, 0x9a7a58, 'wood');
  box(x0 + 0.006, H + 0.001, (z0 + z1) / 2, 0.01, 0.002, z1 - z0, 0xe8dcc0);
  // The waiting room: four walls, a door to the platform, a lit window.
  const r = room,
    wy = H + 0.055,
    wc = 0xd8c9a0;
  box((r.x0 + r.x1) / 2, wy, r.z0, r.x1 - r.x0, 0.11, 0.008, wc, 'wood');
  box((r.x0 + r.x1) / 2, wy, r.z1, r.x1 - r.x0, 0.11, 0.008, wc, 'wood');
  box(r.x1, wy, (r.z0 + r.z1) / 2, 0.008, 0.11, r.z1 - r.z0, wc, 'wood');
  box(r.x0, wy, (r.z0 + r.door[0]) / 2, 0.008, 0.11, r.door[0] - r.z0, wc, 'wood');
  box(r.x0, wy, (r.door[1] + r.z1) / 2, 0.008, 0.11, r.z1 - r.door[1], wc, 'wood');
  box(r.x0, H + 0.1, (r.door[0] + r.door[1]) / 2, 0.008, 0.02, r.door[1] - r.door[0], wc, 'wood');
  box((r.x0 + r.x1) / 2, H + 0.116, (r.z0 + r.z1) / 2, r.x1 - r.x0 + 0.04, 0.008, r.z1 - r.z0 + 0.04, 0x7b2f24, 'wood');
  for (const z of [r.z1 - 0.05, r.z0 + 0.05]) {
    box(r.x0 - 0.002, H + 0.062, z, 0.003, 0.034, 0.05, 0xffd690, 'white', 0, 0, 0, 'glow');
    box(r.x0 - 0.004, H + 0.062, z, 0.002, 0.04, 0.004, 0x2f5a3c);
  }
  box(r.x0 - 0.003, H + 0.005, (r.z0 + r.z1) / 2, 0.004, 0.01, r.z1 - r.z0, 0x2f5a3c);
  box((r.x0 + r.x1) / 2, H + 0.013, r.z0 + 0.03, 0.12, 0.012, 0.025, 0x5a3a24, 'wood');
  ball(r.x1 - 0.03, H + 0.02, r.z1 - 0.04, 0.025, 0.035, 0.025, 0x2a2826, 'white', 'metal');
  ball(r.x1 - 0.03, H + 0.03, r.z1 - 0.04, 0.012, 0.012, 0.012, 0xff9a40, 'white', 'glow');
  ball((r.x0 + r.x1) / 2, H + 0.1, (r.z0 + r.z1) / 2, 0.012, 0.012, 0.012, 0xffe0a8, 'white', 'glow');
}

// ---------------------------------------------------------------- the train
const consist = [
  { len: 0.3, kind: 'engine' },
  { len: 0.17, kind: 'tender' },
  { len: 0.26, kind: 'flat', deck: 0.045, ride: [0.11, 0.05] },
  { len: 0.24, kind: 'open', deck: 0.03, ride: [0.095, 0.042] },
  { len: 0.28, kind: 'coach' },
  { len: 0.2, kind: 'van' },
];
{
  let back = 0;
  for (const c of consist) {
    c.mid = back + c.len / 2;
    back += c.len + 0.03;
  }
}
const train = { s: mark.halt, v: 0, dwell: 4, last: 'halt', run: true, turned: 0, held: false };
const poses = consist.map(() => ({ x: 0, y: 0, z: 0, yaw: 0, grade: 0 }));
const qa = [0, 0, 0],
  qb = [0, 0, 0];
function pose(i) {
  const c = consist[i],
    p = poses[i],
    s = train.s - c.mid,
    b = c.len / 2 - 0.05;
  at(s + b, qa);
  at(s - b, qb);
  p.x = (qa[0] + qb[0]) / 2;
  p.y = (qa[1] + qb[1]) / 2;
  p.z = (qa[2] + qb[2]) / 2;
  const dx = qa[0] - qb[0],
    dy = qa[1] - qb[1],
    dz = qa[2] - qb[2];
  p.yaw = atan2(-dz, dx);
  p.grade = atan2(dy, hypot(dx, dz));
  return p;
}
const euler = new T.Euler(0, 0, 0, 'YZX');
function place(m, i, ox = 0, oy = 0) {
  const p = poses[i];
  euler.set(0, p.yaw, p.grade, 'YZX');
  m.makeRotationFromEuler(euler);
  const c = cos(p.grade);
  // ox, oy: an offset in the car's own frame (the coupling rods).
  m.setPosition(
    p.x + cos(p.yaw) * c * ox - sin(p.grade) * cos(p.yaw) * oy,
    p.y + sin(p.grade) * ox + c * oy,
    p.z - sin(p.yaw) * c * ox + sin(p.grade) * sin(p.yaw) * oy,
  );
}
function wheels(len, r = 0.022) {
  for (const x of [-(len / 2 - 0.05), len / 2 - 0.05])
    for (const s of [-1, 1]) {
      add('pole', x, r, 0.045 * s, 2 * r, 0.008, 2 * r, iron, 'white', pi / 2);
      add('pole', x, r, 0.052 * s, r, 0.006, r, steel, 'white', pi / 2, 0, 0, 'alloy');
    }
}
const windows = [];
function engine() {
  const black = 0x1d2420,
    green = 0x2f5a3c;
  box(0, 0.035, 0, 0.29, 0.018, 0.1, black);
  // Boiler, smokebox, chimney, dome; cab; buffer beam and lamp.
  add('pole', 0.035, 0.085, 0, 0.068, 0.2, 0.068, green, 'white', 0, 0, pi / 2);
  add('pole', 0.128, 0.085, 0, 0.07, 0.03, 0.07, black, 'white', 0, 0, pi / 2);
  pole(0.12, 0.135, 0, 0.012, 0.04, black);
  ball(0.04, 0.122, 0, 0.026, 0.024, 0.026, brass, 'white', 'metal');
  for (const x of [-0.02, 0.07]) {
    const ringy = x;
    add('pole', ringy, 0.085, 0, 0.072, 0.004, 0.072, brass, 'white', 0, 0, pi / 2, 'metal');
  }
  box(-0.1, 0.095, 0, 0.08, 0.1, 0.104, green);
  box(-0.1, 0.149, 0, 0.1, 0.008, 0.118, black);
  for (const s of [-1, 1]) box(-0.1, 0.11, 0.0525 * s, 0.035, 0.028, 0.002, 0xffcf7a, 'white', 0, 0, 0, 'glow');
  box(0.147, 0.04, 0, 0.008, 0.026, 0.112, 0xa32c22);
  ball(0.15, 0.108, 0, 0.014, 0.014, 0.012, 0xfff0c0, 'white', 'glow');
  for (const s of [-1, 1]) box(0.03, 0.05, 0.051 * s, 0.22, 0.004, 0.012, black);
  // Three coupled wheels a side and a pony truck.
  for (const x of [-0.06, 0.0, 0.06])
    for (const s of [-1, 1]) {
      add('pole', x, 0.026, 0.045 * s, 0.052, 0.008, 0.052, 0xa32c22, 'white', pi / 2);
      add('pole', x, 0.026, 0.05 * s, 0.014, 0.004, 0.014, steel, 'white', pi / 2, 0, 0, 'alloy');
    }
  for (const s of [-1, 1]) add('pole', 0.115, 0.016, 0.045 * s, 0.032, 0.007, 0.032, iron, 'white', pi / 2);
}
function rods() {
  for (const s of [-1, 1]) {
    box(0, 0, 0.058 * s, 0.13, 0.006, 0.003, steel, 'white', 0, 0, 0, 'alloy');
    for (const x of [-0.06, 0, 0.06]) add('pole', x, 0, 0.06 * s, 0.008, 0.004, 0.008, brass, 'white', pi / 2, 0, 0, 'metal');
  }
}
function car(c) {
  const { len, kind } = c;
  wheels(len);
  const body = { tender: 0x2f5a3c, flat: 0x6b4a30, open: 0x8a3a2a, coach: 0x7a2a2a, van: 0x5a4636 }[kind];
  box(0, 0.033, 0, len - 0.01, 0.014, 0.096, 0x22201e);
  for (const x of [-1, 1]) {
    box((x * len) / 2, 0.035, 0, 0.006, 0.01, 0.006, iron);
    for (const s of [-1, 1]) ball((x * len) / 2, 0.035, 0.03 * s, 0.008, 0.008, 0.008, iron, 'white', 'metal');
  }
  if (kind === 'flat') {
    box(0, 0.042, 0, len, 0.006, 0.118, body, 'wood');
    for (const s of [-1, 1])
      for (const x of [-0.1, -0.035, 0.035, 0.1]) pole(x, 0.055, 0.056 * s, 0.002, 0.022, iron);
  } else if (kind === 'open') {
    box(0, 0.028, 0, len, 0.006, 0.1, body, 'wood');
    for (const s of [-1, 1]) box(0, 0.06, 0.05 * s, len, 0.06, 0.006, body, 'wood');
    for (const x of [-1, 1]) box((x * len) / 2, 0.06, 0, 0.006, 0.06, 0.1, body, 'wood');
    box(0, 0.088, 0.053, len * 0.6, 0.012, 0.001, 0xe8dcc0);
  } else if (kind === 'tender') {
    box(0, 0.075, 0, len - 0.02, 0.07, 0.1, body);
    box(0.01, 0.115, 0, len - 0.06, 0.016, 0.08, 0x151515);
  } else {
    const h = kind === 'coach' ? 0.1 : 0.09;
    box(0, 0.04 + h / 2, 0, len - 0.012, h, 0.104, body);
    add('cap', 0, 0.045 + h, 0, len, 0.022, 0.112, 0x2a2622);
    if (kind === 'coach')
      for (let k = -2; k <= 2; k++)
        for (const s of [-1, 1]) windows.push(...capture(() => box(0.048 * k, 0.098, 0.0525 * s, 0.032, 0.036, 0.002, 0xffd27c, 'white', 0, 0, 0, 'glow')));
    else {
      box(-0.06, 0.1, 0.053, 0.025, 0.024, 0.002, 0xffd27c, 'white', 0, 0, 0, 'glow');
      ball(-len / 2 - 0.002, 0.08, 0, 0.012, 0.012, 0.008, 0xd03020, 'white', 'glow');
    }
  }
}
function rollingStock() {
  consist.forEach((c, i) => {
    animateParts(
      0,
      0,
      0,
      (m) => place(m, i),
      () => (c.kind === 'engine' ? engine() : car(c)),
      12,
    );
  });
  // The coupling rods go round with the wheels: one rigid piece a side
  // whose every point turns on the crank circle.
  animateParts(
    0,
    0,
    0,
    (m) => {
      const a = train.turned / 0.026;
      place(m, 0, 0.012 * cos(a), 0.026 + 0.012 * sin(a));
    },
    rods,
    12,
  );
}

// ---------------------------------------------------------------- running
const stops = [
  { at: mark.halt, name: 'halt', wait: 9 },
  { at: mark.shelf, name: 'shelf', wait: 7 },
];
const cruise = 0.62,
  brake = 0.16;
let audio = null,
  whistled = false;
function ahead(s, to) {
  return (((to - s) % L) + L) % L;
}
function advance(dt) {
  if (train.dwell > 0) {
    if (train.run && !rider.wantsWait) train.dwell -= dt;
    if (train.dwell <= 0.6 && !whistled) {
      whistled = true;
      sound('whistle');
    }
    return;
  }
  let d = Infinity,
    next = null;
  for (const st of stops) {
    if (st.name === train.last) continue;
    const g = ahead(train.s, st.at);
    if (g < d) (d = g), (next = st);
  }
  // Held at the points when they are set for the siding.
  if (points.siding) {
    const g = ahead(train.s, mark.bridge - 0.5);
    if (g < d) (d = g), (next = null);
  }
  const want = !train.run ? 0 : min(cruise, sqrt(2 * brake * max(0, d - 0.002)) + 0.015);
  train.v = want > train.v ? min(want, train.v + 0.22 * dt) : max(want, train.v - 0.5 * dt);
  let step = train.v * dt;
  if (step >= d) {
    step = d;
    if (next) {
      train.v = 0;
      train.dwell = next.wait;
      train.last = next.name;
      whistled = false;
    } else train.v = 0;
  } else if (d > 2 && train.last && ahead(train.s, mark[train.last]) > 1 && ahead(train.s, mark[train.last]) < L - 1) train.last = train.last;
  train.s = (train.s + step) % L;
  train.turned += step;
  if (rider.car !== null) rider.ridden += step;
  // A stop is forgotten once the train is well clear of it, so it stops again next time round.
  for (const st of stops) if (st.name === train.last && ahead(st.at, train.s) > 2.5 && ahead(st.at, train.s) < L - 3) train.last = null;
  crossing();
}
let bellAt = -1;
function crossing() {
  // The crossing bell at the door rings while the engine is within a metre of it.
  const near = abs(ahead(mark.halt, train.s) - 1.45);
  if (near < 1 && train.v > 0.05 && performance.now() - bellAt > 2100) {
    bellAt = performance.now();
    sound('bell');
  }
}
let listener = null;
function sound(kind) {
  if (!audio?.railway || !listener) return;
  const p = poses[0],
    wx = 15.35 - p.z,
    wz = 12 + p.x;
  const d = hypot(listener.x - wx, listener.y - p.y, listener.z - wz);
  audio.railway(kind, max(0, 1 - d / 10));
}

// ---------------------------------------------------------------- the ride
const rider = { car: null, u: 0, v: 0, ridden: 0, wantsWait: false, told: false };
const shop = (p) => [p.z - 12, 15.35 - p.x];
function local(i, xs, zs) {
  const p = poses[i],
    dx = xs - p.x,
    dz = zs - p.z;
  return [dx * cos(p.yaw) - dz * sin(p.yaw), dx * sin(p.yaw) + dz * cos(p.yaw)];
}
function worldOf(i, u, v) {
  const p = poses[i],
    xs = p.x + u * cos(p.yaw) + v * sin(p.yaw),
    zs = p.z - u * sin(p.yaw) + v * cos(p.yaw);
  return [15.35 - zs, 12 + xs];
}
const deckY = (i, u) => poses[i].y + consist[i].deck + u * Math.tan(poses[i].grade);
let ready = false;
// A floor function for main.js: the deck of the car being ridden, and the
// shelf station's platform. Undefined everywhere else.
export function railFloor(x, z, from, h) {
  if (!ready) return undefined;
  if (rider.car !== null) {
    if (h > 0.072) return NaN;
    const [xs, zs] = [z - 12, 15.35 - x];
    const [u, v] = local(rider.car, xs, zs),
      [a, b] = consist[rider.car].ride;
    return abs(u) <= a && abs(v) <= b ? deckY(rider.car, u) : NaN;
  }
  if (abs(from - platform.top) < 0.08) {
    const xs = z - 12,
      zs = 15.35 - x;
    if (xs > platform.x0 - 0.1 && xs < platform.x1 + 0.1 && zs > platform.z0 - 0.1 && zs < platform.z1 + 0.1)
      return walkable(xs, zs) && h < 0.072 ? platform.top : NaN;
  }
  return undefined;
}
const standing = () => train.v < 0.004;
function nearCar(p, feet, h) {
  const [xs, zs] = shop(p),
    reach = max(0.07, 1.3 * h);
  let best = null;
  consist.forEach((c, i) => {
    if (!c.ride) return;
    const [u, v] = local(i, xs, zs);
    const [a, b] = c.ride;
    if (abs(u) < a + reach && abs(v) < b + reach && abs(feet - deckY(i, 0)) < 0.2) {
      const d = max(abs(u) - a, abs(v) - b);
      if (!best || d < best.d) best = { i, u, v, d };
    }
  });
  return best;
}
// The words on the action button, if the railway has any to offer.
export function railPrompt(p, feet, h) {
  if (!ready) return undefined;
  if (rider.car !== null) return standing() ? 'Get off the train' : undefined;
  if (h > 0.072 || !standing()) return undefined;
  const c = nearCar(p, feet, h);
  if (!c) return undefined;
  return consist[c.i].kind === 'open' ? 'Climb into the wagon' : 'Step onto the flat car';
}
function board(i, u, v, p, h) {
  const [a, b] = consist[i].ride,
    r = 0.157 * h + 0.002;
  rider.car = i;
  rider.u = max(-a + r, min(a - r, u));
  rider.v = max(-b + r, min(b - r, v));
  rider.ridden = 0;
  rider.told = false;
  const [wx, wz] = worldOf(i, rider.u, rider.v);
  p.x = wx;
  p.z = wz;
  worked.listen?.('train-ride');
  return deckY(i, rider.u);
}
// Use: board or get off. Returns the new height of the feet, or undefined.
export function railUse(p, feet, h, fits, footing, notify) {
  if (!ready) return undefined;
  if (rider.car !== null) {
    if (!standing()) return undefined;
    const i = rider.car,
      [, b] = consist[i].ride,
      from = poses[i].y - (poses[i].y < 0.1 ? F : 0),
      r = 0.157 * h;
    rider.car = null;
    for (const side of [-1, 1])
      for (const out of [0.05, 0.09, 0.14]) {
        const [x, z] = worldOf(i, rider.u, side * (b + out + r));
        if (fits(x, z, h, from)) {
          p.x = x;
          p.z = z;
          return footing(x, z, from, h);
        }
      }
    rider.car = i;
    notify?.('There is nowhere to step off here.', 2200);
    return feet;
  }
  if (h > 0.072 || !standing()) return undefined;
  const c = nearCar(p, feet, h);
  if (!c) return undefined;
  return board(c.i, c.u, c.v, p, h);
}
export const riding = () => rider.car !== null;
// Called every frame from main.js before the visitor walks. Moves the train,
// carries a rider with it and brushes aside anyone small left on the line.
// Returns {feet, turn} when it moved the visitor.
export function trainStep(p, feet, h, dt, fits, footing, sounds) {
  if (!ready) return undefined;
  audio = sounds;
  listener = p;
  if (rider.car !== null) {
    const [u, v] = local(rider.car, ...shop(p));
    rider.u = u;
    rider.v = v;
  }
  const yaw0 = poses[rider.car ?? 0].yaw;
  advance(dt);
  consist.forEach((_, i) => pose(i));
  if (rider.car !== null) {
    const [wx, wz] = worldOf(rider.car, rider.u, rider.v);
    p.x = wx;
    p.z = wz;
    if (!rider.told && rider.ridden >= L) {
      rider.told = true;
      worked.listen?.('train-circuit');
    }
    let turn = poses[rider.car].yaw - yaw0;
    turn = atan2(sin(turn), cos(turn));
    return { feet: deckY(rider.car, rider.u), turn };
  }
  // Someone small on the line ahead of a moving train is pushed clear, or
  // picked up if there is nowhere to go.
  if (h > 0.35 || train.v < 0.004) return undefined;
  const [xs, zs] = shop(p),
    r = 0.157 * h;
  for (let i = 0; i < consist.length; i++) {
    const c = consist[i],
      [u, v] = local(i, xs, zs);
    if (abs(u) > c.len / 2 + r || abs(v) > 0.065 + r) continue;
    if (feet < poses[i].y - 0.06 || feet > poses[i].y + 0.25) continue;
    const from = feet;
    for (const side of v >= 0 ? [1, -1] : [-1, 1]) {
      const [x, z] = worldOf(i, u, side * (0.075 + r + 0.012));
      if (fits(x, z, h, from)) {
        p.x = x;
        p.z = z;
        return { feet: footing(x, z, from, h), turn: 0 };
      }
    }
    if (h < 0.072) {
      const k = consist[3].ride ? 3 : 2;
      return { feet: board(k, 0, 0, p, h), turn: 0 };
    }
    return undefined;
  }
  return undefined;
}


// ---------------------------------------------------------------- scenery
function scenery() {
  // The tunnel: the line runs inside a long display of the layout's
  // mountains along the west wall, stone portals at each end.
  const tx = -4.4,
    za = -3.62,
    zb = -1.02,
    zm = (za + zb) / 2,
    len = zb - za;
  for (const s of [-1, 1]) box(tx + s * 0.11, 0.14, zm, 0.04, 0.28, len, 0x3b3530, 'stone');
  box(tx, 0.3, zm, 0.36, 0.04, len, 0x4a5a3a, 'stone');
  solid(tx, 0.27, zm, 0.4, 0.1, len);
  for (const z of [za, zb]) {
    const d = z < zm ? -1 : 1;
    for (const s of [-1, 1]) box(tx + s * 0.105, 0.13, z + d * 0.01, 0.05, 0.26, 0.03, 0x8a8278, 'stone');
    box(tx, 0.255, z + d * 0.01, 0.26, 0.05, 0.03, 0x8a8278, 'stone');
    box(tx, 0.235, z + d * 0.026, 0.1, 0.018, 0.004, 0x2d2a26);
  }
  // On top, the mountains: rock, a snowfield, pines.
  for (let k = 0; k < 9; k++) {
    const z = za + 0.15 + k * 0.29,
      h = 0.18 + 0.12 * abs(sin(k * 1.7));
    ball(tx + 0.03 * sin(k * 2.3), 0.32 + h / 2, z, 0.34, h, 0.36, k % 3 ? 0x6b6458 : 0x7a7466, 'stone');
    if (k % 3 === 1) ball(tx, 0.32 + h * 0.92, z, 0.12, 0.05, 0.13, 0xf2efe8);
    else add('twig', tx + 0.14 * (k % 2 ? 1 : -1), 0.38, z + 0.1, 0.05, 0.12, 0.05, 0x31553a);
  }
  // Halfway through, in the dark, the lamp-man's refuge: a niche with a
  // lantern and his tally of lamps trimmed, and across its corner a web.
  const nz = zm + 0.1;
  box(tx - 0.125, 0.09, nz, 0.012, 0.12, 0.07, 0x1c1a18);
  ball(tx - 0.112, 0.06, nz, 0.012, 0.016, 0.012, 0xffb860, 'white', 'glow');
  pole(tx - 0.112, 0.046, nz, 0.006, 0.012, 0x2a2826, 'white', 'metal');
  for (let k = 0; k < 7; k++) box(tx - 0.118, 0.1 + 0.008 * (k % 2), nz - 0.03 + k * 0.009, 0.001, 0.012, 0.002, 0xe8dcc0);
  for (let k = 0; k < 9; k++) {
    const a = (k * pi) / 16;
    line(tx - 0.12, 0.148, nz + 0.034, tx - 0.12 + 0, 0.148 - 0.04 * cos(a), nz + 0.034 - 0.04 * sin(a), 0.00012, 0xf2e8d0, 'rod', 'white', 'gossamer');
  }
  for (let r = 0.01; r < 0.04; r += 0.007)
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 16,
        b = ((k + 1) * pi) / 16;
      line(tx - 0.12, 0.148 - r * cos(a), nz + 0.034 - r * sin(a), tx - 0.12, 0.148 - r * cos(b), nz + 0.034 - r * sin(b), 0.0001, 0xf2e8d0, 'rod', 'white', 'gossamer');
    }

  // The low girder bridge behind the table, stepped over at full size.
  for (const s of [-1, 1]) {
    box(-0.58, 0.016, -4.15 + s * 0.085, 0.66, 0.03, 0.008, 0x5d6a6e, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 6; k++) line(-0.88 + k * 0.12, 0.003, -4.15 + s * 0.085, -0.82 + k * 0.12, 0.029, -4.15 + s * 0.085, 0.002, 0x5d6a6e, 'pole', 'white', 'metal');
  }

  // The siding behind the table, with a goods van waiting at the stops.
  const sa = [-0.95, -4.15],
    sb = [-2.25, -4.55];
  const syaw = atan2(-(sb[1] - sa[1]), sb[0] - sa[0]);
  for (let k = 0; k <= 22; k++) {
    const t = k / 22,
      x = sa[0] + (sb[0] - sa[0]) * t,
      z = sa[1] + (sb[1] - sa[1]) * t;
    box(x, 0.003, z, 0.022, 0.006, 0.15, tie, 'wood', syaw);
  }
  for (const k of [-1, 1]) {
    const lx = sin(syaw) * 0.045 * k,
      lz = cos(syaw) * 0.045 * k;
    line(sa[0] + lx, 0.012, sa[1] + lz, sb[0] + lx, 0.012, sb[1] + lz, 0.0042, steel, 'box', 'white', 'alloy');
  }
  box(sb[0] - 0.03, 0.03, sb[1] - 0.01, 0.03, 0.04, 0.12, 0x7b2f24, 'wood', syaw);
  {
    const x = sb[0] + 0.2 * cos(syaw),
      z = sb[1] - 0.2 * sin(syaw);
    box(x, 0.075, z, 0.2, 0.08, 0.104, 0x6a7b5a, 'wood', syaw);
    add('cap', x, 0.12, z, 0.21, 0.02, 0.11, 0x2a2622, 'white', 0, syaw);
    for (const u of [-0.06, 0.06])
      for (const v of [-1, 1])
        add('pole', x + u * cos(syaw) + v * 0.045 * sin(syaw), 0.022, z - u * sin(syaw) + v * 0.045 * cos(syaw), 0.044, 0.008, 0.044, iron, 'white', pi / 2, syaw);
  }
  // The point blades swing over with the RETURN toggle.
  let blade = 0;
  animateParts(
    sa[0],
    0.012,
    sa[1],
    (m) => {
      blade += ((points.siding ? 1 : 0) - blade) * 0.1;
      m.makeRotationY(-0.12 * blade);
    },
    () => {
      for (const k of [-1, 1]) line(sa[0], 0.012, sa[1] + 0.04 * k, sa[0] - 0.3, 0.012, sa[1] + 0.04 * k, 0.003, 0xb8bec4, 'box', 'white', 'alloy');
    },
    6,
  );

  // The home signal before the halt: its arm drops as the train comes up
  // to it and rises once the last van is past.
  const sx = 0.85,
    sz = -0.72;
  pole(sx, 0.2, sz, 0.006, 0.4, 0xe8e2d4, 'white', 'metal');
  ball(sx, 0.405, sz, 0.012, 0.012, 0.012, 0xe8e2d4, 'white', 'metal');
  box(sx, 0.006, sz, 0.05, 0.012, 0.05, 0x3a3a38);
  const signalAt = ahead(0, mark.upBottom) - 0.9;
  let drop = 0;
  animateParts(
    sx,
    0.36,
    sz,
    (m) => {
      const g = ahead(train.s - 1.7, signalAt),
        clear = g > L - 3.2 || g < 1.5;
      drop += ((clear ? 1 : 0) - drop) * 0.06;
      m.makeRotationZ(-0.7 * drop);
    },
    () => {
      box(sx - 0.07, 0.36, sz + 0.01, 0.13, 0.022, 0.004, 0xb02a22);
      box(sx - 0.1, 0.36, sz + 0.012, 0.012, 0.024, 0.001, 0xf0e8d8);
      ball(sx + 0.012, 0.35, sz + 0.012, 0.01, 0.01, 0.006, 0xff6a3a, 'white', 'glow');
    },
    6,
  );

  // The level crossing at the door: planks between the rails, two posts.
  for (let k = 0; k < 12; k++) box(-0.3 + (k - 5.5) * 0.12, 0.016, -0.5, 0.11, 0.004, 0.08, 0x8a6a4a, 'wood');
  for (const x of [-1.24, 0.64]) {
    pole(x, 0.1, -0.62, 0.004, 0.2, 0xe8e2d4, 'white', 'metal');
    for (const s of [-1, 1]) box(x, 0.18, -0.62, 0.07, 0.01, 0.003, 0xe8e2d4, 'white', 0, 0, s * 0.6);
    ball(x, 0.205, -0.62, 0.016, 0.014, 0.016, 0xc8a050, 'white', 'metal');
  }
}

// ---------------------------------------------------------------- controls
const points = { siding: false };
const town = [];
// The house windows on the table, for the LIGHTS toggle. Only the warm lit
// pieces are kept: walls and roofs stay as they are.
export function railTown(parts) {
  for (const part of parts) if (part.rgb && part.rgb[2] < part.rgb[0] * 0.14) town.push(part);
}
// One of the three toggles on Lou's panel under the table: 0 OUTER (the
// regulator), 1 RETURN (the points), 2 LIGHTS (the town).
export function railControl(k, x, y, z, lamp) {
  const titles = [
    ['Switch off the outer line', 'Switch on the outer line'],
    ['Set the points for the siding', 'Set the points for the main line'],
    ['Switch off the town lights', 'Switch on the town lights'],
  ][k];
  mover(
    x,
    y,
    z,
    (m, s) => m.makeRotationX(-0.9 * s),
    {
      title: titles,
      sound: 'switch',
      kind: 'switch',
      time: 0.12,
      reach: 1.4,
      range: 8,
      then(on) {
        if (k === 0) train.run = !on;
        if (k === 1) points.siding = on;
        if (k === 2) for (const part of town) tintPart(part, on ? 0.08 : 1);
        for (const part of lamp) tintPart(part, (k === 1 ? on : !on) ? 1 : 0.15);
      },
      hit: [x, y + 0.012, z + 0.01, 0.07, 0.07, 0.06],
    },
    () => line(0, 0, 0, 0, 0.025, 0.036, 0.0085, iron),
  );
}

export function railway() {
  track();
  stations();
  scenery();
  rollingStock();
  consist.forEach((_, i) => pose(i));
  ready = true;
  // A debugging handle for the tools.
  if (typeof window !== 'undefined') window.railway = { train, rider, mark, L, poses, points };
}
