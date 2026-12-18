// The counter at Tiny Town: a brass till that rings and throws its drawer,
// a bell, a lamp, and a music box whose cylinder carries the tune it plays
// in real pins against a real comb (an 8 mm visitor can stand and watch).
import { add, box, ball, pole, line, ring, group, pi } from '../render.js';
import { slide, swing } from '../works.js';
import { paperOnWall as sign } from '../printshop.js';
import { paint, running, handle, smooth } from './kit.js';
import { jackInTheBox } from './floor.js';

const { sin, cos } = Math;

// Brahms's cradle song, as the box plays it: [midi, beats]; a 0 is a chord
// tone struck with the next note.
const B = 0.42;
export const lullaby = [
  [48, 0], [64, 0.5], [64, 0.5], [55, 0], [67, 2],
  [64, 0.5], [64, 0.5], [55, 0], [67, 2],
  [64, 0.5], [67, 0.5], [48, 0], [72, 1], [71, 1.5], [69, 0.5], [53, 0], [69, 1], [67, 1],
  [62, 0.5], [64, 0.5], [55, 0], [65, 1], [62, 1], [62, 0.5], [64, 0.5], [55, 0], [65, 2],
  [62, 0.5], [65, 0.5], [71, 0.5], [69, 0.5], [55, 0], [67, 1], [71, 1], [48, 0], [72, 3],
];

function musicBox() {
  const W = 0.17,
    H = 0.072,
    D = 0.115,
    wood = paint.walnut;
  // The case, open at the top under its lid.
  box(0, 0.004, 0, W, 0.008, D, wood, 'wood');
  for (const s of [-1, 1]) {
    box(s * (W / 2 - 0.004), H / 2, 0, 0.008, H, D, wood, 'wood');
    box(0, H / 2, s * (D / 2 - 0.004), W - 0.016, H, 0.008, wood, 'wood');
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) ball(s * 0.072, 0.003, t * 0.045, 0.012, 0.008, 0.012, paint.brass, 'white', 'metal');
  box(0, 0.011, 0, W - 0.018, 0.003, D - 0.018, 0x8f6a32, 'white', 0, 0, 0, 'metal');
  // The tune laid out as pins: one tooth for each pitch.
  const pitches = [...new Set(lullaby.map(([m]) => m))].sort((a, b) => a - b);
  const teeth = pitches.length,
    len = 0.078,
    r = 0.011,
    cx = -0.012,
    cy = 0.036,
    cz = -0.004;
  const pitch = (m) => cx - len / 2 + ((pitches.indexOf(m) + 0.5) * len) / teeth;
  let total = 0;
  const at = [];
  for (const [m, b] of lullaby) {
    at.push([m, total]);
    total += b;
  }
  const T = total * B;
  const cylinder = running(
    cx,
    cy,
    cz,
    (m, e) => {
      m.makeRotationX(e < T ? (-2 * pi * e) / T : 0);
      return e >= T;
    },
    () => {
      add('pole', 0, 0, 0, 2 * r, len, 2 * r, paint.brass, 'white', 0, 0, pi / 2, 'metal');
      for (const s of [-1, 1]) ring(s * (len / 2 + 0.001), 0, 0, r * 0.98, 0.0014, 0x9a7a3c, 0, pi / 2, 'metal');
      for (const [m, t] of at) {
        const a = (2 * pi * t) / total;
        ball(pitch(m) - cx, r * cos(a), r * sin(a), 0.0016, 0.0016, 0.0016, 0xe6e2d8, 'white', 'metal');
      }
    },
    3,
  );
  // Arbor and bearings, then the comb lying across the top of the cylinder.
  for (const s of [-1, 1]) box(cx + s * (len / 2 + 0.005), cy - 0.012, cz, 0.004, 0.026, 0.01, 0x8f6a32, 'white', 0, 0, 0, 'metal');
  line(cx - len / 2 - 0.007, cy, cz, cx + len / 2 + 0.012, cy, cz, 0.0018, paint.steel, 'pole', 'white', 'metal');
  box(cx, cy + r + 0.003, cz + 0.043, len + 0.006, 0.006, 0.012, paint.steel, 'white', 0, 0, 0, 'metal');
  for (const s of [-1, 1]) pole(cx + s * 0.03, cy + r + 0.0065, cz + 0.043, 0.0024, 0.0012, paint.brass, 'white', 'metal');
  for (let k = 0; k < teeth; k++) {
    const x = cx - len / 2 + ((k + 0.5) * len) / teeth,
      long = 0.034 - (0.011 * k) / teeth;
    box(x, cy + r + 0.0012, cz + 0.037 - long / 2, (len / teeth) * 0.72, 0.0011, long, 0xc9cfd2, 'white', 0, 0, 0, 'metal');
    if (k < 3) box(x, cy + r - 0.0015, cz + 0.026 - long / 2, (len / teeth) * 0.7, 0.003, 0.009, 0x6a6e70, 'white', 0, 0, 0, 'metal');
  }
  // The spring barrel and the governor that keeps time.
  add('pole', 0.058, 0.03, -0.026, 0.026, 0.022, 0.026, paint.brass, 'white', 0, 0, pi / 2, 'metal');
  ring(0.046, 0.03, -0.026, 0.014, 0.002, 0x9a7a3c, 0, pi / 2, 'metal');
  line(0.058, 0.03, -0.026, 0.058, 0.03, 0.03, 0.0012, paint.steel);
  running(
    0.058,
    0.03,
    0.032,
    (m, e) => {
      m.makeRotationZ(e < T ? e * 40 : 0);
      return e >= T;
    },
    () => {
      for (let k = 0; k < 4; k++) {
        const a = (k * pi) / 2;
        box(0.006 * cos(a), 0.006 * sin(a), 0, 0.009, 0.0012, 0.009, paint.brass, 'white', 0, 0, a, 'metal');
      }
      pole(0, 0, 0, 0.0016, 0.004, paint.steel);
    },
    3,
  );
  // The winding key under the case.
  pole(0.06, -0.004, 0.03, 0.002, 0.008, paint.brass, 'white', 'metal');
  sign('toyBoxTune', 'No. 2306   •   Wiegenlied', 0, 0.04, D / 2 + 0.0006, 0.09, 0.016, '#efe2bd', '#3a2418', 'Georgia');
  // The lid lifts, and lifting it lets the tune go.
  swing(
    0,
    H,
    -D / 2,
    -1.85,
    {
      axis: 'x',
      title: ['Open the music box', 'Close the music box'],
      sound: 'lid',
      kind: 'music box',
      time: 0.7,
      reach: 1.6,
      then(open, audio) {
        if (!open) return;
        cylinder.start();
        audio.toy?.('comb', lullaby, B);
      },
    },
    () => {
      box(0, 0.006, D / 2, W + 0.004, 0.012, D + 0.004, wood, 'wood');
      box(0, 0.0125, D / 2, W - 0.03, 0.002, D - 0.03, 0x7a4a2c, 'wood');
      for (const s of [-1, 1]) box(s * 0.04, 0.013, D / 2, 0.028, 0.0015, 0.04, paint.cream, 'white');
    },
  );
}

