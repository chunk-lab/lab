import {claimGesture} from './stroke.js';
import {TO,ING,verbLinks,preferred,evaluation,judgement,actorPrep,permitsActor,nounLemma,actionNoun,nounLinks} from '../patterns.js';
import {prepOrder,corpusPreps} from './predict.js';
import {relation} from './concept.js';
import {APP} from '../play.js';
import {applyPlace} from './choices.js';
// Extend the current sentence. No edited English strings or preview-only
// state: every committed selection travels with the native clause.
import './adjuncts.css';
import {rig} from './rig.js';
import {attrJa,withAdjEn,INTENS,LEX,MN,N,ST,V,clauseComplete,genClause,isPerson,jaClause,jconj,nounObj,pp,predHead,predV} from '../engine.js';
import {SPREP} from '../idioms.js';
import {LOCN} from '../loc.js';
import {SB,SL_NPOST} from '../slot.js';
import {clauseMenu,compose} from './clauses.js';

// The first suggestions are examples, not a whitelist. Keep to + verb and
// -ing on their own paths; a selected preposition takes a noun or gerund.
const task=['read','use','play','write','x_learn','eat','drink','make','open','watch','study','work'];
const seeing=['see','meet','help','go','play','eat','read','watch','study','work','talk','walk'];
const living=['x_live','work','play','study','read','walk','run','swim','eat','watch','dance','sleep'];
export const relations={
 in:'の中で',on:'の上で',at:'で',to:'へ',from:'から',for:'のために',with:'と一緒に',about:'について',of:'の',by:'のそばで',
 into:'の中へ',over:'を越えて',through:'を通って',across:'を横切って',under:'の下で',near:'の近くで',beside:'の隣で',
 toward:'の方へ',along:'に沿って',behind:'の後ろで','in front of':'の前で','next to':'の隣で','out of':'の中から',
 around:'の周りで',inside:'の中で',outside:'の外で',above:'の上方で',below:'より下で',onto:'の上へ',off:'から離れて',
 between:'の間で',among:'の中で',past:'を過ぎて',against:'に向かって',up:'を上って',down:'を下って',
 beyond:'の向こうで',underneath:'の真下で',beneath:'の下で',round:'の周りで',towards:'の方へ',upon:'の上で',
 without:'なしで',after:'の後に',before:'の前に',during:'の間に',since:'以来',until:'まで',throughout:'を通して',
 as:'として',like:'のように',unlike:'と違って',via:'経由で',except:'以外に',despite:'にもかかわらず',
 opposite:'の向かいで',plus:'を加えて',minus:'を引いて','on top of':'の上で',within:'の中で',till:'まで',
 'because of':'のために','instead of':'の代わりに','in spite of':'にもかかわらず','according to':'によると',
 'across from':'の向かいで','far from':'から遠くで','close to':'の近くで','along with':'と一緒に',
};
const spatial=/^(in|on|at|to|from|by|into|over|through|across|under|near|beside|towards?|along|behind|in front of|next to|out of|around|inside|outside|above|below|onto|off|between|among|past|against|up|down|opposite|on top of|within|beyond|underneath|beneath|round|upon|across from|far from|close to)$/;
const gerund=/^(about|of|at|in|on|for|by|into|to|after|before|without|instead of|despite|in spite of|from|against|through)$/;
const rank=(rows,top)=>{
 const n=x=>{const i=top.indexOf(x[0].toLowerCase());return i<0?top.length:i};
 return rows.sort((a,b)=>n(a)-n(b));
};
const objects={
 opposite:['the town library','the station','the park','the school'],plus:['tax','one','two'],minus:['tax','one','two'],
 with:['you','him','her','my friends','my family','the result','a pen'],about:['it','the news','the result','the game','school','you'],
 for:['you','him','her','my friends','the game','my family'],of:['it','you','him','her','the world'],
 at:['school','home','the station','the park','the door','me'],in:['the park','the room','the box','the kitchen','tokyo','japan'],
 on:['the table','the desk','the floor','the wall','the bus'],by:['bus','train','car','the river','me','him','her'],
 to:['school','the park','the station','you','him','her'],from:['japan','tokyo','school','the station','you'],
 into:['the box','the room','the goal'],through:['the tunnel','the gate','the park'],across:['the street','the field','the room'],
};
function targets(p,head,adj){
 const list=[],seen=new Set();
 function add(en,ja,ref,place){
   if(!en||/[{}]/.test(en)||seen.has(en.toLowerCase()))return;
   seen.add(en.toLowerCase());list.push([en,ja,{en,ja,ref,place}]);
 }
 if(head)for(const [en,ja] of SL_NPOST)if(en.startsWith(p+' '))add(en.slice(p.length+1),ja,null,{nounPost:true});
 // Prefer native place IDs to retain the app's position dial and animation.
 if(spatial.test(p)){
   for(const x of LEX.places){
     if(x.hidden)continue;
     for(const en of [x.en,x.to])if(en?.startsWith(p+' '))add(en.slice(p.length+1),x.jn||x.ja,null,x);
   }
   for(const x of LOCN)add(x.en,x.ja);
 }
 for(const [en,ja] of [['the news','その知らせ'],['the result','その結果'],['the game','その試合'],['school','学校'],['home','家'],['Japan','日本'],['Tokyo','東京'],['the park','公園'],['the station','駅'],['the field','グラウンド'],['the goal','ゴール'],['the tunnel','トンネル'],['the box','箱'],['the gate','門'],['the room','部屋'],['the street','通り'],['the world','世界']])add(en,ja);
 if(p==='opposite')add('the town library','町の図書館');
 if(p==='plus'||p==='minus')for(const [en,ja] of [['tax','税金'],['one','1'],['two','2']])add(en,ja);
 if(p==='by')for(const [en,ja] of [['bus','バス'],['train','電車'],['car','車'],['bike','自転車']])add(en,ja);
 for(const pool of [LEX.people,LEX.things])for(const x of pool){
   if(x.hidden||x.typed||x.refl||x.bpart)continue;
   const ref=(pool===LEX.people?'p:':'t:')+x.id;
   add(nounObj(ref),x.ja,ref);
 }
 const best=adj&&SPREP[adj.id]?.p===p?{good:['english','soccer','tennis'],bad:['english','soccer'],interested:['music','science'],afraid:['dogs','a dog','the dark']}[adj.en]:null;
 return rank(list,[...(best||[]),...(objects[p]||(spatial.test(p)?['the box','the table','the room','the park','me']:['you','it','me','him','her','the game']))]);
}
function post(m,h,value){
 m[h.key]=value&&{...value,head:h.ref};
 const np=m===APP.S.main&&SB.np[h.role];
 if(np)np.post=m[h.key];
}
const times={
 point:[['noon','正午'],['midnight','真夜中'],['seven','7時'],['night','夜'],['lunchtime','昼食の時間']],
 day:[['Monday','月曜日'],['Friday','金曜日'],['Sunday','日曜日'],['my birthday','わたしの誕生日'],['the weekend','週末']],
 period:[['the morning','朝'],['the afternoon','午後'],['the evening','夕方'],['summer','夏'],['winter','冬'],['April','4月']],
 span:[['an hour','1時間'],['a week','1週間'],['a month','1か月'],['two years','2年'],['a long time','長い間']],
 event:[['lunch','昼食'],['school','学校'],['class','授業'],['work','仕事'],['the game','試合'],['the night','夜']],
};
const temporal={
 at:['point','に'],on:['day','に'],in:['period','に'],from:['point','から'],to:['point','まで'],for:['span',''],by:['point','までに'],within:['span','以内に'],
 before:['event','の前に'],after:['event','の後に'],during:['event','の間に'],throughout:['event','を通して'],between:['point','の間に'],
 since:['day','から'],until:['point','まで'],till:['point','まで'],over:['span','にわたって'],around:['point','ごろ'],about:['point','ごろ'],past:['point','を過ぎて'],
};
function timeRows(p){
 const [group,end]=temporal[p]||[];
 return (times[group]||[]).map(([en,ja])=>[en,ja,{en,ja,end}]);
}
function relationArt(g,p,u){
 const face=(x,id)=>{
   g.save();g.translate(x,7);rig.icon(g,50,50,id);g.restore();
 };
 if(p==='with'||p==='without'){
   const gap=p==='with'?u:1-u;
   g.strokeStyle=p==='with'?'#1e8568':'#a24a31';g.lineWidth=3;
   if(p==='with'){
     g.beginPath();g.ellipse(56,32,53,29,0,0,Math.PI*2);g.stroke();
   }else{
     g.beginPath();g.moveTo(61,7);g.lineTo(51,57);g.stroke();
   }
   face(8*gap,'i');face(62-8*gap,'you');
 }else if(p==='for'){
   face(61,'you');g.translate(19+28*u,40);rig.symbol(g,'flower',34);
 }else{
   g.translate(56,32);g.lineWidth=3;
   g.strokeStyle='#087f72';g.beginPath();g.ellipse(0,0,49,24,0,0,Math.PI*2);g.stroke();
   rig.symbol(g,'book',42);g.fillStyle='#d8591b';
   g.beginPath();g.arc(49*Math.cos(u*6.28),24*Math.sin(u*6.28),6,0,Math.PI*2);g.fill();
 }
}
const socialPrep=p=>/^(with|for|about|without)$/.test(p);
function paintRelation(g,p,u){
 g.save();
 if(socialPrep(p))relationArt(g,p,u);
 else relation(g,p,56,32,112,u);
 g.restore();
}
export function relationPreview(button,p){
 if(!Object.hasOwn(relations,p))return false;
 const preview=document.createElement('canvas');
 preview.width=112;preview.height=64;preview.setAttribute('aria-hidden','true');
 paintRelation(preview.getContext('2d'),p,p==='over'?.53:.95);
 button.classList.add('mini-pick','mini-relation');button.append(preview);
 return true;
}
function prepPad(box,p,go){
 const nav=document.createElement('div'),choices={};
 nav.className='prep-pad';
 const items={6:'← 時点',0:'↑ 特徴',1:'↗ 人',4:'↓ ing',8:p,2:'→ 物・基準',3:'↘ 内容'};
 for(const d of [6,0,1,4,8,2,3]){
   if(d===3&&!go[d])continue;
   const b=choices[d]=document.createElement('button');
   b.type='button';b.textContent=items[d];b.dataset.prepDir=d;
   b.disabled=!go[d];b.onclick=go[d];nav.append(b);
 }
 box.querySelector('.degree-title').after(nav);
 const hub=choices[8];
 hub.setAttribute('aria-label',p+' の後ろの言葉をすべて表示');
 if(Object.hasOwn(relations,p)){
   const c=document.createElement('canvas');
   c.width=112;c.height=64;
   if(!go[6]&&!go[4]){
     c.className='prep-art';nav.append(c);
   }else hub.prepend(c);
   const g=c.getContext('2d'),start=performance.now();
   function draw(t){
     if(document.hidden)return;
     const u=!c.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(t-start)/650);
     g.clearRect(0,0,112,64);
     paintRelation(g,p,u);
     if(u<1&&c.isConnected)requestAnimationFrame(draw);
   }
   draw(start);
 }
 // A touch within this small pad can flick in any labelled direction.
 // Leave the list itself scrollable. Pointer cancellation commits nothing.
 let tracking=null,lit=null;
 function aim(ev){
   if(tracking?.id!==ev.pointerId)return;
   const dx=ev.clientX-tracking.x,dy=ev.clientY-tracking.y;
   const dir=Math.hypot(dx,dy)<20?tracking.tap:(Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8;
   lit?.classList.remove('aim');lit=go[dir]?choices[dir]:null;lit?.classList.add('aim');
 }
 nav.onpointerdown=ev=>{
   const b=ev.target.closest('button');
   if(!b||!ev.isPrimary||ev.button!==0)return;
   ev.preventDefault();ev.stopPropagation();
   claimGesture(ev);
   tracking={id:ev.pointerId,x:ev.clientX,y:ev.clientY,tap:b.dataset.prepDir};
   nav.setPointerCapture(ev.pointerId);aim(ev);
 };
 nav.onpointermove=aim;
 nav.onpointerup=ev=>{
   if(tracking?.id!==ev.pointerId)return;
   aim(ev);tracking=null;lit?.classList.remove('aim');lit?.click();
 };
 nav.onpointercancel=()=>{tracking=null;lit?.classList.remove('aim')};
}

