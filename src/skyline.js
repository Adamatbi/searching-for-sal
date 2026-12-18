import { walkHead } from './street-furniture.js';
import { whiteHorse } from './neighbors.js';
import { skyPaint } from './weather.js';
import { farZ } from './photography.js';
import { solarTime, sun } from './render.js';
import { horizon, distantTank } from './horizon.js';
import * as T from 'three';
import { box, add, plane, canvas, line, group, rand, pick, scene, pi, textures, shapes } from './render.js';

// Clamps attach the short edge of each blade to an actual signal mast.
// The green faces read in both directions, along the street they name.
function streetBlades(x, z, end) {
  const frame = 0xd1ccba;
  const blade = (name, y, angle, width) =>
    group(x, y, z, angle, () => {
      const key = 'blade-' + name;
      if (!textures[key])
        canvas(key, 576, Math.round((576 * 0.288) / width), (c, w, h) => {
          const g = c.createLinearGradient(0, 0, w * 0.1, h);
          g.addColorStop(0, '#15614f');
          g.addColorStop(1, '#065039');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.lineWidth = 2.4;
          c.strokeStyle = c.fillStyle = '#fcf8df';
          c.beginPath();
          c.roundRect(4, 4, w - 8, h - 8, 6);
          c.stroke();
          c.font = 'bold ' + Math.floor(h * 0.8) + 'px Arial';
          c.fillText(name, w * 0.09, h * 0.79, w * 0.645);
          c.font = 'bold ' + Math.floor(h * 0.61) + 'px Arial';
          c.fillText('St', w * 0.77, h * 0.66, w * 0.167);
        });
      const cx = width / 2 + 0.104;
      box(cx, 0, 0, width, 0.292, 0.024, frame);
      for (const s of [-1, 1]) {
        plane(cx, 0, s * 0.0135, width - 0.004, 0.288, 0xffffff, key, s > 0 ? 0 : pi, 0, 0, 'sign');
        box(0, s * 0.099, 0, 0.18, 0.039, 0.17, 0x898880);
        box(0.117, s * 0.099, 0, 0.106, 0.048, 0.038, frame);
        for (const side of [-1, 1])
          add('pole', 0.14, s * 0.099, side * 0.02, 0.023, 0.009, 0.023, 0x595b58, 'white', pi / 2);
      }
    });
  blade(end < 0 ? 'Perry' : 'Charles', 3.18, end < 0 ? 0 : pi, end < 0 ? 1.21 : 1.528);
  blade('Hudson', 3.51, (end * pi) / 2, 1.494);
}

