// The search is one continuous shot, close to sunset after a short shower.
// Minutes on the clock are local to Hudson Street, independent of host time.
export const afternoon = {
  date: '2026-10-29',
  start: 17 * 60 + 5,
  rainStart: 14 * 60 + 40,
  rainEnd: 15 * 60 + 10,
  sunset: 17 * 60 + 52,
};
const arrived = { sal: 16 * 60 + 12 };
export const sheltered = (id) => (arrived[id] ?? 0) < afternoon.rainStart;
export const lampsOn = (found) => found || afternoon.start >= afternoon.sunset - 12;
export const departures = [[8.607, -5.619]];
