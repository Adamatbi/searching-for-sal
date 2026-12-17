// A tiny circular die serves both the phone and the newsstand tray.
// Cut the reeds into the edge, so the profile holds up on a low approach.
import * as T from 'three';
import { shapes, canvas, add, ring, group, pi } from './render.js';
function emboss(c, p) {
  for (const [x, y, ink] of [
    [1, 2, '#4c4136'],
    [-1, -2, '#fff4cd'],
    [0, 0, '#bfb5a0'],
  ]) {
    c.save();
    c.translate(x, y);
    c.fillStyle = ink;
    c.fill(p);
    c.restore();
  }
}
function press(c, side) {
  c.translate(160, 160);
  const field = c.createLinearGradient(-92, -102, 111, 93);
  field.addColorStop(0, '#928e81');
  field.addColorStop(0.34, '#ebdfc6');
  field.addColorStop(0.73, '#c4b9a0');
  field.addColorStop(1, '#7c746b');
  c.fillStyle = field;
  c.fillRect(-160, -160, 320, 320);
  c.textAlign = 'center';
  c.font = 'bold 24px Times';
  function mark(s, x, y) {
    c.fillStyle = '#fff4c8';
    c.fillText(s, x - 1, y - 1);
    c.fillStyle = '#564b42';
    c.fillText(s, x + 1, y + 1);
  }
  function arc(s, y, r, d) {
    c.save();
    c.rotate((-d * (s.length - 1)) / 2);
    for (let l of s) {
      mark(l, 0, y * r);
      c.rotate(d);
    }
    c.restore();
  }
  if (!side) {
    arc('LIBERTY', -1, 115, 0.22);
    const head = new Path2D(
      'M-77 39 L-80 28 -76 24 -79 19 -76 14 -88 11 -89 7 -78 -3 -67 -23 Q-73 -46 -57 -70 Q-23 -115 34 -94 Q70 -94 85 -49 Q97 -8 69 19 Q41 52 59 78 L76 89 Q57 96 16 96 L-10 84 -64 92 Q-34 73 -32 62 L-35 53 Q-86 64 -77 39',
    );
    emboss(c, head);
    c.strokeStyle = '#766d5f';
    c.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      c.beginPath();
      c.moveTo(-51 + 7 * i, -47 - 34 * Math.sin(i * 0.25));
      c.quadraticCurveTo(-21 + 6 * i, -60, 12 + 4 * i, -19 + i * 2.4);
      c.stroke();
    }
    c.stroke(
      new Path2D(
        'M-63 -26 Q-44 -33 -32 -24 M-55 -18 L-35 -21 M-81 28L-61 26 M7 -9Q31 -39 33 1Q22 31 4 21M17 -8Q26 -18 19 6L10 9M-37 48Q-5 58 12 36M-77 3L-60 7',
      ),
    );
    c.font = 'bold 19px Times';
    mark('1986', 74, 70);
    c.font = '15px Times';
    mark('IN GOD', -86, 65);
    mark('WE TRUST', -76, 81);
  } else if (side === 1) {
    c.font = 'bold 19px Times';
    arc('UNITED STATES OF AMERICA', -1, 118, 0.119);
    c.font = 'bold 26px Times';
    arc('ONE DIME', 1, 133, -0.169);
    emboss(
      c,
      new Path2D(
        'M-9 85L-14 -14L-29 -31 L31 -31L13 -14L9 85ZM-20 -42 Q-32 -53 -17 -69L-12 -54 Q-13 -75 2 -88Q-4 -67 17 -54L22 -65 Q35 -42 20 -42Z',
      ),
    );
    for (let s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.strokeStyle = '#675842';
      c.lineWidth = 4;
      c.stroke(new Path2D('M39 90Q54 17 76 -67'));
      for (let j = 0; j < 12; j++) {
        const x = 46 + 2.8 * j,
          y = 61 - j * 11;
        c.save();
        c.translate(x, y);
        c.rotate(j % 2 ? 0.877 : -0.83);
        c.beginPath();
        c.ellipse(0, -16, 6, 21, 0, 0, pi * 2);
        c.fillStyle = '#aca38d';
        c.fill();
        c.stroke();
        c.restore();
      }
      c.restore();
    }
    c.font = 'bold 13px Times';
    mark('E  PLURIBUS   UNUM', 0, 31);
  } else {
    c.font = 'bold 17px Times';
    arc('E PLURIBUS UNUM', -1, 118, 0.146);
    for (let s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.lineWidth = 2;
      c.strokeStyle = '#715541';
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.moveTo(66 + i * 1.5, 109 - i * 4);
        c.quadraticCurveTo(146 - i * 2, -6, 85 + i * 1.2, -94);
        c.stroke();
      }
      c.restore();
    }
    c.font = 'bold 54px Times';
    mark('ONE', 0, -27);
    mark('CENT', 0, 21);
    c.font = 'bold 17px Times';
    mark('UNITED STATES', 0, 55);
    mark('OF AMERICA', 0, 76);
  }
}
function dies() {
  if (shapes.minted) return;
  const g = (shapes.minted = new T.CylinderGeometry(0.5, 0.5, 1, 354, 1, true));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = (i % 355) % 3 === 0 ? 0.981 : 1;
    p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
  }
  g.computeVertexNormals();
  shapes.faceDie = new T.CircleGeometry(0.484, 56);
  for (let j = 0; j < 3; j++) canvas('die' + j, 320, 320, (c) => press(c, j));
}
export function change(x, y, z, side, angle) {
  dies();
  const cent = side === 2,
    metal = cent ? 0xb36232 : 0xe6e7e4;
  const h = cent ? 0.00152 : 0.00135;
  const d = cent ? 0.01905 : 0.01791;
  group(x, y, z, angle, () => {
    add(cent ? 'hub' : 'minted', 0, h / 2, 0, d, h, d, metal, 'white', 0, 0, 0, 'alloy');
    add('faceDie', 0, h + 0.000012, 0, d, d, d, metal, 'die' + side, -pi / 2, 0, 0, 'metal');
    if (!cent)
      add('faceDie', 0, 0.000018, 0, d, d, d, metal, 'die' + (side === 0 ? 1 : 0), pi / 2, 0, 0, 'metal');
    ring(0, h, 0, 0.484 * d, 0.014 * d, metal, pi / 2, 0, 'alloy');
  });
}
