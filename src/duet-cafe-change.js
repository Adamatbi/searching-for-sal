// Behind the espresso bar at Village Coffee, on the clerk's side, where the
// mop doesn't quite reach the foot of the counter. Somebody paid three
// dollars and a quarter for a drip at 16:52, the quarter of change missed
// the hand, and the receipt went the same way. The quarter lies by the
// base of the bar beside a dime and a penny that have been there longer,
// two beans from the grinder and a line of dust and hair along the kick.
//
// A visitor small enough to be back there can stand the quarter on its
// edge and spin it. It spins upright, starts to lean, and then does what a
// spun coin does on a hard floor: the lean drops, the wobble runs faster
// and faster with a rising whirr, and it stops all at once, flat, heads or
// tails. (A rolling disc loses energy quickest when it is nearly flat, so
// the rate of its wobble climbs without limit in the last moments; that is
// why the sound rises and cuts off.)
import * as T from 'three';
import { add, animateParts, ball, box, canvas, group, line, pi, plane, section, shapes } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';
import { cityRate } from './time.js';
import { variation } from './street-trees.js';

const { sin, cos, sqrt, min, max, PI } = Math;
const tau = 2 * PI;
const rnd = variation(48164);

shapes.duetCoin ??= new T.CylinderGeometry(0.5, 0.5, 1, 44, 1, true);
shapes.duetDisc ??= new T.CircleGeometry(0.5, 44);

let tone = '#fff';
function coinFace(name, metal, edge, paint) {
  canvas(name, 128, 128, (c, w, h) => {
    tone = metal[0];
    const g = c.createRadialGradient(54, 50, 8, 64, 64, 66);
    g.addColorStop(0, metal[0]);
    g.addColorStop(1, metal[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // The raised rim and the field inside it.
    c.strokeStyle = edge;
    c.lineWidth = 7;
    c.beginPath();
    c.arc(64, 64, 59, 0, tau);
    c.stroke();
    c.fillStyle = edge;
    c.strokeStyle = edge;
    paint(c);
  });
}
function around(c, text, r, from, to, size, below = false) {
  c.font = `bold ${size}px Arial`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const n = text.length;
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + 0.5)) / n;
    c.save();
    c.translate(64 + r * cos(a), 64 + r * sin(a));
    c.rotate(a + (below ? -pi / 2 : pi / 2));
    c.fillText(text[i], 0, 0);
    c.restore();
  }
}
// A head in profile, facing left: brow, nose, lips, chin, queue at the back.
function profile(c, s, dx = 0) {
  c.save();
  c.translate(64 + dx, 66);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(6, -38);
  c.bezierCurveTo(-16, -40, -24, -26, -22, -14);
  c.lineTo(-29, -4);
  c.lineTo(-22, -1);
  c.bezierCurveTo(-25, 5, -22, 9, -20, 11);
  c.bezierCurveTo(-22, 16, -17, 20, -12, 22);
  c.bezierCurveTo(-12, 30, -4, 34, 4, 32);
  c.lineTo(8, 44);
  c.lineTo(30, 44);
  c.bezierCurveTo(26, 30, 34, 20, 32, 6);
  c.bezierCurveTo(36, -2, 34, -12, 30, -18);
  c.bezierCurveTo(28, -32, 18, -38, 6, -38);
  // Struck in relief: a shadow on the low side, the metal itself on top.
  c.translate(1.6, 1.8);
  c.fill();
  c.translate(-1.6, -1.8);
  c.fillStyle = tone;
  c.fill();
  c.restore();
}
function faces() {
  const silver = ['#e7e9e8', '#9da3a6'],
    copper = ['#e0946a', '#8f4a2c'];
  coinFace('duetQuarterHeads', silver, '#7c8286', (c) => {
    around(c, 'LIBERTY', 46, -2.5, -0.65, 13);
    profile(c, 1);
    c.font = 'bold 9px Arial';
    c.fillText('IN GOD', 30, 74);
    c.fillText('WE TRUST', 32, 84);
    around(c, '2019', 47, 2.1, 1.05, 12, true);
  });
  coinFace('duetQuarterTails', silver, '#7c8286', (c) => {
    around(c, 'UNITED STATES OF AMERICA', 49, -2.75, -0.39, 10);
    around(c, 'QUARTER DOLLAR', 49, 2.6, 0.55, 10, true);
    // An eagle, wings spread, over a wreath.
    c.beginPath();
    c.moveTo(64, 38);
    c.lineTo(70, 50);
    c.bezierCurveTo(86, 40, 98, 46, 100, 58);
    c.bezierCurveTo(88, 56, 80, 60, 72, 66);
    c.lineTo(74, 86);
    c.lineTo(64, 80);
    c.lineTo(54, 86);
    c.lineTo(56, 66);
    c.bezierCurveTo(48, 60, 40, 56, 28, 58);
    c.bezierCurveTo(30, 46, 42, 40, 58, 50);
    c.closePath();
    c.fill();
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 70, 30, 0.6, pi - 0.6);
    c.stroke();
  });
  coinFace('duetDimeHeads', silver, '#7c8286', (c) => {
    around(c, 'LIBERTY', 47, -2.6, -0.6, 14);
    profile(c, 0.95, 4);
    c.font = 'bold 9px Arial';
    c.fillText('2023', 34, 92);
  });
  coinFace('duetPennyTails', copper, '#7a3a20', (c) => {
    around(c, 'UNITED STATES OF AMERICA', 49, -2.75, -0.39, 10);
    // The union shield, with ONE CENT across a scroll.
    c.beginPath();
    c.moveTo(40, 40);
    c.lineTo(88, 40);
    c.lineTo(88, 70);
    c.bezierCurveTo(88, 86, 74, 94, 64, 100);
    c.bezierCurveTo(54, 94, 40, 86, 40, 70);
    c.closePath();
    c.fill();
    c.fillStyle = '#d58a60';
    for (let k = 0; k < 6; k++) c.fillRect(44 + k * 7.5, 56, 3.4, 30);
    c.fillRect(42, 44, 44, 9);
    c.fillStyle = '#7a3a20';
    c.font = 'bold 11px Arial';
    c.textAlign = 'center';
    c.fillText('ONE CENT', 64, 50);
  });
}

