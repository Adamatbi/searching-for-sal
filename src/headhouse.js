import { box, add, solid, wall, pole, ring, line, plane, group, pi, animateParts, ball } from './render.js';
import { roofDoor, headroom, headhouses, backWall } from './geography.js';
import { row, roofRun } from './addresses.js';
import { label, brass, cream, iron, glow } from './block.js';
import { plaster } from './landings.js';

const steel = 0x40494b,
  lead = 0x706b63,
  safe = 0xf4c56c;
const paints = [0x495e45, 0x794535, 0x366065, 0x724134, 0x443e34, 0x4a4657, 0x484242, 0x32776c];
function exteriorDoor(id) {
  const x = roofDoor[id],
    h = headroom[id],
    color = paints[id],
    b = row[id];
  const d = -backWall;
  const { a, b: edge, w: span, center } = headhouses[id];
  const tin = id === 1 || id === 2 || id === 4;
  const copper = id === 7;
  const wallCol = [0xe6ad8f, 0x666458, 0x363d3e, 0xbf7861, 0x887160, 0xcb8765, 0xdabf91, 0x418478][id];
  const surface = tin ? 'stone' : copper ? 'white' : b.map;
  const lip = id === 0 || id === 6 ? b.stone : copper ? 0x3e7366 : steel;
  const skin = (x, y, z, w, h, d) => wall(x, y, z, w, h, d, wallCol, surface);
  // Every wall is two leaves. The roof's cladding is the outer one. On
  // the inside the stair hall's own finishes carry on up through the roof:
  // the rear wall's brick, and the hall's plaster on the other three.
  // The rear wall below ends a hair above the roof line (see yards.js),
  // and these lap it.
  const lining = plaster[id];
  skin(center, h / 2 + 0.001, -11.04, span, h - 0.002, 0.08);
  wall(center, h / 2 + 0.001, -10.96, span - 0.147, h - 0.002, 0.08, b.wall, b.map);
  for (const s of [-1, 1]) {
    const u = s < 0 ? a : edge;
    skin(u - s * 0.0368, h * 0.5, -9.474, 0.0735, h, 3.08);
    wall(u - s * 0.1103, h * 0.5, -9.46, 0.0735, h, 3.052, lining);
  }
  box(center, h + 0.055, -9.468, span + 0.142, 0.135, 3.414, lip);
  box(center, h + 0.149, -9.47, span + 0.074, 0.066, 3.438, lead);
  for (let u = a + 0.265; u < edge; u += 0.744) {
    box(u, h + 0.187, -9.459, 0.027, 0.037, 3.441, steel);
    if (copper || tin) {
      const bottom = Math.abs(u - x) < 0.7 ? 2.326 : 0;
      box(u, (h + bottom) * 0.5, d + 0.067, 0.033, h - bottom, 0.045, tin ? 0x615955 : 0x397266);
    } else box(u, h - 0.061, d + 0.115, 0.191, 0.189, 0.214, lip);
  }
  for (let s of [-1, 1]) {
    const end = s < 0 ? a : edge;
    const u = (x + s * 0.598 + end) * 0.5,
      w = Math.abs(end - x) - 0.598;
    skin(u, h / 2, d + 0.0328, w, h, 0.0655);
    wall(u - s * 0.0368, h / 2, d - 0.0328, w - 0.0735, h, 0.0655, lining);
    box(u, 0.131, d + 0.077, w, 0.269, 0.041, steel);
    box(u, 0.276, d + 0.095, w, 0.033, 0.052, lead);
    box(x + 0.621 * s, 1.107, d, 0.091, 2.237, 0.231, color);
    box(x + 0.651 * s, 1.11, d + 0.119, 0.028, 2.253, 0.036, steel);
  }
  skin(x, (h + 2.208) / 2, d + 0.0328, 1.202, h - 2.208, 0.0655);
  wall(x, (h + 2.208) / 2, d - 0.0328, 1.202, h - 2.208, 0.0655, lining);
  box(x, 2.23, d, 1.441, 0.107, 0.242, color);
  box(x, 2.291, d + 0.103, 1.518, 0.048, 0.277, steel, 'white', 0, 0.124);
  const s = x < center ? 1 : -1;
  // Held on a wall hook, with the kick plate polished at shoe height.
  group(x + s * 1.163, 0, d + 0.154, 0, () => {
    box(0, 1.089, 0, 1.113, 2.111, 0.068, color);
    for (const v of [-1, 1]) {
      box(v * 0.489, 1.069, 0.036, 0.028, 2.094, 0.022, iron);
      box(0, 1.048 + v * 0.898, 0.047, 0.996, 0.025, 0.024, steel);
    }
    box(0, 0.187, 0.041, 0.922, 0.25, 0.019, lead);
    for (let k = 0; k < 4; k++) {
      box(-s * 0.549, 0.202 + k * 0.533, 0.013, 0.047, 0.147, 0.089, iron);
      for (const y of [-0.052, 0.052])
        ball(-s * 0.545, 0.205 + k * 0.533 + y, 0.059, 0.027, 0.029, 0.015, lead);
    }
    box(s * 0.411, 1.015, 0.056, 0.103, 0.219, 0.034, lead);
    line(s * 0.42, 1.02, 0.057, s * 0.42, 1.022, 0.167, 0.022, brass);
    line(s * 0.42, 1.022, 0.167, s * 0.274, 1.018, 0.169, 0.025, brass);
    plane(
      0,
      1.493,
      0.04,
      0.749,
      0.296,
      0xffffff,
      label(
        'roofNo' + id,
        44 + id + '   HUDSON|STAIR ' + (id % 2 ? 'E' : 'W'),
        '#e7d9b7',
        '#2a322e',
        'Arial',
        2.52,
      ),
      0,
      0,
      0,
      'sign',
    );
    if (id === 2) {
      plane(
        0,
        0.851,
        0.047,
        0.517,
        0.353,
        0xffffff,
        label('pleaseLatch', 'LATCH BULKHEAD|HEAT ESCAPES!|— SUPER', '#f5e4c1', '#843622', 'hand:brannigan:felt', 1.471),
        0,
        0,
        -0.047,
        'sign',
      );
      wall(0.411, 0.041, 0.131, 0.216, 0.082, 0.113, 0x964938, 'fieldRed');
    }
  });
  box(x, 2.094, d - 0.137, 0.931, 0.151, 0.088, 0x812b1d);
  plane(
    x,
    2.097,
    d - 0.184,
    0.909,
    0.119,
    cream,
    label('hatch', 'ROOF   EXIT', null, cream, 'Arial', 7),
    pi,
    0,
    0,
    'sign',
  );
  box(x - s * 0.971, 1.984, d + 0.12, 0.258, 0.433, 0.137, steel);
  ball(x - s * 0.974, 1.977, d + 0.207, 0.166, 0.285, 0.141, 0xffdb93, 'white', 'glow');
  glow(x - s * 0.974, 1.977, d + 0.303, 0.442);
  for (let j = -2; j <= 2; j++) box(x - s * 0.974, 1.981 + 0.063 * j, d + 0.275, 0.219, 0.014, 0.01, iron);
  if (id === 0 || id === 5 || id === 4) {
    // Natural ventilation louvres in the party wall.
    const u = x - s * 1.894;
    box(u, 1.512, d + 0.069, 1.045, 0.923, 0.039, 0x191916);
    for (let i = 0; i < 13; i++)
      box(u, 1.115 + i * 0.068, d + 0.127, 1.016, 0.062, 0.071, lead, 'white', 0, -0.377);
  }
}
function streetEdge(id) {
  const b = row[id],
    run = roofRun(id);
  const low = [0.751, 0.358, 0.317, 0.921, 0.328, 0.225, 0.422, 0.59][id];
  // The short parapet also shields the base of the coping. On the pitched
  // roofs its outside face meets the rear fall of the slate.
  const guard = (x, z, w, yaw, h, c) => {
    group(x, 0, z, yaw, () => {
      wall(0, h / 2 - 0.033, 0, w, h + 0.066, 0.233, c, b.map);
      box(0, h, 0.008, w, 0.081, 0.293, b.stone);
      for (let k = 1; k < Math.round(w / 0.696); k++)
        box(-w / 2 + (w * k) / Math.round(w / 0.696), h + 0.002, 0, 0.012, 0.084, 0.297, lead);
      for (const y of [0.996, 1.098]) box(0, y, 0, w, 0.032, 0.042, b.cap);
      for (let k = 0; k <= Math.ceil(w / 0.873); k++) {
        const u = (k * w) / Math.ceil(w / 0.873) - w / 2;
        pole(u, (h + 1.118) / 2, 0, 0.021, 1.118 - h, b.cap);
        pole(u, h + 0.074, 0, 0.06, 0.079, steel);
      }
    });
  };
  // Open bays of rear roof, including the coping and tank drain leaders.
  for (const side of [-1, 1]) {
    const { a, b: end } = headhouses[id];
    const u = side < 0 ? a : end;
    const width = 5 - side * u;
    const x = (side * 5 + u) * 0.5;
    box(x, -0.069, -9.539, width, 0.138, 3.081, 0x58514b, 'stone', 0, 0, 0, 'tar');
    guard(x, -10.949, width, 0, 0.412, b.wall);
  }
  const edge = id % 2 ? -1 : 1;
  if (id < 6) guard(5 * edge, -9.421, 3.091, pi / 2, 0.227, b.wall);
  if (id < 2 || id >= 6) guard((id < 2 ? -1 : 1) * edge * 4.864, -9.468, 3.067, pi / 2, 0.436, b.wall);
  if (id === 4) {
    // A removable coping stone for the roofer. The guard stays continuous
    // above it, with a low passage at the foot of the roof ladder.
    const span = 4.991 - 0.33;
    for (const side of [-1, 1]) guard(side * (0.33 + span / 2), -run - 0.124, span, 0, low, b.wall);
    for (const y of [low, 0.996, 1.098])
      wall(0, y, -run - 0.124, 0.67, y === low ? 0.074 : 0.031, y === low ? 0.28 : 0.042, b.cap);
  } else guard(0, -run - 0.124, 9.982, 0, low, b.wall);
  const north = id >= 6,
    south = id < 2;
  const s = id % 2 ? -1 : 1;
  if (north || south) guard((north ? 1 : -1) * s * 4.864, -4.007, 8, pi * 0.5, 0.436, b.wall);
  // Exactly one wall for each pair of neighbours. The transverse gap is a
  // real break in both geometry and collision, aligned on both terraces.
  if (!north) {
    const a = 5.861,
      d = 7.316;
    for (const [start, end] of [
      [0, a],
      [d, 7.916],
    ]) {
      const len = end - start;
      wall(s * 5, 0.095, -(start + end) / 2, 0.244, 0.458, len, b.wall, b.map);
      box(s * 5, 0.34, -(start + end) / 2, 0.271, 0.057, len + 0.011, b.stone);
    }
    for (let k = -4; k <= 4; k++) {
      const u = s * 5 + 0.139 * k;
      box(u, -0.008, -(a + d) / 2, 0.133, 0.019, d - a - 0.059, k % 3 ? 0x957756 : 0xaa9170, 'wood');
      for (let v of [-1, 1]) pole(u, 0.001, -6.593 + v * 0.577, 0.009, 0.003, steel);
    }
  }
  // A tar pitch pocket around the first course. Crickets and patches follow
  // the base of real obstructions, leaving the centre path unobstructed.
  const width = 7.812 - run;
  for (let i = 1; i < 11; i++) {
    const u = -5 + i * 0.908;
    box(u, 0.00049, -0.124 - run - width / 2, 0.029, 0.0008, width, id % 2 ? 0x484643 : 0x514943);
  }
}
function chimney(x, z, n, tall, brick) {
  group(x, 0, z, 0, () => {
    const w = 0.14 + 0.352 * n;
    wall(0, tall * 0.5, 0, w, tall, 0.585, 0xbd8569, brick);
    box(0, 0.169, 0, w + 0.103, 0.341, 0.671, lead);
    box(0, 0.34, 0, w + 0.131, 0.081, 0.719, steel);
    for (let y of [tall - 0.151, tall]) box(0, y, 0, w + 0.132, 0.072, 0.722, 0xb59d85);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 0.346;
      add('cap', u, tall + 0.243, 0, 0.316, 0.476, 0.311, 0xbd6d41);
      pole(u, tall + 0.492, 0, 0.137, 0.069, 0x9c5835);
      pole(u, tall + 0.532, 0, 0.106, 0.017, iron);
    }
  });
}
function turbine(x, z) {
  group(x, 0, z, 0, () => {
    box(0, 0.047, 0, 0.561, 0.094, 0.577, lead);
    solid(0, 0.363, 0, 0.48, 0.726, 0.48);
    pole(0, 0.26, 0, 0.181, 0.396, zinc);
    pole(0, 0.442, 0, 0.207, 0.047, lead);
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationY(t * 0.793 + Math.cos(0.49 * t) + x),
      () => {
        ball(0, 0.61, 0, 0.417, 0.342, 0.416, steel);
        for (let i = 0; i < 19; i++)
          group(0, 0, 0, (2 * pi * i) / 19, () => {
            for (let k = -1; k <= 1; k++) {
              box(
                k * 0.037,
                0.605 + k * 0.099,
                k ? 0.172 : 0.214,
                0.06,
                0.147,
                0.033,
                zinc,
                'white',
                0.372,
                k * -0.552,
                -0.284,
              );
            }
          });
        pole(0, 0.764, 0, 0.166, 0.049, lead);
        pole(0, 0.798, 0, 0.067, 0.029, steel);
      },
    );
  });
}
const zinc = 0xa9a498;
export function headhouse(id) {
  exteriorDoor(id);
  streetEdge(id);
  const [u, d, n, h] = [
    [3.942, 1.138, 3, 1.887],
    [-4.118, 2.941, 2, 1.722],
    [3.849, 4.552, 2, 1.532],
    [-3.917, 3.842, 3, 2.118],
    [-4.149, 5.317, 2, 1.096],
    [4.377, 3.911, 1, 2.411],
    [-4.08, 2.688, 2, 1.821],
    [3.919, 1.161, 2, 2.04],
  ][id];
  chimney(u, -d, n, h, id % 2 ? 'fieldRed' : 'flemish');
  if (id === 0 || id === 5 || id === 3) turbine(id === 5 ? -3.343 : -0.051, id === 5 ? -3.606 : -1.082);
}
