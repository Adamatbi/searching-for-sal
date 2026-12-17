import { canvas, group, box, plane, ring, line, pole, ball, pi } from './render.js';
import { variation } from './street-trees.js';
const ink = 0x232831,
  warm = 0xe9d9af,
  gold = 0xb98a41;
const metal = (x, y, z, w, h, d, c = gold, a = 0) => box(x, y, z, w, h, d, c, 'white', a, 0, 0, 'metal');
function postIt(id, rows, x, v, a, w = 0.058) {
  canvas(id, 256, 189, (c) => {
    c.fillStyle = '#f5d66e';
    c.fillRect(0, 0, 256, 189);
    c.fillStyle = '#ffea94';
    c.fillRect(0, 0, 256, 29);
    c.textAlign = 'center';
    c.fillStyle = '#343b59';
    c.rotate(-0.043);
    rows.forEach((s, j) => {
      c.font = j === rows.length - 1 ? 'italic bold 51px Georgia' : 'italic 38px Georgia';
      c.fillText(s, 122, 54 + (j * 109) / (rows.length - 1), 233);
    });
  });
  plane(x, 0.914 + v, 0.609 + v * 0.213, w, 0.044, 0xfff5d9, id, pi, -0.229, a, 'paper');
}
function keyboard() {
  canvas(
    'keyMarks',
    1008,
    360,
    (c, w, h) => {
      const rows = ['~1234567890-+=', '↹QWERTYUIOP[]∖', ' ASDFGHJKL;’↵ ', '↑ ZXCVBNM,./ ↑', '⌘❖         ◁△▷'];
      c.textAlign = 'center';
      c.fillStyle = '#faf4e9';
      c.font = 'bold 29px Arial';
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 14; k++) {
          c.fillText(rows[j][k], 36 + 72 * k, 46 + 72 * j, 58);
        }
    },
    false,
    128000,
  );
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 5; j++) {
      if (j === 0 && i > 3 && i < 10) continue;
      box(-0.146 + i * 0.0224, 0.805, 0.465 + j * 0.022, 0.019, 0.005, 0.018, ink);
    }
  box(-0.0006, 0.805, 0.465, 0.131, 0.005, 0.018, ink);
  plane(-0.0004, 0.80786, 0.509, 0.3136, 0.11, 0xffffff, 'keyMarks', pi, -pi / 2, 0, 'label');
  box(0.002, 0.803, 0.41, 0.104, 0.002, 0.069, 0x828387);
  box(0.002, 0.804, 0.41, 0.102, 0.00062, 0.067, 0xb3b4b8);
  for (const s of [-1, 1]) {
    // Machined speaker grilles, slots and two short barrel hinges.
    for (let j = 0; j < 24; j++)
      box(s * 0.163, 0.80266, 0.424 + 0.0061 * j, 0.0061, 0.00072, 0.0024, 0x58595a);
    line(s * 0.068, 0.804, 0.587, s * 0.151, 0.804, 0.587, 0.0071, 0x353739);
    for (let j = 0; j < 3; j++) box(s * 0.17154, 0.795, 0.448 + 0.037 * j, 0.00092, 0.0047, 0.015, ink);
  }
  // Camera and an old repair to one corner of the lid.
  ball(0, 1.017, 0.634, 0.0055, 0.0055, 0.003, 0x111416);
  box(-0.129, 0.994, 0.641, 0.043, 0.034, 0.002, 0xa09789, 'white', 0, 0.218, -0.37);
  box(-0.139, 0.99, 0.642, 0.032, 0.006, 0.003, 0xf3e1c6, 'white', 0, 0.218, 0.24);
}
function paperback() {
  canvas(
    'hereIsNewYork',
    264,
    406,
    (c, w, h) => {
      c.fillStyle = '#c89139';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#edca78';
      c.fillRect(6, 4, 252, 395);
      c.fillStyle = '#23363c';
      c.font = 'bold 27px Georgia';
      c.fillText('E. B. WHITE', 24, 51);
      const r = variation(815);
      for (let k = 0; k < 19; k++) {
        const x = 13 * k,
          y = r(242, 359);
        c.fillRect(x, y, 16, 410 - y);
        c.fillRect(x + 4, y - r(2, 10), 8, 15);
      }
      c.fillRect(139, 181, 14, 94);
      c.fillRect(145, 151, 3, 64);
      c.font = 'italic bold 50px Georgia';
      c.fillText('Here Is', 21, 119);
      c.fillText('New', 21, 170);
      c.fillText('York', 21, 219);
      c.fillStyle = '#d9ac5d';
      for (let j = 0; j < 31; j++) c.fillRect(r(14, 254), r(352, 398), 3.71, 6);
    },
    false,
    68000,
  );
  group(-0.244, 0.786, 0.684, 0.139, () => {
    box(0, 0.0061, 0, 0.124, 0.0118, 0.189, warm);
    for (let j = 0; j < 8; j++)
      box(0, 0.00124 * j + 0.0011, 0, 0.1244 + 0.0012 * Math.cos(j), 0.000419, 0.1897, 0xbaab87);
    box(0.061, 0.006, 0, 0.004, 0.01254, 0.191, 0xc8994e);
    box(0, 0.012, 0, 0.126, 0.00167, 0.191, 0xb98943);
    plane(0, 0.0131, 0, 0.126, 0.191, 0xffffff, 'hereIsNewYork', pi, -pi / 2, 0, 'paper');
    // A bent corner and the mismatched house keys that hold it down.
    for (let i = 0; i < 5; i++) {
      const d = i * 0.0031;
      box(
        -0.055 - 0.0016 * i,
        0.014 + d * 0.19,
        0.084 + d * 0.55,
        0.024 - 0.00376 * i,
        0.001,
        0.0047,
        0xe4d1a8,
        'white',
        0.787,
        0.215,
      );
    }
    ring(0.044, 0.015, 0.053, 0.019, 0.00161, 0x9d8145, pi / 2, 0, 'metal');
    for (const side of [-1, 1]) {
      const c = side > 0 ? gold : 0xa39c91;
      group(0.038, 0.014 + side * 0.00081, 0.032, side * 0.612, () => {
        ring(0, 0.002, 0, 0.007124, 0.00268, c, pi / 2, 0, 'metal');
        metal(0, 0.00194, -0.022, 0.00674, 0.0033, 0.032, c);
        for (let k = 0; k < 4; k++)
          metal(0.0039, 0.00211, -0.037 + 0.0034 * k, 0.006 + (k % 2) * 0.0031, 0.00314, 0.00243, c);
      });
    }
  });
  group(-0.233, 0.791, 0.53, -0.761, () => {
    line(0, 0, -0.027, 0, 0, 0.027, 0.0052, 0x254f96);
    line(0, 0, -0.027, 0.007, 0.001, -0.023, 0.00149, 0x14274e);
    line(0.007, 0.001, -0.023, 0.008, 0, 0.007, 0.00121, 0x14274e);
    for (let j = 0; j < 5; j++) ball(0.002, 0.004, 0.0031 * j - 0.022, 0.00116, 0.00174, 0.0023, 0x7d99bd);
  });
}
export function manuscript() {
  keyboard();
  postIt('manuscriptMedallion', ['Medallion', '8G47'], -0.139, -0.082, 0.078);
  postIt('pier46', ['Ask Manny', 'about', 'Pier 46'], 0.146, -0.079, -0.133, 0.062);
  paperback();
  // A thin ring left by the pot, visible when she picks it up.
  for (let j = 0; j < 2; j++) ring(0.252, 0.79201, 0.493, 0.041 + j * 0.0032, 0.000514, 0xac916c, pi / 2);
}
