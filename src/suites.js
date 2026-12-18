import { nightMail } from './homes/afterwork.js';
import { mirror } from './homes/fortyeight.js';
import { proofMail } from './homes/prints.js';
import { photograph } from './printshop.js';
import { dayMail } from './homes/family.js';
import { riverMail } from './homes/river.js';
import { celeste, duet, firstRecital } from './homes/fortyeight.js';
import { caseDesk, halls, kitchenPost, ovenGap } from './homes/hall.js';
import { friday, supper, gouge } from './homes/friday.js';
import { handhold } from './perches.js';
import { point } from './render.js';
import { swing, lightSwitch } from './works.js';
import { tv, parkTea } from './homes/channel.js';
import { bathroom, bathtub } from './homes/plumbing.js';
import { suiteWashroom } from './homes/washroom.js';
import { linen } from './homes/linen.js';
import { diningWall } from './homes/dining.js';
import { pantry, rack, sharedMeal } from './homes/supper.js';
import { baseUnit, icebox, kettleSteam, range, taps, wallUnit } from './homes/fixtures.js';
import { carcass, drawer, lost, pencilled } from './homes/handy.js';
import { larder, stand } from './homes/larder.js';
import { household, upper, artFor, keepsake } from './homes/editions.js';
import { hang, lean } from './art/hanging.js';
// Full floors use metres, +Z towards Hudson Street and the windows.
// Entries are grouped by building. See docs/residents.md for the design notes.
import * as T from 'three';
import { studioLobby } from './geography.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { add, box, wall, solid, plane, group, line, ring, shapes, canvas, textures, pi, animateParts } from './render.js';
import { hand } from './handwriting.js';
import { sheet } from './homes/post.js';
import { stave } from './homes/staves.js';

const walnut = 0x885432,
  birch = 0xeec488,
  brass = 0xd69e53,
  ink = 0x262526,
  tea = 0x346459,
  scarlet = 0xb53f28,
  enamel = 0xffedcf,
  porcelain = 0xf3e8dc,
  navy = 0x244368,
  steel = 0x9aabb4,
  rose = 0xca7861;
const paper = 0xffefb6,
  twins = 'family',
  shared = 'shared',
  loft = 'loft',
  flat = 'flat',
  studios = 'studios';
const homes = [
  // The plan, the name on the bell as the heading gives it, the wall colour,
  // then each tenant and their current project. A studio pair has two bells
  // and no name in common. The tenant's name is the one on their door plate.
  [shared, 'Clara and Theo', 0x346777, 'Clara', 'Canal Street model', 'Theo', 'Tide pool'],
  [studios, '', 0x955041, 'Zoe', 'String recital', 'Ken', 'Type specimens'],
  [twins, 'Park', 0x984729, 'Sun and Joe', 'Our house', 'Lou and Robin', 'Block castle'],
  [flat, 'Mrs. Park', 0x477260, 'Mrs Park', 'Patchwork'],
  [studios, '', 0x466569, 'Jules', 'Night shift', 'Imani', 'Birthday cake'],
  [loft, 'Dalton', 0x3c6b47, 'Fern', 'Herbarium'],
  [twins, 'West', 0x285d70, 'Otis', 'Schooner', 'Bea', 'Signal flags'],
  [loft, 'Low', 0x234567, 'Vera', 'North Atlantic'],
  [flat, 'Ari and Luis', 0x7b3342, 'Ari & Luis', 'Opening night'],
  [loft, 'Lewis', 0x89364d, 'Celeste', 'Swan costume'],
  [shared, 'Kay and Rosie', 0x38665d, 'Kay', 'Letterpress', 'Rosie', 'Picket signs'],
  [studios, '', 0x534771, 'Hal', 'Press pass', 'Mel', 'Late edition'],
  [flat, 'Gia and Gita', 0x485736, 'Gia & Gita', 'Endgame'],
  [loft, 'Ruiz', 0x453b39, 'Dee', 'Contact sheet'],
  [shared, 'Evans and Cole', 0x8e4b42, 'Nina', 'Little stage', 'Dario', 'Spotlights'],
  [loft, 'Rao', 0x2a645f, 'Asha', 'Night sky'],
];
const get = (id, level) => homes[2 * id + level - 1];
// The last part of the heading in a flat above the second floor: the name
// on the bell, or the one tenant whose room this is.
export function suiteName(id, level, u, depth) {
  const [plan, name, , left, , right] = get(id, level);
  if (plan === studios) return id === 5 && Math.abs(u) < studioLobby && depth > 6.4 ? name : u < 0 ? left : right;
  if ((plan === shared || plan === twins) && depth < frontDepth(id)) return u < 0 ? left : right;
  return name;
}
const frontDepth = (id) => [3.88, 3.48, 3.74, 3.81, 4, 3.61, 3.97, 3.72][id];
function deskAt(n, s) {
  const layout = homes[n][0];
  const workspaces = {
    5: [-0.41, -1.203],
    7: [-3.223, -1.073],
    9: [3.549, -1.09],
    13: [0.252, -1.728],
    15: [-3.362, -1.108],
  };
  if (workspaces[n]) return workspaces[n];
  return [
    s *
      (layout === studios
        ? 1.197
        : layout === twins || layout === shared
          ? n === 2 && s === 1
            ? 1.322
            : 1.523
          : 2.231),
    -0.977,
  ];
}
let seed;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const colors = [walnut, ink, brass, tea, scarlet, enamel, navy, rose];
const color = () => colors[Math.floor(random() * colors.length)];
const sides = [-1, 1],
  half = pi / 2;
function rod(x, y, z, r, h, c, rx = 0, rz = 0) {
  add('tenon', x, y, z, r * 2, h, r * 2, c, 'white', rx, 0, rz);
}
function round(x, y, z, w, h, d, c, rz = 0, rx = 0) {
  add('bead', x, y, z, w, h, d, c, 'white', rx, 0, rz);
}
function pad(x, y, z, w, h, d, c, rz = 0, rx = 0) {
  add('quilt', x, y, z, w, h, d, c, 'velvet', rx, 0, rz);
}
function disc(x, y, z, r, d, c) {
  rod(x, y, z, r, d, c, half);
}
function bulb(x, y, z, r) {
  add('bead', x, y, z, r, r, r, 0xffd788, 'white', 0, 0, 0, 'glow');
}
function hanging(x, z, c, height = 2.32) {
  rod(x, (3 + height) / 2, z, 0.011, 3 - height, ink);
  add('cap', x, height, z, 0.442, 0.252, 0.442, c);
  bulb(x, height - 0.117, z, 0.161);
}
function picture(x, y, z, rot, map, w = 0.601, h = 0.76, slot) {
  group(x, y, z, rot, () => {
    if (slot && hang(residence + ':' + slot, w, h)) return;
    if (typeof map === 'function') map = map();
    box(0, 0, 0, w + 0.077, h + 0.077, 0.034, walnut, 'wood');
    box(0, 0, 0.017, w + 0.038, h + 0.038, 0.009, enamel);
    plane(0, 0, 0.023, w, h, 0xffffff, map, 0, 0, 0, 'label');
  });
}
function runner(x, z, w, h, i, tint = 0xffffff) {
  plane(x, 0.004, z, w, h, tint, 'woven' + (i % 8), 0, -half);
}
function assets() {
  if (shapes.tenon) return;
  const sail = new T.Shape();
  sail.moveTo(0, 0);
  sail.lineTo(1, 0);
  sail.quadraticCurveTo(0.42, 0.42, 0, 1);
  sail.closePath();
  shapes.foresail = new T.ExtrudeGeometry(sail, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  shapes.tenon = new T.CylinderGeometry(0.5, 0.5, 1, 9);
  // Leaves taper along a folded midrib. Two quads at each stem section
  // give a stronger silhouette up close than an ellipsoid and cost less.
  const p = [],
    u = [],
    triangles = [];
  for (let j = 0; j <= 4; j++) {
    const t = j / 4,
      r = Math.sin(t * pi);
    for (let k = -1; k <= 1; k++) {
      p.push(k * r * 0.49, t - 0.5, 0.3 * r - 0.58 * t * t - 0.17 * Math.abs(k) * r);
      u.push((k + 1) / 2, t);
      if (j && k > -1) {
        const i = j * 3 + k + 1;
        triangles.push(i - 4, i - 3, i, i - 4, i, i - 1);
      }
    }
  }
  const blade = (shapes.blade = new T.BufferGeometry());
  blade.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  blade.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  blade.setIndex(triangles);
  blade.computeVertexNormals();
  shapes.bead = new T.SphereGeometry(0.5, 8, 5);
  shapes.appliance = new RoundedBoxGeometry(1, 1, 1, 2, 0.047);
  shapes.quilt = new RoundedBoxGeometry(1, 1, 1, 1, 0.155);
  shapes.loop = new T.TorusGeometry(1, 0.14, 5, 16);
  shapes.swanNeck = new T.TorusGeometry(1, 0.115, 8, 20, pi);
  shapes.turned = new T.CylinderGeometry(0.5, 0.5, 1, 28);
  shapes.fruit = new T.SphereGeometry(0.5, 16, 10);
  canvas('mosaic', 384, 384, (c, w, h) => {
    c.fillStyle = '#7e786a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 384; i += 32)
      for (let j = 0; j < 384; j += 32) {
        c.fillStyle = (j + i) % 96 === 0 ? '#d2e1d5' : '#f9f8eb';
        c.fillRect(i + 1, j + 1, 30, 30);
        c.fillStyle = '#537974';
        c.fillRect(i + 13, j + 13, 6, 6);
      }
  });
  canvas('pinetwill', 256, 256, (c, w, h) => {
    c.fillStyle = '#efe4cf';
    c.fillRect(0, 0, w, h);
    for (let i = -256; i < 256; i += 8) {
      c.strokeStyle = '#95887799';
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 256, h);
      c.stroke();
    }
    for (let i = 0; i < 256; i += 32) {
      c.fillStyle = '#3b353344';
      c.fillRect(i, 0, 12, h);
      c.fillRect(0, i, w, 12);
    }
  });
}
function sketch(title, c) {
  const key = 'study' + title;
  if (!textures[key])
    canvas(key, 320, 414, (g, w, h) => {
      g.fillStyle = '#f4e8ce';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#' + c.toString(16).padStart(6, '0');
      g.fillRect(17, 17, w - 34, h - 109);
      g.save();
      g.beginPath();
      g.rect(17, 17, w - 34, h - 109);
      g.clip();
      g.translate(161, 159);
      let f = [...title].reduce((a, b) => a + b.charCodeAt(0), 0);
      const r = () => ((f = Math.imul(f, 337) + 173) >>> 0) / 4294967296;
      for (let j = 0; j < 13; j++) {
        const a = r() * pi * 2,
          d = 42 + r() * 82;
        g.strokeStyle = j % 2 ? '#ffe8ade7' : '#f2ac62dd';
        g.lineWidth = 1 + r() * 3;
        g.beginPath();
        g.arc(d * Math.sin(a), d * Math.cos(a), 18 + r() * 55, 0, pi * 2);
        g.stroke();
        g.lineTo(0, 0);
        g.stroke();
      }
      g.restore();
      // Titled and signed in soft pencil along the margin.
      g.fillStyle = '#3c3229';
      g.font = hand('iris', 19, 'pencil');
      g.fillText(title + ', study', 24, 360, 226);
      g.fillText('I. Mora ’26', 222, 392, 80);
    });
  return key;
}

