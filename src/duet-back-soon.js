// Al's clock. Al keeps the newsstand on Hudson, and when he steps out (for
// coffee, for the bank, for a game on the granite wall) he leaves the
// change tray out and hangs a cardboard clock on the cup hook under the
// ledge of the post: BE BACK AT, two black hands on a brass brad, and
// under it OR IN __ MINUTES with a 10 in his pen. The hands have said ten
// to three for as long as anyone can remember. The sun off the street has
// taken the red out of the printing and curled the bottom of the card
// towards the light, and somebody has pencilled "(since 1987)" under Al's
// ten. The mailman has added a sticky note: "Al — still waiting! — your
// mailman", and under that, in Al's pen, "2 more min. — A." People pay
// into the tray anyway. The lamps are on, the papers are out; the stall
// is open, it only lacks Al.
//
// The card swings on its string in the gusts off the river, and the
// minute hand, loose on its brad, lags behind it. Turn the hands and they
// tick round ten minutes at a time.
import * as T from "three";
import {
  add,
  ball,
  box,
  line,
  ring,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { swing } from "./washline.js";
import { variation } from "./street-trees.js";

const { sin, cos, max } = Math;

// The card, in metres. Its canvas is 256 x 320, so 1 texel ~ 0.66 mm.
const W = 0.17,
  H = 0.2125,
  // The clock, in canvas texels and then in the card's frame (origin at
  // the card's centre, +y up, +z out of the printed face).
  cx = 128,
  cy = 148,
  cr = 66,
  clockX = (cx / 256 - 0.5) * W,
  clockY = (0.5 - cy / 320) * H;

// Sun-curl: the bottom edge lifts towards the street, the right corner
// most; the whole card bows a little.
function curl(x, y) {
  const u = x / W + 0.5,
    v = y / H + 0.5,
    low = max(0, (0.32 - v) / 0.32);
  return (
    0.013 * low * low * (0.55 + 0.9 * u) +
    0.0025 * (1 - (2 * u - 1) ** 2) +
    0.004 * max(0, (u - 0.8) / 0.2) * max(0, (0.25 - v) / 0.25)
  );
}

function cards() {
  if (shapes.duetBackSoonFront) return;
  const g = new T.PlaneGeometry(W, H, 12, 14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, curl(p.getX(i), p.getY(i)));
  g.computeVertexNormals();
  shapes.duetBackSoonFront = g;
  // The back: the same sheet 1.4 mm behind, mirrored in x so its winding
  // faces -z and its picture reads the right way round from behind.
  const b = g.clone(),
    q = b.attributes.position;
  for (let i = 0; i < q.count; i++) {
    q.setX(i, -q.getX(i));
    q.setZ(i, q.getZ(i) - 0.0014);
  }
  b.computeVertexNormals();
  shapes.duetBackSoonBack = b;
}

function paint() {
  canvas(
    "duetBackSoonFace",
    256,
    320,
    (c, w, h) => {
      // Cream card, gone the colour of weak tea where the sun hits it.
      c.fillStyle = "#efe3c6";
      c.fillRect(0, 0, w, h);
      const sun = c.createLinearGradient(0, 0, w, h);
      sun.addColorStop(0, "rgba(255,250,236,0.55)");
      sun.addColorStop(0.6, "rgba(255,250,236,0.1)");
      sun.addColorStop(1, "rgba(160,130,90,0.12)");
      c.fillStyle = sun;
      c.fillRect(0, 0, w, h);
      const r = variation(6113);
      for (let k = 0; k < 140; k++) {
        c.fillStyle = `rgba(${r() < 0.5 ? "150,120,80" : "255,255,245"},${0.05 + 0.08 * r()})`;
        c.fillRect(r() * w, r() * h, 1 + 2 * r(), 1 + 2 * r());
      }
      // The printed border, once fire-engine red, now salmon.
      c.strokeStyle = "#d29a88";
      c.lineWidth = 7;
      c.strokeRect(9, 9, w - 18, h - 18);
      c.strokeStyle = "#ddb3a3";
      c.lineWidth = 2;
      c.strokeRect(19, 19, w - 38, h - 38);
      // The hole for the string, punched and torn a little.
      c.fillStyle = "#3c342a";
      c.beginPath();
      c.arc(w / 2, 13, 4.2, 0, 2 * pi);
      c.fill();
      // BE BACK AT.
      c.fillStyle = "#c98778";
      c.font = "bold 31px Arial";
      c.textAlign = "center";
      c.fillText("BE BACK AT", w / 2, 60);
      // The clock face: a ring, sixty ticks, four numerals. The hands are
      // card cut-outs on the brad, not printed.
      c.strokeStyle = "#b9837a";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, cr, 0, 2 * pi);
      c.stroke();
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * 2 * pi,
          long = k % 5 === 0,
          r0 = cr - (long ? 11 : 6);
        c.strokeStyle = long ? "#a7796f" : "#c9a196";
        c.lineWidth = long ? 3 : 1.4;
        c.beginPath();
        c.moveTo(cx + r0 * sin(a), cy - r0 * cos(a));
        c.lineTo(cx + (cr - 3) * sin(a), cy - (cr - 3) * cos(a));
        c.stroke();
      }
      c.fillStyle = "#a9887c";
      c.font = "bold 18px Georgia";
      c.textBaseline = "middle";
      for (const [n, a] of [
        ["12", 0],
        ["3", 0.5 * pi],
        ["6", pi],
        ["9", 1.5 * pi],
      ])
        c.fillText(n, cx + 43 * sin(a), cy - 43 * cos(a) + 1);
      c.textBaseline = "alphabetic";
      // OR IN ___ MINUTES, and Al's 10 on the blank.
      c.fillStyle = "#c98778";
      c.font = "bold 17px Arial";
      c.textAlign = "left";
      c.fillText("OR IN", 34, 248);
      c.fillText("MINUTES", 141, 248);
      c.fillRect(92, 250, 44, 2);
      write(c, "10", 98, 246, {
        who: "al",
        px: 30,
        tool: "pen",
        color: "#4d4a73",
      });
      // Somebody else, in pencil, under it.
      write(c, "(since 1987)", 58, 280, {
        who: "a regular at the newsstand",
        px: 20,
        tool: "pencil",
        color: "#6b6660",
      });
      // The mailman's sticky note, slapped on the lower right corner
      // crooked, with Al's answer under it.
      c.save();
      c.translate(196, 262);
      c.rotate(0.13);
      c.fillStyle = "rgba(60,40,10,0.25)";
      c.fillRect(-46, -40, 96, 88);
      c.fillStyle = "#f7e46a";
      c.fillRect(-49, -44, 94, 86);
      c.fillStyle = "rgba(220,190,60,0.55)";
      c.fillRect(-49, -44, 94, 13);
      write(c, "Al -", -42, -14, {
        who: "the mailman",
        px: 17,
        tool: "pen",
        color: "#1f2f6a",
      });
      write(c, "still waiting!", -42, 4, {
        who: "the mailman",
        px: 16,
        tool: "pen",
        color: "#1f2f6a",
      });
      write(c, "your mailman", -36, 21, {
        who: "the mailman",
        px: 15,
        tool: "pen",
        color: "#1f2f6a",
      });
      write(c, "2 more min. A.", -44, 38, {
        who: "al",
        px: 15,
        tool: "pen",
        color: "#4d4a73",
      });
      c.restore();
    },
    false,
    81920,
  );
  // The back: plain corrugated brown, the maker's stamp gone to a ghost.
  canvas("duetBackSoonBack", 128, 160, (c, w, h) => {
    c.fillStyle = "#b99a6b";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      c.fillStyle = "rgba(90,65,35,0.12)";
      c.fillRect(0, y, w, 2);
    }
    c.fillStyle = "#3c342a";
    c.beginPath();
    c.arc(w / 2, 6.5, 2.1, 0, 2 * pi);
    c.fill();
    c.fillStyle = "rgba(70,50,30,0.35)";
    c.font = "bold 10px Arial";
    c.textAlign = "center";
    c.fillText("SIGN-O-MATIC", w / 2, 92);
    c.fillText("No. 4   BKLYN", w / 2, 106);
  });
}

