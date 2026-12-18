// The back yard of 44 Hudson (Side B Records, Ruth Ellison, Clara and Theo,
// Ken and Zoe). Yard frame: x across the lot, -5 the brick wall on the
// south, +5 the fence to 46; z from the rear wall (-11) to the back wall
// (-17.87). See agents/claude/lore/yards-plan.md.
//
// Ken has carried his work down to the deck at the back to write Evelyn
// Glass's eulogy by the last of the light. He has got up and gone in.
import { box, add, solid, plane, group, pole, ball, ring, line, pi, canvas, point, capture, tintPart } from '../render.js';
import { label } from '../block.js';
import { blade, creeper } from '../vines.js';
import { variation } from '../street-trees.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { terrain } from '../perches.js';
import { silver } from '../moss.js';
import { write, hand } from '../handwriting.js';

const { sin, cos } = Math;
const clay = [0xb4643d, 0xa9573a, 0xc27a52, 0x9a5a3e, 0xb98864, 0x8f4a32],
  greens = [0x4f7a39, 0x35603a, 0x6b8a3e, 0x2f5236, 0x7d9147],
  steel = 0x4a4a46,
  deckWood = [0x8a6a4e, 0x7c5d43, 0x93745a, 0x6f533d];
const deck = { x0: 1.9, x1: 4.75, z0: -13.5, z1: -16.75, top: 0.13 };
const table = { x: 3.25, z: -15.1, top: deck.top + 0.743 };

// A flower pot of clay: the rim, the soil and what grows in it. Some stand
// on a warped record from the shop for a saucer.
export function pot(r, x, z, size, kind, y = 0, saucer = false) {
  const h = size * 1.05,
    c = clay[Math.floor(r(0, clay.length))];
  if (saucer) {
    pole(x, y + 0.0015, z, 0.151, 0.003, 0x141313, 'white', 'alloy');
    pole(x, y + 0.0032, z, 0.05, 0.001, [0xd8c27a, 0xb83a2e, 0x2e5c8a][Math.floor(r(0, 3))]);
    y += 0.004;
  }
  add('cap', x, y + h / 2, z, size * 1.12, h, size * 1.12, c, 'stone', pi);
  ring(x, y + h - 0.012, z, size * 0.55, size * 0.045, c, pi / 2);
  pole(x, y + h - 0.02, z, size * 0.5, 0.012, 0x3a2b1f, 'stone');
  if (size > 0.2) solid(x, y + h / 2, z, size, h, size);
  const top = y + h - 0.02;
  if (kind === 'geranium') {
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4 + r(-0.3, 0.3),
        d = r(0.2, 0.5) * size,
        t = top + r(0.08, 0.26) * size * 2;
      line(x, top, z, x + d * cos(a), t, z + d * sin(a), 0.004, 0x5d6b2e, 'twig');
      blade(x + d * cos(a), t, z + d * sin(a), r(0.05, 0.08), 0.07, a, r(-1.3, -0.6), greens[j % 5], 'cordate');
      if (j % 3 === 0)
        for (let k = 0; k < 5; k++)
          ball(x + d * cos(a) + r(-0.02, 0.02), t + 0.05 + r(0, 0.02), z + d * sin(a) + r(-0.02, 0.02), 0.022, 0.018, 0.022, k % 2 ? 0xd2322b : 0xe2483a, 'white', 'petal');
    }
  } else if (kind === 'rosemary' || kind === 'thyme') {
    const n = kind === 'thyme' ? 14 : 9;
    for (let j = 0; j < n; j++) {
      const a = j * 2.4,
        lean = r(0.05, 0.4) * size,
        t = top + (kind === 'thyme' ? r(0.04, 0.09) : r(0.25, 0.55) * size * 2.2);
      line(x, top, z, x + lean * cos(a), t, z + lean * sin(a), 0.003, 0x6b5a3a, 'twig');
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) / 4;
        blade(x + lean * cos(a) * q, top + (t - top) * q, z + lean * sin(a) * q, 0.035, 0.008, a + k * 1.7, 0.6, 0x5e7556, 'lanceolate');
      }
    }
  } else if (kind === 'succulent') {
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4,
        q = j / 13;
      blade(x, top + 0.01, z, size * (0.35 - 0.2 * q), size * 0.16, a, -0.2 - q * 0.9, j % 2 ? 0x7d9a86 : 0x9bb09a, 'lanceolate');
    }
  } else if (kind === 'grass') {
    for (let j = 0; j < 22; j++) {
      const a = j * 2.4;
      blade(x + 0.02 * cos(a), top, z + 0.02 * sin(a), r(0.22, 0.45) * size * 2, 0.012, a, -1.2 + r(0, 0.5), j % 3 ? 0xb0a15a : 0x8f8a4a, 'lanceolate');
    }
  } else if (kind === 'spent') {
    // A tomato left in its pot since August, gone to string.
    for (let j = 0; j < 4; j++) {
      const a = j * 1.9;
      line(x, top, z, x + 0.36 * cos(a) * size, top + 0.5, z + 0.36 * sin(a) * size, 0.004, 0x7b6a3c, 'twig');
      blade(x + 0.1 * cos(a), top + 0.36, z + 0.1 * sin(a), 0.07, 0.05, a, -1.1, 0x8a7a3a, 'cordate');
    }
    line(x + 0.03, top - 0.01, z, x + 0.03, top + 0.62, z, 0.006, 0x9a7a4c, 'twig', 'wood');
    ball(x + 0.06, top + 0.3, z + 0.03, 0.03, 0.028, 0.03, 0xb8402a);
  } else if (kind === 'bulbs') {
    // Planted last Sunday: just the stick in bare soil.
    box(x + 0.02, top + 0.04, z, 0.012, 0.09, 0.002, 0xe8e0c8, 'white', 0.4);
  } else {
    for (let j = 0; j < 5; j++) blade(x, top + 0.01, z, r(0.06, 0.12), 0.06, j * 2.4, -0.7, greens[j % 5], 'cordate');
  }
}

