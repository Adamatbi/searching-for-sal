import { touch } from './touch.js';
import { swing } from './works.js';
import { write } from './handwriting.js';
import * as T from 'three';
import {
  add,
  box,
  ball,
  pole,
  wall,
  group,
  line,
  ring,
  solid,
  plane,
  pi,
  canvas,
  shapes,
  animateParts,
} from './render.js';
import { label, brass, cream, glow, iron } from './block.js';
import { eased } from './edges.js';
import { hands } from './time.js';
import { variation } from './street-trees.js';
import { strikers, bench } from './brass/strikes.js';

const { sin, cos } = Math;
const sides = [-1, 1],
  ink = 0x151c1d,
  old = 0x602c19,
  rose = 0x8d4930,
  chestnut = 0xa6633a,
  bronze = 0xa57439,
  gold = 0xd89e3c,
  nickel = 0x9eacb2,
  plum = 0x601d32;
const plaque = (name, print, x, y, z, w, h) =>
  plane(x, y, z, w, h, 0xffffff, label(name, print, '#31281e', '#f1ce86', 'Georgia', w / h), 0, 0, 0, 'sign');

let struck = -Infinity,
  reply = -Infinity;
function serviceBell() {
  animateParts(
    0,
    0,
    0,
    (m) => {
      const t = (performance.now() - struck) / 254;
      m.makeTranslation(0, t < 1 ? -0.016 * sin(pi * t) ** 2 : 0, 0);
    },
    () => {
      pole(0, 0.103, 0, 0.006, 0.031, iron);
      pole(0, 0.117, 0, 0.018, 0.008, nickel);
    },
    6,
  );
  touch(0, 0.068, 0, 0.139, 1.59, 'Ring bell', (audio, notify) => {
    const now = performance.now(),
      delay = now - struck;
    if (delay < 206) return;
    const twice = delay < 2630 && now - reply > 3760;
    audio.counter(twice);
    struck = now;
    if (twice) {
      reply = now;
      notify('A cuckoo answers above the bench.', 3600);
    }
  });
}
export function cuckoo(x, y, z, r) {
  group(x, y + r * 1.245, z + 0.062, 0, () => {
    add('pole', 0, 0, 0, 0.105, 0.042, 0.105, ink, 'white', pi / 2);
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        const age = (performance.now() - reply) * 0.001;
        const out = Math.min(1, Math.max(0, Math.min((age - 0.31) * 3.7, (3.1 - age) * 2.43)));
        const bob = 0.008 * sin(age * 12.52);
        m.makeTranslation(0, out * (0.014 + bob), 0.149 * out);
      },
      () => {
        ball(0, -0.008, 0.003, 0.058, 0.052, 0.074, 0x946445);
        for (let s of sides) ball(s * 0.024, -0.009, 0.003, 0.012, 0.031, 0.052, old);
        ball(0, 0.016, 0.036, 0.041, 0.044, 0.042, 0x362626);
        ball(0, -0.004, 0.027, 0.036, 0.033, 0.045, cream);
        for (let s of sides) ball(0.014 * s, 0.018, 0.05, 0.007, 0.008, 0.007, ink);
        add('cap', 0, 0.013, 0.063, 0.015, 0.027, 0.015, brass, 'white', pi / 2);
      },
    );
    for (let s of sides) box(0.076 * s, -0.021, 0.039, 0.047, 0.091, 0.013, rose, 'wood', s * 0.616);
  });
  // The weights' chains: pulled, the bird comes out without the bell.
  if (pulls++ === 0)
    touch(x, y - r * 1.75, z + 0.02, 0.11, 1.5, 'Pull the cuckoo’s chain', (audio, notify) => {
      const now = performance.now();
      if (now - reply < 3760) return;
      reply = now;
      audio.cuckoo();
    });
}
let pulls = 0;
function chronometer() {
  // A gimballed marine chronometer. The inner box can pivot on a second
  // pair of pins at right angles to the pivots on the outside.
  eased(0, 0.019, 0, 0.373, 0.037, 0.366, old, 0, 0, 0, 'lit', 'wood');
  for (const s of sides) {
    box(0.169 * s, 0.109, 0, 0.026, 0.153, 0.358, chestnut, 'wood');
    box(0, 0.108, 0.167 * s, 0.32, 0.145, 0.028, rose, 'wood');
    box(0.168 * s, 0.191, 0, 0.025, 0.009, 0.353, old);
    for (let a of sides) {
      box(0.174 * s, 0.028, 0.144 * a, 0.026, 0.042, 0.057, brass, 'white', 0, 0, 0, 'metal');
      ball(0.188 * s, 0.091, 0.036 * a, 0.019, 0.021, 0.019, gold);
    }
    ring(0.193 * s, 0.069, 0, 0.038, 0.0048, gold, 0, pi / 2);
    line(0, 0.161, s * 0.111, 0, 0.161, s * 0.146, 0.0067, gold);
    line(0.124 * s, 0.161, 0, 0.161 * s, 0.161, 0, 0.0043, brass);
    ring(0, 0.077, 0.182 * s, 0.012, 0.0023, gold);
    ball(0.131 * s, 0.195, -0.16, 0.036, 0.031, 0.031, brass);
  }
  ring(0, 0.161, 0, 0.135, 0.008, gold, pi / 2);
  pole(0, 0.142, 0, 0.109, 0.099, brass, 'white', 'metal');
  ring(0, 0.196, 0, 0.106, 0.009, gold, pi / 2);
  plane(0, 0.198, 0, 0.199, 0.199, 0xffffff, 'diver', 0, -pi / 2, 0, 'sign');
  for (let j = 0; j < 2; j++) {
    animateParts(
      0,
      0.2,
      0,
      (m, t) => m.makeRotationY((-pi * 2 * (61500 + t)) / (j ? 3600 : 43200)),
      () => {
        box(0, 0.2 + j * 0.003, -(j ? 0.04 : 0.024), 0.006, 0.002, j ? 0.086 : 0.056, cream);
      },
      6,
    );
  }
  pole(0, 0.206, 0, 0.008, 0.006, brass);
  eased(0, 0.337, -0.183, 0.361, 0.304, 0.028, rose, 0, 0, 0, 'lit', 'wood');
  box(0, 0.337, -0.163, 0.318, 0.273, 0.019, 0x1e3229);
  plaque(
    'harborClock',
    'HARRIS    &    CO.|MARINE|CHRONOMETERS|No. 421  •  1937',
    0,
    0.342,
    -0.152,
    0.25,
    0.177,
  );
  for (let s of sides) line(0.163 * s, 0.194, 0.003, 0.161 * s, 0.334, -0.153, 0.004, brass);
  plaque('shipName', 'S. S.    A L B A N Y', 0, 0.146, 0.182, 0.233, 0.034);
}

