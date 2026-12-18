// Robin Park's weather station, on the roof of 45 at the south end of the
// block, against the side rail where nothing stands between the roof and
// the wind coming down Hudson Street. Robin has a pass for the roof (the
// card pinned up in the Parks' kitchen, homes/family.js: "Robin / roof").
//
// Where. 45 is building 1, the first on the east side: group(15.35, 0, 12,
// -pi/2), so world x = 15.35 - local z and world z = 12 + local x. The flat
// tar is at y 13.55 (geography.js roof). Its south guard (headhouse.js
// streetEdge) runs along local x 4.864 from z -0.007 to -8.007: a brick
// wall 0.233 thick (inner face x 4.7475) with a stone coping topped at
// 0.4765, iron posts of radius 0.021 every 0.8 m (one at z -4.807, the
// next at -5.607) and two rails at 0.996 and 1.098 (inner face x 4.843).
// The laundry line (high-life.js) is up at z -2, the basket at -3.53, the
// chimney on the far party wall and the stair house behind z -7.94; this
// corner is clear. The find is at world x 20.5-21.2, z 16.3-16.9, y 13.6-15.6.
//
// What. An upside-down blue milk crate to stand on, and on it, in a gallon
// zip bag under a brick, the log: a little blue notebook with WEATHER LOG on
// a strip of masking tape. Behind it, against the rail:
//   - the rain gauge, a jam jar taped to the post, with a strip of tape down
//     it marked every 5 mm. This afternoon's shower is still in it: 4 mm.
//   - the mast, a green broom handle stood on the coping and taped to both
//     rails. Near the top a coat hanger from Grandma's bent into a hoop
//     swivels round it, and one of Robin's outgrown striped knee socks is
//     stretched over the hoop for a windsock. It hangs or streams and swings
//     round with the same wind that works the washing line and the chime on
//     44 (the gusts of washline.js, the direction of duet-wind-chime.js).
//   - on top, on a cork and a nail, the weather vane: a fork with its tines
//     bent up, which is how Mr. Byrne on the second floor keeps his gloves,
//     so it is surely one of his, with a yoghurt-pot lid taped on for a
//     tail. Under it a cross of cereal-box card says N E S W. It points into
//     the wind, and hunts a little in the gusts.
//   - the thermometer, a semicircle cut from a cereal box, hung from the
//     lower rail, with a paper-clip needle on a brass paper fastener. Its
//     needle is set by hand from Grandma's window thermometer: 52 today.
//   - a card taped to the mast: 45 HUDSON WEATHER STATION, and in Lou's
//     crayon, EST. OCT.
//
// Lift the brick (F) and it goes down on the tar, the log comes out on top
// of the bag and opens. Each F turns a page; after the last, F closes it
// and the brick goes back. Robin rules the lines first and writes in felt
// tip; Lou adds things in crayon, spelled Lou's way. The last entry is
// today, Thursday the 29th: the shower from 2:40 to 3:10 (Grandma timed it,
// Robin was at school) and the roof after it smelling like a pencil.
import * as T from "three";
import {
  add,
  box,
  pole,
  ball,
  line,
  ring,
  plane,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, atan2, min, max, PI } = Math;
const tau = 2 * PI;
const clamp = (u) => min(1, max(0, u));
const ease = (u) => {
  u = clamp(u);
  return u * u * (3 - 2 * u);
};
const wrap = (a) => a - tau * Math.round(a / tau);

// ---- Where things stand, in the roof frame of 45 ------------------------
const RAIL_IN = 4.843; // inner face of the rails
const POST = { x: 4.864, z: -4.807, r: 0.021 };
const COPING = 0.4765;
const MAST = { x: RAIL_IN - 0.0115, z: -5.2, r: 0.0115, top: 1.985 };
const JAR = {
  x: POST.x - POST.r - 0.0335,
  z: POST.z,
  y: 0.615,
  r: 0.0335,
  h: 0.098,
};
const THERMO = { x: RAIL_IN - 0.0025, y: 0.905, z: -5.43, w: 0.17, h: 0.13 };
const HANGER_Y = 1.7,
  ARM = 0.08, // from the mast's axis out to the hoop
  HOOP = 0.046;
const VANE_Y = 2.03;
// The crate and the log, in a frame of their own on the crate's top: the
// reader stands at +z looking to -z, the page's right is +x.
const CRATE = { x: 4.33, z: -5.625, yaw: -pi / 2 + 0.12, s: 0.33, h: 0.28 };

// ---- The notebook (book frame, origin on the bag's underside) -----------
const W = 0.15, // one page
  H = 0.21,
  BAG_TOP = 0.0075,
  BLOCK_TOP = 0.0053, // top of the page block, closed
  DY = 0.008, // the book comes up out of the bag onto it
  YP = BLOCK_TOP + DY, // the spine's top, open
  HIDE = 0.003; // closed pages wait inside the block
const SPREADS = 5;

const blue = 0x2e4f8a,
  edge = 0xeee6cf,
  tape = 0xe3d6ad,
  duct = 0xb9bab4,
  card = 0xb9a98c,
  wire = 0x9d9e9a,
  fork = 0xc8cac7,
  green = 0x3d7048,
  plastic = 0x2f62a8,
  brickRed = 0x9b4b38;

// ---- The wind -----------------------------------------------------------
// The washing line's gusts and the chime's direction, so the sock, the vane,
// the line and the chime all answer the same air. World x and z.
function gust(time) {
  const s = sin((2 * pi * time) / 23 + 0.6 * sin((2 * pi * time) / 61));
  return max(0, s) ** 5;
}
function wind(t) {
  const dir = 1.9 + 0.5 * sin(t / 37) + 0.3 * sin(t / 13.3),
    s = 0.35 + 0.16 * sin(0.41 * t) + 0.09 * sin(1.37 * t + 1) + 1.4 * gust(t);
  return [s * cos(dir), s * sin(dir), s];
}
// In the roof frame the wind (Fx, Fz) is (Fz, -Fx). Built along +x, the sock
// turned by atan2(Fx, Fz) streams downwind and the fork turned by
// atan2(-Fx, -Fz) points into it.
const air = { t: null, vane: 0, spin: 0, sock: 0, e: 0, s: 0 };
function weather(time) {
  if (air.t === time) return air;
  const [Fx, Fz, s] = wind(time);
  const toVane = atan2(-Fx, -Fz),
    toSock = atan2(Fx, Fz);
  const dt = air.t === null ? -1 : time - air.t;
  air.t = time;
  air.s = s;
  air.e = clamp((s - 0.3) / 1.3);
  if (dt < 0 || dt > 0.5) {
    air.vane = toVane;
    air.spin = 0;
    air.sock = toSock;
    return air;
  }
  const n = Math.ceil(dt / 0.02);
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const tt = time - dt + (i + 1) * h;
    // A vane hunts: it swings past the wind and back, harder in a gust.
    const acc =
      16 * (0.25 + s) * wrap(toVane - air.vane) -
      3.4 * air.spin +
      1.2 * s * sin(5.3 * tt + sin(1.7 * tt));
    air.spin += acc * h;
    air.vane += air.spin * h;
  }
  air.vane = wrap(air.vane);
  // The hanger turns on the broom handle more lazily.
  air.sock = wrap(
    air.sock + wrap(toSock - air.sock) * min(1, dt * 2.2 * (0.3 + s)),
  );
  return air;
}

