// Both the picker and the sentence use the same inflection table and sense.
import {loadVerbs,meaningKey,verbKey} from '../../../../core/verbView.js';
import {art,shapes} from './property.js';
import {rig} from './rig.js';
import {inScene,sketch} from './paper.js';

export function motionKey(word,ja='',object='',thing=false){
 const base=verbKey((word||'').trim().toLowerCase());
 if(!base)return '';
 if(base==='take'&&/撮|時間が|乗る/.test(ja))return '';
 if(base==='hold'&&/開く|行う|抱く/.test(ja))return '';
 if(base==='give'&&/発表|演説/.test(ja))return '';
 if(base==='play'){
   if(/piano|guitar|violin|music|instrument|flute|drum|harp/i.test(object))return 'play2';
   if(/role|part of|役を|演じ/.test(object+ja))return 'play3';
   if(/soccer|ball|tennis|game/i.test(object))return 'play';
 }
 if(base==='work'&&thing)return 'work2';
 if(base==='leave'&&/そのまま|任せ/.test(ja))return 'leave3';
 if(base==='leave'&&/忘れ|置いていく|残す/.test(ja))return 'leave2';
 return meaningKey(base,ja||'')||base;
}

// Keep the existing drawing until the shared, lazy-loaded SVG library is ready.
// A quick flick can discard the entire page before the network request ends.
export function animateChoice(box,row,who,thing=false){
 const key=motionKey(row.key,row.ja,'',thing);
 if(!key||row.raw?.pv||row.raw?.tail)return;
 loadVerbs().then(lib=>{
   if(!box.isConnected||!lib?.VERBCORE?.[key])return;
   const svg=lib.verbMove(key,{who,once:1});
   if(!svg)return;
   box.classList.add('verb-picture');
   box.dataset.motion=key;
   box.innerHTML=svg;
 });
}

const sizes={have:20,keep:28,learn:24,leave2:26,leave3:32,offer:20,study:8.8,touch:46};
// Only replace the semantic object, never scenery, tools or the other actor.
const embedded={describe:['#a-item-1f431',44],tell:['#a-item-1f382',24],
 eat:['#a-item-1f96a',33],hold:['#a-item-1f431',21],take:['#a-item-1f34e',19],
 see:['#a-item-1f426',32],watch:['#a-item-1f426',24],hear:['#a-item-1f514',25],
 forget:['#a-item-1f511',24]};
const replaceable=new Set('bring buy carry choose cover feel find give like move put reach receive sell send show want wash'.split(' '));
const pair={give:'she',help:'she',receive:'she',follow:'he',ask:'you',answer:'you',buy:'you',call:'you',come:'you',explain:'you',meet:'you',offer:'you',sell:'you',send:'you',share:'you',show:'you',talk:'you',teach:'you',tell:'you',visit:'you'};
const objectPartner=new Set(['help','follow','meet','visit','call']);
const objectActor={me:'i',you:'you',her:'she',him:'he'};
const literal={
 make:/\bcakes?\b/i,play2:/\bguitars?\b/i,play:/\b(soccer|football|ball)\b/i,
 clean:/window/i,wear:/coat|jacket/i,use:/key/i,save:/money|coin/i,
 get:/home|house/i,open:/door/i,close:/door/i,read:/book|story|novel/i
};

