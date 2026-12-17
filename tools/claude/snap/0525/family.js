// Mrs Park is two flights up from the toy shop. Robin traces her quilt
// pattern onto a birthday card. Lou has turned it into a station roof.
import * as T from 'three';
import {box,group,plane,pi,line,add,pole,ring,ball,canvas,shapes,point,wall,animateParts,solid} from '../render.js';
import {variation} from '../street-trees.js';
import {handhold} from '../perches.js';
import {flat,photograph,framed,ink,ellipse,paperOnWall,stains} from '../printshop.js';
import {eased} from '../edges.js';
import {note,pinned,cup,pencil} from './post.js';
import {books,stack,wallBooks,standardLamp} from './interiors.js';
const {cos,sin,abs}=Math,half=pi/2,tau=pi*2;
const red=0xb63325,blue=0x2b5079,wood=0x643223,green=0x476744,straw=0xf0c668,ivory=0xf4e2bf,silver=0xadc5ce,black=0x232530;
function playBrick(x,y,z,angle,tint,tipped=false){
 group(x,y,z,angle,()=>{
 const w=.0317,d=.0157,h=.0095,t=.00126;
 box(0,h-.00063,0,w,t,d,tint);
 for(let a of [-1,1]){
 box(0,h*.5,a*(d-t)/2,w,h,t,tint);
 box(a*(w-t)/2,h*.5,0,t,h,d,tint);
 for(let i=0;i<4;i++){
 let x=(i-1.5)*.008;
 pole(x,h+.00085,.004*a,.00237,.0017,tint);
 box(x,h+.00179,.004*a,.0028,.00012,.00062,tint)
 }
 }
 for(let j=-1;j<=1;j++){
   let x=j*.008;
   for(let k=0;k<14;k++){
    let a=k*tau/14;
    box(x+.00283*sin(a),.0047,.00283*cos(a),.00138,.0094,.00067,tint,'white',a)
   }
 }
 flat('cad537','A  •  537',-.011,.0081,.0043,.0062,.0017,'#a9271d','#f2a38d','Arial',pi);
 },1,tipped?half:0)
}
function card(c,r){
 let wax=['#1d548f','#e79a27','#db3c3e','#16705f','#8d3964'];
 c.save();c.translate(59,237);c.rotate(-.045);
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
  c.strokeStyle=wax[(i+j*3)%5];
  c.lineWidth=r(3,10);
  for(let k=0;k<17;k++){
   let h=k*3,dx=.63*h;
   c.beginPath();c.moveTo(i*82+42-dx+r(-3,3),j*56+h);c.lineTo(i*82+42+dx+r(-6,5),j*56+h+r(-5,5));c.stroke()
  }
 }
 ink(c,'#b92129','bold 43px Chalkboard','LOU   +    ROBIN',181,294,341);c.restore()
}
export function twins(){
 // Allow a tiny visitor to get to the play mat from the dining room.
 group(4.109,0,-2.648,.032,()=>{
  const r=variation(3921);
  const colors=[red,blue,green,straw,ivory];
  for(let j=0;j<5;j++) for(let i=0;i<(j<3?4:5);i++){
    let x=-.189+.032*i+(j%2)*.016;
    playBrick(x,.0095*j,-.078,0,colors[(j+i*3)%5])
  }
  for(let j=0;j<12;j++)playBrick(-.197+r(.021,.363),0,r(-.051,.14),r(0,tau),colors[j%5]);
  box(-.103,.055,-.079,.192,.008,.038,red);
  for(let s of [-1,1])box(-.106,.068,-.079+.009*s,.173,.007,.026,blue,'white',0,s*.714);
  flat('station','GRANDMA’S',-.107,.0597,-.081,.147,.024,'#112633','#fdffdf','Arial');
  playBrick(.311,.00791,-.149,-.472,red,true);
  playBrick(.283,0,-.179,.501,straw);
  playBrick(.39,0,-.088,-.389,blue);
 });
 group(4.516,.288,-2.382,-half,()=>{
  // Measurement marks on the door jamb.
  box(0,.448,0,.115,1.47,.016,wood,'wood');
  for(let i=0;i<27;i++){
    box(i%2?.026:-.013,.182+i*.033,.009,.052,.003,.002,i%2?0xf6c658:0xdcdad9);
  }
  paperOnWall('heights','L   |   R',0,1.117,.01,.108,.048,'#e0d4a5','#422b23','Courier')
 });
 group(-2.267,0,-5.592,0,()=>{
 handhold('the twins’ table',point(0,0,0),point(1,0,0),1.23,.802,.786,false,.383);
 note('parksTrip',.436,.787,.209,.216,.097,'P.S. 3    /    GROUP   B','Class outing    Pier 46|I can chaperone   ✓|Two children.   No allergies.|Signed    Sun Park',2);
 note('bday',-.345,.786,-.017,.379,-.19,'HAPPY BIRTHDAY HALMONI','WE DREW YOUR QUILT',3,card);
 for(let i=0;i<4;i++){
 let x=-.51+i*.075;
 line(x,.794,.224,x+.056,.794,.315,.0069,[red,blue,straw,green][i]);
 line(x+.057,.794,.315,x+.065,.794,.329,.0058,[red,blue,straw,green][i],'twig');
 line(x+.009,.794,.238,x+.047,.794,.299,.0075,0xd5b786)
 }
 for(let i=0;i<4;i++){
  let x=-.082+i*.042,z=.219+.034*cos(i*1.732);
  ball(x,.838,z,.048,.067,.139,0xd9aa4b);
  ball(x,.846,z,.046,.057,.127,0xffedc4);
  if(i===2)ball(x,.875,z-.007,.008,.006,.019,wood)
 }
 ball(.45,.856,-.191,.143,.144,.154,0xe7b551);
 line(.449,.899,-.176,.48,.958,-.16,.005,wood);
 });
 framed(12,-4.796,1.65,-2.297,.608,half);
 stack([13,14,16,25,65,32],2.955,0,-2.668,.178,.82);
 // Clipped pass to the roof. The same coloured squares are on the yard chalk.
 pinned('parksRoof',.389,1.321,-2.766,.227,half,'MEMBERS ONLY','Robin   /    roof|Lou    /    subway|Grandma    /    both',3,.14)
}
function swatches(){
 canvas('madder',564,242,(c,W,H)=>{
 const r=variation(19);
 c.fillStyle='#9f191c';c.fillRect(0,0,W,H);
 for(let i=0;i<26;i++){
 c.fillStyle='#eedda3';c.fillRect(0,33*i,564,3);c.fillRect(i*48,0,6,242);
 c.fillStyle='#48141ac3';c.fillRect(0,33*i+4,564,11);c.fillRect(i*48+9,0,17,242);
 }
 c.fillStyle='#f9e8b1';c.fillRect(0,H-37,W,37);
 ink(c,'#9f191c','bold 22px Georgia','DAEGU    •    LOT  53     /    COTTON    POPLIN',37,H-11,491);
 for(let i=0;i<W;i+=2){c.fillStyle='#e8c38125';c.fillRect(i,0,1,H);c.fillStyle='#3616171b';c.fillRect(0,i,W,1)}
 stains(c,r,1833,W,H)
 });
 const cut=shapes.pinked=new T.PlaneGeometry(.307,.118,97,35),p=cut.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i);
  if(abs(x)>.152)x*=1-.023*((Math.floor(i/98))%2);
  p.setXYZ(i,x,y,.0015+.0014*sin(x*77+y*13)*cos(y*31))
 }
 cut.computeVertexNormals()
}
function cushion(x,y,z){
 group(x,y,z,-.14,()=>{
  for(let j=0;j<7;j++){
    let a=j*tau/7;
    ball(.016*cos(a),.016,.016*sin(a),.046,.031,.043,red,'velvet');
    ball(.009*cos(a),.03,.009*sin(a),.019,.004,.018,green)
  }
  for(let i=0;i<16;i++){
    let a=i*2.37,k=.009+.015*(i%5)/4,X=cos(a)*k,Z=sin(a)*k;
    line(X,.025,Z,1.28*X,.046,1.28*Z,.00034,silver);
    ball(1.28*X,.046,1.28*Z,.0036,.0036,.0036,[ivory,blue,straw][i%3],'white','metal')
  }
  line(.021,.027,0,.048,.02,0,.0009,green);
  add('ball',.059,.011,0,.023,.021,.033,0xc62c20,'velvet',0,-half);
  ring(.046,.019,0,.0043,.002,green,half)
 })
}
export function sewing(){
 swatches();
 group(3.797,0,-4.966,.076,()=>{
   for(let i=0;i<8;i++)add('cushion',0,.031+i*.045,.037,.421,.072,.317,[red,ivory,green][i%3],'pinetwill',0,.21*cos(i*16));
   add('pinked',0,.397,.017,1,1,1,0xffffff,'madder',-half,.031);
   for(let j=0;j<4;j++){
    let x=-.321+j*.21,z=j%2?.314:.236;
    add('pinked',x,.001+j*.001,z,1,1,1,0xffffff,'madder',-half,-pi*.328*j);
   }
   add('pinked',-.443,.00051,.017,1,1,1,0xffffff,'madder',-half,-.39);
   cushion(-.212,0,-.187);
   add('pebble',-.311,.005,-.133,.057,.013,.029,0xd8cdb9,'white',.25,-.263);
   for(let i=0;i<14;i++)ball(-.339+.002*i,.0011,-.118-.003*i,.003,.001,.004,ivory)
 });
 frozenGeese();
 standardLamp(.91,-1.168,1.548,0xf4bb77);
 wallBooks(1.247,1.707,-7.673,1.315,[7,63,62,33,78,12,5,44,11,36,23,79]);
 framed(12,4.791,1.442,-4.642,.79,-half,wood);
}
function frozenGeese(){
 // Pins, basted edges, and the last two triangles on the roll.
 for(let i=0;i<7;i++)for(let j=0;j<11;j++){
  const x=3.67+(i-3)*.28,y=1.621+(j-5)*.144;
  if(i%3===1&&j%2===1)ball(x,y+.068,-5.313,.012,.011,.012,j%3?straw:red);
 }
 line(2.64,2.448,-5.313,2.703,2.066,-5.296,.002,ivory);
 box(2.717,1.917,-5.312,.129,.253,.012,0x385454,'pinetwill',0,0,.18);
 pinned('selvedge',3.025,1.171,-5.314,.242,0,'Lot 53','The red from Daegu.|For Robin when she’s 18.|If I give it to her now|she’ll make a tent.',0,-.086)
}
export function seamKit(){cushion(.496,.816,.247)}
export function pedalThread(){
 const r=variation(273);
 for(let i=0;i<21;i++){
   let a=i*.981,rad=.036*Math.sqrt(i/21);
   let x=-3.597+rad*cos(a),z=-.817+rad*sin(a);
   if(i%2)ring(x,.001,z,.0031,.00067,i%4?ivory:straw,half);
   else ball(x,.002,z,.004,.004,.004,0xf8e4be,'white','porcelain')
 }
 line(-3.587,.002,-.833,-3.627,.002,-.867,.00072,silver);
 ball(-3.627,.002,-.867,.004,.004,.004,red)
}
export function dayMail(n,s){
 if(n===3){
  note('rubberBand',.47,.803,.177,.229,.103,'To my good Mrs Park','If you are still missing a cup|there is a man at the grate.|I saw him fishing there|with a bent spoon.   Lou',4);return true
 }
 if(n===9){
 note('bodice',.503,.802,.163,.216,-.216,'HARBOR CLEANERS','No. 812    /    IVORY BODICE|Picked up  10/28|Sleeves released    x  2|Two loose seed pearls',1);return true
 }
}
