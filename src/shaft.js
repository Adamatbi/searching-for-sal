import { hand } from './handwriting.js';
import * as T from 'three';
import { canvas, group, pi, add, box, ball, ring, line, plane, pole, shapes, solid } from './render.js';
import { brass, cream, iron, label } from './block.js';
import { sheet } from './paper.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';

export function figLetter() {
  const r = variation(19432);
  canvas(
    'aerogram',
    752,
    504,
    (c, w, h) => {
      c.fillStyle = '#ccbc9b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#d7cdb0';
      c.fillRect(5, 5, w - 10, h - 10);
      // Where it folded over on itself, the paper kept its old colour.
      const wash = c.createLinearGradient(0, 0, 0, h);
      for (let [f, color] of [
        [0, '#98744f6d'],
        [0.305, '#c89d672c'],
        [0.333, '#76573557'],
        [0.34, '#f9ebc53c'],
        [0.36, '#9ac4ca57'],
        [0.64, '#98bcbe57'],
        [0.66, '#78533167'],
        [0.675, '#fff2c96b'],
        [1, '#84522b59'],
      ])
        wash.addColorStop(f, color);
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      c.save();
      c.beginPath();
      c.rect(4, 4, w - 8, h - 8);
      c.clip();
      for (let j = -1; j < 26; j++) {
        c.fillStyle = j % 2 ? '#45546a' : '#a84f41';
        for (let s of [-1, 1]) {
          c.beginPath();
          const z = h / 2 + s * (h / 2 - 3);
          c.moveTo(j * 32, z);
          c.lineTo(j * 32 + 17, z);
          c.lineTo(j * 32 + 27, z - s * 11);
          c.lineTo(j * 32 + 10, z - s * 11);
          c.fill();
          const x = w / 2 + s * (w / 2 - 3);
          c.beginPath();
          c.moveTo(x, j * 34);
          c.lineTo(x, j * 34 + 17);
          c.lineTo(x - s * 10, j * 34 + 25);
          c.lineTo(x - s * 10, j * 34 + 7);
          c.fill();
        }
      }
      c.restore();
      c.fillStyle = '#534633';
      c.font = 'bold 16px Courier';
      c.fillText('A E R O G R A M M E    •    P A R   A V I O N', 32, 44);
      c.fillStyle = '#3b4559';
      c.font = hand('aerogramme from naples 1971', 35);
      c.fillText('18 April 1971', 480, 88);
      const scrawl = (str, x, y, size, len) => {
        c.save();
        c.translate(x, y);
        c.fillStyle = '#323a51';
        c.rotate(-0.033);
        c.font = hand('aerogramme from naples 1971', size);
        c.fillText(str, 0, 0, len);
        c.restore();
      };
      scrawl('Luigi — the figs took!', 59, 150, 59, 627);
      scrawl('Both cuttings. I have them in', 58, 234, 47, 614);
      scrawl('the blue pot near the stove.', 81, 298, 48, 609);
      scrawl('Save two slips for me.', 64, 378, 46, 586);
      scrawl('Love, Ida', 431, 450, 53, 261);
      c.strokeStyle = '#7c502e40';
      c.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(100, 466, 114 + i * 6, 62 + i * 6, 0.29, 0, 2 * pi);
        c.stroke();
      }
      for (let k = 0; k < 4000; k++) {
        c.fillStyle = k % 2 ? '#ffe29859' : '#3b1e182d';
        c.fillRect(w * r(), h * r(), r() * 2, r() * 2);
      }
    },
    false,
    204000,
  );
  group(0.343, 0, -2.196, 0.31, () => {
    sheet(0, 0, 0, 0.229, 0.153, 'aerogram', 0, 0.0174);
    ring(-0.087, 0.002, -0.081, 0.0097, 0.00152, brass, pi / 2);
    ball(-0.079, 0.0027, -0.078, 0.005, 0.005, 0.005, 0xded4c5);
  });
}

