// What a hand goes to at Lenox Books, and what it finds. The ladder rolls
// on its rail, the want catalogue's drawers run out on their cards, three
// books come down off the shelf, the Hermes types, the globe spins, the
// till opens on no sale and the desk bell rings. Built in the shop frame
// (x across the front, z out to the street), from books() in interiors.js.
import * as T from 'three';
import { add, animateParts, ball, box, canvas, group, line, pi, plane, point, pole, ring, shapes, solid, wall } from '../render.js';
import { lightSwitch, mover, slide, worked } from '../works.js';
import { touch } from '../touch.js';
import { scope } from '../peephole.js';
import { brass, iron } from '../block.js';
import { slip, tag } from './sheet.js';
import { card, drawers, pulls } from './words.js';
import { directory, lendingBay, underCounter } from './small.js';
import { deskWork, stock } from './stock.js';

const oak = 0xc89a63,
  dark = 0x5a3a22,
  paper = 0xf3e6c8;
const books = (kind, open) => (audio) => audio.books?.(kind, open);
const tell = (id, name, line) => worked.listen?.('egg', { id, name, line });

// ---- The library ladder ------------------------------------------------
// It hangs from a brass rail along the fiction case and rolls on two
// rubber wheels. The solid goes with it.
export function ladder() {
  const x = -2.451,
    z = -3.792,
    run = 1.15,
    body = [x, 1.39, z, 0.776, 2.81, 0.743];
  for (const zz of [-7.0, -0.9]) line(-2.87, 2.84, zz, -2.78, 2.84, zz, 0.008, brass);
  line(-2.79, 2.84, -7.05, -2.79, 2.84, -0.85, 0.011, brass);
  slide(
    x,
    0,
    z,
    [0, 0, run],
    {
      title: ['Roll the ladder along', 'Roll the ladder back'],
      sound: 'none',
      kind: 'ladder',
      time: 1.7,
      reach: 1.8,
      hit: [x - 0.03, 1.3, z, 0.5, 1.6, 0.72],
      shut: body,
      ajar: [x, 1.39, z + run, 0.776, 2.81, 0.743],
      then: (open, audio) => audio.books?.('ladder', open),
    },
    // A build is drawn where it stands at rest, in the frame of the call.
    () => group(x, 0, z, 0, () => {
      for (const s of [-1, 1]) {
        box(-0.031, 1.42, s * 0.335, 0.079, 2.99, 0.065, oak, 'wood', 0, 0, 0.269);
        // The hook over the rail and the wheel at the foot.
        box(-0.425, 2.875, s * 0.335, 0.06, 0.03, 0.05, brass, 'white', 0, 0, 0.3, 'metal');
        add('round', 0.36, 0.035, s * 0.335, 0.07, 0.03, 0.07, 0x262422, 'white', pi / 2);
        add('round', 0.36, 0.035, s * 0.335, 0.026, 0.034, 0.026, brass, 'white', pi / 2, 0, 0, 'metal');
      }
      for (let k = 0; k < 9; k++) box(0.334 - k * 0.089, 0.131 + k * 0.321, 0, 0.139, 0.048, 0.66, oak, 'wood');
      // Worn pale where the shoes go.
      for (let k = 0; k < 5; k++) box(0.334 - k * 0.089, 0.1555 + k * 0.321, 0, 0.1, 0.002, 0.2, 0xe2c69a);
    }),
  );
}

