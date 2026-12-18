// W. Brannigan, the super, gave the fire-department standpipe outside 51 a
// fresh coat of safety red this afternoon, and it is still wet: glossier
// than anything else on the street, with a cardboard WET PAINT sign tied
// round its neck with string. Someone has already checked. There is one
// perfect thumbprint in the new paint beside the sign, a whorl, and it is
// most likely the super's own. Newspaper went down first, but the right
// cap dripped just past the edge of the sheet, and a pigeon walked through
// the drip and off towards the curb, leaving a line of small red feet that
// fade out a metre on. The quart can sits on the paper with its lid laid
// on top and the brush across the lid, for a second coat.
import * as T from "three";
import {
  add,
  plane,
  line,
  ring,
  canvas,
  shapes,
  animateParts,
  group,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";

const { sin, cos, min } = Math;

const fresh = 0xa3211b, // new safety red, a shade deeper than the old coat
  dripped = 0x9a1f19,
  twine = 0xcdb98e,
  kraft = 0xb48d5c,
  tin = 0xbdbcb5;

// The standpipe (street-furniture.js) is built in a frame at (15.35, -13.29)
// turned -π/2: local +z comes out from the wall towards the street (world
// -x), local +x runs along the wall (world +z, towards Charles Street).
const at = { x: 15.35, z: -13.29 },
  body = { y: 0.603, z: 0.367, r: 0.1665, len: 0.252 },
  face = body.z + body.len / 2 + 0.0012; // the front of the new coat

function canvases() {
  // A fingerprint pressed into soft gloss: the ridges dull the shine and
  // lift a little paint. 'whorl' for the super's, 'loop' for a visitor's.
  const print = (name, kind) =>
    canvas(name, 128, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const r = variation(kind === "whorl" ? 4417 : 1031);
      c.save();
      c.translate(w / 2, h / 2);
      c.beginPath();
      c.ellipse(0, 0, w * 0.4, h * 0.44, 0, 0, 2 * pi);
      c.clip();
      c.fillStyle = "rgba(60, 8, 6, 0.22)";
      c.fillRect(-w, -h, 2 * w, 2 * h);
      c.strokeStyle = "rgba(48, 6, 4, 0.85)";
      c.lineWidth = 3.4;
      for (let k = 0; k < 13; k++) {
        c.beginPath();
        if (kind === "whorl") {
          const a = 5 + k * 4.6;
          c.ellipse(
            1.5 * (r() - 0.5),
            4,
            a * 0.82,
            a,
            0.1 * (r() - 0.5),
            0.15 * r(),
            2 * pi - 0.1 * r(),
          );
        } else {
          // Ridges come in from the left, turn back on themselves, and go out.
          const a = 6 + k * 4.4;
          c.moveTo(-w * 0.5, 30 - k * 1.5);
          c.bezierCurveTo(
            -a * 0.4,
            30 - k * 2,
            -a * 0.6,
            -a * 1.1 + 8,
            6,
            -a + 8,
          );
          c.bezierCurveTo(
            a * 0.7,
            -a + 10,
            a * 0.5,
            12 + k,
            w * 0.5,
            32 + k * 2.6,
          );
        }
        c.stroke();
      }
      c.restore();
    });
  print("duetWetWhorl", "whorl");
  print("duetWetLoop", "loop");

  // Torn from the flap of a carton, lettered with the super's felt pen.
  canvas(
    "duetWetCard",
    384,
    272,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const r = variation(2910);
      c.beginPath();
      c.moveTo(0, 6);
      for (let x = 0; x <= w; x += 12) c.lineTo(x, 4 + 6 * r());
      c.lineTo(w - 4 * r(), h);
      c.lineTo(0, h - 3);
      c.closePath();
      c.fillStyle = "#c19a68";
      c.fill();
      // Faint flutes of the board showing through the face paper.
      c.strokeStyle = "rgba(120, 88, 50, 0.12)";
      c.lineWidth = 4;
      for (let x = 6; x < w; x += 13) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      // String holes.
      c.fillStyle = "#2b2219";
      for (const x of [0.2, 0.8]) {
        c.beginPath();
        c.arc(w * x, 26, 7, 0, 2 * pi);
        c.fill();
      }
      c.fillStyle = "#16110d";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = hand("brannigan", 92, "felt");
      c.fillText("WET", w / 2, 92, w * 0.86);
      c.fillText("PAINT", w / 2, 178, w * 0.9);
      c.fillRect(w * 0.16, 222, w * 0.68, 6);
      c.font = hand("brannigan", 30, "felt");
      c.textAlign = "right";
      c.fillText("THURS — W.B.", w * 0.94, 251);
    },
    false,
    90000,
  );

  // Yesterday's paper, opened out flat, with spatters on it.
  canvas("duetWetNews", 512, 384, (c, w, h) => {
    const r = variation(1029);
    c.fillStyle = "#ddd6c4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#3c3a36";
    c.fillRect(24, 22, w - 48, 30);
    c.fillStyle = "#77736b";
    for (let col = 0; col < 5; col++) {
      const x = 24 + col * ((w - 48) / 5);
      for (let y = 70; y < h - 20; y += 9) {
        if (col === 1 && y > 120 && y < 210) continue; // a photograph
        c.fillRect(x + 4, y, (w - 48) / 5 - 12 - 18 * (r() < 0.12), 3);
      }
    }
    c.fillStyle = "#8c877d";
    c.fillRect(24 + (w - 48) / 5 + 4, 122, (w - 48) / 5 - 12, 86);
    c.fillStyle = "#9b1f19";
    for (let k = 0; k < 26; k++) {
      c.beginPath();
      c.arc(
        w * (0.3 + 0.5 * r()),
        h * (0.2 + 0.7 * r()),
        1 + 4 * r() * r(),
        0,
        2 * pi,
      );
      c.fill();
    }
  });

  // The can's label, run once round.
  canvas("duetWetCan", 512, 128, (c, w, h) => {
    c.fillStyle = "#e9e4d6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#a3211b";
    c.fillRect(0, 0, w, 30);
    c.fillRect(0, h - 18, w, 18);
    for (const x of [0.25, 0.75]) {
      c.fillStyle = "#2a2622";
      c.font = "bold 30px Arial";
      c.textAlign = "center";
      c.fillText("SAFETY RED", w * x, 70);
      c.font = "bold 18px Arial";
      c.fillText("GLOSS ENAMEL · 1 QT", w * x, 98);
    }
    // Runs down from the rim where the brush was wiped.
    c.fillStyle = "#9a1f19";
    const r = variation(77);
    for (let k = 0; k < 7; k++) {
      const x = w * r(),
        len = 20 + 70 * r();
      c.fillRect(x, 0, 5, len);
      c.beginPath();
      c.arc(x + 2.5, len, 4.5, 0, 2 * pi);
      c.fill();
    }
  });
}

