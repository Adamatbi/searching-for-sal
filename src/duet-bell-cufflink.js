// Mr Bell's cufflink. The flyer on the board at Village Coffee asks after
// a silver oval cufflink with two initials, reward at no. 47, and the
// payphone keeps his message: his father's initials, second floor, the
// name's Bell. It went down in the doorway of 47 on his way in, into the
// seam where the old barber's threshold meets the pavement. It lies face
// down, so all that shows from above is the swivel bar catching the light.
// Turning it over shows the monogram.
import * as T from 'three';
import { add, ball, group, canvas, shapes, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

const { sin, cos, atan2, min } = Math;

// The link in its own frame: the face lies in the x-z plane, front up,
// centred on the origin; the post and the swivel bar hang below it.
const A = 0.00875, // half the long axis of the oval
  B = 0.0064, // half the short axis
  F = 0.0022, // thickness of the face
  P = 0.0075, // length of the post
  R = 0.0014, // radius of the swivel bar
  L = 0.013; // length of the swivel bar
const barY = -F / 2 - P - R;

shapes.duetOval ??= new T.CylinderGeometry(0.5, 0.5, 1, 40, 1, true);
shapes.duetOvalFace ??= new T.CircleGeometry(0.5, 40);

function faces() {
  const silver = (c, w, h) => {
    const g = c.createRadialGradient(w * 0.38, h * 0.34, 6, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, '#f4f2ee');
    g.addColorStop(1, '#a9a7a2');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };
  canvas('duetCufflinkFace', 160, 160, (c, w, h) => {
    silver(c, w, h);
    // A beaded border just inside the rim.
    c.fillStyle = '#8d8a84';
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * 2 * pi;
      c.beginPath();
      c.arc(80 + 68 * cos(a), 80 + 68 * sin(a), 2.6, 0, 2 * pi);
      c.fill();
    }
    // Hand-cut script, worn soft at the high points by years of cuffs.
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'italic 62px Georgia';
    c.fillStyle = '#e9e6e0';
    c.fillText('MB', 81, 84);
    c.fillStyle = '#6e6b66';
    c.fillText('MB', 79, 82);
    c.strokeStyle = '#6e6b6688';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(42, 112);
    c.bezierCurveTo(62, 104, 98, 104, 118, 112);
    c.stroke();
  });
  canvas('duetCufflinkBack', 160, 160, (c, w, h) => {
    silver(c, w, h);
    c.fillStyle = '#7c7974';
    c.textAlign = 'center';
    c.font = 'bold 13px Arial';
    c.fillText('STERLING', 80, 42);
    c.font = 'bold 11px Arial';
    c.fillText('925', 80, 122);
    // Fine scratches from the cuff.
    c.strokeStyle = '#ffffff40';
    c.lineWidth = 1;
    for (let k = 0; k < 14; k++) {
      c.beginPath();
      c.moveTo(20 + k * 9, 60 + ((k * 37) % 40));
      c.lineTo(40 + k * 8, 66 + ((k * 53) % 34));
      c.stroke();
    }
  });
}

function link() {
  const metal = 0xd8d6d1;
  add('duetOval', 0, 0, 0, 2 * A, F, 2 * B, metal, 'white', 0, 0, 0, 'alloy');
  add('duetOvalFace', 0, F / 2 + 0.00003, 0, 2 * A, 2 * B, 1, 0xffffff, 'duetCufflinkFace', -pi / 2, 0, 0, 'metal');
  add('duetOvalFace', 0, -F / 2 - 0.00003, 0, 2 * A, 2 * B, 1, 0xffffff, 'duetCufflinkBack', pi / 2, 0, 0, 'metal');
  add('pole', 0, -F / 2 - P / 2, 0, 0.0021, P, 0.0021, metal, 'white', 0, 0, 0, 'alloy');
  // The swivel bar, rounded at both ends like a bullet.
  add('pole', 0, barY, 0, 2 * R, L - 2 * R, 2 * R, metal, 'white', 0, 0, pi / 2, 'alloy');
  for (const s of [-1, 1]) ball(s * (L / 2 - R), barY, 0, 2 * R, 2 * R, 2 * R, metal, 'white', 'alloy');
}

// Two ways to lie. Face down it rests on its front with the bar on top.
// Face up it cannot lie flat: the bar lies along the ground and the face
// leans over onto one edge of its rim, the way a dropped link always does.
const X = new T.Vector3(1, 0, 0);
const down = new T.Quaternion().setFromAxisAngle(X, pi);
// Solve B sin(b) - (P + R) cos(b) = R: rim edge and bar both on the ground.
const reach = Math.hypot(B, P + R);
const lean = Math.asin(R / reach) + atan2(P + R, B);
const up = new T.Quaternion().setFromAxisAngle(X, lean);
function rest(q) {
  // Lowest point of the link in this attitude, from points on its surface.
  let low = Infinity;
  const v = new T.Vector3();
  const points = [];
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * 2 * pi;
    for (const y of [-F / 2, F / 2]) points.push([A * cos(a), y, B * sin(a)]);
    for (const x of [-L / 2 + R, 0, L / 2 - R]) points.push([x, barY + R * cos(a), R * sin(a)]);
  }
  for (const p of points) low = min(low, v.set(...p).applyQuaternion(q).y);
  return -low;
}
const downLift = rest(down),
  upLift = rest(up);

export function bellCufflink() {
  faces();
  const state = { faceUp: false, from: 0, at: null, start: false, found: false };
  const q = new T.Quaternion(),
    p = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0.71);
  const flip = 0.34; // seconds of street clock for the turn
  function pose(m, time) {
    if (state.start) {
      state.start = false;
      state.at = time;
    }
    const goal = state.faceUp ? 1 : 0;
    let s = state.at === null ? 1 : min(1, (time - state.at) / flip);
    if (time < (state.at ?? 0)) s = 1;
    const from = state.from,
      k = from + (goal - from) * (s * s * (3 - 2 * s));
    q.slerpQuaternions(down, up, k);
    // A small hop as the fingertip flicks it.
    const hop = 0.009 * sin(pi * s) * (state.at === null ? 0 : 1);
    p.set(0, downLift + (upLift - downLift) * k + hop, 0);
    m.compose(p, turn.clone().multiply(q), one);
    if (s >= 1) {
      state.at = null;
      state.from = goal;
      return true;
    }
    return false;
  }
  // Luca's at 47: the right-hand shop nearest Charles Street. Its door
  // stands at 0.3 m in the shop frame and the threshold reaches 0.444 m
  // towards the street; the link lies just past it, in the joint.
  group(15.35, 0, 2, -pi / 2, () => {
    const x = 1.0,
      z = 0.452;
    const rig = animateParts(x, 0, z, pose, () => group(x, 0, z, 0, link), 3);
    touch(
      x,
      0.006,
      z,
      0.02,
      0.35,
      () => (state.faceUp ? 'Turn the cufflink back over' : 'Turn over the cufflink'),
      (audio) => {
        state.from = state.faceUp ? 1 : 0;
        state.faceUp = !state.faceUp;
        state.start = true;
        rig.asleep = false;
        audio?.toy?.('marble', [
          [96, 0.2],
          [91, 0],
        ], 1);
        if (state.faceUp && !state.found) {
          state.found = true;
          worked.listen?.('egg', {
            id: 'bell-cufflink',
            name: 'Oval, silver',
            line: 'Found Mr Bell’s cufflink in the doorway of 47, his father’s initials on its face.',
          });
        }
      },
      () => state.at === null && !state.start,
    );
  });
}
