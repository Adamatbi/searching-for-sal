// The washing line across Hudson Street. A loop of cotton cord on two
// pulleys: one clamped to the top rail of the fire escape at 44, outside
// Ken's and Zoe's windows on the fourth floor, the other on an iron
// bracket beside Mrs Park's window at 45, opposite. Each household pegs
// out from its own end, so the washing is in two lots and the middle of
// the street has nothing on it.
//
// A visitor of 7 cm or 8 mm can climb from the roof of 44 over the parapet
// and down the fire escape ladder, up the railing onto the pulley, and walk
// the upper strand across, high over the traffic. The cord sags and swings
// about the line between its pulleys; a visitor on it swings with it. Wind
// pushes sideways in gusts. Step off it and you fall, slowly at that size,
// to the street below.
import * as T from 'three';
import { animateParts, box, ball, line, ring, plane, add, canvas, pi } from './render.js';
import { write } from './handwriting.js';
import { define, feat, mark } from './feats.js';

// The two pulley wheels (centre of the wheel, metres) and the cord.
const wheel = 0.045,
  cord = 0.0032;
const west = new T.Vector3(-2.47, 11.665, 10.8),
  east = new T.Vector3(14.93, 11.06, 10.8);
// The upper strand leaves the top of each wheel, the lower its foot.
const A = west.clone().setY(west.y + wheel),
  B = east.clone().setY(east.y + wheel);
const span = B.x - A.x,
  sag = 0.42,
  axis = B.clone().sub(A).normalize();
// Fire escape at 44: top balcony grating and its front top rail.
const deck = { y: 10.694, x0: -3.66, x1: -2.58, z0: 9.36, z1: 14.64 },
  rail = { y: 11.6955, x: -2.542, half: 0.024, z0: 9.33, z1: 14.67 };
// The street parapet of 44 where the fire escape ladder hooks over it.
const ladderZ = 9.687,
  parapet = { x: -4.124, half: 0.13, z: ladderZ, along: 0.16 };
// Mrs Park's window sill, fourth floor of 45: stone, its outer edge.
const sill = { y: 10.835, x0: 14.99, x1: 15.27, z0: 10.69, z1: 11.92 };
// A visitor may step off the front of the sill, and falls.
const brink = 0.03;

// ---- The swing ----------------------------------------------------------
// The cord swings about the chord between its pulleys like a pendulum,
// with gusts. 'time' is the city clock, which slows for a small visitor.
function gust(time) {
  const s = Math.sin((2 * pi * time) / 23 + 0.6 * Math.sin((2 * pi * time) / 61));
  return Math.max(0, s) ** 5;
}
export function swing(time) {
  return 0.05 * Math.sin(0.83 * time) + 0.022 * Math.sin(2.1 * time + 1.3) + 0.07 * gust(time) * Math.sin(1.7 * time);
}
const rest = new T.Vector3(),
  q = new T.Quaternion();
// The upper strand at 't' (0 at the pulley of 44, 1 at 45), swung by 'angle'.
function strand(t, angle, out = new T.Vector3(), drop = 0) {
  rest.set(A.x + span * t, A.y + (B.y - A.y) * t - sag * 4 * t * (1 - t) - drop, A.z);
  q.setFromAxisAngle(axis, angle);
  return out.copy(rest).sub(A).applyQuaternion(q).add(A);
}

