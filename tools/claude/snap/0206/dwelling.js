import { second, artFor, keepsake } from './homes/editions.js';
import { workroom, studios } from './flats.js';
// The tenants know one another. Each has received a different handwritten
// postcard from Sal and left work in progress along the old party wall.
import { box, wall, pole, plane, group, add, line, canvas, solid, pi } from './render.js';
import { brass, cream, iron, red, green } from './block.js';

const oak = 0xb57c46,
  mahogany = 0x683726,
  paper = 0xf7e4bc,
  ink = 0x1d191a,
  blue = 0x35547d;
const paint = [red, green, cream, brass, blue, 0xdd7528, 0x773c62, 0x77a999];
const notes = [
  ['Ruth', 'Keep me two seats in the back.', 'I finally got Saturday off.'],
  ['Lou', 'There’s a little sailboat in my trunk.', 'Can you fix her mast again?'],
  ['Iris', 'I sat for you all summer.', 'How come you only painted the cab?'],
  ['Sol', 'Your old watch keeps perfect time.', 'My fares keep asking to buy it.'],
  ['Mina', 'Found the spare button.', 'It was in the meter all along.'],
  ['June', 'The tune you played last night', 'was our wedding song. Thank you.'],
  ['Artie', 'You left chapter seven on the seat.', 'Please let the cabbie live.'],
  ['Ed', 'Took the train for once.', 'You were right about the view.'],
];
function letter(id) {
  const [name, a, b] = notes[id];
  const key = 'letter' + id;
  canvas(key, 512, 320, (c, w, h) => {
    c.fillStyle = '#f6e3bc';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#94613324';
    for (let j = 0; j < 5100; j++) c.fillRect((j * 899) % 509, (j * j * 93) % 317, 1, 2);
    c.fillStyle = '#93412e';
    c.fillRect(424, 18, 67, 75);
    c.fillStyle = '#f1dcb3';
    c.fillRect(431, 24, 53, 53);
    c.fillStyle = '#93412e';
    for (let j = 0; j < 6; j++) c.fillRect(433 + j * 8, 65 - j * 6, 7, j * 6 + 12);
    c.font = 'bold 14px Georgia';
    c.fillText('NEW YORK    •    CITY CAB     /     8G47', 24, 32);
    c.strokeStyle = '#553c2c';
    c.beginPath();
    c.arc(421, 60, 34, 0, 7);
    c.stroke();
    c.fillStyle = '#283148';
    c.font = 'italic 28px Georgia';
    c.rotate(-0.04);
    c.fillText('Dear ' + name + ',', 26, 101);
    c.fillText(a, 24, 156, 440);
    c.fillText(b, 25, 198, 440);
    c.font = 'italic bold 38px Georgia';
    c.fillText('Sal', 337, 279);
  });
  group((id % 2 ? 1 : -1) * 0.63, 0, -7.17 + id * 0.036, -0.83 + id * 0.26, () => {
    box(0, 0.002, 0, 0.284, 0.003, 0.178, paper);
    plane(0, 0.004, 0, 0.284, 0.178, cream, key, pi, -pi / 2);
  });
}
function pot(x, y, z, s, id) {
  group(
    x,
    y,
    z,
    id,
    () => {
      add('cap', 0, 0.165, 0, 0.408, 0.33, 0.408, id % 2 ? 0x9e4124 : green, 'white', pi);
      pole(0, 0.312, 0, 0.222, 0.051, 0xc6784c);
      pole(0, 0.34, 0, 0.188, 0.016, 0x382819);
      for (let j = 0; j < 8; j++) {
        const h = 0.33 + 0.21 * Math.cos(j * 7 + id) + j * 0.057;
        group(0, 0.34, 0, j * 2.4, () => {
          line(0, 0, 0, 0.13, h, 0, 0.009, 0x517332, 'twig');
          for (let k = 0; k < 5; k++) {
            let a = k * 0.176 + 0.26,
              r = a * 0.13,
              sg = k % 2 ? -1 : 1;
            add(
              'pebble',
              r + 0.07,
              h * a,
              sg * 0.058,
              0.254,
              0.045,
              0.152,
              [0x235331, 0x436d38, 0x869546][(k + j) % 3],
              'white',
              0,
              sg * -0.58,
              -0.27 + k * 0.14,
            );
          }
        });
      }
    },
    s,
  );
}
function stack(x, y, z, id, n) {
  for (let j = 0; j < n; j++)
    group(x, y + 0.041 * j, z, j * 0.54 + id, () => {
      let col = paint[(j + id) % 8];
      box(0, 0.022, 0, 0.214, 0.032, 0.282, paper);
      for (let a of [0.003, 0.038]) box(0, a, 0, 0.229, 0.005, 0.288, col);
      box(-0.106, 0.021, 0, 0.022, 0.033, 0.29, col);
      for (let s of [-1, 1]) box(-0.118, 0.021, s * 0.087, 0.003, 0.024, 0.008, brass);
    });
}
function trunk(x, y, z, w, col) {
  box(x, y + 0.144, z, w, 0.28, 0.413, col);
  box(x, y + 0.19, z, w + 0.009, 0.013, 0.42, ink);
  for (let s of [-1, 1]) {
    const a = x + w * 0.31 * s;
    box(a, y + 0.148, z, 0.035, 0.295, 0.426, mahogany);
    box(a, y + 0.18, z + 0.224, 0.054, 0.058, 0.021, brass);
    box(x + 0.082 * s, y + 0.135, z + 0.233, 0.022, 0.027, 0.061, brass);
  }
  box(x, y + 0.135, z + 0.262, 0.194, 0.022, 0.022, ink);
}
function face(x, y, z, r, d, c) {
  add('pole', x, y, z, 2 * r, d, 2 * r, c, 'white', pi / 2);
}
// The unfinished portrait in Iris's studio is the subject of her postcard.
function portrait() {
  canvas('iriscab', 448, 552, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#56516d');
    grad.addColorStop(0.46, '#ffbc68');
    grad.addColorStop(1, '#5d4456');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffdc8b';
    c.beginPath();
    c.arc(263, 159, 68, 0, pi * 2);
    c.fill();
    for (let j = 0; j < 18; j++) {
      let a = j * 29,
        b = 64 + 139 * Math.abs(Math.sin(j * 0.587));
      c.fillStyle = j % 2 ? '#534059' : '#473649';
      c.fillRect(a, b, 33, 345 - b);
      c.fillStyle = '#f2af64';
      for (let i = 0; i < 6; i++) c.fillRect(a + 11 * (i % 2), b + i * 19, 7, 12);
    }
    c.fillStyle = '#412839';
    c.fillRect(0, 331, w, 75);
    for (let j = 0; j < 80; j++) {
      c.fillStyle = ['#df9759', '#e9aa69', '#c28155', '#523355', '#40304d'][j % 5];
      c.fillRect((j * 179) % w, 404 + ((j * 163) % 147), (j % 31) + 6, (j % 5) + 2);
    }
    c.fillStyle = '#f5a72b';
    c.beginPath();
    c.moveTo(21, 382);
    for (let p of [
      [31, 316],
      [110, 307],
      [161, 243],
      [299, 243],
      [348, 311],
      [406, 321],
      [431, 382],
    ])
      c.lineTo(...p);
    c.fill();
    c.fillRect(208, 223, 43, 19);
    c.fillStyle = '#423449';
    c.fillRect(164, 255, 64, 49);
    c.fillRect(237, 255, 64, 49);
    for (let x of [118, 342]) {
      c.beginPath();
      c.arc(x, 380, 42, 0, pi * 2);
      c.fill();
    }
    for (let j = 0; j < 22; j++) c.fillRect(113 + j * 10, 324 + (j % 2) * 10, 10, 10);
    c.fillStyle = '#fff0b5';
    c.fillRect(390, 329, 27, 18);
    for (let j = 0; j < 10400; j++) {
      c.fillStyle = j % 2 ? '#faf5de12' : '#2a193418';
      c.fillRect((j * 257) % 447, (j * j * 439) % 551, 9, 4);
    }
    c.font = 'italic 25px Georgia';
    c.fillStyle = '#feeba4';
    c.fillText('Iris', 359, 506);
  });
}
function entry(id, accent) {
  const side = id % 2 ? -1 : 1;
  // In the recess opposite the bed are the things to take tomorrow.
  group(-4.73 * side, 0, -6.284, (side * pi) / 2, () => {
    const titles = [
      'BIJOU CINEMA',
      'WHARF 46',
      'WINTER SALON',
      'REPAIR LOG',
      'ALTERATIONS',
      'BLUE HOUR',
      'SUBMISSIONS',
      'TRACKS 12–18',
    ];
    const jobs = [
      ['Matinée    2 PM', 'Evening    7 PM', 'Last show 10 PM'],
      ['Fenders', 'Dock lines', 'Check the tide'],
      ['Hang on Friday', 'Sketch new cover', 'Pick up ochre'],
      ['Slipping chain', 'Wind by hand', 'Call Mrs Hall'],
      ['Hem, two inches', 'Stitch pockets', 'Sal’s buttons'],
      ['Sound check', 'One last dance', 'Home before dawn'],
      ['City Pages', 'The Hudson Post', 'Try again'],
      ['Albany', 'New Haven', 'Poughkeepsie'],
    ];
    const key = 'schedule' + id;
    canvas(key, 384, 288, (c, w, h) => {
      c.fillStyle = '#243432';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffe697';
      c.font = 'bold 34px Georgia';
      c.fillText(titles[id], 26, 58, 332);
      c.fillRect(22, 76, 337, 2);
      c.font = 'italic 29px Georgia';
      jobs[id].forEach((s, k) => {
        c.fillStyle = k === 2 ? '#e8aa84' : '#f4e9c8';
        c.fillText(s, 54, 129 + k * 54, 298);
        c.fillRect(26, 116 + k * 54, 10, 10);
      });
    });
    box(-0.38, 1.771, -0.071, 1.266, 0.968, 0.083, mahogany, 'wood');
    plane(-0.38, 1.771, -0.026, 1.161, 0.862, cream, key);
    for (let s of [0, 1]) {
      let x = 0.613 + s * 0.421;
      box(x, 1.708, -0.061, 0.389, 0.471, 0.061, cream);
      plane(x, 1.709, -0.028, 0.342, 0.402, paper, id ? artFor(second[id], s) : 'print' + (3 + s));
      face(x, 1.953, -0.02, 0.027, 0.067, red);
    }
    box(0, 1.116, 0.069, 2.45, 0.079, 0.343, oak, 'wood');
    for (let s of [-1, 1]) line(s * 0.923, 0.756, -0.09, s * 0.923, 1.097, 0.174, 0.024, brass);
    group(-0.788, 1.154, 0.054, 0.21, () => {
      pole(0, 0.042, 0, 0.095, 0.084, accent);
      pole(0, 0.085, 0, 0.086, 0.003, 0x503227);
      for (let j = 0; j < 5; j++)
        line(
          -0.056 + j * 0.027,
          0.086,
          0,
          -0.133 + j * 0.055,
          0.228,
          0.018,
          0.007,
          paint[(j + id) % 8],
          'twig',
        );
    });
    if (id % 2) stack(0.504, 1.155, 0.076, id, 4);
    else
      for (let j = 0; j < 3; j++) {
        let x = 0.391 + j * 0.127,
          h = 0.187 + 0.051 * j;
        pole(x, 1.155 + h * 0.5, 0.084, 0.056, h, paint[(j + id) % 8]);
        pole(x, 1.195 + h, 0.084, 0.022, 0.083, green);
        pole(x, 1.232 + h, 0.084, 0.025, 0.021, brass);
      }
    if (id === 0 || id === 7 || id === 4) {
      trunk(0, 0, 0.224, 0.845, accent);
      trunk(0.256, 0.296, 0.195, 0.731, mahogany);
    }
  });
  // Left and right shoes, one still untied.
  for (let s of [-1, 1])
    group(-side * (1.143 + s * 0.094), 0.009, -5.842 + s * 0.121, 0.33 * s + id * 0.37, () => {
      add('ball', 0, 0.019, 0, 0.125, 0.042, 0.297, ink);
      add('ball', 0, 0.059, 0, 0.121, 0.099, 0.287, id % 2 ? mahogany : accent);
      add('pebble', 0, 0.097, -0.059, 0.086, 0.027, 0.104, ink);
      for (let j = 0; j < 5; j++)
        line(
          -0.037,
          0.108 - j * 0.002,
          0.018 + j * 0.014,
          0.036,
          0.108 - j * 0.002,
          0.023 + j * 0.014,
          0.0027,
          paper,
          'twig',
        );
      if (s === 1) line(0.031, 0.102, 0.057, 0.133, 0.002, 0.072, 0.003, paper, 'twig');
    });
}
function studio(id, accent, plaster) {
  const table = [0, 1, 4, 6, 7].includes(id);
  if (table) {
    wall(0, 0.777, 0, 1.88, 0.074, 0.736, oak, 'wood');
    for (let s of [-1, 1]) {
      wall(s * 0.822, 0.37, 0, 0.094, 0.74, 0.643, mahogany, 'wood');
      for (let j = 0; j < 3; j++) box(s * 0.821, 0.172 + j * 0.183, 0.323, 0.078, 0.012, 0.009, brass);
    }
    trunk(0.322, 0, -0.04, 0.716, accent);
    stack(-0.44, 0.001, 0.048, id, 4 + id);
  }
  switch (id) {
    case 0:
      box(-0.18, 1.054, 0, 0.622, 0.482, 0.33, iron);
      box(-0.18, 0.867, 0, 0.772, 0.088, 0.413, ink);
      for (let s of [-1, 1]) {
        const x = -0.18 + s * 0.273;
        face(x, 1.47, 0, 0.242, 0.115, ink);
        face(x, 1.47, 0.066, 0.236, 0.021, brass);
        for (let i = 0; i < 6; i++) {
          const t = (i * pi) / 3;
          face(x + 0.143 * Math.cos(t), 1.47 + 0.143 * Math.sin(t), 0.08, 0.064, 0.014, ink);
        }
        face(x, 1.47, 0.091, 0.034, 0.059, iron);
      }
      line(0.11, 1.135, 0, 0.399, 1.135, 0, 0.089, brass);
      line(0.387, 1.135, 0, 0.423, 1.135, 0, 0.108, ink);
      for (let j = 0; j < 9; j++) box(-0.345 + j * 0.041, 1.072, 0.17, 0.022, 0.172, 0.011, ink);
      for (let j = 0; j < 5; j++) pole(0.656, 0.845 + j * 0.055, 0, 0.219, 0.05, j % 2 ? iron : 0x777765);
      break;
    case 1:
      box(0, 0.856, 0, 1.22, 0.084, 0.282, mahogany, 'wood');
      add('ball', 0, 1.03, 0, 1.73, 0.367, 0.337, mahogany);
      box(0, 1.119, 0, 1.477, 0.054, 0.293, cream);
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 0.452,
          h = j === 1 ? 0.915 : 0.705;
        pole(x, 1.133 + h / 2, 0, 0.013, h, brass);
        line(x, 1.13 + h, 0, x + 0.405, 1.133, 0, 0.004, mahogany);
        for (let k = 0; k < 19; k++)
          box(
            x - 0.011 * (k + 1),
            1.098 + h - k * h * 0.047,
            0,
            0.022 * (k + 1),
            h * 0.049,
            0.012,
            k % 5 ? cream : plaster,
          );
        box(x + 0.07, 1.111 + h, 0, 0.142, 0.065, 0.012, red);
      }
      for (let j = 0; j < 12; j++) face(-0.62 + j * 0.111, 1.071, 0.164, 0.021, 0.021, ink);
      break;
    case 2:
      solid(0, 0.816, 0, 1.06, 1.63, 0.69);
      for (let s of [-1, 1]) line(0.48 * s, 0, 0.22, 0.12 * s, 2.29, -0.157, 0.044, oak);
      line(0, 0, -0.357, 0, 1.89, 0, 0.045, oak);
      box(0, 0.832, 0.23, 1.19, 0.061, 0.283, oak, 'wood');
      box(0, 1.433, 0.16, 0.94, 1.123, 0.049, paper);
      portrait();
      plane(0, 1.433, 0.186, 0.895, 1.083, cream, 'iriscab');
      for (let j = 0; j < 24; j++)
        add('pebble', 0.475 * Math.sin(j * 4), 0.868, 0.29, 0.042, 0.017, 0.052, paint[j % 8]);
      for (let j = 0; j < 6; j++) {
        let x = 0.688 + 0.162 * Math.sin(j * 2),
          z = 0.236 * Math.cos(j),
          h = 0.112 + 0.037 * (j % 3);
        pole(x, h / 2, z, 0.081, h, paint[j]);
        pole(x, h, z, 0.085, 0.015, ink);
      }
      for (let j = 0; j < 34; j++)
        add(
          'pebble',
          Math.cos(j * 36) * 0.73,
          0.003,
          0.494 + 0.219 * Math.sin(j),
          0.044,
          0.005,
          0.037,
          paint[j % 8],
        );
      break;
    case 3:
      wall(0, 1.07, 0, 0.71, 2.14, 0.474, mahogany, 'wood');
      box(0, 0.834, 0.238, 0.45, 1.178, 0.024, ink);
      for (let y of [0.117, 1.47, 2.161]) box(0, y, 0, 0.834, 0.116, 0.536, oak, 'wood');
      face(0, 1.817, 0.26, 0.309, 0.056, brass);
      face(0, 1.817, 0.292, 0.281, 0.015, cream);
      for (let j = 0; j < 60; j++) {
        const a = (j * pi) / 30;
        box(
          0.25 * Math.sin(a),
          1.817 + 0.25 * Math.cos(a),
          0.305,
          0.01,
          j % 5 ? 0.021 : 0.046,
          0.01,
          ink,
          'white',
          0,
          0,
          -a,
        );
      }
      for (let a of [-0.89, 1.08])
        line(0, 1.817, 0.317, Math.sin(a) * 0.19, 1.817 + Math.cos(a) * 0.19, 0.317, 0.011, ink);
      box(0, 0.967, 0.265, 0.019, 0.92, 0.018, brass);
      face(0, 0.544, 0.274, 0.147, 0.035, brass);
      for (let s of [-1, 1]) pole(0.167 * s, 1.051 + 0.11 * s, 0.273, 0.034, 0.505, brass);
      trunk(-0.697, 0, 0, 0.596, green);
      break;
    case 4:
      box(-0.178, 0.872, 0, 0.719, 0.105, 0.298, iron);
      box(-0.428, 1.086, 0, 0.144, 0.372, 0.216, ink);
      box(-0.203, 1.249, 0, 0.576, 0.117, 0.195, ink);
      box(0.044, 1.171, 0, 0.129, 0.279, 0.19, ink);
      line(0.043, 1.099, 0, 0.043, 0.922, 0, 0.009, brass);
      face(-0.473, 1.182, 0.117, 0.099, 0.03, brass);
      for (let j = 0; j < 10; j++) {
        const x = 0.329 + 0.111 * (j % 5),
          z = j < 5 ? 0.088 : -0.091;
        pole(x, 0.914, z, 0.046, 0.16, paint[j % 8]);
        for (let y of [0.835, 0.991]) pole(x, y, z, 0.054, 0.021, oak);
      }
      break;
    case 5:
      wall(0, 0.644, 0, 1.67, 1.288, 0.438, ink);
      wall(0, 0.761, 0.277, 1.662, 0.114, 0.337, mahogany, 'wood');
      box(0, 1.302, 0, 1.73, 0.063, 0.481, mahogany, 'wood');
      for (let j = 0; j < 42; j++) {
        const x = -0.747 + j * 0.0364;
        box(x, 0.828, 0.319, 0.034, 0.036, 0.217, cream);
        if (![2, 6].includes(j % 7)) box(x + 0.018, 0.86, 0.284, 0.018, 0.042, 0.147, ink);
      }
      for (let j = 0; j < 3; j++) box(-0.077 + j * 0.077, 0.061, 0.283, 0.058, 0.043, 0.182, brass);
      box(0, 1.054, 0.229, 0.624, 0.409, 0.015, cream);
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 5; k++) box(0, 0.934 + j * 0.08 + k * 0.008, 0.239, 0.587, 0.002, 0.003, iron);
      for (let j = 0; j < 84; j++)
        box(
          -0.265 + (j % 21) * 0.026,
          0.941 + Math.floor(j / 21) * 0.08 + 0.018 * Math.sin(j),
          0.241,
          0.013,
          0.009,
          0.003,
          ink,
        );
      stack(-0.451, 1.335, 0, id, 3);
      break;
    case 6:
      box(-0.212, 0.873, 0.038, 0.564, 0.118, 0.364, iron);
      box(-0.212, 0.995, -0.074, 0.546, 0.174, 0.174, ink);
      line(-0.519, 1.093, -0.116, 0.095, 1.093, -0.116, 0.047, iron);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 11; i++) pole(-0.43 + 0.043 * i, 0.954, 0.03 + 0.049 * j, 0.017, 0.042, cream);
      box(-0.21, 1.217, -0.174, 0.291, 0.333, 0.012, cream);
      for (let j = 0; j < 9; j++)
        box(-0.21, 1.143 + j * 0.024, -0.166, 0.211 + 0.05 * Math.sin(j), 0.004, 0.004, ink);
      stack(0.53, 0.814, 0, id, 5);
      break;
    case 7:
      trunk(-0.234, 0.814, 0, 0.924, green);
      trunk(-0.212, 1.109, 0, 0.748, mahogany);
      pole(0.558, 0.845, 0, 0.167, 0.06, ink);
      pole(0.558, 1.007, 0, 0.115, 0.297, red, 'white', 'glow');
      add('cap', 0.558, 1.202, 0, 0.349, 0.133, 0.349, ink);
      for (let s of [-1, 1]) pole(0.558 + s * 0.132, 1.006, 0, 0.011, 0.327, iron);
      break;
  }
}
export function dress(id, accent, plaster) {
  letter(id);
  entry(id, accent);
  const [, , , x, z, yaw] = studios[id];
  group(x, 0, z, yaw, () => studio(id, accent, plaster));
  const plantX = [0.28, 0.27, 0.31, 1.76, -0.49, 0.48, 0.62, 1.8][id];
  pot(plantX, 0.001, -0.66, 0.87 + id * 0.068, id);
  workroom(id, () => {
    if (id) keepsake(second[id], -1.832, 0.875, -1.981, -0.175);
    stack(-3.49, 0.874, -1.92, id, 4 + (id % 4));
    group(-2.243, 0.875, -1.978, 0.32, () => {
      pole(0, 0.071, 0, 0.059, 0.142, accent);
      pole(0, 0.143, 0, 0.053, 0.003, ink);
      for (let j = 0; j < 7; j++) {
        const a = Math.sin(j * 13) * 0.065,
          b = Math.cos(j * 13) * 0.065;
        line(
          a * 0.43,
          0.112,
          b * 0.43,
          a,
          0.239 + 0.032 * Math.sin(j),
          b,
          0.006,
          paint[(j + id) % 8],
          'twig',
        );
      }
    });
  });
}
