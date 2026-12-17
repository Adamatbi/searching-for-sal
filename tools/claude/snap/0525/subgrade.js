// Centred on the middle flag of the fifth row on the east sidewalk.
// The open square is an actual passage between the two levels.
export const bakeLight = { x: 12.51, z: 9.55, dx: 0.689, dz: 0.583, step: 0.106, y: 0.0036 };
export const bakeryHole = [bakeLight.x + 0.318, bakeLight.z + 0.318];
export const cellarFloor = -2.68;
export function paneHeight(x, z) {
  const { x: X, z: Z, dx, dz, y } = bakeLight;
  return Math.abs(x - X) < dx + 0.064 && Math.abs(z - Z) < dz + 0.064 ? y : null;
}

export const inCellar = (y) => y < -0.404;
const ladder = { x: bakeryHole[0], z: bakeryHole[1], top: bakeLight.y, bottom: cellarFloor };
export function basementFloor(x, z, from) {
  if (!inCellar(from)) return;
  if (x > 10.52 && x < 15.35 && z > 7.24 && z < 16.75) return cellarFloor;
  return NaN;
}
export function basementRoute(x, z, y) {
  if (!inCellar(y)) return;
  return [ladder.x, ladder.z, 'Ladder · 7 cm'];
}
export function cellarLadder(p, y, h) {
  if (h > 0.071) return;
  const { x, z, top, bottom } = ladder;
  const up = inCellar(y);
  if (Math.abs(y - (up ? bottom : top)) > 0.006 || Math.hypot(p.x - x, p.z - z) > (up ? 0.184 : 0.098))
    return;
  return {
    first: [p.x, p.z, y],
    upper: [x, z, top],
    lower: [x, z, bottom],
    up,
    name: up ? 'Back to the street' : 'Descend through glass',
  };
}
