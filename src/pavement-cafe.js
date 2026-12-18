import { hand } from './handwriting.js';
import * as T from 'three';
import { handhold } from './perches.js';
import {
  add,
  plane,
  group,
  point,
  shapes,
  ring,
  box,
  pole,
  line,
  ball,
  canvas,
  pi,
  solid,
  lettering,
} from './render.js';
import { eased } from './edges.js';
import { steam } from './block.js';
import { sheet } from './paper.js';
const wall = 0xf4ead2,
  silver = 0xb6aea1,
  bean = 0x50241a;
const { sin, cos } = Math;
const tau = pi * 2;
const profile = (id, rings, n = 48) =>
  (shapes[id] = new T.LatheGeometry(
    rings.map((p) => new T.Vector2(...p)),
    n,
  ));
const top = 0.7855;
function art() {
  // Slip-cast porcelain. The glaze runs a little thick at the foot.
  profile('demi', [
    [0, 0.003],
    [0.021, 0.003],
    [0.024, 0],
    [0.027, 0],
    [0.03, 0.004],
    [0.033, 0.013],
    [0.038, 0.021],
    [0.042, 0.039],
    [0.043, 0.055],
    [0.042, 0.057],
    [0.039, 0.057],
    [0.038, 0.054],
    [0.037, 0.033],
    [0.03, 0.014],
    [0.024, 0.009],
    [0, 0.009],
  ]);
  profile('saucer', [
    [0, 0.002],
    [0.04, 0],
    [0.052, 0.001],
    [0.073, 0.011],
    [0.078, 0.012],
    [0.078, 0.016],
    [0.07, 0.016],
    [0.049, 0.008],
    [0.04, 0.006],
    [0.032, 0.005],
    [0, 0.005],
  ]);
  profile('ashBasin', [
    [0, 0.003],
    [0.064, 0.001],
    [0.075, 0.024],
    [0.073, 0.032],
    [0.065, 0.032],
    [0.058, 0.012],
    [0, 0.01],
  ]);
  // Keep the ceramic loop on the outside wall even in the half-empty cup.
  const curve = new T.CatmullRomCurve3(
    [
      [0.039, 0.049],
      [0.056, 0.052],
      [0.066, 0.046],
      [0.064, 0.032],
      [0.051, 0.022],
      [0.034, 0.019],
    ].map((p) => new T.Vector3(...p, 0)),
  );
  shapes.cupEar = new T.TubeGeometry(curve, 28, 0.0046, 9);
  profile('spoon', [
    [0.0001, 0],
    [0.006, 0.001],
    [0.011, 0.003],
    [0.013, 0.006],
    [0.012, 0.006],
    [0.006, 0.002],
    [0.0001, 0.001],
  ]);
  profile(
    'sugarJar',
    [
      [0, 0.001],
      [0.032, 0.001],
      [0.034, 0.006],
      [0.034, 0.093],
      [0.029, 0.105],
      [0.028, 0.116],
      [0.025, 0.116],
      [0.025, 0.109],
      [0.032, 0.092],
      [0.032, 0.01],
      [0, 0.007],
    ],
    16,
  );
  lettering(
    'bill104',
    362,
    626,
    '#eee8d8',
    '#473e38',
    (c, w, h) => {
      c.textAlign = 'center';
      c.font = 'bold 32px monospace';
      c.fillText('VILLAGE COFFEE CO.', 181, 58, 331);
      c.font = '25px monospace';
      c.fillText('48 HUDSON ST.', 181, 92);
      c.fillText('NEW YORK, NY', 181, 124);
      c.fillRect(24, 152, 314, 3);
      c.font = 'bold 26px monospace';
      [
        '29 OCT   16:18   #104',
        '',
        'CORTADO        4.25',
        'CARDAMOM BUN   5.00',
        'TAX             .82',
        'TOTAL         10.07',
        'CASH          20.00',
        'CHANGE         9.93',
        '',
        'SERVER DANA   TBL 3',
      ].forEach((s, j) => c.fillText(s, 181, 203 + j * 36, 309));
      for (let j = 0; j < 63; j++) c.fillRect(46 + 4.1 * j, 560, ((j * 431) % 31) / 11 + 0.478, 39);
    },
    118600,
  );
  const receipt = (shapes.cortadoSlip = new T.PlaneGeometry(0.083, 0.151, 13, 32).rotateX(-pi / 2));
  const p = receipt.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      z = p.getZ(j);
    p.setY(
      j,
      0.00012 +
        0.0023 * (0.51 + 0.5 * cos(221 * z + 27 * x)) +
        0.0047 * Math.exp(-((0.019 + z - x * 0.26) ** 2) / 0.000048) +
        0.016 * (z / 0.076) ** 8 * (0.53 + 9 * x),
    );
  }
  receipt.computeVertexNormals();
  canvas(
    'cellistNote',
    612,
    428,
    (c, w, h) => {
      c.fillStyle = '#d2ae79';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#7757305c';
      c.lineWidth = 2;
      for (let a = 12; a < 31; a += 6) c.strokeRect(a, a, w - 2 * a, h - 2 * a);
      c.fillStyle = '#654b2332';
      for (let k = 0; k < 424; k++) c.fillRect((k * k) % 611, (k * 81) % 421, 1.4, 4);
      c.fillStyle = '#173962';
      c.font = hand('r at the cafe', 58);
      c.rotate(-0.065);
      ['Don’t bring the cello', 'Thursday if he’s', 'sitting at the bar.'].forEach((l, j) =>
        c.fillText(l, 53 - 4 * j, 149 + 73 * j, 495),
      );
      c.fillText('— R', 384, 379);
    },
    false,
    142100,
  );
  lettering(
    'chessCutting',
    412,
    352,
    '#e7e0c9',
    '#211f20',
    (c) => {
      c.font = 'bold 33px Georgia';
      c.fillText('The Village Gazette', 22, 39, 366);
      c.fillRect(17, 52, 376, 2);
      c.font = 'bold 38px Georgia';
      c.fillText('Chess by the Pier', 17, 98, 391);
      c.font = '20px Georgia';
      [
        '“The water was the color of a pawn',
        'we’d dropped in the mud on move six.”',
        'A gust had taken the white queen and',
        'two of Lou’s tournament score sheets.',
        'Manny still remembers every move.',
        'The match went on without the queen.',
      ].forEach((l, k) => c.fillText(l, 19, 136 + 28 * k, 375));
      c.font = 'italic 21px Georgia';
      c.fillText('October 15, 2026     •     Continued on 4', 21, 328, 373);
    },
    98362,
  );
  lettering('scrawl', 328, 95, null, '#492c19', (c) => {
    c.font = hand('carved at the cafe table', 72);
    c.fillText('TONY B. ’88', 9, 74, 313);
  });
  for (const cold of [0, 1]) {
    canvas(
      'crema' + cold,
      384,
      384,
      (c, w, h) => {
        c.translate(192, 192);
        c.beginPath();
        c.arc(0, 0, 191.9, 0, tau);
        c.clip();
        const g = c.createRadialGradient(41, -63, 21, 0, 0, 196);
        g.addColorStop(0, cold ? '#482216' : '#db985a');
        g.addColorStop(0.781, cold ? '#713a1e' : '#ad5b25');
        g.addColorStop(0.963, '#d3a15c');
        g.addColorStop(1, '#6e3519');
        c.fillStyle = g;
        c.fillRect(-192, -192, 384, 384);
        c.save();
        c.rotate(cold ? 0.41 : -0.192);
        c.fillStyle = '#f3d7ae';
        if (cold) {
          c.beginPath();
          c.moveTo(-105, 22);
          c.bezierCurveTo(-55, 95, 166, 93, 94, -15);
          c.bezierCurveTo(49, -93, 112, -104, 126, -74);
          c.bezierCurveTo(115, -126, 43, -106, 62, -54);
          c.lineTo(72, -17);
          c.fill();
          c.globalCompositeOperation = 'source-atop';
          for (let j = 0; j < 7; j++) {
            c.strokeStyle = j % 2 ? '#6f341cdc' : '#834520df';
            c.lineWidth = j === 4 ? 24 : 7;
            c.beginPath();
            c.ellipse(-19, 12, 64 + j * 11, 41 + j * 10, 0.339, -0.46, 3.41);
            c.stroke();
          }
        } else {
          for (let j = 0; j < 7; j++)
            for (const s of [-1, 1]) {
              const x = 3 * j - 11,
                y = -96 + 32 * j;
              c.beginPath();
              c.moveTo(x, y + 27);
              c.bezierCurveTo(
                x + s * 134,
                y + 13,
                x + s * (146 - 9 * j),
                y - 76,
                x + s * (83 - j * 9),
                y - 41,
              );
              c.bezierCurveTo(x + s * 51, y - 16, x + s * 13, y - 18, x, y + 27);
              c.fill();
            }
          c.beginPath();
          c.moveTo(-27, -149);
          c.bezierCurveTo(-5, -41, 17, 68, 9, 153);
          c.quadraticCurveTo(38, 68, -27, -149);
          c.fill();
        }
        c.restore();
        for (let k = 0; k < 1804; k++) {
          const a = k * 25.431,
            r = k % 2 ? 188 - ((k * 13) % 23) : (k * 31) % 191;
          c.fillStyle = k % 3 ? '#ffeed984' : '#39160285';
          c.beginPath();
          c.arc(r * cos(a), r * sin(a), 1 + (k % 5) * 0.419, 0, tau);
          c.fill();
        }
      },
      false,
      71900,
    );
  }
}
export function cup(x, z, cold, base = top) {
  const f = cold ? 0.806 : 1;
  group(
    x,
    base + 0.0004,
    z,
    cold ? 0.608 : -0.231,
    () => {
      add('saucer', 0, 0, 0, 1, 1, 1, cold ? 0x426966 : wall, 'white', 0, 0, 0, 'porcelain');
      ring(0, 0.016, 0, 0.075, 0.0012, cold ? 0xa5b8aa : 0x416462, pi / 2);
      add('demi', 0, 0.005, 0, 1, 1, 1, cold ? 0x61807c : wall, 'white', 0, 0, 0, 'porcelain');
      ring(0, 0.046, 0, 0.0419, 0.0018, cold ? 0x2b504a : 0x46746b, pi / 2);
      add('cupEar', 0, 0, 0, 1, 1, 1, cold ? 0x61807c : wall, 'white', 0, 0, 0, 'porcelain');
      const y = cold ? 0.031 : 0.053,
        r = cold ? 0.0356 : 0.0387;
      add('hub', 0, y - 0.003, 0, r * 2, 0.005, r * 2, bean);
      plane(0, y, 0, r * 2, r * 2, 0xffffff, 'crema' + Number(cold), 0, -pi / 2, 0, 'label');
      for (let k = 0; k < 42; k++) {
        const a = k * 2.4;
        const d = k % 5 === 0 ? 0.0375 : r - 0.0007;
        const v = y + 0.0006 + 0.0012 * sin(a * 2.5) + 0.001 * (k % 4);
        if (!cold || k % 3) ball(d * sin(a), v, d * cos(a), 0.004, 0.002, 0.003, 0xe6c596);
      }
      // Demitasse spoon, glinting in a smear of foam.
      add('spoon', -0.055, 0.0102, 0.013, 1, 1, 1.45, silver, 'white', 0.04, 0, -0.275, 'alloy');
      eased(-0.054, 0.0194, -0.05, 0.006, 0.002, 0.09, silver, 0, 0.08, 0, 'alloy');
      ball(-0.054, 0.0229, -0.092, 0.013, 0.003, 0.025, silver, 'white', 'alloy');
      solid(0, 0.032, 0, 0.073, 0.064, 0.073);
      if (!cold) steam.push([point(0, y, 0), 0.063]);
    },
    f,
  );
}
function stains(j) {
  for (let k = 0; k < 3; k++) {
    const x = -0.19 + 0.085 * k,
      z = j === 2 ? 0.194 : 0.249 - 0.057 * k;
    ring(x, top + 0.00009, z, 0.051 - (k % 2) * 0.006, 0.00121, k === 1 ? 0x77502a : 0x986f44, pi / 2);
    for (let a = 0; a < 5; a++)
      ball(x + 0.049 * cos(a), top + 0.00014, z + 0.053 * sin(a), 0.0027, 0.00029, 0.0041, 0x785532);
  }
  plane(-0.309, top + 0.00027, 0.169, 0.088, 0.023, 0xffffff, 'scrawl', 0.982, -pi / 2, 0, 'sign');
  for (let k = 0; k < 21; k++) {
    const x = 0.21 * sin(64.54 * k),
      z = 0.329 * cos(5.15 * k);
    box(
      x,
      top + 0.00013,
      z,
      0.01 + 0.033 * (0.5 + 0.5 * cos(k)),
      0.0002,
      0.00059,
      k % 2 ? 0x88533b : 0xf2d09c,
      'white',
      0.27 * sin(k),
    );
  }
}
export function outsideCoffee(z) {
  if (z === -4.67) art();
  const i = z === -4.67 ? 0 : z === -8.97 ? 1 : 2;
  // Up the dull brass rim on the street side. All three landing areas
  // are clear, including the approach to the writer’s keyboard.
  group(0, 0, 0, pi / 2, () => handhold('table', point(0, 0, 0), point(1, 0, 0), 0.898, 0.898, top, true));
  if (i === 1) return;
  stains(i);
  if (!i) {
    // The edge under the cup is trapped, the opposite corner can lift.
    group(-0.058, top + 0.00013, -0.028, 0.196, () => {
      plane(0, 0, 0, 0.241, 0.171, 0xb89c74, 'white', 0, -pi / 2);
      plane(-0.002, 0.00026, 0.003, 0.237, 0.173, 0xffffff, 'cellistNote', 0, -pi / 2, 0, 'label');
      box(0, 0.0002, -0.081, 0.233, 0.00041, 0.002, 0x977244);
    });
    cup(0.112, -0.063, false);
    add('cortadoSlip', -0.256, top, -0.021, 1, 1, 1, 0xffffff, 'bill104', 0, -0.438, 0, 'label');
    for (let j = 0; j < 2; j++) {
      group(0.111 + 0.068 * j, top, 0.136 - 0.019 * j, 0.32 + j * 0.584, () => {
        plane(0, 0.0003, 0, 0.031, 0.017, 0xe9cd9c, 'white', 0, -pi / 2, 0.039);
        for (let k = 0; k < 8; k++)
          box(0.0037 * k - 0.013, 0.00051, 0.007, 0.0038, 0.00042, 0.005, 0xe3bf85, 'white', 0.56);
      });
    }
    for (let k = 0; k < 79; k++) {
      const r = 0.0005 + 0.00078 * Math.abs(sin(k * 1.762)),
        a = k * 2.399;
      add(
        'pebble',
        0.129 + 0.0094 * Math.sqrt(k) * cos(a),
        top + 0.4 * r,
        0.131 + 0.004 * Math.sqrt(k) * sin(a),
        r,
        r,
        1.21 * r,
        k % 2 ? 0xd09547 : 0xf4cb8e,
        'white',
        k,
        a,
        0,
        'alloy',
      );
    }
    for (let k = 0; k < 51; k++) {
      const t = k * 2.391,
        r = 0.0015 + 0.0039 * Math.abs(sin(k * 2.8)) ** 4;
      add(
        'pebble',
        -0.059 + 0.171 * cos(t),
        top + 0.26 * r,
        -0.216 + 0.067 * sin(t * 3),
        r,
        0.51 * r,
        1.48 * r,
        k % 4 ? 0xbc702e : 0xf2c575,
        'white',
        0.232,
        k,
      );
    }
  } else {
    cup(-0.078, 0.038, true);
    sheet(0.106, top, -0.165, 0.202, 0.169, 'chessCutting', -0.181, 0.0051);
    group(0.154, top + 0.00042, -0.18, 0, () => {
      add('sugarJar', 0, 0, 0, 1, 1, 1, 0xffffff, 'white', 0, 0, 0, 'vitrine');
      add('hub', 0, 0.039, 0, 0.061, 0.071, 0.061, 0xf8efcf);
      add('hub', 0, 0.116, 0, 0.061, 0.019, 0.061, silver, 'white', 0, 0, 0, 'alloy');
      line(0, 0.121, 0, 0.006, 0.142, 0.014, 0.006, silver);
      solid(0, 0.072, 0, 0.065, 0.143, 0.065);
    });
    group(-0.243, top, -0.184, 0, () => {
      add('ashBasin', 0, 0, 0, 1, 1, 1, 0x2e595b, 'white', 0, 0, 0, 'porcelain');
      ring(0, 0.032, 0, 0.068, 0.0021, silver, pi / 2, 0, 'metal');
      plane(0, 0.0106, 0, 0.092, 0.092, 0xcb5d18, 'maple', -0.42, -pi / 2);
      solid(0, 0.016, 0, 0.129, 0.032, 0.129);
    });
  }
}
// Warp one strip of knitted cloth around the hoop back and let uneven
// lengths fall over the seat and towards the paving.
export function scarf() {
  const w = (shapes.muffler = new T.PlaneGeometry(1, 1, 13, 46));
  const p = w.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      v = p.getY(j) + 0.5;
    const run = v < 0.5 ? 0.5 - v : v - 0.5;
    const bend = Math.tanh((v - 0.5) * 31);
    const y = 0.919 - (1.13 + 0.525 * bend) * Math.max(0, run - 0.021);
    p.setXYZ(
      j,
      0.083 + 0.176 * u + 0.012 * sin(18 * v),
      y + 0.009 * cos(13 * u),
      -0.228 - 0.043 * bend + 0.012 * sin(13 * u + 8 * v) + (0.052 - 0.127 * bend) * run,
    );
  }
  w.computeVertexNormals();
  canvas('mufflerPlaid', 137, 637, (c, w, h) => {
    c.fillStyle = '#722b2c';
    c.fillRect(0, 0, w, h);
    for (let j = 1; j < h; j += 39) {
      c.fillStyle = j % 2 ? '#e2af8352' : '#3f121c79';
      c.fillRect(0, j, w, 12);
    }
    for (let j = 0; j < w; j += 42) {
      c.fillStyle = '#33222580';
      c.fillRect(j, 0, 17, h);
    }
    c.fillStyle = '#efb15c88';
    c.fillRect(66, 0, 2, h);
  });
  add('muffler', 0, 0, 0, 1, 1, 1, 0xffffff, 'mufflerPlaid');
  for (let j = 0; j < 12; j++)
    line(
      0.018 + j * 0.013,
      0.129,
      -0.31,
      0.023 + j * 0.013,
      0.081 + 0.017 * cos(j),
      -0.311,
      0.0021,
      0x5a2024,
      'rod',
    );
}
export function tote() {
  group(-0.222, 0, 0.319, -0.218, () => {
    eased(0, 0.201, 0, 0.337, 0.401, 0.146, 0xba9563, 0.0, -0.138);
    solid(0, 0.197, 0, 0.276, 0.381, 0.113);
    eased(0, 0.4, -0.018, 0.294, 0.024, 0.119, 0x5a4032);
    for (const a of [-1, 1]) {
      ring(0.02, 0.417, 0.066 * a - 0.038, 0.108, 0.0067, 0xa17a4e, 0.18);
      box(0.091 * a, 0.213, 0.067, 0.02, 0.384, 0.016, 0x936143, 'white', 0, -0.139);
    }
    const x = -0.091;
    add('cap', x, 0.412, -0.019, 0.061, 0.29, 0.081, 0x273841, 'white', 0, 0, 0.163);
    for (let j = -2; j < 3; j++)
      line(x + 0.012 * j, 0.498, -0.025, x - 0.015 + 0.008 * j, 0.387, 0.018, 0.007, 0x38516a, 'rod');
    line(x - 0.028, 0.531, -0.019, x - 0.031, 0.597, -0.022, 0.007, bean);
    ring(x - 0.067, 0.592, -0.022, 0.033, 0.008, bean);
  });
}