export function verbSlot(s){
 if(s.state||s.passive||s.neg||s.emerge||s.form==='exist'||s.verb==='phrase'||s.particle)return null;
 const w=verbKey(s.word);
 if(!w)return null;
 const thing=!s.cast.length||s.actors[0]?.kind==='things';
 const key=motionKey(w,s.gloss,s.obj,thing);
 if(!key)return null;
 const a=s.wardrobe?.subj?.[0];
 const who=a?.job==='teacher'?'teacher':a?.mom?'mom':a?.dad?'man':
   a?.small?(a.woman?'girl':'boy'):a?.adult?(a.woman?'mom':'man'):s.cast[0];
 // An idiom, a different sense, or a group with its own choreography
 // should keep the sentence-specific illustration.
 if(s.cast.length>1||a?.elder||a?.baby||s.actors[0]?.pl||s.receivers?.length>1)return null;
 if(thing&&!['rain','work2','rise','fall','grow','fly','contain','affect','cause','change','break','include','display','surprise'].includes(key))return null;
 if(s.type?.move&&['gathering','duration','photo','protect','hug','kiss','delay','flow','guide','vanish','exercise','wrist','hat','pretend','recolor','insert','perform','game'].includes(s.type.move))return null;
 if(w==='give'&&s.type?.move&&s.type.move!=='give')return null;
 if(w==='have'&&!/持|もって|飼|^ある$|^いる$/.test(s.gloss))return null;
 if(w==='show'&&/signs? of|intelligence|courage|respect|interest|emotion|sympathy/i.test(s.obj))return null;
 if(w==='put'&&s.place&&!/table|desk/i.test(s.place))return null;
 if(w==='get'&&s.gloss&&!/着く|到着/.test(s.gloss))return null;
 if(s.obj&&objectPartner.has(key)&&!objectActor[s.obj.toLowerCase()]&&!s.recipient)return null;
 if(s.obj&&literal[key]&&!literal[key].test(s.obj))return null;
 const route=!!s.place&&['walk','run','go','come','move','fly','arrive'].includes(w);
 const partner=s.recipient||(objectPartner.has(key)&&objectActor[s.obj.toLowerCase()]);
 const replace=!!((s.obj||s.pending)&&(sizes[key]||embedded[key]||replaceable.has(key)));
 const item=replace&&s.obj&&(s.art?.obj||art(s.obj,s.actors[1]));
 if(replace&&s.obj&&!item)return null;
 return {key,who,item,replace,partner,route};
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
   group.dataset.r=ref?String(ref[1]/2):'12.5';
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

export function drawVerb(c,s,slot,lib,revision,phase,visible,showPartner=true){
 if(c.source!==s||c.key!==revision||!c.node.firstChild){
   let picture=lib.verbMove(slot.key,{once:1,who:slot.who});
   // verbMove swaps the protagonist with a matching second actor.
   // Keep that swap when assigning the indirect object (e.g. gave me).
   const partner=pair[slot.key];
   if(partner&&slot.partner&&['i','you','he','she'].includes(slot.partner)&&slot.partner!==slot.who){
     const original=partner===slot.who?'i':partner;
     picture=picture.replaceAll('#a-'+original+'-','#a-'+slot.partner+'-');
   }
   c.node.innerHTML=picture;
   c.node.dataset.verb=slot.key;
   c.partnerParts=[];
   if(partner&&s.iobj){
     const id=slot.partner&&slot.partner!==slot.who?slot.partner:partner===slot.who?'i':partner;
     c.partnerParts=c.node.querySelectorAll('use[href^="#a-'+id+'-"]');
   }
   c.partnerVisible=true;
   if(slot.replace)slots(c.node,slot.key,lib);
   c.node.querySelector('g').style.setProperty('--cm-t','1s');
   c.source=s;c.key=revision;c.attached=false;
   // The same verb spans multiple words. Drive its timeline from the
   // sentence clock, including speed changes, replays and late loads.
   c.animations=c.node.getAnimations({subtree:true});
   for(const a of c.animations)a.pause();
   c.phase=-1;
 }
 if(c.partnerVisible!==showPartner){
   for(const part of c.partnerParts)part.style.visibility=showPartner?'':'hidden';
   c.partnerVisible=showPartner;
 }
 if(c.phase!==phase){
   for(const a of c.animations)a.currentTime=phase*1000;
   c.phase=phase;
 }
 if(visible&&slot.item&&!c.attached){
   attachNoun(c.node,s,slot);c.attached=true;
 }
}
