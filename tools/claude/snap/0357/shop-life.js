import {
  box,
  pole,
  line,
  ball,
  add,
  plane,
  solid,
  pi,
  group,
  canvas,
  animateParts,
  shapes,
} from './render.js';
import { CatmullRomCurve3, Vector3, BufferGeometry, Float32BufferAttribute } from 'three';

const ink = 0x1d1719,
  ivory = 0xffedca,
  red = 0xc93121,
  brass = 0xd89d45,
  green = 0x206758,
  silver = 0xb3b5af;
const sides = [-1, 1];
const { cos, sin } = Math;
function cord(points, r, color, n = 35) {
  const p = new CatmullRomCurve3(points.map((a) => new Vector3(...a))).getPoints(n);
  for (let j = 1; j <= n; j++) line(...p[j - 1].toArray(), ...p[j].toArray(), r, color, 'twig');
}
function stamp(name, title, subtitle, bg, fg) {
  canvas(name, 512, 192, (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = fg;
    c.lineWidth = 4;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.textAlign = 'center';
    c.font = 'bold 77px Georgia';
    c.fillText(title, 256, 97, 456);
    c.font = 'bold 35px Courier';
    c.fillText(subtitle, 256, 152, 450);
  });
}

// A half-repacked DJ's gig. Follow the lead back to the amp.
function records() {
  stamp('sideBmix', 'Night shift', 'S A L   •   C 9 0', '#ffcc77', '#301515');
  group(-1.813, 0, -1.35, 0.46, () => {
    solid(0, 0.19, 0, 0.44, 0.38, 0.46);
    box(0, 0.019, 0, 0.44, 0.038, 0.46, green);
    for (const s of sides) {
      box(s * 0.212, 0.165, 0, 0.016, 0.31, 0.46, green);
      box(0, 0.114, s * 0.224, 0.41, 0.207, 0.016, green);
      box(0, 0.299, s * 0.224, 0.44, 0.04, 0.02, green);
      for (let j = -3; j <= 3; j++) box(j * 0.056, 0.241, s * 0.224, 0.013, 0.082, 0.016, green);
    }
    for (let j = 0; j < 25; j++)
      box(
        0.005 * sin(j),
        0.208,
        0.18 - 0.015 * j,
        0.315,
        0.334,
        0.013,
        [ink, ivory, brass, red, green][j % 5],
        'white',
        0,
        0.034 * sin(j),
      );
    plane(0, 0.215, 0.19, 0.31, 0.32, ivory, 'press6');
    plane(0, 0.115, 0.233, 0.37, 0.139, ivory, 'sideBmix');
  });
  group(-1.43, 0, -1.57, -0.6, () => {
    box(0, 0.008, 0, 0.107, 0.015, 0.068, ink);
    box(0, 0.016, 0, 0.096, 0.002, 0.055, ivory);
    plane(0, 0.0172, -0.016, 0.051, 0.019, ivory, 'sideBmix', 0, -pi / 2);
    for (const s of sides) {
      const x = s * 0.022;
      pole(x, 0.017, 0.008, 0.01, 0.0015, ink);
      pole(x, 0.018, 0.008, 0.008, 0.002, silver);
      pole(x, 0.019, 0.008, 0.004, 0.002, ink);
      for (let k = 0; k < 3; k++) box(x, 0.0201, 0.008, 0.01, 0.0006, 0.001, ivory, 'white', (k * pi) / 3);
    }
    cord(
      [
        [-0.03, 0.004, 0.031],
        [-0.06, 0.004, 0.064],
        [0.008, 0.003, 0.111],
        [0.11, 0.003, 0.054],
        [0.166, 0.004, 0.09],
        [0.146, 0.004, 0.018],
        [0.077, 0.004, 0.053],
        [0.032, 0.003, 0.03],
      ],
      0.0018,
      0x69301d,
      40,
    );
  });
  box(3.216, 0.408, -6.304, 0.033, 0.033, 0.099, silver);
  const cable = [
    [3.216, 0.408, -6.26],
    [3.18, 0.328, -6.1],
    [3.123, 0.027, -6.08],
    [3.292, 0.008, -5.941],
  ];
  for (let j = 0; j <= 24; j++) {
    const a = (j * pi) / 6,
      r = 0.171 + j * 0.002;
    cable.push([3.27 + r * sin(a), 0.009 + j * 0.001, -5.74 - r * cos(a)]);
  }
  cable.push([3.578, 0.039, -5.826], [3.64, 0.048, -5.642]);
  cord(cable, 0.0085, ink, 74);
  group(3.64, 0, -5.54, 0, () => {
    solid(0, 0.04, 0, 0.469, 0.08, 0.209);
    box(0, 0.014, 0, 0.475, 0.028, 0.21, ink);
    for (let j = -1; j <= 1; j++) {
      const x = 0.145 * j;
      box(x, 0.047, 0, 0.114, 0.047, 0.18, [0xe68c23, 0x37799c, 0xbb3125][j + 1]);
      box(x, 0.071, 0.037, 0.099, 0.012, 0.087, ink);
      for (let k = 0; k < 6; k++) box(x, 0.078, 0.007 + k * 0.012, 0.091, 0.002, 0.003, 0x443332);
      for (let k = -1; k <= 1; k++) {
        pole(x + 0.034 * k, 0.082, -0.062, 0.013, 0.021, ink);
        box(x + 0.034 * k, 0.093, -0.062, 0.003, 0.001, 0.02, ivory, 'white', k * 0.64);
      }
      pole(x, 0.071, -0.025, 0.005, 0.005, 0xff2700, 'white', 'glow');
      pole(x, 0.082, 0.039, 0.012, 0.009, silver);
    }
  });
}

