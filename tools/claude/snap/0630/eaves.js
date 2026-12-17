import { rake, baysFor, roofRun } from './addresses.js';

// Heights here are measured relative to the flat roofing membrane.
// Slates are dimensioned along the rafter. At a *vertical* section the
// thickness appears larger by 1 / cos(angle).
export const tanks = {
  0: [-2.271, -3.016, 1.516, 2.321, 3.033],
  3: [1.981, -3.032, 1.626, 3.44, 3.757],
  7: [2.066, -3.106, 1.411, 2.097, 3.233],
};
const { run, height, peak } = rake(4);
const slope = (peak - height) / run,
  rear = (peak - 3.15) / (roofRun(4) - run);
const frontTop = 0.044 * Math.hypot(1, slope),
  backTop = 0.053 * Math.hypot(1, rear);
export const slatePitch = 0.188;
const ridgeline = peak - 3.15;
export const valley = 0.024;
export const slotWidth = 0.473;
export const skylight = { u: -2.115, d: 3.14, span: 0.727, edge: 1.052, seat: 0.363 };
// One last shim for lifting the rolled copper flashing. Its foot is
// bedded into the roofing, with the worn end used as a little ramp.
export const shimAngle = Math.atan2(skylight.seat, skylight.span);
export const glassPitch = Math.atan(0.344 / 0.993);
export function roofProfile(id, u, d) {
  if (id === 2 && Math.abs(d - 1.681) < 0.3085 && Math.abs(u + 0.2325) < 2.342) {
    const index = Math.round((u + 2.465) / 0.235);
    return Math.abs(u + 2.465 - index * 0.235) < 0.1095 ? 0.013 : 0;
  }
  if (tanks[id]) {
    const [x, z, r] = tanks[id],
      k = Math.abs(Math.abs(d + z) - 0.616 * r);
    if (k < 0.1835 && Math.abs(u - x) < 1.06 * r)
      return k < 0.116 && Math.abs(u - x) < 1.0365 * r ? 0.059 : 0.056;
  }
  if (id === 4 && d < roofRun(4)) {
    let h = d > run ? ridgeline - (d - run) * rear + backTop : height - 3.15 + d * slope + frontTop;
    if (Math.abs(d - run) < 0.084) h = Math.max(h, ridgeline + 0.0565);
    return h;
  }
  if (id === 7) {
    const x = Math.abs(u - skylight.u),
      k = d - skylight.d;
    const { span, edge, seat } = skylight;
    if (x < 1.216 && Math.abs(k) <= edge) {
      const v = Math.abs(k);
      if (v < 0.031) return 0.7285;
      const bar = Math.abs(x - 0.299 * Math.round(x / 0.299)) < 0.018;
      return Math.max(v > 0.927 || x > 1.131 ? seat : 0, (bar ? 0.708 : 0.681) - v * Math.tan(glassPitch));
    }
    if (x < slotWidth / 2 && k > edge && k <= edge + span) return seat * (1 - (k - edge) / span);
  }
  return null;
}

// The narrowest approaches are a missing length of coping at no. 48
// and a board propped against the curb of the wired glass at no. 51.
export function safeRoof({ i, left, u, depth: d }, h) {
  const r = 0.157 * h;
  if (i === 1) {
    if (!left) return d >= roofRun(5) + r;
    if (d >= roofRun(4) + 0.251 + r) return true;
    if (h > 0.071 || d < valley + r || Math.abs(u) > 4.87 - r) return false;
    if (d < 2.842 + r && baysFor(4, 3).some((x) => Math.abs(u - x) < 0.958 + r)) return false;
    if (d >= roofRun(4) - 0.007 - r && Math.abs(u) > 0.312 - r) return false;
  }
  if (i === 2 && !left) {
    const x = Math.abs(u - skylight.u),
      k = d - skylight.d;
    if (x < 1.235 + r && Math.abs(k) < skylight.edge + r) {
      if (h > 0.071) return false;
      if (x > 1.132 - r || k < -0.924 + r || (k > 0.918 - r && x > slotWidth / 2 - r)) return false;
    }
    if (k >= skylight.edge && k < skylight.edge + skylight.span + r && x < slotWidth / 2 + r) {
      if (h > 0.071 || x > slotWidth / 2 - r) return false;
    }
  }
  return true;
}

// Test the plaster on its underside, separately from the upper walking
// surface. This avoids invisible steps protruding through the slate.
export function fitsAttic({ i, left, u, depth }, h) {
  if (i !== 1 || depth > 3.5) return true;
  const id = left ? 4 : 5,
    r = h * 0.157;
  if (baysFor(id, 3).some((x) => Math.abs(u - x) + r < 0.787)) return true;
  const { height, run, peak } = rake(id);
  const rise = (peak - height) / run;
  return h <= height + (depth - r) * rise - 0.093 - 0.036 * Math.hypot(1, rise);
}
