import { openWatch, repairTicket } from './movement.js';
import { ledge, workshop, turnout } from './perches.js';
import { profiledSurface } from './contact.js';
import { variation } from './street-trees.js';
import { canvas, box, wall, solid, pole, line, ring, ball, add, group, point, plane, pi } from './render.js';
import { label, brass, cream, iron, glow } from './block.js';
import { eased } from './edges.js';

const { sin, cos } = Math;
const pine = 0x344236,
  silver = 0xaba99a,
  red = 0xb53726,
  old = 0x71452d,
  black = 0x2e241e,
  felt = 0x264c46;
function mat() {
  canvas(
    'cuts',
    640,
    448,
    (c, w, h) => {
      const r = variation(1241);
      c.fillStyle = '#285652';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 54; j++) {
        c.fillStyle = j % 5 ? '#9eb9826b' : '#efddac92';
        c.fillRect(j * 12, 0, 1, h);
        c.fillRect(0, j * 12, w, 1);
        if (j % 5 === 0) {
          c.fillStyle = '#efe8c1';
          c.font = '7px Arial';
          c.fillText('' + j, j * 12 + 3, 11);
        }
      }
      for (let i = 0; i < 77; i++) {
        c.strokeStyle = '#151e2559';
        c.lineWidth = r(0.43, 1.23);
        c.beginPath();
        const x = r(0, w),
          y = r(0, h);
        c.moveTo(x, y);
        c.lineTo(x + r(-186, 179), y + r(-59, 98));
        c.stroke();
      }
      c.textAlign = 'right';
      c.fillStyle = '#e1e4ac';
      c.font = 'bold 10px Courier';
      c.fillText('No. 46      /      CUTTING MAT', w - 20, h - 15);
    },
    false,
    122000,
  );
  // One worn mat, folded just short of the apron.
  ledge(point(0.121, 0, 0.281), point(1.121, 0, 0.281), 0.535, 0.374, 0.00126);
  box(0.121, 0.00061, 0.281, 0.535, 0.0012, 0.374, felt);
  plane(0.121, 0.00126, 0.281, 0.535, 0.374, 0xffffff, 'cuts', 0, -pi / 2);
  group(0.112, 0.00129, 0.319, 0.499, () => {
    // Castellated brass case holder, one spare screw.
    for (let s of [-1, 1]) {
      box(0.031 * s, 0.004, 0, 0.008, 0.008, 0.047, brass, 'white', 0, 0, 0, 'metal');
      for (let x of [-1, 1]) pole(0.025 * s, 0.007, 0.014 * x, 0.0017, 0.014, brass, 'white', 'metal');
      line(-0.039, 0.003, 0.02 * s, 0.039, 0.003, 0.02 * s, 0.0013, silver);
    }
    ledge(point(0, 0, 0), point(1, 0, 0), 0.0521, 0.0521, 0.00967, true);
    profiledSurface(() => group(0, 0, 0, 0, openWatch, 0.001));
    // Slotted screw lying on its side rather than a second watch.
    group(-0.057, 0.0028, -0.008, 0.635, () => {
      add('pole', 0, 0, 0, 0.0025, 0.008, 0.0025, silver, 'white', pi / 2, 0, 0, 'metal');
      for (let j = 0; j < 6; j++) ring(0, 0, -0.0035 + j * 0.00071, 0.00125, 0.000173, 0x887f68);
      add('pole', 0, 0, 0.0043, 0.0051, 0.00221, 0.0051, silver, 'white', pi / 2, 0, 0, 'metal');
      box(0, 0, 0.005436, 0.004, 0.00067, 0.00018, iron, 'white', 0, 0, 0.423);
    });
  });
  group(0.092, 0.00134, 0.231, -0.147, () => {
    pole(0, 0.00067, 0, 0.0259, 0.00133, brass, 'white', 'metal');
    ring(0, 0.00154, 0, 0.025, 0.00127, 0xe9b360, pi / 2);
    pole(0, 0.00144, 0, 0.0234, 0.00031, 0xf1d597);
  });
  group(0.17, 0.00127, 0, 0, () => {
    repairTicket(
      352,
      0.082,
      0.331,
      'Ed Vega',
      'Railroad   •   992 B',
      'Esc. wheel lost on bench|Tue 27th. Reordered.',
      -0.12,
    );
  });
  group(-0.081, 0.00156, 0.404, -0.588, () => {
    for (let s of [-1, 1])
      box(s * 0.004, 0.001, 0, 0.0021, 0.0011, 0.137, silver, 'white', s * 0.054, 0, 0, 'metal');
    box(0, 0.001, 0.061, 0.009, 0.003, 0.024, iron);
  });
}
function lamp() {
  group(0.431, 0, 0.006, 0, () => {
    pole(0, 0.017, 0, 0.121, 0.036, 0x35433e);
    pole(0, 0.044, 0, 0.052, 0.041, brass);
    const joints = [
      [0, 0.055, 0],
      [0, 0.253, 0],
      [0.235, 0.692, -0.103],
      [-0.134, 0.849, 0.287],
    ];
    for (let i = 1; i < joints.length; i++) {
      const [a, b, c] = joints[i - 1],
        [x, y, z] = joints[i];
      for (let dx of [-0.014, 0.014]) line(a + dx, b, c, x + dx, y, z, 0.011, brass);
      ball(x, y, z, 0.078, 0.079, 0.078, black, 'white', 'metal');
      add('pole', x, y, z, 0.042, 0.088, 0.042, brass, 'white', 0, 0, pi / 2);
      if (i === 2)
        for (let s of [-1, 1])
          for (let j = 0; j < 15; j++) {
            const t = 0.21 + j * 0.023;
            ring(
              a + (x - a) * t + s * 0.039,
              b + (y - b) * t,
              c + (z - c) * t,
              0.013,
              0.0027,
              silver,
              pi / 2,
              0,
            );
          }
    }
    group(-0.174, 0.668, 0.287, 0, () => {
      line(0.04, 0.173, 0, 0, 0.055, 0, 0.026, black);
      add('cap', 0, 0.061, 0, 0.296, 0.166, 0.297, pine, 'white', 0, 0, 0, 'metal');
      ring(0, -0.021, 0, 0.148, 0.008, brass, pi / 2);
      pole(0, -0.022, 0, 0.141, 0.009, 0xffdc93, 'white', 'glow');
      ball(0, -0.048, 0, 0.127, 0.096, 0.127, 0xfff3cc, 'white', 'glow');
      glow(0, -0.055, 0, 0.26);
    });
  });
}
function tools() {
  group(-0.342, 0.01, 0.093, 0, () => {
    pole(0, 0.008, 0, 0.086, 0.021, iron);
    pole(0, 0.038, 0, 0.069, 0.044, brass, 'white', 'metal');
    ring(0, 0.058, 0, 0.069, 0.0037, 0x976339, pi / 2);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.2 * pi,
        x = 0.052 * sin(a),
        z = 0.052 * cos(a);
      const h = 0.062 + 0.0036 * i;
      pole(x, 0.061, z, 0.009, 0.0018, black);
      pole(x, 0.059 + h / 2, z, 0.006, h, silver, 'white', 'metal');
      pole(x, 0.053 + h, z, 0.007, 0.012, [red, cream, 0x283a7a, black, 0x96652a][i % 5]);
      pole(x, 0.064 + h, z, 0.0076, 0.004, brass);
    }
    pole(0, 0.119, 0, 0.008, 0.125, silver);
    ball(0, 0.184, 0, 0.029, 0.029, 0.029, brass);
  });
  for (let j = 0; j < 3; j++) {
    group(-0.295 + j * 0.135, 0, -0.173, 0, () => {
      pole(0, 0.059, 0, 0.044, 0.115, 0xb9ba9a, 'white', 'vitrine');
      ring(0, 0.113, 0, 0.043, 0.0034, 0xa1b4b6, pi / 2);
      pole(0, 0.121, 0, 0.044, 0.016, 0x967342, 'wood');
      for (let k = 0; k < 7; k++)
        ring(
          0.019 * cos(k * 5),
          0.007 + 0.006 * k,
          0.019 * sin(k * 5),
          0.017,
          0.003,
          j === 1 ? red : brass,
          pi / 2 + 0.03 * k,
        );
      plane(
        0,
        0.077,
        0.046,
        0.097,
        0.034,
        0xffffff,
        label(
          'spares' + j,
          ['HAIRSPRINGS', 'RUBY JEWELS', 'BALANCE STAFFS'][j],
          '#e4d7ad',
          '#38291a',
          'Arial',
          3.197,
        ),
        0,
        0,
        0,
        'sign',
      );
    });
  }
  group(-0.062, 0.00129, 0.231, 0.391, () => {
    add('cap', 0, 0.024, 0, 0.059, 0.048, 0.057, 0x191b18);
    for (const y of [0.037, 0.042, 0.046]) ring(0, y, 0, 0.022, 0.0018, 0x65482c, pi / 2);
    pole(0, 0.048, 0, 0.019, 0.002, 0x61757a, 'white', 'metal');
    ring(0, 0.049, 0, 0.021, 0.002, brass, pi / 2);
    ball(0, 0.051, 0, 0.036, 0.009, 0.036, 0xc8dbd7, 'white', 'vitrine');
  });
}
function velvet() {
  // A missing repeater leaves a clean unworn circle and its pin.
  group(-0.631, 0, 0.332, -0.129, () => {
    eased(0, 0.018, 0, 0.426, 0.033, 0.247, old, 0, 0, 0, 'lit', 'wood');
    box(0, 0.036, 0, 0.399, 0.009, 0.221, 0x4d1830);
    for (let j = 0; j < 3; j++) {
      const x = 0.128 * (j - 1);
      pole(x, 0.0406, 0.041, 0.044, 0.00073, 0x261526);
      ring(x, 0.0415, 0.041, 0.045, 0.0024, 0x734253, pi / 2);
      if (j === 1) {
        pole(x, 0.0411, 0.041, 0.032, 0.00025, 0x372038);
        line(x, 0.041, -0.002, x, 0.047, -0.004, 0.0011, brass);
      } else {
        pole(x, 0.046, 0.041, 0.032, 0.0117, j ? brass : silver, 'white', 'metal');
        ring(x, 0.052, 0.041, 0.03, 0.003, brass, pi / 2);
        plane(x, 0.0525, 0.041, 0.056, 0.056, cream, j ? 'romanDial' : 'tram', 0, -pi / 2);
        box(x, 0.053, 0.034, 0.001, 0.001, 0.016, iron);
        box(x + 0.006, 0.0535, 0.041, 0.013, 0.001, 0.001, iron);
        ring(x, 0.052, -0.002, 0.008, 0.0015, brass, pi / 2);
      }
    }
    group(0, 0.0417, 0, 0, () => {
      repairTicket(
        314,
        0.027,
        -0.054,
        'Mrs. Hall',
        '1922  •  Gold repeater locket',
        'STOLEN   OCT 14|case 26–104',
        0.028,
        true,
      );
    });
  });
  repairTicket(
    289,
    -0.344,
    0.409,
    'Benedetto   •   Cab  8G47',
    'Waltham 1938',
    'Regulated|Ready for pickup',
    0.226,
  );
}
// The apprentice has gone for coffee and left the fastening of the
// canvas tool roll caught in the drawer. It reaches the floor.
function canvasTail(w, d, H) {
  const span = 0.142,
    side = -0.041,
    reach = 0.761,
    lip = d * 0.5 + turnout;
  workshop(point(0, 0, 0), point(1, 0, 0), w, d, H, side, span, reach, 'Down the canvas strap');
  canvas(
    'toolroll',
    128,
    864,
    (c, w, h) => {
      const r = variation(261);
      c.fillStyle = '#b29665';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14000; i++) {
        c.fillStyle = i % 2 ? '#67331d55' : '#fff9c648';
        c.fillRect(r(0, w), r(0, h), r(0.54, 1.36), r(0.2, 3.27));
      }
      for (let s of [-1, 1]) {
        c.fillStyle = '#345557';
        c.fillRect(w / 2 + s * 49 - 3, 0, 6, h);
        c.fillStyle = '#914530';
        c.fillRect(w / 2 + s * 40 - 1, 0, 2, h);
        c.fillStyle = '#f0d293';
        for (let y = 0; y < h; y += 6) c.fillRect(w / 2 + s * 56, y, 1.5, 3.4);
      }
      c.textAlign = 'center';
      c.fillStyle = '#3a291c';
      c.font = 'bold 17px Georgia';
      c.fillText('B & B', 64, 792);
      c.font = '14px Courier';
      c.fillText('Nº 4', 63, 814);
    },
    false,
    80000,
  );
  profiledSurface(() => {
    const slope = Math.atan2(H, reach),
      len = Math.hypot(H, reach),
      z = lip + reach / 2;
    box(
      side,
      H * 0.5 - 0.001 * cos(slope),
      z - 0.001 * sin(slope),
      span,
      0.002,
      len,
      0xb29665,
      'white',
      0,
      slope,
    );
    plane(side, H * 0.5 + 0.00005, z, span, len, 0xffffff, 'toolroll', 0, -pi / 2 + slope);
    box(side, H + 0.00053, lip - 0.061, span, 0.001, 0.122, 0xb29665);
    for (let s of [-1, 1]) {
      const q = side + s * span * 0.487;
      line(q, 0.001, lip + reach, q, H + 0.0009, lip, 0.00171, 0xdec69a, 'twig');
      line(q, H + 0.0009, lip, q, H + 0.0009, lip - 0.121, 0.0016, 0x244e49, 'twig');
    }
    ring(side, 0.003, lip + reach + 0.024, 0.025, 0.0033, brass, pi / 2);
    line(side, 0, lip + reach, side, 0.002, lip + reach + 0.016, 0.008, 0xb29665, 'twig');
  });
}
function drawer(x) {
  // Felt-lined tray pulled out on wooden runners. The copper-coloured
  // objects are blanks and punched waste for fresh winding keys.
  group(x, 0.694, 0.676, 0, () => {
    solid(0, 0.054, 0.031, 0.492, 0.111, 0.435);
    box(0, 0.009, 0, 0.488, 0.018, 0.451, old, 'wood');
    box(0, 0.0188, 0, 0.451, 0.0014, 0.411, 0x302721);
    for (let i = -2; i <= 2; i++)
      box(0.117 * i, 0.052, 0, Math.abs(i) === 2 ? 0.022 : 0.006, 0.082, 0.448, 0xaf7950, 'wood');
    for (let j = 0; j < 2; j++) box(0, 0.047, -0.023 + j * 0.113, 0.461, 0.063, 0.007, 0xad7545, 'wood');
    eased(0, 0.074, 0.238, 0.497, 0.116, 0.059, 0x8c512e, 0, 0, 0, 'lit', 'wood');
    box(0, 0.071, 0.267, 0.119, 0.048, 0.017, 0x543722);
    ball(0, 0.071, 0.285, 0.062, 0.046, 0.049, brass, 'white', 'metal');
    const r = variation(149);
    for (let i = 0; i < 8; i++) {
      group(-0.176 + (i % 4) * 0.117, 0.02, 0.035 + (i > 3 ? 0.118 : 0), 0, () => {
        if (i === 0 || i === 5) {
          for (let j = 0; j < 3; j++) {
            const [cx, cz] = [
              [0.022, 0.023],
              [-0.019, 0.011],
              [0.006, -0.022],
            ][j];
            pole(cx, 0.009, cz, 0.018, 0.018, iron, 'white', 'metal');
            pole(cx, 0.021, cz, 0.019, 0.008, j === 1 ? red : brass);
          }
        } else if (i === 1 || i === 6) {
          for (let j = 0; j < (i === 6 ? 3 : 9); j++) {
            ring(
              r(-0.016, 0.018),
              0.003 + 0.005 * j,
              r(-0.014, 0.014),
              r(0.019, 0.026),
              0.0027,
              j % 2 ? silver : brass,
              pi / 2 + r(-0.106, 0.108),
            );
          }
        } else if (i === 7) {
          for (let j = 0; j < 2; j++) {
            const dx = (j * 2 - 1) * 0.019;
            ring(dx, 0.003, 0.019, 0.011, 0.0026, brass, pi / 2);
            line(dx, 0.003, 0.011, dx, 0.003, -0.031, 0.0031, brass);
            box(dx + 0.004, 0.003, -0.028, 0.011, 0.004, 0.007, brass);
          }
        } else {
          for (let j = 0; j < 8; j++) {
            const a = r(-0.28, 0.22),
              x = r(-0.022, 0.022),
              z = r(-0.018, 0.016);
            box(
              x,
              0.002 + j * 0.0028,
              z,
              0.061,
              0.00246,
              0.026,
              i === 4 ? 0xb46946 : 0xd8ba7e,
              'white',
              a,
              0,
              0,
              'metal',
            );
            if (i === 4)
              for (let s of [-1, 1])
                pole(x + 0.017 * s, 0.0033 + j * 0.0028, z - 0.017 * s * a, 0.008, 0.00027, 0x562f1e);
          }
        }
      });
    }
    plane(
      -0.148,
      0.064,
      0.27,
      0.105,
      0.041,
      0xffffff,
      label('winderStock', 'A   –   D', '#e0c798', '#3f3229', 'Georgia', 2.47),
    );
  });
}
function shopStool() {
  // The chair is pulled back from the service end of the bench.
  group(-1.482, 0, -3.231, 0.43, () => {
    for (let j = 0; j < 4; j++) {
      const a = j * pi * 0.5;
      line(
        0.278 * cos(a),
        0.031,
        0.278 * sin(a),
        0.163 * cos(a),
        0.552,
        0.163 * sin(a),
        0.021,
        old,
        'pole',
        'wood',
      );
      const x = 0.278 * cos(a),
        z = 0.278 * sin(a);
      pole(x, 0.023, z, 0.024, 0.046, iron);
      pole(x, 0.032, z, 0.0249, 0.012, brass);
      solid(x, 0.09, z, 0.065, 0.18, 0.065);
    }
    solid(0, 0.192, 0, 0.421, 0.037, 0.413);
    ring(0, 0.192, 0, 0.243, 0.012, brass, pi / 2, 0, 'metal');
    pole(0, 0.531, 0, 0.187, 0.056, 0x572d1b, 'wood');
    pole(0, 0.592, 0, 0.209, 0.084, 0x603626);
    ring(0, 0.616, 0, 0.207, 0.0063, 0x37241a, pi / 2);
    ball(0, 0.621, 0, 0.414, 0.053, 0.414, 0x84402c);
    solid(0, 0.574, 0, 0.381, 0.12, 0.378);
    for (let j = 0; j < 23; j++)
      ball(0.209 * sin((j * 2 * pi) / 23), 0.577, 0.209 * cos((j * 2 * pi) / 23), 0.013, 0.014, 0.013, brass);
    for (let s of [-1, 1])
      line(0.148 * s, 0.53, -0.058, 0.197 * s, 0.886, -0.236, 0.018, old, 'pole', 'wood');
    eased(0, 0.877, -0.219, 0.478, 0.136, 0.042, old, 0, -0.264, 0, 'lit', 'wood');
    eased(0, 0.877, -0.192, 0.427, 0.124, 0.039, 0x783a2b, 0, -0.264);
  });
}
export function jeweller() {
  shopStool();
  group(-2.532, 0, -2.103, 0, () => {
    const w = 2.621,
      d = 1.151,
      h = 0.937;
    canvasTail(w, d, h);
    wall(0, h - 0.044, 0, w, 0.088, d, 0x8e5b37, 'wood');
    for (let s of [-1, 1]) {
      const x = 1.011 * s;
      wall(x, 0.426, 0, 0.53, 0.852, 1.044, old, 'wood');
      if (s === 1) drawer(x);
      for (let i = 0; i < 6; i++) {
        if (i === 5 && s === 1) continue;
        const y = 0.148 + 0.124 * i;
        eased(x, y, 0.538, 0.497, 0.116, 0.063, i % 3 === 0 ? 0xa46c45 : 0x90532a, 0, 0, 0, 'lit', 'wood');
        ball(x, y, 0.693 - 0.097, 0.067, 0.046, 0.051, brass, 'white', 'metal');
        box(x, y, 0.566, 0.139, 0.054, 0.014, 0x5b4630);
      }
      box(x, 0.048, 0.527, 0.541, 0.089, 0.065, 0x513322, 'wood');
    }
    wall(0, 0.786, -0.254, 1.645, 0.126, 0.572, old, 'wood');
    group(0, h, 0, 0, () => {
      mat();
      lamp();
      tools();
      velvet();
    });
  });
}
