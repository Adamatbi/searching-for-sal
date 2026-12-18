// The low board in the left-hand window of Tiny Town, below the train's
// floor run: a chess set left at the end of a famous game, a zoetrope with
// a horse in it, four tops to spin and two kaleidoscopes to look into.
import { animateParts, add, box, ball, pole, line, ring, group, pi } from '../render.js';
import { paint, running, handle, egg, generator } from './kit.js';

const { sin, cos, max, min, floor } = Math;
const ivory = 0xe9d7a8,
  ebony = 0x2b1d15;

// One Staunton piece, about 6 cm for a king, on a 3.75 cm square.
function piece(kind, white, x, z, lying = 0) {
  const c = white ? ivory : ebony;
  group(x, 0, z, white ? pi : 0, () => {
    pole(0, 0.003, 0, 0.012, 0.006, c, 'white', 'velvet');
    if (kind === 'P') {
      add('cap', 0, 0.014, 0, 0.016, 0.018, 0.016, c);
      ball(0, 0.027, 0, 0.012, 0.012, 0.012, c);
      return;
    }
    if (kind === 'R') {
      pole(0, 0.019, 0, 0.0085, 0.026, c);
      pole(0, 0.035, 0, 0.011, 0.008, c);
      for (let k = 0; k < 4; k++) box(0.007 * cos((k * pi) / 2), 0.041, 0.007 * sin((k * pi) / 2), 0.005, 0.005, 0.005, c);
      return;
    }
    if (kind === 'N') {
      pole(0, 0.012, 0, 0.009, 0.014, c);
      add('box', 0, 0.026, 0.002, 0.011, 0.024, 0.018, c, 'white', -0.35);
      add('box', 0, 0.034, 0.009, 0.009, 0.01, 0.016, c, 'white', 0.3);
      return;
    }
    add('cap', 0, 0.02, 0, 0.018, 0.03, 0.018, c);
    if (kind === 'B') {
      ball(0, 0.04, 0, 0.012, 0.018, 0.012, c);
      ball(0, 0.051, 0, 0.004, 0.004, 0.004, c);
      return;
    }
    const tall = kind === 'K' ? 0.012 : 0.008;
    pole(0, 0.04 + tall / 2, 0, 0.006, 0.012 + tall, c);
    pole(0, 0.05 + tall, 0, 0.009, 0.004, c);
    if (kind === 'Q') ball(0, 0.056 + tall, 0, 0.007, 0.007, 0.007, c);
    else {
      box(0, 0.06 + tall, 0, 0.003, 0.012, 0.003, c);
      box(0, 0.062 + tall, 0, 0.009, 0.003, 0.003, c);
    }
  });
}

// Paris, 1858, the opera box: the position after White's seventeenth move,
// rook to d8, mate.
const position = {
  white: 'Kc1 Rd8 Bg5 Pa2 Pb2 Pc2 Pe4 Pf2 Pg2 Ph2',
  black: 'Ke8 Qe6 Bf8 Rh8 Nb8 Pa7 Pe5 Pf7 Pg7 Ph7',
};
function chess() {
  const s = 0.0375;
  box(0, 0.006, 0, 8 * s + 0.024, 0.012, 8 * s + 0.024, paint.walnut, 'wood');
  for (let f = 0; f < 8; f++)
    for (let r = 0; r < 8; r++)
      box((3.5 - f) * s, 0.0125, -(3.5 - r) * s, s, 0.002, s, (f + r) % 2 ? 0xe3c48e : 0x6b3f24, 'wood');
  const place = (white, list) => {
    for (const p of list.split(' ')) {
      const f = 'abcdefgh'.indexOf(p[1]),
        r = Number(p[2]) - 1;
      group((3.5 - f) * s, 0.0135, -(3.5 - r) * s, 0, () => piece(p[0], white, 0, 0));
    }
  };
  place(true, position.white);
  place(false, position.black);
  // What each side has lost, laid down beside the board.
  const taken = [
    [false, 'B'], [false, 'N'], [false, 'R'], [false, 'P'], [false, 'P'], [false, 'P'],
    [true, 'Q'], [true, 'N'], [true, 'N'], [true, 'R'], [true, 'B'], [true, 'P'],
  ];
  taken.forEach(([white, k], j) =>
    group(0.19 + 0.03 * (j % 6), 0.0, (white ? -0.06 : 0.07) + 0.012 * floor(j / 6), 0, () =>
      group(0, 0.009, 0, 0, () => piece(k, white, 0, 0), 1, 0, pi / 2),
    ),
  );
}

