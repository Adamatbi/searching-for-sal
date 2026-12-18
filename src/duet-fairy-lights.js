// Dario and Nina's balcony. On the third-floor landing of the fire escape
// at 51, outside the dancers' windows, a string of little bulbs on green
// wire is wound round and round the top rail from one end to the other.
// By day they are only glass beads. Vi's old afghan hangs over the rail
// to air, a camp chair is folded against the pier between the windows
// with ROW K painted across its back, and on an upturned milk crate there
// is a candle in a jar and a book of matches.
//
// Dario does lights for a living, so they do not simply come on. He has
// them on a dimmer cue, and when the street lamps switch on at dusk the
// string comes up on a thirty count, one bulb at a time from the plug end,
// and settles into a slow twinkle. A strip of spike tape on the rail by the
// plug says so. One bulb in the middle is wrapped in a scrap of blue gel,
// the same blue as the circle of Aunt Vi's flashlight. The second bulb from
// the far end is loose and flickers. Jiggle it and it clicks and holds
// steady, for a while.
import * as T from "three";
import {
  add,
  ball,
  box,
  line,
  plane,
  pole,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { lampPower } from "./moment.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, hypot } = Math;

// The facade of 51 (block.js: group(15.35, 0, 2 - 2 * 10, -pi / 2), id 7),
// local +z toward the street, +x north along the front. Its third-floor
// landing is facades.js platform(b, 2, floors[2] + 0.24): bar grating
// topped 0.054 above that, two top rails along the street edge at
// z = 1.458, y + 0.969 and y + 1.037. The stair up to the next landing
// leaves the deck at x = -1.734 and climbs over toward +x in the middle
// lane (z 0.5 to 1.28). The windows are at x = +-1.192, 1.27 wide, with
// jambs 0.697 either side, so the pier between them is x = -0.43 to 0.43.
const front = { x: 15.35, z: -18, yaw: -pi / 2 };
const Y = 7.25 + 0.24;
const deckTop = Y + 0.054;
const rail = { y: Y + 1.003, z: 1.458, ry: 0.058, rz: 0.032 };
const ends = [-2.55, 2.55];
const pitch = 0.19;

const wireGreen = 0x2c4a2b,
  bead = 0xe4e9de,
  warmLit = 0xffd98c,
  blueBead = 0x9db8e6,
  blueLit = 0x7ea8ff;

// The afghan over the rail, the crate by the plug end, the chair on the pier.
const blanket = { x: -0.82, w: 0.62 };
const crate = { x: 2.2, z: 0.84, w: 0.34, h: 0.28 };
const jar = { x: 2.13, z: 0.8, r: 0.038, h: 0.09 };

const wrap = (x) => {
  const t = ((x - ends[0]) / pitch) * 2 * pi;
  const s = sin(t),
    c = cos(t);
  const n = hypot(s, c);
  return {
    p: new T.Vector3(x, rail.y + rail.ry * s, rail.z + rail.rz * c),
    u: new T.Vector3(0, s / n, c / n),
  };
};

function textures() {
  // Vi's afghan: granny squares in leftover wool, joined in black.
  canvas("duetViAfghan", 256, 256, (c, w, h) => {
    const r = variation(5151);
    const wools = [
      "#c0392b",
      "#e2a33b",
      "#3d7a5a",
      "#7a4a8c",
      "#2f6f9f",
      "#e07a8f",
      "#d9c27a",
      "#8c5a3a",
    ];
    c.fillStyle = "#1d1b1c";
    c.fillRect(0, 0, w, h);
    const n = 4,
      s = w / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x0 = i * s + 3,
          y0 = j * s + 3,
          sz = s - 6;
        for (let k = 0; k < 4; k++) {
          c.fillStyle =
            k === 3 ? "#efe6d2" : wools[Math.floor(r() * wools.length)];
          const inset = (k * sz) / 8;
          c.fillRect(x0 + inset, y0 + inset, sz - 2 * inset, sz - 2 * inset);
        }
        // Clusters of treble stitches read as a faint grid of holes.
        c.fillStyle = "rgba(20,18,18,0.35)";
        for (let a = 0; a < 6; a++)
          for (let b = 0; b < 6; b++)
            if ((a + b) % 2 === 0)
              c.fillRect(x0 + 4 + a * (sz / 6), y0 + 4 + b * (sz / 6), 2, 2);
      }
  });
  // Spike tape on the rail by the plug, Dario's hand in marker.
  canvas("duetDarioTape", 256, 72, (c, w, h) => {
    c.fillStyle = "#f3f1ea";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,0.06)";
    c.fillRect(0, h - 10, w, 10);
    c.fillStyle = "#1e1f26";
    c.textBaseline = "middle";
    c.font = hand("dario", 30, "felt");
    c.fillText("LQ 1  HOUSE \u00bd  30 ct", 10, h / 2 + 2, w - 18);
  });
  // The back of the camp chair, painted through a stencil.
  canvas("duetRowK", 256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "rgba(238,226,190,0.92)";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 58px 'Courier New', monospace";
    c.fillText("ROW K", w / 2, h / 2 - 12);
    c.font = "bold 26px 'Courier New', monospace";
    c.fillText("SEAT 1", w / 2, h / 2 + 34);
  });
  // Milk crate side: a lattice of square holes.
  canvas("duetCrateSide", 128, 128, (c, w, h) => {
    c.fillStyle = "#2b5797";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#132a4d";
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++) c.fillRect(10 + i * 19, 14 + j * 21, 12, 13);
  });
}

