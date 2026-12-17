import { building, plans, frontPost } from './geography.js';
import { lobby } from './landings.js';
import { ends } from './ends.js';
import { trim } from './trim.js';
import { apartmentArt, apartment } from './upstairs.js';
import { interior, storeInfo } from './interiors.js';
import { skyline } from './skyline.js';
import { section } from './render.js';
import {
  add,
  box,
  wall,
  ball,
  plane,
  ring,
  pole,
  solid,
  line,
  group,
  pi,
  pick,
  rand,
  canvas,
  image,
  textures,
  point,
} from './render.js';
export const iron = 0x302e2a,
  brass = 0xe3b068,
  green = 0x17514a,
  cream = 0xffedc4,
  red = 0xb92f22;
export const lights = [],
  steam = [];
export function glow(x, y, z, w, h = w) {
  lights.push([point(x, y, z), w, h]);
}
export function label(id, text, bg, fg = cream, font = 'Georgia', ratio = 5) {
  if (textures[id]) return id;
  const pixels = ratio >= 10 ? 2048 : 512;
  canvas(id, pixels, Math.round(pixels / ratio), (c, w, h) => {
    if (bg) {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
    }
    const lines = text.split('|');
    c.fillStyle = fg === cream ? '#fff1c9' : fg;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold ' + (h * 0.72) / lines.length + 'px ' + font;
    lines.forEach((s, i) => c.fillText(s, w / 2, ((i + 0.525) * h) / lines.length, w * 0.92));
  });
  return id;
}
export function prepare() {
  for (let i = 0; i < 8; i++)
    canvas('pane' + i, 192, 320, (c, w, h) => {
      c.fillStyle = pick(['#252527', '#44382c', '#161616', '#383739', '#6c4c29']);
      c.fillRect(0, 0, w, h);
      if (i % 3 === 0) {
        const g = c.createRadialGradient(110, 195, 0, 110, 170, 210);
        g.addColorStop(0, '#ffcf74');
        g.addColorStop(1, '#744833');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }
      c.fillStyle = '#d0b38980';
      const stop = rand(20, 240);
      for (let y = 0; y < stop; y += 6) c.fillRect(0, y, w, 4);
      c.globalAlpha = 0.34;
      const sheen = c.createLinearGradient(0, 0, 0, h);
      sheen.addColorStop(0, '#8ba3c4');
      sheen.addColorStop(0.6, '#eec2a1');
      sheen.addColorStop(1, '#3b3434');
      c.fillStyle = sheen;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#22191a';
      for (let j = 0; j < 6; j++) c.fillRect(j * 32, rand(96, 247), 32, h);
    });
  canvas('menu', 512, 760, (c, w, h) => {
    c.fillStyle = '#222928';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ddc89e';
    c.lineWidth = 2;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = 'center';
    [
      'HUDSON',
      'MARKET',
      '—  ✦  —',
      'FALL PRODUCE',
      'Macouns   $2 / lb',
      'Sugar pumpkins',
      'Cider • hot or cold',
      'Mums   2 for $9',
      '~ From Red Hook ~',
    ].forEach((s, i) => {
      c.fillStyle = i === 3 || i === 8 ? '#efb667' : '#f9edda';
      c.font = (i < 2 ? 'bold 72px' : 'italic 51px') + ' Georgia';
      c.fillText(s, 256, 100 + i * 74, 458);
    });
  });
  canvas('flyer', 256, 330, (c, w, h) => {
    c.fillStyle = '#decaa0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#28241f';
    c.font = 'bold 48px Georgia';
    c.fillText('MISSING', 10, 57, 236);
    c.drawImage(image.sal, 65, 62, 121, 239);
    c.font = 'bold 19px Arial';
    c.fillText('HAVE YOU SEEN SAL?', 19, 316);
  });
}
function windowBay(x, y, i) {
  const w = 1.29,
    h = 2.08;

  for (const dx of [-0.66, 0, 0.66]) box(x + dx, y, 0.15, dx === 0 ? 0.048 : 0.095, h + 0.13, 0.095, iron);
  for (const dy of [-1.04, 0, 1.04]) box(x, y + dy, 0.153, w + 0.12, 0.079, 0.103, iron);
  box(x, y - 1.136, 0.162, 1.73, 0.16, 0.33, 0xb2987a);
  box(x, y + 1.16, 0.136, 1.8, 0.22, 0.27, 0xad8971);
  if (rand() < 0.19) {
    box(x, y - 0.83, 0.32, 0.83, 0.44, 0.52, 0x969284);
    for (let k = 0; k < 9; k++) box(x, y - 0.99 + k * 0.04, 0.589, 0.72, 0.018, 0.01, 0x2b2825);
  }
}
function escape(y, side) {
  const m = side * 1.76;
  box(0, y, 0.8, 5.2, 0.09, 1.4, iron);
  for (let i = -16; i <= 16; i++) box(i * 0.16, y + 0.48, 1.46, 0.027, 0.98, 0.027, iron);
  for (const h of [0.19, 0.95]) box(0, y + h, 1.46, 5.29, 0.05, 0.056, iron);
  for (const x of [-2.55, 2.55]) {
    box(x, y + 0.96, 0.76, 0.05, 0.05, 1.46, iron);
    line(x, y - 1, 0.12, x, y, 1.44, 0.055, iron);
    for (let i = 0; i < 8; i++) box(x, y + 0.48, 0.22 + i * 0.16, 0.03, 0.96, 0.03, iron);
  }
  for (let j = 0; j < 15; j++) {
    const t = j / 15;
    box(m * (1 - 2 * t), y + 0.1 + t * 3.15, 0.84, 0.26, 0.05, 0.84, iron);
  }
  for (const z of [0.42, 1.22]) {
    line(m, y, z, -m, y + 3.15, z, 0.06, iron);
    line(m, y + 0.91, z, -m, y + 4.06, z, 0.03, iron);
  }
}
function facade(i, tint, n, close) {
  let h = 4.1 + 3.15 * n;
  box(0, h - 0.033, -5.48, 9.994, 0.18, 10.98, tint, 'brick');
  for (let f = 0; f < n; f++) {
    let y = 5.58 + f * 3.15;
    for (const x of [-3.72, -1.25, 1.25, 3.72]) windowBay(x, y, Math.floor(rand(0, 8)));
    if (close && i % 2 === 0 && f < n - 1) escape(y - 1.25, f % 2 ? 1 : -1);
  }
  for (const [dy, d, col] of [
    [-0.36, 0.29, iron],
    [-0.25, 0.34, 0x846450],
    [0, 0.54, iron],
    [0.22, 0.77, 0x524234],
  ])
    box(0, h + dy, 0.035, 10, 0.2, d, col);
  for (let j = 0; j < 22; j++) box(-4.7 + j * 0.45, h - 0.55, 0.14, 0.22, 0.48, 0.36, 0x504034);
  if (i % 3 === 1 || i === -2) {
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(dx, h + 1, dz - 2.6, 0.15, 2, 0.15, iron);
    pole(0, h + 3.45, -2.6, 1.83, 3.45, 0x916c51, 'wood');
    for (let k = 0; k < 5; k++) pole(0, h + 1.94 + k * 0.72, -2.6, 1.86, 0.08, iron);
    add('twig', 0, h + 5.7, -2.6, 4.1, 1.15, 4.1, iron);
  }
  if (close) {
    for (const x of [-4.88, 4.88]) {
      pole(x, h / 2, 0.15, 0.076, h, 0x402e25);
      for (let j = 1; j < h; j += 2.5) pole(x, j, 0.15, 0.093, 0.09, iron);
    }
  }
}
function awning(sign, color, striped) {
  const segments = 22;
  for (let j = 0; j < segments; j++) {
    const x = ((j + 0.5) * 9.4) / segments - 4.7;
    box(
      x,
      3.385,
      0.914,
      9.4 / segments + 0.002,
      0.056,
      1.98,
      striped && j % 2 ? cream : color,
      'white',
      0,
      0.4,
    );
  }
  box(0, 2.83, 1.81, 9.42, 0.5, 0.07, color);
  box(0, 2.59, 1.85, 9.43, 0.03, 0.021, brass);
  box(0, 3.067, 1.85, 9.43, 0.02, 0.021, brass);
  if (striped)
    for (let s of [-1, 1])
      for (let n = 0; n < 4; n++) {
        box((4.623 - n * 0.194) * s, 2.836, 1.857, 0.117, 0.432, 0.014, cream);
      }
  plane(
    0,
    2.852,
    1.864,
    7.564,
    0.42,
    0xffffff,
    label(sign, sign, null, cream, 'Georgia', sign.includes('H U D') ? 11 : 13),
    0,
    0,
    0,
    'sign',
  );
  box(0, 2.715, 0.072, 9.46, 0.092, 0.19, color);
  for (const x of [-4.64, -2.4, 0, 2.4, 4.64]) {
    line(x, 2.713, 0.109, x, 2.93, 1.801, 0.024, iron);
    line(x, 3.586, 0.192, x, 2.939, 1.764, 0.019, iron);
    add('pole', x, 2.713, 0.174, 0.105, 0.036, 0.105, iron, 'white', pi / 2);
    box(x, 2.86, 1.66, 0.026, 0.204, 0.026, iron);
  }
  box(0, 2.773, 1.66, 9.32, 0.021, 0.023, iron);
  if (striped || sign.includes('Coffee'))
    for (let k = 0; k < 21; k++) {
      const x = k * 0.45 - 4.5,
        y = 2.69 - 0.18 * Math.abs(Math.sin(x * 1.4));
      ball(x, y, 1.66, 0.083, 0.115, 0.083, 0xffd787, 'white', 'glow');
      line(x, y + 0.04, 1.66, x, 2.78, 1.66, 0.012, iron);
      glow(x, y, 1.66, 0.45);
    }
}
export function pendant(x, y, z) {
  line(x, 3.81, z, x, y, z, 0.018, iron);
  add('cap', x, y + 0.135, z, 0.54, 0.25, 0.54, 0x494239);
  ball(x, y, z, 0.27, 0.19, 0.27, 0xffe689, 'white', 'glow');
  glow(x, y - 0.04, z, 1.18);
}
function retail(i, left) {
  const main = left && i === 0,
    cafe = left && i === 1;
  const { name, color: c, door } = storeInfo(i, left);
  box(0, 3.68, -0.09, 10, 0.85, 0.64, c);
  for (const x of [-4.72, 4.72]) {
    wall(x, 1.94, 0.035, 0.5, 3.9, 0.49, c);
    for (const y of [0.22, 0.58, 3.41, 3.62]) box(x, y, 0.05, 0.62, 0.105, 0.65, c);
  }
  if (main) {
    trim();
    // Opening between -3.6 and -1.55 on the local X axis.
    for (const [x, w] of [
      [-4.04, 0.88],
      [1.48, 6.06],
    ]) {
      wall(x, 0.39, 0, w, 0.78, 0.22, c);
      solid(x, 1.67, 0, w, 1.8, 0.08);
      box(x, 0.788, 0.01, w, 0.09, 0.38, brass);
      plane(x, 1.967, 0, w, 2.35, 0xffffff, 'white', 0, 0, 0, 'vitrine');
      box(x, 2.47, 0.014, w, 0.046, 0.125, c);
    }
    box(-0.845, 1.72, 0.068, 1.08, 0.752, 0.049, brass);
    plane(
      -0.845,
      1.72,
      0.094,
      1.057,
      0.729,
      0xffffff,
      label(
        'window',
        'HUDSON  •  46|Provisions since 1958|Daily   7 am – 10 pm',
        '#16302d',
        '#f6cd81',
        'Georgia',
        1.45,
      ),
      0,
      0,
      0,
      'sign',
    );
    plane(
      -0.845,
      1.72,
      0.042,
      1.057,
      0.729,
      cream,
      label('insideWindow', 'For neighborhood delivery|ask for Benny', '#16302d', '#f6cd81', 'Georgia', 1.45),
      pi,
      0,
      0,
      'sign',
    );
    for (const x of [-3.61, -1.54, -0.15, 1.41, 2.96]) wall(x, 1.68, 0, 0.14, 3.36, 0.23, c);
    for (const x of [-3.36, -1.12, 1.12, 3.36]) pendant(x, 2.51, -0.48);
    plane(-4.735, 1.52, 0.303, 0.325, 0.43, 0xfffaff, 'flyer', 0, 0, -0.086);
    plane(
      -4.735,
      2.09,
      0.303,
      0.385,
      0.25,
      0xffffff,
      label('number', '46', '#193a30', cream, 'Georgia', 1.4),
    );
  } else {
    const id = building(i, left);
    const { street } = plans[id];
    if (street) section(i, left, 'shop', () => lobby(id));
    for (const [a, b] of [
      [street < 0 ? -frontPost : -4.5, door - 0.875],
      [door + 0.875, street > 0 ? frontPost : 4.5],
    ]) {
      const x = (a + b) * 0.5,
        w = b - a;
      wall(x, 0.23, 0, w, 0.46, 0.21, c);
      solid(x, 1.87, 0, w, 2.9, 0.08);
      box(x, 0.45, 0.016, w, 0.068, 0.34, brass);
      plane(x, 1.89, 0, w, 2.84, 0xffffff, 'white', 0, 0, 0, 'vitrine');
      for (const j of [a, x, b]) box(j, 1.87, 0, 0.095, 2.9, 0.187, c);
      for (const y of [0.11, 2.51, 2.625]) box(x, y, 0.021, w, 0.055, 0.186, c);
      for (let j = 0; j < 3; j++)
        box(a + (w * (j + 0.5)) / 3, 0.235, 0.113, w / 3 - 0.08, 0.321, 0.031, iron);
    }
    for (let k of [-1, 1]) wall(door + k * 0.875, 1.66, 0, 0.142, 3.32, 0.28, c);
    box(door, 2.72, 0, 1.76, 1.06, 0.24, c);
    plane(
      door,
      2.398,
      0.138,
      1.07,
      0.232,
      cream,
      label('no' + i + left, '' + (46 + 2 * i + (left ? 0 : 1)), null, cream, 'Georgia', 4),
      0,
      0,
      0,
      'sign',
    );
    box(0, 3.941, -4, 10, 0.228, 8, 0xe3cfa8);
    section(i, left, 'shop', () => {
      for (let x of [-2.4, 2.4]) for (let z of [-2, -5.7]) pendant(x, 2.66, z);
      interior(i, left);
    });
  }
  awning(main ? 'H U D S O N   M A R K E T' : name, c, main || (!left && (i === 0 || i === 2)));
}
function paving() {
  for (const [lo, hi] of [
    [-91, -31.21],
    [-23.99, 18.09],
    [25.31, 91],
  ]) {
    const z = (hi + lo) / 2,
      d = hi - lo;
    box(5.65, -0.25, z, 8.06, 0.26, d, 0xc0c1c3, 'road', 0, 0, 0, 'ground');
    for (const x of [5.53, 5.77]) box(x, -0.118, z, 0.096, 0.004, d, 0xd0a250);
  }
  for (let k = -4; k < 4; k++)
    for (const x of [2.1, 9.2]) box(x, -0.118, k * 5, 0.105, 0.004, 2.65, 0xdbd6b8);
  for (let j = 0; j < 7; j++) box(2.4 + j * 1.1, -0.115, -16, 0.56, 0.007, 2.55, 0xe7dbc7);
  for (const side of [0, 1]) {
    const base = side ? 9.65 : -4.06;
    box(base + 2.86, -0.111, -2.865, 5.71, 0.19, 42.02, 0x736d68, 'stone');
    for (const end of [-1, 1])
      box(base + 2.86, -0.082, (end < 0 ? -31.2 : 25.3) + end * 27, 5.71, 0.166, 54, 0xb3a698, 'stone');
    for (let k = -12; k <= 9; k++) {
      for (let j = 0; j < 3; j++)
        box(
          base + 0.95 + 1.91 * j,
          -0.053,
          k * 1.91,
          1.9,
          0.106,
          1.9,
          pick([0xd9d6d1, 0xe3ded5, 0xd9d8d2]),
          'stone',
          0,
          0,
          0,
          'ground',
        );
      box(side ? 9.72 : 1.58, -0.055, k * 1.91, 0.16, 0.114, 1.9, 0xdad2c1, 'stone');
    }
  }
}
export function block() {
  prepare();
  apartmentArt();
  paving();
  skyline();
  ends();
  for (let i = -1; i <= 2; i++)
    for (const left of [true, false]) {
      group(left ? -4 : 15.35, 0, 2 - i * 10, left ? pi / 2 : -pi / 2, () => {
        facade(i, pick([0xfff3df, 0xe2d4cb, 0xa9a0a1, 0xd0a58d]), 3, true);
        retail(i, left);
        section(i, left, 'home', () => apartment(i, left));
      });
    }
}
