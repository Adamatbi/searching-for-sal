// Fern's crystal. In the middle window of Fern Dalton's fourth floor at 46
// Hudson, the one without the air conditioner, a cut-glass chandelier drop
// hangs on a length of fishing line from a cup hook under the head casing.
// The low sun comes in through the glass, and the drop throws little bars
// of spectrum across her conservatory: over the floorcloth and the club
// chairs, up the far wall, now and then onto the ceiling among the hanging
// pots. The line twists and untwists, so the rainbows drift, slide out to
// the end of their sweep and fade, and others come round. A passing cloud
// takes them all away for a while, and at dusk they go for good.
//
// Miss Alma, the crossing guard from Fern's story, saved the drop when the
// school on Grove Street took down the chandelier in its hall. She gave it
// to Fern for the seedlings, so they would know every colour the light
// comes in. Spin it and the rainbows race round the room.
import * as T from "three";
import {
  add,
  line,
  ring,
  plane,
  group,
  canvas,
  shapes,
  section,
  animateParts,
  pi,
} from "./render.js";
import { floors } from "./geography.js";
import { roomSun } from "./weather.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, exp, atan2, hypot, max, min, abs, sqrt } = Math;

// Room frame: 46 Hudson (block.js group(-4, 0, 2, pi/2)), fourth floor
// (floors[3]). Local +z points out to the street, the window glass is at
// z = 0, the floor at y = 0. The middle bay of 46 is at x = -0.947
// (addresses.js); its head casing's underside is at y = 2.5085, between
// z -0.223 and -0.097 (sashes.js).
const hook = { x: -0.947 + 0.18, y: 2.505, z: -0.165 };
const lineLength = 0.618;
const top = hook.y - lineLength; // the jump ring
const centre = new T.Vector3(hook.x, top - 0.034, hook.z);

// The sun the rooms take (weather.js roomSun), turned into this room's
// frame. For a building on the left a world +x is local +z and a world -z
// is local +x. The light travels away from the sun.
const travel = new T.Vector3(roomSun[2], -roomSun[1], -roomSun[0]).normalize();
const heading0 = atan2(travel.z, travel.x);
const elevation0 = atan2(travel.y, hypot(travel.x, travel.z));

// Seven facets that can throw a spectrum. Each one sweeps its bar of colour
// across the room as the drop turns, bright when it faces the sun, fading
// out at the ends of its sweep.
const facets = [
  { phase: 0.0, sweep: 0.62, lift: -0.16 },
  { phase: 0.9, sweep: 0.7, lift: 0.34 },
  { phase: 1.79, sweep: 0.55, lift: -0.04 },
  { phase: 2.69, sweep: 0.74, lift: 0.47 },
  { phase: 3.6, sweep: 0.6, lift: -0.27 },
  { phase: 4.48, sweep: 0.68, lift: 0.12 },
  { phase: 5.38, sweep: 0.58, lift: 0.6 },
];
const alphas = [0.26, 0.46, 0.66, 0.86];

// The conservatory as the light meets it (suites.js conservatory): floor,
// ceiling, the side walls and the back wall, the top of the round pedestal
// table between the club chairs and the iron trellis by Fern's bed.
const room = { x: 4.785, y: 2.978, back: -7.92, front: -0.13 };
const table = { x: -2.482, y: 0.781, z: -4.914, r: 0.546 };
const trellis = { z: -2.684, x0: 2.38, x1: 4.8, y: 2.96 };

function textures() {
  if (shapes.duetPrismDrop) return;
  // A pendalogue: a flattened teardrop with eight facets round it.
  const profile = [
    [0.0, 0.0],
    [0.0042, -0.0022],
    [0.0078, -0.0095],
    [0.0092, -0.0205],
    [0.0086, -0.031],
    [0.0062, -0.0405],
    [0.0031, -0.0475],
    [0.0, -0.0522],
  ].map(([r, y]) => new T.Vector2(r, y));
  shapes.duetPrismDrop = new T.LatheGeometry(profile, 8);
  shapes.duetPrismDrop.computeVertexNormals();
  // The octagon button above it, as on a chandelier chain.
  shapes.duetPrismOctagon = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  // Bars of spectrum with soft ends, at four strengths so they can fade.
  alphas.forEach((a, i) =>
    canvas("duetPrismSpot" + i, 128, 64, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.1, "#ff2614");
      g.addColorStop(0.26, "#ff8a1a");
      g.addColorStop(0.4, "#fff04a");
      g.addColorStop(0.55, "#52ff5e");
      g.addColorStop(0.7, "#2f86ff");
      g.addColorStop(0.9, "#8b3dff");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-in";
      c.save();
      c.translate(w / 2, h / 2);
      c.scale(w / 2, h / 2);
      const m = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      m.addColorStop(0, `rgba(0,0,0,${a})`);
      m.addColorStop(0.5, `rgba(0,0,0,${a * 0.88})`);
      m.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = m;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
      c.globalCompositeOperation = "source-over";
    }),
  );
}

