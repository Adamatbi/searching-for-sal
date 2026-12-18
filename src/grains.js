import { striping } from './striping.js';
import { groundLife, overSlot } from './ground-life.js';
import { antTraffic, onTrail, smallPool } from './ants.js';
import { underLeaves } from './underleaf.js';
// Build only a few metres of sub-centimetre scenery. Each square metre gets
// its own random stream, so objects never change when a cell is revisited.
import * as T from 'three';
import { textures, shapes, scene, eye, material, pi } from './render.js';
import { address, elevation, floors, floorIndex } from './geography.js';

export function streetScale() {
  const paint = striping();
  const layers = [],
    mat = new T.Matrix4(),
    quat = new T.Quaternion(),
    a = new T.Euler(),
    pos = new T.Vector3(),
    scale = pos.clone(),
    tint = new T.Color();
  function batch(geo, capacity, map = 'white', style = 'lit') {
    const mesh = new T.InstancedMesh(geo, material(map, style), capacity);
    mesh.frustumCulled = false;
    mesh.setColorAt(0, new T.Color());
    mesh.count = 0;
    scene.add(mesh);
    layers.push(mesh);
    return (x, y, z, w, h, d, c, yaw = 0, pitch = 0, roll = 0) => {
      const n = mesh.count;
      if (n >= capacity) return;
      mat.compose(pos.set(x, y, z), quat.setFromEuler(a.set(pitch, yaw, roll, 'YXZ')), scale.set(w, h, d));
      mesh.setMatrixAt(n, mat);
      mesh.setColorAt(n, tint.set(c).convertLinearToSRGB());
      mesh.count++;
    };
  }
  const pebble = batch(shapes.pebble, 5000),
    chip = batch(shapes.box, 1000),
    reed = batch(shapes.spear, 1300, 'white', 'petal');
  const shades = [0x664e3c, 0x947254, 0x7d6e5c, 0xa69780, 0x484139, 0xc6b398];
  const skip = () => {};
  let last, seed;
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (colors) => colors[Math.floor(rng() * colors.length)];
  function tile(i, j, level) {
    seed = (Math.imul(i + 37, 317251) ^ Math.imul(j + 102, 848041) ^ Math.imul(level, 8361)) >>> 0;
    rng();
    rng();
    const indoors = i < -4 || i >= 15;
    const count = indoors ? 16 : 85;
    for (let k = 0; k < count; k++) {
      const x = i + rng(),
        z = j + rng(),
        y = elevation(x, z, level),
        r = 0.0005 + 0.0057 * rng() ** 3;
      if (indoors && address(x, z).depth > 7.75) continue;
      if (level && x > -4 && x < 15.35) continue;
      const yaw = rng() * 2 * pi;
      // Over a letter box in a shop floor the piece is drawn for and thrown
      // away, so the rest of the square metre keeps its places.
      const over = (indoors && !level && overSlot(x, z, 0.01)) || (!indoors && !level && onTrail(x, z));
      if (k % 13 === 3) {
        (over ? skip : chip)(
          x,
          y + r * 0.18,
          z,
          r * 3,
          r * 0.382,
          r * 0.762,
          pick(indoors ? [0xdb975a, 0xe3c398, 0x95622b] : [0xca6923, 0x322416, 0x996235, 0xdfbe92]),
          yaw,
        );
      } else
        (over ? skip : pebble)(x, y + r * 0.19, z, 1.35 * r, r * 0.71, r * 0.976, pick(shades), yaw, 0, rng() - 0.5);
    }
    if (indoors || level) return;
    // Clover and grass take root in the expansion joints between slabs.
    for (let k = 0; k < 7; k++) {
      const x = i + rng(),
        z = (Math.floor(j / 1.91) + 0.5) * 1.91;
      if (z < j || z >= j + 1 || (x > 1.55 && x < 9.73) || address(x, z).depth > -0.597) continue;
      for (let b = 0; b < 8; b++) {
        const angle = 2.4 * b,
          xx = x + 0.067 * Math.cos(angle),
          size = 0.009 + 0.04 * rng();
        reed(
          xx,
          -0.003,
          z,
          0.006 + size * 0.165,
          0.017,
          size,
          pick([0x5b7628, 0x6a5d1e, 0x829746]),
          angle,
          -rng() * 1.16,
        );
      }
    }
  }
  const grit = groundLife(scene, shapes, material, textures, onTrail),
    ants = antTraffic();
  return (feet) => {
    paint(eye.position, feet);
    grit(eye.position, feet);
    const life = smallPool();
    life.begin();
    ants(eye.position, feet);
    underLeaves(eye.position, feet);
    life.end();
    const p = eye.position,
      active = p.y - feet < 0.56 && feet > -0.15;
    for (const mesh of layers) mesh.visible = active;
    if (!active) return;
    const i = Math.floor(p.x),
      j = Math.floor(p.z),
      level = floors[floorIndex(feet)];
    const hash = i + 64 * j + floorIndex(level) * 4096;
    if (last === hash) return;
    last = hash;
    for (const mesh of layers) mesh.count = 0;
    for (let x = i - 3; x <= i + 3; x++) for (let z = j - 3; z <= j + 3; z++) tile(x, z, level);
    for (const mesh of layers) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };
}
