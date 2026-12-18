// Inside the roof door of 51, pinned to the plaster beside the jamb where
// you pass it every time you go out: a sheet ruled into thirty squares,
// one for every night since the last day of September. In each one Asha
// has drawn the moon as she saw it from the roof, in pencil, the dark
// part hatched and the lit part left as paper: crescent, half, full, and
// waning again. Round the new moon the discs are hatched all over. Three
// nights were cloud, and those squares are scribbled grey. The last
// square, tonight's, is still empty, and the pencil hangs beside it on a
// length of string.
import { add, ball, line, plane, group, canvas, pi } from './render.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The moon's age at nine in the evening, counted from a known new moon.
const age = (day) => {
  const t = Date.UTC(2026, 8, 31 + day, 1, 0) - Date.UTC(2000, 0, 6, 18, 14);
  return (((t / 86400000) % 29.530588) + 29.530588) % 29.530588;
};

function sheet() {
  canvas('ccMoonLog', 300, 420, (c, w, h) => {
    const r = seeded(5113);
    c.fillStyle = '#efeadb';
    c.fillRect(0, 0, w, h);
    const pencil = (a) => `rgba(70,70,78,${a})`;
    // The grid, ruled freehand with a straightedge.
    c.strokeStyle = pencil(0.45);
    c.lineWidth = 1;
    const cols = 5,
      rows = 6,
      x0 = 18,
      y0 = 26,
      cw = 53,
      ch = 62;
    for (let i = 0; i <= cols; i++) {
      c.beginPath();
      c.moveTo(x0 + i * cw + (r() - 0.5), y0);
      c.lineTo(x0 + i * cw + (r() - 0.5) * 2, y0 + rows * ch);
      c.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      c.beginPath();
      c.moveTo(x0, y0 + j * ch + (r() - 0.5));
      c.lineTo(x0 + cols * cw, y0 + j * ch + (r() - 0.5) * 2);
      c.stroke();
    }
    const cloudy = [6, 13, 21];
    for (let d = 0; d < 30; d++) {
      const cx = x0 + (d % cols) * cw + cw / 2,
        cy = y0 + Math.floor(d / cols) * ch + ch / 2,
        R = 17;
      if (d === 29) continue; // tonight
      if (cloudy.includes(d)) {
        // Cloud: a loose grey scribble over the whole square.
        c.strokeStyle = pencil(0.3);
        c.lineWidth = 1.2;
        c.beginPath();
        for (let k = 0; k < 16; k++)
          c[k ? 'lineTo' : 'moveTo'](cx - 20 + r() * 40, cy - 18 + k * 2.4 + r() * 3);
        c.stroke();
        continue;
      }
      const a = age(d),
        k = Math.cos((2 * pi * a) / 29.530588),
        waxing = a < 14.765;
      // The whole disc in pencil hatching.
      c.save();
      c.beginPath();
      c.arc(cx, cy, R, 0, 2 * pi);
      c.clip();
      c.fillStyle = pencil(0.28);
      c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      c.strokeStyle = pencil(0.35);
      c.lineWidth = 0.8;
      for (let t = -2 * R; t < 2 * R; t += 3) {
        c.beginPath();
        c.moveTo(cx + t - R, cy + R);
        c.lineTo(cx + t + R, cy - R);
        c.stroke();
      }
      // The lit part left as bare paper.
      c.translate(cx, cy);
      if (!waxing) c.scale(-1, 1);
      c.fillStyle = '#efeadb';
      c.beginPath();
      c.arc(0, 0, R + 1, -pi / 2, pi / 2);
      if (k > 0) c.ellipse(0, 0, Math.max(0.01, k * R), R + 1, 0, pi / 2, -pi / 2, true);
      else c.ellipse(0, 0, Math.max(0.01, -k * R), R + 1, 0, pi / 2, (3 * pi) / 2, false);
      c.fill();
      c.restore();
      c.strokeStyle = pencil(0.6);
      c.lineWidth = 1;
      c.beginPath();
      c.arc(cx + (r() - 0.5), cy + (r() - 0.5), R, 0, 2 * pi);
      c.stroke();
    }
  });
}

export function moonLog() {
  sheet();
  // 51's roof hall: the plaster of the door wall faces +x at x 23.356 and
  // the jamb of the opening is at z -18.63. The sheet sits beside it at
  // eye height.
  const x = 23.36,
    y = 14.98,
    z = -18.2;
  plane(x, y, z, 0.21, 0.294, 0xffffff, 'ccMoonLog', pi / 2, 0, 0.015, 'lit');
  const tack = (u, v) => {
    add('pole', u, v, 0.004, 0.0024, 0.0024, 0.01, 0xb8b8b8, 'white', pi / 2, 0, 0, 'metal');
    ball(u, v, 0.009, 0.011, 0.011, 0.008, 0xb3302a, 'white', 'lit');
  };
  group(x, y, z, pi / 2, () => {
    // The pin at the top, and a second one just off the corner, where the
    // pencil hangs straight down on its string beside the sheet.
    tack(0, 0.135);
    tack(0.118, 0.12);
    line(0.118, 0.116, 0.006, 0.118, -0.16, 0.006, 0.0012, 0xe7e0cc, 'pole', 'white', 'lit');
    group(0.118, -0.225, 0.007, 0, () => {
      add('pole', 0, 0, 0, 0.0075, 0.13, 0.0075, 0xe7b631, 'white', 0, 0, 0, 'lit');
      add('cap', 0, -0.074, 0, 0.0075, 0.018, 0.0075, 0xe2c79b, 'white', 0, 0, pi, 'lit');
      add('cap', 0, -0.0855, 0, 0.003, 0.005, 0.003, 0x4a4a52, 'white', 0, 0, pi, 'lit');
      add('pole', 0, 0.069, 0, 0.0078, 0.008, 0.0078, 0xc9a74a, 'white', 0, 0, 0, 'metal');
      add('pole', 0, 0.0775, 0, 0.0074, 0.009, 0.0074, 0xd77a86, 'white', 0, 0, 0, 'lit');
    });
  });
}
