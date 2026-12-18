// A dog asleep on the back seat of the silver wagon at the Perry end, the
// car nearest the water main work. Somebody on the crew brought him, and
// the blanket hung over the seat back is his. He sleeps curled with his
// chin on his paws. When someone stands close to the car his head comes up
// and follows them, his ears lift, and the end of his tail goes on the
// seat; when they leave he puts his chin down again.
import * as T from 'three';
import { add, ball, line, group, animateParts, eye, pi } from './render.js';
import { lens } from './lens.js';

const { sin, cos, atan2, min, max, hypot } = Math;
const coat = 0xa8743f,
  pale = 0xe4d2b4,
  nose = 0x1c1715,
  collar = 0xb3261e;

// The silver wagon (CLP 1332) stands at (8.611, -19.124) facing north;
// its rear seat cushion tops out at y 0.553 between z -18.40 and -17.92,
// and the blanket hangs over the seat back at x 8.25.
const seat = new T.Vector3(8.64, 0.553, -18.17);

function body() {
  // Curled on the seat: rump toward the driver's side and the seat back,
  // the body bending round toward the front so his head rests on his paws
  // facing the front seats.
  ball(-0.12, 0.085, 0.04, 0.32, 0.17, 0.3, coat, 'white', 'velvet');
  add('ball', 0.05, 0.08, -0.02, 0.3, 0.15, 0.21, coat, 'white', 0, 0.45, 0, 'velvet');
  ball(0.1, 0.06, -0.08, 0.14, 0.08, 0.1, pale, 'white', 'velvet');
  // Hind leg tucked, front paws out toward the door.
  ball(-0.2, 0.05, 0.13, 0.16, 0.08, 0.1, coat, 'white', 'velvet');
  for (const s of [-1, 1]) {
    line(0.12, 0.025, -0.1 + s * 0.035, 0.28, 0.02, -0.1 + s * 0.04, 0.026, coat, 'pole', 'white', 'velvet');
    ball(0.29, 0.018, -0.1 + s * 0.04, 0.05, 0.03, 0.045, pale, 'white', 'velvet');
  }
  // The blanket's corner, pulled over his back end and lying flat on it.
  ball(-0.17, 0.13, 0.05, 0.3, 0.08, 0.32, 0x6a3327, 'white', 'velvet');
}
// Head built at the neck pivot, muzzle toward +x.
function head() {
  ball(0.07, 0.0, 0, 0.13, 0.11, 0.12, coat, 'white', 'velvet');
  ball(0.15, -0.02, 0, 0.09, 0.065, 0.075, pale, 'white', 'velvet');
  ball(0.195, -0.012, 0, 0.026, 0.02, 0.03, nose, 'white', 'metal');
  for (const s of [-1, 1]) ball(0.115, 0.022, s * 0.035, 0.016, 0.016, 0.016, 0x1a1210, 'white', 'metal');
  add('pole', 0.0, -0.01, 0, 0.12, 0.022, 0.12, collar, 'white', 0, 0, pi / 2 - 0.3, 'lit');
}
function ear(s) {
  add('box', 0.0, -0.035, 0, 0.06, 0.085, 0.014, 0x6e4526, 'white', 0, 0, 0.1, 'velvet');
}

export function wagonDog() {
  group(seat.x, seat.y, seat.z, 0, () => {
    let up = 0,
      yaw = 0,
      last = -1;
    const E = new T.Euler(),
      neck = [0.18, 0.08, -0.1];
    function think(time) {
      if (time === last) return;
      const dt = last < 0 ? 0 : min(1, time - last);
      last = time;
      const dx = eye.position.x - seat.x,
        dz = eye.position.z - seat.z,
        near = lens.height > 0.2 && hypot(dx, dz) < 3.6;
      up += ((near ? 1 : 0) - up) * min(1, dt * (near ? 3 : 0.6));
      // Face the person: the head's rest direction is +x.
      const want = near ? max(-1.2, min(1.2, atan2(-dz, dx))) : 0;
      yaw += (want - yaw) * min(1, dt * 3);
    }
    const headPose = (m, time) => {
      think(time);
      // Chin on the paws when asleep; lifted and turned when awake.
      const breathe = (1 - up) * 0.02 * sin(time * 1.3);
      m.makeRotationFromEuler(E.set(0, yaw * up, -0.45 * (1 - up) + 0.15 * up + breathe, 'YXZ'));
      return false;
    };
    animateParts(...neck, (m, t) => {
      think(t);
      m.makeScale(1, 1 + 0.03 * sin(t * 1.3) * (1 - up), 1);
      return false;
    }, body, 25);
    animateParts(...neck, headPose, () => group(...neck, 0, head), 25);
    for (const s of [-1, 1])
      animateParts(
        ...neck,
        (m, time) => {
          headPose(m, time);
          // Ears go from soft and flat to half up.
          m.multiply(new T.Matrix4().makeTranslation(0.06, 0.05, s * 0.066));
          m.multiply(new T.Matrix4().makeRotationX(s * (0.9 - 0.6 * up)));
          m.multiply(new T.Matrix4().makeTranslation(-0.06, -0.05, -s * 0.066));
          return false;
        },
        () => group(neck[0] + 0.06, neck[1] + 0.05, neck[2] + s * 0.066, 0, () => ear(s)),
        25,
      );
    // The tail end on the seat, which thumps when he is awake.
    animateParts(
      -0.28,
      0.04,
      0.1,
      (m, time) => {
        think(time);
        m.makeRotationY(up * 0.5 * sin(time * 9));
        return false;
      },
      () => {
        line(-0.28, 0.04, 0.1, -0.1, 0.03, 0.19, 0.018, coat, 'pole', 'white', 'velvet');
        ball(-0.09, 0.03, 0.192, 0.04, 0.03, 0.03, pale, 'white', 'velvet');
      },
      25,
    );
  });
}
