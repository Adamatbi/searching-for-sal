// A tin-can telephone across the party wall between 48 and 50 Perry, up on
// the third floor. Ari's back window at 48 and Gia and Gita's front-corner
// window at 50 sit less than two metres apart, either side of the two
// downpipes, so somebody punched a hole in the bottom of two soup cans,
// threaded kitchen string through, tied a paper clip inside each so the
// knot can't pull out, and ran it sill to sill in front of the pipes.
// Between calls each can stands upside down on its sill, the string coming
// out of the top. The labels are upside down too, as cans on a sill are,
// but the names written on in marker were added afterwards, right way up.
// Gia calls chess moves along it after dark; a twist of paper with one on
// it is tied on to the string, past the middle, nearer the Perry.
// The string sags a little and hums in the wind.
// Talk into a can and a kink runs down the string; the far can jitters,
// is picked up and turned to an ear, and a smaller kink comes back.
import * as T from "three";
import { add, ring, canvas, group, animateParts, pi } from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { swing } from "./washline.js";

const { sin, exp, min, max, abs } = Math;

// In 48's frame (x along the frontage toward 50, +z toward the street,
// y from the third floor's level). The sill tops sit at 0.435; the cans
// stand on the front lip, at z 0.34, clear of both downpipes (fronts at
// 0.311, at x 4.816 and 5.184).
const sill = 0.435,
  cz = 0.34,
  r = 0.033,
  tall = 0.1,
  cans = [3.8, 5.56];

function paint() {
  // The labels are drawn the way the factory printed them; standing on
  // their lids, they read upside down. The marker names are written later
  // by whoever owns the can, the right way up.
  const label = (name, bg, band, ink, brand, kind, owner, hand) =>
    canvas(name, 512, 192, (c, w, h) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w, h);
      c.rotate(pi);
      c.fillStyle = band;
      c.fillRect(0, h * 0.7, w, h * 0.3);
      c.fillRect(0, 0, w, h * 0.08);
      c.fillStyle = ink;
      c.textAlign = "center";
      c.font = "bold italic 46px Georgia, serif";
      c.fillText(brand, w * 0.5, h * 0.42);
      c.font = "bold 28px Georgia, serif";
      c.fillText(kind, w * 0.5, h * 0.64);
      c.fillStyle = bg;
      c.font = "bold 18px Helvetica, sans-serif";
      c.fillText("CONDENSED  ·  NET WT 10¾ OZ", w * 0.5, h * 0.9);
      c.restore();
      // The name in marker, a little round from the front, right way up.
      write(c, owner, w * 0.8, h * 0.89, {
        who: hand,
        px: 26,
        tool: "marker",
        color: "#1d1d1d",
        align: "center",
      });
    });
  label(
    "duetTinCanA",
    "#f4efe2",
    "#b8262b",
    "#b8262b",
    "Harbor Girl",
    "TOMATO SOUP",
    "ARI",
    "ari",
  );
  label(
    "duetTinCanB",
    "#e9e3c6",
    "#2f5e3a",
    "#2f5e3a",
    "Pilgrim Kitchen",
    "BEAN & BACON",
    "G + G",
    "gia",
  );
  canvas("duetTinCanNote", 96, 48, (c, w, h) => {
    c.fillStyle = "#efe8d6";
    c.fillRect(0, 0, w, h);
    write(c, "Nf3", w * 0.5, h * 0.7, {
      who: "gia",
      px: 28,
      tool: "pencil",
      color: "#3a3a44",
      align: "center",
    });
  });
}

