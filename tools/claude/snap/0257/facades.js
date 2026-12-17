import { slates } from './roof-craft.js';
import { backyard } from './yards.js';
import { returns } from './returns.js';
import { rooftopWorks, skylightCut } from './towers.js';
import { headhouse } from './headhouse.js';
import * as T from 'three';
import { box, add, pole, ball, ring, line, plane, group, pi, shapes, animateParts } from './render.js';
import { label } from './block.js';
import { floors, roof } from './geography.js';
import { row, baysFor, gaps, rake, roofRun } from './addresses.js';
import { hands } from './time.js';
const iron = 0x292827,
  cast = 0x313432,
  bronze = 0xb78249,
  water = 0x468077,
  cream = 0xeee0bd;

// All wall dimensions are in the local frame, Z toward the pavement.
// The rear faces are finished inside the apartment, clear of the face brick.
function wallFront(b, j) {
  const { id } = b;
  const newer = id === 2 && j === 3;
  const col = newer ? 0xf8baa7 : b.wall,
    map = newer ? 'fieldRed' : b.map;
  const attic = j === 3 && roofRun(id);
  const cap = attic ? rake(id).height : 3.15;
  const band = (x, w, a, c) => box(x, (a + c) / 2, 0.069, w, c - a, 0.128, col, map);
  band(0, 9.998, 0, 0.44);
  if (!attic) band(0, 9.998, 2.52, cap);
  for (const [a, d] of gaps(id, j)) band((a + d) / 2, d - a, 0.44, attic ? Math.max(0.468, cap) : 2.52);
  if (newer) {
    box(0, 0.035, 0.146, 9.997, 0.07, 0.024, 0xb89878);
    box(0, -0.057, 0.143, 9.987, 0.049, 0.018, 0x784b37);
  }
  if (id === 3 && !attic)
    for (const s of [-1, 1])
      for (let k = 0; k < 11; k++) {
        const wide = k % 2 === 0;
        box(
          s * (wide ? 4.754 : 4.842),
          0.141 + k * 0.286,
          0.15,
          wide ? 0.489 : 0.312,
          0.277,
          0.051,
          0x984a36,
          'fieldRed',
        );
      }
  if ((id === 6 || id === 7) && j === 1) {
    box(0, 3.042, 0.163, 10, 0.191, 0.228, b.stone);
    box(0, 3.127, 0.253, 10, 0.039, 0.173, cream);
  }
  if (id === 7)
    for (let s of [-1, 1]) {
      box(s * 4.543, 1.565, 0.156, 0.45, 3.135, 0.189, b.stone, 'lime');
      for (let k = 0; k < 8; k++) box(s * 4.54, 0.203 + k * 0.393, 0.258, 0.468, 0.021, 0.028, 0xa88d70);
    }
}
function swag(x, y, z, w, d, col) {
  let prev;
  for (let n = 0; n <= 12; n++) {
    const f = n / 12,
      u = x + w * (f - 0.5),
      v = y - d * 4 * f * (1 - f);
    if (prev) line(...prev, u, v, z, 0.018, col);
    ball(u, v, z, 0.069, 0.057, 0.058, col);
    prev = [u, v, z];
  }
}
function hood(x, y, r, height, depth, col, segments = 14) {
  const W = (r * 2) / segments;
  for (let j = 0; j < segments; j++) {
    const start = x - r + W * j,
      end = start + W;
    const f = (t) => y + height * Math.sqrt(Math.max(0, 1 - ((t - x) / r) ** 2));
    const a = f(start),
      b = f(end);
    box(
      (start + end) / 2,
      (a + b) / 2,
      0.197,
      Math.hypot(W, b - a) + 0.027,
      0.117,
      depth,
      col,
      'white',
      0,
      0,
      Math.atan2(b - a, W),
    );
  }
}
function lintel(b, j, k, x) {
  const { id, stone: col } = b,
    attic = j === 3 && roofRun(id);
  const white = id === 4 ? 0xf7e7c7 : col;
  const wide = id === 0 || id === 6 ? 1.557 : 1.665;
  // Sill with projecting drip lip, not a flat strip of paint.
  box(x, 0.363, 0.186, wide, 0.144, 0.283, col);
  box(x, 0.406, 0.324, wide + 0.051, 0.054, 0.098, white);
  if (attic) return;
  const arched = id === 5 || (id === 1 && j === 3);
  if (arched) {
    const h = id === 5 ? 0.224 : 0.389;
    hood(x, 2.542, 0.768, h, 0.274, col);
    hood(x, 2.542, 0.68, h - 0.089, 0.172, 0x69513d);
    for (let i = -4; i <= 4; i++) {
      const a = (pi * i) / 11;
      line(x, 2.513, 0.16, x + 0.625 * Math.sin(a), 2.53 + (h - 0.108) * Math.cos(a), 0.165, 0.011, white);
    }
    add('cap', x, 2.527 + h, 0.302, 0.194, 0.257, 0.21, col, 'white', pi);
  } else {
    box(x, 2.619, 0.168, wide, 0.194, 0.231, col);
    if (id !== 2) box(x, 2.715, 0.205, wide + 0.067, 0.068, 0.296, white);
  }
  for (let s of [-1, 1]) {
    if (id === 1 || id === 3 || id === 7) box(x + s * 0.697, 1.474, 0.153, 0.136, 2.16, 0.179, col);
    if (id === 0 || id === 1 || id === 5) {
      box(x + s * 0.63, 0.246, 0.183, 0.135, 0.118, 0.187, col);
      box(x + s * 0.617, 2.438, 0.224, 0.123, 0.173, 0.136, col);
      box(x + s * 0.617, 2.341, 0.215, 0.119, 0.036, 0.109, col);
    }
    if (id === 0) {
      for (let k = 0; k < 3; k++)
        box(x + s * (0.534 + k * 0.042), 2.616, 0.292, 0.016, 0.131, 0.012, 0x5a4337);
      box(x + s * 0.421, 2.611, 0.301, 0.093, 0.093, 0.043, 0xbc976b, 'white', 0, 0, pi / 4);
    }
    if (id === 4 && j === 1) {
      const u = x + s * 1.013;
      box(u, 1.491, 0.183, 0.625, 2.115, 0.066, 0x192d28);
      for (let n = 0; n < 24; n++)
        box(u, 0.565 + 0.079 * n, 0.228, 0.566, 0.059, 0.026, n % 3 ? 0x28433b : 0x30483b, 'white', 0, -0.36);
      box(u, 1.483, 0.247, 0.615, 0.096, 0.036, 0x243b33);
      line(u, 0.357, 0.186, u, 0.455, 0.27, 0.013, iron);
      ring(u + 0.026, 0.376, 0.27, 0.029, 0.008, iron);
    }
  }
  if (id === 3 && j === 1) {
    // Pressed terra cotta anthemion and a small lion on Luca's window hoods.
    for (let s of [-1, 1]) swag(x + 0.374 * s, 2.677, 0.323, 0.5, 0.111, cream);
    for (let i = 0; i < 10; i++)
      ball(
        x + 0.117 * Math.sin((i * pi) / 5),
        2.614 + 0.112 * Math.cos((i * pi) / 5),
        0.313,
        0.074,
        0.084,
        0.066,
        col,
      );
    ball(x, 2.608, 0.342, 0.183, 0.213, 0.102, 0xe8c792);
    for (let s of [-1, 1]) ball(x + s * 0.034, 2.624, 0.391, 0.019, 0.019, 0.021, iron);
    ball(x, 2.58, 0.397, 0.054, 0.038, 0.039, 0x9b7751);
  }
  if (id === 6) {
    box(x, 2.614, 0.306, 0.227, 0.239, 0.069, cream);
    for (let s of [-1, 1]) box(x + s * 0.417, 2.658, 0.286, 0.438, 0.011, 0.012, 0x967759);
  }
  if (id === 7 && j === 3) {
    swag(x, 2.858, 0.331, 1.193, 0.185, col);
    for (let s of [-1, 1]) box(x + s * 0.574, 2.859, 0.332, 0.144, 0.146, 0.085, col, 'white', 0, 0, 0.775);
  }
}
function platform(b, j, y) {
  const dark = b.id === 5 ? 0x28252f : b.id === 7 ? 0x254239 : cast;
  const drop = j === 1;
  const sign = j === 2 ? -1 : 1;

  for (const z of [0.31, 1.418]) {
    box(0, y, z, 5.397, 0.119, 0.063, dark);
    box(0, y + 0.061, z, 5.426, 0.026, 0.116, dark);
  }
  // Light comes through the open bar-grating onto the glass below.
  for (let i = -28; i <= 28; i++) box(i * 0.096, y + 0.037, 0.846, 0.047, 0.034, 1.233, dark);
  for (let s of [-1, 1]) {
    for (let y1 of [0.162, 0.495, 1.032]) box(s * 2.678, y + y1, 0.884, 0.036, 0.035, 1.214, dark);
    for (let i = 0; i <= 8; i++) box(s * 2.681, y + 0.525, 0.313 + 0.14 * i, 0.027, 1.045, 0.032, dark);
    // A shallow bolted gusset at the eaves keeps the commercial band clear.
    const low = drop ? 0.229 : 0.969;
    line(s * 2.641, y - low, 0.127, s * 2.641, y, 1.39, 0.039, dark);
    line(s * 2.643, y - low + 0.037, 0.181, s * 2.643, y - low + 0.009, 0.356, 0.024, dark);
    box(s * 2.642, y - low + 0.01, 0.172, 0.127, 0.167, 0.11, dark);
  }
  for (const v of [0.2, 0.969, 1.037]) box(0, y + v, 1.458, 5.391, 0.037, 0.048, dark);
  for (let k = -20; k <= 20; k++) {
    box(k * 0.134, y + 0.515, 1.46, k % 5 ? 0.019 : 0.038, 1.06, 0.028, dark);
    if (k % 5 === 0 && b.id === 5) ring(k * 0.134, y + 0.611, 1.477, 0.12, 0.012, dark);
  }
  if (j < 3) {
    const climb = 1.734 * sign;
    for (let k = 1; k < 16; k++) {
      const q = k / 16;
      box(climb * (1 - 2 * q), y + q * 3.15 + 0.08, 0.892, 0.248, 0.037, 0.781, dark);
    }
    for (const z of [0.519, 1.239]) {
      line(climb, y, z, -climb, y + 3.15, z, 0.046, dark);
      line(climb, y + 0.904, z, -climb, y + 4.054, z, 0.019, dark);
      for (let k = 0; k <= 8; k++) {
        const x = climb * (1 - k * 0.25),
          h = y + (k * 3.15) / 8 + 0.901;
        line(x, h - 0.9, z, x, h, z, 0.014, dark);
      }
    }
  } else {
    for (let s of [-1, 1]) {
      box(2.313 + s * 0.241, y + 1.907, 0.636, 0.033, 3.95, 0.081, dark);
      line(2.313 + s * 0.241, y + 3.839, 0.634, 2.313 + s * 0.241, y + 3.839, -0.228, 0.023, dark);
    }
    for (let j = 0; j < 13; j++) box(2.31, y + 0.143 + 0.287 * j, 0.637, 0.51, 0.023, 0.056, dark);
  }
  if (drop) {
    // The drop ladder is counterweighted and stowed just over the awning.
    for (const s of [-1, 1]) box(-2.13 + s * 0.243, y + 0.683, 1.54, 0.038, 1.958, 0.073, dark);
    for (let k = 0; k < 7; k++) box(-2.13, y - 0.205 + 0.269 * k, 1.543, 0.509, 0.034, 0.042, dark);
    line(-1.88, y - 0.218, 1.532, -1.89, y + 1.341, 1.419, 0.012, iron);
  }
  if (b.id === 0 && j === 2) {
    for (let k = 0; k < 4; k++) {
      add('cap', -2.344 + k * 0.251, y + 0.174, 0.809, 0.205, 0.231, 0.209, 0xc26741, 'white', pi);
      const x = -2.344 + k * 0.251;
      line(x, y + 0.263, 0.808, x + 0.046, y + 0.839, 0.828, 0.01, 0x865d38);
      for (let k = 0; k < 6; k++)
        ball(
          x + 0.091 * Math.sin(k * 2),
          y + 0.32 + k * 0.078,
          0.768 + 0.061 * Math.cos(k),
          0.136,
          0.063,
          0.155,
          0x75743a,
        );
      ball(x + 0.067, y + 0.446, 0.682, 0.086, 0.084, 0.08, 0xb44a23);
    }
  }
  if (b.id === 3 && j === 2) {
    ring(-2.139, y + 0.441, 1.305, 0.365, 0.029, iron);
    ring(-2.139, y + 0.441, 1.303, 0.335, 0.011, cream);
    for (let k = 0; k < 13; k++)
      line(
        -2.139,
        y + 0.441,
        1.305,
        -2.139 + 0.336 * Math.cos(k * 0.487),
        y + 0.441 + 0.336 * Math.sin(k * 0.487),
        1.303,
        0.003,
        0xb7b2a3,
      );
  }
}
function cornice(b) {
  const { stone, cap, id } = b;
  function trim(y, h, d, c = cap, map = 'white') {
    box(0, y, d * 0.43, 9.994, h, d, c, map);
  }
  if (id === 6) {
    trim(13.345, 0.141, 0.336, stone);
    trim(13.625, 0.47, 0.341, 0xc7a780, 'tapestry');
    trim(13.917, 0.146, 0.483, stone);
    for (let s of [-1, 1]) {
      const x = s * 4.181;
      box(x, 14.04, 0.067, 0.555, 0.169, 0.53, stone);
      pole(x, 14.193, 0.067, 0.157, 0.231, stone);
      add('cap', x, 14.458, 0.081, 0.48, 0.383, 0.47, stone, 'white', pi);
      pole(x, 14.673, 0.081, 0.255, 0.068, stone);
      ball(x, 14.747, 0.08, 0.338, 0.134, 0.33, stone);
    }
    return;
  }
  if (id === 4 || id === 5) return;
  const z = [14.35, 13.934, 13.798, 14.579, 0, 0, 14, 14.194][id],
    tall = id === 0 || id === 3;
  trim(13.473, 0.194, 0.264, stone);
  const apron = z - 13.422;
  trim(13.368 + apron / 2, apron, 0.342);
  trim(z - 0.064, 0.141, 0.596);
  trim(z, 0.081, 0.768, cap);
  trim(z - 0.174, 0.077, 0.534);
  if (tall || id === 1 || id === 7) {
    const n = id === 0 ? 8 : id === 3 ? 14 : id === 7 ? 17 : 11;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 9.541;
      if ((tall || id === 7) && Math.abs(x) < (id === 7 ? 0.61 : 1.671)) continue;
      box(x, z - 0.422, 0.344, 0.217, 0.52, 0.236, cap);
      box(x, z - 0.246, 0.414, 0.299, 0.107, 0.398, cap);
      add('pole', x, z - 0.363, 0.479, 0.196, 0.245, 0.201, cap, 'white', 0, 0, pi / 2);
      box(x, z - 0.704, 0.322, 0.218, 0.107, 0.267, cap);
    }
    const N = tall ? 41 : 32;
    for (let k = 0; k < N; k++)
      box(-4.787 + (9.574 * k) / (N - 1), z - 0.13, 0.517, 0.111, 0.107, 0.164, cap);
  }
  if (tall) {
    box(0, z - 0.5, 0.389, 3.24, 0.49, 0.128, cap);
    for (let v of [-1, 1]) box(0, z - 0.5 + 0.213 * v, 0.46, 3.217, 0.029, 0.036, stone);
    plane(
      0,
      z - 0.5,
      0.461,
      2.977,
      0.298,
      cream,
      label('cornice' + id, b.name + '   •   ' + b.year, null, '#fff2cc', 'Georgia', 10),
      0,
      0,
      0,
      'sign',
    );
  } else if (id === 7) {
    const y = 13.853;
    add('pole', 0, y, 0.472, 0.814, 0.158, 0.811, stone, 'white', pi / 2);
    ring(0, y, 0.561, 0.351, 0.028, cap);
    for (let k = 0; k < 12; k++)
      box(
        0.279 * Math.cos((pi * k) / 6),
        y + 0.279 * Math.sin((pi * k) / 6),
        0.569,
        0.072,
        0.022,
        0.011,
        iron,
        'white',
        0,
        0,
        (pi * k) / 6,
      );
    for (const period of [3600, 43200])
      animateParts(
        0,
        y,
        0.585,
        (m, t) => hands(m, t, period),
        () => {
          const h = period === 3600 ? 0.248 : 0.163;
          box(0, y + h / 2, 0.585, 0.028, h, 0.022, iron);
        },
      );
  }
}

