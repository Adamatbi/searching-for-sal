import { add, box, group, line, pi, plane } from '../render.js';
import { household } from './editions.js';
import { jot, envelope, sheet } from './post.js';
import { hand } from '../handwriting.js';
import { stave } from './staves.js';

const ivory = 0xffebc7,
  coal = 0x2e2727,
  gold = 0xe4a642,
  red = 0xb93e32,
  blue = 0x1d466a;
const pair = [-1, 1];
const soft = (x, y, z, w, h, d, c, angle = 0) => add('quilt', x, y, z, w, h, d, c, 'velvet', 0, angle);
const oval = (x, y, z, w, h, d, c) => add('bead', x, y, z, w, h, d, c);
const disk = (x, y, z, r, h, c) => add('tenon', x, y, z, 2 * r, h, 2 * r, c);

// The seam on the turned-back top sheet and the border on the foot blanket
// pick up a second colour from each room. Coordinates below are bed-local.
const trim = [
  [gold, 0xe99089],
  [0x5b2e43, 0x78aba2],
  [blue, red],
  [0xce773a],
  [0x204442, 0xf1a970],
  [0x84412c],
  [ivory, blue],
  [gold],
  [0xdc946f],
  [0xe4b3a2],
  [red, 0x31665d],
  [0x69a98a, 0xd68b9d],
  [coal],
  [0x943644],
  [0xd8929f, 0xe8b551],
  [0xe8ac4c],
];

function bunkFort(w) {
  // Mrs Park's quilt folds over the rail. The foot stays open to the ladder.
  const edge = -w / 2 - 0.047;
  soft(edge + 0.18, 2.019, -0.19, 0.423, 0.056, 1.22, red);
  for (let i = 0; i < 5; i++) {
    const x = edge - 0.012 * (i % 2),
      z = -0.68 + i * 0.245,
      h = 1.21 + 0.043 * Math.sin(2 * i);
    soft(x, 2.04 - h / 2, z, 0.062, h, 0.265, [red, ivory, blue, gold, red][i]);
    for (let row = 0; row < 2; row++)
      box(
        x - 0.032,
        1.7 - row * 0.49,
        z,
        0.009,
        0.143,
        0.143,
        (i + row) % 2 ? blue : gold,
        'pinetwill',
        0,
        pi / 4,
      );
  }
  // An airmail letter from the cousin in Daegu, and its envelope.
  envelope(0.15, 0.666, 0.073, -0.26, 'Robin & Lou Park|45 Hudson Street, Apt 3|New York NY 10014|U.S.A.', 0xe9eef2, {
    who: 'min-ji, cousin aged 12',
    from: 'KIM MIN-JI|Daegu, Korea',
    when: 'OCT 13 2026',
  });
  jot(
    'twinsLetter',
    -0.097,
    0.666,
    -0.032,
    0.185,
    0.12,
    'bond',
    'Dear Robin and Lou,|Halmoni’s sister says the red silk|came from the shop two doors from ours.|I am sending two stamps for Lou|(the tiger and the fish).|Robin, write back in Korean this time!|Your cousin|Min-ji',
    { who: 'min-ji, cousin aged 12', pen: 'blue', paper: '#e9eef2', loose: 1.4 },
  );
}

