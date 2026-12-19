// A character is assembled in millimetres. Each independently animated joint
// gets a single mesh, including its trims, laces, strands and buttons.
import * as T from 'three';
import { scene, eye, material, textures, solids } from './render.js';

import { portrait } from './faces.js';
import { cloth, smile, glance } from './tailoring.js';
import { sleeve as cutSleeve, legsCloth } from './seams.js';
import { shoesFor } from './footwear.js';
import { jacket, panel } from './wardrobe.js';
import { tea, sip } from './tea.js';
import { marketWrist, carry, paperWrist, grip } from './hands.js';
import { groceries } from './parcels.js';
import { hat } from './headwear.js';
import { cigaretteSmoke } from './smoke.js';
import { errand } from './errands.js';
import { writer, manny, phone, reader, typePage, paperMesh, writingTime } from './sidewalk.js';
export { furnishSidewalk } from './sidewalk.js';
import { spawnManny, animateManny } from './duet-manny.js';
export const actors = [],
  neighbors = [];
const { sin, cos, PI, abs, max, min, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const bell = (v, w) => Math.exp(-(v * v) / (w * w));
const ink = 0x201b19,
  cream = 0xffedd3,
  leather = 0x512f22,
  brass = 0xc99651;
// Reuse the construction buffers between limbs. The final geometry owns
// exactly its occupied range. Head, hands and body have very different
// vertex counts, so the channels grow independently.
const stock = new Map();
class Channel {
  constructor(Typed) {
    this.length = 0;
    this.data = stock.get(Typed)?.pop() ?? new Typed(512);
  }
  push(a, b, c, d, e, f) {
    let i = this.length;
    if (i + 6 > this.data.length) {
      const next = new this.data.constructor(this.data.length * 2);
      next.set(this.data);
      this.data = next;
    }
    const out = this.data;
    out[i++] = a;
    out[i++] = b;
    if (c !== undefined) out[i++] = c;
    if (d !== undefined) {
      out[i++] = d;
      out[i++] = e;
      out[i++] = f;
    }
    this.length = i;
  }
  attribute(n, normalized = false, Typed = this.data.constructor) {
    const out = new Typed(this.length);
    out.set(this.data.subarray(0, this.length));
    const type = this.data.constructor;
    if (!stock.has(type)) stock.set(type, []);
    stock.get(type).push(this.data);
    this.data = null;
    return new T.BufferAttribute(out, n, normalized);
  }
}
export class Brush {
  p = new Channel(Float32Array);
  t = new Channel(Uint16Array);
  c = new Channel(Uint8Array);
  i = new Channel(Uint32Array);
  style = new Channel(Uint8Array);
  v(x, y, z, col, s = 1, mode = 0, u = 0, v = 0, alpha = 0) {
    this.p.push(x, y, z);
    this.c.push(
      min(255, Math.round((col >> 16) * s)),
      min(255, Math.round(((col >> 8) & 255) * s)),
      min(255, Math.round((col & 255) * s)),
    );
    this.t.push(Math.round(clamp(u, 0, 1) * 65535), Math.round(clamp(v, 0, 1) * 65535));
    this.style.push(mode, Math.round(alpha * 255));
  }
  // Make a closed ring from the previous two contours, including the seam.
  band(n) {
    const b = this.p.length / 3 - 2 * n;
    for (let j = 0; j < n; j++) {
      const i = b + j,
        k = b + ((j + 1) % n);
      this.i.push(i, k, i + n, k, k + n, i + n);
    }
  }
  loft(rows, c, mode = 0, n = 20, detail = 0) {
    rows.forEach(([y, w, d, x = 0, z = 0, b = 1], k) => {
      for (let j = 0; j < n; j++) {
        let a = (PI * 2 * j) / n;
        let e = detail * (sin(7 * a + 0.002 * y) + 0.3 * sin(15 * a - 0.003 * y));
        this.v(x + (w + e) * sin(a), y, z + (d + e) * cos(a), c, b * (1 + 0.013 * e), mode);
      }
      if (k) this.band(n);
    });
    // End faces have independent normals so they don't soften the last hem.
    for (const at of [0, rows.length - 1]) {
      let start = this.p.length / 3;
      const [y, w, d, x = 0, z = 0, b = 1] = rows[at];
      for (let j = 0; j < n; j++) {
        const a = ((at ? 1 : -1) * PI * 2 * j) / n;
        this.v(x + w * sin(a), y, z + d * cos(a), c, b, mode);
        if (j > 1) this.i.push(start, start + j - 1, start + j);
      }
    }
  }
  tube(a, b, r, c, r2 = r, n = 7, mode = 0) {
    let u = V(...b)
      .sub(V(...a))
      .normalize();
    let v = V(abs(u.x) > 0.8 ? 0 : 1, abs(u.x) > 0.8 ? 1 : 0, 0)
      .cross(u)
      .normalize();
    let w = u.clone().cross(v);
    for (let p of [a, b]) {
      let s = p === a ? r : r2;
      for (let j = 0; j < n; j++) {
        let t = (j * 2 * PI) / n,
          A = s * cos(t),
          B = s * sin(t);
        this.v(p[0] + A * v.x + B * w.x, p[1] + A * v.y + B * w.y, p[2] + A * v.z + B * w.z, c, 1, mode);
      }
    }
    this.band(n);
  }
  ell(x, y, z, w, h, d, c, rz = 0, n = 12, mode = 0) {
    const bands = Math.max(4, n / 2);
    for (let k = 0; k <= bands; k++) {
      const b = PI * (k / bands - 0.5);
      for (let j = 0; j < n; j++) {
        const a = (j * 2 * PI) / n;
        const dx = w * sin(a) * cos(b),
          dy = h * sin(b);
        this.v(
          x + cos(rz) * dx - sin(rz) * dy,
          y + sin(rz) * dx + cos(rz) * dy,
          z + d * cos(a) * cos(b),
          c,
          1,
          mode,
        );
      }
      if (k) this.band(n);
    }
  }
  flap(c, ...pts) {
    const b = this.p.length / 3;
    pts.forEach((p, i) => {
      this.v(...p, c);
      if (i >= 2) this.i.push(b, b + i - 1, b + i);
    });
  }
  mesh(parent, m, x = 0, y = 0, z = 0) {
    let geo = new T.BufferGeometry();
    // Keep CPU positions for picking Sal. All the other channels are packed.
    geo.setAttribute('position', this.p.attribute(3));
    geo.setAttribute('color', this.c.attribute(3, true));
    geo.setAttribute('uv', this.t.attribute(2, true));
    geo.setAttribute('kind', this.style.attribute(2));
    geo.setIndex(this.i.attribute(1, false, this.p.length < 65535 * 3 ? Uint16Array : Uint32Array));
    geo.computeVertexNormals();
    const normals = geo.attributes.normal.array;
    const normal = new Int8Array(normals.length);
    for (let i = 0; i < normal.length; i++) normal[i] = Math.round(normals[i] * 127);
    geo.setAttribute('normal', new T.BufferAttribute(normal, 3, true));
    const mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.layers.enable(1);
    parent.add(mesh);
    return mesh;
  }
}

function hands(b, sign, skin, y) {
  b.ell(0, y, 0, 24, 47, 41, skin, 0, 12, 8);
  for (let j = 0; j < 4; j++) {
    const z = j * 18 - 27,
      len = [52, 68, 75, 66][j];
    const curl = 11 + 6 * (3 - j);
    const end = y - 25 - len;
    b.loft(
      [
        [end - 7, 3, 3, -sign * curl, z + 3],
        [end, 7.4, 7, -sign * curl, z + 2],
        [end + 12, 7.3, 7.8, -sign * (curl - 6), z + 1],
        [end + 16, 8.6, 8.2, -sign * (curl - 8), z + 1],
        [end + 23, 8, 8, -sign * (curl - 10), z],
        [y - 27 - len * 0.52, 9.5, 9, -sign * 7, z],
        [y - 29, 10.5, 10, 0, z],
        [y - 18, 11, 10, 1, z],
      ],
      skin,
      0,
      10,
    );
    b.ell(sign * (10 - curl), end + 3, z + 2, 1.8, 6.5, 5, 0xeab097, -0.41 * sign, 8);
    b.ell(11 * sign, y - 26, z, 7, 13, 8, skin, 0, 8, 8);
  }
  b.ell(-sign * 10, y + 4, 34, 14, 27, 20, skin, -0.35 * sign);
  b.tube([-sign * 7, y + 3, 37], [-sign * 31, y - 30, 49], 15, skin, 10);
  b.ell(-sign * 31, y - 30, 49, 10, 12, 10, skin, 0, 8, 8);
}
// The index and middle fingers pinch a paper cylinder above the filter.
function cigarette(b, skin) {
  b.ell(21, 23, 1, 32, 52, 21, skin, -0.63, 16);
  b.ell(13, 47, -9, 19, 32, 19, skin, -0.13, 14);
  for (let j = 0; j < 4; j++) {
    const y = 66 - j * 17;
    const knuckle = [48, y, 2],
      joint = [83 - j * 4, y + 19, -3],
      tip = [115 - j * 5, y + 20 - j * 3, j < 2 ? -17 : -35];
    if (j >= 2) {
      tip[0] -= 18;
      tip[1] -= 8;
    }
    b.tube(knuckle, joint, 11, skin, 9, 10);
    b.ell(...joint, 9.3, 9.3, 9.3, skin, 0, 10, 8);
    b.tube(joint, tip, 9, skin, 7.8, 10);
    b.ell(...tip, 8, 8, 8, skin, 0, 10, 8);
    b.ell(tip[0] + 1, tip[1] + 1, tip[2] + 6, 6, 5.2, 2, 0xb47a55, 0, 10);
  }
  b.tube([12, 51, -13], [62, 57, -38], 14, skin, 10, 10);
  b.ell(62, 57, -38, 11, 10, 10, skin);
  b.tube([101, 76, -45], [96, 76, -25], 4.2, 0xd39850, 4.2, 12);
  b.tube([96, 76, -25], [81, 76, 35], 4.2, 0xfff2db, 4.2, 12);
  b.tube([81, 76, 35], [80, 76, 39], 4.3, 0xff6218, 4.3, 12);
  b.ell(80, 76, 40, 4.2, 4.2, 4.2, 0x8d7974, 0, 10);
}
function sleeve(upper, lower, id, sign, skin, shirt) {
  cutSleeve(upper, lower, id, sign, skin, shirt);
  if (id >= 4 && id < 6) hands(lower, sign, skin, -285);
}
const looks = [
  // skin, hair, top, trousers, stance
  [0xdca681, 0x45291a, 0xc18950, 0x314455, 0.29],
  [0x995937, 0x21160e, 0x355875, 0x363434, 1.09],
  [0xd2997b, 0xb8afa1, 0x583e30, 0xb7956e, 3.46],
  [0xbb8669, 0x362923, 0x5e603c, 0x292337, -1.18],
  [0xd69872, 0x442f24, 0x28272a, 0x242223, 2.68],
  [0xe3ae87, 0x261b18, 0x802b2e, 0x4a6a88, 0.66],
  [0xc88661, 0x51463e, 0xffbe22, 0x262431, 0],
  [0xbd8560, 0x817669, 0x394c3f, 0x394764, PI],
];
const shared = [];
export function joint(parent, x, y, z) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function shadow(parent, x, z, w, d) {
  const shade = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: textures.pool,
      transparent: true,
      depthWrite: false,
      color: 0x140c06,
      opacity: 0.82,
    }),
  );
  shade.rotation.x = -PI / 2;
  shade.position.set(x, 1.9, z);
  parent.add(shade);
}
export function person(map, h, x, y, z) {
  const sal = map === 'sal';
  const id = sal ? 6 : parseInt(map.replace('person', ''), 10) % 6;
  const [skin, hair, shirt, pants, heading] = looks[id];
  const target = sal
    ? new T.Mesh(new T.CapsuleGeometry(0.13, 0.74, 4, 10), new T.MeshBasicMaterial({ visible: false }))
    : new T.Group();
  target.name = sal ? 'Sal' : 'Neighbor ' + id;
  scene.add(target);
  const body = joint(target, 0, -0.5, 0);
  body.scale.setScalar(1 / 1750);
  const mat = (shared[sal ? 1 : 0] ??= cloth(sal));
  let b = new Brush();
  const leg = legs(body, mat, id, pants);
  b.loft(
    [
      [787, 42, 43, 0, -11, 0.76],
      [841, 146, 91],
      [884, 166, 106],
      [972, 168, 118],
    ],
    pants,
    3,
    24,
  );
  const w = jacket(b, id, skin, shirt);
  const spine = joint(body, 0, 948, 0),
    torso = joint(spine, 0, -948, 0);
  b.mesh(torso, mat);
  const head = joint(torso, 0, 1643, 19);
  b = new Brush();
  portrait(b, id, skin, hair);
  b.mesh(head, mat);
  const crown = joint(head, 0, -6, 0);
  if (sal || id === 1 || id === 4) {
    b = new Brush();
    hat(b, id);
    b.mesh(crown, mat);
  }
  const arms = [];
  for (let sign of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush();
    sleeve(upper, lower, id, sign, skin, shirt);
    const shoulder = upper.mesh(torso, mat, sign * 183 * w, 1416, 0);
    const elbow = lower.mesh(shoulder, mat, 0, -298, 0);
    const palm = new Brush();
    hands(palm, sign, skin, -34);
    arms.push({ shoulder, elbow, sign, hand: palm.mesh(torso, mat) });
  }
  if (sal) {
    // The capsule gives a forgiving center target even at mouse scale.
    // Also count taps on a raised hand, hat brim or the end of a boot.
    const parts = [];
    body.traverse((part) => {
      if (part.isMesh) parts.push(part);
    });
    target.raycast = function (ray, hits) {
      const before = hits.length;
      T.Mesh.prototype.raycast.call(this, ray, hits);
      if (hits.length === before) ray.intersectObjects(parts, false, hits);
    };
  }
  shadow(body, 0, 3, 1230, 571);
  for (let s of [-1, 1]) shadow(body, s * 126, s > 0 ? 126 : -69, 311, 407);
  const rig = { target, body, spine, torso, head, crown, arms, leg, id, sal, win: null, last: 0 };
  target.place = (x, y, z, h, facing = 0) => {
    target.position.set(x, y + h / 2, z);
    target.scale.setScalar(h);
    body.rotation.y = sal ? facing : heading;
    rig.turn = null;
    rig.win = null;
    rig.attention = rig.gaze = 0;
    rig.near = false;
    pose(rig, rig.last);
  };
  target.celebrate = () => {
    rig.win = rig.last;
  };
  target.place(x, y, z, h);
  actors.push(rig);
  if (sal) stock.clear();
  return target;
}
function pose(r, t) {
  const { body, target, head, crown, arms, spine } = r;
  const width = target.scale.y;
  const delta = eye.position.clone().sub(target.position);
  const dist = delta.length() / width;
  const dt = clamp(t - r.last, 0, 0.1);
  r.last = t;
  const localBearing = Math.atan2(delta.x, delta.z) - body.rotation.y;
  let angle = Math.atan2(sin(localBearing), cos(localBearing));
  if (!r.turn && dt > 0 && (dist < 3.61 || r.win !== null) && abs(angle) > 1.235) {
    // Turn in two steps. The supporting shoe keeps its world angle while
    // the other leg advances. A glance stays a glance for smaller angles.
    r.turn = { at: t, dir: body.rotation.y, arc: angle * 0.879 };
    r.glanceAt = t;
  }
  let step = null;
  if (r.turn) {
    const { at, dir, arc } = r.turn;
    const phase = clamp((t - at) / (0.53 + 0.099 * abs(arc)), 0, 1);
    const advance = (p) => T.MathUtils.smoothstep(p, 0, 1);
    const lead = advance((phase - 0.013) * 1.861),
      follow = advance((phase - 0.461) * 1.855);
    const centre = (lead + follow) * 0.5;
    const facing = dir + arc * centre;
    angle -= facing - body.rotation.y;
    body.rotation.y = facing;
    step = { arc, lead, follow, centre };
    if (phase === 1) r.turn = null;
  }
  const elapsed = r.win === null ? 0 : max(0, t - r.win);
  const beat = t * 1.517 + 1.063;
  const interested = dist < 4.04 || r.win !== null;
  if (interested && !r.near) r.glanceAt = t;
  r.near = interested;
  const notice = interested ? max(0, t - r.glanceAt) : 0;
  const start = T.MathUtils.smoothstep;
  const tip = start(elapsed, 0.036, 0.398) * (1 - start(elapsed, 0.894, 1.391));
  const salute = start(notice, 0.223, 0.836) * (1 - start(notice, 2.13, 2.844));
  const lookAgain = bell(notice - 0.243, 0.093) - 0.32 * bell(notice - 0.465, 0.101);
  const nod = bell(elapsed - 0.828, 0.231),
    laugh = bell(elapsed - 1.107, 0.31) * sin(elapsed * 29);
  r.attention += (Number(interested) - r.attention) * (1 - Math.exp(-dt * 4.83));
  const look = r.attention;
  const wave = salute * look * (1 - tip);
  r.gaze += (clamp(angle, -1.79, 1.79) * look - r.gaze) * (1 - Math.exp(-dt * 7));
  const swing = 0.024 * sin(beat);
  const drop = 2.78 * nod - 2.116 * laugh;
  const hip = 889 - drop;
  for (const side of r.leg) {
    const z = side.s === 1 ? 82 : -116;
    feet(r, side, hip, 86, z);
    if (step) {
      const { s, foot, thigh, knee } = side;
      const phase = s * step.arc > 0 ? step.lead : step.follow;
      const rot = step.arc * (phase - step.centre);
      foot.position.set(
        127 * s * cos(rot) + z * sin(rot),
        86 + 54 * sin(PI * phase),
        z * cos(rot) - 127 * s * sin(rot),
      );
      foot.rotation.y += rot;
      reach(thigh, knee, foot.position, V(0.076 * s, 0, 1), 412, 408);
    }
  }
  spine.position.set(0, 948 - drop, 0);
  spine.rotation.set(
    -0.042 + swing * 0.287 + 0.054 * nod,
    r.gaze * 0.393 - 0.037,
    0.034 + 0.014 * sin(0.5 * beat),
  );
  head.rotation.y = r.gaze * 0.603 + 0.086 * sin(0.52 * beat) * (1 - look) - 0.137 * lookAgain;
  head.rotation.x =
    0.034 +
    0.017 * cos(beat) +
    0.053 * sin(0.411 * beat) +
    0.195 * nod -
    0.089 * lookAgain +
    0.016 * laugh -
    look * clamp(Math.atan2(delta.y - width * 0.42, Math.hypot(delta.x, delta.z)), -0.386, 0.39);
  head.rotation.z = 0.029 * sin(0.31 * beat) - 0.089 * look + 0.083 * lookAgain;
  const lift = bell(elapsed - 0.732, 0.202) * tip;
  crown.rotation.x = -0.219 * lift;
  crown.position.set(0, -3 + lift * 26, 4 * lift);
  head.position.y = 1643 + 1.71 * sin(beat) + 2.33 * laugh;
  smile.value = 0.417 * look + 0.553 * start(elapsed, 0.064, 0.384) + 0.068 * laugh;
  glance.value = clamp((angle - r.gaze) * look * 3, -2.223, 2.223);
  for (const { shoulder, elbow, sign, hand } of arms) {
    const shy = sign < 0;
    const wrist = V(
      sign * (237 + 13 * cos(beat) * sign),
      884 + 14 * sin(beat + sign),
      79 + 28 * cos(beat + sign),
    );
    const palm = new T.Quaternion();
    // Turn the fingers out as the hand comes up, then keep the tip of
    // the index finger on the brim through Sal's nod and laugh.
    if (shy) {
      const raised = V(-341 + 36 * sin(t * 6), 1467 + 27 * cos(beat), 193);
      wrist.lerp(raised, wave);
      wrist.z += 149 * sin(PI * wave);
      const pose = new T.Quaternion().setFromEuler(new T.Euler(-PI + 0.25, 1.43, 0.207 * sin(5 * t), 'ZXY'));
      palm.copy(pose);
      const hold = V(-46, 30, 112)
        .applyQuaternion(crown.quaternion)
        .add(crown.position)
        .applyQuaternion(head.quaternion)
        .add(head.position);
      const grip = new T.Quaternion().setFromUnitVectors(
        V(10, -123, 29).normalize(),
        V(0.532, 0.802, -0.413).normalize(),
      );
      const contact = hold.sub(V(10, -123, 29).applyQuaternion(grip));
      wrist.lerp(contact, tip);
      wrist.z += 188 * sin(PI * tip) * (1 - wave);
      palm.slerp(grip, tip);
    }
    reach(shoulder, elbow, wrist, V(sign * 0.671, -0.49, -0.191 + 0.447 * (wave + tip)), 298, 265);
    hand.position.copy(wrist);
    hand.quaternion.multiplyQuaternions(shoulder.quaternion, elbow.quaternion);
    if (shy) hand.quaternion.slerp(palm, min(1, wave + tip));
  }
}
export function updatePeople(t, crowdTime = t) {
  for (const rig of actors) pose(rig, t);
  for (const rig of neighbors) animateNeighbor(rig, crowdTime);
}

