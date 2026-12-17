import * as T from 'three';
import {
  add,
  group,
  plane,
  point,
  pi,
  box,
  line,
  ball,
  ring,
  canvas,
  lettering,
  shapes,
  animateParts,
} from './render.js';
import { terrain } from './perches.js';
const { sin, cos, abs, min, max } = Math;
const tau = 2 * pi;
function rise(u, v) {
  const wear = 0.0038 * Math.exp(-((u - 0.021) ** 2) / 0.052);
  const chip = 0.0051 * max(0, 1 - (abs(0.444 - u) + abs(0.072 + v)) / 0.034);
  const eased = min(1, max(0, (0.082 - abs(v)) / 0.024));
  return max(0, (0.016 - wear) * eased - chip);
}
function undercoat() {
  // Two crosscut stiles either side of a long bottom rail.
  canvas('bareRail', 1312, 128, (c, w, h) => {
    c.fillStyle = '#bb8156';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 145; i++) {
      c.strokeStyle = i % 3 ? '#60432751' : '#f0c0935c';
      c.lineWidth = 0.35 + (i % 4) * 0.491;
      c.beginPath();
      for (let k = 0; k <= 91; k++) {
        let x = (k / 91) * w;
        c.lineTo(x, i + 2 * sin(x / 23 + i / 13) + 4 * cos(i / 36 + x * 0.007) + 7.8 * sin(i / 31 - x / 108));
      }
      c.stroke();
    }
    for (const k of [0, w - 115]) {
      c.save();
      c.translate(k, 0);
      c.beginPath();
      c.rect(0, 0, 115, h);
      c.clip();
      c.fillStyle = '#9c633f';
      c.fillRect(0, 0, 115, h);
      for (let j = 0; j < 31; j++) {
        c.strokeStyle = j % 5 === 0 ? '#ebb57788' : '#44221183';
        c.lineWidth = 1.3;
        c.beginPath();
        c.ellipse(23, 27, j * 7 + 1, j * 5.8 + 1, 0.24, 0, tau);
        c.stroke();
      }
      c.restore();
      c.fillStyle = '#34231a';
      c.fillRect(k === 0 ? 115 : k, 0, 2, h);
    }
    // Blackened nail heads sit in the unpainted face.
    for (let x of [35, 152, 1142, 1258]) {
      c.fillStyle = '#4a3528';
      c.beginPath();
      c.arc(x, 65 + sin(x) * 21, 4, 0, tau);
      c.fill();
    }
    for (let s of [-1, 1])
      for (let j = 0; j < 61; j++) {
        c.fillStyle = ['#efe6cd', '#57564e', '#bfaa71', '#613927'][j % 4];
        c.beginPath();
        c.ellipse(
          (j * 227.76) % w,
          s === -1 ? 0 : h,
          2.1 + (j % 12),
          2 + (j % 7) ** 1.42,
          0.2 * sin(j),
          0,
          tau,
        );
        c.fill();
      }
  });
  canvas(
    'saddleStone',
    1016,
    164,
    (c, w, h) => {
      c.fillStyle = '#dddbcd';
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 63; k++) {
        c.lineWidth = k % 6 === 2 ? 1.8 : 0.717;
        c.strokeStyle = k % 5 ? '#6e666129' : '#fff5ed8f';
        c.beginPath();
        const x = ((k * 183.7) % (w + 70)) - 37;
        for (let j = 0; j <= 62; j++)
          c.lineTo(
            x + sin(j * 0.208 + k) * 12 + j * 1.36 + sin(4 * j + k * 0.78) * 2.86 + sin(0.66 * j) * 4,
            j * 2.75,
          );
        c.stroke();
      }
      for (const y of [0, 161]) {
        c.fillStyle = '#4a382b';
        c.fillRect(0, y, w, 3);
        c.fillStyle = '#a1a093';
        c.fillRect(0, y < 3 ? 3 : 155, w, 5);
      }
      c.fillStyle = '#afa19083';
      for (let k = 0; k < 2800; k++) c.fillRect((k * 235.432) % w, (k * 914.1033) % h, 3 * sin(k), 1.14);
      c.fillStyle = '#5d51346b';
      c.fillRect(0, 21, w, 1);
      c.fillRect(0, 142, w, 1);
    },
    false,
    124000,
  );
  const g = (shapes.wornMarble = new T.PlaneGeometry(0.967, 0.164, 64, 18).rotateX(-pi / 2));
  const p = g.attributes.position;
  for (let j = 0; j < p.count; j++) p.setY(j, rise(p.getX(j), p.getZ(j)));
  g.computeVertexNormals();
  // A small skein of denim, hair and wool. A single shared geometry in
  // each room, rolled to put a different side against the door stop.
  let vertices = [],
    indices = [];
  for (let j = 0; j < 96; j++) {
    const a = 2.397 * j,
      r = 0.006 + 0.008 * sin(17 * j) ** 2;
    const offset = vertices.length / 3;
    for (let k = 0; k <= 38; k++) {
      const u = k / 38,
        t = a + u * (j % 3 ? 3.43 : 7.21);
      const x = r * cos(t) + 0.006 * cos(a * 3),
        y = 0.012 + (0.004 + 0.009 * abs(sin(a))) * sin(3 * t + 0.314 * j),
        z = r * sin(t) + 0.007 * cos(a);
      const w = 0.000074 + 0.000199 * sin(j) ** 2;
      vertices.push(x - w, y - w, z, x + w, y + w, z + 0.000219 * cos(t));
      let l = offset + k * 2;
      if (k) indices.push(l - 2, l - 1, l, l - 1, l, l + 1);
    }
  }
  const f = (shapes.dustBall = new T.BufferGeometry());
  f.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  f.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2));
  f.setIndex(indices);
  f.computeVertexNormals();
}

