// A fallen leaf is not flat. It dries into a roof: highest where the blade
// meets the stalk, the stalk and the lobe tips resting on the pavement,
// the margin between two lobes lifted into an arch, the main veins sunk
// into creases on top and standing out as ribs underneath. The drawn leaf
// is a fan of triangles about the base of the blade, one spoke along each
// main vein, cut to its outline by the leaf's own picture.
import * as T from 'three';
import { shapes } from './render.js';

const { sin, cos, abs, min, max, hypot, atan2, PI } = Math;
const spokes = 32,
  rings = 9;

function quad(out, [ax, ay], [bx, by], [cx, cy], n = 6) {
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    out.push([(1 - t) ** 2 * ax + 2 * (1 - t) * t * bx + t * t * cx, (1 - t) ** 2 * ay + 2 * (1 - t) * t * by + t * t * cy]);
  }
}
// Outlines in the leaf's own unit square (x across, z down the picture).
const maple = [
  [0, 4], [-5, 5], [-4, 3], [-8, 1], [-7, 0], [-9, -2], [-7, -2], [-7, -5], [-5, -4], [-4, -5], [-2, -2], [-3, -7], [-1, -6],
  [0, -10], [1, -6], [3, -7], [2, -2], [4, -5], [4, -3], [7, -4], [6, -2], [8, -2], [7, -1], [8, 1], [3, 3], [4, 5],
].map(([x, y]) => [x * 0.046875, y * 0.046875]);
const fan = (() => {
  const p = [[64, 89]];
  quad(p, [64, 89], [46, 58], [9, 53]);
  quad(p, [9, 53], [7, 39], [20, 34]);
  p.push([21, 27], [25, 29]);
  quad(p, [25, 29], [32, 15], [48, 18]);
  p.push([54, 12], [62, 14], [64, 38], [68, 17], [74, 19], [76, 14]);
  quad(p, [76, 14], [102, 11], [115, 38]);
  p.push([113, 43], [121, 49]);
  quad(p, [121, 49], [75, 68], [64, 89]);
  return p.map(([x, y]) => [x / 128 - 0.5, y / 128 - 0.5]);
})();
const forms = {
  maple: { outline: maple, base: [0, 0.1406], stalk: [0.023, 0.42], veins: [0, 4, -4, 9.25, -9.25] },
  fan: { outline: fan, base: [0, 0.195], stalk: [-0.031, 0.484], veins: [0, 2, -2, 4, -4, 6, -6] },
};
// How far the outline lies from the base along a spoke (0 points up the
// picture, towards the tip of the blade).
function reach(outline, [bx, bz], a) {
  const dx = sin(a),
    dz = -cos(a);
  let best = 0;
  for (let i = 0; i < outline.length; i++) {
    const [px, pz] = outline[i],
      [qx, qz] = outline[(i + 1) % outline.length];
    const ex = qx - px,
      ez = qz - pz,
      den = dx * ez - dz * ex;
    if (abs(den) < 1e-9) continue;
    const t = ((px - bx) * ez - (pz - bz) * ex) / den,
      u = ((px - bx) * dz - (pz - bz) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1) best = max(best, t);
  }
  return best;
}
function profile(name) {
  const f = forms[name],
    blade = [],
    tips = [],
    ends = [];
  for (let k = 0; k < spokes; k++) blade.push(reach(f.outline, f.base, (k / spokes) * 2 * PI));
  const stalkAngle = atan2(f.stalk[0] - f.base[0], -(f.stalk[1] - f.base[1])),
    stalkLength = hypot(f.stalk[0] - f.base[0], f.stalk[1] - f.base[1]);
  for (let k = 0; k < spokes; k++) {
    let m = 0;
    for (let d = -4; d <= 4; d++) m = max(m, blade[(k + d + spokes) % spokes]);
    tips.push(m);
    const a = (k / spokes) * 2 * PI,
      off = abs(((a - stalkAngle + 3 * PI) % (2 * PI)) - PI);
    ends.push(off < 0.2 ? max(blade[k], stalkLength * (1 - off * 2)) : blade[k] + 0.015);
  }
  return { ...f, blade, tips, ends };
}
// Height above the pavement, in units of the leaf's rise, at spoke k and
// distance r from the base of the blade.
function rise(p, kind, k, r) {
  const a = (k / spokes) * 2 * PI,
    tip = p.tips[k],
    edge = p.blade[k];
  let h;
  if (kind === 'tent') {
    const across = abs(r * sin(a));
    h = max(0, 1 - across / 0.4) ** 1.25 * max(0, 1 - (r / tip) ** 3);
  } else h = max(0, 1 - (r / tip) ** 1.7);
  if (r > edge && p.ends[k] > edge + 0.02) {
    // Along the stalk, down to where its end rests.
    const at = rise(p, kind, k, edge * 0.999);
    h = at * max(0, 1 - (r - edge) / (p.ends[k] - edge));
  }
  if (p.veins.some((v) => (v + spokes) % spokes === k % spokes)) h -= 0.07 * min(1, (r / tip) * 5) * max(0, 1 - r / tip);
  return max(0, h);
}
const profiles = {};
export function leafShapes() {
  for (const name of ['maple', 'fan']) {
    const p = (profiles[name] = profile(name));
    for (const kind of ['dome', 'tent']) {
      const pos = [p.base[0], 1, p.base[1]],
        uv = [p.base[0] + 0.5, 0.5 - p.base[1]],
        ix = [];
      for (let j = 1; j <= rings; j++)
        for (let k = 0; k < spokes; k++) {
          const a = (k / spokes) * 2 * PI,
            r = p.ends[k] * (j / rings) ** 0.9,
            x = p.base[0] + r * sin(a),
            z = p.base[1] - r * cos(a);
          pos.push(x, rise(p, kind, k, r), z);
          uv.push(x + 0.5, 0.5 - z);
        }
      const at = (j, k) => (j ? 1 + (j - 1) * spokes + (k % spokes) : 0);
      for (let k = 0; k < spokes; k++) {
        ix.push(0, at(1, k + 1), at(1, k));
        for (let j = 1; j < rings; j++) ix.push(at(j, k), at(j, k + 1), at(j + 1, k), at(j, k + 1), at(j + 1, k + 1), at(j + 1, k));
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      shapes[name + (kind === 'dome' ? 'Dome' : 'Tent')] = g;
    }
  }
}
// The underside's height in units of the rise, at a point of the leaf's
// own square, or -1 where there is no leaf above.
export function leafRise(name, kind, x, z) {
  const p = profiles[name];
  if (!p) return -1;
  const dx = x - p.base[0],
    dz = z - p.base[1],
    r = hypot(dx, dz);
  let a = atan2(dx, -dz);
  if (a < 0) a += 2 * PI;
  const f = (a / (2 * PI)) * spokes,
    k = Math.floor(f) % spokes,
    t = f - Math.floor(f);
  const edge = p.blade[k] * (1 - t) + p.blade[(k + 1) % spokes] * t;
  if (r > edge) return -1;
  return rise(p, kind, k, r) * (1 - t) + rise(p, kind, (k + 1) % spokes, r) * t;
}
// Every leaf on the ground: [x, y, z, size, rise, yaw, name, kind, damp].
export const fallenLeaves = [];
