import * as T from 'three';
import { canvas, add, box, group, pi, shapes, line, ring, pole, solid, textures } from './render.js';
import { variation } from './street-trees.js';

function weave(style) {
  const key = 'cloth' + style;
  if (textures[key]) return key;
  canvas(key, style === 'geese' ? 768 : 256, style === 'geese' ? 512 : 384, (c, w, h) => {
    const ink = (color, x, y, a, b) => {
      c.fillStyle = color;
      c.fillRect(x, y, a, b);
    };
    const r = variation(623);
    if (style === 'geese') {
      ink('#4b3730', 0, 0, w, h);
      ink('#d2a468', 5, 6, w - 10, h - 12);
      const scraps = ['#a7442a', '#c1702d', '#355759', '#405671', '#822f39', '#bf5346', '#f6cc88', '#2c3b50'];
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 16; j++) {
          const x = 18 + i * 61,
            y = 16 + j * 30;
          ink(j % 5 === 1 ? '#efcf9b' : '#faebc9', x, y, 61, 30);
          c.fillStyle = scraps[Math.floor(r(0, scraps.length))];
          c.beginPath();
          c.moveTo(x, y + (i % 2 ? 0 : 30));
          c.lineTo(x + 30.5, y + (i % 2 ? 30 : 0));
          c.lineTo(x + 61, y + (i % 2 ? 0 : 30));
          c.fill();
          c.strokeStyle = '#4a302a76';
          c.lineWidth = 1;
          c.strokeRect(x, y, 61, 30);
          c.setLineDash([2, 3]);
          c.strokeStyle = '#ffe6c998';
          c.stroke();
          c.setLineDash([]);
        }
      for (let x = 0; x < w; x += 3) ink('#00000014', x, 0, 1, h);
    } else if (style === 'jeans') {
      ink('#445a77', 0, 0, w, h);
      // View of the back. Cuffs, the yoke and topstitched pockets.
      ink('#23385c', 0, 0, w, 22);
      ink('#b57c44', 0.72 * w, 1, 0.18 * w, 18);
      c.lineWidth = 3;
      c.strokeStyle = '#ca9863';
      for (let u of [0.236, 0.765]) {
        c.strokeRect(w * (u - 0.131), h * 0.103, w * 0.266, h * 0.171);
        c.strokeRect(w * (u - 0.131), h * 0.111, w * 0.266, 2);
      }
      ink('#254263', 0, h - 15, w, 15);
      c.save();
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.31);
      c.lineTo(w * 0.628, h);
      c.lineTo(w * 0.367, h);
      c.clip();
      c.clearRect(0, 0, w, h);
      c.restore();
    } else {
      ink('#ece1c8', 0, 0, w, h);
      if (style === 'check')
        for (let i = 0; i < 27; i++) {
          ink('#8a201a77', 0, 16 * i, w, 8);
          ink('#9c282788', 16 * i, 0, 8, h);
        }
      if (style === 'towel') for (let y of [24, 31, 44, h - 24, h - 31, h - 44]) ink('#3a556d', 0, y, w, 4);
      if (style === 'shirt') {
        for (let i = 0; i < 32; i++) ink('#52828c55', i * 8, 0, 2, h);
        ink('#fffcf1', 0.479 * w, 0, 12, h);
        for (let i = 0; i < 6; i++) ink('#524539', w * 0.5 - 3, 36 + i * 56, 5, 5);
        ink('#81aeb9', w * 0.216, h * 0.53, w * 0.202, h * 0.194);
        c.beginPath();
        c.arc(0.5 * w, h, 0.088 * w, 0, pi * 2);
        c.fillStyle = '#8e9ca1';
        c.fill();
      }
    }
    for (let i = 0; i < 1800; i++) ink('#3825131a', r(0, w), r(0, h), r(1, 4), 0.92);
  });
  return key;
}
function shape(style) {
  const name = style === 'shirt' ? 'hungShirt' : 'hungCloth';
  if (shapes[name]) return name;
  // The hem doubles back over the line. Fold amplitude dies away at
  // the pegs. A wider row of vertices at the bottom gives the sleeves.
  const p = [],
    uv = [],
    ix = [];
  for (let j = -2; j <= 24; j++)
    for (let i = 0; i <= 36; i++) {
      const u = i / 36,
        v = j / 24,
        f = Math.max(0, v),
        k = f * 0.6 + 0.4,
        depth =
          j < 0
            ? -0.037
            : 0.011 + k * (0.027 * Math.sin(u * 33 + f * 2.67) + 0.024 * Math.sin(u * 15 - f * 1.8));
      const width =
        style === 'shirt' ? (j < 15 ? 0.661 : j === 15 ? 0.913 : j < 20 ? 1 : j === 20 ? 0.875 : 0.714) : 1;
      const x = (u - 0.5) * width + 0.018 * f * Math.sin(v * 3.51);
      const y = j < 0 ? -Math.abs(v) * 0.83 : -v - 0.017 * Math.sin(u * pi) * Math.sin(pi * v);
      p.push(x, y, depth);
      uv.push(u, 1 - Math.abs(v));
      const q = p.length / 3 - 1;
      if (i && j !== -2) ix.push(q - 38, q - 1, q, q - 38, q, q - 37);
    }
  const g = (shapes[name] = new T.BufferGeometry());
  g.setIndex(ix);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return name;
}
export function peg(x, y, z) {
  for (let s of [-1, 1]) box(x, y, z + s * 0.011, 0.015, 0.089, 0.013, 0xd9a469, 'wood', 0, 0.09 * s);
  add('pole', x, y + 0.004, z, 0.016, 0.019, 0.016, 0x545358, 'white', 0, 0, pi / 2, 'metal');
}
// Local X is the line between the two pulleys.
export function laundry(x, y, z, yaw, span, articles, posts = true) {
  group(x, 0, z, yaw, () => {
    const d = span * 0.5;
    for (let s of [-1, 1]) {
      if (posts) {
        pole(s * d, y / 2, 0, 0.043, y + 0.226, 0x3d4742);
        pole(s * d, 0.099, 0, 0.114, 0.198, 0x6e695b);
        solid(s * d, y / 2, 0, 0.094, y, 0.094);
        box(s * d, y + 0.062, 0, 0.058, 0.065, 0.824, 0x475353);
      }
      ring(s * d, y - 0.048, 0.19, 0.07, 0.016, 0x4a4946);
      add('pole', s * d, y - 0.048, 0.108, 0.031, 0.197, 0.031, 0xb89957, 'white', pi / 2);
    }
    const sag = (u) => y + 0.023 - 0.179 * (1 - (u / d) ** 2);
    for (let j = 0; j < 24; j++) {
      let u = span * (j / 24 - 0.5),
        v = span * ((j + 1) / 24 - 0.5);
      for (let a of [0, -0.14]) line(u, sag(u) + a, 0.19, v, sag(v) + a, 0.19, 0.006, 0xbfae90, 'twig');
    }
    for (let [u, w, h, style, tint = 0xffffff] of articles) {
      const v = sag(u) + 0.014,
        angle = Math.atan((0.358 * u) / (d * d));
      add(shape(style), u, v, 0.19, w, h, Math.min(h, 1.321), tint, weave(style), 0, 0, angle, 'linen');
      const b = (style === 'shirt' ? 0.29 : 0.418) * w;
      for (const k of [-1, 1]) peg(u + b * k, sag(u + b * k) + 0.013, 0.192);
      if (w > 1.43) peg(u, v, 0.193);
      if (posts) solid(u, v - h * 0.5, 0.199, w * 0.895, h - 0.012, 0.047);
    }
  });
}
