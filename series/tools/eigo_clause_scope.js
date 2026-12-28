// QA entry only. Bundle alongside main.js on an isolated page, then call
// checkClauseScope(window.__csExc). No lesson progress or saved examples touched.
import {APP, normalize} from '../games/eigonou/src/play.js';
import {practiceLex, currentPracticeWords} from '../games/eigonou/src/common.js';
import {fillC} from '../games/eigonou/src/playsent.js';
import {newClause, sentenceText, sentenceJa, sentenceParts} from '../games/eigonou/src/engine.js';
import {applyPlace} from '../games/eigonou/src/picture/choices.js';
import {labParts} from '../games/eigonou/src/picture/meaning.js';
import {reelSet} from '../games/eigonou/src/reel.js';

export function checkClauseScope(dictionary){
 const before={...APP}, previous=currentPracticeWords();
 const counts={lessons:0,clauses:0,places:0,edits:0,byKind:{}};
 const clone=obj=>JSON.parse(JSON.stringify(obj));
 const otherClauses=(m,k)=>{
   const x=clone(m);
   delete x.subs[k];
   return JSON.stringify(x);
 };
 const withoutPlace=(s,k)=>JSON.stringify(sentenceParts(s)
   .filter(p=>p.en&&p.key!==k+'.place').map(p=>[p.key,p.en,p.idg]));
 try{
   for(const [id,row] of Object.entries(dictionary)){
     counts.lessons++;
     if(!row.c?.subs)continue;
     practiceLex(row.w||[]);
     Object.assign(APP,{S:{main:clone(fillC(row.c))},active:'main',finished:true,
       excHead:null,hist:[],lsub:null,pass:{},open:null});
     normalize();
     const original=clone(APP.S);
     for(const [key,sub] of Object.entries(original.main.subs)){
       if(!sub.c.pred||sub.c.q?.wh==='place')continue;
       counts.clauses++;
       counts.byKind[key]=(counts.byKind[key]||0)+1;
       const other=otherClauses(original.main,key), rest=withoutPlace(original,key);
       function check(english,japanese){
         APP.S=clone(APP.S);
         normalize();
         const model=labParts.read(), chunks=model.parts.filter(p=>p.key===key+'.place');
         const text=sentenceText(APP.S), ja=sentenceJa(APP.S), x=chunks[0];
         if(chunks.length!==1||x.pos!=='adv'||x.idg||x.cl!==key||
            !x.en.includes(english)||model.scenes[key]?.place!==x.en||
            !text.includes(english)||!ja.includes(japanese)||
            otherClauses(APP.S.main,key)!==other||withoutPlace(APP.S,key)!==rest)
           throw Error(JSON.stringify({id,key,text,ja,chunks,english,japanese}));
       }
       for(const pick of [{data:['','','park']},{native:false,en:'near a bridge',ja:'橋の近くで'}]){
         APP.S=clone(original);
         applyPlace(APP.S.main.subs[key].c,pick);
         check(pick.en||'park',pick.ja||'公園');
         counts.places++;
         reelSet('place',APP.S.main.subs[key].c,'school');
         check('school','学校');
         counts.edits++;
       }
     }
   }
   if(!counts.lessons||!counts.clauses)throw Error('No clauses tested');
   // Keep the two readings distinct even if no place is selected on the other side.
   practiceLex([]);
   const happy=subj=>({...newClause(),subj,pred:{k:'s',id:'happy'}});
   const main=happy('p:i'),sub=happy('p:she');
   main.subs.comp={c:sub};
   sub.that=true;
   APP.S={main};
   for(const [a,b,expected] of [
     ['school',null,'At school, I am happy that she is happy.'],
     [null,'school','I am happy that she is happy at school.'],
     ['home','school','At home, I am happy that she is happy at school.']
   ]){
     main.place=a; sub.place=b; normalize();
     if(sentenceText(APP.S)!==expected)throw Error('Wrong clause in '+sentenceText(APP.S));
   }
   sub.pred={k:'v',id:'wake'}; sub.place='park'; main.place=null; normalize();
   const parts=sentenceParts(APP.S);
   const verb=parts.find(p=>p.key==='comp.verb'),place=parts.find(p=>p.key==='comp.place');
   if(verb?.en!=='wakes up'||!verb?.idg||place?.idg||place?.en!=='in the park')
     throw Error('Verb particle and place must be separate');
   return counts;
 }finally{
   practiceLex(previous);
   Object.assign(APP,before);
 }
}
