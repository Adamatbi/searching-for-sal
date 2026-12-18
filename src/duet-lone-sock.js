// One sock on the line behind 50. Somebody on the stair landing at the
// back of 50 strung a short cord from an iron hook in the brick to the
// drainpipe, just under the landing window, and dries a few things there.
// Today it holds one striped wool sock, a hand-lettered card and an empty
// clothespin, waiting:
//
//   HAVE YOU SEEN MY OTHER HALF?
//
// The other half is ten metres away, over the fence, where Tuesday's wind
// put it: draped across a beam on top of Village Coffee's grape arbor in
// the yard of 48, heel up, the leg hanging one side and the toe the other.
// Climb out to the arbor and pick it up and it turns up back on the line
// in the empty peg beside its partner. The two of them spin round once
// together, and the card says thank you.
import * as T from "three";
import { add, line, plane, group, canvas, animateParts, pi } from "./render.js";
import { swing } from "./washline.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";

const { sin, exp, min } = Math;

// 50's yard frame (see agents/claude/lore/yards-plan.md): world x = -4 + z,
// world z = -18 - x. The rear wall's yard face is at z = -11.08, the
// drainpipe (radius 0.082) at x = 4.748, z = -11.229, and the landing sash over the first
// floor is centred at x = 3.444 with its stone sill underside at y = 4.696.
// The cord runs 18 cm below the sill and 21 cm out from the brick.
const lineY = 4.52,
  lineZ = -11.29,
  hookX = 2.95,
  pipeX = 4.69,
  sag = 0.045;
const cordY = (x) => {
  const t = (x - hookX) / (pipeX - hookX);
  return lineY - sag * 4 * t * (1 - t);
};
const pegs = { one: 3.42, card: 3.82, two: 4.22 };

// 48's yard frame: world x = -4 + z, world z = -8 - x. The arbor's cross
// beams (patio.js vineRoof) run along x at y 2.953, 0.153 deep, 0.098
// thick; the beam at z = -13.911 carries no vine. The stray lies across it
// near the fence to 50.
const stray = { x: 3.2, y: 3.03, z: -13.911 };

const wood = 0xd6b88a,
  spring = 0x8b8e91,
  heelToe = 0x2f9e4f,
  cuff = 0xc8262b,
  iron = 0x3b3835,
  cord = 0xe8e1cf;

function paint() {
  // Bold wool stripes round the leg: red, mustard, teal, violet.
  canvas("duetSockStripes", 16, 128, (c, w, h) => {
    const bands = ["#d23a2c", "#f0b400", "#16908c", "#6c3fa3"];
    const n = 12;
    for (let i = 0; i < n; i++) {
      c.fillStyle = bands[i % bands.length];
      c.fillRect(0, (i * h) / n, w, h / n + 1);
    }
    // A little knit texture.
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
  });
  const card = (name, front) =>
    canvas(name, 300, 220, (c, w, h) => {
      c.fillStyle = "#f6f1e4";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(120,100,70,0.35)";
      c.lineWidth = 3;
      c.strokeRect(2, 2, w - 4, h - 4);
      const who = "the sock owner on the landing at 50";
      if (front) {
        write(c, "HAVE YOU SEEN", w / 2, 52, {
          who,
          px: 34,
          tool: "felt",
          color: "#1e2a5a",
          align: "center",
        });
        write(c, "MY OTHER HALF?", w / 2, 98, {
          who,
          px: 34,
          tool: "felt",
          color: "#1e2a5a",
          align: "center",
        });
        // A small striped sock and a question mark.
        c.save();
        c.translate(118, 126);
        const bands = ["#d23a2c", "#f0b400", "#16908c", "#6c3fa3"];
        for (let i = 0; i < 5; i++) {
          c.fillStyle = bands[i % 4];
          c.fillRect(0, i * 11, 26, 11);
        }
        c.fillStyle = "#2f9e4f";
        c.beginPath();
        c.ellipse(20, 62, 18, 12, 0.3, 0, 2 * pi);
        c.fill();
        c.restore();
        write(c, "?", 190, 172, {
          who,
          px: 60,
          tool: "felt",
          color: "#d23a2c",
          align: "center",
        });
      } else {
        write(c, "REUNITED!", w / 2, 64, {
          who,
          px: 44,
          tool: "felt",
          color: "#1e7a3a",
          align: "center",
        });
        write(c, "thank you, whoever", w / 2, 118, {
          who,
          px: 26,
          tool: "felt",
          color: "#1e2a5a",
          align: "center",
        });
        write(c, "you are", w / 2, 150, {
          who,
          px: 26,
          tool: "felt",
          color: "#1e2a5a",
          align: "center",
        });
        // A heart.
        c.fillStyle = "#d23a2c";
        c.beginPath();
        const x = w / 2,
          y = 176;
        c.moveTo(x, y + 22);
        c.bezierCurveTo(x - 34, y, x - 14, y - 20, x, y - 4);
        c.bezierCurveTo(x + 14, y - 20, x + 34, y, x, y + 22);
        c.fill();
      }
    });
  card("duetSockCard", true);
  card("duetSockThanks", false);
}

