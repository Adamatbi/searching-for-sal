// A house of sugar packets on the third pavement table outside Village
// Coffee, the one with the cold cortado and the chess cutting. Somebody
// waiting for somebody took a fistful of packets from the counter and built
// three storeys of them, card-house fashion: three tents on the bottom,
// two above, one on top, with packets laid flat for floors. The wooden
// stirrer they built it with is lying beside it. Touch it and you can add
// one more, which is one too many. Touch the mess and you can build it
// back, a packet at a time, bottom up.
import * as T from 'three';
import { add, plane, group, canvas, animateParts } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { variation } from './street-trees.js';

const { sin, cos, sqrt, PI: pi } = Math;
const one = new T.Vector3(1, 1, 1);

// The table stands at (-1.94, -11.47) with its top at 0.7855 m
// (pavement-cafe.js, shops.js). The house is on the free quarter of the top,
// towards the kerb and up the street, clear of the cup, stains and sheet.
const table = { x: -1.94, z: -11.47, top: 0.7855 };
const at = { x: table.x + 0.2, z: table.z + 0.13, yaw: 0.35 };

// A sugar packet, about 5.8 by 3.8 cm and a few millimetres thick.
const L = 0.058,
  S = 0.038,
  D = 0.0034;

const kinds = {
  white: { paper: '#fbf8f1', ink: '#9b2f25', body: 0xf4f0e6 },
  raw: { paper: '#c99d63', ink: '#4a2b14', body: 0xc0925a },
  pink: { paper: '#f1a9b9', ink: '#7a2140', body: 0xeea2b3 },
  blue: { paper: '#93b7e4', ink: '#1d3d6c', body: 0x8eb1df },
};

function prints() {
  for (const [name, k] of Object.entries(kinds)) {
    canvas('duetSugar' + name, 256, 168, (c, w, h) => {
      c.fillStyle = k.paper;
      c.fillRect(0, 0, w, h);
      // Crimped ends.
      c.fillStyle = 'rgba(0,0,0,0.07)';
      for (let x = 0; x < w; x += 6) {
        c.fillRect(x, 0, 3, 9);
        c.fillRect(x, h - 9, 3, 9);
      }
      c.fillStyle = k.ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (name === 'white' || name === 'raw') {
        c.fillRect(0, 30, w, 6);
        c.fillRect(0, h - 36, w, 6);
        c.font = 'bold 15px Georgia';
        c.fillText('VILLAGE COFFEE CO.', w / 2, 52);
        c.font = 'bold 34px Georgia';
        c.fillText(name === 'raw' ? 'RAW CANE' : 'PURE CANE', w / 2, 86);
        c.font = 'bold 24px Georgia';
        c.fillText('SUGAR', w / 2, 116);
      } else {
        c.font = 'italic bold 30px Georgia';
        c.fillText('Sweetener', w / 2, 72);
        c.font = '15px Arial';
        c.fillText('ZERO CALORIE  •  1 g', w / 2, 108);
      }
    });
    canvas('duetSugar' + name + 'Back', 256, 168, (c, w, h) => {
      c.fillStyle = k.paper;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,0.07)';
      for (let x = 0; x < w; x += 6) {
        c.fillRect(x, 0, 3, 9);
        c.fillRect(x, h - 9, 3, 9);
      }
      c.fillStyle = k.ink;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '14px Arial';
      c.fillText('NET WT 2.8 g', w / 2, 60);
      c.fillText('Tear here  ✂', w / 2, 88);
      c.strokeStyle = k.ink;
      c.setLineDash([5, 4]);
      c.beginPath();
      c.moveTo(18, 112);
      c.lineTo(w - 18, 112);
      c.stroke();
    });
  }
}

// The house, bottom up. A tent is two packets leaning together at the top;
// a floor is one laid flat across two tent tops.
const lean = 0.38,
  rise = S * cos(lean), // height of a tent
  storey = rise + D;
function plan() {
  const out = [];
  const tent = (xc, base) => {
    for (const s of [-1, 1]) {
      // Up the packet from its foot to the apex, and its face normal.
      const up = new T.Vector3(-s * sin(lean), cos(lean), 0),
        normal = new T.Vector3(cos(lean), s * sin(lean), 0),
        long = new T.Vector3(0, 0, 1);
      const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(long, normal, up));
      const p = new T.Vector3(xc + (s * S * sin(lean)) / 2, base + (S * cos(lean)) / 2, 0);
      out.push({ p, q });
    }
  };
  const floor = (xc, base) =>
    out.push({
      p: new T.Vector3(xc, base + rise + D / 2, 0),
      q: new T.Quaternion(),
    });
  for (const x of [-0.04, 0, 0.04]) tent(x, 0);
  for (const x of [-0.02, 0.02]) floor(x, 0);
  for (const x of [-0.02, 0.02]) tent(x, storey);
  floor(0, storey);
  tent(0, 2 * storey);
  return out;
}

