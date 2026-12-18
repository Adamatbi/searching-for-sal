import * as T from 'three';
import {
  add,
  animateParts,
  box,
  ball,
  pole,
  plane,
  line,
  ring,
  group,
  shapes,
  canvas,
  solid,
  pi,
} from './render.js';
import { label, iron, cream, brass } from './block.js';
import { sheet } from './paper.js';
import { variation } from './street-trees.js';
const { sin, cos } = Math,
  tau = 2 * pi,
  rand = variation(411757);

// The labels are at the edges a carrier actually lifts. A split skid
// leaves a passage beneath the vegetables to the crushed fruit.
function squash() {
  const g = (shapes.sugarPumpkin = new T.SphereGeometry(0.5, 66, 22));
  const p = g.attributes.position;
  for (let j = 0; j < p.count; j++) {
    let x = p.getX(j),
      z = p.getZ(j),
      y = p.getY(j);
    const a = Math.atan2(x, z),
      r = Math.hypot(x, z);
    const rib = 1 - 0.097 * ((cos(11 * a + y * 0.734) + 1) * 0.5) ** 2.24 + 0.019 * cos(a * 3 - 0.61);
    p.setXYZ(j, x * rib, y * (0.8 - 0.21 * Math.exp(-r * r * 35)), z * rib);
  }
  g.computeVertexNormals();
  canvas('rind', 192, 192, (c, w, h) => {
    c.fillStyle = '#fcd6a7';
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 910; k++) {
      const u = rand(0, 192),
        v = rand(0, 192),
        len = rand(0.3, 16);
      c.fillStyle = k % 3 ? '#fff3d719' : '#6f461633';
      c.fillRect(u, v, 0.88, len);
    }
  });
}
export function delivery() {
  squash();
  const wood = 0xbb824a;
  for (let j = -3; j < 4; j++) box(j * 0.096, 0.117, 0, 0.08, 0.017, 0.568, 0xeab573, 'wood');
  solid(0, 0.232, 0, 0.683, 0.241, 0.564);
  for (let s of [-1, 1]) {
    box(0.282 * s, 0.052, 0, 0.051, 0.104, 0.568, wood, 'wood');
    solid(0.282 * s, 0.052, 0, 0.051, 0.104, 0.568);
    for (let v of [-1, 1]) {
      box(0.306 * s, 0.25, 0.252 * v, 0.043, 0.328, 0.042, wood, 'wood');
      for (let j = 0; j < 4; j++)
        add('nut', 0.31 * s, 0.152 + j * 0.078, 0.292 * v, 0.006, 0.003, 0.006, 0x4b3824, 'white', pi / 2);
    }
    for (let k = 0; k < 4; k++) {
      box(0.34 * s, 0.154 + k * 0.077, 0, 0.02, 0.063, 0.575, 0xe7c18a, 'wood');
      const loose = k === 0 && s === 1;
      box(
        0,
        0.154 + k * 0.077,
        s * (loose ? 0.316 : 0.28),
        0.664,
        0.063,
        0.018,
        0xd4a268,
        'wood',
        loose ? 0.097 : 0,
        loose ? 0.389 : 0,
        loose ? 0.134 : 0,
      );
    }
    plane(
      s * 0.3503,
      0.312,
      0.043,
      0.366,
      0.055,
      0xffffff,
      label('orchard', 'TACONIC  •  NY  —  LOT 14', null, '#483424', 'Courier', 6.43),
      (s * pi) / 2,
      0,
      0,
      'sign',
    );
  }
  plane(
    0.011,
    0.232,
    0.29,
    0.58,
    0.063,
    0xffffff,
    label('farmCrate', 'KINDERHOOK    10.26', null, '#553926', 'Arial', 8.89),
    0,
    0,
    0,
    'sign',
  );
  group(0.134, 0.423, 0.322, -0.114, () => {
    box(0, 0, 0, 0.256, 0.149, 0.004, cream);
    plane(
      0,
      0,
      0.00232,
      0.249,
      0.144,
      0xffffff,
      label('pumpkinLot', 'SUGAR PIE  •  KINDERHOOK|3 for $10', '#efdfa7', '#713119', 'hand:farm stand:felt', 1.76),
      0,
      0,
      0.013,
      'sign',
    );
    ball(-0.066, 0.057, 0.003, 0.008, 0.008, 0.005, 0x504633);
  });
  const fruit = (x, y, z, s, c) => {
    add('sugarPumpkin', x, y, z, s, s, s, c, 'rind', 0.114, x * 37, 0.103);
    line(x, y + s * 0.264, z, x - 0.016, y + s * 0.547, z + 0.007, s * 0.055, 0x636334, 'twig');
    for (let j = 0; j < 6; j++) {
      const a = (tau * j) / 6;
      line(
        x + s * 0.172 * cos(a),
        y + s * 0.371,
        z + s * 0.172 * sin(a),
        x,
        y + s * 0.326,
        z,
        s * 0.013,
        0x807631,
        'twig',
      );
    }
  };
  for (let j = -1; j <= 1; j++)
    for (let k of [-1, 1]) fruit(j * 0.2, 0.207, k * 0.124, rand(0.178, 0.225), 0xfb8216);
  for (let j = -1; j <= 1; j++) fruit(j * 0.198, 0.33 + 0.011 * cos(j), 0.003, 0.193, 0xf78e22);
  for (let k of [-1, 1]) fruit(0.119, 0.353, k * 0.159, 0.17, k < 0 ? 0xeb650d : 0xffd78d);
  for (let j = 0; j < 123; j++) {
    const x = rand(-0.24, 0.239),
      z = rand(-0.322, 0.401);
    if (Math.abs(x) < 0.076 && Math.abs(z) < 0.16) continue;
    const a = rand(0, tau),
      l = rand(0.019, 0.079);
    const u = x + l * cos(a),
      v = z + l * sin(a),
      y = j % 11 === 2 ? 0.018 : 0.0016;
    line(x, 0.00081, z, u, y, v, rand(0.0004, 0.00132), j % 2 ? 0xf3cc79 : 0xb68945, 'rod');
    if (j % 11 === 2) line(u, y, v, u - 0.006, 0.044, v + 0.014, 0.00075, 0xe2b262, 'twig');
  }
  // The concord juice has run along the pitch of the flag.
  const skin = 0x51273d;
  group(0.123, 0, 0.189, 0.42, () => {
    add('hub', 0, 0.00019, -0.014, 0.041, 0.00033, 0.066, skin, 'white', 0, 0.477, 0, 'dew');
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4;
      add(
        'seed',
        0.0076 * cos(a),
        0.00114,
        0.0095 * sin(a),
        0.006,
        0.005,
        0.01,
        j % 3 ? 0x44202f : 0x723d52,
        'white',
        0,
        a,
        0,
        'dew',
      );
      if (j < 7) ball(0.026 * sin(a), 0.00047, 0.038 * cos(a), 0.003, 0.001, 0.003, 0x873954, 'white', 'dew');
    }
    ball(-0.014, 0.0017, -0.006, 0.003, 0.003, 0.006, 0xae7543);
    wasp(0.002, 0.003, 0.013);
  });
}
function wasp(x, y, z) {
  const coal = 0x201617;
  group(x, y, z, 0, () => {
    ball(0, 0.0027, -0.004, 0.0037, 0.0036, 0.0038, coal);
    ball(0, 0.004, 0, 0.0042, 0.0047, 0.0046, 0x734923);
    for (let j = 0; j < 7; j++) {
      const d = 0.005 * sin(((j + 1) * pi) / 8) ** 0.52;
      add(
        'hub',
        0,
        0.00541 + j * 0.00021,
        0.0029 + 0.00105 * j,
        d,
        0.0013,
        d,
        j % 2 ? 0x262026 : 0xe5a724,
        'white',
        1.38,
      );
    }
    for (let s of [-1, 1]) {
      for (let j = -1; j < 2; j++) {
        const k = [s * 0.003, 0.004, j * 0.0021];
        line(0, 0.004, 0, ...k, 0.00031, coal, 'rod');
        line(...k, s * 0.0041, 0.00035, j * 0.004, 0.000193, coal, 'rod');
      }
      animateParts(
        0,
        0.005,
        0,
        (m, t) => m.makeRotationZ(s * (0.189 + 0.47 * sin(t * 46) * Math.max(0, cos(t * 2.4)) ** 13)),
        () => {
          add(
            'seed',
            s * 0.0031,
            0.006,
            0.004,
            0.00335,
            0.00039,
            0.013,
            0xe7dda6,
            'white',
            -0.16,
            s * 0.49,
            0,
            'prism',
          );
        },
        2,
      );
    }
  });
}
function almanac() {
  canvas('mailSeeds', 282, 368, (c, w, h) => {
    c.fillStyle = '#e8d090';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#173b2d';
    c.lineWidth = 3;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.textAlign = 'center';
    c.fillStyle = '#3d4a31';
    c.font = '900 37px Georgia';
    c.fillText('KINGSTON SEED CO.', 141, 48, 250);
    c.font = 'italic 22px Georgia';
    c.fillText('Garlic & bulbs: last call', 141, 76, 250);
    for (let n = 0; n < 8; n++) {
      c.save();
      c.translate(rand(64, 223), rand(114, 236));
      c.rotate(rand(0, pi));
      for (let j = 0; j < 14; j++) {
        c.rotate(pi / 7);
        c.fillStyle = ['#f9efca', '#c7572e', '#993329', '#db7628'][n % 4];
        c.beginPath();
        c.ellipse(0, -19, 6, 22, 0, 0, tau);
        c.fill();
      }
      c.fillStyle = '#854a16';
      c.beginPath();
      c.arc(0, 0, 12, 0, tau);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#f6eaca';
    c.fillRect(15, 276, 253, 75);
    c.font = 'bold 18px Courier';
    c.fillStyle = '#302b20';
    c.fillText('FERN DALTON', 141, 299);
    c.fillText('46 HUDSON ST  FL 4', 141, 321);
    c.fillText('OCT 2026      10014', 141, 343);
  });
}
export function letters() {
  almanac();
  const mail = [
    [0.941, 6.309, 0.33, 0.126, 0.173, 'mailSeeds'],
    [
      1.165,
      6.43,
      -0.337,
      0.181,
      0.096,
      label(
        'jpost',
        'JURY DIVISION    •   60 CENTRE ST|JULES A. MARCHETTI   •   46 HUDSON  3F|NEW DATE OF SERVICE ENCLOSED',
        '#eee6cb',
        '#183353',
        'Courier',
        2,
      ),
    ],
    [
      0.724,
      6.169,
      -0.212,
      0.176,
      0.099,
      label(
        'billEdison',
        'CON EDISON   /   PLEASE FORWARD|LOU BYRNE   •   45 HUDSON ST|ACCOUNT 04-351-43',
        '#ebdcc5',
        '#134160',
        'Courier',
        1.94,
      ),
    ],
    [
      0.781,
      6.404,
      -0.187,
      0.138,
      0.095,
      label(
        'invite',
        'JUNE LEE TRIO  •  NEW RECORD|THE NIGHT OWL   8 PM|Wednesday • November 4',
        '#1e354e',
        '#efd7ae',
        'Georgia',
        1.49,
      ),
    ],
    [
      0.684,
      6.553,
      0.207,
      0.175,
      0.096,
      label(
        'brassLetter',
        'RETURN SERVICE REQUESTED|Brass & Bell  •  51 Hudson St|New York, NY 10014',
        '#ead5ae',
        '#473022',
        'Georgia',
        1.87,
      ),
    ],
  ];
  for (const [j, [x, z, a, w, h, map]] of mail.entries()) {
    sheet(x, 0, z, w, h, map, a, j === 2 ? 0.013 : j === 1 ? 0.006 : 0.002);
    if (j < 1 || j === 3) continue;
    group(x, 0.00039, z, a, () => {
      plane(
        w * 0.444,
        0,
        -h * 0.399,
        0.014,
        0.014,
        0xffffff,
        label('forever', 'USA|FOREVER', '#942f22', '#ede4c7', 'Times', 1),
        0,
        -pi / 2,
      );
      for (let k = 0; k < 3; k++)
        box(w * 0.411, 0.000047, -h * 0.437 + k * 0.0031, 0.022, 0.000067, 0.00094, iron, 'white', -0.06);
    });
  }
  let last = [1.133, 0.00081, 6.179];
  for (let j = 0; j < 47; j++) {
    const a = 0.127 * j;
    const p = [1.133 + 0.092 * sin(a) + 0.00124 * j, 0.00071 + 0.00026 * cos(4 * a), 6.126 + 0.053 * cos(a)];
    line(...last, ...p, 0.0007, 0xb3633f, 'rod');
    last = p;
  }
  // A packet of staggered invites, still in the one unbroken band.
  group(0.976, 0, 6.555, 0.32, () => {
    for (let k = 0; k < 14; k++) {
      const h = 0.00028 * k;
      plane(
        0.003 * cos(k),
        h + 0.00024,
        -0.00042 * k,
        0.138,
        0.095,
        0xf8e7ce,
        'invite',
        0.021 * sin(k),
        -pi / 2,
        0,
        'paper',
      );
    }
    for (let x of [-0.024, 0.042]) {
      box(x, 0.00421, -0.003, 0.00331, 0.00025, 0.104, 0xb87745);
      for (let s of [-1, 1]) box(x, 0.0021, s * 0.052 - 0.003, 0.0033, 0.0042, 0.00049, 0x904d2b);
    }
  });
}
