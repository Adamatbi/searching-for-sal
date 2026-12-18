import { hand } from '../handwriting.js';
// Second-floor reading corners. The work benches and these tables
// serve different purposes. Lou is fixing a kettle, Iris plays cards,
// and the railroad man's desk is given over to a season of baseball.
import * as T from 'three';
import {
  box,
  wall,
  ball,
  ring,
  pole,
  line,
  group,
  solid,
  point,
  add,
  plane,
  canvas,
  pi,
  shapes,
  animateParts,
} from '../render.js';
import { handhold } from '../perches.js';
import { link } from '../sweepings.js';
import { hands } from '../time.js';
import { variation } from '../street-trees.js';
import { eased } from '../edges.js';
import { ink, photograph, framed, ellipse, flat, paperOnWall, stains } from '../printshop.js';
import { second, artFor, keepsake } from './editions.js';
import { envelope, cup, pencil, jot, tack } from './post.js';
import { wallBooks, stack, books, armchair, carpet, standardLamp, plaid } from './interiors.js';
import { hearth } from './fortyeight.js';
const half = pi / 2,
  tau = pi * 2,
  { sin, cos } = Math;
const wood = 0x64341e,
  oak = 0xaf753f,
  birch = 0xc5935a,
  inkBlack = 0x242224,
  blue = 0x1e4363,
  brass = 0xdfa75d,
  cream = 0xefe3ce,
  steel = 0xa4aaa5,
  coal = 0x403732,
  straw = 0xe2b156,
  red = 0x993b29,
  green = 0x2f5340;