// A coin lying at rest, centre on the floor. 'up' is the face that shows.
function coin(x, z, r, t, rim, up, down, turn, mode = 'alloy') {
  group(x, 0, z, turn, () => {
    add('duetCoin', 0, t / 2, 0, 2 * r, t, 2 * r, rim, 'white', 0, 0, 0, mode);
    add('duetDisc', 0, t + 0.00004, 0, 2 * r, 2 * r, 1, 0xffffff, up, -pi / 2, 0, 0, 'metal');
    add('duetDisc', 0, -0.00004, 0, 2 * r, 2 * r, 1, 0xffffff, down, pi / 2, 0, 0, 'metal');
  });
}

// ---- The receipt: a strip off the roll, curled from the heat of the bar.
function receipt() {
  canvas('duetReceipt', 96, 200, (c, w, h) => {
    c.fillStyle = '#f3f1ec';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#4b4a4f';
    c.textAlign = 'center';
    c.font = 'bold 10px monospace';
    c.fillText('VILLAGE COFFEE CO.', 48, 18);
    c.font = '9px monospace';
    c.fillText('48 HUDSON ST.', 48, 31);
    c.textAlign = 'left';
    const rows = [
      ['29 OCT 16:52', '#117'],
      ['', ''],
      ['DRIP 12 OZ', '3.00'],
      ['', ''],
      ['CASH', '3.25'],
      ['CHANGE', '.25'],
    ];
    rows.forEach(([a, b], i) => {
      c.fillText(a, 8, 56 + i * 13);
      c.textAlign = 'right';
      c.fillText(b, 88, 56 + i * 13);
      c.textAlign = 'left';
    });
    c.textAlign = 'center';
    c.fillText('Thank you!', 48, 150);
    // The tear along the top of the next one.
    c.fillStyle = '#d9d5cc';
    for (let x = 0; x < w; x += 6) c.fillRect(x, h - 3, 3, 3);
  });
  // Panels round a curl: flat at the printed end, rolling up toward the
  // torn end, as thermal paper does. The strip runs along local z.
  const L = 0.118,
    W = 0.057,
    n = 8;
  group(-3.2, 0, -4.86, 2.0, () => {
    let z = 0,
      y = 0.0004,
      a = 0;
    for (let i = 0; i < n; i++) {
      const s = L / n;
      const bend = i < 3 ? 0.03 : 0.34 + 0.06 * i;
      const th = a + bend / 2;
      const name = 'duetReceipt' + i;
      if (!shapes[name]) {
        // Each panel shows its own slice of the canvas, header first.
        const g = new T.PlaneGeometry(1, 1);
        const uv = g.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + uv.getY(k)) / n);
        shapes[name] = g;
      }
      add(name, 0, y + (s / 2) * sin(th), z + (s / 2) * cos(th), W, s * 1.03, 1, 0xffffff, 'duetReceipt', th - pi / 2, pi, 0, 'label');
      z += s * cos(th);
      y += s * sin(th);
      a += bend;
    }
  });
}