function phrase(m,head,adj,box,edit,initial,scope){
 // The learner explicitly chose a location. Even a preposition shared by
 // an adjective ('good at') must leave its complement and any subclause intact.
 const location=scope==='place';
 if(location)adj=null;
 const accepts=p=>Object.prototype.hasOwnProperty.call(relations,p)&&(!location||spatial.test(p));
 const preferredPrep=SPREP[adj?.id]?.p;
 const actor=adj&&actorPrep(m,adj.en);
 const best=adj?[actor,preferredPrep,...(preferred[adj.en]||'').split(' ')]:head?
   [...(nounLinks[nounLemma(head.en)]||[]),...corpusPreps('n',nounLemma(head.en)),'of','with','in','on','at','from','for','by']:
   [...(verbLinks[predV(m)?.en]||[]),...corpusPreps('v',predV(m)?.en)];
 const step=clauseMenu(box),prefix=head?.en||adj?.en||'';
 function start(){
   const rows=rank(Object.entries(relations).filter(([p])=>accepts(p)).map(([p,ja])=>[p,'〜'+ja,p]),best);
   step('prep',prefix||(location?'場所・方向':'前置詞'),location?'どこで・どこへ？':'どうつなぐ？',rows,p=>target(p),null,false,relationPreview);
 }
 function target(p,one){
   const forAction=adj&&permitsActor(m,adj.en,p);
   const rows=targets(p,head,adj),when=location?[]:timeRows(p);
   const acceptsIng=!location&&!one&&gerund.test(p);
   const title=(prefix+' '+p+(one?' '+one.en+' and':'')).trim();
   const person=x=>isPerson(x.ref);
   const nouns=rows.filter(([,,x])=>!person(x)&&!N(x.ref)?.pron&&!x.place?.nounPost);
   const people=rows.filter(([,,x])=>person(x));
   const back=one?()=>target(p):start;
   const chooseRows=(subset,note)=>{
     step('O',title,note,subset,choose,()=>target(p,one),true);
   };
   function describe(){
     const attrs=LEX.states.filter(a=>!a.noun&&!a.loc&&!a.hidden&&!a.typed&&/^[a-z]+$/.test(a.en)).map(a=>[a.en,a.ja,a]);
     rank(attrs,['big','small','new','old','red','blue','hot','cold','good','long','quiet','beautiful','young','happy']);
     step('C',title,'どんな？',attrs,a=>{
       step('O',title+' '+a.en,'なに？',nouns.concat(people.filter(([,,x])=>!N(x.ref)?.pron)).map(([en,ja,x])=>{
         const desc={en:withAdjEn(en,a.en),ja:attrJa(a)+ja};
         return [desc.en,desc.ja,desc];
       }),choose,describe);
     },()=>target(p,one));
   }
   function content(){
     const rows=[['what we expected','予想したこと'],['what I saw','見たもの'],['what you said','あなたが言ったこと'],['how fast the children learn','子供たちが学ぶ速さ']].map(([en,ja])=>[en,ja,{en,ja}]);
     chooseRows(rows,'どんな内容？');
   }
   function choose(x){
     if(x==='ing'){
       box.replaceChildren();
       compose(box,edit,m,{kind:'comp',form:'ing',title,top:living,
         previous:()=>{box.replaceChildren();phrase(m,head,adj,box,edit,p)},
         commit:c=>{
           const en=genClause(c,{kind:'comp',key:'comp',head:m.subj}).map(t=>t.en).join(' ');
           const ja=jaClause(c,{kind:'comp'}).replace(/[。？]$/,'');
           set(p,{en,ja,action:true,verb:predV(c)?.en});
         }});
     }else if(p==='between'&&!one&&!x.en.includes(' and '))target(p,x);
     else edit(()=>set(p,one?{en:one.en+' and '+x.en,ja:one.ja+'と'+x.ja,end:one.end}:x));
   }
   if(forAction||!head&&!adj&&p==='at'&&!predV(m)?.motion&&verbLinks[predV(m)?.en]?.includes(p))rows.sort((a,b)=>Number(person(b[2]))-Number(person(a[2])));
   if(acceptsIng&&(!adj||p!=='to'||/^(used|accustomed|opposed)$/.test(adj.en))){
     const first=!forAction&&(adj&&best.includes(p)||/^(without|instead of|by|before|after|despite|in spite of)$/.test(p));
     rows.splice(first?0:forAction?6:3,0,['…ing','動き','ing']);
   }
   if(!forAction&&!adj&&!head&&prepOrder(p)==='time'&&when.length){
     const first=rows[0]?.[2]==='ing'?1:0;rows.splice(first,0,...when.splice(0,4));
   }
   step('O',title,one?'もうひとつは？':'だれ・なに？',rows.concat(when),choose,back,true);
   prepPad(box,p,{
     8:()=>target(p,one),0:describe,1:()=>chooseRows(people,'だれ？'),2:()=>chooseRows(nouns,'なにを基準に？'),
     6:when.length?()=>chooseRows(when,'いつ？'):null,
     4:acceptsIng?()=>choose('ing'):null,
     3:!location&&!one&&/^(at|from|about|of)$/.test(p)?content:null,
   });
 }
 function set(p,x){
   const en=p+' '+x.en;
   let ja=x.ja+relations[p];
   if(x.action)ja=x.ja+({by:'ことで',before:'前に',after:'後に',without:'ことなく','instead of':'代わりに',for:'ために',about:'ことについて',of:'ことが',at:'のが',in:'ことに'}[p]||'こと'+relations[p]);
   const timed=x.end!=null;
   if(timed)ja=x.ja+x.end;
   if(head){
     const end={plus:'を足した',minus:'を引いた',of:'の',to:'への',from:'からの',for:'のための',with:'を持った',about:'についての',by:'による',without:'のない'}[p];
     if(timed)ja=ja.replace(/に$/,'')+'の';
     else if(x.place?.nounPost)ja=x.ja;
     else if(!x.action)ja=x.ja+(end||relations[p].replace(/で$/,'')+'の');
     post(m,head,{en,ja});return;
   }
   if(adj&&permitsActor(m,adj.en,p)&&!timed&&isPerson(x.ref)){
     m.sobj=null;
     m.prepObj={p,en,ja:x.ja+(p==='of'?'のこと':'にとって'),ref:x.ref,role:'sobj',actor:true,adjId:adj.id};
     if(m.subs.comp?.c?.vform!=='to')delete m.subs.comp;
     return;
   }
   const match=!!adj&&!timed&&best.includes(p);
   if(match){
     if(preferredPrep===p&&x.ref){m.sobj=x.ref;delete m.prepObj;delete m.subs.comp;return}
     m.sobj=null;delete m.subs.comp;
     if(!x.action){
       const happy=adj.en==='happy'&&{for:'のことが',with:isPerson(x.ref)?'と一緒で':'に満足して',about:'のことが'}[p];
       ja=x.ja+(happy||(preferredPrep===p&&SPREP[adj.id].jp)||{with:'と',of:'のことが',about:'のことが',by:'に',at:'に'}[p]||relations[p]);
     }
   }
   const directed=!location&&!match&&isPerson(x.ref)&&/^(at|to|toward|towards)$/.test(p);
   if(directed)ja=x.ja+(/^(at|towards?)$/.test(p)?'に向かって':'に');
   const role=directed?'manner':location?'place':timed?'time':match?'sobj':spatial.test(p)&&!x.action?'place':p==='with'?'with':'manner';
   if(role==='time'){m.time=null;if(m.phrases)delete m.phrases.time}
   if(role==='place'){
     const v=predV(m),pl=x.place;
     if(pl&&(v?.motion?pl.to:pl.en)===en){
       applyPlace(m,{data:[en,ja,pl.id]});return;
     }
     applyPlace(m,null);
     if(!location&&p==='by'&&/^(bus|train|car|bike)$/.test(x.en))ja=x.ja+'で';
   }
   if(role==='with'){
     if(m.phrases)delete m.phrases.with;
     if(x.ref&&isPerson(x.ref)&&x.ref!==m.subj){m.with=x.ref;return}
     m.with=null;
   }
   const pp={p,en,ja,ref:x.ref,role};
   if(directed)pp.directed=true;
   if(x.verb)pp.actionVerb=x.verb;
   if(match)m.prepObj={...pp,adjId:adj.id};
   else (m.phrases||={})[role]=pp;
 }
 if(initial&&accepts(initial))target(initial);else start();
}