function salts(x, z) {
  group(x, 0, z, 0.142, () => {
    for (let j = 0; j < 3; j++) {
      let d = j * 0.085;
      pole(d, 0.044, 0, 0.031, 0.088, j % 2 ? 0xfaf3e9 : 0x775335);
      add('cap', d, 0.092, 0, 0.066, 0.02, 0.066, steel, 'white', 0, 0, 0, 'metal');
      for (let i = 0; i < 5; i++)
        pole(d + 0.012 * sin(i * 1.257), 0.102, 0.012 * cos(i * 1.257), 0.0015, 0.001, inkBlack);
    }
  });
}
function lunch() {
  // Halves wrapped in a sheet of butcher's paper, deli spear, poppy seeds.
  box(0, 0.001, 0, 0.306, 0.002, 0.274, 0xfbf5ed, 'white', 0.031);
  for (let i = 0; i < 2; i++) {
    let x = (i - 0.5) * 0.125;
    for (let k = 0; k < 6; k++)
      eased(
        x,
        0.012 + 0.012 * k,
        0,
        0.116,
        0.011,
        0.173,
        [0xc28b3c, 0xa94932, 0x385128, 0xc9e17d, 0x983431, 0xdb973d][k],
        i * 0.04,
      );
    line(x, 0.058, 0, x + 0.011, 0.119, 0.004, 0.0016, birch);
    box(x + 0.016, 0.116, 0.005, 0.018, 0.012, 0.002, i ? red : blue);
  }
  for (let i = 0; i < 20; i++)
    ball(0.072 + 0.044 * sin(i), 0.08, 0.071 * cos(7 * i), 0.003, 0.003, 0.0018, inkBlack);
}
function kettle(x, z) {
  group(x, 0, z, -0.17, () => {
    ball(0, 0.091, 0, 0.262, 0.179, 0.26, 0x2c5772, 'white', 'porcelain');
    pole(0, 0.175, 0, 0.062, 0.021, steel);
    pole(0, 0.201, 0, 0.023, 0.034, wood);
    ring(0, 0.193, 0, 0.112, 0.012, brass);
    ring(0, 0.194, 0, 0.111, 0.008, wood);
    line(0.064, 0.104, 0, 0.174, 0.198, 0, 0.039, steel, 'twig');
    line(0.174, 0.198, 0, 0.191, 0.215, 0, 0.021, inkBlack);
    ring(0.188, 0.215, 0, 0.023, 0.0023, brass, -0.51, 0.71);
  });
}
function spectacles(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    for (let j of [-1, 1]) {
      ring(0.034 * j, 0.006, 0, 0.025, 0.00171, brass, half);
      line(j * 0.059, 0.006, 0, j * 0.067, 0.032, 0.11, 0.0019, 0x4c2716);
      line(j * 0.067, 0.032, 0.11, j * 0.069, 0.002, 0.132, 0.003, wood);
      ring(j * 0.06, 0.007, 0, 0.0032, 0.00094, steel, half);
    }
    line(-0.01, 0.006, 0, 0.01, 0.006, 0, 0.0015, brass);
  });
}
// What lies on each low table: [stock, what is written, options], and
// the envelope it came in, if it came by post.
const clubMail = [
  null,
  [
    'pad',
    'SV Margaret D.   slip C-14|Replace main halyard, 3/8 x 110 ft|Two snap shackles, bronze|Whip both ends|Labor 4 1/2 hrs @ 62.00\t>279.00|Parts\t>88.40|@pier office|Owner to sign before she goes out|Sat. 7 am',
    { head: 'PIER 46 MARINA|Hudson River Park  •  Charles St at West St|WORK ORDER', number: '0917', who: 'lou', pen: 'pencil', wide: 0.17 },
    ['Mr. L. Byrne|45 Hudson St, Apt 2|New York NY 10014', { from: 'Hudson River Park Trust|Pier 40, 353 West St|New York NY 10014', typed: true }],
  ],
  [
    'pad',
    'Iris —|Gin rummy Sunday at 4.|You owe me $11.40 from the last time.|Papa says $9. He is wrong.|Bring the good cards,|not the Fifth Ave. ones.|Ma',
    { head: 'TRATTORIA ZITA|61 West Tenth Street  •  CHelsea 3-5528', who: 'eva', pen: 'blue', wide: 0.17 },
  ],
  [
    'pad',
    'Dad —|Six cabs: 3 done, 3 in primer.|The yellow is Rosco 5371,|not the Benjamin Moore. Don’t touch it.|Windows Friday if my eyes hold.|The twenty is in the sugar bowl.|Lu',
    { head: 'ATLANTIC SCENIC|Bldg 92, Brooklyn Navy Yard  •  (718) 555-0192', who: 'lucy', pen: 'felt', wide: 0.17 },
    ['Mr. S. Bell|47 Hudson Street, Apt 2|New York NY 10014', { from: 'Feldman Watch Material Co.|36 West 47th Street, Rm 1104|New York NY 10036', typed: true }],
  ],
  [
    'card',
    'Green coat|Dinah  1979–81   red|Paulie Russo  81–82   red|Ana Ferraz  ’82   red|the Kaplan boy  ’83   purple (Thanksgiving to Jan.)|Gold: Beth, Ruthie, Sam, the Kim girl|Teddy & Jo (cleaners) alternate days|Tess  2026   pink, T-E-S-S, 1/4 in.',
    { who: 'mina', pen: 'blue', pitch: 30 },
  ],
  [
    'bond',
    ':THE NIGHT OWL  —  GUEST LIST|:Thursday, October 29|:June Lee Trio, 9 and 11|:|:June Lee + 2|:   Mrs. H. Lee|:   Mr. & Mrs. S. Benedetto|:E. Marsh (bass) + 1|:F. Ortega (drums) + 1|:WKCR, two at the door|:No more than ten comps a set.   M.D.',
    { who: 'june', pen: 'black' },
  ],
  [
    'form',
    ':A. North|:Readers’ reports, September|:   The Salt Marsh (Kerrigan)\t>85.00|:   Nine Winters (Oduya)\t>85.00|:   untitled, 612 pp. (Bass)\t>85.00|:\t>255.00|:Check no. 4417, enclosed|Thank you. More coming. — R.C.',
    { head: 'FRONT STREET BOOKS|22 Front Street, Brooklyn NY 11201|REMITTANCE', who: 'clay front street', pen: 'black' },
    ['Mr. Arthur North|50 Hudson Street, 2|New York NY 10014', { from: 'Front Street Books|22 Front Street|Brooklyn NY 11201', typed: true }],
  ],
  [
    'envelope',
    'Ed,|I’ve marked the seat.|You take the aisle.|I won’t be getting up this time.|Dad',
    { head: 'NEW YORK METS  •  TICKET OFFICE|41 Seaver Way, Flushing NY 11368', who: 'ed senior', pen: 'blue', pitch: 32 },
  ],
];
export function teaTable(id, tint) {
  const base = [0, wood, green, blue, wood, inkBlack, birch, 0x874736][id];
  const circular = id === 2 || id === 5;
  const h = 0.44;
  const w = circular ? 1.033 : id === 6 ? 1.38 : 1.213,
    d = circular ? 0.792 : id === 3 ? 0.621 : 0.696;
  handhold(
    circular ? 'pedestal table' : 'low table',
    point(0, 0, 0),
    point(1, 0, 0),
    w,
    d,
    h,
    circular,
    -0.018,
  );
  if (circular) {
    add('round', 0, h - 0.027, 0, w, 0.054, d, base, 'wood');
    solid(0, h - 0.03, 0, w * 0.823, 0.06, d * 0.867);
    pole(0, 0.195, 0, 0.061, 0.389, base);
    for (let j of [0.067, 0.1, 0.283, 0.358]) pole(0, j, 0, 0.087, 0.027, brass);
    for (let k = 0; k < 3; k++) {
      let a = (k * tau) / 3;
      line(0, 0.104, 0, 0.313 * sin(a), 0.019, 0.313 * cos(a), 0.026, base, 'twig');
      pole(0.313 * sin(a), 0.016, 0.313 * cos(a), 0.018, 0.032, brass);
    }
  } else {
    if (id === 3 || id === 6) {
      // Slabs of cherry with a second shelf suspended between the ends.
      for (let a of [-1, 1]) wall((w / 2 - 0.136) * a, 0.203, 0, 0.067, 0.406, d - 0.061, base, 'wood');
      if (id === 6) {
        wall(0, 0.127, 0, w - 0.21, 0.034, d - 0.126, base, 'wood');
        books([18, 42, 73, 32, 44, 88, 76, 21, 30, 6], -0.462, 0.146, 0.168, 0.579, 0.193);
        stack([24, 61, 38], 0.257, 0.146, 0.056, 0.02);
      }
    } else
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          line(
            a * w * 0.43,
            0.011,
            b * 0.276,
            a * w * 0.374,
            0.419,
            b * 0.241,
            id === 4 ? 0.014 : 0.03,
            base,
          );
          pole(a * w * 0.43, 0.018, 0.276 * b, 0.026, 0.036, brass);
        }
    wall(0, h - 0.026, 0, w, 0.052, d, base, id === 4 ? 'stone' : 'wood');
    if (id === 7 || id === 1) {
      for (let a of [-1, 1]) {
        box(0, 0.357, a * (d * 0.5 - 0.057), w * 0.776, 0.083, 0.045, base, 'wood');
        box(0, 0.362, a * (d * 0.5 - 0.033), 0.682, 0.062, 0.017, oak, 'wood');
        for (let s of [-1, 1])
          line(
            s * 0.241,
            0.362,
            a * (d * 0.5 - 0.019),
            s * 0.241,
            0.362,
            a * (d * 0.5 + 0.009),
            0.011,
            brass,
          );
      }
    }
  }
  group(0, h, 0, 0, () => {
    const [stock, words, opts, post] = clubMail[id];
    let x = circular ? -0.148 : -0.24;
    if (post) envelope(x, 0.001, 0.018, 0.124, post[0], 0xf1dcb4, post[1]);
    jot('short' + id, x, post ? 0.005 : 0.001, 0.016, 0.236, 0.021 * sin(id) - 0.057, stock, words, opts);
    if (id === 1) {
      kettle(0.333, -0.036);
      pencil(-0.432, 0.002, 0.071, 0.94);
      cup(0.106, 0.001, 0.184, 0x874d31, 1.83);
    } else if (id === 2) {
      cup(-0.249, 0.001, -0.17, cream, 2.77);
      for (let i = 0; i < 6; i++)
        group(0.161 + 0.042 * sin(i * 2.36), 0.002 + 0.001 * i, 0.041 * i - 0.116, i * 0.411, () => {
          box(0, 0, 0, 0.067, 0.001, 0.089, cream);
          flat(
            'heart' + i,
            ['A ♥', '7 ♦', 'K ♣', 'J ♠', '9 ♥', '2 ♦'][i],
            0,
            0.00061,
            0,
            0.057,
            0.076,
            '#efe6d4',
            i == 2 || i == 3 ? '#181725' : '#a91c26',
            'Georgia',
          );
        });
      box(0.311, 0.016, 0.017, 0.071, 0.031, 0.092, red);
      flat('irisPack', 'FIFTH|AVE.', 0.311, 0.032, 0.017, 0.066, 0.086, '#a72519', '#fff9c9', 'Georgia');
    } else if (id === 3) {
      pencil(-0.415, 0.002, 0.018, -1.452);
      for (let i = 0; i < 3; i++) {
        let z = -0.126 + i * 0.118;
        eased(0.157, 0.033, z, 0.174, 0.061, 0.072, 0xe49d2a);
        eased(0.147, 0.073, z, 0.082, 0.04, 0.065, 0x323e49);
        for (let s of [-1, 1])
          for (let j of [-1, 1])
            line(
              0.151 + 0.054 * s,
              0.022,
              z + 0.032 * j,
              0.151 + 0.054 * s,
              0.022,
              z + 0.041 * j,
              0.016,
              inkBlack,
            );
      }
      // Three more blocks, still in primer.
      for (let j = 0; j < 3; j++)
        box(0.36, 0.025, -0.102 + j * 0.089, 0.111, 0.05, 0.063, j ? birch : cream, 'wood', 0.183);
    } else if (id === 4) {
      box(0.188, 0.047, 0.007, 0.295, 0.091, 0.232, 0x6c2824, 'velvet', 0.129);
      for (let j = 0; j < 18; j++)
        ball(
          0.188 + 0.106 * cos(j * 0.343),
          0.101,
          0.067 * sin(j * 0.343),
          0.014,
          0.014,
          0.014,
          0xf5ebcc,
          'white',
          'porcelain',
        );
      cup(-0.447, 0.001, -0.135, 0x75968c, -0.346);
      spectacles(-0.196, 0.2, 0.27);
    } else if (id === 5) {
      group(0.19, 0, 0.05, -0.213, lunch);
      cup(-0.029, 0, -0.204, 0xf5dda3);
      pencil(-0.161, 0.001, 0.158, 0.114);
    } else if (id === 6) {
      stack([25, 8, 43, 82], 0.413, 0, 0.016, -0.129, 1.24);
      cup(0.077, 0.001, -0.079, green, -2.21);
      spectacles(-0.231, 0.178, -2.92);
      pencil(-0.143, 0.001, -0.127, -0.21, 0x882511);
    } else {
      photograph(9, 0.236, 0.00066, 0.032, 0.216, 0.151, -half);
      pole(0.397, 0.013, -0.136, 0.076, 0.026, 0xc5b49b);
      ball(0.408, 0.06, -0.127, 0.083, 0.081, 0.084, cream);
      for (let i = 0; i < 27; i++) {
        let a = (i * tau) / 27;
        ball(0.408 + 0.042 * sin(a), 0.06 + 0.042 * cos(a), -0.127, 0.003, 0.004, 0.004, red);
      }
      cup(-0.449, 0.001, -0.091, 0x255685, 1.1);
    }
  });
}
// What came in the post for each second-floor desk: a stock, the words
// and their options, as for jot().
const deskMail = [
  [
    'postcard',
    ':Card 4471   R. Ellison|:4th quarter dues  $96.00|:Death benefit    $12.00\tMs. Ruth Ellison|:Remit by Nov 15.\t44 Hudson St, Apt 2|:\tNew York NY 10014||pd. Oct 27, ck. 288',
    { who: 'ruth', head: 'LOCAL 306, I.A.T.S.E.|Motion Picture Projectionists|1650 Broadway, New York NY 10019', pen: 'blue' },
  ],
  [
    'form',
    ':Mr. L. Byrne, 45 Hudson St.|:Your order is in and held for you:|:  2 bronze cleats, 6 in.\t>$38.00|:  manila, 3/8 in., 150 ft.\t>$46.50|:  less deposit\t>- 40.00|:Balance\t>$44.50|:Held to November 7.||Sat. a.m. — take the old cleat for size',
    { who: 'lou', head: 'KAHN’S MARINE SUPPLY|22 South Street, New York NY 10004|ORDER READY', pen: 'pencil' },
  ],
  [
    'bond',
    ':October 21, 2026||:Dear Miss Mora,||:Our check for the jacket of DEATH TAKES|:THE A TRAIN (reissue) is enclosed: $650,|:less the $150 advance, $500. Mr. Kessler|:liked the green. He would like to talk|:to you about the other four in the spring.||:Yours sincerely,|@paul ostrow, publisher|Paul Ostrow|@iris|banked Sat.',
    { who: 'iris', loose: 1.25, head: 'VARICK STREET BOOKS|181 Varick Street|New York NY 10014', pen: 'black' },
  ],
  [
    'bond',
    ':October 22, 2026||:Mr. S. Bell, 47 Hudson Street, Apt 2||:Re: Claim 26-0331, loss in transit, Oct. 14|:One 18K minute repeater (Hall), in for repair||:We cannot go on until we have the carrier’s|:signed delivery record for October 14.|:Please send it, or have the carrier call me.||:J. Farkas, Adjuster||called 10/26 — out. Again Thurs.',
    { who: 'sol', loose: 1.25, head: 'MERCANTILE MUTUAL INSURANCE|Inland Marine Department|80 John Street, New York NY 10038', pen: 'ballpoint' },
  ],
  [
    'form',
    ':M. Adler, 48 Hudson St., Apt 2|:3 doz. horn buttons, 24 line\t>$27.00|:2 doz. same, 18 line\t>$15.60|:2 silk twist, no. 4, black\t>$9.00|:1 yd. hair canvas\t>$22.00|:\tTotal\t>$73.60||one card of 18s short — called Tues.',
    { who: 'mina', head: 'LEHRMAN TRIMMING CO.|1008 Sixth Avenue, New York NY 10018|INVOICE  No. 50417', pen: 'blue' },
  ],
  [
    'postcard',
    'Miss Lee — the Hamburg|is due. Last tuned|Apr. 9 at A440, two\tMs. June Lee|new bass strings.\t49 Hudson St, Apt 2|I’m on Hudson Tues.\tNew York NY 10014|Nov 3 after two.|Call if not. — Joe F.',
    { who: 'ferraro, piano tuner', head: 'FERRARO PIANO SERVICE|Tuning • Regulation • Rebuilding|212 Bleecker St • (212) 555-0174', pen: 'black' },
  ],
  null,
  [
    'form',
    ':Mr. E. Vega, 51 Hudson St., Apt 2|:Section 128, Row 14, Seats 3 and 4|:13 Sunday games, 2 seats @ $62.00\t>$1,612.00|:Renew by December 1 to keep these seats.||ONE SEAT? ASK — AISLE (3) ONLY',
    { who: 'ed', head: 'NEW YORK METS|Ticket Office • 41 Seaver Way, Flushing NY 11368|2027 SUNDAY PLAN — RENEWAL', pen: 'ballpoint' },
  ],
];
// The desk coordinate system for all eight windows. Unused lamp spots
// become a place to dry slides, stretch leather or keep score.
export function homeDesk(id) {
  handhold(
    [
      'editing table',
      'Lou’s writing desk',
      'Iris’s drafting table',
      'repair bench',
      'Mina’s writing desk',
      'June’s writing desk',
      'the other desk',
      'Ed’s score table',
    ][id],
    point(0, 0, 0),
    point(1, 0, 0),
    2.36,
    1.19,
    0.874,
    false,
    0.121,
  );
  group(0, 0.874, 0, 0, () => {
    const key = second[id];
    if (id) keepsake(key, -0.871, 0.002, 0.311, -0.076);
    // The day's post, opened, each tenant's own business.
    if (deskMail[id]) {
      const [stock, words, opts] = deskMail[id];
      jot('mail' + id, 0.627, 0.002, 0.338, 0.25, 0.056, stock, words, opts);
    }
    if (id === 1 || id === 6 || id === 5) {
      const list = [12, 71, 19, 5, 67, 53, 20, 61, 3, 11, 74, 49, 66, 45, 31, 32, 65, 7, 9].slice(
        id,
        id + id * 2 + 5,
      );
      books(list, -1.103, 0.001, -0.168, 1.172, 0.26);
      stack([8 + id, 16 + id, 36 + id, 71 - id], -0.499, 0, 0.135, 0.171);
    }
    if (id === 0) {
      box(-0.173, 0.043, -0.028, 1.077, 0.085, 0.511, 0x373938);
      box(-0.174, 0.091, -0.024, 1.017, 0.012, 0.468, 0xffedc1, 'white', 0, 0, 0, 'glow');
      for (let j = 0; j < 4; j++) {
        const z = -0.165 + j * 0.091;
        box(-0.194, 0.102, z, 0.883, 0.008, 0.084, 0x613929);
        for (let i = 0; i < 11; i++) {
          let x = -0.557 + i * 0.073;
          photograph((i + j * 9) % 16, x, 0.1062, z, 0.065, 0, -half);
          for (let s of [-1, 1])
            for (let k = 0; k < 3; k++)
              box(x + 0.02 * k - 0.02, 0.1062, z + 0.037 * s, 0.009, 0.0006, 0.005, straw);
        }
      }
      line(-0.637, 0.116, 0.103, -0.467, 0.128, 0.176, 0.009, inkBlack);
      ring(-0.411, 0.135, 0.192, 0.061, 0.009, inkBlack, half);
      // Her own short, frame by frame, on graph paper: the dope sheet.
      jot(
        'ruthEdit',
        -0.815,
        0.002,
        0.327,
        0.276,
        -0.179,
        'graph',
        'CANARY, UPTOWN, reel 1 — cutting list|sc. 4  cab at the light\t>14 ft|sc. 5  bird cage, close\t>~9~ 6 ft|sc. 6  driver’s hands\t>11 ft|sc. 7  park, long\t>22 ft|sc. 8  the window — HOLD\t>16 ft|total 69 ft = 46 sec. at 24|new print: 12 ft leader each end',
        { who: 'ruth', pen: 'pencil', loose: 1.3 },
      );
      cup(0.459, 0.001, -0.274, 0xd8a05e);
    }
    if (id === 1) {
      plane(0.056, 0.001, 0.112, 0.411, 0.539, cream, artFor(key, 2), 0.136, -half);
      pencil(-0.241, 0.002, 0.142, 1.342, brass);
      cup(0.499, 0.001, -0.084, 0x9dceb8);
      spectacles(0.152, -0.331, 0.38);
    }
    if (id === 2) {
      // A folding box easel: the hinged colour tray and pans of wash.
      box(-0.241, 0.058, 0.021, 0.739, 0.114, 0.455, oak, 'wood', -0.047);
      box(-0.241, 0.119, 0.021, 0.717, 0.012, 0.428, 0x58402e, 'white', -0.047);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 8; j++)
          eased(
            -0.531 + 0.082 * j,
            0.13,
            -0.131 + 0.091 * i,
            0.072,
            0.018,
            0.078,
            [red, oak, blue, 0xf8b926, 0xaa5967, 0x49afaf, 0x7b9948, green, 0xf3dacc][(i * 2 + j) % 9],
          );
      group(
        -0.23,
        0.103,
        -0.2,
        0,
        () => {
          box(0, 0.226, 0, 0.743, 0.457, 0.032, oak, 'wood');
          box(0, 0.222, 0.017, 0.704, 0.422, 0.007, 0xfdf5de);
          for (let i = 0; i < 24; i++)
            ball(
              0.224 * sin(i * 2.32),
              0.226 + 0.151 * cos(i),
              0.021,
              0.115,
              0.063,
              0.004,
              [green, red, blue, 0xb79a77, oak][i % 5],
            );
        },
        1,
        -0.262,
      );
      plane(0.376, 0.001, -0.043, 0.341, 0.414, cream, artFor(key, 0), -0.044, -half);
      brushes(-0.912, -0.203, 0.105, 4);
      ball(0.751, 0.124, -0.158, 0.178, 0.261, 0.189, 0x285453, 'white', 'porcelain');
      pole(0.751, 0.261, -0.158, 0.057, 0.061, 0x285453);
      pole(0.751, 0.291, -0.158, 0.049, 0.003, 0x644031);
    }
    if (id === 3) repair();
    if (id === 4) {
      group(-0.312, 0, -0.081, 0.062, () => {
        box(0, 0.033, 0, 0.624, 0.064, 0.545, wood, 'wood');
        box(0, 0.071, 0, 0.573, 0.018, 0.502, 0x425346);
        // The appointment book, open at this week.
        jot(
          'missingPearl',
          0,
          0.081,
          0,
          0.313,
          0.046,
          'diary',
          'Tess — green coat, 1st fitting|Celeste, 2 bodices, take in|Mr. Vega, cuffs (2 shirts)|Mrs. Novak — pearls, bal. $45|called Lehrman re 18s — Mon.||light the candle — Papa',
          { who: 'mina', pen: 'blue', head: 'THURSDAY 29|October 2026 • week 44' },
        );
        pencil(0.231, 0.082, -0.016, 1.557);
      });
      stack([11, 22, 82, 15, 77], -0.861, 0, -0.122, 0.192);
      cup(0.423, 0.001, 0.014, 0xdaab92);
      spectacles(-0.159, 0.325, 0.32);
    }
    if (id === 5) {
      group(0.06, 0, 0.073, 0.081, () => {
        box(0, 0.012, 0, 0.583, 0.023, 0.466, inkBlack);
        for (let s of [-1, 1])
          plane(0.136 * s, 0.024, 0, 0.264, 0.399, cream, artFor(key, Number(s > 0)), 0, -half);
        pencil(0.093, 0.026, 0.09, 0.56, 0xefb845);
      });
      cup(0.529, 0, -0.141, green, 0.218);
    }
    if (id === 6) {
      envelope(0.051, 0.001, 0.143, 0.416, 'Miss Maureen Russell|7 Grove Street|New York NY 10014', 0xf1dcb4, { who: 'artie', when: null });
      envelope(0.124, 0.004, 0.171, 0.184, 'Letters to the Editor|The Village Gazette|30 Christopher Street|New York NY 10014', 0xf6efe0, { who: 'artie', when: null });
      // A letter to the paper, in its third draft.
      jot(
        'artieMemo',
        -0.081,
        0.008,
        0.016,
        0.323,
        -0.143,
        'legal',
        'To the Editor:|Your story on the Perry Street water main|(Oct. 22) says the pipe went in in 1910.|It went in in ~1898~ 1897. I drove over the|trench every night for a month in 1981,|when they last had it open, and the year|is cast on the bell of every length.|Somebody at the D.E.P. could look.|        Arthur North, Hudson Street',
        { who: 'artie', pen: 'ballpoint' },
      );
      brushes(0.644, 0.011, 0.077, 7);
      photograph(13, 0.617, 0.001, 0.296, 0.21, 0.238, -half);
    }
    if (id === 7) edDesk();
  });
}
function brushes(x, z, r, n) {
  pole(x, 0.071, z, r, 0.142, wood);
  pole(x, 0.143, z, r * 0.96, 0.002, inkBlack);
  for (let i = 0; i < n; i++) {
    const X = x + r * 1.132 * sin(2.4 * i),
      Z = z + r * cos(2.4 * i);
    line(
      (x + X) / 2,
      0.063,
      (z + Z) / 2,
      X,
      0.34 + 0.056 * cos(i),
      Z,
      0.007,
      [red, green, blue, straw][i % 4],
    );
    line(X, 0.34 + 0.056 * cos(i), Z, X + 0.014, 0.372 + 0.056 * cos(i), Z, 0.009, 0x43312b, 'twig');
  }
}

