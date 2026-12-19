// =============================================================================
// MANNY ORTIZ, THE MAN AT THE NORTH BARRIER.
//
// THIS FILE IS THE MODEL OF HOW MANNY LOOKS AND ACTS. He is a ragged, filthy,
// frightening man who has lived rough for years. He sits on a crate between
// the film crew's barriers at the north end of the block, in the way, with
// his bags, bedroll and a loaded shopping cart filling the gap. He talks to
// himself all the time (rocking, head jerking round, hands going, jaw
// working) and he yells at anyone who comes close: he lurches up off the
// crate, throws an arm out and shouts until they back off.
//
// DO NOT CHANGE, CLEAN UP OR SOFTEN HIS LOOK OR BEHAVIOUR IN LATER WORK. No
// tidy clothes, no trimmed hair or beard, no friendlier lines, no removing
// the yelling, the dirt, the tears or the props. The owner of the game asked
// for exactly this, in these words: "a crazy homeless guy talking to himself
// and blocking the way ... torn and dishevelled clothes ... he should yell at
// you if you get too close to him." Keep him believable and realistic.
//
// The only thing he still cares about is chess: the board by his feet is the
// pier-match puzzle (pier-match.js), and playing it quiets him for a while.
// =============================================================================
//
// Built in millimetres on the shared character system (characters.js): the
// Brush lofts and panels, the photographed portrait, the cut jacket, sleeves
// and trousers, and the two-link reach for the limbs. His own material is a
// copy of the cloth shader with three additions, all keyed to MANNY:
//   - per-vertex tear weight (the second style byte on fabric) cuts ragged
//     holes and frays their edges, so rips show in silhouette;
//   - ground-in grime, stains and sun- and wind-burnt, dirty skin;
//   - a working jaw (lower face and beard drop) with a dark mouth behind it.
import * as T from "three";
import { scene, eye, canvas, plane, box, solid } from "./render.js";
import { Brush, reach, shadow, joint, neighbors } from "./characters.js";
import { portrait, headSurface } from "./faces.js";
import { cloth } from "./tailoring.js";
import { jacket, panel, stitch } from "./wardrobe.js";
import { sleeve as cutSleeve, legsCloth } from "./seams.js";
import { shoesFor } from "./footwear.js";
import { hat } from "./headwear.js";
import { finger } from "./hands.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";
import { manny } from "./sidewalk.js";

const { sin, cos, PI, abs, max, min, sqrt, exp, pow, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a, b) => min(b, max(a, x));
const bell = (v, w) => exp(-(v * v) / (w * w));
const ease = (x, a, b) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Weathered, ruddy skin. Hair dark and greasy, the beard going grey.
const SKIN = 0x9c7058,
  HAIR = 0x43372c,
  GREY = 0x655e56,
  NICOTINE = 0x5e4e36,
  JACKET = 0x4f4b2d, // army field jacket, olive drab gone brown
  PANTS = 0x4a4337,
  SWEATER = 0x6e675b, // the jacket's grey quilted liner and a thermal top
  HOOD = 0x55534d,
  BLANKET = 0x5d574c,
  GLOVE = 0x2c2a28,
  THERMAL = 0x8a7f73,
  FINGERS = 0x7d604f;

// --------------------------------------------------------------------------
// Material: the cloth shader plus grime, tears and a jaw.
// --------------------------------------------------------------------------
const jaw = { value: 0 },
  hang = { value: new T.Vector2() },
  rage = { value: 0 };
function patch(text, from, to) {
  if (!text.includes(from)) {
    console.warn("duet-manny: shader patch point missing:", from.slice(0, 48));
    return text;
  }
  return text.replace(from, to);
}
function mannyMaterial() {
  const m = cloth(false);
  m.defines.MANNY = 1;
  m.uniforms.jaw = jaw;
  m.uniforms.hang = hang;
  m.uniforms.rage = rage;
  let v = m.vertexShader,
    f = m.fragmentShader;
  v = patch(
    v,
    "uniform float smile;",
    "uniform float smile,jaw,rage;\n  uniform vec2 hang;",
  );
  v = patch(
    v,
    "vec3 p=position;",
    `vec3 p=position;
    if(kind.x==5.||kind.x==6.||kind.x==4.){
      float lip=position.y+64.-.003*position.x*position.x;
      float below=1.-smoothstep(-5.,-1.,lip);
      float side=1.-smoothstep(40.,76.,abs(position.x));
      float front=smoothstep(-15.,22.,position.z);
      float w=below*side*front;
      p.y-=jaw*18.*w;
      p.z-=jaw*2.5*w;
      // Brows knot and drop when he shouts.
      if(kind.x==6.&&position.y>5.&&position.y<30.&&abs(position.x)<54.&&position.z>45.){
        float inner=1.-abs(position.x)/54.;
        p.y-=rage*6.*inner;
        p.x-=sign(position.x)*rage*2.5*inner;
      }
      // Long hair and beard hang from the head but lag its turns and nods,
      // so they stay on his shoulders and chest instead of swinging into them.
      float low=1.-smoothstep(-175.,-95.,position.y);
      float yaw=hang.x*low;
      p.xz=vec2(cos(yaw)*p.x+sin(yaw)*p.z,-sin(yaw)*p.x+cos(yaw)*p.z);
      vec2 pivot=mix(vec2(-70.,-45.),vec2(-112.,38.),smoothstep(-25.,25.,position.z));
      float nod=hang.y*low;
      vec2 d=p.yz-pivot;
      p.yz=pivot+vec2(cos(nod)*d.x-sin(nod)*d.y,sin(nod)*d.x+cos(nod)*d.y);
    }`,
  );
  f = patch(
    f,
    "uniform float time,exposure,glance,smile;",
    "uniform float time,exposure,glance,smile,jaw;",
  );
  // Bloodshot, yellowed whites.
  f = patch(
    f,
    "vec3 sclera=mix(vec3(.761,.713,.659),vec3(.534,.336,.251),corner);",
    "vec3 sclera=mix(vec3(.66,.565,.455),vec3(.53,.26,.2),corner);",
  );
  // Heavy, dark stubble under the photographed face.
  f = patch(
    f,
    "face.rgb=mix(face.rgb,vec3(.461,.4,.36)*(.732+.72*gray),beard*.87);",
    "face.rgb=mix(face.rgb,vec3(.24,.205,.18)*(.732+.72*gray),beard*.95);",
  );
  f = patch(
    f,
    "return mix(pigment,face.rgb,face.a*style.y/255.);",
    `vec3 tone=mix(pigment,face.rgb,face.a*style.y/255.*(1.-smoothstep(14.,28.,local.y)));
    vec2 sp=vec2(local.x*.0071+.13,local.y*.0063+.41);
    float smut=texture2D(grain,sp).r*.6+texture2D(grain,sp*3.3+.2).r*.4;
    float burn=exp(-pow((x-33.)/19.,2.)-pow((local.y+28.)/17.,2.))
      +1.25*exp(-pow(x/11.,2.)-pow((local.y+31.)/15.,2.))
      +.5*exp(-pow((local.y-62.)/22.,2.));
    tone=mix(tone,vec3(dot(tone,vec3(.3,.59,.11))),.38)*vec3(.86,.81,.77);
    tone=mix(tone,tone*vec3(1.1,.93,.88),clamp(burn,0.,1.)*.3);
    tone=mix(tone,tone*vec3(.5,.45,.4),smoothstep(.5,.78,smut)*.8);
    tone*=1.-.2*exp(-pow((x-31.)/15.,2.)-pow((local.y+14.)/7.,2.));
    float lip=local.y+64.-.003*local.x*local.x;
    float gap=(1.-smoothstep(15.,23.,x))*smoothstep(-5.6,-4.2,lip)*(1.-smoothstep(-1.3,-.2,lip))*smoothstep(.03,.16,jaw);
    vec3 inside=mix(vec3(.05,.02,.02),vec3(.33,.27,.17),smoothstep(-2.7,-1.6,lip)*(1.-smoothstep(8.,15.,x)));
    tone=mix(tone,inside,gap);
    return tone;`,
  );
  f = patch(
    f,
    "col*=1.+(thread.r+thread.g-1.)*nap+tooth.g*.071;",
    `col*=1.+(thread.r+thread.g-1.)*nap+tooth.g*.071;
    {
      vec2 q=vec2(local.x+.71*local.z,local.y-.23*local.z);
      float big=texture2D(grain,q*.0011+.17).r;
      float mid=texture2D(grain,q*.0046+.61).r;
      float fine=texture2D(grain,q*.0046+.29).b;
      float low=1.-smoothstep(.05,.75,world.y);
      bool fabric=kind==1||kind==3||kind==10||kind==12;
      if(fabric){
        float tear=style.y/255.;
        if(tear>.004){
          float n=.78*mid+.22*fine;
          float cut=tear*.64-.06;
          if(n<cut)discard;
          float fray=1.-smoothstep(cut,cut+.07,n);
          float threads=step(.55,texture2D(grain,q*.06).g);
          vec3 frayed=mix(col*.35,vec3(dot(col,vec3(.4)))*1.35+.04,threads);
          col=mix(col,frayed,fray*smoothstep(-.03,.03,cut));
        }
      }
      if(!skin&&kind!=7&&kind!=11){
        float soil=smoothstep(.35,.8,big*.6+mid*.4);
        float grey=dot(col,vec3(.3,.59,.11));
        col=mix(col,vec3(grey)*vec3(1.03,.98,.88),.34);
        col*=mix(1.,.42,soil)*(.78+.36*fine)*(.86+.28*texture2D(grain,q*.0025+.5).r);
        col=mix(col,vec3(.14,.115,.085),.16+.32*low+.14*soil);
      }
      if(hair)col*=.8;
      if(kind==8){
        col=mix(col,vec3(dot(col,vec3(.3,.59,.11))),.3)*vec3(.9,.84,.8);
        col*=1.-.5*smoothstep(.45,.78,mid*.7+fine*.3);
      }
    }`,
  );
  // Matted hair is dull; keep the rim light off the beard and locks.
  f = patch(
    f,
    "col+=warm*sheen*(.055+sky*.311);",
    "col+=warm*sheen*(.055+sky*.311)*.25;",
  );
  m.vertexShader = v;
  m.fragmentShader = f;
  return m;
}

