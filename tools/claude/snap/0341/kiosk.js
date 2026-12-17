import { change } from './change.js';
// The Evening Gazette is fresh. The monthlies have already spent a few
// weeks at the front of the rack. Every printed story points to something
// within walking distance.
import * as T from 'three';
import {
  canvas,
  lettering,
  box,
  ball,
  plane,
  ring,
  group,
  pi,
  wall,
  solid,
  pole,
  line,
  point,
  shapes,
  add,
  image,
  contact,
} from './render.js';
import { cream, brass, iron, glow, label } from './block.js';
import { eased } from './edges.js';
import { handhold } from './perches.js';
import { sheet } from './paper.js';
const { sin, cos } = Math;
const teal = 0x264b48,
  shadow = 0x192327,
  edge = 0x365758,
  paper = 0xd4c4a7;
const issues = [
  [
    'INDIE WEEKLY',
    'Night Fare',
    'On location in the West Village',
    'Who still shoots 16 mm?',
    '#1b2432',
    '#ffa74b',
  ],
  [
    'NY Almanac',
    'Forgotten local',
    'Hudson–Perry, closed since 1962',
    'The subway under our feet',
    '#9e3a1c',
    '#efd9b7',
  ],
  [
    'the borough',
    'Last blooms',
    'Fern Dalton draws the block',
    'Plus eight tiny garden maps',
    '#ece3ba',
    '#8b261d',
  ],
  [
    'ENDGAME',
    'White to move',
    'The sisters take the river title',
    'Twelve problems for Sunday',
    '#362123',
    '#e8c462',
  ],
  [
    'M O U T H',
    'Supper at Luca’s',
    'A second spring for the fig tree',
    'Pasta for six • Cacio e pepe',
    '#f4d17d',
    '#232633',
  ],
  ['SIXTH AVE', 'Make a swan', 'The costume issue', 'October 31   •   Walk with us', '#603054', '#f8efd2'],
  [
    'FIELD NOTES',
    'Night on the piers',
    'Ferry crews tell their stories',
    'A working harbour in pictures',
    '#203b4d',
    '#fcf6db',
  ],
  ['REGULATOR', 'A missing jewel', 'On the bench with Sol Bell', 'Inside the 992 B', '#e1ce9d', '#154b4a'],
  [
    'Camera Club',
    'After the rain',
    'A contact sheet from Charles St.',
    'Dee Ruiz develops in her loft',
    '#1c1b20',
    '#e7e1da',
  ],
  [
    'Booked',
    'The long way home',
    'Chapter seven of The Fare',
    'Plus a new poem by Ruth Ellison',
    '#c84428',
    '#eddaa4',
  ],
];
function covers() {
  issues.forEach(([name, title, by, sub, bg, fg], i) => {
    canvas(
      'monthly' + i,
      285,
      394,
      (c, w, h) => {
        const rect = (x, y, a, b, color) => {
          c.fillStyle = color;
          c.fillRect(x, y, a, b);
        };
        const words = (s, x, y, font, lim, col = fg) => {
          c.fillStyle = col;
          c.font = font;
          c.fillText(s, x, y, lim);
        };
        const disk = (x, y, r, fill) => {
          c.fillStyle = fill;
          c.beginPath();
          c.arc(x, y, r, 0, 2 * pi);
          c.fill();
        };
        rect(0, 0, w, h, bg);
        c.textAlign = 'center';
        words(
          'OCTOBER 2026    /    CITY EDITION    •   $' + (4 + (i % 4)) + '.95',
          142,
          18,
          'bold 11px Arial',
          263,
        );
        words(
          name,
          142,
          75,
          i % 3 === 2 ? 'italic bold 61px Georgia' : i % 3 ? 'bold 64px Georgia' : 'bold 57px Arial',
          265,
        );
        rect(12, 87, 261, 3, fg);
        c.save();
        c.beginPath();
        c.rect(11, 96, 263, 184);
        c.clip();
        c.translate(143, 188);
        if (i === 0) {
          c.rotate(-0.187);
          rect(-176, -62, 358, 126, fg);
          for (let k = -7; k < 8; k++) for (const s of [-1, 1]) rect(k * 25 - 6, 52 * s - 4, 13, 8, bg);
          rect(-131, -42, 253, 85, '#181927');
          c.drawImage(image.sal, 84, 0, 177, 156, -47, -42, 96, 85);
          words('37 B', 82, -5, 'bold 24px Arial', 53);
          words('TAKE 6', 81, 15, 'bold 13px Arial', 52);
          words('●', -77, 12, '31px Arial', 64, '#db3e2b');
        } else if (i === 1) {
          for (let k = 0; k < 16; k++) disk(13, 31, 156 - 9 * k, k % 2 ? bg : fg);
          rect(-74, -18, 148, 87, '#181e29');
          for (const s of [-1, 1]) {
            rect(s * 37 - 22, -6, 44, 31, fg);
            disk(50 * s, 51, 9, '#fff5b3');
          }
          words('HUDSON', 0, -29, 'bold 22px Georgia', 94, '#fff2bf');
        } else if (i === 2) {
          for (let j = 0; j < 7; j++) {
            const x = 95 * sin(2.42 * j),
              y = 74 * cos(j * 0.967);
            c.save();
            c.translate(x, y);
            for (let k = 0; k < 37; k++) {
              c.rotate(2.396);
              c.fillStyle = k < 22 ? '#c35921' : '#f8a12b';
              c.beginPath();
              c.ellipse(29 - k * 0.47, 0, 26 - k * 0.47, 5.87, 0, 0, pi * 2);
              c.fill();
            }
            c.restore();
            disk(x, y, 9, '#422318');
          }
          c.rotate(-0.136);
          rect(-77, 12, 221, 37, fg);
          words('vol. 11', 12, 39, 'italic 27px Georgia', 128, bg);
        } else if (i === 3) {
          c.rotate(0.113);
          for (let x = -4; x < 4; x++)
            for (let z = -3; z < 3; z++) if ((x + z) % 2) rect(39 * x, 39 * z, 39, 39, '#72553d');
          words('♞', 0, 64, 'bold 202px Georgia', 236);
        } else if (i === 4) {
          disk(11, 3, 91, fg);
          disk(11, 3, 86, '#fff1ca');
          for (let k = 0; k < 17; k++) {
            const x = 63 * Math.sqrt(k / 19) * sin(2.39 * k),
              y = 51 * Math.sqrt(k / 18) * cos(2.39 * k);
            disk(11 + x, 3 + y, 18, '#713447');
            disk(13 + x, 1 + y, 14, '#eda178');
            disk(13 + x, 1 + y, 11, '#982f27');
            for (let j = 0; j < 11; j++) disk(14 + x + 9 * cos(j * 2), 2 + y + 8 * sin(j * 2), 1, '#f4c48c');
          }
        } else if (i === 5) {
          c.fillStyle = fg;
          c.beginPath();
          c.moveTo(-101, 5);
          c.bezierCurveTo(-39, 117, 134, 71, 53, -8);
          c.bezierCurveTo(11, -62, 64, -88, 84, -56);
          c.bezierCurveTo(73, -110, 2, -76, 21, -26);
          c.lineTo(33, -4);
          c.fill();
          for (let k = 0; k < 7; k++) {
            c.rotate(-0.089);
            c.beginPath();
            c.ellipse(-37, 7, 58, 13, 0.184, 0, 2 * pi);
            c.fill();
          }
        } else if (i === 6) {
          disk(27, -18, 56, '#e69869');
          rect(-143, 28, 285, 70, '#405567');
          for (let k = 0; k < 30; k++) rect(116 * cos(k * 2.262), 31 + ((k * 17) % 59), 29, 2, fg);
          c.fillStyle = '#14262f';
          c.beginPath();
          c.moveTo(-113, 4);
          c.lineTo(95, 4);
          c.lineTo(65, 37);
          c.lineTo(-96, 37);
          c.fill();
          rect(-66, -24, 107, 33, fg);
          rect(-54, -41, 18, 17, '#9c3922');
          rect(11, -57, 3, 39, fg);
          for (let k = 0; k < 8; k++) rect(-58 + 12 * k, -19, 8, 14, bg);
        } else if (i === 7) {
          disk(0, 0, 89, fg);
          disk(0, 0, 82, '#f5eccf');
          for (let k = 0; k < 12; k++) {
            c.rotate(pi / 6);
            rect(-2, -78, 5, 13, fg);
          }
          c.rotate(-1.17);
          rect(-3, -64, 5, 74, fg);
          c.rotate(2.53);
          rect(-4, -49, 7, 62, fg);
        } else if (i === 8) {
          rect(-140, -100, 284, 200, '#232226');
          for (let k = 0; k < 6; k++)
            c.drawImage(
              image.sal,
              66 + 14 * (k % 3),
              k % 2 ? 13 : 2,
              216,
              219,
              -135 + (k % 3) * 92,
              -86 + Math.floor(k / 3) * 92,
              84,
              83,
            );
          c.globalCompositeOperation = 'saturation';
          rect(-155, -98, 313, 196, '#818181');
          c.globalCompositeOperation = 'source-over';
          c.strokeStyle = '#ff692c';
          c.lineWidth = 4;
          c.strokeRect(-52, -57, 133, 115);
        } else {
          rect(-66, -90, 133, 179, fg);
          rect(-64, -88, 130, 170, bg);
          words('7', 0, 62, 'italic 180px Georgia', 98);
          for (let k = -2; k <= 2; k++) rect(22 * k - 5, 64, 11, 4, fg);
        }
        c.restore();
        words(title, 144, 319, 'bold 39px Georgia', 264);
        words(by, 143, 348, 'bold 19px Arial', 261);
        words(sub, 113, 378, 'italic 17px Georgia', 201);
        rect(221, 356, 52, 32, '#fff9dc');
        for (let j = 0; j < 15; j++) rect(225 + j * 3, 358, 1 + (j % 2), 26, '#1d1812');
        for (let k = 0; k < 970; k++)
          rect((k * 337) % w, (k * 132.7) % h, 1 + (k % 3), 0.73, k % 2 ? '#f9d9b72a' : '#271a2020');
      },
      false,
      73200,
    );
  });
}

