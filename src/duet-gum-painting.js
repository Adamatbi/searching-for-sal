// A painting on a flattened bit of gum. Iris Mora at 46 painted women in
// windows for paperback covers, and one summer painted Sal's cab instead of
// Sal. Eva's bulb went one night and she waved a napkin at the glass until
// he flicked his headlights twice and drove off. Out on the flags in front
// of 46, where the cab used to wait, somebody has painted that
// night in enamel on a squashed piece of gum no bigger than a bottle cap:
// the dark street, the yellow cab, one window lit above, and a speck of
// white in it. It is signed in the rim. Bend close enough and the painted
// headlights flick twice.
import * as T from 'three';
import { add, canvas, shapes, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

const { sin, cos, min } = Math;

// On the middle of the pavement in front of 46, out from under the bike
// chained to the lamp post.
const at = { x: 0.05, z: 2.55, yaw: pi / 2 };
const R = 0.0165, // the widest the blob reaches
  top = 0.0017; // how proud of the flag the painted face stands

// The outline of the squashed gum, as a fraction of R.
const rim = (a) => 0.86 + 0.07 * sin(3 * a + 1.1) + 0.045 * sin(5 * a + 2.3) + 0.025 * sin(8 * a + 0.4);

// Canvas place of a point in the gum's own frame: u across, v up the
// picture (the picture's top is local -z).
const px = (x) => (x / (2 * R) + 0.5) * 256,
  py = (z) => (z / (2 * R) + 0.5) * 256;

// Painted headlights, in picture pixels.
const lamp = [196, 186];

function picture() {
  canvas('duetGumPainting', 256, 256, (c, w, h) => {
    // Night: a deep sky going greenish at the bottom where the street lamps are.
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0e1838');
    sky.addColorStop(0.55, '#1f2f55');
    sky.addColorStop(1, '#22302b');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // A few stars.
    c.fillStyle = '#f2eccd';
    for (const [x, y] of [[150, 40], [190, 62], [222, 34], [170, 90], [118, 26]]) c.fillRect(x, y, 2, 2);
    // The brownstone across the way: a tall brown face with a stoop.
    c.fillStyle = '#5a3426';
    c.fillRect(28, 30, 104, 168);
    c.fillStyle = '#3f2419';
    c.fillRect(28, 30, 104, 8);
    // Its windows, all dark but one.
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 3; col++) {
        const x = 40 + col * 32,
          y = 48 + row * 44;
        const lit = row === 0 && col === 1;
        c.fillStyle = lit ? '#f7d36a' : '#1a1a26';
        c.fillRect(x, y, 18, 28);
        if (lit) {
          // Eva at the glass with the napkin.
          c.fillStyle = '#7a4a2e';
          c.fillRect(x + 5, y + 10, 6, 14);
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(x + 13, y + 9, 3.2, 0, 2 * pi);
          c.fill();
          c.fillStyle = 'rgba(247,211,106,0.25)';
          c.fillRect(x - 6, y - 6, 30, 40);
        }
      }
    c.fillStyle = '#6d4130';
    for (let k = 0; k < 4; k++) c.fillRect(56 - k * 3, 182 + k * 5, 40 + k * 6, 5);
    // The street and the kerb.
    c.fillStyle = '#2a2b2d';
    c.fillRect(0, 202, w, h);
    c.fillStyle = '#8b887f';
    c.fillRect(0, 198, w, 5);
    // The cab at the kerb, nose to the right.
    c.fillStyle = '#f2b51c';
    c.beginPath();
    c.moveTo(108, 196);
    c.lineTo(110, 176);
    c.lineTo(132, 174);
    c.lineTo(142, 158);
    c.lineTo(178, 158);
    c.lineTo(188, 174);
    c.lineTo(206, 177);
    c.lineTo(207, 196);
    c.closePath();
    c.fill();
    // Its windows, the checker band and the roof light.
    c.fillStyle = '#20252e';
    c.fillRect(145, 162, 14, 11);
    c.fillRect(162, 162, 15, 11);
    for (let k = 0; k < 12; k++) {
      c.fillStyle = k % 2 ? '#111' : '#f2b51c';
      c.fillRect(112 + k * 8, 180, 8, 4);
      c.fillStyle = k % 2 ? '#f2b51c' : '#111';
      c.fillRect(112 + k * 8, 184, 8, 4);
    }
    c.fillStyle = '#fff3c4';
    c.fillRect(152, 151, 16, 6);
    // Wheels, and the headlight painted dim.
    c.fillStyle = '#0d0d0f';
    for (const x of [128, 188]) {
      c.beginPath();
      c.arc(x, 197, 8, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = '#d9c88a';
    c.beginPath();
    c.arc(lamp[0], lamp[1], 4, 0, 2 * pi);
    c.fill();
    // The lamp's long reflection in the wet street.
    c.fillStyle = 'rgba(247,211,106,0.35)';
    c.fillRect(64, 206, 8, 30);
    // A painted border just inside the gum's edge, and the signature in it.
    c.strokeStyle = '#121212';
    c.lineWidth = 5;
    c.beginPath();
    for (let k = 0; k <= 64; k++) {
      const a = (k / 64) * 2 * pi,
        r = rim(a) * R * 0.93;
      const x = px(r * cos(a)),
        y = py(r * sin(a));
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#f4efe0';
    c.font = 'italic bold 15px Georgia';
    c.fillText('I.M.', 150, 232);
  });
}

// The squashed blob: a painted face on top of a low, rounded wall of gum.
function blob() {
  if (shapes.duetGumFace) return;
  const n = 48,
    face = [],
    faceUV = [],
    wall = [];
  const p = (a, s, y) => [rim(a) * R * s * cos(a), y, rim(a) * R * s * sin(a)];
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * 2 * pi,
      a1 = ((k + 1) / n) * 2 * pi;
    const e0 = p(a0, 1, top),
      e1 = p(a1, 1, top);
    face.push(0, top, 0, ...e1, ...e0);
    faceUV.push(0.5, 0.5);
    for (const e of [e1, e0]) faceUV.push(px(e[0]) / 256, 1 - py(e[2]) / 256);
    // The edge rolls over and spreads a little where it was trodden flat.
    const f0 = p(a0, 1.09, top * 0.45),
      f1 = p(a1, 1.09, top * 0.45),
      g0 = p(a0, 1.14, 0),
      g1 = p(a1, 1.14, 0);
    wall.push(...e0, ...e1, ...f1, ...e0, ...f1, ...f0, ...f0, ...f1, ...g1, ...f0, ...g1, ...g0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(face, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(faceUV, 2));
  g.computeVertexNormals();
  shapes.duetGumFace = g;
  const s = new T.BufferGeometry();
  s.setAttribute('position', new T.Float32BufferAttribute(wall, 3));
  s.setAttribute('uv', new T.Float32BufferAttribute(new Array((wall.length / 3) * 2).fill(0.5), 2));
  s.computeVertexNormals();
  shapes.duetGumWall = s;
  shapes.duetGumDot ??= new T.CircleGeometry(0.5, 16);
}

export function gumPainting() {
  picture();
  blob();
  add('duetGumFace', at.x, 0, at.z, 1, 1, 1, 0xffffff, 'duetGumPainting', 0, at.yaw, 0, 'metal');
  add('duetGumWall', at.x, 0, at.z, 1, 1, 1, 0x3e3a37, 'white', 0, at.yaw, 0, 'lit');
  // The headlight, which flicks on twice when someone bends close.
  const lx = ((lamp[0] / 256 - 0.5) * 2 * R),
    lz = ((lamp[1] / 256 - 0.5) * 2 * R);
  const wx = at.x + lx * cos(at.yaw) + lz * sin(at.yaw),
    wz = at.z - lx * sin(at.yaw) + lz * cos(at.yaw);
  const state = { at: null, start: false, seen: false };
  const blink = 0.7; // clock seconds for both flicks
  const s = new T.Vector3(),
    o = new T.Vector3(),
    q = new T.Quaternion();
  const rig = animateParts(
    wx,
    top,
    wz,
    (m, time) => {
      if (state.start) {
        state.start = false;
        state.at = time;
      }
      const t = state.at === null ? 1 : min(1, (time - state.at) / blink);
      const on = state.at !== null && ((t > 0.05 && t < 0.3) || (t > 0.55 && t < 0.8));
      const k = on ? 1 : 1e-4;
      m.compose(o, q, s.set(k, k, k));
      if (t >= 1) {
        state.at = null;
        return true;
      }
      return false;
    },
    () => {
      add('duetGumDot', wx, top + 0.0002, wz, 0.0026, 0.0026, 1, 0xfff4c8, 'white', -pi / 2, 0, 0, 'label');
      add('duetGumDot', wx, top + 0.00025, wz, 0.0012, 0.0012, 1, 0xffffff, 'white', -pi / 2, 0, 0, 'label');
    },
    1,
  );
  touch(
    at.x,
    top,
    at.z,
    0.03,
    0.3,
    () => 'Look closer at the painted gum',
    (audio) => {
      state.start = true;
      rig.asleep = false;
      audio?.toy?.('marble', [
        [79, 0.5],
        [79, 0],
      ], 0.35);
      if (!state.seen) {
        state.seen = true;
        worked.listen?.('egg', {
          id: 'gum-cab',
          name: 'One light on',
          line: 'Found a painting of Sal’s cab waiting under one lit window, on a squashed bit of gum outside 46.',
        });
      }
    },
    () => state.at === null && !state.start,
  );
}
