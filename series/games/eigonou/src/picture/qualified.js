// A geographic modifier belongs to the people; changing tense, the
// subject or the way they speak must not turn it into a scene adverb.
import {rig} from './rig.js';
import {paintPerson,profile} from './identity.js';
import {pens} from './paper.js';

const regional=/\b(?:people|students|children|visitors|friends|families|speakers|tourists|workers|players) (?:living )?(?:in|from|across|around) (?:(?:many |the )?(?:different |various |other |several )?(?:regions?|countries|continents|cultures|parts of the (?:country|world))|the world)\b/i;
const teal='#087b79',orange='#c3582e',milk='#fffdf6';
const clip=t=>Math.max(0,Math.min(1,t));
function stamp(g,x,y,k,draw){
 g.save();g.translate(x,y);g.scale(k,k);draw();g.restore();
}
function map(g,x,y,width,t,detail=true){
 const {path:f,stroke:l,oval:o}=pens(g);
 stamp(g,x,y,width/200,()=>{
   o(0,0,101,51,'#fffefa');o(0,0,99,49,'#c7e8ee');
   if(detail){
     l('#f1faf9',1.3,'M-95 -12Q0 -23 95 -12M-95 12Q0 23 95 12M-60 -37Q-91 0 -60 37M-23 -46Q-38 0 -23 46M23 -46Q38 0 23 46M60 -37Q91 0 60 37');
   }
   f('#60a873','M-92 -14L-82 -23L-68 -29L-60 -26L-49 -34L-33 -31L-44 -19L-35 -16L-38 -10L-49 -8L-54 1L-59 -4L-65 -2L-60 7L-67 4L-78 -13Z');
   f('#79b65c','M-61 6L-51 3L-41 6L-37 11L-27 14L-32 24L-39 27L-45 40L-49 33L-48 25Z');
   f('#a3c881','M-37 -37L-20 -42L-15 -35L-26 -25L-30 -33Z');
   f('#86b655','M-14 -4L-7 -12L3 -12L14 -6L19 5L26 7L19 16L17 26L8 36L4 32L1 13L-9 11L-15 4Z');
   f('#65a56c','M-12 -14L-6 -22L2 -22L-2 -30L8 -35L14 -29L26 -34L38 -32L42 -37L52 -33L60 -35L71 -28L77 -29L88 -20L72 -20L63 -14L65 -8L52 0L54 10L47 3L43 -4L37 -3L33 6L26 -7L19 0L11 -9L1 -15Z');
   f('#97ba53','M59 23L68 18L73 20L76 16L83 22L76 29L69 32L65 28L57 29Z');
   l('#639c5b',2.4,'M66 -3L70 -7L71 -12M24 22L22 28M53 13L60 15M63 12L67 10');
   for(let i=0;i<2;i++){
     const a=i?48:-63,b=i?-10:-11;
     stamp(g,a,b,(detail?1:1.4)*(.96+.24*Math.sin(Math.PI*clip(1.5*t-i*.38))),()=>{
       o(0,0,6,2,'#1b50474a');
       f(milk,'M0 1Q-11 -9 -11 -15A11 11 0 1 1 11 -15Q11 -9 0 1');
       f(i?orange:teal,'M0 0Q-9 -10 -9 -15A9 9 0 1 1 9 -15Q9 -10 0 0');
       o(0,-15,3.8,3.8,milk);
     });
   }
 });
}
const speakers=[{...profile('man'),palette:profile('people').palette},{...profile('woman'),palette:profile('friends',3).palette}];
function sound(g,x,y,w,i,t,accent,small){
 const o=i?orange:teal;
 const {rect:r,poly:f,line:l,oval:b}=pens(g);
 stamp(g,x,y,w/100,()=>{
   const sign=i?1:-1;
   f(o,sign*11,13,sign*30,32,sign*30,13);
   r(-50,-22,100,44,o,18);
   const wave=accent?(i?[2,5,4,8,13,9,4]:[4,9,13,8,4,5,2]):[3,6,10,13,10,6,3];
   for(let j=0;j<wave.length;j++){
     const envelope=wave[j];
     const k=envelope*(.77+.36*Math.sin((j-8*t)*1.7)**2);
     const xx=(j-3)*10;
     if(t<.92&&j>t*10){b(xx,0,2,2,'#ffffff87');continue}
     l(milk,small?5:4,xx,-k,xx,k);
   }
 });
}
export function regionalSpeech(g,s,{w,top,area,visible,mark,atTime,placeInTime,phase,effect,focus,ordered}){
 if(!['speak','talk','chat'].includes(s.word)||s.passive||s.obj||s.place||!visible('subj')||!s.cast.length)return false;
 const local=regional.test(s.subj),accent=/\b(?:different|various|distinct) accents?\b/i.test(s.manner);
 if((!local&&!accent)||(s.manner&&!accent))return false;
 const tall=area>w*.94,mid=w*atTime(.464,.5,.536);
 const size=tall?Math.min(w*.84,area*.737):Math.min(w*.44,area*1.13);
 const cy=tall?top+area*.207:top+area*.56;
 const ground=top+area*.974;
 const voice=visible('verb')&&!s.neg;
 const coloring=voice&&accent&&visible('manner');
 const hasFrequency=s.tokens.find(p=>p.role==='freq');
 const repeat=hasFrequency&&visible('freq');
 const {oval:o,rect:r,line:l}=pens(g);
 placeInTime(mid);
 if(local){
   map(g,mid,cy,size,focus==='subj'?effect:1);
   mark('subj',mid,cy,size*.50,size*.25);
 }
 if(repeat){
   const spacing=Math.min(17,w*.05,area*.087), y=top+area*(tall?.428:.925);
   const fill=({sometimes:2,often:4,usually:5,always:6,rarely:1,never:0})[hasFrequency.en.toLowerCase()]??3;
   for(let j=0;j<6;j++){
     const x=mid+(j-2.5)*spacing,h=.6*spacing;
     r(x-h*.5,y-h*.5,h,h,(j<fill&&(focus!=='freq'||j/7<effect))?'#238d83':'#ddd6c7',h*.26);
   }
   mark('freq',mid,y,3.3*spacing,spacing);
 }
 const person=Math.min(area*(tall?(local?.365:.636):.697),w*(tall?.56:.37));
 const bubble=Math.min(w*(tall?.32:.206),area*(tall?.282:.51));
 const n=local?2:Math.min(2,s.cast.length);
 for(let i=0;i<n;i++){
   const dir=i?1:-1;
   const x=mid+(n===1?0:1)*dir*w*(tall?.282:.34),y=ground-person;
   const spec=local&&/^(?:the )?people\b/i.test(s.subj)?speakers[i]:s.wardrobe.subj[i];
   const pose=voice?rig.motion({icon:'chat',move:'talk'},clip((phase-.09*i)*1.12)):rig.pose('idle',effect);
   const k=person/325;
   o(x,ground+1,person*.18,person*.028,'#58381027');
   stamp(g,x,ground,k,()=>{
     if(i)g.scale(-1,1);
     for(const layer of ['back','front'])paintPerson(g,s.cast[i]||'she',pose,layer,spec);
   });
   mark('subj',x,y+person*.52,person*.22,person*.5);
   if(!voice)continue;
   const bx=x-dir*bubble*.2,by=y-bubble*.23;
   const t=ordered?focus==='verb'||focus==='manner'?effect:1:phase;
   sound(g,bx,by,bubble,i,t,coloring,!tall);
   mark(coloring?'manner':'verb',bx,by,bubble*.51,bubble*.27);
 }
 if(voice&&n===2){
   const y=tall?ground-person-bubble*.23:top+area*.175,z=Math.min(person*.09,w*.042);
   if(coloring){
     for(const j of [-1,1])l('#754343',z*.28,mid-z*.86,y+j*z*.3,mid+z*.86,y+j*z*.3);
     l('#c75033',z*.27,mid+z*.59,y-z*.85,mid-z*.59,y+z*.85);
     mark('manner',mid,y,z*1.2,z*1.2);
   }
   mark('verb',mid,ground-person*.3,z*2,z);
 }
 return true;
}

