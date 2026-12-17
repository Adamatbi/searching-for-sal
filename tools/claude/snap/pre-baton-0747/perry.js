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
import { north, south, surge, scuppers, drainZ } from './survey.js';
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
  for (let j = -2; j <= 2; j++) {
    const z = j * 5.122 - 2.028;
    const x = 8.147;
    solid(x, 1.31, z, 0.069, 2.62, 0.281);
    box(x, 1.31, z, 0.069, 2.62, 0.281, green, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(x, 1.312, z + 0.141 * s, 0.293, 2.625, 0.032, green, 'white', 0, 0, 0, 'metal');
      solid(x, 1.312, z + 0.141 * s, 0.293, 2.625, 0.032);
      solid(x, 0.184, z + 0.153 * s, 0.312, 0.353, 0.049);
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
function signalShelf() {
  const z = drainZ;
  box(9.906, -1.027, z, 0.157, 0.028, 1.304, iron);
  for (let j = -7; j <= 7; j++) {
    box(9.899, -1.0129, z + j * 0.082, 0.131, 0.00045, 0.003, rust);
    for (let s of [-1, 1]) add('nut', 9.846, -1.007, z + j * 0.082 + s * 0.027, 0.013, 0.01, 0.013, brass);
  }
  for (let i = -1; i <= 1; i++) {
    const x = 9.852 + i * 0.012;
    line(x, -1.147, z - 0.037, x, 0.002, z - 0.037, 0.006, i ? iron : 0x985726);
    line(9.773, 0.004, z - 0.037, x, 0.002, z - 0.037, 0.006, i ? iron : 0xa86c38);
  }
  for (let j = 0; j < 9; j++) {
    box(9.848, -0.061 - j * 0.114, z - 0.037, 0.041, 0.008, 0.015, brass);
    line(9.829, -0.061 - j * 0.114, z - 0.069, 9.862, -0.061 - j * 0.114, z - 0.069, 0.005, brass);
  }
  // A blown signal fuse, the old ID and the initials on the replacement.
  const fz = z - 0.266;
  solid(9.878, -1.009, fz - 0.041, 0.009, 0.0086, 0.037);
  box(9.846, -0.966, fz, 0.031, 0.093, 0.142, green);
  sign(
    'sigPlate',
    'R. DAVIS   /   1958|TRIP   4B',
    9.862,
    -0.961,
    fz,
    0.11,
    0.048,
    '#181b22',
    '#f0dfbb',
    'Courier',
    half,
  );
  line(9.878, -1.009, fz - 0.059, 9.878, -1.009, fz - 0.023, 0.004, 0xe8cd8e);
  for (let s of [-1, 1]) {
    line(9.878, -1.009, fz - 0.041 + s * 0.018, 9.878, -1.009, fz - 0.041 + s * 0.013, 0.0043, brass);
    box(9.905, -0.974, z + s * 0.625, 0.156, 0.076, 0.024, green);
    for (let k of [-1, 1])
      line(9.948, -1.033, z + s * 0.564, 9.833, -1.165, z + s * 0.534 + k * 0.029, 0.008, iron);
  }
  for (let j = -1; j <= 1; j++) {
    const y = -0.917 + j * 0.023;
    line(9.854, y, z + 0.63, 9.854, y, z + 0.19, 0.009, j ? iron : rust);
    line(9.854, y, z + 0.19, 9.833, y - 0.048, z + 0.1, 0.009, j ? iron : rust);
  }
  box(9.845, -0.897, z + 0.025, 0.023, 0.016, 0.066, iron);
  line(9.862, -0.899, z, 9.862, -0.899, z + 0.052, 0.004, 0xffad49, 'pole', 'white', 'glow');
}
function edge() {
  // The locked grille is a physical limit at the platform nosing. It
  // leaves the view through the car windows clear at eye height.
  box(9.652, 0.0024, mid, 0.351, 0.0048, length, 0xc99b3e, 'stone');
  // Gaps take wash water through the kick board. One is just above
  // a bracket carrying the signal wires, opposite the rail maker's roll.
  let last = north;
  for (const z of [...scuppers, south + 0.062]) {
    const w = z - 0.062 - last;
    wall(9.788, 0.115, last + w * 0.5, 0.081, 0.23, w, 0x7d703b, 'stone');
    last = z + 0.062;
    if (z > south) break;
    wall(9.788, 0.173, z, 0.081, 0.114, 0.124, 0x706341, 'stone');
    for (let s of [-1, 1]) box(9.744, 0.059, z + s * 0.066, 0.011, 0.116, 0.008, rust);
    box(9.744, 0.116, z, 0.011, 0.008, 0.149, rust);
    if (z === drainZ) {
      sign('cable12', 'SIG   12   ↓', 9.746, 0.157, z, 0.161, 0.046, '#2d3532', '#fde193', 'Courier', -half);
      for (let j = -3; j <= 3; j++) box(9.685 + j * 0.013, 0.0053, z, 0.005, 0.0009, 0.044, 0xc5ab49);
    }
  }
  signalShelf();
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
    box(9.592, 0.005, z, 0.111, 0.0004, 0.011, 0x816421);
  }
}
export function platformWorks() {
  box(7.341, -0.639, mid, 4.98, 1.278, length, 0x938982, 'stone');
  box(7.34, 2.674, mid, 5.051, 0.078, length, 0x81766b, 'stone', 0, 0, 0, 'vault');
  for (let side of [-1, 1]) {
    const z = side < 0 ? north : south;
    wall(7.34, 1.314, z + side * 0.069, 4.932, 2.68, 0.138, 0x685742, 'brick');
    solid(7.341, 1.313, z - side * 0.016, 4.935, 2.64, 0.032);
    box(7.341, 1.313, z - side * 0.016, 4.935, 2.64, 0.032, cream, 'white', 0, 0, 0, 'tile');
    if (side > 0)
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
  mosaic();
  waiting();
  booth();
  damp();
  columns();
  edge();
}

// Tesserae are painted once in two passes so that the tile boundaries
// run through the curves of the letters. Lost pieces reveal the mortar.
function mosaic() {
  const key = 'hudsonPerry';
  canvas(key, 1232, 306, (c, w, h) => {
    const rand = variation(615);
    c.fillStyle = '#796d57';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 18; j++)
      for (let k = 0; k < 72; k++) {
        const edge = Math.min(k, 71 - k, j, 17 - j);
        if ((k > 66 && j > 14 && rand() < 0.38) || rand() < 0.008) continue;
        c.fillStyle =
          edge === 0
            ? '#322d22'
            : edge === 1
              ? '#c8a254'
              : edge === 2
                ? (k + j) % 2
                  ? '#4e876d'
                  : '#2a5443'
                : edge === 3
                  ? '#efe3be'
                  : rand() < 0.5
                    ? '#254035'
                    : '#234234';
        c.fillRect(4 + k * 17, 17 * j, 16.3, 16.4);
      }
    c.fillStyle = '#f3e7b7';
    c.font = 'bold 114px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('HUDSON – PERRY', 616, 159, 1054);
    for (let k = 0; k < 145; k++)
      for (let j = 0; j < 36; j++) {
        c.strokeStyle = '#39312b59';
        c.lineWidth = 0.9;
        c.strokeRect(4 + k * 8.5, j * 8.5, 8.5, 8.5);
        if (rand() < 0.47) {
          c.fillStyle = 'rgba(21,7,4,' + rand() * 0.23 + ')';
          c.fillRect(4 + k * 8.5, j * 8.5, 8.5, 8.5);
        }
      }
    for (let j = 0; j < 9; j++) {
      const x = rand() * w;
      c.strokeStyle = '#996a4278';
      c.lineWidth = 1.5 + rand() * 6;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + rand() * 16 - 8, 67 + rand() * 235);
      c.stroke();
    }
    c.fillStyle = '#d8dad6';
    c.globalAlpha = 0.327;
    c.strokeStyle = '#d1dcc6';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(891, 313);
    c.bezierCurveTo(906, 198, 978, 297, 997, 229);
    c.lineTo(960, 284);
    c.bezierCurveTo(991, 265, 1017, 232, 1047, 284);
    c.stroke();
  });
  for (let z of [-6.611, -3.462, 3.126]) {
    group(4.932, 0, z, half, () => {
      for (let j = 0; j < 2; j++) {
        const y = j ? 2.427 : 0.37;
        box(0, y, 0, 2.852, 0.122, 0.028, green, 'white', 0, 0, 0, 'tile');
        for (let s of [-1, 1]) box(0, y + s * 0.071, 0.014, 2.852, 0.015, 0.014, brass);
        for (let k = -8; k <= 8; k++) {
          box(k * 0.163, y, 0.02, 0.065, 0.065, 0.014, k % 3 ? cream : brass, 'white', 0, 0, 0.7854);
        }
      }
      if (z === -3.462) poster(1, 0, 1.358, 0.039, 0.865, 1.508);
      else {
        box(0, 1.663, 0, 2.459, 0.714, 0.074, 0x514438);
        print(0, 1.663, 0.038, 2.427, 0.674, key);
      }
    });
  }
}
function poster(j, x, y, z, w, h) {
  const key = 'pasteUp' + j;
  canvas(key, 366, 552, (c, W, H) => {
    const r = variation(j + 224);
    c.fillStyle = ['#f8e0a0', '#963f2f', '#214951'][j];
    c.fillRect(0, 0, W, H);
    c.fillStyle = ['#6e2a26', '#ffe4a6', '#f68c4d'][j];
    c.font = 'bold 49px Georgia';
    c.textAlign = 'center';
    c.fillText(['LAKE GEORGE', 'BIJOU', 'HUDSON'][j], 183, 74, 320);
    c.font = 'bold 17px Georgia';
    c.fillText(
      ['The early boat leaves at eight', 'A  WEEK  OF  WESTERNS', 'THE  FERRY  IS  BACK'][j],
      183,
      117,
      330,
    );
    c.fillStyle = j === 1 ? '#3f2320' : '#bc4430';
    c.beginPath();
    c.arc(201, 259, 99, 0, 2 * pi);
    c.fill();
    c.fillStyle = j === 0 ? '#354542' : '#e0ba7a';
    c.beginPath();
    c.moveTo(0, 321);
    if (j === 1) {
      c.bezierCurveTo(117, 344, 127, 221, 196, 257);
      c.lineTo(209, 236);
      c.lineTo(268, 285);
      c.lineTo(246, 294);
      c.lineTo(229, 285);
      c.lineTo(205, 318);
      c.lineTo(268, 308);
      c.lineTo(337, 382);
      c.lineTo(255, 332);
      c.lineTo(210, 351);
    } else for (let i = 0; i < 10; i++) c.lineTo(39 * i, 212 + r() * 102);
    c.lineTo(368, 367);
    c.lineTo(368, 445);
    c.lineTo(0, 445);
    c.closePath();
    c.fill();
    c.fillStyle = j === 1 ? '#542b25' : '#e2d09d';
    for (let a of [334, 357, 395, 409]) c.fillRect(0, a, 371, 3);
    c.font = 'italic 32px Georgia';
    c.fillStyle = j === 0 ? '#43392f' : '#fae3af';
    c.fillText(['Go by rail • $4.60', 'O C T   1 6  –  2 2', 'No change of trains'][j], 183, 491, 304);
    c.font = '14px Arial';
    c.fillText('INDEPENDENT DISPLAY  /  61  –  0' + (8 - j), 183, 528);
    for (let i = 0; i < 1358; i++) {
      c.fillStyle = r() < 0.67 ? '#23160547' : '#fef2b341';
      c.fillRect(r() * W, r() * H, 0.6 + r() * 2, 0.7 + r() * 2);
    }
    c.beginPath();
    c.moveTo(0, 498);
    for (let i = 0; i <= 34; i++) c.lineTo(i * 11, 503 + 64 * r() - 94 * Math.exp(-0.063 * (i - 8) ** 2));
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.fillStyle = '#8a6847';
    c.fill();
  });
  box(x, y, z, w + 0.089, h + 0.083, 0.041, iron);
  print(x, y, z + 0.022, w, h, key);
  for (let s of [-1, 1])
    box(x + (s * (w + 0.041)) / 2, y, z + 0.032, 0.036, h + 0.087, 0.052, rust, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 4; k++)
    box(
      x - w * 0.27 + 0.043 * k,
      y - h * 0.458,
      z + 0.042,
      0.057,
      0.247,
      0.002,
      0xc09f63,
      'white',
      0,
      0.163 + 0.042 * k,
      0.082 * k,
    );
}
function waiting() {
  group(5.283, 0, -6.51, half, () => {
    for (let j = 0; j < 5; j++) {
      const c = [0x9a5a2d, 0xb57736, 0x895322, 0x865433, 0x9d6634][j];
      box(0, 0.463, 0.098 * j - 0.197, 2.338, 0.036, 0.086, c, 'wood');
      if (j === 2) {
        box(-0.712, 0.631 + 0.089 * j, -0.253, 0.92, 0.069, 0.034, c, 'wood');
        box(0.721, 0.631 + 0.089 * j, -0.253, 0.901, 0.069, 0.034, c, 'wood');
        for (let i = -3; i <= 3; i++)
          box(
            -0.207,
            0.631 + 0.089 * j + i * 0.0097,
            -0.253,
            0.076 + 0.062 * sin(i * 11),
            0.009,
            0.032,
            0xc6996a,
            'wood',
          );
      } else box(0, 0.631 + 0.089 * j, -0.235 - j * 0.009, 2.338, 0.078, 0.041, c, 'wood');
    }
    solid(0, 0.464, 0, 2.338, 0.037, 0.478);
    for (let k = -1; k <= 1; k++) {
      const x = k * 0.951;
      for (let s of [-1, 1]) {
        wall(x, 0.219, s * 0.187, 0.066, 0.437, 0.073, iron);
        wall(x, 0.012, s * 0.187, 0.128, 0.023, 0.131, iron);
      }
      wall(x, 0.477, -0.241, 0.044, 1.03, 0.052, green);
      line(x, 0.458, 0.198, x, 0.679, 0.123, 0.022, iron);
      line(x, 0.693, 0.126, x, 0.708, -0.213, 0.028, iron);
      for (let a = -2; a <= 2; a++) ball(x, 0.481, 0.098 * a, 0.016, 0.008, 0.016, brass);
    }
    // The slot cut for the missing plaque, with one screw still in place.
    box(-0.576, 0.444, 0.235, 0.278, 0.064, 0.017, 0x4e2f23, 'wood');
    line(-0.707, 0.443, 0.237, -0.703, 0.443, 0.252, 0.006, silver);
  });
  // Original closed exit. The climb continued up the left wall.
  group(6.45, 0, north + 0.138, 0, () => {
    for (let j = 0; j < 4; j++)
      wall(0, 0.0835 + j * 0.167, -0.017 + (3 - j) * 0.279, 2.432, 0.167, 0.288, 0x7e7365, 'stone');
    wall(0, 1.627, 0.128, 2.24, 1.919, 0.31, 0x774032, 'brick');
    for (let i = -10; i <= 10; i++) line(0.108 * i, 0.574, 0.401, 0.108 * i, 2.409, 0.401, 0.014, green);
    for (let y of [0.711, 2.31]) box(0, y, 0.377, 2.404, 0.077, 0.062, green);
    sign(
      'sealedNotice',
      '↑  EXIT  ·  PERRY ST|SEALED   1962',
      0,
      1.82,
      0.425,
      1.811,
      0.42,
      '#171b1e',
      '#f6e7cb',
      'Arial',
    );
    for (let s of [-1, 1]) {
      line(s * 1.125, 0.936, 1.172, s * 1.125, 1.423, 0.291, 0.025, green);
      line(s * 1.125, 0.121, 1.172, s * 1.125, 0.936, 1.172, 0.026, green);
    }
  });
  for (let z of [-6.024, 4.579]) {
    box(7.021, 2.052, z, 1.961, 0.324, 0.052, iron);
    for (let s of [-1, 1]) {
      line(7.021 + s * 0.861, 2.211, z, 7.021 + s * 0.861, 2.662, z, 0.01, iron);
      sign(
        'localSign',
        'DOWNTOWN    •    LOCAL',
        7.021,
        2.052,
        z + s * 0.028,
        1.911,
        0.281,
        '#142121',
        '#eee9da',
        'Arial',
        s > 0 ? 0 : pi,
      );
    }
  }
  group(8.046, 0, south - 0.05, pi, () => poster(2, 0, 1.018, 0, 0.828, 1.151));
}
const silver = 0xa79e89;
function booth() {
  group(5.426, 0, 3.152, half, () => {
    solid(0, 0.127, 0.536, 1.804, 0.21, 0.061);
    solid(0, 0.483, 0.495, 1.727, 0.91, 0.023);
    wall(0, 0.476, 0, 1.842, 0.951, 0.971, green, 'wood');
    for (let s of [-1, 1]) {
      for (let a of [-1, 1]) box(s * 0.889, 1.538, a * 0.451, 0.071, 1.222, 0.079, 0x2c4038, 'wood');
      wall(s * 0.894, 1.515, 0, 0.03, 1.151, 0.853, green);
      box(0, 1.478, s * 0.426, 1.721, 1.022, 0.009, 0xdcc89e, 'white', 0, 0, 0, 'glass');
    }
    box(0, 2.164, 0, 2.041, 0.249, 1.175, 0x31483e, 'wood');
    box(0, 0.987, 0.087, 1.981, 0.091, 1.192, 0xab976b, 'white', 0, 0, 0, 'metal');
    solid(0, 1.544, 0.412, 1.981, 1.219, 0.131);
    for (let j = -13; j <= 13; j++) {
      let x = j * 0.061;
      if (Math.abs(x) > 0.267) line(x, 0.991, 0.448, x, 2.046, 0.448, 0.0067, brass);
      else line(x, 1.263, 0.448, x, 2.046, 0.448, 0.0067, brass);
    }
    ring(0, 1.579, 0.457, 0.159, 0.016, brass);
    line(-0.252, 1.277, 0.452, 0.252, 1.277, 0.452, 0.018, brass);
    sign('boothTop', 'TOKENS    •    CHANGE', 0, 2.164, 0.595, 1.984, 0.218, '#25251d', '#ebd298');
    sign('fareNotice', '15¢|EXACT  FARE', 0.539, 1.433, 0.481, 0.426, 0.309, '#743926', '#fff2d3');
    sign(
      'fareLast',
      'CLOSED',
      -0.341,
      1.799,
      0.495,
      0.643,
      0.192,
      '#ede4cf',
      '#27171c',
      'Georgia',
      0,
      -0.171,
    );
    for (let j = -16; j <= 16; j++)
      box(j * 0.053, 0.483, 0.495, 0.031, 0.91, 0.023, j % 3 ? 0x344c42 : green, 'wood');
    box(0, 0.127, 0.536, 1.804, 0.21, 0.061, iron);
    for (let j = -12; j <= 12; j++) box(j * 0.051, 0.12, 0.567, 0.007, 0.162, 0.032, brass);
    // At toe height a brass token leans against the bottom bar.
    group(0.213, 0.0082, 0.607, 0.169, () => {
      add('subwayToken', 0, 0, 0, 0.69, 0.69, 0.72, 0xd5a145, 'white', -0.31, 0, 0.121, 'metal');
      print(0, 0.0005, 0.0012, 0.0157, 0.0157, 'tokenPress', 0, -0.31, 0.121);
      solid(0, -0.0012, 0, 0.012, 0.014, 0.005);
    });
    for (let k = -3; k < 4; k++) box(-0.17 + 0.044 * k, 1.034, 0.534, 0.028, 0.006, 0.173, 0x463a33);
  });
}
function damp() {
  const rand = variation(911);
  for (const [x, z] of [
    [5.264, -9.221],
    [6.442, -1.018],
    [7.613, 7.469],
    [8.993, -7.122],
  ]) {
    for (let j = 0; j < 14; j++) {
      const X = x + 0.642 * (rand() - 0.5),
        Z = z + 0.243 * (rand() - 0.5),
        h = 0.038 + 0.301 * rand() ** 3;
      add('twig', X, 2.623 - h * 0.5, Z, 0.012, h, 0.012, j % 2 ? 0xded2b7 : cream, 'white', pi);
      ball(X, 2.618 - h, Z, 0.007, 0.018, 0.007, 0xc6dadb, 'white', 'glass');
      for (let n = 0; n < 4; n++)
        add(
          'twig',
          X + 0.029 * cos(n * 1.57),
          2.619,
          Z + 0.032 * sin(n * 1.57),
          0.022,
          0.068,
          0.019,
          0xbfba9d,
          'white',
          1.164,
          n * 1.57,
        );
    }
    for (let j = 0; j < 9; j++) {
      const X = x + 0.356 * (rand() - 0.5),
        Z = z + 0.152 * (rand() - 0.5),
        d = 0.0016 + 0.014 * rand() ** 3;
      ball(X, 0.0003, Z, d, d * 0.436, d * 0.96, 0xbdaeb4, 'white', 'glass');
    }
    for (let k = 0; k < 9; k++) {
      const X = x + 1.26 * (rand() - 0.5),
        Z = z + 0.99 * (rand() - 0.5),
        a = rand() * 2 * pi,
        c = [0xc39635, 0x926738, 0x704330][k % 3];
      animateParts(
        X,
        0,
        Z,
        (m, t) => {
          const v = surge(t) * Math.max(0, sin((t % 60) * 4.189 + k + X));
          m.makeRotationX(0.657 * v).setPosition(0.104 * v * cos(a), 0.221 * v, 0.489 * v);
        },
        () => {
          add('figLeaf', X, 0.0024, Z, 0.056, 0.0097, 0.078, c, 'white', -0.038, a);
          line(X, 0.002, Z, X + 0.019 * sin(a), 0.006, Z + 0.019 * cos(a), 0.00073, 0x683112, 'twig');
        },
        17,
      );
    }
  }
}
