import { box, wall, solid, add, plane, pole, ring, line, group, point, pi, ball } from './render.js';
import { brass, iron, cream, label, glow, steam } from './block.js';

import { neighbors } from './neighbors.js';
export const crossingsAt = [-27.6, 21.7];
export const center = 5.65;
const safety = 0xd75a19,
  aluminum = 0x9e9a91,
  dark = 0x28292b;
function crosstown(lane) {
  const sign = Math.sign(lane);
  for (const side of [-1, 1]) {
    for (const j of [-1, 1]) {
      // End the cross-street sidewalk at the actual lot line. A flag
      // extending into the block roofs over dig sites and covers the
      // lowered tactile ramps, even though collision is clear below.
      if (j === sign)
        box(center + side * 26.78, -0.107, lane + j * 5.755, 44.21, 0.195, 4.273, 0xab9a87, 'stone');
      else {
        box(center + side * 39.55, -0.107, lane + j * 5.755, 18.67, 0.195, 4.273, 0xab9a87, 'stone');
        box(center + side * 19.904, -0.107, lane + j * 4.187, 20.623, 0.195, 1.144, 0xab9a87, 'stone');
      }
      box(center + side * 26.785, -0.057, lane + j * 3.677, 44.23, 0.098, 0.193, 0x93816e, 'stone');
      box(center + side * 26.73, -0.134, lane + j * 3.427, 43.26, 0.006, 0.108, 0xdac9a0);
    }
    for (let k = -2; k <= 2; k++)
      box(center + side * 7.52, -0.128, lane + k * 1.13, 2.19, 0.01, 0.582, cream);
  }
  box(center, -0.239, lane, 112.5, 0.2, 7.26, 0x958379, 'road', 0, 0, 0, 'ground');
  box(center, -0.118, lane - sign * 3.36, 7.87, 0.006, 0.186, cream);
  neighbors(center, lane);
}

