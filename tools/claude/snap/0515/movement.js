import * as T from 'three';
import { canvas, shapes, group, box, add, pole, line, ring as stockRing, ball, pi, plane } from './render.js';
import { brass, iron, cream } from './block.js';
import { sheet } from './paper.js';
const { sin, cos } = Math;
const ring = (x, y, z, r, w, c, rx, ry) => stockRing(x, y, z, r, w, c, rx, ry, 'metal');
const nickel = 0xc6c1b3,
  gun = 0x413f43,
  ruby = 0x8a233e,
  black = 0x21191c;
const threeScrews = [
  [-10, -15],
  [-18, -4],
  [17, -5],
];
function engine() {
  canvas(
    'damaskeen',
    512,
    512,
    (c, w, h) => {
      c.translate(256, 256);
      c.scale(11.16, 11.16);
      c.fillStyle = '#827768';
      c.beginPath();
      c.arc(0, 0, 22.73, 0, 2 * pi);
      c.fill();
      c.save();
      c.clip();
      c.rotate(-0.32);
      for (let j = -37; j <= 37; j++) {
        const a = j * 1.84;
        const g = c.createLinearGradient(a, 0, a + 1.86, 0);
        g.addColorStop(0, '#a49f92');
        g.addColorStop(0.26, '#f3eada');
        g.addColorStop(0.36, '#ede3cd');
        g.addColorStop(0.76, '#b3aea5');
        g.addColorStop(1, '#d3d1bb');
        c.fillStyle = g;
        c.fillRect(a, -34, 1.94, 68);
      }
      c.restore();
      c.fillStyle = '#21191b';
      c.strokeStyle = '#2a1e1a';
      c.lineWidth = 0.23;
      c.beginPath();
      c.moveTo(-15, -17.01);
      c.bezierCurveTo(-0.06, -9.9, -12.8, -1.7, -7.2, 3.2);
      c.lineTo(-5.4, 9.97);
      c.stroke();
      c.beginPath();
      c.moveTo(10.85, 20);
      c.lineTo(0.31, 9.22);
      c.lineTo(-2.1, 3.31);
      c.stroke();
      c.textAlign = 'center';
      c.font = 'bold 2px Georgia';
      c.fillText('992 B', 3, -17);
      c.rotate(-1.061);
      c.fillText('21 JEWELS', 1.28, -17.533);
      c.font = 'bold 1.31px Courier';
      c.fillText('5 POSITIONS', 1.28, -15.717);
      c.rotate(1.061 + 0.527);
      c.fillText('C 412 373', 11, 12.149);
    },
    false,
    104000,
  );
}
function ratchet(x, z, r, teeth) {
  const name = 'cog' + teeth;
  if (!shapes[name]) {
    const shape = new T.Shape();
    for (let i = 0; i < teeth; i++)
      for (let k = 0; k < 4; k++) {
        const a = ((i + k * 0.25) * 2 * pi) / teeth;
        const size = k === 1 || k === 2 ? 1 : 0.921;
        shape[i === 0 && k === 0 ? 'moveTo' : 'lineTo'](size * cos(a), size * sin(a));
      }
    shape.closePath();
    shapes[name] = new T.ExtrudeGeometry(shape, {
      depth: 1,
      bevelSize: 0.012,
      bevelThickness: 0.074,
      bevelSegments: 1,
    }).rotateX(-pi / 2);
  }
  add(name, x, 0, z, r, 0.486, r, 0xb5b5b4, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 8; k++)
    ring(x, 0.522, z, (0.29 + 0.077 * k) * r, 0.072, k % 2 ? nickel : 0x898075, pi / 2);
  ring(x, 0.479, z, r * 0.911, 0.128, gun, pi / 2);
  screw(x, 0.519, z, r * 0.27, 0.883);
}
function screw(x, y, z, r, a) {
  pole(x, y + 0.127, z, r, 0.283, gun, 'white', 'metal');
  pole(x, y + 0.293, z, r * 0.826, 0.078, nickel, 'white', 'metal');
  box(x, y + 0.342, z, 1.477 * r, 0.044, r * 0.191, black, 'white', a);
}
// Movement, bezel and pendant measured in millimetres. The case back is
// off for cleaning. The small hole near the balance is deliberately empty.
export function openWatch() {
  engine();
  shapes.turnedCase = new T.LatheGeometry(
    [
      [0, 0.136],
      [21, 0.136],
      [23, 0.423],
      [24.78, 0.911],
      [25.944, 2.07],
      [26.011, 2.748],
      [25.923, 3.178],
      [26, 3.521],
      [26.017, 7.051],
      [25.927, 7.428],
      [26.071, 8.221],
      [25.971, 8.761],
      [25.648, 9.236],
      [25.232, 9.68],
      [24.664, 9.982],
      [24.364, 10.012],
      [23.799, 9.903],
      [23.351, 9.65],
      [22.844, 9.187],
      [22.713, 8.411],
      [0, 8.411],
    ].map((p) => new T.Vector2(...p)),
    96,
  );
  add('turnedCase', 0, 0, 0, 1, 1, 1, 0xffcd79, 'white', 0, 0, 0, 'metal');
  ring(0, 9.258, 0, 22.764, 0.372, gun, pi / 2);
  pole(0, 9, 0, 22.757, 0.851, 0x9e9079);
  plane(0, 9.456, 0, 45.665, 45.665, 0xffffff, 'damaskeen', 0, -pi / 2, 0, 'sign');
  group(0, 9.467, 0, 0, () => {
    ratchet(7.241, -7.701, 8.171, 48);
    ratchet(13.262, 3.949, 5.156, 30);
    for (const [x, z] of threeScrews) screw(x, 0.003, z, 1.212, (x * 3.426) % pi);
    for (const [x, z] of [
      [-7, -9],
      [-15, -6],
      [7, 13],
      [-16, 1],
      [-3, 0],
    ]) {
      ring(x, 0.111, z, 1.314, 0.327, brass, pi / 2);
      ball(x, 0.133, z, 1.69, 0.542, 1.69, ruby, 'white', 'metal');
    }
    // Traces of oil in the unbevelled pivot under the barrel bridge.
    pole(3, 0.103, 3.598, 1.334, 0.224, 0x413628);
    ring(3, 0.173, 3.598, 1.414, 0.119, brass, pi / 2);
    pole(3, 0.235, 3.598, 0.501, 0.051, black);
    group(-7.702, 0, 9.201, 0.13, () => {
      pole(0, 0.169, 0, 9.24, 0.357, 0x493e35);
      for (let j = 0; j < 7; j++)
        ring(0, 0.417, 0, 2.777 + 0.706 * j, 0.147, j % 2 ? 0x858787 : 0x405674, pi / 2);
      for (let j = 0; j < 3; j++) {
        const a = (j * pi * 2) / 3;
        box(3.867 * sin(a), 0.743, 3.867 * cos(a), 1, 0.161, 8.21, brass, 'white', a, 0, 0, 'metal');
      }
      ring(0, 0.764, 0, 7.721, 0.451, brass, pi / 2);
      for (let i = 0; i < 14; i++) {
        const a = (i * 2 * pi) / 14;
        ball(8.144 * sin(a), 0.836, 8.144 * cos(a), 0.868, 0.728, 0.824, 0xab7637);
      }
      line(0, 0.997, 0, -2.877, 1.093, 9.714, 0.933, nickel);
      pole(0, 1.059, 0, 1.991, 0.381, nickel, 'white', 'metal');
      ball(0, 1.334, 0, 1.203, 0.614, 1.203, ruby);
    });
  });
  add('pole', 0, 5, -28, 5.319, 6.811, 5.319, brass, 'white', pi / 2, 0, 0, 'metal');
  add('pole', 0, 5, -32, 8.364, 4.941, 8.364, brass, 'white', pi / 2, 0, 0, 'metal');
  for (let i = 0; i < 22; i++) {
    const a = (i * 2 * pi) / 22;
    box(4.177 * sin(a), 5 + 4.177 * cos(a), -32, 0.586, 0.403, 4.841, 0xf0c678, 'white', 0, 0, -a);
  }
  ring(0, 5, -33.535, 8.662, 1.08, brass, pi / 2);
}
export function repairTicket(id, x, z, who, watch, note, angle, warn = false) {
  const name = 'job' + id;
  canvas(
    name,
    562,
    352,
    (c, w, h) => {
      c.fillStyle = warn ? '#edcd99' : '#f6dcac';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#482f1f';
      c.textAlign = 'center';
      c.font = 'bold 27px Georgia';
      c.fillText('BRASS   &   BELL', 319, 47);
      c.strokeStyle = '#874e32';
      c.lineWidth = 3;
      c.strokeRect(64, 63, 473, 111);
      c.font = 'bold 21px Courier';
      c.fillText('No. ' + id, 135, 104);
      c.font = 'bold italic 33px Georgia';
      c.fillStyle = '#133258';
      c.fillText(who, 352, 103, 318);
      c.font = 'italic 29px Georgia';
      c.fillText(watch, 300, 148, 435);
      c.fillStyle = warn ? '#b71712' : '#133258';
      c.font = 'bold italic 34px Georgia';
      note.split('|').forEach((t, i) => c.fillText(t, 299, 233 + 44 * i, 435));
      if (warn) {
        c.strokeStyle = c.fillStyle;
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(305, 249, 223, 54, -0.057, 0, 2.12 * pi);
        c.stroke();
      }
      c.font = '18px Courier';
      c.fillText('51 HUDSON ST.      NEW YORK CITY', 313, 327);
    },
    false,
    123000,
  );
  group(x, 0, z, angle, () => {
    sheet(0, 0, 0, 0.151, 0.0945, name, 0, 0.00266);
    ring(-0.066, 0.00052, 0, 0.00321, 0.000681, brass, pi / 2);
    pole(-0.066, 0.00043, 0, 0.00256, 0.00059, 0x422a1f);
    for (let s of [-1, 1]) {
      const pt = (t) => [
        -0.066 - 0.052 * sin(t * pi * 0.79),
        0.000983 + 0.00174 * sin(pi * t),
        s * 0.012 * t - 0.016 * t * t,
      ];
      for (let i = 0; i < 14; i++) line(...pt(i / 14), ...pt((i + 1) / 14), 0.00047, cream, 'twig');
    }
    ball(-0.066, 0.00127, 0, 0.0023, 0.0028, 0.00231, cream);
  });
}