// --------------------------------------------------------------------------
// Damage. Each fabric vertex carries a tear weight; the shader opens holes
// where a noise field falls under it and chars the frayed edge.
// --------------------------------------------------------------------------
const FABRIC = new Set([1, 3, 10, 12]);
// Zones are functions of a vertex position returning a tear weight.
function distress(b, zones, base = null, from = 0) {
  const P = b.p.data,
    S = b.style.data;
  const n = b.p.length / 3;
  for (let i = from; i < n; i++) {
    if (!FABRIC.has(S[2 * i])) continue;
    const x = P[3 * i],
      y = P[3 * i + 1],
      z = P[3 * i + 2];
    let tear = base ? base(x, y, z) : 0;
    for (const zone of zones) tear = max(tear, zone(x, y, z));
    S[2 * i + 1] = max(S[2 * i + 1], Math.round(clamp(tear, 0, 1) * 255));
  }
}
// A rip on the front (side 1) or back (side -1) of the body, at x, y.
const rip = (cx, cy, side, rx, ry, amount) => (x, y, z) =>
  z * side > 0
    ? amount * exp(-((x - cx) ** 2) / (rx * rx) - (y - cy) ** 2 / (ry * ry))
    : 0;
// A rip on a limb, at an angle round its axis (0 the front, +x at PI/2).
const gash = (angle, cy, ra, ry, amount) => (x, y, z) => {
  const a = Math.atan2(sin(atan2(x, z) - angle), cos(atan2(x, z) - angle));
  return amount * exp(-(a * a) / (ra * ra) - (y - cy) ** 2 / (ry * ry));
};
// Stains and wear baked into the vertex colour, on top of the shader's grime.
function soil(b, zones, from = 0) {
  const P = b.p.data,
    C = b.c.data,
    S = b.style.data;
  const n = b.p.length / 3;
  for (let i = from; i < n; i++) {
    if (S[2 * i] === 7) continue;
    const x = P[3 * i],
      y = P[3 * i + 1],
      z = P[3 * i + 2];
    let k = 1;
    for (const [cx, cy, cz, r, dark] of zones) {
      const d2 = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
      k *= 1 - dark * exp(-d2 / (r * r));
    }
    for (let j = 0; j < 3; j++) C[3 * i + j] = Math.round(C[3 * i + j] * k);
  }
}
// A panel whose vertices carry a tear weight from the start.
function rag(b, cols, rows, point, colour, mode, tear) {
  for (let row = 0; row <= rows; row++) {
    for (let k = 0; k <= cols; k++) {
      const u = k / cols,
        v = row / rows;
      const [x, y, z, light = 1] = point(u, v);
      const i = b.p.length / 3;
      b.v(x, y, z, colour, light, mode, u, v, tear(u, v));
      if (k && row)
        b.i.push(i - cols - 2, i - cols - 1, i, i, i - 1, i - cols - 2);
    }
  }
}

// --------------------------------------------------------------------------
// Hair. Locks are fibre cards (kind 6, the shader cuts the fibres); mats and
// the beard's body are solid (kind 4).
// --------------------------------------------------------------------------
function strand(
  b,
  path,
  axis,
  width,
  color,
  brightness,
  phase,
  steps = 8,
  columns = 3,
) {
  const first = b.p.length / 3;
  const pts = Array.from({ length: steps + 1 }, (_, i) => path(i / steps));
  for (let j = 0; j <= steps; j++) {
    const p = pts[j],
      v = j / steps;
    const from = pts[max(0, j - 1)],
      to = pts[min(steps, j + 1)];
    const tx = to[0] - from[0],
      ty = to[1] - from[1],
      tz = to[2] - from[2];
    const length = hypot(tx, ty, tz) || 1;
    const [nx, ny, nz] = axis(p, v);
    const x = ny * tz - nz * ty,
      y = nz * tx - nx * tz,
      z = nx * ty - ny * tx;
    const scale = 1 / (hypot(x, y, z) || 1);
    const dx = ((ty * z - tz * y) * scale) / length,
      dy = ((tz * x - tx * z) * scale) / length,
      dz = ((tx * y - ty * x) * scale) / length;
    const w = width * sqrt(0.046 + sin(pow(v, 0.786) * PI)) * (1.08 - 0.47 * v);
    for (let k = 0; k < columns; k++) {
      const u = k / (columns - 1),
        side = 2 * u - 1,
        wing = side * w * scale;
      const bow = (0.17 - 0.23 * side * side) * w;
      const i = first + j * columns + k;
      b.v(
        p[0] + wing * x + bow * dx,
        p[1] + wing * y + bow * dy,
        p[2] + wing * z + bow * dz,
        color,
        (0.93 + 0.086 * sin(PI * v) - 0.083 * side * side) * brightness,
        6,
        u,
        v,
        phase,
      );
      if (j && k)
        b.i.push(i - columns - 1, i - columns, i, i, i - 1, i - columns - 1);
    }
  }
}
// A matted rope of hair: a chain of tapering tubes with knots.
function rope(b, path, r0, r1, color, steps = 9, r = Math.random) {
  let prev = path(0);
  for (let j = 1; j <= steps; j++) {
    const t = j / steps,
      p = path(t);
    const ra = r0 + (r1 - r0) * ((j - 1) / steps),
      rb = r0 + (r1 - r0) * t;
    b.tube(prev, p, ra, color, rb, 7, 4);
    b.ell(...p, rb * 1.05, rb * 1.05, rb * 1.05, color, 0, 7, 4);
    if (r() < 0.22)
      b.ell(...p, rb * 1.5, rb * 1.9, rb * 1.4, color, r() * 2, 7, 4);
    prev = p;
  }
}
const bezier = (a, c, e, t) =>
  a.map(
    (v, i) => (1 - t) * (1 - t) * v + 2 * (1 - t) * t * c[i] + t * t * e[i],
  );
