import { box, wall, ball, plane, line, group, pi, add, pole } from './render.js';
import { iron, brass, cream, label, glow } from './block.js';
import { floors, roof, plans, entrances, frontPost, backWall, studioLobby } from './geography.js';

const paint = [0x614131, 0x41604d, 0x1c5149, 0x47575c, 0x713425, 0x39455d, 0x452d2a, 0x264b43];
const wood = [0xc78753, 0xdebb84, 0xbc976b, 0x997249];
const plaster = [0xd5b58c, 0x98a79e, 0xd2bea1, 0xbcb296, 0xdac0a6, 0x8f8588, 0xe2cda2, 0xb3a788];
const directory = [
  ['R. Ellison', 'Mina  /  Theo', 'Zoe  /  Ken'],
  ['L. Byrne', 'J. & S. Park', 'Mrs. Park'],
  ['I. Mora', 'Jules  /  Imani', 'Fern Dalton'],
  ['S. Bell', 'O. & B. West', 'V. Low'],
  ['M. Adler', 'Ari & Luis', 'C. Reed'],
  ['J. Lee', 'Kay  /  Rosie', 'Hal  /  Mel'],
  ['A. North', 'Gia & Gita', 'D. Ruiz'],
  ['E. Vega', 'N. Evans  /  S. Cole', 'A. Rao'],
];
function sign(key, text, w, h, x, y, z, face = 1) {
  box(x, y, z, w + 0.035, h + 0.027, 0.023, brass);
  plane(
    x,
    y,
    z + face * 0.014,
    w,
    h,
    cream,
    label(key, text, '#302823', cream, 'Georgia', w / h),
    face > 0 ? 0 : pi,
    0,
    0,
    'sign',
  );
}
function light(x, z, height, trim, variant) {
  const y = 2.55;
  line(x, height, z, x, y + 0.09, z, 0.013, iron);
  if (variant === 0) add('cap', x, y + 0.097, z, 0.39, 0.138, 0.39, trim);
  else pole(x, y + 0.14, z, 0.119, 0.07, brass);
  ball(x, y, z, 0.224, variant === 1 ? 0.351 : 0.22, 0.224, 0xffce7b, 'white', 'glow');
  if (variant === 2) {
    pole(x, y - 0.13, z, 0.116, 0.036, brass);
    for (const s of [-1, 1]) box(x + s * 0.117, y, z, 0.011, 0.27, 0.014, brass);
  }
  glow(x, y, z, 0.82);
}

function mail(id) {
  box(0, 1.43, 0, 1.079, 0.959, 0.142, paint[id]);
  for (let k = 0; k < 3; k++) {
    const y = 1.134 + k * 0.294;
    box(0, y, -0.071, 1.026, 0.271, 0.035, wood[id % 4], 'wood');
    box(0, y + 0.059, -0.099, 0.681, 0.045, 0.022, iron);
    sign('mail' + id + k, k + 2 + '   ' + directory[id][k], 0.537, 0.087, 0, y - 0.052, -0.112, -1);
    ball(0.399, y, -0.112, 0.044, 0.042, 0.04, brass);
    if ((k + id) % 3 === 2)
      box(-0.11, y + 0.078, -0.115, 0.247, 0.083, 0.004, cream, 'white', 0, -0.42, 0.024);
  }
}

