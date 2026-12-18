// Different vintages of plumbing have survived in the same building.
// All dimensions in this file are in metres. Negative z meets the wall.
import * as T from 'three';
import {
  add,
  box,
  plane,
  pole,
  ball,
  group,
  wall,
  point,
  solid,
  pi,
  ring,
  line,
  canvas,
  shapes,
} from '../render.js';
import { brass, cream } from '../block.js';
import { eased } from '../edges.js';
import { flat, plate, editions, ellipse, stains } from '../printshop.js';
import { lookingGlass } from '../mirrors.js';
import { swing } from '../works.js';
import { press, spot, carcass } from './handy.js';
import { taps } from './fixtures.js';
const { sin, cos, abs, sign, pow } = Math;
const bone = 0xf9ead0,
  snow = 0xfff8ea,
  jade = 0x93b499,
  pink = 0xe3ab9d,
  powder = 0xa4bdc3,
  smoke = 0x3a3736,
  wood = 0x683923,
  oak = 0xb5753a,
  ink = 0x1d2021,
  steel = 0xa5a6a3,
  bronze = 0xb48651,
  chrome = 0xcccac3;
// Delivery, bowl, seat, ceramic, metal, vanity, wall tile, chain, lid.
// The names also key the occupants' own brushes, soap, medicines and towels.
const fittings = {
  ruth: ['pipe', 'pearl', ink, bone, brass, 'legs', 0x3a564e, true, 0],
  lou: ['high', 'wash', oak, bone, bronze, 'column', 0xb5c7b7, false, 1],
  iris: ['low', 'egg', powder, snow, chrome, 'cabinet', 0x608995, false, 1],
  sol: ['tank', 'round', wood, bone, brass, 'pedestal', 0xf4dcba, false, 0],
  mina: ['step', 'fan', snow, pink, chrome, 'flute', 0x9e5c63, false, 0],
  june: ['pipe', 'wash', ink, snow, chrome, 'legs', 0xe7dccc, false, 1],
  artie: ['high', 'round', wood, snow, steel, 'cabinet', 0xe8e2cb, true, 0],
  ed: ['low', 'fan', ink, powder, chrome, 'console', 0xf4d89c, false, 0],
  architect: ['inwall', 'edge', snow, snow, steel, 'console', 0x475f5b, false, 1],
  zoe: ['tank', 'egg', jade, jade, bronze, 'legs', 0xc6ada2, false, 0],
  ken: ['low', 'round', ink, bone, chrome, 'flute', 0xeee5cd, false, 1],
  sun: ['step', 'edge', bone, snow, brass, 'cabinet', 0xbdcca5, true, 0],
  park: ['high', 'pearl', pink, bone, chrome, 'pedestal', 0xf4ddc0, false, 1],
  jules: ['pressure', 'fan', ink, bone, steel, 'legs', 0x49647b, false, 1],
  imani: ['tank', 'wash', chrome, pink, brass, 'flute', 0xf7d5c4, false, 0],
  fern: ['step', 'pearl', wood, jade, bronze, 'column', 0x5b7458, false, 0],
  otis: ['pressure', 'wash', bone, powder, chrome, 'pedestal', 0xdce2d1, false, 1],
  vera: ['inwall', 'egg', ink, snow, brass, 'cabinet', 0x193f50, true, 0],
  ari: ['pipe', 'fan', wood, bone, brass, 'console', 0x752f27, false, 0],
  celeste: ['high', 'egg', ink, snow, brass, 'legs', 0x163d48, false, 0],
  kay: ['low', 'edge', oak, bone, steel, 'column', 0xe2c5a7, false, 0],
  hal: ['pressure', 'round', ink, snow, chrome, 'cabinet', 0x927451, false, 1],
  mel: ['step', 'wash', bone, bone, chrome, 'pedestal', 0x57878a, true, 1],
  gia: ['pipe', 'round', snow, bone, steel, 'flute', 0x313843, false, 1],
  dee: ['inwall', 'fan', smoke, smoke, steel, 'legs', 0xe0cfb6, false, 0],
  nina: ['tank', 'pearl', bone, powder, brass, 'console', 0xb1c1cc, false, 0],
  asha: ['low', 'wash', wood, snow, chrome, 'cabinet', 0xb9c9b2, false, 1],
};
const order = Object.keys(fittings);
const profiles = {
  // length, width, superellipse exponent, front flare, height, base
  round: [0.478, 0.411, 1, -0.027, 0.382, 0.294],
  pearl: [0.512, 0.389, 0.772, 0.047, 0.407, 0.327],
  egg: [0.539, 0.394, 1.08, 0.13, 0.416, 0.333],
  edge: [0.513, 0.379, 0.548, 0.007, 0.391, 0.353],
  wash: [0.562, 0.379, 0.814, -0.109, 0.397, 0.282],
  fan: [0.515, 0.409, 0.713, 0.137, 0.386, 0.301],
};
function profile(id, rows, exponent = 1, flare = 0, n = 28) {
  if (shapes[id]) return;
  let p = [],
    uv = [],
    index = [];
  for (let [j, [y, w, d, z = 0]] of rows.entries()) {
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * 2 * pi,
        c = cos(a),
        s = sin(a);
      p.push(
        w * 0.5 * sign(s) * abs(s) ** exponent * (1 + c * flare),
        y,
        z + d * 0.5 * sign(c) * abs(c) ** exponent,
      );
      uv.push(k / n, j / (rows.length - 1));
      const i = p.length / 3 - 1;
      if (k && j) index.push(i - n - 2, i - n - 1, i, i - n - 2, i, i - 1);
    }
  }
  let g = (shapes[id] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
}
function surface(tag, x, y, z, col, mode = 'porcelain', pitch = 0) {
  add(tag, x, y, z, 1, 1, 1, col, 'white', pitch, 0, 0, mode);
}
function bowl(which, color, seat, lid, suspended) {
  const [d, w, e, f, h, b] = profiles[which];
  profile(
    'closet' + which,
    [
      [h - 0.252, 0.008, 0.01, -0.027],
      [h - 0.245, 0.165, 0.202, -0.039],
      [h - 0.199, w * 0.62, d * 0.599, -0.016],
      [h - 0.143, w * 0.837, d * 0.803, 0.003],
      [h - 0.086, w * 0.978, d * 0.968],
      [h - 0.043, w, d],
      [h - 0.017, w + 0.004, d + 0.004],
      [h - 0.002, w - 0.001, d - 0.001],
      [h, w - 0.044, d - 0.044],
      [h - 0.004, w - 0.068, d - 0.066],
      [h - 0.019, w - 0.07, d - 0.076],
      [h - 0.049, w - 0.049, d - 0.055],
      [h - 0.084, w - 0.071, d - 0.085],
      [h - 0.141, w - 0.141, d - 0.181],
      [h - 0.188, 0.122, 0.141, -0.018],
      [h - 0.202, 0.08, 0.082, -0.034],
      [h - 0.209, 0.001, 0.001, -0.032],
    ],
    e,
    f,
  );
  surface('closet' + which, 0, 0, 0, color);
  if (suspended) {
    eased(0, h - 0.112, -0.182, w - 0.026, 0.21, 0.413, color, 0, 0, 0, 'porcelain');
    solid(0, h - 0.104, -0.044, w, 0.229, d + 0.065);
  } else {
    const foot = 'foot' + which;
    profile(
      foot,
      [
        [0.002, b, b * 1.338, -0.072],
        [0.018, b + 0.011, b * 1.34, -0.072],
        [0.031, b, b * 1.335, -0.072],
        [0.05, b * 0.858, b * 1.16, -0.061],
        [0.124, 0.188, 0.252, -0.061],
        [0.217, b * 0.696, 0.264, -0.04],
        [h - 0.106, b, 0.333, -0.036],
      ],
      e,
    );
    surface(foot, 0, 0, 0, color);
    solid(0, 0.021, -0.072, b + 0.011, 0.042, b * 1.34);
    solid(0, (h - 0.1) / 2, -0.063, b - 0.031, h - 0.1, b * 1.123);
    solid(0, h - 0.052, -0.004, w - 0.004, 0.151, d);
    for (let s of [-1, 1]) {
      ball(s * (b / 2 - 0.02), 0.039, -0.119, 0.031, 0.028, 0.031, color);
    }
  }
  add('round', 0, h - 0.133, -0.005, w - 0.147, 0.002, d - 0.176, 0x678078);
  for (let s of [-1, 1])
    line(
      s * 0.046,
      h + 0.011,
      -d * 0.475,
      s * 0.101,
      h + 0.011,
      -d * 0.475,
      0.013,
      chrome,
      'pole',
      'white',
      'alloy',
    );
  const loop = 'seat' + which;
  profile(
    loop,
    [
      [0, w - 0.017, d - 0.01],
      [0.007, w, d],
      [0.02, w - 0.002, d - 0.006],
      [0.031, w - 0.033, d - 0.038],
      [0.033, w - 0.072, d - 0.088],
      [0.027, w - 0.123, d - 0.13],
      [0.014, w - 0.127, d - 0.145],
      [0.001, w - 0.117, d - 0.133],
      [0, w - 0.017, d - 0.01],
    ],
    e,
    f,
  );
  surface(loop, 0, h + 0.004, 0.008, seat);
  const cover = 'wcLid' + which;
  profile(
    cover,
    [
      [0.001, 0.004, 0.004],
      [0, w - 0.003, d - 0.008],
      [0.012, w + 0.01, d + 0.005],
      [0.024, w - 0.001, d - 0.001],
      [0.028, w - 0.043, d - 0.05],
      [0.03, 0.003, 0.003],
    ],
    e,
    f,
  );
  if (lid) surface(cover, 0, h + 0.037, 0.005, seat);
  else surface(cover, 0, h + 0.041 + d * 0.499, -d * 0.485, seat, 'porcelain', -pi * 0.5 - 0.022);
  return h;
}
// Pulling the chain, pressing the lever or the button flushes: the
// cistern empties and fills again.
function flusher(x, y, z, pose, build, hit) {
  const at = spot(x, y, z);
  press(
    x,
    y,
    z,
    pose,
    { title: ['Flush'], kind: 'flush', sound: 'none', reach: 1.9, hit, then: (audio) => audio.fixture('flush', true, at) },
    build,
    420,
  );
}
function flush(i, type, h, china, metal, s) {
  const high = type === 'high',
    step = type === 'step',
    detached = type === 'pipe' || high;
  let z = -0.372;
  if (type === 'inwall') {
    eased(0, 0.633, z, 0.429, 1.257, 0.123, china);
    box(0, 0.96, z + 0.068, 0.223, 0.154, 0.014, metal, 'white', 0, 0, 0, 'alloy');
    flusher(0, 0.96, z + 0.074, (m, k) => m.makeTranslation(0, 0, -0.008 * k), () => {
      for (let j of [-1, 1])
        line(0.054 * j, 0.96, z + 0.074, 0.054 * j, 0.96, z + 0.093, j < 0 ? 0.04 : 0.029, ink);
    });
    return;
  }
  if (type === 'pressure') {
    pole(0, 0.716, -0.335, 0.026, 0.747, chrome, 'white', 'alloy');
    for (let y of [0.531, 0.761, 0.827, 0.945]) pole(0, y, -0.335, 0.041, 0.019, metal, 'white', 'alloy');
    pole(0, 0.879, -0.335, 0.065, 0.128, metal, 'white', 'alloy');
    line(0, 1.042, -0.335, 0, 1.042, -0.449, 0.033, chrome);
    flusher(0, 0.87, -0.331, (m, k) => m.makeRotationZ(-0.45 * s * k), () =>
      line(0, 0.87, -0.331, s * 0.168, 0.891, -0.331, 0.018, chrome),
    );
    ball(0, 0.955, -0.335, 0.122, 0.053, 0.122, metal);
    return;
  }
  let w = 0.409 + 0.012 * (i % 4),
    height = high ? 0.308 : type === 'low' ? 0.293 : 0.366,
    top = high ? 2.178 : detached ? 1.268 : type === 'low' ? 0.744 : 0.84 + 0.028 * (i % 3);
  if (detached) {
    pole(0, (top - height + h) * 0.5, -0.328, 0.023, top - height - h + 0.025, metal, 'white', 'alloy');
    for (let y of [h + 0.031, top - height - 0.04]) pole(0, y, -0.328, 0.033, 0.029, metal);
  }
  const d = high ? 0.224 : 0.178;
  let x = 0;
  z = -0.438 + 0.5 * d;
  eased(
    x,
    top - height * 0.5,
    z,
    w,
    height,
    d,
    high && i === 1 ? wood : china,
    0,
    0,
    0,
    'porcelain',
    'white',
    type === 'tank' ? 0.165 : 0.079,
  );
  if (step)
    for (let j = 0; j < 3; j++)
      eased(x, top - 0.042 - 0.032 * j, z, w + 0.014 - 0.006 * j, 0.051, d + 0.019 - 0.006 * j, china);
  eased(0, top + 0.02, z, w + 0.025, 0.043, d + 0.029, china, 0, 0, 0, 'porcelain');
  if (high) {
    line(-s * 0.166, top - 0.112, z, -s * 0.296, top - 0.062, z, 0.011, metal);
    flusher(
      -s * 0.283,
      top - 0.061,
      z,
      (m, k) => m.makeTranslation(0, -0.07 * k, 0),
      () => {
        for (let j = 0; j < 30; j++)
          ring(-s * 0.283, top - 0.061 - j * 0.027, z + (0.007 * j) / 30, 0.016, 0.0021, metal, 0, ((j % 2) * pi) / 2);
        add('cap', -s * 0.283, top - 0.915, z, 0.052, 0.091, 0.052, wood, 'white', pi);
      },
      [-s * 0.283, top - 0.915, z, 0.12, 0.2, 0.12],
    );
  } else if (i % 3 === 2) {
    flusher(0, top + 0.047, z, (m, k) => m.makeTranslation(0, -0.006 * k, 0), () => {
      for (let t of [-1, 1]) pole(t * 0.017, top + 0.047, z, 0.016, 0.012, metal);
    });
  } else {
    line(-0.151 * s, top - 0.053, z + d * 0.5, -0.151 * s, top - 0.053, z + d * 0.5 + 0.022, 0.017, metal);
    flusher(-0.151 * s, top - 0.053, z + d * 0.5 + 0.019, (m, k) => m.makeRotationZ(-0.5 * s * k), () =>
      box(-0.118 * s, top - 0.054, z + d * 0.5 + 0.019, 0.082, 0.017, 0.014, metal, 'white', 0, 0, 0.104 * s, 'alloy'),
    );
  }
  if (!high && (type === 'low' || step) && i % 3 !== 2) {
    for (let j = 0; j < 2; j++)
      add(
        'cushion',
        s * 0.044,
        top + 0.071 + 0.054 * j,
        z,
        0.209,
        0.052,
        0.171,
        j ? 0xe8ceb0 : 0x8caaa1,
        'velvet',
      );
  }
}
// What stands on the shelves of a medicine cabinet: each tenant keeps a
// different few things, and the top shelf has what they hardly use.
const pharmacy = 0x6b3a1a,
  label = 0xf2ecd9;
