import * as T from 'three';
import {
  add,
  ball,
  box,
  ring,
  plane,
  line,
  group,
  pi,
  canvas,
  animateParts,
  shapes,
  textures,
} from './render.js';
import { eased } from './edges.js';
import { touch } from './touch.js';

const rubber = 0x18191a,
  metal = 0xb9b4a5,
  slate = 0x2d2d2d,
  orange = 0xf06c22,
  pigskin = 0xb49061;
const white = 0xffffff,
  ink = '#151b21',
  cream = '#fff3ce',
  gold = '#fac449',
  red = '#912116';
function words(c, text, x, y, size, max, tint = ink, face = 'bold ' + size + 'px Arial') {
  c.fillStyle = tint;
  c.font = face;
  c.fillText(text, x, y, max);
}
function paper(name, w, h, colour, draw, budget = 31900) {
  canvas(
    name,
    w,
    h,
    (c, w, h) => {
      c.fillStyle = colour;
      c.fillRect(0, 0, w, h);
      draw(c, w, h);
    },
    false,
    budget,
  );
}
// Geometry for the ink, down to the curling edge of a parking envelope.
// Parameter x runs in reading order, y runs from the bottom to the top.
function film(key, map, fn, w = 1, h = 1) {
  const id = 'decal-' + key;
  if (!shapes[id]) {
    const geo = (shapes[id] = new T.PlaneGeometry(1, 1, w, h));
    const p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) p.setXYZ(j, ...fn(p.getX(j), p.getY(j)));
    geo.computeVertexNormals();
  }
  add(id, 0, 0, 0, 1, 1, 1, white, map, 0, 0, 0, 'sign');
}
function documents() {
  for (let k = 0; k < 3; k++) {
    const white = '#fffed6',
      dark = ['#294673', '#5a2e16', '#27513f'][k];
    paper('autoDecal' + k, 384, 139, '#efe2c5', (c, w, h) => {
      for (const j of [0, 1]) {
        const x = j * 196,
          clr = j ? dark : ink;
        c.fillStyle = j ? ['#9ebada', '#f9a851', '#96c69f'][k] : '#f3be76';
        c.fillRect(x, 0, 188, 139);
        c.fillStyle = clr;
        c.fillRect(x + 3, 4, 182, 20);
        words(c, j ? 'N.Y.   •   INSPECTED' : 'NEW YORK STATE', x + 12, 20, 16, 163, white);
        words(c, j ? '10' : '01', x + 13, 88, 66, 76, clr);
        words(c, k === 1 ? '26' : '27', x + 97, 89, 62, 77, clr);
        words(c, j ? 'SAFETY   /   EMISSIONS' : 'REGISTRATION', x + 12, 109, 12, 164, clr);
        for (let n = 0; n < 56; n++) {
          c.fillStyle = clr;
          c.fillRect(x + 12 + 2.95 * n, 116, (n % 5) * 0.45 + 0.52, 14);
        }
      }
    });
  }
  paper(
    'noStanding',
    312,
    512,
    '#ff5616',
    (c, w, h) => {
      c.fillStyle = '#ed4316';
      c.fillRect(0, 24, w, 26);
      c.fillRect(17, 332, w - 32, 136);
      words(c, 'CITY OF NEW YORK', 26, 88, 26, 266);
      words(c, 'PARKING', 17, 165, 66, 276);
      words(c, 'VIOLATION', 17, 226, 61, 276);
      words(c, 'PLEASE READ BOTH SIDES', 21, 264, 19, 267);
      words(c, 'KEEP THIS ENVELOPE', 21, 292, 20, 265);
      c.fillStyle = '#f8ecd1';
      c.fillRect(26, 348, 261, 103);
      words(c, 'NO STANDING', 39, 378, 22, 224);
      words(c, 'STREET CLEANING', 39, 406, 19, 228);
      words(c, '10 / 27 / 26    9:42 AM', 39, 433, 17, 224, red);
    },
    82170,
  );
  paper(
    'fareRules',
    424,
    236,
    gold,
    (c) => {
      c.fillStyle = ink;
      c.fillRect(0, 0, 424, 53);
      words(c, 'NYC  TAXI', 12, 41, 39, 204, gold);
      words(c, 'METERED FARE', 233, 37, 22, 181, cream);
      words(c, '$3.00', 12, 131, 79, 205);
      words(c, '+ 70¢', 232, 131, 69, 171);
      words(c, 'INITIAL FARE', 20, 158, 21, 183);
      words(c, 'PER 1/5 MILE', 232, 158, 21, 169);
      c.fillStyle = ink;
      c.fillRect(9, 173, 406, 3);
      words(c, 'TOLLS AND SURCHARGES EXTRA', 15, 203, 21, 389);
      words(c, 'PLEASE TAKE YOUR RECEIPT', 17, 226, 15, 385);
    },
    66750,
  );
  paper(
    'salPermit',
    486,
    271,
    '#f1e4be',
    (c) => {
      c.fillStyle = '#124b55';
      c.fillRect(0, 0, 486, 56);
      words(c, 'NYC   TLC', 13, 41, 37, 168, cream);
      words(c, 'TAXICAB DRIVER', 227, 38, 26, 247, cream);
      c.drawImage(textures.salFace.image, 12, 72, 173, 174);
      words(c, 'SALVATORE', 202, 111, 39, 263);
      words(c, 'C.   •   8G47', 202, 148, 33, 238);
      words(c, '29 OCT 2026', 204, 185, 20, 231, '#185960');
      words(c, 'S.  Caruso', 199, 233, 40, 208, '#203464', 'italic 41px Georgia');
      c.strokeStyle = '#9a2424';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(436, 218, 34, 0, 7);
      c.stroke();
      words(c, 'TLC', 415, 226, 18, 47, red);
    },
    110000,
  );
  paper('taxiRoute', 448, 284, '#fbd665', (c, w, h) => {
    c.fillStyle = '#8ab2cb';
    c.fillRect(17, 18, w - 34, h - 36);
    c.translate(218, 152);
    c.rotate(0.511);
    c.fillStyle = '#f5e5b7';
    c.fillRect(-50, -124, 122, 247);
    for (let k = 0; k < 15; k++) {
      c.fillStyle = k % 4 ? '#bfa878' : '#c96247';
      c.fillRect(-44, -113 + k * 15, 111, 2.5);
    }
    for (let k = 0; k < 6; k++) {
      c.fillStyle = k === 2 ? '#e16330' : '#8d9c78';
      c.fillRect(-36 + k * 18, -119, 3, 239);
    }
    c.rotate(-0.511);
    words(c, 'NYC', -184, -86, 39, 112);
    words(c, 'HUDSON', 63, 73, 21, 99);
  });
  paper('reader', 192, 248, ink, (c) => {
    c.fillStyle = '#6d998e';
    c.fillRect(14, 19, 164, 66);
    words(c, 'SWIPE CARD', 26, 61, 20, 141);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        c.fillStyle = j === 3 ? ['#a43320', gold, '#548548'][i] : '#b9bbb9';
        c.fillRect(24 + i * 51, 97 + j * 34, 41, 24);
      }
  });
  paper('partitionFare', 286, 204, gold, (c) => {
    words(c, 'BUCKLE UP', 11, 50, 44, 261);
    words(c, 'FOR YOUR SAFETY', 13, 80, 25, 256);
    c.fillStyle = ink;
    c.fillRect(0, 95, 286, 43);
    words(c, 'NO SMOKING', 22, 127, 28, 245, cream);
    words(c, 'LOST ITEM?  CALL 311', 13, 184, 25, 261);
  });
  paper('communityRadio', 425, 88, '#faf6eb', (c) => {
    c.fillStyle = red;
    c.fillRect(0, 0, 189, 88);
    words(c, 'WNYC', 9, 67, 63, 167, whiteCSS);
    words(c, '93.9 FM', 207, 66, 61, 197, ink);
  });
  paper('heartNY', 226, 136, '#fcf8ed', (c) => {
    words(c, 'I', 14, 99, 87, 41, ink, 'bold 92px Georgia');
    words(c, '♥', 50, 102, 91, 68, red);
    words(c, 'NY', 126, 102, 81, 92);
  });
}
const whiteCSS = '#fff';
export function windshieldStamps(index, type, shell) {
  if (!index) documents();
  const { wind } = shell;
  // Facing the car, the driver's side is on the right.
  const key = index === 1 ? 1 : index % 2 ? 0 : 2;
  film(
    'stamp' + type,
    'autoDecal' + key,
    (u, v) => wind(0.658 + 0.272 * u, 0.123 + 0.113 * v + 0.021 * u, false, 0.0036),
    6,
    4,
  );
  if (index === 1)
    film(
      'violation',
      'noStanding',
      (u, v) => {
        const d = 0.187 + 0.034 * u + 0.249 * v;
        return wind(
          -0.392 + 0.161 * u - 0.061 * v,
          d,
          false,
          0.006 + 0.027 * Math.pow(Math.max(0, v * 2), 3),
        );
      },
      7,
      11,
    );
  // Bowed stainless carriers and flexible blades contact the windscreen.
  for (const s of [-1, 1]) {
    const pos = (u, h) => wind(s * (0.068 + 0.705 * u), 0.085 + 0.029 * u, false, h);
    const pin = wind(s * 0.718, 0.019, false, 0.026);
    const A = pos(0.53, 0.04);
    line(...pin, ...A, 0.0086, rubber, 'rod');
    ball(...pin, 0.034, 0.029, 0.034, rubber);
    for (let j = 0; j < 10; j++) {
      const j0 = j * 0.1,
        j1 = (j + 1) * 0.1;
      const blade = (u) => pos(u, 0.012 + 0.018 * Math.sin(pi * u));
      line(...pos(j0, 0.007), ...pos(j1, 0.007), 0.0064, rubber, 'rod');
      line(...blade(j0), ...blade(j1), 0.0055, slate, 'rod');
      if (j % 3 === 1) line(...pos(j0, 0.004), ...blade(j0), 0.0054, metal, 'rod');
    }
    line(...A, ...pos(0.53, 0.029), 0.014, slate);
  }
  if (index === 1 || index === 6) {
    const key = index === 1 ? 'communityRadio' : 'heartNY';
    // Rubber overlay under the sticker.
    box(0.452, 0.406, -2.475, 0.349, 0.1, 0.015, rubber, 'white', -0.057);
    plane(0.452, 0.406, -2.484, index === 1 ? 0.311 : 0.15, 0.078, white, key, pi - 0.057, 0, 0.012, 'sign');
  }
}

