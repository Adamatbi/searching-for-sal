import { below, underfoot, station, track, invert, tunnelGuide } from './conduit.js';
import { underways } from './underways.js';
import { greetManny } from './sidewalk.js';
import { furnishSidewalk } from './characters.js';
import { pigeons } from './pigeons.js';
import { streetScale } from './grains.js';
import * as T from 'three';
import { scene, eye, renderer, preload, finish, draw, solids, reflections } from './render.js';
import { block } from './block.js';
import { shops } from './shops.js';
import { street, streetHides } from './street.js';
import { route, clear } from './route.js';
import { address, elevation, world, floors, floorIndex, inHall } from './geography.js';
import { apartmentName, upstairsHides } from './upstairs.js';
import { storeInfo, shopHides } from './interiors.js';
import { atmosphere } from './skyline.js';
import { animateStreet, person, litter } from './life.js';
import { soundscape } from './sound.js';
import { icon } from './icons.js';

const $ = (s) => document.querySelector(s),
  view = $('#view'),
  menu = $('#panel'),
  audio = soundscape();
const modes = ['Easy', 'Medium', 'Hard'],
  heights = [1.75, 0.34, 0.07, 0.008],
  sizes = [1.73, 0.316, 0.064];
const rules = [
  'Sal is life-size. Explore the street and all eight shops.',
  'Sal is 32 cm tall. Look around furniture, street corners and open apartments.',
  'Sal is only 6 cm tall. Shrink to slip inside small spaces.',
];
// Each route ends at Sal. Intermediate waypoints lead around doors and obstacles.
const door = [-3.2, 4.45],
  inside = [-6.17, 4.45],
  hole = [-10.64, 4.46],
  enter = [-11.14, 4.46];
