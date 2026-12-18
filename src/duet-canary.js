// A canary riding on the roof light of Manny's cab. Ruth Ellison on the
// second floor of 44 once made a little film in black paper of a taxicab
// going up Hudson Street at about a block a week, and in the back of the
// cab rode a canary who had got loose in the city and was trying to find
// his way home. As a girl she could whistle a sparrow down off a wire.
// Here is the canary, out of the picture and on the roof of a real cab,
// hopping up and down the sign, cocking his head at the traffic. Come too
// close and he's off into the tree outside the market. Whistle and he
// sings back, and if he's hiding in the tree a whistle brings him home.
import * as T from 'three';
import { add, line, group, shapes, animateParts, eye, pi } from './render.js';
import { lens } from './lens.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { variation } from './street-trees.js';

const { sin, cos, min, max, hypot, atan2, exp } = Math;

// The top of the roof light on Manny's cab (parked at 4.315, -4.14 facing
// downtown); the sign runs across the car, along x.
const roof = new T.Vector3(4.315, 1.651, -4.014);
// Where he goes when frightened: into the crown of the tree by the market.
const hideout = new T.Vector3(1.85, 4.72, -1.72).sub(roof);

const yellow = 0xe8be1e,
  pale = 0xf2d54a,
  olive = 0xc3a019,
  dusk = 0xa48716,
  beak = 0xe2a27c,
  pink = 0xcf9184;

function shapesFor() {
  if (shapes.duetQuill) return;
  // A feather is a ball drawn out to a point at the back.
  const quill = (shapes.duetQuill = new T.SphereGeometry(0.5, 8, 5));
  const p = quill.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.87 + 0.56 * p.getZ(i);
    p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i));
  }
  quill.computeVertexNormals();
  shapes.duetBeak = new T.CylinderGeometry(0.045, 0.5, 1, 8);
}

const ell = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => add('ball', x, y, z, w, h, d, c, 'white', rx, ry, rz);
const quill = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => add('duetQuill', x, y, z, w, h, d, c, 'white', rx, ry, rz);

// The bird stands with his feet at the origin and his beak toward +z.
const neck = new T.Vector3(0, 0.052, 0.024),
  throat = new T.Vector3(0, 0.051, 0.036);

function body() {
  ell(0, 0.034, 0, 0.044, 0.04, 0.074, yellow, -0.45);
  ell(0, 0.028, 0.012, 0.038, 0.034, 0.05, pale, -0.6);
  ell(0, 0.046, 0.016, 0.034, 0.03, 0.036, yellow, -0.2);
  // The tail, three long feathers fanned a little and angled down.
  for (let j = -1; j <= 1; j++) quill(j * 0.006, 0.027, -0.052, 0.013, 0.004, 0.056, j ? olive : dusk, -0.28, j * 0.18);
}
function perchedParts() {
  for (const s of [-1, 1]) {
    // The folded wing, its long feathers crossing over the back.
    ell(s * 0.018, 0.039, -0.008, 0.014, 0.027, 0.062, olive, -0.42, s * 0.12);
    quill(s * 0.014, 0.033, -0.038, 0.012, 0.004, 0.042, dusk, -0.36, s * 0.14);
    for (let j = 0; j < 3; j++) quill(s * 0.02, 0.046 - j * 0.006, 0.004 - j * 0.012, 0.011, 0.003, 0.02, j % 2 ? olive : pale, -0.4, s * 0.12);
    // Thin pink legs and the toes gripping the sign.
    const hip = [s * 0.008, 0.019, 0.004];
    line(...hip, s * 0.009, 0.001, 0.007, 0.0015, pink, 'twig');
    for (const a of [-0.45, 0, 0.45]) line(s * 0.009, 0.001, 0.007, s * 0.009 + 0.011 * sin(a), 0.0007, 0.007 + 0.011 * cos(a), 0.0009, pink, 'twig');
    line(s * 0.009, 0.001, 0.007, s * 0.009, 0.0007, -0.002, 0.0009, pink, 'twig');
  }
}
function head() {
  ell(0, 0.064, 0.03, 0.031, 0.029, 0.032, yellow);
  ell(0, 0.07, 0.026, 0.026, 0.02, 0.026, pale);
  add('duetBeak', 0, 0.0615, 0.051, 0.0095, 0.014, 0.0085, beak, 'white', pi / 2);
  for (const s of [-1, 1]) {
    ell(s * 0.0128, 0.068, 0.036, 0.0058, 0.0062, 0.0058, 0x0d0b0a);
    add('ball', s * 0.0148, 0.0693, 0.0375, 0.0016, 0.0016, 0.0016, 0xffffff, 'white', 0, 0, 0, 'glow');
  }
}
function wings(up) {
  const a = up ? 0.75 : -0.55;
  for (const s of [-1, 1]) {
    const cx = s * (0.014 + 0.036 * cos(a)),
      cy = 0.044 + 0.036 * sin(a);
    ell(cx, cy, -0.004, 0.072, 0.005, 0.042, olive, 0, 0, s * a);
    quill(s * (0.014 + 0.07 * cos(a)), 0.044 + 0.07 * sin(a), -0.01, 0.03, 0.004, 0.04, dusk, 0, s * 0.3, s * a);
  }
}

