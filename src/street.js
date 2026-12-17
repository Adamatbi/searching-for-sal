import { secrets } from './street-secrets.js';
import { chassis, car } from './street-cars.js';
import * as T from 'three';
import {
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
  canvas,
  point,
  shapes,
} from './render.js';
import { brass, iron, cream, red, glow, steam, label, citizens } from './block.js';
export const streetHides = [
  ['By the snail garden at the tree past the bicycle', 0.491, -0.46],
  ['At the chessboard past the pumpkin crates', 0.49, 11.46],
  ['By the tiny subway entrance across the street from the hydrant', 10.024, 6.453],
  ['Beside a lost jewel case under the red car', 7.771, 5.12, [6.56, 5.12]],
  ['At the diner beneath the wagon with luggage on top', 3.481, 12.893, [2.12, 12.89]],
  ['With the jazz trio under the dark car behind the cab', 3.368, -11.884, [2.16, -11.47], [3.35, -11.46]],
  ['Next to the spilled letters by the southern hydrant', 1.18, 6.299],
];
const black = 0x1a1a19,
  nickel = 0xb5b1aa;
function patina() {
  // Plane-tree bark sheds in nested peeling plates.
  canvas(
    'bark',
    512,
    768,
    (c, w, h) => {
      c.fillStyle = '#644d36';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 450; i++) {
        let x = rand(0, w),
          y = rand(0, h),
          r = rand(4, 33),
          k = rand(0.65, 2.86);
        c.beginPath();
        for (let j = 0; j < 30; j++) {
          const a = (pi * j) / 15,
            d = r * rand(0.69, 1.15);
          c.lineTo(x + d * Math.cos(a), y + k * d * Math.sin(a));
        }
        c.closePath();
        c.fillStyle = pick([
          '#886a48',
          '#937657',
          '#a88f68',
          '#73583f',
          '#62523b',
          '#453222',
          '#523a2b',
          '#b7a688',
        ]);
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = '#3227158c';
        c.stroke();
      }
      for (let i = 0; i < 15000; i++) {
        c.fillStyle = i % 2 ? '#c8ab6e43' : '#21180f56';
        c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 6));
      }
    },
    true,
  );
  canvas(
    'hydrant',
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#e53d2d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const a = rand(0, w),
          b = rand(0, h),
          r = rand(1, 14);
        for (let k = 0; k < 35; k++) {
          c.fillStyle = pick(['#b72e20', '#e43018', '#8d442e', '#5e3828', '#583c29', '#cf2411', '#492e20']);
          c.fillRect(a + r * rand(-1, 1), b + r * rand(-1, 1), rand(0.7, 4), rand(0.4, 5));
        }
      }
      for (let i = 0; i < 6000; i++) {
        c.fillStyle = pick(['#c5995b50', '#3c211c77', '#7c352491']);
        c.fillRect(rand(0, w), rand(0, h), rand(1, 2), rand(1, 2));
      }
    },
    true,
  );
  shapes.trunk = new T.LatheGeometry(
    [
      [0.49, 0.0],
      [0.35, 0.045],
      [0.31, 0.093],
      [0.29, 0.183],
      [0.232, 0.403],
      [0.203, 0.932],
      [0.202, 1.481],
      [0.215, 1.97],
      [0.161, 2.41],
      [0.15, 2.73],
    ].map((v) => new T.Vector2(...v)),
    19,
  );
  const attr = shapes.trunk.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    let x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i);
    const a = Math.atan2(x, z),
      r = 1 + 0.079 * Math.cos(a * 7 + y * 0.86) + 0.057 * Math.sin(a * 4 - y * 1.75);
    attr.setXYZ(i, x * r + 0.055 * Math.sin(y * 1.9), y, z * r - 0.067 * Math.sin(y * 1.1));
  }
  shapes.trunk.computeVertexNormals();
  shapes.sedge = new T.BufferGeometry();
  const stems = [],
    tex = [];
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4,
      x = Math.sin(a),
      z = Math.cos(a),
      h = rand(0.044, 0.126),
      l = rand(0.01, 0.065);
    const p = [-0.006 * z, 0, 0.006 * x],
      q = [0.006 * z, 0, -0.006 * x],
      m = [0.27 * x * l - 0.004 * z, h * 0.66, 0.27 * l * z + 0.004 * x],
      n = [0.27 * x * l + 0.004 * z, h * 0.66, 0.27 * l * z - 0.004 * x];
    stems.push(...p, ...m, ...q, ...q, ...m, ...n, ...m, x * l, h, z * l, ...n);
    tex.push(0, 0, 0, 0.5, 1, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 0.5, 0.5, 1, 1, 0.5);
  }
  shapes.sedge.setAttribute('position', new T.Float32BufferAttribute(stems, 3));
  shapes.sedge.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
  shapes.sedge.computeVertexNormals();
  shapes.crown = new T.PlaneGeometry(1, 1, 5, 4);
  const crown = shapes.crown.attributes.position;
  for (let i = 0; i < crown.count; i++)
    crown.setZ(i, 0.062 - 0.29 * crown.getX(i) ** 2 - 0.174 * crown.getY(i) ** 2);
  shapes.crown.computeVertexNormals();
  shapes.chain = new T.TorusGeometry(1, 0.188, 5, 14);
  shapes.cast = new T.LatheGeometry(
    [
      [0.2, 0.019],
      [0.208, 0.047],
      [0.196, 0.077],
      [0.169, 0.098],
      [0.154, 0.215],
      [0.162, 0.727],
      [0.177, 0.805],
      [0.199, 0.866],
      [0.196, 0.894],
      [0.189, 0.92],
      [0.172, 0.956],
      [0.153, 0.979],
      [0.126, 0.996],
      [0.093, 1.013],
      [0.048, 1.02],
      [0, 1.021],
    ].map((p) => new T.Vector2(...p)),
    28,
  );
}
function tree(x, z, r) {
  // Clear a sightline down Hudson under the west-side branches.
  const west = x < 5 && z < 0,
    lift = west ? (z === -0.84 ? 1.1 : 1.48) : 0;
  const angle = rand(0, pi * 2),
    height = rand(0.951, 1.097) + lift * 0.2,
    hue = pick([0xf7e2be, 0xd3c1b8, 0xf4d099, 0xe2dbbc]);
  group(
    x,
    0,
    z,
    0,
    () => {
      box(0, 0.008, 0, 1.11, 0.021, 1.63, 0x493420, 'stone');
      solid(0, 1.37, 0, 0.469, 2.75, 0.469);
      add('trunk', 0, 0.0, 0, 1, height, 1, hue, 'bark', 0, angle);
      function branch(a, b, c, yaw, span, rise, rad, depth) {
        const spread = Math.sin(yaw) * span,
          A = a + spread * (west && spread < 0 ? (z === -0.84 ? 0.65 : 0.26) : 1),
          B = b + rise + (depth === 2 ? lift * (1 - (0.2 * b) / height) : 0),
          C = c + Math.cos(yaw) * span,
          m = a + (A - a) * 0.48 + rand(-0.137, 0.137),
          n = b + (B - b) * 0.58,
          o = c + (C - c) * 0.48 + rand(-0.135, 0.135);
        line(a, b, c, m, n, o, rad, hue, 'twig', 'bark');
        line(m, n - 0.018, o, A, B, C, rad * 0.74, hue, 'twig', 'bark');
        if (depth === 0) {
          for (let i = 0; i < 2; i++) {
            const w = rand(2.21, 3.21) * (west && A < 0 ? (z === -0.84 ? 0.81 : 0.58) : 1);
            add(
              'crown',
              A,
              B,
              C,
              w,
              w * 0.67,
              w,
              pick([0xffdeb5, 0xd7a675, 0xffce88, 0xffeeaa]),
              'leaves',
              rand(-0.76, 0.66),
              yaw + i * 1.54,
              rand(-0.59, 0.59),
              'leaf',
            );
          }
          return;
        }
        branch(A, B, C, yaw + rand(0.24, 1.01), span * 0.91, rand(0.472, 1.158), rad * 0.55, depth - 1);
        branch(
          A,
          B,
          C,
          yaw - rand(0.39, 1.073),
          span * rand(0.54, 0.95),
          rand(0.23, 1.104),
          rad * 0.48,
          depth - 1,
        );
      }
      for (let i = 0; i < 5; i++) {
        const a = angle + i * 2.4;
        branch(
          0,
          (2.009 + i * 0.113) * height,
          0,
          a,
          rand(0.58, 1.26),
          rand(1.09, 1.694),
          rand(0.093, 0.163),
          2,
        );
      }
      for (let i = 0; i < 11; i++) {
        const dx = 0.489 * Math.sin(2.4 * i),
          dz = 0.673 * Math.cos(2.4 * i);
        if (z === -0.84 && dx < 0.01 && dz > -0.02) continue;
        line(0, 0.352, 0, dx, 0.014, dz, 0.064, hue, 'twig', 'bark');
      }
      for (let i = 0; i < 117; i++) {
        const u = rand(-0.545, 0.545),
          v = rand(-0.799, 0.799),
          s = rand(0.009, 0.051);
        if (z === -0.84 && u < -0.06 && v > 0.06) continue;
        add('pebble', u, 0.021, v, s, s * 0.73, s * 0.92, pick([0x835237, 0x48301a, 0x716032, 0x463a24]));
        if (i % 3 === 0)
          add(
            'sedge',
            u,
            0.019,
            v,
            1,
            rand(0.7, 1.4),
            1,
            pick([0x748822, 0x556c17, 0x836a2b]),
            'white',
            0,
            rand(0, pi * 2),
          );
      }
    },
    r,
  );
}
function hydrant(x, z) {
  group(x, 0, z, 0, () => {
    solid(0, 0.5, 0, 0.412, 1.08, 0.412);
    add('cast', 0, 0, 0, 1, 1, 1, 0xffffff, 'hydrant', 0, 0, 0, 'metal');
    for (let i = 0; i < 12; i++) {
      const a = (pi * i) / 6,
        X = Math.sin(a),
        Z = Math.cos(a);
      for (const y of [0.127, 0.872])
        add('nut', X * 0.196, y, Z * 0.196, 0.037, 0.044, 0.037, 0x644634, 'white', 0, a, 0, 'metal');
      line(0.197 * X, 0.881, 0.197 * Z, 0.09 * X, 1.011, 0.09 * Z, 0.011, 0xc72b17, 'rod');
    }
    for (const [y, r, h] of [
      [0.047, 0.229, 0.058],
      [0.1, 0.217, 0.031],
      [0.791, 0.183, 0.019],
      [0.815, 0.218, 0.038],
      [0.842, 0.219, 0.023],
      [1.02, 0.079, 0.024],
    ]) {
      pole(0, y, 0, r, h, 0xc98f7b, 'hydrant', 'metal');
      if (y === 0.815 || y === 0.1) ring(0, y + 0.019, 0, r, 0.004, 0x523529, pi / 2);
    }
    add('nut', 0, 1.061, 0, 0.099, 0.078, 0.099, 0x654433, 'white', 0, 0, 0, 'metal');
    for (let a of [-1, 0, 1])
      group(0, 0, 0, (a * pi) / 2, () => {
        add('pole', 0, 0.563, 0.181, 0.194, 0.203, 0.194, 0xffffff, 'hydrant', pi / 2, 0, 0, 'metal');
        for (const [z, r, c] of [
          [0.212, 0.111, red],
          [0.23, 0.099, iron],
          [0.255, 0.105, 0xbc2d1b],
          [0.27, 0.103, red],
        ])
          add('pole', 0, 0.564, z, r * 2, 0.019, r * 2, c, 'white', pi / 2, 0, 0, 'metal');
        add('nut', 0, 0.564, 0.302, 0.088, 0.058, 0.088, 0x693a28, 'white', pi / 2, 0, 0, 'metal');
        ring(0, 0.564, 0.279, 0.091, 0.006, 0x5a2e20);
        for (let i = 0; i < 9; i++)
          box(
            0.088 * Math.sin(i * 0.698),
            0.564 + 0.088 * Math.cos(i * 0.698),
            0.28,
            0.011,
            0.011,
            0.012,
            0xe84d22,
          );
      });
    for (let i = 0; i <= 23; i++) {
      const t = i / 23,
        theta = Math.atan2(-0.88 * Math.cos(t * pi), 0.287);
      add(
        'chain',
        0.273 * t,
        0.488 - 0.275 * Math.sin(pi * t),
        0.283 - 0.153 * t,
        0.032,
        0.017,
        0.019,
        0x593e29,
        'white',
        i % 2 ? 1.27 : 0,
        0.48,
        theta,
        'metal',
      );
    }
    plane(
      0,
      0.355,
      0.161,
      0.145,
      0.082,
      0xffeedd,
      label('nyc', 'NYC', '#dfcbac', '#201912', 'Arial', 2),
      0,
      0,
      -0.12,
    );
    plane(0, 0.263, 0.16, 0.134, 0.04, cream, label('water', 'WATER • 1934', null, '#f8c374', 'Arial', 4.8));
  });
}