// Every tower is solid. Window spacing is evaluated in metres, independent
// of the size of the tower or the street's position relative to it.
export function skyline() {
  const palette = [0xc8a189, 0xa27568, 0xa0837a, 0xbda38b, 0x877f7b, 0x635c5d, 0xb68d6e];
  function tower(x, z, w, d, y, h, col, style = 'city') {
    box(x, y + h * 0.5, z, w, h, d, col, 'white', 0, 0, 0, style);
  }
  shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
  for (const dir of [-1, 1]) {
    moreStreet(dir);
    // Receding cross streets, gaps at intersections, staggered roof lines.
    // The pavement beyond each crossing ends at the next corner.
    const start = dir < 0 ? 31.19 : 25.29;
    tower(5, dir * (start + 100), 145, 200, -0.43, 0.19, 0x5a504a, 'ledge');
    for (let s of [-1, 1])
      for (let j = 0; j < 13; j++) {
        const x = 5.5 + s * (17.65 + rand(-0.5, 2.8)),
          z = dir * (dir < 0 ? 36 + j * 11.4 : 31 + j * 11.4),
          h = rand(8.94, j < 4 ? 14.65 : j < 10 ? 13.61 : 18.22);
        if (j % 5 === 1 && j !== 1) continue;
        if (j === 1) {
          tower(x + s * 2.74, z, 16.23, 10.19, 0, h * 0.82, 0x815c48);
          tower(x + s * 2.74, z, 16.73, 10.51, h * 0.82, 0.45, 0x504642, 'ledge');
          continue;
        }
        tower(x, z, 15, 10.8, 0, h, pick(palette));
        tower(x, z, 15.45, 11, h, 0.78, 0x574943, 'ledge');
        if (j < 5) {
          for (let dy = 3.42; dy < h - 0.4; dy += 3.17) {
            tower(x, z, 15.21, 11, dy, 0.127, 0x755b48, 'ledge');
          }
          tower(x, z, 15.5, 11.05, 3.26, 0.35, 0x413c3b, 'ledge');
          if (j === 4 && dir === -1 && s === -1) whiteHorse(x + 7.535, z);
          else corner(x, z, dir, s, j, h);
        }
        if ((j + (s === -1 ? 2 : 0) + (dir === -1 ? 1 : 0)) % 4 === 0)
          distantTank(x + s * 1.928, z - 0.934, h + 0.722, j < 5);
        else {
          tower(x + s * 3.664, z + dir * 2.24, 3.459, 4.278, h, 2.244, 0x735c4b, 'ledge');
          for (let k = 0; k < 3; k++)
            tower(
              x - s * 4.41,
              z + dir * (0.751 + k * 0.45),
              0.341,
              0.291,
              h + 0.418,
              1.314,
              0x734331,
              'ledge',
            );
        }
      }
    // Two avenue lanes well beyond the walkable block. Keep the
    // sightline between the cars open all the way to the towers.
    for (let j = 0; j < 32; j++) {
      const z = dir * rand(32, 88),
        x = rand(1.6, 9.4),
        c = pick([0x302d2b, 0xe19327, 0x8c7474, 0x273947]);
      // Still consume the original placement samples for the distant
      // towers, while leaving gaps between cars outside this block.
      if (j >= 10) continue;
      const X = (j % 2 ? 8.546 : 4.376) + 0.036 * (x - 5);
      const Z = dir * ((dir < 0 ? 35.47 : 29.651) + Math.floor(j / 2) * 8.946 + Math.abs(z) * 0.024);
      const taxi = c === 0xe19327;
      parked(X, Z, pi, taxi ? 0xffad1a : j === 3 ? 0xb7c1c2 : c, taxi ? 0 : j % 3, taxi);
    }
    for (let s of [-1, 1]) {
      const x = 5.6 + s * 5.3,
        z = dir * (dir < 0 ? 23.71 : 17.78);
      tower(x, z, 0.145, 0.145, -0.1, 5.795, 0x332f2e, 'ledge');
      if (s === dir) streetBlades(x, z, dir);
      walkHead(x, z, s);
      tower(x - 1.59 * s, z, 3.23, 0.115, 5.47, 0.071, 0x292829, 'ledge');
      line(x, 4.86, z, x - s * 1.11, 5.448, z, 0.058, 0x352e26);
      tower(x - s * 3, z, 0.389, 0.375, 4.39, 1.094, 0xd07c19, 'ledge');
      for (let j = 0; j < 3; j++)
        add(
          'pole',
          x - s * 3,
          4.606 + j * 0.312,
          z - dir * 0.225,
          0.238,
          0.144,
          0.238,
          j === 2 ? 0xff3311 : 0x25221c,
          'white',
          pi / 2,
          0,
          0,
          j === 2 ? 'glow' : 'ledge',
        );
    }
    for (let j = 0; j < 8; j++)
      box(2.27 + j * 0.968, -0.115, dir * (dir < 0 ? 23.9 : 18.03), 0.54, 0.007, 1.63, 0xe7dbc7);
  }
  horizon();
}

// The far block shares its silhouettes with the vehicles on Hudson Street.
// These instances need no collision proxies, engine parts or tire treads.
const dark = 0x222027,
  silver = 0xc9bda8,
  warm = 0xffcc79;
