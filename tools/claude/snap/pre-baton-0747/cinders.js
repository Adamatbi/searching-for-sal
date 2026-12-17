import * as T from 'three';
import { add, shapes, box, wall, group, line, pi, ring, solid, pole, ball } from './render.js';
import { variation } from './street-trees.js';
import { cellarFloor } from './subgrade.js';
import { paperOnWall as sign } from './printshop.js';
const iron = 0x403238,
  bronze = 0x99694e,
  wood = 0xc99457;
const { sin, cos } = Math;
export function peel() {
  // A full size ash handle, diagonal in plan. Both ends now bear weight.
  box(-0.716, 0.849, 0.301, 0.413, 0.018, 0.441, wood, 'wood');
  line(-0.886, 0.874, 0.389, -2.91, 0.636, -0.082, 0.021, 0xbf8b4e, 'pole', 'wood');
  for (let j of [0, 0.164, 0.924, 1]) {
    const x = -0.886 - 2.024 * j,
      y = 0.874 - 0.238 * j,
      z = 0.389 - 0.471 * j;
    line(x, y, z, x - 0.034, y - 0.00235, z - 0.00485, 0.0224, bronze, 'pole', 'white', 'metal');
  }
  // Handle socket, two flat-head screws and the rounded heel of the blade.
  box(-0.841, 0.866, 0.372, 0.064, 0.019, 0.182, bronze, 'white', 0, 0, 0, 'metal');
  for (let i = 0; i < 2; i++) pole(-0.841, 0.877, 0.319 + i * 0.058, 0.0078, 0.0052, iron);
  for (let k = 0; k < 12; k++) {
    const u = (k + 0.5) / 12;
    solid(-0.886 - u * 2.024, 0.874 - u * 0.238 - 0.025, 0.389 - 0.471 * u, 0.165, 0.024, 0.045);
  }
}
export function ashPit(red) {
  const cx = -0.196,
    b = 0.319;
  // Full-depth opening below the solid firebox. The back and sides are
  // laid with refractory fire brick. A real slider leaves nine clear slots.
  for (const s of [-1, 1]) {
    const end = s * 1.0555,
      edge = cx + s * b;
    wall((end + edge) * 0.5, 0.395, -0.416, Math.abs(end - edge), 0.79, 0.974, red, 'brick');
    wall(cx + s * (b - 0.041), 0.209, 0.108, 0.082, 0.418, 0.075, iron);
    for (let j = 0; j < 3; j++)
      add('nut', cx + s * (b - 0.04), 0.039 + j * 0.153, 0.159, 0.038, 0.027, 0.038, bronze, 'white', pi / 2);
  }
  wall(cx, 0.488, -0.416, 0.638, 0.604, 0.974, red, 'brick');
  wall(cx, 0.092, -0.865, 0.638, 0.184, 0.079, 0x49362f, 'brick');
  wall(cx, 0.233, 0.104, 0.493, 0.372, 0.081, iron);
  box(cx, 0.399, 0.105, 0.681, 0.046, 0.109, 0x211a1e, 'white', 0, 0, 0, 'metal');
  for (let j = -4; j <= 4; j++) {
    wall(cx + j * 0.061, 0.094, 0.127, 0.014, 0.188, 0.045, 0x272025);
    box(cx + j * 0.061, 0.064, 0.153, 0.018, 0.009, 0.019, bronze);
  }
  ring(-0.152, 0.199, 0.194, 0.059, 0.011, 0x884d2a, 0, 0, 'metal');
  line(-0.151, 0.263, 0.141, -0.151, 0.263, 0.206, 0.016, iron);
  sign('damper', 'DRAFT    •    2', cx, 0.344, 0.151, 0.229, 0.041, '#29242b', '#d09d69');
  const r = variation(9474);
  for (let j = 0; j < 237; j++) {
    const a = 2 * r() - 1,
      u = r(),
      d = 0.006 + 0.044 * r() * r();
    const x = cx + a * (b - d * 0.48),
      z = 0.039 - 0.836 * u;
    if (Math.abs(x - cx) < 0.058 && z > -0.747) continue;
    const h = d * (0.29 + 0.66 * r());
    add(
      'pebble',
      x,
      h * 0.202,
      z,
      d,
      h,
      d * 0.91,
      [0x958478, 0x473638, 0x5d5154, 0xa89c95][j % 4],
      'stone',
      r(),
      r(),
      r(),
    );
    if (h > 0.012) solid(x, h * 0.249, z, d * 0.585, h * 0.596, d * 0.59);
    if (j % 4 === 0)
      for (let k = 0; k < 4; k++)
        ball(
          x + d * (r() - 0.5) * 0.293,
          h * 0.467,
          z + d * (r() - 0.5) * 0.377,
          0.0034,
          0.00245,
          0.0034,
          iron,
        );
  }
  for (let j = 0; j < 7; j++) {
    const x = cx - 0.259 + j * 0.086;
    group(x, 0.016, -0.743, 0.01, () => {
      ball(0, -0.011, 0, 0.157, 0.077, 0.188, 0x5d5155, 'stone');
      solid(0, 0.002, 0, 0.106, 0.041, 0.134);
    });
  }
}