// The zoetrope: a slotted drum that, spun, shows a horse at the gallop.
function zoetrope() {
  const R = 0.105,
    H = 0.085;
  pole(0, 0.05, 0, 0.006, 0.1, paint.brass, 'white', 'metal');
  pole(0, 0.006, 0, 0.05, 0.012, paint.walnut, 'wood');
  let spin = null;
  const T = 11;
  const angle = (e) => (e >= T ? 0 : 2 * pi * (1.3 * e - (0.65 * e * e) / T));
  spin = running(
    0,
    0.1,
    0,
    (m, e) => {
      m.makeRotationY(angle(e));
      return e >= T;
    },
    () => {
      pole(0, 0.002, 0, R, 0.004, 0x2b2622);
      for (let k = 0; k < 36; k++) {
        const a = (2 * pi * k) / 36;
        box(R * sin(a), H * 0.3, R * cos(a), 0.019, H * 0.6, 0.002, k % 2 ? 0xa43626 : 0x1d1b1a, 'white', a);
        if (k % 3 === 0) box(R * sin(a), H * 0.8, R * cos(a), 0.012, H * 0.4, 0.002, 0x1d1b1a, 'white', a);
      }
      ring(0, H, 0, R, 0.003, paint.brass, pi / 2, 0, 'metal');
      ring(0, 0.004, 0, R, 0.003, paint.brass, pi / 2, 0, 'metal');
    },
    6,
  );
  // Twelve drawings of one stride; the drum shows one at a time.
  for (let k = 0; k < 12; k++) {
    const ph = (2 * pi * k) / 12;
    zoeFigures.push(animateParts(
      0,
      0.1,
      0,
      (m) => {
        const e = performance.now() / 1000 - spin.t0;
        const shown = e >= T ? 0 : ((floor((angle(e) * 12) / (2 * pi)) % 12) + 12) % 12;
        if (shown === k) m.identity();
        else m.makeScale(1e-4, 1e-4, 1e-4);
        return e >= T + 0.2;
      },
      () => {
        const y = 0.034 + 0.003 * sin(2 * ph),
          c = 0x2a211c;
        ball(0, y, 0, 0.048, 0.02, 0.016, c);
        line(0.022, y + 0.004, 0, 0.034, y + 0.022, 0, 0.005, c);
        ball(0.039, y + 0.024, 0, 0.018, 0.009, 0.008, c);
        line(-0.024, y + 0.004, 0, -0.04, y - 0.004 + 0.008 * sin(ph), 0, 0.002, c);
        for (const [x, off] of [[0.016, 0], [0.012, 0.9], [-0.017, pi], [-0.021, pi + 0.9]]) {
          const a = 0.55 * sin(ph + off);
          line(x, y - 0.006, 0, x + 0.026 * sin(a), y - 0.006 - 0.026 * cos(a), 0, 0.0022, c);
        }
      },
      6,
    ));
  }
  handle(0, 0.15, 0, 0.12, 'Spin the zoetrope', (audio) => {
    spin.start();
    audio.toy?.('whirr');
    for (const m of zoeFigures) m.asleep = false;
  }, 2.2);
}
const zoeFigures = [];

