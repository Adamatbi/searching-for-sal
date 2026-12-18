// The working parts of a kitchen, a bathroom and a room, built once and
// used by every flat: see flats.js, suites.js and plumbing.js for where
// each is stood. What is found inside comes from larder.js.
import { add, ball, box, group, line, pi, plane, pole, ring, solid } from '../render.js';
import {
  appear,
  brass,
  capture,
  carcass,
  chance,
  dark,
  drawer,
  enamel,
  half,
  leaf,
  once,
  press,
  spot,
  steel,
  tint,
  tintPart,
} from './handy.js';
import { cupboardStock, drawerStock, fillers, larder, stand } from './larder.js';
import { mover, swing } from '../works.js';

// ---- Cold ------------------------------------------------------------------
// A refrigerator standing on (x, 0, z), 'w' wide and 'd' deep, its doors
// hung on the 'side' edge and shutting against the plane z + d/2.
//   doors   [[y, h], [y, h]]: the cold door, then the freezer door
//   face    (k, front) draws door k shut on the plane 'front'
export function icebox(key, x, z, w, d, side, c, doors, face, angle = 1.9, seed = 1) {
  const front = z + d / 2,
    [[y0, h0], [y1, h1]] = doors,
    stock = larder(key),
    t = 0.02,
    iw = w - 2 * t - 0.012,
    low = y0 - h0 / 2,
    top = y1 + h1 / 2,
    mid = (y0 + h0 / 2 + y1 - h1 / 2) / 2,
    all = (low + top) / 2,
    back = z - d / 2 + t + 0.006,
    deep = front - back - 0.125,
    zs = back + deep / 2;
  for (const a of [-1, 1]) {
    box(x + (a * (w - t)) / 2, all, z, t, top - low, d, c);
    box(x + a * (w / 2 - t - 0.003), all, z, 0.006, top - low - 2 * t, d - 0.01, enamel);
  }
  box(x, top - t / 2, z, w - 2 * t, t, d, c);
  box(x, low + t / 2, z, w - 2 * t, t, d, enamel);
  box(x, all, back - 0.003, w - 2 * t, top - low, 0.006, enamel);
  box(x, mid, z, w - 2 * t, 0.036, d - 0.004, enamel);
  // A bin for greens, three shelves over it, and a shelf of ice above.
  const floor = low + t,
    bin = 0.2,
    head = mid - 0.018,
    rise = (head - floor - bin - 0.03) / 3;
  box(x, floor + 0.05, back + deep - 0.004, iw, 0.1, 0.008, 0xdfe6e4, 'white', 0, 0, 0, 'dew');
  for (const a of [-1, 1]) box(x + a * (iw / 2 - 0.004), floor + 0.05, zs, 0.008, 0.1, deep, 0xdfe6e4, 'white', 0, 0, 0, 'dew');
  group(x, floor, zs, 0, () => stand(stock.crisp, iw - 0.03, deep - 0.03, seed + 7));
  for (let k = 0; k < 3; k++) {
    const y = floor + bin + 0.03 + rise * k;
    box(x, y - 0.005, zs, iw, 0.01, deep, 0xcfd6d4, 'white', 0, 0, 0, 'metal');
    group(x, y, zs, 0, () => stand(stock.cold[2 - k] ?? [], iw - 0.02, deep, seed + k, 0, fillers.cold));
  }
  group(x, mid + 0.018, zs, 0, () => stand(stock.ice[0], iw - 0.02, deep, seed + 5));
  const bulb = capture(() => ball(x, head - 0.045, back + 0.03, 0.045, 0.04, 0.045, 0xfff1cf, 'white', 'glow'));
  once(() => bulb.forEach((part) => tintPart(part, 0.16)));
  const at = spot(x, y0, front);
  // The cold door carries two racks; the freezer door only its liner.
  doors.forEach(([y, h], k) =>
    leaf(
      x,
      y,
      front,
      w,
      side,
      {
        title: k ? ['Open the freezer', 'Close the freezer'] : ['Open the fridge', 'Close the fridge'],
        sound: 'fridge',
        kind: 'fridge',
        time: 0.5,
        then: (open, audio) => {
          if (k) return;
          bulb.forEach((part) => tintPart(part, open ? 1 : 0.16));
          audio.fixture('hum', open, at);
        },
      },
      () => {
        face(k, front);
        box(x, y, front - 0.014, iw - 0.01, h - 0.07, 0.028, enamel);
        if (k) return;
        for (let j = 0; j < 2; j++) {
          const ry = y + h * (0.16 - 0.36 * j);
          box(x, ry - 0.006, front - 0.07, iw - 0.03, 0.012, 0.09, enamel);
          line(x - iw / 2 + 0.02, ry + 0.055, front - 0.112, x + iw / 2 - 0.02, ry + 0.055, front - 0.112, 0.004, steel);
          group(x, ry, front - 0.07, 0, () => stand(stock.door[j] ?? [], iw - 0.05, 0.085, seed + 11 + j, 0, fillers.door));
        }
      },
      angle,
    ),
  );
}