function trim(x, y, z, w, h, d, c, rx = 0, mode = 'ledge') {
  box(x, y, z, w, h, d, c, 'white', 0, rx, 0, mode);
}
function parked(x, z, yaw, c, type, taxi) {
  group(x, -0.12, z, yaw, () => {
    const suffix = type === 1 ? 'W' : type === 2 ? 'C' : '';
    for (const panel of ['bonnet', 'flank', 'nose', 'tail', 'roof' + suffix])
      add(panel, 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'metal');
    for (const panel of ['windows', 'sideglass'])
      add(panel + suffix, 0, 0, 0, 1, 1, 1, 0xffffff, 'carGlass', 0, 0, 0, 'glass');
    trim(0, 0.247, 0, 1.638, 0.157, 4.48, dark);
    trim(0, 0.008, 0, 1.824, 0.004, 4.533, 0x2d2522);
    trim(0, 0.528, 2.418, 0.923, 0.291, 0.031, dark);
    for (let y of [0.438, 0.531, 0.624]) trim(0, y, 2.439, 0.874, 0.016, 0.011, silver);
    trim(0, 0.318, 2.419, 1.53, 0.035, 0.042, silver);
    trim(0, 0.354, -2.472, 1.57, 0.041, 0.029, silver);
    for (const t of [-1, 1]) {
      trim(0, 0.413, t > 0 ? 2.461 : -2.492, 0.34, 0.148, 0.019, 0xe6a539);
      trim(t * 0.891, 0.967, 0.767, 0.223, 0.121, 0.158, c);
      trim(t * 0.916, 0.842, -0.062, 0.021, 0.038, 2.698, silver, 0.03);
      box(
        t * 0.805,
        1.176,
        type === 2 ? -0.55 : -0.214,
        0.057,
        0.541,
        0.097,
        dark,
        'white',
        0,
        0,
        t * 0.264,
        'ledge',
      );
      trim(t * 0.583, 0.593, 2.401, 0.381, 0.151, 0.049, 0xfce4ad, 0, 'glow');
      trim(t * 0.594, 0.612, -2.444, 0.361, 0.163, 0.058, 0xc62b1b, 0, 'glow');
      for (const u of [-1, 1]) {
        for (const [X, r, w, col] of [
          [0.838, 0.673, 0.233, 0x17181b],
          [0.957, 0.41, 0.015, silver],
          [0.968, 0.25, 0.018, 0x3a3533],
        ])
          add('pole', t * X, 0.337, 1.454 * u, r, w, r, col, 'white', 0, 0, pi / 2, 'ledge');
      }
      if (taxi) trim(t * 0.949, 0.648, 0, 0.011, 0.067, 2.024, dark);
      if (type === 1) trim(0, 1.639, -0.593 + 0.586 * t, 1.317, 0.087, 0.089, dark);
    }
    if (taxi) {
      trim(0, 1.583, -0.143, 0.764, 0.131, 0.449, dark);
      trim(0, 1.689, -0.143, 0.689, 0.154, 0.317, warm, 0, 'glow');
    }
  });
}