function curl(u, z) {
  return 0.00024 + 0.016 * sin(((z + 0.095) * pi) / 0.19) ** 2 + 0.011 * max(0, 1 - abs(z) / 0.023);
}
export function menuSheet(vintage = false) {
  const key = dumplingMenu(vintage);
  add(key, 0, 0, 0, 1, 1, 1, 0xffffff, key, 0, 0, 0, 'paper');
  terrain(point(0, 0, 0), point(1, 0, 0), 0.132, 0.19, curl);
}
function dumplingMenu(vintage = false) {
  const key = vintage ? 'dumplings99' : 'dumplings26';
  if (shapes[key]) return key;
  lettering(
    key,
    373,
    529,
    vintage ? '#f0ce98' : '#ede5c4',
    '#882421',
    (c) => {
      c.lineWidth = 5;
      c.strokeRect(19, 19, 335, 489);
      c.font = 'bold 50px Georgia';
      c.textAlign = 'center';
      c.fillText('LUCKY  STAR', 186, 85, 307);
      c.font = 'bold 24px Georgia';
      c.fillText('HANDMADE DUMPLINGS', 186, 128, 291);
      c.font = '19px Arial';
      c.fillText('WEST VILLAGE  /  212 555 0173', 186, 170);
      const rows = vintage ? ['4.25', '3.75', '4.50', '1.00'] : ['12.95', '11.95', '13.50', '3.50'];
      c.textAlign = 'left';
      c.font = 'bold 23px Georgia';
      ['Pork + chive', 'Mushroom', 'Shrimp + ginger', 'Scallion pancake'].forEach((s, k) => {
        c.fillText(s, 38, 232 + 48 * k, 193);
        c.fillText(rows[k], 264, 232 + 48 * k);
      });
      c.fillRect(35, 400, 301, 3);
      c.font = 'bold 25px Arial';
      c.fillText(vintage ? 'AUTUMN 1999' : 'AUTUMN 2026', 54, 450);
      c.font = 'italic 24px Georgia';
      c.fillText(vintage ? 'Delivery by bicycle' : 'Open until midnight', 48, 487, 277);
    },
    97000,
  );
  const g = (shapes[key] = new T.PlaneGeometry(0.132, 0.19, 4, 28).rotateX(-pi / 2));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    p.setY(i, curl(0, z));
  }
  g.computeVertexNormals();
  return key;
}
function wear(hinge, n) {
  for (let k = 0; k < 33; k++) {
    const t = (k + 0.5) * 0.045,
      r = 0.89 - 0.007 * sin(k * 3.17);
    const tint = n % 2 ? 0xe4bb8a : 0xf1cd95;
    box(
      hinge * (0.476 - r * cos(t)),
      0.000131 + 0.000021 * sin(k),
      r * sin(t),
      0.0023 + 0.004 * sin(k) ** 2,
      0.00017,
      0.035,
      tint,
      'white',
      hinge * t,
    );
  }
}
// The underside of a leaf and the coats of paint along its edge. They hang
// on the leaf, and swing with it when the door is opened.
export function leafEdge(id, j, number, hinge, gap, tint) {
  const n = 13 * id + 4 * j + number;
  plane(0, gap - 0.000136, 0, 0.968, 0.065, 0xffffff, 'bareRail', n % 2 ? pi : 0, pi / 2);
  for (let i = 0; i < 11; i++) {
    const c = [0xe8ddca, 0xb18054, 0x745833, 0xd1c19c, 0x274855, tint][i % 6];
    const x = -hinge * 0.405,
      h = 0.000209;
    box(
      x,
      gap - 0.00017 - (11 - i) * h,
      -0.029 - 0.00032 * i,
      0.062 - 0.004 * i,
      h,
      0.0091 - 0.000551 * i,
      c,
      'white',
      0.078 * sin(i),
    );
  }
}
export function saddle(id, j, number, hinge, gap, closed, tint) {
  if (!shapes.wornMarble) undercoat();
  const n = 13 * id + 4 * j + number;
  add(
    'wornMarble',
    0,
    0,
    0,
    1,
    1,
    1,
    [0xe8dece, 0xd9d5cd, 0xb9c2c4][n % 3],
    'saddleStone',
    0,
    n % 2 ? pi : 0,
  );
  terrain(point(0, 0, 0), point(1, 0, 0), 0.967, 0.164, n % 2 ? (u, v) => rise(-u, -v) : rise);
  // Sand and the ends of the fibres standing up above the coir.
  for (let i = 1; i <= 24; i++) {
    const t = n * 71 + i * 2.414;
    const x = 0.419 * sin(t),
      z = -0.292 + 0.205 * cos(1.691 * t);
    if (i % 2)
      add('pebble', x, 0.0013, z, 0.0032, 0.002, 0.0027, i % 3 ? 0xdfc798 : 0x67624e, 'white', t, 0, n);
    else
      line(
        x,
        0.0006,
        z,
        x + 0.002 * cos(t),
        0.0014 + 0.003 * sin(t) ** 2,
        z + 0.002,
        0.00018,
        i % 4 ? 0xb58c66 : 0x7f6436,
        'rod',
      );
  }
  plane(
    0.331 * sin(n),
    0.0011,
    -0.31 + 0.17 * cos(n),
    0.031,
    0.039,
    n % 2 ? 0xb85e20 : 0xd9a83c,
    'maple',
    n,
    -pi / 2,
    0,
    'lit',
  );
  if (!closed) return;
  if (!j || n % 3 !== 1) wear(hinge, n);
  const x = hinge * 0.411,
    v = -0.092;
  group(x, 0, v, n * 0.21, () => {
    animateParts(
      0,
      0.001,
      0,
      (m, t) => {
        m.makeRotationZ(0.26 * sin(t * 2.319 + n) * (0.59 + 0.41 * cos(t * 0.717)));
        m.elements[12] = 0.0024 * cos(2.31 * t + n);
      },
      () => {
        add('dustBall', 0, 0.003, 0, 1.19, 1.38, 1.28, n % 2 ? 0xb4a995 : 0xa09a94);
        ball(0, 0.014, 0, 0.018, 0.019, 0.021, 0x786553);
      },
      1.31,
    );
    for (let k = 0; k < 21; k++) {
      const v = k * 0.243;
      line(
        0.031 * cos(v),
        0.002 + 0.008 * sin(v) ** 2,
        0.028 * sin(v),
        0.031 * cos(v + 0.243),
        0.002 + 0.008 * sin(v + 0.243) ** 2,
        0.028 * sin(v + 0.243),
        0.00018,
        k < 10 ? 0x223d65 : 0x573028,
        'rod',
      );
    }
  });
  ring(x - hinge * 0.039, 0.00122, -0.122, 0.0038, 0.00095, 0xbea668, pi / 2, 0, 'alloy');
  if (id === 2) {
    group(-hinge * 0.211, 0.00071, j === 1 ? 0.171 : 0.163, pi + (j === 1 ? 0.061 : -0.024), () =>
      menuSheet(),
    );
  }
}