function hairline(a) {
  const t = cos(a),
    u = sin(a);
  let y = 64 * t - 9 + 7 * u * u + 3.93 * sin(4 * a + 0.9);
  y +=
    9.11 * max(0, t) * abs(sin(a * 2)) -
    30 * exp(-(((t - 0.274) / 0.133) ** 2));
  y += 4 * exp(-((t / 0.198) ** 2));
  // Low on the brow, over the photographed hairline.
  y -= 17 * max(0, t) ** 1.5;
  return y;
}
function growHair(b) {
  const { at, skull } = headSurface(7);
  const r = variation(70707);
  const pick = () => {
    const k = r();
    return k < 0.6 ? HAIR : k < 0.86 ? GREY : 0x4a3c2f;
  };
  // A thick, unwashed mass over the skull.
  function surface(a, t, lift = 0, raise = 0) {
    const start = hairline(a) + raise;
    const h = sin((clamp(t, 0, 1) * PI) / 2);
    const y = start + (114 - start) * h;
    const { w, d, z } = skull(y);
    const up = max(0, y / 114) ** 3.55;
    const l = sqrt(max(0, 1 - up * up));
    const amp =
      (12 + 3 * sin(5 * a + t * 4) + 2 * sin(13 * a - t * 9)) *
        ease(t, 0, 0.32) *
        (1 - 0.75 * max(0, cos(a)) ** 2) +
      lift;
    return [(w + amp * l) * sin(a), y + up * amp, z + cos(a) * (d + amp * l)];
  }
  const radial = (p) => [p[0], 0, p[2] + 12];
  const n = 64;
  for (let j = -1; j <= 18; j++) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        t = max(j, 0) / 18;
      b.v(
        // The solid underlayer stops short of the brow; only loose locks
        // come down onto the forehead, so there is no hard edge there.
        ...surface(a, t, j === -1 ? -14 : 0, 26 * max(0, cos(a)) ** 1.5),
        HAIR,
        j < 1 ? 0.8 : 1,
        4,
        i / n,
        t,
      );
    }
    if (j >= 0) b.band(n);
  }
  // Greasy locks lying flat over the scalp, crown outwards.
  for (let k = 0; k < 240; k++) {
    const a = r(-PI, PI),
      t0 = r(0.82, 1.05),
      front = abs(a) < 1.1;
    const t1 = front ? r(-0.06, 0.3) : r(0.02, 0.3);
    // A rough middle parting: front locks sweep off the brow to the temples.
    const bend = front
        ? (a < 0 ? -1 : 1) * r(0.55, 0.95) - a * 0.3
        : r(-0.35, 0.35),
      ph = r(0, 6.28);
    strand(
      b,
      (u) =>
        surface(
          a + bend * (front ? u : sin(u * 2.2)) + 0.05 * sin(u * 9 + ph),
          t0 + (t1 - t0) * u,
          1.5 + 3.5 * sin(PI * u),
        ),
      radial,
      r(5, 12),
      pick(),
      r(0.7, 1.15),
      r(),
      10,
    );
  }
  // Where a lock hangs at angle a and height y: on the skull above the
  // ears, then out over the collar, hood and blanket onto the shoulders.
  const hang = (a, y, out = 0) => {
    const s = skull(clamp(y, -100, 114));
    const head = [
      (s.w + 15 + out) * sin(a),
      y,
      s.z + (s.d + 15 + out) * cos(a),
    ];
    const R = 104 + 0.62 * max(0, -60 - y) + out;
    const cone = [R * sin(a), y, -12 + R * cos(a)];
    const k = ease(y, -20, -115);
    return head.map((v, i) => v + (cone[i] - v) * k);
  };
  const clumps = 40;
  for (let c = 0; c < clumps; c++) {
    const side = c % 2 ? 1 : -1;
    const a0 =
      side *
      (1.02 + ((PI - 1.02) * (Math.floor(c / 2) + r(0.1, 0.9))) / (clumps / 2));
    const back = abs(a0) > 2.25,
      front = abs(a0) < 1.45;
    const yEnd = back ? r(-335, -250) : front ? r(-265, -205) : r(-225, -180);
    const t0 = r(0.18, 0.8);
    const twist = r(-0.12, 0.12),
      ph = r(0, 6.28),
      amp = r(4, 10);
    const lock =
      (da, dr, stretch = 1) =>
      (t) => {
        const start = surface(a0 + da, t0, 1);
        const y = start[1] + (yEnd * stretch - start[1]) * pow(t, 1.1);
        const a = a0 + da + twist * t + 0.03 * sin(t * 7 + ph);
        const p = hang(a, y, dr + amp * sin(PI * t) * 0.4);
        const k = ease(t, 0, 0.25);
        const q = start.map((v, i) => v + (p[i] - v) * k);
        q[0] += amp * 0.5 * sin(t * 9 + ph) * cos(a);
        q[2] -= amp * 0.5 * sin(t * 9 + ph) * sin(a);
        return q;
      };
    if (!front)
      rope(
        b,
        lock(0, -4),
        r(9, 14),
        r(4, 6),
        r() < 0.7 ? 0x382e25 : 0x2f271f,
        10,
        r,
      );
    if (!front && r() < 0.5)
      rope(b, lock(r(-0.06, 0.06), -1, r(0.8, 0.95)), r(5, 7), 3, HAIR, 8, r);
    for (let k = 0; k < 8; k++)
      strand(
        b,
        lock(r(-0.08, 0.08), r(-1, 5), r(0.85, 1.06)),
        radial,
        r(7, 14),
        pick(),
        r(0.7, 1.15),
        r(),
        12,
      );
  }
  // Greasy hanks falling onto the forehead and temples.
  for (let k = 0; k < 6; k++) {
    const a = (k % 2 ? 1 : -1) * r(0.35, 1.0);
    const start = surface(a, r(0.3, 0.75), 2);
    const xe = sin(a) * 62 + r(-10, 10),
      ye = abs(a) > 0.6 ? r(-5, 30) : r(22, 50);
    const end = [xe, ye, at(xe, ye) + 2.5];
    const mid = start.map(
      (v, i) => (v + end[i]) / 2 + (i === 2 ? 9 : i === 1 ? 6 : 0),
    );
    strand(
      b,
      (t) => bezier(start, mid, end, t),
      radial,
      r(3, 7),
      pick(),
      r(0.7, 1.1),
      r(),
      10,
    );
  }
  // Flyaways sticking out of the top.
  for (let k = 0; k < 22; k++) {
    const a = r(0, 2 * PI);
    const start = surface(a, r(0.3, 1), 0);
    const out = [sin(a) * r(0.5, 1), r(-0.1, 0.45), cos(a) * r(0.5, 1)];
    const len = r(15, 40);
    const end = start.map((v, i) => v + out[i] * len);
    const mid = start.map(
      (v, i) => (v + end[i]) / 2 + (i === 1 ? r(-8, 8) : r(-6, 6)),
    );
    strand(
      b,
      (t) => bezier(start, mid, end, t),
      radial,
      r(0.8, 2.4),
      pick(),
      r(0.7, 1.2),
      r(),
      6,
    );
  }
  return { at, skull, r };
}
function growBeard(b, at, skull, r) {
  const pick = (near) => {
    const k = r();
    return near && k < 0.3
      ? NICOTINE
      : k < 0.5
        ? 0x352c24
        : k < 0.75
          ? 0x4b4138
          : k < 0.94
            ? GREY
            : 0x7b746c;
  };
  // A matted layer over the cheeks, jaw and chin, so no skin shows through
  // the loose hair on top. Its edge is ragged and tucks under the skin.
  const cols = 44,
    rows = 34;
  const noise = (p, y) =>
    4 * sin(p * 17 + y * 0.21) + 3 * sin(p * 41 - y * 0.13);
  for (let row = 0; row <= rows; row++) {
    for (let k = 0; k <= cols; k++) {
      const p = -1.52 + (3.04 * k) / cols,
        y = -126 + (100 * row) / rows;
      const w = skull(y).w,
        x = 0.985 * w * sin(p),
        u = abs(x);
      const edge =
        (u < 22 ? -78 : u < 44 ? -55 : -31 - 0.25 * max(0, 70 - u)) +
        noise(p, y);
      const lip = u < 36 && y > -58 && y < -44 ? 0.55 : 0;
      const inside = max(ease(edge - y, -3, 6), lip);
      const T0 = -2.5 + (8.5 + 2.5 * sin(p * 9 + y * 0.3)) * inside;
      const z = at(x, y);
      const n = hypot(sin(p), cos(p));
      const i = b.p.length / 3;
      b.v(
        x + (T0 * sin(p)) / n,
        y - (y < -112 ? T0 * 0.6 : 0),
        z + (T0 * cos(p)) / n,
        0x3d342c,
        0.85 + 0.2 * inside,
        4,
        k / cols,
        row / rows,
      );
      if (k && row)
        b.i.push(i - cols - 2, i - cols - 1, i, i, i - 1, i - cols - 2);
    }
  }
  // Body of the beard, hanging over the collar.
  b.loft(
    [
      [-262, 8, 8, 6, 118],
      [-246, 28, 22, 3, 112],
      [-215, 52, 38, -2, 100],
      [-180, 66, 50, 0, 80],
      [-145, 72, 57, 0, 50],
      [-112, 64, 46, 0, 34],
      [-92, 48, 30, 0, 38],
    ],
    0x40372f,
    4,
    20,
    5.5,
  );
  // Moustache over the lip, uneven and stained.
  for (const s of [-1, 1])
    for (let j = 0; j < 46; j++) {
      const t = j / 46;
      const x = 1 + t * 34,
        y = -43 - 3.5 * t - 2 * sin(t * PI) + r(-2.5, 1);
      const len = r(14, 22) + 5 * t;
      strand(
        b,
        (u) => {
          const X = (x + 4 * u + 1.6 * sin(u * 6 + j)) * s;
          const Y = y - len * u;
          return [X, Y, at(X, Y) + 2.6 + 4 * sin(PI * u * 0.9)];
        },
        () => [0, 0.3, 1],
        r(2.5, 4.2),
        r() < 0.75 ? 0x30281f : pick(true),
        r(0.6, 0.95),
        r(),
        6,
      );
    }
  // The beard: from the cheekbones and jaw down past the collar.
  let placed = 0;
  for (let tries = 0; placed < 520 && tries < 5000; tries++) {
    const y = r(-120, -30),
      x = r(-74, 74),
      u = abs(x);
    const w = skull(y).w;
    if (u > 0.96 * w) continue;
    const edge = u < 24 ? -76 : u < 46 ? -52 : -30 - 0.25 * max(0, 70 - u);
    if (y > edge + r(-6, 3)) continue;
    placed++;
    const z0 = at(x, y) + 0.5;
    const start = [x, y, z0];
    const centre = 1 - u / 75;
    const len = (u > 58 ? r(55, 105) : r(85, 150)) * (0.8 + 0.3 * centre);
    const yEnd = max(-262, y - len * 1.12);
    const zEnd =
      u > 58
        ? r(15, 55)
        : r(70, 118) * (0.7 + 0.3 * centre) + 0.12 * (yEnd + 120);
    const end = [x * r(0.55, 0.95) + r(-20, 20), yEnd, zEnd];
    const mid = [x * 1.04, y - len * 0.36, z0 + r(9, 18) * (0.4 + centre)];
    const ph = r(0, 6.28),
      kink = r(3, 8);
    strand(
      b,
      (t) => {
        const p = bezier(start, mid, end, t);
        p[0] += kink * sin(t * 11 + ph) * t;
        p[2] += kink * 0.7 * cos(t * 9 + ph) * t;
        return p;
      },
      () => [0, 0.15, 1],
      r(3, 7.5),
      pick(u < 26 && y > -90),
      r(0.55, 0.95),
      r(),
      9,
    );
  }
  // Under the jaw and down the throat.
  for (let k = 0; k < 70; k++) {
    const x = r(-55, 55),
      y = r(-121, -100);
    const start = [x, y, skull(y).z + r(0, 25)];
    const end = [x * 0.8, r(-215, -175), r(50, 95)];
    const mid = [x, (start[1] + end[1]) / 2, (start[2] + end[2]) / 2 + 10];
    strand(
      b,
      (t) => bezier(start, mid, end, t),
      () => [0, 0.2, 1],
      r(4, 8),
      pick(false),
      r(0.7, 1.1),
      r(),
      8,
    );
  }
  // Bushy, wild brows.
  for (const s of [-1, 1])
    for (let j = 0; j < 40; j++) {
      const t = r(),
        X = 9 + t * 40,
        y0 = 15.5 + 4.2 * sin(2.92 * t) - 2.6 * t + r(-3, 1.6);
      const dx = r(4, 12),
        dy = r(-3, 7) - 6 * t;
      strand(
        b,
        (v) => {
          const x = (X + v * dx) * s,
            y = y0 + v * dy;
          return [x, y, at(x, y) + 0.4 + 1.6 * sin(v * PI)];
        },
        () => [0, 0, 1],
        r(0.4, 1.1),
        j % 4 ? 0x3a3129 : 0x8d857b,
        r(0.6, 1.1),
        r(),
        4,
      );
    }
}

