import { trench, foundation } from './archaeology.js';
import { binBay } from './street-furniture.js';
import {
  box,
  add,
  wall,
  solid,
  plane,
  group,
  pole,
  ball,
  ring,
  line,
  pi,
  section,
  animateParts,
  canvas,
  textures,
} from './render.js';
import { floors, roof, yardDoor, yardOpen, plans } from './geography.js';
import { row } from './addresses.js';
import { label, brass, cream, iron, glow } from './block.js';
import { variation } from './street-trees.js';
import { courtyard } from './court-life.js';
import { swing, worked } from './works.js';
import { yard44 } from './yards/yard-44.js';
import { yard45 } from './yards/yard-45.js';
import { yard46 } from './yards/yard-46.js';
import { yard47 } from './yards/yard-47.js';
import { yard48 } from './yards/yard-48.js';
import { yard49 } from './yards/yard-49.js';
import { yard50 } from './yards/yard-50.js';
import { yard51 } from './yards/yard-51.js';
const yardModules = [yard44, yard45, yard46, yard47, yard48, yard49, yard50, yard51];

const wood = 0x83624b,
  slate = 0x686361,
  glass = 0x355055,
  metal = 0x393635;
const trim = [0x48423f, 0xd9d0b8, 0x23483f, 0x833d2c, 0x697462, 0x2f363c, 0x7e614b, 0x324745];
const border = 17.962;
const latch = [0.096, 0.088, 0.146, 0.134, 0.091, 0.085, 0.102, 0.204];

