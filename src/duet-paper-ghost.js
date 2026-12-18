// A paper ghost in Mina Adler's window. Her granddaughter Tess was in last
// week for her turn in the green coat, and two days before Halloween the
// ghost she made that afternoon is still hanging in the left-hand window of
// the second floor at 48: a square of Mina's pattern tissue over a ball of
// cotton wadding, tied at the neck with the pink silk Mina used for TESS on
// the coat's name tape, hung by a basting thread from the bottom rail of the
// venetian blind. The tissue still carries its printing, so the ghost says
// CUT 2 down one side. Tess signed it in felt tip and gave it big eyes.
// The radiator's warm air turns it slowly on its thread, so from the street
// it is sometimes looking out and sometimes looking back into the room.
// Four bats cut from black felt scraps are taped to the lower sash with
// masking tape, eyes in tailor's chalk; one is taped upside down, because
// that is how bats hang. Blow on the ghost and it spins and flutters, winds
// its thread up, and turns back.
import * as T from "three";
import {
  add,
  plane,
  line,
  ring,
  group,
  animateParts,
  shapes,
  canvas,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, exp, min, max, abs } = Math;

// 48 Hudson (A. SCHULTE) is the west building centred on z = -8 (block.js:
// group(-4, 0, 2 - 10 i, pi / 2) with i = 1). Mina's floor is the second,
// at top = 4.1, and its left window (seen from the street) is the bay at
// local x = -3.23 (addresses.js). Its venetian blind comes down to 2.159,
// the bottom rail at z = -0.225 (sashes.js, 11 slats of 0.031).
const anchor = { y: 2.144, z: -0.235 },
  // From the knot on the rail to the crown of the head, then the neck.
  thread = 0.1,
  crown = 0.095,
  neckY = anchor.y - thread - crown;

const tissue = 0xf4eee0,
  felt = 0x1c1a20,
  chalk = 0xf2efe6,
  maskingTape = 0xe7d6a3,
  pink = 0xe27ea0;

// A lathe of the profile, then gathered into folds around it. The folds
// deepen towards the hem, and the hem itself rises and falls with them.
function drape(key, profile, folds, amp, hem) {
  if (shapes[key]) return;
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    56,
  );
  const p = g.attributes.position,
    uv = g.attributes.uv;
  const bottom = profile.at(-1)[1];
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j);
    const phi = Math.atan2(x, z),
      a = amp(y),
      wave = cos(folds * phi + 0.7) + 0.35 * cos(2 * folds * phi + 2.1);
    const s = 1 + a * wave;
    let Y = y;
    if (hem && y < bottom + 0.04) Y += hem * wave * (1 - (y - bottom) / 0.04);
    p.setXYZ(j, x * s, Y, z * s);
    uv.setY(j, 1 - uv.getY(j));
  }
  g.computeVertexNormals();
  shapes[key] = g;
}