const shelfThings = {
  brown: (x, s) => {
    pole(x, 0.045 * s, 0, 0.019 * s, 0.09 * s, pharmacy, 'white', 'glass');
    pole(x, 0.093 * s, 0, 0.011, 0.014, ink);
    box(x, 0.04 * s, 0.017 * s, 0.026 * s, 0.035 * s, 0.003, label);
  },
  blue: (x) => {
    pole(x, 0.04, 0, 0.018, 0.08, 0x2c4f8a, 'white', 'glass');
    pole(x, 0.084, 0, 0.009, 0.01, label);
  },
  jar: (x) => {
    pole(x, 0.025, 0, 0.027, 0.05, 0xf4efe6, 'white', 'porcelain');
    pole(x, 0.054, 0, 0.028, 0.01, 0x7a8a96);
  },
  tin: (x) => box(x, 0.012, 0, 0.07, 0.022, 0.045, 0xb3261c, 'white', 0.1, 0, 0, 'metal'),
  tube: (x) => {
    box(x, 0.012, 0, 0.11, 0.022, 0.03, 0xe8e4dc, 'white', 0.3);
    pole(x + 0.06, 0.012, -0.015, 0.008, 0.012, 0x2f5d8c);
  },
  glass: (x) => {
    pole(x, 0.045, 0, 0.024, 0.09, 0xd8e6e8, 'white', 'glass');
    for (const [a, c] of [
      [-0.006, 0xc23b2e],
      [0.007, 0x2f6e9c],
    ])
      line(x + a, 0.03, 0, x + a * 3, 0.15, 0.004, 0.0035, c);
  },
  razor: (x) => {
    box(x, 0.006, 0, 0.1, 0.01, 0.014, 0x2a2a2a);
    box(x + 0.055, 0.012, 0, 0.012, 0.022, 0.04, steel, 'white', 0, 0, 0, 'metal');
  },
  comb: (x) => box(x, 0.003, 0.005, 0.12, 0.005, 0.025, 0x3a2418, 'white', 0.15),
  box: (x) => box(x, 0.03, 0, 0.055, 0.06, 0.04, 0xeef0f4),
  powder: (x) => {
    pole(x, 0.04, 0, 0.026, 0.08, 0xe9c9c0);
    pole(x, 0.083, 0, 0.022, 0.006, steel);
  },
  green: (x) => {
    pole(x, 0.05, 0, 0.02, 0.1, 0x2f6b3c, 'white', 'glass');
    pole(x, 0.105, 0, 0.012, 0.01, ink);
  },
};
const cabinetLists = [
  ['glass', 'tube', 'razor', 'comb', 'brown', 'jar', 'tin', 'box'],
  ['jar', 'powder', 'tin', 'brown', 'blue', 'comb', 'glass', 'tube'],
  ['brown', 'brown', 'green', 'box', 'tube', 'glass', 'razor', 'jar'],
  ['blue', 'tin', 'jar', 'comb', 'glass', 'box', 'brown', 'green'],
];
function cabinetShelf(key, k, w) {
  const i = order.indexOf(key),
    list = cabinetLists[(i + k) % 4],
    n = k === 2 ? 3 : 5,
    from = (i * 3 + k * 2) % (list.length - n + 1);
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * (w / (n + 0.4)) + 0.02 * sin(i * 3.1 + j + k);
    shelfThings[list[from + j]](x, 1.25);
  }
}
function medicine(kind, x, metal, key, i, chain) {
  const open = kind === 'legs',
    round = kind === 'pedestal';
  const w = open ? 0.592 : 0.665 + 0.041 * (i % 3),
    h = round ? w : 0.794 + (i % 4) * 0.048;
  group(x, 1.626, -7.71, 0, () => {
    const frame = chain ? wood : metal;
    const cabinet = !round && !chain;
    if (cabinet) {
      // A shallow cupboard behind the glass, with what the tenant keeps.
      carcass(0, 0, -0.027, w + 0.043, h + 0.054, 0.072, frame, 'white', [h * 0.36, h * 0.68], 0.014, 0xf1ece0);
      [0.014, h * 0.36 + 0.007, h * 0.68 + 0.007].forEach((at, k) =>
        group(0, -h / 2 - 0.027 + at, -0.03, 0, () => cabinetShelf(key, k, w - 0.02)),
      );
    } else if (!round) box(0, 0, -0.027, w + 0.043, h + 0.054, 0.072, frame);
    else add('round', 0, 0, -0.027, w + 0.066, 0.074, w + 0.066, frame, 'white', pi / 2);
    const glass = (build) =>
      cabinet
        ? swing(
            -w / 2 - 0.021,
            0,
            0.013,
            -1.75,
            { title: ['Open the cabinet', 'Close the cabinet'], kind: 'cupboard', sound: 'cupboard', time: 0.45, range: 9 },
            () => {
              box(0, 0, 0.012, w + 0.043, h + 0.054, 0.012, frame);
              build();
            },
          )
        : build();
    if (chain)
      for (let s of [-1, 1]) {
        line(s * w * 0.449, h * 0.48, 0.001, s * w * 0.449, 1.354, 0.001, 0.006, metal);
        for (let k = 0; k < 27; k++) ring(s * w * 0.449, h * 0.501 + k * 0.031, 0.002, 0.012, 0.002, metal);
      }
    if (round) {
      shapes.shaveMirror ??= new T.CircleGeometry(0.5, 48);
      add('shaveMirror', 0, 0, 0.013, w, h, 1, 0xffffff, 'white', 0, 0, 0, 'silvered');
      ring(0, 0, 0.014, w * 0.498, 0.009, metal);
    } else
      glass(() => {
        plane(0, 0, cabinet ? 0.019 : 0.013, w, h, 0xffffff, 'white', 0, 0, 0, 'silvered');
        if (kind === 'flute') for (let s of [-1, 1]) box(s * 0.143, 0, 0.024, 0.008, h, 0.008, metal);
      });
    const center = point(0, 0, cabinet ? 0.019 : 0.013);
    lookingGlass(center, point(0, 0, 1).sub(point(0, 0, 0)), w, h, 2.711);
    if (i % 2 || chain) {
      for (let a of [-1, 1]) {
        line(a * w * 0.53, 0.251, -0.088, a * w * 0.53, 0.251, 0.119, 0.009, metal);
        pole(a * w * 0.53, 0.266, 0.116, 0.049, 0.143, 0xfff0cd, 'white', 'glow');
        pole(a * w * 0.53, 0.19, 0.116, 0.054, 0.021, metal);
      }
    } else {
      box(0, h * 0.5 + 0.12, 0.034, 0.544, 0.089, 0.094, metal);
      box(0, h * 0.5 + 0.103, 0.085, 0.488, 0.052, 0.029, cream, 'white', 0, 0, 0, 'glow');
    }
  });
}
function vanity(x, kind, metal, color, tile, i, flat) {
  let z = -7.491;
  const h = flat ? 0.89 : 0.87;
  group(x, h, z, 0, () => {
    if (kind === 'legs' || kind === 'console') {
      for (let t of [-1, 1]) {
        line(t * 0.322, 0.002, -0.223, t * 0.322, 0.002, 0.244, 0.017, metal);
        pole(t * 0.322, -h * 0.5, 0.218, 0.018, h, metal, 'white', 'metal');
        for (let y of [-0.143, -0.478, -h + 0.034]) pole(t * 0.322, y, 0.218, 0.029, 0.031, metal);
      }
      box(0, -0.59, 0.017, 0.695, 0.031, 0.453, 0xcbbba4, 'stone');
      pole(0, -0.274, 0, 0.031, 0.33, metal);
      line(0, -0.431, 0, 0, -0.431, -0.281, 0.026, metal);
      for (let k = 0; k < 3; k++)
        add(
          'cushion',
          0.126,
          -0.543 + k * 0.058,
          0.102,
          0.267,
          0.057,
          0.216,
          k === 2 ? tile : cream,
          'velvet',
        );
    } else if (kind === 'column' || kind === 'pedestal') {
      pole(0, -h / 2 - 0.079, 0, 0.114, h - 0.161, color, 'white', 'lit');
      pole(0, -h + 0.031, 0, 0.154, 0.048, color);
      ball(0, -0.227, 0, 0.44, 0.151, 0.351, color);
    } else {
      const body = i % 3 ? tile : wood;
      box(0, -h * 0.588, -0.012, 0.716, h - 0.159, 0.492, body);
      for (let s of [-1, 1]) {
        box(0.169 * s, -0.463, 0.237, 0.325, 0.663, 0.031, body);
        for (let j of [-1, 1]) {
          box(0.169 * s + j * 0.143, -0.463, 0.257, 0.027, 0.635, 0.021, body);
          box(0.169 * s, -0.463 + j * 0.311, 0.257, 0.307, 0.031, 0.018, body);
        }
        ball(0.052 * s, -0.295, 0.283, 0.034, 0.034, 0.058, metal);
      }
      if (kind === 'flute') for (let k = -9; k <= 9; k++) pole(k * 0.033, -0.511, 0.263, 0.013, 0.432, color);
    }
    // One real drain and a continuous interior curve, visible from the rim.
    // Keep the space either side of a pedestal clear down to the tile.
    // Leg and pipe bodies enter fine collision from their turned sections.
    if (['pedestal', 'column', 'console', 'legs'].includes(kind)) {
      solid(0, -0.054, 0, 0.744, 0.116, 0.542);
      solid(0, -0.137, 0.007, 0.425, 0.147, 0.307);
    } else solid(0, -h * 0.5, 0, 0.726, h, 0.516);
    if (!shapes.marbleSlab) {
      const slab = new T.Shape();
      slab.moveTo(-0.38, -0.285);
      slab.lineTo(0.38, -0.285);
      slab.lineTo(0.38, 0.285);
      slab.lineTo(-0.38, 0.285);
      slab.closePath();
      const hole = new T.Path();
      hole.absellipse(0, -0.052, 0.252, 0.172, 0, 2 * pi, true);
      slab.holes.push(hole);
      shapes.marbleSlab = new T.ExtrudeGeometry(slab, {
        steps: 1,
        depth: 0.067,
        curveSegments: 16,
        bevelThickness: 0.005,
        bevelSize: 0.005,
        bevelSegments: 2,
      }).rotateX(-pi / 2);
    }
    surface('marbleSlab', 0, -0.073, 0, color);
    pole(0, -0.139, 0.052, 0.049, 0.009, metal, 'white', 'alloy');
    pole(0, -0.134, 0.052, 0.029, 0.002, ink);
    add('ball', 0, -0.136, 0.052, 0.054, 0.013, 0.052, metal);
    for (let t of [-1, 1]) box(0, -0.113, 0.244 * t, 0.752, 0.088, 0.067, color);
    for (let t of [-1, 1]) box(t * 0.335, -0.113, 0, 0.081, 0.088, 0.462, color);

    const basin = 'washbowl' + (i % 3);
    profile(
      basin,
      [
        [0.008, 0.541, 0.388],
        [0.02, 0.525, 0.357],
        [0.02, 0.481, 0.327],
        [0.006, 0.464, 0.313],
        [-0.072, 0.367, 0.249],
        [-0.133, 0.231, 0.184],
        [-0.137, 0.091, 0.091],
      ],
      i % 3 === 0 ? 0.68 : 1,
    );
    surface(basin, 0, 0, 0.052, color);
    const under = 'undermount' + (i % 3);
    profile(
      under,
      [
        [-0.002, 0.534, 0.374],
        [-0.082, 0.411, 0.305],
        [-0.145, 0.291, 0.226],
        [-0.159, 0.013, 0.013],
      ],
      i % 3 === 0 ? 0.68 : 1,
    );
    surface(under, 0, 0, 0.052, color);
    // Basin insert is cut out of the vanity top by the same profile.
    line(0, 0, -0.182, 0, 0.192, -0.182, 0.017, metal);
    line(0, 0.192, -0.182, 0, 0.192, -0.032, 0.015, metal);
    line(0, 0.195, -0.032, 0, 0.154, -0.032, 0.017, metal);
    for (let t of [-1, 1]) pole(t * 0.133, 0.044, -0.183, 0.022, 0.09, metal);
    taps(
      0,
      0.152,
      -0.032,
      0.24,
      [-1, 1].map((t) => [
        t * 0.133,
        0.086,
        -0.183,
        () => {
          for (let j = 0; j < 2; j++)
            box(t * 0.133, 0.086, -0.183, j ? 0.017 : 0.093, 0.017, j ? 0.093 : 0.017, metal);
          pole(t * 0.133, 0.098, -0.183, 0.011, 0.007, t < 0 ? 0xb54421 : 0x225684);
        },
        t < 0 ? 'hot tap' : 'cold tap',
        1.6,
      ]),
      'tap',
      0.006,
    );
  });
}

