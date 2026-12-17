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

// The first successful search is the cue for the photocells to switch.
// Successive walks keep the lights on, including the one across the road.
export const lampPower = { value: lampsOn(false) ? 1 : 0 };
let dusk = false;
export function firstEvening() {
  dusk = true;
}
export function photocells(dt, reduced) {
  if (dusk && lampPower.value < 1) lampPower.value = reduced ? 1 : Math.min(1, lampPower.value + dt * 0.33);
}
export const switchLight = `
uniform float lampPower;
float lanternPower(float z){
  float trigger=clamp((4.-z)*.028,0.,.714);
  return smoothstep(trigger,trigger+.227,lampPower);
}
`;
