// Gerald. Dee Ruiz on the fourth floor of 50 has put up a poster on the
// street tree outside the café: LOST TORTOISE, answers to Gerald (slowly),
// last seen Tuesday, he is 61 and likes dandelions, probably still nearby.
// She is a photographer, so there is a real snapshot of him taped on, and a
// fringe of tear-off tabs along the bottom; three have gone.
//
// He is, of course, nearby. About sixty centimetres nearby: down at the
// foot of the same tree, at the bare end of the pit, half under the fallen
// leaves, working his way through the last dandelion of the year. His head
// comes out a little at a time, he takes a bite, he thinks about it, he
// takes another. Every so often a foot moves.
//
// Tell someone you found him and a sticky note goes up on the poster.
import * as T from "three";
import { add, group, canvas, shapes, animateParts, pi } from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { gardenHeight } from "./garden-height.js";

const { sin, cos, min, max, atan2, hypot } = Math;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// The street tree's pit outside the café, and the tree in it. The trunk is
// the shared lathe in street.js, turned and stretched exactly as
// street-trees.js does for this pit, so the poster can lie on the bark.
const bed = { x: 1.06, z: -11.2, index: 1 };
const tree = (() => {
  const r = variation(16283 + bed.index * 7634);
  const spin = r(-pi, pi);
  return { spin, height: r(0.946, 1.077) + 0.19 * 1.36 };
})();
// The two rings of the lathe the poster lies between (profile y 0.932 and
// 1.481, both radius about 0.2).
const rows = [
  [0.932, 0.203],
  [1.481, 0.202],
];
function ringOf([y, radius]) {
  const out = [];
  for (let i = 0; i < 19; i++) {
    const phi = (i / 19) * 2 * pi;
    const x = sin(phi) * radius,
      z = cos(phi) * radius;
    const a = atan2(x, z),
      r = 1 + 0.079 * cos(a * 7 + y * 0.86) + 0.057 * sin(a * 4 - y * 1.75);
    out.push([x * r + 0.055 * sin(y * 1.9), z * r - 0.067 * sin(y * 1.1)]);
  }
  return out;
}
const rings = rows.map(ringOf);
// Paper bridges the flutes of the bark: it lies on the convex hull of the
// trunk's cross-section at that height.
function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [],
    hi = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo.at(-2), lo.at(-1), q) <= 0) lo.pop();
    lo.push(q);
  }
  for (const q of p.slice().reverse()) {
    while (hi.length >= 2 && cross(hi.at(-2), hi.at(-1), q) <= 0) hi.pop();
    hi.push(q);
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
// The section at a height on the street, in the tree's own frame (before
// the tree's turn), with the length round it and where the poster's
// centre line meets it.
const sections = new Map();
// The poster faces the sidewalk, west, whatever way the tree is turned.
const facing = [-cos(tree.spin), -sin(tree.spin)];
function section(yWorld) {
  const key = Math.round(yWorld * 2000);
  if (sections.has(key)) return sections.get(key);
  const ys = yWorld / tree.height,
    t = (ys - rows[0][0]) / (rows[1][0] - rows[0][0]);
  const pts = rings[0].map(([x, z], i) => [
    x + (rings[1][i][0] - x) * t,
    z + (rings[1][i][1] - z) * t,
  ]);
  const h = hull(pts);
  const c = h.reduce(
    (s, q) => [s[0] + q[0] / h.length, s[1] + q[1] / h.length],
    [0, 0],
  );
  const run = [0];
  for (let i = 0; i < h.length; i++) {
    const a = h[i],
      b = h[(i + 1) % h.length];
    run.push(run[i] + hypot(b[0] - a[0], b[1] - a[1]));
  }
  // Where a ray from the middle toward the sidewalk crosses the hull.
  let s0 = 0;
  for (let i = 0; i < h.length; i++) {
    const a = h[i],
      b = h[(i + 1) % h.length];
    const ex = b[0] - a[0],
      ez = b[1] - a[1];
    const den = facing[0] * ez - facing[1] * ex;
    if (Math.abs(den) < 1e-9) continue;
    const ox = a[0] - c[0],
      oz = a[1] - c[1];
    const k = (ox * ez - oz * ex) / den,
      u = (ox * facing[1] - oz * facing[0]) / den;
    if (k > 0 && u >= 0 && u <= 1) s0 = run[i] + u * (run[i + 1] - run[i]);
  }
  // Which way round the hull is the poster's right (the viewer's right,
  // toward +z)?
  const probe = (s) => at({ h, run, c, s0, sign: 1 }, s)[1];
  const sign = probe(s0 + 0.01) > probe(s0 - 0.01) ? 1 : -1;
  const out = { h, run, c, s0, sign };
  sections.set(key, out);
  return out;
}
// The point on the section s along, and the outward normal there.
function at({ h, run, c }, s) {
  const L = run[h.length];
  s = ((s % L) + L) % L;
  let i = 0;
  while (i < h.length - 1 && run[i + 1] < s) i++;
  const a = h[i],
    b = h[(i + 1) % h.length];
  const u = (s - run[i]) / (run[i + 1] - run[i] || 1);
  const x = a[0] + (b[0] - a[0]) * u,
    z = a[1] + (b[1] - a[1]) * u;
  let nx = b[1] - a[1],
    nz = -(b[0] - a[0]);
  const n = hypot(nx, nz) || 1;
  nx /= n;
  nz /= n;
  if (nx * (x - c[0]) + nz * (z - c[1]) < 0) {
    nx = -nx;
    nz = -nz;
  }
  return [x, z, nx, nz];
}
// A point on paper (u across from the poster's centre line, metres; y in
// world height) lying on the bark, lifted off it by 'lift'.
function onBark(u, y, lift) {
  const S = section(y);
  const [x, z, nx, nz] = at(S, S.s0 + S.sign * u);
  return [x + nx * lift, y, z + nz * lift];
}

// The poster: 21 x 29.7 cm, its middle 1.42 m up.
const P = { W: 0.21, H: 0.297, y: 1.42 };
const cw = 300,
  chh = 424,
  tabTop = 332, // the dashed line the tabs hang from, in canvas px
  tabs = 8,
  torn = [1, 4, 5];
// A sheet of pieces of the poster, each a rectangle in the canvas's 0..1
// (u right, v up), wrapped onto the trunk.
function sheet(
  pieces,
  { lift = 0.0025, curl = 0, origin = [0, 0, 0], split = [6, 8] } = {},
) {
  const pos = [],
    uv = [],
    index = [];
  for (const [u0, u1, v0, v1] of pieces) {
    const base = pos.length / 3,
      [nu, nv] = split;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = u0 + ((u1 - u0) * i) / nu,
          v = v0 + ((v1 - v0) * j) / nv;
        // Tabs and the note's free edge lift off the bark at the bottom.
        const lifted = lift + curl * max(0, 1 - (v - v0) / (v1 - v0)) ** 2;
        const p = onBark((u - 0.5) * P.W, P.y + (v - 0.5) * P.H, lifted);
        pos.push(p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]);
        uv.push((u - u0) / (u1 - u0), (v - v0) / (v1 - v0));
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i,
          b = a + 1,
          c = a + nu + 2,
          d = a + nu + 1;
        index.push(a, b, c, a, c, d);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
// The same, but with every piece's uv mapped into the whole canvas.
function posterSheet() {
  const vTab = 1 - tabTop / chh,
    pieces = [[0, 1, vTab, 1]];
  const gap = 1.6 / cw;
  for (let i = 0; i < tabs; i++)
    if (!torn.includes(i))
      pieces.push([i / tabs + gap, (i + 1) / tabs - gap, 0.004, vTab]);
  const g = sheet(pieces, { split: [10, 12] });
  // Map each piece back into the whole picture.
  const uv = g.attributes.uv,
    per = 11 * 13;
  pieces.forEach(([u0, u1, v0, v1], k) => {
    for (let n = 0; n < per; n++) {
      const i = k * per + n;
      uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i));
    }
  });
  // The tabs: lift them a little off the bark at their free ends.
  const pos = g.attributes.position;
  for (let k = 1; k < pieces.length; k++)
    for (let n = 0; n < per; n++) {
      const i = k * per + n,
        v = uv.getY(i),
        out = 0.006 * max(0, 1 - v / vTab) ** 2;
      const x = pos.getX(i),
        z = pos.getZ(i);
      const S = section(pos.getY(i));
      const d = hypot(x - S.c[0], z - S.c[1]) || 1;
      pos.setXYZ(
        i,
        x + ((x - S.c[0]) / d) * out,
        pos.getY(i),
        z + ((z - S.c[1]) / d) * out,
      );
    }
  g.computeVertexNormals();
  return g;
}