// ---- Cupboards under and over a worktop ---------------------------------------
// A base unit: the carcass at (x, y, z) keeps the solid the room already
// had, and its face, from 'low' to 'high' on the plane 'front', is divided
// as 'plan' says:
//   'door'      one door on shelves of pots
//   'sink'      one door on the trap, a bucket and what cleans
//   'drawers'   three drawers: cutlery, odds and ends, cloths
//   'mixed'     a drawer of odds and ends over a door
// 'pull(x, y, z)' draws a handle on a front whose face is at z.
export function baseUnit(key, plan, x, y, z, w, h, d, c, map, front, low, high, fw, fc, side, pull, seed = 1) {
  carcass(x, y, z, w, h, d, c, map, plan === 'drawers' ? [] : plan === 'sink' ? [] : [h * 0.5]);
  const t = 0.022,
    gap = 0.012,
    iw = w - 0.04,
    id = d - 0.03,
    floor = y - h / 2 + 0.018;
  const door = (lo, hi, what) => {
    const cy = (lo + hi) / 2;
    leaf(x, cy, front, fw, side, { title: ['Open the cupboard', 'Close the cupboard'] }, () => {
      box(x, cy, front + t / 2, fw, hi - lo, t, fc, map);
      pull(x - side * (fw / 2 - 0.05), Math.min(hi - 0.06, cy + 0.2), front + t, true, { x, y: cy, fw, h: hi - lo, z: front + t });
    });
    group(x, floor, z, 0, () => cupboardStock(key, what, 0, iw, id, seed));
    if (what !== 'sink') group(x, y + 0.007, z - 0.01, 0, () => cupboardStock(key, what, 1, iw, id - 0.02, seed + 3));
  };
  const pulled = (lo, hi, what, k) =>
    drawer(
      x,
      (lo + hi) / 2,
      front,
      fw,
      hi - lo,
      d - 0.06,
      fc,
      map,
      { kind: 'drawer', title: ['Open the drawer', 'Close the drawer'] },
      (w, d, h) => drawerStock(key, what, w, d, h, seed + k),
      (px, py, pz) => pull(px, py, pz, false, { x, y: (lo + hi) / 2, fw, h: hi - lo, z: pz }),
    );
  if (plan === 'sink') {
    // The trap under the bowl, and the two supplies with their stops.
    const top = y + h / 2,
      tz = z - d / 2 + 0.16;
    pole(x, top - 0.09, tz, 0.019, 0.18, steel, 'white', 'metal');
    ring(x + 0.05, top - 0.19, tz, 0.05, 0.018, steel, 0, 0, 'metal');
    line(x + 0.1, top - 0.19, tz, x + 0.1, top - 0.12, z - d / 2 + 0.02, 0.019, steel, 'pole', 'white', 'metal');
    for (const a of [-1, 1]) {
      line(x + a * (w / 2 - 0.08), top - 0.04, z - d / 2 + 0.03, x + a * (w / 2 - 0.08), y - h / 2 + 0.25, z - d / 2 + 0.03, 0.007, 0xb87333);
      ball(x + a * (w / 2 - 0.08), y - h / 2 + 0.27, z - d / 2 + 0.05, 0.03, 0.03, 0.04, a < 0 ? 0xb3261c : 0x2f5d8c);
    }
  }
  if (plan === 'door' || plan === 'sink') door(low, high, plan === 'sink' ? 'sink' : 'pots');
  else if (plan === 'mixed') {
    pulled(high - 0.15, high, 'cutlery', 1);
    door(low, high - 0.15 - gap, 'pots');
  } else {
    const a = 0.15,
      b = (high - low - a - 2 * gap) / 2;
    pulled(high - a, high, 'cutlery', 1);
    pulled(high - a - gap - b, high - a - gap, 'junk', 2);
    pulled(low, low + b, 'cloths', 3);
  }
}
// A wall cupboard: the box at (x, y, z) becomes five boards and two
// shelves, with a door on the plane 'front'. 'what' is dishes, glasses or
// dry goods.
export function wallUnit(key, what, x, y, z, w, h, d, c, map, front, fw, fh, fc, side, knob, seed = 1) {
  carcass(x, y, z, w, h, d, c, map, [h * 0.36, h * 0.68]);
  leaf(x, y, front, fw, side, { title: ['Open the cupboard', 'Close the cupboard'] }, () => {
    box(x, y, front + 0.016, fw, fh, 0.032, fc, map);
    knob(x - side * (fw / 2 - 0.05), y - fh / 2 + 0.07, front + 0.032);
  });
  [0.018, h * 0.36 + 0.007, h * 0.68 + 0.007].forEach((at, k) =>
    group(x, y - h / 2 + at, z, 0, () => cupboardStock(key, what, k, w - 0.05, d - 0.04, seed + k)),
  );
}

