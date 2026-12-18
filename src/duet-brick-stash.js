// A loose brick in the last pier of 50 before the corner of Perry Street,
// a hand above the flags. Its mortar was picked out years ago and the brick
// sits a hair proud of its neighbours. A small X with a sock beside it is
// scratched into the brick below. Behind it, where the back half of the
// brick should be, is a battered candy tin: the treasury of the One Sock
// Club, founded by Lucy Bell (Sol's daughter, see docs/people/sol.md) in the
// second grade, the year of the forty-minute socks. Lucy paints scenery at
// the Navy Yard now. Nobody has told her it is all still here.
//
// The brick is laid in the pier's own tapestry coursing: the world-projected
// texture repeats every 2.4 m with 36 courses, so courses are 1/15 m tall
// and 0.2 m long, and the even courses are set over by half a brick.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  animateParts,
  point,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, min, max } = Math;
const clamp = (k) => min(1, max(0, k));
const smooth = (k) => ((k = clamp(k)), k * k * (3 - 2 * k));

const D = 4.4; // the whole show, brick out to lid open
const brickTint = 0xd7b78b, // the pier's own tint
  raked = 0x463a2e,
  tinRed = 0xa3302a,
  gold = 0xc9a13e;

// The loose brick, the hole, the tin and its two faces, the club card and
// the mark. Everything is original artwork.
function canvases() {
  canvas("duetStashBrick", 256, 80, (c, w, h) => {
    const r = variation(4117);
    c.fillStyle = "rgb(216,214,202)";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 180 + r() * 60;
      c.fillStyle = `rgba(${v},${v - 4},${v - 16},${0.25 + r() * 0.3})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 1.5);
    }
    // Grime where small fingers have pulled it out a few hundred times.
    const g = c.createRadialGradient(
      w * 0.84,
      h * 0.5,
      2,
      w * 0.84,
      h * 0.5,
      w * 0.2,
    );
    g.addColorStop(0, "rgba(70,52,38,0.38)");
    g.addColorStop(1, "rgba(70,52,38,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Chipped arrises.
    c.fillStyle = "rgba(110,92,74,0.55)";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(18, 0);
    c.lineTo(0, 11);
    c.fill();
    c.beginPath();
    c.moveTo(w, h);
    c.lineTo(w - 26, h);
    c.lineTo(w, h - 9);
    c.fill();
    c.fillStyle = "rgba(255,248,230,0.35)";
    c.fillRect(0, 0, w, 2);
  });
  canvas("duetStashHole", 256, 80, (c, w, h) => {
    // The cavity seen square on: back face, four walls in shade.
    const ix = w * 0.2,
      iy = h * 0.24;
    const quad = (pts, col) => {
      c.fillStyle = col;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.fill();
    };
    quad(
      [
        [0, 0],
        [w, 0],
        [w - ix, iy],
        [ix, iy],
      ],
      "#2a221b",
    );
    quad(
      [
        [0, h],
        [w, h],
        [w - ix, h - iy],
        [ix, h - iy],
      ],
      "#54463a",
    );
    quad(
      [
        [0, 0],
        [ix, iy],
        [ix, h - iy],
        [0, h],
      ],
      "#352b23",
    );
    quad(
      [
        [w, 0],
        [w - ix, iy],
        [w - ix, h - iy],
        [w, h],
      ],
      "#3b3028",
    );
    c.fillStyle = "#120d0a";
    c.fillRect(ix, iy, w - 2 * ix, h - 2 * iy);
    const r = variation(51);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(150,132,110,${0.3 + r() * 0.4})`;
      c.fillRect(
        ix * 0.3 + r() * (w - ix * 0.6),
        h - iy * (0.2 + r() * 0.7),
        1 + r() * 2,
        1 + r() * 2,
      );
    }
    // An old strand of web across the top corner.
    c.strokeStyle = "rgba(200,196,186,0.5)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(w - ix - 4, iy + 2);
    c.quadraticCurveTo(w - ix * 0.5, iy * 1.6, w - 3, iy * 0.4);
    c.stroke();
  });
  canvas("duetStashMark", 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    // Scratched with a nail: an X, and the club's sock beside it.
    const scratch = (pts) => {
      for (const [col, dx, lw] of [
        ["#efe4cf", -1.2, 2],
        ["#5b4836", 0.8, 3],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.lineCap = "round";
        c.beginPath();
        pts.forEach(([x, y], i) =>
          i ? c.lineTo(x + dx, y + dx) : c.moveTo(x + dx, y + dx),
        );
        c.stroke();
      }
    };
    scratch([
      [14, 30],
      [58, 92],
    ]);
    scratch([
      [56, 28],
      [16, 94],
    ]);
    scratch([
      [84, 32],
      [86, 70],
      [102, 86],
      [116, 82],
      [112, 70],
      [98, 64],
      [98, 32],
      [84, 32],
    ]);
  });
  canvas("duetStashLid", 256, 166, (c, w, h) => {
    const r = variation(1991);
    c.fillStyle = "#9e2b22";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d6b04c";
    c.lineWidth = 5;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.lineWidth = 1.5;
    c.strokeRect(15, 15, w - 30, h - 30);
    c.fillStyle = "#f3e7c4";
    c.beginPath();
    c.ellipse(w / 2, h / 2, 74, 48, 0, 0, 2 * pi);
    c.fill();
    c.strokeStyle = "#d6b04c";
    c.lineWidth = 3;
    c.stroke();
    // A lemon on its leaf.
    c.fillStyle = "#4f7a35";
    c.beginPath();
    c.ellipse(w / 2 + 20, h / 2 - 2, 16, 7, -0.5, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#f2cd2e";
    c.beginPath();
    c.ellipse(w / 2, h / 2 + 2, 22, 15, 0.2, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#9e2b22";
    c.textAlign = "center";
    c.font = "bold 19px Georgia, serif";
    c.fillText("DABNEY'S", w / 2, 40);
    c.font = "bold 15px Georgia, serif";
    c.fillText("LEMON DROPS", w / 2, h - 28);
    c.fillStyle = "#d6b04c";
    c.font = "italic 10px Georgia, serif";
    c.fillText("Brooklyn, N.Y.", w / 2, h - 17);
    // Years in a wall: scratches, a dent and rust at the corners.
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = `rgba(255,240,215,${0.15 + r() * 0.25})`;
      c.lineWidth = 0.8;
      const x = r() * w,
        y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 10);
      c.stroke();
    }
    for (const [x, y] of [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ])
      for (let i = 0; i < 26; i++) {
        c.fillStyle = `rgba(${110 + r() * 40},${55 + r() * 20},25,${0.3 + r() * 0.5})`;
        const d = r() * 26;
        c.beginPath();
        c.arc(
          x + (x ? -d : d) * r(),
          y + (y ? -d : d) * r(),
          1 + r() * 4,
          0,
          2 * pi,
        );
        c.fill();
      }
    // Masking tape across one corner, in marker.
    c.save();
    c.translate(w * 0.7, h * 0.22);
    c.rotate(0.18);
    c.fillStyle = "#e8dcb8";
    c.fillRect(-58, -12, 116, 24);
    c.fillStyle = "#1b1a3a";
    c.font = 'bold 12px "Comic Sans MS", "Chalkboard", sans-serif';
    c.textAlign = "center";
    c.fillText("PRIVATE!! KEEP OUT", 0, 4);
    c.restore();
  });
  canvas("duetStashMap", 256, 166, (c, w, h) => {
    const r = variation(2);
    c.fillStyle = "#f4efdf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(110,150,200,0.45)";
    c.lineWidth = 1;
    for (let y = 22; y < h; y += 13) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(210,90,90,0.5)";
    c.beginPath();
    c.moveTo(24, 0);
    c.lineTo(24, h);
    c.stroke();
    // Crayon: a wobbly stroke laid twice.
    const crayon = (col, lw, pts) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.lineCap = c.lineJoin = "round";
      for (let pass = 0; pass < 2; pass++) {
        c.beginPath();
        pts.forEach(([x, y], i) => {
          const jx = x + (r() - 0.5) * 1.6,
            jy = y + (r() - 0.5) * 1.6;
          i ? c.lineTo(jx, jy) : c.moveTo(jx, jy);
        });
        c.stroke();
      }
    };
    const box = (x, y, bw, bh, col) =>
      crayon(col, 2.5, [
        [x, y],
        [x + bw, y],
        [x + bw, y + bh],
        [x, y + bh],
        [x, y],
      ]);
    c.font = 'bold 9px "Comic Sans MS", sans-serif';
    c.fillStyle = "#6a3b9a";
    c.textAlign = "center";
    // The west side along the top, the east side along the bottom.
    ["44", "46", "48", "50"].forEach((n, i) => {
      box(34 + i * 46, 22, 40, 30, "#c0392b");
      c.fillText(n, 54 + i * 46, 41);
    });
    ["45", "47", "49", "51"].forEach((n, i) => {
      box(34 + i * 46, 112, 40, 30, "#c0392b");
      c.fillText(n, 54 + i * 46, 131);
    });
    c.fillText("ME + DAD", 100, 155);
    crayon("#7a7a7a", 2, [
      [30, 62],
      [222, 62],
    ]);
    crayon("#7a7a7a", 2, [
      [30, 102],
      [222, 102],
    ]);
    c.fillStyle = "#2e5a9e";
    c.font = 'bold 10px "Comic Sans MS", sans-serif';
    c.fillText("HUDSON ST", 76, 86);
    c.save();
    c.translate(240, 82);
    c.rotate(pi / 2);
    c.fillText("PERRY", 0, 0);
    c.restore();
    // The cab and the question.
    c.fillStyle = "#f2c22e";
    c.fillRect(146, 74, 26, 11);
    c.fillRect(152, 69, 13, 6);
    c.fillStyle = "#222";
    c.beginPath();
    c.arc(152, 86, 3, 0, 2 * pi);
    c.arc(167, 86, 3, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#d4542b";
    c.font = 'bold 13px "Comic Sans MS", sans-serif';
    c.fillText("SAL?", 192, 82);
    c.setLineDash([3, 4]);
    crayon("#d4542b", 1.5, [
      [174, 76],
      [184, 72],
    ]);
    c.setLineDash([]);
    // X marks the pier at the Perry Street end of 50.
    crayon("#b0201a", 3.5, [
      [205, 14],
      [217, 26],
    ]);
    crayon("#b0201a", 3.5, [
      [217, 14],
      [205, 26],
    ]);
    c.fillStyle = "#b0201a";
    c.font = 'bold 8px "Comic Sans MS", sans-serif';
    c.fillText("HQ", 211, 10);
    // Tape at the corners holding it in the lid.
    c.fillStyle = "rgba(226,214,176,0.85)";
    for (const [x, y, a] of [
      [6, 6, -0.7],
      [w - 6, 6, 0.7],
      [6, h - 6, 0.7],
      [w - 6, h - 6, -0.7],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillRect(-14, -5, 28, 10);
      c.restore();
    }
  });
  canvas("duetStashCard", 192, 128, (c, w, h) => {
    c.fillStyle = "#f7efd8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#c0392b";
    c.lineWidth = 6;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#c0392b";
    c.textAlign = "center";
    c.font = 'bold 19px "Comic Sans MS", sans-serif';
    c.fillText("ONE SOCK CLUB", w / 2, 32);
    // The emblem: one sock.
    c.fillStyle = "#2e5a9e";
    c.beginPath();
    c.moveTo(22, 44);
    c.lineTo(36, 44);
    c.lineTo(36, 66);
    c.quadraticCurveTo(48, 70, 46, 80);
    c.lineTo(26, 80);
    c.quadraticCurveTo(20, 76, 22, 66);
    c.fill();
    c.textAlign = "left";
    c.fillStyle = "#333";
    c.font = 'bold 13px "Comic Sans MS", sans-serif';
    c.fillText("MEMBER No. 1", 58, 56);
    c.fillText("LUCY B.", 58, 74);
    c.fillStyle = "#6d6d6d";
    c.font = '12px "Comic Sans MS", sans-serif';
    c.fillText("PASSWORD:", 24, 100);
    c.fillStyle = "#b0201a";
    c.font = 'bold 14px "Comic Sans MS", sans-serif';
    c.fillText("HAIL IT", 102, 101);
    c.fillStyle = "#8a8a8a";
    c.font = "italic 9px Georgia, serif";
    c.fillText("top secret", 24, 116);
  });
}

