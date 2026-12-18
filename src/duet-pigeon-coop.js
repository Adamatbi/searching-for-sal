// The loft on the roof of 46 keeps a kit of tumblers as well as the one
// racer that comes home over the avenue. The sign over the cages says it:
// BIRDS OUT TILL DARK. Every few minutes the kit goes up off the zinc roof
// of the loft, twenty white and blue-bar birds, and wheels round the block
// in one tight banking loop, wings flashing as they turn into the low sun.
// Now and then one of them throws a backward somersault and drops a few
// feet before it catches up. After a few laps they come down onto the loft
// roof again. When the street lamps come on they come in for the night.
//
// A bamboo pole with a rag tied to the top leans on the end of the loft.
// Waving it sends the kit up, or keeps them up a little longer.
//
// Built like the geese: one instanced flock, placed from an always-drawn
// empty mesh once per frame, so nothing else in the world has to know.
import * as T from "three";
import {
  scene,
  solarTime,
  sun,
  line,
  plane,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, floor, atan2, sqrt, PI } = Math;
const tau = 2 * PI;
const count = 20;

// The loft on 46: roof group of the building at (-4, 13.55, 2) turned a
// quarter, the loft group inside it at (-3.97, 0, -2.61) turned another
// quarter. In world terms its centre is here and its own frame is turned
// half round, so loft x runs to world -x and loft z to world -z.
const loft = new T.Vector3(-6.61, 13.55, 5.97);
const toWorld = (x, y, z, out = new T.Vector3()) =>
  out.set(loft.x - x, loft.y + y, loft.z - z);