// ---- The quarter that spins.
const R = 0.01213,
  H = 0.00175;
function spinner(x, z) {
  const state = { at: null, side: 1, table: null, rest: rnd(0, tau), up: 1, from: 1, base: 0 };
  const q = new T.Quaternion(),
    a = new T.Quaternion(),
    b = new T.Quaternion(),
    c = new T.Quaternion(),
    Y = new T.Vector3(0, 1, 0),
    Z = new T.Vector3(0, 0, 1),
    p = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    sink = new T.Matrix4().makeTranslation(0, -H / 2, 0),
    m4 = new T.Matrix4();
  // The motion as a function of time since the flick, worked out once.
  const step = 1 / 120,
    rise = 0.3,
    upright = 2.4,
    end = 6.6;
  function plan() {
    const lean0 = (pi / 2) * 0.86;
    const rows = [];
    let phi = rnd(0, tau),
      roll = 0;
    const ticks = [];
    let next = 0;
    for (let s = 0; s <= end + step; s += step) {
      let lean, rate;
      if (s < rise) {
        lean = (pi / 2) * (s / rise);
        rate = 26 * (s / rise);
      } else if (s < upright) {
        const u = (s - rise) / (upright - rise);
        lean = pi / 2 - (pi / 2 - lean0) * u * u;
        rate = 26 - 11 * u;
      } else {
        // Lean (from flat) falls as the cube root of the time left, and
        // the wobble speeds up as one over the square root of the lean.
        const left = max(0, (end - s) / (end - upright));
        lean = lean0 * Math.cbrt(left);
        rate = min(190, 15 * sqrt(sin(lean0) / max(1e-4, sin(lean))));
      }
      phi += rate * step;
      roll += rate * (1 - sin(lean)) * 0.08 * step;
      rows.push([lean, phi, roll]);
      // One knock of the rim per turn once it is down to rolling.
      if (s > upright && phi >= next) {
        ticks.push(s);
        next = phi + tau;
      } else if (s <= upright) next = phi + tau;
    }
    return { rows, ticks };
  }
  function pose(m, time) {
    if (state.at === null || time < state.at) {
      state.at = null;
      // At rest: flat on the floor, the face that landed up.
      a.setFromAxisAngle(Y, state.rest);
      b.setFromAxisAngle(Z, state.up > 0 ? 0 : -pi);
      q.copy(a).multiply(b);
      m.compose(p.set(0, state.up > 0 ? 0 : H, 0), q, one);
      return true;
    }
    const s = time - state.at;
    const { rows } = state.table;
    const i = min(rows.length - 1, Math.floor(s / step));
    const [lean, phi, roll] = rows[i];
    if (s >= end) {
      // Down. Carry the way it lies into the resting pose.
      state.at = null;
      state.up = state.side;
      state.rest = state.base + (state.side > 0 ? -roll : -2 * phi + roll);
      return pose(m, time);
    }
    // Tilt the face toward the side it rises from or falls to, then turn
    // the whole coin about the vertical by the wobble; the face itself
    // turns only a little as the rim rolls.
    const towards = s < upright ? state.from : state.side;
    const tilt = towards > 0 ? -lean : lean - pi;
    const inner = (1 - sin(lean)) * phi;
    a.setFromAxisAngle(Y, state.base - phi);
    b.setFromAxisAngle(Z, tilt);
    c.setFromAxisAngle(Y, inner - roll);
    q.copy(a).multiply(b).multiply(c);
    // The centre stands as high as the lowest point of the rim allows.
    const lift = R * sin(lean) + (H / 2) * Math.abs(cos(lean));
    const wobble = s < upright ? 1 : 0;
    m.compose(p.set(0.0025 * sin(s * 1.7) * wobble, lift, 0.0018 * sin(s * 1.1) * wobble), q, one);
    m.multiply(sink);
    return false;
  }
  const rig = animateParts(x, 0, z, pose, () => coin(x, z, R, H, 0xc5c9cb, 'duetQuarterHeads', 'duetQuarterTails', 0), 3);
  const spin = (audio) => {
    state.table ??= plan();
    state.side = rnd() < 0.5 ? 1 : -1;
    // Start from the way it lies now, so the flick has no jump.
    const phi0 = state.table.rows[0][1];
    state.from = state.up;
    state.base = state.up > 0 ? state.rest : state.rest + 2 * phi0;
    state.at = null;
    rig.asleep = false;
    state.start = true;
    // The rim's knocks, timed to the street clock at this size.
    const rate = cityRate(lens.height);
    const notes = [];
    let last = 0;
    for (const t of state.table.ticks) {
      notes.push([100 + (t > end - 0.6 ? 3 : 0), (t - last) / rate]);
      last = t;
    }
    audio?.toy?.('marble', notes, 1);
    worked.listen?.('egg', {
      id: 'cafe-quarter',
      name: 'Behind the bar',
      line: 'Spun the quarter on the floor behind the espresso bar at Village Coffee.',
    });
  };
  // The pose cannot see the clock until the next frame: start it there.
  const begin = (m, time) => {
    if (state.start) {
      state.start = false;
      state.at = time;
    }
    return pose(m, time);
  };
  rig.pose = begin;
  touch(x, R, z, 0.03, 0.3, 'Spin the quarter', spin, () => state.at === null && !state.start);
}

