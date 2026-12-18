// Brass & Bell, 51 Hudson: the things in the shop that answer a hand. The
// bank of thirty-six parts drawers, the floor safe behind the counter and
// its key, the music box on the sideboard, the repair book on the counter,
// the shortwave on the chest, the counter lamp, the Ferrara barber's clock
// on the back wall. Everything here is built in the shop's own frame
// (origin at the middle of the shopfront, +z toward the street).
import { add, box, ball, pole, line, ring, plane, solid, wall, group, point, canvas, animateParts, pi } from '../render.js';
import { brass, cream, iron, glow, steam } from '../block.js';
import { slide, swing, worked } from '../works.js';
import { touch, touchKey } from '../touch.js';
import { scope } from '../peephole.js';
import { hand, write } from '../handwriting.js';
import { timeOfDay } from '../time.js';
import { bench } from './strikes.js';
import { runningWatch } from './escapement.js';
import { kneehole } from './kneehole.js';
import { timeTaken } from './timetaken.js';

const { sin, cos, floor } = Math;
const walnut = 0x5b2f1d,
  oak = 0x9a6a3f,
  gilt = 0xc99a45,
  felt = 0x2d4a3f,
  glassy = 0xcfdcdc,
  steel = 0x8c949a,
  blued = 0x2b3d73,
  ruby = 0x8a233e,
  paper = 0xeee4cc;
const egg = (id, name, line) => worked.listen?.('egg', { id, name, line });
// A private generator: never the global one.
const hash = (i) => {
  const v = sin(i * 12.9898 + 4.1414) * 43758.5453;
  return v - floor(v);
};
const writer = 'brass and bell bench';

// What each of the thirty-six drawers holds: the label in the bench's hand
// and the kind of thing laid in it. Column by column, top to bottom.
const drawers = [
  ['Crystals 36–38', 'crystal'], ['Crystals 40–44', 'crystal'], ['Crystals, domed', 'crystal'],
  ['Hands, Breguet', 'hands'], ['Hands, spade', 'hands'], ['Seconds hands', 'hands'],
  ['Crowns 5–6 mm', 'crown'], ['Stems & crowns', 'crown'], ['Mainsprings 10′', 'spring'],
  ['Mainsprings 12–16′', 'spring'], ['Clicks', 'screw'], ['Case backs, no no.', 'dial'],
  ['Balance staffs', 'screw'], ['Hairsprings Elgin', 'spring'], ['Jewels, set', 'jewel'],
  ['Plate screws', 'screw'], ['Case screws', 'screw'], ['Keys 3–7', 'key'],
  ['Keys 8–14', 'key'], ['Suspension springs', 'spring'], ['Bushings', 'jewel'],
  ['Clock hands, pairs', 'hands'], ['Gongs & rods', 'rod'], ['Carriage bells', 'bell'],
  ['Cuckoo bellows', 'paper'], ['Cuckoo birds', 'bird'], ['Fusee chain', 'chain'],
  ['Dials, enamel', 'dial'], ['Dials, paper', 'paper'], ['Lantern pinions', 'wheel'],
  ['Escape wheels', 'escape'], ['Click wheels', 'wheel'], ['Lead shot', 'shot'],
  ['Movements, parts', 'wheel'], ['Odd', 'odd'], ['Dr. Lantos — leave', 'lantos'],
];
const state = { key: false },
  items = [];
// A turned piece on its side: rx about x, rz about z.
const rod = (x, y, z, r, h, c, mode = 'metal', rx = pi / 2, rz = 0) => add('pole', x, y, z, r * 2, h, r * 2, c, 'white', rx, 0, rz, mode);