export function brickStash() {
  canvases();

  // One clock drives all three rigs: u runs 0..D while it opens and back.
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
    d = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    hinge = new T.Matrix4(),
    tmp = new T.Matrix4();
  const arc = (from, to, k, lift) =>
    d.lerpVectors(from, to, k).setY(d.y + lift * sin(pi * k));

  // Brick: rest centre (0,0,-0.022) in the pier frame below; a half brick,
  // its back half long gone to make room for the tin.
  const brickOut = new T.Vector3(0, 0, 0.065),
    brickDown = new T.Vector3(0.125, -0.3 + 0.0291, 0.162);
  function brickPose(m, time) {
    tick(time);
    const u = st.u;
    let yaw = 0,
      roll = 0;
    if (u <= 0.8) {
      const k = u / 0.8;
      d.set(0, 0, 0.012 * smooth(k));
      yaw = 0.06 * sin(u * 25) * sin(pi * k);
      roll = 0.025 * sin(u * 33) * sin(pi * k);
    } else if (u <= 1.3) d.set(0, 0, 0.012 + 0.053 * smooth((u - 0.8) / 0.5));
    else {
      const k = smooth((u - 1.3) / 0.7);
      arc(brickOut, brickDown, k, 0.035);
      yaw = 0.4 * k;
    }
    q.setFromEuler(e.set(0, yaw, roll, "YXZ"));
    m.compose(d, q, one);
    return settled();
  }

  // Tin: rest centre R inside the wall, behind the half brick.
  const R = new T.Vector3(-0.01, -0.017, -0.075);
  const tinOut = new T.Vector3(0, 0, 0.14),
    tinDown = new T.Vector3(-0.055, -0.3 + 0.0125 - R.y, 0.175);
  function tinMove(u) {
    let yaw = 0;
    if (u <= 2.0) d.set(0, 0, 0);
    else if (u <= 2.6) d.set(0, 0, 0.14 * smooth((u - 2.0) / 0.6));
    else {
      const k = smooth((u - 2.6) / 0.7);
      arc(tinOut, tinDown, k, 0.03);
      yaw = -0.2 * k;
    }
    q.setFromEuler(e.set(0, yaw, 0, "YXZ"));
  }
  function tinPose(m, time) {
    tick(time);
    tinMove(st.u);
    m.compose(d, q, one);
    return settled();
  }
  // The lid turns on its back edge and leans against the wall open, the map
  // taped inside it facing whoever opened it.
  const h = new T.Vector3(0, 0.014, -0.033);
  function lidPose(m, time) {
    tick(time);
    tinMove(st.u);
    const ang = 1.9 * smooth((st.u - 3.3) / 1.1);
    m.compose(d, q, one);
    hinge.makeTranslation(h.x, h.y, h.z);
    m.multiply(hinge);
    m.multiply(tmp.makeRotationX(-ang));
    m.multiply(hinge.makeTranslation(-h.x, -h.y, -h.z));
    return settled();
  }

  let hand,
    brickAt,
    tinAt,
    found = false;
  // 50 Hudson's frame, then the pier at its Perry Street end (shopfronts.js,
  // pier(6, 1): x 4.48..4.986, face at z 0.384). The brick is the course
  // 0.267..0.333 m up, 0.2 m long from x 4.7 to 4.9.
  group(-4, 0, -18, pi / 2, () =>
    group(4.8, 0.3, 0.384, 0, () => {
      // The raked-out joints round the loose brick.
      add("box", 0, 0.0331, 0.0005, 0.2, 0.008, 0.001, raked);
      add("box", 0, -0.0331, 0.0005, 0.2, 0.008, 0.001, raked);
      for (const s of [-1, 1])
        add("box", s * 0.0998, 0, 0.0005, 0.008, 0.0582, 0.001, raked);
      // The hole, painted, flush with the face; the brick covers it.
      plane(0, 0, 0.0006, 0.1916, 0.0582, 0xffffff, "duetStashHole");
      // The mark on the brick below.
      plane(0.075, -0.066, 0.0012, 0.045, 0.045, brickTint, "duetStashMark");
      // Sixty-odd years of pulling it out leave grit on the flag.
      const r = variation(5050);
      for (let i = 0; i < 9; i++) {
        const s = 0.003 + r() * 0.004;
        add(
          "pebble",
          (r() - 0.5) * 0.14,
          -0.3 + s * 0.3,
          0.006 + r() * 0.04,
          s,
          s * 0.6,
          s,
          0xa99b86,
          "white",
          0,
          r() * 6,
        );
      }

      const rigs = [];
      rigs.push(
        animateParts(0, 0, -0.022, brickPose, () => {
          add(
            "box",
            0,
            0,
            -0.022,
            0.1915,
            0.0582,
            0.05,
            brickTint,
            "duetStashBrick",
          );
        }),
      );

      const tinBody = () =>
        group(R.x, R.y, R.z, 0, () => {
          // An open tin: floor and four walls, red with a gold rim.
          add("box", 0, -0.011, 0, 0.1, 0.002, 0.064, tinRed);
          add("box", 0, 0, 0.0315, 0.1, 0.024, 0.0015, tinRed);
          add("box", 0, 0, -0.0315, 0.1, 0.024, 0.0015, tinRed);
          for (const s of [-1, 1])
            add("box", s * 0.04925, 0, 0, 0.0015, 0.024, 0.064, tinRed);
          add("box", 0, 0.0115, 0.0318, 0.1, 0.0015, 0.0018, gold);
          add("box", 0, -0.0105, 0.0318, 0.1, 0.002, 0.0018, gold);
          // The hoard. Bottle caps from the deli cooler.
          [0xc23b2b, 0x2e6e3e, 0xd9b13b, 0x2f4f9b, 0xe8e1d0].forEach((col, i) =>
            add(
              "cap",
              -0.034 + (i % 3) * 0.012,
              -0.0075 + (i > 2 ? 0.003 : 0),
              0.012 - (i % 2) * 0.014 + (i > 2 ? 0.006 : 0),
              0.026,
              0.006,
              0.026,
              col,
              "white",
              i > 2 ? 0.25 : 0,
              i,
              0,
            ),
          );
          // A nickel-silver clock key from Grandpa's shop.
          add(
            "pole",
            0.004,
            -0.008,
            -0.008,
            0.0036,
            0.03,
            0.0036,
            0xc9c9c2,
            "white",
            0,
            0.5,
            pi / 2,
          );
          add(
            "ball",
            -0.0095,
            -0.008,
            -0.0005,
            0.012,
            0.003,
            0.007,
            0xc9c9c2,
            "white",
            0,
            0.5,
            0,
          );
          // A brass gear with one tooth painted, the first of many.
          add("pole", 0.03, -0.0085, 0.013, 0.02, 0.0022, 0.02, 0xc29a4a);
          for (let k = 0; k < 12; k++) {
            const t = (k / 12) * 2 * pi;
            add(
              "box",
              0.03 + 0.0115 * Math.cos(t),
              -0.0085,
              0.013 + 0.0115 * sin(t),
              0.004,
              0.0022,
              0.0026,
              0xc29a4a,
              "white",
              0,
              -t,
              0,
            );
          }
          add(
            "ball",
            0.03 + 0.0115,
            -0.0072,
            0.013,
            0.0028,
            0.0012,
            0.0028,
            0xd2342a,
          );
          // A coin from somewhere far off, with a hole in the middle.
          add("pole", 0.012, -0.0088, 0.02, 0.019, 0.0014, 0.019, 0xb08a3e);
          add("pole", 0.012, -0.008, 0.02, 0.005, 0.0004, 0.005, 0x2a1d14);
          // A green plastic brontosaurus.
          const dino = 0x4e9a3a;
          add("ball", -0.02, -0.004, -0.014, 0.022, 0.012, 0.012, dino);
          add(
            "pole",
            -0.0048,
            0.0005,
            -0.014,
            0.004,
            0.014,
            0.004,
            dino,
            "white",
            0,
            0,
            -0.9,
          );
          add("ball", 0.0015, 0.005, -0.014, 0.007, 0.0045, 0.0045, dino);
          add(
            "pole",
            -0.0365,
            -0.0045,
            -0.014,
            0.004,
            0.016,
            0.003,
            dino,
            "white",
            0,
            0,
            1.3,
          );
          for (const [lx, lz] of [
            [-0.027, -0.018],
            [-0.027, -0.01],
            [-0.013, -0.018],
            [-0.013, -0.01],
          ])
            add("pole", lx, -0.0085, lz, 0.0035, 0.007, 0.0035, dino);
          // The club card, last in, on top.
          plane(
            0.028,
            -0.0045,
            -0.014,
            0.036,
            0.024,
            0xffffff,
            "duetStashCard",
            0.15,
            -pi / 2,
          );
        });
      rigs.push(animateParts(R.x, R.y, R.z, tinPose, tinBody));

      rigs.push(
        animateParts(R.x, R.y, R.z, lidPose, () =>
          group(R.x, R.y, R.z, 0, () => {
            add("box", 0, 0.0145, 0, 0.102, 0.003, 0.066, tinRed);
            add("box", 0, 0.0128, 0, 0.103, 0.0012, 0.067, gold);
            plane(
              0,
              0.0162,
              0,
              0.096,
              0.062,
              0xffffff,
              "duetStashLid",
              0,
              -pi / 2,
            );
            plane(
              0,
              0.0127,
              0,
              0.094,
              0.06,
              0xffffff,
              "duetStashMap",
              0,
              pi / 2,
            );
          }),
        ),
      );

      brickAt = point(0, 0, 0.01);
      tinAt = point(R.x + tinDown.x, R.y + tinDown.y + 0.02, R.z + tinDown.z);
      hand = touch(
        0,
        0,
        0.01,
        0.06,
        1.7,
        () =>
          st.open ? "Put it all back in the wall" : "Wiggle the loose brick",
        (audio) => {
          st.open = !st.open;
          for (const rig of rigs) rig.asleep = false;
          hand.at.copy(st.open ? tinAt : brickAt);
          audio?.toy?.(
            "crank",
            [
              [40, 0.12],
              [43, 0.1],
              [41, 0.12],
              [44, 0.1],
              [40, 0.2],
            ],
            0.11,
          );
          if (st.open) {
            setTimeout(() => audio?.toy?.("pop", [[84, 0.3]], 0.2), 3400);
            if (!found) {
              found = true;
              worked.listen?.("egg", {
                id: "brick-stash",
                name: "One Sock Club",
                line: "Wiggled out the loose brick at the Perry Street end of 50 and found Lucy Bell’s lemon-drop tin from second grade: bottle caps, a clock key, a gear with one painted tooth and a map with SAL? on it. The password is still HAIL IT.",
              });
            }
          }
        },
      );
    }),
  );
}
