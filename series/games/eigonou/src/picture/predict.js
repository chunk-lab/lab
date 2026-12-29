// Rank only choices the grammar engine has built. No text completion, user
// history, lesson frequencies or network access. Recompute on document edits.
import ewt from './ewt.json';
const frames={
 'vc-to':/^(want|need|try|plan|hope|promise|decide|agree|learn|fail|manage|refuse|expect|offer|prepare|choose|intend|afford|seem|tend|wish|like|love)$/,
 'vc-ing':/^(enjoy|avoid|finish|practice|keep|mind|consider|suggest|miss|imagine|stop|quit|give up|look forward to)$/,
 'caus-to':/^(want|ask|tell|allow|invite|teach|encourage|expect|need|order|advise|persuade|remind|get|help|force)$/,
 'caus-bare':/^(let|make|help|see|hear|watch|feel|notice)$/,
 'caus-ing':/^(see|hear|watch|feel|keep|notice|find)$/,
 'clause':/^(think|say|know|believe|hope|wonder|realize|guess|wish|understand|mean|explain|sure|clear|true|obvious)$/,
 'noun-to':/^(ability|chance|opportunity|time|way|plan|decision|reason|desire|right|need|permission)$/,
 'adj-to':/^(happy|glad|sorry|pleased|ready|eager|able|unable|willing|likely|surprised|excited|hard|easy|difficult|important|necessary|possible|impossible|safe|dangerous|nice|good|useful)$/,
 'adj-ing':/^(busy|happy|comfortable)$/,
};
const prep={interested:'in',afraid:'of',good:'at',bad:'at',proud:'of',excited:'about',surprised:'at',worried:'about',full:'of',different:'from',famous:'for',tired:'of',similar:'to',aware:'of',responsible:'for',satisfied:'with',late:'for'};
export const evaluation=/^(hard|easy|difficult|important|necessary|possible|impossible|safe|dangerous|fun|simple|helpful|useful|normal|natural|unfair|fair|convenient|essential|better|best)$/;
export function rankContinuations(options,{m,pos,role,head,verb,adj,person,main}){
 const noun=pos==='n'?String(head).toLowerCase().replace(/^(?:the|an?|my|your|his|her|our|their) /,'').replace(/s$/,''):'';
 const hasObject=!!(m.obj||m.iobj),after=person&&hasObject;
 const byActor=main&&m.subj==='p:it'&&evaluation.test(adj);
 const forPerson=byActor&&m.prepObj?.actor;
 const occupied=m.subs?.comp||m.subs?.caus;
 const aKey=forPerson?'adj':pos;
 const lemma=forPerson?adj:pos==='n'?noun:pos==='v'?verb:pos==='adj'?adj:head;
 const row=ewt.counts[aKey+':'+lemma]||{};
 const afterRow=hasObject&&/^(obj|iobj)$/.test(role)?ewt.counts['v:'+verb+'#']||{}:{};
 const weights=new Map();
 function score(a){
   const k=a.key,pre=a.prep;
   if(k.startsWith('remove-')||k.startsWith('clear-'))return -100;
   if(occupied&&/^(caus-|vc-|adj-|clause$)/.test(k))return -10;
   if(k.startsWith('adj-')&&(m.sobj||m.prepObj&&!forPerson))return -5;
   if(k==='adj-to'&&(forPerson||m.intens==='too'))return 1200;
   if(occupied&&['object','receiver','purpose'].includes(k))return -5;
   if(k==='object'&&!m.obj&&!hasObject&&!frames['vc-to'].test(verb)&&!frames['vc-ing'].test(verb))return 990;
   if(k==='receiver'&&!m.iobj&&verb==='give')return 995;
   if(k==='receiver'&&m.iobj||k==='object'&&m.obj)return -5;
   if(pre&&(m.sobj||m.prepObj))return -5;
   if(k==='first-prep'&&pre==='for'&&byActor&&!m.prepObj&&!occupied)return 900;
   if(k==='receiver'&&!m.iobj&&m.obj&&verb)return 700;
   if(pre&&prep[adj]===pre)return k==='first-prep'?875:870;
   if(k==='adj-to'&&byActor)return 880;
   if(k.startsWith('caus-')&&!after&&hasObject)return -10;
   if(k.startsWith('noun-')&&pos!=='n')return -3;
   if(k.startsWith('adj-')&&pos!=='adj'&&!forPerson)return -3;
   if(k==='time'&&m.time||k==='place'&&m.place||k==='manner'&&m.manner)return -1;
   const relation=pre?'+'+pre:k.replace(/^(adj|vc|caus|noun)-/,'');
   const n=(row[relation]||0)+(afterRow[relation]||0);
   const base=k.startsWith('noun-')?noun:k.startsWith('adj-')?adj:verb||adj;
   let value=frames[k]?.test(base)?(k.startsWith('caus-')?(after?920:250):660):0;
   if(k==='purpose'&&verb&&m.subs?.purpose)return -5;
   if(k==='place'&&m.pred&&verb&&/^(go|come|arrive|live|stay|walk|run|travel|sit|stand|work)$/.test(verb))value=580;
   return value+Math.min(150,n*3)+(k==='object'?20:0);
 }
 for(const a of options)weights.set(a,score(a));
 const ordered=options.slice().sort((a,b)=>weights.get(b)-weights.get(a));
 return {ordered,best:weights.get(ordered[0])>0?ordered[0]:null};
}
