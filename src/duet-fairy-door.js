// A door nine centimetres high at the foot of 49, in the pier beside the
// lobby, under the brass band where the stone steps back. Hal put it in the
// winter Ellie was seven, for the pencils: the ones that ran the length of
// the room on Fridays needed somewhere to go between races, and one of them
// had already found its own way under the stove. Ellie called it the
// jockeys' room. This week Hal gave the door a fresh coat of purple (her
// colour, from the thumbprint on his press pass) because her son arrives on
// the Sunday train. Someone from the block has found it already and taped a
// question up beside it in red crayon. Hal answered in pencil.
//
// It is all made the way such doors are: a bottle cap for a doormat, a
// domino for a step, a Night Owl matchbox on a toothpick for the mail, a
// path of pebbles out to the flags. Knock and the door comes open a crack
// on a warm little room: a thimble chair, a matchbox bed, and a stub of
// yellow pencil asleep under a postage-stamp quilt.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  ring,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max } = Math;

// 49 Hudson's frame (block.js: group(15.35, 0, 2 - 1 * 10, -pi / 2)). The
// party-wall pier (shopfronts.js pier(5, 1)) is a stack of black panels
// centred at x 4.733 whose face is at z 0.4085, with chrome strips standing
// proud every 0.087 m. The door sits on the bottom panel, between the gold
// middle strip and the next chrome one, so it has a little alcove of its own.
const frame = { x: 15.35, z: -8, yaw: -pi / 2 };
const at = { x: 4.7765, z: 0.409 }; // the door's foot, on the pier face
// In the world: x = 15.35 - 0.409, z = -8 + 4.7765.
const world = { x: frame.x - at.z, z: frame.z + at.x };

const purple = 0x5d3f8f,
  gold = 0xe2b84a,
  brass = 0xc9a24a,
  trim = 0xf1d36a;
const W = 0.05, // leaf width
  H = 0.066, // straight part of the leaf; the arch adds W / 2
  R = W / 2;

