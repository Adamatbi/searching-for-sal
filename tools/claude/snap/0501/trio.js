// "Two seats at the back". An original 16-bar pass for the Night Owl,
// played into a buffer once on the first visit. All pitches are concert.
const tau = 2 * Math.PI;
const pitch = (midi) => 440 * 2 ** ((midi - 69) / 12);
export function trio(ac) {
  const beat = 60 / 111,
    hz = 22050;
  const buffer = ac.createBuffer(1, Math.round(64 * beat * hz), hz);
  const track = buffer.getChannelData(0);
  let seed = 1332;
  const human = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32 - 0.5;
  function play(at, beats, note, volume, bass = false) {
    const length = beat * beats;
    const t0 = Math.round(((64 + at) * beat + 0.026 * human()) * hz);
    const f = tau * pitch(note),
      bend = bass ? 0.011 : 0.001;
    const release = bass ? 0.091 : 0.21;
    for (let i = 0; i < (length + release) * hz; i++) {
      const t = i / hz,
        a = f * t * (1 + bend * Math.exp(-11 * t));
      const env =
        Math.min(1, t * 202) *
        Math.exp(-t * (bass ? 2.71 : 2.06)) *
        Math.min(1, (length + release - t) / release);
      const tone = bass
        ? 0.79 * Math.sin(a) +
          0.56 * Math.sin(2.001 * a) +
          0.36 * Math.exp(-5 * t) * Math.sin(3 * a) +
          0.67 * human() * Math.exp(-116 * t)
        : 0.36 * Math.sin(a) +
          0.31 * Math.sin(1.0018 * a) +
          0.22 * Math.sin(a * 2.0022) +
          0.15 * Math.sin(a * 3.0038) * Math.exp(-3 * t) +
          0.044 * Math.sin(a * 4.0329) * Math.exp(-17 * t);
      track[(t0 + i) % track.length] += env * volume * tone;
    }
  }
  function brush(at, span, level) {
    const n = Math.ceil(hz * span * beat),
      j = Math.round((64 + at) * beat * hz);
    let lo = 0,
      mid = 0;
    for (let i = 0; i < n; i++) {
      const f = i / n,
        white = human();
      lo += 0.22 * (white - lo);
      mid += 0.78 * (white - mid);
      track[(j + i) % track.length] += level * Math.sin(Math.PI * f) * (mid - lo);
    }
  }
  // Two different takes on the changes, with a rest and a turnaround.
  const chorus = [
    [
      [38, 45, 48, 41],
      [53, 60, 64, 69],
    ],
    [
      [43, 38, 41, 42],
      [53, 59, 64, 69],
    ],
    [
      [36, 43, 47, 48],
      [55, 59, 62, 64],
    ],
    [
      [35, 40, 44, 45],
      [54, 59, 62, 65],
    ],
    [
      [33, 40, 43, 45],
      [55, 59, 60, 64],
    ],
    [
      [38, 42, 45, 44],
      [54, 60, 64, 69],
    ],
    [
      [43, 38, 40, 41],
      [53, 57, 59, 64],
    ],
    [
      [43, 42, 41, 39],
      [53, 59, 63, 68],
    ],
  ];
  for (let bar = 0; bar < 16; bar++) {
    const [walk, keys] = chorus[bar % 8],
      at = bar * 4;
    walk.forEach((n, k) => play(at + k, 0.81 + (k % 2) * 0.17, n, 0.121 + (k === 0 ? 0.035 : 0), true));
    if (bar !== 11)
      keys.forEach((key, k) =>
        play(at + (bar % 3 ? 0.652 : 0) + 0.018 * k, 1.41, key, 0.046 + human() * 0.009),
      );
    if (bar % 3 === 1) keys.slice(1).forEach((key, k) => play(at + 2.64 + 0.017 * k, 0.63, key, 0.031));
    for (let j = 0; j < 4; j++) {
      brush(at + j - 0.15, 0.94, 0.018);
      if (j % 2) brush(at + j, 0.184, 0.081);
    }
  }
  for (const [a, n, b] of [
    [2.63, 76, 0.52],
    [3, 74, 0.63],
    [3.67, 72, 1.2],
    [5.62, 71, 0.42],
    [6, 69, 1.88],
    [10, 74, 0.48],
    [10.65, 76, 0.34],
    [11, 79, 1.53],
    [14, 77, 1.54],
    [16, 76, 1.93],
    [18.66, 72, 0.78],
    [19.63, 71, 1.33],
    [21.64, 69, 0.54],
    [22, 66, 0.76],
    [23, 67, 2.32],
    [30.63, 68, 0.43],
    [31, 69, 0.78],
    [34, 72, 0.64],
    [34.66, 76, 0.33],
    [35, 77, 1.56],
    [37, 76, 0.61],
    [37.66, 74, 1.04],
    [39, 69, 1.88],
    [42.65, 71, 0.75],
    [43.65, 72, 2.06],
    [47.67, 71, 1.02],
    [49, 72, 0.93],
    [50, 76, 2.62],
    [53.67, 74, 0.77],
    [54.65, 72, 0.36],
    [55, 69, 0.76],
    [56, 67, 1.68],
    [59, 65, 0.71],
    [60, 64, 2.51],
  ])
    play(a, b, n, 0.069);
  return buffer;
}
