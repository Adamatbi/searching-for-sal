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
  col*=1.-.244*water;
  vec2 ripple=vec2(.41*sin(well*93.-3.542*time),cos(well*109.-3.08*time))*(1.-smoothstep(.15,.639,well));
  if(pass==0 && water>.02 && reflectionsOn.z>1.5){
    vec2 at=gl_FragCoord.xy/resolution;at.y=1.-at.y;
    float fresnel=pow(1.-max(0.,-dir.y),4.);
    vec3 ref=textureLod(wetImage,at+.0061*(quick-.5)+.0033*ripple,.56+.485*stain).rgb;
    col=mix(col,ref,water*(.244+.474*fresnel));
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
  if (d < 4.14 || d > 5.995) return 0;
  let rise = 0;
  for (const [u, z, r, s, h] of blisters[id]) {
    const w = ((x - u) / r) ** 2 + ((z - d) / s) ** 2;
    if (w < 1) rise = Math.max(rise, Math.sqrt(1 - w) * h);
  }
  return rise;
}