function paints() {
  if (shapes.duetFairyDisc) return;
  shapes.duetFairyDisc = new T.CircleGeometry(0.5, 24);

  // The room behind the door, in one-point perspective, lit by a lamp made
  // from a thumbtack and a bead. Most of what matters is on the right, the
  // side that opens first.
  canvas("duetFairyRoom", 128, 176, (c, w, h) => {
    const r = variation(4907);
    const vx = w * 0.55,
      vy = h * 0.46;
    // Back wall and side walls, warm.
    const g = c.createRadialGradient(
      w * 0.72,
      h * 0.3,
      4,
      w * 0.6,
      h * 0.45,
      w,
    );
    g.addColorStop(0, "#ffd88a");
    g.addColorStop(0.45, "#d98a3c");
    g.addColorStop(1, "#5a2c14");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Wallpaper sprigs on the back wall.
    c.fillStyle = "rgba(120,50,30,0.25)";
    for (let i = 0; i < 30; i++)
      c.fillRect(w * 0.25 + r(0, w * 0.6), h * 0.12 + r(0, h * 0.42), 2, 3);
    // Floorboards running to the back wall.
    c.fillStyle = "#8a5a2e";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(w * 0.22, h * 0.62);
    c.lineTo(w * 0.86, h * 0.62);
    c.lineTo(w, h);
    c.closePath();
    c.fill();
    c.strokeStyle = "#5e3a1c";
    c.lineWidth = 1;
    for (let k = -4; k <= 4; k++) {
      c.beginPath();
      c.moveTo(vx + k * 7, h * 0.62);
      c.lineTo(vx + k * 26, h);
      c.stroke();
    }
    // A rug: a scrap of red felt.
    c.fillStyle = "#a8322e";
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.8, w * 0.22, h * 0.06, 0, 0, 2 * pi);
    c.fill();
    // The lamp: a bead on a pin, and its glow.
    const lamp = c.createRadialGradient(
      w * 0.8,
      h * 0.3,
      1,
      w * 0.8,
      h * 0.3,
      30,
    );
    lamp.addColorStop(0, "rgba(255,250,215,1)");
    lamp.addColorStop(1, "rgba(255,220,140,0)");
    c.fillStyle = lamp;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff4cc";
    c.beginPath();
    c.arc(w * 0.8, h * 0.3, 4, 0, 2 * pi);
    c.fill();
    c.strokeStyle = "#7a6a4a";
    c.beginPath();
    c.moveTo(w * 0.8, h * 0.3 + 4);
    c.lineTo(w * 0.8, h * 0.44);
    c.stroke();
    // A picture on the back wall: a horse, roughly.
    c.fillStyle = "#3b2414";
    c.fillRect(w * 0.36, h * 0.2, 22, 16);
    c.fillStyle = "#e9dcb8";
    c.fillRect(w * 0.36 + 2, h * 0.2 + 2, 18, 12);
    c.strokeStyle = "#5a3a20";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(w * 0.36 + 5, h * 0.2 + 11);
    c.lineTo(w * 0.36 + 8, h * 0.2 + 7);
    c.lineTo(w * 0.36 + 14, h * 0.2 + 7);
    c.lineTo(w * 0.36 + 16, h * 0.2 + 4);
    c.moveTo(w * 0.36 + 8, h * 0.2 + 7);
    c.lineTo(w * 0.36 + 7, h * 0.2 + 12);
    c.moveTo(w * 0.36 + 14, h * 0.2 + 7);
    c.lineTo(w * 0.36 + 15, h * 0.2 + 12);
    c.stroke();
    // A calendar with Sunday ringed.
    c.fillStyle = "#f6efe0";
    c.fillRect(w * 0.12, h * 0.24, 14, 18);
    c.fillStyle = "#555";
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++)
        c.fillRect(w * 0.12 + 2 + k * 4, h * 0.24 + 5 + j * 3, 2, 1);
    c.strokeStyle = "#c0392b";
    c.beginPath();
    c.arc(w * 0.12 + 11, h * 0.24 + 14, 2.5, 0, 2 * pi);
    c.stroke();
    // The thimble chair, upside down, a button for a cushion.
    c.fillStyle = "#b9b9c0";
    c.beginPath();
    c.moveTo(w * 0.34, h * 0.78);
    c.lineTo(w * 0.36, h * 0.66);
    c.lineTo(w * 0.48, h * 0.66);
    c.lineTo(w * 0.5, h * 0.78);
    c.closePath();
    c.fill();
    c.fillStyle = "#8d8d96";
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 6; k++)
        c.fillRect(w * 0.37 + k * 2.2, h * 0.68 + j * 2.6, 1, 1);
    c.fillStyle = "#2f6fa8";
    c.beginPath();
    c.ellipse(w * 0.42, h * 0.655, 9, 2.6, 0, 0, 2 * pi);
    c.fill();
    // The matchbox bed, the pencil stub asleep in it.
    c.fillStyle = "#2a2a2e";
    c.fillRect(w * 0.6, h * 0.7, w * 0.36, h * 0.1);
    c.fillStyle = "#f2e8c8";
    c.fillRect(w * 0.62, h * 0.66, w * 0.32, h * 0.06);
    // Cotton-ball pillow and the pencil's head on it.
    c.fillStyle = "#fbfbf7";
    c.beginPath();
    c.ellipse(w * 0.9, h * 0.66, 7, 4, 0, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#f2c230";
    c.fillRect(w * 0.76, h * 0.645, 12, 5);
    c.fillStyle = "#e9b38c";
    c.beginPath();
    c.moveTo(w * 0.76 + 12, h * 0.645);
    c.lineTo(w * 0.76 + 17, h * 0.645 + 2.5);
    c.lineTo(w * 0.76 + 12, h * 0.645 + 5);
    c.fill();
    // Postage-stamp quilt, perforated edge.
    c.fillStyle = "#3a7d5a";
    c.fillRect(w * 0.61, h * 0.67, w * 0.17, h * 0.07);
    c.fillStyle = "#f2e8c8";
    for (let k = 0; k < 7; k++)
      c.fillRect(w * 0.61 + k * 3, h * 0.67 - 1, 1.5, 1.5);
    c.fillStyle = "#e6d9a8";
    c.fillRect(w * 0.64, h * 0.69, 7, 6);
    // Shadow from the door frame at the edges.
    const edge = c.createLinearGradient(0, 0, w, 0);
    edge.addColorStop(0, "rgba(40,15,5,0.55)");
    edge.addColorStop(0.15, "rgba(40,15,5,0)");
    edge.addColorStop(0.88, "rgba(40,15,5,0)");
    edge.addColorStop(1, "rgba(40,15,5,0.45)");
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
  });

  // The board over the door, lettered in gold the way the press passes were.
  canvas("duetFairySign", 256, 72, (c, w, h) => {
    c.fillStyle = "#4a3274";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#e2b84a";
    c.lineWidth = 4;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#f1d36a";
    c.font = "bold 34px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("JOCKEYS' ROOM", w / 2, h / 2 + 2);
  });

  // The question, in red crayon on a torn corner of school paper, taped up.
  // The answer underneath is in Hal's pencil.
  canvas("duetFairyNote", 160, 136, (c, w, h) => {
    const r = variation(4911);
    c.fillStyle = "#fbf8ee";
    c.beginPath();
    c.moveTo(0, 6);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, 4 + r(-3, 3));
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.closePath();
    c.fill();
    c.strokeStyle = "#a9c4e2";
    c.lineWidth = 1.5;
    for (let y = 26; y < h; y += 18) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "#e7a0a0";
    c.beginPath();
    c.moveTo(18, 0);
    c.lineTo(18, h);
    c.stroke();
    // Tape at the top corners.
    c.fillStyle = "rgba(235,228,190,0.85)";
    c.save();
    c.translate(14, 8);
    c.rotate(-0.4);
    c.fillRect(-14, -5, 30, 11);
    c.restore();
    c.save();
    c.translate(w - 14, 8);
    c.rotate(0.4);
    c.fillRect(-16, -5, 30, 11);
    c.restore();
    // Crayon: big, wobbly, an S drawn the wrong way round.
    c.fillStyle = "#c8282b";
    c.font = "bold 26px 'Comic Sans MS', 'Chalkboard', sans-serif";
    c.textBaseline = "alphabetic";
    const say = (text, x, y, wob) => {
      let u = x;
      for (const ch of text) {
        c.save();
        c.translate(u, y + r(-wob, wob));
        c.rotate(r(-0.12, 0.12));
        if (ch === "S") c.scale(-1, 1);
        c.fillText(ch, ch === "S" ? -c.measureText(ch).width : 0, 0);
        c.restore();
        u += c.measureText(ch).width + 1;
      }
    };
    say("ARE YOU", 24, 46, 2);
    say("A MOUSE?", 24, 76, 2);
    // Pencil.
    c.fillStyle = "#4a4a4e";
    c.font = "italic 17px Georgia";
    c.fillText("No. A pencil.", 30, 108);
    c.font = "italic 13px Georgia";
    c.fillText("Back Sunday.", 70, 126);
  });

  // The matchbox: a Night Owl box from the bar on the ground floor.
  canvas("duetFairyMatch", 160, 56, (c, w, h) => {
    c.fillStyle = "#1c1a24";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f0c64e";
    // Two round eyes.
    for (const x of [24, 46]) {
      c.beginPath();
      c.arc(x, h / 2, 10, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#1c1a24";
    for (const x of [24, 46]) {
      c.beginPath();
      c.arc(x + 1, h / 2, 4, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#f0c64e";
    c.font = "bold 20px Georgia";
    c.textBaseline = "middle";
    c.fillText("NIGHT OWL", 64, h / 2 - 8);
    c.font = "12px Georgia";
    c.fillText("49 HUDSON  ·  JAZZ", 64, h / 2 + 12);
  });

  // The bottle cap's crown, face up: an old ginger ale cap.
  canvas("duetFairyCap", 96, 96, (c, w, h) => {
    c.fillStyle = "#1f7a4a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f4efe2";
    c.beginPath();
    c.arc(w / 2, h / 2, w * 0.36, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#1f7a4a";
    c.font = "bold 15px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("WELCOME", w / 2, h / 2);
  });
}

export function fairyDoor() {
  paints();
  const state = { knocked: false, start: null, seen: false };
  let rig;

  // Knock, a beat, the door swings out on its left-hand hinges, stays a
  // moment, and is pulled to.
  const opening = (t) => {
    if (t < 0.75) return 0;
    if (t < 1.25) return 0.62 * smooth((t - 0.75) / 0.5);
    if (t < 3.7)
      return 0.62 + 0.04 * sin((t - 1.25) * 2.1) * (1 - (t - 1.25) / 2.45);
    if (t < 4.3) return 0.62 * (1 - smooth((t - 3.7) / 0.6));
    return 0;
  };
  const hinge = { x: -W / 2, z: 0.002 };

  group(frame.x, 0, frame.z, frame.yaw, () =>
    group(at.x, 0, at.z, 0, () => {
      // The room. A pale disc behind the arch, the painting in front of it.
      plane(
        0,
        H / 2 + 0.001,
        0.0013,
        W - 0.002,
        H,
        0xffffff,
        "duetFairyRoom",
        0,
        0,
        0,
        "glow",
      );
      add(
        "pole",
        0,
        H,
        0.0007,
        W - 0.002,
        0.0006,
        W - 0.002,
        0xb5652c,
        "white",
        pi / 2,
        0,
        0,
        "glow",
      );

      // The frame: two jambs and an arch of little blocks, painted gold.
      for (const s of [-1, 1])
        add(
          "box",
          s * (R + 0.0028),
          H / 2 + 0.001,
          0.0035,
          0.0052,
          H,
          0.007,
          trim,
        );
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a0 = (pi * i) / n,
          a1 = (pi * (i + 1)) / n,
          am = (a0 + a1) / 2,
          rr = R + 0.0028,
          len = 2 * rr * sin((a1 - a0) / 2) + 0.0012;
        add(
          "box",
          rr * cos(am),
          H + 0.001 + rr * sin(am),
          0.0035,
          len,
          0.0052,
          0.007,
          trim,
          "white",
          0,
          0,
          am + pi / 2,
        );
      }
      // The sign over it, and two brass pins holding it on.
      plane(0, H + R + 0.016, 0.0016, 0.062, 0.0175, 0xffffff, "duetFairySign");
      for (const s of [-1, 1])
        add(
          "ball",
          s * 0.027,
          H + R + 0.016,
          0.0022,
          0.0018,
          0.0018,
          0.0012,
          brass,
        );

      // The leaf, on its rig.
      rig = animateParts(
        hinge.x,
        0,
        hinge.z,
        (m, time) => {
          if (!state.knocked) {
            m.identity();
            return true;
          }
          if (state.start === null) state.start = time;
          const t = time - state.start,
            a = opening(t);
          m.makeRotationY(-a);
          if (t > 4.3) {
            state.knocked = false;
            state.start = null;
            m.identity();
            return true;
          }
          return false;
        },
        () => {
          const z = 0.0045;
          add("box", 0, H / 2 + 0.001, z, W, H, 0.004, purple);
          add("pole", 0, H + 0.001, z, W, 0.004, W, purple, "white", pi / 2);
          // Planks.
          for (const x of [-0.0125, 0, 0.0125])
            add(
              "box",
              x,
              (H + R) / 2,
              z + 0.0021,
              0.0007,
              H + R - 0.008,
              0.0004,
              0x3e2a63,
            );
          // A round window with the lamp behind it, and its cross.
          add(
            "pole",
            0,
            H + 0.004,
            z + 0.0021,
            0.013,
            0.0005,
            0.013,
            0xffd27a,
            "white",
            pi / 2,
            0,
            0,
            "glow",
          );
          ring(0, H + 0.004, z + 0.0024, 0.0068, 0.0009, gold);
          add("box", 0, H + 0.004, z + 0.0026, 0.0128, 0.0008, 0.0005, gold);
          add("box", 0, H + 0.004, z + 0.0026, 0.0008, 0.0128, 0.0005, gold);
          // Brass bead knob, and the knocker it was all for: a split ring.
          add(
            "ball",
            0.0155,
            0.04,
            z + 0.0035,
            0.0045,
            0.0045,
            0.0045,
            brass,
            "white",
            0,
            0,
            0,
            "metal",
          );
          ring(0, 0.052, z + 0.003, 0.0042, 0.0007, brass, 0, 0, "metal");
          // Strap hinges.
          for (const y of [0.014, 0.054])
            add("box", -0.017, y, z + 0.0023, 0.016, 0.0024, 0.0006, 0x2b2b2b);
        },
        4,
      );

      // The step: a domino, six and three.
      add("box", 0, 0.003, 0.012, 0.046, 0.006, 0.022, 0xf3efe4);
      add("box", 0, 0.0061, 0.012, 0.0006, 0.0002, 0.018, 0x333333);
      const pips = [
        [-0.016, 0.006],
        [-0.016, 0.012],
        [-0.016, 0.018],
        [-0.006, 0.006],
        [-0.006, 0.012],
        [-0.006, 0.018],
        [0.006, 0.018],
        [0.011, 0.012],
        [0.016, 0.006],
      ];
      for (const [x, zz] of pips)
        add(
          "duetFairyDisc",
          x,
          0.0062,
          zz,
          0.0028,
          0.0028,
          1,
          0x1a1a1a,
          "white",
          -pi / 2,
        );

      // The doormat: a ginger ale cap, crown up.
      add(
        "pole",
        0,
        0.003,
        0.04,
        0.03,
        0.006,
        0.03,
        0x1f7a4a,
        "white",
        0,
        0,
        0,
        "metal",
      );
      add(
        "duetFairyDisc",
        0,
        0.0062,
        0.04,
        0.028,
        0.028,
        1,
        0xffffff,
        "duetFairyCap",
        -pi / 2,
      );
      for (let k = 0; k < 21; k++) {
        const a = (2 * pi * k) / 21;
        add(
          "box",
          0.0155 * cos(a),
          0.0025,
          0.04 + 0.0155 * sin(a),
          0.002,
          0.005,
          0.0015,
          0x2a8a58,
          "white",
          0,
          -a,
          0,
          "metal",
        );
      }

      // The path: pebbles out to the street, a white one now and then.
      const r = variation(4919);
      for (let k = 0; k < 14; k++) {
        const zz = 0.064 + k * 0.0075,
          s = r(0.0045, 0.0075);
        add(
          "pebble",
          (k % 2 ? 0.006 : -0.006) + r(-0.003, 0.003),
          s * 0.32,
          zz,
          s,
          s * 0.6,
          s * 0.9,
          r() < 0.25 ? 0xeeeae0 : [0x8e8a84, 0x6f6a64, 0xa59d92][k % 3],
          "white",
          r(-0.4, 0.4),
          r(0, pi),
          0,
        );
      }

      // The mailbox: a cork, a toothpick, a matchbox with its flag up and a
      // letter in it.
      const mb = { x: 0.072, z: 0.034 };
      add("pole", mb.x, 0.0105, mb.z, 0.017, 0.021, 0.017, 0xc79a63);
      line(mb.x, 0.02, mb.z, mb.x, 0.06, mb.z, 0.0009, 0xead4a4);
      add("box", mb.x, 0.0645, mb.z, 0.027, 0.0095, 0.016, 0x1c1a24);
      plane(
        mb.x,
        0.0645,
        mb.z + 0.0082,
        0.026,
        0.0091,
        0xffffff,
        "duetFairyMatch",
      );
      add(
        "box",
        mb.x - 0.004,
        0.0705,
        mb.z,
        0.013,
        0.006,
        0.0008,
        0xf7f3ea,
        "white",
        0,
        0,
        0.08,
      );
      add(
        "box",
        mb.x + 0.0142,
        0.071,
        mb.z - 0.004,
        0.0009,
        0.013,
        0.0012,
        0x777777,
      );
      add(
        "box",
        mb.x + 0.0142,
        0.0755,
        mb.z - 0.0012,
        0.0008,
        0.0042,
        0.0055,
        0xd2312b,
      );

      // The note, taped to the pier at the left of the door.
      plane(
        -0.07,
        0.052,
        0.0014,
        0.044,
        0.0374,
        0xffffff,
        "duetFairyNote",
        0,
        0,
        0.05,
      );
    }),
  );

  touch(
    world.x - 0.006,
    0.05,
    world.z,
    0.045,
    0.5,
    () => (state.knocked ? "Someone's at the door" : "Knock on the tiny door"),
    (audio) => {
      audio?.toy?.(
        "pop",
        [
          [52, 0.5],
          [52, 0.5],
          [55, 1],
        ],
        0.14,
      );
      if (!state.knocked) {
        state.knocked = true;
        state.start = null;
        if (rig) rig.asleep = false;
      }
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "fairy-door",
          name: "The jockeys' room",
          line: "Knocked on a door nine centimetres high at the foot of 49. Hal built it with Ellie for the racing pencils, and he's painted it again for her son, who comes on Sunday.",
        });
      }
    },
  );
}

function smooth(u) {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
}
