import { add, box, ring, plane, line, pi, canvas } from './render.js';
import { eased } from './edges.js';
import { frame } from './coachwork.js';
import { cabTrim, windshieldStamps, passengers } from './livery.js';

const ebony = 0x201f20,
  matte = 0x302f31,
  ash = 0xc5bfb1,
  black = 0x100f10;
const interiors = [
  // seat, padded insert, dash, door trim
  [0x493e35, 0x594a3b, 0x393537, 0x9c7950],
  [0x776758, 0x908370, 0x343639, 0x67352a],
  [0x43302b, 0x71392c, 0x2a292b, 0xc5b8a3],
  [0x2a2c31, 0x3f4043, 0x28272a, 0x9f9e95],
  [0x4f5a5f, 0x747374, 0x363638, 0x9f9183],
  [0x995133, 0xa76040, 0x393638, 0x653421],
  [0x554533, 0x8c7456, 0x4b4138, 0x745348],
  [0x292a2c, 0x3b434a, 0x34363b, 0x87827b],
  [0x7d6a51, 0xab9874, 0x494037, 0x66462f],
];
const leather = (x, y, z, w, h, d, c, a = 0) => eased(x, y, z, w, h, d, c, 0, a, 0, 'vinyl', 'white', 0.216);
const trim = (x, y, z, w, h, d, c, a = 0) => box(x, y, z, w, h, d, c, 'white', 0, a, 0, 'metal');
function seats(i, type, taxi) {
  const [cover, insert, dash, walnut] = interiors[i];
  const coupe = type === 2;
  const low = coupe ? -0.078 : 0;
  const padded = (x, y, z, w, h, d, c, a = 0) => leather(x, y + low, z, w, h, d, c, a);
  // Fabric below the door belt absorbs the direct light. A shallow
  // concavity between two pads gives each front seat its own silhouette.
  box(0, 0.361, 0, 1.595, 0.073, 3.84, ebony);
  padded(0, 0.565, -0.964, 1.534, 0.216, 0.487, cover);
  padded(0, 0.808, -1.214, 1.504, 0.556, 0.194, cover, -0.213);
  if (type === 1) {
    // Drawn luggage blind and its rolled-up edge.
    box(0, 0.881, -1.733, 1.516, 0.087, 0.957, ebony);
    trim(0, 0.917, -1.441, 1.499, 0.036, 0.062, matte);
    box(0, 0.64, -2.147, 1.607, 0.43, 0.097, dash);
  } else {
    box(0, 0.918, -1.494, 1.638, 0.123, 0.542, matte);
    box(0, 0.756, -1.617, 1.657, 0.33, 0.185, ebony);
    // Third brake light on a fluted rear deck.
    eased(0, 0.999, -1.472, 0.336, 0.065, 0.139, ebony);
    box(0, 1.005, -1.544, 0.283, 0.023, 0.01, 0x92201a);
  }
  for (const s of [-1, 1]) {
    const x = 0.407 * s;
    const z = (taxi ? 0.074 : coupe ? -0.091 : -0.014) + (s === 1 ? 0.014 * (i % 5) - 0.029 : 0.018);
    padded(x, 0.527, z + 0.168, 0.573, 0.16, 0.524, cover);
    padded(x, 0.871, z - 0.078, 0.542, 0.603, 0.166, cover, -0.125);
    padded(x, 0.841, z - 0.013, 0.374, 0.521, 0.084, insert, -0.114);
    for (const e of [-1, 1]) {
      padded(x + 0.214 * e, 0.838, z - 0.016, 0.115, 0.531, 0.135, cover, -0.105);
      trim(x + 0.077 * e, 1.172 + low, z - 0.123, 0.014, 0.204, 0.014, ash, -0.121);
      padded(x + 0.11 * e, 0.821, -1.136, 0.205, 0.439, 0.064, insert, -0.204);
    }
    padded(x, 1.235, z - 0.119, 0.282, 0.188, 0.149, cover, 0.04);
    padded(x, 1.232, z - 0.058, 0.227, 0.159, 0.061, insert, 0.04);
    // Piping across the neck pad, then the seam on the shoulder.
    for (const depth of [-0.177, -0.053])
      line(x - 0.101, 1.302 + low, z + depth, x + 0.101, 1.302 + low, z + depth, 0.0037, insert, 'rod');
    if (!coupe && !taxi) {
      for (const e of [-1, 1]) trim(x + 0.072 * e, 1.074, -1.266, 0.014, 0.125, 0.014, ash);
      padded(x, 1.138, -1.265, 0.252, 0.158, 0.134, cover, 0.04);
    }
    // Two door cards with a long, slightly curved faux-walnut insert.
    box(0.838 * s, 0.644, -0.391, 0.095, 0.466, 2.739, dash);
    if (type === 1) box(0.799 * s, 0.655, -1.855, 0.103, 0.483, 0.693, cover);
    for (const j of [-1, 1]) {
      const d = j > 0 ? 0.316 : -0.752;
      leather(0.764 * s, 0.732, d, 0.084, 0.265, 0.988, cover);
      trim(0.721 * s, 0.801, d, 0.016, 0.044, 0.928, walnut);
      trim(0.713 * s, 0.824, d, 0.012, 0.007, 0.92, ash);
      eased(0.706 * s, 0.754, d + 0.253, 0.037, 0.043, 0.182, matte);
      trim(0.687 * s, 0.758, d + 0.255, 0.019, 0.018, 0.122, ash, -0.047);
      leather(0.693 * s, 0.647, d, 0.117, 0.084, 0.614, cover);
    }
    const pillar = coupe ? -0.588 : -0.26;
    // The inertia reel lives behind the pillar. The spare strap curls
    // into the seat, where a glint of red marks the buckle.
    const top = coupe ? 1.241 : 1.31;
    box(0.728 * s, top, pillar, 0.036, 0.066, 0.069, matte);
    const dx = 0.144 * s;
    box(
      0.65 * s,
      (top + 0.556) / 2,
      pillar,
      0.023,
      Math.hypot(top - 0.556, dx),
      0.045,
      ebony,
      'white',
      0,
      0,
      -Math.atan2(dx, top - 0.556),
    );
    trim(0.623 * s, 0.8, pillar, 0.024, 0.056, 0.05, ash);
    box(0.115 * s, 0.607, z + 0.076, 0.053, 0.139, 0.056, ebony);
    box(0.115 * s, 0.678, z + 0.076, 0.042, 0.007, 0.039, 0xbc2d22);
  }
  // The console ends at a pair of cup recesses with chrome lips.
  padded(0, 0.514, 0.206, 0.239, 0.295, 0.746, dash);
  for (let j = 0; j < 2; j++) {
    const zz = 0.053 + j * 0.126;
    add('pole', 0, 0.664 + low, zz, 0.099, 0.02, 0.099, black);
    ring(0, 0.676 + low, zz, 0.052, 0.0031, ash, pi / 2);
  }
}
function dash(i, type) {
  const [cover, , base, trimColor] = interiors[i];
  const x = 0.398,
    y = type === 2 ? 0.826 : 0.891,
    z = 0.425;
  // The cowl follows the windscreen all the way around the corners.
  leather(0, 0.785, 0.923, 1.66, 0.218, 0.535, base);
  leather(-0.449, 0.697, 0.762, 0.646, 0.144, 0.227, base);
  trim(-0.45, 0.725, 0.645, 0.103, 0.019, 0.017, ash);
  box(0, 0.819, 0.65, 1.413, 0.047, 0.023, trimColor);
  trim(0, 0.797, 0.637, 1.421, 0.007, 0.011, ash);
  for (const u of [-0.681, -0.087, 0.087, 0.681]) {
    box(u, 0.859, 0.632, 0.138, 0.071, 0.045, ebony);
    for (let k = -1; k <= 1; k++) trim(u, 0.859 + k * 0.018, 0.608, 0.127, 0.004, 0.007, 0x6e6a63);
  }
  eased(x, 0.878, 0.73, 0.438, 0.154, 0.31, base, 0, -0.12);
  eased(x, 0.872, 0.61, 0.386, 0.124, 0.134, black, 0, -0.063);
  plane(x, 0.883, 0.542, 0.338, 0.091, 0xffffff, 'gauges', pi, 0.051, 0, 'display');
  // Dusky LCD radio, preset switches, column and turn signal.
  box(0, 0.738, 0.624, 0.283, 0.136, 0.097, matte);
  plane(0, 0.756, 0.574, 0.163, 0.064, 0xffffff, 'tuner', pi, 0, 0, 'display');
  for (const s of [-1, 1]) add('hub', 0.119 * s, 0.754, 0.557, 0.029, 0.026, 0.029, ash, 'white', pi / 2);
  for (let j = -3; j <= 3; j++) box(j * 0.026, 0.711, 0.564, 0.021, 0.012, 0.019, ebony);
  line(x, y, z, x, 0.722, 0.678, 0.051, matte, 'hub');
  line(x - 0.059, y - 0.04, z + 0.047, x - 0.207, y - 0.028, z + 0.071, 0.009, black, 'pole');
  ring(x, y, z, 0.173, 0.0184, ebony, 0.428, 0, 'vinyl');
  ring(x, y - 0.005, z + 0.012, 0.171, 0.0054, 0x62544a, 0.428);
  for (const a of [pi / 2, pi, pi * 1.5]) {
    const d = 0.158 * Math.cos(a),
      u = 0.158 * Math.sin(a);
    line(x, y, z, x + u, y + 0.91 * d, z + 0.411 * d, 0.024, matte, 'rod');
  }
  leather(x, y, z, 0.157, 0.124, 0.078, ebony, 0.428);
  trim(x, y - 0.006, z - 0.035, 0.041, 0.024, 0.011, ash, 0.428);
  // Visors swing independently. One on the occasional sedan is down.
  const high = type === 2 ? 1.327 : type === 1 ? 1.493 : 1.45;
  const front = type === 2 ? 0.133 : 0.323;
  for (const s of [-1, 1]) {
    const down = s === 1 && i === 5;
    const vis = down ? -0.234 : -1.409;
    eased(
      0.387 * s,
      high - (down ? 0.133 : 0.04),
      front - (down ? 0.007 : 0.074),
      0.421,
      0.157,
      0.034,
      cover,
      0,
      vis,
    );
    trim(0.231 * s, high - 0.029, front, 0.086, 0.014, 0.011, ash);
  }
  const mirror = high - 0.108;
  box(0, mirror + 0.047, front + 0.064, 0.034, 0.111, 0.037, ebony, 'white', 0, 0.453);
  eased(0, mirror, front + 0.039, 0.252, 0.081, 0.038, ebony, -0.171, 0.026);
  eased(0, mirror, front + 0.016, 0.219, 0.064, 0.01, ash, -0.171, 0.026, 0, 'mirror');
  return { x: 0, y: mirror, z: front + 0.039 };
}
export function instruments() {
  canvas('gauges', 512, 144, (c) => {
    c.fillStyle = '#13161d';
    c.fillRect(0, 0, 512, 144);
    for (const x of [84, 256, 428]) {
      c.save();
      c.translate(x, 76);
      c.lineWidth = 4;
      c.strokeStyle = '#b5ada3';
      c.beginPath();
      c.arc(0, 0, 62, 0, pi * 2);
      c.stroke();
      for (let j = -10; j <= 10; j++) {
        c.save();
        c.rotate(j * 0.235);
        c.fillStyle = '#e0ebe5';
        c.fillRect(-1.7, -55, 3.5, j % 2 ? 6 : 13);
        c.restore();
      }
      c.rotate(x === 256 ? -2.32 : x === 84 ? -1.38 : 1.08);
      c.fillStyle = '#e4703e';
      c.fillRect(-2, -49, 4, 58);
      c.restore();
    }
  });
  canvas('tuner', 256, 96, (c) => {
    c.fillStyle = '#0b141a';
    c.fillRect(0, 0, 256, 96);
    c.fillStyle = '#75cfa3';
    c.font = 'bold 43px monospace';
    c.fillText('93.9', 9, 53);
    c.font = '21px monospace';
    c.fillText('WNYC', 11, 82);
    c.fillText('5:05', 182, 82);
  });
}
export function cabin(index, type, taxi) {
  seats(index, type, taxi);
  const mirror = dash(index, type);
  const shell = frame(type);
  windshieldStamps(index, type, shell);
  if (taxi) cabTrim(index, shell);
  passengers(index, mirror);
}
