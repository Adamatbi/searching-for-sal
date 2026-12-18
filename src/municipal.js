import { hand } from './handwriting.js';
import * as T from 'three';
import {
  pi,
  add,
  group,
  box,
  ball,
  ring,
  solid,
  plane,
  canvas,
  lettering,
  pole,
  line,
  shapes,
} from './render.js';
import { iron, cream, label, brass, glow } from './block.js';
import { eased } from './edges.js';
const { cos, sin } = Math;
const tau = 2 * pi,
  graphite = 0x262725,
  oxide = 0x803c1f,
  bronze = 0xa77e47;
const dates = [
  ['Marmalade', 'ANSWERS TO A CAN OPENER', 'TORTOISESHELL • 212 555 0169'],
  ['CURB NOTICE', 'KEEP THE MAIN CLEAR', 'PERRY STREET CREW'],
  ['Reward $50', 'GREEN WALLET • ID INSIDE', 'Leave at Hudson Market'],
  ['PRESS CHECK', 'SAT. 11 AM • 49 HUDSON', 'Bring your own type'],
  ['BOATS WANTED', 'Early morning crossing', 'Pier 46    •    Ask for Lou'],
  ['Night Fare', 'BACKGROUND CALL 5 PM', 'Enter from Charles'],
  ['HALLOWEEN', 'Stitch a swan with Celeste', 'FRIDAY   /   48 HUDSON'],
];
function frescoes() {
  lettering('cityIron', 351, 211, '#423729', '#e6c989', (c) => {
    c.textAlign = 'center';
    c.font = 'bold 37px Georgia';
    c.fillText('CITY OF NEW YORK', 176, 52, 312);
    c.font = 'bold 25px Georgia';
    c.fillText('BUREAU OF', 176, 87);
    c.fillText('GAS & ELECTRICITY', 176, 117, 308);
    c.fillRect(28, 128, 290, 2);
    c.font = 'bold 55px Georgia';
    c.fillText('1928', 176, 185);
    c.lineWidth = 3;
    c.strokeRect(6, 6, 339, 199);
  });
  lettering('salPhone', 86, 234, '#dec99f', '#252425', (c) => {
    c.translate(32, 226);
    c.rotate(-pi / 2);
    c.font = 'bold 29px Arial';
    c.fillText('212 555 0107', 1, 25, 211);
    c.fillRect(0, 39, 202, 2);
  });
  lettering('duo', 320, 445, '#e7dbbb', '#422326', (c) => {
    c.font = 'bold 67px Georgia';
    c.fillText('LESSONS', 14, 74, 292);
    c.font = 'italic 36px Georgia';
    c.fillText('Piano & cello', 32, 119, 275);
    for (let i = 0; i < 16; i++) {
      c.fillRect(18 + i * 18, 150, 2, 66);
      if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(14 + i * 18, 150, 10, 42);
    }
    c.fillRect(18, 215, 272, 3);
    c.font = 'bold 48px Georgia';
    c.fillText('ARI & LUIS', 12, 307, 295);
    c.font = 'bold 32px Georgia';
    c.fillText('48 HUDSON  •  3F', 15, 355, 283);
    c.font = 'italic 26px Georgia';
    c.fillText('Beginners welcome', 22, 396);
  });
  canvas('trioFoil', 341, 147, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    ['#a5aab6', '#dcbfc6', '#bbcebf', '#80828a', '#9cbec5', '#f4dae7'].forEach((a, i) =>
      g.addColorStop(i / 5, a),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#141426';
    c.fillRect(13, 11, w - 26, h - 22);
    c.fillStyle = g;
    c.font = 'bold 51px Georgia';
    c.fillText('PARK ROW TRIO', 19, 73, 301);
    c.font = 'bold 29px Arial';
    c.fillText('WED   8 PM  •  NIGHT OWL', 21, 113, 296);
  });
  dates.forEach(([title, what, contact], j) =>
    canvas(
      'handbill' + j,
      294,
      385,
      (c) => {
        c.fillStyle = ['#eda652', '#baa783', '#efe5c4', '#d0ccad', '#95b5b1', '#f5cc62', '#ff9f51'][j];
        c.fillRect(0, 0, 294, 385);
        c.textAlign = 'center';
        c.fillStyle = j === 2 ? '#8f1c19' : '#27202a';
        // The lost cat and the lost wallet are home-made, in felt marker.
        const made = j === 0 || j === 2 ? (px) => hand(j ? 'reward notice' : 'marmalade owner', px, 'felt') : null;
        c.font = made ? made(58) : 'bold 55px Georgia';
        c.fillText(title, 146, 78, 273);
        c.lineWidth = 2;
        c.strokeStyle = '#47382b';
        c.strokeRect(12, 12, 270, 361);
        if (j === 0) {
          c.save();
          c.translate(147, 197);
          c.beginPath();
          c.moveTo(-81, -81);
          c.lineTo(-41, -53);
          c.lineTo(27, -53);
          c.lineTo(79, -87);
          c.lineTo(73, -11);
          c.bezierCurveTo(99, 87, -105, 86, -74, -12);
          c.closePath();
          c.fill();
          c.clip();
          for (let k = 0; k < 17; k++) {
            c.fillStyle = k % 2 ? '#865431' : '#9b5931';
            c.beginPath();
            c.ellipse(83 * sin(3 * k), 46 * cos(k), 10, 27, k, 0, tau);
            c.fill();
          }
          for (const s of [-1, 1]) {
            c.fillStyle = '#d3b658';
            c.beginPath();
            c.ellipse(32 * s, -13, 18, 9, -s * 0.33, 0, tau);
            c.fill();
            c.fillStyle = '#211919';
            c.beginPath();
            c.ellipse(32 * s, -13, 4, 11, 0, 0, tau);
            c.fill();
          }
          c.restore();
          c.font = made(25);
          c.fillText('HAVE YOU SEEN HER?', 147, 288);
        } else {
          c.font = made ? made(142) : 'bold 142px Georgia';
          c.fillText(['', '!', '$', '¶', '⚓', '37 B', '31'][j], 146, 237, 227);
        }
        c.font = made ? made(27) : 'bold 27px Arial';
        c.fillText(what, 147, 322, 251);
        c.font = made ? made(22) : 'bold 21px Arial';
        c.fillText(contact, 147, 355, 254);
      },
      false,
      56000,
    ),
  );
}
// Leave the cast throat open on the one mast that can be climbed from
// inside. No invisible centre pole, cross plates, or cap over the shaft.
export function lampPedestal(open) {
  if (open) {
    const arc = (key, rings, cut = 0) => {
      shapes[key] = new T.LatheGeometry(
        rings.map((p) => new T.Vector2(...p)),
        36,
        cut,
        tau - 2 * cut,
      );
      if (cut) {
        shapes.cutEdges = new T.ShapeGeometry(
          new T.Shape(rings.slice(0, -1).map(([r, y]) => new T.Vector2(r, y))),
        );
        for (const s of [-1, 1])
          add('cutEdges', 0, 0, 0, 1, 1, 1, 0x4e4035, 'white', 0, s * cut - pi / 2, 0, 'metal');
      }
      add(key, 0, 0, 0, 1, 1, 1, iron, 'white', 0, 0, 0, 'metal');
    };
    arc(
      'ironFoot',
      [
        [0.115, 0],
        [0.202, 0],
        [0.255, 0.027],
        [0.258, 0.121],
        [0.229, 0.163],
        [0.198, 0.177],
        [0.196, 0.254],
        [0.169, 0.296],
        [0.151, 0.32],
        [0.126, 0.32],
        [0.123, 0.183],
        [0.115, 0],
      ],
      0.538,
    );
    arc('ironThroat', [
      [0.126, 0.32],
      [0.152, 0.32],
      [0.159, 0.754],
      [0.172, 0.817],
      [0.113, 0.944],
      [0.079, 1.02],
      [0.079, 3.875],
      [0.064, 3.875],
      [0.061, 0.943],
      [0.125, 0.762],
      [0.126, 0.32],
    ]);
    arc('ironRim', [
      [0.061, 3.779],
      [0.226, 3.796],
      [0.237, 3.85],
      [0.221, 3.876],
      [0.061, 3.876],
    ]);
    // Grounded, canted handhole door, turning around its surviving bolt.
    group(0.129, 0.016, 0.204, 1.07, () => {
      eased(0, 0.101, 0.09, 0.027, 0.218, 0.188, 0x312a23, 0, 0, -0.112, 'metal', 'white', 0.364);
      eased(-0.018, 0.11, 0.091, 0.009, 0.176, 0.142, 0x543b30, 0, 0, -0.112, 'metal');
      box(-0.024, 0.109, 0.092, 0.007, 0.138, 0.118, 0x292926, 'white', 0, 0, -0.112);
      add('nut', -0.018, 0.176, 0.149, 0.019, 0.046, 0.019, oxide, 'white', 0, 0, pi / 2);
      add('nut', -0.012, 0.035, 0.012, 0.035, 0.046, 0.035, oxide, 'white', 0, 0, pi / 2);
    });
    solid(0, 2.143, 0, 0.153, 3.735, 0.153);
    for (let i = -8; i < 8; i++) {
      const a = ((i + 0.5) * tau) / 16;
      if (Math.abs(a) < 0.54) continue;
      group(0, 0, 0, a, () => solid(0, 0.133, 0.176, 0.071, 0.265, 0.101));
    }
    for (let i = 0; i < 3; i++) {
      const a = 1.99 + i * 0.744;
      const x = sin(a) * 0.054,
        z = cos(a) * 0.054;
      const c = [0x652a25, 0x916b35, 0x293633][i];
      line(x, 0.01, z, x, 3.9, z, 0.0061, c);
      for (let j = 0; j < 6; j++) {
        const y = 0.168 + j * 0.615;
        pole(x, y, z, 0.011, 0.04, cream);
        for (let k = -1; k <= 1; k++) pole(x, y + k * 0.013, z, 0.013, 0.0038, 0xe7d6b6);
      }
      for (let j = 0; j < 49; j++) ring(x, 0.014 + j * 0.004, z, 0.006, 0.00061, 0x9c8467, pi / 2 + 0.097);
    }
    for (let j = 0; j < 74; j++) {
      const a = j * 0.173,
        y = j * 0.053 + 0.018;
      const step = (q) => [0.046 * sin(a + q), y, 0.046 * cos(a + q)];
      line(...step(-0.461), ...step(0.461), 0.0018, bronze, 'rod');
      for (const s of [-1, 1])
        line(
          ...step(s * 0.461),
          0.046 * sin(a + s * 0.461 + 0.173),
          y + 0.053,
          0.046 * cos(a + s * 0.461 + 0.173),
          0.0019,
          bronze,
          'rod',
        );
    }
    group(-0.071, 0.009, -0.008, 0.327, () => {
      line(0.064, 0.179, -0.008, 0, 0.091, 0, 0.00082, brass);
      ring(0, 0.094, 0, 0.004, 0.0008, brass);
      box(0, 0.077, 0, 0.05, 0.028, 0.00144, brass);
      plane(
        0,
        0.077,
        0.0008,
        0.049,
        0.026,
        0xffffff,
        label('morales', 'E. MORALES|OCT 1953|HUDSON LINE OK', '#e6bd72', '#3f2816', 'Georgia', 1.88),
        0,
        0,
        0,
        'label',
      );
    });
    ball(0.079, 0.214, -0.035, 0.027, 0.038, 0.028, 0xffcd6c, 'white', 'glow');
    glow(0.079, 0.214, -0.035, 0.063);
    pole(0.079, 0.241, -0.035, 0.014, 0.024, iron);
    for (let a of [-1, 1]) line(0.051 * a, 3.876, 0, 0.051 * a, 4.185, 0, 0.003, bronze);
    // At the top a lip broad enough for the smallest explorer.
    ring(0, 4.113, 0, 0.057, 0.008, bronze, pi / 2);
    pole(0, 4.401, 0, 0.057, 0.127, iron);
    ball(0, 4.316, 0, 0.095, 0.105, 0.095, cream);
  } else {
    solid(0, 1.98, 0, 0.34, 3.96, 0.34);
    solid(0, 0.092, 0, 0.437, 0.18, 0.437);
    pole(0, 1.95, 0, 0.078, 3.9, iron);
    pole(0, 0.45, 0, 0.153, 0.9, graphite);
    for (const [y, r, h] of [
      [0.084, 0.265, 0.165],
      [0.23, 0.209, 0.115],
      [3.84, 0.229, 0.068],
    ])
      pole(0, y, 0, r, h, iron);
  }
  for (const [y, r, h] of [
    [0.82, 0.2, 0.115],
    [0.95, 0.168, 0.09],
    [1.16, 0.116, 0.085],
    [3.56, 0.146, 0.19],
  ]) {
    if (!open) pole(0, y, 0, r, h, iron);
    else {
      shapes.hollowIron ??= new T.CylinderGeometry(0.5, 0.5, 1, 26, 1, true);
      add('hollowIron', 0, y, 0, 2 * r, h, r * 2, iron);
      for (const s of [-1, 1]) ring(0, y + s * h * 0.414, 0, r * 0.971, 0.009, iron, pi / 2);
    }
  }
  for (let i = 0; i < 12; i++)
    pole(0.15 * cos((i * tau) / 12), 0.526, 0.15 * sin((i * tau) / 12), 0.015, 0.48, iron);
  for (let i = 0; i < 8; i++) {
    if (open && !i) continue;
    add(
      'nut',
      0.219 * sin((i * pi) / 4),
      0.179,
      0.219 * cos((i * pi) / 4),
      0.033,
      0.032,
      0.033,
      0x665242,
      'white',
      0,
      (i * pi) / 4,
    );
  }
}
export function bulletin(x, z, open) {
  const idx = x < 2 ? (z > 0 ? 0 : open ? 7 : z < -17 ? 3 : 1) : z > 0 ? 4 : z < -20 ? 5 : z < -9 ? 6 : 2;
  // Square casting faces the sidewalk, scraps remain on all four sides.
  group(0, 0, 0, x > 2 ? -pi / 2 : pi / 2, () => {
    eased(0, 0.541, 0.164, 0.157, 0.097, 0.011, bronze, 0, 0, 0, 'alloy');
    plane(0, 0.541, 0.17, 0.139, 0.084, 0xffffff, 'cityIron', 0, 0, 0, 'label');
    for (const s of [-1, 1]) add('nut', 0.071 * s, 0.541, 0.171, 0.009, 0.006, 0.009, brass, 'white', pi / 2);
  });
  for (let k = 0; k < 22; k++) {
    const a = k * 2.4 + 0.624 * idx;
    group(0, 0, 0, a, () => {
      const y = 0.409 + 0.309 * cos(0.226 * k + idx) ** 2;
      const r = 0.16 + 0.004 * cos(12 * a);
      if (k % 3 === 1)
        box(
          0.007,
          y,
          r,
          0.029,
          0.018 + 0.03 * sin(k) ** 2,
          0.002,
          [0xc8ab7b, 0x993c1f, 0xebe3c3][(k % 4) % 3],
          'white',
          0,
          0.11,
          k,
        );
      box(0, y, r + 0.002, 0.013, 0.002, 0.0026, k % 2 ? oxide : 0xb9ad9e, 'white', 0, 0, sin(a) * 0.634);
    });
  }
  group(0, 0.556 + 0.05 * sin(idx * 2.44), 0, idx === 3 || idx === 4 ? pi : 0, () => {
    const curled = open || idx === 6;
    const name = idx === 2 ? 'duo' : open ? 'flyer' : 'handbill' + idx;
    if (!curled) plane(0, 0, 0.172, 0.174, 0.226, 0xffffff, name, 0, 0, 0.08 * cos(idx));
    else {
      if (!shapes.curlHandbill) {
        const page = (shapes.curlHandbill = new T.PlaneGeometry(0.174, 0.226, 11, 14));
        const p = page.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const u = p.getX(j),
            v = p.getY(j);
          const lift = Math.max(0, (u - v - 0.091) * 8.3) ** 2;
          p.setXYZ(j, u - 0.011 * lift, v + 0.011 * lift, 0.005 * lift + 0.023 * lift * lift);
        }
        page.computeVertexNormals();
      }
      add('curlHandbill', 0, 0, 0.172, 1, 1, 1, 0xffffff, name);
    }
    if (open)
      for (let k = 0; k < 6; k++) {
        const h = k === 1 || k === 3 ? 0.009 : 0.052;
        plane(
          (k - 2.5) * 0.028,
          -0.112 - h * 0.5,
          0.176,
          0.027,
          h,
          0xffffff,
          h < 0.01 ? 'white' : 'salPhone',
          0,
          -0.14,
          0.027 * sin(k * 14),
        );
      }
    if (idx === 2) plane(-0.017, 0.017, 0.177, 0.166, 0.071, 0xffffff, 'trioFoil', 0.046, 0, -0.232, 'alloy');
    for (const s of [-1, 1])
      box(0.055 * s, 0.1, 0.174, 0.061, 0.018, 0.001, 0xd1b47b, 'white', 0, 0, s * 0.74);
  });
}
export function utilities() {
  frescoes();
  shapes.lanternGlass = new T.CylinderGeometry(0.32, 0.5, 1, 24, 1, true);
}
