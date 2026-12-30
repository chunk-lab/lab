// The compass changes when the learner changes role, never because a
// frequently used word happened to be missing. Multiple options on a ray
// stay together in the full list. The first is always available in one move.
import {rankContinuations,corpusPreps} from './predict.js';
import {preferred,actorPrep,verbLinks,advLinks,evaluation} from '../patterns.js';
import {relations} from './adjuncts.js';
import {SPREP} from '../idioms.js';
import {predV,predS,ST,MN,N,isPerson} from '../engine.js';
import './directions.css';

export const arrows=['↑','↗','→','↘','↓','↙','←','↖','・'];
export const titles=['強さ・特徴','相手・比較','対象・次の動き','内容・説明','その中の動き','場所・関係','時・基準','別の場面へ','そのほか'];
const labels={n:'名詞',v:'動詞',adj:'形容詞',adv:'副詞',prep:'前置詞'};
const rays={
 'degree-most':0,'mdeg-most':0,intens:0,'adv-intens':0,oadj:0,sadj:0,'link-state':0,'caus-state':0,freq:0,
 'degree-more':1,'mdeg-more':1,receiver:1,with:1,
 'adj-to':2,'vc-to':2,'caus-to':2,'noun-to':2,'caus-bare':2,purpose:2,object:2,
 clause:3,rel:3,
 'adj-ing':4,'noun-ing':4,'caus-ing':4,'vc-ing':4,manner:4,phrases:4,
 sobj:5,'noun-prep':5,place:5,prep:5,
 'degree-as':6,'mdeg-as':6,'noun-ed':6,time:6,conj:7,lead:7
};
const words={
 'degree-as':'as … as','mdeg-as':'as … as', intens:'very …','adv-intens':'very …',oadj:'形容詞',sadj:'形容詞',
 freq:'often …',receiver:'だれに',with:'with …',purpose:'to …',object:'何を',clause:'that …',rel:'who / which',
 manner:'どうやって',place:'場所',time:'いつ',conj:'and / if …',lead:'文頭へ','noun-ed':'-ed / pp','caus-bare':'原形','caus-state':'どんな状態',
 'noun-prep':'of / in …',phrases:'熟語'
};
const priority={
 adj:['degree-most','degree-more','adj-to','clause','adj-ing','sobj','prep','degree-as','conj','intens'],
 adv:['mdeg-most','mdeg-more','mdeg-as','adv-intens','place','conj','purpose','time'],
 n:['oadj','sadj','receiver','caus-bare','caus-to','noun-to','rel','caus-ing','noun-ing','noun-prep','noun-ed','conj'],
 v:['caus-state','freq','receiver','vc-to','caus-to','caus-bare','purpose','clause','vc-ing','caus-ing','manner','place','time','conj'],
 prep:['sobj','prep','place','time','conj','with','manner']
};
const type=(role,m)=>({state:predS(m)?.noun?'n':'adj',obj:'n',iobj:'n',thing:'n',subj:'n',verb:'v',place:'prep',sobj:'prep',with:'prep',prep:'prep',time:'adv',manner:'adv',freq:'adv'})[role];
export function compass(m,d,list,focus,clause='m'){
 const items=d.model.parts.filter(x=>x.cl===clause&&type(x.role,m));
 const target=items.find(x=>x.role===focus)||items.at(-1);
 let pos=type(target?.role,m)||'v';
 const word=target?.en||'';
 if(target?.addedPrep||m.prepObj?.en&&word.includes(m.prepObj.en))pos='prep';
 if(pos==='prep'&&target?.role==='place'&&!word.includes(' '))pos='adv';
 const subject=pos==='n'&&target?.role==='subj';
 const adj=m.pred?.k==='s'?ST(m.pred.id)?.en||'':'';
 const head=pos==='adj'?adj:pos==='v'?predV(m)?.en||'be':
   pos==='adv'&&target?.role==='manner'?MN(m.manner)?.en:
   pos==='n'&&target?.role==='state'?predS(m)?.en:pos==='n'&&N(m[target?.role])?.en||word;
 const verb=predV(m)?.en||'';
 const actor=actorPrep(m,adj);
 const links=pos==='adj'?[actor,actor==='of'&&evaluation.test(adj)&&'for',SPREP[m.pred?.id]?.p,...(preferred[adj]||'').split(' ')]:
   pos==='v'&&!predV(m)?.prep&&!predV(m)?.tail?verbLinks[verb]:
   pos==='adv'?advLinks[head]:pos==='n'&&target?.role==='obj'&&m.obj&&!predV(m)?.prep?verbLinks[verb]:null;
 const learned=pos==='adj'&&!m.link||pos==='adv'||pos==='v'&&!predV(m)?.prep&&!predV(m)?.tail?corpusPreps(pos,head):[];
 const preps=[...new Set([...(links||[]),...learned].filter(p=>p&&Object.hasOwn(relations,p)))];
 const variants={};
 for(const a of list){
   variants[a.key]=a;
   if(a.key!=='degree'&&a.key!=='mdeg')continue;
   for(const form of ['most','more','as']){
     if(form==='as'&&a.key==='degree'&&(m.sobj||m.subs?.comp))continue;
     const key=a.key+'-'+form;
     variants[key]={...a,key,word:words[key]||a.formTitle(form),label:({more:'比較級',most:'最上級',as:'同じくらい'})[form],open:(box,edit)=>a.open(box,edit,form)};
   }
 }
 const directions=Array.from({length:9},()=>[]);
 const pre=clause==='m'?priority[pos]:['place','time','manner',...priority[pos]];
 for(const key of new Set([...pre,...Object.keys(variants)])){
   const a=variants[key];if(!a)continue;
   let ray=key.startsWith('wh-')?3:a.nounRole?5:rays[key]??8;
   if((key.startsWith('degree-')&&pos!=='adj')||(key.startsWith('mdeg-')&&pos!=='adv'))continue;
   const text=a.short||a.word||words[key]||(
     key.endsWith('-to')?'to …':key.endsWith('-ing')?'…ing':
     key==='prep'?a.example.split(' / ')[0].replace(/ …$/,'')+' …':
     key==='sobj'?a.label.split(' ').slice(-2).join(' '):a.label);
   const title=key==='clause'&&a.label.startsWith('if')?'if …':text;
   const short=key==='conj'&&pos==='adj'?'when / if …':title;
   const option={...a,short,ray};
   if(key==='rel')option.short=a.label.startsWith('who')?'who …':'that ＋ 説明';
   if(key==='clause'&&!a.label.startsWith('if'))option.short='that ＋ 文';
   if(key==='object'&&a.apply)option.short='人・物';
   if(key==='sobj')option.prep=SPREP[m.pred?.id]?.p;
   if(key==='prep'){
     for(const [order,p] of preps.entries()){
       const id=order===0?'first-prep':'link-'+p;
       const label=p+' …';
       const linked={...a,key:id,ray,prep:p,order,related:true,short:label,label,
         example:(pos==='adj'?adj:pos==='adv'?head:verb)+' '+label,
         open:(box,edit)=>a.open(box,edit,p)};
       directions[ray].push(linked);variants[id]=linked;
     }
     option.short='前置詞';
   }
   directions[ray].push(option);

 }
 const {ordered,best,quick}=rankContinuations(directions.flat(),{m,pos,role:target?.role,head,verb,adj,
   person:!!(m.obj||m.iobj)&&isPerson(m.obj||m.iobj),main:clause==='m'});
 for(const group of directions)group.sort((a,b)=>ordered.indexOf(a)-ordered.indexOf(b));
 // Keep an attachment to a different part of the sentence in the full list.
 const primary=directions.slice(0,8).map(group=>group.find(a=>
   !(['subject','object','sadj','oadj','lead','phrases'].includes(a.key)&&!(pos==='n'&&a.key===(subject?'sadj':'oadj'))) &&
   (!a.key.startsWith('noun-')||pos==='n')&&(!a.key.startsWith('adj-')||pos==='adj'||m.prepObj?.actor)&&
   (!['adv-intens'].includes(a.key)||pos==='adv')&&
   (!['vc-ing','vc-to'].includes(a.key)||pos==='v')&&
   (a.key!=='intens'||pos==='adj')&&(a.key!=='sobj'||['adj','prep'].includes(pos))));
 // Reserve a direct route even when wh-phrases rank above a finite clause.
 const link=directions[3].find(a=>a.key==='clause'&&a.short.startsWith('that'))||
   (pos==='n'&&directions[3].find(a=>a.key==='rel'&&a.short.startsWith('that')));
 if(link){
   const displaced=primary[2];
   if(primary[3]===link||displaced)primary[3]=displaced||null;
   primary[2]=link;
 }
 return {primary,directions,ordered,best,quick,variants,pos,word:head||word,role:target?.role,label:labels[pos]};
}
