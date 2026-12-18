// The paper round a print, and what a printmaker writes on it: the
// impression number at the left, a title in the middle if there is one, the
// name at the right, all in soft pencil and in the artist's own hand. And
// the printer's blind stamp, pressed into the corner without ink.
import { hand } from '../handwriting.js';
import { paper, css, rgb, tone, mix, tau } from './kit.js';

// Lay the stock and return the image area [x, y, w, h]. `margin` is a
// fraction of the width: the side margins, the top, and a deeper foot.
export function stock(g, w, h, r, { colour = '#f2ead7', margin = 0.09, foot = 1.6, mark = false, fibres = 0.8 } = {}) {
  paper(g, w, h, colour, r, fibres);
  const m = w * margin,
    x = m,
    y = m,
    iw = w - 2 * m,
    ih = h - m * (1 + foot);
  if (mark) {
    // The plate mark: the press squeezed a bevel into the sheet.
    const c = rgb(colour);
    g.lineWidth = w * 0.004;
    g.strokeStyle = css(tone(c, 0.86), 0.7);
    g.strokeRect(x - m * 0.28, y - m * 0.28, iw + m * 0.56, ih + m * 0.56);
    g.strokeStyle = css(mix(c, '#ffffff', 0.7), 0.8);
    g.strokeRect(x - m * 0.28 + w * 0.003, y - m * 0.28 + w * 0.003, iw + m * 0.56, ih + m * 0.56);
  }
  return [x, y, iw, ih];
}
// Pencil under the image. `y` is the baseline; `x0`/`x1` the image edges.
export function inscribe(g, p, x0, x1, y, size) {
  const font = hand(p.by || 'printer', size, 'pencil');
  g.save();
  g.font = font;
  g.fillStyle = 'rgba(64, 60, 56, 0.78)';
  g.textBaseline = 'alphabetic';
  if (p.edition) {
    g.textAlign = 'left';
    g.fillText(p.edition, x0 + size * 0.2, y);
  }
  if (p.title) {
    g.textAlign = 'center';
    g.fillText(p.title, (x0 + x1) / 2, y + size * 0.05);
  }
  if (p.by) {
    g.textAlign = 'right';
    g.translate(x1 - size * 0.2, y);
    g.rotate(-0.025);
    g.fillText(p.by + (p.year ? ' ' + p.year : ''), 0, 0);
  }
  g.restore();
}
// The press's chop, embossed: a light edge and a dark edge, no ink.
export function chop(g, x, y, s, letters = 'VS') {
  g.save();
  for (const [dx, colour] of [
    [-1, 'rgba(255,255,255,0.55)'],
    [1, 'rgba(90,80,60,0.22)'],
  ]) {
    g.strokeStyle = g.fillStyle = colour;
    g.lineWidth = s * 0.05;
    g.beginPath();
    g.arc(x + dx * s * 0.03, y + dx * s * 0.03, s * 0.5, 0, tau);
    g.stroke();
    g.font = `bold ${s * 0.42}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(letters, x + dx * s * 0.03, y + dx * s * 0.03);
  }
  g.restore();
}
// A whole print: stock, the image painted into its area, and the pencil.
export function print(g, w, h, r, p, image, options = {}) {
  const [x, y, iw, ih] = stock(g, w, h, r, options);
  g.save();
  g.beginPath();
  g.rect(x, y, iw, ih);
  g.clip();
  image(x, y, iw, ih);
  g.restore();
  const size = w * 0.03;
  inscribe(g, p, x, x + iw, y + ih + size * 1.9, size);
  if (options.press) chop(g, x + iw - w * 0.03, h - w * 0.045, w * 0.05, options.press);
  return [x, y, iw, ih];
}