// --------------------------------------------------------------------------
// Clothes and hands.
// --------------------------------------------------------------------------
// Fingerless knit gloves, black and unravelling; dirty fingers, black nails.
function gloveHand(b, s, y) {
  b.ell(0, y, 0, 24, 47, 41, FINGERS, 0, 12, 8);
  for (let j = 0; j < 4; j++) {
    const z = j * 18 - 27,
      len = [52, 68, 75, 66][j];
    const curl = 13 + 7 * (3 - j);
    const end = y - 25 - len;
    b.loft(
      [
        [end - 7, 3, 3, -s * curl, z + 3],
        [end, 7.6, 7.2, -s * curl, z + 2],
        [end + 12, 7.6, 8, -s * (curl - 6), z + 1],
        [end + 16, 8.8, 8.4, -s * (curl - 8), z + 1],
        [end + 23, 8.2, 8.2, -s * (curl - 10), z],
        [y - 27 - len * 0.52, 9.7, 9.2, -s * 7, z],
        [y - 29, 10.7, 10.2, 0, z],
        [y - 18, 11.2, 10.2, 1, z],
      ],
      FINGERS,
      8,
      10,
    );
    b.ell(s * (10 - curl), end + 3, z + 2, 2, 6.5, 5, 0x3a2c22, -0.41 * s, 8);
    // Knit tube over the first joint, its end chewed ragged.
    b.loft(
      [
        [y - 31 - len * 0.38, 11.4, 11, -s * 4, z],
        [y - 29, 13, 12.4, 0, z],
        [y - 14, 13.6, 12.4, 1, z],
      ],
      GLOVE,
      10,
      10,
    );
  }
  b.ell(0, y + 2, 0, 27.5, 51, 45, GLOVE, 0, 14, 10);
  b.loft(
    [
      [y + 8, 30, 46],
      [y + 40, 33, 47],
      [y + 64, 35, 49],
    ],
    GLOVE,
    10,
    16,
    1.4,
  );
  b.ell(-s * 10, y + 4, 34, 15, 28, 21, GLOVE, -0.35 * s, 12, 10);
  b.tube([-s * 7, y + 3, 37], [-s * 31, y - 30, 49], 15, FINGERS, 10, 10, 8);
  b.ell(-s * 31, y - 30, 49, 10, 12, 10, FINGERS, 0, 8, 8);
}
// A grey hoodie's hood, bunched up behind the neck under everything else.
function hood(b) {
  const at = (u, v) => {
    const a = (u - 0.5) * 5.27,
      w = 116 + 46 * sin(v * 2.92);
    const y = 1338 + 168 * v + 55 * (1 - cos(a)) * (1 - v);
    return [
      w * sin(a),
      y + 13 * sin(4 * a + 2 * v),
      -101 * cos(a) - 58 + 31 * v,
      0.76 + 0.28 * v,
    ];
  };
  rag(
    b,
    38,
    13,
    at,
    HOOD,
    3,
    (u, v) => 0.35 * ease(v, 0.6, 1) + 0.25 * bell(u - 0.3, 0.08),
  );
}
// Thick ribbed sweater under the jacket; it shows through the rips.
function sweater(b) {
  b.loft(
    [
      [925, 186, 150, 0, -2],
      [1053, 170, 121, 0, 1],
      [1116, 172, 127, 0, 2],
      [1186, 168, 121, 0, 2],
      [1241, 164, 115, 0, 2],
      [1314, 178, 122, 0, 4],
      [1361, 188, 123, 0, 0],
      [1409, 196, 116, 0, -3],
      [1438, 190, 103, 0, -5],
      [1468, 170, 87, 0, -9],
    ],
    SWEATER,
    10,
    28,
  );
}
// An army blanket thrown over the shoulders like a cape, hem ragged.
function blanket(b) {
  const top = 0.15;
  const point = (u, v) => {
    const A = 1.78 - 0.42 * ease(v, 0.1, 0.55);
    const a = (u - 0.5) * 2 * A;
    const side = abs(a) / 1.78;
    let y, rx, rz, k;
    if (v < top) {
      k = v / top;
      const s = sin((k * PI) / 2);
      y = 1512 - 30 * k * k - 18 * side * k;
      rx = 122 + 146 * s;
      rz = 104 + 52 * s;
    } else {
      k = (v - top) / (1 - top);
      const yTop = 1482 - 18 * side,
        yBot = 705 + 330 * side * side + 40 * sin(a * 3.1 + 1);
      y = yTop + (yBot - yTop) * k;
      rx = 268 + 22 * k;
      rz = 156 + 60 * k;
    }
    const fold =
      (v < top ? 2 : 4 + 9 * k) *
      (sin(a * 7.3 + y * 0.011) + 0.55 * sin(a * 15.1 - y * 0.019));
    const stripe = bell(y - (yBot(a) + 70), 14) + bell(y - (yBot(a) + 105), 7);
    return [
      (rx + fold) * sin(a),
      y,
      -(rz + fold) * cos(a) - 14,
      (0.8 + 0.25 * cos(a)) * (1 - 0.45 * stripe),
    ];
  };
  const yBot = (a) => {
    const side = abs(a) / 1.78;
    return 705 + 330 * side * side + 40 * sin(a * 3.1 + 1);
  };
  rag(b, 48, 34, point, BLANKET, 3, (u, v) => {
    const a = (u - 0.5) * 2;
    return (
      0.66 * ease(v, 0.86, 1) +
      0.55 * bell(u - 0.27, 0.05) * ease(v, 0.5, 0.9) +
      0.4 * ease(abs(a), 0.92, 1)
    );
  });
}

