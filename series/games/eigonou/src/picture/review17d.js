// Word-level distinctions for the everyday actions in the final group.
// Re-evaluate after every edit so a changed object never inherits old artwork.
import {pens,sketch} from './paper.js';
import {art} from './property.js';
const blue='#2677aa',wood='#bd7643',navy='#17365c',sun='#ffb12e',teal='#08837d',red='#d74548',milk='#fffdf1',leaf='#80aa51';
const panel=fn=>(g,x,y,d,t)=>{
 g.save();
 try{
   g.translate(x-d*.5,y-d*.5);g.scale(d/100,d/100);g.lineCap=g.lineJoin='round';
   const pic=(k,u=50,v=50,s=77)=>{
     if(typeof k==='function'){g.save();k(g,u,v,s,t);g.restore()}
     else sketch(g,k,u,v,s,t);
   };
   fn({...pens(g),pic,t,beat:Math.sin(Math.PI*t)});
 }finally{g.restore()}
};
const board=panel(({rect:r,line:l,t})=>{
 r(10,19,80,62,wood,4);r(14,23,72,54,'#29514a',2);
 for(let j=0;j<3;j++)l(milk,4,23,37+13*j,23+Math.min(1,t*2+.18)*(j===2?31:52),37+13*j);
});
const signs=panel(({rect:r,poly:f,line:l,oval:e})=>{
 r(45,12,10,82,navy,3);f(blue,5,14,73,14,95,30,73,46,5,46);l(milk,5,25,30,69,30);l(milk,5,58,22,69,30,58,38);
 f(teal,28,51,88,51,88,76,28,76,9,63);l(milk,5,36,63,70,63);
});
function screen(thing){
 return panel(({pic,rect:r,oval:e,line:l,t})=>{
   r(4,9,92,79,wood,6);r(9,14,82,69,milk,4);pic(thing,50,49,64);
   l('#fff8',6,12+67*t,19,24+60*t,46);e(78,75,3,3,sun);
 });
}
function lightGap(type){
 return panel(({rect:r,poly:f,line:l,t})=>{
   if(type==='ruler'){
     r(3,35,94,34,sun,3);
     for(let i=0;i<13;i++)r(8+7*i,35,2,i%2?8:15,navy);
     f(milk,50,34,57,51,64,34);l(red,3,57,20,57,31);return;
   }
   const below=type==='door';
   r(15,8,70,83,navy,5);r(22,14,56,67,wood,2);r(29,20,42,44,'#dc9961',4);r(65,45,7,12,sun,3);
   if(below){r(22,80,56,7,'#ffe687');f('#ffde6888',22,84,78,84,95,94,5,94)}
   else{r(50,20,6,57,'#ffe386');f('#ffdf6b99',54,20,54,76,98,93,98,3)}
   l(red,3,26,65,38,76,38,69);l(red,3,33,76,38,76);
 });
}
function charts(grow){
 return panel(({rect:r,line:l,t})=>{
   r(7,9,86,80,milk,6);l(navy,3,15,14,15,80,90,80);
   for(let i=0;i<4;i++){const h=(grow?12+12*i:[38,27,55,41][i])*(.18+t*.82);r(22+i*17,78-h,12,h,i===3?teal:blue,2)}
   if(grow){l(red,3,22,53,41,37,52,39,85,11);l(red,3,74,12,85,11,84,22)}
 });
}
const hours='one two three four five six seven eight nine ten eleven twelve'.split(' ');
function clock(n){
 return panel(({oval:e,line:l,t})=>{
   const a=n*Math.PI/6;
   e(49,50,43,43,blue);e(49,50,38,38,milk);
   for(let i=0;i<12;i++)e(49+33*Math.sin(i*Math.PI/6),50-33*Math.cos(i*Math.PI/6),2,2,navy);
   l(navy,5,49,50,49+20*Math.sin(a),50-20*Math.cos(a));
   l(red,4,49,50,49+30*Math.sin((t-1)*.42),50-30*Math.cos((t-1)*.42));e(49,50,4,4,red);
 });
}
export function correctD(s){
 const v=s.word,o=s.obj.toLowerCase(),a=s.subj.toLowerCase(),b=s.place.toLowerCase(),phrase=[a,o,b,s.manner,s.sobj].join(' ');
 const set=(slot,value)=>{s.art={...s.art,[slot]:value}};
 const event=scene=>{s.type={...s.type,scene}};
 if( /\b(?:blackboard|chalkboard)$/.test(b)||v==='write'&&/on the board/.test(b))set('place',board);
 if(v==='start'||v==='ring'){
   const hour=hours.indexOf(s.time.toLowerCase().replace(/^at /,'').split(' ')[0])+1;
   if(hour)event(clock(hour));
 }
 if(v==='see'){
   if(/signs/.test(o))set('obj',signs);
   if(/gap under/.test(o))set('obj',lightGap('door'));
   if(/notch/.test(o))set('obj',lightGap('ruler'));
   if(/slit/.test(phrase))set('obj',lightGap('slit'));
   if(/tunnel/.test(o))set('obj',panel(({oval:e,rect:r,poly:f,t})=>{
     r(5,5,90,90,navy,12);e(50,47,19+6*t,24+6*t,sun);f('#fff3c4',37,57,63,57,88,90,12,90);
   }));
 }
 if(v==='show'){
   if(/chart|projection/.test(a))event(charts(/rise|growth|increase/.test(o)));
   if(/photograph|photo|image|picture/.test(a)&&o){
     const prop=s.art?.obj||art(o,s.actors[1]);if(prop)event(screen(prop));
   }
   if(/reflection/.test(o))event(panel(({poly:f,rect:r,line:l,beat})=>{
     r(4,9,92,78,'#bde8f5',8);f('#45726e',5,52,31,15,53,44,72,26,96,52);f(milk,22,28,31,15,43,31,32,27);
     r(4,52,92,35,'#5fb7d2');f('#32788e',5,53,31,84-beat*3,53,60,72,75,96,53);
     for(let j=0;j<4;j++)l('#fff9',2,11+21*j,58+7*(j%3),20+21*j+4*beat,58+7*(j%3));
   }));
 }
 if(v==='throw'&&/pitcher/.test(a)){
   set('obj','⚾');event(panel(({pic,t,beat,line:l})=>{l(sun,3,11,74,33,51,57,44,85,55);pic('⚾',14+68*t,73-16*t-21*beat,32)}));
 }
 if(v==='sell'&&/shop|store|bakery/.test(a)){
   if(/peanuts?/.test(o))set('obj',panel(({path:a,line:l,rect:r,oval:e,poly:f})=>{
     f('#ffe1a6',11,11,87,11,80,29,92,91,7,91,16,29);
     r(11,7,77,12,red,3);r(7,86,85,8,red,3);
     for(const [x,y] of [[29,43],[56,34],[43,66],[71,59],[23,69]]){
       e(x,y,9,8,wood);e(x+6,y+7,9,8,wood);
       l('#ffca6f',2,x-4,y,x+6,y-2);l('#ffca6f',2,x+1,y+9,x+12,y+6);
     }
   }));
   if(/silver/.test(o)&&/cups/.test(o))set('obj',panel(({oval:e,rect:r,poly:f,line:l})=>{
     for(const [x,y] of [[10,18],[46,42]]){
       e(x+34,y+16,13,12,'#7894a7');e(x+34,y+16,8,7,milk);
       f('#9fbbc8',x,y,x+36,y,x+31,y+39,x+5,y+39);
       e(x+18,y,18,5,'#527289');l(milk,4,x+9,y+8,x+11,y+30);
     }
   }));
   if(/stockings/.test(o))set('obj',panel(({rect:r,oval:e})=>{
     for(let j=0;j<2;j++){let x=13+j*38;r(x,9,25,67,red,8);e(x+19,73,21,12,red);r(x,9,25,12,navy,3);r(x,33,25,7,milk);r(x,46,25,7,milk)}
   }));
   if(/fruit/.test(o))set('obj',panel(({pic,rect:r})=>{
     if(/frozen/.test(o))r(4,4,92,92,'#b1e8fb',15);
     pic('🍎',28,52,48);pic('🍌',54,32,52);pic('🍇',68,64,50);
     if(/frozen/.test(o))pic('❄️',36,57,58);
   }));
   if(/tea$/.test(o))set('obj',panel(({pic,rect:r,oval:e})=>{
     for(let j=0;j<3;j++){r(6+30*j,18,26,48,[leaf,red,blue][j],5);e(19+30*j,39,8,11,milk)}
     pic('🍵',47,69,60);
   }));
   if(/dresses/.test(o))set('obj',panel(({pic})=>{pic('👗',29,45,66);pic('👗',68,53,67)}));
   const prop=/pie/.test(o)?'🥧':s.art?.obj||art(o,s.actors[1]);
   if(prop)event(panel(({pic,rect:r,oval:e,t,beat})=>{
     for(let j=0;j<6;j++){const c=j%2?milk:red;r(8+j*14,8,14,12,c);e(15+14*j,20,7,6,c)}
     r(12,68,76,18,wood,4);pic(prop,34+t*29,49-9*beat,44);pic('🪙',77-50*t,74,24);
   }));
 }
 if(v==='serve'&&/soup|vegetables|breakfast|meal|dishes/.test(o)){
   const prop=s.art?.obj||art(o,s.actors[1]);if(prop)event(panel(({pic,t,rect:r})=>{
     r(9+18*t,62,65,7,wood,3);pic(prop,41+18*t,42,48);pic('🫴',32+18*t,74,46);
   }));
 }
 if(v==='splash'&&/pool/.test(b))set('place',panel(({rect:r,line:l})=>{r(5,35,90,48,'#56c9df',6);l(navy,4,22,61,22,20,32,20);l(navy,4,41,61,41,20,51,20);l(milk,3,25,48,39,48)}));
 if(v==='watch'&&/baseball/.test(o))set('obj',panel(({pic,t,beat,poly:f,rect:r})=>{
   f('#70a05b',2,42,50,8,98,42,50,92);f('#efbb7b',19,52,50,25,81,52,50,80);r(46,74,8,8,milk);
   pic('⚾',20+61*t,52-34*beat,29);
 }));
 if(v==='watch'&&/rocket/.test(o))set('obj',panel(({pic,t})=>pic('🚀',20+58*t,79-56*t,48)));
 if(v==='wear'&&/watch/.test(o))event(panel(({pic,rect:r,t})=>{r(6,42,87,21,'#f9b677',10);pic('⌚',47,34+18*t,81)}));
 if(v==='hang'||v==='suspend'&&/lamp/.test(o)){
   if(/lamp/.test(o))event(panel(({line:l,rect:r,poly:f,oval:e,t})=>{const d=17*t;l(navy,3,50,3,50,17+d);e(50,31+d,10,10,sun);f(teal,24,26+d,36,6+d,64,6+d,76,26+d);f('#ffdb6588',33,31+d,67,31+d,87,79,13,79);r(12,77,76,7,wood,2);r(18,84,7,12,wood);r(75,84,7,12,wood)}));
 }
 if(v==='smash'&&/window/.test(o))event(panel(({pic,t,line:l})=>{pic('🪟');if(t>.47)for(let j=0;j<7;j++)l(navy,2,52,48,52+Math.cos(j)*27,48+Math.sin(j)*27);pic('⚽',10+69*t,62-23*t,27)}));
 if(v==='slide'&&/slide/.test(b))event(panel(({pic,t,oval:e})=>{pic('🛝');e(30+50*t,22+47*t,7,7,red)}));
 if(v==='start'&&/music/.test(a))event(panel(({pic,t})=>{for(let j=0;j<3;j++)pic('🎵',21+30*j,67-j*17,15+18*t)}));
 if(v==='stand'&&/one foot|toes/.test(phrase))event(panel(({line:l,oval:e,t})=>{
   l(leaf,5,8,88,92,88);e(50,18,11,11,sun);l(teal,10,50,35,50,57);l(navy,6,50,55,50,84);l(navy,6,50,55,68,64-18*t,66,84-27*t);l(blue,6,20,57-24*t,50,37,80,57-24*t);
 }));
 if(v==='write'&&/notebook/.test(b))set('place','📓');
 if(v==='wait'&&/curtain/.test(b))set('place','🎭');
 if(v==='visit'&&/farm/.test(o))set('obj',panel(({pic})=>{pic('🏠',50,44,77);pic('🌾',20,68,47);pic('🐄',76,73,47)}));
 if(v==='turn'&&/pages/.test(o))event(panel(({pic,t,poly:f})=>{pic('📖');f('#f4dfad',50,30,50+36*Math.cos(Math.PI*t),17,50+34*Math.cos(Math.PI*t),68,50,78)}));
}