function lamp(x, z, sign) {
  group(x, 0, z, 0, () => {
    solid(0, 1.98, 0, 0.33, 3.96, 0.33);
    pole(0, 1.95, 0, 0.078, 3.9, iron);
    pole(0, 0.45, 0, 0.153, 0.9, black);
    for (const [y, r, h] of [
      [0.084, 0.265, 0.165],
      [0.23, 0.209, 0.115],
      [0.82, 0.2, 0.115],
      [0.95, 0.168, 0.09],
      [1.16, 0.116, 0.085],
      [3.56, 0.146, 0.19],
      [3.84, 0.229, 0.068],
    ])
      pole(0, y, 0, r, h, iron);
    for (let i = 0; i < 10; i++)
      pole(0.15 * Math.cos(i * 0.628), 0.51, 0.15 * Math.sin(i * 0.628), 0.019, 0.54, iron);
    add('cap', 0, 4.181, 0, 0.556, 0.616, 0.556, 0xffd882, 'white', pi, 0, 0, 'glow');
    for (let i = 0; i < 6; i++) {
      let dx = Math.sin((i * pi) / 3),
        dz = Math.cos((i * pi) / 3);
      line(dx * 0.16, 3.841, dz * 0.16, dx * 0.278, 4.5, dz * 0.278, 0.02, iron);
    }
    add('cap', 0, 4.62, 0, 0.706, 0.257, 0.706, iron);
    ball(0, 4.81, 0, 0.118, 0.168, 0.118, iron);
    glow(0, 4.19, 0, 1.86);
    if (sign) {
      for (let i = 0; i < 2; i++)
        group(0, 0, 0, (i * pi) / 2, () => {
          const text = i ? 'Perry St' : 'Hudson St',
            h = 3.16 + i * 0.31;
          box(0, h, 0, 1.55, 0.302, 0.061, cream);
          for (const s of [-1, 1])
            plane(
              0,
              h,
              s * 0.034,
              1.52,
              0.276,
              0xffffff,
              label(text, text, '#095343', '#fffdee', 'Arial', 5.2),
              s === 1 ? 0 : pi,
              0,
              0,
              'sign',
            );
        });
    }
    for (let i = 0; i < 8; i++)
      add(
        'nut',
        0.219 * Math.sin((i * pi) / 4),
        0.18,
        0.219 * Math.cos((i * pi) / 4),
        0.033,
        0.033,
        0.033,
        0x665444,
        'white',
        0,
        (i * pi) / 4,
      );
    if (sign) plane(0, 0.517, 0.173, 0.146, 0.202, 0xffffff, 'flyer', 0, 0, 0.09);
    else if (x < 2)
      plane(0, 0.514, 0.174, 0.146, 0.196, 0xffffff, 'edition' + (z > 0 ? 1 : z < -20 ? 0 : 2), 0, 0, -0.12);
    else {
      for (let i = 0; i < 3; i++) pole(0, 0.454 + i * 0.042, 0, 0.174, 0.032, i % 2 ? 0xece6b7 : 0xf1b92f);
      plane(
        0,
        0.64,
        0.172,
        0.13,
        0.105,
        cream,
        label('311', 'CALL 311', '#efe2c0', '#27231d', 'Arial', 2.2),
        0,
        0,
        -0.058,
      );
    }
  });
}
function bicycle(x, z) {
  group(x, 0, z, 1.34, () => {
    const frame = 0x257779,
      leather = 0x8e4423,
      enamel = 0xffc657,
      steel = 0x9b9487;
    const tube = (a, b, r, c = frame) => line(...a, ...b, r, c, 'rod');
    function cable(points, r, c) {
      const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))).getPoints(23);
      for (let i = 1; i < path.length; i++) tube(path[i - 1].toArray(), path[i].toArray(), r, c);
    }
    const stem = [0.327, 0.831, 0],
      fork = [0.351, 0.743, 0],
      seat = [-0.18, 0.865, 0],
      shell = [0.037, 0.332, 0];
    for (const s of [-1, 1]) {
      let X = 0.561 * s;
      ring(X, 0.36, 0, 0.333, 0.028, black);
      ring(X, 0.36, 0, 0.305, 0.011, nickel);
      ring(X, 0.36, 0, 0.317, 0.004, cream);
      for (let i = 0; i < 28; i++) {
        let a = (pi * i) / 14,
          t = i % 2 === 0 ? -1 : 1;
        tube(
          [X + 0.027 * Math.sin(a + t * 0.45), 0.36 + 0.027 * Math.cos(a + t * 0.45), 0.034 * t],
          [X + 0.301 * Math.sin(a), 0.36 + 0.301 * Math.cos(a), 0],
          0.0015,
          nickel,
        );
      }
      for (const d of [-1, 1]) {
        add('nut', X, 0.36, 0.069 * d, 0.028, 0.032, 0.028, brass, 'white', pi / 2, 0, 0, 'metal');
        add('hub', X, 0.36, 0.036 * d, 0.054, 0.006, 0.054, steel, 'white', pi / 2, 0, 0, 'metal');
      }
      add('pole', X, 0.36, 0, 0.034, 0.123, 0.034, steel, 'white', pi / 2);
      add('seed', X + 0.103 * s, 0.196, 0, 0.054, 0.04, 0.021, enamel);
      tube([X + 0.163, 0.618, 0], [X + 0.15, 0.595, 0], 0.0045, iron);
      // The stays and fork reach both dropouts, leaving room for the tires.
      const back = [-0.561, 0.36, 0.053 * s],
        front = [0.561, 0.36, 0.052 * s];
      tube(back, seat, 0.0125);
      tube(back, [...shell.slice(0, 2), 0.044 * s], 0.0125);
      tube(front, [0.396, 0.59, 0.051 * s], 0.014);
      tube([0.396, 0.59, 0.051 * s], [0.351, 0.743, 0.036 * s], 0.018);
      tube([0.351, 0.743, 0.036 * s], fork, 0.019);
      // Crank, pedals and reflectors.
      const pedal = [shell[0] + 0.121 * s, shell[1] + 0.109 * s, 0.082 * s];
      tube([shell[0], shell[1], 0.063 * s], pedal, 0.015, nickel);
      tube(pedal, [pedal[0], pedal[1], 0.183 * s], 0.009, iron);
      for (let d of [-1, 1]) {
        box(pedal[0] + 0.032 * d, pedal[1], 0.136 * s, 0.019, 0.023, 0.098, black);
        box(pedal[0] + 0.042 * d, pedal[1], 0.136 * s, 0.002, 0.013, 0.086, enamel);
        box(pedal[0], pedal[1], 0.135 * s + d * 0.043, 0.07, 0.021, 0.008, nickel);
      }
      // Saddle springs, brake levers, cables and leather grips.
      tube([-0.272, 0.926, 0.049 * s], [-0.097, 0.968, 0.016 * s], 0.006, steel);
      tube([-0.27, 0.935, 0.048 * s], [-0.27, 0.978, 0.048 * s], 0.009, steel);
      for (let j = 0; j < 5; j++)
        add('chain', -0.27, 0.931 + j * 0.01, 0.048 * s, 0.016, 0.016, 0.016, iron, 'white', pi / 2);
      cable(
        [
          [0.32, 1.052, 0],
          [0.347, 1.062, 0.18 * s],
          [0.294, 1.077, 0.245 * s],
          [0.167, 1.075, 0.259 * s],
        ],
        0.014,
        nickel,
      );
      tube([0.275, 1.075, 0.249 * s], [0.132, 1.075, 0.26 * s], 0.024, leather);
      for (let j = 0; j < 13; j++)
        tube(
          [0.261 - 0.01 * j, 1.075, (0.249 + j * 0.00083) * s],
          [0.26 - 0.01 * j, 1.075, (0.249 + j * 0.00083) * s],
          0.0245,
          0x5f3324,
        );
      ball(0.135, 1.075, 0.26 * s, 0.04, 0.045, 0.045, leather);
      tube([0.279, 1.075, 0.245 * s], [0.281, 1.044, 0.194 * s], 0.014, steel);
      tube([0.281, 1.044, 0.194 * s], [0.154, 1.039, 0.193 * s], 0.007, steel);
      cable(
        [
          [0.28, 1.046, 0.193 * s],
          [0.43, 0.979, 0.209 * s],
          [0.434, 0.826, 0.126 * s],
          [0.364, 0.683, 0.045 * s],
        ],
        0.0036,
        black,
      );
      // Twin rear rack rails.
      tube([-0.785, 0.754, 0.077 * s], [-0.209, 0.754, 0.077 * s], 0.009, steel);
      tube(back, [-0.733, 0.754, 0.077 * s], 0.008, steel);
      tube(back, [-0.434, 0.754, 0.077 * s], 0.008, steel);
      tube([-0.213, 0.754, 0.077 * s], seat, 0.007, steel);
      tube([0.037, 0.332 + s * 0.092, -0.054], [-0.561, 0.36 + s * 0.053, -0.054], 0.005, iron);
    }
    for (let i = 0; i < 7; i++)
      tube([-0.785 + 0.075 * i, 0.754, -0.078], [-0.785 + 0.075 * i, 0.754, 0.078], 0.006, steel);
    box(-0.784, 0.735, 0, 0.028, 0.044, 0.118, black);
    box(-0.802, 0.736, 0, 0.012, 0.037, 0.103, red, 'white', 0, 0, 0, 'glow');
    tube(stem, seat, 0.019);
    tube(fork, shell, 0.023);
    tube(shell, seat, 0.019);
    tube(fork, [0.312, 0.901, 0], 0.027);
    tube([0.319, 0.897, 0], [0.28, 1.052, 0], 0.014, nickel);
    tube([0.28, 1.052, 0], [0.319, 1.052, 0], 0.015, nickel);
    tube(seat, [-0.218, 0.948, 0], 0.015, nickel);
    tube([-0.274, 0.933, 0], [-0.101, 0.963, 0], 0.009, steel);
    tube([-0.005, 0.42, 0], [0.037, 0.358, 0], 0.0045, iron);
    tube([-0.005, 0.42, 0], [-0.23, 0.811, 0], 0.0035, iron);
    tube([-0.23, 0.811, 0], [0.321, 0.818, 0], 0.0035, iron);
    tube([0.327, 0.832, 0], [0.315, 0.885, 0], 0.0275, enamel);
    tube([-0.157, 0.864, 0], [-0.127, 0.861, 0], 0.02, enamel);
    tube([0.265, 0.836, 0], [0.292, 0.834, 0], 0.02, enamel);
    ball(-0.253, 0.986, 0, 0.186, 0.063, 0.168, leather);
    ball(-0.168, 0.98, 0, 0.243, 0.058, 0.098, leather);
    for (let s of [-1, 1])
      for (let i = 0; i < 3; i++)
        add('seed', -0.278 + i * 0.018, 0.985, 0.081 * s, 0.008, 0.008, 0.009, brass);
    for (let i = 0; i < 9; i++) {
      const a = (2 * pi * i) / 9;
      tube(
        [0.037, 0.332, -0.055],
        [0.037 + 0.09 * Math.sin(a), 0.332 + 0.09 * Math.cos(a), -0.055],
        0.007,
        nickel,
      );
    }
    ring(0.037, 0.332, -0.055, 0.086, 0.008, steel);
    add('pole', 0.037, 0.332, 0, 0.068, 0.128, 0.068, steel, 'white', pi / 2);
    for (let i = 0; i < 4; i++)
      add(
        'pole',
        -0.561,
        0.36,
        -0.044 - 0.005 * i,
        0.101 - i * 0.012,
        0.006,
        0.101 - i * 0.012,
        nickel,
        'white',
        pi / 2,
      );
    // Front wire basket with the late edition and a parcel tied with string.
    for (let s of [-1, 1]) {
      tube([0.506, 0.758, 0.096 * s], [0.561, 0.36, 0.051 * s], 0.006, nickel);
      for (let i = 0; i < 6; i++) {
        const t = i * 0.2,
          w = 0.11 + 0.033 * t,
          d = 0.144 + 0.04 * t,
          y = 0.761 + 0.244 * t;
        tube([0.569 + w * s, y, -d], [0.569 + w * s, y, d], i === 5 ? 0.007 : 0.004, 0x524333);
        tube([0.569 - w, y, d * s], [0.569 + w, y, d * s], i === 5 ? 0.007 : 0.004, 0x524333);
      }
      for (let i = -4; i <= 4; i++) {
        tube([0.569 + 0.11 * s, 0.759, i * 0.036], [0.569 + 0.143 * s, 1.005, i * 0.046], 0.004, 0x524333);
        tube(
          [0.569 + i * 0.0275, 0.759, 0.144 * s],
          [0.569 + i * 0.03575, 1.005, 0.184 * s],
          0.004,
          0x524333,
        );
      }
    }
    box(0.564, 0.763, 0, 0.231, 0.012, 0.296, 0x553720);
    box(0.543, 0.87, 0.045, 0.146, 0.201, 0.164, 0xb0783d, 'wood');
    box(0.543, 0.87, 0.045, 0.149, 0.204, 0.009, cream);
    box(0.543, 0.875, 0.045, 0.15, 0.008, 0.168, cream);
    for (let i = 0; i < 2; i++) {
      const x = 0.514 + i * 0.102;
      add(
        'pole',
        x,
        0.919,
        -0.092,
        0.082,
        0.316,
        0.082,
        0xffffff,
        'edition' + i,
        0.047,
        0,
        0.162 - i * 0.347,
      );
      add(
        'pole',
        x,
        0.963,
        -0.092,
        0.087,
        0.012,
        0.087,
        i ? red : iron,
        'white',
        0.047,
        0,
        0.162 - i * 0.347,
      );
    }
    ball(0.398, 0.857, 0, 0.109, 0.092, 0.086, steel, 'white', 'metal');
    add('pole', 0.449, 0.857, 0, 0.068, 0.016, 0.068, cream, 'white', 0, 0, pi / 2, 'glow');
    // Cable lock loops behind the lamppost and wraps below the top tube.
    cable(
      [
        [0.067, 0.874, 0],
        [0.191, 0.841, 0.171],
        [0.314, 0.709, 0.492],
        [0.202, 0.676, 0.692],
        [-0.076, 0.681, 0.612],
        [-0.079, 0.723, 0.254],
        [0.036, 0.762, -0.066],
        [0.067, 0.874, 0],
      ],
      0.012,
      black,
    );
    box(0.062, 0.795, -0.057, 0.061, 0.081, 0.044, enamel, 'white', -0.41, 0.42);
    for (let j = -2; j <= 2; j++) solid(j * 0.342, 0.506, 0, 0.324, 0.89, 0.133);
  });
}
function press() {
  const editions = [
    ['Village Press', 'GOLDEN MILE', 'Falling leaves on Hudson Street', '#18393b'],
    ['MUSIC WEEK', 'PARK ROW TRIO', 'Three old friends play one last show', '#912e23'],
    ['WEST SIDE', 'NIGHT OWL', 'Inside the diner that never sleeps', '#242336'],
  ];
  editions.forEach(([name, head, story, ink], i) => {
    canvas('edition' + i, 384, 576, (c, w, h) => {
      c.fillStyle = '#efdeba';
      c.fillRect(0, 0, w, h);
      c.fillStyle = ink;
      c.fillRect(13, 14, w - 26, 72);
      c.textAlign = 'center';
      c.fillStyle = '#efe6cd';
      c.font = 'bold ' + (i ? 48 : 58) + 'px ' + (i ? 'Arial' : 'Georgia');
      c.fillText(name, w / 2, 70, w - 42);
      c.fillStyle = ink;
      c.font = 'bold 14px Georgia';
      c.fillText('NEW YORK      •      OCTOBER 31      •      50¢', w / 2, 105, w - 38);
      c.fillRect(18, 111, w - 36, 2);
      c.font = 'bold 64px Georgia';
      c.fillText(head, w / 2, 175, w - 36);
      c.font = 'italic 26px Georgia';
      c.fillText(story, w / 2, 208, w - 36);
      c.fillRect(16, 218, 352, 184);
      c.fillStyle = '#eabb73';
      c.beginPath();
      c.arc(250, 302, 65, 0, 2 * pi);
      c.fill();
      if (i === 1) {
        for (let k = 0; k < 3; k++) {
          const x = 117 + 72 * k,
            y = 268 + Math.abs(k - 1) * 27;
          c.fillStyle = k === 2 ? '#192731' : '#eabb73';
          c.fillRect(x - 4, y, 7, 79);
          c.fillRect(x, y, 34, 12);
          c.beginPath();
          c.ellipse(x - 18, y + 77, 23, 16, -0.52, 0, pi * 2);
          c.fill();
        }
      } else {
        c.fillStyle = '#342833';
        for (let k = 0; k < 14; k++) {
          const n = rand(24, 119);
          c.fillRect(16 + k * 25, 402 - n, 26, n);
          c.fillRect(22 + k * 25, 395 - n, 15, 13);
        }
        c.fillRect(149, 270, 41, 121);
        c.fillRect(155, 244, 29, 47);
        c.fillRect(166, 219, 5, 42);
        c.fillStyle = '#f2bd72';
        for (let k = 0; k < 132; k++) c.fillRect(rand(20, 357), rand(329, 392), 4, 6);
      }
      for (let j = 0; j < 3; j++) {
        c.fillStyle = ink;
        c.fillRect(16 + j * 119, 419, 103, 7);
        for (let k = 0; k < 20; k++) c.fillRect(16 + j * 119, 434 + k * 6.4, rand(70, 109), 2.6);
      }
      for (let k = 0; k < 7400; k++) {
        c.fillStyle = k % 2 ? '#ffecbe44' : '#48352230';
        c.fillRect(rand(0, w), rand(0, h), rand(0.7, 2.2), rand(0.5, 3.2));
      }
    });
  });
}
function newsstand() {
  const teal = 0x235353,
    rim = 0x496761;
  // The old vending box has become a library. Leave an aisle under its coin slot.
  group(13.25, 0, -1, -pi / 2, () => {
    for (let s of [-1, 1]) {
      wall(0.48 * s, 0.184, 0, 0.074, 0.368, 0.72, teal);
      box(0.485 * s, 0.032, 0, 0.107, 0.064, 0.743, iron);
      for (let d of [-1, 1])
        add('nut', 0.489 * s, 0.035, 0.374 * d, 0.026, 0.022, 0.026, brass, 'white', pi / 2);
    }
    wall(0, 0.827, 0, 1.04, 0.964, 0.752, teal);
    box(0, 1.315, 0, 1.075, 0.058, 0.797, rim);
    box(0, 0.697, 0.378, 0.971, 0.689, 0.031, 0x151e22);
    box(0, 1.168, 0.384, 0.995, 0.213, 0.019, brass);
    plane(0, 1.168, 0.395, 0.969, 0.182, 0xffffff, label('news', 'THE VILLAGE PRESS', '#eef2df', '#192637'));
    for (let i = -1; i <= 1; i++) {
      plane(i * 0.313, 0.813, 0.401, 0.289, 0.436, 0xffffff, 'edition' + (i + 1), 0, 0, i * 0.013);
      box(i * 0.313, 0.553, 0.412, 0.295, 0.038, 0.059, rim);
      for (let j = 0; j < 2; j++)
        add('nut', i * 0.313 + (j - 0.5) * 0.23, 0.552, 0.444, 0.016, 0.006, 0.016, nickel, 'white', pi / 2);
    }
    for (let s of [-1, 1]) box(0.402 * s, 0.44, 0.43, 0.054, 0.058, 0.103, nickel);
    line(-0.405, 0.44, 0.479, 0.405, 0.44, 0.479, 0.017, nickel);
    box(0.113, 1.308, 0.41, 0.223, 0.065, 0.04, 0x887d6b);
    box(0.143, 1.308, 0.434, 0.103, 0.009, 0.007, black);
    plane(
      0.039,
      1.308,
      0.433,
      0.054,
      0.051,
      cream,
      label('newsCoin', '50¢', '#20252b', '#d1ac65', 'Georgia', 1),
    );
    solid(0, 0.115, -0.272, 0.851, 0.23, 0.188);
    for (let i = 0; i < 8; i++) {
      group(0.289, 0.012 + i * 0.013, 0.135, i * 0.071, () => {
        box(0, 0, 0, 0.175, 0.012, 0.182, i % 2 ? cream : 0x94572d);
        box(0, 0.001, 0.091, 0.152, 0.007, 0.002, i % 2 ? brass : iron);
      });
    }
    plane(0.29, 0.111, 0.135, 0.165, 0.168, 0xffffff, 'edition2', 0.497, -pi / 2);
    for (let i = 0; i < 19; i++) {
      let h = rand(0.122, 0.224),
        x = -0.404 + i * 0.044,
        w = rand(0.031, 0.042);
      box(x, h / 2, -0.266, w, h, 0.172, pick([teal, red, brass, cream, 0x533629, 0x4d5371]));
      for (let j = 0; j < 4; j++)
        box(x, j < 2 ? 0.018 + j * 0.009 : h - 0.018 - (j - 2) * 0.01, -0.178, w, 0.003, 0.004, brass);
      box(x, h * 0.526, -0.177, w * 0.32, h * 0.37, 0.006, cream);
    }
    box(-0.196, 0.103, 0.09, 0.16, 0.204, 0.189, 0xa9442d);
    plane(-0.196, 0.103, 0.186, 0.132, 0.169, 0xffffff, 'edition1');
    solid(-0.196, 0.103, 0.09, 0.16, 0.204, 0.189);
    solid(0.29, 0.056, 0.135, 0.181, 0.112, 0.17);
    // Brass gooseneck and a porcelain teacup with a saucer.
    pole(-0.321, 0.011, -0.005, 0.039, 0.016, brass);
    line(-0.321, 0.018, -0.005, -0.312, 0.235, 0.007, 0.006, brass);
    line(-0.312, 0.235, 0.007, -0.214, 0.291, 0.059, 0.005, brass);
    add('cap', -0.214, 0.284, 0.059, 0.073, 0.043, 0.073, 0x804827);
    ball(-0.214, 0.261, 0.059, 0.035, 0.034, 0.035, cream, 'white', 'glow');
    glow(-0.214, 0.255, 0.059, 0.136);
    pole(-0.195, 0.208, 0.118, 0.036, 0.005, cream);
    pole(-0.195, 0.226, 0.118, 0.024, 0.034, cream);
    pole(-0.195, 0.244, 0.118, 0.02, 0.002, 0x4c2314);
    ring(-0.172, 0.229, 0.118, 0.012, 0.003, cream);
  });
}
function manhole() {
  canvas('ironwork', 512, 512, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.beginPath();
    c.arc(0, 0, 255, 0, pi * 2);
    c.clip();
    c.fillStyle = '#423935';
    c.fillRect(-256, -256, 512, 512);
    for (let i = -11; i < 12; i++)
      for (let j = -11; j < 12; j++) {
        c.save();
        c.translate(i * 23, j * 23);
        c.rotate((i + j) % 2 ? pi * 0.25 : -pi * 0.25);
        c.fillStyle = '#211e1b';
        c.fillRect(-4, -12, 11, 28);
        c.fillStyle = '#a3896a';
        c.fillRect(-6, -14, 10, 27);
        c.fillStyle = '#594e45';
        c.fillRect(-5, -12, 9, 25);
        c.restore();
      }
    for (let r of [103, 164, 224, 241, 249]) {
      c.lineWidth = r === 164 ? 64 : 6;
      c.strokeStyle = '#352d29';
      c.beginPath();
      c.arc(0, 0, r, 0, pi * 2);
      c.stroke();
      c.lineWidth = 2;
      c.strokeStyle = '#897663';
      c.beginPath();
      c.arc(0, 0, r - 2, 0, pi * 2);
      c.stroke();
    }
    c.textAlign = 'center';
    c.font = 'bold 38px Georgia';
    for (let i = 0; i < 2; i++)
      [...'N Y C   S E W E R'].forEach((ch, j) => {
        c.save();
        c.rotate(i * pi + (j - 8) * 0.169);
        c.fillStyle = '#17120c';
        c.fillText(ch, 2, -144);
        c.fillStyle = '#98836d';
        c.fillText(ch, 0, -147);
        c.restore();
      });
    for (let k = 0; k < 32000; k++) {
      c.fillStyle = k % 2 ? '#19120e80' : '#bca89332';
      c.fillRect(rand(-256, 256), rand(-256, 256), rand(1, 3), rand(1, 3));
    }
  });
  for (const [x, z] of [
    [2.56, 3.51],
    [7.4, -2.1],
    [3.05, -15.1],
  ]) {
    pole(x, -0.119, z, 0.424, 0.017, iron);
    plane(x, -0.108, z, 0.851, 0.851, 0xffffff, 'ironwork', rand(0, pi), -pi / 2);
    ring(x, -0.111, z, 0.416, 0.007, 0x876951, pi / 2);
    for (let k = -2; k <= 2; k++)
      box(x + k * 0.046, -0.105, z, 0.021, 0.006, 0.242 - Math.abs(k) * 0.048, 0x181513);
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3;
      add('nut', x + 0.348 * Math.sin(a), -0.108, z + 0.348 * Math.cos(a), 0.019, 0.012, 0.019, 0x876856);
    }
    steam.push([point(x, -0.092, z), 1.1]);
  }
}
export function street() {
  chassis();
  patina();
  press();
  secrets();
  for (const z of [-0.84, -11.2, -20.6, 12.35]) tree(1.06, z, 1);
  for (const z of [10.2, 1.9, -6.12, -17.1]) tree(10.6, z, 0.93);
  for (let i = 0; i < 4; i++) {
    lamp(1.11, 3.15 - i * 8.96, i === 1);
    lamp(10.26, 6 - i * 9.31, false);
  }
  bicycle(0.596, 3.14);
  hydrant(1.07, 5.84);
  hydrant(10.27, -7.32);
  car(3.55, -3.86, 0xffbb16, 0, true, 0);
  car(3.53, -12, 0x333e46, 0, false, 1);
  car(7.9, 4.45, 0x772719, pi, false, 2);
  car(8.13, -9.36, 0xffc137, pi, true, 3);
  car(3.44, 13.3, 0x5e7783, 0, false, 4);
  car(8.22, 13.1, 0xe2ddd1, pi, false, 5);
  manhole();
  for (let i = 0; i < 6; i++) {
    const [x, z] = [
      [-0.25, -2.76],
      [-2.2, -12.98],
      [0.16, -11.8],
      [11.34, 1.2],
      [12.64, -8.12],
      [-5.522, 1.71],
    ][i];
    citizens.push([i, x, z, rand(1.63, 1.85)]);
  }
  newsstand();
}
