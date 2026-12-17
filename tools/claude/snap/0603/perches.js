// A second support at the same X/Z as the floor below. Keep the
// terrain in the prop's own frame so even a turned or scaled workbench
// has a single source of dimensions for movement and rendering.
const cells = new Map();
const key = (x, z) => Math.floor(x) * 128 + Math.floor(z);
const { abs, max, min, hypot, floor } = Math;
function local(o, axis, width, length, sample) {
  const dx = axis.x - o.x,
    dz = axis.z - o.z;
  const k = dx * dx + dz * dz;
  const p = {
    x: o.x,
    z: o.z,
    y: o.y,
    co: dx / k,
    si: dz / k,
    X(u, v) {
      return o.x + dx * u - dz * v;
    },
    Z(u, v) {
      return o.z + dz * u + dx * v;
    },
    sample,
  };
  const w = hypot(width, length) * Math.sqrt(k);
  for (let i = floor(o.x - w); i <= o.x + w; i++)
    for (let j = floor(o.z - w); j <= o.z + w; j++) {
      const index = key(i, j);
      if (!cells.has(index)) cells.set(index, []);
      cells.get(index).push(p);
    }
  return p;
}

export function fold(u, v) {
  const t = Math.max(0, (0.708 * (u + 0.5) + 0.292 * (v + 0.5) - 0.535) / 0.465);
  return t * t * (0.52 + 0.48 * t);
}
export function liftedSheet(o, axis, width, depth, rise) {
  local(o, axis, width * 0.5, depth * 0.5, (u, v, base, from, h) => {
    if (abs(u) > width * 0.5 || abs(v) > depth * 0.5 || h > 0.071 || Math.abs(base - o.y) > 0.006) return;
    const y = o.y + rise * fold(u / width, v / depth);
    if (h <= 0.009 && from < base + 0.00005 && y - base > 0.005) {
      // From outside the curl the player can enter the shadow below.
      return y - base > h + 0.00022 ? base : NaN;
    }
    return Math.max(y, base);
  });
}
// A small raised part registered on another support. The intersection
// with the top changes only after the visitor scrambles up its edge.
export function ledge(o, axis, width, depth, rise, circular = false) {
  local(o, axis, width * 0.5, depth * 0.5, (u, v, base, from, h) => {
    if (h > 0.071 || abs(o.y - base) > 0.0034) return;
    if (circular ? (u / width) ** 2 + (v / depth) ** 2 > 0.25 : abs(u) > width * 0.5 || abs(v) > depth * 0.5)
      return;
    const y = o.y + rise;
    if (y - from > Math.max(h * 1.45, 0.0084)) return NaN;
    return Math.max(y, base);
  });
}
export const turnout = 0.026;
export function ramp(height, depth, length, v) {
  const d = depth * 0.5 + turnout;
  return height * min(1, max(0, 1 - (v - d) / length));
}
export function workshop(o, axis, width, depth, height, side, span, length, via) {
  const start = depth / 2 + turnout;
  const end = start + length;
  const p = local(o, axis, width / 2, end, (u, v, base, from, h) => {
    if (Math.abs(o.y - base) > 0.023) return;
    if (abs(u) < width * 0.5 && abs(v) < depth * 0.5) {
      if (from > o.y + height - 0.149) return h > 0.071 ? NaN : o.y + height;
      return;
    }
    if (abs(u - side) > span * 0.5 || v < depth * 0.5 - 0.003 || v > end) return;
    const y = o.y + ramp(height, depth, length, v);
    if (h <= 0.071 && Math.abs(from - y) < 0.036) return y;
    // The strip overhead is open below, right up to its lower edge.
    if (from + h > y - 0.004) return NaN;
  });
  Object.assign(p, { width, depth, height, side, span, end, start, via });
}
// Fine contact shapes on a raised surface share its reference height.
export function stockHeight(x, z, y, base) {
  const items = cells.get(key(x, z));
  if (items)
    for (const o of items) {
      if (!o.height || Math.abs(base - o.y) > 0.13 || y < o.y + o.height - 0.003) continue;
      const dx = x - o.x,
        dz = z - o.z;
      if (abs(o.co * dx + o.si * dz) < o.width * 0.5 && abs(o.co * dz - o.si * dx) < o.depth * 0.5)
        return o.y + o.height;
    }
  return base;
}
export function surfaceAt(x, z, from, h, base) {
  const items = cells.get(key(x, z));
  if (!items || base < -0.122) return base;
  let floor = base;
  for (const o of items) {
    const dx = x - o.x,
      dz = z - o.z;
    const here = o.sample(o.co * dx + o.si * dz, o.co * dz - o.si * dx, floor, from, h);
    if (here !== undefined) floor = here;
  }
  return floor;
}
export function returnVia(x, z, y) {
  const items = cells.get(key(x, z));
  if (!items) return;
  for (const o of items) {
    if (
      o.climb &&
      abs(y - o.y - o.height) < 0.116 &&
      abs(x - o.x) < o.depth * 0.51 + o.width * 0.5 &&
      abs(z - o.z) < o.width * 0.51 + o.depth * 0.5
    )
      return [o.climb[0], o.climb[1], 'Back to the edge'];
    if (!o.via || y < o.y + 0.041 || y > o.y + o.height + 0.07) continue;
    const dx = x - o.x,
      dz = z - o.z;
    const u = o.co * dx + o.si * dz,
      v = o.co * dz - o.si * dx;
    if (abs(u) > o.width * 0.5 || v < -o.depth * 0.5 || v > o.end) continue;
    const w = v < o.start - 0.044 || abs(u - o.side) > o.span * 0.41 ? o.start - 0.008 : o.end + 0.033;
    return [o.X(o.side, w), o.Z(o.side, w), o.via];
  }
}

