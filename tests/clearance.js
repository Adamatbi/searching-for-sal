// Spatial index for offline ray tests. Restrict expensive triangle checks
// to the individual instances which actually cover the vertical sample.
// Frame and size are fixed at index time. Rebuild after changing the pose.
import * as T from 'three';
export function clearance(scene, fit, ground) {
  const bins = new Map(),
    matrix = new T.Matrix4(),
    col = new T.Color(),
    ray = new T.Raycaster();
  const push = (o, j) => {
    const g = o.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    if (j === null) matrix.copy(o.matrixWorld);
    else {
      o.getMatrixAt(j, matrix);
      matrix.premultiply(o.matrixWorld);
    }
    const box = g.boundingBox.clone().applyMatrix4(matrix),
      { min: a, max: b } = box;
    if (b.y < -0.6 || a.y > 18 || a.x > 35 || b.x < -27 || a.z > 18 || b.z < -24) return;
    const ent = { o, j, box, matrix: matrix.clone() };
    for (let ix = Math.max(-52, Math.floor(a.x * 2)); ix <= Math.min(71, Math.floor(b.x * 2)); ix++)
      for (let iz = Math.max(-48, Math.floor(a.z * 2)); iz <= Math.min(36, Math.floor(b.z * 2)); iz++) {
        const pos = ix * 124 + iz;
        if (!bins.has(pos)) bins.set(pos, []);
        bins.get(pos).push(ent);
      }
  };
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    if (!o.isInstancedMesh) push(o, null);
    else for (let j = 0; j < o.count; j++) push(o, j);
  });
  const test = new T.Mesh(),
    origin = new T.Vector3(),
    dir = new T.Vector3(0, -1, 0);
  const describe = ({ o, j }) => {
    if (j === null || !o.instanceColor) return o.name || 'mesh';
    o.getColorAt(j, col);
    return '#' + col.getHexString(T.LinearSRGBColorSpace) + ' ' + o.geometry.type;
  };
  function at(x, z, h, y, freeOnly = true) {
    if (freeOnly && !fit(x, z, h, y)) return null;
    const f = ground(x, z, y, h);
    const hits = [];
    ray.set(origin.set(x, f + h + 0.023, z), dir);
    ray.far = h + 0.43;
    for (const entry of bins.get(Math.floor(x * 2) * 124 + Math.floor(z * 2)) || []) {
      const {
        box: { min: a, max: b },
        o,
        matrix,
      } = entry;
      if (x < a.x || x > b.x || z < a.z || z > b.z || b.y < f - 0.39 || a.y > f + h + 0.022) continue;
      test.geometry = o.geometry;
      test.material = o.material;
      test.matrixWorld = matrix;
      const samples = [];
      test.raycast(ray, samples);
      for (const hit of samples) hits.push({ delta: hit.point.y - f, surface: describe(entry) });
    }
    hits.sort((a, b) => a.delta - b.delta);
    return { x: +x.toFixed(4), z: +z.toFixed(4), f: +f.toFixed(4), hits };
  }
  function audit(xa, xb, za, zb, h, y, step = 0.3, n = 5) {
    let count = 0,
      float = 0,
      buried = 0,
      walk = 0;
    const gaps = [],
      under = [],
      keys = {};
    for (let x = xa; x <= xb + 1e-8; x += step)
      for (let z = za; z <= zb + 1e-8; z += step) {
        const v = at(x, z, h, y);
        if (!v) continue;
        walk++;
        const support = v.hits.filter((k) => k.delta <= 0.02).at(-1);
        if (!support || support.delta < -Math.max(0.02, 0.15 * h)) {
          float++;
          if (gaps.length < n) gaps.push([v.x, v.z, v.f, support]);
        }
        const head = v.hits.find((k) => k.delta > Math.min(0.0035, h * 0.3) && k.delta < h);
        if (head) {
          buried++;
          keys[head.surface] = (keys[head.surface] || 0) + 1;
          if (under.length < n) under.push([v.x, v.z, v.f, head.surface, +head.delta.toFixed(4)]);
        }
        count += v.hits.length;
      }
    return {
      walk,
      count,
      float,
      gaps,
      buried,
      under,
      worst: Object.entries(keys)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
    };
  }
  return { at, audit };
}