// Pigeon feet: three toes forward, spread, and a short one behind. 'ang'
// is the heading in the standpipe frame, measured so that the direction
// is (sin ang, cos ang) in (x, z). Toes are flat ellipses on the ground.
function toe(x, z, ang, len, wide, col) {
  // A disc's long axis (its height) lies along (-sin a, -cos a) once it is
  // laid flat with rx -π/2 and turned by a; so a = ang + π points it along ang.
  add(
    "duetWetToe",
    x + (sin(ang) * len) / 2,
    0.0026,
    z + (cos(ang) * len) / 2,
    wide,
    len,
    1,
    col,
    "white",
    -pi / 2,
    ang + pi,
    0,
  );
}
function foot(x, z, ang, strength, r) {
  const fade = new T.Color(fresh)
      .lerp(new T.Color(0xb6a59d), 1 - strength)
      .getHex(),
    w = 0.0038 + 0.0014 * strength;
  const toes = [
    [0, 0.03],
    [-0.62, 0.024],
    [0.62, 0.024],
    [pi, 0.014],
  ];
  for (const [a, len] of toes) {
    // A worn-out foot leaves only some of its toes, and shorter.
    if (strength < 0.55 && r() > strength + 0.25) continue;
    toe(x, z, ang + a, len * (0.55 + 0.45 * strength), w, fade);
  }
  // The pad where the toes meet.
  add(
    "duetWetToe",
    x,
    0.0027,
    z,
    0.007,
    0.007,
    1,
    fade,
    "white",
    -pi / 2,
    0,
    0,
  );
}