// Cut through each rafter bay rather than running the roof through a dormer.
// Common gable geometry is also useful for the angled cheek beneath the hood.
function pitched({ id, cap, stone }) {
  const { height, run, peak } = rake(id),
    federal = id === 4;
  const slope = (peak - height) / run,
    angle = Math.atan(slope);
  const slate = federal ? 0x46454b : 0xfde0da,
    map = federal ? 'stone' : 'fishScale';
  const copper = federal ? 0x293832 : water;
  function strip(x, w, start, end, lining = true) {
    const d = (start + end) / 2,
      len = (end - start) * Math.hypot(1, slope);
    box(x, height + d * slope, -d, w, 0.088, len, slate, map, 0, angle, 0, federal ? 'shingles' : 'lit');
    if (federal) slates(x, w, start, end);
    if (lining) box(x, height + d * slope - 0.093, -d, w, 0.07, len, 0xf3dcb9, 'white', 0, angle);
  }
  const half = 0.848,
    y = 2.959,
    d = (y - height) / slope;
  for (const [a, b] of gaps(id, 3, half)) strip((a + b) / 2, b - a, -0.061, run);
  if (!shapes.cheek) {
    const wall = new T.Shape();
    wall.moveTo(0, 0);
    wall.lineTo(0, 1);
    wall.lineTo(1, 1);
    wall.closePath();
    const gable = new T.Shape();
    gable.moveTo(-0.5, 0);
    gable.lineTo(0.5, 0);
    gable.lineTo(0, 1);
    gable.closePath();
    shapes.pediment = new T.ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    shapes.cheek = new T.ExtrudeGeometry(wall, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  }
  for (const x of baysFor(id, 3)) {
    strip(x, half * 2, d - 0.024, run);
    for (let s of [-1, 1]) {
      const u = x + half * s;
      add('cheek', u, height - 0.14, 0, d + 0.175, y - height + 0.16, 0.11, 0xfbeacc, 'white', 0, pi * 0.5);
      box(u - 0.083 * s, (height + y) / 2, 0.088, 0.24, y - height, 0.197, stone);
      box(u - 0.08 * s, (height + y) / 2, 0.208, 0.138, y - height, 0.067, cap);
      if (federal) {
        box(u - 0.08 * s, 1.461, 0.252, 0.043, 2.1, 0.022, 0xfff0d5);
        box(u - 0.108 * s, 2.581, 0.226, 0.272, 0.111, 0.129, cream);
      }
    }
    box(x, 2.746, 0.064, half * 2, 0.448, 0.148, stone);
    box(x, 2.942, -d * 0.5, 1.736, 0.129, d + 0.233, stone);
    box(x, 2.989, 0.148, 1.858, 0.136, 0.223, copper);
    for (let s of [-1, 1]) box(x + 0.863 * s, 2.986, -d * 0.5 + 0.162, 0.132, 0.13, d + 0.065, copper);
    if (federal) {
      add('pediment', x, 3.011, -d * 0.5 + 0.178, 1.779, 0.401, d + 0.201, stone);
      for (const s of [-1, 1]) {
        box(
          x + 0.464 * s,
          3.198,
          -d * 0.5 + 0.241,
          1.096,
          0.105,
          d + 0.183,
          copper,
          'white',
          0,
          0,
          -s * 0.438,
        );
        box(x + 0.451 * s, 3.141, 0.317, 0.995, 0.087, 0.053, cream, 'white', 0, 0, -s * 0.438);
      }
      box(x, 3.014, 0.294, 1.812, 0.077, 0.101, cream);
    } else {
      hood(x, 2.743, 0.915, 0.434, 0.328, copper);
      box(x, 2.666, 0.23, 1.612, 0.234, 0.168, copper);
      box(x, 2.981, 0.169, 1.189, 0.238, 0.236, copper);
      box(x, 3.092, 0.169, 0.799, 0.161, 0.217, copper);
      ball(x, 2.868, 0.342, 0.259, 0.259, 0.088, bronze);
    }
  }
  for (const s of [-1, 1]) box(0, height - 0.087 - s * 0.044, 0.218, 10, 0.08, 0.246 + s * 0.084, cap);
  box(0, peak, -run, 10, 0.113, 0.168, copper);
  const overlap = roofRun(id) - run;
  if (federal) {
    const rearAngle = Math.atan2(peak - 3.15, overlap);
    box(
      0,
      (peak + 3.15) * 0.5,
      -run - overlap * 0.5,
      10,
      0.106,
      Math.hypot(overlap, peak - 3.15),
      slate,
      map,
      0,
      -rearAngle,
    );
  } else {
    box(0, peak - 0.023, -run, 9.975, 0.227, 0.335, copper);
    box(0, peak - 0.131, -run, 9.962, 0.247, 0.194, cap);
    for (let i = -17; i <= 17; i++) {
      box(i * 0.278, peak + 0.306, -run, 0.026, 0.543, 0.024, iron);
      add('cap', i * 0.278, peak + 0.612, -run, 0.095, 0.114, 0.087, iron);
      if (i < 17) ring(i * 0.278 + 0.139, peak + 0.33, -run, 0.119, 0.013, iron);
    }
    box(0, peak + 0.475, -run, 9.797, 0.021, 0.029, iron);
  }
}
export function facade(id) {
  const b = row[id],
    run = roofRun(id);
  box(0, 4.048, 0.091, 9.996, 0.149, 0.244, b.cap);
  box(0, 4.112, 0.159, 9.992, 0.052, 0.298, b.stone);
  for (let j = 1; j < 4; j++) {
    group(0, floors[j], 0, 0, () => {
      wallFront(b, j);
      baysFor(id, j).forEach((x, k) => lintel(b, j, k, x));
      if (j === 3 && run) pitched(b);
    });
    if ([0, 3, 5, 7].includes(id)) platform(b, j, floors[j] + 0.24);
  }
  const x = (id === 2 || id === 5 || id === 6 ? -1 : 1) * 4.816;
  const h = run ? floors[3] + rake(id).height : 13.38;
  const metal = id === 1 ? bronze : id === 4 ? water : iron;
  pole(x, h * 0.5, 0.247, 0.064, h, metal);
  for (let y = 0.36; y < h; y += 1.89) {
    pole(x, y, 0.247, 0.077, 0.073, metal);
    box(x, y, 0.173, 0.181, 0.084, 0.119, metal);
  }
  line(x, 0.259, 0.244, x, 0.077, 0.379, 0.066, metal);
  if (id === 7) skylightCut(roof - 0.064, 0.128, 0x58514b, 'stone');
  else box(0, roof - 0.064, -4 - run * 0.5, 10, 0.128, 8 - run, 0x58514b, 'stone', 0, 0, 0, 'tar');
  group(0, roof, 0, 0, () => {
    headhouse(id);
    rooftopWorks(id);
  });
  backyard(id);
  cornice(b);
  returns(b);
}
