// Setting type for the papers on the block: newspapers, ledgers, covers.
// A paint function hands it a canvas and words; it wraps them to a
// measure and flows them down one column into the next. No randomness.

// Break text into lines no wider than `width` in the current font.
export function lines(c, text, width) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/ +/)) {
      const next = line ? line + ' ' + word : word;
      if (line && c.measureText(next).width > width) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

// Set a block of text at x, y (baseline of the first line). Returns the
// baseline below the last line. `indent` starts the first line in.
export function set(c, text, x, y, width, lead, font, color, options = {}) {
  c.font = font;
  if (color) c.fillStyle = color;
  c.textAlign = options.align ?? 'left';
  const ax = options.align === 'center' ? x + width / 2 : options.align === 'right' ? x + width : x;
  // A lead of 0 sets one line, squeezed to the measure if it must be.
  for (const s of lead ? lines(c, text, width) : [text]) {
    c.fillText(s, ax, y, width);
    y += lead;
  }
  c.textAlign = 'left';
  return y;
}

// Flow paragraphs through a list of columns [[x, top, bottom], …], all
// `width` wide. A paragraph is a string, or [string, font, lead, color]
// for a head or a dateline. Returns where it stopped: [column, y].
export function flow(c, paragraphs, columns, width, lead, font, color, start = [0, null]) {
  let [k, y] = start;
  if (y == null) y = columns[k][1];
  for (const para of paragraphs) {
    const [text, f, l, col, gap] = Array.isArray(para) ? para : [para, font, lead, color, 0];
    c.font = f ?? font;
    c.fillStyle = col ?? color;
    const step = l ?? lead;
    for (const s of lines(c, text, width)) {
      if (y > columns[k][2]) {
        if (k + 1 >= columns.length) return [k, y];
        k += 1;
        y = columns[k][1];
      }
      c.fillText(s, columns[k][0], y, width);
      y += step;
    }
    y += gap ?? step * 0.25;
  }
  return [k, y];
}

// A hairline rule.
export function rule(c, x, y, w, h = 1, color) {
  if (color) c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
