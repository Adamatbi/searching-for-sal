// What is written in the things a hand goes to at Lenox Books, on the
// shop's one sheet of small print (sheet.js). Each paper says what its
// writer needed it to say: a want, a price, a date, a call number.
import { cell } from './sheet.js';
import { typed, write } from '../handwriting.js';

// Lines of type, top-left, each 'px' high.
function type(c, rows, x, y, px, lead = 1.3) {
  c.font = typed(px);
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
}
function set(c, rows, x, y, font, px, lead = 1.25) {
  c.font = font.replace('#', px);
  rows.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
}

// ---- The want catalogue ------------------------------------------------
// A library catalogue bought in 1979 from the Hudson Park branch when it
// went over to microfiche. Lenox files its customers' standing wants in it
// by author. The guide card's tab says the span; the first card behind it
// is the oldest want in that span.
export const drawers = [
  ['A – Bal', 'AUDEN, W. H.', 'The Orators. Faber, 1932. 1st.', 'R. Ellison, 44. to $300.', 'Pratt quoted $650, 3/14. told her.', 'Wants R. Ellison (No. 44) at up to $300. Pencil: Pratt quoted $650 on 3/14. Told her.'],
  ['Bam – Bro', 'BALDWIN, James', 'Go Tell It on the Mountain. 1953.', 'Hector (Bleecker). in d.j. only.', 'not to resell. for his mother.', 'Hector on Bleecker, in jacket only. Pencil: not to resell, it is for his mother.'],
  ['Bru – Che', 'CARO, Robert A.', 'The Power Broker. Knopf, 1974.', 'signed 1st. 3 wants on file.', 'one copy seen in 9 years. Strand.', 'A signed first. Three wants on file. Pencil: one copy seen in nine years, at the Strand.'],
  ['Chi – Dun', 'CHEEVER, John', 'The Way Some People Live. 1943.', 'E. Vega, 51 - 2F.', 'father’s copy lost moving to Perry.', 'E. Vega, 51, second floor. His father’s copy was lost in the move to Perry Street.'],
  ['Dur – Fla', 'ELLISON, Ralph', 'Invisible Man. Random House, 1952.', 'Mrs. Ellison asks every year', 'whether he was family. no.', 'Pencil: Mrs. Ellison asks every year whether he was family. No.'],
  ['Fle – Gre', 'FITZGERALD, F. Scott', 'The Beautiful and Damned. 1922.', 'HAVE: fair, shelf 3. $140.', 'Gita has the call slip.', 'Have one: fair copy, shelf 3, $140. Gita has the call slip.'],
  ['Gri – Hur', 'HOFSTADTER, Douglas', 'Gödel, Escher, Bach. 20th anniv.', 'P.S. 3 library, 2 copies.', 'P.O. only. tax exempt.', 'P.S. 3 library, two copies, on a purchase order only, tax exempt.'],
  ['Hus – Kin', 'JAMES, Henry', 'Washington Square. Harper, 1881.', 'Lantos estate? ask at 51.', 'Sol says the books went to Ohio.', 'Pencil: Lantos estate? Ask at 51. Then, in another pencil: Sol says the books went to Ohio.'],
  ['Kip – Mar', 'LARSEN, Nella', 'Passing. Knopf, 1929.', 'D. Ruiz, 50. any copy', 'with the 1929 jacket.', 'D. Ruiz, upstairs at 50: any copy with the 1929 jacket.'],
  ['Mas – O', 'MORRISON, Toni', 'Jazz. Knopf, 1992. signed.', 'Vic, Night Owl. for the bar.', 'will trade 2 Thursdays, a table.', 'Vic at the Night Owl, for the bar. Will trade two Thursdays and a table.'],
  ['P – Sm', 'PETRY, Ann', 'The Street. Houghton, 1946.', 'Celeste, 48. found one in', 'Hudson, N.Y. $85 + post. call her.', 'Celeste at 48. Found one up the river in Hudson, $85 and postage. Call her.'],
  ['Sn – Z', 'WHITE, E. B.', 'Here Is New York. Harper, 1949.', 'always. keep two on hand.', 'gift wrap: they all want it.', 'Always. Keep two on hand; they all want it gift-wrapped.'],
];
drawers.forEach(([span, who, title, a, b], i) => {
  cell('lxTab' + i, 3.2, (c, w, h) => set(c, [span], 12, h * 0.72, 'bold #px Georgia', h * 0.62));
  cell('lxCard' + i, 1.65, (c, w, h) => {
    c.fillRect(0, h * 0.2, w, 1.4);
    type(c, [who, title], 10, h * 0.16, 17);
    write(c, a + '|' + b, 12, h * 0.52, { who: i % 3 === 2 ? 'gita' : 'lenox owner', px: 21, width: w - 20, leading: 26 });
  });
});

