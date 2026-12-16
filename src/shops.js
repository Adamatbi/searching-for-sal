import {
  contact,
  add,
  box,
  wall,
  ball,
  plane,
  ring,
  pole,
  solid,
  line,
  group,
  pi,
  pick,
  rand,
  point,
  canvas,
} from './render.js';
import { iron, brass, green, cream, red, label, glow, steam, pendant } from './block.js';
const silver = 0xaca697;
function fruit(x, y, z, k) {
  const c = pick(
    [
      [0xdb3420, 0xab2115, 0xd73b2a],
      [0xc2be49, 0x9bad4a, 0xe4c73d],
      [0xf38c1d, 0xf19324, 0xe67917],
    ][k],
  );
  if (k === 2) {
    for (let j = 0; j < 9; j++)
      ball(x + 0.063 * Math.cos(j * 0.698), y, z + 0.063 * Math.sin(j * 0.698), 0.09, 0.163, 0.091, c);
    line(x, y + 0.08, z, x - 0.023, y + 0.134, z, 0.018, 0x595227);
  } else {
    ball(x, y, z, 0.086, 0.083, 0.085, c);
    line(x, y + 0.033, z, x + 0.006, y + 0.057, z, 0.003, iron, 'twig');
    if (rand() < 0.29) ball(x + 0.02, y + 0.04, z, 0.036, 0.009, 0.015, 0x385826);
  }
}
function crate(x, y, z, k) {
  group(x, y, z, 0, () => {
    box(0, 0.025, 0, 0.66, 0.05, 0.94, 0xfad8a2, 'wood');
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        box(s * 0.321, 0.086 + j * 0.082, 0, 0.025, 0.069, 0.94, 0xffeac9, 'wood');
        box(0, 0.086 + j * 0.082, s * 0.471, 0.66, 0.069, 0.023, 0xecc59b, 'wood');
      }
      for (const v of [-1, 1]) box(s * 0.282, 0.139, v * 0.423, 0.053, 0.28, 0.061, 0xedc691, 'wood');
    }
    solid(0, 0.137, 0, 0.66, 0.274, 0.94);
    if (k < 0) return;
    box(0, 0.184, 0, 0.62, 0.08, 0.9, 0x694728);
    const n = k === 2 ? 2 : 6,
      m = k === 2 ? 4 : 9;
    for (let a = 0; a < n; a++)
      for (let b = 0; b < m; b++) {
        fruit(((a + 0.5) / n - 0.5) * 0.576, 0.252 + rand(0, 0.039), ((b + 0.5) / m - 0.5) * 0.875, k);
      }
    plane(
      0.338,
      0.202,
      0.03,
      0.32,
      0.142,
      0xffefd3,
      label('cost' + k, ['APPLES  99¢', 'PEARS  $1', 'PUMPKINS'][k], '#dec398', '#281d10', 'Georgia', 2.4),
      pi / 2,
      0,
      -0.04,
    );
  });
}
function produce() {
  for (let i = 0; i < 3; i++) {
    const z = 6.34 + i * 0.99;
    crate(-3.02, 0, z, -1);
    crate(-3.02, 0.29, z, -1);
    crate(-3.02, 0.58, z, i);
    if (i === 0) crate(-2.32, 0, z, 2);
  }
  for (let i = 0; i < 9; i++) {
    const z = 2.53 - i * 0.585,
      y = i % 2 ? 0.21 : 0;
    if (y) box(-3.29, 0.105, z, 0.46, 0.21, 0.47, 0xf7d19b, 'wood');
    group(-3.22, y, z, 0.12, () => {
      add('cap', 0, 0.21, 0, 0.39, 0.42, 0.39, silver, 'white', pi);
      for (const a of [0.025, 0.363, 0.419]) ring(0, a, 0, 0.127 + 0.16 * a, 0.012, 0xc1bba8, pi / 2);
      for (let j = 0; j < 3; j++)
        plane(0, 0.527, 0, 0.592, 1.064, 0xfff5ee, 'bunch' + (i % 4), (j * pi) / 3, 0, 0, 'card');
      solid(0, 0.401, 0, 0.44, 0.8, 0.44);
    });
  }
  group(-2.25, 0, 2.43, 1.08, () => {
    for (const s of [-1, 1]) {
      for (const dx of [-0.33, 0.33])
        box(dx, 0.535, s * 0.166, 0.057, 1.12, 0.066, 0xfec594, 'wood', 0, -s * 0.269);
      box(0, 0.587, s * 0.157, 0.64, 0.9, 0.032, iron, 'white', 0, -s * 0.269);
      plane(0, 0.592, s * 0.178, 0.619, 0.88, 0xffffff, 'menu', s === 1 ? 0 : pi, -s * 0.269);
    }
    solid(0, 0.562, 0, 0.65, 0.936, 0.45);
  });
}
function shelf(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    wall(0, 1.285, 0, 2.65, 2.57, 0.35, 0x704022, 'wood');
    for (let i = 0; i < 4; i++) {
      plane(0, 0.451 + i * 0.599, 0.18, 2.58, 0.597, 0xffffff, 'shelf' + (i % 3), 0, 0, 0, 'label');
      box(0, 0.136 + i * 0.599, 0.15, 2.69, 0.032, 0.164, brass, 'wood');
    }
    for (const s of [-1, 1]) box(1.3 * s, 1.3, 0.1, 0.075, 2.6, 0.19, 0x975f37, 'wood');
  });
}
function market() {
  box(-7.7, -0.051, 2, 7.5, 0.1, 9.85, 0xffdeaf, 'wood');
  wall(-11.35, 2, 2, 0.19, 4, 10, 0xc29e82, 'brick');
  wall(-7.68, 3.975, 2, 7.6, 0.24, 10, 0x7b593d, 'wood');
  for (const z of [-2.94, 6.94]) wall(-7.68, 2, z, 7.6, 4, 0.2, 0xb77553, 'brick');
  for (let i = 0; i < 3; i++) {
    shelf(-11.05, 5.44 - i * 2.9, pi / 2);
    for (const x of [-5.74, -9.39]) pendant(x, 2.69, 5.31 - i * 2.94);
  }
  for (const x of [-5.74, -8.57]) {
    shelf(x, -2.6, 0);
    shelf(x, 6.6, pi);
  }
  shelf(-4.56, -1.19, pi);
  // An accessible hollow base under the deli case. Keep the front opening
  // clear at the floor, then follow its curved arch with short box segments.
  group(-8.42, 0, 3.4, pi / 2, () => {
    wall(0, 0.486, -0.416, 3.24, 0.513, 0.87, 0xffe8cc, 'wood');
    wall(0, 0.118, -0.837, 3.23, 0.236, 0.046, 0x96572f, 'wood');
    for (const s of [-1, 1]) {
      wall(s * 0.886, 0.117, -0.037, 1.48, 0.234, 0.082, 0xffd8ae, 'wood');
      wall(s * 1.56, 0.116, -0.43, 0.083, 0.232, 0.85, 0xdfbc8d, 'wood');
      for (const y of [0.06, 0.7]) box(s * 0.89, y, 0.011, 1.46, 0.025, 0.033, brass);
      for (let i = 0; i < 9; i++) {
        const x = 0.008 + i * 0.0162,
          h = 0.128 - Math.sqrt(0.146 ** 2 - x * x) * 0.73;
        wall(x * s, 0.234 - h / 2, -0.037, 0.0165, h, 0.082, 0xffd8ae, 'wood');
      }
    }
    box(0, 0.775, -0.41, 3.32, 0.083, 0.94, 0xdaa365);
    wall(0, 1.11, -0.47, 3.18, 0.662, 0.757, 0x604637);
    plane(0, 1.11, -0.087, 3.1, 0.615, 0xffffff, 'shelf3', 0, 0, 0, 'label');
    box(0, 1.46, -0.46, 3.29, 0.04, 0.86, brass);
    plane(0, 1.76, -0.81, 1.56, 0.31, 0xffffff, label('deli', 'DELICATESSEN', '#381812'), 0, 0, 0, 'glow');
    for (let i = 0; i < 9; i++) {
      const x = i * 0.121 - 0.51;
      pole(x, 1.566, -0.38, 0.041, 0.19, pick([0xc18d33, 0x5e7c43, red]));
      pole(x, 1.57, -0.38, 0.042, 0.086, cream);
      pole(x, 1.67, -0.38, 0.043, 0.026, brass);
    }
    burrow();
    cozy();
  });
  for (let k = 0; k < 37; k++)
    add(
      'pebble',
      -8.36 + rand(0, 0.68),
      0.003,
      3.4 + rand(-0.13, 0.13),
      0.014,
      0.009,
      0.013,
      pick([cream, brass, 0xe2a847]),
    );
  for (let i = 0; i < 3; i++) crate(-5.11, 0, 2.34 - i * 0.974, i);
}
function button(x, z, r, col) {
  contact(x, z, r * 1.7, r * 1.7);
  pole(x, 0.004, z, r, 0.008, col);
  ring(x, 0.008, z, r * 0.82, 0.0012, cream, pi / 2);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) pole(x + dx * r * 0.19, 0.008, z + dz * r * 0.19, r * 0.09, 0.001, iron);
}
function burrow() {
  for (let i = 0; i < 12; i++) {
    let x = (i - 5.5) * 0.162,
      y = 0.182 + 0.03 * Math.cos(i * 1.2);
    line(x, y, -0.66, x + 0.162, 0.182 + 0.03 * Math.cos((i + 1) * 1.2), -0.66, 0.002, iron);
    ball(x, y - 0.011, -0.66, 0.014, 0.022, 0.014, 0xffc663, 'white', 'glow');
    glow(x, y - 0.012, -0.655, 0.067);
  }
  for (let i = 0; i < 14; i++) {
    let x = -0.82 + i * 0.032,
      h = rand(0.13, 0.211);
    box(x, h * 0.5, -0.704, 0.031, h, 0.17, pick([red, green, 0x513946, 0x214256, 0x993e2a]));
    for (const y of [0.012, 0.023, h - 0.03, h - 0.021]) box(x, y, -0.617, 0.032, 0.002, 0.002, brass);
  }
  solid(-0.616, 0.098, -0.702, 0.473, 0.196, 0.171);
  plane(-0.08, 0.133, -0.808, 0.251, 0.126, 0xffdfb5, 'sky', 0, 0, 0, 'label');
  for (const x of [-0.21, 0.05]) box(x, 0.133, -0.8, 0.012, 0.15, 0.012, brass);
  for (const y of [0.063, 0.204]) box(-0.08, y, -0.8, 0.269, 0.012, 0.012, brass);
  for (let i = 0; i < 4; i++) {
    let x = i === 0 ? 0.306 : -0.26 - 0.138 * i,
      z = i === 0 ? -0.565 : -0.29;
    contact(x, z, 0.126, 0.113);
    pole(x, 0.057, z, 0.043, 0.11, iron);
    for (let k = 0; k < 27; k++)
      pole(x, 0.017 + k * 0.003, z, rand(0.045, 0.048), 0.003, pick([0xb8312a, 0x9e3022, 0xad3922]));
    for (const y of [0.007, 0.106]) pole(x, y, z, 0.057, 0.014, 0xd1975d);
    solid(x, 0.06, z, 0.1, 0.12, 0.1);
  }
  box(0.667, 0.043, -0.48, 0.363, 0.086, 0.184, 0xd98542);
  solid(0.667, 0.05, -0.48, 0.36, 0.1, 0.18);
  plane(
    0.667,
    0.043,
    -0.387,
    0.351,
    0.078,
    0xffffff,
    label('matches', '♦  SAFETY MATCHES  ♦', '#f7cb7e', '#922819', 'Georgia', 4.3),
  );
  box(0.665, 0.104, -0.481, 0.324, 0.044, 0.168, 0x9e3027);
  ball(0.54, 0.122, -0.46, 0.073, 0.039, 0.158, cream);
  for (let i = 0; i < 6; i++)
    button(rand(-0.22, 0.51), rand(-0.52, -0.12), rand(0.015, 0.038), pick([0x2a4a46, red, brass, cream]));
  for (let i = 0; i < 33; i++) {
    const x = rand(-1.2, 1.2),
      z = rand(-0.79, -0.08);
    add('pebble', x, 0.002, z, 0.013, 0.006, 0.008, brass);
  }
  for (let i = 0; i < 9; i++) {
    let x = 0.34 + 0.084 * i;
    line(x, 0.01, -0.77, x + 0.04, 0.14, -0.74, 0.003, green);
    for (let k = 0; k < 6; k++)
      ball(x + 0.038 + 0.018 * Math.cos(k), 0.145 + 0.018 * Math.sin(k), -0.735, 0.02, 0.02, 0.01, cream);
    ball(x + 0.038, 0.145, -0.726, 0.02, 0.02, 0.01, brass);
  }
}
function table(x, z) {
  group(x, 0, z, 0, () => {
    pole(0, 0.758, 0, 0.449, 0.055, 0xd1b28a, 'wood');
    ring(0, 0.75, 0, 0.442, 0.019, brass, pi / 2);
    solid(0, 0.75, 0, 0.84, 0.08, 0.84);
    pole(0, 0.36, 0, 0.052, 0.75, iron);
    pole(0, 0.017, 0, 0.286, 0.034, iron);
    solid(0, 0.37, 0, 0.11, 0.74, 0.11);
    for (const s of [-1, 1]) {
      group(0, 0, 0.671 * s, s === 1 ? 0 : pi, () => {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            line(0.187 * a, 0.018, b * 0.188, 0.148 * a, 0.48, b * 0.148, 0.016, iron);
            solid(0.16 * a, 0.233, 0.166 * b, 0.04, 0.466, 0.044);
          }
        pole(0, 0.47, 0, 0.215, 0.038, 0x9e6134, 'wood');
        solid(0, 0.47, 0, 0.42, 0.05, 0.42);
        for (let k = 0; k < 9; k++) {
          const a = (k - 4) * 0.28,
            X = 0.21 * Math.sin(a),
            Z = 0.21 * Math.cos(a);
          line(X, 0.47, Z, X, 0.882, Z + 0.04, 0.014, iron);
          if (k !== 4) box(X, 0.874, Z + 0.04, 0.062, 0.059, 0.032, 0xb07841, 'wood', a);
        }
        solid(0, 0.696, 0.21, 0.4, 0.419, 0.034);
      });
    }
    pole(0.18, 0.81, 0.11, 0.109, 0.018, cream);
    add('cap', 0.18, 0.869, 0.11, 0.137, 0.102, 0.137, cream, 'white', pi);
    ring(0.18, 0.916, 0.11, 0.065, 0.005, cream, pi / 2);
    pole(0.18, 0.918, 0.11, 0.061, 0.003, 0x855033);
    ring(0.249, 0.871, 0.11, 0.032, 0.009, cream);
    steam.push([point(0.18, 0.925, 0.11), 0.12]);
    box(-0.152, 0.798, -0.09, 0.313, 0.018, 0.347, cream, 'white', 0.22);
    plane(-0.15, 0.808, -0.09, 0.31, 0.34, 0xefe5d8, 'flyer', 0.22, -pi / 2);
    for (let i = 0; i < 9; i++) {
      const t = i - 4;
      ball(
        -0.153 + t * 0.024,
        0.845,
        0.145 + 0.004 * t * t,
        0.054,
        0.077 - 0.008 * Math.abs(t),
        0.119 - 0.01 * Math.abs(t),
        i % 2 ? 0xc6792c : 0xda9136,
      );
    }
  });
}
function cafe() {
  for (const z of [-4.67, -8.97, -11.47]) table(-1.94, z);
  group(-2.75, 0, -6.5, pi / 2, () => {
    wall(0, 0.54, -0.29, 1.56, 0.57, 0.59, 0x165b51);
    for (const x of [-0.652, 0.652]) wall(x, 0.13, -0.29, 0.243, 0.26, 0.58, iron);
    wall(0, 0.13, -0.57, 1.29, 0.26, 0.049, iron);
    plane(
      0,
      0.53,
      0.009,
      1.38,
      0.36,
      0xffffff,
      label('coffee', 'Village Coffee Co.', null),
      0,
      0,
      0,
      'label',
    );
    for (let i = 0; i < 20; i++) {
      const x = rand(-0.7, 0.7),
        z = rand(-0.48, -0.06);
      for (let j = 0; j < 4; j++) {
        let a = rand(-0.17, 0.17),
          y = rand(1.02, 1.43);
        line(x, 0.83, z, x + a, y, z, 0.007, 0x285519, 'twig');
        add(
          'ball',
          x + a,
          y,
          z,
          0.065,
          0.293,
          0.099,
          pick([0x647324, 0x355826, 0x537439]),
          'white',
          rand(-1, 1),
          0,
          -a * 6,
        );
        if (rand() < 0.39) ball(x + a, y + 0.1, z, 0.088, 0.092, 0.089, pick([red, cream, 0xed806e]));
      }
    }
    for (let j = 0; j < 65; j++) {
      let x = rand(-0.55, 0.55),
        z = rand(-0.52, 0.015),
        h = rand(0.008, 0.059);
      add('pebble', x, h * 0.22, z, h * 0.7, h * 0.61, h * 0.82, pick([0x6d5c40, 0x8a6335, 0x536024]));
      if (j % 6 === 0) {
        pole(x, h, z, 0.005, 0.09, cream);
        ball(x, h + 0.043, z, 0.057, 0.036, 0.056, 0xd07b36);
      }
    }
    button(-0.215, -0.29, 0.042, brass);
    moss();
  });
}
export function shops() {
  produce();
  market();
  cafe();
}

