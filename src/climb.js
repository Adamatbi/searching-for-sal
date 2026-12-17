import { cellarLadder } from './subgrade.js';
import { serviceMast } from './curb.js';
import { pullUp } from './perches.js';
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
    const message = route?.upper
      ? 'Reverse'
      : near?.upper
        ? near.name
        : route
          ? route.dir < 0
            ? 'Climb back up'
            : 'Climb down'
          : near
            ? 'Climb ladder'
            : other;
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
    if (h < 0.071 && feet < 0.002 && Math.hypot(p.x - serviceMast.x, p.z - serviceMast.z) < 0.062)
      near = { ...serviceMast, foot: serviceMast.x, x0: p.x, z0: p.z };
    if (!near) near = cellarLadder(p, feet, h);
    if (!near && !other) near = pullUp(p, feet, yaw, h, fits);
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
  // A short approach, a vertical pull and a step over the rim. The
  // player can turn freely or reverse without leaving a floating camera.
  function scramble(p, dt, bob) {
    const { up, upper, lower, first, dir } = route;
    const a = up ? lower : upper;
    const rise = upper[2] - lower[2];
    const t = (route.t = Math.max(0, Math.min(1, route.t + (dir * dt) / (0.43 + rise * 1.16))));
    const arc = (v) => (v >= 1 ? 1 : v <= 0 ? 0 : v * v * (3 - 2 * v));
    const align = arc(t / 0.175);
    const u = up ? t : 1.175 - t;
    const k = arc((u - 0.175) / 0.66);
    const over = arc((u - 0.815) / 0.185);
    const bounce = bob ? 0.009 * Math.sin(6 * Math.PI * k) : 0;
    p.x = first[0] + (a[0] - first[0]) * align + (upper[0] - lower[0]) * (up ? over : over - 1);
    p.z = first[1] + (a[1] - first[1]) * align + (upper[1] - lower[1]) * (up ? over : over - 1);
    const y =
      lower[2] + rise * k + 0.026 * Math.sin(Math.PI * over) + bounce + (first[2] - a[2]) * (1 - align);
    if (t === 1 || (!t && dir < 0)) cancel();
    return y;
  }
  function travel(p, dt, h, bob) {
    if (route.upper) return scramble(p, dt, bob);
    const a = route,
      base = a.base ?? roof,
      length = a.top - base,
      approach = 0.567;
    const end = length + approach;
    a.t = Math.min(end, Math.max(0, a.t + dt * a.dir * (a.mast ? 0.92 : h < 0.3 ? 1.47 : 1.992)));
    const u = Math.min(1, a.t / approach),
      q = u * u * (3 - 2 * u);
    const rise = Math.max(0, a.t - approach);
    const step = (rise * Math.PI) / 0.312,
      wave = Math.min(1, 3 * rise, 4 * (length - rise));
    p.x = a.x0 + (a.foot - a.x0) * q;
    p.z = a.z0 + (a.z - a.z0) * q + (bob ? Math.sin(step) * wave * (a.mast ? 0.0041 : 0.038) : 0);
    if (!a.t && a.dir < 0) cancel();
    return base + rise - (bob ? 0.017 * wave * Math.sin(2 * step) : 0);
  }
  return {
    approach,
    engage,
    cancel,
    travel,
    get crossing() {
      return Boolean(route?.upper || (route?.mast && route.dir === 1 && route.t < route.top + 0.55));
    },
    get mast() {
      return !!route?.mast;
    },
    get active() {
      return Boolean(route);
    },
  };
}