function repair() {
  // Lucy's wager. Every wheel on this brass demonstration train has
  // a different tooth count. A crank on the last one drives the first cab.
  box(-0.23, 0.015, 0.016, 1.217, 0.029, 0.683, 0x234336, 'velvet');
  const teeth = [32, 19, 37, 16, 24, 18],
    pitch = 0.00337;
  let prior = -0.695;
  for (let j = 0; j < teeth.length; j++) {
    const n = teeth[j],
      x = prior + (j ? pitch * (n + teeth[j - 1]) : 0),
      r = n * pitch;
    pole(x, 0.066, 0, 0.007, 0.074, steel);
    animateParts(
      x,
      0.074,
      0,
      (m, t) => m.makeRotationY((j % 2 ? 1 : -1) * ((12 * t) / n + (0.5 * pi) / n)),
      () => {
        ring(x, 0.074, 0, r - 0.006, 0.009, brass, half, 0, 'metal');
        pole(x, 0.074, 0, 0.019, 0.018, brass);
        for (let i = 0; i < 6; i++) {
          const a = (i * tau) / 6;
          line(x, 0.074, 0, x + (r - 0.006) * cos(a), 0.074, (r - 0.006) * sin(a), 0.005, brass);
        }
        for (let i = 0; i < n; i++) {
          const a = (i * tau) / n;
          box(x + r * cos(a), 0.074, r * sin(a), 0.022, 0.012, 0.008, brass, 'white', -a, 0, 0, 'metal');
        }
      },
      6,
    );
    prior = x;
  }
  linkAt(0.307, 0.0293, 0.227);
  flat(
    'solWorks',
    '32   19   37   16   24   18     =  16 : 9',
    -0.201,
    0.03,
    -0.243,
    0.714,
    0.069,
    '#d2b164',
    '#52432d',
    'Courier',
  );
  // The shop downstairs sends him its outside work, on a manila tag.
  jot(
    'chime',
    -0.937,
    0.001,
    -0.124,
    0.228,
    0.095,
    'kraft',
    'No. 3318   Okada, bracket clock|Winterhalder, 8-day, quarter chime|bush 3rd arbor, quarter train|strikes, won’t chime. By Fri.|@sol|done Weds. 5 1/2 hrs.  S.B.',
    { who: 'brass and bell bench', head: 'BRASS & BELL|51 Hudson St. • outside work', pen: 'pencil' },
  );
  pencil(0.047, 0.032, 0.239, 0.117);
}
function linkAt(x, y, z) {
  group(x, y, z, 0.34, link);
}
function edDesk() {
  canvas(
    'hittingCard',
    612,
    718,
    (c, w, h) => {
      const r = variation(2027);
      c.fillStyle = '#efe1c5';
      c.fillRect(0, 0, w, h);
      ink(c, '#2c3e76', hand('ed', 40, 'pencil'), 'FLUSHING    •    9/26', 42, 68, 523);
      ink(
        c,
        '#aa4824',
        'bold 22px Georgia',
        'VISITOR                            1  2  3  4  5  6  7  8  9',
        44,
        122,
        534,
      );
      for (let j = 0; j < 10; j++) {
        ink(
          c,
          '#31324c',
          hand('ed', 23, 'pencil'),
          ['Soto', 'Lindor', 'Nimmo', 'Thomas', 'McNeil', 'Alvarez', 'Acuna', 'Mendoza', 'Núñez', 'R  H  E'][
            j
          ],
          42,
          178 + 50 * j,
          121,
        );
        for (let i = 0; i < 9; i++) {
          c.lineWidth = 1.3;
          c.strokeStyle = '#2c436b';
          c.strokeRect(182 + i * 42.5, 147 + j * 50, 42.5, 50);
          if (i > 6 || j === 9 || (i * 4 - j + 36) % 9 > 3) continue;
          ink(
            c,
            '#3c3836',
            hand('ed', 24, 'pencil'),
            ['K', 'F8', '6–4', '1B', 'P3', 'BB'][Math.floor(r(0, 6))],
            189 + 42.5 * i,
            179 + j * 50,
            29,
          );
        }
      }
      ink(c, '#7c3224', hand('ed', 24, 'pencil'), 'Dad calls it a hit.      I have it down E4.', 47, 687, 518);
      stains(c, r, 4881, w, h);
    },
    false,
    158000,
  );
  for (let j of [-1, 1]) {
    box(-0.17 + 0.193 * j, 0.016, -0.003, 0.39, 0.029, 0.464, j > 0 ? blue : wood, 'wood');
    plane(-0.171 + 0.193 * j, 0.031, -0.003, 0.364, 0.426, 0xffffff, 'hittingCard', 0, -half);
  }
  stack([88, 32, 29, 15, 14], -0.932, 0, -0.219, -0.192);
  pencil(-0.119, 0.032, 0.122, 0.341, straw);
  cup(0.396, 0, 0.017, 0x9dc6c7, -0.32);
  salts(0.613, -0.32);
}