// ---- The washing ----------------------------------------------------------
// [t, width, drop, colour, kind]. Pegs at both shoulders of each piece.
const washing = [
  // Ken and Zoe: a compositor's apron, a black dress for accompanying
  // auditions, grey work socks, a shirt with the sleeves pegged up.
  [0.045, 0.62, 0.78, 0xcdbf9b, 'apron'],
  [0.095, 0.5, 1.02, 0x1c1b1f, 'dress'],
  [0.133, 0.11, 0.3, 0x7d7c78, 'sock'],
  [0.142, 0.11, 0.3, 0x86847e, 'sock'],
  [0.175, 0.56, 0.72, 0xe9e6dc, 'shirt'],
  // Mrs Park: three lengths of quilting cotton washed before cutting, in
  // the green of the delivery door, the red of cheese wax and an orange,
  // and the twins' school shirts, one size, two names in the collars.
  [0.79, 0.34, 0.4, 0x8c2c1f, 'stripe'],
  [0.815, 0.34, 0.4, 0x8c2c1f, 'stripe'],
  [0.86, 0.5, 0.46, 0x2f4a36, 'cloth'],
  [0.9, 0.5, 0.46, 0xc3262b, 'cloth'],
  [0.94, 0.5, 0.46, 0xe0782e, 'cloth'],
];
const pegs = [];
for (const [t, w] of washing) {
  const dt = (w / 2 - 0.02) / span;
  pegs.push(t - dt, t + dt);
}
// A peg stands 1.6 cm proud of the cord: a small visitor steps over it.
function pegHeight(t) {
  let h = 0;
  for (const p of pegs) {
    const d = Math.abs(t - p) * span;
    if (d < 0.0075) h = Math.max(h, 0.016 * Math.min(1, (0.0075 - d) / 0.002));
  }
  return h;
}
function garment(t, w, drop, c, kind) {
  const top = strand(t, 0),
    x = top.x,
    y = top.y - cord,
    z = top.z;
  const peg = (u) => {
    const at = strand(t + u / span, 0);
    box(at.x, at.y + 0.004, z, 0.011, 0.066, 0.013, 0xc4a06d);
    box(at.x, at.y - 0.012, z, 0.012, 0.005, 0.016, 0x9c8a6b);
  };
  peg(-(w / 2 - 0.02));
  peg(w / 2 - 0.02);
  if (kind === 'apron') {
    box(x, y - drop / 2, z, w, drop, 0.006, c);
    box(x, y - 0.03, z + 0.004, w, 0.05, 0.004, 0xb9a983);
    for (const s of [-1, 1]) line(x + s * (w / 2 - 0.02), y - 0.04, z, x + s * (w / 2 + 0.03), y - 0.5, z + 0.01, 0.006, 0xb9a983);
    // Ink where a hand is wiped, at the hip, and a pocket for a line gauge.
    box(x + 0.17, y - 0.34, z + 0.004, 0.14, 0.2, 0.002, 0x2b2a2c);
    box(x - 0.12, y - 0.42, z + 0.004, 0.22, 0.16, 0.003, 0xc2b38f);
    box(x - 0.08, y - 0.37, z + 0.006, 0.014, 0.12, 0.003, 0x8a8b8d);
  } else if (kind === 'dress') {
    box(x, y - 0.18, z, w * 0.62, 0.36, 0.006, c);
    box(x, y - 0.62, z, w, 0.56, 0.006, c);
    for (const s of [-1, 1]) box(x + s * w * 0.36, y - 0.08, z, 0.09, 0.16, 0.005, c, 'white', 0, 0, s * 0.5);
  } else if (kind === 'sock') {
    box(x, y - drop / 2 + 0.03, z, w * 0.8, drop - 0.06, 0.01, c);
    box(x + 0.035, y - drop + 0.03, z, w * 0.9, 0.07, 0.012, c);
    box(x, y - 0.02, z, w * 0.82, 0.04, 0.011, 0x5e5d59);
  } else if (kind === 'shirt' || kind === 'stripe') {
    // Pegged by the hem, hanging upside down, as shirts are.
    const body = drop * 0.82;
    if (kind === 'shirt') box(x, y - body / 2, z, w * 0.82, body, 0.006, c);
    else
      for (let k = 0; k < 9; k++)
        box(x, y - (body / 9) * (k + 0.5), z, w * 0.82, body / 9 + 0.001, 0.006, k % 2 ? 0xe8e3d6 : 0x2c3557);
    for (const s of [-1, 1])
      box(x + s * w * 0.48, y - body + 0.04, z, w * 0.2, w * 0.34, 0.005, kind === 'shirt' ? c : 0x2c3557, 'white', 0, 0, s * 0.35);
    box(x, y - body - 0.012, z, w * 0.3, 0.04, 0.007, kind === 'shirt' ? 0xdedbd0 : 0xe8e3d6);
  } else box(x, y - drop / 2, z, w, drop, 0.004, c);
}