function till() {
  const brass = paint.brass,
    dark = 0x3a2c1c;
  // The base, its drawer and the body over it.
  box(0, 0.006, 0, 0.42, 0.012, 0.36, dark, 'wood');
  for (const s of [-1, 1]) box(s * 0.2, 0.06, 0, 0.02, 0.1, 0.36, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.06, -0.17, 0.4, 0.1, 0.02, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.112, 0, 0.42, 0.012, 0.36, brass, 'white', 0, 0, 0, 'metal');
  const drawer = slide(
    0,
    0,
    0,
    [0, 0, 0.2],
    {
      title: ['Ring up the till', 'Shut the drawer'],
      kind: 'till',
      time: 0.35,
      reach: 1.7,
      then(open, audio) {
        if (open) audio.toy?.('till');
      },
    },
    () => {
      box(0, 0.06, 0.162, 0.37, 0.09, 0.03, brass, 'white', 0, 0, 0, 'metal');
      ball(0, 0.06, 0.18, 0.03, 0.02, 0.012, 0xe7c77a, 'white', 'metal');
      box(0, 0.02, 0.02, 0.36, 0.01, 0.3, 0x4a3420, 'wood');
      for (let k = 0; k < 5; k++) box(-0.15 + k * 0.075, 0.035, -0.02, 0.066, 0.02, 0.12, 0x2b2016, 'wood');
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 4; j++)
          add('pole', -0.15 + k * 0.075, 0.03 + 0.003 * j, -0.04 + 0.01 * (j % 2), 0.02 + 0.003 * k, 0.003, 0.02 + 0.003 * k, k < 2 ? 0xc8c0b0 : 0xc79a46, 'white', 0, 0, 0, 'metal');
      for (let k = 0; k < 3; k++) box(-0.1 + k * 0.1, 0.034, 0.08, 0.066, 0.006, 0.15, 0x6f8a5e);
    },
  );
  // The body, with three rows of keys on its sloping front.
  group(0, 0.118, -0.02, 0, () => {
    box(0, 0.11, 0, 0.36, 0.22, 0.26, brass, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      ball(s * 0.18, 0.225, 0.13, 0.03, 0.03, 0.03, 0xe0b45c, 'white', 'metal');
      ball(s * 0.18, 0.225, -0.13, 0.03, 0.03, 0.03, 0xe0b45c, 'white', 'metal');
      for (let k = 0; k < 6; k++) ring(s * 0.181, 0.03 + 0.033 * k, 0, 0.03, 0.004, 0x9a7330, 0, pi / 2, 'metal');
    }
    box(0, 0.2, 0.136, 0.34, 0.03, 0.014, 0x9a7330, 'white', 0, 0, 0, 'metal');
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 7; k++) {
        const x = -0.135 + k * 0.045,
          y = 0.05 + row * 0.045,
          z = 0.16 - row * 0.012;
        line(x, y, z - 0.03, x, y + 0.012, z + 0.006, 0.0035, 0x5d4a2a);
        pole(x, y + 0.016, z + 0.008, 0.013, 0.008, 0xf2ead8, 'white', 'velvet');
      }
    // The window on top, with the sale flags behind its glass.
    box(0, 0.255, 0, 0.3, 0.07, 0.12, brass, 'white', 0, 0, 0, 'metal');
    box(0, 0.255, 0.062, 0.24, 0.045, 0.004, 0x1c1a18);
    add('cap', 0, 0.305, 0, 0.08, 0.04, 0.08, 0xe0b45c, 'white', 0, 0, 0, 'metal');
    // The crank on the right.
    line(0.19, 0.1, 0, 0.23, 0.1, 0, 0.008, brass, 'pole', 'white', 'metal');
    line(0.23, 0.1, 0, 0.23, 0.02, 0.04, 0.006, brass, 'pole', 'white', 'metal');
    ball(0.23, 0.02, 0.05, 0.022, 0.034, 0.022, 0x2a1810);
  });
  // The flag rises with the drawer.
  running(
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, 0.045 * smooth(drawer.state.s), 0);
      return false;
    },
    () => {
      sign('toyTillFlag', '$ 12.95', 0, 0.33, 0.044, 0.15, 0.04, '#f4ead0', '#7a1c14', 'Georgia');
      sign('toyTillFlagBack', '$ 12.95', 0, 0.33, -0.004, 0.15, 0.04, '#f4ead0', '#7a1c14', 'Georgia', pi);
    },
    4,
  );
  sign('toyTillMaker', 'KESTREL REGISTER CO.   •   TRENTON', 0, 0.03, 0.182, 0.3, 0.018, '#d9b25e', '#3a2810', 'Georgia');
}

