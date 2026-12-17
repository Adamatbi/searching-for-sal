// Full-sized inks are needed at reading distance. Keep the recipe for
// each print and a low-resolution copy in distant rooms. Share one
// decision between all uses of a print, including books in other shops.
const sheets = new Map();
const scratch = document.createElement('canvas');

export function shelve(texture, mesh, redraw) {
  if (!redraw || !texture || !mesh.frustumCulled) return;
  const { width, height } = texture.image;
  const area = width * height;
  if (area < 11800) return;
  let sheet = sheets.get(texture);
  if (!sheet) {
    sheet = {
      texture,
      redraw,
      origin: [],
      wide: false,
      large: area > 520000,
      scale: area > 68000 ? 0.247 : 0.36,
    };
    sheets.set(texture, sheet);
  }
  // Catalogues can span a whole wall, or several buildings. The
  // radius is a conservative bound even if a particular copy is tiny.
  if (mesh.boundingSphere.radius > 3.4) {
    sheet.wide = sheet.hold = true;
  } else sheet.origin.push(mesh.boundingSphere);
}
function reduce({ texture, scale }) {
  const c = texture.image;
  scratch.width = Math.ceil(c.width * scale);
  scratch.height = Math.ceil(c.height * scale);
  const ctx = scratch.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, scratch.width, scratch.height);
  c.width = scratch.width;
  c.height = scratch.height;
  c.getContext('2d').drawImage(scratch, 0, 0);
  texture.needsUpdate = true;
}
export function trimDistant() {
  for (const s of sheets.values()) if (!s.wide) reduce(s);
  scratch.width = scratch.height = 1;
}
// 'reading' is the place a zoomed view is looking at, if any. A print there
// is being read as closely as one at arm's length.
export function readNearby(eye, reading) {
  // Always finish the sheets closest to the player first. Hysteresis
  // prevents re-painting when walking along the edge of a reading radius.
  let costs = 0;
  for (const sheet of sheets.values()) {
    if (!sheet.origin.length || sheet.hold) continue;
    let near = false;
    for (const sphere of sheet.origin) {
      const radius =
        Math.min(sphere.radius * 2.3, 2.9) + (sheet.large ? 1.3 : 0.89) + (sheet.wide ? 0.84 : 0);
      if (
        sphere.center.distanceToSquared(eye) < radius * radius ||
        (reading && sphere.center.distanceToSquared(reading) < radius * radius)
      ) {
        near = true;
        break;
      }
    }
    if (near === sheet.wide) continue;
    sheet.wide = near;
    sheet.texture.dispose();
    sheet.redraw();
    if (!near) reduce(sheet);
    if (++costs >= 7) break;
  }
  return costs;
}
