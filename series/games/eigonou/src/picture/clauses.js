import {pages,swipe,turn} from './paging.js';
import {whSlots,whInfinitive,acceptsClause,emotion,likelihood} from '../patterns.js';
import {applyPlace,options,dictionaryWord} from './choices.js';
import {illustrateChoice} from './miniature.js';
import './degree.css';
import {CONJS,LEX,REALMOD,ST,V,N,agrOf,clauseComplete,isPerson,newClause,nounObj,predHead,predV,setModal,vform} from '../engine.js';
import {vcForms} from '../vcomp.js';
import {reelCands} from '../reel.js';
import {bigAdd} from '../bigdict.js';
import {SB,sbVerbList} from '../slot.js';
import {relAble,stateFitsSubj,verbLabel} from '../play.js';
import {subjectTraits} from './traits.js';

const animate=r=>isPerson(r)||N(r)?.animal;
const pronouns='i you he she we they it'.split(' ');
const sortTop=(rows,ids)=>{
 const rank=r=>{const n=ids.indexOf(r[2]);if(n!==-1)return n;const i=ids.indexOf(r[3]);return i<0?ids.length:i};
 return rows.sort((a,b)=>rank(a)-rank(b));
};
function people(object,skip){
 const rows=[];
 for(const p of LEX.people){
   const ref='p:'+p.id;
   if(ref===skip||p.hidden||p.typed||object&&p.thing)continue;
   rows.push([object?nounObj(ref):p.en,p.ja,ref]);
 }
 if(!object)for(const t of LEX.things)if(!t.hidden&&!t.typed&&t.en&&!t.en.includes('{'))rows.push([t.en,t.ja,'t:'+t.id]);
 return sortTop(rows,pronouns.map(x=>'p:'+x));
}
function rankPlaces(rows,motion){
 const top=['here','there',motion?'home':'at home',motion?'to school':'at school',motion?'to the park':'in the park','in my room'];
 const rank=row=>{const i=top.indexOf(row[0]);return i<0?top.length:i};
 rows.sort((a,b)=>rank(a)-rank(b));
}
function simpleVerb(v){
 return LEX.verbs.find(x=>x.en===v.en&&!x.caus&&!x.prep&&!x.tail&&x.fr!=='cl');
}
// A lexical variant (e.g. caus_watch) still requires its own complement.
// Revert to the plain sense before clearing or replacing that complement.
export function cleanClause(m,role){
 if(role!=='O'||!m.subs.caus||animate(m.obj))return;
 const v=predV(m),base=v?.caus&&simpleVerb(v);
 if(base){m.pred={k:'v',id:base.id};delete m.subs.caus}
}

