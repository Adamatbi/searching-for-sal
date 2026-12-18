import { hand } from './handwriting.js';
import { pierMatch } from './pier-match.js';
import { scarf } from './pavement-cafe.js';
// Furthest chair faces down the block. The keyboard and seated rig share
// one reference point so the writer's fingers actually meet the keycaps.
import { manuscript } from './manuscript.js';
import { gazette } from './gazette.js';
import { pocketPrint } from './parcels.js';
import * as T from 'three';
import { canvas, solid, group, line, pole, box, plane, pi, textures } from './render.js';
const steel = 0x25282d,
  silver = 0xc0bfbe,
  oak = 0xae7143;
export const writer = [-1.94, -9.65],
  phone = [-3.452, -2.676],
  reader = [12.802, -0.044];
// A magazine piece on medallion debt, fourth draft. The writer keeps
// typing the same two sentences about a driver and taking them out.
const copy = [
  'In 2013 a New York taxi medallion sold for',
  '$1.3 million. In May one changed hands in a',
  'Queens bankruptcy court for $162,000, and the',
  'buyer told the judge he had overpaid.',
  '',
  'The men who bought at the top are mostly in',
  'their sixties now. The city’s relief program',
  'caps what they owe at $170,000. There is a',
  'waiting list.',
  '',
  'A driver who parks his cab on Hudson Street',
  'has leased the same medallion since 2004. He',
  'did not want his name used.',
];
let screen,
  letters = -1;
