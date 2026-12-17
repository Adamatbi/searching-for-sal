import {
  wall,
  line,
  box,
  add,
  pole,
  group,
  ring,
  plane,
  solid,
  pi,
  ball,
  canvas,
  animateParts,
} from './render.js';
import { print, paperOnWall as sign, flat } from './printshop.js';
import { north, south, surge } from './survey.js';
import { variation } from './street-trees.js';
const iron = 0x2c3432,
  cream = 0xe9dfc5,
  green = 0x325244,
  blue = 0x32635e,
  rust = 0x76402d,
  brass = 0xb69154;
const mid = (north + south) / 2,
  length = south - north,
  half = pi / 2;
const { sin, cos } = Math;
// One local track was taken up. The remaining through line still
// carries the express, on ties, four-hole bars and copper signal bonds.
function way() {
  box(11.643, -1.348, -1.24, 3.833, 0.266, 88, 0x794d39, 'stone');
  box(13.591, 0.716, -1.24, 0.17, 3.944, 88, 0x683c2a, 'brick');
  box(11.65, 2.659, -1.24, 3.963, 0.09, 88, 0x70645a, 'stone');
  for (let dir of [-1, 1]) box(11.599, 0.711, -1.24 + dir * 43.97, 4.087, 4.024, 0.18, 0x040707);
  for (let i = -64; i <= 58; i++) {
    const z = i * 0.657;
    box(11.441, -1.155, z, 2.726, 0.175, 0.238, i % 4 ? 0x553125 : 0x422c25, 'wood');
    if (z > south + 1 || z < north - 1) continue;
    for (const s of [-1, 1]) {
      const x = 11.427 + 0.754 * s;
      box(x, -1.053, z, 0.389, 0.027, 0.226, rust, 'white', 0, 0, 0, 'metal');
      for (let end of [-1, 1]) add('nut', x + end * 0.124, -1.029, z, 0.041, 0.038, 0.041, iron);
    }
  }
  for (let x of [10.673, 12.181, 13.052]) {
    const power = x > 12.83,
      y = power ? -0.881 : -0.974;
    box(x, y - 0.051, -1.24, 0.156, 0.023, 85, rust, 'white', 0, 0, 0, 'metal');
    box(x, y, -1.24, 0.021, 0.115, 85, 0x935330, 'white', 0, 0, 0, 'metal');
    box(x, y + 0.057, -1.24, 0.075, 0.033, 85, 0xaea194, 'white', 0, 0, 0, 'metal');
    if (power) {
      box(x, y + 0.184, -1.24, 0.437, 0.059, 85, 0x8c6441, 'wood');
      for (let i = -6; i < 5; i++) {
        const z = i * 2.475;
        for (let j = 0; j < 4; j++)
          pole(x, y - 0.31 + j * 0.068, z, j % 2 ? 0.092 : 0.119, 0.064, 0x8a3723, 'white', 'metal');
        line(x + 0.415, y - 0.102, z, x + 0.067, y + 0.142, z, 0.021, iron);
      }
    } else
      for (let j = -2; j <= 1; j++) {
        const z = 7.211 * j + 0.765;
        box(x - 0.019, y, z, 0.035, 0.087, 0.744, rust);
        for (let k = -2; k <= 2; k++)
          if (k) add('nut', x - 0.053, y, z + k * 0.151, 0.044, 0.049, 0.044, iron, 'white', 0, 0, half);
        for (let k = 0; k < 10; k++)
          line(
            x - 0.054 - 0.133 * sin(k * 0.314),
            y,
            z + 0.094 * k - 0.47,
            x - 0.054 - 0.133 * sin((k + 1) * 0.314),
            y,
            z + 0.094 * (k + 1) - 0.47,
            0.0058,
            0xdc773b,
          );
        sign(
          'ironWeb',
          '100 ARA-B   BETHLEHEM   1931   IIIIII',
          x - 0.011,
          y,
          z + 1.062,
          0.998,
          0.057,
          '#703f2c',
          '#ba8969',
          'Arial',
          -half,
        );
      }
  }
  // Three insulated signal cables belly slightly between the cleats.
  for (let j = 0; j < 11; j++) {
    const y = -0.29 + 0.138 * j;
    for (let k = -7; k <= 6; k++) {
      let z = k * 2.247;
      line(13.391, y, z, 13.404, y - 0.067, z + 1.123, 0.041, j === 8 ? rust : iron);
      line(13.404, y - 0.067, z + 1.123, 13.391, y, z + 2.247, 0.041, j === 8 ? rust : iron);
    }
  }
  for (let k = -8; k <= 6; k++) {
    let z = k * 2.247;
    box(13.339, 0.412, z, 0.092, 2.535, 0.093, 0x463737);
    box(13.315, 0.351, z, 0.092, 2.552, 0.031, iron);
    if (k % 2)
      sign(
        'perryRelay',
        'H – P|LOCAL',
        13.121,
        1.741,
        z,
        0.821,
        0.413,
        '#143032',
        '#f1f2db',
        'Georgia',
        -half,
      );
    if (k % 3 === 1) {
      ball(13.123, 2.021, z, 0.112, 0.133, 0.214, k === 4 ? 0x91ff97 : 0xe13421, 'white', 'glow');
      box(13.307, 1.931, z, 0.301, 0.391, 0.252, iron);
    }
  }
}
function columns() {
  for (let j = -2; j <= 1; j++) {
    const z = j * 5.122 - 0.18;
    const x = 8.147;
    solid(x, 1.31, z, 0.297, 2.62, 0.338);
    box(x, 1.31, z, 0.069, 2.62, 0.281, green, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(x, 1.312, z + 0.141 * s, 0.293, 2.625, 0.032, green, 'white', 0, 0, 0, 'metal');
      box(x, 0.184, z + 0.153 * s, 0.312, 0.353, 0.049, blue);
      sign(
        'columnNumber',
        'PERRY|ST',
        x,
        1.623,
        z + 0.159 * s,
        0.241,
        0.234,
        '#0f2123',
        '#efe3d4',
        'Arial',
        s < 0 ? pi : 0,
      );
      for (const side of [-1, 1])
        for (let k = 0; k < 15; k++)
          ball(x + side * 0.111, 0.085 + 0.171 * k, z + s * 0.16, 0.029, 0.031, 0.025, k % 7 ? green : rust);
    }
    for (let y of [0.071, 2.539]) box(x, y, z, 0.43, 0.137, 0.441, iron);
    box(7.413, 2.573, z, 5.263, 0.119, 0.274, green);
    for (let k = -4; k <= 4; k++) {
      line(x - 0.093, 2.231, z + 0.021 * k, x - 0.434, 2.523, z + 0.021 * k, 0.023, green);
    }
    const center = z + 2.561;
    if (center > south) continue;
    for (let s of [-1, 1])
      line(7.525, 2.627, center + s * 0.716, 7.525, 2.418, center + s * 0.716, 0.011, iron);
    box(7.525, 2.443, center, 0.284, 0.089, 1.888, 0x494640);
    for (let s of [-1, 1])
      line(
        7.525 + s * 0.073,
        2.392,
        center - 0.861,
        7.525 + s * 0.073,
        2.392,
        center + 0.861,
        0.023,
        0xcde5dc,
        'pole',
        'white',
        'glow',
      );
  }
}
function edge() {
  // The locked grille is a physical limit at the platform nosing. It
  // leaves the view through the car windows clear at eye height.
  box(9.652, 0.023, mid, 0.351, 0.046, length, 0xc99b3e, 'stone');
  wall(9.788, 0.115, mid, 0.081, 0.23, length, 0x7d703b, 'stone');
  box(9.777, 0.218, mid, 0.101, 0.041, length, 0xcaa848);
  for (let h of [0.435, 0.792, 1.16])
    line(9.777, h, north, 9.777, h, south, h === 1.16 ? 0.033 : 0.016, green, 'pole', 'white', 'metal');
  for (let j = 0; j <= 92; j++) {
    const z = north + (j * length) / 92;
    if (j % 6 === 0) {
      box(9.777, 0.649, z, 0.065, 1.111, 0.082, green);
      box(9.777, 0.261, z, 0.117, 0.188, 0.145, iron);
      for (let s of [-1, 1])
        add('nut', 9.708, 0.253, z + 0.043 * s, 0.027, 0.019, 0.027, brass, 'white', 0, 0, half);
    } else line(9.777, 0.231, z, 9.777, 1.157, z, 0.009, 0x34453e);
  }
  for (let i = 0; i < 147; i++) {
    const z = north + 0.081 + i * 0.151;
    box(9.592, 0.047, z, 0.111, 0.003, 0.011, 0x816421);
  }
}
export function platformWorks() {
  box(7.341, -0.639, mid, 4.98, 1.278, length, 0x938982, 'stone');
  box(7.34, 2.674, mid, 5.051, 0.078, length, 0x81766b, 'stone', 0, 0, 0, 'vault');
  for (let side of [-1, 1]) {
    const z = side < 0 ? north : south;
    wall(7.34, 1.314, z + side * 0.069, 4.932, 2.68, 0.138, 0x685742, 'brick');
    box(7.341, 1.313, z - side * 0.016, 4.935, 2.64, 0.032, cream, 'white', 0, 0, 0, 'tile');
    sign(
      'closedNotice',
      'STATION CLOSED  •  TRAINS DO NOT STOP',
      7.46,
      1.742,
      z - 0.06 * side,
      3.538,
      0.399,
      '#171c1c',
      '#fcf1d4',
      'Arial',
      side > 0 ? pi : 0,
    );
  }
  for (let z of [north - 16.03, south + 16.03]) {
    box(9.714, 0.62, z, 0.219, 3.931, 32.06, 0x654d44, 'brick');
  }
  way();
  columns();
  edge();
}
