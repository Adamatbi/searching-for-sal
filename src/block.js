import { hand, typed } from './handwriting.js';
import { bluestone } from './sweepings.js';
import { vaultLights, baseCourse } from './bakeshop.js';
import { curbFlag } from './street-furniture.js';
import { shopfront } from './shopfronts.js';
import { facade } from './facades.js';
import { masonry } from './masonry.js';
import { building, plans } from './geography.js';
import { lobby, callPanel } from './landings.js';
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
  lettering,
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
export function glow(x, y, z, w, h = w, streetLamp = false) {
  lights.push([point(x, y, z), w, h, streetLamp]);
}
export function label(id, text, bg, fg = cream, font = 'Georgia', ratio = 5) {
  if (textures[id]) return id;
  const pixels = ratio >= 10 ? 2048 : 512;
  lettering(id, pixels, Math.round(pixels / ratio), bg, fg === cream ? '#fff1c9' : fg, (c, w, h) => {
    const lines = text.split('|');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const size = (h * 0.72) / lines.length;
    // 'hand:june', 'hand:luca:chalk' or 'typed': a person's hand or a
    // typewriter (src/handwriting.js) in place of a printing type.
    const [kind, who, tool = ''] = font.split(':'),
      face = (px) => (kind === 'hand' ? hand(who, px, tool) : kind === 'typed' ? typed(px) : 'bold ' + px + 'px ' + font);
    c.font = face(size);
    // A long line is set smaller in place of being squeezed thin.
    const widest = Math.max(...lines.map((s) => c.measureText(s).width));
    if (widest > w * 0.92) c.font = face(size * Math.max(0.55, (w * 0.92) / widest));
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
      'Sugar pumpkins  3 for $10',
      'Cider • hot or cold',
      'Mums   2 for $9',
      '~ From Red Hook ~',
    ].forEach((s, i) => {
      c.fillStyle = i === 3 || i === 8 ? '#efb667' : '#f9edda';
      c.font = hand('benny at the deli counter', i < 2 ? 70 : 51, 'chalk');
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
function fitLights(id) {
  // Hand blown opals, an enamel counter run, a spun brass chandelier
  // and matte black gallery spots have different mounting points.
  const layout = [
    [
      [-0.65, -1.48],
      [2.63, -2.93],
      [-1.58, -5.98],
      [1.74, -5.98],
    ],
    [
      [-0.221, -3.796],
      [1.964, -1.206],
      [-1.814, -1.216],
    ],
    [],
    [
      [-2.98, -2.136],
      [-2.96, -5.34],
      [1.48, -2.22],
      [1.48, -4.074],
      [1.48, -6.185],
    ],
    [
      [-2.72, -2.664],
      [-2.72, -5.81],
      [1.365, -2.15],
      [2.951, -3.76],
      [2.057, -6.117],
    ],
    [
      [-2.683, -2.406],
      [-1.424, -5.456],
      [1.37, -2.346],
      [1.198, -5.296],
    ],
    [
      [-1.681, -1.96],
      [-1.701, -5.113],
      [1.799, -1.94],
      [1.79, -5.147],
    ],
    [
      [-2.96, -1.581],
      [-2.91, -4.194],
      [2.814, -2.682],
      [2.71, -6.048],
      [0.43, -4.17],
    ],
  ][id];
  if (id === 0 || id === 7) {
    const light = id === 7 ? brass : iron;
    for (const x of id === 7 ? [-2.96, 2.8, 0.43] : [-0.65, 2.63, -1.58, 1.74]) {
      box(x, 3.611, -3.89, 0.037, 0.064, 6.88, light);
      for (const z of [-0.62, -3.746, -7.22]) pole(x, 3.715, z, 0.017, 0.217, light);
    }
    for (const [x, z] of layout) {
      line(x, 3.601, z, x, 3.35, z, 0.019, iron);
      pole(x, 3.285, z, 0.096, 0.251, light);
      pole(x, 3.154, z, 0.082, 0.012, 0xffefcb, 'white', 'glow');
      glow(x, 3.14, z, 0.51);
    }
    return;
  }
  for (const [i, [x, z]] of layout.entries()) {
    const y =
      id === 1
        ? 3.03
        : id === 5
          ? 2.427
          : id === 6
            ? 2.745
            : id === 4 && i === 2
              ? 2.801
              : 2.606 + Math.sin(i * 12.139) * 0.111;
    pole(x, 3.788, z, 0.1, 0.065, iron);
    line(x, 3.78, z, x, y, z, 0.014, iron);
    if (id === 1 && i === 0) {
      ring(x, y, z, 0.8, 0.019, brass, pi / 2);
      pole(x, y - 0.026, z, 0.125, 0.137, brass);
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3,
          u = x + 0.805 * Math.cos(a),
          v = z + 0.805 * Math.sin(a);
        line(x, y, z, u, y, v, 0.019, brass);
        if (j % 2) line(x, y + 0.607, z, u, y, v, 0.009, brass);
        pole(u, y - 0.061, v, 0.052, 0.134, j % 2 ? green : red);
        ball(u, y - 0.201, v, 0.164, 0.172, 0.164, 0xffebaf, 'white', 'glow');
        glow(u, y - 0.225, v, 0.527);
      }
    } else if (id === 1 || id === 4 || id === 6) {
      const tint = id === 4 ? 0xffc88c : 0xffebc1;
      pole(x, y + 0.181, z, 0.087, 0.107, brass);
      ball(
        x,
        y,
        z,
        id === 1 ? 0.22 : 0.357,
        id === 6 ? 0.414 : 0.297,
        id === 1 ? 0.22 : 0.357,
        tint,
        'white',
        'glow',
      );
      if (id === 6) ring(x, y + 0.041, z, 0.177, 0.008, brass, pi / 2);
      glow(x, y, z, 0.841);
    } else {
      const color = id === 3 ? 0xbc4533 : 0x353024;
      add('cap', x, y + 0.149, z, id === 5 ? 0.292 : 0.441, 0.253, id === 3 ? 0.441 : 0.32, color);
      pole(x, y + 0.271, z, 0.072, 0.141, brass);
      pole(x, y + 0.012, z, id === 3 ? 0.225 : 0.139, 0.026, brass);
      ball(x, y - 0.007, z, 0.211, 0.123, 0.208, id === 5 ? 0xffab5b : 0xffdc94, 'white', 'glow');
      glow(x, y - 0.04, z, 0.729);
    }
  }
}
function retail(i, left) {
  callPanel(building(i, left));
  const main = left && i === 0;

  const { color: c, door } = storeInfo(i, left);
  box(0, 3.647, -0.09, 10, 0.783, 0.64, c);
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
      plane(x, 1.967, 0, w, 2.35, 0xffffff, 'white', 0, 0, 0, 'frontage');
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
    plane(-4.614, 1.52, 0.303, 0.325, 0.43, 0xfffaff, 'flyer', 0, 0, -0.086);
    plane(
      -4.614,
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
    box(0, 3.941, -4, 10, 0.228, 8, 0xe3cfa8);
    section(i, left, 'shop', () => {
      fitLights(id);
      interior(i, left);
    });
  }
  if (main) awning('H U D S O N   M A R K E T', c, true);
  shopfront(building(i, left), door);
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
  }
  // Crosswalks belong to the two intersections in skyline(). The
  // lane paint is part of the asphalt. The gutter has a shallow joint.
  for (const x of [1.78, 9.52]) {
    box(x, -0.119, -2.92, 0.23, 0.003, 41.73, 0x8c8780, 'stone');
    box(x + Math.sign(5.6 - x) * 0.118, -0.118, -2.92, 0.017, 0.003, 41.73, 0x383431);
  }
  for (const side of [0, 1]) {
    const base = side ? 9.65 : -4.06;
    if (side) baseCourse();
    else box(base + 2.86, -0.173, -2.865, 5.71, 0.092, 42.02, 0x736d68, 'stone');
    for (const end of [-1, 1])
      box(base + 2.86, -0.082, (end < 0 ? -31.2 : 25.3) + end * 27, 5.71, 0.166, 54, 0xb3a698, 'stone');
    for (let k = -12; k <= 9; k++) {
      const end = k === -12 || k === 9;
      for (let j = 0; j < 3; j++) {
        const hue = pick([0xd9d6d1, 0xe3ded5, 0xd9d8d2]);
        if (!side && j === 1 && k === -3) bluestone();
        else if (side && k === 5 && j === 1) vaultLights(hue);
        else if (end && j === (side ? 0 : 2)) curbFlag(side, k, hue);
        else {
          // The flag behind the west kerb stops a centimetre short of the
          // kerb's road face, as the east one does. In one plane the two
          // fought over every pixel of the kerb.
          const trim = !side && j === 2 ? 0.01 : 0;
          box(base + 0.95 + 1.91 * j - trim / 2, -0.053, k * 1.91, 1.9 - trim, 0.106, 1.9, hue, 'stone', 0, 0, 0, 'ground');
        }
      }
      if (!end) box(side ? 9.72 : 1.58, -0.055, k * 1.91, 0.16, 0.114, 1.9, 0xdad2c1, 'stone');
    }
  }
}
// 'between' is called after each of the nine parts with the share done, and
// may be awaited. The loading bar uses it to draw itself.
export async function block(between) {
  prepare();
  masonry();
  apartmentArt();
  paving();
  skyline();
  ends();
  let done = 1;
  await between?.(done / 9);
  for (let i = -1; i <= 2; i++)
    for (const left of [true, false]) {
      group(left ? -4 : 15.35, 0, 2 - i * 10, left ? pi / 2 : -pi / 2, () => {
        facade(building(i, left));
        retail(i, left);
        section(i, left, 'home', () => apartment(i, left));
      });
      await between?.(++done / 9);
    }
}
