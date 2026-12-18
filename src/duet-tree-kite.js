// Otis's kite. Otis, on the third floor of 47, mends wooden boats and keeps
// the offcuts. For Sunday's roof meet he split two strips of spruce, papered
// them corner to corner in red and yellow like code flag O, which means man
// overboard, and painted a grinning fish across both halves. It flew well
// for about four minutes. Then the wind took it one door up the block and
// put it in the crown of the street tree outside 49, where it is still
// sitting in a fork with its tail of knotted rag bows hanging down through
// the leaves, signalling man overboard to Hudson Street. The line comes
// down over a bough to the spool, which hangs just out of reach of a grown
// man and turns slowly on the end of its string. A tug brings down a few
// leaves and sets the fish shaking, but it doesn't come loose.
import * as T from "three";
import { add, line, canvas, shapes, animateParts, pi } from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { swing } from "./washline.js";

const { sin, cos, min, max, abs } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);

// The bed at (10.6, -6.12), scale 0.93. In the tree's own frame its fourth
// scaffold limb runs out toward 49 and forks three ways at (1.80, 4.41,
// -0.54); the kite's bottom point is jammed in that fork. The line goes back
// over the same limb further in, at (1.45, 4.27, -0.46), and hangs from there.
const bed = { x: 10.6, z: -6.12, s: 0.93 };
const tree = (x, y, z) => V(bed.x + bed.s * x, bed.s * y, bed.z + bed.s * z);
const fork = tree(1.8, 4.41, -0.54);
const B = fork.clone().add(V(0, 0.045, 0)); // the kite's bottom point
const D = tree(1.449, 4.274, -0.456).add(V(0, 0.044, 0)); // over the bough
const spoolY = 2.55; // just beyond a grown-up's hand
const drop = D.y - spoolY;

// The kite's frame: n out of the painted face (down toward the sidewalk
// and out toward 49), u up the spine, v across to the painted right.
const n = V(0.55, -0.7, 0.15).normalize();
const u = V(0, 1, 0).addScaledVector(n, -n.y).normalize();
u.applyAxisAngle(n, 0.42);
const v = new T.Vector3().crossVectors(u, n);
const L = 0.64, // bottom point to top point
  W = 0.48, // across the spar
  S = 0.64; // the spar sits this far up the spine

const spruce = 0xd9b47c,
  twine = 0xe9e2cf;
const rags = [
  0xece6d4, 0x2f5e9e, 0xd8432f, 0xf0c23a, 0x3d7a4a, 0x8f63a8, 0xe9e2cf,
  0xc9763a,
];
const fall = [0xffc13b, 0xf5a22b, 0xf7791a, 0xe54913, 0xffda66, 0xdd6519];

// ---- The paper: a diamond in its own frame, bottom point at the origin --
function sails() {
  if (shapes.duetKiteFront) return;
  const corners = [
    [0, 0],
    [0.5, S],
    [0, 1],
    [-0.5, S],
  ];
  const make = (back) => {
    const pos = [],
      uv = [];
    const z = back ? -0.0008 : 0;
    const P = (i) => [corners[i][0], corners[i][1], z];
    // From behind the picture reads left to right too.
    const U = (i) => [
      back ? 0.5 - corners[i][0] : 0.5 + corners[i][0],
      corners[i][1],
    ];
    const tri = (a, b, c) => {
      const order = back ? [a, c, b] : [a, b, c];
      for (const i of order) {
        pos.push(...P(i));
        uv.push(...U(i));
      }
    };
    tri(0, 1, 2);
    tri(0, 2, 3);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  };
  shapes.duetKiteFront = make(false);
  shapes.duetKiteBack = make(true);
}

// Canvas y runs down from the top point; x from the left corner.
const red = "#c8322a",
  yellow = "#f2c230";
