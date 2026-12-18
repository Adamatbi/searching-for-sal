import { hand } from './handwriting.js';
import * as T from 'three';
import {
  add,
  plane,
  ball,
  box,
  ring,
  line,
  group,
  pole,
  shapes,
  canvas,
  animateParts,
  lettering,
  pi,
} from './render.js';
import { flagX, flagZ, ridge } from './ripples.js';
import { variation } from './street-trees.js';
import { label, cream, brass, iron } from './block.js';
const { sin, cos } = Math,
  tau = 2 * pi;
const rnd = variation(323077);
export function bluestone() {
  const g = (shapes.devonian = new T.PlaneGeometry(1.9, 1.9, 64, 133).rotateX(-pi / 2)),
    p = g.attributes.position;
  for (let j = 0; j < p.count; j++) p.setY(j, ridge(p.getX(j), p.getZ(j)));
  g.computeVertexNormals();
  group(flagX, 0, flagZ, 0, () => {
    add('devonian', 0, 0, 0, 1, 1, 1, 0x9ea4aa, 'stone', 0, 0, 0, 'ground');
    box(0, -0.0534, 0, 1.9, 0.106, 1.9, 0x839096, 'stone');
    for (let k = 0; k < 227; k++) {
      const x = rnd(-0.903, 0.908),
        z = rnd(-0.918, 0.914),
        d = rnd(0.00076, 0.006);
      add(
        'pebble',
        x,
        ridge(x, z) + 0.000086,
        z,
        d,
        d * 0.142,
        d * rnd(0.45, 0.78),
        k % 2 ? 0xc4bdaf : 0x9ab1ac,
        'white',
        rnd(-0.27, 0.32),
        k,
        0,
        'metal',
      );
    }
    // A worker follows the low point in the groove on the way out.
    // The crumb-carrying return column takes the next groove back.
    const R = new T.Matrix4();
    const path = (x, v) => 0.1083 * v - 0.163 * x - 0.084 * cos(3 * x) - 0.013 * cos(12 * x);
    const at = (x, s) => [x, ridge(x, path(x, s)) + 0.00054, path(x, s)];
    for (let k = 0; k < 31; k++) {
      const sign = k % 2 ? 1 : -1,
        t = rnd(0, 1);
      animateParts(
        ...at(0, sign),
        (m, age) => {
          const u = sign * (((age * 0.031 + t * 1.88) % 1.88) - 0.94);
          const [x, y, z] = at(u, sign);
          const a = Math.atan2(path(x - 0.001, sign) - path(x + 0.001, sign), 0.002) + (sign < 0 ? pi : 0);
          // Pivot composition places the full motif relative to its original location.
          m.makeTranslation(x, y - at(0, sign)[1] + 0.000057 * sin(age * 48), z - path(0, sign)).multiply(
            R.makeRotationY(a + 0.067 * sin(age * 8 + k)),
          );
        },
        () => {
          group(...at(0, sign), 0, () => {
            add('seed', -0.0016, 0, 0, 0.00191, 0.00128, 0.00121, 0x28120f, 'white', 0, 0, 0, 'dew');
            add('seed', 0, 0, 0, 0.00116, 0.00076, 0.00087, 0x3b1c18);
            ball(0.00125, 0.00013, 0, 0.00116, 0.00104, 0.00112, 0x201114);
            if (k % 4 === 1)
              add(
                'pebble',
                0.002,
                0.00076,
                0,
                0.00171,
                0.00188,
                0.00164,
                0xe6b976,
                'white',
                0,
                k,
                0,
                'petal',
              );
            for (let s of [-1, 1]) {
              for (let j = -1; j <= 1; j++)
                line(0, 0, 0, 0.0016 * j, -0.00054, s * 0.00153, 0.000096, 0x301919, 'rod');
              line(0.0016, 0.00027, 0, 0.00227, 0.00092, 0.0008 * s, 0.000061, iron, 'rod');
            }
          });
        },
        2.4,
      );
    }
    for (let j = 0; j < 16; j++) {
      const x = 0.93 - rnd(0.002, 0.049),
        v = path(x, 1) + rnd(-0.024, 0.024);
      add('pebble', x, ridge(x, v) + 0.00045, v, 0.002, 0.002, 0.0038, j % 2 ? 0xfbc874 : 0xa36629);
    }
  });
}
function chalk() {
  canvas('twins', 288, 736, (c, w, h) => {
    // Make the dusty outline in two passes with the chalk on its side.
    c.lineJoin = 'round';
    c.textAlign = 'center';
    for (let k = 0; k < 9; k++) {
      const row = [0, 1, 1, 2, 3, 3, 4, 5, 5][k],
        dx = [0, -0.5, 0.5][[0, 1, 2, 0, 1, 2, 0, 1, 2][k]];
      c.save();
      c.translate(137 + row * 2.9 + dx * 107, 673 - row * 103);
      c.rotate(0.047 * sin(k));
      c.strokeStyle = ['#e2b6b4', '#e3ddbd', '#9ecad2', '#f9ecac'][k % 4];
      c.lineWidth = 4.6;
      c.strokeRect(-52, -52, 105, 99);
      c.font = hand('littlelou', 59, 'chalk');
      c.lineWidth = 2.2;
      c.strokeText(k + 1, 1, 19);
      c.restore();
    }
    c.strokeStyle = '#f0e7d3';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(148, 107, 103, pi, tau);
    c.stroke();
    c.font = hand('robin', 27, 'chalk');
    c.fillStyle = '#e7d398';
    c.fillText('L + R', 148, 79);
    for (let j = 0; j < 12968; j++) c.clearRect(rnd(0, w), rnd(0, h), rnd(0.3, 3.3), rnd(1, 6));
  });
  plane(13.167, 0.00021, 12.902, 0.972, 2.464, 0xffffff, 'twins', -0.091, -pi * 0.5, 0, 'chalk');
  for (let k = 0; k < 5; k++) {
    const c = [0xe7d886, 0xb6ddd5, 0xe8abb8, 0xffddbe, 0x87bab2][k];
    add(
      'twig',
      12.797 + 0.079 * sin(k),
      0.0054,
      14.312 + 0.073 * cos(k),
      0.013,
      0.043,
      0.012,
      c,
      'white',
      0.013,
      k,
      1.571,
    );
    for (let j = 0; j < 17; j++)
      add('pebble', 12.79 + rnd(-0.096, 0.095), 0.00034, 14.27 + rnd(-0.131, 0.115), 0.003, 0.001, 0.002, c);
  }
}
// Sol's right cuff went into the gutter as he stepped out of the cab.
// Share its engraving and the toggle with the mate in his apartment.
export function link() {
  const silver = 0xa9a497;
  add('hub', 0, 0.0017, 0, 0.016, 0.0033, 0.016, silver, 'white', 0, 0, 0, 'alloy');
  ring(0, 0.0033, 0, 0.00694, 0.00044, 0xf4dfad, pi / 2, 0, 'metal');
  plane(
    0,
    0.003462,
    0,
    0.012,
    0.006,
    0xffffff,
    label('solMonogram', 'S.B.', null, '#30221c', 'Georgia', 2.02),
    0,
    -pi / 2,
  );
  line(0.005, 0.003, 0, 0.007, 0.008, 0.002, 0.00097, silver, 'rod');
  line(0.007, 0.008, 0.002, 0.011, 0.011, 0.005, 0.001, silver, 'rod');
  add('pole', 0.012, 0.0094, 0.005, 0.003, 0.011, 0.003, silver, 'white', 0.36, 0.63, 1.28, 'alloy');
}
export function curbFinds() {
  chalk();
  group(9.586, -0.11743, 1.728, 0.441, link);
  for (let k = 0; k < 93; k++) {
    const d = rnd(0.005, 0.025),
      x = k % 2 ? rnd(-3.703, 0.484) : rnd(11.302, 15.218);
    add(
      'seed',
      x,
      0.00018,
      rnd(-21.214, 15.822),
      d * 1.3,
      0.0014,
      d,
      k % 3 ? 0x423d36 : 0x928c7a,
      'white',
      0,
      k,
      0,
      'petal',
    );
  }
  for (let j = 0; j < 4; j++) {
    const x = [0.315, 1.474, 11.515, 13.812][j],
      z = [2.107, -17.218, -13.41, 1.715][j];
    group(x, 0.00072, z, j * 0.761, () => {
      for (let k = 0; k < 14; k++) {
        const a = 0.014 * k - 0.01;
        line(
          0.00122 * sin(k * 1.2),
          0,
          a * 0.276,
          0.00122 * sin(k * 1.2 + 1.2),
          0,
          (a + 0.014) * 0.276,
          0.00045,
          0x865429,
          'rod',
        );
      }
      line(0.0003, 0, -0.0026, 0.0028, 0, -0.004, 0.00047, brass, 'rod');
      line(0.0028, 0, -0.004, 0.0049, 0, -0.0021, 0.00044, brass, 'rod');
      line(0.0049, 0, -0.0021, 0.0061, 0, 0.046, 0.00043, iron, 'rod');
    });
  }
  group(1.79, -0.11745, -0.127, 0.547, () => {
    pole(0, 0.00042, 0, 0.016, 0.00079, 0x6b271c, 'white', 'metal');
    for (let j = 0; j < 21; j++) {
      const a = (j * tau) / 21;
      add(
        'seed',
        0.0159 * sin(a),
        0.00083,
        0.0159 * cos(a),
        0.004,
        0.00136,
        0.005,
        0xb78e4a,
        'white',
        0.174,
        a,
        0,
        'metal',
      );
    }
    plane(
      0,
      0.00094,
      0,
      0.024,
      0.012,
      0xffffff,
      label('rootBeer', 'UPTOWN|ROOT BEER', null, '#ebc97c', 'Georgia', 2.26),
      0,
      -pi / 2,
    );
  });
  group(9.614, -0.11745, -4.756, 0, () => {
    // The sequin and tail-light chips wash into the joint at the toe.
    for (let j = 0; j < 165; j++) {
      const d = rnd(0.0011, 0.0091);
      add(
        j % 7 ? 'box' : 'pebble',
        -rnd(0.002, 0.193),
        d * 0.316,
        rnd(-0.501, 0.906),
        d,
        d * 0.721,
        d * 0.834,
        j % 7 ? 0x819796 : 0x951615,
        'white',
        rnd(-0.65, 0.75),
        j,
        j * 0.35,
        'dew',
      );
    }
    ring(-0.007, 0.00046, 0.028, 0.0054, 0.00056, 0xc94c28, pi / 2, 0, 'metal');
    add('hub', -0.007, 0.00029, 0.028, 0.0106, 0.00035, 0.0106, 0x8943b2, 'white', 0, 0, 0, 'alloy');
    add('subwayToken', -0.026, 0.00013, 0, 0.682, 0.682, 1, 0xa67741, 'white', -pi * 0.5, 0.18, 0, 'metal');
    plane(-0.026, 0.00176, 0, 0.0152, 0.0152, 0xffffff, 'tokenPress', 0.18, -pi / 2, 0, 'sign');
  });
}
