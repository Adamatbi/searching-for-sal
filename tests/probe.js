import { stops } from './conduit.js';
import { textures } from './render.js';
import { stairsPath, entryPaths } from './route.js';
// Appended only by "node build.mjs --test". Tests use the real geometry,
// collision checks, camera transform and tag ray rather than a mocked room.
window.probe = {
  stats() {
    const images = Object.values(textures).map((t) => t.image);
    return {
      backingBytes: images.reduce((n, img) => n + (img.data ? 0 : img.width * img.height * 4), 0),
      ...renderer.info.memory,
      clock,
    };
  },
  tubes() {
    const bad = [];
    for (const [id, z] of stops.entries()) {
      const loc = (d) => (id % 2 ? 15.35 + d : -4 - d),
        h = 0.008;
      let y = 0;
      const step = (x, z) => {
        if (!fits(x, z, h, y)) {
          bad.push([id, x, z, y]);
          return false;
        }
        y = footing(x, z, y, h);
        return true;
      };
      for (let j = 0; j <= 410; j++) if (!step(loc(track - 0.41 + 0.001 * j), z)) break;
      if (y !== invert || fits(loc(track), z, 0.07, y)) bad.push(id + ' ramp down');
      if (id < 6) for (let t = z; t > stops[id + 2]; t -= 0.003) if (!step(loc(track), t)) break;
      for (let j = 0; j <= 410; j++) if (!step(loc(track - 0.001 * j), id < 6 ? stops[id + 2] : z)) break;
      if (y !== 0) bad.push(id + ' ramp up');
    }
    return bad;
  },
  thresholds() {
    // At 46 Hudson the lintel projection used to intersect the floor
    // exactly. Cover every door, including recessed and perpendicular ones.
    const failures = [];
    const drawn = scene.children.filter((o) => o.isInstancedMesh && o.geometry.type === 'BoxGeometry');
    for (let i = -1; i <= 2; i++)
      for (const left of [true, false])
        for (let j = 0; j < 3; j++) {
          for (const { inside: a, outside: b } of entryPaths({ i, left }, j)) {
            if (!j && address(a[0], a[1]).depth < 1) continue;
            const x = (a[0] + b[0]) / 2,
              z = (a[1] + b[1]) / 2;
            const ray = new T.Raycaster(
              new T.Vector3(x, floors[j + 1] + 0.009, z),
              new T.Vector3(0, -1, 0),
              0.00897,
              0.00903,
            );
            const contacts = ray.intersectObjects(drawn, false).filter((hit) => hit.face.normal.y > 0);
            // The seam between triangles of the same face counts once.
            const n = new Set(contacts.map((hit) => hit.object.uuid + '/' + hit.instanceId)).size;
            if (n !== 1) failures.push(['door head', x, z, j, n]);
          }
        }
    return failures;
  },
  state() {
    return { xyz: eye.position.toArray(), size, stature, yaw, pitch, won, spot: spot[0], guide };
  },
  at(x, z, a, b, n = 0, level = 0) {
    size = n;
    stature = heights[n];
    yaw = a;
    pitch = b;
    feet = footing(x, z, level, stature);
    eye.position.set(x, feet + stature * 0.923, z);
    look(0, 0);
    syncSize();
    move(0.01);
    updateDetails(feet);
    updateStreet(clock, characterTime, streetMotion);
    draw(clock);
  },
  spawn(d, i) {
    newRound(d, hides[d][i]);
  },
  track() {
    return {
      counts: hides.map((a) => a.length),
      meshes: scene.children.length,
      frames: renderer.info.render.frame,
    };
  },
  aim(d, i, offset) {
    newRound(d, hides[d][i]);
    const [, x, z] = spot;
    const a = x < -2 ? 1.31 : x > 9 ? -1.26 : 0;
    const px = x + offset * Math.sin(a),
      pz = z + offset * Math.cos(a);
    const level = spot.floor ?? 0;
    this.at(
      px,
      pz,
      a,
      Math.atan2(sal.position.y - elevation(px, pz, level) - heights[d] * 0.923, offset),
      d,
      level,
    );
  },
  hallViews() {
    const failures = [];
    // A tiny observer on the pavement can see straight through a ground
    // floor even when all upstairs windows are outside the camera frustum.
    for (let i = -1; i <= 2; i++)
      for (const left of [true, false]) {
        const { door, name } = storeInfo(i, left);
        const [x, z] = world(i, left, door, -1.22);
        this.at(x, z, left ? Math.PI / 2 : -Math.PI / 2, 0, 2);
        const [u, v] = world(i, left, 0, 8.18);
        const testRay = new T.Raycaster(
          new T.Vector3(u, 0.58, v),
          new T.Vector3(left ? -1 : 1, 0, 0),
          0.55,
          1.7,
        );
        const drawn = scene.children.filter(
          (o) => o.isInstancedMesh && o.visible && o.geometry.type === 'BoxGeometry',
        );
        if (!testRay.intersectObjects(drawn, false).length) failures.push(name + ' stair hall was culled');
      }
    return failures;
  },
  rooms() {
    const failures = [];
    for (let i = -1; i <= 2; i++)
      for (const left of [true, false]) {
        const name = storeInfo(i, left).name;
        const room = { i, left };
        const first = stairsPath(room, 0)[0];
        const regular = route(fits, -0.474, 9.43, 0, heights[0], [name, ...first]);
        let start = [-0.474, 9.43, 0];
        for (const p of [...(regular || []), first]) {
          if (!clear(fits, start, p, heights[0])) failures.push(name + ' main aisle');
          start = p;
        }
        for (let j = 0; j < floors.length; j++) {
          if (j) {
            const stairs = stairsPath(room, j - 1);
            for (let k = 1; k < stairs.length; k++)
              for (const h of heights) {
                const a = stairs[k - 1],
                  b = stairs[k];
                if (!clear(fits, a, b, h) || !clear(fits, b, a, h))
                  failures.push(name + ' stairs ' + [j, k, h]);
              }
          }
          for (const { inside, outside, closed } of entryPaths(room, j)) {
            for (const h of heights) {
              const pass = !closed || h <= 0.07;
              if (clear(fits, inside, outside, h) !== pass || clear(fits, outside, inside, h) !== pass)
                failures.push(name + ' door ' + [j, h]);
            }
            if (!j && !clear(fits, inside, first, 1.75)) failures.push(name + ' entrance landing');
            if (!route(fits, ...inside, heights[0], ['street', -0.474, 9.43]))
              failures.push(name + ' outbound ' + j);
          }
        }
      }
    const deck = [0.673, -0.605, elevation(0.673, -0.605)];
    if (
      deck[2] < 0.1 ||
      !clear(fits, [0.673, -0.25, elevation(0.673, -0.25)], deck, 0.07) ||
      !clear(fits, deck, [0.673, -0.98, elevation(0.673, -0.98)], 0.07)
    )
      failures.push('garden bridge');
    return failures;
  },
  street() {
    const failures = new Set();
    // Sweep over more than one complete lap at walking speed. Include
    // the street closures and the sidewalk objects that the routes skirt.
    const walkers = scene.children.filter((o) => ['Commuter', 'Runner', 'Shopping'].includes(o.name));
    if (walkers.length !== 3) failures.add('Missing walkers');
    this.at(5.674, -2.1, 0, 0);
    for (let k = 0; k < 920; k++) {
      updateStreet(0.1 * k, characterTime, true);
      for (const {
        name,
        position: { x, z },
      } of walkers)
        if (!fits(x, z, 1.4, 0))
          failures.add(name + ' intersects a street prop near ' + Math.round(x) + ',' + Math.round(z));
    }
    updateStreet(clock, characterTime, streetMotion);
    for (const z of [-22.711, 16.745])
      for (let i = 0; i <= 1950; i++) {
        const x = -4 + i * 0.01;
        if (fits(x, z, 0.07, elevation(x, z))) failures.add('Open closure at ' + x + ', ' + z);
      }
    return [...failures];
  },
  check() {
    const report = [];
    for (const [d, spots] of hides.entries()) {
      const h = heights[d],
        step = [0.15, 0.084, 0.038][d],
        w = Math.ceil(44 / step),
        l = Math.ceil(43 / step),
        layer = w * l;
      const index = (x, z, y = 0) =>
        Math.round((x + 16) / step) + w * Math.round((z + 24) / step) + floorIndex(y) * layer;
      const start = index(-0.474, 9.43),
        status = new Uint8Array(layer * floors.length),
        q = new Int32Array(layer * floors.length);
      const ys = new Float32Array(q.length);
      q[0] = start;
      status[start] = 2;
      let end = 1;
      for (let head = 0; head < end; head++) {
        const i = q[head] % layer;
        const base = ys[q[head]];
        for (const j of [i + 1, i - 1, i - w, i + w]) {
          const x = (j % w) * step - 16,
            z = Math.floor(j / w) * step - 24;
          const y = elevation(x, z, base),
            k = j + floorIndex(y) * layer;
          if (status[k] || Math.abs(y - base) > 0.161) continue;
          status[k] = fits(x, z, h, base) ? 2 : 1;
          if (status[k] === 2) {
            if (x < -15.5 || x > 26.75 || z < -23.2 || z > 17.2) throw Error('Escaped block at ' + [x, y, z]);
            ys[k] = y;
            q[end++] = k;
          }
        }
      }
      for (const s of spots) {
        const level = s.floor ?? 0;
        const [, x, z] = s;
        let ok = false;
        for (let i = 0; i < 48 && !ok; i++) {
          const a = i * 2.39996,
            r = h * (1.24 + i * 0.035),
            px = x + r * Math.cos(a),
            pz = z + r * Math.sin(a);
          if (status[index(px, pz, level)] !== 2 || !fits(px, pz, h, level)) continue;
          newRound(d, s);
          size = d;
          stature = h;
          feet = elevation(px, pz, level);
          eye.position.set(px, feet + 0.923 * h, pz);
          eye.lookAt(sal.position);
          updateStreet(clock, characterTime, streetMotion);
          ok = tag() && won;
        }
        const p = route(fits, -0.474, 9.43, 0, heights[0], s);
        let a = [-0.474, 9.43, 0],
          valid = !!p;
        for (const b of [...(p || []), [x, z, elevation(x, z, level)]]) {
          valid = valid && clear(fits, a, b, h);
          a = b;
        }
        report.push({ name: s[0], reachable: ok, free: fits(x, z, h, level), route: valid });
      }
    }
    newRound(0);
    return report;
  },
};
if (location.search === '?budget')
  gameReady.then(() => {
    const out = document.createElement('pre');
    out.style.cssText = 'position:fixed;top:18%;left:2%;padding:15px;background:#171717dc;color:white';
    document.body.append(out);
    const sample = () => {
      const counts = { ...window.budget(), images: probe.stats().backingBytes };
      let total = 0;
      const rows = Object.entries(counts).map(([k, n]) => {
        total += n || 0;
        return k.padEnd(12) + (n ? (n / 1e6).toFixed(1) + ' MB' : 'unavailable');
      });
      out.textContent = rows.join('\\n') + '\\nTracked     ' + (total / 1e6).toFixed(1) + ' MB';
    };
    sample();
    setInterval(sample, 750);
  });
if (location.search === '?check')
  gameReady.then(() => {
    const summary = window.probe.check();
    const failures = summary.filter((s) => !s.reachable || !s.free || !s.route);
    failures.push(
      ...window.probe.thresholds(),
      ...window.probe.tubes(),
      ...window.probe.rooms(),
      ...window.probe.hallViews(),
      ...window.probe.street(),
    );
    console.table(summary);
    const out = document.createElement('pre');
    out.style.cssText =
      'position:fixed;inset:20% 15%;z-index:10;background:#171717;padding:20px;overflow:auto;white-space:pre-wrap';
    out.textContent = failures.length
      ? JSON.stringify(failures, null, 2)
      : summary.length +
        ' hiding spots passed collision, route and tag checks. All eight shop routes and stair hall views, 24 stair flights, 29 apartment doorways, floor seams, eight pipe stops, garden bridge, closures and walker paths passed.';
    document.body.append(out);
  });
