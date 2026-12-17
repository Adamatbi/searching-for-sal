import {
  grates,
  grateLevel,
  platform,
  step,
  exchange,
  openings,
  ledge,
  express,
  south,
  railStep,
  recess,
  drainZ,
} from './survey.js';
import { landings as reachableLedges } from './perches.js';
import { bakeryHole, cellarFloor } from './subgrade.js';
import { castCheck } from '../tests/cast.js';
import { actors, neighbors } from './characters.js';
import { clearance } from '../tests/clearance.js';
import { ladders } from './climb.js';
import { gapDepth } from './yards.js';
import { stops, westJunction, eastJunction, feederY } from './conduit.js';
import { textures } from './render.js';
import { stairsPath, entryPaths } from './route.js';
import { plans, stairPortal, building, headhouses, yardDoor, yardOpen } from './geography.js';
// Appended only by "node build.mjs --test". Tests use the real geometry,
// collision checks, camera transform and tag ray rather than a mocked room.
window.probe = {
  clearance() {
    return clearance(scene, fits, footing);
  },
  whatBlocks(x, z, h, from = 0) {
    const r = 0.157 * h,
      y = footing(x, z, from, h);
    const objects = solids
      .filter(
        ({ min: a, max: b }) =>
          x > a.x - r && x < b.x + r && z > a.z - r && z < b.z + r && y + 0.002 < b.y && a.y < y + h,
      )
      .map((o) => [o.min.toArray(), o.max.toArray()].flat().map((v) => +v.toFixed(4)));
    const cases = [];
    fineFits(x, z, y, h, floorAt(x, z, from, h), cases);
    return { x, z, h, from, y, objects, cases };
  },
  canStand(x, z, h, y = 0) {
    return { fits: fits(x, z, h, y), feet: footing(x, z, y, h) };
  },
  workshopChecks() {
    const failures = [];
    function cross(name, h, from, to, target) {
      const [x, z, ground] = from;
      let y = ground;
      const [X, Z] = to,
        N = Math.ceil(Math.hypot(X - x, Z - z) / (0.083 * h));
      for (let i = 0; i <= N; i++) {
        const a = x + ((X - x) * i) / N,
          b = z + ((Z - z) * i) / N;
        if (!fits(a, b, h, y)) {
          failures.push([name, h, 'blocked', a, b, y]);
          return;
        }
        y = footing(a, b, y, h);
      }
      if (Math.abs(y - target) > 0.0024 || !Number.isFinite(y))
        failures.push([name, h, y, 'expected', target]);
    }
    // Every stair in the miniature of No. 45. Check the turns in both
    // directions, including the openings back into the bedrooms.
    for (const h of [0.07, 0.008]) {
      const journey = [
        [0.47, 0.392, 0],
        [0.477, 0.25, 0],
        [0.477, -0.245, 1],
        [0.649, -0.245, 1],
        [0.649, 0.245, 2],
        [0.477, 0.245, 2],
        [0.477, -0.245, 3],
        [0.303, -0.245, 3],
      ];
      const points = journey.map(([u, v, k]) => [21.213 - v, 10.525 + u, v > 0.33 ? 0 : 0.0035 + 0.208 * k]);
      for (let j = 1; j < points.length; j++) {
        const a = points[j - 1],
          b = points[j];
        cross('Toy stairs up ' + j, h, a, b, b[2]);
        cross('Toy stairs down ' + j, h, b, a, a[2]);
      }
    }
    cross('Second Tiny Town entrance', 0.008, [21.286, 10.271, 0.0035], [21.388, 10.271], 0.0035);
    if (fits(21.326, 10.271, 0.07, 0.0035)) failures.push('Tiny Town lintel');
    cross('Into the payphone', 0.008, [10.678, -9.17, 0.972], [10.506, -9.17], 0.972);
    if (fits(10.561, -9.17, 0.07, 0.972)) failures.push('coin flap');
    for (let h of [0.008, 0.07]) {
      cross('Strap up', h, [16.037, -20.573, 0], [17.034, -20.573], 0.937);
      cross('Strap down', h, [17.034, -20.573, 0.937], [16.037, -20.573], 0);
      cross('Latch', h, [19.56, -14.27, 0], [19.201, -14.27], 0);
      cross('Inside long-case', h, [19.201, -14.27, 0], [19.04, -13.88], 0);
    }
    cross('Up onto the 992 B', 0.008, [17.082, -20.391, 0.937], [17.134, -20.42], 0.94796);
    cross('Over the bezel', 0.008, [17.134, -20.42, 0.94796], [17.082, -20.391], 0.93826);
    if (fits(16.971, -20.573, 0.34, 0.937)) failures.push('Size gate on the bench');
    cross('Through the roost', 0.008, [17.509, -14.305, 13.55], [17.973, -14.305], 13.55);
    for (const h of [0.07, 0.008]) {
      cross('Through Vera’s lock', h, [16.58, 1.981, 10.4], [16.108, 1.981], 10.4);
      cross('A crawl beneath Lou’s sofa', h, [17.56, 13.902, 4.1], [17.56, 15.334], 4.1);
    }
    cross('Under the folded page', 0.008, [28.62, 6.516, 0], [28.622, 6.445], 0);
    cross('Over the folded page', 0.008, [28.714, 6.255, 0], [28.637, 6.436], 0.0123);
    return failures;
  },
  roofWalk() {
    const checks = [];
    for (const h of [0.07, 0.008]) {
      for (const [i, left, u, d0, d1] of [
        [1, true, 0, 5.55, 0.061],
        [2, false, -2.115, 5.345, 2.31],
      ]) {
        const [x, z] = world(i, left, u, d0);
        const [X, Z] = world(i, left, u, d1);
        const start = [x, z, floors[4]],
          end = [X, Z, elevation(X, Z, floors[4])];
        if (!clear(fits, start, end, h) || !clear(fits, end, start, h))
          checks.push(['sloping terrain', h, i]);
        if (fits(X, Z, 0.34, end[2]) || fits(X, Z, 1.75, end[2])) checks.push(['size gate', h, i]);
      }
    }
    return checks;
  },
  focus(enabled) {
    if (typeof enabled === 'boolean') lens.enabled = enabled;
    return { ...lens, reduced, near: eye.near };
  },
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
    for (const s of [-1, 1]) {
      let y = invert;
      for (let j = 0; j <= (eastJunction - westJunction) * 1000; j++) {
        const x = (s > 0 ? westJunction : eastJunction) + (s * j) / 1000;
        if (!fits(x, crossing, 0.008, y) || fits(x, crossing, 0.07, y)) {
          bad.push(['east-west', x, y]);
          break;
        }
        y = footing(x, crossing, y, 0.008);
        if (Math.abs(x - hatchX) < 0.001 && y !== feederY) bad.push('hatch floor');
      }
      if (y !== invert) bad.push('junction');
    }
    return bad;
  },
  station() {
    const failures = [];
    const ride = (upper, lower, h) => {
      const c = ladderControl({ lastElementChild: {} }),
        [x, z] = upper;
      const p = { x, z };
      let y = footing(x, z, upper[2], h);
      for (const goal of [lower, upper]) {
        if (!fits(p.x, p.z, h, y)) failures.push(['start', x, z, h, y]);
        c.approach(p, y, 0, h, fits);
        if (!c.engage()) {
          failures.push(['missing grip', p.x, p.z, h, y]);
          break;
        }
        for (let j = 0; j < 562 && c.active; j++) y = c.travel(p, 0.018, h, true);
        if (c.active || Math.abs(y - goal[2]) > 0.003 || !fits(p.x, p.z, h, y))
          failures.push(['landing', p.x, p.z, h, y, goal[2]]);
      }
    };
    for (const [x, z] of grates) for (const h of [0.008, 0.07]) ride([x, z, grateLevel], [x, z, platform], h);
    ride(exchange, [hatchX, crossing, platform], 0.008);
    for (let h of [0.008, 0.07]) {
      ride(railStep, recess, h);
      for (let x = 9.41; x < 9.823; x += 0.0017)
        if (!fits(x, drainZ, h, platform)) {
          failures.push(['scupper', x, h]);
          break;
        }
      for (let z = drainZ - 0.54; z < drainZ + 0.54; z += 0.004)
        if (!fits(9.93, z, h, recess[2])) {
          failures.push(['rail shelf', z, h]);
          break;
        }
      ride(step, [3.893, -3.46, ledge], h);
      if (!fits(3.915, -3.46, h, ledge)) failures.push('vigil');
    }
    for (let h of [0.008, 0.07, 0.34, 1.75])
      for (let z of openings) {
        let y = platform;
        for (let x = 2.13; x < 9.251; x += 0.0033) {
          if (!fits(x, z, h, y)) {
            failures.push(['arch', h, x, z]);
            break;
          }
          y = footing(x, z, y, h);
        }
      }
    if (fits(9.803, -3.53, 0.008, platform) || fits(3.893, -3.46, 1.75, ledge))
      failures.push('station boundary');
    for (let h of [0.008, 0.07]) {
      const z = -2.028;
      for (const [x, dz, top] of [
        [9.573, 0.667, 0.0048],
        [8.042, 0, 0.1395],
        [7.712, 0, 0],
      ]) {
        const actual = footing(x, z + dz, platform, h);
        if (Math.abs(actual - platform - top) > 0.0001 || !fits(x, z + dz, h, actual))
          failures.push(['station step', x, h, actual]);
      }
      if (fits(8.147, z, h, platform + 0.1395) || fits(7.369, south - 0.014, h, platform))
        failures.push('platform wall');
    }
    for (const t of [53.995, 54.131, 59.947])
      if (
        Math.abs(express(t) - express(t + 60)) > 0.0001 ||
        Math.abs(express(t + 0.01) - express(t) - 0.18) > 0.0001
      )
        failures.push('train discontinuity ' + t);
    return failures;
  },
  thresholds() {
    // At 46 Hudson the lintel projection used to intersect the floor
    // exactly. Cover every door, including recessed and perpendicular ones.
    const failures = [];
    const drawn = scene.children.filter((o) => o.isInstancedMesh && o.geometry.type === 'BoxGeometry');
    for (let i = -1; i <= 2; i++)
      for (const left of [true, false])
        for (let j = 0; j < 4; j++) {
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
  actor(
    id,
    t,
    azimuth = 0,
    distance = 0.387,
    angle = 0.04,
    centre = 'head',
    dy = -0.014,
    dz = 0.012,
    zoom = 55,
    recognition,
  ) {
    paused = this.fixed = true;
    lens.height = 1.75;
    const rig = id === 6 ? actors.find((a) => a.id === id) : neighbors.find((a) => a.id === id);
    if (!rig) throw Error('Unknown actor ' + id);
    clock = characterTime = t;
    if (id === 6 && recognition !== undefined) {
      rig.win = recognition >= 0 ? t - recognition : null;
      rig.glanceAt = recognition >= 0 ? t - 5 : t + recognition;
      rig.near = true;
      rig.gaze = 0;
      rig.attention = 1;
      eye.position.set(0, 0.711, 2.3).applyQuaternion(rig.body.quaternion).add(rig.target.position);
    }
    updateStreet(t, t, true);
    rig.target.updateMatrixWorld(true);
    const anchor =
      centre === 'rightShoe'
        ? rig.leg[1].foot
        : centre === 'leftShoe'
          ? rig.leg[0].foot
          : rig[centre] || rig.body;
    const pos = anchor.getWorldPosition(new T.Vector3());
    const q = anchor.getWorldQuaternion(new T.Quaternion());
    pos.add(new T.Vector3(0, dy, dz).applyQuaternion(q));
    const rel = new T.Vector3(
      Math.sin(azimuth) * Math.cos(angle),
      Math.sin(angle),
      Math.cos(azimuth) * Math.cos(angle),
    ).multiplyScalar(distance);
    eye.position.copy(pos).add(rel.applyQuaternion(q));
    eye.lookAt(pos);
    eye.near = 0.012;
    const fov = eye.fov;
    eye.fov = zoom;
    eye.updateProjectionMatrix();
    draw(t);
    eye.fov = fov;
    return [rig.target.name, ...eye.position.toArray().map((x) => +x.toFixed(4))];
  },
  at(x, z, a, b, n = 0, level = 0, aerial = false, seconds) {
    if (seconds !== undefined) clock = characterTime = seconds;
    lens.cut = true;
    climb.cancel();
    strideMotion.cancel();
    if (aerial || this.fixed) paused = this.fixed = aerial;
    size = n;
    stature = heights[n];
    yaw = a;
    pitch = b;
    eye.near = Math.min(0.078, stature * 0.113);
    eye.updateProjectionMatrix();
    const floor = aerial ? level : footing(x, z, level, stature);
    if (!Number.isFinite(floor)) throw Error('No support at ' + [x, z, level]);
    feet = floor;
    eye.position.set(x, feet + stature * 0.923, z);
    look(0, 0);
    syncSize();
    if (!aerial) move(0.01);
    updateDetails(feet);
    updateStreet(clock, characterTime, streetMotion);
    draw(clock);
  },
  spawn(d, i) {
    newRound(d, hides[d][i]);
  },
  passes() {
    const frames = [],
      render = renderer.render;
    renderer.render = function (s, e) {
      render.call(this, s, e);
      const { triangles, calls } = renderer.info.render;
      if (s === scene) frames.push([calls, Math.round(triangles / 1000)]);
    };
    try {
      draw(clock);
    } finally {
      renderer.render = render;
    }
    return frames;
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
    const a = spot.facing;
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
        const plan = plans[building(i, left)];
        // Test both directions against the actual slope. At a return
        // landing the down and up signs must both lead to the same end.
        for (const up of [true, false]) {
          const { direction, approach, end } = stairPortal(plan, up);
          const lane = up ? plan.near : plan.far;
          const start = up ? floors[0] : floors[1];
          const endPoint = world(i, left, end - direction * 0.17, lane);
          const landing = world(i, left, approach, lane);
          if (
            (approach - end) * direction < 0.3 ||
            !clear(fits, [...landing, start], [...world(i, left, approach, plan.hall), start], heights[0]) ||
            (elevation(...endPoint, start) - start) * (up ? 1 : -1) <= 0
          )
            failures.push(name + ' wrong ' + (up ? 'up' : 'down') + ' arrow');
        }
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
    // The six roof passages are the only openings between addresses. Walk
    // both directions and check that neither low curb nor railing lets the
    // smallest size through onto an adjacent void.
    const yRoof = floors[4];
    for (const left of [true, false]) {
      for (let i = -1; i <= 2; i++) {
        const { inside } = entryPaths({ left, i }, 4)[0];
        const level = (u, d) => [...world(i, left, u, d), yRoof];
        const row = level(0, 6.58);
        for (const h of heights) {
          const { a: start, b: end } = headhouses[building(i, left)];
          for (const side of [-1, 1]) {
            const x = side < 0 ? start : end;
            const u = (x + side * 5) * 0.5;
            if (5 - side * x > 1.1 && !clear(fits, level(u, 6.58), level(u, 10.34), h))
              failures.push('roof to rear ' + [i, left, u, h]);
            if (fits(...level(u, 10.941).slice(0, 2), h, yRoof))
              failures.push('rear railing ' + [i, left, u, h]);
          }
          if (i !== 2) {
            const next = [...world(i + 1, left, 0, 6.58), yRoof];
            if (!clear(fits, row, next, h) || !clear(fits, next, row, h))
              failures.push('roof passage ' + [i, left, h]);
          }
          const a = address(inside[0], inside[1]);
          const gate = level(a.u, 6.58);
          if (!clear(fits, inside, gate, h) || !clear(fits, gate, row, h))
            failures.push('roof landing ' + [i, left, h]);
          if (fits(...level(0, 0.112).slice(0, 2), h, yRoof) && !((left && i === 1) || (!left && i === 1)))
            failures.push('edge ' + [i, left, h]);
        }
      }
    }
    for (const left of [false, true])
      for (let i = -1; i <= 2; i++) {
        const id = building(i, left);
        const x = yardDoor[id];
        const at = (u, d) => [...world(i, left, u, d), 0];
        for (const h of heights) {
          const open = yardOpen[id] || h <= 0.07;
          if (open !== clear(fits, at(x, 9.958), at(x, 11.775), h))
            failures.push('yard door ' + [id, h, open]);
          if (i === 2) continue;
          const s = left ? 1 : -1;
          const d = gapDepth(id);
          if (clear(fits, at(4.812 * s, d), at(5.188 * s, d), h) !== h <= 0.07)
            failures.push('yard link ' + [id, h]);
          // The pickets stand clear of the wet ground. Only the eight-
          // millimetre visitor can cross anywhere except the cat flap.
          if (fits(...at(5 * s, 11.7).slice(0, 2), h, 0) !== (h === 0.008))
            failures.push('picket ' + [id, h]);
          if (fits(...at(5 * s, 11.193).slice(0, 2), h, 0)) failures.push('fence post ' + [id, h]);
        }
      }
    const ride = ladderControl(document.querySelector('#climb').cloneNode(true));
    function checkPull(x, z, yaw, target, base = 0) {
      for (const h of [0.07, 0.008]) {
        const p = { x, z };
        let from = base;
        for (const goal of [target, base]) {
          ride.approach(p, from, yaw, h, fits);
          if (!ride.engage()) {
            failures.push(['missing handhold', x, z, h, goal]);
            break;
          }
          for (let j = 0; j < 155 && ride.active; j++) from = ride.travel(p, 1 / 55, h, true);
          if (
            ride.active ||
            Math.abs(from - goal) > 0.0002 ||
            !fits(p.x, p.z, h, from) ||
            Math.abs(footing(p.x, p.z, from, h) - goal) > 0.0002
          )
            failures.push(['bad landing', x, z, h, p, goal, from]);
          ride.cancel();
        }
      }
    }
    for (const {
      lower: [x, z, base],
      yaw,
      top,
    } of reachableLedges())
      if (base > 3) checkPull(x, z, yaw, top, base);
    // The room frames turn a quarter rotation at the street.
    checkPull(17.804, -0.112, 0, 1.1965);
    checkPull(-7.388, -6.0995, Math.PI, 1.098);
    for (const depth of [1.583, 3.902, 6.183]) checkPull(-4 - depth + 0.52, -11.16, Math.PI / 2, 0.778);
    checkPull(20.67, -6.2465, Math.PI, 1.15);
    checkPull(-5.4885, -20.272, Math.PI / 2, 0.85);
    checkPull(-7.3955, -20.447, Math.PI / 2, 0.998);
    checkPull(12.61, -1, -Math.PI / 2, 0.917);
    checkPull(10.83, -9.17, Math.PI / 2, 0.972);
    for (const z of [-4.67, -8.97, -11.47]) checkPull(-1.419, z, Math.PI / 2, 0.7855);
    for (const h of [0.07, 0.008]) {
      const p = { x: 1.11, z: -5.43 };
      let y = 0;
      for (let j = 0; j <= 380; j++) {
        p.z = -5.43 - j * 0.001;
        if (!fits(p.x, p.z, h, y)) {
          failures.push(['mast foot', h, p.z]);
          break;
        }
        y = footing(p.x, p.z, y, h);
      }
      ride.approach(p, y, 0, h, fits);
      if (!ride.engage()) {
        failures.push(['mast climb', h]);
        continue;
      }
      for (let j = 0; j < 367; j++) y = ride.travel(p, 1 / 60, h, true);
      if (!ride.mast || Math.abs(y - 4.13) > 0.0006) failures.push(['lantern', h, y]);
      ride.engage();
      for (let j = 0; j < 370 && ride.active; j++) y = ride.travel(p, 1 / 60, h, true);
      if (ride.active || !fits(p.x, p.z, h, y) || Math.abs(y) > 0.0001) failures.push(['mast exit', h, y]);
      ride.cancel();
    }
    for (const { id, x, z, side, top } of ladders)
      for (const h of heights) {
        const p = { x: x + 0.936 * side, z: z - 0.092 };
        const origin = p.x;
        ride.approach(p, yRoof, side * Math.PI * 0.5, h, fits);
        if (!ride.engage()) {
          failures.push('ladder base ' + [id, h]);
          continue;
        }
        let from = yRoof;
        for (let k = 0; k < 340; k++) {
          const y = ride.travel(p, 1 / 60, h, true);
          if (Math.abs(y - from) > 0.071 || !fits(p.x, p.z, h, yRoof)) {
            failures.push('ladder travel ' + [id, h, k]);
            break;
          }
          from = y;
        }
        if (Math.abs(from - top) > 0.001) failures.push('top ' + id);
        ride.engage();
        for (let k = 0; k < 360 && ride.active; k++) from = ride.travel(p, 1 / 60, h, false);
        if (Math.abs(from - yRoof) > 0.001 || ride.active || Math.abs(p.x - origin) > 0.001)
          failures.push('descent ' + id);
      }
    for (const h of [0.07, 0.008]) {
      // Climb from beside the flour sack to the first lid, take the long
      // diagonal handle and come back. The stove post must clear the tip.
      const climb = ladderControl({ lastElementChild: {} }),
        walker = { x: 11.692, z: 12.38 };
      let lidY = cellarFloor;
      for (const up of [true, false]) {
        climb.approach(walker, lidY, 0, h, fits);
        if (!climb.engage()) {
          failures.push('flour bin grips');
          break;
        }
        for (let j = 0; j < 270 && climb.active; j++) lidY = climb.travel(walker, 0.023, h, false);
        if (!fits(walker.x, walker.z, h, lidY)) failures.push('bin step ' + h);
        if (!up) break;
        if (lidY < cellarFloor + 0.6) failures.push('lid offset');
        let support = lidY;
        for (let j = 0; j <= 2360; j++) {
          const z = 12.38 - Math.min(j, 2360 - j) * 0.0019;
          const [x] = stem(z);
          if (!fits(x, z, h, support)) {
            failures.push(['peel', h, x, z]);
            break;
          }
          support = footing(x, z, support, h);
        }
      }
      const c = ladderControl({ lastElementChild: {} }),
        [x, z] = bakeryHole;
      const p = { x: x + 0.014, z };
      if (!fits(x, z, 1.75, cellarFloor)) failures.push('full-height bakery landing');
      let y = footing(p.x, p.z, 0, h);
      for (let i = 0; i < 2; i++) {
        c.approach(p, y, 0, h, fits);
        if (!c.engage()) {
          failures.push('missing bakery ladder');
          break;
        }
        for (let j = 0; j < 420 && c.active; j++) y = c.travel(p, 0.023, h, true);
        if (c.active || !fits(p.x, p.z, h, y) || Math.abs(y - (i ? 0.0036 : cellarFloor)) > 0.001)
          failures.push('bakery ladder ' + h + ' ' + i);
      }
    }
    for (let x = 11.964; x > 10.981; x -= 0.001) {
      if (!fits(x, 9.716, 0.008, cellarFloor)) {
        failures.push(['ash slot', x]);
        break;
      }
    }
    if (fits(11.692, 9.716, 0.07, cellarFloor)) failures.push('ash pit headroom');
    // A route can pass through the underside of distant scenery. Test
    // actual sightlines separately from the physical height sample.
    scene.updateMatrixWorld(true);
    for (const [x, z, low] of [
      [-19.099, 15.636, -0.288],
      [...bakeryHole, -2.63],
    ]) {
      const ray = new T.Raycaster(new T.Vector3(x, 0.026, z), new T.Vector3(0, -1, 0), 0, 0.026 - low);
      const obstructions = ray
        .intersectObject(scene, true)
        .filter((hit) => hit.object.isInstancedMesh && hit.object.material.defines?.PETAL === undefined);
      if (obstructions.length) failures.push(['covered opening', x, z, obstructions[0].point.y]);
    }
    for (const h of [0.07, 0.008])
      for (const sign of [-1, 1]) {
        let y = sign < 0 ? 0 : -0.298;
        for (let j = 0; j <= 660; j++) {
          const x = -18.8 + sign * (j - 330) * 0.001,
            z = 15.636;
          if (!fits(x, z, h, y)) {
            failures.push(['yard cut', sign, h, x]);
            break;
          }
          y = footing(x, z, y, h);
        }
        if (Math.abs(y - (sign < 0 ? -0.298 : 0)) > 0.002) failures.push(['dig exit', h, sign, y]);
      }
    for (let h of [0.07, 0.008]) {
      for (let [x, z] of [
        [-18.94, 15.302],
        [-19.29, 15.818],
        [-18.94, 15.958],
      ]) {
        const ground = footing(x, z, 0, h);
        if (Number.isFinite(ground) && fits(x, z, h, ground))
          failures.push(['walked into excavation', x, z, h]);
      }
    }
    const deck = [0.673, -0.605, elevation(0.673, -0.605)];
    if (
      deck[2] < 0.1 ||
      [0.07, 0.008].some(
        (h) =>
          !clear(fits, [0.673, -0.25, elevation(0.673, -0.25)], deck, h) ||
          !clear(fits, deck, [0.673, -0.98, elevation(0.673, -0.98)], h),
      )
    )
      failures.push('garden bridge');
    return failures;
  },
  cast() {
    return castCheck(clock, characterTime);
  },
  street() {
    const failures = new Set();
    // Check the physical height of a paint stripe from both sides.
    const inside = footing(2.855, 1.769, -0.12, 0.008);
    const outside = footing(2.79, 1.769, -0.12, 0.008);
    if (inside - outside < 0.0018 || inside - outside > 0.0034) failures.add('Road paint step');
    for (let j = 0; j < 84; j++)
      if (!fits(2.787 + j * 0.001, 1.769, 0.008, -0.12)) failures.add('Crossing a line of paint');
    this.at(2.735, -4.364, -1.64, -0.618);
    if (withinReach(eye)?.title !== 'Check meter') failures.add('Unreachable meter');
    this.at(5.641, -4.364, 1.64, -0.618);
    if (withinReach(eye)?.title === 'Check meter') failures.add('Meter through car');
    // Aim just inside the front lip of each key. Test all 88 note
    // names against the controls from the player's real bench height.
    let whiteKey = 0;
    for (let midi = 21; midi <= 108; midi++) {
      const n = midi % 12,
        black = [1, 3, 6, 8, 10].includes(n);
      const x = 20.973 + (whiteKey - 25.5 - (black ? 0.5 : 0)) * 0.0255;
      const pitch = Math.atan2(
        (black ? 0.782 : 0.747) - 1.61525,
        -10.604 - (-11.972 + (black ? 0.28 : 0.37)),
      );
      this.at(x, -10.604, 0, pitch);
      let expected =
        'Play ' +
        ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][n] +
        (Math.floor(midi / 12) - 1);
      const action = withinReach(eye);
      if (action?.title !== expected) failures.add('Piano key ' + expected + ' hit ' + action?.title);
      if (!black) whiteKey++;
    }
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
        if ([0.07, 0.008].some((h) => fits(x, z, h, elevation(x, z))))
          failures.add('Open closure at ' + x + ', ' + z);
      }
    return [...failures];
  },
  check() {
    const report = [];
    for (const [d, spots] of hides.entries()) {
      const h = heights[d],
        step = [0.15, 0.084, 0.038][d],
        w = Math.ceil(59 / step),
        l = Math.ceil(43 / step),
        layer = w * l;
      const index = (x, z, y = 0) =>
        Math.round((x + 24) / step) + w * Math.round((z + 24) / step) + floorIndex(y) * layer;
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
          const x = (j % w) * step - 24,
            z = Math.floor(j / w) * step - 24;
          const y = elevation(x, z, base),
            k = j + floorIndex(y) * layer;
          if (status[k] || Math.abs(y - base) > 0.161) continue;
          status[k] = fits(x, z, h, base) ? 2 : 1;
          if (status[k] === 2) {
            if (x < -22.09 || x > 33.421 || (y > 0 && (x < -15.5 || x > 26.75)) || z < -23.2 || z > 17.2)
              throw Error('Escaped block at ' + [x, y, z]);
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
      const counts = { ...window.budget(), audio: audio.bytes(), images: probe.stats().backingBytes };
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
      ...window.probe.station(),
      ...window.probe.rooms(),
      ...window.probe.roofWalk(),
      ...window.probe.workshopChecks(),
      ...window.probe.hallViews(),
      ...window.probe.street(),
      ...window.probe.cast(),
    );
    console.table(summary);
    const out = document.createElement('pre');
    out.style.cssText =
      'position:fixed;inset:20% 15%;z-index:10;background:#171717;padding:20px;overflow:auto;white-space:pre-wrap';
    out.textContent = failures.length
      ? JSON.stringify(failures, null, 2)
      : summary.length +
        ' hiding spots passed collision, route and tag checks. All eight shop routes and stair hall views, 32 staircase levels, eight roof doors, eight back doors and six yard crossings, 29 apartment doorways, floor seams, elevated workbench, clock latch, rooftop nest, folded letter, both scales of Tiny Town, eight pipe stops, cross-post, bakery hearth, subway grates, platform, cable ledge, shrine, garden bridge, closures and walker paths passed. All eight figures passed the pose checks.';
    document.body.append(out);
  });
