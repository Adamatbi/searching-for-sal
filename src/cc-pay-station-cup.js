// A Village Coffee cup left on top of the parking pay station. Whoever
// bought it set it down to work the keypad, paid for two hours by plate,
// and walked off with the receipt and without the coffee. It is still hot
// enough to steam from the lid. The barista wrote the order on the side,
// as they do: the name and "XL BLK". Hal works nights at the paper upstairs
// at 49 and drinks it that way; nobody on the block will say it is his.
import * as T from 'three';
import { add, group, canvas, animateParts, pi } from './render.js';
import { write } from './handwriting.js';

const { sin, cos } = Math;

function paint() {
  canvas('ccCafeCup', 256, 96, (c, w, h) => {
    c.fillStyle = '#f5f1e8';
    c.fillRect(0, 0, w, h);
    // The cup shape is turned over to widen at the top, so the print is
    // drawn turned over too.
    c.translate(w, h);
    c.rotate(pi);
    // The café's band in its own red and cream.
    c.fillStyle = '#92322a';
    c.fillRect(0, 30, w, 26);
    c.fillStyle = '#f1e2c2';
    c.font = 'italic bold 17px Georgia';
    c.textAlign = 'center';
    c.fillText('Village Coffee Co.', w * 0.25, 49);
    c.fillText('Village Coffee Co.', w * 0.75, 49);
    c.font = '9px Georgia';
    c.fillStyle = '#92322a';
    c.fillText('48 HUDSON ST', w * 0.25, 70);
    c.fillText('48 HUDSON ST', w * 0.75, 70);
    write(c, 'HAL', 104, 24, { who: 'village coffee barista', px: 20, color: '#111', tool: 'marker' });
    write(c, 'XL BLK', 98, 90, { who: 'village coffee barista', px: 15, color: '#111', tool: 'marker' });
  });
}

export function payStationCup() {
  paint();
  // The pay station stands on the west kerb at (1.015, -13.524); its top
  // is at 1.876 m. The cup stands toward the sidewalk edge of it.
  group(1.0, 1.876, -13.6, 0.7, () => {
    // A paper cup, wider at the top, with the café's band round it.
    add('cap', 0, 0.085, 0, 0.088, 0.17, 0.088, 0xffffff, 'ccCafeCup', pi, 0, 0, 'lit');
    // Kraft sleeve and the white lid with its sip hole.
    add('cap', 0, 0.075, 0, 0.083, 0.06, 0.083, 0xb98b57, 'white', pi, 0, 0, 'lit');
    add('pole', 0, 0.176, 0, 0.092, 0.012, 0.092, 0xf0ede6, 'white', 0, 0, 0, 'lit');
    add('pole', 0, 0.186, 0, 0.078, 0.01, 0.078, 0xf0ede6, 'white', 0, 0, 0, 'lit');
    add('box', 0.024, 0.1915, 0, 0.012, 0.002, 0.005, 0x2a2420, 'white', 0, 0, 0, 'lit');
    // Steam: three wisps rising from the sip hole, turning as they go.
    for (let k = 0; k < 3; k++)
      animateParts(
        0.024,
        0.19,
        0,
        (m, t) => {
          const u = (t * 0.35 + k / 3) % 1;
          m.makeTranslation(0.012 * sin(t * 1.7 + k), u * 0.16, 0.01 * cos(t * 1.3 + k));
          const s = (0.4 + u) * (1 - u) * 1.6;
          m.multiply(new T.Matrix4().makeScale(s, s, s));
          return false;
        },
        () => add('ball', 0.024, 0.19, 0, 0.03, 0.05, 0.03, 0xffffff, 'white', 0, 0, 0, 'haze'),
        12,
      );
  });
}
