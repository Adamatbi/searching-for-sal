import { homeDesk, evenings } from './homes/afterwork.js';
import { iris, fern, darkroom } from './homes/prints.js';
import { twins, sewing, pedalThread } from './homes/family.js';
import { lou, waterfront } from './homes/river.js';
import { bijou } from './homes/bijou.js';
import { mina } from './homes/fortyeight.js';
import { rooms, interior } from './homes/interiors.js';
import { places } from './homes/places.js';
import { insideReturn } from './returns.js';
import { skylightCut } from './towers.js';
import { baysFor, gaps, roofRun, rake } from './addresses.js';
import { apartmentWindows } from './sashes.js';
import { second, artFor } from './homes/editions.js';
import { ruth } from './homes/ruth.js';
import { printArt, keepsakes } from './keepsakes.js';
import { workroom, studios, flat } from './flats.js';

import * as T from 'three';
import { dress } from './dwelling.js';
import { shapes } from './render.js';
import { box, wall, pole, plane, ball, group, add, line, canvas, solid, pi } from './render.js';
import { glow, label, cream, brass, iron, green, red } from './block.js';
import { world, top, floors, building as index, floorIndex } from './geography.js';
import { stairsPath, entryPaths } from './route.js';
import { stairs } from './landings.js';
import { section } from './render.js';
import { suites, suiteName } from './suites.js';
const oak = 0xe2af79,
  dark = 0x372c27;
