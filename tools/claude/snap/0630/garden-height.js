// All values are world metres. Both mesh construction and walking sample
// the same plank profile, so a small explorer stays on top of the bridge.
export const beds = [
  [1.06, -0.84, 1],
  [1.06, -11.2, 1],
  [1.06, -20.6, 1],
  [1.06, 12.35, 1],
  [10.6, 10.2, 0.93],
  [10.6, 1.9, 0.93],
  [10.6, -6.12, 0.93],
  [10.6, -17.1, 0.93],
];
export const bridge = { x: 0.673, z: -0.605, halfLength: 0.215, halfWidth: 0.073, arch: 0.089 };
export const soil = 0.018;
export function deckHeight(z) {
  const t = (z - bridge.z) / bridge.halfLength;
  return soil + 0.003 + bridge.arch * Math.max(0, 1 - t * t);
}
// Cross the worn end of a pit on a fan of washed-out soil. The
// stepping-stones and the planting clearings are the flat parts. Lift
// the earth at the root flare, with broad little ridges between roots.
export function loam(u, v) {
  const edge = Math.max(0, Math.min(1, (0.555 - Math.abs(u)) * 17, (0.815 - Math.abs(v)) * 20));
  const r2 = u * u + v * v * 0.78;
  if (r2 >= 0.143) return 0.00024 + (soil - 0.00024) * edge;
  const lift = 1 - r2 / 0.143;
  return soil + lift * (0.093 + 0.016 * Math.sin(44 * u + 19 * v) + 0.011 * Math.cos(39 * v - 24 * u));
}
export function gardenHeight(x, z) {
  if (Math.abs(x - bridge.x) < bridge.halfWidth && Math.abs(z - bridge.z) < bridge.halfLength)
    return deckHeight(z);
  if (Math.abs(x - 1.06) > 0.555 && Math.abs(x - 10.6) > 0.517) return null;
  for (const bed of beds) {
    const s = bed[2];
    if (Math.abs(x - bed[0]) < 0.555 * s && Math.abs(z - bed[1]) < 0.815 * s)
      return loam((x - bed[0]) / s, (z - bed[1]) / s) * s;
  }
  return null;
}
