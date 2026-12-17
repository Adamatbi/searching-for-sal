import { profiledSurface } from './contact.js';
import { bed, soilAssets, slate } from './soil.js';
import { puddle, pot, bulbs, straps, nest, skiff } from './october.js';
import * as T from 'three';
import {
  add,
  animateParts,
  box,
  ball,
  canvas,
  group,
  line,
  pi,
  plane,
  pole,
  ring,
  shapes,
  textures,
  solid,
} from './render.js';
import { iron, cream, brass, glow, label } from './block.js';
import { beds, bridge, deckHeight, soil, loam } from './garden-height.js';
import { variation } from './street-trees.js';

const tau = 2 * pi,
  oak = 0x8f4121,
  reed = 0xb48c55,
  moss = 0x768638;
const rand = variation(57448);
const pick = (a) => a[Math.floor(rand(0, a.length))];
const stem = (a, b, r, c) => line(...a, ...b, r, c, 'rod');
const seed = (x, y, z, w, h, d, c) => add('seed', x, y, z, w, h, d, c);
const grit = [0x7d6142, 0xb39a73, 0x67553b, 0x564531, 0x805531, 0x946545];
function groundTextures() {
  canvas('humus', 512, 768, (c, w, h) => {
    c.fillStyle = '#352116';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 41500; i++) {
      const x = rand(0, w),
        y = rand(0, h),
        r = rand(0.33, i < 1e4 ? 4.2 : 1.22);
      c.fillStyle = pick(['#241204', '#584930', '#9e8153', '#684729', '#514328', '#483326', '#272010']);
      c.fillRect(x, y, r * 1.23, r);
      c.fillStyle = '#180e0654';
      c.fillRect(x, y + r, r * 1.36, r * 0.7);
    }
  });
  canvas('meadow', 32, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fff4a4');
    g.addColorStop(0.34, '#e5efc7');
    g.addColorStop(0.85, '#648555');
    g.addColorStop(1, '#46322c');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff9ca66';
    c.fillRect(14, 0, 2, h);
    c.fillStyle = '#332c1136';
    c.fillRect(17, 0, 1, h);
  });
}