// The first entry is the name on the second-floor bell at 44 to 51.
const homes = [
  ['Ellison', 0x78292e, 0xbcaa87, 'THE BIJOU', 'MIDNIGHTS FRI · SAT'],
  ['Byrne', 0x23485a, 0xcdc6b2, 'PIER 46', 'REGATTA SEPT. 12'],
  ['Mora', 0x30675d, 0xb9aa8b, 'PRINT FAIR', 'SPRING ST. · OCT 3–4'],
  ['Bell', 0x304048, 0xc1a785, 'CLOCK FAIR', 'HOTEL PENN · APRIL 1994'],
  ['Adler', 0x8f4351, 0xeac9aa, 'ILGWU', 'LOCAL 89 · MAY DAY'],
  ['Lee', 0x503e58, 0xba926c, 'NIGHT OWL', 'JUNE LEE TRIO'],
  ['North', 0x9c613b, 0xd9cbaf, 'BOOK FESTIVAL', 'BOROUGH HALL · SEPT. 20'],
  ['Vega', 0x395040, 0xc9b694, 'HUDSON LINE', 'METRO-NORTH'],
];
// What the heading and the hints call each level, counted the way the
// door plates count: the shop is the first floor.
export const storeys = ['1st floor', '2nd floor', '3rd floor', '4th floor', 'roof'];
// '44 Hudson, 2nd floor, Ellison': the house, the floor, the name on the
// bell. In a shared flat the name is given only inside a tenant's own room.
export function apartmentName(i, left, u, depth, y) {
  const id = index(i, left),
    level = Math.min(2, floorIndex(y) - 1);
  const who = level > 0 ? suiteName(id, level, u, depth) : homes[id][0];
  return 44 + id + ' Hudson, ' + storeys[level + 1] + (who ? ', ' + who : '');
}
export const upstairsHides = [];
// At medium scale the third-floor rooms are accessible without shrinking
// again. The smaller, closed residences are saved for hard searches.
const visits = new Map([
  [0, ['In Theo’s room near the tide pool', 2.103, 2.243]],
  [1, ['Near the Park twins’ bunk bed', 2.198, 1.926]],
  [3, ['By the signal flags in Bea’s room', 1.978, 2.392]],
  [5, ['By the picket signs in Rosie’s room', 2.064, 2.114]],
  [7, ['In the dancers’ flat near the lighted mirror', 0.424, 4.539]],
]);
export function apartmentArt() {
  // Slightly pleated upholstery with pinched seams around the sides.
  const pillow = (shapes.cushion = new T.SphereGeometry(0.5, 20, 12)),
    pos = pillow.attributes.position;
  function square(t) {
    return Math.sign(t) * Math.pow(Math.abs(2 * t), 0.482) * 0.5;
  }
  for (let i = 0; i < pos.count; i++) {
    const x = square(pos.getX(i)),
      y = square(pos.getY(i)),
      z = square(pos.getZ(i));
    pos.setXYZ(
      i,
      x * (1 + 0.028 * Math.cos(z * 22) * Math.sin(y * 24)),
      y * (1 + 0.026 * Math.sin(29 * x) * Math.cos(z * 34)),
      z * (1 + 0.039 * Math.sin(24 * y) * Math.cos(22 * x)),
    );
  }
  pillow.computeVertexNormals();
  const cloth = (shapes.drape = new T.PlaneGeometry(1, 1, 18, 6)),
    fabric = cloth.attributes.position;
  for (let i = 0; i < fabric.count; i++) {
    const x = fabric.getX(i),
      y = fabric.getY(i);
    fabric.setXYZ(
      i,
      x * (1 - y * 0.376),
      y + 0.007 * Math.sin(23 * x),
      0.12 * Math.sin(26 * x + y * 0.52) + 0.088 * Math.cos(13 * x + y),
    );
  }
  cloth.computeVertexNormals();
  canvas('velvet', 256, 256, (c, w, h) => {
    c.fillStyle = '#efe8d9';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#63585655';
    for (let i = 0; i < w; i += 3) {
      c.fillRect(0, i, w, 1);
      c.fillRect(i, 0, 1, h);
    }
    c.fillStyle = '#87775665';
    for (let i = 0; i < 1320; i++) c.fillRect((43 * i) % 256, Math.sin(i * 1.212) * 128 + 128, 2, 2);
  });
  for (let i = 0; i < 8; i++) {
    const [, base, paper, l1, l2] = homes[i];
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    canvas('print' + i, 360, 464, (c, w, h) => {
      c.fillStyle = hex(paper);
      c.fillRect(0, 0, w, h);
      c.fillStyle = hex(base);
      c.fillRect(13, 13, w - 26, h - 26);
      c.fillStyle = '#ffe6bf';
      c.textAlign = 'center';
      c.font = 'bold 42px Georgia';
      c.fillText(l1, w / 2, 75, 294);
      c.font = 'bold 28px Georgia';

      printArt(c, i, hex(base), hex(paper));
      c.fillStyle = hex(base);
      c.fillRect(16, 345, 328, 102);
      c.fillStyle = '#ffe6bf';
      c.fillText(l2, w / 2, 411, 300);
    });
    canvas('woven' + i, 512, 768, (c, w, h) => {
      c.fillStyle = hex(base);
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++) {
        const t = 6 + 4 * j;
        c.lineWidth = (j % 3) + 1;
        c.strokeStyle = j % 2 ? hex(paper) : '#271921';
        c.strokeRect(t, t, w - 2 * t, h - 2 * t);
      }
      if (i % 3 === 0) {
        for (let k = 0; k < 132; k++) {
          const a = (k * pi) / 18,
            d = 1 + (k % 4) * 0.28;
          c.save();
          c.translate(w / 2, h / 2);
          c.scale(0.69, 1.13);
          c.rotate(a);
          c.strokeStyle = k % 3 ? '#ecc396' : '#372526';
          c.lineWidth = 1.8;
          c.beginPath();
          c.ellipse(0, -99 * d, 15, 44 * d, a * 0.5, 0, pi * 2);
          c.stroke();
          c.restore();
        }
      } else if (i % 3 === 1) {
        for (let k = 0; k < 59; k++) {
          c.fillStyle = [hex(paper), '#613931', '#ce944b', '#26282b'][k % 4];
          c.fillRect(39, k * 11.58 + 43, w - 78, k % 2 ? 2 : 5);
        }
      } else
        for (let a = 0; a < 7; a++)
          for (let b = 0; b < 11; b++) {
            const x = 70 + 62 * a,
              y = 68 + 63 * b;
            c.save();
            c.translate(x, y);
            c.rotate(pi / 4);
            c.fillStyle = (a + b) % 2 ? '#331e1e' : hex(paper);
            c.fillRect(-21, -21, 42, 42);
            c.fillStyle = hex(base);
            c.fillRect(-15, -15, 30, 30);
            c.rotate(pi / 4);
            c.fillStyle = '#db9b58';
            c.fillRect(-7, -7, 14, 14);
            c.restore();
          }
      c.fillStyle = '#0002';
      for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    });
  }
}
function desk(x, z, w, d, h) {
  box(x, h, z, w, 0.083, d, oak, 'wood');
  solid(x, h, z, w, 0.083, d);
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      const px = x + a * (w / 2 - 0.104),
        pz = z + b * (d / 2 - 0.104);
      pole(px, h / 2, pz, 0.044, h, dark);
      solid(px, h / 2, pz, 0.095, h, 0.095);
      pole(px, 0.06, pz, 0.048, 0.115, brass);
    }
}
function shell(id, level, plaster, accent) {
  box(0, -0.06, -4, 10, 0.12, 8, 0xe6c294, 'wood');
  const attic = level === 3 && roofRun(id);
  const wallKinds = [
    ['brick', 'white', 'white'],
    ['white', 'white', 'white'],
    ['lime', 'white', 'lime'],
    ['white', 'lime', 'brick'],
    ['brick', 'white', 'white'],
    ['white', 'brick', 'white'],
    ['white', 'white', 'brick'],
    ['lime', 'white', 'white'],
  ];
  const surface = wallKinds[id][level - 1];
  plaster = rooms[id][level - 1];
  const paint = surface === 'lime' ? 0xfff3e0 : surface === 'brick' ? 0xf8c89d : plaster;
  const { height, run, peak } = rake(id);
  const ceilingStart = attic ? ((3.066 - height) * run) / (peak - height) : 0;
  if (id === 7 && level === 3) skylightCut(3.006, 0.046, 0xfbe9c9, 'white');
  else box(0, 3.006, -4 - ceilingStart / 2, 10, 0.046, 8 - ceilingStart, 0xfbe9c9);
  if (attic) {
    solid(0, height / 2, -0.065, 9.91, height, 0.132);
    for (const x of baysFor(id, level)) solid(x, 1.51, -0.065, 1.82, 3.05, 0.132);
  } else solid(0, 1.51, -0.065, 9.91, 3.05, 0.132);
  box(0, 0.218, -0.065, 10, 0.436, 0.132, paint, surface);
  if (!attic) box(0, 2.813, -0.065, 10, 0.58, 0.132, paint, surface);
  else
    for (const x of baysFor(id, level)) {
      box(x, 2.728, -0.066, 1.68, 0.439, 0.132, paint, surface);
    }
  for (const [a, b] of gaps(id, level)) {
    const top = attic ? rake(id).height : 2.523;
    box((a + b) * 0.5, 0.218 + top * 0.5, -0.065, b - a, top - 0.436, 0.132, paint, surface);
  }
  for (const s of [-1, 1]) {
    insideReturn(id, level, s, plaster);
    interior(id, level, s, ceilingStart);
    for (let y of [0.125, 2.85]) {
      const a = y > 2 ? ceilingStart : 0;
      wall(4.833 * s, y > 2 ? y : 0.105, -4 - a * 0.5, 0.092, y > 2 ? 0.17 : 0.21, 8 - a, cream);
    }
  }
  apartmentWindows(id, level, accent);
}
export function apartment(i, left) {
  const id = index(i, left),
    [name, accent, plaster] = homes[id];
  section(i, left, 'stairs', () => stairs(i, left, id));
  for (let j = 1; j < 4; j++) {
    const [description, u, d] = places[id * 3 + j - 1];
    const doorways = entryPaths({ i, left }, j);
    const door =
      doorways.length === 2
        ? (doorways.find((e) => Math.sign((e.inside[1] - (2 - 10 * i)) * (left ? -1 : 1)) === Math.sign(u)) ??
          doorways[0])
        : doorways[0];
    const ground = entryPaths({ i, left }, 0)[0];
    const way = [ground.outside, ground.inside];
    for (let l = 0; l < j; l++) way.push(...stairsPath({ i, left }, l));
    const spot = [
      description[0].toUpperCase() + description.slice(1),
      ...world(i, left, u, d),
      ...way,
      door.outside,
      door.inside,
    ];
    spot.floor = floors[j];
    upstairsHides.push(spot);
    if (j === 2 && visits.has(id)) {
      const [note, x, z] = visits.get(id);
      const visit = [note, ...world(i, left, x, z), ...spot.slice(3)];
      visit.floor = spot.floor;
      visit.difficulty = 1;
      upstairsHides.push(visit);
    }
    if (j > 1) {
      const fabric = [0x345449, 0xb06e41, 0x833d43, 0x506789, 0xccaf8d, 0x4c3754, 0x446960, 0x9a5142][
        (id + 3 * j) % 8
      ];
      section(i, left, j, () =>
        group(0, floors[j], 0, 0, () => {
          shell(id, j, j === 2 ? 0xe0ceb3 : 0xe6d6be, fabric);
          suites(id, j - 1);
          waterfront(id, j);
          evenings(id, j);
          if (j === 3 && id === 2) fern();
          if (j === 3 && id === 6) darkroom();
          if (id === 1) (j === 2 ? twins : sewing)();
        }),
      );
    }
  }
  group(0, top, 0, 0, () => {
    shell(id, 1, plaster, accent);
    const [, , , , , , sx, sz, sy, scale] = studios[id];
    flat(id, accent, plaster);
    keepsakes(id, accent);
    if (id === 4) {
      mina();
      pedalThread();
    }
    if (id === 0) {
      ruth();
      bijou();
    }
    const offset = id === 4 || id === 5 ? 0.62 : 0.54;
    if (id && id !== 6)
      plane(
        sx + Math.sin(sy) * offset,
        0.004,
        sz + Math.cos(sy) * offset,
        3.51 * scale,
        2.41,
        0xfce4c4,
        'woven' + id,
        sy,
        -pi / 2,
      );
    group(
      id % 2 ? 2.978 : -2.978,
      0,
      -6.232,
      id % 3 === 2 ? pi : 0,
      () => {
        wall(0, 0.224, 0, 2.49, 0.43, 2.04, dark, 'wood');
        add('cushion', 0, 0.515, 0, 2.454, 0.19, 2.07, cream, 'velvet');
        add('cushion', 0, 0.63, -0.29, 2.51, 0.138, 1.48, accent, 'velvet');
        for (let a of [-1, 1]) box(0, 0.705, -0.77 + a * 0.044, 2.38, 0.009, 0.036, brass);
        box(0, 0.648, 0.921, 2.57, 1.31, 0.103, dark, 'wood');
        for (let s of [-1, 1])
          add('cushion', s * 0.542, 0.726, 0.597, 0.965, 0.235, 0.52, cream, 'velvet', -0.148, 0.093 * s);
      },
      id % 3 === 2 ? 0.85 : 0.91,
    );
    workroom(id, () => {
      desk(-2.71, -1.64, 2.36, 1.19, 0.832);
      group(-2.71, 0, -1.64, pi, () => homeDesk(id));
    });
    if ([1, 4, 5].includes(id))
      for (let j = 0; j < 2; j++) {
        let v = -3.01 + j;
        plane(4.844, 1.78, v, 0.754, 0.974, cream, artFor(second[id], j ? 2 : 0), -pi / 2);
        for (let a of [-1, 1]) box(4.816, 1.78 + a * 0.5, v, 0.05, 0.037, 0.823, brass);
      }
    group(
      sx,
      0,
      sz,
      sy,
      () => {
        const sofa = id ? accent : 0x3a5741;
        wall(0, 0.214, 0, 2.57, 0.096, 0.703, dark, 'wood');
        solid(0, 0.342, 0, 2.825, 0.447, 0.966);
        add('cushion', 0, 0.32, 0, 2.87, 0.448, 0.962, sofa, 'velvet');
        for (let s of [-1, 1]) for (let j of [-1, 1]) pole(1.208 * s, 0.119, 0.316 * j, 0.055, 0.238, dark);
        solid(0, 0.713, -0.398, 2.82, 0.706, 0.193);
        add('cushion', 0, 0.743, -0.398, 2.92, 0.775, 0.274, sofa, 'velvet', -0.062);
        for (let j = -1; j <= 1; j++) {
          add('cushion', j * 0.85, 0.536, 0.05, 0.866, 0.238, 0.925, sofa, 'velvet');
          add('cushion', j * 0.91, 0.858, -0.212, 0.962, 0.584, 0.369, sofa, 'velvet', -0.137);
          if (j)
            add(
              'cushion',
              j * 0.93,
              0.887,
              0.016,
              0.511,
              0.513,
              0.221,
              j === 1 ? brass : plaster,
              'velvet',
              -0.296,
              0.382 * j,
              0.227 * j,
            );
        }
        for (let s of [-1, 1]) add('cushion', s * 1.406, 0.559, 0, 0.256, 0.664, 1.018, sofa, 'velvet');
        // A throw left across one arm.
        const arm = id % 2 ? -1 : 1;
        add('cushion', arm * 1.362, 0.954, 0.14, 0.311, 0.046, 0.656, plaster, 'velvet');
        add('drape', arm * 1.366, 0.661, 0.511, 0.311, 0.578, 0.303, plaster, 'velvet');
      },
      scale,
    );
    for (const x of [-2.38, 2.38]) {
      line(x, 3, -3, x, 2.281, -3, 0.018, iron);
      add('cap', x, 2.269, -3, 0.801, 0.412, 0.801, brass);
      ball(x, 2.073, -3, 0.28, 0.176, 0.28, cream, 'white', 'glow');
      glow(x, 2.02, -3, 1.135);
    }
    dress(id, accent, plaster);
    evenings(id, 1);
    if (id === 1) lou();
    if (id === 2) iris();
    workroom(id, () => {
      pole(-1.91, 0.902, -1.535, 0.094, 0.054, iron);
      pole(-1.91, 1.158, -1.535, 0.024, 0.51, brass);
      add(
        'cap',
        -1.91,
        1.457,
        -1.535,
        0.391,
        0.26,
        0.391,
        id % 3 === 0 ? green : id === 1 ? 0xedd299 : accent,
      );
      ball(-1.91, 1.31, -1.535, 0.128, 0.109, 0.128, cream, 'white', 'glow');
      glow(-1.91, 1.297, -1.535, 0.55);
    });
  });
}