// A hand-sized reading nook, furnished with scavenged everyday objects.
function cozy() {
  canvas('timepiece', 384, 384, (c, w) => {
    c.translate(w / 2, w / 2);
    c.beginPath();
    c.arc(0, 0, 190, 0, 2 * pi);
    c.fillStyle = '#e7c88a';
    c.fill();
    c.fillStyle = '#39200c';
    c.textAlign = 'center';
    c.font = 'bold 40px Georgia';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((i * pi) / 30);
      c.fillRect(-2, -174, 4, i % 5 ? 10 : 19);
      c.restore();
      if (i % 5 === 0)
        c.fillText(i / 5 || 12, 123 * Math.sin((i * pi) / 30), 12 - 123 * Math.cos((i * pi) / 30));
    }
    c.save();
    c.rotate(-0.91);
    c.fillRect(-6, -98, 12, 107);
    c.rotate(1.97);
    c.fillRect(-4, -132, 8, 147);
    c.restore();
  });
  const x = 0.167;
  ring(x, 0.143, -0.77, 0.051, 0.007, brass);
  plane(x, 0.143, -0.767, 0.1, 0.1, 0xffffff, 'timepiece', 0, 0, 0, 'label');
  ring(x, 0.207, -0.77, 0.008, 0.0028, brass);
  for (let i = 0; i < 7; i++) {
    const x = -0.828 + i * 0.063;
    plane(
      x,
      0.067,
      -0.609,
      0.042,
      0.106,
      0xffffff,
      label(
        'title' + i,
        ['B|R|O|N|X', '1|9|8|5', 'N|Y|C', 'Q|U|E|E|N|S', 'A|R|T', 'P|O|E', 'M|T|A'][i],
        null,
        cream,
        'Georgia',
        0.46,
      ),
      0,
      0,
      0,
      'label',
    );
  }
  const tx = -0.217,
    tz = -0.59;
  pole(tx, 0.039, tz, 0.014, 0.072, 0xe3a165, 'wood');
  pole(tx, 0.077, tz, 0.087, 0.008, brass, 'wood');
  solid(tx, 0.079, tz, 0.144, 0.011, 0.138);
  for (let i = 0; i < 2; i++) {
    const x = tx - 0.035 + 0.067 * i;
    pole(x, 0.084, tz, 0.027, 0.004, cream);
    add('cap', x, 0.099, tz, 0.031, 0.028, 0.031, cream, 'white', pi);
    pole(x, 0.113, tz, 0.015, 0.001, 0x533026);
    ring(x, 0.113, tz, 0.015, 0.0018, brass, pi / 2);
    ring(x - 0.016, 0.1, tz, 0.007, 0.002, cream);
  }
  steam.push([point(tx, 0.119, tz), 0.036]);
  for (let i = 0; i < 2; i++) {
    const x = i === 1 ? 0.181 : -0.33,
      z = i === 1 ? -0.256 : -0.565;
    contact(x, z, 0.061, 0.064);
    pole(x, 0.027, z, 0.026, 0.054, 0x7a6152);
    ring(x, 0.053, z, 0.027, 0.002, 0xddb87b, pi / 2);
    for (let j = 0; j < 25; j++)
      line(
        x,
        0.036,
        z,
        x + 0.039 * Math.cos(j),
        0.093 + 0.031 * Math.sin(j * 5.87),
        z + 0.031 * Math.sin(j),
        0.0031,
        pick([0x354012, 0x4d6325, 0xb59a48]),
        'twig',
      );
  }
  for (let i = 0; i < 7; i++) {
    const x = 0.246 + i * 0.061;
    line(x, 0.007, -0.54, x + 0.03, 0.007, -0.15, 0.0018, 0x982724, 'pole');
  }
  for (const dx of [-1, 1]) {
    const x = 0.076 + dx * 0.062;
    contact(x, -0.357, 0.086, 0.086);
    pole(x, 0.003, -0.357, 0.048, 0.006, 0xb97639);
    ring(x, 0.006, -0.357, 0.047, 0.002, brass, pi / 2);
    plane(
      x,
      0.0064,
      -0.357,
      0.069,
      0.036,
      0xffffff,
      label('coin', 'NYC', null, '#e7ab62', 'Georgia', 2),
      0.4 * dx,
      -pi / 2,
    );
  }
  // Wool blanket weave and stitched border.
  for (let i = 0; i < 17; i++)
    box(0.59 + i * 0.013, 0.127, -0.48, 0.004, 0.001, 0.17, i % 4 === 0 ? cream : 0x78291d);
  for (let i = 0; i < 9; i++) box(0.692, 0.128, -0.558 + i * 0.019, 0.21, 0.001, 0.003, 0xc8803e);
  for (let k = 0; k < 2; k++) {
    const x = k ? 0.417 : -0.395;
    box(x, 0.042, -0.783, 0.011, 0.084, 0.009, iron);
    ball(x, 0.068, -0.776, 0.038, 0.052, 0.038, 0xffcb6e, 'white', 'glow');
    add('cap', x, 0.105, -0.775, 0.054, 0.034, 0.054, brass);
    glow(x, 0.068, -0.747, 0.144);
  }
}
function moss() {
  box(0, 0.129, -0.533, 1.17, 0.251, 0.017, 0x86764e, 'wood');
  for (let i = 0; i < 135; i++) {
    const x = rand(-0.49, 0.49),
      z = rand(-0.51, 0.017),
      h = rand(0.012, 0.077),
      r = rand(0.005, 0.021);
    contact(x, z, r * 1.76, r * 1.7);
    const edge = Math.abs(x) > 0.36 || z < -0.411;
    const y = edge ? h * 1.89 : h * 0.33;
    line(x, 0.001, z, x + 0.007, y, z, 0.0018, 0x789342, 'twig');
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + i;
      add(
        'ball',
        x + 0.007 + r * Math.cos(a) * 0.57,
        y,
        z + r * Math.sin(a) * 0.57,
        r,
        0.003,
        r * 1.37,
        pick([0x728342, 0x3e7127, 0x477219]),
        'white',
        rand(-0.5, 0.5),
        -a + 1.57,
      );
    }
    if (edge && i % 6 === 0) ball(x + 0.006, y + 0.012, z, 0.009, 0.012, 0.009, 0xffc766, 'white', 'glow');
  }
  for (let i = 0; i < 11; i++) {
    let x = rand(-0.461, 0.471),
      h = rand(0.055, 0.164),
      z = rand(-0.51, -0.37);
    contact(x, z, 0.061, 0.055);
    add('twig', x, h / 2, z, 0.014, h, 0.014, cream);
    ring(x, h - 0.027, z, 0.009, 0.002, cream, pi / 2);
    for (let k = 0; k < 19; k++)
      line(
        x,
        h - 0.019,
        z,
        x + 0.029 * Math.cos(k * 0.331),
        h - 0.007,
        z + 0.029 * Math.sin(k * 0.331),
        0.0012,
        0xfec37a,
        'twig',
      );
    ball(x, h, z, 0.064, 0.046, 0.067, i % 2 ? 0xdc5831 : 0xe3923b);
    for (let k = 0; k < 9; k++)
      ball(
        x + 0.016 * Math.cos(k * 0.698),
        h + 0.02,
        z + 0.016 * Math.sin(k * 0.698),
        0.007,
        0.003,
        0.007,
        cream,
      );
    for (let j = 0; j < 8; j++)
      line(
        x,
        0.23,
        -0.521,
        x + 0.011 * Math.sin(j),
        rand(0.011, 0.14),
        -0.502,
        0.004,
        pick([0x485b22, 0x336127]),
        'twig',
      );
  }
}
