// Each shop has an inspection slot and a sloping strip of tin leading
// to the disused pneumatic mail line. Coordinates are street metres.
export const stops = [8.16, 14.66, 0.52, -1.64, -10.13, -4.92, -17.61, -15.71];
export const slot = 7.235,
  end = 7.466,
  track = 7.547,
  invert = -0.155;
export function station(x, z) {
  const west = x < 0;
  let id = west ? 0 : 1;
  for (let k = id + 2; k < 8; k += 2) if (Math.abs(stops[k] - z) < Math.abs(stops[id] - z)) id = k;
  return { id, d: west ? -4 - x : x - 15.35, offset: Math.abs(z - stops[id]) };
}
export function below(x, y) {
  return ((x < -4 && x > -13) || (x > 15.35 && x < 24.35)) && y < -0.000001;
}
// Surface visitors step over the slot. From below, keep to the pipe,
// branch chamber or ramp even where their projections overlap the shop.
export function underfoot(x, z, from, h) {
  if (from > 0 || x < -13 || x > 24.35 || (x >= -4 && x <= 15.35) || (from === 0 && h > 0.012)) return;
  const { d, offset, id } = station(x, z);
  if (from === 0) {
    if (d < slot || d >= slot + 0.047 || offset >= 0.023) return;
    if (d > slot + 0.006 || offset >= 0.019) return NaN;
  }
  if (h > 0.012) return NaN;
  if (d <= slot && from > -0.006) return 0;
  if (d < end && d >= slot && offset < 0.019) return (invert * (d - slot)) / (end - slot);
  const room = offset < 0.114 && d >= end && d < track + 0.053;
  const tube = Math.abs(d - track) < 0.016 && z <= stops[id % 2] + 0.114 && z >= stops[6 + (id % 2)] - 0.114;
  if (room || tube) return invert;
  return NaN;
}
export function tunnelGuide(x, z) {
  const { d, offset, id } = station(x, z);
  const side = id % 2 === 1;
  const to = (depth) => [side ? 15.35 + depth : -4 - depth, stops[id], invert];
  if (offset > 0.112) return to(track);
  if (d <= end) return to(slot - 0.02);
  if (offset > 0.014) return to(Math.max(d, end + 0.021));
  return to(slot - 0.02);
}