// ---- Paint --------------------------------------------------------------
const robinInk = "#1d3b7c",
  louRed = "#c2402f",
  louGreen = "#2f7d3a";

// write() centres within 'width'; a width of 0 centres on x itself.
const centred = (o) =>
  o.align === "center" && o.width === undefined ? { ...o, width: 0 } : o;
function felt(c, text, x, y, o = {}) {
  write(
    c,
    text,
    x,
    y,
    centred({ who: "robin", px: 19, color: robinInk, ...o }),
  );
}
function crayon(c, text, x, y, o = {}) {
  write(
    c,
    text,
    x,
    y,
    centred({ who: "littlelou", px: 20, tool: "crayon", color: louRed, ...o }),
  );
}

// Little weather pictures, in felt tip.
function sunIcon(c, x, y, r) {
  c.strokeStyle = "#e08a1c";
  c.lineWidth = 2.2;
  c.lineCap = "round";
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8 + 0.2;
    c.beginPath();
    c.moveTo(x + cos(a) * r * 1.3, y + sin(a) * r * 1.3);
    c.lineTo(x + cos(a) * r * 1.85, y + sin(a) * r * 1.85);
    c.stroke();
  }
  c.fillStyle = "#f4c531";
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  c.stroke();
}
function cloudIcon(c, x, y, s, fill = "#b8c0c8") {
  c.fillStyle = fill;
  c.strokeStyle = "#5d6670";
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(x - s * 0.55, y + s * 0.1, s * 0.42, PI * 0.5, PI * 1.5);
  c.arc(x - s * 0.15, y - s * 0.2, s * 0.5, PI * 1.05, PI * 1.95);
  c.arc(x + s * 0.4, y - s * 0.05, s * 0.42, PI * 1.3, PI * 0.5);
  c.closePath();
  c.fill();
  c.stroke();
}
function rainIcon(c, x, y, s) {
  cloudIcon(c, x, y, s);
  c.strokeStyle = "#2f6fc4";
  c.lineWidth = 2.2;
  for (let k = 0; k < 4; k++) {
    const dx = x - s * 0.6 + k * s * 0.38;
    c.beginPath();
    c.moveTo(dx, y + s * 0.6);
    c.lineTo(dx - s * 0.12, y + s * 0.95);
    c.stroke();
  }
}
function fogIcon(c, x, y, s) {
  c.strokeStyle = "#8a9098";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    c.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const px = x - s + 2 * s * u + (k % 2) * s * 0.15,
        py = y - s * 0.6 + k * s * 0.42 + sin(u * 9 + k) * s * 0.06;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.stroke();
  }
}
function windIcon(c, x, y, s) {
  c.strokeStyle = "#3f7fb0";
  c.lineWidth = 2.2;
  c.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const yy = y - s * 0.5 + k * s * 0.5,
      len = s * (1.6 - 0.35 * k);
    c.beginPath();
    c.moveTo(x - s, yy);
    c.lineTo(x - s + len, yy);
    c.arc(x - s + len, yy - s * 0.18, s * 0.18, PI * 0.5, PI * 1.9, true);
    c.stroke();
  }
}
function coldIcon(c, x, y, s) {
  c.strokeStyle = "#3c8fd0";
  c.lineWidth = 2;
  c.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const a = (k * PI) / 3;
    c.beginPath();
    c.moveTo(x - cos(a) * s, y - sin(a) * s);
    c.lineTo(x + cos(a) * s, y + sin(a) * s);
    c.stroke();
    for (const e of [-1, 1]) {
      const ex = x + e * cos(a) * s * 0.65,
        ey = y + e * sin(a) * s * 0.65;
      for (const t of [-1, 1]) {
        c.beginPath();
        c.moveTo(ex, ey);
        c.lineTo(
          ex + s * 0.25 * cos(a + e * PI + t * 0.7),
          ey + s * 0.25 * sin(a + e * PI + t * 0.7),
        );
        c.stroke();
      }
    }
  }
}
function vaneIcon(c, x, y, s) {
  c.strokeStyle = "#3a3a3a";
  c.fillStyle = "#3a3a3a";
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(x, y + s);
  c.lineTo(x, y - s * 0.6);
  c.stroke();
  c.beginPath();
  c.moveTo(x, y - s);
  c.lineTo(x - s * 0.35, y - s * 0.45);
  c.lineTo(x + s * 0.35, y - s * 0.45);
  c.closePath();
  c.fill();
  c.font = `bold ${Math.round(s * 0.9)}px sans-serif`;
  c.textAlign = "center";
  c.fillText("N", x + s * 0.75, y - s * 0.55);
  c.textAlign = "left";
}
function pigeonIcon(c, x, y, s) {
  c.fillStyle = "#8d96a3";
  c.strokeStyle = "#4b525c";
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(x, y, s, s * 0.6, -0.15, 0, tau);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(x - s * 0.95, y - s * 0.55, s * 0.38, 0, tau);
  c.fill();
  c.stroke();
  c.fillStyle = "#d9772b";
  c.beginPath();
  c.moveTo(x - s * 1.3, y - s * 0.6);
  c.lineTo(x - s * 1.55, y - s * 0.48);
  c.lineTo(x - s * 1.3, y - s * 0.42);
  c.fill();
  // It is looking straight out of the page.
  c.fillStyle = "#c8452c";
  c.beginPath();
  c.arc(x - s * 1.02, y - s * 0.62, s * 0.11, 0, tau);
  c.fill();
  c.strokeStyle = "#4b525c";
  c.beginPath();
  c.moveTo(x - s * 0.2, y + s * 0.55);
  c.lineTo(x - s * 0.25, y + s * 0.95);
  c.moveTo(x + s * 0.2, y + s * 0.55);
  c.lineTo(x + s * 0.2, y + s * 0.95);
  c.stroke();
}
function wormIcon(c, x, y, s) {
  // In crayon: a parachute, and the worm on its strings.
  c.strokeStyle = louRed;
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(x, y - s * 0.6, s * 0.75, PI, 0);
  c.closePath();
  c.stroke();
  c.lineWidth = 1.4;
  for (const d of [-0.75, -0.25, 0.25, 0.75]) {
    c.beginPath();
    c.moveTo(x + d * s, y - s * 0.6);
    c.lineTo(x, y + s * 0.25);
    c.stroke();
  }
  c.strokeStyle = "#d46a86";
  c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const px = x - s * 0.1 + sin(u * 7) * s * 0.12,
      py = y + s * 0.25 + u * s * 0.55;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.stroke();
}
function candyIcon(c, x, y, s, col) {
  c.fillStyle = col;
  c.strokeStyle = "#5a2a4a";
  c.lineWidth = 1.6;
  for (const e of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + e * s * 0.55, y);
    c.lineTo(x + e * s * 1.15, y - s * 0.4);
    c.lineTo(x + e * s * 1.15, y + s * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
  }
  c.beginPath();
  c.arc(x, y, s * 0.6, 0, tau);
  c.fill();
  c.stroke();
}

