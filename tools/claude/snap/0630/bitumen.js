import { tanks } from './eaves.js';
export const drop = [tanks[7][0] + 0.691, -tanks[7][1]];
export const dropPeriod = 2.419;
export const dropHeight = 0.604;
export const dripAge = Math.sqrt((2 * dropHeight) / 9.81);
export const cushions = Array.from({ length: 8 }, () => []);
// All distances in metres in the facade coordinate frame. The water and
// gravel share the centre of a fall cut in the tar at each drain.
export const scuppers = [
  [2.621, 5.223],
  [-3.259, 4.857],
  [-2.718, 4.644],
  [3.507, 5.079],
  [3.896, 5.472],
  [-3.681, 4.936],
  [-3.439, 5.078],
  [3.857, 4.719],
];
export const roofing = `
#ifdef TAR
 if(P.y>13.546 && a.y>.82){
  vec2 where=vec2(sign(P.x)*localZ,depth);
  int index=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>0.);
  vec2 low[8]=vec2[8](${scuppers.map((p) => 'vec2(' + p.join(',') + ')').join(',')});
  vec2 rad=(where-low[index])*vec2(.817,1.072);
  float well=length(rad);
  vec3 bit=texture2D(grain,P.xz*.52).rgb;
  float stain=texture2D(grain,P.xz*1.894).r;
  vec2 quick=texture2D(grain,P.xz*17.).gb;
  float near=1.-smoothstep(.71,4.85,dist);
  // Crazing in the sun-baked pitch. Warp the cell edges to keep each
  // blister irregular and roll the pitch up on both sides of a split.
  if(dist<5.){
   vec2 p=where*15.162+vec2(.549*stain,.33*detail)+.081*quick;
   vec2 f=fract(p), close=vec2(19.);
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     vec2 base=vec2(float(i),float(j));
     vec2 cell=floor(p)+base;
     vec2 hash=fract(52.98*fract(vec2(dot(cell,vec2(.07558,.11561)),dot(cell,vec2(.16539,.050992)))));
     vec2 d=base+.763*hash+.118-f;
     float D=dot(d,d);
     close=vec2(min(D,close.x),min(close.y,max(D,close.x)));
   }
   float edge=sqrt(close.y)-sqrt(close.x);
   float crack=(1.-smoothstep(.006,.046+.018*dist,edge))*(.31+.69*smoothstep(.35,.689,bit.g))*near;
   col*=1.-.754*crack;
   col+=near*vec3(.121,.107,.082)*exp(-abs(edge-.073)*31.)*bit.g;
   vec3 grit=texture2D(grain,P.xz*129.).rgb;
   float pit=smoothstep(.676,.84,grit.b);
   col*=1.+near*(.51*(quick.r-.5)+.179*(grit.g-.5)+.366*pit);
  }
  float flashing=1.-smoothstep(.044,.203,abs(depth-7.916)-.272*bit.g-.081*detail);
  flashing=max(flashing,1.-smoothstep(.048,.298,abs(where.x)-4.494-.217*bit.b));
  float silver=flashing*smoothstep(.32,.561,.21*stain+.47*bit.r+.17*g.g+.22*quick.g);
  col=mix(col,vec3(.584,.573,.536)*irradiance*(.924+.18*detail),silver*.81);
  float tar=pow(fract((where.x+5.)/.908),34.);
  col*=1.+.186*tar+.18*(stain-.5);
  float brushed=texture2D(grain,P.xz*vec2(.7,6.57)).r;
  float depression=.61*bit.r+.15*stain+.24*g.r+.039*brushed+.042*detail;
  float water=max(smoothstep(.704,.781,depression),1.-smoothstep(.338,.736,well-.31*stain));
  vec2 drip=where-vec2(${drop[0]},${drop[1]});
  float pool=0., bank=1.;
  if(index==7 && dot(drip,drip)<.26){
    vec2 rim=drip*vec2(.87,1.177);
    rim.x+=.033*sin(11.*rim.y)+.017*cos(26.*rim.y+.2);
    float shore=length(rim)-.239+.066*(stain-.5)+.012*(quick.x-.5)+.055*detail+.015*sin(49.*rim.x+3.7);
    float coverage=max(.00074, fwidth(shore)*.55);
    pool=1.-smoothstep(-coverage,coverage,shore);
    bank=abs(shore);
    water=max(water,pool);
    // This morning's larger pool left a band of damp pitch.
    col*=1.-.34*(1.-smoothstep(.009,.047+.017*fine,shore));
    col=mix(col,vec3(.029,.044,.046),.53*pool);
    col+=vec3(.26,.248,.173)*(1.-smoothstep(0.,.0015+coverage,bank))*(.39+.6*quick.y);
  }
  col*=1.-.244*water;
  vec2 ripple=vec2(.41*sin(well*93.-3.542*time),cos(well*109.-3.08*time))*(1.-smoothstep(.15,.639,well));
  if(pool>.0){
   // At this scale both fronts and even their brief negative troughs
   // are visible. Their centres match the free-fall calculation.
   float age=mod(time+${dropPeriod}-${dripAge},${dropPeriod});
   float radius=length(drip);
   for(int k=0;k<2;k++){
    float t=age-float(k)*.119;
    float d=radius-(.006+.432*t);
    float power=step(.0,t)*(1.-smoothstep(.094,.59,t))*pool;
    float capillary=exp(-abs(d)*273.)*power;
    ripple+=normalize(drip.yx+vec2(.00001))*sign(d)*capillary*2.8;
    col+=vec3(.281,.32,.347)*capillary*(.563+.411*cos(687.*d));
   }
  }
  if(pass==0 && water>.02 && reflectionsOn.z>1.5){
    vec2 at=gl_FragCoord.xy/resolution;at.y=1.-at.y;
    float fresnel=pow(1.-max(0.,-dir.y),4.);
    vec3 ref=textureLod(wetImage,at+.0061*(quick-.5)*(1.-pool*.58)+.0033*ripple,.56+.485*stain-.34*pool).rgb;
    col=mix(col,ref,water*(.244+.474*fresnel+.162*pool));
  }
  col+=pow(max(0.,dot(reflect(dir,vec3(0,1,0)),sun)),151.)*shade*water*vec3(.47,.266,.108);
 }
#endif`;

// A trapped bubble in the pitch raises a shoulder just proud of the
// membrane. Use the same radii for drawing and footing at insect scale.
export const blisters = scuppers.map(([x, d], id) =>
  Array.from({ length: 6 }, (_, j) => {
    const a = 0.576 + j * 0.296 + id * 0.39,
      r = 0.712 + j * 0.137;
    return [
      x - Math.sign(x) * r * (0.24 + Math.cos(a) ** 2),
      d + Math.sin(a) * 0.446,
      0.02 + 0.011 * ((id + 2 * j) % 5),
      0.016 + 0.013 * ((id + j) % 3),
      0.003 + 0.0017 * (j % 4),
    ];
  }),
);
export function raisedTar(id, x, d) {
  let rise = 0;
  for (const [u, z, r, s, h] of cushions[id]) {
    if (Math.abs(x - u) > r || Math.abs(d - z) > s) continue;
    const q = ((x - u) / r) ** 2 + ((d - z) / s) ** 2;
    if (q < 1) rise = Math.max(rise, Math.sqrt(1 - q) * h);
  }
  if (d < 4.14 || d > 5.995) return rise;
  for (const [u, z, r, s, h] of blisters[id]) {
    const w = ((x - u) / r) ** 2 + ((z - d) / s) ** 2;
    if (w < 1) rise = Math.max(rise, Math.sqrt(1 - w) * h);
  }
  return rise;
}