// Two ends of an on-location shoot. The concrete water-main enclosure
// predates the production. Steel cases, cables and work lights at base camp.
function barricade(a, b, y, z, colour, n, film) {
  const width = (b - a) / n;
  for (let k = 0; k < n; k++) {
    if (film && a < 0 && k === 1) continue;
    const x = a + (k + 0.5) * width;
    group(x, y, z, film ? pi : 0, () => {
      const paint = film ? 0x213b46 : k % 2 ? 0xd5cdc1 : colour;
      wall(0, 0.127, 0, width, 0.264, 0.522, paint, 'stone');
      wall(0, 0.517, 0, width - 0.01, 0.526, 0.256, paint, 'stone');
      for (const s of [-1, 1]) {
        box(0, 0.299, s * 0.161, width - 0.011, 0.273, 0.123, paint, 'stone', 0, -s * 0.48);
        box(s * (width / 2 - 0.128), 0.613, 0.135, 0.114, 0.113, 0.012, cream);
        box(s * (width / 2 - 0.128), 0.606, 0.145, 0.076, 0.061, 0.004, film ? 0xabcbea : 0xf1841a);
        box(s * 0.273, 0.749, 0, 0.119, 0.07, 0.293, iron);
      }
      if (!film) {
        if (k % 2 === 0) {
          pole(0, 0.828, 0, 0.052, 0.122, iron);
          ball(0, 0.937, 0, 0.142, 0.131, 0.142, 0xffa724, 'white', 'glow');
          glow(0, 0.922, 0.07, 0.314);
        }
        for (let j = -2; j < 3; j++)
          box(j * 0.201, 0.556, 0.134, 0.117, 0.259, 0.009, cream, 'white', 0, 0, -0.451);
      } else if (k % 2 === 1) {
        plane(
          0,
          0.554,
          0.134,
          1.17,
          0.139,
          cream,
          label('unit', 'HUDSON    •    LOCATION UNIT', null, cream, 'Arial', 8),
          0,
          0,
          0,
          'sign',
        );
      }
    });
  }
}
function signboard(x, y, z, title, film) {
  group(x, y, z, film ? pi : 0, () => {
    for (let s of [-1, 1]) box(s * 0.52, 0.722, 0, 0.042, 1.45, 0.045, aluminum);
    box(0, 1.253, 0, 1.631, 0.688, 0.047, iron);
    plane(
      0,
      1.253,
      0.026,
      1.594,
      0.652,
      cream,
      label('closure' + film, title, film ? '#233742' : '#e2791c', film ? cream : '#241915', 'Arial', 2.47),
      0,
      0,
      0,
      'sign',
    );
    for (let s of [-1, 1])
      for (let t of [-1, 1]) ball(s * 0.742, 1.253 + t * 0.285, 0.028, 0.016, 0.016, 0.009, aluminum);
  });
}
function worksite() {
  for (let j = -1; j <= 1; j++) {
    const x = 2.43 + j * 0.68;
    add('pole', x, 0.217, -24.375, 0.595, 2.33, 0.595, 0xa04e2c, 'white', pi / 2);
    for (let k = 0; k < 3; k++) ring(x, 0.217, -23.205 - k * 0.861, 0.308, 0.028, iron);
    add('pole', x, 0.217, -23.193, 0.542, 0.012, 0.542, 0x171413, 'white', pi / 2);
  }
  for (const x of [-2.14, 11.97]) {
    pole(x, 0.997, -23.422, 0.228, 2.129, safety);
    for (let k = 0; k < 5; k++) pole(x, 0.133 + k * 0.421, -23.422, 0.235, 0.171, cream);
    pole(x, 2.085, -23.422, 0.254, 0.077, iron);
    pole(x, 2.118, -23.422, 0.206, 0.024, dark);
    steam.push([point(x, 2.116, -23.422), 1.55]);
  }
  for (let j = 0; j < 7; j++) {
    const x = 4.4 + j * 1.19;
    add('cap', x, 0.234, -23.803, 0.391, 0.677, 0.391, safety);
    pole(x, 0.223, -23.803, 0.173, 0.115, cream);
    box(x, -0.052, -23.803, 0.482, 0.1, 0.482, dark);
  }
  signboard(8.171, -0.12, -22.65, 'WATER MAIN WORK|ROAD CLOSED', false);
}
function cases(x, y, z, n) {
  for (let k = 0; k < n; k++) {
    group(x, y + 0.463 * k, z, pi, () => {
      wall(0, 0.231, 0, 0.965, 0.462, 0.61, k === 2 ? 0x522b27 : 0x23282b);
      for (const h of [0.014, 0.315, 0.447]) {
        box(0, h, 0, 0.979, 0.024, 0.637, aluminum);
        for (const s of [-1, 1]) box(s * 0.463, h, 0, 0.053, 0.042, 0.658, iron);
      }
      for (const s of [-1, 1]) {
        box(s * 0.373, 0.314, 0.323, 0.074, 0.126, 0.02, aluminum);
        box(s * 0.373, 0.314, 0.339, 0.031, 0.054, 0.023, dark);
      }
      plane(
        0,
        0.186,
        0.308,
        0.473,
        0.178,
        cream,
        label(
          'case' + k,
          ['C • 05  /  PRIME SET', 'B • 02  /  BATTERIES', 'A • 11  /  CAMERA'][k],
          '#16191a',
          cream,
          'Arial',
          4,
        ),
        0,
        0,
        0,
        'sign',
      );
    });
  }
}
function shoot() {
  signboard(5.598, -0.12, 16.685, 'QUIET  •  ROLLING|NIGHT FARE', true);
  cases(13.577, 0, 15.982, 3);
  cases(12.462, 0, 15.956, 1);
  cases(12.497, 0, 15.224, 1);
  // Script supervisor's slate on top of a case.
  group(12.48, 0.461, 15.286, pi + 0.14, () => {
    box(0, 0.016, 0, 0.39, 0.026, 0.286, iron);
    plane(
      0,
      0.03,
      0,
      0.368,
      0.218,
      cream,
      label(
        'scene37',
        'NIGHT FARE    ROLL A112    16 MM|SCENE 37B      TAKE 6|DIR. K. OSEI   CAM. R. LUND   10 / 29 / 26',
        '#151617',
        cream,
        'hand:script supervisor:chalk',
        1.75,
      ),
      0,
      -pi / 2,
      0,
      'sign',
    );
    for (let j = 0; j < 10; j++)
      box(-0.172 + j * 0.038, 0.031, -0.121, 0.033, 0.014, 0.034, j % 2 ? cream : dark, 'white', 0.21);
  });
  for (const x of [-2.52, 11.354]) {
    group(x, 0, 15.633, x > 0 ? pi - 0.548 : pi + 0.774, () => {
      pole(0, 1.38, 0, 0.037, 2.762, aluminum);
      solid(0, 1.38, 0, 0.074, 2.76, 0.074);
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * pi) / 3;
        line(0, 0.722, 0, 0.479 * Math.sin(a), 0.023, 0.479 * Math.cos(a), 0.026, iron);
      }
      for (let y of [0.72, 1.662, 2.208]) pole(0, y, 0, 0.057, 0.09, iron);
      add('pole', 0, 2.767, 0, 0.544, 0.713, 0.544, 0x292d31, 'white', pi / 2 + 0.234);
      for (const s of [-1, 1]) box(s * 0.293, 2.608, 0, 0.031, 0.451, 0.06, aluminum);
      add('pole', 0, 2.695, 0.347, 0.407, 0.021, 0.407, 0xffe2b2, 'white', pi / 2 + 0.234, 0, 0, 'glow');
      for (let s of [-1, 1]) box(s * 0.32, 2.659, 0.421, 0.042, 0.489, 0.323, dark, 'white', s * 0.47, 0.198);
      glow(0, 2.681, 0.419, 0.71);
      for (let k = 0; k < 8; k++) ring(0.245, 0.011 + 0.016 * k, 0, 0.168, 0.009, iron, pi / 2);
    });
  }
}
export function ends() {
  box(center, -7.5, 0, 142, 0.5, 68, 0x383634, 'road');
  for (const [i, lane] of crossingsAt.entries()) {
    crosstown(lane);
    const z = i ? 16.745 : -22.711;
    // The crew levelled the barrier with timber cribbing at the four
    // curb cuts. The lower toe spans the full dip, including the lip.
    for (const x of [0.875, 10.425]) wall(x, -0.064, z, 1.57, 0.124, 0.516, 0x68482f, 'wood');
    // Continuous, visible feet across the pavement and the lower road bed.
    barricade(-4.079, 1.66, 0, z, safety, 3, !!i);
    barricade(1.66, 9.64, -0.12, z, safety, 4, !!i);
    barricade(9.64, 15.439, 0, z, safety, 3, !!i);
  }
  worksite();
  shoot();
}
