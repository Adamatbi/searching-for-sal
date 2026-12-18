// Steam on the glass at Village Coffee. The pane beside the door, nearest the
// espresso bar, mists over from the bottom up on cold mornings: the wand, the
// queue and the warm room against October glass. Somebody on the bar keeps a
// game of tic-tac-toe going in it with whoever stops outside. You point at a
// square through the glass, they lean over the pastry case and draw your O
// for you with a fingertip, look at the board for a moment and answer with an
// X. Every finished game gets a little drawing beside it: a cat for a cat's
// game, a cup of coffee when the bar wins, a heart when you do. A wave asks
// for another game, and a sleeve wipes the board.
//
// Lower down, older and half misted over again, is a face a small child drew
// while waiting for a cocoa. Water gathers along every stroke and runs.
//
// The drawing is on the inside of the pane, so the street sees it mirrored.
// Every mark here is symmetric enough that nobody minds.
import { animateParts, canvas, group, pi, plane, section } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

// Village Coffee, 48 Hudson, in the shop's own frame as block.js builds it
// (group(-4, 0, -8, pi / 2)): local +x runs along the street towards the
// north end of the shop, local +z towards the street. The shopfront glass is
// at z 0. The left bay runs from x -4.5 to -0.655 with mullions at its
// thirds, so the pane beside the door spans x -1.937 to -0.655, and its sill
// rail is at y 0.5. The counter's front end stands at x -2.48, z -0.88.
const W = 600,
  H = 520;
const left = -1.891,
  wide = 1.19,
  top = 1.54,
  tall = 1.04;
const X = (u) => left + (u / W) * wide;
const Y = (v) => top - (v / H) * tall;

// The board, in canvas units (one unit is two millimetres).
const gx = 348,
  gy = 180,
  cell = 44;
const centre = (k) => [
  gx + ((k % 3) - 1) * cell,
  gy + (Math.floor(k / 3) - 1) * cell,
];

// Three games, played in turn. 'pre' is the board when the game is found,
// then O and X take turns from 'moves'. The last game ends on your O.
const games = [
  {
    pre: [
      ["X", 4],
      ["O", 0],
      ["X", 2],
    ],
    moves: [6, 3, 5, 7, 1, 8],
    end: "cat",
  },
  { pre: [["X", 4]], moves: [1, 0, 8, 6, 3, 2], end: "cup", line: [2, 6] },
  { pre: [["X", 4]], moves: [0, 5, 3, 8, 6], end: "heart", line: [0, 6] },
];

const FOG = "230,235,236";

// The mist itself, in design units. Thick at the sill and toward the
// espresso bar, thinning to a ragged edge about a third of the way up.
function fog(c) {
  const r = variation(4817);
  const edge = (u) =>
    92 +
    22 * Math.sin(u * 0.021 + 1.3) +
    11 * Math.sin(u * 0.067 + 0.4) +
    6 * Math.sin(u * 0.19) +
    0.07 * u;
  c.save();
  c.beginPath();
  c.moveTo(0, H);
  for (let u = 0; u <= W; u += 6) c.lineTo(u, edge(u));
  c.lineTo(W, H);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 40, 0, H);
  g.addColorStop(0, `rgba(${FOG},0)`);
  g.addColorStop(0.22, `rgba(${FOG},0.34)`);
  g.addColorStop(0.55, `rgba(${FOG},0.56)`);
  g.addColorStop(1, `rgba(${FOG},0.7)`);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // Denser on the side nearest the bar, and along the cold frame.
  const s = c.createLinearGradient(0, 0, W, 0);
  s.addColorStop(0, `rgba(${FOG},0.2)`);
  s.addColorStop(0.07, `rgba(${FOG},0.08)`);
  s.addColorStop(0.45, `rgba(${FOG},0)`);
  s.addColorStop(0.95, `rgba(${FOG},0)`);
  s.addColorStop(1, `rgba(${FOG},0.14)`);
  c.fillStyle = s;
  c.fillRect(0, 0, W, H);
  // Beads of condensation, larger and closer together low down.
  for (let i = 0; i < 2600; i++) {
    const u = r(0, W),
      v = r(40, H),
      low = (v - 40) / (H - 40),
      rad = 0.5 + r() * (0.7 + 1.6 * low * low);
    if (v - rad < edge(u)) continue;
    c.fillStyle = `rgba(250,252,252,${(0.12 + 0.3 * r()).toFixed(3)})`;
    c.beginPath();
    c.arc(u, v, rad, 0, pi * 2);
    c.fill();
  }
  // Runs where the beads got heavy on their own and slid to the sill.
  for (let i = 0; i < 7; i++) {
    const u = r(14, W - 14),
      v = r(edge(u) + 50, H - 90);
    run(c, u, v, H - v, r);
  }
  c.restore();
}