function wire() {
  const step = 0.03;
  let prev = wrap(ends[0]).p;
  for (let x = ends[0] + step; x <= ends[1] + 1e-6; x += step) {
    const { p } = wrap(min(x, ends[1]));
    line(prev.x, prev.y, prev.z, p.x, p.y, p.z, 0.0022, wireGreen);
    prev = p;
  }
  // The far end: the last few centimetres hang loose with a cap on.
  const a = wrap(ends[0]).p;
  line(a.x, a.y, a.z, a.x - 0.03, a.y - 0.05, a.z + 0.01, 0.0022, wireGreen);
  ball(a.x - 0.03, a.y - 0.053, a.z + 0.01, 0.008, 0.012, 0.008, wireGreen);
  // The plug end off the rail, down the last pickets, across the grating and
  // round the crate to an orange junction on the sill of the right window.
  const b = wrap(ends[1]).p;
  const path = [
    [b.x, b.y, b.z],
    [2.6, Y + 0.95, 1.41],
    [2.61, deckTop + 0.005, 1.36],
    [1.86, deckTop + 0.005, 1.26],
    [1.76, deckTop + 0.005, 0.42],
    [1.74, 7.692, 0.33],
    [1.73, 7.692, 0.29],
  ];
  for (let i = 1; i < path.length; i++)
    line(...path[i - 1], ...path[i], 0.0024, wireGreen);
  box(1.72, 7.701, 0.26, 0.05, 0.032, 0.07, 0xe0782a);
  line(1.72, 7.696, 0.225, 1.7, 7.694, 0.06, 0.004, 0xe0782a);
  // Spike tape round the top rail beside the plug end, facing the deck.
  plane(
    2.36,
    Y + 1.037,
    rail.z - 0.0265,
    0.12,
    0.034,
    0xffffff,
    "duetDarioTape",
    pi,
  );
}

function afghan() {
  const { x, w } = blanket;
  const col = 0xffffff;
  box(x, Y + 1.068, rail.z, w, 0.026, 0.11, col, "duetViAfghan");
  box(x, Y + 0.8, rail.z + 0.05, w, 0.54, 0.014, col, "duetViAfghan");
  box(x, Y + 0.89, rail.z - 0.05, w, 0.36, 0.014, col, "duetViAfghan");
  // A black edging row and a few tassels along the outer hem.
  box(x, Y + 0.528, rail.z + 0.05, w, 0.014, 0.018, 0x1d1b1c);
  for (let k = 0; k < 7; k++) {
    const tx = x - w / 2 + 0.04 + k * ((w - 0.08) / 6);
    line(
      tx,
      Y + 0.522,
      rail.z + 0.052,
      tx + 0.004,
      Y + 0.48,
      rail.z + 0.055,
      0.004,
      k % 2 ? 0xc0392b : 0xe2a33b,
    );
  }
}