// One soup can standing on its lid, base at the origin, its own label.
function can(map) {
  const tin = 0xc9c7c0;
  add(
    "pole",
    0,
    tall / 2,
    0,
    2 * r,
    tall,
    2 * r,
    tin,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    0,
    tall / 2,
    0,
    2 * r + 0.0012,
    tall * 0.78,
    2 * r + 0.0012,
    0xffffff,
    map,
    0,
    pi,
    0,
  );
  // The rolled rims, top and bottom, and the ridges of the body.
  for (const y of [0.002, tall - 0.002])
    ring(0, y, 0, r + 0.0006, 0.0018, tin, pi / 2, 0, "metal");
  // The base, now on top, with the hole punched through it and the string's
  // knot, and the paper clip just showing under the open lip.
  add(
    "pole",
    0,
    tall - 0.0005,
    0,
    2 * r - 0.002,
    0.002,
    2 * r - 0.002,
    0xb4b2aa,
    "white",
    0,
    0,
    0,
    "metal",
  );
  ring(0, tall + 0.0006, 0, 0.008, 0.0012, 0x9e9c95, pi / 2, 0, "metal");
  add("ball", 0, tall + 0.001, 0, 0.005, 0.004, 0.005, 0xe8e0cc);
  add(
    "box",
    0.012,
    0.0035,
    0.018,
    0.014,
    0.0009,
    0.004,
    0xd8dade,
    "white",
    0,
    0.4,
    0,
    "metal",
  );
}

