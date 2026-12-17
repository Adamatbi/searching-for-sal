import * as T from 'three';
import { add, box, solid, group, pi, canvas, shapes, ring, line } from './render.js';
import { eased } from './edges.js';
const { sin, cos } = Math;
const tau = 2 * pi;
const black = 0x171614,
  nickel = 0xada99e;
const spun = (key, points, n = 48) => {
  const g = (shapes[key] = new T.LatheGeometry(
    points.map((p) => new T.Vector2(...p)),
    n,
  ));
  return g;
};

// Each spoke section has two flats and a pair of bevels. Inset the boss
// so the casting curves away from the lens before it catches the rim.
function castSpokes(style) {
  const count = [11, 6, 5, 8, 7][style];
  const widths = [0.024, 0.021, 0.031, 0.018, 0.015];
  const split = style === 1 || style === 4;
  const pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j < count; j++)
    for (const fork of split ? [-1, 1] : [1]) {
      const base = (tau * j) / count;
      const w = widths[style];
      let row = 0;
      for (const [r, y, q] of [
        [0.061, 0.061, 1.05],
        [0.083, 0.078, 1.15],
        [0.112, 0.098, 0.864],
        [0.176, 0.111, 0.779],
        [0.197, 0.109, 1.054],
        [0.203, 0.092, 1.167],
      ]) {
        const angle = base + (split ? fork * (r - 0.034) * 1.13 : style === 2 ? (r - 0.071) * 0.522 : 0.016);
        let previous = -1;
        for (const [p, depth] of [
          [-1, -0.017],
          [-0.84, -0.004],
          [-0.61, 0],
          [0.63, 0.001],
          [0.9, -0.003],
          [1, -0.019],
          [0.72, -0.033],
          [-0.72, -0.033],
          [-1, -0.017],
        ]) {
          const k = pos.length / 3;
          pos.push(
            r * sin(angle) + p * w * q * cos(angle),
            y + depth,
            r * cos(angle) - p * w * q * sin(angle),
          );
          uv.push(0.5 + 0.5 * p, (r - 0.06) * 7);
          if (row && previous !== -1) idx.push(k - 10, k - 9, k, k, k - 1, k - 10);
          previous = k;
        }
        row++;
      }
    }
  const geo = (shapes['forged' + style] = new T.BufferGeometry());
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
}
export function foundry() {
  const tyre = [
    [0.215, 0.099],
    [0.221, 0.109],
    [0.224, 0.115],
    [0.228, 0.116],
    [0.234, 0.115],
    [0.251, 0.121],
    [0.272, 0.124],
    [0.292, 0.118],
    [0.306, 0.11],
    [0.318, 0.104],
    [0.329, 0.094],
    [0.336, 0.079],
  ];
  const profile = tyre.slice();
  for (const z of [0.052, 0.014, -0.024, -0.059])
    profile.push(
      [0.337, z + 0.006],
      [0.337, z + 0.003],
      [0.329, z + 0.002],
      [0.329, z - 0.002],
      [0.337, z - 0.004],
    );
  profile.push(
    ...tyre
      .slice()
      .reverse()
      .map(([r, y]) => [r, -y]),
  );
  const g = spun('tyre', profile, 52);
  const u = g.attributes.uv;
  for (let j = 0; j < u.count; j++) {
    const k = j % profile.length;
    const v =
      k < tyre.length
        ? 0.005 + (0.374 * (profile[k][0] - 0.215)) / 0.121
        : k >= profile.length - tyre.length
          ? 0.992
          : 0.672 - (0.273 * profile[k][1]) / 0.077;
    u.setXY(j, 1 - u.getX(j), v);
  }
  // Named apart from the homes' 'bead', a small sphere. Sharing the name
  // turned every fruit and lamp bulb upstairs into a wheel rim.
  spun('rimBead', [
    [0.213, -0.103],
    [0.221, -0.098],
    [0.22, 0.089],
    [0.226, 0.099],
    [0.225, 0.107],
    [0.222, 0.112],
    [0.212, 0.112],
    [0.211, 0.106],
    [0.203, 0.106],
    [0.202, 0.083],
    [0.19, 0.074],
    [0.189, 0.033],
    [0.205, 0.024],
    [0.207, -0.096],
    [0.213, -0.103],
  ]);
  spun(
    'boss',
    [
      [0.077, 0.011],
      [0.085, 0.037],
      [0.081, 0.066],
      [0.073, 0.081],
      [0.042, 0.086],
      [0.037, 0.093],
      [0.026, 0.093],
      [0, 0.096],
    ],
    32,
  );
  for (let i = 0; i < 5; i++) castSpokes(i);
  canvas(
    'moulded',
    2048,
    328,
    (c, w, h) => {
      c.fillStyle = '#212021';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 32) {
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(i, 114);
          c.lineTo(i + 19 * s, 113 + 59 * s);
          c.lineTo(i + 13 * s, 113 + 88 * s);
          c.lineTo(i + 14 * s, 113 + 111 * s);
          c.lineWidth = 5;
          c.strokeStyle = '#100f0e';
          c.stroke();
          c.beginPath();
          c.moveTo(i + 5, 114);
          c.lineTo(i + 24 * s, 113 + 60 * s);
          c.lineWidth = 1.6;
          c.strokeStyle = '#514d47';
          c.stroke();
        }
      }
      c.fillStyle = '#252526';
      c.fillRect(0, 216, w, 112);
      function impress(text, x, y, size) {
        c.font = 'bold ' + size + 'px Arial';
        c.textAlign = 'center';
        for (const [d, ink] of [
          [2, '#100f0e'],
          [-1, '#757069'],
          [0, '#3b3938'],
        ]) {
          c.fillStyle = ink;
          c.fillText(text, x + d * 0.242, y + d);
        }
      }
      for (const y of [221, 232, 301, 307, 312]) {
        c.fillStyle = '#141413';
        c.fillRect(0, y, w, 3);
        c.fillStyle = '#454241';
        c.fillRect(0, y, w, 1);
      }
      for (let j = 0; j < 512; j++) {
        c.fillStyle = j % 4 ? '#403f3c' : '#4f4b42';
        c.fillRect(4 * j, 223, 1, 8);
      }
      impress('HUDSON', 229, 285, 45);
      impress('225 / 55  R17', 762, 278, 35);
      impress('98 V     •     M + S', 760, 297, 13);
      impress('ALL SEASON', 1252, 283, 38);
      impress('STEEL BELTED RADIAL', 1753, 268, 22);
      impress('DOT   HF7   0825    TUBELESS', 1753, 292, 19);
      for (let x = 448; x < w; x += 482) impress('▶', x, 272, 18);
    },
    false,
    468000,
  );
}
function disc(x, d, w, colour, mode = 'alloy') {
  add('hub', 0, 0, x, d, w, d, colour, 'white', pi / 2, 0, 0, mode);
}
// Work on a local XY wheel face. The tread and tyre lettering turn
// with the rim but the brake caliper is attached to the stationary axle.
export function wheel(s, z, type, i) {
  const x = s * 0.836,
    theta = (i * 2.398 + z * 3.017 + s * 0.153) % tau;
  const style = i === 0 ? 0 : i === 1 ? 1 : i === 2 ? 2 : (i * 3 + type) % 5;
  const silver = [0xb7b3ac, 0xbab4ad, 0xc4c0b5, 0x908f8b, 0x999b9d][style];
  group(x, 0.336, z, (s * pi) / 2, () => {
    const spin = (name, c, map, mode, turn = theta) =>
      add(name, 0, 0, 0, 1, 1, 1, c, map, -turn, pi / 2, pi / 2, mode);
    // Axle in this frame points toward the viewer (+Z).
    spin('tyre', 0xffffff, 'moulded', 'sidewall');
    spin('rimBead', silver, 'white', 'alloy');
    spin('boss', nickel, 'white', 'alloy');
    spin('forged' + style, silver, 'white', 'alloy');
    disc(-0.068, 0.376, 0.015, 0x26221f, 'lit');
    disc(-0.029, 0.327, 0.024, 0x77716b);
    disc(-0.014, 0.185, 0.061, 0x594638, 'lit');
    for (const r of [0.112, 0.141, 0.154]) ring(0, 0, -0.015, r, 0.0016, 0x4e463d);
    eased(0.126 * s, 0.023, 0.004, 0.061, 0.141, 0.073, type === 2 ? 0x962f23 : 0x423e3b, 0, 0, -s * 0.192);
    box(0.133 * s, 0.021, 0.044, 0.023, 0.106, 0.009, 0xaaa39a, 'white', 0, 0, -s * 0.192);
    disc(0.097, 0.066, 0.008, 0x2a2a29);
    disc(0.103, 0.046, 0.006, nickel);
    disc(0.105, 0.036, 0.006, black);
    for (let j = 0; j < 5; j++) {
      const a = (tau * j) / 5 + theta;
      const X = 0.056 * cos(a),
        Y = 0.056 * sin(a);
      add('pole', X, Y, 0.087, 0.031, 0.008, 0.031, 0x2b2721, 'white', pi / 2);
      add('nut', X, Y, 0.097, 0.017, 0.017, 0.017, 0xd2c9b7, 'white', -a, pi / 2, pi / 2, 'alloy');
      add('nut', X, Y, 0.106, 0.011, 0.001, 0.011, 0x5c524b, 'white', -a, pi / 2, pi / 2, 'alloy');
    }
    // Schrader stem, balance weight and a few millimetres of curb rash.
    const a = theta + pi / [11, 6, 5, 8, 7][style];
    line(0.19 * cos(a), 0.19 * sin(a), 0.085, 0.186 * cos(a), 0.186 * sin(a), 0.129, 0.0058, black, 'pole');
    add('nut', 0.186 * cos(a), 0.186 * sin(a), 0.132, 0.013, 0.014, 0.013, 0x383635, 'white', pi / 2);
    box(-0.208 * cos(a), -0.208 * sin(a), 0.112, 0.016, 0.036, 0.009, 0x716d68, 'white', 0, 0, a);
    if (s > 0 || i % 2)
      for (let k = 0; k < 5; k++) {
        const t = theta + k * 0.091;
        box(
          0.218 * cos(t),
          0.218 * sin(t),
          0.113,
          0.0038 + 0.003 * sin(k * 1.7),
          0.014 + 0.006 * cos(k),
          0.002,
          0x78736c,
          'white',
          0,
          0,
          t + 0.072 * cos(2 * k),
        );
      }
  });
  solid(s * 0.836, 0.336, z, 0.249, 0.672, 0.674);
}
