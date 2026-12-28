import './phrases.css';
import {LEX,MD,MODALS,V,allowedModals,allowedTenses,isPerson,possOf,predS,predV,setModal} from '../engine.js';
import {MPAT,SPREP} from '../idioms.js';
import {mannerFits} from '../play.js';
import {reelFix,reelLabel} from '../reel.js';
import {SB,FRAME_SET,sbField,sbVerbList} from '../slot.js';

// The engine has a few lexical restrictions (for instance want to + a
// stative verb). Test just those pairs before offering the verb on a ray.
export function compatibleFrame(m,v){
 const frame=SB.pend||m.semi||m.modal;
 if(!v?.stative||!frame||!FRAME_SET.has(frame))return true;
 return (window.allowedModalsAll||allowedModals)({...m,pred:{k:'v',id:v.id}}).some(x=>x.id===frame);
}

const multi=v=>v.tail||v.prep||v.pv;
const base=v=>v.pv?.base||v.en;
const statePhrase=s=>'be '+s.en+(SPREP[s.id]?' '+SPREP[s.id].p:'');
const literal=(s,m)=>s.replace(/\{poss\}/g,possOf(m.subj));
const matchesQuestion=(m,v)=>m.q?.wh!=='state'&&(m.q?.wh!=='obj'||v.fr!=='intr');

export function phraseCue(m){
 const v=predV(m),s=predS(m);
 if(s&&SPREP[s.id])return statePhrase(s);
 if(!v)return '';
 const x=LEX.verbs.find(x=>x!==v&&multi(x)&&base(x)===base(v)&&!x.hidden&&!x.caus&&
     x.fr!=='cl'&&matchesQuestion(m,x)&&compatibleFrame(m,x));
 return x?literal(reelLabel('verb',x.id),m):'';
}

function entries(m,focus,commit,edit,select){
 const groups={now:[],be:[],verb:[],frame:[],edge:[]};
 const add=(kind,en,ja,run,hint='',now=false)=>{
   const a={en,ja,run,hint,kind};
   groups[kind].push(a);
   if(now)groups.now.push(a);
 };
 const current=predV(m),subject=m.subj;
 const root=focus|| (current?base(current):m.pred?.k==='s'?'be':'');
 const active=FRAME_SET.has(m.modal)||MPAT[m.modal]&&/ /.test(MD(m.modal)?.en);
 const completeHead=m.pred&&!SB.beDef;
 const canBe=subject&&!['obj','state','action'].includes(m.q?.wh);
 if(subject){
   // These are native slot/reel types. The same edit path handles questions,
   // agreement, contractions, and the verb form following an expression.
   const allowed=new Set(allowedModals(m).map(p=>p.id));
   const all=(window.allowedModalsAll||allowedModals)(m);
   function frame(id,expand){
     edit(()=>{
       // "I have" -> "I have to…" needs another predicate. Preserve the
       // existing one when inserting a frame into e.g. "I watch a movie".
       if(SB.beDef||expand){SB.beDef=false;m.pred=null}
       SB.pend=null;
       if(!id&&m.semi)m.semi=null;
       else{
         if(MPAT[m.modal]?.neg)m.neg=false;
         setModal(m,id);
       }
       reelFix(m);
     },completeHead&&!expand?'edit':'modal',id?MD(id).en:'');
     if(!m.pred)select('V');
   }
   if(active||m.semi)add('frame','× '+MD(m.semi||m.modal).en,'表現を外す',()=>frame(null),'',true);
   for(const id of new Set([...FRAME_SET,...MODALS.filter(p=>MPAT[p.id]&&/ /.test(p.en)&&allowed.has(p.id)).map(p=>p.id)])){
     const f=all.find(p=>p.id===id),pat=MPAT[id];
     if(!f||m.q&&pat?.noq||m.neg&&pat?.noneg||m.modal===id||m.semi===id)continue;
     const related=!!root&&f.en.startsWith(root+' ');
     const expand=current&&!multi(current)&&!m.obj&&!m.iobj&&!m.subs?.comp&&f.en.startsWith(current.en+' ');
     add('frame',f.en,f.ja,()=>frame(id,expand),'',related);
     if(f.en.startsWith('be '))groups.be.push(groups.frame.at(-1));
   }
   if(canBe){
     const s=predS(m);
     for(const state of LEX.states){
       const sp=SPREP[state.id];
       if(state.noun||state.loc||state.hidden||state.typed||!(sp||state.idiom||state.idm||state.en.includes(' ')))continue;
       const en=statePhrase(state),ja=sp?.ja||state.ja;
       const row={key:en.toLowerCase(),en,ja,raw:state,data:[en,ja,state.id,'s'],needsSobj:!!sp};
       add('be',en,ja,()=>commit(row,'V'),sp?'〜':'',s?.id===state.id&&!!sp);
     }
     const first=isPerson(subject)?['be going to','be good at','be interested in','be in a hurry']:
       ['be full of','be out of order','be on sale','be different from','be similar to','be in stock'];
     const rank=x=>first.includes(x.en)?first.indexOf(x.en):first.length;
     groups.be.sort((a,b)=>rank(a)-rank(b));
     if(root==='be'&&!s)groups.now=[];
   }
   if(m.q?.wh!=='state'){
     for(const [text,ja,id] of sbVerbList(m,'')){
       const v=V(id);
       if(!multi(v)||!matchesQuestion(m,v)||!compatibleFrame(m,v))continue;
       const en=literal(text,m);
       const row={key:en.toLowerCase(),en,ja,raw:v,data:[en,ja,id,'v']};
       add('verb',en,ja,()=>commit(row,'V'),v.fr==='tr'?'〜':'',base(v)===root&&id!==current?.id);
     }
   }
 }
 // Native introductory expressions and adverbials have their own slots.
 // In particular, "first of all" must never replace the selected verb.
 const fixed=x=>x.idiom||x.idm;
 if(completeHead){
   const times=allowedTenses({...m,time:null},{kind:'main'});
   for(const [kind,pool,tag] of [['P',LEX.places,'場所'],['T',LEX.times,'時間'],['M',LEX.manners,'様子']]){
     if(m.q?.wh===({P:'place',T:'time',M:'manner'})[kind])continue;
     for(const x of pool){
       if(!fixed(x)||x.hidden||kind==='T'&&!x.ts.some(t=>times.includes(t))||kind==='M'&&!mannerFits(m,x))continue;
       const {en,ja,id}=x;
       add('edge',en,ja,()=>commit({key:en.toLowerCase(),en,ja,raw:x,data:[en,ja,id]},kind),tag);
     }
   }
 }
 for(const [en,ja,id] of sbField('L','lead').all()){
   if(!/\s/.test(en))continue;
   add('edge',en,ja,()=>commit({key:en.toLowerCase(),en,ja,data:[en,ja,id]},'L'),'文頭');
 }
 return groups;
}