// A slatted café chair, painted, worn through at the seat front.
function chair(paint) {
  for (const s of [-1, 1]) for (const t of [-1, 1]) line(0.19 * s, 0, 0.19 * t, 0.17 * s, 0.45, 0.17 * t, 0.012, steel, 'pole', 'white', 'metal');
  for (const s of [-1, 1]) line(0.17 * s, 0.45, -0.17, 0.18 * s, 0.86, -0.22, 0.011, steel, 'pole', 'white', 'metal');
  for (let k = 0; k < 5; k++) box(0, 0.455, -0.16 + k * 0.08, 0.38, 0.018, 0.065, k === 4 ? 0x9a8a6e : paint, 'wood');
  for (let k = 0; k < 3; k++) box(0, 0.62 + k * 0.09, -0.21, 0.36, 0.06, 0.016, paint, 'wood', 0, -0.1);
}

function deckAndTable() {
  const r = variation(4401);
  const { x0, x1, z0, z1, top } = deck;
  // Old boards on sleepers: one step up off the flags.
  terrain(point((x0 + x1) / 2, 0, (z0 + z1) / 2), point((x0 + x1) / 2 + 1, 0, (z0 + z1) / 2), x1 - x0, z0 - z1, () => top);
  const n = 21;
  for (let i = 0; i < n; i++) {
    const z = z0 - ((i + 0.5) * (z0 - z1)) / n;
    box((x0 + x1) / 2 + r(-0.01, 0.01), top - 0.014, z, x1 - x0 - r(0, 0.03), 0.028, (z0 - z1) / n - 0.008, deckWood[i % 4], 'wood');
  }
  for (const x of [x0 + 0.005, x1 - 0.005]) plane(x, top / 2, (z0 + z1) / 2, z0 - z1, top, 0x5a4636, 'wood', x < 3 ? -pi / 2 : pi / 2);
  for (const z of [z0 - 0.005, z1 + 0.005]) plane((x0 + x1) / 2, top / 2, z, x1 - x0, top, 0x5a4636, 'wood', z > -15 ? 0 : pi);

  // The table: a kitchen table carried down, its top scrubbed grey.
  group(table.x, top, table.z, 0.05, () => {
    box(0, 0.725, 0, 0.92, 0.035, 0.84, 0x9c8f7c, 'wood');
    box(0, 0.68, 0, 0.82, 0.07, 0.74, 0x6e5a44, 'wood');
    for (const s of [-1, 1]) for (const t of [-1, 1]) box(0.39 * s, 0.34, 0.35 * t, 0.05, 0.68, 0.05, 0x6e5a44, 'wood');
  });
  solid(table.x, top + 0.37, table.z, 0.92, 0.74, 0.86);
  // The bench along the fence, with Zoe's cardigan over the end.
  group(4.36, top, -15.1, pi / 2, () => {
    box(0, 0.44, 0, 1.5, 0.045, 0.36, 0x7b6550, 'wood');
    for (const s of [-1, 1]) {
      box(0.66 * s, 0.21, 0, 0.06, 0.42, 0.32, 0x6a5643, 'wood');
      box(0.66 * s, 0.05, 0, 0.06, 0.05, 0.36, 0x6a5643, 'wood');
    }
    box(-0.55, 0.475, 0.02, 0.32, 0.03, 0.3, 0x9a4a2c, 'velvet');
    box(-0.55, 0.3, 0.17, 0.12, 0.34, 0.03, 0x9a4a2c, 'velvet', 0.1);
  });
  solid(4.36, top + 0.24, -15.1, 0.36, 0.48, 1.5);
  // Two chairs drawn up; the third is worked below.
  group(table.x + 0.02, top, table.z - 0.72, pi, () => chair(0x3f6a5e));
  group(table.x - 0.05, top, table.z + 0.74, 0.12, () => chair(0x8a3a2e));
  solid(table.x + 0.02, top + 0.23, table.z - 0.72, 0.42, 0.46, 0.42);
  solid(table.x - 0.05, top + 0.23, table.z + 0.74, 0.42, 0.46, 0.42);
  // Beans's water bowl under the table.
  pole(table.x + 0.1, top + 0.03, table.z + 0.1, 0.09, 0.06, 0x56606a, 'white', 'metal');
  pole(table.x + 0.1, top + 0.05, table.z + 0.1, 0.082, 0.002, 0x5a6a6e, 'white', 'dew');
}

