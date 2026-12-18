// Things a hand can work. A visitor who presses a switch, pulls a drawer or
// tries a door expects an answer. Here the lamp goes out, the drawer runs
// out on its sides and the door swings, or rattles and stays locked.
//
// Everything is placed in the frame of the group it is built in, like any
// other piece. A worked piece keeps the whole face of its moving parts as
// the place to aim at, so a door opens from wherever it is pushed.
import * as T from 'three';
import { animateParts, boundsOf, box, capture, eye, group, point, solid, tintPart } from './render.js';
import { lamps, switchLamp } from './illumination.js';
import { address, building, floors } from './geography.js';
import { lens } from './lens.js';
import { touch, touchBox } from './touch.js';

const movers = [],
  plates = [];
// What has been worked this visit, for anything that keeps count. Call
// worked.listen(kind, detail) to say a thing was used. Assigning a function
// to worked.listen, or passing one to worked.hear, adds a listener; every
// listener hears every use, and a fault in one does not reach the others.
const listeners = new Set();
function dispatch(kind, detail) {
  for (const fn of listeners)
    try {
      fn(kind, detail);
    } catch (err) {
      console.error('Searching for Sal: a fault in a listener for ' + kind, err);
    }
}
export const worked = {
  get listen() {
    return dispatch;
  },
  set listen(fn) {
    if (typeof fn === 'function') listeners.add(fn);
  },
  hear(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
const tell = (kind, detail) => worked.listen(kind, detail);

const hidden = 1e9;
// Is the visitor standing where this box is about to be?
function inWay(b, low) {
  const p = eye.position,
    h = lens.height,
    r = 0.157 * h + 0.03;
  return (
    p.x > b.min.x - r &&
    p.x < b.max.x + r &&
    p.z > b.min.z - r &&
    p.z < b.max.z + r &&
    p.y + 0.08 * h > low &&
    p.y - 0.93 * h < b.max.y
  );
}
// A part that moves between two rests when used. 'pose' is given a matrix
// in the frame of the pivot (x, y, z) and how far along the part is, from
// 0 at rest to 1 worked. Options:
//   title   [at rest, worked]: what the next use would do
//   open    start worked
//   time    seconds from one rest to the other
//   sound   see hand() in sound.js
//   shut    [x, y, z, w, h, d] a solid standing while the part is at rest
//   ajar    the same for the worked rest, such as an open leaf
//   hit     [x, y, z, w, h, d] aim here in place of the moving parts
//   locked  a line to say in place of moving
//   then    (worked, audio, notify) once a use is accepted
//   kind    a word for the count of things worked
export function mover(x, y, z, pose, options, build) {
  const {
    title = ['Open', 'Close'],
    reach = 1.7,
    time = 0.5,
    open = false,
    sound = 'door',
    shut,
    ajar,
    hit,
    locked,
    then,
    kind = 'door',
    range = 16,
  } = options ?? {};
  const state = { s: open ? 1 : 0, goal: open ? 1 : 0, last: 0, moved: true };
  const rests = [shut ? solid(...shut) : null, ajar ? solid(...ajar) : null],
    lows = rests.map((b) => b?.min.y);
  const stand = (k, on) => rests[k] && (rests[k].min.y = on ? lows[k] : hidden);
  stand(0, !open);
  stand(1, open);
  const item = { state, rests, title, reach, locked, sound, then, kind, parts: null, target: null };
  if (hit) {
    const [a, b, c, w, h, d] = hit;
    item.fixed = new T.Box3().setFromPoints(
      [0, 1, 2, 3, 4, 5, 6, 7].map((k) =>
        point(a + (k & 1 ? w : -w) / 2, b + (k & 2 ? h : -h) / 2, c + (k & 4 ? d : -d) / 2),
      ),
    );
  }
  item.motion = animateParts(
    x,
    y,
    z,
    (m) => {
      // By the wall clock, not the street's: a door swings at the same
      // speed for a visitor of any size, and with the street held still.
      const t = performance.now() / 1000,
        dt = Math.min(0.05, Math.max(0, t - state.last));
      state.last = t;
      if (state.s !== state.goal) {
        state.s = state.goal > state.s ? Math.min(1, state.s + dt / time) : Math.max(0, state.s - dt / time);
        state.moved = true;
      }
      pose(m, state.s * state.s * (3 - 2 * state.s));
      if (state.s !== state.goal) return;
      // The way is shut only once nobody stands in it.
      const k = state.goal;
      if (rests[k] && rests[k].min.y === hidden) {
        if (inWay(rests[k], lows[k])) return;
        stand(k, true);
      }
      // One more turn, so the place to aim at is read from parts at rest.
      if (state.moved) {
        state.moved = false;
        return;
      }
      if (item.target && !item.fixed) {
        boundsOf(item.parts, item.target.bounds);
        item.target.bounds.getCenter(item.target.at);
      }
      return true;
    },
    () => (item.parts = capture(build)),
    range,
  );
  movers.push(item);
  return item;
}
function work(item, audio, notify) {
  const { state, rests, locked } = item;
  if (locked) {
    audio.hand('locked');
    notify(locked === true ? 'Locked.' : locked, 2600);
    tell('locked', item);
    return;
  }
  state.goal = 1 - state.goal;
  // The rest being left stops standing at once, so the part never sweeps
  // through a solid of its own.
  if (rests[1 - state.goal]) rests[1 - state.goal].min.y = hidden;
  item.motion.asleep = false;
  audio.hand(item.sound, state.goal === 1);
  item.then?.(state.goal === 1, audio, notify);
  tell(item.kind, item);
}
// Hinged: a door, a lid, a flap. The hinge line passes through (x, y, z)
// along 'axis', and 'angle' is the swing in radians when worked.
export function swing(x, y, z, angle, options, build) {
  const axis = options?.axis ?? 'y';
  return mover(
    x,
    y,
    z,
    (m, s) => (axis === 'y' ? m.makeRotationY(angle * s) : axis === 'x' ? m.makeRotationX(angle * s) : m.makeRotationZ(angle * s)),
    options,
    build,
  );
}
// On runners: a drawer, a sash, a tray. 'by' is the travel when worked.
export function slide(x, y, z, by, options, build) {
  return mover(x, y, z, (m, s) => m.makeTranslation(by[0] * s, by[1] * s, by[2] * s), { sound: 'drawer', kind: 'drawer', ...options }, build);
}
// A switch plate on a wall, its face towards local +z after the turn. It
// works the ceiling fixtures of the room in front of it. Options:
//   into    how far in front of the plate the room's middle is taken to be
//   within  how far from that point a fixture may hang
//   hall    work the stair hall's lamps
//   plate, rocker  colours
export function lightSwitch(x, y, z, yaw = 0, options = {}) {
  const { plate = 0xe9e2d0, rocker = 0xfbf6e8, into = 1.5, within = 2.9, hall = false } = options;
  group(x, y, z, yaw, () => {
    box(0, 0, 0.004, 0.076, 0.118, 0.008, plate);
    box(0, 0, 0.0085, 0.036, 0.062, 0.003, 0xcfc7b2);
    for (const s of [-1, 1]) box(0, 0.046 * s, 0.009, 0.007, 0.007, 0.002, 0x8d8676);
    const item = swing(
      0,
      0,
      0.009,
      0.42,
      {
        axis: 'x',
        title: ['Switch on', 'Switch off'],
        open: true,
        time: 0.07,
        sound: 'switch',
        kind: 'switch',
        hit: [0, 0, 0.012, 0.1, 0.15, 0.03],
        reach: 1.5,
        range: 9,
        then: (on, audio) => light(item.lamps, on, audio),
      },
      () => box(0, 0, 0.006, 0.024, 0.048, 0.012, rocker, 'white', 0, -0.21),
    );
    item.lamps = [];
    plates.push({ item, at: point(0, 0, 0), aim: point(0, 0, into), within, hall });
  });
}
const dark = 0.11;
export function light(list, on, audio) {
  for (const lamp of list) {
    if (lamp.on === on) continue;
    switchLamp(lamp, on);
    for (const part of lamp.glows) tintPart(part, on ? 1 : dark);
    for (const k of lamp.halos ?? []) halo?.(k, on);
  }
}
let halo = null;
const spot = new T.Vector3(),
  m4 = new T.Matrix4();
// Call once the block is built and its meshes exist. 'glints' are the soft
// halos around lamps, [[position, width, height]], and 'setGlint' shows or
// hides one of them by its index.
export function wire(glints = [], setGlint = null) {
  halo = setGlint;
  const all = lamps();
  for (const lamp of all) {
    lamp.spots = lamp.glows
      .filter((g) => g.mesh)
      .map((g) => {
        g.mesh.getMatrixAt(g.i, m4);
        return new T.Vector3().setFromMatrixPosition(m4);
      });
    if (lamp.at) lamp.spots.push(new T.Vector3(...lamp.at));
  }
  glints.forEach(([p], k) => {
    for (const lamp of all)
      if (lamp.spots.some((v) => v.distanceToSquared(p) < 0.3)) {
        (lamp.halos ??= []).push(k);
        break;
      }
  });
  // Every lamp is its own switch: a table lamp at arm's length, a pendant
  // by the cord, a hall lamp from the landing under it.
  for (const lamp of all) {
    const use = (audio) => {
      light([lamp], !lamp.on, audio);
      audio.hand('switch', lamp.on);
      tell('lamp', lamp);
    };
    const title = () => (lamp.on ? 'Switch off' : 'Switch on');
    if (lamp.hall != null) {
      const seen = [];
      for (const v of lamp.spots) {
        if (seen.some((u) => u.distanceToSquared(v) < 0.2)) continue;
        seen.push(v);
        touch(v.x, v.y, v.z, 0.2, 2.6, title, use).arm = true;
      }
    } else
      touch(lamp.at[0], lamp.at[1] + 0.07, lamp.at[2], lamp.power > 1 ? 0.24 : 0.2, lamp.power > 1 ? 2.9 : 1.7, title, use).arm = true;
  }
  // A plate takes the ceiling fixtures of its room. Failing those it takes
  // the nearest lamp, and a plate out in the stair hall takes the hall's.
  for (const { item, at, aim, within, hall } of plates) {
    const { i, left, depth } = address(at.x, at.z),
      b = building(i, left),
      level = Math.max(0, floors.findLastIndex((base) => base <= at.y + 0.2)),
      row = all.filter((lamp) => lamp.row === b + 8 * Math.min(3, level));
    const flat = (lamp) => Math.hypot(lamp.at[0] - aim.x, lamp.at[2] - aim.z);
    let mine = hall || depth > 8 ? all.filter((lamp) => lamp.hall === b) : row.filter((lamp) => lamp.power > 1 && flat(lamp) < within);
    if (!mine.length) mine = row.sort((p, q) => flat(p) - flat(q)).slice(0, 1);
    if (!mine.length) mine = all.filter((lamp) => lamp.hall === b);
    item.lamps = mine;
  }
  for (const item of movers) {
    const bounds = item.fixed ?? boundsOf(item.parts);
    if (bounds.isEmpty()) continue;
    item.target = touchBox(
      bounds,
      item.reach,
      () => (item.locked ? (item.title[2] ?? 'Try it') : item.title[item.state.goal]),
      (audio, notify) => work(item, audio, notify),
      item.rests.filter(Boolean),
    );
  }
}
