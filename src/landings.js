import { box, wall, ball, plane, line, group, pi, add } from './render.js';
import { iron, brass, cream, label, glow } from './block.js';
import { floors, roof, stairDirection } from './geography.js';

const paint = [0x614131, 0x38392b, 0x1c5149, 0x47575c, 0x713425, 0x39455d, 0x452d2a, 0x264b43];
const wood = [0xc78753, 0xdebb84, 0xbc976b, 0x997249];

const directory = [
  ['R. Ellison', 'Greenwich House', 'Z. Lin  /  K. Yu'],
  ['L. Byrne', 'J. & S. Park', 'Mrs. Park'],
  ['I. Mora', 'Jules  /  Imani', 'Fern Dalton'],
  ['S. Bell', 'O. West & B. West', 'V. Low'],
  ['M. Adler', 'Ari & Luis', 'C. Reed'],
  ['J. Lee', 'K. Stone  /  R. King', 'Hal  /  Mel'],
  ['A. North', 'Gia & Gita', 'D. Ruiz'],
  ['E. Vega', 'N. Evans  /  S. Cole', 'A. Rao'],
];
function landing(id, j, level, trim, plaster) {
  const timber = wood[id % 4];
  const sign = (key, text, w, h, x, y, z) => {
    box(x, y, z, w + 0.035, h + 0.027, 0.023, brass);
    plane(
      x,
      y,
      z - 0.014,
      w,
      h,
      cream,
      label(key, text, '#302823', cream, 'Georgia', w / h),
      pi,
      0,
      0,
      'sign',
    );
  };
  for (let x of [-3, 0, 3]) {
    const z = x === 0 ? -9.05 : -8.84,
      y = level + 2.61;
    line(x, level + (j ? 3.1 : 4.1), z, x, y, z, 0.012, iron);
    add('cap', x, y + 0.097, z, 0.272, 0.131, 0.272, trim);
    ball(x, y, z, 0.194, 0.209, 0.194, 0xffce7b, 'white', 'glow');
    glow(x, y, z, 0.74);
  }
  for (const y of [0.096, 1.02]) box(0, level + y, -9.44, 6.91, 0.067, 0.051, trim);
  for (const x of [-0.61, 0.61]) box(x, level + 1.23, -8.06, 0.096, 2.46, 0.17, trim);
  box(0, level + 2.46, -8.06, 1.32, 0.11, 0.16, trim);
  if (!j) {
    // Lived-in vestibules, with brass mailboxes doing the wayfinding.
    group(1.94, 0, -8.077, 0, () => {
      box(0, 1.43, 0, 1.14, 0.959, 0.209, trim);
      for (let k = 0; k < 3; k++) {
        let y = 1.134 + k * 0.294;
        box(0, y, -0.11, 1.026, 0.271, 0.035, timber, 'wood');
        box(0, y + 0.059, -0.138, 0.681, 0.045, 0.022, iron);
        sign('mail' + id + k, k + 2 + '   ' + directory[id][k], 0.537, 0.087, 0, y - 0.052, -0.147);
        ball(0.399, y, -0.145, 0.044, 0.042, 0.04, brass);
        if ((k + id) % 3 === 2)
          box(-0.11, y + 0.078, -0.158, 0.247, 0.083, 0.004, cream, 'white', 0, -0.42, 0.024);
      }
    });
    return;
  }
  for (const side of [-1, 1]) wall(side * 2.785, level + 1.575, -7.94, 4.43, 3.15, 0.12, plaster);
  for (const x of [-0.627, 0.627]) {
    box(x, level + 1.26, -7.855, 0.12, 2.52, 0.084, trim);
    box(x, level + 1.259, -7.807, 0.023, 2.52, 0.013, timber);
  }
  for (let k = 0; k < 2; k++) box(0, level + 2.474 + k * 0.081, -7.843, 1.39 + k * 0.124, 0.079, 0.118, trim);
  for (const t of [-1, 1]) box(t * 2.79, level + 0.086, -7.859, 4.25, 0.151, 0.044, timber, 'wood');
  wall(0, level + 2.775, -7.94, 1.15, 0.75, 0.12, plaster);
  const closed = j === 1 || (j === 3 && id % 2 === 0);
  if (closed) {
    const gap = 0.108;
    wall(0, level + (2.4 + gap) / 2, -7.95, 1.15, 2.4 - gap, 0.109, trim);
    for (const x of [-0.263, 0.263])
      for (const y of [0.682, 1.758]) {
        box(x, level + y, -8.014, 0.456, 0.896, 0.025, timber, 'wood');
        box(x, level + y, -8.029, 0.399, 0.828, 0.013, trim);
      }
    for (const a of [-1, 1])
      for (const h of [0.716, 1.765]) {
        box(a * 0.26, level + h, -7.886, 0.439, 0.916, 0.03, timber, 'wood');
        box(a * 0.26, level + h, -7.864, 0.405, 0.877, 0.026, trim);
      }
    for (const s of [-1, 1]) {
      ball(0.416, level + 1.04, -7.95 + s * 0.152, 0.093, 0.098, 0.114, brass);
      box(0.416, level + 1.01, -7.95 + s * 0.083, 0.085, 0.24, 0.078, iron);
    }
  }
  sign('flat' + id + '-' + j, 44 + id + '  •  ' + (j + 1), 0.273, 0.139, 0.927, level + 1.63, -8.038);
  if (closed) {
    sign('tenant' + id + '-' + j, directory[id][j - 1], 0.48, 0.095, 0, level + 1.71, -8.06);
    add('pole', 0, level + 1.538, -8.033, 0.022, 0.084, 0.022, brass, 'white', pi / 2);
  }
  box(0, level + 0.009, -8.462, 1.13, 0.018, 0.513, 0xc09c78, 'woven' + ((id + j) % 8));
}
export function stairs(i, left, id) {
  const dir = stairDirection(i, left),
    trim = paint[id],
    timber = wood[id % 4];
  const plaster = [0xd5b58c, 0xacaba0, 0xd2bea1, 0xbcb296][id % 4];
  for (const side of [-1, 1]) wall(side * 4.93, roof / 2, -9.47, 0.14, roof, 3.03, 0x825c43, 'brick');
  wall(0, roof / 2, -11, 10, roof, 0.16, plaster, id % 2 ? 'brick' : 'white');
  box(0, -0.05, -9.47, 10, 0.1, 3, timber, 'wood');
  box(0, roof - 0.074, -9.48, 10, 0.14, 3.04, cream);
  wall(0, roof / 2, -9.54, 6.94, roof, 0.128, plaster);
  wall(dir * 4.22, floors[1] / 2, -9.54, 1.56, floors[1], 0.13, plaster);
  wall(-dir * 4.22, roof - 1.575, -9.54, 1.56, 3.15, 0.13, plaster);
  for (const [j, level] of floors.entries()) {
    if (j) {
      box(0, level - 0.085, -8.746, 10, 0.17, 1.554, timber, 'wood');
      for (const s of j === 3 ? [1] : [-1, 1])
        box(dir * s * 4.205, level - 0.085, -10.19, 1.535, 0.17, 1.43, timber, 'wood');
    }
    landing(id, j, level, trim, plaster);
    // A distinctive salon wall on every landing, framed so the paper meets the mat.
    for (let k = -1; k <= 1; k++) {
      const x = k * 1.91,
        y = level + 1.796 + ((id + k + j) % 3) * 0.082;
      const w = 1.08 - (k !== 0 ? 0.23 : 0);
      box(x, y, -9.451, w + 0.156, 0.94, 0.072, trim, 'wood');
      box(x, y, -9.408, w + 0.098, 0.876, 0.021, cream);
      plane(x, y, -9.394, w, 0.781, cream, 'print' + ((id + 2 * k + j + 8) % 8), 0, 0, 0, 'sign');
    }
    if (j === floors.length - 1) break;
    const rise = floors[j + 1] - level,
      n = Math.round(rise / 0.158),
      length = Math.hypot(rise, 6.88),
      angle = dir * Math.atan(rise / 6.88);
    for (let k = 0; k < n; k++) {
      const x = dir * (-3.44 + ((k + 0.5) * 6.88) / n),
        y = level + ((k + 1) * rise) / n;
      box(x, y - 0.111, -10.24, 6.88 / n + 0.001, 0.19, 1.34, timber, 'wood');
      box(x - (dir * 3.39) / n, y - 0.008, -10.24, 0.026, 0.019, 1.32, brass);
    }
    // The continuous carpet follows geography.ramp, including for a 7 cm walker.
    box(0, level + rise / 2 + 0.055, -10.24, length, 0.054, 0.846, trim, 'white', 0, 0, angle);
    for (const z of [-10.62, -9.86])
      box(0, level + rise / 2 + 0.085, z, length, 0.012, 0.028, brass, 'white', 0, 0, angle);
    for (const z of [-10.84, -9.659]) {
      line(-dir * 3.44, level + 1, z, dir * 3.44, level + rise + 1, z, 0.036, brass);
      for (let k = 0; k < 6; k++) {
        const x = dir * (-3.36 + k * 1.344),
          y = level + 1 + (rise * (dir * x + 3.44)) / 6.88;
        line(x, y, z, x, y - 0.129, z < -10 ? -10.927 : -9.577, 0.019, iron);
      }
    }
    for (let k = -1; k <= 1; k++) {
      const x = k * 2.38,
        y = level + 1.716 + ((x * dir + 3.44) * rise) / 6.88;
      box(x, y, -10.9, 0.309, 0.543, 0.052, trim);
      plane(
        x,
        y,
        -10.869,
        0.263,
        0.491,
        cream,
        label('landing' + j, j + 1 + '|•|' + (j + 2), '#392e20', cream, 'Georgia', 0.53),
        0,
        0,
        0,
        'sign',
      );
      ball(x, y + 0.389, -10.786, 0.145, 0.135, 0.145, cream, 'white', 'glow');
      glow(x, y + 0.389, -10.786, 0.58);
    }
  }
}
