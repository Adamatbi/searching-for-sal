// Under the blue box at Hudson and Charles. Nobody steps under a mailbox,
// so the crack in the flag beneath it is the one strip of the block that is
// left alone: moss along the break, a dandelion that has gone to seed in
// the shade, chickweed still in flower in late October, two pill bugs, the
// red bands the carrier drops when the bundles come out, and a stamp that
// came off somebody's envelope. A visitor of 7 cm or less can blow the
// seed head. The seeds rise, turn pappus-up and go off on the breeze up
// Hudson toward Perry, and the ones that come down stay where they land
// until the head has grown again.
import * as T from 'three';
import { add, animateParts, box, canvas, eye, group, line, pi, ring, shapes, plane } from './render.js';
import { silver } from './moss.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { variation } from './street-trees.js';

const { sin, cos, exp, sqrt, atan2, hypot, max, min, abs } = Math;
const tau = 2 * pi;
const rnd = variation(4130529);
// The mailbox's own placing (street-furniture.js). Local +z faces the
// shopfronts, local -z the roadway.
const ox = 10.381,
  oz = 14.054,
  yaw = 1.296;
const cy = cos(yaw),
  sy = sin(yaw);
const toWorld = (x, z) => [ox + x * cy + z * sy, oz - x * sy + z * cy];
const toLocal = (x, z) => [x * cy - z * sy, x * sy + z * cy];
const rod = (a, b, r, c, mode) => line(...a, ...b, r, c, 'rod', 'white', mode);
const grain = (a, b, r, c, mode) => line(...a, ...b, r, c, 'seed', 'white', mode);

// A runcinate leaf: the lobes point back toward the root, the midrib is
// pale and the blade lifts a little toward the tip in the shade.
function leafShape() {
  if (shapes.duetTaraxacum) return;
  const p = [],
    uv = [],
    ix = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const lobe = (t * 5.2) % 1;
    const w = 0.17 * sin(pi * min(1, t * 1.08)) ** 0.7 * (0.42 + 0.58 * lobe ** 1.6) + 0.012;
    const y = 0.16 * t - 0.11 * t * t;
    for (const [s, k] of [
      [-1, 0],
      [0, 0.5],
      [1, 1],
    ]) {
      p.push(s * w * (t < 0.08 ? t / 0.08 : 1), y + (s === 0 ? 0.012 : 0) - 0.02 * s * s * t, t);
      uv.push(k, t);
    }
    if (i) {
      const b = (i - 1) * 3;
      ix.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
    }
  }
  const g = (shapes.duetTaraxacum = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
}

function stamp() {
  // A 2026 Forever stamp, unused: it came off before the letter went in.
  canvas('duetStamp', 96, 116, (c, w, h) => {
    c.fillStyle = '#f4efe2';
    c.fillRect(0, 0, w, h);
    const sky = c.createLinearGradient(0, 8, 0, 96);
    sky.addColorStop(0, '#9fb9c9');
    sky.addColorStop(1, '#e9ddc6');
    c.fillStyle = sky;
    c.fillRect(8, 8, w - 16, h - 24);
    // A snowy branch and a cardinal on it.
    c.strokeStyle = '#4a3326';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(6, 80);
    c.quadraticCurveTo(48, 70, 92, 84);
    c.stroke();
    c.strokeStyle = '#fbfbf6';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(8, 77);
    c.quadraticCurveTo(48, 67, 90, 81);
    c.stroke();
    c.fillStyle = '#b8231d';
    c.beginPath();
    c.ellipse(50, 58, 13, 16, -0.3, 0, tau);
    c.fill();
    c.beginPath();
    c.moveTo(41, 46);
    c.lineTo(46, 30);
    c.lineTo(56, 44);
    c.fill();
    c.beginPath();
    c.moveTo(58, 66);
    c.lineTo(76, 78);
    c.lineTo(60, 72);
    c.fill();
    c.fillStyle = '#1b1514';
    c.beginPath();
    c.ellipse(43, 50, 4, 5, 0, 0, tau);
    c.fill();
    c.fillStyle = '#e9a33a';
    c.beginPath();
    c.moveTo(38, 50);
    c.lineTo(32, 53);
    c.lineTo(39, 55);
    c.fill();
    c.fillStyle = '#20232c';
    c.font = 'bold 13px Arial';
    c.fillText('USA', 12, 24);
    c.font = 'bold 11px Arial';
    c.textAlign = 'center';
    c.fillText('FOREVER', 48, 106);
    // Perforations: the paper shows through as a row of bites.
    c.fillStyle = '#7d766a';
    for (let k = 0; k < 9; k++) {
      for (const [x, y] of [
        [k * 12 + 2, 0],
        [k * 12 + 2, h],
      ]) {
        c.beginPath();
        c.arc(x, y, 3, 0, tau);
        c.fill();
      }
      for (const x of [0, w]) {
        c.beginPath();
        c.arc(x, k * 14 + 2, 3, 0, tau);
        c.fill();
      }
    }
  });
}

