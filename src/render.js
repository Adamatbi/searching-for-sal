import { pen } from './handwriting.js';
import {shelve,trimDistant,readNearby} from './prints.js';
import { roadOpenings, passageFragment } from './transit-light.js';
import { express, grates } from './survey.js';
import { rememberSurface, atAnkle } from './ground-life.js';
import { looseSoil } from './dig.js';
import { distanceGroups, reflectedDetail, eyeDetail, allDetail } from './visibility.js';
import { lampPower, switchLight } from './moment.js';
import { outsideCar, autoGlass, enamel, slick } from './clearcoat.js';
import { paintFunctions, roadPaint } from './asphalt.js';
import { lens } from './lens.js';
import { closeSurface, stock, surfaces, leavesOfPaper } from './relief.js';
import { registerContact } from './contact.js';
import { roofing } from './bitumen.js';
import { sunBearing, hourLight } from './weather.js';
import { cityLight, farPosition } from './horizon.js';
import { bondScale } from './masonry.js';
import { windowLight, windowMotes, closeAir, sunlightThroughGlass } from './daylight.js';
import { reflectedViews } from './mirrors.js';
import { stops, slot, end, relayLight } from './conduit.js';
import { cellarLight } from './below-light.js';
import { fixture, lampTable, interiorLight, adapt } from './illumination.js';
import { floors, roof, address, headhouses, headroom } from './geography.js';
import { cameraPass, skinFirst } from './photography.js';
import * as T from 'three';
export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI;
let seed = 355;
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return a + (seed / 4294967296) * (b - a);
}
export const pick = (a) => a[Math.floor(rand(0, a.length))];
export const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(66, 1, 0.02, 460);
export const renderer = new T.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  canvas: document.querySelector('#view'),
});
export const textures = {},
  image = {};
// Retain small drawing instructions, not a second full-resolution copy
// of every poster, rug and sign. Live screens keep their drawing surface.
const redraw = new Map();
export function canvas(name, w, h, paint, repeat = false, pixels, live = false, ink = false) {
  const c = document.createElement('canvas');
  // Keep each drawing in its own design coordinates. Limit the *area*
  // so wide lettering stays crisp without allocating a poster-sized map.
  const mask = /^(ao[0-9]|detailAO)/.test(name);
  const exact = mask || ['grain', 'shellStripe', 'menu'].includes(name);
  let scale = exact
    ? 1
    : Math.min(
        1,
        Math.sqrt(
          (pixels ??
            (name.startsWith('floor-')
              ? 310000
              : name.startsWith('binding')
                ? 17500
                : name.startsWith('edition')
                  ? 29500
                  : name.startsWith('note-')
                    ? 22900
                    : w / h > 4
                      ? 54000
                      : 37000)) /
            (w * h),
        ),
      );
  const initialSeed = seed;
  // The smallest print in the drawing, as texels to a character. Print
  // under about seven texels cannot be read however close you stand.
  let finest = Infinity;
  function draw(measure) {
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    // pen(): a hand() or typed() font is written, not set (handwriting.js).
    const ctx = pen(c.getContext('2d', { willReadFrequently: mask }));
    ctx.scale(c.width / w, c.height / h);
    if (measure)
      for (const key of ['fillText', 'strokeText']) {
        const original = ctx[key];
        ctx[key] = function (text, x, y, max) {
          const str = String(text);
          if (str.trim().length > 2) {
            const m = this.getTransform();
            const wide = Math.min(this.measureText(str).width, max ?? Infinity) * Math.hypot(m.a, m.b);
            finest = Math.min(finest, wide / str.length);
          }
          return original.apply(this, arguments);
        };
      }
    paint(ctx, w, h);
    return ctx;
  }
  let ctx = draw(!exact);
  // Give small print the texels it needs. Lettering is one byte a texel,
  // so it can afford far more than a colour drawing. A colour drawing
  // grows only while it stays small: the big sheets of spines and record
  // jackets would cost tens of megabytes each.
  const [goal, most, room] = ink ? [12, 3.5, 1.3e6] : name.startsWith('note-') ? [12, 2.6, 1.5e5] : [8, 1.6, 9e4];
  const grow = Math.min(
    most,
    goal / finest,
    Math.sqrt(room / (c.width * c.height)),
    2048 / Math.max(c.width, c.height),
  );
  if (grow > 1.08) {
    scale *= grow;
    seed = initialSeed;
    ctx = draw(false);
  }
  if (mask) {
    // AO has no chroma. Release the RGBA scratch canvas and upload just R8.
    const bytes = new Uint8Array(w * h);
    for (let y = 0; y < h; y += 128) {
      const strip = ctx.getImageData(0, y, w, Math.min(h - y, 128)).data;
      for (let i = 0; i < strip.length; i += 4) bytes[w * y + (i >> 2)] = strip[i];
    }
    c.width = c.height = 1;
    const m = new T.DataTexture(bytes, w, h, T.RedFormat);
    m.flipY = true;
    m.minFilter = m.magFilter = T.LinearFilter;
    m.needsUpdate = true;
    return (textures[name] = m);
  }
  const t = texture(name, c, repeat);
  t.userData.size = [c.width, c.height];
  t.userData.print = finest < Infinity ? +(finest * Math.max(1, grow)).toFixed(1) : 0;
  if (!live) {
    redraw.set(name, () => {
      seed = initialSeed;
      draw(false);
      t.needsUpdate = true;
    });
    t.onUpdate = () => {
      c.width = c.height = 1;
    };
  }
  return t;
}
// Store coverage, including antialiasing, as one byte per texel.
// Two RGB inks in the material give each sign its own colours.
export function lettering(name, w, h, paper, print, paint, pixels) {
  const t = canvas(
    name,
    w,
    h,
    (c, w, h) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = '#fff';
      paint(c, w, h);
    },
    false,
    pixels,
    false,
    true,
  );
  const rgba = (color) => {
    if (color == null) return new T.Vector4(0, 0, 0, 0);
    const v = new T.Color(color).convertLinearToSRGB();
    return new T.Vector4(v.r, v.g, v.b, 1);
  };
  t.format = T.RedFormat;
  t.unpackAlignment = 1;
  t.userData.ink = [rgba(paper), rgba(print)];
  return t;
}
function texture(name, img, repeat = false) {
  let t = new T.Texture(img);
  t.name = name;
  t.needsUpdate = true;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  textures[name] = t;
  return t;
}
export async function preload() {
  await Promise.all(
    Object.entries(window.art).map(async ([id, src]) => {
      let img = (image[id] = new Image());
      img.src = src;
      await img.decode();
      texture(id, img, ['brick', 'stone', 'road', 'wood'].includes(id));
    }),
  );
  canvas('white', 2, 2, (c) => {
    c.fillStyle = 'white';
    c.fillRect(0, 0, 2, 2);
  });
  textures.limewash = textures.white;
  // Periodic multi-octave noise with separate fine gravel and stain channels.
  canvas(
    'grain',
    512,
    512,
    (c, n) => {
      const buf = c.createImageData(n, n),
        d = buf.data;
      const octaves = [4, 8, 16, 32, 64, 128, 256].map((f) => {
        const v = Float32Array.from({ length: f * f }, () => rand(-1, 1));
        return (x, y) => {
          x *= f / n;
          y *= f / n;
          const i = x | 0,
            j = y | 0;
          let u = x - i,
            w = y - j;
          u = u * u * (3 - 2 * u);
          w = w * w * (3 - 2 * w);
          const row = (k) => v[k * f + i] * (1 - u) + v[k * f + ((i + 1) % f)] * u;
          return row(j) * (1 - w) + row((j + 1) % f) * w;
        };
      });
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          let q = (i + j * n) * 4,
            total = 0;
          for (let k = 0; k < 7; k++) total += octaves[k](i, j) * Math.pow(0.65, k);
          d[q] = 128 + total * 68;
          d[q + 1] = rand(0, 255);
          d[q + 2] = 128 + octaves[4](i, j) * 100;
          d[q + 3] = 255;
        }
      c.putImageData(buf, 0, 0);
    },
    true,
  );
}

const batches = new Map(),
  sections = [];
let current = null;
// Batch opaque geometry by room, so whole rooms can be dropped outside the
// field of view without turning individual pieces of furniture into draw calls.
export function section(i, left, level, build) {
  const previous = current;
  const x = left ? -4 : 15.35,
    z = 2 - i * 10;
  const service =
    level === 'train' ||
    level === 'local' ||
    level === 'below' ||
    level === 'post' ||
    level === 'stairs' ||
    level === 'yard' ||
    level === 'deck';
  const layer = level === 'home' ? 1 : level === 'shop' ? 0 : level;
  current = {
    index: sections.length,
    sill: service || !layer ? null : floors[layer],
    meshes: [],
    x,
    z,
    level,
    // The stairwell and landings connect every story. They can be seen
    // through the shop's back passage even with no upper windows in view.
    front: new T.Box3(
      V(x - 0.2, service ? -0.12 : floors[layer] - 0.12, z - 5),
      V(x + 0.2, service ? roof + 3 : (floors[layer + 1] ?? roof), z + 5),
    ),
  };
  sections.push(current);
  build();
  current = previous;
}
export const shapes = {
  box: new T.BoxGeometry(),
  plane: new T.PlaneGeometry(),
  ball: new T.SphereGeometry(0.5, 12, 8),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 7),
  cap: new T.CylinderGeometry(0.32, 0.5, 1, 20),
};
// A moving subassembly retains its original local frame. Update only the
// matrices of moving parts, even when several mechanisms share a mesh.
const mechanisms = [];
let motion;
export function animateParts(x, y, z, pose, build, radius = 22) {
  const pivot = frame.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
  const prior = motion;
  motion = {
    train: current?.level === 'train',
    pivot,
    inverse: pivot.clone().invert(),
    parts: [],
    pose,
    radius,
    origin: point(x, y, z),
  };
  mechanisms.push(motion);
  const made = motion;
  build();
  motion = prior;
  return made;
}
const change = new T.Matrix4(),
  transform = new T.Matrix4();
