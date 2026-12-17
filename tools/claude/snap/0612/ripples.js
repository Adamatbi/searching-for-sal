// A single surviving bluestone flag in front of the coffee shop.
// Locally the grooves are big enough to be your horizon.
export const flagX = -1.2,
  flagZ = -5.73;
export function ridge(x, z) {
  const edge = Math.max(0, Math.min(1, (0.95 - Math.max(Math.abs(x), Math.abs(z))) * 12));
  const phase = 29 * (z + 0.163 * x + 0.084 * Math.cos(3 * x + z) + 0.013 * Math.cos(12 * x + z));
  return edge * (0.0023 + 0.00191 * Math.cos(phase) + 0.00029 * Math.cos(4.1 * phase));
}
export function flagHeight(x, z) {
  if (Math.abs(x - flagX) < 0.95 && Math.abs(z - flagZ) < 0.95) return ridge(x - flagX, z - flagZ);
  return null;
}
