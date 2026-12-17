import { volume } from './reading.js';
import { bouquet } from './flowers.js';
import { section } from './render.js';
import {
  contact,
  add,
  box,
  wall,
  ball,
  plane,
  ring,
  pole,
  solid,
  line,
  group,
  pi,
  pick,
  rand,
  point,
  canvas,
} from './render.js';
import { iron, brass, green, cream, red, label, glow, steam, pendant } from './block.js';
const silver = 0xaca697;
function fruit(x, y, z, k) {
  const c = pick(
    [
      [0xdb3420, 0xab2115, 0xd73b2a],
      [0xc2be49, 0x9bad4a, 0xe4c73d],
      [0xf38c1d, 0xf19324, 0xe67917],
    ][k],
  );
  if (k === 2) {
    for (let j = 0; j < 9; j++)
      ball(x + 0.063 * Math.cos(j * 0.698), y, z + 0.063 * Math.sin(j * 0.698), 0.09, 0.163, 0.091, c);
    line(x, y + 0.08, z, x - 0.023, y + 0.134, z, 0.018, 0x595227);
  } else {
    const theta = rand(-0.72, 0.81),
      dx = 0.053 * Math.sin(theta),
      dy = 0.053 * Math.cos(theta);
    const size = rand(0.077, 0.094);
    ball(x, y, z, size, size * 0.933, size * 0.983, c);
    if (k === 1) ball(x + dx * 0.57, y + dy * 0.57, z, 0.067, 0.082, 0.065, c);
    const f = k === 1 ? 1.49 : 1;
    line(x + dx * 0.47, y + dy * 0.47, z, x + dx * f, y + dy * f, z + 0.012, 0.003, iron, 'twig');
    if (rand() < 0.19)
      add(
        'ball',
        x + dx * f + 0.009,
        y + dy * f - 0.013,
        z,
        0.048,
        0.006,
        0.019,
        0x385826,
        'white',
        0,
        0.412,
        theta,
      );
  }
}
function crate(x, y, z, k) {
  group(x, y, z, 0, () => {
    box(0, 0.025, 0, 0.66, 0.05, 0.94, 0xfad8a2, 'wood');
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        box(s * 0.321, 0.086 + j * 0.082, 0, 0.025, 0.069, 0.94, 0xffeac9, 'wood');
        box(0, 0.086 + j * 0.082, s * 0.471, 0.66, 0.069, 0.023, 0xecc59b, 'wood');
      }
      for (const v of [-1, 1]) box(s * 0.282, 0.139, v * 0.423, 0.053, 0.28, 0.061, 0xedc691, 'wood');
    }
    solid(0, 0.137, 0, 0.66, 0.274, 0.94);
    if (k < 0) return;
    box(0, 0.184, 0, 0.62, 0.08, 0.9, 0x694728);
    const n = k === 2 ? 2 : 6,
      m = k === 2 ? 4 : 9;
    for (let a = 0; a < n; a++)
      for (let b = 0; b < m; b++) {
        fruit(
          ((a + 0.5) / n - 0.5) * 0.576 + rand(-0.011, 0.011),
          (k === 2 ? 0.297 : 0.261) + rand(0, 0.012),
          ((b + 0.5) / m - 0.5) * 0.875 + rand(-0.01, 0.01),
          k,
        );
      }
    plane(
      0.338,
      0.202,
      0.03,
      0.32,
      0.142,
      0xffefd3,
      label('cost' + k, ['MACOUN $2', 'PEARS  $1', 'PUMPKINS'][k], '#dec398', '#281d10', 'Georgia', 2.4),
      pi / 2,
      0,
      -0.04,
    );
  });
}
function produce() {
  for (let i = 0; i < 3; i++) {
    const z = 6.34 + i * 0.99;
    crate(-3.02, 0, z, -1);
    crate(-3.02, 0.29, z, -1);
    crate(-3.02, 0.58, z, i);
    if (i === 0) crate(-2.32, 0, z, 2);
  }
  for (let i = 0; i < 9; i++) {
    const z = 2.53 - i * 0.585,
      y = i % 2 ? 0.21 : 0;
    if (y) box(-3.29, 0.105, z, 0.46, 0.21, 0.47, 0xf7d19b, 'wood');
    group(-3.22, y, z, 0.12, () => {
      add('cap', 0, 0.21, 0, 0.39, 0.42, 0.39, silver, 'white', pi);
      for (const a of [0.025, 0.363, 0.419]) ring(0, a, 0, 0.127 + 0.16 * a, 0.012, 0xc1bba8, pi / 2);
      bouquet(i);
      solid(0, 0.401, 0, 0.44, 0.8, 0.44);
    });
  }
  group(-2.25, 0, 2.43, 1.08, () => {
    // A complete panel, including its ink, shares a single local coordinate system.
    for (const yaw of [0, pi])
      group(0, 0, 0, yaw, () => {
        const lean = -0.269;
        for (const dx of [-0.33, 0.33]) {
          box(dx, 0.542, 0.163, 0.058, 1.132, 0.066, 0xfec594, 'wood', 0, lean);
          ball(dx, 1.046, 0.061, 0.021, 0.021, 0.015, brass);
          for (const h of [0.201, 0.986]) ball(dx, h, 0.35 - h * 0.276, 0.009, 0.009, 0.008, iron);
        }
        box(0, 0.587, 0.151, 0.636, 0.903, 0.033, iron, 'white', 0, lean);
        plane(0, 0.592, 0.169, 0.606, 0.871, 0xffffff, 'menu', 0, lean, 0, 'sign');
        for (const h of [0.147, 1.026])
          box(0, h, 0.151 - (h - 0.587) * 0.276, 0.61, 0.036, 0.062, 0xe4ac73, 'wood', 0, lean);
        const a = 0.36;
        for (let i = 0; i < 9; i++)
          ring(a, 0.386 + 0.039 * (i / 9) ** 2, i * 0.022, 0.0123, 0.0026, brass, 0, i % 2 ? pi / 2 : 0);
      });
    line(-0.37, 1.057, 0, 0.37, 1.057, 0, 0.022, brass);
    for (const t of [-1, 1]) {
      ball(0.37 * t, 1.057, 0, 0.018, 0.052, 0.052, brass);
      for (const d of [-1, 1]) solid(0.327 * t, 0.08, 0.295 * d, 0.058, 0.161, 0.089);
    }
    solid(0, 0.605, 0, 0.67, 0.936, 0.43);
  });
}
const aisles = [
  ['P A N T R Y', ['Rigatoni', 'Sea Salt', 'Farina', 'Rice'], [0x264477, cream, red]],
  ['P R E S E R V E S', ['Pear', 'Quince', 'Fig', 'Peach'], [0x962b17, 0xc37724, 0x773329]],
  ['T E A   &   C O F F E E', ['Roast', 'Assam', 'Café', 'Chai'], [0x394431, 0x4d2420, 0xc19056]],
  ['C E R E A L S', ['Oat Bran', 'Granola', 'Grits', 'Maple'], [0xeb9233, red, cream]],
  ['O I L   &   V I N E G A R', ['Oliva', 'Cider', 'Aceto', 'Lime'], [0x354021, 0x8d7527, 0x30361a]],
  ['T I N N E D   G O O D S', ['Pears', 'Tuna', 'Peas', 'Corn'], [green, brass, 0xe7c7a5]],
  ['C O R D I A L S', ['Ginger', 'Soda', 'Fizz', 'Cola'], [0xb34825, 0x3c5141, 0x662917]],
];
let aisle = 0;
function shelf(x, z, yaw) {
  const idx = aisle++,
    [name, kinds, tints] = aisles[idx],
    rows = [5, 7, 6, 5, 5, 7, 5][idx];
  const width = idx === 6 ? 2.38 : 2.65;
  const tall = idx === 4 || idx === 6;
  group(x, 0, z, yaw, () => {
    wall(0, 1.22, -0.022, width, 2.44, 0.375, 0x65351b, 'wood');
    for (let s of [-1, 1]) box(s * (width * 0.5 - 0.028), 1.22, 0.163, 0.055, 2.44, 0.39, 0xb57140, 'wood');
    box(0, 2.43, 0.118, width + 0.05, 0.221, 0.451, green);
    plane(
      0,
      2.431,
      0.354,
      width * 0.84,
      0.15,
      cream,
      label('category' + idx, name, null, cream, 'Georgia', 11),
      0,
      0,
      0,
      'sign',
    );
    for (let i = 0; i < rows; i++) {
      const y = 0.118 + (i * 2.206) / rows,
        n = idx % 2 ? 15 : 12;
      box(0, y - 0.03, 0.186, width, 0.059, 0.357, 0xe1ac68, 'wood');
      box(0, y - 0.042, 0.366, width, 0.018, 0.013, brass);
      for (let j = 0; j < n; j++) {
        const a = (i + Math.floor(j / (n / 3))) % 4,
          c = tints[a % 3],
          w = (width - 0.163) / n,
          xx = (j - (n - 1) / 2) * w,
          h = (2.194 / rows) * (0.761 + 0.117 * Math.sin(a * 5 + i)),
          d = rand(0.234, 0.26);
        if (j % (n / 3) === 1)
          plane(
            xx,
            y - 0.027,
            0.379,
            0.129,
            0.058,
            cream,
            label('price' + a, ['$3.29', '$4.99', '$1.95', '$8.25'][a], '#fcefca', '#301e16', 'Arial', 2.12),
            0,
            0,
            0,
            'sign',
          );
        if (rand() < 0.084) continue;
        if (tall || idx === 1 || idx === 5) {
          const r = Math.min(0.072, w * 0.426),
            body = h * (tall ? 0.68 : 0.935);
          pole(xx, y + body / 2, d, r, body, c, 'white', 'glass');
          if (tall) {
            add('cap', xx, y + body + 0.029, d, r * 2, 0.065, r * 2, c);
            pole(xx, y + h * 0.912, d, r * 0.428, h * 0.203, c);
          }
          pole(xx, y + h - 0.006, d, tall ? r * 0.49 : r * 1.01, 0.023, a % 2 ? brass : iron);
          pole(xx, y + body * 0.505, d, r * 1.017, body * 0.56, a % 2 ? cream : 0xf4c974);
          plane(
            xx,
            y + body * 0.525,
            d + r * 1.049,
            r * 1.68,
            0.048,
            0xffffff,
            label('item' + idx + a, kinds[a], null, '#571f15', 'Georgia', 2.54),
          );
        } else {
          box(xx, y + h / 2, d, w * 0.89, h, 0.166, c);
          plane(
            xx,
            y + h * 0.656,
            d + 0.086,
            w * 0.799,
            h * 0.29,
            cream,
            label('item' + idx + a, kinds[a], '#f5dfb8', '#402517', 'Georgia', 1.9),
          );
          for (let b of [0.14, 0.21, 0.88]) box(xx, y + h * b, d + 0.086, w * 0.88, 0.009, 0.005, brass);
        }
      }
    }
  });
}
function market() {
  box(-8, -0.05, 2, 8, 0.1, 10, 0xffdeaf, 'wood');
  for (const s of [-1, 1]) wall(-11.94, 2, 2 + 2.785 * s, 0.12, 4, 4.43, 0xc29e82, 'brick');
  wall(-11.94, 3.25, 2, 0.12, 1.5, 1.15, 0xc29e82, 'brick');
  box(-8, 3.962, 2, 8, 0.222, 10, 0x836855, 'wood');
  for (const z of [-2.94, 6.94]) wall(-8, 2, z, 8, 4, 0.19, 0xb77553, 'brick');
  for (let i = 0; i < 3; i++) {
    if (i === 0) group(0, 0.24, 0, 0, () => shelf(-11.294, 4.46, pi / 2));
    if (i === 2) shelf(-11.615, -1.21, pi / 2);
    for (const x of [-5.74, -9.39]) pendant(x, 2.69, 5.31 - i * 2.94);
  }
  for (const x of [-5.74, -8.57]) {
    shelf(x, -2.6, 0);
    shelf(x, 6.6, pi);
  }
  shelf(-4.56, -1.08, -pi / 2);
  // Restocking in progress. Chipped dolly, two orchard crates and a
  // crumpled paper bag. The tiny fruit stickers carry a packing date.
  group(-7.33, 0, -0.968, 0.31, () => {
    for (const a of [-1, 1]) {
      add('pole', a * 0.389, 0.115, -0.431, 0.235, 0.079, 0.235, iron, 'white', 0, 0, pi / 2);
      add('pole', a * 0.389, 0.115, -0.431, 0.121, 0.084, 0.121, silver, 'white', 0, 0, pi / 2);
      pole(a * 0.26, 0.679, -0.513, 0.026, 1.242, 0x9f3823);
      box(0, a * 0.307 + 0.492, -0.513, 0.492, 0.084, 0.031, red);
      pole(a * 0.262, 1.26, -0.514, 0.031, 0.237, iron);
    }
    line(-0.26, 1.371, -0.513, 0.26, 1.371, -0.513, 0.023, red);
    box(0, 0.028, 0, 0.744, 0.051, 0.986, iron);
    solid(0, 0.682, -0.514, 0.587, 1.376, 0.078);
    crate(0, 0.057, 0, -1);
    crate(0.011, 0.349, 0, 0);
    for (let k = 0; k < 3; k++) {
      const x = 0.414 + k * 0.073,
        z = 0.677 + 0.112 * Math.sin(5 * k);
      fruit(x, 0.043, z, 0);
      plane(
        x,
        0.083,
        z,
        0.021,
        0.012,
        cream,
        label('farm', '4045', '#ffdd9a', '#48260f', 'Arial', 2),
        k,
        -pi / 2,
      );
    }
    plane(
      -0.143,
      0.002,
      0.831,
      0.228,
      0.394,
      cream,
      label(
        'shipment',
        'DELIVERY   0046|BARD FARM|Red Hook, NY|2   Macoun|3   Seckel|5   Fresh cider|Paid   •   Benny',
        '#f5ebd2',
        '#513222',
        'Georgia',
        0.58,
      ),
      0.163,
      -pi / 2,
      0,
      'sign',
    );
  });
  // The food case is sealed. Its cooling vents are below the drawers.
  group(-8.42, 0, 3.4, pi / 2, () => {
    wall(0, 0.371, -0.416, 3.24, 0.742, 0.87, 0xbb8a61, 'wood');
    for (const s of [-1, 1]) {
      box(s * 0.825, 0.414, 0.024, 1.487, 0.534, 0.04, green);
      for (let k = 0; k < 12; k++) box(s * 0.825, 0.218 + k * 0.033, 0.046, 1.36, 0.018, 0.02, iron);
      for (const x of [-0.689, 0.689])
        for (const y of [0.184, 0.655]) ball(s * 0.825 + x, y, 0.047, 0.014, 0.014, 0.012, brass);
      for (let a = 0; a < 3; a++) {
        const x = s * (a * 0.525 + 0.267);
        box(x, 0.386, -0.862, 0.503, 0.66, 0.034, 0xd4a26f, 'wood');
        box(x, 0.613, -0.888, 0.195, 0.027, 0.036, brass);
      }
    }
    box(0, 0.045, 0.023, 3.25, 0.067, 0.06, iron);
    box(0, 0.775, -0.41, 3.32, 0.083, 0.94, 0xdaa365);
    solid(0, 1.11, -0.47, 3.18, 0.662, 0.757);
    box(0, 1.11, -0.812, 3.18, 0.662, 0.073, 0x423327);
    for (let s of [-1, 1]) {
      box(s * 1.585, 1.114, -0.451, 0.04, 0.662, 0.78, brass);
      for (let k = 0; k < 3; k++) box(s * (0.524 + k * 0.52), 1.11, -0.076, 0.015, 0.657, 0.028, silver);
      box(s * 0.71, 1.704, -0.808, 0.024, 0.46, 0.03, brass);
    }
    for (let layer of [0, 1]) {
      const y = 0.818 + layer * 0.312;
      box(0, y, -0.462, 3.14, 0.03, 0.724, silver);
      box(0, y + 0.274, -0.17, 3.14, 0.014, 0.018, cream, 'white', 0, 0, 0, 'glow');
      for (let j = -3; j < 3; j++) {
        const x = (j + 0.5) * 0.52;
        if (!layer) {
          for (let i = 0; i < 2; i++) {
            pole(
              x + i * 0.022,
              y + 0.073 + i * 0.113,
              -0.402,
              0.201 - i * 0.02,
              0.114,
              [0xe0a846, red, cream][(j + 3) % 3],
            );
            pole(x + i * 0.022, y + 0.128 + i * 0.113, -0.402, 0.183 - i * 0.021, 0.006, cream);
          }
        } else {
          for (let i = -1; i <= 1; i++) {
            const px = x + 0.151 * i;
            add(
              'pole',
              px,
              y + 0.092,
              -0.448,
              0.148,
              0.421,
              0.148,
              j % 2 ? 0x904228 : 0x9a2518,
              'white',
              pi / 2,
            );
            add(
              'pole',
              px,
              y + 0.092,
              -0.235,
              0.129,
              0.009,
              0.129,
              j % 2 ? 0xf3c381 : 0xcc655d,
              'white',
              pi / 2,
            );
            for (let k = 0; k < 14; k++) {
              const a = k * 2.4,
                r = 0.048 * Math.sqrt(k / 14);
              add(
                'pebble',
                px + r * Math.cos(a),
                y + 0.092 + r * Math.sin(a),
                -0.227,
                0.013,
                0.009,
                0.003,
                cream,
              );
            }
          }
        }
        const text = [
          'EDAM',
          'CHEDDAR',
          'BRIE',
          'GOUDA',
          'ASIAGO',
          'FONTINA',
          'SALAMI',
          'TURKEY',
          'CAPICOLA',
          'ROAST',
          'GENOA',
          'HAM',
        ][j + 3 + layer * 6];
        box(x, y + 0.066, -0.149, 0.24, 0.118, 0.018, brass);
        plane(
          x,
          y + 0.066,
          -0.136,
          0.223,
          0.097,
          cream,
          label(text, text + '|$' + (7 + ((j + 4) % 5)) + '.99 / lb', '#fff0ca', '#3f2615', 'Georgia', 2.26),
          0,
          0,
          0,
          'sign',
        );
      }
    }
    plane(0, 1.108, -0.052, 3.128, 0.641, cream, 'white', 0, 0, 0, 'vitrine');
    box(0, 1.46, -0.46, 3.29, 0.04, 0.86, brass);
    box(0, 1.955, -0.831, 1.584, 0.334, 0.039, brass);
    plane(0, 1.955, -0.81, 1.56, 0.31, 0xffffff, label('deli', 'DELICATESSEN', '#381812'), 0, 0, 0, 'sign');
    plane(
      0,
      1.955,
      -0.852,
      1.54,
      0.298,
      cream,
      label(
        'callin',
        'ORDERS   •   Ring twice for Benny|46 HUDSON    /    WE DELIVER',
        '#19332b',
        cream,
        'Georgia',
        5.16,
      ),
      pi,
      0,
      0,
      'sign',
    );
    // Display cabinet access on the clerk's side. Receipts clip to the rail.
    for (const side of [-1, 1]) {
      box(side * 0.783, 1.11, -0.861, 1.478, 0.59, 0.024, 0x847567);
      box(side * 0.783, 1.11, -0.876, 1.394, 0.518, 0.014, 0x483a33);
      box(side * 1.37, 1.137, -0.893, 0.026, 0.309, 0.038, silver);
    }
    box(0, 1.395, -0.891, 2.527, 0.033, 0.026, silver);
    const tickets = [
      'A. North   /   50|Pastrami on rye|No pickle this time',
      'Unit truck   /   south end|12 egg sandwiches|3 extra coffees',
      'Ellison   /   44|2 turkey on rolls|Mustard on the side',
      'Sal   /   cab stand|Half a pound of Swiss|Save the crumbs',
    ];
    for (const [j, name] of tickets.entries()) {
      const x = 0.938 - j * 0.53,
        y = 1.237 + 0.006 * Math.cos(j * 2);
      plane(
        x,
        y,
        -0.913,
        0.346,
        0.306,
        cream,
        label('call' + j, name, '#fff0cb', '#261711', 'Georgia', 0.935),
        pi,
        0,
        (j - 1) * 0.04,
        'sign',
      );
      box(x, 1.395, -0.921, 0.042, 0.044, 0.023, iron);
    }
    // A vintage scale complete with a shallow pan, needle and counterweight.
    group(1.219, 1.483, -0.421, 0, () => {
      box(0, 0.043, 0, 0.422, 0.084, 0.368, green);
      add('pole', 0, 0.246, 0, 0.316, 0.252, 0.316, green, 'white', pi / 2);
      add('pole', 0, 0.246, 0.131, 0.289, 0.027, 0.289, cream, 'white', pi / 2);
      for (let n = 0; n < 46; n++) {
        const a = 0.923 + n * 0.098;
        box(
          0.123 * Math.sin(a),
          0.246 - 0.123 * Math.cos(a),
          0.149,
          0.003,
          n % 5 ? 0.014 : 0.039,
          0.005,
          iron,
          'white',
          0,
          0,
          a,
        );
      }
      line(0, 0.246, 0.152, 0.057, 0.351, 0.153, 0.005, red);
      ball(0, 0.246, 0.154, 0.018, 0.018, 0.016, brass);
      pole(0, 0.409, 0, 0.035, 0.093, brass);
      add('cap', 0, 0.48, 0, 0.441, 0.069, 0.441, silver, 'white', pi);
      ring(0, 0.515, 0, 0.22, 0.008, brass, pi / 2);
    });
    for (let i = 0; i < 9; i++) {
      const x = i * 0.121 - 0.51;
      pole(x, 1.566, -0.38, 0.041, 0.19, pick([0xc18d33, 0x5e7c43, red]));
      pole(x, 1.57, -0.38, 0.042, 0.086, cream);
      pole(x, 1.67, -0.38, 0.043, 0.026, brass);
    }
  });
  // A gnawed notch in the baseboard under the pantry at the rear party wall.
  group(-11.01, 0, 4.46, pi / 2, () => {
    wall(0, 1.49, -0.665, 3.23, 2.52, 0.407, 0xb59770, 'wood');
    wall(0, 0.252, -0.416, 3.24, 0.044, 0.87, 0x997556, 'wood');
    for (const s of [-1, 1]) wall(s * 1.486, 1.46, -0.226, 0.267, 2.43, 0.459, 0xa07249, 'wood');
    wall(0, 0.118, -0.837, 3.23, 0.236, 0.046, 0x96572f, 'wood');
    for (const s of [-1, 1]) {
      wall(s * 0.886, 0.117, -0.037, 1.48, 0.234, 0.082, 0xffd8ae, 'wood');
      wall(s * 1.56, 0.116, -0.43, 0.083, 0.232, 0.85, 0xdfbc8d, 'wood');
      for (const y of [0.059, 0.218]) box(s * 0.89, y, 0.011, 1.46, 0.025, 0.033, brass);
      for (let i = 0; i < 9; i++) {
        const x = 0.008 + i * 0.0162,
          h = 0.163 - Math.sqrt(0.146 ** 2 - x * x) * 0.58 + rand(-0.009, 0.009);
        wall(x * s, 0.234 - h / 2, -0.037, 0.0165, h, 0.082, 0xffd8ae, 'wood');
      }
    }

    for (const x of [-1.44, 1.44])
      for (let k = 0; k < 6; k++) {
        box(x, 0.48 + k * 0.385, 0.018, 0.24, 0.342, 0.055, 0xb58250, 'wood');
        ball(x, 0.48 + k * 0.385, 0.062, 0.045, 0.046, 0.058, brass);
      }
    burrow();
    cozy();
  });
  for (let k = 0; k < 11; k++)
    add('pebble', -11.01 + rand(0, 0.142), 0.002, 4.46 + rand(-0.159, 0.115), 0.008, 0.004, 0.006, 0xb79861);
  for (let i = 0; i < 3; i++) crate(-5.11, 0, 2.34 - i * 0.974, i);
}
function button(x, z, r, col) {
  contact(x, z, r * 1.7, r * 1.7);
  pole(x, 0.004, z, r, 0.008, col);
  ring(x, 0.008, z, r * 0.82, 0.0012, cream, pi / 2);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) pole(x + dx * r * 0.19, 0.008, z + dz * r * 0.19, r * 0.09, 0.001, iron);
}
function burrow() {
  for (let i = 0; i < 12; i++) {
    let x = (i - 5.5) * 0.162,
      y = 0.182 + 0.03 * Math.cos(i * 1.2);
    line(x, y, -0.66, x + 0.162, 0.182 + 0.03 * Math.cos((i + 1) * 1.2), -0.66, 0.002, iron);
    ball(x, y - 0.011, -0.66, 0.014, 0.022, 0.014, 0xffc663, 'white', 'glow');
    glow(x, y - 0.012, -0.655, 0.067);
  }
  // The mouse reads about rooms inside rooms. Two novels are marked mid-page.
  for (let i = 0; i < 14; i++) {
    const x = -0.82 + i * 0.032,
      h = 0.14 + 0.057 * (0.5 + 0.5 * Math.cos(i * 1.2));
    volume(i, x, 0, -0.618, 0.0315, h, 0.14 + 0.01 * Math.cos(i * 3));
  }
  // A bookshop hold slip on the wall beside the two teacups.
  group(-1.503, 0.105, -0.44, pi / 2, () => {
    box(0, 0, 0, 0.355, 0.177, 0.015, 0x734623, 'wood');
    plane(
      0,
      0,
      0.008,
      0.321,
      0.149,
      cream,
      label(
        'hold',
        'LENOX BOOKS   •   ON HOLD|Mrs. Frisby and the Rats of NIMH|For Min   /   collect after closing',
        '#ffe8b7',
        '#312017',
        'Georgia',
        2.12,
      ),
      0,
      0,
      0,
      'sign',
    );
    for (const s of [-1, 1]) ball(s * 0.152, 0.069, 0.011, 0.006, 0.006, 0.005, brass);
  });
  solid(-0.616, 0.098, -0.702, 0.473, 0.196, 0.171);
  plane(-0.08, 0.133, -0.808, 0.251, 0.126, 0xffdfb5, 'print1', 0, 0, 0, 'label');
  for (const x of [-0.21, 0.05]) box(x, 0.133, -0.8, 0.012, 0.15, 0.012, brass);
  for (const y of [0.063, 0.204]) box(-0.08, y, -0.8, 0.269, 0.012, 0.012, brass);
  for (let i = 0; i < 4; i++) {
    let x = i === 0 ? 0.306 : -0.26 - 0.138 * i,
      z = i === 0 ? -0.565 : -0.29;
    contact(x, z, 0.126, 0.113);
    pole(x, 0.057, z, 0.043, 0.11, iron);
    for (let k = 0; k < 27; k++)
      pole(x, 0.017 + k * 0.003, z, rand(0.045, 0.048), 0.003, pick([0xb8312a, 0x9e3022, 0xad3922]));
    for (const y of [0.007, 0.106]) pole(x, y, z, 0.057, 0.014, 0xd1975d);
    solid(x, 0.06, z, 0.1, 0.12, 0.1);
  }
  box(0.667, 0.043, -0.48, 0.363, 0.086, 0.184, 0xd98542);
  solid(0.667, 0.05, -0.48, 0.36, 0.1, 0.18);
  plane(
    0.667,
    0.043,
    -0.387,
    0.351,
    0.078,
    0xffffff,
    label('matches', '♦  SAFETY MATCHES  ♦', '#f7cb7e', '#922819', 'Georgia', 4.3),
  );
  box(0.665, 0.104, -0.481, 0.324, 0.044, 0.168, 0x9e3027);
  ball(0.54, 0.122, -0.46, 0.073, 0.039, 0.158, cream);
  for (let i = 0; i < 6; i++)
    button(rand(-0.22, 0.51), rand(-0.52, -0.12), rand(0.015, 0.038), pick([0x2a4a46, red, brass, cream]));
  for (let i = 0; i < 33; i++) {
    const x = rand(-1.2, 1.2),
      z = rand(-0.79, -0.08);
    add('pebble', x, 0.002, z, 0.013, 0.006, 0.008, brass);
  }
  for (let i = 0; i < 9; i++) {
    let x = 0.34 + 0.084 * i;
    line(x, 0.01, -0.77, x + 0.04, 0.14, -0.74, 0.003, green);
    for (let k = 0; k < 6; k++)
      ball(x + 0.038 + 0.018 * Math.cos(k), 0.145 + 0.018 * Math.sin(k), -0.735, 0.02, 0.02, 0.01, cream);
    ball(x + 0.038, 0.145, -0.726, 0.02, 0.02, 0.01, brass);
  }
}
function table(x, z) {
  group(x, 0, z, 0, () => {
    pole(0, 0.758, 0, 0.449, 0.055, 0xd1b28a, 'wood');
    ring(0, 0.75, 0, 0.442, 0.019, brass, pi / 2);
    solid(0, 0.75, 0, 0.84, 0.08, 0.84);
    pole(0, 0.36, 0, 0.052, 0.75, iron);
    pole(0, 0.017, 0, 0.286, 0.034, iron);
    solid(0, 0.37, 0, 0.11, 0.74, 0.11);
    if (z === -8.97) return; // Laptop and occupied chair are part of the seated character’s setup.
    for (const s of [-1, 1]) {
      group(0, 0, 0.671 * s, s === 1 ? 0 : pi, () => {
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            line(0.187 * a, 0.018, b * 0.188, 0.148 * a, 0.48, b * 0.148, 0.016, iron);
            solid(0.16 * a, 0.233, 0.166 * b, 0.04, 0.466, 0.044);
          }
        pole(0, 0.47, 0, 0.215, 0.038, 0x9e6134, 'wood');
        solid(0, 0.47, 0, 0.42, 0.05, 0.42);
        for (let k = 0; k < 9; k++) {
          const a = (k - 4) * 0.28,
            X = 0.21 * Math.sin(a),
            Z = 0.21 * Math.cos(a);
          line(X, 0.47, Z, X, 0.882, Z + 0.04, 0.014, iron);
          if (k !== 4) box(X, 0.874, Z + 0.04, 0.062, 0.059, 0.032, 0xb07841, 'wood', a);
        }
        solid(0, 0.696, 0.21, 0.4, 0.419, 0.034);
      });
    }
    pole(0.18, 0.81, 0.11, 0.109, 0.018, cream);
    add('cap', 0.18, 0.869, 0.11, 0.137, 0.102, 0.137, cream, 'white', pi);
    ring(0.18, 0.916, 0.11, 0.065, 0.005, cream, pi / 2);
    pole(0.18, 0.918, 0.11, 0.061, 0.003, 0x855033);
    ring(0.249, 0.871, 0.11, 0.032, 0.009, cream);
    steam.push([point(0.18, 0.925, 0.11), 0.12]);
    box(-0.152, 0.798, -0.09, 0.313, 0.018, 0.347, cream, 'white', 0.22);
    plane(-0.15, 0.808, -0.09, 0.31, 0.34, 0xefe5d8, 'flyer', 0.22, -pi / 2);
    for (let i = 0; i < 9; i++) {
      const t = i - 4;
      ball(
        -0.153 + t * 0.024,
        0.845,
        0.145 + 0.004 * t * t,
        0.054,
        0.077 - 0.008 * Math.abs(t),
        0.119 - 0.01 * Math.abs(t),
        i % 2 ? 0xc6792c : 0xda9136,
      );
    }
  });
}
function cafe() {
  for (const z of [-4.67, -8.97, -11.47]) table(-1.94, z);
  group(-2.75, 0, -6.5, pi / 2, () => {
    wall(0, 0.54, -0.29, 1.56, 0.57, 0.59, 0x165b51);
    for (const x of [-0.652, 0.652]) wall(x, 0.13, -0.29, 0.243, 0.26, 0.58, iron);
    wall(0, 0.13, -0.57, 1.29, 0.26, 0.049, iron);
    plane(
      0,
      0.53,
      0.009,
      1.38,
      0.36,
      0xffffff,
      label('coffee', 'Village Coffee Co.', null),
      0,
      0,
      0,
      'label',
    );
    for (let i = 0; i < 4; i++) {
      group(-0.56 + i * 0.378, 0.449, -0.29, i * 0.97, () => bouquet([1, 2, 2, 4][i]), 0.91);
    }
    for (let j = 0; j < 65; j++) {
      let x = rand(-0.55, 0.55),
        z = rand(-0.52, 0.015),
        h = rand(0.008, 0.059);
      add('pebble', x, h * 0.22, z, h * 0.7, h * 0.61, h * 0.82, pick([0x6d5c40, 0x8a6335, 0x536024]));
      if (j % 6 === 0) {
        pole(x, h, z, 0.005, 0.09, cream);
        ball(x, h + 0.043, z, 0.057, 0.036, 0.056, 0xd07b36);
      }
    }
    button(-0.215, -0.29, 0.042, brass);
    moss();
  });
}
export function shops() {
  produce();
  section(0, true, 'shop', market);
  cafe();
}

