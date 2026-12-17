import * as T from 'three';
import { shapes, add, pi, line } from './render.js';
import { drop, cushions, scuppers } from './bitumen.js';
import { variation } from './street-trees.js';
const { sin, cos, sqrt } = Math;
// Each tuft grows around the same dome used for footing. One shared
// mesh carries the branches. V gives leaf age, from base to silver tip.
function cushion() {
  const shape = (shapes.silverMoss = new T.BufferGeometry());
  const r = variation(2151);
  const p = [],
    indices = [],
    uv = [],
    normals = [];
  const crown = (a, h, t = 1, v = h * 0.54) => {
    const f = sqrt(Math.max(0.0, 1 - h * h));
    const x = cos(a) * f,
      z = sin(a) * f;
    p.push(x * t, h * t, z * t);
    uv.push(a, v);
    normals.push(x, h, z);
  };
  for (let j = 0; j <= 5; j++)
    for (let k = 0; k <= 14; k++) {
      const n = p.length / 3;
      crown((k * pi) / 7, sin((j * pi) / 10), r(0.92, 1.024));
      if (j < 5 && k < 14) indices.push(n, n + 15, n + 1, n + 1, n + 15, n + 16);
    }
  for (let j = 0; j < 247; j++) {
    const h = r(0.064, 0.998),
      a = j * 2.399,
      w = r(0.033, 0.137),
      i = p.length / 3;
    const t = r(1.04, 1.21);
    crown(a - w, h, 0.916, 0.24 * h);
    crown(a + 0.031, Math.min(0.9997, h + 0.086), t, r(0.724, 1.031));
    crown(a + w, h, 0.916, 0.24 * h);
    indices.push(i, i + 1, i + 2);
  }
  for (const [k, list, size] of [
    ['position', p, 3],
    ['normal', normals, 3],
    ['uv', uv, 2],
  ])
    shape.setAttribute(k, new T.Float32BufferAttribute(list, size));
  shape.setIndex(indices);
}
export function silver(x, y, z, a, b, h, color, tilt = 0) {
  if (!shapes.silverMoss) cushion();
  add('silverMoss', x, y, z, a, h, b, color, 'white', tilt, 0, 0, 'bryum');
}
export function colonise(id) {
  const [u, d] = scuppers[id],
    r = variation(3115 + id);
  const patch = (x, z, size, spores = false) => {
    const a = r(0.52, 0.84) * size,
      b = r(0.41, 0.73) * size,
      h = 0.371 * size;
    const hue = [0x617d29, 0x648334, 0x95a347, 0x677a39, 0x475b1c][Math.floor(r(0, 5))];
    silver(x, 0, -z, a, b, h, hue);
    cushions[id].push([x, z, a, b, h]);
    if (spores)
      for (let i = 0; i < 4; i++) {
        const v = r(0.0064, 0.0166);
        const X = x + r(-0.003, 0.005),
          Z = -z + r(-0.005, 0.0043);
        line(x, h * 0.89, -z, X, h + v, Z, 0.00021, 0x914b23, 'twig');
        add('ball', X + 0.00046, h + v, Z, 0.00211, 0.00077, 0.00091, 0xc48d41, 'white', 0, 0.12, -0.44);
      }
  };
  // The seed front advances out of a wet joint, sending a few shoots
  // across the new crack. Leave the other side largely bare.
  const side = id * pi * 0.715;
  for (let j = 0; j < 96; j++) {
    const k = j % 16,
      a = side + Math.floor(j / 16) * 0.505 + k * 0.044;
    const q = 0.172 + r(0.004, 0.019) + 0.009 * cos(k * 0.611) + 0.054 * (j % 3) * sin(k * 0.097);
    patch(u + sin(a) * q, d + cos(a) * q, r(0.005, 0.028) * (1 - (0.493 * k) / 16), j % 37 === 0);
  }
  for (let j = 0; j < 29; j++) {
    const a = side + 0.143 * sin(j * 0.173),
      t = 0.214 + 0.00631 * j;
    patch(u + t * cos(a), d + t * sin(a), r(0.004, 0.018));
  }
  if (id === 7) {
    for (let j = 0; j < 147; j++) {
      const a = 1.339 + j * 0.024;
      const span = 0.254 + 0.014 * sin(7 * a) - 0.027 * sin(3.41 * a) + 0.008 * cos(14 * a);
      const f = 0.47 + 0.34 * sin(j * 0.108) + 0.152 * cos(a * 3.37);
      if (f < 0.232 && r() < 0.83) continue;
      const x = drop[0] + (span + 0.012 * cos(j * 0.57)) * cos(a) + r(-0.019, 0.024);
      const z = drop[1] + (span * 0.827 + 0.016 * sin(4 * a)) * sin(a) + r(-0.014, 0.021);
      patch(x, z, r(0.007, 0.041) * (0.46 + 0.63 * f), j % 23 === 0);
    }
  }
}
