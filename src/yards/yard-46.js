// The back yard of 46 Hudson: the market's yard and the super's. W.
// Brannigan keeps the buildings from an office in the cellar here, and
// the hatch down to it is in this yard. Fern Dalton on the fourth floor
// raises the block's street weeds from seed. Yard frame as in
// agents/claude/lore/yards-plan.md: x -5 is the fence to 44, +5 the fence
// to 48; the door is at x 3.70 and its leaf swings toward +x.
import { box, add, solid, plane, group, pole, ball, ring, line, pi, canvas, capture, tintPart } from '../render.js';
import { label } from '../block.js';
import { blade, creeper } from '../vines.js';
import { variation } from '../street-trees.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { silver } from '../moss.js';
import { write } from '../handwriting.js';
import { pot } from './yard-44.js';

const { sin, cos } = Math;
const steel = 0x4c5250,
  crate = [0xa88a5e, 0x9a7a50, 0xb49a6a, 0x8a6e48];

// The cellar hatch: two steel leaves on a brick curb against the rear
// wall. Lifted, they show the first steps and the bulb at the bottom.
function hatch() {
  const x = 1.35,
    z = -11.78,
    w = 1.3,
    d = 1.25,
    h = 0.34;
  for (const s of [-1, 1]) {
    box(x + s * (w / 2 + 0.06), h / 2, z, 0.12, h, d + 0.24, 0x8a4a36, 'fieldRed');
  }
  box(x, h / 2, z - d / 2 - 0.06, w + 0.24, h, 0.12, 0x8a4a36, 'fieldRed');
  box(x, h + 0.01, z, w + 0.26, 0.02, d + 0.26, 0x6a6a62, 'stone');
  // Inside the curb: three treads going down into the dark.
  for (let k = 0; k < 3; k++) box(x, h - 0.1 - k * 0.11, z + 0.42 - k * 0.27, w - 0.02, 0.04, 0.26, 0x6e6a60, 'stone');
  plane(x, 0.012, z - 0.2, w, d - 0.1, 0x050505, 'white', 0, -pi / 2);
  ball(x - 0.4, 0.06, z - 0.45, 0.06, 0.08, 0.06, 0xffc26a, 'white', 'glow');
  solid(x, h / 2, z, w + 0.24, h, d + 0.24);
  for (const s of [-1, 1])
    swing(
      x + s * (w / 2),
      h + 0.03,
      z,
      -s * 1.95,
      {
        axis: 'z',
        title: ['Lift the hatch', 'Let the hatch down'],
        sound: 'thud',
        kind: 'hatch',
        time: 0.9,
        reach: 1.9,
        then(open, audio) {
          if (open) audio.hand('metal');
          worked.listen?.('hatch', { yard: 46, open });
        },
      },
      () => {
        box(x + s * (w / 4), h + 0.03, z, w / 2 - 0.01, 0.012, d, 0x5a605c, 'white', 0, 0, 0, 'metal');
        for (let k = 0; k < 5; k++) box(x + s * (w / 4), h + 0.04, z - d / 2 + 0.12 + k * 0.25, w / 2 - 0.05, 0.006, 0.02, 0x6a706c, 'white', 0, 0, 0, 'metal');
        box(x + s * 0.06, h + 0.06, z, 0.03, 0.04, 0.16, 0x3a3a36, 'white', 0, 0, 0, 'metal');
      },
    );
}

