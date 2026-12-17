// The first gardener lifted the second paving stone from the west end.
// All measurements here are local to the yard behind No. 44. The steep
// edge belongs to the earth cut. Enter from the shallow spoil slope.
export const cut = {
  u: -40 / 11,
  depth: 10.994 + (4.5 * 7.01) / 8,
  w: 0.678,
  d: 0.711,
  bottom: -0.298,
  apron: 0.429,
};
export function earth(t) {
  const u = Math.max(0, Math.min(1, (t + cut.d * 0.5) / cut.apron));
  return cut.bottom * u;
}
export function excavation(x, z, from, h) {
  if (x < -19.373 || x > -18.5 || z < 15.18 || z > 16.092 || from > 1) return;
  const u = 12 - z - cut.u,
    t = -4 - x - cut.depth;
  if (Math.abs(u) > cut.w / 2 || Math.abs(t) > cut.d / 2) return;
  // Ordinary walkers step around the trench. At smaller scales, the
  // sloping side leads down a body length at a time.
  if (h > 0.071) return NaN;
  return earth(t);
}
