// Achievements, kept for this visit only. Nothing is written to the
// browser: close the page and the list starts again.
//
// Ways to earn one, for any module:
//   feat('id')                 award it now (once)
//   mark('event', detail)      say that something happened; the feats that
//                              care decide (see the list of events below)
//   visited('place')           the same as mark('place', 'place')
//   nook(id, name, line, box)  a small volume in world metres,
//                              [x0, y0, z0, x1, y1, z1], that is a secret
//                              place: standing in it earns the feat
//   offer('kind')              a system that exists in this build, so the
//                              feats that need it are listed
// and worked.listen(kind, detail) in works.js, which every door, drawer,
// switch and fixture built on its helpers already calls.
//
// Events read here: place, size, touch, door, drawer, cupboard, fridge,
// tap, radio, oven, ring, toaster, cord, switch, lamp, locked, peephole,
// lift, found, train-ride, train-circuit, yard-door, night, ant, fixture,
// line-start, line-cross, line-fall.
import { worked } from './works.js';
import { lamps } from './illumination.js';
import { address, building, floorIndex, world, roof as roofLine } from './geography.js';
import { tanks as tankSites } from './eaves.js';
import { grates } from './survey.js';
import { hatchX, crossing } from './conduit.js';

const all = new Map(),
  hooks = new Map(),
  offered = new Set(),
  got = [];
let announce = null;
// Families, in the order the list shows them.
export const families = [
  ['in', 'Ways in'],
  ['size', 'Sizes'],
  ['place', 'Places'],
  ['hand', 'Things worked'],
  ['read', 'Reading'],
  ['find', 'Finding Sal'],
  ['egg', 'Found by chance'],
];
export function define(id, family, name, line, hint = '?', options = {}) {
  if (all.has(id)) return all.get(id);
  const f = { id, family, name, line, hint, secret: hint === '?', needs: options.needs, at: 0 };
  all.set(id, f);
  return f;
}
export function feat(id) {
  const f = all.get(id);
  if (!f || f.at) return false;
  f.at = Date.now();
  if (f.needs) offered.add(f.needs);
  got.push(f);
  announce?.(f);
  mark('feat', id);
  return true;
}
export const earned = (id) => !!all.get(id)?.at;
export function on(event, fn) {
  if (!hooks.has(event)) hooks.set(event, []);
  hooks.get(event).push(fn);
}
export function mark(event, detail) {
  for (const fn of hooks.get(event) ?? [])
    try {
      fn(detail);
    } catch (err) {
      console.error('Searching for Sal: a fault in an achievement for ' + event, err);
    }
}
export const visited = (place) => mark('place', place);
export const offer = (kind) => offered.add(kind);
// What the menu lists: everything this build can earn.
export function listed() {
  return [...all.values()].filter((f) => !f.needs || offered.has(f.needs) || f.at);
}
export const tally = () => {
  const l = listed();
  return [l.filter((f) => f.at).length, l.length];
};
export const onEarn = (fn) => (announce = fn);

// ---- Secret places: small volumes in world metres ---------------------------
const nooks = [];
// 'size' is the largest visitor who counts (0.071 for 7 cm and under).
export function nook(id, name, line, box, { size = 1.8, hint = '?', family = 'place' } = {}) {
  define(id, family, name, line, hint);
  const [x0, y0, z0, x1, y1, z1] = box;
  nooks.push({
    id,
    size,
    min: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)],
    max: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)],
  });
}
// Things to read that only a visitor of 'size' or smaller is close enough
// to: points in world metres, 'within' metres of the eye and in front of it.
const texts = [];
export function legible(id, name, line, hint, points, { size = 0.012, within = 0.06 } = {}) {
  define(id, 'read', name, line, hint);
  texts.push({ id, points, size, within });
}
// Doors a small visitor can pass under, from the landings: the plane of the
// leaf, the way into the flat, the way along it, the leaf, and whether it is
// bolted. Filled by flatDoor() in landings.js.
export const doorways = [];

