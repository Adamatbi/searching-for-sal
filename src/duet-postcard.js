// A postcard caught in the letter slot of the Night Owl's door. The
// narrow leaf is propped open against the jamb all day, and this morning's
// card went in top first, stuck on the brass flap and stayed: the bottom
// of the picture (a harbour, painted boats, the quay) sticks out over the
// sidewalk and lifts in the draught along the doorway. Push it through and
// it slides into the door, the flap claps shut, and the card drops out of
// the inside of the leaf onto the 1933 mosaic step, message side up. It is
// for Eddie, who plays bass with the Park Row Trio downstairs (June's
// story), from the lady who once fed his bass pretzels. You can pick it up
// and post it back.
import * as T from "three";
import { add, plane, group, canvas, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write, hand } from "./handwriting.js";
import { brass } from "./block.js";

const { sin, cos, min, max, PI } = Math;

// The Night Owl is 49 Hudson, right side, i = 1 (block.js frames each
// building with group(15.35, 0, 2 - 10i, -pi/2)). Its glazed leaf stands
// propped at group(door + 0.749 s, 0, 0.423 - setBack, s pi/2) with door
// 0.08, s = -1 and setBack 0.134 (shopfronts.js entrance()). The lock rail
// is at 0.918, 0.112 high and 0.073 thick. In the leaf's own frame +z is
// the street face when the door shuts (here facing world -z, the open
// sidewalk) and -z the inside face (world +z, across the doorway).
const shop = { x: 15.35, z: -8, yaw: -pi / 2 };
const leaf = { x: 0.08 - 0.749, z: 0.423 - 0.134, yaw: -pi / 2 };
const slotY = 0.918;
const face = 0.0365;
// Picture postcard, 14.8 by 10.5 centimetres.
const W = 0.148,
  D = 0.105;
// The card rides low in the opening, under the flap's hinge.
const low = -0.011;
// On the step: 0.918 below the slot, a few centimetres out over the mosaic.
const step = new T.Vector3(-0.1, -0.9105, -0.205);
const stepYaw = pi / 2 + 0.12;

