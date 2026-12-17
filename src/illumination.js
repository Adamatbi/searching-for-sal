import * as T from 'three';
import { address, building, floors } from './geography.js';
import { beamRow } from './daylight.js';

// Index the actual fixtures by street number and storey. Opaque rooms
// separate the lists, so each fragment reads at most eight sources.
// A fixture can be switched off. Its row is then written again with the
// lamps still burning packed to the front, because the shader stops at the
// first empty place. Column 8 of the shop rows is the stair hall's lamp.
const rows = Array.from({ length: 32 }, () => []),
  halls = Array.from({ length: 8 }, (_, b) => ({ hall: b, on: true, glows: [] })),
  strays = [];
const close = (lamp, x, y, z) => Math.hypot(x - lamp.at[0], y - lamp.at[1], z - lamp.at[2]) < 0.42;
// Each emissive piece comes through here. The answer is the lamp it
// belongs to, so its glass can go dark with the lamp, or nothing.
export function fixture(e) {
  const [x, y, z] = e.slice(12, 15),
    // A ceiling fixture lights the floor *below* it. Nearest-floor
    // rounding belongs to stair navigation and would drop most pendants.
    level = floors.findLastIndex((base) => base <= y),
    h = y - floors[level],
    room = address(x, z);
  if (level < 0 || level > 3) return;
  const b = building(room.i, room.left);
  if (room.depth > 8 && room.depth < 11.02 && h > 1.2) return halls[b];
  if (room.depth < 0.28 || room.depth > 8 || h < 0.51 || h > (level ? 3.01 : 3.73)) return;
  const row = rows[b + 8 * level];
  const near = row.find((lamp) => close(lamp, x, y, z));
  if (near) return near;
  if (Math.max(Math.abs(e[5]), Math.abs(e[0]), Math.abs(e[2])) < 0.06) {
    // Too small to light a room. It may be the filament of a lamp whose
    // shade has not been built yet, so the question is put off.
    const stray = { x, y, z, row: b + 8 * level, glows: [] };
    strays.push(stray);
    return stray;
  }
  const power = h > 1.9 ? (level ? 2.58 : 3.47) : h > 1.5 ? 0.68 : 0.56;
  const lamp = { at: [x, y - 0.07, z], power, on: true, glows: [], row: b + 8 * level };
  row.push(lamp);
  return lamp;
}
const wide = 9;
let data, table;
function writeRow(i) {
  data.fill(0, 4 * wide * i, 4 * wide * i + 32);
  rows[i]
    .filter((lamp) => lamp.on)
    .slice(0, 8)
    .forEach((lamp, j) => data.set([...lamp.at, lamp.power], 4 * (wide * i + j)));
  if (i < 8) data[4 * (wide * i + 8)] = halls[i].on ? 1 : 0.05;
  table.needsUpdate = true;
}
export function lampTable() {
  for (const { x, y, z, row, glows } of strays) rows[row].find((lamp) => close(lamp, x, y, z))?.glows.push(...glows);
  strays.length = 0;
  data = new Float32Array(32 * wide * 4);
  for (const row of rows) row.sort((a, b) => b.power - a.power);
  table = new T.DataTexture(data, wide, 32, T.RGBAFormat, T.FloatType);
  rows.forEach((_, i) => writeRow(i));
  return table;
}
export const lamps = () => [...rows.flat(), ...halls];
export function switchLamp(lamp, on = !lamp.on) {
  lamp.on = on;
  writeRow(lamp.hall ?? lamp.row);
  return on;
}

let last = 0,
  gain = 1;