export function phrases(box,{m,commit,edit,select,guard,focus}){
 const groups=entries(m,focus,commit,edit,select);
 const append=(parent,tag,cls,text)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text!=null)node.textContent=text;
   parent.append(node);
   return node;
 };
 const wrap=append(box,'div','phrase-pick');
 const controls=append(wrap,'div','phrase-filter');
 const tabs=append(controls,'div','phrase-tabs');
 const input=append(controls,'input');
 input.type='search';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;
 input.placeholder='英語・日本語で全体を検索';input.setAttribute('aria-label','熟語・慣用句を検索');
 const hits=append(wrap,'div','phrase-hits');
 const names={now:'今の語',be:'be',verb:'句動詞',frame:'慣用句',edge:'文頭・末'};
 const all=[...new Set(Object.values(groups).flat())];
 const matches=groups.now.length?'now':groups.frame.length?'frame':groups.be.length?'be':'edge';
 let tab=(focus==='be'||SB.beDef)&&groups.be.length?'be':matches;
 const buttons=[];
 function button(host,fn,text){
   const b=append(host,'button','',text);b.type='button';
   b.onclick=guard(e=>{e.stopPropagation();fn()});
   return b;
 }
 for(const [id,name] of Object.entries(names)){
   if(!groups[id].length)continue;
   const b=button(tabs,()=>{tab=id;input.value='';draw()},name);
   buttons.push([id,b]);
 }
 function draw(){
   const q=input.value.trim().toLowerCase();
   for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(!q&&id===tab));
   const list=q?all.filter(x=>x.en.toLowerCase().includes(q)||x.ja?.includes(q)):groups[tab];
   hits.replaceChildren();
   if(!list.length){append(hits,'small','phrase-empty','今の文で使える表現がありません');return}
   let offset=0;
   function more(){
     for(const x of list.slice(offset,offset+16)){
       const b=button(hits,x.run);
       b.dataset.phrase=x.en;b.dataset.kind=x.kind;
       const en=append(b,'b','',x.en);
       if(x.hint==='〜')append(en,'span','', ' 〜');
       const ja=append(b,'small','',x.ja);
       if(x.hint&&x.hint!=='〜')append(ja,'span','', '・'+x.hint);
     }
     offset+=16;
     if(offset<list.length){
       const next=button(hits,()=>{next.remove();more()},'もっと見る');
       next.className='phrase-next';
     }
   }
   more();
   box.scrollTop=0;
 }
 input.oninput=guard(draw);
 draw();
}
