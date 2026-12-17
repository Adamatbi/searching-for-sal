import { parking } from './curb.js';
import { departures, sheltered } from './moment.js';

// Build a single short distance field in the asphalt shader. A laden
// station wagon shields the street even if it has since driven away.
const shade = Object.entries(parking)
  .filter(([id]) => sheltered(id))
  .map(([, row]) => row)
  .concat(departures);
const rectangle = ([x, z]) => 'vec2(' + x + ',' + z + ')';
const distanceTo = (cars) =>
  cars
    .map((row) => 'length(max(abs(basin-' + rectangle(row) + ')-vec2(.698,2.181),0.))')
    .reduce((a, b) => 'min(' + a + ',' + b + ')');

// Expansion at paint boundaries uses the screen-space footprint, so the
// post buffers become a fine line at roof height without depth fighting.
export const paintFunctions = `
#ifdef GROUND
float segmentDistance(vec2 p,vec2 a,vec2 b){
 vec2 t=b-a;
 return length(p-a-t*clamp(dot(p-a,t)/dot(t,t),0.,1.));
}
float arrow(vec2 p){
 // Distances inside the stem or the two wings of a north-pointing arrow.
 return min(max(abs(p.x)-.076,abs(p.y-.19)-.51),
   segmentDistance(vec2(abs(p.x),p.y),vec2(0.,-.514),vec2(.307,-.055))-.074);
}
float bike(vec2 p){
 p.y*=.521;
 vec2 wheel=vec2(abs(p.x)-.262,p.y-.096);
 vec2 axle=vec2(-.262,.096),crank=vec2(-.031,.098);
 vec2 saddle=vec2(-.122,-.113),head=vec2(.172,-.113);
 float d=abs(length(wheel)-.149)-.023;
 d=min(d,segmentDistance(p,axle,saddle)-.023);
 d=min(d,segmentDistance(p,crank,saddle)-.022);
 d=min(d,segmentDistance(p,crank,axle)-.021);
 d=min(d,segmentDistance(p,crank,head)-.022);
 d=min(d,segmentDistance(p,head,saddle)-.021);
 d=min(d,segmentDistance(p,vec2(.262,.096),vec2(.122,-.214))-.024);
 d=min(d,segmentDistance(p,vec2(.124,-.21),vec2(.206,-.222))-.026);
 d=min(d,segmentDistance(p,saddle,vec2(-.141,-.164))-.022);
 d=min(d,segmentDistance(p,vec2(-.197,-.169),vec2(-.086,-.169))-.026);
 return d;
}
#endif
`;
export const roadPaint = `
 if(a.y>.8 && abs(tiling-.21)<.002 && P.x>1.69 && P.x<9.59 && (abs(P.y+.12)<.003)){
   float x=basin.x,z=basin.y;
   float px=clamp(.624*length(fwidth(basin)),.001,.129);
   float rough=(detail+.5)*.61+.39*pore.r;
   float white=max(abs(abs(x-6.461)-1.117)-.046,abs(mod(z+1.27,3.527)-1.764)-.64);
   if(x<3.43){
     float emerald=max(abs(x-2.311)-.537,min(abs(z+22.743)-6.15,abs(z-17.06)-5.325));
     float chip=clamp(.428+.35*g.r+rough*.49-.46*smoothstep(.607,.75,rough),0.,1.);
     col=mix(col,col*vec3(.29,1.23,1.147)+irradiance*vec3(.004,.105,.052),chip*(1.-smoothstep(-px,px,emerald)));
     float q=x-3.084;
     float diagonal=max(abs(q)-.224,abs(mod(1.2*q+z,.764)-.382)-.069);
     white=min(diagonal,abs(abs(q)-.223)-.045);
     vec2 p=vec2(x-2.335,mod(z+10.9,13.48)-6.74);
     if(abs(p.y)<2.)white=min(white,min(arrow(p+vec2(0.,.976)),bike(p-vec2(0.,.716))));
   } else {
     vec2 p=vec2(x-6.44,mod(z+10.91,22.13)-11.065);
     white=min(white,arrow(p*vec2(.673,.624)));
   }
   float wear=smoothstep(.212,.541,rough*.67+.33*film.g);
   float paint=(1.-smoothstep(-px,px,white+(rough-.5)*.027))*wear;
   if(cameraPosition.y<-.014)paint*=smoothstep(.03,.14,dist);
   col=mix(col,irradiance*vec3(.691,.683,.611)*(.747+.297*rough),paint*.917);
   if(z>-22.53 && z<16.57){
     float cover=x<6.43?${distanceTo(shade.filter(([x]) => x < 6))}:${distanceTo(shade.filter(([x]) => x > 6))};
     cover+=.178*(.5-film.r)+.218*(.5*puddle.r)+.032*fine;
     float dry=1.-smoothstep(.147,.311,cover);
     float edge=1.-smoothstep(.011,.127,abs(cover-.298));
     float fresh=1.-smoothstep(.096,.352,${distanceTo([parking.sal])});
     rain=rain+.145*fresh+.083*edge-.497*dry;
     col*=1.+.265*dry-.141*edge-.144*fresh;
   }
 }`;