// ---- The want catalogue -------------------------------------------------
// Twelve drawers of cards in an oak cabinet against the back wall, in the
// gap between the two back cases, clear of the post inlet.
function catalogue() {
  const cx = 0.6,
    cz = -7.7,
    d = 0.42,
    front = cz + d / 2;
  wall(cx, 0.66, cz, 0.84, 0.72, d, oak, 'wood');
  box(cx, 1.035, cz + 0.005, 0.88, 0.03, d + 0.03, dark, 'wood');
  for (const a of [-1, 1])
    for (const b of [-1, 1]) wall(cx + a * 0.38, 0.15, cz + b * 0.17, 0.05, 0.3, 0.05, dark, 'wood');
  box(cx, 0.31, cz, 0.84, 0.03, d, dark, 'wood');
  drawers.forEach(([, , , , , words], i) => {
    const col = i % 3,
      row = Math.floor(i / 3),
      x = cx + (col - 1) * 0.272,
      y = 0.93 - row * 0.165;
    slide(
      x,
      y,
      front,
      [0, 0, 0.32],
      {
        title: ['Open the drawer', 'Close the drawer'],
        sound: 'none',
        time: 0.42,
        reach: 1.5,
        hit: [x, y, front + 0.012, 0.25, 0.145, 0.03],
        then: (open, audio, notify) => {
          audio.books?.('card', open);
          if (open) notify(words, 7200);
        },
      },
      () => group(x, y, front, 0, () => {
        box(0, 0, 0.006, 0.254, 0.146, 0.016, 0xd2a66d, 'wood');
        // The drawer itself, hidden in the case until it runs out.
        box(0, -0.03, -0.2, 0.236, 0.08, 0.38, 0xb88b55, 'wood');
        for (const s of [-1, 1]) box(s * 0.114, 0.0, -0.2, 0.008, 0.12, 0.38, 0xb88b55, 'wood');
        // A brass frame for the tab, and a pull.
        box(0, 0.035, 0.0145, 0.12, 0.04, 0.002, brass, 'white', 0, 0, 0, 'metal');
        slip('lxTab' + i, 0, 0.035, 0.0158, 0.1, 0xf2e2bd);
        ring(0, -0.022, 0.024, 0.017, 0.0025, brass, 0, 0, 'metal');
        pole(0, -0.0055, 0.018, 0.004, 0.012, brass, 'white', 'metal');
        // The rod that holds the cards, and the cards on it.
        line(0, -0.04, -0.37, 0, -0.04, -0.01, 0.0025, brass);
        for (let k = 0; k < 26; k++) {
          const t = 0.0055 * k,
            tint = k % 7 === 3 ? 0xe9d39d : 0xf6ecd6;
          box(0, 0.002 + (k % 3) * 0.0012, -0.06 - t * 1.2, 0.2, 0.124, 0.0012, tint, 'white', 0, -0.08);
        }
        // The first card, leaning forward against the drawer front.
        group(0, 0.004, -0.035, 0, () => slip('lxCard' + i, 0, 0, 0.0008, 0.19, 0xfbf3df), 1, -0.16);
      }),
    );
  });
}

// ---- Three books that come down ------------------------------------------
// Called for every shelf of every case: the three with a book worth taking
// down are built here, the rest by the case.
const pullAt = {
  '3,2,3': 0,
  '5,2,3': 1,
  '6,3,4': 2,
};
function steady(seed) {
  let a = seed >>> 0;
  return (lo = 0, hi = 1) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
}
const cloth = [0x5c2a22, 0x2f4a3f, 0x223a52, 0x6e5a3a, 0x3a2f3d, 0x7a4a28, 0x41503a, 0x8a6a46];
export function lenoxShelf(n, j, k, end, h) {
  if (n === 6 && j === 0 && k === 0) return lendingBay(end, h), true;
  const which = pullAt[[n, j, k].join()];
  if (which === undefined) return false;
  const r = steady(n * 131 + j * 17 + k),
    at = end - 0.55,
    [, , tint, words] = pulls[which];
  let a = end - 1.005;
  while (a < end - 0.066) {
    const b = r(0.04, 0.09),
      dd = r(0.2, 0.27),
      l = r(0.25, 0.34);
    if (a + b > end) break;
    if (a + b > at - 0.03 && a < at + 0.03) {
      a = at + 0.031;
      continue;
    }
    box(a + b / 2, h + 0.032 + l / 2, -0.039 + dd / 2, b - 0.004, l, dd, cloth[Math.floor(r(0, 8))]);
    a += b;
  }
  const t = 0.052,
    l = 0.27,
    dd = 0.22;
  mover(
    at,
    h + 0.032,
    dd - 0.039,
    (m, s) => m.makeRotationX(0.3 * s).setPosition(0, 0, 0.09 * s),
    {
      title: ['Take the book down', 'Put it back'],
      sound: 'none',
      kind: 'book',
      time: 0.5,
      reach: 1.6,
      // In front of the case's solid, which would hide it.
      hit: [at, h + 0.032 + l / 2, 0.25, 0.06, l, 0.04],
      then: (open, audio, notify) => {
        audio.books?.('book', open);
        if (open) notify(words, 9000);
      },
    },
    () => group(at, h + 0.032, dd - 0.039, 0, () => {
      box(0, l / 2, -dd / 2, t, l, dd, tint);
      box(0, l / 2, -dd / 2 + 0.003, t - 0.006, l - 0.012, dd, 0xefe3c6);
      for (const y of [0.03, l - 0.03]) box(0, y, 0.0015, t + 0.001, 0.006, 0.002, 0xb08a3c);
      tag('lxSpine' + which, 0, l * 0.55, 0.0012, l * 0.62, 0, 0, pi / 2);
    }),
  );
  return true;
}

