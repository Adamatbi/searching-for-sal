import { hand } from '../handwriting.js';
import { box, ball, pole, line, plane, ring, canvas, add, group, textures, pi } from '../render.js';
import { sheet } from './post.js';
const archive = RESIDENTS;
export const second = ['ruth', 'lou', 'iris', 'sol', 'mina', 'june', 'artie', 'ed'];
export const upper = [
  ['architect', 'theo'],
  ['zoe', 'ken'],
  ['sun', 'joe', 'littlelou', 'robin'],
  ['park'],
  ['jules', 'imani'],
  ['fern'],
  ['otis', 'bea'],
  ['vera'],
  ['ari', 'luis'],
  ['celeste'],
  ['kay', 'rosie'],
  ['hal', 'mel'],
  ['gia', 'gita'],
  ['dee'],
  ['nina', 'lights'],
  ['asha'],
];
// The two volumes on the Parks' shelves are drawn by the children.
export function household(n, s) {
  const list = upper[n];
  if (n === 2) return s === 1 ? list.slice(2) : list.slice(0, 2);
  if ([0, 1, 4, 6, 10, 11, 14].includes(n)) return [list[Number(s === 1)]];
  return list;
}
const cream = 0xffeac5,
  ink = 0x252523,
  brass = 0xc98c39;
