// The Grate Museum. On the east sidewalk outside the Night Owl (49 Hudson,
// block.js: group(15.35, 0, -8, -pi / 2)), in front of the south window bay
// (shopfronts.js bay(), local x -4.5 to -0.795, so world z -12.5 to -8.8),
// an old iron areaway grating is let into the flag (block.js paving(): east
// side, k -6, j 2, the flag centred on (14.42, -11.46)). Its frame is flush
// with the stone, its bearing bars run from the curb side to the building,
// and a hand's breadth of stone is left between it and the bulkhead base
// (shopfronts.js, 0x2f292e panels, whose face is at world x 15.18).
//
// The grate: centre (14.80, 0, -11.30), 0.84 m along the street (world z
// -11.72 to -10.88) and 0.56 m across it (world x 14.52 to 15.08).
//
// For seventy years things have gone down through the bars: dropped,
// shaken out of pockets, kicked, let go. Somebody has been keeping them.
// Down in the shallow pit, the building side is painted museum red, with
// two little shelves, and every object has a white card in a neat hand:
//
//   Retainer, 1994. Owner sought.
//   Token, one fare. Dropped 1971.
//   Bottle cap, cream soda, 1963.
//   Marble, cat's eye. Lost at play, 1958.
//   Pawn, white. Promoted 2009.
//   Key, red tag. Door unknown.
//   Harmonica, in C. Hums at :54. (The express goes under at :54.)
//   Taxi, 1988. Still for hire.
//   Shoe, left, size 2. The other went home. (On a tin-can plinth.)
//
// A painted sign leans at the foot of the red wall: THE GRATE MUSEUM,
// ADMISSION FREE, open when lit, please sign the book. The visitor book lies
// open on an upturned crate with a pencil on a string, signed by Ken, Asha,
// Ed (in train-order capitals) and little Lou (is the taxi for sale), and
// answered by the curator. Nobody has seen the curator. There is a cup of
// tea on a saucer in the corner, a whisk broom and the leaves of the week
// swept into a pile, and a string of tiny bulbs round the top of the pit.
//
// A loop of red string is tied round one bar, with a paper tag that says
// MUSEUM LIGHTS. Pull it (F) and the bulbs come on one by one and the
// little roof light on the taxi with them, and the whole collection can be
// seen through the bars, warm, from the sidewalk. Pull it again to switch
// off. At night the grate glows from afar while the lights are on.
//
// How it is drawn. The flag is one solid box, so the pit is a peep show, as
// with the gerbil engine and the squirrel bank: after the street is drawn, a
// mask the size of the opening writes the far depth there (no colour, and
// only in the camera's own picture), the pit is drawn next with depth
// tested as usual, and the grate itself last, over it. The pit is drawn only
// while the eye is above the sidewalk within a few metres of the grate;
// otherwise a dark (or, lit, amber) sheet under the bars stands for it.
// Nothing here is solid and nobody can climb in: the sidewalk's own
// elevation (geography.js) is 0 here, so a visitor of any size walks over
// the bars.
import * as T from "three";
import {
  group,
  canvas,
  shapes,
  animateParts,
  scene,
  eye,
  material,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand, write } from "./handwriting.js";
import { lampPower } from "./moment.js";
import { farZ } from "./photography.js";

const { sin, cos, min, max, hypot } = Math;
const tau = 2 * pi;

// The grate's frame: local +z towards the street (world -x), local +x to the
// north (world +z), y up from the top of the flag.
const GX = 14.8,
  GZ = -11.3,
  YAW = -pi / 2;
const F = new T.Matrix4()
  .makeTranslation(GX, 0, GZ)
  .multiply(new T.Matrix4().makeRotationY(YAW));
const HX = 0.42, // half the opening along the street
  HZ = 0.28, // half the opening across it
  TOP = 0.003, // the bars stand 3 mm proud of the stone
  SKIN = 0.002, // the mask and the dark sheet
  FLOOR = -0.45;
// The shelves on the red wall (building side, z = -HZ).
const UP = -0.17,
  LOW = -0.31,
  SHELF_Z = -HZ + 0.033,
  ITEM_Z = -0.252,
  CARD_Z = -0.222;
// The red string on the grate.
const LOOP = { x: -0.33, z: 0.19 };
const CURATOR = "the curator, est. 1961";

// ---- Pools of instances drawn after the street ---------------------------
// kind 'c' is lit by the room, 'b' a bulb (with its number), 'r' the taxi's
// roof light, 'k' as it is.
const pools = [];
function pool(geometry, map, mode, n, order, gate, side) {
  const mat = material(map, mode);
  if (side !== undefined) mat.side = side;
  const mesh = new T.InstancedMesh(geometry, mat, n);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = gate !== "pit";
  mesh.setColorAt(0, new T.Color());
  mesh.name = "duet / grate museum";
  scene.add(mesh);
  const p = {
    mesh,
    gate,
    base: [],
    kinds: [],
    put(m, col, kind = "c") {
      const i = mesh.count;
      if (i >= n) return;
      mesh.count++;
      mesh.setMatrixAt(i, m);
      p.base.push([
        ((col >> 16) & 255) / 255,
        ((col >> 8) & 255) / 255,
        (col & 255) / 255,
      ]);
      p.kinds.push(kind);
    },
  };
  pools.push(p);
  return p;
}
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4();
// A unit shape scaled, turned about x, then y, then z, and set at (x, y, z)
// in 'parent' (the grate's frame unless given).
function M(x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, parent = F) {
  out.makeScale(sx, sy, sz);
  if (ax) out.premultiply(turn.makeRotationX(ax));
  if (ay) out.premultiply(turn.makeRotationY(ay));
  if (az) out.premultiply(turn.makeRotationZ(az));
  return out.premultiply(shift.makeTranslation(x, y, z)).premultiply(parent);
}
const up = new T.Vector3(0, 1, 0),
  dir = new T.Vector3(),
  mid = new T.Vector3(),
  quat = new T.Quaternion(),
  ones = new T.Vector3();
