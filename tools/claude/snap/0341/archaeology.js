import * as T from 'three';
import { add, plane, box, ball, wall, shapes, group, pi, line, solid, ring, pole, canvas } from './render.js';
import { cream, iron, label } from './block.js';
import { cut, earth } from './dig.js';
import { variation } from './street-trees.js';
import { sheet } from './paper.js';
import { profiledSurface } from './contact.js';
const { cos, sin, sqrt, abs } = Math;
const r = variation(67382),
  tau = pi * 2;

// The top of the garden is continuous with a washed-down apron. The
// base also stops at the cut. With the very short near plane a bottom
// face or beam left across it would look like a ceiling.
export function foundation() {
  const { u, depth, w, d } = cut;
  for (const s of [-1, 1]) {
    const q = u + s * w * 0.5,
      k = depth + s * d * 0.5;
    const z = s > 0 ? 18.099 : 10.877;
    box((q + 5 * s) * 0.5, -0.119, -14.488, abs(q - 5 * s), 0.213, 7.222, 0x504133, 'stone');
    box(u, -0.119, -(z + k) * 0.5, w, 0.213, abs(z - k), 0x4b382e, 'stone');
  }
}
function vessel(name, profile, n) {
  shapes[name] = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    n,
  );
}
// The raised strokes of the druggist's lettering are pressed into the
// mould. At grazing incidence the glass itself provides the contrast.
const alphabet = {
  H: '00 04/02 32/30 34',
  S: '30 10 01 12 22 33 24 04',
  T: '00 40/20 24',
  E: '30 00 04 34/02 22',
  R: '04 00 20 31 22 02/12 34',
  N: '04 00 34 30',
  Y: '00 12 32 40/22 24',
  '.': '03 04',
};
function press(text, y, k, R, shade) {
  let x = -text.length * 2.625 * k;
  for (const letter of text) {
    if (alphabet[letter])
      for (const stroke of alphabet[letter].split('/')) {
        let prior;
        for (const code of stroke.split(' ')) {
          const a = (x + (+code[0] + 0.68) * k) / R;
          const p = [sin(a) * R, y - code[1] * k, cos(a) * R];
          if (prior) line(...prior, ...p, 0.46 * k, shade, 'rod');
          add('seed', ...p, 0.93 * k, 0.93 * k, 0.93 * k, shade, 'white', 0, 0, 0, 'bottleglass');
          prior = p;
        }
      }
    x += 5.25 * k;
  }
}
function flasks() {
  // Faceted umbrella ink bottle. The punt and the shoulder have different
  // angular resolutions. Air runs through every neck, down to the heel.
  vessel(
    'umbrellaInk',
    [
      [0, 0.005],
      [0.024, 0.002],
      [0.037, 0.003],
      [0.039, 0.006],
      [0.036, 0.012],
      [0.016, 0.034],
      [0.012, 0.035],
      [0.011, 0.046],
      [0.012, 0.047],
      [0.012, 0.05],
      [0.009, 0.051],
      [0.008, 0.05],
      [0.008, 0.035],
      [0.018, 0.024],
      [0.027, 0.01],
      [0, 0.009],
    ],
    8,
  );
  vessel(
    'chemist',
    [
      [0, 0.008],
      [0.028, 0.0009],
      [0.036, 0.0009],
      [0.042, 0.006],
      [0.042, 0.116],
      [0.041, 0.122],
      [0.038, 0.13],
      [0.031, 0.135],
      [0.023, 0.139],
      [0.018, 0.145],
      [0.017, 0.16],
      [0.021, 0.161],
      [0.021, 0.168],
      [0.02, 0.17],
      [0.014, 0.17],
      [0.013, 0.167],
      [0.013, 0.144],
      [0.014, 0.139],
      [0.037, 0.119],
      [0.037, 0.015],
      [0.029, 0.011],
      [0, 0.01],
    ],
    43,
  );
  const color = 0x548278;
  group(-0.261, 0, 0.635, -0.056, () => {
    add('chemist', 0, 0, 0, 1, 1, 1, color, 'white', 0, 0, 0, 'bottleglass');
    // The two-part mould ends just below the hand finished lip.
    for (let s of [-1, 1]) {
      let p = [0.042 * s, 0.005, 0];
      for (const q of [
        [0.042 * s, 0.122, 0.001],
        [0.037 * s, 0.13, 0.0007],
        [0.022 * s, 0.14, 0.001],
        [0.017 * s, 0.147, 0],
        [0.017 * s, 0.151, 0],
      ]) {
        line(...p, ...q, 0.00072, 0x7aab92, 'rod');
        p = q;
      }
    }
    press('H.STERN', 0.088, 0.00278, 0.04247, 0x80ac92);
    press('N.Y.', 0.063, 0.00272, 0.04251, 0x83ad94);
    for (let k = 0; k < 38; k++) {
      const a = k * 2.4,
        b = r(0.0005, 0.003);
      add(
        'seed',
        0.042 * sin(a),
        r(0.006, 0.12),
        0.042 * cos(a),
        b,
        b * 0.88,
        b * 0.76,
        k % 2 ? 0x947551 : 0xd4bf86,
      );
    }
    solid(0, 0.066, 0, 0.073, 0.132, 0.073);
  });
  for (const [x, z, scale] of [
    [-0.117, 0.682, 1],
    [0.012, 0.621, 0.786],
  ]) {
    add(
      'umbrellaInk',
      x,
      0,
      z,
      1,
      scale,
      1,
      x < 0 ? 0x799976 : 0x374d65,
      'white',
      0.021,
      x * 12,
      0,
      'bottleglass',
    );
    solid(x, 0.014, z, 0.053, 0.028, 0.053);
    ring(x, 0.048 * scale, z, 0.011, 0.00084, 0x88a17a, pi * 0.5, 0, 'bottleglass');
  }
  vessel(
    'stoneware',
    [
      [0, 0.001],
      [0.054, 0.001],
      [0.059, 0.01],
      [0.06, 0.145],
      [0.057, 0.162],
      [0.031, 0.187],
      [0.027, 0.193],
      [0.028, 0.213],
      [0.036, 0.214],
      [0.036, 0.227],
      [0.023, 0.227],
      [0.021, 0.223],
      [0.022, 0.19],
      [0.046, 0.146],
      [0.042, 0.022],
      [0, 0.019],
    ],
    37,
  );
  add('stoneware', -0.463, 0, 0.736, 1, 1, 1, 0xd4cfc3, 'granite', 0, -0.52, 0, 'porcelain');
  solid(-0.463, 0.092, 0.736, 0.093, 0.185, 0.093);
  for (let k = 0; k < 51; k++) {
    const a = r(0, tau),
      d = r(0.001, 0.014);
    add(
      'pebble',
      -0.463 + 0.059 * sin(a),
      r(0.01, 0.151),
      0.736 + 0.059 * cos(a),
      d,
      d * 1.44,
      d * 0.56,
      k % 3 ? 0x78624a : 0x85725d,
      'white',
      0,
      a,
    );
  }
}
export function wash() {
  flasks();
  group(0.273, 0.002, 0.711, 0.435, () => {
    line(0.009, 0.012, 0, -0.121, 0.005, 0.031, 0.0054, 0xd8d0b8, 'pole');
    add('cap', 0, 0.021, 0, 0.029, 0.038, 0.028, 0xdacdb8, 'white', pi + 0.127, 0.09, -0.174);
    pole(0.003, 0.04, -0.002, 0.011, 0.0009, 0x422922);
    add('pole', -0.121, 0.005, 0.031, 0.005, 0.001, 0.005, 0x4c4135, 'white', 0.02, 0.224, pi / 2);
    for (let j = 0; j < 3; j++) ring(0.003, 0.035 + 0.002 * j, -0.002, 0.014, 0.00081, 0xb2a388, pi / 2);
  });
  // A screen leans against a sack of screened soil.
  group(0.569, 0, 0.868, -0.712, () => {
    const c = 0xa47c4f;
    sheet(
      0,
      0,
      0,
      0.549,
      0.381,
      label('sieveBag', 'CATSKILL GRAIN|    50 LB   •   FEED', '#c6a776', '#735138', 'Times', 1.66),
      0,
      0.0096,
    );
    for (let j = 0; j < 103; j++) {
      const t = r(0, tau),
        d = r(0, 1),
        w = r(0.03, 0.095);
      add(
        'pebble',
        cos(t) * d * 0.166,
        0.024 + (1 - d) * 0.083,
        sin(t) * d * 0.137,
        w,
        w * 0.824,
        w * 0.903,
        0x6f5145,
        'humus',
        r(0, pi),
        t,
      );
    }
    for (let s of [-1, 1]) {
      box(0.172 * s, 0.156, 0, 0.022, 0.056, 0.268, c, 'wood');
      box(0, 0.156, 0.133 * s, 0.363, 0.052, 0.018, c, 'wood');
    }
    for (let i = -19; i <= 19; i++)
      line(i * 0.0084, 0.135, 0.128, i * 0.0084, 0.135, -0.128, 0.00071, iron, 'rod');
    for (let i = -15; i <= 15; i++)
      line(-0.163, 0.136, i * 0.008, 0.163, 0.136, i * 0.008, 0.00074, iron, 'rod');
    solid(0, 0.081, 0, 0.335, 0.163, 0.266);
    line(-0.306, 0.018, 0.028, -0.381, 0.049, 0.181, 0.016, 0x7d3621, 'pole');
    add('cap', -0.293, 0.014, -0.033, 0.091, 0.017, 0.173, 0x96866d, 'white', -0.076, -0.446, 0, 'metal');
  });
}
function kitchen() {
  // A surviving corner of blue underglaze transferware with a willow,
  // the fragments of a rim, and a shell exposed in section.
  canvas('willow', 212, 192, (c, w, h) => {
    c.fillStyle = '#ddd8c4';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#254682';
    c.lineWidth = 3;
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.arc(121, 279, 132 + j * 5, 0, tau);
      c.stroke();
    }
    for (let k = 0; k < 24; k++) {
      const a = k * 0.072 + 3.93;
      c.save();
      c.translate(121 + 161 * cos(a), 279 + 161 * sin(a));
      c.rotate(a + pi / 2);
      c.beginPath();
      c.moveTo(-7, -4);
      c.lineTo(0, 6);
      c.lineTo(7, -4);
      c.stroke();
      c.restore();
    }
    c.lineWidth = 2;
    for (let n = 0; n < 26; n++) {
      c.beginPath();
      c.moveTo(89, 74);
      c.bezierCurveTo(112, 12, 87 + n * 3, -14, 100 + n * 3, 76);
      c.stroke();
    }
    c.fillRect(82, 5, 7, 76);
    c.fillRect(55, 85, 119, 2);
    for (let n = 0; n < 4; n++) {
      c.fillRect(0, 26 + n * 21, 37 + n * 6, 7);
      c.fillRect(2, 12 + n * 21, 27, 15);
    }
  });
  const a = new T.Shape();
  for (const [j, [x, y]] of [
    [-0.037, 0.019],
    [-0.016, 0.046],
    [0.013, 0.034],
    [0.041, 0.035],
    [0.034, -0.026],
    [-0.009, -0.046],
    [-0.023, -0.021],
  ].entries())
    a[j ? 'lineTo' : 'moveTo'](x, y);
  const g = (shapes.shard = new T.ExtrudeGeometry(a, {
    bevelSize: 0.00076,
    bevelThickness: 0.00098,
    depth: 0.004,
    bevelSegments: 2,
  }));
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    uv.setXY(i, 0.5 + x / 0.091, 0.5 + y / 0.108);
    p.setZ(i, p.getZ(i) + x * x * 3.68);
  }
  g.computeVertexNormals();
  add('shard', 0.093, -0.186, -0.337, 1, 1, 1, 0xffffff, 'willow', -0.288, 0.204, 0.378, 'porcelain');
  group(-0.094, -0.184, -0.333, 0.127, () => {
    for (let k = 0; k < 12; k++) {
      const q = k * 0.0026;
      add(
        'seed',
        -0.005 + q * 0.3,
        -q * 0.4,
        0.004 + q * 0.293,
        0.036 + q * 1.427,
        0.073,
        0.011,
        k % 3 ? 0xc1bbac : 0x938673,
        'white',
        -0.321,
        0.419,
        -0.25,
        'porcelain',
      );
    }
    line(-0.021, -0.02, 0.006, 0.02, -0.041, 0.011, 0.00185, 0xe8d6ae, 'rod');
  });
  for (let i = 0; i < 9; i++)
    add(
      'pebble',
      r(-0.27, 0.27),
      r(-0.226, -0.135),
      -0.331,
      0.018,
      0.024,
      0.011,
      0xf5e4bc,
      'white',
      -0.498,
      i * 0.29,
      i * 2.4,
    );
}
function fill(x, y, w, h, d, c) {
  for (let k = 0; k < 84; k++) {
    const l = r(0.006, 0.031);
    add(
      'pebble',
      x + r(-w / 2, w / 2),
      y + r(-0.51, 0.51) * h,
      d + r(-0.006, 0.008),
      l,
      l * r(0.288, 1.021),
      l * 0.74,
      k % 3 ? c : 0x534131,
      'white',
      k,
      k * 0.09,
    );
  }
}
function stratigraphy(span) {
  for (const [y, h, tint] of [
    [-0.04, 0.08, 0x714a28],
    [-0.107, 0.054, 0xb1a49a],
    [-0.216, 0.166, 0x533021],
  ]) {
    box(0, y, -0.023, span, h, 0.044, tint, 'granite');
    fill(0, y, span, h, -0.002, tint);
  }
  for (let k = 0; k < 18; k++) {
    const x = r(-span * 0.5, span * 0.5);
    let p = [x, 0, -0.001];
    for (let j = 0; j < 7; j++) {
      const q = [p[0] + r(-0.013, 0.013), p[1] - r(0.006, 0.019), p[2] + r(-0.004, 0.006)];
      line(...p, ...q, 0.0024 - j * 0.00026, 0xb38d5c, 'twig');
      p = q;
    }
  }
}
export function trench() {
  const { u, depth, w, d, apron, bottom } = cut;
  const a = (10 / 11 - w - 0.006) * 0.5,
    b = (7.01 / 8 - d - 0.006) * 0.5;
  const stone = 0x906d52;
  group(u, 0, -depth, 0, () =>
    profiledSurface(() => {
      // Replace the flag's rim without laying any other surface over the mouth.
      for (const s of [-1, 1]) {
        box(s * (w + a) * 0.5, -0.05, 0, a, 0.1, d + 2 * b, stone, 'stone');
        box(0, -0.05, s * (d + b) * 0.5, w, 0.1, b, stone, 'stone');
      }
      const pitch = Math.atan2(-bottom, apron);
      const slope = (shapes.spoil = new T.PlaneGeometry(w, Math.hypot(apron, bottom), 28, 36).rotateX(
        -pi / 2 - pitch,
      ));
      const p = slope.attributes.position;
      for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + r(-0.00023, 0.00017));
      slope.computeVertexNormals();
      add('spoil', 0, bottom * 0.5, (d - apron) * 0.5, 1, 1, 1, 0xdbc59b, 'humus');
      box(0, bottom - 0.019, 0, w, 0.038, d, 0xb49773, 'humus');
      for (let k = 0; k < 310; k++) {
        const v = r(-d * 0.5, d * 0.5),
          x = r(-w * 0.5, w * 0.5);
        const size = abs(x) > 0.184 ? r(0.006, 0.038) : r(0.001, 0.005);
        add(
          'pebble',
          x,
          earth(-v),
          v,
          size,
          0.61 * size,
          0.77 * size,
          [0x93673c, 0x42271a, 0xcdb692, 0x594c45][k % 4],
          'white',
          k,
          1.2 * k,
        );
      }
      for (let s of [-1, 1]) group(-s * (w * 0.5 - 0.024), 0, 0, (s * pi) / 2, () => stratigraphy(d));
      group(0, 0, -d * 0.5 + 0.024, 0, () => stratigraphy(w - 0.044));
      // Radial brick lining curves forward at the sides of the cut.
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.172;
        solid(0.489 * sin(a), -0.275, -0.303 + 0.489 * (1 - cos(a)), 0.079, 0.065, 0.089);
        box(
          0.489 * sin(a),
          -0.275,
          -0.303 + 0.489 * (1 - cos(a)),
          0.071,
          0.068,
          0.086,
          [0x893722, 0xb24930, 0x91422d, 0xa74728][(j + 3) & 3],
          'fieldRed',
          -a,
          0.021,
          -0.025 * cos(j),
        );
      }
      kitchen();
      // Half a brush handle, showing the vacant tufts. The leg is glazed
      // bisque above a painted boot, the knee broken clean off.
      group(-0.302, -0.182, -0.196, 0.776, () => {
        box(0, 0, 0, 0.12, 0.011, 0.009, 0xccb781, 'white', 0, 0, -0.081);
        for (let k = 0; k < 10; k++)
          for (let s of [-1, 1])
            add(
              'pole',
              -0.053 + k * 0.0036,
              0.0033 + s * 0.002 - k * 0.00029,
              0.005,
              0.00183,
              0.0008,
              0.00183,
              0x34291c,
              'white',
              pi / 2,
            );
      });
      group(0.218, -0.181, -0.326, -0.47, () => {
        add('cap', 0, 0, 0, 0.031, 0.073, 0.032, 0xe4c9b1, 'white', 0.753, 0, 0.277, 'porcelain');
        ball(0.013, -0.031, -0.019, 0.028, 0.021, 0.046, 0x635049, 'white', 'porcelain');
        add(
          'cap',
          0.008,
          -0.022,
          -0.014,
          0.029,
          0.022,
          0.026,
          0x44352f,
          'white',
          0.61,
          0,
          0.277,
          'porcelain',
        );
        for (let i = 0; i < 3; i++)
          ball(0.011 + i * 0.0017, -0.014 - i * 0.004, 0.002, 0.002, 0.002, 0.002, 0xf8d3aa);
      });
      ball(0.128, bottom + 0.011, -0.201, 0.022, 0.022, 0.022, 0xb5815f, 'white', 'porcelain');
      for (let j = 0; j < 4; j++)
        ring(
          0.128,
          bottom + 0.009 + j * 0.00088,
          -0.201,
          0.01095,
          0.00038,
          j === 2 ? 0x29485d : cream,
          pi * 0.5 + 0.36,
        );
      solid(0.128, bottom + 0.009, -0.201, 0.017, 0.018, 0.017);
      line(-0.174, -0.202, -0.346, -0.139, -0.196, -0.261, 0.0045, 0xf6e0ba, 'pole');
      add('pole', -0.139, -0.196, -0.261, 0.0038, 0.0007, 0.0038, 0x453326, 'white', pi / 2, -0.404);
    }),
  );
}
