// Choose once per clause. The actual slot only exists in the diagram
// branch, after the dedicated story, character and object scenes.
import {meaningKey,verbKey} from '../../../../core/verbView.js';
import {art,shapes} from './property.js';
import {rig} from './rig.js';
import {inScene,sketch} from './paper.js';

const sizes={have:20,keep:28,learn:24,leave2:26,leave3:32,offer:20,study:8.8,touch:46};
const general=new Set('answer ask check explain finish improve need plan practice speak start talk work'.split(' '));
// Only replace props whose role is the direct object. For example, the
// parcel in "help" is not the person being helped.
const props={
 bring:/持|運ぶ/,buy:/買|かう/,carry:/運|持|かかえ/,choose:/選|えら/,feel:/感じ|感覚/,
 find:/見つけ|みつけ/,give:/あげる|わたす|渡す|くれる/,like:/好|すき/,move:/動かす/,
 put:/置く|おく/,receive:/もらう|受け取/,sell:/売る|うる/,send:/送|おくる/,
 show:/見せ|みせ/,want:/欲しい|ほしい|求め/,wash:/洗|あらう/
};
const fixed={make:/\bcakes?\b/,play2:/\bguitar\b/,hear:/\bbells?\b/,eat:/\bsandwich(?:es)?\b/};
const embedded={describe:['#a-item-1f431','44','22'],tell:['#a-item-1f382','24','12']};
export function verbSlot(s){
 if(s.rig||s.state||s.passive||s.neg||s.layout||s.emerge||s.cast.length!==1||
   !s.obj||s.art?.subj||s.actors[0]?.pl||s.form==='exist'||s.actors[0]?.kind==='things')return null;
 const w=verbKey(s.word);
 if(!w||s.verb!==w||verbKey((s.displayVerb||'').toLowerCase())!==w)return null;
 const key=meaningKey(w,s.gloss);
 // Keep dedicated illustrations (including placement, clothing and idioms).
 if(s.type.scene&&s.type.scene!==s.type.genericNote&&
    !(key==='touch'&&!/heart|soul|気持ち|感動/.test(s.obj+s.gloss))&&
    !(key==='leave2'&&/忘れ/.test(s.gloss))&&key!=='offer')return null;
 const replace=sizes[key]||embedded[key]||props[key]?.test(s.gloss);
 if(!key||!(replace||general.has(key)||fixed[key]?.test(s.obj)))return null;
 if(key==='show'&&/\bsigns? of|intelligence|courage|respect|interest|emotion|sympathy/i.test(s.obj))return null;
 if(key==='put'&&!/table|desk/.test(s.place))return null;
 if(key==='give'&&!/あげる|わたす|渡す|^くれる$/.test(s.gloss))return null;
 if(w==='have'&&!/持|もって|飼|^ある$|^いる$/.test(s.gloss))return null;
 if(w==='keep'&&/続け|し続|保つ|守る/.test(s.gloss))return null;
 const a=s.wardrobe?.subj?.[0];
 if(a?.elder||a?.baby)return null;
 const who=a?.job==='teacher'?'teacher':a?.mom?'mom':a?.dad?'man':
   a?.small?(a.woman?'girl':'boy'):a?.adult?(a.woman?'mom':'man'):s.cast[0];
 const item=replace&&(s.art?.obj||art(s.obj,s.actors[1]));
 if(replace&&!item)return null;
 return {key,who,item};
}

// Snapshot the same noun used in the sentence, only when it is revealed.
// Reuse that image for each orb without touching its animated parent.
function snapshot(s,item){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=112;
 const g=canvas.getContext('2d');
 inScene(g,s,()=>{
   if(typeof item==='function')item(g,56,56,96,1,false);
   else if(shapes.has(item)){g.translate(56,56);rig.symbol(g,item,96)}
   else if(!sketch(g,item,56,56,96)){g.font='84px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(item,56,56,108)}
 });
 return canvas.toDataURL();
}
// Use the approved dotted circle while waiting for the object, including
// in pictures with a sample noun. Leave all motion and transforms intact.
let placeholder;
function slots(node,key,lib){
 if(sizes[key])return;
 if(!placeholder){
   const box=document.createElement('template');
   box.innerHTML='<svg>'+lib.VERBCORE.have.svg+'</svg>';
   placeholder=box.content.querySelector('g[data-r]');
 }
 const ref=embedded[key];
 if(ref){
   for(const use of node.querySelectorAll('use[href="'+ref[0]+'"]')){
     const part=document.createElementNS('http://www.w3.org/2000/svg','g');
     use.replaceWith(part);part.classList.add('slot');
   }
 }
 if(key==='choose'){
   for(const el of node.querySelectorAll('use[href="#a-item-1f355"],use[href="#a-item-1f34e"]')){
     const dot=placeholder.cloneNode(true);dot.removeAttribute('data-r');dot.removeAttribute('class');
     el.replaceWith(dot);
   }
 }
 for(const group of node.querySelectorAll('g.slot')){
   const dot=placeholder.cloneNode(true);dot.removeAttribute('class');
   if(key==='describe')dot.setAttribute('transform','scale(1.8)');
   group.removeAttribute('class');
   group.dataset.r=ref?.[2]||'12.5';
   group.replaceChildren(dot);dot.removeAttribute('data-r');
 }
}
function attachNoun(node,s,slot){
 const {item,key}=slot;
 const image=document.createElementNS('http://www.w3.org/2000/svg','image');
 if(!slot.href)slot.href=snapshot(s,item);
 image.setAttribute('href',slot.href);
 for(const orb of node.querySelectorAll('g[data-r]')){
   const img=image.cloneNode();
   // The glass occupies the central half of its paper tile. Its left
   // rim is the contact anchor in the approved touch hand track.
   const glass=key==='touch'&&/\bglass\b/i.test(s.obj);
   img.setAttribute('x',glass?'-35':'-'+orb.dataset.r);
   img.setAttribute('y','-'+orb.dataset.r);
   for(const attr of ['width','height'])img.setAttribute(attr,sizes[key]||embedded[key]?.[1]||25);
   orb.replaceChildren(img);
 }
}

export function drawVerb(c,s,slot,lib,revision,playing,duration,visible){
 if(c.source!==s||c.key!==revision||!c.node.firstChild){
   let picture=lib.verbMove(slot.key,{once:1,who:slot.who});
   // verbMove swaps the protagonist with a matching second actor.
   // Keep that swap when assigning the indirect object (e.g. gave me).
   const partner=slot.key==='give'?'she':'you';
   if(s.recipient&&['give','offer','show','tell','ask','explain'].includes(slot.key)&&
      ['i','you','he','she'].includes(s.recipient)&&s.recipient!==slot.who){
     const original=partner===slot.who?'i':partner;
     picture=picture.replaceAll('#a-'+original+'-','#a-'+s.recipient+'-');
   }
   c.node.innerHTML=picture;
   c.node.dataset.verb=slot.key;
   if(slot.item)slots(c.node,slot.key,lib);
   c.node.querySelector('g').style.setProperty('--cm-t',duration+'s');
   c.source=s;c.key=revision;c.attached=false;
   if(!playing)for(const a of c.node.getAnimations({subtree:true}))a.finish();
 }
 if(visible&&slot.item&&!c.attached){
   attachNoun(c.node,s,slot);c.attached=true;
 }
}
