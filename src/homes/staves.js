// Music written out by hand: five lines, a clef, a key, a time and the
// notes in their bars. Enough of an engraver for a lead sheet or a part.
//
// A bar is a string of notes: letter, octave and length (w whole, h half,
// q quarter, e eighth, a dot after for half as long again), so 'F4q' or
// 'A3h.'. A sharp, flat or natural is written only where the page shows
// one: 'G#4q'. 'rq' and 'rh' are rests, 'R' rests the whole bar, '_' after
// a note ties it to the next, '[D7]' sets a chord over what follows and
// '{dolce}' a word under it.
const steps = 'CDEFGAB';
const sharps = [8, 5, 9, 6, 3, 7, 4],
  flats = [4, 7, 3, 6, 2, 5, 1];
const beats = { w: 4, h: 2, q: 1, e: 0.5 };
function sharp(c, x, y, g) {
  c.lineWidth = g * 0.13;
  for (const dx of [-0.2, 0.2]) {
    c.beginPath();
    c.moveTo(x + dx * g, y - g * 1.25 - dx * g * 0.4);
    c.lineTo(x + dx * g, y + g * 1.25 - dx * g * 0.4);
    c.stroke();
  }
  c.lineWidth = g * 0.3;
  for (const dy of [-0.38, 0.38]) {
    c.beginPath();
    c.moveTo(x - g * 0.48, y + dy * g + g * 0.2);
    c.lineTo(x + g * 0.48, y + dy * g - g * 0.2);
    c.stroke();
  }
}
function flatSign(c, x, y, g) {
  c.lineWidth = g * 0.14;
  c.beginPath();
  c.moveTo(x - g * 0.3, y - g * 1.7);
  c.lineTo(x - g * 0.3, y + g * 0.5);
  c.bezierCurveTo(x + g * 0.75, y - g * 0.1, x + g * 0.55, y - g * 0.95, x - g * 0.3, y - g * 0.35);
  c.stroke();
}
function natural(c, x, y, g) {
  c.lineWidth = g * 0.14;
  c.beginPath();
  c.moveTo(x - g * 0.25, y - g * 1.3);
  c.lineTo(x - g * 0.25, y + g * 0.55);
  c.lineTo(x + g * 0.25, y + g * 0.3);
  c.lineTo(x + g * 0.25, y + g * 1.3);
  c.moveTo(x + g * 0.25, y - g * 0.55);
  c.lineTo(x - g * 0.25, y - g * 0.3);
  c.stroke();
}
function treble(c, x, top, g) {
  // The curl sits on the G line, the second from the bottom.
  const y = top + 3 * g;
  c.lineWidth = g * 0.2;
  c.beginPath();
  c.moveTo(x + g * 0.1, y + g * 0.55);
  c.bezierCurveTo(x - g * 0.75, y + g * 0.5, x - g * 0.7, y - g * 0.75, x + g * 0.15, y - g * 0.7);
  c.bezierCurveTo(x + g * 1.15, y - g * 0.6, x + g * 1.05, y + g * 1.05, x, y + g);
  c.bezierCurveTo(x - g * 1.5, y + g * 0.9, x - g * 1.3, y - g * 1.4, x + g * 0.25, y - g * 2.9);
  c.bezierCurveTo(x + g * 1.05, y - g * 3.9, x + g * 0.6, y - g * 5.1, x + g * 0.15, y - g * 4.5);
  c.bezierCurveTo(x - g * 0.3, y - g * 3.8, x + g * 0.05, y - g * 1.5, x + g * 0.4, y + g * 1.9);
  c.bezierCurveTo(x + g * 0.5, y + g * 2.9, x - g * 0.5, y + g * 2.9, x - g * 0.55, y + g * 2.2);
  c.stroke();
  c.beginPath();
  c.arc(x - g * 0.4, y + g * 2.2, g * 0.26, 0, 7);
  c.fill();
}
function bass(c, x, top, g) {
  // The head and the two dots straddle the F line, the second from the top.
  const y = top + g;
  c.beginPath();
  c.arc(x - g * 0.55, y + g * 0.05, g * 0.3, 0, 7);
  c.fill();
  c.lineWidth = g * 0.22;
  c.beginPath();
  c.moveTo(x - g * 0.8, y + g * 0.1);
  c.bezierCurveTo(x - g * 0.8, y - g * 1.2, x + g * 0.9, y - g * 1.3, x + g * 0.85, y + g * 0.1);
  c.bezierCurveTo(x + g * 0.8, y + g * 1.5, x - g * 0.1, y + g * 2.3, x - g * 0.95, y + g * 2.8);
  c.stroke();
  for (const dy of [-0.5, 0.5]) {
    c.beginPath();
    c.arc(x + g * 1.4, y + dy * g, g * 0.16, 0, 7);
    c.fill();
  }
}
// A line of music from x across w, its top line at y and its lines g apart.
// first prints the time, last the double bar. Returns nothing: it draws.
export function stave(c, x, y, w, g, { clef = 'treble', key = 0, time, last, font = '16px Georgia' }, bars) {
  const base = clef === 'bass' ? 18 : 30;
  c.lineWidth = 1;
  for (let i = 0; i < 5; i++) c.fillRect(x, y + i * g - 0.5, w, 1);
  (clef === 'bass' ? bass : treble)(c, x + g * 1.7, y, g);
  let at = x + g * 3.6;
  const height = (pos) => y + 4 * g - (pos * g) / 2;
  for (let i = 0; i < Math.abs(key); i++) {
    const pos = (key > 0 ? sharps : flats)[i] - (clef === 'bass' ? 2 : 0);
    (key > 0 ? sharp : flatSign)(c, at, height(pos), g);
    at += g * 1.05;
  }
  if (time) {
    c.font = 'bold ' + g * 2.5 + 'px Georgia';
    c.textAlign = 'center';
    c.fillText(time[0], at + g * 0.9, y + g * 1.9);
    c.fillText(time[1], at + g * 0.9, y + g * 3.9);
    c.textAlign = 'left';
    at += g * 2.4;
  }
  at += g * 0.4;
  const span = (x + w - at) / bars.length,
    count = time ? (time[0] * 4) / time[1] : 3;
  bars.forEach((bar, n) => {
    const left = at + n * span;
    let beat = 0,
      chord,
      under,
      tied;
    for (const token of bar.trim().split(/\s+/)) {
      if (token[0] === '[') {
        chord = token.slice(1, -1);
        continue;
      }
      if (token[0] === '{') {
        under = token.slice(1, -1).replace(/_/g, ' ');
        continue;
      }
      const px = left + g * 1.4 + (beat / count) * (span - g * 2);
      if (chord) {
        c.font = 'bold ' + font;
        c.fillText(chord, px - g * 0.6, y - g * 1.5);
        chord = 0;
      }
      if (under) {
        c.font = 'italic ' + font;
        c.fillText(under, px - g * 0.6, y + g * 7.3);
        under = 0;
      }
      if (token === 'R') {
        c.fillRect(left + span / 2 - g * 0.6, y + g, g * 1.2, g * 0.5);
        beat += count;
        continue;
      }
      const m = token.match(/^([A-Gr])([#bn]?)(\d?)([whqe])(\.?)(_?)$/);
      if (!m) continue;
      const [, letter, sign, octave, length, dot, tie] = m;
      const long = beats[length] * (dot ? 1.5 : 1);
      if (letter === 'r') {
        if (length === 'q') {
          c.lineWidth = g * 0.24;
          c.beginPath();
          c.moveTo(px - g * 0.25, y + g * 0.9);
          c.lineTo(px + g * 0.3, y + g * 1.6);
          c.lineTo(px - g * 0.2, y + g * 2.1);
          c.lineTo(px + g * 0.3, y + g * 2.7);
          c.bezierCurveTo(px - g * 0.5, y + g * 2.5, px - g * 0.5, y + g * 3.2, px + g * 0.1, y + g * 3.3);
          c.stroke();
        } else c.fillRect(px - g * 0.6, y + (length === 'h' ? 1.5 : 1) * g, g * 1.2, g * 0.5);
        if (dot) {
          c.beginPath();
          c.arc(px + g * 1.05, y + g * 1.75, g * 0.17, 0, 7);
          c.fill();
        }
        beat += long;
        tied = 0;
        continue;
      }
      const pos = steps.indexOf(letter) + 7 * octave - base,
        py = height(pos),
        up = pos < 4;
      c.lineWidth = 1;
      for (let p = -2; p >= pos; p -= 2) c.fillRect(px - g * 0.95, height(p) - 0.5, g * 1.9, 1);
      for (let p = 10; p <= pos; p += 2) c.fillRect(px - g * 0.95, height(p) - 0.5, g * 1.9, 1);
      if (sign) (sign === '#' ? sharp : sign === 'b' ? flatSign : natural)(c, px - g * 1.25, py, g);
      c.save();
      c.translate(px, py);
      c.rotate(-0.36);
      c.beginPath();
      c.ellipse(0, 0, g * 0.64, g * 0.44, 0, 0, 7);
      if (length === 'w' || length === 'h') {
        c.lineWidth = g * 0.19;
        c.stroke();
      } else c.fill();
      c.restore();
      if (length !== 'w') {
        const sx = px + (up ? g * 0.57 : -g * 0.57),
          end = py + (up ? -3.3 : 3.3) * g;
        c.lineWidth = g * 0.13;
        c.beginPath();
        c.moveTo(sx, py + (up ? -0.15 : 0.15) * g);
        c.lineTo(sx, end);
        c.stroke();
        if (length === 'e') {
          c.lineWidth = g * 0.22;
          c.beginPath();
          c.moveTo(sx, end);
          c.bezierCurveTo(
            sx + g * 0.3,
            end + (up ? 1 : -1) * g * 0.9,
            sx + g * 1.2,
            end + (up ? 1 : -1) * g * 1.1,
            sx + g * 0.8,
            end + (up ? 1 : -1) * g * 2.2,
          );
          c.stroke();
        }
      }
      if (dot) {
        c.beginPath();
        c.arc(px + g * 1.05, py - (pos % 2 ? 0 : g * 0.5), g * 0.17, 0, 7);
        c.fill();
      }
      if (tied) {
        const [fx, fy, fu] = tied,
          bow = (fu ? 1 : -1) * g * 0.9;
        c.lineWidth = g * 0.13;
        c.beginPath();
        c.moveTo(fx + g * 0.4, fy + bow * 0.7);
        c.quadraticCurveTo((fx + px) / 2, fy + bow * 1.9, px - g * 0.4, py + bow * 0.7);
        c.stroke();
      }
      tied = tie ? [px, py, up] : 0;
      beat += long;
    }
    const end = left + span;
    c.fillRect(end - 0.75, y, 1.5, 4 * g);
    if (last && n === bars.length - 1) c.fillRect(end - g * 0.9, y, g * 0.45, 4 * g);
  });
}
