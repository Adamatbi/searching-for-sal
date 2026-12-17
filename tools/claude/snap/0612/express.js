// Five fluted cars on the through track. They share one translating
// parent transform per material. The window openings are cut all the
// way through, so each passenger is visible from either side.
import { group, box, ring, ball, plane, add, line, pole, pi, canvas, animateParts } from './render.js';
import { paperOnWall as sign, print } from './printshop.js';
import { platform } from './survey.js';
import { riders } from './riders.js';
const silver = 0xaaa99f,
  steel = 0x878988,
  black = 0x171d21,
  navy = 0x202f39,
  ivory = 0xeee4c7,
  chrome = 0xd1cec0,
  half = pi / 2;
const doors = [1.535, 6.502, 11.64, 16.605];
const metal = (x, y, z, w, h, d, col = silver) => box(x, y, z, w, h, d, col, 'white', 0, 0, 0, 'metal');
function truck(d) {
  box(0, -0.398, -d, 2.22, 0.421, 2.441, black);
  for (let k of [-1, 1]) {
    const z = -d + k * 0.896;
    line(-1.023, -0.535, z, 1.023, -0.535, z, 0.117, black);
    for (let s of [-1, 1]) {
      add('pole', s * 0.754, -0.535, z, 0.806, 0.118, 0.806, steel, 'white', 0, 0, half, 'metal');
      ring(s * 0.747, -0.535, z, 0.383, 0.048, 0x403634, 0, half);
      add('pole', s * 1.021, -0.535, z, 0.389, 0.111, 0.389, 0x57463d, 'white', 0, 0, half);
      box(s * 1.054, -0.41, z, 0.196, 0.275, 0.247, 0x312927);
      for (let j = 0; j < 5; j++) ring(s * 1.131, -0.564 + j * 0.05, z - 0.4 * k, 0.093, 0.018, steel, half);
    }
  }
}
function endwall(front, lead, tail) {
  // Recessed storm door, route box and emergency marker lenses.
  const steelBlue = 0x3e484c;
  box(0, 0.933, 0, 2.836, 2.254, 0.118, steelBlue);
  metal(0, 1.094, 0.061, 0.814, 2.181, 0.068, silver);
  box(0, 1.293, 0.098, 0.639, 0.933, 0.037, black);
  box(0, 1.294, 0.12, 0.552, 0.818, 0.016, 0x263136);
  for (let s of [-1, 1]) {
    metal(0.92 * s, 0.388, 0.039, 0.991, 0.927, 0.054);
    box(0.923 * s, 1.374, 0.073, 0.857, 0.869, 0.026, black);
    box(0.923 * s, 1.374, 0.087, 0.776, 0.773, 0.033, 0x1b272d);
    line(0.621 * s, 0.993, 0.123, 1.144 * s, 1.571, 0.124, 0.016, black);
    metal(1.341 * s, 0.625, 0.087, 0.056, 1.516, 0.098);
    ring(s * 1.044, 0.636, 0.082, 0.153, 0.022, black);
    add(
      'pole',
      s * 1.044,
      0.636,
      0.089,
      0.273,
      0.039,
      0.273,
      lead ? 0xffe1a4 : tail ? 0xe7221b : 0x382e2a,
      'white',
      half,
      0,
      0,
      lead || tail ? 'glow' : 'lit',
    );
    if (lead)
      for (let k = 0; k < 3; k++)
        plane(s * 1.044, 0.636, 0.117, 0.964, 0.902, 0xffd7a4, 'white', 0.12 * k, 0, 0, 'haze');
    for (let j = 0; j < 5; j++) metal(0.921 * s, 0.092 + 0.064 * j, 0.082, 0.832, 0.021, 0.049, steel);
    if (!front) box(s * 0.964, 0.862, 0.148, 0.18, 0.074, 0.097, tail ? 0xc8110b : 0x59423b);
  }
  if (lead || tail) {
    box(0, 1.993, 0.068, 2.689, 0.371, 0.061, black);
    print(0, 1.993, 0.101, 0.339, 0.339, 'routeCircle');
    sign('expressBullet', 'FULTON ST', -0.884, 1.996, 0.101, 0.762, 0.201, '#202427', '#ffc977', 'Arial');
    sign('expressLine', '8 AV EXP', 0.884, 1.996, 0.101, 0.758, 0.201, '#202427', '#ffc977', 'Arial');
  }
  box(0, -0.275, 0.043, 1.086, 0.265, 0.38, 0x332c2b);
  line(-0.658, -0.415, 0.122, 0.653, -0.415, 0.122, 0.049, 0x584436);
}
function shell(s, i) {
  // The local frame faces out from the side. Positive u on the
  // platform side runs from the trailing end towards the head.
  group(1.411 * s, 0, -9.07, half * s, () => {
    const gaps = doors.map((d) => (d - 9.07) * s).sort((a, b) => a - b);
    for (let y of [-0.051, 0.808, 1.881, 2.178]) metal(0, y, 0.021, 18.096, 0.041, 0.061, chrome);
    box(0, 2.063, 0.008, 18.108, 0.364, 0.064, silver);
    for (let k = 0; k < 3; k++) metal(0, 1.954 + 0.077 * k, 0.049, 18.066, 0.031, 0.028, steel);
    // Belts of stainless fluting and separate, flush double pocket doors.
    for (let j = 0; j < 5; j++) {
      const a = j ? gaps[j - 1] + 0.646 : -9.043,
        b = j === 4 ? 9.043 : gaps[j] - 0.646;
      const u = (a + b) * 0.5,
        l = b - a;
      metal(u, 0.376, 0.008, l, 0.883, 0.072);
      for (let k = 0; k < 8; k++)
        metal(u, 0.041 + 0.0922 * k, 0.063, l, 0.032, 0.039, k === 2 ? steel : silver);
      if (!j || j === 4) {
        metal(u, 1.393, 0, l, 1.243, 0.082);
        continue;
      }
      for (let x of [a + 0.058, u, b - 0.058]) {
        metal(x, 1.314, 0, 0.117, 1.196, 0.088);
        metal(x, 1.34, 0.042, 0.129, 1.016, 0.017, steel);
      }
      for (let m of [-1, 1]) {
        const x = u + m * l * 0.25,
          w = l * 0.5 - 0.22;
        for (let y of [0.894, 1.809]) box(x, y, 0.021, w + 0.11, 0.082, 0.081, black);
        for (let side of [-1, 1]) box(x + side * w * 0.5, 1.35, 0.017, 0.066, 0.952, 0.082, black);
        for (let y of [0.937, 1.741]) metal(x, y, 0.034, w, 0.019, 0.028, chrome);
        box(x, 1.348, 0.027, w, 0.839, 0.013, 0xdbecf5, 'white', 0, 0, 0, 'glass');
      }
      if (j === 2) {
        box(u, 2.039, 0.076, 1.778, 0.292, 0.065, black);
        print(u - 0.677, 2.034, 0.11, 0.223, 0.223, 'routeCircle');
        sign(
          'trainBoard',
          '8 AV   EXPRESS',
          u + 0.139,
          2.04,
          0.113,
          1.213,
          0.168,
          '#211c11',
          '#ffb44f',
          'Arial',
        );
      } else {
        box(u, 0.495, 0.079, 0.581, 0.228, 0.058, black);
        sign('fleet' + i, '' + (3552 + i), u, 0.495, 0.111, 0.517, 0.193, '#232d33', '#f3efea', 'Arial');
      }
    }
    for (const u of gaps) {
      for (const m of [-1, 1]) box(u + m * 0.633, 1.038, -0.021, 0.015, 2.112, 0.064, black);
      // The perforated steel frames surround an actual door light.
      for (let m of [-1, 1]) {
        const x = u + m * 0.317;
        metal(x, 0.403, 0.007, 0.599, 0.913, 0.063, steel);
        metal(x, 1.898, 0.007, 0.599, 0.342, 0.063, steel);
        for (let k of [-1, 1]) metal(x + k * 0.261, 1.311, 0.013, 0.075, 0.996, 0.071, silver);
        box(x, 1.291, 0.049, 0.421, 0.789, 0.012, 0x82919b, 'white', 0, 0, 0, 'glass');
        for (let k of [-1, 1]) metal(x + k * 0.216, 1.282, 0.038, 0.019, 0.816, 0.032, black);
        for (let y of [0.866, 1.714]) metal(x, y, 0.028, 0.451, 0.053, 0.063, black);
        metal(x, 0.216, 0.036, 0.51, 0.329, 0.024, steel);
        box(u + m * 0.018, 0.995, 0.041, 0.035, 2.168, 0.032, black);
        box(x, 1.92, 0.042, 0.304, 0.061, 0.011, m < 0 ? 0x33423c : 0x90392c);
      }
    }
  });
}
function cabin(i) {
  const colour = i % 2 ? 0xe3f4e8 : 0xffe8bf;
  for (const side of [-1, 1]) {
    for (let x of [0.731, 0.881])
      line(side * x, 2.178, -0.143, side * x, 2.178, -18.036, 0.043, colour, 'pole', 'white', 'glow');
    line(side * 0.559, 1.935, -0.244, side * 0.559, 1.935, -17.949, 0.018, silver, 'pole', 'white', 'metal');
    for (let j = 0; j < 3; j++) {
      const z = -(doors[j] + doors[j + 1]) * 0.5;
      for (let k of [-1, 1]) {
        line(
          side * 0.59,
          0.007,
          z + 1.652 * k,
          side * 0.59,
          2.19,
          z + 1.652 * k,
          0.025,
          chrome,
          'pole',
          'white',
          'metal',
        );
        box(side * 1.022, 0.613, z + 1.596 * k, 0.621, 0.451, 0.051, ivory);
      }
      for (let k = -3; k <= 3; k++) {
        const u = z + k * 0.446;
        const c = [0xe88d38, 0xd87524, 0xffbc36, 0xf09c2c][(k + j + i + 4) % 4];
        box(side * 1.089, 0.396, u, 0.573, 0.113, 0.437, c);
        add('cap', side * 1.316, 0.674, u, 0.152, 0.516, 0.446, c, 'white', 0, 0, -side * 0.18);
      }
      box(side * 1.131, 0.292, z, 0.438, 0.145, 3.173, 0x54493b);
      // Cards clipped above the opposite windows.
      sign(
        'transitAd' + j,
        ['BIJOU CINEMA   •   LATE SHOW', 'GO BY TRAIN   /   8 AVENUE', 'MISSING A GLOVE?    LOST + FOUND'][j],
        side * 1.369,
        2.045,
        z,
        2.433,
        0.218,
        ['#753918', '#225056', '#ccac77'][j],
        j === 2 ? '#252122' : '#f2e9c9',
        'Arial',
        -side * half,
      );
    }
    for (let j = 0; j < 18; j++) {
      let z = -0.6 - j * 0.99;
      line(side * 0.555, 2.207, z, side * 0.555, 1.925, z, 0.011, chrome);
      line(side * 0.555, 1.913, z, side * 0.555, 1.784, z, 0.014, 0xcba37a);
      ring(side * 0.555, 1.757, z, 0.056, 0.009, 0xf8dcbc, 0, half);
    }
  }
}
export function localTrain() {
  canvas('routeCircle', 138, 138, (c) => {
    c.fillStyle = '#145aa8';
    c.beginPath();
    c.arc(69, 69, 67, 0, pi * 2);
    c.fill();
    c.fillStyle = 'white';
    c.font = 'bold 106px Arial';
    c.textAlign = 'center';
    c.fillText('A', 69, 106);
  });
  for (let i = 0; i < 5; i++)
    group(11.427, platform + 0.031, -0.139 - 18.31 * i, 0, () => {
      box(0, -0.117, -9.07, 2.886, 0.234, 18.132, 0x554c40);
      box(0, 2.267, -9.07, 2.807, 0.113, 18.126, 0xc6bb9e);
      box(0, 2.361, -9.07, 2.545, 0.104, 18.166, steel);
      for (let j = 0; j < 4; j++) box(0, -0.264, -5.474 - 2.43 * j, 1.943, 0.25, 2.172, black);
      for (const side of [-1, 1]) shell(side, i);
      for (const d of [2.151, 15.982]) truck(d);
      group(0, 0, 0, 0, () => endwall(true, i === 0, false));
      group(0, 0, -18.14, pi, () => endwall(false, false, i === 4));
      cabin(i);
      riders(i);
    });
}