// ---- What is built ------------------------------------------------------------
const iron = 0x2a2724,
  galvanised = 0x8d8f8c;
function pulley(c, bracket) {
  ring(c.x, c.y, c.z, wheel * 0.86, 0.0075, galvanised, 0, 0, 'metal');
  ring(c.x, c.y, c.z, wheel * 0.58, 0.004, galvanised, 0, 0, 'metal');
  add('pole', c.x, c.y, c.z, 0.02, 0.03, 0.02, iron, 'white', pi / 2, 0, 0, 'metal');
  for (let k = 0; k < 6; k++) {
    const a = (k * pi) / 3;
    line(c.x, c.y, c.z, c.x + wheel * 0.55 * Math.cos(a), c.y + wheel * 0.55 * Math.sin(a), c.z, 0.0028, galvanised);
  }
  // The cheeks of the block either side of the wheel.
  for (const s of [-1, 1]) box(c.x, c.y - 0.012, c.z + s * 0.014, 0.056, 0.085, 0.004, iron, 'white', 0, 0, 0, 'metal');
  bracket();
}
let made = false;
export function washLine() {
  if (made) return;
  made = true;
  define('fire-escape', 'place', 'Fire escape', 'Climbed down the fire escape at 44 from its roof.', 'One fire escape can be reached from its roof.');
  define('petit', 'place', 'Petit, 1974', 'Walked the washing line across Hudson Street, end to end.', 'Something is strung across the street.');
  define('far-sill', 'place', 'The far sill', 'Stood on Mrs Park’s window sill, across the street from the fire escape.', '?');
  define('line-fall', 'place', 'Terminal velocity', 'Fell from the line to the street and walked away.', '?');
  // 44: a clamp on the top rail of the fire escape.
  pulley(west, () => {
    box(west.x - 0.02, rail.y - 0.01, west.z, 0.07, 0.03, 0.05, iron, 'white', 0, 0, 0, 'metal');
    box(west.x, west.y - 0.04, west.z, 0.012, 0.06, 0.03, iron, 'white', 0, 0, 0, 'metal');
  });
  // 45: an iron arm leaded into the brick beside the window.
  pulley(east, () => {
    line(15.33, east.y - 0.09, east.z, east.x, east.y - 0.006, east.z, 0.009, iron, 'pole', 'white', 'metal');
    line(15.33, east.y + 0.05, east.z, east.x + 0.02, east.y + 0.01, east.z, 0.006, iron, 'pole', 'white', 'metal');
    box(15.335, east.y - 0.02, east.z, 0.012, 0.2, 0.07, iron, 'white', 0, 0, 0, 'metal');
  });
  // Mrs Park's peg bag on its own hook under the arm, and a kite that came
  // down off the roof onto the bracket and stayed.
  ball(15.25, east.y - 0.2, east.z + 0.05, 0.12, 0.15, 0.07, 0xa48f6f);
  line(15.3, east.y - 0.08, east.z + 0.05, 15.25, east.y - 0.13, east.z + 0.05, 0.002, 0x777264);
  kite();
  // The two strands of the loop and what is pegged to the upper one. They
  // swing together about the chord between the pulleys.
  animateParts(
    A.x,
    A.y,
    A.z,
    (m, time) => {
      m.makeRotationAxis(axis, swing(time));
    },
    () => {
      const n = 40;
      for (const drop of [0, 2 * wheel]) {
        let last = strand(0, 0, new T.Vector3(), drop);
        for (let k = 1; k <= n; k++) {
          const next = strand(k / n, 0, new T.Vector3(), drop);
          line(last.x, last.y, last.z, next.x, next.y, next.z, cord, 0xe4dccb);
          last = next;
        }
      }
      for (const w of washing) garment(...w);
    },
    46,
  );
}
function kite() {
  canvas(
    'lineKite',
    256,
    96,
    (c, w, h) => {
      c.fillStyle = '#e9d8b4';
      c.fillRect(0, 0, w, h);
      write(c, 'IF FOUND', 14, 30, { who: 'littlelou', px: 24, color: '#1d2a4a' });
      write(c, 'LOU PARK 45 HUDSON 3RD FL', 14, 70, { who: 'littlelou', px: 20, width: 228, color: '#1d2a4a' });
    },
    false,
    24000,
  );
  // Propped on the sill against the lower sash, where it was put to wait.
  const x = 15.24,
    y = sill.y + 0.37,
    z = 11.45;
  // A paper diamond, red over green, on two sticks, flat to the brick.
  const sail = (dy, c) => box(x, y + dy, z, 0.004, 0.25, 0.25, c, 'white', 0, pi / 4, 0);
  sail(0.12, 0xb4302a);
  sail(-0.12, 0x356046);
  line(x - 0.004, y - 0.36, z, x - 0.004, y + 0.36, z, 0.003, 0xb59366);
  line(x - 0.004, y + 0.08, z - 0.25, x - 0.004, y + 0.08, z + 0.25, 0.003, 0xb59366);
  plane(x - 0.007, y - 0.12, z, 0.15, 0.056, 0xffffff, 'lineKite', -pi / 2, 0, 0, 'label');
  // The string up to the arm, and the tail of paper bows down the wall.
  // Its string wound on a stick on the sill; the tail of paper bows along it.
  line(x - 0.004, y + 0.08, z, 15.12, sill.y + 0.012, 11.12, 0.0012, 0xe7e1d2);
  line(15.12, sill.y + 0.012, 11.05, 15.12, sill.y + 0.012, 11.19, 0.007, 0xb59366);
  ball(15.12, sill.y + 0.012, 11.12, 0.03, 0.022, 0.06, 0xe7e1d2);
  let a = [x - 0.004, y - 0.36, z];
  for (let k = 1; k <= 7; k++) {
    const b = [x - 0.03 - 0.018 * k, sill.y + 0.004, z + 0.062 * k];
    line(...a, ...b, 0.0011, 0xe7e1d2);
    for (const s of [-1, 1])
      box(b[0] + s * 0.016, b[1], b[2], 0.03, 0.002, 0.02, k % 2 ? 0xb4302a : 0xe7c94a, 'white', s * 0.6);
    a = b;
  }
}