// The loop the kit flies: an egg-shaped ring over the street and both rows
// of roofs, rising and dipping twice a lap.
function course(a, out) {
  return out.set(
    3 + 11 * cos(a) + 1.8 * cos(2 * a),
    20 + 2.2 * sin(2 * a + 0.7) + 0.9 * sin(3 * a),
    -1.5 + 17 * sin(a),
  );
}
const lap = 8.6,
  spin = tau / lap,
  rise = 4,
  smooth = (a, b, x) => {
    const t = max(0, min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

// Where on the loop the loft is.
const home = (() => {
  const v = new T.Vector3(),
    above = toWorld(0, 4, 0);
  let best = 0,
    d = Infinity;
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * tau;
    course(a, v);
    const e = (v.x - above.x) ** 2 + (v.z - above.z) ** 2;
    if (e < d) {
      d = e;
      best = a;
    }
  }
  return best;
})();

// One tumbler, nose along +x, up +y, right wing along +z, about 33 cm
// beak to tail. 'wing' says how far out a vertex lies so the shader can
// flap or fold it; 'tone' picks the colour of the part.
function tumbler() {
  const pos = [],
    wing = [],
    tone = [];
  const tri = (a, b, c, w, k) => {
    for (const [p, ww] of [
      [a, w[0]],
      [b, w[1]],
      [c, w[2]],
    ]) {
      pos.push(...p);
      wing.push(ww);
      tone.push(k);
    }
  };
  const flat = [0, 0, 0];
  // Body: a plump diamond in section, fullest at the breast.
  const nose = [0.1, 0.02, 0],
    tail = [-0.1, 0.015, 0];
  const ring = [
    [0.02, 0.05, 0],
    [0.02, 0.005, 0.045],
    [0.02, -0.035, 0],
    [0.02, 0.005, -0.045],
  ];
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    tri(nose, a, b, flat, 0);
    tri(tail, b, a, flat, 0);
  }
  // Head: a small octahedron on the neck, and the beak.
  const h = [0.125, 0.055, 0],
    r = [0.03, 0.026, 0.022];
  const tips = [
    [h[0] + r[0], h[1], h[2]],
    [h[0] - r[0], h[1] - 0.01, h[2]],
    [h[0], h[1] + r[1], h[2]],
    [h[0], h[1] - r[1], h[2]],
    [h[0], h[1], h[2] + r[2]],
    [h[0], h[1], h[2] - r[2]],
  ];
  for (const x of [0, 1])
    for (const y of [2, 3])
      for (const z of [4, 5]) {
        const flip = (x + y + z) % 2;
        if (flip) tri(tips[x], tips[y], tips[z], flat, 1);
        else tri(tips[x], tips[z], tips[y], flat, 1);
      }
  tri([0.08, 0.05, 0.02], [0.08, 0.05, -0.02], h, flat, 1);
  tri([0.08, 0.05, 0.02], [0.06, 0.0, 0], [0.11, 0.035, 0], flat, 1);
  tri([0.08, 0.05, -0.02], [0.11, 0.035, 0], [0.06, 0.0, 0], flat, 1);
  tri([0.15, 0.055, 0.006], [0.15, 0.055, -0.006], [0.176, 0.049, 0], flat, 5);
  tri([0.15, 0.06, 0], [0.15, 0.045, 0], [0.176, 0.049, 0], flat, 5);
  // Tail fan with its dark band at the tip.
  for (const s of [1, -1]) {
    const a = [-0.09, 0.016, s * 0.025],
      b = [-0.165, 0.005, s * 0.042],
      c = [-0.19, 0.0, s * 0.047];
    tri([-0.09, 0.016, 0], a, b, flat, 0);
    tri([-0.09, 0.016, 0], b, [-0.165, 0.005, 0], flat, 0);
    tri([-0.165, 0.005, 0], b, c, flat, 2);
    tri([-0.165, 0.005, 0], c, [-0.19, 0.0, 0], flat, 2);
  }
  // Wings: the inner panel with two bars across it, then the pointed hand.
  for (const s of [-1, 1]) {
    const rf = [0.05, 0.03, s * 0.03],
      rb = [-0.06, 0.03, s * 0.03],
      ef = [0.045, 0.032, s * 0.16],
      eb = [-0.078, 0.03, s * 0.16],
      tip = [-0.07, 0.026, s * 0.33],
      trail = [-0.115, 0.026, s * 0.26];
    const mid = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
    const r1 = mid(rf, rb, 0.45),
      e1 = mid(ef, eb, 0.45),
      r2 = mid(rf, rb, 0.62),
      e2 = mid(ef, eb, 0.62),
      r3 = mid(rf, rb, 0.74),
      e3 = mid(ef, eb, 0.74),
      r4 = mid(rf, rb, 0.88),
      e4 = mid(ef, eb, 0.88);
    const w = [0.1, 0.5];
    const quad = (a, b, c, d, k) => {
      tri(a, c, b, [w[0], w[1], w[0]], k);
      tri(b, c, d, [w[0], w[1], w[1]], k);
    };
    quad(rf, r1, ef, e1, 0);
    quad(r1, r2, e1, e2, 4);
    quad(r2, r3, e2, e3, 0);
    quad(r3, r4, e3, e4, 4);
    quad(r4, rb, e4, eb, 0);
    tri(ef, tip, eb, [0.5, 1, 0.5], 3);
    tri(eb, tip, trail, [0.5, 1, 0.85], 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("wing", new T.Float32BufferAttribute(wing, 1));
  g.setAttribute("tone", new T.Float32BufferAttribute(tone, 1));
  return g;
}

const material = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: {
    time: { value: 0 },
    sun: { value: sun },
    dusk: { value: 0 },
  },
  vertexShader: `attribute float wing;attribute float tone;attribute vec4 beat;
attribute vec3 coat;attribute vec3 mark;
uniform float time;varying vec3 W;varying vec3 C;
void main(){
 vec3 p=position;
 float w=abs(wing),open=beat.z;
 // Folded, the wing lies along the back with the hand over the tail.
 p.z*=mix(.24,1.,open);
 p.x-=(1.-open)*.1*w;
 p.y+=(1.-open)*.018*w;
 float a=time*beat.x*6.2832+beat.y;
 float s=sin(a)+.2*sin(2.*a);
 p.y+=open*(beat.w*s*.17*w+.03*w*(1.-beat.w));
 p.x+=open*beat.w*-.03*cos(a)*w*w;
 C=tone<.5?coat:tone<1.5?mark:tone<2.5?mark:tone<3.5?mix(coat,mark,.6):tone<4.5?mark:vec3(.82,.66,.62);
 vec4 o=modelMatrix*instanceMatrix*vec4(p,1.);W=o.xyz;
 gl_Position=projectionMatrix*viewMatrix*o;}`,
  fragmentShader: `uniform vec3 sun;uniform float dusk;varying vec3 W;varying vec3 C;
void main(){
 vec3 n=normalize(cross(dFdx(W),dFdy(W)));
 float f=abs(dot(n,sun));
 vec3 c=C*(.42+.58*f);
 // The flash: a wing turned square to the low sun lights up.
 c+=vec3(1.,.82,.62)*pow(f,9.)*.38*max(0.,sun.y+.25);
 c*=1.-.45*dusk;
 float d=length(W-cameraPosition);
 vec3 sky=vec3(.55,.62,.74);
 c=mix(sky,c,clamp(1.12-d/600.,.5,.97));
 gl_FragColor=vec4(c,1.);
}`,
});