// ---- The range -------------------------------------------------------------------
// An oven door that falls open on a lit cavity, and knobs that light the
// rings. The carcass at (x, y, z) keeps its solid.
//   rings   [[x, z], ...] the burners, at height 'hob'; the first is the kettle's
//   knobs   [[x, y], ...] on the plane 'front', one for each ring that lights
//   door    (front) draws the door shut;  knob(x, y, z) draws one knob
//   kettle  (lit) => {} is told when the first ring is lit or put out
export function range(key, x, y, z, w, h, d, front, low, high, rings, hob, knobs, door, knob, kettle, seed = 1) {
  const cw = w - 0.11,
    cd = d - 0.1,
    ch = high - low - 0.08,
    cy = (low + high) / 2 - 0.01,
    black = 0x1d1b1a;
  // The cavity: black enamel, two runners, a rack, and what is in it.
  box(x, cy, z - cd / 2 - 0.01, cw, ch, 0.012, black, 'white', 0, 0, 0, 'porcelain');
  for (const a of [-1, 1]) {
    box(x + (a * cw) / 2, cy, z, 0.012, ch, cd, black, 'white', 0, 0, 0, 'porcelain');
    box(x, cy + (a * ch) / 2, z, cw, 0.012, cd, black, 'white', 0, 0, 0, 'porcelain');
    for (const f of [0.38, 0.7]) box(x + a * (cw / 2 - 0.012), cy - ch / 2 + ch * f, z, 0.012, 0.006, cd - 0.04, 0x4a4744);
  }
  const rack = cy - ch / 2 + ch * 0.38 + 0.008;
  for (let j = 0; j < 9; j++) line(x - cw / 2 + 0.03 + (j * (cw - 0.06)) / 8, rack, z - cd / 2 + 0.02, x - cw / 2 + 0.03 + (j * (cw - 0.06)) / 8, rack, z + cd / 2 - 0.03, 0.0022, steel);
  for (const a of [-1, 1]) line(x - cw / 2 + 0.02, rack, z + a * (cd / 2 - 0.03), x + cw / 2 - 0.02, rack, z + a * (cd / 2 - 0.03), 0.003, steel);
  group(x, rack + 0.004, z, 0, () => cupboardStock(key, 'oven', 0, cw - 0.06, cd - 0.08, seed));
  const bulb = capture(() => ball(x + cw / 2 - 0.05, cy + ch / 2 - 0.04, z - cd / 2 + 0.03, 0.04, 0.04, 0.04, 0xffd58a, 'white', 'glow'));
  once(() => bulb.forEach((part) => tintPart(part, 0.12)));
  swing(
    x,
    low,
    front,
    1.48,
    {
      axis: 'x',
      title: ['Open the oven', 'Shut the oven'],
      sound: 'metal',
      kind: 'oven',
      time: 0.55,
      range: 9,
      then: (open) => bulb.forEach((part) => tintPart(part, open ? 1 : 0.12)),
    },
    () => door(front),
  );
  // Gas: a ring of small blue flames for each knob.
  knobs.forEach(([kx, ky], i) => {
    const [rx, rz] = rings[i],
      at = spot(rx, hob, rz);
    let lit = false;
    const wake = appear(rx, hob, rz, () => lit, () => {
      for (let j = 0; j < 14; j++) {
        const a = (j / 14) * 2 * pi;
        add('cap', rx + 0.043 * Math.cos(a), hob + 0.012, rz + 0.043 * Math.sin(a), 0.011, 0.02, 0.011, j % 4 ? 0x3d6bff : 0x7fa8ff, 'white', 0, 0, 0, 'glow');
      }
    });
    swing(
      kx,
      ky,
      front,
      -1.2,
      {
        axis: 'z',
        title: ['Light the ring', 'Turn it off'],
        sound: 'key',
        kind: 'ring',
        time: 0.2,
        range: 9,
        reach: 1.5,
        then: (on, audio) => {
          lit = on;
          wake();
          if (on) audio.fixture('strike');
          audio.fixture('gas', on, at);
          if (!i) kettle?.(on, audio, at);
        },
      },
      () => knob(kx, ky, front),
    );
  });
}
// Steam over a kettle while its ring is lit. Returns what range() is to tell.
export function kettleSteam(x, y, z) {
  let boiling = false;
  const wake = appear(
    x,
    y,
    z,
    () => boiling,
    () => {
      for (let j = 0; j < 5; j++)
        ball(x + 0.012 * Math.sin(j * 2.1), y + 0.03 + j * 0.035, z + 0.01 * Math.cos(j * 1.7), 0.03 + j * 0.012, 0.035 + j * 0.008, 0.03 + j * 0.012, 0xe9eef0, 'white', 'glass');
    },
    2.6,
    true,
  );
  return (on, audio, at) => {
    boiling = on;
    wake();
    audio.fixture('kettle', on, at);
  };
}

