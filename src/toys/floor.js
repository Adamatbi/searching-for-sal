// Low things at Tiny Town: a tin penguin that walks a metre when wound, a
// jack-in-the-box on the counter, and the den the children have made under
// the train table.
import { animateParts, add, box, ball, pole, line, ring, group, point, pi } from '../render.js';
import { paint, running, handle, smooth, generator, now } from './kit.js';

const { sin, cos, exp, min, max } = Math;

// Tin penguin, 9 cm, walks a metre along the floor and stops; wound again
// it turns and walks back.
export function penguin(x, z) {
  const st = { dir: 1, from: 0 };
  const T = 9;
  const walk = running(
    x,
    0,
    z,
    (m, e) => {
      const u = min(1, e / T),
        d = Number.isFinite(e) ? u - (0.06 * sin(pi * u)) : 0,
        live = e < T ? 1 : 0,
        w = Number.isFinite(e) ? e : 0;
      const at = st.from + st.dir * d * 1.0;
      m.makeRotationY(st.dir > 0 ? 0 : pi);
      m.setPosition(0, 0, at);
      const r = (tmp ??= new m.constructor());
      m.multiply(r.makeRotationZ(live * 0.2 * sin(w * 10) * (1 - u * 0.6)));
      m.multiply(r.makeTranslation(0, live * 0.004 * Math.abs(sin(w * 10)), 0));
      return e >= T;
    },
    () => {
      const navy = 0x1f2a44;
      ball(0, 0.045, 0, 0.055, 0.075, 0.05, navy, 'white', 'metal');
      ball(0, 0.042, 0.012, 0.04, 0.06, 0.03, 0xf1ece0, 'white', 'metal');
      ball(0, 0.087, 0.004, 0.04, 0.036, 0.038, navy, 'white', 'metal');
      add('cap', 0, 0.086, 0.028, 0.012, 0.016, 0.012, 0xe58a24, 'white', pi / 2, 0, 0, 'metal');
      for (const s of [-1, 1]) {
        ball(s * 0.011, 0.093, 0.02, 0.008, 0.008, 0.004, 0xffffff, 'white', 'metal');
        ball(s * 0.011, 0.093, 0.022, 0.004, 0.004, 0.003, 0x111111);
        add('ball', s * 0.03, 0.05, 0, 0.012, 0.05, 0.026, navy, 'white', 0, 0, s * 0.25, 'metal');
        box(s * 0.013, 0.004, 0.014, 0.018, 0.008, 0.03, 0xe58a24, 'white', 0, 0, 0, 'metal');
      }
      ball(0, 0.03, -0.022, 0.03, 0.02, 0.01, 0xc23a2a, 'white', 'metal');
    },
    7,
  );
  // The key in his back turns while he goes.
  const key = running(
    x,
    0,
    z,
    (m, e) => {
      const u = min(1, e / T),
        d = Number.isFinite(e) ? u - 0.06 * sin(pi * u) : 0;
      m.makeRotationY(st.dir > 0 ? 0 : pi);
      m.setPosition(0, 0, st.from + st.dir * d);
      const r = (tmp ??= new m.constructor());
      m.multiply(r.makeTranslation(0, 0.05, -0.03));
      m.multiply(r.makeRotationZ(e < T ? -e * 4 : 0));
      return e >= T;
    },
    () => {
      line(0, 0, 0, 0, 0, -0.012, 0.002, paint.brass, 'pole', 'white', 'metal');
      for (const s of [-1, 1]) ball(s * 0.009, 0, -0.013, 0.014, 0.012, 0.003, paint.brass, 'white', 'metal');
    },
    7,
  );
  const ends = [point(x, 0.06, z), point(x, 0.06, z + 1)];
  const target = handle(x, 0.06, z, 0.08, 'Wind the penguin', (audio) => {
    if (now() - walk.t0 < T) return;
    if (walk.n) {
      st.from += st.dir;
      st.dir = -st.dir;
    }
    walk.start();
    key.start();
    target.at.copy(ends[st.dir > 0 ? 1 : 0]);
    audio.toy?.('wind');
  }, 2.1);
}
let tmp = null;

// Pop goes the weasel, cranked: [midi, beats].
const weasel = [
  [60, 1], [60, 0.5], [62, 1], [62, 0.5], [64, 0.5], [67, 0.5], [64, 0.5], [60, 1],
  [55, 0.5], [60, 1], [60, 0.5], [62, 1], [62, 0.5], [64, 1.5], [60, 1],
  [55, 0.5], [60, 1], [60, 0.5], [62, 1], [62, 0.5], [64, 0.5], [67, 0.5], [64, 0.5], [60, 1],
];
const beat = 0.2;
const popAt = weasel.reduce((s, [, b]) => s + b, 0) * beat;