// A wooden clothespin astride the cord, its jaws pointing down.
function peg() {
  for (const s of [-1, 1])
    add("box", 0, -0.012, s * 0.0068, 0.012, 0.078, 0.0105, wood);
  add("pole", 0, -0.002, 0, 0.012, 0.024, 0.012, spring, "white", pi / 2);
}

// A hanging sock in the frame of its peg: cuff up, foot kicked out to +x.
function hangingSock() {
  add("pole", 0, -0.045, 0, 0.104, 0.05, 0.066, cuff);
  add("pole", 0, -0.205, 0, 0.096, 0.27, 0.06, 0xffffff, "duetSockStripes");
  add("ball", 0.006, -0.338, 0, 0.104, 0.1, 0.066, heelToe);
  line(
    0.02,
    -0.345,
    0,
    0.19,
    -0.44,
    0,
    0.044,
    0xffffff,
    "pole",
    "duetSockStripes",
  );
  add("ball", 0.205, -0.448, 0, 0.098, 0.088, 0.064, heelToe);
}

// The same sock lying over a beam: heel on top, leg down the -z side,
// foot down the +z side.
function drapedSock() {
  add("ball", 0, 0.032, 0, 0.1, 0.064, 0.13, heelToe);
  add(
    "pole",
    0,
    -0.1,
    -0.082,
    0.096,
    0.24,
    0.056,
    0xffffff,
    "duetSockStripes",
    0.12,
  );
  add("pole", 0, -0.235, -0.098, 0.104, 0.05, 0.062, cuff, "white", 0.12);
  add(
    "pole",
    0,
    -0.04,
    0.08,
    0.09,
    0.14,
    0.054,
    0xffffff,
    "duetSockStripes",
    -0.1,
  );
  add("ball", 0, -0.12, 0.088, 0.094, 0.086, 0.06, heelToe);
}