// Where a ray from the drop first meets the room, and the face it meets.
const hit = new T.Vector3(),
  best = new T.Vector3(),
  normal = new T.Vector3();
function cast(from, d) {
  let near = Infinity;
  const tryPlane = (t, nx, ny, nz, inside) => {
    if (!(t > 0.05) || t >= near) return;
    hit.copy(from).addScaledVector(d, t);
    if (!inside(hit)) return;
    near = t;
    best.copy(hit);
    normal.set(nx, ny, nz);
  };
  const inRoom = (p) =>
    abs(p.x) <= room.x + 1e-3 &&
    p.y >= -1e-3 &&
    p.y <= room.y + 1e-3 &&
    p.z >= room.back - 1e-3 &&
    p.z <= room.front;
  tryPlane((0.009 - from.y) / d.y, 0, 1, 0, inRoom);
  tryPlane((room.y - from.y) / d.y, 0, -1, 0, inRoom);
  tryPlane((-room.x - from.x) / d.x, 1, 0, 0, inRoom);
  tryPlane((room.x - from.x) / d.x, -1, 0, 0, inRoom);
  tryPlane((room.back - from.z) / d.z, 0, 0, 1, inRoom);
  tryPlane(
    (table.y + 0.002 - from.y) / d.y,
    0,
    1,
    0,
    (p) => hypot(p.x - table.x, p.z - table.z) < table.r,
  );
  tryPlane(
    (trellis.z - from.z) / d.z,
    0,
    0,
    1,
    (p) => p.x > trellis.x0 && p.x < trellis.x1 && p.y < trellis.y,
  );
  return near;
}