export const writingTime = (t) => t % 21.6;
export function typePage(t) {
  const u = writingTime(t);
  const count = u > 20.31 ? 0 : Math.min(95, Math.floor(u * 8.68));
  const marked = u > 19.42 && u <= 20.31;
  const key = marked ? 'select' : count;
  if (!screen || key === letters) return;
  letters = key;
  const c = screen;
  c.fillStyle = '#a3b5bf';
  c.fillRect(0, 0, 576, 360);
  c.fillStyle = '#213448';
  c.fillRect(0, 0, 576, 45);
  c.fillStyle = '#fff4d7';
  c.font = 'bold 14px Georgia';
  c.fillText('medallions-draft4.doc   •   1,842 words', 18, 28);
  c.fillStyle = '#fffbf2';
  c.fillRect(72, 56, 432, 304);
  c.fillStyle = '#3e3437';
  c.font = '16px Georgia';
  let n = Math.min(95, count);
  copy.forEach((text, j) => {
    const y = 94 + 19 * j,
      part = j < 10 ? text : text.slice(0, Math.max(0, n));
    if (marked && j >= 10) {
      c.fillStyle = '#bdcfea';
      c.fillRect(109, y - 15, c.measureText(text).width + 5, 19);
    }
    c.fillStyle = '#3e3437';
    c.fillText(part, 112, y);
    if (j >= 10) {
      if (n >= 0 && n < text.length) c.fillRect(113 + c.measureText(part).width, y - 14, 1.86, 17);
      n -= text.length;
    }
  });
  textures.chapter.needsUpdate = true;
}
function chair() {
  pole(0, 0.47, 0, 0.215, 0.038, oak, 'wood');
  solid(0, 0.47, 0, 0.42, 0.041, 0.42);
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      line(0.187 * a, 0.01, 0.188 * b, 0.148 * a, 0.48, 0.148 * b, 0.016, steel);
      solid(0.16 * a, 0.23, 0.166 * b, 0.044, 0.46, 0.044);
    }
  for (let j = -4; j <= 4; j++) {
    const u = 0.28 * j,
      x = 0.222 * Math.sin(u),
      z = -0.222 * Math.cos(u);
    line(x, 0.47, z, x, 0.889, z - 0.04, 0.012, steel);
    box(x, 0.874, z - 0.04, 0.067, 0.059, 0.032, oak, 'wood', -u);
  }
  solid(0, 0.696, -0.212, 0.4, 0.422, 0.034);
}
function stories() {
  canvas('chapter', 576, 360, (c) => (screen = c), false, 210000, true);
  typePage(0);
  gazette();
}
export function furnishSidewalk() {
  pocketPrint();
  stories();
  puzzleCorner();
  group(writer[0], 0, writer[1], 0, () => {
    chair();
    group(0.103, 0, 1.39, pi + 0.32, () => {
      chair();
      scarf();
    });
    solid(0, 0.95, 0.025, 0.443, 0.926, 0.367);
    for (let s of [-1, 1]) solid(0.112 * s, 0.313, 0.407, 0.112, 0.602, 0.165);
    // Notebook, key matrix and illuminated manuscript.
    box(0, 0.794, 0.476, 0.343, 0.016, 0.237, silver);
    manuscript();
    box(0, 0.914, 0.619, 0.343, 0.225, 0.011, steel, 'white', 0, 0.218);
    box(0, 0.914, 0.624, 0.341, 0.222, 0.006, silver, 'white', 0, 0.218);
    plane(0, 0.916, 0.612, 0.317, 0.201, 0xdfe7ec, 'chapter', pi, -0.218, 0, 'display');
    solid(0, 0.911, 0.62, 0.342, 0.24, 0.03);
    pole(0.252, 0.789, 0.493, 0.084, 0.006, 0xd6c9a7);
  });
  solid(phone[0] - 0.034, 0.85, phone[1], 0.43, 1.7, 0.39);
  solid(reader[0], 0.87, reader[1], 0.338, 1.74, 0.432);
}
function sinWave(x, y, s, t, flutter) {
  return -8.3 + 3.91 * Math.sin(s + 4.21 * t + 3 * x) + 13.41 * flutter * Math.sin(17 * t - 3.3 * y + s);
}
export function paperMesh(chess = false) {
  const paper = new T.Group();
  for (let sign of [-1, 1]) {
    const sheet = new T.Mesh(
      new T.PlaneGeometry(253, 341, 16, 7),
      new T.MeshBasicMaterial({ map: textures.eveningPaper, color: 0xe2d1b3 }),
    );
    const p = sheet.geometry.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const uv = sheet.geometry.attributes.uv;
      uv.setX(j, uv.getX(j) * 0.5 + (sign > 0 ? 0.5 : 0));
      const u = p.getX(j) / 126.5;
      p.setZ(j, 9 * Math.cos(u * 1.57) - 9);
    }
    sheet.position.set(119 * sign, 0, -43);
    sheet.rotation.y = sign * 0.347;
    paper.add(sheet);
    const inner = sheet.clone();
    inner.geometry = sheet.geometry.clone();
    inner.material = new T.MeshBasicMaterial({
      map: chess ? textures.chessPage : textures.eveningPaper,
      side: T.BackSide,
      color: 0xcbbf9e,
    });
    const uv = inner.geometry.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setX(j, 1 - uv.getX(j));
    paper.add(inner);
  }
  let last = -1;
  paper.userData.rustle = (t) => {
    if (Math.floor(t * 24) === last) return;
    last = Math.floor(t * 24);
    const beat = t % 11;
    const flutter = Math.exp(-(((beat - 8.39) / 0.51) ** 2));
    for (let i = 0; i < 4; i++) {
      const p = paper.children[i].geometry.attributes.position;
      const sign = i < 2 ? -1 : 1;
      for (let k = 0; k < p.count; k++) {
        const u = p.getX(k) / 126.5;
        const rise = Math.max(0, (p.getY(k) + 28) / 198);
        const leaf = Math.max(0, (u * sign + 1) * 0.5);
        const wave = sinWave(u, rise, sign, t, flutter);
        p.setZ(k, 9 * Math.cos(u * 1.57) - 9 + rise * rise * leaf * wave);
      }
      p.needsUpdate = true;
    }
  };
  return paper;
}

