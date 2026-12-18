// What a hand expects of a flat. A cupboard door opens on shelves with
// something on them, a drawer runs out with its contents, a tap runs and
// stops, a cistern empties and fills again. The pieces here are shared by
// every flat; what is found inside comes from the household (larder.js).
//
// Everything is placed in the frame of the group it is built in. Fronts
// face local +z. Contents that stay put are ordinary pieces; a leaf, a
// drawer and whatever rides in it are built inside swing() or slide().
import {
  add,
  animateParts,
  ball,
  box,
  capture,
  group,
  lettering,
  line,
  pi,
  plane,
  point,
  pole,
  ring,
  shapes,
  solid,
  textures,
  tintPart,
} from '../render.js';
import { light, mover, slide, swing } from '../works.js';
import { lamps } from '../illumination.js';
import { address } from '../geography.js';
import { brass } from '../block.js';
import { hand } from '../handwriting.js';

export const half = pi / 2;
export const enamel = 0xf2eee0,
  steel = 0xb4b6b3,
  dark = 0x2a2624,
  tape = 0xe9dcb8,
  foil = 0xc9ccce,
  butcher = 0xf1e8d6;

// ---- Small print -------------------------------------------------------
// One sheet of a hundred labels in a single ink, one byte a texel. A label
// is the ink alone, laid over whatever coloured patch stands behind it.
const cells = new Map(),
  S = 120;
// 'aspect' is the label's width over its height; 'paint' draws it in white
// on a sheet 'w' by 'h' whose area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) throw Error('Two labels called ' + key);
  if (cells.size >= 100) throw Error('The label sheet is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.handy) return;
  lettering(
    'handy',
    10 * S,
    10 * S,
    null,
    0x2b211c,
    (c) => {
      for (const [i, aspect, paint] of cells.values()) {
        const w = 240 * Math.sqrt(aspect),
          h = 240 / Math.sqrt(aspect);
        c.save();
        c.translate((i % 10) * S, Math.floor(i / 10) * S);
        c.scale(S / w, S / h);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        paint(c, w, h);
        c.restore();
      }
    },
    100 * S * S,
  );
}
// Lines of words, centred, each as large as its share of the label allows.
export function lines(c, w, h, font, rows, pad = 0.08) {
  const each = (h * (1 - 2 * pad)) / rows.length;
  rows.forEach((row, k) => {
    const [text, face = font, size = 1] = Array.isArray(row) ? row : [row];
    // A face is a font string with '#' for the size, or a function of it.
    const set = (px) => (c.font = typeof face === 'function' ? face(px) : face.replace('#', px.toFixed(1)));
    let px = each * 0.78 * size;
    set(px);
    const wide = c.measureText(text).width;
    if (wide > w * (1 - 2 * pad)) {
      px *= (w * (1 - 2 * pad)) / wide;
      set(px);
    }
    c.fillText(text, w / 2, h * pad + each * (k + 0.5) + px * 0.34);
  });
}
// A sheet used at both ends of a room is kept at full size for good, so
// the labels of a storey are filed by where they stand: six lots a storey.
function lot(x, y, z) {
  const p = point(x, y, z),
    { u, depth } = address(p.x, p.z);
  const name = 'tag' + (u < -1.64 ? 0 : u < 1.64 ? 1 : 2) + (depth < 4.7 ? 0 : 1);
  shapes[name] ??= shapes.plane;
  return name;
}
// A label 'w' wide with its middle at (x, y, z), facing +z before the turns.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No label called ' + key);
  sheet();
  add(lot(x, y, z), x, y, z, w, w / entry[1], 1, entry[0], 'handy', rx, yaw, rz, 'edition');
}
// The same on a patch of paper, tape or enamel.
export function ticket(key, x, y, z, w, paper = tape, yaw = 0, rx = 0, rz = 0, margin = 1.1) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * margin, (w / aspect) * margin, paper);
      tag(key, 0, 0, 0.0007, w);
    },
    1,
    rx,
    rz,
  );
}
// Something to be done once the block stands: a bulb that starts dark.
export function once(fn) {
  animateParts(0, 0, 0, () => (fn(), true), () => {}, 1e4);
}