// A coffee roaster's loading spill, with a much smaller cleanup crew.
function cafe() {
  // Follow the weave over the gathered sides, rolled edge and inner lip.
  canvas('burlap', 1024, 512, (c, w, h) => {
    c.fillStyle = '#edba77';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#45311b';
    c.strokeStyle = '#5a3a1b';
    c.lineWidth = 4;
    c.strokeRect(397, 172, 230, 139);
    c.textAlign = 'center';
    c.font = 'bold 44px Georgia';
    c.fillText('OAXACA', 512, 243, 198);
    c.font = 'bold 21px Courier';
    c.fillText('FINCA SOL  /  22 kg', 512, 282, 200);
    for (let x = 0; x < w; x += 4) {
      c.fillStyle = '#64341870';
      c.fillRect(x, 0, 1, h);
      c.fillRect(0, x, w, 1);
      c.fillStyle = '#fffed649';
      c.fillRect(x + 2, 0, 1, h);
      c.fillRect(0, x + 2, w, 1);
    }
    for (const x of [387, 630]) {
      c.fillStyle = '#a23321';
      c.fillRect(x, 0, 5, h);
      c.fillRect(x + 8, 0, 1, h);
    }
  });
  const pts = [],
    uv = [],
    faces = [];
  const rings = [
    [0, 0.19],
    [0.046, 0.231],
    [0.19, 0.264],
    [0.27, 0.266],
    [0.366, 0.251],
    [0.455, 0.222],
    [0.504, 0.198],
    [0.519, 0.209],
    [0.573, 0.215],
    [0.599, 0.207],
    [0.588, 0.181],
    [0.543, 0.171],
  ];
  for (let j = 0; j < rings.length; j++) {
    for (let k = 0; k <= 36; k++) {
      const a = pi * (k / 18 - 1),
        [h, r] = rings[j],
        fold = sin(11 * a + sin(h * 9)) + sin(5 * a - 0.4);
      const R = r + 0.01 * fold * (0.14 + Math.abs(h - 0.24) * 2) + 0.014 * cos(4 * a);
      pts.push(R * sin(a), h + 0.015 * sin(3 * a) * h + 0.012 * sin(7 * a) * h, R * 0.87 * cos(a));
      uv.push(k / 36, h / 0.61);
      const i = pts.length / 3 - 1;
      if (j && k) faces.push(i - 38, i - 37, i, i - 38, i, i - 1);
    }
  }
  const sack = (shapes.sack = new BufferGeometry());
  sack.setAttribute('position', new Float32BufferAttribute(pts, 3));
  sack.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  sack.setIndex(faces);
  sack.computeVertexNormals();
  group(-1.65, 0, -2.24, 0.65, () => {
    solid(0, 0.25, 0, 0.422, 0.5, 0.391);
    add('sack', 0, 0, 0, 1, 1, 1, 0xffffff, 'burlap');
    add('ball', 0, 0.545, 0, 0.371, 0.081, 0.329, 0x40180c);
    const bean = (x, y, z, a) => {
      add(
        'pebble',
        x,
        y,
        z,
        0.019,
        0.011,
        0.013,
        [0x692a13, 0x512818, 0x803d20][Math.floor(1.5 + 1.48 * sin(a * 20))],
        'white',
        0,
        a,
      );
      box(x, y + 0.0037, z, 0.012, 0.001, 0.0014, 0x2c130c, 'white', a);
    };
    for (let j = 0; j < 130; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j / 130);
      bean(0.152 * cos(a) * r, 0.591 - 0.018 * r * r, 0.132 * sin(a) * r, a);
    }
    for (let j = 0; j < 105; j++) {
      const a = j * 2.399,
        r = 0.21 + 0.45 * (0.5 + 0.5 * sin(13 * j)) ** 2;
      bean(0.14 + r * cos(a), 0.005, 0.185 + 0.32 * r + r * sin(a), a);
    }
  });
  group(-1.25, 0, -1.94, -0.45, () => {
    box(0, 0.029, 0, 0.083, 0.008, 0.114, 0x9b4429, 'wood');
    for (const s of sides) {
      box(s * 0.041, 0.044, 0, 0.006, 0.03, 0.115, red);
      box(0, 0.044, s * 0.056, 0.08, 0.031, 0.006, red);
      for (const t of sides) {
        line(s * 0.04, 0.02, t * 0.039, s * 0.053, 0.02, t * 0.039, 0.018, ink);
        line(s * 0.053, 0.02, t * 0.039, s * 0.054, 0.02, t * 0.039, 0.01, brass);
      }
    }
    for (let k = 0; k < 20; k++)
      add(
        'pebble',
        0.029 * cos(2 * k),
        0.057 + 0.008 * cos(k),
        0.041 * sin(3 * k),
        0.022,
        0.014,
        0.014,
        0x602b1b,
        'white',
        k * 0.6,
        k * 0.43,
      );
    line(0, 0.035, 0.054, 0, 0.006, 0.152, 0.003, brass);
    line(-0.018, 0.006, 0.152, 0.018, 0.006, 0.152, 0.004, red);
  });
}

