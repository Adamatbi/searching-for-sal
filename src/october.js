import { band } from './perches.js';
import { point } from './render.js';
// What the rain left on Hudson. Each find sits on its own unobstructed
// end of a tree pit. The yaw is towards the broken section of stone.
import * as T from 'three';
import {
  add,
  shapes,
  canvas,
  box,
  pole,
  ball,
  plane,
  group,
  line,
  ring,
  pi,
  animateParts,
  solid,
} from './render.js';
import { label, iron, cream } from './block.js';
import { variation } from './street-trees.js';
import { sheet } from './paper.js';
const { sin, cos } = Math,
  tau = 2 * pi,
  rand = variation(261029);
const seed = (x, y, z, w, h, d, c) => add('seed', x, y, z, w, h, d, c);
const stitch = (p, q, r, c) => line(...p, ...q, r, c, 'rod');

function herb() {
  const g = (shapes.basil = new T.PlaneGeometry(1, 1, 8, 16));
  const v = g.attributes.position;
  for (let j = 0; j < v.count; j++) {
    const x = v.getX(j),
      t = v.getY(j) + 0.5;
    const wave = sin(pi * t) ** 0.728;
    const d = (0.059 * cos(32 * t + 3 * Math.abs(x)) + 0.121 * Math.abs(x)) * wave;
    v.setXYZ(j, x * wave, 0.52 * t - 0.887 * t * t + 0.091 * t * t * t - d + 0.18 * wave, t);
  }
  g.computeVertexNormals();
  canvas('frost', 128, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, h, 21, 0);
    ['#51591a', '#8eaa45', '#b0bc68', '#736a25', '#2a231d'].forEach((s, j) =>
      g.addColorStop([0, 0.28, 0.67, 0.84, 1][j], s),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1650; i++) {
      const z = rand(0, 200),
        k = rand(0.18, 1 + (1 - z / h) ** 6 * 11);
      c.fillStyle = z < 40 ? '#33190984' : i % 3 ? '#ffde9254' : '#2920036a';
      c.fillRect(rand(0, w), z, k * 1.4, k);
    }
    c.strokeStyle = '#e9ec92b8';
    for (let s of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const y = j * 24 + 26;
        c.lineWidth = 1.22;
        c.beginPath();
        c.moveTo(64, y);
        c.quadraticCurveTo(64 + s * 45, y - 7, 64 + s * 60, y - 39);
        c.stroke();
      }
    c.fillStyle = '#e0d08a';
    c.fillRect(62, 1, 3, 199);
  });
}

