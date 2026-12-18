// The wooden robot inside the door at Tiny Town, as tall as a child. Its
// chest opens on the movement that turns its head: a going barrel, three
// wheels and a tin heart that beats with the escapement.
import { animateParts, add, box, ball, pole, line, ring, group, solid, pi } from '../render.js';
import { swing } from '../works.js';
import { paperOnWall as sign } from '../printshop.js';
import { paint, egg } from './kit.js';

const { sin, cos } = Math;

function wheel(x, y, z, r, teeth, speed, col) {
  animateParts(
    x,
    y,
    z,
    (m, t) => m.makeRotationZ(speed * t),
    () => {
      ring(0, 0, 0, r, 0.004, col, 0, 0, 'metal');
      for (let k = 0; k < 4; k++) box(0, 0, 0, 2 * r * 0.95, 0.004, 0.003, col, 'white', 0, 0, (k * pi) / 4, 'metal');
      for (let k = 0; k < teeth; k++) {
        const a = (2 * pi * k) / teeth;
        box((r + 0.003) * cos(a), (r + 0.003) * sin(a), 0, 0.004, 0.005, 0.003, col, 'white', 0, 0, a, 'metal');
      }
      pole(0, 0, 0, 0.004, 0.012, paint.steel, 'white', 'metal');
    },
    5,
  );
}