// ---- The Hermes on the desk -----------------------------------------------
// Gita's card for the small-press table, half typed. Each key moves the
// carriage one letter; at the end of a line the bell, and back.
function typewriter() {
  const state = { i: 74, x: 0, goal: 0, last: 0, motion: null };
  const step = 0.0026,
    width = 34;
  group(0.18, 0.85, -0.28, pi, () => {
    box(0, 0.035, 0, 0.3, 0.07, 0.25, 0x8db3a2);
    box(0, 0.075, 0.05, 0.28, 0.03, 0.13, 0x9bc0ae, 'white', 0, -0.25);
    for (let row = 0; row < 4; row++)
      for (let k = 0; k < 11 - (row === 3 ? 4 : 0); k++)
        pole((k - 5 + row * 0.3) * 0.022, 0.078 + row * 0.011, -0.085 + row * 0.022, 0.0075, 0.006, 0x1c1c1c);
    box(0, 0.066, -0.115, 0.12, 0.008, 0.02, 0x1c1c1c);
    // The type basket and the ribbon.
    box(0, 0.088, 0.045, 0.11, 0.01, 0.03, 0x2a2a2a);
    for (const s of [-1, 1]) pole(s * 0.075, 0.093, 0.06, 0.022, 0.008, 0x342a28);
    state.motion = animateParts(
      0,
      0,
      0,
      (m) => {
        const t = performance.now() / 1000,
          dt = Math.min(0.05, Math.max(0, t - state.last));
        state.last = t;
        const gap = state.goal - state.x;
        state.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * (gap > 0 ? 0.6 : 0.05));
        m.makeTranslation(-state.x, 0, 0);
        return state.x === state.goal;
      },
      () => {
        // Carriage: platen, knobs, the return lever and the card.
        line(-0.18, 0.115, 0.09, 0.18, 0.115, 0.09, 0.018, 0x161616);
        for (const s of [-1, 1]) {
          add('round', s * 0.185, 0.115, 0.09, 0.03, 0.022, 0.03, 0x161616, 'white', 0, 0, pi / 2);
        }
        line(-0.19, 0.12, 0.08, -0.23, 0.15, 0.04, 0.003, 0xc8c8c8);
        group(0.04, 0.17, 0.085, 0, () => slip('lxTyped', 0, 0, 0, 0.125, 0xfbf3df, pi), 1, -0.12);
      },
      9,
    );
    touch(
      0,
      0.09,
      0,
      0.16,
      1.3,
      () => (state.i < card.length ? 'Type the next letter' : 'Turn the card out'),
      (audio, notify) => {
        if (state.i >= card.length) {
          state.i = 0;
          state.goal = 0;
          audio.books?.('return', false);
          notify('A fresh card, rolled in.', 2600);
        } else {
          state.i++;
          const col = state.i % width;
          if (col === 0) {
            state.goal = 0;
            audio.books?.('return', true);
          } else {
            state.goal = col * step;
            audio.books?.('key', true);
          }
          const done = card.slice(0, state.i);
          notify(done.length > 70 ? '…' + done.slice(-70) : done, 4200);
          if (state.i === card.length)
            tell('lenox-card', 'Typed to the price', 'Finished typing the catalogue card Gita had left in the typewriter.');
        }
        state.motion.asleep = false;
      },
    ).arm = true;
  });
}

