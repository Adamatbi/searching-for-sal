// Appended only by "node build.mjs --test". Tests use the real geometry,
// collision checks, camera transform and tag ray rather than a mocked room.
window.probe = {
  state() {
    return { xyz: eye.position.toArray(), size, stature, yaw, pitch, won, spot: spot[0], guide };
  },
  at(x, z, a, b, n = 0, level = 0) {
    size = n;
    stature = heights[n];
    yaw = a;
    pitch = b;
    feet = elevation(x, z, level);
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
        const [u, v] = world(i, left, 0, 8.42);
        const testRay = new T.Raycaster(
          new T.Vector3(u, 0.58, v),
          new T.Vector3(left ? -1 : 1, 0, 0),
          0.86,
          1.25,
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
        const [x, z] = world(i, left, 0, 8.62);
        const regular = route(fits, -0.474, 9.43, 0, heights[0], [name, x, z]);
        if (!regular || !clear(fits, [...world(i, left, 0, 6.98), 0], [x, z, 0], heights[0]))
          failures.push(name + ' rear entrance');
        let start = [-0.474, 9.43, 0];
        for (let p of [...(regular || []), [x, z, 0]]) {
          if (!clear(fits, start, p, heights[0])) failures.push(name + ' main aisle');
          start = p;
        }
        const dir = stairDirection(i, left);
        const way = [
          [0, 8.62],
          [-4.15, 8.62],
          [-4.15, 10.26],
          [4.15, 10.26],
          [4.15, 8.62],
          [0, 8.62],
        ];
        for (let j = 1; j < floors.length; j++) {
          const stairs = way.map(([u, d], k) => [...world(i, left, u * dir, d), floors[k < 3 ? j - 1 : j]]);
          for (let k = 1; k < stairs.length; k++)
            for (const h of heights) {
              const a = stairs[k - 1],
                b = stairs[k];
              if (!clear(fits, a, b, h) || !clear(fits, b, a, h))
                failures.push(name + ' floor ' + j + ' stairs ' + k + ' h=' + h);
            }
          const end = [...world(i, left, 0, 7.42), floors[j]];
          if (
            !clear(fits, stairs.at(-1), end, 0.07) ||
            !clear(fits, end, stairs.at(-1), 0.07) ||
            (j === 1 && clear(fits, stairs.at(-1), end, 0.34))
          )
            failures.push(name + ' door ' + j);
          const back = route(fits, ...end, heights[0], ['street', -0.474, 9.43]);
          if (!back) failures.push(name + ' outbound route ' + j);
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
if (location.search === '?check')
  gameReady.then(() => {
    const summary = window.probe.check();
    const failures = summary.filter((s) => !s.reachable || !s.free || !s.route);
    failures.push(...window.probe.rooms(), ...window.probe.hallViews(), ...window.probe.street());
    console.table(summary);
    const out = document.createElement('pre');
    out.style.cssText =
      'position:fixed;inset:20% 15%;z-index:10;background:#171717;padding:20px;overflow:auto;white-space:pre-wrap';
    out.textContent = failures.length
      ? JSON.stringify(failures, null, 2)
      : summary.length +
        ' hiding spots passed collision, route and tag checks. All eight shop routes and stair hall views, 24 stair flights, garden bridge, closures and walker paths passed.';
    document.body.append(out);
  });
