import { platformName, inLocal } from './survey.js';
import { stationWorks } from './station.js';
import { bulletin } from './homes/channel.js';
import { excavation } from './dig.js';
import { inCellar, stem, basementRoute, basementFloor } from './subgrade.js';
import { firstEvening, photocells } from './moment.js';
import { markHeight } from './asphalt.js';
import { lastSteps } from './last-steps.js';
import {
  curbWitnesses,
  shopWitnesses,
  streetWitnesses,
  upstairsWitnesses,
  beyondWitnesses,
  pairWithWitnesses,
} from './witness.js';
import { withinReach, activate } from './touch.js';
import { surfaceAt, returnVia } from './perches.js';
import { lens } from './lens.js';
import { stepMotion } from './footstep.js';
import { fineFits, fineFooting } from './contact.js';
import { railFloor, trainStep, railPrompt, railUse } from './railway.js';
import { safeRoof, fitsAttic } from './eaves.js';
import { additionalHides } from './beyond.js';
import { ladderControl } from './climb.js';
import { nextTo, plugs } from './curb.js';
import {
  below,
  underfoot,
  station,
  track,
  invert,
  tunnelGuide,
  steerPost,
  branchDistance,
  crossing,
  hatchX,
} from './conduit.js';
import { underways } from './underways.js';
import { greetManny } from './sidewalk.js';
import { furnishSidewalk } from './characters.js';
import { pigeons } from './pigeons.js';
import { claudecode } from './claudecode.js';
import { streetScale } from './grains.js';
import * as T from 'three';
import { scene, eye, renderer, preload, finish, warm, draw, solids, reflections } from './render.js';
import { block, lights } from './block.js';
import { shops } from './shops.js';
import { street, streetHides } from './street.js';
import { route, clear } from './route.js';
import { address, elevation, world, floors, floorIndex, inHall, onSlate } from './geography.js';
import { apartmentName, storeys, upstairsHides } from './upstairs.js';
import { storeInfo, shopHides } from './interiors.js';
import { atmosphere } from './skyline.js';
import { animateStreet, person, litter, setGlint } from './life.js';
import { wire } from './works.js';
import { peep } from './peephole.js';
import { soundscape } from './sound.js';
import { inkwell } from './handwriting.js';
import { cityRate } from './time.js';
import { icon } from './icons.js';
import { fieldNotes } from './report.js';
import { washLine, lineFloor, lineTick, lineSetup, lineReset, falling, fall } from './washline.js';
import { featsTick, featsUI, hidingPlaces, featsPage, tally, touched, listenTo, mark } from './feats.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s),
  view = $('#view'),
  menu = $('#panel'),
  audio = soundscape(),
  strideMotion = stepMotion(audio.land, reduced),
  climb = ladderControl($('#climb'));
const modes = ['Easy', 'Medium', 'Hard'],
  heights = [1.75, 0.34, 0.07, 0.008],
  sizes = [1.73, 0.316, 0.064];
const rules = [
  'Sal is full size. He is on the street, in a shop, in a yard or on a roof.',
  'Sal is 32 cm tall. Look low on the street and in the shops, and in the open flats on the third floors.',
  'Sal is 6 cm tall. He can be under a door, inside a clock or in a tree bed. Shrink to 7 cm to follow.',
];
// Each route ends at Sal. Intermediate waypoints lead around doors and obstacles.
const door = [-3.2, 4.45],
  inside = [-6.17, 4.45],
  hole = [-10.64, 4.46],
  enter = [-11.14, 4.46];
const hides = [
  [
    ['Behind the deli counter at Hudson Market', -9.77, 3.39, door, inside, [-7.52, 1.12], [-9.8, 1.1]],
    ['At the back shelves in Hudson Market', -9.69, -0.85, door, inside, [-6.66, 0.62]],
    ['By the café tables outside Village Coffee', -2.82, -8.14],
    ['In the roadway just north of his cab', ...nextTo('sal', 1.49, -2.79)],
    ['On the sidewalk across from Hudson Market', 12.06, 4.83],
    ['At the newsstand', 13.54, -2.52],
    ['On the west sidewalk, short of the corner of Perry Street', -0.03, -14.25],
    ['On the street side of the red coupe', ...nextTo('cherry', -1.45, 0.89)],
  ],
  [
    ['Among the café chairs, at the end nearest the market', -2.338, -4.573, [-1.02, -4.66]],
    ['By the pears in Hudson Market', -5.75, 1.39, door, inside],
    ['In Hudson Market, between the back shelves and the deli counter', -9.86, 4.04, door, inside, [-7.18, 5.73], [-9.86, 5.73]],
    ['Behind the chalkboard outside Hudson Market', -2.82, 2.86, [-2.36, 3.57]],
    ['At the wheel of the bicycle outside Hudson Market', 0.275, 3.79],
    ['At the rear wheel of his cab, on the curb side', ...nextTo('sal', -1.061, 1.56)],
    ['At the newsstand, on the magazine side', 12.4, -0.28],
    ['Beside the fire hydrant outside the Night Owl', plugs[1][0] + 0.402, plugs[1][1] + 0.214],
  ],
  [
    [
      'Through the gnawed hole in the baseboard behind the deli case at Hudson Market',
      -11.6,
      4.43,
      door,
      inside,
      [-7.33, 5.56],
      [-10.4, 5.56],
      hole,
      enter,
    ],
    ['In the planter outside Village Coffee, among the mushrooms', -3.045, -6.57, [-2.25, -6.5]],
    ['Under the newspaper rack at the newsstand', 13.26, -0.91, [12.33, -1]],
    ['Under his own cab, below the engine', ...nextTo('sal', 0.1, -0.56)],
    ['At the leg of the last café chair before Perry Street', -1.646, -11.731, [-1.12, -11.58]],
    ['Under the other cab, 2S41, at the east curb', ...nextTo('uptown', 0.141, -0.02)],
  ],
];
let sal,
  spot,
  difficulty = 0,
  size = 0,
  stature = 1.75,
  yaw = 0.239,
  pitch = 0.024;