// ---- Where a small visitor can stand ------------------------------------------
const within = (a, lo, hi) => a > lo && a < hi;
const near = (y, from) => Math.abs(y - from) < 0.17;
let angle = 0;
const here = new T.Vector3();
// The cord at world x, for this frame: [t, point on the strand]. A visitor
// near a pulley is on the wheel's crown.
function onCord(x) {
  const t = (x - A.x) / span;
  if (t < 0 || t > 1) return null;
  return [t, strand(t, angle, here)];
}
// Answers for the fire escape, the cord and the far sill, for 7 cm and
// smaller. 'undefined' means somewhere else.
export function lineFloor(x, z, from, h) {
  if (h > 0.071 || from < 10.4 || from > 14.6) return;
  if (within(x, deck.x0, deck.x1) && within(z, deck.z0, deck.z1) && near(deck.y, from)) return deck.y;
  if (Math.abs(x - rail.x) < rail.half && within(z, rail.z0, rail.z1) && near(rail.y, from)) return rail.y;
  if (Math.abs(x - parapet.x) < parapet.half && Math.abs(z - parapet.z) < parapet.along && near(top(), from)) return top();
  if (within(x, sill.x0 - brink, sill.x1) && within(z, sill.z0, sill.z1) && near(sill.y, from)) return sill.y;
  // The clamp at 44 leads from the rail onto the wheel.
  if (x >= rail.x && x < A.x && Math.abs(z - A.z) < 0.03 && near(rail.y, from))
    return rail.y + ((A.y + cord - rail.y) * (x - rail.x)) / (A.x - rail.x);
  const at = onCord(x);
  if (!at) return;
  const [t, p] = at;
  if (Math.abs(z - p.z) > 0.05 || !near(p.y, from)) return;
  return p.y + cord + pegHeight(t);
}
let parapetTop = 14.341;
const top = () => parapetTop;
export function setParapet(y) {
  parapetTop = y;
}

