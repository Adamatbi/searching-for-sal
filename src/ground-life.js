// The depth of a cut pile rug is almost one visitor tall. Rather than
// carry a second mesh for the whole block, keep each floor's transform
// and material. Page in the little living details only at fingertip range.
import * as T from 'three';
import { elevation, floorIndex, floors } from './geography.js';
import { markHeight } from './asphalt.js';
import { station, slot, end, lip } from './conduit.js';

const { sin, cos, abs, min, max, floor, hypot, imul, PI } = Math,
  tau = PI * 2;
const things = new Map(),
  key = (x, z) => floor(x) * 256 + floor(z);
const oak = 1,
  tar = 2,
  soil = 3,
  slate = 4,
  tile = 5,
  rug = 6,
  roof = 7;
export function rememberSurface(kind, map, mode, e) {
  if (kind !== 'plane' && kind !== 'box') return;
  const flat = kind === 'plane';
  if (flat ? abs(e[9]) < 0.8 || abs(e[5]) > 0.00001 : abs(e[1]) + abs(e[9]) > 0.00001) return;
  const X = e[12],
    Z = e[14],
    y = e[13] + (flat ? 0 : abs(e[5]) * 0.5);
  if (X < -23 || X > 34 || Z < -26 || Z > 21 || y < -2 || y > 14.8) return;
  const i = flat ? 4 : 8,
    w = hypot(e[0], e[2]),
    d = hypot(e[i], e[i + 2]);
  if (w < 0.128 || d < 0.119 || w * d < 0.068) return;
  let what;
  if (/^(woven|carpet|cloth|tartan|persian|jazzrug|runner|irisFloor)/.test(map)) what = rug;
  else if (map === 'bathCatalogue' || map === 'floor-azulejo' || map === 'floor-check') what = tile;
  else if (map === 'wood' || map === 'floor-oak') what = oak;
  else if (mode === 'ground') what = map === 'road' ? tar : slate;
  else if (mode === 'tar') what = roof;
  else if (map === 'stone' || map === 'granite') what = slate;
  else if (map === 'humus') what = soil;
  else return;
  const o = {
    what,
    y,
    x: X,
    z: Z,
    u: e[0] / (w * w),
    v: e[2] / (w * w),
    s: e[i] / (d * d),
    t: e[i + 2] / (d * d),
    map,
  };
  const a = 0.5 * (abs(e[0]) + abs(e[i])),
    b = 0.5 * (abs(e[2]) + abs(e[i + 2]));
  for (let x = floor(X - a); x <= X + a; x++)
    for (let z = floor(Z - b); z <= Z + b; z++) {
      const k = key(x, z);
      if (!things.has(k)) things.set(k, []);
      things.get(k).push(o);
    }
}
function layer(x, z, y) {
  const choices = things.get(key(x, z));
  let best;
  if (choices)
    for (let o of choices) {
      if (o.y < y - 0.007 || o.y > y + 0.011 || (best && best.y > o.y - 0.00001 && best.what !== oak))
        continue;
      let u = x - o.x,
        v = z - o.z;
      if (abs(o.u * u + o.v * v) > 0.5 || abs(o.s * u + o.t * v) > 0.5) continue;
      if (!best || best.y <= o.y + 0.00001) best = o;
    }
  return best;
}
// The floor shader cuts lip(d) + 0.002 either side of a stop. The reach
// is the jitter of a piece about its cell point plus its longest hair.
export const overSlot = (x, z, reach = 0.011) => {
  if (x >= -4 && x <= 15.35) return false;
  const { d, offset } = station(x, z);
  return d > slot - reach && d < end + reach && offset < lip(d) + 0.002 + reach;
};
function ground(x, z, feet) {
  if (x > 1.66 && x < 9.64) return -0.12 + markHeight(x, z);
  if (x >= -4 && x <= 15.35) return elevation(x, z, 0);
  if (abs(floors[floorIndex(feet)] - feet) > 0.038) {
    const ledge = layer(x, z, feet);
    if (!ledge) return NaN;
    return ledge.y;
  }
  // Nothing lies on the air over a letter box in a shop floor.
  if (feet < 1 && overSlot(x, z)) return NaN;
  return elevation(x, z, feet);
}
// No dependence on the order in which cells were visited. Keep the long
// hairs on a second grid so a single stroke can cross six or seven cells.
function hash(i, j, salt) {
  let s = imul(576037, i + 91) ^ imul(343291, j + 53) ^ imul(983243, salt);
  s = imul(s ^ (s >>> 16), 0x7feb352d);
  s = imul(s ^ (s >>> 15), 0x846ca68b);
  return (s ^ (s >>> 16)) >>> 0;
}
const rubble = [
  [0xa99a8d, 0x3f3932, 0xcaa57b],
  [0x714229, 0xc3875f, 0xdbae75, 0x766759, 0xf2ddbd, 0x44352d],
  [0x746d68, 0x201e1f, 0xa1968a, 0x56534a, 0xaba997, 0x858688, 0x382c28],
  [0x211510, 0xa57451, 0x684d31, 0x59442e],
  [0x5d584f, 0xa38f7e, 0xa19489, 0x393431, 0xffe9c7, 0x807873, 0x979187],
  [0x3c4546, 0x7a635b, 0xcdd3cb, 0xdfe2d8, 0x514136],
  [0x883727, 0x5b3f2c, 0x9e8b6a, 0xf3cd98, 0x6c806f],
  [0x35322f, 0x252222, 0xede0b7, 0x685549],
];
function loop(id) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    let t = i / 10,
      a = 2.26 * t + id;
    pts.push(new T.Vector3(0.067 * sin(6 * t + a) + 0.323 * t, t, 0.103 * cos(7 * t + a) + 0.059 * t));
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 5, 0.087, 4);
}
export function groundLife(scene, shapes, material, textures) {
  let last = null,
    field = [],
    seed = 0,
    worldY;
  const mat = new T.Matrix4(),
    q = new T.Quaternion(),
    a = new T.Euler(),
    scale = new T.Vector3(),
    origin = new T.Vector3(),
    color = new T.Color();
  const r = () => (seed = (imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function make(g, n, type = 'scatter') {
    const mesh = new T.InstancedMesh(g, material('white', type), n);
    mesh.count = 0;
    mesh.setColorAt(0, color);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.name = 'street detail / ' + type;
    scene.add(mesh);
    field.push(mesh);
    function put(x, y, z, w, h, d, col, yaw = 0, pitch = 0, roll = 0) {
      const i = mesh.count;
      if (i === n) return;
      mat.compose(origin.set(x, y, z), q.setFromEuler(a.set(pitch, yaw, roll, 'YXZ')), scale.set(w, h, d));
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, typeof col === 'number' ? color.setHex(col, T.LinearSRGBColorSpace) : col);
      mesh.count++;
    }
    put.mesh = mesh;
    return put;
  }
  let flint, curl, disc, chip, pearl, tuft, ant, leg;
  function init() {
    flint = make(new T.IcosahedronGeometry(0.5, 0), 6600);
    chip = make(shapes.box, 4100);
    disc = make(new T.CylinderGeometry(0.48, 0.5, 1, 14), 431);
    pearl = make(new T.SphereGeometry(0.5, 8, 5), 643);
    curl = make(new T.TorusGeometry(1, 0.137, 5, 22), 80);
    tuft = make(loop(0.913), 7120, 'pile');
    ant = make(new T.SphereGeometry(0.5, 8, 5), 176, 'forager');
    leg = make(shapes.box, 505, 'forager');
  }
  function bent(x, y, z, len, yaw, turn, n, thick, dye, arch = 0, walker = false) {
    let prev = y;
    for (let k = 0; k < n; k++) {
      let b = yaw + turn * (k / n - 0.5) + 0.07 * sin(k * 0.883),
        dx = (len * cos(b)) / n,
        dz = (-len * sin(b)) / n,
        next = y + arch * sin((PI * (k + 1)) / n);
      (walker ? leg : chip)(
        x + dx * 0.5,
        (prev + next) * 0.5,
        z + dz * 0.5,
        hypot(dx, dz, next - prev) + thick * 0.57,
        thick,
        thick,
        dye,
        b,
        0,
        Math.atan2(next - prev, len / n),
      );
      prev = next;
      x += dx;
      z += dz;
    }
  }
  function trailingAnt(x, y, z, yaw, carry) {
    // 3.4 mm from mandibles to the rear of the gaster. The legs bend at
    // the knee, a small constriction between first and second segments.
    const X = cos(yaw),
      Z = -sin(yaw);
    function site(t, w = 0) {
      return [x + X * t - Z * w, z + Z * t + X * w];
    }
    function body(t, w, d, c) {
      let [a, b] = site(t);
      ant(a, y + 0.0007, b, d, w, w * 0.978, c, yaw);
    }
    body(-0.000975, 0.00118, 0.00148, 0x33241e);
    body(-0.000209, 0.00039, 0.00059, 0x713520);
    body(0.00036, 0.00083, 0.000874, 0x421d14);
    body(0.00109, 0.00091, 0.00092, 0x412015);
    if (carry) body(0.00198, 0.00133, 0.00142, 0xe0ae5f);
    for (let s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        let turn = s * (j * 0.724 - 2.386),
          [a, b] = site(0.000027 + j * 0.00024, 0.000149 * s);
        bent(a, y + 0.000649, b, 0.00082, yaw + turn, 0.05, 1, 0.000118, 0x5c321e, 0, true);
        leg(
          a + 0.001065 * cos(yaw + turn),
          y + 0.000374,
          b - 0.001065 * sin(yaw + turn),
          0.000933,
          0.0001,
          0.000111,
          0x58392c,
          yaw + turn,
          0,
          -0.758,
        );
      }
      let [a, b] = site(0.00129, s * 0.00019);
      bent(a, y + 0.000953, b, 0.00104, yaw - s * 0.605, -2 * s, 3, 0.000071, 0x533427, 0.000287, true);
    }
  }
  function ants(x, y, z, yaw) {
    // Sand ring pushed out onto the pavement.
    for (let i = 0; i < 78; i++) {
      let a = r() * tau,
        d = 0.0032 + r() ** 2 * 0.0061;
      flint(
        x + d * sin(a),
        y + 0.00019 + r() * 0.00057,
        z + d * cos(a),
        0.00098,
        0.00091,
        0.00161,
        i % 2 ? 0xc19966 : 0x896441,
        a,
      );
    }
    disc(x, y + 0.00013, z, 0.006, 0.0002, 0.006, 0x241c14);
    for (let i = 0; i < 6; i++) {
      let along = (i - 2) * 0.0121 + r() * 0.003,
        side = 0.0059 * sin(i * 0.881);
      trailingAnt(
        x + along * cos(yaw) + side * sin(yaw),
        y,
        z - along * sin(yaw) + side * cos(yaw),
        yaw - 0.379 * cos(i * 0.881),
        i === 1 || i === 5,
      );
    }
  }
  function bauble(x, y, z) {
    // Folded-scroll earring back left in the pile. Smaller than a grain
    // of rice. The pair of loops and the post hole catch the window.
    disc(x, y + 0.00033, z, 0.00496, 0.00058, 0.0042, 0xd1a952);
    disc(x, y + 0.00071, z, 0.00081, 0.00021, 0.00082, 0x3e2923);
    for (let s of [-1, 1]) {
      curl(x + s * 0.0011, y + 0.00115, z, 0.00088, 0.00088, 0.0056, 0xf2c062, 0.012, 0.04);
      chip(x + s * 0.00203, y + 0.00082, z, 0.00018, 0.00122, 0.0021, 0x8e6931);
    }
  }
  function found(x, y, z, m, t) {
    let a = r() * tau;
    if (m === oak || m === tile || m === rug) {
      if (t < 0.147) {
        // Brown horsehair or a loose strand of dark wool.
        bent(
          x,
          y + 0.000126,
          z,
          0.039 + r() * 0.09,
          a,
          (r() - 0.5) * 5.2,
          37,
          0.000109,
          r() < 0.3 ? 0xd5ba8b : 0x321e14,
          0.00057,
        );
      } else if (t < 0.23) {
        bauble(x, y, z);
      } else if (t < 0.58) {
        // The crust is broken into flakes, with air bubbles in the middle.
        for (let i = 0; i < 18; i++) {
          let b = r() * tau,
            d = 0.0035 * r(),
            w = 0.0006 + r() * 0.0017;
          flint(
            x + cos(b) * d,
            y + 0.000389,
            z + 0.6 * sin(b) * d,
            w,
            0.00163,
            w * 0.75,
            [0x964c14, 0xe1b975, 0xe4ba79, 0xaf7755][i % 4],
            b,
            0.114,
            i * 0.47,
          );
        }
      } else {
        // A cloud of fibres held together by static, all one continuous
        // sweep of colour with a couple of lint curls.
        for (let i = 0; i < 14; i++) {
          let u = x + 0.002 * (r() - 0.5),
            v = z + 0.002 * (r() - 0.5);
          bent(
            u,
            y + 0.00022,
            v,
            r() * 0.0055 + 0.0021,
            r() * tau,
            (r() - 0.5) * 8,
            8,
            0.000073,
            i % 4 ? 0xd0b897 : 0xb3b9ae,
            r() * 0.0013,
          );
        }
      }
    } else if (m === slate) {
      if (t < 0.205) ants(x, y, z, a);
      else if (t < 0.553) {
        for (let j = 0; j < 49; j++) {
          let b = j * 2.3998,
            d = 0.0068 * Math.sqrt(j / 49);
          flint(
            x + d * cos(b),
            y + 0.00012,
            z + 0.781 * d * sin(b),
            0.0036,
            0.00091,
            0.0037,
            j % 2 ? 0x3e3535 : 0x4b3f42,
            b,
            0.041,
            0.046,
          );
        }
      } else {
        // A black seed with two fibres of its tawny husk.
        pearl(x, y + 0.00091, z, 0.0051, 0.00197, 0.00226, 0x452811, a);
        bent(x, y + 0.00139, z, 0.014, a, 1.248, 11, 0.000117, 0xd6a868);
        bent(x, y + 0.00139, z, 0.009, a, -0.899, 9, 0.000127, 0xbb9161);
      }
    } else if (m === tar || m === roof) {
      // A curled shaving from a tyre, its harder edges flecked with sand.
      bent(x, y + 0.000662, z, 0.014, a, 1.38, 9, 0.00116, 0x28211d, 0.000738);
      for (let i = 0; i < 11; i++)
        flint(
          x + 0.006 * r(),
          y + 0.00037,
          z + 0.008 * r(),
          0.00186,
          0.00083,
          0.00136,
          i % 3 ? 0x322a27 : 0xc7bfab,
          a,
        );
    }
  }

  function pile(o, X, Z) {
    const step = 0.00305,
      rad = 25;
    let I = floor(X / step),
      J = floor(Z / step);
    tuft.mesh.material.uniforms.diffuseTex.value = textures[o.map];
    for (let i = I - rad; i <= I + rad; i++)
      for (let j = J - rad; j <= J + rad; j++) {
        seed = hash(i, j, 91885);
        const x = (i + 0.17 + 0.66 * r()) * step,
          z = (j + 0.156 + 0.674 * r()) * step;
        if ((x - X) ** 2 + (z - Z) ** 2 > 0.00533) continue;
        const u = 0.5 + o.u * (x - o.x) + o.v * (z - o.z),
          v = 0.5 + o.s * (x - o.x) + o.t * (z - o.z);
        if (u >= 0.9998 || v >= 0.9998 || u <= 0.0002 || v <= 0.0002) continue;
        const bend = 0.714 * sin(i * 0.125) + 0.572 * cos(j * 0.116) + r() * 0.748;
        const h = 0.0013 + 0.0036 * r() ** 2;
        for (let k = 0; k < 3; k++) {
          const w = k === 0 ? 0.00651 : 0.00341;
          tuft(
            x + 0.000436 * k,
            o.y - 0.00019,
            z + 0.00032 * sin(i + j),
            w,
            h * (0.73 + r() * 0.384),
            w,
            color.setRGB(u, v, 0.76 + 0.526 * r()),
            bend + k * 1.381,
          );
        }
      }
  }
  return (p, feet) => {
    const active = p.y - feet < 0.0125 && feet >= -0.12 - 0.007 && p.y - feet > 0;
    if (!active) {
      if (last !== null) {
        for (const m of field) m.visible = false;
        last = null;
      }
      return;
    }
    if (!field.length) init();
    const ix = floor(p.x * 40),
      iz = floor(p.z * 40);
    const level = floorIndex(feet);
    worldY = Math.abs(feet - floors[level]) < 0.031 ? floors[level] : Math.round(feet * 250) * 0.004;
    const tag = ix + 4096 * iz + Math.round(worldY * 250) * 16777216;
    if (last === tag) return;
    last = tag;
    for (let m of field) m.count = 0;
    const X = (ix + 0.5) / 40,
      Z = (iz + 0.5) / 40;
    let nearest = 0.13,
      rugHere;
    for (let i = floor(X * 10) - 4; i <= floor(X * 10) + 4; i++)
      for (let j = floor(Z * 10) - 4; j <= floor(Z * 10) + 4; j++) {
        const x = i * 0.1,
          z = j * 0.1;
        seed = hash(i, j, 117 + level);
        const kind = r();
        // Each ten centimetres has its own notable find, or nothing.
        if (kind < 0.51) {
          const u = x + 0.014 + r() * 0.073,
            v = z + 0.022 + r() * 0.05;
          let y = ground(u, v, worldY);
          const o = layer(u, v, y);
          const m = o?.what ?? (u < -4 || u > 15.35 ? oak : slate);
          if (
            Number.isFinite(y) &&
            Math.abs(y - feet) < 0.028 &&
            hypot(u - X, v - Z) < 0.332 &&
            !(level === 0 && kind < 0.075 && overSlot(u, v, 0.13))
          )
            found(u, max(y, o?.y ?? y) + 0.00003, v, m, kind / 0.51);
        }
      }
    for (let i = floor(X * 100) - 23; i <= floor(X * 100) + 23; i++)
      for (let j = floor(Z * 100) - 23; j <= floor(Z * 100) + 23; j++) {
        seed = hash(i, j, 841 + level);
        let x = (i + r()) * 0.01,
          z = (j + r()) * 0.01;
        let dist = hypot(x - X, z - Z);
        if (dist > 0.218) continue;
        const g = ground(x, z, worldY);
        if (!Number.isFinite(g) || abs(g - feet) > 0.039) continue;
        const o = layer(x, z, g);
        const y = max(g, o?.y ?? g);
        const m = o?.what ?? (x < -4 || x > 15.35 ? oak : g < -0.118 ? tar : slate);
        if (m === rug && dist < nearest) {
          nearest = dist;
          rugHere = o;
        }
        const colors = rubble[m],
          n = m === rug ? 1 : m === oak ? 2 : 3;
        for (let k = 0; k < n; k++) {
          const a = r() * tau,
            uu = x + 0.0051 * (r() - 0.5),
            vv = z + 0.0051 * (r() - 0.5);
          let w = 0.000113 + 0.00071 * r() ** 2.7,
            tint = colors[floor(r() * colors.length)];
          if ((m === oak || m === rug || m === tile) && r() < 0.141) {
            bent(
              uu,
              y + 0.000048,
              vv,
              0.0017 + r() * 0.0056,
              a,
              r() * 7 - 3,
              6,
              0.000074,
              tint,
              0.00059 * r(),
            );
          } else {
            flint(uu, y + w * 0.24, vv, w * 1.31, w * 0.833, w, tint, a, 0.367 * sin(a), 0.473 * cos(a));
          }
        }
      }
    if (rugHere) pile(rugHere, X, Z);
    for (let mesh of field) {
      mesh.visible = mesh.count > 0;
      if (!mesh.count) continue;
      for (let buffer of [mesh.instanceMatrix, mesh.instanceColor]) {
        buffer.clearUpdateRanges();
        buffer.addUpdateRange(0, mesh.count * buffer.itemSize);
        buffer.needsUpdate = true;
      }
    }
  };
}
// Scale from the support point, in the outermost band only. The pile
// also bends away from the camera to leave an opening among the tufts.
export const atAnkle = `
 #if defined(SCATTER)||defined(FORAGER)||defined(PILE)
   float distXZ=length(m[3].xz-cameraPosition.xz);
   #ifdef PILE
    float bend=1.-smoothstep(.004,.018,distXZ);
    P.y-=bend*(P.y-m[3].y)*.98;
    P.xz+=(m[3].xz-cameraPosition.xz)*bend*.494*position.y;
    U=C.rg;
    C=vec3(C.b)*(.58+.68*position.y);
    float radius=1.-smoothstep(.031,.051,distXZ);
   #else
    float radius=1.-smoothstep(.136,.196,distXZ);
    #ifdef FORAGER
     P.x+=.0035*sin(time*5.28+P.z*15.);
     P.z+=.004*sin(.73+time*4.26+P.x*16.);
     P.y+=.000069*sin(time*64.+P.x*219.);
    #endif
   #endif
   P=m[3].xyz+(P-m[3].xyz)*radius;
 #endif
`;
