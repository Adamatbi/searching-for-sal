// 100 drawings per texture. Store the tile address in each instance's
// colour so the entire run fits in one draw, even across tilted piles.
import { canvas, textures, plane, pi, box, wall, group, solid, line, ball } from './render.js';
import { label, cream, iron } from './block.js';
import { variation } from './street-trees.js';
export function editions(key, draw, size = 128, n = 100) {
  if (textures[key]) return;
  canvas(
    key,
    10 * size,
    10 * size,
    (c, w, h) => {
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate((i % 10) * size, Math.floor(i / 10) * size);
        c.scale(size / 240, size / 240);
        c.beginPath();
        c.rect(0, 0, 240, 240);
        c.clip();
        draw(c, i, variation(1471 + 577 * i));
        c.restore();
      }
    },
    false,
    100 * size * size,
  );
}
export function plate(key, i, x, y, z, w, h, yaw = 0, rx = 0, rz = 0) {
  plane(x, y, z, w, h, i % 100, key, yaw, rx, rz, 'edition');
}
export function print(x, y, z, w, h, map, yaw = 0, rx = 0, rz = 0, mode = 'sign') {
  plane(x, y, z, w, h, 0xffffff, map, yaw, rx, rz, mode);
}
// A two-ink print or a slip that can be reused in other rooms.
export function paper(id, words, w, h, bg = '#fff2cc', fg = '#2a1c17', font = 'Georgia') {
  return label(id, words, bg, fg, font, w / h);
}
export function paperOnWall(key, words, x, y, z, w, h, bg, fg, font, ry = 0, rz = 0) {
  print(x, y, z, w, h, paper(key, words, w, h, bg, fg, font), ry, 0, rz);
}
export function flat(key, words, x, y, z, w, h, bg, fg, font, ry = 0) {
  print(x, y, z, w, h, paper(key, words, w, h, bg, fg, font), ry, -pi / 2);
}
export function ellipse(c, x, y, w, h, col, yaw = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, yaw, 0, pi * 2);
  c.fill();
}
export function ink(c, color, font, text, x, y, w = 221, align = 'left') {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y, w);
}
export function stains(c, r, n = 600, w = 240, h = 240) {
  for (let j = 0; j < n; j++) {
    c.fillStyle = j % 2 ? '#fbebcb45' : '#18150a3f';
    c.fillRect(r(0, w), r(0, h), r(0.6, 3.3), r(0.6, 2.4));
  }
}
// A carton with scored fold lines. The tape is at the bottom and a
// shipping label runs over one torn flap.
export function shipping(x, z, yaw, w = 0.448, d = 0.411, h = 0.359, tint = 0xad7a4c, closed = false) {
  group(x, 0, z, yaw, () => {
    solid(0, h / 2, 0, w, h, d);
    for (let s of [-1, 1]) {
      box(s * (w / 2 - 0.005), h / 2, 0, 0.01, h, d, tint);
      box(0, h / 2, (d / 2 - 0.004) * s, w - 0.012, h, 0.009, tint);
      if (!closed) {
        box((w / 2 + 0.027) * s, h + 0.049, 0, 0.116, 0.007, d, tint, 'white', 0, 0, s * 1.09);
        box(0, h + 0.051, (d / 2 + 0.053) * s, w - 0.012, 0.007, 0.151, tint, 'white', 0, -s * 0.774);
      } else box(0, h, (d / 4) * s, w, 0.011, d / 2 - 0.003, tint);
    }
    box(0, 0.059, d / 2 + 0.001, 0.084, 0.118, 0.002, 0xe4bb86);
    if (closed) {
      box(0, h + 0.006, 0, w, 0.001, 0.066, 0xdeb481);
      flat(
        'parcelRef',
        'FROM:  MERCER DISTRIBUTION|330 W 13 ST • NY  10014|PKG  1  OF  2',
        -0.061,
        h + 0.007,
        0,
        0.161,
        0.108,
        '#e8dbc5',
        '#261f13',
        'Arial',
        0.078,
      );
    }
    paperOnWall(
      'cartonLot',
      '↑   THIS SIDE UP   ↑|DO NOT STACK OVER 4',
      w * 0.152,
      h * 0.68,
      d / 2 + 0.001,
      0.151,
      0.081,
      '#ded4bc',
      '#2e241c',
      'Arial',
      0,
      -0.049,
    );
  });
}
export function till(x, y, z, scale = 1, tint = 0xe7dbc4, sale = '15.25') {
  group(
    x,
    y,
    z,
    0,
    () => {
      box(0, 0.052, 0, 0.452, 0.104, 0.429, tint);
      box(0, 0.083, 0.216, 0.183, 0.011, 0.007, iron);
      box(0, 0.191, -0.071, 0.418, 0.171, 0.271, tint, 'white', 0, -0.192);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 10; j++)
          box(
            (j - 4.5) * 0.035,
            0.154 + 0.0057 * i,
            0.052 + 0.029 * i,
            0.03,
            0.031,
            0.027,
            j === 9 ? 0x863127 : j < 4 ? 0xccc1a9 : iron,
            'white',
            0,
            -0.192,
          );
      box(0, 0.231, -0.219, 0.311, 0.062, 0.016, dark);
      box(0.104, 0.306, -0.136, 0.159, 0.084, 0.092, dark);
      paperOnWall('cashier' + sale, '  ' + sale, 0.104, 0.306, -0.089, 0.147, 0.066, '#192822', '#84f8aa', 'Courier');
      box(-0.114, 0.264, -0.116, 0.141, 0.086, 0.091, iron);
      box(-0.115, 0.334, -0.107, 0.091, 0.074, 0.002, cream, 'white', 0, 0.083);
    },
    scale,
  );
}
const dark = 0x202123;

// Gelatin silver prints from one small contact sheet. One exposure
// can turn up as a framed enlargement and a scuffed wallet picture.
export function photograph(i, x, y, z, width, yaw = 0, pitch = 0, roll = 0) {
  plane(x, y, z, width, width, i, 'neighbours', yaw, pitch, roll, 'silverprint');
}
export function framed(i, x, y, z, w, yaw = 0, color = 0x53301d, roll = 0) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      box(0, 0, 0, w, w, 0.038 * w, color, 'wood');
      box(0, 0, 0.022 * w, 0.926 * w, 0.926 * w, 0.009 * w, 0xf4ebd8);
      photograph(i, 0, 0.016 * w, 0.027 * w, 0.791 * w);
    },
    1,
    0,
    roll,
  );
}

// A pair of paws in a surface deposit. One canvas unit per mm.
export function tracks(c, x, y, heading, n, step) {
  c.save();
  c.translate(x, y);
  c.rotate(heading);
  c.globalCompositeOperation = 'destination-out';
  for (let j = 0; j < n; j++) {
    const s = j % 2 ? 1 : -1;
    c.save();
    c.translate(s * 9, -j * step);
    c.rotate(s * 0.17 + Math.sin(j) * 0.09);
    for (let back = 0; back < 2; back++) {
      const dx = back * 2 * s,
        dy = back * 13;
      ellipse(c, dx, dy, 2.67, back ? 4.03 : 2.86, '#000a');
      for (let toe = 0; toe < 4 + back; toe++) {
        const a = (toe - 1.5 - 0.5 * back) * 0.49;
        ellipse(c, dx + Math.sin(a) * 5.1, dy - Math.cos(a) * (5.4 + back), 0.95, 1.56, '#000c', a);
      }
    }
    c.restore();
  }
  c.restore();
}
