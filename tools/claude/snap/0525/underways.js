import { box, group, solid, plane, ring, line, ball, add, canvas, pi } from './render.js';
import { invert, slot, end, track, stops } from './conduit.js';
const brass = 0xe8ac59,
  iron = 0x413937,
  cream = 0xffebca,
  red = 0xb22e20,
  green = 0x297976;
const shops = ['SIDE B', 'TOYS', 'MARKET', 'LUCA’S', 'COFFEE', 'OWL', 'LENOX', 'BELL'];
const messages = [
  'Cut the wax on the B side',
  'Kites dry by morning',
  'No more sugar. Bring rice.',
  'Two pies for the night shift',
  'Save grounds for the roots',
  'Tune to WNYC at nine',
  'The last page is in the post',
  'Count the ticks between trains',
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
// A cutaway in the plinth, a brass vent cover and bent staples down a chute.
function chute(id) {
  const length = end - slot,
    mid = (end + slot) / 2;
  box(
    mid,
    -0.078,
    0,
    Math.hypot(length, invert),
    0.0015,
    0.042,
    0xb7936b,
    'white',
    0,
    0,
    Math.atan2(invert, length),
    'metal',
  );
  for (const s of [-1, 1]) {
    box(mid, -0.077, s * 0.021, length, 0.155, 0.002, 0x96502c, 'brick');
    box(mid, 0.00075, s * 0.023, length + 0.008, 0.0015, 0.006, brass);
    for (let i = 0; i < 6; i++)
      add('pole', slot + (length * i) / 5, 0.0016, s * 0.023, 0.0035, 0.0005, 0.0035, iron);
    line(slot, 0.002, s * 0.016, end, invert + 0.002, s * 0.016, 0.00068, brass);
  }
  for (let i = 1; i < 33; i++)
    box(slot + (length * i) / 33, (invert * i) / 33, 0, 0.0011, 0.0009, 0.039, iron, 'white', 0, 0, -0.585);
  for (let i = 0; i < 26; i++) box(slot + 0.046 + i * 0.0076, 0.0004, 0, 0.003, 0.001, 0.042, iron);
  box(mid + 0.021, -0.008, 0, length - 0.043, 0.001, 0.04, iron);
  // One screw missing. The raised lip only admits the smallest visitor.
  box(slot + 0.031, 0.013, 0, 0.036, 0.002, 0.049, 0x825239, 'white', 0, 0, -0.139);
  for (const s of [-1, 1]) box(slot + 0.031, 0.006, s * 0.021, 0.038, 0.012, 0.002, brass);
  // A brass envelope mark, smaller than a fingernail.
  for (const s of [-1, 1]) {
    ball(slot + 0.013, 0.009, s * 0.019, 0.0026, 0.0031, 0.0026, 0xffbd52, 'white', 'glow');
    line(slot + 0.012, 0.016, s * 0.008, slot + 0.012, 0.012, 0, 0.00037, brass);
    line(slot + 0.012, 0.01, s * 0.008, slot + 0.012, 0.016, s * 0.008, 0.00032, brass);
  }
  for (const y of [0.01, 0.016]) line(slot + 0.012, y, -0.008, slot + 0.012, y, 0.008, 0.00032, brass);
  group(slot - 0.073, 0.00014, 0.018, -0.23, () => {
    box(0, 0, 0, 0.024, 0.00024, 0.014, cream);
    for (const s of [-1, 1]) box(0.0095 * s, 0.00018, 0, 0.001, 0.00014, 0.013, red);
    plane(0, 0.00024, 0, 0.016, 0.007, 0xffffff, 'tube' + id, 0, -pi / 2, 0, 'sign');
  });
  for (let k = 0; k < 18; k++) {
    const u = Math.sin(k * 23 + id),
      r = 0.0007 + 0.00033 * u;
    add(
      'pebble',
      slot - 0.011 - k * 0.0068,
      r * 0.242,
      0.026 * u,
      r * 1.2,
      r,
      r * 1.4,
      k % 2 ? 0xb38139 : 0xeec782,
    );
  }
  for (let k = 0; k < 11; k++) {
    const a = 0.13 + k * 0.069;
    ball(slot + length * a, 0.003 + invert * a, 0.019, 0.002, 0.002, 0.002, 0xffb546, 'white', 'glow');
  }

  for (const s of [-1, 1]) {
    box(end - 0.001, invert + 0.022, s * 0.068, 0.002, 0.05, 0.096, 0xc28150, 'wood');
    box(end - 0.001, invert + 0.035, 0, 0.002, 0.025, 0.041, iron);
  }
}
// At this scale a matchbox is a bed, a sewing bobbin a table, a red
// button a stool. Model in centimetres inside this local frame.
function lodgings(id) {
  const color = [0x4997aa, 0xffac29, 0x7c9034, 0xee532e, 0x356257, 0x865675, 0xbe7537, 0x6cacb1][id];
  box(0, 2.16, -0.11, 23, 4.72, 0.24, 0xb57253, 'brick');
  plane(0, 2.98, 0.027, 6.32, 2.51, cream, 'tube' + id, 0, 0, 0, 'sign');
  group(id % 2 ? -7 : 7, 0, 1.67, 0.054, () => {
    solid(0, 0.5, 0, 5, 1, 2.7);
    box(0, 0.36, 0, 5, 0.72, 2.7, 0xe2b470, 'wood');
    box(0, 0.41, 1.368, 4.85, 0.52, 0.054, color);
    for (let j = 0; j < 27; j++)
      box(-2.32 + 0.178 * j, 0.41, 1.403, 0.041, 0.35, 0.029, iron, 'white', 0, 0, -0.45);
    ball(0, 0.78, 0, 5.27, 0.62, 2.96, cream);
    box(-0.62, 1.025, 0, 3.43, 0.24, 2.78, color);
    for (let j = 0; j < 16; j++) box(-2.21 + j * 0.212, 1.16, 0, 0.04, 0.035, 2.78, cream);
    ball(1.58, 1.19, 0, 1.34, 0.57, 2.58, cream);
  });
  const x = id % 2 ? 6.7 : -6.7;
  for (const s of [-1, 1]) {
    solid(s * 1.6, 0.576, 2.45, 1.45, 1.15, 1.45);
    solid(x + s * 2.9, 0.26, 2.99, 1.41, 0.52, 1.41);
    solid(x + s * 2.77, 0.7, 0.947, 0.18, 1.4, 0.18);
    line(x + s * 2.77, 0, 0.947, x + s * 2.77, 1.47, 0.947, 0.086, brass);
    for (let j = 0; j < 2; j++) {
      add('pole', x + s * 2.9, 0.135 + 0.265 * j, 2.99, 1.41, 0.246, 1.41, j ? red : cream);
      ring(x + s * 2.9, 0.508, 2.99, 0.522, 0.054, brass, pi / 2);
    }
    for (const h of [0.085, 1.109]) add('pole', s * 1.6, h, 2.45, 1.5, 0.17, 1.5, 0xb07541);
    for (let j = 0; j < 10; j++) add('pole', s * 1.6, 0.225 + 0.09 * j, 2.45, 1.179, 0.095, 1.179, color);
  }
  solid(x, 1.43, 1.425, 6.1, 0.184, 2.1);
  box(x, 1.43, 1.425, 6.1, 0.184, 2.1, 0xf3cb8e, 'wood');
  group(x, 1.526, 1.52, 0.12, () => {
    if (id === 3) {
      for (let i = -1; i <= 1; i++) {
        add('pole', i * 1.83, 0.064, 0, 1.68, 0.13, 1.68, 0xffbb47);
        ring(i * 1.83, 0.126, 0, 0.756, 0.084, 0xbe722c, pi / 2);
        for (let k = 0; k < 7; k++)
          add(
            'pole',
            i * 1.83 + 0.48 * Math.sin(k * 2),
            0.15,
            0.48 * Math.cos(k * 2),
            0.274,
            0.04,
            0.274,
            red,
          );
      }
    } else if (id === 0 || id === 5) {
      box(0, 0.22, 0, 2.7, 0.44, 1.89, 0x90502e);
      add('pole', -0.31, 0.493, 0, 1.682, 0.12, 1.682, 0x151316);
      add('pole', -0.31, 0.579, 0, 0.62, 0.04, 0.62, red);
      line(0.871, 0.826, -0.7, 0.067, 0.619, 0.463, 0.068, brass);
      if (id === 5) add('cap', 1.43, 0.962, 0, 0.56, 1.862, 1.741, brass, 'white', 0, 0, -1.22);
    } else if (id === 1 || id === 6) {
      for (let j = 0; j < 12; j++) {
        const h = 0.641 + 0.61 * Math.abs(Math.cos(j));
        box(-1.63 + 0.295 * j, h / 2, 0, 0.28, h, 0.764, [red, brass, green, cream][j % 4]);
        if (id === 1) box(-1.63 + 0.295 * j, h + 0.32, 0, 0.295, 0.394, 0.763, color, 'white', 0, 0, 0.166);
      }
    } else if (id === 7) {
      for (let k = 0; k < 3; k++) {
        ring((k - 1) * 1.233, 0.69, 0, 0.614, 0.07, brass);
        for (let j = 0; j < 8; j++)
          box((k - 1) * 1.233, 0.69, 0, 1.36, 0.052, 0.07, brass, 'white', 0, 0, (j * pi) / 8);
      }
    } else
      for (let j = -2; j <= 2; j++) {
        add('cap', j, 0.399, 0, 0.682, 0.8, 0.682, 0xb95322, 'white', pi);
        for (let a = -2; a <= 2; a++)
          add('ball', j + a * 0.128, 1.147, 0, 0.207, 0.986, 0.294, 0x73972e, 'white', 0, 0, -a * 0.47);
      }
  });
  // A row of lanterns with low points between the hooks.
  for (let k = 0; k < 13; k++) {
    const y = 4.26 + 0.239 * Math.cos((k * pi) / 2);
    if (k)
      line(
        -10.5 + 1.75 * (k - 1),
        4.26 + 0.239 * Math.cos(((k - 1) * pi) / 2),
        3.37,
        -10.5 + 1.75 * k,
        y,
        3.37,
        0.024,
        iron,
      );
    ball(-10.5 + 1.75 * k, y - 0.112, 3.37, 0.22, 0.34, 0.22, 0xffaf36, 'white', 'glow');
  }
}
function chamber(id) {
  box(-0.011, -0.001, 0, 0.144, 0.002, 0.235, 0xb57a48, 'wood');
  box(-0.011, 0.047, 0, 0.144, 0.003, 0.235, 0x815733, 'wood');
  for (const s of [-1, 1]) {
    const terminal = s === (id % 2 ? -1 : 1) ? id >= 6 : id <= 1;
    if (terminal) box(-0.011, 0.022, s * 0.116, 0.144, 0.05, 0.003, iron);
    else {
      box(-0.05, 0.022, s * 0.116, 0.064, 0.05, 0.003, 0x866648);
      box(0.04, 0.022, s * 0.116, 0.044, 0.05, 0.003, 0x866648);
      box(0, 0.041, s * 0.116, 0.037, 0.012, 0.003, iron);
      ring(0, 0.017, s * 0.114, 0.018, 0.002, brass);
    }
    for (let i = 0; i < 5; i++) box(-0.047, 0.00011, s * (0.027 + 0.017 * i), 0.054, 0.0002, 0.002, brass);
    solid(-0.054, 0.018, s * 0.099, 0.015, 0.036, 0.026);
    for (let i = 0; i < 5; i++)
      box(-0.054, 0.006 + i * 0.007, s * 0.099, 0.015, 0.006, 0.026, 0xdaa65b, 'wood');
  }
  group(0.056, 0, 0, -pi / 2, () => lodgings(id), 0.01);
  for (let j = 0; j < 10; j++) {
    box(-0.072 + 0.006 * j, 0.00032, 0, 0.0035, 0.0004, 0.029, j % 2 ? 0xb95124 : cream);
  }
}
function tube(len) {
  // Copper staves and periodically spaced coupling rings share geometry.
  box(0, -0.001, 0, 0.043, 0.002, len, 0xb5743f, 'wood');
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.355;
    box(
      0.022 * Math.sin(a),
      0.013 + 0.022 * Math.cos(a),
      0,
      0.0082,
      0.0017,
      len,
      [0x885638, 0x995536, 0x965f42][(6 + i) % 3],
      'white',
      0,
      0,
      -a,
      'metal',
    );
  }
  for (const s of [-1, 1]) {
    box(s * 0.019, 0.004, 0, 0.003, 0.01, len, iron);
    box(s * 0.009, 0.00011, 0, 0.00068, 0.00022, len, brass);
  }
  for (let i = 0; i < len / 0.153; i++) {
    const z = -len / 2 + i * 0.153;
    ring(0, 0.013, z, 0.021, 0.00148, i % 3 ? iron : brass);
    box(0, 0.00025, z, 0.031, 0.0005, 0.002, brass);
    const s = i % 2 ? 1 : -1;
    ball(0.016 * s, 0.019, z, 0.004, 0.004, 0.004, 0xffc958, 'white', 'glow');
  }
}
export function underways() {
  for (const [id, z] of stops.entries()) {
    const east = id % 2,
      facing = east ? 0 : pi;
    const x = east ? 15.35 : -4;
    sign(id);
    group(x, 0, z, facing, () => {
      chute(id);
      group(track, invert, 0, 0, () => chamber(id));
    });
    if (id < 6) {
      const length = z - stops[id + 2];
      group(x + (east ? track : -track), invert, z - length / 2, 0, () => tube(length - 0.229));
    }
  }
}
