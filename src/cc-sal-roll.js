// Sal's lunch, on the passenger seat of his cab (8G47) at the west curb.
// For nine years Sol Bell handed Sal the keys at six in the morning at a
// coffee cart on Canal with two buttered rolls, one with the inside pulled
// out (docs/people/sol.md). Sal still takes them that way. This one is
// open on its deli paper, half the crust eaten and the soft inside pulled
// out in a little heap beside it, saved for the pigeons. Through the
// driver's window from the sidewalk it is the only untidy thing in the
// cab, and the butter has not set: he has not been gone long.
import { add, ball, ring, plane, group, pi } from './render.js';

const crust = 0xc58844,
  crumb = 0xf1e7d2,
  butter = 0xf5cf6a,
  paper = 0xeee8da;

function lunch() {
  // The deli paper, opened out flat, and the bag folded under it.
  add('box', -0.05, 0.002, 0.07, 0.13, 0.004, 0.22, 0xe5dcc8, 'white', 0, 0.35, 0, 'lit');
  plane(0, 0.0045, 0, 0.21, 0.18, paper, 'white', 0.2, -pi / 2, 0, 'lit');
  // A corner of the paper still folded up.
  add('box', 0.09, 0.012, -0.06, 0.05, 0.002, 0.05, paper, 'white', 0.6, 0.3, 0.2, 'lit');
  // The bottom half: a hollow crust, a smear of butter left in it.
  add('ball', 0.03, 0.017, 0.0, 0.1, 0.034, 0.095, crust, 'white', 0, 0, 0, 'velvet');
  ring(0.03, 0.033, 0, 0.036, 0.007, crumb, pi / 2, 0, 'velvet');
  add('ball', 0.03, 0.031, 0, 0.058, 0.006, 0.054, 0xa9773f, 'white', 0, 0, 0, 'velvet');
  add('ball', 0.022, 0.034, 0.008, 0.03, 0.003, 0.022, butter, 'white', 0, 0.5, 0, 'lit');
  // The lid, crown up, a bite out of the near side: a kaiser roll, with
  // the five folds of its star across the top.
  add('ball', -0.07, 0.02, -0.02, 0.095, 0.052, 0.09, crust, 'white', 0, 0.4, 0, 'velvet');
  for (let k = 0; k < 5; k++)
    group(-0.07, 0.0, -0.02, 0.4 + (k * 2 * pi) / 5 + 0.3, () =>
      add('box', 0, 0.044, 0.018, 0.003, 0.002, 0.03, 0x8a5626, 'white', -0.35, 0, 0, 'lit'),
    );
  add('ball', -0.03, 0.022, -0.045, 0.03, 0.04, 0.03, crumb, 'white', 0, 0, 0, 'velvet');
  // The inside, pulled out in pieces and heaped for later.
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 7; k++) {
    const a = r() * 2 * pi,
      d = r() * 0.022;
    const w = 0.016 + r() * 0.012;
    ball(0.02 + Math.cos(a) * d, 0.009 + (k > 4 ? 0.01 : 0), 0.07 + Math.sin(a) * d, w, w * 0.8, w * 0.9, crumb, 'white', 'velvet');
  }
}

export function salRoll() {
  // The cab stands at (4.315, -4.14) facing north; its passenger cushion
  // (east side) spans x 4.44 to 5.01 and z -4.66 to -4.14, topping out at
  // about y 0.487.
  group(4.74, 0.487, -4.43, 0.25, lunch);
}
