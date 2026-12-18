import { hand } from './handwriting.js';
import * as T from 'three';
import {
  box,
  wall,
  group,
  line,
  ring,
  pole,
  plane,
  ball,
  solid,
  shapes,
  add,
  canvas,
  animateParts,
  pi,
} from './render.js';
import { surge, shrineZ } from './survey.js';
import { flat, print, paperOnWall as sign, stains } from './printshop.js';
import { variation } from './street-trees.js';
const half = pi / 2,
  gold = 0xe7bf68,
  cream = 0xfff0cd,
  brass = 0xb68842,
  blue = 0x182b51,
  silver = 0xc5bba1;
const { sin, cos } = Math;
const lathe = (key, profile, segments = 26) =>
  (shapes[key] ??= new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    segments,
  ));
function porcelain() {
  // A missing sliver in the lip. The depression in the water surface
  // keeps the gold band visible between the three leaves.
  const g = lathe(
    'swallowTea',
    [
      [0.001, 0.002],
      [0.018, 0.002],
      [0.019, 0.001],
      [0.021, 0.001],
      [0.022, 0.004],
      [0.022, 0.009],
      [0.031, 0.015],
      [0.039, 0.023],
      [0.044, 0.041],
      [0.046, 0.055],
      [0.048, 0.062],
      [0.047, 0.063],
      [0.045, 0.063],
      [0.042, 0.052],
      [0.039, 0.037],
      [0.034, 0.029],
      [0.001, 0.029],
    ],
    64,
  );
  const a = g.attributes.position;
  for (let j = 0; j < a.count; j++) {
    const x = a.getX(j),
      z = a.getZ(j),
      y = a.getY(j);
    if (z > 0.023 && y > 0.053) a.setY(j, y - 0.007 * Math.max(0, 1 - Math.abs(x + 0.021) / 0.007));
  }
  g.computeVertexNormals();
  group(-0.219, 0, 0.559, 0.12, () => {
    solid(0, 0.029, 0, 0.071, 0.058, 0.071);
    add('swallowTea', 0, 0, 0, 1, 1, 1, 0xfff9e6, 'white', 0, 0, 0, 'glazed');
    solid(0, 0.047, 0, 0.086, 0.032, 0.086);
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.594;
      solid(0.048 + 0.017 * cos(a), 0.039 + 0.017 * sin(a), 0, 0.011, 0.011, 0.0085);
    }
    pole(0, 0.046, 0, 0.0416, 0.0017, 0x27343b, 'white', 'metal');
    ring(0, 0.052, 0, 0.0455, 0.00087, gold, half, 0, 'metal');
    ring(0, 0.039, 0, 0.0438, 0.00054, 0x526b7f, half);
    ring(0, 0.006, 0, 0.0219, 0.0007, gold, half);
    ring(0.048, 0.039, 0, 0.017, 0.00369, cream);
    for (let j = 0; j < 5; j++) {
      group(0, 0, 0, (j - 2) * 0.51, () => {
        for (let s of [-1, 1]) {
          box(s * 0.0036, 0.045, 0.0457, 0.0098, 0.00133, 0.00078, gold, 'white', 0, 0, s * 0.453, 'metal');
          box(s * 0.00071, 0.042, 0.0454, 0.001, 0.0047, 0.00084, blue, 'white', 0, 0, -s * 0.35);
        }
        ball(0, 0.0443, 0.0456, 0.003, 0.0041, 0.0011, blue);
      });
    }
    for (let k = 0; k < 3; k++) {
      const x = 0.018 * cos(2.1 * k),
        z = 0.019 * sin(2.1 * k);
      animateParts(
        x,
        0.047,
        z,
        (m, t) => m.makeRotationY(0.112 * sin(t * 1.7 + k)).setPosition(0, 0.00037 * sin(3 * t + k), 0),
        () => {
          group(x, 0.047, z, 0.49 + 2.117 * k, () => {
            line(0, 0.0001, -0.014, 0, 0.0002, 0.006, 0.00033, brass);
            for (let j = -4; j <= 4; j++) {
              const size = j === 0 ? 0.006 : 0.0113;
              group(0, 0.0003, 0, 0.271 * j, () => {
                add('ball', 0, 0.00007, 0.008, 0.00393, 0.00049, size, j % 3 ? 0xffc532 : 0xe49321);
                line(0, 0.00032, 0.002, 0, 0.00032, 0.012, 0.000107, 0xfce27a);
              });
            }
          });
        },
        5,
      );
    }
  });
}
function votives() {
  lathe('oliveGreen', [
    [0, 0],
    [0.022, 0],
    [0.026, 0.003],
    [0.026, 0.024],
    [0.024, 0.026],
    [0.022, 0.023],
    [0.021, 0.005],
    [0, 0.005],
  ]);
  const r = variation(146);
  for (let j = 0; j < 7; j++) {
    const x = -0.676 + 0.217 * j,
      z = 0.445 - 0.132 * (j % 2),
      h = 0.08 + 0.041 * sin(j * 5);
    group(x, 0, z, j * 0.931, () => {
      const d = j === 2 ? 0.012 : 0.017 + 0.004 * r(),
        c = [0xfac48b, 0xffffc8, 0xdd993b, 0xffdfa5][j % 4];
      if (j === 2) {
        pole(0, 0.003, 0, 0.017, 0.006, brass, 'white', 'metal');
        for (let k = 0; k < 21; k++)
          group(0, 0, 0, (2 * pi * k) / 21, () =>
            box(0, 0.005, 0.0168, 0.0028, 0.009, 0.0011, gold, 'white', -0.231),
          );
      } else {
        add('oliveGreen', 0, 0, 0, 1, 1, 1, 0x376646, 'white', 0, 0, 0, 'glass');
        ring(0, 0.0034, 0, 0.0238, 0.0021, 0x3b7442, half);
        ring(0, 0.024, 0, 0.0241, 0.00174, j % 2 ? 0x51714d : 0x256445, half);
      }
      solid(0, h * 0.45, 0, 2 * d, h * 0.89, 2 * d);
      if (j === 2) solid(0, 0.003, 0, 0.041, 0.006, 0.041);
      if (j !== 2) {
        solid(0, 0.013, 0, 0.044, 0.026, 0.043);
        solid(0, 0.013, 0, 0.05, 0.026, 0.026);
        solid(0, 0.013, 0, 0.026, 0.026, 0.05);
      }
      pole(0, h * 0.445, 0, d, h * 0.884, c);
      ring(0, h * 0.872, 0, 0.807 * d, 0.0027, c, half);
      for (let i = 0; i < 12; i++) {
        let a = (pi * i) / 6,
          b = 0.325 + 0.313 * r();
        const u = sin(a) * d,
          v = cos(a) * d;
        add('ball', u, h * (0.88 - b / 2), v, 0.004 + r() * 0.006, h * b, 0.006, c);
        if (i % 2 === 0) ball(u, 0.002, v, 0.025, 0.004, 0.018, c);
      }
      line(0, h * 0.858, 0, 0.00063, h * 0.96, 0, 0.000681, 0x311b17);
      animateParts(
        0,
        h * 0.934,
        0,
        (m, t) => m.makeRotationZ((j % 2 ? -1 : 1) * (0.094 * sin(t * 11 + j) + surge(t) * 0.468)),
        () => {
          add('cap', 0, h * 0.934 + 0.009, 0, 0.0084, 0.017, 0.0084, 0xff9732, 'white', 0, 0, 0.071, 'flame');
          ball(0, h * 0.934 + 0.004, 0, 0.0096, 0.0097, 0.0096, cream, 'white', 'glow');
        },
        8,
      );
      for (let k = 0; k < 3; k++)
        plane(0, h + 0.004, 0, 0.112, 0.109, 0xff8434, 'white', k * 1.047, 0, 0, 'haze');
    });
  }
}
function card() {
  canvas('slipped', 752, 402, (c, w, h) => {
    const r = variation(2009);
    c.fillStyle = '#e6cc98';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b18150';
    c.lineWidth = 2.7;
    c.strokeRect(18, 18, 716, 366);
    c.textAlign = 'center';
    c.fillStyle = '#342232';
    c.translate(374, 88);
    c.rotate(-0.027);
    c.font = hand('pell', 60);
    const rows = [
      'For everything that slips',
      'through the grates —',
      'keys, coins, promises,',
      'last trains.',
    ];
    for (let i = 0; i < 4; i++) c.fillText(rows[i], 0, 78 * i, 669);
    c.translate(-374, -88);
    stains(c, r, 6573, w, h);
  });
  group(
    -0.061,
    0.239,
    0.119,
    -0.043,
    () => {
      box(0, 0, 0, 0.508, 0.284, 0.019, brass, 'white', 0, 0, 0, 'metal');
      box(0, 0, 0.0091, 0.492, 0.269, 0.009, blue);
      print(0, 0, 0.014, 0.482, 0.258, 'slipped');
      for (let s of [-1, 1]) {
        box(s * 0.251, 0, 0.006, 0.009, 0.28, 0.014, gold, 'white', 0, 0, 0, 'metal');
        box(0, s * 0.135, 0.012, 0.491, 0.009, 0.012, gold, 'white', 0, 0, 0, 'metal');
        line(s * 0.176, -0.107, 0, s * 0.191, -0.254, 0.026, 0.009, brass);
        for (let i = 0; i < 6; i++)
          solid(s * (0.1773 + i * 0.0025), -0.119 - i * 0.024, 0.002 + i * 0.0044, 0.018, 0.026, 0.018);
      }
    },
    1,
    -0.185,
  );
}

