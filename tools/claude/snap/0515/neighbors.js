import { box, add, group, plane, pi, canvas, textures, line } from './render.js';
import { label } from './block.js';

// The fronts visible down Perry and Charles have very little screen area.
// Share the silhouette of a riser or a mitred hood all the way down the row.
const iron = 0x302e2e,
  walnut = 0x523026,
  stone = 0xceaf86,
  shale = 0x594e45;
function trim(x, y, z, w, h, d, color, rx = 0, rz = 0) {
  box(x, y, z, w, h, d, color, 'white', 0, rx, rz, 'ledge');
}
function stile(x, y, z, w, h, color) {
  trim(x, y, z, w, h, w, color);
}
function crown(x, y, z, w, paint) {
  for (let i = -2; i <= 2; i++)
    trim(x + i * w * 0.193, y + 0.12 - 0.03 * i * i, z, 0.214 * w, 0.141, 0.259, paint, 0, -i * 0.127);
}
function entrance(x, y, paint, tall) {
  trim(x, y + 1.27, 0.038, 1.433, 2.67, 0.127, iron);
  for (const s of [-1, 1]) {
    trim(x + s * 0.316, y + 1.047, 0.121, 0.622, 2.094, 0.112, walnut);
    for (const a of [0.463, 1.437])
      trim(x + s * 0.316, y + a, 0.187, 0.423, a > 1 ? 1.09 : 0.594, 0.06, 0x371e1c);
    trim(x + s * 0.127, y + 1.132, 0.209, 0.076, 0.223, 0.075, 0xe3b463);
    trim(x + s * 0.752, y + 1.224, 0.163, 0.157, 2.642, 0.277, paint);
    trim(x + s * 0.771, y + 2.426, 0.242, 0.266, 0.218, 0.412, paint);
    trim(x + s * 0.788, y + 0.109, 0.226, 0.285, 0.218, 0.375, paint);
  }
  crown(x, y + 2.606, 0.197, 1.891, paint);
  trim(x, y + 2.296, 0.11, 0.085, 0.17, 0.103, 0xffd875);
  // Cast iron railings descend with the stairs. The bottom newels are
  // much heavier than the intermediate turned spindles.
  const n = tall ? 9 : 7,
    d = 0.244;
  for (let i = 0; i < n; i++) {
    const h = y * (1 - i / n);
    trim(x, h / 2 - 0.01, 0.153 + d * i, 1.868, h + 0.02, d + 0.009, paint);
    trim(x, h - 0.024, 0.167 + d * i, 1.958, 0.049, d + 0.054, stone);
    for (let j of [-1, 1])
      stile(x + 0.905 * j, h + 0.393, 0.113 + d * i, i === n - 1 ? 0.096 : 0.044, 0.84, iron);
  }
  for (let j of [-1, 1]) {
    const X = x + j * 0.904;
    trim(
      X,
      y * 0.5 + 0.817,
      0.113 + d * n * 0.5,
      0.096,
      0.087,
      Math.hypot(n * d, y),
      iron,
      Math.atan2(y, n * d),
    );
    stile(X, 0.455, 0.113 + d * n, 0.162, 0.916, iron);
    add('pebble', X, 0.993, 0.113 + d * n, 0.231, 0.259, 0.231, iron, 'white', 0, 0, 0, 'ledge');
  }
}