function geometry() {
  // Head cap: tissue over the wadding, from the crown, round the ball and
  // pinched in to the neck, where it is gathered tight under the silk.
  const cap = [];
  for (let k = 0; k <= 9; k++) {
    const a = (k / 9) * (pi / 2);
    cap.push([0.052 * sin(a) + (k ? 0 : 0.0005), 0.045 + 0.052 * cos(a)]);
  }
  cap.push(
    [0.05, 0.03],
    [0.042, 0.017],
    [0.028, 0.007],
    [0.018, 0.0],
    [0.022, -0.008],
    [0.03, -0.014],
  );
  drape(
    "duetGhostCap",
    cap,
    7,
    (y) => 0.32 * max(0, min(1, (0.03 - y) / 0.035)),
    0,
  );
  // The skirt, from just above the tie out to a loose, uneven hem.
  const skirt = [
    [0.016, 0.001],
    [0.027, -0.01],
    [0.05, -0.035],
    [0.07, -0.075],
    [0.088, -0.125],
    [0.101, -0.18],
    [0.11, -0.228],
    [0.113, -0.24],
  ];
  drape(
    "duetGhostSkirt",
    skirt,
    7,
    (y) => 0.06 + 0.12 * min(1, -y / 0.2),
    0.012,
  );

  // The tissue's own printing, and Tess's name in felt tip. u runs round
  // from the front (towards the street), v from the neck down to the hem.
  canvas("duetGhostTissue", 512, 256, (c, w, h) => {
    c.fillStyle = "#f4eee0";
    c.fillRect(0, 0, w, h);
    const r = variation(2910);
    // Faint fibres and a crease or two.
    for (let j = 0; j < 260; j++) {
      c.fillStyle = `rgba(150,130,100,${0.04 + 0.05 * r()})`;
      c.fillRect(r() * w, r() * h, 1 + 3 * r(), 1);
    }
    c.strokeStyle = "rgba(130,112,90,0.18)";
    c.lineWidth = 2;
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(r() * w, 0);
      c.lineTo(r() * w, h);
      c.stroke();
    }
    // The pattern's cutting line, notches and grain arrow, on the left side.
    c.strokeStyle = "rgba(92,78,64,0.75)";
    c.fillStyle = "rgba(92,78,64,0.78)";
    c.lineWidth = 2.5;
    c.setLineDash([10, 7]);
    c.beginPath();
    c.moveTo(150, 30);
    c.bezierCurveTo(170, 90, 160, 170, 182, 250);
    c.stroke();
    c.setLineDash([]);
    for (const y of [80, 150]) {
      c.beginPath();
      c.moveTo(160 + y * 0.1, y);
      c.lineTo(176 + y * 0.1, y - 9);
      c.lineTo(176 + y * 0.1, y + 9);
      c.closePath();
      c.fill();
    }
    c.save();
    c.translate(330, 150);
    c.rotate(-0.08);
    c.font = "bold 34px Courier";
    c.textAlign = "center";
    c.fillText("CUT 2", 0, 0);
    c.font = "18px Courier";
    c.fillText("FOLD  5⁄8", 0, 30);
    c.restore();
    c.fillRect(270, 196, 120, 2);
    c.beginPath();
    c.moveTo(262, 197);
    c.lineTo(274, 191);
    c.lineTo(274, 203);
    c.fill();
    // TESS, in purple felt tip, on the front, a little to her left.
    c.fillStyle = "#5b3a8a";
    c.font = 'bold 38px "Comic Sans MS", "Chalkboard SE", sans-serif';
    c.textAlign = "center";
    for (const x of [470, 470 - w]) {
      c.save();
      c.translate(x, 196);
      c.rotate(0.06);
      c.fillText("TESS", 0, 0);
      c.restore();
    }
  });

  // A bat, wings out, cut from felt with pinking shears: the outline is the
  // geometry's own, so it holds its shape at the far side of the street.
  if (!shapes.duetFeltBat) {
    const s = new T.Shape();
    s.moveTo(0, 0.18);
    s.lineTo(0.05, 0.3);
    s.lineTo(0.08, 0.16);
    s.quadraticCurveTo(0.3, 0.26, 0.5, 0.42);
    s.quadraticCurveTo(0.46, 0.22, 0.48, 0.06);
    s.quadraticCurveTo(0.4, 0.12, 0.36, 0.0);
    s.quadraticCurveTo(0.28, 0.08, 0.22, -0.06);
    s.quadraticCurveTo(0.14, 0.02, 0.06, -0.2);
    s.lineTo(0, -0.12);
    s.lineTo(-0.06, -0.2);
    s.quadraticCurveTo(-0.14, 0.02, -0.22, -0.06);
    s.quadraticCurveTo(-0.28, 0.08, -0.36, 0.0);
    s.quadraticCurveTo(-0.4, 0.12, -0.48, 0.06);
    s.quadraticCurveTo(-0.46, 0.22, -0.5, 0.42);
    s.quadraticCurveTo(-0.3, 0.26, -0.08, 0.16);
    s.lineTo(-0.05, 0.3);
    s.closePath();
    shapes.duetFeltBat = new T.ShapeGeometry(s, 6);
  }
  if (!shapes.duetChalkDot) shapes.duetChalkDot = new T.CircleGeometry(0.5, 12);
}

