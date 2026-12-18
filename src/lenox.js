// Face-out editions, a desk full of holds and a shoebox with one
// missing end. The lost and found is curated by the bookseller.
import { add, box, plane, pole, ball, group, wall, point, solid, pi, ring, line, canvas, lettering, textures } from './render.js';
import { write } from './handwriting.js';
import { iron, brass, cream } from './block.js';
import {
  flat,
  paperOnWall as sign,
  ink,
  ellipse,
  print,
  stains,
  photograph,
  editions,
  plate,
  till,
} from './printshop.js';
import { variation } from './street-trees.js';
import { library } from './reading.js';
import { eased } from './edges.js';
import { ledge, handhold } from './perches.js';
const { sin, cos } = Math;
const ivory = 0xffe8c4,
  forest = 0x145339,
  brown = 0x67402c,
  black = 0x23272b;
// The first shelf contains named backlist titles. Small-press editions
// at the till are imaginary local books. The same stock fills the windows.
const specials = [
  ['Tenement', 'Lenox Editions'],
  ['The Hudson River Piers, 1900–1960', 'J. Coyle'],
  ['Hudson Street Directory, 1922', 'facsimile'],
  ['Notes of a Stationary Engineer', 'Wm. Kerrigan'],
  ['Ten Walks Below Fourteenth Street', 'Rosa Delmonte'],
  ['The Lever Escapement: A Bench Manual', 'Imre Lantos'],
  ['West Village Soups', 'P.S. 3 Parents'],
  ['The Bijou Programs, 1931–1977', 'Bijou Cinema Society'],
  ['Night Train to Rhinecliff', 'D. Ferrante'],
  ['Hydrants of Lower Manhattan', 'T. Ruggiero'],
  ['Harbor Tide Tables 2027', 'Sandy Hook to Throgs Neck'],
  ['Sixty Years of Local 802', 'pamphlet'],
  ['Common Mosses of Manhattan', 'N.Y. Bryological Soc.'],
  ['Cast Iron on Hudson Street', 'Lenox Editions'],
  ['Pier 46: A Chess Record', 'Manuel Ortiz'],
  ['The Sixth Precinct, 1898–1998', 'retired members'],
];
const colors = [
  '#f0dcba',
  '#1c4e52',
  '#c23a1d',
  '#2b3047',
  '#f7d64b',
  '#612735',
  '#efddc3',
  '#297baa',
  '#202328',
  '#e29755',
];
export function jackets() {
  editions(
    'bookshop',
    (c, i, r) => {
      const [name, by] = i < 36 ? library[i] : specials[(i - 36) % specials.length];
      let bg = colors[(i * 7 + 3) % 10],
        fg = [0, 4, 6, 9].includes((i * 7 + 3) % 10) ? '#281a1d' : '#ffe8bf';
      c.fillStyle = bg;
      c.fillRect(0, 0, 240, 240);
      c.save();
      if (i % 6 === 0) {
        c.beginPath();
        c.arc(120, 117, 69, 0, pi * 2);
        c.clip();
        c.fillStyle = fg;
        c.fillRect(0, 0, 240, 240);
        c.fillStyle = bg;
        for (let x = 42; x < 200; x += 14) c.fillRect(x, r(81, 132), 12, 121);
      } else if (i % 6 === 1) {
        c.strokeStyle = fg;
        c.lineWidth = 5;
        for (let x = 0; x < 15; x++) {
          c.beginPath();
          c.moveTo(24 + x * 14, 100);
          c.quadraticCurveTo(107, 172, 211 - x * 13, 189);
          c.stroke();
        }
      } else if (i % 6 === 2) {
        for (let j = 0; j < 9; j++)
          ellipse(
            c,
            r(25, 215),
            r(101, 163),
            r(21, 64),
            r(9, 37),
            [fg, '#dc602e', '#263d47'][j % 3],
            j * 0.29,
          );
      } else if (i % 6 === 3) {
        c.strokeStyle = fg;
        c.strokeRect(7, 5, 226, 230);
        c.strokeRect(11, 9, 218, 222);
        for (let j = 0; j < 10; j++)
          ellipse(c, 120 + sin(j * 0.628) * 34, 137 + cos(j * 0.628) * 34, 11, 19, fg, -j * 0.628);
      } else if (i % 6 === 4) {
        c.fillStyle = fg;
        c.fillRect(29, 91, 182, 94);
        c.fillStyle = bg;
        for (let j = 0; j < 11; j++) c.fillRect(38 + j * 15, 95 + r(1, 19), r(2, 11), 83);
      } else {
        c.fillStyle = fg;
        c.fillRect(12, 90, 216, 92);
        ink(c, bg, 'italic bold 91px Georgia', name[0], 117, 166, 89, 'center');
      }
      c.restore();
      let parts = name.split(' '),
        mid = Math.ceil(parts.length / 2);
      if (name.length < 12) mid = parts.length;
      ink(
        c,
        fg,
        i % 2 ? 'bold 32px Georgia' : 'bold 31px Arial',
        parts.slice(0, mid).join(' '),
        120,
        39,
        210,
        'center',
      );
      if (mid < parts.length)
        ink(c, fg, 'bold 31px Georgia', parts.slice(mid).join(' '), 120, 72, 210, 'center');
      ink(c, fg, 'italic 23px Georgia', by, 120, 220, 210, 'center');
      stains(c, r, 331);
    },
    136,
    52,
  );
}
export function shelfRow(n, j, k, end, h) {
  // A few shelves hold display jackets instead of spines.
  const row = j + 7 * k + 11 * n;
  if ((j * 5 + k * 2 + n) % 5 === 0 || (j === 1 && k === 3)) {
    let y = h + 0.032;
    box(end - 0.502, y + 0.049, 0.143, 0.98, 0.098, 0.053, brown, 'wood');
    for (let t = 0; t < 4; t++) {
      let x = end - 0.869 + t * 0.241,
        d = 0.301 + 0.023 * cos(t * 41 + row);
      group(
        x,
        y + d / 2,
        0.203,
        0,
        () => {
          box(0, 0, 0, 0.218, d, 0.036, 0x614326);
          plate('bookshop', (row * 19 + t + 3 * k) % 52, 0, 0, 0.019, 0.212, d - 0.005);
        },
        1,
        -0.214,
      );
    }
    return true;
  }
  if (row % 9 !== 3 || k === 0) return false;
  for (let m = 0; m < 3; m++) {
    let y = h + 0.035;
    for (let t = 0; t < 4 + ((row + m) % 4); t++) {
      let w = 0.269 + 0.019 * sin(17 * t + m);
      box(
        end - 0.837 + 0.324 * m,
        y + 0.02,
        0,
        w,
        0.039,
        0.333,
        [0x376558, 0x862816, 0x204074, 0xfbba59, 0xe2d1b6, 0xa0905f][(t + row + m) % 6],
        'white',
        0.124 * sin(t * 7),
      );
      y += 0.041;
    }
  }
  return true;
}
export function topLights(n, w) {
  for (let k = 0; k < n; k++) {
    let x = (k - (n - 1) / 2) * 1.091;
    box(x, 3.186, 0.171, 1.086, 0.126, 0.341, brown, 'wood');
    if ((k + n) % 2) continue;
    line(x, 3.187, 0.299, x, 3.31, 0.517, 0.024, brass);
    add('cap', x, 3.259, 0.554, 0.381, 0.151, 0.268, forest);
    add('round', x, 3.184, 0.554, 0.339, 0.031, 0.251, 0xffebaf, 'white', 0, 0, 0, 'glow');
  }
  const names = { 6: 'ESSAYS      /      FICTION', 5: 'ART   •   NEW YORK', 3: 'POETRY', 2: 'SMALL PRESS' };
  sign('lenoxBay' + n, names[n], 0, 3.029, 0.334, 1.568, 0.204, '#624020', '#ffe7bd');
  const lines = {
    6: 'Hardwick, Sleepless Nights. 151 pages. Read it twice.  Gita',
    5: 'Abbott, Changing New York: Dover, $24.95. The 1939 first is in the case.',
    3: 'Readings Wednesdays at 7. Five minutes each. Sign up at the desk.',
    2: 'Tenement, second printing, sewn on West 11th St. $18.',
  };
  sign(
    'staffpick' + n,
    lines[n],
    0.521,
    1.354,
    0.273,
    0.747,
    0.096,
    '#f5da99',
    '#3f2720',
    n === 6 ? 'hand:gita' : 'hand:lenox bookseller ' + n,
    0,
    -0.031,
  );
}
function pile(x, y, z, n, count, w = 0.184, d = 0.258) {
  const r = variation(n * 913 + 4111);
  for (let i = 0; i < count; i++)
    group(x + r(-0.005, 0.005), y + 0.037 * i, z, r(-0.076, 0.061), () => {
      box(0, 0.018, 0, w, 0.035, d, [0x67281c, 0xfac76a, 0x2a404f, 0x364e47][n % 4]);
      box(0, 0.0185, 0.002, w - 0.007, 0.026, d - 0.002, ivory);
      if (i === count - 1) plate('bookshop', n, 0, 0.0361, 0, w, d, 0, -pi / 2);
    });
}
// The two ginkgo leaves are a matched pair, separated since the reading.
export function ginkgo(x, y, z, yaw, size = 1) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      line(0, 0, 0.041, 0.002, 0, 0.002, 0.0007, 0x825121, 'twig');
      for (let j = -13; j <= 13; j++) {
        let a = j * 0.089,
          d = 0.038 + 0.004 * cos(j * 4) - (Math.abs(j) < 2 ? 0.008 : 0);
        add(
          'ball',
          0.51 * d * sin(a),
          0.00016,
          -0.51 * d * cos(a),
          0.006,
          0.0012,
          d,
          Math.abs(j) % 3 ? 0xd69418 : 0xe9b728,
          'white',
          0,
          -a,
        );
      }
    },
    size,
  );
}
export function banker(x, y, z, s = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      pole(0, 0.021, 0, 0.151, 0.039, brass);
      pole(0, 0.04, 0, 0.109, 0.025, 0x895e26);
      pole(0, 0.246, 0, 0.015, 0.413, brass);
      ball(0, 0.338, 0, 0.072, 0.105, 0.072, brass);
      for (let j of [-1, 1]) {
        line(0, 0.397, 0, j * 0.239, 0.479, 0.022, 0.011, brass);
        line(j * 0.239, 0.479, 0.022, j * 0.239, 0.551, 0.054, 0.011, brass);
        ball(j * 0.239, 0.551, 0.054, 0.033, 0.041, 0.041, brass);
      }
      eased(0, 0.562, 0.063, 0.457, 0.156, 0.226, forest, 0, -0.164, 0, 'lit', 'white', 0.406);
      eased(0, 0.51, 0.087, 0.461, 0.065, 0.246, 0x248050, 0, -0.164);
      box(0, 0.478, 0.093, 0.416, 0.011, 0.208, 0xffefa2, 'white', 0, -0.164, 0, 'glow');
      line(-0.147, 0.496, 0.107, -0.147, 0.291, 0.107, 0.002, brass);
      ball(-0.147, 0.285, 0.107, 0.013, 0.024, 0.013, brass);
    },
    s,
  );
}
function parcel() {
  group(0.547, 0.85, -0.211, -0.129, () => {
    box(0, 0.042, 0, 0.281, 0.084, 0.312, 0xb48455);
    for (let x of [-0.103, 0.103]) box(x, 0.084, 0, 0.002, 0.001, 0.313, 0x743e26);
    flat(
      'minReserve',
      'HOLD   •   ELLISON  44|Brownlow  /  The Parade’s Gone By|PAID   29.95   10/22|called 10/28',
      0,
      0.085,
      0,
      0.173,
      0.134,
      '#ffefd3',
      '#533627',
      'Courier',
      0.068,
    );
    sign('mtake', 'ELLISON    /    44', 0, 0.045, 0.157, 0.222, 0.045, '#ffedd6', '#442921');
  });
  group(0.249, 0.85, 0.346, -0.234, () => {
    box(0, 0.021, 0, 0.19, 0.042, 0.248, 0x364650);
    box(0, 0.021, 0.002, 0.181, 0.032, 0.247, ivory);
    plate('bookshop', 2, 0, 0.0429, 0, 0.19, 0.248, 0, -pi / 2);
    box(-0.063, 0.022, 0.15, 0.011, 0.003, 0.053, 0xa11c14);
    flat(
      'celesteLetter',
      'Celeste — your striped umbrella|is behind the counter at Side B.|June put your name on it.|Roof of 50 Saturday, after the|parade, 9-ish. I have the thermos,|you bring the cups.   Mina',
      0.151,
      0.0433,
      0,
      0.163,
      0.188,
      '#cddde3',
      '#203245',
      'hand:mina:fountain',
      0.082,
    );
    ginkgo(0.098, 0.044, 0.092, 0.681, 0.754);
  });
}
// The special-order book, open at the last two weeks of October. Gita
// writes most of it; the owner's entries are the upright ones.
function orderBook() {
  if (textures.lenoxOrders) return;
  lettering('lenoxOrders', 820, 510, '#f6ead0', '#23304a', (c, w, h) => {
    const head = ['DATE', 'CUSTOMER', 'TITLE  •  AUTHOR  •  PUB.', 'DEP.', 'IN', 'CALLED'],
      at = [4, 46, 130, 300, 328, 362];
    const rows = [
      ['10/19', 'Petrocelli', 'Hagstrom 5 Boroughs atlas, spiral', '10', '10/23', 'picked up', 'gita'],
      ['10/20', 'Mrs. Park 45-4', 'Christie, large print, any 3 not read', '—', '10/22', 'msg', 'gita'],
      ['10/21', 'Gita (staff)', 'Nimzowitsch, My System. o.p. try Strand', '—', '', '', 'gita'],
      ['10/22', 'R. Ellison 44', 'Brownlow, The Parade’s Gone By. U. Calif.', 'pd', '10/28', 'yes', 'gita'],
      ['10/22', 'L. Byrne 45', 'Eldridge Tide & Pilot 2027. out Dec.', '5', '', '', 'lenox owner'],
      ['10/23', 'Hector (Bleecker)', 'Joy of Cooking, 1975 ed., used', '—', '10/27', 'yes', 'gita'],
      ['10/24', 'E. Vega 51', 'Ballon, NY’s Pennsylvania Stations', '15', '10/28', 'msg', 'gita'],
      ['10/24', 'P.S. 3, Ms. Ocasio', 'Charlotte’s Web pb × 28, tax exempt', 'PO', '', '', 'lenox owner'],
      ['10/26', 'D. Ruiz 50', 'Ansel Adams, The Print. Little, Brown', '10', '10/29', '', 'gita'],
    ];
    const rows2 = [
      ['10/26', 'Celeste 48', 'Vogue Sewing, rev. ed.', '—', '', '', 'gita'],
      ['10/27', 'S.L.T.A. (Pell)', 'Robert’s Rules, 12th ed. under desk', 'acct', '', '', 'lenox owner'],
      ['10/27', 'Frank P.', 'returned atlas — wrong one. credit', '', '', '', 'gita'],
      ['10/28', 'Ari 48-3', 'Bach cello suites, Bärenreiter urtext', '20', '', '', 'gita'],
      ['10/28', 'Kowalski fam.', 'Local 3 history, any. “Dad is in it”', '—', '', 'msg', 'lenox owner'],
      ['10/29', 'Manny O.', 'Winning Endings (his copy) — rebind', 'n/c', '', '', 'gita'],
      ['10/29', 'walk-in', 'Here Is New York × 2 (gift wrap)', 'pd', '', '', 'gita'],
    ];
    // Printed rules, pale; then the columns and the writing.
    for (const ox of [0, 420]) {
      c.fillStyle = 'rgba(255,255,255,.22)';
      for (let k = 0; k < 18; k++) c.fillRect(ox + 8, 70 + k * 24.5, 392, 1.2);
      for (const x of at.slice(1)) c.fillRect(ox + x * 1.0, 50, 1.2, 440);
      c.fillStyle = 'rgba(255,255,255,.6)';
      c.font = 'bold 11px Arial';
      head.forEach((t, k) => c.fillText(t, ox + at[k] + 3, 62, (at[k + 1] ?? 400) - at[k] - 4));
    }
    c.fillStyle = '#fff';
    write(c, 'Special orders  —  Oct.', 12, 34, { who: 'gita', px: 22 });
    write(c, '(cont.)', 432, 34, { who: 'gita', px: 18 });
    for (const [page, list] of [
      [0, rows],
      [420, rows2],
    ])
      list.forEach((r, i) => {
        const y = 88 + i * 24.5 * 1.86;
        r.slice(0, 6).forEach((t, k) => {
          if (!t) return;
          const span = (at[k + 1] ?? 404) - at[k] - 6;
          write(c, t, page + at[k] + 3, y, { who: r[6], px: k === 1 || k === 2 ? 15 : 13, width: span, leading: 22 });
        });
      });
  });
}
function checkout() {
  group(2.54, 0, -2.119, 0, () => {
    handhold('Lenox desk', point(0, 0, 0), point(1, 0, 0), 2.262, 1.153, 0.85, false, -0.268);
    till(-0.709, 0.851, -0.171, 0.912, undefined, '29.18');
    banker(0.869, 0.852, -0.213, 0.879);
    parcel();
    group(-0.794, 0.85, 0.277, -0.074, () => {
      box(0, 0.008, 0, 0.417, 0.016, 0.267, forest);
      for (let s of [-1, 1]) {
        box(0.104 * s, 0.024, 0, 0.197, 0.021, 0.251, ivory);
        ring(0.035 * s, 0.045, 0, 0.03, 0.00151, iron, pi / 2);
        line(0.068 * s, 0.045, 0, 0.039 * s, 0.036, -0.117, 0.002, iron);
      }
      line(-0.009, 0.045, 0, 0.009, 0.045, 0, 0.002, iron);
      orderBook();
      print(0, 0.0349, 0, 0.404, 0.251, 'lenoxOrders', 0, -pi / 2);
    });
    pole(-0.399, 0.869, 0.14, 0.079, 0.037, black);
    ball(-0.399, 0.892, 0.14, 0.147, 0.091, 0.147, brass);
    pole(-0.399, 0.949, 0.14, 0.011, 0.024, iron);
    pole(-0.399, 0.966, 0.14, 0.017, 0.009, brass);
    box(-0.296, 0.867, -0.122, 0.15, 0.034, 0.087, 0x323446);
    box(-0.296, 0.887, -0.122, 0.13, 0.009, 0.069, 0x332323);
    box(-0.146, 0.867, 0.022, 0.085, 0.034, 0.048, brown);
    ball(-0.146, 0.917, 0.022, 0.047, 0.089, 0.033, 0x732c12);
    flat('saleOct', 'OCT   29   2026', -0.153, 0.851, -0.069, 0.123, 0.036, '#fff8de', '#bc2316', 'Courier');
    for (let j = 0; j < 6; j++)
      box(-0.085, 0.8518 + 0.003 * j, -0.338, 0.079, 0.003, 0.239, 0xad2f1f, 'white', 0.046 * cos(j));
    flat(
      'lenoxCards',
      'L E N O X|BOOKS|West Village|since 1971',
      -0.085,
      0.87,
      -0.338,
      0.079,
      0.236,
      '#892624',
      '#fff3c3',
    );
    flat(
      'pierGame',
      'SAT   /   24 OCT|GITA   1    MANNY   0|…             28.  Re8#|Time left   0:04|Knight never moved.|Buy him a coffee.',
      -0.7,
      0.851,
      -0.437,
      0.246,
      0.143,
      '#ffe7ba',
      '#2b3246',
      'Courier',
      -0.121,
    );
    pile(0.699, 0.85, 0.259, 11, 3);
    pile(0.934, 0.85, 0.268, 0, 4);
    sign('lenoxDesk', 'O R D E R S     •     H O L D S', 0, 0.764, 0.578, 1.187, 0.138, '#2a453a', '#ffdf9b');
  });
}