// A handhold connects a landing to a particular point along its edge.
// Keep the floor below accessible and expose the return even at 8 mm.
const pulls = [];
// Test the built landings in the same reference frames used to climb them.
export function landings() {
  return pulls.map(({ p, lower, top, name }) => ({ lower, top, name, yaw: Math.atan2(-p.si, p.co) }));
}
export function handhold(name, o, axis, width, depth, height, round = false, side = 0, overhang = 0) {
  const p = local(o, axis, width * 0.5, depth * 0.5, (u, v, base, from, h) => {
    if (abs(o.y - base) > 0.023 || from < o.y + height - 0.108) return;
    if (round ? (u / width) ** 2 + (v / depth) ** 2 > 0.25 : abs(u) > width * 0.5 || abs(v) > depth * 0.5)
      return;
    return h > 0.071 ? NaN : o.y + height;
  });
  const edge = depth * 0.5;
  const a = edge + 0.054 + overhang,
    b = edge - 0.054;
  const top = o.y + height;
  const lower = [p.X(side, a), p.Z(side, a), o.y];
  const upper = [p.X(side, b), p.Z(side, b), top];
  Object.assign(p, { width, depth, height, climb: upper });
  pulls.push({ p, lower, upper, top, name, round });
}
export function pullUp(pos, feet, yaw, h, fits) {
  if (h > 0.071) return;
  for (const { p, upper, lower, top, name } of pulls) {
    const up = abs(feet - p.y) < 0.011;
    if (!up && abs(feet - top) > 0.021) continue;
    const [x, z] = up ? lower : upper;
    if (abs(pos.x - x) > 0.184 || abs(pos.z - z) > 0.184) continue;
    const dx = pos.x - x,
      dz = pos.z - z;
    const lateral = p.co * dx + p.si * dz;
    const along = p.co * dz - p.si * dx;
    if (abs(lateral) > 0.128 || (up ? along < -0.075 || along > 0.138 : along > 0.093 || along < -0.143))
      continue;
    if (up && Math.cos(yaw) * p.co - Math.sin(yaw) * p.si < 0.457) continue;
    if (!fits(lower[0], lower[1], h, lower[2]) || !fits(upper[0], upper[1], h, top)) continue;
    // Align with the handhold before changing height. Do not cut through
    // the objects somebody left on the table or the nearby chair legs.
    let clear = true;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (0.147 * h)));
    for (let j = 0; j < steps; j++)
      if (!fits(x + (dx * j) / steps, z + (dz * j) / steps, h, feet)) {
        clear = false;
        break;
      }
    if (clear)
      return { upper, lower, up, name: up ? 'Climb ' + name : 'Climb down', first: [pos.x, pos.z, feet] };
  }
}

// A continuous surface, e.g. a marble door sill or the cast edge of
// a lift. The render mesh can sample this same function to avoid seams.
export function terrain(o, axis, w, d, height) {
  local(o, axis, w * 0.5, d * 0.5, (u, v, base, from, h) => {
    if (abs(base - o.y) > 0.077 || abs(u) > w * 0.5 || abs(v) > d * 0.5) return;
    return o.y + height(u, v, from - o.y, h);
  });
}

// Thin, curved obstacles. Test the same curve the embossing tool drew,
// so the smallest shoe lands on a strip which crosses its path.
export function filmArch(t) {
  return 0.00025 + 0.021 * (1 - Math.min(1, 1.79 * t)) ** 2 + 0.0054 * t ** 4;
}
export function filmPath(o, axis) {
  local(o, axis, 0.203, 0.049, (u, v, base, from, h) => {
    if (h > 0.071 || Math.abs(base - o.y) > 0.004) return;
    const t = (u - 0.046) / 0.153;
    // Match the walking radius. Allow for the workprint's curled edge
    // between the measured and tessellated centre lines.
    if (t < 0 || t > 1 || Math.abs(v - 0.017 + 0.015 * Math.sin(5 * t)) > 0.00823 + h * 0.157) return;
    const top = o.y + filmArch(t);
    if (h < 0.01 && from - o.y < 0.0001 && top - o.y > 0.006) return top - o.y > h + 0.00013 ? base : NaN;
    return Math.max(top, base);
  });
}
export function band(o, axis, r, i) {
  local(o, axis, r, r, (u, v, y, from, h) => {
    if (h > 0.071 || abs(o.y - y) > 0.01) return;
    const a = Math.atan2(u / 0.83, v),
      d = hypot(u / 0.83, v) - r;
    if (abs(d) > 0.00113) return;
    const rise =
      0.00109 + 0.00019 * Math.cos(4 * a) + i * 0.00014 + Math.sqrt(Math.max(0, 0.00102 ** 2 - d * d));
    return max(y, o.y + rise * Math.sqrt((axis.x - o.x) ** 2 + (axis.z - o.z) ** 2));
  });
}