function tiles() {
  editions(
    'bathCatalogue',
    (c, n, r) => {
      const i = n % 27,
        [, , , , , , tile] = fittings[order[i]],
        col = '#' + tile.toString(16);
      const mode = Math.floor(n / 27);
      c.fillStyle = '#b6ae98';
      c.fillRect(0, 0, 240, 240);
      if (mode === 0) {
        // Dadoes with a contrasting border, bond and glaze of their own.
        let h = [16, 12, 24, 20][i % 4],
          w = h * (i % 3 ? 1.8 : 0.81);
        for (let j = 0; j < 240 / h; j++)
          for (let k = -1; k < 240 / w + 1; k++) {
            let x = k * w + (i % 3 && j % 2 ? w * 0.5 : 0),
              y = j * h;
            c.fillStyle = j === 1 ? (i % 2 ? '#fff5e1' : '#233d48') : col;
            c.fillRect(x, y, w - 1.12, h - 1.12);
            c.fillStyle = 'rgba(245,246,229,' + r(0.04, 0.17) + ')';
            c.fillRect(x + 0.6, y + 0.5, w - 2, h - 2);
            c.fillStyle = '#fff9d363';
            c.fillRect(x + 1, y + 1, w - 3, 1.4);
          }
      } else if (mode === 1) {
        let n = i % 5,
          A = [20, 16, 15, 24, 12][n];
        const light = i % 2 ? '#f6f3e6' : '#dfdbc8',
          dark = i % 2 ? '#182229' : col;
        for (let j = -1; j <= 240 / A; j++)
          for (let k = -1; k <= 240 / A; k++) {
            let x = (k + 0.5) * A,
              y = (j + 0.5) * A;
            c.fillStyle = (n < 2 ? (j + k) % 2 : (j + 22) % 4 === 1 && (k + 22) % 4 === 1) ? dark : light;
            if (n === 2 || n === 4) {
              if (k % 2 === 0) y -= A / 2;
              c.beginPath();
              for (let i = 0; i < 6; i++)
                c.lineTo(x + cos((pi * i) / 3) * A * 0.616, y + sin((pi * i) / 3) * A * 0.533);
              c.closePath();
              c.fill();
            } else if (n === 3) {
              c.fillRect(x - A * 0.5, y - A * 0.5, A - 1, A - 1);
              c.save();
              c.translate(x + A * 0.5 - 1, y + A * 0.5 - 1);
              c.rotate(pi * 0.25);
              c.fillStyle = dark;
              c.fillRect(-4, -4, 8, 8);
              c.restore();
            } else c.fillRect(x - A * 0.5, y - A * 0.5, A - 0.96, A - 0.96);
          }
      } else {
        c.fillStyle = ['#f1e3c7', '#e1dec6', '#e2d9cc', '#f1e2d7', '#dad7c9'][i % 5];
        c.fillRect(0, 0, 240, 240);
        c.strokeStyle = col;
        c.globalAlpha = 0.46;
        c.lineWidth = 0.81;
        if (i % 3 === 0)
          for (let x = 0; x < 240; x += 11) {
            c.fillStyle = col;
            c.fillRect(x, 0, 2, 240);
          }
        else if (i % 3 === 1)
          for (let j = 0; j < 7; j++)
            for (let k = 0; k < 8; k++) {
              let x = k * 34 + (j % 2 ? 17 : 0),
                y = j * 40;
              for (let z of [-1, 1]) ellipse(c, x + z * 3, y - 4, 2.31, 9, col, z * 0.77);
              c.beginPath();
              c.moveTo(x - 6, y - 9);
              c.quadraticCurveTo(x + 3, y - 1, x - 1, y + 11);
              c.stroke();
            }
        c.globalAlpha = 1;
      }
      stains(c, r, 373);
    },
    154,
    81,
  );
}
export function bathroom(key, s, sink, seat, tub, x, z, w, d, flat = false) {
  const i = order.indexOf(key);
  const [type, geometry, color, china, metal, kind, tile, chain, lid] = fittings[key];
  tiles();
  plate('bathCatalogue', 27 + i, x, 0.003, z, w, d, 0, -pi / 2);
  let panel = i % 3 === 0 ? 1.629 : i % 3 === 1 ? 1.417 : 1.324;
  plate('bathCatalogue', i, x, panel / 2, -7.785, w, panel);
  plate('bathCatalogue', 54 + i, x, panel + (2.944 - panel) / 2, -7.785, w, 2.944 - panel);
  box(x, panel, -7.782, w, 0.039, 0.021, china);
  box(x, panel - 0.034, -7.777, w, 0.013, 0.026, metal);
  // A continuing splashback on the tap side of the tub.
  let y = type === 'high' ? 2.407 : 1.954;
  plane(4.794 * s, y / 2, z, d, y, tile, 'white', (-s * pi) / 2);
  plate('bathCatalogue', i, 4.782 * s, y / 2, z, d, y, (-s * pi) / 2);
  box(4.777 * s, y, z, 0.041, 0.061, d, china);
  vanity(sink, kind, metal, china, tile, i, flat);
  medicine(kind, sink, metal, key, i, chain);
  group(seat, 0, -7.333, 0, () => {
    let h = bowl(geometry, china, color, lid, type === 'inwall');
    flush(i, type, h, china, metal, s);
    // A valve, supply and trap at skirting-board height.
    if (type !== 'inwall') {
      const X = -0.187 * s;
      line(X, 0.186, -0.449, X, 0.186, -0.264, 0.016, metal);
      line(X, 0.186, -0.27, X, 0.522, -0.27, 0.008, metal);
      ring(X, 0.186, -0.239, 0.028, 0.005, metal);
      line(X, 0.186, -0.27, X, 0.186, -0.237, 0.006, metal);
    }
    // Period paper dispensers on the side of the cabinet or on the rear wall.
    const rx = (i % 3 === 1 ? 0.229 : -0.233) * s;
    box(rx, 0.465, -0.419, 0.087, 0.056, 0.057, metal);
    line(rx, 0.465, -0.414, rx, 0.465, -0.337, 0.011, metal);
    line(rx - 0.071, 0.465, -0.332, rx + 0.071, 0.465, -0.332, 0.019, metal);
    const R = 0.047 + 0.019 * sin(i * 5.371);
    line(rx - 0.053, 0.465, -0.332, rx + 0.053, 0.465, -0.332, R, snow);
    line(rx - 0.054, 0.465, -0.332, rx + 0.054, 0.465, -0.332, 0.022, 0xb58a5a);
    if (i % 2 === 0) box(rx, 0.407, -0.333 + R, 0.103, 0.117, 0.002, snow, 'white', 0, -0.106);
  });
}