let paused = false,
  won = false,
  ready = false,
  playing = false,
  seconds = 0,
  hints = 0,
  directions,
  lastRouteCheck = 0,
  guide = false,
  notification;
let markRoute,
  updateStreet,
  updateDetails,
  last = 0,
  clock = 0,
  characterTime = 0,
  streetMotion = true,
  stride = 0,
  quality = 1,
  slow = 0;
let joyX = 0,
  joyZ = 0;
const keys = new Set(),
  clamp = (x, l, h) => Math.min(h, Math.max(l, x));
const time = () => [(seconds / 60) | 0, seconds % 60 | 0].map((n) => String(n).padStart(2, '0')).join(':');

let feet = 0,
  celebrateUntil = 0;
const cells = new Map();
function indexBlock() {
  for (const b of solids)
    for (let x = Math.floor(b.min.x - 0.31); x <= Math.floor(b.max.x + 0.31); x++)
      for (let z = Math.floor(b.min.z - 0.31); z <= Math.floor(b.max.z + 0.31); z++) {
        const key = x * 128 + z;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(b);
      }
  for (const spot of upstairsHides) {
    const { i, left } = address(spot[1], spot[2]);
    spot[0] += ', ' + (46 + 2 * i + Number(!left)) + ' Hudson, ' + storeys[floorIndex(spot.floor)];
  }
  hides.forEach((a, d) => {
    pairWithWitnesses(a, curbWitnesses[d]);
    pairWithWitnesses(shopHides[d], shopWitnesses[d]);
    pairWithWitnesses(
      upstairsHides.filter((s) => (s.difficulty ?? 2) === d),
      upstairsWitnesses[d],
    );
    a.push(...shopHides[d]);
  });
  pairWithWitnesses(streetHides, streetWitnesses);
  hides[2].push(...streetHides);
  for (const target of upstairsHides) hides[target.difficulty ?? 2].push(target);
  const offset = hides.map((s) => s.length);
  additionalHides(hides);
  hides.forEach((a, d) => pairWithWitnesses(a.slice(offset[d]), beyondWitnesses[d]));
  for (const [d, choices] of hides.entries()) for (const spot of choices) spot.clearance = heights[d];
  hidingPlaces(hides[2]);
}
let notePlace;
function notify(text, ms = 4000) {
  notePlace =
    text === 'Back on Hudson Street.'
      ? 'Hudson Street0'
      : text.startsWith('Aim the')
        ? $('h1').textContent + floorIndex(feet)
        : null;
  clearTimeout(notification);
  $('#note').classList.remove('sighting');
  $('#note').textContent = text;
  $('#note').hidden = false;
  notification = setTimeout(() => ($('#note').hidden = true), ms);
}
function reset() {
  lineReset();
  lens.cut = true;
  zoomStep = -1;
  $('#aim').classList.remove('zoomed');
  strideMotion.cancel();
  climb.cancel();
  feet = 0;
  yaw = 0.239;
  pitch = 0.024;
  stature = heights[0];
  size = 0;
  clearKeys();
  eye.position.set(-0.474, 1.621, 9.43);
  eye.rotation.set(pitch, yaw, 0, 'YXZ');
  syncSize();
  directions = null;
}
function syncSize() {
  lens.height = stature;
  $('#minus').disabled = size === heights.length - 1;
  $('#plus').disabled = size === 0;
  $('#ratio').textContent = ['1.75 m', '34 cm', '7 cm', '8 mm'][size];
  audio.depth(size);
}
// Face a usable approach, including at the scale of a watch case. A wide
// corridor wins over a long narrow slit. Keep the same pose on replay.
function approachAngle(x, z, y, h, point) {
  if (Array.isArray(point)) {
    const [u, v] = point;
    const span = Math.hypot(u - x, v - z);
    const f = Math.min(1, (h * 4.2) / Math.max(0.001, span));
    if (span > h * 0.74 && clear(fits, [x, z, y], [x + (u - x) * f, z + (v - z) * f], h))
      return Math.atan2(u - x, v - z);
  }
  const rays = Array.from({ length: 48 }, (_, j) => {
    const angle = (j * Math.PI) / 24;
    const dx = Math.sin(angle) * h * 0.171,
      dz = Math.cos(angle) * h * 0.171;
    let i = 1,
      a = y;
    for (; i <= 24; i++) {
      if (!fits(x + dx * i, z + dz * i, h, a)) break;
      a = footing(x + dx * i, z + dz * i, a, h);
      if (Math.abs(a - y) > 0.49 * h) break;
    }
    return i;
  });
  let best = -Infinity,
    angle = 0;
  for (let j = 0; j < 48; j++) {
    const sample = (n) => rays[(n + 48) % 48];
    let openness = sample(j) * 5;
    for (let k = 1; k < 6; k++) openness += (6 - k) * 0.24 * (sample(j - k) + sample(j + k));
    const a = (j * Math.PI) / 24;
    const path = Math.atan2(-0.474 - x, 9.43 - z);
    openness += Math.cos(a - path) * 0.069;
    if (openness > best) {
      best = openness;
      angle = a;
    }
  }
  return angle;
}
function newRound(d, forced) {
  const choices = hides[d].filter((p) => p !== spot);
  spot = forced || choices[Math.floor(Math.random() * choices.length)];
  difficulty = d;
  hints = seconds = 0;
  hintButton(0);
  guide = playing = won = false;
  document.body.classList.remove('unframed');
  $('#timer span').textContent = '00:00';
  $('#mode').textContent = modes[d];
  $('#guide').hidden = true;
  $('#bars').innerHTML = [0, 1, 2]
    .map((n) => '<b style="height:' + (5 + 4 * n) + 'px;opacity:' + (n <= d ? 1 : 0.34) + '"></b>')
    .join('');
  $('#note').hidden = true;
  const [, x, z] = spot,
    h = sizes[d];
  const level = elevation(x, z, spot.floor ?? 0);
  spot.facing ??= approachAngle(x, z, level, heights[d], spot.at(-1));
  sal.place(x, level, z, h, spot.facing);
  reset();
  resume();
  if (d) notify(rules[d]);
}
// World units are metres. The player is a vertical capsule approximated by a
// footprint and a height interval. Resolve the two axes separately to slide.
function floorAt(x, z, from, h) {
  const base =
    lineFloor(x, z, from, h) ??
    railFloor(x, z, from, h) ??
    excavation(x, z, from, h) ??
    basementFloor(x, z, from, h) ??
    underfoot(x, z, from, h) ??
    surfaceAt(x, z, from, h, elevation(x, z, from));
  return h < 0.11 && base === -0.12 ? base + markHeight(x, z) : base;
}
function footing(x, z, from, h) {
  const base = floorAt(x, z, from, h);
  return fineFooting(x, z, base, h);
}
function fits(x, z, h, from = 0) {
  const r = 0.157 * h,
    base = floorAt(x, z, from, h),
    y = fineFooting(x, z, base, h);
  if (!Number.isFinite(y)) return false;
  if (Math.abs(y - from) > 0.161) return false;
  // Back courts are open air at apartment height.
  if (y >= floors[1] && y < floors[4] && (x < -15.02 || x > 26.37 || z > 17 || z < -23)) return false;
  if (base === floors[3] && !fitsAttic(address(x, z), h)) return false;
  if (y > 11.29 && (floorIndex(y) === 4 || onSlate(address(x, z), y)) && !safeRoof(address(x, z), h))
    return false;
  const nearby = cells.get(Math.floor(x) * 128 + Math.floor(z));
  if (!fineFits(x, z, y, h, base)) return false;
  if (!nearby) return true;
  for (const { min, max } of nearby) {
    if (
      x <= min.x - r ||
      x >= max.x + r ||
      z <= min.z - r ||
      z >= max.z + r ||
      max.y <= y + 0.002 ||
      min.y >= y + h
    )
      continue;
    return false;
  }
  return true;
}
function resizeBody(step) {
  if (!ready || won || paused) return;
  if (climb.active || falling()) {
    notify('Finish climbing to change size.', 1450);
    return;
  }
  const n = clamp(size + step, 0, heights.length - 1);
  if (n === size) return;
  if (strideMotion.busy) {
    strideMotion.cancel();
    feet = footing(eye.position.x, eye.position.z, feet, stature);
  }
  if (!fits(eye.position.x, eye.position.z, heights[n], feet)) {
    notify(
      step < 0
        ? 'There’s no room to grow here. Step into the open first.'
        : 'Step into the open before shrinking.',
      2400,
    );
    return;
  }
  size = n;
  directions = null;
  syncSize();
  playing = true;
  audio.travel(step < 0);
  // The reminder has done its work once the visitor grows.
  if (step < 0 && $('#note').textContent.endsWith('Press E to grow.')) $('#note').hidden = true;
}
// A narrowed view for reading what is across the room. Two quick clicks on
// nothing in particular, or one click with two fingers, open and close it.
// The wheel changes its power while it is open.
const wide = 66,
  powers = [3, 5.2, 9],
  centre = new T.Vector2();