function toys() {
  stamp('toyExpress', 'Comet', 'Nº 9   •   EXPRESS', '#be3023', '#ffe6a7');
  group(1.959, 0, -2.467, -0.52, () => {
    solid(0, 0.271, 0, 1.05, 0.25, 0.53);
    for (const x of [-0.375, 0.375]) for (const z of [-0.256, 0.256]) solid(x, 0.092, z, 0.186, 0.18, 0.087);
    box(0, 0.186, 0, 1.05, 0.05, 0.528, red);
    for (const s of sides) {
      box(0, 0.302, s * 0.263, 1.05, 0.201, 0.023, red);
      box(0, 0.402, s * 0.263, 1.07, 0.023, 0.033, ivory);
      box(0.516 * s, 0.302, 0, 0.025, 0.207, 0.508, red);
      for (const t of sides) {
        const x = 0.375 * t;
        line(x, 0.117, s * 0.212, x, 0.117, s * 0.298, 0.117, ink);
        line(x, 0.117, s * 0.299, x, 0.117, s * 0.309, 0.08, ivory);
        line(x, 0.117, s * 0.309, x, 0.117, s * 0.317, 0.053, red);
        line(x, 0.117, s * 0.317, x, 0.117, s * 0.321, 0.024, silver);
      }
      plane(0, 0.303, s * 0.276, 0.428, 0.161, ivory, 'toyExpress', s < 0 ? pi : 0);
    }
    line(0.53, 0.192, 0, 1.01, 0.022, 0, 0.017, ink);
    line(1.01, 0.023, -0.1, 1.01, 0.023, 0.1, 0.021, red);
    // An old mohair bear with one mended ear and a bow tie.
    group(-0.196, 0.193, 0, 0.22, () => {
      const fur = 0xb9743c;
      ball(0, 0.218, 0, 0.378, 0.403, 0.31, fur);
      ball(0, 0.481, 0, 0.415, 0.346, 0.34, fur);
      for (const s of sides) {
        ball(s * 0.144, 0.605, 0, 0.132, 0.14, 0.093, fur);
        ball(s * 0.144, 0.605, 0.034, 0.097, 0.089, 0.03, s > 0 ? 0xffb688 : 0xe3bb7a);
        ball(s * 0.078, 0.508, 0.153, 0.029, 0.032, 0.023, ink);
        ball(s * 0.078 - 0.005, 0.512, 0.164, 0.008, 0.008, 0.006, ivory);
        add('ball', s * 0.162, 0.291, 0.131, 0.136, 0.131, 0.326, fur, 'white', 0.17, s * 0.37);
        add('ball', s * 0.058, 0.325, 0.168, 0.128, 0.094, 0.056, 0x9c2821, 'white', 0, 0, 0.32 * s);
        line(0, 0.415, 0.209, 0.036 * s, 0.419, 0.202, 0.003, ink);
      }
      ball(0, 0.446, 0.155, 0.192, 0.112, 0.119, 0xf4cca0);
      ball(0, 0.467, 0.208, 0.064, 0.039, 0.031, ink);
      line(0, 0.457, 0.211, 0, 0.417, 0.211, 0.003, ink);
      ball(0, 0.327, 0.187, 0.058, 0.058, 0.048, red);
    });
    for (let j = 0; j < 5; j++) {
      pole(0.258, 0.243 + 0.067 * j, 0, 0.156 - 0.021 * j, 0.065, [red, brass, green, 0x3473ac, 0xd86728][j]);
    }
    pole(0.258, 0.431, 0, 0.022, 0.442, ivory);
    ball(0.258, 0.636, 0, 0.094, 0.093, 0.094, red);
  });
  const bands = [red, brass, green, 0x3774a1, 0x825282];
  for (let j = 0; j < 33; j++) {
    const a = j * 0.11;
    const angle = j < 9 ? 1.22 : j === 9 ? 0.64 : 0;
    box(
      2.94 - 0.879 * cos(a),
      0.0105 * sin(angle) + 0.066 * cos(angle),
      -1.548 + 0.776 * sin(a),
      0.068,
      0.132,
      0.021,
      bands[Math.floor(j / 3) % 5],
      'white',
      Math.atan2(0.879 * sin(a), 0.776 * cos(a)),
      angle,
    );
  }
  group(1.606, 0, -1.197, 0, () => {
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationY(5 * t),
      () => {
        add('cap', 0, 0.043, 0, 0.143, 0.084, 0.143, 0xe4911c, 'white', pi);
        pole(0, 0.086, 0, 0.077, 0.011, red);
        pole(0, 0.098, 0, 0.067, 0.014, green);
        pole(0, 0.121, 0, 0.015, 0.053, ivory);
        ball(0, 0.153, 0, 0.047, 0.027, 0.047, red);
        for (let k = 0; k < 6; k++)
          pole(0.044 * cos((k * pi) / 3), 0.105, 0.044 * sin((k * pi) / 3), 0.008, 0.002, ivory);
      },
    );
  });
}