function press() {
  const side = new T.Shape();
  side.moveTo(-65, 13);
  side.lineTo(-65, 54);
  side.quadraticCurveTo(-65, 66, -53, 66);
  side.lineTo(34, 66);
  side.quadraticCurveTo(50, 65, 56, 48);
  side.lineTo(64, 29);
  side.lineTo(66, 13);
  side.lineTo(57, 13);
  side.absarc(42, 13, 15, 0, pi, false);
  side.lineTo(-26, 13);
  side.absarc(-41, 13, 15, 0, pi, false);
  side.closePath();
  const cab = new T.Path();
  cab.moveTo(14, 39);
  cab.lineTo(14, 56);
  cab.quadraticCurveTo(14, 59, 17, 59);
  cab.lineTo(30, 59);
  cab.lineTo(30, 39);
  cab.closePath();
  side.holes.push(cab);
  const vent = new T.Path();
  vent.moveTo(36, 39);
  vent.lineTo(36, 58);
  vent.quadraticCurveTo(45, 58, 52, 39);
  vent.closePath();
  side.holes.push(vent);
  shapes.tinVan = new T.ExtrudeGeometry(side, {
    depth: 0.67,
    curveSegments: 10,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.54,
    bevelSegments: 2,
  });
}
function rotaryKey() {
  line(0, 0, 0, 18, 0, 0, 1.39, brass);
  for (let s of [-1, 1]) {
    ring(23, 0, 5 * s, 4.45, 1.12, brass, pi / 2);
    line(16, 0, 0, 19, 0, 5 * s, 0.94, brass);
  }
}
// A wind-up milk van, made from two pressed sides and one rolled back.
// Dimensions below are millimetres. The rear door still opens.
export function tinVan() {
  press();
  const ivory = 0xffda8c,
    red = 0xb64427,
    steel = 0xaaa088,
    rust = 0x854526;
  const r = variation(14351);
  group(-0.336, 0, -1.624, -0.372, () => {
    group(
      0,
      0,
      0,
      0,
      () => {
        for (let s of [-1, 1]) {
          add('tinVan', 0, 0, s * 25.5, 1, 1, 1, ivory, 'white', 0, 0, 0, 'metal');
          group(0, 0, s * 26.035, s === 1 ? 0 : pi, () => {
            const words = label('lutzmilk', 'LUTZ’S   DAIRY', '#efce80', '#a3281e', 'Arial', 5);
            plane(-24 * s, 49, 0.71, 67, 14, 0xffffff, words, 0, 0, 0, 'sign');
            plane(
              -6 * s,
              25,
              0.72,
              28,
              16,
              0xffffff,
              label('lutzmilk2', 'MILK|BUTTER|CREAM', '#efce80', '#1e241b', 'Arial', 1.75),
              0,
              0,
              0,
              'sign',
            );
            plane(
              21 * s,
              29,
              0.72,
              12,
              11,
              0xffffff,
              label('lutzmilk3', '46', '#f3e0ac', '#9f2f19', 'Georgia', 1.03),
              0,
              0,
              0,
              'sign',
            );
            for (let t of [33.6, 35.92])
              box(-3 * s, t, 0.27, 119, t > 35 ? 1.37 : 0.61, 0.45, t > 35 ? red : steel);
            for (let x of [10, 33]) box(x * s, 37, 0.47, 0.59, 46, 0.69, rust);
            for (let x of [-55, 3, 26]) {
              box(x * s, 62, 0.05, 7, 1.4, 1.45, 0x523d2c);
              box(x * s, 61, 0.81, 4.9, 3, 0.29, steel);
              for (let j = 0; j < 9; j++)
                ball(
                  x * s + r(-4, 4),
                  r(59, 63),
                  1.09,
                  r(0.32, 1.59),
                  r(0.22, 1.337),
                  0.33,
                  j % 4 ? rust : 0x625249,
                );
            }
            for (let k = 0; k < 52; k++) {
              const x = r(-63, 59),
                y = r(36, 59);
              if (x > 13) continue;
              ball(x, y, 1.03, r(0.161, 1.188), r(0.126, 0.786), 0.17, k % 3 ? ivory : rust);
            }
          });
          line(-59, 66, s * 23, 33, 66, s * 23, 0.68, rust);
          for (let x of [-41, 42]) {
            const z = 22.75 * s;
            add('pole', x, 13, z, 26, 10.1, 26, 0x28211e, 'stone', pi / 2);
            ring(x, 13, 27.6 * s, 10.041, 1.637, 0x211d19);
            add('pole', x, 13, 28.052 * s, 12.584, 1.381, 12.584, rust, 'white', pi / 2);
            ball(x, 13, 28.16 * s, 10, 10, 4, steel, 'white', 'metal');
            ring(x, 13, 29.698 * s, 1.713, 0.413, iron);
          }
          ball(63.671, 25, 15 * s, 3, 7.811, 8, 0xffdda3, 'white', 'metal');
          ring(64.431, 25, 15 * s, 4.144, 0.758, steel, 0, pi / 2);
        }
        for (let x of [-41, 42]) line(x, 13, -26, x, 13, 26, 1.696, iron);
        eased(-10, 63.641, 0, 95, 5, 51.4, ivory, 0, 0, 0, 'metal');
        box(48.2, 46.4, 0, 2, 32.93, 49.264, 0x384248, 'white', 0, 0, 0.498);
        for (let s of [-1, 0, 1]) line(39.3, 63, s * 24.137, 57.819, 33, s * 24.137, 1.527, ivory);
        eased(58.63, 23, 0, 10.592, 19.342, 51, ivory, 0, 0, 0.196, 'metal');
        for (let j = 0; j < 9; j++) box(64.49, 21, 2.13 * (j - 4), 1.417, 11.659, 1.065, iron);
        for (let s of [-1, 1]) eased(s * 64, 12.88, 0, 5.6, 5.2, 57.541, steel, 0, 0, 0, 'metal');
        solid(0, 36, 0, 125, 52, 49);
        box(-1, 16.213, 0, 126, 4.57, 47, iron);
        for (let s of [-1, 1])
          group(-64, 37.5, 23.319 * s, s > 0 ? -1.276 : 0.512, () => {
            box(0, 0, -11 * s, 1.437, 45.716, 22.973, ivory);
            for (let v of [-16, 16]) box(-0.541, v, -11 * s, 1.171, 1, 21.573, red);
            pole(0, 0, 0, 0.98, 45.263, rust);
            ball(-1.433, -1, -18 * s, 2, 2.4, 2.47, steel);
          });
        // A spare crate of bottles is just visible through the door.
        for (let k = -2; k <= 2; k++) {
          pole(-55, 27, 8 * k, 3.199, 15.317, cream);
          pole(-55, 36.038, 8 * k, 1.627, 5.041, cream);
          pole(-55, 38.811, 8 * k, 2, 0.797, red);
        }
        box(-59, 24, 0, 1.875, 10, 43.742, 0x9b5c33, 'wood');
        line(-65, 21, 0, -65, 52, 0, 0.86, iron);
        ring(-11, 25, 26.756, 3.73, 0.71, rust);
        add('pole', -11, 25, 26.794, 6.793, 0.945, 6.793, iron, 'white', pi / 2);
        group(-11, 25, 27, -pi / 2, rotaryKey);
      },
      0.001,
    );
    ball(0.147, 0.009, 0.053, 0.018, 0.018, 0.018, 0x338798, 'white', 'metal');
    for (let j = 0; j < 8; j++)
      line(-0.086 + j * 0.009, 0.005, -0.034, -0.073 + j * 0.006, 0.002, -0.089, 0.002, cream, 'twig');
  });
}
