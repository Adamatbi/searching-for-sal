import * as T from 'three';

// Four height fields in a single texture. Draw directly into the channels
// and wrap the brush, including anything crossing the boundary. The three
// fields and the fine scratches are sampled at different physical scales.
export function surfaces(renderer) {
  const n = 512,
    data = new Uint8ClampedArray(n * n * 4);
  let s = 786103;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { floor, abs, min, max, sin, cos, hypot } = Math,
    tau = 2 * Math.PI;
  const at = (x, y, j) => (((x & 511) + ((y & 511) << 9)) << 2) + j;
  const grain = new Float32Array(n);
  for (let x = 0; x < n; x++) grain[x] = r() - 0.5;
  for (let y = 0; y < n; y++) {
    let phase = (y * tau) / n;
    for (let x = 0; x < n; x++) {
      const a = (x * tau) / n,
        b = phase + 0.031 * sin(phase * 2 + a) + 0.008 * cos(phase * 3 - 2 * a);
      const vein = sin(16 * b + 0.5 * sin(5 * b) + 0.21 * sin(a) + 0.048 * sin(7 * a));
      const fine = grain[floor(n * (b / tau) + 0.34 * sin(6 * a)) & 511];
      const k = at(x, y, 0);
      data[k] = 59 + 49 * r();
      data[k + 1] = 125 + 24 * vein + 65 * fine + 8 * sin(135 * b) + 18 * (r() - 0.5);
      data[k + 2] = 96 + 66 * r();
      data[k + 3] = 129;
    }
  }
  // Tough aggregate, tiny feldspar inclusions, and the voids they leave
  // when the street sweeper pulls a loose grain out of old asphalt.
  for (let i = 0; i < 7080; i++) {
    const x = n * r(),
      y = n * r(),
      w = i < 870 ? 4.3 + 15 * r() ** 2 : 1.2 + 4 * r(),
      h = w * (0.43 + 0.54 * r());
    const a = r() * tau,
      u = cos(a),
      v = sin(a);
    const tone = 112 + 124 * r(),
      facet = (r() - 0.5) * 44,
      notch = r() * 0.3;
    for (let j = floor(y - w); j <= y + w; j++)
      for (let k = floor(x - w); k <= x + w; k++) {
        const dx = ((k - x) * u + (j - y) * v) / w,
          dy = ((j - y) * u - (k - x) * v) / h;
        const span =
          max(abs(dx), abs(dy), abs(dy * 0.736 + dx * 0.705) + notch, abs(dy * 0.75 - dx * 0.83)) +
          0.049 * r();
        if (span >= 1) continue;
        const id = at(k, j, 0);
        const q = tone + facet * dx - 19 * dy + 14 * (r() - 0.5) - (79 * max(0, span - 0.7)) / 0.3;
        data[id] = max(data[id], q);
      }
  }
  // Open vessels in the wood follow the long axis. Old plaster has
  // tiny pinholes with a raised lip, larger where a nail has been.
  for (let i = 0; i < 1542; i++) {
    const x = r() * n,
      y = r() * n,
      w = 3.56 + 24 * r() ** 4,
      h = 0.52 + r() * 0.949,
      shade = 46 + 64 * r();
    for (let k = floor(x - w); k < x + w; k++) {
      const t = (k - x) / w,
        c = y + 1.14 * t,
        dx = h * (1 - t * t);
      for (let j = floor(c - 2); j < c + 2; j++) {
        const id = at(k, j, 1);
        data[id] -= shade * min(1, max(-0.22, dx - abs(c - j)));
      }
    }
    const size = 0.83 + 6.13 * r() ** 5;
    for (let j = floor(y - size); j <= y + size; j++)
      for (let k = floor(x - size); k <= x + size; k++) {
        const t = hypot(k - x, j - y) / size;
        if (t < 1) data[at(k, j, 2)] += t > 0.64 ? 41 : -119 * (1 - t * t);
      }
  }
  for (let i = 0; i < 174; i++) {
    const x = r() * n,
      y = r() * n,
      w = 13 + 249 * r() ** 2;
    const a = r() * tau,
      dx = cos(a),
      dy = sin(a),
      bend = (r() - 0.5) * 0.43,
      l = 23 + 87 * r();
    for (let j = 0; j < w; j++) {
      const b = j / w,
        k = bend * j * (1 - b);
      const u = x + j * dx + k * dy,
        v = y + j * dy - k * dx;
      const depth = sin(b * Math.PI) * l;
      data[at(u, v, 3)] -= depth;
      data[at(u - dy, v + dx, 3)] += 0.54 * depth;
    }
  }
  const texture = new T.DataTexture(new Uint8Array(data.buffer), n, n);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.generateMipmaps = texture.needsUpdate = true;
  return texture;
}