function rearExit(id) {
  const x = yardDoor[id],
    s = plans[id].dir,
    c = trim[id],
    open = yardOpen[id];
  group(x, 0, -11, 0, () => {
    for (const side of [-1, 1]) {
      box(side * 0.559, 1.187, 0, 0.098, 2.38, 0.267, c);
      box(side * 0.627, 1.188, -0.135, 0.083, 2.393, 0.1, c);
      for (let k = 0; k < 3; k++) box(side * 0.549, 0.352 + k * 0.808, 0.161, 0.059, 0.118, 0.048, brass);
    }
    box(0, 2.371, 0, 1.291, 0.112, 0.317, c);
    box(0, 2.482, -0.12, 1.553, 0.141, 0.51, row[id].stone);
    for (let k = -1; k <= 1; k++) box(k * 0.407, 2.584, -0.321, 0.037, 0.126, 0.097, metal);
    // Every yard door is on its latch. The two that stand open in the
    // afternoon are hooked back against the jamb; the rest are shut, with
    // a gap under the leaf that a 7 cm visitor walks through.
    const gap = latch[id],
      low = (0.871 + gap) / 2,
      foot = (gap + 2.313) / 2,
      tall = 2.313 - gap,
      words = ['KEEP LATCHED', '', 'SORT GLASS', 'BINS OUT MON & THU', '', 'NO BIKES IN THE HALL', 'NO SMOKING', 'DON’T LET THE CAT OUT'][id];
    swing(
      -0.5385 * s,
      0,
      0.0285,
      s * pi * 0.5,
      {
        open,
        title: ['Open door', 'Close door'],
        sound: 'door',
        time: 0.7,
        reach: 1.8,
        shut: [0, foot, 0, 1.013, tall, 0.084],
        ajar: [-0.567 * s, foot, -0.51, 0.084, tall, 1.013],
        then(opened) {
          if (opened) worked.listen?.('yard-door', { id });
        },
      },
      () => {
        box(0, low, 0, 1.012, 0.871 - gap, 0.081, c, 'wood');
        for (let sign of [-1, 1]) {
          const off = sign * 0.056;
          box(0, low, off, 0.829, 0.72 - gap, 0.054, id % 3 === 1 ? row[id].stone : metal);
          box(0, low, sign * 0.091, 0.755, 0.66 - gap, 0.036, c, 'wood');
          box(sign * 0.463, 1.597, 0, 0.091, 1.447, 0.093, c);
          box(sign * 0.393, 1.055, sign * 0.061, 0.087, 0.177, 0.038, metal);
          ball(0.394 * s, 0.969, sign * 0.091, 0.077, 0.081, 0.096, brass);
        }
        box(0, 2.233, 0, 0.927, 0.173, 0.097, c);
        for (let i = 0; i <= 3; i++) box(0, 0.882 + 0.417 * i, 0, 0.877, 0.051, 0.078, c);
        for (let k of [-1, 1]) box(k * 0.131, 1.51, 0, 0.026, 1.28, 0.035, c);
        plane(0, 1.51, 0, 0.881, 1.299, 0xd0e3df, 'white', 0, 0, 0, 'vitrine');
        if (words) {
          box(0, 1.521, 0.057, 0.63, 0.198, 0.023, metal);
          plane(0, 1.521, 0.071, 0.603, 0.171, 0xffffff, label('yard-' + id, words, '#363a35', '#e7d8b8', 'Arial', 3.6), 0, 0, 0, 'sign');
        }
      },
    );
    box(0, -0.058, 0, 1.184, 0.116, 0.407, slate, 'stone');
    const u = s * 0.814;
    box(u, 1.862, -0.15, 0.136, 0.202, 0.111, metal);
    ball(u, 1.906, -0.298, 0.157, 0.275, 0.166, 0xffc06e, 'white', 'glow');
    add('cap', u, 2.077, -0.296, 0.343, 0.118, 0.343, trim[id]);
    glow(u, 1.938, -0.413, 0.472);
  });
}
function sash(x, y, id, wide) {
  const c = trim[id],
    w = wide ? 1.224 : 0.945;
  for (let s of [-1, 1]) {
    box(x + s * (w / 2 - 0.018), y, -11, 0.096, 1.799, 0.19, c);
    box(x, y + 0.847 * s, -11.017, w, 0.096, 0.211, c);
    box(x, y + 0.924 * s, -11.081, w + 0.216, 0.139, 0.321, row[id].stone);
    for (let k of [-1, 1]) box(x + s * w * 0.16, y + k * 0.411, -11.042, 0.021, 0.824, 0.041, c);
  }
  box(x, y, -11, w, 0.071, 0.121, c);
  if (id === 2 || id === 4 || id === 1) {
    for (let k of [-1, 1]) box(x, y + k * 0.434, -11.022, w, 0.028, 0.044, c);
  }
  plane(x, y, -11.026, w - 0.044, 1.714, 0xf5ecdf, 'white', 0, 0, 0, 'vitrine');
  solid(x, y, -11, w, 1.823, 0.149);
}
// Openings are cut only in the bays clear of the diagonal stringers.
// Seen from the dark half-landing the back sash frames a patch of sky.
function back(id) {
  const x = yardDoor[id],
    b = row[id],
    p = plans[id],
    dir = p.dir;
  const panel = (a, e, lo, hi) => {
    if (e - a < 0.001) return;
    wall((a + e) / 2, (lo + hi) / 2, -11, e - a, hi - lo, 0.16, b.wall, b.map);
  };
  // A wall head that lands on a floor line is cut 24 mm short so it sits
  // inside the slab above (see add() in render.js). The stair hall has no
  // slab, and the cut left a slot at every storey with the yard showing
  // through. These panels lap a hair above the line and are never cut.
  const seam = 0.004;
  for (let k = 0; k < 4; k++) {
    const low = floors[k] + (k ? seam / 2 : 0),
      h = floors[k + 1] + seam;
    let left = -5;
    const windows = [{ x, door: k === 0 }];
    const space = 4.833 - p.end - (p.turn ? 1.19 : 0);
    if (k && space > 1.115) windows.push({ x: dir * (4.82 - space / 2), wide: space > 1.56 });
    windows.sort((a, b) => a.x - b.x);
    for (const { x, door, wide } of windows) {
      const r = door ? 0.536 : wide ? 0.612 : 0.473;
      const mid = floors[k] + 1.589;
      panel(left, x - r, low, h);
      if (door) {
        panel(x - r, x + r, 2.363, h);
        rearExit(id);
      } else {
        panel(x - r, x + r, low, mid - 0.876);
        panel(x - r, x + r, mid + 0.876, h);
        sash(x, mid, id, wide);
      }
      left = x + r;
    }
    panel(left, 5, low, h);
  }
  box(0, roof - 0.113, -11.104, 10, 0.131, 0.234, b.stone);
  const side = dir * 4.748;
  pole(side, 6.766, -11.229, 0.082, 13.551, id === 7 ? 0x468072 : metal);
  solid(side, 6.766, -11.229, 0.166, 13.551, 0.166);
  for (let i = 0; i < 9; i++) {
    pole(side, 0.543 + i * 1.516, -11.228, 0.098, 0.086, 0x58514a);
    box(side, 0.544 + i * 1.516, -11.116, 0.185, 0.101, 0.126, metal);
  }
  line(side, 0.327, -11.23, side, 0.093, -11.46, 0.087, metal);
  if (id === 1 || id === 6) {
    const txt = id === 1 ? 'NO BALL|PLAYING' : 'PLEASE|CLOSE GATE';
    plane(
      id === 1 ? -1.573 : 1.902,
      2.172,
      -11.086,
      2.369,
      0.862,
      0xe3b891,
      label('yardRule' + id, txt, null, '#cfb295', 'Georgia', 2.75),
      pi,
      0,
      0,
      'sign',
    );
  }
}

