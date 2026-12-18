// The broken buzzer at 50. The 3F button on The Perry's call panel has
// been dead since the autumn, and Gia and Gita would rather not miss a
// Sunday club member standing on the step with a pocket set. So one of
// them taped an index card to the door post under the panel: BUZZER
// BROKEN, throw a pebble at the 3rd floor window (gently!!), with an arrow
// up to it. Under it hangs a sweet tin of smooth beach pebbles, taped to
// the post. Somebody (Manny, by the initial) has since added a torn slip
// of his own: "or just call! it's 2026". Taped inside the third-floor
// window is the club's diagram, so you can tell which window is meant.
// Take a pebble and lob it up. It ticks the glass and drops back to the
// sidewalk; a lamp comes on, someone stands up and waves, and goes again.
import * as T from "three";
import {
  add,
  plane,
  pole,
  line,
  group,
  canvas,
  animateParts,
  point,
  eye,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, max, min } = Math;

// Building 50 (The Perry, id 6) sits on the left of the street, third in
// line: its frame is group(-4, 0, -18, pi / 2), local +z out to the street.
// The lobby's edge post stands at local x -3.48 with its face at z 0.17,
// under the call panel; Gia and Gita's front window is the second from the
// left on the third floor (floor base 7.25), local x -1.82, glass at z 0.
const post = { x: -3.48, z: 0.1715 };
const win = { x: -1.82, sill: 7.25 + 0.441, rail: 7.25 + 1.48 };

const ink = "#1b1d22",
  biro = "#2b3f8f";

function card(c) {
  const W = 400,
    H = 296;
  c.fillStyle = "#f5f0e2";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(110,150,200,0.5)";
  c.lineWidth = 1.5;
  for (let y = 74; y < H; y += 27) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  c.strokeStyle = "rgba(205,80,80,0.6)";
  c.beginPath();
  c.moveTo(0, 60);
  c.lineTo(W, 60);
  c.stroke();
  c.fillStyle = ink;
  c.textBaseline = "alphabetic";
  c.font = hand("gia", 48, "felt");
  c.fillText("BUZZER BROKEN", 20, 50);
  c.font = hand("gia", 31, "felt");
  c.fillText("Throw a pebble at the", 22, 112);
  c.font = hand("gia", 36, "felt");
  c.fillText("3rd floor window", 22, 160);
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.beginPath();
  c.moveTo(24, 168);
  c.quadraticCurveTo(140, 174, 262, 166);
  c.stroke();
  c.fillStyle = "#b2322c";
  c.font = hand("gia", 34, "felt");
  c.fillText("(gently!!)", 60, 214);
  c.fillStyle = ink;
  c.font = hand("gia", 25, "felt");
  c.fillText("thank you! G & G", 130, 268);
  // The arrow, up and to the right, where the window is from the step.
  c.lineWidth = 5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(318, 228);
  c.quadraticCurveTo(312, 150, 372, 96);
  c.stroke();
  c.beginPath();
  c.moveTo(342, 98);
  c.lineTo(374, 94);
  c.lineTo(368, 126);
  c.stroke();
}

function slip(c) {
  const W = 300,
    H = 124;
  c.fillStyle = "#f3eccd";
  c.beginPath();
  c.moveTo(0, 14);
  const v = variation(5021);
  for (let x = 0; x <= W; x += 12) c.lineTo(x, 8 + v(-6, 7));
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.closePath();
  c.fill();
  c.fillStyle = biro;
  c.font = hand("manny ortiz", 38, "pen");
  c.fillText("or just call!", 18, 62);
  c.font = hand("manny ortiz", 31, "pen");
  c.fillText("it's 2026  \u2014 M.", 34, 106);
}

function label(c) {
  c.fillStyle = "#ddcd9e";
  c.fillRect(0, 0, 160, 56);
  c.fillStyle = ink;
  c.font = hand("gia", 34, "felt");
  c.textAlign = "center";
  c.fillText("PEBBLES", 80, 42);
}

