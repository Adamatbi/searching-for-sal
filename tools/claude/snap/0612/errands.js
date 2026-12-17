// Each entry ends at a destination, in metres, with a facing angle, time
// spent there, gesture and any intermediate points around sidewalk furniture.
import { CatmullRomCurve3, Vector3, MathUtils } from 'three';

const plans = [
  // A bag of groceries is heavy. Rest by the newsstand, look at the toy
  // display, wait for a cab, then decide to take the long way home.
  [
    [13.61, 0.62, -2.16, 8, 'nod', [13.72, -4], [14.28, -1.35]],
    [14.46, 9.72, 1.48, 14, 'window', [13.28, 4.71]],
    [11.45, 12.94, -1.51, 16, 'traffic', [13.2, 12.3]],
    [14.52, 4.04, 1.87, 6, 'window', [12.89, 9.6]],
    [14.29, -8.88, 1.29, 12, 'window', [14.02, 0], [14.4, -2.31]],
  ],
  // Study a book in the lit window, stop for a word at the café, try to
  // hail a cab. Cut back to the shop entrance to wait out the rain.
  [
    [-3.23, -15.46, -1.31, 15, 'window', [-2.59, -13.73]],
    [-0.84, -9.38, -1.82, 6, 'wave', [-0.89, -13.87]],
    [-1.74, -2.13, -1.94, 10, 'watch', [-0.42, -5.11]],
    [-2.54, -2.86, -1.13, 12, 'nod'],
    [0.31, -8.79, 1.37, 13, 'taxi', [-0.38, -3.44]],
    [-3.01, -18.62, -1.62, 11, 'watch', [-0.106, -10.44], [-0.095, -13.61], [-1.23, -17.22]],
  ],
  // Jogging intervals punctuated by a stretch, checking a wristwatch,
  // waving to Manny and a long pause to browse the record shop.
  [
    [-1.29, 14.11, 0.12, 4, 'wave', [-1.01, 2.22], [-0.94, 7.16]],
    [-2.94, 10.47, -1.57, 10, 'window', [-2.73, 12.91]],
    [-0.87, -0.23, 2.26, 6, 'watch', [-0.83, 7.77], [-1.01, 4.34]],
    [-0.18, 9.26, 1.32, 5, 'stretch', [-0.49, 3.73]],
    [-2.19, 4.66, -1.17, 7, 'window', [-1.33, 6.73]],
    [-2, 0.28, 2.85, 8, 'stretch', [-1.02, 3.17], [-1.19, 1.34]],
  ],
];
const { clamp, smoothstep } = MathUtils;
const turn = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
const at = ([x, z]) => new Vector3(x, 0, z);
const bearing = (v) => Math.atan2(v.x, v.z);
const schedules = plans.map((plan, i) => {
  let time = 0,
    distance = 0;
  const stages = plan.map(([x, z, yaw, pause, gesture, ...via], j) => {
    const from = plan[(j + plan.length - 1) % plan.length];
    const curve = new CatmullRomCurve3([at(from), ...via.map(at), at([x, z])]);
    const length = curve.getLength();
    const speed = Math.min([0.96, 1.21, 2.14][i], length * 0.9);
    const walk = length / speed + 0.57;
    const stage = { curve, time, distance, walk, speed, gesture, yaw, pause, prior: from[2] };
    time += walk + pause;
    distance += length;
    return stage;
  });
  return { stages, duration: time };
});

// Ramp the velocity on arrival and departure. Stride follows arc length
// along each curved route, so the feet also come to rest at the destination.
export function errand(id, t) {
  const { stages, duration } = schedules[id - 3];
  const local = t % duration;
  const stage = stages.findLast((s) => s.time <= local);
  const { curve, time, distance, walk, speed, gesture, yaw, pause, prior } = stage;
  const age = local - time;
  const u = Math.min(age, walk),
    ramp = 0.57;
  const run =
    (u < ramp ? (u * u) / (2 * ramp) : u - ramp / 2 - Math.max(0, u - walk + ramp) ** 2 / (2 * ramp)) * speed;
  const f = clamp(run / curve.getLength(), 0, 1);
  const facing = bearing(curve.getTangentAt(f));
  const heading = turn(
    turn(prior, facing, smoothstep(age, 0, 0.65)),
    yaw,
    smoothstep(age, walk - 0.36, walk + 0.43),
  );
  const drive = Math.min(1, age / ramp, (walk - u) / ramp);
  const stop = age - walk;
  const action = smoothstep(stop, 0, 0.89) * (1 - smoothstep(stop, pause - 1.11, pause));
  const { x, z } = curve.getPointAt(f);
  return { x, z, heading, drive, action, gesture, stop, meters: distance + run };
}
