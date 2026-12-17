// Walk-through miniatures at every hide (ticket 003-A).
//   node tools/claude/cam.mjs build && node tools/claude/cam.mjs reload
//   node tools/claude/checks/ghosts.mjs [--d 2] [--h 0.07] [--r 0.6] [--ring 6]
// For each hide of difficulty d, stands a visitor of height h at Sal's spot
// (--ring 0) or on a ring of k points 0.5r around it, and casts 24 horizontal
// rays at 35% of body height out to r. A hit counts when the visitor can step
// 4 mm past the struck surface (fits) and that surface would run through the
// body: a solid-looking thing you can walk through. Plain planes (grass blades,
// labels) and soft PETAL-mode foliage (blades, petals, fronds) are left out
// (from 02:50; earlier counts included PETAL meshes). "objects" counts distinct meshes/instances hit.
// The first 003 count (29 of 50, 180 rays) was --ring 0 --r 0.45 with culling on.
import { connect, gamePage, arg } from '../lib.mjs';

const d = +arg('d', 2);
const h = +arg('h', 0.07);
const r = +arg('r', 0.6);
const ring = +arg('ring', 6);
const browser = await connect();
const page = await gamePage(browser, { width: 640, height: 360 });
const out = await page.evaluate(
  ({ d, h, r, ring }) => {
    const list = claude.hides()[d];
    const rows = [];
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const y = s.floor ?? 0;
      const pts =
        ring > 0
          ? Array.from({ length: ring }, (_, k) => (k / ring) * Math.PI * 2).map((a) => [s.x + Math.sin(a) * r * 0.5, s.z + Math.cos(a) * r * 0.5])
          : [[s.x, s.z]];
      let hits = [],
        tested = 0;
      for (const [x, z] of pts) {
        try {
          if (!claude.fn.fits(x, z, h, y)) continue;
          tested++;
          hits = hits.concat(claude.ghosts(x, y, z, h, 24, r));
        } catch (e) {}
      }
      // Soft foliage (grass blades, petals, fronds: PETAL mode) bends aside; not a ghost.
      const solid = hits.filter((g) => g.geo !== 'PlaneGeometry' && !String(g.mode).includes('PETAL'));
      const ids = new Set(solid.map((g) => g.id));
      const colours = {};
      for (const g of solid) colours[g.color] = (colours[g.color] || 0) + 1;
      rows.push({ i, name: s.name, tested, hits: solid.length, objects: ids.size, top: Object.entries(colours).sort((a, b) => b[1] - a[1]).slice(0, 2) });
    }
    return rows;
  },
  { d, h, r, ring },
);
const bad = out.filter((x) => x.hits > 0);
for (const x of bad) console.log(String(x.i).padStart(2), String(x.hits).padStart(4), String(x.objects).padStart(3), x.name.slice(0, 60), JSON.stringify(x.top));
console.log(`measured ${out.filter((x) => x.tested > 0).length} of ${out.length} hides (the visitor fits at one or more origins)`);
console.log(`${bad.length} of ${out.length} hides (d=${d}, h=${h}, r=${r}, ring=${ring}): ${out.reduce((a, x) => a + x.hits, 0)} ray hits on ${out.reduce((a, x) => a + x.objects, 0)} distinct objects`);
await browser.disconnect();