// Panels are cut into solids at real openings. The baseboard and casing follow
// the edges, avoiding decorative doors that have no room behind them.
// A plain four-panel door hung in an opening of width w centred on local
// x = 0, face across z = 0. It starts open, swung through 'into' (+1 or -1:
// which side of the wall) against the jamb at -x.
function hungDoor(w, h, c, into, knob = brass) {
  const leaf = w - 0.006,
    X = -w / 2;
  swing(
    X,
    0,
    0,
    -into * 1.55,
    {
      open: true,
      title: ['Open the door', 'Close the door'],
      kind: 'door',
      sound: 'door',
      time: 0.6,
      range: 12,
      shut: [0, h / 2, 0, w, h, 0.05],
    },
    () => {
      box(0, h / 2, 0, leaf, h, 0.038, c);
      for (const f of sides) {
        for (const [y, ph] of [
          [h * 0.72, h * 0.36],
          [h * 0.27, h * 0.34],
        ])
          for (const a of sides) box(a * leaf * 0.22, y, f * 0.021, leaf * 0.34, ph, 0.006, c);
        rod(w / 2 - 0.075, 1.0, f * 0.035, 0.026, 0.03, knob, half);
      }
    },
  );
}
function partition(x, z, angle, length, c, opening, door = 0) {
  group(x, 0, z, angle, () => {
    function panel(a, b) {
      const w = b - a,
        X = (a + b) / 2;
      if (w < 0.001) return;
      wall(X, 1.5, 0, w, 3, 0.117, c);
      wall(X, 0.074, 0, w, 0.148, 0.163, birch, 'wood');
      box(X, 2.94, 0, w, 0.117, 0.163, birch, 'wood');
    }
    if (opening === undefined) return panel(-length / 2, length / 2);
    const a = opening - 0.589,
      b = opening + 0.589;
    panel(-length / 2, a);
    panel(b, length / 2);
    wall(opening, 2.637, 0, 1.18, 0.726, 0.117, c);
    for (const X of [a, b]) wall(X, 1.136, 0, 0.063, 2.272, 0.154, walnut, 'wood');
    box(opening, 2.277, 0, 1.265, 0.068, 0.167, walnut, 'wood');
    if (door) group(opening, 0, 0, 0, () => hungDoor(1.115, 2.24, c === 0xe3d0b5 ? 0xf1e6d2 : c, door));
  });
}
function supports(x, z, w, d, h, c = walnut) {
  for (const a of sides)
    for (const b of sides) {
      const X = x + a * (w * 0.5 - 0.074),
        Z = z + b * (d * 0.5 - 0.074);
      wall(X, h * 0.5, Z, 0.056, h, 0.056, c, 'wood');
      box(X, 0.042, Z, 0.059, 0.084, 0.059, brass);
    }
}
function worktop(x, z, w, d, h) {
  supports(x, z, w, d, h - 0.065);
  wall(x, h - 0.033, z, w, 0.066, d, birch, 'wood');
  box(x, h - 0.046, z, w + 0.007, 0.014, d + 0.007, brass);
}
function books(x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const h = 0.181 + random() * 0.128;
    box(x + i * 0.062, y + h * 0.5, z, 0.059, h, 0.211, color());
    box(x + i * 0.062, y + h * 0.77, z + 0.107, 0.048, 0.013, 0.004, brass);
  }
}
function lamp(x, y, z, c) {
  rod(x, y + 0.02, z, 0.107, 0.031, brass);
  rod(x, y + 0.199, z, 0.013, 0.393, brass);
  add('cap', x, y + 0.36, z, 0.292, 0.213, 0.292, c);
  bulb(x, y + 0.252, z, 0.095);
}
function roller(x, y, z, s, c) {
  group(
    x,
    y,
    z,
    0,
    () => {
      add('cap', 0, 0.113, 0, 0.246, 0.224, 0.246, c, 'white', pi);
      rod(0, 0.228, 0, 0.123, 0.021, walnut);
      for (let i = 0; i < 11; i++) {
        const t = i * 2.4,
          r = 0.161 * random() + 0.049,
          h = random() * 0.392 + 0.299;
        group(0, 0, 0, t, () => {
          add(
            'blade',
            r * 0.54,
            0.181 + h * 0.43,
            0,
            0.115,
            h,
            0.126,
            [0x76a043, 0x275638, 0x598648][i % 3],
            'white',
            0,
            0.072 * i,
            -r * 3,
          );
        });
      }
    },
    s,
  );
}

