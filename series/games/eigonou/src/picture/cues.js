// Small, reusable sketches of the change each continuation will make.
// They share the character art used in the running scene.
import {rig} from './rig.js';
import {drawMark} from './marks.js';
const pool=new Map();
const blue='#22629a',teal='#108474',orange='#ea8c26',gold='#ffcb4c',pale='#d5ebe4';
function paint(g,k,who,feeling){
 const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 function line(c,w,...a){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);
   for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.stroke();
 }
 const arrow=(x,y,r=27)=>{line(teal,6,x,y,x+r,y);line(teal,6,x+r-10,y-10,x+r,y,x+r-10,y+10)};
 const mark=(id,x=48,y=35,size=56)=>drawMark(g,id,x,y,size,.8);
 const face=(name,x,y,z,emotion='')=>{
   g.save();g.translate(x,y);g.scale(z,z);
   rig.person(g,name,emotion?rig.mood(emotion,1):rig.pose('idle',0),'head');g.restore();
 };
 const other=who==='she'?'he':'she';
 const me=(x=30,z=.36)=>face(who,x,48,z,feeling);
 g.lineCap='round';g.lineJoin='round';
 if(/^(remove-|clear-|no-)/.test(k)){dot(48,35,27,'#f8d6bf');line('#b65532',7,32,35,64,35);return}
 if(/-(most|more|as)$/.test(k)||k==='degree'||k==='mdeg'){
   const most=k.endsWith('most'),equal=k.endsWith('-as');
   if(most){
     face(other,14,54,.19);face('you',81,54,.2);me(48,.34);
     g.fillStyle=gold;g.beginPath();g.moveTo(33,14);g.lineTo(30,2);g.lineTo(43,8);g.lineTo(49,0);g.lineTo(55,8);g.lineTo(67,2);g.lineTo(64,14);g.fill();
   }else{
     face(other,21,49,equal?.27:.21);me(74,equal?.27:.32);
     if(equal){line(teal,4,40,30,54,30);line(teal,4,40,40,54,40)}
     else line(teal,5,39,30,52,38,39,46);
   }return;
 }
 if(k==='place'||k==='prep'||k==='P'||k==='noun-prep'){
   line('#82b789',9,8,58,87,58);me(25,.32);
   g.fillStyle='#e96340';g.beginPath();g.moveTo(69,56);g.quadraticCurveTo(33,9,69,7);g.quadraticCurveTo(105,9,69,56);g.fill();dot(69,24,7,'white');return;
 }
 if(k==='time'||k==='T'){dot(48,35,31,teal);dot(48,35,25,'#fffbea');line(blue,6,48,17,48,36,62,42);dot(48,35,4,orange);return}
 if(k.endsWith('-ing')){
   line(teal,6,6,55,90,55);line(gold,12,35,55,61,55);
   line(orange,4,33,44,33,65);line(orange,4,63,44,63,65);mark('steps',48,22,42);return;
 }
 if(k.endsWith('-to')||k==='purpose'||k==='caus-bare'){me(22,.29);arrow(47,35,35);return}
 if(k==='clause'||k==='rel'){me(20,.26);dot(45,35,4,teal);dot(66,25,23,pale);face(other,67,32,.26);return}
 if(k==='freq'){[13,37,61,85].forEach((x,i)=>dot(x,36,10,i===3?pale:teal));return}
 if(k==='conj'||k==='with'||k==='order'||k==='split'||k==='phrases'){
   if(k==='phrases'){line(blue,21,15,32,40,32);line(orange,21,54,32,79,32);line(teal,4,27,50,27,58,67,58,67,50);return}
   me(19,.25);face(other,76,48,.25);line(teal,4,41,36,54,36);if(k==='with'||k==='conj')line(teal,4,47,29,47,43);return;
 }
 if(k==='intens'||k==='adv-intens'||k==='sadj'||k==='oadj'||k==='caus-state'||k==='C'){
   me(46,.37);for(const x of [9,86]){line(orange,5,x-5,31,x+5,31);line(orange,5,x,25,x,37)}return;
 }
 if(k==='receiver'||k==='S'){face('you',49,52,.43);return}
 if(k==='first-prep'||k==='sobj'){me(25,.31);mark('star',71,25,39);dot(50,39,3,orange);return}
 if(k==='object'||k==='O'){rig.icon(g,96,70,'ball',true);return}
 mark(({manner:'fast',M:'fast',V:'steps',lead:'chat',L:'chat','noun-ed':'blocks',related:'book'})[k]||'arrow');
}
export function cue(node,key,who='i',feeling=''){
 if(!['i','you','he','she'].includes(who))who='i';
 const id=key+'|'+who+'|'+feeling;
 let c=pool.get(id);
 if(!c){
   c=document.createElement('canvas');c.width=144;c.height=105;
   const g=c.getContext('2d');g.scale(1.5,1.5);paint(g,key,who,feeling);
   if(pool.size>=64)pool.delete(pool.keys().next().value);pool.set(id,c);
 }
 const icon=c.cloneNode();icon.getContext('2d').drawImage(c,0,0);
 icon.className='route-art';icon.setAttribute('aria-hidden','true');node.prepend(icon);
}