// Ridged conchoidal fracture, a different facet pattern on each stone.
function carbon(kind, r) {
  const g = new T.IcosahedronGeometry(0.487, 1),
    p = g.attributes.position;
  const a = r() * 7.2,
    b = r() * 4.8;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j);
    const f = 0.914 + 0.133 * sin(19 * x + a) * sin(21 * z - b);
    p.setXYZ(j, x * f, Math.max(-0.248, (y + 0.125 * x - 0.051 * z) * f), z * f);
  }
  g.computeVertexNormals();
  shapes[kind] = g;
}
function footprints() {
  const r = variation(76282);
  const floor = cellarFloor;
  // Alternating diagonal pairs with two small, four-toed front paws.
  // A narrow trail turns behind the bins towards the coal hatch.
  const path = (d) => {
    if (d < 3.767) return [11.699, 12.163 + d, 0];
    if (d < 4.144) {
      const a = (d - 3.767) / 0.24;
      return [11.939 - 0.24 * cos(a), 15.93 + 0.24 * sin(a), a];
    }
    if (d < 6.894) return [11.939 + d - 4.144, 16.17, pi / 2];
    if (d < 7.271) {
      const a = (d - 6.894) / 0.24;
      return [14.689 + 0.24 * sin(a), 15.93 + 0.24 * cos(a), pi / 2 + a];
    }
    return [14.929, 15.93 - (d - 7.271), pi];
  };
  let last;
  for (let i = 0; i < 179; i++) {
    const [x, z, angle] = path(i * 0.053);
    const X = x + 0.006 * sin(i * 0.427) + 0.00047 * r(),
      Z = z + 0.004 * cos(i * 1.947) + 0.00058 * r();
    if (last) line(last[0], floor + 0.00004, last[1], X, floor + 0.00004, Z, 0.000454, 0x58473d, 'twig');
    last = [X, Z];
    if (i % 3 === 0) continue;
    // Most of the visible steps are where the mice crossed a seam of flour.
    group(X, floor + 0.00017, Z, angle + 0.174 * (r() - 0.5), () => {
      const side = i % 2 ? -1 : 1;
      for (let h = 0; h < 2; h++) {
        const u = (0.011 - h * 0.004) * side,
          v = h ? 0.012 : -0.009;
        ball(u, 0, v, 0.0041, 0.00034, h ? 0.0051 : 0.0082, 0x5a4439);
        for (let j = 0; j < 5 - h; j++) {
          const a = (j - 2 + 0.5 * h) * 0.482;
          ball(
            u + 0.0034 * sin(a),
            0,
            v + (h ? 0.00384 : 0.0057) * cos(a),
            0.00124,
            0.00034,
            0.00222,
            0x594235,
          );
        }
      }
      for (let j = 0; j < 4; j++) {
        const w = 0.00137 * r();
        add('pebble', 0.062 * (r() - 0.5), 0.00021, 0.066 * (r() - 0.5), w, w * 0.52, w, 0xe1c9a0);
      }
    });
  }
}
export function storeFloor() {
  const r = variation(2027);
  for (let j = 0; j < 5; j++) carbon('anthracite' + j, r);
  const hill = (x, z, w, h, d, i) => {
    add(
      'anthracite' + (i % 5),
      x,
      cellarFloor + 0.232 * h,
      z,
      w,
      h,
      d,
      0x201f22,
      'white',
      0,
      i * 0.451,
      0,
      'coal',
    );
    if (h > 0.0073) solid(x, cellarFloor + 0.304 * h, z, w * 0.677, h * 0.601, d * 0.684);
  };
  for (let j = 0; j < 149; j++) {
    const reach = 0.071 + 0.775 * r() ** 2;
    const z = 13.793 + (r() - 0.5) * (0.504 + reach * 0.657),
      x = 15.302 - reach;
    if (z < 13.883 && z > 13.812 && x < 14.976) continue;
    const w = 0.004 + 0.018 * r() ** 2;
    hill(x, z, w, 0.714 * w, w * (0.69 + r() * 0.5), j);
  }
  hill(14.727, 13.841, 0.026, 0.023, 0.021, 1);
  footprints();
  for (let j = 0; j < 4; j++) {
    const z = 12.652 + j * 1.012;
    for (let k = 0; k < 7; k++)
      box(
        11.619,
        cellarFloor + 0.028 + 0.026 * r(),
        z + (0.5 - r()) * 0.498,
        0.0011,
        0.003 + 0.009 * r(),
        0.157 + 0.055 * r(),
        0x895b30,
        'wood',
      );
    for (let k = 0; k < 88; k++) {
      const w = 0.0041 * r();
      add(
        'pebble',
        11.623 + 0.038 * r(),
        cellarFloor + 0.0003,
        z + 0.775 * (r() - 0.5),
        w,
        0.00118,
        w,
        0xe2c398,
      );
    }
  }
  // A proper foothold for a short climber.
  for (let i = 0; i < 10; i++) {
    const y = cellarFloor + 0.035 + i * 0.059;
    for (let s of [-1, 1]) line(11.612, y, 12.38 + s * 0.046, 11.656, y, 12.38 + s * 0.046, 0.0034, bronze);
    line(11.656, y, 12.334, 11.656, y, 12.426, 0.0034, bronze);
  }
  sign(
    'bakeryChalk',
    'SCRUB|FRIDAYS',
    11.62,
    -2.201,
    12.886,
    0.111,
    0.067,
    '#524036',
    '#ffdfb2',
    'Georgia',
    pi / 2,
  );
}