export function pot() {
  herb();
  const profiles = [
    [0.037, 0],
    [0.052, 0],
    [0.052, 0.006],
    [0.047, 0.009],
    [0.072, 0.093],
    [0.082, 0.094],
    [0.083, 0.119],
    [0.081, 0.123],
    [0.075, 0.122],
    [0.069, 0.111],
    [0.065, 0.097],
    [0.057, 0.033],
    [0, 0.024],
  ];
  shapes.cotto = new T.LatheGeometry(
    profiles.map((v) => new T.Vector2(...v)),
    42,
  );
  add('cotto', 0, 0, 0, 1, 1, 1, 0xcb723e);
  pole(0, 0.107, 0, 0.067, 0.007, 0x684638, 'humus');
  solid(0, 0.051, 0, 0.102, 0.11, 0.105);
  ring(0, 0.093, 0, 0.075, 0.0017, 0x71311b, pi / 2);
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4,
      L = rand(0.066, 0.13);
    let p = [sin(a) * 0.013, 0.107, cos(a) * 0.017];
    for (let k = 0; k < 6; k++) {
      const d = i ? (L * (k + 1)) / 6 : 0.013;
      const v = [sin(a) * d, p[1] + 0.027 + rand(-0.009, 0.01), cos(a) * d];
      line(...p, ...v, 0.0026 - k * 0.000184, i % 2 ? 0x765b29 : 0x858436, 'twig');
      if (k !== 1 || !i)
        for (const side of [0, pi]) {
          const s = rand(0.043, 0.081) * (1 - 0.097 * k);
          add(
            'basil',
            ...v,
            s * 0.61,
            s,
            s,
            k === 1 ? 0x6b4433 : 0xfff8d5,
            'frost',
            rand(-0.13, 0.361),
            a + side + k * 1.57,
            rand(-0.46, 0.45),
            'petal',
          );
        }
      p = v;
    }
    if (i === 2) continue;
    // The little paired calyces dry down the stem from the bottom.
    animateParts(
      ...p,
      (m, t) => m.makeRotationZ(0.064 * sin(t * 1.86 + a) * (0.61 + 0.39 * sin(3.78 * t))),
      () => {
        stitch(p, [p[0], p[1] + 0.071, p[2]], 0.0014, 0x845422);
        for (let k = 0; k < 8; k++)
          for (let n = 0; n < 5; n++) {
            const r = 0.0046 - k * 0.00031,
              b = a + (n * tau) / 5 + k * 0.75;
            add(
              'seed',
              p[0] + r * sin(b),
              p[1] + k * 0.0091,
              p[2] + r * cos(b),
              0.0035,
              0.0054,
              0.005,
              n % 2 ? 0x7d4e2c : 0xb4985d,
              'white',
              -0.79,
              b,
            );
          }
        seed(p[0], p[1] + 0.073, p[2], 0.004, 0.009, 0.004, 0xd4b48a);
      },
      5,
    );
  }
  group(0.017, 0.107, 0.056, 0.24, () => {
    box(0, 0.035, 0, 0.011, 0.075, 0.001, 0xe2d5c1);
    box(0, 0.069, 0, 0.054, 0.029, 0.002, 0xfff8dd);
    plane(
      0,
      0.069,
      0.00126,
      0.0538,
      0.0288,
      0xffffff,
      label('basilSign', 'GENOVESE  5/11|pick from the top', '#e9dcc6', '#594f40', 'hand:village coffee counter:felt', 1.84),
    );
    box(-0.015, 0.075, 0.00142, 0.011, 0.00074, 0.0002, 0xe3d7b9, 'white', 0, 0, -0.218);
  });
  for (let i = 0; i < 34; i++) {
    const a = rand(0, tau),
      r = rand(0.049, 0.068);
    seed(r * cos(a), 0.111, r * sin(a), 0.002, 0.002, 0.0014, i % 4 ? 0x24120f : cream);
  }
}
export function bulbs() {
  const outline = [
    [0, 0],
    [0.24, 0.03],
    [0.5, 0.248],
    [0.439, 0.524],
    [0.325, 0.704],
    [0.167, 0.824],
    [0.11, 0.971],
    [0.065, 1],
    [0, 0.986],
  ];
  shapes.daffodil = new T.LatheGeometry(
    outline.map((v) => new T.Vector2(...v)),
    28,
  );
  canvas('tunic', 256, 256, (c, w, h) => {
    c.fillStyle = '#cb9d60';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 355; i++) {
      const x = rand(0, w);
      c.strokeStyle = i % 3 ? '#fff0b82f' : '#67473473';
      c.lineWidth = rand(0.44, 2.6);
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + rand(-16, 16), 117, x + rand(-9, 11), 256);
      c.stroke();
    }
  });
  for (const [x, z, d, s] of [
    [-0.073, 0.019, 0.049, -0.16],
    [-0.009, 0.006, 0.052, 0.42],
    [0.043, -0.029, 0.043, -0.54],
    [0.079, 0.007, 0.048, -0.18],
    [-0.043, -0.031, 0.043, 0.359],
  ]) {
    add('daffodil', x, -0.003, z, d, d * 1.37, d, 0xffdfb6, 'tunic', s * 0.374, x * 6, s);
    pole(x, 0.004, z, 0.014, 0.008, 0x84511e);
    solid(x - d * 0.294 * s, 0.386 * d, z, d * 0.81, 0.804 * d, d * 0.81);
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4;
      const l = rand(0.016, 0.034);
      stitch(
        [x, 0.00045, z],
        [x + l * sin(a), 0.00042 + rand(0, 0.00031), z + l * cos(a)],
        0.00047,
        0xd7b779,
      );
    }
    if (d === 0.049)
      add('seed', x + 0.013, 0.063, z - 0.005, 0.005, 0.031, 0.011, 0xaabe63, 'meadow', 0, 0, -0.33);
  }
  group(-0.121, 0, -0.057, 0.26, () => {
    line(0, 0, 0.01, 0, 0.172, 0, 0.0036, 0xdba965, 'twig');
    box(0, 0.146, 0.006, 0.121, 0.06, 0.002, 0xedddaf);
    plane(
      0,
      0.146,
      0.00708,
      0.119,
      0.058,
      0xffffff,
      label('planted', 'Daffodils in 10/28|Please curb your dog|R. Ellison, 44 Hudson', '#ece6c5', '#464028', 'hand:ruth:felt', 2),
    );
    for (let z of [0.13, 0.168]) ball(0, z, 0.0076, 0.004, 0.003, 0.001, 0x8a7261, 'white', 'metal');
  });
  sheet(
    0.088,
    0.00045,
    -0.109,
    0.147,
    0.115,
    label(
      'bulbBag',
      'THE DAFFODIL PROJECT|New Yorkers for Parks|10   NARCISSUS   2026',
      '#c19457',
      '#463421',
      'Georgia',
      1.43,
    ),
    0.24,
    0.007,
  );
}

