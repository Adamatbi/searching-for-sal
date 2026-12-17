import * as T from 'three';
import {
  section,
  shapes,
  box,
  wall,
  solid,
  group,
  add,
  line,
  plane,
  pole,
  ring,
  ball,
  pi,
  animateParts,
} from './render.js';
import { variation } from './street-trees.js';
import { profiledSurface } from './contact.js';
import { platform, grateLevel, grates, openings, shrineZ, north, south, surge } from './survey.js';
import { hatchX, crossing, feederY } from './conduit.js';
import { blade } from './vines.js';
import { flat, paperOnWall as sign } from './printshop.js';
import { platformWorks } from './perry.js';
import { vigil } from './vigil.js';
import { localTrain } from './express.js';
const { sin, cos } = Math;
const half = pi / 2;
const rust = 0x915339,
  iron = 0x493a34,
  green = 0x24463f,
  gold = 0xdda563,
  red = 0xb47554,
  stone = 0x99928e;
const middle = (north + south) / 2,
  length = south - north;

// Croton district catch basins. A cracked pair of load bars marks the
// shaft with enough clearance to climb down. The brass number matches
// the message jammed behind the coin return at the payphone.
function catchBasin(x, z, i) {
  group(x, grateLevel, z, 0, () => {
    for (const s of [-1, 1]) {
      box(s * 0.252, -0.029, 0, 0.053, 0.059, 0.716, iron, 'white', 0, 0, 0, 'metal');
      box(0, -0.029, s * 0.332, 0.471, 0.059, 0.043, iron, 'white', 0, 0, 0, 'metal');
      for (let a of [-1, 1]) add('nut', s * 0.255, 0.001, a * 0.323, 0.022, 0.006, 0.022, rust);
      for (let j = 0; j < 4; j++)
        box(
          0,
          -0.021,
          s * (0.063 + j * 0.068),
          0.482,
          0.041,
          0.019,
          j == 0 ? rust : iron,
          'white',
          0,
          0,
          0,
          'metal',
        );
      box(s * 0.141, -0.051, 0, 0.026, 0.032, 0.622, iron);
      for (let j = -4; j <= 4; j++) box(s * 0.248, 0.001, j * 0.052, 0.03, 0.002, 0.003, 0x786152);
      group(s * 0.183, -0.014, 0, 0, () => {
        box(0, 0, 0, 0.098, 0.026, 0.018, s < 0 ? rust : iron, 'white', 0, 0, s * 0.045, 'metal');
        for (let k = 0; k < 6; k++)
          add('pebble', -s * 0.049, -0.009 + 0.002 * k, 0.006 * cos(k * 2.7), 0.004, 0.007, 0.009, 0xb9784e);
      });
    }
    flat(
      'inlet' + i,
      'DEP   •   0' + (i + 1),
      0,
      0.00182,
      0.334,
      0.217,
      0.031,
      '#352d26',
      '#d3b991',
      'Arial',
    );
    for (let j = 0; j < 7; j++) {
      const r = 0.085 + j * 0.013,
        u = sin(j * 2.13);
      blade(
        0.086 * u - 0.061,
        0.003 + j * 0.00048,
        -0.254 + 0.039 * u,
        r,
        0.051,
        0.4 - j * 0.671,
        0.041,
        [0xc5902e, 0x9b4a1d, 0xd3a134][j % 3],
      );
    }
    for (let j = 0; j < 4; j++) {
      const X = 0.149 + sin(j * 5) * 0.022;
      animateParts(
        X,
        0.004,
        0.187,
        (m, t) =>
          m.makeTranslation(
            sin(t + j) * 0.018 * surge(t),
            0.008 * surge(t) * (1 + sin(12 * t + j)),
            0.016 * cos(t) * surge(t),
          ),
        () => {
          blade(X, 0.002 + j * 0.0006, 0.152 + j * 0.031, 0.079, 0.043, 1.1 * j, 0.102, 0xce9b40);
        },
        4,
      );
    }
  });
}
function descent(x, z, top, bottom, mini = false) {
  const r = mini ? 0.00094 : 0.0059,
    w = mini ? 0.0087 : 0.077,
    d = mini ? 0.0097 : 0.045;
  const h = top - bottom,
    steps = mini ? 206 : 56;
  group(x, bottom, z, 0, () => {
    const shaft = mini ? 1.119 : x > 6 ? 2.836 : 1.479;
    const width = mini ? 0.0247 : 0.461,
      depth = mini ? 0.0247 : 0.623;
    const t = mini ? 0.002 : 0.065;
    for (const s of [-1, 1]) {
      box(((width + t) * s) / 2, h - shaft / 2, 0, t, shaft, depth + 2 * t, mini ? rust : 0x53423c, 'brick');
      box(0, h - shaft / 2, (s * (depth + t)) / 2, width, shaft, t, mini ? iron : 0x745345, 'brick');
      pole(s * w, h * 0.5, d, r, h, mini ? gold : rust, 'white', 'metal');
      solid(s * w, h * 0.5, d, r * 1.948, h, r * 1.948);
    }
    for (let j = 0; j < steps; j++) {
      const y = ((j + 0.41) * h) / steps;
      line(-w, y, d, w, y, d, r * 0.753, j % 3 ? iron : rust, 'twig', 'white', 'metal');
      if (!mini && j % 5 === 4)
        for (let s of [-1, 1]) line(s * w, y, d, s * w, y - 0.02, d + 0.024, 0.0048, gold);
    }
    if (mini) {
      sign('branchLadder', 'POST   ↑', 0, 0.037, 0.011, 0.042, 0.013, '#082524', '#f6cc70', 'Georgia');
      box(0, 0.038, 0.01, 0.051, 0.017, 0.0012, bronze);
      return;
    }
    sign('catchPlate', '↑  HUDSON', 0, 0.238, d + 0.008, 0.146, 0.043, '#222828', '#f4db84', 'Arial');
    sign('catchPlate', '↑  HUDSON', 0, 0.238, d - 0.008, 0.146, 0.043, '#222828', '#f4db84', 'Arial', pi);
    box(0, 0.238, d, 0.153, 0.052, 0.015, green);
    for (let j = 0; j < 6; j++) {
      const x = -0.185 + 0.074 * j;
      // Volumetric shafts are layers in space, intersecting at angles.
      plane(
        x + 0.041,
        h * 0.52,
        0.029 * cos(j),
        0.343,
        h * 0.941,
        0xffcb75,
        'white',
        j * 1.047,
        0.052,
        0.067,
        'haze',
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = 0.143 + 0.021 * sin(i * 4.77);
      line(
        a,
        h - 0.066,
        -0.101,
        a,
        h - 0.141 - 0.026 * i,
        -0.101,
        0.00104,
        0xabc5c9,
        'twig',
        'white',
        'glass',
      );
      animateParts(
        a,
        0,
        -0.101,
        (m, t) => m.makeTranslation(0, h - 0.149 - h * ((t * 0.658 + i * 0.163 + 0.08 * z) % 1) ** 2, 0),
        () => {
          ball(a, 0, -0.101, 0.0044, 0.0188, 0.0044, 0xbad8dd, 'white', 'glass');
        },
        9,
      );
    }
  });
}
const bronze = 0x91593a;
function channel() {
  // Shallow trough below a true segmental brick vault. A low waterline
  // keeps the tiny player's head above the ripples in the channel.
  const cx = 2.831;
  for (const s of [-1, 1]) {
    const l = s < 0 ? 1.325 : 3.191,
      r = s < 0 ? 2.471 : 4.851;
    box((l + r) * 0.5, -0.118, middle, r - l, 0.236, length, 0x88766a, 'stone');
    for (let j = 0; j < 25; j++) {
      const z = north + 0.49 + 0.89 * j;
      box((l + r) * 0.5, 0.00017, z, r - l, 0.00037, 0.004, 0x383838);
      if (j % 3 === 0) box(cx + s * 0.419, 0.00034, z + 0.291, 0.066, 0.00068, 0.234, 0x746455, 'stone');
    }
    box(cx + s * 0.3035, -0.0436, middle, 0.121, 0.052, length, 0x897764, 'stone', 0, 0, s * 0.324);
  }
  box(cx, -0.079, middle, 0.498, 0.079, length, 0x615442, 'stone');
  plane(cx, -0.0356, middle, 0.507, length, 0x659794, 'white', 0, -half, 0, 'stream');
  for (let z of [0.262, 5.89]) {
    box(cx, -0.018, z, 0.744, 0.036, 0.622, 0x938575, 'stone');
    for (let s of [-1, 1])
      box(cx, -0.033, z + s * 0.366, 0.721, 0.026, 0.125, 0x83705b, 'stone', 0, s * 0.306);
    for (let i = -5; i <= 5; i++) box(cx + i * 0.057, 0.00017, z, 0.002, 0.00048, 0.607, 0x4c4039);
  }
  const arc = new T.Shape(),
    R = 1.511;
  arc.moveTo(-R, 0);
  arc.absarc(0, 0, R, pi, 0, true);
  arc.lineTo(R + 0.293, 0);
  arc.absarc(0, 0, R + 0.293, 0, pi, false);
  arc.closePath();
  shapes.barrel = new T.ExtrudeGeometry(arc, { depth: 1, curveSegments: 38, bevelEnabled: false });
  add('barrel', 2.916, 3.102, north, 1, 1, length, 0xd38e69, 'fieldRed', 0, 0, 0, 'vault');
  wall(1.284, 1.559, middle, 0.242, 3.118, length, 0xecd6bf, 'fieldRed');
  for (const s of [-1, 1]) {
    const end = s < 0 ? north : south;
    wall(2.93, 2.452, end + 0.093 * s, 3.177, 4.93, 0.194, 0xa88876, 'fieldRed');
    group(2.831, 0, end - 0.012 * s, s < 0 ? 0 : pi, () => {
      add('pole', 0, 0.456, 0.011, 2.055, 0.043, 2.055, 0x181d1e, 'white', half);
      ring(0, 0.456, 0.022, 1.01, 0.09, 0x695046);
      // Let the visitor stand between the rods. The backing disk and
      // the two haunches of the torus protrude past the masonry.
      solid(0, 0.699, 0.011, 1.956, 1.61, 0.043);
      for (let side of [-1, 1]) {
        for (let j = 0; j < 10; j++) {
          const y = 0.042 + j * 0.088;
          solid(side * Math.sqrt(1.01 ** 2 - (y - 0.456) ** 2), y, 0.022, 0.19, 0.092, 0.18);
        }
      }
      for (let j = -8; j <= 8; j++) {
        const x = j * 0.119,
          top = 0.45 + Math.sqrt(1 - x * x);
        line(x, 0, 0.062, x, top, 0.062, 0.018, iron);
        solid(x, top * 0.5, 0.062, 0.036, top, 0.036);
      }
      line(-0.981, 0.669, 0.084, 0.981, 0.669, 0.084, 0.031, rust);
      solid(0, 0.669, 0.084, 1.962, 0.062, 0.062);
      sign(
        'croton',
        'CROTON  SEWER  DIST.  4|•    1 8 8 8    •',
        0,
        2.093,
        0.031,
        1.428,
        0.463,
        '#422f24',
        '#d7ad76',
      );
      for (let j = 0; j < 23; j++) {
        const a = (pi * (j + 0.5)) / 23;
        box(
          1.159 * cos(a),
          0.456 + 1.159 * sin(a),
          0.011,
          0.152,
          0.19,
          0.152,
          j % 2 ? red : rust,
          'stone',
          0,
          0,
          a - half,
        );
      }
    });
  }
  for (const z of [-12.77, -9.373, -5.866, -1.46, 2.849, 7.739]) {
    for (let i = 0; i < 29; i++) {
      const angle = (pi * (i + 0.5)) / 29;
      box(
        2.916 + 1.47 * cos(angle),
        3.102 + 1.47 * sin(angle),
        z,
        0.156,
        0.132,
        0.202,
        i % 2 ? 0xa96747 : 0x995d3c,
        'stone',
        0,
        0,
        angle - half,
      );
    }
    for (let x of [1.442, 4.373]) {
      if (x > 4 && Math.min(...openings.map((k) => Math.abs(k - z))) < 1.727) continue;
      wall(x, 1.559, z, 0.127, 3.11, 0.205, 0xac7151, 'brick');
      box(x, 3.009, z, 0.213, 0.226, 0.336, 0x8b8075, 'stone');
      wall(x, 0.221, z, 0.196, 0.442, 0.318, 0x807160, 'stone');
    }
  }
  // Cast waste line with bolted collars. White salts powder the run.
  for (let j = 0; j < 3; j++) {
    const x = 1.659 + 0.29 * j,
      y = 1.73 + 0.467 * j,
      r = j === 0 ? 0.148 : 0.066;
    line(x, y, north, x, y, south, r, j === 1 ? green : 0x663c28, 'pole', 'white', 'metal');
    for (let z = north + 0.643; z < south; z += 2.099) {
      ring(x, y, z, r * 1.06, r * 0.181, iron, 0, 0, 'metal');
      line(x, y, z, 1.412, y, z, 0.018, iron);
      for (let k = 0; k < 8; k++)
        add(
          'nut',
          x + 1.11 * r * cos((pi * k) / 4),
          y + 1.11 * r * sin((pi * k) / 4),
          z,
          0.036,
          0.068,
          0.036,
          bronze,
          'white',
          half,
        );
    }
  }
}
function bulkhead(x, y, z, s) {
  group(x, y, z, 0, () => {
    line(0, 0, 0, s * 0.461, 0.084, 0, 0.031, iron);
    pole(0, 0.171, 0, 0.083, 0.106, iron);
    ball(0, 0, 0, 0.135, 0.256, 0.135, 0xffbf68, 'white', 'glow');
    for (let j = 0; j < 8; j++) {
      const a = (pi * j) / 4;
      line(0.102 * sin(a), -0.116, 0.102 * cos(a), 0.102 * sin(a), 0.107, 0.102 * cos(a), 0.006, iron);
    }
    for (let d of [-1, 1]) ring(0, d * 0.107, 0, 0.103, 0.0085, bronze, half);
    add('cap', 0, 0.132, 0, 0.301, 0.107, 0.301, iron);
  });
}
function partition() {
  const r = 1.154,
    base = 1.829;
  // Three arched maintenance crossings and a recessed memorial niche.
  const cutouts = [...openings, shrineZ].sort((a, b) => a - b);
  const arched = new T.Shape();
  arched.moveTo(-r, 0);
  arched.absarc(0, 0, r, pi, 0, true);
  arched.lineTo(r, 1.31);
  arched.lineTo(-r, 1.31);
  arched.closePath();
  shapes.vaultPortal = new T.ExtrudeGeometry(arched, { depth: 1, bevelEnabled: false, curveSegments: 28 });
  function pier(a, b) {
    wall(4.655, 1.576, (a + b) / 2, 0.466, 3.152, b - a, 0xd6a888, 'fieldRed');
    box(4.902, 1.322, (a + b) / 2, 0.044, 2.644, b - a, 0xe1dcc9, 'white', 0, 0, 0, 'tile');
    solid(4.902, 1.322, (a + b) / 2, 0.044, 2.644, b - a);
  }
  let prev = north;
  for (let z of cutouts) {
    pier(prev, z - r);
    prev = z + r;
    const shrine = z === shrineZ;
    if (shrine) {
      wall(4.787, 1.576, z, 0.219, 3.152, 2 * r, 0x8a5446, 'brick');
      solid(4.902, 1.339, z, 0.052, 2.678, 2 * r);
      box(4.902, 1.339, z, 0.052, 2.678, 2 * r, 0xe4d8c2, 'white', 0, 0, 0, 'tile');
    }
    add('vaultPortal', 4.418, base, z, 1, 1, 0.489, 0xb5754c, 'brick', 0, half);
    for (const s of [-1, 1]) {
      if (!shrine) {
        bulkhead(4.038, 2.468, z + 1.488 * s, 1);
        bulkhead(5.251, 2.468, z + 1.488 * s, -1);
      }
      for (const face of [-1, 1]) {
        const x = face < 0 ? 4.416 : 4.902;
        solid(x, 0.915, z + s * (r + 0.076), 0.066, 1.83, 0.154);
        const c = face < 0 ? 0xad7253 : 0x386154;
        for (let k = 0; k < 16; k++)
          box(x, 0.0572 + k * 0.1144, z + s * (r + 0.076), 0.066, 0.11, 0.154, c, 'stone');
      }
    }
    for (let j = 0; j < 25; j++) {
      const a = (pi * (j + 0.5)) / 25;
      for (const side of [-1, 1]) {
        const rad = r + (j === 12 ? 0.099 : 0.073);
        box(
          side < 0 ? 4.398 : 4.915,
          base + rad * sin(a),
          z + rad * cos(a),
          0.151,
          j === 12 ? 0.209 : 0.142,
          0.089,
          side < 0 ? (j % 3 ? rust : red) : j === 12 ? gold : green,
          'stone',
          -half,
          0,
          a - half,
        );
      }
    }
  }
  pier(prev, south);
}
export function stationWorks() {
  profiledSurface(() => grates.forEach(([x, z], i) => catchBasin(x, z, i)));
  section(0, true, 'local', () =>
    profiledSurface(() => {
      for (const [x, z] of grates) descent(x, z, grateLevel, platform);
      descent(hatchX, crossing, feederY, platform, true);
      group(0, platform, 0, 0, () => {
        channel();
        partition();
        vigil();
        platformWorks();
      });
    }),
  );
  section(0, true, 'train', () => profiledSurface(localTrain));
}
