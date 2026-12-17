import { box, plane, wall, pole, ring, ball, line, group, pi, canvas, textures } from './render.js';

// Pressed steel panels with a folded lap, not a colour printed over the
// entire room. One relief plate repeats across the ceiling at 24 inches.
function tin(crest) {
  const key = crest ? 'saloonTin' : 'oldTin';
  if (textures[key]) return key;
  canvas(
    key,
    384,
    384,
    (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.fillStyle = crest ? '#e6c6a3' : '#f6ead5';
      c.fillRect(-192, -192, 384, 384);
      function emboss(path) {
        c.beginPath();
        path();
        c.lineWidth = 8;
        c.strokeStyle = '#5d453388';
        c.stroke();
        c.translate(-3, -3);
        c.lineWidth = 5;
        c.strokeStyle = '#fffce5';
        c.stroke();
        c.translate(3, 3);
      }
      for (const r of [162, 181, 191]) emboss(() => c.roundRect(-r, -r, 2 * r, 2 * r, 3));
      for (let j = 0; j < 4; j++) {
        c.save();
        c.translate(119, 119);
        emboss(() => c.arc(0, 0, 37, pi, pi * 3));
        c.restore();
        c.rotate(pi * 0.5);
      }
      for (const r of [47, 57, 144, 151]) emboss(() => c.arc(0, 0, r, 0, pi * 2));
      for (let i = 0; i < (crest ? 8 : 12); i++) {
        emboss(() => c.ellipse(99, 0, 36, crest ? 22 : 14, crest ? 0.14 : 0, 0, pi * 2));
        emboss(() => c.ellipse(25, 0, 17, 5, 0, 0, pi * 2));
        c.rotate((2 * pi) / (crest ? 8 : 12));
      }
    },
    true,
    92000,
  );
  return key;
}
const cream = 0xf7e3bd,
  pine = 0x1f3934,
  oak = 0x936045,
  bronze = 0xb9854c;
