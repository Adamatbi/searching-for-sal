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

// A photograph in one ink: tones are coverage. Drawn from shapes, so it
// uses no randomness.
export function photo(c, x, y, w, h, kind, half = (a) => `rgba(255,255,255,${a})`, OFF = '#000') {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = half(0.28);
  c.fillRect(x, y, w, h);
  if (kind === 'bqe') {
    // Three decks of the cantilever, the bottom one jammed.
    for (let d = 0; d < 3; d++) {
      const top = y + 22 + d * 38;
      c.fillStyle = half(0.82);
      c.fillRect(x, top, w, 7);
      c.fillStyle = half(0.55);
      for (let p = 0; p < 7; p++) c.fillRect(x + 6 + p * 52, top + 7, 6, 31);
      c.fillStyle = half(0.9);
      for (let k = 0; k < (d === 2 ? 22 : 9 - d * 3); k++) {
        const cx = x + ((k * 47 + d * 29) % (w + 20)) - 10;
        c.fillRect(cx, top - 9, 21, 9);
        c.fillStyle = half(0.15);
        c.fillRect(cx + 4, top - 8, 9, 3);
        c.fillStyle = half(0.9);
      }
    }
    c.fillStyle = half(0.66);
    c.fillRect(x, y + h - 18, w, 18);
  } else if (kind === 'tunnel') {
    // A bored tunnel face, two men with lamps.
    c.fillStyle = half(0.82);
    c.fillRect(x, y, w, h);
    const g = c.createRadialGradient(x + w * 0.5, y + h * 0.45, 4, x + w * 0.5, y + h * 0.5, h * 0.5);
    g.addColorStop(0, half(0.02));
    g.addColorStop(0.7, half(0.3));
    g.addColorStop(1, half(0.62));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x + w * 0.5, y + h * 0.52, h * 0.46, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = half(0.95);
    for (const [px, s] of [
      [0.36, 1],
      [0.6, 0.86],
    ]) {
      const bx = x + w * px,
        by = y + h * 0.88;
      c.fillRect(bx - 7 * s, by - 46 * s, 14 * s, 46 * s);
      c.beginPath();
      c.arc(bx, by - 52 * s, 7 * s, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = OFF;
    c.fillRect(x + w * 0.36 - 2, y + h * 0.88 - 61, 4, 3);
    c.fillRect(x + w * 0.6 - 2, y + h * 0.88 - 53, 4, 3);
  } else if (kind === 'parade') {
    // Puppet heads on poles over a crowd, under street lamps.
    c.fillStyle = half(0.7);
    c.fillRect(x, y, w, h);
    c.fillStyle = half(0.15);
    for (const [px, py, r] of [
      [0.25, 0.32, 0.18],
      [0.62, 0.26, 0.22],
      [0.88, 0.4, 0.12],
    ]) {
      c.beginPath();
      c.arc(x + w * px, y + h * py, h * r, 0, Math.PI * 2);
      c.fill();
      c.fillRect(x + w * px - 2, y + h * (py + r), 4, h);
    }
    c.fillStyle = half(0.9);
    for (const [px, py] of [
      [0.21, 0.28],
      [0.29, 0.28],
      [0.58, 0.22],
      [0.67, 0.22],
    ]) c.fillRect(x + w * px, y + h * py, w * 0.025, h * 0.05);
    c.fillStyle = half(0.95);
    for (let k = 0; k < 14; k++) {
      const cx = x + (k + 0.5) * (w / 14);
      c.beginPath();
      c.arc(cx, y + h * (0.74 + 0.04 * (k % 3)), h * 0.06, 0, Math.PI * 2);
      c.fill();
      c.fillRect(cx - h * 0.07, y + h * (0.8 + 0.04 * (k % 3)), h * 0.14, h);
    }
  } else if (kind === 'dig') {
    // A trench across the roadway, a backhoe arm, a man in the hole.
    c.fillStyle = half(0.12);
    c.fillRect(x, y, w, h * 0.35);
    c.fillStyle = half(0.6);
    for (let b = 0; b < 4; b++) c.fillRect(x + b * w * 0.27, y, w * 0.24, h * (0.3 + 0.05 * (b % 2)));
    c.fillStyle = half(0.45);
    c.fillRect(x, y + h * 0.35, w, h);
    c.fillStyle = half(0.95);
    c.fillRect(x + w * 0.12, y + h * 0.62, w * 0.7, h * 0.3);
    c.fillStyle = half(0.7);
    c.fillRect(x + w * 0.2, y + h * 0.74, w * 0.55, h * 0.07);
    c.fillStyle = half(0.2);
    c.fillRect(x + w * 0.5, y + h * 0.66, w * 0.04, h * 0.1);
    c.beginPath();
    c.arc(x + w * 0.52, y + h * 0.64, h * 0.035, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = half(0.9);
    c.lineWidth = h * 0.05;
    c.beginPath();
    c.moveTo(x + w * 0.95, y + h * 0.45);
    c.lineTo(x + w * 0.74, y + h * 0.2);
    c.lineTo(x + w * 0.6, y + h * 0.55);
    c.stroke();
    c.fillStyle = half(0.85);
    for (let k = 0; k < 4; k++) c.fillRect(x + w * (0.02 + k * 0.08), y + h * 0.5, w * 0.05, h * 0.1);
  } else {
    // A street of dark windows and a lineman in a bucket.
    c.fillStyle = half(0.55);
    for (let b = 0; b < 5; b++) c.fillRect(x + b * 72, y + 12 + (b % 2) * 16, 66, h);
    c.fillStyle = half(0.95);
    for (let b = 0; b < 5; b++)
      for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) c.fillRect(x + 8 + b * 72 + q * 14, y + 24 + (b % 2) * 16 + r * 22, 8, 12);
    c.fillStyle = half(0.85);
    c.fillRect(x + w * 0.62, y + 8, 5, h);
    c.fillRect(x + w * 0.62 - 30, y + 18, 66, 3);
    c.fillRect(x + w * 0.48, y + 40, 26, 22);
    c.fillRect(x + w * 0.48 + 8, y + 26, 10, 14);
  }
  c.restore();
}