let zoomStep = -1;
const fovFor = (power) => (Math.atan(Math.tan((wide * Math.PI) / 360) / power) * 360) / Math.PI;
function zoom(step) {
  if (!ready || won || paused) return;
  zoomStep = clamp(step, -1, powers.length - 1);
  playing = true;
  $('#aim').classList.toggle('zoomed', zoomStep >= 0);
  $('#aim').dataset.power = zoomStep >= 0 ? '×' + Math.round(powers[zoomStep]) : '';
}
const sight = new T.Vector3();
function easeZoom(dt) {
  const target = zoomStep < 0 ? wide : fovFor(powers[zoomStep]);
  if (eye.fov !== target) {
    eye.fov = reduced || Math.abs(eye.fov - target) < 0.02 ? target : eye.fov + (target - eye.fov) * (1 - Math.exp(-dt * 11));
    lens.zoom = Math.tan((wide * Math.PI) / 360) / Math.tan((eye.fov * Math.PI) / 360);
  }
  // Prints are kept coarse until someone is near enough to read them. A
  // zoomed eye reads from across the room, so say where it is looking.
  if (zoomStep < 0) {
    lens.reading = null;
    return;
  }
  eye.updateMatrixWorld();
  ray.setFromCamera(centre, eye);
  const { origin, direction } = ray.ray;
  let far = direction.y < -0.001 ? (origin.y - feet) / -direction.y : 9;
  for (const b of solids) if (ray.ray.intersectBox(b, hit)) far = Math.min(far, hit.distanceTo(origin));
  lens.reading = ray.ray.at(Math.min(far, 9), sight);
}
function look(dx, dy) {
  // An eye at a door viewer sees what the viewer shows; a glass on a
  // mount can be steered a little.
  if (peep.on) return peep.turn(dx, dy);
  // The same sweep of the hand covers less of a magnified picture.
  dx /= lens.zoom;
  dy /= lens.zoom;
  yaw -= dx;
  pitch = clamp(pitch - dy, -1.515, 1.515);
  eye.rotation.set(pitch, yaw, 0, 'YXZ');
  playing = true;
}
function move(dt) {
  const p = eye.position,
    h = heights[size],
    cm = Math.max(stature, h);
  if (stature < h && !fits(p.x, p.z, h, feet)) {
    size = Math.min(heights.length - 1, size + 1);
    syncSize();
    return;
  }
  stature += (h - stature) * (1 - Math.exp(-dt * 10));
  if (Math.abs(h - stature) < 0.001) stature = h;
  if (falling()) {
    strideMotion.cancel();
    feet = fall(p, dt);
    p.y = feet + stature * 0.923;
    return;
  }
  const turn = +keys.has('ArrowRight') - keys.has('ArrowLeft'),
    tilt = +keys.has('ArrowDown') - keys.has('ArrowUp');
  if (turn || tilt) look(dt * turn * 1.94, dt * tilt * 1.59);
  if (climb.active) {
    feet = climb.travel(p, dt, stature, !reduced);
    p.y = feet + stature * 0.923;
    directions = null;
    if (shrunk && !climb.active) {
      shrunk = false;
      if (feet > -0.4) notify('Back on the street. Press E to grow.', 3600);
    }
    return;
  }
  shrunk = false;
  // The railway at 45 carries a rider and moves anyone small off the line.
  const carried = trainStep(p, feet, cm, dt, fits, footing, audio);
  if (carried) {
    if (strideMotion.busy) strideMotion.cancel();
    feet = carried.feet;
    if (carried.turn) look(-carried.turn, 0);
  }
  const strafe = +keys.has('KeyD') - keys.has('KeyA') + joyX;
  const forward = +keys.has('KeyW') - keys.has('KeyS') + joyZ;
  const moving = !strideMotion.busy && !!(strafe || forward);
  if (moving) {
    let speed =
      Math.min(3.17, 0.224 * Math.min(1, stature / 0.07) + 1.65 * stature) *
      (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2 : 1);
    // The long copper runs carry a tailwind between stations.
    if (feet < -0.151 && feet > -0.39 && Math.abs(p.z - crossing) < 0.02 && branchDistance(p.x) > 0.017) {
      const ends = Math.min(branchDistance(p.x), Math.abs(p.x - hatchX));
      speed *= 2.2 + 38 * T.MathUtils.smoothstep(ends, 0.094, 0.85);
    } else if (feet === invert) {
      const { offset: stationDistance, d } = station(p.x, p.z);
      const offset = Math.min(stationDistance, Math.abs(p.z - crossing));
      if (Math.abs(d - track) < 0.022) speed *= 2 + 30 * T.MathUtils.smoothstep(offset, 0.13, 0.68);
      else speed *= 1.65;
    }
    const dist = (dt * speed) / Math.max(1, Math.hypot(strafe, forward));
    const n = Math.ceil((speed * dt) / (0.091 * cm));
    const x = ((Math.cos(yaw) * strafe - Math.sin(yaw) * forward) * dist) / n;
    const z = ((-Math.sin(yaw) * strafe - Math.cos(yaw) * forward) * dist) / n;
    const anchor = sal.position,
      clearance = 0.157 * cm + 0.114 * sal.scale.y;
    const away = (x, z) =>
      feet >= anchor.y + sal.scale.y ||
      feet + cm <= anchor.y ||
      Math.hypot(x - anchor.x, z - anchor.z) > clearance ||
      Math.hypot(x - anchor.x, z - anchor.z) > Math.hypot(p.x - anchor.x, p.z - anchor.z);
    const advance = (u, v) => {
      if (!away(u, v) || !fits(u, v, cm, feet)) return;
      const next = footing(u, v, feet, cm);
      if (strideMotion.begin(p, u, v, feet, next, cm)) {
        feet = next;
        return true;
      }
      p.x = u;
      p.z = v;
      feet = next;
    };
    for (let i = 0; i < n; i++) {
      if (z && feet > -2.12 && feet < -1.72 && p.x > 11.497 && p.x < 12.05 && p.z > 10.436 && p.z < 12.454) {
        const [mid, y] = stem(p.z + z);
        if (
          Math.abs(y + 0.021 - feet) < 0.046 &&
          Math.abs(p.x - mid) < 0.027 &&
          advance(p.x + clamp(mid - p.x, -Math.abs(z) * 0.75, Math.abs(z) * 0.75), p.z)
        )
          break;
      }
      const steer = cm < 0.012 && feet <= 0 ? steerPost(p.x, p.z, feet, x) : 0;
      if (steer && advance(p.x, p.z + steer)) break;
      if ((x && advance(p.x + x, p.z)) || (z && advance(p.x, p.z + z))) break;
    }
    const greeting = greetManny(p.x, p.z);
    if (greeting) notify(greeting, 4800);
    stride += (dist * 6.6) / stature;
    playing = true;
  }
  feet = lineTick(p, feet, cm, dt, clock) ?? feet;
  const bob = moving && !reduced ? 0.009 * Math.sin(stride) : 0;
  p.y = strideMotion.tick(p, dt, feet, stature) + stature * (0.923 + bob);
  eye.near = Math.min(0.078, stature * 0.113);
  easeZoom(dt);
  eye.updateProjectionMatrix();
  climb.approach(p, feet, yaw, cm, fits, withinReach(eye)?.title ?? railPrompt(p, feet, cm));
  const { depth, i, left, u } = address(p.x, p.z);
  // The heading is for finding your way and nothing else. It gives what
  // the view cannot: which house, which floor, whose door, the way you would
  // say it on the phone ("outside 48", "behind 47", "44, 2nd floor,
  // Ellison"). It never names the thing you are standing in. Below ground
  // it uses the names of the people who work there.
  const number = 46 + 2 * i + Number(!left),
    house = number + ' Hudson, ';
  const name = inLocal(feet)
    ? platformName(p.x, p.z, feet)
    : inCellar(feet)
      ? 'Under 45 Hudson'
      : below(p.x, feet)
        ? feet < -0.157
          ? 'The Pneumatic, Cross Post'
          : 'The Pneumatic, under ' + number
        : depth > 11.02 && feet < 0.25
          ? 'Behind ' + number + ' Hudson'
          : inHall({ depth, i, left, u }, feet)
            ? house + storeys[floorIndex(feet)]
            : depth > 0
              ? feet >= floors[4] || onSlate({ i, left, depth }, feet)
                ? house + 'roof'
                : feet > 3
                  ? apartmentName(i, left, u, depth, feet)
                  : storeInfo(i, left).name
              : p.z > 17.2
                ? 'Hudson at Charles Street'
                : p.z < -23.2
                  ? 'Hudson at Perry Street'
                  : depth > -5.3
                    ? 'Outside ' + number + ' Hudson'
                    : 'Hudson Street';
  if ($('h1').textContent !== name) $('h1').textContent = name;
  if (notePlace && notePlace !== name + floorIndex(feet)) {
    $('#note').hidden = true;
    notePlace = null;
  }
}
function hintButton(stage) {
  const button = $('#hint');
  const title = ['Ask a neighbor', 'Name the place', 'Show the way', 'Hide the way'][stage];
  button.title = title + ' (H)';
  button.setAttribute('aria-label', title);
  button.querySelector('span').textContent = ['Hint', 'Place', 'Route', 'Hide'][stage];
}
function hint() {
  if (!ready || won || paused) return;
  playing = true;
  document.body.classList.remove('unframed');
  if (guide) {
    $('#guide').hidden = true;
    guide = false;
    directions = null;
    $('#note').hidden = true;
    hintButton(2);
    return;
  }
  hints = Math.min(hints + 1, 3);
  hintButton(hints);
  if (hints === 1) {
    const [who, line] = spot.sighting;
    notify('“' + line + '”', 8200);
    const source = document.createElement('span');
    source.textContent = who;
    source.className = 'speaker';
    const note = $('#note');
    note.prepend(source);
    note.classList.add('sighting');
  } else if (hints === 2) {
    const size = difficulty === 2 ? 'Try 7 cm.' : difficulty === 1 ? 'Try 34 cm.' : '';
    notify(spot[0] + (size ? ' · ' + size : ''), 6700);
  } else {
    guide = true;
    $('#guide').hidden = false;
    notify('The arrow leads to Sal. Aim at him and press F, or tap him.', 3800);
  }
}
function updateGuide() {
  if (!guide) return;
  const p = eye.position,
    here = [p.x, p.z, feet],
    h = heights[size],
    now = performance.now();
  if (climb.active) {
    $('#guide').textContent = climb.crossing
      ? 'Climbing…'
      : climb.mast
        ? 'Return to the sidewalk'
        : 'Return to the roof';
    return;
  }
  const wayBack = basementRoute(p.x, p.z, feet) ?? returnVia(p.x, p.z, feet);
  if (wayBack || below(p.x, feet)) {
    const [x, z, via] = wayBack || tunnelGuide(p.x, p.z);
    const angle = Math.atan2(x - p.x, p.z - z) + yaw;
    $('#guide').textContent =
      ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8] +
      '  ' +
      (via || 'Up to the shop');
    directions = null;
    return;
  }
  const goal = [spot[1], spot[2], elevation(spot[1], spot[2], spot.floor ?? 0)];
  const stale = directions && now - lastRouteCheck > 560;
  if (stale) lastRouteCheck = now;
  if (!directions || (stale && !clear(fits, here, directions[0], heights[2]))) {
    directions = route(fits, p.x, p.z, feet, h, spot) || spot.slice(3);
    directions.push(goal);
    lastRouteCheck = now;
  }
  while (directions.length > 1) {
    const [x, z, y = 0] = directions[0];
    if (Math.abs(feet - y) > 0.32 || Math.hypot(x - p.x, z - p.z) > Math.max(0.056, h * 0.21)) break;
    if (!clear(fits, here, directions[1], heights[2])) break;
    directions.shift();
  }
  const [x, z] = directions[0],
    final = directions.length === 1,
    d = Math.hypot(x - p.x, z - p.z);
  const angle = Math.atan2(x - p.x, p.z - z) + yaw;
  const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
    ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
  ];
  const shrink =
    (final && size < difficulty && d < 1.3) || (size < 2 && !clear(fits, here, directions[0], h));
  const label = shrink ? 'Shrink' : final ? 'Sal' : 'This way';
  const text =
    arrow +
    '  ' +
    label +
    (final ? '  ·  ' + (d < 1 ? Math.round(d * 100) + ' cm' : d.toFixed(1) + ' m') : '');
  if ($('#guide').textContent !== text) $('#guide').textContent = text;
}
const ray = new T.Raycaster(),
  hit = new T.Vector3();