// --------------------------------------------------------------------------
// The figure.
// --------------------------------------------------------------------------
let mat;
function buildLegs(body) {
  const leg = [];
  for (const s of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush(),
      shoe = new Brush();
    legsCloth(upper, lower, 7, s, PANTS);
    // Long johns behind the ripped knee.
    lower.ell(0, 6, 0, 55, 70, 60, THERMAL, 0, 16, 10);
    upper.ell(0, -420, 0, 44, 40, 52, THERMAL, 0, 14, 10);
    const hem = (x, y) => 0.62 * ease(-y, 330, 400);
    if (s > 0) {
      distress(upper, [
        gash(0, -425, 0.85, 55, 1.15),
        gash(0.5, -290, 0.35, 30, 0.9),
      ]);
      distress(
        lower,
        [gash(0, 15, 0.85, 60, 1.15), gash(-0.3, -150, 0.3, 25, 0.8)],
        hem,
      );
    } else {
      distress(upper, [
        gash(-1.2, -200, 0.45, 40, 1),
        gash(0.2, -380, 0.3, 22, 0.75),
      ]);
      distress(lower, [gash(-0.6, -120, 0.4, 30, 0.9)], hem);
    }
    soil(upper, [
      [10, -250, 80, 70, 0.4],
      [-40, -60, 60, 60, 0.3],
    ]);
    soil(lower, [
      [0, -300, 60, 80, 0.45],
      [0, -380, 0, 70, 0.4],
    ]);
    // Mismatched: an old brown work boot and a grey runner bound in tape.
    shoesFor(shoe, s < 0 ? 7 : 1, s);
    damageShoe(shoe, s);
    const thigh = upper.mesh(body, mat),
      knee = lower.mesh(thigh, mat, 0, -412),
      foot = shoe.mesh(body, mat);
    leg.push({ s, thigh, knee, foot });
  }
  return leg;
}
function damageShoe(b, s) {
  const P = b.p.data;
  const n = b.p.length / 3;
  if (s < 0) {
    // The sole has come away at the toe and flaps open.
    const lift = (z) => 0.096 * max(0, z - 116) + 0.0026 * max(0, z - 154) ** 2;
    for (let i = 0; i < n; i++) {
      const y = P[3 * i + 1],
        z = P[3 * i + 2];
      if (y > -86 + 22 + lift(z)) P[3 * i + 1] += 17 * ease(z, 70, 175);
    }
    b.ell(0, -62, 128, 42, 10, 46, 0x1e1b19, 0, 12);
    b.ell(0, -60, 150, 30, 12, 26, 0x4c443c, 0, 10, 10);
  } else {
    // Silver tape wound round the toe box.
    panel(
      b,
      24,
      3,
      (u, v) => {
        const a = u * 2 * PI,
          z = 104 + 42 * v + 3 * sin(a * 3);
        const rx = 59 + 2 * sin(a * 5 + v),
          ry = 37 + 1.5 * cos(a * 4);
        return [rx * sin(a), -56 + ry * cos(a), z, 0.9 + 0.15 * cos(a)];
      },
      0x8b8a86,
      22,
    );
  }
  soil(b, [[0, -40, 60, 140, 0.35]]);
}
function buildTorso(torso) {
  const coat = new Brush();
  coat.loft(
    [
      [787, 42, 31, 0, -14, 0.68],
      [822, 119, 65, 0, -7, 0.75],
      [869, 151, 94, 0, -6, 0.94],
      [883, 158, 97],
      [916, 160, 101],
      [947, 143, 96],
    ],
    PANTS,
    3,
  );
  const w = jacket(coat, 7, SKIN, JACKET);
  distress(
    coat,
    [
      rip(-112, 1235, 1, 55, 70, 1.25),
      rip(140, 1010, 1, 65, 50, 1.2),
      rip(-150, 1350, 1, 24, 30, 0.95),
      rip(185, 1390, 1, 30, 35, 0.95),
      rip(-95, 1150, -1, 60, 70, 1.1),
      rip(60, 1060, -1, 35, 35, 0.9),
      rip(0, 1525, 1, 70, 30, 0.55),
      () => 0.12,
    ],
    (x, y) => 0.75 * ease(-y, -985, -925),
  );
  soil(coat, [
    [0, 1150, 160, 120, 0.35],
    [-60, 1300, 140, 60, 0.4],
    [120, 1080, 150, 50, 0.45],
    [0, 1480, 90, 70, 0.3],
  ]);
  let from = coat.p.length / 3;
  sweater(coat);
  distress(coat, [rip(0, 1440, 1, 50, 40, 0.7)], null, from);
  hood(coat);
  from = coat.p.length / 3;
  blanket(coat);
  soil(
    coat,
    [
      [0, 900, -200, 220, 0.3],
      [200, 1200, -100, 90, 0.4],
    ],
    from,
  );
  coat.mesh(torso, mat);
  return w;
}
function buildHead(head) {
  // Riders on the express reuse Manny's old head (riders.js takes
  // head.children[0]); keep that one as it was, unseen here.
  const old = new Brush();
  portrait(old, 7, 0xbd8560, 0x817669);
  hat(old, 7);
  old.mesh(head, cloth(false)).visible = false;
  const face = new Brush();
  portrait(face, 7, SKIN, HAIR, true);
  const { at, skull, r } = growHair(face);
  growBeard(face, at, skull, r);
  face.mesh(head, mat);
}
function buildArms(torso, w) {
  const arms = [];
  for (const s of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush();
    cutSleeve(upper, lower, 7, s, SKIN, JACKET);
    gloveHand(lower, s, -300);
    distress(
      lower,
      [
        gash(PI, -10, 0.9, 55, s > 0 ? 1.15 : 0.7),
        gash(-s * PI * 0.5, -170, 0.45, 30, 0.9),
      ],
      (x, y) => 0.7 * ease(-y, 215, 262) * (y > -275 ? 1 : 0),
    );
    distress(upper, [gash(s * PI * 0.5, -140, 0.5, 45, s < 0 ? 1.1 : 0.7)]);
    soil(lower, [[0, -150, 50, 80, 0.4]]);
    const shoulder = upper.mesh(torso, mat, s * 183 * w, 1416, 0);
    const elbow = lower.mesh(shoulder, mat, 0, -298, 0);
    arms.push({ shoulder, elbow, sign: s });
  }
  return arms;
}