// The super's log, kept in the meter cupboard. Brannigan's hand.
const log = [
  'METERS  —  OCT.',
  'Thu 29   Gas 4417.2   Elec 88216   Water 31904',
  'Small meters: per S.L.T.A. slip under the door, 9 of 9 read, Pell.',
  'Boiler lit 10/15. 2 lb. OK.',
  'Hatch spring (L) weak. Order from Canal St. Do not prop with crate.',
  'Glass Mondays. Market: no crates on the bins.',
  '44 — Ken asks the deck stays till after Sat. Fine.',
  'Fern: seed trays on stand by 48 fence, OK till frost.',
];
function meters() {
  canvas(
    'y46log',
    420,
    560,
    (c, w, h) => {
      c.fillStyle = '#ece7da';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#9fb3c6';
      for (let y = 60; y < h; y += 30) c.fillRect(0, y, w, 1);
      let y = 50;
      for (const line of log) {
        const out = write(c, line, 18, y, { who: 'w brannigan super', px: 19, leading: 30, width: 384, color: '#22252a', tool: 'pencil' });
        y = out.bottom + 30;
      }
    },
    false,
    420 * 560,
  );
  const x = -0.8,
    y = 1.25,
    z = -11.08;
  group(x, y, z, pi, () => {
    // The box, its back against the brick.
    box(0, 0, 0.0, 0.92, 1.12, 0.02, 0x4a5a52, 'wood');
    for (const s of [-1, 1]) box(0.45 * s, 0, 0.14, 0.02, 1.12, 0.28, 0x4a5a52, 'wood');
    for (const s of [-1, 1]) box(0, 0.55 * s, 0.14, 0.92, 0.02, 0.28, 0x4a5a52, 'wood');
    box(0, -0.12, 0.13, 0.88, 0.02, 0.24, 0x5a6a60, 'wood');
    // Gas meter, two electric meters, the pipes.
    box(-0.22, 0.22, 0.12, 0.3, 0.3, 0.2, 0x8a8a7a, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 4; k++) ring(-0.3 + k * 0.055, 0.28, 0.225, 0.02, 0.003, 0x2a2a28, 0, 0, 'metal');
    for (const u of [0.12, 0.32]) {
      pole(u, 0.25, 0.08, 0.07, 0.04, 0x3a3a36, 'white', 'metal');
      add('pole', u, 0.25, 0.13, 0.12, 0.08, 0.12, 0xdde4e2, 'white', pi / 2, 0, 0, 'bottleglass');
      box(u, 0.25, 0.115, 0.08, 0.03, 0.005, 0xe8e2d2);
    }
    line(-0.22, 0.38, 0.12, -0.22, 0.6, 0.12, 0.015, 0xb8a040, 'pole', 'white', 'metal');
    line(0.12, 0.33, 0.08, 0.12, 0.6, 0.08, 0.01, 0x2a2a28);
    // On the bottom shelf, the nine small meters, a thumb wide each,
    // brass, reading the risers for the people of the short lease.
    for (let k = 0; k < 9; k++) {
      const u = -0.36 + k * 0.09;
      pole(u, -0.095, 0.16, 0.014, 0.03, 0xb8923a, 'white', 'metal');
      add('pole', u, -0.095, 0.177, 0.024, 0.004, 0.024, 0xe8e2d2, 'white', pi / 2);
      line(u, -0.08, 0.16, u, -0.08, 0.05, 0.002, 0x7a5a2a);
    }
    // The log on its clipboard, hung on a nail.
    box(0.1, -0.33, 0.04, 0.25, 0.33, 0.008, 0x8a6a42, 'wood');
    plane(0.1, -0.35, 0.046, 0.215, 0.287, 0xffffff, 'y46log', 0, 0, 0, 'sign');
    box(0.1, -0.18, 0.05, 0.1, 0.025, 0.012, 0x9a9a92, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1])
      swing(
        0.45 * s,
        0,
        0.28,
        s * 1.8,
        { title: ['Open the meter cupboard', 'Close the meter cupboard'], sound: 'cupboard', kind: 'cupboard', time: 0.5, reach: 1.8 },
        () => {
          box(0.225 * s, 0, 0.28, 0.44, 1.1, 0.02, 0x56685e, 'wood');
          box(0.4 * s, 0, 0.3, 0.02, 0.07, 0.02, 0x9a8a5a, 'white', 0, 0, 0, 'metal');
        },
      );
  });
  solid(x, y, z - 0.15, 0.92, 1.12, 0.3);
}

