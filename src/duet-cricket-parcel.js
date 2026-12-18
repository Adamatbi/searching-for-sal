// A parcel of live crickets in the vestibule at 44. The Borough Parcel
// driver found nobody home at 3F, set the box down just inside the open
// street door, tucked a "Sorry we missed you" card under its twine and
// left. He set it down upside down. Every side of it says LIVE INSECTS and
// THIS SIDE UP, and every arrow now points at the floor; the bottom flaps,
// on top, say OPEN OTHER END. Five hundred banded crickets for Clara's
// leopard gecko, Mullion (she named him after the bars between window
// panes), and they are not pleased: the box shuffles a few millimetres
// every so often, and one cricket has got its feelers out through an air
// hole and is waving them about.
//
// Turn the box right way up. The card slides off onto the tiles, the
// crowd inside chirps its complaint one last time and then settles into a
// slow, contented trill, which carries on quietly while you stay close.
import * as T from "three";
import {
  add,
  plane,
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

const { sin, cos, min, max, floor } = Math;

// 44 Hudson (Side B) is building 0, on the left of the street: frame
// group(-4, 0, 12, pi / 2), local +z out to the sidewalk, world x =
// -4 + z, world z = 12 - x. Its street door (landings.js lobby(), street
// -1) opens between the edge posts at local x -3.48 and -4.46; the leaf is
// swung in against the far post, and the vestibule floor (top at y 0.004)
// runs back from z -0.1. The parcel sits half a metre in, a few
// centimetres off the side wall at x -3.416, slightly askew.
const spot = { x: -3.7, y: 0.004, z: -0.55, yaw: 0.12 };
// The box: 20 wide, 13 high, 15 deep.
const W = 0.2,
  H = 0.13,
  D = 0.15;
const kraft = 0xb98d5c,
  twineColor = 0xcdb98a;
// The card on the box, and where it ends up on the tiles.
const slipW = 0.105,
  slipH = 0.074;
const slipTop = { x: 0.012, y: H + 0.0013, z: 0.006, yaw: 0.22 };
const slipFloor = { x: 0.175, y: 0.0012, z: 0.085, yaw: 0.95 };
// One air hole on the built right side, where the feelers come out.
const hole = { x: W / 2 + 0.0012, y: -0.026, z: 0.015 };

const ink = "#1d1a17",
  red = "#b3261e";

function fibres(c, w, h, seed) {
  let s = seed;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  c.fillStyle = "#b98d5c";
  c.fillRect(0, 0, w, h);
  for (let k = 0; k < (w * h) / 90; k++) {
    c.fillStyle = r() < 0.5 ? "rgba(90,60,30,0.08)" : "rgba(240,210,160,0.08)";
    c.fillRect(r() * w, r() * h, 1 + r() * 6, 1);
  }
}

function arrow(c, x, y, s) {
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(x, y - s);
  c.lineTo(x + s * 0.7, y - s * 0.2);
  c.lineTo(x + s * 0.25, y - s * 0.2);
  c.lineTo(x + s * 0.25, y + s);
  c.lineTo(x - s * 0.25, y + s);
  c.lineTo(x - s * 0.25, y - s * 0.2);
  c.lineTo(x - s * 0.7, y - s * 0.2);
  c.closePath();
  c.fill();
}

// The face toward the street: the shipper's printing and the address label.
function front(c, w, h) {
  fibres(c, w, h, 911);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillStyle = red;
  c.font = "bold 58px Arial";
  c.fillText("LIVE INSECTS", w / 2, 70);
  c.fillStyle = ink;
  c.font = "bold 30px Arial";
  c.fillText("HANDLE WITH CARE", w / 2, 108);
  c.font = "bold 26px Arial";
  c.fillText("THIS SIDE UP", w / 2, 146);
  arrow(c, 70, 128, 22);
  arrow(c, w - 70, 128, 22);
  // The white address label, a little crooked.
  c.save();
  c.translate(w - 160, 248);
  c.rotate(-0.025);
  c.fillStyle = "#f6f3ea";
  c.fillRect(-150, -70, 300, 140);
  c.strokeStyle = "rgba(0,0,0,0.25)";
  c.strokeRect(-150, -70, 300, 140);
  c.fillStyle = ink;
  c.textAlign = "left";
  c.font = "15px Arial";
  c.fillText("SHIP TO:", -140, -48);
  c.font = "bold 26px Courier New";
  c.fillText("CLARA", -140, -16);
  c.font = "bold 21px Courier New";
  c.fillText("44 HUDSON ST  APT 3F", -140, 14);
  c.fillText("NEW YORK NY", -140, 40);
  c.font = "13px Arial";
  c.fillText("PRIORITY  •  1 OF 1", -140, 62);
  c.restore();
  // The shipper, small, in the lower left.
  c.textAlign = "left";
  c.font = "bold 17px Arial";
  c.fillText("BRONX FEEDER CO.", 18, 214);
  c.font = "14px Arial";
  c.fillText("500 banded crickets", 18, 236);
  c.fillText("1/2 inch  •  gut-loaded", 18, 256);
  c.fillText("DO NOT REFRIGERATE", 18, 290);
}

// The ends: THIS SIDE UP again, and a grid of air holes punched from
// outside with a pencil, the card torn into little flaps round each.
function end(c, w, h) {
  fibres(c, w, h, 417);
  c.textAlign = "center";
  c.fillStyle = ink;
  c.font = "bold 24px Arial";
  c.fillText("THIS SIDE UP", w / 2, 40);
  arrow(c, 36, 30, 16);
  arrow(c, w - 36, 30, 16);
  c.fillStyle = red;
  c.font = "bold 19px Arial";
  c.fillText("LIVE ANIMALS", w / 2, 70);
  for (const v of [0.55, 0.7, 0.85])
    for (const u of [0.2, 0.4, 0.6, 0.8]) {
      const x = u * w,
        y = v * h;
      c.fillStyle = "#c9a477";
      c.beginPath();
      c.arc(x, y, 9.5, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#120d09";
      c.beginPath();
      c.arc(x, y, 6, 0, 2 * pi);
      c.fill();
    }
}

// The bottom flaps, taped shut in an H, with the factory's stamp.
function bottom(c, w, h) {
  fibres(c, w, h, 233);
  c.fillStyle = "rgba(120,80,40,0.5)";
  c.fillRect(0, h / 2 - 1, w, 2);
  c.fillStyle = "rgba(235,215,170,0.55)";
  c.fillRect(0, h / 2 - 22, w, 44);
  c.fillRect(0, 0, 40, h);
  c.fillRect(w - 40, 0, 40, h);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.font = "bold 22px Arial";
  c.save();
  c.translate(w / 2, h * 0.27);
  c.rotate(0.03);
  c.fillText("OPEN OTHER END", 0, 0);
  c.restore();
  c.font = "13px Arial";
  c.fillText("BOX CERTIFICATE  •  32 ECT", w / 2, h * 0.84);
}

// The top flaps: tape down the seam and a strip of TOP printing.
function top(c, w, h) {
  fibres(c, w, h, 577);
  c.fillStyle = "rgba(120,80,40,0.5)";
  c.fillRect(0, h / 2 - 1, w, 2);
  c.fillStyle = "rgba(235,215,170,0.55)";
  c.fillRect(0, h / 2 - 22, w, 44);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.font = "bold 22px Arial";
  c.fillText("TOP", w / 2, h * 0.24);
  arrow(c, w / 2 - 60, h * 0.2, 13);
  arrow(c, w / 2 + 60, h * 0.2, 13);
  c.fillStyle = red;
  c.font = "bold 18px Arial";
  c.fillText("LIVE INSECTS  •  OPEN AT ONCE", w / 2, h * 0.86);
}

// The driver's card.
function slip(c, w, h) {
  c.fillStyle = "#f2c94c";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#1f3a5f";
  c.fillRect(0, 0, w, 52);
  c.fillStyle = "#ffffff";
  c.textAlign = "left";
  c.font = "bold 28px Arial";
  c.fillText("Sorry we missed you!", 16, 36);
  c.fillStyle = "#1f3a5f";
  c.font = "bold 14px Arial";
  c.fillText("BOROUGH PARCEL", w - 150, 74);
  c.font = "15px Arial";
  c.fillText("Date", 16, 82);
  c.fillText("Time", 160, 82);
  c.fillText("Your parcel was left:", 16, 118);
  const rows = ["in the vestibule", "with a neighbour", "at the depot"];
  rows.forEach((t, k) => {
    const y = 144 + k * 26;
    c.strokeStyle = "#1f3a5f";
    c.lineWidth = 2;
    c.strokeRect(20, y - 14, 15, 15);
    c.fillText(t, 44, y);
  });
  c.fillText("Notes:", 16, 236);
  // The driver's hand.
  c.fillStyle = "#16224a";
  c.font = hand("borough parcel driver", 24, "pen");
  c.fillText("Thu 10/29", 56, 84);
  c.fillText("2:14 pm", 202, 84);
  c.font = hand("borough parcel driver", 30, "pen");
  c.fillText("✓", 18, 146);
  c.font = hand("borough parcel driver", 26, "pen");
  c.fillText("3F, no answer", 228, 120);
  c.font = hand("borough parcel driver", 30, "pen");
  c.fillText("box is chirping??", 80, 238);
}

export function cricketParcel() {
  canvas("duetCricketFront", 520, 338, front, false, 120000);
  canvas("duetCricketEnd", 390, 338, end, false, 90000);
  canvas("duetCricketBottom", 520, 390, bottom, false, 90000);
  canvas("duetCricketTop", 520, 390, top, false, 90000);
  canvas("duetCricketSlip", 400, 282, slip, false, 70000);

  const state = {
    up: false, // the box stands right way up
    flip: null, // the time the flip began, or "pending" until the next frame
    audio: null,
    tell: null,
    found: false,
    next: 0,
    seed: 4127,
  };
  const r = () =>
    (state.seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0) /
    4294967296;
  const ease = (a) => {
    const k = min(1, max(0, a));
    return k * k * (3 - 2 * k);
  };
  const flipTime = 1.4;
  const q = new T.Quaternion(),
    q2 = new T.Quaternion(),
    pos = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    yAxis = new T.Vector3(0, 1, 0),
    zAxis = new T.Vector3(0, 0, 1);
  // The box's own motion in its pivot frame, shared by the feelers.
  const boxM = new T.Matrix4();
  // How far through the flip, 0 upside down to 1 right way up.
  let turned = 0,
    shuffleX = 0,
    shuffleYaw = 0;

  const chirp = (angry) => {
    const n = angry ? 3 + floor(r() * 3) : 2;
    const notes = [];
    for (let k = 0; k < n; k++)
      notes.push([angry ? 105 + floor(r() * 2) : 101, angry ? 0.055 : 0.11]);
    state.audio?.toy?.("marble", notes, 0.4);
  };

  group(-4, 0, 12, pi / 2, () =>
    group(spot.x, spot.y, spot.z, spot.yaw, () => {
      const centre = point(0, H / 2, 0);

      const box = animateParts(
        0,
        H / 2,
        0,
        (m, time) => {
          if (state.flip === "pending") state.flip = time;
          if (state.flip !== null) {
            const k = (time - state.flip) / flipTime;
            turned = ease(k);
            if (k >= 1) {
              state.flip = null;
              state.up = true;
              turned = 1;
            }
          } else turned = state.up ? 1 : 0;
          // Upside down, the crowd inside shoves the box about every few
          // seconds; right way up, a rare small settle.
          const period = state.up ? 11.3 : 4.7,
            phase = (time + 1.9) % period,
            jolt = state.up ? 0.0008 : 0.0035;
          if (phase < 0.42 && state.flip === null) {
            const w = sin((phase / 0.42) * 2 * pi);
            shuffleX = jolt * w;
            shuffleYaw = (state.up ? 0.004 : 0.03) * w;
          } else {
            shuffleX *= 0.8;
            shuffleYaw *= 0.8;
          }
          const lift =
            state.flip !== null
              ? 0.075 * sin(pi * min(1, (time - state.flip) / flipTime))
              : 0;
          pos.set(shuffleX, lift, 0);
          q.setFromAxisAngle(yAxis, shuffleYaw).multiply(
            q2.setFromAxisAngle(zAxis, pi * (1 - turned)),
          );
          m.compose(pos, q, one);
          boxM.copy(m);

          // Chirping, heard while you're close once you've laid a hand on it.
          if (
            state.audio &&
            time > state.next &&
            centre.distanceTo(eye.position) < 1.8
          ) {
            chirp(!state.up);
            state.next = time + (state.up ? 3 + 3 * r() : 1 + 1.6 * r());
          }
          return false;
        },
        () => {
          add("box", 0, H / 2, 0, W, H, D, kraft, "white", 0, 0, 0);
          const o = 0.0008;
          plane(0, H / 2, D / 2 + o, W, H, 0xffffff, "duetCricketFront");
          plane(0, H / 2, -D / 2 - o, W, H, 0xffffff, "duetCricketEnd", pi);
          plane(W / 2 + o, H / 2, 0, D, H, 0xffffff, "duetCricketEnd", pi / 2);
          plane(
            -W / 2 - o,
            H / 2,
            0,
            D,
            H,
            0xffffff,
            "duetCricketEnd",
            -pi / 2,
          );
          plane(0, H + o, 0, W, D, 0xffffff, "duetCricketTop", 0, -pi / 2);
          plane(0, -o, 0, W, D, 0xffffff, "duetCricketBottom", 0, pi / 2);
          // One loop of twine round the middle, over top, ends and bottom,
          // with a bow on the top flaps.
          const t = 0.003;
          add("box", 0, H + t / 2, 0, W + 2 * t, t, t, twineColor);
          add("box", 0, -t / 2, 0, W + 2 * t, t, t, twineColor);
          for (const s of [-1, 1])
            add(
              "box",
              s * (W / 2 + t / 2),
              H / 2,
              0,
              t,
              H + 2 * t,
              t,
              twineColor,
            );
          for (const s of [-1, 1])
            add(
              "ball",
              s * 0.014,
              H + t,
              0,
              0.024,
              0.004,
              0.012,
              twineColor,
              "white",
              0,
              s * 0.5,
              0,
            );
          line(0, H + t, 0, 0.012, H + t, 0.03, 0.0015, twineColor);
          line(0, H + t, 0, -0.01, H + t, 0.033, 0.0015, twineColor);
        },
        8,
      );

      // The feelers out through the air hole: one cricket's antennae,
      // waving, more urgently while the box is upside down.
      const base = new T.Vector3(hole.x, hole.y, hole.z);
      const lead = new T.Matrix4(),
        wave = new T.Matrix4(),
        back = new T.Matrix4().makeTranslation(-base.x, -base.y, -base.z);
      const e = new T.Euler();
      const feelers = animateParts(
        0,
        H / 2,
        0,
        (m, time) => {
          const fast = state.up ? 1.3 : 3.1;
          e.set(
            0.25 * sin(fast * time) + 0.1 * sin(7.3 * time),
            0,
            0.3 * sin(fast * 0.83 * time + 1) + 0.08 * sin(9.1 * time),
          );
          lead.makeTranslation(base.x, base.y, base.z);
          wave.makeRotationFromEuler(e);
          m.copy(boxM).multiply(lead).multiply(wave).multiply(back);
          return false;
        },
        () => {
          const y = H / 2 + hole.y;
          for (const s of [-1, 1])
            line(
              hole.x,
              y,
              hole.z,
              hole.x + 0.026,
              y + 0.008 + 0.004 * s,
              hole.z + 0.011 * s,
              0.0007,
              0x3a2414,
            );
        },
        3,
      );

      // The card under the twine, which slides off onto the floor when the
      // box is turned over.
      const slipStart = new T.Vector3(),
        slipEnd = new T.Vector3(
          slipFloor.x - slipTop.x,
          slipFloor.y - slipTop.y,
          slipFloor.z - slipTop.z,
        );
      const card = animateParts(
        slipTop.x,
        slipTop.y,
        slipTop.z,
        (m, time) => {
          let k = state.up ? 1 : 0;
          if (state.flip !== null && state.flip !== "pending")
            k = ease(((time - state.flip) / flipTime) * 1.8);
          if (k <= 0) {
            pos.set(shuffleX, 0, 0);
            q.setFromAxisAngle(yAxis, shuffleYaw);
          } else {
            pos.lerpVectors(slipStart, slipEnd, k);
            pos.y += 0.06 * sin(pi * k);
            q.setFromAxisAngle(yAxis, (slipFloor.yaw - slipTop.yaw) * k);
          }
          m.compose(pos, q, one);
          return state.up && state.flip === null;
        },
        () =>
          plane(
            slipTop.x,
            slipTop.y,
            slipTop.z,
            slipW,
            slipH,
            0xffffff,
            "duetCricketSlip",
            slipTop.yaw,
            -pi / 2,
          ),
        6,
      );

      touch(
        centre.x,
        centre.y,
        centre.z,
        0.13,
        1.3,
        () =>
          state.up ? "Listen to the crickets" : "Turn the box right way up",
        (audio, tell) => {
          state.audio = audio;
          state.tell = tell;
          if (state.up) {
            chirp(false);
            state.next = 0;
            tell?.(
              "Five hundred crickets for Clara's gecko, Mullion. They sound remarkably cheerful about it.",
              4200,
            );
            return;
          }
          chirp(true);
          state.flip = "pending";
          state.next = Infinity;
          card.asleep = false;
          setTimeout(() => {
            state.next = 0;
          }, 1600);
          tell?.(
            "LIVE INSECTS. THIS SIDE UP. The furious chirping inside slows to a contented trill.",
            4200,
          );
          if (!state.found) {
            state.found = true;
            worked.listen?.("egg", {
              id: "cricket-parcel",
              name: "This side up",
              line: "You turned a box of live crickets the right way up in the vestibule at 44. They're dinner for Clara's gecko, so try not to get attached.",
            });
          }
        },
        () => state.flip === null,
      );

      // For checking renders: window.__duetCrickets.flip()
      if (typeof window !== "undefined")
        window.__duetCrickets = {
          flip: () => {
            if (!state.up && state.flip === null) {
              state.flip = "pending";
              card.asleep = false;
            }
          },
          state: () => ({ up: state.up, flipping: state.flip !== null }),
        };
      void box;
      void feelers;
    }),
  );
}
