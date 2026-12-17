import { crossingsAt, center } from './ends.js';
import * as T from 'three';
import { scene, material, shapes, pi } from './render.js';

// Reuse the parked cars' curved panels. Wheels, trim and lights on the
// passing cars need only the detail visible from the end of the block.
export function crossings() {
  const batches = new Map(),
    cars = [];
  const layouts = [
    [crossingsAt[0], -6.52, [-73, -34, 5, 22, 61]],
    [crossingsAt[1], 6.78, [-50, -27, -16, 39]],
  ];
  const paint = [0x522b24, 0xf9b218, 0x88949c, 0x275065, 0xb9b6a9, 0x272933, 0xf8ac1d];
  const dark = 0x191a1d,
    silver = 0xb9b2a3;
  for (const [lane, speed, offsets] of layouts) {
    offsets.forEach((offset, i) => {
      const car = { lane, speed, offset, x: 0, y: 0, sin: 0, cos: 1 };
      cars.push(car);
      const root = new T.Matrix4()
        .makeRotationY((Math.sign(speed) * pi) / 2)
        .setPosition(center, -0.139, lane);
      function part(kind, c, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rx = 0, rz = 0, mode = 'ledge') {
        const key = kind + mode;
        if (!batches.has(key)) batches.set(key, { kind, mode, parts: [] });
        const local = new T.Matrix4()
          .makeRotationFromEuler(new T.Euler(rx, 0, rz))
          .scale(new T.Vector3(w, h, d))
          .setPosition(x, y, z);
        const pose = root.clone().multiply(local);
        const instance = { car, pose, base: pose.clone(), c };
        batches.get(key).parts.push(instance);
        return instance;
      }
      const k = (i + (lane > 0 ? 3 : 0)) % paint.length,
        cab = k === 1 || k === 6,
        color = paint[k];
      const box = (...p) => part('box', ...p);
      for (const panel of ['bonnet', 'flank', 'roof', 'nose', 'tail'])
        part(panel, color, 0, 0, 0, 1, 1, 1, 0, 0, 'metal');
      box(0x2f2c2a, 0, 0.33, 2.437, 1.764, 0.053, 0.022);
      for (let row = 0; row < 5; row++) box(silver, 0, 0.434 + row * 0.037, 2.451, 0.739, 0.011, 0.013);
      box(0xdca55b, 0, 0.487, -2.457, 0.373, 0.17, 0.028);
      for (const panel of ['windows', 'sideglass']) part(panel, 0x292e3b, 0, 0, 0, 1, 1, 1, 0, 0, 'glass');
      // Dark chassis, sunken grille, side pillars and illuminated lamps.
      box(dark, 0, 0.25, 0, 1.63, 0.12, 4.49);
      box(dark, 0, 0.487, 2.421, 0.82, 0.27, 0.041);
      box(0xffd374, 0, 0.39, 2.453, 0.348, 0.144, 0.026);
      box(silver, 0, 0.314, -2.454, 1.57, 0.044, 0.053);
      for (const side of [-1, 1]) {
        box(0x332e27, 0.951 * side, 0.317, 0.026, 0.035, 0.061, 2.309);
        for (const q of [-0.91, 0.088]) box(silver, side * 0.956, 0.8, q, 0.027, 0.042, 0.191);
        box(color, 0.883 * side, 0.966, 0.785, 0.225, 0.129, 0.168);
        box(0x19191c, 0.805 * side, 1.173, -0.21, 0.074, 0.598, 0.095, 0, side * 0.264);
        box(silver, 0.925 * side, 0.893, 0, 0.025, 0.021, 2.745, 0.029);
        for (const end of [-1, 1]) {
          box(
            end > 0 ? 0xffe2b1 : 0xe03823,
            0.568 * side,
            0.59,
            end > 0 ? 2.405 : -2.437,
            0.41,
            0.149,
            0.047,
            0,
            0,
            'glow',
          );
          const z = 1.454 * end;
          part('pole', dark, 0.842 * side, 0.335, z, 0.674, 0.239, 0.674, 0, pi / 2);
          part('pole', silver, 0.967 * side, 0.335, z, 0.397, 0.014, 0.397, 0, pi / 2);
          part('pole', dark, 0.98 * side, 0.335, z, 0.353, 0.018, 0.353, 0, pi / 2);
          part('pole', silver, 0.992 * side, 0.335, z, 0.117, 0.023, 0.117, 0, pi / 2);
          // A pair of wheel diameters and a third spoke. Rotate about the
          // hub in the road plane before tipping the car onto the slope.
          for (let t = 0; t < 3; t++) {
            const angle = (t * pi) / 3;
            box(silver, 0.997 * side, 0.335, z, 0.017, 0.381, 0.039, angle).spoke = true;
          }
        }
        if (cab) {
          box(dark, side * 0.947, 0.685, 0, 0.016, 0.043, 2.092);
          part('pole', dark, 0.955 * side, 0.493, 0.489, 0.255, 0.016, 0.255, 0, pi / 2);
        }
      }
      if (cab) {
        box(dark, 0, 1.577, -0.113, 0.744, 0.118, 0.449);
        box(0xffcc59, 0, 1.69, -0.113, 0.657, 0.171, 0.341, 0, 0, 'glow');
      } else if (k === 2 || k === 5) {
        for (const z of [-0.7, 0.03]) box(dark, 0, 1.55, z, 1.32, 0.066, 0.068);
        box(k === 2 ? 0x855739 : 0xafb5b9, 0, 1.727, -0.32, 0.986, 0.321, 1.306);
      }
    });
  }
  // A single instanced draw per panel or fixture across both intersections.
  const groups = [];
  for (const { kind, mode, parts } of batches.values()) {
    const mesh = new T.InstancedMesh(shapes[kind], material('white', mode), parts.length);
    mesh.frustumCulled = false;
    mesh.layers.enable(1);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.forEach(({ c }, i) => mesh.setColorAt(i, new T.Color(c).convertLinearToSRGB()));
    scene.add(mesh);
    groups.push({ mesh, parts });
  }
  const birds = flock();
  function update(t) {
    birds(t);
    for (const car of cars) {
      // The side street meets another avenue one block away. Follow the
      // inside of the bend and keep driving past the last rowhouse.
      const p = car.offset + t * car.speed;
      const u = p - 160 * Math.floor((p + 80) / 160);
      const radius = 6.35,
        approach = 46.114,
        turn = Math.max(0, Math.abs(u) - approach);
      const curve = Math.min(pi / 2, turn / radius);
      const heading = -Math.sign(car.lane * u) * curve;
      car.x = Math.sign(u) * (Math.min(approach, Math.abs(u)) + radius * Math.sin(curve));
      car.z = car.lane + Math.sign(car.lane) * (radius * (1 - Math.cos(curve)) + turn - radius * curve);
      car.sin = Math.sin(heading);
      car.cos = Math.cos(heading);
      car.angle = -p / 0.337;
      car.spin = Math.sin(car.angle);
      car.roll = Math.cos(car.angle);
    }
    for (const { mesh, parts } of groups) {
      for (let j = 0; j < parts.length; j++) {
        const { pose, base, car, spoke } = parts[j];
        const a = base.elements,
          b = pose.elements;
        const cos = spoke ? car.roll : car.cos,
          sin = spoke ? car.spin : car.sin;
        for (let k = 0; k < 12; k += 4) {
          const x = a[k] * cos - a[k + 1] * sin;
          b[k] = x * car.cos + a[k + 2] * car.sin;
          b[k + 1] = a[k] * sin + a[k + 1] * cos;
          b[k + 2] = -x * car.sin + a[k + 2] * car.cos;
        }
        const x = a[12] - center,
          z = a[14] - car.lane;
        b[12] = center + car.x + x * car.cos + z * car.sin;
        b[13] = a[13];
        b[14] = car.z - x * car.sin + z * car.cos;
        mesh.setMatrixAt(j, pose);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  update(0);
  return update;
}

// A small flock wheels over the avenue. Wings bend at the wrist on the
// upstroke and trail behind the shoulders while the birds coast.
function flock() {
  const count = 9;
  const vertices = new Float32Array(count * 18 * 3 * 3);
  const geometry = new T.BufferGeometry();
  const positions = new T.BufferAttribute(vertices, 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: 0x584842, side: T.DoubleSide }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (t) => {
    let n = 0;
    for (let i = 0; i < count; i++) {
      const phase = 0.54 * t + 0.106 * i + 2.75;
      const r = 8.33 + 1.69 * Math.cos(4.18 * i),
        sin = Math.sin(phase),
        cos = Math.cos(phase);
      const x = 5.8 + r * cos,
        y = 14.83 + 1.86 * Math.sin(2.73 * i) + 1.55 * Math.cos(2 * phase),
        z = -48 + (r + 3.7) * sin;
      // Keep the long axis tangent to the turn.
      const heading = Math.atan2(-r * sin, (r + 3.7) * cos),
        dx = Math.sin(heading),
        dz = Math.cos(heading);
      const flap =
        0.47 *
        Math.sin(23 * t + 2.43 * i) *
        Math.min(1, Math.max(0, 1.5 * Math.sin(t * 1.27 + i * 0.64) + 0.4));
      function v(u, h, w) {
        vertices[n++] = x + u * dz + w * dx;
        vertices[n++] = y + h + 0.33 * u;
        vertices[n++] = z - u * dx + w * dz;
      }
      for (const sign of [-1, 1]) {
        // Body and long fork of the tail.
        v(0, 0.024, 0.32);
        v(sign * 0.079, 0, -0.02);
        v(0, -0.084, -0.02);
        v(0, 0.024, 0.32);
        v(sign * 0.079, 0, -0.02);
        v(0, 0.086, -0.02);
        v(0, -0.084, -0.02);
        v(sign * 0.079, 0, -0.02);
        v(0, 0.016, -0.317);
        v(0, 0.086, -0.02);
        v(sign * 0.079, 0, -0.02);
        v(0, 0.016, -0.317);
        v(sign * 0.079, 0, -0.02);
        v(sign * 0.103, 0.013, -0.315);
        v(0, 0, -0.242);
        const wrist = 0.067 + flap * 0.39,
          tip = flap - 0.084;
        v(0, 0.033, 0.137);
        v(0, 0.035, -0.127);
        v(0.37 * sign, wrist, 0.094);
        v(0, 0.035, -0.127);
        v(0.37 * sign, wrist - 0.011, -0.104);
        v(0.37 * sign, wrist, 0.094);
        v(0.37 * sign, wrist - 0.011, -0.104);
        v(0.37 * sign, wrist, 0.094);
        v(0.721 * sign, tip, -0.126);
        v(0.37 * sign, wrist - 0.011, -0.104);
        v(0.61 * sign, tip, -0.197);
        v(0.721 * sign, tip, -0.126);
      }
    }
    positions.needsUpdate = true;
  };
}
