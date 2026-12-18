// Four stops on a walk between 46, 49, 51 and 44. No highlights or
// pickups. The type case and its printer's error are the last link.
import {
  group,
  image,
  box,
  wall,
  add,
  pole,
  ring,
  line,
  ball,
  plane,
  pi,
  point,
  canvas,
  animateParts,
} from '../render.js';
import { handhold } from '../perches.js';
import { hand } from '../handwriting.js';
import { hands } from '../time.js';
import { eased } from '../edges.js';
import { menuSheet } from '../saddles.js';
import { variation } from '../street-trees.js';
import {
  editions,
  plate,
  framed,
  photograph,
  tracks,
  stains,
  flat,
  paperOnWall,
  ellipse,
} from '../printshop.js';
import { books, stack, wallBooks } from './interiors.js';
import { pencil, cup, envelope, jot, tack, sheet } from './post.js';
const leather = 0x743526,
  silver = 0xaba499,
  oat = 0xefe3bc,
  gold = 0xdfab4c,
  oak = 0x824f28,
  ash = 0xbd935e,
  blue = 0x2f505a,
  ink = 0x232028,
  half = pi / 2;
const { sin, cos } = Math;
// A proof pulled from the case: the specimen in its ink, and over it in
// red pencil the one sort cast wrong, an 'e' upside down.
function proof(c, w, h, writing) {
  if (writing) {
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(103, 126, 20, 26, -0.28, 0, 7);
    c.stroke();
    c.font = hand('ken', 34);
    c.fillText('e — recast.  K.', 300, 330);
    return;
  }
  c.textAlign = 'left';
  c.font = '16px Georgia';
  c.fillText('CASLON OLD STYLE  •  36 POINT  •  CASE IV', 40, 52);
  c.font = 'bold 40px Georgia';
  c.fillText('Th', 40, 140);
  c.save();
  c.translate(103, 126);
  c.rotate(pi);
  c.fillText('e', -11, 12);
  c.restore();
  c.fillText(' quick brown fox jumps', 120, 140, 440);
  c.fillText('over the lazy dog.', 40, 194);
  c.font = 'bold 30px Georgia';
  c.fillText('abcdefghijklmnopqrstuvwxyz', 40, 244, 520);
  c.fillText('1234567890  &  .,;:!?', 40, 288, 520);
}
function locket() {
  // A hinged case, an open, engine-turned lid and a wire bail at twelve.
  const metal = (x, y, z, r, h) => pole(x, y, z, r, h, gold, 'white', 'metal');
  metal(0, 0.006, 0, 0.026, 0.012);
  metal(0, 0.012, 0, 0.025, 0.003);
  ring(0, 0.0143, 0, 0.023, 0.001, gold, half, 0, 'metal');
  pole(0, 0.0136, 0, 0.0219, 0.0006, 0xffefd0);
  for (let k = 0; k < 60; k++) {
    let a = (k * pi) / 30;
    box(
      0.0205 * sin(a),
      0.0142,
      0.0205 * cos(a),
      k % 5 ? 0.00026 : 0.00057,
      0.0002,
      k % 5 ? 0.001 : 0.0023,
      ink,
      'white',
      a,
    );
  }
  canvas('hallDial', 423, 423, (c, w, h) => {
    c.fillStyle = '#fff1d6';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.fillStyle = '#322923';
    c.font = '41px Georgia';
    for (let j = 0; j < 12; j++)
      c.fillText(String(j || 12), 211 + 167 * sin((j * pi) / 6), 222 - 167 * cos((j * pi) / 6));
    c.font = 'bold 15px Georgia';
    c.fillText('BRASS & BELL', 211, 142);
    c.fillText('NEW YORK', 211, 162);
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(213, 274, 45, 0, 2 * pi);
    c.stroke();
    c.font = '10px Georgia';
    c.fillText('SWISS', 211, 293);
  });
  plane(0, 0.01416, 0, 0.037, 0.037, 0xffffff, 'hallDial', 0, -half);
  group(
    0,
    0.01434,
    0,
    0,
    () => {
      for (let [period, r, w, v] of [
        [3600, 0.017, 0.0007, 0],
        [43200, 0.0111, 0.0011, 0.0003],
        [60, 0.0038, 0.00043, 0.0007],
      ]) {
        const b = period === 60 ? -0.0054 : 0;
        animateParts(
          0,
          b,
          v,
          (m, t) => hands(m, t, period),
          () => {
            box(0, b + r * 0.37, v, w, r * 1.26, 0.00014, ink);
          },
          2,
        );
      }
    },
    1,
    -half,
  );
  metal(0, 0.01538, 0, 0.001, 0.0004);
  line(0, 0.007, -0.025, 0, 0.007, -0.031, 0.0016, gold);
  ring(0, 0.007, -0.034, 0.0041, 0.00061, gold, half, 0, 'metal');
  for (let j = 0; j < 16; j++)
    ring(
      -j * 0.004,
      0.006 + 0.0007 * cos(j * 1.383),
      -0.032 - 0.019 * sin(j * 0.162),
      0.00267,
      0.00043,
      gold,
      j % 2 ? 0.294 : 1.491,
      0,
      'metal',
    );
  group(
    -0.026,
    0.007,
    0,
    0,
    () => {
      metal(-0.0251, 0.001, 0, 0.0254, 0.0023);
      ring(-0.0251, 0.0025, 0, 0.0239, 0.00079, 0xdab969, half, 0, 'metal');
      for (let j = 0; j < 12; j++)
        ring(
          -0.0251 + 0.0133 * cos((j * pi) / 6),
          0.0023,
          0.0133 * sin((j * pi) / 6),
          0.0087,
          0.00023,
          0xbc8f43,
          half,
          0,
          'metal',
        );
      canvas('EH1922', 486, 486, (c) => {
        c.translate(243, 243);
        c.rotate(half);
        c.textAlign = 'center';
        c.fillStyle = '#62381b';
        c.font = 'italic 27px Georgia';
        c.fillText('E. H.', 0, -34);
        c.fillText('For all our', 0, -3);
        c.fillText('Sundays', 0, 25);
        c.font = '18px Georgia';
        c.fillText('MAY  •  1922', 0, 54);
        c.font = 'italic 19px Courier';
        c.fillStyle = '#633314';
        for (let mark of ['JR 7/28', '36', 'D-49', '511B', 'JM 5/70', '814', 'SB 94', 'K 7/11', 'S 14 X']) {
          c.rotate(0.667);
          c.fillText(mark, 0, -185);
        }
      });
      plane(-0.0251, 0.00316, 0, 0.046, 0.046, 0xffffff, 'EH1922', 0, -half, 0, 'sign');
    },
    1,
    0,
    -1.181,
  );
}
function specimen() {
  // Missing leaves in a giant boxed specimen. From across the room
  // the narrow opening reads as a shadow between bindings.
  group(3.531, 0, -2.574, pi, () => {
    wall(0, 0.338, -0.175, 1.113, 0.676, 0.031, oak, 'wood');
    for (let x of [-0.546, 0.546]) wall(x, 0.328, 0, 0.023, 0.653, 0.364, oak, 'wood');
    for (let h of [0.364, 0.671]) wall(0, h, 0, 1.128, 0.026, 0.393, ash, 'wood');
    books(
      [21, 13, 54, 36, 38, 7, 19, 63, 20, 83, 32, 48, 13, 94, 2, 60, 34, 46, 26, 33, 56],
      -0.525,
      0.378,
      0.113,
      1.02,
      0.206,
    );
    books([24, 93, 87, 57], -0.52, 0.001, 0.137, 0.187, 0.254);
    books([13, 16, 68, 5, 62, 54], 0.273, 0.001, 0.152, 0.251, 0.26);
    framed(11, 0.354, 0.792, 0.041, 0.216, -0.035);
    stack([63, 77, 43], -0.319, 0.684, 0, -0.144, 1.37);
    // The back of the open slot is visible from the pillow as well as
    // from below. A tag in the lid matches the watchmaker's daybook.
    group(0.003, 0, 0.035, -0.04, () => {
      for (let h of [0.002, 0.126]) box(0, h, 0, 0.382, 0.003, 0.236, leather);
      for (let s of [-1, 1]) box(0.181 * s, 0.064, -0.025, 0.012, 0.121, 0.187, oat);
      box(0, 0.065, -0.111, 0.378, 0.119, 0.016, leather);
      box(-0.04, 0.006, 0.013, 0.179, 0.005, 0.157, 0x30172b, 'velvet', 0.073);
      group(-0.016, 0.009, 0.01, 0.163, locket);
      group(
        0.103,
        0.009,
        -0.028,
        0.04,
        () => {
          // The shop's docket that went out with it, never signed for.
          const [print, pen, ratio] = sheet(
            'hallSorry',
            'kraft',
            'No. 314   Mrs. E. Hall|1 watch, 18K, min. rep.|to S. Bell, 47 Hudson, 2 fl.|out 4:10 p.m. 10/14   K.S.|rec’d by',
            { who: 'brass and bell bench', head: 'BRASS & BELL|courier', pen: 'pencil', loose: 0.9 },
          );
          const d = 0.112 * ratio;
          box(0, d / 2, 0, 0.112, d, 0.0015, 0xc9a77c);
          plane(0, d / 2, 0.0008, 0.112, d, 0xffffff, print, 0, 0, 0, 'sign');
          plane(0, d / 2, 0.001, 0.112, d, 0xffffff, pen, 0, 0, 0, 'sign');
        },
        1,
        -0.269,
      );
      flat(
        '314return',
        '314   •   E. H.',
        -0.105,
        0.00381,
        0.094,
        0.08,
        0.026,
        '#dabc86',
        '#7a2c1c',
        'Courier',
        -0.179,
      );
      // The pulled cover leans against the shelf upright, leaving a path in.
      group(0.222, 0, 0.095, -0.127, () => {
        box(0, 0.147, 0, 0.071, 0.294, 0.213, blue);
        paperOnWall('kenSpine', 'TYPE|✦|IV', 0, 0.169, 0.107, 0.057, 0.151, '#2e505a', '#f4ce8a');
      });
      for (let j = 0; j < 3; j++) {
        box(0, 0.161 + 0.071 * j, 0, 0.383, 0.068, 0.211, j === 1 ? blue : ink);
        paperOnWall(
          'typeLibrary' + j,
          ['CASLON  •  VOL.  III', 'OLD STYLE   •   II', 'BODONI   •   I'][j],
          0,
          0.161 + 0.071 * j,
          0.106,
          0.295,
          0.037,
          j === 1 ? '#2e505a' : '#262528',
          '#eedea9',
        );
      }
    });
  });
}
export function caseDesk(n, s) {
  if (n === 1 && s > 0) {
    // The receipts lie between the type cabinet and the wall.
    jot(
      'finalNotice',
      0.119,
      0.802,
      -0.265,
      0.246,
      -0.022,
      'form',
      ':Mr. K. Sato, 44 Hudson Street, Apt 4B|:Rent, September and October\t>$2,900.00|:Received October 1\t>1,450.00|:Balance due October 15\t>$1,450.00|:Your request for an extension is declined.||650 checking + 220 = 870.  short 580',
      { who: 'ken', head: 'CARMODY ESTATES|31 Chambers Street, New York NY 10007|NOTICE OF ARREARS', pen: 'pencil' },
    );
    jot(
      'appraisal',
      -0.148,
      0.802,
      -0.227,
      0.223,
      0.036,
      'form',
      ':October 15, 2026|:1 camera, Speed Graphic 4x5, lens,|:3 holders, case|:Loan $220.00   Interest 3% a month|:Redeem by January 15, 2027||K. Sato',
      { who: 'ken', head: 'BOWERY LOAN & PAWN|Licensed Pawnbroker • 92 Bowery|TICKET No. 60231', pen: 'black' },
    );
    jot('kenProof', 0.025, 0.801, 0.286, 0.23, 0.018, 'plain', '', { pen: 'red', print: '#1f1d1c', paper: '#f6f1e4', draw: proof });
    for (let j = -2; j <= 2; j++)
      flat(
        'kenBlock' + j,
        'BEANS'[j + 2],
        j * 0.084,
        0.878,
        0.114,
        0.063,
        0.062,
        '#4b3427',
        '#eecb9c',
        'Georgia',
      );
  } else if (n === 1) {
    // The accompanist's bookings for the winter juries.
    jot(
      'rubato',
      -0.148,
      0.832,
      0.042,
      0.283,
      0.043,
      'card',
      'Dec. juries, 122nd St.|Mon 7   Esther   Haydn D, 1st mvt|Mon 7   Paul R.   Elgar, 6 to end|Wed 9   Mira S.   Saint-Saëns 1|Thu 10   Liang twins   Bach double|$60 each, $80 with a run-through',
      { who: 'zoe', pen: 'pencil' },
    );
  } else if (n === 4 && s > 0) {
    jot(
      'tiered',
      0.419,
      0.802,
      0.015,
      0.196,
      0.103,
      'pad',
      'Sat. Oct. 31, pick up 5 p.m.|Ari & Luis, 48 Hudson 3F|3 tiers, honey (buckwheat)\t>$140.00|lemon cream, sugared lemon flowers|on top: TWO YEARS — no names|3 candles, separate\t>dep. 40',
      { who: 'imani', pen: 'ballpoint', head: 'LA MARGARITA BAKE SHOP|210 Bleecker Street • (212) 555-0118', number: '2208', wide: 0.17 },
    );
  } else if (n === 11 && s < 0) {
    // Cut from his own paper's back page forty-two years ago.
    jot(
      'medal84',
      -0.114,
      0.834,
      0.067,
      0.2,
      0.014,
      'plain',
      '.THE VILLAGE GAZETTE, WEDNESDAY, OCTOBER 17, 1984|#LOST AND FOUND|;LOST—Hudson St. at Perry, Oct. 15, a|;silver St. Christopher medal, through|;the curb grate. Chain broken. Great|;sentimental value. Reward. Ask for|;Hal at this paper, (212) 555-0190.',
      { paper: '#e9e2cf', print: '#2a2724', loose: 0.8, px: 34 },
    );
  } else if (n === 11) {
    envelope(0.409, 0.804, 0.092, 0.13, 'Mel|49 Hudson Street, Apt 4F|New York NY 10014', 0xf1dcb4, { who: 'mel mother sunnyside', when: 'OCT 21 2026' });
    // Her mother's puzzle, drawn on graph paper, the answers not given.
    jot(
      'green',
      0.416,
      0.81,
      0.067,
      0.182,
      0.081,
      'graph',
      'ACROSS|1. Your father’s lodge night (8)|5. What Aunt Rose called the bird (5)|DOWN|2. Clams, the summer of ’71 (8)|3. Fixed the set for nothing (5)|— Ma.  Call me Thurs.',
      {
        who: 'mel mother sunnyside',
        pen: 'blue',
        draw: (c, w, h, writing) => {
          if (!writing) return;
          c.globalAlpha = 0.85;
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++) if ((i * 3 + j * 7) % 5 === 1) c.fillRect(441 + i * 30, 21 + j * 30, 30, 30);
          c.globalAlpha = 1;
          c.lineWidth = 2;
          c.strokeRect(441, 21, 150, 150);
        },
      },
    );
  }
}
export function kitchenPost(n, s) {
  if (n !== 4) return;
  if (s < 0) {
    envelope(0.084, 0.948, -0.148, 0.048, 'Jules   /   46 Hudson 3A');
    jot(
      'jury',
      -0.077,
      0.952,
      0.039,
      0.284,
      -0.039,
      'form',
      ':Juror no. 0473     Group 19|:Report Monday, November 2, 2026, 9:00 a.m.|:Room 452|:Bring this summons and photo identification.||postpone? once only — online',
      {
        who: 'jules',
        pen: 'blue',
        head: 'SUPREME COURT OF THE STATE OF NEW YORK|County of New York • 60 Centre Street|SUMMONS FOR JURY SERVICE',
        draw: (c, w, h, writing) => {
          if (writing) return;
          for (let i = 0, x = 380; x < 570; i++, x += 4 + ((i * 7) % 3)) c.fillRect(x, h - 80, 1 + ((i * 5) % 3), 44);
        },
      },
    );
    // The ward's night rota for November, her name in it twice a week.
    jot(
      'docket',
      0.171,
      0.95,
      0.058,
      0.186,
      0.14,
      'carbon',
      ':Nov. 2-8, 11 p.m.-7:30 a.m.|:Mon  Adeyemi, Quintero, J. Moss|:Tue  Adeyemi, Halloran, Tran|:Wed  J. Moss, Halloran, Tran|:Thu  Quintero, J. Moss, Tran|:Fri  Adeyemi, Quintero, Halloran||Mon 2 jury, 9 a.m. Centre St.|ask Tran: my Mon for her Tue?',
      { who: 'jules', pen: 'blue', head: 'ST. CLARE’S — 6 NORTH|Night staffing, nursing' },
    );
    pencil(-0.17, 0.949, -0.124, 0.051);
  } else {
    jot(
      'order',
      0,
      0.95,
      0.074,
      0.226,
      -0.143,
      'card',
      'HONEY CAKE — for 48, 3F|3 c. flour, sifted twice|1 c. buckwheat honey, 1 c. cold coffee|4 eggs, 1 c. oil, 1 c. brown sugar|walnuts on the side this time|325° — 1 hr 10, test at 1 hr',
      { who: 'imani', pen: 'black' },
    );
    for (let j = 0; j < 3; j++) {
      const x = 0.182 + j * 0.023;
      line(x, 0.954, -0.072, x + 0.008, 0.954, 0.073, 0.0056, [0xc26466, 0x7ea962, 0xeac561][j]);
      for (let i = 0; i < 9; i++)
        line(x + 0.001 * i, 0.954, -0.067 + 0.015 * i, x + 0.001 * i, 0.954, -0.061 + 0.015 * i, 0.0059, oat);
    }
  }
}
export function ovenGap(w) {
  // Imani had the lower kick plate off to stop a rattle. The old menu
  // blew under the stove the year the current building owner moved in.
  for (let s of [-1, 1])
    for (let b of [-1, 1]) {
      pole(s * (w * 0.5 - 0.071), 0.061, 0.219 * b, 0.018, 0.122, ink);
      pole(s * (w * 0.5 - 0.071), 0.011, 0.219 * b, 0.027, 0.021, silver);
    }
  box(0, 0.108, 0, w, 0.009, 0.565, 0x4a5351);
  for (let j = 0; j < 13; j++) box(-0.251 + j * 0.041, 0.102, -0.034, 0.026, 0.006, 0.319, 0x2d2c29);
  const a = w * 0.5 - 0.071;
  // Finish left behind when they sanded the exposed boards.
  canvas('stoveShadow', 671, 599, (c, W, H) => {
    const r = variation(383);
    c.fillStyle = '#5f361a70';
    c.fillRect(0, 0, W, H);
    for (let j = 0; j < 520; j++) {
      const x = r(0, W),
        y = r(0, H);
      ellipse(c, x, y, r(3, 24), r(0.5, 4), j % 3 ? '#ad937353' : '#331d1448');
    }
    tracks(c, 414, 562, 0.069, 13, 43);
  });
  plane(0, 0.00022, 0, w, 0.589, 0xffffff, 'stoveShadow', 0, -half, 0, 'powder');
  box(-a, 0.002, -0.231, 0.083, 0.004, 0.108, silver);
  box(-a, 0.016, -0.275, 0.083, 0.031, 0.004, silver);
  box(-a, 0.031, -0.253, 0.084, 0.004, 0.049, silver);
  for (let s of [-1, 1]) {
    box(-a + s * 0.028, 0.031, -0.217, 0.021, 0.004, 0.047, silver);
    pole(-a + s * 0.027, 0.005, -0.194, 0.004, 0.003, ink);
  }
  box(0, 0.079, -0.248, 0.152, 0.051, 0.003, ink);
  for (let n of [-1, 1]) box(n * 0.071, 0.092, -0.254, 0.007, 0.031, 0.011, ink);
  paperOnWall(
    'gasTag',
    'EMPIRE RANGE   •   No. 930116D|R 430     NAT. GAS   4" W.C.|TOP   8500 BTU/h     NOV 1993',
    0,
    0.079,
    -0.246,
    0.147,
    0.045,
    '#c6c6be',
    '#261f1c',
    'Courier',
  );
  pole(0.145, 0.028, -0.251, 0.011, 0.056, ink);
  pole(0.145, 0.048, -0.251, 0.016, 0.032, gold);
  box(0.145, 0.048, -0.229, 0.059, 0.011, 0.008, 0xc53016);
  let prev;
  for (let j = 0; j <= 22; j++) {
    let t = j / 22;
    const pos = [
      0.145 + 0.059 * t + 0.043 * sin(pi * t),
      0.065 + 0.041 * t - 0.043 * sin(pi * t),
      -0.251 + 0.169 * t,
    ];
    if (j) line(...prev, ...pos, 0.0084, 0xe1a424);
    if (!(j % 11)) pole(...pos, 0.012, 0.012, gold, 'white', 'metal');
    prev = pos;
  }
  for (let i = 0; i < 9; i++)
    line(
      0.056 + 0.009 * i,
      0.0011,
      0.224 + 0.01 * sin(i * 0.66),
      0.065 + 0.009 * i,
      0.0011,
      0.224 + 0.01 * sin((i + 1) * 0.66),
      0.00083,
      0xe9bb64,
      'twig',
    );
  for (let i = 0; i < 2; i++)
    line(-0.117, 0.001, 0.053 + i * 0.009, -0.076, 0.001, 0.068 - i * 0.011, 0.00088, 0x3e648b, 'twig');
  group(-0.125, 0.00081, 0.174, 0.14, () => menuSheet(true));
  for (let j = 0; j < 27; j++) {
    let y = j * 0.051;
    ball(
      0.101 + 0.074 * sin(j),
      0.002,
      -0.116 + 0.093 * cos(y * 9),
      0.008,
      0.004,
      j % 3 ? 0.005 : 0.009,
      0xc1894a,
    );
  }
}
function proofWall(s) {
  const mel = s > 0;
  group(4.778 * s, 1.839, -3.404, -s * half, () => {
    box(0, 0, 0, 1.414, 1.147, 0.057, oak, 'wood');
    box(0, 0, 0.031, 1.336, 1.07, 0.018, 0xd4a97b, 'pinetwill');
    if (mel) {
      // A galley of Thursday's story, and the photo desk's slip for it.
      tack(
        'printSource',
        -0.279,
        0.146,
        0.047,
        0.5,
        0,
        'plain',
        '.THE VILLAGE GAZETTE — GALLEY 14 — THURSDAY|#Gold Repeater Missing After Shop Errand|;A gold minute-repeating watch engraved “E. H.|;1922” has not been seen since October 14, when|;it left Brass & Bell, 51 Hudson Street, for repair.|;The Sixth Precinct has asked pawnbrokers to hold|;the piece. The owner said she would know it in the|;dark: “It strikes the minutes.”|@mel|6B here, 3 col. — M.',
        { who: 'mel', pen: 'red', print: '#1f1d1c', paper: '#f1ecdf', px: 32 },
        0.028,
      );
      tack(
        'proofEdit',
        0.027,
        -0.295,
        0.054,
        0.3,
        0,
        'card',
        'CROP 6B  to 3 col. x 4 in.|lose the right third (the door)|no name till he’s charged|E. Hall to see it first — H.',
        { who: 'hal', pen: 'pencil' },
        0.081,
      );
      const key = 'contact6b';
      canvas(key, 391, 418, (c, w, h) => {
        const r = variation(42);
        c.fillStyle = '#252328';
        c.fillRect(0, 0, w, h);
        // An enlargement from the alley, only a silhouette on a grainy negative.
        c.drawImage?.(
          image.neighbours,
          0,
          image.neighbours.height * 0.75,
          image.neighbours.width * 0.25,
          image.neighbours.height * 0.25,
          13,
          14,
          362,
          357,
        );
        c.fillStyle = '#17171999';
        c.fillRect(14, 14, 363, 357);
        for (let x = 16; x < 355; x += 52) c.fillRect(x, 0, 15, 371);
        c.fillStyle = '#1b181c';
        c.fillRect(0, 86, 392, 28);
        c.fillStyle = '#ede3c9';
        c.font = '23px Courier';
        c.fillText('06 B    14 OCT    16.53    ALLEY', 22, 402, 343);
        stains(c, r, 6200, w, h);
      });
      plane(0.337, 0.061, 0.047, 0.432, 0.458, 0xffffff, key, 0, 0, -0.062);
      for (let j = 0; j < 3; j++)
        photograph(
          [13, 7, 5][j],
          -0.514 + j * 0.112,
          -0.317,
          0.046 + j * 0.002,
          0.182,
          0,
          0,
          -0.146 + j * 0.115,
        );
    } else {
      tack(
        'newDesk',
        -0.186,
        0.06,
        0.047,
        0.5,
        0,
        'bond',
        ':NEWS BUDGET -- THURS. OCT. 29 -- NIGHT||:1A  Water main, Perry St., update   14 in.|:1A  Film crew on Hudson -- photo, cutline|:3   Brass & Bell watch -- HOLD, no name|:5   Tenants meet Nov. 2 -- brief|:9   Night Owl, June Lee Trio -- listing|:12  Crossword, Thursday solution||close 11:40.  Mel has 3.',
        { who: 'hal', pen: 'pencil', loose: 1.2 },
        0.024,
      );
      photograph(4, 0.41, 0.094, 0.046, 0.361, 0, 0, -0.047);
      tack(
        'sixth',
        0.267,
        -0.262,
        0.048,
        0.3,
        0,
        'form',
        ':Oct. 14, 1653 hrs.  Rear of 51 Hudson St.|:Grand larceny. Gold pocket watch, minute|:repeater, value $14,000.|:Complainant: Hall, E.|:No arrest. Investigation continuing.||who signed for it?',
        { who: 'hal', pen: 'pencil', head: 'SIXTH PRECINCT|233 West 10th Street|COMPLAINT SUMMARY FOR PRESS' },
        -0.14,
      );
    }
  });
}
export function halls(n, s) {
  if (n === 1) {
    if (s > 0) {
      specimen();
      group(2.736, 0.703, -3.657, 0.067, () => {
        envelope(-0.21, 0.002, 0.036, 0.146, 'Evelyn / for Beans');
        pencil(0.012, 0.002, -0.09, 0.469);
        cup(0.094, 0.001, 0.133, 0x984837);
      });
    } else {
      framed(5, -4.812, 1.871, -2.142, 0.584, half);
      stack([26, 20, 6, 84], -3.943, 0, -4.239, 0.18, 1.061);
    }
  } else if (n === 4 && s > 0) {
    for (let j = 0; j < 3; j++) {
      const y = j * 0.214;
      box(3.826, y + 0.107, -4.94, 0.493, 0.214, 0.48, 0xf9ead3, 'white', j * 0.105);
      box(3.826, y + 0.206, -4.94, 0.509, 0.029, 0.493, j === 2 ? 0x9c3e39 : 0xf0b8ac, 'white', j * 0.105);
    }
  } else if (n === 11) {
    proofWall(s);
    if (s > 0) {
      const r = variation(618);
      for (let j = 0; j < 7; j++) {
        const x = 3.87 + r(-0.01, 0.013),
          z = -5.16 + r(-0.016, 0.012);
        box(x, 0.027 + j * 0.053, z, 0.42, 0.052, 0.319, 0xe4d9c4, 'white', j * 0.014);
        for (let k = 0; k < 8; k++)
          box(x, 0.009 + k * 0.005 + j * 0.053, z + 0.161, 0.421, 0.001, 0.002, 0x927f62, 'white', j * 0.014);
      }
      plane(3.866, 0.374, -5.154, 0.422, 0.287, 0xffffff, 'eveningPaper', 0.093, -half);
      for (let t of [-1, 1]) box(3.867 + 0.154 * t, 0.189, -5.16, 0.006, 0.38, 0.336, oak, 'white', 0.076);
    }
  }
}
