// Local hand poses are defined in the coordinates of what they're
// holding. Reaching back to the shoulder from the wrist keeps a grip
// steady as the head and hips turn.
const { sin, cos, PI } = Math;
export function finger(b, pts, skin, nail, thumb = false) {
  const radius = thumb ? [14, 12, 10, 9.66] : [10, 9.1, 8.09, 7.424];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    if (k) b.tube(pts[k - 1], p, radius[k - 1], skin, radius[k], 10, 8);
    b.ell(...p, radius[k], radius[k], radius[k], skin, 0, 10, 8);
  }
  const p = pts.at(-1);
  if (nail) b.ell(p[0], p[1] + 0.78, p[2] + radius.at(-1) * 0.89, 6.78, 5.268, 1.816, nail, 0, 8, 8);
}
export const marketWrist = (s) => [-31 + s * 145, 1073, 253];
export function carry(b, skin) {
  for (const s of [-1, 1]) {
    const X = -31 + s * 134,
      h = 1081 + s * 4;
    b.ell(X, h, 302, 22, 41, 50, skin, 0.058 * s, 14, 8);
    b.ell(X + s * 7, 1082, 261, 24, 25, 36, skin, 0, 12, 8);
    const root = marketWrist(s);
    b.tube(root, [X, h, 305], 24, skin, 21, 12, 8);
    for (let j = 0; j < 4; j++) {
      const y = h + 29 - j * 18.3;
      const len = [48, 55, 48, 36][j];
      finger(
        b,
        [
          [X, y, 330],
          [X + s * 1.4, y - 2, 357],
          [X - s * 17, y - 3, 377],
          [X - s * len, y + 1 - 3 * j, 383],
        ],
        skin,
        0xd2a08a,
      );
    }
    finger(
      b,
      [
        [X + s * 4, h + 5, 267],
        [X + s * 8, h + 33, 278],
        [X + s * 3, h + 57, 293],
        [X - s * 1, h + 67, 312],
      ],
      skin,
      null,
      true,
    );
    if (s === 1) b.tube([X - 22, h - 11, 378], [X - 29, h - 12, 379], 9.179, 0xcf9352, 9.188, 11, 11);
  }
}
export const paperWrist = (s) => [s * 252, -93, -132];
export function grip(b, s, skin) {
  const fold = paperWrist(s);
  b.ell(248 * s, -56, -114, 21, 44, 26, skin, 0.046 * s, 14, 8);
  b.tube(fold, [250 * s, -69, -107], 24, skin, 21, 12, 8);
  b.ell(...fold, 23, 21, 26, skin, 0, 12, 8);
  for (let j = 0; j < 4; j++) {
    const y = -24 - j * 18.64;
    const len = [50, 55, 48, 33][j];
    const z = 13 - j * 2;
    finger(
      b,
      [
        [250 * s, y, -102],
        [245 * s, y + 5, -82],
        [220 * s, y + z * 0.78, -69],
        [s * (241 - len), y + z, -58 - j * 2],
      ],
      skin,
      0xdfac90,
    );
  }
  finger(
    b,
    [
      [249 * s, -61, -122],
      [227 * s, -36, -111],
      [211 * s, -23, -98],
      [193 * s, -17, -88],
    ],
    skin,
    null,
    true,
  );
}