function snailArt() {
  // A shell's raised ridges and brown whorls follow the same logarithmic
  // spiral on both sides. UVs are projected through the shell from its side.
  function phase(x, y) {
    const d = Math.hypot(x, y);
    return 14.6 * Math.log(0.134 + d) + Math.atan2(y, x);
  }
  const g = (shapes.whorl = new T.SphereGeometry(1, 45, 29));
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const a = phase(x, y);
    const k = 1 - 0.149 * Math.pow((1 + Math.sin(a)) * 0.5, 4);
    p.setXYZ(i, x * (1 - 0.13 * y), y, z * k);
    uv.setXY(i, 0.5 + 0.5 * x, 0.5 + 0.5 * y);
  }
  g.computeVertexNormals();
  canvas('shellStripe', 256, 256, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = (i - 128) / 128,
          y = (128 - j) / 128,
          r = Math.hypot(x, y),
          a = phase(x, y);
        const stripe = Math.pow(0.5 + 0.5 * Math.sin(a), 3),
          band = 0.5 + 0.5 * Math.cos(a * 3.012 - 0.784);
        const grain = 0.104 * Math.sin(Math.atan2(y, x) * 69 + r * 16) + rand(-0.14, 0.09);
        const f = (1 - 0.59 * stripe - 0.29 * band + grain) * Math.min(1, 0.7 + r * 2);
        const k = 4 * (i + j * w);
        img.data[k] = 255 * f;
        img.data[k + 1] = 173 * f;
        img.data[k + 2] = 91 * f;
        img.data[k + 3] = 255;
      }
    c.putImageData(img, 0, 0);
  });
}
function mantle() {
  // One smooth, tapered surface runs from the tail to the head.
  const profile = [
    [-0.078, 0.001, 0, 0],
    [-0.069, 0.002, 0.002, 0.005],
    [-0.058, 0.003, 0.003, 0.009],
    [-0.042, 0.006, 0.006, 0.011],
    [-0.032, 0.009, 0.009, 0.012],
    [-0.013, 0.013, 0.013, 0.017],
    [0.017, 0.016, 0.016, 0.017],
    [0.032, 0.014, 0.014, 0.016],
    [0.041, 0.013, 0.013, 0.014],
    [0.05, 0.019, 0.012, 0.013],
    [0.054, 0.028, 0.011, 0.009],
    [0.058, 0.034, 0.01, 0.01],
    [0.064, 0.036, 0.009, 0.012],
    [0.071, 0.036, 0.007, 0.008],
    [0.073, 0.035, 0.004, 0.005],
    [0.074, 0.035, 0, 0],
  ];
  const m = (shapes.mantle = new T.BufferGeometry()),
    p = [],
    uv = [],
    ix = [],
    n = 22;
  for (let i = 0; i < profile.length; i++) {
    const [x, y, h, d] = profile[i];
    for (let j = 0; j <= n; j++) {
      const a = (tau * j) / n;
      const k = p.length / 3;
      p.push(x, y - h * Math.cos(a), d * Math.sin(a) * (1 + 0.18 * Math.cos(a)));
      uv.push((x + 0.078) / 0.152, j / n);
      if (i && j) ix.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
    }
  }
  m.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  m.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  m.setIndex(ix);
  m.computeVertexNormals();
  canvas('snailSkin', 384, 192, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ead1a8');
    g.addColorStop(0.23, '#985623');
    g.addColorStop(0.5, '#613419');
    g.addColorStop(0.77, '#985623');
    g.addColorStop(1, '#ead1a8');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const speck = variation(9684);
    for (let i = 0; i < 4000; i++) {
      const a = speck(0, w),
        b = speck(0, h),
        r = speck(0.6, 3.2);
      c.fillStyle = '#33221166';
      c.fillRect(a, b, r * 1.27, r);
      c.fillStyle = '#ffe3bc51';
      c.fillRect(a, b, r * 0.84, r * 0.42);
    }
  });
}
function snail(x, z, yaw, scale) {
  group(
    x,
    soil,
    z,
    yaw,
    () => {
      add('mantle', 0, 0, 0, 1, 1, 1, 0xffffff, 'snailSkin', 0, 0, 0, 'dew');
      solid(0, 0.014, 0, 0.081, 0.028, 0.032);
      ball(-0.009, 0.0024, 0, 0.112, 0.0047, 0.033, 0xcdb98a, 'white', 'dew');
      for (let k = 0; k < 25; k++) {
        const u = k / 24,
          w = Math.sin(pi * u) ** 0.64;
        for (let s of [-1, 1])
          add(
            'seed',
            -0.069 + 0.124 * u,
            0.00226,
            0.01546 * w * s,
            0.007,
            0.0041,
            0.0064,
            0xbaa677,
            'white',
            0,
            0.18 * s + 0.047 * Math.sin(k * 0.81),
            0.19,
            'dew',
          );
      }
      for (let k = 0; k < 48; k++) {
        let p = (t) => [-0.051 - t * 0.094, 0.00044, 0.011 * Math.sin(t * 4.2)];
        stem(p(k / 48), p((k + 1) / 48), 0.0017, 0xc1b192);
      }
      add('whorl', 0.004, 0.038, 0, 0.035, 0.032, 0.024, 0xffffff, 'shellStripe', 0, 0, -0.12, 'metal');
      for (const s of [-1, 1]) {
        const eye = [0.079, 0.062, 0.016 * s];
        animateParts(
          0.064,
          0.038,
          0.005 * s,
          (m, t) => m.makeRotationZ(0.152 * Math.sin(t * 1.87 + yaw + s)),
          () => {
            const bend = [0.071, 0.051, 0.008 * s];
            line(0.064, 0.038, 0.005 * s, ...bend, 0.00198, 0x9c7649, 'twig');
            line(...bend, ...eye, 0.00137, 0x916d42, 'twig');
            ball(...eye, 0.0033, 0.0036, 0.0033, 0x493020, 'white', 'dew');
            seed(eye[0] + 0.00094, eye[1] + 0.0011, eye[2] + s * 0.00115, 0.0008, 0.0008, 0.0008, 0x110d0e);
          },
        );
        line(0.07, 0.035, 0.004 * s, 0.081, 0.032, 0.013 * s, 0.00087, 0xb38b5d, 'twig');
      }
    },
    scale,
  );
}
function footbridge() {
  const { x, z, halfLength: l, halfWidth: w, arch } = bridge,
    n = 28;
  function point(t, dx, dy) {
    const Z = z + (2 * t - 1) * l;
    return [x + dx, deckHeight(Z) + dy, Z];
  }
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n,
      theta = Math.atan(((2 * arch) / l) * (2 * t - 1));
    const [u, h, v] = point(t, 0, -0.0038);
    box(
      u,
      h,
      v,
      2 * w,
      0.0075,
      ((2 * l) / n - 0.00054) / Math.cos(theta),
      pick([0xae592c, 0xba642e, 0x9d4d28, 0xce8341]),
      'wood',
      0,
      theta,
    );
    for (const s of [-1, 1]) {
      const dx = s * (w - 0.012);
      add('nut', u + dx, h + 0.004, v, 0.0038, 0.002, 0.0038, 0x916446, 'white', theta);
      if (j % 2 === 0) stem(point(j / n, dx, -0.009), point((j + 2) / n, dx, -0.009), 0.0068, oak);
    }
  }
  for (const s of [-1, 1]) {
    const dx = s * (w - 0.006);
    solid(x + dx, 0.076, z, 0.007, 0.151, 2 * l);
    for (let j = 0; j <= 7; j++) {
      const t = j / 7;
      const [a, b, c] = point(t, dx, 0.014);
      box(a, b - 0.004, c, 0.0085, 0.066, 0.0085, 0x7c4327);
      box(a, b - 0.014, c, 0.012, 0.005, 0.012, 0x99572f);
      pole(a, b + 0.007, c, 0.006, 0.004, 0x956830);
      add('nut', a, b + 0.026, c, 0.01, 0.0045, 0.01, brass);
      if (j < 7) {
        stem(point(t, dx, 0.039), point((j + 1) / 7, dx, 0.039), 0.0023, 0x98633a);
        const m = point((j + 0.5) / 7, dx, 0.012);
        stem(point(t, dx, 0.021), m, 0.0012, cream);
        stem(m, point((j + 1) / 7, dx, 0.021), 0.0012, cream);
      }
      if (j === 0 || j === 7) {
        pole(a, b + 0.037, c, 0.0057, 0.019, 0xffcc76, 'white', 'glow');
        add('cap', a, b + 0.047, c, 0.017, 0.006, 0.017, iron);
        glow(a, b + 0.038, c, 0.041);
      }
    }
  }
}
function creek() {
  const z = bridge.z;
  puddle(0.738, soil + 0.0019, z, 0.436, 0.182);
  for (let j = 0; j < 59; j++) {
    const a = (tau * j) / 59,
      size = rand(0.012, 0.033);
    add(
      'pebble',
      0.737 + 0.222 * Math.cos(a),
      soil + 0.003,
      z + 0.087 * Math.sin(a),
      size,
      size * 0.79,
      size * 0.93,
      pick(grit),
      'white',
      0,
      a,
    );
  }
  // Honey-locust pinnules form rafts against the damp west bank.
  for (let k = 0; k < 16; k++) {
    const a = 2.4 * k;
    add(
      'seed',
      0.842 + 0.041 * Math.sin(a),
      soil + 0.0023 + 0.0004 * Math.sin(a * 4),
      -0.594 + 0.047 * Math.cos(a),
      0.009,
      0.00154,
      0.026,
      [0xc59021, 0xefac13, 0x986728][k % 3],
      'white',
      0.044,
      a,
    );
  }
  const cap = [0.568, soil + 0.0022, -0.616];
  group(...cap, 0.031, () => {
    pole(0, 0.0012, 0, 0.0143, 0.0027, 0xa6280e, 'white', 'metal');
    pole(0, 0.00244, 0, 0.012, 0.00084, 0xc5b390);
    for (let i = 0; i < 21; i++) {
      const a = (tau * i) / 21;
      add(
        'seed',
        0.0143 * Math.sin(a),
        0.0036,
        0.0143 * Math.cos(a),
        0.0039,
        0.006,
        0.0024,
        0xd19a73,
        'white',
        0.24,
        a,
        0,
        'metal',
      );
    }
  });
}
function grass(i) {
  const archbed = i === 0;
  // Dense, uneven patches with a winding margin kept open on each side
  // of the bridge. Sparse ochre blades and fallen fruit break up the green.
  for (let j = 0; j < 522; j++) {
    const x = rand(-0.544, 0.544),
      z = rand(-0.802, 0.802),
      r = Math.hypot(x, z);
    if (r < 0.248) continue;
    const bank = archbed && x < -0.177 && Math.abs(z - 0.235) < 0.121;
    const path = archbed && Math.abs(x + 0.387 + 0.032 * Math.sin(5 * z)) < 0.098 && z > -0.42;
    const edge = Math.max(Math.abs(x) / 0.55, Math.abs(z) / 0.812);
    if (bank || path) continue;
    if (archbed && ((x > -0.28 && x < -0.02 && z > 0.31 && z < 0.537) || (z < -0.16 && z > -0.4 && x < -0.3)))
      continue;
    if (!archbed && Math.abs(x) < 0.19 && Math.abs(z) > 0.488) continue;
    const u = (1 + Math.sin(16 * x + 3 * z) * Math.cos(9 * z + x)) * 0.41;
    const h =
      (rand(0.21, 0.65) + u * (edge > 0.94 ? 0.31 : 1.07)) * [0.73, 1, 0.52, 1.17, 0.68, 0.53, 0.87, 0.99][i];
    const layer = loam(x, z);
    if (j % 3 || edge > 0.86) {
      add(
        'sedge',
        x,
        layer,
        z,
        rand(0.38, 1.17),
        h,
        rand(0.43, 1.09),
        pick([0x8c9a2e, 0x8f9735, 0xabaa36, 0x568036, 0x56813f, 0x77862a, 0xbb8a39, 0x90822e]),
        'meadow',
        0,
        rand(0, tau),
        0,
        'petal',
      );
    } else {
      const d = rand(0.006, 0.056);
      add('pebble', x, layer, z, d, d * 0.53, d * 0.77, pick(grit), 'white', rand(-0.4, 0.4), rand(0, tau));
      if (j % 9 === 0) {
        const k = rand(0.058, 0.138);
        add(
          'planeLeaf',
          x,
          layer + 0.001,
          z,
          k,
          0.048,
          k,
          pick([0xd77e16, 0xc54716, 0xdab136, 0xde7521]),
          'veins',
          rand(-0.097, 0.027),
          rand(0, tau),
          0,
          'petal',
        );
      }
    }
  }
}
const blossoms = new Map();
function flowers(x, z, count, tint) {
  const centers = [];
  blossoms.set(x, centers);
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      r = 0.078 * Math.sqrt(i / count);
    const u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r,
      h = rand(0.043, 0.14);
    centers.push([u, h + 0.012, v]);
    stem([x + (u - x) * 0.74, soil, z + (v - z) * 0.74], [u, h, v], 0.00148, moss);
    for (let j = 0; j < 6; j++) {
      const theta = (tau * j) / 6;
      add('planeLeaf', u, h, v, 0.011, 0.013, 0.018, tint, 'white', rand(-0.54, 0.13), theta, 0, 'petal');
    }
    seed(u, h + 0.0019, v, 0.012, 0.008, 0.012, brass);
  }
}
function mushroomArt() {
  const g = (shapes.toadstool = new T.LatheGeometry(
    [
      [0, 0.725],
      [0.163, 0.702],
      [0.431, 0.687],
      [0.5, 0.702],
      [0.481, 0.769],
      [0.418, 0.899],
      [0.293, 1.016],
      [0.167, 1.071],
      [0, 1.086],
    ].map((p) => new T.Vector2(...p)),
    19,
  ));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    p.setY(
      i,
      p.getY(i) + (0.011 * Math.sin(a * 6) + 0.023 * Math.cos(a * 3)) * Math.hypot(p.getX(i), p.getZ(i)) * 2,
    );
  }
  g.computeVertexNormals();
  canvas('toadstool', 512, 192, (c, w, h) => {
    const b = c.createLinearGradient(0, 0, 0, h);
    b.addColorStop(0, '#a42008');
    b.addColorStop(0.27, '#c33612');
    b.addColorStop(0.55, '#dc5425');
    b.addColorStop(0.62, '#eda74c');
    b.addColorStop(0.64, '#f9ddae');
    c.fillStyle = b;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#83493088';
    for (let i = 0; i < 76; i++) c.fillRect((w * i) / 76, 121, 2, 72);
    for (let k = 0; k < 67; k++) {
      const x = rand(0, w),
        y = rand(27, 107),
        r = rand(1, 6);
      c.fillStyle = '#eec68f';
      c.beginPath();
      c.ellipse(x, y, (r * 74) / y, r, 0, 0, tau);
      c.fill();
      for (let i = 0; i < 22; i++)
        c.fillRect(x + rand(-r, r), y + rand(-r, r), rand(0.6, 1.6), rand(0.6, 1.4));
    }
    for (let k = 0; k < 12000; k++) {
      c.fillStyle = k % 2 ? '#ffc78555' : '#4c311c50';
      c.fillRect(rand(0, w), rand(0, h), rand(0.6, 2.42), rand(0.3, 1.6));
    }
  });
  shapes.fungusStem = new T.LatheGeometry(
    [
      [0.132, 0],
      [0.183, 0.089],
      [0.101, 0.324],
      [0.098, 0.49],
      [0.171, 0.452],
      [0.102, 0.513],
      [0.079, 0.735],
    ].map((p) => new T.Vector2(...p)),
    10,
  );
}
function mushroom(x, z, h, tint) {
  const size = h * rand(0.628, 1.024);
  add('fungusStem', x, soil, z, h, h, h, 0xf3d492);
  solid(x, soil + h * 0.339, z, h * 0.157, h * 0.676, h * 0.157);
  add(
    'toadstool',
    x,
    soil,
    z,
    size,
    h,
    size,
    tint,
    'toadstool',
    rand(-0.102, 0.102),
    rand(0, tau),
    rand(-0.12, 0.12),
  );
}
function fern(x, z, size) {
  for (let i = 0; i < 6; i++) {
    const a = 2.4 * i,
      b = Math.sin(a),
      c = Math.cos(a),
      l = rand(0.58, 1.16) * size;
    for (let j = 0; j < 9; j++) {
      const t = j / 9,
        u = x + t * b * l,
        v = z + t * c * l,
        y = soil + size * (1.37 * t - 0.98 * t * t);
      const m = (j + 1) / 9;
      stem(
        [u, y, v],
        [x + m * l * b, soil + size * (1.37 * m - 0.98 * m * m), z + m * l * c],
        size * 0.008,
        0x90a543,
      );
      if (j < 2) continue;
      for (const sign of [-1, 1]) {
        const d = l * (0.43 - 0.366 * t);
        add(
          'frond',
          u,
          y,
          v,
          d,
          0.54 * d,
          d,
          pick([0x70a343, 0x79a838, 0x9aaf42]),
          'meadow',
          -0.3,
          a + sign * 1.19,
          sign * 0.21,
          'petal',
        );
      }
    }
  }
}
// Each scene occupies the strip of soil beyond the exposed roots. Avoid
// placing landmarks in front of them. Their scale is the invitation to look.
function web() {
  const silk = 0xc3b9ac;
  const knots = [];
  for (let s of [-1, 1]) {
    line(s * 0.117, 0, 0, s * 0.096, 0.227, 0, 0.0088, oak, 'twig');
    line(s * 0.106, 0.137, 0, s * 0.14, 0.214, 0, 0.005, oak, 'twig');
  }
  for (let i = 0; i < 11; i++) {
    const a = (tau * i) / 11,
      dx = Math.cos(a),
      dy = Math.sin(a),
      r = 0.09 / Math.max(Math.abs(dx), Math.abs(dy));
    const reach = 0.096 / Math.abs(dx);
    knots.push([r * dx, 0.115 + r * dy, 0]);
    stem([0, 0.115, -0.008], [r * dx, 0.115 + r * dy, 0], 0.00046, silk);
    if (reach < 0.157) stem([r * dx, 0.115 + r * dy, 0], [reach * dx, 0.115 + reach * dy, 0], 0.00053, silk);
  }
  for (let i = 0; i < 11; i++)
    for (let j = 1; j < 7; j++) {
      const points = [i, (i + 1) % 11].map((n) => {
        const [x, y] = knots[n],
          a = j / 6;
        return [x * a, 0.115 + a * (y - 0.115), -0.008 * (1 - a)];
      });
      stem(points[0], points[1], 0.00038, silk);
      if ((i * j) % 3 === 0) seed(...points[0], 0.0032, 0.0041, 0.0032, 0xebe3c9);
    }
  seed(0, 0.125, 0.003, 0.019, 0.02, 0.012, iron);
  seed(0, 0.113, 0.003, 0.011, 0.014, 0.009, 0x813022);
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const legY = 0.108 + 0.007 * k;
      stem([0, 0.118, 0.002], [s * 0.011, legY, 0.009], 0.0012, iron);
      stem([s * 0.011, legY, 0.009], [s * 0.02, 0.118 + 0.021 * (k - 1.5), 0.001], 0.00084, iron);
    }
}
// A seven-spot ladybird has one black spot across the elytral suture.
export function beetle(x, y, z, yaw, morph = 0, scale = 0.327) {
  if (!shapes.elytra) {
    const g = (shapes.elytra = new T.SphereGeometry(0.5, 34, 24));
    const p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getZ(i),
        h = p.getY(i);
      p.setXYZ(i, u, h * (h < 0 ? 0.316 : 1 - 0.131 * Math.exp(-2100 * v * v)), v * (1 - 0.16 * u));
      uv.setXY(i, u + 0.5, v + 0.5);
    }
    g.computeVertexNormals();
    canvas('ladybird', 256, 256, (c) => {
      c.fillStyle = '#db250b';
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#1c1311';
      c.fillRect(0, 126, 256, 4);
      for (const [x, z, r] of [
        [210, 128, 17],
        [48, 82, 17],
        [48, 175, 18],
        [113, 41, 19],
        [108, 213, 19],
        [165, 83, 21],
        [164, 175, 22],
      ]) {
        c.beginPath();
        c.arc(x, z, r, 0, tau);
        c.fill();
      }
    });
  }
  const key = morph ? 'harlequin' + morph : 'ladybird';
  if (morph && !textures[key])
    canvas(key, 192, 192, (c, w, h) => {
      c.scale(w / 256, h / 256);
      c.fillStyle = ['', '#ee7921', '#ee4319', '#ffa536', '#de3016'][morph];
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#1d1311';
      c.fillRect(0, 126, 256, 4);
      const r = variation(morph + 291);
      for (let s of [-1, 1])
        for (let j = 0; j < [0, 2, 9, 0, 5][morph]; j++) {
          const x = 56 + (j % 3) * 62 + r(-12, 15),
            y = 128 + s * (31 + Math.floor(j / 3) * 31 + r(-6, 5));
          c.beginPath();
          c.arc(x, y, r(8, 16), 0, tau);
          c.fill();
        }
    });
  group(
    x,
    y,
    z,
    yaw,
    () => {
      const dark = 0x191414;
      ball(0.012, 0.005, 0, 0.011, 0.009, 0.014, dark, 'white', 'dew');
      ball(0.018, 0.004, 0, 0.006, 0.006, 0.009, iron, 'white', 'dew');
      add('elytra', -0.003, 0.0045, 0, 0.029, 0.022, 0.024, 0xffffff, key, 0, 0, 0, 'dew');
      for (let s of [-1, 1]) {
        add('seed', 0.014, 0.0074, s * 0.0045, 0.006, 0.003, 0.0045, cream, 'white', 0, 0.11, 0.26);
        stem([0.017, 0.004, s * 0.0021], [0.022, 0.006, s * 0.0076], 0.00031, dark);
        for (let k = -1; k <= 1; k++) {
          const hip = [0.002 + k * 0.005, 0.003, s * 0.005],
            knee = [0.004 + k * 0.012, 0.0039, s * (k ? 0.0095 : 0.0124)],
            tip = [0.004 + k * 0.014, 0.0001, s * 0.014];
          stem(hip, knee, 0.00068, dark);
          stem(knee, tip, 0.0005, dark);
          stem(tip, [tip[0] + k * 0.002, 0.0002, tip[2] + s * 0.001], 0.00039, dark);
        }
      }
    },
    scale,
  );
}
function nectar(x, z) {
  // Co-ordinates come from the actual stamens. A bee rises, backs off,
  // changes bearing, overshoots a little, then settles and feeds.
  const flowers = blossoms.get(x);
  const path = [0, 5, 1, 7, 4, 8, 2].map((i) => flowers[i]);
  const offset = Math.abs(path[1][1]) * 137;
  const M = new T.Matrix4(),
    R = M.clone(),
    W = M.clone();
  let last, stroke;
  function fly(m, t, side = 0) {
    if (last !== t) {
      last = t;
      const tick = (t + offset) / 1.79;
      const k = Math.floor(tick) % path.length,
        v = tick % 1;
      const [a, b, c] = path[k],
        [A, B, C] = path[(k + 1) % path.length];
      const p = T.MathUtils.smoothstep(v, 0.321, 0.923),
        lift = T.MathUtils.smoothstep(v, 0.21, 0.51) * (1 - T.MathUtils.smoothstep(v, 0.71, 1));
      const angle = Math.atan2(a - A, c - C);
      const turn = Math.atan2(path[(k + 6) % 7][0] - a, path[(k + 6) % 7][2] - c);
      const bearing =
        turn +
        Math.atan2(Math.sin(angle - turn), Math.cos(angle - turn)) * T.MathUtils.smoothstep(v, 0.12, 0.48);
      const rise = Math.max(b, B) + 0.036 + 0.012 * Math.sin(k * 5);
      const y = b + (B - b) * p;
      M.makeRotationY(bearing).multiply(R.makeRotationX(-0.239 * (1 - lift) + 0.095 * Math.sin(t * 18)));
      M.setPosition(
        a + (A - a) * p + 0.006 * lift * Math.sin(t * 16),
        y + (rise - y) * lift + 0.001 * Math.sin(t * 14),
        c + (C - c) * p + 0.008 * lift * Math.cos(t * 13),
      );
      stroke = 0.486 + (0.1 + 0.887 * lift) * Math.sin(t * 236);
    }
    m.copy(M);
    if (side) m.multiply(W.makeRotationZ(stroke * side));
  }
  animateParts(0, 0, 0, fly, () => {
    seed(0, 0, 0.006, 0.011, 0.011, 0.017, 0xe39519);
    for (let k = 0; k < 3; k++)
      add(
        'nut',
        0,
        0,
        0.003 + 0.0038 * k,
        0.0115 - 0.00061 * k,
        0.00186,
        0.0115 - 0.00061 * k,
        iron,
        'white',
        pi / 2,
      );
    seed(0, 0.0004, -0.003, 0.011, 0.012, 0.011, 0x9a611d);
    seed(0, 0, -0.009, 0.009, 0.009, 0.007, iron);
    for (const s of [-1, 1]) {
      seed(s * 0.0037, 0.001, -0.0103, 0.003, 0.005, 0.004, 0x141213);
      stem([s * 0.001, 0.002, -0.01], [s * 0.004, 0.006, -0.015], 0.00038, iron);
      for (let k = 0; k < 3; k++) {
        const z = 0.004 * k - 0.006;
        stem([0, 0, z], [s * 0.006, -0.003, z], 0.00056, iron);
        stem([s * 0.006, -0.003, z], [s * 0.004, -0.007, z + 0.003], 0.00043, iron);
      }
      seed(s * 0.0056, -0.004, 0.004, 0.003, 0.003, 0.004, 0xffb61e);
    }
  });
  for (const s of [-1, 1])
    animateParts(
      0,
      0,
      0,
      (m, t) => fly(m, t, s),
      () => {
        for (let j = 0; j < 2; j++)
          add(
            'seed',
            s * (0.008 - 0.002 * j),
            0.003,
            0.005 * j,
            0.016 - j * 0.004,
            0.00053,
            0.006,
            0xf2dfb4,
            'white',
            0,
            -s * (0.29 + j * 0.42),
          );
        stem([0, 0.0035, -0.003], [s * 0.014, 0.0035, 0.002], 0.00021, 0xaf8861);
      },
    );
}
function pumpkins() {
  for (let j = 0; j < 3; j++) {
    const r = [0.053, 0.039, 0.03][j];
    const x = [0, -0.079, 0.067][j],
      z = j === 0 ? -0.024 : 0.026;
    for (let k = 0; k < 12; k++) {
      const a = (tau * k) / 12;
      add(
        'seed',
        x + 0.468 * r * Math.sin(a),
        r * 0.79,
        z + 0.468 * r * Math.cos(a),
        r * 0.62,
        r * 1.587,
        r * 1.21,
        k % 2 ? 0xc6600d : 0xdf6d14,
        'white',
        0,
        a,
      );
    }
    solid(x, r * 0.701, z, r * 1.52, r * 1.412, r * 1.587);
    line(x, 1.52 * r, z, x + 0.011, 1.99 * r, z, 0.007, 0x59612b, 'twig');
    add('planeLeaf', x, r * 1.6, z, 0.04, 0.04, 0.061, moss, 'white', 0.161, j);
  }
}

