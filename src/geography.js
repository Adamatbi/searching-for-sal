// Storefronts use local +Z towards the street, local +X to the right on approach.
export const top = 4.1;
export function address(x, z) {
  const left = x < 5.675,
    i = Math.max(-1, Math.min(2, Math.round((2 - z) / 10)));
  return {
    left,
    i,
    center: 2 - i * 10,
    u: (left ? -1 : 1) * (z - 2 + i * 10),
    depth: left ? -4 - x : x - 15.35,
  };
}
export function world(i, left, u, depth) {
  return [left ? -4 - depth : 15.35 + depth, 2 - 10 * i + (left ? -u : u)];
}
export function elevation(x, z, from = 0) {
  if (x >= -4 && x <= 15.35) return x > 1.66 && x < 9.64 ? -0.12 : 0;
  const { depth, u } = address(x, z);
  if (depth > 9.54) return Math.max(0, Math.min(top, (top * (u + 3.44)) / 6.88 + 0.088));
  return from > top * 0.5 ? top : 0;
}
