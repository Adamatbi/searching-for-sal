import { canvas } from './render.js';

// Textures cover 2.4 m. The narrow band at the top of a brick and the
// bottom of the mortar joint give the bump shader a real raked edge.
export const bondScale = {
  saloonTin: 1 / 0.61,
  oldTin: 1 / 0.61,
  fieldRed: 1 / 2.4,
  tapestry: 1 / 2.4,
  flemish: 1 / 2.4,
  lime: 1 / 2.4,
  ashlar: 1 / 2.4,
  fishScale: 1 / 1.92,
};
function generator(s) {
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function face(name, seed) {
  const ashlar = name === 'ashlar',
    buff = name === 'tapestry',
    white = name === 'lime';
  const base = white ? [237, 232, 224] : ashlar ? [171, 149, 130] : buff ? [225, 224, 212] : [206, 133, 103];
  const light = white || buff;
  const n = ashlar ? 3 : 12,
    rows = ashlar ? 6 : 36;
  canvas(
    name,
    768,
    768,
    (c, w, h) => {
      const random = generator(seed);
      const W = w / n,
        H = h / rows,
        joint = ashlar ? 1.53 : H * (white ? 0.087 : 0.125);
      const color = (v, glaze) =>
        'rgb(' + base.map((q, i) => Math.max(0, Math.round(q * v * (1 + glaze * i)))).join(',') + ')';
      c.fillStyle = ashlar ? '#493930' : white ? '#bcb7ab' : buff ? '#938675' : '#ad9d8b';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) {
        const half = name === 'flemish',
          header = name === 'fieldRed' && j % 6 === 0;
        let k = 0;
        for (let x = -W * (j % 2) * (half ? 0.75 : 0.5); x < w - 0.01; ) {
          const short = header || (half && k++ % 2 === 1);
          const ww = (short ? 0.5 : 1) * W;
          const grit = (random() - 0.5) * joint * 0.39;
          const y = j * H + grit;
          let v = (white ? 0.965 : 0.899) + random() * (light ? 0.122 : 0.241);
          if (short) v *= random() * 0.164 + 0.693;
          const glaze = (random() - 0.5) * 0.091;
          const a = x + joint * 0.5,
            b = y + joint * 0.53,
            d = ww - joint,
            e = H - joint;
          c.fillStyle = color(v, glaze);
          c.beginPath();
          c.roundRect(a, b, d, e, 0.6 + 0.75 * random());
          c.fill();
          c.fillStyle = '#fff1da57';
          c.fillRect(a, b, d, 0.83);
          c.fillStyle = '#1e0d0a6b';
          c.fillRect(a, b + e - 1.41, d, 1.72);
          c.fillStyle = '#382b222d';
          c.fillRect(a, b, 1.02, e);
          for (let split = 0; split < (ashlar ? 86 : 6); split++) {
            c.fillStyle = random() < 0.67 ? '#321b1019' : '#fff1c71f';
            c.fillRect(
              a + random() * (d - 6),
              b + random() * (e - 1),
              0.553 + random() * 6,
              1 + random() * 2.06,
            );
          }
          // Remnants of whitewash and a few flaked faces in the soft stone.
          if ((white || ashlar) && random() < 0.18) {
            const cx = a + random() * d,
              cy = b + random() * e,
              r = (ashlar ? 28 : 5) * random();
            for (let f = 0; f < 22; f++) {
              const angle = random() * 6.283;
              c.fillStyle = white ? '#79473756' : '#66463a4a';
              c.fillRect(
                cx + r * Math.cos(angle) * random(),
                cy + r * 0.5 * Math.sin(angle) * random(),
                random() * r * 0.6,
                random() * r * 0.35,
              );
            }
          }
          x += ww;
        }
      }
      const pixels = c.getImageData(0, 0, w, h);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const grain = (random() - 0.5) * (light ? 21 : 34);
        for (let j = 0; j < 3; j++) pixels.data[i + j] += grain;
      }
      c.putImageData(pixels, 0, 0);
    },
    true,
    ashlar ? 175000 : 372000,
  );
}
export function masonry() {
  for (const [k, name] of ['fieldRed', 'tapestry', 'ashlar', 'flemish', 'lime'].entries())
    face(name, 5101 + k * 441);
  canvas(
    'fishScale',
    512,
    512,
    (c, w, h) => {
      const r = generator(5392);
      c.fillStyle = '#37313c';
      c.fillRect(0, 0, w, h);
      for (let j = -2; j < 10; j++)
        for (let k = -1; k < 8; k++) {
          const x = (k + 0.5 + 0.5 * (j % 2)) * 64,
            y = (h * j) / 10;
          const v = 100 + r() * 33;
          c.fillStyle = 'rgb(' + (v - 17) + ',' + (v - 23) + ',' + (v + 8) + ')';
          c.strokeStyle = '#252533';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(x - 32, y);
          c.lineTo(x + 32, y);
          c.arc(x, y + 37, 32, 0, Math.PI);
          c.closePath();
          c.fill();
          c.stroke();
          c.strokeStyle = '#f8fcfe44';
          c.lineWidth = 1;
          c.beginPath();
          c.arc(x, y + 37, 30, 0.1, 3.04);
          c.stroke();
          c.fillStyle = '#00000017';
          c.fillRect(x - 30, y + 8, 60, 13);
        }
    },
    true,
    182000,
  );
}