// ---- Everything worked by hand -----------------------------------------------
// A wrapped notify: the touch target used and what it said.
export function touched(item, notify) {
  if (!item) return notify;
  const title = typeof item.title === 'string' ? item.title : String(item.title ?? '');
  mark('touch', { title, said: null, item });
  return (said, ms) => {
    mark('touch', { title, said, item });
    return notify(said, ms);
  };
}
// The sound object reaches every handler; its calls say what was played.
export function listenTo(audio) {
  for (const name of ['piano', 'counter', 'keypad', 'buzzer', 'bicycle', 'receipt', 'fixture']) {
    const play = audio[name];
    if (typeof play !== 'function') continue;
    audio[name] = function (...args) {
      mark('audio:' + name, args);
      return play.apply(this, args);
    };
  }
}
function hearWorks() {
  worked.hear((kind, detail) => {
    if (kind === 'lift' || kind === 'peephole' || kind === 'scope') offer(kind);
    mark(kind, detail);
    mark('worked', [kind, detail]);
  });
}

// ---- State read every frame ---------------------------------------------------
let place = null,
  previous = null,
  size = -1,
  roomSizes = new Set(),
  lastHigh = [0, 0, 0];
const doorSide = new Map();
// Called once a frame with where the visitor is:
//   { x, z, eye, feet, size, h, place, yaw }
// Sal's hardest hiding places, handed over by main once they are made.
const haunts = [],
  haunted = new Set();
export function hidingPlaces(list) {
  haunts.push(...list);
}
export function featsTick(s) {
  if (s.size !== size) {
    size = s.size;
    roomSizes.add(size);
    mark('size', size);
    if (roomSizes.size === 4) feat('four-sizes');
  }
  if (s.place !== place) {
    previous = place;
    place = s.place;
    roomSizes = new Set([size]);
    mark('place', place);
    mark('arrive', { place, previous, from: lastHigh, ...s });
  }
  if (s.feet > -0.4) lastHigh = [s.x, s.z, s.feet];
  if (s.h < 0.08)
    for (const spot of haunts)
      if (Math.hypot(s.x - spot[1], s.z - spot[2]) < 0.12 && Math.abs(s.feet - (spot.floor ?? 0)) < 1.2 && !haunted.has(spot[0])) {
        haunted.add(spot[0]);
        mark('haunt', spot[0]);
        if (haunted.size >= 3) feat('haunts');
      }
  for (const n of nooks) {
    if (s.h > n.size || all.get(n.id).at) continue;
    if (
      s.x > n.min[0] &&
      s.x < n.max[0] &&
      s.feet + 0.001 > n.min[1] &&
      s.feet < n.max[1] &&
      s.z > n.min[2] &&
      s.z < n.max[2]
    )
      feat(n.id);
  }
  if (s.pitch != null) {
    const c = Math.cos(s.pitch),
      look = [-Math.sin(s.yaw) * c, Math.sin(s.pitch), -Math.cos(s.yaw) * c];
    for (const t of texts) {
      if (s.h > t.size || all.get(t.id).at) continue;
      for (const [x, y, z] of t.points) {
        const dx = x - s.x,
          dy = y - s.eye,
          dz = z - s.z,
          d = Math.hypot(dx, dy, dz);
        if (d < t.within && (dx * look[0] + dy * look[1] + dz * look[2]) / Math.max(d, 1e-4) > 0.5) feat(t.id);
      }
    }
  }
  // A door is passed under when the visitor crosses its plane within its
  // width while it is shut. Only the flat side counts as in.
  for (const d of doorways) {
    if (Math.abs(s.feet - d.origin.y) > 0.3) {
      doorSide.delete(d);
      continue;
    }
    const dx = s.x - d.origin.x,
      dz = s.z - d.origin.z;
    const along = dx * d.across.x + dz * d.across.z,
      into = dx * d.inward.x + dz * d.inward.z;
    if (Math.abs(along) > 0.55 || Math.abs(into) > 0.4) {
      doorSide.delete(d);
      continue;
    }
    const side = into > 0.012 ? 1 : into < -0.012 ? -1 : 0;
    if (!side) continue;
    const was = doorSide.get(d);
    doorSide.set(d, side);
    if (was === -1 && side === 1 && d.leaf.state.s === 0 && s.h < 0.08) {
      feat('under-door');
      if (d.bolted()) feat('bolted');
      mark('under-door', d);
    }
  }
  mark('tick', s);
}

