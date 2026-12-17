import { stops, slot, end } from './conduit.js';
import { fixture, lampTable, interiorLight, adapt } from './illumination.js';
import { floors, roof } from './geography.js';
import { cameraPass } from './photography.js';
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
export function canvas(name, w, h, paint, repeat = false) {
  const c = document.createElement('canvas');
  // Keep each drawing in its own design coordinates. Limit the *area*
  // so wide lettering stays crisp without allocating a poster-sized map.
  const mask = /^(ao[0-9]|detailAO)/.test(name);
  const exact = mask || ['grain', 'shellStripe', 'menu'].includes(name);
  const scale = exact
    ? 1
    : Math.min(
        1,
        Math.sqrt(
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
                    : 37000) /
            (w * h),
        ),
      );
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const ctx = c.getContext('2d', { willReadFrequently: mask });
  ctx.scale(c.width / w, c.height / h);
  paint(ctx, w, h);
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
  return texture(name, c, repeat);
}
function texture(name, img, repeat = false) {
  let t = new T.Texture(img);
  t.needsUpdate = true;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = Math.min(6, renderer.capabilities.getMaxAnisotropy());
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
  const layer = level === 'home' ? 1 : level === 'shop' ? 0 : level;
  current = {
    index: sections.length,
    meshes: [],
    x,
    z,
    level,
    // The stairwell and landings connect every story. They can be seen
    // through the shop's back passage even with no upper windows in view.
    front: new T.Box3(
      V(x - 0.2, level === 'stairs' ? -0.12 : floors[layer] - 0.12, z - 5),
      V(x + 0.2, level === 'stairs' ? roof : (floors[layer + 1] ?? roof), z + 5),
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
export function animateParts(x, y, z, pose, build) {
  const pivot = frame.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
  const prior = motion;
  motion = { pivot, inverse: pivot.clone().invert(), parts: [], pose, origin: point(x, y, z) };
  mechanisms.push(motion);
  build();
  motion = prior;
}
const change = new T.Matrix4(),
  transform = new T.Matrix4();
function windClocks(time) {
  for (const { pivot, inverse, parts, pose, origin } of mechanisms) {
    if (origin.distanceToSquared(eye.position) > 484) continue;
    pose(change.identity(), time);
    change.premultiply(pivot).multiply(inverse);
    for (const [mesh, i, base] of parts) {
      mesh.setMatrixAt(i, transform.multiplyMatrices(change, base));
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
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
export function group(x, y, z, yaw, fn, scale = 1) {
  const prior = frame.clone();
  frame.multiply(matrix(x, y, z, 0, yaw, 0, scale, scale, scale));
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
}
export function add(kind, x, y, z, w, h, d, col, map = 'white', rx = 0, ry = 0, rz = 0, mode = 'lit') {
  const m = local.multiplyMatrices(frame, matrix(x, y, z, rx, ry, rz, w, h, d));
  // Cap wall heads and door lintels inside the slab above. A flush head otherwise
  // competes with the parquet for exactly the same depth on the GPU.
  const e = m.elements;
  if (mode === 'glow') fixture(e);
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
}
export const box = (x, y, z, w, h, d, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('box', x, y, z, w, h, d, c, map, rx, ry, rz, mode);
export function wall(x, y, z, w, h, d, c, map) {
  box(x, y, z, w, h, d, c, map);
  solid(x, y, z, w, h, d);
}
export const pole = (x, y, z, r, h, c, map, mode) =>
  add('pole', x, y, z, r * 2, h, r * 2, c, map, 0, 0, 0, mode);
export const ball = (x, y, z, w, h, d, c, map, mode) => add('ball', x, y, z, w, h, d, c, map, 0, 0, 0, mode);
export const plane = (x, y, z, w, h, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('plane', x, y, z, w, h, 1, c, map, rx, ry, rz, mode);
export function line(x, y, z, X, Y, Z, r, col, kind = 'pole', map = 'white') {
  const v = V(X - x, Y - y, Z - z),
    len = v.length();
  const a = new T.Euler().setFromQuaternion(q.setFromUnitVectors(V(0, 1, 0), v.normalize()), 'YXZ');
  add(kind, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, 2 * r, len, 2 * r, col, map, a.x, a.y, a.z);
}
export function ring(x, y, z, r, t, c, rx = 0, ry = 0) {
  const id = 'ring' + (t / r).toFixed(3);
  shapes[id] ??= new T.TorusGeometry(1, t / r, 6, 32);
  add(id, x, y, z, r, r, r, c, 'white', rx, ry);
}
const shadowSize = 2560,
  shadow = new T.WebGLRenderTarget(shadowSize, shadowSize, { format: T.RedFormat });
shadow.depthTexture = new T.DepthTexture(shadowSize, shadowSize, T.UnsignedIntType);
const sun = V(0.355, 0.358, -1).normalize(),
  sunEye = new T.OrthographicCamera(-23, 23, 21, -21, 1, 102);
sunEye.position
  .copy(sun)
  .multiplyScalar(58)
  .add(V(1, 1, -3));
sunEye.lookAt(1, 1, -3);
sunEye.updateMatrixWorld();
const common = {
  lamps: { value: null },
  exposure: { value: 1 },
  mirror: { value: false },
  wetImage: { value: null },
  streetscape: { value: null },
  captured: { value: false },
  resolution: { value: new T.Vector2() },
  sun: { value: sun },
  sunMatrix: {
    value: new T.Matrix4().multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse),
  },
  shadowMapTex: { value: null },
  grain: { value: null },
  aoTex: { value: null },
  upperAO: { value: null },
  thirdAO: { value: null },
  fourthAO: { value: null },
  detailAO: { value: null },
  baking: { value: false },
  time: { value: 0 },
};
const vert = `
varying vec3 P,N,C;
varying vec2 U;
uniform float time;
uniform bool mirror;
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
 #ifdef LEAF
  P.x+=.045*sin(time*1.7+P.z*2.+P.x*.6)*uv.y;
 #endif
 vec3 renderPoint=P;
 if(mirror)renderPoint.y=-.035-P.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(renderPoint,1.);
}`;
const frag = `
varying vec3 P,N,C;
varying vec2 U;
uniform vec3 sun;
uniform mat4 sunMatrix;
uniform sampler2D diffuseTex,shadowMapTex,grain,aoTex,upperAO,thirdAO,fourthAO,detailAO;
uniform float tiling,time,exposure;
uniform highp sampler2D lamps;
uniform bool baking;
uniform bool mirror;
uniform sampler2D wetImage;
uniform samplerCube streetscape;
uniform bool captured;
uniform vec2 resolution;
float shadowAt(vec3 p){
 vec3 uvw=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
 float edge=max(abs(uvw.x-.5),abs(uvw.y-.5));
 if(edge>.5)return 1.;
 float value=0.;
 for(int i=0;i<8;i++){
  float a=float(i)*2.39996;
  vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)+.1)*.00032;
  value+=step(uvw.z-.00084,texture2D(shadowMapTex,uvw.xy+d).r);
 }
 return mix(value*.125,1.,smoothstep(.47,.5,edge));
}
void main(){
 if(mirror&&P.y<.026)discard;
 #ifdef SLAB
  float d=max(-4.-P.x,P.x-15.35);
  int k=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
  float holes[8]=float[8](${stops.join(',')});
  if(d>${slot} && d<${end} && abs(P.z-holes[k])<.020)discard;
 #endif
 #ifdef SIGN
 if(gl_FrontFacing==mirror)discard;
 #endif
 #if defined(CITY)||defined(LEDGE)||defined(VITRINE)
 if(baking)discard;
 #endif
 vec3 n=normalize(N);if(gl_FrontFacing==mirror)n=-n;
 vec3 a=abs(n);
 vec2 xy=a.y>.72 ? P.xz : a.x>a.z? vec2(-P.z,P.y) : P.xy;
 vec4 tex=texture2D(diffuseTex,tiling>0.?xy*tiling:U);
 if(tex.a<.47)discard;
 if(baking&&P.z< -24.) discard;
 if(baking){gl_FragColor=vec4(1.);return;}
 vec3 delta=P-cameraPosition;float dist=length(delta);vec3 dir=delta/dist;
 float align=max(0.,dot(dir,sun));
 vec3 albedo=tex.rgb*C;
 vec3 col=albedo;
 #if defined(CITY)||defined(LEDGE)
  // A floor grid across each face, softened towards the horizon.
  vec2 bays=xy*vec2(.524,.318);
  vec2 st=fract(bays);
  float state=fract(52.8*fract(dot(floor(bays)+floor(P.xz*.053),vec2(.06711,.00584))));
  vec3 pane=mix(vec3(.095,.132,.167),vec3(.53,.57,.61),.64*state+.36*st.y);
  pane=mix(pane,vec3(1.,.767,.44),step(.876,state));
  col=albedo*(.54+.085*n.x+.08*max(0.,n.z)+.47*max(0.,dot(sun,n)));
  #ifdef CITY
    float edge=min(.32,fwidth(bays.y)*.77+.008);
    float window=(1.-smoothstep(.258-edge,.258+edge,abs(st.x-.5)))*(1.-smoothstep(.293-edge,.293+edge,abs(st.y-.48)));
    col*=.84+.16*smoothstep(.024,.06,st.y);
    col=mix(col,pane*vec3(.97,.815,.7),window*step(a.y,.5));
    col+=.044*step(st.x,.13)*step(a.y,.5);
    col*=.89+.15*texture2D(grain,xy*.25).r;
    col*=1.-.35*window*(step(abs(st.x-.5),.024)+step(abs(st.y-.48),.014));
    col*=1.-.34*step(st.y,.21)*step(.14,st.y)*step(abs(st.x-.5),.281);
  #endif
  float veil=1.-exp(-.0053*max(0.,dist-16.));
  vec3 air=mix(vec3(.989,.706,.505),vec3(.665,.646,.72),smoothstep(.04,.38,dir.y));
  col=mix(col,air,veil);
  col+=vec3(1.,.57,.21)*pow(align,75.)*.19;
 #else
 vec3 g=texture2D(grain,xy*.33).rgb;
 float detail=texture2D(grain,xy*4.7).g-.5;
 vec3 pore=texture2D(grain,xy*17.).rgb;
 float fine=pore.g-.5;
 float macro=1.-smoothstep(.3,1.6,dist);
 if(tiling>.6&&tiling<.7){
   vec2 uv=vec2(xy.x,xy.y*13.);
   uv.y+=texture2D(grain,xy*.9).r*.42;
   float fiber=texture2D(grain,uv*1.75).r;
   albedo*=.74+fiber*.54;
   if(a.y>.88 && P.y>4.069 && abs(mod(P.y-4.10+.001,3.15)-.001)<.002 && (P.x< -4.||P.x>15.35)){
     vec2 st=vec2(xy.x/1.81,xy.y/.152);
     st.x+=.319*floor(st.y);
     float joint=max(abs(fract(st.y)-.5),abs(fract(st.x)-.5)*.968);
     float fade=1.-smoothstep(.5,7.,dist);
     albedo*=(1.+.083*sin(floor(st.x)*25.+floor(st.y)*36.123))*(1.-.304*smoothstep(.474,.50,joint)*fade);
   }
 }else{
   albedo*=1.+macro*((pore.b-.5)*.27+detail*.17+fine*.22);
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
 // Two more octaves appear below finger scale. Sample in world space
 // and let the texture footprint filter the weave as the player moves.
 if(dist<.19){
  float close=1.-smoothstep(.027,.19,dist);
  vec2 fiber=tiling>.6 && tiling<.7 ? vec2(.2,2.5):vec2(1.);
  vec3 grain1=texture2D(grain,xy*fiber*61.).rgb;
  vec3 grain2=texture2D(grain,xy*236.).rgb;
  float pit=smoothstep(.708,.86,.67*grain1.b+.33*grain2.r);
  float tooth=dot(grain2-.5,vec3(.23,.18,.23));
  albedo*=1.+close*((grain1.b-.5)*.29+tooth-.39*pit);
  n=normalize(n+close*(grain2-.5)*.24);
 }
 float shade=shadowAt(P+n*.012);
 float direct=max(0.,dot(n,sun));
 float groundY=(P.x>1.65&&P.x<9.65)?-.12:0.;
 bool elevated=P.y>4.07&&(P.x< -4.||P.x>15.35);
 float deck=4.1+3.15*clamp(floor((P.y-4.065)/3.15),0.,2.);
 float rise=P.y-(elevated?deck:groundY);
 vec2 floorUV=(P.xz+vec2(16.,24.))/vec2(44.,42.);
 float ao=!elevated?texture2D(aoTex,floorUV).r:deck<7.?texture2D(upperAO,floorUV).r:deck<10.?texture2D(thirdAO,floorUV).r:texture2D(fourthAO,floorUV).r;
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
 float inside=smoothstep(-.54,.91,depth)*(1.-smoothstep(13.42,13.58,P.y));
 // The edge of the street shadow map is open sky. Deep inside a
 // building outside that map only the windows admit direct sunlight.
 shade*=1.-inside*smoothstep(.45,2.1,depth);
 vec3 amb=mix(vec3(.35,.25,.22),vec3(.685,.735,.83),up);
 amb*=1.-.19*nearFloor*(1.-up);
 amb=mix(amb,vec3(.146,.119,.112)+vec3(.137,.154,.185)*up,inside);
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
 amb+=warm*(lamp+micro*.79);
 amb+=vec3(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4);
 vec3 irradiance=amb+vec3(1.29,.99,.59)*shade*(.08+.92*direct);
 bool burrow=P.y<.24 && P.x< -11.04 && P.x> -11.98 && abs(P.z-4.46)<1.52;
 float spec=pow(max(0.,dot(n,normalize(sun-dir))),28.)*shade;
 #ifdef LEAF
  irradiance=vec3(.65,.55,.45)+vec3(.67,.57,.35)*shade;
 #endif
 #ifdef PETAL
  irradiance=vec3(.75,.7,.58)+vec3(.59,.49,.33)*shade*(.4+abs(dot(n,sun))*.6)+warm*.16*U.y;
 #endif
 #ifdef GLOW
  irradiance=vec3(1.32,1.15,.94);
  ao=1.;
 #endif
 #if defined(LABEL)||defined(SIGN)
  irradiance=mix(vec3(.9,.82,.73),vec3(1.17,1.04,.87),shade);
 #endif
 #ifdef CINEMA
  // A continuous loop of a cab riding through the city in the old cinema.
  vec2 film=U;
  float x=film.x+time*.087;
  float building=.18+.661*fract(sin(floor(x*10.)*3.671)*23.39);
  float facade=step(film.y,building);
  vec3 picture=mix(vec3(.98,.763,.484),vec3(.23,.148,.137),facade);
  if(fract(x*45.)>.53&&fract(film.y*15.)>.4&&film.y<building-.065)picture*=2.7;
  if(film.y<.196)picture=vec3(.183,.149,.151);
  if(film.y<.109&&film.y>.084&&fract(4.*film.x+time*.922)>.62)picture+=.47;
  vec2 taxi=vec2((film.x-.467-.174*sin(time)) *2.3,film.y-.245);
  if(abs(taxi.x)<.36&&abs(taxi.y)<.084||abs(taxi.x+.05)<.2&&abs(taxi.y-.122)<.086)picture=vec3(1.,.738,.183);
  if(length(vec2(abs(taxi.x)-.225,taxi.y+.087))<.073)picture=vec3(.09);
  gl_FragColor=vec4(picture*(.972+.027*cos(time*30.)),1.);return;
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
 #ifdef VITRINE
  float rim=pow(1.-abs(dot(dir,n)),3.);
  float street=1.-smoothstep(-.08,.3,max(-cameraPosition.x-4.,cameraPosition.x-15.35));
  float alpha=mix(.057+.28*rim,.53+.32*rim,street)+.052*g.r;
  vec3 normal=normalize(n+.004*(g-.5));
  vec3 reflected=mix(vec3(.915,.647,.378),vec3(.453,.607,.693),smoothstep(-.1,.66,dir.y));
  float blinds=step(.53,fract((P.z+dir.z*13.)*.311))*step(.44,fract((P.y+dir.y*14.)*.4));
  if(captured)reflected=mix(reflected,textureLod(streetscape,reflect(dir,normal),.61).rgb,.97);
  gl_FragColor=vec4(reflected*(1.08-.12*blinds),alpha);
  return;
 #endif
 col=albedo*irradiance*mix(.32,1.,ao)+spec*vec3(.27,.205,.14);
 col*=1.+(g.r-.5)*.21+(g.g-.5)*.071+detail*.12+fine*.085;
 #ifdef GROUND
  float wet=smoothstep(.56,.775,g.r+.058*g.b+detail*.065);
  float gleam=pow(max(0.,dot(reflect(dir,n),sun)),22.);
  col*=1.-.29*wet;
  col+=wet*(.11+.21*pow(1.-max(0.,-dir.y),4.))*vec3(.87,.85,.81)*ao;
  if(wet>.01 && cameraPosition.y>.25 && a.y>.8){
    vec2 jitter=(g.gb+vec2(fine,detail)-.5)*.006;
    vec3 reflected=texture2D(wetImage,gl_FragCoord.xy/resolution+jitter).rgb;
    col=mix(col,reflected,wet*ao*(.16+.65*pow(1.-max(0.,-dir.y),3.))*smoothstep(.26,.7,cameraPosition.y));
  }
  col+=shade*(.18+wet)*gleam*(.6+.75*g.g)*vec3(1.,.68,.38);
 #endif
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
  if(captured&&P.y>.25){
   vec3 surroundings=textureLod(streetscape,reflect(dir,n),1.77).rgb;
   col=col*(.79+.32*surroundings)+surroundings*surroundings*(.15+.46*fresnel);
  }
 #endif
 #ifndef GLOW
  col*=mix(1.,burrow?.56:.716,inside);
  if(P.y<-.0001 && depth>6.95 && depth<7.85){
    float band=fract((P.z+.083)*3.);
    float shine=exp(-abs(band-.5)*6.);
    float edge=smoothstep(-.15,-.109,P.y);
    vec3 bounce=mix(vec3(.128,.106,.11),vec3(.37,.211,.106),shine);
    col=albedo*(bounce+vec3(.197,.155,.136)*edge)*(.76+.39*g.g);
  }
 #endif
 float fog=1.-exp(-.006*max(0.,dist-5.));
 col=mix(col,vec3(1.,.77,.57),fog);
 #endif
 col+=vec3(1.,.62,.24)*pow(align,19.)*.15*smoothstep(0.,14.,dist);

 col*=exposure;
 #if !defined(CITY) && !defined(LEDGE) && !defined(GLOW)
  // Preserve detail in the plaster close to a fixture.
  if(depth>.18 && P.y>0.)col=min(col,.73)+.27*(1.-exp(-max(col-.73,0.)/.27));
 #endif
 gl_FragColor=vec4(col,1.);
}`;
export function material(map, mode = 'lit') {
  return new T.ShaderMaterial({
    transparent: mode === 'vitrine',
    depthWrite: mode !== 'vitrine',
    uniforms: {
      ...common,
      diffuseTex: { value: textures[map] },
      tiling: { value: { brick: 0.38, wood: 0.67, road: 0.21, stone: 0.5 }[map] || 0 },
    },
    defines: { [mode.toUpperCase()]: 1 },
    vertexShader: vert,
    fragmentShader: frag,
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
      c.scale(w / 44, -h / 42);
      c.translate(16, 24);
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
  common.aoTex.value = floorShadows(0, 2048);
  common.upperAO.value = floorShadows(floors[1], 1024);
  common.thirdAO.value = floorShadows(floors[2], 1024);
  common.fourthAO.value = floorShadows(floors[3], 1024);
  const mats = new Map();
  for (const { kind, map, mode, count, pages, drivers, room } of batches.values()) {
    const key = map + mode;
    if (!mats.has(key)) mats.set(key, material(map, mode));
    const m = new T.InstancedMesh(shapes[kind], mats.get(key), count);
    if (!room && mode !== 'ground' && kind !== 'pebble' && mode !== 'vitrine') m.layers.enable(1);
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
    m.computeBoundingSphere();
    scene.add(m);
  }
  batches.clear();
  scene.background = new T.Color(0x95b7ce);
  common.baking.value = true;
  renderer.setRenderTarget(shadow);
  renderer.render(scene, sunEye);
  renderer.setRenderTarget(null);
  common.baking.value = false;
  common.shadowMapTex.value = shadow.depthTexture;
}
// Capture the finished street once for glossy paint, steel and shop glass.
export function reflections() {
  const env = new T.WebGLCubeRenderTarget(256, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const camera = new T.CubeCamera(0.125, 395, env);
  camera.position.set(5.6, 1.81, -0.2);
  camera.update(renderer, scene);
  common.streetscape.value = env.texture;
  common.captured.value = true;
}
// A reduced-resolution planar pass is shared by all wet patches. The projection
// stays registered while the observer walks, turns and changes height.
const photograph = cameraPass(renderer, eye, sun, shadow, common.sunMatrix.value);

const wet = new T.WebGLRenderTarget(512, 320);
const frustum = new T.Frustum(),
  viewProj = new T.Matrix4();
export function draw(t) {
  common.time.value = t;
  common.exposure.value = adapt(eye.position);
  windClocks(t);
  renderer.getDrawingBufferSize(common.resolution.value);
  eye.updateMatrixWorld();
  const camera = eye.position;
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
  for (const s of sections) {
    const inside =
      Math.abs(camera.z - s.z) <= 5.1 && ((s.x < 0 && camera.x < -3.8) || (s.x > 0 && camera.x > 15.15));
    const roomX = Math.max(-4 - camera.x, camera.x - 15.35);
    const sameSide = Math.sign(camera.x - 5.6) === Math.sign(s.x);
    const visible =
      (inside &&
        (s.level === 'stairs' || (camera.y >= s.front.min.y - 0.1 && camera.y <= s.front.max.y + 0.1))) ||
      ((!sameSide || roomX < 0.2) && frustum.intersectsBox(s.front));
    for (const m of s.meshes) m.visible = visible;
  }
  if (eye.position.y > 0.25 && camera.x > -10.8 && camera.x < 22.15) {
    common.wetImage.value = null;
    common.mirror.value = true;
    eye.layers.set(1);
    renderer.setRenderTarget(wet);
    renderer.render(scene, eye);
    eye.layers.set(0);
    renderer.setRenderTarget(null);
    common.mirror.value = false;
    common.wetImage.value = wet.texture;
  }
  photograph(scene, common.resolution.value);
}