function chair() {
  // Folded and leaned back against the pier, feet out toward the stair.
  const foot = 0.47,
    head = 0.17,
    tall = 0.84;
  const lean = Math.atan2(foot - head, tall);
  // A point up the folded chair, t from the feet (0) to the top (1), and
  // the outward normal of its canvas.
  const at = (t, out = 0) => [
    0,
    deckTop + t * tall + out * sin(lean),
    foot - t * (foot - head) + out * cos(lean),
  ];
  box(...at(0.48), 0.4, 0.76, 0.03, 0x3b5a3f, "white", 0, -lean);
  // The painted back faces out across the deck.
  plane(...at(0.62, 0.0175), 0.34, 0.17, 0xffffff, "duetRowK", 0, -lean);
  for (const s of [-1, 1]) {
    line(
      s * 0.215,
      deckTop + 0.01,
      foot,
      s * 0.215,
      deckTop + tall,
      head,
      0.009,
      0xb9bdc2,
      "pole",
      "white",
      "metal",
    );
    line(
      s * 0.235,
      deckTop + 0.01,
      foot - 0.07,
      s * 0.225,
      deckTop + tall - 0.12,
      head + 0.05,
      0.008,
      0xb9bdc2,
      "pole",
      "white",
      "metal",
    );
    ball(s * 0.215, deckTop + 0.012, foot, 0.022, 0.018, 0.022, 0x1b1a1a);
    ball(s * 0.235, deckTop + 0.012, foot - 0.07, 0.02, 0.016, 0.02, 0x1b1a1a);
  }
  // The cup holder ring on one arm, and the carry strap.
  pole(0.235, deckTop + 0.55, 0.3, 0.034, 0.05, 0x2e4a33);
  line(
    -0.19,
    deckTop + 0.74,
    head + 0.04,
    0.19,
    deckTop + 0.74,
    head + 0.04,
    0.007,
    0x1f2a22,
  );
}

function table() {
  const top = deckTop + crate.h;
  box(
    crate.x,
    deckTop + crate.h / 2,
    crate.z,
    crate.w,
    crate.h,
    crate.w,
    0xffffff,
    "duetCrateSide",
    0.12,
  );
  // The candle in its jar, and a book of matches.
  pole(jar.x, top + jar.h / 2, jar.z, jar.r, jar.h, 0xd5e2da, "white", "glass");
  pole(jar.x, top + 0.032, jar.z, jar.r - 0.005, 0.064, 0xf0e3c8);
  ball(jar.x, top + 0.064, jar.z, 0.05, 0.006, 0.05, 0x8a6a3a);
  line(jar.x, top + 0.064, jar.z, jar.x, top + 0.074, jar.z, 0.0012, 0x1a1715);
  box(
    crate.x + 0.09,
    top + 0.004,
    crate.z + 0.08,
    0.045,
    0.006,
    0.03,
    0xb2332b,
    "white",
    0.4,
  );
  box(
    crate.x + 0.09,
    top + 0.0072,
    crate.z + 0.08,
    0.04,
    0.0006,
    0.026,
    0xf1e8d8,
    "white",
    0.4,
  );
  // A mug, left out.
  pole(crate.x - 0.06, top + 0.045, crate.z + 0.1, 0.038, 0.09, 0xe9dccb);
  pole(crate.x - 0.06, top + 0.085, crate.z + 0.1, 0.033, 0.006, 0x4a2e1e);
}