// The lobby and shop have independent jambs, glazing and street access.
export function lobby(id) {
  const { street: s, entry: x } = plans[id];
  const trim = paint[id];
  const inner = s * frontPost;
  wall(inner, 1.93, -3.96, 0.128, 3.86, 7.92, plaster[id]);
  wall((inner + s * 4.5) / 2, 2.793, 0, 4.5 - frontPost, 1.04, 0.27, trim);
  for (const edge of [inner, s * 4.46]) {
    wall(edge, 1.16, 0.01, 0.105, 2.32, 0.32, trim);
    for (const y of [0.19, 2.16]) box(edge, y, 0.033, 0.154, 0.109, 0.374, brass);
  }
  sign('lobby' + id, 44 + id + '|APARTMENTS', 0.823, 0.316, s * 3.975, 2.488, 0.147);
  box(s * 3.49, 1.412, 0.172, 0.123, 0.36, 0.047, iron);
  for (let k = -1; k <= 1; k++) ball(s * 3.49, 1.412 + 0.105 * k, 0.194, 0.056, 0.056, 0.045, brass);
  // One leaf swung in. A transom and low kick plate pick up the street light.
  group(s * 4.434, 0, -0.476, (s * pi) / 2, () => {
    wall(0, 1.137, 0, 0.91, 2.266, 0.052, trim);
    box(0, 1.502, -0.028, 0.697, 1.096, 0.018, 0x3f4c47);
    for (const a of [-1, 0, 1]) box(a * 0.215, 1.502, -0.051, 0.017, 1.131, 0.019, brass);
    box(0, 0.156, -0.034, 0.836, 0.196, 0.013, brass);
    ball(s * 0.364, 0.973, -0.078, 0.083, 0.081, 0.095, brass);
  });
  box(s * 4.17, 0.002, -4.021, 1.286, 0.004, 7.83, 0xe7ccac, id % 2 ? 'stone' : 'wood');
  group(s * 4.727, 0, -1.917, (-s * pi) / 2 + pi, () => mail(id));
  for (const y of [0.136, 1.13, 2.847]) box(s * 3.567, y, -4, 0.064, 0.078, 7.84, trim);
  for (const z of [-2.19, -5.85]) light(x, z, 3.88, trim, id % 3);
  for (const z of [-3.06, -4.882, -6.704]) {
    box(inner + s * 0.126, 2.586, z, 0.163, 2.704, 0.171, trim, 'wood');
    box(s * 4.153, 2.821, z, 1.337, 0.106, 0.172, trim, 'wood');
  }
}

export function shopBack(id, accent, h = 3.96) {
  const { entry, street } = plans[id];
  const left = street < 0 ? -4.82 : entry - 0.56;
  const right = street > 0 ? 4.82 : entry + 0.56;
  for (const [a, b] of [
    [-4.95, left],
    [right, 4.95],
  ]) {
    const mid = (a + b) / 2,
      span = b - a;
    wall(mid, h / 2, -backWall, span, h, 0.12, accent, id === 2 ? 'brick' : 'white');
    if (id !== 2) {
      box(mid, 0.552, -7.858, span, 1.104, 0.047, 0x956349, 'wood');
      for (const y of [0.084, 1.113, 3.35]) box(mid, y, -7.79, span, 0.096, 0.095, 0x956349, 'wood');
    }
  }
  wall((left + right) / 2, (h + 2.374) / 2, -backWall, right - left, h - 2.374, 0.12, accent);
  for (const x of [left, right]) box(x, 1.204, -backWall, 0.075, 2.408, 0.248, paint[id]);
  box(entry, 2.393, -backWall, 1.266, 0.091, 0.244, paint[id]);
  sign(
    'wayUp' + id,
    street ? 'STAIRS  ↑' : 44 + id + '    •    APARTMENTS',
    1.066,
    0.181,
    entry,
    2.591,
    -7.852,
  );
  if (!street) group(entry < 0 ? 2.72 : -2.413, 0, -8.061, 0, () => mail(id));
}

const half = 0.526;
function flatDoor(id, j, e, number, names) {
  const trim = paint[id],
    timber = wood[id % 4];
  const { closed } = e;
  const suffix = names.length > 1 ? 'AB'[number] : '';
  const key = id + '-' + j + suffix;
  const hinge = number ? 1 : -1;
  wall(0, 2.746, 0, 2 * half, 0.808, 0.12, plaster[id]);
  for (const s of [-1, 1]) {
    wall(s * half, 1.188, 0, 0.083, 2.376, 0.184, trim);
    box(s * half, 1.181, -0.095, 0.02, 2.362, 0.015, brass);
  }
  for (let k = 0; k < 2; k++) box(0, 2.344 + k * 0.054, 0, 1.158 + k * 0.084, 0.065, 0.194, trim);
  sign('flat' + key, j + 1 + suffix + '    •    ' + names[number], 0.781, 0.132, 0, 2.551, -0.095, -1);
  // Hinged leaves open flat against the return. Closed doors admit a 7 cm visitor.
  const gap = 0.098;
  group(closed ? 0 : hinge * 0.488, 0, closed ? 0 : 0.49, closed ? 0 : (hinge * pi) / 2, () => {
    wall(0, (2.34 + gap) / 2, 0, 0.969, 2.34 - gap, 0.065, trim);
    for (const f of [-1, 1]) {
      for (const [y, h] of [
        [0.586, 0.691],
        [1.654, 1.046],
      ]) {
        for (const s of [-1, 1]) {
          box(s * 0.214, y, f * 0.042, 0.371, h, 0.021, timber, 'wood');
          box(s * 0.214, y, f * 0.056, 0.317, h - 0.063, 0.015, trim);
        }
      }
      box(-hinge * 0.396, 1.006, f * 0.044, 0.088, 0.221, 0.028, brass);
      ball(-hinge * 0.396, 1.041, f * 0.099, 0.084, 0.084, 0.095, brass);
    }
    add('pole', 0, 1.538, -0.034, 0.022, 0.084, 0.022, brass, 'white', pi / 2);
    for (const y of [0.355, 1.82]) pole(hinge * 0.484, y, 0.018, 0.022, 0.117, brass);
  });
  // Keep doormats flush so even the smallest camera can read the fibres.
  plane(0, 0.0006, -0.329, 0.937, 0.493, 0xc09c78, 'woven' + ((id + j + number) % 8), 0, -pi / 2);
}