function bell() {
  pole(0, 0.004, 0, 0.05, 0.008, 0x2a1d14);
  const dome = running(
    0,
    0,
    0,
    (m, e) => {
      m.makeTranslation(0, e < 0.12 ? -0.006 * sin((pi * e) / 0.12) : 0, 0);
      return e >= 0.12;
    },
    () => {
      pole(0, 0.068, 0, 0.004, 0.018, paint.steel, 'white', 'metal');
      ball(0, 0.08, 0, 0.012, 0.008, 0.012, paint.steel, 'white', 'metal');
    },
    4,
  );
  add('ball', 0, 0.01, 0, 0.09, 0.098, 0.09, 0xe3c070, 'white', 0, 0, 0, 'metal');
  handle(0, 0.07, 0, 0.06, 'Ring the bell', (audio) => {
    dome.start();
    audio.counter(false);
  });
}

function lamp() {
  pole(0, 0.01, 0, 0.065, 0.02, paint.brass, 'white', 'metal');
  ring(0, 0.022, 0, 0.05, 0.005, 0x9a7330, pi / 2, 0, 'metal');
  pole(0, 0.2, 0, 0.008, 0.36, paint.brass, 'white', 'metal');
  for (let k = 0; k < 3; k++) ball(0, 0.08 + 0.1 * k, 0, 0.024, 0.016, 0.024, 0xe0b45c, 'white', 'metal');
  // A green cased-glass shade over a warm bulb.
  add('cap', 0, 0.39, 0, 0.23, 0.11, 0.23, 0x2f6a46, 'white', 0, 0, 0, 'porcelain');
  ring(0, 0.336, 0, 0.115, 0.006, paint.brass, pi / 2, 0, 'metal');
  ball(0, 0.37, 0, 0.07, 0.075, 0.07, 0xffd98e, 'white', 'glow');
  line(0.05, 0.33, 0, 0.05, 0.24, 0, 0.0015, paint.ink);
  ball(0.05, 0.236, 0, 0.009, 0.016, 0.009, paint.brass, 'white', 'metal');
}

// In the counter's own frame (top at y 0.825, the customer's side +z).
export function counterTop() {
  group(0.33, 0.825, -0.04, 0.38, till, 0.9);
  group(-0.27, 0.825, -0.235, 0.06, musicBox);
  group(0.02, 0.825, -0.27, 0, bell);
  group(-0.53, 0.825, -0.27, 0, lamp);
  group(-0.5, 0.825, 0.27, 0.2, jackInTheBox);
}