const styles = {
  lou: 0,
  iris: 1,
  sol: 2,
  mina: 3,
  june: 4,
  artie: 5,
  ed: 6,
  architect: 1,
  theo: 7,
  zoe: 4,
  ken: 5,
  sun: 1,
  joe: 6,
  littlelou: 8,
  robin: 3,
  park: 8,
  jules: 2,
  imani: 7,
  fern: 7,
  otis: 0,
  bea: 8,
  vera: 0,
  ari: 4,
  luis: 2,
  celeste: 3,
  kay: 5,
  rosie: 3,
  hal: 5,
  mel: 1,
  gia: 8,
  gita: 2,
  dee: 1,
  nina: 4,
  lights: 2,
  asha: 9,
};
const index = Object.keys(styles);
export function artFor(key, variant = 0) {
  if (!archive[key]) return 'print0';
  const id = 'edition' + key + variant;
  if (textures[id]) return id;
  const [name, , , , ink] = archive[key],
    i = index.indexOf(key),
    style = (styles[key] + 3 * variant) % 10;
  let seed = 13 + i * 30111 + variant * 79;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const night = '#14222e',
    paper = '#ffeac3',
    rust = '#bd4226',
    gold = '#f3ab39';
  const colors = [night, paper, ink, rust, gold, '#429089'];
  canvas(id, 360, 480, (c, w, h) => {
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const oval = (x, y, w, h, color, angle = 0) => {
      c.beginPath();
      c.ellipse(x, y, w, h, angle, 0, 2 * pi);
      c.fillStyle = color;
      c.fill();
    };
    const shape = (color, ...points) => {
      c.beginPath();
      for (let j = 0; j < points.length; j += 2) c.lineTo(points[j], points[j + 1]);
      c.fillStyle = color;
      c.fill();
    };
    const word = (str, font, x, y, color, m = 307) => {
      c.font = font;
      c.fillStyle = color;
      c.textAlign = 'center';
      c.fillText(str, x, y, m);
    };
    const dark = [0, 1, 2, 4, 9].includes(style);
    rect(0, 0, w, h, dark ? night : paper);
    c.save();
    c.beginPath();
    c.rect(12, 12, 336, 458);
    c.clip();
    switch (style) {
      case 0: {
        // Ferry silhouettes and two woodcut plates for the waves.
        rect(0, 0, w, 230, ink);
        oval(90 + rand() * 150, 122, 61, 61, gold);
        for (let k = 0; k < 32; k++) {
          const x = k * 12,
            top = 140 + rand() * 70;
          rect(x, top, 14, 231 - top, night);
        }
        c.translate(30 + rand() * 40, 211);
        shape(paper, 0, 0, 245, -6, 209, 37, 38, 37);
        rect(43, -37, 135, 33, paper);
        rect(73, -67, 26, 30, rust);
        for (let k = 0; k < 9; k++) oval(53 + 14 * k, -22, 4, 5, night);
        for (let k = 0; k < 130; k++)
          rect(rand() * 395 - 68, 42 + rand() * 113, rand() * 41, 2, k % 3 ? ink : paper);
        break;
      }
      case 1: {
        // One lit window among unlit tenements.
        const light = (rand() * 32) | 0;
        rect(0, 0, w, h, ink);
        for (let k = 0; k < 32; k++) {
          const x = (k % 4) * 85 + 29,
            y = Math.floor(k / 4) * 49 + 1;
          rect(x, y, 53, 44, night);
          rect(x - 3, y + 42, 59, 3, '#0005');
          rect(x + 5, y + 3, 43, 37, k === light ? gold : '#ffffff1c');
          rect(x + 26, y, 3, 41, night);
          rect(x, y + 17, 51, 3, night);
          if (k === light) {
            oval(x + 14, y + 28, 5, 6, night);
            oval(x + 14, y + 39, 8, 7, night);
          }
        }
        rect(0, 388, w, 92, night);
        break;
      }
      case 2:
      case 9: {
        if (style === 9) for (let k = 0; k < 233; k++) oval(rand() * w, rand() * 376, 1, 1, paper);
        c.translate(128 + rand() * 90, 171 + rand() * 78);
        c.rotate(rand() * pi);
        for (let k = 0; k < 14; k++) {
          const r = 21 + k * 11;
          c.strokeStyle = colors[(k + i) % 6];
          c.lineWidth = style === 2 ? 9 : 1;
          c.beginPath();
          c.arc(0, 0, r, rand(), pi + rand() * pi);
          c.stroke();
          oval(r, 0, 4 + k * 0.47, 4 + k * 0.47, colors[1 + (k % 5)]);
          c.rotate(0.234 * k);
        }
        oval(0, 0, 26, 26, gold);
        break;
      }
      case 3: {
        // Paper cuts, pinned at the shoulder.
        c.translate(176, 206);
        c.rotate((rand() - 0.5) * 0.62);
        shape(
          ink,
          -108,
          -87,
          -31,
          -126,
          31,
          -126,
          108,
          -87,
          123,
          89,
          80,
          88,
          61,
          -49,
          71,
          142,
          -71,
          142,
          -61,
          -49,
          -77,
          96,
          -118,
          98,
        );
        shape(night, -36, -123, -9, -65, 0, -18, 27, -80, 38, -124, 0, -112);
        rect(-4, -19, 7, 158, rust);
        for (let k = 0; k < 6; k++) oval(7, 5 + k * 22, 4, 4, gold);
        rect(25, 53, 33, 6, paper);
        break;
      }
      case 4: {
        // Jazz sleeve, misregistered inks.
        for (let k = 0; k < 7; k++) {
          c.save();
          c.translate(30 + 49 * k, 69 + rand() * 148);
          c.rotate(rand() - 0.5);
          rect(-13, 0, 24, 161, k % 2 ? ink : gold);
          oval(0, 151, 20, 21, rust);
          oval(2, 142, 18, 19, paper);
          c.restore();
        }
        for (let k = 0; k < 5; k++) rect(17, 70 + 9 * k, 324, 2, paper);
        break;
      }
      case 5: {
        const letters = name.replaceAll(' ', '');
        for (let k = 0; k < 9; k++) {
          const x = 65 + (k % 3) * 114,
            y = 119 + Math.floor(k / 3) * 119;
          word(letters[k % letters.length], 'bold 141px Georgia', x + 2, y + 3, rust);
          word(letters[k % letters.length], 'bold 141px Georgia', x, y, k % 2 ? ink : night);
        }
        break;
      }
      case 6: {
        rect(0, 0, 360, 368, ink);
        shape(paper, 180, 345, 19, 181, 180, 22, 341, 181);
        shape(ink, 180, 338, 26, 181, 180, 29, 334, 181);
        oval(180, 181, 74, 74, paper);
        for (const s of [-1, 1])
          for (let k = 0; k < 15; k++) {
            const y = (k - 7) * 8;
            rect(178 + s * (36 + y * y * 0.006), 181 + y, 9, 3, rust);
          }
        break;
      }
      case 7: {
        c.translate(176, 355);
        c.rotate((rand() - 0.5) * 0.24);
        rect(-3, -276, 6, 294, night);
        for (let k = 0; k < 5; k++)
          for (const a of [-1, 1]) {
            const y = -24 - k * 57;
            oval(a * 55, y - 24, 68 - k * 4, 27 - k * 2, k % 2 ? ink : '#306540', -a * 0.56);
            shape(paper, 0, y + 7, a * 99, y - 53, 0, y + 12);
          }
        oval(0, -277, 29, 32, rust);
        break;
      }
      case 8: {
        for (let j = 0; j < 7; j++)
          for (let k = 0; k < 6; k++) {
            c.save();
            c.translate(44 + k * 54, 41 + j * 50);
            c.rotate((Math.floor(rand() * 4) * pi) / 2);
            shape(colors[(i + k + j) % 6], -27, -27, 27, 27, 27, -27);
            shape(ink, -18, 5, 0, -14, 15, 5);
            c.restore();
          }
        break;
      }
    }
    c.restore();
    // Iris Mora's screenprints: numbered and signed in pencil, no title.
    const fg = dark ? paper : night;
    c.globalAlpha = 0.8;
    c.font = hand('iris', 24, 'pencil');
    c.fillStyle = fg;
    c.textAlign = 'left';
    c.fillText(((i * 7 + variant * 13) % 40) + 1 + '/40', 24, 458);
    c.textAlign = 'right';
    c.fillText('I. Mora', 336, 458);
    c.textAlign = 'left';
    c.globalAlpha = 1;
    for (let k = 0; k < 2700; k++)
      rect(rand() * 360, rand() * 480, rand() * 3, rand() * 5, k % 2 ? '#fff2' : '#0002');
  });
  return id;
}
// What is printed on the top ticket of a stack, by household.
const stubs = {
  zoe: '#STUDIO RECITAL • CELLO|=Room 309, 122nd St. at Broadway|=Sun. Dec. 6, 3 p.m. • No charge',
  sun: '#P.S. 3 • GRADE 3 • ROOM 214|=Pier 46, Thurs. Nov. 5, 9:15–1|=CHAPERONE',
  asha: '#P.S. 3 SPRING AUCTION|=Lot 16 • One hour at the telescope|=Opening bid $40',
  luis: '#GRAND CENTRAL OYSTER BAR|=Lower level, Grand Central|=Good for two',
  lights: '#ORCHESTRA   ROW K|=Seats 5 and 7|=Late seating at the first pause',
  kay: '#GOOD FOR ONE VOTE|=Short Lease Tenants’ Assn.|=Mon. Nov. 2, 7 p.m.',
};
function object(kind, tint, key) {
  if (kind === 'specs') {
    for (const s of [-1, 1]) {
      ring(0.037 * s, 0.021, 0, 0.029, 0.0025, brass);
      line(0.064 * s, 0.024, 0, 0.06 * s, 0.004, -0.117, 0.0023, ink);
    }
    line(-0.01, 0.023, 0, 0.01, 0.023, 0, 0.0023, brass);
  } else if (kind === 'radio') {
    box(0, 0.082, 0, 0.254, 0.164, 0.092, tint, 'wood');
    for (let k = 0; k < 14; k++) box(-0.108 + k * 0.009, 0.081, 0.048, 0.005, 0.116, 0.006, brass);
    box(0.071, 0.113, 0.048, 0.079, 0.044, 0.005, cream);
    for (let i = 0; i < 12; i++) box(0.04 + 0.0055 * i, 0.113, 0.052, 0.001, 0.021, 0.004, ink);
    for (const s of [-1, 1])
      add('pole', 0.071 + s * 0.023, 0.049, 0.054, 0.036, 0.022, 0.036, ink, 'white', pi / 2);
    line(-0.089, 0.164, 0, 0.081, 0.39, 0, 0.0027, brass);
  } else if (kind === 'film') {
    for (let j = 0; j < 2; j++) {
      const x = j * 0.081 - 0.044;
      pole(x, 0.032, 0, 0.031, 0.064, ink);
      pole(x, 0.032, 0, 0.032, 0.05, j ? 0xffae23 : tint);
      pole(x, 0.068, 0, 0.033, 0.01, ink);
      pole(x, 0.076, 0, 0.01, 0.012, brass);
      for (let k = 0; k < 3; k++) box(x, 0.018 + k * 0.012, 0.032, 0.031, 0.004, 0.003, ink);
    }
    box(0.013, 0.002, 0.048, 0.16, 0.002, 0.031, 0x572e22, 'white', 0.085);
    for (let i = 0; i < 5; i++)
      box(-0.051 + 0.032 * i, 0.003, 0.053 - 0.0027 * i, 0.027, 0.001, 0.021, 0x241b18);
  } else if (kind === 'spools') {
    for (let j = -1; j <= 1; j++) {
      for (const y of [0.006, 0.113]) pole(j * 0.083, y, 0, 0.04, 0.012, cream);
      for (let i = 0; i < 14; i++)
        pole(j * 0.083, 0.014 + 0.007 * i, 0, 0.034, 0.008, [tint, 0xd59724, 0x663638][j + 1]);
      pole(j * 0.083, 0.12, 0, 0.012, 0.005, ink);
    }
  } else if (kind === 'teapot') {
    ball(0, 0.069, 0, 0.159, 0.145, 0.156, tint);
    pole(0, 0.132, 0, 0.053, 0.021, brass);
    ball(0, 0.153, 0, 0.029, 0.033, 0.029, ink);
    line(-0.054, 0.066, 0, -0.138, 0.153, 0, 0.02, tint, 'twig');
    ring(0.09, 0.079, 0, 0.044, 0.008, ink);
  } else if (kind === 'candle') {
    pole(0, 0.014, 0, 0.085, 0.027, brass);
    pole(0, 0.083, 0, 0.041, 0.134, cream);
    add('twig', 0, 0.169, 0, 0.014, 0.038, 0.014, 0xffbf53, 'white', 0, 0, 0.098, 'glow');
  } else if (kind === 'plant') {
    add('cap', 0, 0.061, 0, 0.122, 0.122, 0.122, tint, 'white', pi);
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4,
        x = 0.104 * Math.cos(a),
        z = 0.104 * Math.sin(a),
        h = 0.162 + 0.014 * k;
      line(0, 0.093, 0, x, h, z, 0.002, 0x607c2d);
      add('ball', x, h, z, 0.071, 0.012, 0.104, k % 2 ? 0x62843c : 0x325737, 'white', a, 0.454 - a, 0);
    }
  } else if (kind === 'pencils') {
    for (let j = 0; j < 6; j++) {
      const a = 0.022 * j - 0.068;
      line(a, 0.004, -0.081, a + 0.018, 0.004, 0.082, 0.0046, j % 2 ? tint : 0xd28c38);
      line(a + 0.018, 0.004, 0.082, a + 0.02, 0.004, 0.097, 0.0042, cream, 'twig');
    }
  } else {
    for (let i = 0; i < 5; i++) box(0, 0.002 + 0.004 * i, 0, 0.157, 0.003, 0.091, cream, 'white', 0.073 * i);
    if (kind === 'ticket') {
      const [print] = sheet('stub-' + key, 'plain', stubs[key] ?? '#ADMIT ONE|=Bijou Theatre|=No. 0' + (key?.length ?? 4) + '17', {
        paper: '#fbf0d8',
        print: '#2b2424',
        px: 44,
      });
      group(0, 0.0196, 0, 0.292, () => plane(0, 0, 0, 0.146, 0.0905, 0xffffff, print, 0, -pi / 2, 0, 'sign'));
    } else pole(0.029, 0.023, -0.014, 0.017, 0.007, 0xb02b24);
  }
}
export function keepsake(key, x, y, z, yaw = 0) {
  if (!archive[key]) return;
  const [title, a, b, kind, tint] = archive[key],
    id = 'note-' + key;
  canvas(id, 468, 248, (c, w, h) => {
    c.fillStyle = '#fdf0cf';
    c.fillRect(0, 0, w, h);
    // The two lines as they were written, on a card in the household's colour.
    c.fillStyle = tint;
    c.fillRect(0, 0, 10, h);
    c.rotate(-0.032);
    c.font = hand(key, 42);
    c.fillStyle = '#24223a';
    c.fillText(a, 30, 100, 411);
    c.fillText(b, 40, 176, 401);
  });
  group(x, y, z, yaw, () => {
    object(kind, tint, key);
    group(0.007, 0.001, 0.132, -0.12, () => {
      box(0, 0.001, 0, 0.19, 0.002, 0.107, cream);
      plane(0, 0.0023, 0, 0.188, 0.104, 0xffffff, id, 0, -pi / 2, 0, 'sign');
    });
  });
}