// A tortoise seen from directly above, for the carapace: head end at the
// bottom of the canvas (the geometry's -z).
function scutes(c, w, h) {
  const r = variation(6161);
  const X = (s) => s * w,
    Y = (t) => (1 - t) * h;
  c.fillStyle = "#c4a458";
  c.fillRect(0, 0, w, h);
  const V = [0.13, 0.29, 0.45, 0.61, 0.77, 0.9],
    a = 0.085,
    b = 0.04;
  const P = (k, s) => [0.5 + s * a, V[k]],
    M = (k, s) => [0.5 + s * (a + b), (V[k] + V[k + 1]) / 2];
  const ringAt = ([s, t], rad) => {
    const ang = atan2(t - 0.5, s - 0.5);
    return [0.5 + rad * cos(ang), 0.5 + rad * sin(ang)];
  };
  const polys = [];
  for (let k = 0; k < 5; k++)
    polys.push([
      P(k, -1),
      P(k, 1),
      M(k, 1),
      P(k + 1, 1),
      P(k + 1, -1),
      M(k, -1),
    ]);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const A = M(j, s),
        B = M(j + 1, s),
        RA = ringAt(A, 0.43),
        RB = ringAt(B, 0.43);
      const poly = [A, P(j + 1, s), B, RB];
      const a0 = atan2(RB[1] - 0.5, RB[0] - 0.5);
      let a1 = atan2(RA[1] - 0.5, RA[0] - 0.5);
      if (s > 0 && a1 > a0) a1 -= 2 * pi;
      if (s < 0 && a1 < a0) a1 += 2 * pi;
      for (let k = 1; k < 6; k++) {
        const an = a0 + ((a1 - a0) * k) / 6;
        poly.push([0.5 + 0.43 * cos(an), 0.5 + 0.43 * sin(an)]);
      }
      poly.push(RA);
      polys.push(poly);
    }
  const path = (poly, k = 1) => {
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length,
      cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    c.beginPath();
    poly.forEach(([s, t], i) => {
      const x = X(cx + (s - cx) * k),
        y = Y(cy + (t - cy) * k);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    });
    c.closePath();
    return [cx, cy];
  };
  // Each plate: a dark patch toward its front, sixty years of growth rings,
  // and a worn pale boss in the middle.
  for (const poly of polys) {
    const [cx, cy] = path(poly);
    c.save();
    c.clip();
    const g = c.createRadialGradient(
      X(cx),
      Y(cy - 0.03),
      2,
      X(cx),
      Y(cy - 0.03),
      0.14 * w,
    );
    g.addColorStop(0, "rgba(38,30,18,0.8)");
    g.addColorStop(0.55, "rgba(52,38,20,0.45)");
    g.addColorStop(1, "rgba(52,38,20,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.restore();
    for (const k of [0.84, 0.68, 0.52, 0.36]) {
      path(poly, k);
      c.strokeStyle = `rgba(70,48,22,${0.25 + 0.1 * r()})`;
      c.lineWidth = 1.4;
      c.stroke();
    }
    path(poly, 0.18);
    c.fillStyle = "rgba(226,206,140,0.7)";
    c.fill();
  }
  // The rim of small plates round the edge.
  c.strokeStyle = "#3a2c18";
  c.lineWidth = 3;
  for (const poly of polys) {
    path(poly);
    c.stroke();
  }
  c.beginPath();
  c.arc(X(0.5), Y(0.5), 0.43 * w, 0, 2 * pi);
  c.stroke();
  for (let k = 0; k < 24; k++) {
    const an = (k / 24) * 2 * pi + 0.13;
    c.beginPath();
    c.moveTo(X(0.5 + 0.43 * cos(an)), Y(0.5 + 0.43 * sin(an)));
    c.lineTo(X(0.5 + 0.5 * cos(an)), Y(0.5 + 0.5 * sin(an)));
    c.stroke();
  }
  // Grit and scuffs.
  for (let k = 0; k < 500; k++) {
    c.fillStyle = `rgba(${r() < 0.5 ? "60,45,25" : "235,220,170"},${0.08 + 0.12 * r()})`;
    c.fillRect(r() * w, r() * h, 1 + 2 * r(), 1 + 2 * r());
  }
}