// Same little relief field for the near mesh, grains and footsteps.
const { min, max, abs, sqrt, sin, floor } = Math;
const mod = (n, d) => n - d * floor(n / d);
const square = (x) => x * x;
function line(x, y, a, b, X, Y) {
  const dx = X - a,
    dz = Y - b;
  const t = max(0, min(1, ((x - a) * dx + (y - b) * dz) / (dx * dx + dz * dz)));
  return sqrt(square(x - a - dx * t) + square(y - b - dz * t));
}
const arrow = (x, y) =>
  min(max(abs(x) - 0.076, abs(y - 0.19) - 0.51), line(abs(x), y, 0, -0.514, 0.307, -0.055) - 0.074);
function bike(x, y) {
  y *= 0.521;
  let d = abs(sqrt(square(abs(x) - 0.262) + square(y - 0.096)) - 0.149) - 0.023;
  d = min(d, line(x, y, -0.262, 0.096, -0.122, -0.113) - 0.023);
  d = min(d, line(x, y, -0.031, 0.098, -0.122, -0.113) - 0.022);
  d = min(d, line(x, y, -0.031, 0.098, -0.262, 0.096) - 0.021);
  d = min(d, line(x, y, -0.031, 0.098, 0.172, -0.113) - 0.022);
  d = min(d, line(x, y, 0.172, -0.113, -0.122, -0.113) - 0.021);
  d = min(d, line(x, y, 0.262, 0.096, 0.122, -0.214) - 0.024);
  d = min(d, line(x, y, 0.124, -0.21, 0.206, -0.222) - 0.026);
  d = min(d, line(x, y, -0.122, -0.113, -0.141, -0.164) - 0.022);
  return min(d, line(x, y, -0.197, -0.169, -0.086, -0.169) - 0.026);
}
export function markHeight(x, z) {
  let d;
  if (x < 3.42 && x > 1.846) {
    const t = x - 3.084;
    d = min(max(abs(t) - 0.224, abs(mod(1.2 * t + z, 0.764) - 0.382) - 0.069), abs(abs(t) - 0.223) - 0.045);
    const y = mod(z + 10.9, 13.48) - 6.74;
    if (abs(y) < 2 && x < 2.812) d = min(d, arrow(x - 2.335, y + 0.976), bike(x - 2.335, y - 0.716));
  } else if (x > 5.226 && x < 7.69) {
    d = max(abs(abs(x - 6.461) - 1.117) - 0.046, abs(mod(z + 1.27, 3.527) - 1.764) - 0.64);
    if (abs(x - 6.44) < 0.63) d = min(d, arrow((x - 6.44) * 0.673, (mod(z + 10.91, 22.13) - 11.065) * 0.624));
  } else return 0;
  if (d > 0.008) return 0;
  const rough =
    sin(287 * x + 321 * z) +
    0.67 * sin(647 * x - 431 * z) +
    0.48 * sin(58 * x + 99 * z) +
    0.23 * sin(2741 * x - 1437 * z);
  const edge = max(0, min(1, 0.5 - 270 * (d + 0.00192 * rough)));
  const chips = max(0, rough - 1.56);
  return max(0, edge * (0.00267 + 0.000147 * rough - 0.00281 * chips));
}