function carriage(clock) {
  eased(0, 0.017, 0, 0.228, 0.034, 0.186, gold, 0, 0, 0, 'metal');
  for (let s of sides) {
    for (let a of sides) {
      const x = s * 0.097,
        z = a * 0.073;
      pole(x, 0.165, z, 0.013, 0.274, brass, 'white', 'metal');
      for (let y of [0.054, 0.271]) pole(x, y, z, 0.019, 0.038, gold);
    }
    plane(0.099 * s, 0.167, 0, 0.12, 0.256, 0xe0f2e7, 'white', pi / 2, 0, 0, 'vitrine');
    ring(0.041 * s, 0.15, -0.016, 0.042, 0.006, gold, 0, pi / 2);
    line(0.058 * s, 0.302, 0, 0.058 * s, 0.371, 0, 0.008, brass);
    ball(0.058 * s, 0.375, 0, 0.023, 0.021, 0.021, brass);
  }
  line(-0.055, 0.375, 0, 0.055, 0.375, 0, 0.012, brass);
  for (let j = 0; j < 5; j++) pole(-0.02 + j * 0.013, 0.162, -0.037, 0.003, 0.247, j % 2 ? bronze : nickel);
  box(0, 0.297, 0, 0.229, 0.025, 0.181, gold, 'white', 0, 0, 0, 'metal');
  eased(0, 0.316, 0, 0.198, 0.016, 0.166, brass, 0, 0, 0, 'metal');
  box(0, 0.157, 0.026, 0.152, 0.215, 0.012, cream);
  group(0, 0.185, 0.022, 0, () => clock(0, 0, 0, 0.271), 0.26);
  plane(0, 0.16, 0.078, 0.182, 0.246, cream, 'white', 0, 0, 0, 'vitrine');
  ring(0, 0.083, 0.039, 0.023, 0.0024, bronze);
  box(0, 0.088, 0.041, 0.004, 0.014, 0.003, ink);
}