function lcg(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function paintings() {
  // The picture side: Porto Avelline from the harbour, in a painter's
  // flat, bright colours, under a wide white border.
  canvas(
    "duetPostcardFront",
    640,
    454,
    (c, w, h) => {
      const r = lcg(4417);
      const b = 18;
      c.fillStyle = "#f4efe2";
      c.fillRect(0, 0, w, h);
      c.save();
      c.beginPath();
      c.rect(b, b, w - 2 * b, h - 2 * b - 34);
      c.clip();
      const H = h - 34 - b;
      // Sky, warm at the horizon.
      const sky = c.createLinearGradient(0, b, 0, H * 0.42);
      sky.addColorStop(0, "#6fa9d6");
      sky.addColorStop(1, "#f3d9a4");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, H);
      // A few painted clouds.
      c.fillStyle = "rgba(255,250,240,0.8)";
      for (let k = 0; k < 5; k++) {
        const x = 60 + k * 125 + r() * 30,
          y = 45 + r() * 40;
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.ellipse(x + j * 18, y - (j % 2) * 7, 26, 11, 0, 0, 2 * PI);
          c.fill();
        }
      }
      // The headland, and the lighthouse on its end.
      c.fillStyle = "#7d8f5a";
      c.beginPath();
      c.moveTo(0, H * 0.44);
      c.bezierCurveTo(120, H * 0.18, 300, H * 0.2, 420, H * 0.34);
      c.bezierCurveTo(500, H * 0.42, 560, H * 0.4, w, H * 0.43);
      c.lineTo(w, H * 0.62);
      c.lineTo(0, H * 0.62);
      c.fill();
      c.fillStyle = "#f7f3ea";
      c.fillRect(548, H * 0.2, 16, H * 0.2);
      c.fillStyle = "#c4433a";
      for (let k = 0; k < 3; k++) c.fillRect(548, H * 0.22 + k * 22, 16, 8);
      c.fillStyle = "#2f3a3d";
      c.fillRect(545, H * 0.18, 22, 8);
      c.fillStyle = "#ffe58a";
      c.fillRect(550, H * 0.155, 12, 10);
      // The town climbing the hill: stacked pastel houses with tiled roofs.
      const walls = [
        "#f0c27b",
        "#e98f6f",
        "#f6e7c8",
        "#9fc7c1",
        "#f2a7a0",
        "#e7d06a",
        "#b9d4e8",
        "#fff3e0",
      ];
      for (let row = 0; row < 5; row++) {
        const base = H * (0.62 - row * 0.065),
          span = 520 - row * 70;
        let x = 20 + row * 30;
        while (x < 20 + row * 30 + span) {
          const hw = 26 + r() * 30,
            hh = 30 + r() * 22;
          c.fillStyle = walls[(r() * walls.length) | 0];
          c.fillRect(x, base - hh, hw, hh);
          c.fillStyle = r() < 0.7 ? "#b4513a" : "#8e3f30";
          c.beginPath();
          c.moveTo(x - 3, base - hh);
          c.lineTo(x + hw / 2, base - hh - 10 - r() * 6);
          c.lineTo(x + hw + 3, base - hh);
          c.fill();
          c.fillStyle = "#3c4a5a";
          for (let k = 0; k < 2; k++)
            if (r() < 0.8)
              c.fillRect(
                x + 5 + k * (hw / 2),
                (base - hh + 9 + r() * 6) | 0,
                5,
                8,
              );
          x += hw + 2;
        }
      }
      // A bell tower in the middle of it.
      c.fillStyle = "#f7efe0";
      c.fillRect(236, H * 0.25, 22, H * 0.18);
      c.fillStyle = "#b4513a";
      c.beginPath();
      c.moveTo(232, H * 0.25);
      c.lineTo(247, H * 0.19);
      c.lineTo(262, H * 0.25);
      c.fill();
      c.fillStyle = "#4b3b33";
      c.fillRect(243, H * 0.28, 8, 12);
      // The harbour.
      const sea = c.createLinearGradient(0, H * 0.62, 0, H);
      sea.addColorStop(0, "#2d7fa6");
      sea.addColorStop(1, "#14506f");
      c.fillStyle = sea;
      c.fillRect(0, H * 0.62, w, H);
      // Brush ticks of light on the water.
      for (let k = 0; k < 260; k++) {
        c.fillStyle =
          r() < 0.5 ? "rgba(255,255,255,0.35)" : "rgba(255,226,160,0.3)";
        c.fillRect(r() * w, H * 0.64 + r() * H * 0.36, 6 + r() * 14, 2);
      }
      // The quay along the bottom, with its bollards and a coil of rope.
      c.fillStyle = "#cdb48d";
      c.fillRect(0, H - 34, w, 40);
      c.fillStyle = "#9d8463";
      c.fillRect(0, H - 34, w, 4);
      for (const x of [70, 250, 470]) {
        c.fillStyle = "#3b3632";
        c.fillRect(x, H - 50, 12, 18);
        c.beginPath();
        c.ellipse(x + 6, H - 50, 9, 4, 0, 0, 2 * PI);
        c.fill();
      }
      c.strokeStyle = "#8a6a3a";
      c.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.ellipse(340, H - 18, 14 - k * 4, 6 - k * 1.5, 0, 0, 2 * PI);
        c.stroke();
      }
      // Painted fishing boats, each its own colours, with reflections.
      const hulls = [
        ["#d8423a", "#f5f0e0", 120, 0.73],
        ["#2a6fb5", "#f2d05a", 300, 0.79],
        ["#f3efe4", "#2a8a6a", 430, 0.71],
        ["#e8b440", "#c4433a", 545, 0.83],
      ];
      for (const [hull, band, x, at] of hulls) {
        const y = H * at;
        c.fillStyle = "rgba(0,0,0,0.18)";
        c.fillRect(x - 38, y + 10, 78, 10);
        c.fillStyle = hull;
        c.beginPath();
        c.moveTo(x - 44, y - 12);
        c.quadraticCurveTo(x, y + 18, x + 44, y - 14);
        c.lineTo(x + 34, y);
        c.lineTo(x - 36, y);
        c.fill();
        c.fillStyle = band;
        c.fillRect(x - 40, y - 12, 80, 4);
        c.fillStyle = "#f7f3ea";
        c.fillRect(x - 8, y - 30, 18, 18);
        c.strokeStyle = "#4a3a2c";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x + 22, y - 12);
        c.lineTo(x + 22, y - 52);
        c.stroke();
      }
      // Two gulls.
      c.strokeStyle = "#2a2a2a";
      c.lineWidth = 2;
      for (const [x, y] of [
        [180, 70],
        [214, 92],
      ]) {
        c.beginPath();
        c.moveTo(x - 9, y);
        c.quadraticCurveTo(x - 4, y - 6, x, y);
        c.quadraticCurveTo(x + 4, y - 6, x + 9, y);
        c.stroke();
      }
      c.restore();
      // The printed caption in the bottom border.
      c.fillStyle = "#2f5d7a";
      c.font = "italic 26px Georgia";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("Greetings from Porto Avelline", w / 2, h - 27);
    },
    false,
    290000,
  );

  // The other side: the message on the left in Winnie's hand, the address
  // on the right, an invented island stamp and the harbour post office's
  // cancellation over it.
  canvas(
    "duetPostcardBack",
    640,
    454,
    (c, w, h) => {
      const r = lcg(9013);
      c.fillStyle = "#f6f1e3";
      c.fillRect(0, 0, w, h);
      // A little grey from the sorting machines along one edge.
      c.fillStyle = "rgba(90,80,70,0.08)";
      c.fillRect(0, h - 22, w, 22);
      c.fillStyle = "#7b6f5f";
      c.font = "13px Georgia";
      c.fillText("POSTCARD  ·  CARTOLINA POSTALE", 22, 26);
      c.fillText(
        "Porto Avelline, the harbour at evening. Painting by A. Ferri.",
        22,
        h - 12,
      );
      c.strokeStyle = "#a69b88";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(330, 48);
      c.lineTo(330, h - 40);
      c.stroke();
      // The stamp: a lighthouse and a leaping fish, ISOLE AZZURRE 0,95.
      const sx = 512,
        sy = 30;
      c.fillStyle = "#fbf8ef";
      c.fillRect(sx - 4, sy - 4, 104, 124);
      c.fillStyle = "#e1eef2";
      c.fillRect(sx + 4, sy + 4, 88, 108);
      c.fillStyle = "#2d7fa6";
      c.fillRect(sx + 4, sy + 70, 88, 42);
      c.fillStyle = "#f7f3ea";
      c.fillRect(sx + 62, sy + 26, 10, 46);
      c.fillStyle = "#c4433a";
      c.fillRect(sx + 62, sy + 34, 10, 6);
      c.fillRect(sx + 62, sy + 50, 10, 6);
      c.fillStyle = "#e8b440";
      c.beginPath();
      c.ellipse(sx + 32, sy + 64, 16, 7, -0.6, 0, 2 * PI);
      c.fill();
      c.beginPath();
      c.moveTo(sx + 42, sy + 56);
      c.lineTo(sx + 52, sy + 46);
      c.lineTo(sx + 50, sy + 60);
      c.fill();
      c.fillStyle = "#1f3c52";
      c.font = "bold 11px Arial";
      c.fillText("ISOLE AZZURRE", sx + 7, sy + 17);
      c.font = "bold 16px Arial";
      c.fillText("0,95", sx + 10, sy + 104);
      // Perforations.
      c.fillStyle = "#f6f1e3";
      for (let k = 0; k < 13; k++) {
        c.beginPath();
        c.arc(sx - 4 + k * 8.6, sy - 4, 2.6, 0, 2 * PI);
        c.arc(sx - 4 + k * 8.6, sy + 120, 2.6, 0, 2 * PI);
        c.fill();
      }
      for (let k = 0; k < 15; k++) {
        c.beginPath();
        c.arc(sx - 4, sy - 4 + k * 8.8, 2.6, 0, 2 * PI);
        c.arc(sx + 100, sy - 4 + k * 8.8, 2.6, 0, 2 * PI);
        c.fill();
      }
      // The postmark ring and its wavy cancellation.
      c.strokeStyle = "rgba(40,40,60,0.72)";
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(470, 92, 40, 0, 2 * PI);
      c.stroke();
      c.beginPath();
      c.arc(470, 92, 28, 0, 2 * PI);
      c.stroke();
      c.fillStyle = "rgba(40,40,60,0.72)";
      c.font = "bold 11px Arial";
      c.textAlign = "center";
      c.fillText("P. AVELLINE", 470, 64);
      c.fillText("21 · X · 26", 470, 96);
      c.fillText("PORTO", 470, 126);
      c.textAlign = "left";
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        for (let x = 500; x <= 640; x += 4) {
          const y = 70 + k * 12 + 4 * sin(x / 9);
          if (x === 500) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
      // Address lines, ruled, and written over them.
      c.strokeStyle = "#b8ad99";
      c.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.moveTo(352, 200 + k * 38);
        c.lineTo(618, 200 + k * 38);
        c.stroke();
      }
      c.fillStyle = "#20305c";
      const who = "winnie hale";
      const address = [
        "Eddie (on the bass)",
        "The Park Row Trio",
        "c/o The Night Owl",
        "49 Hudson Street",
        "New York, NY  10014",
        "U.S.A.",
      ];
      address.forEach((s, k) => {
        c.font = hand(who, k === 5 ? 26 : 24, "pen");
        c.fillText(s, 358, 194 + k * 38);
      });
      // The message.
      write(
        c,
        "Dear Eddie, I'm the lady who fed your bass the pretzels. I am still sorry. " +
          "The bass player on the pier here keeps a sardine tin in his, for luck, " +
          "and the whole town comes out at nine to hear him. I thought of you. " +
          "Home on the 4th. Save me a stool at the back.",
        24,
        70,
        {
          who,
          px: 24,
          width: 290,
          tool: "pen",
          color: "#20305c",
          underline: "still",
        },
      );
      c.fillStyle = "#20305c";
      c.font = hand(who, 26, "pen");
      c.fillText("Winnie (table 6)", 120, h - 52);
      // A tea ring from somebody's cup at the post office.
      c.strokeStyle = "rgba(150,110,60,0.18)";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(250 + r() * 20, 380, 36, 0.4, 5.6);
      c.stroke();
    },
    false,
    290000,
  );

  // "LETTERS" stamped into the brass plate under the opening.
  canvas(
    "duetPostcardLetters",
    256,
    40,
    (c, w, h) => {
      c.fillStyle = "#c99a55";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#4a3216";
      c.font = "bold 30px Georgia";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("L E T T E R S", w / 2, h / 2 + 1);
    },
    false,
    12000,
  );
}

