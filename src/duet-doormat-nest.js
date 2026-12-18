// Artie North's doormats. Outside his door on the second floor of 50 Hudson
// (docs/people/artie.md: the man who fell in love by correspondence, under
// the sun visor of a leased Checker, and signs off "Kindly advise"), the
// hall has the usual woven mat, and on top of it a fat coir one that says
// WELCOME.
//
// Everybody who comes up the stairs at 50 assumes there is a spare key
// under it: Sal on Thursdays with the chapters, the niece with her bag of
// laundry, the super. So when the niece found a novelty set at a stoop sale
// on Bleecker, six coir mats that nest like dolls, each hollowed out
// underneath to hold the next, she gave it to Artie for his birthday. She
// said he was the only man she knew who answered the door in writing.
//
// Lift the mat (F) and it flips over onto the hall floor beside the stack,
// showing its rubber back and the hollow, and under it is a card on Vic's
// heavy cream stock with the little ridge round the edge, in Artie's hand:
// "Nice try." And another doormat, GO AWAY. Under that, "Still no." Then
// NO, a heart ("Don't get sentimental."), OK ("Oh, all right. Kindly
// advise."), each about half the last, the cards shrinking with them, until
// the sixth mat is the size of a postage stamp and says hi. Under it lies a
// brass key the size of a fingernail with Vic's own paper tag on a thread:
// the small drawer of the type case he set up under the big worktable to
// teach Artie to set his own name, where he kept the ornaments he saved for
// good (the pointing hand, two stars, the swash ampersand from the Mets
// card). The lifted mats land one inside another, hollow side up, so the
// pile beside the door is the same set nested the other way. F puts them
// all back, smallest first.
//
// Where. 50 Hudson is building 6 (geography.js plans[6]), frame
// group(-4, 0, -18, pi / 2) (block.js): world x = -4 + local z, world z =
// -18 - local x. Its second-floor landing is at floors[1] = 4.1; the one
// flat door there (entrances[6][0]: u 0.83, depth backWall 7.94, shut, on
// the latch) is built by landings.js flatDoor() in group(0.83, 0, -7.94, 0),
// local -z out into the hall. Its woven mat is a plane at y 0.0006, centre
// z -0.329, 0.937 by 0.493; the marble saddle runs to z -0.082 and a dust
// ball and a dropped ring lie at z -0.09 to -0.126 on the hinge side. The
// stack is centred at door z -0.35 (world -12.29, 4.1, -18.83) and keeps to
// z -0.13 .. -0.57, clear of the saddle, the dust and the ring; the pile is
// on the latch side at door x +0.86 (world -12.29, 4.1, -19.69), clear of
// the post and the skirting (hall face at z -0.0985).
import * as T from "three";
import {
  add,
  plane,
  line,
  ring,
  group,
  canvas,
  section,
  animateParts,
  pi,
} from "./render.js";
import { floors } from "./geography.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, PI } = Math;

const DOOR = { u: 0.83, depth: 7.94 };
const STACK_Z = -0.35; // door-local z of the stack's centre
const B = 0.0012; // the mats' feet, just clear of the woven mat below

// Six mats, each about half the one before. Thickness T, hollow depth R
// (each hollow is just deeper than the next mat is thick) and the rim
// round the hollow.
const N = 6;
const W = [],
  D = [],
  TH = [0.026, 0.0145, 0.0088, 0.0056, 0.0038, 0.0024],
  R = [],
  RIM = [];