// The plumbing wall adjoins the stair landing. The bath opens from the
// central passage so the sink and tub can make use of the long outer wall.
function bath(s, c) {
  const X = s * 3.655;
  partition(X, -5.418, 0, 2.436, 0xe3d0b5);
  partition(s * 2.44, -6.645, half, 2.468, 0xe3d0b5, -0.154, s);
  lightSwitch(s * 2.5, 1.32, -7.27, (s * pi) / 2, { into: 1.0, within: 1.4 });
  const tub = s * 4.343;
  // Hollow enamel tub, soap tray, mixer taps and riser.
  bathtub(tub, -6.609, s, 1.984, 2, residence);
  rod(tub, 0.993, -7.689, 0.021, 1.926, steel);
  rod(tub, 1.941, -7.543, 0.017, 0.321, steel, half);
  rod(tub, 1.877, -7.391, 0.078, 0.095, steel);
  // A short spout between the two mixer handles, which turn.
  rod(tub, 0.6, -7.66, 0.016, 0.07, steel, half);
  taps(
    tub,
    0.592,
    -7.622,
    0.42,
    sides.map((t) => [tub + t * 0.088, 0.644, -7.641, () => disc(tub + t * 0.088, 0.644, -7.641, 0.043, 0.117, steel), t * s < 0 ? 'hot tap' : 'cold tap', 1.6, 'z']),
    'bath',
    0.011,
  );
  box(tub, 0.483, -6.621, 0.887, 0.024, 0.187, walnut, 'wood');
  round(tub, 0.522, -6.62, 0.113, 0.051, 0.088, tea);
  // Sink and tiled medicine cabinet.
  const sink = s * 2.917;
  const seat = s * 3.593;
  const people = homes[residence][0] === studios ? household(residence, s) : upper[residence];
  bathroom(people[0], s, sink, seat, tub, X, -6.642, 2.35, 2.375);
  suiteWashroom(sink, tub, seat, s, c, people);
  rod(s * 3.348, 1.472, -5.557, 0.019, 0.91, brass, 0, half);
  box(s * 3.361, 1.129, -5.592, 0.611, 0.728, 0.043, c, 'pinetwill');
  for (let j = 0; j < 2; j++) box(s * 3.361, 0.837 + j * 0.059, -5.618, 0.607, 0.027, 0.009, enamel);
}
function kitchen(width, accent, n, occupant = 0) {
  // A range, cold storage, sink, shelving and preparation space. Reversing
  // the run and changing the joinery distinguishes the different buildings.
  const w = width / 5,
    k = n % 2 ? -1 : 1;
  group(w * k * 0.5, 0, 0, 0, () => rack(n, width * 0.79));
  const key = occupant ? household(residence, occupant)[0] : residence;
  // A panel and a bar handle on every front, drawn with the front so they
  // go with it when it opens.
  const pull = (px, py, pz, door, f) => {
    box(f.x, f.y - 0.01, f.z + 0.008, f.fw * 0.83, Math.min(f.h * 0.6, f.h - 0.06), 0.017, accent);
    if (door) box(px, py, pz + 0.03, 0.024, 0.12, 0.034, brass);
    else box(f.x, py, pz + 0.03, f.fw * 0.46, 0.022, 0.034, brass);
  };
  for (let j = -2; j <= 2; j++) {
    const x = j * w * k;
    if (j === -2) {
      solid(x, 1.001, 0, w - 0.024, 1.961, 0.661);
      for (let a of sides)
        for (let b of sides) rod(x + a * (w * 0.5 - 0.074), 0.014, b * 0.236, 0.016, 0.028, steel);
      const body = n % 3 === 1 ? enamel : steel,
        notes = [0, 1, 2].map(() => color());
      icebox(
        key,
        x,
        0,
        w - 0.024,
        0.666,
        1,
        body,
        [
          [0.732, 1.424],
          [1.719, 0.498],
        ],
        (d, front) => {
          const [y, h] = d ? [1.719, 0.498] : [0.732, 1.424];
          add('appliance', x, y, front + 0.024, w - 0.024, h - 0.012, 0.05, body);
          rod(x - w * 0.339, y, front + 0.06, 0.017, h * 0.387, ink);
          if (d) return;
          for (let i = 0; i < 3; i++) {
            const X = x + w * (i - 1) * 0.189,
              y = 1.013 + 0.066 * (i % 2);
            box(X, y, front + 0.054, 0.102, 0.151, 0.007, i === 1 ? paper : porcelain, 'white', 0, 0, i * 0.11 - 0.12);
            disc(X, y + 0.064, front + 0.065, 0.019, 0.016, notes[i]);
          }
        },
        1.45,
        residence * 3 + occupant + 2,
      );
      continue;
    }
    const opening = residence === 4 && occupant > 0 && j === 1 ? 0.11 : 0;
    if (opening) group(x, 0, 0, 0, () => ovenGap(w));
    if (j === -1) {
      // The bowl hangs inside this cabinet, so its carcass stops beneath it.
      solid(x, 0.454, 0, w, 0.908, 0.611);
      baseUnit(key, 'sink', x, 0.38, 0, w, 0.76, 0.611, ink, 'white', 0.295, 0.069, 0.878, w - 0.019, accent, -k, pull, residence * 5 + occupant);
    } else if (j === 1) {
      solid(x, 0.454 + opening * 0.5, 0, w, 0.908 - opening, 0.611);
      carcass(x, 0.454 + opening * 0.5, 0, w, 0.908 - opening, 0.611, ink, 'white');
      // A strip of knobs over the door, and the frame round it.
      box(x, 0.819, 0.307, w - 0.019, 0.118, 0.024, steel);
      // The strip under the door. Where the kick plate is off it stops at
      // the carcass, and the gap beneath stays open to the floor.
      box(x, (opening || 0.059) / 2 + 0.0445 + opening / 2, 0.307, w - 0.019, 0.089 + opening - (opening || 0.059), 0.024, steel);
      for (const a of sides) box(x + a * (w / 2 - 0.035), 0.42, 0.307, 0.05, 0.68, 0.024, steel);
      range(
        key,
        x,
        0.454 + opening * 0.5,
        0,
        w,
        0.908 - opening,
        0.611,
        0.319,
        0.09 + opening,
        0.758,
        [
          [x - 0.136, 0.141],
          [x + 0.136, 0.141],
          [x + 0.136, -0.141],
        ],
        0.969,
        [
          [x - 0.145, 0.811],
          [x + 0.145, 0.811],
          [x, 0.811],
        ],
        (f) => {
          box(x, 0.424 + opening / 2, f - 0.012, w * 0.86, 0.668 - opening, 0.024, steel);
          box(x, 0.43 + opening / 2, f + 0.006, w * 0.822, 0.46 - opening, 0.02, ink);
          box(x, 0.438 + opening / 2, f + 0.023, w * 0.708, 0.29 - opening, 0.017, 0x465050);
          box(x, 0.7, f + 0.04, w * 0.46, 0.029, 0.036, brass);
        },
        (kx, ky, f) => {
          disc(kx, ky, f + 0.019, 0.033, 0.058, ink);
          box(kx, ky + 0.02, f + 0.05, 0.006, 0.022, 0.004, porcelain);
        },
        kettleSteam(x - 0.096, 1.21, 0.086),
        residence * 2 + occupant,
      );
    } else {
      solid(x, 0.454, 0, w, 0.908, 0.611);
      baseUnit(key, j === 0 ? 'mixed' : 'drawers', x, 0.454, 0, w, 0.908, 0.611, ink, 'white', 0.295, 0.069, 0.878, w - 0.019, accent, k, pull, residence * 7 + j + occupant);
    }
    if (j === 1) {
      box(x, 0.919, 0, w, 0.035, 0.623, steel);
      for (const a of sides)
        for (const b of sides) {
          rod(x + a * 0.136, 0.949, b * 0.141, 0.114, 0.024, ink);
          rod(x + a * 0.136, 0.969, b * 0.141, 0.082, 0.017, steel);
        }
      rod(x - 0.096, 1.056, 0.086, 0.133, 0.167, accent);
      rod(x - 0.096, 1.15, 0.086, 0.148, 0.022, steel);
      rod(x - 0.096, 1.181, 0.086, 0.034, 0.049, ink);
    } else {
      if (j === -1) group(x, 0, 0, 0, () => kitchenSink(w, n));
      else box(x, 0.909, 0, w, 0.074, 0.665, enamel, 'stone');
      if (j === -1) {
        // Nothing else stands on the sink's worktop.
      } else if (j === 2) {
        for (let i = -1; i <= 1; i++) {
          const h = 0.173 + (i + 1) * 0.036,
            X = x + i * 0.169;
          rod(X, 0.95 + h * 0.5, 0.074, 0.066, h, i === 0 ? walnut : enamel);
          rod(X, 0.956 + h, 0.074, 0.071, 0.029, brass);
        }
      } else if (residence === 4) kitchenPost(residence, occupant);
      else {
        box(x, 0.957, 0.034, 0.373, 0.027, 0.271, birch, 'wood', -0.17);
        for (let i = 0; i < 3; i++)
          round(x + (i - 1) * 0.119, 1.026, 0.056, 0.105, 0.1, 0.106, i % 2 ? tea : scarlet);
      }
    }
    if (j === 0) {
      for (let i = 0; i < 2; i++) {
        const y = 1.59 + i * 0.346;
        box(x, y, -0.125, w, 0.036, 0.341, birch, 'wood');
        for (let t = -1; t <= 1; t++) rod(x + 0.166 * t, y + 0.11, -0.086, 0.051, 0.184, color());
      }
    } else
      wallUnit(
        key,
        j < 0 ? 'dishes' : 'dry',
        x,
        1.986,
        -0.137,
        w - 0.01,
        0.808,
        0.381,
        accent,
        'white',
        0.044,
        w - 0.05,
        0.701,
        j === 1 ? steel : accent,
        j < 0 ? -k : k,
        (kx, ky, kz) => rod(kx, ky + 0.03, kz + 0.01, 0.018, 0.119, brass),
        residence * 11 + j + occupant,
      );
  }
}
// A bowl let into the worktop. The stone is laid as four pieces round
// the opening, and the steel hangs below it with a waste at the bottom.
function kitchenSink(w, n) {
  const bw = w * 0.7,
    bd = 0.33,
    zc = 0.05,
    back = zc - bd / 2,
    front = zc + bd / 2,
    top = 0.946,
    deep = 0.168,
    floor = top - deep,
    bowl = 0x8b9aa3,
    tap = -0.232;
  const stone = (x, z, sx, sz) => box(x, 0.909, z, sx, 0.074, sz, enamel, 'stone');
  stone(0, (back - 0.3325) / 2, w, back + 0.3325);
  stone(0, (front + 0.3325) / 2, w, 0.3325 - front);
  for (const a of sides) stone((a * (w + bw)) / 4, zc, (w - bw) / 2, bd);
  // Cheeks close the cabinet between the carcass and the worktop.
  for (const a of sides) box((a * (w + bw)) / 4, 0.816, zc, (w - bw) / 2, 0.112, bd, ink);
  box(0, 0.816, (back - 0.3055) / 2, w, 0.112, back + 0.3055, ink);
  // Bowl: a floor that falls to the waste, and four walls.
  box(0, floor - 0.006, zc, bw, 0.012, bd, bowl, 'white', 0, 0, 0, 'metal');
  for (const a of sides) {
    box((a * (bw - 0.009)) / 2, floor + deep / 2 - 0.002, zc, 0.009, deep - 0.004, bd, bowl, 'white', 0, 0, 0, 'metal');
    box(0, floor + deep / 2 - 0.002, zc + (a * (bd - 0.009)) / 2, bw, deep - 0.004, 0.009, bowl, 'white', 0, 0, 0, 'metal');
  }
  // A rolled rim laps the cut edge of the stone.
  for (const a of sides) {
    box((a * bw) / 2, top + 0.002, zc, 0.022, 0.005, bd + 0.022, steel, 'white', 0, 0, 0, 'metal');
    box(0, top + 0.002, zc + (a * bd) / 2, bw + 0.022, 0.005, 0.022, steel, 'white', 0, 0, 0, 'metal');
  }
  // Waste, strainer and the dark of the trap beneath it.
  const wx = bw * 0.08,
    wz = zc - 0.02;
  rod(wx, floor + 0.001, wz, 0.036, 0.002, steel);
  rod(wx, floor + 0.002, wz, 0.027, 0.002, 0x1b1c1d);
  ring(wx, floor + 0.003, wz, 0.031, 0.004, steel, half);
  for (let i = 0; i < 3; i++) box(wx, floor + 0.004, wz, 0.05, 0.002, 0.004, steel, 'white', (i * pi) / 3);
  rod(wx, floor + 0.007, wz, 0.006, 0.008, steel);
  // Swan-neck tap on the back of the worktop, with one lever.
  rod(0, top + 0.012, tap, 0.027, 0.024, steel);
  rod(0, top + 0.03, tap, 0.019, 0.014, steel);
  rod(0, top + 0.125, tap, 0.0115, 0.19, steel);
  add('swanNeck', 0, top + 0.22, tap + 0.1, 0.1, 0.1, 0.1, steel, 'white', 0, half);
  rod(0, top + 0.195, tap + 0.2, 0.0115, 0.05, steel);
  rod(0, top + 0.166, tap + 0.2, 0.0145, 0.014, steel);
  taps(0, top + 0.16, tap + 0.2, top + 0.16 - floor, [
    [
      0.02,
      top + 0.03,
      tap,
      () => {
        line(0.02, top + 0.03, tap, 0.075, top + 0.062, tap + 0.012, 0.0055, steel, 'tenon');
        round(0.078, top + 0.064, tap + 0.013, 0.016, 0.016, 0.016, steel);
      },
      'tap',
      0.9,
    ],
  ]);
  // What was left by the tap says who lives here.
  const soap = [0x3f8f6c, 0xd9a13b, 0x5b79b8][n % 3];
  rod(-bw / 2 + 0.035, top + 0.062, tap + 0.004, 0.021, 0.124, soap);
  rod(-bw / 2 + 0.035, top + 0.134, tap + 0.004, 0.008, 0.022, 0xf3efe6);
  box(-bw / 2 + 0.035, top + 0.149, tap + 0.014, 0.012, 0.007, 0.034, 0xf3efe6);
  box(bw / 2 - 0.055, top + 0.012, tap + 0.012, 0.094, 0.024, 0.058, 0xe6c44f, 'white', 0.22);
  box(bw / 2 - 0.055, top + 0.027, tap + 0.012, 0.094, 0.007, 0.058, 0x3f7a4c, 'white', 0.22);
  const dish = (x, y, z, r, h, c, mode) => add('turned', x, y, z, r * 2, h, r * 2, c, 'white', 0, 0, 0, mode);
  if (n % 3 === 0) {
    // Supper for one: a plate, its fork and the mug from this morning.
    dish(-bw * 0.2, floor + 0.006, zc + 0.05, 0.105, 0.012, porcelain);
    dish(-bw * 0.2, floor + 0.0125, zc + 0.05, 0.074, 0.002, 0xe6d8c4);
    box(-bw * 0.2 + 0.02, floor + 0.016, zc + 0.04, 0.15, 0.003, 0.012, steel, 'white', 0.5, 0, 0, 'metal');
    dish(bw * 0.27, floor + 0.047, zc + 0.08, 0.04, 0.094, [scarlet, tea, navy][Math.floor(n / 3) % 3]);
    dish(bw * 0.27, floor + 0.093, zc + 0.08, 0.034, 0.003, 0x4a2c17);
    add('loop', bw * 0.27 + 0.047, floor + 0.05, zc + 0.08, 0.026, 0.03, 0.026, [scarlet, tea, navy][Math.floor(n / 3) % 3]);
  } else if (n % 3 === 1) {
    // Three pears from the market, rinsed and left to drain.
    for (let i = 0; i < 3; i++) {
      const px = -bw * 0.24 + i * 0.082,
        pz = zc + 0.07 - (i % 2) * 0.085,
        lean = (i - 1) * 0.5,
        skin = [0xa9b84a, 0xb9bd52, 0x9aad45][i];
      add('fruit', px, floor + 0.034, pz, 0.068, 0.068, 0.068, skin, 'white', 0, 0, lean * 0.3);
      add('fruit', px - lean * 0.012, floor + 0.068, pz, 0.044, 0.056, 0.044, skin, 'white', 0, 0, lean * 0.3);
      rod(px - lean * 0.026, floor + 0.104, pz, 0.0022, 0.024, 0x4a3520, 0, lean * 0.5);
    }
  } else {
    // A saucepan left to soak with the wooden spoon still in it.
    dish(-bw * 0.08, floor + 0.05, zc + 0.045, 0.098, 0.1, 0x3b3d40);
    dish(-bw * 0.08, floor + 0.098, zc + 0.045, 0.089, 0.006, 0x8fa5a8, 'metal');
    line(-bw * 0.08 + 0.09, floor + 0.082, zc + 0.045, -bw * 0.08 + 0.25, floor + 0.098, zc + 0.045, 0.011, 0x2a2b2d, 'tenon');
    line(-bw * 0.08 - 0.03, floor + 0.1, zc + 0.02, -bw * 0.08 + 0.1, floor + 0.2, zc + 0.11, 0.007, birch, 'tenon');
  }
}
let residence;
function bed(x, z, s, w, c, n, bunk = false) {
  group(x, 0, z, -s * half, () => {
    supports(0, 0, w, 2.134, 0.321);
    solid(0, 0.418, 0, w, 0.316, 2.123);
    // Under the bed: what rolled there, and the joiner's pencil overhead.
    lost(0, -0.45, w * 0.7, 0.9, residence * 31 + n * 7 + s, 3);
    pencilled(w * 0.2, 0.2565, 0.3, 0.2, residence + n + (s > 0 ? 1 : 0));
    box(0, 0.621, -1.046, w + 0.1, 1.216, 0.094, walnut, 'wood');
    for (let j = 0; j < 1 + Number(bunk); j++) {
      const y = j * 1.288;
      box(0, y + 0.314, 0, w, 0.112, 2.08, walnut, 'wood');
      pad(0, y + 0.451, 0, w, 0.209, 2.072, porcelain);
      pad(0, y + 0.594, 0.253, w + 0.02, 0.144, 1.545, c);
      box(0, y + 0.671, 0.662, w - 0.066, 0.016, 0.423, enamel, 'pinetwill');
      for (const q of w > 1.28 ? sides : [0])
        pad(
          q * w * 0.229,
          y + 0.636,
          -0.763,
          w > 1.28 ? 0.704 : 0.739,
          0.165,
          0.433,
          enamel,
          -0.033 * q,
          0.143,
        );
    }
    if (bunk) {
      for (const a of sides) for (const b of sides) wall(a * w * 0.5, 1, b, 0.083, 2, 0.08, birch, 'wood');
      for (let j = 0; j < 6; j++) box(0, 0.176 + 0.279 * j, 1.053, w, 0.041, 0.044, birch, 'wood');
      for (const a of sides) box(a * w * 0.5, 1.984, 0, 0.053, 0.064, 2.052, birch, 'wood');
    }
    linen(residence, s, w, bunk);
    picture(0, bunk ? 2.506 : 1.837, -1.119, 0, () => artFor(household(residence, s).at(-1), 1), 0.516, 0.631, 'bed' + s);
  });
}
function sideboard(x, z, r, c, n) {
  group(x, 0, z, r, () => {
    solid(0, 0.458, 0, 1.182, 0.916, 0.433);
    carcass(0, 0.458, 0, 1.182, 0.916, 0.433, walnut, 'wood');
    const stock = larder(n).board;
    for (let j = 0; j < 3; j++)
      drawer(
        0,
        0.176 + 0.292 * j,
        0.206,
        1.127,
        0.263,
        0.4,
        c,
        'white',
        { kind: 'drawer', title: ['Open the drawer', 'Close the drawer'], front: 0.042 },
        (w, d) => stand(stock[2 - j] ?? [], w, d, n * 7 + j),
        (px, py, pz) => {
          for (const t of sides) disc(t * 0.334, py, pz + 0.0215, 0.029, 0.043, brass);
        },
      );
    books(-0.488, 0.921, 0.036, 9);
    lamp(0.291, 0.926, 0.023, brass);
    lean(residence + ':sideboard' + Math.round(x), -0.1, 0.917, -0.17);
    // Down the back, against the skirting.
    lost(0, -0.27, 1.0, 0.04, n * 11 + 5, 2);
  });
}
function sofa(x, z, s, c) {
  group(x, 0, z, s * half, () => {
    supports(0, 0, 2.44, 0.78, 0.26);
    solid(0, 0.443, 0, 2.476, 0.448, 0.862);
    lost(0, 0.05, 2.0, 0.5, residence * 17 + Math.round(x * 13 + z * 7), 3);
    pad(0, 0.377, 0, 2.475, 0.317, 0.841, c);
    pad(0, 0.77, -0.328, 2.421, 0.76, 0.233, c, 0, -0.106);
    for (const t of sides) {
      pad(t * 1.146, 0.576, 0.018, 0.214, 0.481, 0.855, c);
      pad(t * 0.511, 0.519, 0.061, 1.03, 0.19, 0.783, c);
      pad(t * 0.754, 0.821, -0.129, 0.42, 0.41, 0.196, t === 1 ? brass : enamel, 0.16 * t, -0.221);
    }
  });
}
function stool(x, z, c) {
  supports(x, z, 0.384, 0.393, 0.417);
  solid(x, 0.471, z, 0.458, 0.093, 0.457);
  pad(x, 0.457, z, 0.448, 0.082, 0.45, c);
}
function meal(x, z, n, w = 1.23) {
  const col = homes[n][2];
  sharedMeal(n, x, z);
  worktop(x, z, w, 0.802, 0.786);
  for (const t of sides) {
    stool(x + 0.009, z + t * 0.708, col);
    rod(x, 0.797, z + t * 0.209, 0.141, 0.021, porcelain);
    rod(x + 0.219, 0.873, z + t * 0.209, 0.059, 0.165, col);
    for (const s of sides) box(x + 0.166 * s, 0.803, z + t * 0.173, 0.012, 0.01, 0.127, steel);
  }
  if (n !== 2) roller(x - 0.352, 0.787, z, 0.646, col);
  hanging(x, z, brass, 2.08);
}