export function postcard() {
  paintings();
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  // The doorway draught: a steady breath with the block's gusts on top
  // (the same gust shape as the washing line).
  const gust = (t) =>
    max(0, sin((2 * pi * t) / 23 + 0.6 * sin((2 * pi * t) / 61))) ** 5;
  const card = {
    state: "caught",
    since: 0,
    clock: 0,
    pending: null,
    flap: 0.78,
    flapV: 0,
    last: -1,
    sent: false,
  };
  const M = new T.Matrix4(),
    E = new T.Euler(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(1, 1, 1),
    O = new T.Vector3();
  // A hand lifts it off the step, round the free end of the leaf and back
  // into the slot from the street side.
  const route = new T.CatmullRomCurve3([
    step.clone(),
    new T.Vector3(0.02, -0.42, -0.27),
    new T.Vector3(0.62, -0.07, -0.16),
    new T.Vector3(0.62, -0.02, 0.2),
    new T.Vector3(0.0, low, 0.16),
    new T.Vector3(0.0, low, face + 0.0075),
  ]);
  // The card's pose in the slot's frame at time t.
  function place(t) {
    if (card.pending) {
      card.state = card.pending;
      card.since = t;
      card.pending = null;
    }
    const u = t - card.since;
    if (card.state === "caught") {
      const k = 0.25 + gust(t);
      const droop =
        0.1 + 0.045 * k * sin(11.7 * t) + 0.025 * k * sin(4.3 * t + 1);
      const roll = 0.03 * k * sin(7.1 * t + 2);
      M.makeRotationFromEuler(E.set(droop, 0, roll, "YXZ"));
      O.set(0, 0, 0.0075).applyMatrix4(M);
      M.setPosition(O.add(P.set(0, low, face)));
      return 0.78 + 0.08 * k * sin(11.7 * t + 0.4);
    }
    if (card.state === "pushing") {
      // Slides in, nose first, until it is clear of the inside face.
      const v = ease(u / 0.5);
      const d = 0.0075 + (-0.1305 - 0.0075) * v;
      M.makeRotationFromEuler(E.set(0.1 * (1 - v), 0, 0, "YXZ"));
      O.set(0, 0, d).applyMatrix4(M);
      M.setPosition(O.add(P.set(0, low, face)));
      if (u >= 0.5) {
        card.state = "falling";
        card.since = t;
      }
      return d > -0.05 ? 0.78 : 0;
    }
    if (card.state === "falling") {
      // Paper falls slower than a stone and turns over on the way down.
      const v = min(1, u / 0.95);
      const a = new T.Vector3(0, low, -0.094);
      P.lerpVectors(a, step, v);
      P.y = a.y + (step.y - a.y) * v ** 1.6;
      P.z += 0.035 * sin(pi * v * 2) * (1 - v);
      P.x += 0.02 * sin(pi * v * 3) * (1 - v);
      const rx = pi * ease(v) + 0.35 * sin(2 * pi * v) * (1 - v),
        ry = stepYaw * v + 0.25 * sin(3 * pi * v) * (1 - v);
      if (u >= 0.95) {
        card.state = "landed";
        card.since = t;
      }
      M.makeRotationFromEuler(E.set(rx, ry, 0, "YXZ"));
      M.setPosition(P);
      return 0;
    }
    if (card.state === "returning") {
      const v = min(1, u / 2.2);
      route.getPointAt(ease(v), P);
      const w = ease(v / 0.55);
      M.makeRotationFromEuler(
        E.set(
          pi * (1 - w) + 0.1 * ease((v - 0.8) / 0.2),
          stepYaw * (1 - w),
          0,
          "YXZ",
        ),
      );
      M.setPosition(P);
      if (u >= 2.2) {
        card.state = "caught";
        card.since = t;
      }
      return v > 0.82 ? 0.78 : 0;
    }
    // On the step.
    M.makeRotationFromEuler(E.set(pi, stepYaw, 0, "YXZ"));
    M.setPosition(step);
    return 0;
  }

  const rigs = [];
  group(shop.x, 0, shop.z, shop.yaw, () => {
    group(leaf.x, 0, leaf.z, leaf.yaw, () => {
      group(0, slotY, 0, 0, () => {
        // The street side: a brass plate, the dark opening and the flap.
        add(
          "box",
          0,
          0,
          face + 0.002,
          0.27,
          0.07,
          0.004,
          brass,
          "white",
          0,
          0,
          0,
          "metal",
        );
        add("box", 0, 0, face + 0.0042, 0.2, 0.028, 0.0006, 0x0b0a0c);
        plane(
          0,
          -0.0265,
          face + 0.0046,
          0.085,
          0.013,
          0xffffff,
          "duetPostcardLetters",
        );
        for (const s of [-1, 1])
          add(
            "ball",
            s * 0.118,
            0,
            face + 0.0045,
            0.007,
            0.007,
            0.004,
            brass,
            "white",
            0,
            0,
            0,
            "metal",
          );
        // The inside face: a plain hood and its opening.
        add(
          "box",
          0,
          0,
          -face - 0.002,
          0.24,
          0.056,
          0.004,
          brass,
          "white",
          0,
          0,
          0,
          "metal",
        );
        add("box", 0, 0, -face - 0.0042, 0.2, 0.028, 0.0006, 0x0b0a0c);
        // The spring flap, hinged along the top of the opening.
        rigs.push(
          animateParts(
            0,
            0.014,
            face + 0.0048,
            (m, time) => {
              const dt =
                card.last < 0 ? 0 : min(0.05, max(0, time - card.last));
              const target = card.target ?? 0.78;
              // A stiff spring: it claps shut, and lifts again on the card.
              const acc = 900 * (target - card.flap) - 22 * card.flapV;
              card.flapV += acc * dt;
              card.flap += card.flapV * dt;
              if (card.flap < 0) {
                card.flap = 0;
                card.flapV = -0.35 * card.flapV;
              }
              m.makeRotationX(-card.flap);
              return false;
            },
            () => {
              group(0, 0.014, face + 0.0048, 0, () => {
                add(
                  "box",
                  0,
                  -0.017,
                  0.0016,
                  0.206,
                  0.034,
                  0.0028,
                  brass,
                  "white",
                  0,
                  0,
                  0,
                  "metal",
                );
                add(
                  "pole",
                  0,
                  0,
                  0,
                  0.004,
                  0.212,
                  0.004,
                  brass,
                  "white",
                  0,
                  0,
                  pi / 2,
                  "metal",
                );
              });
            },
            12,
          ),
        );
        // The card.
        rigs.push(
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              card.target = place(time);
              card.last = time;
              m.copy(M);
              return false;
            },
            () => {
              add("box", 0, 0, 0, W, 0.0007, D, 0xefe8d6);
              plane(
                0,
                0.00045,
                0,
                W,
                D,
                0xffffff,
                "duetPostcardFront",
                0,
                -pi / 2,
              );
              plane(
                0,
                -0.00045,
                0,
                W,
                D,
                0xffffff,
                "duetPostcardBack",
                0,
                pi / 2,
              );
            },
            12,
          ),
        );

        touch(
          0,
          low - 0.005,
          face + 0.055,
          0.07,
          1.2,
          () => "Push the postcard through",
          (audio) => {
            card.pending = "pushing";
            audio?.toy?.("wind");
            // The flap claps shut behind it.
            setTimeout(() => audio?.toy?.("pop"), 420);
            for (const r of rigs) r.asleep = false;
            if (!card.sent) {
              card.sent = true;
              worked.listen?.("egg", {
                id: "postcard",
                name: "Save me a stool",
                line: "Pushed a postcard through the Night Owl's letter slot. It's for Eddie on the bass, from the lady who once fed his bass pretzels.",
              });
            }
          },
          () => card.state === "caught" && !card.pending,
        );
        touch(
          step.x,
          step.y + 0.01,
          step.z,
          0.08,
          1.9,
          () => "Post the card back through the slot",
          (audio) => {
            card.pending = "returning";
            audio?.toy?.("wind");
            setTimeout(() => audio?.toy?.("pop"), 2000);
            for (const r of rigs) r.asleep = false;
          },
          () => card.state === "landed" && !card.pending,
        );
      });
    });
  });
}