// The Blue Danube in D, three-four, as two people play it at home.
function danube(piano) {
  const tune = piano
    ? [
        ['[D] D4q D4q F4q', 'A4h.', 'A5q rq A5q', 'F5q rq F5q'],
        ['D4q D4q F4q', 'A4h.', 'A5q rq A5q', '[A7] G5q rq G5q'],
        ['C4q C4q E4q', 'B4h.', 'B5q rq B5q', 'G5q rq G5q'],
        ['C4q C4q E4q', 'B4h.', 'B5q rq B5q', '[D] F5q rq F5q'],
      ]
    : [
        ['D3q D3q F3q', 'A3h.', 'A3q rq A3q', 'F3q rq F3q'],
        ['D3q D3q F3q', 'A3h.', 'A3q rq A3q', 'G3q rq G3q'],
        ['C3q C3q E3q', 'B3h.', 'B3q rq B3q', 'G3q rq G3q'],
        ['C3q C3q E3q', 'B3h.', 'B3q rq B3q', 'F3q rq F3q'],
      ];
  jot(
    piano ? 'danubePiano' : 'danubeCello',
    0,
    0.006,
    0,
    0.199,
    0,
    'bond',
    piano ? 'Blue Danube — piano (Ari)|D major, slow in|' : 'Blue Danube — cello (L.)|take the repeat 2nd time only|',
    {
      who: piano ? 'ari' : 'luis',
      pen: 'black',
      paper: '#f7f2e4',
      draw: (c, w, h, writing) => {
        if (!writing) return;
        tune.forEach((bars, i) =>
          stave(c, 30, 230 + i * 130, 540, 11, { clef: piano ? 'treble' : 'bass', key: 2, time: i ? null : [3, 4], last: i === 3, font: '20px Georgia' }, bars),
        );
      },
    },
  );
}
// A five-square grid from Sunnyside, GREEN across the top.
function grid(c, w, h, writing) {
  const x0 = 60,
    y0 = 40,
    k = 96;
  const black = ['1,1', '1,3', '3,1', '3,3'];
  if (!writing) {
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        if (black.includes(j + ',' + i)) c.fillRect(x0 + i * k, y0 + j * k, k, k);
        else c.strokeRect(x0 + i * k, y0 + j * k, k, k);
      }
    return;
  }
  c.font = hand('mel', 64);
  const fill = [
    [0, 'GREEN'],
    [4, 'TOAST'],
  ];
  for (const [row, word] of fill) for (let i = 0; i < 5; i++) c.fillText(word[i], x0 + i * k + 28, y0 + row * k + 72);
  for (const [row, ch] of [
    [1, 'R'],
    [2, 'A'],
    [3, 'N'],
  ])
    c.fillText(ch, x0 + 28, y0 + row * k + 72);
}

function pencil(x, y, z, angle, c) {
  group(x, y + 0.005, z, angle, () => {
    line(-0.079, 0, 0, 0.077, 0, 0, 0.0045, c, 'tenon');
    line(0.077, 0, 0, 0.089, 0, 0, 0.0048, 0xc4b494, 'tenon');
    line(0.089, 0, 0, 0.097, 0, 0, 0.0045, 0xde8682, 'tenon');
    line(-0.079, 0, 0, -0.089, 0, 0, 0.003, ivory, 'tenon');
    line(-0.089, 0, 0, -0.093, 0, 0, 0.0015, coal, 'tenon');
  });
}

function shoes(c) {
  for (const t of pair)
    group(0.094 * t, 0, 0.846 + 0.043 * t, 0.23 * t, () => {
      soft(0, 0.018, 0, 0.109, 0.035, 0.265, coal);
      soft(0, 0.055, -0.028, 0.107, 0.071, 0.204, c);
      oval(0, 0.069, 0.047, 0.087, 0.048, 0.134, 0x673d30);
      box(0, 0.087, -0.022, 0.099, 0.009, 0.019, ivory);
    });
}

function album(c) {
  box(0, 0.019, 0, 0.32, 0.038, 0.286, c);
  for (const a of pair) {
    box(0.078 * a, 0.042, 0, 0.144, 0.012, 0.257, ivory);
    for (const b of pair) box(0.078 * a, 0.049, b * 0.06, 0.104, 0.002, 0.083, a * b < 0 ? coal : 0x958675);
  }
}

