// A knot of purslane in a crack in the flags by the market. Fern Dalton at 46
// drew the plants of the city for a children's field guide, and the
// children who walked her round afterwards showed her this one: "a knot of
// purslane on the corner by the deli had the tread of a bicycle tire
// pressed into its fat pink stems." Here it is, behind the back wheel of
// the bicycle that leans outside the market, with the dusty print of the
// tire running across the flag and through the middle of the plant. Bend
// down to it and its little yellow flowers open, the way purslane opens
// for the sun.
import { add, ball, line, plane, group, canvas, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { variation } from './street-trees.js';
import { worked } from './works.js';

const { sin, cos, abs, min, max } = Math;

// Just behind the bicycle's back wheel, on the line it was wheeled in along.
// Local +z runs the way the bike was pushed in, so the tread runs along z.
const at = { x: 0.42, z: 3.96, yaw: -0.233 };
const treadX = 0.012, // where the tire's middle passed, across the plant
  treadW = 0.034; // the width of the print

const stem = 0xa2414c,
  stemDeep = 0x7d2f3a,
  leaf = 0x4c7a2a,
  leafSun = 0x6c9437,
  bruise = 0x3e5326,
  petal = 0xf3c630,
  bud = 0x9aa23a;

// The tire's print: rows of small square blocks in dust, broken where the
// tire lifted, a shade darker than the flag. And the crack the plant found.
function prints() {
  canvas('duetPurslaneTread', 64, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const rand = variation(5021);
    for (let y = 0; y < h; y += 11) {
      // Heavier where the tire came down through the plant, lighter at the ends.
      const weight = 0.35 + 0.65 * sin((y / h) * pi) ** 0.6;
      for (let col = 0; col < 4; col++) {
        if (rand() > weight) continue;
        const x = 8 + col * 12 + (y % 22 ? 6 : 0);
        c.fillStyle = `rgba(62,55,49,${0.75 + 0.25 * rand()})`;
        // Each block crumbles a little at its edges.
        for (let k = 0; k < 9; k++)
          c.fillRect(x + rand(0, 6), y + rand(0, 5), rand(2, 4), rand(2, 4));
      }
    }
  });
  canvas('duetPurslaneCrack', 256, 32, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const rand = variation(6610);
    c.strokeStyle = '#1e1a17';
    c.lineCap = 'round';
    let x = 4,
      y = 16;
    c.beginPath();
    c.moveTo(x, y);
    while (x < w - 4) {
      x += rand(5, 13);
      y = Math.max(6, Math.min(26, y + rand(-4, 4)));
      c.lineTo(x, y);
    }
    // Widest in the middle, where the roots went in.
    c.lineWidth = 2.5;
    c.stroke();
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(100, 15);
    c.lineTo(156, 17);
    c.stroke();
  });
}

// A leaf of purslane: a fat little paddle, glossy, thicker than it looks.
function paddle(x, y, z, a, len, col, squash = 1) {
  const w = len * (0.5 + 0.15 * squash),
    h = 0.0035 * squash + 0.0012;
  add('ball', x + 0.45 * len * sin(a), y + h * 0.45, z + 0.45 * len * cos(a), w, h, len, col, 'white', -0.12 * squash, a, 0);
}