for (let k = 0; k < N; k++) {
  W[k] = 0.84 * 0.52 ** k;
  D[k] = 0.44 * 0.52 ** k;
  RIM[k] = 0.11 * D[k];
  R[k] = k < N - 1 ? TH[k + 1] + max(0.0003, 0.08 * TH[k + 1]) : 0.0013;
}
const WORDS = ["WELCOME", "GO AWAY", "NO", "♥", "OK", "hi"];
const NOTES = [
  "Nice try.",
  "Still no.",
  "You're very|persistent.",
  "Don't get|sentimental.",
  "Oh, all right.|Kindly advise.",
];
const TELL = [
  "Under WELCOME, a card in Artie's hand: “Nice try.” And another doormat.",
  "Under GO AWAY: “Still no.” And a smaller mat.",
  "Under NO: “You're very persistent.” Another mat, the size of a paperback.",
  "Under the heart: “Don't get sentimental.” A mat the size of a matchbook.",
  "Under OK: “Oh, all right. Kindly advise.” And a mat the size of a postage stamp. It says hi.",
  "Under hi: a brass key the size of a fingernail. On its paper tag, in another hand: “type case, sm. drawer. Mind your p's & q's. V.”",
];
const TITLE = [
  "Lift the doormat",
  "Lift the next doormat",
  "Lift the one under that",
  "Keep going",
  "And the next one",
  "Lift the last little mat",
];

// Where each lifted mat comes to rest: the pile beside the stack, each one
// lying hollow side up in the hollow of the one before.
const PX = 0.86;
const pile = [];
{
  const r = variation(5150);
  let x = PX,
    z = 0.01,
    yaw = 0.03,
    base = B;
  for (let k = 0; k < N; k++) {
    if (k) {
      const slackX = W[k - 1] - 2 * RIM[k - 1] - W[k],
        slackZ = D[k - 1] - 2 * RIM[k - 1] - D[k];
      x += r(-0.2, 0.2) * slackX * 0.5;
      z += r(-0.2, 0.2) * slackZ * 0.5;
      yaw += r(-0.03, 0.03);
      base += TH[k - 1] - R[k - 1];
    }
    pile.push({ x, z, yaw, base });
  }
}

const state = { level: 0, seen: false };
const anim = Array.from({ length: N }, () => ({
  u: 0,
  from: 0,
  to: 0,
  start: null,
  delay: 0,
  done: true,
}));
const rigs = [];

const smooth = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};

