// Furthest chair faces down the block. The keyboard and seated rig share
// one reference point so the writer's fingers actually meet the keycaps.
import * as T from 'three';
import { canvas, solid, group, line, pole, box, plane, pi, textures } from './render.js';
const steel = 0x25282d,
  silver = 0xc0bfbe,
  oak = 0xae7143;
export const writer = [-1.94, -9.65],
  phone = [-3.452, -2.676],
  reader = [12.802, -0.044];
const copy = [
  'The last time I saw Sal, he had a pocket',
  'full of change and nowhere to go. It was',
  'autumn on Hudson. Leaves were collecting',
  'by the curb in little drifts of gold.',
  '',
  '“The fare is on me,” he said. “Just tell',
  'me a story I haven’t heard before.”',
  '',
  'I got in. He turned down the radio.',
  '',
  'We drove for what felt like hours. And',
  'when I finally looked up, we had gone',
  'exactly one block.',
];
let screen,
  letters = -1;
export const writingTime = (t) => t % 14.5;
export function typePage(t) {
  const count = Math.min(98, Math.floor(writingTime(t) * 9));
  if (!screen || count === letters) return;
  letters = count;
  const c = screen;
  c.fillStyle = '#a3b5bf';
  c.fillRect(0, 0, 576, 360);
  c.fillStyle = '#213448';
  c.fillRect(0, 0, 576, 45);
  c.fillStyle = '#fff4d7';
  c.font = 'bold 14px Georgia';
  c.fillText('The Fare   /   Chapter 3', 18, 28);
  c.fillStyle = '#fffbf2';
  c.fillRect(72, 56, 432, 304);
  c.fillStyle = '#3e3437';
  c.font = '16px Georgia';
  copy.forEach((text, j) =>
    c.fillText(j < 10 ? text : text.slice(0, Math.max(0, count - 35 * (j - 10))), 112, 94 + 19 * j),
  );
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
  canvas('eveningPaper', 1280, 864, (c, w, h) => {
    c.fillStyle = '#e8dabd';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#272421';
    c.textAlign = 'center';
    c.font = 'bold 68px Georgia';
    c.fillText('Village Gazette', 320, 88, 590);
    c.fillRect(25, 107, 590, 4);
    c.font = 'bold 17px Georgia';
    c.fillText('TUESDAY    •    NEW YORK    •    EVENING EDITION', 320, 136);
    c.fillRect(25, 150, 590, 2);
    c.font = 'bold 49px Georgia';
    c.fillText('Where did Sal go?', 320, 212);
    c.fillStyle = '#625846';
    c.fillRect(25, 235, 365, 308);
    c.drawImage(textures.sal.image, 92, 0, 176, 155, 32, 242, 352, 295);
    c.textAlign = 'left';
    c.fillStyle = '#2f2e2a';
    c.font = '13px Georgia';
    for (let k = 0; k < 3; k++)
      for (let j = k === 2 ? 0 : 20; j < 38; j++) {
        c.fillText(copy[(k * 3 + j) % copy.length] || '     HUDSON STREET', 26 + 196 * k, 255 + j * 15, 178);
      }
    c.fillRect(25, 828, 590, 3);
    c.fillRect(666, 39, 574, 3);
    c.font = 'bold 54px Georgia';
    c.fillText('Arts   &   Culture', 666, 108);
    c.fillRect(666, 128, 574, 2);
    for (let k = 0; k < 3; k++) {
      const x = 668 + 194 * k;
      c.drawImage(textures['print' + (2 * k + 1)]?.image || textures.sal.image, x, 166, 172, 216);
      c.fillStyle = '#2f2e2a';
      c.font = '14px Georgia';
      for (let j = 0; j < 25; j++)
        c.fillText(copy[(k * 3 + j) % copy.length] || '     HUDSON STREET', x, 426 + j * 16, 174);
    }
  });
}
export function furnishSidewalk() {
  stories();
  puzzleCorner();
  group(writer[0], 0, writer[1], 0, () => {
    chair();
    group(0.103, 0, 1.39, pi + 0.32, chair);
    solid(0, 0.95, 0.025, 0.443, 0.926, 0.367);
    for (let s of [-1, 1]) solid(0.112 * s, 0.313, 0.407, 0.112, 0.602, 0.165);
    // Notebook, key matrix and illuminated manuscript.
    box(0, 0.794, 0.476, 0.343, 0.016, 0.237, silver);
    box(0, 0.803, 0.415, 0.104, 0.002, 0.064, 0x87898f);
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 5; j++)
        box(-0.146 + i * 0.0224, 0.805, 0.465 + j * 0.022, 0.019, 0.005, 0.018, steel);
    box(0, 0.805, 0.458, 0.112, 0.004, 0.012, steel);
    box(0, 0.914, 0.619, 0.343, 0.225, 0.011, steel, 'white', 0, 0.218);
    box(0, 0.914, 0.624, 0.341, 0.222, 0.006, silver, 'white', 0, 0.218);
    plane(0, 0.916, 0.612, 0.317, 0.201, 0xccced1, 'chapter', pi, -0.218, 0, 'label');
    solid(0, 0.911, 0.62, 0.342, 0.24, 0.03);
    pole(0.269, 0.789, 0.646, 0.091, 0.006, 0xd2bd9a);
    pole(0.269, 0.843, 0.646, 0.058, 0.101, 0x38766c);
    pole(0.269, 0.894, 0.646, 0.054, 0.003, 0x492c1a);
    for (let j = 0; j < 8; j++)
      line(
        0.318 + 0.031 * Math.sin(j * 0.45),
        0.844 + 0.029 * Math.cos(j * 0.45),
        0.646,
        0.318 + 0.031 * Math.sin((j + 1) * 0.45),
        0.844 + 0.029 * Math.cos((j + 1) * 0.45),
        0.646,
        0.007,
        0x38766c,
      );
  });
  solid(phone[0] - 0.034, 0.85, phone[1], 0.43, 1.7, 0.39);
  solid(reader[0], 0.87, reader[1], 0.338, 1.74, 0.432);
}
export function paperMesh(chess = false) {
  const paper = new T.Group();
  for (let sign of [-1, 1]) {
    const sheet = new T.Mesh(
      new T.PlaneGeometry(253, 341, 12, 2),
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
    return '“White to move,” Manny says. You make awkward eye contact and stop short of stepping over his things.';
  }
}
function puzzleCorner() {
  canvas('mannyNote', 448, 244, (c, w, h) => {
    c.fillStyle = '#c89964';
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.fillStyle = '#292225';
    c.rotate(-0.025);
    c.font = 'italic bold 40px Georgia';
    c.fillText('Sleeping outside.', w / 2 - 6, 66);
    c.font = 'bold 31px Arial';
    c.fillText('Know of a room for rent?', w / 2 - 3, 120);
    c.fillText('Please ask for Manny.', w / 2 - 3, 165);
    c.fillStyle = '#573528';
    c.font = 'italic 26px Georgia';
    c.fillText('Thank you, neighbors.', w / 2 - 4, 218);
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
    ])
      c.fillText(p, 30 + x * 28, 118 + y * 28);
    c.fillRect(255, 10, 1, 335);
    c.font = 'bold 23px Georgia';
    c.fillText('The Sunday Walk', 383, 40);
    c.font = '14px Georgia';
    [
      'At eight the paths in the park',
      'belong to the dog walkers. By',
      'nine, the tables by the river',
      'have all been claimed.',
      '',
      'Manny Ortiz brings a spare set.',
      'White has two bishops and one',
      'bottle cap for a missing knight.',
      'The cap came from a ginger ale',
      'shared in a rain delay last May.',
      '',
      '“My grandfather played every',
      'Sunday on these very tables,”',
      'he tells me. “He never let me',
      'win. I wish he’d been around',
      'the first time I did.”',
    ].forEach((text, i) => c.fillText(text, 383, 65 + i * 16, 222));
  });
  group(manny[0], 0, manny[1], pi, () => {
    solid(0, 0.9, -0.305, 1.925, 1.82, 0.36);
    solid(0, 0.725, 0.19, 0.55, 1.45, 0.79);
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
