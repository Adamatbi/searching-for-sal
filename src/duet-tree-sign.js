// A small laminated sign staked in the tree bed outside Tiny Town, written
// in a child's felt-tip as if by the plane tree itself: "Hello! I'm the
// little plane tree out front. Please don't let your dog pee on me, I'm
// trying my best. Love, the tree", with a smiley in the o of Hello and a
// leaf drawn where the signature goes. Whoever made it also made the bed a
// fence: twig stakes pushed into the mulch along the sidewalk edge with
// two runs of kitchen string between them.
//
// Someone answered. On the mulch by the end of the fence there's a dog
// biscuit set down on a folded paper napkin, and on the napkin, in a
// grown-up's ballpoint: "from Biscuit, sorry".
//
// Read the sign and the tree answers the only way it can: a leaf comes
// loose from the crown and drifts down past you.
import {
  add,
  ball,
  box,
  line,
  plane,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { write, hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import * as T from "three";

const { sin, cos, min, max } = Math;

// The bed outside Tiny Town, as street-gardens.js builds it: centred on the
// tree, scaled 0.93. Its sidewalk side is +x. The basil, the mushrooms, the
// fern and the paper boat keep to the other three corners, so the sign and
// the fence take the sidewalk corner towards the north end.
const bed = { x: 10.6, z: 10.2, s: 0.93 };
const g = 0.018; // the mulch, in the bed's own units, away from the trunk
const sign = { x: 0.33, z: 0.4, y: 0.3, w: 0.25, h: 0.19 };
const world = (x, y, z) => [bed.x + x * bed.s, y * bed.s, bed.z + z * bed.s];

const marker = "#2f7a3a",
  kid = "little kid aged 8";

function paint() {
  canvas("duetTreeSign", 512, 390, (c, w, h) => {
    // White card under a lamination pouch, its corners rounded.
    c.fillStyle = "#fbfaf4";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(120,140,120,0.25)";
    c.lineWidth = 3;
    c.strokeRect(10, 10, w - 20, h - 20);
    // "Hell", then a smiley for the o, then "!"
    write(c, "Hell", 70, 70, { who: kid, px: 56, tool: "felt", color: marker });
    c.font = hand(kid, 56, "felt");
    const hell = c.measureText("Hell").width;
    const ox = 70 + hell * 1.06 + 24,
      oy = 52,
      r = 22;
    c.strokeStyle = marker;
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath();
    c.arc(ox, oy, r, 0, 2 * pi);
    c.stroke();
    c.fillStyle = marker;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(ox + s * 7, oy - 5, 3.2, 0, 2 * pi);
      c.fill();
    }
    c.beginPath();
    c.arc(ox, oy + 2, 11, 0.15 * pi, 0.85 * pi);
    c.stroke();
    write(c, "!", ox + 26, 70, {
      who: kid,
      px: 56,
      tool: "felt",
      color: marker,
    });
    const lines = [
      "I'm the little plane tree",
      "out front. Please don't let",
      "your dog pee on me.",
      "I'm trying my best.",
    ];
    lines.forEach((t, i) =>
      write(c, t, 34, 128 + i * 46, {
        who: kid,
        px: 34,
        tool: "felt",
        color: "#24303a",
      }),
    );
    write(c, "Love, the tree", 150, 352, {
      who: kid,
      px: 38,
      tool: "felt",
      color: marker,
    });
    // The leaf drawn after the signature: a plane leaf, five points.
    const lx = 418,
      ly = 330;
    c.fillStyle = "#7cb342";
    c.beginPath();
    const pts = 10;
    for (let i = 0; i <= pts; i++) {
      const a = -pi / 2 + (i / pts) * 2 * pi,
        rr = i % 2 ? 15 : 34;
      const x = lx + rr * cos(a),
        y = ly + rr * sin(a) * 0.9;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = "#2e5c1f";
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.moveTo(lx, ly + 2);
    c.lineTo(lx, ly + 52);
    c.stroke();
    // Lamination glare across the top corner.
    const glare = c.createLinearGradient(0, 0, w * 0.6, h * 0.5);
    glare.addColorStop(0, "rgba(255,255,255,0.35)");
    glare.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = glare;
    c.fillRect(0, 0, w, h);
  });
  canvas("duetTreeNapkin", 256, 192, (c, w, h) => {
    c.fillStyle = "#f3efe4";
    c.fillRect(0, 0, w, h);
    // The quilted pattern of a paper napkin.
    c.strokeStyle = "rgba(170,160,140,0.35)";
    c.lineWidth = 1;
    for (let x = 12; x < w; x += 16) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    c.strokeStyle = "rgba(140,128,110,0.5)";
    c.beginPath();
    c.moveTo(0, h * 0.5);
    c.lineTo(w, h * 0.5);
    c.stroke();
    write(c, "from Biscuit,", 22, 74, {
      who: "biscuit's person",
      px: 34,
      tool: "pen",
      color: "#1e3a8a",
    });
    write(c, "sorry", 70, 140, {
      who: "biscuit's person",
      px: 34,
      tool: "pen",
      color: "#1e3a8a",
    });
  });
}

// The stake, the card and its staples.
function placard() {
  const { x, z, y, w, h } = sign;
  // A paint stirrer pushed into the mulch, leaning a little towards the tree.
  const lean = 0.06,
    mid = g + 0.19;
  box(x, mid, z, 0.006, 0.4, 0.028, 0xd8b88a, "wood", 0, 0, lean);
  // The card is stapled to the stirrer's sidewalk face, leaning with it.
  const cx = x - (y - mid) * lean + 0.0045;
  box(cx, y, z, 0.003, h + 0.012, w + 0.012, 0xe9efe9, "white", 0, 0, lean);
  plane(cx + 0.0018, y, z, w, h, 0xffffff, "duetTreeSign", pi / 2, -lean);
  for (const dz of [-0.02, 0.02])
    ball(
      cx + 0.0034,
      y + h * 0.3,
      z + dz,
      0.004,
      0.0016,
      0.0016,
      0xb8bcc0,
      "white",
      "metal",
    );
}

// Twig stakes along the sidewalk edge, two runs of string between them.
function fence(rand) {
  const x0 = 0.47,
    posts = [];
  for (let z = 0.06; z <= 0.73; z += 0.095) {
    const x = x0 + rand(-0.01, 0.01),
      zz = z + rand(-0.012, 0.012),
      top = g + rand(0.07, 0.09),
      lean = rand(-0.01, 0.01);
    line(
      x,
      g - 0.01,
      zz,
      x + lean,
      top,
      zz + rand(-0.006, 0.006),
      0.0045,
      rand() < 0.5 ? 0x5b3a26 : 0x7a5236,
      "twig",
    );
    posts.push([x + lean, top, zz]);
  }
  for (const k of [0.45, 0.85])
    for (let i = 0; i + 1 < posts.length; i++) {
      const [ax, ay, az] = posts[i],
        [bx, by, bz] = posts[i + 1];
      const ya = g + (ay - g) * k,
        yb = g + (by - g) * k,
        mx = (ax + bx) / 2,
        mz = (az + bz) / 2,
        my = (ya + yb) / 2 - 0.006;
      // Kitchen string, sagging between the twigs.
      line(ax, ya, az, mx, my, mz, 0.0011, 0xeee6d2, "pole");
      line(mx, my, mz, bx, yb, bz, 0.0011, 0xeee6d2, "pole");
    }
}

// The answer: a bone-shaped biscuit on a folded napkin.
function biscuit() {
  const x = 0.36,
    z = 0.7,
    y = g + 0.0012;
  plane(x, y, z, 0.075, 0.056, 0xffffff, "duetTreeNapkin", pi / 2, -pi / 2);
  group(x - 0.004, y + 0.006, z + 0.006, 0.5, () => {
    const tan = 0xc8894c;
    box(0, 0, 0, 0.042, 0.01, 0.014, tan, "white");
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        ball(sx * 0.022, 0, sz * 0.0075, 0.013, 0.01, 0.013, tan, "white");
  });
}

// One leaf at a time lets go of the crown when the sign is read.
function leafFall() {
  const rand = variation(55120);
  const home = new T.Vector3(10.85, 3.3, 10.45);
  const e = new T.Euler();
  const leaf = {
    on: false,
    t0: -1,
    land: null,
    ph: 0,
    yaw: 0,
    spin: 1,
    col: 0xf5a22b,
  };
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
      const t = time - leaf.t0;
      const x = home.x + 0.3 * sin(1.7 * t + leaf.ph) + 0.1 * t,
        z = home.z + 0.25 * cos(1.4 * t + leaf.ph) + 0.04 * t;
      const inBed = Math.abs(x - bed.x) < 0.48 && Math.abs(z - bed.z) < 0.72;
      const floor = inBed ? g * bed.s + 0.003 : 0.004;
      const y = max(floor, home.y - 0.7 * t + 0.07 * sin(3.1 * t + leaf.ph));
      if (y <= floor) {
        if (!leaf.land) leaf.land = [x, z, floor];
        m.makeRotationFromEuler(e.set(0.04, leaf.yaw, 0, "YXZ"));
        m.setPosition(
          leaf.land[0] - home.x,
          leaf.land[2] - home.y,
          leaf.land[1] - home.z,
        );
        return true;
      }
      m.makeRotationFromEuler(
        e.set(
          1.2 * sin(2.5 * t + leaf.ph),
          leaf.yaw + leaf.spin * t,
          0.8 * cos(2 * t),
          "YXZ",
        ),
      );
      m.setPosition(x - home.x, y - home.y, z - home.z);
      return false;
    },
    () =>
      add(
        "planeLeaf",
        home.x,
        home.y,
        home.z,
        0.12,
        0.16,
        0.16,
        0xf0a030,
        "veins",
        0,
        0,
        0,
        "leaf",
      ),
    30,
  );
  return () => {
    leaf.on = true;
    leaf.t0 = -1;
    leaf.land = null;
    leaf.ph = rand(0, 2 * pi);
    leaf.yaw = rand(-pi, pi);
    leaf.spin = rand(-1.2, 1.2);
    leaf.rig.asleep = false;
  };
}