const beat = { arc: 1, last: 0 };
function metronome() {
  const g = (shapes.pyramidTempo = new T.CylinderGeometry(0.043, 0.165, 0.359, 4, 1, false, pi / 4));
  add('pyramidTempo', 0, 0.202, 0, 1, 1, 1, rose, 'wood');
  box(0, 0.033, 0, 0.241, 0.053, 0.234, old, 'wood');
  box(0, 0.229, 0.076, 0.087, 0.292, 0.039, ink, 'white', 0, -0.232);
  for (let i = 0; i < 14; i++)
    box(0, 0.142 + i * 0.016, 0.117 - i * 0.00387, i % 3 ? 0.041 : 0.07, 0.002, 0.007, 0xe7ce98);
  animateParts(
    0,
    0.119,
    0.128,
    (m, t) => {
      // Stopped by hand it runs down over a beat or two and stands upright;
      // started, it swings up to its full arc again.
      const now = performance.now() / 1000,
        dt = Math.min(0.1, Math.max(0, now - (beat.last || now)));
      beat.last = now;
      beat.arc += ((bench.metronome ? 1 : 0) - beat.arc) * Math.min(1, dt * (bench.metronome ? 2.4 : 1.6));
      m.makeRotationZ(0.426 * beat.arc * cos(pi * 2 * t));
    },
    () => {
      box(0, 0.255, 0.13, 0.013, 0.301, 0.009, brass, 'white', 0, 0, 0, 'metal');
      eased(0, 0.233, 0.142, 0.05, 0.029, 0.022, nickel, 0, 0, 0, 'metal');
      box(0, 0.236, 0.154, 0.039, 0.004, 0.001, ink);
    },
    11,
  );
  add('pole', 0, 0.119, 0.128, 0.027, 0.032, 0.027, bronze, 'white', pi / 2);
  box(0, 0.405, 0, 0.071, 0.023, 0.073, gold);
  touch(0, 0.24, 0.1, 0.12, 1.5, () => (bench.metronome ? 'Stop the metronome' : 'Start the metronome'), (audio) => {
    bench.metronome = !bench.metronome;
    audio.hand('key', bench.metronome);
  });
}

