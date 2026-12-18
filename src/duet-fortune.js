// A fortune from a Lucky Star cookie, caught on the curb rail of grate 03
// outside 46. The notice in the Pneumatic says there is a draught at the
// grates from :51 to :01, when the local has gone through and pushed the
// station's air up ahead of it. Every minute the slip lifts off the rail,
// tumbles over the bars at about knee height for ten seconds and comes
// down again, never quite through. Small enough, you can turn it over.
import * as T from 'three';
import { plane, group, canvas, animateParts, pi } from './render.js';
import { grates, grateLevel } from './survey.js';
import { touch } from './touch.js';
import { worked } from './works.js';

const { sin, cos, min, max, round } = Math;
const [gx, gz] = grates[2];

// Fortune slips are about 5.5 by 1.3 centimetres.
const W = 0.056,
  H = 0.013;

function slips() {
  const paper = (c, w, h) => {
    c.fillStyle = '#f6f2e8';
    c.fillRect(0, 0, w, h);
    // Cheap paper, a little grey along the cut edges.
    c.fillStyle = 'rgba(120,110,95,0.18)';
    c.fillRect(0, 0, w, 3);
    c.fillRect(0, h - 3, w, 3);
    // Folded once inside the cookie: a soft crease a little off centre.
    const crease = c.createLinearGradient(w * 0.46, 0, w * 0.5, 0);
    crease.addColorStop(0, 'rgba(110,100,85,0)');
    crease.addColorStop(0.7, 'rgba(110,100,85,0.16)');
    crease.addColorStop(1, 'rgba(255,255,250,0.2)');
    c.fillStyle = crease;
    c.fillRect(w * 0.46, 0, w * 0.04, h);
    c.fillStyle = '#c4342b';
    c.textBaseline = 'middle';
  };
  const star = (c, x, y, r) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -pi / 2 + (i * pi) / 5,
        q = i % 2 ? r * 0.45 : r;
      c.lineTo(x + q * cos(a), y + q * sin(a));
    }
    c.fill();
  };
  canvas('duetFortuneFront', 560, 130, (c, w, h) => {
    paper(c, w, h);
    star(c, 34, h / 2, 17);
    star(c, w - 34, h / 2, 17);
    c.textAlign = 'center';
    c.font = '34px Georgia';
    c.fillText('A friend is closer than you think.', w / 2, h / 2 + 2);
  });
  canvas('duetFortuneBack', 560, 130, (c, w, h) => {
    paper(c, w, h);
    c.textAlign = 'center';
    c.font = 'bold 20px Arial';
    c.fillText('LUCKY STAR  •  HUDSON ST.', w / 2, 36);
    c.font = '30px Arial';
    c.fillText('Lucky numbers   6   14   23   37   41   51', w / 2, 86);
  });
}

export function fortune() {
  slips();
  // Where it lies: along the curb rail of the grate, a little askew.
  const rest = new T.Vector3(-0.252, 0.0026, 0.17),
    restYaw = pi / 2 + 0.16;
  const slip = {
    pos: rest.clone(),
    yaw: restYaw,
    spin: 0,
    target: 0,
    turned: 0,
    last: -1,
    lift: 0,
    seen: false,
  };
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  // How hard the draught is blowing: up over :51 and :52, dying at :59 and
  // gone by about a second past the minute.
  function draught(time) {
    const u = (((time % 60) - 51 + 60) % 60);
    if (u > 10.8) return 0;
    return ease(u / 1.4) * (1 - ease((u - 8.6) / 2.2));
  }
  const B = new T.Matrix4(),
    E = new T.Euler();
  function think(time) {
    if (time === slip.last) return;
    const dt = slip.last < 0 ? 0 : min(0.1, max(0, time - slip.last));
    slip.last = time;
    const k = draught(time);
    slip.lift = k;
    // Over the open bars it wanders, rising and dropping with the gusts.
    const hover = new T.Vector3(
      0.02 + 0.09 * sin(1.7 * time) + 0.03 * sin(4.3 * time + 1),
      0.16 + 0.08 * sin(2.3 * time + 1) + 0.04 * sin(5.9 * time),
      0.05 * sin(1.3 * time + 2) + 0.03 * sin(3.7 * time),
    );
    const up = k ** 0.6;
    slip.pos.set(rest.x + (hover.x - rest.x) * k, rest.y + (hover.y - rest.y) * up, rest.z + (hover.z - rest.z) * k);
    if (k > 0.04) {
      // Turning over and over along its length, and slewing about.
      slip.spin += dt * k * (6.5 + 3 * sin(time * 1.9));
      slip.yaw += dt * k * 1.6 * sin(time * 0.7);
      slip.target = round(slip.spin / pi) * pi;
    } else {
      // It settles on whichever side it lands, back along the rail.
      slip.spin += (slip.target - slip.spin) * min(1, dt * 8);
      slip.yaw += (restYaw + slip.turned * 0.05 - slip.yaw) * min(1, dt * 3);
      // A little hop when somebody turns it over.
      const left = Math.abs(slip.target - slip.spin);
      if (left > 0.02) slip.pos.y += 0.006 * sin(min(pi, left));
    }
    const flutter = 0.35 * k * sin(time * 11.3);
    B.makeRotationFromEuler(E.set(slip.spin, slip.yaw, flutter, 'YXZ')).setPosition(slip.pos);
  }

  group(gx, grateLevel, gz, 0, () => {
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        m.copy(B);
        return false;
      },
      () => {
        plane(0, 0.00015, 0, W, H, 0xffffff, 'duetFortuneFront', 0, -pi / 2);
        plane(0, -0.00015, 0, W, H, 0xffffff, 'duetFortuneBack', 0, pi / 2);
      },
      14,
    );
  });

  touch(
    gx + rest.x,
    grateLevel + rest.y,
    gz + rest.z,
    0.04,
    0.12,
    () => 'Turn the fortune over',
    () => {
      slip.target += pi;
      slip.turned = 1 - slip.turned;
      if (!slip.seen) {
        slip.seen = true;
        worked.listen?.('egg', {
          id: 'fortune',
          name: 'Lucky numbers',
          line: 'Turned over the fortune caught on grate 03. A friend is closer than you think.',
        });
      }
    },
    () => slip.lift < 0.04,
  );
}
