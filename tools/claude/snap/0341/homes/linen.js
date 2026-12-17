import { add, box, group, line, pi } from '../render.js';
import { household } from './editions.js';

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
  // Frances's window envelope, airmail stamp and blue ballpoint address.
  group(0.15, 0.666, 0.073, -0.26, () => {
    box(0, 0.003, 0, 0.242, 0.006, 0.113, ivory);
    box(0.087, 0.007, -0.029, 0.028, 0.002, 0.034, red);
    box(-0.039, 0.007, 0.011, 0.103, 0.002, 0.034, 0xbeced0);
    box(-0.039, 0.009, 0.011, 0.069, 0.002, 0.005, blue);
  });
  group(-0.097, 0.666, -0.032, 0.12, () => {
    box(0, 0.002, 0, 0.185, 0.004, 0.236, 0xfff3de);
    for (let i = 0; i < 6; i++)
      box(
        i === 5 ? 0.031 : 0,
        0.005,
        -0.075 + i * 0.029,
        i === 5 ? 0.071 : 0.142 - 0.012 * (i % 3),
        0.001,
        0.003,
        blue,
      );
  });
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
      for (const t of pair)
        group(0.103 * t, 0, 0, 0.042 * t, () => {
          box(0, 0.003, 0, 0.199, 0.006, 0.283, ivory);
          for (let i = 0; i < 10; i++) box(0, 0.007, 0.02 * i - 0.09, 0.161, 0.002, 0.003, coal);
        });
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
      for (const t of pair)
        group(0.089 * t, 0, 0, t * 0.21, () => {
          box(0, 0.003, 0, 0.126, 0.006, 0.069, key === 'lights' ? 0xf796aa : gold);
          box(0.032, 0.007, 0, 0.003, 0.002, 0.067, coal);
          for (let i = -1; i <= 1; i++) box(-0.015, 0.007, 0.011 * i, 0.061, 0.002, 0.004, coal);
        });
      break;
    case 'mel':
    case 'gia':
      box(0, 0.005, 0, 0.322, 0.01, 0.307, ivory);
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (key === 'mel' ? i * j === 2 || i === j : (i + j) % 2 === 0)
            box(i * 0.051, 0.012, j * 0.051, 0.049, 0.004, 0.049, coal);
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