function weights() {
  group(-2.961, 0, -0.623, 0.137, () => {
    pole(0, 0.123, 0, 0.049, 0.246, brass, 'white', 'metal');
    for (let y of [0.007, 0.019, 0.224, 0.242]) ring(0, y, 0, 0.049, 0.0025, 0x725031, half, 0, 'metal');
    pole(0, 0.251, 0, 0.026, 0.013, coal);
    ring(0, 0.268, 0, 0.016, 0.004, brass);
    // The third weight has been set on its side on the oily ledger.
    group(0.171, 0.068, -0.054, 0.155, () => {
      line(0, 0, -0.142, 0, 0, 0.142, 0.06, brass, 'pole', 'white', 'metal');
      line(0, 0, 0.141, 0, 0, 0.143, 0.052, 0x544338, 'pole', 'white', 'metal');
      for (let h of [-0.136, -0.129, 0.122, 0.135]) ring(0, 0, h, 0.061, 0.0023, 0xffdd8a, 0, 0, 'metal');
      paperOnWall(
        'eightPounds',
        '8  LB|CHIME',
        0,
        -0.009,
        0.144,
        0.063,
        0.041,
        '#504335',
        '#e5ba74',
        'Georgia',
      );
      ring(0, 0, -0.159, 0.022, 0.004, brass, 0, half);
      for (let i = 0; i < 38; i++) {
        let a = i * 2.346,
          z = 0.113 * sin(i * 0.5487);
        line(
          0.06 * sin(a),
          0.06 * cos(a),
          z,
          0.06 * sin(a + 0.023),
          0.06 * cos(a + 0.023),
          z + 0.017,
          0.00038,
          i % 2 ? 0x9f612c : 0xffdf8e,
        );
      }
    });
    jot(
      'benchTag',
      0.223,
      0.001,
      -0.057,
      0.364,
      0.169,
      'form',
      'No. 3290   S. Bell, 47 Hudson, 2nd fl.|Tall case, Herschede, 3 wt., Westminster|clean, bush, new chime cable|chime wt. (8 lb) out to rebalance — E.|Est. $380.   Dep. rec’d $100|Promised Nov. 6',
      { who: 'brass and bell bench', head: 'BRASS & BELL|51 Hudson Street • CHelsea 2-6620|REPAIR DOCKET', pen: 'ballpoint', wide: 0.3 },
    );
    for (let i = 0; i < 39; i++) {
      const x = -0.057 - 0.006 * i,
        z = -0.143 - 0.041 * sin(i * 0.238);
      // An upright link catches an insect's shoulder. The alternating
      // flats rest against the boards and can be stepped across.
      ring(x, i % 2 ? 0.00158 : 0.0055, z, 0.0048, 0.0011, brass, i % 2 ? half : 0, i * 0.264);
      if (!(i % 2)) solid(x, 0.0055, z, 0.0115, 0.011, 0.0115);
    }
  });
  group(-4.662, 0, -2.171, half, () => {
    wallBooks(
      0,
      1.912,
      0,
      2.143,
      [16, 18, 74, 16, 66, 21, 25, 79, 5, 29, 40, 52, 54, 77, 93, 23, 19, 92, 67, 21, 33, 90, 61, 34],
    );
    framed(10, -0.671, 1.451, -0.134, 0.437);
    tack(
      'solLost',
      0.182,
      1.633,
      -0.159,
      0.246,
      0,
      'form',
      ':Inquiry no. 26-88412|:Item: cuff link, silver, oval, engr. S.B.|:Lost: Oct 26, abt. 7:40 a.m., Hudson at Perry|:Medallion: not known|:Status: NOT FOUND IN VEHICLE||called again 10/28 — nothing.  L.',
      { who: 'lucy', head: 'TAXI & LIMOUSINE COMMISSION|Lost Property Unit • City of New York|INQUIRY RECEIPT', pen: 'felt' },
      0.02,
    );
    framed(9, 0.603, 1.417, -0.127, 0.462, 0, wood, -0.062);
  });
  armchair(-2.167, -3.399, 0.41, 0x8f4422, true);
  standardLamp(-2.897, -3.855, 1.652);
  stack([61, 33, 4, 12, 77, 42], -2.972, 0, -3.091, 0.017);
  carpet(3, -1.744, -3.038, 2.498, 2.016, 0.026);
}
export function pendulum() {
  for (let k of [0, 1]) {
    animateParts(
      0,
      1.817,
      0.317,
      (m, t) => hands(m, t, k ? 3600 : 43200),
      () => {
        box(
          0,
          1.817 + (k ? 0.103 : 0.071),
          0.317 + k * 0.018,
          k ? 0.011 : 0.026,
          k ? 0.246 : 0.186,
          0.011,
          inkBlack,
        );
        ball(0, 1.817, 0.338, 0.032, 0.033, 0.017, brass);
      },
      9,
    );
  }
  animateParts(
    0,
    1.371,
    0.277,
    (m, t) => m.makeRotationZ(0.117 * sin(t * pi)),
    () => {
      box(0, 0.939, 0.265, 0.019, 0.866, 0.018, brass);
      line(0, 0.544, 0.257, 0, 0.544, 0.304, 0.147, brass, 'pole', 'white', 'metal');
      ring(0, 0.544, 0.308, 0.13, 0.003, 0x92612f);
    },
    11,
  );
}
export function pedals() {
  // Music stand, key slip and the three levers pivoting out of the lyre.
  box(0, 0.078, 0.223, 0.342, 0.153, 0.026, wood, 'wood');
  for (let i = -1; i <= 1; i++) {
    const x = 0.077 * i;
    box(x, 0.068, 0.238, 0.059, 0.078, 0.016, inkBlack);
    box(x, 0.037, 0.241, 0.052, 0.012, 0.042, 0x824126, 'velvet');
    line(x, 0.064, 0.214, x, 0.051, 0.37, 0.013, 0x966e37, 'pole', 'white', 'metal');
    ball(x, 0.051, 0.386, 0.053, 0.026, 0.099, 0xc78e4f, 'white', 'metal');
    ball(x, 0.061, 0.399, 0.041, 0.01, 0.066, i === 1 ? 0xffeda4 : 0xe8bb6f, 'white', 'metal');
    box(x, 0.041, 0.264, 0.027, 0.007, 0.018, red, 'velvet');
    line(x, 0.045, 0.255, x, 0.029, 0.287, 0.0024, ironDark);
  }
  for (let s of [-1, 1]) {
    box(0.791 * s, 0.424, 0.311, 0.074, 0.689, 0.109, wood, 'wood');
    pole(0.791 * s, 0.057, 0.31, 0.044, 0.098, brass);
    ring(0.791 * s, 0.032, 0.31, 0.046, 0.004, inkBlack, half);
    box(0.763 * s, 1.093, 0.234, 0.061, 0.469, 0.079, wood, 'wood');
  }
  for (let i = -4; i < 5; i++) box(i * 0.146, 0.49, 0.222, 0.03, 0.41, 0.01, 0x3a271d);
  box(0, 0.832, 0.438, 1.634, 0.032, 0.032, inkBlack);
  paperOnWall(
    'junepiano',
    'H  A  M  B  U  R  G',
    0,
    0.754,
    0.448,
    0.284,
    0.043,
    '#442514',
    '#ffdc74',
    'Georgia',
  );
  pin(0.166, 0.409, 0.214);
  flat('juneCoin', 'NO.    4', 0.074, 0.067, 0.378, 0.024, 0.013, '#e7bc6b', '#673919', 'Arial');
}
const ironDark = 0x4c352d;
function pin(x, z, a) {
  group(x, 0.00088, z, a, () => {
    line(0, 0, 0, 0.054, 0, 0, 0.00077, inkBlack);
    ring(0, 0, 0.003, 0.003, 0.00071, 0x524339, half);
    for (let j = 0; j < 10; j++)
      line(
        0.005 * j,
        0,
        0.005 + 0.0017 * (j % 2),
        0.005 * j + 0.005,
        0,
        0.005 + 0.0017 * ((j + 1) % 2),
        0.00076,
        inkBlack,
      );
  });
}
function june() {
  hearth(3.097, -4.413, 0, 0);
  armchair(-0.103, -3.88, 0.093, 0x584563, true);
  standardLamp(-0.713, -3.743, 1.523, 0xfbb462);
  group(-4.667, 0, -2.803, half, () => {
    wallBooks(
      0,
      2.182,
      0,
      1.918,
      [18, 7, 21, 34, 4, 8, 62, 47, 20, 31, 60, 50, 22, 45, 94, 80, 13, 73, 44, 7],
    );
    for (let j = 0; j < 3; j++)
      framed([1, 3, 2][j], -0.59 + j * 0.591, 1.748, -0.133, 0.448, 0, wood, -0.042 * sin(7 * j));
  });
  stack([13, 83, 62, 4, 71, 9, 16, 60, 1, 15], -3.698, 0, -3.918, 0.077, 0.966);
  carpet(2, -1.828, -3.471, 2.964, 1.832, -0.026);
}
function artie() {
  group(-4.656, 0, -1.973, half, () => {
    wallBooks(
      0,
      2.153,
      0,
      2.18,
      [
        2, 47, 22, 13, 35, 67, 23, 44, 7, 9, 51, 37, 14, 77, 43, 41, 82, 84, 38, 30, 4, 31, 77, 44, 9, 78, 42,
        13,
      ],
    );
    framed(13, 0.494, 1.618, -0.164, 0.671, 0, wood);
    framed(15, -0.241, 1.676, -0.164, 0.561, 0, wood, -0.027);
    // Cut from the paper in March 2017 and never taken down.
    tack(
      'artieClip',
      -0.887,
      1.726,
      -0.163,
      0.25,
      0,
      'plain',
      '#SABO—Victor J., 71, printer, of|;Hudson Street, on March 3. For forty|;years proprietor of Sabo & Son,|;wedding stationers, Lexington Avenue.|;Husband of Arthur North. A Mets fan.|;Service private. No flowers, please.',
      { paper: '#ebe5d3', print: '#2a2724', loose: 0.8, px: 34 },
    );
  });
  standardLamp(-4.156, -0.631, 1.558);
  armchair(0.059, -3.192, -1.16, 0xae6037, true);
  group(-2.948, 0, -4.408, 0, () => {
    wall(0, 1.131, -0.124, 2.247, 2.264, 0.041, 0x493329, 'wood');
    for (let s of [-1, 1]) wall(1.106 * s, 1.128, 0.044, 0.055, 2.252, 0.336, wood, 'wood');
    for (let i = 0; i < 6; i++) {
      let y = 0.091 + i * 0.424;
      wall(0, y, 0.045, 2.239, 0.06, 0.339, wood, 'wood');
      if (i < 5) {
        const reading = Array.from({ length: 28 }, (_, k) => (k * 17 + i * 37) % 98);
        books(reading, -1.001, y + 0.031, 0.168, i % 2 ? 1.41 : 1.089, 0.291);
        if (i % 2) stack([i * 11, 8, 73, 99], 0.724, y + 0.032, 0.069, 0.066);
        else framed([6, 0, 14][i / 2], 0.618, y + 0.209, 0.063, 0.324, -0.04, brass);
      }
    }
  });
  carpet(1, -2.068, -2.46, 3.701, 2.497, 0.02, 0.007);
}
function ed() {
  group(-3.722, 0, -0.879, 0.101, () => {
    const leather = 0x743d28;
    eased(0, 0.216, 0, 0.681, 0.413, 0.342, leather, 0, 0, 0, 'lit', 'wood');
    solid(0, 0.231, 0, 0.611, 0.361, 0.283);
    for (let s of [-1, 1]) {
      box(s * 0.301, 0.194, 0.164, 0.048, 0.384, 0.029, wood);
      box(s * 0.206, 0.367, 0.178, 0.032, 0.208, 0.017, wood);
      box(0.206 * s, 0.315, 0.19, 0.057, 0.043, 0.015, brass);
      box(0.206 * s, 0.316, 0.2, 0.035, 0.023, 0.009, leather);
      line(0.205 * s, 0.332, 0.204, 0.205 * s, 0.307, 0.204, 0.003, brass);
    }
    // Offset closure. The brass frame is still open.
    for (let s of [-1, 1]) {
      line(-0.316, 0.401, s * 0.151, 0.309, 0.401, s * 0.151, 0.013, brass);
      line(0.312 * s, 0.402, -0.163, 0.312 * s, 0.402, 0.161, 0.012, brass);
    }
    ring(0, 0.464, -0.084, 0.112, 0.016, wood);
    box(0, 0.403, 0, 0.571, 0.016, 0.271, inkBlack);
    for (let j = 0; j < 8; j++)
      box(-0.04, 0.419 + 0.011 * j, 0.002, 0.376, 0.008, 0.236, j % 2 ? cream : 0xcaa873, 'white', j * 0.021);
    paperOnWall(
      'railName',
      'E.  VEGA     /     240  ST.  YARD',
      0,
      0.232,
      0.173,
      0.286,
      0.055,
      '#c1964e',
      '#231818',
      'Courier',
    );
    line(-0.307, 0.022, -0.11, -0.312, 0.022, 0.122, 0.012, brass);
    line(0.308, 0.022, -0.11, 0.311, 0.022, 0.116, 0.012, brass);
    for (let j = 0; j < 64; j++) box(-0.292 + j * 0.0092, 0.073, 0.172, 0.005, 0.0016, 0.002, 0xd99a71);
    // The line-up from his last summer of nights, kept in the bag.
    jot(
      'form19',
      -0.134,
      0.00071,
      -0.326,
      0.26,
      pi + 0.069,
      'form',
      ':Sat. Aug. 15     Job T/O 1-08|:Report 11:52 p.m.     Clear 8:04 a.m.|:Line 1, 242 St.-South Ferry, 4 round trips|:Equipment R62A, cars 2101-2110|:Relief at 137 St., 3:40 a.m.||NO DELAYS.   E.V.',
      { who: 'ed', head: 'NEW YORK CITY TRANSIT|Rapid Transit Operations • 240th Street Yard|TRAIN OPERATOR LINE-UP', pen: 'blue' },
    );
    for (let i = 0; i < 3; i++) {
      let x = -0.206 + 0.072 * i;
      pole(x, 0.00274, -0.412, 0.00298, 0.001, inkBlack);
      ring(x, 0.0033, -0.412, 0.0031, 0.00047, 0xdacaaa, half);
    }
  });
  framed(13, -4.792, 1.86, -1.233, 0.783, half);
  framed(4, -4.792, 1.75, -2.071, 0.608, half);
  group(-4.647, 0, -3.667, half, () => {
    wallBooks(0, 1.769, 0, 1.204, [12, 4, 6, 61, 22, 24, 33, 41, 32, 91]);
    wallBooks(0, 2.258, 0, 1.204, [10, 18, 65, 51, 52, 93, 81, 84, 23, 66, 90, 4, 3]);
  });
  armchair(-1.562, -3.681, 1.143, 0x953d2c, false);
  standardLamp(-2.456, -4.112, 1.682);
  stack([64, 10, 32, 54, 55], -2.436, 0, -3.175, 0.303);
  carpet(1, -2.361, -3.497, 2.682, 1.924, -0.035);
}
function posterBoards() {
  group(-0.241, 0.001, -2.779, -half, () => {
    for (let i = 0; i < 4; i++) {
      const w = 0.632 + 0.087 * i,
        h = 0.883 + 0.143 * i;
      group(
        0,
        0,
        0.063 * i,
        0,
        () => {
          wall(0, h * 0.5, 0, w, h, 0.021, i % 2 ? 0xae864b : 0xe4c994);
          for (let j = 0; j < 4; j++)
            box(-w * 0.5, h / 2, (j - 1.5) * 0.005, 0.001, h, 0.002, j % 2 ? cream : wood);
          plane(0, h / 2, 0.011, w - 0.016, h - 0.011, cream, artFor('kay', i), 0, 0, 0, 'sign');
          for (let j = 0; j < 4; j++) box(0, 0.016 + j * 0.008, 0.012, w, 0.0017, 0.003, j % 2 ? red : cream);
        },
        1,
        -0.031 * i - 0.018,
      );
    }
    for (let i = 0; i < 7; i++) {
      const x = 0.216 * cos(i * 6.112),
        z = 0.227 + i * 0.017;
      pole(x, 0.002, z, 0.0054, 0.003, red);
      pole(x, 0.007, z, 0.00078, 0.009, brass);
      add('twig', x, 0.012, z, 0.0017, 0.0031, 0.0017, steel);
    }
  });
  // The onion skin she worked the slogan out on, the chair's duck traced in.
  tack(
    'rosieP',
    0.33,
    1.222,
    -2.866,
    0.268,
    half,
    'plain',
    '~ONE CHAIR AT EVERY TILL~|~LET US SIT~|^LET|^THE CASHIER|^SIT DOWN|cream on red, 22 x 28|a thumb each side, line 2',
    {
      who: 'rosie',
      pen: 'pencil',
      paper: '#eeebe2',
      draw: (c, w, h, writing) => {
        if (!writing) return;
        c.save();
        c.globalAlpha = 0.8;
        c.lineWidth = 2.5;
        c.strokeStyle = '#fff';
        c.beginPath();
        c.ellipse(470, 250, 62, 34, 0, 0, 7);
        c.moveTo(540, 196);
        c.arc(520, 196, 20, 0, 7);
        c.moveTo(538, 190);
        c.lineTo(568, 196);
        c.lineTo(538, 204);
        c.moveTo(430, 236);
        c.quadraticCurveTo(470, 214, 505, 246);
        c.stroke();
        c.restore();
      },
    },
    0.041,
  );
  group(-4.631, 0, -2.651, half, () =>
    wallBooks(0, 1.327, 0, 1.254, [25, 44, 19, 87, 93, 66, 29, 14, 3, 7, 82]),
  );
  framed(9, 4.793, 1.936, -1.894, 0.866, -half);
}
function gambit() {
  // The second-hand bookcase is missing its foot rail. A captured rook
  // would stand out, but the dark pawn is nearly lost in the gap.
  group(-1.004, 0, -1.646, half, () => {
    const r = variation(2003);
    for (let y of [0.104, 0.483, 0.859, 1.236, 1.606, 1.985]) {
      wall(0, y, 0, 1.817, 0.039, 0.307, wood, 'wood');
      if (y > 1.91) continue;
      let ids = Array.from({ length: 28 }, () => Math.floor(r(0, 100)));
      books(ids, -0.821, y + 0.021, 0.092, 1.347, 0.263);
      stack(ids.slice(-4), 0.581, y + 0.021, 0.001, r(-0.04, 0.04));
    }
    for (let s of [-1, 1]) wall(0.897 * s, 1, 0, 0.061, 2.011, 0.318, wood, 'wood');
    wall(0, 1, -0.159, 1.758, 2.024, 0.037, wood, 'wood');
    framed(7, -0.207, 2.356, 0, 0.677, 0.06, wood);
    group(0.219, 0.014, 0.141, -0.462, () => {
      line(0, 0, 0, 0, 0, 0.009, 0.0141, wood);
      line(0, 0, 0.009, 0, 0, 0.023, 0.007, wood, 'twig');
      ball(0, 0, 0.029, 0.013, 0.013, 0.013, wood);
      ring(0, 0, -0.001, 0.012, 0.002, green);
      line(0, 0, -0.002, 0, 0, -0.0009, 0.009, 0x434448);
      add('ball', 0.008, 0, -0.003, 0.018, 0.022, 0.003, green, 'velvet', 0, -0.495);
      ring(0, 0, 0.019, 0.007, 0.0019, wood);
    });
  });
  // The carbon is still here. The addressed card will turn up elsewhere.
  jot(
    'gambit',
    1.622,
    0.47,
    -3.609,
    0.213,
    0.138,
    'carbon',
    'To M. Ortiz, Lenox Ave.|Your 15. ... Nxd7 rec’d Oct. 19|My 16. Qb8+|Sent Oct. 24.  Days used: 5 (total 41)|Soup at ours the 7th?   G.',
    { who: 'gia', pen: '#3d2f7a', head: 'CORRESPONDENCE CHESS — COPY|Game 7. G. Bose (White) v. M. Ortiz (Black)' },
  );
  group(2.695, 0.47, -3.709, 0.158, () => {
    eased(0, 0.062, 0, 0.262, 0.119, 0.069, wood);
    for (let s of [-1, 1]) {
      line(0.061 * s, 0.061, 0.033, 0.061 * s, 0.04 + 0.021, 0.043, 0.046, cream);
      ring(0.061 * s, 0.061, 0.045, 0.046, 0.003, brass);
      for (let j = 0; j < 12; j++)
        box(
          0.061 * s + 0.037 * sin((j * tau) / 12),
          0.061 + 0.037 * cos((j * tau) / 12),
          0.046,
          0.0017,
          0.006,
          0.001,
          wood,
          'white',
          0,
          0,
          (-j * tau) / 12,
        );
      line(0.061 * s, 0.061, 0.049, 0.061 * s + 0.023 * s, 0.073, 0.049, 0.0013, wood);
      line(0.061 * s, 0.061, 0.049, 0.061 * s, 0.089, 0.049, 0.0011, wood);
      pole(0.061 * s, 0.126 + 0.008 * s, 0, 0.013, 0.016, ironDark);
    }
  });
  cup(1.589, 0.469, -3.323, green);
  cup(2.779, 0.469, -3.342, blue, -1.321);
}
function barre() {
  group(0, 0.001, -4.274, pi, () => {
    for (let i = 0; i < 3; i++) {
      box(-0.216 + i * 0.18, 0.0006, 0, 0.019, 0.0011, 0.237, [red, straw, blue][i]);
      box(-0.175 + i * 0.18, 0.00064, 0.091, 0.106, 0.0011, 0.02, [red, straw, blue][i]);
    }
    group(0.394, 0.001, 0.021, 0.136, () => {
      box(0, 0.006, 0, 0.256, 0.011, 0.173, wood);
      for (let s of [-1, 1]) {
        box(0, 0.03, 0.081 * s, 0.253, 0.046, 0.011, wood);
        box(0.123 * s, 0.03, 0, 0.011, 0.047, 0.16, wood);
      }
      let r = variation(741);
      for (let i = 0; i < 139; i++)
        add(
          'pebble',
          r(-0.106, 0.107),
          0.016,
          r(-0.069, 0.06),
          r(0.003, 0.017),
          r(0.004, 0.014),
          r(0.003, 0.019),
          i % 3 ? 0xb16c39 : 0xe09839,
        );
      paperOnWall(
        'resin',
        'P I N E     R O S I N',
        0,
        0.031,
        0.087,
        0.207,
        0.033,
        '#ecd7a1',
        '#704329',
        'Georgia',
      );
    });
    pin(0.113, -0.173, 0.4);
    pin(0.259, 0.113, 1.215);
    for (let i = 0; i < 18; i++) {
      let a = i * 2.327;
      add(
        'pebble',
        0.26 + 0.063 * cos(a),
        0.00068,
        -0.02 + 0.049 * sin(a),
        0.004,
        0.002,
        0.003,
        i % 3 ? 0xa35814 : straw,
      );
    }
  });
  framed(3, -4.817, 1.801, -1.241, 0.743, half, wood, -0.031);
}
export function evenings(id, j) {
  if (j === 1) {
    if (id === 3) weights();
    if (id === 5) june();
    if (id === 6) artie();
    if (id === 7) ed();
  } else if (j === 2) {
    if (id === 5) posterBoards();
    if (id === 6) gambit();
    if (id === 7) barre();
  }
}
export function nightMail(n, s) {
  // Each a stock, the words and their options, as for jot().
  let content;
  if (n === 10)
    content =
      s < 0
        ? [
            'admitChair',
            'card',
            'Job 26-114   Hudson St. Tenants’ Assn.|Notice of meeting, Mon. Nov. 2, 7 p.m.|400 copies, 8 1/2 x 11, canary, 1 side|copy from O. Pell, Sec. — proof Thurs.|run Fri. a.m.   No charge',
            { who: 'kay', pen: 'felt' },
          ]
        : [
            'picketVote',
            'pad',
            'Miss Rosie —|Thank you for the S.|I sat down from 2 to 6 this morning|and nobody said nothing.|Danny (nights)',
            { who: 'danny marte, counterman', pen: 'ballpoint', head: 'OLYMPIA COFFEE SHOP|Eighth Avenue at 37th Street', number: '41187', wide: 0.17 },
          ];
  if (n === 14)
    content =
      s < 0
        ? [
            'peas',
            'pad',
            'N. Evans, 51 Hudson St.|1 reel Super 8, 50 ft, color, sound|“Arlene & Howie, June 14”|1 copy, same\t>$42.00|Original returned\t>yes|Ready Thurs.  Paid',
            { who: 'film lab clerk', pen: 'blue', head: 'WEST EIGHTH STREET FILM LAB|34 West 8th Street • (212) 555-0136', number: '7705', wide: 0.17 },
          ]
        : [
            'rehearse',
            'graph',
            'SHOWCASE  Tues. Nov. 3, 7:30|Q1  house to half\t>5|Q2  house out\t>3|Q3  side light, blue, SR low\t>8|Q4  pink special DS\t>2|Q5  the turn — hold the shadow\t>0|Q6  black out\t>0|hold house for late seating, K',
            { who: 'lights', pen: 'felt', loose: 1.3 },
          ];
  if (n === 14 && s > 0)
    for (let i = 0; i < 6; i++)
      box(
        0.466 + 0.029 * i,
        0.804 + i * 0.001,
        -0.004,
        0.094,
        0.001,
        0.061,
        [red, green, blue, cream, straw, red][i],
        'white',
        i * 0.293,
      );
  if (content) {
    const [key, stock, words, opts] = content;
    jot(key, 0.488, 0.802, 0.187, 0.235, 0.166, stock, words, opts);
    return true;
  }
}
