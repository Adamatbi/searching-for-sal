// The street's sun. It rakes up the block from beyond Perry Street, low
// and a little to the east, so the market side is lit, the far side is in
// shade and the opening view looks into the light. No October sun over
// Manhattan stands there. It is placed the way a painter places one, for
// the picture. The sky, the street's shadow map, the glass and the figure
// rig all use this direction.
export const sunBearing = [0.317, 0.3197, -0.8929];
// The street's sun is nearly parallel to the glass, and a faithful beam
// would enter each window as a sliver behind its own jamb and curtain. The
// rooms take theirs from a sun swung towards the glass at the same height,
// the way a film crew sets a lamp outside a window.
export const roomSun = [0.806, 0.309, -0.504];
// The light of this hour in one place. The key is the sun and the fill is
// the sky. A fill near the strength of the key reads as an overcast day, so
// the fill is kept low and blue. A day and night cycle would vary these.
export const hourLight = `
const float sunGain=1.75,skyGain=.72,shadeCool=1.,toe=.1;
const float hazeNear=.003,hazeSun=.013,hazeSpread=2.5,knee=.6;
const float roomBase=.56,windowGain=1.25,lampGain=1.35,beamGain=1.;
`;
export const skyPaint = `
varying vec3 D;
uniform sampler2D noiseTex;
uniform vec3 sun;
uniform float time;
float noise(vec2 uv){return texture2D(noiseTex,uv).r;}
void main(){
 vec3 d=normalize(D);
 float h=max(d.y,.0),a=length(sun-d);
 float west=clamp(.45+.62*dot(d,sun),0.,1.);
 vec3 peach=mix(vec3(.91,.722,.696),vec3(1.,.639,.334),west);
 vec3 pale=mix(vec3(.493,.657,.816),vec3(.918,.794,.586),west);
 vec3 blue=mix(vec3(.132,.322,.552),vec3(.311,.49,.719),west);
 vec3 sky=mix(peach,pale,smoothstep(.0,.214,h));
 sky=mix(sky,blue,smoothstep(.091,.726,h));
 vec2 wind=vec2(.000084,-.000051)*time;
 // The last broken bank of the shower recedes over the east side. A
 // second, higher layer catches the light above the dry western horizon.
 vec2 p=1.974*d.xz/(.419+h);
 p=mat2(.838,.545,-.545,.838)*p;
 p.y*=1.132;
 vec2 drift=p*.096-wind;
 float rough=noise(drift*.64);
 float lay=noise(drift*.321+.243)*.6+.4*rough;
 vec2 uv=drift+.068*vec2(rough,lay)-wind*.364;
 float cloud=.39*noise(uv)+.26*noise(uv*2.62)+.13*noise(uv*6.4)+.22*lay;
 float c=smoothstep(.471,.612,cloud+.092*(.54-west))*
         smoothstep(.027,.197,h)*(1.-.313*west);
 float edge=smoothstep(.448,.6,cloud)-smoothstep(.54,.693,cloud);
 vec3 veil=mix(vec3(.538,.536,.653),vec3(1.,.722,.618),edge);
 sky=mix(sky,veil,c*.842);
 vec2 high=drift*vec2(.863,1.413)+wind*.5;
 float fine=noise(high)*.64+noise(high*2.285)*.36;
 sky=mix(sky,vec3(1.,.895,.823),.39*smoothstep(.56,.738,fine)*smoothstep(.043,.245,h));
 sky+=vec3(1.,.721,.363)*(.011/(.034+a*a*6.)+.089*exp(-a*4.));
 // The air itself is lit around a low sun: a broad bloom, and a band of
 // glare lying along the horizon beneath it.
 sky+=vec3(1.,.8,.5)*.3*exp(-a*2.3);
 sky+=vec3(1.,.74,.42)*.26*west*west*exp(-h*7.);
 sky+=vec3(1.,.927,.679)*(.013/(.021+a*a*43.));
 sky+=vec3(1.,.948,.71)*(1.-smoothstep(.012,.015,a));
 // Below the optical horizon an unbroken stratum of roof and trees.
 vec2 q=d.xz/(max(.003,-d.y)+.017);
 float city=noise(q*.315)*.066+.044*noise(q*.036);
 vec3 land=mix(vec3(.291,.276,.32),vec3(.611,.512,.433),west)+city;
 sky=mix(land,sky,smoothstep(-.012,.027,d.y));
 gl_FragColor=vec4(sky,1.);
}
`;