function atlas() {
  canvas(
    'atlas1898',
    657,
    371,
    (c, w, h) => {
      const r = variation(2114);
      c.fillStyle = '#6fa5ab';
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(50, 238);
      c.rotate(-0.263);
      for (let i = 0; i < 31; i++)
        for (let j = -5; j <= 6; j++) {
          if ((i < 3 && Math.abs(j) > i + 1) || (j === 6 && i > 21)) continue;
          c.fillStyle = ['#eccda6', '#e2aa87', '#f5d5a1', '#efd5b3'][(i + j + 8) % 4];
          c.fillRect(i * 21, j * 15, 20, 14);
          if (j === -2 && i > 17 && i < 24) {
            c.fillStyle = '#8aab65';
            c.fillRect(i * 21, -31, 21, 55);
          }
        }
      ink(c, '#503022', 'bold 16px Georgia', 'M  A  N  H  A  T  T  A  N', 140, -8, 213);
      c.restore();
      c.fillStyle = '#ead2af';
      c.fillRect(11, 12, 222, 74);
      ink(c, '#2e3733', 'bold 18px Georgia', 'BOROUGH   ATLAS', 22, 41, 198);
      ink(c, '#2e3733', 'italic 23px Georgia', 'M D C C C X C V I I I', 22, 69, 192);
      stains(c, r, 9101, w, h);
    },
    false,
    172000,
  );
  group(1.917, 0, -3.809, 0, () => {
    // An 1898 atlas standing crooked next to a lettered shoebox.
    wall(-0.311, 0.215, 0.112, 0.095, 0.43, 0.413, 0x24594a);
    sign('atlasSpine', '1898|★|N Y C', -0.311, 0.231, 0.321, 0.091, 0.313, '#264e46', '#ffcc62');
    sign(
      'atlasOld',
      '1898|Manhattan',
      -0.337,
      0.221,
      0.169,
      0.29,
      0.28,
      '#264e46',
      '#ffdda1',
      'Georgia',
      -pi / 2,
    );
    wall(-0.071, 0.067, -0.185, 0.461, 0.134, 0.012, 0x8a673a);
    for (let x of [-0.253, 0.161]) wall(x, 0.073, 0.018, 0.009, 0.146, 0.397, 0x9a6432);
    print(-0.044, 0.161, -0.173, 0.398, 0.222, 'atlas1898');
    box(-0.047, 0.204, -0.179, 0.399, 0.257, 0.006, 0xb59068);
    sign(
      'lostInside',
      'FOUND IN BOOKS',
      -0.044,
      0.321,
      -0.173,
      0.381,
      0.069,
      '#fff3cc',
      '#5b301a',
      'hand:gita:felt',
    );
    box(-0.191, 0.063, 0.19, 0.119, 0.126, 0.01, 0xb58e56);
    sign('lostTag', 'LETTERS|&   SUCH', -0.192, 0.06, 0.197, 0.107, 0.069, '#ffeac7', '#462a1f');
    group(-0.171, 0.002, 0.035, 0.077, () => {
      flat(
        'borrow50',
        '50   HUDSON|DUE   DATE|6   NOV   1954|8   JUN    1955|8   JUL    1955|21  SEP    1958|2   JAN    1961',
        0,
        0,
        0,
        0.091,
        0.148,
        '#fdd591',
        '#7c2b15',
        'Courier',
      );
    });
    sign(
      'velma',
      'VELMA     •     NEW YORK|307   CALF     8 ½  B|CORDOVAN    2471',
      -0.2479,
      0.067,
      -0.047,
      0.164,
      0.076,
      '#d3a86f',
      '#41343a',
      'Georgia',
      pi / 2,
    );
    for (let j = 0; j < 20; j++) {
      const z = 0.1877 + 0.0046 * (j % 2);
      line(-0.133, j * 0.0063, z, -0.133, (j + 1) * 0.0063, 0.38 - z, 0.00068, 0xe1b373, 'twig');
    }
    for (let j = 0; j < 2; j++) {
      box(-0.132, 0.063, 0.187 + 0.006 * j, 0.001, 0.126, 0.001, 0xd5a36b);
      box(-0.236, 0.061, 0.186 + 0.009 * j, 0.027, 0.122, 0.001, 0xc49b55);
    }
    group(0.107, 0.002, 0.042, -0.114, () => {
      // Curl up toward both ends with the emulsion on the inside.
      for (let j = 0; j < 4; j++) {
        const a = (j - 1.5) * 0.425;
        group(
          0,
          0.0847 * (1 - cos(a)),
          0.0847 * sin(a),
          0,
          () => {
            box(0, -0.00079, 0, 0.041, 0.00158, 0.03673, ivory);
            photograph([8, 6, 10, 9][j], 0, 0.000061, 0, 0.033, 0, -pi / 2);
          },
          1,
          -a,
        );
      }
      flat(
        'elTransfer',
        'THIRD AVE.  EL|TRANSFER|MAY   1955',
        -0.048,
        0.0006,
        -0.014,
        0.047,
        0.083,
        '#c8774a',
        '#42271d',
        'Courier',
        0.23,
      );
    });
    group(
      0.087,
      0.04658,
      -0.141,
      -0.174,
      () => {
        box(0, -0.00087, 0, 0.06, 0.00173, 0.11, ivory);
        flat(
          'bijouOne',
          'THE BIJOU|ADMIT  ONE|SAT  12  MAR  1977|EVE.   $2.50|CIRCLE    A  6',
          0,
          0,
          0,
          0.06,
          0.11,
          '#e6bb89',
          '#b21c0b',
          'Georgia',
        );
        for (let i = 0; i < 7; i++) ball(-0.025 + i * 0.0081, 0.00023, 0.035, 0.003, 0.0002, 0.003, 0x6e3517);
      },
      1,
      0.972,
    );
    for (let i = 0; i < 4; i++)
      add(
        'ball',
        -0.113 + 0.011 * cos((i * pi) / 2),
        0.0013,
        0.123 + 0.011 * sin((i * pi) / 2),
        0.017,
        0.001,
        0.021,
        0x939044,
        'white',
        0,
        pi / 2 - (i * pi) / 2,
      );
    line(-0.112, 0.0012, 0.121, -0.098, 0.001, 0.149, 0.0007, forest, 'twig');
    group(-0.183, 0, -0.111, 0.381, () => {
      ledge(point(0, 0, 0), point(1, 0, 0), 0.086, 0.086, 0.0062, true);
      ring(0, 0.004, 0, 0.037, 0.003, brass, pi / 2);
      pole(0, 0.004, 0, 0.036, 0.002, 0xf2faff, 'white', 'prism');
      line(0.033, 0.004, 0, 0.107, 0.004, 0, 0.004, brass);
    });
  });
}
export function newYork() {
  checkout();
  atlas();
  group(2.447, 0, -3.846, 0, () => {
    for (let x of [-1.15, 1.15]) wall(x, 0.491, 0, 0.068, 0.982, 0.766, brown, 'wood');

    wall(0, 0.217, -0.364, 2.31, 0.434, 0.045, brown, 'wood');
    for (let y of [0.481, 0.967]) wall(0, y, 0, 2.389, 0.062, 0.793, 0x8e5529, 'wood');
    handhold('New York table', point(0, 0, 0), point(1, 0, 0), 2.389, 0.793, 0.998);
    sign('staffPicks', 'S T A F F    P I C K S', 0, 0.853, 0.397, 0.762, 0.145, '#1e4b39', '#fbe6a6');
    for (let i = 0; i < 10; i++) {
      let x = (i - 4.5) * 0.222;
      for (let j = 0; j < 2; j++)
        pile(x, 0.999, 0.154 - j * 0.347, 36 + ((i + j * 10) % 16), 1 + ((i * 13 + j * 21) % 5), 0.19, 0.28);
      if (i < 3 || i > 5) pile(x, 0.513, 0.136, i + 16, 4 + (i % 5));
    }
    for (let n = 0; n < 6; n++) pile(0.143 + n * 0.171, 0.001, 0.229, n + 1, 7 + (n % 4), 0.149, 0.235);
  });
}