// The boards on party fences do not all reach the ground. At the foot of
// each opening is a small track through the soil under the fallen leaves.
export const gapDepth = (id) => (id === 1 ? 15.93 : 12.862 + (id % 3) * 1.192);
function fence(id, edge) {
  const rng = variation(1214 + id),
    end = (id >= 6 && edge > 0) || (id <= 1 && edge < 0);
  const side = id % 2 ? -edge : edge,
    d0 = 11.063,
    d1 = border + 0.038,
    len = d1 - d0;
  if (end) {
    wall(side * 4.942, 1.203, -(d0 + d1) / 2, 0.128, 2.436, len, row[id].wall, row[id].map);
    box(side * 4.942, 2.461, -(d0 + d1) * 0.5, 0.188, 0.093, len, row[id].stone);
    return;
  }
  const gap = gapDepth(id);
  group(side * 5, 0, -d0, pi * 0.5, () => {
    for (let j = 0; j < 44; j++) {
      const d = (len * (j + 0.5)) / 44,
        h = rng(1.743, 1.884),
        bottom = Math.abs(d + d0 - gap) < 0.311 ? 0.146 : 0.017 + 0.009 * (1 + Math.sin(j * 1.737 + id));
      // A dry reveal between cedar and wet pavers. The posts and the
      // bottom edge of each individual plank stop different sizes.
      solid(d, (h + bottom) / 2, 0, len / 44 - 0.002, h - bottom, 0.065);
      box(
        d,
        (h + bottom) / 2,
        0,
        len / 44 - 0.002,
        h - bottom,
        0.065,
        id % 3 ? [0x78614c, 0x746151, 0x775d46][j % 3] : 0x58635a,
        'wood',
      );
      for (let y of [0.205, 1.516]) box(d, y, 0.036, 0.012, 0.012, 0.013, 0x48423b);
    }
    for (let y of [0.217, 1.522]) box(len / 2, y, -0.065, len, 0.101, 0.072, 0x615340, 'wood');
    for (let i = 0; i < 6; i++) {
      const x = 0.13 + (i * (len - 0.26)) / 5;
      if (Math.abs(x + d0 - gap) < 0.321) continue;
      wall(x, 0.939, 0, 0.109, 1.878, 0.134, wood, 'wood');
      box(x, 1.905, 0, 0.137, 0.058, 0.149, slate);
    }
  });
}
function pavers(id) {
  const rand = variation(492 + id);
  const colors = [0x97816b, 0xb2a18b, 0x8d7d70, 0xb58a68, 0x987d67, 0x716b5e, 0xab9588, 0x867c74];
  if (!id) foundation();
  else box(0, -0.119, -14.488, 10, 0.213, 7.222, 0x504133, 'stone');
  const n = 11 + ((id * 5) % 8),
    m = Math.round(n * 0.706);
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      if (!id && i === 1 && j === 4) {
        trench();
        continue;
      }
      const a = -5 + (i * 10) / n,
        b = a + 10 / n,
        d = 10.994 + (j * 7.01) / m;
      box(
        (a + b) * 0.5,
        -0.05,
        -d - 3.505 / m,
        b - a - 0.006,
        0.1,
        7.01 / m - 0.006,
        rand() < 0.132 ? colors[(id + 3) % 8] : colors[id],
        'stone',
      );
    }
  }
  const maps = ['fieldRed', 'lime', 'flemish', 'ashlar', 'tapestry', 'fieldRed', 'lime', 'flemish'];
  wall(
    0,
    1.041,
    -border,
    10,
    2.106,
    0.182,
    id === 1 ? 0xfdf6e6 : id === 6 ? 0xf4cc9e : row[id].wall,
    maps[id],
  );
  box(0, 2.124, -border, 10, 0.086, 0.284, row[id].stone);
  for (let j = 0; j < 20; j++) box(-4.75 + j * 0.5, 2.126, -border, 0.009, 0.092, 0.289, 0x68564a);
}