function cutBands() {
  const tan = 0xd3a64c;
  for (let k = 0; k < 3; k++) {
    const path = new T.CatmullRomCurve3(
      [
        [-0.227, 0.001, 0.002],
        [0.016, 0.001, 0.006],
        [0.128, 0.023, -0.038],
        [0.105, 0.053, -0.088],
        [0.096, 0.006, -0.127],
        [-0.112, 0.001, -0.132],
        [-0.148, 0.012, -0.197],
      ].map(([x, y, z], j) => new T.Vector3(x + 0.017 * sin(k + j), y + 0.0002 * k, z + 0.067 * k)),
    );
    const g = (shapes['bundling' + k] = new T.PlaneGeometry(1, 1, 1, 37)),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const t = Math.floor(j / 2) / 37,
        v = path.getPoint(t),
        d = path.getTangent(t),
        a = p.getX(j) * 0.009;
      p.setXYZ(j, v.x + a * d.z, v.y + a * (v.y > 0.005 ? 0.36 : 0.02), v.z - a * d.x);
    }
    g.computeVertexNormals();
    add('bundling' + k, -0.213, 0.0001, -0.098, 1, 1, 1, tan);
  }
  for (let k = 0; k < 5; k++)
    ring(
      -0.295 + 0.025 * cos(1.45 * k),
      0.00068 + 0.00019 * k,
      0.098 + 0.031 * sin(1.29 * k),
      0.029 + k * 0.002,
      0.00083,
      k % 2 ? 0x9e3921 : 0xde9d68,
      pi / 2,
    );
  canvas('transfer', 319, 202, (c, w, h) => {
    c.fillStyle = '#efb532';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c3557';
    c.fillRect(0, 18, w, 37);
    c.font = 'bold italic 71px Arial';
    c.fillText('MetroCard', 10, 134, 291);
    c.font = '21px Arial';
    c.fillText('EXP 10/26    •    112477', 34, 174);
    c.fillStyle = '#d7ad5a';
    for (let k = 0; k < 80; k++) c.fillRect((k * 17) % 296, (k * k) % 200, k % 9, 0.713);
  });
  group(-0.174, 0, 0.259, 0.322, () => {
    box(0, 0.00038, 0, 0.0856, 0.00076, 0.054, 0xecbd53);
    plane(0, 0.000789, 0, 0.0856, 0.054, 0xffffff, 'transfer', 0, -pi / 2, 0, 'paper');
  });
  canvas('lucky', 238, 329, (c) => {
    c.fillStyle = '#31845b';
    c.fillRect(0, 0, 238, 329);
    c.font = 'bold italic 68px Georgia';
    c.fillStyle = '#ffe268';
    c.fillText('FIVES', 14, 71, 207);
    for (let k = 0; k < 9; k++) {
      const x = 22 + 69 * (k % 3),
        y = 107 + 64 * Math.floor(k / 3);
      c.fillStyle = '#e3dbbb';
      c.fillRect(x, y, 55, 53);
      c.fillStyle = '#273a29';
      c.font = 'bold 26px Arial';
      c.fillText([15, 25, 23, 12, 33, 42, 31, 22, 37][k], x + 11, y + 36);
      for (let j = 0; j < (k === 8 ? 1050 : 21); j++) {
        c.fillStyle = j % 2 ? '#a4a3a0' : '#878483';
        c.fillRect(x + ((j * 3.14) % 49), y + ((j * 11.42) % 45), 8, 8);
      }
    }
  });
  sheet(0.303, 0, 0.147, 0.095, 0.135, 'lucky', -0.214, 0.003);
  for (let j = 0; j < 40; j++) {
    const r = 0.001 + Math.abs(sin(j)) * 0.0019;
    add(
      'pebble',
      0.331 + 0.046 * sin(j * 3.218),
      0.00041,
      0.236 + 0.018 * sin(j * 0.531),
      r,
      0.00057,
      r * 0.741,
      0xc9c6bf,
      'white',
      0,
      j,
      0,
      'alloy',
    );
  }
  sheet(
    0.226,
    0,
    -0.135,
    0.128,
    0.071,
    label(
      'bundles',
      'VILLAGE DISTRIBUTION|29 OCT     /     04:57|HUDSON  •  DROP  18',
      '#ebe0c5',
      '#22242a',
      'Courier',
      1.86,
    ),
    0.083,
    0.0022,
  );
}
function magazine(i, x, y, z, width, lean = 0) {
  const height = width * 1.406;
  box(x, y, z, width, height, 0.013, 0xc9bfad, 'white', 0, -0.074, lean);
  plane(
    x,
    y,
    z + 0.0071,
    width,
    height,
    0xffffff,
    i < 3 ? 'edition' + i : 'monthly' + (i - 3),
    0,
    -0.074,
    lean,
    'label',
  );
  for (let k = 0; k < 2; k++)
    box(
      x - 0.5 * width,
      y + (k - 0.5) * height * 0.669,
      z + (k - 0.5) * height * -0.051,
      0.002,
      0.017,
      0.001,
      0x9b9e9b,
    );
}
function papers() {
  // The morning stacks are down to a couple of inches of newsprint.
  for (let i = 0; i < 4; i++) {
    const h = [8, 11, 7, 6][i];
    for (let k = 0; k < h; k++)
      group(-0.401 + i * 0.265, 0.565 + 0.008 * k, 0.381, 0.124 * sin(k * 1.093 + i), () => {
        eased(0, 0, 0, 0.241, 0.008, 0.256, k % 3 === 0 ? 0xd0bf9e : cream);
        if (k === h - 1)
          plane(0, 0.0041, 0, 0.236, 0.249, 0xffffff, 'edition' + [2, 0, 1, 0][i], 0, -pi / 2, 0, 'label');
      });
  }
}
function concession() {
  // From the hanging clip to the brass tray a folded slip is just wide
  // enough to hide the ink stain from last Friday's delivery.
  const counter = 0.917;
  group(0, counter, 0, 0, () => {
    for (const x of [-0.389, -0.294, -0.207, -0.124]) {
      const c = x < -0.35 ? 0xe4e1bc : x < -0.23 ? 0xc97f29 : 0xd4ad48;
      box(x, 0.037, 0.048, 0.077, 0.071, 0.14, 0x804923);
      for (let j = 0; j < 9; j++) {
        box(
          x,
          0.046 + j * 0.006,
          0.078 - 0.014 * j,
          0.067,
          0.009,
          0.104,
          c,
          'white',
          0,
          -0.304,
          (j % 3) * 0.017,
        );
        box(
          x,
          0.061 + j * 0.006,
          0.127 - 0.014 * j,
          0.054,
          0.006,
          0.015,
          j % 2 ? 0x355038 : 0xa9362a,
          'white',
          0,
          -0.3,
        );
      }
      plane(
        x,
        0.037,
        0.12,
        0.061,
        0.041,
        0xffffff,
        label('concession', 'MINTS|25¢', '#ead7ac', '#712611', 'Georgia', 1.63),
      );
    }
    group(-0.294, 0, 0.307, 0.193, () => {
      eased(0, 0.005, 0, 0.219, 0.011, 0.154, brass, 0, 0, 0, 'alloy', 'white', 0.312);
      for (const s of [-1, 1]) {
        eased(s * 0.105, 0.012, 0, 0.008, 0.015, 0.152, brass, 0, 0, 0, 'metal');
        eased(0, 0.012, s * 0.073, 0.201, 0.015, 0.008, brass, 0, 0, 0, 'metal');
      }
      for (let j = 0; j < 12; j++) {
        const d = j % 3 ? 0.0243 : 0.0179;
        const x = ((j % 4) - 1.5) * 0.041 + 0.006 * cos(j * 4),
          z = (Math.floor(j / 4) - 1) * 0.04 + 0.008 * sin(j * 2.412);
        if (j % 3 === 0) {
          change(x, 0.010734, z, j % 2, j * 2.21);
          continue;
        }
        add('hub', x, 0.01146, z, d, 0.00163, d, 0xb9b2a7, 'white', 0, 0, 0, 'alloy');
        ring(x, 0.012217, z, d * 0.438, 0.00039, 0xd5c9b3, pi / 2, 0, 'alloy');
        ball(x, 0.012328, z, d * 0.451, 0.00039, d * 0.631, 0xaea599, 'white', 'metal');
      }
    });
    group(0.314, 0, 0.083, 0, () => {
      pole(0, 0.152, 0, 0.058, 0.299, 0x984132);
      for (let j = 0; j < 14; j++) pole(0, 0.072 + j * 0.011, 0, 0.0587, 0.0024, 0x722c26);
      for (let i = 0; i < 29; i++)
        ball(0.057 * sin(i), 0.027 + (i % 11) * 0.024, 0.057 * cos(i), 0.004, 0.007, 0.003, 0xe0b482);
      for (const y of [0.015, 0.239, 0.302]) pole(0, y, 0, 0.061, 0.026, 0xbbb5a4, 'white', 'alloy');
      pole(0, 0.318, 0, 0.054, 0.022, shadow);
      ring(0.069, 0.137, 0, 0.067, 0.011, shadow, 0, 0.136);
      solid(0, 0.16, 0, 0.112, 0.327, 0.112);
    });
    const memo = label(
      'pierPage',
      'Manny — saved you|Sunday’s chess page.|— Al',
      '#e6be73',
      '#30243b',
      'Georgia',
      1.44,
    );
    sheet(0.263, 0.00016, 0.376, 0.237, 0.157, memo, -0.131, 0.0043);
    box(0.327, 0.00067, 0.309, 0.048, 0.00031, 0.028, 0xa49261, 'white', 0.143);
  });
}
export function newsstand() {
  covers();
  group(13.25, 0, -1, -pi / 2, () => {
    contact(0, 0, 1.134, 0.724);
    for (const s of [-1, 1]) {
      wall(0.48 * s, 0.193, 0, 0.074, 0.386, 0.743, teal);
      box(0.485 * s, 0.032, 0, 0.107, 0.064, 0.743, iron);
      for (const d of [-1, 1])
        add('nut', 0.489 * s, 0.035, 0.374 * d, 0.026, 0.022, 0.026, brass, 'white', pi / 2);
      wall(0.496 * s, 1.271, -0.083, 0.048, 1.821, 0.574, edge);
      for (let j = 0; j < 4; j++) box(0.493 * s, 0.497 + j * 0.507, 0.218, 0.051, 0.026, 0.101, shadow);
    }
    cutBands();
    wall(0, 0.609, -0.033, 1.04, 0.521, 0.696, teal);
    wall(0, 1.434, -0.343, 1.031, 1.505, 0.064, shadow);
    wall(0, 0.893, 0.105, 1.136, 0.048, 0.928, edge);
    box(0, 0.896, 0.561, 1.141, 0.027, 0.027, 0xac9670);
    papers();
    handhold('newsstand', point(0, 0, 0), point(1, 0, 0), 1.136, 1.137, 0.917);
    // Twelve titles, plus the late extra at the clips above the change.
    const rows = [
      [1, 5, 3, 4],
      [11, 6, 9, 2],
      [7, 8, 10, 12],
    ];
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 4; i++) {
        const y = 1.076 + j * 0.291 + 0.026 * sin(i * 2.117 + j * 1.95);
        const x = (i - 1.5) * 0.232 + 0.004 * cos(j * 7 + i);
        const z = -0.122 - 0.046 * j;
        box(x, y, z - 0.045, 0.221, 0.316, 0.072, 0xb3a687);
        magazine(rows[j][i], x, y, z, 0.229, 0.028 * sin(1.16 * i + j));
      }
      line(
        -0.499,
        0.991 + 0.292 * j,
        -0.085 - 0.046 * j,
        0.499,
        0.991 + 0.292 * j,
        -0.085 - 0.046 * j,
        0.006,
        0x967552,
      );
    }
    for (const s of [-1, 1]) line(0.286 * s, 2.052, 0.271, 0.286 * s, 1.814, 0.271, 0.0018, iron);
    line(-0.49, 1.868, 0.264, 0.49, 1.868, 0.264, 0.003, iron);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.291;
      magazine([0, 3, 1][i], x, 1.694 + (i % 2) * 0.066, 0.266, 0.227, -0.051 + 0.069 * i);
      for (let s of [-1, 1])
        box(
          x + 0.074 * s,
          1.851 + (i % 2) * 0.044,
          0.283,
          0.023,
          0.057,
          0.016,
          0x947548,
          'white',
          0,
          0.14,
          s * 0.13,
        );
    }
    box(0, 2.157, 0.063, 1.418, 0.063, 1.003, shadow);
    for (const s of [-1, 1]) {
      line(0.479 * s, 2.141, 0.55, 0.479 * s, 1.842, 0.189, 0.012, iron);
      box(0.514 * s, 1.921, -0.043, 0.067, 0.326, 0.614, teal);
      group(0.551 * s, 1.321, -0.049, (s * pi) / 2, () => {
        magazine(s === 1 ? 6 : 9, 0, 0, 0.011, 0.279, -0.063);
        magazine(s === 1 ? 0 : 2, 0, 0.391, 0.022, 0.214, 0.117);
      });
    }
    box(0, 2.086, 0.551, 1.418, 0.177, 0.039, teal);
    plane(
      0,
      2.085,
      0.572,
      1.32,
      0.147,
      0xffffff,
      label('pressCabin', 'THE  VILLAGE  PRESS   •   OPEN  5 – 7', '#213834', '#edddb6', 'Georgia', 8.99),
      0,
      0,
      0,
      'sign',
    );
    for (let x of [-0.25, 0.25]) {
      add('cap', x, 2.074, 0.151, 0.149, 0.102, 0.149, shadow);
      pole(x, 2.018, 0.151, 0.063, 0.014, cream, 'white', 'glow');
      glow(x, 2.011, 0.151, 0.451);
    }
    concession();
  });
}