// The writer's chair, pushed back and half turned as he stood up.
function pushedChair() {
  const home = [table.x - 0.62, table.z],
    aside = [table.x - 1.0, table.z + 0.3];
  const dx = home[0] - aside[0],
    dz = home[1] - aside[1];
  mover(
    aside[0],
    deck.top,
    aside[1],
    (m, s) => {
      m.makeRotationY(-0.62 * s);
      m.setPosition(dx * s, 0, dz * s);
    },
    {
      title: ['Push the chair in', 'Pull the chair out'],
      sound: 'thud',
      kind: 'chair',
      time: 0.6,
      reach: 1.6,
      shut: [aside[0], deck.top + 0.23, aside[1], 0.42, 0.46, 0.42],
      ajar: [home[0], deck.top + 0.23, home[1], 0.42, 0.46, 0.42],
    },
    () =>
      group(aside[0], deck.top, aside[1], -pi / 2 + 0.62, () => {
        chair(0xc9b98f);
        // Beans's lead, looped over the back.
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * pi,
            b = ((k + 1) / 8) * pi;
          line(0.12 * cos(a) - 0.04, 0.84 - 0.25 * sin(a), -0.225, 0.12 * cos(b) - 0.04, 0.84 - 0.25 * sin(b), -0.225, 0.006, 0x7a2a22);
        }
        box(0.08, 0.62, -0.225, 0.02, 0.05, 0.012, 0x9a9a92, 'white', 0, 0, 0, 'metal');
      }),
  );
}

// Ken's second draft, written on a yellow pad in his own hand.
const eulogy = [
  'Evelyn',
  'I knew Evelyn Glass for four years, and only between six and seven in the morning.',
  'For the first month I didn’t know her name. I had her down as Frank and Beans, which are her dogs, and she had me down as Buster, which was mine.',
  'Truly irreplaceable.',
  'She was a Rockette for one Christmas, 1961. She said the kicks were nothing. The hard part was the stairs at Radio City in the dark, in heels, with the house lights already down.',
  'She had a plate in her left ankle from a cab on Seventh Avenue in 1979, and it told her rain a day out, closer than the radio.',
  'When Buster was sick she came up four flights eight six times to give him his drops, because my class ran till nine. She wouldn’t take money. She took a lemon from the bowl.',
  'She could write backward. She did the grocery list on the inside of the M20 window, and Lenny took it down from the sidewalk.',
  'Every year she told her son the mustache was a mistake. Danny, she asked me to mention it. I have mentioned it.',
  'The ones at the back in sneakers are the six o’clock people. We went this morning. Frank goes with Ann now, and Beans with me. We go at six.',
];
function papers() {
  canvas(
    'y44eulogy',
    560,
    780,
    (c, w, h) => {
      c.fillStyle = '#efe3a2';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c84a46';
      c.fillRect(58, 0, 1.5, h);
      c.fillStyle = '#7f9fc4';
      for (let y = 74; y < h; y += 27) c.fillRect(0, y, w, 1);
      const ink = '#1d2a4a';
      write(c, '2nd', w - 70, 40, { who: 'ken', px: 20, color: ink });
      let y = 68;
      for (const para of eulogy) {
        const out = write(c, para, 68, y, {
          who: 'ken',
          px: 19,
          leading: 27,
          width: 470,
          color: ink,
          strike: ['Truly', 'irreplaceable', 'eight'],
          insert: ['house'],
          underline: para === 'Evelyn' ? ['Evelyn'] : [],
        });
        y = out.bottom + 27;
      }
      // In the margin, in pencil, later.
      c.save();
      c.translate(40, 560);
      c.rotate(-pi / 2);
      write(c, 'under 4 min — Fr. Walsh', 0, 0, { who: 'ken', px: 17, tool: 'pencil', color: '#55534e' });
      c.restore();
      c.save();
      c.translate(44, 690);
      c.rotate(-pi / 2 + 0.05);
      write(c, 'ask Danny?', 0, 0, { who: 'ken', px: 16, tool: 'pencil', color: '#55534e' });
      c.restore();
    },
    false,
    560 * 780,
  );
  // The proof of the card, off Ken's press this afternoon. Printed.
  canvas(
    'y44card',
    360,
    240,
    (c, w, h) => {
      c.fillStyle = '#f4efe3';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#211d1a';
      c.textAlign = 'center';
      c.font = '30px Georgia';
      c.fillText('EVELYN GLASS', w / 2, 78);
      c.font = 'italic 18px Georgia';
      c.fillText('March 3, 1941 · October 24, 2026', w / 2, 112);
      c.font = '15px Georgia';
      c.fillText('Our Lady of Pompeii · Carmine Street', w / 2, 158);
      c.fillText('Saturday, October 31, at half past ten', w / 2, 182);
      c.strokeStyle = '#211d1a';
      c.lineWidth = 1;
      c.strokeRect(14, 14, w - 28, h - 28);
      // A wine ring where the glass stood on it.
      c.strokeStyle = 'rgba(110,30,40,0.35)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(w - 70, h - 60, 30, 0.3, 5.9);
      c.stroke();
      c.font = hand('ken', 15, 'pencil');
      c.fillStyle = '#5a5650';
      c.textAlign = 'left';
      c.fillText('“half past” — ok', 24, h - 26);
    },
    false,
    360 * 240,
  );
  label('y44type', 'EVELYN GLASS', '#3a3632', '#d8d2c4', 'Georgia', 9);
}

