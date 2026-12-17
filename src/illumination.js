import * as T from 'three';
import { address, building, floorIndex, floors } from './geography.js';

// Index the actual fixtures by street number and storey. Opaque rooms
// separate the lists, so each fragment reads at most eight sources.
const rows = Array.from({ length: 32 }, () => []);
export function fixture(e) {
  const [x, y, z] = e.slice(12, 15),
    level = floorIndex(y),
    h = y - floors[level],
    room = address(x, z);
  if (
    room.depth < 0.28 ||
    room.depth > 8 ||
    h < 0.51 ||
    h > 3.3 ||
    Math.max(Math.abs(e[5]), Math.abs(e[0]), Math.abs(e[2])) < 0.06
  )
    return;
  const power = h > 1.9 ? (level ? 1.76 : 2.08) : h > 1.5 ? 0.57 : 0.47;
  const row = rows[building(room.i, room.left) + 8 * level];
  if (row.some((r) => Math.hypot(x - r[0], y - r[1], z - r[2]) < 0.42)) return;
  row.push([x, y - 0.07, z, power]);
}
export function lampTable() {
  const data = new Float32Array(32 * 8 * 4);
  rows.forEach((row, i) =>
    row
      .sort((a, b) => b[3] - a[3])
      .slice(0, 8)
      .forEach((lamp, j) => data.set(lamp, 4 * (8 * i + j))),
  );
  const texture = new T.DataTexture(data, 8, 32, T.RGBAFormat, T.FloatType);
  texture.needsUpdate = true;
  return texture;
}

let last = 0,
  gain = 1;
export function adapt(p) {
  const t = performance.now(),
    dt = Math.min(250, t - last);
  last = t;
  const d = Math.max(-p.x - 4, p.x - 15.35);
  const deep = d > 0 && p.y < 0;
  const mouse = p.y < 0.24 && p.x < -11.04 && p.x > -11.98 && Math.abs(p.z - 4.46) < 1.52;
  const target = deep ? 2.55 : mouse ? 2.26 : 1 + 0.61 * T.MathUtils.smoothstep(d, -0.25, 2.4);
  gain += (target - gain) * (1 - Math.exp(-dt / (gain < target ? 415 : 225)));
  return gain;
}
export const interiorLight = `
 if(inside>0.){
  vec3 face=vec3(n.x*sign(P.x),n.y,n.z);
  float wall=max(0.,4.85-abs(localZ));
  float level=upstairs*(1.+floor((P.y-4.065)/3.15));
  int row=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*int(clamp(level,0.,3.));
  for(int j=0;j<8;j++){
    vec4 light=texelFetch(lamps,ivec2(j,row),0);
    if(light.w<.01)break;
    vec3 v=light.xyz-P;
    float l2=dot(v,v);
    vec3 L=v*inversesqrt(l2+.0001);
    float lambert=.14+.86*max(0.,dot(L,n));
    float beam=mix(.13,1.,smoothstep(.27,.99,L.y));
    if(light.w<1.)beam=.34+.5*smoothstep(-.42,.57,L.y);
    lamp+=light.w*lambert*beam/(.27+l2);
  }
  float hall=smoothstep(7.76,8.19,depth);
  vec3 stairs=vec3(depth-8.85,height-2.39,mod(localZ+1.5,3.)-1.5);
  lamp=mix(lamp,1.32/(1.1+dot(stairs,stairs)),hall)*inside;
  // Cool diffuse light and a grazing, warm shaft cast by the upper sashes.
  float pane=abs(mod(localZ,2.5)-1.25);
  float lit=exp(-max(0.,depth)*.39)*mix(1.,.32+.68*exp(-2.*pane*pane),upstairs);
  amb+=inside*vec3(.47,.51,.597)*lit*(.5+.5*max(0.,-face.x));
  float reach=depth*.81;
  float u=abs(mod(localZ-reach,2.5)-1.25);
  float h=height+.421*depth;
  float sunlit=smoothstep(.03,.11,u)*(1.-smoothstep(.56,.74,u))*smoothstep(.43,.68,h)*(1.-smoothstep(2.44,2.59,h));
  sunlit*=smoothstep(.02,.092,abs(h-1.42))*smoothstep(0.,.35,depth)*(1.-smoothstep(4.,6.,depth));
  amb+=sunlit*upstairs*vec3(.565,.328,.142)*max(0.,dot(face,normalize(vec3(-1.,.421,-.81))));
  float edge=min(wall,min(abs(7.91-depth),max(depth,0.)));
  ao*=1.-inside*(.31*exp(-edge*4.)*a.y+.235*(1.-a.y)*exp(-min(abs(height),abs(height-3.))*3.));
  // Light from the mouth of Luca's oven.
  vec3 flame=vec3(21.259,1.434,-1.27)-P;
  if(dot(flame,flame)<16.){
    float tremble=.86+.094*sin(time*16.)+.048*sin(time*24.5)+.12*sin(time*6.17);
    amb+=vec3(1.,.395,.091)*tremble*max(0.,dot(n,normalize(flame)))*1.24/(.41+dot(flame,flame));
  }
 }
`;