// ---- Climbs: roof, parapet, fire escape, railing, sill --------------------------
function passage(p, y, h, upper, lower, down, up, range) {
  const below = Math.abs(y - lower[2]) < 0.012 && Math.hypot(p.x - lower[0], p.z - lower[1]) < range;
  const above = Math.abs(y - upper[2]) < 0.012 && Math.hypot(p.x - upper[0], p.z - upper[1]) < range;
  if (!below && !above) return;
  return { first: [p.x, p.z, y], upper, lower, up: below, name: below ? up : down };
}
export function lineWays(p, feet, h, roofY) {
  if (feet < 10.5 || feet > 14.6) return;
  const big = h > 0.071;
  if (Math.abs(feet - roofY) < 0.02 && Math.abs(p.z - ladderZ) < 0.5 && p.x < -4.2 && p.x > -5.4) {
    const way = passage(p, feet, h, [parapet.x, ladderZ, top()], [-4.36, ladderZ, roofY], '', 'Climb onto the parapet', big ? 0.9 : 0.16);
    if (way) {
      if (big) {
        way.fit = 0.07;
        way.name = 'Shrink and climb onto the parapet';
      }
      return way;
    }
  }
  if (big) return;
  return (
    passage(p, feet, h, [parapet.x, ladderZ, top()], [-3.27, ladderZ, deck.y], 'Down the fire escape', 'Up the fire escape', 0.12) ??
    passage(p, feet, h, [rail.x, A.z + 0.06, rail.y], [-2.74, A.z + 0.06, deck.y], 'Down the railing', 'Climb the railing', 0.12) ??
    passage(p, feet, h, [B.x - 0.004, B.z, B.y + cord], [15.08, B.z + 0.06, sill.y], 'Up onto the pulley', 'Down onto the sill', 0.1)
  );
}