// --------------------------------------------------------------------------
// His camp: bags, bedroll, cardboard and a loaded shopping cart. Built in
// millimetres in the same frame as the sidewalk group (facing south).
// --------------------------------------------------------------------------
function sack(b, x, y, z, w, h, d, color, kind, seed, neck = true) {
  const r = variation(seed);
  const bumps = Array.from({ length: 14 }, () => [
    r(0, 2 * PI),
    r(-1.2, 1.2),
    r(-0.12, 0.3),
    r(0.3, 0.8),
  ]);
  const n = 22,
    rows = 14;
  const first = b.p.length / 3;
  for (let k = 0; k <= rows; k++) {
    const lat = PI * (k / rows - 0.5);
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * PI) / n;
      let s = 1;
      for (const [ba, bl, amp, wid] of bumps) {
        const da = Math.atan2(sin(a - ba), cos(a - ba));
        s += amp * exp(-(da * da + (lat - bl) ** 2) / (wid * wid));
      }
      s +=
        0.05 * sin(a * 9 + lat * 7 + seed) +
        0.035 * sin(a * 17 - lat * 13) +
        0.02 * sin(a * 31 + lat * 23);
      const sag = lat < 0 ? 1 + 0.12 * cos(lat * 2) : 1 - 0.18 * sin(lat);
      const yy = y + h * (0.5 + 0.5 * sin(lat)) * (lat < -1.2 ? 0.9 : 1);
      b.v(
        x + w * cos(lat) * sin(a) * s * sag,
        max(y + 2, yy),
        z + d * cos(lat) * cos(a) * s * sag,
        color,
        0.85 + 0.2 * s,
        kind,
      );
    }
    if (k) b.band(n);
  }
  if (neck) {
    const top = [x, y + h * 0.98, z];
    b.tube(
      top,
      [x + 8, y + h * 1.12, z + 4],
      w * 0.1,
      color,
      w * 0.06,
      9,
      kind,
    );
    b.ell(
      x + 8,
      y + h * 1.13,
      z + 4,
      w * 0.11,
      w * 0.08,
      w * 0.1,
      color,
      0,
      9,
      kind,
    );
    for (const s of [-1, 1])
      b.ell(
        x + 8 + s * w * 0.13,
        y + h * 1.17,
        z + 4,
        w * 0.12,
        w * 0.05,
        w * 0.06,
        color,
        s * 0.7,
        9,
        kind,
      );
  }
  return first;
}
function roll(b, a, e, radius, color, ties) {
  b.tube(a, e, radius, color, radius * 0.96, 20, 3);
  for (const p of [a, e]) {
    const dir = V(...e)
      .sub(V(...a))
      .normalize();
    const c = V(...p).addScaledVector(dir, p === a ? -6 : 6);
    b.ell(
      c.x,
      c.y,
      c.z,
      radius * (abs(dir.x) > 0.5 ? 0.25 : 0.98),
      radius * 0.98,
      radius * (abs(dir.z) > 0.5 ? 0.25 : 0.98),
      color,
      0,
      16,
      3,
    );
  }
  for (const t of ties) {
    const c = V(...a).lerp(V(...e), t);
    const dir = V(...e)
      .sub(V(...a))
      .normalize();
    const u = V(0, 1, 0),
      w = dir.clone().cross(u).normalize();
    for (let j = 0; j < 14; j++) {
      const p = (k) => {
        const q = ((j + k) * 2 * PI) / 14;
        return c
          .clone()
          .addScaledVector(u, (radius + 2) * cos(q))
          .addScaledVector(w, (radius + 2) * sin(q))
          .toArray();
      };
      b.tube(p(0), p(1), 3.4, 0x2b2620, 3.4, 5);
    }
  }
}
function cart(b) {
  const chrome = 0x6f7071,
    rr = 2.6;
  const X0 = -470,
    X1 = 430; // handle end to nose
  const rim = (u, v) => {
    // u along the cart (0 handle .. 1 nose), v round the basket side
    const x = X0 + (X1 - X0) * u;
    const halfTop = 285 - 40 * u,
      halfBot = 235 - 40 * u;
    return { x, halfTop, halfBot };
  };
  const yTop = 960,
    yBot = 540;
  const at = (u, side, h) => {
    const { x, halfTop, halfBot } = rim(u);
    const xx =
      x + (u === 1 ? -45 * (1 - h) : 0) - (u === 0 ? -30 * (1 - h) : 0);
    return [
      xx,
      yBot + (yTop - yBot) * h,
      side * (halfBot + (halfTop - halfBot) * h),
    ];
  };
  // Long sides: verticals and four rails.
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 20; k++)
      b.tube(at(k / 20, side, 0), at(k / 20, side, 1), rr, chrome, rr, 5, 13);
    for (const h of [0, 0.33, 0.66, 1])
      b.tube(
        at(0, side, h),
        at(1, side, h),
        h === 1 ? 4.5 : rr,
        chrome,
        h === 1 ? 4.5 : rr,
        6,
        13,
      );
  }
  // Ends.
  for (const u of [0, 1]) {
    for (let k = 0; k <= 12; k++) {
      const z = -1 + (2 * k) / 12;
      const a = at(u, z, 0),
        e = at(u, z, 1);
      a[2] = z * rim(u).halfBot;
      e[2] = z * rim(u).halfTop;
      b.tube(a, e, rr, chrome, rr, 5, 13);
    }
    for (const h of [0, 0.5, 1])
      b.tube(at(u, -1, h), at(u, 1, h), rr, chrome, rr, 5, 13);
  }
  // Floor grid.
  for (let k = 0; k <= 8; k++)
    b.tube(at(0, -1 + k / 4, 0), at(1, -1 + k / 4, 0), rr, chrome, rr, 5, 13);
  // Handle, its red plastic grip cracked and faded.
  b.tube(
    [X0 - 120, 1000, -300],
    [X0 - 120, 1000, 300],
    15,
    0x7d2a22,
    15,
    10,
    22,
  );
  for (const s of [-1, 1])
    b.tube(at(0, s, 1), [X0 - 120, 1000, s * 300], 6, chrome, 6, 7, 13);
  // Undercarriage, legs and casters.
  const base = (u, s) => [
    X0 + 40 + (X1 - X0 - 80) * u,
    120,
    s * (200 - 30 * u),
  ];
  for (const s of [-1, 1]) {
    b.tube(base(0, s), base(1, s), 7, chrome, 7, 7, 13);
    b.tube(base(0, s), at(0, s, 0), 7, chrome, 7, 7, 13);
    b.tube(base(1, s), at(1, s, 0), 7, chrome, 7, 7, 13);
  }
  for (const u of [0, 0.33, 0.66, 1])
    b.tube(base(u, -1), base(u, 1), 4, chrome, 4, 6, 13);
  for (const u of [0, 1])
    for (const s of [-1, 1]) {
      const [x, , z] = base(u, s);
      b.tube([x, 120, z], [x, 78, z], 8, 0x3a3a3a, 8, 7, 13);
      b.ell(x, 58, z, 58, 58, 16, 0x262422, 0, 14, 14);
    }
}
export function mannyProps(parent) {
  const b = new Brush();
  // Flattened boxes on the ground under him.
  panel(
    b,
    10,
    8,
    (u, v) => {
      const x = -720 + 1060 * u + 18 * sin(v * 11),
        z = -220 + 640 * v + 14 * sin(u * 9);
      return [
        x,
        5 + 4 * sin(u * 5 + v * 3),
        z,
        0.88 + 0.12 * (0.5 + 0.5 * sin(x * 0.35)),
      ];
    },
    0x8c6b46,
    0,
  );
  panel(
    b,
    8,
    6,
    (u, v) => {
      const a = -0.35;
      const lx = -300 + 560 * u,
        lz = -260 + 480 * v;
      return [
        -1050 + lx * cos(a) + lz * sin(a),
        9 + 3 * sin(u * 7),
        420 - lx * sin(a) + lz * cos(a),
        0.85,
      ];
    },
    0x7c5e3c,
    0,
  );
  // Black bags stuffed with everything, the bedroll on top.
  sack(b, -560, 0, -20, 250, 360, 215, 0x1b1b1d, 22, 11);
  sack(b, -430, 0, 205, 130, 200, 115, 0xd8d3c6, 22, 23);
  roll(b, [-575, 450, -230], [-560, 455, 225], 118, 0x34465a, [0.25, 0.75]);
  sack(b, 455, 0, 30, 135, 220, 120, 0xcfc9bb, 22, 31);
  // Litter round his feet: a crushed can, a cup on its side, a bottle,
  // a sheet of newspaper and the ends of cigarettes.
  b.tube([-640, 26, 560], [-560, 30, 610], 25, 0x8f8a80, 18, 10, 13);
  b.ell(-602, 28, 585, 30, 14, 34, 0x6b2622, 0.4, 10, 13);
  b.tube([-300, 40, 600], [-230, 44, 520], 40, 0xe7e1d2, 30, 12, 22);
  b.tube([-760, 32, 430], [-610, 30, 380], 30, 0x58653f, 30, 12, 22);
  b.tube([-610, 30, 380], [-570, 30, 366], 14, 0x58653f, 11, 10, 22);
  panel(
    b,
    8,
    6,
    (u, v) => [
      -520 + 300 * u + 10 * sin(v * 9),
      8 + 18 * abs(sin(u * 7 + v * 5)) * sin(PI * u),
      470 + 210 * v + 12 * sin(u * 8),
    ],
    0xbdb5a3,
    0,
  );
  for (let k = 0; k < 9; k++) {
    const x = -380 + 70 * sin(k * 2.3) + k * 35,
      z = 520 + 80 * cos(k * 1.7);
    b.tube(
      [x, 5, z],
      [x + 30 * cos(k), 5, z + 30 * sin(k)],
      4,
      k % 3 ? 0xd9c9a0 : 0xa36b3a,
      4,
      6,
      0,
    );
  }
  // Cart, parked across in front of the left-hand barrier.
  const c = new Brush();
  cart(c);
  sack(c, -150, 560, 0, 240, 430, 230, 0x1c1c1e, 22, 41, false);
  sack(c, 170, 560, 40, 210, 380, 200, 0x24405e, 22, 43, false);
  roll(c, [-330, 1010, -170], [190, 1050, 160], 105, 0x6e5b44, [0.3, 0.7]);
  sack(c, 260, 900, -120, 140, 200, 140, 0x3b3833, 3, 47, false);
  // A broken umbrella stuck in among the bags.
  c.tube([-60, 700, 160], [-160, 1330, 230], 7, 0x2a2826, 7, 7, 13);
  c.tube([-160, 1330, 230], [-150, 1380, 260], 7, 0x2a2826, 6, 7, 13);
  c.loft(
    [
      [700, 4, 4, -70, 166],
      [760, 46, 30, -80, 172],
      [980, 62, 40, -115, 195],
      [1060, 20, 16, -128, 202],
    ],
    0x22252b,
    3,
    9,
    4,
  );
  // Cans and bottles on the cart's bottom rack.
  for (let k = 0; k < 4; k++) {
    const x = -240 + k * 130;
    c.tube(
      [x, 132, 60 * cos(k * 2)],
      [x + 30 * sin(k), 132 + 115, 60 * cos(k * 2) + 20],
      32,
      [0x6c6a63, 0x4a3b2c, 0x5c2620, 0x2e4a33][k],
      32,
      12,
      13,
    );
  }
  const root = new T.Group();
  root.rotation.y = PI;
  root.scale.setScalar(1 / 1759);
  parent.add(root);
  b.mesh(root, mat);
  const cm = c.mesh(root, mat, -1050, 0, 400);
  cm.rotation.y = -0.22;
}
// The cardboard sign in his scrawl, and the solids that block the gap.
// Called inside the sidewalk group at his crate (sidewalk.js).
export function mannyCamp() {
  canvas("mannyNote", 448, 330, (c, w, h) => {
    c.fillStyle = "#9a7349";
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 9) {
      c.fillStyle = x % 18 ? "rgba(60,40,20,.10)" : "rgba(255,230,190,.07)";
      c.fillRect(x, 0, 4, h);
    }
    c.fillStyle = "rgba(40,25,10,.35)";
    for (let k = 0; k < 9; k++) {
      c.beginPath();
      c.ellipse(
        40 + ((k * 97) % 380),
        30 + ((k * 61) % 270),
        30 + k * 4,
        16 + k * 2,
        k,
        0,
        2 * PI,
      );
      c.fill();
    }
    // Torn edges.
    c.fillStyle = "#2a2622";
    c.beginPath();
    c.moveTo(0, 0);
    for (let x = 0; x <= w; x += 16)
      c.lineTo(x, 6 + 10 * Math.abs(sin(x * 0.31)) + (x > 300 ? 18 : 0));
    c.lineTo(w, 0);
    c.fill();
    c.beginPath();
    c.moveTo(w, h);
    for (let x = w; x >= 0; x -= 14)
      c.lineTo(x, h - 5 - 9 * Math.abs(cos(x * 0.27)));
    c.lineTo(0, h);
    c.fill();
    c.fillStyle = "#1b1714";
    c.textAlign = "center";
    c.save();
    c.rotate(-0.04);
    c.font = hand("manny", 36);
    c.fillText("ROOM WANTED", w / 2 - 10, 62);
    c.lineWidth = 5;
    c.strokeStyle = "#1b1714";
    c.beginPath();
    c.moveTo(70, 52);
    c.lineTo(352, 44);
    c.moveTo(80, 40);
    c.lineTo(340, 58);
    c.stroke();
    c.font = hand("manny", 48);
    c.fillText("HOMELESS", w / 2, 128);
    c.font = hand("manny", 34);
    c.fillText("ANY THING HELPS", w / 2 + 6, 180);
    c.fillText("DONT TOUCH MY STUF", w / 2 - 4, 228);
    c.font = hand("manny", 28);
    c.fillText("CHESS  $1  YOU LOSE", w / 2 + 10, 280);
    c.restore();
  });
  // Propped against the white bag beside the crate, facing the street.
  box(0.42, 0.205, 0.255, 0.47, 0.35, 0.012, 0x6b5036, "white", -0.06, -0.3);
  plane(
    0.42,
    0.205,
    0.262,
    0.462,
    0.342,
    0xfff7ee,
    "mannyNote",
    -0.06,
    -0.3,
    0,
    "sign",
  );
  solid(0.42, 0.2, 0.24, 0.47, 0.4, 0.1);
  // Bags and bedroll, and the cart, are as solid as the barriers.
  solid(-0.56, 0.33, 0.02, 0.52, 0.66, 0.5);
  solid(-0.44, 0.11, 0.21, 0.28, 0.22, 0.24);
  solid(0.455, 0.12, 0.03, 0.28, 0.24, 0.26);
  solid(-1.05, 0.55, 0.4, 0.98, 1.1, 0.66);
}