let tmp = null;
// A top, lying on its side until it is spun.
function top(x, z, yaw, size, col, band, seed) {
  const H = 0.07 * size,
    R = 0.036 * size,
    rest = Math.atan(0.55 * H / R);
  const T = 8 + (seed % 3);
  const state = running(
    x,
    0,
    z,
    (m, e) => {
      let tilt = rest,
        spin = 0,
        prec = yaw;
      if (e < T) {
        const u = e / T;
        tilt = e < 0.25 ? rest * (1 - e / 0.25) + 0.03 * (e / 0.25) : 0.03 + 0.3 * u ** 3;
        spin = 45 * e - (22 * e * e) / T;
        prec = yaw + 3 * e + 2 * e * u;
      } else if (e < T + 0.35) {
        const u = (e - T) / 0.35;
        tilt = 0.33 + (rest - 0.33) * u * u;
        prec = yaw + 3 * T + 2 * T + 2 * (e - T);
        spin = 45 * T - 22 * T;
      } else {
        prec = yaw + (Number.isFinite(e) ? 5 * T + 0.7 : 0);
      }
      m.makeRotationY(prec);
      const r = (tmp ??= new m.constructor()).makeRotationZ(tilt);
      m.multiply(r);
      m.multiply(r.makeRotationY(spin));
      return e >= T + 0.35;
    },
    () => {
      add('cap', 0, H * 0.3, 0, 2 * R, H * 0.6, 2 * R, col, 'white', pi);
      pole(0, H * 0.62, 0, R * 0.96, H * 0.06, band);
      pole(0, H * 0.67, 0, R * 0.7, H * 0.05, 0xefe1b6);
      pole(0, H * 0.82, 0, R * 0.15, H * 0.3, paint.beech);
      ball(0, H, 0, R * 0.35, R * 0.25, R * 0.35, band);
      ball(0, 0.003, 0, 0.004, 0.006, 0.004, paint.steel, 'white', 'metal');
    },
    6,
  );
  handle(x, 0.05, z, 0.07, 'Spin the top', (audio) => {
    state.start();
    audio.toy?.('wind');
  }, 2.2);
}

// The kaleidoscope's view, drawn on the visitor's eye for a few seconds.
let scope = null;
function lookInto(seed) {
  if (typeof document === 'undefined') return;
  if (!scope) {
    const c = document.createElement('canvas');
    c.width = c.height = 720;
    Object.assign(c.style, {
      position: 'fixed',
      left: '50%',
      top: '50%',
      width: '86vmin',
      height: '86vmin',
      transform: 'translate(-50%, -50%)',
      borderRadius: '50%',
      pointerEvents: 'none',
      zIndex: 40,
      opacity: 0,
      transition: 'opacity 0.6s',
      boxShadow: '0 0 0 100vmax rgba(6, 5, 4, 0.96)',
    });
    document.body.appendChild(c);
    scope = { c, ctx: c.getContext('2d'), until: 0, frame: 0 };
    const close = () => (scope.until = Math.min(scope.until, performance.now() + 300));
    addEventListener('keydown', close);
    addEventListener('mousedown', close);
  }
  const r = generator(9137 + 71 * seed);
  const hues = [[352, 78, 52], [40, 92, 58], [205, 70, 50], [128, 45, 44], [280, 40, 52], [18, 85, 60], [55, 90, 70]];
  const shards = [];
  for (let k = 0; k < 46; k++) {
    const [h, s, l] = hues[floor(r(0, hues.length))];
    shards.push({ a: r(0, pi / 6), d: r(20, 340), size: r(10, 46), sides: floor(r(3, 7)), spin: r(0, 6.3), drift: r(-0.25, 0.25), col: `hsla(${h}, ${s}%, ${l + r(-8, 12)}%, ${r(0.55, 0.92)})` });
  }
  const start = performance.now();
  scope.until = start + 9000;
  scope.c.style.opacity = 1;
  const id = ++scope.frame;
  const draw = () => {
    if (id !== scope.frame) return;
    const t = (performance.now() - start) / 1000,
      g = scope.ctx;
    if (performance.now() > scope.until) {
      scope.c.style.opacity = 0;
      return;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0b0908';
    g.fillRect(0, 0, 720, 720);
    g.translate(360, 360);
    g.rotate(t * 0.12);
    for (let k = 0; k < 12; k++) {
      g.save();
      g.rotate((k * pi) / 6);
      if (k % 2) g.scale(1, -1);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 362, -0.001, pi / 6 + 0.001);
      g.closePath();
      g.clip();
      g.globalCompositeOperation = 'lighter';
      for (const p of shards) {
        const a = p.a + p.drift * t,
          x = p.d * cos(a),
          y = p.d * sin(a);
        g.fillStyle = p.col;
        g.beginPath();
        for (let j = 0; j < p.sides; j++) {
          const b = p.spin + t * p.drift * 2 + (2 * pi * j) / p.sides;
          g[j ? 'lineTo' : 'moveTo'](x + p.size * cos(b), y + p.size * sin(b));
        }
        g.fill();
      }
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const v = g.createRadialGradient(360, 360, 250, 360, 360, 362);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.85)');
    g.fillStyle = v;
    g.fillRect(0, 0, 720, 720);
    requestAnimationFrame(draw);
  };
  draw();
}