function entrancesAt(id, j) {
  const doors = entrances[id][j - 1];
  const names = directory[id][j - 1].split('  /  ');
  function panel(a, b) {
    const x = (a + b) / 2,
      w = b - a;
    wall(x, 1.575, -backWall, w, 3.15, 0.12, plaster[id]);
    for (const side of [-1, 1])
      box(x, 0.083, -backWall + side * 0.078, w, 0.143, 0.041, wood[id % 4], 'wood');
    box(x, 1.087, -8.011, w, 0.051, 0.042, paint[id]);
  }
  if (doors[0].side) {
    panel(-4.912, -studioLobby);
    panel(studioLobby, 4.912);
    wall(0, 1.575, -6.4, 2 * studioLobby, 3.15, 0.12, plaster[id]);
    sign('newsroom', 'THE NEWSROOM|←  Mel       Hal  →', 0.888, 0.34, 0, 1.625, -6.479, -1);
    light(0, -7.088, 3, paint[id], 0);
  }
  let edge = -4.912;
  for (const [number, e] of doors.entries()) {
    const recess = backWall - e.depth;
    if (e.side) {
      for (const d of [6.517, 7.817]) wall(e.u, 1.575, -d, 0.12, 3.15, 0.282, plaster[id]);
    } else {
      const offset = half + (recess ? 0.06 : 0);
      panel(edge, e.u - offset);
      edge = e.u + offset;
      if (recess)
        for (const s of [-1, 1])
          wall(e.u + s * offset, 1.575, -backWall + recess / 2, 0.12, 3.15, recess + 0.12, plaster[id]);
    }
    group(e.u, 0, -e.depth, (e.side * pi) / 2, () => flatDoor(id, j, e, number, names));
  }
  if (!doors[0].side) panel(edge, 4.912);
}