const replies = [
  "The tree says nothing, but a leaf lets go and comes down past you.",
  "Another leaf. It's October; the tree is doing its best.",
  "The tree rustles. You'd like to think it's pleased someone read it.",
];

export function treeSign() {
  paint();
  const rand = variation(31877);
  group(
    bed.x,
    0,
    bed.z,
    0,
    () => {
      placard();
      fence(rand);
      biscuit();
    },
    bed.s,
  );
  const drop = leafFall();
  const state = { reads: 0 };
  const [tx, ty, tz] = world(sign.x + 0.02, sign.y, sign.z);
  touch(
    tx,
    ty,
    tz,
    0.14,
    1.4,
    () => (state.reads ? "Read the tree's sign again" : "Read the tree's sign"),
    (audio, notify) => {
      drop();
      audio?.toy?.(
        "comb",
        [
          [79, 0.5],
          [74, 0.5],
          [76, 1],
        ],
        0.3,
      );
      notify?.(
        "“Hello! I'm the little plane tree out front. Please don't let your dog pee on me. I'm trying my best. Love, the tree.” " +
          replies[min(state.reads, replies.length - 1)],
        4200,
      );
      if (!state.reads)
        worked.listen?.("egg", {
          id: "tree-sign",
          name: "Trying my best",
          line: "Read the sign the plane tree outside Tiny Town wrote for itself, and found a biscuit someone left by way of apology.",
        });
      state.reads++;
    },
  );
  if (typeof window !== "undefined") window.__duetTreeSign = { drop };
}
