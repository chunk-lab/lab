// A cause surprises a person. The verb travels *to* that person and the
// reaction belongs to the object, never to an extra floating face.
import {rig} from './rig.js';
import {paintPerson,profile} from './identity.js';
import {pens} from './paper.js';
import {labParts} from './meaning.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const ink='#213b61',gold='#f2a128',green='#108270',rust='#dc5440';
const manager={...profile('businesswoman'),style:'bun',glasses:false};
const boy=profile('boy');
const causeRx=/\b(acceptance|absence|confession|denial|existence|impulsive|knowledge|idea|weight|swim|trick)\b/;
export function reaction(g,s,{w,top,area,floor,visible,mark,pill,icon,atTime,placeInTime,art,phase:t,effect,ordered,focus}){
 if(s.state||s.passive||!visible('subj')||!s.subj||s.subj==='?'||s.obj==='?'||s.layout||!['surprise','astonish','startle','amaze','stun','astound'].includes(s.word))return false;
 const subject=s.subj.toLowerCase(),target=s.actors[1],team=/\bteam$/.test(s.obj),all=/^every(one|body)$/.test(s.obj);
 const cast=team?['he','she']:target?.p?labParts.cast('p:'+target.id,target,s.cast):s.wardrobe.objectPeople;
 if(!cast.length&&s.obj)return false;
 const cause=subject.match(causeRx)?.[1],picture=s.art?.subj||art(subject,s.actors[0]);
 if(!s.cast.length&&!cause&&!picture)return false;
 const {oval:o,rect:r,path:f,stroke:l,line:h}=pens(g);
 const verb=visible('verb'),recipient=visible('obj')&&cast.length;
 const expected=!!s.modal&&/^(?:want|hope|wouldlike|planto)$/.test(s.modal);
 const now=ordered&&focus==='subj'?ease(effect*1.35):ordered?1:ease(t*3.5);
 const progress=verb&&!s.neg?(ordered&&focus==='verb'?ease(effect*1.4):ordered?1:ease((t-.24)*2.8)):0;
 const recoil=verb&&!s.neg?(ordered&&focus==='obj'?effect:ordered?1:clamp((t-.41)*1.85)):0;
 const stack=area>w*.83;
 const ax=w*(stack?atTime(.34,.39,.44):atTime(.215,.24,.265)),ay=top+area*(stack?.252:.53);
 const bx=w*(stack?atTime(.584,.61,.637):atTime(.727,.75,.775)),by=top+area*(stack?.768:.53);
 const size=Math.min(stack?w*.599:w*.42,area*(stack?.45:.84));
 const crowd=cast.length>1,room=Math.min(area*(stack?.45:.82),w*(stack?(crowd?.516:.658):crowd?.295:.51));
 const z=room/345;
 const wrap=(x,y,k,fn)=>{g.save();g.translate(x,y);g.scale(k,k);fn();g.restore()};
 function figure(name,spec,x,y,k,pose,flip=false){
   o(x,y+1,k*55,k*8,'#6a492328');
   wrap(x,y,k,()=>{
     if(flip)g.scale(-1,1);
     for(const layer of ['back','front'])paintPerson(g,name,pose,layer,spec);
   });
 }
 function flash(x,y,k){
   wrap(x,y,k,()=>{
     l(gold,4.7,'M-4 -8L-10 -23M4 -10L8 -28M11 -4L23 -14');
   });
 }
 function acceptance(){
   const pose=rig.pose('hold',.65,'book');
   pose.head=.11-.20*Math.sin(now*Math.PI);pose.gaze=2;
   figure('she',manager,-36,50,.311,pose);
   // Appointment slip with a portrait and a team hierarchy.
   wrap(15,3,1,()=>{
     g.rotate(-.09);r(-26,-32,53,69,'#c88c45',5);r(-23,-29,47,62,'#fffaf0',3);
     r(-10,-35,21,8,ink,3);o(0,-17,4.9,4.9,green);
     f(green,'M-9 -6Q-8 -13 0 -13Q8 -13 9 -6Z');
     h('#6384a0',1.6,0,-4,0,1);h('#6384a0',1.6,-13,5,-13,1,13,1,13,5);
     for(const x of [-13,0,13]){o(x,8,3,3,'#6c98b3');r(x-5,12,10,6,'#6c98b3',2)}
     h('#c2dbdd',2,-15,23,-1,23);h('#c2dbdd',2,-15,27,-6,27);
   });
   if(now>0)wrap(35,30,now,()=>{
     o(0,0,17,17,'#fffdf4');o(0,0,15,15,green);h('#fff',4,-8,0,-2,6,9,-6);
   });
 }
 function causeScene(){
   if(s.cast.length){
     s.cast.forEach((name,i)=>{
       const group=s.cast.length>1;
       figure(name,s.wardrobe.subj[i],group?(i?24:-24):0,46,group?.244:.288,rig.pose('idle',t),i>0);
     });
     if(expected&&verb)icon('🎁',0,18,44);
   }else if(cause==='acceptance'&&/role|job|post|position/.test(subject))acceptance();
   else if(cause==='absence'&&/class|school/.test(subject)){
     r(-48,-44,96,51,'#ab713d',5);r(-45,-41,90,44,'#316759',2);
     h('#d1e6cf',2,17,-11,36,-11);h('#d1e6cf',2,-35,-31,-13,-31);
     r(-28,13,6,30,'#884927');r(22,13,6,30,'#884927');r(-35,6,70,11,'#e6a657',4);
     g.setLineDash([3,4]);l('#ffc568',2.3,'M-18 5Q-19 -10 0 -10Q18 -10 19 5M0 -12A11 11 0 1 1 .2 -12');g.setLineDash([]);
   }else if(cause==='confession'||cause==='denial'){
     figure('he',boy,-32,48,.285,rig.motion({move:'talk',icon:'chat'},now));
     f('#fff','M-13 -14L-4 -24Q-5 -44 23 -44Q54 -44 54 -21Q54 1 22 1Q-1 1 -3 -15Z');
     if(cause==='confession'&&/cup|mug/.test(subject)){
       l('#4389a2',4,'M36 -28C55 -33 51 -15 36 -17');
       f('#4389a2','M8 -33L22 -33L15 -25L21 -20L13 -12Q5 -13 8 -33M25 -31L38 -31L34 -10L18 -10L27 -21L21 -26Z');
     }else{h(rust,5,12,-32,32,-12);h(rust,5,12,-12,32,-32)}
   }else if(cause==='impulsive'){
     figure('he',boy,-9+now*16,45,.27,rig.pose('run',t*2));icon('⚡',-29,-23,42);h(gold,3,-47,8,-28,8);h(gold,2,-42,18,-30,18);
   }else if(cause==='knowledge'&&/animal/.test(subject)){
     icon('📖',0,23,76);icon('🐘',-21,-15,47);icon('🐦',24,-26,42);
   }else if(cause==='weight'&&/bag/.test(subject)){
     icon('🎒',0,-10+4*now,72);r(-37,22,74,22,green,6);r(-20,25,40,15,'#fff9e0',3);
     h(rust,2.5,0,38,-12+now*24,28);
   }else if(cause==='trick'){
     icon('🪄',-24,-16,55);icon('🐇',17,9-32*now,42);r(-11,-2,54,43,ink,6);r(-17,-4,66,8,ink,4);r(-11,9,54,9,rust);
   }else icon(picture||'💡',0,0,93+7*now);
 }
 placeInTime(ax);
 o(ax,ay,size*.583,size*.518,'#fffcf3');
 wrap(ax,ay,size/114,causeScene);
 mark('subj',ax,ay,size*.43,size*.47);
 if(verb){
   const x=stack?ax+size*.544:ax+size*.5,y=stack?ay+size*.07:ay;
   const end=stack?Math.min(w*.87,bx+room*.39):bx-(crowd?.64:.34)*room;
   const bottom=stack?by-room*.605:y;
   const tx=stack?end:x+(end-x)*.57,ty=stack?y:bottom;
   const u=1-progress,a=x*u*u+tx*2*u*progress+end*progress*progress,b=y*u*u+ty*2*u*progress+bottom*progress*progress;
   if(progress>0){
     const lw=Math.min(5,room*.052);
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x*u+tx*progress,y*u+ty*progress,a,b);
     g.lineWidth=lw;g.strokeStyle='#d67524';g.stroke();
     g.save();g.translate(a,b);g.rotate(Math.atan2((ty-y)*u+(bottom-ty)*progress,(tx-x)*u+(end-tx)*progress));
     h('#d67524',lw,-lw*2,-lw*1.65,0,0,-lw*2,lw*1.65);g.restore();
   }
   mark('verb',tx,(ty+bottom)*.5,w*.105,room*.21);
   if(!recipient&&progress)flash(bx,by+room*.24,room*.019);
 }
 if(recipient){
   if(expected){
     o(bx,by,room*.58,room*.549,'#e4f3fa');
     o(bx-room*.43,by-room*.36,room*.074,room*.074,'#bcdbe8');
   }
   cast.forEach((name,i)=>{
     const spec=team?profile('players',i):all?null:s.wardrobe.obj[i];
     const p=clamp((recoil-.10*i)*1.3),x=bx+(i-(cast.length-1)/2)*room*.662;
     const pose=rig.mood(i?'afraid':'surprised',p);
     if(pose.mood)pose.mood='surprised';
     pose.head+=.07*Math.sin(p*Math.PI*2);
     const y=by+room*.44,sz=z*(spec?.small?.89:1);
     figure(name,spec,x,y,sz,pose,true);

     mark('obj',x,y-sz*158,sz*91,sz*150);
   });
 }
 if(!ordered){
   const label=s.tokens.find(p=>p.role==='subj')?.ja?.replace(/は$/,'');
   pill(s.subj.length>20&&label?.length<11?label:s.subj,w*.251,floor+8,'#265898',w*.48,focus==='subj');
   if(recipient)pill(s.obj,w*.75,floor+8,'#137268',w*.47,focus==='obj');
 }
 return true;
}