// ---- The list ------------------------------------------------------------------
const roofs = new Set(),
  yards = new Set(),
  stops = new Set(),
  homes = new Set(),
  tanks = new Set(),
  sizeNames = ['', 'size-cat', 'size-lease', 'size-commons'];

function places() {
  define('under-door', 'in', 'Under the door', 'Went into a flat under its shut door.', 'Some flats are behind a shut door.');
  define('bolted', 'in', 'Another way in', 'Went in under a door that was bolted.', 'Some doors on the landings are bolted.');
  define('letter-box', 'in', 'By the slot', 'Went down a shop’s letter box into the Pneumatic.', 'Every shop has a slot in the floor near the back.');
  define('grate', 'in', 'Through the bars', 'Climbed down a street grate to the closed station.', 'Three grates at the curb are numbered.');
  define('hatch', 'in', 'Down to the local', 'Took the inspection hatch from the post to the station.', 'The cross post has a hatch in its floor.');
  define('vault-light', 'in', 'Through the glass', 'Climbed down through the missing vault light.', 'One prism in the violet pavement glass is gone.');
  define('ash-pit', 'in', 'Draft 2', 'Went under the ash door into the cinder slot.', 'The bakery oven has an ash door with a gap under it.');

  define('size-cat', 'size', 'Cat height', 'Stood 34 cm tall.', 'Press Q.');
  define('size-lease', 'size', 'The short lease', 'Stood 7 cm tall.', 'Smaller again.');
  define('size-commons', 'size', 'The commons', 'Stood 8 mm tall.', 'As small as it goes.');
  define('four-sizes', 'size', 'Four sizes, one room', 'Stood at all four sizes without leaving a room.', 'Try every size in one place.');
  define('head-room', 'size', 'Head room', 'Stood full height on the closed platform.', 'One place under the street has room to grow.');

  define('roof', 'place', 'Roof access', 'Went out onto a roof.', 'The stairs go on past the fourth floor.');
  define('roofs-west', 'place', 'West side, from above', 'Walked all four roofs on the west side.', 'The roofs on each side join.');
  define('roofs-east', 'place', 'East side, from above', 'Walked all four roofs on the east side.', 'The roofs on each side join.');
  define('tank', 'place', 'Tank ladder', 'Climbed a roof water tank.', 'Three roofs have tanks with ladders.');
  define('tanks', 'place', 'All three tanks', 'Climbed the water tanks at 44, 47 and 51.', 'Three roofs have tanks with ladders.');
  define('yard', 'place', 'Out the back', 'Stood in a back yard.', 'Each building has a yard behind the stairs.');
  define('yards', 'place', 'Eight yards', 'Stood in all eight back yards.', 'Each building has a yard behind the stairs.');
  define('homes', 'place', 'Twenty-four households', 'Stood in every home on the block.', 'One home on each upper floor, some behind shut doors.');
  define('station', 'place', 'Closed 1962', 'Stood on the closed platform at Hudson – Perry.', 'The local still runs under the street.');
  define('slate', 'place', 'Lost property', 'Climbed the Slate.', 'Someone keeps what falls through the grates.');
  define('shelf', 'place', 'Signal 12', 'Followed the cable down to the signal shelf.', 'One scupper on the platform is signed.');
  define('stops', 'place', 'Eight stops', 'Stood in every stop of the Pneumatic.', 'The post has four stops on each side.');
  define('cross-post', 'place', 'Cross post', 'Went under Hudson Street in the post.', 'The post lines meet between the middle shops.');

  on('place', (name) => {
    if (typeof name !== 'string') return;
    const roof = /^(\d\d) Hudson, roof$/.exec(name),
      yard = /^(\d\d) Hudson, yard$/.exec(name),
      stop = /^The Pneumatic, under (\d\d)$/.exec(name);
    if (roof) {
      feat('roof');
      roofs.add(+roof[1]);
      if ([44, 46, 48, 50].every((n) => roofs.has(n))) feat('roofs-west');
      if ([45, 47, 49, 51].every((n) => roofs.has(n))) feat('roofs-east');
    }
    if (yard) {
      feat('yard');
      yards.add(+yard[1]);
      if (yards.size === 8) feat('yards');
    }
    if (name.startsWith('The Pneumatic')) feat('letter-box');
    if (stop) {
      stops.add(+stop[1]);
      if (stops.size === 8) feat('stops');
    }
    if (name === 'The Pneumatic, Cross Post') feat('cross-post');
    if (name === 'Hudson – Perry, closed platform') feat('station');
    if (name === 'Lost Property, the Slate') feat('slate');
    if (name === 'Hudson – Perry, signal shelf') feat('shelf');
    if (name === '45 Hudson, bakery vault') feat('vault-light');
  });
  on('arrive', ({ place, from, feet }) => {
    if (feet > -3.55 || from[2] < -0.45) return;
    if (!/Perry|Slate|storm drain/.test(place)) return;
    const [x, z] = from;
    if (grates.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 0.6)) feat('grate');
    else if (Math.hypot(hatchX - x, crossing - z) < 0.4) feat('hatch');
  });
  on('size', (n) => sizeNames[n] && feat(sizeNames[n]));
  on('tick', (s) => {
    if (s.size === 0 && s.place === 'Hudson – Perry, closed platform') feat('head-room');
    // A home is a storey of a building, in front of the stair hall.
    if (s.feet > 3.9 && s.feet < 13.2) {
      const { i, left, depth } = address(s.x, s.z);
      if (depth > 0.2 && depth < 7.9 && i >= -1 && i <= 2) {
        const key = building(i, left) * 4 + floorIndex(s.feet);
        if (!homes.has(key)) {
          homes.add(key);
          if (homes.size === 24) feat('homes');
        }
      }
    }
    if (s.feet > 13.9)
      for (const site of tankTops())
        if (Math.abs(s.feet - site.top) < 0.35 && Math.hypot(s.x - site.x, s.z - site.z) < 1.6) {
          feat('tank');
          tanks.add(site.id);
          if (tanks.size >= 3) feat('tanks');
        }
  });
  // Small places with a floor of their own. Boxes are world metres.
  nook('dig', 'Header bond', 'Stood at the bottom of the dig in the yard of 44.', [-19.29, -0.34, 15.3, -18.58, -0.2, 15.98], {
    size: 0.071,
    hint: 'A paving stone is up in one of the yards.',
  });
  nook('lamp-post', 'Inside the post', 'Climbed up inside the hollow lamp post to its lantern.', [0.95, 3.4, -5.97, 1.27, 4.6, -5.65], {
    size: 0.071,
    hint: 'One lamp post on Hudson Street is hollow.',
  });
  nook('oven', 'Cold oven', 'Walked up the peel into the bakery oven.', [10.58, -1.95, 8.9, 11.5, -1.2, 10.2], {
    size: 0.071,
    hint: 'The peel’s handle reaches the first flour bin.',
  });
  nook('ash-pit', 'Draft 2', 'Went under the ash door into the cinder slot.', [10.58, -2.72, 9.43, 11.4, -2.45, 10.07], {
    size: 0.012,
    family: 'in',
    hint: 'The bakery oven has an ash door with a gap under it.',
  });
}

