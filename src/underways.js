import {
  box,
  group,
  solid,
  plane,
  ring,
  line,
  ball,
  add,
  canvas,
  pi,
  animateParts,
  section,
  pole,
} from './render.js';
import {
  invert,
  slot,
  end,
  track,
  stops,
  lip,
  crossing,
  westJunction,
  eastJunction,
  feederY,
  bridgeLength,
  hatchX,
} from './conduit.js';
import { profiledSurface } from './contact.js';
import { flat, paperOnWall as signboard, print } from './printshop.js';
import { stalls } from './post-houses.js';
import { leaseChute, leaseChamber } from './lease.js';
import { capsuleZ } from './conduit.js';
const brass = 0xe8ac59,
  iron = 0x413937,
  cream = 0xffebca,
  red = 0xb22e20,
  green = 0x297976;
const shops = ['SIDE B', 'TOYS', 'MARKET', 'LUCA’S', 'COFFEE', 'OWL', 'LENOX', 'BELL'];
// What each stop's card says under its name: the rule of that stop.
const messages = [
  'Stop 1. The lease is kept here.',
  'Stop 2. Change here for the vault.',
  'Stop 3. No storage in the bays.',
  'Stop 4. Ash days Tuesday and Friday.',
  'Stop 5. Read the gauge on the hour.',
  'Stop 6. Quiet while the band plays.',
  'Stop 7. Sorting. Dues paid here.',
  'Stop 8. Despatch clock. Do not touch.',
];
function sign(id) {
  canvas('tube' + id, 480, 192, (c, w, h) => {
    c.fillStyle = ['#295e62', '#913118', '#233b4e'][id % 3];
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#ffe4a8';
    c.lineWidth = 5;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center';
    c.font = 'bold 59px Georgia';
    c.fillText(44 + id + '   ' + shops[id], 240, 80, 418);
    c.font = 'italic 33px Georgia';
    c.fillText(messages[id], 240, 145, 420);
  });
}