// ---- Water ----------------------------------------------------------------------
// Taps and the water that falls from a spout at (sx, sy, sz) for 'fall'
// metres. 'handles' is a list of [x, y, z, build, title, turn, axis]: each
// is a part that turns when worked, and the water runs while any is open.
export function taps(sx, sy, sz, fall, handles, voice = 'tap', r = 0.0075) {
  let open = 0;
  const at = spot(sx, sy, sz);
  const wake = appear(
    sx,
    sy,
    sz,
    () => open > 0,
    () => {
      pole(sx, sy - fall / 2, sz, r, fall, 0xcfe3ea, 'white', 'dew');
      pole(sx, sy - fall + 0.002, sz, r * 4.5, 0.004, 0xdcecf0, 'white', 'dew');
    },
    0.12,
    true,
  );
  for (const [x, y, z, build, title = 'tap', turn = 1.5, axis = 'y'] of handles)
    swing(
      x,
      y,
      z,
      turn,
      {
        axis,
        title: ['Run the ' + title, 'Turn off the ' + title],
        sound: 'key',
        kind: 'tap',
        time: 0.22,
        range: 9,
        reach: 1.5,
        then: (on, audio) => {
          open += on ? 1 : -1;
          wake();
          audio.fixture(voice, open > 0, at);
        },
      },
      build,
    );
}

