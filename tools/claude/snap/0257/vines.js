import * as T from 'three';
import { add, group, line, shapes, canvas, textures, pi, box, ball, pole, wall, solid } from './render.js';
import { variation } from './street-trees.js';

const veinMap = 'cuticle';
function foliage() {
  if (textures[veinMap]) return;
  canvas(veinMap, 128, 256, (c, w, h) => {
    const r = variation(941);
    const g = c.createLinearGradient(0, 0, w, h * 0.03);
    for (const [t, col] of [
      [0, '#b1b281'],
      [0.331, '#d2cda7'],
      [0.497, '#ece2cf'],
      [0.52, '#bebb9b'],
      [1, '#fff6ce'],
    ])
      g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 420; j++) {
      c.fillStyle = j % 5 ? '#59472913' : '#41352224';
      c.beginPath();
      c.ellipse(r(0, w), r(0, h), r(0, 5), r(0, 2), r(0, pi), 0, 2 * pi);
      c.fill();
    }
    c.strokeStyle = '#eff5b3cc';
    c.lineWidth = 1.7;
    for (let i = 0; i < 10; i++)
      for (const s of [-1, 1]) {
        const y = h - 27 * i;
        c.beginPath();
        c.moveTo(64, y);
        c.bezierCurveTo(64 + s * 22, y - 12, 64 + s * 51, y - 28, 64 + s * 72, y - 75);
        c.stroke();
        c.strokeStyle = '#fbf8bb70';
      }
    c.fillStyle = '#f3ebc4d6';
    c.fillRect(62, 0, 4, h);
  });
  for (const name of ['cordate', 'lanceolate', 'figLeaf']) {
    const vertices = [],
      uv = [],
      ix = [];
    const lobes = [0.1, 0.59, 0.95, 0.53, 0.886, 0.967, 0.532, 0.4, 0.47, 0.322, 0.241, 0.11, 0.004];
    for (let j = 0; j <= 12; j++)
      for (let i = -1; i <= 1; i++) {
        const t = j / 12,
          w =
            name === 'figLeaf'
              ? lobes[j]
              : Math.pow(
                  Math.sin(t ** (name === 'cordate' ? 0.676 : 1.1) * pi),
                  name === 'cordate' ? 0.67 : 0.86,
                );
        const s = i * i;
        vertices.push(
          0.5 * i * (w + 0.004),
          t * (1 - 1.462 * t) + s * w * 0.143 + 0.072 * i * Math.sin(t * 6),
          t - (name === 'cordate' ? s * w * 0.266 * (1 - t) : 0.052 * s * w),
        );
        uv.push(i * 0.5 + 0.5, t);
        let k = vertices.length / 3 - 1;
        if (j && i !== -1) ix.push(k - 4, k - 1, k, k - 4, k, k - 3);
      }
    const g = (shapes[name] = new T.BufferGeometry());
    g.setIndex(ix);
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
  }
}
// Botanic dimensions are in metres. Local Z points from petiole to tip.
export function blade(x, y, z, len, wide, yaw, tilt, color, kind = 'cordate', twist = 0) {
  foliage();
  add(kind, x, y, z, wide, len * 0.465, len, color, veinMap, tilt, yaw, twist, 'sprig');
}
const greens = [0x679b45, 0x306640, 0x516f2e, 0x8b9c3a, 0x506522, 0x254b2f];
const autumn = [0xaf281c, 0xc35b27, 0x7e2c1b, 0xce8429, 0xeabb35, 0x8c4730, 0x68422c];
// Ivy is trained over brick in the gardens. Older stems at the top go
// through wine red before they dry and drop.
export function creeper(x, y, z, l, seed, fall = false) {
  const r = variation(seed);
  const palette = fall ? autumn : greens;
  for (let i = 0; i < 6; i++) {
    const lean = r(-0.392, 0.392),
      h = r(0.39, 1.047) * l;
    let a = x,
      b = y,
      c = z;
    const count = Math.ceil(h / 0.107);
    for (let j = 0; j < count; j++) {
      const u = x + lean * (j + 1) * 0.155 + 0.16 * Math.sin(0.421 * j + i),
        v = y + ((j + 1) * h) / count,
        q = z + r(0.01, 0.112);
      line(a, b, c, u, v, q, 0.0115 - (0.007 * j) / count, 0x493224, 'twig');
      const k = 2 + (j > 5 ? 1 : 0);
      for (let t = 0; t < k; t++) {
        const tx = r(0.076, 0.198);
        blade(
          u,
          v,
          q,
          tx,
          tx * 1.028,
          (t - 1) * 0.942 + r(-0.47, 0.47),
          r(0.137, 1.584),
          palette[Math.floor(r(0, palette.length))],
          'cordate',
          r(-0.569, 0.569),
        );
      }
      a = u;
      b = v;
      c = q;
    }
  }
}
export function fern(x, y, z, h, seed, dry = false) {
  const r = variation(seed);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + r(-0.17, 0.16),
      s = Math.sin(a),
      c = Math.cos(a);
    const len = h * r(0.39, 1),
      height = h * r(0.43, 1);
    let X = x,
      Y = y,
      Z = z;
    for (let j = 1; j <= 9; j++) {
      const t = j / 9,
        v = t * len;
      const u = x + v * s,
        b = y + height * (2 * t - 1.584 * t * t),
        q = z + v * c;
      line(X, Y, Z, u, b, q, 0.0042 * h, dry ? 0x9d7531 : 0x799438, 'twig');
      const size = (0.135 - 0.077 * t + 0.145 * Math.sin(t * pi)) * len;
      for (let k of [-1, 1])
        blade(
          u,
          b,
          q,
          size,
          size * 0.277,
          a + k * 0.882,
          0.82 * t - 0.501,
          dry ? 0xb59331 : greens[(i + j) % 6],
          'lanceolate',
          k * 0.127,
        );
      X = u;
      Y = b;
      Z = q;
    }
  }
}
export function potPlant(x, y, z, r, h, n, wallColor = 0xaa5133) {
  const rng = variation(n);
  const base = r * 1.573;
  add('cap', x, y + 0.5 * base, z, 1.942 * r, base, 1.942 * r, wallColor, 'stone', pi);
  pole(x, y + base * 0.903, z, 1.029 * r, base * 0.139, wallColor, 'stone');
  pole(x, y + base, z, r * 0.858, 0.04 * r, 0x342a1e, 'stone');
  solid(x, y + base * 0.5, z, r * 1.733, base, r * 1.733);
  for (let j = 0; j < 7; j++) {
    const t = rng(0.463, 1) * h;
    const X = x + rng(-1.4, 1.4) * r,
      Z = z + rng(-1.42, 1.42) * r;
    line(x, y + base, z, X, y + base + t, Z, 0.038 * r, 0x434d1a, 'twig');
    for (let k = 0; k < 9; k++) {
      const q = 0.332 + (0.668 * k) / 8;
      const len = h * rng(0.178, 0.433);
      blade(
        x + (X - x) * q,
        y + base + q * t,
        z + (Z - z) * q,
        len,
        len * (n % 2 ? 0.562 : 0.769),
        2.399 * k + j,
        rng(-1.13, 0.221),
        greens[(j + k) % 6],
        n % 2 ? 'lanceolate' : 'cordate',
        rng(-0.36, 0.36),
      );
    }
  }
}
