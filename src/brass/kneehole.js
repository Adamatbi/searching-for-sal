// Under the watchmaker's bench at Brass & Bell, at cat height: the
// underside of the top, where each watchmaker who had the bench wrote his
// name and the year in pencil, as the trade does; the yard cat's basket;
// a dropped balance staff the broom never found.
import { box, ball, pole, line, ring, plane, canvas, pi } from '../render.js';
import { hand } from '../handwriting.js';

const hands = [
  ['imre lantos', 'This bench made for I. Lantos by Wm. Haas, Greenwich St. — 1904', -6],
  ['j auerbach', 'J. Auerbach — from Jan. 1931 — top planed', 4],
  ['m kessler', 'M. Kessler 1971 — new drawer runners', -3],
  ['brass and bell bench', 'top re-leathered Mar 2009 · runners again 2019', 2],
];
export function kneehole() {
  canvas(
    'bbUnderBench',
    640,
    240,
    (c, w, h) => {
      c.fillStyle = '#8a6a48';
      c.fillRect(0, 0, w, h);
      // Saw marks and the grain of the unfinished underside.
      c.strokeStyle = '#6e5236';
      for (let k = 0; k < 40; k++) {
        c.lineWidth = 0.6 + (k % 3) * 0.4;
        c.beginPath();
        c.moveTo(0, 6 + k * 6);
        c.bezierCurveTo(w * 0.3, 2 + k * 6, w * 0.6, 10 + k * 6, w, 4 + k * 6);
        c.stroke();
      }
      c.fillStyle = '#2b2218';
      hands.forEach(([who, text, tilt], i) => {
        c.save();
        c.translate(24, 44 + i * 52);
        c.rotate((tilt * pi) / 900);
        c.font = hand(who, 24, 'pencil');
        c.fillText(text, 0, 0, w - 40);
        c.restore();
      });
    },
    false,
    60000,
  );
  plane(-2.53, 0.8475, -1.8, 1.3, 0.49, 0xffffff, 'bbUnderBench', 0, pi / 2, 0);
  // The yard cat's basket, far back under the bench, and its flannel.
  ring(-2.95, 0.05, -2.25, 0.19, 0.035, 0x9a7a4a, pi / 2, 0, 'lit');
  pole(-2.95, 0.012, -2.25, 0.19, 0.024, 0x7d6038, 'wood');
  ball(-2.94, 0.04, -2.24, 0.3, 0.05, 0.26, 0x6b7f8f, 'white', 'velvet');
  for (let k = 0; k < 7; k++) line(-3.0 + k * 0.02, 0.066, -2.3 + (k % 3) * 0.03, -2.98 + k * 0.021, 0.066, -2.27 + (k % 2) * 0.04, 0.0006, 0xd8c8a8);
  // A saucer, dry.
  pole(-2.55, 0.008, -2.45, 0.065, 0.014, 0xece6da, 'white', 'porcelain');
  // A balance staff in the crack between two boards.
  line(-2.2, 0.0006, -1.7, -2.2, 0.0006, -1.693, 0.00035, 0xa9b1b6, 'pole', 'white', 'alloy');
}
