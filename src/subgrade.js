import { inLocal, reach, service, stationFloor, stationRoute } from './survey.js';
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
// The long ash peel rests against the narrow flat of the flour-bin lid.
const boxTop = cellarFloor + 0.6275;
export function stem(z) {
  const u = Math.min(1, Math.max(0, (z - 10.436) / (12.46 - 10.436)));
  return [12.003 - 0.471 * u, cellarFloor + 0.874 - 0.238 * u];
}
const access = [11.69, 12.38, cellarFloor],
  lid = [stem(12.38)[0], 12.38, stem(12.38)[1] + 0.021];
export function bakeryRoute(x, z, y) {
  if (y - cellarFloor < 0.24) return [ladder.x, ladder.z, 'Ladder to the street'];
  if (z > 12.29) return [lid[0], lid[1], 'Climb off the flour bin'];
  const k = Math.max(10.436, Math.min(z + 0.18, 12.385));
  return [stem(k)[0], k, 'Along the peel'];
}
export function bakerySteps(p, y, h) {
  if (h > 0.071) return;
  const up = y - cellarFloor < 0.24;
  const [x, z] = up ? access : lid;
  if (Math.abs(y - (up ? cellarFloor : boxTop)) > 0.046 || Math.hypot(p.x - x, p.z - z) > (up ? 0.124 : 0.22))
    return;
  return {
    first: [p.x, p.z, y],
    upper: lid,
    lower: access,
    up,
    name: up ? 'Climb the flour bin' : 'Climb down',
  };
}
export function bakeryFloor(x, z, from, h) {
  if (from < cellarFloor + 0.24) {
    // A slot at the foot of the furnace, open to a standing visitor of
    // eight millimetres. The door is held off the floor by its lower hinge.
    if (h > 0.012 && x < 11.766 && x > 10.705 && z > 9.422 && z < 10.064) return NaN;
    return cellarFloor;
  }
  if (h > 0.071) return NaN;
  const [mid, y] = stem(z);
  if (z >= 10.436 && z < 12.475 && Math.abs(x - mid) < 0.023) return y + 0.021;
  if (x >= 10.729 && x < 11.628 && z >= 12.291 && z < 13.014)
    return Math.abs(Math.abs(z - 12.652) - 0.272) < 0.043 ? boxTop : cellarFloor + 0.59;
  if (x > 11.63 && x < 12.082 && z > 8.726 && z < 10.454) {
    return cellarFloor + (z > 10.06 && z < 10.473 && x > 11.696 ? 0.858 : 0.84);
  }
  if (x > 10.819 && x <= 11.63 && z > 8.96 && z < 10.14) return cellarFloor + 0.79;
  return NaN;
}
export function basementFloor(x, z, from, h) {
  if (!inCellar(from)) return;
  if (inLocal(from)) return stationFloor(x, z, from, h);
  if (x > 10.52 && x < 15.35 && z > 7.24 && z < 16.75) return bakeryFloor(x, z, from, h);
  return NaN;
}
export function basementRoute(x, z, y) {
  if (!inCellar(y)) return;
  return stationRoute(x, z, y) ?? bakeryRoute(x, z, y);
}
export function cellarLadder(p, y, h) {
  const transit = service(p, y, h);
  if (transit) return transit;
  const { x, z, top, bottom } = ladder;
  if (h > 0.071) {
    // Grown tall in the cellar. The ladder is still the way up, at 7 cm.
    if (Math.abs(y - bottom) > 0.006 || Math.hypot(p.x - x, p.z - z) > reach(h)) return;
    return {
      first: [p.x, p.z, y],
      upper: [x, z, top],
      lower: [x, z, bottom],
      up: true,
      name: 'Shrink and climb to the street',
      fit: 0.07,
    };
  }
  const step = bakerySteps(p, y, h);
  if (step) return step;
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