// A mechanism worked by hand rests between uses. Its pose returns true once
// it has settled, and whoever works it next clears 'asleep'.
function windClocks(time) {
  for (const m of mechanisms) {
    if (m.asleep) continue;
    const { train, pivot, inverse, parts, pose, origin, radius } = m;
    if (train && (eye.position.y > -0.25 || Math.abs(origin.z + express(time) - eye.position.z) > 24))
      continue;
    if (origin.distanceToSquared(eye.position) > radius * radius) continue;
    const settled = pose(change.identity(), time);
    change.premultiply(pivot).multiply(inverse);
    for (const [mesh, i, base] of parts) {
      mesh.setMatrixAt(i, transform.multiplyMatrices(change, base));
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (settled === true) m.asleep = true;
  }
}
// Pieces that change after the block is built keep a handle. A static
// piece moves about inside its mesh as the distance groups are sorted, so
// the handle is told its new index every time (see visibility.js).
let held = null;
const handles = [];
export function capture(build) {
  const prior = held,
    list = (held = []);
  build();
  held = prior;
  return list;
}
export function tintPart(part, gain) {
  const { mesh, i, rgb } = part;
  if (!mesh) return;
  mesh.instanceColor.setXYZ(i, rgb[0] * gain, rgb[1] * gain, rgb[2] * gain);
  mesh.instanceColor.needsUpdate = true;
}
const corner = V(),
  partMatrix = new T.Matrix4();
// The box around some pieces as they stand now, moved parts included.
export function boundsOf(parts, box = new T.Box3()) {
  box.makeEmpty();
  for (const { mesh, i } of parts) {
    if (!mesh) continue;
    mesh.getMatrixAt(i, partMatrix);
    const g = mesh.userData.source ?? mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    for (let k = 0; k < 8; k++)
      box.expandByPoint(
        corner.set(k & 1 ? max.x : min.x, k & 2 ? max.y : min.y, k & 4 ? max.z : min.z).applyMatrix4(partMatrix),
      );
  }
  return box;
}
const frame = new T.Matrix4(),
  q = new T.Quaternion(),
  euler = new T.Euler();
const placement = new T.Matrix4(),
  size = V(),
  center = V(),
  local = new T.Matrix4(),
  tint = new T.Color();
function matrix(x, y, z, rx, ry, rz, w = 1, h = 1, d = 1) {
  return placement.compose(
    center.set(x, y, z),
    q.setFromEuler(euler.set(rx, ry, rz, 'YXZ')),
    size.set(w, h, d),
  );
}
export function group(x, y, z, yaw, fn, scale = 1, pitch = 0, roll = 0) {
  const prior = frame.clone();
  frame.multiply(matrix(x, y, z, pitch, yaw, roll, scale, scale, scale));
  fn();
  frame.copy(prior);
}
export const point = (x, y, z) => V(x, y, z).applyMatrix4(frame);
export const solids = [];
const contacts = [];
export function contact(x, z, w, d) {
  const v = point(x, 0, z);
  const e = point(x + w, 0, z + d).sub(v);
  contacts.push([v.x, v.z, Math.abs(e.x), Math.abs(e.z)]);
}
export function solid(x, y, z, w, h, d) {
  const b = new T.Box3(V(x - w / 2, y - h / 2, z - d / 2), V(x + w / 2, y + h / 2, z + d / 2)).applyMatrix4(
    frame,
  );
  solids.push(b);
  return b;
}
export function add(kind, x, y, z, w, h, d, col, map = 'white', rx = 0, ry = 0, rz = 0, mode = 'lit') {
  const m = local.multiplyMatrices(frame, matrix(x, y, z, rx, ry, rz, w, h, d));
  // Cap wall heads and door lintels inside the slab above. A flush head otherwise
  // competes with the parquet for exactly the same depth on the GPU.
  const e = m.elements;
  const lamp = mode === 'glow' ? fixture(e) : null;
  if (kind === 'clod' || (kind === 'ball' && mode === 'dew')) looseSoil(e, mode === 'dew');
  if (
    kind === 'box' &&
    e[5] > 0.5 &&
    Math.abs(e[1]) + Math.abs(e[9]) < 1e-5 &&
    floors.some((y) => Math.abs(e[13] + e[5] * 0.5 - y) < 0.002)
  ) {
    e[5] -= 0.024;
    e[13] -= 0.012;
  }
  if (
    (kind === 'plane' || kind === 'box') &&
    Math.abs(e[13]) < 0.06 &&
    Math.abs(e[0]) + Math.abs(e[2]) > 7.8 &&
    (e[12] < -7 || e[12] > 19) &&
    (map === 'wood' || map.startsWith('floor-'))
  )
    mode = 'slab';
  if (!motion && current?.level !== 'stairs') registerContact(kind, mode, e);
  if (!motion) rememberSurface(kind, map, mode, e);
  const id = [kind, map, mode, current?.index, motion ? 1 : 0].join(':');
  // Pack static transforms immediately. Retaining a Matrix4, Color and
  // three arrays per prop until the last room is built doubles peak memory.
  let batch = batches.get(id);
  if (!batch) {
    batch = { kind, map, mode, count: 0, pages: [], drivers: motion ? [] : null, room: current };
    batches.set(id, batch);
  }
  const slot = batch.count++ % 32;
  if (!slot) batch.pages.push(new Float32Array(32 * 19));
  const page = batch.pages.at(-1);
  m.toArray(page, slot * 19);
  tint
    .set(col)
    .convertLinearToSRGB()
    .toArray(page, slot * 19 + 16);
  if (motion) batch.drivers.push(motion);
  if (lamp || held) {
    const part = { id, n: batch.count - 1 };
    handles.push(part);
    lamp?.glows.push(part);
    held?.push(part);
  }
}
export const box = (x, y, z, w, h, d, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('box', x, y, z, w, h, d, c, map, rx, ry, rz, mode);
export function wall(x, y, z, w, h, d, c, map) {
  if ((!map || map === 'white') && (h > 1.94 || (w > 2.33 && d > 2.33))) map = 'limewash';
  box(x, y, z, w, h, d, c, map);
  solid(x, y, z, w, h, d);
}
export const pole = (x, y, z, r, h, c, map, mode) =>
  add('pole', x, y, z, r * 2, h, r * 2, c, map, 0, 0, 0, mode);
export const ball = (x, y, z, w, h, d, c, map, mode) => add('ball', x, y, z, w, h, d, c, map, 0, 0, 0, mode);
export const plane = (x, y, z, w, h, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('plane', x, y, z, w, h, 1, c, map, rx, ry, rz, mode);
export function line(x, y, z, X, Y, Z, r, col, kind = 'pole', map = 'white', mode) {
  const v = V(X - x, Y - y, Z - z),
    len = v.length();
  const a = new T.Euler().setFromQuaternion(q.setFromUnitVectors(V(0, 1, 0), v.normalize()), 'YXZ');
  add(kind, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, 2 * r, len, 2 * r, col, map, a.x, a.y, a.z, mode);
}
export function ring(x, y, z, r, t, c, rx = 0, ry = 0, mode) {
  const id = 'ring' + (t / r).toFixed(3);
  shapes[id] ??= new T.TorusGeometry(1, t / r, 6, 32);
  add(id, x, y, z, r, r, r, c, 'white', rx, ry, 0, mode);
}
const shadowSize = 2560,
  shadow = new T.WebGLRenderTarget(shadowSize, shadowSize, { format: T.RedFormat });
shadow.depthTexture = new T.DepthTexture(shadowSize, shadowSize, T.UnsignedShortType);
export const sun = V(...sunBearing).normalize();
const sunEye = new T.OrthographicCamera(-32, 32, 18, -18, 1, 112);
sunEye.position
  .copy(sun)
  .multiplyScalar(58)
  .add(V(5.6, 10, -3));
sunEye.lookAt(5.6, 10, -3);
sunEye.updateMatrixWorld();
const mirrors = reflectedViews(renderer, eye, scene);
const daylight = windowLight(renderer, scene);
const motes = windowMotes(scene, daylight.sampler);
export const solarTime = { value: 0 };
const common = {
  lampPower,
  daylight: daylight.sampler,
  ...mirrors.uniforms,
  lamps: { value: null },
  exposure: { value: 1 },
  streetscape: { value: null },
  captured: { value: false },
  resolution: { value: new T.Vector2() },
  sun: { value: sun },
  sunMatrix: {
    value: new T.Matrix4().multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse),
  },
  shadowMapTex: { value: null },
  grain: { value: null },
  reliefMap: { value: surfaces(renderer) },
  aoTex: { value: null },
  upperAO: { value: null },
  thirdAO: { value: null },
  fourthAO: { value: null },
  rooftopAO: { value: null },
  detailAO: { value: null },
  headhouse: { value: Array.from({ length: 8 }, () => new T.Vector3()) },
  baking: { value: false },
  time: solarTime,
  skinFirst,
};
const air = closeAir(scene, daylight.sampler, common);
const vert = `
varying vec3 P,N,C;
varying vec2 U;
uniform float time,skinFirst;
void main(){
 mat4 m=modelMatrix;
 C=vec3(1.);
 #ifdef USE_INSTANCING
  m*=instanceMatrix;
  C=instanceColor;
 #endif
 P=(m*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(m)))*normal);
 U=uv;
 ${atAnkle}
 #ifdef LINEN
  float sway=1.-uv.y;
  float ripple=sin(time*1.833+P.x*.982+P.z*.956)+.35*sin(P.y*5.+time*4.+uv.x*2.);
  P+=normalize(m[2].xyz)*sway*(.067*ripple+.026*sin(uv.x*19.+time*1.24));
  P.y+=sway*.011*abs(ripple);
 #endif
 #ifdef SPRIG
   P.x+=.048*length(m[2].xyz)*sin(time*1.856+P.z*2.8+P.x*1.712)*uv.y*uv.y;
 #endif
 #ifdef LEAF
  P.x+=.045*sin(time*1.7+P.z*2.+P.x*.6)*uv.y;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 ${farPosition}
 // Two faces in one plane fight for every pixel, and the winner changes
 // as the eye moves. The face of a thin piece (a wall's skin, a kerb
 // stone, a board, a rug) is drawn a hair nearer than the end of a deep
 // one (a slab), so the same face always wins. The hair is a few parts in
 // a hundred thousand of the distance, in depth alone: nothing on the
 // screen moves.
 if(skinFirst>0.){
  vec3 a=abs(normal);
  float thick=a.x>.5?length(m[0].xyz):a.y>.5?length(m[1].xyz):length(m[2].xyz);
  float skin=clamp(.5-log2(max(thick,1.e-4))/16.,0.,1.);
  #ifdef USE_INSTANCING
   skin+=.08*fract(float(gl_InstanceID)*.61803+dot(C,vec3(3.1,5.3,7.7)));
  #endif
  gl_Position.z*=1.+6.e-5*skin;
 }
}`;
const frag = `
varying vec3 P,N,C;
varying vec2 U;
uniform vec3 sun;
uniform mat4 sunMatrix;
uniform sampler2D diffuseTex,shadowMapTex,grain,aoTex,upperAO,thirdAO,fourthAO,rooftopAO,detailAO;
uniform vec4 ink[2];
uniform vec3 headhouse[8];
uniform float tiling,time,exposure,stock;
${switchLight}
uniform sampler2D reliefMap;
uniform highp sampler2D lamps;
uniform bool baking;
uniform int pass;
uniform vec3 reflectionsOn;
uniform sampler2D wetImage,westImage,eastImage,silverImage;
uniform vec3 silverCenter;
uniform samplerCube streetscape;
uniform bool captured;
uniform vec2 resolution;
${hourLight}
${sunlightThroughGlass}
float shadowAt(vec3 p){
 vec3 uvw=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
 float edge=max(abs(uvw.x-.5),abs(uvw.y-.5));
 if(edge>.5)return 1.;
 float value=0.;
 float t=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
 vec2 disk=vec2(cos(t),sin(t));
 for(int i=0;i<12;i++){
  vec2 d=disk*sqrt(float(i)+.16)*.000259;
  disk=mat2(-.737,.675,-.675,-.737)*disk;
  value+=step(uvw.z-.00061,texture2D(shadowMapTex,uvw.xy+d).r);
 }
 return mix(value/12.,1.,smoothstep(.47,.5,edge));
}
${outsideCar}
${paintFunctions}
void main(){
 { ${cityLight} }
 #ifdef SCAR
   if(baking||pass!=0)discard;
   gl_FragColor=texture2D(diffuseTex,U);
   return;
 #endif
 #ifdef LIGHTGAP
   if(baking||pass!=0)discard;
   float lengthwise=abs(U.x-.5);
   float fall=abs(U.y-.5)*2.;
   float width=1.-smoothstep(.362,.498,lengthwise);
   float light=width*exp(-fall*3.76)*(1.-smoothstep(.78,1.,fall));
   float low=1.-smoothstep(.2,1.3,distance(P,cameraPosition));
   float facing=abs(normalize(P-cameraPosition).y);
   float weight=abs(N.y)>.58?.318-.283*low:.049*low;
   gl_FragColor=vec4(C*(.887+.116*facing),light*weight);
   return;
 #endif
 #if defined(GROUND)||defined(TAR)
 if(pass==1) discard;
 #endif
 ${roadOpenings}
 #ifdef SLAB
  float d=max(-4.-P.x,P.x-15.35);
  int k=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
  float holes[8]=float[8](${stops.join(',')});
  if(d>${slot} && d<${end} && abs(P.z-holes[k])<.026+.18*max(0.,7.293-d)+.187*max(0.,d-7.417))discard;
 #endif
 #if defined(SIGN)||defined(NEON)||defined(RELAY)
 if(!gl_FrontFacing)discard;
 #endif
 #if defined(CITY)||defined(LEDGE)||defined(VITRINE)||defined(FRONTAGE)||defined(WIRED)||defined(GLAZE)||defined(AUTO)||defined(ENGINEOIL)||defined(GEAROIL)
 if(baking)discard;
 #endif
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 vec2 xy=a.y>.72 ? P.xz : a.x>a.z? vec2(-P.z,P.y) : P.xy;
 #ifdef TESTSTRIP
  float stepNo=floor(C.b*255.+.5);
  vec2 crop=vec2((stepNo-1.+U.x)/6.,U.y);
  vec3 latent=texture2D(diffuseTex,(vec2(3.,2.)+.043+.91*crop)*.25).rgb;
  vec4 tex=vec4(clamp(latent*(1.35-stepNo*.11)+.38-.12*stepNo,.035,.97),1.);
 #elif defined(SILVERPRINT)
  if(!gl_FrontFacing)discard;
  float number=floor(C.b*255.+.5);
  vec2 sheet=vec2(mod(number,4.),3.-floor(number*.25));
  vec4 tex=texture2D(diffuseTex,(sheet+.039+.922*U)*.25);
  tex.rgb=vec3(1.,.936,.842)*tex.rgb;
 #elif defined(EDITION)
  if(!gl_FrontFacing)discard;
  float number=floor(C.b*255.+.5);
  vec2 sheet=vec2(mod(number,10.),9.-floor(number*.1));
  vec4 tex=texture2D(diffuseTex,(sheet+.013+.974*U)*.1);
 #else
  vec4 tex=texture2D(diffuseTex,tiling>0.?xy*tiling:U);
 #endif
 #ifdef INK
  float coverage=tex.r;
  // Read from close by, a letter is spread over more pixels than it has
  // texels, and plain filtering smears its edge. Steepen the edge so it
  // stays about a pixel wide. Flat tints have no edge and are left alone.
  vec2 texel=(tiling>0.?xy*tiling:U)*vec2(textureSize(diffuseTex,0));
  float zoom=1./max(max(length(dFdx(texel)),length(dFdy(texel))),1e-4);
  float edge=smoothstep(.06,.24,fwidth(coverage)*zoom);
  coverage=clamp((coverage-.5)*mix(1.,clamp(zoom,1.,6.),edge)+.5,0.,1.);
  tex=ink[0].a<.5 ? vec4(ink[1].rgb,coverage) : mix(ink[0],ink[1],coverage);
 #endif
 #ifdef CHALK
  // The chalk fractures at every mortar joint in the yard at 45.
  vec2 slab=fract(vec2((P.x-26.344)*11./7.01,(P.z-7.)*1.6));
  if(max(abs(slab.x-.5),abs(slab.y-.5))>.495)discard;
  float powder=texture2D(grain,P.xz*16.).g;
  if(tex.a+powder*.46<.689)discard;
  tex.rgb=(.378+powder*.85)*tex.rgb;
 #endif
 #ifdef POWDER
   if(baking||!gl_FrontFacing||tex.a<.018)discard;
 #else
   if(tex.a<.47)discard;
 #endif
 if(baking&&abs(P.z+3.)>21.91)discard;
 if(baking){gl_FragColor=vec4(1.);return;}
 vec3 delta=P-cameraPosition;float dist=length(delta);vec3 dir=delta/dist;
 float align=max(0.,dot(dir,sun));
 #if defined(EDITION)||defined(SILVERPRINT)||defined(TESTSTRIP)
   vec3 albedo=tex.rgb;
 #else
   vec3 albedo=tex.rgb*C;
 #endif
 vec3 col=albedo;
 vec3 g=texture2D(grain,xy*.33).rgb;
 float detail=texture2D(grain,xy*4.7).g-.5;
 vec3 pore=texture2D(grain,xy*17.).rgb;
 float fine=pore.g-.5;
 float macro=1.-smoothstep(.3,1.6,dist);
 ${slick}
 ${autoGlass}
 #ifdef CROSSWALK
  float phase=mod(time+(P.z<0.?9.:18.),49.);
  float code=phase<15.?0.:(phase<29.?29.-floor(phase):15.);
  vec2 uv=(vec2(mod(code,4.),3.-floor(code*.25))+.009+.982*U)*.25;
  vec3 lit=texture2D(diffuseTex,uv).rgb;
  float dotGrid=cos(U.x*98.)*cos(U.y*154.);
  gl_FragColor=vec4(lit*(1.086-.19*dotGrid),1.);
  return;
 #endif
 #ifdef DISPLAY
  // Emissive, polarised glass. At a shallow angle the block reappears
  // over the image, but pavement grain never reaches the phosphors.
  vec3 colour=tex.rgb*C;
  float fresnel=pow(1.-abs(dot(dir,n)),4.);
  vec2 scan=U*vec2(1030.,638.);
  float stripe=cos(scan.y*6.283185)*(1.-smoothstep(.093,.497,fwidth(scan.y)));
  colour*=.963+.037*stripe;
  colour+=vec3(.016,.024,.039);
  if(captured){
    vec3 sky=textureLod(streetscape,reflect(dir,n),2.1).rgb;
    colour=mix(colour,sky,.039+fresnel*.49);
  }
  gl_FragColor=vec4(colour*min(exposure,1.087),1.);
  return;
 #endif
 #if defined(METAL)||defined(ALLOY)||defined(PORCELAIN)||defined(SIGN)||defined(LABEL)
  // Do not put a grit layer on turned or polished parts. Only the
  // brushed grooves and the occasional pinhole below survive.
  albedo*=1.+macro*(.026*detail+.021*fine);
 #else
 if(tiling>.6&&tiling<.7){
   vec2 uv=vec2(xy.x,xy.y*13.);
   uv.y+=texture2D(grain,xy*.9).r*.42;
   float fiber=texture2D(grain,uv*1.75).r;
   albedo*=.74+fiber*.54;
   if(P.x< -4.||P.x>15.35)albedo=mix(albedo,vec3(dot(albedo,vec3(.306,.578,.116))),.15);
   if(a.y>.88 && P.y>4.069 && abs(mod(P.y-4.10+.001,3.15)-.001)<.002 && (P.x< -4.||P.x>15.35)){
     vec2 st=vec2(xy.x/1.81,xy.y/.152);
     st.x+=.319*floor(st.y);
     float joint=max(abs(fract(st.y)-.5),abs(fract(st.x)-.5)*.968);
     float fade=1.-smoothstep(.5,7.,dist);
     albedo*=(1.+.083*sin(floor(st.x)*25.+floor(st.y)*36.123))*(1.-.304*smoothstep(.474,.50,joint)*fade);
   }
 }else{
   albedo*=1.+macro*((pore.b-.5)*.21+detail*.172+fine*.22)*(stock==0.?.367:1.);
 }
 if(tiling==0.){
   float fleck=texture2D(grain,xy*1.43).b;
   albedo*=.94+.12*fleck;
   if((P.x> -4.4&&P.x<15.8&&P.y<4.) && dist<12.){
     float crust=smoothstep(.72,.897,.55*fleck+.22*g.b+.23*fine+.113)*.509;
     albedo=mix(albedo,vec3(.7,.52,.36),crust);
   }
 }
 if(tiling>0. && dist<9.){
   // Position derivatives keep the relief at the same physical scale on
   // both vertical and horizontal surfaces as the observer shrinks.
   float relief=dot(tex.rgb,vec3(.357,.561,.082))*.004+g.b*.00072+detail*.00021;
   vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);
   float area=dot(sx,r1);
   vec3 gradient=r1*dFdx(relief)+r2*dFdy(relief);
   n=normalize(n-clamp(gradient*(sign(area)/max(abs(area),1.e-10)),vec3(-.45),vec3(.45))*(1.-smoothstep(5.,9.,dist)));
 }
 #endif
 // Two more octaves appear below finger scale. Sample in world space
 // and let the texture footprint filter the weave as the player moves.
 if(dist<.19){
  float close=1.-smoothstep(.027,.19,dist);
  vec2 fiber=tiling>.6 && tiling<.7 ? vec2(.2,2.5):vec2(1.);
  vec3 grain1=texture2D(grain,xy*fiber*61.).rgb;
  vec3 grain2=texture2D(grain,xy*236.).rgb;
  float pit=smoothstep(.708,.86,.67*grain1.b+.33*grain2.r);
  float tooth=dot(grain2-.5,vec3(.23,.18,.23));
  #if defined(METAL)||defined(ALLOY)||defined(PORCELAIN)||defined(SIGN)||defined(LABEL)
    vec2 brushed=vec2(xy.x,xy.y+.00012*grain1.y);
    vec3 radial=texture2D(grain,brushed*vec2(14.,246.)).rgb;
    float groove=radial.g+radial.r-.99;
    albedo*=1.+close*(.071*groove-.079*pit);
    n=normalize(n+close*(grain2-.5)*.025);
  #else
    float graininess=(tiling==0. && stock==0.)?.215:1.;
    albedo*=1.+close*graininess*((grain1.b-.5)*.29+tooth-.39*pit);
    n=normalize(n+close*(grain2-.5)*.21*graininess);
  #endif
 }
 ${closeSurface}
 float direct=max(0.,dot(n,sun));
 float shade=shadowAt(P+n*(.014+.021*(1.-direct)));
 float groundY=(P.x>1.65&&P.x<9.65)?-.12:0.;
 bool elevated=P.y>4.07&&(P.x< -4.||P.x>15.35);
 float deck=4.1+3.15*clamp(floor((P.y-4.065)/3.15),0.,3.);
 float rise=P.y-((elevated&&P.x> -15.07&&P.x<26.42)?deck:groundY);
 vec2 floorUV=(P.xz+vec2(24.,24.))/vec2(59.,42.);
 #define floorAO(uv) (!elevated?texture2D(aoTex,uv).r:deck<7.?texture2D(upperAO,uv).r:deck<10.?texture2D(thirdAO,uv).r:deck<13.?texture2D(fourthAO,uv).r:texture2D(rooftopAO,uv).r)
 float ao=floorAO(floorUV);
 ao=mix(ao,1.,smoothstep(.0,.66,rise));
 if(!elevated&&rise<.064&&P.x< -2.2){
   vec2 offset=P.x< -6.? vec2(12.1,-3.46):vec2(4.,7.5);
   vec2 p=(P.xz+offset)/2.;
   if(min(p.x,p.y)>=0.&&max(p.x,p.y)<=1.){
     p.x=.5*p.x+step(-6.,P.x)*.5;
     ao*=mix(texture2D(detailAO,p).r,1.,smoothstep(.0,.047,rise));
   }
 }
 float nearFloor=1.-smoothstep(0.,.5,rise);
 float up=.5+.5*n.y;
 float depth=max(-P.x-4.,P.x-15.35);
 float localZ=mod(P.z+3.,10.)-5.;
 float upstairs=step(4.08,P.y);
 float height=P.y-deck*upstairs;
 float yard=smoothstep(10.886,11.168,depth);
 float inside=smoothstep(-.54,.91,depth)*(1.-smoothstep(13.42,13.58,P.y))*(1.-yard);
 // The stair headhouse on each roof is a room as well. A wall is judged
 // by the side it faces, so its outer faces stay out in the weather.
 if(P.y>13.3&&depth>7.6&&depth<11.3){
   vec3 Q=P+n*.09;
   float dq=max(-Q.x-4.,Q.x-15.35);
   float uq=(mod(Q.z+3.,10.)-5.)*(Q.x<5.675?-1.:1.);
   vec3 hh=headhouse[2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)];
   if(dq>7.94&&dq<11.&&uq>hh.x+.074&&uq<hh.y-.074&&Q.y<13.6+hh.z){
     inside=1.;
     // The roof's contact shadows belong to the deck outside. In here
     // the stair comes up through the floor.
     if(abs(n.y)<.5)ao=mix(ao,1.,.85);
   }
 }
 // The edge of the street shadow map is open sky. Deep inside a
 // building outside that map only the windows admit direct sunlight.
 shade*=1.-inside;
 // Furniture near a window throws a soft shadow into the room. The floor
 // maps hold every footprint, so read them again one step and two steps
 // nearer the glass and let that darkness trail away from the light.
 if(inside>.5&&n.y>.6&&rise<.05&&depth<7.8){
   vec2 glass=vec2(P.x<5.675?1.:-1.,0.)/vec2(59.,42.);
   float thrown=min(floorAO(floorUV+glass*.3),.4+.6*floorAO(floorUV+glass*.68));
   ao=min(ao,mix(1.,thrown,.9*exp(-max(0.,depth)*.22)));
 }
 // The short lens of sky between the rear elevations.
 float clearance = smoothstep(11.03,14.35,depth)*(1.-smoothstep(15.83,19.28,depth));
 float well=yard*(1.-smoothstep(11.8,15.33,P.y))*(1.-smoothstep(18.3,22.,depth));
 shade*=1.-well*(1.-smoothstep(10.32,14.27,P.y));
 // Golden hour is a strong warm key against a weak blue fill. The sky
 // lights what the sun misses, so shade is cooler and much darker.
 vec3 amb=mix(mix(vec3(.373,.281,.231),vec3(.30,.26,.25),shadeCool),mix(vec3(.708,.768,.852),vec3(.52,.63,.86),shadeCool),up)*skyGain;
 // The lit fronts and pavement on the market side throw a warm return
 // across the street onto the fronts that have their backs to the sun.
 float bounceEast=smoothstep(.09,.75,-n.x)*smoothstep(1.5,13.,P.x)*(1.-smoothstep(15.2,15.6,P.x));
 amb+=vec3(.24,.15,.075)*bounceEast*(.62+.38*smoothstep(14.,2.,P.y));
 amb+=vec3(.052,.036,.031)*(1.-abs(n.y));
 amb*=1.-well*(.246-.185*clearance-.125*smoothstep(.1,11.,P.y));
 if (well>.01){
   float pavement=a.y*exp(-abs(P.y)*7.);
   float moisture=texture2D(grain,P.xz*.18).r;
   amb+=vec3(.153,.148,.159)*well*(.266+.64*up)*(.486+.525*moisture);
   float weather=well*(1.-smoothstep(.0,.314+g.g*.193,P.y));
   albedo*=1.-.27*weather*(.31+moisture);
   // Warm spill from a basement hopper facing the old shaft.
   vec3 cellar=vec3(30.056,1.588,5.293)-P;
   amb+=well*vec3(.601,.349,.148)*max(.19,dot(normalize(cellar),n))/(.763+dot(cellar,cellar));
   amb+=pavement*well*.091*vec3(.74,.917,1.0);
   // The small kitchen in the shaft at 47. Fit the spill and the line
   // of the sash to the position and width of its actual window.
   vec3 window47=vec3(27.70,1.78,6.694)-P;
   if(P.z>5.185 && P.z<6.74 && P.x>26.5 && P.x<30.45){
     vec2 glass=vec2(P.x-27.675,(6.71-P.z)*1.29)+vec2(.06,.009)*P.y;
     float zone=(1.-smoothstep(.59,1.24,abs(glass.x-.211*glass.y)))*(1.-smoothstep(1.47,2.173,glass.y));
     float crossbar=smoothstep(.044,.216,abs(glass.y-.77));
     float beam=(.27+.73*crossbar)*(.41+.59*max(0.,dot(n,normalize(window47))));
     amb+=zone*beam*vec3(.67,.327,.108);
     ao=mix(ao,max(ao,.682),zone);
   }
 }
 amb*=1.-.19*nearFloor*(1.-up);
 amb=mix(amb,(vec3(.146,.119,.112)+vec3(.137,.154,.185)*up)*roomBase,inside);
 if(groundY<-.1 && P.y<.24){amb=max(amb,vec3(.51,.466,.449));ao=max(ao,.57);}
 vec3 warm=vec3(1.,.656,.338);
 float lamp=0.;
 ${interiorLight}
 float micro=0.;
 vec3 m=P-vec3(-11.31,.155,4.46);
 micro+=.044/(.011+dot(m,m));
 m=P-vec3(-2.93,.16,-6.5);
 micro+=.045/(.012+dot(m,m));
 m=P-vec3(12.9,.13,-1.);
 micro+=.033/(.012+dot(m,m));
 for(int i=0;i<2;i++){
  m=P-vec3(-11.71,.106,4.46+(float(i)-.5)*.82);
  micro+=.014*(.4+.6*max(0.,dot(n,-normalize(m))))/(.004+dot(m,m));
 }
 amb+=warm*micro*.79;
 // The slatted walk shields the bird's winter lining. A slice of
 // sunset enters the open end and cooler sky shows between the boards.
 if (P.y>=13.546&&P.y<13.79 && abs(P.x-18.205)<.52 && abs(P.z+14.146)<.463){
   vec3 q=P-vec3(18.205,13.55,-14.146);
   float slot=1.-smoothstep(.044,.064,abs(mod(q.x+.0695+.12*q.y,.139)-.0695));
   float spill=1.-smoothstep(.20,.48,abs(q.z-.109+.69*q.x));
   float band=smoothstep(-.14,.38,-q.x-.43*q.z);
   amb+=vec3(.223,.309,.443)*(1.-slot)*.87;
   amb+=vec3(1.,.612,.296)*spill*(.34+.71*band)*(.56+.49*dot(n,sun));
   ao=max(ao,.582);
 }

 amb+=vec3(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4);
 vec3 irradiance=amb+vec3(1.29,.99,.59)*sunGain*shade*(.058+.99*direct);
 bool burrow=P.y<.24 && P.x< -11.04 && P.x> -11.98 && abs(P.z-4.46)<1.52;
 float spec=pow(max(0.,dot(n,normalize(sun-dir))),28.)*shade;
 #ifdef SHINGLES
  // Thin slate delaminates at its exposed edges. The head laps
  // half a slate across every course with no texture repeats in a row.
  vec2 q=vec2(-localZ/.266,depth/.188);
  q.x+=.5*mod(floor(q.y),2.);
  vec2 jitter=texture2D(grain,P.xz*7.69).rb-.5;
  float grainier=texture2D(grain,vec2(P.z*24.,P.x*158.)).r;
  vec2 joint=abs(fract(q+.017*jitter+.0038*grainier)-.5);
  float edge=max(joint.x,joint.y);
  float guide=1.-smoothstep(.012,.44,fwidth(q.y));
  float line=smoothstep(.482,.497,edge);
  vec2 tile=floor(q);
  float k=fract(47.174*fract(dot(tile,vec2(.3437,.36982))));
  float flakes=smoothstep(.84,.99,.46*pore.r+.1*grainier+.44*g.b);
  albedo*=vec3(1.+.264*(k-.5))+vec3(.28*flakes);
  albedo*=mix(1.,(1.+.551*(grainier-.5))*(1.-.61*line)+.155*exp(-abs(edge-.477)*196.),guide);
  spec*=1.-line;
 #endif
 #if defined(WIRED)||defined(GLAZE)
  vec3 reflected=reflect(dir,n);
  vec3 cold=mix(vec3(.23,.26,.25),vec3(.554,.676,.781),max(0.,reflected.y));
  float sunDot=max(0.,dot(reflected,sun));
  float rim=pow(1.-clamp(-dot(dir,n),0.,1.),4.5);
  cold+=vec3(1.,.669,.25)*(pow(sunDot,44.)*.403+pow(sunDot,540.)*.95)*shade;
  #ifdef GLAZE
   gl_FragColor=vec4(mix(albedo*.619,cold,.52+rim*.42),.74+.22*rim);
  #else
   vec2 ss=(U-.5)*vec2(2.413,1.042)*29.62;
   vec2 f=vec2(ss.x-ss.y,ss.x+ss.y);
   vec2 weave=abs(fract(f+.021*pore.rb)-.5);
   float wire=smoothstep(.458,.487,max(weave.x,weave.y))*(1.-smoothstep(.091,.525,fwidth(ss.y)));
   float crust=smoothstep(.36,.81,.44*pore.r+.46*g.r+.226*fine)*.178;
   float opaque=.186+.451*rim+crust;
   vec3 stain=mix(cold,vec3(.78,.674,.532),crust);
   gl_FragColor=vec4(mix(stain,vec3(.246,.246,.221),wire),mix(opaque,.79,wire));
  #endif
  return;
 #endif
 ${leavesOfPaper}
 #ifdef LEAF
  irradiance=vec3(.65,.55,.45)*mix(1.,skyGain,.8)+vec3(.67,.57,.35)*shade*mix(1.,sunGain,.75);
 #endif
 #ifdef SPRIG
  irradiance=amb*.771+vec3(.17,.228,.143)*mix(1.,skyGain,.8)+vec3(.831,.623,.358)*mix(1.,sunGain,.75)*shade*(.35+abs(dot(n,sun))*.647);
 #endif
 #ifdef FUR
  irradiance+=vec3(.202,.189,.16)*(.85+.47*(1.-abs(dot(dir,n))));
  albedo*=.87+.28*pore.g;
  col=albedo;
 #endif
 #ifdef PETAL
  irradiance=vec3(.75,.7,.58)*mix(1.,skyGain,.8)+vec3(.59,.49,.33)*mix(1.,sunGain,.75)*shade*(.4+abs(dot(n,sun))*.6)+warm*.16*U.y;
 #endif
 #if defined(LEAF)||defined(SPRIG)||defined(PETAL)||defined(LINEN)
   float transmit=max(0.,-dot(n,sun));
   float rimLight=1.-smoothstep(.0,.322,min(min(U.x,1.-U.x),min(U.y,1.-U.y)));
   float density=.555+.243*rimLight+.249*tex.g;
   irradiance+=vec3(1.,.777,.287)*mix(1.,sunGain,.7)*density*transmit*(.154+.92*shade);
 #endif
 #ifdef LINEN
   irradiance+=vec3(.137,.099,.062)*(.4+.6*shade);
   float threads=sin(U.x*1785.)*.045+sin(U.y*2122.)*.05;
   albedo*=1.+threads*(1.-smoothstep(.002,.004,max(fwidth(U.x),fwidth(U.y))));
 #endif
 #ifdef LANTERN
  if(!gl_FrontFacing) discard;
  vec3 lensGlass=mix(vec3(.358,.345,.322),vec3(.688,.726,.734),abs(dot(n,dir)));
  vec3 fil=vec3(1.92,1.48,.793)*(.73+.27*sin(U.y*3.14));
  gl_FragColor=vec4(mix(lensGlass*(.84+.303*shade),fil,lanternPower(P.z)),1.);
  return;
 #endif
 #ifdef GLOW
  irradiance=vec3(1.32,1.15,.94);
  ao=1.;
 #endif
 #if defined(LABEL)||defined(SIGN)
  irradiance=mix(vec3(.9,.82,.73),vec3(1.17,1.04,.87),shade);
 #endif
 #if defined(NEON)||defined(RELAY)
   float daylightTube=1.;
   #ifdef RELAY
    float breakT=mod(time,9.17);
    daylightTube=breakT<.423?.19+.65*step(.23,sin(time*64.)):1.;
   #endif
   gl_FragColor=vec4(albedo*daylightTube*vec3(1.71,1.33,1.17),1.);
   return;
 #endif
 #ifdef PROJECTED
  // Integrate the column of dust up to this face. The six planes are
  // in room coordinates so a head-on view has no cross on the corners.
  if(!gl_FrontFacing||baking||pass!=0)discard;
  float travel=min(dist,3.8);
  float weight=0.;
  for(int k=0;k<12;k++) {
   vec3 pos=P-dir*(travel*(float(k)+.5)/12.);
   float f=(-5.584-pos.x)/3.002;
   vec2 aperture=vec2(.046,.033)+f*vec2(1.226,.717);
   vec2 beam=(pos.zy-vec2(15.734,5.386)-vec2(-.676,.308)*f)/max(vec2(.001),aperture);
   float fall=1.-smoothstep(.3,1.35,dot(beam,beam));
   weight+=fall*step(0.,f)*step(f,1.)/(.12+max(f,0.));
  }
  float dust=texture2D(grain,P.zy*.24+time*.017).g;
  gl_FragColor=vec4(vec3(.98,.84,.55),min(.35,weight*travel*.004)*(.74+.085*cos(113.*time)+.39*dust));return;
 #endif
 #ifdef CINEMA
  // Twenty-four frames per second. A little gate weave and loss of
  // registration at the splices between the neighbours' workprints.
  float frame=floor(time*24.);
  float shot=mod(frame/94.,7.);
  float run=fract(shot);
  vec2 location=U-.5;
  vec2 jump=(texture2D(grain,vec2(frame*.0712,.571)).rg-.5)*.009;
  vec2 mount=location*(1.02-.139*run)*vec2(.904,.586)+vec2(.472+.06*run,.511+.035*sin(1.3*shot))+jump;
  float photo=shot<1.?0.:shot<2.?14.:shot<3.?1.:shot<4.?2.:shot<5.?7.:shot<6.?4.:8.;
  vec2 cell=vec2(mod(photo,4.),3.-floor(photo*.25));
  vec3 clip=texture2D(diffuseTex,(cell+mount)*.25).rgb;
  vec3 picture;
  if (shot>=6.) {
  vec2 film=U;
  float x=film.x+time*.087;
  float building=.18+.661*fract(sin(floor(x*10.)*3.671)*23.39);
  float facade=step(film.y,building);
  picture=mix(vec3(.98,.763,.484),vec3(.23,.148,.137),facade);
  if(fract(x*45.)>.53&&fract(film.y*15.)>.4&&film.y<building-.065)picture*=2.7;
  if(film.y<.196)picture=vec3(.183,.149,.151);
  if(film.y<.109&&film.y>.084&&fract(4.*film.x+time*.922)>.62)picture+=.47;
  vec2 taxi=vec2((film.x-.467-.174*sin(time)) *2.3,film.y-.245);
  if(abs(taxi.x)<.36&&abs(taxi.y)<.084||abs(taxi.x+.05)<.2&&abs(taxi.y-.122)<.086)picture=vec3(1.,.738,.183);
  if(length(vec2(abs(taxi.x)-.225,taxi.y+.087))<.073)picture=vec3(.09);

  } else {
    picture=clip*vec3(1.07,.995,.887)+vec3(.07,.055,.054);
  }
  vec3 coarseness=texture2D(grain,U*vec2(2.,1.)+vec2(.123,.713)*frame).rgb;
  float scuff=fract(3.*(U.x+jump.x+.003*cos(time*2.7)));
  float scratch=(1.-smoothstep(.0,.002,min(scuff,1.-scuff)))*coarseness.r;
  picture*=(1.17-.69*dot(location,location))*(.961+.039*cos(time*70.));
  picture+=.133*(coarseness.r-.5)+.24*scratch;
  if(run<.014)picture+=.134;
  gl_FragColor=vec4(picture,1.);return;
 #endif
 #ifdef FIRE
  vec2 flow=U*vec2(1.18,.46)-vec2(.03,.75)*time;
  float gust=texture2D(grain,flow*.47).r;
  float v=U.x+.061*(gust-.5)+.018*sin(15.*U.y+5.*time);
  float tongue=texture2D(grain,vec2(v*1.8,U.y*.36-time*.85)).b;
  float intensity=.84*gust+.47*tongue+.28*abs(sin(v*21.))-.91*U.y-.28;
  intensity-=pow(abs(2.*v-1.),3.)*.76;
  if(intensity<.06)discard;
  vec3 flame=mix(vec3(.86,.14,.019),vec3(1.,.77,.12),smoothstep(.04,.44,intensity));
  gl_FragColor=vec4(mix(flame,vec3(1.,1.,.82),smoothstep(.35,.68,intensity)),1.);return;
 #endif
 #ifdef SILVERED
  if(!gl_FrontFacing)discard;
  vec3 rad=vec3(.146,.124,.096);
  if(pass==0 && length(P-silverCenter)<2.632 && abs(dot(P-silverCenter,n))<.008){
   vec2 at=gl_FragCoord.xy/resolution;
   at.x=1.-at.x;
   vec2 noise=texture2D(grain,P.yz*.94+P.xy*.62).rg-.5;
   float silverWear=smoothstep(.694,.873,pore.r+g.r*.17);
   float bevel=1.-smoothstep(.0,.016,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
   rad=textureLod(silverImage,at+noise*.002+.007*bevel*sign(U-.5),.52+silverWear*.81).rgb;
   rad=mix(rad*vec3(.963,.92,.836),vec3(.491,.427,.36),.053+silverWear*.213+.24*bevel);
  }
  gl_FragColor=vec4(rad,1.);return;
 #endif
 #if defined(FRONTAGE) || defined(VITRINE)
  float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),3.5);
  float dust=smoothstep(.62,.86,.6*g.r+.4*g.b);
  float edge=1.-smoothstep(.0,.033,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
  #ifdef FRONTAGE
    // A mirror camera for each bank of windows. Near the glass the
    // small undulations of old float glass bend the reflected edges.
    bool west = P.x<0.;
    bool street = west ? cameraPosition.x>-4. : cameraPosition.x<15.35;
    float r = west ? reflectionsOn.x : reflectionsOn.y;
    vec2 bend=texture2D(grain,vec2(P.z*.23,P.y*.29)).rb-.5;
    vec2 sampleAt=gl_FragCoord.xy/resolution;
    sampleAt.x=1.-sampleAt.x;
    sampleAt+=bend*vec2(.0037,.002)+vec2(g.b,fine)*.00056;
    vec3 reflected=vec3(.18,.17,.154);
    float lod=.07+.43*rim+.37*dust;
    if(pass==0 && r>.5) {
      reflected=west?textureLod(westImage,sampleAt,lod).rgb:textureLod(eastImage,sampleAt,lod).rgb;
    } else if(captured) {
      reflected=textureLod(streetscape,reflect(dir,n),2.1).rgb;
      if(pass!=0)reflected=reflected*.32+vec3(.082,.067,.047);
    }
    float alpha=street ? .468+.343*rim : .139+.27*rim;
    // A smear near the glazing putty, faint vertical streaks and specks
    // of road salt. Keep them tied to the pane as the observer moves.
    float drip=texture2D(grain,vec2(P.z*3.4,P.y*.116)).b;
    float patina=.068*dust+.044*edge+.045*smoothstep(.72,.86,drip);
    reflected=mix(reflected*vec3(.939,1.,.994),vec3(.725,.68,.54),patina);
    gl_FragColor=vec4(reflected,pass!=0?1.:alpha+patina*.57);
  #else
    // Curio and food cases pick up diffuse light and glints along the
    // bevel rather than reflecting a street behind their enclosing wall.
    vec3 reflected=reflect(dir,n);
    float glint=pow(max(0.,dot(reflected,normalize(vec3(.3,1.,.16)))),19.);
    float windowReflection=(1.-smoothstep(.19,.472,abs(reflected.y-.12)))*smoothstep(.54,.74,-reflected.x*sign(P.x));
    float frame=1.-smoothstep(.071,.102,abs(fract(2.8*reflected.z)-.5));
    glint+=windowReflection*(.214+.793*frame);
    gl_FragColor=vec4(mix(vec3(.357,.414,.448),vec3(1.,.913,.782),glint+rim*.589),.054+.36*rim+.128*edge+.23*glint);
  #endif
  return;
 #endif
 // Twelve-volt pendant lamps in the tenants’ copy of Tiny Town.
 if(P.y>=0. && P.y<.836 && abs(P.x-21.213)<.327 && abs(P.z-10.339)<.571){
    float level=clamp(floor((P.y-.0034)/.208),0.,3.);
    float track=level<.5?-.115:level<1.5?-.191:level<2.5?-.251:-.062;
    vec3 beam=vec3(21.213,.1475+level*.208,10.525+track)-P;
    float bulb=(.18+max(0.,dot(n,normalize(beam))))*(1.-smoothstep(-.016,.026,-beam.y));
    irradiance+=vec3(1.,.614,.282)*(.18+bulb*.034/(.004+dot(beam,beam)));
    if(level<.5&&P.y<.038&&abs(P.x-21.367)<.046 && abs(P.z-10.271)<.081){
      vec3 wheat=vec3(21.367,.0285,10.271)-P;
      irradiance+=vec3(1.,.572,.261)*(.32+.00077/(.00014+dot(wheat,wheat)));
    }
 }
 if(P.x>20.81 && P.x<21.61 && P.y<.973 && P.y>.0 && abs(P.z+2.11)<.77){
    vec3 ember=vec3(21.307,.09,-2.293)-P;
    irradiance+=vec3(.68,.344,.137)*(.154+.097/(.057+dot(ember,ember)));
 }
 // Light spill from the tubed set. The partition blocks it in the bedroom.
 if(P.y>10.4 && P.x>15.48 && P.z>11.31 && P.z<15.92){
    vec3 toTV=vec3(17.176,11.356,11.337)-P;
    float glow=clamp(-toTV.z*.83,0.,1.)*max(0.,dot(n,toTV))/pow(1.+dot(toTV,toTV),1.67);
    irradiance+=vec3(.26,.63,1.27)*glow*(1.+.111*sin(time*11.)+.18*sin(time*.77));
 }
 col=albedo*irradiance*mix(.32,1.,ao)+spec*vec3(.27,.205,.14);
 col*=1.+((g.r-.5)*.21+(g.g-.5)*.071+detail*.12+fine*.085)*(stock==0.?.53:1.);
 #ifdef PORCELAIN
   vec3 ray=reflect(dir,n);
   float specular=.057+.52*pow(1.-abs(dot(n,dir)),4.);
   if(captured) col=mix(col,textureLod(streetscape,ray,1.37).rgb,specular);
   col+=pow(max(0.,dot(ray,sun)),131.)*shade*vec3(.975,.734,.459);
   col+=.174*smoothstep(.92,.998,dot(ray,normalize(vec3(.528,.759,.026))));
 #endif
 ${roofing}
 #ifdef GROUND
  // Water accumulates in shallow depressions and along the gutter.
  // Ripple normals and aggregate scatter reflections over a broad lobe
  // at rough edges, leaving small scraps of coherent reflected image.
  vec2 basin=P.xz;
  vec3 film=texture2D(grain,basin*vec2(.82,.53)).rgb;
  vec3 puddle=texture2D(grain,basin*.121).rgb;
  float gutter=1.-smoothstep(.0,.446,min(abs(P.x-1.72),abs(P.x-9.58)));
  float rain=.46*g.r+.35*puddle.r+.19*film.r+.079*g.b+.076*detail+.066*gutter;
  ${roadPaint}
  float damp=smoothstep(.364,.674,rain);
  float wet=smoothstep(.565,.744,rain)*a.y;
  float clear=smoothstep(.63,.81,rain);
  vec2 wave=texture2D(grain,basin*vec2(1.81,.343)).rb-.5;
  // Broken, shifting rings from the tracks under the catch basin.
  float seconds=mod(time,60.);
  float train=smoothstep(45.,53.,seconds)*(1.-smoothstep(54.8,60.,seconds));
  vec2 toDrain=basin-vec2(7.4,-2.1);
  float radius=length(toDrain);
  float gust=sin(radius*52.-time*14.)*train/(1.+1.23*radius*radius);
  vec2 ripple=(film.rb-.5)+.53*wave+.27*(vec2(detail,fine))+
    .092*vec2(sin(P.x*86.+time*1.83),cos(P.z*44.-time*1.43))+1.54*gust*toDrain/(.026+radius);
  float silt=smoothstep(.49,.796,film.g+.324*detail+.28*fine);
  wet*=1.-.456*silt*(1.-.69*clear);
  float fresnel=pow(1.-max(0.,-dir.y),3.);
  vec3 normal=normalize(mix(n,vec3(.025*ripple.x,1.,.025*ripple.y),clear*.87));
  float gleam=pow(max(0.,dot(reflect(dir,normal),sun)),mix(15.,83.,clear));
  col*=1.-.258*damp-.138*wet;
  if(wet>.01 && pass==0 && reflectionsOn.z>.5 && reflectionsOn.z<1.5 && a.y>.8){
    float rough=1.-clear;
    vec2 jitter=ripple*vec2(.015,.031)*(.27+rough+.22 * fresnel);
    vec2 at=gl_FragCoord.xy/resolution;
    at.y=1.-at.y;
    float blur=.88+1.53*rough+.35*film.b;
    vec3 reflection=textureLod(wetImage,at+jitter,blur).rgb;
    float reflectivity=wet*ao*(.098+.476*fresnel)*smoothstep(.003,.071,cameraPosition.y-P.y);
    col=mix(col,reflection,reflectivity);
  }
  float oil=(1.-smoothstep(.0,.826,min(abs(P.x-2.13),abs(P.x-9.23))))*smoothstep(.391,.713,puddle.r+.184*film.b);
  col+=wet*oil*(.035+.069*fresnel)*(.32+.39*cos(vec3(0.,2.09,4.18)+24.*puddle.r+film.b*3.+dir.y*13.));
  col+=shade*(.096+wet*.74)*gleam*(.51+.86*g.g)*vec3(1.,.68,.38);
 #endif
 #ifdef CHALK
    col*=.863+.238*detail+.174*fine;
 #endif
 #ifdef BOTTLEGLASS
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(n,dir)),2.);
   float bottleBeam=smoothstep(.409,.753,ray.y);
   float bloom=pow(max(0.,dot(ray,normalize(vec3(.544,.582,-.288)))),28.);
   float film=texture2D(grain,P.xz*1.31+P.xy*.73).r;
   float cloud=smoothstep(.521,.715,film+.211*pore.g);
   vec3 shell=albedo*mix(.522,1.14,bottleBeam)+vec3(.256,.214,.18)*rim;
   shell+=vec3(.397,.382,.296)*bloom+.119*cloud*(.49+.48*cos(vec3(0.,2.,4.)+21.*film+7.*rim));
   gl_FragColor=vec4(shell,.29+.331*rim+.19*cloud);return;
 #endif
 #ifdef PRISM
   // Recessed violet vault glass. Look squarely through the centre,
   // see the reflection at an angle, catch white wear at the arris.
   float rim=pow(1.-abs(dot(dir,n)),3.6);
   float wear=smoothstep(.7,.94,pore.r+.251*detail+.28*abs(fine));
   vec3 image=captured ? textureLod(streetscape,reflect(dir,n),1.+1.348*wear).rgb : vec3(.28,.32,.59);
   vec3 front=mix(albedo*.82,image,.173+rim*.663)+wear*.211;
   gl_FragColor=vec4(front,.116+.488*rim+.159*wear+(1.-abs(n.y))*.29);
   return;
 #endif
 #ifdef GOSSAMER
  if(dist>3.5)discard;
  float glint=pow(max(.0,align),7.);
  col=mix(col*.79,vec3(1.47,1.08,.54),.88*glint+.07);
 #endif
 #ifdef BRYUM
   float bud=texture2D(grain,xy*318.).g;
   float transmission=smoothstep(.324,.996,U.y+.73*(bud-.5));
   col*=.64+.47*U.y+.677*bud;
   col+=vec3(.439,.413,.37)*(.43+.48*shade+.21*(1.-abs(dot(dir,n))))*transmission;
 #endif
 #ifdef DEW
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(dir,n)),3.);
   float daylight=smoothstep(.29,.78,ray.y);
   float wet=pow(max(0.,dot(ray,normalize(vec3(.322,1.,.482)))),82.);
   if(captured)col=mix(col,textureLod(streetscape,ray,2.2).rgb,.064+.243*rim);
   col+=vec3(.144,.132,.117)*(daylight*.39+.63*rim+wet*1.8);
 #endif
 #ifdef RAINPOOL
   float ringlets=sin(length(P.xz-vec2(.759,-.643))*174.-time*3.61);
   vec2 ripple=(texture2D(grain,P.xz*vec2(2.29,5.37)).rb-.5)*.087+ringlets*.003;
   vec3 ray=reflect(dir,normalize(vec3(ripple.x,1.,ripple.y)));
   vec3 sky=captured?textureLod(streetscape,ray,1.58).rgb:vec3(.364,.412,.522);
   float edge=length(U-.5)*2.;
   if(pass==0&&reflectionsOn.z==1.){
     vec2 st=gl_FragCoord.xy/resolution;
     vec3 image=textureLod(wetImage,vec2(st.x,1.-st.y)+ripple,1.04+.732*edge).rgb;
     sky=mix(sky,image,.81);
   }
   float fresnel=pow(1.-abs(dir.y),2.);
   float film=texture2D(grain,P.xz*2.).r;
   col=mix(col*.39+vec3(.052,.033,.016),sky,.33+.59*fresnel-.18*edge*edge);
   col+=.064*(.55+.5*cos(film*19.+vec3(0.,2.1,4.2)+8.*dir.y))*smoothstep(.413,.59,film);
 #endif
 #ifdef ALLOY
   vec3 ray=reflect(dir,n);
   float rim=pow(1.-abs(dot(dir,n)),3.);
   float band=1.-smoothstep(.048,.185,abs(ray.y-.177-.112*ray.x));
   float arc=1.-smoothstep(.073,.189,abs(ray.y+.283));
   float blank=smoothstep(-.29,.625,ray.y);
   vec3 sky=vec3(.193,.237,.294)*blank+vec3(.339,.32,.28)*band+vec3(.175,.158,.144)*arc;
   float grit=smoothstep(.59,.859,pore.r+.268*detail);
   vec3 reflected=vec3(.0);
   if(captured && depth<0.){
     reflected=textureLod(streetscape,ray,.831+grit*.754).rgb;
     reflected=reflected*(reflected+.255)*.494;
     // The chrome walls of the coin return see only a small slot of street.
     if(abs(P.z+9.17)<.047 && P.x<10.606 && P.x>10.438 && abs(P.y-.996)<.053){
        float opening=smoothstep(.76,.992,ray.x)*(1.-smoothstep(.024,.214,abs(ray.y)));
        float bulb=smoothstep(.625,1.,dot(ray,normalize(vec3(.16,.7,.78))));
        reflected=reflected*(.025+.94*opening)+vec3(.42,.243,.093)*bulb;
     }
   }
   col=albedo*(irradiance*.216+vec3(.086,.072,.061)+sky*.794+.173*rim+.27*spec+reflected)*(.975+.031*detail+.024*fine-.091*grit);
 #endif
 #ifdef SIDEWALL
   float rim=pow(1.-abs(dot(dir,n)),3.82);
   float bloom=pow(max(dot(reflect(dir,n),normalize(vec3(.533,1.,.31))),0.),11.);
   col=albedo*(vec3(.355,.335,.309)+.6*irradiance)*(.939+.119*detail+.093*fine);
   col+=vec3(.073,.076,.079)*(.66*rim+.71*bloom+spec*1.79);
 #endif
 #ifdef STRIPING
   vec2 grit=P.xz*1713.;
   grit+=.347*sin(grit.yx*1.047+grit.xy*.273)+.61*sin(grit.yx*.378);
   vec2 cell=floor(grit);
   vec2 seed=fract(sin(vec2(dot(cell,vec2(19.04,1.095)),dot(cell,vec2(5.92,23.3))))*186.191);
   vec2 pt=(fract(grit)-.191-.618*seed)*(.89+.881*seed.y);
   float grainSize=length(pt);
   float visible=1.-smoothstep(.41,1.12,length(fwidth(grit)));
   float bead=(1.-smoothstep(.189,.297,grainSize))*visible;
   float specular=(1.-smoothstep(.021,.129,length(pt+vec2(.074,-.111))))*visible*(.29+.84*seed.x);
   float hole=step(.826,seed.x);
   float side=smoothstep(.17,.978,n.y);
   col=vec3(.651,.635,.553)*irradiance*(.523+.488*side)*(.911+.253*detail+.16*fine);
   col=col*(1.-bead*(.173+hole*.448))+vec3(1.,.97,.859)*specular*(1.-hole)*1.091;
 #endif
 #ifdef VINYL
   float gloss=pow(1.-abs(dot(dir,n)),2.);
   col=albedo*mix(irradiance,vec3(.77,.756,.714),.57)*(.971+.071*fine);
   col+=vec3(.11,.104,.104)*gloss*(1.+.29*fine)+vec3(.26,.213,.171)*spec;
 #endif
 ${enamel}
 #ifdef GLASS
  float windowLight=smoothstep(.34,.66,g.r);
  col=mix(col,vec3(.49,.53,.59),.16+.22*windowLight);
  col+=pow(max(0.,dot(reflect(dir,n),sun)),4.)*warm*.24;
  if(captured&&depth<0.)col=mix(col,textureLod(streetscape,reflect(dir,n),1.42).rgb,.29);
 #endif
 #ifdef METAL
  float fresnel=pow(1.-abs(dot(n,dir)),3.);
  col+=vec3(.21,.15,.13)*fresnel+smoothstep(.63,.82,g.r)*vec3(.07,.039,.018);
  col+=pow(max(0.,dot(reflect(dir,n),sun)),29.)*warm*.62;
  if(inside>.01){
   // Grazing highlights and broad window reflections on turned metal.
   vec3 R=reflect(dir,n);
   vec3 look=vec3(-R.x*sign(P.x),R.y,R.z);
   float front=smoothstep(.25,.81,look.x);
   float slash=(1.-smoothstep(.02,.23,abs(look.y+.091)))*.216;
   float strip=1.-smoothstep(.186,.294,abs(fract(look.z*2.418)-.5));
   vec3 panel=vec3(.61,.728,.867)*front*(1.-smoothstep(.236,.521,abs(look.y-.112)))*(.196+strip*.682+slash);
   float flank=pow(max(.0,dot(R,normalize(vec3(-.416,.733,.551)))),26.);
   vec3 polish=vec3(1.,.551,.199)*flank;
   vec3 lustre=normalize(albedo+.002);
   col=col*(1.-.173*inside)+inside*(.14+.86*lustre)*(panel+polish)*(.41+.83*fresnel+lamp*.256);
   // Close to a lathe-turned or plated piece the mat and the practical
   // light overhead appear as distinct bands at opposite elevations.
   float table=1.-smoothstep(-.15,.037,R.y);
   bool bench=P.y<1.75&&P.z< -14.&&P.x>15.34;
   bool cabinet=abs(P.z-8.3)<2.3&&P.x< -4.&&P.y>10.36&&P.y<11.9;
   bool shelter= cabinet || (P.y>7.22&&P.y<7.46&&P.x< -6.);
   vec3 timber=mix(vec3(.197,.114,.074),vec3(.26,.17,.116),smoothstep(.043,.71,R.x));
   vec3 floorTint=bench?vec3(.119,.126,.075):cabinet?vec3(.231,.098,.072):timber;
   vec3 room=mix(shelter?vec3(.208,.131,.096):vec3(.331,.273,.214),floorTint,table);
   float fixture=smoothstep(.784,.962,dot(R,normalize(vec3(.26,1.,-.243))));
   float longLight=smoothstep(.29,.472,look.x)*(1.-smoothstep(.042,.185,abs(look.y-.128)));
   float ledge=1.-smoothstep(.001,.043,abs(look.y+.146));
   room+=(shelter?.27:1.)*vec3(.93,.97,1.)*(panel+vec3(1.47*longLight+.58*ledge));
   room+=vec3(1.,.83,.61)*(1.42*fixture+1.33*polish);
   vec3 plated=col*.246+(.066+.942*albedo)*room*(.77+.381*fresnel);
   col=mix(col,plated,inside*(1.-smoothstep(.065,.399,dist)));
  }
  if(P.x>2.7 && P.x<9.61 && P.y<.191 && P.y>-.107){
    vec3 R=reflect(dir,n);
    // Slivers of sky along the rocker panels, and the wet road below.
    float slot=smoothstep(.41,.994,abs(R.x))*(1.-smoothstep(.031,.329,abs(R.y+.078)));
    vec3 bounce=vec3(.051,.068,.097)*(1.-smoothstep(.187,.934,R.y));
    col=col*(.74+.156*g.r+.095*detail)+albedo*(bounce+vec3(.474,.389,.25)*slot);
    col+=vec3(.069,.082,.094)*fresnel;
  }
  if(captured&&P.y>.25){
   vec3 surroundings=textureLod(streetscape,reflect(dir,n),1.77).rgb;
   col=col*(.79+.32*surroundings)+surroundings*surroundings*(.15+.46*fresnel);
  }
 #endif
 #ifndef GLOW
  col*=mix(1.,burrow?.56:.716,inside);
  if(P.y>10.38&&P.y<13.36&&P.z< -19.91&&P.x< -6.821&&P.x> -9.455){
    vec3 lampPos=vec3(-8.883,13.088,-21.766)-P;
    float strength=smoothstep(20.,20.51,-P.z)*smoothstep(6.88,7.178,-P.x)*(1.-smoothstep(9.276,9.45,-P.x));
    float light=(.092+.91*max(.0,dot(n,normalize(lampPos))))/(.721+.213*dot(lampPos,lampPos));
    col=mix(col,col*vec3(.347,.146,.118)+albedo*vec3(.953,.116,.027)*(.177+.763*light),strength);
  }
  #ifdef SILVERPRINT
   // The loose 35 mm positive on Ruth's floor picks up the projector.
   if(P.y>4.1 && P.y<4.137 && abs(P.x+6.501)<.044 && abs(P.z-16.249)<.112) {
     float transmission=1.01+.092*cos(113.*time)+.19*max(0.,n.x);
     col+=vec3(.976,.7,.432)*tex.rgb*tex.rgb*transmission;
   }
  #endif
  #ifdef METAL
   // Warm alloys in the pockets of reflected green from the street.
   if(dist<1.1 && albedo.r>albedo.g*1.13 && albedo.g>albedo.b*1.14){
     float lift=max(0.,col.g*1.116+albedo.r*.053-col.r);
     col.r+=lift*(1.-smoothstep(1.,1.1,dist));
   }
  #endif
  ${relayLight}
  ${cellarLight}
 #endif
 // Haze scatters forwards. It glows towards the sun and thins to a
 // cool veil the other way.
 float toward=pow(align,hazeSpread);
 float fog=1.-exp(-(hazeNear+hazeSun*toward)*max(0.,dist-5.));
 col=mix(col,mix(vec3(.74,.66,.7),vec3(1.22,.86,.52),toward),fog);
 col+=vec3(1.,.62,.24)*pow(align,19.)*.15*smoothstep(0.,14.,dist);

 col*=exposure;
 #if !defined(CITY) && !defined(LEDGE) && !defined(GLOW)
  // A film curve on luminance, so hue survives: darks sink a little and
  // sunlit highlights roll off to warm white in place of clipping.
  {
    vec3 v=max(vec3(0.),col);
    float y=dot(v,vec3(.251,.666,.083)),k=knee;
    float y1=y<k?y:k+(1.-k)*tanh((y-k)/(1.-k));
    y1*=1.-toe*(1.-smoothstep(0.,.45,y));
    vec3 film=v*(y1/max(.0001,y));
    col=mix(film,vec3(y1),smoothstep(.7,1.,y1)*.5);
  }
 #endif
 #ifdef POWDER
   float grains=texture2D(grain,xy*47.).g-.5;
   gl_FragColor=vec4(col*(1.+.18*grains),tex.a);
 #else
   gl_FragColor=vec4(col,1.);
 #endif
}`;
export function material(map, mode = 'lit', service = null) {
  const ink = textures[map]?.userData.ink;
  const gap = mode === 'haze' || mode === 'lightgap' || mode === 'projected';
  const glass =
    mode === 'glass' ||
    mode === 'powder' ||
    mode === 'bottleglass' ||
    mode === 'prism' ||
    mode === 'engineOil' ||
    mode === 'gearOil' ||
    mode === 'auto' ||
    mode === 'scar' ||
    gap ||
    mode === 'wired' ||
    mode === 'glaze' ||
    mode === 'vitrine' ||
    mode === 'frontage';
  return new T.ShaderMaterial({
    transparent: glass,
    blending: gap ? T.AdditiveBlending : T.NormalBlending,
    depthWrite: !glass,
    uniforms: {
      ...common,
      diffuseTex: { value: textures[map] },
      ink: { value: ink },
      stock: { value: stock(map) },
      tiling: {
        value: { brick: 0.38, wood: 0.67, granite: 5.7, road: 0.21, stone: 0.5 }[map] || bondScale[map] || 0,
      },
    },
    defines: { [mode.toUpperCase()]: 1, INK: !!ink, TRAIN: service === 'train' },
    vertexShader: vert,
    fragmentShader: service ? passageFragment : frag,
    side: T.DoubleSide,
  });
}
export function finish() {
  common.grain.value = textures.grain;
  common.lamps.value = lampTable();
  // Dense ambient occlusion is needed only in the two smallest rooms.
  common.detailAO.value = canvas('detailAO', 2048, 1024, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.translate(0, h);
    c.scale(512, -512);
    for (const [x, z, a, b] of contacts) {
      c.save();
      c.translate(x + (x < -6 ? 12.1 : 6), z + (x < -6 ? -3.46 : 7.5));
      c.scale(a, b);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, '#000e');
      g.addColorStop(0.48, '#0006');
      g.addColorStop(1, '#0000');
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  });
  const floorShadows = (floor, side) =>
    canvas('ao' + floor, side, side, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.translate(0, h);
      c.scale(w / 59, -h / 42);
      c.translate(24, 24);
      for (const { min, max } of solids) {
        if (min.y > floor + 0.85 || max.y < floor + 0.004) continue;
        const pad = Math.max(0.01, (min.y - floor) * 0.42);
        const x = min.x + pad,
          y = min.z + pad,
          l = max.x - min.x - pad * 2,
          k = max.z - min.z - pad * 2;
        if (k <= 0 || l <= 0) continue;
        for (let j = 0; j < 12; j++) {
          const r = (j / 11) ** 2 * Math.min(0.72, 0.08 + Math.max(l, k) * 0.3);
          c.fillStyle = 'rgba(0,0,0,' + 0.105 / (1 + pad * 12) + ')';
          c.beginPath();
          c.roundRect(x - r, y - r, l + r * 2, k + r * 2, r);
          c.fill();
        }
      }
    });
  common.headhouse.value.forEach((v, i) => v.set(headhouses[i].a, headhouses[i].b, headroom[i]));
  common.aoTex.value = floorShadows(0, 2048);
  common.upperAO.value = floorShadows(floors[1], 1024);
  common.thirdAO.value = floorShadows(floors[2], 1024);
  common.fourthAO.value = floorShadows(floors[3], 1024);
  common.rooftopAO.value = floorShadows(roof, 1024);
  const mats = new Map(),
    built = new Map();
  for (const [id, { kind, map, mode, count, pages, drivers, room }] of batches) {
    const service = room?.level === 'local' || room?.level === 'train' ? room.level : null;
    const key = map + mode + (service ?? '');
    if (!mats.has(key)) mats.set(key, material(map, mode, service));
    const m = new T.InstancedMesh(shapes[kind], mats.get(key), count);
    if ((!room || room.level === 'deck' || mode === 'frontage') && kind !== 'pebble' && mode !== 'vitrine')
      m.layers.enable(1);
    if (room) room.meshes.push(m);
    for (let i = 0; i < count; i++) {
      const page = pages[i >> 5],
        k = (i % 32) * 19;
      local.fromArray(page, k);
      if (drivers) {
        drivers[i].parts.push([m, i, local.clone()]);
        m.frustumCulled = false;
      }
      m.setMatrixAt(i, local);
      m.setColorAt(i, tint.fromArray(page, k + 16));
    }
    pages.length = 0;
    if (['crown', 'tenement', 'curtainwall'].includes(mode)) m.frustumCulled = false;
    m.computeBoundingSphere();
    if(!drivers && service!=='train' && !['grain','pool','white','shellStripe','menu'].includes(map))
      shelve(textures[map],m,redraw.get(map));
    if (service !== 'train') distanceGroups(m, kind, mode, !!drivers, room);
    m.userData.source = shapes[kind];
    built.set(id, m);
    scene.add(m);
  }
  for (const part of handles) {
    const m = (part.mesh = built.get(part.id));
    part.i = part.n;
    part.rgb = [m.instanceColor.getX(part.n), m.instanceColor.getY(part.n), m.instanceColor.getZ(part.n)];
    (m.userData.tags ??= [])[part.n] = part;
  }
  handles.length = 0;
  batches.clear();
  trimDistant();
  scene.background = new T.Color(0x95b7ce);
}
// Compiling a hundred shader programs is the longest single wait of the
// build. Ask for all of them at once, so the driver can compile them side by
// side, and report how many are ready while the page stays alive. The
// programs are the ones the shadow pass, the camera pass and the mirrors
// share, because all of those draw into a target with the same encoding.
export async function warm(report, breathe) {
  renderer.setRenderTarget(shadow);
  const waiting = [...renderer.compile(scene, sunEye)];
  renderer.setRenderTarget(null);
  // Without the extension a program can only say it is ready by finishing,
  // which blocks. Then there is nothing to wait for and nothing to report.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    const programs = () => waiting.map((m) => renderer.properties.get(m).currentProgram);
    for (let tries = 0; tries < 6000; tries++) {
      const ready = programs().filter((p) => !p || p.isReady()).length;
      report(ready / waiting.length);
      if (ready === waiting.length) break;
      await breathe();
    }
  }
  sunlight();
}
function sunlight() {
  common.baking.value = true;
  daylight.bake();
  renderer.setRenderTarget(shadow);
  renderer.render(scene, sunEye);
  renderer.setRenderTarget(null);
  common.baking.value = false;
  common.shadowMapTex.value = shadow.depthTexture;
}
// The lower-frequency component in glossy paint and steel can be baked.
export function reflections() {
  const env = new T.WebGLCubeRenderTarget(384, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const camera = new T.CubeCamera(0.125, 395, env);
  camera.position.set(5.6, 1.81, -0.2);
  camera.update(renderer, scene);
  common.streetscape.value = env.texture;
  common.captured.value = true;
}
// A background tab can lose its graphics context. Repaint in dependency
// order (e.g. prints before the newspaper) and rebuild the baked maps.
renderer.domElement.addEventListener('webglcontextrestored', () => {
  const saved = seed;
  for (const draw of redraw.values()) draw();
  trimDistant();
  seed = saved;
  for (const sec of sections) for (const mesh of sec.meshes) mesh.visible = true;
  common.shadowMapTex.value = common.streetscape.value = null;
  common.captured.value = false;
  sunlight();
  reflections();
});
// A reduced-resolution planar pass is shared by all wet patches. The projection
// stays registered while the observer walks, turns and changes height.
const photograph = cameraPass(renderer, eye, sun, shadow, common.sunMatrix.value);

const frustum = new T.Frustum(),
  viewProj = new T.Matrix4();
export function draw(t) {
  const beforeRead=seed;
  readNearby(eye.position, lens.reading);
  seed=beforeRead;
  air(lens.height);
  common.time.value = t;
  common.exposure.value = adapt(eye.position);
  windClocks(t);
  renderer.getDrawingBufferSize(common.resolution.value);
  eye.updateMatrixWorld();
  const camera = eye.position;
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
  const underground =
    camera.y < -0.222 ||
    (camera.y < 1.96 && grates.some(([x, z]) => Math.hypot(x - camera.x, z - camera.z) < 2.16));
  const nose = express(t);
  for (const s of sections) {
    if (s.level === 'local' || s.level === 'train') {
      const moving = s.level === 'train';
      const visible = underground && (!moving || (nose > -49 && nose < 128));
      for (const m of s.meshes) {
        m.visible = visible;
        if (moving && visible) m.position.z = nose;
      }
      continue;
    }
    const inside =
      Math.abs(camera.z - s.z) <= 5.1 && ((s.x < 0 && camera.x < -3.8) || (s.x > 0 && camera.x > 15.15));
    const roomX = Math.max(-4 - camera.x, camera.x - 15.35);
    const sameSide = Math.sign(camera.x - 5.6) === Math.sign(s.x);
    const visible =
      s.level === 'below'
        ? camera.y < 0.25
        : s.level === 'post'
          ? camera.y < 0.13 && (roomX > 5 || camera.y < -0.131)
          : s.level === 'deck'
            ? camera.y > 11.12 && Math.abs(camera.z - s.z) < 35.1
            : s.level === 'yard'
              ? sameSide &&
                (roomX > 0.12 || camera.y > 11.1) &&
                (Math.abs(camera.z - s.z) < 16.2 || camera.y > 11.1)
              : (s.level === 3 &&
                  s.z === -18 &&
                  s.x > 0 &&
                  camera.y >= 13.36 &&
                  camera.x > 14 &&
                  Math.abs(camera.z + 18) < 8.9) ||
                (s.level === 'stairs' && camera.y > 11.6 && sameSide && Math.abs(camera.z - s.z) < 17.1) ||
                (inside &&
                  (s.level === 'stairs' ||
                    (camera.y >= s.front.min.y - 0.1 && camera.y <= s.front.max.y + 0.1))) ||
                ((!sameSide || roomX < 0.2) && frustum.intersectsBox(s.front));
    for (const m of s.meshes) m.visible = visible;
  }
  motes(camera, floors.findLast((y) => y <= camera.y) ?? 0, address(camera.x, camera.z).center, t);
  reflectedDetail(eye, common.resolution.value.y);
  mirrors.refresh(frustum);
  eyeDetail();
  photograph(scene, common.resolution.value);
  allDetail();
}
