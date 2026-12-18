// Frames, mounts, glass and the means of hanging. Everything is built in
// the frame of the current group: the wall is the plane z = -0.017 and the
// picture faces +z, its centre at the origin.
import { add, box, plane, ball, line, group } from '../render.js';
import { pieces, art } from './registry.js';

// Mouldings: width and depth of the rail in metres, colour, map, mode,
// and the colour of the inner lip (the rebate edge the eye catches).
export const mouldings = {
  // Thin black gallery frame, the kind every print shop sells.
  black: { m: 0.016, d: 0.028, c: 0x1b1a19, map: 'wood', lip: 0x2b2a28 },
  // Plain oak, limed a little.
  oak: { m: 0.028, d: 0.026, c: 0xc89a62, map: 'wood', lip: 0xe0bd8a },
  // Dark walnut with a raised bead.
  walnut: { m: 0.036, d: 0.032, c: 0x5c3420, map: 'wood', lip: 0x8a5a36, bead: 0x3d2416 },
  // Old gilt, rubbed through to the red bole at the corners.
  gilt: { m: 0.058, d: 0.04, c: 0xb48a44, map: 'white', mode: 'metal', lip: 0x7c4a2a, bead: 0xd8b064 },
  // Brushed aluminium, a framer's cheapest clean answer.
  metal: { m: 0.009, d: 0.022, c: 0xb9bcbc, map: 'white', mode: 'metal', lip: 0x8c9090 },
  // Deep white box for something that is not flat.
  box: { m: 0.024, d: 0.06, c: 0xf1ece2, map: 'white', lip: 0xe2dccf },
  // Painted, chipped: a junk-shop frame painted the colour of the room.
  painted: { m: 0.042, d: 0.03, c: 0x5d7a74, map: 'wood', lip: 0x9fb2a8 },
};

