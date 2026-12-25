// QA-only entry point. Bundle with main.js in an isolated test page, never in
// the shipping entry. Only pass the existing window.__csExc lesson dictionary.
// Save JSON.stringify(snapshotLessons(window.__csExc)) as the first argument
// to eigo_routes.py. No dictionary additions, progress credits or storage writes.
import {APP,normalize} from '../games/eigonou/src/play.js';
import {practiceLex,currentPracticeWords} from '../games/eigonou/src/common.js';
import {fillC} from '../games/eigonou/src/playsent.js';
import {labParts} from '../games/eigonou/src/picture/meaning.js';
import {labPaint} from '../games/eigonou/src/picture/paint.js';
import {sentenceText,sentenceJa} from '../games/eigonou/src/engine.js';

export function snapshotLessons(dictionary,draw=false){
 const before={...APP},previous=currentPracticeWords();
 const canvas=document.createElement('canvas');
 canvas.width=320;canvas.height=164;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const result=[];
 try{
   for(const [key,row] of Object.entries(dictionary)){
     practiceLex(row.w||[]);
     Object.assign(APP,{S:{main:JSON.parse(JSON.stringify(fillC(row.c)))},active:'main',
       finished:true,excHead:null,hist:[],lsub:null,pass:{},open:null});
     normalize();
     const model=labParts.read(),en=sentenceText(APP.S),ja=sentenceJa(APP.S);
     if(!ja||/undefined|NaN/.test(en+ja)||letters(en)!==letters(row.en)||
        letters(model.signature)!==letters(row.en))throw Error('Check generated text for '+key);
     if(draw){
       for(const scene of Object.values(model.scenes)){
         let initial,changed=false;
         for(const t of [.06,.68,.99]){
           g.clearRect(0,0,320,164);
           labPaint(g,320,164,scene,t,1,{hasTimeBar:true,hits:[]});
           const pixels=new Uint32Array(g.getImageData(0,26,320,112).data.buffer);
           if(initial)changed ||= pixels.some((v,i)=>v!==initial[i]);
           else initial=pixels;
         }
         if(!changed)throw Error('Check movement for '+key+' / '+scene.key);
       }
       for(let i=0;i<model.parts.length;i++){
         const p=model.parts[i],scene=model.scenes[p.cl];
         if(!scene)throw Error('No scene for '+key+' / '+p.key);
         const visible=new Set(model.parts.slice(0,i+1).filter(x=>x.cl===p.cl).map(x=>x.role));
         const hidden=new Set(scene.tokens.map(x=>x.role).filter(x=>!visible.has(x)));
         labPaint(g,320,164,{...scene,focus:p.role},.65,1,{hasTimeBar:true,hidden,hits:[]});
       }
     }
     result.push({key,en:row.en,parts:model.parts});
   }
 }finally{
   practiceLex(previous);Object.assign(APP,before);
 }
 return result;
}