export function spawnManny() {
  const [x, z] = manny;
  mat = mannyMaterial();
  const target = new T.Group();
  target.name = "Manny Ortiz";
  scene.add(target);
  target.position.set(x, 0, z);
  target.scale.setScalar(1.759);
  const body = joint(target, 0, 0, 0);
  body.scale.setScalar(1 / 1750);
  body.rotation.y = PI;
  const leg = buildLegs(body),
    spine = joint(body, 0, 900, 0),
    torso = joint(spine, 0, -900, 0);
  const w = buildTorso(torso);
  const head = joint(torso, 0, 1643, 19);
  buildHead(head);
  const arms = buildArms(torso, w);
  shadow(body, 0, 120, 1250, 900);
  for (const side of leg) {
    shadow(body, side.s * 140, 430, 300, 470);
    side.shade = body.children.at(-1);
  }
  mannyProps(target);
  const r = {
    id: 7,
    target,
    body,
    leg,
    spine,
    torso,
    head,
    arms,
    start: 0,
    offset: 0,
    last: 0,
    // behaviour
    lurch: 0,
    anger: 0,
    turn: 0,
    gaze: 0,
    yelling: false,
    near: false,
    nextYell: 0,
    nextMutter: 0,
    settle: -1,
    lastLine: "",
  };
  neighbors.push(r);
  animateManny(r, 0);
}

// --------------------------------------------------------------------------
// Behaviour. Distances are on the ground, from the eye to his crate.
// --------------------------------------------------------------------------
const YELL_IN = 1.9, // he goes off when you come this close
  YELL_OUT = 2.6, // and settles once you are back past this
  MUTTER = 7; // his muttering carries this far