function tableTop() {
  const y = table.top,
    { x, z } = table;
  group(x, y, z, 0.05, () => {
    // The pad, its top sheet the draft.
    box(-0.12, 0.004, 0.05, 0.226, 0.008, 0.36, 0xd8c98a);
    plane(-0.12, 0.0085, 0.05, 0.216, 0.3, 0xffffff, 'y44eulogy', 0.04, -pi / 2, 0, 'sign');
    // A pencil across it, and the first draft balled up.
    line(-0.19, 0.012, -0.11, -0.03, 0.012, -0.05, 0.0035, 0xd9a33a);
    line(-0.03, 0.012, -0.05, -0.018, 0.012, -0.046, 0.0034, 0x2a2622);
    ball(0.33, 0.03, 0.3, 0.06, 0.05, 0.055, 0xe9dca0, 'white', 'paper');
    // The card proof under the glass.
    plane(0.17, 0.003, -0.2, 0.15, 0.1, 0xffffff, 'y44card', -0.3, -pi / 2, 0, 'sign');
    // The glass of red, a third left in it.
    group(0.2, 0, -0.19, 0, () => {
      pole(0, 0.004, 0, 0.032, 0.006, 0xd8e2e0, 'white', 'bottleglass');
      pole(0, 0.05, 0, 0.004, 0.09, 0xd8e2e0, 'white', 'bottleglass');
      add('cap', 0, 0.13, 0, 0.075, 0.08, 0.075, 0xdce6e4, 'white', pi, 0, 0, 'bottleglass');
      add('cap', 0, 0.112, 0, 0.056, 0.036, 0.056, 0x4a0e18, 'white', pi, 0, 0, 'porcelain');
    });
    // The bottle, its cork on the table.
    group(0.33, 0, -0.04, 0, () => {
      pole(0, 0.11, 0, 0.038, 0.22, 0x1a2a1c, 'white', 'porcelain');
      add('cap', 0, 0.245, 0, 0.076, 0.05, 0.076, 0x1d2a20, 'white', 0, 0, 0, 'bottleglass');
      pole(0, 0.3, 0, 0.014, 0.07, 0x1a2a1c, 'white', 'porcelain');
      pole(0, 0.325, 0, 0.0155, 0.045, 0x6e1a22, 'white', 'metal');
    });
    pole(0.41, 0.012, -0.09, 0.011, 0.024, 0xc7a874);
    // A bowl of lemons.
    group(-0.28, 0, -0.27, 0, () => {
      add('cap', 0, 0.035, 0, 0.2, 0.07, 0.2, 0xe8e2d2, 'white', pi, 0, 0, 'porcelain');
      for (let k = 0; k < 4; k++) ball(0.045 * cos(k * 1.7), 0.075 + (k === 3 ? 0.03 : 0), 0.045 * sin(k * 1.7), 0.075, 0.058, 0.058, 0xe8c63a);
    });
    // Ken's composing stick with her name set in it, the type face up.
    group(0.06, 0, 0.29, 0.1, () => {
      box(0, 0.006, 0, 0.2, 0.012, 0.05, 0x9c8655, 'white', 0, 0, 0, 'metal');
      box(0, 0.016, -0.022, 0.2, 0.02, 0.005, 0x9c8655, 'white', 0, 0, 0, 'metal');
      for (let k = 0; k < 12; k++) box(-0.075 + k * 0.0125, 0.016, -0.004, 0.011, 0.018, 0.032, 0x7c7a76, 'white', 0, 0, 0, 'metal');
      add('plane', 0, 0.0255, -0.004, -0.15, 0.03, 1, 0xffffff, 'y44type', -pi / 2, 0, 0, 'label');
    });
  });
}