// Wide-ruled paper. Lines every 24 from 46; a red margin.
const PW = 240,
  PH = 336,
  RULE = 24,
  FIRST = 46;
const lineY = (i) => FIRST + i * RULE - 4;
function paper(c, w, h, seed) {
  const r = variation(seed);
  c.fillStyle = "#f3efe2";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(120,100,60,${r(0.02, 0.06)})`;
    c.fillRect(r(0, w), r(0, h), r(0.6, 1.6), r(0.6, 1.6));
  }
  c.strokeStyle = "rgba(90,130,190,0.55)";
  c.lineWidth = 1;
  for (let y = FIRST; y < h - 8; y += RULE) {
    c.beginPath();
    c.moveTo(0, y + 0.5);
    c.lineTo(w, y + 0.5);
    c.stroke();
  }
  c.strokeStyle = "rgba(200,80,80,0.55)";
  c.beginPath();
  c.moveTo(30.5, 0);
  c.lineTo(30.5, h);
  c.stroke();
}
// The pages, as [left, right] of each spread. Spread 1's left is the inside
// of the front cover.
const pages = [
  [
    (c) => {
      felt(c, "WEATHER STATION", PW / 2 + 12, lineY(0), {
        px: 21,
        align: "center",
        width: 0,
      });
      felt(c, "45 Hudson St., roof", 36, lineY(1), { px: 17 });
      felt(c, "Chief Observer: Robin Park", 36, lineY(3), { px: 15 });
      felt(c, "Assistant: Lou Park", 36, lineY(4), { px: 15 });
      crayon(c, "ALSO CHEEF", 128, lineY(5) - 2, { px: 18 });
      felt(c, "Rain = the jar", 36, lineY(7), { px: 17 });
      felt(c, "Wind = the sock + the fork", 36, lineY(8), { px: 15 });
      felt(c, "Temp = copy Grandma's", 36, lineY(9), { px: 16 });
      felt(c, "Please do not touch the jar.", 36, lineY(11), {
        px: 15,
        underline: "not",
      });
    },
    (c) => {
      felt(c, "Mon. Oct 12", 36, lineY(0), { px: 20 });
      sunIcon(c, 200, lineY(0) - 10, 11);
      felt(
        c,
        "Sunny. Rain 0.|Wind from the river.|A pigeon looked at me for a long time. I looked back. Tie.",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
      pigeonIcon(c, 150, lineY(9), 15);
    },
  ],
  [
    (c) => {
      felt(c, "Wed. Oct 14", 36, lineY(0), { px: 20 });
      windIcon(c, 200, lineY(0) - 8, 16);
      felt(
        c,
        "Windy!! The sock stuck straight out like it was pointing at something. I looked. Nothing.",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
      crayon(c, "THE FORK SPUN|ROUND 3 TIMES", 40, lineY(8), {
        leading: RULE,
      });
    },
    (c) => {
      felt(c, "Fri. Oct 16", 36, lineY(0), { px: 20 });
      fogIcon(c, 200, lineY(0) - 8, 16);
      felt(c, "Fog. Could not see 51.|Maybe it left.", 36, lineY(2), {
        width: 196,
        leading: RULE,
      });
      crayon(c, "IT CAME BAK. SAT.", 44, lineY(6), {});
    },
  ],
  [
    (c) => {
      // A dry ring where the jar stood on the page one day.
      c.strokeStyle = "rgba(150,120,70,0.22)";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(176, 250, 34, 0.3, 5.9);
      c.stroke();
      felt(c, "Tue. Oct 20", 36, lineY(0), { px: 20 });
      rainIcon(c, 200, lineY(0) - 12, 16);
      felt(
        c,
        "Rain. 11 mm! Past the 2nd line.|A worm was on the roof. HOW?",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
      crayon(c, "PARASHOOT", 48, lineY(7), {});
      wormIcon(c, 178, lineY(8), 22);
    },
    (c) => {
      felt(c, "Sat. Oct 24", 36, lineY(0), { px: 20 });
      coldIcon(c, 200, lineY(0) - 8, 11);
      felt(
        c,
        "Cold. 48 on Grandma's. I saw my breath. Lou says he is a dragon.",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
      crayon(c, "RAWR", 60, lineY(7), { px: 28, color: louGreen });
    },
  ],
  [
    (c) => {
      felt(c, "Mon. Oct 26", 36, lineY(0), { px: 20 });
      vaneIcon(c, 196, lineY(0) - 10, 13);
      felt(
        c,
        "Clear. Wind from uptown. Mr. Byrne says a north wind is good drying weather. He put out 4 sheets.",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
    },
    (c) => {
      felt(c, "Thu. Oct 29", 36, lineY(0), { px: 20 });
      sunIcon(c, 208, lineY(0) - 15, 8);
      rainIcon(c, 196, lineY(0) - 6, 13);
      felt(
        c,
        "Rain 2:40 to 3:10 (Grandma timed it). 4 mm. Then sun. The whole roof smelled like a pencil.",
        36,
        lineY(2),
        { width: 196, leading: RULE },
      );
      felt(c, "Temp 52.", 36, lineY(8), {});
    },
  ],
  [
    (c) => {
      felt(c, "Fri. Oct 30", 36, lineY(0), { px: 20 });
      felt(c, "Forecast:", 36, lineY(2), {});
      crayon(c, "FORCAST FOR|HALOWEEN:|CANDY 100%", 40, lineY(4), {
        px: 24,
        leading: RULE * 1.25,
      });
      candyIcon(c, 80, lineY(10), 12, "#f08a2a");
      candyIcon(c, 140, lineY(10) + 6, 11, "#8f4fc4");
      candyIcon(c, 196, lineY(10) - 2, 12, "#e04e6a");
    },
    (c) => {
      felt(
        c,
        "If you found this, please write down the weather and put the brick back.",
        36,
        lineY(1),
        { width: 196, leading: RULE },
      );
      felt(c, "Yours truly,|Robin Park", 96, lineY(6), { leading: RULE });
      crayon(c, "AND THE BAG", 52, lineY(9), {});
    },
  ],
];
const pageName = (k, side) => `duetWxPage${k}${side ? "R" : "L"}`;

function paints() {
  pages.forEach(([left, right], i) => {
    canvas(pageName(i + 1, 0), PW, PH, (c, w, h) => {
      paper(c, w, h, 900 + 2 * i);
      left(c, w, h);
    });
    canvas(pageName(i + 1, 1), PW, PH, (c, w, h) => {
      paper(c, w, h, 901 + 2 * i);
      right(c, w, h);
    });
  });
  // The cover: blue card, a strip of masking tape, and Lou's crayon sun and
  // lightning in the corners.
  canvas("duetWxCover", PW, PH, (c, w, h) => {
    const r = variation(7712);
    c.fillStyle = "#2e4f8a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
      c.fillRect(r(0, w), r(0, h), r(1, 3), r(1, 3));
    }
    c.save();
    c.translate(w / 2, 140);
    c.rotate(-0.03);
    c.fillStyle = "#e6d9b0";
    c.fillRect(-100, -38, 200, 82);
    c.fillStyle = "rgba(160,130,70,0.25)";
    c.fillRect(-100, -38, 5, 82);
    c.fillRect(95, -38, 5, 82);
    c.restore();
    felt(c, "WEATHER LOG", w / 2, 132, {
      px: 25,
      align: "center",
      color: "#1a1a1a",
    });
    felt(c, "45 Hudson roof", w / 2, 162, {
      px: 16,
      align: "center",
      color: "#1a1a1a",
    });
    c.save();
    c.globalAlpha = 0.9;
    sunIcon(c, 46, 48, 14);
    c.restore();
    c.strokeStyle = "#f2d230";
    c.lineWidth = 4;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(196, 250);
    c.lineTo(178, 282);
    c.lineTo(194, 282);
    c.lineTo(176, 316);
    c.stroke();
    felt(c, "R. Park + L. Park", w / 2, 222, {
      px: 15,
      align: "center",
      color: "#e9e4d6",
    });
  });
  // The tape down the jar, a line every 5 mm from the inside of the base.
  canvas("duetWxGauge", 40, 200, (c, w, h) => {
    c.fillStyle = "#e6d9b0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(160,130,70,0.2)";
    c.fillRect(0, 0, w, 4);
    c.strokeStyle = "#151515";
    c.fillStyle = "#151515";
    c.lineWidth = 2;
    c.font = "bold 11px sans-serif";
    for (let m = 5; m <= 40; m += 5) {
      const y = 192 - 4 * m;
      c.beginPath();
      c.moveTo(2, y);
      c.lineTo(m % 10 ? 16 : 22, y);
      c.stroke();
      if (!(m % 10)) c.fillText(String(m), 22, y + 4);
    }
    c.font = "bold 10px sans-serif";
    c.fillText("mm", 9, 18);
  });
  // The cereal-box thermometer, plain grey card side out.
  canvas("duetWxThermo", 272, 208, (c, w, h) => {
    const r = variation(4520);
    c.fillStyle = "#bcae92";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) {
      c.fillStyle = `rgba(80,60,30,${r(0.03, 0.08)})`;
      c.fillRect(r(0, w), r(0, h), r(1, 2), r(1, 2));
    }
    const cx = 136,
      cy = 170,
      R = 106;
    const zone = (a0, a1, col) => {
      c.strokeStyle = col;
      c.lineWidth = 16;
      c.beginPath();
      c.arc(cx, cy, R - 10, PI + a0 * PI, PI + a1 * PI);
      c.stroke();
    };
    zone(0, 0.4, "rgba(70,130,210,0.75)");
    zone(0.4, 0.75, "rgba(80,170,80,0.7)");
    zone(0.75, 1, "rgba(220,70,50,0.75)");
    c.strokeStyle = "#1d1d1d";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(cx, cy, R, PI, tau);
    c.stroke();
    c.fillStyle = "#1d1d1d";
    c.font = "bold 13px sans-serif";
    c.textAlign = "center";
    for (let t = 0; t <= 100; t += 10) {
      const a = PI + (t / 100) * PI;
      c.beginPath();
      c.moveTo(cx + cos(a) * R, cy + sin(a) * R);
      c.lineTo(
        cx + cos(a) * (R + (t % 50 ? 6 : 10)),
        cy + sin(a) * (R + (t % 50 ? 6 : 10)),
      );
      c.stroke();
      if (!(t % 20))
        c.fillText(
          String(t),
          cx + cos(a) * (R - 30),
          cy + sin(a) * (R - 30) + 5,
        );
    }
    c.textAlign = "left";
    felt(c, "TEMPERATURE", cx, 30, {
      px: 18,
      align: "center",
      color: "#1a1a1a",
    });
    crayon(c, "BRRR", 8, 200, { px: 17, color: "#2c64b8" });
    crayon(c, "HOT", 222, 200, { px: 17 });
    coldIcon(c, 30, 60, 10);
    sunIcon(c, 242, 60, 9);
  });
  // The yoghurt lid, printed pale pink with a white swirl of cream.
  canvas("duetWxLid", 64, 64, (c, w, h) => {
    c.fillStyle = "#efb3bf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#fff6ee";
    c.lineWidth = 5;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = i * 0.32,
        rr = 2 + i * 0.6;
      const x = w / 2 + cos(a) * rr,
        y = h / 2 + sin(a) * rr;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = "#b8465e";
    c.beginPath();
    c.arc(46, 46, 6, 0, tau);
    c.fill();
  });
  // Stripes for the sock, across its length.
  canvas("duetWxSock", 16, 64, (c, w, h) => {
    const bands = ["#c8423a", "#f1e9d8", "#26407a", "#f1e9d8"];
    for (let i = 0; i < 8; i++) {
      c.fillStyle = bands[i % 4];
      c.fillRect(0, (i * h) / 8, w, h / 8);
    }
  });
  // The crate: blue plastic with rows of slots and a hand hole. Upside
  // down, the hand hole is near the roof.
  canvas("duetWxCrateSide", 128, 112, (c, w, h) => {
    c.fillStyle = "#3a6db3";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1b2f52";
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 6; col++)
        c.fillRect(10 + col * 19.5, 10 + row * 22, 12, 15);
    c.beginPath();
    c.roundRect?.(40, 80, 48, 14, 7);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.fillRect(0, 0, w, 4);
    c.fillRect(0, h - 4, w, 4);
  });
  canvas("duetWxCrateTop", 128, 128, (c, w, h) => {
    c.fillStyle = "#3a6db3";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1b2f52";
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 7; j++)
        c.fillRect(8 + i * 16.6, 8 + j * 16.6, 11, 11);
  });
  // The station's name on a card on the mast.
  canvas("duetWxSign", 176, 96, (c, w, h) => {
    c.fillStyle = "#f1ecdf";
    c.fillRect(0, 0, w, h);
    felt(c, "45 HUDSON", w / 2, 30, {
      px: 20,
      align: "center",
      color: "#1a1a1a",
    });
    felt(c, "WEATHER STATION", w / 2, 56, {
      px: 17,
      align: "center",
      color: "#1a1a1a",
    });
    crayon(c, "EST. OCT", w / 2 + 20, 86, { px: 17, align: "center" });
  });
  for (const L of ["N", "E", "S", "W"])
    canvas(`duetWxTab${L}`, 32, 32, (c, w, h) => {
      c.fillStyle = "#c2b394";
      c.fillRect(0, 0, w, h);
      felt(c, L, w / 2, 25, { px: 24, align: "center", color: "#16264f" });
    });
}

// ---- The open log: which pages show, and where the moving parts are -----
const state = { spread: 0, from: 0, t0: null, seen: false };
const rigs = [];
const rig = (r) => (rigs.push(r), r);
function go(to) {
  to = max(0, min(SPREADS, Math.round(to)));
  if (to === state.spread) return;
  state.from = state.spread;
  state.spread = to;
  state.t0 = null;
  for (const r of rigs) r.asleep = false;
}
const look = { t: null };
function pose(time) {
  if (look.t === time) return look;
  look.t = time;
  if (state.t0 === null || time < state.t0) state.t0 = time;
  const e = time - state.t0,
    { from, spread: to } = state;
  const L = look;
  L.leaf = 0;
  L.alpha = 0;
  if (to === 0 && from === 0) {
    L.brick = L.shift = L.phi = 0;
    L.left = L.right = 0;
    L.done = true;
  } else if (from === 0) {
    // Brick off, the book up out of the bag, the cover over.
    L.brick = ease(e / 0.45);
    L.shift = ease((e - 0.35) / 0.25);
    L.phi = PI * ease((e - 0.5) / 0.55);
    L.left = L.right = to;
    L.done = e >= 1.05;
  } else if (to === 0) {
    L.phi = PI * (1 - ease(e / 0.5));
    L.shift = 1 - ease((e - 0.45) / 0.25);
    L.brick = 1 - ease((e - 0.6) / 0.45);
    L.left = 0;
    L.right = from;
    L.done = e >= 1.05;
  } else {
    L.brick = L.shift = 1;
    L.phi = PI;
    const u = ease(e / 0.6);
    L.done = e >= 0.6;
    if (L.done) L.left = L.right = to;
    else if (to > from) {
      L.leaf = to - 1;
      L.alpha = PI * u;
      L.left = from;
      L.right = to;
    } else {
      L.leaf = to;
      L.alpha = PI * (1 - u);
      L.left = to;
      L.right = from;
    }
  }
  L.flat = L.phi >= PI - 1e-3;
  return L;
}
const tmp = new T.Matrix4();
const gone = (m) => m.makeScale(0, 0, 0);

function crate() {
  const { s, h } = CRATE,
    t = 0.012;
  box(0, -t / 2, 0, s, t, s, plastic, "duetWxCrateTop");
  for (const e of [-1, 1]) {
    box(
      e * (s / 2 - t / 2),
      -h / 2 - 0.004,
      0,
      s,
      h - 0.008,
      t,
      plastic,
      "duetWxCrateSide",
      pi / 2,
    );
    box(
      0,
      -h / 2 - 0.004,
      e * (s / 2 - t / 2),
      s - 2 * t,
      h - 0.008,
      t,
      plastic,
      "duetWxCrateSide",
    );
  }
  // The thick lip round the open end, which is on the roof.
  for (const e of [-1, 1]) {
    box(e * (s / 2 - 0.004), -h + 0.012, 0, 0.016, 0.024, s + 0.008, 0x2c5a9b);
    box(0, -h + 0.012, e * (s / 2 - 0.004), s + 0.008, 0.024, 0.016, 0x2c5a9b);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      box(
        x * (s / 2 - 0.01),
        -h / 2,
        z * (s / 2 - 0.01),
        0.026,
        h,
        0.026,
        0x2c5a9b,
      );
}

function bag(r) {
  // A gallon zip bag, flat, with room to spare on the left.
  add(
    "box",
    0,
    BAG_TOP / 2,
    0,
    0.3,
    BAG_TOP,
    0.25,
    0xe9f1f3,
    "white",
    0,
    0,
    0,
    "glass",
  );
  box(0, BAG_TOP + 0.0006, -0.114, 0.3, 0.0012, 0.004, 0x3f6fc0);
  box(0, BAG_TOP + 0.0006, -0.108, 0.3, 0.0011, 0.003, 0xe6eef2);
  // Rain still beaded on the zip end.
  for (let i = 0; i < 9; i++) {
    const d = r(0.0015, 0.0035);
    add(
      "ball",
      r(-0.14, 0.14),
      BAG_TOP + d * 0.3,
      r(-0.124, -0.109),
      d,
      d * 0.6,
      d,
      0xdde9ee,
      "white",
      0,
      0,
      0,
      "glass",
    );
  }
}

function brick(r) {
  const B0 = { x: 0.02, y: BAG_TOP + 0.0285, z: 0.03, yaw: 0.35 },
    B1 = { x: -0.3, y: -CRATE.h + 0.0285, z: 0.05, yaw: 1.1 };
  rig(
    animateParts(
      B0.x,
      B0.y,
      B0.z,
      (m, time) => {
        const L = pose(time),
          u = L.brick;
        const a = ease(u / 0.65),
          b = clamp((u - 0.65) / 0.35);
        const x = B0.x + (B1.x - B0.x) * a,
          z = B0.z + (B1.z - B0.z) * a,
          y =
            B0.y +
            0.03 * sin((PI / 2) * min(1, u / 0.3)) * (1 - b) +
            (B1.y - B0.y) * b * b;
        m.makeRotationY((B1.yaw - B0.yaw) * a).setPosition(
          x - B0.x,
          y - B0.y,
          z - B0.z,
        );
        return L.done;
      },
      () => {
        add(
          "box",
          B0.x,
          B0.y,
          B0.z,
          0.194,
          0.057,
          0.092,
          brickRed,
          "stone",
          0,
          B0.yaw,
          0,
        );
        // A frog on the top face, and beads of rain.
        group(B0.x, B0.y, B0.z, B0.yaw, () => {
          box(0, 0.0283, 0, 0.11, 0.0008, 0.04, 0x7e3a2b);
          for (let i = 0; i < 7; i++) {
            const d = r(0.002, 0.004);
            add(
              "ball",
              r(-0.09, 0.09),
              0.0285 + d * 0.25,
              r(-0.04, 0.04),
              d,
              d * 0.55,
              d,
              0xdbe6ea,
              "white",
              0,
              0,
              0,
              "glass",
            );
          }
        });
      },
      6,
    ),
  );
}

function book() {
  // The back cover, the block and the cloth spine move as one.
  rig(
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        const L = pose(time);
        m.makeTranslation((W / 2) * L.shift, DY * L.shift, 0);
        return L.done;
      },
      () => {
        box(0, 0.0009, 0, W + 0.002, 0.0008, H + 0.002, blue);
        box(0, 0.0033, 0, W, 0.004, H, edge);
        box(-W / 2 - 0.0008, 0.003, 0, 0.0016, 0.005, H + 0.002, 0x1d2f55);
      },
      6,
    ),
  );
  // The front cover turns over on the spine; the inside of it is page 1.
  rig(
    animateParts(
      -W / 2,
      BLOCK_TOP,
      0,
      (m, time) => {
        const L = pose(time);
        m.makeRotationZ(L.phi).setPosition((W / 2) * L.shift, DY * L.shift, 0);
        return L.done;
      },
      () => {
        box(0, BLOCK_TOP + 0.0004, 0, W + 0.002, 0.0008, H + 0.002, blue);
        plane(
          0,
          BLOCK_TOP + 0.00095,
          0,
          W + 0.001,
          H + 0.001,
          0xffffff,
          "duetWxCover",
          0,
          -pi / 2,
          0,
          "label",
        );
        plane(
          0,
          BLOCK_TOP - 0.0003,
          0,
          W - 0.004,
          H - 0.004,
          0xffffff,
          pageName(1, 0),
          pi,
          pi / 2,
          0,
          "label",
        );
      },
      6,
    ),
  );
  // Under the cover once it is over, the leaves already turned.
  rig(
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        const L = pose(time);
        if (!L.flat) gone(m);
        else
          m.makeScale(1, 2.5, 1).setPosition(-W / 2 + 0.002, 0.01 - 0.0075, 0);
        return L.done;
      },
      () => box(0, HIDE, 0, W - 0.006, 0.002, H - 0.006, edge),
      6,
    ),
  );
  // The pages that lie open.
  for (let k = 1; k <= SPREADS; k++) {
    rig(
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          const L = pose(time);
          if (L.right === k && L.phi > 0.03)
            m.makeTranslation(W / 2, YP + 0.0003 - HIDE, 0);
          else gone(m);
          return L.done;
        },
        () =>
          plane(
            0,
            HIDE,
            0,
            W - 0.004,
            H - 0.004,
            0xffffff,
            pageName(k, 1),
            0,
            -pi / 2,
            0,
            "label",
          ),
        6,
      ),
    );
    if (k > 1)
      rig(
        animateParts(
          0,
          0,
          0,
          (m, time) => {
            const L = pose(time);
            if (L.left === k && L.flat)
              m.makeTranslation(-W / 2, YP + 0.0009 - HIDE, 0);
            else gone(m);
            return L.done;
          },
          () =>
            plane(
              0,
              HIDE,
              0,
              W - 0.004,
              H - 0.004,
              0xffffff,
              pageName(k, 0),
              0,
              -pi / 2,
              0,
              "label",
            ),
          6,
        ),
      );
  }
  // The leaf being turned: page k on its face, page k+1's left on its back.
  const pivotY = YP + 0.0009;
  for (let k = 1; k < SPREADS; k++)
    rig(
      animateParts(
        0,
        pivotY,
        0,
        (m, time) => {
          const L = pose(time);
          if (L.leaf !== k) return (gone(m), L.done);
          // A turning leaf bows a little as it goes over.
          m.makeRotationZ(L.alpha).multiply(
            tmp.makeTranslation(W / 2, -(HIDE - pivotY), 0),
          );
          m.premultiply(tmp.makeTranslation(0, 0.012 * sin(L.alpha), 0));
          return false;
        },
        () => {
          plane(
            0,
            HIDE + 0.0003,
            0,
            W - 0.004,
            H - 0.004,
            0xffffff,
            pageName(k, 1),
            0,
            -pi / 2,
            0,
            "label",
          );
          plane(
            0,
            HIDE - 0.0003,
            0,
            W - 0.004,
            H - 0.004,
            0xffffff,
            pageName(k + 1, 0),
            pi,
            pi / 2,
            0,
            "label",
          );
        },
        6,
      ),
    );
}

// ---- The station against the rail ---------------------------------------
function gauge() {
  const { x, z, y, r, h } = JAR;
  add(
    "pole",
    x,
    y + 0.003,
    z,
    2 * r - 0.001,
    0.006,
    2 * r - 0.001,
    0xcfe0da,
    "white",
    0,
    0,
    0,
    "glass",
  );
  add(
    "pole",
    x,
    y + h / 2,
    z,
    2 * r,
    h,
    2 * r,
    0xdfeee6,
    "white",
    0,
    0,
    0,
    "glass",
  );
  ring(x, y + h - 0.004, z, r + 0.0008, 0.0016, 0xd3e2dc, pi / 2, 0, "glass");
  ring(x, y + h - 0.009, z, r + 0.0008, 0.0012, 0xd3e2dc, pi / 2, 0, "glass");
  // This afternoon's 4 mm, from the inside of the base.
  add(
    "pole",
    x,
    y + 0.008,
    z,
    2 * r - 0.004,
    0.004,
    2 * r - 0.004,
    0x8fb7c6,
    "white",
    0,
    0,
    0,
    "glass",
  );
  // The tape scale down the side that faces the roof.
  plane(
    x - r - 0.0009,
    y + 0.029,
    z,
    0.02,
    0.05,
    0xffffff,
    "duetWxGauge",
    -pi / 2,
    0,
    0,
    "label",
  );
  // Two turns of tape round the jar and the post.
  for (const ty of [y + 0.034, y + 0.078]) {
    add(
      "pole",
      x,
      ty,
      z,
      2 * r + 0.0014,
      0.018,
      2 * r + 0.0014,
      duct,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "pole",
      POST.x,
      ty,
      POST.z,
      2 * POST.r + 0.0014,
      0.018,
      2 * POST.r + 0.0014,
      duct,
      "white",
      0,
      0,
      0,
      "metal",
    );
    for (const e of [-1, 1]) {
      const z0 = z + e * (r + 0.0006),
        z1 = POST.z + e * (POST.r + 0.0006);
      const len = Math.hypot(POST.x - x, z1 - z0);
      add(
        "box",
        (x + POST.x) / 2,
        ty,
        (z0 + z1) / 2,
        len,
        0.018,
        0.0012,
        duct,
        "white",
        0,
        -atan2(z1 - z0, POST.x - x),
        0,
        "metal",
      );
    }
  }
}

function thermometer() {
  const { x, y, z, w, h } = THERMO;
  box(x + 0.001, y, z, 0.0016, h, w, 0x8e7d5f);
  plane(
    x - 0.0002,
    y,
    z,
    w,
    h,
    0xffffff,
    "duetWxThermo",
    -pi / 2,
    0,
    0,
    "label",
  );
  // Tape over the lower rail at each top corner.
  for (const dz of [-w / 2 + 0.02, w / 2 - 0.02])
    box(4.8635, 0.988, z + dz, 0.052, 0.06, 0.022, tape);
  // The brass fastener and the paper-clip needle, set at 52.
  const by = y + h / 2 - (170 / 208) * h,
    bz = z + (136 / 272 - 0.5) * w,
    a = PI * (1 - 0.52),
    len = 0.055;
  ball(x - 0.002, by, bz, 0.007, 0.007, 0.004, 0xb58d45, "white", "metal");
  const ex = bz + len * cos(a),
    ey = by + len * sin(a);
  line(
    x - 0.0025,
    by,
    bz,
    x - 0.0025,
    ey,
    ex,
    0.0007,
    0xbfc2c4,
    "pole",
    "white",
    "metal",
  );
  line(
    x - 0.0028,
    by - 0.008 * sin(a),
    bz - 0.008 * cos(a),
    x - 0.0028,
    ey - 0.004 * sin(a),
    ex - 0.004 * cos(a),
    0.0006,
    0xbfc2c4,
    "pole",
    "white",
    "metal",
  );
  ring(x - 0.0026, ey, ex, 0.0022, 0.0006, 0xbfc2c4, 0, pi / 2, "metal");
}

function mast() {
  const { x, z, r, top } = MAST;
  add(
    "pole",
    x,
    (COPING + top) / 2,
    z,
    2 * r,
    top - COPING,
    2 * r,
    green,
    "wood",
  );
  add(
    "pole",
    x,
    COPING + 0.03,
    z,
    2 * r + 0.001,
    0.06,
    2 * r + 0.001,
    0x6a5038,
    "wood",
  );
  // Taped to both rails, a lot of tape.
  for (const ty of [0.996, 1.098])
    box(4.852, ty, z, 0.07, 0.042, 0.03, duct, "white", 0, 0, 0, "metal");
  // The station's card.
  plane(
    x - r - 0.0009,
    1.315,
    z,
    0.11,
    0.06,
    0xffffff,
    "duetWxSign",
    -pi / 2,
    0,
    0,
    "label",
  );
  box(x - r - 0.0012, 1.344, z, 0.0012, 0.012, 0.03, tape);
  box(x - r - 0.0012, 1.286, z, 0.0012, 0.012, 0.03, tape);
  // The compass cross, cereal-box card through a slit in the handle.
  const cy = 1.93;
  box(x, cy, z, 0.2, 0.0016, 0.022, card);
  box(x, cy + 0.0016, z, 0.022, 0.0016, 0.2, card);
  // N is uptown (world -z), which in this frame is -x; E (world +x) is -z.
  const tabs = [
    ["N", -1, 0, -pi / 2],
    ["S", 1, 0, pi / 2],
    ["E", 0, -1, pi],
    ["W", 0, 1, 0],
  ];
  for (const [L, dx, dz, ry] of tabs)
    plane(
      x + dx * 0.1003,
      cy - 0.016,
      z + dz * 0.1003,
      0.03,
      0.03,
      0xffffff,
      `duetWxTab${L}`,
      ry,
      0,
      0,
      "label",
    );
  // The cork, and the nail the vane turns on.
  add("pole", x, top + 0.0175, z, 0.025, 0.035, 0.025, 0xb98d5d, "white");
  add(
    "pole",
    x,
    VANE_Y - 0.006,
    z,
    0.0024,
    0.028,
    0.0024,
    0x7d7a74,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    x,
    VANE_Y + 0.0085,
    z,
    0.007,
    0.0012,
    0.007,
    0x7d7a74,
    "white",
    0,
    0,
    0,
    "metal",
  );
}

function vane() {
  const { x, z } = MAST,
    y = VANE_Y;
  animateParts(
    x,
    y,
    z,
    (m, time) => (m.makeRotationY(weather(time).vane), false),
    () => {
      // The fork, tines first into the wind, bent up at the tines the way
      // Mr. Byrne bends his for his gloves.
      box(
        x - 0.045,
        y + 0.0018,
        z,
        0.13,
        0.0025,
        0.012,
        fork,
        "white",
        0,
        0,
        0,
        "metal",
      );
      box(
        x + 0.032,
        y + 0.0028,
        z,
        0.03,
        0.0022,
        0.018,
        fork,
        "white",
        0,
        0,
        0.08,
        "metal",
      );
      for (const dz of [-0.0105, -0.0035, 0.0035, 0.0105])
        box(
          x + 0.068,
          y + 0.0105,
          z + dz,
          0.046,
          0.0018,
          0.0024,
          fork,
          "white",
          0,
          0,
          0.36,
          "metal",
        );
      // The yoghurt lid for a tail, in a slot in the end of the handle.
      add(
        "pole",
        x - 0.115,
        y + 0.022,
        z,
        0.084,
        0.0016,
        0.084,
        0xe9b0bc,
        "white",
        pi / 2,
        0,
        0,
        "metal",
      );
      for (const e of [-1, 1])
        plane(
          x - 0.115,
          y + 0.022,
          z + e * 0.0011,
          0.056,
          0.056,
          0xffffff,
          "duetWxLid",
          e > 0 ? 0 : pi,
          0,
          0,
          "label",
        );
      box(
        x - 0.1,
        y + 0.0035,
        z,
        0.03,
        0.006,
        0.014,
        duct,
        "white",
        0,
        0,
        0,
        "metal",
      );
    },
    30,
  );
}

function windsock() {
  const { x, z } = MAST,
    y = HANGER_Y;
  // The coat hanger: a loop round the handle, two arms out to the hoop.
  animateParts(
    x,
    y,
    z,
    (m, time) => (m.makeRotationY(weather(time).sock), false),
    () => {
      ring(x, y, z, MAST.r + 0.004, 0.0017, wire, pi / 2, 0, "metal");
      ball(
        x + MAST.r + 0.004,
        y,
        z,
        0.006,
        0.006,
        0.006,
        wire,
        "white",
        "metal",
      );
      line(
        x + MAST.r + 0.006,
        y,
        z,
        x + ARM,
        y + HOOP,
        z,
        0.0017,
        wire,
        "pole",
        "white",
        "metal",
      );
      line(
        x + MAST.r + 0.006,
        y,
        z,
        x + ARM,
        y - HOOP,
        z,
        0.0017,
        wire,
        "pole",
        "white",
        "metal",
      );
      ring(x + ARM, y, z, HOOP + 0.0012, 0.0018, wire, 0, pi / 2, "metal");
    },
    30,
  );
  // The sock: a cuff stretched on the hoop, then five lengths that hang or
  // stream, and the toe.
  const parts = [
    [0.04, 0.0475],
    [0.068, 0.043],
    [0.068, 0.039],
    [0.068, 0.036],
    [0.068, 0.033],
    [0.068, 0.031],
  ];
  let xs = 0;
  parts.forEach(([len, r], k) => {
    const start = xs;
    xs += len;
    animateParts(
      x,
      y,
      z,
      (m, time) => {
        const a = weather(time);
        // Walk the chain from the hoop to this length.
        let px = 0,
          py = 0,
          th = 0;
        for (let j = 0; j <= k; j++) {
          const limp = j ? (1 - a.e) * (0.35 + 0.22 * j) : 0;
          const flap = j
            ? (0.03 + 0.09 * a.e) * sin(9.5 * time - 1.4 * j + sin(3.1 * time))
            : 0;
          th = min(1.45, max(-0.35, limp + flap));
          if (j < k) {
            px += parts[j][0] * cos(th);
            py -= parts[j][0] * sin(th);
          }
        }
        const twist = 0.07 * a.e * sin(4.3 * time + 0.8);
        m.makeRotationY(a.sock + twist)
          .multiply(tmp.makeTranslation(ARM + px, py, 0))
          .multiply(tmp.makeRotationZ(-th))
          .multiply(tmp.makeTranslation(-(ARM + start), 0, 0));
        return false;
      },
      () => {
        // Each length runs on a centimetre into the next, so the joints close.
        add(
          "pole",
          x + ARM + start + len / 2 + 0.005,
          y,
          z,
          2 * r,
          len + 0.01,
          2 * r,
          k ? 0xffffff : 0xf1e9d8,
          k ? "duetWxSock" : "white",
          0,
          0,
          pi / 2,
        );
        if (!k) {
          add(
            "pole",
            x + ARM - 0.0006,
            y,
            z,
            2 * r - 0.006,
            0.001,
            2 * r - 0.006,
            0x2a2420,
            "white",
            0,
            0,
            pi / 2,
          );
          ring(x + ARM + 0.012, y, z, r + 0.0004, 0.004, 0xc8423a, 0, pi / 2);
        }
        if (k === parts.length - 1)
          add(
            "ball",
            x + ARM + start + len,
            y,
            z,
            2 * r + 0.004,
            2 * r,
            2 * r,
            0x26407a,
            "white",
          );
      },
      30,
    );
  });
}

export function weatherStation() {
  paints();
  const r = variation(4529);
  group(15.35, 13.55, 12, -pi / 2, () => {
    gauge();
    thermometer();
    mast();
    vane();
    windsock();
    group(CRATE.x, CRATE.h, CRATE.z, CRATE.yaw, () => {
      crate();
      bag(r);
      book();
      brick(r);
      touch(
        0,
        0.02,
        0,
        0.17,
        2.2,
        () =>
          state.spread === 0
            ? "Lift the brick"
            : state.spread < SPREADS
              ? "Turn the page"
              : "Close the log",
        (audio) => {
          audio?.toy?.("wind");
          if (state.spread === 0) {
            go(1);
            if (!state.seen) {
              state.seen = true;
              worked.listen?.("egg", {
                id: "weather-station",
                name: "Weather Station",
                line: "Lifted the brick on the crate by the south rail of 45's roof and read Robin's weather log: rain in a jam jar, wind by a striped sock and a fork, and Lou's forecast of candy.",
              });
            }
          } else if (state.spread < SPREADS) go(state.spread + 1);
          else go(0);
        },
      );
    });
  });
  if (typeof window !== "undefined")
    window.__duetWeatherStation = {
      open: () => state.spread || go(1),
      page: (n) => go(max(1, n)),
      close: () => go(0),
      state: () => ({
        spread: state.spread,
        vane: +air.vane.toFixed(2),
        sock: +air.sock.toFixed(2),
        wind: +air.e.toFixed(2),
      }),
    };
}