export function jackInTheBox() {
  const st = { up: false, mode: 'rest' };
  const S = 0.1;
  const tinColours = [0xc23a2a, 0xe6b23a, 0x2a5a8a, 0x3a7a4a];
  // The tin box, printed on its four sides.
  box(0, 0.004, 0, S, 0.008, S, 0x2a2420, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 4; k++) {
    const a = (k * pi) / 2;
    group(0, 0, 0, a, () => {
      box(0, S / 2, S / 2 - 0.002, S, S, 0.004, tinColours[k], 'white', 0, 0, 0, 'metal');
      for (let j = 0; j < 4; j++) ball(-0.035 + 0.023 * j, S / 2, S / 2, 0.012, 0.012, 0.003, tinColours[(k + j + 1) % 4], 'white', 'metal');
      box(0, S - 0.004, S / 2, S + 0.002, 0.006, 0.006, 0xe6c46a, 'white', 0, 0, 0, 'metal');
    });
  }
  const crank = running(
    S / 2 + 0.006,
    0.05,
    0,
    (m, e) => {
      m.makeRotationX(st.mode === 'crank' && e < popAt ? e * 9 : 0);
      return st.mode !== 'crank' || e >= popAt;
    },
    () => {
      line(0, 0, 0, 0.012, 0, 0, 0.003, paint.brass, 'pole', 'white', 'metal');
      line(0.012, 0, 0, 0.012, 0.03, 0, 0.0025, paint.brass, 'pole', 'white', 'metal');
      line(0.012, 0.03, 0, 0.026, 0.03, 0, 0.004, 0x3a2418);
    },
    4,
  );
  const lift = (e) =>
    st.mode === 'crank' ? (e < popAt ? 0 : 1 - exp(-5 * (e - popAt)) * cos(16 * (e - popAt))) : st.mode === 'down' ? 1 - smooth(e / 0.3) : 0;
  const lid = running(
    0,
    S,
    -S / 2,
    (m, e) => {
      const open = st.mode === 'crank' ? (e < popAt ? 0 : smooth((e - popAt) / 0.07)) : st.mode === 'down' ? 1 - smooth(e / 0.3) : 0;
      m.makeRotationX(-2.3 * open);
      return e > popAt + 3;
    },
    () => {
      box(0, 0.003, S / 2, S + 0.004, 0.006, S + 0.004, 0xe6c46a, 'white', 0, 0, 0, 'metal');
      ball(0, 0.008, S - 0.004, 0.012, 0.008, 0.006, 0xc23a2a, 'white', 'metal');
    },
    4,
  );
  const jack = running(
    0,
    0.02,
    0,
    (m, e) => {
      const h = lift(e);
      m.makeTranslation(0, 0.13 * h, 0);
      return e > popAt + 3;
    },
    () => {
      // A turned wooden head under a pointed cap, a ruff, a felt collar.
      ball(0, 0.055, 0, 0.05, 0.055, 0.05, 0xf0c9a0);
      ball(0, 0.052, 0.023, 0.012, 0.012, 0.01, 0xc23a2a);
      for (const s of [-1, 1]) ball(s * 0.012, 0.064, 0.022, 0.006, 0.008, 0.004, 0x1a1414);
      add('cap', 0, 0.098, 0, 0.044, 0.05, 0.044, 0x2a5a8a);
      ball(0, 0.125, 0, 0.012, 0.012, 0.012, 0xe6b23a);
      for (let k = 0; k < 10; k++) {
        const a = (k * pi) / 5;
        ball(0.026 * cos(a), 0.026, 0.026 * sin(a), 0.022, 0.012, 0.022, k % 2 ? 0xefe1b6 : 0xc23a2a);
      }
    },
    4,
  );
  // The spring stretches between the floor of the box and his collar.
  const spring = running(
    0,
    0.012,
    0,
    (m, e) => {
      m.makeScale(1, 0.25 + 1.35 * lift(e), 1);
      return e > popAt + 3;
    },
    () => {
      for (let k = 0; k < 7; k++) ring(0, 0.01 * k, 0, 0.018, 0.0018, paint.steel, pi / 2, 0, 'metal');
    },
    4,
  );
  const all = [crank, lid, jack, spring];
  handle(0, 0.06, 0, 0.08, () => (st.up ? 'Push the jack back in' : 'Turn the handle'), (audio) => {
    const busy = st.mode === 'crank' && now() - jack.t0 < popAt + 0.5;
    if (busy) return;
    if (st.up) {
      st.mode = 'down';
      st.up = false;
      audio.hand('lid', false);
    } else {
      st.mode = 'crank';
      st.up = true;
      audio.toy?.('crank', weasel, beat);
      setTimeout(() => audio.toy?.('pop'), popAt * 1000);
    }
    for (const p of all) p.start();
  });
}

