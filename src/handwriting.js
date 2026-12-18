// Handwriting and typewriting for anything a person on the block wrote.
//
//   ctx.font = hand('june', 28);            June Lee's hand at 28 px
//   ctx.font = hand('plumber 1962', 22);    any other writer: the same key
//                                           always gives the same hand
//   ctx.font = hand('luca', 40, 'chalk');   the same hand with another tool:
//                                           pen fountain felt pencil chalk
//                                           grease crayon
//   ctx.font = typed(24);                   a worn manual typewriter
//
// A key is a resident's file name in docs/people (june, hal, littlelou) or
// any words that name one writer. Printed matter keeps its printing type.
//
// On a canvas made by canvas() or lettering(), fillText in one of these
// fonts is written, not set: the line drifts, words sit unevenly, the
// pressure changes. write() does the same for a block of text, wraps it to
// a width and can cross a word out, add one above the line or underline it:
//
//   write(ctx, 'Sift flour once twice.|Walnuts separate.', x, y,
//         { who: 'imani', px: 30, width: 420, strike: 'once', insert: 'twice' });
//
// docs/fonts.md names the faces, their designers and their licences.

// Each face: the scale that brings its small letters to about 0.48 em
// (a little more for the thin, light hands, so they read; less where loops
// are tall or letters wide), whether its letters join, and a stroke to add
// where the drawing is thin. Measured from the files in art/fonts.
const faces = {
  ReenieBeanie: [1.3, 0, 0.006], // a fast ballpoint scrawl
  NothingYouCouldDo: [1.02, 0, 0.004], // hurried, leaning hard
  Zeyada: [1.2, 0, 0.006], // quick and educated, half joined
  Kalam: [0.94, 0, 0], // an everyday pen, easy to read
  Caveat: [1.24, 0, 0], // a quick modern hand, half joined
  ArchitectsDaughter: [1.04, 0, 0.004], // a draughtsman's lettering
  CedarvilleCursive: [1.13, 1, 0.004], // a clerk's looped cursive
  PlaywriteUSTrad: [0.91, 1, 0], // school cursive of the Palmer kind
  LaBelleAurore: [1.04, 1, 0.006], // an old looping letter hand
  PermanentMarker: [0.8, 0, 0], // a felt marker, capitals
  JustMeAgainDownHere: [1.39, 0, 0.004], // a tradesman's mixed capitals
  Schoolbell: [1.06, 0, 0], // a child's printing
  SquarePeg: [1.36, 0, 0.008], // tall, fine, sure of itself
  Solitreo: [1.02, 0, 0], // a slanted pen with old figures
  ShadowsIntoLight: [0.98, 0, 0.004], // tall narrow printing
  PatrickHand: [1.12, 0, 0], // careful separate letters
  SpecialElite: [0.98, 0, 0], // the typewriter
  NanumPenScript: [1.3, 0, 0], // Korean, only the syllables the block writes (art/fonts)
};
const keys = 'SpecialElite';

// What each tool does to a line: how far the ink thins from word to word,
// a stroke added round the letters (in em), how much of the line the
// surface's tooth takes away, and the size of that tooth (in em).
const tools = {
  pen: [0.84, 0, 0, 0],
  fountain: [0.7, 0.012, 0, 0],
  felt: [0.9, 0.034, 0, 0],
  pencil: [0.6, 0.012, 0.3, 0.026],
  chalk: [0.74, 0.05, 0.62, 0.05],
  grease: [0.8, 0.055, 0.4, 0.04],
  crayon: [0.76, 0.05, 0.5, 0.045],
};