function dust() {
  // Along the foot of the bar: grey fluff, a long hair, a coffee bean or two.
  const r = variation(5122);
  for (let i = 0; i < 26; i++) {
    const z = -4.25 - i * 0.032 - r(0, 0.02),
      s = r(0.002, 0.0055);
    ball(-2.947 - r(0, 0.006), s * 0.3, z, s * 1.6, s * 0.7, s * 1.2, 0x8f8b86, 'white', 'velvet');
  }
  const hair = [];
  for (let i = 0; i <= 10; i++) hair.push([-2.962 - 0.008 * sin(i * 0.9), 0.0004, -4.46 - i * 0.016 + 0.004 * cos(i * 1.4)]);
  for (let i = 0; i < 10; i++) line(...hair[i], ...hair[i + 1], 0.00016, 0x2b211c, 'rod');
  for (const [x, z, ry] of [
    [-3.02, -4.97, 0.7],
    [-3.29, -4.43, 2.2],
  ]) {
    group(x, 0.0035, z, ry, () => {
      add('pebble', 0, 0, 0, 0.0115, 0.0068, 0.0084, 0x3b2416, 'white', 0, 0, 0, 'lit');
      box(0, 0.0032, 0, 0.009, 0.0006, 0.0009, 0x1d120b);
    });
  }
}

export function cafeChange() {
  faces();
  // Village Coffee, 48 Hudson: the shop's own frame, as block.js builds it.
  group(-4, 0, -8, pi / 2, () =>
    section(1, true, 'shop', () => {
      spinner(-3.065, -4.36);
      coin(-3.226, -4.555, 0.00896, 0.00135, 0xc8cbcc, 'duetDimeHeads', 'duetDimeHeads', 1.1);
      coin(-3.043, -4.705, 0.009525, 0.00152, 0xb46a43, 'duetPennyTails', 'duetPennyTails', 2.5);
      receipt();
      dust();
    }),
  );
}