// Work in progress at the window.
function project(title, c) {
  const ink2 = ink;
  switch (title) {
    case 'Canal Street model':
    case 'Our house':
    case 'Block castle': {
      const castle = title === 'Block castle';
      for (let j = -2; j <= 2; j++) {
        const h = 0.148 + 0.093 * ((j + 5) % 3),
          x = j * 0.125;
        if (castle && Math.abs(j) === 2) {
          rod(x, 0.184, 0, 0.083, 0.368, birch);
          add('twig', x, 0.448, 0, 0.195, 0.173, 0.195, scarlet);
        } else {
          box(x, h / 2, 0, 0.12, h, 0.153, castle ? birch : color());
          for (let k = 0; k < Math.floor(h / 0.07); k++)
            for (const a of sides) box(x + a * 0.03, 0.051 + k * 0.069, 0.079, 0.023, 0.036, 0.006, paper);
        }
        if (title === 'Our house')
          for (const a of sides)
            box(x + 0.034 * a, h + 0.019, 0, 0.095, 0.02, 0.18, scarlet, 'white', 0, 0, -a * 0.57);
      }
      break;
    }
    case 'Tide pool':
      box(0, 0.018, 0, 0.68, 0.036, 0.371, tea);
      for (const q of sides) box(0.327 * q, 0.212, 0, 0.018, 0.399, 0.353, ink);
      box(0, 0.406, 0, 0.669, 0.024, 0.376, ink);
      box(0, 0.203, -0.147, 0.637, 0.382, 0.013, navy);
      for (let k = 0; k < 8; k++) {
        const X = 0.069 * k - 0.244;
        round(X, 0.098, 0.084, 0.027, 0.178, 0.034, tea, 0.19 * k);
        const h = 0.122 + ((k * 7) % 3) * 0.095;
        round(X, h, 0, 0.107, 0.052, 0.043, k % 2 ? rose : brass);
        box(X - 0.054, h, 0, 0.038, 0.035, 0.016, brass, 'white', 0, 0, 0.74);
      }
      plane(0, 0.196, 0.167, 0.638, 0.376, 0xffffff, 'white', 0, 0, 0, 'vitrine');
      break;
    case 'String recital':
    case 'Opening night':
      rod(0.116, 0.054, -0.016, 0.017, 0.108, ink);
      rod(0.116, 0.012, -0.017, 0.083, 0.017, brass);
      box(0.116, 0.043, 0.014, 0.409, 0.015, 0.056, walnut);
      rod(-0.211, 0.036, 0.021, 0.014, 0.071, brass);
      box(0.119, 0.189, 0, 0.392, 0.297, 0.012, enamel, 'white', 0, -0.146);
      {
        // The first violin's part, printed, with a player's pencil in it.
        const [print, pen] = sheet('violinPart', 'form', '', {
          who: 'luis',
          pen: 'pencil',
          head: 'HAYDN — QUARTET IN D, Op. 76 No. 5|Menuetto. Violino I',
          draw: (c, w, h, writing) => {
            const rows = [
              ['D5h A4q', 'F4q A4q D5q', 'F5h.', 'E5h D5q'],
              ['C5q D5q E5q', 'A4h B4q', 'C5q E5q D5q', 'C5h.'],
              ['B4q C5q D5q', 'G4h A4q', 'B4q D5q C5q', 'D5h.'],
            ];
            if (!writing) rows.forEach((bars, i) => stave(c, 24, 130 + i * 120, 552, 10, { key: 2, time: i ? null : [3, 4], last: i === 2 }, bars));
            else {
              c.font = hand('luis', 26);
              c.fillText('p', 200, 220);
              c.fillText('breathe', 420, 340);
              c.fillText('V', 300, 120);
            }
          },
        });
        for (const [m, z] of [
          [print, 0.0066],
          [pen, 0.0069],
        ])
          plane(0.119, 0.189 - z * 0.146, z, 0.392, 0.297, 0xffffff, m, 0, -0.146, 0, 'sign');
      }
      round(-0.212, 0.133, 0.022, 0.171, 0.246, 0.086, walnut);
      round(-0.212, 0.258, 0.022, 0.138, 0.151, 0.079, walnut);
      box(-0.212, 0.373, 0.039, 0.033, 0.469, 0.033, ink);
      round(-0.212, 0.611, 0.033, 0.088, 0.11, 0.076, walnut);
      for (const q of sides) rod(-0.212 + 0.012 * q, 0.333, 0.082, 0.002, 0.49, brass);
      box(-0.073, 0.312, 0.063, 0.012, 0.647, 0.014, birch, 'white', 0, 0, 0.115);
      break;
    case 'Type specimens':
    case 'Letterpress':
    case 'Late edition':
    case 'Press pass':
    case 'Picket signs': {
      const printing = title === 'Type specimens' || title === 'Letterpress';
      if (title === 'Type specimens') {
        box(0, 0.142, -0.065, 0.671, 0.284, 0.174, walnut, 'wood');
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 5; j++) {
            const x = (j - 2) * 0.123,
              y = 0.059 + i * 0.081;
            box(x, y, 0.025, 0.116, 0.072, 0.023, birch);
            box(x, y, 0.041, 0.089, 0.039, 0.019, ink);
          }
        for (let j = -2; j <= 2; j++) box(j * 0.084, 0.037, 0.137, 0.069, 0.074, 0.07, color());
      } else if (printing) {
        box(0, 0.022, 0, 0.582, 0.043, 0.366, walnut, 'wood');
        for (let k = -3; k <= 3; k++)
          for (const q of sides) {
            box(k * 0.072, 0.083, 0.078 * q, 0.059, 0.084, 0.144, birch);
            box(k * 0.072, 0.129, 0.078 * q, 0.034 + (k % 3) * 0.009, 0.014, 0.089, ink);
          }
        for (const q of sides) rod(q * 0.271, 0.21, 0, 0.016, 0.391, steel);
        rod(0, 0.359, 0, 0.052, 0.572, ink2, 0, half);
      } else {
        for (let i = 0; i < 6; i++) {
          box(-0.06, 0.015 + i * 0.026, 0, 0.371, 0.024, 0.29, enamel, 'white', 0.039 * i);
          box(-0.06, 0.03 + i * 0.026, 0, 0.381, 0.004, 0.294, ink, 'white', 0.039 * i);
        }
        if (title === 'Picket signs') {
          rod(0.216, 0.251, -0.048, 0.012, 0.502, birch);
          box(0.202, 0.452, -0.048, 0.38, 0.201, 0.017, scarlet);
          for (let i = 0; i < 3; i++)
            box(0.202, 0.398 + i * 0.049, -0.032, 0.275 - i * 0.037, 0.018, 0.016, milkColor);
        } else {
          box(0.22, 0.101, 0.027, 0.18, 0.207, 0.026, c);
          box(0.221, 0.106, 0.048, 0.144, 0.151, 0.019, enamel);
          round(0.222, 0.127, 0.073, 0.083, 0.086, 0.033, walnut);
        }
      }
      break;
    }
    case 'Patchwork':
    case 'Swan costume': {
      for (let i = -2; i <= 2; i++) {
        const X = 0.125 * i;
        rod(X, 0.121, 0, 0.043, 0.238, color());
        for (let y of [0.011, 0.238]) rod(X, y, 0, 0.056, 0.021, birch);
      }
      if (title === 'Swan costume') {
        rod(0, 0.413, -0.104, 0.022, 0.826, ink);
        round(0, 0.559, -0.104, 0.242, 0.351, 0.153, porcelain);
        round(0, 0.768, -0.104, 0.091, 0.123, 0.089, birch);
        add('cap', 0, 0.358, -0.104, 0.42, 0.204, 0.42, enamel);
        for (const t of sides) round(t * 0.13, 0.719, -0.144, 0.065, 0.35, 0.089, enamel, -t * 0.513);
      } else {
        for (let i = -2; i <= 2; i++)
          for (let j = 0; j < 3; j++)
            box(i * 0.111, 0.072 + j * 0.109, -0.157, 0.11, 0.107, 0.021, (i + j) % 2 ? rose : tea);
        for (const a of sides) rod(a * 0.321, 0.188, -0.157, 0.012, 0.376, birch);
        rod(0, 0.379, -0.157, 0.017, 0.682, ink2, 0, half);
      }
      break;
    }
    case 'Night shift':
      for (let j = -2; j <= 2; j++) {
        const h = 0.114 + (j + 2) * 0.041;
        rod(j * 0.117, h / 2, 0, 0.053, h, j % 2 ? porcelain : walnut);
        rod(j * 0.117, h + 0.017, 0, 0.047, 0.039, scarlet);
        rod(j * 0.117, h * 0.48, 0, 0.055, 0.056, porcelain);
      }
      add('loop', -0.036, 0.02, 0.127, 0.142, 0.09, 0.103, ink, 'white', half);
      rod(0.137, 0.031, 0.141, 0.043, 0.013, steel);
      break;
    case 'Birthday cake':
      for (let i = 0; i < 3; i++) {
        rod(0, 0.062 + i * 0.116, 0, 0.216 - i * 0.049, 0.117, i === 1 ? rose : enamel);
        for (let j = 0; j < 9; j++)
          round(
            (0.193 - i * 0.049) * Math.cos(j * 0.699),
            0.117 + i * 0.116,
            (0.193 - i * 0.049) * Math.sin(j * 0.699),
            0.043,
            0.037,
            0.038,
            scarlet,
          );
      }
      for (let i = -1; i <= 1; i++) {
        rod(i * 0.06, 0.411, 0, 0.012, 0.125, rose);
        bulb(i * 0.06, 0.486, 0, 0.039);
      }
      break;
    case 'Herbarium':
      for (let j = -1; j <= 1; j++) roller(j * 0.206, 0, 0.056 * (j % 2), 0.76 + 0.156 * j, walnut);
      break;
    case 'Schooner':
    case 'Signal flags':
    case 'North Atlantic': {
      if (title === 'North Atlantic') {
        rod(0, 0.031, 0, 0.231, 0.062, brass);
        rod(0, 0.065, 0, 0.21, 0.019, navy);
        plane(0, 0.076, 0, 0.311, 0.226, enamel, 'soundings', 0, -half);
        rod(0, 0.098, 0, 0.022, 0.064, brass);
        box(0, 0.094, 0, 0.379, 0.014, 0.031, scarlet, 'white', 0.61);
      } else if (title === 'Signal flags') {
        box(0, 0.413, 0, 0.706, 0.011, 0.01, ink);
        for (const s of sides) rod(s * 0.34, 0.226, 0, 0.012, 0.452, walnut);
        for (let i = 0; i < 5; i++) {
          box(-0.264 + 0.132 * i, 0.372, 0, 0.126, 0.114, 0.019, color());
          box(-0.264 + 0.132 * i, 0.372, 0.021, 0.113, 0.026, 0.016, enamel, 'white', 0, 0, 0.43);
        }
      } else {
        round(0, 0.079, 0, 0.715, 0.158, 0.245, walnut);
        rod(0, 0.306, 0, 0.013, 0.583, ink2);
        add('foresail', 0, 0.163, 0, 0.269, 0.365, 0.012, c);
        add('foresail', 0, 0.163, 0, 0.297, 0.327, 0.012, enamel, 'white', 0, pi);
        box(0.054, 0.565, 0, 0.119, 0.054, 0.016, scarlet);
      }
      break;
    }
    case 'Contact sheet':
      box(0, 0.172, 0, 0.381, 0.334, 0.164, ink);
      box(0, 0.292, 0, 0.392, 0.067, 0.184, steel);
      disc(0, 0.153, 0.154, 0.127, 0.157, steel);
      disc(0, 0.153, 0.242, 0.107, 0.034, ink);
      disc(0, 0.153, 0.264, 0.081, 0.017, navy);
      box(-0.125, 0.285, 0.105, 0.072, 0.041, 0.024, ink);
      rod(0.111, 0.347, 0, 0.036, 0.053, steel);
      for (let i = 0; i < 2; i++) {
        rod(0.259 + i * 0.089, 0.081, 0, 0.038, 0.154, brass);
        rod(0.259 + i * 0.089, 0.167, 0, 0.041, 0.02, ink);
      }
      break;
    case 'Endgame':
      box(0, 0.022, 0, 0.488, 0.044, 0.488, walnut);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const x = (i - 3.5) * 0.058,
            z = (j - 3.5) * 0.058;
          box(x, 0.044, z, 0.058, 0.007, 0.058, (i + j) % 2 ? ink : paper);
          if ((17 * i + 13 * j) % 11 === 3 || (i === 6 && j === 4)) {
            const h = 0.056 + 0.012 * (j % 3);
            rod(x, 0.053 + h / 2, z, 0.016, h, i < 4 ? enamel : ink);
            round(x, 0.058 + h, z, 0.041, 0.039, 0.039, i < 4 ? enamel : ink);
          }
        }
      break;
    case 'Little stage':
    case 'Spotlights':
      box(0, 0.036, 0, 0.666, 0.072, 0.35, walnut, 'wood');
      box(0, 0.267, -0.127, 0.643, 0.459, 0.016, navy);
      for (const q of sides)
        for (let j = 0; j < 4; j++) rod((0.281 - j * 0.029) * q, 0.287, 0, 0.024, 0.451, scarlet);
      box(0, 0.495, 0, 0.671, 0.07, 0.102, brass);
      for (let j = -2; j <= 2; j++) bulb(j * 0.084, 0.456, 0.061, 0.043);
      for (const q of sides) {
        rod(0.095 * q, 0.182, 0.024, 0.012, 0.208, enamel, 0, q * 0.134);
        round(0.083 * q, 0.32, 0.024, 0.069, 0.078, 0.056, birch);
        add('cap', 0.095 * q, 0.204, 0.024, 0.149, 0.061, 0.149, q === 1 ? rose : porcelain);
      }
      break;
  }
}
const milkColor = 0xffe5b4;
function workshop(n, s, c, title) {
  const [x, z] = deskAt(n, s);
  group(x, 0, z, pi, () => {
    handhold('window desk', point(0, 0, 0), point(1, 0, 0), 1.494, 0.793, 0.799, false, 0.239);
    worktop(0, 0, 1.494, 0.793, 0.799);
    if (
      [
        'Swan costume',
        'Little stage',
        'String recital',
        'Herbarium',
        'Endgame',
        'Press pass',
        'Schooner',
        'Our house',
        'Picket signs',
      ].includes(title)
    ) {
      box(-0.012, 0.811, -0.013, 0.695, 0.018, 0.488, tea);
      plane(-0.063, 0.824, -0.004, 0.302, 0.427, 0xffffff, sketch(title, c), 0.114, -half);
      for (let j = 0; j < 4; j++)
        rod(0.094 + j * 0.025, 0.836, 0.036, 0.008, 0.277, j % 2 ? birch : c, half, 0.23);
      pad(0.131, 0.847, -0.179, 0.081, 0.041, 0.042, porcelain);
      rod(-0.281, 0.883, -0.142, 0.067, 0.148, c);
      for (let i = 0; i < 5; i++)
        rod(
          -0.282 + i * 0.014,
          0.957,
          -0.153 + 0.014 * i,
          0.006,
          0.278,
          i % 2 ? birch : brass,
          0,
          0.118 * i - 0.22,
        );
    } else group(0, 0.803, -0.023, 0, () => project(title, c));
    if (n % 4 === 0) {
      books(-0.654, 0.803, -0.126, 4);
      roller(0.572, 0.803, -0.137, 0.717, rose);
    } else if (n % 4 === 1) {
      lamp(0.554, 0.803, -0.147, brass);
      rod(-0.526, 0.869, -0.162, 0.056, 0.132, enamel);
    } else if (n % 4 === 2) {
      for (let j = 0; j < 5; j++)
        box(-0.501, 0.823 + j * 0.037, -0.152, 0.241, 0.036, 0.164, color(), 'white', j * 0.064);
      lamp(0.573, 0.801, -0.114, c);
    } else {
      lamp(-0.542, 0.801, -0.114, c);
      books(0.421, 0.803, -0.153, 4);
    }
    caseDesk(n, s);
    const residents = household(n, s);
    residents.forEach((key, j) =>
      group(j ? 0.514 : -0.526, 0.802, 0.155, j ? 0.16 : -0.081, () => keepsake(key, 0, 0, 0), 0.87),
    );
    if (
      !riverMail(n, s) &&
      !dayMail(n, s) &&
      !proofMail(n, s) &&
      !nightMail(n, s) &&
      residents.length === 1 &&
      ![1, 4, 11].includes(n)
    )
      for (let i = 0; i < 3; i++)
        plane(
          0.437 - i * 0.046,
          0.804 + 0.002 * i,
          0.209,
          0.153,
          0.201,
          enamel,
          sketch(title, c),
          0.19 * i,
          -half,
        );
  });
  stool(x + 0.373 * s, z - 0.864, c);
}

