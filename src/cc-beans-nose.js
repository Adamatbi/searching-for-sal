// Beans, Ken's dachshund, waits by 44's street door while Ken finds his
// keys, and while he waits he stands up with his front paws on the sill of
// the shop window next to it and looks in. The glass there carries the
// proof: low on the pane, just above the sill, a crowd of little nose
// prints, some sharp, most smeared sideways where he turned his head, and
// two faint paw scuffs at the bottom. Nobody has cleaned below knee height
// in a long while.
import { plane, canvas, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function beansNose() {
  // 256 px across 0.4 m: about 1.6 mm a pixel.
  canvas('ccBeansNose', 256, 192, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = seeded(2207);
    // One nose: two nostril commas inside a soft greasy oval.
    const nose = (x, y, s, a, smear) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      const g = c.createRadialGradient(0, 0, 1, 0, 0, s * 1.6);
      g.addColorStop(0, `rgba(235,238,240,${0.55 * smear})`);
      g.addColorStop(1, 'rgba(235,238,240,0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, 0, s * 1.7, s * 1.25, 0, 0, 2 * pi);
      c.fill();
      // The sideways drag.
      c.fillStyle = `rgba(230,234,236,${0.2 * smear})`;
      c.beginPath();
      c.ellipse(s * 1.6, s * 0.2, s * 2.2, s * 0.7, 0.08, 0, 2 * pi);
      c.fill();
      // The nostrils.
      c.fillStyle = `rgba(250,252,252,${0.6 * smear})`;
      for (const k of [-1, 1]) {
        c.beginPath();
        c.ellipse(k * s * 0.42, s * 0.12, s * 0.28, s * 0.36, k * 0.5, 0, 2 * pi);
        c.fill();
      }
      c.restore();
    };
    // Most of them bunched where his nose lands, at about 0.7 m.
    for (let k = 0; k < 30; k++) {
      const x = 120 + (r() - 0.5) * 120,
        y = 70 + (r() - 0.5) * 60 + Math.abs(x - 120) * 0.15;
      nose(x, y, 5 + r() * 1.5, (r() - 0.5) * 0.8, 0.5 + r() * 0.6);
    }
    // One clean, fresh one from this afternoon.
    nose(132, 64, 6, 0.12, 1.5);
    // Paw scuffs low down, by the sill.
    c.strokeStyle = 'rgba(228,232,234,0.1)';
    c.lineCap = 'round';
    for (const x0 of [86, 168]) {
      c.lineWidth = 5;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x0 + k * 7, 150 + r() * 6);
        c.lineTo(x0 + k * 7 + (r() - 0.5) * 8, 186);
        c.stroke();
      }
    }
  });
  // 44's shop window glass is at x -4 from about y 0.6; the street door is
  // just south of z 15.3. The plane sits a hair outside the pane.
  plane(-3.996, 0.795, 14.92, 0.4, 0.3, 0xffffff, 'ccBeansNose', pi / 2, 0, 0, 'scar');
  let found = 0;
  touch(-3.9, 0.72, 14.92, 0.22, 1.2, 'Nose prints', (audio, notify) => {
    notify?.('Nose prints all over the bottom of the glass, at the height of a very short dog.');
    if (!found++)
      worked.listen?.('egg', {
        id: 'cc-beans-nose',
        name: 'Low down',
        line: 'Found the nose prints Beans leaves on the window at 44.',
      });
  });
}