export function wetPaint() {
  canvases();
  shapes.duetWetToe ??= new T.CircleGeometry(0.5, 10);
  const r = variation(5173);

  group(at.x, 0, at.z, -pi / 2, () => {
    // The new coat, a hair proud of the old one everywhere it went on.
    add(
      "pole",
      0,
      body.y,
      body.z,
      2 * body.r,
      body.len,
      2 * body.r,
      fresh,
      "white",
      pi / 2,
      0,
      0,
      "enamel",
    );
    add(
      "box",
      0,
      0.839,
      0.4045,
      0.323,
      0.125,
      0.096,
      fresh,
      "white",
      0,
      0,
      0,
      "enamel",
    );
    for (const s of [-1, 1])
      group(s * 0.061, body.y, 0.474, s * 0.654, () =>
        add(
          "pole",
          0,
          0,
          0.181,
          0.178,
          0.03,
          0.178,
          fresh,
          "white",
          pi / 2,
          0,
          0,
          "enamel",
        ),
      );
    // Two runs starting to hang from the underside.
    for (const [x, z, n] of [
      [0.046, 0.41, 0.022],
      [-0.083, 0.3, 0.015],
    ]) {
      const y = body.y - sin(Math.acos(min(1, x / body.r))) * body.r;
      add(
        "ball",
        x,
        y - n * 0.35,
        z,
        0.011,
        n,
        0.011,
        dripped,
        "white",
        0,
        0,
        0,
        "enamel",
      );
      add(
        "ball",
        x,
        y - n * 0.85,
        z,
        0.009,
        0.009,
        0.009,
        dripped,
        "white",
        0,
        0,
        0,
        "enamel",
      );
    }

    // The thumb that tested it first, beside the sign.
    plane(
      0.107,
      0.694,
      face,
      0.019,
      0.024,
      0xffffff,
      "duetWetWhorl",
      0,
      0,
      -0.5,
    );

    // The sign, tied round the bronze neck with garden string.
    ring(0, body.y, 0.525, 0.1135, 0.0016, twine);
    const card = { y: 0.395, z: 0.578, w: 0.15, h: 0.106 };
    for (const s of [-1, 1])
      line(
        s * 0.022,
        body.y - 0.112,
        0.53,
        s * 0.045,
        card.y + card.h * 0.4,
        card.z + 0.003,
        0.0013,
        twine,
      );
    group(0, card.y, card.z, 0, () => {
      add(
        "box",
        0,
        0,
        -0.0022,
        card.w,
        card.h,
        0.004,
        kraft,
        "white",
        0,
        0,
        0.05,
      );
      plane(0, 0, 0.0002, card.w, card.h, 0xffffff, "duetWetCard", 0, 0, 0.05);
    });

    // Newspaper under it all, a little short at the front.
    plane(
      0.01,
      0.0024,
      0.36,
      0.58,
      0.38,
      0xffffff,
      "duetWetNews",
      0.06,
      -pi / 2,
    );
    for (let k = 0; k < 9; k++) {
      const s = 0.006 + 0.012 * r() * r();
      add(
        "duetWetToe",
        -0.12 + 0.26 * r(),
        0.0034,
        0.24 + 0.26 * r(),
        s,
        s * (1 + 0.4 * r()),
        1,
        dripped,
        "white",
        -pi / 2,
        r() * pi,
        0,
      );
    }

    // The right cap dripped just past the edge of the paper.
    const drop = { x: 0.17, z: 0.645 };
    add(
      "duetWetToe",
      drop.x,
      0.0027,
      drop.z,
      0.032,
      0.026,
      1,
      dripped,
      "white",
      -pi / 2,
      0.4,
      0,
    );
    add(
      "duetWetToe",
      drop.x + 0.012,
      0.0029,
      drop.z + 0.008,
      0.012,
      0.01,
      1,
      fresh,
      "white",
      -pi / 2,
      0.4,
      0,
      "enamel",
    );
    // A smear where the first foot slid in it.
    add(
      "duetWetToe",
      drop.x + 0.02,
      0.0028,
      drop.z + 0.03,
      0.012,
      0.04,
      1,
      dripped,
      "white",
      -pi / 2,
      -0.4,
      0,
    );

    // A pigeon walked through it and on towards the curb, feet toed in a
    // little, nearly in a line, and the paint ran out a metre on.
    const heading = 0.42;
    let px = drop.x + 0.03,
      pz = drop.z + 0.06;
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1,
        strength = Math.max(0, 1 - i / 15) ** 0.8,
        wob = 0.08 * (r() - 0.5);
      const x = px + side * 0.017 * cos(heading),
        z = pz - side * 0.017 * sin(heading);
      if (strength > 0.06) foot(x, z, heading - side * 0.16 + wob, strength, r);
      px += sin(heading + wob * 0.5) * 0.066;
      pz += cos(heading + wob * 0.5) * 0.066;
    }

    // The quart can on the paper, lid on top, brush across the lid.
    group(-0.19, 0.0024, 0.38, 0.4, () => {
      add(
        "pole",
        0,
        0.06,
        0,
        0.108,
        0.12,
        0.108,
        tin,
        "white",
        0,
        0,
        0,
        "alloy",
      );
      add("pole", 0, 0.058, 0, 0.1095, 0.082, 0.1095, 0xffffff, "duetWetCan");
      ring(0, 0.12, 0, 0.054, 0.0025, tin, pi / 2, 0, "alloy");
      group(
        0.006,
        0.124,
        0.004,
        0,
        () => {
          add(
            "pole",
            0,
            0,
            0,
            0.11,
            0.005,
            0.11,
            tin,
            "white",
            0,
            0,
            0,
            "alloy",
          );
          ring(0, 0.0005, 0, 0.051, 0.0028, fresh, pi / 2, 0, "enamel");
        },
        1,
        0,
        0.035,
      );
      group(0, 0.133, 0, 0.9, () => {
        add("box", 0.02, 0, 0, 0.13, 0.008, 0.024, 0xa8703f, "wood"); // handle
        add(
          "box",
          -0.065,
          0,
          0,
          0.032,
          0.012,
          0.046,
          0xb7b3a8,
          "white",
          0,
          0,
          0,
          "alloy",
        ); // ferrule
        add("box", -0.098, -0.001, 0, 0.036, 0.011, 0.05, 0x3a2a20); // bristles
        add(
          "box",
          -0.111,
          -0.0012,
          0,
          0.014,
          0.0105,
          0.05,
          fresh,
          "white",
          0,
          0,
          0,
          "enamel",
        ); // the red tips
      });
    });

    // Your own prints go in round the rim of the front, one each time.
    const marks = [
      [2.6, -0.3],
      [1.72, 0.25],
      [3.55, 0.1],
    ].map(([a, tilt]) => {
      const x = 0.139 * cos(a),
        y = body.y + 0.139 * sin(a);
      const mark = { shown: false };
      mark.rig = animateParts(
        x,
        y,
        face + 0.0003,
        (m) => {
          if (mark.shown) m.identity();
          else m.makeScale(1e-4, 1e-4, 1e-4);
          return true;
        },
        () =>
          plane(
            x,
            y,
            face + 0.0003,
            0.018,
            0.023,
            0xffffff,
            "duetWetLoop",
            0,
            0,
            tilt,
          ),
        400,
      );
      return mark;
    });

    let pressed = 0,
      found = false;
    touch(
      0,
      0.64,
      face,
      0.14,
      1.25,
      () => (pressed ? "Touch the wet paint again" : "Touch the wet paint"),
      (audio) => {
        const next = marks.find((k) => !k.shown);
        if (next) {
          next.shown = true;
          next.rig.asleep = false;
        }
        pressed++;
        audio?.toy?.("pop");
        if (!found) {
          found = true;
          worked.listen?.("egg", {
            id: "wet-paint",
            name: "Wet paint",
            line: "Checked the super’s new paint on the standpipe outside 51. It was wet. The super had checked too, and so had a pigeon.",
          });
        }
      },
    );
  });
}