const stock = [
  [0x945444, 0xcd996a, 0x4a3f36],
  [0xae7960, 0xbb8a70, 0x5b4137],
  [0xd2aa86, 0xf5e2c7, 0x60645d],
  [0x8f4a36, 0xe3c8ad, 0x3d3a38],
  [0xdeb993, 0xefd1a9, 0xc79f89],
  [0x8d594a, 0xa9806b, 0x654e47],
];
function rowhouse(key, corner) {
  const [wall, paint, cornice] = stock[key % stock.length],
    stories = key % 3 === 1 ? 4 : 3;
  const y = key % 3 ? 1.655 : 1.253,
    h = y + stories * 3.152 + 0.136;
  const flip = key % 5 === 2 ? -1 : 1;
  box(0, h * 0.5 - 0.036, -5.449, 6.921, h + 0.073, 10.92, wall, key % 3 === 1 ? 'ashlar' : 'fieldRed');
  trim(0, h + 0.029, -5.497, 7.032, 0.32, 11.319, cornice);
  trim(0, h - 0.166, 0.208, 6.939, 0.114, 0.524, iron);
  trim(0, h + 0.286, 0.13, 7.046, 0.138, 0.587, paint);
  trim(0, y * 0.5, 0.067, 6.933, y, 0.137, paint);
  trim(0, y + 0.024, 0.143, 6.925, 0.143, 0.172, paint);
  for (let k = -4; k <= 4; k++) trim(k * 0.783, h - 0.322, 0.167, 0.148, 0.349, 0.301, cornice);
  for (let s of [-1, 1]) stile(2.995, h + 0.731, -6.73 + s * 0.25, 0.465, 1.521, wall);
  for (let k = 0; k < stories; k++) {
    const v = y + 1.433 + k * 3.152;
    for (let i = -1; i <= 1; i++) {
      const x = i * 2.18 * flip;
      if (!k && i === -1) {
        entrance(x, y, paint, y > 1.5);
        continue;
      }
      const lit = (i + 3 * k + key * 2) % 8 === 0,
        glass = lit ? 0xe4ac64 : i + k === 0 ? 0x475063 : 0x454249;
      trim(x, v, 0.043, 1.237, 1.948, 0.072, iron);
      trim(x, v, 0.089, 1.066, 1.789, 0.032, glass);
      trim(x, v - 0.136, 0.119, 1.139, 0.07, 0.061, iron);
      trim(x, v - 1.006, 0.131, 1.404, 0.14, 0.284, paint);
      if (k === 0 || key % 3 === 1) crown(x, v + 0.995, 0.119, 1.465, paint);
      else trim(x, v + 1.005, 0.116, 1.416, 0.16, 0.195, paint);
      if ((i + key + k) % 5 === 0) trim(x, v - 0.667, 0.235, 0.834, 0.446, 0.501, 0xb8ac94);
      if (k === 0) trim(x, y * 0.59, 0.166, 1.22, 0.718, 0.059, iron);
    }
  }
  // The basement areaway runs up to (but not across) the treads.
  for (let j = 0; j < 19; j++)
    stile((-0.996 + j * 0.236) * flip, 0.459, 2.192, j % 6 === 0 ? 0.085 : 0.035, 0.956, iron);
  for (let h of [0.092, 0.811]) trim(1.094 * flip, h, 2.192, 4.33, 0.065, 0.067, iron);
  if (corner) {
    // A set-back return faces the back gardens across the alley.
    group(3.463 * corner, 0, -5.5, corner * pi * 0.5, () => {
      for (let u of [-3.212, 0.1, 3.19])
        for (let k = 0; k < stories; k++) {
          const v = y + 1.43 + k * 3.152;
          trim(u, v, 0, 0.941, 1.863, 0.118, 0x453d38);
          trim(u, v - 0.934, 0.082, 1.067, 0.149, 0.173, paint);
          trim(u, v + 0.96, 0.067, 1.067, 0.124, 0.162, paint);
          trim(u, v, 0.103, 0.941, 0.056, 0.084, cornice);
        }
    });
  }
}