// The break in the flag runs corner to corner under the box and out past
// the legs on both sides. Its points are reused for moss and soil.
const crack = [];
for (let k = 0; k <= 26; k++) {
  const t = k / 26;
  crack.push([-0.42 + 0.84 * t, 0.07 * t - 0.06 + 0.018 * sin(19 * t) + 0.009 * sin(47 * t)]);
}

function soilAndMoss() {
  const grit = [0x6d5b45, 0x8a7a63, 0x4f4337, 0x9b8f7c];
  for (let k = 0; k < crack.length - 1; k++) {
    const [x, z] = crack[k],
      [X, Z] = crack[k + 1];
    const w = 0.004 + 0.006 * sin((pi * k) / 26) ** 2;
    box((x + X) / 2, 0.0005, (z + Z) / 2, hypot(X - x, Z - z) + 0.002, 0.0011, w, 0x2b241d, 'white', -atan2(Z - z, X - x));
    for (let j = 0; j < 3; j++) {
      const u = x + (X - x) * rnd(0, 1),
        v = z + (Z - z) * rnd(0, 1) + rnd(-w, w) * 0.5,
        d = rnd(0.0007, 0.0024);
      add('pebble', u, 0.0008, v, d, d * 0.6, d * 0.8, grit[(k + j) % 4], 'white', rnd(-0.3, 0.3), rnd(0, tau));
    }
    // Moss is thickest in the middle, where it is darkest and dampest.
    const shade = 1 - Math.abs(x) / 0.42;
    if (rnd(0, 1) < 0.35 + 0.6 * shade) {
      const s = rnd(0.006, 0.013) * (0.6 + shade);
      silver(x + rnd(-0.004, 0.004), 0.0004, z + rnd(-0.004, 0.004), s, s * rnd(0.7, 1), s * 0.42, [0x5f7d2a, 0x6e8b35, 0x4d6522, 0x88993f][k % 4]);
    }
  }
  // A few blades where the crack comes out into the light.
  for (const [x, z, s] of [
    [-0.4, -0.063, 0.42],
    [0.37, 0.002, 0.36],
    [0.405, 0.011, 0.5],
  ])
    add('sedge', x, 0, z, s, s * 1.1, s, 0x7b8a36, 'meadow', 0, rnd(0, tau), 0, 'petal');
}

// Common chickweed: weak stems along the ground, paired leaves and small
// white flowers whose five petals are each split almost to the base.
function chickweed(x, z, a, n) {
  let px = x,
    pz = z,
    h = 0.002;
  for (let k = 0; k < n; k++) {
    a += rnd(-0.45, 0.45);
    const nx = px + 0.011 * cos(a),
      nz = pz + 0.011 * sin(a),
      nh = min(0.016, h + rnd(-0.001, 0.003));
    rod([px, h, pz], [nx, nh, nz], 0.0005, 0x8aa246);
    for (const s of [-1, 1]) {
      const b = a + s * 1.3;
      add('seed', nx + 0.0042 * cos(b), nh + 0.0008, nz + 0.0042 * sin(b), 0.0072, 0.0011, 0.0042, 0x6f9a33, 'meadow', 0.15 * s, -b, 0, 'petal');
    }
    if (k % 3 === 2) {
      const fx = nx + 0.003 * cos(a),
        fz = nz + 0.003 * sin(a),
        fy = nh + 0.0045;
      rod([nx, nh, nz], [fx, fy, fz], 0.00035, 0x8aa246);
      add('seed', fx, fy - 0.0006, fz, 0.0032, 0.0016, 0.0032, 0x59782b);
      for (let j = 0; j < 10; j++) {
        const b = (tau * Math.floor(j / 2)) / 5 + (j % 2 ? 0.2 : -0.2);
        grain([fx, fy, fz], [fx + 0.0036 * cos(b), fy + 0.0011, fz + 0.0036 * sin(b)], 0.00042, 0xf7f6ef);
      }
      add('seed', fx, fy + 0.0003, fz, 0.0012, 0.0008, 0.0012, 0xe4e0b0);
    }
    px = nx;
    pz = nz;
    h = nh;
  }
}