function farecard() {
  canvas('farecard', 384, 242, (c, w, h) => {
    c.fillStyle = '#dea535';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#232829';
    c.fillRect(0, 13, w, 43);
    c.fillStyle = '#195baa';
    c.font = 'italic bold 74px Helvetica';
    c.fillText('MetroCard', 8, 150, w - 16);
    c.font = 'bold 17px Helvetica';
    c.fillStyle = '#28221d';
    c.fillText('EXPIRES  11/30/20     0362418', 51, 227);
    c.beginPath();
    c.moveTo(18, 205);
    c.lineTo(36, 189);
    c.lineTo(36, 221);
    c.fill();
  });
}
export function straps() {
  farecard();
  sheet(-0.022, 0.0005, -0.064, 0.086, 0.054, 'farecard', 0.611, 0.0034);
  canvas('scratch', 270, 322, (c, w, h) => {
    c.fillStyle = '#336a57';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fedf88';
    c.font = 'italic 900 46px Times';
    c.fillText('MATCH 3 • $2', 14, 52, w - 27);
    for (let j = 0; j < 9; j++) {
      const x = (j % 3) * 82 + 19,
        y = Math.floor(j / 3) * 74 + 72;
      c.fillStyle = '#dcd0ab';
      c.fillRect(x, y, 68, 64);
      c.font = '32px Courier';
      c.fillStyle = '#43362c';
      c.fillText([27, 2, 7, 11, 3, 9, 16, 4, 14][j], x + 13, y + 40);
      c.fillStyle = '#959797';
      c.fillRect(x, y, 68, j > 6 ? 64 : 4);
      for (let k = 0; k < 45; k++) c.fillRect(x + rand(0, 64), y + rand(0, j > 6 ? 62 : 27), 2, 4);
    }
    c.fillStyle = '#f6f0d0';
    c.fillRect(22, 299, 223, 16);
    for (let j = 0; j < 61; j++) (c.fillStyle = '#232120'), c.fillRect(rand(28, 239), 302, rand(0.7, 3), 11);
  });
  sheet(0.055, 0.00016, 0.024, 0.062, 0.074, 'scratch', -0.46, 0.0031);
  // The two ends of the plastic tape spring back when the carrier cuts it.
  for (const s of [-1, 1]) {
    const pts = [];
    for (let j = 0; j <= 32; j++) {
      const t = j / 32,
        a = t * tau * (s === 1 ? 0.83 : 0.67) + s * 0.68,
        r = 0.053 + t * 0.039;
      pts.push([
        s * r * sin(a) + s * 0.026,
        0.0035 + (0.03 + s * 0.014) * (0.5 + 0.5 * sin(a * 2 - 0.6)) ** 1.5 + t ** 12 * 0.019,
        r * cos(a) - 0.042 + s * 0.027,
      ]);
    }
    for (let i = 0; i < 32; i++) {
      const [x, y, z] = pts[i],
        [u, v, w] = pts[i + 1];
      box(
        (x + u) / 2,
        (v + y) / 2,
        (w + z) / 2,
        0.00273,
        0.01,
        Math.hypot(x - u, y - v, z - w) + 0.00054,
        0xe7ac31,
        'white',
        Math.atan2(x - u, z - w),
        Math.atan2(v - y, Math.hypot(x - u, z - w)),
      );
    }
  }
  for (let j = 0; j < 94; j++) {
    const x = rand(0.006, 0.125),
      z = rand(-0.015, 0.082);
    add(
      'pebble',
      x,
      0.0011,
      z,
      rand(0.00045, 0.0028),
      0.00064,
      0.00144,
      0xb9b8aa,
      'white',
      rand(-0.8, 0.9),
      j,
      0,
      'metal',
    );
  }
  for (let i = 0; i < 3; i++) {
    const r = 0.021 + i * 0.007;
    band(point(-0.053, 0, 0.033), point(0.947, 0, 0.033), r, i);
    const p = (a) => [
      -0.053 + 0.83 * r * sin(a),
      0.00109 + 0.00019 * cos(4 * a) + i * 0.00014,
      0.033 + r * cos(a),
    ];
    for (let j = 0; j < 28; j++)
      stitch(p((tau * j) / 28), p((tau * (j + 1)) / 28), 0.00102, [0xb34a29, 0x863d22, 0xe07b54][i]);
  }
}

