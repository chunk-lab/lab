// Rank only choices the grammar engine has built. No text completion, user
// history, lesson frequencies or network access. Recompute on document edits.
import ewt from './ewt.json';
import {actorPrep,nounLemma,actionNoun,likelihood,emotion,probability,intention} from '../patterns.js';
export function corpusPreps(pos,lemma){
 const row=ewt.counts[pos+':'+lemma]||{};
 return Object.keys(row).filter(x=>x.startsWith('+')).map(x=>x.slice(1));
}
export function prepOrder(p){
 const row=ewt.counts['prep:'+p]||{};
 if(/^(during|until|till|since|throughout|before|after)$/.test(p))return 'time';
 return Object.keys(row)[0];
}
export function rankContinuations(options,{m,pos,role,head,verb,adj,person,main}){
 const noun=pos==='n'?nounLemma(head):'';
 const hasObject=!!(m.obj||m.iobj),after=person&&hasObject;
 const byActor=main&&actorPrep(m,adj);
 const forPerson=byActor&&m.prepObj?.actor;
 const occupied=m.subs?.comp||m.subs?.caus;
 const aKey=forPerson?'adj':pos;
 const lemma=forPerson?adj:pos==='n'?noun:pos==='v'?verb:pos==='adj'?adj:head;
 const row=ewt.counts[aKey+':'+lemma]||{};
 const afterRow=hasObject&&/^(obj|iobj)$/.test(role)?ewt.counts['v:'+verb+'#']||{}:{};
 const it=main&&m.subj==='p:it'&&adj;
 const specific=it&&ewt.counts['it:'+adj]||{};
 const current=pos==='prep'?String(head).split(' ')[0]:'';
 const weights=new Map();
 const has=k=>options.some(a=>a.key===k);
 const linkedVerb=has('vc-to')||has('vc-ing')||has('clause');
 const post={obj:m.opm,subj:m.spm,state:m.cpm}[role];
 function score(a){
   const k=a.key,pre=a.prep;
   if(k.startsWith('remove-')||k.startsWith('clear-'))return -100;
   if(occupied&&/^(caus-|vc-|adj-|clause$)/.test(k))return -10;
   if(['place','manner','time','with'].includes(k)&&(m[k]||m.phrases?.[k]))return -1;
   if(k==='purpose'&&m.subs?.purpose)return -1;
   if(k==='adv-intens'&&m.mdeg)return -1;
   if(k.startsWith('noun-')&&(pos!=='n'||post))return -2;
   if(k.startsWith('adj-')&&(m.sobj||m.prepObj&&!forPerson))return -5;
   if(forPerson)return k==='adj-to'?1200:-2;
   if(k==='adj-to'&&m.intens==='too')return 1200;
   if(occupied&&['object','receiver','purpose'].includes(k))return -5;
   if(k==='link-state')return /^(feel|seem|sound|taste|become)$/.test(verb)?985:845;
   if(k==='object'&&m.iobj&&!m.obj)return 1100;
   if(k==='object'&&!hasObject)return linkedVerb?750:990;
   if(k==='receiver'&&!hasObject)return 995;
   if(k==='receiver'&&m.iobj||k==='object'&&m.obj)return -5;
   if(pre&&(m.sobj||m.prepObj))return -5;
   if(a.nounRole){
     if(pos!=='n'||a.nounRole!==({subj:'S',obj:'O',state:'C'})[role]||m[{O:'opm',C:'cpm',S:'spm'}[a.nounRole]])return -4;
     return 785+Math.min(48,4*(row['+'+pre]||0));
   }
   if(k==='receiver'&&!m.iobj&&m.obj&&verb)return 700;

   if(pos==='adj'&&!occupied){
     const evidence=key=>Math.min(40,4*(specific[key]||0)+(row[key]||0));
     if(k==='clause'&&m.link)return 0;
     if(k==='clause'&&(it&&likelihood.test(adj)||emotion.test(adj))){
       return (it&&probability.test(adj)?975:810)+evidence('clause');
     }
     if(pre===byActor)return (probability.test(adj)?834:950)+evidence('+'+pre);
     if(k==='adj-to'&&byActor)return 880+evidence('to');
     if(k==='first-prep'||a.related)return 855-(a.order||0)*58+evidence('+'+pre);
     if(k==='adj-to'&&intention.test(adj))return 923;
   }
   if(a.related)return 735-a.order*32+Math.min(60,(row['+'+pre]||0)*4);
   if(pos==='adv'){
     if(k==='purpose'&&m.mintens?.id==='too')return 1000;
     if(k==='mdeg-more'&&!m.mdeg)return 665;
     if(k==='adv-intens'&&!m.mintens)return 630;
     if(k==='place'&&!m.place&&!m.phrases?.place)return 490;
   }
   if(pos==='prep'){
     if(k==='time'&&!m.time&&!m.phrases?.time&&role!=='time')return 560;
     if(k==='place'&&!m.place&&!m.phrases?.place&&role!=='place')return 525;
     if(k==='purpose'&&!m.subs?.purpose&&/^(to|into|at|in|for)$/.test(current))return 590;
     if(k==='conj')return 280;
   }

   if(k==='noun-to'&&actionNoun.test(noun))return 910;
   if(k==='rel'&&pos==='n'&&person)return 685;
   if(k==='noun-prep'&&noun)return 375;
   if(k==='clause'&&pos==='v')return 785+Math.min(100,(row.clause||0)*5);
   if(k.startsWith('wh-'))return occupied||pos!=='v'?-4:k==='wh-how'?740:420;
   if(k.startsWith('vc-')&&pos==='v')return 840+Math.min(60,(row[k.slice(3)]||0)*3);
   if(k.startsWith('caus-')&&after)return 920;
   if(k.startsWith('caus-')&&!after&&hasObject)return -10;
   if(k.startsWith('adj-')&&pos!=='adj')return -3;
   const relation=pre?'+'+pre:k.replace(/^(adj|vc|caus|noun)-/,'');
   const n=(row[relation]||0)+(afterRow[relation]||0);
   const value=k.startsWith('caus-')?555:k.startsWith('adj-')?640:
     k==='place'&&pos==='v'&&m.pred?400:k==='noun-to'?350:0;
   return value+Math.min(150,n*3)+(k==='object'?20:0);
 }
 for(const a of options)weights.set(a,score(a));
 const ordered=options.slice().sort((a,b)=>weights.get(b)-weights.get(a));
 // A role which already has its own wheel does not need a second button.
 // Filter before limiting the number of visible alternatives.
 const seen=new Set();
 const quick=ordered.filter(a=>{
   if(a.key==='object'&&!a.apply&&!m.obj||a.key==='receiver'&&!hasObject)return false;
   const id=(a.prep||a.short).replace(/ …$/,'');
   if(weights.get(a)<520||seen.has(id))return false;
   seen.add(id);return true;
 }).slice(0,3);
 return {ordered,quick,best:weights.get(ordered[0])>0?ordered[0]:null};
}