// A clear run down the mist, wavering a little, with the drop at its foot.
function run(c, u, v, length, r, amount = 1) {
  if (length < 2) return;
  const sway = r(-1, 1);
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.strokeStyle = `rgba(0,0,0,${0.85 * amount})`;
  c.lineWidth = 2.4 + r();
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(u, v);
  const end = v + length;
  for (let y = v; y <= end; y += 4)
    c.lineTo(u + sway * Math.sin((y - v) * 0.05) * 1.6, y);
  c.stroke();
  c.restore();
  if (amount > 0.4) {
    c.fillStyle = "rgba(252,253,253,0.72)";
    c.beginPath();
    c.arc(u + sway * Math.sin(length * 0.05) * 1.6, end, 2.6, 0, pi * 2);
    c.fill();
  }
}

// A fingertip drawn through the mist: water pushed into a bright rim, then the
// glass wiped almost clear inside it. 'p' is how much of the path is drawn.
function finger(c, pts, p, width = 10, amount = 1) {
  if (p <= 0) return null;
  let total = 0;
  const lengths = [0];
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lengths.push(total);
  }
  const goal = total * Math.min(1, p);
  const path = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (lengths[i] <= goal) path.push(pts[i]);
    else {
      const f = (goal - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
      path.push([
        pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]),
        pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1]),
      ]);
      break;
    }
  }
  const trace = () => {
    c.beginPath();
    c.moveTo(path[0][0], path[0][1]);
    for (const [u, v] of path) c.lineTo(u, v);
  };
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = `rgba(250,252,252,${0.3 * amount})`;
  c.lineWidth = width + 5;
  trace();
  c.stroke();
  c.globalCompositeOperation = "destination-out";
  c.strokeStyle = `rgba(0,0,0,${0.93 * amount})`;
  c.lineWidth = width;
  trace();
  c.stroke();
  c.restore();
  return path;
}

// A hand-drawn line between two points, wobbling as a finger does.
function wobble(r, a, b, n = 9, amp = 1.6) {
  const pts = [];
  const nx = -(b[1] - a[1]),
    ny = b[0] - a[0],
    l = Math.hypot(nx, ny) || 1;
  const phase = r(0, pi * 2),
    bow = r(-1, 1) * amp;
  for (let i = 0; i <= n; i++) {
    const f = i / n,
      off = bow * Math.sin(f * pi) + amp * 0.5 * Math.sin(phase + f * 5.3);
    pts.push([
      a[0] + f * (b[0] - a[0]) + (off * nx) / l,
      a[1] + f * (b[1] - a[1]) + (off * ny) / l,
    ]);
  }
  return pts;
}
function loop(r, u, v, ru, rv, start = -pi / 2, turn = pi * 2.1, n = 26) {
  const pts = [];
  const squash = r(-0.06, 0.06);
  for (let i = 0; i <= n; i++) {
    const a = start + (turn * i) / n;
    pts.push([
      u + ru * (1 + squash) * Math.cos(a),
      v + rv * (1 - squash) * Math.sin(a) + 0.6 * Math.sin(a * 3),
    ]);
  }
  return pts;
}