// Three candles in jam jars. One breath puts all three out.
function candles() {
  const spots = [
    [-0.33, 0.05],
    [0.02, -0.06],
    [0.24, 0.17],
  ];
  const y = table.top;
  for (const [u, v] of spots) {
    const x = table.x + u,
      z = table.z + v;
    pole(x, y + 0.045, z, 0.034, 0.09, 0xe9efe6, 'white', 'bottleglass');
    pole(x, y + 0.02, z, 0.026, 0.04 - v * 0.05, 0xf1e6cc);
  }
  let lit = true;
  const flames = capture(() => {
    for (const [u, v] of spots) {
      const x = table.x + u,
        z = table.z + v,
        h = y + 0.062 - v * 0.025;
      for (const a of [0, pi / 2]) plane(x, h, z, 0.014, 0.03, 0xffffff, 'white', a, 0, 0, 'fire');
      ball(x, h - 0.004, z, 0.009, 0.016, 0.009, 0xffcf7a, 'white', 'glow');
    }
  });
  touch(table.x, y + 0.07, table.z, 0.3, 1.6, () => (lit ? 'Blow out the candles' : 'Light the candles'), (audio) => {
    lit = !lit;
    for (const p of flames) tintPart(p, lit ? 1 : 0);
    audio.hand(lit ? 'key' : 'cloth', lit);
    worked.listen?.('candles', { yard: 44, lit });
  });
}

// A string of bulbs from the back of the house to the back wall, and a
// second from the maple to the washing post. The plug is by the tap.
function bulbs() {
  const all = [];
  const run = (a, b, dip, n) => {
    const at = (t) => a.map((u, i) => u + t * (b[i] - u) - (i === 1 ? dip * 4 * t * (1 - t) : 0));
    for (let i = 1; i <= n; i++) {
      const p = at((i - 1) / n),
        q = at(i / n);
      line(...p, ...q, 0.004, 0x1f1d1b, 'twig');
      if (i === n) continue;
      const [x, y, z] = q;
      pole(x, y - 0.03, z, 0.012, 0.04, 0x1b1a18, 'white', 'metal');
      all.push(...capture(() => ball(x, y - 0.075, z, 0.05, 0.07, 0.05, 0xffd58e, 'white', 'glow')));
    }
  };
  run([1.9, 3.15, -11.1], [4.7, 2.2, -17.85], 0.32, 12);
  run([4.15, 2.55, -12.25], [1.42, 2.95, -17.75], 0.42, 10);
  let on = true;
  const use = (audio) => {
    on = !on;
    for (const p of all) tintPart(p, on ? 1 : 0.11);
    audio.hand('switch', on);
    worked.listen?.('lamp', { yard: 44, on });
  };
  const title = () => (on ? 'Unplug the lights' : 'Plug the lights in');
  // The weatherproof socket on the rear wall, the plug in it.
  group(-1.6, 0.95, -11.09, 0, () => {
    box(0, 0, -0.03, 0.09, 0.13, 0.06, 0x8c8f86, 'white', 0, 0, 0, 'metal');
    box(0, -0.02, -0.065, 0.05, 0.05, 0.02, 0x23221f);
  });
  line(-1.6, 0.93, -11.17, -1.2, 2.6, -11.12, 0.004, 0x1f1d1b, 'twig');
  line(-1.2, 2.6, -11.12, 1.9, 3.15, -11.1, 0.004, 0x1f1d1b, 'twig');
  touch(-1.6, 0.95, -11.14, 0.12, 1.6, title, use);
}

