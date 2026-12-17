import * as T from 'three';
import { box, add, pi, shapes, group } from './render.js';

// Beyond the Village the same real metre would otherwise need to resolve
// both a 1953 token and a tower several kilometres away. Let each vertex
// keep its world direction and angular size, but fit the outer districts
// into the back of the perspective depth range. Also works in reflections.
export const farPosition = `
#if defined(TENEMENT)||defined(CURTAINWALL)||defined(CROWN)
 vec3 along=P-cameraPosition;
 float d=length(along);
 float q=max(d-110.,0.);
 float reach=min(d,110.+300.*q/(q+381.));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+along*(reach/d),1.);
#endif
`;
export const cityLight = `
#if defined(TENEMENT)||defined(CURTAINWALL)||defined(CROWN)||defined(CITY)||defined(LEDGE)
 if(baking)discard;
 vec3 v=P-cameraPosition;
 float D=length(v);
 vec3 ray=v/D, n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 float west=dot(ray,sun);
 float facing=max(0.,dot(sun,n));
 vec2 xy=a.y>.79 ? P.xz : a.x>a.z? vec2(P.z,P.y) : P.xy;
 float top=smoothstep(.74,.87,a.y);
 float tone=fract(57.471*dot(C,vec3(.448,.823,.175)));
 float sideLight=.86+.14*n.z;
 float hour=smoothstep(3.,16.43,P.y);
 vec3 shade=vec3(.451,.441,.504)*sideLight;
 vec3 gold=vec3(1.167,.781,.451);
 vec3 hue=C*(shade+gold*facing*(.15+.755*hour));
 hue*=.86+.14*smoothstep(0.,6.,P.y);
 #if defined(CITY)||defined(TENEMENT)||defined(CURTAINWALL)
   vec2 cell=vec2(xy.x*(tone<.35?.476:tone<.73?.557:.43),xy.y*.315);
   #ifdef CURTAINWALL
    cell=xy*vec2(.373,.247);
   #endif
   vec2 st=fract(cell);
   vec2 grad=fwidth(cell);
   vec2 aa=min(vec2(.27),.743*grad+.003);
   float faint=smoothstep(.33,1.42,max(grad.x,grad.y));
   vec2 grid=floor(cell);
   float state=fract(52.8*fract(dot(grid+floor(P.xz*.028),vec2(.06711,.00584))));
   vec3 mirror=reflect(ray,n);
   float hot=clamp(dot(mirror,sun),.0,1.);
   float y=mix(.3,1.,smoothstep(-.07,.3,mirror.y));
   vec3 glass=mix(vec3(.227,.263,.319),vec3(.718,.677,.62),y);
   glass+=vec3(.55,.373,.21)*pow(hot,21.);
   float human=(1.-faint)*step(.885+.092*tone,state);
   vec3 placed=vec3(1.,.716,.391);
   #ifdef CURTAINWALL
    // One broad reflection runs up the tower, disturbed by the seams
    // between panes and by uneven reflectance in different storeys.
    vec3 cobalt=vec3(.226,.305,.424);
    hue=mix(C*.481,cobalt,.27)+.19*facing*gold;
    hue+=.26*glass*y;
    hue+=vec3(1.,.683,.383)*(.52*pow(hot,32.)+.68*pow(hot,420.));
    hue*=.891+.145*U.x+.069*U.y;
    hue+=.039*(state-.5)*(1.-faint);
    hue*=1.-.277*(1.-faint)*(1.-smoothstep(.036,.126,st.y));
    hue+=.052*(1.-smoothstep(.023,.046,st.x))*(1.-faint);
    hue=mix(hue,placed,.63*human);
   #else
    float xRadius=mix(.218,.337,tone);
    vec2 window=1.-smoothstep(vec2(xRadius,.281)-aa,vec2(xRadius,.281)+aa,abs(st-.5));
    vec3 frame=vec3(.123,.149,.182);
    float sash=(1.-smoothstep(.017,.028,abs(st.x-.5)))+(1.-smoothstep(.011,.025,abs(st.y-.49)));
    vec3 pane=mix(frame,glass,(.136+.41*state+.12*st.y)*(.83+.17*facing));
    pane=mix(pane,placed,human*(.66+.34*st.y));
    float detail=(1.-faint)*(1.-top);
    pane*=1.-.26*sash*detail;
    float band=step(st.y,.224)*step(.15,st.y)*step(abs(st.x-.5),xRadius+.043);
    hue=mix(hue,pane,window.x*window.y*(1.-top)*mix(1.,.55,faint));
    hue*=1.-.22*band*detail;
    hue+=.038*step(st.x,.093)*detail;
    hue*=.86+.211*texture2D(grain,xy*.24).r;
    // Dust, lintels and eroded mortar break up the painted piers.
    if(D<83.){
      vec2 bricks=xy*vec2(4.49,13.27);
      bricks.x+=mod(floor(bricks.y),2.)*.5;
      vec2 f=fract(bricks);
      float grit=.079*(fract(52.981*fract(dot(floor(bricks),vec2(.1518,.06848))))-.46);
      float joint=(1.-smoothstep(.023,.11,min(f.x,f.y)))*(1.-smoothstep(.23,.771,max(fwidth(bricks.x),fwidth(bricks.y))));
      hue+=((.063*joint+grit*.47)*(1.-window.x*window.y))*(1.-smoothstep(10.,56.,D));
      float sill=(1.-step(.031,abs(st.y-.192)))*step(abs(st.x-.5),xRadius+.041);
      float hood=(1.-step(.036,abs(st.y-.802)))*step(abs(st.x-.5),xRadius+.061);
      hue+=detail*(sill+.71*hood)*vec3(.11,.082,.059);
      hue*=1.-.26*detail*window.x*window.y*smoothstep(.657,.79,st.y);
    }
    hue=mix(hue,vec3(.193,.178,.177)+.043*facing,top*.69);
   #endif
 #endif
 // Distant roofs lose the red channel into the air first. A backlit
 // silhouette remains legible beneath the glow around the setting sun.
 float slope=clamp(.59+.61*west,0.,1.);
 float nearVeil=.345*(1.-exp(-max(0.,D-18.)*.018));
 float farVeil=(1.-exp(-.000226*max(0.,D-115.)))*.851;
 float veil=nearVeil+farVeil*(1.-nearVeil);
 vec3 haze=mix(vec3(.611,.669,.803),vec3(1.,.717,.517),slope);
 haze=mix(haze,vec3(.477,.542,.68),.73*smoothstep(.017,.229,ray.y));
 hue=mix(hue,haze,veil*(1.-.16*smoothstep(79.,170.,P.y)));
 hue+=vec3(1.,.636,.321)*(.068*pow(max(0.,west),14.)+.265*pow(max(0.,west),145.))*(.36+.64*veil);
 gl_FragColor=vec4(hue*mix(1.,exposure,.26),1.);
 return;
#endif
`;