function halves(c, w, h, left, right) {
  c.fillStyle = left;
  c.fillRect(0, 0, w / 2, h);
  c.fillStyle = right;
  c.fillRect(w / 2, 0, w / 2, h);
  // The glued seam down the spine.
  c.fillStyle = "rgba(90,50,20,0.25)";
  c.fillRect(w / 2 - 3, 0, 6, h);
}
function paint() {
  canvas("duetKiteFace", 384, 512, (c, w, h) => {
    halves(c, w, h, yellow, red);
    const y = (t) => (1 - t) * h; // t: height up the spine
    c.lineCap = "round";
    c.lineJoin = "round";
    // Scales over the lower body, in white poster paint gone thin.
    c.strokeStyle = "rgba(255,250,235,0.55)";
    c.lineWidth = 5;
    for (let row = 0; row < 4; row++)
      for (let k = -3; k <= 3; k++) {
        const cx = w / 2 + k * 34 + (row % 2) * 17,
          cy = y(0.38 - row * 0.08);
        c.beginPath();
        c.arc(cx, cy, 15, 0.15 * pi, 0.85 * pi);
        c.stroke();
      }
    // Side fins out at the corners.
    c.fillStyle = "#1e2a44";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(w / 2 + s * 120, y(S + 0.03));
      c.lineTo(w / 2 + s * 178, y(S + 0.09));
      c.lineTo(w / 2 + s * 170, y(S - 0.06));
      c.closePath();
      c.fill();
    }
    // Two big eyes, one on each colour, looking off to the left.
    for (const s of [-1, 1]) {
      const ex = w / 2 + s * 62,
        ey = y(0.78);
      c.fillStyle = "#fffdf6";
      c.beginPath();
      c.arc(ex, ey, 40, 0, 2 * pi);
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = "#1e2a44";
      c.stroke();
      c.fillStyle = "#14161c";
      c.beginPath();
      c.arc(ex - 12, ey + 6, 18, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#fffdf6";
      c.beginPath();
      c.arc(ex - 18, ey - 1, 6, 0, 2 * pi);
      c.fill();
    }
    // The grin, from fin to fin, with one tooth missing.
    c.strokeStyle = "#1e2a44";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(w / 2 - 98, y(0.6));
    c.quadraticCurveTo(w / 2, y(0.44), w / 2 + 98, y(0.6));
    c.stroke();
    c.fillStyle = "#fffdf6";
    for (let k = -3; k <= 3; k++) {
      if (k === 1) continue;
      const tx = w / 2 + k * 22,
        ty = y(0.6) + 28 - 0.0035 * (k * 22) ** 2;
      c.fillRect(tx - 7, ty - 2, 14, 12);
    }
    // Where a twig went through the paper on the way in.
    c.strokeStyle = "#3a2414";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(w * 0.74, y(0.5));
    c.lineTo(w * 0.79, y(0.47));
    c.lineTo(w * 0.77, y(0.43));
    c.lineTo(w * 0.83, y(0.4));
    c.stroke();
  });
  canvas("duetKiteBack", 384, 512, (c, w, h) => {
    // Seen from behind the red half is on the left.
    halves(c, w, h, "#b85a4c", "#e0c07a");
    const y = (t) => (1 - t) * h;
    // The fish shows through faintly.
    c.strokeStyle = "rgba(40,30,30,0.18)";
    c.lineWidth = 6;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(w / 2 + s * 62, y(0.78), 40, 0, 2 * pi);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(w / 2 - 98, y(0.6));
    c.quadraticCurveTo(w / 2, y(0.44), w / 2 + 98, y(0.6));
    c.stroke();
    write(c, "FLAG O", 60, y(0.33), {
      who: "otis",
      px: 30,
      tool: "pencil",
      color: "#3a3430",
    });
    write(c, "man overboard", 60, y(0.27), {
      who: "otis",
      px: 22,
      tool: "pencil",
      color: "#3a3430",
    });
    write(c, "47 roof meet, Oct 25", 76, y(0.19), {
      who: "otis",
      px: 17,
      tool: "pencil",
      color: "#3a3430",
    });
  });
}

// ---- Placing things in the kite's frame ---------------------------------
const K = (a, b, c = 0) =>
  B.clone().addScaledVector(v, a).addScaledVector(u, b).addScaledVector(n, c);
const kiteEuler = new T.Euler().setFromRotationMatrix(
  new T.Matrix4().makeBasis(v, u, n),
  "YXZ",
);
const knot = K(0, 0.26, 0.13);

