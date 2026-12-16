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
  eye = new T.PerspectiveCamera(66, 1, 0.02, 230);
export const renderer = new T.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  canvas: document.querySelector('#view'),
});
export const textures = {},
  image = {};
export function canvas(name, w, h, paint, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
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
export function crop(name, parent, x, y, w, h) {
  const img = image[parent];
  return canvas(name, w, h, (c) => c.drawImage(img, x, y, w, h, 0, 0, w, h));
}
const batches = new Map();
export const shapes = {
  box: new T.BoxGeometry(),
  plane: new T.PlaneGeometry(),
  ball: new T.SphereGeometry(0.5, 12, 8),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 7),
  cap: new T.CylinderGeometry(0.32, 0.5, 1, 20),
};
const frame = new T.Matrix4(),
  q = new T.Quaternion(),
  euler = new T.Euler();
function matrix(x, y, z, rx, ry, rz, w = 1, h = 1, d = 1) {
  return new T.Matrix4().compose(V(x, y, z), q.setFromEuler(euler.set(rx, ry, rz, 'YXZ')), V(w, h, d));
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
  const m = frame.clone().multiply(matrix(x, y, z, rx, ry, rz, w, h, d));
  const id = [kind, map, mode].join(':');
  if (!batches.has(id)) batches.set(id, { kind, map, mode, items: [] });
  const rgb = new T.Color(col).convertLinearToSRGB();
  batches.get(id).items.push([m, rgb]);
}
export const box = (x, y, z, w, h, d, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('box', x, y, z, w, h, d, c, map, rx, ry, rz, mode);
export function wall(x, y, z, w, h, d, c, map) {
  box(x, y, z, w, h, d, c, map);
  solid(x, y, z, w, h, d);
}
export const pole = (x, y, z, r, h, c, map, mode) =>
  add('pole', x, y, z, r * 2, h, r * 2, c, map, 0, 0, 0, mode);
export const ball = (x, y, z, w, h, d, c, map, mode) =>
  add('ball', x, y, z, w, h, d, c, map, 0, 0, 0, mode);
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
const shadowSize = 3072,
  shadow = new T.WebGLRenderTarget(shadowSize, shadowSize);
shadow.depthTexture = new T.DepthTexture(shadowSize, shadowSize, T.UnsignedIntType);
const sun = V(0.45, 0.395, -1).normalize(),
  sunEye = new T.OrthographicCamera(-23, 23, 21, -21, 1, 102);
sunEye.position
  .copy(sun)
  .multiplyScalar(58)
  .add(V(1, 1, -3));
sunEye.lookAt(1, 1, -3);
sunEye.updateMatrixWorld();
const common = {
  mirror: { value: false },
  wetImage: { value: null },
  resolution: { value: new T.Vector2() },
  sun: { value: sun },
  sunMatrix: {
    value: new T.Matrix4().multiplyMatrices(sunEye.projectionMatrix, sunEye.matrixWorldInverse),
  },
  shadowMapTex: { value: null },
  grain: { value: null },
  aoTex: { value: null },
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
uniform sampler2D diffuseTex,shadowMapTex,grain,aoTex,detailAO;
uniform float tiling,time;
uniform bool baking;
uniform bool mirror;
uniform sampler2D wetImage;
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
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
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
 #ifdef SKY
  col=mix(albedo,vec3(.5843,.7176,.8078),smoothstep(.79,1.,U.y));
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
 }else{
   albedo*=1.+macro*((pore.b-.5)*.27+detail*.17+fine*.22);
 }
 float shade=shadowAt(P+n*.012);
 float direct=max(0.,dot(n,sun));
 float groundY=(P.x>1.65&&P.x<9.65)?-.12:0.;
 float rise=P.y-groundY;
 float ao=texture2D(aoTex,(P.xz+vec2(14.,23.))/vec2(30.,40.)).r;
 ao=mix(ao,1.,smoothstep(.0,.66,rise));
 if(rise<.064&&P.x< -2.2){
   vec2 offset=P.x< -6.? vec2(9.6,-2.4):vec2(4.,7.5);
   vec2 p=(P.xz+offset)/2.;
   if(min(p.x,p.y)>=0.&&max(p.x,p.y)<=1.){
     p.x=.5*p.x+step(-6.,P.x)*.5;
     ao*=mix(texture2D(detailAO,p).r,1.,smoothstep(.0,.047,rise));
   }
 }
 float nearFloor=1.-smoothstep(0.,.5,rise);
 float up=.5+.5*n.y;
 float inside=1.-smoothstep(-6.,-3.6,P.x);
 float shop=inside*(1.-smoothstep(3.9,5.3,abs(P.z-2.)))*(1.-smoothstep(3.4,4.1,P.y));
 vec3 amb=mix(vec3(.34,.25,.2),vec3(.67,.72,.82),up);
 amb*=1.-.23*nearFloor*(1.-up);
 amb=mix(amb,vec3(.63,.44,.29),shop);
 vec3 warm=vec3(1.,.59,.25);
 float lamp=0.;
 for(int i=0;i<3;i++){
  vec3 v=P-vec3(-5.7,2.5,float(i)*3.-1.);
  lamp+=1.5/(1.+dot(v,v))*(.3+.7*max(0.,dot(n,-normalize(v))));
 }
 float micro=0.;
 vec3 m=P-vec3(-8.72,.155,3.4);
 micro+=.044/(.011+dot(m,m));
 m=P-vec3(-2.93,.16,-6.5);
 micro+=.045/(.012+dot(m,m));
 m=P-vec3(12.9,.13,-1.);
 micro+=.033/(.012+dot(m,m));
 for(int i=0;i<2;i++){
  m=P-vec3(-9.12,.106,3.4+(float(i)-.5)*.82);
  micro+=.014*(.4+.6*max(0.,dot(n,-normalize(m))))/(.004+dot(m,m));
 }
 amb+=warm*(lamp+micro*1.3);
 amb+=vec3(.11,.075,.042)*nearFloor*max(0.,1.-dist*.4);
 vec3 irradiance=amb+vec3(1.29,.99,.59)*shade*(.08+.92*direct);
 float spec=pow(max(0.,dot(n,normalize(sun-dir))),28.)*shade;
 #ifdef LEAF
  irradiance=vec3(.65,.55,.45)+vec3(.67,.57,.35)*shade;
 #endif
 #ifdef CARD
  irradiance=mix(vec3(.82,.77,.73),vec3(1.15,1.06,.95),shade);
  ao=max(ao,.93);
 #endif
 #ifdef GLOW
  irradiance=vec3(1.32,1.15,.94);
  ao=1.;
 #endif
 #ifdef LABEL
  irradiance=mix(vec3(.9,.82,.73),vec3(1.17,1.04,.87),shade);
 #endif
 #ifdef VITRINE
  float rim=pow(1.-abs(dot(dir,n)),3.);
  float alpha=.08+.32*rim+.05*g.r;
  gl_FragColor=vec4(mix(tex.rgb,vec3(.67,.73,.76),.28),alpha);
  return;
 #endif
 col=albedo*irradiance*mix(.32,1.,ao)+spec*vec3(.27,.205,.14);
 col*=1.+(g.r-.5)*.21+(g.g-.5)*.071+detail*.12+fine*.085;
 #ifdef GROUND
  float wet=smoothstep(.57,.705,g.r+.058*g.b+detail*.065);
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
  col+=pow(max(0.,dot(reflect(dir,n),sun)),4.)*warm*.48;
 #endif
 #ifdef METAL
  float fresnel=pow(1.-abs(dot(n,dir)),3.);
  col+=vec3(.21,.15,.13)*fresnel+smoothstep(.63,.82,g.r)*vec3(.07,.039,.018);
  col+=pow(max(0.,dot(reflect(dir,n),sun)),18.)*warm*.76;
 #endif
 float fog=1.-exp(-.008*max(0.,dist-5.));
 col=mix(col,vec3(1.,.77,.57),fog);
 #endif
 col+=vec3(1.,.62,.24)*pow(align,19.)*.33*smoothstep(0.,14.,dist);
 #ifdef SKY
  col+=vec3(1.,.77,.43)*pow(align,120.)*1.14*(1.-smoothstep(.87,1.,U.y));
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
  // Dense ambient occlusion is needed only in the two smallest rooms.
  common.detailAO.value = canvas('detailAO', 2048, 1024, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.translate(0, h);
    c.scale(512, -512);
    for (const [x, z, a, b] of contacts) {
      c.save();
      c.translate(x + (x < -6 ? 9.6 : 6), z + (x < -6 ? -2.4 : 7.5));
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
  common.aoTex.value = canvas('ao', 1536, 2048, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.translate(0, h);
    c.scale(w / 30, -h / 40);
    c.translate(14, 23);
    for (const { min, max } of solids) {
      if (min.y > 0.85) continue;
      const pad = Math.max(0.01, min.y * 0.42);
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
  const mats = new Map();
  for (const { kind, map, mode, items } of batches.values()) {
    const key = map + mode;
    if (!mats.has(key)) mats.set(key, material(map, mode));
    const m = new T.InstancedMesh(shapes[kind], mats.get(key), items.length);
    if (mode !== 'ground' && kind !== 'pebble') m.layers.enable(1);
    items.forEach(([tr, c], i) => {
      m.setMatrixAt(i, tr);
      m.setColorAt(i, c);
    });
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
// A reduced-resolution planar pass is shared by all wet patches. The projection
// stays registered while the observer walks, turns and changes height.
const wet = new T.WebGLRenderTarget(512, 320);
const previous = new T.Matrix4();
export function draw(t) {
  common.time.value = t;
  renderer.getDrawingBufferSize(common.resolution.value);
  eye.updateMatrixWorld();
  if (eye.position.y > 0.25 && !eye.matrixWorld.equals(previous)) {
    previous.copy(eye.matrixWorld);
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
  renderer.render(scene, eye);
}