// The 36 residents (file names in docs/people): face, usual tool, size,
// lean (radians, forward is positive), how unruly (0 a drawing office, 1
// a child), and C for those who write in capitals. Chosen from the
// portraits: age first (the oldest learned a school cursive, the children
// print), then trade.
const residents = {
  // 44
  ruth: ['PlaywriteUSTrad', 'fountain', 0.94, 0.06, 0.3], // the oldest tenant: the Palmer cursive her school drilled
  architect: ['ArchitectsDaughter', 'pencil', 0.92, 0, 0.12, 'C'], // Clara letters as she does on a drawing
  theo: ['Caveat', 'pencil', 0.98, 0.06, 0.42], // sound effects and cue sheets, fast
  ken: ['PatrickHand', 'pen', 0.96, 0, 0.12], // sets type by hand and prints like it
  zoe: ['NothingYouCouldDo', 'pencil', 0.94, 0.05, 0.5], // an audition pianist marking a score on the move
  // 45
  lou: ['JustMeAgainDownHere', 'pencil', 1.04, 0.02, 0.46], // Lou Byrne: a working man's pencil, mixed capitals
  joe: ['ReenieBeanie', 'pen', 1, 0.04, 0.55], // a father with a baby on one arm
  sun: ['ShadowsIntoLight', 'pen', 0.96, 0.02, 0.3], // labels the backs of photographs
  littlelou: ['Schoolbell', 'pencil', 1.16, -0.03, 0.95], // eight years old
  robin: ['Schoolbell', 'felt', 1.08, -0.05, 0.66], // the other twin, who rules lines first
  park: ['PatrickHand', 'pen', 1, 0.02, 0.24], // Mrs Park: every Latin letter made separately and with care
  // 46
  iris: ['Zeyada', 'pencil', 1.08, 0.06, 0.48], // a cover painter signing in soft pencil
  imani: ['SquarePeg', 'fountain', 1, 0.03, 0.12], // writes names on cakes for a living
  jules: ['ReenieBeanie', 'pen', 0.9, 0.1, 0.62], // a night nurse charting at four in the morning
  fern: ['Solitreo', 'fountain', 0.9, 0.02, 0.16], // captions under botanical plates
  // 47
  sol: ['Solitreo', 'pen', 0.88, -0.02, 0.24], // an old cab driver with a watchmaker's patience
  bea: ['ShadowsIntoLight', 'felt', 1.1, -0.04, 0.62], // a girl who signals with flags
  otis: ['JustMeAgainDownHere', 'pencil', 0.98, 0.05, 0.4], // a boat carpenter's flat pencil
  vera: ['LaBelleAurore', 'pen', 1, 0.09, 0.32], // retired from the ferry after forty years
  // 48
  mina: ['LaBelleAurore', 'fountain', 0.92, 0.03, 0.2], // an old tailor's letter hand
  ari: ['Kalam', 'pen', 1, 0.03, 0.36], // a cake order, a set list
  luis: ['SquarePeg', 'pen', 1.04, 0.06, 0.34], // a cellist's long strokes
  celeste: ['CedarvilleCursive', 'pencil', 0.96, 0.04, 0.28], // measurements at a fitting
  // 49
  june: ['NothingYouCouldDo', 'pencil', 1, 0.07, 0.46], // lead sheets, fast
  kay: ['ArchitectsDaughter', 'felt', 0.94, 0, 0.2], // a printer's layout hand
  rosie: ['PermanentMarker', 'felt', 1, 0, 0.3, 'C'], // picket signs
  hal: ['Caveat', 'pencil', 1.02, 0.08, 0.6], // a copy desk's yellow pencil
  mel: ['Zeyada', 'fountain', 0.98, 0.08, 0.36], // the crossword, in ink
  // 50
  artie: ['PlaywriteUSTrad', 'pen', 1.02, 0.09, 0.5], // trip sheets in the Checker days
  gia: ['CedarvilleCursive', 'pen', 1, 0.02, 0.24], // an old chess teacher's letters to the editor
  gita: ['Caveat', 'pen', 1, 0.05, 0.36], // advice taken in writing
  dee: ['NothingYouCouldDo', 'felt', 0.92, 0.02, 0.4], // captions on the backs of prints
  // 51
  ed: ['Kalam', 'pen', 0.92, 0, 0.16, 'C'], // train orders: capitals, nothing to misread
  lights: ['PermanentMarker', 'felt', 0.94, -0.04, 0.42], // Dario, a lighting student, on tape
  nina: ['ShadowsIntoLight', 'pen', 1, 0.07, 0.4], // counts and call times
  asha: ['Kalam', 'pencil', 0.9, 0.02, 0.18], // an observing log
};
// Other people whose writing turns up on the block, and other names for
// the residents.
const others = {
  sal: ['ReenieBeanie', 'pen', 1.04, 0.08, 0.5], // trip sheets on a clipboard
  luca: ['Kalam', 'chalk', 1.04, 0.02, 0.3], // the slate at 47
  manny: ['PermanentMarker', 'felt', 0.96, 0.03, 0.5],
  al: ['JustMeAgainDownHere', 'pen', 0.95, 0.03, 0.5],
  brannigan: ['JustMeAgainDownHere', 'pen', 1, 0, 0.36, 'C'], // the superintendent's log
  pell: ['CedarvilleCursive', 'fountain', 0.82, 0.05, 0.1], // O. Pell, Sec.
  lantos: ['LaBelleAurore', 'fountain', 0.84, 0.02, 0.16], // Dr. Imre Lantos, clock repairs
  carmody: ['PlaywriteUSTrad', 'fountain', 1, 0.04, 0.2], // the builder, 1888
  auerbach: ['PlaywriteUSTrad', 'pencil', 0.96, 0.06, 0.3],
  morales: ['PlaywriteUSTrad', 'pen', 0.9, 0.08, 0.3], // E. Morales, inspector, 1953
  frances: ['LaBelleAurore', 'pen', 1.04, 0.1, 0.44],
  eva: ['PlaywriteUSTrad', 'pen', 0.96, 0.04, 0.38],
  lucy: ['ArchitectsDaughter', 'felt', 1, 0.02, 0.3], // Sol's daughter paints scenery
  ellie: ['ShadowsIntoLight', 'pen', 1, 0.04, 0.4], // Hal's daughter, grown
  dot: ['CedarvilleCursive', 'pen', 1, 0.07, 0.36], // Celeste's sister
  'lost wallet': ['Caveat', 'felt', 1, 0.03, 0.4], // the reward bill on the lamp posts
  'farm stand': ['ArchitectsDaughter', 'felt', 1, 0.02, 0.3], // the pumpkin card at the market
  'lost cat': ['PermanentMarker', 'felt', 0.96, 0.02, 0.45],
  clara: 'architect',
  dario: 'lights',
  'mrs park': 'park',
  halmoni: 'park',
  grandma: 'park',
  'lou byrne': 'lou',
  'lou park': 'littlelou',
};
// Who wrote the notes of src/homes/post.js, by their key, where the paper
// does not say. A note not named here is given to the resident whose name
// it is signed with, or else a hand of its own.
const notes = {
  ruthEdit: 'ruth', missingPearl: 'mina', artieMemo: 'artie', solLost: 'sol', form19: 'ed', rosieP: 'rosie',
  gambit: 'gia', sujeonggwa: 'park', bday: 'littlelou', parksRoof: 'robin', selvedge: 'park', rubberBand: 'lou',
  cornerM: 'celeste', dearA: 'celeste', cityHallRain: 'ari', birdFriday: 'asha', docket: 'jules', order: 'imani',
  proofEdit: 'hal', sixth: 'mel', green: 'hal', contact4: 'dee', exposures: 'gia', ferryKid: 'otis', snaps: 'bea',
  rubato: 'nina', tides44: 'theo',
  veraRest: 'vera', peas: 'lights', rehearse: 'nina', picketVote: 'rosie', pearls: 'dot',
};
// Signatures and salutations name the writer: the resident whose first
// name stands alone at the end of a note.
const firsts = {
  clara: 'architect', theo: 'theo', ken: 'ken', zoe: 'zoe', joe: 'joe', sun: 'sun', robin: 'robin', iris: 'iris',
  imani: 'imani', jules: 'jules', fern: 'fern', sol: 'sol', bea: 'bea', otis: 'otis', vera: 'vera', mina: 'mina',
  ari: 'ari', luis: 'luis', celeste: 'celeste', june: 'june', kay: 'kay', rosie: 'rosie', hal: 'hal', mel: 'mel',
  artie: 'artie', gia: 'gia', gita: 'gita', dee: 'dee', ed: 'ed', dario: 'lights', nina: 'nina', asha: 'asha',
  ruth: 'ruth', lou: 'lou', sal: 'sal', luca: 'luca',
};
// The writer of a note: the table above, then a signature in the last
// line, then the key itself (which hashes to a hand of its own).
export function whose(key, text = '') {
  if (notes[key]) return notes[key];
  const last = String(text).split(/\||\n/).filter((l) => l.trim()).pop() || '';
  const sig = last.match(/(?:^|\s{2,}|[—–-]\s*)([A-Z][a-z]+)(?:\s+[A-Z][a-z]+)?\.?\s*$/);
  if (sig && firsts[sig[1].toLowerCase()]) return firsts[sig[1].toLowerCase()];
  return 'note ' + key;
}
// Any other writer takes one of these, by what the key says about them:
// a year, a trade, a child.
const anyone = ['ReenieBeanie', 'NothingYouCouldDo', 'Zeyada', 'Kalam', 'Caveat', 'CedarvilleCursive', 'Solitreo', 'ShadowsIntoLight', 'PatrickHand', 'SquarePeg', 'JustMeAgainDownHere', 'LaBelleAurore'];
const longAgo = ['PlaywriteUSTrad', 'LaBelleAurore', 'CedarvilleCursive'];
const midCentury = ['PlaywriteUSTrad', 'LaBelleAurore', 'CedarvilleCursive', 'JustMeAgainDownHere', 'Solitreo', 'PatrickHand'];
const trades = ['JustMeAgainDownHere', 'ReenieBeanie', 'Kalam', 'Caveat'];

