// A toll bridge for ants, outside the toy shop at 45. The Park twins on the
// third floor build castles with drawbridges that work on a piece of
// string ("It worked three times."), and they gave their house two red
// roofs so they could pick it out from the F train. This one they built
// on the pavement over a crack in the flag: a cut-down juice carton for
// the gatehouse, two cardboard tubes for towers with red paper roofs, and
// two lolly sticks for the bridge. A string runs from the end of the
// bridge over the wall and out along the flag to a curtain ring, so you
// can raise it. Lou did the sign. Robin ruled the lines first. Somebody
// has already paid the toll.
import * as T from 'three';
import { add, box, ball, line, ring, plane, group, canvas, shapes, animateParts, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { variation } from './street-trees.js';
import { elevation } from './geography.js';

const { sin, cos, min, max } = Math;

// On the flag between the toy shop window and the curb, the gate facing
// the street (local +z points out toward the road).
const at = { x: 12.9, z: 11.1, yaw: -pi / 2 };

const card = 0xc4955c, // brown cardboard
  carton = 0xe9e2d2, // the waxed white of the juice carton
  roof = 0xb63824, // red paper, the same red as the roofs of their house
  stick = 0xd9b47c, // lolly sticks
  twine = 0xe8e0cc;

// The bridge: hinged at the foot of the gate, it lies across the crack.
const hinge = new T.Vector3(0, 0.0035, -0.031),
  span = 0.092;
// Where each side of the string leaves the bridge and goes over the wall.
const ties = [-0.0125, 0.0125].map((x) => ({
  bridge: new T.Vector3(x, 0.0035, -0.031 + 0.084),
  wall: new T.Vector3(x * 2.4, 0.077, -0.036),
}));

function paint() {
  // Grey crayon bricks on the white carton, gone over twice where the
  // crayon was new, and a black doorway coloured in hard.
  canvas('duetCastleWall', 256, 192, (c, w, h) => {
    const r = variation(4501);
    c.fillStyle = '#e9e2d2';
    c.fillRect(0, 0, w, h);
    c.lineWidth = 2.2;
    c.strokeStyle = 'rgba(70,66,64,0.8)';
    for (let row = 0; row < 8; row++) {
      const y = 8 + row * 23 + r(-2, 2);
      c.beginPath();
      c.moveTo(r(0, 6), y);
      c.lineTo(w - r(0, 6), y + r(-3, 3));
      c.stroke();
      for (let k = row % 2 ? 20 : 2; k < w; k += 38) {
        c.beginPath();
        c.moveTo(k + r(-2, 2), y);
        c.lineTo(k + r(-3, 3), y + 23);
        c.stroke();
      }
    }
    // The door, arched, with crayon strokes going every which way.
    c.fillStyle = '#1b1715';
    c.beginPath();
    c.moveTo(w / 2 - 50, h);
    c.lineTo(w / 2 - 50, h - 92);
    c.arc(w / 2, h - 92, 50, pi, 0);
    c.lineTo(w / 2 + 50, h);
    c.fill();
    c.strokeStyle = 'rgba(10,8,8,0.9)';
    c.lineWidth = 3;
    for (let k = 0; k < 40; k++) {
      c.beginPath();
      const x = w / 2 + r(-48, 48),
        y = h - r(4, 120);
      c.moveTo(x, y);
      c.lineTo(x + r(-14, 14), y + r(-14, 14));
      c.stroke();
    }
  });
  // A cardboard tube with its spiral seam, and bricks drawn round it.
  canvas('duetCastleTube', 256, 128, (c, w, h) => {
    const r = variation(4502);
    c.fillStyle = '#c4955c';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,58,30,0.6)';
    c.lineWidth = 2;
    for (let k = -2; k < 4; k++) {
      c.beginPath();
      c.moveTo(k * 90, h);
      c.lineTo(k * 90 + 180, 0);
      c.stroke();
    }
    c.strokeStyle = 'rgba(120,40,30,0.75)';
    c.lineWidth = 2.6;
    for (let row = 0; row < 6; row++) {
      const y = 10 + row * 20 + r(-2, 2);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y + r(-2, 2));
      c.stroke();
      for (let k = row % 2 ? 22 : 0; k < w; k += 44) {
        c.beginPath();
        c.moveTo(k, y);
        c.lineTo(k + r(-2, 2), y + 20);
        c.stroke();
      }
    }
    // An arrow slit on the street side of each tower.
    c.fillStyle = '#1b1715';
    c.fillRect(w * 0.5 - 4, 34, 8, 30);
  });
  // The sign on an index card: Robin's ruled lines, Lou's letters.
  canvas('duetCastleSign', 256, 160, (c, w, h) => {
    c.fillStyle = '#f3efe4';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(214,72,72,0.75)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 30);
    c.lineTo(w, 30);
    c.stroke();
    c.strokeStyle = 'rgba(90,140,200,0.55)';
    c.lineWidth = 1.5;
    for (const y of [64, 104, 144]) {
      c.beginPath();
      c.moveTo(14, y);
      c.lineTo(w - 10, y + 1);
      c.stroke();
    }
    write(c, 'TOL BRIJ', w / 2 - 4, 58, { who: 'littlelou', px: 20, color: '#2b2b33', align: 'center' });
    write(c, 'ANTS 1 CRUM', w / 2, 98, { who: 'littlelou', px: 18, color: '#2b2b33', align: 'center' });
    write(c, 'L + R Park', w - 18, 140, { who: 'robin', px: 15, tool: 'felt', color: '#b63824', align: 'right' });
  });
}

