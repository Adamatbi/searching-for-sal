import { shapes } from './render.js';
import * as T from 'three';
import {
  add,
  ball,
  box,
  group,
  pi,
  line,
  ring,
  pole,
  plane,
  lettering,
  canvas,
  solid,
  animateParts,
} from './render.js';
import { brass, cream, iron, label } from './block.js';
import { touch } from './touch.js';
const { sin, cos } = Math;
const tau = 2 * pi;
const lead = 0x8b8581,
  patina = 0x816235;
export function onBicycle() {
  // The front basket has room for two rolled papers and a rosemary pot.
  group(0.546, 0.769, 0.056, 0, () => {
    add('cap', 0, 0.083, 0, 0.154, 0.168, 0.154, 0xa85832, 'white', pi);
    pole(0, 0.165, 0, 0.081, 0.028, 0xc5764a);
    pole(0, 0.18, 0, 0.073, 0.003, 0x493625);
    for (let j = 0; j < 15; j++) {
      const a = (j * tau) / 15;
      plane(
        0.069 * sin(a),
        0.086,
        0.069 * cos(a),
        0.037,
        0.182,
        0xc19965,
        'white',
        a,
        0.2,
        0.052 * sin(4 * a),
      );
    }
    ring(0, 0.135, 0, 0.081, 0.0022, cream, pi / 2);
    // Small paired blades. Several older stems have snapped on the ride home.
    for (let i = 0; i < 16; i++) {
      const a = 2.399 * i,
        h = 0.23 + 0.091 * cos(i * 5.14),
        r = 0.089 * cos(i * 0.37);
      group(0, 0.18, 0, a, () => {
        line(0.019, 0, 0, r, h, 0, 0.0023, 0x71643d, 'rod');
        for (let k = 0; k < 10; k++) {
          const t = 0.18 + 0.08 * k;
          const x = 0.019 + (r - 0.019) * t;
          for (let s of [-1, 1])
            add(
              'seed',
              x,
              t * h + 0.009,
              s * 0.012,
              0.004,
              0.006,
              0.037,
              [0x789051, 0x3f693e, 0x879e6d, 0x547349][(k + i + (s + 1) / 2) % 4],
              'white',
              -0.61 * s,
              0.5 * cos(k),
              0.21,
            );
        }
      });
    }
    plane(
      0,
      0.181,
      -0.081,
      0.109,
      0.058,
      0xffffff,
      label('rosemary', 'ROSEMARY|$4.50', '#dbb47b', '#352217', 'hand:curio stall:felt', 1.89),
      pi,
      -0.24,
      0.157,
      'label',
    );
  });
  canvas(
    'pocketMap',
    204,
    336,
    (c, w, h) => {
      c.fillStyle = '#ebe6cf';
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(109, 175);
      c.rotate(0.449);
      c.fillStyle = '#99bbc4';
      c.fillRect(-94, -200, 44, 400);
      c.fillRect(45, -200, 24, 400);
      for (let i = 0; i < 15; i++) {
        c.fillStyle = '#bba479';
        c.fillRect(-49, i * 27 - 187, 89, 2);
      }
      c.lineWidth = 5;
      for (let j = 0; j < 5; j++) {
        const x = -31 + j * 14;
        c.strokeStyle = ['#d5392b', '#34559a', '#eb9f41', '#208557', '#cb4127'][j];
        c.beginPath();
        c.moveTo(x, -201);
        c.lineTo(x, -61);
        c.lineTo(x + 13, -36);
        c.lineTo(x + 13, 82);
        c.lineTo(x + 77, 115);
        c.stroke();
        for (let i = 0; i < 8; i++) {
          const y = -113 + 23 * i;
          c.beginPath();
          c.arc(x + (y < -60 ? 0 : 12), y, 4, 0, tau);
          c.fillStyle = '#433739';
          c.fill();
          if (j === 4) {
            c.font = 'bold 10px Arial';
            c.fillText(['14 St', 'Christopher St', 'Houston St', 'Canal St', 'Franklin St', 'Chambers St', 'Cortlandt St', 'Rector St'][i], x + 22, y + 4);
          }
        }
      }
      c.restore();
      c.fillStyle = '#232325';
      c.fillRect(0, 0, w, 41);
      c.fillStyle = '#fff2d5';
      c.font = 'bold 24px Arial';
      c.fillText('NYC SUBWAY  •  2026', 12, 28, w - 20);
    },
    false,
    55800,
  );
  box(0.671, 0.935, 0.016, 0.012, 0.319, 0.174, cream, 'white', 0, 0, -0.184);
  plane(0.677, 0.936, 0.016, 0.169, 0.318, 0xffffff, 'pocketMap', pi / 2, 0.182);
  for (let k = 0; k < 16; k++) {
    const x = 0.014 + 0.117 * sin(1.526 * k);
    box(
      x,
      0.852 - x * 0.065,
      -0.0186,
      0.001 + 0.009 * sin(k) ** 2,
      0.0019,
      0.0012,
      k % 3 === 1 ? 0xebb46e : 0x773921,
      'white',
      0,
      0,
      0.57 * k,
    );
  }
  plane(
    -0.121,
    0.723,
    -0.019,
    0.106,
    0.035,
    0xffffff,
    label('cycleFix', 'WEST VILLAGE CYCLES|BLEECKER ST', '#dbb442', '#35241b', 'Arial', 3.07),
    pi,
    0,
    1.188,
  );
  for (let j = 0; j < 25; j++)
    ball(
      -0.55 + 0.074 * sin(j),
      0.351 + 0.041 * cos(j),
      -0.057,
      0.012 * (0.71 + 0.5 * cos(j)),
      0.008,
      0.005,
      0x2f2925,
    );
  plane(-0.699, 0.596, -0.047, 0.111, 0.086, 0xffcb33, 'maple', pi, 0.296, 0.641, 'lit');
  for (let k = 0; k < 11; k++)
    line(-0.213 + 0.013 * k, 1.005, -0.009, -0.201 + 0.013 * k, 1.006, 0.018, 0.00094, 0x613218, 'rod');
  // Thumb lever, striker, separate timbres of brass shell and steel clapper.
  group(0.326, 1.094, -0.178, 0, () => {
    pole(0, -0.015, 0, 0.012, 0.03, iron);
    pole(0, 0, 0, 0.031, 0.005, patina, 'white', 'metal');
    ball(0, 0.012, 0, 0.071, 0.042, 0.071, 0xc1924d, 'white', 'metal');
    ring(0, 0.007, 0, 0.033, 0.0019, brass, pi / 2, 0, 'metal');
    pole(0, 0.034, 0, 0.006, 0.005, 0x866840, 'white', 'metal');
    let at = -Infinity;
    animateParts(
      0,
      0,
      0,
      (m) => {
        const a = (performance.now() - at) / 541;
        m.makeRotationY(a < 1 ? -0.653 * sin(pi * a) ** 3 : 0);
      },
      () => {
        box(-0.032, 0, 0, 0.054, 0.008, 0.006, lead);
        box(-0.058, 0.005, 0, 0.011, 0.017, 0.026, 0xefbe63, 'white', 0, 0.31, 0, 'alloy');
      },
      3,
    );
    touch(0, 0.017, 0, 0.064, 1.455, 'Ring bike bell', (audio) => {
      if (performance.now() - at < 400) return;
      at = performance.now();
      audio.bicycle();
    });
  });
  for (let k = 0; k < 4; k++)
    line(
      0.283,
      1.044,
      0.194,
      0.305 + 0.008 * sin(k),
      1.024 + 0.011 * cos(2 * k),
      0.197 + 0.004 * k,
      0.00057,
      lead,
      'rod',
    );
}
export function benchmark(x, z) {
  const name = 'surveyMarker';
  if (x < 2)
    lettering(
      name,
      412,
      412,
      '#b38a54',
      '#3c261e',
      (c) => {
        c.translate(206, 206);
        c.lineWidth = 4;
        for (let r of [141, 198]) {
          c.beginPath();
          c.arc(0, 0, r, 0, tau);
          c.stroke();
        }
        c.font = 'bold 30px Georgia';
        c.textAlign = 'center';
        const words = 'NYC TOPOGRAPHICAL BUREAU  •  DO NOT DISTURB  •  ';
        for (const l of words) {
          c.fillText(l, 0, -160);
          c.rotate(tau / words.length);
        }
        c.fillRect(-48, -45, 96, 4);
        c.fillRect(-2, -91, 4, 96);
        c.font = 'bold 42px Georgia';
        c.fillText('ELEV', 0, 54);
        c.fillText('14.2 FT', 0, 97);
      },
      101783,
    );
  const X = x < 2 ? 1.572 : 9.739,
    Z = z + (x < 2 ? -0.267 : 0.371);
  add('hub', X, 0.0024, Z, 0.102, 0.005, 0.102, brass, 'white', 0, 0, 0, 'alloy');
  shapes.surveyDisc ??= new T.CircleGeometry(0.0474, 48);
  add('surveyDisc', X, 0.00501, Z, 1, 1, 1, 0xffffff, name, -pi / 2, x < 2 ? -0.254 : 2.38, 0, 'label');
  ring(X, 0.00503, Z, 0.0465, 0.0011, patina, pi / 2);
}
export function valveWear() {
  // Overpainting and exposed older yellow primer around the dogs.
  for (let i = 0; i < 72; i++) {
    const a = i * 2.3985,
      s = i % 5;
    ball(
      0.218 * sin(a),
      0.817 + 0.012 * sin(i),
      0.218 * cos(a),
      0.014 + 0.009 * sin(i),
      0.003 + 0.006 * absSin(a),
      0.013,
      [0x80462a, 0xffad2f, 0xbb9272, 0x41362d, 0x8a4436][s],
    );
  }
  for (let j = 0; j < 8; j++) {
    const d = 0.025 * (j + 1);
    const x = 0.014 * sin(5 * j);
    line(
      x,
      0.481,
      0.176,
      x + 0.002,
      0.48 - d,
      0.174,
      0.0061 - 0.00053 * j,
      j % 2 ? 0x9e421b : 0x62331c,
      'rod',
    );
  }
}
const absSin = (x) => Math.abs(sin(x));