// The footed iron baths have a visible underside, rounded roll and a
// central waste pipe. The built-in baths use a heavier, square apron.
export function bathtub(x, z, s, length, story, variant) {
  const raised = story === 1 ? [0, 1, 2, 5, 6].includes(variant) : [0, 1, 5, 8, 13].includes(variant);
  const w = story === 1 ? 0.928 : 0.844,
    h = story === 1 ? 0.428 : 0.482;
  const name = (raised ? 'rolltop' : 'enameledTub') + story;
  const bottom = raised ? 0.132 : 0.005;
  const col = [0xfff4d8, 0xf3e6d0, 0xf8f6d9, 0xdecfbd, 0xbadcd0, 0xfdf3e6, 0xebe4d7, 0xe8e6d8][variant % 8];
  const y = raised ? 0.21 : 0.123;
  profile(
    name,
    [
      [bottom, 0.014, 0.015],
      [bottom, raised ? 0.626 : 0.972, raised ? 0.661 : 0.96],
      [bottom + 0.026, raised ? 0.69 : 1, raised ? 0.72 : 1],
      [h - 0.077, raised ? 0.918 : 1, raised ? 0.933 : 1],
      [h - 0.062, 0.934, 0.97],
      [h - 0.04, 0.994, 0.997],
      [h - 0.012, 1, 1],
      [h, 0.971, 0.991],
      [h, 0.859, 0.931],
      [h - 0.01, 0.816, 0.91],
      [h - 0.037, 0.805, 0.903],
      [h - 0.093, 0.801, 0.897],
      [y + 0.036, 0.659, 0.772],
      [y + 0.009, 0.549, 0.71],
      [y, 0.419, 0.632],
      [y, 0.001, 0.002],
    ].map(([a, b, c]) => [a / h, b, c]),
    raised ? 0.58 : 0.24,
    0,
    56,
  );
  add(name, x, 0, z, w, h, length, col, 'white', 0, 0, 0, 'porcelain');
  const brass = [0x907656, 0xacb4ba, 0x886634, 0xbabfc4][variant % 4];
  if (raised)
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        const X = x + a * 0.285,
          Z = z + b * length * 0.296;
        line(X, 0.027, Z, X - a * 0.046, 0.175, Z - b * 0.057, 0.043, brass, 'twig');
        ball(X, 0.042, Z, 0.096, 0.081, 0.094, brass, 'white', 'metal');
        for (let q = -1; q < 2; q++) ball(X + a * 0.034, 0.048, Z + q * 0.023, 0.034, 0.079, 0.016, brass);
      }
  const drain = z - 0.29 * length;
  pole(x, y + 0.003, drain, 0.044, 0.008, brass, 'white', 'metal');
  for (let k = 0; k < 7; k++)
    pole(
      x + sin((k * 2 * pi) / 7) * 0.021,
      y + 0.0074,
      drain + cos((k * 2 * pi) / 7) * 0.021,
      0.006,
      0.001,
      0x2a261f,
    );
  pole(x, y * 0.5, drain, 0.031, y, brass);
  pole(x, 0.006, drain, 0.046, 0.012, brass, 'white', 'metal');
  ring(x, 0.009, drain, 0.043, 0.004, brass, pi / 2);
  if (raised) {
    // Raised foundry stamp on the rough casting. Face down.
    const brand = ['ALBION', 'EMPIRE', 'LAKE', 'WICK', 'HURON', 'UNION'][variant % 6];
    const mark = 'foundry' + story + '-' + variant;
    box(x, bottom - 0.002, z, 0.263, 0.005, 0.105, 0x66584a, 'white', 0, 0, 0, 'metal');
    group(
      x,
      bottom - 0.0047,
      z,
      0,
      () =>
        flat(
          mark,
          brand +
            '  •   USA|' +
            (1902 + ((variant * 7 + story * 12) % 47)) +
            '    No. ' +
            (1808 + variant * 73),
          0,
          0,
          0,
          0.24,
          0.094,
          '#625649',
          '#dfc292',
          'Georgia',
        ),
      1,
      pi,
    );
  }
  // Leave an actual crawlspace under the clawfoot baths.
  solid(x, (h + bottom) / 2, z, w * (raised ? 0.906 : 1), h - bottom, length * (raised ? 0.938 : 1));
  for (let a of [-1, 1]) solid(x + a * w * 0.427, h - 0.055, z, 0.088, 0.11, length * 0.811);
  if (story === 1) {
    // A corner shelf with little drain holes spans the old soap ledge.
    box(x + s * 0.297, h - 0.002, z + length * 0.286, 0.28, 0.014, 0.491, col);
    for (let j = 0; j < 7; j++)
      pole(x + s * 0.356, h + 0.0055, z + length * 0.278 + (j - 3) * 0.05, 0.008, 0.002, brass);
    box(x + 0.415 * s, 0.417, -7.232, 0.139, 0.014, 0.194, brass);
  }
}