function rod(p, a, b, r, col, kind = "c", parent = F) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  quat.setFromUnitVectors(up, dir.normalize());
  out.compose(mid, quat, ones.set(2 * r, len, 2 * r)).premultiply(parent);
  p.put(out, col, kind);
}
const frameAt = (x, y, z, yaw = 0) =>
  new T.Matrix4()
    .makeTranslation(x, y, z)
    .multiply(new T.Matrix4().makeRotationY(yaw))
    .premultiply(F);

// ---- Pictures --------------------------------------------------------------
const LABELS = {
  retainer: ["Retainer, 1994.", "Owner sought."],
  token: ["Token, one fare.", "Dropped 1971."],
  cap: ["Bottle cap,", "cream soda, 1963."],
  marble: ["Marble, cat’s eye.", "Lost at play, 1958."],
  pawn: ["Pawn, white.", "Promoted 2009."],
  key: ["Key, red tag.", "Door unknown."],
  harmonica: ["Harmonica, in C.", "Hums at :54."],
  taxi: ["Taxi, 1988.", "Still for hire."],
  shoe: ["Shoe, left, size 2.", "The other went home."],
};
function pictures() {
  for (const [name, [a, b]] of Object.entries(LABELS))
    canvas("duetGrateLabel_" + name, 220, 100, (c, w, h) => {
      c.fillStyle = "#f6f3ea";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(0,0,0,0.12)";
      c.lineWidth = 2;
      c.strokeRect(1, 1, w - 2, h - 2);
      c.fillStyle = "#1d1b1a";
      c.font = hand(CURATOR, 26, "pen");
      c.textAlign = "left";
      c.fillText(a, 12, 40, w - 22);
      c.fillText(b, 12, 80, w - 22);
    });
  // The sign: a painted board.
  canvas("duetGrateSign", 512, 150, (c, w, h) => {
    c.fillStyle = "#efe4c8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#8c2a24";
    c.lineWidth = 9;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#8c2a24";
    c.textAlign = "center";
    c.font = hand(CURATOR, 54, "felt");
    c.fillText("THE GRATE MUSEUM", w / 2, 66, w - 50);
    c.fillStyle = "#2a2522";
    c.font = hand(CURATOR, 30, "felt");
    c.fillText("ADMISSION FREE", w / 2, 104, w - 60);
    c.font = hand(CURATOR, 20, "pen");
    c.fillText("open when lit  ·  please sign the book", w / 2, 132, w - 60);
  });
  // The visitor book, open.
  canvas("duetGrateBook", 440, 300, (c, w, h) => {
    c.fillStyle = "#f2ead6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(80,60,30,0.18)";
    c.fillRect(w / 2 - 3, 0, 6, h);
    c.strokeStyle = "rgba(90,120,160,0.35)";
    c.lineWidth = 1;
    for (let y = 64; y < h - 10; y += 30) {
      c.beginPath();
      c.moveTo(14, y + 4);
      c.lineTo(w / 2 - 12, y + 4);
      c.moveTo(w / 2 + 12, y + 4);
      c.lineTo(w - 14, y + 4);
      c.stroke();
    }
    c.fillStyle = "#2a2622";
    c.textAlign = "left";
    c.font = hand(CURATOR, 28, "pen");
    c.fillText("VISITORS", 22, 40);
    const ink = { color: "#1f2a4a", px: 19, width: w / 2 - 40 };
    write(c, "Beautiful labels. Who does your lettering? Ken", 20, 64, {
      ...ink,
      who: "ken",
    });
    write(c, "Came back at night. Better than Saturn! Asha", 20, 154, {
      ...ink,
      who: "asha",
      color: "#2b2b2b",
    });
    write(c, "THE HARMONICA IS FLAT. E.V.", w / 2 + 18, 34, {
      ...ink,
      who: "ed",
    });
    write(c, "is the taxi for sale", w / 2 + 18, 124, {
      ...ink,
      who: "littlelou",
      color: "#3a3a3a",
      px: 22,
    });
    write(c, "Not for sale. Cur.", w / 2 + 18, 214, {
      ...ink,
      who: CURATOR,
      color: "#2a2622",
    });
  });
  canvas("duetGrateTag", 120, 64, (c, w, h) => {
    c.fillStyle = "#e9e0c6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#8a7a5a";
    c.beginPath();
    c.arc(12, h / 2, 5, 0, tau);
    c.fill();
    c.fillStyle = "#2a2522";
    c.textAlign = "center";
    c.font = hand(CURATOR, 19, "pen");
    c.fillText("MUSEUM", w / 2 + 8, 28);
    c.fillText("LIGHTS", w / 2 + 8, 52);
  });
  // Old brick, a little damp.
  canvas("duetGrateBrick", 256, 140, (c, w, h) => {
    c.fillStyle = "#5e5148";
    c.fillRect(0, 0, w, h);
    let s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const bh = 14,
      bw = 42;
    for (let row = 0; row * bh < h; row++)
      for (let x = (row % 2) * -bw * 0.5; x < w; x += bw) {
        const k = 0.75 + 0.35 * r();
        c.fillStyle = `rgb(${(128 * k) | 0},${(72 * k) | 0},${(56 * k) | 0})`;
        c.fillRect(x + 1.5, row * bh + 1.5, bw - 3, bh - 3);
      }
    const g = c.createLinearGradient(0, h, 0, h * 0.5);
    g.addColorStop(0, "rgba(30,26,22,0.6)");
    g.addColorStop(1, "rgba(30,26,22,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  canvas("duetGrateFloor", 256, 170, (c, w, h) => {
    c.fillStyle = "#6c645a";
    c.fillRect(0, 0, w, h);
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      c.fillStyle =
        r() < 0.5 ? "rgba(40,34,28,0.35)" : "rgba(170,160,145,0.25)";
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  });
}

// ---- The state of things ---------------------------------------------------
const state = {
  on: false,
  u: 0,
  last: -1,
  seen: false,
  gate: false,
  key: "",
  pulled: -1,
};
const smooth = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};
const BULBS = [];

