// A geocache on the lamp at the Perry Street end of the west curb
// (street.js: lamp(1.11, -18.27)), outside 50. The lamp's cast-iron foot is
// held down by eight nuts in a ring (municipal.js, lampPedestal), but anyone
// who counts them finds nine. The ninth sits exactly between two of the
// others, a shade too clean and a shade too round, and it unscrews: it is
// the cap of a little tube sunk in the casting. Inside: a rolled paper log
// going back to 2014, a golf-pencil stub, and a travel bug, a rubber duck
// with a steel tag on a ball chain, waiting for someone to carry it on.
//
// The cache is called HUDSON LINE OK after the brass tag the lineman left in
// the open lamp up the block in 1953 (municipal.js). Its owner signs only as
// a lamplighter's grandkid. The handles in the log are invented.
//
// Open it and the cap unscrews and is set down upside down on the flange,
// the duck pops out, then the pencil, and the log flops over the edge of the
// foot and unrolls down the outside of it, entry by entry. The last line is
// the visitor's own, in pencil.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  animateParts,
  line,
  ring,
  shapes,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max } = Math;
const clamp = (k) => min(1, max(0, k));
const smooth = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));
const span = (u, a, b) => smooth((u - a) / (b - a));

const D = 5.2; // closed to fully read
const rigs = [];
const lamp = { x: 1.11, z: -18.27 };
// Halfway between the nuts at 5π/4 and 3π/2 around the lamp's own axis.
const A = (11 * pi) / 8;
const R = 0.219, // the ring of nuts
  FLANGE = 0.1665, // top of the iron foot
  FOOT = 0.265; // its radius
const nutTint = 0x75614c,
  paper = 0xf3ead2;

// The log: eight entries, each on its own strip so it can be unrolled one
// at a time. The texts are original.
const entries = [
  [
    "lamplighter's grandkid",
    "HUDSON LINE OK",
    "count the bolts · est. 4/2014",
    0,
  ],
  ["team mole rat", "TeamMoleRat  6/15", "TFTC! nice one", 0],
  ["grandma and pip", "Grandma + Pip '17", "first try!! :)", 0],
  ["the mukherjees", "the Mukherjees", "(6 of us!)  8/19", 0],
  ["snail mail sam", "SnailMailSam 3/21", "muggles on stoop, waited 20 min", 0],
  ["ducky courier", "TB IN: Ducky the", "Explorer 5/23 → pls move along!", 0],
  ["quiet pigeon", "QuietPigeon 10/26", "1st find ever!! TNLN", 0],
  ["visitor", "29 Oct 26", "Sal? (no, still looking)", 1],
];
const rows = entries.length,
  RH = 0.017, // each strip
  W = 0.03,
  TOP = FLANGE - 0.0005,
  OUT = FOOT + 0.0007; // the strip just off the iron

function canvases() {
  entries.forEach(([who, a, b, pencil], j) => {
    canvas(
      "duetCacheLog" + j,
      192,
      108,
      (c, w, h) => {
        const r = variation(7100 + j);
        c.fillStyle = "#f3ead2";
        c.fillRect(0, 0, w, h);
        // Damp has been at it; the older the entry, the more.
        for (let i = 0; i < 40 + (rows - j) * 14; i++) {
          c.fillStyle = `rgba(150,120,70,${0.03 + r() * 0.06})`;
          c.fillRect(r() * w, r() * h, 2 + r() * 8, 1 + r() * 4);
        }
        c.strokeStyle = "rgba(110,150,200,0.45)";
        c.lineWidth = 1.2;
        for (const y of [h * 0.46, h * 0.92]) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(w, y);
          c.stroke();
        }
        c.fillStyle = pencil
          ? "rgba(70,70,74,0.85)"
          : ["#1d2a6b", "#2a2420", "#6b1d4a", "#1f4a2a"][j % 4];
        c.textBaseline = "alphabetic";
        c.font =
          j === 0
            ? hand(who, 27, "bold pen")
            : hand(who, 25, pencil ? "pencil" : "pen");
        c.fillText(a, 8, h * 0.42, w - 14);
        c.font = hand(who, j === 0 ? 19 : 21, pencil ? "pencil" : "pen");
        c.fillText(b, 8, h * 0.86, w - 12);
        if (j === 0) {
          // The owner's little drawing: the lamp, with nine bolts.
          c.strokeStyle = "#1d2a6b";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(w - 16, 8);
          c.lineTo(w - 16, 40);
          c.stroke();
          for (let k = 0; k < 9; k++) {
            c.beginPath();
            c.arc(w - 16 + (k - 4) * 2.6, 44, 1.1, 0, 2 * pi);
            c.stroke();
          }
        }
        if (j === rows - 1) {
          // A tiny drawing of a cat with a question mark.
          c.strokeStyle = "rgba(70,70,74,0.8)";
          c.lineWidth = 1.6;
          c.beginPath();
          c.arc(w - 22, 30, 8, 0, 2 * pi);
          c.moveTo(w - 29, 25);
          c.lineTo(w - 28, 17);
          c.lineTo(w - 23, 22);
          c.moveTo(w - 15, 25);
          c.lineTo(w - 16, 17);
          c.lineTo(w - 21, 22);
          c.stroke();
          c.font = hand(who, 20, "pencil");
          c.fillText("?", w - 12, 22);
        }
        // Torn and rolled edges.
        c.fillStyle = "rgba(120,96,60,0.35)";
        c.fillRect(0, 0, 3, h);
        c.fillRect(w - 3, 0, 3, h);
      },
      false,
      undefined,
      false,
      true,
    );
  });
  canvas("duetCacheHole", 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(6,5,4,1)");
    g.addColorStop(0.62, "rgba(20,16,12,1)");
    g.addColorStop(0.78, "rgba(150,124,72,1)"); // the tube's brass lip
    g.addColorStop(0.9, "rgba(90,72,50,1)");
    g.addColorStop(1, "rgba(90,72,50,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2, 0, 2 * pi);
    c.fill();
  });
  canvas("duetCacheTag", 48, 64, (c, w, h) => {
    c.fillStyle = "#b9bcbd";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5b5f61";
    c.font = "bold 20px Arial";
    c.textAlign = "center";
    c.fillText("TB", w / 2, 30);
    c.font = "bold 11px Arial";
    c.fillText("4JX7", w / 2, 50);
    c.beginPath();
    c.arc(w / 2, 7, 3, 0, 2 * pi);
    c.fillStyle = "#3c3f40";
    c.fill();
  });
}

