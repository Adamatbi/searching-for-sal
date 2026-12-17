import { flagHeight } from './ripples.js';
import { paneHeight } from './subgrade.js';
import { rampHeight } from './curb.js';
import { roofProfile } from './eaves.js';
import { raisedTar } from './bitumen.js';
import { gardenHeight } from './garden-height.js';
// Storefronts use local +Z towards the street, local +X to the right on approach.
export const top = 4.1,
  roof = 13.55,
  floors = [0, top, 7.25, 10.4, roof];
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
export const floorIndex = (y) => (y < top / 2 ? 0 : y < 5.675 ? 1 : y < 8.825 ? 2 : y < 11.975 ? 3 : 4);

// The stair section, doorway solids and directions all read the same survey.
// 'start' and 'end' measure along the direction of ascent, from the building
// centre. A return stair folds back over a half landing in a second lane.
function plan(street, entry, dir, start, end, divide, turn) {
  const lane = (10.92 - divide) / (turn ? 2 : 1);
  return {
    street,
    entry,
    dir,
    start,
    end,
    divide,
    turn,
    lane,
    hall: (8 + divide) / 2,
    near: divide + lane / 2,
    far: 10.92 - lane / 2,
  };
}
export const plans = [
  plan(-1, -4.01, 1, -3.51, 3.16, 9.44, false), // 44  Side B
  plan(1, 4.03, -1, -3.36, 0.18, 9.12, true), // 45  Tiny Town
  plan(0, 0.73, -1, -3.06, 3.56, 9.65, false), // 46  Hudson Market
  plan(0, -0.82, 1, -2.42, 0.94, 9.06, true), // 47  Luca's
  plan(0, -3.18, -1, -1.88, 1.85, 9.19, true), // 48  Village Coffee
  plan(1, 4.08, -1, -3.49, 2.82, 9.32, false), // 49  Night Owl
  plan(-1, -4.07, 1, -3.18, 0.89, 9.15, true), // 50  Lenox Books
  plan(0, -1.17, 1, -2.97, 3.24, 9.73, false), // 51  Brass & Bell
];
export const stairDirection = (i, left) => plans[building(i, left)].dir;
// Horizontal distance to the open end of the screen wall, viewed
// from the landing. Both flights of a dog-leg open on the same side.
export function stairPortal(p, up) {
  const atStart = up || p.turn;
  const direction = atStart ? -p.dir : p.dir;
  const end = p.dir * (atStart ? p.start : p.end);
  return { direction, end, approach: end + direction * (atStart ? 0.62 : 0.59) };
}
// The service door is in the short bay beside the first riser.
export const yardDoor = plans.map((p) => p.dir * (p.start - 0.637));
export const yardOpen = [false, true, false, false, true, false, false, false];
export const frontPost = 3.48;
// Stair headhouses are set at slightly different heights. A beam over
// the exit is the lintel for the roof door, clear of every landing.
export const roofDoor = [0.847, -0.329, -1.096, 1.381, -0.434, -0.787, 1.11, -1.229];
export const headroom = [2.943, 2.463, 2.617, 3.137, 2.452, 2.794, 2.919, 2.64];
// At the top only the exit end of the last flight needs a landing.
export const headhouses = plans.map(({ turn, dir, start, end }) => {
  const lo = start - (turn ? 1.237 : 0.165),
    hi = end + (turn ? 1.348 : 1.265);
  const a = dir > 0 ? lo : -hi,
    b = dir > 0 ? hi : -lo;
  return { a, b, w: b - a, center: (a + b) * 0.5, lo, hi };
});
export const backWall = 7.94;
export const studioLobby = 0.825;
const door = (u, closed, depth = backWall, side = 0) => ({ u, closed, depth, side });
// Flats are ordered left to right as seen from the street. Some doors are
// recessed, and two turn ninety degrees into a common vestibule at no. 49.
export const entrances = [
  [[door(-0.64, true)], [door(-0.27, false, 7.57), door(1.54, true)], [door(-1.61, true), door(1.4, false)]],
  [[door(-0.59, false, 7.58)], [door(1.53, false)], [door(-0.36, true)]],
  [[door(0.79, true, 7.61)], [door(-0.85, false), door(1.83, true, 7.52)], [door(1.61, false)]],
  [[door(-1.01, true)], [door(-0.4, false, 7.42)], [door(-0.74, false)]],
  [[door(-0.87, false)], [door(1.31, true, 7.36)], [door(0.48, true)]],
  [
    [door(0.49, true, 7.6)],
    [door(-0.32, true), door(1.47, false)],
    [door(-studioLobby, true, 7.16, -1), door(studioLobby, false, 7.16, 1)],
  ],
  [[door(0.83, true)], [door(-0.15, false)], [door(-0.93, true, 7.47)]],
  [[door(0.95, false, 7.49)], [door(1.48, false, 7.28)], [door(-0.32, true)]],
];
export function inHall({ i, left, u, depth }, feet) {
  if (depth >= backWall) {
    if (feet < roof) return depth <= 11.02;
    const { a, b } = headhouses[building(i, left)];
    return u >= a && u <= b;
  }
  if (depth <= 0 || floorIndex(feet) === 4) return false;
  const id = building(i, left);
  if (feet < top) return u * plans[id].street > frontPost;
  return entrances[id][floorIndex(feet) - 1].some((e) =>
    e.side ? Math.abs(u) < studioLobby && depth > 6.4 : Math.abs(u - e.u) < 0.56 && depth > e.depth,
  );
}