function kite() {
  const e = kiteEuler;
  add(
    "duetKiteFront",
    B.x,
    B.y,
    B.z,
    W,
    L,
    1,
    0xffffff,
    "duetKiteFace",
    e.x,
    e.y,
    e.z,
  );
  add(
    "duetKiteBack",
    B.x,
    B.y,
    B.z,
    W,
    L,
    1,
    0xffffff,
    "duetKiteBack",
    e.x,
    e.y,
    e.z,
  );
  // Spine and spar behind the paper, lashed where they cross.
  const back = -0.007;
  const a = K(0, -0.01, back),
    b = K(0, L + 0.01, back),
    l = K(-W / 2 - 0.005, L * S, back - 0.004),
    r = K(W / 2 + 0.005, L * S, back - 0.004);
  line(a.x, a.y, a.z, b.x, b.y, b.z, 0.0045, spruce, "pole", "wood");
  line(l.x, l.y, l.z, r.x, r.y, r.z, 0.004, spruce, "pole", "wood");
  const x = K(0, L * S, back - 0.002);
  add("ball", x.x, x.y, x.z, 0.018, 0.018, 0.018, twine);
  // The edge string round the four points.
  const pts = [
    K(0, 0, -0.0025),
    K(W / 2, L * S, -0.0025),
    K(0, L, -0.0025),
    K(-W / 2, L * S, -0.0025),
  ];
  for (let i = 0; i < 4; i++) {
    const p = pts[i],
      q = pts[(i + 1) % 4];
    line(p.x, p.y, p.z, q.x, q.y, q.z, 0.0012, twine);
  }
  // The bridle: two legs out from the face to a knot, and the flying line
  // back down and in to the bough.
  for (const t of [0.12, 0.7]) {
    const p = K(0, L * t, 0.002);
    line(p.x, p.y, p.z, knot.x, knot.y, knot.z, 0.0011, twine);
  }
  add("ball", knot.x, knot.y, knot.z, 0.008, 0.008, 0.008, twine);
  line(knot.x, knot.y, knot.z, D.x, D.y, D.z, 0.0012, twine);
}

// ---- The tail: knotted rags on a length of twine ------------------------
const segs = 13,
  seg = 0.12;
const restOf = (k) => B.clone().add(V(0, -k * seg, 0));
function tailPiece(k, r) {
  const a = restOf(k),
    b = restOf(k + 1);
  line(a.x, a.y, a.z, b.x, b.y, b.z, 0.0011, twine);
  // A bow at the lower end: a knot and two flattened loops either side.
  const c = rags[Math.floor(r(0, rags.length))];
  const yaw = r(-pi, pi),
    w = r(0.038, 0.055);
  add("ball", b.x, b.y, b.z, 0.012, 0.014, 0.012, c);
  for (const s of [-1, 1])
    add(
      "ball",
      b.x + s * w * 0.55 * cos(yaw),
      b.y + r(-0.004, 0.006),
      b.z - s * w * 0.55 * sin(yaw),
      w,
      0.022,
      0.01,
      c,
      "white",
      0,
      yaw,
      s * r(0.15, 0.4),
    );
}

// ---- The spool on the end of the line ------------------------------------
function hanging() {
  line(D.x, D.y, D.z, D.x, spoolY + 0.03, D.z, 0.0012, twine);
}
function spool() {
  const y = spoolY,
    len = 0.075;
  // Axis level, along x; the line is tied round the middle.
  add(
    "pole",
    D.x,
    y,
    D.z,
    0.022,
    len * 0.86,
    0.022,
    0xa8794a,
    "wood",
    0,
    0,
    pi / 2,
  );
  add(
    "pole",
    D.x,
    y,
    D.z,
    0.042,
    len * 0.7,
    0.042,
    twine,
    "white",
    0,
    0,
    pi / 2,
  );
  for (const s of [-1, 1])
    add(
      "pole",
      D.x + s * len * 0.42,
      y,
      D.z,
      0.064,
      0.008,
      0.064,
      0xb88a56,
      "wood",
      0,
      0,
      pi / 2,
    );
  add("ball", D.x, y + 0.021, D.z, 0.008, 0.008, 0.008, twine);
}

