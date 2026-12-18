import { hand } from './handwriting.js';
// The player can sound the top line of June's chart. The parts on
// either side of the action share the same key number and impulse.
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
  animateParts,
} from './render.js';
import { iron, brass, cream } from './block.js';
import { flat, paperOnWall as sign, ink, ellipse, print, stains } from './printshop.js';
import { touch, touchKey } from './touch.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';
const { sin, cos } = Math;
const lacquer = 0x251b1d,
  frame = 0xaf772d,
  key = 0xffefd0;
export function chart() {
  canvas(
    'juneChart',
    777,
    553,
    (c, w, h) => {
      const r = variation(8841);
      c.fillStyle = '#f6ebcb';
      c.fillRect(0, 0, w, h);
      const black = '#2f211f',
        red = '#8e2e22';
      ink(c, black, hand('june', 32), 'Three Down', 67, 51, 298);
      ink(c, red, hand('june', 24, 'pencil'), 'J. Lee', 535, 61, 139);
      ink(c, black, hand('june', 17), 'Med. swing  ♩ = 112', 24, 77, 154);
      c.fillStyle = '#d6bc9a';
      c.fillRect(w / 2 - 4, 0, 7, h);
      for (let i = 0; i < 8; i++) {
        let x = 24 + 391 * (i % 2),
          y = 123 + 104 * Math.floor(i / 2);
        c.fillStyle = black;
        for (let j = 0; j < 5; j++) c.fillRect(x, y + j * 7, 337, 1.5);
        for (let j = 0; j <= 4; j++) {
          let u = x + j * 84;
          c.fillRect(u, y, 1.5, 28);
          if (j === 4) continue;
          ink(
            c,
            black,
            'bold 18px Georgia',
            ['Dm9', 'G¹³', 'Cmaj9', 'Bø', 'Am⁷', 'D7', 'Gm', 'C7'][(4 * i + j) % 8],
            u + 3,
            y - 15,
            64,
          );
          for (let k = 0; k < 3; k++) {
            if (j === 2 && k === 1) continue;
            let h = y + 21 - 3.5 * Math.floor(3 * cos(i * 2.89 + j * 2.9 + k) + k + 1);
            ellipse(c, u + 12 + 22 * k, h, 5.8, 3.9, black, -0.35);
            c.fillRect(u + 16 + 22 * k, h, 1.44, -21);
          }
        }
      }
      c.strokeStyle = red;
      c.lineWidth = 2;
      c.strokeRect(262, 280, 69, 92);
      ink(c, red, hand('june', 24, 'pencil'), 'hold — bass alone', 107, 403, 193);
      ink(c, red, hand('june', 20, 'pencil'), 'D.C. al Coda — out on the vamp', 497, 517, 232);
      stains(c, r, 3588, w, h);
    },
    false,
    298000,
  );
}
export function upright() {
  chart();
  wall(0, 0.998, -0.064, 1.637, 0.613, 0.477, lacquer);
  wall(0, 0.345, -0.288, 1.627, 0.69, 0.042, 0x89502b, 'wood');
  for (let x of [-0.793, 0.793]) {
    wall(x, 0.356, -0.048, 0.063, 0.712, 0.472, lacquer);
    wall(x, 0.381, 0.318, 0.057, 0.723, 0.062, lacquer);
    box(x, 0.082, 0.103, 0.069, 0.093, 0.528, lacquer);
    ball(x, 0.039, 0.318, 0.063, 0.076, 0.083, brass);
  }
  // Missing felt bottom edge of the service panel by the bass pedals.
  wall(0.224, 0.347, 0.174, 1.089, 0.694, 0.036, lacquer);
  wall(-0.542, 0.439, 0.174, 0.443, 0.515, 0.036, lacquer);
  box(-0.542, 0.185, 0.178, 0.444, 0.019, 0.044, 0x7e3b21, 'wood');
  for (let j = 0; j < 19; j++) {
    let x = -0.738 + j * 0.022;
    line(x, 0.179, 0.168, x + 0.001 * cos(j), 0.165 - 0.009 * sin(43 * j), 0.167, 0.002, 0x984930, 'twig');
  }
  for (let k = -1; k <= 1; k++) {
    let x = k * 0.073;
    wall(x, 0.069, 0.241, 0.042, 0.043, 0.178, brass);
    ball(x, 0.066, 0.32, 0.056, 0.043, 0.076, brass);
  }
  for (let y of [0.219, 0.64]) box(0, y, -0.234, 1.553, 0.074, 0.055, frame, 'white', 0, 0, 0, 'alloy');
  for (let i = 0; i < 5; i++)
    box(-0.632 + 0.314 * i, 0.384, -0.206, 0.038, 0.648, 0.038, frame, 'white', 0, 0, -0.27);
  sign(
    'tunings',
    'A. Rossi   3 / 14 / 31    •    6 / 58    •    Alvarez  1987    •    Sol, 2019',
    -0.396,
    0.219,
    -0.204,
    0.597,
    0.049,
    '#c18e4c',
    '#40221d',
    'hand:a rossi piano tuner 1931:pencil',
  );
  box(0, 0.69, 0.231, 1.683, 0.063, 0.399, lacquer);
  solid(0, 0.685, 0.229, 1.661, 0.061, 0.419);
  box(0, 1.329, -0.043, 1.692, 0.067, 0.603, lacquer);
  box(0, 1.348, 0.262, 1.616, 0.018, 0.011, brass);
  box(0, 0.807, 0.201, 1.378, 0.041, 0.119, 0x512d1c);
  for (let s of [-1, 1]) box(s * 0.741, 0.752, 0.289, 0.139, 0.104, 0.281, lacquer);
  sign('carnegie', 'C  A  R  N  E  G  I  E', 0, 1.246, 0.178, 0.431, 0.058, null, '#ffe194');
  print(0, 1.016, 0.236, 0.491, 0.346, 'juneChart', 0, -0.193);
  line(-0.27, 1.28, 0.188, -0.27, 1.421, 0.326, 0.01, brass);
  line(0.27, 1.28, 0.188, 0.27, 1.421, 0.326, 0.01, brass);
  box(0, 1.438, 0.326, 0.606, 0.04, 0.066, brass);
  box(0, 1.416, 0.326, 0.583, 0.009, 0.062, 0xffdda5, 'white', 0, 0, 0, 'glow');
  // The tune can be played in any order. A ribbon of felt lifts behind
  // each note. No wall clock requirement to see the mechanism.
  const now = () => performance.now() * 0.001;
  const pressed = new Float64Array(88).fill(-5);
  function hand(midi) {
    let at = midi - 21;
    pressed[at] = now();
  }
  for (let n = 0; n < 88; n++) {
    let midi = 21 + n,
      isBlack = [1, 3, 6, 8, 10].includes(midi % 12);
    let w = 0;
    for (let k = 21; k < midi; k++) if (![1, 3, 6, 8, 10].includes(k % 12)) w++;
    let x = (w - 25.5 - (isBlack ? 0.5 : 0)) * 0.0255,
      z = isBlack ? 0.266 : 0.302;
    const title =
      'Play ' +
      ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][midi % 12] +
      (Math.floor(midi / 12) - 1);
    touchKey(
      x,
      isBlack ? 0.767 : 0.733,
      z,
      isBlack ? 0.0145 : 0.0255,
      isBlack ? 0.031 : 0.028,
      isBlack ? 0.118 : 0.234,
      2.4,
      title,
      (a) => {
        hand(midi);
        a.piano(midi);
      },
    );
    let stroke = () => Math.min(1, Math.max(0, 1.4 - (now() - pressed[n]) * 4.1));
    animateParts(
      x,
      0.739,
      0.183,
      (m) => m.makeRotationX(0.047 * stroke()),
      () => {
        box(
          x,
          isBlack ? 0.767 : 0.733,
          z,
          isBlack ? 0.014 : 0.0245,
          isBlack ? 0.031 : 0.028,
          isBlack ? 0.118 : 0.234,
          isBlack ? 0x100f10 : key,
        );
      },
      6,
    );
    let u = (n - 43.5) * 0.01642;
    for (let j = 0; j < (n < 22 ? 1 : n < 44 ? 2 : 3); j++) {
      let a = u + j * 0.0038,
        b = a + 0.104 * (n / 88 - 0.44);
      line(
        a,
        0.057,
        -0.155,
        b,
        0.687,
        -0.151,
        n < 22 ? 0.00216 : 0.00096,
        n < 26 ? 0xcf762b : 0xb7a86c,
        'twig',
      );
    }
    line(u, 0.056, -0.17, u, 0.062, -0.148, 0.0042, iron);
    animateParts(
      u,
      0.311,
      -0.048,
      (m) => m.makeRotationX(-0.392 * stroke()),
      () => {
        box(u, 0.401, -0.049, 0.006, 0.189, 0.007, 0xc59864);
        eased(u, 0.494, -0.072, 0.014, 0.036, 0.06, 0xc5925f);
        box(u, 0.494, -0.098, 0.014, 0.024, 0.021, key);
      },
      4.45,
    );
  }

  // A visitor small enough to walk in can also pluck a bass string.
  for (let k = 0; k < 8; k++) {
    let m = 24 + k * 2;
    touch((m - 64.5) * 0.01642, 0.082, -0.15, 0.016, 0.244, 'Pluck string', (audio) => {
      hand(m);
      audio.piano(m);
    });
  }
  group(-0.633, 0.001, -0.046, 0.319, () => {
    flat(
      'juneSet',
      'OCT 29     /     SET I|1. Sunday Coat   (B♭)|2. The Next Train   (F)|3. Blue Hour   (A♭)|4. Three Down   (C)',
      0,
      0,
      0,
      0.117,
      0.132,
      '#f9e8c8',
      '#523025',
      'hand:june:felt',
    );
  });
  pole(-0.558, 0.0014, 0.057, 0.015, 0.0028, brass);
  ring(-0.558, 0.0029, 0.057, 0.011, 0.001, brass, pi / 2);
  flat('fare83', 'NYC|1983', -0.558, 0.0031, 0.057, 0.019, 0.013, '#c79046', '#3b2416');
  group(-0.382, 0, -0.045, -0.278, () => {
    add('twig', 0, 0.001, 0, 0.033, 0.002, 0.041, 0x633322);
    flat('pickJB', 'J.B.', 0, 0.0023, 0, 0.019, 0.013, '#693719', '#ffdb97', 'Georgia');
  });
}
