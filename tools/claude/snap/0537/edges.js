import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { add, shapes } from './render.js';

// Rounded stock in a few common proportions. The immutable profile is
// shared by every cut of that stock. No per-piece geometry allocation.
export function eased(
  x,
  y,
  z,
  w,
  h,
  d,
  color,
  ry = 0,
  rx = 0,
  rz = 0,
  mode = 'lit',
  map = 'white',
  edge = 0.107,
) {
  const small = Math.min(w, h, d);
  const a = Math.min(8, Math.round(w / small)),
    b = Math.min(8, Math.round(h / small)),
    c = Math.min(8, Math.round(d / small));
  const size = edge > 0.22 ? 2 : 1;
  const name = 'round:' + a + ':' + b + ':' + c + ':' + edge;
  if (!shapes[name]) shapes[name] = new RoundedBoxGeometry(a, b, c, size, edge).scale(1 / a, 1 / b, 1 / c);
  add(name, x, y, z, w, h, d, color, map, rx, ry, rz, mode);
}