// Under the train table: where the children go.
export function den() {
  const r = generator(7121);
  // A folded blanket for a floor, a torch left on, two picture books.
  box(-2.6, 0.006, -2.2, 0.9, 0.012, 0.7, 0x8a3a3a, 'white', 0.12, 0, 0, 'velvet');
  for (let k = 0; k < 9; k++) box(-2.6 - 0.4 + k * 0.1, 0.0125, -2.2, 0.03, 0.001, 0.68, 0xe6c88a, 'white', 0.12, 0, 0, 'velvet');
  group(-2.35, 0.012, -2.05, 0.7, () => {
    add('pole', 0, 0.016, 0, 0.03, 0.12, 0.03, 0x2a5a8a, 'white', 0, 0, pi / 2, 'metal');
    add('pole', 0.068, 0.016, 0, 0.042, 0.02, 0.042, paint.steel, 'white', 0, 0, pi / 2, 'metal');
    ball(0.079, 0.016, 0, 0.012, 0.03, 0.03, 0xfff0c0, 'white', 'glow');
  });
  for (const [x, z, a, c] of [[-2.85, -2.35, 0.4, 0xe6b23a], [-2.6, -2.5, -0.3, 0x3a7a4a]]) {
    group(x, 0.012, z, a, () => {
      for (const s of [-1, 1]) {
        box(s * 0.075, 0.003, 0, 0.15, 0.004, 0.2, c, 'white', 0, 0, s * 0.05);
        box(s * 0.073, 0.0058, 0, 0.142, 0.0015, 0.19, 0xf4ecd8, 'white', 0, 0, s * 0.05);
      }
    });
  }
  // Crayons, worn to stubs, and one marble that got away.
  for (let k = 0; k < 6; k++)
    group(-2.95 + r(-0.15, 0.15), 0.017, -1.95 + r(-0.12, 0.12), r(0, pi), () => {
      add('pole', 0, 0, 0, 0.009, r(0.03, 0.07), 0.009, [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0x7a3a6a, 0xd86a2a][k], 'white', 0, 0, pi / 2);
    });
  ball(-1.4, 0.008, -2.95, 0.016, 0.016, 0.016, 0x3a86c2, 'white', 'dew');
  ball(-3.7, 0.008, -1.4, 0.016, 0.016, 0.016, 0xd8402a, 'white', 'dew');
  // A red mitten, the left of a pair.
  group(-1.9, 0.004, -1.6, 0.9, () => {
    ball(0, 0.008, 0, 0.09, 0.016, 0.11, 0xb52a24, 'white', 'velvet');
    ball(0.045, 0.008, 0.03, 0.03, 0.014, 0.05, 0xb52a24, 'white', 'velvet');
    box(0, 0.008, -0.06, 0.085, 0.017, 0.03, 0xefe1b6, 'white', 0, 0, 0, 'velvet');
  });
  // Stickers on the underside of the table top, put where only they look.
  const stars = [0xe6b23a, 0xc23a2a, 0x3a86c2, 0x5fae5a, 0xe9e2d0];
  for (let k = 0; k < 26; k++) {
    const x = -2.5 + r(-1.1, 1.1),
      z = -2.15 + r(-0.9, 0.9);
    add('ball', x, 0.835, z, r(0.025, 0.05), 0.002, r(0.025, 0.05), stars[k % 5], 'white', 0, r(0, pi), 0, 'porcelain');
  }
  // A shoebox with a door cut in it, and in it the lost soldier.
  group(-3.3, 0, -2.7, 0.3, () => {
    for (const s of [-1, 1]) {
      box(s * 0.15, 0.06, 0, 0.004, 0.12, 0.18, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
      box(0, 0.06, s * 0.09, 0.3, 0.12, 0.004, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
    }
    box(0, 0.121, 0, 0.3, 0.003, 0.18, 0xe0d2b4, 'white', 0, 0, 0, 'petal');
    box(0.15, 0.04, 0, 0.006, 0.07, 0.05, 0x1a1410, 'white', 0, 0, 0, 'petal');
    group(0.05, 0, 0.02, 0, () => {
      pole(0, 0.012, 0, 0.004, 0.024, 0x2a5a8a, 'white', 'metal');
      ball(0, 0.028, 0, 0.007, 0.008, 0.007, 0xe8c0a0, 'white', 'metal');
      pole(0, 0.037, 0, 0.0045, 0.01, 0x1a1410, 'white', 'metal');
    });
  });
}