// The setting is scoped to its noun, not to the whole clause. Draw it in
// the same local square as the people, including in a completed sentence.
const places=[
 ['school',/\bin (?:(?:the|our|my|your|this|that|a|an|crowded|same|other) )*(?:class|classroom|school)$/i],
 ['town',/\bin (?:the|our|my|your|this|that|a) (?:city|town|village)$/i],
 ['family',/\bin (?:the|our|my|his|her|your|their|this) family$/i],
 ['window',/\b(?:near|by|at|beside) (?:the|that|this|a) window$/i],
 ['room',/\bin (?:the|a|our|my|your) room$/i],
 ['team',/\b(?:on|in) (?:the|our|my|his|her|your|their|this) (?:team|club)$/i],
 ['stage',/\bat (?:the|this|an) (?:event|concert|show)$/i],
 ['work',/\bworking on (?:the|this|a) project$/i],
 ['photo',/\bin (?:the|this|that|a) (?:picture|photo|photograph)$/i],
 ['book',/\bin (?:the|this|that|a) (?:story|book)$/i],
 ['map',regional]
];
const jobs={
 school:[profile('schoolboy'),profile('schoolgirl')],team:[profile('players'),profile('players',1)],
 family:[profile('mother'),profile('child',1)],work:[profile('managers'),profile('managers',1)],
 window:[profile('girl')],town:speakers,stage:[profile('woman'),profile('man')]
};
export function peopleSetting(g,text,x,y,v){
 if(!text?.includes(' '))return;
 const where=places.find(([,rx])=>rx.test(text))?.[0];
 if(!where)return;
 const {oval:o,line:l,poly:p,rect:r,stroke:a,path:f}=pens(g);
 const pine='#32695f',wood='#b5703c',blue='#316aa0';
 stamp(g,x,y,v/100,()=>{
   if(where==='map'){map(g,0,-43,155,1,false);return}
   if(where==='school'){
     r(-76,-91,152,81,wood,6);r(-71,-86,142,69,pine,3);
     l(milk,3,-58,-67,-49,-67,-56,-56,-45,-56);
     l(milk,3,-36,-63,-24,-63);l(milk,3,-30,-69,-30,-57);
     l(milk,3,-16,-68,-16,-57);
     l(milk,3,-8,-66,5,-66);l(milk,3,-8,-60,5,-60);
     l(milk,3,13,-68,24,-68,18,-63,24,-62,24,-57,13,-57);
     o(51,-63,12,12,'#f2db84');l(pine,2.7,51,-71,51,-63,57,-61);
     r(-79,-17,159,7,'#d2a768',3);r(36,-23,23,6,milk,2);
   }else if(where==='town'||where==='family'){
     const house=(x,y,k,c)=>stamp(g,x,y,k,()=>{
       r(-29,-42,58,42,'#f7d694',3);
       p(c,-36,-40,-12,-68,13,-68,36,-40);
       p('#fff4d8',-29,-40,-12,-60,5,-40);
       r(-19,-22,15,22,wood,2);r(8,-31,13,15,blue,2);
     });
     if(where==='town'){
       r(9,-96,35,70,'#6fa6af',4);r(43,-64,27,56,'#b0d2bd',3);
       for(let j=0;j<3;j++)for(let i=0;i<2;i++)r(15+i*13,-87+j*14,8,9,milk);
       o(-64,-30,15,31,'#87b260');house(-34,-7,1.2,'#c34e34');house(43,-5,.82,wood);
     }else{
       house(0,47,1.92,'#c65c43');
       f('#cc4048','M0 -44Q-23 -61 -10 -67Q-4 -70 0 -64Q5 -70 12 -66Q21 -58 0 -44');
     }
   }else if(where==='photo'){
     r(-75,-94,150,188,wood,8);r(-69,-88,138,175,milk,3);r(-63,-81,126,161,'#c7e4ed',3);
     p('#b9d9a5',-63,4,-26,-31,8,-9,40,-32,63,-7,63,80,-63,80);
     o(42,-63,12,12,'#edbc57');
   }else if(where==='window'||where==='room'){
     r(-75,-89,100,127,wood,6);r(-69,-83,88,115,'#addfed');
     o(-49,-62,11,11,'#ffdf69');
     p('#82b16a',-69,-4,-53,-30,-22,-7,0,-25,19,-6,19,32,-69,32);
     r(-34,-84,6,117,milk);r(-70,-37,90,6,milk);
     r(-80,32,111,9,wood,4);
     if(where==='room'){r(32,-67,36,62,'#c0784b',3);r(37,-61,26,52,'#f9d891');o(50,-32,10,12,'#bf5a40')}
   }else if(where==='team'||where==='stage'){
     a(wood,3,'M-75 -91Q0 -53 75 -91');
     for(let i=0;i<5;i++){
       const u=(i-2)*29,v=-72-3*(i-2)**2;
       p(['#d94b39',blue,'#ecab31'][i%3],u-12,v,u+12,v,u,v+25);
     }
     if(where==='stage'){r(-75,-91,14,168,'#b83739',6);r(61,-91,14,168,'#b83739',6)}
   }else if(where==='work'){
     r(-75,-90,150,82,blue,6);r(-70,-85,140,72,milk,4);
     for(let i=0;i<3;i++)r(-55+i*27,-70,20,21,['#f6b964','#62b39f','#df6f62'][i]);
     l(pine,6,34,-58,43,-49,58,-72);
   }else if(where==='book'){
     f('#a55e35','M-76 -58Q-35 -72 0 -55Q30 -70 76 -58L76 83Q40 73 0 89Q-39 75 -76 83Z');
     f('#fff7d9','M-71 -65Q-31 -81 0 -62Q32 -80 71 -65L71 76Q35 67 0 84Q-39 67 -71 76Z');
     for(let i=-41;i<=49;i+=17)l('#dab284',3,-56,i,-19,i+2);
   }
 });
 return where;
}
export function actorSetting(where,i,spec){
 if(!where||spec?.job||spec?.small||spec?.mom||spec?.dad||spec?.elder)return spec;
 return jobs[where]?.[i]||spec;
}