function gardenAssets() {
  groundTextures();
  soilAssets();
  snailArt();
  mantle();
  mushroomArt();
  const m = (shapes.frond = new T.BufferGeometry());
  m.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0, -0.198, 0.059, 0.34, 0, 0.164, 0.48, 0.198, 0.061, 0.34, 0, 0.127, 1],
      3,
    ),
  );
  m.setAttribute('uv', new T.Float32BufferAttribute([0.5, 0, 0, 0.34, 0.5, 0.48, 1, 0.34, 0.5, 1], 2));
  m.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]);
  m.computeVertexNormals();
}
export function gardens() {
  gardenAssets();
  for (const [i, [x, z, s]] of beds.entries())
    group(
      x,
      0,
      z,
      0,
      () => {
        bed(i);
        grass(i);
        if (i) {
          const sign = i % 2 ? 1 : -1;
          flowers(-0.344, 0.458, 9, pick([0x8553ba, cream, 0xfbbf35, 0xff8581]));
          if (i % 2) nectar(-0.344, 0.458);
          fern(0.335, -0.46, 0.189);
          const world = [null, pot, web, bulbs, skiff, straps, pumpkins, nest][i];
          group(0, soil, sign * 0.664, sign === 1 ? 0 : pi, world);
          for (let j = 0; j < 6; j++)
            mushroom(
              -0.317 + 0.07 * Math.sin(2.4 * j),
              -0.364 + 0.06 * Math.cos(2.4 * j),
              rand(0.035, 0.123),
              pick([0xffe4d5, 0xdbcaac]),
            );
        }
      },
      s,
    );
  profiledSurface(footbridge);
  creek();
  for (let j = 0; j < 18; j++) {
    const z = j < 7 ? -0.041 - 0.05 * j : -0.841 - 0.049 * (j - 7);
    const x = 0.673 + 0.023 * Math.sin(j * 2.4);
    slate(x, z, j);
  }
  for (let j = 0; j < 129; j++) {
    const x = rand(0.511, 0.777),
      z = rand(-0.482, -0.053);
    if (Math.abs(x - 0.673) < 0.067) continue;
    add(
      'sedge',
      x,
      soil,
      z,
      0.334,
      rand(0.093, 0.285),
      0.377,
      pick([0xe0b44a, 0x8e9b34, 0x799530]),
      'meadow',
      0,
      rand(0, tau),
      0,
      'petal',
    );
  }
  flowers(0.844, -0.223, 12, cream);
  flowers(0.836, -1.298, 12, 0xf89649);
  fern(0.967, -0.312, 0.189);
  fern(0.89, -1.071, 0.19);
  fern(0.989, -1.451, 0.18);
  for (let j = 0; j < 8; j++)
    mushroom(0.557 + rand(-0.024, 0.029), -0.929 - 0.055 * j, rand(0.035, 0.121), 0xffffff);
  snail(0.83, -0.426, -1.895, 0.742);
  snail(0.559, -0.794, 0.728, 0.427);
  add('whorl', 0.728, 0.033, -1.146, 0.017, 0.016, 0.013, 0xeddec8, 'white', 0.337, 0.694, 0.12);
  nectar(0.844, -0.223);
  beetle(0.701, 0.022, -0.314, 0.67);
  beetle(0.716, 0.021, -0.963, -0.329);
}