export function geocache() {
  canvases();
  shapes.duetHex ??= new T.CylinderGeometry(0.5, 0.5, 1, 6);

  // One clock for every rig, as in the brick stash.
  const st = { open: false, u: 0, last: -1 };
  const tick = (time) => {
    if (time === st.last) return;
    const dt = st.last < 0 ? 0 : min(0.1, max(0, time - st.last));
    st.last = time;
    st.u = st.open ? min(D, st.u + dt) : max(0, st.u - dt * 1.6);
  };
  const settled = () => (st.open ? st.u >= D : st.u <= 0);

  const q = new T.Quaternion(),
    e = new T.Euler(),
    one = new T.Vector3(1, 1, 1),
    s = new T.Vector3(),
    d = new T.Vector3(),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4);
  const arc = (from, to, k, lift) =>
    d.lerpVectors(from, to, k).setY(d.y + lift * sin(pi * k));
  // A point on the flange at angle δ from the bolt, around the lamp's axis.
  const onFlange = (delta, r, y = FLANGE) =>
    new T.Vector3(r * sin(delta), y, r * cos(delta));
  const hole = new T.Vector3(0, FLANGE, R);

  // The frame: the lamp's own centre, turned so +z runs out through the bolt.
  group(lamp.x, 0, lamp.z, A, () => {
    const C = new T.Vector3(0, 0.1795, R); // the cap's centre, screwed home

    // The hole under the cap, and the polished crescent of a hundred thumbs.
    plane(
      0,
      FLANGE + 0.0003,
      R,
      0.025,
      0.025,
      0xffffff,
      "duetCacheHole",
      0,
      -pi / 2,
    );
    ring(0, FLANGE + 0.0002, R, 0.0205, 0.0016, 0x9a8670, pi / 2, 0, "metal");

    // The cap: a hex too crisp for 1950s iron, with a carriage-bolt dome
    // where a real nut would show a thread, and a threaded stub below.
    const capRest = onFlange(-0.2, R, FLANGE + 0.0205).sub(C);
    rigs.push(
      animateParts(
        C.x,
        C.y,
        C.z,
        (m, time) => {
          tick(time);
          const u = st.u;
          let yaw = 0,
            flip = 0;
          if (u <= 0.9) {
            const k = smooth(u / 0.9);
            yaw = 4 * pi * k;
            d.set(0, 0.012 * k, 0);
          } else {
            const k = span(u, 0.9, 1.4);
            yaw = 4 * pi + 0.5 * k;
            flip = pi * k;
            arc(new T.Vector3(0, 0.012, 0), capRest, k, 0.025);
          }
          q.setFromEuler(e.set(flip, yaw, 0, "YXZ"));
          m.compose(d, q, one);
          return settled();
        },
        () => {
          add(
            "duetHex",
            C.x,
            C.y,
            C.z,
            0.034,
            0.033,
            0.034,
            nutTint,
            "white",
            0,
            0.21,
            0,
          );
          add("ball", C.x, C.y + 0.0165, C.z, 0.024, 0.008, 0.024, 0x7e6a54);
          ring(
            C.x,
            C.y + 0.0158,
            C.z,
            0.0148,
            0.0012,
            0xa49278,
            pi / 2,
            0,
            "metal",
          );
          add(
            "pole",
            C.x,
            C.y - 0.0265,
            C.z,
            0.016,
            0.02,
            0.016,
            0x8c7a5c,
            "white",
            0,
            0,
            0,
            "metal",
          );
          for (let k = 0; k < 5; k++)
            ring(
              C.x,
              C.y - 0.033 + k * 0.0032,
              C.z,
              0.0082,
              0.0009,
              0x6f6049,
              pi / 2,
            );
        },
      ),
    );

    // The travel bug: a rubber duck with a steel tag on a ball chain. It
    // hides in the tube until the cap is off, then hops out.
    const duckRest = onFlange(0.16, 0.236);
    const duckIn = hole.clone().sub(duckRest).setY(-0.03);
    rigs.push(
      animateParts(
        duckRest.x,
        duckRest.y,
        duckRest.z,
        (m, time) => {
          tick(time);
          const u = st.u;
          if (u < 1.3) {
            m.compose(duckIn, q.identity(), tiny);
            return settled();
          }
          const k = span(u, 1.3, 1.9);
          arc(duckIn, new T.Vector3(), k, 0.05);
          q.setFromEuler(
            e.set(0, (1 - k) * 2.5 + 0.12 * sin(u * 9) * (1 - k), 0),
          );
          m.compose(d, q, s.setScalar(0.4 + 0.6 * span(u, 1.3, 1.45)));
          return settled();
        },
        () =>
          group(duckRest.x, duckRest.y, duckRest.z, 0.15, () => {
            const yellow = 0xf2c230;
            add("ball", 0, 0.0055, -0.001, 0.017, 0.011, 0.014, yellow);
            add("ball", 0, 0.008, -0.008, 0.008, 0.008, 0.006, yellow); // tail
            add("ball", 0, 0.0135, 0.0045, 0.0095, 0.0095, 0.0095, yellow);
            add(
              "cap",
              0,
              0.0128,
              0.0102,
              0.006,
              0.004,
              0.004,
              0xe06a1c,
              "white",
              pi / 2,
            );
            for (const x of [-1, 1])
              add(
                "ball",
                x * 0.0033,
                0.0155,
                0.0078,
                0.0018,
                0.0018,
                0.0012,
                0x161412,
              );
            // The chain round its neck and the tag at its chest.
            ring(
              0,
              0.0105,
              0.0035,
              0.0052,
              0.0005,
              0xaeb2b3,
              pi / 2 - 0.3,
              0,
              "metal",
            );
            plane(
              0,
              0.0058,
              0.0081,
              0.0055,
              0.0072,
              0xffffff,
              "duetCacheTag",
              0,
              -0.25,
            );
          }),
      ),
    );

    // The golf pencil, pulled out after the duck and laid across the flange.
    const pencilRest = onFlange(-0.1, 0.246, FLANGE + 0.0028);
    const pencilIn = hole.clone().sub(pencilRest).setY(-0.03);
    rigs.push(
      animateParts(
        pencilRest.x,
        pencilRest.y,
        pencilRest.z,
        (m, time) => {
          tick(time);
          const u = st.u;
          if (u < 1.6) {
            m.compose(pencilIn, q.identity(), tiny);
            return settled();
          }
          const k = span(u, 1.6, 2.1);
          arc(pencilIn, new T.Vector3(), k, 0.04);
          q.setFromEuler(e.set((1 - k) * 1.4, (1 - k) * 0.8, 0));
          m.compose(d, q, s.setScalar(0.5 + 0.5 * span(u, 1.6, 1.75)));
          return settled();
        },
        () => {
          const a = onFlange(-0.1, 0.234, pencilRest.y),
            b = onFlange(-0.1, 0.254, pencilRest.y),
            t = onFlange(-0.1, 0.2595, pencilRest.y);
          line(a.x, a.y, a.z, b.x, b.y, b.z, 0.0028, 0x2f6b4a, "duetHex");
          line(b.x, b.y, b.z, t.x, t.y, t.z, 0.0028, 0xd9b98a, "cap");
          add("ball", t.x, t.y, t.z, 0.0016, 0.0016, 0.0016, 0x2b2b2d);
        },
      ),
    );

    // The log. First its fold over the edge of the foot, then each strip
    // down the outside of the iron as the roll passes it.
    const foldIn = 0.229;
    rigs.push(
      animateParts(
        0,
        FLANGE,
        foldIn,
        (m, time) => {
          tick(time);
          const k = span(st.u, 2.3, 2.7);
          m.compose(d.set(0, 0, 0), q.identity(), k ? s.set(1, 1, k) : tiny);
          return settled();
        },
        () =>
          plane(
            0,
            FLANGE + 0.0006,
            (foldIn + OUT) / 2,
            W,
            OUT - foldIn,
            paper,
            "white",
            0,
            -pi / 2,
          ),
      ),
    );
    // How far down the roll has come: TOP when it reaches the edge, the
    // last strip's bottom when it is done.
    const rollY = (u) => TOP - rows * RH * span(u, 2.7, 4.4);
    entries.forEach((entry, j) => {
      const top = TOP - j * RH,
        last = j === rows - 1,
        left = -W / 2;
      rigs.push(
        animateParts(
          last ? left : 0,
          top,
          OUT,
          (m, time) => {
            tick(time);
            const ky = clamp((top - rollY(st.u)) / RH);
            // The visitor's own line is written left to right once the roll
            // is down.
            const kx = last ? span(st.u, 4.4, 5.2) : 1;
            m.compose(
              d.set(0, 0, 0),
              q.identity(),
              ky && kx ? s.set(kx, ky, 1) : tiny,
            );
            return settled();
          },
          () =>
            plane(0, top - RH / 2, OUT, W, RH, 0xffffff, "duetCacheLog" + j),
        ),
      );
    });
    // The roll itself, travelling out of the tube, over the edge and down.
    const rollR = 0.0042;
    const inTube = new T.Vector3(0, -0.03, 0),
      risen = new T.Vector3(0, 0.014, 0),
      atEdge = new T.Vector3(0, -0.0005 - rollR * 0.6, OUT + rollR - R);
    rigs.push(
      animateParts(
        0,
        FLANGE,
        R,
        (m, time) => {
          tick(time);
          const u = st.u;
          if (u < 2.0) {
            m.compose(inTube, q.identity(), tiny);
            return settled();
          }
          if (u < 2.35) d.lerpVectors(inTube, risen, span(u, 2.0, 2.35));
          else if (u < 2.7) arc(risen, atEdge, span(u, 2.35, 2.7), 0.006);
          else d.copy(atEdge).setY(rollY(u) - FLANGE - rollR * 0.6);
          const spin = u < 2.7 ? 0 : (TOP - rollY(u)) / rollR;
          const thin = 1 - 0.45 * span(u, 2.7, 4.4);
          q.setFromEuler(e.set(spin, 0, 0));
          m.compose(d, q, s.set(1, thin, thin));
          return settled();
        },
        () => {
          add(
            "pole",
            0,
            FLANGE,
            R,
            2 * rollR,
            W,
            2 * rollR,
            paper,
            "white",
            0,
            0,
            pi / 2,
          );
          ring(
            -W / 2 + 0.002,
            FLANGE,
            R,
            rollR + 0.0004,
            0.0006,
            0xb8463a,
            0,
            pi / 2,
          );
        },
      ),
    );

    let found = false;
    const use = (audio) => {
      st.open = !st.open;
      for (const rig of rigs) rig.asleep = false;
      if (st.open) {
        audio?.toy?.(
          "crank",
          [
            [52, 0.1],
            [54, 0.1],
            [52, 0.1],
            [55, 0.1],
            [53, 0.12],
            [56, 0.16],
          ],
          0.09,
        );
        setTimeout(() => audio?.toy?.("pop", [[88, 0.2]], 0.16), 900);
        setTimeout(() => audio?.toy?.("pop", [[98, 0.12]], 0.12), 1500);
        setTimeout(
          () =>
            audio?.toy?.(
              "comb",
              [
                [76, 0.1],
                [79, 0.1],
                [83, 0.25],
              ],
              0.08,
            ),
          2700,
        );
        if (!found) {
          found = true;
          worked.listen?.("egg", {
            id: "geocache",
            name: "Hudson Line OK",
            line: "Counted nine bolts on the foot of the lamp outside 50, unscrewed the odd one and found a geocache: a damp log back to 2014, a pencil stub and Ducky the Explorer, a travel bug. Signed it: Sal? (no, still looking).",
          });
        }
      } else
        audio?.toy?.(
          "crank",
          [
            [55, 0.1],
            [53, 0.1],
            [52, 0.14],
          ],
          0.08,
        );
    };
    touch(
      0,
      0.18,
      R,
      0.03,
      1.75,
      () =>
        st.open
          ? "Roll up the log and screw the bolt back"
          : "Open the geocache",
      use,
    );
    globalThis.__duetGeocache = {
      open: () => !st.open && use(),
      close: () => st.open && use(),
      st,
    };
  });
}