function paints() {
  const r = variation(4417);
  // Coir: short stiff tufts in rows, a darker bound edge.
  const coir = (c, w, h, density = 1) => {
    c.fillStyle = "#a6733e";
    c.fillRect(0, 0, w, h);
    const tones = [
      "#7a4f26",
      "#b8844a",
      "#c99a5c",
      "#8d6230",
      "#d6ab6c",
      "#5f3e1e",
    ];
    const n = (w * h * density) / 16;
    for (let i = 0; i < n; i++) {
      const x = r() * w,
        y = r() * h,
        len = 2 + r() * 4,
        a = PI / 2 + (r() - 0.5) * 0.9;
      c.strokeStyle = tones[(r() * tones.length) | 0];
      c.globalAlpha = 0.55 + r() * 0.35;
      c.lineWidth = 0.8 + r() * 0.9;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + cos(a) * len, y + sin(a) * len);
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  canvas("duetDoormatSide", 64, 32, (c, w, h) => coir(c, w, h, 1.4));
  // The rubber back, with the little feet moulded into it.
  canvas("duetDoormatBack", 96, 96, (c, w, h) => {
    c.fillStyle = "#3a3029";
    c.fillRect(0, 0, w, h);
    for (let y = 6; y < h; y += 12)
      for (let x = 6 + ((y / 12) % 2) * 6; x < w; x += 12) {
        c.fillStyle = "#2a221d";
        c.beginPath();
        c.arc(x, y, 3, 0, 2 * PI);
        c.fill();
        c.fillStyle = "rgba(255,240,220,0.06)";
        c.beginPath();
        c.arc(x - 0.8, y - 0.8, 1.6, 0, 2 * PI);
        c.fill();
      }
    // Sand and grit that came up with it.
    for (let i = 0; i < 70; i++) {
      c.fillStyle = r() < 0.6 ? "#c9ae7e" : "#8b7a5c";
      c.fillRect(r() * w, r() * h, 1 + r(), 1 + r());
    }
  });
  const pixels = [90000, 50000, 30000, 18000, 12000, 8000];
  for (let k = 0; k < N; k++)
    canvas(
      "duetDoormat" + k,
      384,
      201,
      (c, w, h) => {
        coir(c, w, h);
        // The bound edge.
        c.strokeStyle = "rgba(52,30,12,0.55)";
        c.lineWidth = 9;
        c.strokeRect(4.5, 4.5, w - 9, h - 9);
        c.strokeStyle = "rgba(40,22,8,0.45)";
        c.lineWidth = 2.5;
        c.strokeRect(17, 17, w - 34, h - 34);
        // The printed word, then fibres back over it so it looks pressed
        // into the coir rather than painted on top.
        const word = WORDS[k];
        c.save();
        c.translate(w / 2, h / 2 + 4);
        if (word === "♥") {
          c.fillStyle = "#5a1c17";
          c.beginPath();
          const s = 62;
          c.moveTo(0, s * 0.95);
          c.bezierCurveTo(
            -s * 1.5,
            -s * 0.05,
            -s * 0.85,
            -s * 1.15,
            0,
            -s * 0.45,
          );
          c.bezierCurveTo(s * 0.85, -s * 1.15, s * 1.5, -s * 0.05, 0, s * 0.95);
          c.fill();
        } else {
          const face =
            word === "hi"
              ? "italic bold 130px Georgia, serif"
              : "900 96px Arial, Helvetica, sans-serif";
          c.font = face;
          c.textAlign = "center";
          c.textBaseline = "middle";
          const fit = min(1, (w - 70) / c.measureText(word).width);
          c.scale(fit, fit);
          c.fillStyle = "#22160c";
          c.globalAlpha = 0.9;
          c.fillText(word, 0, 0);
          c.globalAlpha = 1;
        }
        c.restore();
        // Wear: fibres over the print, thicker where feet go.
        const tones = ["#a6733e", "#c99a5c", "#8d6230"];
        for (let i = 0; i < 900; i++) {
          const x = w / 2 + (r() - 0.5) * w * 0.8,
            y = h / 2 + (r() - 0.5) * h * 0.7;
          c.strokeStyle = tones[(r() * 3) | 0];
          c.globalAlpha = 0.3 + r() * 0.3;
          c.lineWidth = 0.8 + r() * 0.8;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (r() - 0.5) * 2, y + 2 + r() * 4);
          c.stroke();
        }
        c.globalAlpha = 1;
      },
      false,
      pixels[k],
    );
  // Artie's cards, on Vic's cream stock with the ridge round the edge,
  // folded once across the middle.
  for (let k = 0; k < N - 1; k++)
    canvas("note-duetDoormat" + k, 288, 200, (c, w, h) => {
      c.fillStyle = "#efe6cd";
      c.fillRect(0, 0, w, h);
      // The near half catches a little less light.
      c.fillStyle = "rgba(120,96,60,0.08)";
      c.fillRect(0, h / 2, w, h / 2);
      c.strokeStyle = "rgba(150,124,84,0.5)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, h / 2);
      c.lineTo(w, h / 2);
      c.stroke();
      // The ridge: a light line and a shadow line just inside the edge.
      c.strokeStyle = "rgba(255,255,255,0.75)";
      c.lineWidth = 2;
      c.strokeRect(10, 10, w - 20, h - 20);
      c.strokeStyle = "rgba(110,90,60,0.4)";
      c.strokeRect(12, 12, w - 20, h - 20);
      const lines = NOTES[k].split("|").length;
      write(c, NOTES[k], 18, lines > 1 ? 88 : 116, {
        who: "artie",
        px: lines > 1 ? 34 : 44,
        tool: "pen",
        color: "#1f2442",
        width: w - 36,
        align: "center",
      });
    });
  // Vic's tag on the key.
  canvas("note-duetDoormatTag", 160, 100, (c, w, h) => {
    c.fillStyle = "#e9dcb8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(120,96,60,0.6)";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(w - 18, h / 2, 7, 0, 2 * PI);
    c.stroke();
    // The hole is on the right of the drawing, which lies towards the key.
    write(c, "type case|sm. drawer|p's & q's — V.", 10, 30, {
      who: "vic",
      px: 22,
      tool: "pencil",
      color: "#3a3a3a",
      width: w - 36,
    });
  });
}

