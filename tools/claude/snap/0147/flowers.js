import * as T from 'three';
import { add, ball, group, line, pick, rand, shapes, pi } from './render.js';
// Sweep a curved, folded petal from the centre of a disk. The same surface
// with a sharper tip and a lower spine makes the leaves on the stem.
function blade(leaf) {
  const p = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= 6; j++)
    for (let i = -1; i <= 1; i++) {
      const t = j / 6,
        w = Math.pow(Math.sin(Math.pow(t, leaf ? 0.88 : 1.46) * pi), leaf ? 0.76 : 0.52);
      p.push(0.5 * i * (0.045 + w), t * (leaf ? 1 - 1.32 * t : 0.1 + 0.54 * t) + i * i * w * 0.19, t);
      uv.push(i * 0.5 + 0.5, t);
      const k = p.length / 3 - 1;
      if (i > -1 && j > 0) ix.push(k - 4, k - 1, k, k - 4, k, k - 3);
    }
  const g = new T.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
const varieties = [
  [[0xffc03b, 0xff9625, 0xffdb57], 0x5c3113, 13, 0.075, 16],
  [[0xe8322e, 0xee4752, 0xfc8671], 0x681b18, 17, 0.058, 23],
  [[0xffeec7, 0xfff4e3, 0xffdedb], 0xd87912, 21, 0.044, 12],
  [[0xcc448d, 0xfe8c94, 0xfbaa91], 0xfd8524, 19, 0.061, 16],
  [[0xf89323, 0xf16c1f, 0xffb945], 0x89291a, 14, 0.069, 17],
];
export function bouquet(i) {
  shapes.petal ??= blade(false);
  shapes.spear ??= blade(true);
  const [colors, center, count, radius, petals] = varieties[i % 5];
  for (let j = 0; j < count; j++) {
    const a = j * 2.39996 + i,
      b = Math.sqrt(j / count);
    const x = Math.sin(a) * b * 0.252,
      z = Math.cos(a) * b * 0.252,
      y = 1.016 - 0.257 * b * b + rand(-0.062, 0.074) + 0.069 * Math.cos(i * 4.88);
    const leaf = pick([0x436525, 0x637536, 0x627529, 0x3b541d, 0x314a2d]);
    line(x * 0.455, 0.418, z * 0.455, x, y, z, 0.004, leaf, 'twig');
    for (let k = 0; k < 5; k++) {
      const t = rand(0.034, 0.89),
        q = 0.455 + t * 0.545;
      add(
        'spear',
        x * q,
        0.42 + (y - 0.42) * t,
        z * q,
        rand(0.04, 0.092),
        0.102,
        rand(0.084, 0.19),
        leaf,
        'white',
        rand(-0.89, 0.388),
        a + 2.4 * k,
        rand(-0.51, 0.51),
        'petal',
      );
    }
    const r = rand(0.73, 1.15) * radius;
    group(x, y, z, a, () => {
      const tilt = 0.23 + b * 1.08 + rand(-0.23, 0.23),
        mat = new T.Matrix4().makeRotationX(tilt),
        angles = new T.Euler();
      for (let n = 0; n < petals; n++) {
        const layer = n % 2;
        const orient = new T.Matrix4().makeRotationY((n * 2 * pi) / petals);
        orient.multiply(new T.Matrix4().makeRotationX(0.17 - layer * 0.39 + rand(-0.165, 0.119)));
        angles.setFromRotationMatrix(orient.premultiply(mat), 'YXZ');
        add(
          'petal',
          0,
          0,
          0,
          r * (0.565 - layer * 0.084),
          r * 0.47,
          r * (1.13 - layer * 0.23),
          pick(colors),
          'white',
          angles.x,
          angles.y,
          angles.z,
          'petal',
        );
      }
      let d = r * (i % 5 === 0 ? 0.728 : 0.52);
      add('ball', 0, 0, 0, d, d * 0.62, d, center, 'white', tilt);
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4,
          t = 0.39 * Math.sqrt(k / 9),
          y = 0.275,
          z = t * Math.cos(a);
        add(
          'pebble',
          t * d * Math.sin(a),
          d * (y * Math.cos(tilt) - z * Math.sin(tilt)),
          d * (z * Math.cos(tilt) + y * Math.sin(tilt)),
          d * 0.154,
          d * 0.168,
          d * 0.154,
          k % 2 ? 0xe48d2a : center,
        );
      }
    });
  }
}