// A Japanese maple in a half barrel at the front corner, red already.
function maple() {
  const r = variation(4407);
  group(4.12, 0, -12.15, 0, () => {
    add('cap', 0, 0.26, 0, 0.74, 0.52, 0.74, 0x6b4a32, 'wood', pi);
    for (const y of [0.1, 0.42]) ring(0, y, 0, 0.35 + y * 0.05, 0.03, 0x3a3632, pi / 2, 0, 'metal');
    pole(0, 0.5, 0, 0.33, 0.02, 0x2e2418, 'stone');
    const limbs = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + 0.4,
        lean = r(0.35, 0.8),
        h = r(1.6, 2.4);
      const mid = [0.15 * cos(a), 1.0, 0.15 * sin(a)],
        end = [lean * cos(a) - 0.3, h, lean * sin(a) - 0.15];
      line(0, 0.5, 0, ...mid, 0.03, 0x4a3a30, 'twig');
      line(...mid, ...end, 0.018, 0x5a4434, 'twig');
      limbs.push([mid, end]);
    }
    for (const [mid, end] of limbs)
      for (let k = 0; k < 26; k++) {
        const t = r(0.2, 1.15);
        const x = mid[0] + (end[0] - mid[0]) * t + r(-0.35, 0.35),
          y = mid[1] + (end[1] - mid[1]) * t + r(-0.25, 0.15),
          z = mid[2] + (end[2] - mid[2]) * t + r(-0.35, 0.35);
        blade(x, y, z, r(0.07, 0.11), 0.1, r(0, 6.28), r(-0.6, 0.4), [0xb3241c, 0xc8381f, 0x8f1c1e, 0xd9582a, 0xa8301e][k % 5], 'figLeaf');
      }
    // Fallen ones on the barrel soil and the flags round it.
    for (let k = 0; k < 30; k++) {
      const a = r(0, 6.28),
        d = r(0.05, 1.1);
      plane(d * cos(a), d < 0.33 ? 0.512 : 0.002, d * sin(a), 0.07, 0.07, [0xb3241c, 0x8f1c1e, 0xd9582a][k % 3], 'maple', r(0, 6.28), -pi / 2, 0, 'petal');
    }
  });
  solid(4.12, 0.26, -12.15, 0.66, 0.52, 0.66);
}

// The wind chime hangs from the maple over the table end.
function chime() {
  const at = [3.55, 2.05, -12.75];
  line(at[0], at[1] + 0.25, at[2], at[0], at[1], at[2], 0.0015, 0xc8c2b4, 'twig');
  mover(
    at[0],
    at[1],
    at[2],
    (m, s) => m.makeRotationZ(0.22 * sin(s * pi * 5) * (1 - s * 0.8)),
    {
      title: ['Ring the chimes', 'Ring the chimes'],
      sound: 'glass',
      kind: 'chime',
      time: 1.6,
      reach: 2.2,
      hit: [at[0], at[1] - 0.15, at[2], 0.3, 0.42, 0.3],
      then(_, audio) {
        audio.hand('ding');
      },
    },
    () => {
      ring(at[0], at[1], at[2], 0.07, 0.008, 0x6b5a48, pi / 2, 0, 'metal');
      for (let k = 0; k < 5; k++) {
        const a = (k * 2 * pi) / 5,
          len = 0.18 + k * 0.045;
        line(at[0] + 0.055 * cos(a), at[1], at[2] + 0.055 * sin(a), at[0] + 0.055 * cos(a), at[1] - 0.04, at[2] + 0.055 * sin(a), 0.0008, 0xc8c2b4, 'twig');
        pole(at[0] + 0.055 * cos(a), at[1] - 0.04 - len / 2, at[2] + 0.055 * sin(a), 0.007, len, 0xb9b6ae, 'white', 'alloy');
      }
      ball(at[0], at[1] - 0.2, at[2], 0.03, 0.03, 0.008, 0x8a6b4a, 'wood');
    },
  );
}

// The hose tap on the rear wall, and the can under it.
function tap() {
  const x = -0.55,
    y = 0.62,
    z = -11.1;
  box(x, y, z - 0.03, 0.05, 0.05, 0.06, 0x8c7a4a, 'white', 0, 0, 0, 'metal');
  line(x, y, z - 0.06, x, y - 0.05, z - 0.11, 0.011, 0x9c8655, 'pole', 'white', 'metal');
  // The reel, with the hose wound on it and the end trailing.
  group(0.35, 0, -11.35, 0, () => {
    for (const s of [-1, 1]) box(0.22 * s, 0.32, 0, 0.03, 0.62, 0.06, 0x2f4f3a, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 4; k++) ring(0, 0.42, 0, 0.17 + k * 0.014, 0.012, 0x3a6a3a, 0, pi / 2);
  });
  solid(0.35, 0.32, -11.35, 0.5, 0.64, 0.2);
  line(0.35, 0.3, -11.45, 0.2, 0.012, -11.8, 0.012, 0x3a6a3a);
  line(0.2, 0.012, -11.8, -0.5, 0.012, -12.2, 0.012, 0x3a6a3a);
  // A galvanised can under the spout.
  group(x, 0, -11.27, 0.4, () => {
    pole(0, 0.14, 0, 0.11, 0.28, 0x9ca0a0, 'white', 'metal');
    line(0.1, 0.1, 0, 0.32, 0.3, 0, 0.012, 0x9ca0a0, 'pole', 'white', 'metal');
    pole(0, 0.275, 0, 0.105, 0.004, 0x5a6a6e, 'white', 'dew');
  });
  solid(x, 0.15, -11.27, 0.24, 0.3, 0.24);
  // The water, grown from the spout while the tap runs.
  mover(
    x,
    y - 0.06,
    z - 0.12,
    (m, s) => m.makeScale(1, Math.max(0.002, s), 1),
    {
      title: ['Turn on the tap', 'Turn off the tap'],
      sound: 'metal',
      kind: 'tap',
      time: 0.35,
      reach: 1.5,
      hit: [x, y, z - 0.05, 0.12, 0.12, 0.12],
    },
    () => pole(x, y - 0.06 - 0.12, z - 0.12, 0.006, 0.24, 0xcfe0e2, 'white', 'dew'),
  );
}

