// A paperback left out for whoever wants it. Hudson Market has no stoop,
// so the free shelf of No. 46 is the brass ledge under the big window: a
// low, warm, waist-high wall where a book can wait out of the wet.
//
// Iris Mora, second floor, painted mystery covers for the Varick Street
// house for seventeen years and, it turns out, never read most of them.
// This is Death Takes the A Train, the one whose last chapter her mother
// once found frozen to an ice tray. Iris has finally finished it. The
// ending is back in, glued, and still a little wavy. The note on the cover
// is hers, in soft pencil. A pressed red maple leaf marks page 143, where a
// woman in a lighted window waves a white napkin at the street; Iris has
// written "Ma!" in the margin. Someone before her turned down a corner.
//
// The cover lifts in a gust. Open to the bookmark and the front half
// stands up against the glass so the two pages face the sidewalk.
import * as T from "three";
import { box, plane, group, canvas, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write, hand } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, min, max } = Math;
const tmp = new T.Matrix4();

// The book, in its own frame on the ledge: x along the ledge (the head of
// the book at +x), y up from the brass, z towards the street. The spine
// lies against the glass side so the book opens up towards the window.
const L = 0.172, // head to tail
  W = 0.106, // spine to fore-edge
  CB = 0.0012, // card cover
  PB = 0.0035, // the pages after the bookmark (a third)
  PT = 0.007, // the pages before it (two thirds)
  H = CB + PB, // the bookmark, and the hinge the front half turns on
  TOP = H + PT,
  ZS = 0.064, // spine
  ZC = ZS + W / 2,
  OPEN = 1.66, // a little past upright: it leans back on the glass
  PAGE = 0xeee2c2,
  CARD = 0x203a3c;

