import { animateParts, group, line, pi, ball } from './render.js';
import { beetle } from './street-gardens.js';
import { variation } from './street-trees.js';
const { sin, cos } = Math;
// A thread that escaped on an autumn updraft has snagged on the
// tank's bracing. At street scale these lines should disappear.
function silk(a, b, droop, wave) {
  const at = (t) =>
    a.map((x, i) => x + (b[i] - x) * t + (i === 1 ? -droop : i === 2 ? wave : 0) * sin(pi * t));
  for (let k = 0; k < 20; k++) {
    line(...at(k / 20), ...at((k + 1) / 20), 0.000237, 0xf2d69e, 'rod', 'white', 'gossamer');
  }
}
// Small parties have found the gaps between the west-facing planks.
// Movement is in the tangent plane of the timber or iron flange.
function crawl(x, z, angle, length, morph, phase) {
  const v = length * 0.48;
  group(x, 0, z, angle, () => {
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        const q = t * (0.533 + 0.046 * phase) + phase;
        const theta = (1 - Math.tanh(8 * cos(q))) * pi * 0.5 + 0.091 * sin(q * 2.9);
        m.makeRotationY(theta).setPosition(v * sin(q), 0.00017 * Math.abs(sin(t * 26)), 0.0024 * sin(2 * q));
      },
      () => beetle(0, 0, 0, 0, morph, 0.248),
      3.8,
    );
  });
}
export function ballooning(id, radius, legs, s) {
  const r = variation(873 + id);
  const party = (count, spread) => {
    for (let j = 0; j < count; j++) {
      const a = 2.3999 * j,
        b = spread * Math.sqrt(j);
      beetle(cos(a) * b, 0, sin(a) * b, r(-2.54, 2.56), 1 + (j % 4), r(0.169, 0.26));
    }
  };
  if (id === 7) {
    // The east row's local +Z points across the street. Flange above
    // the drip, right down to a loose thread on the edge of the seal.
    silk([s - 0.062, 0.048, s - 0.052], [0.179, 0.141, 0], 0.053, 0.029);
    silk([s - 0.062, 0.117, s - 0.051], [0.179, 0.141, 0], 0.111, 0.022);
    silk([s - 0.063, 0.077, s - 0.06], [s - 0.219, 0.001, s - 0.224], 0.023, 0.008);
    silk([s, 0.756, s - 0.063], [0.687, 0.672, 0], 0.106, -0.043);
    group(s - 0.178, 0, s - 0.241, 0.241, () => {
      party(8, 0.008);
      crawl(-0.035, -0.031, 0.512, 0.079, 2, 0.16);
    });
    group(0.831, 0, 0.398, -0.11, () => {
      party(3, 0.009);
      crawl(0.016, 0.027, -0.262, 0.067, 1, 1.4);
    });
    group(s, 0.029, s - 0.184, 0, () => party(5, 0.0106), 1, pi / 2);
    crawl(0.877, 0.061, 0.729, 0.043, 1, 2.1);
  }
  if (id === 3) {
    silk([-s, 0.507, -s + 0.06], [-0.179, 0.141, 0], 0.123, -0.047);
    silk([-s, 0.432, -s + 0.06], [-0.179, 0.147, 0], 0.066, -0.046);
  }
  if (id === 0) {
    silk([-0.476, 0.219, s], [0.179, 0.121, 0], 0.119, 0.017);
    return;
  }
  // +Y of the insect becomes the outward normal of the stave.
  for (let j = 0; j < 3; j++)
    group(0, 0, 0, (j * 2 * pi) / Math.round((2 * pi * radius) / 0.164), () => {
      group(
        0.03,
        legs + 0.182 + 0.07 * j,
        radius + 0.054,
        0,
        () => {
          party([6, 4, 9][j], 0.008);
          if (j === 1) crawl(-0.038, -0.024, 1.478, 0.082, 4, 1.76);
        },
        1,
        pi / 2,
      );
    });
}