function paint() {
  canvas("duetGeraldShell", 256, 256, scutes, false, 65536);
  canvas(
    "duetGeraldPoster",
    cw,
    chh,
    (c, w, h) => {
      const r = variation(6173);
      c.fillStyle = "#f6f3ea";
      c.fillRect(0, 0, w, h);
      // Two days of damp: a faint tide line at the top.
      c.fillStyle = "rgba(190,175,140,0.12)";
      c.fillRect(0, 0, w, 18);
      for (let k = 0; k < 160; k++) {
        c.fillStyle = `rgba(150,140,120,${0.04 + 0.06 * r()})`;
        c.fillRect(r() * w, r() * h, 1 + 2 * r(), 1 + 2 * r());
      }
      write(c, "LOST TORTOISE", 10, 50, {
        who: "dee",
        px: 40,
        tool: "felt",
        color: "#b3241c",
        align: "center",
        width: w - 20,
      });
      // The snapshot: Gerald on the kitchen lino, from above, black and
      // white, white border, taped on a little crooked.
      c.save();
      c.translate(w / 2 - 4, 128);
      c.rotate(-0.04);
      c.fillStyle = "rgba(0,0,0,0.18)";
      c.fillRect(-79, -54, 162, 116);
      c.fillStyle = "#fbfbf8";
      c.fillRect(-82, -58, 162, 116);
      c.fillStyle = "#8d8b86";
      c.fillRect(-74, -50, 146, 92);
      for (let y = -50; y < 42; y += 12) {
        c.fillStyle = "rgba(255,255,255,0.08)";
        c.fillRect(-74, y, 146, 6);
      }
      // Him.
      c.fillStyle = "#3d3b37";
      c.beginPath();
      c.ellipse(4, -2, 40, 30, 0.2, 0, 2 * pi);
      c.fill();
      c.strokeStyle = "#c9c6bd";
      c.lineWidth = 1.5;
      for (const [x, y] of [
        [-14, -10],
        [4, -12],
        [22, -6],
        [-10, 10],
        [10, 8],
      ]) {
        c.beginPath();
        c.rect(x - 8, y - 7, 16, 14);
        c.stroke();
      }
      c.fillStyle = "#56534d";
      c.beginPath();
      c.ellipse(-44, -14, 12, 8, 0.4, 0, 2 * pi);
      c.fill();
      for (const [x, y] of [
        [-26, -30],
        [-24, 24],
        [30, -28],
        [34, 22],
      ]) {
        c.beginPath();
        c.ellipse(x, y, 7, 6, 0, 0, 2 * pi);
        c.fill();
      }
      c.fillStyle = "#111";
      c.beginPath();
      c.arc(-50, -17, 1.8, 0, 2 * pi);
      c.fill();
      // A dandelion in shot, for scale and for character.
      c.fillStyle = "#cfcbbf";
      c.beginPath();
      c.arc(-62, 24, 7, 0, 2 * pi);
      c.fill();
      c.restore();
      // Tape on the photo's corners.
      for (const [x, y, a] of [
        [w / 2 - 82, 72, -0.6],
        [w / 2 + 76, 186, -0.6],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.fillStyle = "rgba(235,238,236,0.55)";
        c.fillRect(-16, -6, 32, 12);
        c.restore();
      }
      const ink = "#1f2a55";
      write(c, "answers to GERALD (slowly)", 16, 214, {
        who: "dee",
        px: 22,
        tool: "felt",
        color: ink,
        width: w - 24,
      });
      write(c, "Last seen Tuesday.", 16, 242, {
        who: "dee",
        px: 21,
        tool: "felt",
        color: ink,
      });
      write(c, "He is 61 and likes dandelions.", 16, 268, {
        who: "dee",
        px: 20,
        tool: "felt",
        color: ink,
        width: w - 20,
      });
      write(c, "Probably still nearby.", 16, 294, {
        who: "dee",
        px: 21,
        tool: "felt",
        color: ink,
        underline: "nearby",
      });
      write(c, "Dee, 50 Hudson, 4F  (buzz)", 16, 320, {
        who: "dee",
        px: 16,
        tool: "felt",
        color: "#555",
      });
      // The cut line and the tabs: GERALD / Dee 50-4F, running up the tab.
      c.strokeStyle = "#777";
      c.lineWidth = 1;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.moveTo(0, tabTop);
      c.lineTo(w, tabTop);
      c.stroke();
      c.setLineDash([]);
      for (let i = 0; i < tabs; i++) {
        if (i) {
          c.beginPath();
          c.moveTo((i * w) / tabs, tabTop);
          c.lineTo((i * w) / tabs, h);
          c.stroke();
        }
        c.save();
        c.translate(((i + 0.5) * w) / tabs + 6, h - 6);
        c.rotate(-pi / 2);
        write(c, "GERALD", 0, -6, {
          who: "dee",
          px: 15,
          tool: "felt",
          color: "#b3241c",
        });
        write(c, "Dee 50-4F", 0, 9, {
          who: "dee",
          px: 12,
          tool: "felt",
          color: ink,
        });
        c.restore();
      }
      // Clear tape at the top corners.
      for (const [x, a] of [
        [12, 0.6],
        [w - 12, -0.6],
      ]) {
        c.save();
        c.translate(x, 10);
        c.rotate(a);
        c.fillStyle = "rgba(230,234,232,0.6)";
        c.fillRect(-20, -7, 40, 14);
        c.restore();
      }
    },
    false,
    127200,
  );
  canvas(
    "duetGeraldNote",
    128,
    128,
    (c, w, h) => {
      c.fillStyle = "#f9e56d";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(220,190,60,0.55)";
      c.fillRect(0, 0, w, 16);
      write(c, "FOUND HIM!!", 8, 44, {
        who: "a neighbour who found gerald",
        px: 22,
        tool: "pencil",
        color: "#3b3a38",
      });
      write(c, "he's right", 10, 74, {
        who: "a neighbour who found gerald",
        px: 18,
        tool: "pencil",
        color: "#3b3a38",
      });
      write(c, "below you", 10, 96, {
        who: "a neighbour who found gerald",
        px: 18,
        tool: "pencil",
        color: "#3b3a38",
      });
      // An arrow pointing down, at him.
      c.strokeStyle = "#3b3a38";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(108, 70);
      c.lineTo(108, 118);
      c.moveTo(100, 108);
      c.lineTo(108, 119);
      c.lineTo(116, 108);
      c.stroke();
    },
    false,
    16384,
  );
}

function shells() {
  if (shapes.duetGeraldShell) return;
  // An upper hemisphere, the carapace, mapped flat from above, a little
  // higher and wider over the back legs as Hermann's tortoises are.
  const g = new T.SphereGeometry(0.5, 30, 10, 0, 2 * pi, 0, pi / 2);
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const back = 1 + 0.08 * z;
    p.setXYZ(i, x * back, y * (1 + 0.1 * z) * (1 - 0.12 * (y / 0.5) ** 3), z);
    uv.setXY(i, x + 0.5, 0.5 - z);
  }
  g.computeVertexNormals();
  shapes.duetGeraldShell = g;
  shapes.duetGeraldPoster = posterSheet();
}