// A steady number from 0 to 1 for the nth choice made about something.
export function chance(a, b = 0) {
  let x = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export const tint = (c, k) =>
  (Math.min(255, ((c >> 16) & 255) * k) << 16) | (Math.min(255, ((c >> 8) & 255) * k) << 8) | Math.min(255, (c & 255) * k);

// ---- Carcasses, leaves, drawers -----------------------------------------
// The five boards of a cupboard, open to the front, with shelves. The box
// it replaces keeps its solid, so nothing about the room's ways changes.
export function carcass(x, y, z, w, h, d, c, map = 'wood', shelves = [], t = 0.018, inside = c) {
  box(x, y, z - d / 2 + t / 2, w, h, t, inside, map);
  for (const a of [-1, 1]) box(x + (a * (w - t)) / 2, y, z, t, h, d, c, map);
  for (const a of [-1, 1]) box(x, y + (a * (h - t)) / 2, z, w - 2 * t, t, d, c, map);
  for (const at of shelves) box(x, y - h / 2 + at, z - 0.01, w - 2 * t, 0.014, d - 2 * t - 0.02, inside, map);
}
// A leaf hung on the 'side' edge (+1: the +x edge), shut across x - w/2 ...
// x + w/2 with its back face at z. 'build' draws it shut.
export function leaf(x, y, z, w, side, options, build, angle = 1.92) {
  return swing(
    x + (side * w) / 2,
    y,
    z,
    side * angle,
    { title: ['Open', 'Close'], sound: 'cupboard', kind: 'cupboard', time: 0.42, range: 9, ...options },
    build,
  );
}
// A drawer: front, four sides and a floor, and 'fill(w, d, h)' for what
// lies in it, placed with the drawer floor at y = 0 and its middle at 0, 0.
export function drawer(x, y, z, w, h, d, c, map, options, fill, pull) {
  const { travel = Math.min(0.36, d - 0.08), front = 0.022 } = options ?? {};
  return slide(x, y, z, [0, 0, travel], { title: ['Open', 'Close'], range: 9, ...options }, () => {
    box(x, y, z + front / 2, w, h, front, c, map);
    (pull ?? ((x, y, z) => box(x, y, z + 0.014, Math.min(0.17, w * 0.4), 0.018, 0.026, brass)))(x, y, z + front);
    const iw = w - 0.05,
      ih = h - 0.035,
      lip = 0.012,
      wood = 0xd9bd8c;
    box(x, y - ih / 2 + lip / 2, z - d / 2, iw, 0.008, d, wood, 'wood');
    for (const a of [-1, 1]) box(x + (a * (iw - lip)) / 2, y - 0.006, z - d / 2, lip, ih - 0.012, d, wood, 'wood');
    box(x, y - 0.006, z - d + lip / 2, iw, ih - 0.012, lip, wood, 'wood');
    if (fill) group(x, y - ih / 2 + lip, z - d / 2, 0, () => fill(iw - 2 * lip, d - lip, ih - lip));
  });
}

// ---- Things that are there only while something runs --------------------
// Water from a spout, a flame, steam: grown from nothing at (x, y, z).
// 'on' says whether it should be there; wake() after changing the answer.
export function appear(x, y, z, on, build, time = 0.16, along = false) {
  const st = { s: 0, last: 0 };
  const motion = animateParts(
    x,
    y,
    z,
    (m) => {
      const t = performance.now() / 1000,
        dt = Math.min(0.05, Math.max(0, t - st.last)),
        goal = on() ? 1 : 0;
      st.last = t;
      st.s += Math.sign(goal - st.s) * Math.min(Math.abs(goal - st.s), dt / time);
      const k = Math.max(st.s, 1e-5);
      if (along) m.makeScale(Math.min(1, k * 6), k, Math.min(1, k * 6));
      else m.makeScale(k, k, k);
      return st.s === goal;
    },
    build,
    30,
  );
  return () => (motion.asleep = false);
}
// A control that springs back: a flush lever, a cord, a button.
export function press(x, y, z, pose, options, build, back = 260) {
  const item = mover(
    x,
    y,
    z,
    pose,
    {
      time: 0.14,
      range: 9,
      ...options,
      then: (on, audio, notify) => {
        if (!on) return;
        options.then?.(audio, notify);
        setTimeout(() => {
          item.state.goal = 0;
          item.motion.asleep = false;
        }, back);
      },
    },
    build,
  );
  const [title] = options.title;
  item.title = [title, title];
  return item;
}
// The place in the world of a point of this frame, as sound.js wants it.
export const spot = (x, y, z) => point(x, y, z).toArray();

// A lamp of the room worked from somewhere else: a cord, a door switch.
export function nearestLamp(at, within = 2.4, strong = true) {
  let best = null,
    least = within;
  for (const lamp of lamps()) {
    if (!lamp.at || (strong && lamp.power <= 1)) continue;
    const d = Math.hypot(lamp.at[0] - at[0], lamp.at[1] - at[1], lamp.at[2] - at[2]);
    if (d < least) [best, least] = [lamp, d];
  }
  return best;
}
// A pull cord hanging from the ceiling at height 'top': it works the
// nearest ceiling lamp. 'drop' is the length of the cord.
export function cord(x, top, z, drop = 1.05, c = 0xe8dfc6) {
  const at = spot(x, top, z);
  let lamp;
  press(
    x,
    top,
    z,
    (m, s) => m.makeTranslation(0, -0.035 * s, 0),
    {
      title: ['Pull the cord'],
      kind: 'cord',
      sound: 'none',
      reach: 2.1,
      hit: [x, top - drop - 0.02, z, 0.09, 0.16, 0.09],
      then: (audio) => {
        lamp ??= nearestLamp(at, 2.6) ?? nearestLamp(at, 2.6, false);
        audio.fixture('cord', lamp ? !lamp.on : true);
        if (lamp) light([lamp], !lamp.on, audio);
      },
    },
    () => {
      line(x, top, z, x, top - drop, z, 0.0025, c);
      add('cap', x, top - drop - 0.022, z, 0.026, 0.044, 0.026, 0xf4ecd9, 'white', pi);
    },
  );
  pole(x, top - 0.006, z, 0.022, 0.012, 0xf4ecd9);
}
export { brass, capture, tintPart, lamps };

// ---- Under and behind ---------------------------------------------------
// What has rolled under a bed or a sofa or slipped down behind a chest:
// a few small things on the floor of a footprint w by d centred at (x, z).
const strays = [
  // a dime and a penny
  (x, z, a) => {
    pole(x, 0.0009, z, 0.009, 0.0018, 0xb9bcb8, 'white', 'metal');
    pole(x + 0.03 * Math.cos(a), 0.0009, z + 0.03 * Math.sin(a), 0.0095, 0.0018, 0xa8673a, 'white', 'metal');
  },
  // a coat button
  (x, z) => {
    pole(x, 0.0018, z, 0.011, 0.0036, 0x3b2a22);
    for (const [u, v] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ])
      pole(x + u * 0.003, 0.0037, z + v * 0.003, 0.0012, 0.0004, 0x120c0a);
  },
  // a hairpin
  (x, z, a) => {
    const c = Math.cos(a) * 0.05,
      s = Math.sin(a) * 0.05;
    line(x, 0.0008, z, x + c, 0.0008, z + s, 0.0007, 0x1c1a1a, 'tenon');
    line(x, 0.0008, z + 0.003, x + c * 0.9, 0.0008, z + s * 0.9 + 0.003, 0.0007, 0x1c1a1a, 'tenon');
  },
  // a marble
  (x, z) => ball(x, 0.008, z, 0.016, 0.016, 0.016, 0x3e7fb0, 'white', 'glass'),
  // a sock, balled
  (x, z, a) => add('cushion', x, 0.018, z, 0.11, 0.036, 0.08, [0x8c3b32, 0x5b6f8a, 0xd6d0c2][Math.floor(a * 3) % 3], 'velvet', 0, a),
  // a playing card, face up: the seven of hearts
  (x, z, a) =>
    group(x, 0.0006, z, a, () => {
      box(0, 0, 0, 0.063, 0.0012, 0.088, 0xf4f0e6);
      for (let k = 0; k < 7; k++) box(((k % 2) - 0.5) * 0.024, 0.0007, (Math.floor(k / 2) - 1.5) * 0.019, 0.008, 0.0004, 0.008, 0xb3261c);
    }),
  // a pencil stub
  (x, z, a) => line(x, 0.0035, z, x + 0.09 * Math.cos(a), 0.0035, z + 0.09 * Math.sin(a), 0.0036, 0xd9a72f, 'pole'),
  // grey fluff
  (x, z, a) => {
    add('cushion', x, 0.014, z, 0.07, 0.028, 0.05, 0x8d8780, 'velvet', 0, a);
    add('cushion', x + 0.04, 0.01, z + 0.02, 0.045, 0.02, 0.035, 0x958f88, 'velvet', 0, -a);
  },
  // somebody's larder: seeds and a crust heaped by a bottle cap
  (x, z) => {
    pole(x, 0.003, z, 0.014, 0.006, 0xb3261c, 'white', 'metal');
    for (let k = 0; k < 9; k++) ball(x + 0.03 + 0.012 * Math.cos(k * 2.4), 0.003, z + 0.012 * Math.sin(k * 2.4), 0.007, 0.005, 0.005, k % 3 ? 0xcaa36a : 0x6a4a2a);
    box(x + 0.065, 0.006, z - 0.01, 0.03, 0.012, 0.02, 0xc58c4a, 'white', 0.4);
  },
  // a paper clip
  (x, z, a) => add('loop', x, 0.0008, z, 0.03, 0.012, 0.0016, 0xb4b6b3, 'white', half, a),
];
export function lost(x, z, w, d, seed, n = 3) {
  const used = new Set();
  for (let k = 0; k < n; k++) {
    let pick = Math.floor(chance(seed, k) * strays.length);
    while (used.has(pick)) pick = (pick + 1) % strays.length;
    used.add(pick);
    const u = (chance(seed, k + 10) - 0.5) * w,
      v = (chance(seed, k + 20) - 0.5) * d;
    strays[pick](x + u, z + v, chance(seed, k + 30) * pi * 2);
  }
}
// The underside of a bed or a drawer: what the joiner pencilled there.
const sums = [
  ['2′ 6 + 4′ 3', '= 6′ 9'],
  ['74½ less ⅝', '73⅞  ✓'],
  ['No 7  head end', '14 × ¾ = 10½'],
  ['rail 6′ 4½', 'slats 11 @ 3½'],
];
sums.forEach((rows, k) => cell('sum' + k, 2, (c, w, h) => lines(c, w, h, (px) => hand('joiner', px, 'pencil'), rows, 0.06)));
export function pencilled(x, y, z, w, seed) {
  tag('sum' + (seed % sums.length), x, y, z, w, chance(seed, 3) * 0.6 - 0.3, half);
}
