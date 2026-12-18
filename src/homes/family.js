import { hand } from '../handwriting.js';
import { terrain } from '../perches.js';
// Mrs Park is two flights up from the toy shop. Robin traces her quilt
// pattern onto a birthday card. Lou has turned it into a station roof.
import * as T from 'three';
import {
  box,
  group,
  plane,
  pi,
  line,
  add,
  pole,
  ring,
  ball,
  canvas,
  shapes,
  point,
  wall,
  animateParts,
  solid,
} from '../render.js';
import { variation } from '../street-trees.js';
import { handhold } from '../perches.js';
import { flat, photograph, framed, ink, ellipse, paperOnWall, stains } from '../printshop.js';
import { eased } from '../edges.js';
import { note, pinned, cup, pencil, jot, tack } from './post.js';
import { books, stack, wallBooks, standardLamp } from './interiors.js';
const { cos, sin, abs } = Math,
  half = pi / 2,
  tau = pi * 2;
const red = 0xb63325,
  blue = 0x2b5079,
  wood = 0x643223,
  green = 0x476744,
  straw = 0xf0c668,
  ivory = 0xf4e2bf,
  silver = 0xadc5ce,
  black = 0x232530;
function playBrick(x, y, z, angle, tint, tipped = false) {
  group(
    x,
    y,
    z,
    angle,
    () => {
      const w = 0.0317,
        d = 0.0157,
        h = 0.0095,
        t = 0.00126;
      solid(0, h * 0.5, 0, w, h, d);
      box(0, h - 0.00063, 0, w, t, d, tint);
      for (let a of [-1, 1]) {
        box(0, h * 0.5, (a * (d - t)) / 2, w, h, t, tint);
        box((a * (w - t)) / 2, h * 0.5, 0, t, h, d, tint);
        for (let i = 0; i < 4; i++) {
          let x = (i - 1.5) * 0.008;
          pole(x, h + 0.00085, 0.004 * a, 0.00237, 0.0017, tint);
          box(x, h + 0.00179, 0.004 * a, 0.0028, 0.00012, 0.00062, tint);
        }
      }
      for (let j = -1; j <= 1; j++) {
        let x = j * 0.008;
        for (let k = 0; k < 14; k++) {
          let a = (k * tau) / 14;
          box(x + 0.00283 * sin(a), 0.0047, 0.00283 * cos(a), 0.00138, 0.0094, 0.00067, tint, 'white', a);
        }
      }
      flat('cad537', 'A  •  537', -0.011, 0.0081, 0.0043, 0.0062, 0.0017, '#a9271d', '#f2a38d', 'Arial', pi);
    },
    1,
    tipped ? half : 0,
  );
}
function card(c, r) {
  let wax = ['#1d548f', '#e79a27', '#db3c3e', '#16705f', '#8d3964'];
  c.save();
  c.translate(59, 237);
  c.rotate(-0.045);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      c.strokeStyle = wax[(i + j * 3) % 5];
      c.lineWidth = r(3, 10);
      for (let k = 0; k < 17; k++) {
        let h = k * 3,
          dx = 0.63 * h;
        c.beginPath();
        c.moveTo(i * 82 + 42 - dx + r(-3, 3), j * 56 + h);
        c.lineTo(i * 82 + 42 + dx + r(-6, 5), j * 56 + h + r(-5, 5));
        c.stroke();
      }
    }
  ink(c, '#b92129', hand('robin', 43, 'crayon'), 'LOU   +    ROBIN', 181, 294, 341);
  c.restore();
}
export function twins() {
  // Allow a tiny visitor to get to the play mat from the dining room.
  group(4.109, 0, -2.648, 0.032, () => {
    const r = variation(3921);
    const colors = [red, blue, green, straw, ivory];
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < (j < 3 ? 4 : 5); i++) {
        let x = -0.189 + 0.032 * i + (j % 2) * 0.016;
        playBrick(x, 0.0095 * j, -0.078, 0, colors[(j + i * 3) % 5]);
      }
    for (let j = 0; j < 12; j++)
      playBrick(-0.197 + r(0.021, 0.363), 0, r(-0.051, 0.14), r(0, tau), colors[j % 5]);
    box(-0.103, 0.055, -0.079, 0.192, 0.008, 0.038, red);
    for (let s of [-1, 1])
      box(-0.106, 0.068, -0.079 + 0.009 * s, 0.173, 0.007, 0.026, blue, 'white', 0, s * 0.714);
    flat('station', 'GRANDMA’S', -0.107, 0.0597, -0.081, 0.147, 0.024, '#112633', '#fdffdf', 'Arial');
    playBrick(0.311, 0.00791, -0.149, -0.472, red, true);
    playBrick(0.283, 0, -0.179, 0.501, straw);
    playBrick(0.39, 0, -0.088, -0.389, blue);
  });
  group(4.516, 0.288, -2.382, -half, () => {
    // Measurement marks on the door jamb.
    box(0, 0.448, 0, 0.115, 1.47, 0.016, wood, 'wood');
    for (let i = 0; i < 27; i++) {
      box(i % 2 ? 0.026 : -0.013, 0.182 + i * 0.033, 0.009, 0.052, 0.003, 0.002, i % 2 ? 0xf6c658 : 0xdcdad9);
    }
    paperOnWall('heights', 'L   |   R', 0, 1.117, 0.01, 0.108, 0.048, '#e0d4a5', '#422b23', 'hand:joe:pencil');
  });
  group(-2.267, 0, -5.592, 0, () => {
    handhold('the twins’ table', point(0, 0, 0), point(1, 0, 0), 1.23, 0.802, 0.786, false, 0.383);
    jot(
      'parksTrip',
      0.436,
      0.787,
      0.209,
      0.216,
      0.097,
      'form',
      ':Grade 3, Room 214, Ms. Alvarez|:Trip: Pier 46, Hudson River Park, Thurs. Nov. 5|:Leave 9:15, back by 1. Bring a lunch.||Robin and Lou Park — yes. Two.|I can chaperone.   Sun Park',
      { who: 'sun', pen: 'blue', head: 'P.S. 3 MANHATTAN|490 Hudson Street|PERMISSION FOR CLASS TRIP' },
    );
    note(
      'bday',
      -0.345,
      0.786,
      -0.017,
      0.379,
      -0.19,
      'HAPPY BIRTHDAY HALMONI',
      'WE DREW YOUR QUILT',
      3,
      card,
    );
    for (let i = 0; i < 4; i++) {
      let x = -0.51 + i * 0.075;
      line(x, 0.794, 0.224, x + 0.056, 0.794, 0.315, 0.0069, [red, blue, straw, green][i]);
      line(x + 0.057, 0.794, 0.315, x + 0.065, 0.794, 0.329, 0.0058, [red, blue, straw, green][i], 'twig');
      line(x + 0.009, 0.794, 0.238, x + 0.047, 0.794, 0.299, 0.0075, 0xd5b786);
    }
    for (let i = 0; i < 4; i++) {
      let x = -0.082 + i * 0.042,
        z = 0.219 + 0.034 * cos(i * 1.732);
      ball(x, 0.838, z, 0.048, 0.067, 0.139, 0xd9aa4b);
      ball(x, 0.846, z, 0.046, 0.057, 0.127, 0xffedc4);
      if (i === 2) ball(x, 0.875, z - 0.007, 0.008, 0.006, 0.019, wood);
    }
    ball(0.45, 0.856, -0.191, 0.143, 0.144, 0.154, 0xe7b551);
    line(0.449, 0.899, -0.176, 0.48, 0.958, -0.16, 0.005, wood);
  });
  framed(12, -4.796, 1.65, -2.297, 0.608, half);
  stack([13, 14, 16, 25, 65, 32], 2.955, 0, -2.668, 0.178, 0.82);
  // Clipped pass to the roof. The same coloured squares are on the yard chalk.
  pinned(
    'parksRoof',
    0.389,
    1.321,
    -2.766,
    0.227,
    half,
    'MEMBERS ONLY',
    'Robin   /    roof|Lou    /    subway|Grandma    /    both',
    3,
    0.14,
    undefined,
    'robin',
  );
}
function swatch(x, z, y, a) {
  group(x, y, z, a, () => {
    add('pinked', 0, 0, 0, 1, 1, 1, 0xffffff, 'madder', -half);
    terrain(
      point(0, 0, 0),
      point(1, 0, 0),
      0.305,
      0.117,
      (u, v) => 0.0015 + 0.0014 * sin(u * 77 - v * 13) * cos(v * 31),
    );
  });
}
function swatches() {
  canvas('madder', 564, 242, (c, W, H) => {
    const r = variation(19);
    c.fillStyle = '#9f191c';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = '#eedda3';
      c.fillRect(0, 33 * i, 564, 3);
      c.fillRect(i * 48, 0, 6, 242);
      c.fillStyle = '#48141ac3';
      c.fillRect(0, 33 * i + 4, 564, 11);
      c.fillRect(i * 48 + 9, 0, 17, 242);
    }
    c.fillStyle = '#f9e8b1';
    c.fillRect(0, H - 37, W, 37);
    ink(
      c,
      '#9f191c',
      'bold 22px Georgia',
      'DAEGU    •    LOT  53     /    COTTON    POPLIN',
      37,
      H - 11,
      491,
    );
    for (let i = 0; i < W; i += 2) {
      c.fillStyle = '#e8c38125';
      c.fillRect(i, 0, 1, H);
      c.fillStyle = '#3616171b';
      c.fillRect(0, i, W, 1);
    }
    stains(c, r, 1833, W, H);
  });
  const cut = (shapes.pinked = new T.PlaneGeometry(0.307, 0.118, 97, 35)),
    p = cut.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i);
    if (abs(x) > 0.152) x *= 1 - 0.023 * (Math.floor(i / 98) % 2);
    p.setXYZ(i, x, y, 0.0015 + 0.0014 * sin(x * 77 + y * 13) * cos(y * 31));
  }
  cut.computeVertexNormals();
}
function cushion(x, y, z) {
  group(x, y, z, -0.14, () => {
    for (let j = 0; j < 7; j++) {
      let a = (j * tau) / 7;
      ball(0.016 * cos(a), 0.016, 0.016 * sin(a), 0.046, 0.031, 0.043, red, 'velvet');
      ball(0.009 * cos(a), 0.03, 0.009 * sin(a), 0.019, 0.004, 0.018, green);
    }
    for (let i = 0; i < 16; i++) {
      let a = i * 2.37,
        k = 0.009 + (0.015 * (i % 5)) / 4,
        X = cos(a) * k,
        Z = sin(a) * k;
      line(X, 0.025, Z, 1.28 * X, 0.046, 1.28 * Z, 0.00034, silver);
      ball(1.28 * X, 0.046, 1.28 * Z, 0.0036, 0.0036, 0.0036, [ivory, blue, straw][i % 3], 'white', 'metal');
    }
    line(0.021, 0.027, 0, 0.048, 0.02, 0, 0.0009, green);
    add('ball', 0.059, 0.011, 0, 0.023, 0.021, 0.033, 0xc62c20, 'velvet', 0, -half);
    ring(0.046, 0.019, 0, 0.0043, 0.002, green, half);
  });
}
export function sewing() {
  swatches();
  group(3.797, 0, -4.966, 0.076, () => {
    for (let i = 0; i < 8; i++)
      add(
        'cushion',
        0,
        0.031 + i * 0.045,
        0.037,
        0.421,
        0.072,
        0.317,
        [red, ivory, green][i % 3],
        'pinetwill',
        0,
        0.21 * cos(i * 16),
      );
    add('pinked', 0, 0.397, 0.017, 1, 1, 1, 0xffffff, 'madder', -half, 0.031);
    for (let j = 0; j < 4; j++) {
      let x = -0.321 + j * 0.21,
        z = j % 2 ? 0.314 : 0.236;
      swatch(x, z, 0.001 + j * 0.0006, -pi * 0.328 * j);
    }
    swatch(-0.443, 0.017, 0.00051, -0.39);
    cushion(-0.212, 0, -0.187);
    add('pebble', -0.311, 0.005, -0.133, 0.057, 0.013, 0.029, 0xd8cdb9, 'white', 0.25, -0.263);
    for (let i = 0; i < 14; i++)
      ball(-0.339 + 0.002 * i, 0.0011, -0.118 - 0.003 * i, 0.003, 0.001, 0.004, ivory);
  });
  frozenGeese();
  standardLamp(0.91, -1.168, 1.548, 0xf4bb77);
  wallBooks(1.247, 1.707, -7.673, 1.315, [7, 63, 62, 33, 78, 12, 5, 44, 11, 36, 23, 79]);
  framed(12, 4.791, 1.442, -4.642, 0.79, -half, wood);
}
function frozenGeese() {
  // Pins, basted edges, and the last two triangles on the roll.
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 11; j++) {
      const x = 3.67 + (i - 3) * 0.28,
        y = 1.621 + (j - 5) * 0.144;
      if (i % 3 === 1 && j % 2 === 1) ball(x, y + 0.068, -5.313, 0.012, 0.011, 0.012, j % 3 ? straw : red);
    }
  line(2.64, 2.448, -5.313, 2.703, 2.066, -5.296, 0.002, ivory);
  box(2.717, 1.917, -5.312, 0.129, 0.253, 0.012, 0x385454, 'pinetwill', 0, 0, 0.18);
  // The dyer's tag still on the bolt, and her own line under it.
  tack(
    'selvedge',
    3.025,
    1.171,
    -5.314,
    0.242,
    0,
    'kraft',
    'Lot 53   silk, madder red, 4 m|Seomun Market, Daegu, 1979|@park|for Robin at 18. Not before (tent).',
    { who: 'daegu dyer', pen: 'brown', head: '서문시장|DAEGU' },
    -0.086,
  );
}
export function seamKit() {
  cushion(0.496, 0.816, 0.247);
}
export function pedalThread() {
  const r = variation(273);
  for (let i = 0; i < 21; i++) {
    let a = i * 0.981,
      rad = 0.036 * Math.sqrt(i / 21);
    let x = -3.597 + rad * cos(a),
      z = -0.817 + rad * sin(a);
    if (i % 2) ring(x, 0.001, z, 0.0031, 0.00067, i % 4 ? ivory : straw, half);
    else ball(x, 0.002, z, 0.004, 0.004, 0.004, 0xf8e4be, 'white', 'porcelain');
  }
  line(-3.587, 0.002, -0.833, -3.627, 0.002, -0.867, 0.00072, silver);
  ball(-3.627, 0.002, -0.867, 0.004, 0.004, 0.004, red);
}
export function dayMail(n, s) {
  if (n === 3) {
    // The short lease's lost-property office writes back about the cup.
    jot(
      'rubberBand',
      0.47,
      0.803,
      0.177,
      0.229,
      0.103,
      'card',
      'Claim No. 2611   Mrs. Park, 45 Hudson|1 teacup, gold rim, no saucer|lost at the grate, DEP 03, Hudson St.|Register searched: not entered.|Held seven years. Will advise.  O. Pell, Sec.',
      { who: 'pell', pen: 'black' },
    );
    return true;
  }
  if (n === 9) {
    jot(
      'bodice',
      0.503,
      0.802,
      0.163,
      0.216,
      -0.216,
      'kraft',
      'No. 812   ivory bodice|picked up 10/28|sleeves let out x 2|found in lining: 2 seed pearls (env.)',
      { who: 'harbor cleaners counter', pen: 'ballpoint', head: 'HARBOR CLEANERS|Hudson St.' },
    );
    return true;
  }
}
