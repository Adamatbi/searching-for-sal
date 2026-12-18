// Vera's ship's bell, on the stair bulkhead on the roof of 47, beside the
// door. Vera worked the Staten Island boats for most of her life and
// collects charts for the sake of one good look at the Kill Van Kull
// (docs/people/vera.md); when the old boat she trained on went for scrap
// she came home with its bell. It hangs on a bracket on the brick with a
// plaited lanyard. Press F to strike it: it gives the time the way a ship
// does, in bells, pairs and a single, for the half hours of the watch.
import { add, ball, line, ring, plane, group, canvas, animateParts, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { timeOfDay } from './time.js';

const brass = 0xc9a24e,
  cord = 0xf0e4c6;

function paint() {
  canvas('ccVeraPlate', 160, 64, (c, w, h) => {
    c.fillStyle = '#b9934a';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7d5f2a';
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#4a3814';
    c.textAlign = 'center';
    c.font = 'bold 19px Georgia, serif';
    c.fillText('KILL VAN KULL', w / 2, 30);
    c.font = '14px Georgia, serif';
    c.fillText('ST. GEORGE  1937', w / 2, 50);
  });
  canvas('ccVeraTag', 96, 56, (c, w, h) => {
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, w, h);
    write(c, 'strike the hour\nif passing  V.', 6, 22, { who: 'vera', px: 14, color: '#1d2a4a', leading: 17 });
  });
}

// Ship's time: the bells struck for the half hour of the watch, with the
// two dog watches between four and eight in the evening.
function bells(seconds) {
  const half = Math.floor(seconds / 1800);
  if (half >= 37 && half <= 39) return half - 36;
  return ((half - 1 + 48) % 8) + 1;
}

export function shipsBell() {
  paint();
  // The bulkhead's west face is at x 23.224; its door opens between z
  // 2.76 and 4.00 and the open leaf lies back against the wall from z
  // 1.67 to 2.78. The bell is on the clear brick north of it, at z 1.15.
  // Local +z comes out of the wall toward the street.
  group(23.224, 15.25, 1.15, -pi / 2, () => {
    // Wall plate and arm.
    add('box', 0, 0.03, 0.006, 0.07, 0.16, 0.012, 0x2e2b28, 'white', 0, 0, 0, 'metal');
    line(0, 0.08, 0.01, 0, 0.08, 0.17, 0.011, 0x2e2b28, 'pole', 'white', 'metal');
    line(0, -0.03, 0.01, 0, 0.08, 0.1, 0.008, 0x2e2b28, 'pole', 'white', 'metal');
    plane(0, -0.11, 0.003, 0.1, 0.04, 0xffffff, 'ccVeraPlate', 0, 0, 0, 'label');
    let now = 0,
      struck = -1,
      ring0 = 0;
    // The bell swings a little on its pin when struck; the clapper more.
    const swing = (amount) => (m, t) => {
      now = t;
      if (ring0 < 0) {
        ring0 = t;
      }
      const a = ring0 > 0 ? t - ring0 : 99;
      const n = struck,
        len = n * 0.9;
      const live = a < len ? Math.abs(Math.sin(a * pi * 1.1)) : 0;
      const fade = Math.max(0, 1 - Math.max(0, a - len) / 2);
      m.makeRotationX(amount * live * fade);
      return false;
    };
    animateParts(0, 0.08, 0.16, swing(0.12), () => {
      // Crown, shoulder, waist and lip.
      ball(0, 0.06, 0.16, 0.03, 0.03, 0.03, brass, 'white', 'metal');
      ball(0, 0.035, 0.16, 0.11, 0.07, 0.11, brass, 'white', 'metal');
      add('cap', 0, -0.03, 0.16, 0.15, 0.13, 0.15, brass, 'white', 0, 0, 0, 'metal');
      ring(0, -0.093, 0.16, 0.074, 0.006, brass, pi / 2, 0, 'metal');
    });
    animateParts(0, 0.0, 0.16, swing(0.5), () => {
      line(0, 0.0, 0.16, 0, -0.08, 0.16, 0.005, 0x5a4a2a, 'pole', 'white', 'metal');
      ball(0, -0.085, 0.16, 0.022, 0.022, 0.022, 0x8a7030, 'white', 'metal');
      // The bell rope: a short plaited lanyard and a Turk's head knot.
      line(0, -0.09, 0.16, 0, -0.27, 0.165, 0.006, cord, 'pole', 'white', 'lit');
      for (const y of [-0.13, -0.17, -0.21, -0.25]) ball(0, y, 0.162, 0.013, 0.011, 0.013, cord, 'white', 'lit');
      ball(0, -0.28, 0.165, 0.022, 0.026, 0.022, cord, 'white', 'lit');
      line(0, -0.29, 0.165, 0, -0.34, 0.168, 0.004, cord, 'pole', 'white', 'lit');
    });
    // Her tag tied to the bracket.
    plane(0.055, 0.02, 0.018, 0.05, 0.03, 0xffffff, 'ccVeraTag', 0, 0, -0.12, 'label');
    let rung = 0;
    touch(0, -0.05, 0.16, 0.12, 1.4, 'Strike the ship’s bell', (audio, notify) => {
      const n = bells(timeOfDay + now);
      struck = n;
      ring0 = -1;
      // Pairs close together, a breath between pairs.
      const notes = [];
      for (let k = 0; k < n; k++) notes.push([86, k % 2 === 0 && k < n - 1 ? 0.45 : 1.25]);
      audio?.toy?.('comb', notes, 1);
      const words = ['One bell', 'Two bells', 'Three bells', 'Four bells', 'Five bells', 'Six bells', 'Seven bells', 'Eight bells'][n - 1];
      notify?.(`${words}. Vera kept the bell when the boat she trained on went for scrap.`);
      if (!rung++)
        worked.listen?.('egg', {
          id: 'cc-ships-bell',
          name: 'Ship’s time',
          line: 'Struck the hour in bells on Vera’s ship’s bell, on the roof of 47.',
        });
    });
  });
}
