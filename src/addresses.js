// The apartments, masonry and roof carpenters use this same survey. The
// off-centre windows at 45 and 46 leave a pier for the original hall wall.
// Years and occupants describe a fictional block on Hudson Street. The
// eight went up between 1888 (Carmody's, No. 44) and 1931 (No. 49).
export const row = [
  // name, built, bays along wall, material, tint, stone or paint, cornice
  ['THE CARMODY', 1888, [-3.57, -1.615, 1.615, 3.57], 'fieldRed', 0xeabab0, 0x906c53, 0x344337],
  ['RUGGIERO', 1894, [-3.326, -0.697, 2.916], 'ashlar', 0xd1a17e, 0xa58063, 0x594136],
  ['HUDSON', 1890, [-3.614, -0.947, 2.643], 'flemish', 0xdaa583, 0xb59d7a, 0x634436],
  ['THE FERRARA', 1899, [-3.57, -1.282, 1.282, 3.57], 'tapestry', 0xedcd92, 0xe2caa7, 0x485545],
  ['A. SCHULTE', 1892, [-3.23, 0, 3.23], 'lime', 0xfdf6e6, 0xffefce, 0xe5d5b8],
  ['THE NIGHT OWL', 1931, [-3.691, -1.237, 1.237, 3.691], 'fieldRed', 0xc99489, 0xd1bb9f, 0x41343e],
  ['THE PERRY', 1926, [-3.868, -1.82, 0, 1.82, 3.868], 'tapestry', 0xd9b487, 0xf5e2c1, 0xbfa789],
  ['THE AUERBACH', 1906, [-3.706, -1.192, 1.192, 3.706], 'lime', 0xe8dec8, 0xdcc8a5, 0x43867c],
].map(([name, year, windows, map, wall, stone, cap], id) => ({
  name,
  year,
  windows,
  map,
  wall,
  stone,
  cap,
  id,
}));

export const roofRun = (id) => (id === 4 ? 4.52 : id === 5 ? 1.61 : 0);
export const rake = (id) =>
  id === 4 ? { height: 0.93, run: 3.61, peak: 3.724 } : { height: 0.49, run: 1.505, peak: 3.362 };
const dormers = [-2.828, 2.971];
export const baysFor = (id, level) => (id === 4 && level === 3 ? dormers : row[id].windows);
export function divisions(id, level, k) {
  if ((id === 2 && level < 3) || id === 4) return [6, 6];
  if (id === 6) return [6, 1];
  if (id === 7 || (id === 3 && !(level === 2 && k < 2))) return [1, 1];
  return [2, 2];
}
export function gaps(id, level, half = 0.635) {
  const xs = baysFor(id, level),
    runs = [];
  let start = -5;
  for (const x of xs) {
    if (x - half > start) runs.push([start, x - half]);
    start = x + half;
  }
  if (start < 5) runs.push([start, 5]);
  return runs;
}
