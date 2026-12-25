import {paintPerson} from './identity.js';
// Props in hand use the same joint positions as all other actions. Never
// change the sentence, and never attach a prop from a neighbouring clause.
import {rig} from './rig.js';
import {art} from './property.js';
import {pens} from './paper.js';
const pi=Math.PI;
const clamp=x=>Math.min(1,Math.max(x,0));
const shirtColors={white:['#fffdf5','#b4c4cb'],blue:['#3774c2','#294575'],red:['#e6463a','#a92b28'],black:['#302e3b','#212234'],yellow:['#ffcb47','#bf873f'],green:['#63a54d','#397640'],pink:['#ef8198','#bc455c']};
const ink='#314867';
function action(s){
 const v=s.word,o=s.obj.toLowerCase();
 if(s.passive||s.neg||!s.cast.length||s.art?.subj||s.iobj||s.form==='exist'||s.emerge||s.layout||s.state||!o||o==='?')return '';
 if(v==='wear'&&/\b(shirts?|dress|gowns?|jackets?|uniforms?)\b/.test(o))return 'dress';
 if(v==='wear'&&/\b(hats?|caps?)$/.test(o))return 'hat';
 if(v==='read'&&!/\b(time|face|mind|thermometer|temperature|signs?|music|maps?)\b/.test(o))return 'read';
 if(/^(eat|taste|bite|drink|sip)$/.test(v)&&!s.actors[1]?.p)return 'eat';
 if(/^(write|draw|sketch)$/.test(v)&&!s.actors[1]?.p&&!/\b(wall|fence|house|door|ceiling|gate|floor|room|attention|line of|water|conclusion)\b/.test(o))return 'write';
 if(v==='watch'&&/\b(tv|television|videos?|films?|movies?|shows?|programs?|news|cartoons?)\b/.test(o))return 'watch';
 if(v==='listen'&&/\b(music|radio|songs?|news)\b/.test(o))return 'listen';
 if(/^(cook|fry|boil|bake)$/.test(v)&&!/cake|bread|cookies|oven/.test(o))return 'cook';
 if(v==='play'&&/\b(piano|guitar|violin|flute|drums?|trumpet)\b/.test(o))return 'music';
 return '';
}
function paper(g,pen,w,h,t,draw){
 const {rect:r,line:l,oval:o,poly:f}=pen;
 r(-w/2,-h/2,w,h,'#fffcdf',4);l('#de935e',2,-w*.37,-h*.49,-w*.37,h*.49);
 for(let i=0;i<4;i++)l('#d1e3dd',1.7,-w*.48,-h*.3+i*h*.2,w*.48,-h*.3+i*h*.2);
 if(draw){
   g.save();g.beginPath();g.rect(-w/2,-h/2,w*clamp(t*1.25),h);g.clip();draw();g.restore();
 }else{
   for(let i=0;i<3;i++){
     const u=clamp(t*3-i);
     if(u)l(ink,3,-w*.28,-h*.31+i*h*.2,w*(-.28+u*(i===2?.39:.59)),-h*.31+i*h*.2);
   }
 }
}
function spread(g,p,t,news){
 const {rect:r,line:l,path:a,poly:f}=p;
 const d=news?'#fbf6db':'#3f9693';
 a(d,'M-58 -28Q-25 -36 0 -16Q28 -36 58 -28L53 29Q18 23 0 36Q-28 24 -53 29Z');
 for(let i of [-1,1]){
   g.save();g.scale(i,1);
   a('#fff6d7','M1 -17Q24 -39 52 -33L49 -23Q20 -22 1 -11Z');
   l('#c7874c',1,3,-15,31,-26,48,-26);
   if(news)for(let j=0;j<5;j++)l(ink,3,10,-8+j*7,44,-18+j*7);
   else if(i===1){l('#f1c14a',6,14,0,42,-9);l('#fff1c8',3,15,10,35,4)}
   g.restore();
 }
 const turn=Math.cos(2*pi*t);
 if(t>.05&&t<.96)f('#fffef2',0,-18,turn*48,-34-Math.sin(pi*t)*13,turn*44,-24,0,-11);
 l('#296765',3,0,-14,0,33);
}
export function stageAction(g,s,{w,top,area,floor,tall,visible,mark,pill,icon,disk,placeInTime,atTime,focus,phase,anchor}){
 if(!tall||!visible('verb')||!visible('obj')||!visible('subj')||!visible('thing'))return false;
 const kind=action(s);if(!kind)return false;
 const {cast}=s,n=cast.length,verb=s.word,o=s.obj.toLowerCase();
 const drinking=/^(drink|sip)$/.test(verb),t=phase,wave=Math.sin(4*pi*t);
 const {rect:r,line:l,oval:e,poly:f,path:a,stroke:linePath}=pens(g);
 const hand=kind==='eat'||kind==='read',shared=/^(write|cook|watch|listen)$/.test(kind);
 const board=kind==='write'&&(visible('place')&&/\b(blackboard|chalkboard|board)\b/.test(s.place)||visible('manner')&&/chalk/.test(s.manner));
 const prop=/healthy food/.test(o)?'🥗':/flowers/.test(o)?'🌼':s.art?.obj||art(o,s.actors[1]);
 if((kind==='eat'||kind==='music')&&!prop)return false;
 const size=Math.min(area/(kind==='hat'?411:365),w/(n>1?shared?542:464:shared?410:315));
 const seat=shared?atTime(.28,.36,.44):atTime(.31,.47,.69);
 const span=n===2?190:0;
 const x=Math.max((span/2+(cast.some(c=>c.startsWith('she'))?138:108))*size,Math.min(seat*w,w-(span/2+(shared?224:129))*size));
 const base=top+(area+310*size)/2+size*(kind==='hat'?22:0);
 const center=x+span*size/2;
 placeInTime(x);
 const paperPen=pens(g);
 const table=shared&&kind!=='listen',dx=137;
 function surface(y){
   r(42,y,169,12,'#bd7141',4);r(42,y,169,5,'#efb473',3);
   for(let x of [58,178])r(x,y+12,13,-y-12,'#9e5a38',3);
 }
 const at=(x,y,angle,fn)=>{g.save();g.translate(x,y);g.rotate(angle);fn();g.restore()};
 for(let i=n-1;i>=0;i--){
   const name=cast[i],cx=center-i*190*size;
   const pose=rig.motion({...s.type,icon:({eat:drinking?'cup':'mouth',read:'book',write:'pen',watch:'eye',listen:'ear',cook:'mix',dress:'shirt',hat:'shirt',music:'book'})[kind]},t,s.expression);
   if(kind==='dress'){
     pose.shirt=shirtColors[o.match(/white|black|yellow|green|pink|red|blue/)?.[0]]||(/dark|uniform/.test(o)?shirtColors.black:shirtColors.blue);
     pose.skirt=/dress|gown/.test(o);
   }
   pose.elder=/grand(father|mother|ma|pa|parents)|elderly|old (man|woman)/i.test(s.subj);
   if(kind==='read')pose.head=.24+.05*wave;

   const [hx,hy]=pose.arms[1].p[2];
   disk(cx,base+2,65*size,'#63361f24',8*size);
   g.save();g.translate(cx,base);g.scale(size,size);
   paintPerson(g,name,pose,'back',s.wardrobe?.subj[i]);
   if(i===0&&table&&!board)surface(kind==='watch'?-112:-138);
   if(kind==='read')at(hx+15,hy-10,.06*wave,()=>{
     if(/tablet|internet|phone|computer/.test([visible('place')&&s.place,visible('manner')&&s.manner,visible('sobj')&&s.sobj,o].join(' '))){
       r(-36,-43,76,92,ink,6);r(-30,-37,64,76,'#eef7fa',3);e(3,44,3,3,'#9bb5bc');
       for(let j=0;j<4;j++)r(-20,-28+14*j,43-(j===3?12:0),6,j===0?'#479b8d':ink,3);
     }else spread(g,paperPen,t,/news|column|article/.test(o));
   });
   if(kind==='eat'){
     const bite=clamp((t-.56)*4),d=drinking?49:48-10*bite;
     at(hx+20,hy-11,drinking?-.8*Math.sin(pi*t):-.17,()=>{
       icon(drinking?(/tea|coffee/.test(o)?'☕':'🥛'):prop,0,0,d);
     });
   }
   if(kind==='hat')at(pose.neck[0]-9,pose.neck[1]-83-27*(1-t),pose.head,()=>{
     const c=/brown/.test(o)?'#95542d':/red/.test(o)?'#e14c39':'#245b9c';
     e(0,0,52,15,c);r(-33,-36,66,35,c,10);r(-33,-14,66,10,'#fdbc45',3);
   });
   if(kind==='music'){
     if(/piano/.test(o)){
       r(23,-166,99,26,ink,5);for(let x of [31,103])r(x,-145,11,145,'#624039',3);
       for(let j=0;j<8;j++)r(27+j*11,-163,10,15,'#fffdf7');
       for(let j of [1,2,4,5,6])r(23+j*11,-163,6,9,ink);
     }else icon(prop,48,-146+4*wave,/guitar|violin/.test(o)?124:92);
     for(let j=0;j<3;j++)icon('🎵',55+j*22,-240-j*23-8*wave,26);
   }
   if(!i){
     if(kind==='cook'){
       icon(prop,148,-237,70);
       r(52,-158,105,21,'#2a4b60',8);r(33,-160,79,7,'#7e5533',4);
       e(104,-159,49,7,'#dc843f');
       for(let j=0;j<5;j++)e(72+j*15,-161-12*Math.abs(Math.sin(t*8+j)),8,5,j%2?'#81ab39':'#fbc555');
       for(let j=0;j<3;j++)linePath('#fff',4,`M${74+18*j} -180q12 -10 0 -20t0 -20`);
       l('#885032',6,hx,hy,85+wave*14,-153);
     }
     if(board){
       r(60,-257,154,127,'#ae7145',7);r(67,-250,140,113,'#285a53',3);
       if(/line/.test(o))l('#f6f5db',4,83,-191,83+110*t,-191);
       else if(/formula/.test(o)){
         g.fillStyle='#fffddb';g.textAlign='center';g.font='bold 25px sans-serif';g.fillText('a + b = c'.slice(0,Math.ceil(9*t)),133,-197,125);
       }else for(let j=0;j<3;j++)l('#f6f5db',4,83,-219+24*j,83+(j===2?65:99)*clamp(t*3-j),-219+24*j);
       l('#f9edd0',6,hx,hy,83+85*(t*3%1),-216+24*Math.min(2,Math.floor(t*3)));
     }else if(kind==='write'){
       const drawing=verb!=='write';
       at(123,-168,-.15,()=>paper(g,paperPen,111,66,t,drawing&&prop?()=>icon(prop,0,0,62):null));
       l('#cd842d',8,hx,hy,95+(t*3%1)*56,-167+wave*4);
       if(verb==='write'&&prop&&!/letter|address|word|paper|report|list|line|book|name|sentence/.test(o))icon(prop,153,-247,68);
     }
     if(kind==='watch'){
       r(146,-149,11,34,ink,2);r(120,-119,62,8,ink,4);
       r(85,-240,130,106,ink,10);r(92,-233,116,83,'#bfe5eb',8);
       e(177,-215,10,10,'#fbc142');f('#659d61',92,-163,140,-201,208,-169,208,-150,92,-150);
       r(92,-166,116,16,'#eac285',4);
       icon('🚗',109+t*80,-175,39);e(200,-142,3,3,'#fc8c72');
       g.setLineDash([4,6]);l('#238693',1.6,43,-254,96,-201);g.setLineDash([]);
     }
     if(kind==='listen'){
       icon('📻',145,-143,118);
       for(let j=0;j<3;j++)icon('🎵',124+j*28,-210-j*19-13*wave,30);
     }
   }
   paintPerson(g,name,pose,'front',s.wardrobe?.subj[i]);
   if(name==='i'&&n>1)pillLocal();
   function pillLocal(){g.save();g.scale(1/size,1/size);pill('I',0,-89*size,ink,18,true,11);g.restore()}
   g.restore();
   mark('subj',cx,base-245*size,65*size,62*size);
   mark('verb',cx,base-126*size,46*size,68*size);
   if(!shared||!i)mark('obj',cx+(shared?dx:hand?hx+10:12)*size,base+(kind==='hat'?-333:hand?hy-14:-172)*size,(shared?78:45)*size,46*size);
 }
 if(!board&&kind!=='music'&&visible('place')&&s.place){
   const place=s.art?.place||art(s.place,s.location);
   if(place&&area>300){
     const d=Math.min(area*.17,w*.18);
     icon(place,x>w*.5?w*.13:w*.87,top+d*.57,d*.91);
   }
 }
 pill(s.subj,w*.24,floor+9,'#245698',w*.46,focus==='subj');
 pill(s.obj,w*.74,floor+9,'#087f77',w*.47,focus==='obj');
 mark('subj',w*.24,floor+9,w*.22,11);mark('obj',w*.74,floor+9,w*.23,11);
 return true;
}