// Clock words for the reading on the card.
const hourWords = [
  "twelve",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
];
function said(minutes) {
  const m = ((minutes % 720) + 720) % 720,
    h = Math.floor(m / 60),
    mm = Math.round(m % 60);
  const hour = (k) => hourWords[k % 12];
  if (mm === 0) return hour(h) + " o’clock";
  const past = {
    5: "five past",
    10: "ten past",
    15: "quarter past",
    20: "twenty past",
    25: "twenty-five past",
    30: "half past",
  };
  if (mm <= 30) return past[mm] + " " + hour(h);
  const to = {
    35: "twenty-five to",
    40: "twenty to",
    45: "quarter to",
    50: "ten to",
    55: "five to",
  };
  return to[mm] + " " + hour(h + 1);
}
const afterthoughts = [
  "Al hasn’t kept it once.",
  "The coins in the tray say people paid anyway.",
  "The mailman’s note doesn’t believe it either.",
  "The card creaks round on its brad, soft from the sun.",
  "Somewhere on a granite wall, Al is thinking about his next move.",
];

export function backSoon() {
  cards();
  paint();
  const r = variation(6129);
  const phase = r() * 20;
  // The clock has said ten to three since anyone looked.
  const state = {
    set: 14 * 60 + 50,
    shown: 14 * 60 + 50,
    from: 14 * 60 + 50,
    at: null,
    now: 0,
    turns: 0,
    seen: false,
  };
  // The newsstand on the Hudson Street flag (kiosk.js): its frame faces
  // the street on +z, its left post (seen from the street) is at x -0.496.
  // A small block projects from the post's face at y 1.511; Al's cup hook
  // is screwed into its underside.
  group(13.25, 0, -1, -pi / 2, () => {
    const hx = -0.493,
      hy = 1.493,
      hz = 0.252;
    // The brass cup hook, its gape open to the street.
    line(
      hx,
      1.498,
      hz,
      hx,
      1.485,
      hz,
      0.0012,
      0xb28a45,
      "pole",
      "white",
      "metal",
    );
    ring(hx, 1.479, hz + 0.004, 0.0052, 0.0011, 0xb28a45, 0, pi / 2, "metal");

    // The card hangs 4.5 cm below the hook on a loop of parcel string.
    const top = hy - 0.045,
      ccy = top - H / 2,
      ccz = hz + 0.008;
    const hand = new T.Vector3(
      clockX,
      ccy + clockY - hy,
      ccz + curl(clockX, clockY) + 0.0016 - hz,
    );
    const R = new T.Matrix4(),
      Hm = new T.Matrix4(),
      e = new T.Euler(0, 0, 0, "YXZ"),
      A = new T.Matrix4(),
      Ai = new T.Matrix4();
    A.makeTranslation(hand.x, hand.y, hand.z);
    Ai.makeTranslation(-hand.x, -hand.y, -hand.z);
    // The card's swing about the hook. It cannot swing back into the post,
    // only out from it; side to side it rocks like a pendulum.
    let tilt = 0;
    function sway(m, time) {
      state.now = time;
      const t = time + phase;
      const g1 = swing(t),
        g2 = swing(t + 9.7);
      tilt = 0.4 * g1 + 0.012 * sin(0.6 * t);
      const out = -0.03 - 0.35 * max(0, g2) - 0.01 * (1 + sin(0.45 * t));
      e.set(out, 0.06 * g2, tilt);
      m.makeRotationFromEuler(e);
    }
    // Turning eases the hands round over half a second.
    function reading(time) {
      if (state.at === null) return state.shown;
      const s = (time - state.at) / 0.55;
      if (s >= 1) {
        state.shown = state.set;
        state.at = null;
        return state.shown;
      }
      const k = s * s * (3 - 2 * s);
      // A small overshoot as the brad lets go.
      return state.from + (state.set - state.from) * (k + 0.06 * sin(pi * k));
    }
    function handPose(m, time, fraction, loose) {
      sway(m, time);
      const minutes = reading(time);
      // Clockwise seen from the street is negative about +z. The loose
      // minute hand hangs back against the card's rock.
      const a =
        (-2 * pi * minutes) / fraction -
        loose * tilt +
        0.01 * sin(time * 1.3 + phase) * loose;
      Hm.makeRotationZ(a);
      m.multiply(A).multiply(Hm).multiply(Ai);
      return false;
    }

    // The card and its string.
    animateParts(
      hx,
      hy,
      hz,
      (m, time) => {
        sway(m, time);
        return false;
      },
      () => {
        add(
          "duetBackSoonFront",
          hx,
          ccy,
          ccz,
          1,
          1,
          1,
          0xffffff,
          "duetBackSoonFace",
        );
        add(
          "duetBackSoonBack",
          hx,
          ccy,
          ccz,
          1,
          1,
          1,
          0xffffff,
          "duetBackSoonBack",
        );
        const holeY = top - 0.0085;
        for (const s of [-1, 1])
          line(
            hx,
            hy - 0.003,
            hz + 0.002,
            hx + 0.004 * s,
            holeY,
            ccz + 0.0005 * s,
            0.0006,
            0xcdbb92,
          );
        // The knot, a bead of string behind the hole.
        ball(hx, holeY - 0.002, ccz - 0.002, 0.004, 0.004, 0.003, 0xcdbb92);
      },
      6,
    );
    // The hour hand: short and broad, a spade tip.
    animateParts(
      hx,
      hy,
      hz,
      (m, time) => handPose(m, time, 720, 0.15),
      () => {
        const x = hx + clockX,
          y = ccy + clockY,
          z = ccz + curl(clockX, clockY) + 0.0016;
        box(x, y + 0.0115, z, 0.0048, 0.029, 0.0008, 0x2b2830);
        box(
          x,
          y + 0.026,
          z,
          0.0062,
          0.0062,
          0.0008,
          0x2b2830,
          "white",
          0,
          0,
          pi / 4,
        );
      },
      6,
    );
    // The minute hand: long and thin, an arrow tip.
    animateParts(
      hx,
      hy,
      hz,
      (m, time) => handPose(m, time, 60, 0.5),
      () => {
        const x = hx + clockX,
          y = ccy + clockY,
          z = ccz + curl(clockX, clockY) + 0.0024;
        box(x, y + 0.016, z, 0.0032, 0.04, 0.0008, 0x2b2830);
        box(
          x,
          y + 0.035,
          z,
          0.0048,
          0.0048,
          0.0008,
          0x2b2830,
          "white",
          0,
          0,
          pi / 4,
        );
        box(x, y - 0.004, z, 0.0032, 0.008, 0.0008, 0x2b2830);
      },
      6,
    );
    // The brass brad holds both, and swings with the card.
    animateParts(
      hx,
      hy,
      hz,
      (m, time) => {
        sway(m, time);
        return false;
      },
      () => {
        const z = ccz + curl(clockX, clockY) + 0.0034;
        ball(
          hx + clockX,
          ccy + clockY,
          z,
          0.0052,
          0.0052,
          0.0022,
          0xc9a050,
          "white",
          "metal",
        );
      },
      6,
    );

    touch(
      hx + clockX,
      ccy + clockY,
      ccz + 0.01,
      0.05,
      0.7,
      () => "Turn the clock hands",
      (audio, notify) => {
        state.from = reading(state.now);
        state.set += 10;
        state.at = state.now;
        state.turns += 1;
        audio?.toy?.("wind");
        const line1 =
          "Be back at " + said(state.set) + ", says Al’s clock now.";
        notify?.(
          line1 + " " + afterthoughts[(state.turns - 1) % afterthoughts.length],
          3600,
        );
        if (!state.seen) {
          state.seen = true;
          worked.listen?.("egg", {
            id: "back-soon",
            name: "Back in ten",
            line: "Turned the hands on Al’s cardboard clock at the newsstand. It has said ten to three since 1987.",
          });
        }
      },
      () => state.at === null,
    );
  });
}
