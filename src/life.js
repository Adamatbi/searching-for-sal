import * as T from 'three';
import {
  scene,
  eye,
  V,
  material,
  pi,
  rand,
  canvas,
  textures,
  plane,
  pick,
  add,
  box,
  ball,
} from './render.js';
import { steam, lights, citizens, cream, iron } from './block.js';
const walkOns = [],
  puffs = [],
  drift = [];
export function person(map, h, x, y, z) {
  const img = textures[map].image;
  const plane = new T.Mesh(new T.PlaneGeometry(1, 1), material(map, 'card'));
  plane.scale.set((h * img.width) / img.height, h, 1);
  plane.position.set(x, y + h / 2, z);
  plane.layers.enable(1);
  scene.add(plane);
  const shade = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: textures.pool,
      transparent: true,
      depthWrite: false,
      color: 0x080502,
      opacity: 0.89,
    }),
  );
  shade.rotation.x = -pi / 2;
  shade.scale.set(h * 0.72, h * 0.36, 1);
  shade.position.set(x, y + 0.003, z);
  scene.add(shade);
  walkOns.push(plane);
  plane.shade = shade;
  return plane;
}
function leafArt() {
  canvas('maple', 128, 128, (c, w, h) => {
    c.translate(64, 64);
    c.scale(6, 6);
    let path = new Path2D(
      'M0 4 L-5 5 -4 3 -8 1 -7 0 -9 -2 -7 -2 -7 -5 -5 -4 -4 -5 -2 -2 -3 -7 -1 -6 0 -10 1 -6 3 -7 2 -2 4 -5 4 -3 7 -4 6 -2 8 -2 7 -1 8 1 3 3 4 5Z',
    );
    let g = c.createLinearGradient(-4, -6, 5, 6);
    g.addColorStop(0, '#fffee7');
    g.addColorStop(1, '#b47349');
    c.fillStyle = g;
    c.fill(path);
    c.strokeStyle = '#ffe4aa';
    c.lineWidth = 0.25;
    c.stroke(new Path2D('M.5 9 Q-.5 5 0 -9 M0 3L-6 -3M0 3L6 -3M0 0L-2 -5M0 1L2 -5M0 3L-4 4M0 3L4 4'));
    c.clip(path);
    c.fillStyle = '#672a1990';
    for (let i = 0; i < 120; i++) c.fillRect(rand(-9, 9), rand(-8, 5), 0.36, 0.36);
  });
  canvas('pool', 128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [
      [0, 1],
      [0.15, 0.77],
      [0.47, 0.31],
      [1, 0],
    ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  canvas('mist', 128, 128, (c) => {
    for (let i = 0; i < 96; i++) {
      const t = rand(0, 2 * pi),
        r = rand(0, 44),
        d = rand(7, 51);
      c.globalAlpha = 0.31 * (1 - r / 51);
      c.drawImage(textures.pool.image, 64 + r * Math.cos(t) - d / 2, 64 + r * Math.sin(t) - d / 2, d, d);
    }
  });
}
export function litter() {
  leafArt();
  const colors = [0xe96617, 0xffbb25, 0xb14412, 0x8d210d, 0xec9122];
  for (let i = 0; i < 1850; i++) {
    let x = rand(-3.8, 15),
      z = rand(-19, 14);
    if (i % 2) x = pick([1.54, 9.65, -3.53]) + rand(-0.56, 0.56);
    const y = x > 1.66 && x < 9.64 ? -0.12 : 0;
    const w = rand(0.047, 0.196);
    plane(
      x,
      y + rand(0.008, 0.017),
      z,
      w,
      w,
      pick(colors),
      'maple',
      rand(0, pi * 2),
      -pi * 0.5 + rand(-0.1, 0.1),
      rand(-0.087, 0.087),
    );
  }
  for (let i = 0; i < 2900; i++) {
    const x = rand(-3.9, 1.61),
      z = rand(-14, 11),
      r = rand(0.001, 0.016);
    add('pebble', x, 0.001, z, r, 0.4 * r, r, pick([0x584225, 0x654a31, 0x906d3b, 0xbc9863]));
  }
  for (let i = 0; i < 18; i++) {
    const x = rand(-3.5, 1.3),
      z = rand(-12, 9);
    plane(x, 0.007, z, 0.102, 0.145, 0xdcc99d, 'flyer', rand(0, pi), -pi / 2);
  }
}
export function animateStreet() {
  // Depth-tested luminous halos. The surrounding buildings occlude each one.
  for (const [p, w, h] of lights) {
    const m = new T.SpriteMaterial({
      map: textures.pool,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      color: 0xffb348,
      opacity: 0.36,
    });
    const s = new T.Sprite(m);
    s.position.copy(p);
    s.scale.set(w, h, 1);
    scene.add(s);
    drift.push({ s, p, w, h });
  }
  for (const [p, r] of steam)
    for (let i = 0; i < 22; i++) {
      const s = new T.Sprite(
        new T.SpriteMaterial({ map: textures.mist, transparent: true, depthWrite: false, color: 0xffecd8 }),
      );
      scene.add(s);
      puffs.push({ p, r, s, i });
    }
  for (const [i, x, z, h] of citizens) person('person' + i, h, x, 0, z);
  const leaf = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ side: T.DoubleSide, map: textures.maple, alphaTest: 0.48 }),
    123,
  );
  leaf.frustumCulled = false;
  const origins = [];
  for (let j = 0; j < leaf.count; j++) {
    leaf.setColorAt(j, new T.Color(pick([0xffb02c, 0xff8834, 0xf46c19, 0xf6ae31])));
    origins.push([rand(-3, 11), rand(-18, 13), rand(0.4, 1.4), rand(0.04, 0.17)]);
  }
  scene.add(leaf);
  const dust = new T.BufferGeometry(),
    motion = new T.Object3D();
  dust.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 1050 }, () => [rand(-11, 15), rand(0.1, 5), rand(-18, 13)]).flat(),
      3,
    ),
  );
  const mote = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.016,
      map: textures.pool,
      blending: T.AdditiveBlending,
      color: 0xffd98a,
      depthWrite: false,
      transparent: true,
      opacity: 0.61,
    }),
  );
  scene.add(mote);
  return (t) => {
    for (const m of walkOns) {
      m.rotation.y = Math.atan2(eye.position.x - m.position.x, eye.position.z - m.position.z);
      m.visible = m.shade.visible = m.position.distanceTo(eye.position) > 0.26 * m.scale.y;
    }
    mote.position.set(Math.sin(t * 0.31) * 0.53, Math.cos(t * 0.64) * 0.15, Math.cos(t * 0.31) * 0.6);
    for (const { p, r, s, i } of puffs) {
      const f = (i / 22 + t * 0.21) % 1,
        angle = 7 * i + 3 * t;
      s.position.set(
        p.x + r * (0.238 * f + 0.14 * Math.sin(angle) * f + 0.085 * Math.sin(i * 21 - t)),
        p.y + f * r * 2.28,
        p.z + r * (0.135 * Math.cos(angle) - f * 0.36),
      );
      s.material.opacity = 0.31 * Math.min(f * 8, 1) * (1 - f);
      s.material.rotation = angle * 0.19;
      s.scale.setScalar((0.412 + 1.25 * f) * r);
    }
    for (const { s, p, w } of drift) {
      s.position
        .copy(eye.position)
        .sub(p)
        .normalize()
        .multiplyScalar(w * 0.17)
        .add(p);
      s.material.opacity = 0.29 + 0.029 * Math.sin(6 * t + p.x);
    }
    origins.forEach(([x, z, v, w], j) => {
      const r = t * v + j * 0.9,
        f = (r * 0.135) % 1;
      motion.position.set(
        x + 0.58 * Math.sin(1.62 * r),
        5.4 - 5.33 * f + Math.sin(r * 2.56) * 0.09,
        z + 0.92 * f + 0.21 * Math.sin(1.82 * r),
      );
      motion.rotation.set(r * 1.82, r * 2.46, r);
      motion.scale.setScalar(w * Math.min(1, f * 8, (1 - f) * 12));
      motion.updateMatrix();
      leaf.setMatrixAt(j, motion.matrix);
    });
    leaf.instanceMatrix.needsUpdate = true;
  };
}
