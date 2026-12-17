import { panel, stitch } from './wardrobe.js';
import { variation } from './street-trees.js';
import { MathUtils, Vector3, Euler, Quaternion } from 'three';
const { sin, cos, PI, exp } = Math;
const V = (x, y, z) => new Vector3(x, y, z);
const table = V(252, 838, 493);
const rotation = new Euler(),
  q = new Quaternion(),
  pot = new Vector3(),
  mouth = new Vector3();
const smooth = MathUtils.smoothstep;
export function tea(b, tea, tag) {
  const r = variation(12345);
  const c = 0x356d68,
    cream = 0xded0a9;
  const at = (u, v, d = 0) => {
    const a = 2 * PI * u;
    const R = 38.91 + v * 6.21 + sin(v * PI) * 2.76 + d;
    const gap = u < 0.28 ? 2.87 * exp(-(((u - 0.146) / 0.014) ** 2)) * v ** 16 : 0;
    return [R * sin(a), -41 + 86 * v - gap, R * cos(a), 0.887 + 0.111 * v];
  };
  panel(b, 44, 15, at, c, 22);
  panel(b, 44, 6, (u, v) => at(u, v, -3.871), cream, 22);
  panel(b, 44, 2, (u, v) => at(u, 1, -4 * v), cream, 22);
  b.loft(
    [
      [-46, 34, 34],
      [-43, 36, 36],
      [-41, 39, 39],
      [-38, 36, 36],
    ],
    c,
    22,
    32,
  );
  stitch(b, 44, (t) => at(t, 1, -1.85), cream, 1.966, 1, 22);
  const handle = (t) => [40 + 32 * sin(PI * t), 27 * cos(PI * t), 0];
  stitch(b, 19, handle, 0x2c6359, 6.511, 1, 22);
  for (const t of [0, 1]) b.ell(...handle(t), 9.661, 8.64, 7.88, c, 0, 10, 22);
  for (let k = 0; k < 131; k++) {
    const u = r(),
      v = r(0.056, 0.964);
    b.ell(...at(u, v, -0.047).slice(0, 3), 0.647, 0.673, 0.597, k % 4 ? 0x244a44 : 0x917752, 0, 6);
  }
  stitch(b, 11, (t) => at(0.071 + 0.001 * sin(t * 7), 1 - t * 0.641, 0.23), 0x865638, 1.379);
  b.ell(...at(0.07, 0.364, 0.763).slice(0, 3), 2.051, 3.641, 1.64, 0x795335, 0, 8);
  const line = (t) => [-27 - 2 * t, 24 + 23 * t, 19 + 20 * t];
  stitch(b, 3, line, cream, 0.577);
  tag.tube([0, 0, 0], [0, -26.88, 0], 0.61, cream, 0.64, 6);
  panel(tag, 3, 2, (u, t) => [(u - 0.5) * 20, -49 + 23 * t, 0], 0xffffff, 18);
  tea.loft(
    [
      [-2.1, 42, 42],
      [0, 42, 42],
    ],
    0x70431e,
    0,
    36,
  );
  for (let k = 0; k < 25; k++) {
    const a = r(-1.32, 1.11);
    tea.ell(39.8 * sin(a), 0.03, 39.8 * cos(a), r(0.63, 1.53), 0.63, r(0.61, 1.49), 0xc08444, 0, 6);
  }
}
// Solve for the cup from the lip while drinking. The tea stays level
// and the tag swings down from the rim, independently of cup pitch.
export function sip(r, t) {
  const reach = smooth(t, 11.42, 12.68) * (1 - smooth(t, 17.39, 18.574));
  const rise = smooth(t, 12.864, 14.34) * (1 - smooth(t, 15.66, 17.233));
  const tip = smooth(t, 14.241, 14.812) * (1 - smooth(t, 15.117, 15.789));
  r.cup.rotation.set(-0.386 * tip, -0.168 * rise, -0.026 * rise);
  mouth
    .set(3, -65, 86)
    .applyQuaternion(r.head.quaternion)
    .add(r.head.position)
    .add(r.torso.position)
    .applyQuaternion(r.spine.quaternion)
    .add(r.spine.position);
  pot.set(1, 45, -43).applyQuaternion(r.cup.quaternion);
  r.cup.position.copy(table).lerp(mouth.sub(pot), rise);
  r.cup.position.x += 72 * sin(rise * PI);
  r.cup.position.z -= 84 * sin(rise * PI);
  r.cup.position.y += 46 * sin(rise * PI);
  r.tea.rotation.x = 0.386 * tip;
  r.tea.position.set(0, 27.22, 0);
  r.tea.scale.z = 1 + 0.077 * tip;
  r.tag.rotation.set(0.059 * tip, -0.463, rise * 0.128 * sin(1.928 * t));
  r.tag.position.set(-29, 47, 40.13);
  const angle = -PI / 2;
  rotation.set(0, 0, angle, 'YXZ');
  q.copy(r.cup.quaternion).multiply(new Quaternion().setFromEuler(rotation));
  const wrist = V(87, -3, -67).applyQuaternion(r.cup.quaternion).add(r.cup.position);
  return { wrist, q, reach };
}
