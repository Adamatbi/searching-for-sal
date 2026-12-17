// Small working objects share the tag controls. Keep their target in
// the same frame as the mesh, so moving a shop fixture moves its hit area.
import { point, solids } from './render.js';
import { Raycaster, Vector2, Vector3 } from 'three';

const objects = [];
export function touch(x, y, z, radius, reach, title, use, available) {
  objects.push({ at: point(x, y, z), radius, reach, title, use, available });
}
const raycaster = new Raycaster(),
  screen = new Vector2(),
  contact = new Vector3();
export function withinReach(camera, u = 0, v = 0) {
  let chosen;
  let best = Infinity;
  const ray = raycaster.ray;
  let cast = false;
  for (const o of objects) {
    const d2 = camera.position.distanceToSquared(o.at);
    if (d2 > o.reach * o.reach || d2 > best || (o.available && !o.available())) continue;
    if (!cast) {
      camera.updateMatrixWorld();
      raycaster.setFromCamera(screen.set(u, v), camera);
      cast = true;
    }
    const r = o.radius;
    if (ray.distanceSqToPoint(o.at) > r * r) continue;
    const limit = Math.sqrt(d2) - r;
    if (solids.some((box) => ray.intersectBox(box, contact) && contact.distanceTo(camera.position) < limit))
      continue;
    chosen = o;
    best = d2;
  }
  return chosen;
}
export function activate(camera, u, v, audio, notify) {
  const item = withinReach(camera, u, v);
  if (!item) return false;
  item.use(audio, notify);
  return true;
}
