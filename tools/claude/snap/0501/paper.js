import * as T from 'three';
import { group, add, shapes, point } from './render.js';
import { fold, liftedSheet } from './perches.js';

function geometry() {
  if (shapes.paperCurl) return;
  const g = new T.PlaneGeometry(1, 1, 25, 13).rotateX(-Math.PI / 2);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i);
    a.setY(i, fold(x, z));
  }
  g.computeVertexNormals();
  shapes.paperCurl = g;
}
// A loose sheet has two faces and a bent corner. The words on the back
// show through the fibres in reverse. The second surface is the ground.
export function sheet(x, y, z, width, depth, map, angle = 0, rise = 0.003, stock = 0xffffff) {
  geometry();
  group(x, y + 0.000096, z, angle, () => {
    add('paperCurl', 0, 0, 0, width, rise, depth, stock, map, 0, 0, 0, 'paper');
    if (rise > 0.00015) liftedSheet(point(0, 0, 0), point(1, 0, 0), width, depth, rise);
  });
}
