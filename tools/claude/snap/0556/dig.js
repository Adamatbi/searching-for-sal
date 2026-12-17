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
// A few millimetres of overlap are enough to put the small camera
// behind the faces. Register the actual radial headers once at build time.
const blocks = [],
  stones = new Map();
const bin = (x, z) => Math.floor(x * 25) * 64 + Math.floor(z * 25);
export function header(x, z, yaw) {
  blocks.push({ x, z, s: Math.sin(yaw), c: Math.cos(yaw) });
}
export function looseSoil(e, cast = false) {
  const x = e[12],
    z = e[14],
    y = e[13];
  if (x < -19.42 || x > -18.49 || z < 15.207 || z > 16.09 || y > 0) return;
  const r =
    0.57 *
    Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
  if (r < 0.0019) return;
  const stone = { x, y, z, r, cast };
  const a = r + 0.012;
  for (let j = Math.floor((x - a) * 25); j <= Math.floor((x + a) * 25); j++)
    for (let k = Math.floor((z - a) * 25); k <= Math.floor((z + a) * 25); k++) {
      const id = j * 64 + k;
      if (!stones.has(id)) stones.set(id, []);
      stones.get(id).push(stone);
    }
}
export function excavation(x, z, from, h) {
  if (x < -19.373 || x > -18.5 || z < 15.18 || z > 16.092 || from > 1) return;
  const u = 12 - z - cut.u,
    t = -4 - x - cut.depth;
  if (Math.abs(u) > cut.w / 2 || Math.abs(t) > cut.d / 2) return;
  // Ordinary walkers step around the trench. At smaller scales, the
  // sloping side leads down a body length at a time.
  if (h > 0.071) return NaN;
  const radius = 0.157 * h;
  if (Math.abs(u) > cut.w * 0.5 - 0.026 - radius || t > cut.d * 0.5 - 0.024 - radius) return NaN;
  const ground = earth(t);
  if (t > 0.052)
    for (let b of blocks) {
      const a = u - b.x,
        d = -t - b.z;
      if (Math.abs(a * b.c - d * b.s) < 0.0497 + radius && Math.abs(a * b.s + d * b.c) < 0.0953 + radius)
        return NaN;
    }
  let y = ground;
  const rocks = stones.get(bin(x, z));
  if (rocks)
    for (let b of rocks) {
      const d = (x - b.x) ** 2 + (z - b.z) ** 2;
      if (d > (radius + b.r + 0.00295) ** 2 || ground + h < b.y - b.r || ground > b.y + b.r) continue;
      if (b.r > 0.004 || (!b.cast && b.y - ground > 0.015 && d < (b.r + radius) ** 2)) return NaN;
      if (b.cast) {
        if (h < 0.01 && d < (b.r + 0.0041) ** 2) return NaN;
        continue;
      }
      if (b.y - ground > 0.0065) continue;
      y = Math.max(y, b.y + Math.sqrt(Math.max(0, b.r * b.r - Math.max(0, Math.sqrt(d) - 0.00398) ** 2)));
    }
  return y;
}
