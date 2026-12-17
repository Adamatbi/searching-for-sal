import { gardenHeight } from './garden-height.js';
// Storefronts use local +Z towards the street, local +X to the right on approach.
export const top = 4.1,
  floors = [0, top, 7.25, 10.4],
  roof = 13.55;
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
export const building = (i, left) => 2 * (i + 1) + Number(!left);
export const stairDirection = (i, left) => [1, -1, 1, 1, -1, 1, -1, -1][building(i, left)];
export const floorIndex = (y) => (y < top / 2 ? 0 : y < 5.675 ? 1 : y < 8.825 ? 2 : 3);
// Flights overlap in plan. Follow the nearest runner continuously, never
// reassigning the walker by rounding their height midway up a staircase.
function ramp(j, u) {
  const rise = floors[j + 1] - floors[j];
  return floors[j] + Math.max(0, Math.min(rise, (rise * (u + 3.44)) / 6.88 + 0.088));
}
export function flightIndex(room, from) {
  const u = room.u * stairDirection(room.i, room.left);
  let flight = 0;
  for (let j = 1; j < floors.length - 1; j++)
    if (Math.abs(from - ramp(j, u)) < Math.abs(from - ramp(flight, u))) flight = j;
  return flight;
}
export function elevation(x, z, from = 0) {
  if (x >= -4 && x <= 15.35) return gardenHeight(x, z) ?? (x > 1.66 && x < 9.64 ? -0.12 : 0);
  const room = address(x, z);
  if (room.depth > 9.54) return ramp(flightIndex(room, from), room.u * stairDirection(room.i, room.left));
  return floors[floorIndex(from)];
}