// ---- The desk: bell, till ---------------------------------------------------
function desk() {
  group(2.54, 0, -2.119, 0, () => {
    touch(-0.399, 0.94, 0.14, 0.07, 1.5, 'Ring the bell', (audio) => audio.books?.('bell', true)).arm = true;
    // The till's drawer under its keys, at the till's own scale.
    group(
      -0.709,
      0.851,
      -0.171,
      0,
      () =>
        slide(
          0,
          0.045,
          0.214,
          [0, 0, 0.2],
          {
            title: ['Ring no sale', 'Shut the till'],
            sound: 'none',
            kind: 'till',
            time: 0.22,
            reach: 1.4,
            hit: [0, 0.045, 0.222, 0.44, 0.09, 0.03],
            then: (open, audio, notify) => {
              audio.books?.('till', open);
              if (open) notify('No sale. The drawer holds $212 in notes, a roll of quarters, and three call slips under the tray.', 5200);
            },
          },
          () => group(0, 0.045, 0.214, 0, () => {
            box(0, 0, 0.004, 0.44, 0.09, 0.012, 0xd8ccb4);
            box(0, -0.035, -0.18, 0.42, 0.012, 0.36, 0x3a3a38);
            for (let k = 0; k < 5; k++) {
              const x = (k - 2) * 0.08;
              box(x, -0.0, -0.1, 0.004, 0.06, 0.2, 0x2a2a28);
              for (let s = 0; s < 4 - (k % 3); s++)
                box(x + 0.04, -0.026 + s * 0.0016, -0.1, 0.066, 0.0014, 0.14, k < 3 ? 0x9fb08a : 0xb6c09a);
            }
            for (let k = 0; k < 6; k++) pole(-0.14 + k * 0.05, -0.022, -0.27, 0.011, 0.012 + 0.004 * (k % 3), k % 2 ? 0xc0c0b8 : 0xb08a50, 'white', 'metal');
            slip('lxNoSale', 0.12, 0.02, -0.28, 0.07, 0xf6f0e0, 0, -pi / 2);
          }),
        ),
      0.912,
    );
    typewriter();
    underCounter();
    deskWork();
    // A reading glass left on the order book.
    group(-0.56, 0.851, 0.4, 0.5, () => {
      ring(0, 0.006, 0, 0.034, 0.004, brass, pi / 2, 0, 'metal');
      line(0.036, 0.006, 0, 0.12, 0.006, 0, 0.006, 0x2a1a12);
    });
    scope(-0.56, 0.86, 0.4, {
      title: ['Look through the reading glass', 'Put it down'],
      kind: 'lens',
      at: [-0.79, 1.06, 0.36],
      toward: [-0.79, 0.886, 0.25],
      fov: 24,
      box: [0.1, 0.04, 0.1],
      reach: 1.4,
      id: 'lenox-glass',
    });
  });
}