function ovenTools() {
  // The saw marks follow the growth rings, interrupted by a drying check.
  canvas('endgrain', 192, 192, (c, w, h) => {
    c.fillStyle = '#d5a16f';
    c.fillRect(0, 0, w, h);
    c.translate(87, 99);
    for (let k = 1; k <= 16; k++) {
      c.beginPath();
      c.strokeStyle = k % 3 ? '#8f4d208a' : '#ad582a';
      c.lineWidth = 1.1 + 0.75 * sin(k);
      for (let j = 0; j <= 80; j++) {
        const a = (pi * j) / 40,
          r = 6.5 * k + cos(6 * a + 0.08 * k) * 1.7 + cos(3 * a) * 2;
        c.lineTo(cos(a) * r, sin(a) * r);
      }
      c.stroke();
    }
    c.fillStyle = '#522b14';
    c.beginPath();
    c.moveTo(8, 7);
    c.lineTo(111, 34);
    c.lineTo(125, 43);
    c.fill();
  });
  group(-2.971, 0, -7.432, 0, () => {
    solid(0, 0.334, 0, 1.217, 0.668, 0.553);
    for (const s of sides) {
      box(0, 0.061, 0.22 * s, 1.26, 0.055, 0.041, ink);
      for (const t of sides) box(0.613 * s, 0.352, t * 0.218, 0.038, 0.704, 0.044, ink);
      box(s * 0.613, 0.698, 0, 0.037, 0.032, 0.485, ink);
    }
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 7 - j; k++) {
        const x = 0.163 * (k - (6 - j) / 2),
          y = 0.168 + 0.142 * j,
          z = 0.031 * sin(61 * k + 37 * j),
          r = 0.081 + 0.003 * cos(22 * k + 11 * j);
        line(x, y, z - 0.316, x, y, z + 0.316, r, 0xa66234, 'pole', 'wood');
        add('pole', x, y, z + 0.3175, 1.8 * r, 0.004, 1.8 * r, ivory, 'endgrain', pi / 2);
      }
    }
    const X = 0.903;
    solid(X, 0.475, 0, 0.277, 0.95, 0.147);
    box(X, 0.776, 0, 0.056, 1.55, 0.038, 0xd5955f, 'wood');
    for (const s of sides) box(X + s * 0.022, 0.886, 0.022, 0.007, 1.23, 0.008, brass);
    box(X, 0.256, 0.012, 0.342, 0.457, 0.04, 0xd8b07f, 'wood');
    box(X, 0.044, 0.037, 0.331, 0.031, 0.013, silver);
    box(X, 1.454, 0, 0.075, 0.244, 0.053, 0x502a13);
    for (let j = 0; j < 6; j++) box(X, 1.372 + j * 0.033, 0, 0.077, 0.004, 0.055, brass);
    line(X, 1.548, 0.026, X, 1.548, 0.03, 0.013, silver);
    line(X, 1.548, 0.03, X, 1.548, 0.032, 0.007, ink);
    // Hanging leather strap, tacked to the wall behind the handle.
    cord(
      [
        [X, 1.54, 0.036],
        [X - 0.043, 1.654, -0.174],
        [X, 1.762, -0.329],
        [X + 0.043, 1.65, -0.183],
        [X, 1.54, 0.036],
      ],
      0.006,
      0x6e361a,
      18,
    );
    line(X, 1.76, -0.49, X, 1.76, -0.305, 0.015, brass);
  });
}
function pizza() {
  ovenTools();
  stamp('freshProduce', 'POMODORI', 'NAPOLI   •   EXTRA', '#f5e4ae', '#b02318');
  group(-1.821, 0, -3.764, 0.237, () => {
    solid(0, 0.138, 0, 0.546, 0.276, 0.41);
    box(0, 0.035, 0, 0.553, 0.051, 0.407, 0xaf7e45, 'wood');
    for (const s of sides) {
      for (const t of sides) box(s * 0.251, 0.154, t * 0.172, 0.036, 0.308, 0.036, 0xb07e47, 'wood');
      for (let k = 0; k < 3; k++) {
        box(0, 0.07 + 0.086 * k, s * 0.201, 0.56, 0.069, 0.019, 0xeaba7f, 'wood');
        box(s * 0.279, 0.07 + 0.086 * k, 0, 0.019, 0.069, 0.414, 0xd8a66d, 'wood');
      }
      plane(0, 0.145, s * 0.213, 0.387, 0.145, ivory, 'freshProduce', s < 0 ? pi : 0);
    }
    // A sheet of corrugated board separates the two layers.
    box(0, 0.112, 0, 0.476, 0.109, 0.347, 0xa66438, 'wood');
    function tomato(x, y, z, j) {
      ball(x, y, z, 0.095, 0.086, 0.094, [0xf33314, 0xc31e10, 0xec521b, 0xb42b16][j % 4]);
      for (let a = 0; a < 3; a++)
        box(x, y + 0.041, z, 0.052, 0.003, 0.008, 0x37521e, 'white', j + (a * pi) / 3);
      line(x, y + 0.042, z, x + 0.012 * sin(j), y + 0.056, z + 0.009, 0.004, green, 'twig');
    }
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 4; k++) {
        const x = (j - 2) * 0.091,
          z = (k - 1.5) * 0.087;
        tomato(x, 0.208, z, k + j * 3);
        if (j < 4 && k < 3) tomato(x + 0.046, 0.274 + 0.009 * sin(k * j), z + 0.041, j + k * 3);
      }
    tomato(0.398, 0.044, 0.212, 3);
    tomato(0.486, 0.044, 0.102, 1);
    for (let k = 0; k < 3; k++) {
      const x = 0.193 + 0.093 * k,
        z = 0.273 + 0.103 * sin(k * 2.72);
      for (let j = 0; j < 7; j++)
        add(
          'pebble',
          x + 0.017 * sin(j),
          0.026,
          z + 0.017 * cos(j),
          0.025,
          0.051,
          0.022,
          ivory,
          'white',
          0.27,
          j,
        );
      line(x, 0.03, z, x + 0.003, 0.078, z + 0.009, 0.01, 0xd6ba83, 'twig');
    }
  });
}

export function shopLife(i, left) {
  switch (i + (left ? 1 : 5)) {
    case 0:
      records();
      break;
    case 2:
      cafe();
      break;
    case 4:
      toys();
      break;
    case 5:
      pizza();
      break;
  }
}