// A hand-sized reading nook, furnished with scavenged everyday objects.
function cozy() {
  canvas('timepiece', 384, 384, (c, w) => {
    c.translate(w / 2, w / 2);
    c.beginPath();
    c.arc(0, 0, 190, 0, 2 * pi);
    c.fillStyle = '#e7c88a';
    c.fill();
    c.fillStyle = '#39200c';
    c.textAlign = 'center';
    c.font = 'bold 40px Georgia';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((i * pi) / 30);
      c.fillRect(-2, -174, 4, i % 5 ? 10 : 19);
      c.restore();
      if (i % 5 === 0)
        c.fillText(i / 5 || 12, 123 * Math.sin((i * pi) / 30), 12 - 123 * Math.cos((i * pi) / 30));
    }
    c.save();
    c.rotate(-0.91);
    c.fillRect(-6, -98, 12, 107);
    c.rotate(1.97);
    c.fillRect(-4, -132, 8, 147);
    c.restore();
  });
  const x = 0.167;
  ring(x, 0.143, -0.77, 0.051, 0.007, brass);
  plane(x, 0.143, -0.767, 0.1, 0.1, 0xffffff, 'timepiece', 0, 0, 0, 'label');
  ring(x, 0.207, -0.77, 0.008, 0.0028, brass);
  const tx = -0.217,
    tz = -0.59;
  pole(tx, 0.039, tz, 0.014, 0.072, 0xe3a165, 'wood');
  pole(tx, 0.077, tz, 0.087, 0.008, brass, 'wood');
  solid(tx, 0.079, tz, 0.144, 0.011, 0.138);
  for (let i = 0; i < 2; i++) {
    const x = tx - 0.035 + 0.067 * i;
    pole(x, 0.084, tz, 0.027, 0.004, cream);
    add('cap', x, 0.099, tz, 0.031, 0.028, 0.031, cream, 'white', pi);
    pole(x, 0.113, tz, 0.015, 0.001, 0x533026);
    ring(x, 0.113, tz, 0.015, 0.0018, brass, pi / 2);
    ring(x - 0.016, 0.1, tz, 0.007, 0.002, cream);
  }
  steam.push([point(tx, 0.119, tz), 0.036]);
  for (let i = 0; i < 2; i++) {
    const x = i === 1 ? 0.181 : -0.33,
      z = i === 1 ? -0.256 : -0.565;
    contact(x, z, 0.061, 0.064);
    pole(x, 0.027, z, 0.026, 0.054, 0x7a6152);
    ring(x, 0.053, z, 0.027, 0.002, 0xddb87b, pi / 2);
    for (let j = 0; j < 25; j++)
      line(
        x,
        0.036,
        z,
        x + 0.039 * Math.cos(j),
        0.093 + 0.031 * Math.sin(j * 5.87),
        z + 0.031 * Math.sin(j),
        0.0031,
        pick([0x354012, 0x4d6325, 0xb59a48]),
        'twig',
      );
  }
  for (let i = 0; i < 7; i++) {
    const x = 0.246 + i * 0.061;
    line(x, 0.007, -0.54, x + 0.03, 0.007, -0.15, 0.0018, 0x982724, 'pole');
  }
  for (const dx of [-1, 1]) {
    const x = 0.076 + dx * 0.062;
    contact(x, -0.357, 0.086, 0.086);
    pole(x, 0.003, -0.357, 0.048, 0.006, 0xb97639);
    ring(x, 0.006, -0.357, 0.047, 0.002, brass, pi / 2);
    plane(
      x,
      0.0064,
      -0.357,
      0.069,
      0.036,
      0xffffff,
      label('coin', 'NYC', null, '#e7ab62', 'Georgia', 2),
      0.4 * dx,
      -pi / 2,
    );
  }
  // Wool blanket weave and stitched border.
  for (let i = 0; i < 17; i++)
    box(0.59 + i * 0.013, 0.127, -0.48, 0.004, 0.001, 0.17, i % 4 === 0 ? cream : 0x78291d);
  for (let i = 0; i < 9; i++) box(0.692, 0.128, -0.558 + i * 0.019, 0.21, 0.001, 0.003, 0xc8803e);
  for (let k = 0; k < 2; k++) {
    const x = k ? 0.417 : -0.395;
    box(x, 0.042, -0.783, 0.011, 0.084, 0.009, iron);
    ball(x, 0.068, -0.776, 0.038, 0.052, 0.038, 0xffcb6e, 'white', 'glow');
    add('cap', x, 0.105, -0.775, 0.054, 0.034, 0.054, brass);
    glow(x, 0.068, -0.747, 0.144);
  }
}
function moss() {
  box(0, 0.129, -0.533, 1.17, 0.251, 0.017, 0x86764e, 'wood');
  for (let i = 0; i < 135; i++) {
    const x = rand(-0.49, 0.49),
      z = rand(-0.51, 0.017),
      h = rand(0.012, 0.077),
      r = rand(0.005, 0.021);
    contact(x, z, r * 1.76, r * 1.7);
    const edge = Math.abs(x) > 0.36 || z < -0.411;
    const y = edge ? h * 1.89 : h * 0.33;
    line(x, 0.001, z, x + 0.007, y, z, 0.0018, 0x789342, 'twig');
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + i;
      add(
        'ball',
        x + 0.007 + r * Math.cos(a) * 0.57,
        y,
        z + r * Math.sin(a) * 0.57,
        r,
        0.003,
        r * 1.37,
        pick([0x728342, 0x3e7127, 0x477219]),
        'white',
        rand(-0.5, 0.5),
        -a + 1.57,
      );
    }
    if (edge && i % 6 === 0) ball(x + 0.006, y + 0.012, z, 0.009, 0.012, 0.009, 0xffc766, 'white', 'glow');
  }
  for (let i = 0; i < 11; i++) {
    let x = rand(-0.461, 0.471),
      h = rand(0.055, 0.164),
      z = rand(-0.51, -0.37);
    contact(x, z, 0.061, 0.055);
    add('twig', x, h / 2, z, 0.014, h, 0.014, cream);
    ring(x, h - 0.027, z, 0.009, 0.002, cream, pi / 2);
    for (let k = 0; k < 19; k++)
      line(
        x,
        h - 0.019,
        z,
        x + 0.029 * Math.cos(k * 0.331),
        h - 0.007,
        z + 0.029 * Math.sin(k * 0.331),
        0.0012,
        0xfec37a,
        'twig',
      );
    ball(x, h, z, 0.064, 0.046, 0.067, i % 2 ? 0xdc5831 : 0xe3923b);
    for (let k = 0; k < 9; k++)
      ball(
        x + 0.016 * Math.cos(k * 0.698),
        h + 0.02,
        z + 0.016 * Math.sin(k * 0.698),
        0.007,
        0.003,
        0.007,
        cream,
      );
    for (let j = 0; j < 8; j++)
      line(
        x,
        0.23,
        -0.521,
        x + 0.011 * Math.sin(j),
        rand(0.011, 0.14),
        -0.502,
        0.004,
        pick([0x485b22, 0x336127]),
        'twig',
      );
  }
}
