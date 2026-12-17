// A character is assembled in millimetres. Each independently animated joint
// gets a single mesh, including its trims, laces, strands and buttons.
import * as T from 'three';
import { scene, eye, material, textures } from './render.js';

import { writer, phone, reader, typePage, paperMesh, writingTime } from './sidewalk.js';
export { furnishSidewalk } from './sidewalk.js';
const actors = [],
  neighbors = [];
const { sin, cos, PI, abs, max, min, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const bell = (v, w) => Math.exp(-(v * v) / (w * w));
const ink = 0x201b19,
  cream = 0xffedd3,
  leather = 0x512f22,
  brass = 0xc99651;
const tint = (a, s) => [((a >> 16) / 255) * s, (((a >> 8) & 255) / 255) * s, ((a & 255) / 255) * s];
class Brush {
  p = [];
  t = [];
  c = [];
  i = [];
  style = [];
  v(x, y, z, col, s = 1, mode = 0, u = 0, v = 0, alpha = 0) {
    this.p.push(x, y, z);
    this.c.push(...tint(col, s));
    this.t.push(u, v);
    this.style.push(mode, alpha);
  }
  // Make a closed ring from the previous two contours, including the seam.
  band(n) {
    const b = this.p.length / 3 - 2 * n;
    for (let j = 0; j < n; j++) {
      const i = b + j,
        k = b + ((j + 1) % n);
      this.i.push(i, k, i + n, k, k + n, i + n);
    }
  }
  loft(rows, c, mode = 0, n = 20, detail = 0) {
    rows.forEach(([y, w, d, x = 0, z = 0, b = 1], k) => {
      for (let j = 0; j < n; j++) {
        let a = (PI * 2 * j) / n;
        let e = detail * (sin(7 * a + 0.002 * y) + 0.3 * sin(15 * a - 0.003 * y));
        this.v(x + (w + e) * sin(a), y, z + (d + e) * cos(a), c, b * (1 + 0.013 * e), mode);
      }
      if (k) this.band(n);
    });
    // End faces have independent normals so they don't soften the last hem.
    for (const at of [0, rows.length - 1]) {
      let start = this.p.length / 3;
      const [y, w, d, x = 0, z = 0, b = 1] = rows[at];
      for (let j = 0; j < n; j++) {
        const a = ((at ? 1 : -1) * PI * 2 * j) / n;
        this.v(x + w * sin(a), y, z + d * cos(a), c, b, mode);
        if (j > 1) this.i.push(start, start + j - 1, start + j);
      }
    }
  }
  tube(a, b, r, c, r2 = r, n = 7) {
    let u = V(...b)
      .sub(V(...a))
      .normalize();
    let v = V(abs(u.x) > 0.8 ? 0 : 1, abs(u.x) > 0.8 ? 1 : 0, 0)
      .cross(u)
      .normalize();
    let w = u.clone().cross(v);
    for (let p of [a, b]) {
      let s = p === a ? r : r2;
      for (let j = 0; j < n; j++) {
        let t = (j * 2 * PI) / n,
          A = s * cos(t),
          B = s * sin(t);
        this.v(p[0] + A * v.x + B * w.x, p[1] + A * v.y + B * w.y, p[2] + A * v.z + B * w.z, c);
      }
    }
    this.band(n);
  }
  ell(x, y, z, w, h, d, c, rz = 0, n = 12, mode = 0) {
    const bands = Math.max(4, n / 2);
    for (let k = 0; k <= bands; k++) {
      const b = PI * (k / bands - 0.5);
      for (let j = 0; j < n; j++) {
        const a = (j * 2 * PI) / n;
        const dx = w * sin(a) * cos(b),
          dy = h * sin(b);
        this.v(
          x + cos(rz) * dx - sin(rz) * dy,
          y + sin(rz) * dx + cos(rz) * dy,
          z + d * cos(a) * cos(b),
          c,
          1,
          mode,
        );
      }
      if (k) this.band(n);
    }
  }
  flap(c, ...pts) {
    const b = this.p.length / 3;
    pts.forEach((p, i) => {
      this.v(...p, c);
      if (i >= 2) this.i.push(b, b + i - 1, b + i);
    });
  }
  mesh(parent, m, x = 0, y = 0, z = 0) {
    let geo = new T.BufferGeometry();
    for (const [name, a, n] of [
      ['position', this.p, 3],
      ['color', this.c, 3],
      ['uv', this.t, 2],
      ['kind', this.style, 2],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(a, n));
    geo.setIndex(this.i);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.layers.enable(1);
    parent.add(mesh);
    return mesh;
  }
}

function cloth(isSal) {
  const m = material('white');
  m.vertexColors = true;
  m.uniforms.portrait = { value: isSal ? textures.sal : textures.faces };
  m.vertexShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  attribute vec2 kind;
  uniform bool mirror;
  void main(){
    pigment=color;coord=uv;style=kind;local=position;
    world=(modelMatrix*vec4(position,1.)).xyz;
    norm=normalize(mat3(modelMatrix)*normal);
    vec3 p=world;
    if(mirror)p.y=-.035-p.y;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`;
  m.fragmentShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  uniform sampler2D grain,portrait,shadowMapTex;
  uniform vec3 sun;
  uniform mat4 sunMatrix;
  uniform bool mirror;
  void main(){
    if(mirror&&world.y<.026)discard;
    vec3 n=normalize(norm);
    vec3 v=normalize(cameraPosition-world);
    if(dot(n,v)<0.)n=-n;
    vec3 col=pigment;
    vec2 uv=vec2(local.x+.63*local.z, local.y);
    vec3 thread=texture2D(grain,uv*.0028).rgb;
    float tooth=texture2D(grain,uv*.009).g;
    if(style.x>.5&&style.x<1.5){
      // Fold the pattern around the sides of the shirt and sleeves.
      vec2 plaid=vec2(local.x+.48*local.z,local.y+4.*sin(.023*local.x))*0.059;
      vec2 deriv=max(vec2(.005),fwidth(plaid));
      vec2 checks=smoothstep(-deriv,deriv,sin(plaid));
      checks=mix(checks,vec2(.5),smoothstep(.35,2.6,deriv));
      col*=mix(vec3(.16,.17,.27),vec3(1.),(checks.x+checks.y)*.55);
      vec2 seam=1.-smoothstep(.03-deriv,.03+deriv,abs(abs(sin(plaid))-.18));
      seam*=1.-smoothstep(.04,.34,deriv);
      col*=1.-.36*max(seam.x,seam.y);
    }
    if(style.x>1.5&&style.x<2.5){
      // Facial albedo follows the mesh over the brow, nose and jaw.
      vec4 face=texture2D(portrait,coord);
      col=mix(col,face.rgb,face.a*style.y);
    }
    float nap=style.x>2.5?.18:.085;
    col*=1.+(thread.r-.5)*nap+(thread.g-.5)*nap+(tooth-.5)*.086;
    vec3 lightSpace=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
    float sky=0.;
    for(int i=0;i<9;i++){
      float a=float(i)*2.39996;
      vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)+.1)*.00046;
      sky+=step(lightSpace.z-.00089,texture2D(shadowMapTex,lightSpace.xy+d).r)/9.;
    }
    float lit=dot(n,sun);
    vec3 amb=mix(vec3(.48,.39,.32),vec3(.88,.9,.94),n.y*.5+.5);
    float inside=1.-smoothstep(-5.,-3.8,world.x);
    amb+=vec3(.07,.02,-.055)*inside;
    float key=max(dot(n,normalize(vec3(.32,.34,.74))),0.);
    float sheen=pow(1.-max(dot(n,v),0.),3.);
    vec3 warm=vec3(1.,.74,.48);
    col*=amb+warm*(key*.21+sky*max(lit,0.)*.86);
    col+=warm*(.15*sky+.04)*sheen;
    col=mix(col,vec3(.89,.71,.53),smoothstep(4.,45.,length(world-cameraPosition))*.38);
    gl_FragColor=vec4(col,1.);
  }`;
  return m;
}
// The x origin bisects the eyes, y=0 crosses both pupils, and the nose points
// in +z. A contour through the mandible and cranium shapes each section.
function portrait(b, id, skin, hair) {
  const sal = id === 6,
    woman = [0, 3, 5].includes(id);
  const sections = [
    [-118, 18, 22, 57],
    [-113, 32, 41, 43],
    [-98, 48, 61, 25],
    [-80, 63, 76, 7],
    [-52, 70, 89, -6],
    [-28, 76, 94, -9],
    [0, 76, 97, -13],
    [42, 79, 99, -13],
    [68, 71, 91, -15],
    [91, 51, 70, -18],
    [105, 25, 37, -19],
    [110, 0.1, 0.1, -20],
  ];
  const n = 56;
  for (let k = 0; k <= 44; k++) {
    const y = -118 + (228 * k) / 44;
    const i = sections.findIndex((s, j) => j && s[0] >= y);
    const a = sections[i - 1],
      d = sections[i];
    const fetch = (j) => a[j] + ((d[j] - a[j]) * (y - a[0])) / (d[0] - a[0]);
    const width = fetch(1) * (woman ? 0.94 : 1) * (sal ? 1.125 : 1);
    for (let j = 0; j < n; j++) {
      const phi = (j * 2 * PI) / n,
        front = cos(phi),
        x = width * sin(phi);
      const u = abs(x),
        nose = (sal ? 31 : 25) * bell(y + 33, 16) * bell(x, 15);
      const ridge = 14 * bell(y + 12, 27) * bell(x, 10);
      const cheek = 10 * bell(y + 29, 18) * bell(u - 37, 18);
      const socket = -9 * bell(y, 11) * bell(u - 31, 18);
      const brow = 7 * bell(y - 15, 10) * bell(u - 32, 22);
      const lip = 7 * bell(y + 65, 11) * bell(x, 24);
      const chin = 5 * bell(y + 99, 16) * bell(x, 28);
      const stache = sal ? 10 * bell(y + 55, 14) * bell(x, 44) : 0;
      const z =
        fetch(3) +
        front * fetch(2) +
        max(0, front) * (nose + ridge + cheek + socket + brow + lip + chin + stache);
      const px = sal ? (174 + 0.445 * x - 0.105 * y) / 384 : ((id % 3) * 512 + 256 + 2.18 * x) / 1536;
      const py = sal ? (56 - 0.474 * y - 0.091 * x) / 765 : ((id < 3 ? 0 : 512) + 197 - y * 2.34) / 1024;
      const weight = (clamp((front - 0.24) * 2.88, 0, 1) * clamp((sal ? 53 : 86) - y, 0, 16)) / 16;
      const beard = [1, 4].includes(id) && y < -47 && z > -12;
      b.v(x, y, z, beard ? hair : skin, 0.95, 2, px, 1 - py, weight);
    }
    if (k) b.band(n);
  }
  for (const s of [-1, 1]) {
    const x = s * (woman ? 68 : sal ? 82 : 74);
    b.ell(x, -19, -9, 15, 30, 13, skin, -s * 0.16);
    b.ell(x + s * 7, -17, -1, 8, 17, 6, 0x8e4e35);
    b.ell(x + s * 6, -27, 1, 7, 10, 7, skin);
    if (woman) b.ell(x + s * 6, -46, 0, 4, 5, 3, brass);
  }
  // Scalp and hair meet the temples along a sloping hairline.
  for (let k = 0; k <= 11; k++) {
    for (let j = 0; j < 36; j++) {
      const a = (j * PI) / 18,
        f = cos(a),
        t = k / 11;
      const root =
        -68 + (0.5 + 0.5 * f) * 123 + 8 * max(0, f) - 18 * bell(f, 0.29) - 10 * bell(sin(a - 0.4), 0.3);
      const y = root * (1 - t) + 119 * t;
      const r = sqrt(max(0.0001, 1 - ((y - 2) / 117) ** 2));
      b.v(
        sin(a) * (sal ? 92 : 89) * r,
        y,
        -21 + f * (f > 0 ? 127 : 112) * r,
        hair,
        0.99 + 0.07 * sin(j * 3.5),
        3,
      );
    }
    if (k) b.band(36);
  }
  if ([0, 5].includes(id)) {
    b.loft(
      [
        [-238, 57, 30, 0, -132],
        [-213, 88, 42, 0, -127],
        [-97, 101, 56, 0, -105],
        [24, 87, 65, 0, -65],
        [72, 74, 53, 0, -49],
        [97, 49, 54, 0, -32],
      ],
      hair,
      3,
      28,
      2,
    );
    for (let s of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const len = 150 + 15 * k;
        b.ell(s * (77 + k * 3), -len / 2 + 8, -37 - k * 12, 17, len / 2 + 21, 43, hair, -s * 0.02, 14, 3);
      }
  } else if (id === 3) {
    b.ell(0, 21, -139, 55, 56, 58, hair, 0, 20, 3);
  }
}
function hat(b, id) {
  const flat = id === 6;
  if (id === 4) {
    b.loft(
      [
        [22, 83, 99, 0, -8],
        [63, 88, 110, 0, -12],
        [103, 67, 85, 0, -17],
        [144, 42, 37, 0, -21],
        [146, 1, 1],
      ],
      0x373430,
      3,
      24,
      1,
    );
    b.loft(
      [
        [18, 86, 107, 0, -9],
        [24, 91, 109, 0, -10],
        [46, 91, 109, 0, -12],
        [50, 86, 103, 0, -13],
      ],
      0x55423b,
      3,
      36,
      1.6,
    );
    return;
  }
  const c = flat ? 0x4f4339 : 0x25324a;
  b.loft(
    [
      [26, 81, 88, 0, -7],
      [31, 90, 106, 0, -6],
      [45, 90, 104, 0, -8],
      [46, 85, 103, 0, -8],
    ],
    flat ? 0x322820 : c,
    3,
    32,
  );
  // Bent brim is a swept, flattened bill.
  b.loft(
    [
      [28, 71, 38, 0, 92],
      [31, 80, 52, 0, 91],
      [35, 82, 53, 0, 91],
      [39, 68, 47, 0, 91],
    ],
    flat ? 0x392a20 : 0x182538,
    3,
    32,
  );
  if (flat) {
    b.loft(
      [
        [35, 87, 117, 0, -4],
        [41, 102, 130, 0, 3],
        [54, 106, 130, 0, 2],
        [72, 103, 117, 0, -1],
        [94, 86, 94, 0, -11],
        [117, 58, 68, 0, -22],
        [125, 31, 48, 0, -22],
        [128, 2, 2, 0, -22],
      ],
      c,
      3,
      32,
      1,
    );
    for (let s of [-1, 1]) {
      const seam = [
        [0, 127, -20],
        [s * 37, 119, 30],
        [s * 55, 95, 65],
        [s * 63, 73, 93],
        [s * 65, 55, 111],
        [s * 65, 44, 109],
      ];
      for (let i = 1; i < seam.length; i++) b.tube(seam[i - 1], seam[i], 1.6, 0x635344);
    }
  } else {
    b.loft(
      [
        [41, 86, 105, 0, -4],
        [87, 84, 104, 0, -8],
        [114, 59, 74, 0, -14],
        [129, 15, 22, 0, -17],
      ],
      c,
      3,
      24,
    );
    b.ell(0, 130, -17, 9, 5, 10, c);
  }
}
// Legs and boots have separate contours at cuffs, ankles and outsoles.
function trousers(b, id, col) {
  const woman = [0, 3, 5].includes(id),
    sal = id === 6;
  for (let s of [-1, 1]) {
    const stride = [96, 38, 112, 57, 48, 78, 18][id] * s;
    const x = s * (sal ? 151 : woman ? 92 : 117),
      hip = s * (sal ? 103 : 91);
    const boot = id === 0 || id === 2 || sal;
    const r = woman ? 0.86 : sal ? 1.11 : 1;
    b.loft(
      [
        [70, 67, 76, x, stride, 0.68],
        [90, 69, 75, x, stride],
        [105, 72, 75, x, stride - 5, 0.69],
        [126, 62, 69, x, stride + 9, 0.88],
        [146, 69, 73, x, stride, 0.91],
        [247, 67, 79, x * 0.93, stride * 0.75 - 15],
        [332, 75, 84, x * 0.91, stride * 0.64 - 18],
        [415, 73, 80, x * 0.9, stride * 0.58, 0.77],
        [438, 75, 77, x * 0.88, stride * 0.59 + 8, 0.75],
        [453, 72, 87, x * 0.88, stride * 0.56 + 12],
        [484, 74, 87, x * 0.87, stride * 0.55 + 15, 0.91],
        [596, 81, 87, (x + hip) * 0.5, stride * 0.32],
        [744, 94, 107, hip, stride * 0.11],
        [859, 95, 115, hip],
        [957, 73, 105, hip],
      ]
        .map(([y, w, d, X, Z, k]) =>
          !sal && y >= 744 ? [y, w * 0.94, d * 0.92, X * 0.95, Z, k] : [y, w, d, X, Z, k],
        )
        .map(([y, w, d, X, Z, k]) => [y, w * r, d * r, X, Z, k]),
      col,
      3,
      18,
      3,
    );
    const shoe = boot ? leather : [1, 5].includes(id) ? 0xc7bba5 : 0x362e29;
    const q = woman ? 0.9 : 1;
    b.loft(
      [
        [0, 61 * q, 133 * q, x, stride + 44],
        [10, 65 * q, 138 * q, x, stride + 44],
        [22, 65 * q, 137 * q, x, stride + 44],
      ],
      boot ? ink : 0xbba888,
    );
    b.loft(
      [
        [22, 63 * q, 136 * q, x, stride + 44, 0.69],
        [39, 65 * q, 136 * q, x, stride + 44],
        [60, 59 * q, 127 * q, x, stride + 37],
        [76, 58 * q, 97 * q, x, stride + 7],
        [117, 55 * q, 67 * q, x, stride - 12],
        [134, 48 * q, 58 * q, x, stride - 13],
      ],
      shoe,
      3,
    );
    for (let i = 0; i < 5; i++) {
      const y = 67 + i * 8,
        z = stride + 125 * q - i * 10;
      b.tube([x - 28, y, z], [x + 26, y + 2, z + 1], 2.8, boot ? ink : cream);
    }
    if (id === 0)
      b.loft(
        [
          [42, 61, 77, x, stride],
          [162, 62, 71, x, stride],
          [338, 74, 90, x * 0.91, stride * 0.64 - 15],
        ],
        leather,
        3,
      );
  }
  b.loft(
    [
      [789, 125, 74, 0, 0, 0.72],
      [823, 164, 94],
      [898, sal ? 190 : 168, 124],
      [979, 169, 118],
    ],
    col,
    3,
  );
  if (sal)
    for (let s of [-1, 1]) {
      b.tube([s * 53, 886, -125], [s * 155, 895, -115], 4, 0x1b1b23);
      b.ell(s * 98, 876, -131, 9, 9, 5, 0x474139);
    }
}
function hands(b, sign, skin, y) {
  b.ell(0, y, 0, 24, 47, 41, skin, 0, 12);
  for (let j = 0; j < 4; j++) {
    const z = j * 18 - 27,
      len = [52, 68, 75, 66][j];
    b.tube([0, y - 23, z], [-sign * 8, y - 27 - len * 0.54, z], 11, skin, 9);
    b.tube([-sign * 8, y - 27 - len * 0.54, z], [-sign * 22, y - 25 - len, z + 2], 9, skin, 7);
    b.ell(-sign * 22, y - 25 - len, z + 2, 7, 9, 7, skin, 0, 8);
  }
  b.ell(-sign * 10, y + 4, 34, 14, 27, 20, skin, -0.35 * sign);
  b.tube([-sign * 7, y + 3, 37], [-sign * 31, y - 30, 49], 15, skin, 10);
  b.ell(-sign * 31, y - 30, 49, 10, 12, 10, skin, 0, 8);
}
// The cup shares the wrist's transform. Its axis follows the thumb.
function coffee(b, sign) {
  const first = b.p.length;
  b.loft(
    [
      [-71, 26, 26],
      [-62, 30, 30],
      [57, 42, 42],
    ],
    0x305481,
    3,
    24,
  );
  b.loft(
    [
      [53, 44, 44],
      [59, 44, 44],
      [63, 40, 40],
      [71, 39, 39],
    ],
    cream,
    0,
    24,
  );
  b.loft(
    [
      [-58, 32, 32],
      [-52, 32, 32],
    ],
    cream,
  );
  b.loft(
    [
      [38, 41, 41],
      [44, 41, 41],
    ],
    cream,
  );
  b.ell(-sign * 34, -7, 1, 2, 24, 15, 0xe6bb63);
  for (let i = first; i < b.p.length; i += 3) {
    const [x, y, z] = b.p.slice(i, i + 3);
    b.p[i] = -x - sign * 47;
    b.p[i + 1] = -54 + z;
    b.p[i + 2] = y;
  }
}
function groceries(b) {
  // Folded kraft-paper bag, bread, greens and a few apples.
  const kraft = 0xa67749;
  b.loft(
    [
      [1014, 103, 78, 0, 285],
      [1023, 105, 80, 0, 285],
      [1198, 117, 93, 0, 293],
    ],
    kraft,
    3,
    12,
    2,
  );
  b.loft(
    [
      [1181, 118, 96, 0, 293],
      [1187, 118, 96, 0, 293],
      [1201, 119, 96, 0, 293],
    ],
    0xc79762,
    3,
    12,
    1,
  );
  b.ell(0, 1202, 293, 116, 5, 94, 0x473421);
  b.ell(-86, 1288, 284, 47, 209, 47, 0xcf8b49, 0.23, 18);
  for (let j = 0; j < 4; j++) {
    b.ell(-76 - j * 11, 1257 + j * 51, 324 - j * 2, 33, 8, 8, 0xeeb379, -0.33, 10);
  }
  b.ell(-4, 1198, 334, 34, 36, 38, 0x97401c);
  b.ell(37, 1199, 284, 34, 34, 37, 0xa0af4c);
  for (let j = 0; j < 18; j++) {
    const x = 68 + 28 * sin(5 * j),
      z = 302 + 36 * cos(j * 4),
      a = -0.65 + 0.43 * sin(j * 2),
      h = 55 + 26 * sin(j);
    b.ell(x, 1226, z, 21, h, 14, j % 2 ? 0x567b44 : 0x354d28, a, 10);
    b.ell(x, 1226, z + 14, 1.6, h * 0.88, 2, 0x829259, a, 8);
  }
}
function sleeve(upper, lower, id, sign, skin, shirt) {
  const sal = id === 6;
  if (sal) {
    upper.loft(
      [
        [-323, 42, 46],
        [-294, 55, 58],
        [-167, 62, 71],
        [-120, 59, 73],
      ],
      skin,
    );
    upper.loft(
      [
        [-223, 77, 84, 0, 0, 0.68],
        [-212, 81, 86],
        [-150, 79, 88],
        [-40, 78, 92],
        [2, 69, 77],
        [37, 53, 50],
        [63, 16, 14, -sign * 24],
      ],
      shirt,
      1,
      22,
      2,
    );
    lower.loft(
      [
        [-265, 34, 35],
        [-218, 31, 39],
        [-139, 42, 48],
        [-84, 50, 56],
        [-32, 53, 58],
        [13, 53, 56],
        [36, 40, 43],
        [42, 24, 27],
      ],
      skin,
      0,
      16,
    );
  } else {
    upper.loft(
      [
        [-330, 55, 58],
        [-293, 63, 70],
        [-170, 69, 75],
        [-49, 74, 84],
        [15, 58, 68],
        [55, 16, 11, -sign * 26],
      ],
      shirt,
      3,
      16,
      2.6,
    );
    lower.loft(
      [
        [-263, 44, 49],
        [-218, 45, 50],
        [-173, 50, 55],
        [-75, 56, 64],
        [-46, 64, 72, 0, 0, 0.73],
        [-22, 61, 73],
        [9, 61, 68],
        [33, 53, 61],
        [45, 22, 27],
      ],
      shirt,
      3,
      16,
      3,
    );
    lower.loft(
      [
        [-264, 46, 52],
        [-256, 48, 53],
        [-226, 49, 54],
      ],
      shirt,
      3,
    );
  }
  if (sal || id > 2) hands(lower, sign, skin, -279);
  if (sal && sign === 1) {
    lower.loft(
      [
        [-248, 37, 43],
        [-216, 37, 44],
      ],
      leather,
    );
    lower.ell(37, -232, 0, 8, 23, 23, brass);
    lower.ell(41, -232, 0, 8, 19, 19, ink);
  }
}
function jacket(b, id, skin, shirt) {
  const sal = id === 6,
    woman = [0, 3, 5].includes(id);
  const w = sal ? 1.07 : woman ? 0.875 : 0.98;
  const d = sal ? 1.14 : 1;
  b.loft(
    [
      [1443, 72, 75],
      [1534, 60, 62, 0, -9, 0.85],
      [1585, 53, 49, 0, -18, 0.69],
    ],
    skin,
  );
  const cut = [
    [987, 171, 126, 0, 0, 0.78],
    [1005, 186, 131],
    [1021, 188, 131, 0, 0, 0.71],
    [1039, 192, 131],
    [1067, 191, 135],
    [1097, 192, 137],
    [1142, 188, 136],
    [1180, 181, 132],
    [1260, 182, 125],
    [1351, 203, 144],
    [1403, 210, 138],
    [1451, 201, 116],
    [1484, 172, 89],
    [1505, 117, 75],
    [1508, 64, 65],
  ];
  if (!sal) {
    const hem = [927, 894, 894, 874, 907, 933][id];
    cut.splice(0, 4, [hem, 223, 160], [hem + 17, 223, 159], [max(978, hem + 47), 201, 142]);
  }
  b.loft(
    cut.map(([y, r, s, x, z, k]) => [y, r * w, s * d, x, z, k]),
    shirt,
    sal ? 1 : 3,
    40,
    3,
  );
  if (sal) {
    b.loft(
      [
        [937, 190, 135],
        [946, 194, 139],
        [979, 194, 139],
        [995, 186, 136],
      ],
      0x3a261d,
    );
    b.ell(0, 970, 142, 38, 21, 8, brass);
    b.ell(0, 970, 146, 26, 14, 7, ink);
    b.flap(0xdec6a0, [-55, 1514, 99], [0, 1422, 162], [55, 1514, 99], [0, 1501, 106]);
    b.loft(
      [
        [1479, 81, 90],
        [1501, 87, 84],
        [1535, 70, 68],
      ],
      0xe2a827,
    );
    for (let s of [-1, 1]) {
      b.flap(0xe9ac2d, [s * 63, 1541, 39], [s * 131, 1453, 112], [s * 68, 1467, 137], [s * 20, 1421, 160]);
      b.tube([s * 63, 1541, 39], [s * 131, 1453, 112], 3, 0x745126);
    }
    for (let i = 0; i < 6; i++) b.ell(1, 1038 + 68 * i, [154, 158, 154, 148, 157, 169][i], 6, 6, 4, brass);
    b.tube([13, 1033, 156], [13, 1185, 160], 1.6, 0x82511a);
    b.tube([13, 1185, 160], [13, 1263, 148], 1.6, 0x82511a);
    b.tube([13, 1263, 148], [13, 1353, 173], 1.6, 0x82511a);
    b.tube([13, 1353, 173], [13, 1427, 154], 1.6, 0x82511a);
    // Breast pocket, folded lip and a ballpoint clipped over the edge.
    b.flap(0xb57624, [41, 1353, 168], [43, 1258, 148], [89, 1230, 137], [137, 1265, 117], [137, 1352, 135]);
    b.flap(0xe3ab35, [40, 1353, 169], [40, 1331, 166], [137, 1330, 131], [137, 1352, 136]);
    b.tube([71, 1317, 161], [71, 1393, 161], 5, 0x1b2430);
    b.tube([71, 1372, 161], [71, 1381, 161], 5.6, brass);
    b.tube([71, 1378, 168], [71, 1331, 168], 2, brass);
    // His key ring hangs from a loop of the belt.
    b.loft(
      [
        [961, 15, 9, -112, 115],
        [1015, 15, 9, -112, 115],
      ],
      leather,
    );
    for (let j = 0; j < 14; j++) {
      const at = (k) => [-112 + 20 * sin((k * PI) / 7), 946 + 20 * cos((k * PI) / 7), 125];
      b.tube(at(j), at(j + 1), 2.6, brass);
    }
    for (let j of [-1, 1]) {
      b.ell(-112 + 11 * j, 924, 137, 13, 14, 3, brass);
      b.tube([-112 + 11 * j, 923, 137], [-112 + 27 * j, 869, 137], 5, brass);
      b.tube([-112 + 25 * j, 878, 137], [-112 + 35 * j, 878, 137], 4, brass);
    }
  } else {
    if (id === 3) groceries(b);
    const hem = cut[0][0];
    if (!woman) {
      const knit = id === 1 ? 0x394453 : id === 2 ? 0x6a3b23 : 0x544539;
      b.loft(
        [
          [1468, 73, 90],
          [1491, 85, 92],
          [1520, 75, 82],
          [1536, 74, 80],
        ],
        knit,
        3,
        28,
        2,
      );
      b.flap(knit, [-51, 1499, 118], [0, 1341, 161], [51, 1499, 118], [0, 1509, 100]);
      for (let s of [-1, 1]) {
        b.flap(shirt, [s * 3, 1326, 160], [s * 121, 1416, 119], [s * 63, 1514, 84], [s * 31, 1436, 142]);
        b.flap(shirt, [s * 121, 1416, 119], [s * 63, 1514, 84], [s * 134, 1436, 86]);
      }
    }
    for (let i = 0; i < 6; i++) {
      let y = hem + 53 + ((1299 - hem) * i) / 6,
        z = y < 960 ? 164 : y < 1140 ? 140 : 134;
      b.ell(2, y, z, 8, 8, 6, ink);
    }
    if (id === 4) {
      for (let s of [-1, 1]) {
        b.tube([s * 130, 1485, 58], [s * 125, 1401, 123], 19, leather);
        b.tube([s * 125, 1401, 123], [s * 136, 1224, 99], 17, leather);
        b.tube([s * 136, 1224, 99], [s * 167, 1069, -50], 16, leather);
      }
      b.loft(
        [
          [918, 96, 71, 0, -182],
          [952, 161, 102, 0, -182],
          [1248, 168, 109, 0, -199],
          [1323, 143, 103, 0, -183],
          [1378, 67, 71, 0, -169],
        ],
        leather,
        3,
        16,
        1.8,
      );
      b.loft(
        [
          [958, 96, 43, 0, -272],
          [1128, 111, 47, 0, -272],
          [1147, 101, 42, 0, -273],
        ],
        0x74472e,
        3,
      );
      b.tube([-95, 1115, -318], [95, 1115, -318], 5, ink);
    }
    if (id === 3 || id === 5 || id === 0) {
      const scarf = id === 3 ? 0x9c3a26 : id === 0 ? 0x7d2836 : 0x275f66;
      b.loft(
        [
          [1386, 92, 96, 0, 22],
          [1411, 126, 123, 0, 21],
          [1454, 129, 128, 0, 14],
          [1511, 119, 121],
          [1535, 91, 99],
        ],
        scarf,
        3,
        22,
        4,
      );
      b.loft(
        [
          [1029, 40, 11, -58, 151],
          [1327, 47, 16, -45, 154],
          [1391, 43, 17, -39, 150],
          [1431, 45, 19, -41, 131],
          [1462, 37, 17, -43, 106],
        ],
        scarf,
        3,
      );
      for (let i = 0; i < 8; i++) b.tube([-97 + 10 * i, 1033, 150], [-93 + 10 * i, 998, 150], 3, scarf);
    }
  }
  return w;
}
const looks = [
  // skin, hair, top, trousers, stance
  [0xdca681, 0x45291a, 0xc18950, 0x314455, 0.29],
  [0x995c38, 0x21160e, 0x355875, 0x363434, 1.09],
  [0xd2997b, 0xb8afa1, 0x583e30, 0xb7956e, 3.46],
  [0xbb8669, 0x362923, 0x5e603c, 0x292337, -1.18],
  [0xd69872, 0x442f24, 0x28272a, 0x242223, 2.68],
  [0xe3ae87, 0x261b18, 0x802b2e, 0x4a6a88, 0.66],
  [0xc28458, 0x51463e, 0xffbe22, 0x262431, 0],
];
const shared = [];
function joint(parent, x, y, z) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function shadow(parent, x, z, w, d) {
  const shade = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: textures.pool,
      transparent: true,
      depthWrite: false,
      color: 0x140c06,
      opacity: 0.82,
    }),
  );
  shade.rotation.x = -PI / 2;
  shade.position.set(x, 1.9, z);
  parent.add(shade);
}
export function person(map, h, x, y, z) {
  const sal = map === 'sal';
  const id = sal ? 6 : parseInt(map.replace('person', ''), 10) % 6;
  const [skin, hair, shirt, pants, heading] = looks[id];
  const target = sal
    ? new T.Mesh(new T.CapsuleGeometry(0.13, 0.74, 4, 10), new T.MeshBasicMaterial({ visible: false }))
    : new T.Group();
  target.name = sal ? 'Sal' : 'Neighbor ' + id;
  scene.add(target);
  const body = joint(target, 0, -0.5, 0);
  body.scale.setScalar(1 / 1750);
  const mat = (shared[sal ? 1 : 0] ??= cloth(sal));
  let b = new Brush();
  trousers(b, id, pants);
  const w = jacket(b, id, skin, shirt);
  b.mesh(body, mat);
  const head = joint(body, 0, 1643, 19);
  b = new Brush();
  portrait(b, id, skin, hair);
  b.mesh(head, mat);
  const crown = joint(head, 0, -6, 0);
  if (sal || id === 1 || id === 4) {
    b = new Brush();
    hat(b, id);
    b.mesh(crown, mat);
  }
  const arms = [];
  for (let sign of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush();
    sleeve(upper, lower, id, sign, skin, shirt);
    const shoulder = upper.mesh(body, mat, sign * 205 * w, 1432, 0);
    const elbow = lower.mesh(shoulder, mat, 0, -298, 0);
    arms.push({ shoulder, elbow, sign });
  }
  if (sal) {
    // The capsule gives a forgiving center target even at mouse scale.
    // Also count taps on a raised hand, hat brim or the end of a boot.
    const parts = [];
    body.traverse((part) => {
      if (part.isMesh) parts.push(part);
    });
    target.raycast = function (ray, hits) {
      const before = hits.length;
      T.Mesh.prototype.raycast.call(this, ray, hits);
      if (hits.length === before) ray.intersectObjects(parts, false, hits);
    };
  }
  shadow(body, 0, 3, 1230, 571);
  for (let s of [-1, 1]) shadow(body, s * 126, 42, 328, 424);
  const rig = { target, body, head, crown, arms, id, sal, win: null, last: 0 };
  target.place = (x, y, z, h) => {
    target.position.set(x, y + h / 2, z);
    target.scale.setScalar(h);
    // Feet remain planted. Only the neck follows the player while in reach.
    body.rotation.y = sal ? (x < -2 ? 1.31 : x > 9 ? -1.26 : 0) : heading;
    rig.win = null;
    rig.attention = rig.gaze = 0;
    pose(rig, rig.last);
  };
  target.celebrate = () => {
    rig.win = rig.last;
  };
  target.place(x, y, z, h);
  actors.push(rig);
  return target;
}
function pose(r, t) {
  const { sal, id, body, target, head, crown, arms } = r;
  const width = target.scale.y;
  const delta = eye.position.clone().sub(target.position);
  const dist = delta.length() / width;
  const dt = clamp(t - r.last, 0, 0.1);
  r.last = t;
  const localBearing = Math.atan2(delta.x, delta.z) - body.rotation.y;
  const angle = Math.atan2(sin(localBearing), cos(localBearing));
  const interested = sal && dist < 4 && abs(angle) < 2.38;
  const elapsed = r.win === null ? 0 : max(0, t - r.win);
  const celebration = sin(PI * min(1, elapsed / 1.32));
  const beat = t * 1.54 + id * 2.57;
  r.attention += (Number(interested) - r.attention) * (1 - Math.exp(-dt * 4));
  const look = r.attention;
  r.gaze += (clamp(angle, -1.15, 1.15) * look - r.gaze) * (1 - Math.exp(-dt * 7));
  head.rotation.y = r.gaze * (1 - celebration) + 0.106 * sin(0.52 * beat);
  head.rotation.x =
    0.025 +
    0.03 * cos(beat) +
    0.045 * sin(0.37 * beat) +
    celebration * 0.19 -
    look * clamp(Math.atan2(delta.y - width * 0.42, Math.hypot(delta.x, delta.z)), -0.39, 0.44);
  head.rotation.z = 0.036 * sin(0.31 * beat) - 0.093 * look;
  crown.rotation.x = celebration * 0.19;
  crown.position.y = -6 + celebration * 13;
  head.position.y = 1643 + 1.9 * sin(beat);
  for (const { shoulder, elbow, sign } of arms) {
    const armBeat = sin(beat + sign);
    shoulder.rotation.order = 'ZXY';
    elbow.rotation.order = 'ZXY';
    shoulder.rotation.z = sign * (0.107 + 0.022 * cos(beat));
    shoulder.rotation.x = 0.065 + armBeat * 0.035 + sign * (id === 0 ? 0.27 : 0.081);
    elbow.rotation.x = -0.235 + 0.049 * armBeat;
    if ((id === 1 && sign === -1) || id === 3) {
      elbow.rotation.x = -1.39 - (id === 1 ? 0.06 : 0.017) * cos(beat);
      shoulder.rotation.y = -sign * (id === 3 ? 0.31 : 0.32);
      shoulder.rotation.x = -0.13;
    }
    if (sal && sign === -1) {
      // An open hand rises on greeting. When tagged he touches the brim.
      const wave = look * (0.94 + 0.06 * cos(beat * 3)) * (1 - celebration);
      shoulder.rotation.z = -0.107 - wave * 0.62 - celebration * 0.813;
      shoulder.rotation.x = 0.11 - wave * 1.13 - celebration * 1.33;
      elbow.rotation.x = -0.23 - wave * 1.91 - celebration * 2.08;
      elbow.rotation.z = wave * (0.25 + 0.14 * sin(t * 6)) + 0.38 * celebration;
    }
  }
}
export function updatePeople(t, crowdTime = t) {
  for (const rig of actors) pose(rig, t);
  for (const rig of neighbors) animateNeighbor(rig, crowdTime);
}

