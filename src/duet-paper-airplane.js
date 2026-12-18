// Robin Park's airmail. Robin, on the third floor of 45, writes letters to
// people for the pleasure of getting answers, and rules the lines first.
// From Grandma's window on the fourth floor the washing line runs straight
// across Hudson Street to the fire escape at 44, which makes a fine flight
// path. This one landed short of the window and lies tipped on the grating
// of the top balcony: a dart folded from a ruled sheet, with red and blue
// airmail stripes drawn along its edges and the address on the wing.
// A small visitor on the balcony can unfold it and read the letter inside,
// and fold it back up again for whoever comes next.
import * as T from 'three';
import { add, canvas, shapes, animateParts, pi } from './render.js';
import { hand, write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';

const { min, sqrt } = Math;

// Where it lies: on the grating of the top balcony at 44, well clear of the
// pulley clamp and the ladder at the north end.
const at = { x: -2.93, y: 10.694, z: 12.38, yaw: 0.62 };

// The folded dart in its own frame: nose at the origin, spine along +x,
// keel hanging below it, wings rising a little to either side.
const L = 0.245, // nose to tail
  S = 0.085, // half span at the tail
  D = 0.014, // how far the wing tips rise above the spine
  K = 0.034; // depth of the keel at the tail

// The letter sheet: 8.5 by 11 inches.
const W = 0.216,
  H = 0.279;

const red = '#c8352f',
  blue = '#2c4f9e',
  paper = '#f6f2e8',
  rule = '#a9bfd6';

// The outside of the sheet, as it shows on the folded dart. u runs from nose
// (left) to tail (right) and the spine is the horizontal middle; the wings
// are the wedge that opens to the right.
function outside() {
  canvas('duetAirmailOut', 512, 512, (c, w, h) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    const tip = 0.45 * h; // the tips sit at v = 0.05 and 0.95
    // Airmail stripes along both leading edges and the trailing edge.
    const stripe = (x0, y0, x1, y1, inward) => {
      const len = Math.hypot(x1 - x0, y1 - y0),
        ux = (x1 - x0) / len,
        uy = (y1 - y0) / len,
        nx = -uy * inward,
        ny = ux * inward;
      for (let s = 0, k = 0; s < len; s += 15, k++) {
        c.fillStyle = k % 2 ? blue : red;
        c.beginPath();
        c.moveTo(x0 + ux * s, y0 + uy * s);
        c.lineTo(x0 + ux * (s + 9), y0 + uy * (s + 9));
        c.lineTo(x0 + ux * (s + 15) + nx * 13, y0 + uy * (s + 15) + ny * 13);
        c.lineTo(x0 + ux * (s + 6) + nx * 13, y0 + uy * (s + 6) + ny * 13);
        c.fill();
      }
    };
    stripe(6, h / 2 - 2, w - 4, h / 2 - tip, 1);
    stripe(6, h / 2 + 2, w - 4, h / 2 + tip, -1);
    // Felt pen, letters along the wing as they would sit on a folded sheet.
    c.fillStyle = blue;
    c.font = hand('robin', 40);
    c.textBaseline = 'middle';
    c.fillText('AIR MAIL', 300, h / 2 - 62);
    c.font = hand('robin', 22);
    c.fillStyle = '#2b2b33';
    c.fillText('To: Somebody on the', 262, h / 2 + 46);
    c.fillText('fire escape, No. 44', 270, h / 2 + 74);
    c.fillText('From: R. Park, No. 45', 286, h / 2 + 106);
    // A stamp drawn with felt pens in the corner of the wing.
    c.save();
    c.translate(452, h / 2 - 116);
    c.rotate(0.06);
    c.strokeStyle = red;
    c.lineWidth = 2.5;
    c.setLineDash([4, 3]);
    c.strokeRect(-24, -30, 48, 60);
    c.setLineDash([]);
    c.fillStyle = '#e9c34a';
    c.beginPath();
    c.arc(0, -4, 12, 0, 2 * pi);
    c.fill();
    c.fillStyle = blue;
    c.font = hand('robin', 15);
    c.textAlign = 'center';
    c.fillText('2¢', 0, 20);
    c.restore();
    // A smudge where it hit the grating nose first.
    c.fillStyle = '#5a5248';
    c.globalAlpha = 0.18;
    c.beginPath();
    c.ellipse(16, h / 2, 14, 9, 0, 0, 2 * pi);
    c.fill();
    c.globalAlpha = 1;
  });
}