function litter() {
  // The carrier's bands: two loose, one doubled over on itself.
  ring(0.12, 0.0012, 0.335, 0.021, 0.0013, 0xb8352a, pi / 2, 0);
  ring(-0.05, 0.0012, 0.31, 0.024, 0.0013, 0xc23d2f, pi / 2 - 0.04, 0.3);
  ring(-0.07, 0.0026, 0.305, 0.019, 0.0013, 0xae3226, pi / 2 + 0.12, 1.1);
  ring(0.205, 0.0012, -0.06, 0.022, 0.0013, 0xb63428, pi / 2, 0.4);
  // The stamp lies face up on the moss, one corner lifted.
  stamp();
  plane(-0.11, 0.0048, -0.03, 0.021, 0.0254, 0xffffff, 'duetStamp', 0.42, -pi / 2 + 0.07, 0.05);
  // Honey locust leaflets blown in from the tree pit at 10.2.
  for (let k = 0; k < 9; k++) {
    const x = rnd(-0.3, 0.3),
      z = rnd(-0.17, 0.17);
    add('seed', x, 0.0008, z, 0.021, 0.0008, 0.009, [0xd5a83a, 0xc99a2e, 0xb58a33, 0xdcb648][k % 4], 'meadow', 0, rnd(0, tau), 0, 'petal');
  }
}

// One pill bug rolled up against the inside of a foot, one walking a slow
// circuit of the damp ground in the middle.
function pillBug(walking) {
  const slate = 0x55585d,
    edge = 0x8a8b87;
  for (let k = 0; k < 7; k++) {
    const x = 0.0028 - k * 0.00095,
      w = 0.0042 * sqrt(max(0.2, 1 - ((x + 0.0002) / 0.0046) ** 2));
    add('seed', x, 0.0011, 0, 0.0016, 0.0021, w, k % 2 ? slate : 0x4b4e53);
    add('seed', x - 0.0003, 0.0004, 0, 0.0009, 0.0007, w * 1.05, edge);
  }
  add('seed', -0.0042, 0.0009, 0, 0.0016, 0.0013, 0.0022, slate);
  add('seed', 0.0041, 0.0008, 0, 0.0014, 0.0013, 0.0026, 0x45474b);
  for (const s of [-1, 1]) {
    rod([0.0046, 0.0009, 0.0008 * s], [0.0068, 0.0012, 0.0021 * s], 0.00012, 0x6c6a66);
    rod([0.0068, 0.0012, 0.0021 * s], [0.0079, 0.0005, 0.0031 * s], 0.0001, 0x6c6a66);
    if (walking)
      for (let k = 0; k < 7; k++) {
        const x = 0.0028 - k * 0.00095;
        rod([x, 0.0005, 0.0014 * s], [x + 0.0003 * (k % 2 ? 1 : -1), 0, 0.0027 * s], 0.00011, 0xb5b0a6);
      }
  }
}

function pillBugs() {
  // Rolled: a ball of plates with the head tucked in.
  group(0.177, 0, -0.112, 0.6, () => {
    add('ball', 0, 0.0022, 0, 0.0044, 0.0042, 0.0045, 0x56595e);
    for (let k = 0; k < 6; k++) {
      const a = -1.1 + (k * 2.2) / 5;
      ring(0, 0.0022, 0.00225 * sin(a), 0.00226 * cos(a), 0.00012, 0x7f817f, 0, 0);
    }
  });
  const R = 0.048,
    cx = -0.01,
    cz = -0.045;
  group(cx, 0, cz, 0, () =>
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        const a = 0.067 * time + 0.35 * sin(0.21 * time);
        m.makeRotationY(a);
      },
      () => group(R, 0, 0, pi / 2, () => pillBug(true)),
      2.5,
    ),
  );
}

