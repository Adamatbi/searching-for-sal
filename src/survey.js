// The closed local runs below the bakery vault. All openings use this
// survey for their stonework, standing surfaces, hint paths and climb.
import { hatchX, crossing, feederY } from './conduit.js';
export const platform = -5.52,
  ledge = platform + 0.261,
  south = 8.54,
  north = -13.67;
export const grateLevel = -0.118;
export const grates = [
  [9.18, -9.46],
  [2.146, -6.88],
  [2.146, 6.15],
];
export const openings = [-10.374, 0.262, 5.89];
export const exchange = [hatchX, crossing, feederY];
export const shrineZ = -3.46;
export const altar = [3.893, shrineZ, ledge],
  step = [3.766, shrineZ, platform];
// One slot opens over a narrow maintenance shelf, level with the
// rolled inscription on the web. No access to the line itself.
export const drainZ = 1.881;
export const railStep = [9.816, drainZ, platform + 0.0048];
export const recess = [9.904, drainZ, platform - 1.013];
export const scuppers = [-11.14, -7.514, -3.894, drainZ, 5.753];
export const inLocal = (y) => y < -3.55;
// Headings under the street. The shelf of lost property is the Slate to
// the people who keep it, after what it is made of.
export function platformName(x, z, y) {
  if (y < platform - 0.337) return 'Hudson – Perry, signal shelf';
  if (y > platform + 0.19) return 'Lost Property, the Slate';
  return x < 4.64 ? 'Hudson Street storm drain' : 'Hudson – Perry, closed platform';
}
export function stationFloor(x, z, from, h) {
  if (!inLocal(from)) return;
  if (from > platform + 0.159) {
    return h <= 0.071 && z > shrineZ - 0.856 && z < shrineZ + 0.856 && x > 3.843 && x < 4.643 ? ledge : NaN;
  }
  if (from < platform - 0.33)
    return h <= 0.071 && x > 9.868 && x < 9.974 && Math.abs(z - drainZ) < 0.609 ? recess[2] : NaN;
  if (x > 9.754 && x <= 9.824 && h <= 0.071 && scuppers.some((a) => Math.abs(a - z) < 0.062))
    return railStep[2];
  if (x < 1.398 || x > 9.754 || z < north || z > south) return NaN;
  if (x > 9.4765) return platform + 0.0048;
  const pier = Math.round((z + 2.028) / 5.122);
  if (
    pier >= -2 &&
    pier <= 2 &&
    Math.abs(x - 8.147) < 0.2164 &&
    Math.abs(z - (5.122 * pier - 2.028)) < 0.2218
  )
    return platform + 0.1395;
  // The shallow trough is lined in worn stone. Lower the eye gently as
  // the explorer wades in, but leave the two granite crosswalks level.
  const lip = Math.max(0, Math.min(1, (0.3527 - Math.abs(x - 2.831)) / 0.1149));
  const bridge = Math.max(
    0,
    Math.min(1, (Math.min(Math.abs(z - 0.262), Math.abs(z - 5.89)) - 0.311) / 0.119),
  );
  return platform - 0.038 * lip * bridge;
}
function passage(p, y, upper, lower, descend, ascend, range = 0.14, rise = 0.22, lean = 0) {
  const up = Math.abs(y - lower[2]) < 0.009;
  const a = up ? lower : upper;
  if (Math.abs(y - a[2]) > 0.009 || Math.hypot(p.x - a[0], p.z - a[1]) > (up ? rise : range)) return;
  return { first: [p.x, p.z, y], upper, lower, up, name: up ? ascend : descend, lean };
}
// Whatever their size, a visitor leaves by a grate ladder. The shaft and
// the cracked load bars above it pass somebody of seven centimetres, so a
// taller visitor shrinks at the foot: fit is the height the way needs.
// Reach grows with the visitor, so the prompt comes up at arm's length.
export const reach = (h) => 0.4 + 0.35 * h;
function wayUp(p, y, h) {
  if (Math.abs(y - platform) > 0.06) return;
  for (const [x, z] of grates)
    if (Math.hypot(p.x - x, p.z - z) < reach(h))
      return {
        first: [p.x, p.z, y],
        upper: [x, z, grateLevel],
        lower: [x, z, platform],
        up: true,
        name: 'Shrink and climb to the street',
        fit: 0.07,
      };
}
export function service(p, y, h) {
  if (y > 0.004) return;
  if (h > 0.071) return wayUp(p, y, h);
  if (h < 0.014) {
    const hatch = passage(
      p,
      y,
      exchange,
      [hatchX, crossing, platform],
      'Down to the local',
      'Up to the Pneumatic',
      0.039,
      0.056,
    );
    if (hatch) return hatch;
  }
  for (const [x, z] of grates) {
    const grate = passage(
      p,
      y,
      [x, z, grateLevel],
      [x, z, platform],
      'Down through the grate',
      'Climb to the street',
      0.219,
      0.236,
    );
    if (grate) return grate;
  }
  if (inLocal(y)) {
    const wire = passage(p, y, railStep, recess, 'Follow the cable', 'Up the cable', 0.061, 0.113);
    if (wire) return wire;
  }
  if (inLocal(y)) return passage(p, y, altar, step, 'Climb down', 'Climb the slate', 0.571, 0.185);
}
export function stationRoute(x, z, y) {
  if (!inLocal(y)) return;
  if (y < platform - 0.33) return [recess[0], drainZ, 'Return along the cable'];
  if (y > platform + 0.159) return [altar[0], altar[1], 'Climb off the slate'];
  const g = x > 4.7 ? grates[0] : z < -0.568 ? grates[1] : grates[2];
  if (x < 4.7 && x > 3.285 && Math.abs(z - shrineZ) < 1.14) return [2.168, z, 'Cross the channel'];
  if (x > 4.7 && x < 7.67 && Math.abs(z + 9.46) > 1.41) return [7.816, z, 'To the platform ladder'];
  return [...g, 'Ladder to Hudson Street'];
}
// The lead passes the middle of the station at :54. Each car is 18.3 m.
// Make a continuous run past the far end before resetting beyond the bend.
export function express(t) {
  const phase = (t + 15) % 60;
  return (phase - 9) * 18 - 2.5;
}
export function surge(t) {
  const phase = (t + 15) % 60;
  return Math.max(0, Math.min(1, (phase - 5.5) / 3, (16.5 - phase) / 2.79));
}
