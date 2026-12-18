// A sun print going on the roof of 50. Dee Ruiz prints by safelight on the
// fourth floor; this afternoon she brought a contact frame up to the roof
// with a sheet of cyanotype paper and two fronds of maidenhair from Fern's
// pots at 46, propped it against a brick facing the low sun over Perry
// Street, set her darkroom timer and went down again. Her note is under a
// stone. While you are up here the paper goes on changing: yellow-green
// at first, then grey-green, then the bronze that means it is nearly done,
// with the fern left pale where it kept the light off. She set it out
// before you came up, so the fronds already show.
import * as T from 'three';
import { add, plane, group, canvas, animateParts, pi } from './render.js';
import { write } from './handwriting.js';

const { sin, cos, min } = Math;
// Paper colours as the exposure goes on, and the colour under the fern.
const stages = ['#8e946a', '#6d7a70', '#575449'];
const unexposed = '#dcdc90';

// Two fronds of maidenhair as a mask: a wiry stem with fan-shaped leaflets.
function fronds(c, w, h, colour) {
  c.fillStyle = colour;
  c.strokeStyle = colour;
  const frond = (x0, y0, len, bend, seed) => {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, y0);
    const pts = [];
    for (let t = 0; t <= 1.001; t += 0.05) {
      const x = x0 + sin(t * bend) * len * 0.35,
        y = y0 - t * len;
      c.lineTo(x, y);
      pts.push([x, y, t]);
    }
    c.stroke();
    for (const [x, y, t] of pts) {
      if (t < 0.15 || Math.round(t * 20) % 2) continue;
      for (const side of [-1, 1]) {
        const a = side * (0.9 + r() * 0.5) - pi / 2,
          d = 13 + 12 * (1 - t);
        const fx = x + cos(a) * d,
          fy = y + sin(a) * d * 0.6;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(fx, fy);
        c.stroke();
        c.beginPath();
        c.moveTo(fx, fy);
        c.arc(fx, fy, 8 + 7 * (1 - t), a - 1, a + 1);
        c.closePath();
        c.fill();
      }
    }
  };
  frond(w * 0.34, h * 0.95, h * 0.82, -0.8, 11);
  frond(w * 0.66, h * 0.93, h * 0.66, 0.9, 23);
}

function paint() {
  stages.forEach((paper, k) =>
    canvas('ccCyanotype' + k, 192, 240, (c, w, h) => {
      c.fillStyle = paper;
      c.fillRect(0, 0, w, h);
      // Brush marks where the sensitizer was coated, past the paper's edge.
      c.fillStyle = 'rgba(255,255,255,0.08)';
      for (let y = 6; y < h; y += 23) c.fillRect(0, y, w, 7);
      fronds(c, w, h, unexposed);
    }),
  );
  canvas('ccDeeNote', 160, 96, (c, w, h) => {
    c.fillStyle = '#f2efe6';
    c.fillRect(0, 0, w, h);
    write(c, 'Fern’s maidenhair\nin 4:41, 30 min\nin this light. D.', 8, 24, {
      who: 'dee',
      px: 15,
      color: '#222',
      width: w - 12,
      leading: 22,
    });
  });
}

export function cyanotype() {
  paint();
  // The roof of 50 in the shop frame lifted to the roof membrane (13.55 m):
  // local +x is north, toward the Perry Street parapet at x 4.86, where the
  // sun is. The chairs and the flask are at the front left; this stands
  // by itself on the open deck between them and the stair bulkhead.
  group(-4, 13.55, -18, pi / 2, () =>
    group(3.55, 0, -5.7, pi / 2, () => {
      // A brick on the tar to prop it on, and the frame leaning back on it,
      // facing local +z: north and up into the sun.
      add('box', 0, 0.05, -0.11, 0.2, 0.1, 0.065, 0x8e4a35, 'white', 0, 0, 0, 'lit');
      group(0, 0.005, 0, 0, () => {
        // Frame: wooden border and a hinged split back with two springs. The
        // glass is clean enough not to show.
        const tilt = -0.5;
        group(0, 0, 0, 0, () => {
          const frame = (fn) => group(0, 0, 0, 0, fn, 1, tilt);
          frame(() => {
            for (const [x, y, w, h] of [
              [0, 0.01, 0.3, 0.022],
              [0, 0.268, 0.3, 0.022],
              [-0.14, 0.139, 0.022, 0.28],
              [0.14, 0.139, 0.022, 0.28],
            ])
              add('box', x, y, 0, w, h, 0.022, 0x6b4a2e, 'wood', 0, 0, 0, 'lit');
            add('box', 0, 0.139, -0.016, 0.28, 0.26, 0.012, 0x5a3e27, 'wood', 0, 0, 0, 'lit');
            for (const x of [-0.07, 0.07]) add('box', x, 0.139, -0.024, 0.012, 0.2, 0.006, 0x8d8f91, 'white', 0, 0, 0, 'metal');
          });
          // The paper under the glass, one sheet per stage of the exposure.
          let start = -1;
          stages.forEach((_, k) =>
            animateParts(
              0,
              0,
              0,
              (m, t) => {
                if (start < 0) start = t;
                // About a minute and a half a stage while somebody watches.
                const stage = min(stages.length - 1, Math.floor((t - start) / 90));
                if (stage !== k) m.makeScale(1e-4, 1e-4, 1e-4);
                return false;
              },
              () => frame(() => add('plane', 0, 0.139, 0.004, 0.24, 0.226, 1, 0xffffff, 'ccCyanotype' + k, 0, 0, 0, 'label')),
              25,
            ),
          );
        });
      });
      // Dee's darkroom timer, and her note under a stone.
      group(0.28, 0, -0.05, 0.4, () => {
        add('box', 0, 0.035, 0, 0.09, 0.07, 0.03, 0xf0eee8, 'white', 0, 0, 0, 'lit');
        add('pole', 0, 0.04, 0.016, 0.06, 0.004, 0.06, 0x23201e, 'white', pi / 2, 0, 0, 'lit');
        add('box', 0.012, 0.045, 0.019, 0.003, 0.022, 0.001, 0xd84a2a, 'white', 0, 0, -0.9, 'lit');
      });
      group(-0.3, 0.001, 0.12, -0.3, () => {
        plane(0, 0, 0, 0.12, 0.072, 0xffffff, 'ccDeeNote', 0, -pi / 2, 0, 'label');
        add('pebble', 0.03, 0.018, -0.01, 0.06, 0.04, 0.05, 0x8a857c, 'white', 0, 0.5, 0, 'lit');
      });
    }),
  );
}