export function canary() {
  shapesFor();
  const r = variation(9137);
  const bird = {
    pos: new T.Vector3(0.05, 0, 0),
    yaw: 0.4,
    flight: 0, // 0 perched, 1 in the air
    flap: true,
    hidden: false,
    mode: 'perch',
    at: 0,
    next: 1.5,
    from: new T.Vector3(),
    to: new T.Vector3(),
    headYaw: 0,
    headTilt: 0,
    headNext: 0,
    sing: -9,
    last: -1,
    calm: 0,
    seen: false,
  };
  const B = new T.Matrix4(),
    E = new T.Euler(),
    Q = new T.Matrix4(),
    tmp = new T.Matrix4();

  function hop(time) {
    bird.mode = 'hop';
    bird.at = time;
    bird.from.copy(bird.pos);
    const x = max(-0.27, min(0.27, bird.pos.x + r(-0.22, 0.22)));
    bird.to.set(x, 0, r(-0.05, 0.05));
    bird.yaw = atan2(bird.to.x - bird.from.x, bird.to.z - bird.from.z);
  }
  function fly(time, to) {
    bird.mode = 'fly';
    bird.hidden = false;
    bird.at = time;
    bird.from.copy(bird.pos);
    bird.to.copy(to);
  }

  // One brain for all the parts, run once a frame by whichever part is first.
  function think(time) {
    if (time === bird.last) return;
    const dt = bird.last < 0 ? 0 : min(0.1, time - bird.last);
    bird.last = time;
    const here = roof.clone().add(bird.pos);
    const d = hypot(eye.position.x - here.x, eye.position.z - here.z),
      big = lens.height > 0.6 && eye.position.y > 1 && eye.position.y < 3.2;

    if ((bird.mode === 'perch' || bird.mode === 'hop') && big && d < 0.95) {
      fly(time, hideout);
      bird.calm = 0;
    }
    if (bird.mode === 'perch' && time > bird.next) {
      if (r() < 0.65) hop(time);
      else bird.yaw += r(-1.4, 1.4);
      bird.next = time + r(1.6, 4.2);
    }
    if (bird.mode === 'hop') {
      const u = min(1, (time - bird.at) / 0.22);
      bird.pos.lerpVectors(bird.from, bird.to, u);
      bird.pos.y = 0.035 * 4 * u * (1 - u);
      if (u >= 1) bird.mode = 'perch';
    }
    if (bird.mode === 'fly') {
      const dur = 1.5,
        u = min(1, (time - bird.at) / dur),
        e = u * u * (3 - 2 * u);
      const mid = bird.from.clone().lerp(bird.to, 0.5);
      mid.y = max(bird.from.y, bird.to.y) + 0.7;
      const a = bird.from.clone().lerp(mid, e),
        b = mid.clone().lerp(bird.to, e);
      const p = a.lerp(b, e);
      const v = p.clone().sub(bird.pos);
      if (v.lengthSq() > 1e-8) bird.yaw = atan2(v.x, v.z);
      bird.pos.copy(p);
      bird.flight = 1;
      bird.flap = (time * 22) % 2 < 1;
      if (u >= 1) {
        bird.flight = 0;
        if (bird.to.y > 1) {
          bird.mode = 'away';
          bird.hidden = true;
        } else {
          bird.mode = 'perch';
          bird.next = time + 1;
        }
      }
    }
    if (bird.mode === 'away') {
      // Home again once nobody big has been close to the cab for a while.
      const dc = hypot(eye.position.x - roof.x, eye.position.z - roof.z);
      bird.calm = !big || dc > 2.6 ? bird.calm + dt : 0;
      if (bird.calm > 9) fly(time, new T.Vector3(r(-0.2, 0.2), 0, 0));
    }
    // He looks about in little jerks, the way small birds do.
    if (time > bird.headNext) {
      bird.headYaw = r(-0.9, 0.9);
      bird.headTilt = r(-0.35, 0.35);
      bird.headNext = time + r(0.35, 1.1);
    }
    B.makeRotationFromEuler(E.set(bird.flight ? 0.42 : 0, bird.yaw, 0, 'YXZ')).setPosition(bird.pos);
    if (bird.hidden) B.scale(new T.Vector3(1e-4, 1e-4, 1e-4));
  }
  const about = (m, p, rot) => m.multiply(tmp.makeTranslation(p.x, p.y, p.z)).multiply(rot).multiply(tmp.makeTranslation(-p.x, -p.y, -p.z));
  const hide = (m) => m.scale(new T.Vector3(1e-4, 1e-4, 1e-4));

  group(roof.x, roof.y, roof.z, 0, () => {
    const R = 25;
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      return false;
    }, body, R);
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      if (bird.flight) hide(m);
      return false;
    }, perchedParts, R);
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      if (!bird.flight || !bird.flap) hide(m);
      return false;
    }, () => wings(true), R);
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      m.copy(B);
      if (!bird.flight || bird.flap) hide(m);
      return false;
    }, () => wings(false), R);
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      const singing = time >= bird.sing && time - bird.sing < 1.8;
      const yaw = bird.flight ? 0 : singing ? 0.15 * sin(time * 9) : bird.headYaw,
        tilt = bird.flight ? 0 : singing ? -0.35 : bird.headTilt;
      Q.makeRotationFromEuler(E.set(singing ? -0.3 : 0, yaw, tilt, 'YXZ'));
      about(m.copy(B), neck, Q);
      return false;
    }, head, R);
    // His throat puffs out when he sings.
    animateParts(0, 0, 0, (m, time) => {
      think(time);
      const u = time - bird.sing,
        puff = u >= 0 && u < 1.8 ? 1 + 0.35 * (0.5 + 0.5 * sin(u * 26)) * exp(-u * 0.4) : 1;
      Q.makeScale(puff, puff, puff);
      about(m.copy(B), throat, Q);
      return false;
    }, () => ell(throat.x, throat.y, throat.z, 0.022, 0.021, 0.019, pale), R);
  });

  touch(
    roof.x,
    roof.y + 0.05,
    roof.z,
    0.36,
    1.7,
    () => (bird.mode === 'away' ? 'Whistle the canary back' : 'Whistle to the canary'),
    (audio) => {
      const time = bird.last;
      // Your whistle, and his answer: a run up and a long rolling trill.
      const song = [
        [79, 0.5],
        [84, 2],
        [86, 0.25],
        [88, 0.25],
        [86, 0.25],
        [88, 0.25],
        [91, 0.25],
        [89, 0.25],
        [91, 0.25],
        [89, 0.25],
        [93, 1],
      ];
      audio?.toy?.('comb', song, 0.13);
      if (bird.mode === 'away') fly(time, new T.Vector3(r(-0.2, 0.2), 0, 0));
      else if (bird.mode !== 'fly') bird.sing = time + 0.35;
      if (!bird.seen) {
        bird.seen = true;
        worked.listen?.('egg', {
          id: 'canary',
          name: 'Night fare',
          line: 'Whistled to the canary riding on the roof of Manny’s cab, and he sang back.',
        });
      }
    },
  );
}
