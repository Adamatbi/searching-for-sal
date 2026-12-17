import { box, add, ring, line, plane, group, pi, canvas } from './render.js';
import { brass, cream, iron, glow, label } from './block.js';

// Built in the local coordinates of the grocer's frontage. Layers of old
// paint, curling ivy and tiny ads on the corner post.
export function trim() {
  let seed = 839;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  canvas('paint', 240, 1024, (c, w, h) => {
    c.fillStyle = '#21574e';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 1800; j++) {
      const x = random() * w,
        y = random() * h,
        d = Math.abs(x - 120) > 109 || y > 890;
      c.fillStyle = d ? (j % 5 ? '#eed7a44a' : '#341716ae') : j % 2 ? '#07252538' : '#557e5d40';
      c.fillRect(x, y, (d ? 6 : 1) * random(), random() * (d ? 9 : 41));
    }
    for (let j = 0; j < 25; j++) {
      c.lineWidth = 1.8;
      c.strokeStyle = '#bdc3ac66';
      c.beginPath();
      c.moveTo(71 + random() * 21, 636 + random() * 26);
      c.lineTo(151 + random() * 21, 664 + random() * 26);
      c.stroke();
    }
  });
  canvas('creeper', 128, 128, (c) => {
    c.fillStyle = '#b9bd83';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#fdfeb3';
    c.lineWidth = 2;
    for (let j = 0; j < 9; j++)
      for (let x of [-1, 1]) {
        c.beginPath();
        c.moveTo(64, 133 - j * 14);
        c.lineTo(64 + x * 62, 81 - j * 13);
        c.stroke();
      }
    c.fillRect(62, 0, 4, 127);
  });
  for (let s of [-1, 1]) {
    const x = s * 4.73;
    plane(x, 1.94, 0.282, 0.481, 3.84, 0xffffff, 'paint');
    for (let k of [-1, 1]) box(x + k * 0.207, 1.91, 0.293, 0.014, 3.75, 0.035, 0x29594a);
    for (let y of [0.14, 0.627, 2.296]) box(x, y, 0.327, 0.487, 0.027, 0.039, brass);
    for (let i = 0; i < 13; i++) {
      let X = x - 0.332 + random() * 0.666,
        Y = 3.79 + random() * 0.39;
      const length = i === 0 ? 2.5 : random() * 0.9 + 0.197;
      if (i === 0) X = x + s * 0.24;
      const dz = 0.364 + random() * 0.125;
      if (i === 0 && s === -1) X -= 0.16;
      for (let j = 0; j < length / 0.062; j++) {
        const u = X + 0.031 * Math.cos(i + j * 0.312),
          v = Y - j * 0.062;
        if (j)
          line(u, v, dz, X + 0.031 * Math.cos(i + (j - 1) * 0.312), v + 0.062, dz, 0.0037, 0x49351e, 'twig');
        const r = random() * 0.084 + 0.087;
        add(
          'spear',
          u,
          v,
          dz,
          r * 0.77,
          0.053,
          r,
          [0x6d8640, 0x3d7138, 0x7e963a, 0x30543a][j % 4],
          'creeper',
          0.86 + random() * 0.66,
          random() * 2.74 - 1.37,
          random() * 2.7 - 1.35,
          'petal',
        );
      }
    }
  }
  for (const [x, y, angle, title, color] of [
    [-4.772, 1.108, 0.07, 'WEST SIDE|Jazz Night|8 PM', '#90351c'],
    [-4.64, 0.958, -0.035, 'Taxi|8G47', '#e7b64d'],
    [-4.84, 0.793, -0.219, 'LOST|KEYS', '#455465'],
  ]) {
    plane(
      x,
      y,
      0.295,
      0.126,
      0.147,
      0xffffff,
      label('sticker' + title, title, color, '#fff4d5', 'Georgia', 0.86),
      0,
      0,
      angle,
    );
  }
  for (let x of [-4.15, -1.85, 1.82, 4.15]) {
    // Brass gooseneck lights and their round wall plates.
    add('pole', x, 2.515, 0.093, 0.194, 0.07, 0.194, iron, 'white', pi / 2);
    for (let k = 0; k < 9; k++) {
      const t = (k * pi) / 9;
      line(
        x,
        2.512 + 0.144 * Math.sin(t),
        0.123 + 0.021 * k,
        x,
        2.512 + 0.144 * Math.sin(t + pi / 9),
        0.144 + 0.021 * k,
        0.018,
        brass,
      );
    }
    add('cap', x, 2.501, 0.316, 0.294, 0.116, 0.294, 0x19372f);
    add('ball', x, 2.418, 0.316, 0.113, 0.107, 0.113, cream, 'white', 0, 0, 0, 'glow');
    glow(x, 2.387, 0.327, 0.54);
  }
  for (let j = 0; j < 4; j++) {
    const x = 0.573 + j * 1.52;
    for (let y of [0.14, 0.61]) box(x, y, 0.122, 1.272, 0.035, 0.021, 0x448378);
    for (let k of [-1, 1]) box(x + k * 0.622, 0.381, 0.122, 0.036, 0.476, 0.021, 0x448378);
    for (let i = 0; i < 6; i++) box(x - 0.48 + i * 0.19, 0.366, 0.115, 0.004, 0.443, 0.006, 0x122e25);
  }
}
