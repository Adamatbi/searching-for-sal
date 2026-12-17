// The papers a tenant really has lying about: slips, forms, ledgers,
// letters and scores. Each is lettering, one byte a texel in two inks,
// and is given just enough texels for its smallest print to be read.
import { lettering, textures, plane, box, group, pi } from '../render.js';
import { variation } from '../street-trees.js';
import { hand, typed } from '../handwriting.js';

const shape = {};
let probe;
// Texels to a character in the finest print. Ten reads well with the
// eye a hand's breadth away, and costs a third less than the usual twelve.
const fine = 10;
export function paper(key, w, h, stock, ink, draw) {
  const name = 'paper-' + key;
  if (textures[name]) return name;
  probe ??= document.createElement('canvas').getContext('2d');
  let finest = Infinity;
  probe.save();
  probe.fillText = function (text, x, y, max) {
    const s = String(text);
    if (s.trim().length < 3) return;
    const m = this.getTransform();
    finest = Math.min(
      finest,
      (Math.min(this.measureText(s).width, max ?? Infinity) * Math.hypot(m.a, m.b)) / s.length,
    );
  };
  draw(probe, w, h);
  delete probe.fillText;
  probe.restore();
  // The drawing surface grows three and a half times after it is first
  // measured. Start it that much short of the size the print needs.
  const start = Math.min(1, fine / 3.5 / finest);
  lettering(name, w, h, stock, ink, draw, finest < Infinity ? w * h * start * start : undefined);
  shape[name] = [h / w, stock ? parseInt(stock.slice(1), 16) : 0];
  return name;
}
// Flat on a table, a bed or the floor. The foot of the page is towards +z.
export function lay(name, x, y, z, wide, yaw = 0, over) {
  const [ratio, stock] = shape[name];
  if (stock) box(x, y + 0.0006, z, wide, 0.0012, wide * ratio, stock, 'white', yaw);
  plane(x, y + 0.00128, z, wide, wide * ratio, 0xffffff, name, yaw, -pi / 2, 0, 'sign');
  if (over) plane(x, y + 0.0015, z, wide, wide * ratio, 0xffffff, over, yaw, -pi / 2, 0, 'sign');
}
// Upright on a wall, a door or a board that faces +z.
export function hang(name, x, y, z, wide, yaw = 0, roll = 0, over, lean = 0) {
  const [ratio, stock] = shape[name];
  group(
    x,
    y,
    z,
    yaw,
    () => {
      if (stock) box(0, 0, 0, wide, wide * ratio, 0.0012, stock);
      plane(0, 0, 0.0008, wide, wide * ratio, 0xffffff, name, 0, 0, 0, 'sign');
      if (over) plane(0, 0, 0.0011, wide, wide * ratio, 0xffffff, over, 0, 0, 0, 'sign');
    },
    1,
    lean,
    roll,
  );
}

// A sheet is written out a line at a time. The first character of each
// line says what set it down:
//   #  display type        =  small type, centred     .  small type
//   :  typewriter          !  typewriter, struck twice
//   ~  the writer's hand   ^  the same hand, larger
//   -  a rule              (nothing)  half a line of space
//   @name  a different writer from here on
// A second character of > or | sets the line to the right or the centre.
// A line that begins with + goes on in the second ink, on its own film.
const faces = {
  '#': ['bold 25px Georgia', 34, 1],
  '=': ['15px Georgia', 21, 1],
  '.': ['15px Arial', 20, 0],
  ':': [typed(16), 22, 0],
  '!': [typed(16, 'bold'), 22, 0],
  '~': [23, 29, 0],
  '^': [31, 40, 0],
};
function compose(text, w, who, margin) {
  const rows = [];
  let y = margin + 4;
  for (let line of text.split('\n')) {
    const second = line[0] === '+';
    if (second) line = line.slice(1);
    const kind = line[0];
    if (kind === '@') {
      who = line.slice(1);
      continue;
    }
    if (kind === '-') {
      rows.push({ rule: 1, y: y + 5, second });
      y += 12;
      continue;
    }
    const face = faces[kind];
    if (!face) {
      y += 10;
      continue;
    }
    let s = line.slice(1),
      align = face[2];
    if (s[0] === '>' || s[0] === '|') {
      align = s[0] === '>' ? 2 : 1;
      s = s.slice(1);
    }
    const written = typeof face[0] === 'number';
    y += face[1];
    rows.push({ s, y: y - face[1] * 0.26, font: written ? hand(who, face[0]) : face[0], align, written, second });
  }
  return [rows, y + margin];
}
function set(c, rows, w, margin, second, seed) {
  const r = variation(seed);
  for (const row of rows) {
    // Keep the wobble of a hand the same whichever film is being drawn.
    const dx = row.written ? r(-3, 4) : 0,
      turn = row.written ? r(-0.012, 0.012) : 0;
    if (!row.second !== !second) continue;
    if (row.rule) {
      c.fillRect(margin, row.y, w - 2 * margin, 1.5);
      continue;
    }
    c.font = row.font;
    c.textAlign = ['left', 'center', 'right'][row.align];
    c.save();
    c.translate([margin, w / 2, w - margin][row.align] + dx, row.y);
    c.rotate(turn);
    c.fillText(row.s, 0, 0, w - 2 * margin);
    c.restore();
  }
  c.textAlign = 'left';
}
// stock and ink are the paper and what is on it, ink2 a second pen or a
// rubber stamp. draw(c, w, h, second) adds anything that is not a line of
// words: a box to tick, a stave, a stamp.
export function slip(key, w, { stock = '#f6edd8', ink = '#26221f', ink2, who = key, margin = 26, draw }, text) {
  const name = 'paper-' + key;
  if (textures[name]) return [name, ink2 && name + '+'];
  const [rows, h] = compose(text.replace(/^\n/, ''), w, who, margin);
  const seed = [...key].reduce((v, ch) => (v * 31 + ch.charCodeAt(0)) | 0, 7);
  paper(key, w, h, stock, ink, (c) => {
    set(c, rows, w, margin, false, seed);
    draw?.(c, w, h, false);
  });
  if (ink2)
    paper(key + '+', w, h, null, ink2, (c) => {
      set(c, rows, w, margin, true, seed);
      draw?.(c, w, h, true);
    });
  return [name, ink2 && name + '+'];
}
export const laid = (sheet, x, y, z, wide, yaw) => lay(sheet[0], x, y, z, wide, yaw, sheet[1]);
export const hung = (sheet, x, y, z, wide, yaw, roll, lean) => hang(sheet[0], x, y, z, wide, yaw, roll, sheet[1], lean);

// A rubber stamp, a little out of true.
export function stamp(c, words, x, y, turn = -0.12, size = 22) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.font = 'bold ' + size + 'px Arial';
  c.textAlign = 'center';
  const lines = words.split('|'),
    wide = Math.max(...lines.map((s) => c.measureText(s).width)) + size;
  c.lineWidth = 2.5;
  c.strokeRect(-wide / 2, -size * 1.05, wide, lines.length * size * 1.08 + size * 0.5);
  lines.forEach((s, i) => c.fillText(s, 0, i * size * 1.08));
  c.restore();
  c.textAlign = 'left';
}
export const words = (c, font, s, x, y, max, align = 'left') => {
  c.font = font;
  c.textAlign = align;
  c.fillText(s, x, y, max);
  c.textAlign = 'left';
};
