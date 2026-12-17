// The same instance buffer feeds the main camera and all three reflected
// views. Group pieces by their apparent size, so a coarser pass can draw
// a shorter prefix without a second upload. Repartition only on movement.
import * as T from 'three';

const groups = [],
  coarse = new Map();
const matrix = new T.Matrix4(),
  size = new T.Vector3(),
  center = new T.Vector3();
const anchor = new T.Vector3(Infinity, 0, 0);
const { min, max, hypot } = Math;
let lastPixels = 0;
function alternate(kind) {
  if (coarse.has(kind)) return coarse.get(kind);
  let g;
  if (kind === 'ball') g = new T.SphereGeometry(0.5, 6, 4);
  else if (kind === 'hub' || kind === 'pole') g = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  else if (kind === 'seed') g = new T.IcosahedronGeometry(0.5, 0);
  else if (kind === 'twig') g = new T.CylinderGeometry(0.32, 0.5, 1, 4);
  else if (kind.startsWith('ring0.')) g = new T.TorusGeometry(1, +kind.slice(4), 4, 12);
  if (g) coarse.set(kind, g);
  return g;
}
export function distanceGroups(mesh, kind, mode, animated, room) {
  if (['crown', 'tenement', 'curtainwall', 'ledge', 'slab', 'ground'].includes(mode)) return;
  // Moving parts use stable indices. Their root can move a long way
  // from its initial position, so keep the whole rig together.
  const count = mesh.count,
    source = mesh.geometry;
  const limits = animated ? null : new Float32Array(count * 4);
  const simple = alternate(kind);
  if (!limits && !simple) return;
  if (limits) {
    if (!source.boundingBox) source.computeBoundingBox();
    source.boundingBox.getSize(size);
    for (let j = 0; j < count; j++) {
      mesh.getMatrixAt(j, matrix);
      const m = matrix.elements,
        k = j * 4;
      source.boundingBox.getCenter(center).applyMatrix4(matrix);
      const x = size.x * hypot(m[0], m[1], m[2]),
        y = size.y * hypot(m[4], m[5], m[6]),
        z = size.z * hypot(m[8], m[9], m[10]);
      const w = max(x, y, z),
        b = x + y + z - w - min(x, y, z);
      // Keep long fine rails, wires and inscriptions visible.
      const extent = w * (mode === 'glow' ? 2.5 : 0.691) + 0.309 * b;
      limits[k] = center.x;
      limits[k + 1] = center.y;
      limits[k + 2] = center.z;
      limits[k + 3] = extent;
    }
  }
  groups.push({ mesh, limits, count, source, simple, detail: source, room, near: count, mirror: count });
}
function swap(a, i, j, n) {
  const l = i * n,
    r = j * n;
  for (let k = 0; k < n; k++) {
    const tmp = a[l + k];
    a[l + k] = a[r + k];
    a[r + k] = tmp;
  }
}
function sort(g, p, pixels) {
  const { mesh, limits, count } = g;
  if (!limits) return;
  const a = mesh.instanceMatrix,
    b = mesh.instanceColor;
  let changed = false,
    front = 0,
    end = count,
    coarseEnough = true;
  const sill = g.room?.sill,
    facade = g.room?.x,
    side = facade < 0 ? -1 : 1,
    street = side * (facade - p.x),
    cull = sill != null && street > 0.8;
  const tags = mesh.userData.tags;
  function flip(i, j) {
    if (i === j) return;
    swap(a.array, i, j, 16);
    swap(b.array, i, j, 3);
    swap(limits, i, j, 4);
    // A lamp's glass or a switch's rocker keeps a handle on its instance.
    if (tags) {
      const t = tags[i];
      tags[i] = tags[j];
      tags[j] = t;
      if (tags[i]) tags[i].i = i;
      if (tags[j]) tags[j].i = j;
    }
    changed = true;
  }
  // Dutch flag partition. Only instances that cross a distance boundary
  // move, and the colour always travels with the transform.
  let i = 0;
  while (i < end) {
    const k = i * 4,
      x = limits[k] - p.x,
      y = limits[k + 1] - p.y,
      z = limits[k + 2] - p.z,
      r = limits[k + 3];
    const d = x * x + y * y + z * z;
    // A small room can have thousands of objects below its sill. From
    // the street reject those behind brick, retaining a guard band for
    // movement between updates and the full bay of the closest window.
    if (cull && x * side > street + 0.34) {
      const f = street / (x * side),
        y0 = p.y + f * y;
      const margin = 0.417 + 1.26 * r;
      if (y0 + margin < sill + 0.43 || y0 - margin > sill + 2.56) {
        flip(i, --end);
        continue;
      }
    }
    if (d > (0.61 + pixels * r) ** 2) {
      flip(i, --end);
      continue;
    }
    // Keep fine profiles on an entire batch whenever any visible piece
    // is close enough to show the difference (around 20 px wide).
    if (d < (0.58 + r * pixels * 0.081) ** 2) coarseEnough = false;
    if (d < (0.23 + 41 * r) ** 2) flip(i++, front++);
    else i++;
  }
  if (changed) a.needsUpdate = b.needsUpdate = true;
  g.detail = g.simple && coarseEnough ? g.simple : g.source;
  g.near = end;
  g.mirror = front;
}
export function reflectedDetail(camera, height) {
  const pixels = Math.max(246, (height / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 0.58);
  const update = anchor.distanceToSquared(camera.position) > 0.106 || lastPixels !== pixels;
  if (update) {
    anchor.copy(camera.position);
    lastPixels = pixels;
    for (const item of groups) sort(item, anchor, pixels);
  }
  for (const g of groups) {
    g.mesh.count = g.mirror;
    if (g.simple) g.mesh.geometry = g.simple;
  }
}
export function eyeDetail() {
  for (const g of groups) {
    g.mesh.count = g.near;
    if (g.simple) g.mesh.geometry = g.detail;
  }
}
export function allDetail() {
  for (const g of groups) {
    g.mesh.count = g.count;
    g.mesh.geometry = g.source;
  }
}