function domes() {
  const profile = [
    [0, 0],
    [0.116, 0],
    [0.116, 0.345],
  ];
  for (let j = 1; j <= 15; j++)
    profile.push([0.116 * cos((j * pi) / 30), 0.345 + 0.116 * sin((j * pi) / 30)]);
  profile.shift();
  shapes.bellGlass = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    26,
  );
  for (let j = 0; j < 3; j++) {
    const c = [brass, nickel, bronze][j];
    group(
      (j - 1) * 0.363,
      0,
      0,
      j * 0.27 - 0.19,
      () => {
        pole(0, 0.025, 0, 0.146, 0.05, old, 'wood');
        pole(0, 0.054, 0, 0.135, 0.017, brass, 'white', 'metal');
        pole(0, 0.064, 0, 0.11, 0.01, plum);
        pole(0, 0.201, -0.042, 0.006, 0.289, gold);
        ring(0, 0.339, -0.014, 0.028, 0.004, gold, 0, pi / 2);
        ring(0, 0.302, 0.006, 0.018, 0.003, c);
        add('pole', 0, 0.229, 0.009, 0.112, 0.019, 0.112, c, 'white', pi / 2, 0, 0, 'metal');
        ring(0, 0.229, 0.019, 0.054, 0.005, c);
        plane(0, 0.229, 0.021, 0.103, 0.103, 0xffffff, ['romanDial', 'diver', 'tram'][j], 0, 0, 0, 'sign');
        box(0, 0.241, 0.023, 0.004, 0.036, 0.003, j === 1 ? cream : iron, 'white', 0, 0, j * 0.47);
        box(0.012, 0.224, 0.024, 0.031, 0.004, 0.003, j === 1 ? cream : iron, 'white', 0, 0, 0.716 * j);
        pole(0, 0.286, 0.011, 0.006, 0.013, c);
        add('bellGlass', 0, 0.066, 0, 1, 1, 1, 0xb5bec2, 'white', 0, 0, 0, 'vitrine');
        ball(0, 0.535, 0, 0.037, 0.041, 0.037, 0xe5d6b9, 'white', 'vitrine');
        plaque(
          'fobC' + j,
          ['Elgin • 1885', 'Schaffhausen', 'Bolton • 1917'][j],
          0,
          0.024,
          0.144,
          0.143,
          0.029,
        );
      },
      [0.94, 1, 0.84][j],
    );
  }
}
function rail(clock) {
  // Black station clock, read from either end of the shop.
  group(-4.86, 0, -5.796, pi / 2, () => {
    box(0, 2.82, 0.08, 0.209, 0.621, 0.093, ink);
    line(0, 3.095, 0.118, 0, 3.095, 1.391, 0.037, ink);
    line(0, 2.746, 0.093, 0, 3.076, 0.594, 0.031, ink);
    for (let i = 0; i < 3; i++)
      ring(0, 2.927 + 0.037 * i, 0.243 + 0.278 * i, 0.138 - 0.037 * i, 0.019, ink, 0, pi / 2);
    pole(0, 2.929, 0.955, 0.052, 0.337, ink);
    pole(0, 2.794, 0.955, 0.113, 0.08, ink);
    group(0, 2.315, 0.955, pi / 2, () => {
      add('pole', 0, 0, 0, 0.966, 0.313, 0.966, ink, 'white', pi / 2, 0, 0, 'metal');
      for (let s of sides) {
        ring(0, 0, 0.15 * s, 0.464, 0.027, brass);
        group(0, 0, 0.15 * s, s > 0 ? 0 : pi, () => clock(0, 0, 0, 0.437));
      }
      pole(0, -0.488, 0, 0.067, 0.069, ink);
      ball(0, -0.55, 0, 0.073, 0.084, 0.073, brass);
    });
  });
}

