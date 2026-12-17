// Invisible walls: places where the visitor is stopped with nothing in front.
//   node tools/claude/cam.mjs reload
//   node tools/claude/checks/invisible-walls.mjs --x0 --x1 --z0 --z1 [--y 0] [--step 0.03] [--h 0.07,0.008] [--top 12]
// The inverse of area-ghosts.mjs. For every grid point P where a visitor of
// height h stands, look at the 8 neighbours Q one step away on the same level.
// If Q doesn't fit, cast rays from P toward Q at 3, 10, 35, 65 and 95% of body
// height, out to the step plus the body radius plus a margin. If no visible
// surface is hit, the visitor is stopped by something they can't see. Each hit
// is grouped by the collider that blocks Q (Codex's window.probe.whatBlocks):
// a solid box [min xyz, max xyz], or the analytic case from fineFits.
import { connect, gamePage, arg } from '../lib.mjs';

const box = ['x0', 'x1', 'z0', 'z1'].map((k) => +arg(k, NaN));
if (box.some((v) => !Number.isFinite(v))) {
  console.error('need --x0 --x1 --z0 --z1');
  process.exit(1);
}
const y = +arg('y', 0);
const step = +arg('step', 0.03);
const heights = String(arg('h', '0.07,0.008')).split(',').map(Number);
const top = +arg('top', 12);
const browser = await connect();
const page = await gamePage(browser, { width: 640, height: 360 });
const [x0, x1, z0, z1] = box;

const ready = await page.evaluate(
  ({ x0, x1, z0, z1, y, step }) => {
    const T = claude.fn.T;
    const pad = step + 0.1;
    const area = new T.Box3(new T.Vector3(x0 - pad, y - 1, z0 - pad), new T.Vector3(x1 + pad, y + 0.3, z1 + pad));
    const cand = [];
    const b = new T.Box3();
    const m = new T.Matrix4();
    const restore = claude.showAll();
    try {
      claude.fn.scene.traverseVisible((o) => {
        if (!o.isMesh) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (o.isInstancedMesh) {
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, m);
            m.premultiply(o.matrixWorld);
            b.copy(o.geometry.boundingBox).applyMatrix4(m);
            if (!b.intersectsBox(area)) continue;
            const p = new T.Mesh(o.geometry, o.material);
            p.matrixAutoUpdate = false;
            p.matrixWorld.copy(m);
            cand.push(p);
          }
        } else {
          b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          if (b.intersectsBox(area)) cand.push(o);
        }
      });
    } finally {
      if (restore) restore();
    }
    window.__wallCand = cand;
    return { meshes: cand.length, probe: typeof window.probe?.whatBlocks };
  },
  { x0, x1, z0, z1, y, step },
);

const totals = Object.fromEntries(heights.map((h) => [h, { stood: 0, edges: 0, invisible: 0, by: {} }]));
for (let x = x0; x <= x1 + 1e-9; x += step) {
  const row = await page.evaluate(
    ({ x, z0, z1, y, step, heights }) => {
      const T = claude.fn.T;
      const { footing, fits } = claude.fn;
      const objs = window.__wallCand;
      const ray = new T.Raycaster();
      // Raycasting respects material.side; test both faces of everything.
      const sides = objs.map((o) => [o, [].concat(o.material).map((mm) => mm.side)]);
      for (const [o] of sides) for (const mm of [].concat(o.material)) mm.side = T.DoubleSide;
      const out = {};
      try {
        for (const h of heights) {
          const r = (out[h] = { stood: 0, edges: 0, found: [] });
          for (let z = z0; z <= z1 + 1e-9; z += step) {
            const y0 = footing(x, z, y, h);
            if (!Number.isFinite(y0) || !fits(x, z, h, y0)) continue;
            r.stood++;
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * Math.PI * 2;
              const dx = Math.sin(a),
                dz = Math.cos(a);
              const qx = x + dx * step,
                qz = z + dz * step;
              const qy = footing(qx, qz, y0 + 0.5 * h, h);
              // Only same-level neighbours: a ledge or a drop is not a wall.
              if (!Number.isFinite(qy) || Math.abs(qy - y0) > 0.3 * h) continue;
              if (fits(qx, qz, h, qy)) continue;
              r.edges++;
              ray.far = step + 0.25 * h + 0.006;
              let seen = false;
              for (const f of [0.03, 0.1, 0.35, 0.65, 0.95]) {
                ray.set(new T.Vector3(x, y0 + f * h, z), new T.Vector3(dx, 0, dz));
                if (ray.intersectObjects(objs, false).length) {
                  seen = true;
                  break;
                }
              }
              if (seen) continue;
              let key = 'unknown';
              if (window.probe?.whatBlocks) {
                const w = window.probe.whatBlocks(qx, qz, h, qy);
                if (w.objects && w.objects.length) key = 'solid ' + JSON.stringify(w.objects[0]);
                else if (w.cases && w.cases.length) key = 'case ' + JSON.stringify(w.cases[0]).slice(0, 120);
                else key = 'analytic (no solid, no case)';
              }
              r.found.push([key, [+x.toFixed(3), +z.toFixed(3), k * 45, +y0.toFixed(3)]]);
            }
          }
        }
      } finally {
        for (const [o, s] of sides) [].concat(o.material).forEach((mm, i) => (mm.side = s[i]));
      }
      return out;
    },
    { x, z0, z1, y, step, heights },
  );
  for (const h of heights) {
    const t = totals[h],
      r = row[h];
    t.stood += r.stood;
    t.edges += r.edges;
    t.invisible += r.found.length;
    for (const [k, sample] of r.found) (t.by[k] ??= { n: 0, sample }).n++;
  }
}
console.log(`${ready.meshes} meshes reach the area; whatBlocks ${ready.probe}`);
for (const h of heights) {
  const v = totals[h];
  const list = Object.entries(v.by).sort((a, b) => b[1].n - a[1].n);
  console.log(
    `h=${h}: ${v.stood} stands, ${v.edges} blocked steps, ${v.invisible} with nothing visible in front; ${list.length} colliders`,
  );
  for (const [k, o] of list.slice(0, top))
    console.log(`  ${String(o.n).padStart(4)}  ${k}  e.g. [x, z, heading°, feet] ${JSON.stringify(o.sample)}`);
}
await browser.disconnect();