// ---- Books that come down off the shelf --------------------------------
// [spine, back of the cover, cloth, what is found when it opens]
export const pulls = [
  [
    'LEAVES OF GRASS',
    (c, w, h) => {
      write(c, 'Frances Byrne|from her godmother|Our Lady of Pompeii|13 May 1951', 20, 48, { who: 'frances godmother 1951', px: 25, tool: 'fountain', leading: 33 });
      write(c, '$22', w - 70, h - 20, { who: 'gita', px: 20, tool: 'pencil' });
    },
    0xc9b48a,
    'On the flyleaf, in fountain pen: Frances Byrne, from her godmother, Our Lady of Pompeii, 13 May 1951. In pencil in the corner: $22.',
  ],
  [
    'NEW YORK CITY GUIDE',
    (c, w, h) => {
      c.strokeRect(24, 22, w - 48, h - 64);
      set(c, ['EX LIBRIS'], 50, 58, 'bold #px Georgia', 20);
      set(c, ['Abram Auerbach', '51 Hudson Street'], 50, 96, 'italic #px Georgia', 24);
      write(c, '$45  map intact', 30, h - 14, { who: 'lenox owner', px: 18, tool: 'pencil' });
    },
    0xb7c2a8,
    'A bookplate: Ex libris Abram Auerbach, 51 Hudson Street. The folding map is still in the pocket. Folded down at Greenwich Village. Pencil: $45, map intact.',
  ],
  [
    'THE AGE OF INNOCENCE',
    (c, w, h) => {
      set(c, ['I'], w / 2 - 6, 34, '#px Georgia', 20);
      set(c, ['On a January evening of the early', 'seventies, Christine Nilsson was', 'singing in Faust at the Academy of', 'Music in New York.'], 18, 70, '#px Georgia', 17, 1.35);
      type(c, ['N.Y.C.R.R.  HUDSON DIV.', 'GRAND CENTRAL to RHINECLIFF', 'ONE WAY   OCT 25 2026'], 22, h - 52, 12);
    },
    0xd6c3a0,
    'Chapter I: “On a January evening of the early seventies, Christine Nilsson was singing in Faust at the Academy of Music in New York.” A train ticket keeps the place: Grand Central to Rhinecliff, one way, 25 October.',
  ],
];
pulls.forEach(([spine, page], i) => {
  cell('lxSpine' + i, 7, (c, w, h) => set(c, [spine], 10, h * 0.74, 'bold #px Georgia', h * 0.55));
  cell('lxLeaf' + i, 0.72, page);
});

// ---- The card in the typewriter ----------------------------------------
// Gita is typing the cards for the small-press table, for the fair at
// St. Luke's on 7 November. The machine is the shop's Hermes.
export const card =
  'ORTIZ, Manuel.  Pier 46: A Chess Record. New York: Lenox Editions, 2026. 64 pp., sewn, 31 diagrams. Edition of 200; this one of 20 on Japan paper, signed. $18.';
cell('lxTyped', 1.7, (c, w, h) => {
  type(c, ['ORTIZ, Manuel.  Pier 46: A Chess', 'Record. New York: Lenox Editions,', '2026. 64 pp., sewn, 31 diag'], 14, 40, 15, 1.5);
});
cell('lxFair', 1.7, (c, w, h) => {
  type(c, ['LANTOS, Imre.  The Lever Escape-', 'ment: A Bench Manual. N.Y.: Lenox', 'Editions, 1994. 2nd ptg. Figs. $22.'], 14, 40, 15, 1.5);
  write(c, 'fair - St. Luke’s 11/7', 16, h - 16, { who: 'gita', px: 17, tool: 'pencil' });
});

// ---- Under the desk ----------------------------------------------------
// The joiner's pencil on the underside of the counter top, where only he
// and the cat would look.
cell('lxJoiner', 2.6, (c, w, h) =>
  write(c, 'Lenox Books - counter. 2 of 2.|white oak, 7/4 top, glued 4 boards|K. Haller & Son, 211 W. 10 St.  Apr 1971|no nails in the top. if it moves, call me.', 14, 40, { who: 'k haller joiner 1971', px: 23, tool: 'pencil', leading: 33 }),
);
// The order book has Robert's Rules for the S.L.T.A. "under desk", on account.
cell('lxPell', 1.9, (c, w, h) => {
  type(c, ['S.L.T.A.  acct.', 'Robert’s Rules, 12th', 'paid by stamps'], 14, 36, 17);
  write(c, 'leave by the inlet after six', 14, h - 18, { who: 'gita', px: 19, tool: 'pencil' });
});

// ---- Prices on the case and the till -----------------------------------
cell('lxNoSale', 3, (c, w, h) => type(c, ['NO SALE  0.00', '29 OCT  17:02'], 12, h * 0.42, 22));