function kaleidoscope(x, z, yaw, col, seed) {
  group(x, 0, z, yaw, () => {
    for (const s of [-1, 1]) {
      line(s * 0.05, 0, 0.02, s * 0.05, 0.055, 0, 0.004, paint.walnut);
      line(s * 0.05, 0, -0.02, s * 0.05, 0.055, 0, 0.004, paint.walnut);
    }
    group(0, 0.065, 0, 0, () => {
      add('pole', 0, 0, 0, 0.034, 0.2, 0.034, col, 'white', 0, 0, pi / 2);
      for (const e of [-0.1, -0.04, 0.04]) ring(e, 0, 0, 0.0175, 0.003, paint.brass, 0, pi / 2, 'metal');
      add('pole', -0.104, 0, 0, 0.026, 0.01, 0.026, paint.brass, 'white', 0, 0, pi / 2, 'metal');
      const chamber = running(
        0.11,
        0,
        0,
        (m, e) => {
          m.makeRotationX(e < 9 ? e * 0.7 : 0);
          return e >= 9;
        },
        () => {
          add('pole', 0, 0, 0, 0.044, 0.022, 0.044, paint.brass, 'white', 0, 0, pi / 2, 'metal');
          for (let k = 0; k < 7; k++) {
            const a = k * 0.9;
            ball(0.012, 0.012 * cos(a), 0.012 * sin(a), 0.006, 0.006, 0.006, [0xd8402a, 0xe9b43a, 0x3a86c2, 0x5fae5a, 0xa75fb6][k % 5], 'white', 'dew');
          }
        },
        5,
      );
      handle(0, 0, 0, 0.09, 'Look into the kaleidoscope', () => {
        chamber.start();
        lookInto(seed + chamber.n);
        egg('toy-kaleidoscope', 'Through the kaleidoscope', 'Looked into a kaleidoscope in the window at Tiny Town and turned it.');
      }, 2.2);
    });
  });
}

export function windowBoard() {
  // Shop frame: the board runs along the left bay, between the glass and
  // the train's floor run (which keeps z −0.38 … −0.62 clear).
  const y = 0.12;
  box(-2.85, y / 2, -0.21, 3.0, y, 0.28, 0x22304a, 'white', 0, 0, 0, 'velvet');
  box(-2.85, y + 0.003, -0.21, 3.02, 0.006, 0.3, 0x2a3b5a, 'white', 0, 0, 0, 'velvet');
  group(-3.95, y + 0.006, -0.21, 0.05, chess);
  group(-3.4, y + 0.006, -0.2, 0, zoetrope);
  const tops = [
    [0.9, 0xd2462c, 0x2b5e8c],
    [1.15, 0x2d7a5a, 0xe0a832],
    [0.75, 0xe4a22a, 0xb6342a],
    [1.0, 0x3a4f8e, 0xefe1b6],
  ];
  tops.forEach(([s, c, b], k) => group(-2.95 + 0.24 * k, y + 0.006, -0.2 + 0.03 * (k % 2), 0, () => top(0, 0, 0.9 * k + 0.3, s, c, b, k)));
  kaleidoscope(-1.95, -0.2, 0.3, 0x7a2f4a, 1);
  kaleidoscope(-1.62, -0.23, -0.2, 0x2f5a7a, 2);
  // Puzzle books, stacked at the end of the board.
  const r = generator(4512);
  for (let k = 0; k < 7; k++)
    box(-1.45 + r(-0.008, 0.008), y + 0.009 + 0.017 * k, -0.2, 0.13, 0.016, 0.18, [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0xefe1b6, 0x7a3a6a, 0xd86a2a][k], 'white', r(-0.2, 0.2));
}