// The market's side of the yard: crates, a hand truck, pumpkins.
function market() {
  const r = variation(4601);
  label('y46stencil', 'HUDSON MARKET • NY', '#a88a5e', '#3a2e22', 'Arial', 8);
  // Crates stacked against the fence to 44, in three columns.
  for (let col = 0; col < 3; col++)
    for (let k = 0; k < 4 - col; k++) {
      const x = -4.62,
        z = -15.4 - col * 0.5,
        y = 0.15 + k * 0.3,
        t = r(-0.08, 0.08);
      group(x + r(-0.03, 0.03), y, z, pi / 2 + t, () => {
        for (const s of [-1, 1]) box(0, 0, 0.2 * s, 0.48, 0.28, 0.02, crate[(k + col) % 4], 'wood');
        for (const s of [-1, 1]) box(0.235 * s, 0, 0, 0.02, 0.28, 0.38, crate[(k + col + 1) % 4], 'wood');
        box(0, -0.13, 0, 0.46, 0.015, 0.38, crate[k % 4], 'wood');
        plane(0, 0, 0.212, 0.3, 0.04, 0xffffff, 'y46stencil', 0, 0, 0, 'sign');
      });
    }
  solid(-4.62, 0.6, -15.9, 0.42, 1.2, 1.5);
  // The hand truck, leaning on them.
  group(-4.1, 0, -15.3, 0.2, () => {
    for (const s of [-1, 1]) line(0.2 * s, 0.05, 0.05, 0.18 * s, 1.28, -0.2, 0.015, 0xb83a28, 'pole', 'white', 'metal');
    for (let k = 0; k < 3; k++) line(-0.2, 0.3 + k * 0.35, 0.03 - k * 0.07, 0.2, 0.3 + k * 0.35, 0.03 - k * 0.07, 0.01, 0xb83a28, 'pole', 'white', 'metal');
    box(0, 0.015, 0.14, 0.4, 0.01, 0.2, 0x6a6a64, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) add('pole', 0.25 * s, 0.11, 0.0, 0.22, 0.06, 0.22, 0x1a1a1a, 'white', 0, 0, pi / 2);
  });
  solid(-4.1, 0.6, -15.3, 0.5, 1.2, 0.4);
  // Pumpkins not sold for Saturday, on a pallet; one has split.
  group(-2.6, 0, -16.95, 0.1, () => {
    for (let i = -3; i <= 3; i++) box(i * 0.17, 0.1, 0, 0.14, 0.03, 1.0, 0xa08a6a, 'wood');
    for (const s of [-1, 0, 1]) box(0, 0.045, s * 0.42, 1.2, 0.09, 0.09, 0x8a7656, 'wood');
    for (let k = 0; k < 7; k++) {
      const u = r(-0.45, 0.45),
        v = r(-0.38, 0.38),
        s = r(0.22, 0.36);
      ball(u, 0.115 + s * 0.36, v, s, s * 0.72, s, [0xd8701c, 0xc8601a, 0xe08a2a, 0xb85a18][k % 4]);
      line(u, 0.115 + s * 0.7, v, u + 0.02, 0.115 + s * 0.8, v + 0.01, 0.012, 0x5a6a2a);
    }
    ball(0.3, 0.2, 0.3, 0.12, 0.05, 0.1, 0xe8b04a);
  });
  solid(-2.6, 0.35, -16.95, 1.2, 0.7, 1.0);
  // The glass, sorted, three crates by the bin bay.
  for (let k = 0; k < 3; k++) {
    const x = -4.55,
      z = -11.45 - k * 0.0,
      y = 0.17 + k * 0.33;
    group(x, y, z - 0.05, 0, () => {
      box(0, 0, 0, 0.52, 0.32, 0.36, [0x2e6a3e, 0x2e4a7a, 0x3a3a3a][k], 'white');
      for (let j = 0; j < 8; j++)
        pole(-0.18 + (j % 4) * 0.12, 0.18, -0.08 + Math.floor(j / 4) * 0.16, 0.03, 0.22, [0x2a5a2a, 0x6a3a1a, 0xd8e2dc][k], 'white', 'bottleglass');
    });
  }
  solid(-4.55, 0.5, -11.5, 0.52, 1.0, 0.36);
  // A coiled hose on a bracket, and a bag of rock salt waiting for winter.
  for (let k = 0; k < 5; k++) ring(2.4, 0.9, -11.12, 0.2 + k * 0.012, 0.011, 0x2a3a2a, 0, 0);
  box(-1.85, 0.2, -11.45, 0.4, 0.4, 0.25, 0xdcd4c0, 'paper', 0.1);
  solid(-1.85, 0.2, -11.45, 0.4, 0.4, 0.25);
}