export function sugarTower() {
  prints();
  const r = variation(4729);
  const house = plan();
  const names = [
    'white',
    'pink',
    'white',
    'raw',
    'white',
    'blue',
    'white',
    'pink',
    'white',
    'raw',
    'white',
    'blue',
    'white',
    'white',
    'pink',
  ];
  // Where each comes to rest when it all goes over: flat, scattered round
  // the foot of the house, stacked where they land on one another.
  const fallen = house.map((h, i) => {
    const a = r(-pi, pi),
      d = 0.02 + 0.08 * sqrt(r());
    const q = new T.Quaternion().setFromEuler(new T.Euler(r() < 0.5 ? 0 : pi, r(-pi, pi), 0, 'YXZ'));
    return {
      p: new T.Vector3(h.p.x * 0.6 + d * cos(a), 0, h.p.z + d * sin(a)),
      q,
      // A tumble about a random axis, and how long the fall takes.
      axis: new T.Vector3(r(-1, 1), r(-0.3, 0.3), r(-1, 1)).normalize(),
      wait: 0.06 * (house.length - i) * r(0.3, 1) + r(0, 0.08),
      fall: r(0.45, 0.75),
    };
  });
  // Lay each one on whatever has already landed under it.
  fallen.forEach((f, i) => {
    let under = 0;
    for (let j = 0; j < i; j++) if (Math.hypot(fallen[j].p.x - f.p.x, fallen[j].p.z - f.p.z) < 0.045) under++;
    f.p.y = D / 2 + 0.0003 + under * (D + 0.0002);
  });
  const tower = { state: 'up', at: 0, ask: null, last: -1, seen: false };
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const rigs = [];
  // One clock for all the packets.
  function think(time) {
    if (time === tower.last) return;
    tower.last = time;
    if (tower.ask) {
      tower.state = tower.ask;
      tower.at = time;
      tower.ask = null;
    }
    if (time < tower.at) tower.at = time - 100; // the clock went back: settle
    const u = time - tower.at;
    if (tower.state === 'falling' && u > 2) tower.state = 'down';
    if (tower.state === 'building' && u > house.length * 0.24 + 0.7) tower.state = 'up';
  }
  const q = new T.Quaternion(),
    w = new T.Quaternion(),
    p = new T.Vector3();
  function pose(i) {
    const h = house[i],
      f = fallen[i];
    return (m, time) => {
      think(time);
      const u = time - tower.at;
      if (tower.state === 'up' || tower.state === 'down') {
        const s = tower.state === 'up' ? h : f;
        m.compose(s.p, s.q, one);
        return true;
      }
      let k, lift, tumble;
      if (tower.state === 'falling') {
        k = ease((u - f.wait) / f.fall);
        p.lerpVectors(h.p, f.p, k);
        p.y += 0.012 * sin(pi * k) * (h.p.y / storey + 0.5);
        q.slerpQuaternions(h.q, f.q, k);
        tumble = 1.4 * sin(pi * k);
      } else {
        // Picked up and set back, one at a time from the bottom.
        k = ease((u - i * 0.24) / 0.55);
        p.lerpVectors(f.p, h.p, k);
        lift = 0.03 * sin(pi * k);
        p.y += lift;
        q.slerpQuaternions(f.q, h.q, k);
        tumble = 0.3 * sin(pi * k);
      }
      q.multiply(w.setFromAxisAngle(f.axis, tumble));
      m.compose(p, q, one);
      return false;
    };
  }
  group(at.x, table.top, at.z, at.yaw, () => {
    house.forEach((h, i) => {
      const name = names[i],
        k = kinds[name];
      rigs.push(
        animateParts(0, 0, 0, pose(i), () => {
          add('box', 0, 0, 0, L, D, S, k.body, 'white');
          plane(0, D / 2 + 0.0001, 0, L, S, 0xffffff, 'duetSugar' + name, 0, -pi / 2, pi);
          plane(0, -D / 2 - 0.0001, 0, L, S, 0xffffff, 'duetSugar' + name + 'Back', 0, pi / 2, pi);
        }),
      );
    });
    // The wooden stirrer it was built with, and the one packet they used.
    add('box', 0.075, 0.0007, 0.05, 0.14, 0.0013, 0.0052, 0xdcc193, 'white', 0, 0.42, 0);
    group(-0.085, 0.0009, 0.045, 1.1, () => {
      add('box', 0, 0, 0, L * 0.8, 0.0012, S, kinds.white.body, 'white', 0, 0, 0.04);
      plane(0, 0.0007, 0, L * 0.8, S, 0xffffff, 'duetSugarwhiteBack', 0, -pi / 2, 0.04);
    });
  });

  const ask = (state) => {
    tower.ask = state;
    for (const rig of rigs) rig.asleep = false;
  };
  touch(
    at.x,
    table.top + 0.05,
    at.z,
    0.07,
    0.6,
    () => (tower.state === 'down' ? 'Build the sugar house back up' : 'Add one more packet'),
    (audio) => {
      if (tower.state === 'up') {
        ask('falling');
        audio?.toy?.('wind');
        if (!tower.seen) {
          tower.seen = true;
          worked.listen?.('egg', {
            id: 'sugar-tower',
            name: 'One more packet',
            line: 'Added one more packet to the house of sugar packets on a table outside Village Coffee. Three storeys, and down it came.',
          });
        }
      } else if (tower.state === 'down') {
        ask('building');
        audio?.toy?.(
          'crank',
          [
            [72, 1],
            [74, 1],
            [76, 1],
            [79, 2],
          ],
          0.3,
        );
      }
    },
    () => (tower.state === 'up' || tower.state === 'down') && !tower.ask,
  );
}