export function prism() {
  textures();

  // Twist of the line (a slow torsion pendulum, stirred by the window's
  // draught), the spin a visitor gives it, and a small swing after a push.
  let kick = false,
    spunAt = -1e9,
    spin = 0,
    settled = 0;
  const twist = (t) =>
    0.55 * sin(0.13 * t) +
    0.35 * sin(0.051 * t + 1.3) +
    0.15 * sin(0.29 * t + 0.4) +
    settled +
    spin * (1 - exp(-max(0, t - spunAt) / 2.6));
  const swing = (t) => {
    const u = max(0, t - spunAt);
    return 0.05 * exp(-u / 4) * sin(3.9 * u) + 0.005 * sin(0.8 * t + 0.6);
  };
  // A cloud now and then. Rainbows thin out at dusk as the lamps come on.
  const sunny = (t) => {
    const s =
      sin(t * 0.031) + 0.6 * sin(t * 0.017 + 2) + 0.4 * sin(t * 0.073 + 1);
    const cloud = min(1, max(0, (s - 0.9) / 0.5));
    const dusk = min(1, max(0, lampPower.value));
    return (1 - cloud * cloud * (3 - 2 * cloud)) * (1 - dusk);
  };

  // Every spot, worked out once a frame.
  const spots = facets.map(() => ({
    level: -1,
    m: new T.Matrix4(),
  }));
  let last = -1;
  const d = new T.Vector3(),
    across = new T.Vector3(),
    u = new T.Vector3(),
    v = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  function think(t) {
    if (t === last) return;
    last = t;
    if (kick) {
      kick = false;
      settled += spin * (1 - exp(-max(0, t - spunAt) / 2.6));
      spin = 10 * 2.6;
      spunAt = t;
    }
    const theta = twist(t),
      light = sunny(t);
    facets.forEach((f, k) => {
      const s = spots[k];
      const face = cos(theta + f.phase);
      const strength = face > 0 ? face * face * light : 0;
      const level =
        strength > 0.78
          ? 3
          : strength > 0.52
            ? 2
            : strength > 0.28
              ? 1
              : strength > 0.08
                ? 0
                : -1;
      s.level = level;
      if (level < 0) return;
      const heading = heading0 + f.sweep * sin(theta + f.phase);
      const elevation = elevation0 + f.lift;
      d.set(
        cos(elevation) * cos(heading),
        sin(elevation),
        cos(elevation) * sin(heading),
      );
      const far = cast(centre, d);
      if (far === Infinity) return (s.level = -1);
      // The spectrum spreads sideways to the ray, and the bar lengthens
      // where it strikes a face at a slant.
      across.crossVectors(d, up).normalize();
      u.copy(across).addScaledVector(normal, -across.dot(normal));
      if (u.lengthSq() < 0.01)
        u.set(1, 0, 0).addScaledVector(normal, -normal.x);
      u.normalize();
      v.crossVectors(normal, u).normalize();
      const slant = min(3, 1 / max(0.25, abs(d.dot(normal))));
      const grow = 0.72 + 0.28 * sqrt(strength);
      const wide = (0.03 + 0.011 * far) * grow,
        tall = (0.014 + 0.004 * far) * grow * slant;
      s.m.makeBasis(
        u.clone().multiplyScalar(wide),
        v.clone().multiplyScalar(tall),
        normal.clone(),
      );
      s.m.setPosition(
        best.x + normal.x * 0.004 - centre.x,
        best.y + normal.y * 0.004 - centre.y,
        best.z + normal.z * 0.004 - centre.z,
      );
    });
  }

  const hidden = (m) => (m.makeScale(1e-4, 1e-4, 1e-4), false);
  const turn = new T.Matrix4();

  group(-4, 0, 2, pi / 2, () =>
    section(0, true, 3, () =>
      group(0, floors[3], 0, 0, () => {
        // The brass cup hook under the head casing.
        line(
          hook.x,
          hook.y + 0.004,
          hook.z,
          hook.x,
          hook.y - 0.006,
          hook.z,
          0.0009,
          0xb38851,
        );
        ring(
          hook.x + 0.003,
          hook.y - 0.009,
          hook.z,
          0.0032,
          0.0008,
          0xb38851,
          0,
          pi / 2,
        );

        // Line, jump ring, octagon and drop turn and swing together from
        // the hook.
        animateParts(
          hook.x,
          hook.y - 0.012,
          hook.z,
          (m, t) => {
            think(t);
            m.makeRotationZ(swing(t));
            m.multiply(turn.makeRotationY(twist(t)));
            return false;
          },
          () => {
            line(
              hook.x,
              hook.y - 0.012,
              hook.z,
              hook.x,
              top + 0.003,
              hook.z,
              0.00025,
              0xdfe8ec,
              "pole",
              "white",
              "glass",
            );
            ring(hook.x, top, hook.z, 0.0024, 0.0006, 0xc9a86c, 0, 0);
            add(
              "duetPrismOctagon",
              hook.x,
              top - 0.0055,
              hook.z,
              0.0105,
              0.0032,
              0.0105,
              0xf2faff,
              "white",
              pi / 2,
              0,
              0,
              "prism",
            );
            ring(hook.x, top - 0.0106, hook.z, 0.0016, 0.0005, 0xc9a86c, 0, 0);
            add(
              "duetPrismDrop",
              hook.x,
              top - 0.0122,
              hook.z,
              1,
              1,
              0.56,
              0xf2faff,
              "white",
              0,
              0,
              0,
              "prism",
            );
          },
          14,
        );

        // The rainbows. One rig for each facet at each strength; only the
        // strength that matches shows.
        facets.forEach((f, k) =>
          alphas.forEach((a, level) =>
            animateParts(
              centre.x,
              centre.y,
              centre.z,
              (m, t) => {
                think(t);
                const s = spots[k];
                if (s.level !== level) return hidden(m);
                m.copy(s.m);
                return false;
              },
              () =>
                plane(
                  centre.x,
                  centre.y,
                  centre.z,
                  1,
                  1,
                  0xffffff,
                  "duetPrismSpot" + level,
                  0,
                  0,
                  0,
                  "scar",
                ),
              14,
            ),
          ),
        );

        let found = false;
        touch(
          centre.x,
          centre.y,
          centre.z,
          0.045,
          1.4,
          () => "Spin the prism",
          (audio) => {
            kick = true;
            audio?.toy?.(
              "comb",
              [
                [84, 0.12],
                [88, 0.12],
                [91, 0.12],
                [96, 0.14],
                [100, 0.45],
              ],
              0.28,
            );
            if (!found) {
              found = true;
              worked.listen?.("egg", {
                id: "prism",
                name: "Every colour the light comes in",
                line: "Spun the crystal in Fern's window and sent rainbows round her plants. Miss Alma saved it from the chandelier in the old school hall on Grove Street.",
              });
            }
          },
        );
      }),
    ),
  );
}