function ceiling(id) {
  if (id === 0 || id === 3) {
    plane(0, 3.823, -3.997, 9.796, 7.897, 0xfff2de, tin(id === 3), 0, pi / 2);
    for (let j = -7; j <= 7; j++)
      for (let k = 0; k < 12; k++)
        pole(j * 0.61, 3.809, -0.613 - 0.61 * k, 0.069, 0.026, id === 0 ? cream : 0xb68656);
    for (let h of [3.698, 3.772]) for (let s of [-1, 1]) box(s * 4.78, h, -4, 0.151, 0.089, 7.818, cream);
  } else if (id === 1) {
    for (let i = -38; i <= 38; i++) {
      box(i * 0.127, 3.797, -4, 0.124, 0.047, 7.831, i % 8 === 0 ? 0x90b9b6 : 0xd5dfcb);
      box(i * 0.127 + 0.047, 3.772, -4, 0.007, 0.016, 7.819, 0xafcabf);
    }
    for (let i = 0; i < 4; i++) box(0, 3.744, -0.488 - 2.328 * i, 9.782, 0.079, 0.166, cream);
  } else if (id === 4) {
    for (let j = -7; j <= 7; j++) {
      let x = j * 0.646;
      box(x, 3.678, -4, 0.153, 0.292, 7.935, oak, 'wood');
      for (let k of [-0.389, -7.736]) {
        box(x, 3.573, k, 0.169, 0.057, 0.234, 0x312e25);
        for (let n of [-1, 1]) box(x + n * 0.079, 3.671, k, 0.028, 0.231, 0.249, 0x332b20);
      }
    }
    box(0, 3.438, -4.913, 9.775, 0.166, 0.289, 0x714b37, 'wood');
    for (let z of [-1.131, -1.219]) line(-4.747, 3.421, z, 4.848, 3.421, z, 0.031, 0xb5734f);
    for (let i = -3; i <= 3; i++)
      for (let z of [-1.131, -1.219]) line(i * 1.293, 3.621, z, i * 1.293, 3.433, z, 0.01, 0x423e38);
  } else if (id === 5) {
    // Upholstery runs up the side walls to a shallow Deco ziggurat.
    for (let i = 0; i < 4; i++) {
      const x = 4.651 - 0.219 * i,
        y = 3.35 + 0.118 * i;
      for (let s of [-1, 1]) {
        box(x * s, y, -4, 0.471, 0.171, 7.892, 0x382f40);
        box((x - 0.19) * s, y - 0.087, -4, 0.033, 0.028, 7.781, bronze);
        box(0, y, -3.997 + s * (3.588 - 0.215 * i), x * 2, 0.171, 0.52, 0x392b39);
      }
    }
    box(0, 3.793, -4, 7.971, 0.067, 5.911, 0x452f42);
    for (let i = 0; i < 4; i++) ring(0, 3.737, -4, 0.9 + i * 0.147, 0.021, bronze, pi / 2);
  } else if (id === 6) {
    for (let i = -2; i <= 2; i++) {
      box(i * 2, 3.746, -4, 0.171, 0.156, 7.87, 0x52442e);
      for (let j = 0; j < 4; j++) box(i * 2, 3.742, -0.855 - j * 2, 1.927, 0.155, 0.137, 0x52442e);
    }
  } else {
    // An old gas chandelier point survives between the jeweller's spotlights.
    for (let j = 0; j < 5; j++) ring(0.433, 3.763, -4.16, 0.386 + 0.068 * j, 0.036, cream, pi / 2);
    for (let i = 0; i < 16; i++)
      group(0.433, 3.77, -4.16, (pi * i) / 8, () => {
        ball(0.821, 0, 0, 0.321, 0.096, 0.146, cream);
        ball(0.559, -0.042, 0, 0.093, 0.087, 0.099, bronze);
      });
    pole(0.433, 3.733, -4.16, 0.399, 0.174, cream);
    for (let z of [-0.218, -0.291, -7.576, -7.632]) box(0, 3.761, z, 9.751, 0.131, 0.086, cream);
  }
}

export function shopPlaster(id, accent) {
  const finish = ['fieldRed', 'white', null, 'lime', 'flemish', 'white', 'white', 'lime'][id];
  const surface = [0xe5bca8, 0x98c7c4, 0, 0xfff5d7, 0xf1bca5, 0x582f3d, 0xe8c99b, 0xe9d9bf][id];
  for (let s of [-1, 1]) {
    wall(s * 4.939, 1.98, -3.95, 0.118, 3.96, 7.95, surface, finish);
    const h = [0.38, 0.86, 0, 1.097, 1.253, 1.031, 0.624, 1.134][id];
    box(s * 4.842, h / 2, -3.995, 0.061, h, 7.84, accent);
    for (let y of [0.077, h]) box(s * 4.809, y, -4, 0.123, 0.088, 7.852, id === 1 ? cream : oak, 'wood');
    if (id === 4 || id === 7 || id === 5)
      for (let i = 0; i < 20; i++) {
        box(s * 4.804, h / 2, -0.248 - i * 0.389, 0.038, h - 0.161, 0.027, id === 5 ? bronze : oak, 'wood');
      }
    if (id === 3) {
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 24; i++) {
          box(
            s * 4.794,
            0.116 + j * 0.168,
            -0.303 - 0.318 * i,
            0.038,
            0.164,
            0.315,
            j === 4 ? pine : j === 3 ? 0xa83922 : 0xf3e7c8,
          );
        }
    }
    if (id === 5)
      for (let i = 0; i < 23; i++) {
        const z = -0.34 - 0.329 * i;
        box(s * 4.863, 2.186, z, 0.038, 2.156, 0.305, 0x532733);
        for (let k = 0; k < 6; k++)
          box(s * 4.826, 1.237 + k * 0.362, z, 0.035, 0.084, 0.084, 0xb88344, 'white', 0, 0.785);
      }
  }
  ceiling(id);
}