// The kit: pied, white and blue bar, each with its own place in the loop,
// its own beat and its own spot on the loft roof.
function birds() {
  const r = variation(46017);
  const white = [0.93, 0.92, 0.89],
    blue = [0.55, 0.58, 0.64],
    bar = [0.22, 0.24, 0.28],
    neck = [0.3, 0.36, 0.38],
    red = [0.55, 0.36, 0.3];
  const kinds = [
    [white, white],
    [white, white],
    [white, [0.86, 0.85, 0.83]],
    [blue, bar],
    [white, neck],
    [blue, neck],
    [white, red],
  ];
  const out = [];
  for (let i = 0; i < count; i++) {
    const [coat, mark] = kinds[floor(r() * kinds.length)];
    // Their spots on the zinc: two loose rows, a few up on the back.
    const xl = -0.98 + (i / (count - 1)) * 1.96 + (r() - 0.5) * 0.06;
    const zl = [0.32, -0.05, -0.4][i % 3] + (r() - 0.5) * 0.12;
    const yl = 2.255 - 0.102 * zl;
    out.push({
      coat,
      mark,
      perch: toWorld(xl, yl, zl),
      // Most sit facing out over the cages, a few any old way.
      facing: -pi / 2 + (r() < 0.75 ? (r() - 0.5) * 0.8 : r() * tau),
      along: (r() - 0.5) * 0.42,
      out: (r() - 0.5) * 3.2,
      lift: (r() - 0.5) * 1.8,
      off: r() * 1.1,
      down: r() * 1.4,
      wander: [r() * tau, r() * tau, r() * tau],
      beat: 4.3 + r() * 0.9,
      phase: r() * tau,
      seed: floor(r() * 1e6),
    });
  }
  return out;
}