export function tinCanPhone() {
  paint();
  const st = { now: 0, at: null, from: 0, audio: null, answered: false };
  const S = new T.Vector3(),
    E = new T.Vector3(),
    D = new T.Vector3(),
    X = new T.Vector3(1, 0, 0),
    q = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    C = new T.Matrix4(),
    e = new T.Euler(0, 0, 0, "YXZ");

  // What each can is doing 's' seconds after somebody spoke into can
  // 'st.from'. Returns [rock about x, rock about z, lift, pull in, tilt].
  const ease = (a, b, t) => {
    const k = min(1, max(0, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const jitter = (s, t0, g) =>
    s > t0 && s < t0 + 0.6 ? g * exp(-7 * (s - t0)) * sin(55 * (s - t0)) : 0;
  function canPose(i, time, m) {
    const s = st.at === null ? -1 : time - st.at;
    const near = i === st.from;
    let rx = 0,
      rz = 0,
      up = 0;
    if (s >= 0) {
      if (near) {
        rz = jitter(s, 0, 0.1) + jitter(s, 2.95, 0.07);
        rx = jitter(s, 0.05, 0.05);
      } else {
        rz = jitter(s, 0.95, 0.16);
        rx = jitter(s, 1.0, 0.08);
        up = ease(1.5, 2.05, s) * (1 - ease(3.7, 4.3, s));
      }
    }
    // Lift it, swing its open end round to the window, and draw it in a
    // little toward whoever answers.
    A.makeTranslation(0, 0.07 * up + 0.05, -0.06 * up);
    e.set((pi / 2) * up + rx, 0, rz);
    B.makeRotationFromEuler(e);
    m.copy(A)
      .multiply(B)
      .multiply(C.makeTranslation(0, -0.05, 0));
    return s;
  }
  // Where the string leaves each can's bottom, in the group frame.
  const ends = [new T.Vector3(), new T.Vector3()],
    mats = [new T.Matrix4(), new T.Matrix4()];
  let stamp = -1;
  function settle(time) {
    if (time === stamp) return;
    stamp = time;
    st.now = time;
    for (const i of [0, 1]) {
      canPose(i, time, mats[i]);
      ends[i].set(0, tall + 0.001, 0).applyMatrix4(mats[i]);
      ends[i].x += cans[i];
      ends[i].y += sill;
      ends[i].z += cz;
    }
    const s = st.at === null ? -1 : time - st.at;
    // The answer: a second, lower chirp as the far can comes up.
    if (s > 2.15 && !st.answered) {
      st.answered = true;
      st.audio?.toy?.(
        "comb",
        [
          [86, 1],
          [83, 1],
          [88, 1.4],
        ],
        0.075,
      );
    }
    if (s > 5) st.at = null;
  }
  // The string at 't' (0 at Ari's can, 1 at the Perry's), with the talk
  // running along it.
  const sag = 0.016;
  function stringAt(t, time, out) {
    out.lerpVectors(ends[0], ends[1], t);
    const bow = 4 * t * (1 - t);
    out.y -= sag * bow;
    // Hum: the whole span swings with the wind gusts, and a faint quick
    // shiver in the middle.
    const w = swing(time);
    out.z += 0.03 * w * bow;
    out.y += 0.004 * abs(w) * sin(41 * time) * sin(2 * pi * t);
    if (st.at === null) return out;
    const s = time - st.at;
    const go = st.from === 0 ? t : 1 - t;
    let k = 0;
    // Out along the string, then back, smaller.
    if (s > 0.2 && s < 1.05) {
      const c = (s - 0.2) / 0.75;
      k += 0.022 * exp(-(((go - c) / 0.05) ** 2));
    }
    if (s > 2.25 && s < 3.05) {
      const c = 1 - (s - 2.25) / 0.7;
      k += 0.011 * exp(-(((go - c) / 0.05) ** 2));
    }
    out.y += k * min(1, 10 * t * (1 - t));
    return out;
  }

  group(-4, 7.25, -8, pi / 2, () => {
    // The two cans, each on its own sill, pivoting at its rim.
    ["duetTinCanA", "duetTinCanB"].forEach((map, i) => {
      animateParts(
        cans[i],
        sill,
        cz,
        (m, time) => {
          settle(time);
          m.copy(mats[i]);
          return false;
        },
        () => group(cans[i], sill, cz, 0, () => can(map)),
        14,
      );
    });
    // The string, in short lengths that each follow the curve.
    settle(0);
    const n = 26,
      P = [];
    for (let j = 0; j <= n; j++) P.push(stringAt(j / n, 0, new T.Vector3()));
    for (let j = 0; j < n; j++) {
      const p0 = P[j],
        L = p0.distanceTo(P[j + 1]);
      const t0 = j / n,
        t1 = (j + 1) / n;
      animateParts(
        p0.x,
        p0.y,
        p0.z,
        (m, time) => {
          settle(time);
          stringAt(t0, time, S);
          stringAt(t1, time, E);
          D.subVectors(E, S);
          const len = D.length();
          q.setFromUnitVectors(X, D.normalize());
          one.set(len / L, 1, 1);
          m.compose(S.sub(p0), q, one);
          return false;
        },
        () =>
          add(
            "pole",
            p0.x + L / 2,
            p0.y,
            p0.z,
            0.0014,
            L,
            0.0014,
            0xe6dec8,
            "white",
            0,
            0,
            -pi / 2,
          ),
        14,
      );
    }
    // A twist of paper tied on past the middle: Gia's last move.
    const tn = 0.62,
      N0 = stringAt(tn, 0, new T.Vector3()),
      N = new T.Vector3();
    animateParts(
      N0.x,
      N0.y,
      N0.z,
      (m, time) => {
        settle(time);
        stringAt(tn, time, N);
        m.makeRotationZ(0.25 * swing(time + 0.7));
        m.setPosition(N.sub(N0));
        return false;
      },
      () => {
        add("ball", N0.x, N0.y - 0.002, N0.z, 0.009, 0.006, 0.009, 0xe6dec8);
        add(
          "plane",
          N0.x,
          N0.y - 0.018,
          N0.z + 0.001,
          0.024,
          0.012,
          0,
          0xffffff,
          "duetTinCanNote",
          0,
          0,
          0.06,
          "label",
        );
      },
      14,
    );
    // Speak into either can.
    cans.forEach((x, i) =>
      touch(
        x,
        sill + tall / 2,
        cz,
        0.05,
        1.1,
        () => "Talk into the can",
        (audio) => {
          st.at = st.now;
          st.from = i;
          st.answered = false;
          st.audio = audio;
          audio?.toy?.(
            "comb",
            [
              [79, 1],
              [83, 1],
              [81, 1.4],
            ],
            0.07,
          );
          if (!st.seen) {
            st.seen = true;
            worked.listen?.("egg", {
              id: "tin-can-phone",
              name: "Kindly hold the line",
              line: "Two soup cans and a length of kitchen string run sill to sill from Ari's window at 48 to Gia and Gita's at the Perry. After dark Gia calls her chess moves along it, and Ari hums back.",
            });
          }
        },
        () => st.at === null,
      ),
    );
  });
}