function tuckedAway(key) {
  switch (key) {
    case 'hal':
      // The ninth race at Hudson Street Downs. A strand wraps the bank pencil.
      pencil(0, 0.001, 0.943, 0, 0x218854);
      for (let i = 0; i < 8; i++) {
        const x = -0.014 + 0.003 * i,
          a = (i * pi) / 4,
          b = a + pi / 4;
        line(
          x,
          0.006 + 0.005 * Math.cos(a),
          0.943 + 0.005 * Math.sin(a),
          x + 0.003,
          0.006 + 0.005 * Math.cos(b),
          0.943 + 0.005 * Math.sin(b),
          0.00065,
          coal,
          'tenon',
        );
      }
      line(0.01, 0.011, 0.943, 0.021, 0.002, 0.986, 0.00065, coal, 'tenon');
      line(0.021, 0.002, 0.986, 0.003, 0.002, 1.019, 0.00065, coal, 'tenon');
      break;
    case 'ken':
      // Buster's cushion and collar.
      soft(0.024, 0.058, 0.671, 0.54, 0.116, 0.537, 0xb2734a, 0.12);
      add('loop', 0, 0.122, 0.7, 0.116, 0.092, 0.096, 0x764027, 'white', pi / 2);
      disk(0, 0.122, 0.813, 0.025, 0.008, gold);
      break;
    case 'otis':
      shoes(0x674134);
      break;
    case 'nina':
      shoes(0xe5a9a1);
      break;
    case 'zoe':
      shoes(red);
      break;
    case 'dee':
      // Flat, lidded photographic paper boxes.
      for (let i = 0; i < 3; i++)
        group(-0.061, 0.064 * i, 0.62 + i * 0.052, 0.09 * i, () => {
          box(0, 0.031, 0, 0.382, 0.061, 0.483, coal);
          box(0, 0.049, 0, 0.391, 0.028, 0.493, i === 1 ? red : gold);
          box(0, 0.021, 0.243, 0.127, 0.019, 0.003, ivory);
          // Masking tape on each box end, what is inside in marker.
          const [, pen] = sheet('deeBox' + i, 'label', ['PIER 46 — Oct. 8x10 FB', 'GINKGO / BANK ST. 5x7', 'NEW PAPER — DON’T OPEN'][i], {
            who: 'dee',
            pen: 'felt',
            paper: '#efe3c4',
          });
          plane(0, 0.021, 0.2447, 0.127, 0.019, 0xffffff, pen, 0, 0, 0, 'sign');
        });
  }
}

