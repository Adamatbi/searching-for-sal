// Small working objects share the tag controls. Keep their target in
// the same frame as the mesh, so moving a shop fixture moves its hit area.
import { point, solids } from './render.js';
import { lens } from './lens.js';
import { Box3, Raycaster, Vector2, Vector3 } from 'three';

const objects = [];
// A title can be a function, for a thing whose next use depends on how it
// stands: 'Open' on a shut drawer, 'Close' on an open one.
function file(o, title) {
  if (typeof title === 'function') Object.defineProperty(o, 'title', { get: title });
  else o.title = title;
  objects.push(o);
  return o;
}
export function touch(x, y, z, radius, reach, title, use, available) {
  return file({ at: point(x, y, z), radius, reach, use, available }, title);
}
// A whole face in world space, such as a door leaf. 'skip' lists the solids
// that are the thing itself, which must not hide it from the hand.
export function touchBox(bounds, reach, title, use, skip) {
  return file({ at: bounds.getCenter(new Vector3()), bounds, reach, use, skip, arm: true }, title);
}
// Fine controls mounted on the room axes use their full visible faces.
// This distinguishes the shorter black keys from the longer white ones.
export function touchKey(x, y, z, w, h, d, reach, title, use) {
  const bounds = new Box3().setFromPoints([
    point(x - w / 2, y - h / 2, z - d / 2),
    point(x + w / 2, y + h / 2, z + d / 2),
  ]);
  return file({ at: point(x, y, z), bounds, reach, use }, title);
}
const raycaster = new Raycaster(),
  screen = new Vector2(),
  contact = new Vector3(),
  span = new Box3();
export function withinReach(camera, u = 0, v = 0) {
  const arm = Math.min(1, Math.max(0.16, lens.height / 1.1));
  let chosen;
  let best = Infinity;
  const ray = raycaster.ray;
  let cast = false;
  for (const o of objects) {
    // A long face is as near as its nearest point, not its middle.
    const d2 = o.bounds ? o.bounds.distanceToPoint(camera.position) ** 2 : camera.position.distanceToSquared(o.at);
    // Things worked at arm's length are reached with the arm the visitor
    // has now. A visitor the size of a mouse cannot throw a wall switch.
    const reach = o.arm ? o.reach * arm : o.reach;
    if (d2 > reach * reach || (!o.bounds && d2 > best) || (o.available && !o.available())) continue;
    if (!cast) {
      camera.updateMatrixWorld();
      raycaster.setFromCamera(screen.set(u, v), camera);
      cast = true;
    }
    let limit,
      score = d2;
    if (o.bounds) {
      if (!ray.intersectBox(o.bounds, contact)) continue;
      score = contact.distanceToSquared(camera.position);
      limit = Math.sqrt(score) - 0.003;
      // A small control set in a larger thing (a keyhole in a door) is
      // found before the thing it is set in, by 'fine' metres.
      if (o.fine) score = Math.max(0, Math.sqrt(score) - o.fine) ** 2;
      if (score >= best) continue;
    } else {
      const r = o.radius;
      if (ray.distanceSqToPoint(o.at) > r * r) continue;
      limit = Math.sqrt(d2) - r;
    }
    // Only a solid that overlaps the stretch from the eye to the thing can
    // hide it. The cheap overlap test spares a ray test on every other one.
    span.makeEmpty().expandByPoint(camera.position).expandByPoint(ray.at(Math.max(0, limit), contact));
    if (
      solids.some(
        (box) =>
          span.intersectsBox(box) &&
          !o.skip?.includes(box) &&
          ray.intersectBox(box, contact) &&
          contact.distanceTo(camera.position) < limit,
      )
    )
      continue;
    chosen = o;
    best = score;
  }
  return chosen;
}
export function activate(camera, u, v, audio, notify) {
  const item = withinReach(camera, u, v);
  if (!item) return false;
  item.use(audio, notify);
  return true;
}
