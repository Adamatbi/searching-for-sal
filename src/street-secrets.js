import { hand } from './handwriting.js';
import { filmPath, filmArch } from './perches.js';
import { point } from './render.js';
import { delivery, letters } from './market-day.js';
import { nextTo } from './curb.js';
// Distances are in metres.
import * as T from 'three';
import { add, box, ball, plane, ring, pole, line, group, pi, canvas, shapes, solid } from './render.js';
import { brass, cream, iron } from './block.js';

const white = 0xffefd9;
const tau = 2 * pi;
const wire = (a, b, r, c) => line(...a, ...b, r, c, 'rod');
function writing(id, rows, background, ink, face = 'Georgia') {
  canvas(id, 384, Math.round((384 * rows.length) / 4), (c, w, h) => {
    c.fillStyle = background;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.font = face === 'hand' ? hand('camera assistant', 54, 'felt') : 'bold 54px ' + face;
    c.textAlign = 'center';
    c.fillStyle = ink;
    rows.forEach((str, i) => c.fillText(str, w / 2, 96 * i + 66, w - 30));
  });
}
// A torn string where the passenger stepped out. Only one end of the
// clasp is here. The monogram matches the order slip in Mina's work room.
function pearls() {
  const thread = (t) => [Math.sin(4.3 * t) * 0.039, 0.004, 0.11 * t - 0.048];
  let p = thread(0);
  for (let i = 0; i < 28; i++) {
    const r = 0.0027 + 0.0016 * Math.sin((pi * i) / 30);
    const next = thread((i + 1) / 27);
    wire(p, next, 0.00027, cream);
    if (i % 2 === 0) ball(...p, 2 * r, 2 * r, 2 * r, i === 4 ? brass : 0xffedcf, 'white', 'metal');
    p = next;
  }
  ring(0, 0.004, -0.053, 0.003, 0.00065, brass, pi / 2);
  box(0.0004, 0.002, -0.059, 0.005, 0.003, 0.007, brass);
  for (let i = 0; i < 15; i++) {
    const t = 2.4 * i;
    const w = 0.0051 + 0.002 * (1 + 0.5 * Math.cos(i));
    ball(
      0.09 * Math.cos(t) + 0.0009 * i * i,
      w / 2,
      0.075 * Math.sin(t) + 0.03,
      w,
      w,
      w,
      0xffedd7,
      'white',
      'metal',
    );
  }
  writing('monogram', ['D  ·  N'], '#cc9844', '#412919');
  plane(0, 0.00352, -0.059, 0.004, 0.002, cream, 'monogram', pi / 2, -pi / 2);
}

// An offcut of the location unit's 16 mm workprint has unwound under
// the car. Seen at eight millimetres the exposures show a second hand
// reaching back through a cab window to return a missing glove.
function offcut() {
  const reel = 0.056;
  solid(0, 0.01, 0, reel * 2, 0.02, reel * 2);
  add('hub', 0, 0.0095, 0, 0.112, 0.019, 0.112, 0x7c827d, 'white', 0, 0, 0, 'metal');
  for (const t of [0.027, 0.048, 0.055]) ring(0, 0.019, 0, t, 0.00079, 0x9d9d9d, pi / 2);
  add('hub', 0, 0.0203, 0, 0.101, 0.0011, 0.101, 0x443121);
  for (let i = 0; i < 18; i++)
    ring(0, 0.0208, 0, 0.05 - i * 0.0015, 0.00032, i % 4 ? 0x301e18 : 0x7e522d, pi / 2);
  pole(0, 0.021, 0, 0.018, 0.001, cream);
  const tape = () => writing('negative', ['NIGHT FARE', 'B 37 / 6'], '#d8ad56', '#413022', 'hand');
  tape();
  plane(0, 0.0216, 0, 0.027, 0.014, white, 'negative', 0.27, -pi / 2);
  const count = 21;
  canvas(
    'rushes',
    count * 65,
    136,
    (c, w, h) => {
      c.fillStyle = '#7f4b30';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < count; j++) {
        c.save();
        c.translate(j * 65, 0);
        for (const y of [9, 127]) c.clearRect(-5, y - 5, 10, 10);
        c.fillStyle = '#281918';
        c.fillRect(1, 17, 63, 102);
        c.translate(32, 68);
        c.rotate(pi / 2);
        c.fillStyle = '#c38433';
        c.fillRect(-47, -29, 94, 58);
        c.fillStyle = '#472e2a';
        c.fillRect(-46, -28, 69, 36);
        c.fillStyle = '#d7c4a1';
        c.fillRect(-44, -28, 64, 31);
        c.fillStyle = '#412e25';
        c.beginPath();
        c.arc(-32, -12, 8, 0, tau);
        c.fill();
        c.fillRect(-40, -8, 15, 12);
        c.fillRect(-41, -20, 25, 2);
        const u = -9 + Math.min(j, 13) * 2.28,
          v = 43 - 1.81 * Math.min(j, 13);
        c.lineCap = 'round';
        c.lineWidth = 6;
        c.strokeStyle = '#4f3936';
        c.beginPath();
        c.moveTo(-34, 0);
        c.lineTo(u, -10);
        c.stroke();
        c.beginPath();
        c.moveTo(46, 18);
        c.lineTo(v, -8);
        c.stroke();
        c.fillStyle = '#933221';
        c.fillRect(j < 13 ? u : v, -10, 7, 15);
        c.fillStyle = '#453333';
        for (let i = 0; i < 11; i++) c.fillRect(-47 + i * 9, 15, 4, 4);
        c.restore();
      }
    },
    false,
    1365 * 136,
  );
  const geometry = (shapes.cutting = new T.PlaneGeometry(1, 1, count * 2, 1));
  const pos = geometry.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const t = pos.getX(k) + 0.5;
    pos.setXYZ(k, 0.046 + t * 0.153, filmArch(t), 0.017 + pos.getY(k) * 0.016 - 0.015 * Math.sin(5 * t));
  }
  geometry.computeVertexNormals();
  filmPath(point(0, 0, 0), point(1, 0, 0));
  add('cutting', 0, 0, 0, 1, 1, 1, 0xffffff, 'rushes', 0, 0, 0, 'label');
}
export function secrets() {
  shapes.seed = new T.SphereGeometry(0.5, 7, 5);
  group(0.745, 0, 10.768, 0.018, delivery);
  const [x, z] = nextTo('cherry', -0.376, 0.551);
  group(x, -0.11994, z, -0.55, pearls);
  const [u, v] = nextTo('unit', -0.074, 0.434);
  group(u, -0.11989, v, pi - 0.24, offcut);
  letters();
}