function onSpread(key, c) {
  switch (key) {
    case 'architect':
    case 'zoe':
      // Tangerine in the O. Esther brings Zoe hers already peeled.
      disk(0, 0.008, 0, 0.112, 0.016, ivory);
      if (key === 'architect') {
        oval(0, 0.059, 0, 0.102, 0.095, 0.102, 0xe67824);
        oval(0.02, 0.106, 0, 0.052, 0.011, 0.022, 0x4c703c);
      } else
        for (let i = 0; i < 7; i++)
          group(0, 0, 0, i * 0.83, () => {
            oval(0, 0.029, 0.067, 0.043, 0.028, 0.067, 0xffae3e);
          });
      break;
    case 'theo':
    case 'jules':
      // Nell's sound effects tape and one of Pop's doubleheaders.
      box(0, 0.011, 0, 0.164, 0.022, 0.104, coal);
      box(0, 0.023, 0, 0.144, 0.003, 0.068, ivory);
      for (const a of pair) {
        disk(0.037 * a, 0.026, 0, 0.019, 0.005, coal);
        disk(0.037 * a, 0.029, 0, 0.009, 0.003, ivory);
      }
      box(0, 0.026, -0.028, 0.139, 0.003, 0.009, key === 'theo' ? gold : red);
      {
        const [, pen] = sheet(
          'tape-' + key,
          'label',
          key === 'theo' ? 'Nell — FX: rain, El, door, 2 dogs' : 'Pop — Mets DH 7/5/87 WFAN side B',
          { who: key, pen: key === 'theo' ? 'ballpoint' : 'felt', paper: '#f4ecd8' },
        );
        plane(0, 0.0247, 0.026, 0.126, 0.0202, 0xffffff, pen, 0, -pi / 2, 0, 'sign');
      }
      break;
    case 'sun':
    case 'dee':
      album(c);
      break;
    case 'park':
      for (let i = -2; i <= 2; i++)
        for (let j = -1; j <= 1; j++)
          box(
            0.116 * i,
            0.006,
            0.116 * j,
            0.113,
            0.012,
            0.113,
            [red, ivory, blue, gold][(i + 2 * j + 4) % 4],
            'pinetwill',
          );
      break;
    case 'imani':
      box(0, 0.003, 0, 0.252, 0.006, 0.268, ivory);
      for (let i = -1; i <= 1; i++) {
        box(0.058 * i, 0.01, 0, 0.038, 0.008, 0.196, 0x9d4130, 'white', 0.07 * i);
        box(0.058 * i, 0.015, 0, 0.011, 0.003, 0.184, 0xe8aa87, 'white', 0.07 * i);
      }
      break;
    case 'fern':
      box(0, 0.005, 0, 0.236, 0.01, 0.297, ivory);
      line(0, 0.012, 0.116, 0, 0.012, -0.113, 0.003, 0x51663d, 'tenon');
      for (let i = -2; i <= 2; i++)
        for (const t of pair)
          add('bead', 0.04 * t, 0.015, 0.042 * i, 0.092, 0.012, 0.031, 0x53804d, 'white', 0, t * 0.37);
      break;
    case 'bea':
    case 'vera':
      for (let i = 0; i < 3; i++) {
        const x = 0.154 * (i - 1);
        box(x, 0.006, 0, 0.15, 0.012, 0.203, [blue, ivory, red][i], 'pinetwill');
        box(x, 0.014, 0, 0.043, 0.005, 0.198, i === 1 ? red : gold, 'white', i === 1 ? 0.49 : 0);
      }
      break;
    case 'ari':
      // Their Blue Danube, written out by hand: Luis's cello, Ari's piano.
      for (const t of pair)
        group(0.103 * t, 0, 0, 0.042 * t, () => danube(t > 0));
      pencil(0.244, 0, 0, 1.34, red);
      break;
    case 'celeste':
      soft(0, 0.042, 0, 0.307, 0.084, 0.219, 0xeac2b5);
      for (let i = -2; i <= 2; i++) {
        line(i * 0.042, 0.082, 0, i * 0.048, 0.127, 0.017 * i, 0.002, ivory, 'tenon');
        oval(i * 0.048, 0.127, 0.017 * i, 0.016, 0.016, 0.016, i % 2 ? red : blue);
      }
      break;
    case 'kay':
    case 'lights':
      // Kay's ballots for the tenants' meeting; Vi's pink raffle tickets.
      for (const t of pair)
        jot(
          key + 'Ticket' + t,
          0.089 * t,
          0.006,
          0,
          0.126,
          t * 0.21,
          'plain',
          key === 'kay'
            ? '#SHORT LEASE TENANTS’ ASSN.|=Meeting, Mon. Nov. 2, 7 p.m.|#GOOD FOR ONE VOTE|=No. ' + (t > 0 ? '0118' : '0119')
            : '#ADMIT ONE|=KEEP THIS COUPON|#No. ' + (t > 0 ? '418702' : '418703'),
          { paper: key === 'kay' ? '#e4a642' : '#f796aa', print: '#2e2727', px: 40, loose: 1.2 },
        );
      break;
    case 'mel':
    case 'gia':
      if (key === 'mel') {
        // Her mother's puzzle, half done in ink.
        jot('melGrid', 0, 0.01, 0, 0.25, 0, 'bond', '', { who: 'mel', pen: 'black', paper: '#f7efdc', draw: grid });
      } else {
        box(0, 0.005, 0, 0.322, 0.01, 0.307, ivory);
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) box(i * 0.051, 0.012, j * 0.051, 0.049, 0.004, 0.049, coal);
      }
      if (key === 'gia') disk(0.052, 0.019, 0, 0.021, 0.017, 0x62a567);
      pencil(0.19, 0, 0, 1.51, gold);
      break;
    case 'asha':
      oval(0, 0.077, 0, 0.159, 0.159, 0.159, 0xc97348);
      add('loop', 0, 0.081, 0, 0.129, 0.129, 0.048, gold, 'white', 1.27);
      break;
    default:
      pencil(0.174, 0, 0, 1.32, c);
  }
}

export function linen(residence, s, w, bunk) {
  const key = household(residence, s)[0];
  const c = trim[residence][Number(s > 0)] ?? trim[residence][0];
  if (bunk) return bunkFort(w);
  const length = 0.114 + 0.035 * (residence % 4);
  soft(0, 0.674, -0.505 + length / 2, w - 0.117, 0.04, length, ivory);
  box(0, 0.695, -0.53 + length, w - 0.192, 0.004, 0.014, c);
  for (const t of pair)
    box(0, 0.682, 0.662 + t * 0.152, w - 0.068, 0.006, t > 0 ? 0.035 : 0.014, c, 'velvet');
  if (residence % 3 === 0) soft(-s * w * 0.21, 0.803, -0.633, 0.376, 0.197, 0.24, c, s * 0.12);
  tuckedAway(key);
  group(s * w * 0.127, 0.666, 0.052, s * (0.12 + 0.066 * (residence % 5)), () => onSpread(key, c));
}
