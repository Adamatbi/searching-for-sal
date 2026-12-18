// The small print of Lenox Books on one sheet: drawer labels, catalogue
// cards, flyleaves, spines, the card in the typewriter, the joiner's
// pencil under the desk, the fine print of the wormed book. One byte a
// texel, one ink; a label is the ink alone, laid over a patch of paper.
import { add, group, lettering, plane, textures } from '../render.js';

const cells = new Map(),
  S = 112,
  N = 10;
// 'aspect' is the label's width over its height; 'paint' draws it in white
// on a sheet 'w' by 'h' whose area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The Lenox sheet is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.lenoxSheet) return;
  lettering(
    'lenoxSheet',
    N * S,
    N * S,
    null,
    0x2a211c,
    (c) => {
      for (const [i, aspect, paint] of cells.values()) {
        const w = 240 * Math.sqrt(aspect),
          h = 240 / Math.sqrt(aspect);
        c.save();
        c.translate((i % N) * S, Math.floor(i / N) * S);
        c.scale(S / w, S / h);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// The sheet is drawn at the first tag(): every cell() comes before it.
// A label 'w' wide with its middle at (x, y, z), facing +z before the turns.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No Lenox label called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'lenoxSheet', rx, yaw, rz, 'edition');
}
// The same on a patch of paper.
export function slip(key, x, y, z, w, paper = 0xf3e6c8, yaw = 0, rx = 0, rz = 0, margin = 1.08) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * margin, (w / aspect) * margin, paper);
      tag(key, 0, 0, 0.0006, w);
    },
    1,
    rx,
    rz,
  );
}