function paintings() {
  const rand = variation(46143);
  // The front cover, head at the top of the canvas, spine on its left.
  canvas(
    "duetATrainCover",
    318,
    516,
    (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0e1830");
      sky.addColorStop(1, "#22304a");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      // A brownstone front, one window lit.
      c.fillStyle = "#4a2c22";
      c.fillRect(18, 150, w - 36, 290);
      c.fillStyle = "#3a2119";
      for (let k = 0; k < 4; k++) c.fillRect(18, 150 + k * 72, w - 36, 6);
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 3; k++) {
          const x = 46 + k * 84,
            y = 172 + r * 84;
          const lit = r === 0 && k === 2;
          c.fillStyle = "#2b1a14";
          c.fillRect(x - 5, y - 5, 54, 62);
          c.fillStyle = lit ? "#f4c66a" : "#141b26";
          c.fillRect(x, y, 44, 52);
          if (lit) {
            const glow = c.createRadialGradient(
              x + 22,
              y + 26,
              4,
              x + 22,
              y + 26,
              70,
            );
            glow.addColorStop(0, "rgba(255,214,130,0.45)");
            glow.addColorStop(1, "rgba(255,214,130,0)");
            c.fillStyle = glow;
            c.fillRect(x - 60, y - 60, 164, 172);
            // The woman in the window, an arm up.
            c.fillStyle = "#2a1c18";
            c.beginPath();
            c.arc(x + 20, y + 18, 6, 0, 2 * pi);
            c.fill();
            c.fillRect(x + 12, y + 24, 16, 28);
            c.fillRect(x + 26, y + 6, 4, 22);
            c.fillStyle = "#fbf6ea";
            c.fillRect(x + 25, y + 1, 10, 7);
          }
        }
      // The sidewalk, a lamp, a man in a hat and the back of a cab.
      c.fillStyle = "#1b1d22";
      c.fillRect(0, 440, w, h - 440);
      c.fillStyle = "#3a3d40";
      c.fillRect(0, 440, w, 5);
      c.strokeStyle = "#11141a";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(60, 452);
      c.lineTo(60, 330);
      c.stroke();
      const lamp = c.createRadialGradient(60, 330, 2, 60, 330, 40);
      lamp.addColorStop(0, "rgba(255,240,200,0.95)");
      lamp.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = lamp;
      c.fillRect(20, 290, 80, 80);
      c.fillStyle = "#07090d";
      c.fillRect(104, 392, 18, 58);
      c.beginPath();
      c.arc(113, 384, 8, 0, 2 * pi);
      c.fill();
      c.fillRect(100, 376, 26, 4);
      c.fillStyle = "rgba(5,7,10,0.55)";
      c.beginPath();
      c.moveTo(104, 450);
      c.lineTo(122, 450);
      c.lineTo(200, 500);
      c.lineTo(170, 500);
      c.fill();
      c.fillStyle = "#e0a81d";
      c.fillRect(210, 452, 108, 44);
      c.fillStyle = "#2a2a2a";
      c.fillRect(216, 458, 40, 16);
      c.fillStyle = "#c2271d";
      c.fillRect(300, 470, 10, 7);
      c.fillStyle = "#111";
      c.fillRect(220, 494, 28, 14);
      c.fillRect(288, 494, 26, 14);
      // The type.
      c.fillStyle = "#d4372a";
      c.fillRect(0, 0, w, 30);
      c.fillStyle = "#fbefd2";
      c.font = "bold 15px Georgia";
      c.textAlign = "left";
      c.fillText("A VARICK STREET MYSTERY", 14, 21);
      c.textAlign = "right";
      c.fillText("35¢", w - 12, 21);
      c.textAlign = "center";
      c.font = "bold 44px Georgia";
      for (const [line, y] of [
        ["DEATH TAKES", 78],
        ["THE A TRAIN", 124],
      ]) {
        c.fillStyle = "#8e1f18";
        c.fillText(line, w / 2 + 3, y + 3, w - 24);
        c.fillStyle = "#fbefd2";
        c.fillText(line, w / 2, y, w - 24);
      }
      c.font = "italic 17px Georgia";
      c.fillStyle = "#f4c66a";
      c.fillText("Lorna Vail", w / 2, 144);
      c.font = "9px Georgia";
      c.fillStyle = "#b9b2a0";
      c.textAlign = "right";
      c.fillText("COVER BY IRIS MORA", w - 10, h - 8);
      // Forty years of thumbs: rubbed corners, a soft spine, one crease.
      c.globalCompositeOperation = "lighter";
      for (let k = 0; k < 900; k++) {
        const edge = rand(0, 1) < 0.5;
        const x = edge ? rand(0, 9) : rand(0, w),
          y = edge
            ? rand(0, h)
            : rand(0, 1) < 0.5
              ? rand(0, 6)
              : h - rand(0, 6);
        c.fillStyle = `rgba(120,110,95,${rand(0.05, 0.22)})`;
        c.fillRect(x, y, rand(1, 3), rand(1, 3));
      }
      for (const [x, y] of [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ]) {
        const g = c.createRadialGradient(x, y, 1, x, y, 26);
        g.addColorStop(0, "rgba(150,140,120,0.55)");
        g.addColorStop(1, "rgba(150,140,120,0)");
        c.fillStyle = g;
        c.fillRect(x - 26, y - 26, 52, 52);
      }
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(230,220,200,0.35)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(w, 300);
      c.lineTo(w - 70, 372);
      c.stroke();
    },
    false,
    160000,
  );

  // Iris's note: a square of yellow, pencil.
  canvas(
    "duetBookNote",
    200,
    200,
    (c, w, h) => {
      c.fillStyle = "#f2dc64";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#e8cf55";
      c.fillRect(0, 0, w, 34);
      write(c, "Finished it.|Yours if you want it.", 14, 70, {
        who: "iris",
        px: 30,
        width: w - 24,
        color: "#4a4844",
      });
      write(c, "— I. Mora, 2nd fl.", 30, 168, {
        who: "iris",
        px: 24,
        color: "#5a5752",
      });
    },
    false,
    40000,
  );

  // The page edges, a little yellowed and not quite square.
  canvas("duetBookEdge", 512, 48, (c, w, h) => {
    c.fillStyle = "#e9dcb9";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      c.fillStyle = `rgba(150,130,95,${rand(0.08, 0.3)})`;
      c.fillRect(0, y, w, 1);
    }
    c.fillStyle = "rgba(120,95,60,0.25)";
    c.fillRect(0, 0, 40, h);
    c.fillRect(w - 30, 0, 30, h);
  });

  // The pressed leaf.
  canvas("duetPressedMaple", 128, 144, (c, w, h) => {
    c.translate(w / 2, h * 0.58);
    c.fillStyle = "#b8441f";
    c.beginPath();
    const lobes = 5;
    for (let k = 0; k <= 60; k++) {
      const a = -pi / 2 + (k / 60) * 2 * pi;
      const f = (k / 60) * lobes;
      const tip = Math.abs(sin(f * pi));
      const r =
        26 +
        30 * tip ** 3 +
        6 * sin(f * pi * 3) ** 2 -
        (Math.abs(a - pi / 2) < 0.5 ? 18 : 0);
      const x = Math.cos(a) * r,
        y = sin(a) * r;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(240,150,50,0.45)";
    c.beginPath();
    c.arc(-6, -8, 22, 0, 2 * pi);
    c.fill();
    c.strokeStyle = "#7d2a12";
    c.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      const a = -pi / 2 + ((k - 2) * pi) / 4;
      c.beginPath();
      c.moveTo(0, 8);
      c.lineTo(Math.cos(a) * 44, sin(a) * 44);
      c.stroke();
    }
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 8);
    c.lineTo(2, 54);
    c.stroke();
  });

  const pageSetUp = (c, w, h, head, folio, outer) => {
    c.fillStyle = "#efe3c4";
    c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(outer ? w : 0, 0, outer ? 0 : w, 0);
    g.addColorStop(0, "rgba(170,140,90,0)");
    g.addColorStop(0.85, "rgba(170,140,90,0)");
    g.addColorStop(1, "rgba(120,95,60,0.35)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a2621";
    c.font = "11px Georgia";
    c.textAlign = "center";
    c.fillText(head, w / 2, 30);
    c.textAlign = outer ? "right" : "left";
    c.fillText(folio, outer ? w - 26 : 26, 30);
  };
  // Set a paragraph in the type of the house; returns the next baseline.
  const set = (c, text, x, y, width, indent = true) => {
    c.font = "15px Georgia";
    c.textAlign = "left";
    c.fillStyle = "#2a2621";
    const words = text.split(" ");
    let line = indent ? "    " : "";
    for (const word of words) {
      const next = line ? line + (line.trim() ? " " : "") + word : word;
      if (c.measureText(next).width > width && line.trim()) {
        c.fillText(line, x, y);
        y += 19;
        line = word;
      } else line = next;
    }
    if (line) c.fillText(line, x, y);
    return y + 19;
  };

  // Page 142, the left-hand page: its gutter on the right.
  canvas(
    "duetBookP142",
    360,
    584,
    (c, w, h) => {
      pageSetUp(c, w, h, "LORNA VAIL", "142", false);
      let y = 66;
      y = set(
        c,
        "and by then the rain had stopped pretending to be anything else.",
        26,
        y,
        300,
        false,
      );
      y = set(
        c,
        "Nora left the coffee where it was and went to the window. Across the street the brownstones stood shoulder to shoulder like men waiting for a bus that was not coming. A cab had pulled in under the lamp. Nobody got in. Nobody got out.",
        26,
        y,
        300,
      );
      y = set(
        c,
        "She thought of the telephone and decided against it. The telephone had been against her all week.",
        26,
        y,
        300,
      );
      set(c, "Every window on the block was dark but one.", 26, y, 300);
    },
    false,
    210000,
  );

  // Page 143, the marked page. Its gutter on the left; a corner turned down
  // at the top outside by some earlier reader; Iris's pencil in the margin.
  canvas(
    "duetBookP143",
    360,
    584,
    (c, w, h) => {
      pageSetUp(c, w, h, "DEATH TAKES THE A TRAIN", "143", true);
      let y = 66;
      y = set(
        c,
        "The light in the third-floor window went out at ten to twelve, and Nora understood that the woman upstairs had seen him too.",
        34,
        y,
        292,
      );
      y = set(
        c,
        "The driver had folded his paper to the crossword and was doing it in ink, which Nora found more frightening than anything that had happened since Tuesday.",
        34,
        y,
        292,
      );
      const mark = y - 12;
      y = set(
        c,
        "She counted to two hundred. At two hundred the light came on again, and the woman was standing in it in her slip with a white dinner napkin, waving it slowly over her head as if she were bringing in a ship.",
        34,
        y,
        292,
      );
      y = set(
        c,
        "The cab flicked its lights twice and drove away.",
        34,
        y,
        292,
      );
      set(
        c,
        "Nora sat down on the floor and laughed until she cried.",
        34,
        y,
        292,
      );
      // Iris's pencil: a line down the margin and one word.
      c.strokeStyle = "rgba(70,68,66,0.75)";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(w - 22, mark);
      c.quadraticCurveTo(w - 19, mark + 50, w - 22, mark + 92);
      c.stroke();
      c.save();
      c.translate(w - 13, mark + 30);
      c.rotate(pi / 2);
      write(c, "Ma!", 0, 0, { who: "iris", px: 26, color: "#4d4a47" });
      c.restore();
      // The dog-ear: the corner folded over onto this page.
      const s = 44;
      c.fillStyle = "rgba(60,45,25,0.22)";
      c.beginPath();
      c.moveTo(w - s - 4, 0);
      c.lineTo(w, s + 4);
      c.lineTo(w, 0);
      c.fill();
      c.fillStyle = "#e3d4b0";
      c.beginPath();
      c.moveTo(w - s, 0);
      c.lineTo(w, s);
      c.lineTo(w - s, s);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(120,100,70,0.6)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(w - s, 0);
      c.lineTo(w, s);
      c.stroke();
      c.fillStyle = "#cdbf9e";
      c.fillRect(w - s, 0, s, 1);
    },
    false,
    210000,
  );

  // Under the cover: the half-title, and the owner's name.
  canvas(
    "duetBookHalfTitle",
    240,
    390,
    (c, w, h) => {
      c.fillStyle = "#efe3c4";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#2a2621";
      c.font = "bold 20px Georgia";
      c.textAlign = "center";
      c.fillText("DEATH TAKES", w / 2, 150);
      c.fillText("THE A TRAIN", w / 2, 178);
      c.font = hand("iris", 22);
      c.fillStyle = "#57534e";
      c.fillText("Iris Mora", w / 2, 300);
    },
    false,
    50000,
  );
}