export function fairyLights() {
  textures();
  const r = variation(5103);
  const state = { onAt: null, steadyUntil: -1, jiggle: false, found: false };
  const cue = (time) => {
    const p = lampPower.value;
    if (p < 0.2) state.onAt = null;
    else if (state.onAt === null && p > 0.5) state.onAt = time;
  };
  const hidden = (m) => (m.makeScale(1e-4, 1e-4, 1e-4), false);

  // The bulbs, every twenty centimetres along the rail, none under the afghan.
  const bulbs = [];
  for (let k = 0; k <= 25; k++) {
    const x = -2.5 + k * 0.2;
    if (Math.abs(x - blanket.x) < blanket.w / 2 + 0.02) continue;
    const { p, u } = wrap(x);
    bulbs.push({
      x,
      w: p,
      c: p.clone().addScaledVector(u, 0.016),
      u,
      phase: r() * pi * 2,
      rate: 0.9 + r() * 0.8,
      loose: k === 1,
      blue: k === 13,
    });
  }
  // Up from the plug end, a count of one for each.
  bulbs.forEach((b) => (b.order = bulbs.filter((o) => o.x > b.x).length));

  const level = (b, time) => {
    cue(time);
    if (state.onAt === null) return 0;
    const u = (time - state.onAt - 1.5 - b.order * 1.25) / 0.45;
    return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  };
  const flicker = (time) => {
    if (state.jiggle) {
      state.steadyUntil = time + 80;
      state.jiggle = false;
    }
    if (time < state.steadyUntil) return 1;
    const n =
      sin(time * 5.3) +
      0.7 * sin(time * 12.9 + 1.3) +
      0.5 * sin(time * 1.7 + 0.4);
    return n > 0.3 ? 1 : 0;
  };

  group(front.x, 0, front.z, front.yaw, () => {
    wire();
    afghan();
    chair();
    table();
    for (const b of bulbs) {
      const tip = b.w.clone().addScaledVector(b.u, 0.008);
      line(b.w.x, b.w.y, b.w.z, tip.x, tip.y, tip.z, 0.0045, wireGreen);
      ball(b.c.x, b.c.y, b.c.z, 0.016, 0.016, 0.016, b.blue ? blueBead : bead);
      const pose = (m, time) => {
        let on = level(b, time);
        if (b.loose && on > 0) on *= flicker(time);
        if (on <= 0.01) return hidden(m);
        const s =
          on *
          (0.94 +
            0.06 * sin(time * b.rate + b.phase) +
            0.035 * sin(time * 3.3 * b.rate + b.phase * 2));
        m.makeScale(s, s, s);
        return false;
      };
      animateParts(
        b.c.x,
        b.c.y,
        b.c.z,
        pose,
        () =>
          add(
            "ball",
            b.c.x,
            b.c.y,
            b.c.z,
            0.021,
            0.021,
            0.021,
            b.blue ? blueLit : warmLit,
            "white",
            0,
            0,
            0,
            "glow",
          ),
        45,
      );
      if (b.loose)
        touch(
          b.c.x,
          b.c.y,
          b.c.z,
          0.04,
          1.2,
          () => "Jiggle the loose bulb",
          (audio) => {
            state.jiggle = true;
            audio?.fixture?.("cord", true);
            if (!state.found) {
              state.found = true;
              worked.listen?.("egg", {
                id: "duet-fairy-lights",
                name: "House to half",
                line: "Dario\u2019s fairy lights on the fire escape at 51 come up on a thirty count, one bulb at a time. The loose one at the end holds if you jiggle it, for a while.",
              });
            }
          },
          () => state.onAt !== null,
        );
    }
    // The candle is lit with the lights, and gutters a little.
    const flame = { x: jar.x, y: deckTop + crate.h + 0.086, z: jar.z };
    animateParts(
      flame.x,
      flame.y,
      flame.z,
      (m, time) => {
        cue(time);
        if (state.onAt === null || time < state.onAt + 0.8) return hidden(m);
        const f = 1 + 0.14 * sin(time * 9.7) + 0.09 * sin(time * 23.1 + 0.6);
        m.makeScale(
          0.9 + 0.1 * sin(time * 6.1),
          f,
          0.9 + 0.1 * sin(time * 6.1),
        );
        return false;
      },
      () =>
        add(
          "ball",
          flame.x,
          flame.y,
          flame.z,
          0.011,
          0.024,
          0.011,
          0xffc46b,
          "white",
          0,
          0,
          0,
          "glow",
        ),
      45,
    );
  });
}
