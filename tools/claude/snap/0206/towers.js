import { profiledSurface } from './contact.js';
import { glassDetails, roofGarden } from './roof-craft.js';
import { skylight as glassPlan, glassPitch } from './eaves.js';
import { roofLife } from './high-life.js';
import { terraceGarden } from './loft.js';
import { meeting } from './roof-night.js';
import { ballast, certificate, aerial } from './drains.js';
import * as T from 'three';
import {
  box,
  wall,
  add,
  pole,
  line,
  ring,
  solid,
  ball,
  plane,
  group,
  section,
  pi,
  animateParts,
  shapes,
  canvas,
  textures,
} from './render.js';
import { brass, cream, label } from './block.js';
import { roof } from './geography.js';

// Tank dimensions differ by lot and head of water. A pressure band is
// tighter near the bottom. The staves there stay wet and nearly black.
const iron = 0x383537,
  rust = 0x603a27,
  lead = 0x81796d,
  pipe = 0x9c9d92;
import { tanks } from './eaves.js';
function cedar() {
  if (textures.cedar) return;
  canvas(
    'cedar',
    384,
    768,
    (c, w, h) => {
      let s = 481;
      const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#6c5647');
      g.addColorStop(0.06, '#eee8da');
      g.addColorStop(0.17, '#eadfc5');
      g.addColorStop(0.89, '#978e82');
      g.addColorStop(1, '#382c25');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 1800; j++) {
        const x = r() * w,
          y = r() * h;
        c.fillStyle = ['#271e1a33', '#eae4c748', '#c9aa7142', '#20202a47'][j % 4];
        c.fillRect(x, y, r() * 9, r() ** 2 * 179 + 2);
      }
      for (let j = 0; j < 70; j++) {
        const X = r() * w,
          Y = r() * 0.79 * h;
        c.strokeStyle = '#422d233b';
        c.lineWidth = 2 + r() * 4;
        c.beginPath();
        c.moveTo(X, Y);
        c.bezierCurveTo(X + 12, Y + 52, X - 5, Y + 126, X - 18, Y + 134);
        c.stroke();
      }
    },
    false,
    118000,
  );
}
function leak(x, y, z) {
  const cycle = 2.419,
    fall = Math.sqrt((2 * y) / 9.81);
  // The bead swells before it separates. Impact drives two capillary ripples.
  animateParts(
    x,
    y,
    z,
    (m, t) => {
      const q = t % cycle,
        u = Math.min(fall, q),
        distance = 4.905 * u * u;
      const radius = q < fall ? 1 : Math.max(0.001, Math.min(1, (q - fall) * 0.6));
      m.makeScale(radius, radius * (1 + u * 1.65), radius).setPosition(0, q < fall ? -distance : 0, 0);
    },
    () => ball(x, y, z, 0.019, 0.028, 0.019, 0xafd5ea, 'white', 'metal'),
  );
  for (let k = 0; k < 2; k++) {
    animateParts(
      x,
      0.005,
      z,
      (m, t) => {
        const age = (t + cycle - fall - k * 0.119) % cycle,
          r = age < 0.47 ? 0.024 + 0.394 * age : 0;
        m.makeScale(Math.max(0.0001, r), Math.max(0.0001, 0.47 - age), Math.max(0.0001, r));
      },
      () => ring(x, 0.005, z, 1, 0.009, 0x93a3a7, pi / 2),
    );
  }
  for (let k = 0; k < 13; k++) {
    const a = k * 2.4;
    add(
      'pole',
      x + 0.149 * Math.sin(a),
      0.002,
      z + 0.098 * Math.cos(a),
      0.327,
      0.0031,
      0.233,
      k % 3 ? 0x49433a : 0x4c523b,
      'white',
      0,
      a,
      0,
      'metal',
    );
  }
  ball(x, -0.013, z, 0.477, 0.033, 0.341, 0x453e37, 'white', 'metal');
}
function tower(id) {
  const [u, v, r, legs, h] = tanks[id],
    s = r * 0.616;
  const metal = id === 3 ? 0x373338 : id === 7 ? 0x414a45 : iron;
  cedar();
  group(u, 0, v, 0, () => {
    // Flanged steel sill beams on continuous pitch pockets. The bay between
    // the braces is open, with a feed and a separate overflow.
    for (const m of [-1, 1]) {
      box(0, 0.028, m * s, r * 2.12, 0.056, 0.367, 0x413f39);
      for (const y of [0.046, 0.207, legs - 0.291, legs - 0.153]) {
        box(0, y, m * s, r * 2.073, 0.026, 0.232, metal);
      }
      for (const y of [0.123, legs - 0.221]) wall(0, y, m * s, r * 2.065, 0.158, 0.061, metal);
      box(m * s, legs - 0.122, 0, 0.206, 0.207, r * 2.133, metal);
      for (const n of [-1, 1]) {
        box(m * s, legs / 2, n * s, 0.123, legs - 0.071, 0.034, metal);
        for (const d of [-0.068, 0.068]) box(m * s + d, legs / 2, n * s, 0.025, legs - 0.11, 0.13, metal);
        solid(m * s, legs / 2, n * s, 0.167, legs, 0.139);
        for (const y of [0.257, legs - 0.342]) {
          box(m * s, y, n * s, 0.289, 0.217, 0.106, metal);
          for (let side of [-1, 1])
            for (let i of [-1, 1])
              ball(m * s + 0.104 * i, y + side * 0.067, n * (s + 0.055), 0.036, 0.033, 0.016, lead);
        }
        // The cross members are real steel straps. Leave the sides open
        // for an explorer who comes in at the deck level.
        const rise = legs - 0.648;
        box(
          0,
          legs * 0.5,
          n * (s + 0.102 * m),
          Math.hypot(2 * s, rise),
          0.077,
          0.031,
          metal,
          'white',
          0,
          0,
          m * Math.atan2(rise, s * 2),
        );
        for (let j = 0; j < 24; j++) {
          const x = 2 * s * ((j + 0.5) / 24 - 0.5);
          solid(x, legs * 0.5 + (m * x * rise) / (2 * s), n * (s + 0.102 * m), s / 12, 0.143, 0.034);
        }
      }
    }
    for (let k = -3; k <= 3; k++)
      box(
        0,
        legs - 0.062,
        k * r * 0.276,
        Math.sqrt(1 - (k * 0.27) ** 2) * r * 2,
        0.129,
        0.144,
        0x70513d,
        'wood',
      );
    pole(0, legs + h * 0.5, 0, r - 0.053, h, 0x403128);
    pole(0, legs + 0.018, 0, r, 0.069, 0x74523c, 'wood');
    solid(0, legs + h * 0.5, 0, r * 1.91, h, r * 1.91);
    const boards = Math.round((r * 2 * pi) / 0.164);
    for (let k = 0; k < boards; k++) {
      const a = (2 * pi * k) / boards;
      const dark = [0x908781, 0x746a64, 0x998779, 0x9f9996, 0x61574f, 0xb0a695, 0x8f8273];
      const warm = [0xb78f63, 0x9c805f, 0x805547, 0xa98568, 0xa17754, 0xb29478, 0xa48466];
      box(
        r * Math.sin(a),
        legs + h * 0.5,
        r * Math.cos(a),
        (r * 2 * pi) / boards - 0.001,
        h + 0.042,
        0.108,
        (id === 7 ? warm : dark)[(k * 3 + Math.floor(k / 3)) % 7],
        'cedar',
        a,
      );
    }
    for (let k = 0; k < 10; k++) {
      const y = legs + 0.087 + (k / 9) ** 1.479 * (h - 0.186);
      ring(0, y, 0, r + 0.061, 0.017, metal, pi / 2);
      const a = k % 2 === 0 ? -0.48 : 0.497;
      box((r + 0.063) * Math.sin(a), y, (r + 0.063) * Math.cos(a), 0.223, 0.061, 0.038, rust, 'white', a);
      for (let n of [-1, 1])
        ball(
          (r + 0.092) * Math.sin(a + n * 0.041),
          y,
          (r + 0.092) * Math.cos(a + n * 0.041),
          0.037,
          0.047,
          0.033,
          lead,
        );
    }
    certificate(id, r, legs, h);
    const top = legs + h;
    pole(0, top, 0, r + 0.15, 0.124, metal);
    shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
    add('tankCap', 0, top + 0.321, 0, r * 2 + 0.263, 0.576, r * 2 + 0.263, id === 0 ? 0x6a4937 : 0x5a5654);
    for (let i = 0; i < 14; i++) {
      const a = (i * 2 * pi) / 14;
      line(
        0.095 * Math.sin(a),
        top + 0.64,
        0.095 * Math.cos(a),
        (r + 0.114) * Math.sin(a),
        top + 0.061,
        (r + 0.114) * Math.cos(a),
        0.014,
        metal,
      );
    }
    pole(0, top + 0.763, 0, 0.083, 0.344, pipe);
    pole(0, top + 0.963, 0, 0.176, 0.064, iron);
    for (let k of [-1, 1]) {
      const x = k * 0.179;
      pole(x, (legs + 0.019) * 0.5, 0, 0.129, legs + 0.019, pipe);
      solid(x, legs / 2, 0, 0.257, legs, 0.251);
      for (let y of [0.141, legs * 0.41, legs - 0.297]) pole(x, y, 0, 0.148, 0.072, metal);
    }
    const faucet = 0.735;
    line(0.172, faucet, 0, 0.693, faucet, 0, 0.047, pipe);
    pole(0.691, 0.682, 0, 0.04, 0.128, pipe);
    pole(0.462, 0.847, 0, 0.013, 0.183, metal);
    ring(0.462, 0.937, 0, 0.097, 0.014, 0x8b3026, pi / 2);
    for (let n of [-1, 1]) line(0.402, 0.937, 0.067 * n, 0.525, 0.937, -0.067 * n, 0.011, 0x8b3026);
    if (id === 7) leak(0.691, 0.604, 0);
    // Ladder follows the rear wall and curves over the tank rim.
    const rear = -r - 0.235;
    for (let k of [-1, 1]) {
      const x = 0.227 * k;
      pole(x, top * 0.5 - 0.142, rear, 0.029, top + 0.276, lead);
      line(x, top + 0.006, rear, x, top + 0.543, rear, 0.029, lead);
      line(x, top + 0.547, rear, x, top + 0.547, rear + 0.354, 0.029, lead);
      line(x, top + 0.547, rear + 0.354, x, top + 0.097, rear + 0.354, 0.029, lead);
      for (let y of [legs + 0.102, top - 0.787]) line(x, y, rear, x, y, rear + 0.354, 0.019, metal);
    }
    for (let k = 0; k < Math.ceil(top / 0.312); k++)
      line(-0.228, 0.219 + k * 0.312, rear, 0.228, 0.219 + k * 0.312, rear, 0.021, lead);
    solid(0, top * 0.5, rear, 0.515, top, 0.057);
  });
}
function turret() {
  const copper = 0x498a78,
    oxide = 0x356858;
  const profile = [
    [0.001, 0],
    [1.35, 0],
    [1.3, 0.125],
    [1.23, 0.249],
    [1.21, 1.25],
    [1.34, 1.29],
    [1.39, 1.441],
    [1.29, 1.552],
    [1.14, 1.713],
    [1.107, 2.032],
    [0.976, 2.389],
    [0.737, 2.688],
    [0.377, 2.986],
    [0.211, 3.214],
    [0.001, 3.214],
  ];
  shapes.turret = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    32,
  );
  group(-3.958, 0, -0.836, 0, () => {
    add('turret', 0, 0, 0, 1, 1, 1, copper);
    for (let k = -6; k <= 6; k++) {
      const x = 0.213 * k;
      solid(x, 1.417, 0, 0.215, 2.834, 2 * Math.sqrt(1.37 ** 2 - Math.max(0, Math.abs(x) - 0.1065) ** 2));
    }
    for (let i = 0; i < 16; i++)
      group(0, 0, 0, (pi * i) / 8, () => {
        box(0, 0.743, 1.184, 0.337, 0.785, 0.077, 0x2b4440);
        for (let k = 0; k < 6; k++)
          box(0, 0.44 + 0.117 * k, 1.231, 0.34, 0.081, 0.067, oxide, 'white', 0, 0.397);
        for (let k = 6; k < 13; k++) {
          const [d, y] = profile[k],
            [D, Y] = profile[k + 1];
          line(0, y, d, 0, Y, D, 0.021, oxide);
        }
      });
    for (let y of [0.193, 1.254, 1.438]) ring(0, y, 0, y > 1 ? 1.36 : 1.299, 0.046, oxide, pi / 2);
    pole(0, 3.557, 0, 0.044, 0.976, oxide);
    ball(0, 3.33, 0, 0.365, 0.415, 0.356, copper);
    ball(0, 3.803, 0, 0.154, 0.162, 0.157, brass);
  });
}
// The curb, the ceiling cut and the roof membrane all follow these reveals.
export function skylightCut(y, h, c, map) {
  const panel = (a, b, m, n) =>
    box((a + b) / 2, y, -(m + n) / 2, b - a, h, n - m, c, map, 0, 0, 0, y > 13.45 ? 'tar' : 'lit');
  panel(-5, 5, 0, 2.179);
  panel(-5, 5, 4.101, 8);
  panel(-5, -3.289, 2.179, 4.101);
  panel(-0.941, 5, 2.179, 4.101);
}
function skylight() {
  const zinc = 0x8a8680;
  group(glassPlan.u, 0, -glassPlan.d, 0, () => {
    glassDetails();
    const end = new T.Shape();
    end.moveTo(-0.993, 0);
    end.lineTo(0.993, 0);
    end.lineTo(0, 0.344);
    end.closePath();
    shapes.prismEnd = new T.ExtrudeGeometry(end, { depth: 0.033, bevelEnabled: false }).translate(
      0,
      0,
      -0.0165,
    );
    for (let s of [-1, 1]) {
      add('prismEnd', 1.193 * s, 0.331, 0, 1, 1, 1, zinc, 'white', 0, pi / 2);
      box(1.189 * s, 0.061, 0, 0.081, 0.577, 2.054, zinc);
      box(0, 0.061, 0.982 * s, 2.367, 0.576, 0.093, zinc);
      box(1.173 * s, 0.329, 0, 0.126, 0.068, 2.117, lead);
      box(0, 0.329, 0.989 * s, 2.386, 0.068, 0.117, lead);
      const angle = -s * glassPitch;
      for (let i = -4; i <= 4; i++)
        box(0.299 * i, 0.516, s * 0.494, 0.035, 0.041, 1.095, zinc, 'white', 0, -angle);
    }
    box(0, 0.69, 0, 2.494, 0.077, 0.061, iron);
  });
}
export function rooftopWorks(id) {
  // Small details below the parapets are never visible from the sidewalk.
  section(Math.floor(id / 2) - 1, !(id % 2), 'deck', () => {
    ballast(id);
    if (id === 4) profiledSurface(roofGarden);
    if (id === 6) meeting();
    if (id === 4 || id === 7) roofLife(id);
  });
  if (id !== 4 && id !== 7) roofLife(id);
  if (id === 2) terraceGarden();
  if (id === 2) aerial();
  if (tanks[id]) tower(id);
  if (id === 7) {
    turret();
    profiledSurface(skylight);
  }
  if (id === 0) {
    // The discarded antenna points uptown, tied to the 44 chimney.
    group(3.947, 0, -1.513, 1.302, () => {
      pole(0, 2.276, 0, 0.024, 3.537, lead);
      for (let y of [0.787, 1.336]) box(0, y, 0, 0.519, 0.057, 0.07, iron);
      line(0, 4.012, -0.662, 0, 4.012, 0.928, 0.021, pipe);
      for (let j = 0; j < 8; j++)
        line(
          -0.742 + j * 0.045,
          4.012,
          -0.593 + 0.194 * j,
          0.742 - j * 0.045,
          4.012,
          -0.593 + 0.194 * j,
          0.014,
          lead,
        );
    });
  }
}