export function loneSock() {
  paint();
  const state = { reunited: false, at: -1e9, hidden: false };
  const q = new T.Quaternion(),
    qa = new T.Quaternion(),
    ax = new T.Vector3(1, 0, 0),
    ay = new T.Vector3(0, 1, 0),
    zero = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4),
    grown = new T.Vector3();
  // Seconds since the pair was reunited, and the joyful spin they do.
  const since = (time) => (state.reunited ? time - state.at : -1);
  const twirl = (time) => {
    const d = since(time);
    if (d < 0 || d > 3) return 0;
    // One full turn, easing in and out, then a little wobble.
    const k = min(1, d / 2.2);
    return 2 * pi * (k * k * (3 - 2 * k)) + 0.25 * exp(-3 * d) * sin(9 * d);
  };
  const sway = (m, time, phase, weight) => {
    const t = time - phase;
    const phi = weight * (1.1 * swing(t)) + 0.04 * sin(0.9 * t + phase);
    const psi =
      0.35 * sin(0.23 * t + phase) +
      0.18 * sin(0.61 * t + 2 * phase) +
      twirl(time);
    q.setFromAxisAngle(ax, phi).multiply(qa.setFromAxisAngle(ay, psi));
    return q;
  };

  let second = null,
    front = null,
    back = null,
    strayParts = null;

  group(-4, 0, -18, pi / 2, () => {
    // The hook in the brick and the cord to the drainpipe.
    add("box", hookX, lineY + 0.01, -11.17, 0.02, 0.02, 0.2, iron);
    add("ball", hookX, lineY + 0.004, lineZ, 0.03, 0.03, 0.03, iron);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = hookX + ((pipeX - hookX) * i) / n,
        b = hookX + ((pipeX - hookX) * (i + 1)) / n;
      line(a, cordY(a), lineZ, b, cordY(b), lineZ, 0.0035, cord);
    }
    // Two turns round the pipe.
    for (const dy of [0.006, -0.006])
      add("pole", 4.748, lineY + dy, -11.229, 0.172, 0.007, 0.172, cord);

    // The first sock, swinging on its peg.
    group(pegs.one, cordY(pegs.one), lineZ, 0, () => {
      peg();
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          m.compose(zero, sway(m, time, 0, 1), one);
          return false;
        },
        hangingSock,
        24,
      );
    });

    // The card, and the thank-you card a hair behind it.
    group(pegs.card, cordY(pegs.card), lineZ, 0, () => {
      peg();
      const cardPose = (which) => (m, time) => {
        const t = time - 0.7;
        q.setFromAxisAngle(ax, 0.8 * swing(t));
        const show = which === "front" ? !state.reunited : state.reunited;
        m.compose(zero, q, show ? one : tiny);
        return false;
      };
      front = animateParts(
        0,
        0,
        0,
        cardPose("front"),
        () =>
          plane(0, -0.062, -0.004, 0.15, 0.11, 0xffffff, "duetSockCard", pi),
        24,
      );
      back = animateParts(
        0,
        0,
        0,
        cardPose("back"),
        () =>
          plane(0, -0.062, -0.002, 0.15, 0.11, 0xffffff, "duetSockThanks", pi),
        24,
      );
    });

    // The empty peg, and the place the stray comes back to.
    group(pegs.two, cordY(pegs.two), lineZ, 0, () => {
      peg();
      second = animateParts(
        0,
        0,
        0,
        (m, time) => {
          const d = since(time);
          if (d < 0) {
            m.compose(zero, q.identity(), tiny);
            return true;
          }
          // Pops in with a little overshoot, then swings with its partner.
          const g =
            d > 0.9 ? 1 : 1 + 0.25 * sin(3.4 * d) * exp(-2 * d) - exp(-9 * d);
          grown.set(g, g, g);
          m.compose(zero, sway(m, time, 0.15, 1), grown.clampScalar(1e-4, 2));
          return false;
        },
        hangingSock,
        1e4,
      );
    });
  });

  group(-4, 0, -8, pi / 2, () => {
    group(stray.x, stray.y, stray.z, 0, () => {
      strayParts = animateParts(
        0,
        0,
        0,
        (m, time) => {
          if (state.reunited) {
            m.compose(zero, q.identity(), tiny);
            return true;
          }
          q.setFromAxisAngle(ax, 0.06 * swing(time + 2.1));
          m.compose(zero, q, one);
          return false;
        },
        drapedSock,
        26,
      );
      touch(
        0,
        0,
        0,
        0.3,
        2.6,
        "Pick up the stray sock",
        (audio) => {
          if (state.reunited) return;
          state.reunited = true;
          // The poses read the scene clock: the next pose stamps the moment.
          state.at = null;
          second.asleep = false;
          strayParts.asleep = false;
          front.asleep = false;
          back.asleep = false;
          audio?.toy?.(
            "comb",
            [
              [72, 0.25],
              [76, 0.25],
              [79, 0.25],
              [84, 0.6],
              [88, 0.4],
            ],
            0.32,
          );
          worked.listen?.("egg", {
            id: "lone-sock",
            name: "My other half",
            line: "Found the striped sock that blew onto the grape arbor at 48 and sent it back to its partner on the line behind 50.",
          });
        },
        () => !state.reunited,
      );
    });
  });

  // The poses take the scene clock. The first pose after the touch stamps
  // the moment of reunion on that clock.
  const stamp = (fn) => (m, time) => {
    if (state.reunited && state.at === null) state.at = time;
    return fn(m, time);
  };
  for (const part of [second, strayParts, front, back])
    if (part) part.pose = stamp(part.pose);

  // For checking renders: __duetSock.reunite()
  if (typeof window !== "undefined")
    window.__duetSock = {
      reunite() {
        if (state.reunited) return;
        state.reunited = true;
        state.at = null;
        for (const part of [second, strayParts, front, back])
          part.asleep = false;
      },
      state: () => ({ ...state }),
    };
}