// The rear bay beside a return stair is usable floor area. Low shelves,
// parcels and drying racks leave room to turn into the bay at full size.
function nook(id, j, p) {
  const edge = p.end + 1.19;
  const w = 4.82 - edge,
    x = p.dir * (edge + w / 2);
  const timber = wood[id % 4],
    trim = paint[id];
  const rack = id === 6 || id === 4;
  wall(x, 0.236, -10.639, w - 0.13, 0.472, 0.539, trim, 'wood');
  box(x, 0.487, -10.638, w - 0.073, 0.041, 0.579, timber, 'wood');
  const kind = ['Parcel shelf', 'Coat check', 'Steam heat', 'Book exchange'];
  const title = kind[id === 1 ? 0 : id === 3 ? 1 : id === 4 ? 2 : 3];
  if (rack) {
    const count = Math.floor((w - 0.25) / 0.118);
    for (let k = 0; k < count; k++) {
      const X = x + (k - (count - 1) / 2) * 0.118;
      if (id === 4) {
        add('cushion', X, 0.946, -10.657, 0.096, 0.868, 0.332, 0x99998c);
        for (const y of [0.613, 1.268]) box(X, y, -10.665, 0.121, 0.116, 0.127, iron);
      } else {
        for (let m = 0; m < 3; m++) {
          if ((k * 7 + j + m * 3) % 13 === 2) continue;
          const y = 0.513 + m * 0.416,
            h = 0.257 + 0.072 * Math.sin(k * m + j * 7 + k);
          const tone = [0x55262c, 0xae8550, 0x274c4d, 0x27354c, 0x807f4b][(k * 3 + m + j) % 5];
          box(X, y + h / 2, -10.673, 0.105, h, 0.303, tone);
          box(X, y + h * 0.72, -10.514, 0.102, 0.014, 0.009, brass);
        }
      }
    }
    if (id === 6) for (const y of [0.899, 1.315]) wall(x, y, -10.653, w - 0.09, 0.047, 0.483, timber, 'wood');
  } else if (id === 1) {
    for (let k = 0; k <= j; k++) {
      const X = x + (k - j / 2) * 0.582;
      wall(X, 0.637, -10.659, 0.478, 0.256, 0.381, 0xbb8344);
      box(X, 0.643, -10.657, 0.037, 0.257, 0.389, 0xdebb8a);
      box(X + 0.141, 0.65, -10.462, 0.146, 0.063, 0.011, cream);
    }
  } else {
    box(x, 1.535, -10.882, w - 0.188, 0.127, 0.142, timber, 'wood');
    for (let k = -1; k < 2; k++) {
      const X = x + k * 0.581;
      line(X, 1.536, -10.86, X, 1.623, -10.666, 0.023, brass);
      if ((k + j) % 3 === 0) {
        line(X, 1.602, -10.681, X, 1.476, -10.68, 0.008, iron);
        for (const s of [-1, 1]) line(X, 1.47, -10.68, X + s * 0.215, 1.357, -10.68, 0.014, timber);
        line(X - 0.215, 1.357, -10.68, X + 0.215, 1.357, -10.68, 0.014, timber);
      }
    }
  }
  sign('bay' + id, title, 0.75, 0.117, x, 1.978, -10.898);
  light(x, -10, 3.05, trim, j % 3);
}
function landing(id, j, p, h) {
  const trim = paint[id],
    timber = wood[id % 4];
  const stone = [1, 2, 4, 7].includes(id);
  const slab = (a, b, c, d) => {
    box(
      (p.dir * (a + b)) / 2,
      -0.075,
      -(c + d) / 2,
      b - a,
      0.15,
      d - c,
      stone ? plaster[id] : timber,
      stone ? 'stone' : 'wood',
    );
  };
  slab(-4.925, 4.925, j || id === 2 ? 8 : 7.935, p.divide);
  slab(-4.925, p.start, p.divide, 10.947);
  slab(p.end + (p.turn ? 1.19 : 0), 4.925, p.divide, 10.947);
  if (j) entrancesAt(id, j);
  for (const x of [-3.29, 0, 3.29]) light(x, -p.hall, h, trim, id % 3);
  for (const d of [8.124, p.divide - 0.17])
    box(0, -0.001, -d, 9.72, 0.003, stone ? 0.052 : 0.017, stone ? trim : brass);
  const stop = p.end + (p.turn ? 1.19 : 0),
    span = stop - p.start;
  const z = -p.divide + 0.063;
  const mid = (p.dir * (stop + p.start)) / 2;
  box(mid, 0.569, z, span, 1.136, 0.028, trim, stone ? 'white' : 'wood');
  if (stone) {
    for (let k = 1; k < span / 0.33; k++)
      box(p.dir * (p.start + 0.33 * k), 0.537, z + 0.016, 0.009, 1.059, 0.008, plaster[id]);
    for (let k = 1; k < 7; k++) box(mid, 0.16 * k, z + 0.016, span, 0.008, 0.009, plaster[id]);
  } else
    for (let k = 0.131; k < span; k += 0.31)
      box(p.dir * (p.start + k), 0.557, z + 0.023, 0.043, 0.966, 0.022, timber);
  for (const y of [0.071, 1.072, 1.16]) box(mid, y, z + 0.024, span, 0.046, 0.057, brass);
  sign(
    'hall' + id + j,
    44 + id + ' HUDSON   /   ' + (j ? 'FLOOR ' + (j + 1) : 'LOBBY'),
    1.164,
    0.176,
    mid,
    1.647,
    z + 0.023,
  );
  for (const up of [true, false]) {
    if (up ? j === 3 : j === 0) continue;
    const direction = up || p.turn ? p.dir : -p.dir;
    const x = mid + direction * (span / 2 - 0.494);
    const word = up ? 'UP' : 'DOWN';
    // Seen from the hall, positive local X is to the right.
    sign(
      word + direction,
      direction > 0 ? word + '  →' : '←  ' + word,
      0.56,
      0.139,
      x,
      up ? 1.829 : 1.47,
      z + 0.019,
    );
  }
  if (p.turn) nook(id, j, p);
}
function flight(id, p, from, to, z, level, rise, j) {
  const trim = paint[id],
    timber = wood[id % 4];
  const run = Math.abs(to - from),
    length = Math.hypot(rise, run);
  const dir = Math.sign(to - from),
    angle = dir * Math.atan(rise / run);
  const count = Math.round(rise / 0.16),
    mid = (to + from) / 2;
  const width = p.lane - 0.032;
  for (let k = 0; k < count; k++) {
    const x = from + (dir * ((k + 0.5) * run)) / count,
      y = level + ((k + 1) * rise) / count;
    for (const s of [-1, 1]) {
      const edge = -z + s * (width / 2 - 0.044);
      box(x, y - 0.116, edge, run / count + 0.001, 0.215, 0.088, timber, 'wood');
      box(x - (dir * (run / count - 0.028)) / 2, y - 0.008, edge, 0.026, 0.014, 0.088, brass);
    }
  }
  // Place the runner surface exactly on the walkable plane. This matters
  // when looking up a stair from a few millimetres above the pile.
  const runner = width - 0.176;
  const stripe = (depth, w, c, y, thick) =>
    box(mid, level + rise / 2 + y / Math.cos(angle), -depth, length, thick, w, c, 'white', 0, 0, angle);
  stripe(z, width, timber, -0.138, 0.212);
  stripe(z, runner, trim, -0.017, 0.034);
  for (const s of [-1, 1]) {
    stripe(z + s * (runner / 2 - 0.048), 0.019, brass, -0.0005, 0.002);
    const d = z + s * (width / 2 - 0.088);
    line(from, level + 1, -d, to, level + rise + 1, -d, 0.033, id % 2 ? timber : brass);
    for (let k = 0; k <= 4; k++) {
      const x = from + (dir * run * k) / 4,
        y = level + 1 + (rise * k) / 4;
      line(x, y, -d, x, y - 0.107, -d - s * 0.101, 0.018, iron);
    }
  }
  if (p.turn && z === p.near) return;
  const qty = p.turn ? 1 : 3;
  for (let k = 0; k < qty; k++) {
    const t = (k + 0.5) / qty;
    const x = from + t * (to - from),
      y = level + 1.59 + t * rise;
    box(x, y, -10.894, 0.432, 0.306, 0.059, trim);
    sign(
      'landing' + j + dir,
      dir > 0 ? j + 1 + '  →  ' + (j + 2) : j + 2 + '  ←  ' + (j + 1),
      0.376,
      0.137,
      x,
      y,
      -10.848,
    );
    ball(x, y + 0.259, -10.801, 0.153, 0.136, 0.153, cream, 'white', 'glow');
    glow(x, y + 0.259, -10.801, 0.561);
  }
}
export function stairs(i, left, id) {
  const p = plans[id],
    { dir, divide, start, end, turn, lane } = p;
  const front = dir * start,
    rear = dir * end,
    run = end - start;
  const color = plaster[id];
  for (const side of [-1, 1]) wall(side * 4.93, roof / 2, -9.47, 0.14, roof, 3.03, 0x825c43, 'brick');
  wall(0, roof / 2, -11, 10, roof, 0.16, color, id % 2 ? 'brick' : 'white');
  box(0, roof - 0.074, -9.48, 10, 0.14, 3.04, cream);
  const span = run + (turn ? 1.19 : 0);
  wall(front + (dir * span) / 2, roof / 2, -divide, span, roof, 0.109, color);
  if (turn) {
    wall(rear + dir * 1.19, roof / 2, -divide - lane, 0.095, roof, 2 * lane, color);
    wall((front + rear) / 2, roof / 2, -divide - lane, run, roof, 0.084, color);
  }
  // Block off the underside at ground level and the headroom above the last flight.
  const under = floors[1] - 0.31;
  wall(turn ? front : rear, under / 2, -p.far, 0.097, under, lane, color);
  wall(front, roof - 1.575, -p.near, 0.097, 3.15, lane, color);
  for (const [j, level] of floors.entries()) {
    const h = (floors[j + 1] ?? roof) - level;
    group(0, level, 0, 0, () => landing(id, j, p, h));
    if (j === 3) break;
    const rise = turn ? h / 2 : h;
    flight(id, p, front, rear, p.near, level, rise, j);
    if (turn) {
      box(
        rear + 0.595 * dir,
        level + rise - 0.073,
        -divide - lane,
        1.19,
        0.146,
        2 * lane,
        wood[id % 4],
        'wood',
      );
      flight(id, p, rear, front, p.far, level + rise, rise, j);
    }
  }
}
