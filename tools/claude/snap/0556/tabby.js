// The caretaker at 51 feeds a TNR tom. A winter coat, mittens, and a
// clipped left pinna. All lengths here are in mm, even at normal scale.
import * as T from 'three';
import { V, add, group, pi, eye, point, solid, animateParts, shapes, canvas, line } from './render.js';
import { variation } from './street-trees.js';
const { sin, cos, abs } = Math;
const cream = 0xffeedb,
  coal = 0x31221b,
  sepia = 0x62412f,
  bronze = 0xa78057;
function coat(name, face) {
  canvas(
    name,
    768,
    512,
    (c, w, h) => {
      const r = variation(face ? 913 : 773);
      const stripe = (x, y, z, t, x1, y1, s, color) => {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(z, t, x1, y1);
        c.quadraticCurveTo(z + s, t + s * 0.4, x, y);
        c.fillStyle = color;
        c.fill();
      };
      const agouti = c.createLinearGradient(0, 0, w, 0);
      for (const [a, b] of [
        [0, '#563e32'],
        [0.26, '#b78959'],
        [0.395, '#deb680'],
        [0.5, '#b08157'],
        [0.605, '#deb580'],
        [0.74, '#b78b60'],
        [1, '#563e32'],
      ])
        agouti.addColorStop(a, b);
      c.fillStyle = agouti;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w / 2, 0);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        if (face) {
          // Forehead M, the dark lines that run from the outside corners
          // of the eyes to the temples, and the white crescents beneath.
          for (let j = 0; j < 8; j++) {
            const x = j * 41;
            stripe(x - 15, 0, x + 7, 110, x + 21, 185 + (j % 3) * 31, 35, '#452d1d');
          }
          stripe(4, 163, 32, 192, 61, 166, -23, '#432c23');
          stripe(6, 269, 18, 210, 88, 224, -33, '#f6dfae');
          stripe(14, 238, 58, 296, 147, 228, 59, '#ffe9b8');
          stripe(57, 234, 146, 184, 212, 82, 14, '#39251e');
          for (let j = 0; j < 4; j++) {
            stripe(
              46 + 27 * j,
              306 + j * 43,
              173 + 24 * j,
              292 + j * 10,
              272 + 22 * j,
              161 + j * 26,
              61,
              '#4b3122',
            );
          }
          stripe(18, 180, 17, 252, 23, 319, -17, '#644131');
          stripe(-3, 192, 0, 282, 78, 457, -61, '#fff6df');
          c.fillStyle = '#fff2db';
          c.beginPath();
          c.ellipse(0, 430, 113, 105, -0.18, 0, 2 * pi);
          c.fill();
        } else {
          for (let i = 0; i < 14; i++) {
            const y = i * 40 - 55;
            stripe(390, y, 232, y + r(34, 121), r(92, 204), y + r(74, 181), -r(38, 92), '#483121');
            stripe(336, y + 105, 239, y + 86, 125, y + 121, -31, '#5e402b');
          }
          for (let i = 0; i < 3; i++)
            stripe(90, i * 41 + 102, 66, i * 41 + 176, 11, i * 41 + 156, 65, '#493424');
          c.fillStyle = '#ffecd4';
          c.beginPath();
          c.moveTo(-6, -2);
          c.lineTo(115, 0);
          c.bezierCurveTo(44, 131, 98, 121, 52, 210);
          c.lineTo(-6, 320);
          c.fill();
        }
        c.restore();
      }
      c.restore();
      for (let i = 0; i < 29500; i++) {
        const x = r(0, w),
          y = r(0, h),
          u = (x - w / 2) / w;
        const d = face ? (y < 225 ? -1 : 1) : 1;
        c.strokeStyle = r() < 0.58 ? '#fff4de68' : '#30171457';
        c.lineWidth = r(0.38, 1.3);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + r(-1.9, 1.9) + u * r(0, 28), y + r(3, 18) * d);
        c.stroke();
      }
    },
    false,
    face ? 351000 : 141800,
  );
}
// Elliptical profiles lofted along the spine. Sprout short triangular
// guard hairs in the direction of the nap, sampling the matching marking.
function pelt(name, profile, hairs, face) {
  const r = variation(631);
  const points = [],
    uv = [],
    indices = [],
    normals = [];
  const curves = profile[0].map(
    (_, i) =>
      new T.CatmullRomCurve3(
        profile.map((row, j) => V(j * 64, row[i], 0)),
        false,
        'catmullrom',
        0.4,
      ),
  );
  const sample = (u, v) => {
    const [y, w, d, z] = curves.map((c) => c.getPoint(v).y);
    const a = (u - 0.5) * pi * 2;
    return V(w * sin(a), y, z + d * cos(a));
  };
  function vertex(u, v, offset) {
    let p = sample(u, v);
    const down = sample(u, Math.min(1, v + 0.001)).sub(sample(u, Math.max(0, v - 0.001)));
    const n = sample(u + 0.001, v)
      .sub(sample(u - 0.001, v))
      .cross(down)
      .normalize();
    p.addScaledVector(n, offset);
    points.push(p.x, p.y, p.z);
    uv.push(u, v);
    normals.push(n.x, n.y, n.z);
  }
  const n = 48;
  for (let j = 0; j <= 26; j++)
    for (let i = 0; i <= n; i++) {
      const k = points.length / 3;
      vertex(i / n, j / 26, 0);
      if (i < n && j < 26) indices.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1);
    }
  for (let j = 0; j < hairs; j++) {
    const u = r(0.019, 0.981),
      v = r(0.066, 0.963),
      k = points.length / 3;
    let side = u - 0.5;
    const dir = face && v > 0.563 ? 1 : -1;
    const width = r(0.0008, 0.0029);
    vertex(u - width, v, -0.32);
    vertex(u + width, v, -0.32);
    vertex(u + r(-0.002, 0.002) + 0.036 * side, v + dir * r(0.013, 0.035), r(0.46, face ? 2.85 : 4.51));
    indices.push(k, k + 1, k + 2);
  }
  const g = (shapes[name] = new T.BufferGeometry());
  for (const [name, list, size] of [
    ['position', points, 3],
    ['normal', normals, 3],
    ['uv', uv, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(list, size));
  g.setIndex(indices);
  coat(name, face);
  add(name, 0, 0, 0, 1, 1, 1, 0xffffff, name, 0, 0, 0, 'fur');
}
export function tabby() {
  const o = point(0, 0.263, 0.055),
    front = point(0, 0.263, 1.055).sub(o);
  const R = new T.Matrix4(),
    turn = new T.Euler(0, 0, 0, 'YXZ');
  canvas(
    'brindle',
    288,
    512,
    (c, w, h) => {
      const r = variation(8123);
      c.fillStyle = '#be8e60';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++) {
        const y = 55 * j;
        c.beginPath();
        for (let i = 0; i <= 40; i++)
          c.lineTo(i * 7.2, y + 7 * cos(i * 0.314) + 3 * sin(i * 1.413) + r(-4, 4));
        for (let i = 40; i >= 0; i--)
          c.lineTo(i * 7.2, y + 15 + 9 * sin(i * 0.314) + 5 * cos(i * 0.628) + r(-4, 4));
        c.fillStyle = j % 4 ? '#3e271b' : '#754932';
        c.fill();
      }
      for (let j = 0; j < 9000; j++) {
        c.fillStyle = r() < 0.5 ? '#ffe7b65a' : '#39241353';
        c.fillRect(r(0, w), r(0, h), r(0.8, 1.7), r(1, 12));
      }
    },
    false,
    86000,
  );
  let attention = 0,
    lids = 1;
  const fur = (x, y, z, w, h, d, tint = bronze, rx = 0, rz = 0, ry = 0) =>
    add('ball', x, y, z, w, h, d, tint, 'white', rx, ry, rz, 'fur');
  group(
    0,
    0,
    0,
    0,
    () => {
      pelt(
        'barnCoat',
        [
          [6, 1, 1, -57],
          [25, 79, 93, -57],
          [95, 94, 136, -40],
          [162, 91, 126, -16],
          [217, 78, 103, 6],
          [261, 68, 71, 41],
          [306, 51, 51, 62],
          [329, 1, 1, 65],
        ],
        4250,
        false,
      );
      for (const s of [-1, 1]) {
        add('ball', s * 59, 110, -66, 106, 173, 125, 0xc5b4a3, 'brindle', 0.44, 0, s * 0.15, 'fur');
        fur(s * 72, 29, -10, 45, 50, 121, cream);
        add('ball', s * 43, 112, 78, 53, 191, 58, 0xfff4df, 'brindle', 0.086, s * 0.37, s * 0.026, 'fur');
        fur(s * 43, 44, 86, 51, 72, 57, cream);
        fur(s * 43, 20, 97, 54, 39, 80, cream);
        for (let i = 0; i < 4; i++) {
          fur(s * 43 + 12 * (i - 1.5), 15, 123 - abs(i - 1.5) * 4, 16, 27, 34, 0xf8e9d7);
        }
      }
      // The head and both eyelids share a frame at the base of the neck.
      // Ease into the glance as the player gets close. Break eye contact
      // when they go behind him, so his neck can only turn to one side.
      animateParts(
        0,
        263,
        55,
        (m, t) => {
          const dx = eye.position.x - o.x,
            dz = eye.position.z - o.z;
          const d = Math.hypot(dx, dz);
          const angle = Math.atan2(dx * front.z - dz * front.x, dx * front.x + dz * front.z);
          const ease = (a) => {
            const x = Math.min(1, Math.max(0, a));
            return x * x * (3 - 2 * x);
          };
          attention =
            ease((2 - d) * 1.6) * ease((0.297 - eye.position.y) * 6) * ease((2.345 - abs(angle)) / 0.75);
          turn.y =
            attention * T.MathUtils.clamp(angle, -1.23, 1.23) +
            (1 - attention) * (0.23 * sin(0.712 * t) + 0.14 * cos(1.381 * t));
          turn.x =
            attention * Math.min(0.916, Math.atan2(o.y + 0.06 - eye.position.y, d)) +
            0.09 +
            0.039 * sin(t * 1.971);
          turn.z = 0.045 * sin(t * 0.673) + attention * 0.088;
          lids = (1 - 0.78 * attention) * Math.pow(0.5 + 0.5 * sin(t * 1.336), 27);
          m.copy(R.makeRotationFromEuler(turn));
        },
        () => {
          pelt(
            'tomFace',
            [
              [258, 3, 5, 91],
              [265, 36, 39, 92],
              [276, 54, 49, 86],
              [297, 70, 60, 84],
              [316, 69, 63, 83],
              [335, 61, 55, 81],
              [354, 49, 41, 76],
              [364, 31, 23, 71],
              [368, 2, 2, 71],
            ],
            4700,
            true,
          );
          shapes.tipped = new T.CylinderGeometry(0.182, 0.5, 1, 24);
          shapes.pinna = new T.CylinderGeometry(0.034, 0.5, 1, 24);
          for (const s of [-1, 1]) {
            const cut = s > 0;
            add(
              cut ? 'tipped' : 'pinna',
              s * 51,
              cut ? 360 : 369,
              76,
              56,
              cut ? 47 : 68,
              41,
              sepia,
              'white',
              -0.25,
              s * 0.4,
              cut ? 0 : -s * 0.245,
              'fur',
            );
            add(
              cut ? 'tipped' : 'pinna',
              s * 52,
              cut ? 360 : 369,
              81,
              42,
              cut ? 46 : 62,
              36,
              0xcf8b7d,
              'white',
              -0.25,
              s * 0.4,
              cut ? 0 : -s * 0.245,
              'fur',
            );
            for (let i = 0; i < 24; i++) {
              let a = 4.12 * i;
              line(
                s * (48 + 12 * cos(a)),
                345 + 9 * sin(a),
                97,
                s * (52 + 16 * cos(a)),
                359 + 15 * sin(a),
                92 + 6 * cos(i),
                0.47,
                cream,
                'twig',
              );
            }
            // Cheeks and the lower jaw. Whiskers sweep back towards the ears.
            fur(15 * s, 288, 142, 39, 30, 28, cream, 0, 0.093 * s);
            for (let i = 0; i < 5; i++) {
              const y = 280 + i * 4;
              fur(s * (19 + (i % 2) * 4), y, 154, 2, 1.6, 2, sepia);
              const q = (j) => [
                s * (20 + (56 + 6 * i) * j),
                y + sin(j * 2.5) * 9 + j * (i * 12 - 31),
                153 + 19 * j - 36 * j * j,
              ];
              for (let k = 0; k < 4; k++)
                line(...q(k / 4), ...q((k + 1) / 4), 0.38 - 0.05 * k, 0xfff2da, 'twig');
            }
            for (let i = 0; i < 3; i++)
              line(26 * s, 335, 133, (44 + i * 9) * s, 379 - i * 6, 142, 0.31, cream, 'twig');
            line(0, 283, 153, 12 * s, 277, 151, 0.89, coal);
          }
          fur(0, 274, 132, 39, 24, 32, cream);
          fur(0, 304, 141, 22, 39, 19, 0xd5a677, -0.33);
          fur(0, 298, 153, 21, 12, 8, 0x7b4133);
          fur(0, 299, 155, 18, 8, 6, 0xcb776a);
          line(0, 297, 156, 0, 283, 153, 0.891, coal);
          for (const s of [-1, 1]) fur(6 * s, 297, 158, 4, 3.5, 2, coal);
        },
        12,
      );
      for (const s of [-1, 1]) {
        const up = new T.Matrix4().makeTranslation(28 * s, 55, 84),
          down = up.clone().invert(),
          squint = new T.Matrix4();
        const blink = (pupil) => (m) =>
          m
            .copy(R)
            .multiply(up)
            .multiply(squint.makeScale(pupil ? 1 + attention * 1.086 : 1, 1 - 0.911 * lids, 1))
            .multiply(down);
        animateParts(
          0,
          263,
          55,
          blink(false),
          () => {
            const oval = (w, h, d, z, c) =>
              add('ball', s * 28, 318, z, w, h, d, c, 'white', 0, s * 0.27, s * 0.18, 'fur');
            oval(34, 25, 16, 137, 0x301e16);
            oval(29, 22, 15, 139, 0xc28f41);
            oval(25, 20, 14, 140.6, 0xffdf77);
            fur(28 * s + 4, 322, 148.5, 3, 2, 1, 0xfafcff);
          },
          12,
        );
        animateParts(
          0,
          263,
          55,
          blink(true),
          () => add('ball', s * 28, 318, 146, 4, 21, 6, 0x241812, 'white', 0, s * 0.18, 0),
          12,
        );
      }
      const trail = [
        [-47, 51, -132],
        [-106, 40, -158],
        [-146, 27, -123],
        [-153, 23, -48],
      ];
      for (let j = 0; j < 3; j++) line(...trail[j], ...trail[j + 1], 22, j === 1 ? sepia : bronze, 'pole');
      animateParts(
        -153,
        23,
        -48,
        (m, t) =>
          m.makeRotationY(
            0.152 * sin(t * 1.61) + (0.271 + 0.165 * attention) * (0.5 + 0.5 * cos(t * 2.43)) ** 7,
          ),
        () => {
          const tail = (t) => [-153 + 67 * t * t, 23 - 5 * t, -48 + t * 164];
          for (let i = 0; i <= 12; i++)
            fur(
              ...tail(i / 12),
              44 - i,
              44 - i,
              53 - i * 0.93,
              i % 4 < 2 ? sepia : bronze,
              0.053,
              0,
              Math.atan(i / 14),
            );
        },
        12,
      );
    },
    0.001,
  );
  solid(0, 0.164, -0.008, 0.178, 0.322, 0.288);
}