function labels() {
  drawers.forEach(([text], i) =>
    canvas(
      'bbDrawer' + i,
      160,
      52,
      (c, w, h) => {
        c.fillStyle = '#efe2c2';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#2a2220';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.font = hand(writer, 26, 'pen');
        c.fillText(text, w / 2, h / 2 + 2, w - 12);
      },
      false,
      8400,
    ),
  );
}
// The contents of one drawer, laid in its tray. (0, 0, 0) is the tray's
// floor at its middle; the tray is 0.6 m wide and 0.38 m deep, toward -z.
function contents(kind, i) {
  const r = (k) => hash(i * 31 + k);
  for (const x of [-0.1, 0.1]) box(x, 0.025, -0.19, 0.006, 0.05, 0.37, oak, 'wood');
  for (let k = 0; k < 3; k++) {
    const X = -0.2 + k * 0.2;
    for (let j = 0; j < 4; j++) {
      const x = X + (r(k * 4 + j) - 0.5) * 0.1,
        z = -0.05 - j * 0.09 + (r(k * 7 + j) - 0.5) * 0.03,
        a = r(j * 13 + k) * pi * 2;
      if (kind === 'crystal') {
        for (let s = 0; s < 3; s++) pole(x, 0.002 + s * 0.0022, z, 0.016 + 0.004 * k, 0.0018, glassy, 'white', 'vitrine');
      } else if (kind === 'hands') {
        for (let s = 0; s < 3; s++)
          box(x + s * 0.012, 0.0012, z, 0.0025, 0.0006, 0.03 + 0.01 * s, s ? blued : iron, 'white', a * 0.1, 0, 0, 'metal');
      } else if (kind === 'crown') {
        pole(x, 0.004, z, 0.0034, 0.006, gilt, 'white', 'metal');
        if (j % 2) line(x, 0.003, z, x + 0.02, 0.003, z, 0.0008, steel);
      } else if (kind === 'spring') {
        for (let s = 0; s < 5; s++) ring(x, 0.0015, z, 0.007 + s * 0.0022, 0.0006, s % 2 ? 0x6b6e73 : steel, pi / 2, 0, 'metal');
      } else if (kind === 'screw' || kind === 'jewel' || kind === 'shot') {
        // A small tin, its lid beside it.
        pole(x, 0.007, z, 0.017, 0.014, j % 2 ? 0x8f8a7c : 0x6f6a5d, 'white', 'metal');
        for (let s = 0; s < 6; s++)
          ball(x + (r(s + 40) - 0.5) * 0.02, 0.0148, z + (r(s + 50) - 0.5) * 0.02, 0.0024, 0.0016, 0.0024,
            kind === 'jewel' ? ruby : kind === 'shot' ? 0x5d6064 : steel);
      } else if (kind === 'key') {
        pole(x, 0.003, z, 0.006, 0.005, gilt, 'white', 'metal');
        line(x, 0.003, z, x, 0.003, z - 0.03, 0.0022, brass);
        ring(x, 0.003, z - 0.034, 0.008, 0.0018, brass, pi / 2, 0, 'metal');
      } else if (kind === 'rod') {
        line(x - 0.05, 0.003, z, x + 0.05, 0.003, z, 0.0018, j % 2 ? 0x8d7f5c : steel);
      } else if (kind === 'bell') {
        ball(x, 0.008, z, 0.018, 0.012, 0.018, j % 2 ? gilt : steel, 'white', 'metal');
      } else if (kind === 'paper') {
        box(x, 0.002 + j * 0.0008, z, 0.07, 0.0012, 0.05, j % 2 ? paper : 0xd9c7a2, 'white', a * 0.05);
      } else if (kind === 'bird') {
        ball(x, 0.01, z, 0.012, 0.012, 0.022, 0x946445);
        ball(x, 0.016, z + 0.012, 0.008, 0.008, 0.008, 0x362626);
      } else if (kind === 'chain') {
        for (let s = 0; s < 8; s++) box(x - 0.04 + s * 0.011, 0.001, z, 0.012, 0.0012, 0.0024, steel, 'white', 0, 0, 0, 'metal');
      } else if (kind === 'dial') {
        pole(x, 0.0015, z, 0.019, 0.002, j % 2 ? 0xf1ead8 : 0xe7dcc0, 'white', 'porcelain');
      } else if (kind === 'wheel' || kind === 'escape') {
        if (kind === 'escape' && k === 1 && j === 0) {
          // One paper envelope, the place for a 992 B wheel, empty.
          box(x, 0.0012, z, 0.05, 0.0014, 0.034, 0xe7d6ae);
          continue;
        }
        ring(x, 0.002, z, 0.012, 0.0016, j % 2 ? gilt : 0xb08d52, pi / 2, 0, 'metal');
        pole(x, 0.002, z, 0.0016, 0.004, steel, 'white', 'metal');
      } else if (kind === 'odd') {
        // A bit of everything that came in with something else.
        if (k === 1 && j === 1) continue;
        const pick = (k * 4 + j) % 5;
        if (pick === 0) pole(x, 0.001, z, 0.011, 0.0015, 0xc8b07a, 'white', 'metal');
        else if (pick === 1) ball(x, 0.004, z, 0.007, 0.006, 0.007, 0x3a2e2a);
        else if (pick === 2) line(x, 0.002, z, x + 0.03, 0.002, z + 0.01, 0.0012, brass);
        else if (pick === 3) box(x, 0.002, z, 0.03, 0.003, 0.02, 0x6a4b2e, 'wood');
        else ring(x, 0.002, z, 0.009, 0.0016, steel, pi / 2, 0, 'metal');
      } else if (kind === 'lantos') {
        // Dr. Lantos's own drawer, kept as he left it: his tools, wrapped.
        if (j > 1) continue;
        box(x, 0.006, z - 0.04, 0.05, 0.012, 0.16, 0x7a4a3a, 'white', 0, 0, 0, 'velvet');
        line(x - 0.012, 0.014, z - 0.1, x - 0.012, 0.014, z + 0.02, 0.0016, steel);
        line(x + 0.012, 0.014, z - 0.1, x + 0.012, 0.014, z + 0.02, 0.0012, steel);
      }
    }
  }
}
function drawerBank() {
  labels();
  for (let col = 0; col < 3; col++) {
    const x = -3.721 + col * 0.727;
    wall(x, 1.19, -7.202, 0.706, 2.38, 0.888, walnut, 'wood');
    for (let j = 0; j < 12; j++) {
      const i = col * 12 + j,
        y = 0.134 + 0.19 * (11 - j),
        [, kind] = drawers[i];
      items[i] = slide(
        x,
        y,
        -6.753,
        [0, 0, 0.3],
        {
          title: ['Open drawer', 'Close drawer'],
          sound: 'drawer',
          time: 0.38,
          reach: 1.6,
          range: 6,
          then:
            kind === 'lantos'
              ? (open) =>
                  open && egg('bb-lantos', 'Kept as he left it', 'Opened the drawer at Brass & Bell that nobody has emptied since Dr. Lantos.')
              : undefined,
        },
        () => group(x, y, -6.753, 0, () => {
          box(0, 0, 0, 0.662, 0.167, 0.063, oak, 'wood');
          box(0, 0, 0.034, 0.192, 0.07, 0.006, gilt, 'white', 0, 0, 0, 'metal');
          plane(0, 0, 0.0375, 0.15, 0.048, 0xffffff, 'bbDrawer' + i, 0, 0, 0, 'sign');
          rod(0, -0.048, 0.042, 0.009, 0.016, gilt);
          // The tray behind the front.
          box(0, -0.072, -0.22, 0.62, 0.008, 0.4, 0x7a5434, 'wood');
          for (const s of [-1, 1]) box(0.306 * s, -0.035, -0.22, 0.008, 0.07, 0.4, 0x7a5434, 'wood');
          box(0, -0.035, -0.418, 0.62, 0.07, 0.008, 0x7a5434, 'wood');
          group(0, -0.068, 0, 0, () => contents(kind, i));
        }),
      );
    }
  }
}
// The spare safe key, on a tag, hung on a hook inside the regulator's case
// beside the crank. Taken, it is gone from the hook and the safe opens to it.
function safeKey(x, y, z) {
  animateParts(
    x,
    y,
    z,
    (m) => (state.key ? m.makeScale(1e-4, 1e-4, 1e-4) : m.identity()),
    () => {
      ring(x, y, z, 0.011, 0.003, 0x8c6a35, 0, 0, 'metal');
      line(x, y - 0.011, z, x, y - 0.07, z, 0.0035, 0x8c6a35);
      box(x + 0.005, y - 0.066, z, 0.012, 0.009, 0.004, 0x8c6a35, 'white', 0, 0, 0, 'metal');
      line(x, y + 0.006, z + 0.002, x - 0.012, y - 0.03, z + 0.004, 0.0006, 0xb8a888);
      box(x - 0.016, y - 0.05, z + 0.004, 0.03, 0.045, 0.001, 0xd8c38f, 'white', 0, 0, 0.12);
    },
    6,
  );
}
function floorSafe() {
  // A small iron safe under the counter, its door toward the bench side.
  group(2.36, 0, -2.5, pi, () => {
    const g = 0x24352d,
      w = 0.5,
      h = 0.58,
      d = 0.46;
    solid(0, h / 2, 0, w, h, d);
    box(0, h / 2, -d / 2 + 0.02, w, h, 0.04, g, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) box((s * (w - 0.04)) / 2, h / 2, 0, 0.04, h, d, g, 'white', 0, 0, 0, 'metal');
    box(0, h - 0.02, 0, w, 0.04, d, g, 'white', 0, 0, 0, 'metal');
    box(0, 0.03, 0, w, 0.06, d, g, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) box(s * 0.2, 0.012, 0.16 * s, 0.05, 0.024, 0.05, 0x1a1a1a, 'white', 0, 0, 0, 'metal');
    // Inside: a shelf, the night's cash bag, papers of stones, a watch in
    // a chamois, the appraisal book.
    box(0, 0.32, 0.01, w - 0.09, 0.012, d - 0.07, 0x3d3a33, 'white', 0, 0, 0, 'metal');
    box(-0.08, 0.1, -0.02, 0.2, 0.08, 0.15, 0x7b6a4a, 'white', 0, 0, 0, 'velvet');
    box(-0.08, 0.142, -0.02, 0.06, 0.008, 0.14, 0x4f4532);
    for (let k = 0; k < 4; k++) box(0.12, 0.068 + k * 0.006, 0.02 - k * 0.01, 0.07, 0.005, 0.045, k % 2 ? 0xf5f1e6 : 0xdde4f0, 'white', k * 0.2);
    ball(0.1, 0.35, 0.05, 0.06, 0.025, 0.05, 0xc9b48a, 'white', 'velvet');
    pole(0.1, 0.364, 0.05, 0.02, 0.006, gilt, 'white', 'metal');
    box(-0.08, 0.36, -0.03, 0.17, 0.05, 0.24, 0x3b2a22, 'wood');
    box(-0.08, 0.386, -0.03, 0.16, 0.002, 0.23, paper);
    const door = swing(
      -w / 2 + 0.01,
      0,
      d / 2,
      -1.75,
      {
        title: ['Open the safe', 'Close the safe', 'Try the safe'],
        sound: 'none',
        time: 0.9,
        reach: 1.9,
        range: 6,
        hit: [0, h / 2, d / 2 + 0.03, w, h, 0.04],
        then(open, audio, notify) {
          audio.safe(open);
          if (open && !state.opened) {
            state.opened = true;
            egg('bb-safe', 'Under the counter', 'Found the spare key inside the regulator and opened the floor safe at Brass & Bell.');
          }
        },
      },
      () => group(-w / 2 + 0.01, 0, d / 2, 0, () => {
        box(w / 2 - 0.01, h / 2, 0.02, w - 0.02, h - 0.02, 0.04, 0x2b4036, 'white', 0, 0, 0, 'metal');
        box(w / 2 - 0.01, h / 2, 0.042, w - 0.1, h - 0.1, 0.004, 0x1f2f28, 'white', 0, 0, 0, 'metal');
        rod(w / 2 + 0.05, h / 2 + 0.07, 0.05, 0.038, 0.02, 0x9a8f78);
        ring(w / 2 + 0.05, h / 2 + 0.07, 0.06, 0.04, 0.004, gilt);
        line(w / 2 + 0.05, h / 2 - 0.08, 0.05, w / 2 + 0.05, h / 2 - 0.08, 0.075, 0.008, gilt);
        box(w / 2 + 0.05, h / 2 - 0.08, 0.078, 0.11, 0.014, 0.014, gilt, 'white', 0, 0, 0, 'metal');
        box(w / 2 + 0.05, h / 2 - 0.2, 0.044, 0.026, 0.04, 0.004, 0x111111);
        plane(w / 2 - 0.01, h - 0.07, 0.0425, 0.24, 0.035, 0xc2a35a, 'white');
      }),
    );
    door.locked = 'Locked. A keyhole under the handle, and no key in it.';
    state.door = door;
  });
}
// The key's hook in the regulator, and a way to take it once the door is open.
function keyTouch() {
  group(4.848, 0, -5.609, -pi / 2, () => {
    safeKey(-0.245, 1.62, 0.1);
    add('pole', -0.245, 1.632, 0.085, 0.006, 0.04, 0.006, brass, 'white', pi / 2);
    const take = touchKey(-0.245, 1.58, 0.375, 0.07, 0.14, 0.03, 1.6, 'Take the key', (audio, notify) => {
      state.key = true;
      audio.hand('key', true);
      if (state.door) state.door.locked = null;
      notify('A key on a card tag: “floor safe — spare”.', 3200);
    });
    take.available = () => !state.key && bench.regulator?.state.goal === 1 && bench.regulator.state.s > 0.9;
    take.fine = 0.5;
  });
}
const drawerOpen = (i) => items[i]?.state.goal === 1 && items[i].state.s > 0.9;