function beatCard() {
  canvas(
    'bbBeat',
    220,
    144,
    (c, w, h) => {
      c.fillStyle = '#e9dcb8';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2b2420';
      write(c, 'Regulator — 3 Oct|+1½ min / wk|nut ½ turn up = −20 s/day|do not move the case', 10, 26, { who: 'brass and bell bench', px: 20, width: w - 16, tool: 'pencil' });
    },
    false,
    16000,
  );
}
function regulator(clock) {
  beatCard();
  // Single Vienna movement in an ebonised rectangular case.
  box(0, 1.824, 0.035, 0.682, 1.898, 0.087, old, 'wood');
  for (let s of sides) {
    box(0.31 * s, 1.837, 0.174, 0.071, 1.858, 0.271, rose, 'wood');
    pole(0.305 * s, 1.851, 0.306, 0.027, 1.747, ink);
    for (let y of [1.043, 2.662, 2.071]) pole(0.305 * s, y, 0.306, 0.031, 0.047, gold);
    pole(0.264 * s, 1.842, 0.314, 0.009, 1.747, brass);
    pole(0.177 * s, s < 0 ? 1.82 : 1.73, 0.233, 0.0036, s < 0 ? 0.625 : 0.815, gold);
    pole(0.177 * s, s < 0 ? 1.345 : 1.157, 0.233, 0.037, 0.357, gold, 'white', 'metal');
  }
  for (const y of [0.943, 2.738]) {
    box(0, y, 0.149, 0.75, 0.11, 0.397, rose, 'wood');
    eased(0, y + 0.055, 0.154, 0.802, 0.034, 0.437, old, 0, 0, 0, 'lit', 'wood');
  }
  clock(0, 2.371, 0.183, 0.278, 0, strikers[1].err);
  animateParts(
    0,
    2.131,
    0.117,
    (m, t) => m.makeRotationZ(0.137 * sin(3.51 * t + 0.721)),
    () => {
      box(0, 1.661, 0.117, 0.03, 0.996, 0.026, bronze);
      ball(0, 1.344, 0.147, 0.201, 0.201, 0.056, gold, 'white', 'metal');
      ring(0, 1.344, 0.156, 0.104, 0.008, brass);
    },
  );
  // The glazed door swings on its left stile. Inside on a hook: the crank
  // key, and the beat card the regulator is set by.
  bench.regulator = swing(
    -0.3,
    1.852,
    0.322,
    -1.9,
    {
      title: ['Open the regulator', 'Close the regulator'],
      sound: 'cupboard',
      time: 0.7,
      reach: 1.6,
      range: 8,
      hit: [0, 1.852, 0.37, 0.62, 1.78, 0.03],
    },
    () => group(-0.3, 1.852, 0.322, 0, () => {
      plane(0.3, 0, 0, 0.578, 1.757, 0xbddbec, 'white', 0, 0, 0, 'vitrine');
      for (const s of sides) box(0.3 + 0.296 * s, 0, 0.004, 0.022, 1.79, 0.02, rose, 'wood');
      for (const s of sides) box(0.3, 0.885 * s, 0.004, 0.6, 0.022, 0.02, rose, 'wood');
      ball(0.57, 0.05, 0.02, 0.022, 0.03, 0.022, brass, 'white', 'metal');
    }),
  );
  pole(0.2, 1.3, 0.05, 0.004, 0.03, brass);
  line(0.2, 1.29, 0.08, 0.2, 1.2, 0.08, 0.005, brass);
  add('pole', 0.2, 1.16, 0.08, 0.02, 0.06, 0.02, ink, 'white', pi / 2);
  line(0.2, 1.16, 0.08, 0.26, 1.16, 0.08, 0.004, brass);
  plane(-0.17, 1.12, 0.081, 0.13, 0.085, 0xffffff, 'bbBeat', 0, 0, 0.06);
  for (let j = -1; j <= 1; j++) {
    pole(j * 0.286, 2.862, 0.202, 0.031, 0.16, ink);
    ball(j * 0.286, 2.952, 0.202, 0.091, 0.117, 0.089, old, 'wood');
  }
  solid(0, 1.818, 0.17, 0.753, 1.922, 0.364);
}
// The two wheels share tooth pitch. An odd phase offset engages a tooth
// into a valley on the pitch line and their speeds follow the tooth counts.
export function gear(x, y, r, n, spin, c, phase = 0) {
  const name = 'greatWheel' + n,
    a = new T.Shape();
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const theta = ((i + j * 0.25) * pi * 2) / n;
      const rad = 1 + (j === 1 || j === 2 ? 1.34 : -1.37) / n;
      a[i === 0 && j === 0 ? 'moveTo' : 'lineTo'](rad * cos(theta), rad * sin(theta));
    }
  a.closePath();
  for (let i = 0; i < 6; i++) {
    const hole = new T.Path(),
      alpha = (i * pi) / 3 + 0.084,
      beta = ((i + 1) * pi) / 3 - 0.084;
    hole.absarc(0, 0, 0.843, alpha, beta, false);
    hole.absarc(0, 0, 0.265, beta - 0.116, alpha + 0.116, true);
    hole.closePath();
    a.holes.push(hole);
  }
  shapes[name] ??= new T.ExtrudeGeometry(a, {
    depth: 1,
    bevelSize: 0.004,
    bevelThickness: 0.051,
    bevelSegments: 1,
    curveSegments: 9,
  });
  animateParts(
    x,
    y,
    0.177,
    (m, t) => m.makeRotationZ(phase + t * 2 * pi * spin),
    () => {
      add(name, x, y, 0.166, r, r, 0.027, c, 'white', 0, 0, 0, 'metal');
      ring(x, y, 0.196, r * 0.874, 0.0047, gold);
    },
    15,
  );
  add('pole', x, y, 0.139, 0.053, 0.196, 0.053, ink, 'white', pi / 2, 0, 0, 'metal');
  ring(x, y, 0.229, 0.027, 0.006, c);
}
function skeleton() {
  group(4.871, 0, -1.937, -pi / 2, () => {
    add('pole', 0, 2.094, 0.055, 1.429, 0.096, 1.429, 0x27352d, 'white', pi / 2);
    ring(0, 2.094, 0.115, 0.714, 0.026, bronze);
    ring(0, 2.094, 0.117, 0.676, 0.007, brass);
    for (let i = 0; i < 60; i++) {
      const a = (i * pi) / 30;
      box(
        0.642 * sin(a),
        2.094 + 0.642 * cos(a),
        0.114,
        i % 5 ? 0.009 : 0.023,
        i % 5 ? 0.028 : 0.073,
        0.007,
        i % 5 ? cream : gold,
        'white',
        0,
        0,
        -a,
      );
    }
    gear(-0.099, 2.161, 0.289, 48, -1 / 60, brass);
    gear(0.3345, 2.161, 0.1445, 24, 1 / 30, bronze, pi / 96);
    gear(-0.099, 1.67933, 0.19267, 32, 1 / 40, gold, -pi / 64);
    for (let i = 0; i < 2; i++)
      animateParts(
        0,
        2.094,
        0.26,
        (m, t) => hands(m, t, i ? 3600 : 43200),
        () => {
          box(0, 2.277 + i * 0.054, 0.251 + i * 0.029, 0.018 + i * 0.007, 0.486 + i * 0.214, 0.012, cream);
        },
        13,
      );
    add('pole', 0, 2.094, 0.195, 0.044, 0.23, 0.044, 0x92361e, 'white', pi / 2);
    plaque('onShow', 'DEADBEAT ESCAPEMENT  •  ONE BEAT A SECOND  •  PLEASE DO NOT TOUCH', 0, 1.168, 0.15, 0.893, 0.071);
    box(0, 1.168, 0.133, 0.914, 0.104, 0.031, bronze);
  });
}