function reading() {
  legible('inscription', 'Inside the case', 'Read the inscription inside the case of the watch at 44.', 'Some things can only be read at 8 mm.', [[-6.622, 10.44, 8.423]], { within: 0.05 });
  legible('cent', 'Wheat cent', 'Read the date on a cent on the floor of Village Coffee.', 'Some things can only be read at 8 mm.', [[-10.458, 0.002, -12.103]], { within: 0.04 });
  legible('damaskeen', 'Damaskeening', 'Read the engraving on a movement on the bench at Brass & Bell.', 'Some things can only be read at 8 mm.', [[17.134, 0.948, -20.42]], { within: 0.05 });
  legible(
    'foundry',
    'Face down',
    'Read the foundry’s stamp under a clawfoot bath.',
    'Look under the baths.',
    [
      [-10.609, 10.527, -2.343], [-10.609, 10.527, -22.343], [-10.609, 10.527, 16.343], [-10.609, 10.527, 7.657],
      [-10.609, 7.377, -12.343], [-10.609, 7.377, 7.657], [-10.74, 4.227, -22.34], [-10.787, 4.227, 7.66],
      [-10.842, 4.227, -2.34], [22.021, 4.227, 7.66], [22.162, 4.227, -12.34],
    ],
    { size: 0.071, within: 0.22 },
  );
}
function hands() {
  define('lights-out', 'hand', 'Lights out', 'Switched off every lamp in a home.', 'Every lamp is its own switch.');
  define('doors', 'hand', 'Twelve doors', 'Opened twelve different doors.', 'Doors open.');
  define('drawers', 'hand', 'Rummaging', 'Opened twenty drawers and cupboards.', 'There is something in every drawer.');
  define('fridge', 'hand', 'Cold shelf', 'Opened a refrigerator.', 'The kitchens upstairs are in use.');
  define('tap', 'hand', 'Running water', 'Turned on a tap.', 'The kitchens upstairs are in use.');
  define('radio', 'hand', 'On the air', 'Switched on a radio in a home.', 'Somebody upstairs has a radio.');
  define('peephole', 'hand', 'Fisheye', 'Looked through a door viewer.', 'The flat doors have viewers.');
  define('peephole-back', 'hand', 'Wrong way round', 'Looked into a home through its door viewer, from the hall.', 'A door viewer works from both sides.');
  define('ring-twice', 'hand', 'Ring twice', 'Rang twice at the counter of Brass & Bell.', 'There is a bell on the counter at Brass & Bell.');
  define('piano', 'hand', 'All 88', 'Played every key of the piano at the Night Owl.', 'The Night Owl has a piano.');
  define('payphone', 'hand', 'Somebody answered', 'Got an answer from the payphone.', 'The payphone answers numbers that are posted on the block.');
  define('payphone-all', 'hand', 'Four numbers', 'Got all four answers from the payphone.', 'The payphone answers numbers that are posted on the block.');
  define('meter', 'hand', 'Waiting time', 'Read the meter in Sal’s cab.', 'Sal’s cab is at the curb.');
  define('intercom', 'hand', 'Three bells', 'Rang every bell at one street door.', 'Each building has an intercom.');
  define('bike-bell', 'hand', 'Bell', 'Rang the bell on a bicycle.', 'A bicycle is leaning outside the market.');
  define('lift', 'hand', 'Freight', 'Rode a freight lift.', 'Somebody has put a lift in the back.', { needs: 'lift' });
  define('lift-up', 'hand', 'Ground to fourth', 'Rode a lift from the ground floor to the top.', 'Somebody has put a lift in the back.', { needs: 'lift' });
  define('lifts', 'hand', 'Eight lifts', 'Rode the lift in every building.', 'Somebody has put a lift in the back.', { needs: 'lift' });
  define('train', 'hand', 'Passenger', 'Rode the toy train.', 'There is a train small enough to ride.', { needs: 'train' });
  define('train-circuit', 'hand', 'Full circuit', 'Rode the toy train all the way round.', 'There is a train small enough to ride.', { needs: 'train' });
  define('yard-door', 'hand', 'Back door', 'Opened a yard door.', 'The yard doors are kept latched.', { needs: 'yard-door' });
  define('night', 'hand', 'After dark', 'Was on the block when night came.', 'Stay long enough.', { needs: 'night' });
  define('ants', 'hand', 'The line of ants', 'Followed the ants to where they were going.', 'Ants are busy somewhere.', { needs: 'ant' });

  const seen = { door: new Set(), drawer: new Set() },
    answers = new Set(),
    bells = new Map(),
    keys = new Set();
  on('worked', ([kind, item]) => {
    const sound = item?.sound;
    if (kind === 'door' && sound === 'door' && item?.state?.goal === 1) {
      seen.door.add(item);
      if (seen.door.size >= 12) feat('doors');
    }
    if ((kind === 'drawer' || kind === 'cupboard' || sound === 'drawer' || sound === 'cupboard') && item?.state?.goal === 1) {
      seen.drawer.add(item);
      if (seen.drawer.size >= 20) feat('drawers');
    }
    if ((kind === 'fridge' || sound === 'fridge') && item?.state?.goal === 1) feat('fridge');
    if (kind === 'tap' && item?.state?.goal === 1) feat('tap');
    if (kind === 'radio' && item?.state?.goal === 1) feat('radio');
    if (kind === 'lamp' || kind === 'switch' || kind === 'cord') lightsOut();
  });
  // Easter eggs, reported by whoever built them: worked.listen('egg',
  // { id, name, line }). Each is listed only once it is found.
  on('egg', (d) => {
    if (!d?.id) return;
    const id = 'egg:' + d.id;
    define(id, 'egg', d.name ?? 'Found', d.line ?? '', '?', { needs: id });
    feat(id);
  });
  // Things looked through: keyholes, telescopes, loupes, kaleidoscopes.
  define('scope', 'hand', 'Keyhole', 'Looked through a keyhole.', 'Some doors still have a keyhole.', { needs: 'scope' });
  define('scopes', 'hand', 'Three ways of looking', 'Looked through three different kinds of glass or hole.', 'There is more than one way to look through something.', { needs: 'scope' });
  const looked = new Set();
  on('scope', (d) => {
    offer('scope');
    if (d?.id === 'keyhole' || d?.kind === 'keyhole') feat('scope');
    looked.add(d?.kind ?? d?.id);
    if (looked.size >= 3) feat('scopes');
  });
  on('peephole', (view) => {
    feat('peephole');
    if (view?.back) feat('peephole-back');
  });
  on('audio:fixture', ([kind, on]) => {
    if ((kind === 'tap' || kind === 'bath') && on) feat('tap');
    if ((kind === 'radio' || kind === 'record') && on) feat('radio');
    if (kind === 'cord') setTimeout?.(lightsOut, 0);
  });
  on('audio:counter', ([twice]) => twice && feat('ring-twice'));
  on('audio:piano', ([midi]) => {
    keys.add(midi);
    if (keys.size >= 88) feat('piano');
  });
  on('audio:bicycle', () => feat('bike-bell'));
  on('audio:receipt', () => feat('meter'));
  on('touch', ({ title, said }) => {
    if (title === 'Check meter') feat('meter');
    if (!said || !/^Dial /.test(title)) return;
    // Anything but the dial tone, the digits so far or the line clicking off.
    if (/^[\d]*$|^Dial tone|^A hollow ring/.test(said)) return;
    answers.add(said);
    feat('payphone');
    if (answers.size >= 4) feat('payphone-all');
  });
  on('touch', ({ title, said, item }) => {
    const m = /^Buzz (\d)F$/.exec(title);
    if (!m || said) return;
    const key = item.at ? Math.round(item.at.x) + ',' + Math.round(item.at.z) : '';
    if (!bells.has(key)) bells.set(key, new Set());
    bells.get(key).add(m[1]);
    if (bells.get(key).size === 3) feat('intercom');
  });
  const lifts = new Set();
  on('lift', (d) => {
    feat('lift');
    if (d && Math.abs((d.to ?? 0) - (d.from ?? 0)) >= 3) feat('lift-up');
    if (d?.building != null) lifts.add(d.building);
    if (lifts.size >= 8) feat('lifts');
  });
  on('train-ride', () => feat('train'));
  on('train-circuit', () => feat('train-circuit'));
  on('yard-door', () => feat('yard-door'));
  on('night', () => feat('night'));
  on('ant', () => feat('ants'));
  for (const kind of ['train-ride', 'train-circuit']) on(kind, () => offer('train'));
}
// The tops of the roof tanks, worked out as their ladders are in climb.js.
let tops = null;
function tankTops() {
  return (tops ??= Object.entries(tankSites).map(([n, [u, v, r, h, t]]) => {
    const id = +n,
      [x, z] = world(Math.floor(id / 2) - 1, id % 2 === 0, u, r + 0.235 - v);
    return { id, x, z, top: roofLine + h + t - 0.16 };
  }));
}
// Every lamp of one home off: a building storey above the shops.
function lightsOut() {
  const rows = new Map();
  for (const lamp of lamps()) {
    if (lamp.hall != null || lamp.row == null || lamp.row < 8) continue;
    if (!rows.has(lamp.row)) rows.set(lamp.row, []);
    rows.get(lamp.row).push(lamp);
  }
  for (const list of rows.values()) if (list.length > 1 && list.every((lamp) => !lamp.on)) return feat('lights-out');
}