function musicBox() {
  // A rosewood cylinder box, Swiss, lid hinged at the back. Opened, the
  // cylinder turns and the comb plays its tune through once.
  group(4.06, 1.124, -7.16, 0.12, () => {
    box(0, 0.045, 0, 0.26, 0.09, 0.15, 0x4a2418, 'wood');
    box(0, 0.002, 0, 0.27, 0.004, 0.16, 0x2e160f, 'wood');
    box(0, 0.087, 0, 0.24, 0.004, 0.13, 0x6a3c22, 'wood');
    // The comb, the cylinder and its pins, under glass.
    for (let k = 0; k < 18; k++) box(-0.08 + k * 0.0094, 0.08, 0.025, 0.006, 0.002, 0.05, 0xc7c5bb, 'white', 0, 0, 0, 'metal');
    animateParts(
      0,
      0.082,
      -0.025,
      (m, t) => {
        const age = (performance.now() - bench.box) / 1000;
        m.makeRotationX(age < 11 ? -age * 0.6 : -6.6);
      },
      () => {
        rod(0, 0.082, -0.025, 0.018, 0.18, gilt, 'metal', 0, pi / 2);
        for (let k = 0; k < 40; k++) {
          const a = hash(k + 700) * pi * 2;
          ball(-0.085 + hash(k + 800) * 0.17, 0.082 + 0.019 * cos(a), -0.025 + 0.019 * sin(a), 0.0012, 0.0012, 0.0012, steel);
        }
      },
      6,
    );
    swing(
      0,
      0.09,
      -0.075,
      -1.75,
      {
        axis: 'x',
        title: ['Open the music box', 'Close the music box'],
        sound: 'lid',
        time: 0.6,
        reach: 1.5,
        range: 6,
        then(open, audio) {
          if (!open) return;
          bench.box = performance.now();
          audio.musicBox();
          egg('bb-music', 'Waltz', 'Opened the music box on the sideboard at Brass & Bell and let it play.');
        },
      },
      () => group(0, 0.09, -0.075, 0, () => {
        box(0, 0.006, 0.075, 0.262, 0.014, 0.152, 0x4a2418, 'wood');
        box(0, 0.014, 0.075, 0.16, 0.002, 0.08, 0xc09858, 'wood');
        plane(0, -0.0015, 0.075, 0.2, 0.1, 0xffffff, 'bbBoxLid', 0, pi / 2, 0);
      }),
    );
  });
  canvas(
    'bbBoxLid',
    300,
    150,
    (c, w, h) => {
      c.fillStyle = '#e8dcbd';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#6b4a2b';
      c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#3a2618';
      c.textAlign = 'center';
      c.font = 'italic bold 15px Georgia';
      c.fillText('B. A. Bremond — Genève', w / 2, 34);
      c.font = '13px Georgia';
      ['1 Le Beau Danube Bleu ...... Strauss', '2 (cylinder worn, plays 1 only)'].forEach((s, i) =>
        c.fillText(s, w / 2, 66 + i * 22),
      );
      c.font = hand(writer, 20, 'pencil');
      c.fillText('No. 344 · comb re-tuned, 2 teeth · $310', w / 2, 124, w - 20);
    },
    false,
    30000,
  );
}

