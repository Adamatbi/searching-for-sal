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
import { note, pinned, pencil, cup, envelope } from './post.js';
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
function proof(c) {
  // One inverted 'e' in the specimen and again in the letter of apology.
  c.textAlign = 'left';
  c.font = 'bold 46px Georgia';
  c.fillStyle = '#2a2426';
  c.fillText('Th', 56, 198);
  c.save();
  c.translate(130, 183);
  c.rotate(pi);
  c.fillText('e', -13, 14);
  c.restore();
  c.fillText('quick brown fox jumps', 156, 198, 493);
  c.lineWidth = 4;
  c.strokeStyle = '#a33321';
  c.beginPath();
  c.ellipse(127, 183, 21, 27, -0.28, 0, 7);
  c.stroke();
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
          box(0, 0.047, 0, 0.112, 0.094, 0.0015, oat);
          paperOnWall(
            'hallSorry',
            'Mr Bell,|I lost my nerve at the door.|I never meant to keep it.|Check your mail slot Friday.|I am sorry.',
            0,
            0.047,
            0.0008,
            0.111,
            0.093,
            '#fae6c7',
            '#392114',
            'Georgia',
          );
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
    note(
      'finalNotice',
      0.119,
      0.802,
      -0.265,
      0.246,
      -0.022,
      'FINAL NOTICE   •   RENT',
      '44 HUDSON,  APT 4B    /    K. SATO|Balance $1,450     DUE OCT 15|Extension declined|650 checking + 220 = 870|short 580',
      1,
    );
    note(
      'appraisal',
      -0.148,
      0.802,
      -0.227,
      0.223,
      0.036,
      'BOWERY LOAN & PAWN',
      '15 OCT   /   APPRAISAL ONLY|18K repeater, “E.H. 1922”|DECLINED|Known piece, reported missing.|Return to owner.',
      5,
    );
    note(
      'kenProof',
      0.025,
      0.801,
      0.286,
      0.23,
      0.018,
      'OLD STYLE   /   36 pt',
      '|over the lazy dog.|abcdefghijklmnopqrstuvwxyz|RECAST   e   e   e   e   e',
      1,
      proof,
    );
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
    note(
      'rubato',
      -0.148,
      0.832,
      0.042,
      0.283,
      0.043,
      'Zoe,',
      'Watch the rubato at 42.|You rush when the radiator|starts knocking.|Try it after midnight.  N.',
      0,
    );
  } else if (n === 4 && s > 0) {
    note(
      'tiered',
      0.419,
      0.802,
      0.015,
      0.196,
      0.103,
      'IMANI   •   SAT  5 pm',
      'Ari & Luis     48 Hudson  3F|3 tiers, buckwheat honey|2 years   •   Lemon flowers|Three candles for home',
      1,
    );
  } else if (n === 11 && s < 0) {
    note(
      'medal84',
      -0.114,
      0.834,
      0.067,
      0.282,
      0.014,
      'Village Gazette   •   1984',
      'CLASSIFIEDS     OCTOBER 17|LOST   /   Hudson at Perry|Silver St. Christopher medal|fell through the curb grate.|Chain broken. Sentimental value.|Ask for Hal at this paper.',
      5,
    );
  } else if (n === 11) {
    envelope(0.409, 0.804, 0.092, 0.13, 'Mel   /   49 Hudson, 4F');
    note(
      'green',
      0.416,
      0.81,
      0.067,
      0.182,
      0.081,
      'Three down',
      'If you got GREEN,|I still have it.||5 across, at the pool.',
      4,
    );
  }
}
export function kitchenPost(n, s) {
  if (n !== 4) return;
  if (s < 0) {
    envelope(0.084, 0.948, -0.148, 0.048, 'Jules   /   46 Hudson 3A');
    note(
      'jury',
      -0.077,
      0.952,
      0.039,
      0.284,
      -0.039,
      'NEW YORK COUNTY   •   JURY',
      'SUMMONS FOR JURY SERVICE|60 Centre Street   •   Room 452|MONDAY   NOV  2     9 AM|Juror 0473   /   Group 19|Bring this notice.',
      2,
      (c, r) => {
        c.fillStyle = '#142947';
        for (let x = 462; x < 661; x += 5) c.fillRect(x, 477, r(1, 4), 49);
      },
    );
    note(
      'docket',
      0.171,
      0.95,
      0.058,
      0.186,
      0.14,
      'Mel’s court list',
      '26–104    K. Sato|Petty larceny. The watch?|Ken from 44?  Ask Mel|before you say a word.',
      3,
    );
    pencil(-0.17, 0.949, -0.124, 0.051);
  } else {
    note(
      'order',
      0,
      0.95,
      0.074,
      0.226,
      -0.143,
      'Honey cake',
      'Sift flour twice.|Walnuts separate, no nuts|in the cake this time.|48 Hudson   •   paid',
      4,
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
      pinned(
        'printSource',
        -0.279,
        0.146,
        0.047,
        0.623,
        0,
        'VILLAGE GAZETTE    /    PROOF',
        'GOLD REPEATER GONE|West Village family seeks heirloom|Missing October 14 after delivery|through rear of 51 Hudson. Police|ask pawn shops to hold the piece.|Mel    •    Thursday edition',
        5,
        0.028,
      );
      pinned(
        'proofEdit',
        0.027,
        -0.295,
        0.054,
        0.349,
        0,
        'CROP  6B',
        'Keep his face out.|Nobody is convicted.|Call E. Hall once more.|— H',
        3,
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
      pinned(
        'newDesk',
        -0.186,
        0.06,
        0.047,
        0.75,
        0,
        'Last nights on the desk',
        'NEWS   •   2 a.m. Oct 30|West Side water main, update|Hold page one until 11.|Do not run train rumor.|Keep the puzzle.',
        1,
        0.024,
      );
      photograph(4, 0.41, 0.094, 0.046, 0.361, 0, 0, -0.047);
      pinned(
        'sixth',
        0.267,
        -0.262,
        0.048,
        0.361,
        0,
        '6th Precinct',
        'Case 26–104|Court list on Mel’s wall.|Did he come back?',
        3,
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
