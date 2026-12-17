import { roof, world } from './geography.js';
import { tanks } from './eaves.js';
import { clear } from './route.js';

export const ladders = Object.entries(tanks).map(([n, [u, v, r, h, t]]) => {
  const id = +n,
    west = id % 2 === 0,
    side = west ? -1 : 1;
  const [x, z] = world(Math.floor(id / 2) - 1, west, u, r + 0.235 - v);
  return { id, x, z, side, top: roof + h + t - 0.16 };
});
// The folding handrail is a lookout, not another flat walkable storey.
// Stay on the rungs while looking around. Either F or a tap reverses the
// whole path, including the small horizontal step onto the ladder.
export function ladderControl(button) {
  let route = null,
    near = null;
  function prompt(other = '') {
    const message = route ? (route.dir < 0 ? 'Climb back up' : 'Climb down') : near ? 'Climb ladder' : other;
    if (!message) {
      button.hidden = true;
      return;
    }
    if (button.lastElementChild.textContent !== message) button.lastElementChild.textContent = message;
    button.hidden = false;
  }
  function approach(p, feet, yaw, h, fits, other) {
    near = null;
    if (Math.abs(feet - roof) < 0.007)
      for (const site of ladders) {
        const { x, z, side } = site;
        const a = side * (p.x - x);
        if (a <= 0 || a > 1.141 || Math.abs(p.z - z) > 0.543 || Math.sin(yaw) * side < 0.421) continue;
        const foot = x + 0.411 * side;
        if (!clear(fits, [p.x, p.z, feet], [foot, z, roof], h)) continue;
        near = { ...site, foot, x0: p.x, z0: p.z };
        break;
      }
    prompt(other);
  }
  function engage() {
    if (route) route.dir = -route.dir;
    else if (near) {
      route = { ...near, t: 0, dir: 1 };
      near = null;
    } else return false;
    prompt();
    return true;
  }
  function cancel() {
    near = route = null;
    prompt();
  }
  function travel(p, dt, h, bob) {
    const a = route,
      length = a.top - roof,
      approach = 0.567;
    const end = length + approach;
    a.t = Math.min(end, Math.max(0, a.t + dt * a.dir * (h < 0.3 ? 1.47 : 1.992)));
    const u = Math.min(1, a.t / approach),
      q = u * u * (3 - 2 * u);
    const rise = Math.max(0, a.t - approach);
    const step = (rise * Math.PI) / 0.312,
      wave = Math.min(1, 3 * rise, 4 * (length - rise));
    p.x = a.x0 + (a.foot - a.x0) * q;
    p.z = a.z0 + (a.z - a.z0) * q + (bob ? Math.sin(step) * wave * 0.038 : 0);
    if (!a.t && a.dir < 0) cancel();
    return roof + rise - (bob ? 0.017 * wave * Math.sin(2 * step) : 0);
  }
  return {
    approach,
    engage,
    cancel,
    travel,
    get active() {
      return Boolean(route);
    },
  };
}