// Manny sets out his puzzle here while the light lasts. Players hesitate
// at the opening between the two barriers, even if they could squeeze past.
export const manny = [-1.21, 16.44];
let saidHello = false;
export function greetManny(x, z) {
  const d = Math.abs(x - manny[0]);
  if (d > 2.5 || z < 13.3) saidHello = false;
  if (!saidHello && d < 1.04 && z > 15.27) {
    saidHello = true;
    return '“White to move. Mate in one.” Manny nods at the board by his feet.';
  }
}
function puzzleCorner() {
  canvas('mannyNote', 448, 244, (c, w, h) => {
    c.fillStyle = '#c89964';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.fillStyle = '#292225';
    c.rotate(-0.025);
    c.font = hand('manny', 40);
    c.fillText('Room wanted, near here.', w / 2 - 6, 66, w - 30);
    c.font = hand('manny', 32);
    c.fillText('Can pay up to $1,150.', w / 2 - 3, 120);
    c.fillText('Reference: Lenox Books.', w / 2 - 3, 165);
    c.fillStyle = '#573528';
    c.font = hand('manny', 27);
    c.fillText('Manny Ortiz', w / 2 - 4, 218);
  });
  canvas('chessPage', 512, 356, (c, w, h) => {
    c.fillStyle = '#efe5ca';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2925';
    c.textAlign = 'center';
    c.font = 'bold 28px Georgia';
    c.fillText('Chess by the Pier', 128, 40);
    c.font = '18px Georgia';
    c.fillText('White to move • Mate in one', 128, 73);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = (i + j) % 2 ? '#776e5e' : '#ffeac9';
        c.fillRect(16 + i * 28, 94 + j * 28, 28, 28);
      }
    // Re8# against the castled king, with no escape through its pawns.
    c.font = '27px Georgia';
    c.fillStyle = '#201f19';
    for (const [x, y, p] of [
      [6, 0, '♚'],
      [5, 1, '♟'],
      [6, 1, '♟'],
      [7, 1, '♟'],
      [4, 6, '♖'],
      [6, 7, '♔'],
      [1, 7, '♘'],
    ])
      c.fillText(p, 30 + x * 28, 118 + y * 28);
    c.fillRect(255, 10, 1, 335);
    c.font = 'bold 23px Georgia';
    c.fillText('Last week', 383, 40);
    c.font = '14px Georgia';
    [
      'Solution: 1. Qxh7+ Kxh7',
      '2. Rh3+ Kg8 3. Rh8 mate;',
      'the bishop on b2 guards h8.',
      'Fourteen readers sent it in;',
      'first was Rosalind Ash of',
      'Bethune Street, by 9 a.m.',
      '',
      'CLUB NOTES',
      'Saturday open, Village Coffee,',
      '3 p.m. Bring a clock. Pier 46',
      'tables are back from Nov. 7',
      'after the railing work.',
      'Lessons, M. Ortiz, $15 an hour.',
    ].forEach((text, i) => c.fillText(text, 383, 65 + i * 16, 222));
  });
  group(manny[0], 0, manny[1], pi, () => {
    solid(0, 0.9, -0.305, 1.925, 1.82, 0.36);
    solid(0, 0.725, 0.19, 0.55, 1.45, 0.79);
    pierMatch();
    const crate = 0x3a4c59;
    box(0, 0.408, 0, 0.42, 0.042, 0.39, crate);
    for (const a of [-1, 1]) {
      for (const f of [-1, 1]) box(a * 0.187, 0.207, f * 0.164, 0.05, 0.414, 0.05, crate);
      for (let j = 0; j < 6; j++) box(0, 0.045 + 0.063 * j, a * 0.175, 0.417, 0.019, 0.031, crate);
      for (let j = 0; j < 5; j++) box(0.069 * j - 0.138, 0.207, a * 0.18, 0.021, 0.412, 0.028, crate);
    }
    // Sage canvas duffel, rolled quilt, leather compression straps.
    const sage = 0x8d8c61;
    box(-0.536, 0.151, 0.023, 0.49, 0.294, 0.351, sage);
    solid(-0.536, 0.234, 0.023, 0.5, 0.48, 0.36);
    for (let j = 0; j < 4; j++)
      line(
        -0.794 - j * 0.001,
        0.389,
        0.024,
        -0.276 + j * 0.001,
        0.389,
        0.024,
        0.123 - j * 0.017,
        j % 2 ? 0x936342 : 0xa6774a,
      );
    for (const x of [-0.682, -0.391]) {
      line(x, 0.389, 0.024, x + 0.031, 0.389, 0.024, 0.128, 0x563522);
      box(x + 0.013, 0.161, 0.199, 0.031, 0.317, 0.014, 0x563522);
      box(x + 0.013, 0.206, 0.211, 0.044, 0.05, 0.011, 0xd2ae6e);
    }
    group(0.59, 0.16, 0.179, -0.095, () => {
      box(0, 0, 0, 0.528, 0.299, 0.015, 0x81583d, 'white', 0, -0.211);
      plane(0, 0, 0.01, 0.522, 0.287, 0xfff7ee, 'mannyNote', 0, -0.211, 0, 'sign');
      solid(0, 0, 0, 0.52, 0.312, 0.096);
    });
  });
}