// The inside of the sheet: the letter, on lines ruled in pencil first, and
// the creases the folding left.
function inside() {
  const paint = (half) => (c, w, h) => {
    c.save();
    c.translate(-half * w, 0);
    const full = 2 * w;
    c.fillStyle = paper;
    c.fillRect(0, 0, full, h);
    // Ruled lines, a little uneven, the way Robin rules them.
    c.strokeStyle = rule;
    c.lineWidth = 1.6;
    for (let y = 104, k = 0; y < h - 30; y += 38, k++) {
      c.beginPath();
      c.moveTo(34, y + (k % 3) * 0.8);
      c.lineTo(full - 30, y - (k % 2) * 1.4);
      c.stroke();
    }
    write(
      c,
      'Dear Somebody on the fire escape,|If you are reading this my plane made it across. It went from my Grandma’s window on the clothesline side. Could you please tell me what you can see from up there? Can you see the river? Can you see our roofs? They are the red ones.|Yours truly,|Robin Park|45 Hudson, 3rd floor',
      48,
      98,
      { who: 'robin', px: 26, width: full - 92, leading: 38, color: '#24324f' },
    );
    // The creases of a dart: down the middle, and the two folds from the top
    // corners in to the centre line, twice.
    c.strokeStyle = 'rgba(60,55,45,0.22)';
    c.lineWidth = 2;
    const crease = (x0, y0, x1, y1) => {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    };
    crease(full / 2, 0, full / 2, h);
    crease(0, 0, full / 2, full / 2);
    crease(full, 0, full / 2, full / 2);
    crease(0, full * 0.28, full / 2, full * 0.95);
    crease(full, full * 0.28, full / 2, full * 0.95);
    c.restore();
  };
  canvas('duetRobinLetterL', 256, 662, paint(0));
  canvas('duetRobinLetterR', 256, 662, paint(1));
}

// The dart as one sheet of triangles, each with its place on the outside
// drawing. Every face is doubled a hair below with plain paper, so the
// lettering shows only on top.
function dart() {
  if (shapes.duetDart) return;
  const pos = [],
    uv = [];
  const tri = (a, b, c, ua, ub, uc) => {
    pos.push(...a, ...b, ...c);
    uv.push(...ua, ...ub, ...uc);
  };
  const nose = [0, 0, 0],
    root = [L, 0, 0],
    left = [L, D, -S],
    right = [L, D, S],
    keelL = [L, -K, -0.0012],
    keelR = [L, -K, 0.0012];
  const plain = [
    [0.02, 0.02],
    [0.2, 0.02],
    [0.2, 0.06],
  ];
  // Wing tops (letters show) and their undersides (plain), nudged apart.
  const below = (p, n) => p.map((v, i) => v - n[i] * 0.0007);
  const nl = new T.Vector3(...root).cross(new T.Vector3(...left)).normalize().toArray();
  const nr = new T.Vector3(...right).cross(new T.Vector3(...root)).normalize().toArray();
  tri(nose, root, left, [0, 0.5], [1, 0.5], [1, 0.95]);
  tri(below(nose, nl), below(root, nl), below(left, nl), ...plain);
  tri(nose, right, root, [0, 0.5], [1, 0.05], [1, 0.5]);
  tri(below(nose, nr), below(right, nr), below(root, nr), ...plain);
  // The keel: two layers of the folded sheet.
  tri(nose, keelL, root, ...plain);
  tri(nose, root, keelR, ...plain);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  shapes.duetDart = g;
}

// How the dart comes to rest: tipped onto one wing, touching the grating at
// the nose, the foot of the keel and the left wing tip.
function resting() {
  const n = new T.Vector3(),
    a = new T.Vector3(L, -K, 0),
    b = new T.Vector3(L, D, -S);
  n.crossVectors(a, b).normalize();
  if (n.y < 0) n.negate();
  // Make sure the right wing tip and the spine are above that plane.
  const q = new T.Quaternion().setFromUnitVectors(n, new T.Vector3(0, 1, 0));
  return q;
}