// A closet is a rack of clothes, hangers and storage boxes with a clear front.
function coatRack(x, z, rot, c, w = 1.35) {
  group(x, 0, z, rot, () => {
    for (const a of sides) wall(a * w * 0.5, 1.038, 0, 0.055, 2.076, 0.404, birch, 'wood');
    box(0, 2.051, 0, w, 0.059, 0.434, birch, 'wood');
    rod(0, 1.807, 0, 0.013, w, brass, 0, half);
    for (let j = 0; j < 6; j++) {
      const X = -w * 0.406 + j * 0.16 * w,
        h = 0.654 + random() * 0.465;
      rod(X, 1.749, 0, 0.008, 0.137, steel);
      box(X, 1.696, 0, 0.049, 0.047, 0.375, walnut);
      pad(X, 1.682 - h * 0.5, 0, 0.093, h, 0.331, j % 3 === 0 ? c : color());
      pad(X, 1.442, 0.123, 0.128, 0.434, 0.129, c, 0, -0.234);
    }
    for (let j = 0; j < 2; j++) {
      const X = (j - 0.5) * 0.404;
      wall(X, 0.122, 0, 0.398, 0.244, 0.379, color());
      box(X, 0.222, 0, 0.404, 0.035, 0.391, birch);
      box(X, 0.139, 0.193, 0.128, 0.054, 0.009, enamel);
    }
  });
}
function archive(x, z, r, n, title) {
  group(x, 0, z, r, () => {
    const c = homes[n][2];
    wall(0, 0.761, -0.149, 1.884, 1.522, 0.052, walnut, 'wood');
    solid(0, 0.789, 0, 1.89, 1.579, 0.336);
    for (const t of [-0.94, 0, 0.94]) box(t, 0.787, 0, 0.051, 1.574, 0.362, walnut, 'wood');
    for (let j = 0; j < 5; j++) {
      const y = 0.044 + j * 0.382;
      box(0, y, 0, 1.94, 0.044, 0.383, birch, 'wood');
      if (j === 4) break;
      for (const a of sides) {
        const X = a * 0.47;
        if ((j + n + (a > 0 ? 2 : 0)) % 3 === 0) {
          for (let k = 0; k < 4; k++) {
            box(X, y + 0.055 + k * 0.064, 0, 0.422, 0.061, 0.261, color(), 'white', 0.092 * k);
            box(X, y + 0.055 + k * 0.064, 0, 0.409, 0.041, 0.269, enamel, 'white', 0.092 * k);
          }
        } else books(X - 0.367, y + 0.024, 0.029, 7 + Math.floor(random() * 6));
      }
    }
    for (const t of sides) box(-0.249 + t * 0.27, 1.801, -0.139, 0.033, 0.421, 0.046, walnut, 'wood');
    picture(-0.249, 2.073, -0.103, 0, sketch(title, c), 0.723, 0.881);
    roller(0.611, 1.604, 0.012, 0.924, c);
  });
}
function upright(x, z, r, c) {
  group(x, 0, z, r, () => {
    wall(0, 0.65, 0, 1.697, 1.299, 0.517, walnut, 'wood');
    box(0, 0.798, 0.344, 1.794, 0.08, 0.334, ink);
    for (let j = 0; j < 36; j++) {
      const X = -0.797 + 0.045 * j;
      box(X, 0.864, 0.384, 0.042, 0.041, 0.216, enamel);
      if (![2, 6].includes(j % 7)) box(X + 0.022, 0.902, 0.342, 0.017, 0.035, 0.097, ink);
    }
    box(0, 1.323, 0, 1.811, 0.071, 0.591, walnut, 'wood');
    lamp(-0.607, 1.357, 0, c);
    for (let i = 0; i < 3; i++) box(i * 0.101 - 0.101, 0.061, 0.292, 0.044, 0.035, 0.144, brass);
    stool(0, 0.871, c);
  });
}
function studio(n, s) {
  const [, , , , t, , u] = homes[n],
    title = s < 0 ? t : u;
  const c = s < 0 ? homes[n][2] : [navy, scarlet, tea, rose][Math.floor(n / 2) % 4];
  bath(s, c);

  group(0.426 * s, 0, -4.57, s * half, () => kitchen(3.016, c, n + s, s));
  workshop(n, s, c, title);
  halls(n, s);
  bed(s * 3.633, -1.632, s, 1.283, c, n + (s > 0 ? 1 : 0));
  runner(s * 2.611, -3.804, 2.683, 2.222, n + (s > 0 ? 3 : 0));
  if (n !== 11) picture(s * 4.801, 1.895, -3.625, -s * half, () => artFor(household(n, s)[0]), 0.814, 1.036, 'studio' + s);
  coatRack(s * 4.491, -4.651, -s * half, c, 1.105);
  if (n === 1 && s === -1) {
    upright(-4.402, -3.092, half, c);
  } else {
    sideboard(s * 4.516, -3.149, -s * half, c, n);
    worktop(s * 2.736, -3.657, 1.042, 0.664, 0.701);
    stool(s * 2.695, -4.331, c);
    if (n !== 1) roller(s * 2.414, 0.708, -3.656, 0.623, rose);
    if (n !== 1) rod(s * 2.948, 0.721, -3.637, 0.137, 0.025, porcelain);
  }
  hanging(s * 2.46, -3.29, c);
}
function twoBedrooms(id, n) {
  const [plan, , c, , lt, , rt] = homes[n],
    d = frontDepth(id);
  const split = id === 1 ? 0.307 : id === 3 ? -0.39 : id === 5 ? 0.236 : 0;
  partition(split, -d / 2, half, d, 0xd6c4a9);
  for (const s of sides) {
    const edge = s * 4.884,
      len = Math.abs(edge - split),
      center = (edge + split) / 2;
    partition(center, -d, 0, len, plan === twins ? 0xc9ae8b : 0xe6d7be, 1.296 * s - center);
    const hue = s === 1 ? [rose, navy, tea, scarlet][id % 4] : c;
    const title = s === 1 ? rt : lt;
    workshop(n, s, hue, title);
    bed(
      3.632 * s,
      plan === twins ? -1.601 : -1.416,
      s,
      plan === twins && s < 0 ? 1.584 : 1.146,
      hue,
      n + id + (s > 0 ? 1 : 0),
      n === 2 && s > 0,
    );
    runner(1.854 * s, -2.674, 1.875, 1.263, n + (s > 0 ? 3 : 0));
    if ((id + (s > 0 ? 1 : 0)) % 2 === 0) sideboard(3.221 * s, -d + 0.332, 0, hue, n);
    else coatRack(3.499 * s, -d + 0.341, 0, hue);
    picture(split + s * 0.088, 1.728, -2.028, s * half, () => artFor(household(n, s)[0]), 0.927, 1.17, 'room' + s);
    hanging(2.458 * s, -2.314, hue);
  }
  // Pinboard on the hall side belongs to both bedrooms.
  group(0, 0, -d - 0.099, pi, () => {
    if (id === 7) {
      box(0, 1.528, 0, 1.124, 2.31, 0.057, walnut, 'wood');
      mirror(0, 1.528, 0.056, 0, 1.033, 2.208);
      for (const q of sides) for (let k = 0; k < 6; k++) bulb(q * 0.543, 0.621 + k * 0.381, 0.093, 0.063);
      return;
    }
    if (id === 1) {
      for (let i = 0; i < 3; i++)
        picture(i % 2 === 0 ? -0.143 : 0.144, 0.974 + i * 0.61, 0.015, 0, 'print' + i, 0.391, 0.477);
      for (let k = 0; k < 11; k++)
        box(0.529, 0.783 + 0.083 * k, 0.01, 0.095, 0.015, 0.023, k % 2 ? rose : navy);
      return;
    }
    if (id === 3) {
      disc(0, 1.589, 0.051, 0.554, 0.115, brass);
      disc(0, 1.589, 0.121, 0.477, 0.04, navy);
      for (let j = 0; j < 12; j++)
        disc(
          0.518 * Math.cos((j * pi) / 6),
          1.589 + 0.518 * Math.sin((j * pi) / 6),
          0.114,
          0.018,
          0.026,
          ink,
        );
      group(0, 1.301, 0.147, 0, () => project('Schooner', tea));
      box(0, 1.296, 0.105, 0.757, 0.038, 0.263, walnut, 'wood');
      return;
    }
    if (id === 5) {
      for (let j = -1; j <= 1; j++) {
        box(0, 1.398 + j * 0.37, 0, 1.118, 0.176, 0.061, walnut, 'wood');
        for (let i = -1; i <= 1; i++)
          plane(
            i * 0.34,
            1.491 + j * 0.37,
            0.041,
            0.236,
            0.303,
            paper,
            artFor(upper[n][(i + 1) % upper[n].length], j + 1),
            0,
            0,
            0.061 * i,
          );
      }
      return;
    }
    box(0, 1.622, 0, 1.193, 0.814, 0.044, walnut, 'wood');
    box(0, 1.622, 0.024, 1.115, 0.73, 0.016, 0xb88352);
    for (let j = 0; j < 6; j++) {
      const x = ((j % 3) - 1) * 0.34,
        y = 1.439 + (j > 2 ? 0.334 : 0);
      const map = j < 2 ? sketch(j === 0 ? lt : rt, c) : 'print' + ((j + n) % 8);
      plane(x, y, 0.041, 0.215, 0.274, enamel, map, 0, 0, 0.119 * Math.cos(j));
      disc(x, y + 0.119, 0.048, 0.012, 0.021, j % 2 ? tea : scarlet);
    }
    box(0, 0.786, 0.166, 0.881, 0.044, 0.214, birch, 'wood');
    roller(0.276, 0.812, 0.142, 0.438, c);
    books(-0.337, 0.816, 0.146, 6);
  });
  pantry(n);
  diningWall(n, d);
  meal(-2.267, -5.592, n);
  if (id === 7) {
    // Portable dance barre and long studio mirror.
    box(3.611, 1.433, -5.324, 2.031, 1.732, 0.035, brass);
    mirror(3.611, 1.433, -5.273, 0, 1.972, 1.662);
    rod(3.603, 1.072, -5.081, 0.034, 2.124, birch, 0, half);
    for (const a of sides) rod(3.603 + a * 0.976, 0.534, -5.081, 0.019, 1.069, ink);
  } else if (id === 1) {
    sideboard(3.638, -5.091, 0, c, n);
    for (let i = 0; i < 4; i++)
      picture(2.957 + i * 0.463, 1.918 + (i % 2) * 0.203, -5.328, 0, () => artFor(upper[n][i]), 0.367, 0.467, 'dining' + i);
  } else {
    archive(3.655, -5.111, 0, n, rt);
  }
  roller(-4.299, 0, -4.513, 1.31, walnut);
}
function gallery(n, c, title) {
  // The enclosed one-bedroom homes share a central plumbing core. The
  // lofts trade the extra room for space to work by the street windows.
  if (homes[n][0] === loft) {
    feature(n, c);
    if (n !== 15) workshop(n, 1, c, title);
    penthouse(n, c, title);
    return;
  }
  {
    partition(-1.323, -2.225, half, 4.45, 0xe7ccb2, 0.965);
    partition(-3.085, -4.45, 0, 3.533, 0xe7ccb2);
    sideboard(-3.174, -3.944, 0, c, n);
    picture(-3.182, 1.875, -4.351, 0, () => artFor(upper[n][0]), 0.917, 1.174, 'bedroom');
    for (let j = 0; j < 3; j++) {
      const x = -4.103 + j * 0.957;
      picture(
        x,
        1.704 + (j % 2) * 0.241,
        -4.541,
        pi,
        () => (j % 2 ? sketch(title, c) : artFor(upper[n][0], j)),
        0.678,
        0.847,
        'hall' + j,
      );
    }
  }
  bed(-3.652, -1.684, -1, 1.734, c, n);
  hanging(-2.617, -2.103, c);
  runner(-3.173, -2.805, 1.866, 0.946, n + 3);
  if (n === 12) {
    pedestal(-2.51, -5.812, 0.713, 0.548, walnut);
    for (let a of sides) stool(-2.51 + a * 0.809, -5.812, c);
  } else group(-2.846, 0, -5.809, half, () => meal(0, 0, n, 1.087));
  workshop(n, 1, c, title);
  if (n === 8) {
    group(2.101, 0, -4.772, half, () => sofa(0, 0, -1, c));
    floorcloth(2.157, -3.309, 3.383, 2.993, 'jute', 0xf7c799, 0.061);
  } else if (n === 12) {
    for (let a of sides) club(2.183 + a * 1.454, -3.5, -a * half, a > 0 ? 0x7e3028 : c);
    floorcloth(2.161, -3.518, 3.866, 2.123, 'tartan', 0xd8f3d1);
  } else {
    sofa(4.219, -2.716, -1, c);
    runner(2.331, -3.282, 2.872, 3.041, n);
  }
  handhold(
    'coffee table',
    point(2.177, 0, -3.536),
    point(3.177, 0, -3.536),
    1.731,
    0.823,
    0.468,
    false,
    n === 12 ? 0.515 : -0.195,
  );
  worktop(2.177, -3.536, 1.731, 0.823, 0.468);
  if (n === 8) firstRecital();
  else if (n === 3) parkTea();
  else if (n === 12) group(2.161, 0.471, -3.524, 0.176, () => project(title, c), 1.391);
  else {
    for (let i = 0; i < 3; i++)
      plane(
        1.683 + i * 0.083,
        0.476 + i * 0.003,
        -3.554,
        0.328,
        0.42,
        enamel,
        'print' + ((n + i) % 8),
        i * 0.264,
        -half,
      );
    roller(2.648, 0.471, -3.621, 0.756, walnut);
    rod(2.327, 0.543, -3.324, 0.068, 0.141, enamel);
  }
  if (n !== 8)
    for (let i = 0; i < 3; i++)
      picture(
        4.808,
        1.812,
        -1.751 - 0.908 * i,
        -half,
        () =>
          i === 1
            ? sketch(title, c)
            : artFor(upper[n][i === 0 ? 0 : upper[n].length - 1], i === 2 && upper[n].length === 1 ? 2 : 0),
        0.711,
        0.951,
        'east' + i,
      );
  hanging(2.345, -3.297, brass);
  if (n === 8) upright(-0.83, -1.537, half, c);
  else if (n === 3) tv();
  else if (n !== 12) archive(-1.004, -1.646, half, n, title);
  if (n !== 8) sideboard(1.375, -7.492, 0, c, n);
  feature(n, c);
}
export function suites(id, level) {
  const n = id * 2 + level - 1,
    [plan, , c, , title] = homes[n];
  residence = n;
  seed = 89597 + n * 992;
  assets();
  if (plan === studios) {
    // Hal and Mel enter through facing doors in an inset lobby. The other
    // two studio pairs each have a private door off the main gallery.
    const length = id === 5 ? 6.4 : 7.94;
    partition(0, -length / 2, half, length, 0xe2d3b9);
    for (const s of sides) studio(n, s);
    return;
  }
  bath(1, c);
  const kitchenAngle = n === 7 || n === 13;
  group(kitchenAngle ? -4.381 : -2.771, 0, kitchenAngle ? -5.889 : -7.424, kitchenAngle ? half : 0, () =>
    kitchen(3.491, c, n),
  );
  if (plan === shared || plan === twins) twoBedrooms(id, n);
  else gallery(n, c, title);
  if (id === 3 && plan === twins) {
    picture(1.373, 2.492, -7.791, 0, 'print' + ((n + 2) % 8), 0.443, 0.565);
    coatRack(1.369, -7.458, 0, c, 1.187);
  }
  hanging(0.027, -6.261, c, 2.513);
}