// Some ways out are only wide enough for a smaller visitor. Taking one
// shrinks a taller visitor first. Nobody is left below for being tall.
let shrunk = false;
function use(u = 0, v = 0) {
  if (won || paused || !ready) return false;
  playing = true;
  if (climb.engage()) {
    if (climb.fit < heights[size]) {
      while (climb.fit < heights[size]) size++;
      directions = null;
      shrunk = true;
      syncSize();
      audio.travel(false);
    }
    return true;
  }
  const ridden = railUse(eye.position, feet, heights[size], fits, footing, notify);
  if (ridden !== undefined) {
    strideMotion.cancel();
    feet = ridden;
    return true;
  }
  return tag(u, v) || activate(eye, u, v, audio, touched(withinReach(eye, u, v), notify));
}
$('#climb').onclick = () => {
  use();
  $('#climb').blur();
};
// Debug mode: B files a note about the view, with its place and a picture.
fieldNotes({
  view,
  redraw: () => draw(clock),
  held: () => paused,
  say: notify,
  hold(on) {
    paused = on;
    clearKeys();
    if (on && document.pointerLockElement) document.exitPointerLock();
    audio.pause(on);
    last = performance.now();
  },
  facts(full) {
    const p = eye.position;
    const f = { x: p.x, y: feet, z: p.z, yaw, pitch, n: size, size: $('#ratio').textContent, place: $('h1').textContent, clock };
    if (!full) return f;
    // The nearest wall, piece of furniture or floor under the centre dot.
    eye.updateMatrixWorld();
    ray.setFromCamera(new T.Vector2(0, 0), eye);
    const { origin, direction } = ray.ray;
    let far = direction.y < -0.001 ? (origin.y - feet) / -direction.y : Infinity;
    for (const b of solids) if (ray.ray.intersectBox(b, hit)) far = Math.min(far, hit.distanceTo(origin));
    const at = far < 300 ? ray.ray.at(far, new T.Vector3()) : null;
    return {
      ...f,
      at: at && [at.x, at.y, at.z, far],
      mode: modes[difficulty],
      hide: spot?.[0],
      search: time(),
      hints,
      won,
      sound: $('#audio').title === 'Mute sound', heard: audio.heard(),
      motion: streetMotion,
      focus: lens.enabled,
      quality,
      climbing: climb.active,
    };
  },
});
function tag(u = 0, v = 0) {
  if (won || paused || !ready || below(eye.position.x, feet)) return false;
  playing = true;
  eye.updateMatrixWorld();
  sal.updateMatrixWorld();
  ray.setFromCamera(new T.Vector2(u, v), eye);
  const impact = ray.intersectObject(sal, false)[0];
  if (!impact || !sal.visible || Math.abs(feet - (spot.floor ?? 0)) > 0.5) return false;
  // The same physical walls that block the player block a tag, even if
  // the aim ray happens to intersect Sal behind them.
  for (const b of solids)
    if (ray.ray.intersectBox(b, hit) && hit.distanceTo(eye.position) < impact.distance - 0.005) return false;
  if (impact.distance > sizes[difficulty] * 8.6 + 0.37) {
    notify('Too far to tag him. Go closer.', 1800);
    return true;
  }
  if (size < difficulty) {
    notify('You are too big to tag him. Press Q to shrink.', 2400);
    return true;
  }
  won = true;
  mark('found', { difficulty, seconds, hints, size });
  $('#note').hidden = $('#guide').hidden = true;
  climb.cancel();
  firstEvening();
  audio.win();
  sal.celebrate();
  clearKeys();
  celebrateUntil = performance.now() + 2140;
  return true;
}
function resize() {
  eye.aspect = innerWidth / innerHeight;
  eye.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, Math.sqrt(2150000 / (innerWidth * innerHeight))) * quality,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
