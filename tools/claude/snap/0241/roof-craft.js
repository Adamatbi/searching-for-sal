import { box, pole, ring, ball, group, line, plane, add, pi, solid } from './render.js';
import { variation } from './street-trees.js';
import { blade } from './vines.js';
import { rake, baysFor } from './addresses.js';
import { roofProfile, slatePitch, slotWidth, skylight, shimAngle, glassPitch } from './eaves.js';

const { sin, cos, hypot } = Math;
const verdigris = 0x497168,
  lead = 0x65564c,
  silver = 0x8b8980;

// Each course ends in a cut lip, half a lap above the course below.
export function slates(x, w, a, b) {
  const { height, peak, run } = rake(4);
  const tilt = Math.atan((peak - height) / run);
  for (let k = Math.ceil(a / slatePitch); k * slatePitch < b - 0.014; k++) {
    const d = k * slatePitch + 0.006;
    const y = 3.15 + roofProfile(4, 0, d);
    box(x, y, -d, w - 0.002, 0.006, 0.014, k % 4 === 0 ? 0x4d4c50 : 0x35383d, 'stone', 0, tilt);
  }
}
function birdie(x, d, tilt) {
  // A nylon shuttle with one of the vanes split and sticking out.
  group(x, roofProfile(4, x, d) + 0.016, -d, 0, () => {
    ball(0, 0, 0, 0.026, 0.029, 0.026, 0xddcdaa);
    for (let i = 0; i < 16; i++) {
      const a = (i * pi) / 8,
        r = i === 3 ? 0.046 : 0.032;
      const pt = (t) => {
        const v = 0.012 + (r - 0.012) * t;
        return [
          v * cos(a),
          sin(a) * v * cos(tilt) + 0.061 * sin(tilt) * t,
          sin(a) * v * sin(tilt) - 0.061 * cos(tilt) * t,
        ];
      };
      line(...pt(0), ...pt(1), 0.0007, 0xe5efb8, 'twig');
      const [X, Y, Z] = pt(0.671);
      add('ball', X, Y, Z, 0.006, 0.001, 0.041, 0xe3e7bc, 'white', tilt, 0, a - pi / 2);
    }
    for (const [t, col] of [
      [0.117, 0x1762a0],
      [0.852, 0xd2dd93],
      [0.984, 0xe4f4a6],
    ])
      ring(
        0,
        0.061 * sin(tilt) * t,
        -0.061 * cos(tilt) * t,
        0.012 + 0.02 * t,
        t < 0.5 ? 0.0026 : 0.0011,
        col,
        tilt,
      );
    solid(0, 0.009, -0.012, 0.044, 0.056, 0.059);
  });
}
export function roofGarden() {
  const { height, peak, run } = rake(4),
    tilt = Math.atan((peak - height) / run);
  const r = variation(17061);
  for (let k = 0; k < 44; k++) {
    const d = r(0.211, 3.397);
    let x = r(-4.733, 4.833);
    if (d < 2.79 && baysFor(4, 3).some((u) => Math.abs(u - x) < 1.012)) continue;
    const y = roofProfile(4, x, d);
    const radius = r(0.011, 0.045);
    for (let j = 0; j < 15; j++) {
      const q = j * 2.4,
        v = Math.sqrt(j / 14) * radius;
      const a = Math.cos(q) * v,
        b = Math.sin(q) * v;
      const w = radius * r(0.354, 0.827);
      add(
        'pebble',
        x + a,
        y + b * sin(tilt) + 0.0019,
        -d - b * cos(tilt),
        w,
        0.005,
        w * 1.43,
        j < 3 ? 0x798143 : j % 3 ? 0xa5a15d : 0x9cab85,
        'stone',
        tilt,
        0,
        0.07 * sin(q),
      );
    }
  }
  birdie(1.972, 1.216, tilt + 0.317);
  // An open half-round copper gutter. Three leaves dam a few millimetres
  // of water at the last joint before the leader.
  const y = height - 3.15 - 0.026;
  for (let j = 0; j < 12; j++) {
    const a = ((j + 0.5) * pi) / 12 - pi / 2;
    box(
      0,
      y - 0.101 * cos(a),
      0.17 + 0.104 * sin(a),
      9.913,
      0.01,
      0.029,
      j < 4 ? lead : verdigris,
      'stone',
      0,
      -a,
    );
  }
  for (let s of [-1, 1]) {
    const z = 0.17 + s * 0.105;
    line(-4.965, y, z, 4.965, y, z, 0.009, verdigris);
  }
  for (let j = -6; j <= 6; j++) {
    const v = 0.787 * j;
    line(v, y - 0.116, 0.052, v, y - 0.091, 0.218, 0.01, lead);
    line(v, y - 0.091, 0.218, v, y + 0.023, 0.282, 0.009, lead);
    box(v, y + 0.009, 0.27, 0.05, 0.016, 0.037, lead);
  }
  plane(0, y - 0.048, 0.17, 9.915, 0.175, 0x856742, 'white', 0, -pi / 2, 0, 'glaze');
  for (let i = 0; i < 12; i++)
    blade(
      4.084 + r(-0.711, 0.693),
      y - 0.05,
      0.157,
      0.097,
      0.074,
      r(0, pi * 2),
      r(-0.123, 0.204),
      i % 2 ? 0xb5751b : 0x794229,
    );
}

