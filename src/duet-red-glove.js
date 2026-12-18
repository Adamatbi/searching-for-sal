// The red glove from the board. A card on the Village Coffee notice board
// reads: FOUND 10/26, child's glove, red, on the hydrant, ask at the
// counter. Whoever found it brought it in, and the staff put it where
// they could see it: on the bottom shelf behind the bar, between two
// bottles, with a note so nobody tidies it away. A small knit glove,
// thumb out, the fingers still a little curled from the hand.
import { add, ball, line, plane, group, canvas, section, pi } from './render.js';

const { sin, cos } = Math;

function knit() {
  canvas('duetKnit', 64, 64, (c, w, h) => {
    c.fillStyle = '#a8191d';
    c.fillRect(0, 0, w, h);
    // Columns of V stitches.
    for (let x = 0; x < 8; x++)
      for (let y = 0; y < 10; y++) {
        const X = x * 8,
          Y = y * 6.4;
        c.strokeStyle = y % 2 ? '#c8282a' : '#bf2326';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(X + 0.5, Y);
        c.lineTo(X + 4, Y + 5.5);
        c.lineTo(X + 7.5, Y);
        c.stroke();
        c.fillStyle = '#6e0d12';
        c.fillRect(X + 3.4, Y + 5, 1.2, 1.4);
      }
  });
  // The ribbed cuff runs the other way, with a white stripe knitted in.
  canvas('duetRib', 64, 64, (c, w, h) => {
    for (let x = 0; x < 16; x++) {
      c.fillStyle = x % 2 ? '#8f1418' : '#c3252a';
      c.fillRect(x * 4, 0, 4, h);
    }
    c.fillStyle = '#efe6d6';
    c.fillRect(0, 26, w, 9);
    c.fillStyle = '#d9cfbe';
    for (let x = 0; x < 16; x += 2) c.fillRect(x * 4, 26, 4, 9);
  });
  canvas('duetFoundNote', 96, 96, (c, w, h) => {
    c.fillStyle = '#f6e27a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8d062';
    c.fillRect(0, 0, w, 14);
    c.fillStyle = '#2b3a6b';
    c.font = 'italic 17px "Comic Sans MS", "Segoe Print", cursive';
    c.textAlign = 'center';
    c.fillText('FOUND', 48, 34);
    c.font = 'italic 14px "Comic Sans MS", "Segoe Print", cursive';
    c.fillText('on hydrant', 48, 55);
    c.fillText('10/26', 48, 74);
    c.strokeStyle = '#2b3a6b';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(24, 40);
    c.lineTo(72, 38);
    c.stroke();
  });
}

// Lying palm down in its own frame: cuff towards +z, fingers towards -z.
function glove() {
  const wool = 0xffffff,
    mode = 'velvet';
  ball(0, 0.0085, 0, 0.068, 0.017, 0.074, wool, 'duetKnit', mode);
  ball(0.004, 0.0095, -0.012, 0.062, 0.016, 0.05, wool, 'duetKnit', mode);
  // The cuff: a flattened ribbed tube, its mouth a little open.
  add('pole', 0, 0.0085, 0.058, 0.064, 0.05, 0.019, wool, 'duetRib', pi / 2, 0, 0, mode);
  add('cap', 0, 0.0095, 0.0855, 0.066, 0.006, 0.022, 0x7d1015, 'white', pi / 2, 0, 0, mode);
  // Four fingers, fanned slightly, the tips curled up off the shelf.
  const fingers = [
    [-0.0235, 0.04, -0.16],
    [-0.008, 0.049, -0.05],
    [0.008, 0.046, 0.04],
    [0.0235, 0.036, 0.13],
  ];
  for (const [x, len, a] of fingers) {
    const bx = x,
      bz = -0.03,
      k = 0.62,
      mx = bx + sin(a) * len * k,
      mz = bz - cos(a) * len * k,
      ex = bx + sin(a) * len,
      ez = bz - cos(a) * len;
    line(bx, 0.0075, bz, mx, 0.0072, mz, 0.0071, wool, 'pole', 'duetKnit', mode);
    line(mx, 0.0072, mz, ex, 0.0105, ez - 0.002, 0.0068, wool, 'pole', 'duetKnit', mode);
    ball(mx, 0.0072, mz, 0.0142, 0.0142, 0.0142, wool, 'duetKnit', mode);
    ball(ex, 0.0105, ez - 0.002, 0.0136, 0.0136, 0.0136, wool, 'duetKnit', mode);
  }
  // The thumb sticks out sideways, as if waving.
  line(0.031, 0.0072, 0.006, 0.055, 0.0068, -0.016, 0.0074, wool, 'pole', 'duetKnit', mode);
  ball(0.055, 0.0068, -0.016, 0.0148, 0.0148, 0.0148, wool, 'duetKnit', mode);
  ball(0.031, 0.0072, 0.006, 0.0148, 0.0148, 0.0148, wool, 'duetKnit', mode);
  // A loose end of yarn from the cuff.
  line(-0.026, 0.004, 0.083, -0.036, 0.0012, 0.104, 0.0011, 0xb32025, 'pole', 'white', mode);
}

export function redGlove() {
  knit();
  // Village Coffee is shop 1 on the left side. The back shelves stand in a
  // frame turned to face the bar; the lowest shelf's top is at 1.212 m.
  group(-4, 0, -8, pi / 2, () =>
    section(1, true, 'shop', () =>
      group(-4.652, 0, -3.71, pi / 2, () => {
        // In the gap between the ninth and tenth bottles.
        group(0.262, 1.212, 0.03, 0.42, glove, 1.1);
        // The note is stuck to the shelf's front lip under the glove.
        plane(0.255, 1.153, 0.1285, 0.068, 0.068, 0xffffff, 'duetFoundNote', 0, 0, 0.05, 'label');
      }),
    ),
  );
}