const storefronts = [
  ['MONTROSE   •   BAKERY', 0x324d42, '#905637'],
  ['ORCHARD   HARDWARE', 0x8e3726, '#764929'],
  ['PERLA    TRATTORIA', 0x8e3427, '#c67535'],
  ['FULTON    OPTICAL', 0x263644, '#425767'],
  ['PAPER    &    INK', 0x5e3945, '#907753'],
  ['HARBOR   CLEANERS', 0x305954, '#748f8b'],
  ['VILLAGE    ANTIQUES', 0x503831, '#956440'],
  ['BROOME     FLORAL', 0x355344, '#466853'],
  ['PETIT   DÉJEUNER', 0x343a46, '#bd955f'],
  ['SANTOS    FRAMING', 0x373e25, '#614337'],
  ['DOROTHY’S    PIES', 0x733729, '#844331'],
  ['EDWARDS    PHARMACY', 0x215554, '#577171'],
  ['BOULEVARD    PRINT', 0x323045, '#7e5a6d'],
  ['M. TSUI   •   TAILOR', 0x3b3031, '#807264'],
  ['THE    LAST   WORD', 0x531c21, '#573b26'],
  ['PRIMROSE    WINES', 0x39283e, '#62422c'],
];
// Painted stock and lamps sit behind the three-dimensional bay frames.
// Each window uses a separate stream so it never moves trees or cars.
function display(id) {
  const key = 'windowBay' + id;
  if (textures[key]) return key;
  const [title, colour, back] = storefronts[id];
  let seed = id + 19;
  const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  canvas(key, id < 8 ? 640 : 480, id < 8 ? 288 : 216, (g, w, h) => {
    if (id >= 8) {
      g.scale(0.75, 0.75);
      w = 640;
      h = 288;
    }
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#191620');
    fade.addColorStop(0.59, back);
    fade.addColorStop(1, '#473525');
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    // Each of the eight windows has the stock of the trade shown above it.
    const disk = (x, y, a, b, c, angle = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, angle, 0, pi * 2);
      g.fill();
    };
    if (id >= 8) {
      for (let r = 0; r < 3; r++) {
        let y = 128 + r * 60;
        g.fillStyle = '#402719';
        g.fillRect(0, y, w, 7);
        for (let i = 0, x = -3; x < w; i++) {
          const dx = 16 + next() * 35;
          g.fillStyle = ['#813330', '#2d5748', '#b9754a', '#e9cd94', '#7a8ca3'][Math.floor(next() * 5)];
          const dy = 10 + next() * 20;
          if (id === 8 || id === 10)
            disk(x + dx * 0.5, y - 10, dx * 0.45, 9 + next() * 6, next() > 0.5 ? '#9c4f1c' : '#edad49');
          else if (id === 15) {
            g.fillStyle = next() > 0.5 ? '#482626' : '#133325';
            g.fillRect(x + 8, y - 37, 18, 37);
            g.fillRect(x + 14, y - 52, 6, 18);
            g.fillStyle = '#e5c994';
            g.fillRect(x + 8, y - 21, 18, 14);
          } else {
            g.fillRect(x, y - dy - 16, dx - 3, dy + 16);
            g.fillStyle = '#ede6cb';
            g.fillRect(x + 3, y - dy - 10, dx - 8, id === 9 ? dy : 5);
          }
          x += Math.max(id === 15 ? 29 : 14, dx);
        }
      }
    } else if (id === 3) {
      g.fillStyle = '#233242';
      g.fillRect(0, 72, w, 216);
      for (let k = 0; k < 5; k++) {
        const x = 65 + k * 128;
        g.strokeStyle = '#ecd29b';
        g.lineWidth = 4;
        for (let t of [-1, 1]) {
          g.beginPath();
          g.ellipse(x + 22 * t, 169, 21, 17, 0, 0, pi * 2);
          g.stroke();
          g.fillStyle = '#485c65';
          g.fillRect(x + 23 * t - 12, 213, 28, 52);
        }
      }
    } else if (id === 2) {
      for (let k = 0; k < 4; k++) {
        g.fillStyle = '#492622';
        g.fillRect(k * 164, 61, 37, 190);
        g.fillStyle = '#f8dab2';
        g.fillRect(k * 164 + 37, 213, 96, 68);
        g.fillStyle = '#92362a';
        g.fillRect(k * 164 + 58, 213, 42, 68);
        g.fillStyle = '#203121';
        g.fillRect(k * 164 + 92, 181, 13, 32);
        g.fillRect(k * 164 + 96, 171, 5, 12);
        disk(k * 164 + 58, 201, 5, 16, '#fff2a4');
      }
    } else if (id === 5) {
      g.fillStyle = '#332930';
      g.fillRect(0, 129, w, 7);
      for (let i = 0; i < 15; i++) {
        const x = i * 44;
        g.fillStyle = ['#c6cbcf', '#556378', '#813c34', '#decb9d'][Math.floor(next() * 4)];
        g.fillRect(x, 154, 38, 76 + next() * 47);
        disk(x + 19, 157, 19, 13, g.fillStyle);
        g.fillStyle = '#342c32';
        g.fillRect(x + 17, 132, 4, 17);
      }
    } else if (id === 6) {
      for (let k = 0; k < 7; k++) {
        const x = k * 93 + 43,
          y = 119 + next() * 39;
        g.fillStyle = '#491c16';
        g.fillRect(x - 31, y, 62, 166);
        disk(x, y, 31, 33, '#622d20');
        disk(x, y + 5, 24, 24, '#ebc782');
        g.fillStyle = '#201918';
        g.fillRect(x - 2, y - 11, 4, 19);
        g.fillRect(x, y + 5, 16, 3);
        g.fillStyle = '#d49453';
        g.fillRect(x - 2, y + 38, 4, 57);
        disk(x, y + 89, 9, 11, '#d6a54c');
      }
    } else if (id === 7) {
      for (let k = 0; k < 23; k++) {
        const x = k * 29,
          y = 154 + next() * 73;
        g.fillStyle = '#433225';
        g.fillRect(x - 12, y, 23, 134);
        for (let j = 0; j < 16; j++) {
          disk(
            x + next() * 43 - 22,
            y + next() * 50 - 23,
            9,
            24,
            j % 2 ? '#39664f' : '#6e8547',
            next() * 2 - 1,
          );
          if (j % 2)
            disk(
              x + next() * 48 - 24,
              y - next() * 37,
              10,
              10,
              ['#c04526', '#eb9d72', '#ffecd4', '#ffd145'][k % 4],
            );
        }
      }
    } else
      for (let j = 0; j < 3; j++) {
        const y = 251 - j * (id === 0 ? 32 : 39);
        for (let x = 11; x < 620; x += id === 0 ? 49 : 13) {
          const height = next() * 27 + 4;
          if (id === 0) disk(x, y - 10, 23, 12, j % 2 ? '#9d5828' : '#d3954c', -0.2);
          else {
            g.fillStyle = ['#cc904e', '#d9ae83', '#c0472a', '#38383b', '#ffcd77', '#435c51'][
              (6 * next()) | 0
            ];
            g.fillRect(x, y - height, next() * 10 + 4, height);
          }
        }
        g.fillStyle = '#372921';
        g.fillRect(0, y, w, 6);
        g.fillStyle = '#937449';
        g.fillRect(0, y + 6, w, 3);
      }
    const lamps = [4, 2, 4, 3, 5, 3, 3, 2][id];
    for (let j = 0; j < lamps; j++) {
      const x = ((j + 0.5) * 640) / lamps,
        y = 86 + next() * 28;
      const halo = g.createRadialGradient(x, y, 0, x, y, 83);
      halo.addColorStop(0, '#ffe298d4');
      halo.addColorStop(1, '#ed8f2300');
      g.fillStyle = halo;
      g.fillRect(x - 84, y - 84, 168, 168);
      g.fillStyle = '#282222';
      g.fillRect(x - 2, 0, 4, y);
      g.beginPath();
      g.arc(x, y, 18, pi, 2 * pi);
      g.fill();
      g.fillStyle = '#fff1b1';
      g.fillRect(x - 15, y, 30, 6);
    }
    g.fillStyle = '#b8d7f422';
    for (const x of [21, 252, 487]) {
      g.beginPath();
      g.moveTo(x, 41);
      g.lineTo(x + 128, 41);
      g.lineTo(x + 22, h);
      g.lineTo(x - 40, h);
      g.fill();
    }
    g.fillStyle = '#' + colour.toString(16);
    g.fillRect(0, 0, w, 59);
    g.fillStyle = '#ffeaba';
    g.textAlign = 'center';
    g.font =
      id % 3 === 0 ? 'bold 42px Arial' : id % 3 === 1 ? 'bold 41px Georgia' : 'italic bold 42px Georgia';
    g.fillText(title, w / 2, 44, w - 39);
    g.fillRect(0, 55, w, 3);
  });
  return key;
}
function bay(width, id, shade, quiet = false) {
  const paint = storefronts[id][1];
  trim(0, 1.611, 0.016, width, 3.21, 0.058, paint);
  plane(0, 1.814, 0.055, width - 0.306, 2.618, 0xffffff, display(id), 0, 0, 0, 'label');
  trim(0, 0.48, 0.124, width, 0.112, 0.269, 0xc4a575);
  for (const k of [-1, 1]) trim(k * (width / 2 - 0.071), 1.511, 0.118, 0.131, 3.022, 0.192, paint);
  const count = width > 6 ? 5 : 4;
  for (let j = 1; j < count; j++) trim(width * (j / count - 0.5), 1.539, 0.098, 0.065, 2.079, 0.091, paint);
  trim(0, 2.59, 0.142, width, 0.088, 0.231, 0xd6b977);
  if (quiet) {
    trim(0, 2.867, 0.091, width - 0.13, 0.54, 0.074, paint);
    for (let j = -2; j <= 2; j++)
      trim(j * width * 0.187, 2.883, 0.149, width * 0.169, 0.277, 0.038, 0x302b35);
  }
  if (shade) {
    trim(0, 2.467, 0.519, width - 0.023, 0.069, 0.91, paint, 0.285);
    trim(0, 2.249, 0.948, width - 0.023, 0.191, 0.083, paint);
    if (id % 3 === 1 || id === 2) {
      for (let j = 0; j < 10; j++) {
        const x = width * ((j + 0.5) / 10 - 0.5);
        trim(x, 2.473, 0.519, width * 0.044, 0.071, 0.912, 0xf7d6a4, 0.285);
        trim(x, 2.249, 0.956, width * 0.043, 0.191, 0.082, 0xf7d6a4);
      }
    }
  }
}
function corner(x, z, dir, s, j, h) {
  const id = ((dir > 0 ? 4 : 0) + (s > 0 ? 2 : 0) + j) % 8;
  if (j === 0 || j === 2) {
    const angle = dir < 0 ? 0 : pi;
    group(x, 0, z - dir * 5.413, angle, () => {
      for (let t of [-1, 1])
        group(3.731 * t, 0, 0, 0, () => bay(7.451, (id + (t > 0 ? 1 : 0)) % 8, j === 0 || t === 1, j !== 0));
      if (j !== 0) return;
      // A switchback fire escape, short enough to leave the corner glazing clear.
      for (let i = 0; i < Math.min(4, Math.floor((h - 3.53) / 3.17)); i++) {
        group(1.392, 3.476 + i * 3.17, 0.511, 0, () => {
          trim(0, 0, 0, 4.745, 0.093, 0.941, dark);
          trim(0, 0.883, 0.441, 4.779, 0.069, 0.056, dark);
          for (let k = -8; k <= 8; k++) trim(0.287 * k, 0.444, 0.446, 0.038, 0.888, 0.036, dark);
          for (let t of [-1, 1])
            box(0, 1.582, t * 0.36, 4.848, 0.081, 0.065, dark, 'white', 0, 0, i % 2 ? -0.71 : 0.71, 'ledge');
          for (let k = -4; k <= 4; k++)
            trim(0.397 * k, (i % 2 ? -1 : 1) * 0.338 * k + 1.588, 0, 0.324, 0.057, 0.754, dark);
        });
      }
    });
  }
  group(x - s * 7.512, 0, z, (-s * pi) / 2, () => {
    for (const t of [-1, 1])
      group(2.681 * t, 0, 0, 0, () =>
        bay(5.349, 8 + ((id + 4 + (t > 0 ? 1 : 0)) % 8), j < 3 && t < 0, j !== 0),
      );
  });
}
function moreStreet(dir) {
  const start = dir < 0 ? 31.26 : 25.36;
  for (const s of [-1, 1]) {
    const x = 5.65 + s * 5.142;
    // Extend the sidewalk to meet the varying building setbacks.
    trim(5.65 + s * 9.432, -0.114, dir * (start + 30), 10.427, 0.178, 60, 0xb9aaa0);
    for (let j = 0; j < 25; j++) {
      const z = dir * (start + 0.99 + j * 1.993);
      trim(5.65 + s * 4.124, -0.041, z, 0.139, 0.095, 1.983, 0xe3cbb0);
      trim(5.65 + s * 6.981, 0.004, z, 5.61, 0.006, 0.019, 0x5b4d44);
      if (j % 6 !== 1) continue;
      add('pole', x, 1.889, z, 0.108, 3.778, 0.108, dark, 'white', 0, 0, 0, 'ledge');
      add('pole', x, 0.287, z, 0.25, 0.574, 0.25, dark, 'white', 0, 0, 0, 'ledge');
      add('cap', x, 3.963, z, 0.323, 0.446, 0.323, 0xffc855, 'white', pi, 0, 0, 'glow');
      add('cap', x, 4.286, z, 0.51, 0.229, 0.51, dark, 'white', 0, 0, 0, 'ledge');
      trim(x, 2.865, z, 0.671, 0.889, 0.087, s === 1 ? 0x523046 : 0x345564);
      for (const a of [-1, 1]) {
        trim(x, 2.865 + 0.397 * a, z, 0.671, 0.022, 0.103, 0xd7b374);
        box(x + 0.155 * a, 2.868, z, 0.159, 0.159, 0.103, 0xd3a26d, 'white', 0, 0, pi / 4, 'ledge');
      }
      if (j === 1 || j === 13) {
        // Corner waste baskets and adjacent stacks of bundled papers.
        const X = x + s * 1.193,
          Z = z + dir * 1.977;
        add('cap', X, 0.43, Z, 0.687, 0.852, 0.687, 0x234439, 'white', pi, 0, 0, 'ledge');
        for (let h of [0.178, 0.769, 0.867])
          add(
            'pole',
            X,
            h,
            Z,
            h > 0.2 ? 0.721 : 0.557,
            0.052,
            h > 0.2 ? 0.721 : 0.557,
            dark,
            'white',
            0,
            0,
            0,
            'ledge',
          );
        for (let k = 0; k < 3; k++) {
          trim(X, 0.082 + 0.146 * k, Z + 0.623, 0.534, 0.142, 0.367, 0xc7bca4);
          trim(X, 0.082 + 0.146 * k, Z + 0.623, 0.047, 0.149, 0.384, 0x53442e);
        }
      }
    }
  }
}

export function atmosphere() {
  const sky = new T.Mesh(
    new T.SphereGeometry(365, 42, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { noiseTex: { value: textures.grain }, sun: { value: sun }, time: solarTime, farZ },
      // The sky lies on the far plane, wherever the pass in hand keeps it.
      vertexShader: `varying vec3 D;uniform float farZ;
   void main(){D=position;vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);gl_Position=vec4(p.xy,p.w*farZ,p.w);}`,
      fragmentShader: skyPaint,
    }),
  );
  sky.layers.enable(1);
  sky.frustumCulled = false;
  sky.renderOrder = 999;
  scene.add(sky);
}