const MUTTERS = [
  "Manny, to nobody: “…they moved the tables. Moved the tables and didn’t tell nobody…”",
  "Manny, rocking: “…White to move. Mate in one. Mate in one and nobody sees it…”",
  "Manny mutters: “…I know what you did with the radio. I know. I wrote it down…”",
  "Manny, counting on his fingers: “…eleven, twelve, thirteen… no. No. Start again. One…”",
  "Manny, low: “…don’t look at the cameras. They count the looks. They count ’em…”",
  "Manny, to the barrier: “…Pier 46. Pier 46. They poured concrete over the good tables…”",
  "Manny mutters: “…I had a room. I had a key on a string. Where’s the string…”",
  "Manny, sharp, over his shoulder: “Not you. Not YOU. I’m talking to HIM.”",
  "Manny: “…coffee’s cold. Everything’s cold. October’s a liar…”",
  "Manny, rocking: “…knight goes in an L, everybody knows that, the knight goes in an L…”",
  "Manny hisses at the air: “Shut up. Shut up, I heard you the first time.”",
  "Manny: “…Sal knows. Sal took two tries. Two tries, Sal…”",
];
const YELLS = [
  "“GET BACK! BACK UP! THIS IS MY SPOT!”",
  "“DON’T YOU TOUCH MY STUFF!”",
  "“I SEE YOU! I SEE YOU! GET AWAY FROM ME!”",
  "“WHAT? WHAT DO YOU WANT? GO ON, GET!”",
  "“NOBODY GETS THROUGH! NOBODY! YOU HEAR ME?”",
  "“BACK OFF! I’M NOT TELLING YOU AGAIN!”",
  "“YOU WITH THEM? YOU WITH THEM?! GET OUT OF HERE!”",
  "“STOP LOOKING AT ME! STOP IT!”",
];
const SETTLES = [
  "Manny sinks back onto his crate: “…yeah. Yeah. Keep walking. Keep walking…”",
  "Manny, still glaring: “…that’s right. That’s right…”",
  "Manny, rocking again: “…they always come back. They always come back…”",
];
let noteTimer = 0;
// The game's note, the same element its notices use.
function say(text, ms) {
  const note =
    typeof document !== "undefined" && document.getElementById("note");
  if (!note) return;
  note.classList.remove("sighting");
  note.textContent = text;
  note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    if (note.textContent === text) note.hidden = true;
  }, ms);
}
let rand = variation(4417);
function pickLine(r, list) {
  let text = list[Math.floor(rand() * list.length)];
  if (text === r.lastLine) text = list[(list.indexOf(text) + 1) % list.length];
  r.lastLine = text;
  return text;
}
let calmUntil = -1;
// Chess is the one thing that quiets him: a move on his board buys a
// little while without shouting.
export function mannyCalm() {
  calmUntil = performance.now() + 20000;
}
const inverse = new T.Quaternion();
// A point in the body's frame, as the torso sees it (for the arm reach).
function toTorso(r, v) {
  v.sub(r.spine.position).applyQuaternion(
    inverse.copy(r.spine.quaternion).invert(),
  );
  v.y += 900;
  return v;
}
function legsAt(r, hip, hz, spread, footZ) {
  for (const side of r.leg) {
    const { s, thigh, knee, foot } = side;
    thigh.position.set(s * 92, hip, hz);
    foot.position.set(s * spread, 86, footZ + (s > 0 ? 25 : -10));
    foot.rotation.set(0, s * 0.32, 0);
    reach(thigh, knee, foot.position, V(0.32 * s, 0.1, 1), 412, 408);
    side.shade.position.z = foot.position.z + 41;
    side.shade.position.x = foot.position.x;
  }
}
export function animateManny(r, t) {
  const dt = clamp(t - r.last, 0, 0.1);
  r.last = t;
  const p = eye.position,
    me = r.target.position;
  const dx = p.x - me.x,
    dz = p.z - me.z,
    d = hypot(dx, dz);
  if (d > 45 && dt > 0) {
    jaw.value = 0;
    return;
  }
  const big = p.y > 0.7; // someone his own size, not a mouse
  const calm = performance.now() < calmUntil;
  // ---- state ------------------------------------------------------------
  if (!r.yelling && big && !calm && d < YELL_IN) {
    r.yelling = true;
    say(pickLine(r, YELLS), 3000);
    r.nextYell = t + 3.4;
  } else if (r.yelling && (d > YELL_OUT || !big || calm)) {
    r.yelling = false;
    r.settle = t + 1.6;
    r.nextMutter = t + 7;
  } else if (r.yelling && t >= r.nextYell) {
    say(pickLine(r, YELLS), 3000);
    r.nextYell = t + 3.2 + rand() * 1.2;
  }
  if (r.settle > 0 && t >= r.settle) {
    r.settle = -1;
    if (d < MUTTER) say(pickLine(r, SETTLES), 3800);
  }
  const near = d < MUTTER;
  if (near && !r.near) r.nextMutter = max(r.nextMutter, t + 1.2);
  r.near = near;
  if (near && !r.yelling && r.settle < 0 && t >= r.nextMutter) {
    say(pickLine(r, MUTTERS), 5200);
    r.nextMutter = t + 8 + rand() * 6;
  }
  // ---- smoothing --------------------------------------------------------
  const goal = r.yelling ? 1 : 0;
  r.lurch += (goal - r.lurch) * (1 - exp(-dt * (goal > r.lurch ? 7 : 1.6)));
  const wary = r.yelling
    ? 1
    : near
      ? 0.35 + 0.4 * (1 - ease(d, 2.6, MUTTER))
      : 0;
  r.anger += (wary - r.anger) * (1 - exp(-dt * 3));
  const L = r.lurch,
    A = r.anger;
  // Bearing of the player in his own frame (he faces south, yaw pi).
  const bearing = Math.atan2(sin(atan2(dx, dz) - PI), cos(atan2(dx, dz) - PI));
  r.turn += (clamp(bearing, -0.75, 0.75) * L - r.turn) * (1 - exp(-dt * 4));
  r.body.rotation.y = PI + r.turn;
  const rel = bearing - r.turn;
  // ---- talking to himself -----------------------------------------------
  // Phrases come in bursts; the jaw works through each one.
  const phrase = (t * 0.137 + 0.31) % 1;
  const speaking = ease(phrase, 0.02, 0.06) * (1 - ease(phrase, 0.58, 0.64));
  const syllables = abs(sin(t * 10.7)) * (0.55 + 0.45 * abs(sin(t * 3.3 + 1)));
  const mutter = speaking * syllables;
  const shout = 0.62 + 0.3 * abs(sin(t * 7.9)) + 0.08 * sin(t * 23);
  jaw.value = (1 - L) * mutter * (0.32 + 0.25 * A) + L * shout;
  // Paranoid glances over the shoulder, sides alternating.
  const cycle = (t + 2.1) % 6.9;
  const glanceSide = Math.floor((t + 2.1) / 6.9) % 2 ? 1 : -1;
  const snap = bell(cycle - 3.2, 0.38) * (1 - A);
  const rock = sin(t * PI * 1.05);
  const shake = sin(t * 13.3) * 0.5 + sin(t * 19.1) * 0.5;
  // ---- pose -------------------------------------------------------------
  const hip = 528 + 205 * L + 6 * rock * (1 - L);
  const hz = 150 * L;
  r.spine.position.set(0, hip, hz + 18 * rock * (1 - L));
  r.spine.rotation.set(
    0.33 +
      0.085 * rock * (1 - L) +
      0.06 * mutter * (1 - L) +
      0.16 * L +
      0.025 * shake * L,
    0.1 * sin(t * 0.41) * (1 - L) + 0.18 * snap * glanceSide + rel * 0.25 * A,
    0.04 * sin(t * 0.53) * (1 - L) + 0.02 * shake * L,
  );
  // Head: down and turning while he mutters, on you when he is wary.
  const headWorld = r.head.getWorldPosition(V(0, 0, 0));
  const up = -atan2(p.y - headWorld.y, max(0.3, d));
  const drift =
    0.36 * sin(t * 0.53) + 0.2 * sin(t * 1.37 + 1) + 0.9 * snap * glanceSide;
  const lookYaw = clamp(rel - 0.25 * rel * A, -0.95, 0.95);
  const look = clamp(A * 1.1, 0, 1);
  r.gaze += (lookYaw * look + drift * (1 - look) - r.gaze) * (1 - exp(-dt * 6));
  r.head.rotation.set(
    (0.3 - 0.13 * mutter + 0.08 * sin(t * 0.9)) * (1 - look) +
      (up - 0.2 - 0.18 * L) * look +
      0.03 * shake * L,
    r.gaze,
    0.07 * sin(t * 0.47) * (1 - L) -
      0.12 * snap * glanceSide +
      0.05 * shake * L,
  );
  rage.value = L;
  hang.value.set(-0.6 * r.head.rotation.y, -0.8 * r.head.rotation.x);
  // Legs: knees apart, feet planted in front of the crate.
  legsAt(r, hip, hz, 168, 430);
  // Arms. Right hand (s -1) talks; left hand (s 1) rubs at the knee.
  // When he yells the right arm is thrown out at you, the left braces.
  const jab = bell(((t + 4.4) % 9.3) - 1, 0.4) * (1 - L);
  for (const arm of r.arms) {
    const s = arm.sign;
    let wrist, pole;
    if (s < 0) {
      const talk = V(
        -215 + 40 * sin(t * 1.9) + 30 * mutter,
        690 + 60 * mutter * sin(t * 5.3) + 260 * jab,
        330 + 60 * sin(t * 0.8) + 160 * jab,
      );
      // Thrown straight out at you from the shoulder, a little above it.
      const thrown = toTorso(
        r,
        V(
          -190 + 420 * sin(rel * 0.8),
          1290 + 45 * sin(t * 8.7),
          880 + 30 * shake,
        ),
      );
      wrist = toTorso(r, talk).lerp(thrown, L);
      pole = V(-0.8, -0.6, -0.4 + 0.6 * L);
    } else {
      const rub = V(
        150 + 10 * sin(t * 2.4),
        640 + 12 * sin(t * 4.8),
        300 + 45 * sin(t * 2.4),
      );
      wrist = toTorso(r, rub.lerp(V(215, 740 + 20 * shake, 420), L));
      pole = V(0.9, -0.5, -0.5);
    }
    reach(arm.shoulder, arm.elbow, wrist, pole, 298, 265);
  }
}
