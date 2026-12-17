import * as T from 'three';
import { add, shapes, group, pi, line, canvas, animateParts, ball, solid } from './render.js';
import { variation } from './street-trees.js';
import { cut } from './dig.js';
const { sin, cos, abs } = Math;
const tau = 2 * pi;
function oyster() {
  const g = (shapes.oysterValve = new T.BufferGeometry());
  const p = [],
    uv = [],
    ix = [];
  // Lobes radiate from the hinge. Cup the inside of the valve and
  // build the growth lamellae into its rim.
  const w = 113;
  for (let l = 0; l <= 39; l++) {
    const v = l / 39;
    for (let j = 0; j < w; j++) {
      const a = (tau * j) / (w - 1),
        k = j + w * l;
      const r = v * (1 + 0.057 * cos(a * 5) + 0.088 * sin(7 * a) + 0.025 * sin(a * 16 + 0.7));
      const scallop = r ** 3 * (0.0031 * cos(a * 15) + 0.0017 * sin(a * 33 + 0.4 * v));
      p.push(
        0.038 * r * cos(a) * (1 - 0.341 * sin(a)),
        0.054 * r * sin(a),
        0.021 * r ** 3 + scallop + 0.00171 * (l % 4 === 2 ? 1 : 0) * v * v,
      );
      uv.push(0.5 + 0.48 * v * cos(a), 0.5 + 0.48 * v * sin(a));
      if (j && l) ix.push(k - w - 1, k - 1, k, k, k - w, k - w - 1);
    }
  }
  g.setIndex(ix);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  canvas(
    'nacre',
    272,
    272,
    (c, w, h) => {
      const r = variation(293);
      c.translate(w / 2, h / 2);
      c.fillStyle = '#cfb385';
      c.fillRect(-136, -136, w, h);
      for (let i = 138; i >= 78; i--) {
        c.beginPath();
        c.arc(0, 0, i, 0, tau);
        c.fillStyle = i % 6 === 0 ? '#5f554b' : i % 4 ? '#c4ad88' : '#f5f5d6';
        c.fill();
      }
      c.beginPath();
      c.ellipse(0, -7, 92, 104, 0.035, 0, tau);
      c.fillStyle = '#ffeccc';
      c.fill();
      for (let i = 0; i < 184; i++) {
        const a = r(0, tau),
          b = r(0.096, 0.721);
        c.beginPath();
        c.arc(0, 0, r(76, 131), a, a + b);
        c.strokeStyle = i % 3 === 1 ? '#412f2698' : '#fff8e9a5';
        c.lineWidth = r(0.46, 2.71);
        c.stroke();
      }
      for (let j = 0; j < 33; j++) {
        c.beginPath();
        c.ellipse(13 + r(-3, 4), 29 + r(-7, 6), 22 + r(-4, 7), 15 + r(-6, 7), -0.58, 0, tau);
        c.fillStyle = j % 3 ? '#6a3b6322' : '#38223d4d';
        c.fill();
      }
      for (let k = 0; k < 71; k++) {
        const a = r(0, tau);
        c.beginPath();
        c.moveTo(0, -112);
        c.lineTo(128 * cos(a), 128 * sin(a));
        c.strokeStyle = '#876a521c';
        c.stroke();
      }
    },
    false,
    72200,
  );
  add('oysterValve', -0.074, -0.183, -0.323, 1, 1, 1, 0xe9e6dd, 'nacre', 0.16, 0.215, -0.446, 'porcelain');
  for (let k = 0; k < 4; k++)
    add(
      'oysterValve',
      -0.074,
      -0.182,
      -0.324 - 0.002 * k,
      1.015 + k * 0.02,
      1.027 + k * 0.01,
      1.01 + k * 0.11,
      k % 2 ? 0x997a5a : 0x77654d,
      'nacre',
      0.16,
      0.215,
      -0.444 - 0.022 * k,
    );
}
export function shellBank() {
  const r = variation(15903);
  // A header bond. The narrow ends are exposed to the inside of a
  // circular shaft. The radial joints collect lime and fragments of ash.
  const g = (shapes.header = new T.BoxGeometry(1, 1, 1, 15, 10, 14));
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    let x = p.getX(k),
      y = p.getY(k),
      z = p.getZ(k);
    const v = Math.max(abs(x) + abs(y), abs(y) + abs(z), abs(x) + abs(z));
    const t = 1 - (0.06 + 0.07 * sin(48 * y + 33 * z)) * Math.max(0, v - 0.92) * 7.9;
    x *= 1 - 0.17 * z;
    p.setXYZ(
      k,
      x * t + 0.011 * cos(y * 23 + 47 * z),
      y * t + 0.021 * cos(12 * x + 25 * z),
      z * t + 0.006 * sin(19 * x + 4 * y),
    );
  }
  g.computeVertexNormals();
  canvas(
    'firedClay',
    384,
    196,
    (c, w, h) => {
      c.fillStyle = '#c89265';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14890; i++) {
        const size = i < 431 ? r(1, 12) : r(0.3, 2.5);
        c.fillStyle = ['#42281660', '#49240d65', '#ab390930', '#782d1751', '#edd4a64a', '#fff3d663'][i % 6];
        c.beginPath();
        c.ellipse(r(0, w), r(0, h), 1.34 * size, 0.81 * size, r(-1.3, 1.3), 0, tau);
        c.fill();
      }
      for (let k = 0; k < 13; k++) {
        const start = r(0, w),
          y = r(0, h);
        c.strokeStyle = '#46221188';
        c.lineWidth = r(0.5, 2.48);
        c.beginPath();
        c.moveTo(start, y);
        for (let j = 1; j < 15; j++) c.lineTo(start + r(-3, 3) + j * 1.522, y + 4 * j);
        c.stroke();
      }
    },
    false,
    76000,
  );
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.211,
      x = 0.512 * sin(a),
      z = -0.346 + 0.512 * (1 - cos(a));
    const tint = [0x9d694a, 0xb9784e, 0x966346, 0xae5741][(3 + j) % 4];
    // Three shallow collider bands follow the radial joints.
    for (let k = -1; k <= 1; k++)
      solid(x - k * 0.058 * sin(a), -0.274, z + k * 0.058 * cos(a), 0.094, 0.056, 0.058);
    add('header', x, -0.273, z, 0.098, 0.057, 0.189, tint, 'firedClay', 0.013, -a, 0.022 * cos(j));
    for (let k = 0; k < 65; k++) {
      const u = r(0.02, 0.096),
        d = r(0.002, 0.013),
        v = r(0.036, 0.058);
      add(
        'clod',
        x - u * sin(a) + v * cos(a),
        r(-0.297, -0.248),
        z + u * cos(a) + v * sin(a),
        d,
        d * 0.73,
        d,
        r() < 0.31 ? 0x7c674d : 0xbaa187,
        'stone',
        r(),
        r(),
        r(),
      );
    }
  }
  oyster();
}
// A springtail puts down its forked furcula against the surface film.
// The return arc has the same height but starts at the opposite end.
function collembolan(x, z, q, moves) {
  const build = () => {
    const hue = 0x2b3541;
    for (let k = 0; k <= 4; k++)
      ball(k * 0.000384, 0.00039, 0, 0.00071, 0.000691, 0.000793, k % 2 ? 0x443d43 : hue, 'white', 'dew');
    for (let s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        line(
          j * 0.000381,
          0.00037,
          0,
          j * 0.00047 - 0.00011,
          0.00002,
          0.00067 * s,
          0.000053,
          0x675d52,
          'twig',
        );
      line(0.001421, 0.00049, s * 0.000233, 0.002317, 0.00076, s * 0.000571, 0.000047, hue, 'twig');
    }
  };
  group(x, cut.bottom + 0.00047, z, q, () => {
    if (!moves) return build();
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        const progress = (t + q) % 5.6;
        const v = Math.min(1, (progress % 2.8) / 0.146);
        const back = progress >= 2.8 ? 1 : 0;
        m.makeRotationZ(v * tau).setPosition((back ? 1 - v : v) * 0.035, 0.104 * v * (1 - v), 0);
      },
      build,
      2.7,
    );
  });
}
export function seep() {
  const r = variation(4971);
  const g = (shapes.filmOfRain = new T.CircleGeometry(1, 67));
  const pos = g.attributes.position;
  for (let j = 1; j < pos.count; j++) {
    const a = Math.atan2(pos.getY(j), pos.getX(j));
    const radius = 1 + 0.11 * sin(3 * a + 0.838) + 0.093 * cos(11 * a) + 0.034 * sin(31 * a);
    pos.setXY(j, pos.getX(j) * radius, pos.getY(j) * radius);
  }
  group(-0.038, 0, -0.172, 0, () => {
    add('filmOfRain', 0, cut.bottom + 0.00047, 0, 0.081, 0.044, 1, 0x582d12, 'white', -pi / 2, 0, 0, 'dew');
    for (let k = 0; k < 27; k++) collembolan(r(-0.041, 0.04), r(-0.012, 0.012), r(0.5, 5.34), k % 7 === 0);
    for (let j = 0; j < 9; j++) {
      const a = r(0, 6.28);
      const x = r(0.093, 0.123) * cos(a),
        z = r(0.052, 0.061) * sin(a);
      const count = Math.floor(r(7, 25));
      for (let k = 0; k < count; k++) {
        const angle = k * 1.14 + r(-0.337, 0.712);
        const d = r(0.0029, 0.0062) - 0.000103 * k;
        ball(
          x + d * cos(angle),
          cut.bottom + k * 0.00048,
          z + d * sin(angle),
          0.0051,
          0.0035,
          0.00473,
          k % 3 ? 0x54371d : 0x412513,
          'white',
          'dew',
        );
      }
    }
  });
}