// The taxi meter is live. The fare ticks even while the player is on
// the roofs. When the old trip button is pressed it recalls a receipt,
// then the display returns to the current fare and prints a little strip.
function taximeter() {
  let pressed = -Infinity,
    amount = -1,
    previous = '',
    tex;
  function readout(c, w, h, n) {
    c.fillStyle = '#130f0c';
    c.fillRect(0, 0, w, h);
    const ago = n - pressed,
      history = ago < 6;
    c.fillStyle = history ? '#8bf1af' : '#ff7c36';
    c.fillRect(7, 8, 9, h - 16);
    words(
      c,
      history ? 'PREV. TRIP  •  CASH' : '8G47  •  FARE',
      29,
      28,
      21,
      215,
      history ? '#7acd94' : '#f49f62',
    );
    words(
      c,
      history ? '15:55' : '$' + amount.toFixed(2),
      24,
      92,
      63,
      219,
      history ? '#a8ffbd' : '#ff9445',
      'bold 68px monospace',
    );
  }
  const w = 256,
    h = 109;
  tex = canvas('runningFare', w, h, (c, w, h) => readout(c, w, h, 0), false, w * h, true);
  const current = () => performance.now() * 0.001;
  const map = tex.image;
  eased(0.057, 0.967, 0.865, 0.267, 0.137, 0.147, rubber, 0, -0.103);
  plane(0.047, 0.983, 0.94, 0.206, 0.081, white, 'runningFare', 0, -0.105, 0, 'display');
  box(-0.035, 0.992, 0.792, 0.091, 0.009, 0.031, slate);
  for (let j = 0; j < 4; j++)
    box(0.026 + j * 0.042, 0.926, 0.939, 0.029, 0.009, 0.02, j === 1 ? orange : 0x797473);
  // Receipt dates and the time on Sal's folded log agree.
  paper('cabReceipt', 136, 264, '#ece1c9', (c) => {
    words(c, '8 G 4 7', 11, 27, 21, 116);
    words(c, '29 OCT', 12, 58, 19, 114);
    words(c, '15:55', 13, 85, 19, 114);
    words(c, 'CASH', 13, 115, 18, 114);
    words(c, '16:12', 13, 156, 20, 114, red);
    words(c, 'CHARLES', 10, 186, 17, 114, red);
    words(c, 'UNIT 37B', 13, 212, 17, 114);
  });
  animateParts(
    -0.035,
    0.996,
    0.792,
    (m, t) => {
      const a = current() - pressed;
      const value = 32.4 + Math.floor(t / 46) * 0.7;
      const state = value + '-' + (a < 6);
      if (previous !== state) {
        amount = value;
        previous = state;
        readout(map.getContext('2d'), w, h, current());
        tex.needsUpdate = true;
      }
      const rise = Math.min(1, Math.max(0, a * 1.75));
      const show = Math.max(0, 1 - Math.max(0, a - 6) * 2);
      const out = (Math.floor(11 * rise) * show) / 11;
      m.makeScale(1, Math.max(0.052, out), 1);
    },
    () => plane(-0.035, 1.061, 0.792, 0.079, 0.13, white, 'cabReceipt', 0, 0.018, 0, 'label'),
    16,
  );
  touch(0.89, 1.124, 0.272, 0.234, 1.37, 'Check meter', (audio, notify) => {
    const now = current();
    if (now - pressed < 0.95) return;
    pressed = now;
    audio.receipt();
    notify('Last paid trip at 3:55. The meter’s been running since the 4:12 take on Charles.', 5600);
  });
}
export function cabTrim(index, { side }) {
  // Vinyl security partition with a sliding pay slot. Everything is
  // registered to the B pillar. The inspector's stickers face the back.
  box(0, 0.728, -0.287, 1.557, 0.549, 0.063, slate);
  box(0, 1.011, -0.287, 1.537, 0.045, 0.043, rubber);
  box(0, 1.383, -0.287, 1.393, 0.077, 0.048, rubber);
  for (const s of [-1, 1]) {
    box(0.723 * s, 1.182, -0.287, 0.052, 0.388, 0.047, rubber, 'white', 0, 0, 0.272 * s);
    box(0.244 * s, 1.182, -0.287, 0.023, 0.362, 0.033, metal);
    plane(0.468 * s, 1.183, -0.287, 0.425, 0.314, 0xabb8ae, 'white', 0, 0, 0, 'vitrine');
    for (let k = 0; k < 5; k++) ball(s * (0.274 + 0.097 * k), 1.011, -0.312, 0.009, 0.01, 0.005, metal);
    line(0.546 * s, 1.395, -0.299, 0.536 * s, 1.295, -0.355, 0.011, rubber, 'rod');
    ring(0.536 * s, 1.248, -0.355, 0.05, 0.01, rubber, 0, 0.293 * s);
    eased(0.477 * s, 0.773, -0.331, 0.421, 0.247, 0.044, rubber);
    plane(
      0.477 * s,
      0.773,
      -0.355,
      0.377,
      0.217,
      white,
      s === 1 ? 'taxiRoute' : 'partitionFare',
      pi,
      0,
      0,
      'sign',
    );
    film(
      'fares' + s,
      'fareRules',
      (u, v) => {
        const [x, y, z] = side(-0.532 - s * 0.349 * u, 0.242 + 0.314 * v, 0.005);
        return [s * x, y, z];
      },
      8,
      5,
    );
  }
  plane(0, 1.254, -0.291, 0.47, 0.173, white, 'white', 0, 0, 0, 'vitrine');
  eased(0.202, 1.138, -0.335, 0.118, 0.16, 0.048, rubber, -0.101);
  plane(0.198, 1.137, -0.36, 0.106, 0.138, white, 'reader', pi - 0.101, 0, 0, 'sign');
  box(0, 0.797, -0.345, 0.361, 0.292, 0.06, ebony);
  plane(0, 0.817, -0.379, 0.31, 0.206, white, 'taxiRoute', pi, 0, 0, 'display');
  box(0, 0.625, -0.391, 0.239, 0.089, 0.147, slate);
  box(0, 0.637, -0.465, 0.169, 0.012, 0.009, rubber);
  if (!index) {
    taximeter();
    // The driver's permit is propped against an old clip on the dash.
    eased(-0.422, 0.989, 0.896, 0.267, 0.156, 0.009, 0xf5f0d9, 0, -0.241);
    plane(-0.422, 0.991, 0.902, 0.258, 0.144, white, 'salPermit', 0, -0.241, 0, 'sign');
    box(-0.422, 0.919, 0.911, 0.158, 0.013, 0.052, slate);
    box(-0.431, 1.06, 0.913, 0.045, 0.022, 0.013, rubber, 'white', 0, -0.241);
  } else {
    box(0.033, 0.925, 0.777, 0.321, 0.118, 0.144, slate);
    box(0.042, 0.945, 0.852, 0.256, 0.053, 0.013, blackMeter);
    // A second driver has the dispatch handset charging on the dash.
    eased(-0.348, 0.983, 0.782, 0.11, 0.207, 0.023, ebony, 0.434, -0.185);
    line(-0.343, 0.898, 0.781, -0.424, 0.835, 0.768, 0.008, metal);
  }
}
const ebony = 0x201e20,
  blackMeter = 0x170e0c;