function finding() {
  define('found-0', 'find', 'Easy', 'Found Sal at full size.', 'Find Sal on Easy.');
  define('found-1', 'find', 'Medium', 'Found Sal at 32 cm.', 'Find Sal on Medium.');
  define('found-2', 'find', 'Hard', 'Found Sal at 6 cm.', 'Find Sal on Hard.');
  define('quick', 'find', 'Under two minutes', 'Found Sal in less than two minutes.', 'Be quick about it.');
  define('unprompted', 'find', 'Without asking', 'Found Sal on Hard without a hint.', 'Leave the neighbors out of it.');
  define('regular', 'find', 'Five times', 'Found Sal five times in one visit.', 'Keep looking.');
  define('haunts', 'find', 'His haunts', 'Stood in three of Sal’s hardest hiding places, at his size.', 'Sal keeps a few very small places. Go and stand in them.');
  define('smaller', 'find', 'Smaller than Sal', 'Tagged Sal at 8 mm.', '?');
  let finds = 0;
  on('found', ({ difficulty, seconds, hints, size }) => {
    feat('found-' + difficulty);
    if (seconds < 120) feat('quick');
    if (difficulty === 2 && !hints) feat('unprompted');
    if (++finds >= 5) feat('regular');
    if (size === 3) feat('smaller');
  });
}