// A piece of staging is wedged under the lip. Its upper face runs
// directly into the solder seam so even a beetle can cross.
export function glassDetails() {
  const { seat, edge, span } = skylight;
  const w = slotWidth,
    t = shimAngle;
  const z = -edge - span / 2;
  box(0, seat / 2 - 0.016 * cos(t), z + 0.016 * sin(t), w, 0.032, hypot(span, seat), 0x9b7041, 'wood', 0, -t);
  for (let s of [-1, 1]) {
    line(
      s * (w / 2 - 0.009),
      0.004,
      z - span / 2,
      s * (w / 2 - 0.009),
      seat + 0.004,
      z + span / 2,
      0.0066,
      lead,
    );
    for (let d of [0.128, 0.246]) {
      for (let i of [-1, 1]) {
        const q = d * i;
        add(
          'pole',
          s * (w / 2 - 0.049),
          seat / 2 + q * sin(t) + 0.0009,
          z + q * cos(t),
          0.01,
          0.003,
          0.01,
          lead,
          'white',
          -t,
        );
      }
    }
  }
  const r = variation(33706);
  for (let s of [-1, 1]) {
    // Each half matches both the glazing bars and the physics surface.
    plane(0, 0.509, s * 0.49, 2.413, 1.042, 0xc3d7ce, 'white', 0, -pi / 2 + s * glassPitch, 0, 'wired');
    for (let k = 0; k < 49; k++) {
      const x = r(-1.102, 1.09),
        v = r(0.052, 0.919),
        radius = r(0.0013, 0.0064);
      if (Math.abs(x / 0.299 - Math.round(x / 0.299)) < 0.071) continue;
      const y = 0.679 - v * Math.tan(glassPitch);
      add(
        'ball',
        x,
        y + 0.001,
        s * v,
        radius * 2,
        radius * 0.981,
        radius * 2.456,
        0xabc1c4,
        'white',
        s * glassPitch,
        0,
        0,
        'glaze',
      );
    }
  }
  blade(0.432, 0.487, -0.575, 0.124, 0.089, pi, -glassPitch, 0xc56818, 'figLeaf');
  line(0.432, 0.487, -0.575, 0.447, 0.501, -0.535, 0.0015, lead);
  // A copper rivet has come loose, leaving a witness mark below it.
  for (let i = -4; i <= 4; i++) {
    pole(0.299 * i, 0.732, 0, 0.005, 0.011, silver);
    if (i !== 2) pole(0.299 * i, 0.738, 0, 0.007, 0.004, i % 3 ? silver : verdigris);
  }
  ball(0.632, 0.372, -0.952, 0.012, 0.011, 0.015, verdigris);
}
