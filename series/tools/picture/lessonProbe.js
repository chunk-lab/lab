import {gestureKey} from '../../games/eigonou/src/picture/motionCatalog.js';
import {ENV} from '../../games/eigonou/src/env.js';
import {init_i18n} from '../../games/eigonou/src/i18n.js';
import {init_vocab} from '../../games/eigonou/src/vocab.js';
import {init_vocab_a1} from '../../games/eigonou/src/vocab_a1.js';
import {init_vocab_a2} from '../../games/eigonou/src/vocab_a2.js';
import {init_cefr_map} from '../../games/eigonou/src/cefr_map.js';
import {init_engine,buildLex} from '../../games/eigonou/src/engine.js';
import {init_pv_user} from '../../games/eigonou/src/pv_user.js';
import {init_idioms} from '../../games/eigonou/src/idioms.js';
import {init_vcomp} from '../../games/eigonou/src/vcomp.js';
import {init_loc} from '../../games/eigonou/src/loc.js';
import {init_of} from '../../games/eigonou/src/of.js';
import {init_emoji_fix} from '../../games/eigonou/src/emoji_fix.js';
import {init_common,practiceLex} from '../../games/eigonou/src/common.js';
import {init_play,APP,normalize} from '../../games/eigonou/src/play.js';
import {fillC} from '../../games/eigonou/src/playsent.js';
import {labParts} from '../../games/eigonou/src/picture/meaning.js';
import {labPaint} from '../../games/eigonou/src/picture/paint.js';
// Use the application's own dictionary and grammar without mounting its UI,
// reading study history or registering a writing or listening session.
ENV.store={get:()=>({}),set:()=>{}};
for(const init of [init_i18n,init_vocab,init_vocab_a1,init_vocab_a2,init_cefr_map,init_engine,init_pv_user,init_idioms,init_vcomp,init_loc,init_of,init_emoji_fix])init();
buildLex([]);
init_common();
init_play();
function read(row){
 practiceLex(row.w||[]);
 Object.assign(APP,{S:{main:JSON.parse(JSON.stringify(fillC(row.c)))},active:'main',finished:true});
 normalize();
 return labParts.read().scenes;
}

import {verbSlot,drawVerb} from '../../games/eigonou/src/picture/verbSlot.js';
import {rig} from '../../games/eigonou/src/picture/rig.js';
import {art} from '../../games/eigonou/src/picture/property.js';
import * as library from '../../core/verbcore.js';

// Browser-only audit. Calls the same clause parser, painter, overlay and
// rig as the product. Fixtures never enter a user's records or a bundle.
const canvas=document.createElement('canvas');
canvas.width=338;
const g=canvas.getContext('2d',{willReadFrequently:true});
const layer={node:document.createElement('div')};
document.body.append(layer.node);
function digest(bytes){
 let h=0;
 for(let i=0;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619);
 return h>>>0;
}
function inspect(key,cl,s){
 const slot=verbSlot(s),frames=[],problems=[];
 const calls=new Set();
 for(const name of ['pose','motion','mood','sample','symbol']){
   const original=rig[name];if(!original)continue;
   rig[name]=(...args)=>{
     const type=args[0];
     if(name==='motion')calls.add('track:'+gestureKey(type));
     calls.add(name+':'+(name==='motion'?[type.move,type.icon,type.path].join('/'):name==='symbol'?args[1]:type));
     return original(...args);
   };
 }
 let overlaid=false;
 try{
   for(const h of [380,151]){
     canvas.height=h;
     const hits=[];
     for(const t of [0,.5,1]){
       hits.length=0;
       let svg=0;
       labPaint(g,canvas.width,h,{...s,focus:'verb'},t,1,{
         hits,source:s,full:true,verbCore:slot?(x,y,width,visible)=>{
           drawVerb(layer,s,slot,library,1,true,1,visible);
           const el=layer.node.firstElementChild;
           if(!el||!el.getAnimations({subtree:true}).length)throw Error('No animation for '+slot.key);
           if(visible&&slot.item&&!el.querySelector('image'))throw Error('Missing object: '+s.obj);
           svg=digest(new TextEncoder().encode(el.outerHTML+JSON.stringify([x,y,width])));
           overlaid=true;
           return true;
         }:null
       });
       if(hits.some(hit=>!Number.isFinite(hit.x+hit.y)))throw Error('Invalid tap target');
       frames.push([digest(new Uint32Array(g.getImageData(0,0,canvas.width,h).data.buffer)),svg]);
     }
   }
 }finally{Object.assign(rig,source)}
 // These are review candidates. A dedicated scene can supply its own art.
 if(s.obj&&s.obj!=='?'&&!s.state&&!s.art?.obj&&!art(s.obj,s.actors[1])&&!s.receivers?.length)
   problems.push('check noun: '+s.obj);
 if(!s.state&&!s.rig&&!s.type.scene&&!overlaid&&!s.type.move&&!s.type.icon)
   problems.push('check action: '+s.word);
 return {key,cl,en:s.signature,verb:s.word,core:overlaid?slot.key:null,uses:[...calls].sort(),frames,review:problems};
}
const source={...rig};
window.inspectLessons=entries=>entries.flatMap(([key,row])=>{
 try{
   const scenes=Object.entries(read(row));
   if(!scenes.length)throw Error('No scene');
   return scenes.map(([cl,s])=>inspect(key,cl,s));
 }catch(e){throw Error(key+': '+e.stack)}
});

window.inspectSwaps=rows=>{
 const result=[];
 const w=Object.values(rows).flatMap(row=>row.w);
 for(const subj of ['p:i','p:she','p:we',rows.book.c.subj])
 for(const verb of ['question','kick'])
 for(const obj of ['kick','flower','apple'])
 for(const tense of ['pres','past']){
   if(subj===rows.book.c.subj&&verb==='kick')continue;
   const c={subj,pred:rows[verb].c.pred,useObj:true,obj:rows[obj].c.obj,tense};
   const s=read({w,c}).m;
   const r=inspect('@swap',[subj,verb,obj,tense].join('/'),s);
   if(!s.obj||!s.subj||subj===rows.book.c.subj&&verbSlot(s))throw Error('Bad substitution '+r.cl);
   result.push(r);
 }
 if(new Set(result.map(r=>r.en)).size!==result.length)throw Error('Substitution lost '+result.map(r=>r.en));
 if(new Set(result.map(r=>JSON.stringify(r.frames))).size!==result.length)throw Error('No visual change after substitution');
 return result;
};

// A new prop must draw its own silhouette rather than falling through to ball.
const symbols=new Map();
for(const key of Object.keys(rig.sizes)){
 canvas.height=120;
 g.save();g.translate(100,66);rig.symbol(g,key,54);g.restore();
 const pixels=g.getImageData(0,0,canvas.width,canvas.height).data;
 const hash=digest(pixels);
 if(!pixels.some(Boolean)||symbols.has(hash))throw Error('Empty or duplicate prop: '+key+' / '+symbols.get(hash));
 symbols.set(hash,key);
}