export function grateMuseum() {
  pictures();
  const box = shapes.box,
    pole = shapes.pole,
    ball = shapes.ball,
    cap = shapes.cap,
    plane = shapes.plane;
  const ringGeo = new T.TorusGeometry(1, 0.12, 6, 24);
  const arcGeo = new T.TorusGeometry(1, 0.08, 4, 16, pi);
  const horseGeo = new T.TorusGeometry(1, 0.38, 5, 14, pi);

  // ---- The mask ------------------------------------------------------------
  const live = { value: 0 };
  const mask = new T.Mesh(
    new T.PlaneGeometry(2 * HX, 2 * HZ),
    new T.ShaderMaterial({
      uniforms: { farZ, live },
      vertexShader:
        "uniform float farZ,live;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=live>.5?vec4(p.xy,p.w*farZ,p.w):vec4(2.,2.,2.,1.);}",
      fragmentShader: "void main(){gl_FragColor=vec4(0.);}",
      colorWrite: false,
      depthWrite: true,
      depthFunc: T.AlwaysDepth,
      side: T.DoubleSide,
    }),
  );
  mask.matrixAutoUpdate = false;
  mask.matrix.copy(M(0, SKIN, 0, 1, 1, 1, -pi / 2));
  mask.matrixWorld.copy(mask.matrix);
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / grate museum mask";
  mask.onBeforeRender = (renderer, s, camera) => {
    live.value = camera === eye ? 1 : 0;
    mask.material.uniformsNeedUpdate = true;
  };
  scene.add(mask);

  // ---- The pit (drawn after the mask) ---------------------------------------
  const bricks = pool(
    plane,
    "duetGrateBrick",
    "label",
    3,
    6,
    "pit",
    T.DoubleSide,
  );
  const red = pool(plane, "white", "label", 1, 6, "pit", T.DoubleSide);
  const floor = pool(
    plane,
    "duetGrateFloor",
    "label",
    1,
    6,
    "pit",
    T.DoubleSide,
  );
  const parts = pool(box, "white", "label", 200, 6, "pit");
  const rods = pool(pole, "white", "label", 140, 6, "pit");
  const balls = pool(ball, "white", "label", 40, 6, "pit");
  const caps = pool(cap, "white", "label", 4, 6, "pit");
  const rings = pool(ringGeo, "white", "label", 6, 6, "pit");
  const arcs = pool(arcGeo, "white", "label", 2, 6, "pit");
  const horse = pool(horseGeo, "white", "label", 1, 6, "pit");
  const bulbs = pool(ball, "white", "glow", 24, 6, "pit");
  const sign = pool(plane, "duetGrateSign", "label", 1, 6, "pit");
  const book = pool(plane, "duetGrateBook", "label", 1, 6, "pit");
  const cards = {};
  for (const name of Object.keys(LABELS))
    cards[name] = pool(plane, "duetGrateLabel_" + name, "label", 1, 6, "pit");
  // ---- The grate and its string (always, last) -----------------------------
  const iron = pool(box, "white", "metal", 40, 7, false);
  const ironRods = pool(pole, "white", "metal", 4, 7, false);
  const veil = pool(plane, "white", "label", 1, 7, "veil");
  const loop = pool(ringGeo, "white", "label", 1, 7, false);
  const tag = pool(plane, "duetGrateTag", "label", 1, 7, false);
  const knot = pool(pole, "white", "label", 2, 7, false);

  const WOOD = 0xa27a4c,
    BRASS = 0xc2a04e,
    IRON = 0x2f2c2a,
    RED = 0xb22d2a,
    IVORY = 0xeee6d2;

  // ---- The pit's walls and floor --------------------------------------------
  const deep = -FLOOR;
  floor.put(M(0, FLOOR, 0, 2 * HX, 2 * HZ, 1, -pi / 2), 0xffffff);
  red.put(M(0, FLOOR / 2, -HZ, 2 * HX, deep, 1), 0x8a2f2a); // the red wall
  bricks.put(M(0, FLOOR / 2, HZ, 2 * HX, deep, 1, 0, pi), 0xffffff);
  bricks.put(M(-HX, FLOOR / 2, 0, 2 * HZ, deep, 1, 0, pi / 2), 0xffffff);
  bricks.put(M(HX, FLOOR / 2, 0, 2 * HZ, deep, 1, 0, -pi / 2), 0xffffff);
  // The red wall's picture rail and skirting.
  parts.put(M(0, -0.06, -HZ + 0.004, 2 * HX, 0.012, 0.008), 0x5a2420);
  parts.put(M(0, FLOOR + 0.012, -HZ + 0.004, 2 * HX, 0.024, 0.008), 0x3a2a22);

  // ---- The shelves ------------------------------------------------------------
  for (const y of [UP, LOW]) {
    parts.put(M(0, y - 0.006, SHELF_Z, 0.8, 0.012, 0.062), WOOD);
    parts.put(M(0, y - 0.0005, SHELF_Z + 0.03, 0.8, 0.002, 0.003), 0x8a6238); // the worn edge
    for (const x of [-0.34, 0, 0.34]) {
      parts.put(M(x, y - 0.026, -HZ + 0.012, 0.008, 0.028, 0.024), 0x3b3632);
      rod(
        rods,
        [x, y - 0.04, -HZ + 0.002],
        [x, y - 0.012, SHELF_Z + 0.02],
        0.0025,
        0x3b3632,
      );
    }
  }
  // A white card leaning on the shelf edge (or the floor), tilted to the sky.
  function card(name, x, y, z, yaw = 0, tilt = 0.95) {
    const h = 0.021,
      w = 0.046;
    cards[name].put(
      M(x, y + (h / 2) * cos(tilt) + 0.001, z, w, h, 1, -tilt, yaw),
      0xffffff,
    );
  }

  // ---- Upper shelf ----------------------------------------------------------
  // The retainer: a pink plate and its wire, round end to the front.
  {
    const x = -0.3,
      y = UP;
    horse.put(
      M(x, y + 0.0028, ITEM_Z - 0.006, 0.017, 0.017, 0.007, pi / 2),
      0xe592a4,
    );
    arcs.put(
      M(x, y + 0.006, ITEM_Z - 0.006, 0.022, 0.022, 0.02, pi / 2),
      0xd8dadc,
    );
    for (const s of [-1, 1])
      balls.put(
        M(x + s * 0.022, y + 0.006, ITEM_Z - 0.006, 0.004, 0.004, 0.004),
        0xd8dadc,
      );
    card("retainer", x, y, CARD_Z);
  }
  // The token, on edge, leaning back on a little block.
  {
    const x = -0.15,
      y = UP,
      lean = 0.32;
    parts.put(M(x, y + 0.004, ITEM_Z - 0.006, 0.014, 0.008, 0.006), 0x4a3a2a);
    rods.put(
      M(
        x,
        y + 0.0115 * cos(lean) + 0.001,
        ITEM_Z,
        0.023,
        0.0018,
        0.023,
        pi / 2 - lean,
      ),
      BRASS,
    );
    rods.put(
      M(
        x,
        y + 0.0115 * cos(lean) + 0.001,
        ITEM_Z,
        0.011,
        0.0022,
        0.011,
        pi / 2 - lean,
      ),
      0x8e7030,
    );
    card("token", x, y, CARD_Z);
  }
  // The bottle cap, crimped round its rim.
  {
    const x = 0,
      y = UP;
    rods.put(M(x, y + 0.003, ITEM_Z, 0.026, 0.006, 0.026), 0xb0302a);
    rods.put(M(x, y + 0.0031, ITEM_Z, 0.017, 0.0062, 0.017), 0xeadfc4);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * tau;
      parts.put(
        M(
          x + 0.0135 * cos(a),
          y + 0.0028,
          ITEM_Z + 0.0135 * sin(a),
          0.0026,
          0.0052,
          0.0034,
          0,
          -a,
        ),
        0x9a2622,
      );
    }
    card("cap", x, y, CARD_Z);
  }
  // The marble, in a brass ring so it keeps still.
  {
    const x = 0.15,
      y = UP;
    rings.put(M(x, y + 0.001, ITEM_Z, 0.007, 0.007, 0.007, pi / 2), BRASS);
    balls.put(M(x, y + 0.0095, ITEM_Z, 0.017, 0.017, 0.017), 0x3f86ad);
    balls.put(
      M(x + 0.002, y + 0.011, ITEM_Z + 0.006, 0.006, 0.011, 0.005, 0, 0.4, 0.5),
      0xe8823a,
    );
    balls.put(
      M(
        x - 0.003,
        y + 0.008,
        ITEM_Z + 0.006,
        0.005,
        0.009,
        0.005,
        0,
        -0.3,
        -0.6,
      ),
      0xf1e6c8,
    );
    card("marble", x, y, CARD_Z);
  }
  // The pawn.
  {
    const x = 0.3,
      y = UP;
    rods.put(M(x, y + 0.0025, ITEM_Z, 0.022, 0.005, 0.022), IVORY);
    rods.put(M(x, y + 0.0065, ITEM_Z, 0.018, 0.003, 0.018), 0xe2d8c0);
    caps.put(M(x, y + 0.019, ITEM_Z, 0.017, 0.022, 0.017), IVORY);
    rods.put(M(x, y + 0.031, ITEM_Z, 0.014, 0.003, 0.014), 0xe2d8c0);
    balls.put(M(x, y + 0.039, ITEM_Z, 0.014, 0.014, 0.014), IVORY);
    card("pawn", x, y, CARD_Z);
  }

  // ---- Lower shelf ------------------------------------------------------------
  // The key on a square of green felt, its red tag on a thread.
  {
    const x = -0.26,
      y = LOW,
      z = ITEM_Z;
    parts.put(M(x, y + 0.001, z, 0.064, 0.002, 0.042), 0x2e5a3a);
    rings.put(M(x - 0.02, y + 0.0035, z, 0.008, 0.008, 0.012, pi / 2), BRASS);
    parts.put(M(x + 0.004, y + 0.0035, z, 0.032, 0.003, 0.004), BRASS);
    parts.put(M(x + 0.015, y + 0.0035, z + 0.004, 0.004, 0.003, 0.006), BRASS);
    parts.put(M(x + 0.019, y + 0.0035, z + 0.0035, 0.003, 0.003, 0.005), BRASS);
    parts.put(
      M(x - 0.002, y + 0.0028, z - 0.012, 0.026, 0.0015, 0.016, 0, 0.35),
      RED,
    );
    rod(
      rods,
      [x - 0.026, y + 0.004, z - 0.002],
      [x - 0.012, y + 0.003, z - 0.01],
      0.0006,
      0xf0ebe0,
    );
    card("key", x, y, CARD_Z);
  }
  // The harmonica, holes to the front.
  {
    const x = 0,
      y = LOW,
      z = ITEM_Z;
    parts.put(M(x, y + 0.003, z, 0.1, 0.006, 0.026), 0xbfc2c4);
    parts.put(M(x, y + 0.0105, z + 0.0005, 0.097, 0.009, 0.025), 0x9b6b3a);
    parts.put(M(x, y + 0.018, z, 0.1, 0.006, 0.026), 0xc6c9cb);
    parts.put(M(x, y + 0.0212, z, 0.06, 0.0005, 0.02), 0x9ea2a5);
    for (let k = 0; k < 10; k++)
      parts.put(
        M(
          x - 0.0405 + k * 0.009,
          y + 0.0105,
          z + 0.0129,
          0.0055,
          0.005,
          0.0012,
        ),
        0x1a1512,
      );
    card("harmonica", x, y, CARD_Z);
  }
  // The taxi, nose to the north, turned a little to show its side.
  {
    const T0 = frameAt(0.25, LOW, ITEM_Z - 0.002, 0.15);
    const Y = 0xf2c12e;
    parts.put(M(0, 0.014, 0, 0.074, 0.014, 0.032, 0, 0, 0, T0), Y);
    parts.put(M(-0.004, 0.0275, 0, 0.038, 0.013, 0.029, 0, 0, 0, T0), Y);
    parts.put(
      M(-0.004, 0.027, 0, 0.0365, 0.008, 0.0295, 0, 0, 0, T0),
      0x2c3a48,
    );
    parts.put(M(-0.004, 0.034, 0, 0.039, 0.003, 0.03, 0, 0, 0, T0), Y);
    for (let k = 0; k < 8; k++)
      for (const s of [-1, 1])
        parts.put(
          M(
            -0.028 + k * 0.008,
            0.0165,
            s * 0.0162,
            0.008,
            0.003,
            0.0006,
            0,
            0,
            0,
            T0,
          ),
          k % 2 ? 0x161616 : 0xf2f2ee,
        );
    for (const sx of [-1, 1]) {
      parts.put(
        M(sx * 0.038, 0.009, 0, 0.003, 0.004, 0.03, 0, 0, 0, T0),
        0xc9ccce,
      );
      for (const sz of [-1, 1])
        rods.put(
          M(
            sx * 0.024,
            0.007,
            sz * 0.016,
            0.014,
            0.006,
            0.014,
            pi / 2,
            0,
            0,
            T0,
          ),
          0x181818,
        );
    }
    for (const sz of [-1, 1])
      balls.put(
        M(0.037, 0.015, sz * 0.01, 0.005, 0.005, 0.005, 0, 0, 0, T0),
        0xfff3cc,
      );
    bulbs.put(
      M(-0.004, 0.0385, 0, 0.012, 0.007, 0.007, 0, 0, 0, T0),
      0xffc45a,
      "r",
    );
    card("taxi", 0.25, LOW, CARD_Z);
  }

  // ---- The floor --------------------------------------------------------------
  // The sign, leaning at the foot of the red wall.
  {
    const tilt = 0.42,
      hgt = 0.1,
      zc = -HZ + 0.004 + (hgt / 2) * sin(tilt);
    sign.put(
      M(-0.19, FLOOR + (hgt / 2) * cos(tilt), zc, 0.32, hgt, 1, -tilt),
      0xffffff,
    );
    parts.put(
      M(
        -0.19,
        FLOOR + 0.002,
        -HZ + 0.006 + hgt * sin(tilt),
        0.33,
        0.004,
        0.006,
      ),
      0x6b4a2e,
    );
  }
  // The shoe on its tin-can plinth.
  {
    const x = 0.22,
      z = -0.12,
      P = FLOOR + 0.06;
    rods.put(M(x, FLOOR + 0.03, z, 0.07, 0.06, 0.07), 0x9ea3a6);
    for (const h of [0.012, 0.048])
      rods.put(M(x, FLOOR + h, z, 0.072, 0.003, 0.072), 0x8b9093);
    rods.put(M(x, P + 0.0005, z, 0.064, 0.001, 0.064), 0xb8bcbe);
    const S = frameAt(x, P, z, 0.5);
    const blue = 0xa9c3dc;
    parts.put(M(0, 0.003, 0, 0.072, 0.006, 0.03, 0, 0, 0, S), 0xdccfb6);
    balls.put(M(0.016, 0.012, 0, 0.04, 0.022, 0.03, 0, 0, 0, S), blue);
    balls.put(M(-0.015, 0.02, 0, 0.034, 0.036, 0.028, 0, 0, 0, S), blue);
    rings.put(
      M(-0.013, 0.036, 0, 0.011, 0.011, 0.01, pi / 2, 0, 0, S),
      0x8fa9c2,
    );
    for (let k = 0; k < 3; k++)
      parts.put(
        M(
          0.002 + k * 0.007,
          0.024 - k * 0.003,
          0,
          0.002,
          0.0015,
          0.022,
          0,
          0,
          -0.5,
          S,
        ),
        0xf3efe6,
      );
    balls.put(
      M(-0.003, 0.03, 0.012, 0.004, 0.004, 0.004, 0, 0, 0, S),
      0xf3efe6,
    );
    card("shoe", x, FLOOR, z + 0.058, 0, 1.15);
  }
  // The visitor book, open on an upturned crate, with its pencil on a string.
  {
    const x = -0.17,
      z = 0.04,
      C = FLOOR + 0.04;
    parts.put(M(x, FLOOR + 0.02, z, 0.13, 0.04, 0.09), 0x8e6a42);
    for (const s of [-1, 1])
      parts.put(
        M(x, FLOOR + 0.02, z + s * 0.0455, 0.132, 0.008, 0.002),
        0x6e5032,
      );
    parts.put(M(x, C + 0.002, z, 0.118, 0.004, 0.08), 0x2f4a38);
    parts.put(M(x, C + 0.005, z, 0.112, 0.003, 0.075), 0xe8e0cc);
    book.put(M(x, C + 0.0068, z, 0.11, 0.075, 1, -pi / 2), 0xffffff);
    rod(
      rods,
      [x + 0.06, C + 0.007, z + 0.03],
      [x + 0.08, C + 0.007, z - 0.005],
      0.0025,
      0xe8b830,
    );
    rod(
      rods,
      [x + 0.08, C + 0.007, z - 0.005],
      [x + 0.083, C + 0.007, z - 0.01],
      0.0025,
      0xd98a8a,
    );
    rod(
      rods,
      [x + 0.06, C + 0.007, z + 0.03],
      [x + 0.045, C + 0.006, z + 0.036],
      0.0005,
      0xf0ebe0,
    );
  }
  // The curator's tea, a whisk broom and the week's leaves.
  {
    const x = 0.35,
      z = 0.1;
    rods.put(M(x, FLOOR + 0.001, z, 0.04, 0.002, 0.04), 0xf1ece0);
    caps.put(M(x, FLOOR + 0.011, z, 0.026, 0.018, 0.026, pi), 0xf6f1e6);
    rods.put(M(x, FLOOR + 0.0195, z, 0.022, 0.001, 0.022), 0x6b3f1c);
    rings.put(M(x + 0.015, FLOOR + 0.012, z, 0.005, 0.005, 0.005), 0xf6f1e6);
    rod(
      rods,
      [x - 0.008, FLOOR + 0.02, z],
      [x - 0.014, FLOOR + 0.002, z + 0.016],
      0.0004,
      0xf0ebe0,
    );
    parts.put(
      M(x - 0.014, FLOOR + 0.0015, z + 0.018, 0.008, 0.001, 0.006),
      0xd23b2f,
    );
  }
  {
    const x = -0.36,
      z = 0.2;
    rod(
      rods,
      [x - 0.03, FLOOR + 0.004, 0.236],
      [x - 0.03, FLOOR + 0.055, 0.252],
      0.01,
      0xc9a35c,
    );
    rod(
      rods,
      [x - 0.03, FLOOR + 0.055, 0.252],
      [x - 0.03, FLOOR + 0.13, HZ - 0.008],
      0.003,
      0x8b5a2b,
    );
    let s = 3;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 12; k++) {
      const a = r() * tau,
        d = 0.03 * Math.sqrt(r());
      parts.put(
        M(
          x + 0.03 + d * cos(a),
          FLOOR + 0.002 + 0.002 * k * 0.3,
          z - 0.02 + d * sin(a),
          0.03,
          0.0012,
          0.022,
          0.2 * r(),
          a,
          0.2 * r(),
        ),
        [0xb5762e, 0x9a5a22, 0xc89a3a, 0x7d4f22][k % 4],
      );
    }
    // A spent match and a button, waiting to be catalogued.
    rod(
      rods,
      [0.05, FLOOR + 0.002, 0.15],
      [0.09, FLOOR + 0.002, 0.16],
      0.0012,
      0xd8c8a0,
    );
    balls.put(M(0.09, FLOOR + 0.0025, 0.16, 0.004, 0.004, 0.004), 0x2a2a2a);
    rods.put(M(0.12, FLOOR + 0.001, 0.13, 0.014, 0.002, 0.014), 0x5a3d6e);
  }

  // ---- The lights: a string of little bulbs round three sides, and the
  // pull switch on the street-side wall that the red string works.
  {
    const y = -0.032,
      path = [
        [-HX + 0.012, y, HZ - 0.06],
        [-HX + 0.012, y, -HZ + 0.012],
        [HX - 0.012, y, -HZ + 0.012],
        [HX - 0.012, y, HZ - 0.06],
      ];
    const seg = [];
    for (let i = 0; i < path.length - 1; i++) {
      const [a, b] = [path[i], path[i + 1]];
      const len = hypot(b[0] - a[0], b[2] - a[2]),
        n = max(1, Math.round(len / 0.095));
      for (let k = 0; k < n; k++) seg.push([a, b, k / n, (k + 1) / n]);
    }
    const at = (a, b, u) => [
      a[0] + (b[0] - a[0]) * u,
      a[1] + (b[1] - a[1]) * u,
      a[2] + (b[2] - a[2]) * u,
    ];
    let i = 0;
    for (const [a, b, u0, u1] of seg) {
      const p0 = at(a, b, u0),
        p1 = at(a, b, u1),
        pm = [(p0[0] + p1[0]) / 2, y - 0.008, (p0[2] + p1[2]) / 2];
      rod(rods, p0, pm, 0.0007, 0x1c1a18);
      rod(rods, pm, p1, 0.0007, 0x1c1a18);
      rods.put(M(pm[0], pm[1] - 0.003, pm[2], 0.004, 0.006, 0.004), 0x2a2622);
      bulbs.put(
        M(pm[0], pm[1] - 0.011, pm[2], 0.011, 0.014, 0.011),
        0xffd28a,
        "b" + i,
      );
      BULBS.push(i++);
    }
    // The switch, and the red string from the grate down to it.
    parts.put(M(LOOP.x, -0.075, HZ - 0.008, 0.026, 0.04, 0.014), 0xd9d4c6);
    rods.put(
      M(LOOP.x, -0.075, HZ - 0.016, 0.006, 0.004, 0.006, pi / 2),
      0x3a3632,
    );
    rod(
      rods,
      [LOOP.x, -0.03, LOOP.z - 0.02],
      [LOOP.x, -0.095, HZ - 0.018],
      0.0008,
      RED,
    );
    rod(
      rods,
      [LOOP.x, -0.002, LOOP.z - 0.02],
      [LOOP.x, -0.03, LOOP.z - 0.02],
      0.0008,
      RED,
    );
    rod(rods, path[0], [LOOP.x, -0.06, HZ - 0.01], 0.0007, 0x1c1a18);
  }

  // ---- The grate --------------------------------------------------------------
  const bars = 24;
  for (let i = 0; i < bars; i++) {
    const x = -HX + ((i + 0.5) * 2 * HX) / bars;
    iron.put(M(x, TOP - 0.0135, 0, 0.005, 0.027, 2 * HZ), IRON);
  }
  for (const s of [-1, 1]) {
    // The angle frame: a flange on the stone and a leg down the opening.
    iron.put(
      M(0, TOP / 2, s * (HZ + 0.015), 2 * HX + 0.06, TOP, 0.03),
      0x34302d,
    );
    iron.put(M(s * (HX + 0.015), TOP / 2, 0, 0.03, TOP, 2 * HZ), 0x34302d);
    iron.put(M(0, TOP - 0.02, s * (HZ + 0.002), 2 * HX, 0.04, 0.004), IRON);
    iron.put(M(s * (HX + 0.002), TOP - 0.02, 0, 0.004, 0.04, 2 * HZ), IRON);
  }
  for (const z of [-0.14, 0, 0.14])
    rod(ironRods, [-HX, TOP - 0.004, z], [HX, TOP - 0.004, z], 0.0025, IRON);
  veil.put(M(0, SKIN, 0, 2 * HX, 2 * HZ, 1, -pi / 2), 0xffffff);
  // The red string: tied round a bar, a loop on top, and its tag.
  const barX = -HX + ((2.5 + 0.5) * 2 * HX) / bars;
  knot.put(M(barX, TOP + 0.0005, LOOP.z - 0.02, 0.008, 0.003, 0.008), RED);
  rod(
    knot,
    [barX, TOP + 0.0005, LOOP.z - 0.02],
    [LOOP.x, TOP + 0.0008, LOOP.z - 0.004],
    0.0008,
    RED,
  );
  const putLoop = (lift) => {
    loop.mesh.count = 0;
    loop.base.length = 0;
    loop.kinds.length = 0;
    loop.put(
      M(
        LOOP.x,
        TOP + 0.001 + lift,
        LOOP.z + 0.01,
        0.014,
        0.014,
        0.02,
        pi / 2 - lift * 20,
        0,
        0,
      ),
      RED,
    );
    tag.mesh.count = 0;
    tag.base.length = 0;
    tag.kinds.length = 0;
    tag.put(
      M(
        LOOP.x + 0.022,
        TOP + 0.0012 + lift,
        LOOP.z + 0.03,
        0.03,
        0.016,
        1,
        -pi / 2 + lift * 10,
        0.4,
      ),
      0xffffff,
    );
    loop.mesh.instanceMatrix.needsUpdate = true;
    tag.mesh.instanceMatrix.needsUpdate = true;
    colour(loop, [1, 1, 1]);
    colour(tag, [1, 1, 1]);
  };

  // ---- Light ------------------------------------------------------------------
  function colour(p, L, bulb) {
    const C = p.mesh.instanceColor.array;
    for (let i = 0; i < p.base.length; i++) {
      const b = p.base[i],
        kind = p.kinds[i];
      const f =
        kind === "c" || kind === "k"
          ? kind === "k"
            ? [1, 1, 1]
            : L
          : bulb(kind);
      C[i * 3] = min(1.4, b[0] * f[0]);
      C[i * 3 + 1] = min(1.4, b[1] * f[1]);
      C[i * 3 + 2] = min(1.4, b[2] * f[2]);
    }
    p.mesh.instanceColor.needsUpdate = true;
  }
  function relight() {
    const night = min(1, max(0, lampPower.value)),
      day = 1 - night,
      u = state.u,
      glow = smooth(u);
    // Daylight down through the bars, and the museum's own warm bulbs.
    const L = [
      0.05 + 0.3 * day + glow * 1.0,
      0.05 + 0.3 * day + glow * 0.82,
      0.07 + 0.34 * day + glow * 0.56,
    ];
    const n = BULBS.length;
    const bulb = (kind) => {
      if (kind === "r") {
        const k = smooth((u - 0.85) / 0.15);
        return [0.25 + 0.95 * k, 0.22 + 0.9 * k, 0.18 + 0.75 * k];
      }
      const i = +kind.slice(1),
        k = smooth((u * (n + 2) - i) / 1.5);
      const dull = 0.2 + 0.25 * day;
      return [
        dull + (1.15 - dull) * k,
        dull * 0.92 + (1.0 - dull * 0.92) * k,
        dull * 0.8 + (0.7 - dull * 0.8) * k,
      ];
    };
    for (const p of pools) if (p.gate === "pit") colour(p, L, bulb);
    const v = 0.06 + 0.05 * day;
    colour(veil, [
      v + glow * (0.35 + 0.45 * night),
      v + glow * (0.24 + 0.3 * night),
      v * 0.9 + glow * (0.1 + 0.12 * night),
    ]);
  }

  for (const p of pools) {
    p.mesh.instanceMatrix.needsUpdate = true;
    if (p !== loop && p !== tag) colour(p, [1, 1, 1], () => [1, 1, 1]);
  }
  putLoop(0);
  relight();

  // ---- Every frame, within reach --------------------------------------------
  let clock = 0;
  function tick(time) {
    clock = time;
    const dt = state.last < 0 ? 0 : min(0.1, max(0, time - state.last));
    state.last = time;
    const target = state.on ? 1 : 0;
    if (state.u !== target) {
      const rate = state.on ? 1 / 1.6 : 1 / 0.35;
      state.u =
        state.u < target
          ? min(target, state.u + dt * rate)
          : max(target, state.u - dt * rate);
    }
    // The pit is drawn only while the eye is above the sidewalk close by.
    const p = eye.position,
      d = hypot(p.x - GX, p.z - GZ);
    const gate = d < 3.4 && p.y > 0.012 && p.y < 3 && p.x < 15.2;
    if (gate !== state.gate) {
      state.gate = gate;
      for (const q of pools) {
        if (q.gate === "pit") q.mesh.visible = gate;
        if (q.gate === "veil") q.mesh.visible = !gate;
      }
      mask.visible = gate;
    }
    const key = `${state.u.toFixed(3)} ${lampPower.value.toFixed(2)}`;
    if (key !== state.key) {
      state.key = key;
      relight();
    }
    // The string jumps when it is pulled.
    if (state.pulled >= 0) {
      const s = time - state.pulled;
      const lift = s < 0.35 ? 0.008 * sin((s / 0.35) * pi) : 0;
      putLoop(lift);
      if (s >= 0.35) state.pulled = -1;
    }
  }

  group(GX, 0, GZ, YAW, () => {
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        tick(t);
        return false;
      },
      () => {},
      30,
    );
    touch(
      LOOP.x,
      TOP + 0.004,
      LOOP.z,
      0.3,
      2.4,
      () =>
        state.on
          ? "Switch off the museum lights"
          : "Pull the string tagged MUSEUM LIGHTS",
      (audio) => lights(!state.on, audio),
    );
  });

  function lights(on = !state.on, audio) {
    if (on === state.on) return state.on;
    state.on = on;
    state.pulled = clock;
    audio?.toy?.("pop");
    if (on) {
      audio?.toy?.(
        "comb",
        [
          [76, 1],
          [79, 1],
          [83, 1],
          [88, 2],
        ],
        0.14,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "grate-museum",
          name: "The Grate Museum",
          line: "Pulled the red string on the grate outside the Night Owl and the museum lights came on below: a retainer (owner sought), a token, a toy taxi still for hire, a size 2 shoe, and a visitor book. Admission free.",
        });
      }
    }
    return state.on;
  }
  window.__duetGrateMuseum = {
    lights: (on) => lights(on ?? !state.on, null),
    get state() {
      return { on: state.on, u: state.u, gate: state.gate };
    },
  };
}
