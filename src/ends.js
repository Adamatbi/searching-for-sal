import { box, wall, solid, add, plane, pole, ring, line, group, point, pi, ball } from './render.js';
import { brass, iron, cream, label, glow, steam } from './block.js';

// Both side streets run continuously underneath the rail viaducts. Cars
// descend below street level there, out of view before the loop turns.
export const crossingsAt = [-27.6, 21.7];
export const center = 5.65;
export const dip = (x) => Math.max(0, Math.abs(x) - 24) * 0.124;
const safety = 0xd75a19,
  aluminum = 0x9e9a91,
  dark = 0x28292b;
function crosstown(lane) {
  const sign = Math.sign(lane);
  for (const side of [-1, 1]) {
    const x = center + side * 28;
    // Bridge abutments and flanged girders above a sloping road.
    for (const j of [-1, 1]) {
      box(center + side * 46, 1.05, lane + j * 5.965, 48, 8.4, 4.68, 0x706354, 'brick');
      box(x, 7.83, lane + j * 9.4, 11, 15.96, 11.99, 0xb3967d, 'white', 0, 0, 0, 'city');
      box(center + side * 14, 0.024, lane + j * 3.67, 20, 0.282, 0.25, 0x807564, 'stone');
      for (const y of [3.66, 4.92]) box(x, y, lane + j * 4.17, 9, 0.2, 11, 0x494542);
      for (let k = 0; k < 9; k++) box(x - 4 + 0.997 * k, 4.25, lane + j * 3.54, 0.153, 1.39, 8, 0x42403f);
    }
    box(x, 4.29, lane, 8.86, 1.16, 11.77, 0x4f514b);
    for (let i = 0; i < 4; i++) {
      const y = 3.29 - i * 0.38;
      box(center + side * (25 + i * 4), (y + 3.43) / 2, lane, 0.18, 3.43 - y, 0.752, iron);
      box(center + side * (25 + i * 4), y, lane, 0.352, 0.082, 1.6, 0xffdb82, 'white', 0, 0, 0, 'glow');
    }
    for (const j of [-1, 1]) {
      box(center + side * 14.51, -0.046, lane + j * 4.3, 18.99, 0.095, 1.42, 0xab9a87, 'stone');
      box(center + side * 14.5, -0.11, lane + j * 3.317, 18.9, 0.006, 0.116, 0xdac9a0);
      for (let k = -2; k <= 2; k++)
        box(center + side * 7.52, -0.11, lane + k * 1.13, 2.19, 0.01, 0.582, cream);
    }
    box(
      center + side * 44.5,
      -0.241 - dip(44.5),
      lane,
      41.316,
      0.2,
      7.23,
      0x605851,
      'road',
      0,
      0,
      -side * Math.atan(0.124),
    );
    // Side walls extend well beyond the perspective of any apartment window.
    for (const edge of [-1, 1]) box(center + side * 49, 1, lane + edge * 3.73, 49.9, 16, 0.32, dark);
    box(center + side * 49, 3.55, lane, 48.9, 0.24, 7.76, iron);
  }
  box(center, -0.239, lane, 48, 0.2, 7.26, 0xa4978e, 'road', 0, 0, 0, 'ground');
  box(center, -0.118, lane - sign * 3.36, 7.87, 0.006, 0.186, cream);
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
        'NIGHT FARE   /   16 MM|SCENE 37B     TAKE 6|SAL LEAVES THE METER ON',
        '#151617',
        cream,
        'Arial',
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
    // Continuous, visible feet across the pavement and the lower road bed.
    barricade(-4.079, 1.66, 0, z, safety, 3, !!i);
    barricade(1.66, 9.64, -0.12, z, safety, 4, !!i);
    barricade(9.64, 15.439, 0, z, safety, 3, !!i);
  }
  worksite();
  shoot();
}
