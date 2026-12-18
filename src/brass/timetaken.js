// Inside the tall-case clock at 7 cm: where the despatch clerk of the short
// lease's Stop 8 takes the time each afternoon, on a matchbox, by the
// clock's own seconds. The clock runs forty seconds slow, and the book says so.
import { box, pole, line, plane, canvas, group, pi } from '../render.js';
import { profiledSurface } from '../contact.js';
import { write } from '../handwriting.js';
import { strikers } from './strikes.js';

export function timeTaken() {
  const slow = -strikers[0].err;
  canvas(
    'bbTimeTaken',
    260,
    200,
    (c, w, h) => {
      c.fillStyle = '#ece2c8';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a2a30';
      write(
        c,
        `Stop 8 · time from the tall case|runs ${slow} s slow · add ${slow}|Tue 27 · 4.57.20 + ${slow} = 4.58|Wed 28 · 4.57.20 + ${slow} = 4.58|Thu 29 · 4.57.20 + ${slow}|Sun 1: case goes back 1 hr. Despatch does not.`,
        10,
        24,
        { who: 'short lease despatch clerk', px: 17, width: w - 16, tool: 'pencil' },
      );
    },
    false,
    20000,
  );
  // In the tall case's frame: a back corner of the trunk floor, clear of
  // the way in at the latch.
  group(4.09, 0, -3.63, -pi / 2, () =>
    profiledSurface(() =>
      group(0.27, 0.0011, -0.19, 0.3, () => {
        box(0, 0.0075, 0, 0.052, 0.015, 0.036, 0x9a3b2a);
        box(0, 0.0152, 0, 0.05, 0.0006, 0.034, 0xd7c49a);
        plane(0, 0.0157, 0, 0.044, 0.034, 0xffffff, 'bbTimeTaken', 0, -pi / 2, 0);
        // A stub of pencil and a pin as a pointer, both at true size.
        line(-0.035, 0.0013, -0.012, -0.035, 0.0013, 0.02, 0.0013, 0x2c2c2c);
        pole(0.034, 0.0012, -0.02, 0.0045, 0.0018, 0xcdb37a, 'white', 'metal');
      }),
    ),
  );
}