// The repair book: open on the counter glass at today's page. The same
// two pages are what is read when the eye is put to it.
function repairBook() {
  const left = [
    'Oct 26  Mon',
    '347  R. Ellison · Seiko auto · new crown & stem · $60 · ready Thu',
    '348  Lenox Books (Gita) · wall clock, Junghans · clean · est $25 pd',
    '349  Walk-in · strap only · $18 cash',
    'Oct 27  Tue',
    '350  Asha Rao · carriage clock, gong loose · $45',
    '351  Pratt Bros. (movers) · dropped regulator, case only, see photos',
    '352  Ed Vega · Hamilton 992 B · clean, oil, regulate · esc. wheel LOST',
    '        on bench — reordered from Melzer, Tues. Call when in.',
    '353  P.S. 3 office · school clock · battery — sent away',
  ];
  const right = [
    'Oct 28  Wed',
    '354  Night Owl (Vic) · bar clock · runs 6 min fast a day · $40',
    '355  Mrs. Hall · insurer called re 314. Gave case no. 26-104 again.',
    '356  Lupo estate · Ferrara barber clock (reverse) · bushings · hold',
    'Oct 29  Thu',
    '289  Benedetto · Waltham 1938 · regulated · READY  (not collected)',
    '357  D. Ruiz · Timex · told him no',
    '358  Night Fare (film) · 6 pocket watches to hire, Fri–Sat',
    '        $30 a day each, deposit $200 — ask for Polaroids back',
    'Set the shop back Sun 2 a.m. Tall case last, it sulks.',
  ];
  [left, right].forEach((rows, k) =>
    canvas(
      'bbBook' + k,
      420,
      560,
      (c, w, h) => {
        c.fillStyle = '#f2ead6';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#9fb3c8';
        c.lineWidth = 1;
        for (let y = 60; y < h - 20; y += 26) {
          c.beginPath();
          c.moveTo(10, y);
          c.lineTo(w - 10, y);
          c.stroke();
        }
        c.strokeStyle = '#d08a8a';
        c.beginPath();
        c.moveTo(48, 20);
        c.lineTo(48, h - 10);
        c.stroke();
        c.fillStyle = '#3a3a3a';
        c.font = 'bold 13px Georgia';
        c.fillText('BRASS & BELL — REPAIRS', 58, 30);
        c.fillStyle = '#1d2a44';
        let y = 56;
        for (const s of rows) {
          const day = /^Oct|^Set/.test(s);
          write(c, s, day ? 12 : 16, y, { who: writer, px: day ? 21 : 17, width: w - 26, tool: 'pen' });
          y += /^ {2,}/.test(s) ? 26 : day ? 30 : 42;
        }
      },
      false,
      190000,
    ),
  );
  group(2.2, 1.214, -1.86, -0.06, () => {
    box(0, 0.006, 0, 0.44, 0.012, 0.3, 0x3a2a24, 'wood');
    plane(-0.105, 0.0135, 0, 0.2, 0.28, 0xffffff, 'bbBook0', 0, -pi / 2, 0.03);
    plane(0.105, 0.0135, 0, 0.2, 0.28, 0xffffff, 'bbBook1', 0, -pi / 2, -0.03);
    line(0, 0.0135, -0.14, 0, 0.0135, 0.14, 0.003, 0x2a1d16);
    // A pencil in the gutter.
    line(0.02, 0.016, -0.08, 0.05, 0.016, 0.07, 0.0035, 0xc79a2a);
    scope(0, 0.02, 0, {
      kind: 'slide',
      slides: ['bbBook0', 'bbBook1'],
      title: ['Read the repair book', 'Close the book'],
      box: [0.44, 0.05, 0.3],
      reach: 1.4,
      id: 'bb-book',
      sound: 'paper',
    });
  });
}

