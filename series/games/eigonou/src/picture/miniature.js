import {concept} from "./concept.js";
import {inkText} from './paper.js';
import {nounDetail,drawNounDetail} from './nounArt.js';
import {art,shapes} from './property.js';
import {rig} from './rig.js';
import {drawMark} from './marks.js';
import {labParts} from './meaning.js';
import {labSenses} from './senses.js';
const cache=new Map();
const actors={i:'i',me:'i',you:'you',him:'he',her:'she',he:'he',she:'she',we:'we',us:'we',they:'they',them:'they'};
const symbols={have:'have',meet:'hand',help:'hand',study:'book',read:'book',talk:'chat',speak:'chat',work:'tool',go:'arrow',play:'play',live:'anchor',run:'fast',look:'eye',watch:'eye',see:'eye',listen:'ear',hear:'ear',write:'pen',like:'heart',walk:'steps',ask:'ask',think:'thought',show:'show',tell:'chat',send:'parcel',make:'blocks'};
const feelings=/^(happy|sad|kind|angry|tired|hungry|shy|relaxed|excited|afraid|sleepy|nervous|surprised|busy|hot|cold)$/;
export function illustrateChoice(button,word,base='',raw){
 const w=word.toLowerCase(),k=String(base||w).toLowerCase();
 const actor=Object.prototype.hasOwnProperty.call(actors,w)&&actors[w],mood=feelings.test(w);
 const detail=nounDetail(w);
 const glyph=k!=='have'&&!detail&&!base&&!actor&&!mood&&art(w,raw);
 const item=shapes.has(glyph)?glyph:'';
 const mark=detail||symbols[k]||labSenses.get(k)?.icon;
 if(!(actor||mood||glyph||mark))return;
 const key=base?'verb:'+k:actor?'@'+actor:mood?'!'+w:item||((glyph&&'#'+glyph)||mark);
 let master=cache.get(key);
 if(!master){
   master=document.createElement('canvas');
   master.width=master.height=92;const g=master.getContext('2d');
   if(actor||mood){
     const cast=labParts.cast('p:'+(actor||'i'));
     cast.forEach((name,i)=>{
       g.save();g.translate(cast.length===1?46:i?67:24,64);
       const z=cast.length===1?.57:.33;g.scale(z,z);
       rig.person(g,name,mood?rig.mood(w,1):rig.pose('idle',0),'head');g.restore();
     });
   }else if(base&&concept(g,k,46,46,90)){}else if(detail)drawNounDetail(g,detail,46,46,82);
   else if(item)rig.icon(g,92,92,item,true);
   else if(glyph){
     g.font='64px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';
     g.fillStyle='#184067';inkText(g,glyph,46,49,74,86,.76);
   }else if(!drawMark(g,mark,46,46,63,.65))return;
   if(cache.size>=44)cache.delete(cache.keys().next().value);
   cache.set(key,master);
 }
 const pic=master.cloneNode();pic.getContext('2d').drawImage(master,0,0);
 pic.setAttribute('aria-hidden','true');button.classList.add('mini-pick');button.append(pic);
}
