import { hand, typed } from './handwriting.js';
import { touch } from './touch.js';
import { notices } from './notices.js';
import { saddle, leafEdge } from './saddles.js';
import { canvas, box, wall, ball, plane, line, group, pi, add, pole, capture, tintPart, point, eye } from './render.js';
import { swing, lightSwitch } from './works.js';
import { viewer, scope } from './peephole.js';
import { iron, brass, cream, label, glow } from './block.js';
import {
  floors,
  roof,
  headroom,
  headhouses,
  plans,
  entrances,
  frontPost,
  backWall,
  studioLobby,
  stairPortal,
} from './geography.js';
import { doorways } from './feats.js';

const paint = [0x614131, 0x41604d, 0x1c5149, 0x47575c, 0x713425, 0x39455d, 0x452d2a, 0x264b43];
const wood = [0xc78753, 0xdebb84, 0xbc976b, 0x997249];
export const plaster = [0xd5b58c, 0x98a79e, 0xd2bea1, 0xbcb296, 0xdac0a6, 0x8f8588, 0xe2cda2, 0xb3a788];
const directory = [
  ['R. Ellison', 'Clara  /  Theo', 'Zoe  /  Ken'],
  ['L. Byrne', 'J. & S. Park', 'Mrs. Park'],
  ['I. Mora', 'Jules  /  Imani', 'Fern Dalton'],
  ['S. Bell', 'O. & B. West', 'V. Low'],
  ['M. Adler', 'Ari & Luis', 'C. Lewis'],
  ['J. Lee', 'Kay  /  Rosie', 'Hal  /  Mel'],
  ['A. North', 'Gia & Gita', 'D. Ruiz'],
  ['E. Vega', 'N. Evans  /  D. Cole', 'A. Rao'],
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
      const high = [0.38, 0.86, 0, 1.097, 1.253, 1.031, 0.624, 1.134][id],
        plank = id === 3 || id === 5 ? 'white' : 'wood';
      const finish = id === 5 ? 0x532733 : id === 1 ? cream : id === 3 ? 0xb13c26 : 0x956349;
      box(mid, high * 0.5, -7.858, span, high, 0.047, finish, plank);
      for (const y of [0.084, high]) box(mid, y, -7.811, span, 0.076, 0.07, finish, plank);
    }
  }
  wall(
    (left + right) / 2,
    (h + 2.374) / 2,
    -backWall,
    right - left,
    h - 2.374,
    0.12,
    accent,
    id === 2 ? 'brick' : 'white',
  );
  if (id === 2) {
    // A divided fanlight saved from the old back office.
    box(entry, 2.855, -7.854, 1.241, 0.9, 0.093, paint[id], 'wood');
    box(entry, 3.032, -7.801, 1.104, 0.417, 0.021, 0x573727);
    for (let k = -2; k <= 2; k++) {
      box(entry + 0.211 * k, 3.029, -7.789, 0.182, 0.36, 0.011, 0xac7233);
      box(entry + 0.211 * k, 3.048, -7.782, 0.16, 0.297, 0.012, 0xe8b064, 'white', 0, 0, 0, 'vitrine');
    }
    box(entry, 3.314, -7.846, 1.33, 0.056, 0.175, 0x604333, 'wood');
    box(entry, 2.586, -7.786, 1.177, 0.273, 0.046, 0xb79b64);
  }
  for (const x of [left, right]) box(x, 1.204, -backWall, 0.075, 2.408, 0.248, paint[id]);
  box(entry, 2.393, -backWall, 1.266, 0.091, 0.244, paint[id]);
  sign(
    'wayUp' + id,
    street ? 'STAIRS  ↑' : 44 + id + '    •    APARTMENTS',
    1.066,
    0.181,
    entry,
    2.591,
    id === 2 ? -7.746 : -7.852,
  );
  // Remains of a now-removed "Side B Rentals" sign. Its cleaner
  // paint and pair of anchors read at arm's length.
  lightSwitch(id === 0 ? -0.697 : entry > 1 ? entry - 0.779 : entry + 0.779, 1.405, -7.875, 0, {
    plate: paint[id],
    hall: true,
  });
  if (id === 0) {
    canvas(
      'oldScrews',
      596,
      354,
      (c, w, h) => {
        c.fillStyle = '#d5c2a11f';
        c.fillRect(6, 7, w - 16, h - 11);
        c.strokeStyle = '#1a181679';
        c.lineWidth = 2;
        c.strokeRect(6, 7, w - 16, h - 11);
        c.translate(36, 55);
        c.rotate(-0.037);
        for (let i = 0; i < 18; i++) {
          c.fillStyle = i % 3 ? '#110e1256' : '#d4c1bb73';
          c.fillRect(47 + 17 * i, 58 + ((i * 67) % 146), 37 + i * 4, 0.94);
        }
        c.fillStyle = '#fff7e0b4';
        c.fillRect(48, 65, 134, 53);
        c.fillStyle = '#282326';
        c.font = 'bold 16px Courier';
        c.fillText('27 May 94', 56, 88);
        c.fillText('JACK + R.', 56, 108);
      },
      false,
      137000,
    );
    plane(0, 1.625, -7.878, 0.847, 0.504, 0xffffff, 'oldScrews', 0, 0, 0, 'scar');
    for (let s of [-1, 1]) {
      add('pole', s * 0.352, 1.818, -7.88, 0.023, 0.013, 0.023, 0x281714, 'white', pi / 2);
      box(s * 0.352, 1.821, -7.865, 0.023, 0.004, 0.041, iron, 'white', 0, 0, s * 0.377);
    }
  }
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
  saddle(id, j, number, hinge, gap, closed, trim);
  if (id === 1 && j === 2) {
    canvas(
      'growth',
      165,
      1344,
      (c, w, h) => {
        const names = ['Lou', 'Robin'];
        c.font = hand('joe', 22, 'pencil');
        for (let i = 0; i < 8; i++) {
          const y = 1267 - i * 151 + 27 * Math.sin(i * 11);
          const s = i % 2,
            x = s ? 72 : 3;
          c.save();
          c.translate(x, y);
          c.rotate(0.059 * Math.sin(i * 4.617));
          c.fillStyle = s ? '#75251d' : '#2b3645';
          c.fillRect(0, 0, 63 + s * 18, 3);
          c.fillText(names[s], 0, -6);
          c.fillText('Oct ' + (23 + (i >> 1)), 0, 24);
          c.restore();
        }
      },
      false,
      94000,
    );
    box(0.533, 1.127, 0.102, 0.079, 0.719, 0.016, 0xd1b38b);
    box(0.533, 1.127, 0.11, 0.069, 0.706, 0.001, 0xe1c99a);
    plane(0.533, 1.127, 0.1115, 0.077, 0.689, 0xffffff, 'growth', 0, 0, 0, 'sign');
  }
  // The leaf hangs on its pins and swings back flat against the return.
  // A door found shut is on the latch, or bolted on the inside. A bolted
  // one opens for whoever has come in under it, and then stays unbolted.
  const leafY = (2.34 + gap) / 2,
    leafH = 2.34 - gap;
  const origin = point(0, 0, 0),
    inward = point(0, 0, 1).sub(origin);
  let bolted = closed && (id * 3 + j + number) % 3 === 0;
  const spill = closed
    ? capture(() => {
        const gapTint = (id + j) % 3 ? 0xffb353 : 0xffdb98;
        plane(0, 0.00092, -0.149, 1.126, 1.186, gapTint, 'white', 0, -pi / 2, 0, 'lightgap');
        plane(0, 0.043, -0.049, 1.036, 0.094, gapTint, 'white', 0, 0, 0, 'lightgap');
      })
    : [];
  const leaf = swing(
    hinge * 0.488,
    0,
    0,
    (hinge * pi) / 2,
    {
      open: !closed,
      title: ['Open door', 'Close door', 'Try door'],
      shut: [0, leafY, 0, 0.969, leafH, 0.065],
      ajar: [hinge * 0.488, leafY, 0.488, 0.065, leafH, 0.969],
      time: 0.62,
      then(open) {
        e.closed = !open;
        // The line of light under a shut door goes when it stands open.
        for (const part of spill) tintPart(part, open ? 0 : 1);
      },
    },
    () => {
      // Drawn as it hangs shut, about the middle of the opening.
      {
        box(0, leafY, 0, 0.969, leafH, 0.065, trim, 'limewash');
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
          // The keyhole of the old rim lock, on its own escutcheon a hand
          // below the knob.
          box(-hinge * 0.396, 0.845, f * 0.0345, 0.03, 0.066, 0.006, brass);
          add('pole', -hinge * 0.396, 0.853, f * 0.0379, 0.0085, 0.0016, 0.0085, 0x0b0b0d, 'white', pi / 2);
          box(-hinge * 0.396, 0.84, f * 0.038, 0.0048, 0.021, 0.0012, 0x0b0b0d);
        }
        // The viewer, at the height of an eye.
        add('pole', 0, 1.6, -0.019, 0.022, 0.044, 0.022, brass, 'white', pi / 2);
        add('pole', 0, 1.6, -0.0415, 0.012, 0.002, 0.012, 0x1b1d22, 'white', pi / 2);
        add('pole', 0, 1.6, 0.0335, 0.03, 0.004, 0.03, brass, 'white', pi / 2);
        add('pole', 0, 1.6, 0.036, 0.013, 0.002, 0.013, 0x1b1d22, 'white', pi / 2);
        notices(id, j, number, hinge);
        for (const y of [0.355, 1.82]) pole(hinge * 0.484, y, 0.018, 0.022, 0.117, brass);
        if (closed) {
          // Weatherstrip along the door bottom, polished at foot height.
          for (let s of [-1, 1]) box(0, gap + 0.008, 0.0331 * s, 0.961, 0.014, 0.0024, id % 3 ? 0x836141 : iron);
          leafEdge(id, j, number, hinge, gap, trim);
        }
      }
    },
  );
  Object.defineProperty(leaf, 'locked', {
    get() {
      if (!bolted) return false;
      if (eye.position.clone().sub(origin).dot(inward) > 0) {
        bolted = false;
        return false;
      }
      return 'Locked, maybe there’s another way in…';
    },
  });
  viewer(1.6, leaf);
  doorways.push({ origin, inward, across: point(1, 0, 0).sub(origin), leaf, bolted: () => bolted });
  // From the hall the keyhole gives a narrow piece of the room, at the
  // height of the lock. It is the only look a bolted door allows.
  scope(-hinge * 0.396, 0.845, -0.066, {
    kind: 'keyhole',
    title: ['Look through the keyhole', 'Step back'],
    at: [-hinge * 0.396, 0.845, 0.05],
    toward: [-hinge * 0.396 * 0.4, 0.86, 2.5],
    box: [0.09, 0.09, 0.066],
    reach: 1.3,
    fine: 0.25,
    hiddenBy: [-hinge * 0.396, 1.041, -0.099, 0.056],
    id: 'keyhole',
    ready: () => leaf.state.s === 0 && leaf.state.goal === 0,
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
      wall(x, 0.078, -backWall + side * 0.078, w, 0.156, 0.041, wood[id % 4], 'wood');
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
  const { lo, hi, w, center } = j === 4 ? headhouses[id] : { lo: -4.925, hi: 4.925, w: 9.85, center: 0 };
  slab(lo, hi, j || id === 2 ? 8 : 7.935, p.divide);
  slab(lo, p.start, p.divide, 10.947);
  slab(p.end + (p.turn ? 1.19 : 0), hi, p.divide, 10.947);
  if (j && j < 4) entrancesAt(id, j);
  for (const x of [-0.33, 0, 0.33]) light(center + x * w, -p.hall, h, trim, id % 3);
  for (const d of [8.124, p.divide - 0.17])
    box(center, -0.001, -d, w - 0.13, 0.003, stone ? 0.052 : 0.017, stone ? trim : brass);
  const stop = p.end + (p.turn ? 1.19 : 0),
    span = stop - p.start;
  const z = -p.divide + 0.063;
  const mid = (p.dir * (stop + p.start)) / 2;
  wall(mid, 0.569, z, span, 1.136, 0.028, trim, stone ? 'white' : 'wood');
  if (stone) {
    for (let k = 1; k < span / 0.33; k++)
      box(p.dir * (p.start + 0.33 * k), 0.537, z + 0.016, 0.009, 1.059, 0.008, plaster[id]);
    for (let k = 1; k < 7; k++) box(mid, 0.16 * k, z + 0.016, span, 0.008, 0.009, plaster[id]);
  } else
    for (let k = 0.131; k < span; k += 0.31)
      wall(p.dir * (p.start + k), 0.557, z + 0.023, 0.043, 0.966, 0.022, timber);
  for (const y of [0.071, 1.072, 1.16]) wall(mid, y, z + 0.024, span, 0.046, 0.057, brass);
  sign(
    'hall' + id + j,
    44 + id + ' HUDSON   /   ' + (j === 4 ? 'ROOF' : j ? 'FLOOR ' + (j + 1) : 'LOBBY'),
    1.164,
    0.176,
    mid,
    1.647,
    z + 0.023,
  );
  for (const up of [true, false]) {
    if (up ? j === 4 : j === 0) continue;
    const { direction, end } = stairPortal(p, up);
    const x = end - direction * 0.494;
    const word = up ? (j === 3 ? 'ROOF' : 'UP') : 'DOWN';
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
  if (p.turn && j !== 4) nook(id, j, p);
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
      wall(x, y - 0.116, edge, run / count + 0.001, 0.215, 0.088, timber, 'wood');
      wall(x - (dir * (run / count - 0.028)) / 2, y - 0.008, edge, 0.026, 0.014, 0.088, brass);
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
      dir > 0 ? j + 1 + '  →  ' + (j === 3 ? 'R' : j + 2) : (j === 3 ? 'R' : j + 2) + '  ←  ' + (j + 1),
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
  // The rear elevation and its operable openings are shared with the yard.
  const high = roof + headroom[id];
  const span = run + (turn ? 1.19 : 0);
  wall(front + (dir * span) / 2, high / 2, -divide, span, high, 0.109, color);
  if (turn) {
    wall(rear + dir * 1.19, high / 2, -divide - lane, 0.095, high, 2 * lane, color);
    wall((front + rear) / 2, high / 2, -divide - lane, run, high, 0.084, color);
  }
  // Block off the underside at ground level and the headroom above the last flight.
  const under = floors[1] - 0.31;
  wall(turn ? front : rear, under / 2, -p.far, 0.097, under, lane, color);
  wall(front, roof + headroom[id] / 2, -p.near, 0.097, headroom[id], lane, color);
  for (const [j, level] of floors.entries()) {
    const h = (floors[j + 1] ?? high) - level;
    group(0, level, 0, 0, () => landing(id, j, p, h));
    if (j === 4) break;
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

// The buttons and brass pigeonholes draw from the same roster. The
// indirect entrances are on the shop return, so guests can buzz from
// Hudson without looking for the rear stair first.
const intercom = [
  [
    '“Hold two seats in the middle, please. I’m running late.”',
    '“Theo, that’s the third time you’ve forgotten your keys.”',
    'A scale starts. Someone misses the same F twice.',
  ],
  [
    '“Is it the varnish? Careful with the tin.”',
    '“Robin, don’t let him in. He’s still counting!”',
    '“If you’re going downstairs, give the kids their good scissors.”',
  ],
  [
    '“Turn your chin a little. No, sorry, I’m talking to the sitter.”',
    '“Leave it at the door. The night nurse is asleep.”',
    '“You found my sketchbook? Is the walnut still in it?”',
  ],
  [
    '“If it’s about the watch, I’ve already made a statement.”',
    '“Hold on, she’s trying to signal you.”',
    'The speaker crackles. Three short blasts of a ferry horn.',
  ],
  [
    '“I can let that hem down another inch.”',
    'Someone mutes the strings. “We start at eight.”',
    '“Can you bend your knees in it? Good. Now try the wings.”',
  ],
  [
    '“At the front table, please, if you’re saving places.”',
    'A roller squeaks. “The black’s still wet!”',
    '“You’ve reached the Gazette. Spell that for me?”',
  ],
  [
    '“I don’t have another copy of chapter seven.”',
    '“It’s your move. I haven’t got all day.”',
    '“I’m halfway through a print. Don’t open that door.”',
  ],
  [
    'A radio, then a voice. “Local. Coming in on the local.”',
    '“Start again from the blackout.”',
    '“Please leave the roof light off tonight.”',
  ],
];
export function callPanel(id) {
  const s = plans[id].street;
  const x = s ? s * 3.477 : [0, 0, -3.61, -4.71, 4.71, 0, 0, 4.71][id],
    z = [0.346, 0.194, 0.206, 0.437, 0.313, 0.194, 0.194, 0.429][id];
  const cladding = id % 3 === 1 ? 0x835e32 : id % 3 ? 0x414544 : 0x796d5d;
  group(x, 1.423, z, 0, () => {
    box(0, 0, -0.073, 0.247, 0.391, 0.167, iron);
    box(0, 0, 0.014, 0.235, 0.38, 0.017, cladding, 'white', 0, 0, 0, 'alloy');
    for (let j = 0; j < 4; j++)
      for (let k = -4; k < 5; k++)
        add('pole', k * 0.019, 0.108 + j * 0.015, 0.024, 0.008, 0.002, 0.008, 0x201b17, 'white', pi / 2);
    canvas(
      'panel' + id,
      265,
      430,
      (c, w, h) => {
        c.fillStyle = '#1e2120';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(7, 330 - j * 141);
          c.fillStyle = '#857662';
          c.fillRect(-3, -20, 257, 113);
          c.fillStyle = '#412f2d';
          c.font = '27px Georgia';
          c.fillText('TENANT', 18, 35);
          c.rotate(0.03 * Math.sin(j + id));
          c.fillStyle = ['#f7e7be', '#d2bb93', '#cfc6bb', '#e7cea7'][(id + j) % 4];
          c.fillRect(2, -14, 246, 96);
          c.fillStyle = (id + j) % 3 === 1 ? '#17335f' : '#212221';
          c.font = (id + j) % 3 === 1 ? hand(directory[id][j], 43) : typed(37);
          c.fillText(j + 2 + '  ' + directory[id][j], 10, 51, 225);
          c.restore();
        }
      },
      false,
      76900,
    );
    plane(-0.026, -0.036, 0.0232, 0.151, 0.241, 0xffffff, 'panel' + id, 0, 0, 0, 'label');
    let hit = -Infinity;
    for (let j = 0; j < 3; j++) {
      const y = -0.114 + 0.079 * j;
      add('pole', 0.077, y, 0.029, 0.046, 0.012, 0.046, 0x393129, 'white', pi / 2);
      ball(0.077, y, 0.038, 0.037, 0.037, 0.018, brass, 'white', 'metal');
      touch(0.077, y, 0.046, 0.033, 1.46, 'Buzz ' + (2 + j) + 'F', (a, notify) => {
        const now = performance.now();
        if (now - hit < 859) return;
        hit = now;
        a.buzzer(j);
        notify(intercom[id][j], 4140);
      });
    }
    for (let j of [-1, 1])
      for (let k of [-1, 1]) {
        const x = 0.102 * j,
          y = 0.172 * k;
        add('pole', x, y, 0.023, 0.01, 0.004, 0.01, 0xb5aa8e, 'white', pi / 2);
        box(x, y, 0.0256, 0.009, 0.00137, 0.0011, iron, 'white', 0, 0, id + j * k);
      }
    if (id === 2)
      plane(
        0,
        -0.237,
        0.012,
        0.192,
        0.054,
        0xffffff,
        label('menusOut', 'NO MENUS', '#eee3cd', '#851812', 'Arial', 3.56),
        0,
        0,
        -0.023,
      );
  });
}