export function adapt(p) {
  const t = performance.now(),
    dt = Math.min(250, t - last);
  last = t;
  const d = Math.max(-p.x - 4, p.x - 15.35);
  const deep =
    (d > 0 && p.y < -0.0001 && p.y > -0.39) || (p.y < -0.14 && p.y > -0.39 && Math.abs(p.z + 3.46) < 0.035);
  const mouse = p.y < 0.24 && p.x < -11.04 && p.x > -11.98 && Math.abs(p.z - 4.46) < 1.52;
  const target =
    p.y < -0.39
      ? p.x > 10.25 && p.z > 7
        ? 2.12
        : 1.65
      : deep
        ? 2.55
        : mouse
          ? 2.26
          : 1 +
            0.52 *
              T.MathUtils.smoothstep(d, -0.25, 2.15) *
              (1 - 0.69 * T.MathUtils.smoothstep(d, 10.68, 11.56)) *
              (1 - T.MathUtils.smoothstep(p.y, 13.39, 13.6));
  gain += (target - gain) * (1 - Math.exp(-dt / (gain < target ? 447 : 296)));
  return gain;
}
export const interiorLight = `
 if(inside>0.){
  vec3 face=vec3(n.x*sign(P.x),n.y,n.z);
  float wall=max(0.,4.85-abs(localZ));
  float level=upstairs*(1.+floor((P.y-4.065)/3.15));
  int row=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.)+8*int(clamp(level,0.,3.));
  float bounce=0.;
  int shop=row%8;
  for(int j=0;j<8;j++){
    vec4 light=texelFetch(lamps,ivec2(j,row),0);
    if(light.w<.01)break;
    vec3 v=light.xyz-P;
    float l2=dot(v,v);
    vec3 L=v*inversesqrt(l2+.0001);
    float lambert=.108+.892*max(0.,dot(L,n));
    float beam=.061+.891*smoothstep(.32,.967,L.y);
    if(light.w<1.)beam=.345+.543*smoothstep(-.42,.57,L.y);
    // Pool under the shade, softer second lobe on plaster and ceiling.
    bounce+=light.w*(.023+.058*max(0.,-n.y))/(1.84+l2);
    if(light.w>1.)beam+=.108*smoothstep(.23,.984,-L.y);
    lamp+=light.w*lambert*beam/(.423+l2);
  }
  float hall=smoothstep(7.76,8.19,depth);
  // The stair hall is one tall room. A wall just above a floor line takes
  // the lamp of the storey below, as the same wall does just under the line.
  float lampY=height-2.39;
  if(upstairs>.5&&abs(n.y)<.5)lampY=min(abs(lampY),height+(P.y<7.2?1.71:.76));
  vec3 stairs=vec3(depth-8.85,lampY,mod(localZ+1.5,3.)-1.5);
  lamp=mix(lamp,1.32*texelFetch(lamps,ivec2(8,shop),0).x/(1.1+dot(stairs,stairs)),hall)*inside;
  vec3 tungsten=upstairs>.5?vec3(1.,.708,.452):
    shop==7||shop==1?vec3(.971,.869,.685):shop==5?vec3(.976,.485,.259):
    shop==3?vec3(1.,.573,.321):vec3(1.,.705,.425);
  amb+=(lamp+bounce*inside)*tungsten*lampGain;
  float pane=abs(mod(localZ,2.5)-1.25);
  float lit=exp(-max(0.,depth)*.372)*mix(1.,.49+.51*exp(-2.*pane*pane),upstairs);
  float blind=shop==5&&upstairs<.5?.44:1.;
  vec2 lean=slope(P);
  vec3 incoming=normalize(vec3(-1.,lean.y,-lean.x));
  float incidence=max(0.,dot(face,incoming));
  float aperture=openPane(P,n,incidence,depth);
  float strength=.5;
  if(${beamRow}&&aperture>.003){
    // A ray must also clear the opposite houses and street trees. The
    // window projection resolves narrow sash bars and the depth shadow
    // resolves whole roofs, so the two tests meet outside the glass.
    vec3 front=P+vec3(incoming.x*sign(P.x),incoming.yz)*(depth+.267)/(-incoming.x);
    strength=(.131+1.238*shadowAt(front))*beamGain;
  }
  float day=inside*blind;
  // Broad cool skylight, a wall of indirect warm light bouncing
  // upwards from the parquet, and the separate shadowed sun image.
  // Skylight enters heading down and inwards. It reaches the floor, the
  // far wall and the sides of things that face the glass. A window cannot
  // light its own wall, which is why the glass reads as bright against it.
  float seen=mix(.14+.86*smoothstep(-.9,.9,-face.x),mix(.22,1.,step(0.,n.y)),abs(n.y));
  amb+=day*vec3(.673,.726,.894)*lit*seen*windowGain;
  amb+=day*vec3(.213,.146,.092)*exp(-.163*abs(depth-2.46))*(.38+.65*max(0.,-n.y));
  amb+=day*aperture*strength*vec3(1.883,1.22,.551)*incidence;
  float edge=min(wall,min(abs(7.91-depth),max(depth,0.)));
  // Walls darken where they meet a floor or a ceiling. Most of a stair
  // hall's walls pass the floor lines with neither, so the contact map
  // and the corner shade are both eased there.
  if(abs(n.y)<.5)ao=mix(ao,1.,.85*hall*inside);
  ao*=1.-inside*(.31*exp(-edge*4.)*a.y+.235*(1.-.7*hall)*(1.-a.y)*exp(-min(abs(height),abs(height-3.))*3.));
  if(row==7){
    // The shop's picture rail and lit fabric in the glazed showcase.
    vec3 rail=vec3(17.48,3.37,-21.05)-P;
    float edge=dot(rail.yz,rail.yz)+.046*rail.x*rail.x;
    amb+=vec3(.988,.591,.296)*.997*max(.076,dot(n,normalize(rail)))/(.616+edge);
    vec3 run=vec3(17.141,1.179,clamp(P.z,-17.152,-14.956))-P;
    float along=dot(run,run);
    amb+=vec3(.935,.526,.227)*.247*max(.062,dot(n,normalize(run)))/(.094+along);
    // Late light slants beneath the clock's latch. Its scattered return
    // catches the marks inside the door. The gap is 98 mm at the latch.
    vec3 local=P-vec3(18.98,0.,-13.91);
    float chamber=(1.-smoothstep(.39,.47,abs(local.x)))*(1.-smoothstep(.367,.412,abs(local.z)));
    vec3 slot=vec3(.36,min(P.y,.992),-.359)-local;
    float beam=1.-smoothstep(.032,.067,abs(local.z+.185+.492*local.x-.228*local.y));
    float nap=(1.-smoothstep(.001,.035,P.y))*max(.0,n.y);
    amb*=1.-.426*chamber*nap;
    amb+=chamber*vec3(.978,.591,.251)*(.076+beam*(.31+1.32*max(.0,n.y))+.064*max(0.,dot(n,normalize(slot)))/(.149+dot(slot,slot)));
    ao=max(ao,(.76-.204*nap)*chamber);
    vec3 bounceDoor=vec3(.064,.242,-.031)-local;
    amb+=chamber*(1.-nap)*vec3(.818,.499,.231)*max(.086,dot(n,normalize(bounceDoor)))*.096/(.033+dot(bounceDoor,bounceDoor));
  }
  // Light from the mouth of Luca's oven.
  vec3 flame=vec3(21.259,1.434,-1.27)-P;
  if(dot(flame,flame)<16.){
    float tremble=.86+.094*sin(time*16.)+.048*sin(time*24.5)+.12*sin(time*6.17);
    amb+=vec3(1.,.395,.091)*tremble*max(0.,dot(n,normalize(flame)))*1.24/(.41+dot(flame,flame));
  }
 }
`;