export function onFlight(room, p = plans[building(room.i, room.left)]) {
  const v = room.u * p.dir;
  return room.depth <= 10.939 && room.depth > p.divide && v >= p.start && v <= p.end + (p.turn ? 1.19 : 0);
}
// The slate comes below the midpoint between the flat roof and the
// attic floor. Preserve the side of the slate on which we arrived.
export function onSlate(room, from) {
  // The eaves descend as low as some of the furniture well inside the room.
  // Compare with the slope here, allowing one step along the slates.
  return (
    room.i === 1 &&
    room.left &&
    room.depth > 0 &&
    room.depth < 5.12 &&
    from > 11.29 &&
    from >= roof + (roofProfile(4, room.u, room.depth) ?? 0) - 0.17
  );
}
// Flights overlap in plan. Stay with the closest runner, even on the
// half landing where rounding feet to the nearest floor would jump a level.
function ramp(j, room, p) {
  const rise = floors[j + 1] - floors[j];
  const t = Math.min(1, Math.max(0, (room.u * p.dir - p.start) / (p.end - p.start)));
  const fraction = !p.turn ? t : room.depth < p.divide + p.lane ? t / 2 : 1 - t / 2;
  return floors[j] + rise * fraction;
}
export function flightIndex(room, from, p = plans[building(room.i, room.left)]) {
  let flight = 0;
  for (let j = 1; j < floors.length - 1; j++)
    if (Math.abs(from - ramp(j, room, p)) < Math.abs(from - ramp(flight, room, p))) flight = j;
  return flight;
}
export function elevation(x, z, from = 0) {
  if (x >= -4 && x <= 15.35) {
    if (x > 1.66 && x < 9.64) return -0.12;
    return (
      flagHeight(x, z) ??
      paneHeight(x, z) ??
      gardenHeight(x, z) ??
      (z < -21.82 || z > 16.1 ? rampHeight(x < 5 ? 1.66 - x : x - 9.64, z) : 0)
    );
  }
  const room = address(x, z);
  const p = plans[building(room.i, room.left)];
  if (onFlight(room, p)) return ramp(flightIndex(room, from, p), room, p);
  if (floorIndex(from) === 4 || onSlate(room, from)) {
    const id = building(room.i, room.left);
    return roof + (roofProfile(id, room.u, room.depth) ?? raisedTar(id, room.u, room.depth));
  }
  return floors[floorIndex(from)];
}