// Fern's stand of street weeds raised from seed, by the fence to 48.
function stand() {
  const r = variation(4611);
  const x = 4.55;
  for (let k = 0; k < 3; k++) {
    const y = 0.12 + k * 0.32,
      dx = -k * 0.2;
    box(x + dx, y, -14.0, 0.34, 0.03, 1.6, 0x8a7a62, 'wood');
    for (const z of [-13.3, -14.7]) box(x + dx, y / 2, z, 0.2, y, 0.1, 0x8a4a36, 'fieldRed');
  }
  solid(x - 0.2, 0.36, -14.0, 0.75, 0.72, 1.6);
  const kinds = ['cutting', 'grass', 'thyme', 'cutting', 'spent', 'bulbs'];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 6; i++) pot(r, x - k * 0.2 + r(-0.04, 0.04), -13.35 - i * 0.26, r(0.08, 0.14), kinds[(i + k) % 6], 0.135 + k * 0.32);
  // The plantain, the chicory and the mugwort: stakes in the trays.
  label('y46stakes', 'plantain|chicory|mugwort', '#e8e0c8', '#2a3a2a', 'hand:fern:pencil', 3);
  plane(x + 0.05, 0.25, -12.92, 0.12, 0.12, 0xffffff, 'y46stakes', -pi / 2, 0, 0, 'sign');
}

// The rain barrel: the tap runs, and on the water is the short lease's
// crossing, a landing stage on the rim and a raft on a line.
function barrel() {
  const cx = 2.403,
    cz = -15.822,
    a = 0.515;
  const at = (u, y, v) => [cx + u * cos(a) + v * sin(a), y, cz - u * sin(a) + v * cos(a)];
  // The stream from the brass tap.
  const [sx, , sz] = at(0, 0, 0.452);
  mover(
    sx,
    0.246,
    sz,
    (m, s) => m.makeScale(1, Math.max(0.002, s), 1),
    {
      title: ['Open the barrel tap', 'Close the barrel tap'],
      sound: 'metal',
      kind: 'tap',
      time: 0.4,
      reach: 1.5,
      hit: [...at(0, 0.36, 0.38), 0.14, 0.14, 0.14],
    },
    () => pole(sx, 0.123, sz, 0.005, 0.246, 0xcfe0e2, 'white', 'dew'),
  );
  // Where it drips when shut: a puddle in a hollow of the flag, a bead
  // hanging from the spout.
  pole(sx, 0.002, sz, 0.09, 0.002, 0x4a5a5e, 'white', 'dew');
  ball(sx, 0.236, sz, 0.008, 0.01, 0.008, 0xd8e8ea, 'white', 'dew');
  silver(sx + 0.12, 0.001, sz + 0.08, 0.03, 0.02, 0.012, 0x5d7a2a);
  silver(sx - 0.1, 0.001, sz + 0.12, 0.02, 0.016, 0.01, 0x6f8a36);
  // The landing stage: a clothes peg and four lolly sticks lashed with
  // thread to the rim, a ladder of matchsticks down to the water.
  group(...at(0, 1.215, -0.3), pi + a, () => {
    for (let k = 0; k < 4; k++) box(-0.03 + k * 0.02, 0.004, 0.02, 0.018, 0.002, 0.11, 0xe2cfa0, 'wood');
    box(0, -0.008, -0.01, 0.1, 0.014, 0.012, 0xc8b088, 'wood');
    for (let k = 0; k < 6; k++) box(0, -0.02 - k * 0.012, 0.06, 0.04, 0.002, 0.004, 0xd8b878, 'wood');
    for (const s of [-1, 1]) line(0.02 * s, 0, 0.06, 0.02 * s, -0.09, 0.064, 0.0012, 0x8a6a4a, 'twig');
    pole(-0.045, 0.025, 0.07, 0.002, 0.05, 0x8a6a4a);
    // The fare card: a corner cut from a seed packet, lettered.
    plane(-0.045, 0.045, 0.072, 0.03, 0.022, 0xffffff, 'y46fare', 0, 0, 0, 'sign');
  });
  label('y46fare', 'CROSSING|one seed|not after dark|mended 77 • 94 • 19', '#e6d6a8', '#3a2a1a', 'hand:o pell', 1.4);
  // The raft: half a wine cork and a match for a mast, on a thread across.
  const [rx, , rz] = at(0.05, 0, -0.05);
  group(rx, 1.12, rz, 0.4, () => {
    add('pole', 0, 0.006, 0, 0.024, 0.012, 0.044, 0xc89a6a, 'white', 0, 0, pi / 2);
    line(0, 0.012, 0, 0, 0.05, 0, 0.001, 0xd8b878, 'twig');
    plane(0.008, 0.038, 0, 0.016, 0.02, 0xe8dcc0, 'white', pi / 2, 0, 0, 'linen');
  });
  line(...at(0, 1.2, -0.3), ...at(0, 1.2, 0.3), 0.0005, 0xd8d0c0, 'twig');
}