export function treeKite() {
  sails();
  paint();
  const r = variation(47181);
  const st = {
    last: -1,
    ax: 0,
    vx: 0,
    au: 0,
    vu: 0,
    slip: 0,
    slipTo: 0,
    shake: 0,
    px: 0,
    pz: 0,
    vpx: 0,
    vpz: 0,
    spin: 0,
    tugs: 0,
    seen: false,
  };
  const dirs = [];
  for (let k = 0; k < segs; k++) dirs.push(V(0, -1, 0));
  const joints = [];
  for (let k = 0; k <= segs; k++) joints.push(new T.Vector3());
  const down = V(0, -1, 0);

  function think(time) {
    if (time === st.last) return;
    const dt = st.last < 0 ? 0 : min(0.05, max(0, time - st.last));
    st.last = time;
    const w = swing(time),
      w2 = swing(time + 7.7);
    // The kite tugging at the fork: a stiff spring, pushed by the gusts.
    for (let s = 0; s < 2; s++) {
      const h = dt / 2;
      st.vx += (-40 * (st.ax - 0.9 * w) - 3.2 * st.vx) * h;
      st.vu += (-30 * (st.au - 0.6 * w2) - 3 * st.vu) * h;
      st.ax += st.vx * h;
      st.au += st.vu * h;
      // The line and spool, a pendulum from the bough.
      const k = 9.8 / drop;
      st.vpx += (-k * (st.px - 0.25 * w) - 0.5 * st.vpx) * h;
      st.vpz += (-k * (st.pz - 0.18 * w2) - 0.5 * st.vpz) * h;
      st.px += st.vpx * h;
      st.pz += st.vpz * h;
    }
    st.slip += (st.slipTo - st.slip) * min(1, dt * 3);
    st.shake = max(0, st.shake - dt * 0.35);
    st.spin += dt * (0.35 + 1.5 * abs(st.vpx + st.vpz));
    // The tail streams down and away with the wind, more toward its end.
    const blow = abs(w) * 4 + 0.6 * st.shake;
    joints[0].copy(B).addScaledVector(u, st.slip);
    for (let k = 0; k < segs; k++) {
      const f = (k + 1) / segs;
      const theta = min(
        1.1,
        (0.06 + blow + 0.05 * sin(time * 1.3 + k)) * (0.25 + 0.75 * f) +
          (0.07 + 0.3 * st.shake) * f * sin(time * 6.2 - 0.9 * k),
      );
      const phi = 4.5 + 0.5 * sin(time * 0.6 + 0.35 * k) + 0.6 * w2;
      dirs[k].set(sin(theta) * cos(phi), -cos(theta), sin(theta) * sin(phi));
      joints[k + 1].copy(joints[k]).addScaledVector(dirs[k], seg);
    }
  }

  // The kite, line and bridle, pivoting on the point in the fork.
  const R1 = new T.Matrix4(),
    R2 = new T.Matrix4(),
    tmp = new T.Matrix4(),
    q = new T.Quaternion();
  animateParts(
    B.x,
    B.y,
    B.z,
    (m, time) => {
      think(time);
      m.makeTranslation(u.x * st.slip, u.y * st.slip, u.z * st.slip);
      m.multiply(R1.makeRotationAxis(v, 0.14 * st.ax));
      m.multiply(R2.makeRotationAxis(u, 0.1 * st.au));
      return false;
    },
    kite,
    34,
  );
  for (let k = 0; k < segs; k++) {
    const rest = restOf(k);
    animateParts(
      rest.x,
      rest.y,
      rest.z,
      (m, time) => {
        think(time);
        q.setFromUnitVectors(down, dirs[k]);
        m.makeRotationFromQuaternion(q);
        const p = joints[k];
        m.premultiply(
          tmp.makeTranslation(p.x - rest.x, p.y - rest.y, p.z - rest.z),
        );
        return false;
      },
      () => tailPiece(k, r),
      30,
    );
  }
  // The line hanging from the bough, and the spool turning on its end.
  const E = new T.Euler();
  const pend = (m) => m.makeRotationFromEuler(E.set(st.px, 0, st.pz, "YXZ"));
  animateParts(
    D.x,
    D.y,
    D.z,
    (m, time) => {
      think(time);
      pend(m);
      return false;
    },
    hanging,
    30,
  );
  animateParts(
    D.x,
    D.y,
    D.z,
    (m, time) => {
      think(time);
      pend(m);
      m.multiply(tmp.makeTranslation(0, -drop, 0));
      m.multiply(R1.makeRotationY(sin(st.spin) * 2.2));
      m.multiply(tmp.makeTranslation(0, drop, 0));
      return false;
    },
    spool,
    30,
  );

  // Leaves shaken loose by a tug. They tumble down onto the sidewalk and
  // stay there.
  const pool = [],
    home = B.clone();
  for (let j = 0; j < 9; j++) {
    const leaf = {
      on: false,
      t0: 0,
      from: new T.Vector3(),
      ph: r(0, 2 * pi),
      yaw: r(-pi, pi),
      spin: r(-2, 2),
      rig: null,
      size: r(0.85, 1.15),
    };
    const e2 = new T.Euler();
    leaf.rig = animateParts(
      home.x,
      home.y,
      home.z,
      (m, time) => {
        if (!leaf.on) {
          m.makeScale(1e-4, 1e-4, 1e-4);
          return true;
        }
        if (leaf.t0 < 0) leaf.t0 = time;
        const t = time - leaf.t0,
          y = leaf.from.y - 0.85 * t + 0.08 * sin(3 * t + leaf.ph);
        const landed = y <= 0.004;
        const x = leaf.from.x + 0.28 * sin(1.9 * t + leaf.ph) + 0.12 * t,
          z = leaf.from.z + 0.24 * cos(1.6 * t + leaf.ph) - 0.2 * t;
        if (landed) {
          if (leaf.land === undefined) leaf.land = [x, z];
          m.makeRotationFromEuler(e2.set(0.05, leaf.yaw, 0, "YXZ"));
          m.setPosition(
            leaf.land[0] - home.x,
            0.004 - home.y,
            leaf.land[1] - home.z,
          );
          return true;
        }
        m.makeRotationFromEuler(
          e2.set(
            1.3 * sin(2.7 * t + leaf.ph),
            leaf.yaw + leaf.spin * t,
            0.9 * cos(2.2 * t),
            "YXZ",
          ),
        );
        m.setPosition(x - home.x, y - home.y, z - home.z);
        return false;
      },
      () => {
        const c = fall[j % fall.length];
        add(
          "planeLeaf",
          home.x,
          home.y,
          home.z,
          0.13 * leaf.size,
          0.17 * leaf.size,
          0.17 * leaf.size,
          c,
          "veins",
          0,
          0,
          0,
          "leaf",
        );
      },
      30,
    );
    pool.push(leaf);
  }
  let next = 0;
  function shed(count) {
    for (let j = 0; j < count; j++) {
      const leaf = pool[next++ % pool.length];
      leaf.on = true;
      leaf.t0 = -1;
      leaf.land = undefined;
      leaf.yaw = r(-pi, pi);
      leaf.from.copy(B).add(V(r(-0.45, 0.35), r(-0.15, 0.35), r(-0.4, 0.4)));
      leaf.rig.asleep = false;
    }
  }

  // Reach up for the spool and give the line a pull.
  touch(
    D.x,
    spoolY,
    D.z,
    0.09,
    1.25,
    () => (st.tugs ? "Tug the kite string again" : "Tug the kite string"),
    (audio) => {
      st.tugs++;
      st.vx += r() < 0.5 ? -3.5 : 3.5;
      st.vu += 2.2;
      st.vpx += r(-0.6, 0.6);
      st.vpz += 0.7;
      st.shake = 1;
      audio?.toy?.("wind");
      shed(2 + Math.floor(r(0, 2)));
      // Now and then it shifts in the fork, a little nearer free.
      if (st.tugs % 4 === 3 && st.slipTo < 0.1) {
        st.slipTo += 0.035;
        audio?.toy?.("pop");
      }
      if (!st.seen) {
        st.seen = true;
        worked.listen?.("egg", {
          id: "tree-kite",
          name: "Man overboard",
          line: "Tugged the line of Otis’s kite in the tree outside 49. It shook down some leaves and went on flying flag O, man overboard, from the same fork.",
        });
      }
    },
  );
}
