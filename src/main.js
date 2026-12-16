import * as T from 'three';
import { scene, eye, renderer, preload, finish, draw, solids, V } from './render.js';
import { block } from './block.js';
import { shops } from './shops.js';
import { street } from './street.js';
import { animateStreet, person, litter } from './life.js';
import { soundscape } from './sound.js';
import { icon } from './icons.js';

const $ = (s) => document.querySelector(s),
  view = $('#view'),
  menu = $('#panel'),
  audio = soundscape();
const modes = ['Easy', 'Medium', 'Hard'],
  heights = [1.75, 0.34, 0.07],
  sizes = [1.73, 0.316, 0.064];
const rules = [
  'Sal is life-size. Explore the street and the market.',
  'Sal is 32 cm tall. Check around furniture and street corners.',
  'Sal is only 6 cm tall. Shrink to slip inside small spaces.',
];
// Each route ends at Sal. Intermediate waypoints lead around doors and obstacles.
const door = [-3.2, 4.45],
  inside = [-6.17, 4.45],
  hole = [-8.17, 3.4],
  enter = [-8.58, 3.4];
const hides = [
  [
    ['Behind the deli counter', -9.77, 3.39, door, inside, [-7.52, 1.12], [-9.8, 1.1]],
    ['At the rear market shelves', -9.69, -0.85, door, inside, [-6.66, 0.62]],
    ['Near the coffee tables', -2.82, -8.14],
    ['Past the yellow cab', 3.92, -7.16],
    ['Across from the market', 12.06, 4.83],
    ['By the newsstand', 13.54, -2.52],
    ['Near the corner of Perry Street', -0.03, -14.25],
    ['Beside the red sedan', 8.12, 8.14],
  ],
  [
    ['Under a café table', -2.21, -4.65, [-1.02, -4.66]],
    ['Inside the market, by the pears', -5.75, 1.39, door, inside],
    ['Between the back shelves and the counter', -9.86, 4.04, door, inside, [-7.18, 5.73], [-9.86, 5.73]],
    ['Behind the chalkboard', -2.74, 2.57, [-2.36, 3.57]],
    ['Beside a bicycle wheel', 0.275, 3.79],
    ['By the rear wheel of the yellow cab', 2.15, -5.48],
    ['Near the newsstand', 12.4, -0.28],
    ['Beside the fire hydrant across the road', 10.13, -7.85],
  ],
  [
    ['Inside the mouse hole under the deli counter', -9.01, 3.37, door, inside, hole, enter],
    ['Inside the mouse hole, next to the matchbox', -8.69, 2.92, door, inside, hole, enter],
    ['Inside the mouse hole, by the books', -8.89, 3.79, door, inside, hole, enter],
    ['In the café planter, among mushrooms', -3.045, -6.57, [-2.25, -6.5]],
    ['Inside the planter at Village Coffee', -2.935, -6.85, [-2.25, -6.5]],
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
  yaw = 0.24,
  pitch = -0.018;
let paused = false,
  won = false,
  ready = false,
  playing = false,
  seconds = 0,
  hints = 0,
  waypoint = 3,
  guide = false,
  notification;
let updateStreet,
  last = 0,
  clock = 0,
  stride = 0,
  quality = 1,
  slow = 0;
let joyX = 0,
  joyZ = 0;
const keys = new Set(),
  clamp = (x, l, h) => Math.min(h, Math.max(l, x));
const time = () => [(seconds / 60) | 0, seconds % 60 | 0].map((n) => String(n).padStart(2, '0')).join(':');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const floor = (x) => (x > 1.66 && x < 9.64 ? -0.12 : 0);
function notify(text, ms = 4000) {
  clearTimeout(notification);
  $('#note').textContent = text;
  $('#note').hidden = false;
  notification = setTimeout(() => ($('#note').hidden = true), ms);
}
function reset() {
  yaw = 0.24;
  pitch = -0.018;
  stature = heights[0];
  size = 0;
  clearKeys();
  eye.position.set(0.32, 1.621, 9.29);
  eye.rotation.set(pitch, yaw, 0, 'YXZ');
  syncSize();
  waypoint = 3;
}
function syncSize() {
  $('#minus').disabled = size === 2;
  $('#plus').disabled = size === 0;
  $('#ratio').textContent = ['1.75 m', '34 cm', '7 cm'][size];
  audio.depth(size);
}
function newRound(d, forced) {
  const choices = hides[d].filter((p) => p !== spot);
  spot = forced || choices[Math.floor(Math.random() * choices.length)];
  difficulty = d;
  hints = seconds = 0;
  guide = playing = won = false;
  $('#timer span').textContent = '00:00';
  $('#mode').textContent = modes[d];
  $('#guide').hidden = true;
  $('#bars').innerHTML = [0, 1, 2]
    .map((n) => '<b style="height:' + (5 + 4 * n) + 'px;opacity:' + (n <= d ? 1 : 0.34) + '"></b>')
    .join('');
  $('#note').hidden = true;
  const [, x, z] = spot,
    h = sizes[d];
  sal.position.set(x, h / 2 + floor(x), z);
  sal.scale.set(h * 0.502, h, 1);
  sal.shade.position.set(x, floor(x) + 0.003, z);
  sal.shade.scale.set(h * 0.68, h * 0.36, 1);
  reset();
  resume();
  if (d) notify(rules[d]);
}
// World units are metres. The player is a vertical capsule approximated by a
// footprint and a height interval. Resolve the two axes separately to slide.
function fits(x, z, h) {
  const r = 0.157 * h,
    y = floor(x);
  if (z < -16.9 + r || z > 14.2 - r || x > 15.15 - r || x < -11.17 + r) return false;
  if (x < -3.98 - r && !(z < 6.98 - r && z > -2.95 + r)) return false;
  for (const { min, max } of solids) {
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
  const n = clamp(size + step, 0, 2);
  if (n === size) return;
  if (!fits(eye.position.x, eye.position.z, heights[n])) {
    notify('There’s no room to grow here. Step into the open first.', 2400);
    return;
  }
  size = n;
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
  if (stature < h && !fits(p.x, p.z, h)) {
    size = Math.min(2, size + 1);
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
    const speed =
      Math.min(3.17, 0.224 + 1.65 * stature) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2 : 1);
    const dist = (dt * speed) / Math.max(1, Math.hypot(strafe, forward));
    const n = Math.ceil((speed * dt) / (0.091 * cm));
    const x = ((Math.cos(yaw) * strafe - Math.sin(yaw) * forward) * dist) / n;
    const z = ((-Math.sin(yaw) * strafe - Math.cos(yaw) * forward) * dist) / n;
    for (let i = 0; i < n; i++) {
      if (fits(p.x + x, p.z, cm)) p.x += x;
      if (fits(p.x, p.z + z, cm)) p.z += z;
    }
    stride += (dist * 6.6) / stature;
    playing = true;
  }
  const bob = moving && !reduced ? 0.009 * Math.sin(stride) : 0;
  p.y = floor(p.x) + stature * (0.923 + bob);
  eye.near = Math.min(0.029, stature * 0.039);
  eye.updateProjectionMatrix();
  const name =
    p.x < -8.48 && p.x > -9.284 && p.z > 1.8 && p.z < 5 && p.y < 0.3
      ? 'Mouse House'
      : p.x < -4
        ? 'Hudson Market'
        : p.x < -1 && p.z < -3 && p.z > -13
          ? 'Village Coffee'
          : p.x > 12 && Math.abs(p.z + 1) < 2
            ? 'Newsstand'
            : 'Hudson Street';
  if ($('h1').textContent !== name) $('h1').textContent = name;
}
function hint() {
  if (!ready || won || paused) return;
  playing = true;
  hints++;
  if (hints === 1) notify(spot[0] + '. ' + (difficulty === 2 ? 'Try shrinking to 7 cm.' : ''));
  else {
    guide = true;
    $('#guide').hidden = false;
    notify(
      hints === 2
        ? 'Follow the gold arrow. ' + spot[0] + '.'
        : 'The marker leads to Sal. Look up or down and press F to tag him.',
    );
  }
}
function updateGuide() {
  if (!guide) return;
  const p = eye.position;
  while (waypoint < spot.length) {
    const [x, z] = spot[waypoint];
    if (Math.hypot(x - p.x, z - p.z) > (waypoint === spot.length - 1 && difficulty === 2 ? 0.19 : 0.68))
      break;
    waypoint++;
  }
  const [x, z] = spot[waypoint] || [spot[1], spot[2]],
    d = Math.hypot(x - p.x, z - p.z);
  const angle = Math.atan2(x - p.x, p.z - z) + yaw;
  const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
    ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
  ];
  const label =
    difficulty > size && d < 1.3 ? 'Shrink with Q' : waypoint >= spot.length ? 'Sal' : 'This way';
  const text = arrow + '  ' + label + '  ·  ' + (d < 1 ? Math.round(d * 100) + ' cm' : d.toFixed(1) + ' m');
  if ($('#guide').textContent !== text) $('#guide').textContent = text;
}
const ray = new T.Raycaster(),
  hit = new T.Vector3();
function tag(u = 0, v = 0) {
  if (won || paused || !ready) return false;
  playing = true;
  eye.updateMatrixWorld();
  sal.updateMatrixWorld();
  ray.setFromCamera(new T.Vector2(u, v), eye);
  const impact = ray.intersectObject(sal, false)[0];
  if (!impact || !sal.visible) return false;
  // The same physical walls that block the player block a tag, even if
  // the aim ray happens to intersect Sal behind them.
  for (const b of solids)
    if (ray.ray.intersectBox(b, hit) && hit.distanceTo(eye.position) < impact.distance - 0.005)
      return false;
  if (impact.distance > sizes[difficulty] * 8.6 + 0.37) {
    notify('Get a little closer to tag Sal.', 1800);
    return true;
  }
  if (size < difficulty) {
    notify('Shrink to Sal’s scale to tag him. Press Q.', 2400);
    return true;
  }
  won = true;
  audio.win();
  show('win');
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
  const dt = Math.min(0.075, (now - last) * 0.001);
  if (!paused && !document.hidden) {
    if (playing) seconds += Math.min(0.25, (now - last) * 0.001);
    const value = time();
    if ($('#timer span').textContent !== value) $('#timer span').textContent = value;
    move(dt);
    updateGuide();
    if (!reduced) clock += dt;
    updateStreet(clock);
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
  if (!ready) return;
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
      '</p><p><strong>WASD</strong> to walk, Shift to run. Click to capture the mouse, Esc to release it. You can also drag or use the arrow keys to look.</p><p><strong>Q</strong> shrinks you. <strong>E</strong> makes you grow. Try the tiny hole under the deli counter.</p><p>Match Sal’s size or go smaller. Click Sal or aim the dot at him and press <strong>F</strong>. Press H twice for directions, R to return here and M for sound.</p><p>On touchscreens, steer with the left pad, swipe to look and tap Sal to tag him.</p>' +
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
  else if (a === 'home') {
    reset();
    resume();
  } else if (a === 'help' || a === 'level') show(a);
  else if (a !== undefined) newRound(+a);
};
$('#close').onclick = resume;
$('#menu').onclick = () => show('menu');
$('#level').onclick = () => show('level');
$('#minus').onclick = () => resizeBody(1);
$('#plus').onclick = () => resizeBody(-1);
$('#hint').onclick = hint;
$('#audio').onclick = function () {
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
  if (!ready || e.metaKey || e.ctrlKey || e.altKey || paused) return;
  keys.add(e.code);
  if (e.repeat) return;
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
  if (!ready || paused || e.button !== 0 || document.pointerLockElement) return;
  playing = true;
  view.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, n: 0 };
};
document.onmousemove = (e) => {
  if (document.pointerLockElement === view && !paused) look(e.movementX * 0.0023, e.movementY * 0.0023);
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
  finish();
  updateStreet = animateStreet();
  sal = person('sal', 1.73, 0, 0, 0);
  ready = true;
  resize();
  newRound(0);
  draw(0);
  $('#loading').remove();
  if (matchMedia('(pointer:coarse)').matches)
    notify('Left pad to walk · Swipe to look · Tap Sal to tag him');
  else if (innerWidth < 980) notify('WASD to walk · Q/E to change size · F to tag Sal');
  last = performance.now();
  requestAnimationFrame(frame);
}
const gameReady = init();
gameReady.catch((e) => {
  $('#loading').textContent = e.message;
  console.error(e);
});