function hash(text, h = 2166136261) {
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
// A generator of its own for each line, so writing never moves the world's
// random numbers and a sheet repainted at another size comes out the same.
function generator(seed) {
  let a = seed >>> 0;
  return (lo = 0, hi = 1) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
}
const known = new Map();
// The writer behind a key: [face, tool, size, lean, unruliness, capitals].
export function writer(who) {
  const key = String(who).trim().toLowerCase();
  let p = known.get(key);
  if (p) return p;
  // A key that says its writer was a child then is a child's hand,
  // whoever grew out of it: 'ellie aged 7'.
  const first = key.split(/[\s,]+/)[0],
    child = /\b(child|kid|girl|boy|pupil|twin|grade|aged? \d+|at (five|six|seven|eight|nine|ten|eleven|twelve))\b/.test(key);
  let named = residents[key] ?? others[key] ?? (child ? null : (residents[first] ?? others[first]));
  if (typeof named === 'string') named = residents[named] ?? others[named];
  if (named) p = named;
  else {
    const h = hash(key),
      r = generator(h),
      year = +(key.match(/\b(1[89]\d\d)\b/) || [])[1] || 0,
      trade = /(plumb|carpent|mover|mason|roofer|electric|mechanic|porter|driver|rigger|fitter|glazier|painter|joiner|plaster|steam|gas|meter|sweep|super|foreman|crew|tuner|repair)/.test(key),
      pool = child ? ['Schoolbell'] : year && year < 1935 ? longAgo : year && year < 1975 ? midCentury : trade ? trades : anyone;
    p = [
      pool[h % pool.length],
      child ? 'pencil' : year && year < 1935 ? 'fountain' : trade ? (r() < 0.6 ? 'pencil' : 'pen') : r() < 0.2 ? 'pencil' : r() < 0.25 ? 'fountain' : 'pen',
      r(0.9, 1.08),
      r(-0.03, 0.1),
      child ? r(0.6, 0.9) : r(0.2, 0.55),
    ];
  }
  known.set(key, p);
  return p;
}
const number = (n) => +n.toFixed(2);
const mark = (who) => String(who).trim().toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
// A CSS font for a writer. The two names after the face carry the writer
// and the tool to the pen below. They match no font, so the browser passes
// over them.
// A size: px, or '#' for a template whose # is replaced by a size later
// (font.replace('#', '14.5')): CSS calc() then applies the face's scale.
const size = (px, k) => (px === '#' ? `calc(#px * ${number(k)})` : number(px * k) + 'px');
export function hand(who, px, style = '') {
  const p = writer(who);
  let tool = '';
  style = String(style)
    .replace(/\b(pen|fountain|felt|pencil|chalk|grease|crayon)\b/g, (t) => ((tool = t), ''))
    .replace(/\s+/g, ' ')
    .trim();
  return `${style ? style + ' ' : ''}${size(px, faces[p[0]][0] * p[2])} ${p[0]}, "by ${mark(who)}"${tool ? `, "in ${tool}"` : ''}, NanumPenScript, cursive`;
}
export function typed(px, style = '') {
  return `${style ? style + ' ' : ''}${size(px, faces[keys][0])} ${keys}, "by typewriter", Courier, monospace`;
}
// Wait for every face before anything is painted. A face that is missing
// from the page (a build without art/fonts) leaves its writers with the
// browser's own cursive.
//
// The faces arrive as @font-face rules. The browser forgets a face loaded
// from a rule whenever the page's style sheets change, and a sheet painted
// again later (readNearby() in prints.js repaints near ones at full size)
// would then be set in a fallback. So each face is also added to the page
// as a FontFace of its own, from the same data, which stays loaded.
export async function inkwell() {
  if (typeof document === 'undefined' || !document.fonts) return [];
  const rules = [];
  for (const sheet of document.styleSheets)
    try {
      for (const rule of sheet.cssRules) if (rule.type === 5) rules.push(rule);
    } catch {}
  await Promise.all(
    rules.map(async (rule) => {
      const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (!faces[family] || [...document.fonts].some((f) => f.family === family && f.held)) return;
      try {
        const face = new FontFace(family, rule.style.getPropertyValue('src'));
        await face.load();
        face.held = true;
        document.fonts.add(face);
      } catch {}
    }),
  );
  const missing = Object.keys(faces).filter((face) => ![...document.fonts].some((f) => f.family.replace(/["']/g, '') === face && f.status === 'loaded'));
  if (missing.length) console.warn('Handwriting faces not in this page: ' + missing.join(', '));
  return missing;
}

// What a font string says about its writer, or null for printing type.
const read = new Map();
function reading(font) {
  let f = read.get(font);
  if (f !== undefined) return f;
  const by = font.match(/["']?by ([a-z0-9 ]+?)["']?(?:,|$)/);
  f = null;
  if (by) {
    const typing = by[1] === 'typewriter',
      p = typing ? [keys, 'pen', 1, 0, 0.3] : writer(by[1]),
      tool = (font.match(/["']?in ([a-z]+)["']?(?:,|$)/) || [])[1];
    f = {
      px: +(font.match(/([\d.]+)px/) || [0, 16])[1],
      p,
      face: faces[p[0]],
      tool: tools[typing ? 'pen' : tool || p[1]] || tools.pen,
      typing,
      seed: hash(by[1]),
    };
  }
  if (read.size > 4000) read.clear();
  read.set(font, f);
  return f;
}
// A typewriter has no curly quotes, long dashes or accents.
const plain = { '‘': "'", '’': "'", '“': '"', '”': '"', '—': '--', '–': '-', '…': '...', '•': '*', '×': 'x', '÷': '/', '→': '->', '←': '<-', '·': '.' };
const struck = (text) => text.replace(/[‘’“”—–…•×÷→←·]/g, (c) => plain[c]);
// Signs most hands have no letter for are drawn with the same pen.
const drawn = {
  '✓': [[-0.02, -0.22], [0.14, -0.02], [0.5, -0.62]],
  '→': [[0.04, -0.26], [0.66, -0.26], [0.46, -0.42], [0.66, -0.26], [0.46, -0.1]],
  '←': [[0.66, -0.26], [0.04, -0.26], [0.24, -0.42], [0.04, -0.26], [0.24, -0.1]],
  '↑': [[0.3, 0], [0.3, -0.62], [0.14, -0.42], [0.3, -0.62], [0.46, -0.42]],
  '↓': [[0.3, -0.62], [0.3, 0], [0.14, -0.2], [0.3, 0], [0.46, -0.2]],
};

let scratch, tooth;
// The tooth of paper, slate or film: specks that take no mark.
function grain(context) {
  if (tooth) return tooth;
  const n = 128,
    tile = document.createElement('canvas');
  tile.width = tile.height = n;
  const k = tile.getContext('2d'),
    data = k.createImageData(n, n),
    r = generator(7741),
    coarse = Float32Array.from({ length: 32 * 32 }, () => r());
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = x / 4,
        v = y / 4,
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        at = (p, q) => coarse[(q & 31) * 32 + (p & 31)],
        soft = (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b,
        speck = soft * 0.55 + r() * 0.45;
      data.data[(y * n + x) * 4 + 3] = Math.max(0, Math.min(1, (speck - 0.42) * 3.1)) * 255;
    }
  k.putImageData(data, 0, 0);
  return (tooth = context.createPattern(tile, 'repeat'));
}

let habit = null;
// One line in a hand: c is the canvas, fill and stroke the browser's own
// fillText and strokeText.
function scribe(c, fill, stroke, text, x, y, max, f, outline) {
  const p = f.p,
    em = f.px,
    mess = habit?.mess ?? p[4],
    lean = habit?.lean ?? p[3],
    [thin, weight, bite, speck] = f.tool;
  if (p[5]) text = text.toUpperCase();
  if (f.typing) text = struck(text);
  // Words and the gaps between them. A hand leaves a fair gap between
  // words whatever its space is drawn as (some faces' are a hair wide),
  // and joined hands a little more, so loops do not run words together.
  const em0 = f.px,
    parts = text.match(/\s+|[✓→←↑↓]|[^\s✓→←↑↓]+/g) || [],
    widths = parts.map((part) =>
      drawn[part] && !f.typing
        ? em0 * 0.62
        : part.trim() || f.typing
          ? c.measureText(part).width
          : Math.max(c.measureText(part).width, em0 * 0.3 * part.length) + (f.face[1] ? em0 * 0.1 * part.length : 0),
    ),
    full = widths.reduce((a, b) => a + b, 0);
  if (!(full > 0)) return;
  const squeeze = max > 0 && full > max ? max / full : 1,
    wide = full * squeeze,
    align = c.textAlign,
    back = align === 'center' ? 0.5 : align === 'right' || align === 'end' ? 1 : 0,
    r = generator(hash(text, f.seed) + Math.round(x) * 7919 + Math.round(y) * 104729),
    slope = Math.tan(r(-1, 1) * 0.012 * mess),
    wave = [r(0, 6.3), r(5, 9) * em, r(0, 6.3), r(2.2, 3.6) * em],
    rise = (u) => slope * (u - full * back) + em * mess * (0.03 * Math.sin(u / wave[1] + wave[0]) + 0.014 * Math.sin(u / wave[3] + wave[2])),
    heavy = weight + f.face[2],
    box = c.measureText('Hgjpd'),
    up = (box.fontBoundingBoxAscent ?? em) + em * 0.2,
    down = (box.fontBoundingBoxDescent ?? em * 0.4) + em * 0.2,
    side = em * 0.4;
  let t = c,
    scale = 1;
  c.save();
  if (bite && !outline) {
    // Chalk, pencil and wax are drawn aside, lose what the tooth of the
    // surface takes, and are laid down in one piece.
    const m = c.getTransform();
    scale = Math.min(Math.hypot(m.a, m.b), 4096 / (wide + side * 2), 1024 / (up + down));
    scratch ??= document.createElement('canvas');
    const w = Math.ceil((wide + side * 2) * scale),
      h = Math.ceil((up + down) * scale);
    if (scratch.width < w) scratch.width = w + 64;
    if (scratch.height < h) scratch.height = h + 16;
    t = scratch.getContext('2d');
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = 'source-over';
    t.globalAlpha = 1;
    t.clearRect(0, 0, w, h);
    t.font = c.font;
    t.fillStyle = t.strokeStyle = c.fillStyle;
    t.textBaseline = c.textBaseline;
    t.setTransform(scale, 0, 0, scale, side * scale, up * scale);
  } else {
    c.translate(x - wide * back, y);
    if (!outline) c.strokeStyle = c.fillStyle;
  }
  t.textAlign = 'left';
  t.lineJoin = t.lineCap = 'round';
  t.scale(squeeze, 1);
  const ink = c.globalAlpha,
    joined = f.face[1],
    loose = !joined && (f.typing || mess > 0.16),
    put = (s, u, v, turn, grow, press) => {
      t.save();
      t.translate(u, v);
      t.rotate(turn);
      // The lean shears each word forward on its own baseline.
      t.transform(grow, 0, -lean * grow, grow, 0, 0);
      t.globalAlpha = (t === c ? ink : 1) * press;
      const shape = drawn[s];
      if (shape && !f.typing) {
        t.lineWidth = em * (0.05 + heavy);
        t.beginPath();
        shape.forEach(([a, b], i) => t[i ? 'lineTo' : 'moveTo'](a * em * 0.9, b * em * 0.9));
        t.stroke();
      } else {
        if (heavy > 0 && !outline) {
          t.lineWidth = em * heavy;
          stroke.call(t, s, 0, 0);
        }
        fill.call(t, s, 0, 0);
      }
      t.restore();
    };
  // The pen thins as it empties and is pressed afresh every few words.
  let u = 0,
    load = r(0.4, 1);
  for (const [k, part] of parts.entries()) {
    const w = widths[k];
    if (part.trim()) {
      load -= r(0.05, 0.3);
      if (load < 0) load = r(0.7, 1);
      const press = thin + (1 - thin) * Math.min(1, load + r(0, 0.3)),
        v = rise(u) + r(-1, 1) * 0.022 * em * mess,
        turn = Math.atan(slope) + r(-1, 1) * 0.014 * mess,
        grow = 1 + r(-1, 1) * 0.035 * mess,
        shift = u + r(-1, 1) * 0.05 * em * mess;
      if (!loose || drawn[part]) put(part, shift, v, turn, grow, press);
      else {
        // Letters made one at a time never sit quite alike. A worn
        // typewriter drops and lightens the same keys every time.
        let step = 0;
        for (const letter of part) {
          const k = f.typing ? hash(letter, 77) / 4294967296 - 0.5 : 0;
          put(
            letter,
            shift + step + (f.typing ? 0 : r(-1, 1) * 0.012 * em * mess),
            v + (f.typing ? k * 0.05 * em : r(-1, 1) * 0.016 * em * mess),
            f.typing ? k * 0.02 : turn + r(-1, 1) * 0.03 * mess,
            grow,
            f.typing ? 0.74 + 0.26 * r() ** 0.5 : press,
          );
          step += c.measureText(letter).width * grow;
        }
      }
    }
    u += w;
  }
  if (t !== c) {
    const w = Math.ceil((wide + side * 2) * scale),
      h = Math.ceil((up + down) * scale),
      size = Math.max(0.6, speck * em * scale * 0.25);
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalAlpha = bite;
    t.globalCompositeOperation = 'destination-out';
    const specks = grain(t);
    specks.setTransform(new DOMMatrix([size, 0, 0, size, r(0, 512), r(0, 512)]));
    t.fillStyle = specks;
    t.fillRect(0, 0, w, h);
    c.drawImage(scratch, 0, 0, w, h, x - wide * back - side, y - up, w / scale, h / scale);
  }
  c.restore();
}

const penned = new WeakSet();
const raw = () => CanvasRenderingContext2D.prototype;
// Make a canvas write what it is given in a hand() or typed() font. Other
// fonts are set as before.
export function pen(c) {
  if (penned.has(c)) return c;
  penned.add(c);
  const fill = c.fillText,
    stroke = c.strokeText;
  c.fillText = function (text, x, y, max) {
    const f = reading(this.font);
    return f ? scribe(this, fill, stroke, String(text), x, y, max, f, false) : fill.apply(this, arguments);
  };
  c.strokeText = function (text, x, y, max) {
    const f = reading(this.font);
    return f ? scribe(this, stroke, stroke, String(text), x, y, max, f, true) : stroke.apply(this, arguments);
  };
  return c;
}

const list = (v) => (v == null ? [] : [].concat(v));
// A word without the stop or comma after it, for strike, insert and underline.
const bare = (word) => word.replace(/[.,;:!?]+$/, '');
// A wavering stroke from one point to another.
function drag(c, r, x0, y0, x1, y1, em, mess) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / (em * 0.9)));
  c.beginPath();
  c.moveTo(x0, y0);
  for (let i = 1; i <= n; i++) {
    const s = i / n;
    c.quadraticCurveTo(
      x0 + (x1 - x0) * (s - 0.5 / n),
      y0 + (y1 - y0) * (s - 0.5 / n) + r(-1, 1) * em * 0.05 * (0.4 + mess),
      x0 + (x1 - x0) * s,
      y0 + (y1 - y0) * s + (i < n ? r(-1, 1) * em * 0.03 * (0.4 + mess) : 0),
    );
  }
  c.stroke();
}
// Write a block of text at (x, y), the left end of its first baseline.
// Lines break at | or a new line, and at options.width if given.
//
//   who       the writer (a key as for hand); typed: true for the typewriter
//   px        size, as for hand()                          default 28
//   width     wrap to this many canvas units
//   leading   line pitch in px                             default 1.32 × px
//   tool      pen fountain felt pencil chalk grease crayon default the writer's own
//   color     ink
//   align     left, center or right, within width
//   strike    a word or words crossed out and still readable
//   insert    words left out and added above the line with a caret
//   underline a word or words underlined
//   lean, mess  override the writer's habits
//
// Returns { lines, width, height, bottom }: bottom is the last baseline.
export function write(c, text, x, y, options = {}) {
  const { who = 'someone', px = 28, width, tool = '', color, align = 'left', style = '' } = options,
    font = options.typed ? typed(px, style) : hand(who, px, (style + ' ' + tool).trim()),
    p = options.typed ? [keys, 'pen', 1, 0, 0.3] : writer(who),
    mess = options.mess ?? p[4],
    leading = options.leading ?? px * 1.32,
    r = generator(hash(String(text), hash(String(who))) + Math.round(x) * 31 + Math.round(y) * 17),
    fill = penned.has(c) ? null : raw().fillText,
    f = reading(font);
  c.save();
  c.font = font;
  if (color) c.fillStyle = color;
  c.textAlign = 'left';
  const em = f.px,
    plain = (s) => c.measureText(p[5] ? s.toUpperCase() : s).width,
    // A word as wide as scribe() draws it, so a strike, an insert or an
    // underline lands on the word it belongs to.
    measure = (s) =>
      !fill || f.typing || !s ? plain(s) : Math.max(plain(s), em * 0.3 * s.length) + (f.face[1] ? em * 0.1 * s.length : 0),
    // The gap the pen leaves between words (see scribe).
    space = f.typing ? plain(' ') : Math.max(plain(' '), em * 0.3) + (f.face[1] ? em * 0.1 : 0),
    added = list(options.insert),
    rows = [];
  for (const paragraph of String(text).split(/\n|\|/)) {
    let row = [],
      used = 0;
    for (const word of paragraph.split(/ /)) {
      const gap = added.includes(bare(word)),
        w = gap ? 0 : measure(word);
      if (width && row.length && used + space + w > width) {
        rows.push(row);
        row = [];
        used = 0;
      }
      row.push([word, row.length ? used + space : 0, w, gap]);
      used += (row.length > 1 ? space : 0) + w;
    }
    rows.push(row);
  }
  const prior = habit;
  habit = { mess, lean: options.lean ?? p[3] };
  // The left edge wanders down the page.
  const creep = r(-0.04, 0.1) * mess * em;
  let widest = 0;
  rows.forEach((row, i) => {
    // A word to be added later leaves a second space, where the caret goes.
    const line = row.map((w) => (w[3] ? '' : w[0])).join(' '),
      long = line ? line.split(' ').reduce((sum, word, k) => sum + measure(word) + (k ? space : 0), 0) : 0,
      left = x + (align === 'center' ? ((width ?? long) - long) / 2 : align === 'right' ? (width ?? long) - long : 0) + creep * i + r(-1, 1) * 0.1 * em * mess,
      base = y + i * leading;
    widest = Math.max(widest, long);
    if (line.trim()) {
      if (fill) scribe(c, fill, raw().strokeText, line, left, base, undefined, f, false);
      else c.fillText(line, left, base);
    }
    // Second thoughts.
    c.strokeStyle = c.fillStyle;
    c.lineCap = 'round';
    c.lineWidth = em * 0.05;
    let at = 0;
    for (const [word, , w, gap] of row) {
      const here = left + at;
      if (gap) {
        const up = em * 0.62;
        c.beginPath();
        c.moveTo(here - space * 0.45, base + em * 0.12);
        c.lineTo(here, base - em * 0.22);
        c.lineTo(here + space * 0.45, base + em * 0.12);
        c.stroke();
        c.save();
        c.font = options.typed ? typed(px * 0.8, style) : hand(who, px * 0.8, (style + ' ' + tool).trim());
        c.translate(here, base - up);
        c.rotate(r(-0.07, -0.01));
        c.textAlign = 'center';
        if (fill) scribe(c, fill, raw().strokeText, word, 0, 0, undefined, reading(c.font), false);
        else c.fillText(word, 0, 0);
        c.restore();
        at += space;
        continue;
      }
      if (list(options.strike).includes(bare(word))) {
        const lift = em * r(0.2, 0.3);
        drag(c, r, here - em * 0.08, base - lift, here + w + em * 0.08, base - lift + r(-1, 1) * em * 0.06, em, mess);
        if (mess > 0.45) drag(c, r, here + w + em * 0.04, base - lift - em * 0.08, here - em * 0.05, base - lift + em * 0.07, em, mess);
      }
      if (list(options.underline).includes(bare(word))) drag(c, r, here - em * 0.04, base + em * 0.16, here + w + em * 0.04, base + em * 0.14, em, mess);
      at += w + space;
    }
  });
  habit = prior;
  c.restore();
  return { lines: rows.length, width: widest, height: rows.length * leading, bottom: y + (rows.length - 1) * leading };
}
