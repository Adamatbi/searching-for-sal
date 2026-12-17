import { box, pole, ring, solid, line, plane, group, pi, wall } from './render.js';
import { label } from './block.js';
import { floors } from './geography.js';
import { row } from './addresses.js';

const corner = [-1, 1, 0, 0, 0, 0, 1, -1];
const sill = 0.702,
  head = 2.422;
const frame = 0x42332c,
  metal = 0x344039;
// On the cross streets the window axis points up (or down) the lot. The
// two back bays on floors three and four were bricked in for the painted ad.
function windows(id, j) {
  const edge = corner[id];
  const top = j > 1;
  return (
    id === 6
      ? top
        ? [1.202, 2.793, 4.325]
        : [1.202, 2.793, 4.325, 5.907, 7.269]
      : top
        ? [1.428, 3.776]
        : [1.428, 3.776, 6.247]
  )
    .map((x) => edge * (x - 5.455))
    .sort((a, b) => a - b);
}
function bands(a, b, openings, draw) {
  draw(a, b, 0, sill);
  draw(a, b, head, 3.15);
  let p = a;
  for (const x of openings) {
    draw(p, x - 0.496, sill, head);
    p = x + 0.496;
  }
  draw(p, b, sill, head);
}
export function insideReturn(id, j, s, paint) {
  if (s !== corner[id]) {
    wall(4.933 * s, 1.5, -4, 0.135, 3, 8, paint);
    return;
  }
  solid(s * 4.933, 1.498, -4, 0.135, 3.004, 8);
  group(5 * s, 0, -5.455, s * pi * 0.5, () => {
    const xs = windows(id, j);
    bands(s < 0 ? -2.545 : -5.455, s < 0 ? 5.455 : 2.545, xs, (a, b, y, Y) => {
      Y = Math.min(Y, 3.004);
      box((a + b) / 2, (y + Y) / 2, -0.069, b - a, Y - y, 0.132, paint);
    });
    for (const u of xs) {
      for (let k of [-1, 1])
        box(u + k * 0.518, (sill + head) / 2, -0.128, 0.087, head - sill + 0.083, 0.144, 0xe8d7bc);
      box(u, sill - 0.034, -0.169, 1.141, 0.077, 0.238, 0xf4e2c9);
      box(u, head + 0.034, -0.133, 1.129, 0.088, 0.118, 0xf4e2c9);
    }
  });
}
function sash(b, x, j, k) {
  const center = (sill + head) * 0.5;
  const col = b.id === 6 ? 0xf7e3ba : frame;
  box(x, 0.607, 0.166, 1.222, 0.191, 0.248, b.stone);
  box(x, 0.662, 0.208, 1.331, 0.082, 0.271, b.stone);
  box(x, 2.506, 0.158, 1.249, 0.17, 0.218, b.stone);
  for (const m of [-1, 1]) box(x + m * 0.486, center, 0.029, 0.071, head - sill, 0.151, col);
  for (const h of [head, sill, center]) box(x, h, 0.046, 1.029, 0.054, 0.122, col);
  if (b.id !== 7) box(x, center, 0.051, 0.031, head - sill, 0.069, col);
  if (b.id === 6) {
    for (const t of [-1, 1]) box(x + 0.16 * t, 1.997, 0.052, 0.019, 0.873, 0.049, col);
    box(x, 1.963, 0.052, 1.006, 0.024, 0.049, col);
  }
  // Separate glass in the return avoids projecting either Hudson mirror
  // onto windows facing Charles and Perry.
  plane(x, center, 0.011, 1.011, head - sill, 0xdfe8e3, 'white', 0, 0, 0, 'vitrine');
  const blind = [0.551, 1.582, 0.026, 0.229, 1.601, 0.847, 0.374][(b.id + 3 * j + k) % 7];
  box(x, head - blind / 2, -0.052, 0.932, blind, 0.021, b.id === 7 ? 0x837766 : 0xc0a389);
  box(x, head - blind, -0.048, 0.959, 0.043, 0.043, frame);
  for (let n = 0; n < Math.floor(blind / 0.083); n++)
    box(x, head - 0.035 - n * 0.083, -0.031, 0.912, 0.012, 0.023, 0xe2c794);
}
function service(id) {
  // The old coal chute, an iron grating and the painted-over delivery
  // entrance fall between the signals and the fire-department connection.
  const u = corner[id] * 1.581,
    color = row[id].cap;
  box(u, 1.392, 0.129, 1.799, 2.784, 0.116, color);
  for (let s of [-1, 1]) {
    const x = u + 0.437 * s;
    box(x, 1.223, 0.196, 0.787, 2.361, 0.047, 0x393531);
    for (let j = 0; j < 5; j++) box(x - 0.298 + 0.15 * j, 1.228, 0.226, 0.144, 2.294, 0.036, color);
    for (let y of [0.262, 1.136, 2.197]) box(x, y, 0.256, 0.789, 0.099, 0.044, metal);
    box(u + s * 0.919, 1.409, 0.184, 0.097, 2.817, 0.236, row[id].stone);
  }
  plane(
    u,
    2.576,
    0.196,
    1.342,
    0.159,
    0xffffed,
    label('delivery' + id, 'RECEIVING     •     ' + (id + 44), null, '#f8deb7', 'Arial', 8),
    0,
    0,
    0,
    'sign',
  );
  const x = corner[id] * -2.73;
  box(x, 1.679, 0.129, 2.939, 1.798, 0.083, 0x222421);
  for (let i = -7; i <= 7; i++) {
    box(x + i * 0.186, 1.68, 0.189, 0.016, 1.783, 0.026, metal);
    for (let k = -4; k <= 4; k++)
      box(x + i * 0.186, 1.68 + k * 0.196, 0.177, 0.171, 0.183, 0.011, (i + k) % 4 ? 0x4d5b61 : 0x414341);
  }
  for (let k = -4; k <= 4; k++) box(x, 1.68 + k * 0.196, 0.213, 2.95, 0.021, 0.032, metal);
  box(x, 0.819, 0.206, 3.049, 0.134, 0.219, row[id].stone);
  if (id === 0 || id === 7) {
    box(x, 2.887, 0.269, 3.321, 0.114, 0.691, metal);
    for (let s of [-1, 1]) line(x + 1.498 * s, 2.881, 0.53, x + 1.496 * s, 3.344, 0.128, 0.016, metal);
  }
}
export function returns(b) {
  const { id } = b,
    s = corner[id];
  if (!s) return;
  group(5 * s, 0, -5.455, s * pi * 0.5, () => {
    const w = 11.167;
    box(0, 2.05, 0.044, w, 4.1, 0.107, b.wall, b.map);
    service(id);
    for (let j = 1; j < 4; j++)
      group(0, floors[j], 0, 0, () => {
        const xs = windows(id, j);
        bands(-w / 2, w / 2, xs, (a, d, y, Y) =>
          box((a + d) / 2, (y + Y) / 2, 0.044, d - a, Y - y, 0.107, b.wall, b.map),
        );
        xs.forEach((u, k) => sash(b, u, j, k));
      });
    box(0, 4.037, 0.079, w, 0.157, 0.201, b.stone);
    box(0, 13.496, 0.08, w, 0.298, 0.348, b.cap);
    if (id === 6 || id === 7) box(0, 7.14, 0.103, w, 0.141, 0.225, b.stone);
    // Leave the uneven brick showing through the old sign painter's ink.
    const ad =
      id === 0
        ? ['O’SHEA’S', 'D R Y   G O O D S']
        : id === 1
          ? ['RUGGIERO', 'BREAD   •   CAKES']
          : id === 6
            ? ['DRUGS', 'S O D A   —   C I G A R S']
            : ['A. AUERBACH', 'WATCHES   •   CLOCKS'];
    for (const [k, word] of ad.entries()) {
      plane(
        s * 2.029,
        9.999 - k * 1.342,
        0.102,
        5.201,
        k ? 0.786 : 1.89,
        0xe9c6a6,
        label(
          'faded' + id + k,
          word,
          null,
          id === 7 || id === 6 ? '#73452c' : '#f5d3a3',
          'Georgia',
          k ? 7 : 3,
        ),
        0,
        0,
        0,
        'sign',
      );
    }
    const u = s * 5.019;
    pole(u, 6.703, 0.171, 0.067, 13.405, metal);
    for (let j = 0; j < 9; j++) pole(u, 0.28 + j * 1.618, 0.169, 0.087, 0.096, metal);
    if (id === 0 || id === 7) {
      for (let k = 0; k < 3; k++) {
        const y = 4.349 + 3.15 * k,
          x = -2.728 * s;
        for (let i = 0; i < 22; i++) box(x - 1.929 + 0.183 * i, y, 0.727, 0.113, 0.058, 1.201, metal);
        for (let h of [0, 0.331, 0.953]) box(x, y + h, 1.293, 4.173, 0.052, 0.048, metal);
        for (let i = -13; i <= 13; i++) box(x + 0.156 * i, y + 0.474, 1.293, 0.026, 0.976, 0.021, metal);
        for (let t of [-1, 1]) {
          line(x + 1.928 * t, y, 1.254, x + 1.928 * t, y - 0.971, 0.079, 0.036, metal);
          box(x + 1.983 * t, y + 0.953, 0.748, 0.028, 0.041, 1.071, metal);
          box(x + s * 1.553 + t * 0.213, y + 1.642, 1.361, 0.027, 3.424, 0.066, metal);
        }
        for (let i = 0; i < 11; i++)
          box(x + s * 1.551, y + 0.131 + i * 0.287, 1.357, 0.482, 0.031, 0.041, metal);
      }
    }
  });
}
