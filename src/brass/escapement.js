// A running pocket watch on the bench mat at Brass & Bell, its back off,
// in for a clean: the one movement on the bench that goes. Built in
// millimetres. At 8 mm a visitor walks its plate among the wheels: the
// balance swings two and a half times a second, the pallet fork flicks,
// the escape wheel lets the train go a tooth at a time and the fourth
// wheel carries the seconds round. At that size the street's time runs
// slow, so each beat can be watched.
import * as T from 'three';
import { add, box, ball, pole, line, ring as stockRing, group, point, shapes, animateParts, pi } from '../render.js';
import { ledge } from '../perches.js';
import { profiledSurface } from '../contact.js';
import { scope } from '../peephole.js';

const { sin, cos, floor, min } = Math;
const ring = (x, y, z, r, w, c) => stockRing(x, y, z, r, w, c, pi / 2, 0, 'metal');
const gilt = 0xd6ad62,
  plate = 0xc9bfa4,
  steel = 0x9aa2a8,
  blued = 0x2c3f7a,
  ruby = 0x9b1f3d,
  dark = 0x2a2420,
  gold = 0xe8bb5f;

// A flat toothed wheel with four crossings, axis up, radius 1, 1 thick.
function wheelShape(n, club = false) {
  const name = 'bbWheel' + n + (club ? 'c' : '');
  if (shapes[name]) return name;
  const a = new T.Shape();
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const th = ((i + j * 0.25) * pi * 2) / n,
        rad = club ? (j === 1 ? 1 : j === 2 ? 0.93 : 0.74) : j === 1 || j === 2 ? 1 : 1 - 2.6 / n;
      a[i === 0 && j === 0 ? 'moveTo' : 'lineTo'](rad * cos(th), rad * sin(th));
    }
  a.closePath();
  for (let i = 0; i < 4; i++) {
    const hole = new T.Path(),
      al = (i * pi) / 2 + 0.17,
      be = ((i + 1) * pi) / 2 - 0.17;
    hole.absarc(0, 0, club ? 0.62 : 0.8, al, be, false);
    hole.absarc(0, 0, 0.24, be - 0.2, al + 0.2, true);
    hole.closePath();
    a.holes.push(hole);
  }
  shapes[name] = new T.ExtrudeGeometry(a, { depth: 1, bevelEnabled: false, curveSegments: 6 }).rotateX(-pi / 2);
  return name;
}
// A wheel and its pinion on an arbor, at (x, z), its face at height y,
// turned by 'turn(t)' in radians.
function wheel(x, y, z, r, n, turn, c = gilt, club = false) {
  const name = wheelShape(n, club);
  animateParts(
    x,
    y,
    z,
    (m, t) => m.makeRotationY(turn(t)),
    () => {
      add(name, x, y, z, r, 0.18, r, c, 'white', 0, 0, 0, 'metal');
      pole(x, y + 0.2, z, 0.35, 0.5, steel, 'white', 'metal');
      for (let k = 0; k < 8; k++) {
        const a = (k * pi) / 4;
        box(x + 0.42 * cos(a), y - 0.25, z + 0.42 * sin(a), 0.12, 0.5, 0.12, steel, 'white', 0, 0, 0, 'metal');
      }
    },
    3,
  );
  ball(x, y + 0.55, z, 0.9, 0.35, 0.9, ruby);
}
// 18,000 beats an hour: the balance swings 2.5 times a second, the escape
// wheel (15 teeth) moves a tooth for each swing, half a tooth each beat.
const beat = (t) => t * 5;
const step = (t) => {
  const b = beat(t),
    f = b - floor(b);
  return floor(b) + min(1, f * 9);
};
function movement() {
  // The case, back off, and the pillar plate.
  pole(0, 2.4, 0, 21.5, 4.8, gold, 'white', 'metal');
  ring(0, 4.8, 0, 21.2, 0.5, 0xc89a48);
  pole(0, 4.9, 0, 19.8, 0.25, plate, 'white', 'metal');
  for (let k = 0; k < 9; k++) ring(0, 5.05, 0, 3 + k * 2, 0.08, 0xb8ae94);
  // Pendant and bow.
  pole(0, 2.4, -22.6, 2.4, 3.2, gold, 'white', 'metal');
  stockRing(0, 2.4, -27, 4.2, 0.7, gold, 0, 0, 'metal');
  // Barrel: the mainspring's drum, turning once in seven hours.
  wheel(-6, 5.4, -6.5, 7.2, 80, (t) => -t * 2 * pi / 25200, 0xc29245);
  // Barrel bridge and train bridge, raised, with screws and jewels.
  box(-6, 6.6, -6.5, 12, 0.8, 8, plate, 'white', 0.5, 0, 0, 'metal');
  for (const [x, z] of [[-11, -9], [-1.5, -3.5], [-9, -1.5]]) {
    pole(x, 7.05, z, 0.9, 0.2, steel, 'white', 'metal');
    box(x, 7.16, z, 1.6, 0.05, 0.22, dark, 'white', x, 0, 0);
  }
  // Centre wheel (once an hour), third wheel, fourth wheel (once a minute),
  // escape wheel (stepping).
  wheel(0, 5.6, 0, 6.2, 80, (t) => -t * 2 * pi / 3600);
  wheel(6.5, 5.8, -5.5, 5, 75, (t) => (t * 2 * pi) / 450);
  wheel(9, 6.0, 4, 4.4, 70, (t) => -(step(t) / 300) * 2 * pi);
  wheel(4.5, 6.2, 9, 3.3, 15, (t) => (step(t) / 30) * 2 * pi, steel, true);
  box(5.5, 7.2, 1, 6, 0.8, 16, plate, 'white', -0.35, 0, 0, 'metal');
  for (const [x, z] of [[6.5, -5.5], [9, 4]]) ball(x, 7.7, z, 1, 0.4, 1, ruby);
  // The pallet fork: it rocks between its banking pins with every beat.
  animateParts(
    1.5,
    6.4,
    10.4,
    (m, t) => {
      const b = beat(t),
        k = floor(b) % 2,
        f = min(1, (b - floor(b)) * 12);
      const from = k ? 0.16 : -0.16;
      m.makeRotationY(from + (-from - from) * f);
    },
    () => {
      box(1.5 + 1.6, 6.4, 10.4 - 0.6, 3.8, 0.25, 0.7, steel, 'white', -0.5, 0, 0, 'metal');
      box(1.5 - 1.8, 6.4, 10.4 + 0.5, 3.6, 0.25, 0.5, steel, 'white', 0.35, 0, 0, 'metal');
      for (const [dx, dz] of [[3.6, -2.2], [2.4, 0.6]]) box(1.5 + dx, 6.45, 10.4 + dz, 0.5, 0.3, 0.9, ruby, 'white', 0.4);
      pole(1.5, 6.6, 10.4, 0.3, 0.5, steel, 'white', 'metal');
    },
    3,
  );
  for (const dx of [-1.2, 1.2]) pole(-1.1 + dx, 6.5, 11.6, 0.18, 0.7, gilt, 'white', 'metal');
  // The balance: a split bimetallic rim with timing screws, three arms,
  // the blued hairspring breathing with it, under its cock.
  const bx = -5,
    bz = 13;
  animateParts(
    bx,
    6.9,
    bz,
    (m, t) => m.makeRotationY(3.9 * sin(2 * pi * 2.5 * t)),
    () => {
      ring(bx, 6.9, bz, 5.2, 0.35, gilt);
      ring(bx, 6.9, bz, 4.85, 0.18, 0x9a6d3a);
      for (let k = 0; k < 3; k++) {
        const a = (k * 2 * pi) / 3;
        line(bx, 6.9, bz, bx + 4.9 * cos(a), 6.9, bz + 4.9 * sin(a), 0.22, gilt);
      }
      for (let k = 0; k < 16; k++) {
        const a = (k * 2 * pi) / 16 + 0.1;
        ball(bx + 5.55 * cos(a), 6.9, bz + 5.55 * sin(a), 0.6, 0.5, 0.6, k % 4 ? gold : 0xd0d0c8);
      }
      for (let k = 0; k < 7; k++) ring(bx, 7.35, bz, 0.8 + k * 0.32, 0.05, blued);
      ball(bx + 0.9, 6.7, bz, 0.4, 0.4, 0.4, ruby);
      pole(bx, 6.9, bz, 0.25, 1.8, steel, 'white', 'metal');
    },
    3,
  );
  // The balance cock, with its endstone and the regulator's index.
  line(bx - 6, 7.9, bz - 3.5, bx, 8.0, bz, 1.4, plate, 'pole', 'white', 'metal');
  ball(bx, 8.15, bz, 1.6, 0.5, 1.6, ruby);
  pole(bx, 8.05, bz, 1.2, 0.2, gilt, 'white', 'metal');
  line(bx, 8.2, bz, bx + 4.5, 8.2, bz - 3.2, 0.25, steel);
}
// x, y, z: where the watch lies on the mat, in the shop's frame.
export function runningWatch(x, y, z) {
  ledge(point(x, y, z), point(x + 1, y, z), 0.043, 0.043, 0.00505, true);
  profiledSurface(() => group(x, y, z, 0.4, movement, 0.001));
  // The loupe it is being looked at with, a little way off on the mat.
  profiledSurface(() =>
    group(x + 0.05, y, z + 0.03, 0, () => {
      add('pole', 0, 0.011, 0, 0.034, 0.022, 0.034, 0x161414, 'white', 0, 0, 0, 'metal');
      stockRing(0, 0.022, 0, 0.016, 0.0016, 0x3a3a3a, pi / 2, 0, 'metal');
    }),
  );
  scope(x, y + 0.02, z, {
    kind: 'lens',
    title: ['Look through the loupe', 'Step back'],
    at: [x, y + 0.075, z + 0.022],
    toward: [x, y + 0.005, z],
    fov: 30,
    swing: 0.12,
    box: [0.06, 0.05, 0.06],
    reach: 1.4,
    id: 'bb-loupe',
  });
}
