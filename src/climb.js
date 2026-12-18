import { cellarLadder } from './subgrade.js';
import { serviceMast } from './curb.js';
import { pullUp } from './perches.js';
import { roof, world } from './geography.js';
import { tanks } from './eaves.js';
import { clear } from './route.js';
import { lineWays } from './washline.js';

export const ladders = Object.entries(tanks).map(([n, [u, v, r, h, t]]) => {
  const id = +n,
    west = id % 2 === 0,
    side = west ? -1 : 1;
  const [x, z] = world(Math.floor(id / 2) - 1, west, u, r + 0.235 - v);
  return { id, x, z, side, top: roof + h + t - 0.16 };
});
// A way too small for the visitor is offered where they could walk to its
// foot at the smaller size, so nobody is drawn through a bench. Sample the
// floor as that smaller visitor would cross it, up to the ladder's stiles.
let walked = null;
function openWalk(fits, p, feet, [x, z], h) {
  if (walked && Math.hypot(p.x - walked[0], p.z - walked[1]) < 0.004 && walked[2] === x && walked[3] === z)
    return walked[4];
  const d = Math.hypot(x - p.x, z - p.z),
    n = Math.ceil(d / 0.021);
  let ok = true;
  for (let i = 0; i < n && d * (1 - i / n) > 0.13; i++)
    if (!fits(p.x + ((x - p.x) * i) / n, p.z + ((z - p.z) * i) / n, h, feet)) {
      ok = false;
      break;
    }
  walked = [p.x, p.z, x, z, ok];
  return ok;
}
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
    if (!near) near = lineWays(p, feet, h, roof);
    if (near?.fit < h && !openWalk(fits, p, feet, near.lower, near.fit)) near = null;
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
    // A visitor who shrank some way off crosses the floor at a small run.
    const span = 0.43 + rise * 1.16,
      walk = route.fit ? Math.hypot(a[0] - first[0], a[1] - first[1]) / 0.9 : 0;
    const pace = route.t < 0.175 && walk > 0.175 * span ? 0.175 / walk : 1 / span;
    const t = (route.t = Math.max(0, Math.min(1, route.t + dir * dt * pace)));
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
    // The height a route in progress needs, if it is a narrow one.
    get fit() {
      return route?.fit;
    },
    get active() {
      return Boolean(route);
    },
  };
}