// Every mark is a list of strokes, each drawn in turn.
function strokes(kind, at, seed) {
  const r = variation(seed);
  if (kind === "grid") {
    const h = cell * 1.5,
      e = cell * 0.5;
    return [
      wobble(r, [gx - e, gy - h], [gx - e + 3, gy + h]),
      wobble(r, [gx + e, gy - h - 2], [gx + e - 2, gy + h + 1]),
      wobble(r, [gx - h, gy - e + 1], [gx + h + 2, gy - e - 2]),
      wobble(r, [gx - h - 1, gy + e], [gx + h, gy + e + 2]),
    ];
  }
  const [u, v] = centre(at);
  if (kind === "X") {
    const s = cell * 0.3;
    return [
      wobble(r, [u - s, v - s - 1], [u + s, v + s], 6, 1),
      wobble(r, [u + s + 1, v - s], [u - s, v + s + 1], 6, 1),
    ];
  }
  if (kind === "O") return [loop(r, u, v, cell * 0.31, cell * 0.33)];
  if (kind === "line") {
    const [a, b] = at.map(centre);
    const du = (b[0] - a[0]) * 0.22,
      dv = (b[1] - a[1]) * 0.22;
    return [wobble(r, [a[0] - du, a[1] - dv], [b[0] + du, b[1] + dv], 12, 2)];
  }
  // The drawing beside a finished game, right of the board.
  const du = gx + cell * 2.75,
    dv = gy + cell * 0.25;
  if (kind === "cat") {
    return [
      loop(r, du, dv, 21, 18, pi * 0.62, pi * 1.76, 22),
      [
        [du - 17, dv - 9],
        [du - 15, dv - 31],
        [du - 4, dv - 17],
      ],
      [
        [du + 4, dv - 17],
        [du + 15, dv - 31],
        [du + 17, dv - 9],
      ],
      wobble(r, [du - 9, dv - 3], [du - 8, dv - 1], 2, 0),
      wobble(r, [du + 8, dv - 3], [du + 9, dv - 1], 2, 0),
      wobble(r, [du - 30, dv + 2], [du - 12, dv + 4], 4, 0.6),
      wobble(r, [du + 12, dv + 4], [du + 30, dv + 2], 4, 0.6),
      wobble(r, [du - 4, dv + 7], [du + 4, dv + 7], 3, 1),
    ];
  }
  if (kind === "cup") {
    return [
      [
        [du - 18, dv - 8],
        [du - 15, dv + 16],
        [du + 13, dv + 16],
        [du + 16, dv - 8],
        [du - 18, dv - 8],
      ],
      loop(r, du + 20, dv + 2, 7, 8, -pi / 2, pi, 10),
      wobble(r, [du - 26, dv + 22], [du + 26, dv + 22], 6, 1),
      wobble(r, [du - 6, dv - 14], [du - 4, dv - 34], 6, 3),
      wobble(r, [du + 5, dv - 14], [du + 8, dv - 32], 6, 3),
    ];
  }
  // A heart, two lobes meeting at the point.
  const heart = [];
  for (let i = 0; i <= 30; i++) {
    const t = (i / 30) * pi * 2;
    heart.push([
      du + 1.35 * 16 * Math.sin(t) ** 3,
      dv -
        1.35 *
          (13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)),
    ]);
  }
  return [heart];
}

// Where water runs from a finished mark: the low points of its strokes.
function drips(kind, list, seed) {
  const r = variation(seed + 77);
  const out = [];
  for (const s of list) {
    if (r() > (kind === "grid" ? 0.75 : 0.45)) continue;
    let low = s[0];
    for (const p of s) if (p[1] > low[1]) low = p;
    out.push([
      low[0] + r(-1.5, 1.5),
      low[1] + 4,
      r(20, kind === "grid" ? 120 : 70),
      variation(seed + out.length * 13),
    ]);
  }
  return out;
}