// Screw heads serve as bollards. A single flared sheet slopes under a
// raised envelope-shaped rain cowl. The mouth is open for 8 mm travellers.
function chute(id) {
  const length = end - slot,
    mid = (end + slot) / 2,
    angle = Math.atan2(invert, length);
  box(mid, -0.07828, 0, Math.hypot(length, invert), 0.0015, 0.074, 0xa2683c, 'white', 0, 0, angle, 'metal');
  for (const s of [-1, 1]) {
    const edges = [slot, slot + 0.058, end - 0.049, end];
    for (let k = 1; k < edges.length; k++) {
      const a = edges[k - 1],
        b = edges[k],
        u = s * (lip(a) + 0.002),
        v = s * (lip(b) + 0.002);
      const rot = Math.atan2(u - v, b - a),
        w = Math.hypot(b - a, u - v) + 0.00046;
      box((a + b) * 0.5, -0.077, (u + v) * 0.5, w, 0.155, 0.002, 0x86502c, 'brick', rot);
      box((a + b) * 0.5, 0.00075, (u + v) * 0.5, w, 0.0015, 0.005, brass, 'white', rot, 0, 0, 'metal');
      line(
        a,
        0.0019 + (invert * (a - slot)) / length,
        u - s * 0.002,
        b,
        0.0019 + (invert * (b - slot)) / length,
        v - s * 0.002,
        0.00077,
        brass,
        'pole',
        'white',
        'metal',
      );
    }
    for (let i = 0; i < 6; i++) {
      const d = slot + (length * i) / 5;
      pole(d, 0.00174, s * (lip(d) + 0.002), 0.00191, 0.00064, iron);
      box(d, 0.0021, s * (lip(d) + 0.002), 0.0024, 0.00012, 0.00032, 0x181412, 'white', 0.36 * i);
    }
    line(slot - 0.029, 0.00065, s * 0.049, slot, 0.00065, s * 0.035, 0.00083, brass);
  }
  for (let i = 1; i < 28; i++) {
    const a = i / 28,
      x = slot + length * a;
    box(x, invert * a, 0, 0.0011, 0.0009, 2 * lip(x), iron, 'white', 0, 0, angle);
    if (i % 3 === 2)
      for (const s of [-1, 1])
        line(x - 0.004, invert * a + 0.0038, 0, x + 0.002, invert * a - 0.00047, s * 0.0062, 0.00061, cream);
    if (i % 3 === 0)
      for (const s of [-1, 1])
        ball(x, 0.004 + invert * a, s * lip(x), 0.0026, 0.00196, 0.0029, 0xffcf7a, 'white', 'glow');
  }
  for (let i = 0; i < 25; i++) box(slot + 0.047 + i * 0.00761, 0.0004, 0, 0.003, 0.001, 0.056, iron);
  box(mid + 0.021, -0.008, 0, length - 0.043, 0.001, 0.071, 0x503c33);
  // The opened vent tab and enamel emboss.
  box(slot + 0.031, 0.013, 0, 0.036, 0.002, 0.066, 0x823329, 'white', 0, 0, -0.139, 'metal');
  for (const s of [-1, 1]) {
    box(slot + 0.032, 0.006, s * 0.0307, 0.038, 0.012, 0.002, brass, 'white', s * 0.16);
    ball(slot + 0.013, 0.009, s * 0.029, 0.0026, 0.0031, 0.0026, 0xffbd52, 'white', 'glow');
    line(slot + 0.012, 0.016, s * 0.008, slot + 0.012, 0.012, 0, 0.00037, brass);
    line(slot + 0.012, 0.01, s * 0.008, slot + 0.012, 0.016, s * 0.008, 0.00032, brass);
  }
  for (const y of [0.01, 0.016]) line(slot + 0.012, y, -0.008, slot + 0.012, y, 0.008, 0.00032, brass);
  group(slot - 0.073, 0.00014, 0.018, -0.23, () => {
    box(0, 0, 0, 0.024, 0.00024, 0.014, cream);
    for (const s of [-1, 1]) box(0.0095 * s, 0.00018, 0, 0.001, 0.00014, 0.013, red);
    print(0, 0.00024, 0, 0.016, 0.007, 'tube' + id, 0, -pi / 2);
  });
  for (let k = 0; k < 18; k++) {
    const u = Math.sin(k * 23 + id),
      r = 0.0007 + 0.00033 * u;
    add(
      'pebble',
      slot - 0.011 - k * 0.0068,
      r * 0.242,
      0.036 * u,
      r * 1.2,
      r,
      r * 1.4,
      k % 2 ? 0xb38139 : 0xeec782,
    );
  }
  for (const s of [-1, 1]) box(end - 0.001, invert + 0.022, s * 0.076, 0.002, 0.05, 0.084, 0xaa643c, 'wood');
  box(end - 0.001, invert + 0.035, 0, 0.002, 0.025, 0.069, iron);
  signboard(
    'upFrom' + id,
    '↑  ' + (44 + id) + '   ' + shops[id],
    end + 0.00012,
    invert + 0.029,
    0,
    0.052,
    0.0107,
    '#254548',
    '#ffe7bc',
    'Georgia',
    pi / 2,
  );
  leaseChute(id, end, invert);
}
function chamber(id) {
  const east = id % 2;
  leaseChamber(id);
  box(
    -0.011,
    -0.001,
    0,
    0.144,
    0.002,
    0.235,
    [0xa97759, 0xdaa564, 0x866a4b, 0xae5e42, 0x755438, 0x472625, 0x8e5d40, 0x455555][id],
    'wood',
  );
  box(-0.011, 0.047, 0, 0.144, 0.003, 0.235, 0x68402c, 'wood');
  for (const s of [-1, 1]) {
    const next = id + s * (east ? -2 : 2),
      terminal = next < 0 || next >= 8;
    if (terminal) box(-0.011, 0.022, s * 0.116, 0.144, 0.05, 0.003, 0x3a3331, 'wood');
    else {
      box(-0.05, 0.022, s * 0.116, 0.064, 0.05, 0.003, 0x75553c, 'wood');
      box(0.04, 0.022, s * 0.116, 0.044, 0.05, 0.003, 0x684431, 'wood');
      box(0, 0.041, s * 0.116, 0.037, 0.012, 0.003, iron);
      ring(0, 0.017, s * 0.114, 0.018, 0.0018, brass);
    }
    const nextName = terminal ? 'END OF LINE' : 44 + next + '   ' + shops[next];
    signboard(
      'branch' + id + ':' + s,
      nextName,
      0,
      0.04,
      s * 0.11421,
      0.044,
      0.0091,
      terminal ? '#6b221b' : '#1f343c',
      '#ffebb0',
      'Georgia',
      s === 1 ? pi : 0,
    );
    for (let j = 0; j < 8; j++) {
      const z = s * (0.0186 + j * 0.012);
      box(-0.012, 0.00004, z, 0.00063, 0.00008, 0.0094, cream);
      box(0.012, 0.00004, z, 0.00063, 0.00008, 0.0094, cream);
    }
    // Visible from the slope in both directions.
    const arrow = terminal ? '●' : s > 0 ? '→' : '←';
    if (!terminal)
      signboard(
        'relay' + id + ':' + s,
        arrow + '  ' + nextName,
        0.05542,
        0.0405,
        s * 0.076,
        0.056,
        0.0091,
        '#1c393c',
        '#ffe7b0',
        'Georgia',
        -pi / 2,
      );
    box(-0.061, 0.0033, s * 0.079, 0.004, 0.0066, 0.056, 0x432317, 'wood');
    for (let j = -1; j < 2; j++) {
      const z = s * (0.079 + 0.016 * j);
      line(-0.057, 0.0034, z, -0.057, 0.034, z, 0.00056, brass);
      ring(-0.057, 0.032, z, 0.002, 0.00034, iron, pi / 2);
      pole(-0.057, 0.028, z, 0.00163, 0.0056, j === 0 ? red : cream);
    }
  }
  group(
    0.056,
    0,
    0,
    -pi / 2,
    () => {
      box(0, 2.16, -0.11, 23, 4.72, 0.24, 0xb57253, 'brick');
      print(0, 3.28, 0.027, 6.32, 2.51, 'tube' + id);
      stalls(id);
    },
    0.01,
  );
  for (let i = 0; i < 4; i++) {
    const x = -0.071 + i * 0.015;
    for (const s of [-1, 1]) line(x, 0.00024, 0, x + 0.006, 0.00024, 0.0079 * s, 0.000434, 0xffce77);
  }
}
// Carriers run overhead in a second transparent pipe. Two leather packing
// rings, a brass port with the address roll visible and a jewel pilot.
function express(side) {
  const x = (side ? eastJunction : westJunction) + (side ? -0.0062 : 0.0062),
    y = invert + 0.0274;
  const start = stops[side] + 0.111,
    finish = stops[side + 6] - 0.111;
  line(x, y, start, x, y, finish, 0.00475, 0xffffff, 'pole', 'white', 'vitrine');
  for (let z = finish; z < start; z += 0.302) {
    ring(x, y, z, 0.00499, 0.00048, brass);
    line(x, y + 0.0049, z, x, y + 0.0074, z, 0.00059, iron);
  }
  group(x, y, 0, 0, () =>
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeTranslation(0, 0, capsuleZ(side, t)),
      () => {
        const body = (z, r, h, c, metal) =>
          add('pole', 0, 0, z, r * 2, h, r * 2, c, 'white', pi / 2, 0, 0, metal ? 'metal' : 'lit');
        body(0, 0.00292, 0.0146, cream);
        for (const s of [-1, 1]) {
          body(s * 0.011, 0.00378, 0.0084, brass, true);
          body(s * 0.0138, 0.00414, 0.0022, 0x632a1b);
          body(s * 0.007, 0.00397, 0.0012, 0xffd276, true);
          body(s * 0.0157, 0.00338, 0.00163, iron);
          for (let j = 0; j < 4; j++) body(s * (0.0081 + 0.00086 * j), 0.00386, 0.00024, 0x844121);
          for (const a of [-1, 1])
            line(a * 0.00249, s * 0.00239, -0.007, a * 0.00249, s * 0.00239, 0.007, 0.00053, brass);
          ball(0, 0, s * 0.0167, 0.0045, 0.0045, 0.002, 0xffcf7a, 'white', 'glow');
          for (let j = -2; j <= 2; j++)
            box(s * 0.00293, 0, j * 0.00195, 0.00011, 0.00295, 0.00017, j ? iron : red);
        }
      },
      21,
    ),
  );
}
function tube(len, skip = 0) {
  box(0, -0.001, 0, 0.043, 0.002, len, 0x8e562c, 'wood');
  for (let i = -11; i <= 11; i++) {
    const a = i * 0.19;
    if (skip * Math.sin(a) > 0.641) continue;
    box(
      0.022 * Math.sin(a),
      0.013 + 0.022 * Math.cos(a),
      0,
      0.00435,
      0.0017,
      len,
      [0x895c41, 0x945239, 0x935539][(12 + i) % 3],
      'white',
      0,
      0,
      -a,
      'metal',
    );
  }
  for (const s of [-1, 1]) {
    if (skip !== s) box(s * 0.019, 0.004, 0, 0.003, 0.01, len, iron);
    box(s * 0.009, 0.00011, 0, 0.00068, 0.00022, len, brass);
  }
  for (let i = 0; i < len / 0.153; i++) {
    const z = -len / 2 + i * 0.153;
    if (!skip) ring(0, 0.013, z, 0.021, 0.00148, i % 3 ? iron : brass);
    box(0, 0.00025, z, 0.031, 0.0005, 0.002, brass);
    const s = i % 2 ? 1 : -1;
    box(0.01925 * s, 0.019, z, 0.0042, 0.00298, 0.00315, brass, 'white', 0, 0, 0, 'metal');
    ball(0.016 * s, 0.019, z, 0.004, 0.004, 0.004, 0xffc958, 'white', 'glow');
  }
}
function exchange() {
  const mid = (westJunction + eastJunction) / 2;
  for (const side of [0, 1]) {
    const x = side ? eastJunction : westJunction,
      s = side ? -1 : 1;
    group(x, invert, crossing, (s * pi) / 2, () => {
      const dz = bridgeLength,
        dy = feederY - invert,
        len = Math.hypot(dy, dz);
      group(0, dy * 0.5, 0.025 + dz * 0.5, 0, () => tube(len + 0.006, 0), 1, -Math.atan2(dy, dz));
      signboard(
        'crossPost' + side,
        side ? '← WEST  •  CROSS POST' : 'EAST  •  CROSS POST →',
        0,
        0.025,
        0.018,
        0.036,
        0.0084,
        '#17353d',
        '#f6e6bf',
        'Georgia',
        pi,
      );
      signboard(
        'branchTo' + side,
        side ? 'ODD    45 — 51' : 'EVEN    44 — 50',
        0,
        0.025,
        0.0182,
        0.036,
        0.0084,
        '#43271f',
        '#ffefb6',
        'Georgia',
      );
    });
  }
  const left = westJunction + 0.025 + bridgeLength,
    right = eastJunction - 0.025 - bridgeLength;
  for (const [a, b] of [
    [left, hatchX - 0.035],
    [hatchX + 0.035, right],
  ])
    group((a + b) / 2, feederY, crossing, pi / 2, () => tube(b - a, 0));
  // Boiler maker's inspection hatch. The centre of the tin floor opens
  // into a narrow ladder shaft that runs down the west wall of the gallery.
  group(hatchX, feederY, crossing, 0, () => {
    for (const s of [-1, 1]) {
      box(0.024 * s, -0.0009, 0, 0.023, 0.0018, 0.041, brass);
      box(0, -0.0009, s * 0.0165, 0.027, 0.0018, 0.009, iron);
      box(0, 0.017, s * 0.02, 0.07, 0.035, 0.002, 0x6b4732, 'wood');
      signboard(
        'upCross' + s,
        '↓   TO  THE  LOCAL',
        0,
        0.016,
        s * 0.0189,
        0.043,
        0.01,
        '#73331b',
        '#fff6be',
        'Georgia',
        s > 0 ? pi : 0,
      );
    }
    box(0, 0.036, 0, 0.071, 0.003, 0.041, iron);
    ring(0, 0, 0, 0.014, 0.0014, brass, pi / 2);
  });
}
export function underways() {
  for (const [id, z] of stops.entries()) {
    const east = id % 2,
      x = east ? 15.35 : -4,
      X = east ? eastJunction : westJunction;
    sign(id);
    group(x, 0, z, east ? 0 : pi, () => profiledSurface(() => chute(id)));
    section(Math.floor(id / 2) - 1, !east, 'post', () => {
      group(X, invert, z, east ? 0 : pi, () => chamber(id));
      if (id < 6) {
        const end = stops[id + 2] + 0.1145,
          top = z - 0.1145;
        const run = (a, b, s = 0) => group(X, invert, (a + b) / 2, 0, () => tube(b - a, s));
        if (end < crossing && top > crossing) {
          run(end, crossing - 0.021);
          run(crossing - 0.021, crossing + 0.021, east ? -1 : 1);
          run(crossing + 0.021, top);
        } else run(end, top);
      }
    });
  }
  section(0, true, 'post', () => {
    exchange();
    express(0);
    express(1);
  });
}