const brick = [0xbf8674, 0x9c5943, 0x96725d, 0xe2b897, 0xb68876, 0x9c7364, 0xdfc9ac, 0x8e5341, 0xd6b58d];
const blue = [0x6186a1, 0x7591ab, 0x8797a5, 0x505867, 0x6a7a8a, 0xcbbaa3];
const bright = 0xe0c29c,
  slate = 0x594c46;
const paint = (x, z, w, d, h, c, mode = 'tenement', base = 0, kind = 'box') =>
  add(kind, x, base + h / 2, z, w, h, d, c, 'white', 0, 0, 0, mode);
const cap = (x, z, w, d, h, c, y = 0, kind) => paint(x, z, w, d, h, c, 'crown', y, kind);

function form(kind, lower, upper) {
  // Independent facets let the glass on alternate sides pick up the sunset.
  const vertices = [],
    uv = [];
  function face(a, b, c) {
    vertices.push(...a, ...b, ...c);
    uv.push(0, 0, 1, 0, 0.5, 1);
  }
  const p = lower.map(([x, z]) => [x, -0.5, z]);
  const t = upper.map(([x, z]) => [x, 0.5, z]);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    face(p[i], t[i], p[j]);
    face(p[j], t[i], t[j]);
    face(t[i], [0, 0.5, 0], t[j]);
  }
  const g = (shapes[kind] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
}
function landmarks() {
  const footprint = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  form(
    'oneWorld',
    footprint.flatMap((x) => [x, x]),
    [
      [-0.49, 0],
      [0, -0.49],
      [0, -0.49],
      [0.49, 0],
      [0.49, 0],
      [0, 0.49],
      [0, 0.49],
      [-0.49, 0],
    ],
  );
  form('yards', footprint, [
    [-0.436, -0.424],
    [0.386, -0.5],
    [0.503, 0.403],
    [-0.411, 0.503],
  ]);
  const pts = shapes.yards.attributes.position;
  for (let i = 0; i < pts.count; i++) if (pts.getY(i) > 0.4) pts.setY(i, 0.509 - 0.261 * (0.5 + pts.getX(i)));
  shapes.yards.computeVertexNormals();

  // Herald Square, north-east of Hudson: limestone piers, setbacks, lantern.
  group(1241, 0, -1932, -0.278, () => {
    let y = 0;
    for (const [w, d, h] of [
      [129, 80, 56],
      [94, 75, 29],
      [87, 69, 32],
      [74, 55, 47],
      [61, 49, 138],
      [49, 43, 17],
      [32, 31, 11],
      [22, 21, 16],
    ]) {
      paint(0, 0, w, d, h, 0xb59276, 'tenement', y);
      for (let i = -4; i <= 4; i++) cap(i * w * 0.1135, 0, w * 0.032, d + 2.2, h + 1.2, bright, y);
      for (let i = -2; i <= 2; i++) cap(0, i * d * 0.183, w + 2, d * 0.043, h + 0.9, 0xceac89, y);
      cap(0, 0, w + 1, d + 1, 1.74, 0xffdfb8, y + h - 1.671);
      y += h;
    }
    for (let [w, h] of [
      [14, 17],
      [11, 16],
      [7, 25],
      [3, 38],
      [1.8, 12],
    ]) {
      cap(0, 0, w, w, h, w > 6 ? bright : 0x694a32, y, 'pole');
      y += h;
    }
  });
  // North from the crosswalk are the angular towers of Hudson Yards.
  for (const [x, z, w, d, h, rotation] of [
    [-156, -1942, 91, 76, 388, 0.44],
    [3, -2027, 84, 89, 327, -0.234],
    [-75, -2121, 70, 64, 281, 0.082],
    [-296, -2016, 88, 75, 296, 2.31],
    [175, -2169, 64, 59, 323, 0.87],
  ]) {
    group(x, 0, z, rotation, () => {
      paint(0, 0, w, d, h, 0x738da3, 'curtainwall', 0, 'yards');
      if (h === 388) {
        cap(36, 13, 62, 37, 7, 0x9eabb3, 285);
        cap(0, 0, 9, 13, 45, 0xa08470, h - 63);
      }
    });
  }
  // Downtown: a single faceted tower rises to a radio antenna.
  group(-171, 0, 2462, 0.142, () => {
    paint(0, 0, 72, 72, 59, 0x71859a, 'curtainwall');
    paint(0, 0, 72, 72, 358, 0x557fa3, 'curtainwall', 59, 'oneWorld');
    cap(0, 0, 47, 47, 7, 0xb0b9c3, 414, 'pole');
    for (let j = 0; j < 3; j++) cap(0, 0, 41 - j * 5, 41 - j * 5, 1.8, 0x687985, 416 + 6 * j, 'pole');
    cap(0, 0, 5.8, 5.8, 83, 0xa5a095, 417, 'pole');
    cap(0, 0, 2.2, 2.2, 41, 0x46414a, 500, 'pole');
    paint(139, -27, 69, 74, 317, 0x68869c, 'curtainwall');
    paint(131, -27, 47, 59, 53, 0x667581, 'curtainwall', 300);
    paint(226, 168, 64, 63, 292, 0x8b939e, 'curtainwall');
    paint(-179, 144, 62, 62, 228, 0x63728a, 'curtainwall');
  });
}
export function distantTank(x, z, h, close) {
  let k = close ? 'ledge' : 'crown';
  const beam = (u, y, v, w, H, d, c = 0x39312f, kind = 'box') =>
    paint(x + u, z + v, w, d, H, c, k, h + y, kind);
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      beam(0.934 * s, 0.24, 0.932 * t, 0.151, 2.51, 0.151);
      if (close) box(x + 0.934 * s, h + 1.411, z, 0.079, 0.083, 3.012, 0x373132, 'white', 0, t * 0.889, 0, k);
    }
    beam(0.949 * s, 2.677, 0, 0.213, 0.179, 3.27);
    beam(0, 0.173, s * 0.948, 3.36, 0.172, 0.326);
  }
  beam(0, 0, 0, 0.302, 2.821, 0.312, 0x8b8177, 'pole');
  beam(0, 2.841, 0, 3.359, 3.647, 3.359, 0x7c6958, 'pole');
  for (let m = 0; m < 6; m++) beam(0, 2.981 + 0.661 * m, 0, 3.408, 0.066, 3.408, 0x352f2e, 'pole');
  beam(0, 6.446, 0, 3.624, 0.729, 3.624, 0x463938, 'tankCap');
  beam(0, 7.161, 0, 0.156, 0.388, 0.156, 0x624f3c, 'pole');
}
export function horizon() {
  shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
  landmarks();
  let seed = 76325;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  // Neighbouring blocks, garden gaps and roof canyons. Preserve the
  // sightlines to the new construction by the river and downtown.
  for (let side of [-1, 1]) {
    for (let j = 0; j < 12; j++)
      for (let k = -16; k <= 16; k++) {
        const x = 5.65 + side * (37 + j * 17.167 + 2.4 * r()),
          z = -2 + 13 * k + r() * 1.329;
        if ((j < 2 && Math.abs(k) <= 4 && (j === 0 || k !== 0)) || j % 4 === 3 || k % 5 === 3 || k % 5 === -3)
          continue;
        const h = 8.1 + 3.07 * Math.floor(r() * (j < 2 ? 3 : 5)),
          w = 13.44 + r() * 2.01,
          d = 11 + r();
        const color = pick(brick),
          style = j < 4 ? 'city' : 'tenement';
        paint(x, z, w, d, h + 0.26, color, style, -0.26);
        cap(x, z, w + 0.34, d + 0.24, 0.429, slate, h);
        if (r() < 0.79) cap(x + w * 0.2, z + d * 0.215, 4.22, 4.66, 2.248, 0x9e7966, h);
        if (r() < 0.137) {
          distantTank(x - w * 0.23, z - d * 0.19, h, j < 3);
        } else if (r() < 0.45) {
          for (let m = 0; m < 3; m++)
            cap(x - w * 0.4, z + d * 0.231 - 0.43 * m, 0.371, 0.371, 1.232 + r(), 0x754839, h + 0.39, 'pole');
        }
      }
  }
  // Layer the districts by distance, then group commercial towers instead
  // of scattering spires uniformly in every direction. Leave river space west.
  for (let j = 0; j < 8; j++) {
    const qty = j < 3 ? 102 : 141;
    for (let k = 0; k < qty; k++) {
      const a = ((k + r() * 0.92) * pi * 2) / qty,
        distance = [244, 319, 404, 553, 748, 895, 1131, 1428][j] * (0.885 + 0.217 * r());
      const x = Math.sin(a) * distance,
        z = -Math.cos(a) * distance;
      const river = x < -0.46 * distance && j > 2;
      if (river || (j < 4 && Math.abs(x - 5.6) < 34)) continue;
      const height = (18 + r() ** 2 * (j < 2 ? 12 : 22) + j * 4) * (0.924 + 0.23 * r());
      const w = (13 + 0.048 * distance) * (0.61 + r() * 0.473),
        d = w * 0.778;
      const col = pick(brick);
      paint(x, z, w, d, height, col);
      if (r() < 0.55) paint(x, z, 0.761 * w, d * 0.692, 0.164 * height, col, 'tenement', height);
    }
  }
  const clusters = [
    // x, z, radius, buildings, max height
    [1240, -2324, 694, 97, 265],
    [-45, -2243, 692, 67, 223],
    [539, -1915, 255, 51, 201],
    [2127, -1633, 743, 115, 245],
    [2309, -7, 971, 83, 174],
    [221, 2735, 612, 68, 246],
    [-2866, 930, 967, 72, 221],
    [-2465, -1021, 721, 52, 161],
    [1766, 1767, 677, 53, 209],
  ];
  for (const [X, Z, radius, count, tall] of clusters) {
    for (let k = 0; k < count; k++) {
      const x = X + radius * (r() - 0.5) * 2,
        z = Z + radius * (r() - 0.5) * 2;
      const w = 31 + 55 * r(),
        h = 49 + (tall - 44) * r() ** 2;
      const glass = r() > 0.63,
        color = pick(glass ? blue : brick),
        style = glass ? 'curtainwall' : 'tenement';
      paint(x, z, w, w * 0.778, h, color, style);
      if (!glass && r() < 0.8) {
        paint(x, z, w * 0.786, w * 0.65, h * 0.133, color, style, h);
        if (r() < 0.53) cap(x, z, w * 0.5, w * 0.45, h * 0.067, color, h * 1.13);
        if (r() < 0.38) cap(x, z, 1.34, 1.34, h * 0.311, slate, h * 1.119);
      } else if (r() < 0.49) cap(x, z, w * 0.75, w * 0.614, 7.242, 0x65615d, h);
    }
  }
  // Ground beneath the neighbouring blocks and beyond the back yards.
  const ground = (x, z, w, d, h, c, y) => paint(x, z, w, d, h, c, 'ledge', y);
  for (let s of [-1, 1]) {
    ground(5.625 + s * 212, 0, 282, 599, 1, 0x5e5450, -1.251);
    // Leave the actual basement and yard footprints clear down to grade.
    ground(5.625 + s * 49.59, 0, 43.82, 38, 1, 0x5d5549, -1.213);
  }
  ground(5.625, 0, 754, 754, 2, 0x423f40, -10);
}
