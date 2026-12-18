// The striking clocks at Brass & Bell, and what the shop's hands have done
// to them this visit. Each strikes the quarters by its own hands, so the
// shop never strikes at once: the regulator is a minute and a half fast,
// the mantel clock three and a half, the tall case forty seconds slow.
// 'at' is in world metres; 'err' in seconds fast.
export const strikers = [
  // Tall case: Westminster quarters on tubular bells, the hour on a gong.
  { id: 'tall', at: [18.98, 1.95, -13.91], err: -40, scale: 0.5, hour: 98, loud: 1 },
  // Vienna regulator: ting-tang, two notes for each quarter.
  { id: 'regulator', at: [20.96, 2.37, -13.15], err: 95, ting: [1318.5, 1108.7], hour: 554.4, loud: 0.62 },
  // Deco mantel clock on the sideboard: Westminster on rods, an octave up.
  { id: 'mantel', at: [22.6, 1.35, -15.63], err: 210, scale: 1, hour: 196, loud: 0.5 },
];
// The music box, the metronome and the time signal are switched by hand
// in src/brass/answers.js; the soundscape reads them here.
export const bench = { metronome: true, signal: false, box: -Infinity, wound: 0 };
// The five changes of the Westminster chime in E (G♯ F♯ E B).
const E = 329.63,
  F = 369.99,
  G = 415.3,
  B = 246.94;
export const changes = [
  [G, F, E, B],
  [E, G, F, B],
  [E, F, G, E],
  [G, E, F, B],
  [B, F, G, E],
];
// Which changes each quarter plays: one at a quarter past, four and the
// hour at the hour.
export const quarters = [
  [1, 2, 3, 4],
  [0],
  [1, 2],
  [3, 4, 0],
];
// Seconds since midnight on a clock with this error, from the street's time.
export const shown = (dayStart, streetTime, err) => dayStart + streetTime + err;