places();
reading();
hands();
finding();
hearWorks();

// ---- On screen -------------------------------------------------------------------
// A line of type at the right edge for each one earned, and a soft sound.
// Hidden with the rest of the interface (V), and never in the way.
export function featsUI(doc, audio) {
  const box = doc.getElementById('feat');
  const queue = [];
  let busy = false;
  function next() {
    const f = queue.shift();
    if (!f) {
      busy = false;
      return;
    }
    busy = true;
    if (doc.body.classList.contains('unframed') || !box) {
      next();
      return;
    }
    box.innerHTML = '';
    const head = doc.createElement('b'),
      line = doc.createElement('span');
    head.textContent = f.name;
    line.textContent = f.line;
    box.append(head, line);
    box.hidden = false;
    box.classList.remove('gone');
    audio?.feat?.();
    setTimeout(() => box.classList.add('gone'), 4600);
    setTimeout(() => {
      box.hidden = true;
      next();
    }, 5400);
  }
  onEarn((f) => {
    queue.push(f);
    if (!busy) next();
  });
}
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// The page in the menu: every achievement this build can earn.
export function featsPage() {
  const list = listed(),
    [n, total] = tally();
  let html =
    '<h2>Achievements</h2><p class="feats-count">' +
    n +
    ' of ' +
    total +
    ' this visit. Nothing is kept when the page is closed.</p><div class="feats">';
  for (const [key, title] of families) {
    const rows = list.filter((f) => f.family === key);
    if (!rows.length) continue;
    html += '<h3>' + title + (key === 'egg' ? ' · ' + rows.length : '') + '</h3>';
    for (const f of rows)
      html +=
        '<div class="feat' +
        (f.at ? ' won' : '') +
        '"><b>' +
        escape(f.at || !f.secret ? f.name : '?') +
        '</b><small>' +
        escape(f.at ? f.line : f.hint) +
        '</small></div>';
  }
  return html + '</div>';
}