// A fault in one part of a frame costs that part, never the picture or the
// controls. Each part reports its first fault. The loop itself cannot stop.
const faults = new Set();
function attempt(part, run) {
  try {
    run();
  } catch (err) {
    if (faults.has(part)) return;
    faults.add(part);
    console.error('Searching for Sal: a fault in ' + part + ' (reported once).', err);
  }
}
function frame(now) {
  const dt = clamp((now - last) * 0.001, 0, 0.075);
  try {
    if (!paused && !document.hidden) {
      if (playing && !won) seconds += clamp((now - last) * 0.001, 0, 0.25);
      const value = time();
      if ($('#timer span').textContent !== value) $('#timer span').textContent = value;
      if (!won) {
        attempt('movement', () => move(dt));
        attempt('the guide', updateGuide);
        attempt('achievements', () =>
          featsTick({ x: eye.position.x, z: eye.position.z, eye: eye.position.y, feet, size, h: heights[size], place: $('h1').textContent, yaw, pitch, clock }),
        );
      } else if (now > celebrateUntil) show('win');
      // Simulated street time and perceived time separate as you shrink.
      // Keep movement, the search timer and Sal's response in real seconds.
      const rate = cityRate(stature);
      attempt('the lamps', () => photocells(dt, reduced));
      if (streetMotion) clock += dt * rate;
      characterTime += dt * (won ? 1 : rate);
      attempt('sound', () => audio.listen(eye.position, feet, rate, yaw, clock, streetMotion));
      attempt('the route', () =>
        markRoute(
          guide && !won && !climb.active && !below(eye.position.x, feet) ? directions : null,
          feet,
          stature,
          footing,
        ),
      );
      attempt('close detail', () => updateDetails(feet));
      attempt('the news', () => bulletin(clock, eye.position));
      attempt('street life', () => updateStreet(clock, characterTime, streetMotion));
      lens.height = stature;
      lens.quality = quality;
      const stepBack = peep.on && peep.aim();
      draw(clock);
      if (stepBack) stepBack();
      // Resolution reduction only after sustained slow frames, not during shader startup.
      if (playing && quality > 0.64) {
        slow = Math.max(0, slow + (now - last > 39 ? 1 : -2));
        if (slow > 85) {
          quality *= 0.84;
          resize();
          slow = 0;
        }
      }
    }
  } finally {
    last = now;
    requestAnimationFrame(frame);
  }
}
function clearKeys() {
  keys.clear();
  joyX = joyZ = 0;
  $('#stick div').style.transform = '';
}
function resume() {
  menu.close();
  paused = false;
  clearKeys();
  audio.pause(false);
  last = performance.now();
}
function show(which) {
  if (!ready || (won && which !== 'win')) return;
  paused = true;
  clearKeys();
  if (document.pointerLockElement) document.exitPointerLock();
  if (!won) audio.pause(true);
  const content = $('#content');
  const row = (act, label, symbol) =>
    '<button class="row" data-do="' + act + '">' + icon(symbol) + label + '</button>';
  const primary = (act, label) => '<button class="wide gold" data-do="' + act + '">' + label + '</button>';
  $('#close').hidden = won;
  if (which === 'menu') {
    content.innerHTML =
      '<h2>Paused</h2>' +
      row('play', 'Resume', 'play') +
      row('new', 'New hiding place', 'shuffle') +
      row('level', 'Difficulty · ' + modes[difficulty], 'levels') +
      row('home', 'Back to where you started', 'back') +
      row('feats', 'Achievements · ' + tally().join(' of '), 'scroll') +
      row('motion', 'Street motion · ' + (streetMotion ? 'On' : 'Off'), 'clock') +
      row('lens', 'Close focus · ' + (lens.enabled ? 'On' : 'Off'), 'focus') +
      row('help', 'How to play', 'question');
  } else if (which === 'level') {
    content.innerHTML =
      '<h2>Difficulty</h2><p>Each one starts a new search.</p>' +
      modes
        .map(
          (name, i) =>
            '<button data-do="' +
            i +
            '" class="row ' +
            (i === difficulty ? 'selected' : '') +
            '"><span>' +
            name +
            '<small>' +
            rules[i] +
            '</small></span></button>',
        )
        .join('');
  } else if (which === 'feats') {
    content.innerHTML = featsPage() + primary('menu', 'Back');
  } else if (which === 'help') {
    content.innerHTML =
      '<h2>Searching for Sal</h2><p>Sal drives the yellow cab at the curb outside the coffee shop. He is somewhere on this block, in a yellow checked shirt and a flat cap. ' +
      rules[difficulty] +
      '</p><p><strong>Walk</strong> with WASD, run with Shift. Click to take the mouse for looking, Esc to let it go or to pause. You can also drag, or turn with the arrow keys.</p>' +
      '<p><strong>Q</strong> makes you smaller and <strong>E</strong> larger: 1.75 m, 34 cm, 7 cm, 8 mm. The street’s clock runs slower the smaller you are. At 7 cm you pass under a door. At 8 mm you fit the gap behind a baseboard.</p>' +
      '<p><strong>Z</strong>, a double click or a right click narrows the view for reading something across a room. The wheel changes its power. Do the same again to open it out.</p>' +
      '<p><strong>F</strong> or a click uses whatever the dot is on: a door, a light switch, a lamp, a ladder, a bell, the payphone. Tag Sal the same way. You have to be his size or smaller.</p>' +
      '<p><strong>H</strong> asks a neighbor. A second press names the place, a third draws the way and a fourth hides it. V hides this frame, R takes you back to where you started and M is the sound.</p>' +
      '<p>On a touchscreen, walk with the left pad, swipe to look and tap to use or to tag.</p>' +
      primary('play', 'Resume');
  } else {
    content.innerHTML =
      '<div class="win"><img src="' +
      art.sal +
      '" alt="Sal"><h2>You found Sal.</h2><p><strong>' +
      spot[0] +
      '</strong></p><p>' +
      time() +
      ' on ' +
      modes[difficulty] +
      ', with ' +
      (hints ? hints : 'no') +
      ' hint' +
      (hints === 1 ? '' : 's') +
      '.</p>' +
      primary('new', 'Play again') +
      (difficulty < 2 ? row(String(difficulty + 1), 'Try ' + modes[difficulty + 1], 'levels') : '') +
      '</div>';
  }
  if (!menu.open) menu.showModal();
  menu.setAttribute('aria-label', content.querySelector('h2').textContent);
  content.querySelector('button').focus();
}
menu.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (!won) resume();
});
menu.onclick = (e) => {
  const a = e.target.closest('[data-do]')?.dataset.do;
  if (a === 'play') resume();
  else if (a === 'new') newRound(difficulty);
  else if (a === 'motion') {
    streetMotion = !streetMotion;
    show('menu');
    $('#content [data-do="motion"]').focus();
  } else if (a === 'lens') {
    lens.enabled = !lens.enabled;
    show('menu');
    $('#content [data-do="lens"]').focus();
  } else if (a === 'home') {
    reset();
    resume();
  } else if (a === 'help' || a === 'level' || a === 'feats' || a === 'menu') show(a);
  else if (a !== undefined) newRound(+a);
};
$('#close').onclick = resume;
$('#menu').onclick = () => show('menu');
$('#level').onclick = () => show('level');
$('#minus').onclick = () => {
  unlock();
  resizeBody(1);
};
$('#plus').onclick = () => resizeBody(-1);
$('#hint').onclick = hint;
let heard = false;
function unlock() {
  if (!heard) $('#audio').click();
}
$('#audio').onclick = function () {
  heard = true;
  const active = audio.toggle();
  this.title = active ? 'Mute sound' : 'Enable sound';
  this.setAttribute('aria-label', this.title);
  this.innerHTML = icon(active ? 'sound' : 'mute');
  audio.depth(size);
};
$('#screen').hidden = !document.fullscreenEnabled;
$('#screen').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.onfullscreenchange = () =>
  ($('#screen').innerHTML = icon(document.fullscreenElement ? 'exit' : 'full'));