function shortwave() {
  // A shortwave receiver on the chest under the wall clocks, kept on the
  // time station to set the shop by.
  group(-4.56, 1.248, -4.7, pi / 2, () => {
    box(0, 0.11, 0, 0.42, 0.22, 0.22, 0x2f2a25, 'white', 0, 0, 0, 'metal');
    box(0, 0.13, 0.112, 0.25, 0.08, 0.004, 0xd9c48e);
    for (let k = 0; k < 9; k++) box(-0.1 + k * 0.025, 0.13, 0.115, 0.002, k % 2 ? 0.02 : 0.035, 0.002, 0x2a2016);
    for (const s of [-1, 1]) rod(0.16 * s, 0.07, 0.115, 0.022, 0.025, 0x1c1c1c);
    box(0, 0.06, 0.112, 0.16, 0.05, 0.004, 0x403a32, 'white', 0, 0, 0, 'velvet');
    line(0.17, 0.22, -0.05, 0.12, 0.62, -0.08, 0.003, steel);
    animateParts(
      0,
      0.13,
      0.116,
      (m) => m.makeTranslation(bench.signal ? 0.05 : -0.07, 0, 0),
      () => box(0, 0.13, 0.117, 0.003, 0.07, 0.002, 0xb02a1a),
      6,
    );
    touch(0, 0.12, 0.12, 0.16, 1.5, () => (bench.signal ? 'Switch off the shortwave' : 'Switch on the shortwave'), (audio, notify) => {
      bench.signal = !bench.signal;
      audio.hand('switch', bench.signal);
      if (bench.signal) notify('Ten megahertz: a tick for every second.', 2600);
    });
  });
}

