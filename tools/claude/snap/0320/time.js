import { afternoon } from './moment.js';
// The whole city shares this transport, including the clock repair shop,
// news cut-ins, the elevated crossings, and the service beneath the road.
export const timeOfDay = afternoon.start * 60;
export function cityRate(h) {
  // Smooth through each of the player scales instead of abruptly pitching
  // an ongoing musical phrase or cutting the decay of a bell.
  const anchors = [
    [0.008, 0.28],
    [0.07, 0.45],
    [0.34, 0.72],
    [1.75, 1],
  ];
  for (let i = 1; i < anchors.length; i++) {
    const [at, to] = anchors[i];
    if (h > at) continue;
    const [from, v] = anchors[i - 1];
    return v + (to - v) * Math.max(0, (h - from) / (at - from));
  }
  return 1;
}
export function hands(m, t, period) {
  return m.makeRotationZ((-Math.PI * 2 * (timeOfDay + (period === 60 ? Math.floor(t) : t))) / period);
}
export const trainTime = (t) => (t % 60) - 45;
export const mailTime = (t) => (t + 12) % 25;