const PER = 0.32; // seconds a fingertip takes over one stroke
const DRIP = 7; // seconds for the water to finish running

export function foggedWindow() {
  // Marks on the current board: { kind, at, t0, seed }.
  const state = {
    game: 0,
    move: 0,
    marks: [],
    wipe: null,
    queue: [],
    busy: false,
    over: false,
    found: false,
    audio: null,
    want: null,
    now: 0,
  };
  const begin = (n, t0) => {
    const g = games[n % games.length];
    state.game = n;
    state.move = 0;
    state.over = false;
    state.marks = [{ kind: "grid", at: 0, t0, seed: 9100 + n * 31 }];
    g.pre.forEach(([kind, at], i) =>
      state.marks.push({
        kind,
        at,
        t0: t0 + (Number.isFinite(t0) ? 1.4 + i : 0),
        seed: 9200 + n * 31 + i,
      }),
    );
  };
  begin(0, -Infinity);

  // The mist and the child's old face never change: paint them once, at the
  // texture's own size, and lay them down under every repaint.
  let still = null;
  function background(c) {
    fog(c);
    const old = variation(5150);
    const face = [
      loop(old, 150, 410, 30, 32, -pi / 2, pi * 2.05, 28),
      wobble(old, [139, 398], [140, 403], 2, 0),
      wobble(old, [160, 398], [161, 403], 2, 0),
      loop(old, 150, 418, 15, 9, pi * 0.12, pi * 0.78, 10),
    ];
    for (const s of face) finger(c, s, 1, 9, 0.42);
    run(c, 133, 438, 58, variation(5151), 0.5);
    run(c, 168, 420, 79, variation(5152), 0.5);
  }
  function paint(c) {
    const now = state.now;
    const px = c.canvas.width,
      py = c.canvas.height;
    if (!still || still.width !== px || still.height !== py) {
      still = document.createElement("canvas");
      still.width = px;
      still.height = py;
      const b = still.getContext("2d");
      b.scale(px / W, py / H);
      background(b);
    }
    c.clearRect(0, 0, W, H);
    c.drawImage(still, 0, 0, W, H);
    // A sleeve's wipe, and the mist slowly closing over it again.
    const w = state.wipe;
    let marks = state.marks;
    if (w) {
      const t = now - w.t;
      if (t < 0.55) marks = w.old;
      const reach = Math.min(1, t / 0.5),
        back = Math.max(0, Math.min(1, (t - 0.6) / 1.6));
      if (back < 1) {
        c.save();
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = `rgba(0,0,0,${0.9 * (1 - back)})`;
        c.beginPath();
        c.ellipse(
          gx - 90 + 180 * reach * 0.5,
          gy,
          40 + 90 * reach,
          100,
          0.12,
          0,
          pi * 2,
        );
        c.fill();
        c.restore();
      }
    }
    for (const m of marks) {
      const list = strokes(m.kind, m.at, m.seed);
      const age = now - m.t0;
      list.forEach((s, i) =>
        finger(
          c,
          s,
          (age - i * PER) / PER,
          m.kind === "grid" || m.kind === "line" ? 9 : 10,
        ),
      );
      const done = age - list.length * PER;
      if (done > 0)
        for (const [u, v, l, r] of drips(m.kind, list, m.seed)) {
          const f = Math.min(1, done / DRIP);
          run(c, u, v, l * (1 - (1 - f) ** 2), r);
        }
    }
  }

  // The live picture: repainted only while something on it is moving.
  const map = "duetFoggedWindow";
  const t = canvas(map, W, H, (c) => paint(c), false, W * H, true);
  const repaint = () => {
    const c = t.image,
      ctx = c.getContext("2d");
    ctx.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
    paint(ctx);
    t.needsUpdate = true;
  };

  group(-4, 0, -8, pi / 2, () =>
    section(1, true, "shop", () => {
      const x = X(W / 2),
        y = Y(H / 2);
      // Seen from the street, and from inside the shop (mirrored, as it is).
      plane(x, y, -0.004, wide, tall, 0xffffff, map, 0, 0, 0, "powder");
      plane(x, y, -0.005, wide, tall, 0xffffff, map, pi, 0, 0, "powder");

      // Keeps time for the bar's answers and the running water, then rests.
      const ticker = animateParts(
        X(gx),
        Y(gy),
        0,
        (m, time) => {
          state.now = time;
          if (state.want) {
            const want = state.want;
            state.want = null;
            act(want, time);
          }
          while (state.queue.length && state.queue[0][0] <= time)
            state.queue.shift()[1](time);
          if (state.wipe && time - state.wipe.t >= 2.4) state.wipe = null;
          let busy = state.queue.length > 0 || state.wipe !== null;
          for (const k of state.marks)
            if (time - k.t0 < 6 * PER + DRIP) busy = true;
          repaint();
          state.busy =
            state.queue.length > 0 ||
            state.wipe !== null ||
            state.marks.some((k) => k.t0 > time);
          return !busy;
        },
        () => {},
        9,
      );
      ticker.asleep = true;

      const say = (kind) => {
        const a = state.audio;
        if (kind === "stroke") a?.toy?.("wind");
        else if (kind === "cat")
          a?.toy?.(
            "comb",
            [
              [76, 1],
              [79, 1],
              [72, 2],
            ],
            0.16,
          );
        else if (kind === "cup")
          a?.toy?.(
            "marble",
            [
              [79, 1],
              [76, 1],
              [72, 2],
            ],
            0.15,
          );
        else
          a?.toy?.(
            "comb",
            [
              [72, 1],
              [76, 1],
              [79, 1],
              [84, 2],
            ],
            0.13,
          );
      };
      const finish = (time) => {
        const g = games[state.game % games.length];
        if (g.line)
          state.marks.push({
            kind: "line",
            at: g.line,
            t0: time,
            seed: 9400 + state.game,
          });
        state.marks.push({
          kind: g.end,
          at: 0,
          t0: time + (g.line ? 0.6 : 0.2),
          seed: 9500 + state.game,
        });
        state.over = true;
        say(g.end);
        if (!state.found) {
          state.found = true;
          worked.listen?.("egg", {
            id: "fogged-window",
            name: "Tic-tac-toe in the steam",
            line: "Played tic-tac-toe through the misted window at Village Coffee, pointing at squares while whoever was on the bar drew your Os and their Xs in the steam.",
          });
        }
      };
      function act(want, time) {
        if (want === "wipe") {
          state.wipe = { t: time, old: state.marks };
          begin(state.game + 1, time + 2.2);
          state.queue.push([time + 2.2, () => say("stroke")]);
          return;
        }
        const g = games[state.game % games.length];
        const o = g.moves[state.move++];
        state.marks.push({
          kind: "O",
          at: o,
          t0: time + 0.5,
          seed: 9300 + state.game * 17 + state.move,
        });
        state.queue.push([time + 0.5, () => say("stroke")]);
        if (state.move >= g.moves.length) {
          state.queue.push([time + 0.5 + PER + 0.9, finish]);
          return;
        }
        const x = g.moves[state.move++];
        const at = time + 0.5 + PER + 1.3;
        state.queue.push([
          at,
          (now) => {
            state.marks.push({
              kind: "X",
              at: x,
              t0: now,
              seed: 9300 + state.game * 17 + state.move,
            });
            say("stroke");
          },
        ]);
        if (state.move >= g.moves.length)
          state.queue.push([at + 2 * PER + 0.9, finish]);
      }

      // Point from the street at the board, through the glass.
      touch(
        X(gx),
        Y(gy),
        0.06,
        0.2,
        1.7,
        () =>
          state.over ? "Wave for another game" : "Point to a square for an O",
        (audio) => {
          state.audio = audio;
          state.want = state.over ? "wipe" : "move";
          state.busy = true;
          ticker.asleep = false;
        },
        () => !state.busy && !state.want,
      );
    }),
  );
}