export function lostTortoise() {
  paint();
  shells();
  // The sticky note, centred on the poster's lower right.
  const noteBox = [0.56, 0.92, 0.27, 0.52];
  const noteMid = onBark(
    ((noteBox[0] + noteBox[1]) / 2 - 0.5) * P.W,
    P.y + ((noteBox[2] + noteBox[3]) / 2 - 0.5) * P.H,
    0.0045,
  );
  if (!shapes.duetGeraldNote)
    shapes.duetGeraldNote = sheet([noteBox], {
      lift: 0.0045,
      curl: 0.004,
      origin: noteMid,
      split: [4, 4],
    });

  const state = { found: false, at: -1 };
  let note = null;
  group(bed.x, 0, bed.z, tree.spin, () => {
    add("duetGeraldPoster", 0, 0, 0, 1, 1, 1, 0xffffff, "duetGeraldPoster");
    note = animateParts(
      ...noteMid,
      (m, time) => {
        if (!state.found) {
          m.makeScale(1e-4, 1e-4, 1e-4);
          return true;
        }
        if (state.at < 0) state.at = time;
        const k = ease(min(1, (time - state.at) / 0.6));
        m.makeRotationZ(0.06 * (1 - k)).scale(new T.Vector3(k, k, k));
        return k >= 1;
      },
      () =>
        add("duetGeraldNote", ...noteMid, 1, 1, 1, 0xffffff, "duetGeraldNote"),
      400,
    );
  });

  // Gerald, at the bare south end of the pit, head toward the sidewalk.
  const G = { x: 1.08, z: -11.83 };
  const ground = gardenHeight(G.x, G.z) ?? 0.018;
  const skin = 0x857a58,
    dark = 0x4a4130;
  const r = variation(6197);
  // His day: out, three slow bites, chew, half in, rest. Forty seconds.
  const cycle = 40;
  function head(time) {
    const t = ((time % cycle) + cycle) % cycle;
    let e = 0.25,
      dip = 0,
      chew = 0;
    if (t < 8) e = 0.25 + 0.75 * ease(t / 8);
    else if (t < 20) {
      e = 1;
      const u = ((t - 8) % 4) / 4;
      dip =
        u < 0.35 ? ease(u / 0.35) : u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45);
    } else if (t < 26) {
      e = 0.95;
      chew = sin((t - 20) * 6);
    } else if (t < 34) e = 0.95 - 0.7 * ease((t - 26) / 8);
    return { e, dip, chew, t };
  }
  group(G.x, ground, G.z, pi / 2, () => {
    // The carapace, the plastron under it and the bridge between.
    add(
      "duetGeraldShell",
      0,
      0.02,
      0,
      0.152,
      0.17,
      0.198,
      0xffffff,
      "duetGeraldShell",
    );
    add("ball", 0, 0.018, 0, 0.142, 0.026, 0.186, 0xd8c78f, "white");
    // A tail, tucked.
    add("ball", 0, 0.02, 0.1, 0.014, 0.012, 0.024, skin, "white", -0.3);
    // Legs: elephant legs in big scales. The front ones paddle now and
    // then as he leans in.
    for (const [x, z, front] of [
      [-0.058, -0.056, true],
      [0.058, -0.056, true],
      [-0.056, 0.058, false],
      [0.056, 0.058, false],
    ]) {
      animateParts(
        x,
        0.018,
        z,
        (m, time) => {
          const { t } = head(time);
          // Rest: inch the feet; leaning in: brace them.
          const step =
            t >= 34 ? sin(((t - 34) / 6) * pi) * (x < 0 ? 1 : -1) : 0;
          m.makeRotationX((front ? -0.25 : 0.15) * step).setPosition(
            0,
            0,
            (front ? -0.006 : 0.004) * step,
          );
          return false;
        },
        () => {
          add("ball", x, 0.016, z, 0.04, 0.036, 0.044, skin, "white");
          for (let k = 0; k < 3; k++)
            add(
              "ball",
              x + (k - 1) * 0.008,
              0.003,
              z + (front ? -0.02 : 0.018),
              0.005,
              0.004,
              0.007,
              0x6b6250,
              "white",
            );
        },
        10,
      );
    }
    // Neck and head, hinged inside the front of the shell.
    animateParts(
      0,
      0.034,
      -0.088,
      (m, time) => {
        const { e, dip, chew } = head(time);
        m.makeRotationX(-0.05 - 0.12 * dip)
          .multiply(new T.Matrix4().makeRotationY(0.07 * chew))
          .setPosition(0, -0.004 * dip, -0.04 * e - 0.008 * dip);
        return false;
      },
      () => {
        add("ball", 0, 0.034, -0.11, 0.032, 0.028, 0.06, skin, "white");
        add("ball", 0, 0.038, -0.14, 0.036, 0.032, 0.046, skin, "white");
        add("ball", 0, 0.035, -0.162, 0.02, 0.018, 0.016, dark, "white");
        for (const s of [-1, 1]) {
          add(
            "ball",
            s * 0.015,
            0.045,
            -0.148,
            0.008,
            0.008,
            0.008,
            0x0d0c0a,
            "white",
          );
          add(
            "ball",
            s * 0.0148,
            0.0505,
            -0.147,
            0.011,
            0.004,
            0.01,
            skin,
            "white",
          );
        }
      },
      10,
    );
    // The dandelion: a flat rosette, one flower already gone to a stub,
    // one he is working on, one clock gone to seed.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * pi + r(-0.2, 0.2),
        L = r(0.07, 0.11);
      add(
        "box",
        0.02 + sin(a) * L * 0.45,
        0.003,
        -0.215 + cos(a) * L * 0.45,
        0.012,
        0.002,
        L,
        k % 3 ? 0x4c7a2c : 0x5d8a34,
        "white",
        -0.12,
        a,
        0,
      );
    }
    add("pole", 0.03, 0.006, -0.225, 0.006, 0.012, 0.006, 0x9fb070, "white");
    add(
      "pole",
      0.0,
      0.11,
      -0.245,
      0.005,
      0.22,
      0.005,
      0xa5b578,
      "white",
      0,
      0,
      0.1,
    );
    add(
      "ball",
      -0.011,
      0.219,
      -0.245,
      0.032,
      0.032,
      0.032,
      0xf2eee2,
      "white",
      0,
      0,
      0,
      "fur",
    );
    animateParts(
      0.005,
      0.0,
      -0.215,
      (m, time) => {
        const { dip, t } = head(time);
        // Bitten: the flower is pulled toward him and springs back.
        const tug = t >= 8 && t < 20 ? dip : 0;
        m.makeRotationX(0.3 * tug);
        return false;
      },
      () => {
        add(
          "pole",
          0.005,
          0.016,
          -0.209,
          0.005,
          0.034,
          0.005,
          0x9fb070,
          "white",
          0.35,
          0,
          0,
        );
        add(
          "ball",
          0.005,
          0.032,
          -0.203,
          0.032,
          0.014,
          0.032,
          0xf3c11a,
          "white",
          0.35,
          0,
          0,
        );
        add(
          "ball",
          0.005,
          0.035,
          -0.202,
          0.016,
          0.008,
          0.016,
          0xe89c12,
          "white",
          0.35,
          0,
          0,
        );
      },
      10,
    );
    // Half buried in what came down off the tree this week.
    if (shapes.planeLeaf) {
      const leaves = [
        [0.07, 0.03, 0.12, 0],
        [-0.08, 0.004, 0.09, 0],
        [-0.06, 0.03, -0.07, 0],
        [0.085, 0.004, -0.03, 0],
        [0.0, 0.004, 0.14, 0],
        [-0.1, 0.004, -0.14, 0],
        [0.11, 0.004, 0.06, 0],
        [0.03, 0.088, 0.04, 0.25],
        [-0.035, 0.079, 0.06, -0.3],
        [0.06, 0.004, -0.13, 0],
      ];
      for (const [x, y, z, roll] of leaves) {
        const k = r(0.07, 0.12);
        add(
          "planeLeaf",
          x,
          y,
          z,
          k,
          0.048,
          k,
          [0xd77e16, 0xc54716, 0xdab136, 0xde7521][Math.floor(r(0, 4))],
          "veins",
          r(-0.09, 0.03),
          r(0, 2 * pi),
          roll,
          "petal",
        );
      }
    }
  });

  touch(
    G.x,
    ground + 0.06,
    G.z,
    0.14,
    2.6,
    () => "Tell someone you found Gerald",
    () => {
      state.found = true;
      if (note) note.asleep = false;
      worked.listen?.("egg", {
        id: "lost-tortoise",
        name: "Probably still nearby",
        line: "Found Gerald, 61, lost since Tuesday, eating a dandelion at the foot of the very tree his poster is taped to. Somebody left Dee a note.",
      });
    },
    () => !state.found,
  );
}
