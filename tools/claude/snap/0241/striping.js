import * as T from 'three';
import { scene, material } from './render.js';
import { markHeight } from './asphalt.js';

// Only the few inches around the smallest observer need true profile
// geometry. Sample a millimetre grid anchored to the street so the chips
// stay put as the mesh is recentered on the next cell.
export function striping() {
  const n = 222,
    half = n / 2;
  const geometry = new T.PlaneGeometry(1, 1, n, n).rotateX(-Math.PI / 2);
  const geom = geometry.attributes.position;
  const mesh = new T.Mesh(geometry, material('white', 'striping'));
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  let i0, j0;
  return (p, feet) => {
    const h = p.y - feet;
    mesh.visible =
      h < 0.106 &&
      p.y < 0.013 &&
      feet >= -0.121 &&
      ((p.x < 3.81 && p.x > 1.672) || (p.x > 4.91 && p.x < 8.018));
    if (!mesh.visible) return;
    const step = h > 0.032 ? 0.003 : 0.0011;
    const unit = 32 * step;
    const i = Math.round(p.x / unit),
      j = Math.round(p.z / unit);
    if (i === i0 && j === j0 && mesh.userData.step === step) return;
    i0 = i;
    j0 = j;
    mesh.userData.step = step;
    let count = 0;
    for (let v = -half; v <= half; v++)
      for (let u = -half; u <= half; u++) {
        const x = step * (i * 32 + u),
          z = step * (j * 32 + v);
        const roll = Math.min(1, (half - Math.max(Math.abs(u), Math.abs(v))) * 0.073);
        const y = markHeight(x, z);
        geom.setXYZ(count++, x, -0.12009 + y * roll, z);
      }
    mesh.geometry.computeVertexNormals();
    geom.needsUpdate = true;
  };
}