// Windows, ceilings and light are part of the work space in the lofts.
function feature(n, c) {
  switch (n) {
    case 3: {
      // Mrs Park's design wall is a half-finished "flying geese" quilt.
      if (!textures.geese)
        canvas('geese', 448, 352, (g, w, h) => {
          for (let i = 0; i < 7; i++)
            for (let j = 0; j < 11; j++) {
              g.fillStyle = (i + j) % 3 ? '#f0d7ad' : '#435943';
              g.fillRect(i * 64, j * 32, 64, 32);
              g.fillStyle = ['#831f2a', '#dfa749', '#c45738', '#344d50'][(i * 3 + j) % 4];
              g.beginPath();
              g.moveTo(i * 64, j * 32 + 32);
              g.lineTo(i * 64 + 32, j * 32);
              g.lineTo(i * 64 + 64, j * 32 + 32);
              g.fill();
            }
          g.fillStyle = '#22222233';
          for (let i = 0; i < w; i += 3) g.fillRect(i, 0, 1, h);
        });
      plane(3.67, 1.621, -5.321, 1.964, 1.586, enamel, 'geese');
      rod(3.665, 2.43, -5.318, 0.027, 2.131, walnut, 0, half);
      break;
    }
    case 7:
      // Tacks, compass rose and courses between deep-water soundings.
      if (!textures.soundings)
        canvas('soundings', 552, 374, (g, w, h) => {
          g.fillStyle = '#deca9b';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#58504095';
          for (let i = 0; i < 24; i++) g.strokeRect(12 + i * 22, 12, 22, 349);
          g.fillStyle = '#324c54';
          g.font = '13px Georgia';
          for (let i = 0; i < 22; i++)
            for (let j = 0; j < 12; j++)
              if ((j * i) % 4 === 0) g.fillText(String(11 + i * 4 + (j % 7)), 16 + i * 22, 42 + j * 27);
          g.translate(277, 189);
          for (let j = 0; j < 16; j++) {
            g.beginPath();
            g.moveTo(0, -(j % 2 ? 79 : 149));
            g.lineTo(-13, 0);
            g.lineTo(0, 0);
            g.fill();
            g.beginPath();
            g.moveTo(0, -(j % 2 ? 79 : 149));
            g.lineTo(13, 0);
            g.lineTo(0, 0);
            g.stroke();
            g.rotate(pi / 8);
          }
        });
      picture(3.688, 1.679, -5.327, 0, 'soundings', 1.938, 1.276);
      group(1.773, 0.968, -7.49, 0, () => project('Schooner', c), 0.589);
      for (let i = 0; i < 8; i++) {
        const X = -3.88 + i * 1.063;
        box(X, 2.679, -3.064, 0.919, 0.606, 0.018, color());
        box(X, 2.679, -3.043, 0.768, 0.088, 0.018, enamel, 'white', 0, 0, 0.47);
      }
      rod(0, 2.987, -3.064, 0.024, 9.734, walnut, 0, half);
      break;
    case 8:
      duet();
      // Acoustic strips and a wall of gold records above the piano.
      for (let i = 0; i < 9; i++)
        box(2.635 + i * 0.251, 1.481, -5.325, 0.161, 2.799, 0.056, i % 2 ? birch : walnut, 'wood');
      for (let k = -1; k <= 1; k++) {
        const X = 3.693 + k * 0.683;
        box(X, 1.63, -5.279, 0.575, 0.68, 0.059, ink);
        disc(X, 1.681, -5.209, 0.246, 0.052, brass);
        disc(X, 1.681, -5.164, 0.074, 0.04, ink);
        box(X, 1.352, -5.212, 0.194, 0.043, 0.028, enamel);
      }
      break;
    case 9:
      coatRack(3.576, -5.026, 0, c, 1.939);
      celeste();
      break;
    case 12:
      // Tournament wall, with the last move still marked by a brass disk.
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const X = 2.953 + i * 0.22,
            y = 0.834 + j * 0.22;
          box(X, y, -5.341, 0.22, 0.22, 0.022, (i + j) % 2 ? paper : c);
          if ((i * 43 + j * 7) % 11 === 1 || (i === 5 && j === 3))
            disc(X, y, -5.301, 0.074, 0.046, i === 5 ? brass : i > 4 ? ink : enamel);
        }
      break;
    case 13:
      // A darkroom drying line, chemistry bottles and a red safelight.
      worktop(3.671, -4.936, 1.94, 0.661, 0.901);
      for (let j = 0; j < 3; j++) {
        const X = 3.162 + j * 0.517;
        box(X, 0.933, -4.896, 0.411, 0.062, 0.381, ink);
        photograph([7, 4, 8][j], X, 0.968, -4.891, 0.279, 0.09 * j, -half);
      }
      for (let j = 0; j < 2; j++) {
        const y = 2.411 - j * 0.559;
        rod(3.568, y, -5.092, 0.011, 2.21, ink, 0, half);
        for (let k = 0; k < 5; k++) {
          const X = 2.784 + 0.397 * k;
          photograph(
            [7, 10, 14, 11, 15, 8, 9, 5, 12, 4][k + j * 5],
            X,
            y - 0.181,
            -5.08,
            0.352,
            0,
            0,
            0.045 * Math.cos(k),
          );
          box(X, y, -5.059, 0.026, 0.092, 0.031, birch);
        }
      }
      add('bead', 3.766, 2.688, -4.883, 0.293, 0.211, 0.243, 0xff320e, 'white', 0, 0, 0, 'glow');
      rod(3.766, 2.863, -4.883, 0.023, 0.271, ink);
      break;
    case 15:
      // A brass refractor points above the opposite roofs, on a survey tripod.
      group(0.854, 0, -1.923, 0.174, refractor);
      if (!textures.skywheel)
        canvas('skywheel', 520, 396, (g, w, h) => {
          g.fillStyle = '#18253a';
          g.fillRect(0, 0, w, h);
          g.translate(260, 198);
          g.strokeStyle = '#e5ca7d69';
          g.fillStyle = '#fff3ba';
          for (let i = 0; i < 6; i++) {
            g.beginPath();
            g.arc(0, 0, 31 + 31 * i, 0, 2 * pi);
            g.stroke();
          }
          for (let j = 0; j < 24; j++) {
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(0, 186);
            g.stroke();
            g.rotate(pi / 12);
          }
          for (let i = 0; i < 539; i++) {
            const r = random() * 181,
              t = random() * pi * 2;
            g.beginPath();
            g.arc(r * Math.cos(t), r * Math.sin(t), random() * 1.644, 0, pi * 2);
            g.fill();
          }
        });
      picture(3.638, 1.579, -5.317, 0, 'skywheel', 1.107, 0.862);
      break;
  }
}

