import './orbit.css';
import {rig} from './rig.js';
import {travel} from './travel.js';
import {labParts} from './meaning.js';
import {slotRole,slotKey,roleName,verb} from './choices.js';
import {SB,sbM,sbBeSet,sbNPd,DK_MB} from '../slot.js';
import {APP,passOk,openVc} from '../play.js';
import {MD,allowedModals,allowedTenses,predV,sentenceText,sentenceJa,setModal} from '../engine.js';
import {vcForms} from '../vcomp.js';
import {say,toast} from '../common.js';

const titles={S:'主役',V:'動き・状態',C:'どんな？',O:'何を？',R:'誰に？',P:'場所・経路',T:'いつ？',M:'様子',L:'はじめに',more:'つづき'};
const faces=['happy','excited','kind','relaxed','sad','tired','shy','afraid'];
const actions=['make','show','give','watch','live','hold','see','find'];
const legs=['walk','run','kick','jump','sit','stand','go','dance'];
const hands=['throw','show','give','push','drop','hold','take','catch'];
const pronouns=['you','she','he','there','here','we','plural','they'];
const recipients=['you','her','him','','','us','plural','them'];
const questions=['Who','Which','What','When','Where','How','Why','Whose'];
const whs=['subj','obj','obj','time','place','manner','why','obj'];
const tenses=['past','pres','fut','prog','pastprog','futprog','perf','pastperf','futperf','perfprog','pastperfprog','futperfprog'];
const groups={S:'blue',V:'red',C:'green',O:'green',R:'green'};
const capitalize=s=>s.replace(/^./,v=>v.toUpperCase());
function el(parent,tag,cls,text){
 const node=document.createElement(tag);node.className=cls;
 if(text!=null)node.textContent=text;
 parent.append(node);return node;
}
function at(node,x,y){
 node.style.left=x+'%';node.style.top=y+'%';return node;
}
function picture(parent,cls,w=200,h=200){
 const c=el(parent,'canvas',cls);c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c;
}
function actor(g,name,x,y,size,pose,head=false){
 g.save();g.translate(x,y);g.scale(size,size);
 if(head)rig.person(g,name,pose,'head');
 else{rig.person(g,name,pose,'back');rig.person(g,name,pose,'front')}
 g.restore();
}
function figure(parent,who,feeling='',head=false){
 const list=labParts.cast('p:'+who);
 const c=picture(parent,'orb-face',300,head?230:360),g=c.getContext('2d');
 const pose=feeling?rig.mood(feeling,1):rig.pose('idle',0);
 if(!list.length){rig.icon(g,c.width,c.height,who,true);return c}
 list.forEach((n,i)=>{
   const two=list.length>1;
   const x=two?(i?215:78):148;
   actor(g,n,x,head?178:344,head?(two?1.05:1.87):(two?.84:.99),pose,head);
 });
 return c;
}
function object(parent,key){
 const c=picture(parent,'orb-face',170,144);
 rig.icon(c.getContext('2d'),c.width,c.height,key,true);
}
function dir(dx,dy){return (Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8}
function point(b,e){const r=b.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
// Pointer capture stays on the stationary surface even when a menu opens under the thumb.
// Commit once on release. A short tap never waits for a timer or a playback.
function gesture(surface,target,guard,{start,move,end,cancel}){
 target.style.touchAction='none';
 target.addEventListener('pointerdown',guard(e=>{
   if(!e.isPrimary||e.button!==0||target.disabled)return;
   e.stopPropagation();e.preventDefault();
   const id=e.pointerId,x=e.clientX,y=e.clientY;
   surface.setPointerCapture(id);
   const abort=new AbortController(),opt={signal:abort.signal};
   const finish=(event,ok)=>{
     if(event.pointerId!==id)return;
     abort.abort();
     if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
     if(ok)end(event.clientX-x,event.clientY-y,event);else cancel?.();
   };
   surface.addEventListener('pointermove',guard(v=>{if(v.pointerId===id)move?.(v.clientX-x,v.clientY-y,v)}),opt);
   surface.addEventListener('pointerup',guard(v=>finish(v,true)),opt);
   for(const t of ['pointercancel','lostpointercapture'])surface.addEventListener(t,guard(v=>finish(v,false)),opt);
   start?.(e);
 }));
}
export function createOrbit(){
 let page='',prefix='',ask='',route='',det='the',preview='',lastWord=0;
 function reset(next){
   if(next!=='V')lastWord=0;
   page=next==='V'&&prefix?'verbs':'';preview='';route='';
   if(next==='S'||!next){prefix='';ask='';det='the'}
 }
   function question(){
     if(!ask)return {wh:null};
     const i=questions.indexOf(ask);
     return {wh:prefix==='be'&&['Which','What','Whose','How'].includes(ask)?'state':whs[i],w:ask.toLowerCase(),wj:['誰が？','どれを？',prefix==='be'?'何？':'何を？','いつ？','どこ？','どう？','なぜ？','誰のものを？'][i]};
   }
 function afterPick(role,row){
   const m=sbM();
   if(role==='S'&&prefix){
     m.q=question();
     if(prefix==='be'){
       sbBeSet();
       if(['state','place'].includes(m.q?.wh)){m.pred={k:'s',id:null};SB.beDef=false}
       prefix=ask='';
     }else if(prefix==='have')m.tense='perf';
     else if(prefix==='subject')prefix=ask='';
   }else if(role==='V'){
     if(row.data?.[3]==='v'){
       if(prefix==='have')m.tense='perf';
       if(prefix==='ing'){
         const time=m.tense==='past'?'pastprog':m.tense==='fut'?'futprog':'prog';
         if(allowedTenses(m,{kind:'main'}).includes(time))m.tense=time;
         else toast('この動詞は進行形にできません');
       }
     }
     prefix=ask='';
   }
 }
 function draw(ui){
   const {panel,role,m,ready,d,stage,scene,guard,art,dataFor,select,commit,edit,redraw}=ui;
   const fresh=!m.subj&&!m.pred,who=d?.who||'i',human=!!d?.cast?.length||m.q?.wh==='subj';
   const mood=(d?.cast?.[0]||d?.who||'i').replace('Peer','');
   const v=predV(m),isMotion=!!v?.motion;
   panel.classList.add('orb');
   function btn(parent,cls,title,fn,on){
     const b=el(parent,'button',cls,title);b.type='button';
     if(on!==undefined)b.setAttribute('aria-pressed',String(!!on));
     b.onclick=guard(e=>{e.stopPropagation();fn?.()});
     return b;
   }
   function sub(s){page=s;preview='';redraw()}
   function shelf(id=role){select(id==='more'?'P':id,'list')}
   const entries=role==='more'?[]:dataFor().rows;
   const keys=new Map();
   for(const row of entries)for(const key of [row.key,row.key.replace(/^(?:a|an|the) /,'')]){
     if(!keys.has(key))keys.set(key,row);
   }
   function pick(k){
     const row=typeof k==='string'?keys.get(k.toLowerCase()):k;
     if(!row){shelf();return}
     if(role==='S'&&row.ref&&!row.person&&row.key!=='it'&&page==='things'){
       const np=sbNPd('S');np.det=det;
     }
     commit(row);
   }
   function startQuestion(k){
     ask=k;
     if(k==='Who'&&keys.has('he')){
       // Subject questions use third-person agreement, with no spoken pronoun.
       prefix='subject';pick('he');
     }else sub('aux');
   }
   function choosePrefix(p){prefix=p;sub('')}
   const top=el(panel,'div','pic-top');
   btn(top,'','骨組み',ui.classic);
   btn(top,'','一覧',()=>shelf(role==='more'?'more':role));
   btn(top,'','辞書',()=>select(role==='more'?'P':role,'dict'));
   if(fresh&&!prefix&&!ask)btn(top,'pic-example','例文',ui.examples);
   else btn(top,'pic-reset','↺ 最初から',()=>{reset('S');ui.clear()});
   const line=el(panel,'div','pic-line');
   function chip(id,en,key,label){
     const b=btn(line,'pic-word '+(groups[id]||'gold')+(key?'':' blank'),null,()=>select(id),role===id);
     if(key)b.dataset.labKey=key;
     el(b,'small','',label||titles[id]);el(b,'b','',en);
     return b;
   }
   const parts=d?.model.parts||[];
   if(prefix&&!m.subj&&!m.pred){
     if(ask)chip('S',ask,null,'疑問詞');
     chip('S',ask?prefix:capitalize(prefix),null,'問いかけ');
   }
   parts.forEach((p,i)=>{
     const id=p.role==='wh'?'S':p.role==='by'?'S':p.role==='subj'&&m.passive?'O':slotRole[p.role]||'more';
     let en=i?p.en:capitalize(p.en);
     if(!route&&ready&&i===parts.length-1&&!/[.!?]$/.test(en))en+=m.q?'?':'.';
     const b=chip(id,en,p.key,({wh:'疑問詞',qaux:'問いかけ',neg:'否定',aux:'助動詞',by:'動かす人',subj:'主役'})[p.role]);
     if(p.role==='verb'&&v){
       b.onclick=guard(()=>{
         const t=performance.now();
         if(lastWord&&t-lastWord<340){lastWord=0;form('prog')}
         else{lastWord=t;select('V')}
       });
       gesture(line,b,guard,{
         end:(dx,dy)=>{
           if(Math.hypot(dx,dy)<16)b.click();
           else if(dy>Math.abs(dx))form('prog');
           else if(dx<-Math.abs(dy))form('perf');
           else if(dx>Math.abs(dy)){
             if(vcForms(v).includes('to'))openVc('to');
             else toast('この動詞の後には to 不定詞を選べません');
           }
         }
       });
     }
   });
   if(SB.pend)chip('V',MD(SB.pend).en,null,'助動詞');
   if(route)chip('P',route,null,'経路');
   if(role!=='more'&&(!parts.some(p=>p.role===slotKey[role])||route))chip(role,route?'何の中？':roleName[role],null,titles[role]);
   if(fresh&&!prefix){chip('V','…',null).disabled=true;chip('more','…',null,'つづき').disabled=true}
   if(line.scrollWidth>line.clientWidth)line.scrollLeft=Math.max(0,(line.querySelector('[aria-pressed=true]')||line.lastChild).offsetLeft-12);
   const field=el(panel,'div','orb-field');
   const help=el(field,'div','orb-hint');
   const canvas=el(field,'div','orb-controls');
   function message(s){help.textContent=s}
   function showNative(){
     if(d){field.insertBefore(stage,canvas);scene.preview(d,stage)}
   }
   if(!d||!['O','R','more'].includes(role)||role==='R'&&page)scene.hide();
   function spot(x,y,key,text,fn,cls='',extra){
     const b=at(btn(canvas,'orb-choice '+cls,null,fn),x,y);
     b.dataset.orb=key;
     if(extra)extra(b);
     if(text)el(b,'b','',text);
     return b;
   }
   function hot(b,fn){
     b.onclick=guard(e=>{e.stopPropagation();if(e.detail===0)fn()});
   }
   function label(b,text){el(b,'small','',text)}
   function artBtn(row,x,y,cls='',title,custom){
     const k=row.key;
     const b=spot(x,y,k,title||row.en,()=>pick(row),cls,n=>{
       if(custom)custom(n);
       else if(rig.moods.includes(k))figure(n,mood,k,true);
       else art(n,row);
     });
     b.dataset.pick=row.en;
     return b;
   }
   function ring(hub,items,center,show,previewFn){
     const list=items.map((option,i)=>{
       if(!option)return;
       const angle=i*Math.PI/4;
       const x=i===2?82:50+Math.sin(angle)*38.5,y=50-Math.cos(angle)*38;
       const b=option(x,y,i);
       if(!b)return;
       b.classList.add('orb-petal');
       b.style.setProperty('--angle',i*45+'deg');
       b.hidden=!show;
       return b;
     });
     let over=-1;
     function light(i){
       if(over===i)return;
       list[over]?.classList.remove('aim');over=i;list[i]?.classList.add('aim');
       previewFn?.(list[i]?.dataset.orb||'');
     }
     const expand=()=>{for(const b of list)if(b)b.hidden=false;canvas.classList.add('spread')};
     const fold=()=>{light(-1);if(!show){for(const b of list)if(b)b.hidden=true;canvas.classList.remove('spread')}};
     const index=(dx,dy)=>{
       if(Math.hypot(dx,dy)<22)return -1;
       if(items===people&&dx<-54&&Math.abs(dy)>23)return dy<0?7:5;
       return dir(dx,dy);
     };
     hot(hub,center);
     gesture(canvas,hub,guard,{start:expand,move:(x,y)=>light(index(x,y)),cancel:fold,end:(dx,dy)=>{
       const i=index(dx,dy),b=list[i];fold();
       if(i<0)center();else if(b&&!b.disabled)b.click();
     }});
     if(show&&previewFn)for(const b of list)if(b){
       const fn=b.onclick;
       const commitPetal=()=>fn({stopPropagation(){}});
       hot(b,commitPetal);
       gesture(canvas,b,guard,{start:()=>light(list.indexOf(b)),cancel:fold,move:(x,y,e)=>{
         const [a,c]=point(canvas,e);light(index((a-.5)*100,(c-.5)*100));
       },end:(x,y)=>{const to=Math.hypot(x,y)<15?b:list[over];fold();if(to)to===b?commitPetal():to.click()}});
     }
     return list;
   }
   const people=(role==='R'?recipients:pronouns).map(k=>(x,y)=>{
     if(!k)return;
     if(k==='plural')return spot(x,y,k,'複数',()=>sub('plural'),'orb-mini',b=>figure(b,'we','',true));
     const row=keys.get(k);if(!row)return;
     return artBtn(row,x,y,'orb-mini',null,b=>figure(b,({him:'he',her:'she',us:'we',them:'they',me:'i'})[k]||k,'',true));
   });
   function personMenu(){
     if(page==='plural'){
       message('自分も入る？');
       for(const [k,y] of [[role==='R'?'them':'they',26],[role==='R'?'us':'we',73]]){
         const row=keys.get(k);if(row)artBtn(row,50,y,'large',null,b=>figure(b,y<50?'they':'we'));
       }
       return;
     }
     message(role==='R'?'誰に渡す？　↑ you':prefix?'主役を選ぶと語形が変わります':'真ん中は I ・上は you');
     const key=role==='R'?'me':'i',row=keys.get(key);
     const hub=spot(50,50,key,row?.en||'人',()=>{},'orb-core',n=>figure(n,row?'i':mood));
     ring(hub,people,()=>row?pick(row):shelf(),true);
   }
   function start(){
     if(page==='plural'||page==='people')return personMenu();
     if(page==='multiples'){
       message('近くの物？　遠くの物？');
       for(const [k,y] of [['those',26],['these',73]])spot(50,y,k,k,()=>{det=k;sub('things')},'item',b=>object(b,'box'));
       return;
     }
     if(page==='things'){
       message('物を主役にする');
       const band=el(canvas,'div','orb-det');
       for(const [k,t] of [['auto','a / an'],['the','the'],['this','this'],['that','that'],...(['these','those'].includes(det)?[[det,det]]:[])])
         btn(band,'',t,()=>{det=k;redraw()},det===k);
       ['ball','box','flower','apple','book','bag'].forEach((k,i)=>{
         const row=keys.get(k);if(row)artBtn(row,21+29*(i%3),34+40*Math.floor(i/3),'item',k);
       });
       return;
     }
     if(page==='question'){
       message('知りたいことを選ぶ');
       const q=spot(50,50,'have','have',()=>{},'orb-core violet');label(q,'疑問');
       ring(q,questions.map(k=>(x,y)=>spot(x,y,k,k,()=>startQuestion(k),'orb-mini')),()=>choosePrefix('have'),true);
       return;
     }
     if(page==='aux'){
       message(ask+' に続ける言葉');
       for(const [i,k] of ['have','be','do'].entries())spot(20+30*i,50,k,k,()=>choosePrefix(k),'aux');
       return;
     }
     if(prefix)return personMenu();
     message('だれが？　なにが？');
     const person=spot(50,24,'i','I',()=>{},'large orb-start',b=>figure(b,'i','',true));
     person.dataset.pick='I';label(person,'人');
     const stuff=spot(50,76,'it','It',()=>{if(keys.has('it'))pick('it');else pick({key:'it',person:'it',data:['it','それ']})},'large orb-start',b=>object(b,'box'));
     label(stuff,'物');
     const q=spot(16,50,'have','have',()=>{},'aux violet');label(q,'疑問');
     spot(50,50,'be','be',()=>choosePrefix('be'),'small-be');
     const action=spot(84,50,'do','do',()=>choosePrefix('do'),'aux red');label(action,'動詞');
     spot(78,78,'things','物を選ぶ',()=>sub('things'),'orb-link',b=>object(b,'ball'));
     spot(78,22,'people','人を選ぶ',()=>sub('people'),'orb-link',b=>figure(b,'you','',true));
     spot(16,27,'wh','疑問詞',()=>sub('question'),'tiny');
     const reveal=(b,items,fn)=>{
       const siblings=[...canvas.children].filter(n=>n!==b&&!n.classList.contains('orb-petal'));
       ring(b,items,fn,false);
       b.addEventListener('pointerdown',()=>{siblings.forEach(n=>n.hidden=true);b.classList.add('centered')});
       for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,()=>{siblings.forEach(n=>n.hidden=false);b.classList.remove('centered')});
     };
     reveal(person,people,()=>pick('i'));
     reveal(q,questions.map(k=>(x,y)=>spot(x,y,k,k,()=>startQuestion(k),'orb-mini')),()=>choosePrefix('have'));
     const it=stuff.onclick;
     reveal(stuff,['that','','','','this','these','複数','those'].map(k=>k?(x,y)=>spot(x,y,k,k,()=>{
       if(k==='複数'){sub('multiples');return}
       if(keys.get(k))pick(k);else{det=k;sub('things')}
     },'orb-mini'):null),()=>it({stopPropagation(){}}));
   }
   function body(where,pose='idle'){
     where.replaceChildren();
     if(human)figure(where,who,pose);
     else if(labParts.prop(d?.subj))object(where,labParts.prop(d.subj));
     else el(where,'b','',d?.subj||'…');
   }
   function verbs(){
     if(page==='phrases'){
       message('be に続く表現');
       const set=entries.filter(row=>row.data[3]==='s'&&row.key.split(' ').length>2);
       const rail=el(canvas,'div','orb-phrases');
       for(const r of set){
         const b=btn(rail,'',null,()=>pick(r));
         el(b,'b','',r.en);el(b,'small','',r.ja);
       }
       btn(rail,'','辞書から選ぶ',()=>select('V','dict'));return;
     }
     if(page==='verbs'||page==='feet'||page==='hands'){
       const feet=page==='feet';
       const hand=page==='hands';
       const hint=feet?'足から動きを選ぶ':hand?'手から動きを選ぶ':'どんな動き？';
       message(hint);
       const person=spot(30,51,'body',null,()=>sub(''),'orb-body orb-offset');
       body(person);
       const hub=spot(50,50,'do','do',()=>{},'orb-do red');
       const shortcuts=feet?legs:hand?hands:human?actions:['go','fall','move','stop','drop','roll','come','turn'];
       function previewVerb(k){
         const row=keys.get(k);
         message(row?k+'　'+row.ja:hint);
         if(!human)return;
         if(!Object.prototype.hasOwnProperty.call(ui.previews,k)){body(person);return}
         person.replaceChildren();
         const c=picture(person,'orb-face',300,360),g=c.getContext('2d');
         ui.previewPic(g,mood,k,ui.previews[k],k==='kick'?101:125,338,.94);
       }
       ring(hub,shortcuts.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini'):null),()=>keys.has('do')?pick('do'):shelf(),true,previewVerb);
       return;
     }
     message(human?'そのまま be ・左へ動かすと do':'物の動き・状態を選ぶ');
     const person=spot(50,48,'body',null,()=>{},'orb-body');
     body(person);
     const move=(dx,dy)=>{if(dx<-20)sub('verbs');else if(dx>20)sub('phrases');else pick('be')};
     hot(person,()=>move(0,0));
     gesture(canvas,person,guard,{end:move});
     const be=spot(50,50,'be','be',()=>{},'small-be');
     hot(be,()=>pick('be'));gesture(canvas,be,guard,{end:move});
     spot(16,50,'have','have',()=>pick('have'),'aux violet');
     spot(84,50,'do','do',()=>sub('verbs'),'aux red');
     if(human){
       spot(80,21,'state','ようす',()=>pick('be'),'orb-link',b=>figure(b,mood,'happy',true));
       spot(50,84,'feet','足',()=>sub('feet'),'tiny');
       spot(27,65,'hands','手',()=>sub('hands'),'tiny');
       spot(76,75,'kick','kick',()=>pick('kick'),'orb-mini',b=>{if(keys.has('kick'))art(b,keys.get('kick'))}).disabled=!keys.has('kick');
     }else if(keys.has('go'))artBtn(keys.get('go'),50,79,'item');
   }
   function feelings(){
     message('どんな感じ？　触れてみよう');
     const hub=spot(50,50,'mood',null,()=>{},'orb-body middle');
     body(hub,preview);
     ring(hub,faces.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini'):null),
       ()=>{},true,k=>{preview=k;body(hub,k);message(k? k+'  ·  '+keys.get(k).ja:'どんな感じ？　触れてみよう')});
     spot(81,93,'ing','動き -ing',()=>{prefix='ing';select('V')},'tiny');
   }
   function objects(){
     field.classList.add('picking');showNative();
     message(verb()==='give'?'何を渡す？':verb()==='kick'?'何を蹴る？':'何を？');
     const hotRows=dataFor().first.slice(0,4);
     // Preview with the existing renderer. The real clause is untouched until release.
     let shown=-1;
     const targets=hotRows.map((row,i)=>artBtn(row,13+i*24.5,14,'orb-mini',row.en));
     function showItem(i){
       if(shown===i)return;
       shown=i;
       targets.forEach((n,j)=>n.classList.toggle('aim',i===j));
       const row=hotRows[i];
       if(!row||!d?.rig){if(d)scene.preview(d,stage);return}
       const item=labParts.prop(row.key);
       if(!item){scene.preview(d,stage);return}
       const {model}=d;
       const m={...model.scenes.m,obj:row.en,item,pending:false};
       scene.preview({...d,identity:d.identity+'|try:'+row.key,focus:'obj',
         model:{...model,scenes:{...model.scenes,m}}},stage);
     }
     function targetAt(e){
       const [x,y]=point(canvas,e);
       return x>=0&&x<1&&y>=0&&y<=1?Math.floor(x*4):-1;
     }
     targets.forEach((n,i)=>{
       const choose=()=>pick(hotRows[i]);
       hot(n,choose);
       gesture(canvas,n,guard,{start:()=>showItem(i),move:(dx,dy,e)=>{
         const y=point(canvas,e)[1];showItem(y>.31&&y<1?i:targetAt(e));
       },cancel:()=>showItem(-1),end:()=>{
         if(shown>=0&&hotRows[shown])pick(hotRows[shown]);else showItem(-1)
       }});
     });
     const b=spot(50,33,'object','物',()=>shelf(),'tiny');
     hot(b,()=>shelf());
     gesture(canvas,b,guard,{move:(dx,dy,e)=>showItem(dy<-20?targetAt(e):-1),end:(dx,dy,e)=>{
       const row=hotRows[targetAt(e)];
       if(dy<-20&&row)pick(row);else if(Math.hypot(dx,dy)<18)shelf();else showItem(-1)
     },cancel:()=>showItem(-1)});
   }
   function recipient(){
     if(page==='people'||page==='plural'){personMenu();return}
     message(keys.has('you')?'誰に？　人から上へ動かすと you':'誰に？　人をタップして選ぶ');
     field.classList.add('receiving');showNative();
     const hub=spot(76,51,'recipient','人',()=>{},'orb-core',b=>figure(b,keys.has('you')?'you':'i','',true));
     const y=keys.get('you')||keys.get('me');
     if(y)artBtn(y,76,15,'orb-mini',y.en,b=>figure(b,y.key==='me'?'i':'you','',true));
     hot(hub,()=>sub('people'));
     gesture(canvas,hub,guard,{end:(dx,dy)=>{
       const k=recipients[dir(dx,dy)];
       if(Math.hypot(dx,dy)>20&&keys.has(k))pick(k);else sub('people');
     }});
   }
   function places(){
     const visible=row=>isMotion?row.raw?.to||row.en:row.en;
     const targets=p=>entries.filter(row=>visible(row).toLowerCase().startsWith(p+' '));
     const ways=['into','through','to','over','under','out of','toward','from','across','in','on','at','onto'].filter(k=>targets(k).length);
     const path=route||'choose';
     const area=picture(canvas,'orb-path',720,440);
     const g=area.getContext('2d');
     function renderPath(drag){
       g.clearRect(0,0,720,440);
       travel(g,{x:0,y:0,w:720,h:440,prep:path,drag,phase:1});
     }
     renderPath();
     if(route){
       message(route+'　'+(labParts.space[route]||'')+'　何を基準にする？');
       const rail=el(canvas,'div','orb-targets');
       targets(route).sort((a,b)=>Number(/the box$/.test(b.en))-Number(/the box$/.test(a.en))).forEach(row=>{
         const en=visible(row).slice(route.length+1);
         const b=btn(rail,'',null,()=>pick(row));b.dataset.orb=en;
         if(labParts.prop(en)==='box')object(b,'box');
         else el(b,'small','',row.ja);
         el(b,'b','',en);
       });
       return;
     }
     message(isMotion?'球を枠の中へ。通り抜けると through':'どこと、どうつながる？');
     const rail=el(canvas,'div','orb-ways');
     function use(p){if(ways.includes(p)){route=p;redraw()}else shelf()}
     for(const p of ways){
       const b=btn(rail,'',p,()=>use(p));b.dataset.orb=p;
       label(b,labParts.space[p]||'');
     }
     btn(rail,'','ほかの場所',()=>shelf());
     let moved=false,high=false,own=false,lastPoint=null;
     function drag(dx,dy,e){
       let [x,y]=point(area,e);
       if(!own)return '';
       if(Math.hypot(dx,dy)>12)moved=true;
       if(x>.35&&x<.85&&y<.23)high=true;
       renderPath({x:x*720,y:y*440});
       const k=x>.86?(high?'over':'through'):x>=.52&&y>=.24&&y<=.76?(isMotion?'into':'in'):x>=.52?(y<.24?'on':'under'):x>.32?'to':'';
       for(const b of rail.children)b.classList.toggle('aim',b.dataset.orb===k);
       message(k&&ways.includes(k)?k+'  ·  '+(labParts.space[k]||''):'指を戻すと取り消し');
       return k;
     }
     gesture(canvas,area,guard,{start:e=>{const [x,y]=point(area,e);own=Math.hypot(x-.2,(y-.5)*.6)<.16;moved=high=false},
       move:drag,cancel:redraw,end:(dx,dy,e)=>{
         const k=drag(dx,dy,e);
         if(!moved&&ways.includes('at')){
           const now=performance.now();
           if(lastPoint&&now-lastPoint.t<350&&Math.hypot(lastPoint.x-e.clientX,lastPoint.y-e.clientY)<28)use('at');
           else{lastPoint={x:e.clientX,y:e.clientY,t:now};message('同じ点をもう一度タップすると at')}
         }else if(k&&moved&&ways.includes(k))use(k);else redraw();
       }});
   }
   function done(){
     message(sentenceJa(APP.S)||'絵や帯をタップして変更');
     showNative();
   }
   function form(k){
     const id=(m.tense.startsWith('past')?'past':m.tense.startsWith('fut')?'fut':'')+k;
     if(allowedTenses(m,{kind:'main'}).includes(id)){edit(()=>{m.tense=id});if(ready)select('more')}
     else toast('この形は今の文では使えません');
   }
   const methods={S:start,V:verbs,C:feelings,O:objects,R:recipient,P:places,more:done};
   methods[role]();
   const foot=el(panel,'div','pic-footer');
   const prev=()=>{
     if(route){route='';redraw();return}
     if(page){if(page==='aux'||page==='question')ask='';sub('');return}
     if(prefix&&role==='S'){reset('S');redraw();return}
     if(role==='S'&&!m.subj){select('L','list');return}
     select(({V:'S',O:m.iobj?'R':'V',R:'V',C:'V',P:'more',S:'more',more:m.obj?'O':m.pred?.k==='s'?'C':'V'})[role]);
   };
   if(role==='more'&&d)btn(foot,'lab-order','語順再生',()=>scene.replay(true));
   else btn(foot,'',fresh&&!page&&!prefix?'＋ はじめに':'‹ 戻る',prev);
   if(ready){
     btn(foot,'',role==='P'?'場所一覧':'＋ 経路',()=>role==='P'?shelf('P'):select('P'));
     btn(foot,'','つづき',()=>shelf('more'));
     btn(foot,'pic-finish','完成 ✓',ui.finish);
   }else{
     btn(foot,'','絵で探す',()=>select(role,'browse'));
     if(role==='R')btn(foot,'','物から',()=>select('O'));
     if(role==='V'&&human&&page){
       btn(foot,'feet','足の動き',()=>sub('feet')).dataset.orb='feet';
       btn(foot,'hands','手の動き',()=>sub('hands')).dataset.orb='hands';
     }
     if(role==='S'&&prefix)btn(foot,'','物を選ぶ',()=>sub('things'));
   }
   const controls=el(panel,'div','orb-bar');
   const tools=el(controls,'div','orb-tools');
   for(const [name,key] of [['× 否定','neg'],['? 疑問','q'],['受身','passive']]){
     const b=btn(tools,'',name,()=>edit(()=>{m[key]=key==='q'?(m.q?null:{wh:null}):!m[key]}),m[key]);
     b.disabled=key==='passive'?!passOk(m):m.type==='imp'&&key==='q';
   }
   const mods=el(tools,'select','');mods.setAttribute('aria-label','助動詞');
   const possible=new Set(allowedModals(m).map(x=>x.id));
   for(const [id] of DK_MB){const option=new Option(id||'助動詞',id||'');option.disabled=!!id&&!possible.has(id);mods.add(option)}
   mods.value=m.modal||'';mods.disabled=!m.pred;
   mods.onchange=guard(()=>edit(()=>{setModal(m,mods.value||null);const ok=allowedTenses(m,{kind:'main'});if(!ok.includes(m.tense))m.tense=ok.includes('pres')?'pres':ok[0]}));
   btn(tools,'','読上げ',()=>say(sentenceText(APP.S),true)).disabled=!ready;
   const time=el(controls,'div','pic-times');
   const avail=allowedTenses(m,{kind:'main'});
   for(const k of tenses)if(avail.includes(k)){
     const b=btn(time,'',labParts.timeLabels[k],()=>edit(()=>{m.tense=k}),m.tense===k);
     b.disabled=!m.pred&&!['past','pres','fut'].includes(k);
   }
   const active=time.querySelector('[aria-pressed=true]');
   if(active&&active.offsetLeft+active.offsetWidth>time.clientWidth)time.scrollLeft=active.offsetLeft-12;

 }
 return {draw,reset,afterPick,supports:(role,m)=>['S','V','C','R','O','more','P'].includes(role)&&!SB.pend&&m.type==='normal'};
}