// Feet, wrists and props have concrete destinations. A two-link chain
// bends each limb toward its preferred elbow or knee while reaching them.
const down = V(0, -1, 0),
  orientation = new T.Quaternion();
export function reach(first, second, tip, pole, a, b) {
  const direction = tip.clone().sub(first.position);
  const distance = clamp(direction.length(), Math.abs(a - b) + 0.01, a + b - 0.01);
  direction.normalize();
  const axis = pole.addScaledVector(direction, -pole.dot(direction)).normalize();
  const along = (a * a - b * b + distance * distance) / (2 * distance);
  const across = sqrt(max(0, a * a - along * along));
  const fore = direction.clone().multiplyScalar(along).addScaledVector(axis, across);
  const lower = direction.multiplyScalar(distance).sub(fore);
  first.quaternion.setFromUnitVectors(down, fore.normalize());
  second.quaternion
    .copy(first.quaternion)
    .invert()
    .multiply(orientation.setFromUnitVectors(down, lower.normalize()));
}
function legs(body, mat, id, pants) {
  const leg = [];
  for (let s of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush(),
      shoe = new Brush();
    legsCloth(upper, lower, id, s, pants);
    shoesFor(shoe, id, s);
    const thigh = upper.mesh(body, mat),
      knee = lower.mesh(thigh, mat, 0, -412),
      foot = shoe.mesh(body, mat);
    leg.push({ s, thigh, knee, foot });
  }
  return leg;
}
function feet(r, side, hip, ankleY, ankleZ, roll = 0) {
  const { thigh, knee, foot, s } = side;
  thigh.position.set(s * 89, hip, 0);
  foot.position.set(s * (r.id === 6 ? 127 : r.id < 3 ? 118 : 82), ankleY, ankleZ);
  foot.rotation.set(roll, s * (r.id === 6 ? 0.211 : r.id < 3 ? 0.158 : 0.051), 0);
  reach(thigh, knee, foot.position, V(0.076 * s, 0, 1), 412, 408);
}
function fingers(b, s, skin) {
  b.ell(0, -2, 36, 41, 18.72, 51, skin, 0, 16, 8);
  b.ell(0, -1.4, 12, 32.63, 19.47, 31.7, skin, 0, 14, 8);
  b.ell(-s * 22, -7, 34, 19, 15, 27, skin, 0, 12, 8);
  b.tube([-s * 24, -5, 31], [-s * 41, -14, 60], 14, skin, 10, 10, 8);
  b.ell(-s * 41, -14, 60, 10.11, 10.33, 10.45, skin, 0, 10, 8);
  b.tube([-s * 41, -14, 60], [-s * 44, -15, 77], 10.16, skin, 8.6, 10, 8);
  b.ell(-s * 44, -15, 77, 8.719, 8.685, 9.226, skin, 0, 12, 8);
  b.ell(-s * 44, -7, 76, 6.11, 2.11, 6.935, 0xe8b79f, 0, 10);
}
function makePhone(b) {
  b.loft(
    [
      [-108, 32, 5],
      [-104, 38, 6],
      [43, 38, 6],
      [47, 32, 5],
    ],
    0x191f22,
    0,
    18,
  );
  panel(b, 2, 2, (u, t) => [33.7 - 67.4 * u, -96 + 134 * t, -6.41], 0xffffff, 17);
  b.ell(24, 32, 5, 9, 9, 3, 0x090a0d);
  b.ell(24, 32, 8, 6, 6, 1, 0x3e4349);
}
function wrists(arm, body, mat, id, s, skin) {
  const b = new Brush();
  if (id === 0) {
    fingers(b, s, skin);
    arm.tips = [];
    for (let i = 0; i < 4; i++) {
      const x = s * (-28 + 18 * i),
        f = new Brush(),
        L = [51, 60, 55, 43][i];
      f.ell(0, -0.846, -6, 9.91, 10.59, 17.44, skin, 0, 12, 8);
      f.tube([0, 0, -6], [0, 1, L * 0.426], 9.317, skin, 8.823, 12, 8);
      f.ell(0, 1, L * 0.426, 9.01, 9.14, 9.014, skin, 0, 12, 8);
      f.tube([0, 1, L * 0.426], [0, -6, L * 0.739], 8.71, skin, 7.865, 10, 8);
      f.ell(0, -6, L * 0.739, 8.019, 8.051, 8.09, skin, 0, 10, 8);
      f.tube([0, -6, L * 0.739], [0, -16, L], 7.874, skin, 6.954, 10, 8);
      f.ell(0, -16, L, 7, 6, 8, skin, 0, 8, 8);
      f.ell(0, -9.8, L - 2.9, 5.68, 2.784, 6.051, 0xe9b7a6, 0, 10);
      if (i === 2 && s === -1) f.tube([0, 0.15, 7], [0, 0.42, 10.55], 9.386, brass, 9.46, 12, 11);
      arm.tips.push(f.mesh(body, mat, x, 0, 71));
    }
  } else {
    if (id === 1 && s === 1) {
      // Thumb over the glass. Curl the other fingers across the back.
      b.ell(43, -49, 19, 23, 43, 26, skin);
      for (let j = 0; j < 4; j++) {
        let y = -73 + j * 19;
        b.tube([49, y, 19], [9, y + 4, 23], 11, skin, 9);
        b.tube([9, y + 4, 23], [-26, y + 6, 15], 9, skin, 8);
        b.ell(-26, y + 6, 15, 8, 8, 8, skin);
      }
      b.tube([46, -53, 8], [43, -27, -13], 15, skin, 12);
      b.tube([43, -27, -13], [18, -10, -17], 12, skin, 10);
      b.ell(18, -10, -17, 11, 12, 10, skin);
      for (let k = 0; k < b.p.length; k += 3) {
        b.p.data[k] -= 44;
        b.p.data[k + 1] += 66;
        b.p.data[k + 2] -= 19;
      }
    } else if (id === 1) cigarette(b, skin);
    else grip(b, s, skin);
  }
  arm.hand = b.mesh(body, mat);
  if (arm.tips) for (const digit of arm.tips) arm.hand.add(digit);
  if (id === 1 && s === 1) {
    const device = new Brush();
    makePhone(device);
    arm.device = device.mesh(body, mat);
  }
}
function aim(r, arm, x, y, z, rx, ry = 0, rz = 0, contact) {
  const { shoulder, elbow, sign, hand } = arm;
  hand.position.set(x, y, z);
  hand.rotation.set(rx, ry, rz, 'YXZ');
  if (contact) {
    const { q, wrist, reach: w } = contact;
    hand.position.lerp(wrist, w);
    hand.position.y += 72 * sin(PI * w);
    hand.quaternion.slerp(q, w);
  }
  const local = hand.position
    .clone()
    .sub(r.spine.position)
    .applyQuaternion(orientation.copy(r.spine.quaternion).invert());
  local.y += 900;
  reach(shoulder, elbow, local, V(sign * 0.78, -1, -0.58), 298, 265);
}
function write(r, t) {
  const u = writingTime(t),
    breath = sin(t * 2.1);
  const pause = T.MathUtils.smoothstep(u, 11.021, 12.237) * (1 - T.MathUtils.smoothstep(u, 18.11, 19.36));
  const nod = bell(u - 12.03, 0.889),
    lift = bell(u - 15, 1.014),
    study = bell(u - 17.072, 0.831);
  const hip = 586;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.x = 0.178 - 0.089 * pause + 0.011 * breath;
  r.spine.rotation.y = 0.06 * pause;
  r.head.rotation.set(
    0.251 + 0.064 * cos(t * 1.31) + 0.119 * nod - 0.338 * lift - 0.167 * study,
    0.44 * nod + 0.25 * study + 0.042 * sin(t * 1.721),
    0.032 - 0.113 * lift,
  );
  for (const side of r.leg) feet(r, side, hip, side.s > 0 ? 120 : 86, side.s > 0 ? 482 : 247);
  const hold = sip(r, u);
  for (const a of r.arms) {
    const s = a.sign;
    const handle = s > 0 ? hold.reach : 0;
    aim(
      r,
      a,
      s * (78 + 9 * cos(t * 4 + s)),
      831 + 2 * sin(t * 9 + s),
      393 + 9 * sin(t * 4.1 + s),
      0.018,
      -s * 0.13,
      0,
      s > 0 ? hold : null,
    );
    a.tips.forEach((tip, i) => {
      tip.rotation.x =
        0.047 +
        handle * (0.486 + i * 0.033) -
        (1 - pause) * 0.219 * Math.pow(max(0, cos(t * 17 + i * 2 + s * 1.4)), 3);
      tip.rotation.y = -0.034 + 0.019 * i;
    });
  }
  if (eye.position.distanceToSquared(r.target.position) < 32) typePage(t);
}
function breakTime(r, t) {
  const u = t % 14.7;
  const drag = T.MathUtils.smoothstep(u, 0.45, 1.53) * (1 - T.MathUtils.smoothstep(u, 3.3, 4.28));
  const exhale = bell(u - 4.29, 1.1);
  const check = bell(u - 9.6, 1.39);
  const hip = 867;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.x = -0.071 + 0.014 * sin(t * 2);
  r.head.rotation.set(
    0.35 - 0.294 * drag - 0.34 * exhale - 0.19 * check,
    0.193 * (1 - drag) - 0.39 * exhale - 0.77 * check,
    0.025 * sin(t * 1.1),
  );
  for (const side of r.leg) feet(r, side, hip, 86, side.s > 0 ? 191 : 51);
  for (const a of r.arms) {
    if (a.sign === 1) {
      const y = 1229 + 21 * cos(t * 0.918) - 112 * drag - 94 * check;
      a.device.position.set(103, y + 42, 301);
      a.device.rotation.set(0.688, -0.164, -0.147, 'YXZ');
      const palm = V(44, -66, 19).applyQuaternion(a.device.quaternion).add(a.device.position);
      aim(r, a, palm.x, palm.y, palm.z, 0.688, -0.164, -0.147);
    } else {
      // Work from the lips back to the wrist so the filter stays seated
      // through the inhale, including when the head subtly nods.
      const mouth = V(-6, -64, 93)
        .applyQuaternion(r.head.quaternion)
        .add(r.head.position)
        .add(r.torso.position)
        .applyQuaternion(r.spine.quaternion)
        .add(r.spine.position);
      const wrist = V(-302 + 28 * sin(t), 1032 + 29 * sin(t * 1.4), 245).lerp(
        mouth.clone().sub(V(101, 76, -45)),
        drag,
      );
      wrist.z += 71 * sin(PI * drag);
      aim(r, a, wrist.x, wrist.y, wrist.z, 0.2 * (1 - drag), -0.42 * (1 - drag), -0.95 * (1 - drag));
      const tip = V(80, 76, 40).applyQuaternion(a.hand.quaternion).add(wrist);
      r.smoke(t, tip, mouth, u > 3.59 && u < 4.74);
    }
  }
}
function puzzle(r, t) {
  const delta = eye.position.clone().sub(r.target.position);
  const near = 1 - T.MathUtils.smoothstep(delta.length(), 2, 3.1);
  r.attention =
    (r.attention || 0) + (near - (r.attention || 0)) * (1 - Math.exp(-5 * clamp(t - r.last, 0, 0.25)));
  r.last = t;
  const lift = r.attention,
    hip = 532;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.set(0.219 - 0.165 * lift + 0.011 * sin(t * 1.88), 0.01 * sin(t), 0);
  r.head.rotation.set(
    0.39 * (1 - lift) -
      lift * clamp(Math.atan2(delta.y - 1.26, Math.hypot(delta.x, delta.z)), -0.61, 0.49) +
      0.04 * sin(1.61 * t),
    -0.13 * cos(t * 1.2) * (1 - lift) + lift * clamp(Math.atan2(-delta.x, -delta.z), -1.05, 1.05),
    0.048 * lift,
  );
  const h = 931 - 97 * lift + 6 * sin(t * 1.65);
  r.paper.position.set(0, h, 498);
  r.paper.rotation.set(0.68 + 0.19 * lift, 0, 0.025 * sin(t * 1.28));
  holdPaper(r, t);
  for (const side of r.leg) feet(r, side, hip, 86, side.s === 1 ? 355 : 518);
}
function holdPaper(r, t) {
  const { paper } = r;
  paper.userData.rustle(t);
  for (const arm of r.arms) {
    const pos = V(...paperWrist(arm.sign))
      .applyQuaternion(paper.quaternion)
      .add(paper.position);
    const local = pos.sub(r.spine.position).applyQuaternion(orientation.copy(r.spine.quaternion).invert());
    local.y += 900;
    reach(arm.shoulder, arm.elbow, local, V(arm.sign * 0.648, -1, -0.63), 298, 265);
    arm.hand.position.copy(paper.position);
    arm.hand.quaternion.copy(paper.quaternion);
  }
}
function read(r, t) {
  const turn = bell((t % 11) - 8.5, 0.91),
    hip = 883,
    shift = 16 + 7 * sin(t * 0.413);
  r.spine.position.set(-shift, hip, 0);
  r.spine.rotation.set(
    0.018 - 0.042 * turn,
    0.054 * cos(t * 0.513) + 0.194 * turn,
    -0.026 - 0.014 * sin(t * 0.413),
  );
  r.head.rotation.set(
    0.394 - 0.302 * turn + 0.025 * sin(t * 0.7),
    -0.166 * cos(t * 1.557) + 0.691 * turn,
    0.02 * sin(t),
  );
  const h = 1320 + 10 * sin(t * 1.6) - 86 * turn;
  r.paper.position.set(5 + 47 * turn, h, 457 - 46 * turn);
  r.paper.rotation.set(
    0.416 + 0.133 * turn,
    0.023 * sin(t) + 0.191 * turn,
    0.041 * cos(0.71 * t) - 0.053 * turn,
  );
  holdPaper(r, t);
  for (const side of r.leg) feet(r, side, hip, 86, side.s > 0 ? 148 : -76);
}