// A mat at rest in the stack: coir roof on a rubber rim round the hollow.
function mat(k) {
  const w = W[k],
    d = D[k],
    t = TH[k],
    rh = R[k],
    rim = RIM[k];
  const roof = t - rh;
  add("box", 0, B + rh + roof / 2, 0, w, roof, d, 0xffffff, "duetDoormatSide");
  for (const s of [-1, 1]) {
    add(
      "box",
      0,
      B + rh / 2,
      s * (d / 2 - rim / 2),
      w,
      rh,
      rim,
      0xffffff,
      "duetDoormatBack",
    );
    add(
      "box",
      s * (w / 2 - rim / 2),
      B + rh / 2,
      0,
      rim,
      rh,
      d - 2 * rim,
      0xffffff,
      "duetDoormatBack",
    );
  }
  // The printed top, reading from the hall.
  plane(0, B + t + 0.0002, 0, w, d, 0xffffff, "duetDoormat" + k, pi, -pi / 2);
  // The ceiling of the hollow.
  plane(
    0,
    B + rh - min(0.0003, rh * 0.1),
    0,
    w - 2 * rim,
    d - 2 * rim,
    0xffffff,
    "duetDoormatBack",
    0,
    pi / 2,
  );
}

// Artie's card under mat k, beside the next mat.
function note(k, r) {
  const gap = (W[k] - 2 * RIM[k] - W[k + 1]) / 2;
  const side = k % 2 ? 1 : -1;
  const x = side * (W[k + 1] / 2 + gap / 2),
    z = r(-0.15, 0.15) * (D[k] - 2 * RIM[k] - 0.09 * W[k]),
    yaw = r(-0.25, 0.25);
  const nw = 0.13 * W[k],
    nd = 0.09 * W[k],
    th = max(0.00015, 0.0004 * W[k]);
  group(x, B, z, yaw, () => {
    add("box", 0, th / 2, 0, nw, th, nd, 0xe9dfc4);
    plane(
      0,
      th + 0.00008,
      0,
      nw,
      nd,
      0xffffff,
      "note-duetDoormat" + k,
      pi,
      -pi / 2,
      0,
      "label",
    );
  });
}

