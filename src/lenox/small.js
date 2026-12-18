// Lenox Books below the knee. Under the counter (34 cm): the joiner's
// pencil and the Association's parcel. Behind the bottom row of the
// fiction case (7 cm): the short lease's lending shelf, its books bound
// from margin paper. In a directory left on the floor by the reading
// corner (8 mm): the gallery a furniture beetle's larva has eaten through
// it, leaf after leaf, and the larva at the end of it.
import { add, animateParts, ball, box, group, lettering, line, pi, point, pole, ring, textures } from '../render.js';
import { handhold } from '../perches.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { brass } from '../block.js';
import { print } from '../printshop.js';
import { hand, write } from '../handwriting.js';
import { slip, tag } from './sheet.js';

const tell = (id, name, line) => worked.listen?.('egg', { id, name, line });

// ---- Under the counter ---------------------------------------------------
// In the desk's frame (its middle, on the floor).
export function underCounter() {
  tag('lxJoiner', 0.25, 0.7825, -0.05, 0.42, 0, pi / 2);
  // Robert's Rules for the S.L.T.A., wrapped, on account.
  group(0.42, 0, -0.18, 0.21, () => {
    box(0, 0.026, 0, 0.165, 0.052, 0.245, 0xb88a5a);
    for (const x of [-0.04, 0.04]) box(x, 0.0525, 0, 0.002, 0.001, 0.246, 0x7a4a2a);
    box(0, 0.0525, 0.03, 0.166, 0.001, 0.002, 0x7a4a2a);
    slip('lxPell', 0, 0.0535, -0.05, 0.11, 0xf2e8d0, 0, -pi / 2);
  });
  // The wastebasket: wire, with the day's slips.
  group(-0.75, 0, -0.3, 0, () => {
    add('cap', 0, 0.16, 0, 0.26, 0.32, 0.26, 0x3a3630, 'white', pi);
    ring(0, 0.318, 0, 0.13, 0.004, 0x55504a, pi / 2);
    for (let k = 0; k < 6; k++) ball(0.05 * Math.cos(k * 2.1), 0.27 + 0.02 * (k % 2), 0.05 * Math.sin(k * 2.1), 0.07, 0.055, 0.06, k % 3 ? 0xf2ead8 : 0xd9c9a0);
  });
}