function counter(clock) {
  group(1.966, 0, -1.791, 0, () => {
    // Raised glazed oak case with an open service side.
    wall(0, 0.368, 0, 2.376, 0.736, 0.694, old, 'wood');
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.755;
      eased(x, 0.394, 0.346, 0.709, 0.509, 0.026, rose, 0, 0, 0, 'lit', 'wood');
      box(x, 0.394, 0.362, 0.627, 0.425, 0.013, old, 'wood');
      box(x, 0.394, 0.372, 0.581, 0.387, 0.017, 0x784324, 'wood');
    }
    for (let y of [0.084, 0.729]) {
      box(0, y, 0, 2.484, 0.081, 0.776, chestnut, 'wood');
      box(0, y + 0.037, 0.389, 2.471, 0.009, 0.012, bronze);
    }
    for (let s of sides) {
      for (let t of sides) pole(1.154 * s, 0.988, 0.324 * t, 0.014, 0.442, brass, 'white', 'metal');
      plane(1.158 * s, 0.981, 0, 0.653, 0.445, 0xffffff, 'white', pi / 2, 0, 0, 'vitrine');
      line(1.158 * s, 1.205, -0.324, 1.158 * s, 1.205, 0.324, 0.014, brass);
      box(0, 1.206, s * 0.324, 2.323, 0.028, 0.032, brass, 'white', 0, 0, 0, 'metal');
      box(s * 0.559, 1.189, 0.309, 1.039, 0.011, 0.015, 0xffc05b, 'white', 0, 0, 0, 'glow');
    }
    plane(0, 0.984, 0.327, 2.31, 0.435, 0xf3e5d9, 'white', 0, 0, 0, 'vitrine');
    plane(0, 1.208, 0, 2.317, 0.649, 0xffffff, 'white', 0, -pi / 2, 0, 'vitrine');
    solid(0, 0.984, 0, 2.326, 0.441, 0.667);
    box(0, 0.774, 0, 2.292, 0.016, 0.661, 0x233930);
    plaque('enquiry', 'APPRAISALS     •     ESTATES', 0, 0.397, 0.385, 0.518, 0.094);
    group(-0.739, 0.783, 0.005, 0.071, chronometer, 0.786);
    group(0.008, 0.783, 0.006, 0, domes, 0.716);
    group(0.798, 0.783, 0.042, -0.246, carriageWithFace, 0.951);
    function carriageWithFace() {
      carriage(clock);
    }
    group(0.939, 1.213, -0.086, -0.262, metronome, 0.792);
    // A tarnished bell, with a handwritten card.
    group(-0.72, 1.215, 0.158, -0.137, () => {
      pole(0, 0.011, 0, 0.079, 0.022, ink);
      const profile = [
        [0.061, 0],
        [0.066, 0],
        [0.066, 0.004],
        [0.064, 0.011],
        [0.062, 0.019],
        [0.057, 0.029],
        [0.051, 0.038],
        [0.041, 0.047],
        [0.028, 0.053],
        [0.019, 0.055],
        [0.012, 0.058],
        [0.008, 0.058],
      ];
      shapes.counterBell = new T.LatheGeometry(
        profile.map(([u, v]) => new T.Vector2(u, v)),
        40,
      );
      add('counterBell', 0, 0.024, 0, 1, 1, 1, 0xadb7bb, 'white', 0, 0, 0, 'metal');
      pole(0, 0.081, 0, 0.014, 0.01, bronze, 'white', 'metal');
      pole(0, 0.099, 0, 0.008, 0.029, brass, 'white', 'metal');
      ring(0, 0.024, 0, 0.066, 0.004, brass, pi / 2);
      serviceBell();
      box(0.198, 0.057, 0, 0.207, 0.11, 0.004, cream, 'white', 0, -0.24);
      plane(
        0.198,
        0.057,
        0.003,
        0.2,
        0.104,
        0xffffff,
        label('tryBell', 'If I’m in back|ring twice, please', '#ede0be', '#1f343b', 'Georgia', 1.9),
        0,
        -0.24,
      );
      box(0.198, 0.057, -0.026, 0.206, 0.109, 0.003, cream, 'white', 0, 0.24);
    });
  });
}