// A draft off the river, now and then. Zero most of the time.
function gust(t) {
  const s =
    sin(0.23 * t) + 0.6 * sin(0.61 * t + 1.7) + 0.4 * sin(1.37 * t + 0.4);
  const p = max(0, s - 0.9) / 1.1;
  return p * (0.6 + 0.4 * sin(9.3 * t));
}

export function stoopBook() {
  paintings();
  const state = {
    open: false,
    pending: false,
    at: 0,
    from: 0,
    to: 0,
    found: false,
  };
  let lastTime = -1,
    lastAngle = 0;
  const angle = (time) => {
    if (time === lastTime) return lastAngle;
    if (state.pending) {
      state.pending = false;
      state.from = lastAngle;
      state.to = state.open ? OPEN : 0;
      state.at = time;
    }
    const u = min(1, max(0, (time - state.at) / 1.15));
    const e = u * u * (3 - 2 * u);
    lastTime = time;
    lastAngle = state.from + (state.to - state.from) * e;
    return lastAngle;
  };

  // Hudson Market, No. 46: the shop frame of the west side's middle
  // building. The brass window ledge tops out at 0.833 with the glass at
  // z 0; the stretch between the piers at x -0.15 and 1.41 is clear.
  group(-4, 0, 2, pi / 2, () =>
    group(0.62, 0.833, 0, 0.05, () => {
      // The back cover, the last third of the pages and the spine.
      box(0, CB / 2, ZC, L + 0.0015, CB, W + 0.0008, CARD);
      box(0, CB + PB / 2, ZC, L - 0.002, PB, W - 0.002, PAGE);
      plane(
        0,
        CB + PB / 2,
        ZS + W - 0.0008,
        L - 0.002,
        PB,
        0xffffff,
        "duetBookEdge",
      );
      box(
        0,
        (TOP + CB) / 2,
        ZS + 0.0004,
        L + 0.0015,
        TOP + CB,
        0.0012,
        0x1a2f31,
      );
      // Page 143 and the leaf on it, out past the head of the book.
      plane(
        0,
        H + 0.0002,
        ZC,
        W - 0.006,
        L - 0.006,
        0xffffff,
        "duetBookP143",
        -pi / 2,
        -pi / 2,
      );
      plane(
        L / 2 + 0.002,
        H + 0.0004,
        ZS + 0.032,
        0.046,
        0.052,
        0xffffff,
        "duetPressedMaple",
        -pi / 2 + 0.28,
        -pi / 2,
      );

      // The front two thirds of the pages, with page 142 on the underside.
      animateParts(
        0,
        H,
        ZS,
        (m, time) => {
          const a = angle(time);
          const sway = a > 1 ? 0.05 * gust(time) : 0;
          m.makeRotationX(-(a - sway));
          return false;
        },
        () => {
          box(0, H + PT / 2, ZC, L - 0.002, PT, W - 0.002, PAGE);
          plane(
            0,
            H + PT / 2,
            ZS + W - 0.0008,
            L - 0.002,
            PT,
            0xffffff,
            "duetBookEdge",
          );
          plane(
            0,
            H - 0.0003,
            ZC,
            W - 0.006,
            L - 0.006,
            0xffffff,
            "duetBookP142",
            pi / 2,
            pi / 2,
          );
          plane(
            0,
            TOP + 0.0002,
            ZC,
            W - 0.008,
            L - 0.008,
            0xffffff,
            "duetBookHalfTitle",
            -pi / 2,
            -pi / 2,
          );
        },
        8,
      );

      // The front cover and Iris's note. It turns with the pages, and on
      // its own lifts a little off them when the wind gets under it.
      animateParts(
        0,
        H,
        ZS,
        (m, time) => {
          const a = angle(time);
          const lift =
            a < 0.05 ? 0.13 * gust(time) : a > 1 ? 0.05 * gust(time) : 0;
          m.makeRotationX(-a);
          if (lift) {
            m.multiply(tmp.makeTranslation(0, PT, 0));
            m.multiply(tmp.makeRotationX(-lift));
            m.multiply(tmp.makeTranslation(0, -PT, 0));
          }
          return false;
        },
        () => {
          box(0, TOP + CB / 2, ZC, L + 0.0015, CB, W + 0.0008, CARD);
          plane(
            0,
            TOP + CB + 0.0002,
            ZC,
            W + 0.0006,
            L + 0.0013,
            0xffffff,
            "duetATrainCover",
            -pi / 2,
            -pi / 2,
          );
          plane(
            -0.036,
            TOP + CB + 0.0005,
            ZC + 0.008,
            0.062,
            0.062,
            0xffffff,
            "duetBookNote",
            0.09,
            -pi / 2,
          );
        },
        8,
      );

      touch(
        0,
        TOP + 0.004,
        ZC,
        0.09,
        0.6,
        () => (state.open ? "Close the book" : "Open to the bookmark"),
        (audio) => {
          state.open = !state.open;
          state.pending = true;
          audio?.toy?.("wind");
          if (state.open && !state.found) {
            state.found = true;
            worked.listen?.("egg", {
              id: "free-book",
              name: "Yours if you want it",
              line: "Opened the paperback on Hudson Market’s ledge to Iris’s leaf. Page 143 has a woman waving a napkin from a window, and Iris has written “Ma!” beside it.",
            });
          }
        },
      );
    }),
  );
}