// Build a complete subordinate clause off-model. Cancelling the panel must
// leave the sentence, undo history, speech and native slot state untouched.
export function clauseMenu(box){
 const grid=document.createElement('div');
 grid.className='pic-degrees pic-clauses';box.append(grid);
 function btn(text,note,fn,cls){
   const b=document.createElement('button'),en=document.createElement('b'),ja=document.createElement('small');
   b.type='button';b.onclick=fn;if(cls)b.className=cls;
   en.textContent=text;ja.textContent=note;b.append(en,ja);grid.append(b);return b;
 }
 function step(role,title,prompt,rows,choose,back,allowText=false,illustrate,extra,alternate){
   grid.replaceChildren();
   const titleEl=btn((back?'‹ ':'')+title,prompt,back,'degree-title');
   if(!back){titleEl.disabled=true;titleEl.style.opacity='1'}
   const input=document.createElement('input');
   input.type='search';input.placeholder='英語・日本語で探す';input.setAttribute('aria-label',prompt);
   if(rows.length>14||extra)grid.append(input);
   function matches(q){
     const hits=!q?rows:rows.filter(([en,ja,,base])=>(en+' '+ja+' '+(base||'')).toLowerCase().includes(q));
     if(q&&alternate&&!hits.some(r=>r[0].toLowerCase()===q)){
       const other=alternate(q);
       if(other)hits.unshift(other);
     }
     if(q)hits.sort((a,b)=>Number(b[0].toLowerCase()===q)-Number(a[0].toLowerCase()===q));
     let extension;
     if(extra&&q&&!hits.some(([en,,,base])=>en.toLowerCase()===q||base===q)){
       const row=dictionaryWord(extra,q);
       if(row){
         const shown=extra==='O'?row.raw.en:q;
         extension={...row,en:shown,run:()=>{bigAdd(row.register,row.raw);choose(row.ref||row.raw.id,shown)}};
       }
     }
     return {hits,extension};
   }
   // A nested picker owns the unfinished clause, including its insertion point.
   grid.dictionary={role,title,prompt,extra,find(q){
     const {hits,extension}=matches(q);
     const result=hits.map(([en,ja,id,base])=>({en,ja,key:typeof base==='string'&&base||en.toLowerCase(),raw:id?.raw||id?.place,run:()=>choose(id,en)}));
     if(extension)result.unshift(extension);
     return result;
   }};
   function draw(){
     grid.stopPaging?.();
     const fixed=input.parentNode?input:titleEl;
     while(grid.lastChild!==fixed)grid.lastChild.remove();
     const q=input.value.trim().toLowerCase();
     const {hits,extension}=matches(q);
     if(extension)btn(extension.en,extension.ja,extension.run);
     const raw=input.value.trim();
     const free=allowText&&/^[a-zA-Z][a-zA-Z ’\x27-]{0,59}$/.test(raw)&&!hits.some(([en])=>en.toLowerCase()===q);
     if(free)btn(raw,"この英語を使う",()=>choose({en:raw,ja:raw}));
     if(hits.length&&!q){
       const ring=document.createElement('div');
       ring.className='picture-ring clause-ring';
       grid.append(ring);
       const drawArt=grid.closest('.orb-field')?.pictureArt;
       let start=0;
       function paint(delta){
         ring.replaceChildren();
         for(const [en,ja,id,base] of hits.slice(start,start+6)){
           const b=btn(en,ja,()=>choose(id,en),'ring-item');
           ring.append(b);
           b.setAttribute('aria-label',en+' '+ja);
           if(illustrate?.(b,en,id))continue;
           const raw=id?.raw||id?.place||(typeof id==='string'&&id[1]===':'?N(id):null);
           if(role==='V'&&drawArt)drawArt(b,{key:typeof base==='string'?base:en,en,ja,raw},'V');
           else if(en!=='このまま')illustrateChoice(b,en,base,raw);
         }
         for(const d of [-1,1]){
           if(d<0?!start:start+6>=hits.length)continue;
           const edge=document.createElement('span');
           edge.className=d<0?'edge left':'edge right';
           edge.textContent=d<0?'◁':'▷';edge.setAttribute('aria-hidden','true');ring.append(edge);
         }
         if(delta)turn(ring,delta);
       }
       function move(d){
         if(start+d*6<0||start+d*6>=hits.length)return;
         start+=d*6;paint(d);
       }
       paint(0);swipe(ring,move);
       ring.onkeydown=e=>{
         if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
           e.preventDefault();move(e.key==='ArrowLeft'?-1:1);ring.firstChild.focus();
         }
       };
     }
     else if(hits.length)pages(grid,hits,([en,ja,id,base])=>{
       const button=btn(en,ja,()=>choose(id,en));
       if(illustrate?.(button,en,id))return;
       const raw=id?.raw||id?.place||(typeof id==='string'&&id[1]===':'?N(id):null);
       if(en!=='このまま')illustrateChoice(button,en,base,raw);
     },16);
     else if(free)return;
     else if(q)btn('該当なし','検索をクリア',()=>{input.value='';draw()});
     else btn('ほかの動き','動詞を選び直す',back);
   }
   input.oninput=draw;draw();box.scrollTop=0;
   grid.dispatchEvent(new CustomEvent('rolechange',{bubbles:true}));
 }
 return step;
}
export function compose(box,edit,m,{kind,form,main,state,head,adj,whWord,commit,title,top,previous,generic}){
 const v=predV(m),vc=kind==='comp'&&form,want=vc&&v?.id==='want_o'&&!commit,caus=kind==='caus';
 const c=newClause(),sub={c},step=clauseMenu(box);
 if(adj)sub.adjId=adj.id;
 if(vc){c.vform=form;if(main)sub.governor=main.id}
 if(whWord){c.whTo=1;c.q={w:whWord,wh:whSlots[whWord]};sub.governor=main.id}
 if(head){sub.head=head;sub.gap='s'}
 let actor=caus||main?.dt?m.obj||m.iobj:null;
 const inherited=()=>actor||(head==='pred'?predHead(m):m[head])||(m.passive?m.obj:m.subj)||'p:i';
 function finish(){
   edit(()=>{
     if(commit){commit(c);return}
     if(adj){m.sobj=null;if(m.prepObj?.role==='sobj'&&!(form==='to'&&m.prepObj.actor))delete m.prepObj}
     if(want){
       setModal(m,'want');
       Object.assign(m,{pred:c.pred,obj:c.obj,useObj:c.useObj,iobj:null,oadj:null,poss:null,freeObj:false});
       if(c.place)applyPlace(m,{data:[null,null,c.place]});
       else if(c.phrases?.place){
         applyPlace(m,null);(m.phrases||={}).place=c.phrases.place;
       }
       delete m.subs.comp;delete m.subs.caus;
       SB.np.O=null;
       return;
     }
     if(kind==='comp'&&main&&!form&&main.fr!=='cl')sub.reporting=main.id;
     if(caus||kind==='comp'&&main){
       m.pred={k:'v',id:main.id};
       m.obj=caus?actor:null;m.iobj=main.dt?actor:null;
       m.useObj=true;
       if(!caus){SB.np.O=null;m.oadj=m.poss=null}
       delete m.subs.comp;delete m.subs.caus;
     }
     m.subs[kind]=sub;
   });
 }
 function verbs(title,back){
   c.pred=null;c.obj=null;c.place=null;c.useObj=false;delete c.phrases;
   // The reader in 'It is easy to read a book' is a generic person.
   const subj=generic?(m.prepObj?.actor?m.prepObj.ref:'p:i'):c.subj||inherited(),ctx={...c,subj},agr=agrOf(subj);
   const finite=kind==='conj'||kind==='rel'||kind==='comp'&&!vc;

   const list=[];
   if(finite&&kind==='comp'&&main?.id!=='wish'&&m.tense.startsWith('past'))c.tense='past';
   const shape=finite?c.tense:form==='ing'?'ing':'base';
   for(const [word,ja,id] of sbVerbList(ctx,'')){
     const x=V(id);
     if((caus||kind==='purpose')&&x.stative||want&&x.stative&&['like','love','know','see','hope'].includes(id))continue;
     if(c.whTo&&c.q.wh==='obj'&&!['tr','both'].includes(x.fr))continue;
     const inflected=vform(x,shape,agr);
     list.push([inflected+word.slice(x.en.length),ja,id,word]);
   }
   sortTop(list,top||['run','play','go','walk','swim','eat','read','study','sleep','jump','kick','watch','smile','dance']);
   if((!caus||main.caus==='to')&&!c.whTo)list.splice(top?top.length:0,0,[vform('be',shape,agr),'状態・ようす','be','be']);
   // Accept a different tense by its actual spelling in the existing
   // search field. It belongs to this clause only, never to the main verb.
   const other=shape==='past'?'pres':'past';
   function alternate(q){
     for(const [,ja,id,word] of list){
       const lemma=id==='be'?'be':V(id);
       const en=vform(lemma,other,agr)+word.slice(id==='be'?2:lemma.en.length);
       if(en===q)return [en,ja,{id,tense:other},word];
     }
   }
   step('V',title,'どうする？',list,(id,en)=>{
     if(typeof id==='object'){c.tense=id.tense;id=id.id}
     else if(finite)c.tense=shape;
     const prefix=title+' '+en;
     if(id==='be'){states(prefix,()=>verbs(title,back));return}
     const x=V(id);
     c.pred={k:'v',id};c.useObj=x.fr==='tr';
     if(c.whTo&&c.q.wh==='obj'){c.useObj=true;finish();return}
     if(x.fr==='tr'||x.fr==='both'){
       const rows=reelCands('obj',{...c,subj}).filter(r=>N(r)&&r!==subj).map(r=>[nounObj(r),N(r).ja,r]);
       if(['see','meet','help','visit','call'].includes(id))sortTop(rows,['p:you','p:i','p:he','p:she','p:we','p:they']);
       if(!generic){
         const seen=new Set(rows.map(([w])=>w));
         for(const key of pronouns){
           const r='p:'+key,word=nounObj(r);
           if(r!==subj&&!seen.has(word)&&(!x.t||x.t.includes('any')||key==='it'&&!x.t.includes('person')||key!=='it'&&x.t.includes('person')))rows.push([word,N(r).ja,r]);
         }
       }
       if(commit&&form==='to')sortTop(rows,['p:it']);
       if(id==='play')sortTop(rows,['t:soccer','t:baseball','t:tennis','t:piano']);
       if(generic&&!m.prepObj?.actor&&!x.prep&&!x.tail&&/^(easy|hard|difficult|simple|safe|dangerous|impossible|tough)$/.test(adj?.en))rows.unshift(['このまま','主役が対象',null]);
       else if(x.fr==='both')rows.unshift(['このまま','目的語なし',null]);
       step('O',prefix,'だれ・なにを？',rows,r=>{c.obj=r;c.useObj=!!r;if(!r&&generic&&!x.prep&&!x.tail)c.adjGap=id;finish()},()=>verbs(title,back),false,null,'O');
     }else if(c.whTo&&c.q.wh==='place')finish();
     else if(x.motion||(adj||commit)&&/^(live|stay|work|study|sit|stand|sleep|wait|play|run|walk|swim)$/.test(x.en)){
       const rows=options('P',c).rows.map(row=>[row.en,row.ja,row]);
       rankPlaces(rows,x.motion);
       rows.unshift(['このまま',x.motion?'行き先なし':'場所なし',null]);
       step('P',prefix,x.motion?'どこへ？':'どこで？',rows,row=>{applyPlace(c,row);finish()},()=>verbs(title,back));
     }else finish();
   },back,false,null,'V',finite&&kind==='comp'&&main?.id!=='wish'?alternate:null);
 }
 function states(title,back){
   const ctx={...c,subj:c.subj||inherited()};
   const traits=subjectTraits(ctx.subj);
   const rows=LEX.states.filter(s=>!s.noun&&!s.loc&&!s.hidden&&stateFitsSubj(ctx,s)).map(s=>[s.en,s.ja,s.id]);
   const order=[traits.default,...traits.keys];
   const rank=x=>order.includes(x[0])?order.indexOf(x[0]):order.length;
   rows.sort((a,b)=>rank(a)-rank(b));
   if(!caus){
     const places=LEX.places.map(p=>ST('ls_adv_'+p.id)).filter(Boolean).map(p=>[p.en,p.jn,p.id]);
     rows.splice(1,0,...places.slice(0,4));rows.push(...places.slice(4));
     for(const n of LEX.states)if(n.noun&&!n.hidden&&stateFitsSubj(ctx,n))rows.push([n.en,n.ja,n.id]);
   }
   step('C',title,caus?'どんな？':'どんな・どこに？',rows,id=>{c.pred={k:'s',id};finish()},back);
 }
 function subjects(title,back){
   const optional=kind==='comp'&&main&&!c.cif&&!back&&!adj;
   const label=()=>optional&&!c.that?title.replace(/that$/,'').trim():title;
   step('S',label(),'だれ・なにが？',people(false),(ref,en)=>{c.subj=ref;verbs((label()+' '+en).trim(),()=>subjects(title,back))},back);
   // Use the existing heading. Omitting that is optional, never a mandatory step.
   if(optional){
     const b=box.querySelector('.pic-clauses .degree-title');
     b.disabled=false;b.dataset.toggleThat='';
     b.firstChild.textContent=c.that?title:'(that)';
     b.lastChild.textContent=c.that?'省略する':'元に戻す';
     b.onclick=()=>{c.that=!c.that;subjects(title,back)};
   }
 }
 function start(){
   if(kind==='conj'){
     // Complex conjunctions requiring inversion, a paired expression or
     // a missing argument need a different clause template.
     const rows=CONJS.filter(x=>!x.conc&&!['ifx','butalso','nor','i_nomatterwhat'].includes(x.id))
       .map(x=>[x.en,x.ja,x.id]);
     sortTop(rows,['and','but','because','when','if','so','or','before','after','while']);
     step('join','＋ 文','どうつなぐ？',rows,(id,en)=>{
       sub.conj=id;sub.front=false;
       c.tense=['i_eversince','i_thelasttime','i_lasttime'].includes(id)||m.tense.startsWith('past')?'past':'pres';
       subjects(en,start);
     });
   }else if(kind==='rel'){
     const ref=head==='pred'?predHead(m):m[head];verbs(N(ref).en+(isPerson(ref)?' who':' that'));
   }else if(kind==='purpose')verbs('to');
   else if(vc)verbs(title||verbLabel(v)+(form==='to'?' to':''),previous);
   else if(caus){
     const next=(ref,back)=>{
       actor=ref;
       const title=main.en+' '+nounObj(actor)+(form==='to'?' to':'');
       if(state)states(title,back);else verbs(title,back);
     };
     if(m.obj||m.iobj)next(m.obj||m.iobj);
     else step('O',main.en,'だれを？',people(true,m.subj),ref=>next(ref,start));
   }else{
     const next=(ref,back)=>{
       actor=ref;c.cif=main?.whOnly?1:null;c.that=!c.cif;
       if(main?.id==='wish')c.tense='past';
       subjects((actor?nounObj(actor)+' ':'')+(c.cif?'if':'that'),back);
     };
     if(main?.dt&&!m.obj&&!m.iobj)step('R',main.en,'だれに？',people(true,m.subj),ref=>next(ref,start));
     else next(main?.dt?(m.obj||m.iobj):null);
   }
 }
 start();
}

