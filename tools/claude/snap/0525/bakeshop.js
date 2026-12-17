import * as T from 'three';
import { add, shapes, box, wall, group, line, plane, pi, ring, solid, pole } from './render.js';
import { bakeLight, cellarFloor, bakeryHole } from './subgrade.js';
import { iron, cream, brass, label } from './block.js';
import { profiledSurface } from './contact.js';
const { sin, cos } = Math;

// Span a rectangular hole with four pieces, including the reveal.
// A single plane with fragments cut out leaves no depth at the lip.
function around(x, y, z, w, d, h, hw, hd, c, map, mode) {
  for (const s of [-1, 1]) {
    box(x + s * (w * 0.5 + hw) * 0.5, y, z, w * 0.5 - hw, h, d, c, map, 0, 0, 0, mode);
    box(x, y, z + s * (d * 0.5 + hd) * 0.5, hw * 2, h, d * 0.5 - hd, c, map, 0, 0, 0, mode);
  }
}
export function baseCourse() {
  const { x, z, dx, dz } = bakeLight;
  for (const s of [-1, 1]) {
    const end = s < 0 ? -23.875 : 18.145,
      start = z + s * dz;
    box(x, -0.173, (start + end) * 0.5, 5.71, 0.092, Math.abs(start - end), 0x736d68, 'stone');
    box(x + s * (2.855 + dx) * 0.5, -0.173, z, 2.855 - dx, 0.092, 2 * dz, 0x645951, 'stone');
  }
}
export function vaultLights(hue) {
  const { x, z, dx, dz, step, y } = bakeLight;
  const salt = 0x4d474a;
  around(x, -0.053, z, 1.9, 1.9, 0.106, dx, dz, hue, 'stone', 'ground');
  profiledSurface(() => {
    around(x, -0.026, z, 2 * dx + 0.128, 2 * dz + 0.128, 0.052 + 2 * y, dx, dz, 0x343035, 'white', 'metal');
    for (let j = 0; j <= 13; j++) box(x - dx + j * step, y - 0.016, z, 0.015, 0.032, dz * 2, salt);
    for (let i = 0; i <= 11; i++)
      box(x, y - 0.0222, z - dz + i * step, dx * 2, 0.044, 0.016, iron, 'white', 0, 0, 0, 'metal');
    // Recess each prism. Use a low relief on top and bevel the cut below.
    const prism = (shapes.amethyst = new T.BoxGeometry(1, 1, 1, 4, 2, 4));
    const p = prism.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getZ(i),
        h = p.getY(i);
      const scale = h === -0.5 ? 0.694 : h === 0.5 ? 0.965 : 1;
      p.setXYZ(i, u * scale, h - 0.074 * (u * u + v * v), v * scale);
    }
    prism.computeVertexNormals();
    for (let i = -5; i <= 5; i++)
      for (let j = -6; j <= 6; j++) {
        const X = x + step * j,
          Z = z + step * i;
        if (i === 3 && j === 3) continue;
        if (i === -2 && j === -3) {
          box(X, -0.014, Z, 0.092, 0.035, 0.092, 0x777272, 'granite');
          line(X - 0.027, 0.0036, Z - 0.037, X + 0.022, 0.0036, Z + 0.042, 0.00065, 0x373135, 'rod');
          continue;
        }
        add(
          'amethyst',
          X,
          y - 0.021,
          Z,
          0.092,
          0.041,
          0.092,
          [0x725296, 0x6a529e, 0xa982af, 0x5a477d, 0x6e4b88][(i * i + 15 + j) % 5],
          'white',
          0,
          0,
          0,
          'prism',
        );
      }
    for (let i = -6; i <= 6; i++)
      for (let s of [-1, 1]) {
        const X = x + i * step,
          Z = z + s * (dz + 0.034);
        if (s === 1 && Math.abs(i) < 3) continue;
        add('nut', X, 0.0041, Z, 0.013, 0.0039, 0.013, 0x846855, 'white', 0, i, 0, 'metal');
        box(X, 0.0061, Z, 0.009, 0.00013, 0.0019, iron, 'white', i);
      }
    plane(
      x,
      0.00381,
      z + dz + 0.032,
      0.52,
      0.053,
      0xffffff,
      label('bakeLight', 'RUGGIERO   •   BAKERY      1921', '#3b3836', '#ac9883', 'Georgia', 9),
      0,
      -pi / 2,
    );
    // A fractured corner and two splinters on the ledge, out of the way
    // of the iron rungs. Light falls down the same shaft from street level.
    const [a, b] = bakeryHole;
    for (let i = 0; i < 7; i++)
      add(
        'pebble',
        a + 0.042 + 0.006 * sin(i * 1.7),
        0.005,
        b + 0.036 * cos(i * 2.4),
        0.012,
        0.004,
        0.008,
        0xa68ec4,
        'white',
        0.24,
        i,
        1.28,
        'prism',
      );
    for (let s of [-1, 1])
      line(a + s * 0.026, -0.035, b + 0.043, a + s * 0.026, cellarFloor, b + 0.043, 0.0029, 0x593623, 'rod');
    for (let j = 0; j < 55; j++)
      line(
        a - 0.026,
        -0.039 - j * 0.048,
        b + 0.043,
        a + 0.026,
        -0.039 - j * 0.048,
        b + 0.043,
        0.002,
        0x69503d,
        'rod',
      );
  });
  bakehouse();
}
export function bakehouse() {
  const { x, z } = bakeLight;
  wall(15.39, -1.416, 12, 0.136, 2.55, 9.666, 0x80645a, 'brick');
  box(15.306, -1.644, 13.779, 0.065, 2.071, 1.315, 0x49352a, 'wood');
  for (let s of [-1, 1]) box(15.262, -1.644, 13.779 + 0.666 * s, 0.117, 2.15, 0.083, iron);
  for (let h of [-2.284, -0.623]) box(15.248, h, 13.779, 0.079, 0.093, 1.396, iron);
  plane(
    15.258,
    -1.183,
    13.779,
    0.449,
    0.186,
    0xffffff,
    label('coalDoor', '45    •    COAL|CLOSE AFTER USE', '#ecd4aa', '#351910', 'Arial', 2.36),
    -pi / 2,
    0,
    0,
    'sign',
  );
  line(15.189, -1.716, 13.312, 15.19, -1.716, 13.834, 0.028, iron);
  line(15.19, -1.716, 13.4, 15.301, -1.716, 13.4, 0.036, iron);
  for (let i = 0; i < 4; i++) {
    const z = 12.652 + i * 1.012;
    wall(11.162, -2.382, z, 0.912, 0.584, 0.761, 0xad7953, 'wood');
    for (let v of [-1, 1]) {
      box(11.627, -2.392, z + 0.272 * v, 0.023, 0.553, 0.079, 0x653c22, 'wood');
      box(11.141, -2.077, z + 0.272 * v, 0.998, 0.049, 0.079, 0x855632, 'wood');
    }
    plane(
      11.619,
      -2.42,
      z,
      0.421,
      0.19,
      0xffffff,
      label(
        'binFlour' + i,
        ['HIGH GLUTEN|  50 LB', 'SEMOLINA|10  X  5 LB', 'BREAD TINS|LONG', 'LINERS • NO. 8|11/34'][i],
        null,
        '#301d17',
        'Courier',
        2.16,
      ),
      pi / 2,
      0,
      0,
      'sign',
    );
  }
  // The 1921 vault ends just shy of the water main. The modern cellar
  // continues east at the same depth. Its brickwork bonds into this arch.
  box(12.927, cellarFloor - 0.077, 12, 4.878, 0.154, 9.62, 0x71564a, 'stone');
  for (const s of [-1, 1]) wall(12.939, -1.44, 12 + 4.747 * s, 4.9, 2.51, 0.15, 0x986e58, 'brick');
  wall(10.488, -1.44, 12, 0.171, 2.51, 9.66, 0x86604c, 'brick');
  group(11.614, cellarFloor, z, pi / 2, () => {
    const red = 0x965537;
    wall(0, 0.395, -0.416, 2.111, 0.79, 0.974, red, 'brick');
    wall(0, 1.34, -0.864, 2.11, 1.26, 0.092, 0x2f1d15, 'brick');
    for (const s of [-1, 1]) wall(s * 0.835, 1.041, -0.43, 0.446, 0.517, 1.018, red, 'brick');
    const rim = new T.Shape();
    rim.moveTo(-1.05, 1.29);
    rim.lineTo(-0.616, 1.29);
    rim.absarc(0, 1.29, 0.616, pi, 0, true);
    rim.lineTo(1.05, 1.29);
    rim.lineTo(1.05, 2.239);
    rim.lineTo(-1.05, 2.239);
    rim.closePath();
    shapes.ovenMouth = new T.ExtrudeGeometry(rim, { depth: 0.89, curveSegments: 32, bevelEnabled: false });
    add('ovenMouth', 0, 0, -0.869, 1, 1, 1, red, 'brick');
    solid(0, 1.714, -0.432, 2.1, 0.932, 0.908);
    for (let k = 0; k < 29; k++) {
      const a = (pi * (k + 0.5)) / 29;
      box(
        0.697 * cos(a),
        1.29 + 0.697 * sin(a),
        0.066,
        0.073,
        0.184,
        0.135,
        [0xb27342, 0x8b4a32, 0xa85431, 0x934828, 0x93492b][k % 5],
        'white',
        0,
        0,
        a - pi * 0.5,
      );
    }
    for (let s of [-1, 1])
      for (let j = 0; j < 7; j++)
        box(0.694 * s, 0.821 + j * 0.072, 0.074, 0.157, 0.066, 0.106, j % 2 ? 0x914929 : 0x87452b);
    for (let s of [-1, 1]) {
      wall(s * 0.929, 1.321, 0.17, 0.061, 1.556, 0.068, iron);
      for (let j = 0; j < 7; j++)
        add('nut', s * 0.929, 0.68 + j * 0.223, 0.202, 0.031, 0.014, 0.031, iron, 'white', pi * 0.5);
    }
    box(0, 2.149, 0.059, 0.863, 0.133, 0.047, iron);
    plane(
      0,
      2.149,
      0.0829,
      0.85,
      0.129,
      0xffffff,
      label('bakeryFoundry', 'M. BIANCHI  •  N.Y.    1921', '#242320', '#cca576', 'Georgia', 5.63),
      0,
      0,
      0,
      'sign',
    );
    wall(0, 0.797, 0.24, 1.729, 0.086, 0.461, 0x706058, 'stone');
    for (let j = 0; j < 42; j++)
      add(
        'pebble',
        0.49 * sin(11 * j),
        0.796,
        -0.39 + 0.29 * cos(17 * j),
        0.073,
        0.036,
        0.066,
        j % 3 ? 0x332727 : 0x9c887b,
      );
    for (let k = 0; k < 68; k++)
      add(
        'pebble',
        0.759 * cos(k * 2.4),
        0.842,
        0.206 + 0.206 * sin(3.21 * k),
        0.014,
        0.006,
        0.016,
        0xddbe95,
      );
    // Iron hinged ash door, peel and the grooved stop for the latch.
    box(-0.196, 0.404, 0.104, 0.633, 0.315, 0.081, 0x353033);
    for (let j = -4; j <= 4; j++) box(-0.196 + j * 0.059, 0.414, 0.145, 0.014, 0.186, 0.013, 0x201c21);
    ring(-0.152, 0.329, 0.194, 0.059, 0.011, 0x604331);
    line(-0.151, 0.393, 0.141, -0.151, 0.393, 0.206, 0.016, iron);
    box(0.393, 0.842, 0.185, 0.437, 0.017, 0.412, 0xc99457, 'wood');
    line(0.393, 0.848, 0.199, 0.804, 1.008, 1.848, 0.018, 0xae7b4d);
    line(-0.788, 2.421, 0.19, -0.788, 1.886, 0.19, 0.006, iron);
    pole(-0.788, 1.871, 0.19, 0.046, 0.091, iron);
    add('ball', -0.788, 1.804, 0.19, 0.071, 0.102, 0.071, 0xffd493, 'white', 0, 0, 0, 'glow');
    for (let i = 0; i < 6; i++)
      line(
        -0.788 + 0.052 * sin((i * pi) / 3),
        1.864,
        0.19 + 0.052 * cos((i * pi) / 3),
        -0.788 + 0.034 * sin((i * pi) / 3),
        1.73,
        0.19 + 0.034 * cos((i * pi) / 3),
        0.0023,
        iron,
      );
    ring(-0.788, 1.73, 0.19, 0.034, 0.0034, 0xbb854d, pi / 2);
  });
}