function counterLamp() {
  group(0.98, 1.214, -2.0, 0.4, () => {
    pole(0, 0.012, 0, 0.07, 0.024, 0x2a3a30, 'white', 'metal');
    line(0, 0.02, 0, 0.0, 0.32, 0.03, 0.006, brass);
    add('cap', 0, 0.33, 0.08, 0.16, 0.08, 0.16, 0x245a3c, 'white', 0.5, 0, 0, 'metal');
    ball(0, 0.31, 0.09, 0.07, 0.05, 0.07, 0xfff3cc, 'white', 'glow');
    glow(0, 0.3, 0.09, 0.2);
  });
}

// A barber's clock: the dial painted backward and the train reversed, so it
// reads true in the mirror across a barbershop. In for the Lupo estate.
function barberClock() {
  canvas(
    'bbMirror',
    256,
    256,
    (c) => {
      c.translate(128, 128);
      c.scale(-1, 1);
      c.fillStyle = '#efe4c6';
      c.beginPath();
      c.arc(0, 0, 127, 0, pi * 2);
      c.fill();
      c.fillStyle = '#2b241c';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 24px Georgia';
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 96 * sin(a), -96 * cos(a));
      }
      c.font = 'bold 12px Georgia';
      c.fillText('F. FERRARA', 0, 40);
      c.fillText('BARBER', 0, 56);
    },
    false,
    40000,
  );
  canvas(
    'bbBarberTag',
    200,
    120,
    (c, w, h) => {
      c.fillStyle = '#d9c38c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a2220';
      write(c, '356 · Lupo estate|Ferrara barber clock|bushings, clean|HOLD for family', 10, 26, { who: writer, px: 22, width: w - 16, tool: 'pencil' });
    },
    false,
    16000,
  );
  group(-0.12, 2.52, -7.87, 0, () => {
    add('pole', 0, 0, 0.02, 0.34, 0.04, 0.34, 0x3c2416, 'wood', pi / 2);
    ring(0, 0, 0.042, 0.16, 0.008, gilt);
    plane(0, 0, 0.043, 0.3, 0.3, 0xffffff, 'bbMirror');
    for (const [len, period] of [[0.08, 43200], [0.12, 3600]])
      animateParts(
        0,
        0,
        0.05,
        (m, t) => m.makeRotationZ((pi * 2 * (timeOfDay + t + 64)) / period),
        () => box(0, len / 2, 0.05 + len * 0.02, 0.008, len, 0.003, 0x1a1410),
        8,
      );
    rod(0, 0, 0.055, 0.008, 0.008, gilt);
    line(0.1, -0.12, 0.045, 0.13, -0.24, 0.05, 0.0012, 0x6a5a3a);
    plane(0.135, -0.29, 0.052, 0.09, 0.054, 0xffffff, 'bbBarberTag', 0, 0, 0.1);
  });
}

// The cup the watchmaker left on the bench's right pedestal, lid on, and
// the tweezers put down across the mat's edge.
function leftOff() {
  pole(-1.42, 0.938 + 0.055, -2.42, 0.036, 0.11, 0xf2efe6, 'white', 'porcelain');
  pole(-1.42, 0.938 + 0.06, -2.42, 0.0375, 0.045, 0x8a5a32, 'white', 'velvet');
  pole(-1.42, 0.938 + 0.113, -2.42, 0.039, 0.008, 0xf6f3ea, 'white', 'porcelain');
  steam.push([point(-1.41, 1.06, -2.43), 0.05]);
}
export function brassAndBell() {
  leftOff();
  drawerBank();
  keyTouch();
  floorSafe();
  musicBox();
  repairBook();
  shortwave();
  counterLamp();
  barberClock();
  kneehole();
  timeTaken();
  // The running watch on the bench mat, back off, with a loupe beside it.
  runningWatch(-2.585, 0.93826, -1.92);
}
