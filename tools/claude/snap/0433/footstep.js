// The walk controller keeps a single unambiguous supporting surface.
// When a change in footing is taller than a knee, move the eye over the
// edge in real time. Gravity acts in metres even for the smallest visitor.
export function stepMotion(land, reduced = false) {
  let step = null,
    dip = 0;
  return {
    cancel() {
      step = null;
      dip = 0;
    },
    get busy() {
      return !!step;
    },
    begin(p, x, z, base, goal, h) {
      const rise = goal - base;
      if (Math.abs(rise) <= Math.max(0.35 * h, 0.0052) || Math.abs(rise) > 0.161) return false;
      const duration =
        rise < 0 ? Math.sqrt((-2 * rise) / 9.81) : 0.251 + 0.356 * (1 - Math.exp(-0.39 * (rise / h - 0.35)));
      step = { startX: p.x, startZ: p.z, x, z, rise, base, goal, duration, age: 0 };
      if (rise < 0) {
        // Leave the higher support before dropping below its face.
        p.x = x;
        p.z = z;
      }
      dip = 0;
      return true;
    },
    tick(p, dt, feet, h) {
      if (!step) {
        dip = Math.max(0, dip - dt / 0.123);
        return feet - 0.048 * h * Math.sin(Math.PI * dip);
      }
      const s = step;
      const t = Math.min(1, (s.age += dt) / s.duration);
      const up = s.rise > 0;
      const phase = up ? t * t * (3 - 2 * t) : t * t;
      let y = s.base + s.rise * phase;
      if (up) {
        const v = Math.max(0, (t - 0.72) / 0.28),
          stride = v * v * (3 - 2 * v);
        p.x = s.startX + (s.x - s.startX) * stride;
        p.z = s.startZ + (s.z - s.startZ) * stride;
        if (!reduced) y += h * 0.058 * Math.sin(Math.PI * t);
      }
      if (t === 1) {
        p.x = s.x;
        p.z = s.z;
        if (!up) {
          if (!reduced) dip = 1;
          land(Math.min(1, -s.rise / (2 * h)));
        }
        step = null;
        return s.goal;
      }
      return y;
    },
  };
}