// The potting cupboard against the south wall. Inside is the shop's
// pile of warped records, the saucers' source, and the garden things.
function cupboard() {
  group(-4.62, 0, -13.0, pi / 2, () => {
    box(0, 0.8, -0.24, 0.92, 1.6, 0.03, 0x5f6e5a, 'wood');
    for (const s of [-1, 1]) box(0.45 * s, 0.8, 0, 0.03, 1.6, 0.5, 0x5f6e5a, 'wood');
    box(0, 1.615, 0.02, 0.98, 0.03, 0.56, 0x4f5c4a, 'wood');
    box(0, 0.02, 0, 0.9, 0.04, 0.48, 0x4f5c4a, 'wood');
    for (const y of [0.55, 1.08]) box(0, y, -0.02, 0.88, 0.022, 0.44, 0x6f7a62, 'wood');
    // Bottom: the records, sleeves gone soft.
    for (let k = 0; k < 14; k++) box(-0.2, 0.05 + k * 0.006, -0.02, 0.31, 0.004, 0.31, k % 3 ? 0x151414 : 0x2a2420, 'white', k * 0.13);
    add('cap', 0.22, 0.17, 0, 0.2, 0.26, 0.2, 0xb4643d, 'stone', pi);
    add('cap', 0.22, 0.25, 0, 0.2, 0.26, 0.2, 0xa9573a, 'stone', pi);
    // Middle: gloves, twine, the bulb bag, a trowel.
    box(-0.25, 0.575, 0, 0.14, 0.03, 0.09, 0x8a6a3a, 'velvet');
    ball(0.02, 0.62, 0, 0.11, 0.09, 0.11, 0xc29963, 'sisal');
    box(0.25, 0.65, -0.05, 0.18, 0.18, 0.1, 0xa89060, 'paper', 0.2);
    line(0.1, 0.57, 0.12, 0.3, 0.57, 0.15, 0.012, 0x6a4a2a, 'pole', 'wood');
    // Top: tins, a jam jar of seed, the matches for the candles.
    for (let k = 0; k < 3; k++) pole(-0.3 + k * 0.12, 1.15, 0, 0.04, 0.12, [0x8a2a22, 0x2a4a6a, 0xb08a3a][k], 'white', 'metal');
    pole(0.15, 1.15, 0.02, 0.04, 0.11, 0xe6ece4, 'white', 'bottleglass');
    box(0.32, 1.1, 0.05, 0.06, 0.018, 0.04, 0xc8a23a);
    for (const s of [-1, 1])
      swing(
        0.45 * s,
        0,
        0.25,
        s * 1.9,
        { title: ['Open the cupboard', 'Close the cupboard'], sound: 'cupboard', kind: 'cupboard', time: 0.5 },
        () => {
          box(0.225 * s, 0.8, 0.25, 0.44, 1.56, 0.025, 0x6f7f68, 'wood');
          box(0.4 * s, 0.85, 0.27, 0.02, 0.08, 0.02, 0x8c7a4a, 'white', 0, 0, 0, 'metal');
        },
      );
  });
  solid(-4.62, 0.8, -13.0, 0.5, 1.6, 0.92);
}

// The pots: along the south wall, round the deck, on a record crate.
function pots() {
  const r = variation(4411);
  const kinds = ['geranium', 'rosemary', 'thyme', 'succulent', 'grass', 'spent', 'bulbs', 'cutting'];
  // Along the brick wall past the cupboard, two deep.
  for (let i = 0; i < 8; i++) {
    const z = -13.65 - i * 0.2;
    if (z < -14.5) break;
    pot(r, -4.74, z, r(0.14, 0.3), kinds[i % 8], 0, i % 3 === 0);
    if (i % 2) pot(r, -4.46, z - 0.1, r(0.1, 0.18), kinds[(i + 3) % 8], 0, true);
  }
  // In front of the deck, stepped down to the flags.
  for (let i = 0; i < 8; i++) pot(r, deck.x0 - 0.17, -13.65 - i * 0.37, r(0.12, 0.26), kinds[(i * 3) % 8], 0, i % 2 === 0);
  for (let i = 0; i < 5; i++) pot(r, deck.x0 + 0.25 + i * 0.42, deck.z1 + 0.18, r(0.14, 0.24), kinds[(i + 1) % 8], deck.top, i === 2);
  // A record crate on its end for a stand, by the bench.
  box(4.5, deck.top + 0.17, -13.8, 0.36, 0.34, 0.34, 0x9a7a52, 'wood');
  solid(4.5, deck.top + 0.17, -13.8, 0.36, 0.34, 0.34);
  pot(r, 4.5, -13.8, 0.2, 'geranium', deck.top + 0.34, true);
  pot(r, 4.0, -13.68, 0.11, 'thyme', deck.top, true);
  // Along the back wall right of the old potting border.
  for (let i = 0; i < 6; i++) pot(r, -1.25 + i * 0.32, -17.6, r(0.12, 0.28), kinds[(i + 5) % 8], 0, i % 2 === 1);
}