export function stock(map) {
  if (/^(woven|carpet|cloth|tartan|persian|jazzrug|runner|irisFloor)/.test(map)) return 6;
  if (map === 'wood' || map === 'floor-oak') return 1;
  if (map === 'road') return 2;
  if (map === 'humus') return 3;
  if (map === 'stone' || map.startsWith('floor-')) return 4;
  if (map === 'limewash') return 5;
  return 0;
}
export const closeSurface = `
 #if defined(LIT)||defined(GROUND)||defined(SLAB)||defined(TAR)||defined(SHINGLES)
 if(stock>0. && dist<1.54 && pass==0){
   float close=1.-smoothstep(.149,1.52,dist);
   float tiny=1.-smoothstep(.058,.425,dist);
   float near=1.-smoothstep(.008,.073,dist);
   vec2 noise=texture2D(grain,xy*1.67).rb-.5;
   vec2 p=xy+noise*.00092;
   vec2 rotated=mat2(.618,.786,-.786,.618)*p;
   vec4 wear=texture2D(reliefMap,rotated*3.728);
   vec4 pits=texture2D(reliefMap,p*27.781);
   vec4 dust=texture2D(reliefMap,rotated*151.49);
   float h=0.,tone=0.;
   if(stock==1.){
     // On an old pine floor the checks follow the run of the board.
     vec2 fibers=vec2(xy.x,p.y+.00039*noise.x);
     vec4 longgrain=texture2D(reliefMap,fibers*vec2(3.081,11.57));
     vec4 detailgrain=texture2D(reliefMap,fibers*vec2(16.567,53.27));
     float rings=longgrain.g-.483;
     float shortgrain=detailgrain.g-.483;
     float groove=min(0.,rings+.039)*min(1.,.8-.64*noise.r);
     tone=close*(rings*.361+groove*.768+(wear.a-.5)*.77)
          +tiny*(shortgrain*.529+(pits.a-.5)*.675)+near*(dust.g-.48)*.545;
     h=close*(rings*.000369+(wear.a-.5)*.000331)
        +tiny*(shortgrain*.000099+(pits.a-.5)*.00015)+near*(dust.g-.5)*.000027;
   }else if(stock>=2.&&stock<=4.){
     float gravel=stock==4.?.39:stock==3.?1.38:1.;
     vec4 coarse=texture2D(reliefMap,p*(stock==2.?5.83:10.783));
     vec4 chip=texture2D(reliefMap,rotated*17.927);
     float coarseH=coarse.r-.5;
     float seam=1.-smoothstep(.26,.564,coarse.r);
     float pocket=smoothstep(.474,.851,max(chip.r,pits.r)-.21*seam);
     float quartz=pocket*smoothstep(.425,.734,coarse.r);
     float crushed=pits.r-.5;
     tone=(.692*coarseH-.215*seam)*gravel*close;
     tone+=tiny*gravel*(crushed*.525+quartz*.349-.219*(1.-pocket));
     tone+=(dust.b-.5)*.991*near+.471*(pits.b-.5)*tiny;
     h=gravel*(close*(coarseH*.00185-.00035*seam)+tiny*(chip.r-.459)*.000553)
       +tiny*(pits.r-.5)*.000257+near*(dust.b-.5)*.000057;
     albedo+=close*max(0.,quartz-.453)*vec3(.106,.093,.075)*gravel;
   }else if(stock==6.){
     // Twisted warps pass over alternating wefts. The strand shadows
     // follow a physical pitch rather than the size of the applied rug.
     vec2 loom=xy*vec2(346.,361.)+.152*noise;
     float cell=sin(loom.x*3.141593)*sin(loom.y*3.141593);
     float weft=smoothstep(-.035,.035,cell);
     float side= mix(fract(loom.x),fract(loom.y),weft)-.5;
     float along=mix(loom.y,loom.x,weft);
     float yarn=sqrt(max(0.,1.-side*side*4.));
     float ply=cos(6.2831853*(3.*side+.97*along+.151*noise.x));
     float ripple=1.-smoothstep(.154,.438,max(fwidth(loom.x),fwidth(loom.y)));
     float fuzz=(dust.b-.51);
     tone=close*.268+close*ripple*(.62*(yarn-.846)+.127*ply-.34*(1.-smoothstep(0.,.091,abs(cell)))+.049*weft)+.63*fuzz*near;
     h=ripple*close*(.00081*yarn+.000059*ply)+.000084*near*fuzz;
   }else if(stock==5.){
     // Roller stipple, attenuated edge scars, pinholes and brush strokes.
     vec2 brush=vec2(xy.y,xy.x+noise.y*.00096);
     vec4 stroke=texture2D(reliefMap,brush*vec2(.931,11.738));
     float raised=stroke.g-.48;
     float stipple=pits.b-.49;
     float marks=wear.a-.5;
     tone=close*(raised*.163+marks*.461)+tiny*(stipple*.55+(pits.a-.5)*.397)+near*(dust.b-.48)*.53;
     h=close*(raised*.000179+marks*.000298)+tiny*stipple*.000154+near*(dust.g-.5)*.000039;
   }
   vec3 a1=dFdx(P),a2=dFdy(P);
   vec3 r1=cross(a2,n),r2=cross(n,a1);
   float area=dot(a1,r1);
   vec3 bump=(r1*dFdx(h)+r2*dFdy(h))*(sign(area)/max(abs(area),2.e-12));
   vec3 perturb=clamp(bump,vec3(-.63),vec3(.63));
   // Small ridges still face the sky and the opposite shop window in
   // open shade. Use that soft direction for shallow relief.
   float sideLight=dot(perturb,normalize(vec3(-.623,.397,.641)));
   albedo*=clamp(1.+tone-.46*sideLight,.32,1.567);
   n=normalize(n-perturb);
 }
 #endif`;

export const leavesOfPaper = `
 #ifdef PAPER
   float margin=min(.5-abs(U.x-.5),.5-abs(U.y-.5));
   float rim=1.-smoothstep(.0005,.006,margin);
   vec2 fibre=vec2(xy.x*47.,xy.y*194.);
   vec3 pulp=texture2D(grain,fibre).rgb;
   float rough=.126*(pulp.r-.5)+.071*(pulp.g-.5);
   vec3 parchment=vec3(.952,.867,.737);
   float ink=1.-dot(albedo,vec3(.257,.658,.085));
   if(!gl_FrontFacing)albedo=mix(parchment,albedo,.49);
   float back=max(0.,dot(-n,sun));
   irradiance=max(irradiance,vec3(.501,.412,.31))+vec3(.29,.218,.14)*(.44+.68*back)*(1.-.67*ink);
   albedo=mix(albedo,tex.rgb*C,.8)*(1.+macro*rough-.325*rim);
   spec*=.14;
 #endif`;