function cranes() {
  // Common crease pattern, three printed papers. Wings run in opposite
  // directions from a raised spine. The beak folds down once more.
  const v = [],
    uv = [];
  function fold(...p) {
    for (const a of p) {
      v.push(...a);
      uv.push(0.5 + a[0] * 0.439, 0.49 + (a[2] + 0.346 * a[1]) * 0.606);
    }
  }
  for (let s of [-1, 1]) {
    fold([0, 0.36, -0.242], [s * 0.15, 0.14, -0.2], [0, 0.47, 0.098]);
    fold([0, 0.36, -0.242], [s * 0.16, 0.01, 0.014], [s * 0.15, 0.14, -0.2]);
    fold([s * 0.15, 0.14, -0.2], [s * 0.16, 0.01, 0.014], [s * 0.132, 0.13, 0.308]);
    fold([s * 0.15, 0.14, -0.2], [s * 0.132, 0.13, 0.308], [0, 0.47, 0.098]);
    fold([s * 0.146, 0.135, -0.21], [s * 1, 0.602, -0.144], [s * 0.317, 0.276, 0.141]);
    fold([s * 0.135, 0.134, 0.302], [s * 1, 0.602, -0.144], [s * 0.317, 0.276, 0.141]);
    fold([s * 0.166, 0.015, 0.029], [0, 0.547, -0.796], [0, 0.354, -0.243]);
    fold([s * 0.131, 0.13, 0.307], [0, 0.47, 0.098], [0.019, 0.688, 0.531]);
    fold([s * 0.131, 0.13, 0.307], [0.019, 0.688, 0.531], [0.016, 0.631, 0.626]);
    fold([0.019, 0.688, 0.531], [0.016, 0.631, 0.626], [s * 0.017, 0.552, 0.791]);
  }
  const g = (shapes.paperBird = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  for (let j = 0; j < 3; j++) {
    const key = 'paperBird' + j;
    canvas(key, 331, 331, (c) => {
      c.fillStyle = ['#f5cb28', '#c4e1e8', '#efac71'][j];
      c.fillRect(0, 0, 331, 331);
      c.fillStyle = ['#24376e', '#1b4974', '#71382c'][j];
      c.fillRect(0, 0, 331, 36);
      c.font = 'bold italic 33px Georgia';
      c.fillText(['MetroCard', '8G47     FARE', 'B I J O U'][j], 16, 127);
      c.font = 'bold 30px Courier';
      c.fillText(['$1.50', '16:12', 'ROW M   16'][j], 87, 187);
      for (let i = 0; i < 6; i++) c.fillRect(0, 270 + 6 * i, 331, 2);
    });
    const x = 0.105 + j * 0.096,
      z = 0.578 + 0.045 * sin(j * 4);
    add('paperBird', x, 0.0001, z, 0.044, 0.044, 0.044, 0xffffff, key, 0, -0.58 - j * 0.21);
    group(x, 0, z, -0.58 - j * 0.21, () => {
      solid(0, 0.008, 0, 0.02, 0.016, 0.024);
      for (let s of [-1, 1])
        for (let j = 0; j < 5; j++)
          solid(s * (0.012 + 0.007 * j), 0.008 + 0.0037 * j, -j * 0.001, 0.009, 0.007, 0.019 - 0.003 * j);
      solid(0, 0.019, -0.019, 0.009, 0.012, 0.031);
      solid(0, 0.02, 0.019, 0.011, 0.02, 0.021);
    });
  }
}
function christopher() {
  group(-0.058, 0.0007, 0.623, 0.307, () => {
    // Broken double cable chain. The last loop has sprung open.
    for (let i = 0; i < 61; i++) {
      const x = (0.152 * i) / 60,
        z = 0.024 * sin(i * 0.102) + 0.007 * sin(i * 0.194);
      solid(x, 0.00128, z, 0.0051, 0.00317, 0.0074);
      ring(x, 0.001, z, 0.00186, 0.00034, silver, i % 2 ? half : 0.31, 0, 'metal');
    }
    solid(0.157, 0.001, 0.002, 0.008, 0.003, 0.008);
    ring(0.157, 0.001, 0.002, 0.0036, 0.00065, silver, half, 0, 'metal');
    group(-0.009, 0.0005, 0, -1.49, () => {
      solid(0, 0.0005, 0, 0.024, 0.0022, 0.027);
      add('pole', 0, 0, 0, 0.024, 0.002, 0.028, silver, 'white', 0, 0, 0, 'metal');
      ring(0, 0.001, 0, 0.011, 0.0011, silver, half, 0, 'metal');
      canvas('patron', 278, 278, (c, w, h) => {
        c.translate(w / 2, h / 2);
        c.fillStyle = '#625745';
        c.beginPath();
        c.arc(0, 0, 136, 0, pi * 2);
        c.fill();
        c.textAlign = 'center';
        c.fillStyle = '#e9dcb3';
        c.font = 'bold 19px Georgia';
        const letters = 'SAINT CHRISTOPHER • PROTECT US • ';
        for (let letter of letters) {
          c.fillText(letter, 0, -102);
          c.rotate((2 * pi) / letters.length);
        }
        c.fillRect(42, -61, 8, 142);
        c.beginPath();
        c.arc(-18, -42, 27, 0, pi * 2);
        c.fill();
        c.beginPath();
        c.arc(9, -72, 15, 0, pi * 2);
        c.fill();
        c.beginPath();
        c.moveTo(-46, -4);
        c.lineTo(42, -18);
        c.lineTo(-1, 2);
        c.lineTo(23, 53);
        c.lineTo(-58, 56);
        c.closePath();
        c.fill();
        for (let j = 0; j < 3; j++) c.fillRect(-45, 63 + j * 8, 78, 3);
      });
      print(0, 0.0011, 0, 0.021, 0.021, 'patron', 0, -half);
      add('ball', -0.001, 0.00131, -0.003, 0.004, 0.00052, 0.004, 0xecdcae);
    });
  });
}
function token() {
  group(-0.033, 0, 0.509, -0.321, () => {
    solid(0, 0.009, 0, 0.059, 0.018, 0.026);
    solid(0, 0.01, 0, 0.041, 0.019, 0.034);
    solid(0, 0.03, 0, 0.023, 0.026, 0.003);
    ball(0, 0.007, 0, 0.062, 0.024, 0.038, 0x675345, 'stone');
    ball(0, 0.019, 0, 0.021, 0.005, 0.016, 0xfdab54);
    add('subwayToken', 0, 0.031, 0, 1, 1, 1, gold, 'white', 0, 0, 0, 'metal');
    print(0, 0.031, 0.0018, 0.023, 0.023, 'tokenPress');
    print(0, 0.031, -0.00033, 0.023, 0.023, 'tokenPress', pi);
  });
  for (let i = 0; i < 6; i++) {
    const x = 0.358 + 0.112 * sin(i * 1.258),
      z = 0.175 + 0.146 * sin(i * 0.554);
    pole(x, 0.00094, z, 0.00951, 0.00186, i % 3 ? 0xac652f : 0x568676, 'white', 'metal');
    ring(x, 0.00186, z, 0.00863, 0.00048, brass, half);
    flat(
      'penny' + i,
      'ONE|' + [1968, 1984, 1986, 1997, 2001, 2024][i],
      x,
      0.00191,
      z,
      0.01,
      0.009,
      '#985831',
      '#fff1b3',
      'Georgia',
      i,
    );
  }
}
function toll() {
  // A cracked porcelain knob and the bent wire that holds the waste bell.
  group(0.516, 0.621, 0.241, -0.077, () => {
    line(0, 0, -0.237, 0, 0, 0, 0.0052, brass);
    ball(0, 0, 0, 0.022, 0.022, 0.022, cream);
    lathe('lostBell', [
      [0.001, 0.043],
      [0.014, 0.041],
      [0.019, 0.034],
      [0.025, 0.009],
      [0.032, 0],
      [0.032, -0.002],
      [0.03, -0.004],
      [0.02, 0.004],
      [0.016, 0.024],
      [0.013, 0.03],
      [0.001, 0.029],
    ]);
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        const u = surge(t);
        m.makeRotationZ(u * (0.136 * sin(t * 14.971) + 0.153 * cos(5.6 * t)));
      },
      () => {
        line(0, 0, 0, 0, -0.173, 0, 0.0012, gold);
        add('lostBell', 0, -0.213, 0, 1, 1, 1, gold, 'white', 0, 0, 0, 'metal');
        ring(0, -0.212, 0, 0.0312, 0.00163, brass, half);
        line(0, -0.181, 0, 0.0004, -0.212, 0, 0.0019, brass);
        ball(0, -0.217, 0, 0.015, 0.014, 0.015, bronze);
      },
      15,
    );
  });
}
const bronze = 0xa57544;
function cloth() {
  // A length of Mina's navy lining with two gold selvedges and a rip.
  canvas('mendedSilk', 744, 342, (c, w, h) => {
    c.fillStyle = '#283655';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#dfac54';
    c.lineWidth = 1.3;
    for (let j = 0; j < 11; j++)
      for (let k = 0; k < 24; k++) {
        const x = 12 + 32 * k + 15 * (j % 2),
          y = j * 33;
        c.beginPath();
        c.moveTo(x - 7, y - 9);
        c.quadraticCurveTo(x, y - 4, x + 6, y + 8);
        c.quadraticCurveTo(x + 7, y - 4, x - 7, y - 9);
        c.stroke();
      }
    for (let i of [0, 1]) for (let j of [7, 12, 21]) c.strokeRect(j, j, w - 2 * j, h - 2 * j);
  });
  print(0, 0.00008, 0.427, 1.669, 0.793, 'mendedSilk', 0, -half, 0, 'silk');
  const r = variation(504);
  for (let j = 0; j < 47; j++) {
    const x = -0.816 + 0.0353 * j,
      h = 0.149 + 0.039 * cos(j * 1.79) - 0.101 * Math.max(0, (j - 37) / 10);
    group(
      x,
      0,
      0.829,
      0,
      () => {
        box(0, -h / 2, 0, 0.037, h, 0.008, 0x1d3157, 'white', 0.047 * cos(j));
        for (let stripe of [h - 0.011, h - 0.016]) box(0, -stripe, 0.0045, 0.037, 0.0031, 0.002, gold);
        for (let j = 0; j < 4; j++)
          line(
            j * 0.008 - 0.012,
            -h,
            0.002,
            j * 0.008 - 0.013,
            -h - 0.006 - r() * 0.021,
            0.001,
            0.00071,
            j % 2 ? gold : blue,
            'twig',
          );
      },
      1,
      -0.031 - 0.041 * cos(j),
    );
  }
}
export function vigil() {
  group(4.675, 0.261, shrineZ, -half, () => {
    wall(0, -0.138, 0.414, 1.726, 0.276, 0.83, 0x3b3737, 'stone');
    // The collision plane is the top of this dressed slate, and the
    // organza has a true hem down its cut edge.
    cloth();
    porcelain();
    votives();
    card();
    cranes();
    christopher();
    token();
    toll();
    for (let j = 0; j < 4; j++) {
      const y = -0.217 + j * 0.053;
      line(-0.071, y, 0.854, 0.071, y, 0.854, 0.0041, brass);
      for (const s of [-1, 1]) line(0.071 * s, y, 0.854, 0.071 * s, y, 0.823, 0.0043, brass);
    }
    line(-0.725, 0, 0.022, -0.781, 0.517, 0.035, 0.0034, 0x92834c, 'twig');
    solid(-0.73, 0.03, 0.022, 0.009, 0.062, 0.01);
    for (let j = 0; j < 9; j++) {
      const x = -0.785 + 0.078 * sin(j * 1.191),
        y = 0.177 + j * 0.037;
      add('ball', x, y, 0.024, 0.063, 0.073, 0.004, 0xe8dbc2, 'white', 0, 0.23 * sin(j), -0.319);
      line(
        -0.725 - (0.056 * (y - 0.036)) / 0.517,
        y - 0.044,
        0.022 + (0.013 * (y - 0.036)) / 0.517,
        x,
        y,
        0.024,
        0.00157,
        0x94874c,
        'twig',
      );
      line(x - 0.003, y - 0.032, 0.026, x, y + 0.024, 0.026, 0.00056, 0xb48547, 'twig');
      line(x - 0.01, y - 0.008, 0.006, x + 0.01, y, 0.029, 0.0063, 0xceb07c, 'twig');
    }
    solid(-0.71, 0.014, 0.634, 0.025, 0.027, 0.025);
    ball(-0.71, 0.014, 0.634, 0.028, 0.028, 0.028, 0x55b6cb, 'white', 'glass');
    add('ball', -0.71, 0.014, 0.634, 0.001, 0.026, 0.021, 0x80bd84, 'white', -0.234, 0.283, 0.677);
  });
}