export function drawbridge() {
  paint();
  shapes.duetCone ??= new T.ConeGeometry(0.5, 1, 20);
  const y0 = elevation(at.x, at.z);
  const state = { up: 0, from: 0, to: 0, at: null, seen: false };
  const rigs = [];
  const raised = (time) => {
    if (state.at === null) state.at = time;
    const t = min(1, max(0, (time - state.at) / 1.4));
    const e = t * t * (3 - 2 * t);
    state.up = state.from + (state.to - state.from) * e;
    return t >= 1;
  };
  // How far the bridge is lifted, from flat (0) to shut against the door.
  const angle = () => state.up * pi * 0.49;
  const tipOf = (p, a) => {
    const d = p.z - hinge.z;
    return new T.Vector3(p.x, hinge.y + d * sin(a), hinge.z + d * cos(a));
  };

  group(at.x, y0, at.z, at.yaw, () => {
    // The crack the bridge goes over.
    canvas('duetCastleCrack', 256, 64, (c, w, h) => {
      const r = variation(4503);
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#17130f';
      c.strokeStyle = '#17130f';
      // A wandering split, widest under the bridge, with a branch or two.
      const path = [];
      let y = h / 2;
      for (let x = 0; x <= w; x += 6) {
        y = max(14, min(h - 14, y + r(-4, 4)));
        path.push([x, y]);
      }
      c.beginPath();
      path.forEach(([x, y], i) => {
        const half = 1 + 5 * Math.exp(-(((x - w / 2) / (w * 0.22)) ** 2)) + r(0, 1.5);
        i ? c.lineTo(x, y - half) : c.moveTo(x, y - half);
      });
      for (let i = path.length - 1; i >= 0; i--) {
        const [x, y] = path[i];
        const half = 1 + 5 * Math.exp(-(((x - w / 2) / (w * 0.22)) ** 2)) + r(0, 1.5);
        c.lineTo(x, y + half);
      }
      c.fill();
      c.lineWidth = 1.6;
      for (const k of [9, 31]) {
        let [x, y] = path[k];
        c.beginPath();
        c.moveTo(x, y);
        for (let j = 0; j < 6; j++) c.lineTo((x += r(4, 9)), (y += r(-7, 3)));
        c.stroke();
      }
    });
    plane(0, 0.0004, 0.014, 0.34, 0.06, 0x2a2622, 'duetCastleCrack', 0, -pi / 2);

    // The gatehouse: the bottom of a juice carton, open side down.
    box(0, 0.035, -0.075, 0.108, 0.07, 0.078, carton, 'white');
    plane(0, 0.035, -0.0355, 0.108, 0.07, 0xffffff, 'duetCastleWall');
    for (let k = -2; k <= 2; k++) box(k * 0.023, 0.0765, -0.04, 0.012, 0.013, 0.007, carton, 'white');
    // The towers, with their red paper roofs, and a flag on the taller.
    for (const [x, h] of [
      [-0.07, 0.105],
      [0.07, 0.096],
    ]) {
      add('pole', x, h / 2, -0.05, 0.042, h, 0.042, 0xffffff, 'duetCastleTube', 0, pi, 0);
      add('duetCone', x, h + 0.019, -0.05, 0.056, 0.04, 0.056, roof, 'white', 0, 0.3, 0);
    }
    line(-0.07, 0.14, -0.05, -0.07, 0.19, -0.05, 0.0012, 0xd8c39a);
    plane(-0.058, 0.181, -0.05, 0.024, 0.014, roof, 'white', 0, 0, 0.05, 'linen');
    plane(-0.058, 0.181, -0.0502, 0.024, 0.014, roof, 'white', pi, 0, -0.05, 'linen');

    // The string: over the wall, down the back of the carton and out
    // along the flag to a curtain ring.
    for (const t of ties) line(t.wall.x, t.wall.y, t.wall.z, t.wall.x, 0.077, -0.115, 0.0007, twine);
    line(-0.03, 0.077, -0.115, 0.03, 0.077, -0.115, 0.0007, twine);
    line(0.03, 0.077, -0.115, 0.06, 0.002, -0.13, 0.0007, twine);
    line(0.06, 0.002, -0.13, 0.27, 0.0012, -0.16, 0.0007, twine);
    ring(0.282, 0.0016, -0.161, 0.011, 0.0014, 0xb59a52, pi / 2, 0, 'alloy');

    // The sign, propped against the right-hand tower on a lump of clay.
    ball(0.112, 0.005, -0.03, 0.022, 0.012, 0.018, 0x3c66a8);
    plane(0.128, 0.036, -0.02, 0.07, 0.044, 0xffffff, 'duetCastleSign', -0.12, -0.22, 0);
    // Somebody paid. A little heap of breadcrumbs on the near side.
    const r = variation(4504);
    for (let k = 0; k < 11; k++) {
      const a = r(0, 2 * pi),
        d = r(0, 0.011),
        s = r(0.0015, 0.0035);
      add('pebble', -0.03 + d * cos(a), s * 0.3, 0.083 + d * sin(a), s, s * 0.7, s * 1.1, k % 3 ? 0xd9b98a : 0xa8743f, 'white', r(-1, 1), r(0, pi), 0);
    }

    // The bridge itself: two lolly sticks side by side, lifting on its hinge.
    rigs.push(
      animateParts(
        hinge.x,
        hinge.y,
        hinge.z,
        (m, time) => {
          const done = raised(time);
          m.makeRotationX(-angle());
          return done;
        },
        () => {
          for (const x of [-0.0095, 0.0095]) {
            box(x, hinge.y + 0.0012, hinge.z + span / 2, 0.0185, 0.0022, span, stick, 'white', 0, 0, 0);
            ball(x, hinge.y + 0.0012, hinge.z + span - 0.001, 0.0185, 0.0022, 0.009, stick);
          }
        },
        5,
      ),
    );
    // Each side of the string, running from the end of the bridge to the
    // top of the wall, stretched and turned as the bridge comes up.
    for (const t of ties) {
      const d0 = t.bridge.clone().sub(t.wall),
        L0 = d0.length(),
        q0 = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d0.clone().normalize()),
        q0i = q0.clone().invert(),
        q = new T.Quaternion(),
        R = new T.Matrix4(),
        S = new T.Matrix4(),
        B = new T.Matrix4().makeRotationFromQuaternion(q0i);
      rigs.push(
        animateParts(
          t.wall.x,
          t.wall.y,
          t.wall.z,
          (m, time) => {
            const done = raised(time);
            const d = tipOf(t.bridge, angle()).sub(t.wall),
              L = d.length();
            q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
            R.makeRotationFromQuaternion(q);
            S.makeScale(1, L / L0, 1);
            m.copy(R).multiply(S).multiply(B);
            return done;
          },
          () => line(t.wall.x, t.wall.y, t.wall.z, t.bridge.x, t.bridge.y + 0.002, t.bridge.z, 0.0006, twine),
          5,
        ),
      );
    }
  });

  touch(
    at.x,
    y0 + 0.04,
    at.z,
    0.13,
    0.6,
    () => (state.to ? 'Let the bridge down for the ants' : 'Pull the string on the drawbridge'),
    (audio) => {
      state.from = state.up;
      state.to = state.to ? 0 : 1;
      state.at = null;
      for (const m of rigs) m.asleep = false;
      // A little rising run on the way up, the same notes falling going down.
      const notes = [
        [67, 0.5],
        [71, 0.5],
        [74, 1],
      ];
      audio?.toy?.('marble', state.to ? notes : notes.slice().reverse(), 0.15);
      if (state.to && !state.seen) {
        state.seen = true;
        worked.listen?.('egg', {
          id: 'drawbridge',
          name: 'Bridge going up',
          line: 'Raised the drawbridge on the toll bridge for ants that the Park twins built outside the toy shop.',
        });
      }
    },
  );
}
