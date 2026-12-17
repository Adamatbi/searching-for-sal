import { baysFor, divisions, roofRun } from './addresses.js';
import { add, box, line, plane, solid, group, pi, ring, ball, pole } from './render.js';

// Bits identify the windows with summer air conditioners still in place.
// Never put one in the way of a fire escape landing.
const units = [
  [4, 0, 1],
  [4, 1, 0],
  [1, 0, 4],
  [8, 1, 4],
  [4, 2, 0],
  [0, 8, 0],
  [8, 0, 1],
  [1, 0, 2],
];
const brass = 0xb38851,
  coal = 0x302e2c;
function airConditioner(id) {
  const enamel = [0xede0bd, 0xbbbcb4, 0xe8e8dc, 0xd3c9b6][id % 4];
  const w = 0.762;
  // Galvanized case, side vents and a pair of street brackets bolted
  // to the stone. The room end projects just past the window stool.
  box(0, 0.679, 0.096, w, 0.4, 0.677, 0xa4a29b);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) box(s * 0.382, 0.692, 0.185 + 0.025 * j, 0.004, 0.213, 0.013, 0x444744);
    line(0.276 * s, 0.221, 0.028, 0.276 * s, 0.479, 0.381, 0.014, coal);
    box(0.276 * s, 0.472, 0.251, 0.038, 0.013, 0.397, coal);
    const x = 0.511 * s;
    box(x, 0.682, 0, 0.261, 0.413, 0.034, 0x817a69);
    for (let k = -5; k <= 5; k++) {
      box(x + k * 0.022, 0.685, -0.015, 0.009, 0.39, 0.036, 0xc2b9a2);
    }
    for (const a of [-1, 1]) box(x, 0.683 + a * 0.19, -0.025, 0.279, 0.026, 0.04, enamel);
  }
  box(0, 0.688, 0.438, 0.69, 0.334, 0.015, coal);
  for (let k = -7; k <= 7; k++)
    box(0, 0.686 + k * 0.022, 0.451, 0.713, 0.009, 0.021, 0xbcb8aa, 'white', 0, -0.25);
  box(0, 0.68, -0.243, w + 0.013, 0.405, 0.076, enamel);
  box(0, 0.686, -0.284, 0.711, 0.327, 0.013, 0x514f46);
  for (let k = 0; k < 10; k++) {
    box(0.071, 0.543 + 0.018 * k, -0.296, 0.551, 0.01, 0.013, enamel);
  }
  for (let k = 0; k < 5; k++) box(0, 0.744 + 0.02 * k, -0.3, 0.695, 0.009, 0.027, enamel, 'white', 0, 0.37);
  for (const x of [-0.203, 0.068]) box(x, 0.784, -0.301, 0.008, 0.104, 0.024, enamel);
  box(-0.286, 0.625, -0.296, 0.138, 0.193, 0.019, 0xb7ad96);
  for (let k = 0; k < 2; k++) {
    const y = 0.582 + 0.085 * k;
    ring(-0.285, y, -0.31, 0.034, 0.002, coal);
    add('pole', -0.285, y, -0.321, 0.054, 0.033, 0.054, enamel, 'white', pi / 2);
    box(-0.285, y, -0.339, 0.01, 0.045, 0.003, coal, 'white', 0, 0, 0.77 - k * 1.61);
  }
  box(0.247, 0.564, -0.304, 0.091, 0.021, 0.005, 0x50493b);
  box(0.27, 0.564, -0.308, 0.036, 0.008, 0.002, 0xa6945d);
  // Duplex outlet and a loop of cloth covered flex passing under the stool.
  box(-0.464, 0.242, -0.149, 0.087, 0.122, 0.029, 0xd3c6ae);
  for (const y of [0.216, 0.269]) {
    ball(-0.464, y, -0.164, 0.051, 0.047, 0.007, enamel);
    for (const s of [-1, 1]) box(-0.464 + 0.009 * s, y, -0.169, 0.004, 0.012, 0.004, coal);
  }
  box(-0.464, 0.216, -0.187, 0.055, 0.039, 0.049, 0x5b5243);
  const cable = [
    [-0.326, 0.52, -0.276],
    [-0.33, 0.489, -0.38],
    [-0.344, 0.419, -0.4],
    [-0.359, 0.25, -0.354],
    [-0.383, 0.133, -0.303],
    [-0.416, 0.095, -0.266],
    [-0.457, 0.092, -0.234],
    [-0.475, 0.147, -0.219],
    [-0.464, 0.216, -0.204],
  ];
  for (let j = 1; j < cable.length; j++) line(...cable[j - 1], ...cable[j], 0.006, 0x423c35);
  solid(0, 0.681, -0.17, 0.775, 0.411, 0.329);
}
const dressing = [
  ['curtain', 'roman', 'roller', 'bare', 'blind', 'linen', 'curtain', 'roller'],
  ['linen', 'blind', 'roman', 'bare', 'blind', 'roller', 'bare', 'linen'],
  ['bare', 'roller', 'linen', 'blind', 'roman', 'bare', 'curtain', 'roman'],
];
function hangings(key, tint, k, id) {
  const light = key === 'linen';
  if (key === 'curtain' || light) {
    for (const s of [-1, 1]) {
      const x = s * (0.707 + (k % 2 === 0 ? 0.033 : 0));
      add(
        'drape',
        x,
        light ? 1.499 : 1.431,
        -0.478,
        light ? 0.278 : 0.392,
        light ? 2.32 : 2.58,
        0.46,
        light ? 0xf6e0be : tint,
        'velvet',
      );
      for (let j = -2; j <= 2; j++) ring(x + 0.057 * j, 2.735, -0.478, 0.041, 0.006, brass, 0, pi / 2);
      ball(s * 0.909, 2.735, -0.478, 0.089, 0.062, 0.062, brass);
      box(s * 0.822, 2.73, -0.298, 0.023, 0.034, 0.37, brass);
    }
    line(-0.926, 2.735, -0.478, 0.926, 2.735, -0.478, 0.019, coal);
  } else if (key !== 'bare') {
    const slats = key === 'blind',
      roll = key === 'roller';
    const count = 4 + ((id * 6 + 9 * k) % 17),
      height = count * 0.031;
    const col = slats ? (id % 2 ? 0xe4d9bf : 0x957258) : roll ? 0xf2ddac : tint;
    box(0, 2.566, -0.242, 1.406, 0.075, 0.092, col);
    if (roll) {
      box(0, 2.519 - height * 0.5, -0.223, 1.247, height, 0.009, col, 'velvet');
      box(0, 2.509 - height, -0.223, 1.269, 0.025, 0.02, 0x967457);
      line(0, 2.5 - height, -0.223, 0, 2.383 - height, -0.223, 0.004, brass);
      ring(0, 2.359 - height, -0.223, 0.023, 0.004, brass);
    } else if (slats) {
      for (let j = 0; j < count; j++)
        box(0, 2.5 - j * 0.031, -0.225, 1.241, 0.008, 0.049, col, 'white', 0, 0.53);
      box(0, 2.5 - height, -0.225, 1.242, 0.031, 0.046, col);
      for (let x of [-0.465, 0.465]) box(x, 2.503 - height * 0.5, -0.25, 0.016, height + 0.052, 0.009, col);
    } else {
      for (let j = 0; j < 3 + Math.floor(count / 6); j++) {
        box(0, 2.52 - 0.074 * j, -0.215 + j * 0.011, 1.264, 0.131, 0.024, col, 'velvet', 0, -0.13);
        line(
          -0.632,
          2.46 - 0.074 * j,
          -0.212 + j * 0.011,
          0.632,
          2.46 - 0.074 * j,
          -0.212 + j * 0.011,
          0.015,
          col,
        );
      }
    }
    const y = 1.747 - (k % 2) * 0.254;
    line(0.6, 2.55, -0.244, 0.595, y, -0.252, 0.0035, 0xb2a993);
    add('cap', 0.595, y, -0.252, 0.026, 0.063, 0.026, brass);
  }
}
export function apartmentWindows(id, level, accent) {
  const color = [0xf1e4ca, 0xc3b299, 0xf8ebd5, 0xf2e7d6, 0xf3dec0, 0x584436, 0xf5e8d7, 0xe1d6bd][
    (id + level - 1) % 8
  ];
  const style = dressing[level - 1][id];
  const openings = baysFor(id, level),
    attic = level === 3 && roofRun(id);
  // Stepped baseboard, quarter-round and a thin picture rail.
  for (const [y, h, d] of [
    [0.09, 0.18, 0.046],
    [0.027, 0.052, 0.076],
    [0.163, 0.032, 0.06],
    [0.186, 0.012, 0.037],
    [2.91, 0.104, 0.097],
    [2.842, 0.033, 0.062],
  ])
    if (!attic || y < 2) {
      box(0, y, -0.129 - d / 2, 9.77, h, d, color);
      if (y < 1) solid(0, y, -0.129 - d / 2, 9.77, h, d);
    }

  for (const [k, x] of openings.entries())
    group(x, 0, 0, 0, () => {
      const ac = !!(units[id][level - 1] & (1 << k));
      const bottom = ac ? 0.882 : 0.441,
        center = 1.48;
      const [upper, lower] = divisions(id, level, k);
      const top = 2.52;
      for (const s of [-1, 1]) {
        box(s * 0.66, center, 0.018, 0.083, 2.128, 0.237, coal);
        box(s * 0.654, center, -0.076, 0.076, 2.064, 0.084, color);
        box(s * 0.696, center, -0.167, 0.097, 2.216, 0.098, color);
        box(s * 0.725, center, -0.217, 0.028, 2.246, 0.038, color);
        box(s * 0.662, center, -0.212, 0.024, 2.139, 0.019, color);
      }
      box(0, 2.563, -0.16, 1.468, 0.109, 0.126, color);
      box(0, 2.625, -0.184, 1.532, 0.032, 0.139, color);
      box(0, 0.379, -0.164, 1.384, 0.102, 0.091, color);
      box(0, 0.432, -0.13, 1.521, 0.058, 0.458, color);
      box(0, 0.458, -0.345, 1.534, 0.027, 0.039, color);
      solid(0, 0.424, -0.221, 1.531, 0.098, 0.286);
      // Double-hung sash slides up behind the meeting rail to accept the unit.
      for (const [y, h] of [
        [top, 0.057],
        [center, 0.063],
        [bottom + 0.032, 0.062],
      ]) {
        box(0, y, 0.054, 1.266, h, 0.064, coal);
        box(0, y, -0.045, 1.268, h, 0.106, color);
      }
      const dy = top - bottom;
      plane(0, bottom + dy * 0.5, 0, 1.278, dy, 0xffffff, 'white', pi, 0, 0, 'frontage');
      for (const [n, y, Y] of [
        [lower, bottom, center],
        [upper, center, top],
      ]) {
        for (const u of n === 6 ? [-0.205, 0.205] : n === 2 ? [0] : [])
          box(u, (y + Y) * 0.5, 0.018, 0.026, Y - y, 0.074, color);
        if (n === 6) box(0, (y + Y) * 0.5, 0.022, 1.264, 0.031, 0.076, color);
      }
      if (ac) {
        box(0, 1.911, -0.065, 1.248, 0.054, 0.076, color);
        airConditioner(id);
      } else {
        box(0, 1.522, -0.066, 0.082, 0.022, 0.04, brass);
        box(0.029, 1.541, -0.063, 0.086, 0.018, 0.023, brass, 'white', 0.259);
      }
      for (const s of [-1, 1]) {
        box(0.416 * s, bottom + 0.073, -0.108, 0.092, 0.018, 0.042, brass);
        box(0.416 * s, bottom + 0.08, -0.13, 0.098, 0.018, 0.006, brass);
      }
      if (!attic) hangings(style, accent, k, id);
    });
}