// Climbers on wires up the rear wall, the brick showing between.
function climbers() {
  for (let k = 0; k < 4; k++) line(-0.9 + k * 0.8, 0.3, -11.1, -0.9 + k * 0.8, 3.9, -11.1, 0.0012, 0x8a8a84, 'twig');
  for (const y of [1.2, 2.4, 3.6]) line(-0.9, y, -11.1, 1.5, y, -11.1, 0.0012, 0x8a8a84, 'twig');
  for (let k = 0; k < 4; k++) group(-0.9 + k * 0.8, 0, -11.09, pi, () => creeper(0, 0, 0, 3.6, 4440 + k, k % 2 === 0));
  // And along the south wall beyond the cupboard.
  for (let k = 0; k < 3; k++) group(-4.86, 0, -14.2 - k * 0.9, pi / 2, () => creeper(0, 0, 0, 2.3, 4450 + k, true));
}

// The cats' way through the gap to 46, and the commons in the north corner.
function smallWorlds() {
  const r = variation(4421);
  // A tuft of grey fur on a splinter of the board over the gap.
  for (let k = 0; k < 7; k++) line(4.96, 0.152, -12.7 + k * 0.004, 4.94 + r(-0.01, 0.01), 0.13 + r(0, 0.02), -12.7 + k * 0.005, 0.0006, 0x9a948a, 'twig', 'white', 'fur');
  // Moss in the angle of the fence and the back wall.
  for (let k = 0; k < 46; k++) {
    const a = r(0, pi / 2),
      d = r(0, 0.42) ** 1.4;
    const s = r(0.008, 0.03);
    silver(4.93 - d * cos(a), 0.001, -17.84 + d * sin(a), s, s * r(0.6, 1), s * 0.5, [0x5d7a2a, 0x6f8a36, 0x4d6420][k % 3]);
  }
  // A snail on the back wall and the silver of where it has been.
  group(4.55, 0, -17.86, 0, () => {
    for (let k = 0; k < 30; k++) {
      const t = k / 30;
      plane(0.2 * sin(t * 3) + t * 0.1, 0.05 + t * 0.45, 0.002, 0.008, 0.02, 0xc8d2d4, 'white', 0, 0, 0.6 * cos(t * 3), 'dew');
    }
    const y = 0.5,
      x = 0.2 * sin(3) + 0.1;
    add('cap', x, y + 0.012, 0.01, 0.022, 0.018, 0.02, 0x8a6a4a, 'white', pi / 2, 0, 0, 'porcelain');
    for (let k = 0; k < 6; k++) ring(x, y + 0.012, 0.012, 0.004 + k * 0.0018, 0.0007, 0x5a3a2a, 0, 0, 'porcelain');
    ball(x - 0.014, y + 0.002, 0.006, 0.024, 0.008, 0.009, 0x9a8a72, 'white', 'dew');
  });
  // Water standing in a record under a pot by the deck.
  pole(deck.x0 - 0.17, 0.005, -16.6, 0.1, 0.002, 0x7a8a8e, 'white', 'dew');
  // The underside of a pot on three feet, and the woodlice there.
  for (let k = 0; k < 3; k++) box(-0.95 + 0.1 * cos(k * 2.1), 0.012, -16.95 + 0.1 * sin(k * 2.1), 0.03, 0.024, 0.03, 0x9a5a3e, 'stone');
  for (let k = 0; k < 5; k++) ball(-0.95 + r(-0.06, 0.06), 0.003, -16.95 + r(-0.06, 0.06), 0.012, 0.005, 0.007, 0x6a6a68, 'white', 'porcelain');
  pot(r, -0.95, -16.95, 0.24, 'rosemary', 0.024);
}

export function yard44() {
  deckAndTable();
  pushedChair();
  papers();
  tableTop();
  candles();
  bulbs();
  maple();
  chime();
  tap();
  cupboard();
  pots();
  climbers();
  smallWorlds();
}