// ---- Walking the cord ------------------------------------------------------------
let api = null;
export function lineSetup(hooks) {
  api = hooks;
}
const state = { on: false, from: 0, fall: null, wind: -1, lastZ: null, lastT: 0, sill: false };
export const falling = () => !!state.fall;
// Back to the start, or a new search: nobody is left in the air.
export function lineReset() {
  state.fall = null;
  state.on = false;
  state.from = 0;
  state.lastZ = null;
}
// Once a frame, after the visitor has moved. Returns the new height of the
// feet when the cord has carried them, else nothing.
export function lineTick(p, feet, h, dt, time) {
  angle = swing(time);
  const g = gust(time);
  // The wind is louder at height and over the open street.
  const high = feet > 10.3 && p.x > -4.4 && p.x < 15.5 && Math.abs(p.z - A.z) < 6;
  const level = high ? (p.x > -2.5 && p.x < 14.9 ? 0.45 + 0.55 * g : 0.22 + 0.25 * g) : 0;
  if (Math.abs(level - state.wind) > 0.03) {
    state.wind = level;
    api?.audio?.wind?.(level);
  }
  if (state.fall) return;
  if (h <= 0.071 && Math.abs(feet - deck.y) < 0.01 && within(p.x, deck.x0, deck.x1)) feat('fire-escape');
  const at = h <= 0.071 ? onCord(p.x) : null;
  const was = state.on;
  state.on = false;
  if (!at) {
    state.lastZ = null;
    if (within(p.x, sill.x0 - brink, sill.x0) && within(p.z, sill.z0, sill.z1) && Math.abs(feet - sill.y) < 0.01) begin(p, feet, h);
    else if (within(p.x, sill.x0, sill.x1) && Math.abs(feet - sill.y) < 0.01) {
      if (!state.sill) mark('line-arrive');
      state.sill = true;
      feat('far-sill');
    } else state.sill = false;
    return;
  }
  const [t, c] = at;
  const top = c.y + cord + pegHeight(t);
  if (Math.abs(feet - top) > 0.03) {
    state.lastZ = null;
    return;
  }
  state.on = true;
  if (!was) {
    state.from = t < 0.05 ? -1 : t > 0.95 ? 1 : 0;
    if (state.from) mark('line-start', state.from);
  }
  // The cord carries whoever stands on it as it swings.
  if (state.lastZ != null && Math.abs(t - state.lastT) < 0.02) p.z += c.z - state.lastZ;
  // A gust leans on the walker. Feet that walk along the cord find it.
  const moved = Math.abs(t - state.lastT) * span;
  let off = p.z - c.z;
  off += (Math.sin(time * 0.37) > 0 ? 1 : -1) * g * 0.006 * (h / 0.07) * dt;
  off *= Math.exp(-dt * 0.5) * (1 - Math.min(0.3, (1.5 * moved) / h));
  p.z = c.z + off;
  state.lastZ = c.z;
  state.lastT = t;
  const tolerance = h > 0.02 ? 0.016 : 0.0034;
  if (Math.abs(off) > tolerance && t > 0.012 && t < 0.988) {
    begin(p, feet, h);
    return;
  }
  if ((state.from === -1 && t > 0.985) || (state.from === 1 && t < 0.015)) {
    state.from = 0;
    feat('petit');
    mark('line-cross');
  }
  return top;
}
// The fall. A small body reaches its terminal speed in a few metres.
function begin(p, feet, h) {
  const { fits, footing } = api;
  let to = null;
  search: for (let r = 0; r <= 2.4; r += 0.06)
    for (let k = 0; k < (r ? 16 : 1); k++) {
      const x = p.x + r * Math.cos((k * pi) / 8),
        z = p.z + r * Math.sin((k * pi) / 8);
      for (const from of [0, -0.12])
        if (fits(x, z, h, from)) {
          to = [x, z, footing(x, z, from, h)];
          break search;
        }
    }
  to ??= [p.x < 5.6 ? -2.2 : 13.4, p.z, 0];
  state.fall = { from: [p.x, feet, p.z], to, v: 0, y: feet, h, terminal: 1.6 + 37 * h };
  state.on = false;
  state.from = 0;
  state.lastZ = null;
  mark('line-fall', feet);
}
// Returns the feet for this frame of the fall, moving the eye with it.
export function fall(p, dt) {
  const f = state.fall;
  f.v += (9.8 - (9.8 * f.v) / f.terminal) * dt;
  f.y -= f.v * dt;
  const [x0, y0, z0] = f.from,
    [x1, z1, y1] = f.to;
  const k = Math.min(1, Math.max(0, (y0 - f.y) / Math.max(0.01, y0 - y1)));
  p.x = x0 + (x1 - x0) * k + 0.04 * Math.sin(k * 9) * (1 - k);
  p.z = z0 + (z1 - z0) * k;
  if (f.y > y1) return f.y;
  state.fall = null;
  api?.audio?.land?.(1);
  feat('line-fall');
  api?.notify?.(y1 < -0.05 ? 'You land on the roadway, unhurt.' : 'You land on the sidewalk, unhurt.', 3400);
  return y1;
}