// ---- The lending shelf -----------------------------------------------------
const spines = [
  ['Minutes 1888–1909', 'Minutes 1909–1930', 'Minutes 1930–1951', 'Minutes 1951–1972', 'Minutes 1972–1993', 'Minutes 1993–2014', 'Minutes 2014–'],
  ['Rider A, true copy', 'Tariff 1954', 'Tariff 1998', 'Lampmen’s rules', 'Pressures 1961–', 'Weather 1953–', 'Grates 01 02 03'],
  ['Slate 1984–2018', 'The voids of No. 46', 'Boilers', 'Knots & splices', 'Hogan: wicks', 'The Exchange', 'Births & burials'],
];
function lendingWords() {
  if (textures.lenoxLend0) return;
  spines.forEach((row, r) =>
    lettering('lenoxLend' + r, 560, 80, '#cdb98f', '#2c2118', (c, w, h) => {
      row.forEach((t, k) => {
        const x = (k + 0.5) * (w / row.length);
        c.fillRect(x + w / row.length / 2 - 1, 0, 2, h);
        c.save();
        c.translate(x + 4, h - 6);
        c.rotate(-pi / 2);
        c.font = hand('o pell sec', 13);
        c.fillText(t, 0, 0, h - 10);
        c.restore();
      });
    }),
  );
  lettering('lenoxLendRule', 300, 210, '#efe4c8', '#2b231c', (c, w, h) =>
    write(
      c,
      'S.L.T.A.   Lending shelf, No. 50|Two weeks. One book at a time.|Sign out and sign in.|Return by hand, or by the Tuesday|capsule, 3¢, from Stop 7.|Paper is margin only, by agreement|with the shop, 1979. No text is cut.|O. Pell, Sec.',
      12,
      26,
      { who: 'o pell sec', px: 19, leading: 23 },
    ),
  );
  lettering('lenoxLoans', 320, 200, '#f4ecd6', '#25303f', (c, w, h) => {
    c.fillRect(0, 26, w, 1);
    write(c, 'Oct.', 8, 20, { who: 'r szabo treasurer', px: 16 });
    const rows = [
      ['3', 'Minutes 1930–51', 'Szabo', 'in 17'],
      ['10', 'Tariff 1954', 'Dunne', 'in 13'],
      ['14', 'Rider A', 'Marsh', 'in 14'],
      ['20', 'Lampmen’s rules', 'Brandt', ''],
      ['24', 'Weather 1953–', 'Okafor', ''],
      ['27', 'The voids of No. 46', 'Pell', ''],
    ];
    const by = ['r szabo treasurer', 't dunne pressman', 'a marsh keeper', 'r brandt lampman', 'okafor lampman', 'o pell sec'];
    rows.forEach((r, i) =>
      [8, 34, 190, 262].forEach((x, k) => r[k] && write(c, r[k], x, 50 + i * 26, { who: by[i], px: 15, width: k === 1 ? 150 : 70 })),
    );
  });
}
// The bottom shelf of the fiction case, built in the case's frame: 'end' is
// the right end of the bay, 'h' the shelf. The books are pulled forward
// to the edge; behind them runs a passage the width of a hand.
export function lendingBay(end, h) {
  lendingWords();
  const top = h + 0.032,
    cx = end - 0.5,
    gap = cx + 0.3,
    r = (k) => ((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1;
  handhold('the bottom shelf', point(cx, 0, 0), point(cx + 1, 0, 0), 1.0, 0.508, top, false, 0.3);
  // Our books, pushed to the front.
  let a = end - 1.005,
    k = 0;
  while (a < end - 0.07) {
    const b = 0.035 + 0.05 * r(k++),
      l = 0.22 + 0.1 * r(k++);
    if (a + b > gap - 0.05 && a < gap + 0.05) {
      a = gap + 0.05;
      continue;
    }
    if (a + b > end - 0.04) break;
    box(a + b / 2, top + l / 2, 0.105, b - 0.004, l, 0.15, [0x5c2a22, 0x2f4a3f, 0x223a52, 0x6e5a3a, 0x3a2f3d, 0x7a4a28][k % 6]);
    a += b;
  }
  // Their shelves: a boxwood rule on cotton reels, three high, against the
  // back of the case, from the gap back toward the door end.
  const x0 = gap - 0.44,
    x1 = gap - 0.08,
    bz = -0.061;
  for (let s = 0; s < 3; s++) {
    const y = top + 0.003 + s * 0.031;
    box((x0 + x1) / 2, y + 0.0015, bz, x1 - x0, 0.003, 0.014, 0xd9b77a);
    for (const x of [x0 + 0.01, (x0 + x1) / 2, x1 - 0.01]) {
      pole(x, y + 0.0165, bz, 0.004, 0.027, 0xe8dcc0);
      for (const dy of [0.004, 0.029]) pole(x, y + dy, bz, 0.0065, 0.003, 0x8a5a30);
    }
    // The books, all bound alike in strips of jacket board.
    const span = x1 - x0 - 0.03;
    for (let b = 0; b < 7; b++) {
      const t = span / 7;
      box(x0 + 0.015 + (b + 0.5) * t, y + 0.0035 + 0.0115, bz, t - 0.0008, 0.023, 0.011, [0xcdb98f, 0xc1ab7f, 0xd4c39b][b % 3]);
    }
    print((x0 + x1) / 2, y + 0.015, bz + 0.0056, span, 0.023, 'lenoxLend' + s);
  }
  // A matchbox desk with the register open on it, and a lamp: a thimble
  // holding oil and a wick, trimmed by the lampman on the rota.
  const dx = gap - 0.03;
  box(dx, top + 0.008, -0.03, 0.036, 0.016, 0.052, 0x8f3a26);
  print(dx, top + 0.0165, -0.03, 0.034, 0.05, 'lenoxLoans', pi / 2, -pi / 2);
  pole(gap + 0.03, top + 0.009, -0.05, 0.0085, 0.018, 0xc9c2b0, 'white', 'metal');
  add('jewel', gap + 0.03, top + 0.0215, -0.05, 0.003, 0.006, 0.003, 0xffc35a, 'white', 0, 0, 0, 'glow');
  // The rules, pinned to the back of one of our books.
  print(gap + 0.12, top + 0.06, 0.029, 0.06, 0.042, 'lenoxLendRule', pi);
  for (const x of [gap + 0.095, gap + 0.145]) ball(x, top + 0.078, 0.028, 0.003, 0.003, 0.002, brass);
  touch(dx, top + 0.02, -0.03, 0.03, 0.14, 'Read the register', (audio, notify) => {
    audio.books?.('book', true);
    notify('October. Out on the 20th, Lampmen’s rules, Brandt. On the 24th, Weather 1953–, Okafor. On the 27th, The voids of No. 46, Pell.', 7000);
    tell('lenox-lending', 'The lending shelf', 'Found the lending shelf kept behind the bottom row of the fiction case.');
  });
}

// ---- The directory on the floor ----------------------------------------------
// Trow's directory for 1890, lying on its back by the side table where a
// reader put it down. Its boards are sound; a beetle's larva has gone in at
// the fore-edge and eaten a gallery through the lowest gatherings to the
// spine. The gallery is the height of an eight-millimetre visitor.
function directoryPage() {
  if (textures.lenoxTrow) return;
  lettering('lenoxTrow', 400, 600, '#ecdcb6', '#2a2016', (c, w, h) => {
    const names = [
      'Carmody Patrick, builder, 31 Chambers, h 44 Hudson',
      'Carney James, porter, h 117 Christopher',
      'Carolan Michael, liquors, 402 Hudson',
      'Carpenter Wm. H., clerk, h 9 Perry',
      'Carr Bridget, wid. John, h 50 Hudson',
      'Carrigan Thos., cooper, 23 Barrow, h do',
      'Carroll Daniel, cartman, h 6 Charles',
      'Carroll Ellen, dressmkr, h 48 Hudson',
      'Carson Robt., engineer, h 281 W. 11th',
      'Carter Saml., oysters, Gansevoort Mkt',
      'Cary Henry, printer, 59 Ann, h 12 Bank',
      'Casey John, policeman, h 47 Hudson',
      'Cashman Wm., plumber, 361 Bleecker',
      'Cassidy Owen, mason, h 15 Morton',
      'Caswell Geo., druggist, 50 Hudson',
      'Cavanagh Pk., blacksmith, 16 Jane',
      'Chalmers Jas., shipjoiner, h 7 Leroy',
      'Chamberlain Jos., watches, 51 Hudson',
      'Chapman Ann, boarding, h 45 Hudson',
      'Chase Edw., lamplighter, h 46 Hudson',
    ];
    c.font = 'bold 15px Georgia';
    c.fillText('TROW’S NEW YORK CITY DIRECTORY.', 30, 26);
    c.fillText('243', w - 50, 26);
    c.fillRect(20, 34, w - 40, 1.2);
    c.font = '13.5px Georgia';
    names.forEach((t, i) => c.fillText(t, 22, 58 + i * 26.5, w - 40));
  });
}
export function directory() {
  directoryPage();
  const W = 0.165,
    D = 0.24,
    board = 0.003,
    low = 0.013,
    block = 0.038,
    s = 0.004;
  // The gallery: a wandering line from the fore-edge (local +x) to the
  // spine, in cells of 4 mm. A cell is open when the line passes within
  // 3.4 mm of its middle.
  const path = [];
  for (let t = 0; t <= 1; t += 0.01) path.push([W / 2 - t * (W - 0.02), 0.03 * Math.sin(t * 7.3) + 0.018 * Math.sin(t * 17 + 1) - 0.01]);
  const nx = Math.round(W / s),
    nz = Math.round(D / s),
    open = [];
  for (let i = 0; i < nx; i++) {
    open[i] = [];
    for (let j = 0; j < nz; j++) {
      const x = -W / 2 + (i + 0.5) * s,
        z = -D / 2 + (j + 0.5) * s;
      open[i][j] = path.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.0034);
    }
  }
  const near = (i, j) => {
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (open[i + a]?.[j + b]) return true;
    return false;
  };
  group(1.47, 0, -5.55, 0.42, () => {
    // Boards, cloth gone to the colour of tea, and the leaves above the
    // gallery as one block.
    box(0, board / 2, 0, W + 0.006, board, D + 0.006, 0x5a3b28);
    box(0, block - board / 2, 0, W + 0.006, board, D + 0.006, 0x5a3b28);
    box(-W / 2 - 0.002, block / 2, 0, 0.006, block, D + 0.006, 0x4a2f20);
    box(0.0, (low + block - board) / 2, 0, W, block - board - low, D, 0xe6d2a6);
    print(0, low - 0.0002, 0, W, D, 'lenoxTrow', 0, pi / 2);
    // The lower gatherings, cell by cell: whole runs where nothing shows,
    // leaf by leaf beside the gallery.
    for (let j = 0; j < nz; j++) {
      let run = -1;
      for (let i = 0; i <= nx; i++) {
        const solidCell = i < nx && !open[i][j] && !near(i, j);
        if (solidCell && run < 0) run = i;
        if (!solidCell && run >= 0) {
          box(-W / 2 + ((run + i) / 2) * s, (board + low) / 2, -D / 2 + (j + 0.5) * s, (i - run) * s, low - board, s, 0xe6d2a6);
          run = -1;
        }
        if (i < nx && !open[i][j] && near(i, j))
          for (let k = 0; k < 4; k++)
            box(-W / 2 + (i + 0.5) * s, board + (k + 0.5) * 0.0025, -D / 2 + (j + 0.5) * s, s, 0.0024, s, k % 2 ? 0xe9d6ab : 0xcfb88a);
      }
    }
    // Frass: the pellets the larva leaves behind it, along the floor of the gallery.
    path.forEach(([x, z], k) => {
      if (k % 2) return;
      add('ball', x + 0.0012 * Math.sin(k * 3.1), board + 0.0003, z + 0.0012 * Math.cos(k * 2.3), 0.0007, 0.0005, 0.0009, 0xb79a6a);
    });
    // The larva, curled, working at the end of the gallery near the spine.
    const [ex, ez] = path[path.length - 1];
    animateParts(
      ex + 0.002,
      board + 0.0025,
      ez,
      (m, t) => {
        const q = 0.12 * Math.sin((t ?? performance.now() / 1000) * 1.3);
        m.makeRotationY(q);
      },
      () => group(ex + 0.002, board + 0.0025, ez, 0, () => {
        for (let k = 0; k < 9; k++) {
          const a = -0.4 + k * 0.42,
            rr = 0.0022;
          ball(rr * Math.cos(a), 0.0004 * k * 0.1, rr * Math.sin(a), 0.0016 - k * 0.00005, 0.0017, 0.0016, 0xf4ecd8);
        }
        ball(0.0022 * Math.cos(3.4), 0.0004, 0.0022 * Math.sin(3.4), 0.0011, 0.001, 0.0011, 0x8a5a2a);
      }),
      3,
    );
    touch(ex, board + 0.003, ez, 0.004, 0.02, 'Look at the larva', (audio, notify) => {
      audio.books?.('book', false);
      notify('A furniture beetle’s larva, curled in the gallery it has eaten. It will pupate near the surface and leave by a round hole a millimetre and a half across.', 7000);
      tell('lenox-worm', 'The bookworm', 'Walked into an 1890 directory through the gallery a beetle larva ate, and found the larva.');
    });
  });
}
