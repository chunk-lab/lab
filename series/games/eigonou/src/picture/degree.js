import {illustrateChoice} from './miniature.js';
import './degree.css';
import {LEX,MN,N,ST,SCOPE,SUBJ_PRON,genClause,mthanSpecial,nounObj} from '../engine.js';
import {cmpPool} from '../play.js';

// Only offer inflections the engine can actually produce. Some dictionary
// states are jobs, locations or whole phrases such as "in a hurry".
function comparable(m,adv){
 if(adv){
   const a=m.manner&&MN(m.manner);
   return a&&m.q?.wh!=='manner'&&(
     ['fast','well','hard','a_lot'].includes(a.id)||
     (/^[a-z]+ly$/.test(a.en)&&!['early','badly','finally'].includes(a.en)));
 }
 const s=m.pred?.k==='s'&&ST(m.pred.id);
 return s&&!s.noun&&!s.loc&&!s.nocmp&&m.q?.wh!=='state'&&
   /^[a-z]+(-[a-z]+)?$/i.test(s.en)&&!/^(okay|alright|same|wrong|right|closed|open|alone|super|ill|upset|human)$/i.test(s.en)&&
   (s.more||s.comp&&s.sup||/^(cold|quiet|kind|strong|tall|cool)$/.test(s.en));
}
const needsTarget=d=>d==='more'||d==='as';
const subject=m=>m.passive?m.obj:m.subj;

// Replacing an adjective, manner or subject may remove its comparison
// target during normalize(). Never strand an unfinished "than" clause.
export function cleanDegree(m,role){
 const badTarget=id=>!id||id===subject(m);
 const changed=!role||role==='C'||role==='V';
 const invalid=changed&&(m.degree==='very'?(!m.pred?.id||m.pred.k!=='s'||ST(m.pred.id)?.noun):!comparable(m,false));
 if(m.degree&&(invalid||needsTarget(m.degree)&&badTarget(m.than)))m.degree=m.than=null;
 const requires=needsTarget(m.mdeg)&&!(m.mdeg==='more'&&m.mfree);
 if(m.mdeg&&((!role||role==='M')&&!comparable(m,true)||requires&&badTarget(m.mthan))){
   m.mdeg=m.mthan=null;
 }
 if(m.degree!=='most'&&m.mdeg!=='most')m.scope=null;
}

// The native comparison pool handles people and animals. A t: reference
// is a thing even when the lexicon entry does not have a .thing flag.
function targets(m,adv,form,thing){
 const ref=subject(m),rows=[],seen=new Set([nounObj(ref).toLowerCase()]);
 function add(id,en,ja){
   if(!en||id===m.subj||seen.has(en.toLowerCase()))return;
   seen.add(en.toLowerCase());rows.push({id,en,ja});
 }
 if(adv&&form==='as'){
   if(SUBJ_PRON[ref]&&!m.passive)add('x:can',mthanSpecial({...m,mthan:'x:can'}),'できるだけ');
   add('x:possible','possible','できるだけ');
 }
 if(thing){
   for(const id of ['that_one','this_one','that','this','those','these','anything_else','everything_else']){
     const p=N('p:'+id);if(p)add('p:'+id,p.en,p.ja);
   }
   const tags=N(ref)?.t||[];
   const first=[],rest=[];
   for(const x of LEX.things){
     if(x.hidden||x.typed||!x.en||x.en.includes('{'))continue;
     (Array.isArray(x.t)&&x.t.some(t=>tags.includes(t))?first:rest).push(x);
   }
   for(const x of first.concat(rest))add('t:'+x.id,x.obj||x.en,x.ja);
 }else{
   const pool=cmpPool({...m,subj:ref});
   for(const p of pool)if(SUBJ_PRON['p:'+p.id])add('p:'+p.id,p.obj||p.en,p.ja);
   for(const p of pool)if(!p.hidden&&(!p.typed||/^(anyone|everyone)_else$/.test(p.id)))add('p:'+p.id,p.obj||p.en,p.ja);
 }
 return rows;
}