function body() {
  const wood = paint.beech,
    dark = paint.pine,
    red = paint.red,
    blue = paint.blue;
  solid(0, 0.6, 0, 0.5, 1.2, 0.36);
  // Feet, legs of turned rings, hips.
  for (const s of [-1, 1]) {
    box(s * 0.1, 0.03, 0.03, 0.13, 0.06, 0.22, dark, 'wood');
    for (let k = 0; k < 5; k++) pole(s * 0.1, 0.09 + k * 0.065, 0, 0.05 - (k % 2) * 0.008, 0.06, k % 2 ? red : wood, 'wood');
  }
  box(0, 0.43, 0, 0.36, 0.08, 0.24, blue, 'wood');
  // The chest: a box with a door in its front.
  const top = 0.95,
    low = 0.47;
  box(0, (top + low) / 2, -0.13, 0.42, top - low, 0.04, wood, 'wood');
  for (const s of [-1, 1]) box(s * 0.2, (top + low) / 2, 0, 0.02, top - low, 0.3, wood, 'wood');
  for (const s of [-1, 1]) box(s * 0.17, (top + low) / 2, 0.135, 0.08, top - low, 0.03, wood, 'wood');
  box(0, top - 0.035, 0.135, 0.26, 0.07, 0.03, wood, 'wood');
  box(0, low + 0.04, 0.135, 0.26, 0.08, 0.03, wood, 'wood');
  for (const y of [low + 0.01, top - 0.01]) box(0, y, 0, 0.43, 0.012, 0.29, red, 'wood');
  for (const s of [-1, 1]) for (const y of [low + 0.03, top - 0.03]) ball(s * 0.19, y, 0.152, 0.016, 0.016, 0.01, paint.brass, 'white', 'metal');
  // The movement inside, lit by a twelve-volt bulb.
  box(0, 0.71, 0.0, 0.25, 0.32, 0.01, 0x231a14, 'wood');
  ball(0.09, 0.84, 0.03, 0.02, 0.02, 0.02, 0xffd890, 'white', 'glow');
  add('pole', -0.06, 0.62, 0.03, 0.06, 0.03, 0.06, paint.brass, 'white', pi / 2, 0, 0, 'metal');
  wheel(-0.06, 0.62, 0.05, 0.028, 18, 0.25, 0xd9a84c);
  wheel(0.02, 0.69, 0.055, 0.04, 26, -0.17, 0xc79a46);
  wheel(-0.05, 0.77, 0.06, 0.022, 14, 0.31, 0xd9a84c);
  wheel(0.07, 0.6, 0.05, 0.018, 12, -0.6, 0xb98a3c);
  // The heart, tin, red, on the escapement's beat.
  animateParts(
    0.05,
    0.79,
    0.07,
    (m, t) => {
      const b = 1 + 0.12 * Math.max(0, sin(t * 7.5)) ** 8;
      m.makeScale(b, b, b);
    },
    () => {
      for (const s of [-1, 1]) ball(s * 0.011, 0.006, 0, 0.026, 0.026, 0.018, 0xc0281e, 'white', 'metal');
      add('ball', 0, -0.008, 0, 0.026, 0.032, 0.018, 0xc0281e, 'white', 0, 0, pi / 4, 'metal');
    },
    5,
  );
  for (let k = 0; k < 5; k++) line(-0.11, 0.56 + 0.03 * k, 0.02, -0.08, 0.57 + 0.03 * k, 0.04, 0.0018, k % 2 ? paint.blue : paint.red);
  // The door, hinged on its left edge.
  swing(
    -0.13,
    0.71,
    0.153,
    -1.95,
    {
      title: ['Open the robot’s chest', 'Close the robot’s chest'],
      sound: 'cupboard',
      kind: 'robot',
      time: 0.6,
      reach: 1.8,
      then(open) {
        if (open)
          egg('toy-robot-heart', 'The robot’s heart', 'Opened the wooden robot at Tiny Town and found its clockwork heart beating.');
      },
    },
    () => {
      box(0.13, 0, 0, 0.26, 0.32, 0.016, 0xdcae76, 'wood');
      for (const s of [-1, 1]) box(0.13, s * 0.13, 0.009, 0.24, 0.012, 0.004, red);
      ball(0.235, 0, 0.014, 0.022, 0.022, 0.016, paint.brass, 'white', 'metal');
      for (let k = 0; k < 3; k++) ring(0.13, 0, 0.009, 0.03 + 0.025 * k, 0.003, k % 2 ? blue : red);
      sign('toyRobotTag', 'MOVEMENT 8-DAY   WIND MONDAYS   SPRING NEW 3/94', 0.13, 0.05, -0.009, 0.2, 0.03, '#efe4c6', '#2c2018', 'Courier', pi);
    },
  );
  // Shoulders, arms of beads, clamp hands; the right one holds a lantern.
  for (const s of [-1, 1]) {
    ball(s * 0.25, 0.9, 0, 0.09, 0.09, 0.09, red, 'wood');
    for (let k = 0; k < 4; k++) ball(s * (0.27 + 0.012 * k), 0.83 - 0.07 * k, 0.02 * k, 0.07, 0.07, 0.07, k % 2 ? wood : blue, 'wood');
    box(s * 0.31, 0.52, 0.09, 0.05, 0.08, 0.07, dark, 'wood');
  }
  group(0.31, 0.47, 0.13, 0, () => {
    line(0, 0.06, 0, 0, 0.0, 0, 0.003, paint.ink);
    box(0, -0.005, 0, 0.09, 0.01, 0.09, paint.ink, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) for (const t of [-1, 1]) line(s * 0.04, -0.01, t * 0.04, s * 0.04, -0.12, t * 0.04, 0.003, paint.ink);
    ball(0, -0.065, 0, 0.065, 0.085, 0.065, 0xffcf7a, 'white', 'glow');
    box(0, -0.125, 0, 0.1, 0.012, 0.1, paint.ink, 'white', 0, 0, 0, 'metal');
  });
  // Neck and the head, which looks round now and then.
  pole(0, 0.99, 0, 0.05, 0.08, dark, 'wood');
  animateParts(
    0,
    1.03,
    0,
    (m, t) => m.makeRotationY(0.5 * sin(t * 0.21) ** 9),
    () => {
      box(0, 0.12, 0, 0.3, 0.24, 0.25, wood, 'wood');
      box(0, 0.245, 0, 0.32, 0.014, 0.27, red, 'wood');
      for (const s of [-1, 1]) {
        ring(s * 0.07, 0.15, 0.126, 0.035, 0.009, paint.brass, 0, 0, 'metal');
        ball(s * 0.07, 0.15, 0.124, 0.05, 0.05, 0.02, 0x15222a, 'white', 'metal');
        ball(s * 0.075, 0.158, 0.135, 0.012, 0.012, 0.004, 0xfff4d8);
        add('pole', s * 0.158, 0.12, 0, 0.05, 0.02, 0.05, blue, 'wood', 0, 0, pi / 2);
        ball(s * 0.17, 0.12, 0, 0.018, 0.018, 0.018, paint.brass, 'white', 'metal');
      }
      for (let k = 0; k < 5; k++) box(-0.06 + k * 0.03, 0.05, 0.126, 0.012, 0.04, 0.004, 0x2a1b12);
      line(0.07, 0.25, 0, 0.09, 0.38, 0, 0.004, paint.steel);
      ball(0.09, 0.39, 0, 0.03, 0.03, 0.03, red, 'wood');
    },
    9,
  );
}

export function robot() {
  group(0.8, 0, -1.98, -pi / 4, body);
}