function fir({ x, y, z }) {
  // A die-cut pine with a cream border, tied to the stem of the mirror.
  const tree = new T.Shape();
  tree.moveTo(0, 0.06);
  for (const s of [1, -1]) {
    const pts = [
      [0.029, 0.021],
      [0.017, 0.021],
      [0.041, -0.008],
      [0.025, -0.008],
      [0.051, -0.046],
      [0.009, -0.046],
      [0.009, -0.061],
    ];
    for (const [a, b] of s > 0 ? pts : pts.reverse()) tree.lineTo(a * s, b);
  }
  tree.closePath();
  shapes.freshener = new T.ExtrudeGeometry(tree, { depth: 0.002, bevelEnabled: false });
  const start = y - 0.047;
  animateParts(
    x,
    start,
    z,
    (m, t) => m.makeRotationZ(0.044 * Math.sin(t * 2.32) + 0.013 * Math.cos(4.7 * t)),
    () => {
      line(x, start + 0.034, z, x, start - 0.066, z, 0.0018, pigskin, 'rod');
      add('freshener', x, start - 0.125, z, 1.05, 1.05, 1, 0xe3d7b1, 'white', 0, 0.52);
      add('freshener', x, start - 0.125, z + 0.00017, 1, 1, 1.52, 0x16503b, 'white', 0, 0.52);
      box(x, start - 0.154, z + 0.003, 0.059, 0.011, 0.003, 0xe6d399, 'white', 0.52);
    },
    7,
  );
}
function cap() {
  // Scuffed navy baseball cap, bill bent down on one side.
  group(-0.424, 0.986, -1.392, -2.499, () => {
    ball(0, 0.04, 0, 0.208, 0.152, 0.205, 0x1a3659);
    ball(0, 0.012, 0.091, 0.209, 0.019, 0.184, 0x172d4c);
    ball(0, 0.118, 0, 0.019, 0.014, 0.018, 0xd76b20);
    for (const s of [-1, 1]) {
      line(0.024 * s, 0.111, 0, 0.069 * s, 0.088, 0.044, 0.0028, 0x536381, 'rod');
      line(0.069 * s, 0.088, 0.044, 0.074 * s, 0.049, 0.072, 0.0027, 0x536381, 'rod');
    }
    for (const [u, v, x, y] of [
      [-0.018, 0.045, -0.018, 0.081],
      [-0.02, 0.081, 0.002, 0.047],
      [0.004, 0.045, 0.004, 0.081],
      [0.001, 0.077, 0.016, 0.059],
      [0.016, 0.059, 0.03, 0.078],
      [0.016, 0.06, 0.016, 0.038],
    ])
      line(u, v, 0.102, x, y, 0.102, 0.0038, orange, 'rod');
  });
}
function childCarrier() {
  group(-0.406, 0.663, -0.938, 0, () => {
    for (const s of [-1, 1]) {
      eased(0.177 * s, 0.234, -0.014, 0.116, 0.455, 0.326, 0x475057, 0, -0.074);
      eased(0.136 * s, 0.418, 0.033, 0.102, 0.247, 0.208, 0x7e8b8d);
      line(0.059 * s, 0.351, -0.066, 0, 0.131, 0.089, 0.016, slate, 'rod');
    }
    eased(0, 0.295, -0.107, 0.396, 0.581, 0.153, 0x6d888c, 0, -0.147);
    eased(0, 0.065, 0.094, 0.34, 0.125, 0.314, 0x476e78);
    box(0, 0.139, 0.094, 0.062, 0.05, 0.03, orange);
  });
}
export function passengers(index, mirror) {
  if (index === 0) {
    fir(mirror);
    cap();
  }
  if (index === 1) childCarrier();
  if (index === 2) {
    // Dog-eared approach charts. A lost pearl flashes from a seam.
    for (let j = 0; j < 3; j++)
      box(0.49, 0.994 + 0.009 * j, -1.392, 0.241, 0.008, 0.163, j ? 0xe5d8ba : 0x173e55, 'white', 0.193 * j);
    ball(0.351, 1.016, -1.498, 0.014, 0.014, 0.014, 0xeee5dc);
  }
  if (index === 3) {
    for (let j = 0; j < 7; j++)
      ball(0, mirror.y - 0.04 - 0.012 * j, mirror.z, 0.016, 0.016, 0.016, j % 3 ? 0x7c492e : metal);
    ring(0, mirror.y - 0.14, mirror.z, 0.022, 0.006, 0xc7913c);
  }
  if (index === 4) {
    // Slung camera bags and a collapsed tripod in the estate.
    for (const s of [-1, 1]) {
      eased(0.331 * s, 1.062, -1.723, 0.481, 0.272, 0.433, s === 1 ? 0x313335 : 0x695c3e, 0.12 * s);
      eased(0.331 * s, 1.192, -1.723, 0.498, 0.073, 0.435, matte, 0.12 * s);
      for (const n of [-1, 1]) box(0.331 * s + 0.139 * n, 1.095, -1.931, 0.043, 0.218, 0.05, 0x161616);
    }
    for (const d of [-1, 0, 1])
      line(
        -0.676,
        1.246,
        -1.682 + 0.053 * d,
        0.596,
        1.269,
        -1.784 + 0.023 * d,
        0.019,
        d ? rubber : metal,
        'pole',
      );
  }
  if (index === 5 || index === 8) {
    // A paper shopping bag and a bunch of scallions on the front seat.
    group(-0.39, 0.473, 0.095, 0.135, () => {
      box(0, 0.205, 0, 0.284, 0.39, 0.18, 0xb38d52);
      box(0, 0.393, 0, 0.254, 0.02, 0.153, 0x59442b);
      for (let j = -2; j < 3; j++)
        line(
          0.021 * j,
          0.298,
          0,
          0.052 * j,
          0.521 + 0.048 * Math.cos(2 * j),
          0.054,
          0.014,
          j % 2 ? 0x456932 : 0x81963c,
          'twig',
        );
      ring(0, 0.411, 0.064, 0.071, 0.006, 0x976e37);
    });
  }
  if (index === 6)
    group(0.37, 1.021, -1.361, 0.118, () => {
      ball(0, 0.047, 0, 0.32, 0.13, 0.211, 0xa15c33);
      ring(0, 0.107, 0, 0.113, 0.01, 0x673823, pi / 2);
      for (const d of [-1, 1]) box(d * 0.102, 0.052, 0.074, 0.021, 0.095, 0.066, 0xc38448, 'white', d * 0.36);
    });
  if (index === 7) {
    // A blanket hangs over the back seat of the car nearest the work.
    eased(0.361, 0.992, -1.204, 0.599, 0.213, 0.269, 0x7a3b2d);
    for (let k = -2; k < 3; k++) box(0.361 + 0.077 * k, 1.096, -1.204, 0.012, 0.012, 0.181, 0xd6b698);
  }
}
const matte = 0x343335;