// The plant itself, its flower, a bud, a head closed after flowering and
// one clock. Positions are in the mailbox's frame.
const root = [0.02, -0.025];
const clock = [root[0] - 0.012, 0.158, root[1] - 0.034];
function rosette() {
  leafShape();
  for (let k = 0; k < 11; k++) {
    const a = k * 2.39996 + 0.4,
      s = rnd(0.062, 0.112);
    add('duetTaraxacum', root[0], 0.0012, root[1], s, s * rnd(0.7, 1.3), s, [0x4f7530, 0x5a7f34, 0x456a2a, 0x678a3a][k % 4], 'white', 0, a, 0, 'petal');
  }
  const stalk = (to, bend, r = 0.0014) => {
    const pts = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      pts.push([root[0] + (to[0] - root[0]) * t + bend * sin(pi * t), 0.002 + (to[1] - 0.002) * t, root[1] + (to[2] - root[1]) * t]);
    }
    for (let j = 0; j < 8; j++) rod(pts[j], pts[j + 1], r * (1 - j * 0.03), j < 2 ? 0x9c7a62 : 0x9fae6c);
  };
  // The flower: three rings of strap florets round a deeper centre.
  const flower = [root[0] + 0.034, 0.072, root[1] + 0.012];
  stalk(flower, 0.006);
  for (let ringNo = 0; ringNo < 3; ringNo++) {
    const n = [20, 16, 11][ringNo],
      len = [0.0105, 0.008, 0.0052][ringNo],
      lift = [0.18, 0.55, 0.95][ringNo];
    for (let j = 0; j < n; j++) {
      const a = (tau * (j + ringNo * 0.33)) / n;
      grain(flower, [flower[0] + len * cos(a) * cos(lift), flower[1] + len * sin(lift) + 0.0012, flower[2] + len * sin(a) * cos(lift)], 0.0009, ringNo === 2 ? 0xeaa317 : 0xf2c21b);
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12;
    grain([flower[0], flower[1] - 0.002, flower[2]], [flower[0] + 0.006 * cos(a), flower[1] - 0.0075, flower[2] + 0.006 * sin(a)], 0.0006, 0x55702e);
  }
  // A bud low in the rosette, and a head that has closed to ripen.
  const bud = [root[0] - 0.02, 0.028, root[1] + 0.022];
  stalk(bud, 0.003, 0.0011);
  add('seed', bud[0], bud[1] + 0.004, bud[2], 0.0062, 0.0105, 0.0062, 0x5b7a30);
  const shut = [root[0] + 0.03, 0.104, root[1] - 0.03];
  stalk(shut, -0.007, 0.0013);
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9;
    grain([shut[0] + 0.0028 * cos(a), shut[1], shut[2] + 0.0028 * sin(a)], [shut[0] + 0.0012 * cos(a), shut[1] + 0.017, shut[2] + 0.0012 * sin(a)], 0.0014, j % 2 ? 0x5d6d2e : 0x6f7034);
  }
  for (let j = 0; j < 5; j++) rod([shut[0], shut[1] + 0.015, shut[2]], [shut[0] + 0.0012 * cos(j), shut[1] + 0.0215, shut[2] + 0.0012 * sin(j)], 0.0001, 0xf1eee4);
  // The clock: its stalk, the bare receptacle and the bracts turned down.
  stalk(clock, -0.01, 0.0015);
  add('ball', clock[0], clock[1], clock[2], 0.0062, 0.0058, 0.0062, 0xd8cfa6);
  for (let j = 0; j < 13; j++) {
    const a = (tau * j) / 13;
    grain([clock[0] + 0.002 * cos(a), clock[1] - 0.002, clock[2] + 0.002 * sin(a)], [clock[0] + 0.004 * cos(a), clock[1] - 0.012, clock[2] + 0.004 * sin(a)], 0.0006, 0x617a33);
  }
}