export function paperAirplane() {
  outside();
  inside();
  dart();
  const state = { open: false, from: 0, at: null, start: false, found: false };
  const settle = resting(),
    tilt = new T.Euler().setFromQuaternion(settle, 'YXZ');
  const turn = 0.5; // clock seconds to open or fold
  const ease = (s) => s * s * (3 - 2 * s);
  const progress = (time) => {
    if (state.start) {
      state.start = false;
      state.at = time;
    }
    const goal = state.open ? 1 : 0;
    let s = state.at === null ? 1 : min(1, (time - state.at) / turn);
    if (time < (state.at ?? 0)) s = 1;
    return [state.from + (goal - state.from) * ease(s), s >= 1];
  };
  const p = new T.Vector3(),
    q = new T.Quaternion(),
    sc = new T.Vector3();
  let done = [false, false];
  const settled = (i, end) => {
    done[i] = end;
    if (done[0] && done[1] && state.at !== null) {
      state.at = null;
      state.from = state.open ? 1 : 0;
    }
    return end && state.at === null;
  };
  // The dart shrinks into its own middle as the sheet opens out of it.
  const dartRig = animateParts(
    at.x,
    at.y,
    at.z,
    (m, time) => {
      const [k, end] = progress(time);
      const s = 1 - k;
      p.set(0, 0, 0);
      q.identity();
      sc.set(s + 1e-4, s + 1e-4, s + 1e-4);
      m.compose(p, q, sc);
      return settled(0, end);
    },
    () => {
      // Centre the dart over its pivot so it folds away into its middle.
      const c = new T.Vector3(L * 0.55, 0, 0).applyEuler(tilt);
      const lift = 0.0012;
      const y = at.yaw;
      const cx = c.x * Math.cos(y) + c.z * Math.sin(y),
        cz = -c.x * Math.sin(y) + c.z * Math.cos(y);
      const e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y).multiply(settle),
        'YXZ',
      );
      add('duetDart', at.x - cx, at.y + lift, at.z - cz, 1, 1, 1, 0xffffff, 'duetAirmailOut', e.x, e.y, e.z, 'lit');
    },
    1,
  );
  // The open sheet: two halves meeting in a shallow valley at the centre
  // crease, letter side up.
  const sheetRig = animateParts(
    at.x,
    at.y,
    at.z,
    (m, time) => {
      const [k, end] = progress(time);
      p.set(0, 0, 0);
      q.identity();
      sc.set(0.15 + 0.85 * k, 0.15 + 0.85 * k, 0.25 + 0.75 * k);
      if (k < 1e-3) sc.set(1e-4, 1e-4, 1e-4);
      m.compose(p, q, sc);
      return settled(1, end);
    },
    () => {
      const y = at.yaw + pi / 2,
        valley = 0.07,
        rise = (W / 4) * Math.sin(valley);
      const yawQ = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y),
        lay = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -pi / 2);
      for (const side of [-1, 1]) {
        const off = side * (W / 4) * Math.cos(valley),
          fold = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -side * valley),
          e = new T.Euler().setFromQuaternion(yawQ.clone().multiply(lay).multiply(fold), 'YXZ');
        add(
          'plane',
          at.x + off * Math.cos(y),
          at.y + 0.0012 + rise,
          at.z - off * Math.sin(y),
          W / 2,
          H,
          1,
          0xffffff,
          side < 0 ? 'duetRobinLetterL' : 'duetRobinLetterR',
          e.x,
          e.y,
          e.z,
          'label',
        );
      }
    },
    1,
  );
  touch(
    at.x,
    at.y + 0.02,
    at.z,
    0.12,
    0.4,
    () => (state.open ? 'Fold the letter back into a plane' : 'Unfold the paper airplane'),
    (audio) => {
      state.from = state.open ? 1 : 0;
      state.open = !state.open;
      state.start = true;
      done = [false, false];
      dartRig.asleep = false;
      sheetRig.asleep = false;
      audio?.toy?.('marble', [
        [84, 0.12],
        [88, 0.12],
        [91, 0],
      ], 1);
      if (state.open && !state.found) {
        state.found = true;
        worked.listen?.('egg', {
          id: 'robin-airmail',
          name: 'Air mail',
          line: 'Unfolded Robin Park’s paper airplane on the fire escape at 44 and read the letter inside.',
        });
      }
    },
    () => state.at === null && !state.start,
  );
}
