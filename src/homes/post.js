// Handwritten letters, carbons, receipts and clippings. Each sheet is
// its own little drawing, including older ink, paper folds and revisions.
import { canvas, textures, plane, box, group, pi, line, ring, pole, ball, add } from '../render.js';
import { variation } from '../street-trees.js';
import { stains, ellipse } from '../printshop.js';
import { hand, typed, whose } from '../handwriting.js';
export const leaf = -pi / 2;
const shade = ['#fbedd2', '#faecc8', '#f9f6e8', '#f7df9a', '#d1e1de', '#eee6d6', '#e1ded1', '#faebdf'];
// Styles 1, 2 and 5 are typed or printed; the others are written in the
// hand of `who` (a key as for hand()), or of whoever whose() finds.
export function sheet(key, header, copy, style = 0, draw, who) {
  const name = 'folio-' + key;
  if (textures[name]) return name;
  const seed = [...key].reduce((v, c) => (v * 31 + c.charCodeAt(0)) | 0, 19);
  const lines = copy.split('|');
  canvas(
    name,
    720,
    564,
    (c, w, h) => {
      const r = variation(seed),
        print = style === 1 || style === 2 || style === 5,
        ink = ['#2c4458', '#392d27', '#162c43', '#273041', '#162b42', '#2b2721', '#443c42', '#59273d'][style],
        writer = who ?? whose(key, copy);
      c.fillStyle = shade[style];
      c.fillRect(0, 0, w, h);
      const washed = c.createLinearGradient(0, 0, w * 0.771, h);
      washed.addColorStop(0, '#fffff300');
      washed.addColorStop(0.81, '#85561517');
      washed.addColorStop(1, '#48250624');
      c.fillStyle = washed;
      c.fillRect(0, 0, w, h);
      if (style === 3 || style === 6) {
        c.fillStyle = style === 6 ? '#67522d13' : '#bd792432';
        c.fillRect(0, 0, w, 74);
      } else if (style === 2 || style === 5) {
        c.fillStyle = style === 2 ? '#194669' : '#332921';
        c.fillRect(9, 9, w - 18, 93);
      } else if (style === 4 || style === 0) {
        c.fillStyle = '#43658826';
        for (let y = 105; y < 554; y += 54) c.fillRect(19, y, 679, 2);
        c.fillStyle = '#95302461';
        c.fillRect(40, 23, 2, h - 45);
      } else {
        c.lineWidth = style === 7 ? 5 : 2;
        c.strokeStyle = style === 7 ? '#995541' : '#85521a99';
        c.strokeRect(21, 21, w - 42, h - 42);
      }
      c.fillStyle = style === 2 || style === 5 ? '#fff7d8' : print ? '#8b3325' : ink;
      c.font = print ? 'bold 49px Georgia' : style === 6 ? typed(42) : hand(writer, 50);
      c.fillText(header, 49, 74, 620);
      const dy = Math.min(72, 407 / lines.length);
      c.fillStyle = ink;
      let size = Math.min(dy * 0.79, 54);
      c.font = style === 1 ? typed(size) : print ? 'bold ' + size + 'px ' + (style === 2 ? 'Arial' : 'Georgia') : hand(writer, size);
      lines.forEach((line, i) => {
        c.save();
        c.translate(56 + (print ? 0 : r(-8, 10)), 123 + dy * (i + 0.61));
        c.rotate(print ? 0 : r(-0.02, 0.018));
        c.fillText(line, 0, 0, 610);
        c.restore();
      });
      if (style !== 3)
        for (const x of [r(317, 402), r(210, 262)]) {
          c.save();
          if (x < 300) {
            c.translate(w, 0);
            c.rotate(pi / 2);
          }
          const g = c.createLinearGradient(x - 34, 0, x + 45, 0);
          for (let [t, a] of [
            [0, '#80602300'],
            [0.481, '#61351529'],
            [0.5, '#fffdee97'],
            [0.61, '#fffdf54a'],
            [1, '#fffdf500'],
          ])
            g.addColorStop(t, a);
          c.fillStyle = g;
          c.fillRect(x - 33, 0, 78, w);
          c.restore();
        }
      if (Math.abs(seed) % 4 === 2)
        for (let j = 0; j < 41; j++) {
          c.beginPath();
          let t = r(0, 6.22);
          c.strokeStyle = '#8943161a';
          c.lineWidth = r(1, 6);
          c.arc(651, 471, r(132, 146), t, t + r(0.08, 1.04));
          c.stroke();
        }
      stains(c, r, 3700, w, h);
      draw?.(c, r);
    },
    false,
    lines.length > 5 ? 181000 : 115000,
  );
  return name;
}
export function note(key, x, y, z, w, ry, header, copy, style = 0, draw, who) {
  const h = w * 0.783;
  box(x, y + 0.0006, z, w, 0.0012, h, 0xe7d6b8, 'white', ry);
  plane(x, y + 0.00128, z, w, h, 0xffffff, sheet(key, header, copy, style, draw, who), ry, leaf, 0, 'sign');
}
export function pinned(key, x, y, z, w, yaw, header, copy, style = 0, angle = 0, draw, who) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      box(0, 0, 0, w, w * 0.783, 0.0014, 0xead7b4);
      plane(0, 0, 0.00078, w, w * 0.783, 0xffffff, sheet(key, header, copy, style, draw, who), 0, 0, 0, 'sign');
      line(0, w * 0.349, 0, 0, w * 0.349, 0.006, 0.0031, 0x888c89);
      ball(0, w * 0.35, 0.006, 0.009, 0.01, 0.008, 0xc35238);
    },
    1,
    0,
    angle,
  );
}
export function envelope(x, y, z, yaw, to, color = 0xf1dcb4) {
  group(x, y, z, yaw, () => {
    box(0, 0.0015, 0, 0.224, 0.003, 0.113, color);
    for (const s of [-1, 1]) line(s * 0.11, 0.0033, -0.056, 0, 0.0033, 0.019, 0.00056, 0x97734f);
    if (!to) return;
    const id = 'post-' + to;
    if (!textures[id])
      canvas(id, 574, 291, (c, w, h) => {
        c.fillStyle = '#f2e1bc';
        c.fillRect(0, 0, w, h);
        c.font = hand('letter to ' + to, 34);
        c.fillStyle = '#34475a';
        c.fillText(to, 85, 156, 383);
        c.font = '21px Courier';
        c.fillText('NEW YORK  •  NY  10014', 136, 200);
        c.fillStyle = '#792e23';
        c.fillRect(472, 14, 71, 75);
        c.fillStyle = '#e4c9ad';
        c.font = '46px Georgia';
        c.fillText('✶', 483, 63);
        c.font = '12px Arial';
        c.fillText('U.S.  POST', 479, 83);
        c.strokeStyle = '#47251bc0';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(437, 68, 48, 0, 7);
        c.stroke();
        c.font = '15px Arial';
        c.fillStyle = '#694737';
        c.fillText('OCT 26', 408, 72);
        for (let j = 0; j < 5; j++) {
          c.beginPath();
          c.moveTo(483, 41 + j * 13);
          c.quadraticCurveTo(534, 29 + j * 13, 569, 50 + j * 13);
          c.stroke();
        }
      });
    plane(0, 0.0042, 0, 0.224, 0.113, 0xffffff, id, 0, leaf, 0, 'sign');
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