// The flat sprawling knot, every stem lying out from one crown in the crack.
// Returns the tips, where the flowers are.
function knot() {
  const rand = variation(81423),
    tips = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    let a = (i / n) * 2 * pi + rand(-0.18, 0.18);
    const len = rand(0.08, 0.15),
      bend = rand(-1.1, 1.1);
    let x = 0,
      z = 0,
      r = 0.0046;
    const steps = 6;
    let y1 = 0;
    for (let k = 0; k < steps; k++) {
      const seg = len / steps;
      a += (bend / steps) * (0.6 + 0.4 * sin(i + k));
      const nx = x + seg * sin(a),
        nz = z + seg * cos(a);
      // Where the tire went over, the stems lie flat in the dust and bruise.
      const pressed = abs((x + nx) / 2 - treadX) < treadW / 2;
      const lift = (u) => 0.0018 + 0.006 * sin(u * pi * 0.8);
      const y0 = pressed ? 0.0008 : lift(k / steps);
      y1 = pressed ? 0.0008 : lift((k + 1) / steps);
      line(x, y0 + r * 0.5, z, nx, y1 + r * 0.5, nz, r, pressed ? stemDeep : stem, 'pole');
      // Leaves crowd the stem in pairs, more of them towards the tip.
      if (k >= 1) {
        const sq = pressed ? 0.3 : 1;
        for (const s of [-1, 1]) {
          const col = pressed ? bruise : rand() < 0.55 ? leaf : leafSun;
          paddle(nx, y1 + r * 0.3, nz, a + s * rand(0.6, 1.2), rand(0.012, 0.019) * (0.7 + k / steps), col, sq);
        }
      }
      // Side shoots, each ending in its own little rosette.
      if ((k === 2 || k === 4) && rand() < 0.65) {
        const b = a + (rand() < 0.5 ? -1 : 1) * rand(0.6, 1),
          bl = rand(0.025, 0.045),
          bx = nx + bl * sin(b),
          bz = nz + bl * cos(b),
          bp = abs(bx - treadX) < treadW / 2,
          by = bp ? 0.0008 : y1 + 0.001;
        line(nx, y1 + r * 0.5, nz, bx, by + 0.0016, bz, r * 0.7, bp ? stemDeep : stem, 'pole');
        for (let j = 0; j < 4; j++)
          paddle(bx, by + 0.001, bz, b + (j - 1.5) * 0.8, rand(0.012, 0.017), bp ? bruise : j % 2 ? leaf : leafSun, bp ? 0.3 : 1);
      }
      x = nx;
      z = nz;
      r *= 0.88;
    }
    const pressedTip = abs(x - treadX) < treadW / 2;
    for (let j = 0; j < 6; j++)
      paddle(
        x,
        (pressedTip ? 0.0008 : y1) + 0.001,
        z,
        a + (j - 2.5) * 0.62,
        rand(0.013, 0.02),
        pressedTip ? bruise : j % 2 ? leaf : leafSun,
        pressedTip ? 0.3 : 1,
      );
    if (!pressedTip) tips.push([x, (pressedTip ? 0.0008 : y1) + 0.004, z]);
  }
  // The crown, thick and reddish, wedged in the crack.
  ball(0, 0.004, 0, 0.03, 0.009, 0.026, stemDeep);
  return tips;
}

const rigs = [];
export function purslane() {
  prints();
  const state = { open: 0, from: 0, at: null, seen: false };
  group(at.x, 0, at.z, at.yaw, () => {
    // The crack in the flag that it found to grow in.
    plane(0, 0.0004, 0, 0.36, 0.045, 0x2a2622, 'duetPurslaneCrack', 0.35, -pi / 2);
    // The tire's print across the flag and through the plant.
    plane(treadX, 0.0007, 0.02, treadW + 0.008, 0.62, 0x5a524b, 'duetPurslaneTread', 0, -pi / 2);
    const tips = knot();
    // Three flowers no bigger than a lentil, shut until someone bends down.
    for (const [fx, fy0, fz] of [tips[1], tips[6], tips[10]].filter(Boolean)) {
      const fy = fy0 - 0.002;
      ball(fx, fy + 0.006, fz, 0.006, 0.006, 0.006, bud);
      rigs.push(animateParts(
        fx,
        fy + 0.007,
        fz,
        (m, time) => {
          if (state.at === null) state.at = time;
          const t = min(1, max(0, (time - state.at) / 1.1));
          const e = t * t * (3 - 2 * t);
          const k = state.from + (state.open - state.from) * e;
          const s = max(0.001, k);
          m.makeScale(s, 0.4 + 0.6 * s, s);
          return t >= 1;
        },
        () => {
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * 2 * pi + fx * 40;
            add('ball', fx + 0.0055 * sin(a), fy + 0.0078, fz + 0.0055 * cos(a), 0.0065, 0.0014, 0.0082, petal, 'white', 0.25, a, 0);
          }
          ball(fx, fy + 0.0086, fz, 0.0034, 0.002, 0.0034, 0xe0a019);
        },
        2,
      ));
    }
  });
  touch(
    at.x,
    0.01,
    at.z,
    0.09,
    0.45,
    () => (state.open ? 'Leave the purslane be' : 'Look closer at the purslane'),
    (audio) => {
      state.from = state.open;
      state.open = state.open ? 0 : 1;
      state.at = null;
      for (const m of rigs) m.asleep = false;
      if (state.open) audio?.toy?.('marble', [[84, 0.5], [88, 0.5], [91, 1]], 0.16);
      if (state.open && !state.seen) {
        state.seen = true;
        worked.listen?.('egg', {
          id: 'purslane',
          name: 'Fat pink stems',
          line: 'Found the purslane by the market with a bicycle tread pressed into its stems, and watched its flowers open.',
        });
      }
    },
  );
}