export function pigeonCoop() {
  const kit = birds();
  const shape = tumbler();
  const beats = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const coats = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  const marks = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  kit.forEach((b, i) => {
    coats.setXYZ(i, ...b.coat);
    marks.setXYZ(i, ...b.mark);
  });
  shape.setAttribute("beat", beats);
  shape.setAttribute("coat", coats);
  shape.setAttribute("mark", marks);
  const flock = new T.InstancedMesh(shape, material, count);
  flock.frustumCulled = false;
  flock.name = "duet / pigeon kit";
  scene.add(flock);

  const driver = new T.Mesh(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(new Float32Array(9), 3),
    ),
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  driver.frustumCulled = false;
  driver.renderOrder = -1e9;
  driver.name = "duet / pigeon kit schedule";
  scene.add(driver);

  // The flight under way, if any, and when the next one goes up.
  let flight = null,
    next = 25,
    released = 0;
  const lapsFor = () => 3 + floor(variation(7019 + released * 31)() * 3);
  function release(t, laps = lapsFor()) {
    released++;
    flight = { t0: t, laps };
  }
  const ends = (f) => rise + f.laps * lap;
  const over = (f) => ends(f) - 1.2 + 1.5 + 2.8 + 0.3;

  // Where bird b is at time t. Also reports how far it is through
  // taking off (u) and landing (v), and the tumble it is in.
  const a = new T.Vector3(),
    c = new T.Vector3(),
    tangent = new T.Vector3(),
    side = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  const state = { u: 0, v: 0, roll: 0 };
  function slot(b, tau0, t, out) {
    const phi =
      home + spin * (tau0 - rise) - b.along - 0.05 * sin(t * 0.6 + b.wander[2]);
    course(phi, out);
    course(phi + 0.01, a);
    tangent.subVectors(a, out).normalize();
    side.crossVectors(tangent, up).normalize();
    out.addScaledVector(side, b.out + 0.35 * sin(t * 0.8 + b.wander[0]));
    out.y += b.lift + 0.3 * sin(t * 1.1 + b.wander[1]);
    return out;
  }
  function where(b, t, out) {
    state.u = 0;
    state.v = 1;
    state.roll = 0;
    if (!flight) return out.copy(b.perch);
    const s = t - flight.t0;
    const u = max(0, min(1, (s - b.off) / 3.2));
    if (u <= 0) return out.copy(b.perch);
    const end = ends(flight);
    const v = max(0, min(1, (s - (end - 1.2 + b.down)) / 2.8));
    state.u = u;
    state.v = v;
    slot(b, s, t, out);
    // A backward somersault, now and then, a few feet of height lost.
    if (u >= 1 && v <= 0) {
      const k = floor((s - rise) / lap);
      for (const j of [k, k - 1]) {
        if (j < 0) continue;
        const q = variation(b.seed + j * 7919);
        if (q() > 0.32) continue;
        const at = rise + (j + 0.15 + 0.7 * q()) * lap;
        const f = (s - at) / 0.6;
        if (f > 0 && f < 1) {
          state.roll = tau * smooth(0, 1, f);
          out.y -= 0.7 * sin(PI * f);
        }
      }
    }
    if (u < 1) {
      c.copy(b.perch);
      c.y += 2.6 * (1 - (1 - u) * (1 - u));
      out.lerp(c, 1 - smooth(0.15, 1, u));
    }
    if (v > 0) {
      c.copy(b.perch);
      c.y += 0.9 * sin(PI * min(1, v * 1.15)) * (1 - v);
      out.lerp(c, smooth(0, 1, v));
    }
    return out;
  }

  const p = new T.Vector3(),
    p0 = new T.Vector3(),
    p1 = new T.Vector3(),
    vel = new T.Vector3(),
    acc = new T.Vector3(),
    fwd = new T.Vector3(),
    lift = new T.Vector3(),
    wingward = new T.Vector3(),
    m = new T.Matrix4(),
    s = new T.Matrix4(),
    tmp = new T.Vector3();
  const size = 1.35;
  s.makeScale(size, size, size);
  const dt = 0.05;
  let stamp = NaN;
  driver.onBeforeRender = function () {
    const t = solarTime.value;
    if (t === stamp) return;
    stamp = t;
    const dark = lampPower.value;
    material.uniforms.time.value = t;
    material.uniforms.dusk.value = dark;
    if (!flight && t >= next && dark < 0.5) release(t);
    if (flight) {
      const sofar = t - flight.t0;
      // Lamps on: the next time round past the loft, they come in.
      if (dark >= 0.5 && sofar > rise) {
        const done = Math.ceil((sofar - rise) / lap + 0.15);
        flight.laps = min(flight.laps, max(1, done));
      }
      if (sofar > over(flight)) {
        flight = null;
        next = t + 150 + variation(911 + released)() * 70;
      }
    }
    kit.forEach((b, i) => {
      where(b, t, p);
      const { u, v, roll } = state;
      const flying = u > 0 && v < 1;
      let open = 0,
        amp = 0,
        rate = b.beat;
      if (flying) {
        open = 1 - smooth(0.9, 1, v);
        const circling = u >= 1 && v <= 0;
        amp = circling
          ? 0.3 + 0.7 * max(0, min(1, sin(t * 0.55 + b.phase) * 1.6 + 0.35))
          : 1;
        if (!circling) rate *= 1.25;
      }
      beats.setXYZW(i, rate, b.phase, open, amp);
      if (!flying || u < 0.02) {
        // Sitting: a slow turn of the body, a bob.
        const yaw = b.facing + 0.25 * sin(t * 0.09 + b.wander[0]);
        fwd.set(cos(yaw), 0, sin(yaw));
        p.y += 0.004 * sin(t * 1.7 + b.phase);
        wingward.crossVectors(fwd, up);
        m.makeBasis(fwd, up, wingward).setPosition(p).multiply(s);
        flock.setMatrixAt(i, m);
        return;
      }
      where(b, t - dt, p0);
      where(b, t + dt, p1);
      vel.subVectors(p1, p0).divideScalar(2 * dt);
      acc
        .copy(p1)
        .add(p0)
        .addScaledVector(p, -2)
        .divideScalar(dt * dt);
      // Heading from the horizontal motion, pitch held to sensible angles.
      const flatSpeed = sqrt(vel.x * vel.x + vel.z * vel.z);
      if (flatSpeed > 0.4) tmp.set(vel.x / flatSpeed, 0, vel.z / flatSpeed);
      else tmp.set(cos(b.facing), 0, sin(b.facing));
      const pitch = max(-0.8, min(0.8, atan2(vel.y, max(flatSpeed, 1.5))));
      fwd.copy(tmp).multiplyScalar(cos(pitch)).addScaledVector(up, sin(pitch));
      side.crossVectors(fwd, up).normalize();
      const bank = max(-1.15, min(1.15, atan2(acc.dot(side), 9.8)));
      lift.crossVectors(side, fwd).normalize();
      lift.multiplyScalar(cos(bank)).addScaledVector(side, sin(bank));
      if (roll) {
        // Nose up and over backwards, about the line of the wings.
        tmp.copy(fwd);
        fwd.multiplyScalar(cos(roll)).addScaledVector(lift, sin(roll));
        lift.multiplyScalar(cos(roll)).addScaledVector(tmp, -sin(roll));
      }
      wingward.crossVectors(fwd, lift);
      m.makeBasis(fwd, lift, wingward).setPosition(p).multiply(s);
      flock.setMatrixAt(i, m);
    });
    beats.needsUpdate = true;
    flock.instanceMatrix.needsUpdate = true;
  };

  // The flag: a bamboo pole leaning on the end of the loft with a rag of
  // old red flannel tied to the top. Built in the loft's own frame.
  canvas("duetKitRag", 64, 48, (c, w, h) => {
    c.fillStyle = "#9c2f2a";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.55;
    c.fillStyle = "#3a1a1c";
    for (let x = 4; x < w; x += 16) c.fillRect(x, 0, 6, h);
    for (let y = 6; y < h; y += 16) c.fillRect(0, y, w, 6);
    c.globalAlpha = 0.35;
    c.fillStyle = "#e9d6b4";
    for (let x = 12; x < w; x += 16) c.fillRect(x, 0, 1, h);
    for (let y = 14; y < h; y += 16) c.fillRect(0, y, w, 1);
    c.globalAlpha = 1;
    // Frayed edge where it was torn from the shirt.
    c.clearRect(w - 3, 0, 3, h);
    for (let y = 0; y < h; y += 3)
      ((c.fillStyle = "#9c2f2a"), c.fillRect(w - 3, y, 2, 1));
  });
  const lean = new T.Vector3(-0.4, 2.13, 0).normalize(),
    length = 3.3,
    top = lean.clone().multiplyScalar(length);
  let waving = -1e9,
    waved = false;
  const swing = new T.Matrix4(),
    flap = new T.Matrix4(),
    shift = new T.Matrix4();
  const sway = (t) => {
    const w = t - waving;
    if (w < 0 || w > 4.5) return 0.012 * sin(t * 0.7);
    // Lifted off the loft and swung back and forth over the roof.
    const env = sin(PI * min(1, w / 4.5));
    return env * (0.4 * sin(w * 4.2) - 0.42);
  };
  const flutter = (t) => {
    const w = t - waving;
    const hard = w > 0 && w < 4.5 ? 1 : 0;
    return (
      0.45 * sin(t * 1.7) + 0.22 * sin(t * 3.3 + 1) + hard * 0.6 * sin(t * 9.0)
    );
  };
  group(loft.x, loft.y, loft.z, pi, () => {
    group(1.55, 0, 0.2, 0, () => {
      animateParts(
        0,
        0,
        0,
        (mm, t) => mm.makeRotationZ(sway(t)),
        () => {
          line(0, 0, 0, top.x, top.y, top.z, 0.016, 0xc8b06c, "pole", "wood");
          // The nodes of the cane.
          for (let k = 1; k < 10; k++) {
            const a0 = lean.clone().multiplyScalar(k * 0.33),
              a1 = lean.clone().multiplyScalar(k * 0.33 + 0.014);
            line(
              a0.x,
              a0.y,
              a0.z,
              a1.x,
              a1.y,
              a1.z,
              0.019,
              0x9c8448,
              "pole",
              "wood",
            );
          }
        },
        30,
      );
      animateParts(
        0,
        0,
        0,
        (mm, t) => {
          mm.makeRotationZ(sway(t));
          shift.makeTranslation(top.x, top.y, top.z);
          flap.makeRotationAxis(lean, flutter(t));
          mm.multiply(shift).multiply(flap);
          return mm.multiply(shift.makeTranslation(-top.x, -top.y, -top.z));
        },
        () => {
          // Two leaves back to back so the rag reads from either side.
          const y = top.y - 0.15,
            z = 0.215;
          plane(
            top.x - 0.004,
            y,
            z,
            0.4,
            0.27,
            0xffffff,
            "duetKitRag",
            -pi / 2,
          );
          plane(top.x + 0.004, y, z, 0.4, 0.27, 0xffffff, "duetKitRag", pi / 2);
          line(
            top.x,
            top.y - 0.03,
            0.01,
            top.x,
            top.y - 0.01,
            0.02,
            0.006,
            0xd9c9a4,
            "pole",
          );
        },
        30,
      );
      const hand = lean.clone().multiplyScalar(1.2);
      touch(hand.x, hand.y, 0, 0.35, 1.6, "Wave the flag", (audio) => {
        waving = solarTime.value;
        audio?.toy?.("wind");
        const t = solarTime.value;
        if (!flight) release(t);
        else if (t - flight.t0 < ends(flight) - 1.5)
          flight.laps = min(flight.laps + 2, 9);
        if (!waved) {
          waved = true;
          worked.listen?.("egg", {
            id: "pigeon-kit",
            name: "Out till dark",
            line: "Waved the rag on the pole by the pigeon loft on 46 and the kit went up, twenty birds wheeling round the block above Hudson Street. One of them turned a somersault in the air and caught up. The sign on the loft says they stay out till dark.",
          });
        }
      });
    });
  });

  if (typeof window !== "undefined")
    window.__duetPigeons = {
      release: (laps = 3) => release(solarTime.value, laps),
      state: () =>
        flight
          ? { up: solarTime.value - flight.t0, laps: flight.laps }
          : { next: next - solarTime.value },
    };
}
