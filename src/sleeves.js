import { pi } from './render.js';
import { ink, ellipse, editions, stains } from './printshop.js';
const { cos } = Math;
const artists = [
  'Park Row Trio',
  'Santos & Grey',
  'The Crossings',
  'V. Roche',
  'Ruby Briggs',
  'Mira Sen',
  'NEW SUNS',
  'Carl Wright',
  'Katsuo',
  'FIFTH STOP',
  'The Crowd',
  'DANIEL HART',
  'Bocas',
  'Cecilia Moss',
  'Those on Foot',
  'The Loose Ends',
  'Jim West',
  'Joan Lasky',
  'Tito Ruiz Orchestra',
  'Elsa Porter',
  'Victor Cruz',
  'BLEED',
  'Inside Stoop',
  'Archie Paine',
  'Cecil Coe',
  'Ben & Francis',
  'Leroy Eck',
  'THE SIXTH',
  'DELIA',
  'The Grey Skies',
  'Lloyd Davis',
  'Mighty Lark',
  'LUANNE',
  'Lee Hyde',
  'Clara Hughes',
  'Wednesday Club',
  'Nat Pinto',
  'VERA V',
  'Red Weather',
  'Elias Shaw',
  'THREE DOTS',
  'DARLING!',
  'Nana Wood',
  'DIANA MCNEILL',
];
const titles = [
  'Night Owl',
  'CANAL STREET BLUES',
  'Live at the Village Gate',
  'BALLADS FOR TUESDAY',
  'Sunnyside Session',
  'Where Flamingos Fly',
  'STUDIO B, 1959',
  'Live at the Gaslight',
  'Still Water',
  'PLAYS MONK',
  'MOSTLY STRAYHORN',
  'Mulberry Street',
  'Lunch at the Automat',
  'Fourth Ward',
  'Pier 84',
  'TAKE THE A TRAIN',
  'MIDTOWN SESSIONS',
  'Bleecker 1966',
  'ECHO BAY',
  'BOTH WAYS',
  'Cielo de Ponce',
  'LOVESICK BLUES',
  'Under the El',
  'OCTOBER SESSIONS',
  'Halfway to Hoboken',
  'KING RIVER',
  'Swim Team',
  'Mambo at the Palladium',
  'Brill Building Demos',
  'Tuesday Club, Vol. 2',
  'CELLAR TAPES',
  'Songs in C',
  'Kansas City, 1941',
];
const pairs = [
  '1d3155 fdebc4 d8411d',
  'fdad29 301917 41899a',
  'b72f29 eedbb6 252325',
  '302736 e58998 f4dbac',
  'cccaba 281f24 704f37',
  'eaede0 175467 b52c1d',
  '1e2b29 6ab098 f9d47e',
  '215980 ebdbc9 902f46',
  '905433 311d17 d3a356',
  '111620 e7d9c7 e75d32',
  '7e8e9b fbe1b1 272126',
  '28a9a4 442a53 f2b85a',
  'e4d4ce 191319 b57928',
];
function sleeve(c, i, r) {
  const [bg, fg, accent] = pairs[(i * 5 + Math.floor(i / 13) * 3) % pairs.length]
    .split(' ')
    .map((k) => '#' + k);
  const title = titles[(i * 23 + Math.floor(i / 13) * 5) % titles.length];
  const artist = artists[i % artists.length];
  const dark = '#1c1b1c';
  const strong = '900 41px Arial';
  const w = 240;
  const rect = (x, y, a, b, t) => {
    c.fillStyle = t;
    c.fillRect(x, y, a, b);
  };
  const disk = (x, y, a, t) => ellipse(c, x, y, a, a, t);
  rect(0, 0, w, w, bg);
  c.save();
  switch (i % 11) {
    case 0: {
      // A saxophone solo in two spot colours.
      rect(86, 0, 154, 240, accent);
      c.translate(105, 81);
      c.rotate(r(-0.15, 0.23));
      ellipse(c, 55, 19, 34, 43, dark, -0.4);
      ellipse(c, 54, 90, 42, 69, dark, -0.31);
      ellipse(c, 41, -1, 59, 8, dark, -0.24);
      rect(19, -24, 55, 19, dark);
      c.beginPath();
      c.moveTo(28, 44);
      c.bezierCurveTo(-25, 44, 53, 148, -27, 141);
      c.lineTo(-34, 92);
      c.lineWidth = 13;
      c.strokeStyle = fg;
      c.stroke();
      ellipse(c, -33, 92, 22, 7, fg, -0.2);
      for (let j = 0; j < 7; j++) disk(4 + j * 1.2, 52 + j * 9, 3, accent);
      c.restore();
      c.save();
      ink(c, fg, 'bold 32px Georgia', artist, 9, 36, 168);
      ink(c, fg, 'italic 29px Georgia', title, 8, 67, 116);
      break;
    }
    case 1: {
      const horizon = r(95, 178);
      disk(r(64, 170), horizon - 34, 55, accent);
      for (let j = -1; j < 22; j++) {
        let x = j * 13;
        const y = horizon - r(0, 63);
        rect(x, y, 14, 254 - y, fg);
        for (let i = y + 4; i < 237; i += 6) if (r() < 0.5) rect(x + 4, i, 5, 2, accent);
      }
      ink(c, fg, 'italic 24px Georgia', artist, 9, 29);
      ink(c, bg, 'bold 38px Georgia', title, 10, 223);
      break;
    }
    case 2: {
      for (let j = 0; j < 7; j++) {
        const x = r(-24, 228),
          y = r(67, 178),
          w = r(25, 82);
        rect(x, y, w, 74, j % 2 ? fg : accent);
        if (j % 2 === 0) disk(x, y, w * 0.5, fg);
      }
      ink(c, fg, strong, title.toUpperCase(), 11, 42);
      ink(c, fg, 'italic bold 21px Georgia', artist, 12, 64);
      break;
    }
    case 3: {
      c.translate(r(60, 180), r(97, 161));
      for (let j = 0; j < 24; j++) {
        c.rotate(pi / 12);
        c.fillStyle = j % 2 ? fg : bg;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -300);
        c.lineTo(80, -300);
        c.fill();
      }
      disk(0, 0, 66, accent);
      disk(0, 0, 37, bg);
      disk(0, 0, 14, fg);
      c.restore();
      c.save();
      rect(0, 0, 240, 35, accent);
      ink(c, '#fff1dd', '900 29px Arial', artist.toUpperCase(), 118, 28, 221, 'center');
      break;
    }
    case 4: {
      const a = r(-0.4, 0.14);
      c.translate(121, 117);
      c.rotate(a);
      rect(-104, -48, 208, 105, fg);
      ink(c, bg, 'bold 58px Courier', title, 0, 3, 202, 'center');
      ink(c, accent, 'bold 35px Courier', artist.toUpperCase(), 0, 43, 196, 'center');
      for (let j = 0; j < 28; j++) rect(r(-121, 131), r(-174, 131), r(1, 50), 1.3, j % 3 ? accent : fg);
      stains(c, r, 820);
      break;
    }
    case 5: {
      const off = r(-26, 20);
      for (let j = 0; j < 21; j++) {
        c.strokeStyle = j % 2 ? accent : fg;
        c.lineWidth = r(1, 5);
        c.beginPath();
        c.ellipse(117 + off, 119, j * 4.8 + 4, j * 2.3 + 13, j * 0.11, 0, pi * 2);
        c.stroke();
      }
      ink(c, fg, 'bold 23px Arial', artist, 11, 26);
      ink(c, fg, 'italic 28px Georgia', title, 226, 221, 197, 'right');
      break;
    }
    case 6: {
      rect(19, 19, 202, 200, fg);
      rect(27, 26, 186, 185, bg);
      for (let j = 0; j < 7; j++) rect(118 + j * 11, 10, 8, 221, j % 2 ? fg : accent);
      ink(c, fg, 'bold 91px Georgia', title[0], 7, 139, 107);
      rect(13, 155, 207, 41, accent);
      ink(c, '#fff2db', 'bold 24px Georgia', artist, 17, 182, 195);
      break;
    }
    case 7: {
      rect(0, 77, 240, 94, accent);
      disk(89, 162, 66, fg);
      ellipse(c, 103, 141, 61, 74, bg, -0.68);
      for (let j = 0; j < 7; j++) ellipse(c, 69 + j * 13, 138 + 22 * cos(j * 0.68), 7, 45, fg, j * 0.16);
      ink(c, fg, 'italic bold 30px Georgia', artist, 7, 37);
      ink(c, fg, '13px Arial', title.toUpperCase(), 9, 59);
      break;
    }
    case 8: {
      c.translate(137, 138);
      for (let j = 0; j < 38; j++) {
        c.rotate(0.165);
        ellipse(c, 38, 0, 48, 9, j % 2 ? fg : accent, 0.373);
      }
      disk(1, 1, 53, bg);
      ink(c, fg, 'italic 22px Georgia', title, 0, 4, 88, 'center');
      c.restore();
      c.save();
      ink(c, fg, 'bold 34px Arial', artist.toUpperCase(), 12, 41, 210);
      break;
    }
    case 9: {
      const gradient = c.createLinearGradient(0, 44, 0, 222);
      gradient.addColorStop(0, accent);
      gradient.addColorStop(1, bg);
      rect(10, 9, 220, 220, gradient);
      for (let j = 0; j < 5; j++) {
        ellipse(c, 128, 139, 112, 34, bg, j * 0.81);
        ellipse(c, 128, 140, 104, 26, accent, j * 0.81);
      }
      ink(c, fg, 'italic 32px Georgia', artist, 17, 48, 198);
      ink(c, fg, '16px Arial', title, 222, 217, 191, 'right');
      break;
    }
    case 10: {
      rect(0, 0, 64, 240, fg);
      c.rotate(-pi / 2);
      ink(c, bg, strong, title, -226, 48, 218);
      for (let j = 0; j < 17; j++) rect(-227, 75 + 8 * j, r(26, 194), 4, j % 4 ? accent : fg);
      c.rotate(pi / 2);
      ink(c, fg, 'bold 21px Arial', artist, 75, 30, 153);
    }
  }
  c.restore();
  rect(205, 215, 25, 18, '#f6e0ae');
  ink(c, dark, 'bold 11px Courier', i === 0 ? '33' : 3 + (i % 18) + '.99', 207, 228, 22);
  stains(c, r, 373);
}
export const pressings = () => editions('LPjackets', sleeve, 141);
