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
    const level = spot.upper ? top : 0;
    this.at(
      px,
      pz,
      a,
      Math.atan2(sal.position.y - elevation(px, pz, level) - heights[d] * 0.923, offset),
      d,
      level,
    );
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
        const way = [
          [-4.15, 8.62],
          [-4.15, 10.26],
          [4.15, 10.26],
          [4.15, 8.62],
          [0, 8.62],
        ];
        const stairs = [[x, z, 0], ...way.map(([u, d], j) => [...world(i, left, u, d), j > 1 ? top : 0])];
        for (let j = 1; j < stairs.length; j++)
          for (const h of heights) {
            const a = stairs[j - 1],
              b = stairs[j];
            if (!clear(fits, a, b, h) || !clear(fits, b, a, h))
              failures.push(name + ' stairs ' + j + ' ' + h);
          }
        const end = [...world(i, left, 0, 7.42), top];
        if (
          !clear(fits, stairs.at(-1), end, 0.07) ||
          !clear(fits, end, stairs.at(-1), 0.07) ||
          clear(fits, stairs.at(-1), end, 0.34)
        )
          failures.push(name + ' door gap');
        const back = route(fits, ...end, heights[0], ['street', -0.474, 9.43]);
        if (!back) failures.push(name + ' outbound route');
      }
    return failures;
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
        Math.round((x + 16) / step) + w * Math.round((z + 24) / step) + (y > top / 2 ? layer : 0);
      const start = index(-0.474, 9.43),
        status = new Uint8Array(layer * 2),
        q = new Int32Array(layer * 2);
      q[0] = start;
      status[start] = 2;
      let end = 1;
      for (let head = 0; head < end; head++) {
        const i = q[head] % layer;
        const base = elevation(
          (i % w) * step - 16,
          Math.floor(i / w) * step - 24,
          q[head] >= layer ? top : 0,
        );
        for (const j of [i + 1, i - 1, i - w, i + w]) {
          const x = (j % w) * step - 16,
            z = Math.floor(j / w) * step - 24;
          const y = elevation(x, z, base),
            k = j + (y > top / 2 ? layer : 0);
          if (status[k] || Math.abs(y - base) > 0.161) continue;
          status[k] = fits(x, z, h, base) ? 2 : 1;
          if (status[k] === 2) q[end++] = k;
        }
      }
      for (const s of spots) {
        const level = s.upper ? top : 0;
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
    failures.push(...window.probe.rooms());
    console.table(summary);
    const out = document.createElement('pre');
    out.style.cssText =
      'position:fixed;inset:20% 15%;z-index:10;background:#171717;padding:20px;overflow:auto;white-space:pre-wrap';
    out.textContent = failures.length
      ? JSON.stringify(failures, null, 2)
      : summary.length +
        ' hiding spots passed collision, route and tag checks. All eight shop and apartment routes passed.';
    document.body.append(out);
  });