// Moving and stationary poses blend over the last step. A glance leads
// the shoulders. Hands keep their own jobs while listening or waiting.
function walk(r, t) {
  const { x, z, heading, drive, action, gesture, stop, meters } = errand(r.id, t + r.start);
  const dt = clamp(t - r.last, 0, 0.1);
  r.last = t;
  const dx = x - eye.position.x;
  const shift =
    eye.position.y < 2.12
      ? Math.sign(dx) * max(0, 0.59 - abs(dx)) * bell(z - eye.position.z, 0.92) * drive
      : 0;
  r.offset += (shift - r.offset) * (1 - Math.exp(-dt * 5));
  // Only step aside if there is space clear of the tree wells and racks.
  let next = x + r.offset;
  if (abs(r.offset) > 0.001 && blocked(next, z)) next = x;
  r.target.position.set(next, 0, z);
  r.body.rotation.y = heading;
  const step = [1.069, 1.224, 1.64][r.id - 3];
  const phase = meters / ((step * r.target.scale.y) / 1.75);
  const k = phase * PI * 2;
  const run = r.id === 5 ? drive : 0;
  const look = gesture === 'window' ? action : 0;
  const checking = gesture === 'watch' ? action : 0;
  const wave = gesture === 'wave' ? action : 0;
  const hail = gesture === 'taxi' ? action * (0.65 + 0.35 * cos(stop * 1.04)) : 0;
  const stretch = gesture === 'stretch' ? action : 0;
  const nod = gesture === 'nod' ? action : 0;
  const hip = 878 - drive * (15 + 29 * cos(2 * k - 0.31)) - run * 24 + 2 * sin(2 * t);
  r.spine.position.set(17 * sin(k) * drive + 13 * action, hip, 0);
  r.spine.rotation.set(
    0.022 + 0.046 * drive + 0.095 * run + 0.115 * look + 0.09 * checking + 0.012 * sin(2 * t),
    0.071 * sin(k) * drive + 0.13 * checking + 0.07 * nod,
    0.025 * cos(k) * drive + 0.17 * stretch * sin(t * 1.9),
  );
  r.head.rotation.set(
    0.021 +
      0.034 * sin(k * 2 + 0.46) * drive +
      0.42 * checking +
      0.125 * look * cos(0.71 * t) +
      0.133 * nod * sin(t * 4.3) +
      0.14 * wave -
      0.107 * run,
    -0.139 * sin(t * 0.88) +
      0.237 * look * sin(1.33 * t) -
      0.35 * checking +
      0.467 * action * (gesture === 'traffic' || gesture === 'taxi') * sin(0.77 * t),
    -0.019 * cos(k) * drive + 0.087 * look,
  );
  for (const side of r.leg) {
    const p = (phase + (side.s < 0 ? 0.5 : 0)) % 1;
    const ground = 0.592 - 0.136 * run;
    const u = clamp((p - ground) / (1 - ground), 0, 1);
    const z = drive * (ground / 2 - p + u * u * (3 - 2 * u)) * step * 1000 + (1 - drive) * side.s * 69;
    feet(
      r,
      side,
      hip,
      86 + (101 + 93 * run) * sin(PI * u) * drive,
      z,
      (0.47 + 0.33 * run) * sin(2 * PI * u) * drive,
    );
    side.shade.position.z = z + 39;
    side.shade.material.opacity = 0.86 - 0.64 * sin(PI * u) * drive;
  }
  for (const { sign, shoulder, elbow } of r.arms) {
    if (r.id === 3) {
      reach(shoulder, elbow, V(...marketWrist(sign)), V(sign * 0.61, -1, -0.517), 298, 265);
    } else {
      const swing = sign * cos(k - 0.275) * drive;
      const lift = sign < 0 ? wave + hail : 0;
      const watch = sign < 0 ? checking : 0;
      shoulder.rotation.set(
        0.11 + 0.33 * swing + 0.43 * run - lift * 1.38 - 0.24 * watch - 1.86 * stretch,
        0.71 * watch,
        sign * (0.091 + 0.41 * lift + 0.68 * stretch),
        'ZXY',
      );
      elbow.rotation.set(
        -0.333 + 0.159 * swing - 1.03 * run - lift * 1.18 - 1.73 * watch - 0.43 * stretch,
        0,
        lift * (0.36 + 0.21 * sin(t * 6)),
      );
    }
  }
}
let sidewalkFixtures;
function blocked(x, z) {
  sidewalkFixtures ??= solids.filter(
    ({ min, max }) => min.x < 15.6 && max.x > -4.3 && min.y < 1.74 && max.y > 0.002,
  );
  return sidewalkFixtures.some(
    ({ min, max }) => x > min.x - 0.249 && x < max.x + 0.249 && z > min.z - 0.249 && z < max.z + 0.249,
  );
}
function animateNeighbor(r, t) {
  if (r.id === 0) write(r, t);
  else if (r.id === 1) breakTime(r, t);
  else if (r.id === 2) read(r, t);
  else if (r.id === 7) animateManny(r, t);
  else walk(r, t);
}
function neighbor(id, x, z, height, yaw, start) {
  const [skin, hair, shirt, pants] = looks[id];
  const mat = (shared[0] ??= cloth(false));
  const target = new T.Group();
  target.name = [
    'Writer',
    'Smoke break',
    'Evening edition',
    'Shopping',
    'Commuter',
    'Runner',
    'Sal',
    'Manny Ortiz',
  ][id];
  scene.add(target);
  target.position.set(x, 0, z);
  target.scale.setScalar(height);
  const body = joint(target, 0, 0, 0);
  body.scale.setScalar(1 / 1750);
  body.rotation.y = yaw;
  const leg = legs(body, mat, id, pants),
    spine = joint(body, 0, 900, 0),
    torso = joint(spine, 0, -900, 0);
  const coat = new Brush();
  coat.loft(
    [
      [787, 42, 31, 0, -14, 0.68],
      [822, 119, 65, 0, -7, 0.75],
      [869, 151, 94, 0, -6, 0.94],
      [883, 158, 97],
      [916, 160, 101],
      [947, 143, 96],
    ],
    pants,
    3,
  );
  const w = jacket(coat, id, skin, shirt);
  if (id === 3) {
    groceries(coat);
    carry(coat, skin);
  }
  coat.mesh(torso, mat);
  const head = joint(torso, 0, 1643, 19);
  const face = new Brush();
  portrait(face, id, skin, hair);
  if (id === 1 || id === 4 || id === 7) hat(face, id);
  face.mesh(head, mat);
  const arms = [];
  for (const sign of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush();
    sleeve(upper, lower, id, sign, skin, shirt);
    const shoulder = upper.mesh(torso, mat, sign * 183 * w, 1416, 0);
    const elbow = lower.mesh(shoulder, mat, 0, -298, 0);
    const arm = { shoulder, elbow, sign };
    if (id < 3 || id === 7) wrists(arm, body, mat, id, sign, skin);
    arms.push(arm);
  }
  shadow(body, 0, id === 0 ? 286 : 0, 1083, 620);
  for (const side of leg) {
    shadow(body, side.s * 107, 0, 301, 478);
    side.shade = body.children.at(-1);
  }
  const r = { id, target, body, leg, spine, torso, head, arms, start, offset: 0, last: 0 };
  if (!id) {
    const cup = new Brush(),
      drink = new Brush(),
      label = new Brush();
    tea(cup, drink, label);
    r.cup = cup.mesh(body, mat);
    r.tea = drink.mesh(r.cup, mat);
    r.tag = label.mesh(r.cup, mat);
  }
  if (id === 2 || id === 7) {
    r.paper = paperMesh(id === 7);
    body.add(r.paper);
  }
  if (id === 1) r.smoke = cigaretteSmoke(body);
  animateNeighbor(r, 0);
  if (id < 3 || id === 7) for (const side of leg) side.shade.position.z = side.foot.position.z + 41;
  neighbors.push(r);
}
export function spawnNeighbors() {
  neighbor(0, ...writer, 1.75, 0);
  neighbor(1, ...phone, 1.796, PI / 2);
  neighbor(2, ...reader, 1.751, -1.29);
  neighbor(3, 0, 0, 1.659, 0, 6.7);
  neighbor(4, 0, 0, 1.807, 0, 19.3);
  neighbor(5, 0, 0, 1.677, 0, 1.9);
  // MANNY (id 7) is built and animated in duet-manny.js. That file is the
  // model of how he looks and acts: a ragged, filthy, frightening man who
  // has lived rough for years, talks to himself and yells at anyone who
  // comes close, sitting in the way at the north barrier. Do not change,
  // clean up or soften his look or behaviour in later work.
  spawnManny();
}
