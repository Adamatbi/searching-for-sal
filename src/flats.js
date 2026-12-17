import { flatWashroom } from './homes/washroom.js';
import { galleyDetails, headboard } from './homes/supper.js';
import { second } from './homes/editions.js';
import { box, wall, add, plane, pole, ring, line, group, pi, ball, canvas } from './render.js';
import { brass, iron, cream, label, glow, green } from './block.js';
import { volume } from './reading.js';

const oak = 0xbe8652,
  tin = 0xb4b6b3,
  ink = 0x292527;
const china = 0xf7e4c8,
  blue = 0x1b455e;
const half = pi / 2;
// Each resident has a place to work, a small project below it, and
// somewhere to sit. Angles are measured relative to the window wall.
export const studios = [
  // desk x,z,yaw   equipment x,z,yaw   seating x,z,yaw,scale
  [3.91, -2.01, half, -3.51, -1.34, half, -1.92, -2.15, pi, 0.71],
  [-2.6, -1.125, 0, -4.31, -3.03, half, 2.62, -2.2, -half, 0.92],
  [-2.71, -1.64, 0, -4.19, -3.49, 1.25, 3.26, -1.06, pi, 0.81],
  [-3.97, -2.04, -half, -2.31, -0.88, pi, 3.89, -2.21, -half, 0.86],
  [2.39, -1.59, 0, -4.313, -1.86, half, -2.26, -3.95, 0, 0.86],
  [-2.22, -1.38, 0, -4.43, -2.83, half, 2.66, -3.93, 0, 0.77],
  [3.98, -2.06, half, -4.33, -1.95, half, -2.06, -1.054, pi, 0.83],
  [-1.32, -1.298, 0, -4.36, -2.28, half, 3.93, -2.73, -half, 0.77],
];
export function workroom(id, build) {
  const [x, z, yaw] = studios[id];
  group(x, 0, z, yaw, () => group(2.71, 0, 1.64, 0, build));
}
export function underDesk(id) {
  const [x, z, yaw] = studios[id];
  const [a, b] = [
    [-0.34, 0.05],
    [0.512, -0.14],
    [0.07, -0.183],
    [-0.14, 0.09],
    [0.23, 0.206],
    [0.035, 0.144],
    [-0.17, -0.146],
    [0.12, -0.117],
  ][id];
  return [x + a * Math.cos(yaw) + b * Math.sin(yaw), -z + a * Math.sin(yaw) - b * Math.cos(yaw)];
}
function cup(x, y, z, c) {
  pole(x, y + 0.052, z, 0.046, 0.096, c);
  pole(x, y + 0.102, z, 0.042, 0.004, 0x502c17);
  ring(x + 0.048, y + 0.06, z, 0.029, 0.005, c);
}
function galley(id, s, accent) {
  // Wet services share a wall. The galley faces the living room and the
  // bathroom opens onto the entrance hall alongside the kitchen.
  const edge = [1.57, 1.32, 1.625, 1.745, 1.246, 1.64, 1.52, 1.37][id];
  const len = 4.85 - edge,
    mid = edge + len / 2;
  const z = [-5.694, -5.463, -5.804, -5.481, -5.77, -5.745, -5.6, -5.84][id];
  const d = 7.88 + z;
  const trim = id % 3 === 0 ? 0x8c4d32 : id % 3 === 1 ? 0x3d5247 : 0xc5ad87;
  wall(mid * s, 1.5, z, len, 3, 0.126, 0xd7c4a5);
  wall(edge * s, 1.5, z - 0.293, 0.117, 3, 0.605, 0xb99c76);
  wall(edge * s, 1.5, z - d + 0.23, 0.117, 3, 0.477, 0xb99c76);
  box(edge * s, 2.69, z - d / 2, 0.127, 0.62, d, 0xb99c76);
  for (const a of [0.608, d - 0.469]) box(s * edge, 1.21, z - a, 0.165, 2.42, 0.071, trim);
  plane(mid * s, 0.002, z - d / 2, len, d, china, 'wash', 0, -half);
  // Porcelain washstand, brass taps, towels, mirror and a roll-rim tub.
  group(mid * s, 0, -7.49, 0, () => {
    wall(-s * 0.623, 0.386, 0, 0.763, 0.77, 0.604, trim, 'wood');
    ball(-s * 0.623, 0.794, 0, 0.814, 0.213, 0.623, china);
    ball(-s * 0.623, 0.859, 0.033, 0.693, 0.097, 0.477, 0xccc8bd);
    box(-s * 0.623, 1.618, -0.302, 0.853, 0.917, 0.047, brass);
    plane(-s * 0.623, 1.618, -0.275, 0.779, 0.844, 0x959b9c, 'silvering');
    box(-s * 0.623, 2.169, -0.254, 0.695, 0.08, 0.089, tin);
    box(-s * 0.623, 2.169, -0.199, 0.593, 0.057, 0.038, china, 'white', 0, 0, 0, 'glow');
    for (let i = 0; i < 3; i++)
      add(
        'cushion',
        0.14 * s,
        1.012 + i * 0.08,
        -0.129,
        0.474,
        0.091,
        0.242,
        i === 1 ? accent : china,
        'velvet',
      );
    line(-s * 0.623, 0.862, -0.206, -s * 0.623, 1.059, -0.206, 0.017, tin);
    line(-s * 0.623, 1.059, -0.206, -s * 0.623, 1.059, -0.041, 0.017, tin);
    for (const a of [-1, 1]) pole(-s * 0.623 + a * 0.123, 0.917, -0.201, 0.029, 0.068, tin);
    box(s * 0.141, 0.554, -0.126, 0.435, 0.719, 0.246, china);
    pole(s * 0.141, 0.194, 0.23, 0.172, 0.387, china);
    ball(s * 0.141, 0.426, 0.223, 0.429, 0.177, 0.55, china);
    ring(s * 0.141, 0.496, 0.23, 0.176, 0.033, cream, half);
  });
  const tubX = (4.85 - 0.51) * s;
  flatWashroom((mid - 0.623) * s, tubX, s, accent, second[id]);
  // Exposed copper riser and ceramic cross handles above the bath.
  line(tubX, 0.47, -7.77, tubX, 2.211, -7.77, 0.014, tin);
  line(tubX, 2.211, -7.77, tubX, 2.211, -7.458, 0.014, tin);
  add('cap', tubX, 2.166, -7.431, 0.19, 0.088, 0.19, tin, 'white', -0.301);
  for (const a of [-1, 1]) {
    line(tubX + s * a * 0.161, 0.717, -7.83, tubX + s * a * 0.161, 0.717, -7.689, 0.023, tin);
    for (let j = 0; j < 2; j++)
      box(tubX + s * a * 0.161, 0.717, -7.668, j ? 0.016 : 0.092, j ? 0.092 : 0.016, 0.032, china);
    ball(tubX + s * a * 0.161, 0.717, -7.648, 0.021, 0.021, 0.022, a < 0 ? 0x9a3429 : blue);
  }
  line(tubX, 0.59, -7.764, tubX, 0.59, -7.549, 0.024, tin);
  wall(tubX, 0.212, z - d / 2, 0.929, 0.423, d - 0.277, china);
  box(tubX, 0.423, z - d / 2, 0.742, 0.009, d - 0.42, 0xaab6b0);
  for (let k = 0; k < 9; k++) {
    const u = 0.187 + k * 0.059;
    add('drape', tubX - s * 0.454, 1.433, z - u, 0.19, 1.965, 0.102, accent, 'velvet', 0, half);
    ring(tubX - s * 0.454, 2.421, z - u, 0.044, 0.006, tin, 0, 0);
  }
  line(tubX - s * 0.454, 2.44, z, tubX - s * 0.454, 2.44, -7.87, 0.023, brass);
  for (let k = 0; k < 3; k++) {
    const h = 0.166 + 0.072 * Math.cos(k * 5);
    pole(tubX + 0.219 * s, 0.431 + h / 2, z - 0.278 - k * 0.132, 0.048, h, [green, blue, 0xac6642][k]);
    pole(tubX + 0.219 * s, 0.448 + h, z - 0.278 - k * 0.132, 0.024, 0.034, china);
  }
  ball(mid * s, 2.836, z - d / 2, 0.389, 0.22, 0.389, cream, 'white', 'glow');
  const c = trim;
  const fridge = (4.85 - 0.343) * s;
  wall(fridge, 0.971, z + 0.417, 0.642, 1.94, 0.664, c);
  for (const [y, h] of [
    [0.684, 1.26],
    [1.638, 0.59],
  ]) {
    add('cushion', fridge, y, z + 0.752, 0.642, h, 0.098, china);
    box(fridge - s * 0.219, y + 0.053, z + 0.826, 0.028, h * 0.436, 0.037, tin);
  }
  for (let j = 0; j < 3; j++) {
    const x = fridge + 0.081 * s * j,
      y = 1.734 - 0.138 * j;
    plane(x, y, z + 0.808, 0.096, 0.115, cream, 'print' + ((id + 2 * j) % 8), 0, 0, (j - 1) * 0.109, 'sign');
    ball(x, y + 0.041, z + 0.81, 0.023, 0.024, 0.018, accent);
  }
  const g = (len - 0.719) / 4;
  galleyDetails(id, s, edge, z, g);
  headboard(id, second[id], accent);
  for (let j = 0; j < 4; j++) {
    const x = s * (edge + (j + 0.5) * g);
    wall(x, 0.452, z + 0.398, g - 0.012, 0.894, 0.608, c, 'wood');
    if (j === 1) {
      box(x, 0.468, z + 0.726, g, 0.729, 0.049, iron);
      box(x, 0.419, z + 0.755, g - 0.108, 0.419, 0.021, ink);
      box(x, 0.692, z + 0.792, g - 0.046, 0.028, 0.042, tin);
      for (let k = -1; k <= 1; k++) ball(x + 0.123 * k, 0.784, z + 0.763, 0.053, 0.051, 0.043, tin);
    } else {
      box(x, 0.45, z + 0.719, g - 0.054, 0.751, 0.04, c);
      box(x, 0.755, z + 0.756, 0.17, 0.018, 0.026, brass);
    }
    box(x, 0.913, z + 0.399, g, 0.067, 0.688, china, 'stone');
    if (j === 1) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          pole(x + a * g * 0.244, 0.957, z + 0.401 + b * 0.14, g * 0.191, 0.014, iron);
          ring(x + a * g * 0.244, 0.965, z + 0.401 + b * 0.14, g * 0.127, 0.006, tin, half);
        }
      pole(x + g * 0.244, 0.995, z + 0.541, 0.128, 0.061, iron);
      box(x + g * 0.244, 0.999, z + 0.741, 0.033, 0.029, 0.219, oak);
    }
    if (j === 2) {
      box(x, 0.957, z + 0.405, g * 0.887, 0.019, 0.361, tin);
      box(x, 0.967, z + 0.405, g * 0.813, 0.01, 0.303, 0x585d60);
      line(x, 0.951, z + 0.157, x, 1.218, z + 0.157, 0.016, tin);
      line(x, 1.218, z + 0.157, x, 1.218, z + 0.364, 0.016, tin);
      line(x, 1.218, z + 0.364, x, 1.163, z + 0.364, 0.016, tin);
    }
    if (j === 0) cup(x, 0.946, z + 0.426, accent);
    if (j === 3) {
      box(x, 0.963, z + 0.413, g * 0.804, 0.044, 0.371, oak, 'wood', 0.044);
      for (let k = 0; k < 3; k++)
        ball(
          x + 0.093 * (k - 1),
          1.047,
          z + 0.39 + 0.067 * Math.cos(k * 3),
          0.119,
          0.121,
          0.102,
          id % 2 ? 0xc6a43e : 0xab3924,
        );
    }
    if (j % 2 || id % 2) {
      box(x, 1.948, z + 0.228, g - 0.014, 0.696, 0.336, c);
      box(x, 1.95, z + 0.408, g - 0.055, 0.611, 0.037, c, 'wood');
      ball(x + 0.147, 1.703, z + 0.431, 0.038, 0.038, 0.033, brass);
    } else
      for (let row = 0; row < 2; row++) {
        const y = 1.656 + row * 0.342;
        box(x, y, z + 0.216, g, 0.034, 0.273, oak, 'wood');
        for (let k = -1; k <= 1; k++) {
          const h = 0.159 + 0.067 * Math.cos(id + k);
          pole(x + k * 0.145, y + h / 2 + 0.017, z + 0.215, 0.061, h, [blue, 0xc26934, green][k + 1]);
          pole(x + k * 0.145, y + h + 0.028, z + 0.215, 0.062, 0.021, tin);
        }
      }
  }
}
function newel(x, z, id) {
  wall(x, 0.279, z, 0.494, 0.553, 0.546, oak, 'wood');
  for (let k = 0; k < 4; k++) {
    const y = 0.084 + 0.129 * k;
    box(x, y, z + 0.281, 0.457, 0.113, 0.028, 0xa16c42, 'wood');
    ball(x, y, z + 0.311, 0.04, 0.04, 0.027, brass);
  }
  pole(x, 0.711, z, 0.018, 0.322, brass);
  add('cap', x, 0.902, z, 0.356, 0.246, 0.356, id % 3 ? china : green);
  ball(x, 0.784, z, 0.094, 0.081, 0.094, cream, 'white', 'glow');
  glow(x, 0.771, z, 0.431);
}
export function flat(id, accent, plaster) {
  if (!id)
    canvas('silvering', 384, 448, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h);
      ['#909998', '#eee2cb', '#b9c6c6', '#f4ede2', '#99948b'].forEach((v, j) => g.addColorStop(j / 4, v));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 17; k++) {
        c.fillStyle = '#fff2de22';
        c.fillRect(0, k * 26, w, 1);
      }
    });
  if (!id)
    canvas('wash', 512, 416, (c, w, h) => {
      c.fillStyle = '#d2c6a7';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 13; j++) {
          c.fillStyle = (i + j) % 2 ? '#5e766d' : '#ebe3d8';
          c.fillRect(i * 32, j * 32, 31, 31);
        }
    });
  const s = id % 2 ? -1 : 1;
  galley(id, s, accent);
  // Each bed has its own relationship to the living space. Full walls
  // have hall entrances, the slatted screens can be approached on both sides.
  const x = -s * 3.058;
  const w = [3.67, 2.626, 2.9, 3.746, 2.74, 3.312, 3.521, 2.851][id];
  if ([0, 3, 5, 6].includes(id)) {
    wall(-s * (4.84 - w / 2), 1.493, -4.737, w, 2.986, 0.13, plaster);
    if (id === 0) {
      box(x, 1.591, -4.647, 2.649, 1.61, 0.105, ink);
      plane(x, 1.594, -4.589, 2.544, 1.501, china, 'white', 0, 0, 0, 'cinema');
      for (const k of [-1, 1])
        add('drape', x + k * 1.431, 1.43, -4.533, 0.396, 2.85, 0.342, accent, 'velvet');
    } else {
      box(x, 1.681, -4.654, 1.183, 1.456, 0.059, oak, 'wood');
      plane(x, 1.681, -4.621, 1.06, 1.341, cream, 'print' + id, 0, 0, 0, 'sign');
    }
  } else if (id === 1 || id === 7) {
    for (let k = 0; k < 15; k++)
      wall(-s * (4.831 - k * 0.176), 1.436, -4.773, 0.073, 2.872, 0.14, oak, 'wood');
    box(-s * 3.559, 2.866, -4.773, 2.679, 0.116, 0.178, oak, 'wood');
  } else {
    wall(x, 0.514, -4.811, 2.564, 1.023, 0.296, oak, 'wood');
    for (let k = 0; k < 19; k++)
      volume(
        108 + (id === 4 ? 19 : 0) + k,
        x - 0.978 + 0.106 * k,
        1.026,
        -4.667,
        0.101,
        0.254 + 0.05 * Math.sin(k),
        0.22,
      );
  }
  newel(-s * 1.633, -7.037, id);
  const a = id % 4 === 2 || id === 4;
  if (a || id === 5 || id === 0) {
    // Paint stool, draped cutting table, piano bench or projector reels.
    const [, , , ex, ez, ey] = studios[id];
    group(ex, 0, ez, ey, () => {
      if (id === 0) {
        for (let k = 0; k < 8; k++) pole(-0.22, 0.033 + k * 0.066, 0.658, 0.239, 0.065, k % 2 ? tin : iron);
        return;
      }
      if (id === 4) {
        wall(0, 0.796, 1.319, 1.994, 0.084, 0.709, oak, 'wood');
        for (let k of [-1, 1]) wall(k * 0.894, 0.388, 1.319, 0.129, 0.778, 0.676, oak, 'wood');
        plane(-0.16, 0.843, 1.319, 1.469, 0.659, china, 'woven4', 0, -half);
        for (let k = 0; k < 4; k++) {
          add(
            'pole',
            0.28,
            0.903,
            1.077 + k * 0.134,
            0.116,
            0.81,
            0.116,
            [accent, green, china, blue][k],
            'velvet',
            0,
            0,
            half,
          );
        }
        return;
      }
      const width = id === 5 ? 0.866 : 0.458;
      for (const k of [-1, 1])
        for (const p of [-1, 1])
          line(k * width * 0.427, 0, 0.881 + p * 0.2, k * width * 0.376, 0.49, 0.881 + p * 0.16, 0.028, oak);
      add('cushion', 0, 0.528, 0.881, width, 0.106, 0.437, accent, 'velvet');
      // A stool is empty between its legs at mouse scale.
      for (const k of [-1, 1])
        for (const p of [-1, 1])
          wall(k * width * 0.403, 0.251, 0.881 + p * 0.18, 0.048, 0.49, 0.047, oak, 'wood');
      wall(0, 0.49, 0.881, width, 0.048, 0.392, oak, 'wood');
    });
  }
}
