// Diamond tests in the corner of Brass & Bell's window. Before the shop
// was clocks it was J. AUERBACH • WATCHES • DIAMONDS (the threshold still
// says so), and a stone that would cut glass was a diamond. Jacob
// Auerbach tried them on the bottom corner of his own window, from the
// inside, where the customer could watch: a short stroke, the date, his
// initials, the weight. Sixty years of it, small and faint, readable the
// right way round only from inside the shop. The pane has never been
// replaced because nobody wanted to be the one to do it.
import { plane, group, section, canvas, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccDiamondTests', 320, 200, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(4219);
    const scratch = (x, y, text, size, tilt) => {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      c.font = `${size}px "Courier New", monospace`;
      c.lineWidth = 0.7;
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.strokeText(text, 0, 0);
      // The test stroke itself, cut first, then the note beside it.
      c.beginPath();
      c.moveTo(-14, -size * 0.35);
      c.lineTo(-4, -size * 0.45 + r() * 3);
      c.stroke();
      c.restore();
    };
    const marks = [
      ['J.A. 1/2 ct  4·31', 18, 28],
      ['J.A. 1/4  11·33', 150, 22],
      ['J.A. 3/4  WED. RING  6·38', 26, 52],
      ['J.A. 1 ct  2·46', 190, 58],
      ['J.A. 1/3  9·49', 40, 80],
      ['J.A.  1/2  12·52', 168, 92],
      ['J.A.  pr. 1/8  5·55', 22, 112],
      ['J.A. 1/4  3·61', 150, 130],
      ['J.A. 1/2  10·64', 30, 150],
      ['J.A.  1/5  7·67', 172, 168],
      ['J.A. 1/4  1·70', 44, 186],
    ];
    for (const [text, x, y] of marks) scratch(x + 16, y, text, 11, (r() - 0.5) * 0.08);
    // Plain strokes with nothing written: tried and not recorded.
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 0.6;
    for (let j = 0; j < 26; j++) {
      const x = r() * w,
        y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 6 + r() * 10, y - 1 + r() * 2);
      c.stroke();
    }
  });
}

export function diamondScratches() {
  paint();
  // Brass & Bell is 51, the north shop on the east side. Its right bay
  // (looking in from the street) runs to the pier at x 4.5; the glass is
  // the shop frame's z = 0 plane, above a frame at about 0.70 m.
  group(15.35, 0, -18, -pi / 2, () =>
    section(2, false, 'shop', () => {
      // Facing into the shop, so the writing reads from the jeweller's side
      // and backwards from the street.
      plane(4.18, 0.83, -0.004, 0.2, 0.125, 0xffffff, 'ccDiamondTests', pi, 0, 0, 'scar');
      let seen = 0;
      touch(4.18, 0.83, -0.004, 0.12, 1.2, 'Look at the scratches in the glass', (audio, notify) => {
        notify?.('Fine lines cut into the pane, each with a date and J.A.: 1931 to 1970. A stone that cut the glass was a diamond.');
        if (!seen++)
          worked.listen?.('egg', {
            id: 'cc-diamond-tests',
            name: 'Cut glass',
            line: 'Found forty years of diamond tests scratched into the corner of Brass & Bell’s window.',
          });
      });
    }),
  );
}