// ---- On the worktop -----------------------------------------------------------------
// A two-slice toaster: push the lever down and it gives the bread back.
export function toaster(x, y, z, yaw = 0, c = 0xc9ccce) {
  group(x, y, z, yaw, () => {
    add('appliance', 0, 0.085, 0, 0.26, 0.15, 0.15, c, 'white', 0, 0, 0, 'metal');
    box(0, 0.006, 0, 0.25, 0.012, 0.14, dark);
    for (const a of [-1, 1]) box(0, 0.161, a * 0.03, 0.17, 0.004, 0.026, dark);
    line(-0.135, 0.04, 0.03, -0.135, 0.04, 0.09, 0.0025, dark);
    let item;
    const down = (m, s) => m.makeTranslation(0, -0.055 * s, 0);
    item = mover(
      0,
      0,
      0,
      down,
      {
        title: ['Push the lever down', 'Lift the toast'],
        sound: 'none',
        kind: 'toaster',
        time: 0.12,
        range: 9,
        reach: 1.5,
        then: (on, audio) => {
          clearTimeout(item.timer);
          if (!on) return audio.fixture('pop');
          audio.fixture('toaster');
          item.timer = setTimeout(() => {
            item.state.goal = 0;
            item.motion.asleep = false;
            audio.fixture('pop');
          }, 4300);
        },
      },
      () => {
        box(0.137, 0.115, 0, 0.012, 0.014, 0.04, dark);
        for (const a of [-1, 1]) box(0, 0.125, a * 0.03, 0.12, 0.11, 0.014, a < 0 ? 0xc99a55 : 0xd2a662);
      },
    );
  });
}
// A table radio. 'voice' is what it gets: 'radio' music or 'talk'.
export function wireless(x, y, z, yaw = 0, c = 0x7b3b2a, voice = 'radio', pitch = 1) {
  group(x, y, z, yaw, () => {
    add('appliance', 0, 0.085, 0, 0.3, 0.17, 0.13, c);
    box(-0.05, 0.09, 0.066, 0.15, 0.1, 0.004, 0xc9b88f, 'pinetwill');
    box(0.09, 0.115, 0.066, 0.07, 0.035, 0.004, 0xf1e3b8);
    box(0.09 + 0.012, 0.115, 0.069, 0.002, 0.03, 0.002, 0xb3261c);
    const at = spot(0, 0.09, 0);
    const dial = capture(() => box(0.09, 0.115, 0.0685, 0.055, 0.028, 0.001, 0xffd27a, 'white', 0, 0, 0, 'glow'));
    once(() => dial.forEach((part) => tintPart(part, 0.25)));
    swing(
      0.09,
      0.055,
      0.066,
      -2.2,
      {
        axis: 'z',
        title: ['Switch on the radio', 'Switch it off'],
        sound: 'switch',
        kind: 'radio',
        time: 0.18,
        range: 9,
        reach: 1.6,
        hit: [0.03, 0.085, 0.07, 0.3, 0.17, 0.03],
        then: (on, audio) => {
          dial.forEach((part) => tintPart(part, on ? 1 : 0.25));
          audio.fixture(voice, on, at, pitch);
        },
      },
      () => {
        pole(0.09, 0.055, 0.073, 0.017, 0.014, 0xe9dcb8, 'white');
        box(0.09, 0.066, 0.081, 0.004, 0.012, 0.002, dark);
      },
    );
    pole(0.125, 0.055, 0.07, 0.011, 0.008, 0xe9dcb8);
  });
}
export { solid, tint, chance, plane, ring, brass, press };