const hides = [
  [
    ['Behind the deli counter', -9.77, 3.39, door, inside, [-7.52, 1.12], [-9.8, 1.1]],
    ['At the rear market shelves', -9.69, -0.85, door, inside, [-6.66, 0.62]],
    ['Near the coffee tables', -2.82, -8.14],
    ['Past the yellow cab', 3.92, -7.16],
    ['Across from the market', 12.06, 4.83],
    ['By the newsstand', 13.54, -2.52],
    ['Near the corner of Perry Street', -0.03, -14.25],
    ['Beside the red coupe', 8.12, 8.14],
  ],
  [
    ['Under a café table', -2.21, -4.65, [-1.02, -4.66]],
    ['Inside the market, by the pears', -5.75, 1.39, door, inside],
    ['Between the back shelves and the counter', -9.86, 4.04, door, inside, [-7.18, 5.73], [-9.86, 5.73]],
    ['Behind the chalkboard', -2.82, 2.86, [-2.36, 3.57]],
    ['Beside a bicycle wheel', 0.275, 3.79],
    ['By the rear wheel of the yellow cab', 2.15, -5.48],
    ['Near the newsstand', 12.4, -0.28],
    ['Beside the fire hydrant across the road', 10.13, -7.85],
  ],
  [
    [
      'In the skirting behind the market’s deli case',
      -11.6,
      4.43,
      door,
      inside,
      [-7.33, 5.56],
      [-10.4, 5.56],
      hole,
      enter,
    ],
    ['In the café planter, among mushrooms', -3.045, -6.57, [-2.25, -6.5]],
    ['Under the newspaper rack across the street', 13.26, -0.91, [12.33, -1]],
    ['Under the first taxi, near the engine', 3.45, -3.35, [2.02, -3.43]],
    ['Under the coffee table by the corner', -1.75, -11.58, [-1.12, -11.58]],
    ['Under the taxi across the street', 8.26, -9.38, [6.72, -9.42]],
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
let updateStreet,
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
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const { name } = storeInfo(i, left);
    spot[0] = spot[0] + ' above ' + name;
  }
  hides.forEach((a, d) => a.push(...shopHides[d]));
  hides[2].push(...streetHides);
  for (const target of upstairsHides) hides[target.difficulty ?? 2].push(target);
}
function notify(text, ms = 4000) {
  clearTimeout(notification);
  $('#note').textContent = text;
  $('#note').hidden = false;
  notification = setTimeout(() => ($('#note').hidden = true), ms);
}
function reset() {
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
  $('#minus').disabled = size === heights.length - 1;
  $('#plus').disabled = size === 0;
  $('#ratio').textContent = ['1.75 m', '34 cm', '7 cm', '8 mm'][size];
  audio.depth(size);
}
function newRound(d, forced) {
  const choices = hides[d].filter((p) => p !== spot);
  spot = forced || choices[Math.floor(Math.random() * choices.length)];
  difficulty = d;
  hints = seconds = 0;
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
  sal.place(x, elevation(x, z, spot.floor ?? 0), z, h);
  reset();
  resume();
  if (d) notify(rules[d]);
}
// World units are metres. The player is a vertical capsule approximated by a
// footprint and a height interval. Resolve the two axes separately to slide.
function footing(x, z, from, h) {
  return underfoot(x, z, from, h) ?? elevation(x, z, from);
}
function fits(x, z, h, from = 0) {
  const r = 0.157 * h,
    y = footing(x, z, from, h);
  if (!Number.isFinite(y)) return false;
  if (Math.abs(y - from) > 0.161) return false;
  const nearby = cells.get(Math.floor(x) * 128 + Math.floor(z));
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
  const n = clamp(size + step, 0, heights.length - 1);
  if (n === size) return;
  if (!fits(eye.position.x, eye.position.z, heights[n], feet)) {
    notify(
      step < 0
        ? 'There’s no room to grow here. Step into the open first.'
        : 'Step clear of the vent before shrinking.',
      2400,
    );
    return;
  }
  size = n;
  directions = null;
  syncSize();
  playing = true;
  audio.travel(step < 0);
}
function look(dx, dy) {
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
  const turn = +keys.has('ArrowRight') - keys.has('ArrowLeft'),
    tilt = +keys.has('ArrowDown') - keys.has('ArrowUp');
  if (turn || tilt) look(dt * turn * 1.94, dt * tilt * 1.59);
  const strafe = +keys.has('KeyD') - keys.has('KeyA') + joyX;
  const forward = +keys.has('KeyW') - keys.has('KeyS') + joyZ;
  const moving = !!(strafe || forward);
  if (moving) {
    let speed =
      Math.min(3.17, 0.224 * Math.min(1, stature / 0.07) + 1.65 * stature) *
      (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2 : 1);
    // The long copper runs carry a tailwind between stations.
    if (feet === invert) {
      const { offset, d } = station(p.x, p.z);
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
      Math.abs(feet - anchor.y + sal.scale.y * 0.5) > 0.2 ||
      Math.hypot(x - anchor.x, z - anchor.z) > clearance ||
      Math.hypot(x - anchor.x, z - anchor.z) > Math.hypot(p.x - anchor.x, p.z - anchor.z);
    for (let i = 0; i < n; i++) {
      if (away(p.x + x, p.z) && fits(p.x + x, p.z, cm, feet)) {
        p.x += x;
        feet = footing(p.x, p.z, feet, cm);
      }
      if (away(p.x, p.z + z) && fits(p.x, p.z + z, cm, feet)) {
        p.z += z;
        feet = footing(p.x, p.z, feet, cm);
      }
    }
    const greeting = greetManny(p.x, p.z);
    if (greeting) notify(greeting, 4800);
    stride += (dist * 6.6) / stature;
    playing = true;
  }
  const bob = moving && !reduced ? 0.009 * Math.sin(stride) : 0;
  p.y = feet + stature * (0.923 + bob);
  eye.near = Math.min(0.078, stature * 0.113);
  eye.updateProjectionMatrix();
  const { depth, i, left, u } = address(p.x, p.z);
  const name = below(p.x, feet)
    ? 'Pneumatic post'
    : inHall({ depth, i, left, u }, feet)
      ? 'Stair hall'
      : depth > 0
        ? feet > 3
          ? apartmentName(i, left, u, depth, feet)
          : storeInfo(i, left).name
        : p.x > 12 && Math.abs(p.z + 1) < 2
          ? 'Newsstand'
          : 'Hudson Street';
  if ($('h1').textContent !== name) $('h1').textContent = name;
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
    return;
  }
  hints++;
  if (hints === 1) notify(spot[0] + '. ' + (difficulty === 2 ? 'Try shrinking to 7 cm.' : ''));
  else {
    guide = true;
    $('#guide').hidden = false;
    notify(
      hints === 2
        ? spot[0] + '. Tap Hint again to hide the arrow.'
        : 'The marker leads to Sal. Look up or down and press F to tag him.',
    );
  }
}
function updateGuide() {
  if (!guide) return;
  const p = eye.position,
    here = [p.x, p.z, feet],
    h = heights[size],
    now = performance.now();
  if (below(p.x, feet)) {
    const [x, z] = tunnelGuide(p.x, p.z);
    const angle = Math.atan2(x - p.x, p.z - z) + yaw;
    $('#guide').textContent =
      ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8] +
      '  Up to the shop';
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
  const text = arrow + '  ' + label + '  ·  ' + (d < 1 ? Math.round(d * 100) + ' cm' : d.toFixed(1) + ' m');
  if ($('#guide').textContent !== text) $('#guide').textContent = text;
}
const ray = new T.Raycaster(),
  hit = new T.Vector3();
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
    notify('Get a little closer to tag Sal.', 1800);
    return true;
  }
  if (size < difficulty) {
    notify('Shrink to Sal’s scale to tag him. Press Q.', 2400);
    return true;
  }
  won = true;
  $('#note').hidden = $('#guide').hidden = true;
  audio.win();
  sal.celebrate();
  clearKeys();
  celebrateUntil = performance.now() + 1420;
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
function frame(now) {
  const dt = clamp((now - last) * 0.001, 0, 0.075);
  if (!paused && !document.hidden) {
    if (playing && !won) seconds += clamp((now - last) * 0.001, 0, 0.25);
    const value = time();
    if ($('#timer span').textContent !== value) $('#timer span').textContent = value;
    if (!won) {
      move(dt);
      updateGuide();
    } else if (now > celebrateUntil) show('win');
    // Simulated street time and perceived time separate as you shrink.
    // Keep movement, the search timer and Sal's response in real seconds.
    const rate = 0.064 + 0.936 * Math.sqrt(stature / heights[0]);
    if (streetMotion) clock += dt * rate;
    characterTime += dt * (won ? 1 : rate);
    audio.listen(eye.position, feet, rate, yaw);
    updateDetails(feet);
    updateStreet(clock, characterTime, streetMotion);
    draw(clock);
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
  last = now;
  requestAnimationFrame(frame);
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
      row('new', 'New hiding spot', 'shuffle') +
      row('level', 'Difficulty · ' + modes[difficulty], 'levels') +
      row('home', 'Return to the start', 'back') +
      row('motion', 'Street motion · ' + (streetMotion ? 'On' : 'Off'), 'clock') +
      row('help', 'How to play', 'question');
  } else if (which === 'level') {
    content.innerHTML =
      '<h2>Difficulty</h2><p>Pick a level to start a new search.</p>' +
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
  } else if (which === 'help') {
    content.innerHTML =
      '<h2>Searching for Sal</h2><p>Find the cabbie in the yellow checks and flat cap. ' +
      rules[difficulty] +
      '</p><p><strong>WASD</strong> to walk, Shift to run. Click to capture the mouse, Esc to release it. You can also drag or use the arrow keys to look.</p><p><strong>Q</strong> shrinks you. <strong>E</strong> makes you grow. Time slows as you shrink. At 8 mm, look for gaps around ovens and baseboards.</p><p>Match Sal’s size or go smaller. Click Sal or aim the dot at him and press <strong>F</strong>. Press H for a clue and again for directions. Press V to hide or show the interface, R to return to the street and M for sound.</p><p>On touchscreens, steer with the left pad, swipe to look and tap Sal to tag him.</p>' +
      primary('play', 'Resume');
  } else {
    content.innerHTML =
      '<div class="win"><img src="' +
      art.sal +
      '" alt="Sal"><h2>You found Sal!</h2><p><strong>' +
      spot[0] +
      '</strong></p><p>' +
      modes[difficulty] +
      ' · ' +
      time() +
      ' · ' +
      hints +
      ' hint' +
      (hints === 1 ? '' : 's') +
      '</p>' +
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
  } else if (a === 'home') {
    reset();
    resume();
  } else if (a === 'help' || a === 'level') show(a);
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
  if (e.code === 'KeyV') document.body.classList.toggle('unframed');
  if (e.code === 'KeyQ') resizeBody(1);
  if (e.code === 'KeyE') resizeBody(-1);
  if (e.code === 'KeyF' && !tag()) notify('Aim the center dot at Sal to tag him.', 1600);
  if (e.code === 'KeyH') hint();
  if (e.code === 'KeyR') {
    reset();
    notify('Back on Hudson Street.', 1350);
  }
  if (e.code === 'KeyM') $('#audio').click();
  if (e.code === 'Escape' && !document.pointerLockElement) show('menu');
});
addEventListener('keyup', (e) => keys.delete(e.code));
let wheelTime = 0;
view.onwheel = (e) => {
  e.preventDefault();
  if (performance.now() - wheelTime < 320) return;
  resizeBody(e.deltaY > 0 ? -1 : 1);
  wheelTime = performance.now();
};
let drag = null;
view.onpointerdown = (e) => {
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
  if (paused || won) return;
  if (document.pointerLockElement === view) {
    tag();
    return;
  }
  if (!drag || e.pointerId !== drag.id) return;
  const click = drag.n < 6;
  drag = null;
  if (!click || tag((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)) return;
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
async function init() {
  $('.avatar img').src = art.sal;
  await preload();
  block();
  shops();
  street();
  litter();
  pigeons();
  furnishSidewalk();
  underways();
  indexBlock();
  finish();
  atmosphere();
  reflections();
  updateStreet = animateStreet();
  updateDetails = streetScale();
  updateDetails(0);
  sal = person('sal', 1.73, 0, 0, 0);
  ready = true;
  resize();
  newRound(0);
  draw(0);
  $('#loading').remove();
  if (matchMedia('(pointer:coarse)').matches) notify('Left pad to walk · Swipe to look · Tap Sal to tag him');
  else if (innerWidth < 980) notify('WASD to walk · Q/E to change size · F to tag Sal');
  last = performance.now();
  requestAnimationFrame(frame);
}
const gameReady = init();
gameReady.catch((e) => {
  $('#loading').textContent = e.message;
  console.error(e);
});