export function clauseActions(m){
 const out=[];
 if(m.type!=='normal'||!m.pred?.id)return out;
 const add=(key,label,kind,settings={},example)=>out.push({key,label,example,open:(box,edit)=>compose(box,edit,m,{kind,...settings})});
 const v=predV(m),s=m.pred.k==='s'&&ST(m.pred.id);
 if(!m.passive&&!['obj','action','state'].includes(m.q?.wh)){
   if(v&&['cl','intr'].includes(v.fr)&&!v.tail&&!v.prep&&!m.obj&&!m.iobj&&!m.subs.comp&&!m.subs.caus){
     const obj=LEX.verbs.find(x=>x.en===v.en&&!x.caus&&!x.prep&&!x.tail&&['tr','both'].includes(x.fr));
     if(obj&&['tr','both'].includes(obj.fr))out.push({key:'object',label:'人・物を続ける',example:obj.ja+' …',apply(){
       m.pred={k:'v',id:obj.id};m.useObj=true;SB.np.O=null;
     }});
   }
   if(v&&!m.obj&&!m.iobj){
     if(!v.tail&&!v.prep&&!v.dt&&whInfinitive.test(v.en)){
       for(const w of Object.keys(whSlots)){
         const text=w+' to';
         add('wh-'+w,text+' …','comp',{form:'to',main:v,whWord:w,title:v.en+' '+text},text+' ＋ 動詞');
       }
     }
     const want=v.id==='want_o'&&!m.semi&&(!m.modal||REALMOD.includes(m.modal));
     for(const form of want?['to']:vcForms(v,true)){
       const to=form==='to';
       add('vc-'+form,to?'to ＋ 動詞':'動詞 ＋ ing','comp',{form,main:v},verbLabel(v)+(to?' to run':' running'));
     }
   }
   if(v&&!v.prep&&!v.tail){
     const who=m.obj||m.iobj,canUse=!who||animate(who);
     if(canUse&&!(m.obj&&m.iobj)){
       for(const id of ['caus_'+v.en,'caus_'+v.en+'b']){
         const main=V(id);if(!main?.caus)continue;
         const form=main.caus,what=who?nounObj(who):'人';
         const phrase=v.en+' '+(who?what:m.subj==='p:he'?'her':'him');
         if(main.id==='caus_make')add('caus-state',what+' ＋ 形容詞','caus',{main,state:true},phrase+' happy');
         const suffix={to:' to run',ing:' running',bare:' run'}[form];
         add('caus-'+form,what+' ＋ '+({to:'to 動詞',ing:'動詞のing形',bare:'動詞の原形'})[form],'caus',{main,form},phrase+suffix);
       }
     }
     const main=v.fr==='cl'?v:LEX.verbs.find(x=>x.fr==='cl'&&x.en===v.en)||(acceptsClause(v)?v:null);
     if(main&&(!who||main.dt&&canUse)&&!(m.obj&&m.iobj))add('clause',main.whOnly?'if ＋ 文':'that ＋ 文','comp',{main},main.whOnly?'if she is …':'that she is …');
   }
   if(s&&!s.loc&&!s.noun&&!m.prepObj?.actor&&(!m.degree||m.degree==='very')&&(s.cl||window.CLADJ?.test(s.en)||emotion.test(s.en)||likelihood.test(s.en)))add('clause','that ＋ 文','comp',{adj:s},'that she is …');
 }
 if(clauseComplete(m,'main')){
   if(v&&!v.stative&&!m.passive){
     const too=m.mintens?.id==='too'&&m.manner;
     add('purpose',too?'結果　to …':'目的　to …','purpose',{},too?'〜すぎて…できない':'〜するために');
   }
   add('conj','接続詞 ＋ 文','conj',{},'and / but / because …');
   const head=s?.noun?'pred':relAble(m.obj)&&!m.passive?'obj':relAble(m.subj)&&!m.passive?'subj':'';
   if(head){
     const link=isPerson(head==='pred'?predHead(m):m[head])?'who':'that';
     add('rel',link+' ＋ 説明','rel',{head});
   }
 }
 for(const [key,name] of [['rel','関係代名詞の文'],['purpose','目的の to …'],['conj','接続詞の文'],['caus','相手の動き・状態'],['comp','続く文']]){
   if(!m.subs[key])continue;
   const change=key==='caus'||key==='comp'&&v?.fr==='cl';
   const base=change&&v&&simpleVerb(v);
   // Think and let cannot stand with just a direct object.
   if(change&&!base)continue;
   const complement=key==='comp'&&m.subs.comp.c.vform;
   const label=m.subs[key].adjId?'形容詞の続きを外す':complement?'動詞の後を名詞に':key==='comp'&&base?'文の代わりに名詞':name+'を外す';
   out.push({key:'remove-'+key,label,apply:()=>{
     delete m.subs[key];
     if(base){
       m.pred={k:'v',id:base.id};
       if(!base.dt)m.iobj=null;
       if(base.id==='make'){m.obj=m.oadj=null;SB.np.O=null}
     }
     if(base||complement&&v)m.useObj=true;
   }});
 }
 return out;
}
