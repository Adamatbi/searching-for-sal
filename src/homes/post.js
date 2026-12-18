// The paper a tenant writes on: the back of an envelope, a sheet off an
// order pad, a phone-message slip, a page of a desk diary, an index card, a
// receipt turned over. Each is two films of lettering, one byte a texel: the
// stock's own printing (rules, a form, a letterhead) in its printing ink on
// the paper, and over it what someone wrote or typed, in their pen.
import { lettering, textures, plane, box, group, pi, line, ring, pole, ball, add } from '../render.js';
import { hand, typed, write } from '../handwriting.js';
export const leaf = -pi / 2;

// Design width of every sheet; the height is the stock's.
const W = 600;
// Pens a writer reaches for.
const pens = {
  blue: '#1f3a78',
  ballpoint: '#24407f',
  black: '#1f1d1c',
  pencil: '#4d4b4a',
  red: '#9c2a22',
  green: '#1f4f36',
  felt: '#1b1b2a',
  violet: '#3d2f7a',
  brown: '#4a2d1d',
};
// A stock: height as a part of the width, paper, printing ink, the first
// written baseline, the pitch of its rules, the left and right margins, and
// what it has printed on it. head is the stock's own printing where it
// varies from sheet to sheet (a shop's name on its pad, a date in a diary).
const rule = (c, x0, x1, y, a = 0.32, t = 1.6) => {
  c.globalAlpha = a;
  c.fillRect(x0, y, x1 - x0, t);
  c.globalAlpha = 1;
};
const print = (c, font, s, x, y, align = 'left', a = 1) => {
  c.font = font;
  c.textAlign = align;
  c.globalAlpha = a;
  c.fillText(s, x, y);
  c.globalAlpha = 1;
  c.textAlign = 'left';
};
const stocks = {
  // A 5 × 3 index card: one heavy rule at the head, light ones below.
  card: {
    ratio: 0.6,
    paper: '#fbf6ea',
    ink: '#4f73ad',
    top: 74,
    pitch: 36,
    left: 26,
    right: 26,
    paint(c, w, h) {
      rule(c, 0, w, 52, 0.7, 2.2);
      for (let y = 88; y < h - 6; y += 36) rule(c, 0, w, y, 0.3);
    },
  },
  // Off a yellow legal pad, the gum still on the top edge.
  legal: {
    ratio: 0.82,
    paper: '#f6eb9e',
    ink: '#4e78a8',
    top: 78,
    pitch: 34,
    left: 74,
    right: 22,
    paint(c, w, h) {
      rule(c, 0, w, 0, 0.5, 10);
      for (let y = 88; y < h - 4; y += 34) rule(c, 0, w, y, 0.34);
      for (const x of [58, 63]) {
        c.globalAlpha = 0.55;
        c.fillRect(x, 0, 1.6, h);
      }
      c.globalAlpha = 1;
    },
  },
  // A page torn out of a spiral notebook: the holes and a ragged edge.
  spiral: {
    ratio: 0.78,
    paper: '#fbfaf3',
    ink: '#5d82b8',
    top: 70,
    pitch: 32,
    left: 64,
    right: 20,
    paint(c, w, h) {
      for (let y = 78; y < h - 4; y += 32) rule(c, 30, w, y, 0.3);
      c.globalAlpha = 0.55;
      c.fillRect(52, 0, 1.5, h);
      c.globalAlpha = 0.18;
      for (let y = 14; y < h; y += 22) {
        c.beginPath();
        c.arc(14, y, 5, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
  // Graph paper, quarter inch.
  graph: {
    ratio: 0.77,
    paper: '#f8faf4',
    ink: '#5f9b84',
    top: 66,
    pitch: 30,
    left: 24,
    right: 18,
    paint(c, w, h) {
      for (let x = 6; x < w; x += 15) {
        c.globalAlpha = x % 75 === 6 ? 0.42 : 0.2;
        c.fillRect(x, 0, 1.1, h);
      }
      for (let y = 6; y < h; y += 15) {
        c.globalAlpha = y % 75 === 6 ? 0.42 : 0.2;
        c.fillRect(0, y, w, 1.1);
      }
      c.globalAlpha = 1;
    },
  },
  // The back of a business envelope: the flaps and, upside down along the
  // top, the sender's printed return.
  envelope: {
    ratio: 0.46,
    paper: '#efe2c4',
    ink: '#6a4d33',
    top: 70,
    pitch: 34,
    left: 30,
    right: 24,
    paint(c, w, h, head) {
      c.globalAlpha = 0.28;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 22);
      c.lineTo(w * 0.5, h * 0.62);
      c.lineTo(w, 22);
      c.moveTo(0, h);
      c.lineTo(w * 0.33, h * 0.5);
      c.moveTo(w, h);
      c.lineTo(w * 0.67, h * 0.5);
      c.stroke();
      c.globalAlpha = 1;
      if (head) {
        c.save();
        c.translate(w - 24, 12);
        c.rotate(pi);
        head.split('|').forEach((s, i) => print(c, (i ? '' : 'bold ') + '15px Arial', s, 0, -i * 18, 'left', 0.8));
        c.restore();
      }
    },
  },
  // A sheet off a shop's order pad: the shop's name, a number, columns.
  pad: {
    ratio: 1.15,
    paper: '#fbf8ef',
    ink: '#2f6a4b',
    top: 176,
    pitch: 38,
    left: 30,
    right: 30,
    paint(c, w, h, head = '', number = '') {
      const [name, ...more] = head.split('|');
      c.font = 'bold 34px Georgia';
      const fit = Math.min(34, (34 * (w - 60)) / c.measureText(name).width);
      print(c, `bold ${Math.floor(fit)}px Georgia`, name, w / 2, 52, 'center');
      more.forEach((s, i) => print(c, '21px Georgia', s, w / 2, 82 + i * 22, 'center'));
      if (number) print(c, 'bold 21px Courier', 'No. ' + number, w - 28, 120, 'right', 0.85);
      rule(c, 18, w - 18, 128, 0.8, 2);
      for (let y = 176 + 9; y < h - 12; y += 38) rule(c, 18, w - 18, y, 0.3);
      c.globalAlpha = 0.35;
      c.fillRect(w - 136, 128, 1.6, h - 140);
      c.globalAlpha = 1;
    },
  },
  // WHILE YOU WERE OUT, pink.
  phone: {
    ratio: 0.92,
    paper: '#f5d3d2',
    ink: '#8c2a2f',
    top: 0,
    pitch: 44,
    left: 30,
    right: 24,
    rows: [64, 108, 196, 240, 284, 380, 424, 468, 512],
    tabs: [30, 104, 360],
    paint(c, w, h) {
      print(c, '17px Arial', 'For', 28, 64);
      rule(c, 62, w - 24, 68, 0.6);
      print(c, '17px Arial', 'Date', 28, 108);
      rule(c, 72, 300, 112, 0.6);
      print(c, '17px Arial', 'Time', 316, 108);
      rule(c, 360, w - 24, 112, 0.6);
      c.fillRect(20, 132, w - 40, 30);
      c.globalCompositeOperation = 'destination-out';
      print(c, 'bold 21px Arial', 'WHILE YOU WERE OUT', w / 2, 155, 'center');
      c.globalCompositeOperation = 'source-over';
      print(c, '17px Arial', 'M', 28, 196);
      rule(c, 52, w - 24, 200, 0.6);
      print(c, '17px Arial', 'of', 28, 240);
      rule(c, 52, w - 24, 244, 0.6);
      print(c, '17px Arial', 'Phone', 28, 284);
      rule(c, 86, w - 24, 288, 0.6);
      ['TELEPHONED', 'PLEASE CALL', 'CAME TO SEE YOU', 'WILL CALL AGAIN'].forEach((s, i) => {
        const x = 28 + (i % 2) * 280,
          y = 318 + (i > 1) * 30;
        c.globalAlpha = 0.8;
        c.strokeRect(x, y - 15, 17, 17);
        c.globalAlpha = 1;
        print(c, '15px Arial', s, x + 26, y);
      });
      print(c, '17px Arial', 'Message', 28, 380);
      for (const y of [384, 428, 472, 516]) rule(c, y === 384 ? 104 : 24, w - 24, y, 0.6);
      print(c, '13px Arial', 'Signed', 28, h - 10);
    },
  },
  // A day of a desk diary: the date printed, the hours down the side.
  diary: {
    ratio: 1.36,
    paper: '#fbf5e4',
    ink: '#7c2f2b',
    top: 128,
    pitch: 40,
    left: 74,
    right: 20,
    paint(c, w, h, head = '') {
      const [day, week] = head.split('|');
      print(c, 'bold 30px Georgia', day || '', 24, 52);
      if (week) print(c, '18px Georgia', week, w - 22, 52, 'right', 0.8);
      rule(c, 18, w - 18, 70, 0.9, 2.4);
      for (let k = 0, y = 128 + 9; y < h - 8; k++, y += 40) {
        rule(c, 18, w - 18, y, 0.28);
        if (k % 2 === 0 && k < 26) print(c, '18px Georgia', String(((7 + k / 2 - 1) % 12) + 1), 50, y - 12, 'right', 0.75);
      }
    },
  },
  // A till receipt, turned over: the shop's printing shows through, backwards.
  receipt: {
    ratio: 1.9,
    paper: '#f6f3ea',
    ink: '#8a8780',
    top: 70,
    pitch: 40,
    left: 26,
    right: 22,
    paint(c, w, h, head = '') {
      c.save();
      c.translate(w, 0);
      c.scale(-1, 1);
      c.globalAlpha = 0.22;
      head.split('|').forEach((s, i) => print(c, (i ? '' : 'bold ') + '22px Courier', s, w / 2, 40 + i * 26, 'center', 0.22));
      c.restore();
      c.globalAlpha = 1;
    },
  },
  // A sheet from a typewriter: plain bond, perhaps a letterhead.
  bond: {
    ratio: 1.29,
    paper: '#fbfaf5',
    ink: '#3b3a3c',
    top: 96,
    pitch: 30,
    left: 52,
    right: 40,
    paint(c, w, h, head = '') {
      const [name, ...more] = head.split('|');
      if (!name) return;
      print(c, 'bold 24px Georgia', name, w / 2, 40, 'center');
      print(c, '17px Georgia', more.join('  •  '), w / 2, 62, 'center', 0.85);
    },
  },
  // A printed postcard, address side: the message to the left of the
  // rule, the address to the right (after a tab).
  postcard: {
    ratio: 0.63,
    paper: '#f5ecd6',
    ink: '#5a4636',
    top: 74,
    pitch: 34,
    left: 24,
    right: 20,
    tabs: [24, 352],
    paint(c, w, h, head = '') {
      c.globalAlpha = 0.7;
      c.fillRect(334, 40, 1.6, h - 64);
      c.strokeRect(w - 92, 16, 72, 84);
      // It came through the post: a stamp and the cancel across it.
      c.globalAlpha = 0.45;
      c.fillRect(w - 86, 22, 60, 72);
      c.globalAlpha = 0.7;
      c.lineWidth = 2;
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.moveTo(w - 170, 34 + j * 14);
        c.quadraticCurveTo(w - 120, 24 + j * 14, w - 10, 40 + j * 14);
        c.stroke();
      }
      c.globalAlpha = 1;
      for (const y of [182, 216, 250, 284]) rule(c, 352, w - 24, y, 0.45);
      const [name, ...more] = head.split('|');
      print(c, 'bold 17px Georgia', name || 'POST CARD', 24, 30);
      more.forEach((s, i) => print(c, '15px Arial', s, 24, 50 + i * 17));
    },
  },
  // A gummed label, a strip as wide as a box's edge.
  label: {
    ratio: 0.16,
    paper: '#fbf3df',
    ink: '#222022',
    top: 0,
    pitch: 60,
    left: 16,
    right: 16,
    rows: [68],
    paint() {},
  },
  // Plain card or the inside of a greeting card.
  plain: {
    ratio: 0.62,
    paper: '#f7f1df',
    ink: '#a49a85',
    top: 64,
    pitch: 40,
    left: 32,
    right: 26,
    paint() {},
  },
  // Kraft: a paper bag slit open, a parcel wrapper, a cake-box lid.
  kraft: {
    ratio: 0.7,
    paper: '#c9a77c',
    ink: '#6e4f33',
    top: 70,
    pitch: 42,
    left: 34,
    right: 26,
    paint(c, w, h, head = '') {
      c.globalAlpha = 0.16;
      for (let x = 9; x < w; x += 23) c.fillRect(x, 0, 2, h);
      c.globalAlpha = 1;
      if (head) head.split('|').forEach((s, i) => print(c, (i ? '' : 'bold ') + '19px Arial', s, w - 22, 30 + i * 21, 'right', 0.7));
    },
  },
  // A carbon copy on onionskin: violet, faint, the form in grey.
  carbon: {
    ratio: 1.1,
    paper: '#ece9f4',
    ink: '#7d7a90',
    top: 112,
    pitch: 34,
    left: 36,
    right: 28,
    paint(c, w, h, head = '') {
      const [name, ...more] = head.split('|');
      if (name) print(c, 'bold 24px Arial', name, 28, 46);
      more.forEach((s, i) => print(c, '15px Arial', s, 28, 68 + i * 18));
      rule(c, 18, w - 18, 82, 0.6, 1.6);
    },
  },
  // A printed form or bill: its own printing is the head, set in type.
  form: {
    ratio: 0.9,
    paper: '#f8f5ec',
    ink: '#2b2a29',
    top: 126,
    pitch: 34,
    left: 34,
    right: 30,
    paint(c, w, h, head = '') {
      const [name, ...more] = head.split('|');
      c.font = 'bold 28px Georgia';
      if (name) print(c, `bold ${Math.floor(Math.min(28, (28 * (w - 60)) / c.measureText(name).width))}px Georgia`, name, 30, 48);
      more.forEach((s, i) => print(c, '16px Georgia', s, 30, 72 + i * 19));
      rule(c, 18, w - 18, 72 + more.length * 19 - 8, 0.9, 2);
    },
  },
};
// An old sheet's legacy style number, for any call still in that form.
const legacy = ['legal', 'bond', 'form', 'card', 'spiral', 'form', 'bond', 'plain'];

let probe;
// How wide a character of this font is, in design units.
function charWidth(font) {
  probe ??= document.createElement('canvas').getContext('2d');
  probe.font = font;
  return probe.measureText('the quick brown fox jumps over lazy dogs').width / 39;
}
// Lines of what was written: '|' or a new line ends a line. A line may
// start with:
//   :  typed           !  typed, struck twice      ^  the hand, larger
//   .  printed, small  =  printed, centred         #  printed, bold
//   ;  printed, set from the left
//   @name  a different writer from here on (and the line is not drawn)
//   (empty)  half a line of space
// A tab sets the rest of the line in the stock's next column; a segment
// that starts with > is set against the right margin. A word between
// tildes, ~like this~, is crossed out.
function layout(stock, text, opts) {
  const s = stocks[stock],
    h = Math.round(W * s.ratio);
  const lines = String(text).split(/\||\n/);
  let who = opts.who;
  const drawn = lines.filter((l) => l.trim() && l[0] !== '@');
  const room = (s.rows ? s.rows.length * s.pitch : h - s.top - 14) / Math.max(1, drawn.length);
  const pitch = opts.pitch ?? Math.min(s.pitch * (opts.loose ?? 1), room);
  const px = opts.px ?? Math.min(pitch * 0.82, 40);
  const rows = [];
  let y = s.top,
    k = 0;
  for (let l of lines) {
    if (l[0] === '@') {
      who = l.slice(1).trim();
      continue;
    }
    if (!l.trim()) {
      y += pitch * 0.5;
      continue;
    }
    const kind = ':!^.=#;'.includes(l[0]) ? l[0] : '';
    if (kind) l = l.slice(1);
    y = s.rows ? s.rows[k] ?? y + pitch : y + pitch;
    k++;
    rows.push({ text: l, kind, who, y });
  }
  return { s, h, rows, px, pitch };
}
function fontFor(row, px) {
  if (row.kind === ':') return typed(px * 0.72);
  if (row.kind === '!') return typed(px * 0.72, 'bold');
  if (row.kind === '.') return Math.round(px * 0.5) + 'px Arial';
  if (row.kind === '=' || row.kind === ';') return Math.round(px * 0.6) + 'px Georgia';
  if (row.kind === '#') return 'bold ' + Math.round(px * 0.72) + 'px Georgia';
  return hand(row.who, row.kind === '^' ? px * 1.25 : px);
}
// Typing on a bill or a letter goes down with the printing, in its black;
// typing on a pad or a card is a tenant's own, in the pen's colour.
const machine = ['form', 'bond', 'postcard', 'carbon'];

function ink(c, row, px, s, w, opts) {
  const font = fontFor(row, px),
    tabs = s.tabs ?? [s.left, w * 0.58, w * 0.8],
    parts = row.text.split('\t'),
    strike = [],
    plainText = (t) => t.replace(/~([^~]+)~/g, (m, word) => (strike.push(...word.split(' ')), word));
  parts.forEach((part, i) => {
    let t = plainText(part),
      align = row.kind === '=' ? 'center' : 'left',
      x = row.kind === '=' ? w / 2 : i ? tabs[Math.min(i, tabs.length - 1)] : s.left;
    if (t[0] === '>') {
      t = t.slice(1);
      align = 'right';
      x = w - s.right;
    }
    if (!t.trim()) return;
    const max = align === 'right' ? x - s.left : w - s.right - x;
    if (row.kind === '' || row.kind === '^' || row.kind === ':' || row.kind === '!') {
      const size = row.kind === '^' ? px * 1.25 : row.kind ? px * 0.72 : px;
      const opt = {
        who: row.who,
        px: size,
        typed: !!row.kind && row.kind !== '^',
        style: row.kind === '!' ? 'bold' : '',
        strike,
        tool: opts.tool ?? (opts.pen === 'pencil' ? 'pencil' : ''),
      };
      c.font = font;
      const m = c.measureText(t).width * 1.06;
      // write() sets a line from its left end: a long one is pressed up a
      // little, as a writer near the edge would.
      if (align === 'right') x = Math.max(s.left, x - m);
      if (m > max + 4) {
        c.save();
        c.translate(x, row.y);
        c.scale(Math.max(0.6, max / m), 1);
        write(c, t, 0, 0, opt);
        c.restore();
      } else write(c, t, x, row.y, opt);
    } else {
      c.font = font;
      c.textAlign = align;
      c.fillText(t, x, row.y, max);
      c.textAlign = 'left';
    }
  });
}
// The two films of a sheet, by key: 'folio-key' (the stock and its
// printing) and 'folio-key+' (the writing). Returns [print, writing, ratio,
// paper colour].
export function sheet(key, stock, text, opts = {}) {
  const name = 'folio-' + key;
  if (!stocks[stock]) stock = 'plain';
  const { s, h, rows, px } = layout(stock, text, opts);
  if (!textures[name]) {
    const typeset = opts.typeset ?? machine.includes(stock),
      printed = (row) => row.kind && ('.=#;'.includes(row.kind) || (typeset && ':!'.includes(row.kind)));
    // The smallest printed character, in design units: the stock's own
    // printing and any printed lines, measured on a scratch canvas.
    probe ??= document.createElement('canvas').getContext('2d');
    let smallest = Infinity;
    probe.save();
    probe.fillText = function (t, x, y, max) {
      const str = String(t);
      if (str.trim().length < 3) return;
      const m = this.getTransform();
      smallest = Math.min(smallest, (Math.min(this.measureText(str).width, max ?? Infinity) * Math.hypot(m.a, m.b)) / str.length);
    };
    s.paint(probe, W, h, opts.head, opts.number);
    rows.filter(printed).forEach((r) => ink(probe, r, px, s, W, opts));
    delete probe.fillText;
    probe.restore();
    // The stock's printing needs no more texels than its own type asks.
    lettering(
      name,
      W,
      h,
      opts.paper ?? s.paper,
      opts.print ?? s.ink,
      (c, w, hh) => {
        s.paint(c, w, hh, opts.head, opts.number);
        rows.filter(printed).forEach((r) => ink(c, r, px, s, w, opts));
        opts.draw?.(c, w, hh, false);
      },
      smallest < Infinity ? W * h * Math.min(1, 2.4 / smallest) ** 2 : W * h * 0.3,
    );
    const finest = Math.min(...rows.filter((r) => !printed(r)).map((r) => charWidth(fontFor(r, px)) * (r.kind === '^' ? 1.25 : 1)), Infinity);
    lettering(
      name + '+',
      W,
      h,
      null,
      pens[opts.pen] ?? opts.pen ?? pens.blue,
      (c, w, hh) => {
        rows.filter((r) => !printed(r)).forEach((r) => ink(c, r, px, s, w, opts));
        opts.draw?.(c, w, hh, true);
      },
      // Start the writing short of the texels it needs and let the canvas
      // grow it to them (render.js: lettering is grown to twelve texels a
      // character, by at most three and a half).
      finest < Infinity ? W * h * Math.min(1, 2.8 / finest) ** 2 : W * h * 0.05,
    );
  }
  return [name, name + '+', h / W, opts.paper ?? s.paper];
}
const hex = (c) => parseInt(c.slice(1), 16);
// Lying flat on a table, a bed, the floor. The foot of the page is to +z
// before the turn ry.
export function jot(key, x, y, z, w, ry, stock, text, opts = {}) {
  w = opts.wide ?? w;
  const [a, b, ratio, paper] = sheet(key, stock, text, opts),
    d = w * ratio;
  box(x, y + 0.0006, z, w, 0.0012, d, hex(paper), 'white', ry);
  plane(x, y + 0.00128, z, w, d, 0xffffff, a, ry, leaf, 0, 'sign');
  plane(x, y + 0.0015, z, w, d, 0xffffff, b, ry, leaf, 0, 'sign');
}
// Pinned upright to a board or a wall that faces +z, with a pin at the head.
export function tack(key, x, y, z, w, yaw, stock, text, opts = {}, angle = 0) {
  w = opts.wide ?? w;
  const [a, b, ratio, paper] = sheet(key, stock, text, opts),
    d = w * ratio;
  group(
    x,
    y,
    z,
    yaw,
    () => {
      box(0, 0, 0, w, d, 0.0014, hex(paper));
      plane(0, 0, 0.00078, w, d, 0xffffff, a, 0, 0, 0, 'sign');
      plane(0, 0, 0.001, w, d, 0xffffff, b, 0, 0, 0, 'sign');
      line(0, d * 0.44, 0, 0, d * 0.44, 0.006, 0.0031, 0x888c89);
      ball(0, d * 0.445, 0.006, 0.009, 0.01, 0.008, 0xc35238);
    },
    1,
    0,
    angle,
  );
}
// The older form: a heading and lines. The heading is now just the first
// line of what was written, in the same hand.
function older(header, copy, style, draw, who) {
  const stock = typeof style === 'string' ? style : legacy[style] ?? 'plain';
  const typedStyle = style === 1 || style === 6;
  const lines = [header, ...String(copy).split('|')].filter((l) => l !== '' && l != null);
  return [stock, lines.map((l) => (typedStyle ? ':' + l : l)).join('|'), { who: who ?? 'note ' + header, draw: draw && ((c, w, h, writing) => writing && draw(c, () => 0.5)) }];
}
export function note(key, x, y, z, w, ry, header, copy, style = 0, draw, who) {
  const [stock, text, opts] = older(header, copy, style, draw, who);
  jot(key, x, y, z, w, ry, stock, text, opts);
}
export function pinned(key, x, y, z, w, yaw, header, copy, style = 0, angle = 0, draw, who) {
  const [stock, text, opts] = older(header, copy, style, draw, who);
  tack(key, x, y, z, w, yaw, stock, text, opts, angle);
}
// An envelope that came through the post. to is the address, a line to
// each '|'; from, the printed return in the corner (or nothing for a
// letter from a person); when, the postmark; who, the hand that addressed it.
export function envelope(x, y, z, yaw, to, color = 0xf1dcb4, { from = '', when = 'OCT 26 2026', who, typed: machine = false, pen = 'blue' } = {}) {
  group(x, y, z, yaw, () => {
    box(0, 0.0015, 0, 0.224, 0.003, 0.113, color);
    for (const s of [-1, 1]) line(s * 0.11, 0.0033, -0.056, 0, 0.0033, 0.019, 0.00056, 0x97734f);
    if (!to) return;
    const id = 'post-' + to + from;
    if (!textures[id]) {
      const paper = '#' + color.toString(16).padStart(6, '0');
      lettering(id, 560, 282, paper, '#4a3f3a', (c, w, h) => {
        // The stamp, its perforations and the cancel.
        c.globalAlpha = 0.85;
        c.strokeRect(470, 16, 70, 80);
        c.globalAlpha = 0.5;
        c.fillRect(476, 22, 58, 68);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'destination-out';
        c.font = 'bold 13px Arial';
        c.textAlign = 'center';
        c.fillText('USA', 505, 44);
        c.fillText('FOREVER', 505, 82);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 0.7;
        c.lineWidth = 2;
        // Not posted yet: a stamp on it and no cancel.
        if (when === null) c.globalAlpha = 0;
        c.beginPath();
        c.arc(424, 58, 40, 0, 7);
        c.stroke();
        c.font = '13px Arial';
        c.fillText('NEW YORK NY', 424, 46);
        c.fillText('100', 424, 62);
        c.fillText(when ?? '', 424, 78);
        for (let j = 0; j < 5; j++) {
          c.beginPath();
          c.moveTo(470, 36 + j * 13);
          c.quadraticCurveTo(515, 26 + j * 13, 556, 44 + j * 13);
          c.stroke();
        }
        c.globalAlpha = 1;
        c.textAlign = 'left';
        if (from) from.split('|').forEach((s, i) => ((c.font = (i ? '' : 'bold ') + '15px Arial'), c.fillText(s, 22, 32 + i * 18)));
      });
      lettering(id + '+', 560, 282, null, pens[pen] ?? pen, (c) => {
        to.split('|').forEach((s, i) =>
          machine ? ((c.font = typed(20)), c.fillText(s, 170, 150 + i * 28)) : write(c, s, 160, 148 + i * 34, { who: who ?? 'letter to ' + to, px: 30 }),
        );
      });
    }
    plane(0, 0.0042, 0, 0.224, 0.113, 0xffffff, id, 0, leaf, 0, 'sign');
    plane(0, 0.0045, 0, 0.224, 0.113, 0xffffff, id + '+', 0, leaf, 0, 'sign');
  });
}
export function cup(x, y, z, tint = 0xdee2da, angle = 0, tea = 0x64341f) {
  group(x, y, z, angle, () => {
    pole(0, 0.005, 0, 0.033, 0.01, tint);
    add('cap', 0, 0.053, 0, 0.093, 0.094, 0.093, tint, 'white', pi);
    ring(0, 0.099, 0, 0.046, 0.003, tint, pi / 2);
    pole(0, 0.1001, 0, 0.0426, 0.0006, tea);
    ring(0.045, 0.058, 0, 0.028, 0.006, tint);
  });
}
export function pencil(x, y, z, a, col = 0x98362a, length = 0.177) {
  group(x, y + 0.004, z, a, () => {
    line(-length / 2, 0, 0, length / 2 - 0.017, 0, 0, 0.004, col, 'twig');
    line(length / 2 - 0.017, 0, 0, length / 2, 0, 0, 0.0036, 0xebc68c, 'twig');
    line(length / 2 - 0.005, 0, 0, length / 2 + 0.002, 0, 0, 0.0015, 0x242425, 'twig');
    line(-length / 2, 0, 0, -length / 2 + 0.008, 0, 0, 0.0043, 0xb6a185);
    line(-length / 2 - 0.004, 0, 0, -length / 2, 0, 0, 0.0038, 0xe78866);
  });
}