// The seeds. Each one is its own small rig, so it can leave on its own
// time and land on its own spot.
const head = { flying: false, at: null, blow: [0, -1] };
const rigs = [];
const up = new T.Vector3(0, 1, 0);
function seeds() {
  const n = 104;
  const breeze = toLocal(-0.52, -0.85);
  for (let i = 0; i < n; i++) {
    const h = 1 - (1.72 * (i + 0.5)) / n;
    const r = sqrt(max(0, 1 - h * h)),
      a = i * 2.39996;
    const d = new T.Vector3(r * cos(a), h, r * sin(a));
    const tip = [clock[0] + d.x * 0.0158, clock[1] + d.y * 0.0158, clock[2] + d.z * 0.0158];
    const turn = new T.Quaternion().setFromUnitVectors(d, up);
    const me = {
      delay: rnd(0, 0.5),
      lift: rnd(0.25, 0.85),
      drift: rnd(0.16, 0.3),
      veer: rnd(-0.4, 0.4),
      phase: rnd(0, tau),
      landed: null,
    };
    const q = new T.Quaternion(),
      spin = new T.Quaternion(),
      at = new T.Vector3(),
      one = new T.Vector3(1, 1, 1),
      none = new T.Quaternion();
    const made = animateParts(
      ...tip,
      (m, time) => {
        if (!head.flying) {
          m.identity();
          return true;
        }
        head.at ??= time;
        const s = time - head.at - me.delay * (1.2 - (d.x * head.blow[0] + d.z * head.blow[1]));
        // A new search can wind the world clock back: the head is whole again.
        if (time < head.at - 1 || (time - head.at > 150 && eye.position.distanceTo(world) > 2.5)) {
          head.flying = false;
          head.at = null;
          for (const g of rigs) g.landed = null;
          m.identity();
          return true;
        }
        if (s <= 0) {
          m.identity();
          return false;
        }
        let x, y, z;
        if (me.landed) [x, y, z] = me.landed;
        else {
          const push = 0.38 * 0.8 * (1 - exp(-s / 0.8));
          const c = cos(me.veer),
            v = sin(me.veer);
          const bx = breeze[0] * c - breeze[1] * v,
            bz = breeze[0] * v + breeze[1] * c;
          const go = me.drift * max(0, s - 0.6);
          x = head.blow[0] * push + bx * go + 0.06 * sin(0.5 * s + me.phase);
          z = head.blow[1] * push + bz * go + 0.06 * cos(0.37 * s + 2 * me.phase);
          y = me.lift * (1 - exp(-s / 1.7)) + 0.22 * sin(0.19 * s + me.phase) * (1 - exp(-s / 5)) - 0.011 * s;
          // The box itself is a roof: seeds that rise under it ride along
          // its underside until the breeze carries them out.
          if (abs(tip[0] + x) < 0.31 && abs(tip[2] + z) < 0.25 && tip[1] + y > 0.338) y = 0.338 - tip[1];
          const [wx] = toWorld(tip[0] + x, tip[2] + z);
          const floor = wx > 9.64 ? 0 : -0.12;
          if (tip[1] + y < floor + 0.0015) {
            y = floor + 0.0015 - tip[1];
            me.landed = [x, y, z];
          }
        }
        const settle = min(1, s / 1.4);
        q.copy(none).slerp(turn, settle);
        spin.setFromAxisAngle(up, me.landed ? me.phase : s * 0.9 + me.phase);
        q.premultiply(spin);
        m.compose(at.set(x, y, z), q, one);
        return false;
      },
      () => {
        const tipPoint = tip;
        const seedAt = (k) => [clock[0] + d.x * k, clock[1] + d.y * k, clock[2] + d.z * k];
        grain(seedAt(0.0024), seedAt(0.0054), 0.00048, 0x6b4a2c);
        rod(seedAt(0.0054), tipPoint, 0.00011, 0xe6e0cc);
        // The pappus: a crown of fine hairs opening like an umbrella.
        const e1 = new T.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? up : new T.Vector3(1, 0, 0)).normalize();
        const e2 = new T.Vector3().crossVectors(d, e1);
        for (let k = 0; k < 9; k++) {
          const b = (tau * k) / 9 + i;
          const o = new T.Vector3().addScaledVector(d, 0.3).addScaledVector(e1, cos(b)).addScaledVector(e2, sin(b)).normalize();
          rod(tipPoint, [tipPoint[0] + o.x * 0.0068, tipPoint[1] + o.y * 0.0068, tipPoint[2] + o.z * 0.0068], 0.00007, 0xf6f3ea);
        }
      },
      32,
    );
    rigs.push(me);
    me.rig = made;
  }
}
let world;

export function mailboxGarden() {
  group(ox, 0, oz, yaw, () => {
    soilAndMoss();
    chickweed(-0.21, -0.02, 0.4, 9);
    chickweed(0.24, 0.05, 2.9, 7);
    chickweed(-0.33, -0.09, 1.6, 5);
    litter();
    pillBugs();
    rosette();
    seeds();
    const [wx, wz] = toWorld(clock[0], clock[2]);
    world = new T.Vector3(wx, clock[1], wz);
    touch(
      ...clock,
      0.03,
      0.42,
      'Blow the seed head',
      () => {
        if (head.flying) return;
        // The seeds leave away from whoever blew.
        const [lx, lz] = toLocal(world.x - eye.position.x, world.z - eye.position.z);
        const l = hypot(lx, lz) || 1;
        head.blow = [lx / l, lz / l];
        head.flying = true;
        head.at = null;
        for (const g of rigs) g.rig.asleep = false;
        worked.listen?.('egg', {
          id: 'mailbox-clock',
          name: 'Under the mailbox',
          line: 'Blew the seeds off a dandelion growing in the crack under the mailbox.',
        });
      },
      () => !head.flying,
    );
  });
}