export function nest() {
  solid(0, 0.015, 0, 0.144, 0.032, 0.117);
  // Build courses from the bottom out. Each grass zigzags over and under
  // the previous bundle, with a few torn ends sticking out of the bowl.
  for (let j = 0; j < 106; j++) {
    const z = rand(0, 1),
      r = 0.019 + Math.sqrt(z) * 0.064;
    const y = 0.003 + 0.051 * z * z;
    const a = rand(0, tau),
      b = rand(0.31, 1.84),
      color = [0x725334, 0xcc9d5c, 0xaa8c5d, 0x4b3920, 0xd9c598][j % 5];
    const pt = (i) => {
      const t = a + (b * i) / 5,
        l = r + 0.004 * sin(t * 13) + 0.018 * (i === 5);
      return [l * sin(t), y + 0.004 * sin(t * 15) + 0.005 * (i === 5), l * cos(t) * 0.837];
    };
    for (let k = 0; k < 5; k++) stitch(pt(k), pt(k + 1), rand(0.00067, 0.00183), color);
  }
  for (let n = 0; n < 5; n++) {
    const a = n * 2.4;
    group(0.055 * sin(a), 0.016, 0.038 * cos(a), a, () => {
      add('pole', 0, 0, 0, 0.0079, 0.021, 0.0079, n % 2 ? 0xd5a778 : 0xcea464, 'white', 0, 0.017, 1.54);
      add('pole', 0.01, 0, 0, 0.008, 0.004, 0.008, 0x45382a, 'white', 0, 0.017, 1.54);
      add('pole', -0.008, 0, 0, 0.0082, 0.004, 0.0082, 0xede0b4, 'white', 0, 0.017, 1.54);
    });
  }
  for (let n = 0; n < 2; n++) {
    const p = (t) => {
      const a = 2.98 + t * 5.47,
        r = 0.052 + 0.027 * t + 0.034 * t ** 9;
      return [r * sin(a), 0.014 + 0.034 * t + 0.009 * sin(9 * a) - t ** 11 * 0.044, r * cos(a) * 0.9];
    };
    for (let i = 0; i < 61; i++) {
      const [x, y, z] = p(i / 61),
        [X, Y, Z] = p((i + 1) / 61);
      if (n) stitch([x + 0.012, y, z + 0.01], [X + 0.012, Y, Z + 0.01], 0.00056, 0xd1d6c6);
      else
        box(
          (x + X) * 0.5,
          (y + Y) * 0.5,
          (z + Z) * 0.5,
          0.000118,
          0.00381,
          Math.hypot(x - X, y - Y, z - Z) + 0.00015,
          0x4d2c19,
          'white',
          Math.atan2(X - x, Z - z),
          Math.atan2(y - Y, Math.hypot(x - X, z - Z)),
          sin(i * 0.23) * 1.772,
          'metal',
        );
    }
  }
  const torn = (shapes.fareScrap = new T.PlaneGeometry(0.028, 0.012));
  const uv = torn.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setXY(i, 0.096 + uv.getX(i) * 0.38, 0.327 + uv.getY(i) * 0.32);
  add('fareScrap', -0.027, 0.039, 0.057, 1, 1, 1, 0xffffff, 'farecard', -0.88, -0.24, 0.13, 'paper');
  for (let i = 0; i < 34; i++) {
    const a = 2.4 * i;
    stitch(
      [0.008 * sin(a), 0.006, 0.011 * cos(a)],
      [0.054 * sin(a + 1.08), 0.019, 0.045 * cos(a + 1.08)],
      0.0012,
      i % 3 ? 0xc0a270 : 0x815829,
    );
  }
}
function paperBoat() {
  canvas('foldedListing', 384, 192, (c, w, h) => {
    c.fillStyle = '#efd8a8';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#973a29';
    c.font = '900 67px Georgia';
    c.fillText('P.S. 3', 13, 72, w - 26);
    c.fillStyle = '#142d39';
    c.font = 'bold 21px Georgia';
    c.fillText('NOTICE  TO  FAMILIES   •   OCT 27', 12, 102, w - 21);
    c.fillRect(15, 111, 354, 3);
    c.fillText('Friday: costumes after 2:50 only, no masks', 15, 144, w - 30);
    c.fillText('490 HUDSON STREET   •   NYC 10014', 15, 177, w - 30);
  });
  let p = [],
    uv = [];
  for (const s of [-1, 1]) {
    const left = [-0.092, 0.051, 0],
      right = [0.092, 0.051, 0],
      l = [-0.056, 0.001, s * 0.013],
      r = [0.056, 0.001, s * 0.013],
      q = [0, 0.043, s * 0.029],
      top = [0.008, 0.078, 0];
    p.push(...l, ...r, ...q, ...l, ...q, ...left, ...q, ...r, ...right, ...l, ...top, ...r);
    uv.push(
      0.19,
      0,
      0.81,
      0,
      0.5,
      0.5,
      0.19,
      0,
      0.5,
      0.5,
      0,
      0.49,
      0.5,
      0.5,
      0.81,
      0,
      1,
      0.49,
      0.18,
      0.38,
      0.5,
      1,
      0.82,
      0.38,
    );
  }
  const g = (shapes.paperBoat = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
}
export function puddle(x, y, z, w, d) {
  if (!shapes.runoff) {
    const g = (shapes.runoff = new T.CircleGeometry(0.5, 71).rotateX(-pi / 2));
    const p = g.attributes.position;
    for (let j = 1; j < p.count; j++) {
      const a = (tau * (j - 1)) / 71,
        r = 0.967 + 0.065 * sin(5 * a) + 0.089 * cos(13 * a) + 0.024 * cos(21 * a);
      p.setXYZ(j, p.getX(j) * r, 0, p.getZ(j) * r);
    }
  }
  add('runoff', x, y, z, w, 1, d, 0xffffff, 'humus', 0, 0, 0, 'rainpool');
}
export function skiff() {
  paperBoat();
  solid(0, 0.022, 0, 0.148, 0.043, 0.056);
  puddle(0, 0.0019, -0.011, 0.36, 0.21);
  animateParts(
    0,
    0.003,
    0,
    (m, t) => m.makeRotationX(0.063 * sin(t * 1.894)).multiply(roll.makeRotationZ(0.021 * sin(t * 2.04))),
    () => {
      add('paperBoat', 0, 0.002, 0, 1, 1, 1, 0xffffff, 'foldedListing', 0, 0.274, 0, 'paper');
    },
    6,
  );
  const roll = new T.Matrix4();
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4;
    seed(0.135 * sin(a), 0.0021, 0.071 * cos(a), 0.012, 0.001, 0.022, j % 2 ? 0xa64912 : 0xcb9e21);
  }
}