// ---- The globe ---------------------------------------------------------------
// A 1950s floor globe in a walnut stand by the poetry case. A push sets it
// going; it runs down on its bearings.
function globeMap() {
  // Land as rough outlines in degrees; the sea in faded sepia.
  const land = [
    [[-168, 66], [-140, 70], [-95, 72], [-62, 60], [-55, 48], [-66, 44], [-76, 35], [-81, 25], [-97, 26], [-105, 20], [-87, 15], [-80, 8], [-92, 15], [-110, 23], [-117, 33], [-124, 40], [-124, 49], [-135, 58], [-152, 59], [-165, 60]],
    [[-80, 9], [-75, 11], [-62, 10], [-50, 0], [-35, -6], [-39, -15], [-48, -26], [-58, -38], [-65, -46], [-70, -54], [-74, -45], [-71, -30], [-70, -18], [-77, -12], [-81, -4]],
    [[-10, 36], [-9, 44], [-2, 48], [-5, 53], [5, 58], [10, 64], [20, 70], [30, 70], [40, 66], [60, 70], [80, 73], [110, 76], [140, 72], [170, 68], [180, 66], [160, 60], [142, 52], [135, 43], [122, 40], [121, 30], [110, 21], [105, 10], [100, 14], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [60, 25], [56, 26], [50, 30], [44, 13], [36, 23], [32, 31], [36, 36], [28, 41], [20, 40], [13, 45], [12, 38], [3, 43]],
    [[-17, 21], [-16, 12], [-8, 5], [7, 4], [9, -1], [13, -10], [12, -18], [17, -29], [20, -35], [27, -33], [33, -26], [35, -18], [40, -12], [40, -2], [51, 11], [43, 12], [32, 31], [20, 32], [10, 37], [-6, 36]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [151, -34], [146, -39], [138, -35], [131, -31], [115, -34]],
    [[-180, -70], [-120, -73], [-60, -64], [0, -70], [60, -67], [120, -66], [180, -70], [180, -90], [-180, -90]],
    [[-55, 60], [-45, 60], [-20, 70], [-25, 82], [-60, 82], [-70, 76]],
  ];
  canvas(
    'lenoxGlobe',
    512,
    256,
    (c, w, h) => {
      const X = (lon) => ((lon + 180) / 360) * w,
        Y = (lat) => ((90 - lat) / 180) * h;
      c.fillStyle = '#b9b08a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e8cf98';
      c.strokeStyle = '#6a5230';
      c.lineWidth = 1.2;
      for (const shape of land) {
        c.beginPath();
        shape.forEach(([lon, lat], k) => (k ? c.lineTo(X(lon), Y(lat)) : c.moveTo(X(lon), Y(lat))));
        c.closePath();
        c.fill();
        c.stroke();
      }
      c.strokeStyle = 'rgba(70,50,30,.35)';
      c.lineWidth = 0.7;
      for (let lon = -180; lon <= 180; lon += 15) {
        c.beginPath();
        c.moveTo(X(lon), 0);
        c.lineTo(X(lon), h);
        c.stroke();
      }
      for (let lat = -75; lat <= 75; lat += 15) {
        c.beginPath();
        c.moveTo(0, Y(lat));
        c.lineTo(w, Y(lat));
        c.stroke();
      }
      c.fillStyle = '#4a3220';
      c.font = 'italic 9px Georgia';
      c.fillText('ATLANTIC OCEAN', X(-45), Y(28));
      c.fillText('PACIFIC OCEAN', X(-150), Y(5));
      c.fillText('INDIAN OCEAN', X(70), Y(-20));
      c.font = 'bold 7px Georgia';
      c.fillText('• New York', X(-74), Y(41));
      c.fillText('U.S.S.R.', X(80), Y(60));
    },
    false,
    131072,
  );
  shapes.lenoxGlobe ??= new T.SphereGeometry(0.5, 36, 22);
}
function globe() {
  globeMap();
  const x = 0.82,
    z = -6.45,
    y = 0.86,
    r = 0.22,
    tilt = 0.41;
  const state = { a: 0.4, v: 0, last: 0, motion: null, spins: 0 };
  group(x, 0, z, 0.3, () => {
    solid(0, 0.32, 0, 0.5, 0.64, 0.5);
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * pi) / 3;
      line(0.24 * Math.sin(a), 0.0, 0.24 * Math.cos(a), 0.05 * Math.sin(a), 0.5, 0.05 * Math.cos(a), 0.016, 0x5b3720);
    }
    pole(0, 0.56, 0, 0.05, 0.12, 0x5b3720);
    ring(0, 0.48, 0, 0.17, 0.008, 0x5b3720, pi / 2);
    // The horizon ring with its zodiac, and the brass meridian.
    ring(0, y, 0, r + 0.025, 0.012, 0x6e4a26, pi / 2);
    group(0, y, 0, 0, () => ring(0, 0, 0, r + 0.012, 0.005, brass, 0, 0, 'metal'), 1, 0, tilt);
    line(0, 0.62, 0, 0, y - r - 0.01, 0, 0.012, brass);
    state.motion = animateParts(
      0,
      y,
      0,
      (m) => {
        const t = performance.now() / 1000,
          dt = Math.min(0.05, Math.max(0, t - state.last));
        state.last = t;
        state.a += state.v * dt;
        state.v *= Math.exp(-0.32 * dt);
        if (state.v < 0.02) state.v = 0;
        m.makeRotationZ(tilt).multiply(new T.Matrix4().makeRotationY(state.a));
        return state.v === 0;
      },
      () => add('lenoxGlobe', 0, y, 0, 2 * r, 2 * r, 2 * r, 0xffffff, 'lenoxGlobe'),
      12,
    );
    touch(0, y, 0, r + 0.05, 1.6, () => (state.v > 0.3 ? 'Stop the globe' : 'Spin the globe'), (audio) => {
      if (state.v > 0.3) {
        state.v = 0;
        audio.books?.('book', false);
      } else {
        state.v = 5.5;
        audio.books?.('globe', true);
        if (++state.spins === 7)
          tell('lenox-globe', 'Round and round', 'Spun the globe in the poetry corner seven times.');
      }
      state.motion.asleep = false;
    }).arm = true;
  });
}

export function lenoxHands() {
  catalogue();
  desk();
  globe();
  directory();
  stock();
  // By the door, on the end of the fiction case: the ceiling globes.
  lightSwitch(-3.126, 1.32, -0.684, 0, { into: 3.5, within: 4.5 });
}