// A second row appears across the patch of gardens when looking down from
// the roof. The backs of the houses on the cross streets form its two ends.
function facing(id) {
  if (id <= 1 || id >= 6) return;
  const x = (id < 4 ? 1 : -1) * (id % 2 ? -1 : 1) * 2.002;
  group(x, 0, -18.761, 0, () => {
    const h = id === 2 || id === 5 ? 12.174 : 15.337;
    box(0, h * 0.5, -4.845, 5.974, h, 9.695, id % 2 ? 0x935341 : 0xc6896a, 'fieldRed');
    box(0, h + 0.071, -4.852, 6.209, 0.27, 10.128, slate);
    for (let k = 0; k < (h > 13 ? 5 : 4); k++) {
      const y = 1.569 + k * 3.014;
      for (let j of [-1, 0, 1]) {
        const X = 1.897 * j;
        box(X, y, 0.057, 1.214, 1.927, 0.174, 0x382e2b);
        const lights = (j + 2 * k + id) % 5 === 0;
        box(
          X,
          y,
          0.141,
          1.066,
          1.794,
          0.057,
          lights ? 0xf9c26b : glass,
          'white',
          0,
          0,
          0,
          lights ? 'glow' : 'ledge',
        );
        box(X, y, 0.177, 0.041, 1.841, 0.052, metal);
        box(X, y + 0.154, 0.177, 1.089, 0.074, 0.052, metal);
        for (let sign of [-1, 1]) box(X, y + sign * 0.991, 0.145, 1.344, 0.166, 0.322, row[id].stone);
        if (lights) {
          box(X, y + 0.517, 0.188, 1.098, 0.658, 0.037, 0x937357);
          box(X, y - 0.653, 0.259, 0.241, 0.518, 0.139, 0x66503b);
        }
      }
      if (k === 0) continue;
      const u = id % 2 ? -0.884 : 0.92;
      box(u, y - 0.932, 0.673, 3.693, 0.137, 1.282, metal);
      for (let dy of [-0.648, 0.044]) box(u, y + dy, 1.295, 3.7, 0.056, 0.044, metal);
      for (let j = -10; j <= 10; j++) box(u + j * 0.181, y - 0.412, 1.31, 0.029, 0.994, 0.031, metal);
      for (let s of [-1, 1]) {
        box(u + s * 1.815, y + 0.024, 0.71, 0.04, 0.046, 1.215, metal);
        line(u + s * 1.708, y - 1.606, 0.121, u + s * 1.708, y - 0.906, 1.141, 0.058, metal);
        box(u + 1.392 + s * 0.223, y + 0.606, 1.445, 0.059, 3.044, 0.047, metal);
      }
      for (let j = -3; j < 8; j++) box(u + 1.392, y + j * 0.255, 1.45, 0.493, 0.045, 0.034, metal);
      if (k === 1 || k === 4)
        for (let j = 0; j < 3; j++) {
          add('cap', u - 1.397 + j * 0.379, y - 0.689, 1.023, 0.29, 0.344, 0.288, 0xbf7249, 'white', pi);
          ball(u - 1.396 + j * 0.379, y - 0.443, 1.006, 0.351, 0.344, 0.298, 0x748036);
        }
    }
  });
}
export function backyard(id) {
  const i = Math.floor(id / 2) - 1,
    left = id % 2 === 0;
  back(id);
  facing(id);
  section(i, left, 'yard', () => {
    pavers(id);
    binBay(id);
    fence(id, 1);
    if (id < 2) fence(id, -1);
    courtyard(id);
    yardModules[id]();
  });
}
