import { eased } from './edges.js';
import * as T from 'three';
import { add, box, ball, plane, solid, line, group, pi, canvas, shapes } from './render.js';
import { glow, label, iron, cream } from './block.js';

const tau = 2 * pi,
  chrome = 0xd7d5c8,
  rubber = 0x191a19,
  black = 0x151617;
const bits = (x, y, z, w, h, d, c, mode = 'lit', rx = 0, ry = 0, rz = 0) =>
  add('box', x, y, z, w, h, d, c, 'white', rx, ry, rz, mode);
function axle(x, y, z, diam, len, color, rz = pi / 2, map = 'white', kind = 'hub') {
  add(kind, x, y, z, diam, len, diam, color, map, 0, 0, rz, 'metal');
}
function pipe(path, r, c) {
  for (let i = 1; i < path.length; i++) line(...path[i - 1], ...path[i], r, c, 'rod');
}
function surface(name, rows, paired = false) {
  const pos = [],
    uv = [],
    indices = [],
    n = rows[0].length;
  rows.forEach((row, i) =>
    row.forEach(([x, y, z], j) => {
      pos.push(x, y, z);
      uv.push(j / (n - 1), i / (rows.length - 1));
      if (!i || !j) return;
      const k = i * n + j;
      indices.push(k - 1, k - n - 1, k - n, k - 1, k - n, k);
    }),
  );
  // Reflect and rewind the second side so normal and front-face tests agree.
  if (paired) {
    const offset = pos.length / 3;
    pos.push(...pos.map((p, i) => (i % 3 ? p : -p)));
    uv.push(...uv);
    indices.push(
      ...indices
        .slice()
        .reverse()
        .map((i) => i + offset),
    );
  }
  const mesh = (shapes[name] = new T.BufferGeometry());
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
}
// Longitudinal stations define the curved belt line and wheel wells.
// The central floor pan stays separate from the painted outer shell.
function makeBody() {
  const arch = (z) => {
    const d = Math.abs(Math.abs(z) - 1.454);
    return d > 0.399 ? 0.24 : 0.317 + Math.sqrt(0.4 ** 2 - d ** 2);
  };
  const stations = [
    [-2.398, 0.817, 0.81],
    [-2.34, 0.858, 0.832],
    [-2.26, 0.89, 0.886],
    [-2.06, 0.917, 0.94],
    [-1.46, 0.948, 0.968],
    [-1.13, 0.94, 0.982],
    [-0.17, 0.94, 0.955],
    [0.86, 0.936, 0.917],
    [1.28, 0.941, 0.906],
    [1.69, 0.94, 0.866],
    [2.068, 0.875, 0.796],
    [2.218, 0.86, 0.796],
    [2.302, 0.842, 0.753],
    [2.347, 0.815, 0.726],
  ];
  function profile(z) {
    const i = Math.max(
        1,
        stations.findIndex(([t]) => z <= t),
      ),
      [u, a, b] = stations[i - 1],
      [v, c, d] = stations[i],
      k = (z - u) / (v - u);
    return [a + (c - a) * k, b + (d - b) * k];
  }
  const slices = stations.map(([z]) => z);
  for (const s of [-1, 1])
    for (let i = 0; i <= 18; i++) slices.push(s * (1.454 + 0.4 * Math.cos((i * pi) / 18)));
  slices.sort((a, b) => a - b);
  const top = [],
    flank = [],
    lip = [];
  for (const z of slices) {
    const [w, y] = profile(z),
      base = arch(z);
    top.push([
      [-w + 0.032, y - 0.07, z],
      [-w + 0.116, y - 0.014, z],
      [-0.48, y + 0.006, z],
      [0, y + 0.022, z],
      [0.48, y + 0.006, z],
      [w - 0.116, y - 0.014, z],
      [w - 0.032, y - 0.07, z],
    ]);
    flank.push([
      [w - 0.034, base, z],
      [w - 0.009, base + 0.044, z],
      [w, 0.786 * y + 0.207 * base, z],
      [w - 0.01, y - 0.094, z],
      [w - 0.032, y - 0.07, z],
    ]);
    lip.push([
      [w - 0.126, base + 0.007, z],
      [w - 0.034, base, z],
      [w - 0.014, base + 0.017, z],
    ]);
  }
  surface('bonnet', top);
  surface('flank', flank, true);
  surface('lip', lip, true);
  // A continuous pressed pan follows both wheel openings. At every station
  // its outermost edge shares the exact vertices of the coloured panel.
  // Keep this single skin behind the individual rails and engine parts.
  const pan = flank.map((row) => {
    const [x, y, z] = row[0];
    const arch = y > 0.27;
    const inside = arch ? 0.678 : Math.min(0.687, x - 0.103);
    return [
      [-x, y, z],
      [-inside, y + 0.006, z],
      [-0.67, 0.25, z],
      [0, 0.26, z],
      [0.67, 0.25, z],
      [inside, y + 0.006, z],
      [x, y, z],
    ];
  });
  // Sedan, wagon and two-door coupe share the same stamped lower body.
  // The glass tapers independently as the pillars sweep toward the roof.
  function glasshouse(suffix, roof, left, right) {
    const windows = [],
      pillars = [],
      cap = [];
    for (const [z, w, h] of roof) {
      const y = profile(z)[1] - 0.065;
      windows.push([
        [-w, h - 0.041, z],
        [-w + 0.047, h - 0.012, z],
        [-w + 0.171, h + 0.017, z],
        [0, h + 0.042, z],
        [w - 0.171, h + 0.017, z],
        [w - 0.047, h - 0.012, z],
        [w, h - 0.041, z],
      ]);
      pillars.push([
        [0.884, y, z],
        [(0.884 + w) * 0.5 + 0.019, (y + h) * 0.5, z],
        [w, h - 0.041, z],
      ]);
      if (z >= left && z <= right)
        cap.push([
          [-w - 0.008, h - 0.037, z],
          [-w + 0.036, h + 0.004, z],
          [-w + 0.165, h + 0.033, z],
          [0, h + 0.054, z],
          [w - 0.165, h + 0.033, z],
          [w - 0.036, h + 0.004, z],
          [w + 0.008, h - 0.037, z],
        ]);
    }
    surface('windows' + suffix, windows);
    surface('sideglass' + suffix, pillars, true);
    surface('roof' + suffix, cap);
  }
  glasshouse(
    '',
    [
      [-1.723, 0.843, 0.994],
      [-1.63, 0.83, 1.038],
      [-1.034, 0.739, 1.412],
      [-0.861, 0.705, 1.467],
      [-0.63, 0.694, 1.487],
      [-0.13, 0.703, 1.49],
      [0.183, 0.719, 1.477],
      [0.382, 0.727, 1.434],
      [1.08, 0.832, 0.995],
      [1.18, 0.841, 0.945],
    ],
    -1.034,
    0.382,
  );
  glasshouse(
    'W',
    [
      [-2.223, 0.85, 0.875],
      [-2.151, 0.827, 1.13],
      [-1.912, 0.768, 1.523],
      [-1.709, 0.753, 1.549],
      [-0.739, 0.735, 1.568],
      [-0.224, 0.723, 1.557],
      [0.217, 0.724, 1.521],
      [0.386, 0.733, 1.465],
      [1.088, 0.842, 0.991],
      [1.18, 0.85, 0.942],
    ],
    -1.912,
    0.386,
  );
  glasshouse(
    'C',
    [
      [-1.847, 0.865, 0.953],
      [-1.458, 0.832, 1.091],
      [-0.932, 0.756, 1.319],
      [-0.736, 0.726, 1.371],
      [-0.428, 0.691, 1.391],
      [-0.159, 0.694, 1.38],
      [0.176, 0.717, 1.33],
      [1.03, 0.841, 0.943],
      [1.12, 0.85, 0.91],
    ],
    -0.932,
    0.176,
  );
  // Filled steel wheel tubs prevent seeing the sunlit underside of the bonnet.
  const well = [];
  for (let i = 0; i <= 22; i++) {
    const t = (i * pi) / 22,
      y = 0.318 + 0.384 * Math.sin(t),
      z = 0.39 * Math.cos(t);
    well.push([
      [0.683, 0.336, z],
      [0.689, y, z],
      [0.907, y, z],
    ]);
  }
  surface('wheelTub', well, true);
  // Wrap the front and rear fascia around the corners.
  for (const s of [-1, 1]) {
    // Share all perimeter vertices with the hood and flanks.
    const end = s === 1 ? slices.length - 1 : 0;
    const rows = flank[end].map(([x, y, z], i) => {
      const d = s * [0.053, 0.077, 0.089, 0.055, 0.03][i];
      return [
        [-x, y, z],
        [-x + 0.071, y + 0.005, z + d * 0.45],
        [-0.48, y + 0.009, z + d * 0.82],
        [0, y + 0.013, z + d],
        [0.48, y + 0.009, z + d * 0.82],
        [x - 0.071, y + 0.005, z + d * 0.45],
        [x, y, z],
      ];
    });
    rows.push(top[end]);
    surface(s === 1 ? 'nose' : 'tail', rows);
    // The curved corners of both bumpers continue below the car, too.
    if (s === 1) pan.push(rows[0]);
    else pan.unshift(rows[0]);
  }
  surface('belly', pan);
}
export function chassis() {
  shapes.rod = new T.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
  shapes.hub = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  shapes.nut = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  // Tire sidewalls, shoulder roll-off and grooves occupy one reusable mesh.
  const tire = [
    [0.218, 0.098],
    [0.231, 0.116],
    [0.3, 0.117],
    [0.314, 0.106],
    [0.332, 0.093],
    [0.34, 0.079],
  ];
  for (const z of [0.051, 0.013, -0.023, -0.062])
    tire.push([0.34, z + 0.003], [0.333, z + 0.002], [0.333, z - 0.003], [0.34, z - 0.004]);
  tire.push(
    [0.34, -0.079],
    [0.332, -0.093],
    [0.314, -0.106],
    [0.3, -0.117],
    [0.231, -0.116],
    [0.218, -0.098],
  );
  shapes.tire = new T.LatheGeometry(
    tire.map((p) => new T.Vector2(...p)),
    34,
  );
  makeBody();
  canvas('rubber', 512, 184, (c, w, h) => {
    c.fillStyle = '#211f20';
    c.fillRect(0, 0, w, h);
    for (let i = -2; i < 19; i++) {
      c.strokeStyle = '#0d0e10';
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(i * 32, 38);
      c.lineTo(i * 32 + 12, 85);
      c.lineTo(i * 32 + 10, 106);
      c.lineTo(i * 32 + 20, 148);
      c.stroke();
      c.strokeStyle = '#504849';
      c.lineWidth = 2;
      c.stroke();
    }
  });
  // Embossing follows the outer annulus, independent of the curved tread UVs.
  canvas('sidewall', 512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = '#544e47';
    c.font = 'bold 21px Arial';
    c.textAlign = 'center';
    const words = ['HUDSON', '225 / 55 R17', 'ALL SEASON', 'RADIAL'];
    words.forEach((word, i) => {
      [...word].forEach((ch, k) => {
        c.save();
        c.rotate((i * pi) / 2 + (k - (word.length - 1) / 2) * 0.102);
        c.fillText(ch, 0, -196);
        c.restore();
      });
    });
    for (const r of [185, 221]) {
      c.strokeStyle = '#3e3631';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
  });
  canvas('checker', 512, 32, (c, w, h) => {
    c.fillStyle = '#ffbd28';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#241d18';
    for (let i = 0; i < 32; i++) c.fillRect(i * 16, (i % 2) * 16, 16, 16);
  });
  canvas('carGlass', 384, 160, (c, w, h) => {
    let g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#262932');
    g.addColorStop(0.38, '#43444a');
    g.addColorStop(0.52, '#5f6368');
    g.addColorStop(0.66, '#292f36');
    g.addColorStop(1, '#403536');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) {
      c.fillStyle = '#bfc6d014';
      c.fillRect(k * 53, 0, 2, h);
    }
  });
  canvas('medallion', 224, 224, (c, w, h) => {
    c.fillStyle = '#241e18';
    c.beginPath();
    c.arc(112, 112, 110, 0, tau);
    c.fill();
    c.fillStyle = '#f8b720';
    c.font = 'bold 184px Arial';
    c.textAlign = 'center';
    c.fillText('T', 112, 179);
  });
  // Fluted glass follows two separate convex reflector cups.
  const lens = (shapes.headlamp = new T.PlaneGeometry(1, 1, 19, 6));
  const vertex = lens.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const x = vertex.getX(i),
      y = vertex.getY(i),
      dx = Math.min(Math.abs(x + 0.276), Math.abs(x + 0.047));
    const d = Math.max(0, 1 - 19.3 * dx * dx - 4 * y * y);
    vertex.setZ(i, 0.002 + 0.021 * d);
  }
  lens.computeVertexNormals();
  canvas('lowbeam', 192, 64, (c, w, h) => {
    c.fillStyle = '#353436';
    c.fillRect(0, 0, w, h);
    for (const x of [43, 105]) {
      const g = c.createRadialGradient(x, 32, 2, x, 32, 30);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.34, '#ffefd0');
      g.addColorStop(0.53, '#e5c486');
      g.addColorStop(0.72, '#6f5d45');
      g.addColorStop(0.95, '#fffad4');
      g.addColorStop(1, '#827560');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, 32, 30, 0, tau);
      c.fill();
    }
    c.fillStyle = '#f99729';
    c.fillRect(146, 3, 42, 58);
    for (let j = 0; j < w; j += 4) {
      c.fillStyle = '#ffffff24';
      c.fillRect(j, 0, 1, h);
    }
  });
}
function wheel(s, z, style) {
  const x = s * 0.837;
  add('tire', x, 0.336, z, 1, 1, 1, 0xffffff, 'rubber', 0, 0, (s * pi) / 2);
  plane(x + s * 0.118, 0.336, z, 0.668, 0.668, 0xffffff, 'sidewall', (s * pi) / 2);
  axle(x, 0.336, z, 0.45, 0.209, 0x3e3933);
  axle(x + s * 0.107, 0.336, z, 0.421, 0.008, chrome);
  axle(x + s * 0.113, 0.336, z, 0.393, 0.005, 0x201e1d);
  axle(x + s * 0.119, 0.336, z, 0.291, 0.004, 0x574f48);
  axle(x + s * 0.136, 0.336, z, 0.155, 0.037, chrome);
  axle(x + s * 0.157, 0.336, z, 0.07, 0.004, iron);
  const spokes = style === 0 ? 9 : style === 1 ? 6 : 5;
  for (let j = 0; j < spokes; j++) {
    const a = (tau * j) / spokes;
    bits(
      x + s * 0.129,
      0.336 + 0.132 * Math.cos(a),
      z + 0.132 * Math.sin(a),
      0.027,
      0.13,
      0.038,
      chrome,
      'metal',
      a,
    );
  }
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5;
    axle(
      x + s * 0.161,
      0.336 + 0.059 * Math.cos(a),
      z + 0.059 * Math.sin(a),
      0.016,
      0.017,
      0x756c61,
      pi / 2,
      'white',
      'nut',
    );
  }
  solid(s * 0.844, 0.335, z, 0.24, 0.67, 0.68);
}
function underbody(taxi) {
  const steel = 0x736e62,
    alloy = 0x9d998d,
    soot = 0x413a31,
    copper = 0xb96c44;
  add('belly', 0, 0, 0, 1, 1, 1, 0x403932);
  // Radiator support, return hoses, cooling pipes and front splash guard.
  bits(0, 0.219, 2.258, 1.492, 0.047, 0.194, 0x403a32);
  bits(0, 0.203, 2.345, 1.473, 0.053, 0.051, 0x2d2824);
  bits(0, 0.218, 2.005, 0.947, 0.059, 0.302, 0x2c2b28);
  for (let i = -14; i <= 14; i++) bits(0.031 * i, 0.183, 2.001, 0.008, 0.016, 0.255, i % 3 ? steel : alloy);
  for (let s of [-1, 1]) {
    bits(s * 0.504, 0.196, 2.005, 0.072, 0.093, 0.326, soot);
    bits(s * 0.602, 0.18, 2.013, 0.089, 0.073, 0.471, steel, 'metal', 0, s * 0.164);
    for (const z of [1.854, 2.192]) axle(s * 0.603, 0.137, z, 0.036, 0.02, alloy, 0, 'white', 'nut');
    pipe(
      [
        [s * 0.494, 0.198, 2.04],
        [s * 0.469, 0.134, 1.971],
        [s * 0.435, 0.134, 1.813],
        [s * 0.276, 0.164, 1.699],
      ],
      0.024,
      rubber,
    );
    add('pole', s * 0.45, 0.134, 1.889, 0.059, 0.018, 0.059, alloy, 'white', pi / 2, s * 0.216, 0, 'metal');
  }
  for (let i = -4; i <= 4; i++) axle(0.163 * i, 0.185, 2.273, 0.025, 0.022, alloy, 0, 'white', 'nut');
  axle(0.266, 0.151, 1.485, 0.152, 0.103, 0x835432, 0);
  axle(0.266, 0.117, 1.485, 0.157, 0.017, 0xafa497, 0);
  axle(0.266, 0.098, 1.485, 0.115, 0.02, 0x3a3532, 0);
  for (const z of [1.778, 2.145]) bits(0, 0.171, z, 0.941, 0.027, 0.024, 0x776c5e, 'metal');
  for (const z of [-2.274, -2.343]) bits(0, 0.229, z, 1.495, 0.037, 0.046, soot);
  // Tunnel, pressed longitudinal ribs and pinch welds along the rocker panels.
  for (let s of [-1, 1]) {
    bits(s * 0.405, 0.252, 0, 0.6, 0.054, 4.43, steel);
    for (let i = 0; i < 5; i++) {
      bits(s * (0.162 + i * 0.109), 0.216, -0.14, 0.048, 0.038, 2.08, i % 2 ? 0x57534c : steel);
    }
    for (const x of [0.122, 0.67]) {
      bits(s * x, 0.202, -0.06, 0.054, 0.071, 2.29, soot);
      bits(s * x, 0.17, -0.06, 0.074, 0.012, 2.29, 0x756e5d, 'metal');
      for (let i = 0; i < 8; i++)
        axle(s * x, 0.159, -1.104 + i * 0.297, 0.024, 0.014, alloy, 0, 'white', 'nut');
    }
    bits(0.816 * s, 0.245, -0.01, 0.161, 0.081, 2.17, 0x35322f);
    bits(0.894 * s, 0.225, -0.01, 0.015, 0.052, 2.07, 0x7e7367);
    for (const a of [-1, 1]) {
      const z = 1.454 * a;
      pipe(
        [
          [s * 0.657, 0.214, z - 0.261],
          [s * 0.805, 0.197, z],
          [s * 0.648, 0.212, z + 0.207],
        ],
        0.026,
        alloy,
      );
      pipe(
        [
          [s * 0.44, 0.212, z],
          [s * 0.76, 0.246, z],
        ],
        0.042,
        soot,
      );
      axle(s * 0.706, 0.25, z, 0.107, 0.047, alloy);
      for (let i = 0; i < 4; i++) axle(s * (0.521 + 0.022 * i), 0.213, z, 0.113 - i * 0.008, 0.013, black);
      bits(s * 0.407, 0.212, z, 0.421, 0.067, 0.117, steel, 'metal');
    }
  }
  bits(0, 0.297, -0.01, 0.24, 0.04, 4.39, soot);
  // Exhaust, braided flex joint, catalyst and rear silencer with tailpipe.
  pipe(
    [
      [0.345, 0.235, 1.78],
      [0.262, 0.174, 1.238],
      [0, 0.129, 0.86],
      [0, 0.129, -1.198],
      [-0.078, 0.133, -1.59],
      [-0.375, 0.151, -1.861],
      [-0.51, 0.16, -2.428],
    ],
    0.028,
    alloy,
  );
  for (const z of [-0.735, 0.342, 0.674])
    add('pole', 0, 0.13, z, 0.071, 0.034, 0.071, 0xa98c65, 'white', pi / 2);
  for (let k = 0; k < 13; k++)
    add('nut', 0, 0.13, 0.454 + 0.014 * k, 0.067, 0.009, 0.067, steel, 'white', pi / 2);
  add('pole', 0, 0.141, -0.057, 0.144, 0.516, 0.114, 0xb29b75, 'white', pi / 2, 0, 0, 'metal');
  for (let s of [-1, 1])
    add('cap', 0, 0.141, -0.057 + s * 0.284, 0.144, 0.061, 0.114, steel, 'white', (s * pi) / 2);
  add('pole', -0.345, 0.174, -1.99, 0.547, 0.412, 0.143, 0xb5a286, 'white', pi / 2, 0, 0, 'metal');
  for (const z of [-1.88, -2.09]) add('pole', -0.345, 0.174, z, 0.552, 0.037, 0.149, steel, 'white', pi / 2);
  add('pole', -0.51, 0.175, -2.304, 0.091, 0.303, 0.091, alloy, 'white', pi / 2);
  add('pole', -0.51, 0.175, -2.458, 0.072, 0.006, 0.072, black, 'white', pi / 2);
  // Crossmember, sump recess, drainage plug and its perimeter bolts.
  bits(0.014, 0.225, 1.425, 1.182, 0.104, 0.711, steel);
  bits(-0.184, 0.164, 1.466, 0.476, 0.095, 0.462, 0x514c45);
  bits(-0.184, 0.122, 1.466, 0.491, 0.016, 0.481, 0x7c7263, 'metal');
  for (let i = 0; i < 7; i++) bits(-0.362 + i * 0.058, 0.103, 1.464, 0.031, 0.03, 0.36, alloy);
  axle(-0.034, 0.102, 1.581, 0.05, 0.03, copper, 0, 'white', 'nut');
  for (let s of [-1, 1])
    for (let i = 0; i < 6; i++)
      axle(-0.184 + 0.221 * s, 0.109, 1.271 + i * 0.081, 0.02, 0.013, chrome, 0, 'white', 'nut');
  bits(0.406, 0.185, -0.697, 0.61, 0.055, 0.74, 0x35312d);
  for (let s of [-1, 1]) bits(0.406 + s * 0.17, 0.153, -0.697, 0.059, 0.017, 0.755, 0x948671, 'metal');
  for (let i = 0; i < (taxi ? 4 : 2); i++) {
    const x = -0.366 - i * 0.033;
    pipe(
      [
        [x - 0.048, 0.202, -1.54],
        [x - 0.081, 0.15, -1.06],
        [x, 0.169, -0.914],
        [x, 0.169, 0.792],
        [x + 0.092, 0.175, 1.031],
      ],
      0.008,
      i % 2 ? alloy : copper,
    );
  }
  for (const z of [-1.06, -0.49, 0.392, 0.752]) bits(-0.425, 0.154, z, 0.236, 0.017, 0.026, steel);
}
function registration(id, text, taxi) {
  // Enamel, pressed letters and a scalloped outline under a chrome frame.
  canvas(id, 384, 192, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    const gold = taxi || id === 'plate1' || id === 'plate5';
    g.addColorStop(0, gold ? '#ffcd57' : '#fcf9d3');
    g.addColorStop(1, gold ? '#dc8a27' : '#bec8c5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#996b4054';
    ctx.beginPath();
    ctx.roundRect(7, 6, w - 14, h - 12, 13);
    ctx.stroke();
    ctx.font = 'bold 29px Georgia';
    ctx.fillStyle = '#293347';
    ctx.fillText('NEW YORK', 192, 37);
    ctx.font = 'bold 98px Arial';
    ctx.fillStyle = '#fff0b080';
    ctx.fillText(text, 193.5, 137.5, 332);
    ctx.fillStyle = '#182238';
    ctx.fillText(text, 192, 135, 332);
    ctx.font = 'bold 19px Arial';
    ctx.fillText(taxi ? 'TAXI' : 'EMPIRE STATE', 192, 173);
  });
}
function negativeCase() {
  // A film vault shipping label, airline remnants and fresh gaffer tape.
  // The slate number identifies the loose trim down by the differential.
  canvas(
    'returnPrint',
    512,
    226,
    (c) => {
      c.fillStyle = '#d3bc86';
      c.fillRect(0, 0, 512, 226);
      c.strokeStyle = c.fillStyle = '#372d21';
      c.lineWidth = 6;
      c.strokeRect(14, 13, 484, 199);
      c.font = 'bold 39px Georgia';
      c.fillText('BIJOU   /   PRINT  2', 26, 62, 362);
      c.fillRect(24, 74, 462, 4);
      c.font = '30px Courier';
      c.fillText('R. ELLISON  •  44 HUDSON', 26, 113, 452);
      c.fillText('NIGHT FARE    B / 37', 26, 152, 444);
      c.fillStyle = '#963417';
      c.fillRect(26, 166, 460, 35);
      c.fillStyle = '#dfc69b';
      c.font = 'bold 24px Arial';
      c.fillText('DO NOT X-RAY     •     RETURN TO BOOTH', 33, 192, 442);
      c.fillStyle = '#963417';
      c.beginPath();
      c.arc(454, 45, 21, 0, tau);
      c.fill();
      for (let j = 0; j < 145; j++) {
        c.fillStyle = j % 3 === 0 ? '#34241542' : '#ffefc042';
        c.fillRect((j * 87.8) % 512, (j * 27.318) % 226, 1 + (j % 11), j % 6);
      }
    },
    false,
    72800,
  );
  // Moulded vulcanized fibre, with a raised piping seam and pressed corners.
  const y = 1.702;
  group(0, y, -0.735, 0, () => {
    eased(0, 0.112, 0, 0.916, 0.223, 1.16, 0x733c25, 0, 0, 0, 'lit', 'white', 0.111);
    eased(0, 0.263, 0, 0.921, 0.099, 1.165, 0x884928, 0, 0, 0, 'lit', 'white', 0.169);
    eased(0, 0.218, 0, 0.928, 0.034, 1.17, 0x402419);
    for (const s of [-1, 1]) {
      for (const a of [-1, 1]) {
        for (const h of [0.036, 0.276]) {
          eased(s * 0.421, h, 0.543 * a, 0.087, 0.078, 0.087, 0xaf813e, 0, 0, 0, 'metal', 'white', 0.258);
          ball(0.464 * s, h, 0.532 * a, 0.008, 0.014, 0.014, 0xc4ab72);
          ball(0.413 * s, h, 0.587 * a, 0.014, 0.014, 0.008, 0xc4ab72);
        }
      }
      const z = s * 0.393;
      for (const a of [-1, 1]) {
        bits(a * 0.463, 0.159, z, 0.012, 0.307, 0.056, 0x362116);
        eased(a * 0.471, 0.172, z, 0.015, 0.096, 0.076, 0xb88e4c, 0, 0, 0, 'metal');
        bits(a * 0.482, 0.154, z, 0.012, 0.047, 0.044, 0x60422a);
        ball(a * 0.49, 0.17, z, 0.011, 0.023, 0.012, 0x251d15);
        for (let j = 0; j < 4; j++) ball(a * 0.471, 0.098 - 0.018 * j, z, 0.007, 0.008, 0.008, black);
      }
      bits(0, 0.314, z, 0.917, 0.012, 0.057, 0x392014);
      bits(0, 0.008, z, 0.915, 0.018, 0.057, 0x392014);
      for (const q of [-1, 1]) bits(0, 0.321, z + q * 0.021, 0.918, 0.002, 0.002, 0xae8c5e);
      const grip = 0.594 * s;
      for (const q of [-1, 1]) {
        bits(0.141 * q, 0.126, grip, 0.082, 0.062, 0.016, 0xae864e, 'metal');
        line(0.139 * q, 0.135, grip, 0.095 * q, 0.164, s * 0.667, 0.019, 0x34231a);
      }
      line(-0.106, 0.163, s * 0.667, 0.106, 0.163, s * 0.667, 0.027, 0x302017);
    }
    plane(-0.294, 0.111, -0.586, 0.219, 0.101, 0xfff2d0, 'returnPrint', pi, 0, 0.044, 'sign');
    plane(-0.464, 0.116, 0.087, 0.271, 0.12, 0xfff2db, 'returnPrint', -pi / 2, 0, -0.08, 'sign');
    for (const x of [-0.317, 0.205]) {
      bits(x, 0.316, 0.11, 0.082, 0.004, 0.365, 0x413c35, 'lit', 0, x * 0.377);
    }
    plane(0.058, 0.316, -0.167, 0.429, 0.19, cream, 'returnPrint', -0.068, -pi / 2, 0, 'sign');
  });
}
export function car(x, z, c, turn, taxi, index, plate) {
  registration('plate' + index, plate, taxi);
  group(
    x,
    -0.12,
    z,
    turn,
    () => {
      const type = taxi ? 0 : index % 3,
        suffix = ['', 'W', 'C'][type],
        wagon = type === 1,
        coupe = type === 2;
      for (const kind of ['bonnet', 'nose', 'tail', 'roof' + suffix, 'flank'])
        add(kind, 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'metal');
      add('lip', 0, 0, 0, 1, 1, 1, 0x4f4134, 'white', 0, 0, 0, 'metal');
      for (const kind of ['windows', 'sideglass'])
        add(kind + suffix, 0, 0, 0, 1, 1, 1, 0xffffff, 'carGlass', 0, 0, 0, 'glass');
      for (const z of [-1.454, 1.454]) add('wheelTub', 0, 0, z, 1, 1, 1, 0x2b2926);
      solid(0, 0.652, 0, 1.89, 0.89, 4.962);
      solid(0, 1.19, -0.179, 1.687, 0.648, 2.71);
      underbody(taxi);
      if (wagon) {
        for (let s of [-1, 1]) {
          for (const [z, h, a] of [
            [-1.607, 1.588, -0.029],
            [0.122, 1.564, 0.081],
          ]) {
            // Gasket follows the transverse crown. Its cast foot carries
            // the long rail and the little end cap covers the clamping nut.
            eased(0.547 * s, h, z, 0.136, 0.052, 0.228, rubber, 0, a, -s * 0.087, 'lit', 'white', 0.237);
            eased(
              0.552 * s,
              h + 0.035,
              z,
              0.112,
              0.048,
              0.167,
              0x383a37,
              0,
              a,
              -s * 0.087,
              'metal',
              'white',
              0.196,
            );
            line(0.548 * s, h + 0.03, z, 0.544 * s, 1.68, z - Math.sign(z) * 0.105, 0.032, rubber);
            axle(0.603 * s, h + 0.041, z, 0.029, 0.01, 0x978978);
          }
          pipe(
            [
              [s * 0.548, 1.656, -1.556],
              [s * 0.544, 1.69, -1.457],
              [s * 0.544, 1.691, 0.005],
              [s * 0.55, 1.649, 0.061],
            ],
            0.028,
            rubber,
          );
          eased(0, 1.679, -0.73 + s * 0.515, 1.219, 0.046, 0.076, black);
        }
        bits(0, 1.541, -1.936, 1.522, 0.074, 0.213, c, 'metal');
        bits(0, 1.512, -2.053, 0.347, 0.033, 0.017, 0xfe4b26, 'glow');
        bits(0.19, 1.029, -2.227, 0.639, 0.033, 0.024, iron, 'lit', 0, 0, 0.1);
        if (index === 4) negativeCase();
      }
      if (coupe) {
        bits(0, 0.926, -2.194, 1.682, 0.047, 0.187, c, 'metal');
        for (let s of [-1, 1]) bits(s * 0.527, 0.894, -2.162, 0.054, 0.11, 0.098, iron);
      }
      for (const s of [-1, 1]) {
        for (const z of [-1.454, 1.454]) wheel(s, z, type);
        const posts = wagon
          ? [
              [-2.102, 0.887, -1.877, 1.504, 0.07, c],
              [-1.142, 0.917, -1.072, 1.534, 0.034, black],
              [-0.213, 0.891, -0.246, 1.524, 0.036, black],
              [1.106, 0.871, 0.371, 1.427, 0.045, c],
            ]
          : coupe
            ? [
                [-1.627, 0.927, -0.931, 1.278, 0.064, c],
                [-0.562, 0.915, -0.524, 1.349, 0.034, black],
                [1.037, 0.877, 0.153, 1.294, 0.041, c],
              ]
            : [
                [-1.522, 0.947, -1.01, 1.39, 0.062, c],
                [-0.22, 0.891, -0.248, 1.46, 0.042, black],
                [1.095, 0.871, 0.365, 1.399, 0.038, c],
              ];
        for (const [Z, Y, h, end, rad, col] of posts) {
          const topX = (wagon && Z < 0 ? 0.758 : 0.733) * s;
          ball(topX, end, h, rad * 2, rad * 2, rad * 2, col);
          ball(0.827 * s, (Y + end) * 0.5, (Z + h) * 0.5, rad * 2, rad * 2, rad * 2, col);
          pipe(
            [
              [0.892 * s, Y, Z],
              [0.827 * s, (Y + end) * 0.5, (Z + h) * 0.5],
              [topX, end, h],
            ],
            rad,
            col,
          );
        }
        const doors = coupe
          ? [
              [0.913, 0.829],
              [-0.549, 0.875],
            ]
          : [
              [0.923, 0.829],
              [-0.132, 0.857],
              [-1.009, 0.896],
            ];
        for (const [Z, y] of doors) {
          pipe(
            [
              [0.934 * s, 0.293, Z],
              [0.944 * s, 0.617, Z],
              [0.944 * s, 0.768, Z],
              [0.934 * s, y, Z],
            ],
            0.0055,
            0x392c24,
          );
        }
        for (const Z of coupe ? [-0.388] : [0.035, -0.888]) {
          bits(0.948 * s, 0.799, Z, 0.016, 0.054, 0.187, 0x453e33);
          bits(0.962 * s, 0.8, Z, 0.027, 0.026, 0.169, chrome, 'metal');
        }
        if (wagon) {
          bits(0.939 * s, 0.487, 0.012, 0.027, 0.061, 2.129, black);
          pipe(
            [
              [0.89 * s, 0.867, -2.122],
              [0.906 * s, 0.91, -1.417],
            ],
            0.017,
            nickel,
          );
        }
        pipe(
          [
            [0.905 * s, 0.917, -1.406],
            [0.917 * s, 0.893, -0.12],
            [0.901 * s, 0.85, 1.154],
          ],
          0.013,
          nickel,
        );
        pipe(
          [
            [0.84 * s, 0.93, 0.801],
            [0.937 * s, 0.995, 0.782],
          ],
          0.054,
          black,
        );
        ball(1.005 * s, 1.006, 0.785, 0.254, 0.126, 0.169, c, 'white', 'metal');
        ball(1.012 * s, 1.008, 0.722, 0.212, 0.11, 0.065, 0x43423f, 'white', 'glass');
        bits(0.926 * s, 0.289, 0, 0.034, 0.053, 2.045, c, 'metal');
        if (taxi) {
          plane(0.95 * s, 0.694, 0.014, 2.072, 0.129, 0xffffff, 'checker', (s * pi) / 2);
          plane(0.951 * s, 0.479, 0.468, 0.24, 0.24, 0xffffff, 'medallion', (s * pi) / 2);
          plane(
            0.951 * s,
            0.476,
            -0.557,
            0.567,
            0.172,
            0xffffff,
            label('taxiText', 'N.Y.C. TAXI', null, '#211d15', 'Arial', 3.55),
            (s * pi) / 2,
          );
        }
        // Sealed headlamp housing, individual mirrored bulbs, amber marker and fog lamps.
        bits(0.58 * s, 0.564, 2.379, 0.431, 0.177, 0.073, iron, 'metal', 0, 0.168 * s);
        add(
          'headlamp',
          0.583 * s,
          0.566,
          2.425,
          0.416,
          0.144,
          1,
          0xffffff,
          'lowbeam',
          0,
          s * 0.168,
          s < 0 ? pi : 0,
          taxi ? 'glow' : 'glass',
        );
        if (taxi) glow(s * 0.576, 0.564, 2.444, 0.5);
        bits(0.537 * s, 0.336, 2.397, 0.268, 0.091, 0.06, iron, 'lit', 0, s * 0.157);
        bits(
          0.539 * s,
          0.328,
          2.429,
          0.124,
          0.029,
          0.022,
          taxi ? cream : 0x77736e,
          taxi ? 'glow' : 'metal',
          0,
          s * 0.157,
        );
        bits(0.553 * s, 0.687, -2.437, 0.401, 0.132, 0.048, 0x98231c, 'metal', 0, -s * 0.139);
        for (let j = 0; j < 4; j++)
          bits(
            0.548 * s,
            0.645 + 0.024 * j,
            -2.467,
            0.365,
            0.009,
            0.016,
            j === 1 ? 0xffad40 : 0xed493c,
            'metal',
            0,
            -s * 0.139,
          );
        // Paired wipers lie just above the curve of the parked windshield.
        const wy = coupe ? 0.974 : 1.026,
          wz = coupe ? 1.035 : 1.077;
        pipe(
          [
            [s * 0.58, wy - 0.045, wz + 0.064],
            [s * 0.336, wy + 0.035, wz - 0.03],
            [s * 0.129, wy + 0.048, wz - 0.04],
          ],
          0.007,
          iron,
        );
        bits(0.339 * s, wy + 0.045, wz - 0.033, 0.563, 0.011, 0.018, black, 'lit', 0, 0.038 * s, 0.024 * s);
      }
      bits(0, 0.491, 2.431, 0.821, 0.312, 0.036, chrome, 'metal');
      bits(0, 0.49, 2.456, 0.796, 0.284, 0.027, rubber);
      const count = type === 1 ? 11 : 6;
      for (let k = 0; k < count; k++) {
        if (type === 1) bits(-0.342 + k * 0.069, 0.49, 2.472, 0.009, 0.267, 0.01, 0xaca598, 'metal');
        else bits(0, 0.378 + 0.044 * k, 2.473, 0.784, 0.009, 0.011, 0x9d9b94, 'metal');
      }
      add('pole', 0, 0.61, 2.489, 0.093, 0.03, 0.093, chrome, 'white', pi / 2);
      add('pole', 0, 0.61, 2.506, 0.068, 0.01, 0.068, 0x222930, 'white', pi / 2);
      bits(0, 0.287, 2.405, 1.174, 0.031, 0.028, rubber);
      bits(0, 0.317, -2.454, 1.279, 0.026, 0.026, chrome, 'metal');
      for (const s of [-1, 1]) {
        let Z = s > 0 ? 2.492 : -2.492,
          Y = s > 0 ? 0.412 : 0.495;
        bits(0, Y, Z, 0.368, 0.191, 0.021, black);
        bits(0, Y, Z + s * 0.011, 0.348, 0.173, 0.002, chrome, 'metal');
        for (const u of [-1, 1])
          for (const v of [-1, 1])
            add(
              'nut',
              u * 0.117,
              Y + v * 0.064,
              Z + s * 0.0145,
              0.009,
              0.004,
              0.009,
              chrome,
              'white',
              pi / 2,
              0,
              0,
              'metal',
            );
        plane(0, Y, Z + s * 0.014, 0.339, 0.167, 0xffffff, 'plate' + index, s === 1 ? 0 : pi, 0, 0, 'label');
      }
      if (taxi) {
        bits(0, 1.548, -0.116, 0.759, 0.072, 0.439, black);
        bits(0, 1.671, -0.116, 0.667, 0.214, 0.32, black);
        for (const s of [-1, 1])
          plane(
            0,
            1.675,
            -0.116 + 0.163 * s,
            0.606,
            0.184,
            0xffffff,
            label('cab', 'TAXI', '#ffca36', '#1f170e', 'Arial', 3.31),
            s > 0 ? 0 : pi,
            0,
            0,
            'glow',
          );
      } else {
        const y = wagon ? 1.593 : 1.412;
        pipe(
          [
            [0, y, 0.018],
            [0, y + 0.237, -0.067],
          ],
          0.008,
          iron,
        );
      }
    },
    1,
  );
}
const nickel = 0xc3beb3;
