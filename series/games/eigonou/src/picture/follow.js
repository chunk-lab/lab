import {pages} from './paging.js';
import {illustrateChoice} from './miniature.js';
import {adjunctActions} from './adjuncts.js';
// Build from the current clause every time it changes. Browsing one branch
// never fills another slot or consumes a step of the learner's undo history.
import {LEX,INTENS,N,predV,predS,nounObj,nounTags,withEn,withJa} from '../engine.js';
import {mannerFits,withFits,optList} from '../play.js';
import {SPREP} from '../idioms.js';
import {SB,sbField,sbBare,sbAdjFor} from '../slot.js';
import {reelSet} from '../reel.js';
import {takesObject,objectPrompt,linkSense} from './choices.js';
import {degreeActions} from './degree.js';
import {clauseActions} from './clauses.js';
import {phraseCue} from './phrases.js';
import './follow.css';

function choiceList(box,rows,apply,current,rail){
 const grid=document.createElement('div');
 grid.className='follow-rows';
 function add(label,ja,id){
   const b=document.createElement('button');
   b.type='button';b.textContent=label;
   if(id)illustrateChoice(b,label.replace(/^(with|about|for|to|of|in|at|from|on|by) /,''));
   if(ja){const text=document.createElement('small');text.textContent=ja;b.append(text)}
   if(id===current)b.setAttribute('aria-pressed','true');
   b.onclick=()=>apply(id);grid.append(b);
 }
 const seen=new Set();
 const pool=rows.filter(([en])=>!seen.has(en)&&seen.add(en));
 function render(q){
   grid.replaceChildren();
   if(current&&!q)add('× 外す','',null);
   const hits=q?pool.filter(([en,ja])=>(en+' '+ja).toLowerCase().includes(q)):pool;
   grid.stopPaging?.();
   if(rail){
     // Native horizontal scrolling: draw another strip only near the end.
     let cursor=0;
     grid.scrollLeft=0;
     grid.extend=()=>{
       if(cursor>=hits.length)return;
       for(const row of hits.slice(cursor,cursor+12))add(...row);
       cursor+=12;
     };
     grid.extend();grid.onscroll?.();
     if(!hits.length)grid.append('該当なし');
   }else if(hits.length)pages(grid,hits,row=>add(...row),18);
   else grid.append('該当なし');
 }
 if(pool.length>18){
   const search=document.createElement('input');search.type='search';search.className='follow-search';
   search.placeholder='英語・日本語で探す';search.setAttribute('aria-label',search.placeholder);
   search.oninput=()=>render(search.value.trim().toLowerCase());box.append(search);
 }
 render('');
 box.append(grid);
}
export function continuations(m,{select,show,ready,clause='m'}){
 if(clause!=='m'&&m.subs[clause]?.c){
   const c=m.subs[clause].c, list=[];
   for(const [key,label,example,id] of [['place','場所・方向',predV(c)?.motion?'どこへ？':'どこで？','P'],['time','いつ？','時間','T'],['manner','どんなふうに？','副詞','M']]){
     if(c.q?.wh===key||id==='M'&&!LEX.manners.some(a=>mannerFits(c,a)))continue;
     list.push({key,label,example,go:()=>select(id,id==='P'?'first':'list')});
     if(c[key])list.push({key:'clear-'+key,label:label+'を外す',apply:()=>{c[key]=null}});
   }
   list.push(...adjunctActions(c,clause).filter(a=>a.key==='prep'||a.key.startsWith('remove-prep')||a.key==='adv-intens'));
   return list;
 }
 const list=[],v=predV(m),s=predS(m),sp=s&&SPREP[s.id],wh=m.q?.wh;
 const nav=(key,label,example,go)=>list.push({key,label,example,go});
 const items=(key,label,example,rows,set)=>list.push({key,label,example,open(box,edit){
   choiceList(box,rows(),id=>edit(()=>set(id)),m[key],key==='sobj');
 }});
 const link=linkSense(v);
 if(link&&!m.obj&&!m.iobj&&!m.passive&&!m.subs.comp&&!m.subs.caus&&!m.prepObj&&!['obj','action'].includes(wh)){
   list.push({key:'link-state',label:'どんな感じ？',example:link+' ＋ 形容詞',apply(){
     m.pred={k:'s',id:null};m.link=link;m.useObj=false;
     SB.beDef=true;SB.np.C=SB.np.O=null;
   }});
 }
 const receiver=v?.dt&&!m.passive,object=takesObject(m);
 if(object&&!m.obj)nav('object',objectPrompt(m),'目的語',()=>select('O'));
 if(receiver)nav('receiver',m.iobj?'相手を変える':'誰に？',m.iobj?nounObj(m.iobj):m.obj?v.dt+' …':'人 ＋ 物',()=>select('R'));
 if(receiver&&m.iobj){
   if(m.obj&&wh!=='obj')list.push({key:'order',label:'相手と物の順番',example:m.dts==='pp'?'人 ＋ 物':'物 ＋ '+v.dt+' 人',apply:()=>{m.dts=m.dts==='pp'?'oo':'pp'}});
   list.push({key:'no-recipient',label:'相手を外す',apply:()=>{m.iobj=null}});
 }
 if(sp&&wh!=='state'){
   items('sobj',s.en+' '+sp.p+' …','状態の対象',()=>{
     const rows=optList('sobj',m).map(x=>[x.en,x.ja,(x.id.startsWith('sp')?'p:':'t:')+x.id.slice(2)]);
     // The grammar table includes 'any' as a fallback. More specific noun
     // classes (e.g. languages and sports after good at) come first.
     const targets=sp.t.filter(t=>t!=='any');
     const specific=rows.filter(([, ,ref])=>!N(ref)?.typed&&targets.some(t=>nounTags(ref).includes(t)));
     const best=specific.length?specific:rows;
     const top={x_good:'soccer english tennis piano',x_bad:'english tennis soccer',c1_interested:'music science baseball art',c1_afraid:'dog cat lion snake',full:'water milk',ready:'game test',late:'school work',busy:'homework work'}[s.id]?.split(' ')||[];
     const rank=ref=>{const i=top.indexOf(sbBare(ref).toLowerCase());return i<0?100:i};
     return best.sort((a,b)=>rank(a[2])-rank(b[2]));
   },id=>{m.sobj=id;if(id)delete m.subs.comp});
 }
 list.push(...degreeActions(m),...adjunctActions(m));
 const clauses=clauseActions(m);
 list.push(...clauses.filter(x=>!['purpose','conj','rel'].includes(x.key)));
 nav('phrases','熟語・慣用句',phraseCue(m)||'表現を探す',()=>show('phrases'));
 if(ready){
   if(wh!=='place')nav('place','場所・方向',v?.motion?'どこへ？':'どこで？',()=>select('P'));
   if(wh!=='time'&&sbField('T','time').all().length)nav('time','いつ？','時間',()=>select('T','list'));
   if(wh!=='manner'&&LEX.manners.some(a=>mannerFits(m,a)))nav('manner','どんなふうに？','副詞',()=>select('M','list'));
   if(withFits(m)){
     items('with','誰と？','with …',()=>['alone','together',...LEX.people.filter(p=>!p.thing&&'p:'+p.id!==m.subj&&!p.hidden&&!p.refl).map(p=>'p:'+p.id)]
       .map(ref=>[withEn(ref),withJa(ref),ref]),id=>{m.with=id});
   }
   const freq=sbField('V','pre').all();
   if(freq.length)items('freq','どれくらい？','頻度',()=>freq,id=>reelSet('freq',m,id));
   if(s&&!s.noun&&!s.loc&&wh!=='state')items('intens','程度を変える','very …',()=>Object.entries(INTENS).map(([id,[word,ja]])=>[word,ja,id]),id=>{
     m.intens=id;m.degree=m.than=m.scope=null;
   });
   list.push(...clauses.filter(x=>['purpose','conj','rel'].includes(x.key)));
   if(v?.sep&&v.tail&&m.obj&&!N(m.obj)?.pron)list.push({key:'split',label:'句動詞の語順',example:v.tail,apply:()=>{m.sepEnd=!m.sepEnd}});
   if(object&&m.obj)nav('object','対象を変える',nounObj(m.obj),()=>select('O'));
   if(v?.fr==='both'&&m.obj&&!m.passive&&!v.caus)list.push({key:'no-object',label:'目的語を外す',apply:()=>{m.obj=null;m.useObj=false;m.iobj=null;m.oadj=null}});
   for(const [key,id,label] of [['obj','oadj','目的語'],['subj','sadj','主役']]){
     const ref=m[key],n=ref&&N(ref);
     if(!n||n.pron||n.poss||n.np||n.bpart||wh===key)continue;
     items(id,label+'に形容詞',sbBare(ref),()=>{
       const top=sbAdjFor(sbBare(ref));
       return LEX.states.filter(a=>!a.noun&&!a.loc&&!a.hidden&&!a.typed&&/^[a-z]+$/i.test(a.en))
       .sort((a,b)=>Number(top.includes(b.en))-Number(top.includes(a.en))).map(a=>[a.en,a.ja,a.id]);
     },value=>{m[id]=value});
   }
   nav('lead','文のはじめ','前置き',()=>select('L','list'));
   for(const [key,title] of [['place','場所'],['time','時間'],['manner','副詞'],['lead','前置き']])
     if(m[key])list.push({key:'clear-'+key,label:title+'を外す',apply:()=>{m[key]=null}});

 }
 return list;
}