addEventListener('resize', resize);
addEventListener('blur', clearKeys);
document.onvisibilitychange = () => {
  clearKeys();
  last = performance.now();
  audio.pause(document.hidden || paused);
};
addEventListener('keydown', (e) => {
  if (!ready || won || e.metaKey || e.ctrlKey || e.altKey || paused) return;
  if (/^(Key[WASDQEFH]|Arrow)/.test(e.code)) unlock();
  keys.add(e.code);
  if (e.repeat) return;
  // Walking off, changing size or reaching for the zoom leaves a door viewer.
  if (peep.on && /^(Key[WASDQEZR]|Arrow)/.test(e.code)) peep.on = null;
  if (e.code === 'KeyV') document.body.classList.toggle('unframed');
  if (e.code === 'KeyZ') zoom(zoomStep < 0 ? 0 : -1);
  if (e.code === 'KeyQ') resizeBody(1);
  if (e.code === 'KeyE') resizeBody(-1);
  if (e.code === 'KeyF' && !use()) notify('Aim the dot at a door, a switch or Sal, then press F.', 1900);
  if (e.code === 'KeyH') hint();
  if (e.code === 'KeyR') {
    reset();
    notify('Back on Hudson Street.', 1350);
  }
  if (e.code === 'KeyM') $('#audio').click();
  if (e.code === 'Escape' && !document.pointerLockElement) {
    // Suppress the browser's cancel on the dialog we just opened. A
    // fresh keypress when paused still reaches its native cancel event.
    e.preventDefault();
    show('menu');
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
let wheelTime = 0;
view.onwheel = (e) => {
  e.preventDefault();
  if (performance.now() - wheelTime < 320) return;
  if (zoomStep >= 0) zoom(Math.max(0, zoomStep + (e.deltaY > 0 ? -1 : 1)));
  else resizeBody(e.deltaY > 0 ? -1 : 1);
  wheelTime = performance.now();
};
let drag = null,
  emptyClick = -1e9,
  secondButton = -1e9;
// A click that found nothing to use. Two of them in quick succession zoom.
// The time is the event's own, taken when the button moved: a frame that
// ran long between the two clicks must not pull them apart.
function clickedNothing(e) {
  const now = e?.timeStamp ?? performance.now();
  if (now - emptyClick < 350) {
    emptyClick = -1e9;
    zoom(zoomStep < 0 ? 0 : -1);
  } else emptyClick = now;
}
// A click with two fingers on a trackpad is the second mouse button. Some
// browsers report it as a button press, some as a menu request, some both.
function secondClick(e) {
  e.preventDefault();
  const now = e.timeStamp ?? performance.now();
  if (now - secondButton < 250) return;
  secondButton = now;
  zoom(zoomStep < 0 ? 0 : -1);
}
view.oncontextmenu = secondClick;
view.onpointerdown = (e) => {
  if (e.button === 2) return secondClick(e);
  if (!ready || paused || won || e.button !== 0 || document.pointerLockElement) return;
  unlock();
  playing = true;
  view.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, n: 0 };
};
document.onmousemove = (e) => {
  if (document.pointerLockElement === view && !paused && !won)
    look(e.movementX * 0.0023, e.movementY * 0.0023);
};
view.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId || paused) return;
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  drag.n += Math.hypot(dx, dy);
  drag.x = e.clientX;
  drag.y = e.clientY;
  const s = e.pointerType === 'mouse' ? 0.004 : 0.006;
  look(dx * s, dy * s);
};
view.onpointercancel = () => (drag = null);
view.onpointerup = (e) => {
  if (paused || won || e.button !== 0) return;
  if (document.pointerLockElement === view) {
    if (!use()) clickedNothing(e);
    return;
  }
  if (!drag || e.pointerId !== drag.id) return;
  const click = drag.n < 6;
  drag = null;
  if (!click || use((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)) return;
  clickedNothing(e);
  if (e.pointerType === 'mouse') view.requestPointerLock?.()?.catch(() => notify('Drag to look around.'));
};
document.onpointerlockchange = () => {
  $('#look').textContent = document.pointerLockElement ? 'Mouse to look' : 'Click to look';
  if (!document.pointerLockElement) clearKeys();
};
const stick = $('#stick');
function steer(e) {
  const r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - 48,
    z = e.clientY - r.top - 48;
  const denom = Math.max(32, Math.hypot(x, z));
  joyX = x / denom;
  joyZ = -z / denom;
  $('#stick div').style.transform = 'translate(' + joyX * 29 + 'px,' + -joyZ * 29 + 'px)';
}
stick.onpointerdown = (e) => {
  unlock();
  stick.setPointerCapture(e.pointerId);
  steer(e);
};
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) steer(e);
};
stick.onlostpointercapture = () => {
  joyX = joyZ = 0;
  $('#stick div').style.transform = '';
};
// Building the block takes long enough to need a bar. The work stops
// between stages so the page can draw it. Each stage has its share of the
// whole wait. On a machine with a graphics card most of a first visit goes
// on compiling shaders, so 'Light and shadow' has the largest share, and
// reports its own progress one program at a time.
const bar = $('#loading b'),
  stageName = $('#loading small');