// Feet, wrists and props have concrete destinations. A two-link chain
// bends each limb toward its preferred elbow or knee while reaching them.
const down = V(0, -1, 0),
  orientation = new T.Quaternion();
function reach(first, second, tip, pole, a, b) {
  const direction = tip.clone().sub(first.position);
  const distance = clamp(direction.length(), Math.abs(a - b) + 0.01, a + b - 0.01);
  direction.normalize();
  const axis = pole.addScaledVector(direction, -pole.dot(direction)).normalize();
  const along = (a * a - b * b + distance * distance) / (2 * distance);
  const across = sqrt(max(0, a * a - along * along));
  const fore = direction.clone().multiplyScalar(along).addScaledVector(axis, across);
  const lower = direction.multiplyScalar(distance).sub(fore);
  first.quaternion.setFromUnitVectors(down, fore.normalize());
  second.quaternion
    .copy(first.quaternion)
    .invert()
    .multiply(orientation.setFromUnitVectors(down, lower.normalize()));
}
function legs(body, mat, id, pants) {
  const leg = [];
  const radius = [0.86, 0.99, 1.02, 0.88, 1, 0.85][id],
    suede = [leather, 0xcfbe9a, 0x513128, ink, 0xb8956f, 0xc8bab1][id];
  for (let s of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush(),
      shoe = new Brush();
    upper.loft(
      [
        [-464, 35, 31],
        [-438, 63, 64],
        [-414, 72, 77],
        [-378, 74, 82],
        [-320, 78, 85],
        [-239, 84, 97],
        [-140, 96, 111],
        [-27, 97, 122],
        [19, 89, 107],
        [67, 73, 75],
      ].map(([y, w, d]) => [y, w * radius, d * radius]),
      pants,
      3,
      18,
      2.5,
    );
    lower.loft(
      [
        [-435, 69, 70],
        [-406, 73, 73],
        [-386, 65, 67],
        [-360, 69, 78],
        [-330, 64, 70],
        [-215, 74, 82, 0, -15],
        [-122, 73, 79, 0, -12],
        [-70, 71, 73, 0, -5],
        [-37, 74, 80],
        [12, 71, 76],
        [48, 51, 55],
        [63, 24, 24],
      ].map(([y, w, d, x, z]) => [y, w * radius, d * radius, x, z]),
      pants,
      3,
      18,
      2,
    );
    if (id === 0)
      lower.loft(
        [
          [-427, 63, 79],
          [-326, 68, 74],
          [-172, 73, 88, 0, -11],
          [-155, 75, 91, 0, -11],
        ],
        suede,
        3,
      );
    shoe.loft(
      [
        [-86, 60, 132, 0, 43],
        [-76, 65, 139, 0, 43],
        [-62, 65, 138, 0, 43],
      ],
      id === 1 || id === 5 ? cream : ink,
      3,
    );
    shoe.loft(
      [
        [-62, 65, 136, 0, 43],
        [-45, 63, 134, 0, 43],
        [-24, 59, 125, 0, 41],
        [-3, 57, 89, 0, 8],
        [31, 54, 67, 0, -8],
        [52, 48, 61, 0, -8],
      ],
      suede,
      3,
    );
    for (let i = 0; i < 5; i++)
      shoe.tube([-28, -17 + i * 8, 132 - i * 11], [28, -16 + i * 8, 132 - i * 11], 2.8, id % 2 ? cream : ink);
    const thigh = upper.mesh(body, mat),
      knee = lower.mesh(thigh, mat, 0, -412),
      foot = shoe.mesh(body, mat);
    leg.push({ s, thigh, knee, foot });
  }
  return leg;
}
function feet(r, side, hip, ankleY, ankleZ, roll = 0) {
  const { thigh, knee, foot, s } = side;
  thigh.position.set(s * 89, hip, 0);
  foot.position.set(s * (r.id < 3 ? 118 : 82), ankleY, ankleZ);
  foot.rotation.set(roll, s * (r.id < 3 ? 0.158 : 0.051), 0);
  reach(thigh, knee, foot.position, V(0.076 * s, 0, 1), 412, 408);
}
function fingers(b, s, skin) {
  b.ell(0, -2, 36, 43, 19, 50, skin);
  b.tube([-s * 26, -4, 25], [-s * 53, -15, 77], 14, skin, 9);
  b.ell(-s * 53, -15, 77, 10, 8, 10, skin);
}
function makePhone(b) {
  b.loft(
    [
      [-108, 32, 5],
      [-104, 38, 6],
      [43, 38, 6],
      [47, 32, 5],
    ],
    0x191f22,
    0,
    18,
  );
  b.flap(0x95b3be, [-34, -95, -6], [34, -95, -6], [34, 38, -6], [-34, 38, -6]);
  for (let j = 0; j < 6; j++) {
    let y = 28 - j * 18,
      x = j % 2 ? -29 : -17;
    b.flap(j % 2 ? 0xecf4ec : 0x38847f, [x, y, -7], [x + 42, y, -7], [x + 42, y - 12, -7], [x, y - 12, -7]);
  }
  b.ell(24, 32, 5, 9, 9, 3, 0x090a0d);
  b.ell(24, 32, 8, 6, 6, 1, 0x3e4349);
}
function wrists(arm, body, mat, id, s, skin) {
  const b = new Brush();
  if (id === 0) {
    fingers(b, s, skin);
    arm.tips = [];
    for (let i = 0; i < 4; i++) {
      const x = s * (-28 + 18 * i),
        f = new Brush(),
        L = [51, 60, 55, 43][i];
      f.tube([0, 0, 0], [0, 1, L * 0.46], 10, skin, 9);
      f.tube([0, 1, L * 0.46], [0, -16, L], 9, skin, 7);
      f.ell(0, -16, L, 7, 6, 8, skin, 0, 8);
      f.ell(0, -10, L - 3, 5, 2, 6, 0xe9c1aa, 0, 8);
      arm.tips.push(f.mesh(body, mat, x, 0, 71));
    }
  } else {
    if (id === 1 && s === 1) {
      // Thumb over the glass. Curl the other fingers across the back.
      b.ell(43, -49, 19, 23, 43, 26, skin);
      for (let j = 0; j < 4; j++) {
        let y = -73 + j * 19;
        b.tube([49, y, 19], [9, y + 4, 23], 11, skin, 9);
        b.tube([9, y + 4, 23], [-26, y + 6, 15], 9, skin, 8);
        b.ell(-26, y + 6, 15, 8, 8, 8, skin);
      }
      b.tube([46, -53, 8], [43, -27, -13], 15, skin, 12);
      b.tube([43, -27, -13], [18, -10, -17], 12, skin, 10);
      b.ell(18, -10, -17, 11, 12, 10, skin);
      for (let k = 0; k < b.p.length; k += 3) {
        b.p[k] -= 44;
        b.p[k + 1] += 66;
        b.p[k + 2] -= 19;
      }
    } else hands(b, s, skin, -37);
    if (id === 1 && s === -1) {
      // Close his fingers around the side of the cup.
      for (let i = 0; i < b.p.length; i += 3) {
        const d = clamp((-b.p[i + 1] - 89) / 37, 0, 1);
        b.p[i] += d * d * 31;
        b.p[i + 1] += d * d * 13;
      }
      coffee(b, s);
    }
  }
  arm.hand = b.mesh(body, mat);
  if (arm.tips) for (const digit of arm.tips) arm.hand.add(digit);
  if (id === 1 && s === 1) {
    const device = new Brush();
    makePhone(device);
    arm.device = device.mesh(body, mat);
  }
}
function aim(r, arm, x, y, z, rx, ry = 0, rz = 0) {
  const { shoulder, elbow, sign, hand } = arm;
  hand.position.set(x, y, z);
  hand.rotation.set(rx, ry, rz, 'YXZ');
  const local = hand.position
    .clone()
    .sub(r.spine.position)
    .applyQuaternion(orientation.copy(r.spine.quaternion).invert());
  local.y += 900;
  reach(shoulder, elbow, local, V(sign * 0.78, -1, -0.58), 298, 265);
}
function write(r, t) {
  const u = writingTime(t),
    pause = bell(u - 12.5, 1.39),
    breath = sin(t * 2.1);
  const hip = 586;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.x = 0.178 - 0.102 * pause + 0.01 * breath;
  r.head.rotation.set(0.273 + 0.095 * cos(t * 1.3) - 0.33 * pause, -0.55 * pause + 0.068 * sin(t * 2), 0.028);
  for (let side of r.leg) feet(r, side, hip, side.s > 0 ? 120 : 86, side.s > 0 ? 482 : 247);
  for (let a of r.arms) {
    const s = a.sign;
    aim(
      r,
      a,
      s * (78 + 9 * cos(t * 4 + s)),
      828 + 2 * sin(t * 9 + s),
      391 + 9 * sin(t * 4.1 + s),
      0.018,
      -s * 0.13,
    );
    a.tips.forEach(
      (tip, i) =>
        (tip.rotation.x = 0.046 - (1 - pause) * 0.221 * Math.pow(max(0, cos(t * 17 + i * 2 + s * 1.4)), 3)),
    );
  }
  if (eye.position.distanceToSquared(r.target.position) < 32) typePage(t);
}
function breakTime(r, t) {
  const u = t % 13.1,
    sip = bell(u - 5.6, 1.02),
    check = bell(u - 10, 1.87),
    hip = 839;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.x = -0.155 + 0.015 * sin(t * 2);
  r.head.rotation.set(
    0.47 - 0.49 * sip - 0.27 * check,
    0.231 * (1 - sip) - 0.23 * sip - 0.82 * check,
    0.054 * sin(t * 1.1),
  );
  for (const side of r.leg) feet(r, side, hip, 86, side.s > 0 ? 259 : 51);
  for (const a of r.arms) {
    if (a.sign === 1) {
      const y = 1229 + 21 * cos(t * 0.918) - 110 * sip - 64 * check;
      a.device.position.set(103, y + 42, 301);
      a.device.rotation.set(0.688, -0.164, -0.147, 'YXZ');
      const palm = V(44, -66, 19).applyQuaternion(a.device.quaternion).add(a.device.position);
      aim(r, a, palm.x, palm.y, palm.z, 0.688, -0.164, -0.147);
    } else {
      aim(r, a, -171 + 112 * sip, 1168 + 284 * sip, 242 - 212 * sip, -1.52 - 0.66 * sip, 0.11 + 0.09 * sip);
    }
  }
}
function read(r, t) {
  const turn = bell((t % 11) - 8.5, 0.91),
    hip = 879;
  r.spine.position.set(0, hip, 0);
  r.spine.rotation.set(0.034, 0.025 * cos(t * 0.4), 0.009);
  r.head.rotation.set(
    0.394 - 0.302 * turn + 0.025 * sin(t * 0.7),
    -0.166 * cos(t * 1.557) + 0.691 * turn,
    0.02 * sin(t),
  );
  const h = 1320 + 10 * sin(t * 1.6) - 86 * turn;
  r.paper.position.set(0, h, 457);
  r.paper.rotation.set(0.416 + 0.133 * turn, 0.023 * sin(t), 0.051 * cos(0.71 * t));
  for (const a of r.arms) aim(r, a, a.sign * 228, h - 115 + a.sign * 9, 302, -2.21, -a.sign * 0.242);
  for (const side of r.leg) feet(r, side, hip, 86, side.s * 128);
}