// The light in each penthouse belongs to a different activity. Fern's
// long planting bench, Vera's nav station and Asha's telescope leave very
// different walking paths between the same fixed windows and service core.
function floorcloth(x, z, w, d, style, tint, angle = 0) {
  const key = 'cloth' + style;
  if (!textures[key])
    canvas(key, 512, 512, (g, W) => {
      if (style === 'jute') {
        g.translate(256, 256);
        for (let j = 254; j > 0; j--) {
          g.beginPath();
          g.arc(0, 0, j, 0, pi * 2);
          g.lineWidth = 1.5;
          g.strokeStyle = j % 41 < 4 ? '#795236' : j % 3 === 0 ? '#f9deb1' : '#c79d66';
          g.stroke();
        }
        for (let j = 0; j < 172; j++) {
          g.fillStyle = '#75543255';
          g.fillRect(0, 70, 1, 184);
          g.rotate(pi / 86);
        }
      } else {
        g.fillStyle = '#fff0d2';
        g.fillRect(0, 0, W, W);
        for (let k = 0; k < 32; k++) {
          g.fillStyle = style === 'deck' ? '#2a4b65' : '#8b4139';
          g.fillRect(k * 16, 4, k % 4 === 0 ? 13 : 6, 504);
          if (style === 'tartan') {
            g.fillStyle = '#15192977';
            g.fillRect(0, k * 16, W, 8);
          }
        }
        for (let k = 0; k < 512; k += 2) {
          g.fillStyle = '#fefbd537';
          g.fillRect(0, k, W, 1);
        }
      }
    });
  plane(x, 0.005, z, w, d, tint, key, angle, -half);
}
function club(x, z, rot, c) {
  group(x, 0, z, rot, () => {
    solid(0, 0.531, 0, 0.946, 0.936, 0.824);
    supports(0, 0, 0.762, 0.734, 0.274);
    pad(0, 0.37, 0, 0.954, 0.311, 0.842, c);
    pad(0, 0.736, -0.344, 0.894, 0.792, 0.252, c, 0, -0.164);
    for (const t of sides) pad(t * 0.434, 0.602, 0, 0.174, 0.321, 0.796, c);
    pad(0.096, 0.702, -0.113, 0.461, 0.402, 0.197, brass, 0.17, -0.183);
  });
}
function pedestal(x, z, h, r, c) {
  rod(x, 0.028, z, r * 0.714, 0.056, c);
  rod(x, h * 0.5, z, 0.053, h - 0.063, brass);
  rod(x, h - 0.033, z, r, 0.066, c);
  solid(x, h - 0.033, z, r * 1.74, 0.066, r * 1.74);
  solid(x, h * 0.5, z, 0.112, h, 0.112);
}
function penthouse(n, c, title) {
  switch (n) {
    case 5:
      conservatory(c);
      break;
    case 7:
      // Sail berth, chart cabinet and a block of settees abaft the flags.
      bed(3.646, -4.219, 1, 1.438, c, n);
      box(4.201, 2.611, -4.223, 1.16, 0.071, 1.698, birch, 'wood');
      for (let i = 0; i < 6; i++) box(4.162, 2.703, -4.898 + i * 0.264, 1.03, 0.139, 0.171, color());
      for (const a of sides) rod(3.667, 2.81, -4.223 + a * 0.747, 0.019, 0.388, brass);
      sideboard(1.38, -7.458, 0, c, n);
      coatRack(-4.469, -2.948, half, c, 1.395);
      group(3.264, 0, -1.031, half, () => sofa(0, 0, -1, c));
      floorcloth(2.933, -2.134, 3.415, 2.568, 'deck', 0xe9f4ef);
      // Planked salon bench facing the nautical chart.
      worktop(2.876, -2.307, 1.562, 0.886, 0.649);
      group(2.773, 0.654, -2.293, -0.321, () => project('Schooner', c));
      meal(-2.291, -5.803, n);
      archive(-2.404, -7.565, 0, n, title);
      hanging(2.473, -2.001, brass);
      break;
    case 9:
      bed(-3.621, -1.451, -1, 1.452, c, n);
      // Hinged, fabric-covered privacy screen.
      for (let j = 0; j < 5; j++)
        group(-4.367 + j * 0.533, 0, -2.871, j % 2 ? 0.47 : -0.47, () => {
          wall(0, 1.09, 0, 0.586, 2.157, 0.052, walnut, 'wood');
          for (const t of sides) box(0, 1.095, t * 0.029, 0.509, 1.972, 0.014, j % 2 ? rose : c, 'pinetwill');
        });
      floorcloth(2.718, -3.326, 3.227, 2.266, 'tartan', 0xeab990, 0.068);
      // Cutting table with a roll of satin and a row of swatches.
      handhold(
        'cutting table',
        point(2.744, 0, -3.473),
        point(3.744, 0, -3.473),
        2.097,
        1.052,
        0.914,
        false,
        0.566,
      );
      worktop(2.744, -3.473, 2.097, 1.052, 0.914);
      for (let i = 0; i < 6; i++)
        box(4.764, 1.61, -4.19 + 0.436 * i, 0.041, 1.762, 0.424, color(), 'pinetwill');
      club(-3.927, -4.017, 1.143, rose);
      group(-2.82, 0, -5.648, half, () => meal(0, 0, n));
      hanging(2.64, -3.427, rose);
      break;
    case 13:
      // The darkroom entrance is sheltered from the street by a display wall.
      partition(3.525, -2.931, 0, 2.706, 0x4b4041);
      partition(2.18, -4.168, half, 2.484, 0x4b4041, 0.36);
      for (let j = 0; j < 4; j++)
        picture(2.685 + j * 0.572, 1.673, -2.841, 0, artFor(upper[n][0], j), 0.452, 0.625);
      floorcloth(-0.035, -3.894, 2.981, 1.486, 'deck', 0xafa4c2, 0.029);
      for (let i = 0; i < 3; i++) {
        picture(2.087, 1.644, -3.173 - 0.221 * i, -half, artFor(upper[n][0], i + 3), 0.169, 0.257);
      }
      bed(-3.679, -1.801, -1, 1.643, 0xa58d78, n);
      partition(-3.713, -3.564, 0, 2.343, 0x9b8574);
      picture(-3.742, 1.653, -3.662, pi, artFor(upper[n][0]), 1.262, 1.025);
      coatRack(-2.116, -1.792, half, c);
      club(4.122, -1.229, -2.169, 0xac5c3c);
      pedestal(2.996, -1.427, 0.512, 0.298, walnut);
      rod(2.996, 0.573, -1.427, 0.067, 0.12, ink);
      group(-2.634, 0, -5.944, half, () => meal(0, 0, n));
      sideboard(-2.459, -7.49, 0, ink, n);
      // Suspended gallery rail and individual spots aimed toward the prints.
      box(3.591, 2.919, -1.851, 2.381, 0.071, 0.056, ink);
      for (let i = 0; i < 4; i++) {
        const x = 2.721 + 0.569 * i;
        rod(x, 2.785, -1.862, 0.059, 0.214, ink, 0.547);
        bulb(x, 2.678, -1.927, 0.073);
      }
      break;
    case 15:
      bed(3.644, -3.911, 1, 1.407, 0x39597b, n);
      partition(3.789, -2.697, 0, 2.183, 0x3c4649);
      for (let j = 0; j < 5; j++) box(2.931 + j * 0.429, 1.409, -2.624, 0.016, 2.802, 0.023, brass);
      friday(c);
      group(3.409, 0, -2.051, -half, () => sofa(0, 0, -1, c));
      archive(-4.56, -4.109, half, n, title);

      // Separate counter seating leaves the telescope sight line clear.
      handhold('breakfast counter', point(-2.388, 0, -5.719), point(-1.388, 0, -5.719), 1.932, 0.688, 0.899);
      worktop(-2.388, -5.719, 1.932, 0.688, 0.899);
      for (let s of sides) {
        stool(-2.334 + s * 0.484, -5.102, c);
      }
      supper();
      hanging(-2.283, -5.706, brass);
      coatRack(1.437, -7.406, 0, c);
      // Daylight from the ribbed glass over the reading chair.
      break;
  }
}
function refractor() {
  // Twin rails telescope down into each leg. The finder and main tube are
  // coaxial with the same tilted frame. Caps and eyepieces are recessed.
  for (let j = 0; j < 3; j++)
    group(0, 0, 0, (j * 2 * pi) / 3, () => {
      gouge();
      rod(0.431, 0.213, 0, 0.023, 0.45, brass, 0, 0.336);
      for (const t of sides) rod(0.217, 0.858, 0.024 * t, 0.023, 1.184, walnut, 0, 0.336);
      for (const h of [0.358, 1.187])
        box((1.451 - h) * 0.35, h, 0, 0.083, 0.063, 0.099, brass, 'white', 0, 0, 0.336);
      rod(0.127, 0.797, 0, 0.013, 0.291, brass, 0, half);
    });
  rod(0, 1.457, 0, 0.143, 0.067, ink);
  rod(0, 1.506, 0, 0.115, 0.069, brass);
  rod(0, 1.552, 0, 0.073, 0.119, ink);
  rod(0.022, 1.562, 0, 0.043, 0.461, brass, 0, half);
  rod(-0.209, 1.562, 0, 0.081, 0.037, ink, 0, half);
  const tilt = 0.308;
  function tube(t, r, len, color, offset = 0) {
    rod(0, 1.695 + Math.sin(tilt) * t + offset, Math.cos(tilt) * t, r, len, color, half - tilt);
  }
  tube(0, 0.104, 1.316, 0xc88c42);
  tube(0.661, 0.124, 0.192, ink);
  tube(0.755, 0.122, 0.029, brass);
  tube(0.773, 0.104, 0.009, 0x17374b);
  tube(0.774, 0.09, 0.012, 0x316276);
  tube(-0.603, 0.116, 0.174, ink);
  for (const t of [-0.668, -0.565, -0.25, -0.165, 0.21, 0.266, 0.573, 0.712]) tube(t, 0.116, 0.018, brass);
  tube(-0.741, 0.054, 0.181, brass);
  tube(-0.859, 0.041, 0.141, ink);
  tube(-0.919, 0.057, 0.038, brass);
  tube(-0.941, 0.044, 0.011, 0x153041);
  tube(-0.947, 0.026, 0.006, 0x459494);
  tube(-0.302, 0.028, 0.439, ink, 0.179);
  tube(-0.106, 0.041, 0.091, brass, 0.179);
  tube(-0.547, 0.022, 0.067, brass, 0.179);
  for (let j of [-0.417, -0.181]) rod(0, 1.834 + Math.sin(tilt) * j, Math.cos(tilt) * j, 0.014, 0.106, brass);
  solid(0, 1.221, 0, 0.331, 0.681, 0.35);
}