const filled = (f) => (bar.style.transform = 'scaleX(' + clamp(f, 0, 1).toFixed(3) + ')');
// Wait until the page has drawn, or a moment in a tab nobody is looking at.
const breathe = () =>
  new Promise((done) => {
    const late = setTimeout(done, 150);
    requestAnimationFrame(() => {
      clearTimeout(late);
      setTimeout(done);
    });
  });
const buildTimes = [];
async function init() {
  $('.avatar img').src = art.sal;
  listenTo(audio);
  lineSetup({ fits, footing, audio, notify });
  featsUI(document, audio);
  buildTimes.push(['Unpacking', Math.round(performance.now())]);
  const stages = [
    // Every handwriting face is loaded before the first canvas is painted:
    // a sheet drawn before its face arrives keeps the fallback for good.
    ['Paint and paper', 1, async () => (await inkwell(), preload())],
    ['Brick, glass and eight front doors', 12, (part) => block(part)],
    ['The shops', 1, shops],
    [
      'The street',
      3,
      () => {
        street();
        litter();
        pigeons();
        furnishSidewalk();
        washLine();
      },
    ],
    [
      'Under the street',
      1,
      () => {
        underways();
        stationWorks();
        claudecode();
        indexBlock();
      },
    ],
    ['Putting it all in place', 9, finish],
    ['Light and shadow', 60, (part) => warm(part, breathe)],
    [
      'The neighbors',
      13,
      () => {
        atmosphere();
        reflections();
        updateStreet = animateStreet();
        wire(lights, setGlint);
        markRoute = lastSteps();
        updateDetails = streetScale();
        updateDetails(0);
        sal = person('sal', 1.73, 0, 0, 0);
        lens.subject = sal;
        ready = true;
        resize();
        newRound(0);
        draw(0);
      },
    ],
  ];
  const whole = stages.reduce((sum, stage) => sum + stage[1], 0);
  let done = 0;
  for (const [name, share, work] of stages) {
    stageName.textContent = name;
    await breathe();
    const began = performance.now();
    await work(async (part) => {
      filled((done + share * part) / whole);
      await breathe();
    });
    done += share;
    filled(done / whole);
    buildTimes.push([name, Math.round(performance.now() - began)]);
  }
  await breathe();
  buildTimes.push(['In all', Math.round(performance.now())]);
  $('#loading').remove();
  if (matchMedia('(pointer:coarse)').matches) notify('Left pad to walk · Swipe to look · Tap to use or to tag');
  else if (innerWidth < 980) notify('WASD to walk · Q/E to change size · F to use or tag · Z to zoom');
  last = performance.now();
  requestAnimationFrame(frame);
}
const gameReady = init();
gameReady.catch((e) => {
  $('#loading').textContent = 'Could not build the street. ' + e.message;
  console.error(e);
});