function show(box,edit,m,adv,direct){
 const key=adv?'mdeg':'degree',who=adv?'mthan':'than',ref=subject(m);
 const thing=ref?.startsWith('t:')||N(ref)?.thing;
 const pane=document.createElement('div');
 pane.className='pic-degrees';box.append(pane);
 // Stage both choices locally. Going back or undoing should never leave
 // "as tall as" without its complement in the saved English sentence.
 function set(form,id=null){
   edit(()=>{
     m[key]=form;m[who]=needsTarget(form)?id:null;
     if(form==='most')m.scope=id;
     if(adv){m.mfree=false;m.mtxt=m.mintens=null}else m.intens=null;
     if(m.degree!=='most'&&m.mdeg!=='most')m.scope=null;
     m.tAux=null;
   });
 }
 function button(en,ja,action,active=false){
   const b=document.createElement('button');
   b.type='button';b.setAttribute('aria-pressed',String(active));b.onclick=action;
   const word=document.createElement('b'),note=document.createElement('small');
   word.textContent=en;note.textContent=ja;b.append(word,note);pane.append(b);
   return b;
 }
 function details(form,title){
   pane.replaceChildren();
   button('‹ '+title,form==='most'?'どの中で？':thing?'何とくらべる？':'だれとくらべる？',forms).className='degree-title';
   if(form==='most'){
     button('—','範囲をつけない',()=>set(form),m[key]===form&&!m.scope);
     for(const [id,x] of Object.entries(SCOPE)){
       if(thing&&['family','class','three'].includes(id))continue;
       button(x.en,x.ja,()=>set(form,id),m[key]===form&&m.scope===id);
     }
   }else{
     const pool=targets(m,adv,form,thing);
     const search=document.createElement('input');
     search.type='search';search.placeholder='相手を英語・日本語で探す';
     search.setAttribute('aria-label',search.placeholder);
     pane.append(search);
     function draw(){
       while(pane.lastChild!==search)pane.lastChild.remove();
       const term=search.value.trim().toLowerCase();
       const hits=term?pool.filter(x=>x.en.toLowerCase().includes(term)||x.ja?.includes(term)):pool;
       function batch(start){
         const end=start+16;
         for(const x of hits.slice(start,end))illustrateChoice(button(x.en,x.ja,()=>set(form,x.id),m[key]===form&&m[who]===x.id),x.en);
         if(end<hits.length){
           const next=button('次の候補','もっと見る',()=>{next.remove();batch(end)});
         }
       }
       if(hits.length)batch(0);
       else button('該当なし','検索をクリア',()=>{search.value='';draw()});
     }
     search.oninput=draw;draw();
   }
   box.scrollTop=0;
 }
 function forms(){
   pane.replaceChildren();
   for(const [form,ja] of [[null,'原級'],['more','比較級'],['most','最上級'],['as','同じくらい'],['very','とても']]){
     if(adv&&form==='very'||!adv&&form==='as'&&(m.sobj||m.subs?.comp))continue;
     const copy={...m,[key]:form,[who]:null,intens:null,mtxt:null};
     const en=genClause(copy).find(p=>p.key===(adv?'m.manner':'m.state'))?.en;
     if(!en)continue;
     const title=en+(form==='more'?' than …':form==='as'?' …':'');
     if(direct===form&&form){direct=null;details(form,title);return}
     button(title,ja,()=>form&&form!=='very'?details(form,title):set(form),(m[key]||null)===form);
   }
 }
 forms();
}

export function degreeActions(m){
 if(m.type!=='normal'||!m.pred)return [];
 const kinds=[false,true].filter(adv=>comparable(m,adv));
 return kinds.map(adv=>({
   key:adv?'mdeg':'degree',
   label:(kinds.length>1?(adv?'副詞の':'形容詞の'):'')+'比較級・最上級',
   example:adv?MN(m.manner).en:ST(m.pred.id).en,
   formTitle:form=>{
     const part=genClause({...m,[adv?'mdeg':'degree']:form,[adv?'mthan':'than']:null,intens:null,mintens:null,mtxt:null})
       .find(p=>p.key===(adv?'m.manner':'m.state'));
     return part?.en?.replace(/^the /,'')||'';
   },
   open:(box,edit,form)=>show(box,edit,m,adv,form)
 }));
}