// The key and its tag, under the last mat.
function key() {
  const brass = 0xc9a24a;
  group(-0.002, B, 0.0015, 0.18, () => {
    // Bow, shank and a two-step bit.
    ring(-0.0085, 0.0005, 0, 0.0021, 0.00045, brass, pi / 2, 0, "metal");
    add(
      "box",
      -0.003,
      0.0004,
      0,
      0.0074,
      0.0006,
      0.0009,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "box",
      0.0005,
      0.0004,
      0.0009,
      0.0011,
      0.0006,
      0.0011,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "box",
      -0.0009,
      0.0004,
      0.0008,
      0.0009,
      0.0006,
      0.0008,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    // Thread from the bow to the hole in the tag.
    line(-0.0098, 0.0006, -0.0014, 0.006, 0.0003, -0.0035, 0.0001, 0xe8e1d0);
  });
  group(0.0065, B, -0.003, -0.12, () => {
    add("box", 0, 0.00012, 0, 0.0082, 0.00024, 0.0051, 0xe3d6b2);
    plane(
      0,
      0.00026,
      0,
      0.0082,
      0.0051,
      0xffffff,
      "note-duetDoormatTag",
      pi,
      -pi / 2,
      0,
      "label",
    );
  });
}

// The pose of mat k at u (0 in the stack, 1 on the pile): it turns over on
// its latch-side edge like a page and is carried on to its place.
const euler = new T.Euler();
function pose(m, k, u) {
  const w = W[k];
  const th = -PI * u;
  // The centre turning about the edge at (w/2, B + t/2).
  let x = w / 2 - (w / 2) * cos(th),
    y = -(w / 2) * sin(th),
    z = 0;
  const p = pile[k];
  x += u * (p.x - w);
  z += u * p.z;
  y += u * (p.base - B) + sin(PI * u) * 0.25 * Math.abs(p.x - w);
  m.makeRotationFromEuler(euler.set(0, p.yaw * u, th, "YXZ"));
  m.setPosition(x, y, z);
}

function busy() {
  return anim.some((a) => !a.done);
}

function go(k, to, delay = 0) {
  const a = anim[k];
  a.from = a.u;
  a.to = to;
  a.start = null;
  a.delay = delay;
  a.done = false;
  if (rigs[k]) rigs[k].asleep = false;
}

function lift(audio, tell) {
  if (busy() || state.level >= N) return state.level;
  const k = state.level;
  go(k, 1);
  state.level = k + 1;
  audio?.toy?.("pop");
  tell?.(TELL[k], 4600);
  if (state.level === N && !state.seen) {
    state.seen = true;
    worked.listen?.("egg", {
      id: "doormat-nest",
      name: "Kindly advise",
      line: "Lifted the doormat outside Artie North's door at 50, and the one under it, and the one under that: six coir mats nested like dolls, a card in Artie's hand under each, and under the last, the size of a stamp, the key to Vic's type case.",
    });
  }
  return state.level;
}

function reset(audio, tell) {
  if (busy() && state.level < N) return state.level;
  for (let k = N - 1; k >= 0; k--) go(k, 0, (N - 1 - k) * 0.16);
  state.level = 0;
  audio?.toy?.("pop");
  tell?.("Back they go, one inside the other, smallest first. WELCOME.", 3200);
  return state.level;
}

export function doormatNest() {
  paints();
  const r = variation(5017);
  group(-4, 0, -18, pi / 2, () =>
    section(2, true, "stairs", () =>
      group(DOOR.u, floors[1], -DOOR.depth, 0, () =>
        group(0, 0, STACK_Z, 0, () => {
          for (let k = 0; k < N - 1; k++) note(k, r);
          key();
          for (let k = 0; k < N; k++) {
            const dur = 0.45 + 0.4 * (W[k] / W[0]);
            rigs[k] = animateParts(
              0,
              B + TH[k] / 2,
              0,
              (m, time) => {
                const a = anim[k];
                if (a.start === null) a.start = time + a.delay;
                const s = smooth((time - a.start) / dur);
                a.u = a.from + (a.to - a.from) * s;
                pose(m, k, a.u);
                if (s >= 1) a.done = true;
                return s >= 1;
              },
              () => mat(k),
              6,
            );
            touch(
              0,
              B + TH[k],
              0,
              max(0.02, 0.45 * D[k]),
              2.4,
              () => TITLE[k],
              (audio, tell) => lift(audio, tell),
              () => state.level === k && !busy(),
            );
          }
          touch(
            0,
            B + 0.001,
            0,
            0.06,
            2.4,
            () => "Put the mats back",
            (audio, tell) => reset(audio, tell),
            () => state.level === N && !busy(),
          );
        }),
      ),
    ),
  );
  if (typeof window !== "undefined")
    window.__duetDoormat = {
      lift: () => lift(),
      reset: () => reset(),
      state: () => ({
        level: state.level,
        seen: state.seen,
        lifted: anim.map((a) => +a.u.toFixed(3)),
        busy: busy(),
      }),
    };
}