function diagram(c) {
  const W = 300,
    H = 360;
  c.fillStyle = "#f4f1ea";
  c.fillRect(0, 0, W, H);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.font = hand("gita", 40, "felt");
  c.fillText("SUNDAY CLUB", W / 2, 54);
  const s = 26,
    x0 = 46,
    y0 = 78;
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      c.fillStyle = (r + f) % 2 ? "#7c6a58" : "#efe6d4";
      c.fillRect(x0 + f * s, y0 + r * s, s, s);
    }
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.strokeRect(x0, y0, 8 * s, 8 * s);
  // A position from last week, still unsolved: pieces as round stones.
  const pieces = [
    [0, 6, 1],
    [1, 5, 1],
    [2, 6, 1],
    [3, 3, 0],
    [4, 4, 1],
    [5, 1, 0],
    [6, 6, 0],
    [6, 2, 0],
    [1, 2, 0],
    [7, 4, 1],
  ];
  for (const [r, f, white] of pieces) {
    c.beginPath();
    c.arc(x0 + (f + 0.5) * s, y0 + (r + 0.5) * s, 9, 0, 2 * pi);
    c.fillStyle = white ? "#fbf8f0" : "#1b1a18";
    c.fill();
    c.lineWidth = 2;
    c.stroke();
  }
  c.fillStyle = ink;
  c.font = hand("gita", 30, "felt");
  c.fillText("white to move", W / 2, 324);
  c.font = hand("gita", 24, "felt");
  c.fillText("10 am, all welcome", W / 2, 352);
}

function lamp(c) {
  const g = c.createRadialGradient(64, 76, 4, 64, 70, 92);
  g.addColorStop(0, "#ffe3a8");
  g.addColorStop(0.35, "#f4b866");
  g.addColorStop(0.75, "#8a5128");
  g.addColorStop(1, "#38241a");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
}

