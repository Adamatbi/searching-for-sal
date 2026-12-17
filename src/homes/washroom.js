import { add, ball, box, group, line, pole, pi } from '../render.js';

const ivory = 0xffefd5,
  nickel = 0xa7b5bb,
  dark = 0x302936,
  amber = 0xac522b;

// Ellie had already packed a toothbrush when Hal bought another one.
function tumbler(x, y, z, c, people) {
  const brushes = people[0] === 'hal' ? ['hal', 'ellie', 'ellie'] : people;
  add('cap', x, y + 0.049, z, 0.097, 0.098, 0.097, c, 'white', pi);
  pole(x, y + 0.094, z, 0.049, 0.009, ivory);
  pole(x, y + 0.099, z, 0.042, 0.002, dark);
  brushes.forEach((name, i) => {
    const child = ['littlelou', 'robin', 'bea', 'ellie'].includes(name);
    const color = [0x319587, 0xdf5942, 0xffb634, 0x5982c9][i];
    const dx = (i - (brushes.length - 1) / 2) * 0.026 + (brushes.length === 1 ? -0.034 : 0);
    const Z = z + (i % 2 ? 0.012 : -0.011);
    const Y = y + (child ? 0.143 : 0.181) + 0.005 * i;
    line(x + dx * 0.52, y + 0.098, Z, x + dx, Y, Z, 0.006, color);
    box(x + dx, Y + 0.011, Z, 0.012, 0.027, 0.005, color);
    for (const t of [-1, 1])
      box(x + dx, Y + 0.011 + 0.006 * t, Z + 0.007, 0.01, 0.01, 0.011, t < 0 ? ivory : 0xbadad7);
  });
}

function pump(x, y, z, c, s) {
  pole(x, y + 0.058, z, 0.041, 0.116, c);
  pole(x, y + 0.054, z, 0.042, 0.052, ivory);
  box(x, y + 0.054, z + 0.042, 0.025, 0.013, 0.002, c);
  add('cap', x, y + 0.127, z, 0.082, 0.022, 0.082, c);
  pole(x, y + 0.146, z, 0.016, 0.025, nickel);
  box(x - s * 0.02, y + 0.163, z, 0.067, 0.011, 0.017, dark);
}

// A flat comb, a sprig rooting in an old jar or an open powder compact.
function kit(x, y, z, key, c) {
  group(x, y, z, -0.17, () => {
    if (['lou', 'ed', 'hal', 'ken', 'otis', 'zoe', 'artie', 'gia'].includes(key)) {
      box(0, 0.004, -0.015, 0.154, 0.008, 0.014, dark);
      for (let j = 0; j < 17; j++) box((j - 8) * 0.009, 0.004, 0.006, 0.004, 0.006, 0.035, dark);
    } else if (['fern', 'park', 'mina', 'asha', 'imani', 'iris', 'architect'].includes(key)) {
      pole(0, 0.043, 0, 0.041, 0.086, amber);
      pole(0, 0.091, 0, 0.032, 0.012, 0x733721);
      line(0, 0.096, 0, 0.031, 0.258, 0, 0.003, 0x58682e);
      for (let i = 0; i < 5; i++) {
        const t = i % 2 ? -1 : 1;
        add(
          'ball',
          0.011 + 0.005 * i + t * 0.036,
          0.149 + i * 0.03,
          0,
          0.093,
          0.009,
          0.049,
          i % 2 ? 0x4d7138 : 0x84a549,
          'white',
          0.34,
          0,
          t * 0.59,
        );
      }
    } else {
      pole(0, 0.012, 0, 0.048, 0.024, dark);
      pole(0, 0.025, 0, 0.041, 0.004, 0xe5ab8c);
      for (let i = 0; i < 2; i++)
        add(
          'pole',
          0,
          0.068,
          -0.046 + i * 0.005,
          0.096 - 0.014 * i,
          i ? 0.003 : 0.009,
          0.096 - 0.014 * i,
          i ? 0xbbd7dd : dark,
          'white',
          pi / 2,
        );
      pole(0.074, 0.022, 0, 0.014, 0.044, c);
      pole(0.074, 0.053, 0, 0.012, 0.018, nickel);
      pole(0.074, 0.071, 0, 0.009, 0.018, 0xb03342);
    }
  });
}

export function flatWashroom(sink, tub, s, c, key) {
  // The basin has no flat rim. Fit a narrow shelf below the mirror.
  box(sink, 1.161, -7.735, 0.832, 0.027, 0.172, ivory);
  for (const t of [-1, 1])
    line(sink + t * 0.313, 1.036, -7.821, sink + t * 0.313, 1.15, -7.674, 0.009, nickel);
  tumbler(sink - s * 0.312, 1.175, -7.713, key === 'lou' ? 0x285398 : c, [key]);
  kit(sink + s * 0.215, 1.175, -7.731, key, c);
  pump(tub + s * 0.415, 0.4235, -7.232, amber, s);
  // Close the gap below the folded towels with a ceramic cistern lid.
  const seat = sink + s * 0.764;
  box(seat, 0.94, -7.616, 0.461, 0.056, 0.265, ivory);
  box(seat - s * 0.159, 0.841, -7.482, 0.085, 0.022, 0.025, nickel);
}

export function suiteWashroom(sink, tub, seat, s, c, people) {
  const key = people[0];
  tumbler(sink - s * 0.313, 0.87, -7.623, c, people);
  pump(sink + s * 0.312, 0.87, -7.629, people.length > 1 ? amber : c, s);
  if (key === 'sun') {
    // Two short brushes up on the counter, one step shared by the twins.
    box(sink, 0.196, -6.947, 0.416, 0.035, 0.271, 0xd94f34);
    for (const t of [-1, 1]) box(sink + t * 0.163, 0.093, -6.947, 0.034, 0.178, 0.223, ivory);
    for (let j = -1; j <= 1; j++) box(sink, 0.215, -6.947 + j * 0.067, 0.342, 0.004, 0.02, ivory);
    const x = tub - 0.227;
    ball(x, 0.532, -6.628, 0.12, 0.081, 0.116, 0xffbb21);
    ball(x, 0.591, -6.595, 0.08, 0.08, 0.08, 0xffc024);
    ball(x, 0.58, -6.555, 0.061, 0.022, 0.043, 0xea5926);
    for (const t of [-1, 1]) ball(x + t * 0.021, 0.6, -6.563, 0.012, 0.012, 0.012, dark);
  } else {
    kit(tub - s * 0.229, 0.495, -6.621, key, c);
  }
  if (people.length > 1) {
    for (const t of [-1, 1]) pole(seat + t * 0.021, 0.79, -7.6, 0.019, 0.011, nickel);
  } else {
    box(seat + s * 0.139, 0.711, -7.486, 0.082, 0.024, 0.019, nickel);
  }
}