function conservatory(c) {
  bed(3.662, -3.877, 1, 1.481, 0x669772, 5);
  // A low cane divider and black iron trellis shade Fern's bed.
  box(3.59, 0.608, -2.684, 2.412, 1.192, 0.057, walnut, 'pinetwill');
  solid(3.59, 0.61, -2.684, 2.374, 1.22, 0.061);
  for (let x = 2.441; x < 4.8; x += 0.39) box(x, 1.482, -2.684, 0.024, 2.962, 0.023, tea);
  for (let j = 0; j < 5; j++) box(3.59, 1.253 + j * 0.386, -2.684, 2.413, 0.031, 0.027, tea);
  sideboard(-0.147, -7.482, 0, c, 5);
  floorcloth(-2.556, -4.785, 3.447, 3.122, 'jute', 0xffefc4);
  pedestal(-2.482, -4.914, 0.781, 0.546, enamel);
  for (let a of sides) club(-2.49 + a * 1.187, -4.722, -a * 1.659, a === 1 ? tea : 0xb27641);
  hanging(-2.432, -4.849, walnut);
  rod(-2.742, 0.833, -4.69, 0.057, 0.106, walnut);
  const foliage = [0x3d6c41, 0x69984d, 0x3a724e, 0x899c41, 0x3c8854, 0x98a341];
  const potColors = [0xbe5835, 0x4f7e73, 0x324d57, 0xe5d6af, 0xb87342];
  function tendril(x, y, z, h) {
    for (let j = 0; j < 9; j++) {
      const t = j / 9;
      const dx = x + 0.042 * Math.sin(5 * t),
        Y = y - h * t;
      box(dx, Y - h * 0.058, z, 0.007, h * 0.124, 0.007, tea, 'white', 0, 0, (0.206 / h) * Math.cos(t * 5));
      const k = j % 2 ? 1 : -1;
      add(
        'blade',
        dx + 0.041 * k,
        Y - 0.027,
        z,
        0.115,
        0.159,
        0.081,
        foliage[j % 5],
        'white',
        pi,
        k * 0.29,
        k * 0.701,
      );
    }
  }
  function flower(x, y, z, col) {
    rod(x, y + 0.163, z, 0.004, 0.326, tea);
    for (let j = 0; j < 7; j++) {
      const k = (pi * j * 2) / 7;
      add(
        'blade',
        x + 0.044 * Math.sin(k),
        y + 0.332 + 0.044 * Math.cos(k),
        z,
        0.056,
        0.099,
        0.058,
        col,
        'white',
        0.281,
        0,
        -k,
      );
    }
    round(x, y + 0.331, z + 0.008, 0.054, 0.048, 0.054, brass);
  }
  function pot(x, y, z, r, i, flowering = false) {
    const color = potColors[i % 5];
    add('cap', x, y + r * 0.826, z, r * 2, r * 1.65, r * 2, color, 'white', pi);
    rod(x, y + 1.687 * r, z, r * 1.086, r * 0.177, color);
    rod(x, y + 1.781 * r, z, r * 0.888, 0.009, 0x382416);
    if (i % 2) rod(x, y + r * 1.117, z, r * 0.937, r * 0.112, brass);
    const base = y + 1.779 * r;
    for (let j = 0; j < 8; j++) {
      const h = r * (1.393 + random() * 2.45),
        t = j * 2.399 + i;
      const a = 0.463 + random() * 0.561;
      add(
        'blade',
        x + h * 0.323 * Math.sin(t),
        base + h * 0.359,
        z + h * 0.323 * Math.cos(t),
        r * (0.48 + random() * 0.566),
        h,
        r * 1.327,
        foliage[(i + j) % 6],
        'white',
        a,
        t,
        0.145,
      );
    }
    if (flowering)
      for (let j of sides) flower(x + j * r * 0.441, base, z - r * 0.26, j > 0 ? 0xe8938c : 0xfff6cf);
  }
  pot(-2.468, 0.786, -4.92, 0.116, 1, true);
  // Glasshouse shelves with seedlings, striped crotons and little flowers.
  group(-4.448, 0, -1.932, half, () => {
    for (let i = 0; i < 2; i++) {
      const y = 0.519 + i * 0.876;
      box(0, y, 0, 2.695, 0.052, 0.526, birch, 'wood');
      for (let k = 0; k < 5; k++)
        pot(-1.033 + 0.515 * k, y + 0.028, 0, 0.109 + random() * 0.067, k + 2 * i, k % 3 === 1);
    }
    for (let a of sides) wall(1.261 * a, 1.034, 0, 0.042, 2.066, 0.503, walnut, 'wood');
    solid(0, 0.773, 0, 2.634, 1.519, 0.462);
  });
  for (let t of sides) box(0, 2.827, -1.37 + t * 0.492, 9.614, 0.064, 0.053, tea);
  for (let i = 0; i < 9; i++) {
    const x = -3.951 + i * 0.941,
      z = -1.37 + (i % 2 ? 0.492 : -0.492),
      h = 1.865 + 0.179 * (i % 3);
    rod(x, h + (2.829 - h) / 2, z, 0.008, 2.829 - h, brass);
    rod(x, h, z, 0.146, 0.014, brass);
    pot(x, h + 0.005, z, 0.127, i);
    tendril(x + 0.103, h + 0.172, z - 0.125, i % 3 === 1 ? 1.128 : 0.556);
  }
  for (let i = 0; i < 4; i++) {
    const x = 2.771 + 0.5 * i;
    box(x, 2.368, -2.811, 0.442, 0.039, 0.341, birch, 'wood');
    pot(x, 2.389, -2.814, 0.096, i);
    tendril(x - 0.103, 2.498, -2.992, 0.891);
  }
  // A bay tree with whorls of leaves and orange fruit.
  group(3.931, 0, -1.409, 0, () => {
    solid(0, 0.318, 0, 0.581, 0.636, 0.581);
    add('cap', 0, 0.283, 0, 0.679, 0.566, 0.679, 0xa95732, 'white', pi);
    rod(0, 0.573, 0, 0.357, 0.066, 0xb9683c);
    rod(0, 0.611, 0, 0.31, 0.021, 0x503222);
    rod(0, 1.203, 0, 0.045, 1.236, walnut);
    for (let i = 0; i < 8; i++) {
      const t = i * 2.4;
      group(0, 1.194 + 0.091 * i, 0, t, () => {
        rod(0.164, 0.136, 0, 0.014, 0.465, walnut, 0, -0.892);
        for (let j = 0; j < 8; j++) {
          const a = j * 2.31;
          add(
            'blade',
            0.339 + 0.102 * Math.sin(a),
            0.292 + j * 0.014,
            0.087 * Math.cos(a),
            0.112,
            0.351,
            0.233,
            foliage[(j + i) % 5],
            'white',
            1.009,
            a,
            0.11,
          );
        }
        round(0.326, 0.224, 0, 0.102, 0.108, 0.099, 0xe17e18);
      });
    }
  });
}