// One bat flat on the inside of the glass, facing the street (+z), with
// chalk eyes on the street side and a strip of tape across each wing.
function bat(x, y, size, roll, flip) {
  group(x, y, -0.004, 0, () => {
    add(
      "duetFeltBat",
      0,
      0,
      0,
      size,
      size,
      1,
      felt,
      "white",
      0,
      0,
      roll + (flip ? pi : 0),
      "velvet",
    );
    const turn = (u, v) => {
      const a = roll + (flip ? pi : 0);
      return [u * cos(a) - v * sin(a), u * sin(a) + v * cos(a)];
    };
    for (const s of [-1, 1]) {
      const [ex, ey] = turn(s * 0.035 * size, 0.19 * size);
      add(
        "duetChalkDot",
        ex,
        ey,
        0.0012,
        0.06 * size,
        0.06 * size,
        1,
        chalk,
        "white",
      );
      const [tx, ty] = turn(s * 0.33 * size, 0.18 * size);
      plane(
        tx,
        ty,
        -0.0012,
        0.05 * size * 2.2,
        0.16 * size,
        maskingTape,
        "white",
        0,
        0,
        roll + s * 0.5,
      );
    }
  });
}

export function paperGhost() {
  geometry();
  const state = {
    last: 0,
    blown: -100,
    seen: false,
    time: -1,
    m: new T.Matrix4(),
    skirt: new T.Matrix4(),
  };
  const A = new T.Matrix4(),
    B = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler();
  // Everything the two moving parts share, worked out once a frame.
  function think(time) {
    if (time === state.time) return;
    state.time = time;
    state.last = time;
    const u = time - state.blown,
      puff = u >= 0 && u < 40 ? 1 : 0;
    // The thread twists and untwists in the radiator's draught.
    let spin =
      0.95 * sin(0.19 * time) +
      0.45 * sin(0.47 * time + 1.3) +
      0.15 * sin(1.1 * time + 0.4);
    // A breath sends it round about once, the thread winds up and turns it back.
    if (puff) spin += 7.5 * exp(-0.16 * u) * sin(0.95 * u);
    // A small pendulum off the rail, and a big one just after a breath.
    let tx = 0.018 * sin(0.7 * time + 0.5),
      tz = 0.014 * sin(0.53 * time + 2.2);
    if (puff) {
      tx += -0.32 * exp(-0.55 * u) * sin(5.4 * u);
      tz += 0.08 * exp(-0.6 * u) * sin(5.1 * u + 0.8);
    }
    // The window is 23 cm off: towards the glass (tx < 0) the hem meets the
    // pane and comes back, so that side is held short.
    if (tx < 0) tx = -0.1 * Math.tanh(-tx / 0.1);
    // Whole ghost: swing about the knot, then turn on the thread.
    const drop = thread + crown;
    E.set(tx, 0, tz, "XYZ");
    state.m
      .makeTranslation(0, drop, 0)
      .multiply(A.makeRotationFromEuler(E))
      .multiply(B.makeTranslation(0, -drop, 0))
      .multiply(A.makeRotationY(spin));
    // The skirt lags the head a little and flutters about the tie.
    let lag = 0.08 * sin(0.9 * time + 0.6),
      fx = 0.025 * sin(1.3 * time),
      fz = 0.02 * sin(1.7 * time + 1);
    if (puff) {
      const f = exp(-0.7 * u);
      lag += -0.5 * exp(-0.3 * u) * sin(0.95 * u - 0.5);
      fx += 0.1 * f * sin(15 * u);
      fz += 0.13 * f * sin(12.5 * u + 1.1);
    }
    E.set(fx, lag, fz, "YXZ");
    Q.setFromEuler(E);
    state.skirt.copy(state.m).multiply(A.makeRotationFromQuaternion(Q));
  }

  // Building and window: 48's left-hand bay on Mina's floor.
  group(-4, 0, -8, pi / 2, () =>
    group(-3.23, 4.1, 0, 0, () => {
      const z = anchor.z;
      // The basting thread's knot on the blind's bottom rail.
      add("ball", 0, anchor.y - 0.001, z, 0.004, 0.004, 0.004, 0xeeeae0);
      animateParts(
        0,
        neckY,
        z,
        (m, time) => {
          think(time);
          m.copy(state.m);
          return false;
        },
        () => {
          // Thread, wadding under the tissue, the tissue cap and the tie.
          line(
            0,
            anchor.y - 0.002,
            z,
            0,
            neckY + crown - 0.002,
            z,
            0.0007,
            0xeeeae0,
          );
          add("ball", 0, neckY + 0.045, z, 0.1, 0.1, 0.1, 0xf6f2e8);
          add("duetGhostCap", 0, neckY, z, 1, 1, 1, tissue, "white");
          for (let k = 0; k < 2; k++)
            ring(
              0,
              neckY + 0.001 - 0.003 * k,
              z,
              0.02,
              0.0012,
              pink,
              pi / 2,
              0.1 * k,
            );
          // A bow's two loops and its tails at the front of the neck.
          for (const s of [-1, 1]) {
            add(
              "ball",
              s * 0.011,
              neckY + 0.002,
              z + 0.02,
              0.012,
              0.006,
              0.003,
              pink,
              "white",
              0,
              0,
              s * 0.4,
            );
            line(
              s * 0.003,
              neckY,
              z + 0.02,
              s * 0.007,
              neckY - 0.022,
              z + 0.024,
              0.0008,
              pink,
            );
          }
          // Felt-tip eyes, big and a little uneven, and an O for a mouth.
          for (const [s, h] of [
            [-1, 0.024],
            [1, 0.021],
          ]) {
            const a = s * 0.33,
              y = neckY + 0.052,
              r = 0.0525;
            add(
              "ball",
              r * sin(a),
              y,
              z + r * cos(a),
              0.015,
              h,
              0.004,
              0x111015,
              "white",
              -0.1,
              a,
              0,
            );
          }
          ring_(0, neckY + 0.026, z + 0.0505, 0.007);
        },
        20,
      );
      animateParts(
        0,
        neckY,
        z,
        (m, time) => {
          think(time);
          m.copy(state.skirt);
          return false;
        },
        () =>
          add(
            "duetGhostSkirt",
            0,
            neckY,
            z,
            1,
            1,
            1,
            0xffffff,
            "duetGhostTissue",
          ),
        20,
      );

      // Felt bats on the upper panes of the lower sash, flying in from the
      // right; the second from the left hangs upside down.
      bat(-0.43, 1.21, 0.15, 0.18, false);
      bat(-0.02, 1.29, 0.12, 0.05, true);
      bat(0.36, 1.17, 0.13, -0.12, false);
      bat(0.47, 1.36, 0.09, -0.3, false);
    }),
  );

  // An O drawn in felt tip: a short dark ring facing out from the head.
  function ring_(x, y, z, r) {
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * 2 * pi,
        b = ((j + 1) / 10) * 2 * pi;
      line(
        x + r * cos(a),
        y + r * sin(a),
        z,
        x + r * cos(b),
        y + r * sin(b),
        z,
        0.0013,
        0x111015,
      );
    }
  }

  // Inside the room you can reach the ghost from the floor; at 7 cm from
  // the sill. Touch point at the head, in world coordinates.
  const head = { x: -4 + anchor.z, y: 4.1 + neckY + 0.03, z: -8 + 3.23 };
  touch(
    head.x,
    head.y,
    head.z,
    0.09,
    1.3,
    () => "Blow on the ghost",
    (audio) => {
      const u = state.last - state.blown;
      if (u >= 0 && u < 1.2) return;
      state.blown = state.last;
      // A music box going "oooo", down and back up a little.
      audio?.toy?.(
        "comb",
        [
          [76, 1],
          [75, 1],
          [74, 1],
          [73, 2],
          [71, 1],
          [76, 3],
        ],
        0.17,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "paper-ghost",
          name: "Cut 2",
          line: "Blew on the paper ghost in Mina Adler’s window at 48. Her granddaughter Tess made it from a square of pattern tissue, so it still says CUT 2, and tied it at the neck with the pink silk from her name on the green coat.",
        });
      }
    },
  );
}