// A forked branch with individual leaves, drawn once and fanned out in
// small whorls. This is only used across the intersections, never at hand.
function boughArt() {
  if (textures.bough) return;
  canvas('bough', 256, 256, (c) => {
    let state = 13;
    const r = () => (state = (Math.imul(1103515245, state) + 12345) >>> 0) / 4294967296;
    function fork(x, y, angle, span, i) {
      const X = x + span * Math.cos(angle),
        Y = y + span * Math.sin(angle);
      c.lineWidth = i + 0.52;
      c.strokeStyle = '#684732';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.stroke();
      if (i)
        for (let s of [-1, 0, 1])
          fork(X, Y, angle + s * (0.413 + r() * 0.63), span * (0.515 + r() * 0.323), i - 1);
      else
        for (let k = 0; k < 13; k++) {
          const a = 211 + r() * 44,
            b = 109 + r() * 114;
          c.fillStyle = 'rgb(' + a + ',' + b + ',104)';
          c.beginPath();
          c.ellipse(X + r() * 29 - 14, Y + r() * 25 - 11, 2 + r() * 4.4, 1 + r() * 2.2, pi * r(), 0, 2 * pi);
          c.fill();
        }
    }
    for (let i = -1; i <= 1; i++) fork(128, 254, -pi / 2 + i * 0.357, 65, 4);
  });
}
function tree(X, Z, n, setback) {
  const bark = 0x443428,
    k = n % 5;
  stile(X, 1.31, Z, 0.235, 2.657, bark);
  for (let j = 0; j < 9; j++) {
    const a = j * 2.399 + n,
      s = Math.sin(a),
      c = Math.cos(a);
    const x = X + (1.645 - j * 0.12) * s,
      z = Z + (1.64 - j * 0.12) * c + setback,
      h = 4.241 + j * 0.348 + k * 0.178;
    line(X, 2.135 + j * 0.059, Z, x, h, z, 0.115 - j * 0.005, bark, 'twig');
    for (let i = 0; i < 4; i++) {
      const b = a + i * 1.58;
      plane(
        x + 0.571 * Math.sin(b),
        h + 0.827,
        z + 0.571 * Math.cos(b),
        2.536,
        2.654,
        [0xd96112, 0xfed641, 0xd69a33, 0xbee063, 0xffab29][k],
        'bough',
        b,
        0.416,
        -0.12,
        'leaf',
      );
    }
  }
}
function court() {
  // 121 Charles. The white clapboards and a bank of glazed porch windows
  // are almost hidden behind the ivy and the locked gate.
  trim(0, 2.823, -3.272, 7.02, 5.699, 6.57, 0xf7f4e7);
  for (let j = 0; j < 24; j++) trim(0, 0.16 + j * 0.231, 0.038, 7.029, 0.027, 0.055, 0xb9b7ae);
  for (let x of [-2.4, 0.67, 2.17]) {
    trim(x, 4.111, 0.13, 0.971, 1.53, 0.127, 0x2e4549);
    trim(x, 4.067, 0.21, 0.981, 0.049, 0.052, 0xbac3b6);
  }
  trim(1.4, 1.302, 1.263, 4.433, 2.686, 2.685, 0xeae8db);
  trim(1.4, 2.715, 1.28, 4.787, 0.141, 2.832, iron);
  for (let j = 0; j < 4; j++) {
    const x = -0.259 + j * 1.113;
    trim(x, 1.414, 2.657, 0.841, 1.677, 0.056, 0x324246);
    trim(x, 1.449, 2.693, 0.839, 0.066, 0.034, 0xdacbac);
  }
  trim(-2.069, 5.73, -1.218, 0.729, 1.261, 0.911, 0x774d39);
  for (let i = 0; i <= 14; i++) stile(-1.791 + 0.239 * i, 1.13, 5.823, 0.048, 2.261, iron);
  for (let y of [0.247, 2.054]) trim(-0.085, y, 5.823, 3.42, 0.078, 0.091, iron);
  for (let s of [-1, 1]) {
    trim(s * 6.865, 1, 5.875, 10.09, 2.24, 0.53, 0x88604c);
    for (let j = 0; j < 9; j++)
      plane(
        s * (2.513 + j),
        1.56,
        6.246,
        2.264,
        3.377,
        0x569950,
        'bough',
        0.16 * j - 0.638,
        -0.158,
        pi,
        'leaf',
      );
  }
}
export function neighbors(center, lane) {
  boughArt();
  const hint = lane < 0 ? 2 : 0;
  for (const side of [-1, 1]) {
    const x = () => center + side * 52.473;
    trim(x(), -0.246, lane + Math.sign(lane) * 15.1, 7.236, 0.195, 29.28, shale);
    trim(center + side * 59.951, -0.089, lane, 7.89, 0.143, 23.72, stone);
    for (let j of [-1, 1]) {
      const key = 11 + 3 * side + 5 * j + hint;
      for (let k = 0; k < 3; k++) {
        group(center + side * (31.491 + k * 6.933), 0, lane + j * 7.645, j > 0 ? pi : 0, () =>
          rowhouse(key + k, k ? 0 : j * side),
        );
      }
      // Trim the canopies back from the corner buildings. Shoots reach
      // as far as 3.6 m from the trunk, including the spread of each spray.
      for (const d of [17.284 + j * 1.713, 30.37 - j, 42.184 + j])
        tree(center + d * side, lane + j * 4.218, key + Math.ceil(d), -j * (d < 24 ? 3.28 : 1.84));
      if (j !== Math.sign(lane)) continue;
      trim(center + side * 25.773, 0.841, lane + j * 7.542, 4.664, 1.811, 0.221, 0x604030);
      for (let i = 0; i < 12; i++)
        plane(
          center + side * (23.38 + i * 0.414),
          1.258,
          lane + j * 7.246,
          1.338,
          2.261,
          0x82a54d,
          'bough',
          0.14 * i,
          -0.19,
          pi,
          'leaf',
        );
    }
    if (lane > 0 && side < 0) group(center - 63.612, 0, lane, pi / 2, court);
    else {
      box(
        center + side * 64.28,
        6.686,
        lane,
        14.421,
        13.57,
        19.5,
        stock[hint + side + 1][0],
        'white',
        0,
        0,
        0,
        'city',
      );
      trim(center + side * 64.28, 13.61, lane, 14.927, 0.488, 19.97, iron);
    }
  }
}

export function whiteHorse(edge, z) {
  group(edge, 0, z, pi / 2, () => {
    trim(0, 1.529, -0.783, 10.603, 3.209, 1.763, 0x293d35);
    for (let j = -3; j <= 3; j++) {
      trim(j * 1.46, 1.438, 0.165, 1.228, 1.693, 0.138, 0xc49153);
      stile(j * 1.46, 1.438, 0.289, 0.097, 1.71, iron);
    }
    trim(0, 2.84, 0.352, 10.813, 0.624, 0.421, 0x184539);
    plane(
      0,
      2.841,
      0.567,
      10.243,
      0.584,
      0xf7f1cc,
      label('tavern', 'WHITE   HORSE   TAVERN', '#184539', 0xfff1b6, 'Georgia', 16),
      0,
      0,
      0,
      'sign',
    );
    trim(4.021, 4.714, 1.242, 0.126, 2.41, 2.479, 0x163e34);
    plane(
      3.946,
      4.721,
      1.237,
      2.359,
      2.236,
      0xffffe9,
      label('horse', 'WHITE|HORSE|TAVERN', '#173e34', 0xffe09d, 'Georgia', 1.06),
      -pi / 2,
      0,
      0,
      'sign',
    );
  });
}