function heads(m,s){
 const result=[];
 if(s?.noun&&m.q?.wh!=='state')result.push({key:'cpm',role:'C',ref:s.id,en:s.en,actor:()=>predHead(m)});
 for(const [role,key,field] of [['O','opm','obj'],['S','spm','subj']]){
   const ref=m[field],n=N(ref);
   if(!n||n.pron&&!/^(something|nothing|anything|someone|somebody|anyone|anybody)$/.test(n.en)||n.refl||m.q?.wh===field)continue;
   if(role==='O'&&m.subs.caus)continue;
   result.push({key,role,ref,en:n.en,actor:()=>ref});
 }
 return result;
}
function nominal(m,h,form,box,edit){
 if(form==='prep'){phrase(m,h,null,box,edit);return}
 if(form==='to'&&actionNoun.test(nounLemma(h.en))){
   compose(box,edit,m,{kind:'comp',form,title:h.en+' to',top:['buy','learn','study','play','read','go','see','help','meet','try','work','use'],generic:false,commit:c=>{
     const en=genClause(c,{kind:'comp',key:'comp',head:m.subj}).map(t=>t.en).join(' ');
     const ja=jaClause(c,{kind:'comp'}).replace(/[。？]$/,'');
     post(m,h,{en,ja});
   }});
   return;
 }
 if(form==='ing'){
   compose(box,edit,m,{kind:'comp',title:h.en,form,head:h.role==='S'?'subj':h.role==='O'?'obj':'pred',
     top:['run','walk','play','read','c1_sit','work','sleep','x_live','go','swim'],
     commit:c=>{
       const en=genClause(c,{kind:'comp',key:'comp',head:h.actor()}).map(t=>t.en).join(' ');
       const ja=jaClause({...c,tense:'prog'},{kind:'comp'}).replace(/[。？]$/,'');
       post(m,h,{en,ja});
     }});
   return;
 }
 // Here the head noun fills the missing object ('a book to read',
 // 'a book written by …'). Never ask for that object a second time.
 const step=clauseMenu(box),to=form==='to',rows=[],seen=new Set();
 const first=to?['read','eat','drink','do','watch','use','play','wear','buy','write','see','help','learn']:['written','made','built','taken','used','painted','given','sent','played','found','loved','drawn','cooked'];
 for(const v of LEX.verbs){
   if(v.hidden||v.caus||v.tail||v.prep||v.nopass||!['both','tr'].includes(v.fr)||seen.has(v.en))continue;
   seen.add(v.en);rows.push([to?v.en:pp(v),v.ja,v.id,v.en]);
 }
 const best=/book|letter|story|article/.test(h.en)?[to?'read':'written']:/(cake|apple|pizza|food|bread)/.test(h.en)?[to?'eat':'made']:[];
 function start(){
   step('V',h.en+(to?' to':''),to?'何をするための？':'どうされた？',rank(rows,[...best,...first]),(id,word)=>{
     const v=V(id);
     if(to){edit(()=>post(m,h,{en:'to '+word,ja:v.ja+'ための'}));return}
     const people=targets('by').filter(([, ,x])=>x.ref&&isPerson(x.ref));
     rank(people,['me','you','him','her','my father','my mother']);
     people.unshift(['このまま','動作主なし',null]);
     step('S',h.en+' '+word,'だれが？',people,x=>edit(()=>{
       const en=word+(x?' by '+x.en:'');
       const ja=x?x.ja+'が'+jconj(v.ja,v.jt).ta:jconj(v.ja,v.jt).pas.replace(/る$/,'た');
       post(m,h,{en,ja});
     }),start);
   });
 }
 start();
}
export function adjunctActions(m,kind){
 if(!kind)kind=Object.entries(APP.S.main?.subs||{}).find(([,x])=>x?.c===m)?.[0]||'main';
 if(kind==='m')kind='main';
 const list=[];
 const add=(key,label,example,open)=>list.push({key,label,example,open});
 const remove=(key,label,apply)=>list.push({key:'remove-'+key,label,apply});
 if(m.type!=='normal')return list;
 const s=m.pred?.k==='s'&&ST(m.pred.id);
 const adj=s&&!s.noun&&!s.loc&&m.q?.wh!=='state'?s:null;
 if(kind==='main'&&adj&&(!m.degree||m.degree==='very')){
   const generic=m.subj==='p:it'||/^(easy|hard|difficult|safe|dangerous|fun|simple|impossible|possible)$/.test(s.en);
   const action=(form,top,label,ex)=>add('adj-'+form,label,s.en+' '+ex,(box,edit)=>
     compose(box,edit,m,{kind:'comp',form,adj,top,generic:generic&&form==='to',title:s.en+(m.prepObj?.actor?' '+m.prepObj.en:'')+(form==='to'?' to':'')}));
   if(TO.test(s.en)||generic&&(evaluation.test(s.en)||judgement.test(s.en))||m.prepObj?.actor||m.intens==='too')action('to',m.prepObj?.p==='of'?['help','give','call','visit','tell','show','ask','wait','come','say','share','invite']:generic?task:seeing,'to ＋ 動詞',generic?'to read':'to see …');
   if(ING.test(s.en)&&!m.prepObj?.actor)action('ing',living,'動詞 ＋ ing',s.en==='busy'?'working':'living …');
 }
 const hs=heads(m,s);
 if(hs.length){
   for(const [form,label,ex] of [['to','これからすること','to read'],['ing','している','running'],['ed','された','written by …'],['prep','名詞 ＋ 前置詞','in / of / with …']]){
     add('noun-'+form,label,hs[0].en+' '+ex,(box,edit)=>{
       if(hs.length===1)nominal(m,hs[0],form,box,edit);
       else clauseMenu(box)('noun','名詞','どれを説明する？',hs.map(h=>[h.en,{S:'主役',O:'対象',C:'何・だれ'}[h.role],h]),h=>{
         box.replaceChildren();nominal(m,h,form,box,edit);
       });
     });
   }
   for(const h of hs){
     for(const p of new Set([...(nounLinks[nounLemma(h.en)]||[]),...corpusPreps('n',nounLemma(h.en))])){
       if(!Object.hasOwn(relations,p))continue;
       add('np-'+h.role+'-'+p,h.en+' '+p+' …','名詞の説明',(box,edit)=>phrase(m,h,null,box,edit,p));
       Object.assign(list.at(-1),{prep:p,nounRole:h.role,short:p+' …'});
     }
   }
   for(const h of hs)if(m[h.key])remove(h.key,h.en+' の説明を外す',()=>post(m,h,null));
 }
 if(!clauseComplete(m,kind))return list;
 const manner=MN(m.manner);
 if(manner&&m.q?.wh!=='manner'&&/^(well|fast|hard|far|early|late|[a-z]+ly)$/.test(manner.en)&&!/^(finally|suddenly|exactly)$/.test(manner.en)){
   add('adv-intens','副詞を強める','very '+manner.en,(box,edit)=>{
     const rows=['very','really','quite','too','so','pretty','rather','extremely'].map(id=>[INTENS[id][0]+' '+manner.en,INTENS[id][1]+manner.ja,id]);
     if(m.mintens)rows.unshift([manner.en,manner.ja,null]);
     clauseMenu(box)('M',manner.en,'どの程度？',rows,id=>edit(()=>{
       m.mintens=id&&{id,head:m.manner};m.mdeg=m.mthan=null;
     }));
   });
 }
 add('prep','前置詞 ＋ ことば',m.prepObj?.en||preferred[adj?.en]?.split(' ').join(' / ')||'in / at / with …',(box,edit,initial,scope)=>phrase(m,null,adj,box,edit,initial,scope));
 if(m.prepObj)remove('prep',m.prepObj.en+' を外す',()=>{delete m.prepObj});
 for(const [slot,pp] of Object.entries(m.phrases||{})){
   remove('prep-'+slot,pp.en+' を外す',()=>{delete m.phrases[slot]});
 }
 return list;
}
