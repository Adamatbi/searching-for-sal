// Asha Rao's rain gauge on the brick wall of the yard at 51. Asha watches
// the sky from the fourth floor and reports her rain to a volunteer
// network every morning; the gauge is a clear four-inch cylinder on a
// bracket, with the inner measuring tube still holding this afternoon's
// shower. Her log hangs beside it on a nail, in the same
// hand as the note on Otis's feeder signed "A.".
import { add, line, ring, plane, group, section, canvas, pi } from './render.js';
import { write } from './handwriting.js';

function paint() {
  canvas('ccRainLog', 160, 224, (c, w, h) => {
    c.fillStyle = '#fdfcf5';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b7cbe0';
    c.lineWidth = 1;
    for (let y = 46; y < h; y += 18) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = '#e2a0a0';
    c.beginPath();
    c.moveTo(44, 0);
    c.lineTo(44, h);
    c.stroke();
    const pen = { who: 'asha', color: '#1f2c4f', px: 13 };
    write(c, 'RAIN  51 yard  (in.)', 8, 22, { ...pen, px: 15 });
    write(c, 'read 7 am', 8, 38, { ...pen, px: 11 });
    const rows = [
      ['10/22', '0.00'],
      ['10/23', '0.00'],
      ['10/24', '0.31'],
      ['10/25', '0.04'],
      ['10/26', 'T'],
      ['10/27', '0.00'],
      ['10/28', '0.00'],
      ['10/29', '0.12  2:40-3:10 pm'],
    ];
    rows.forEach(([d, v], i) => {
      write(c, d, 6, 60 + i * 18, pen);
      write(c, v, 50, 60 + i * 18, pen);
    });
  });
}

function gauge() {
  // A steel bracket screwed to the brick, two straps round the cylinder.
  add('box', 0, 0, -0.035, 0.03, 0.34, 0.006, 0x6a6c6e, 'white', 0, 0, 0, 'metal');
  for (const y of [-0.08, 0.09]) ring(0, y, 0.04, 0.054, 0.004, 0x6a6c6e, pi / 2, 0, 'metal');
  // The outer cylinder, the funnel in its mouth and the inner tube.
  add('pole', 0, 0, 0.04, 0.104, 0.36, 0.104, 0xeef4f6, 'white', 0, 0, 0, 'glass');
  add('cap', 0, 0.15, 0.04, 0.1, 0.05, 0.1, 0xeaf2f4, 'white', pi, 0, 0, 'glass');
  add('pole', 0, -0.01, 0.04, 0.026, 0.3, 0.026, 0xf4f8f9, 'white', 0, 0, 0, 'glass');
  // 0.12 in of rain fills the narrow tube to ten times that: 3 cm.
  add('pole', 0, -0.145, 0.04, 0.022, 0.03, 0.022, 0x9fc4d8, 'white', 0, 0, 0, 'glass');
  // Black scale on the tube, every tenth bolder.
  for (let k = 0; k < 20; k++)
    add('box', 0.012, -0.16 + k * 0.0127, 0.046, k % 5 ? 0.004 : 0.008, 0.0008, 0.0006, 0x111111, 'white', 0, 0, 0, 'lit');
  // The log beside it on a nail.
  line(0.13, 0.19, -0.035, 0.13, 0.19, -0.005, 0.0025, 0x55524e, 'pole', 'white', 'metal');
  plane(0.13, 0.08, -0.028, 0.09, 0.126, 0xffffff, 'ccRainLog', 0, 0, -0.04, 'label');
}

export function rainGauge() {
  paint();
  // The yard of 51 is in the yard frame of yards.js (x across the lot,
  // z behind the shopfront). Its north side is a brick wall at x -4.94;
  // the gauge hangs on the yard face of it, well away from the door's
  // swing at the rear wall and the feeder at the back.
  group(15.35, 0, -18, -pi / 2, () =>
    section(2, false, 'yard', () => group(-4.78, 1.32, -14.2, pi / 2, gauge)),
  );
}