function mantel(clock) {
  // A matched pair of bookends flank a stepped marble and nickel case.
  eased(0, 0.027, 0, 0.731, 0.052, 0.215, ink, 0, 0, 0, 'metal');
  group(0, 0.215, 0, 0, () => clock(0, 0, 0, 0.279, 5, strikers[2].err), 0.663);
  for (let s of sides) {
    for (let k = 0; k < 3; k++)
      box(
        (0.231 + 0.037 * k) * s,
        0.122 - k * 0.018,
        0,
        0.035,
        0.187 - k * 0.05,
        0.146,
        k === 1 ? nickel : ink,
        'white',
        0,
        0,
        0,
        'metal',
      );
    ball(0.443 * s, 0.178, 0, 0.146, 0.147, 0.145, 0x62816e, 'white', 'metal');
    eased(0.443 * s, 0.05, 0, 0.157, 0.082, 0.19, ink, 0, 0, 0, 'metal');
    pole(0.443 * s, 0.103, 0, 0.055, 0.023, nickel, 'white', 'metal');
  }
}
function walnutWall(clock) {
  group(-4.873, 0, -3.971, pi / 2, () => {
    const r = variation(120346);
    for (let i = 0; i < 13; i++) {
      const y = 1.321 + 0.159 * i;
      box(-1.403, y, 0.057, 4.764, 0.155, 0.107, [0x936142, 0x814d36, 0x835034, 0x764a2f][i % 4], 'wood');
      for (let j = -2; j < 3; j++)
        for (let s of sides)
          add('pole', -1.443 + j * 1.061 + 0.024 * s, y, 0.11, 0.008, 0.005, 0.008, iron, 'white', pi / 2);
    }
    for (let x of [-3.773, 0.966]) box(x, 2.273, 0.112, 0.06, 2.116, 0.038, old, 'wood');
    const pieces = [
      [-3.239, 2.644, 0.211, 2],
      [-3.414, 1.932, 0.221, 4],
      [-2.484, 2.097, 0.354, 0],
      [-2.501, 2.851, 0.231, 1],
      [-1.739, 2.67, 0.259, 6],
      [-0.843, 2.144, 0.34, 4],
      [-0.284, 2.814, 0.272, 5],
      [0.526, 2.536, 0.34, 0],
      [0.313, 1.691, 0.24, 3],
      [-1.12, 2.997, 0.119, 1],
    ];
    for (const [x, y, R, k] of pieces) {
      pole(x, y, 0.128, 0.011, 0.123, brass);
      if (k === 0) {
        add('pole', x, y, 0.135, R * 2.2, 0.122, R * 2.2, old, 'wood', pi / 2);
        ring(x, y, 0.2, R * 1.04, 0.023, rose);
      }
      clock(x, y, 0.234, R, k);
      if (k === 0 || k === 3 || k === 4) {
        const X = x + R * 0.824;
        line(X, y, 0.241, X + 0.015, y - R * 0.931, 0.287, 0.002, cream);
        plane(
          X + 0.023,
          y - R,
          0.289,
          0.128,
          0.057,
          0xffffff,
          label('watchPrice' + x, '$' + Math.round(r(69, 426)), '#f1dcc1', '#412918', 'hand:brass and bell bench', 2.21),
          0,
          0,
          0.142,
        );
      }
    }
    // Customer's repaired kitchen timer, running behind the bench.
    for (let j = 0; j < 3; j++) {
      box(0.564, 0.377 + j * 0.341, 0.404, 0.704, 0.337, 0.523, j % 2 ? rose : old, 'wood');
      box(0.564, 0.377 + j * 0.341, 0.672, 0.669, 0.277, 0.022, chestnut, 'wood');
      ball(0.564, 0.36 + j * 0.341, 0.696, 0.05, 0.047, 0.056, brass, 'white', 'metal');
    }
    solid(0.564, 0.622, 0.416, 0.709, 1.247, 0.56);
    box(0.564, 0.116, 0.392, 0.711, 0.232, 0.577, old, 'wood');
    box(0.564, 1.226, 0.382, 0.773, 0.043, 0.623, rose, 'wood');
  });
}
export function timepieces(clock) {
  counter(clock);
  skeleton();
  walnutWall(clock);
  rail(clock);
  group(4.848, 0, -5.609, -pi / 2, () => regulator(clock));
  group(2.653, 0, -7.256, 0, () => {
    // The case stands on feet. An inspection slot for the lost postal
    // tube remains accessible through the plinth.
    wall(0, 0.566, 0, 3.616, 0.95, 0.67, rose, 'wood');
    for (const x of [-1.721, -0.692, 0.691, 1.716])
      for (let z of [-0.259, 0.259]) {
        wall(x, 0.048, z, 0.122, 0.096, 0.129, old, 'wood');
        box(x, 0.017, z, 0.138, 0.026, 0.141, bronze);
      }
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.581;
      box(x, 0.529, 0.34, 0.532, 0.821, 0.035, i % 2 ? old : 0x723c23, 'wood');
      box(x, 0.507, 0.365, 0.466, 0.765, 0.022, rose, 'wood');
      ball(x + (i % 2 ? -0.173 : 0.173), 0.794, 0.398, 0.042, 0.04, 0.039, brass, 'white', 'metal');
    }
    eased(0, 1.08, 0, 3.762, 0.087, 0.769, old, 0, 0, 0, 'lit', 'wood');
    group(-0.284, 1.124, 0.01, 0, () => mantel(clock));
    group(0.891, 1.124, 0.056, -0.238, () => carriage(clock));
    for (let k = 0; k < 4; k++) {
      const w = 0.319 + 0.005 * k;
      eased(
        -1.473,
        1.163 + k * 0.084,
        0.04,
        w,
        0.081,
        0.269,
        [0x8e5943, ink, 0x596253, 0x875435][k],
        0.042 * k,
      );
      box(-1.472, 1.161 + k * 0.084, 0.185, w * 0.8, 0.065, 0.028, 0xe0c9ae, 'white', 0.042 * k);
    }
    clock(-1.94, 2.294, -0.457, 0.238, 6);
    clock(-1.944, 1.624, -0.47, 0.131, 1);
  });
}
