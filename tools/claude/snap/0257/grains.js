import { striping } from './striping.js';
import { markHeight } from './asphalt.js';
// Build only a few metres of sub-centimetre scenery. Each square metre gets
// its own random stream, so objects never change when a cell is revisited.
import * as T from 'three';
import { shapes, scene, eye, material, canvas, pi } from './render.js';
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
  canvas('tokens', 256, 256, (c, w) => {
    c.translate(128, 128);
    c.fillStyle = '#161311';
    c.fillRect(-128, -128, w, w);
    for (let r of [122, 106, 69]) {
      c.beginPath();
      c.arc(0, 0, r, 0, pi * 2);
      c.strokeStyle = '#f6c781';
      c.lineWidth = 5;
      c.stroke();
    }
    c.fillStyle = '#fdce82';
    c.font = 'bold 121px Georgia';
    c.textAlign = 'center';
    c.fillText('Y', 0, 43);
    c.font = 'bold 25px Georgia';
    for (let letter of 'NEW YORK CITY • GOOD FOR ONE FARE • ') {
      c.fillText(letter, 0, -78);
      c.rotate(pi / 18);
    }
  });
  const pebble = batch(shapes.pebble, 5000),
    chip = batch(shapes.box, 1000),
    reed = batch(shapes.spear, 1300, 'white', 'petal');
  const token = batch(shapes.pole, 33, 'tokens', 'metal');
  const shades = [0x664e3c, 0x947254, 0x7d6e5c, 0xa69780, 0x484139, 0xc6b398];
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
      if (k === 0 && rng() < 0.13) {
        token(x, y + 0.0014, z, 0.027, 0.0028, 0.027, 0xe6bb7a, yaw);
      } else if (k % 13 === 3) {
        chip(
          x,
          y + r * 0.18,
          z,
          r * 3,
          r * 0.382,
          r * 0.762,
          pick(indoors ? [0xdb975a, 0xe3c398, 0x95622b] : [0xca6923, 0x322416, 0x996235, 0xdfbe92]),
          yaw,
        );
      } else pebble(x, y + r * 0.19, z, 1.35 * r, r * 0.71, r * 0.976, pick(shades), yaw, 0, rng() - 0.5);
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
  // A second grid is only 25 cm across. At 8 mm individual cotton
  // fibres, salt flakes and grit have silhouettes and can cast contact shade.
  const firstFine = layers.length;
  const fibre = batch(shapes.box, 1400),
    crystal = batch(shapes.pebble, 1250);
  const close = layers.splice(firstFine);
  let prev;
  function grit(p, feet) {
    const visible = p.y - feet < 0.038 && (feet >= 0 || (p.x > 1.66 && p.x < 9.64));
    for (const mesh of close) mesh.visible = visible;
    if (!visible) return;
    const ix = Math.floor(p.x * 20),
      iz = Math.floor(p.z * 20);
    const floor = floors[floorIndex(feet)];
    const cell = ix + 2048 * iz + 2000000 * floor;
    if (prev === cell) return;
    prev = cell;
    for (const mesh of close) mesh.count = 0;
    for (let i = ix - 2; i <= ix + 2; i++)
      for (let j = iz - 2; j <= iz + 2; j++) {
        seed = (Math.imul(i + 9601, 31543) ^ Math.imul(j - 8521, 773545) ^ Math.floor(floor * 1034)) >>> 0;
        for (let k = 0; k < 38; k++) {
          const x = (i + rng()) * 0.05,
            z = (j + rng()) * 0.05,
            base = elevation(x, z, floor),
            y = base === -0.12 ? base + markHeight(x, z) : base;
          const r = 0.000041 + 0.00043 * rng() ** 4;
          if (k % 11 === 0) {
            const a = rng() * pi * 2,
              t = pick([0xa16a44, 0x684841, 0x8d9ca3, 0xe4bf81]),
              curl = rng() - 0.5;
            let X = x,
              Z = z;
            for (let l = 0; l < 8; l++) {
              const angle = a + curl * l,
                dx = 0.00036 * Math.cos(angle),
                dz = -0.00036 * Math.sin(angle);
              fibre(X + dx * 0.5, y + 0.000031, Z + dz * 0.5, 0.000381, 0.000048, 0.000067, t, angle);
              X += dx;
              Z += dz;
            }
          } else
            crystal(
              x,
              y + r * 0.21,
              z,
              r * 1.36,
              r * 0.708,
              r * 0.982,
              k % 5 ? pick(shades) : 0xf5deae,
              rng() * pi,
              0,
              rng() - 0.5,
            );
        }
      }
    for (const mesh of close) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  }
  return (feet) => {
    paint(eye.position, feet);
    grit(eye.position, feet);
    const p = eye.position,
      active = p.y - feet < 0.56;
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