// Turn back before the pavement closures. Leave the eastern loading bay
// clear for the camera cases. Integrate distance at the foot's walking speed.
const northTurn = -21.33,
  southTurn = 14.337;
const radius = 0.447,
  straight = southTurn - northTurn,
  round = PI * radius,
  lap = 2 * (straight + round);
function route(r, t) {
  const east = r.id === 3;
  const center = east ? 13.982 : -0.354;
  const d = r.distance % lap;
  const around = d >= straight + round;
  const q = d % (straight + round);
  const side = around ? -1 : 1;
  const bend = clamp((q - straight) / radius, 0, PI);
  const z = (around ? southTurn : northTurn) + side * (min(q, straight) + radius * sin(bend));
  let x = center + side * radius * cos(bend);
  // Keep the pedestrian line clear of the racks and the bicycle.
  if (!east) {
    x -= 0.303 * bell(z - 3.48, 1.35) + 0.428 * bell(z + 14.25, 1.8);
    if (around) x += 0.61 * bell(z - 1.28, 1.03);
  } else if (around) x += 0.61 * bell(z + 0.86, 2.23);
  const away = eye.position.x < x ? 1 : -1;
  const close = abs(eye.position.x - x);
  const near = max(0, 0.587 - close) * bell(z - eye.position.z, 0.99);
  const shift = eye.position.y < 2.12 ? away * near : 0;
  const dt = clamp(t - r.last, 0, 0.1);
  r.last = t;
  r.offset += (shift - r.offset) * (1 - Math.exp(-dt * 5));
  r.body.rotation.y = (around ? PI : 0) - bend + 0.026 * sin(t * 0.73);
  r.target.position.x = east
    ? clamp(x + r.offset, 13.914, 14.789)
    : clamp(x + r.offset, -1.037, 0.017 + 0.411 * (1 - bell(z - 3.53, 2.14)));
  r.target.position.z = z;
}
function walk(r, t) {
  const period = [1.13, 1.04, 0.98][r.id - 3];
  const step = [1.049, 1.106, 1.063][r.id - 3];
  const phase = t / period;
  const k = phase * PI * 2;
  r.distance = r.start + ((step * r.target.scale.y) / 1.75) * phase;
  route(r, t);
  const hip = 870 - 26 * cos(2 * k - 0.31);
  r.spine.position.set(17 * sin(k), hip, 0);
  r.spine.rotation.set(0.074 + 0.012 * sin(2 * k), 0.088 * sin(k), 0.022 * cos(k));
  r.head.rotation.set(
    0.013 + 0.031 * sin(k * 2 + 0.46),
    -0.194 * sin(t * 0.88) + 0.398 * bell((t % 17) - 11, 1.44),
    -0.019 * cos(k),
  );
  for (const side of r.leg) {
    const p = (phase + (side.s < 0 ? 0.5 : 0)) % 1;
    const u = clamp((p - 0.592) / 0.408, 0, 1);
    let z = (0.296 - p) * step * 1000;
    if (u > 0) z += 1000 * step * u * u * (3 - 2 * u);
    feet(r, side, hip, 86 + 101 * sin(PI * u), z, 0.497 * sin(2 * PI * u));
    side.shade.position.z = z + 39;
    side.shade.material.opacity = 0.86 - 0.64 * sin(PI * u);
  }
  for (const { sign, shoulder, elbow } of r.arms) {
    if (r.id === 3) {
      shoulder.rotation.set(-0.063, -sign * 0.286, sign * 0.099, 'ZXY');
      elbow.rotation.x = -1.39 - 0.012 * cos(k * 2);
    } else {
      const swing = sign * cos(k - 0.275);
      shoulder.rotation.set(0.108 + 0.33 * swing, 0, sign * 0.091);
      elbow.rotation.x = -0.333 + 0.159 * swing;
    }
  }
}
function animateNeighbor(r, t) {
  if (r.id === 0) write(r, t);
  else if (r.id === 1) breakTime(r, t);
  else if (r.id === 2) read(r, t);
  else walk(r, t);
}
function neighbor(id, x, z, height, yaw, start) {
  const [skin, hair, shirt, pants] = looks[id];
  const mat = (shared[0] ??= cloth(false));
  const target = new T.Group();
  target.name = ['Writer', 'Coffee break', 'Evening edition', 'Shopping', 'Commuter', 'Runner'][id];
  scene.add(target);
  target.position.set(x, 0, z);
  target.scale.setScalar(height);
  const body = joint(target, 0, 0, 0);
  body.scale.setScalar(1 / 1750);
  body.rotation.y = yaw;
  const leg = legs(body, mat, id, pants),
    spine = joint(body, 0, 900, 0),
    torso = joint(spine, 0, -900, 0);
  const coat = new Brush();
  coat.loft(
    [
      [800, 134, 74],
      [842, 166, 118],
      [930, 173, 119],
      [985, 159, 113],
    ],
    pants,
    3,
  );
  const w = jacket(coat, id, skin, shirt);
  coat.mesh(torso, mat);
  const head = joint(torso, 0, 1643, 19);
  const face = new Brush();
  portrait(face, id, skin, hair);
  if (id === 1 || id === 4) hat(face, id);
  face.mesh(head, mat);
  const arms = [];
  for (const sign of [-1, 1]) {
    const upper = new Brush(),
      lower = new Brush();
    sleeve(upper, lower, id, sign, skin, shirt);
    const shoulder = upper.mesh(torso, mat, sign * 205 * w, 1432, 0);
    const elbow = lower.mesh(shoulder, mat, 0, -298, 0);
    const arm = { shoulder, elbow, sign };
    if (id < 3) wrists(arm, body, mat, id, sign, skin);
    arms.push(arm);
  }
  shadow(body, 0, id === 0 ? 286 : 0, 1083, 620);
  for (const side of leg) {
    shadow(body, side.s * 107, 0, 301, 478);
    side.shade = body.children.at(-1);
  }
  const r = { id, target, body, leg, spine, torso, head, arms, start, offset: 0, last: 0 };
  if (id === 2) {
    r.paper = paperMesh();
    body.add(r.paper);
  }
  animateNeighbor(r, 0);
  if (id < 3) for (const side of leg) side.shade.position.z = side.foot.position.z + 41;
  neighbors.push(r);
}
export function spawnNeighbors() {
  neighbor(0, ...writer, 1.75, 0);
  neighbor(1, ...phone, 1.796, PI / 2);
  neighbor(2, ...reader, 1.751, -1.29);
  neighbor(3, 0, 0, 1.659, 0, 25.2);
  neighbor(4, 0, 0, 1.807, 0, 8.42);
  neighbor(5, 0, 0, 1.677, 0, 49.9);
}
