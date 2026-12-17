import { mailTime } from './time.js';
// Distances are metres. d increases into either shop. Both inspection
// chutes feed one street-wide network at the T below the night club.
export const stops = [8.16, 14.66, 0.52, -1.64, -10.13, -4.92, -17.61, -15.71];
export const slot = 7.235,
  end = 7.466,
  track = 7.547,
  invert = -0.155;
export const crossing = -3.46,
  westJunction = -4 - track,
  eastJunction = 15.35 + track;
export const feederY = -0.327,
  bridgeLength = 0.83;
export const hatchX = 3.324;
export function station(x, z) {
  const west = x < 0;
  let id = west ? 0 : 1;
  for (let k = id + 2; k < 8; k += 2) if (Math.abs(stops[k] - z) < Math.abs(stops[id] - z)) id = k;
  return { id, d: west ? -4 - x : x - 15.35, offset: Math.abs(z - stops[id]) };
}
export function below(x, y) {
  return y < -0.000001 && y > -0.404 && ((x < -4 && x > -13) || (x > 15.35 && x < 24.35) || y < -0.137);
}
export const branchDistance = (x) => Math.min(x - westJunction, eastJunction - x);
export const branchLevel = (d) =>
  invert + (feederY - invert) * Math.min(1, Math.max(0, (d - 0.025) / bridgeLength));
// The flared upper mouth and lower threshold are wider than the run.
export function lip(d) {
  return 0.024 + Math.max(0, slot + 0.058 - d) * 0.18 + Math.max(0, d - end + 0.049) * 0.187;
}
export function underfoot(x, z, from, h) {
  if (from > 0 || x < -13 || x > 24.35 || (from === 0 && h > 0.012)) return;
  if (from < -0.137 && Math.abs(z - crossing) < 0.017 && branchDistance(x) >= 0)
    return h > 0.012 ? NaN : branchLevel(branchDistance(x));
  if (x >= -4 && x <= 15.35) return from < -0.137 ? NaN : undefined;
  if (from < -0.167) return NaN;
  const { d, offset, id } = station(x, z);
  if (from === 0) {
    if (d < slot || d >= slot + 0.047 || offset >= lip(d) + 0.003) return;
    if (d > slot + 0.006 || offset >= lip(d)) return NaN;
  }
  if (h > 0.012) return NaN;
  if (d <= slot && from > -0.006) return 0;
  if (d < end && d >= slot && offset < lip(d)) return (invert * (d - slot)) / (end - slot);
  const room = offset < 0.114 && d >= end && d < track + 0.053;
  const tube = Math.abs(d - track) < 0.016 && z <= stops[id % 2] + 0.114 && z >= stops[6 + (id % 2)] - 0.114;
  if (room || tube) return invert;
  return NaN;
}
// Walking into either funnel: spend part of the forward stride following
// the brass rail. Deliberate lateral motion still lets you walk away.
export function steerPost(x, z, y, dx) {
  if (!dx || y > 0 || y < invert - 0.0001) return 0;
  const { d, id, offset } = station(x, z);
  const entering = (x < 0 ? -dx : dx) > 0;
  if (d < slot - 0.031 || d > end + 0.061 || offset > 0.049) return 0;
  if ((entering && d >= end) || (!entering && d <= slot)) return 0;
  if (y === 0 && d > slot + 0.008) return 0;
  const room = Math.max(0.003, 0.52 * lip(Math.max(slot, Math.min(end, d))));
  const nudge = Math.min(Math.abs(dx) * 0.87, Math.max(0, offset - room));
  return Math.sign(stops[id] - z) * nudge;
}
export function tunnelGuide(x, z) {
  if (branchDistance(x) > 0.014) {
    if (Math.abs(z - crossing) < 0.021)
      return [x < 5.65 ? westJunction : eastJunction, crossing, 'Post junction'];
  }
  const { d, offset, id } = station(x, z);
  const to = (depth) => [id % 2 ? 15.35 + depth : -4 - depth, stops[id], 'Up to the shop'];
  if (offset > 0.112) return to(track);
  if (d <= end) return to(slot - 0.02);
  if (offset > 0.014) return to(Math.max(d, end + 0.021));
  return to(slot - 0.02);
}

export function capsuleZ(side, t) {
  const u = mailTime(t) / 25;
  const a = stops[side] + 0.143,
    b = stops[side + 6] - 0.143;
  return side ? b + u * (a - b) : a + u * (b - a);
}
export const relayLight = `
 if(P.y<-.0001 && P.y>-.382 && ((depth>7.13 && depth<7.68) || (abs(P.z+3.46)<.029 && P.y<-.137))){
   bool west=P.x<0.;
   float shutter=mod(time+12.,25.)*.04;
   float tram=west?mix(8.303,-17.753,shutter):mix(-15.853,14.803,shutter);
   float passLamp=(1.-smoothstep(.019,.236,abs(P.z-tram)))*smoothstep(7.41,7.545,depth);
   float buzz=(1.-smoothstep(.005,.063,abs(P.z-tram)))*(.73+.27*cos(time*128.));
   int shop=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(!west);
   float positions[8]=float[8](${stops.join(',')});
   vec3 colours[8]=vec3[8](vec3(.95,.54,.295),vec3(.483,.957,.981),vec3(.81,.94,.476),vec3(1.,.478,.181),vec3(1.,.69,.369),vec3(1.,.364,.414),vec3(.731,.897,.992),vec3(.979,.35,.263));
   float along=abs(P.z-positions[shop]);
   float b=1.-smoothstep(.113,.161,along);
   float room=b*smoothstep(7.389,7.472,depth);
   vec3 L=vec3((west?-11.562:22.912),-.122,positions[shop])-P;
   L.z+=.058*round(P.z>positions[shop]?1.:-1.);
   float direct=.099+.88*max(0.,dot(n,normalize(L)));
   vec3 soft=mix(vec3(.166,.114,.106),vec3(.119,.141,.174),.5+.49*n.y);
   vec3 localLight=vec3(.356,.276,.231)*(.79+.31*n.y);
   localLight+=colours[shop]*(.196+direct*.46)/(.982+525.*dot(L,L));
   vec3 reflected=reflect(dir,n);
   float band=fract((depth<7.126?P.x:P.z)*6.53595+.705);
   float pool=pow(max(0.,1.-2.*abs(band-.5)),2.);
   vec3 tubeLight=soft+vec3(.324,.21,.107)*(.51+pool)*(.47+.53*max(0.,n.y));
   float sky=smoothstep(-.08,-.005,P.y)*(1.-smoothstep(7.267,7.382,depth));
   vec3 bounce=mix(tubeLight,localLight,room)*(1.-.32*buzz)+vec3(.374,.389,.442)*sky;
   bounce+=vec3(.862,.581,.237)*passLamp;
   float mottled=texture2D(grain,xy*29.91).g-.5;
   col=albedo*bounce*(.931+.294*mottled+.19*detail+.16*fine);
   #ifdef METAL
     float spark=pow(max(.0,dot(reflected,normalize(L))),23.);
     col+=vec3(.359,.233,.128)*(spark+.547*pow(abs(reflected.y),13.))+.044*vec3(.61,.82,1.)*pow(1.-abs(dot(dir,n)),2.);
   #endif
   #if defined(SIGN)||defined(LABEL)
     col=albedo*(vec3(.419,.411,.38)+bounce*.124);
   #endif
 }
`;