// Hang one piece in a w × h slot. `row` is the plan's row (hanging.js).
export function frame(row, w, h) {
  const p = pieces[row.piece];
  const map = art(row.piece);
  if (!p || !map) return false;
  const mo = row.frame === 'pinned' || row.frame === 'clips' ? null : mouldings[row.frame || 'black'];
  // Fit the sheet into the slot, keeping its proportions.
  const aspect = p.w / p.h,
    scale = row.scale ?? 1;
  const mat = mo ? (row.mat ?? 0.06) : 0;
  const rim = mo ? mo.m : 0;
  let H = h * scale - 2 * (mat + rim);
  let W = H * aspect;
  if (W + 2 * (mat + rim) > w * scale * 1.15) {
    W = w * scale * 1.15 - 2 * (mat + rim);
    H = W / aspect;
  }
  const ow = W + 2 * (mat + rim),
    oh = H + 2 * (mat + rim);
  group(0, row.drop ?? 0, 0, 0, () => {
    if (row.nail !== false) {
      // A nail, and the wire it takes: seen only above the top rail.
      const top = oh / 2,
        ny = top + 0.05 + (row.slack ?? 0);
      ball(0, ny, -0.008, 0.006, 0.006, 0.014, 0x3a3836, 'white', 'metal');
      if (mo)
        for (const s of [-1, 1])
          line(0, ny - 0.002, -0.013, s * ow * 0.34, top - 0.06, -0.016, 0.0011, 0x8b8a83, 'pole', 'white', 'metal');
      else line(0, ny, -0.01, 0, top - 0.01, -0.012, 0.0008, 0x8b8a83);
    }
    if (!mo) {
      // A sheet held to the wall by two clips (or by tape at the corners).
      plane(0, 0, -0.013, W, H, 0xffffff, map, 0, 0, 0, 'sign');
      if (row.frame === 'clips')
        for (const s of [-1, 1]) {
          box(s * W * 0.32, H / 2 - 0.008, -0.008, 0.032, 0.022, 0.008, 0x1c1c1c, 'white', 0, 0, 0, 'metal');
          box(s * W * 0.32, H / 2 + 0.006, -0.009, 0.02, 0.012, 0.004, 0xa7a7a0, 'white', 0, 0, 0, 'metal');
        }
      else
        for (const sx of [-1, 1])
          for (const sy of [-1, 1])
            box(sx * (W / 2 - 0.008), sy * (H / 2 - 0.008), -0.012, 0.03, 0.012, 0.0004, 0xe8dcb0, 'white', 0, 0, sx * sy * 0.78);
      return;
    }
    const d = mo.d,
      back = -0.017 + d / 2,
      zf = -0.017 + d;
    // The four rails, mitred in appearance by the lip inside them.
    const rail = (x, y, a, b) => box(x, y, back, a, b, d, mo.c, mo.map, 0, 0, 0, mo.mode);
    rail(0, oh / 2 - rim / 2, ow, rim);
    rail(0, -oh / 2 + rim / 2, ow, rim);
    rail(-ow / 2 + rim / 2, 0, rim, oh - 2 * rim);
    rail(ow / 2 - rim / 2, 0, rim, oh - 2 * rim);
    if (mo.bead)
      for (const s of [-1, 1]) {
        line(-ow / 2 + rim * 0.5, s * (oh / 2 - rim * 0.5), zf + 0.003, ow / 2 - rim * 0.5, s * (oh / 2 - rim * 0.5), zf + 0.003, rim * 0.16, mo.bead, 'pole', 'white', mo.mode);
        line(s * (ow / 2 - rim * 0.5), -oh / 2 + rim * 0.5, zf + 0.003, s * (ow / 2 - rim * 0.5), oh / 2 - rim * 0.5, zf + 0.003, rim * 0.16, mo.bead, 'pole', 'white', mo.mode);
      }
    // The lip: a narrow rebate edge inside the rails.
    const lw = rim * 0.18,
      iw = ow - 2 * rim,
      ih = oh - 2 * rim;
    for (const s of [-1, 1]) {
      box(0, s * (ih / 2 - lw / 2), zf - 0.004, iw, lw, 0.008, mo.lip, mo.map, 0, 0, 0, mo.mode);
      box(s * (iw / 2 - lw / 2), 0, zf - 0.004, lw, ih - 2 * lw, 0.008, mo.lip, mo.map, 0, 0, 0, mo.mode);
    }
    // Backboard, mount, and the sheet floated on the mount.
    const zm = zf - 0.012;
    plane(0, 0, zm, iw, ih, row.mount ?? 0xe9e2d2, 'white', 0, 0, 0, 'sign');
    if (mat > 0.01)
      // The bevel of the window catches light as a white core.
      for (const s of [-1, 1]) {
        box(0, s * (H / 2 + 0.006), zm + 0.0015, W + 0.012, 0.003, 0.002, 0xfffdf6);
        box(s * (W / 2 + 0.006), 0, zm + 0.0015, 0.003, H + 0.012, 0.002, 0xfffdf6);
      }
    plane(0, 0, zm + 0.0025, W, H, 0xffffff, map, 0, 0, 0, 'sign');
    if (row.glass !== false) plane(0, 0, zf - 0.002, iw, ih, 0xdfe8ea, 'white', 0, 0, 0, 'vitrine');
    if (row.light) {
      // A brass picture light on an arm over the top rail. Its tube is a lamp.
      const y = oh / 2 + 0.07;
      box(0, y - 0.02, -0.012, 0.05, 0.04, 0.01, 0xa47a3a, 'white', 0, 0, 0, 'metal');
      line(0, y - 0.01, -0.01, 0, y + 0.03, 0.13, 0.006, 0xa47a3a, 'pole', 'white', 'metal');
      const L = Math.min(0.42, ow * 0.55);
      add('pole', 0, y + 0.03, 0.15, 0.036, L, 0.036, 0xb08843, 'white', 0, 0, Math.PI / 2, 'metal');
      add('box', 0, y + 0.014, 0.152, L * 0.94, 0.008, 0.02, 0xffe2a8, 'white', 0, 0, 0, 'glow');
    }
  }, 1, 0, row.tilt ?? 0);
  return true;
}
// Where a picture was and is not: a cleaner patch of wall and the nail.
export function ghost(row, w, h) {
  const W = w * (row.scale ?? 1),
    H = h * (row.scale ?? 1);
  plane(0, row.drop ?? 0, -0.0152, W, H, row.wall ?? 0xf6ead2);
  ball(0, (row.drop ?? 0) + H / 2 + 0.05, -0.012, 0.006, 0.006, 0.014, 0x3a3836, 'white', 'metal');
  return true;
}