// Select only relationships with a matching head and landmark. Let the
// normal noun or clause renderer handle idioms and unknown combinations.
const compounds=[
 ['forest',/\b(?:houses?|cottages?|cabins?) (?:in|near|by) (?:the |a )?(?:forest|woods?)$/i],
 ['river',/\b(?:houses?|cottages?|cabins?) (?:near|by|beside) (?:the |a )?river$/i],
 ['station',/\b(?:restaurant|cafe) (?:near|by|beside) (?:the |a )?station$/i],
 ['town',/\bschool in (?:this|the|our|your|my|their) (?:town|city|village)$/i],
 ['branches',/\bbranches outside (?:the|my|your|our|a) window$/i],
 ['bird',/\bbird outside (?:the|my|your|our|a) window$/i],
 ['labels',/\bdifferent (?:colou?r|colou?red) labels$/i],
 ['swatches',/\bdifferent patterns$/i],
 ['arrow',/\barrow on (?:the|this|a) sign$/i],
 ['zones',/\bthree different zones$/i],
 ['route',/\btwo different routes$/i],
 ['stamps',/\bstamps from (?:many|several|various|different) countries$/i],
 ['landscape',/\blandscapes from different parts of (?:the|our) country$/i],
 ['shops',/\bshops across (?:the|our|this) region$/i],
 ['plants',/\b(?:plants|flowers) in (?:the|our|my|your) garden$/i]
];
export function objectSetting(g,text,x,y,v,icon,t){
 if(!text?.includes(' '))return false;
 const name=compounds.find(([,rx])=>rx.test(text))?.[0];
 if(!name)return false;
 const {rect:r,oval:o,poly:p,path:f,line:l,stroke:a}=pens(g);
 const blue='#2f6594',wood='#ae6936',gold='#e9a63b',colors=[teal,orange,gold];
 stamp(g,x,y,v/100,()=>{
   const pic=(key,x,y,z)=>icon(key,x,y,z);
   switch(name){
     case 'river':case 'forest':
       if(name==='river'){
         a('#5cbacd',18,'M-47 8Q-5 -6 32 2C79 12 24 18 3 23Q-27 30 16 54');
         a('#b4edf4',3,'M40 9Q55 13 0 22');
       }else for(const u of [-37,-17,14,37])pic('🌲',u,u%3?-18:-33,56);
       pic('🏠',-3,name==='river'?-23:17,67);break;
     case 'arrow':
       r(-6,-21,12,74,wood,3);r(-56,-40,112,65,blue,8);
       l(milk,8,-34,-8,33,-8);l(milk,8,14,-26,34,-8,14,11);break;
     case 'station':case 'town':
       pic(name==='town'?'🏠':'🚉',-25,-19,58);
       if(name==='town')pic('🏠',26,-21,44);
       pic(name==='town'?'🏫':'🍽',14,17,64);break;
     case 'bird':case 'branches':
       r(-58,-52,116,108,wood,6);r(-51,-45,102,94,'#ace2ef');
       o(-34,-30,9,9,'#ffe988');
       if(name==='bird')pic('🐦',-12+23*t,-8*Math.sin(t*Math.PI),65);
       else for(let i=0;i<3;i++){
         const yy=-24+i*24+Math.sin(t*6+i)*6;
         l(wood,4,49,i*8,12,yy,-39,yy-3);
         for(const xx of [-37,-13,9]){o(xx,yy-7,7,10,'#51945a');o(xx+8,yy-8,10,5,'#93b64f')}
       }
       r(-62,45,124,10,wood,3);r(-56,-45,10,91,milk);r(46,-45,10,91,milk);break;
     case 'swatches':case 'labels':
       for(let i=0;i<3;i++)stamp(g,-30+i*31,-21+21*i,1,()=>{
         g.rotate(-.39);r(-22,-23,46,46,milk,5);r(-19,-20,40,40,colors[i],4);
         if(name==='labels'){l(milk,4,-10,-5,13,-5);l(milk,4,-10,5,6,5)}
         else for(let j=-10;j<18;j+=10){
           if(i===2)for(let k=-10;k<18;k+=10)o(j,k,2,2,milk);
           else if(i===1)l(milk,4,-18,j,20,j);
           else l(milk,4,j,-19,j,19);
         }
       });
       break;
     case 'zones':case 'route':
       r(-57,-44,114,90,'#d8eaee',9);
       if(name==='zones'){
         f('#77b591','M-52 -38H-6L-23 0L-9 41H-52Z');
         f('#e3a160','M0 -38H47L15 7L-16 0Z');
         f('#7299c7','M51 -32V41H-3L-16 7L18 13Z');
       }else{
         l(orange,6,-43,0,-24,-28,18,-28,43,0);l(teal,6,-43,0,-16,25,37,25,43,0);
         for(const u of [-43,43])o(u,0,8,8,blue);
       }
       break;
     case 'stamps':case 'shops':case 'landscape':
       if(name==='landscape'){pic('🏔️',-22,-16,60);pic('🏖️',19,16,66);break}
       map(g,0,-16,117,1,false);
       for(let j=0;j<3;j++)stamp(g,-36+j*36,25+5*(j%2),1,()=>{
         g.rotate((j-1)*.23);
         if(name==='shops'){pic('🏪',0,0,36);return}
         r(-17,-22,34,44,milk,2);r(-15,-20,30,40,colors[j],2);r(-12,-16,24,32,milk,2);
         pic(['🌷','🌲','🦋'][j],0,-1,19);
         for(let n=-17;n<=17;n+=6)for(const u of [-15,15])o(u,n,2,2,milk);
       });
       break;
     case 'plants':
       o(0,14,58,23,'#a4c773');for(let i=-1;i<=1;i++)pic(/flowers/i.test(text)?'🌷':'🌱',i*35,i===0?-19:7,44);
   }
 });
 return true;
}
export function pirateHat(g,pose,spec){
 const {path:f,oval:o,line:l}=pens(g);
 stamp(g,pose.neck[0],pose.neck[1],spec?.head||1,()=>{
   g.rotate(pose.head);
   f('#262e47','M-49 -62L-68 -99L-41 -93Q-4 -151 40 -94L68 -101L48 -61Z');
   l('#e8ae43',5,-66,-99,-39,-95,-25,-109);
   l('#d34a44',8,-48,-61,45,-61);
   o(2,-92,13,12,milk);for(const u of [-4,8])o(u,-92,3,4,'#343647');
   l(milk,4,-12,-81,14,-72);l(milk,4,14,-81,-12,-72);
   l('#262e47',3,-17,-62,33,-34);o(4,-35,13,10,'#262e47');
 });
}
