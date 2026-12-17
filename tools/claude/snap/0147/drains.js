import { box, add, ball, ring, pole, plane, line, solid, pi, group } from './render.js';
import { variation } from './street-trees.js';
import { label, cream, brass } from './block.js';
import { scuppers, blisters } from './bitumen.js';
import { blade } from './vines.js';

const cast = 0x3a3330,
  lead = 0x675a4b,
  rust = 0x804225;
const { sin, cos } = Math;
export function ballast(id) {
  const [x, d] = scuppers[id],
    r = variation(711706 + id);
  group(x, 0, -d, 0, () => {
    pole(0, 0.003, 0, 0.148, 0.006, 0x423832);
    ring(0, 0.009, 0, 0.132, 0.016, lead, pi / 2);
    ring(0, 0.021, 0, 0.142, 0.006, cast, pi / 2);
    solid(0, 0.076, 0, 0.24, 0.143, 0.243);
    for (let i = 0; i < 20; i++) {
      const a = i * 0.1 * pi;
      const x = sin(a),
        z = cos(a);
      line(0.129 * x, 0.021, 0.129 * z, 0.119 * x, 0.092, 0.119 * z, 0.007, cast, 'twig');
      line(
        0.119 * x,
        0.092,
        0.119 * z,
        0.061 * x,
        0.157,
        0.061 * z,
        0.007,
        i % 4 === 1 ? rust : cast,
        'twig',
      );
      if (i % 5 === 0) add('pole', x * 0.173, 0.012, z * 0.173, 0.023, 0.016, 0.023, rust);
    }
    ring(0, 0.093, 0, 0.118, 0.006, cast, pi / 2);
    pole(0, 0.161, 0, 0.067, 0.016, lead);
    ring(0, 0.168, 0, 0.061, 0.004, cast, pi / 2);
    pole(0, 0.172, 0, 0.011, 0.008, rust);
    for (let i = 0; i < ((id % 3) + 1) * 7; i++) {
      const a = i * 2.4 + id,
        w = r(0.084, 0.213),
        radius = 0.144 + 0.009 * i;
      plane(
        sin(a) * radius,
        0.008 + r(0.0, 0.014),
        radius * cos(a),
        w,
        w,
        [0xeb9428, 0xb65121, 0xba862d, 0x853024][i % 4],
        'maple',
        a,
        -1.436 + r(-0.081, 0.061),
        r(-0.044, 0.043),
      );
    }
    for (let i = 0; i < 64; i++) {
      const a = r(0, pi * 2),
        x = sin(a) * r(0.16, 0.266),
        z = cos(a) * r(0.16, 0.266),
        b = r(0.005, 0.03);
      add('pebble', x, 0.006, z, b, 0.011, b * 1.33, [0x76803a, 0x4e531c, 0x74743d][i % 3]);
    }
    for (let i = 0; i < 9; i++) {
      const a = r(0, 6.283);
      blade(
        0.172 * sin(a),
        0.011,
        0.177 * cos(a),
        r(0.024, 0.061),
        0.017,
        a,
        r(-0.987, -0.186),
        0x8c9934,
        'lanceolate',
      );
    }
    // Fine roof ballast displaced by the last shower.
    for (let i = 0; i < 189; i++) {
      const a = r(0, pi * 2),
        m = r(0.416, 1.412),
        x = sin(a) * m,
        z = cos(a) * m,
        b = r(0.0021, 0.023);
      if (d - z < 0.38 || Math.abs(x + scuppers[id][0]) > 4.753) continue;
      add(
        'pebble',
        x,
        b * 0.121,
        z,
        b,
        0.52 * b,
        r(0.631, 1.74) * b,
        [0x987558, 0x75634f, 0xc1b096, 0x4c4542, 0x8c8171][i % 5],
        'stone',
        0.15,
        a,
        0.13,
      );
    }
  });
  for (let [u, z, w, d, h] of blisters[id]) ball(u, 0, -z, w * 2, h * 2, d * 2, 0x413c39, 'stone');
}
export function certificate(id, r, legs, h) {
  const y = legs + 0.478 * h;
  const year = id === 0 ? 1976 : id === 3 ? 1981 : 2007;
  group(0, y, -r - 0.086, pi, () => {
    box(0, 0, 0, 0.474, 0.249, 0.032, 0x423c31);
    plane(
      0,
      0,
      0.017,
      0.449,
      0.239,
      0xffeece,
      label(
        'service' + id,
        'S. KAPLAN & SONS|CEDAR TANK CO.   •   NY|NO. ' + (519 + 37 * id) + '     ' + year,
        '#263a35',
        '#ffe0a2',
        'Georgia',
        1.878,
      ),
      0,
      0,
      0,
      'sign',
    );
    for (let s of [-1, 1])
      for (let t of [-1, 1]) ball(0.218 * s, 0.109 * t, 0.024, 0.018, 0.018, 0.011, brass);
  });
  const rand = variation(id + 846);
  // Blackened wet staves over the groundward side of the seam.
  for (let j = 0; j < 54; j++) {
    const a = rand(-0.473, 0.991),
      d = rand(0.077, 0.341),
      b = r + 0.056;
    box(
      sin(a) * b,
      legs + d * 0.5,
      b * cos(a),
      0.028,
      d,
      0.004,
      [0x554836, 0x685342, 0x594430][j % 3],
      'wood',
      a,
    );
  }
  for (let j = 0; j < 280; j++) {
    const a = rand(0, pi * 2),
      b = r + rand(-0.151, 0.072),
      w = rand(0.003, 0.044);
    add(
      'pebble',
      b * sin(a),
      0.003,
      b * cos(a),
      w,
      0.33 * w,
      w * 1.33,
      [0x353524, 0x373e29, 0x393534, 0x353429][j % 4],
      'stone',
    );
  }
  if (id === 7) {
    for (let k = 0; k < 152; k++) {
      const a = rand(0, pi * 2),
        x = 0.691 + rand(0.219, 0.391) * sin(a),
        z = rand(0.147, 0.262) * cos(a);
      add('pebble', x, 0.004, z, 0.021, 0.008, 0.034, k % 3 ? 0x4f661d : 0x7c8c31, 'stone');
      if (k % 6 === 0) blade(x, 0.007, z, 0.049, 0.012, a, rand(-1.254, -0.171), 0x737c22, 'lanceolate');
    }
  }
}
// A coat hanger now serves as the strain relief on the flat twin-lead.
export function aerial() {
  const x = 3.851,
    z = -4.978;
  pole(x, 2.358, z, 0.026, 4.368, 0x8e928f, 'white', 'metal');
  pole(x, 0.233, z, 0.064, 0.477, lead);
  for (let y of [0.693, 1.366]) box(x, y, z + 0.182, 0.546, 0.043, 0.381, cast);
  for (let [a, b, d] of [
    [2.711, 0.231, -0.132],
    [4.207, 1.117, -4.376],
    [4.923, 0.318, -5.363],
  ]) {
    line(x, 3.281, z, a, b, d, 0.005, 0x9e9292, 'twig');
    box(a, b, d, 0.078, 0.096, 0.086, cast);
  }
  group(x, 4.361, z, -0.576, () => {
    box(0, 0, 0, 2.637, 0.033, 0.042, lead);
    for (let j = 0; j < 10; j++) box(-1.217 + 0.267 * j, 0, 0, 0.022, 0.021, 1.558 - 0.113 * j, 0xb0aeab);
    line(-0.689, 0, -0.483, -0.669, -0.117, 0, 0.009, brass);
    line(-0.689, 0, 0.483, -0.669, -0.117, 0, 0.009, brass);
    line(-0.669, -0.117, 0, 0, -0.152, 0, 0.01, cast);
  });
  let a = x,
    b = 4.208,
    d = z;
  for (const [u, y, v] of [
    [x + 0.073, 3.517, z - 0.116],
    [x - 0.191, 2.999, z - 0.118],
    [x - 0.09, 2.41, z],
    [x + 0.067, 0.188, z],
    [3.364, 0.054, -4.118],
    [2.824, 0.014, -0.571],
    [2.733, 0.351, -0.139],
    [2.733, 0.351, 0.217],
    [2.733, -0.772, 0.248],
    [2.701, -1.061, 0.281],
    [2.511, -1.126, 0.076],
  ]) {
    line(a, b, d, u, y, v, 0.008, 0x28262a, 'twig');
    a = u;
    b = y;
    d = v;
  }
}