// A lamp over the hatch on the rear wall; it switches at its own chain.
function lamp() {
  const x = 1.35,
    y = 2.1,
    z = -11.12;
  box(x, y + 0.12, z - 0.05, 0.12, 0.05, 0.1, steel, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 4; k++) line(x - 0.06 + k * 0.04, y + 0.1, z - 0.1, x - 0.06 + k * 0.04, y - 0.08, z - 0.1, 0.003, steel, 'pole', 'white', 'metal');
  const glass = capture(() => ball(x, y, z - 0.1, 0.1, 0.16, 0.1, 0xffd28a, 'white', 'glow'));
  line(x + 0.05, y + 0.1, z - 0.1, x + 0.05, y - 0.35, z - 0.12, 0.0012, 0x8a8a84, 'twig');
  let on = true;
  touch(x, y - 0.05, z - 0.12, 0.2, 2.2, () => (on ? 'Switch off' : 'Switch on'), (audio) => {
    on = !on;
    for (const p of glass) tintPart(p, on ? 1 : 0.11);
    audio.hand('switch', on);
    worked.listen?.('lamp', { yard: 46, on });
  });
}

// Hops on strings up the back wall, and the north corner's commons.
function greenery() {
  for (let k = 0; k < 5; k++) {
    line(1.95 + k * 0.5, 0.45, -17.84, 2.1 + k * 0.5, 2.1, -17.84, 0.0008, 0xc8b88a, 'twig');
    group(2.0 + k * 0.5, 0, -17.82, 0, () => creeper(0, 0, 0, 1.9, 4620 + k, k % 2 === 1));
  }
  const r = variation(4631);
  for (let k = 0; k < 36; k++) {
    const t = r(0, pi / 2),
      d = r(0, 0.38) ** 1.4,
      s = r(0.008, 0.026);
    silver(-4.92 + d * cos(t), 0.001, -17.84 + d * sin(t), s, s * r(0.6, 1), s * 0.5, [0x5d7a2a, 0x6f8a36, 0x4d6420][k % 3]);
  }
}

export function yard46() {
  hatch();
  meters();
  market();
  stand();
  barrel();
  lamp();
  greenery();
}