export function buzzerNote() {
  canvas("duetBuzzerCard", 400, 296, card, false, 120000);
  canvas("duetBuzzerSlip", 300, 124, slip, false, 40000);
  canvas("duetBuzzerTin", 160, 56, label, false, 9000);
  canvas("duetBuzzerClub", 300, 360, diagram, false, 60000);
  canvas("duetBuzzerLamp", 128, 128, lamp, false, 16384);

  const state = { throw: null, audio: null, tell: null, found: false };
  const tiny = new T.Vector3(1e-4, 1e-4, 1e-4),
    one = new T.Vector3(1, 1, 1),
    zero = new T.Vector3(),
    q = new T.Quaternion(),
    zAxis = new T.Vector3(0, 0, 1),
    xAxis = new T.Vector3(1, 0, 0);
  const flight = 1.1,
    lightOn = flight + 1.3,
    rise = flight + 1.9,
    wave = flight + 2.5,
    lower = flight + 5.8,
    lightOff = flight + 7.2,
    done = flight + 8;
  // Seconds since the pebble left the hand, or null between throws.
  const since = (time) => {
    const th = state.throw;
    if (!th) return null;
    if (th.t0 === null) th.t0 = time;
    return time - th.t0;
  };
  const ease = (a) => {
    const k = min(1, max(0, a));
    return k * k * (3 - 2 * k);
  };
  // How far up the sill the figure has come, 0 hidden to 1 standing.
  const standing = (u) =>
    ease((u - rise) / 0.6) * (1 - ease((u - lower) / 0.6));

  group(-4, 0, -18, pi / 2, () => {
    // Street to building frame, for the throwing hand.
    const o = point(0, 0, 0),
      ex = point(1, 0, 0).sub(o),
      ez = point(0, 0, 1).sub(o);
    const toLocal = (w) => {
      const d = w.clone().sub(o);
      return new T.Vector3(d.dot(ex), d.y, d.dot(ez));
    };

    // The card, taped flat to the post under the panel.
    plane(post.x, 1.176, post.z, 0.1, 0.074, 0xffffff, "duetBuzzerCard");
    for (const s of [-1, 1])
      plane(
        post.x + s * 0.046,
        1.211,
        post.z + 0.0008,
        0.03,
        0.011,
        0xe2d6ad,
        "white",
        0,
        0,
        -s * 0.55,
      );
    // Manny's slip, a little crooked, with one strip of tape.
    plane(
      post.x - 0.004,
      1.104,
      post.z + 0.0004,
      0.075,
      0.031,
      0xffffff,
      "duetBuzzerSlip",
      0,
      0,
      0.06,
    );
    plane(
      post.x + 0.028,
      1.12,
      post.z + 0.0011,
      0.024,
      0.009,
      0xe2d6ad,
      "white",
      0,
      0,
      0.4,
    );

    // The sweet tin of pebbles, taped to the post by a strip round its
    // waist and two tabs.
    const tin = { y: 0.95, z: post.z + 0.036, r: 0.034, h: 0.074 };
    pole(post.x, tin.y, tin.z, tin.r, tin.h, 0x8e9a94, "white", "metal");
    pole(
      post.x,
      tin.y + tin.h / 2,
      tin.z,
      tin.r + 0.002,
      0.004,
      0xb4b9b2,
      "white",
      "metal",
    );
    pole(post.x, tin.y - 0.005, tin.z, tin.r + 0.0012, 0.022, 0xddcd9e);
    plane(
      post.x,
      tin.y - 0.005,
      tin.z + tin.r + 0.0016,
      0.045,
      0.0158,
      0xffffff,
      "duetBuzzerTin",
    );
    for (const s of [-1, 1])
      plane(
        post.x + s * 0.043,
        tin.y - 0.005,
        post.z + 0.0008,
        0.022,
        0.02,
        0xddcd9e,
      );
    const v = variation(7310);
    for (let k = 0; k < 7; k++) {
      const a = v(0, 2 * pi),
        rr = v(0, 0.022);
      add(
        "pebble",
        post.x + rr * Math.cos(a),
        tin.y + tin.h / 2 - 0.004 + v(0, 0.006),
        tin.z + rr * sin(a) * 0.8,
        v(0.016, 0.022),
        v(0.011, 0.015),
        v(0.014, 0.019),
        [0x9a948a, 0xb7b0a3, 0x7f7c76, 0xc6c0b4][k % 4],
        "white",
        v(0, pi),
        v(0, pi),
        0,
      );
    }

    // Up at the window: the club's diagram taped inside the lower pane.
    plane(
      win.x - 0.37,
      win.sill + 0.5,
      -0.012,
      0.24,
      0.288,
      0xffffff,
      "duetBuzzerClub",
      0,
      0,
      0.02,
    );

    // The lamp that comes on in the room.
    const glow = animateParts(
      win.x,
      win.sill + 1.0,
      -0.12,
      (m, time) => {
        const u = since(time);
        const on =
          u !== null &&
          u > lightOn &&
          u < lightOff &&
          !(u > lightOn + 0.07 && u < lightOn + 0.13);
        m.compose(zero, q.identity(), on ? one : tiny);
        return u === null;
      },
      () =>
        plane(
          win.x,
          win.sill + 1.0,
          -0.12,
          1.18,
          2.0,
          0xffffff,
          "duetBuzzerLamp",
          0,
          0,
          0,
          "glow",
        ),
      400,
    );

    // Whoever is nearest the window: head and shoulders against the lamp.
    const shoulder = { x: win.x + 0.08, y: win.sill + 0.62, z: -0.075 };
    const dark = 0x1a1511;
    const figure = animateParts(
      shoulder.x,
      shoulder.y,
      shoulder.z,
      (m, time) => {
        const u = since(time);
        const s = u === null ? 0 : standing(u);
        m.compose(
          zero.set(0, -1.05 * (1 - s), 0),
          q.setFromAxisAngle(zAxis, 0.04 * sin(1.3 * (u ?? 0))),
          s > 0.001 ? one : tiny,
        );
        zero.set(0, 0, 0);
        return u === null;
      },
      () => {
        add(
          "ball",
          shoulder.x - 0.02,
          shoulder.y + 0.24,
          shoulder.z,
          0.19,
          0.235,
          0.12,
          dark,
        );
        line(
          shoulder.x - 0.02,
          shoulder.y + 0.04,
          shoulder.z,
          shoulder.x - 0.02,
          shoulder.y + 0.14,
          shoulder.z,
          0.045,
          dark,
        );
        add(
          "ball",
          shoulder.x - 0.04,
          shoulder.y - 0.02,
          shoulder.z,
          0.5,
          0.2,
          0.1,
          dark,
        );
        add(
          "box",
          shoulder.x - 0.04,
          shoulder.y - 0.46,
          shoulder.z,
          0.44,
          0.88,
          0.09,
          dark,
        );
      },
      400,
    );
    // The waving arm, from the right shoulder.
    const sh = { x: shoulder.x + 0.17, y: shoulder.y - 0.02 };
    const arm = animateParts(
      sh.x,
      sh.y,
      shoulder.z,
      (m, time) => {
        const u = since(time);
        const s = u === null ? 0 : standing(u);
        const raised =
          u === null
            ? 0
            : ease((u - wave + 0.4) / 0.4) *
              (1 - ease((u - lower + 0.3) / 0.3));
        const a = -1.6 * (1 - raised) + raised * 0.42 * sin(8.5 * (u - wave));
        m.compose(
          zero.set(0, -1.05 * (1 - s), 0),
          q.setFromAxisAngle(zAxis, a),
          s > 0.001 ? one : tiny,
        );
        zero.set(0, 0, 0);
        return u === null;
      },
      () => {
        line(
          sh.x,
          sh.y,
          shoulder.z,
          sh.x + 0.1,
          sh.y + 0.19,
          shoulder.z,
          0.035,
          dark,
        );
        line(
          sh.x + 0.1,
          sh.y + 0.19,
          shoulder.z,
          sh.x + 0.13,
          sh.y + 0.36,
          shoulder.z,
          0.03,
          dark,
        );
        add(
          "ball",
          sh.x + 0.135,
          sh.y + 0.4,
          shoulder.z,
          0.07,
          0.09,
          0.04,
          dark,
        );
      },
      400,
    );

    // The pebble: up from the hand to the lower pane, a tick on the glass,
    // and back down to the sidewalk with a hop.
    const aim = new T.Vector3(win.x + 0.22, win.sill + 0.58, 0.02);
    const ground = 0.012;
    const p = new T.Vector3();
    const pebble = animateParts(
      0,
      0,
      0,
      (m, time) => {
        const u = since(time);
        const th = state.throw;
        if (u === null) {
          m.compose(zero, q.identity(), tiny);
          return true;
        }
        if (u < flight) {
          const k = u / flight;
          p.lerpVectors(th.from, aim, k);
          p.y += 1.1 * 4 * k * (1 - k);
        } else {
          if (!th.ticked) {
            th.ticked = true;
            state.audio?.toy?.(
              "marble",
              [
                [100, 0.25],
                [95, 0],
              ],
              0.35,
            );
          }
          const d = u - flight,
            fall = Math.sqrt((2 * (aim.y - ground)) / 9.8);
          p.copy(aim);
          p.z += 0.5 * min(d, fall + 0.35);
          if (d < fall) p.y -= 4.9 * d * d;
          else {
            const e = d - fall;
            p.y = ground + max(0, 0.8 * e - 4.9 * e * e);
          }
        }
        if (u > done) {
          state.throw = null;
          m.compose(zero, q.identity(), tiny);
          return true;
        }
        if (!th.told && u > wave + 0.2) {
          th.told = true;
          state.tell?.("\u201cGently, I said! Coming down.\u201d", 3600);
        }
        m.compose(p, q.setFromAxisAngle(xAxis, 7 * u), one);
        return false;
      },
      () => add("pebble", 0, 0, 0, 0.022, 0.017, 0.02, 0x9a948a),
      400,
    );

    touch(
      post.x,
      tin.y,
      tin.z,
      0.09,
      2.2,
      "Throw a pebble at the window",
      (audio, tell) => {
        state.audio = audio;
        state.tell = tell;
        const from = eye.position.clone();
        from.y -= 0.25;
        state.throw = {
          from: toLocal(from),
          t0: null,
          ticked: false,
          told: false,
        };
        for (const part of [pebble, glow, figure, arm]) part.asleep = false;
        audio?.toy?.("wind", [], 0.4);
        if (!state.found) {
          state.found = true;
          worked.listen?.("egg", {
            id: "buzzer-note",
            name: "Gently!!",
            line: "The 3F buzzer at 50 is broken, so you threw a pebble at Gia and Gita's window, and someone waved down.",
          });
        }
      },
      () => !state.throw,
    );
  });
}
