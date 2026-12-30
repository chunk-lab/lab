import {motionKey} from './verbSlot.js';
import {arrows as pageArrows} from './paging.js';
import {pendingFrame,requiresPerson,frameChoices} from './frames.js';
import {relation} from './concept.js';
import {paintPerson} from './identity.js';
import {bindModalWheel,isWheelModal,closeModalWheel} from './modalWheel.js';
import {cue} from './cues.js';
import {relationPreview} from './adjuncts.js';
import {illustrateChoice} from './miniature.js';
import {related} from './related.js';
import {mountNativeBars} from './nativeBars.js';
import './orbit.css';
import {composeStage} from './storybook.js';
import {createStroke,claimGesture} from './stroke.js';
import {rig} from './rig.js';
import {finishPaper} from './paper.js';
import {travel} from './travel.js';
import {labParts} from './meaning.js';
import {picturePlayer} from './ink.js';
import {continuations} from './follow.js';
import {phrases,phraseCue} from './phrases.js';
import {compass as pathsFor} from './directions.js';
import {objectPrompt,subjectTraits,applyPlace} from './choices.js';
import {ribbon} from './ribbon.js';
import {drawProperty} from './property.js';
import {SB,sbM,sbBeSet,sbNPd,sbFr} from '../slot.js';
import {APP,passOk,setBarModal} from '../play.js';
import {allowedTenses,predV,MD} from '../engine.js';
import {vcForms} from '../vcomp.js';
import {toast} from '../common.js';

const actions=['make','show','give','watch','live','hold','see','find'];
const legs=['walk','run','kick','jump','sit','stand up','go','dance'];
const hands=['throw','show','give','push','drop','hold','take','catch'];
const pronouns=['you','she','he','there','here','we','plural','they'];
const recipients=['you','her','him','','','us','plural','them'];
const questions=['Who','Which','What','When','Where','How','Why','Whose'];
const whs=['subj','obj','obj','time','place','manner','why','obj'];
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
// The opening gesture belongs to the picture. The tap surface stays put.
function introduce(parent){
 const c=figure(parent,'i'),g=c.getContext('2d');
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 let start;
 function greet(now){
   if(!c.isConnected||document.hidden||parent.hidden||parent.classList.contains('pressed-hub'))return;
   if(start===undefined)start=now;
   const t=Math.min(1,(now-start)/1320);
   g.clearRect(0,0,300,360);
   actor(g,'i',146,345,.99,rig.motion({move:'wave'},t));
   finishPaper(g,300,360);
   if(t<1)requestAnimationFrame(greet);
 }
 requestAnimationFrame(greet);
}
// Same foreground speaker and distant hill in the small target and its preview.
function viewpoint(parent,key,full=false){
 const far=key==='there';
 const c=picture(parent,'orb-face',260,170),g=c.getContext('2d');
 const x=far?196:61,y=far?58:141;
 g.fillStyle='#87ba78';g.fill(new Path2D('M5 120Q150 43 211 51Q247 52 258 86L258 137L9 137Z'));
 g.fillStyle='#bbd875';g.fill(new Path2D('M0 138Q10 68 175 117L255 141Q92 185 0 151Z'));
 g.lineWidth=full?5:7;g.strokeStyle='#fffef8';
 g.beginPath();g.ellipse(x,y,far?31:48,far?8:14,0,0,Math.PI*2);g.stroke();
 if(full)actor(g,'i',61,143,.36,rig.pose('idle',0));
 g.save();g.translate(x+(full&&!far?39:0),y);const z=far?.58:full?.62:.88;g.scale(z,z);
 g.fillStyle='#d84d30';g.fill(new Path2D('M0 0Q-36 -32 -36 -53A36 36 0 1 1 36 -53Q36 -32 0 0'));
 g.fillStyle='#fffcdb';g.beginPath();g.arc(0,-53,14,0,Math.PI*2);g.fill();g.restore();
}
// Articles use the same objects at both scales: one, a particular one,
// a set to pick from, or several of a kind.
function nounView(g,key){
 function prop(k,x,y,size,opacity=1){
   g.save();g.translate(x,y);g.globalAlpha=opacity;rig.symbol(g,k,size);g.restore();
 }
 if(key==='a')prop('apple',110,78,103);
 else if(key==='the'){
   for(const x of [39,181])prop('ball',x,72,74,.42);
   g.beginPath();g.arc(110,67,58,0,Math.PI*2);g.fillStyle='#fff8d3';g.fill();
   g.lineWidth=9;g.strokeStyle='#218f75';g.stroke();prop('ball',110,67,83);
 }else if(key==='物'){
   prop('box',84,57,113);prop('book',161,95,95);
 }else if(key==='複数'){
   prop('apple',110,44,67);prop('apple',53,91,71);prop('apple',167,91,71);
 }else return false;
 return true;
}
export function pointAt(parent,key){
 const c=picture(parent,'orb-face',220,132),g=c.getContext('2d');
 if(nounView(g,key))return;
 const far=key==='that'||key==='those',many=key==='these'||key==='those';
 const r=far?42:60,n=many?2:1;
 for(let i=0;i<n;i++){
   const x=110+(i-(n-1)/2)*r*1.7,y=far?42:70;
   g.fillStyle='#749a563f';g.beginPath();g.ellipse(x,y+.8*r,r*.9,r*.135,0,0,Math.PI*2);g.fill();
   g.save();g.translate(x,y);rig.symbol(g,'ball',r*1.7);g.restore();
   if(key==='that'){
     g.lineWidth=9;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#087264';
     g.beginPath();g.moveTo(33,111);g.lineTo(74,77);g.lineTo(51,78);g.moveTo(74,77);g.lineTo(70,100);g.stroke();
   }
 }
}
function object(parent,key){
 const c=picture(parent,'orb-face',170,144);
 rig.icon(c.getContext('2d'),c.width,c.height,key,true);
}
function dir(dx,dy){return (Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8}
function point(b,e){const r=b.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
// Pointer capture stays on the stationary surface even when a menu opens under the thumb.
// Commit once on release. A short tap never waits for a timer or a playback.
function gesture(surface,target,guard,{start,move,end,cancel,filter}){
 target.style.touchAction='none';
 target.addEventListener('pointerdown',guard(e=>{
   if(!e.isPrimary||e.button!==0||target.disabled||filter&&!filter(e))return;
   e.stopPropagation();e.preventDefault();
   claimGesture(e);
   const id=e.pointerId,x=e.clientX,y=e.clientY;
   const owner=surface.closest('#slot')||surface;owner.setPointerCapture(id);
   const abort=new AbortController(),opt={signal:abort.signal,capture:true};
   const finish=(event,ok)=>{
     if(event.pointerId!==id)return;
     abort.abort();
     if(owner.hasPointerCapture(id))owner.releasePointerCapture(id);
     if(!ok){cancel?.();return}
     end(event.clientX-x,event.clientY-y,event);
   };
   window.addEventListener('pointermove',guard(v=>{if(v.pointerId===id)move?.(v.clientX-x,v.clientY-y,v)}),opt);
   window.addEventListener('pointerup',guard(v=>finish(v,true)),opt);
   window.addEventListener('pointercancel',guard(v=>finish(v,false)),opt);
   start?.(e);
 }));
}
export function createOrbit(){
 const stroke=createStroke();
 let sheet='',backSheet='',focus='',initialPrep='';
 function show(key,prep=''){initialPrep=prep;backSheet=sheet==='next'&&key?'next':'';sheet=key}
 // The native editor owns APP.active. A picture selection only changes the
 // insertion point, so opening a picker must never move APP.active.
 function scope(m=sbM()){
   const id=APP.pictureOwner===m&&APP.pictureClause;
   const key=m?.subs?.[id]?.c?id:'m';
   return {key,target:m?.subs?.[key]?.c||m};
 }
 function setScope(key,part=''){
   APP.pictureOwner=sbM();APP.pictureClause=key;focus=part;
 }
 function editor(m,key){
   const c=m.subs[key]?.c;
   if(key==='comp'&&c?.whTo)return 'wh-'+c.q.w;
   if(key==='comp')return c?.vform?(m.subs.comp.adjId?'adj-':'vc-')+c.vform:'clause';
   if(key==='caus')return 'caus-'+(c?.pred?.k==='s'&&predV(m)?.id==='caus_make'?'state':c?.vform||predV(m)?.caus);
   return key;
 }
 function onPart(p,m,select){
   const before=scope(m).key;
   setScope(p.cl,p.role);
   const {key,target}=scope(m);
   if(p.role==='place'||p.role==='time'||p.role==='manner'){
     select(({place:'P',time:'T',manner:'M'})[p.role]);return true;
   }
   if(p.addedPrep||p.role==='sobj'&&!target.sobj){show('prep');return}
   if(key!=='m'){
     if(before!==key){select('more');return true}
     show(editor(m,key));return;
   }
   const direct={state:'C',lead:'L'}[p.role];
   if(direct){select(direct);return true}
   show(({aux:'phrases',qaux:'phrases',scope:m.mdeg==='most'?'mdeg':'degree',than:'degree',mthan:'mdeg'})[p.role]||p.role);
 }
 let measureHeads,subjectY=23,page='',prefix='',ask='',route='',det='the',preview='',lastWord=0;
 function reset(next){
   sheet=backSheet=initialPrep='';
   if(next!=='V')lastWord=0;
   if(!next||!['more','P','T','M'].includes(next))setScope('m');
   page=next==='V'&&prefix?'verbs':'';preview='';route='';
   if(!next||next==='S'&&!sbM()?.subj)focus='';
   if(next==='S'||!next){subjectY=23;prefix='';ask='';det='the'}
 }
   function question(){
     if(!ask)return {wh:null};
     const i=questions.indexOf(ask);
     return {wh:prefix==='be'&&['Which','What','Whose','How'].includes(ask)?'state':whs[i],w:ask.toLowerCase(),wj:['誰が？','どれを？',prefix==='be'?'何？':'何を？','いつ？','どこ？','どう？','なぜ？','誰のものを？'][i]};
   }
 function queueFrame(id,scene){
   prefix=id?'frame:'+id:'';
   if(id)scene.speak('cue',null,MD(id).en);
 }
 function questionsFor(m,scene,redraw){
   return frameChoices({...m,q:question()}).map(f=>({
     en:f.en,ja:'疑問 · '+f.ja,run(){queueFrame(f.id,scene);page=sheet='';redraw()}
   }));
 }
 function afterPick(role,row){
   focus=({S:'subj',V:'verb',C:'state',O:'obj',R:'iobj',T:'time',M:'manner',P:'place'})[role]||'';
   const m=sbM();
   if(role==='S'&&prefix){
     m.q=question();
     if(pendingFrame(prefix)){
       const id=pendingFrame(prefix);
       if(frameChoices(m).some(f=>f.id===id))setBarModal(m,id,true);
       else toast('この主役に合う慣用句を選んでください');
       prefix=ask='';
     }else if(isWheelModal(prefix)){
       setBarModal(m,prefix);
       ask=prefix='';
     }else if(prefix==='be'){
       sbBeSet(true);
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
   measureHeads?.disconnect();measureHeads=null;
   const {panel,role,m,ready:complete,d,stage,scene,guard,art,dataFor,select,commit,edit,redraw}=ui;
   const fresh=!m.subj&&!m.pred,who=d?.who||'i',human=!!d?.cast?.length||m.q?.wh==='subj';
   // A leading location can be saved as a fragment in the native editor.
   // Here the next choice is still a subject, without a premature full stop.
   const ready=complete&&!(fresh&&role==='S'&&m.place&&m.front);
   const mood=(d?.cast?.[0]||d?.who||'i').replace('Peer','');
   const {key:clause,target}=scope(m);
   APP.pictureOwner=m;APP.pictureClause=clause;
   const v=predV(m),isMotion=!!predV(target)?.motion;
   panel.classList.add('orb');
   panel.dataset.page=page;panel.dataset.sheet=sheet;
   function btn(parent,cls,title,fn,on){
     const b=el(parent,'button',cls,title);b.type='button';
     if(on!==undefined)b.setAttribute('aria-pressed',String(!!on));
     b.onclick=guard(e=>{e.stopPropagation();fn?.()});
     return b;
   }
   function open(key){show(key);redraw()}
   function sub(s){sheet=backSheet='';page=s;preview='';redraw()}
   function shelf(id=role){if(id==='more')open('next');else select(id,'list')}
   const entries=role==='more'?[]:dataFor().rows;
   const keys=new Map();
   for(const row of entries)for(const key of [row.key,row.key.replace(/^(?:a|an|the) /,'')]){
     if(!keys.has(key))keys.set(key,row);
   }
   function pick(k){
     const row=typeof k==='string'?keys.get(k.toLowerCase()):k;
     if(!row){shelf();return}
     if(role==='S'){
       // Keep the vertical anchor of the subject circle, including a flick.
       if(page==='things'||page==='people'||page==='plural'){
         const button=Array.from(tab.buttons.keys()).find(b=>b.dataset.orb===row.key);
         subjectY=parseFloat(button?.style.top)||50;
       }else subjectY=prefix&&!isWheelModal(prefix)&&!pendingFrame(prefix)?50:row.key==='it'?77:23;
     }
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
     }else{scene.speak('cue',null,k);sub('aux')}
   }
   function choosePrefix(p){prefix=p;sub('')}
   const top=el(panel,'div','pic-top');
   btn(top,'','骨組み',ui.classic);
   const grouped=role==='O'||role==='R'||role==='V'&&['verbs','hands','feet'].includes(page);
   btn(top,grouped?'pic-browse':'pic-shelf',grouped?'絵で探す':'一覧',()=>grouped?select(role,'browse'):shelf(role));
   btn(top,'quick-target pic-dictionary','辞書',()=>role==='more'?open('dict'):select(role,'dict'));
   if(fresh&&!prefix&&!ask&&!page)btn(top,'pic-example','例文',ui.examples);
   else btn(top,'pic-reset','↺ 最初から',()=>{reset('S');ui.clear()});
   const parts=d?.model.parts||[];
   ribbon(panel,{role,d,m,ready,select,guard,clause,page,ask,prefix,route,onPart:p=>{if(!onPart(p,m,select))redraw()},openModal:b=>bindModalWheel(b,m,guard(fresh?pickFirst:applyModal),{before:fresh,value:fresh?prefix:m.modal,ask}),onVerb(line,b){
       if(!v)return;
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
             if(vcForms(v).includes('to'))open('vc-to');
             else toast('この動詞の後には to 不定詞を選べません');
           }
         }
       });
   }});
   const field=el(panel,'div','orb-field');
   field.dataset.board=page||role;
   field.pictureArt=art;
   const help=el(field,'div','orb-hint');
   const canvas=el(field,'div','orb-controls');
   const tab=stroke.mount(canvas,guard);
   tab.touch=scene.touch;
   const scopes=['m',...Object.keys(m.subs||{}).filter(k=>m.subs[k]?.c?.pred)];
   panel.classList.toggle('multi-scope',scopes.length>1);
   function switcher(parent){
     parent.classList.add('scope-list');
     let active;
     for(const id of scopes){
       const isActive=id===clause;
       const list=parts.filter(p=>p.cl===id);
       const text=list.map(p=>p.en).join(' ');
       const name=(id==='m'?'主節':'従属節')+' '+text;
       const b=btn(parent,'',null,()=>{
         if(isActive)return;
         setScope(id);select(role==='P'?'P':'more');
       },isActive);
       b.dataset.scope=id;b.setAttribute('aria-label',name);
       el(b,'small','',id==='m'?'主節':'従属節');
       el(b,'b','',text);if(isActive)active=b;
     }
     if(active)parent.scrollLeft=Math.max(0,active.offsetLeft+active.offsetWidth-parent.clientWidth);
   }
   function message(s){
     help.textContent=s;
     if(role==='P'&&!sheet&&scopes.length>1){
       help.textContent='';switcher(help);
     }
   }
   function artCue(button,key){
     cue(button,key,mood,d?.state?d.obj:'');
   }
   help.setAttribute('role','status');
   function showNative(){
     if(d){
       field.insertBefore(stage,canvas);
       if(role==='R'||role==='O'){
         const again=btn(field,'orb-again','▶',()=>{scene.replay(false)});
         again.setAttribute('aria-label','動きを再生');
       }
     }
   }
   if(!['next','sobj'].includes(sheet)&&(sheet||!d||!['O','R','more'].includes(role)||role==='R'&&page))scene.hide();
   function spot(x,y,key,text,fn,cls='',extra){
     const b=at(btn(canvas,'orb-choice '+cls,null,fn),x,y);
     b.dataset.orb=key;tab.add(b,fn);
     if(extra)extra(b);
     if(text)el(b,'b',text.length>=9?'orb-long':'',text);
     return b;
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
   // x/y are percentages of the same touch area on every step.
   const compass=[[50,17],[74,26],[82,50],[74,74],[50,83],[26,74],[12,50],[26,26]];
   const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
   function ray(b,i){
     if(!b)return;
     const a=el(b,'span','orb-arrow',arrows[i]);
     a.setAttribute('aria-hidden','true');
     b.classList.add('orb-petal');
     b.dataset.direction=i;
     return b;
   }
   function spokes(x,y,list){
     const ns='http://www.w3.org/2000/svg';
     const wires=document.createElementNS(ns,'svg');
     wires.setAttribute('class','orb-spokes');wires.setAttribute('aria-hidden','true');
     for(const b of list)if(b){
       const line=document.createElementNS(ns,'line');
       line.setAttribute('x1',x+'%');line.setAttribute('y1',y+'%');
       line.setAttribute('x2',b.style.left);line.setAttribute('y2',b.style.top);
       wires.append(line);
     }
     canvas.prepend(wires);
     return wires;
   }
   function petals(items,positions=compass){
     return items.map((option,i)=>option&&ray(option(...positions[i]),i));
   }
   function ring(hub,items,center,previewFn){
     const list=petals(items);
     spokes(50,50,list);
     tab.add(hub,center);hub.dataset.via='hub';
     tab.flick=(base,dx,dy,hit,p,up)=>{
       if(base!==hub)return hit||(!up?null:Math.hypot(dx,dy)<24?base:null);
       if(hit&&list.includes(hit))return hit;
       return list[dir(dx,dy)]||null;
     };
     if(previewFn)tab.preview=b=>previewFn(list.includes(b)?b.dataset.orb:'');
     return list;
   }
   const people=(role==='R'||role==='O'?recipients:pronouns).map(k=>(x,y)=>{
     if(!k)return;
     if(k==='plural')return spot(x,y,k,'複数',()=>sub('plural'),'orb-mini',b=>figure(b,'we','',true));
     if(k==='here'||k==='there'){
       // These introduce a place, never a pretend pronoun or a verb.
       const b=spot(x,y,k,k,()=>edit(()=>{
         applyPlace(m,{data:[k,null,k]});sbFr('place',true);
       },'P',k,true),'orb-mini orb-viewpoint',n=>viewpoint(n,k));
       b.setAttribute('aria-label',k+(k==='here'?' ここで':' あそこで')+'・場所から始める');
       b.disabled=!!(prefix||ask||m.q||!fresh||m.place||m.phrases?.place||m.type!=='normal');
       return b;
     }
     const row=keys.get(k);if(!row)return;
     return artBtn(row,x,y,'orb-mini',null,b=>figure(b,({him:'he',her:'she',us:'we',them:'they',me:'i'})[k]||k,'',true));
   });
   const whItems=questions.map(k=>(x,y)=>spot(x,y,k,k,()=>startQuestion(k),'orb-mini ask'));
   function personMenu(){
     if(page==='plural'){
       message(role!=='S'?'上は them　下は us':'上は they　下は we');
       const list=[];
       for(const [k,y] of [[role!=='S'?'them':'they',25],[role!=='S'?'us':'we',75]]){
         const row=keys.get(k);if(row)list.push(artBtn(row,50,y,'large',null,b=>figure(b,y<50?'they':'we')));
       }
       const hub=spot(50,50,'plural','複数',()=>sub('people'),'tiny');
       const turn=(dx,dy,hit)=>Math.abs(dy)>24?list[dy<0?0:1]:hit;
       tab.flick=(base,dx,dy,hit)=>base===hub?turn(dx,dy,hit):hit;
       tab.after=turn;
       return;
     }
     message(role!=='S'?(role==='O'?'誰を？':'相手を選ぶ'):prefix?'主役を選ぶと語形が変わります':'中央は I　上は you　左は複数');
     const key=role!=='S'?'me':'i',row=keys.get(key);
     const hub=spot(50,50,key,row?.en||'人',()=>{},'orb-core',n=>figure(n,row?'i':mood));
     ring(hub,people,()=>row?pick(row):shelf());
   }
   function start(){
     if(page==='plural'||page==='people')return personMenu();
     if(page==='multiples'){
       message('上は those　下は these');
       const list=[['those',26],['these',73]].map(([k,y])=>spot(50,y,k,k,()=>{det=k;sub('things')},'item',b=>object(b,'box')));
       tab.after=(dx,dy,hit)=>Math.abs(dy)>24?list[dy<0?0:1]:hit;
       return;
     }
     if(page==='things'){
       message('物を主役にする');
       const band=el(canvas,'div','orb-det');
       for(const [k,t] of [['a','a / an'],['the','the'],['this','this'],['that','that'],...(['these','those'].includes(det)?[[det,det]]:[])])
         btn(band,'',t,()=>{det=k;redraw()},det===k);
       ['ball','box','flower','apple','book','bag'].forEach((k,i)=>{
         const row=keys.get(k);if(row)artBtn(row,21+29*(i%3),34+40*Math.floor(i/3),'item',k);
       });
       return;
     }
     if(page==='question'){
       message('中央は have　右は What　下は Where');
       const q=spot(50,50,'have','have',()=>{},'orb-core violet');label(q,'疑問');
       ring(q,whItems,()=>choosePrefix('have'));
       return;
     }
     if(page==='aux'){
       launch(32,76,true);
       frameLauncher(canvas,68,76,true);
       message(ask+' に続ける言葉');
       const aux=['have','be','do'].map((k,i)=>spot(19+31*i,50,k,k,()=>choosePrefix(k),'aux '+['violet','small-be','red'][i]));
       aux.forEach(b=>b.dataset.lead='1');
       tab.continue=(dx,dy)=>dy<-34&&Math.abs(dx)<36?aux[1]:null;
       spokes(50,50,aux);
       return;
     }
     if(prefix&&!isWheelModal(prefix)&&!pendingFrame(prefix))return personMenu();
     const intro='主役を選ぶ　人は上・物は下';
     message(intro);
     const person=spot(50,23,'i','I',()=>pick('i'),'large orb-start',introduce);
     person.dataset.pick='I';label(person,'人');
     const stuff=spot(50,77,'it','It',()=>pick(keys.get('it')||{key:'it',person:'it',data:['it','それ']}),'large orb-start',b=>object(b,'ball'));
     label(stuff,'物');
     const q=spot(21,50,'have','have',()=>choosePrefix('have'),'aux violet');label(q,'疑問');
     const be=spot(50,50,'be','be',()=>choosePrefix('be'),'small-be');
     const action=spot(81,50,'do','do',()=>choosePrefix('do'),'aux red');label(action,'動詞');
     const things=spot(82,77,'things','物の名前',()=>sub('things'),'orb-link',b=>object(b,'ball'));
     const names=spot(82,23,'people','人の一覧',()=>sub('people'),'orb-link',b=>figure(b,'you','',true));
     const wh=spot(18,23,'wh','疑問詞',()=>sub('question'),'tiny');
     for(const b of [names,things,wh])b.dataset.lead='1';
     const stem=isWheelModal(prefix)||pendingFrame(prefix);
     if(requiresPerson(pendingFrame(prefix)))stuff.disabled=things.disabled=true;
     if(stem){
       for(const b of [be,q,action,wh]){tab.buttons.delete(b);b.remove()}
     }else spokes(50,50,[person,stuff,q,action]);
     if(fresh){
       launch(14,70,true);
       frameLauncher(canvas,14,85,true);
     }

     const defaults=[...canvas.children];
     let dial,showing,origin,peek,flickRadius=0;
     tab.preview=b=>{
       if(!peek)return;
       if(showing===stuff){
         const key=b?.dataset.orb||'it';
         if(peek.dataset.name!==key){
           peek.dataset.name=key;peek.replaceChildren();
           const c=picture(peek,'orb-face',332,206),g=c.getContext('2d');
           // The small, distant balls belong on the far hill. Keep a shared
           // horizon and path so that distance cannot read as height.
           g.fillStyle='#b5d681';g.fill(new Path2D('M0 146Q39 46 202 60Q299 51 332 112V206H0Z'));
           g.fillStyle='#9ecd79';g.fill(new Path2D('M0 133Q168 75 332 144V206H0Z'));
           g.fillStyle='#fbe9b1';g.fill(new Path2D('M179 75Q247 95 187 122Q161 141 281 206H208Q118 141 173 117Q237 95 179 75'));
           const q=rig.motion({move:'wave'},.54);q.mood='';
           actor(g,'i',49,198,.5,q);
           g.save();g.translate(91,64);
           const group=nounView(g,key);g.restore();
           if(group)return;
           const far=key==='that'||key==='those',n=['these','those'].includes(key)?2:1;
           for(let i=0;i<n;i++){
             const x=(far?208:134)+i*(far?52:79),y=far?63:158;
             g.fillStyle='#56954354';g.beginPath();g.ellipse(x,y+(far?20:32),far?25:39,5,0,0,Math.PI*2);g.fill();
             g.save();g.translate(x,y);rig.symbol(g,'ball',far?41:67);g.restore();
           }
         }
         return;
       }
       if(showing!==person)return;
       const key=b?.dataset.orb||'i',name=key==='plural'?'we':key;
       if(peek.dataset.name===name)return;
       peek.dataset.name=name;peek.replaceChildren();
       if(['i','we','they','he','she','you'].includes(name))figure(peek,name);
       else if(name==='there'||name==='here')viewpoint(peek,name,true);
     };
     // Open around the pressed circle. Never move the control under the finger.
     function open(b){
       if(showing||![person,stuff,q].includes(b))return;
       showing=b;
       if(b===person||b===stuff)peek=el(canvas,'div','story-peek'+(b===stuff?' stuff-peek':''));
       for(const n of defaults)n.toggleAttribute('hidden',n!==b);
       canvas.classList.add('expanded');b.classList.add('pressed-hub');
       // A circle in physical pixels, centred on the original I/It target.
       // Using the same percentage on a tall board turns a 45° flick into a
       // near-vertical path and places the lower choices under the thumb.
       let pts=[[24,16],[46,26],[53,50],[46,74],[24,84],[10,70],[7.5,50],[10,30]];
       if(b!==q){
         const w=canvas.clientWidth,h=canvas.clientHeight,y=parseFloat(b.style.top);
         const r=(Math.min(w/2,h*Math.min(y,100-y)/100)-5)/1.35;
         flickRadius=r*.76;
         const size=Math.round(Math.min(Math.max(44,r*.69),r*.75));
         canvas.style.setProperty('--subject-size',size+'px');
         canvas.classList.add('subject-dial');
         pts=arrows.map((_,i)=>[50+100*r*Math.sin(i*Math.PI/4)/w,y-100*r*Math.cos(i*Math.PI/4)/h]);
       }
       const thingsMenu=['that','the','物','a','this','these','複数','those'].map(k=>(x,y)=>spot(x,y,k,k==='a'?'a / an':k,()=>{
         if(k==='複数'){sub('multiples');return}
         if(k==='物'){sub('things');return}
         if(!['a','the'].includes(k)&&keys.get(k))pick(k);else{det=k;sub('things')}
       },'orb-mini',b=>pointAt(b,k)));
       dial=petals(b===person?people:b===q?whItems:thingsMenu,pts);
       origin=spokes(parseFloat(b.style.left),parseFloat(b.style.top),dial);
       message(b===q?'疑問詞を選ぶ　そのまま離すと have':b===person?'そのままで I　上は you　左は複数':'そのままで It　下は this　上は that');
     }
     tab.open=b=>{
       if(b===be||b===action)return;
       if(b===q||b===person||b===stuff)open(b);
     };
     tab.close=()=>{
       if(!showing)return;
       for(const n of defaults)n.removeAttribute('hidden');
       showing.classList.remove('pressed-hub');

       canvas.classList.remove('expanded','subject-dial');canvas.style.removeProperty('--subject-size');
       for(const n of dial)if(n){tab.buttons.delete(n);n.remove()}
       peek?.remove();peek=null;origin.remove();showing=null;dial=null;message(intro);
     };
     tab.flick=(base,dx,dy,hit,p,up)=>{
       if(showing){
         // A short flick starts wherever the finger touched the large
         // character. Only a longer drag aims directly at a visible target.
         if(hit&&dial.includes(hit)&&(base===q||Math.hypot(dx,dy)>=flickRadius))return hit;
         return dial[dir(dx,dy)]||null;
       }
       if((base===be||base===action)&&Math.hypot(dx,dy)>22){
         if(hit===person||hit===stuff)return hit;
       }
       return hit;
     };
     tab.pass=(from,to)=>{
       if((from===be||from===action)&&to===person){
         choosePrefix(from.dataset.orb);ui.next('you');
         return true;
       }
       return false;
     };
   }
   function body(where,pose='idle'){
     where.replaceChildren();
     if(m.q?.wh==='subj'){
       // Keep the same hands and feet targets without giving Who a face.
       const silhouette=figure(where,'i'),g=silhouette.getContext('2d');
       g.globalCompositeOperation='source-in';g.fillStyle='#688aba';g.fillRect(0,0,300,360);
       g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.font='bold 88px sans-serif';g.textAlign='center';
       g.fillText('?',150,114);return;
     }
     if(human&&d?.wardrobe?.subj.some(Boolean)){
       const ctx=picture(where,'orb-face',300,360).getContext('2d');
       const attitude=pose==='idle'?rig.pose('idle',0):rig.mood(pose,1);
       d.cast.forEach((name,i)=>{
         const multi=d.cast.length>1,spec=d.wardrobe.subj[i],scale=multi?.8:.98;
         ctx.save();ctx.translate(multi?(i?215:78):148,344);ctx.scale(scale,scale);
         for(const part of ['back','front'])paintPerson(ctx,name,attitude,part,spec);
         ctx.restore();
       });
     }else if(human)figure(where,who,pose);
     else if(m.subj==='p:it'&&pose==='idle')object(where,'ball');
     else property(where,subjectTraits(m.subj).subject,pose==='idle'?'':pose);
   }
   function property(where,name,word){
     const c=picture(where,'orb-face',230,190);
     drawProperty(c.getContext('2d'),c.width,c.height,name,word);
   }
   function applyModal(id){
     const old=m.modal||null;
     if(old===id)return;
     edit(()=>setBarModal(m,id),id&&!m.pred?'modal':'edit',id||'');
   }
   function pickFirst(id){
     // Until a subject is chosen this is a sentence prefix, not an edit
     // to a hidden dummy subject. Undo can restore the pending question.
     prefix=id||'';
     if(id)scene.speak('cue',null,id);
     sub(!id&&ask?'aux':'');
   }
   function launch(x,y,before=false){
     const value=before?prefix:m.modal;
     const b=at(btn(canvas,'mw-bubble',isWheelModal(value)?value:'助動詞'),x,y);
     b.setAttribute('aria-label',before?'助動詞から質問する':'助動詞を選ぶ');
     bindModalWheel(b,m,guard(before?pickFirst:applyModal),{before,ask,value});
   }
   function frameLauncher(parent,x,y,before=false,chest=false){
     const b=btn(parent,chest?'orb-choice orb-chest mw-frame':parent===canvas?'mw-frame mw-float':'mw-frame',chest?null:'慣用句');
     b.setAttribute('aria-label',before?'慣用句で質問':chest?(human?'胸':'絵の下側')+'・慣用句を選ぶ':'慣用句');
     if(parent===canvas)at(b,x,y);
     if(before){
       bindModalWheel(b,{...m,q:question(),modal:pendingFrame(prefix)||null},guard(id=>{
         queueFrame(id,scene);
         sub(!id&&ask?'aux':'');
       }),{frames:true,before:true});
       return;
     }
     bindModalWheel(b,m,guard(id=>{
       // A frame modifies the current clause, never a pending dictionary row.
       const needsVerb=!m.pred||SB.beDef;
       edit(()=>{
         if(SB.beDef){m.pred=null;SB.beDef=false}
         SB.pend=null;
         setBarModal(m,id,true);
       },needsVerb?'modal':'edit',id?MD(id).en:'');
       if(id&&needsVerb)sub('verbs');
     }),{frames:true});
     return b;
   }
   function bodyTargets(person,bodyY){
     const icon=person.querySelector('canvas');
     if(!icon)return;
     const head=at(btn(canvas,'orb-choice orb-head',null),50,bodyY);
     head.dataset.head='1';head.setAttribute('aria-label',(human?'頭':'絵の上側')+'・助動詞を選ぶ');
     bindModalWheel(head,m,guard(applyModal));
     const chest=frameLauncher(canvas,50,bodyY,false,true);
     el(head,'span','orb-callout','助動詞').setAttribute('aria-hidden','true');
     el(chest,'span','orb-callout torso','慣用句').setAttribute('aria-hidden','true');
     function locate(){
       const group=d?.cast?.length>1;
       const scale=Math.min(icon.clientWidth/icon.width,icon.clientHeight/icon.height);
       const neck=rig.pose('idle',0).neck[1],size=group?.82:.99;
       const center=human?344+(neck-44)*size:icon.height*.33;
       const heart=human?344+(neck+43)*size:icon.height*.67;
       const gap=Math.max(44,(heart-center)*scale);
       const top=((center+heart-icon.height)*scale-gap)/2;
       const width=Math.min(canvas.clientWidth*.39,Math.max(46,(human?(group?254:113):icon.width*.63)*scale));
       for(const [button,dy] of [[head,top],[chest,top+gap]]){
         button.style.top='calc('+bodyY+'% + '+dy+'px)';
         button.style.width=width+'px';
         button.style.height=(gap-1)+'px';
       }
     }
     locate();
     if(typeof ResizeObserver!=='undefined'){
       measureHeads=new ResizeObserver(locate);measureHeads.observe(icon);
     }
   }
   function verbs(){
     if(page==='verbs'||page==='feet'||page==='hands'){
       const feet=page==='feet',hand=page==='hands';
       const hint=feet?'足の動き　右は kick':hand?'手の動き　右は give':
         prefix==='ing'?'進行中の動きを選ぶ':human?'中央からフリック　手や足もタップできます':'中央から動きを選ぶ';
       message(hint);
       const person=spot(29,50,'body',null,()=>sub(''),'orb-body orb-offset');
       person.setAttribute('aria-label','have・be・do に戻る');
       person.dataset.skip='1';body(person);
       if(!human)person.classList.add('orb-thing');
       if(human){
         for(const [key,name,y] of [['hands','手',51],['feet','足',61]]){
           const area=spot(29,y,'part-'+key,name,()=>sub(key),'orb-part');
           area.setAttribute('aria-label',name+'の動き');
           area.dataset.end='1';area.setAttribute('aria-pressed',String(page===key));
         }
       }
       const hub=spot(50,50,'do','do',()=>{},'orb-do red');
       const shortcuts=feet?legs:hand?hands:human?actions:m.subj==='p:it'?['fly','arrive','go','work','fall down','rain','come','snow']:['go','arrive','move','stop','fall down','roll','come','turn'];
       function previewVerb(k){
         const row=keys.get(k);
         message(row?k+'　'+row.ja:hint);
         if(row&&motionKey(row.key,row.ja)){
           person.replaceChildren();
           art(person,row);
           return;
         }
         if(!human||m.q?.wh==='subj')return;
         if(!Object.prototype.hasOwnProperty.call(ui.previews,k)){body(person);return}
         person.replaceChildren();
         const c=picture(person,'orb-face',300,360),g=c.getContext('2d');
         ui.previewPic(g,mood,k,ui.previews[k],k==='kick'?101:125,338,.94,d?.wardrobe?.subj[0]);
       }
       ring(hub,shortcuts.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini'):null),()=>keys.has('do')?pick('do'):shelf(),previewVerb);
       return;
     }
     message(human?'頭で助動詞　胸で慣用句':'絵の上側で助動詞　下側で慣用句');
     const y=subjectY;
     const bodyY=y<=50?y+(100-y)*.54:y*.46;
     const person=spot(50,bodyY,'body',null,()=>pick('be'),'orb-body orb-lead');
     person.style.height=(Math.max(y,100-y)*.73)+'%';
     person.setAttribute('aria-label',(d?.subj||'主役')+' の状態を選ぶ');
     body(person);
     bodyTargets(person,bodyY);
     const have=m.modal?null:spot(19,y,'have','have',()=>pick('have'),'aux gate');
     if(have)label(have,'持つ');
     const be=spot(50,y,'be','be',()=>pick('be'),'small-be gate');
     if(y===23||y===77)be.classList.add('subject-anchor');
     const act=spot(81,y,'do','do',()=>sub('verbs'),'aux gate');
     label(act,'動き');act.dataset.lead='1';
     spokes(50,y,[have,act]);
     // Only the three gates are choices. Horizontal gestures from be
     // move the subject, whereas direct taps select the adjacent gates.
     tab.flick=(base,dx,dy,hit)=>{
       if(base!==be&&base!==person)return hit;
       if(Math.abs(dx)>Math.abs(dy))return dx<0?slide:expressions;
       return hit;
     };
     const slide=spot(19,y,'slide','do',()=>sub('verbs'),'aux red swipe-tag');
     const expressions=spot(81,y,'idioms','熟語',()=>open('be-phrases'),'aux swipe-tag');
     for(const b of [slide,expressions]){
       b.dataset.skip='1';b.tabIndex=-1;b.setAttribute('aria-hidden','true');
     }
     tab.preview=b=>{
       canvas.classList.toggle('pull-left',b===slide);
       canvas.classList.toggle('pull-right',b===expressions);
     };
   }
   function feelings(){
     const traits=dataFor().traits,thing=traits.kind==='thing'&&m.q?.wh!=='subj';
     const title=traits.title+(traits.keys[0]?'　↑ '+traits.keys[0]:'');
     message(title);
     const hub=spot(50,50,'mood',null,()=>{},'orb-body middle');
     const center=keys.get(traits.default);
     hub.setAttribute('aria-label',center?.en||'一覧');
     function render(k){
       if(thing){hub.replaceChildren();property(hub,traits.subject,k)}
       else body(hub,k);
     }
     render(preview);
     const list=ring(hub,traits.keys.map(k=>(x,y)=>keys.has(k)?artBtn(keys.get(k),x,y,'orb-mini',null,
       thing?b=>property(b,traits.subject,k):null):null),
       ()=>center?pick(center):shelf(),k=>{
         if(preview===k)return;
         preview=k;render(k);message(k?k+'　'+keys.get(k).ja:title)
       });
     for(const b of list)if(b){
       b.dataset.end='1';
       // The art comes from be, but touch regions are ready immediately.
       b.style.setProperty('--from-x',(50-parseFloat(b.style.left))*.82+'cqw');
       b.style.setProperty('--from-y',(subjectY-parseFloat(b.style.top))*.82+'cqh');
     }
     spot(83,92,'ing','動き -ing',()=>{prefix='ing';select('V')},'tiny');
   }
   function objects(){
     if(page==='people'||page==='plural'){personMenu();return}
     field.classList.add('picking');showNative();
     const title=objectPrompt(m);
     const extra=paths().variants;
     // Allocate the grammatical links first. A demonstrative is a noun,
     // never the action that opens a new clause.
     const links=new Map();
     const reserve=(k,dirs,txt)=>{
       const i=dirs.find(d=>!links.has(d));
       if(i!==undefined&&extra[k])links.set(i,{k,txt});
     };
     reserve('clause',[2],extra.clause?.label);
     reserve(extra['vc-to']?'vc-to':'caus-to',[2,3],'to …');
     reserve('caus-bare',[3,5],'原形');
     reserve(extra['vc-ing']?'vc-ing':'caus-ing',[4],'…ing');
     const slots=[0,7,1,6,...[2,3,5].filter(i=>!links.has(i))];
     const points=[[50,18],[79,23],[86,44],[84,80],[50,87],[16,80],[12,49],[21,23]];
     const direct=!links.has(2)&&keys.get('that');
     const rows=dataFor().first.filter(r=>r.key!=='that').slice(0,Math.min(5,slots.length-(direct?1:0)));
     if(direct)rows.splice(4,0,direct);
     slots.length=rows.length;
     const targets=[];
     let shown=null;
     rows.forEach((row,i)=>{
       const b=ray(artBtn(row,...points[slots[i]],'orb-mini',row.en,row.key==='that'?n=>pointAt(n,'that'):null),slots[i]);
       b.dataset.end='1';targets.push(b);
     });
     const hub=spot(50,50,'object','物',()=>select(role,'browse'),'tiny orb-object',n=>pointAt(n,'物'));
     hub.dataset.end='1';hub.dataset.via='hub';
     for(const [i,{k,txt}] of links){
       const a=extra[k],link=k==='clause'&&txt.startsWith('that');
       field.classList.add('object-options');
       const b=spot(...points[i],'go-'+k,(k.startsWith('caus-')?'人＋':'')+txt,()=>use(a),'object-link'+(link?' that-link':''));
       if(link){b.replaceChildren();pointAt(b,'that');el(b,'b','','that');b.setAttribute('aria-label',txt)}
       ray(b,i);b.dataset.end='1';
       if(a===paths().best)b.classList.add('predicted');slots.push(i);targets.push(b);
     }
     tab.after=(dx,dy,hit,p,up)=>up&&hit===hub&&dy>30?targets[0]:hit;
     message(title+'　上は '+(rows[0]?.en||'物'));
     tab.flick=(base,dx,dy,hit)=>{
       if(base!==hub)return targets.includes(hit)?hit:dy>15?base:hit;
       if(targets.includes(hit))return hit;
       return targets[slots.indexOf(dir(dx,dy))];
     };
     // Draw a tentative item with the actual rig. Never write it to the sentence.
     tab.preview=b=>{
       const row=rows[targets.indexOf(b)];
       if(shown===row)return;
       shown=row;
       message(row?row.en+'　'+row.ja:title+'　上は '+(rows[0]?.en||'物'));
       if(!d?.rig)return;
       const item=row&&labParts.prop(row.key);
       if(!item){scene.preview(d,stage);return}
       const {model}=d;
       const m={...model.scenes.m,obj:row.en,item,pending:false};
       scene.preview({...d,identity:d.identity+'|try:'+row.key,focus:'obj',
         model:{...model,scenes:{...model.scenes,m}}},stage);
     };
   }
   function recipient(){
     if(page==='people'||page==='plural'){personMenu();return}
     message(keys.has('you')?'誰に？　上は you　右は him':'誰に渡す？');
     field.classList.add('receiving');showNative();
     const hub=spot(50,50,'recipient','人',()=>sub('people'),'tiny orb-object');
     hub.dataset.via='hub';
     const list=[];
     for(const [i,key,x,y] of [[0,'you',50,18],[1,'her',78,23],[2,'him',82,49],[7,'them',22,23],[6,'us',12,49],[4,'me',50,keys.has('you')?83:18]]){
       const row=keys.get(key);if(!row)continue;
       list[i]=ray(artBtn(row,x,y,'orb-mini',null,b=>figure(b,({him:'he',her:'she',us:'we',them:'they',me:'i'})[key]||key,'',true)),i);
     }
     tab.flick=(base,dx,dy,hit)=>base===hub?(list.includes(hit)?hit:list[dir(dx,dy)]):hit;
   }
   function places(){
     const visible=row=>row.en;
     const targets=p=>entries.filter(row=>visible(row).toLowerCase().startsWith(p+' '));
     const spatial=['in','at','on','by','near','under','over','behind','between','next to','in front of','outside','inside','around','above','below','beside','across'];
     const motion=['to','into','through','out of','toward','from','onto','past','along'];
     const ways=(isMotion?[...motion,...spatial]:[...spatial,...motion]).filter(k=>targets(k).length);
     field.classList.add('placing');
     const path=route||'choose';
     const area=picture(canvas,'orb-path',720,440);
     const g=area.getContext('2d');
     function renderPath(drag){
       g.clearRect(0,0,720,440);
       if(route&&!drag)relation(g,route,360,220,650,1);else travel(g,{x:0,y:0,w:720,h:440,prep:path,drag,phase:1});
     }
     renderPath();
     if(route){
       message(route+'　'+(labParts.space[route]||'')+'　何を基準にする？');
       const rail=el(canvas,'div','orb-targets');
       targets(route).sort((a,b)=>Number(/the box$/.test(b.en))-Number(/the box$/.test(a.en))).forEach(row=>{
         const en=visible(row).slice(route.length+1);
         const b=btn(rail,'',null,()=>pick(row));b.dataset.orb=en;
         if(labParts.prop(en)==='box')object(b,'box');
         else {illustrateChoice(b,en);if(!b.querySelector('canvas,span'))el(b,'small','',row.ja)}
         el(b,'b','',en);
       });
       return;
     }
     message(isMotion?'球を枠の中へ。通り抜けると through':'どこと、どうつながる？');
     const rail=el(canvas,'div','orb-ways');
     function use(p){if(ways.includes(p)){route=p;scene.speak('cue',null,p);redraw()}else shelf()}
     for(const p of ways){
       const b=btn(rail,'',p,()=>use(p));b.dataset.orb=p;
       relationPreview(b,p);label(b,labParts.space[p]||'');
     }
     if(ready&&paths().variants.prep)btn(rail,'','ほかの前置詞',()=>open('place-prep'));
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
   let menu;
   function paths(){
     if(!menu){
       const list=continuations(m,{select,show:open,ready,clause});
       menu={list,...pathsFor(target,d||{model:{parts:[]}},list,focus,clause)};
       if(clause!=='m'){
         const id=editor(m,clause);
         const actions=continuations(m,{select,show:open,ready});
         for(const a of actions)if(a.key===id||a.key==='remove-'+clause)menu.variants[a.key]=a;
       }
     }
     return menu;
   }
   function use(a){
     if(a.go)a.go();
     else if(a.apply)edit(a.apply,'edit','',true);
     else open(a.key);
   }
   function done(){
     showNative();
     if(!d||!ready){message('絵や帯をタップして変更');return}
     const {primary,label:pos,role:current}=paths();
     field.classList.add('routed');
     if(!primary.slice(0,2).some(Boolean)&&!primary[7])field.classList.add('open-north');
     if(primary[6])field.style.setProperty('--west','17%');
     if(primary[2])field.style.setProperty('--east','18%');
     const source=panel.querySelector('[data-lab-key="'+clause+'.'+current+'"]');
     source?.classList.add('route-source');
     const gloss=el(help,'span','');
     if(scopes.length>1){
       help.classList.add('scope-head');switcher(gloss);
     }else{
       const actions=btn(help,'',pos+'から ▾',()=>open('next'));
       actions.setAttribute('aria-label',pos+'からつながる表現の一覧');
       help.prepend(actions);
       gloss.textContent='絵をタップ・フリック';
     }
     const points=[[50,10],[83,10],[90.6,47],[83,90],[50,90],[17,90],[9.4,47],[17,10]];
     const targets=primary.map((a,i)=>{
       if(!a)return null;
       const region=i===2||i===6?'flank':i>=3&&i<=5?'south':'north';
       const b=spot(...points[i],'go-'+a.key,null,()=>use(a),'ray '+region);
       b.dataset.end='1';b.dataset.direction=i;
       b.setAttribute('aria-label',arrows[i]+' '+a.label+' '+a.short);
       if(['rel','clause'].includes(a.key)&&a.short?.startsWith('that'))b.classList.add('that-link');
       if(b.classList.contains('that-link')){pointAt(b,'that');el(b,'i','',arrows[i]);el(b,'b','','that');return b}
       artCue(b,a.key);
       const name=a.short.replace(/^(most|more) .+$/,'$1 …').replace('when / if …','when / if');
       el(b,'i','',arrows[i]);el(b,'b',name.length>8?'dense':'',name);
       return b;
     });
     tab.preview=b=>{
       const a=primary[targets.indexOf(b)];
       if(scopes.length>1)return;
       gloss.textContent=a?a.label+(a.example?'　'+a.example:''):'絵をタップ・フリック';
     };
     // Capture on the disposable field. The native stage survives redraws,
     // so attaching another listener to that stage on every edit would leak.
     function aim(dx,dy,e){
       const hit=tab.hit({x:e.clientX,y:e.clientY});
       return Math.hypot(dx,dy)<19?null:hit||targets[dir(dx,dy)];
     }
     function bind(node,filter,tap){
       gesture(field,node,guard,{filter,
         start:()=>field.classList.add('discover'),
         move:(x,y,e)=>tab.light(aim(x,y,e)),
         cancel:()=>{field.classList.remove('discover');tab.light(null)},
         end:(x,y,e)=>{
           if(!field.isConnected)return;
           const target=aim(x,y,e);
           field.classList.remove('discover');
           tab.light(null);
           if(target)use(primary[targets.indexOf(target)]);
           else if(Math.hypot(x,y)<19)tap(e);
         }
       });
     }
     bind(field,e=>stage.contains(e.target),e=>{
       stage.querySelector('canvas')?.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:e.clientX,clientY:e.clientY}));
     });
     if(source&&current!=='verb')bind(source,null,()=>source.click());
   }
   function form(k){
     const id=(m.tense.startsWith('past')?'past':m.tense.startsWith('fut')?'fut':'')+k;
     if(allowedTenses(m,{kind:'main'}).includes(id)){edit(()=>{m.tense=id});if(ready)select('more')}
     else toast('この形は今の文では使えません');
   }
   const methods={S:start,V:verbs,C:feelings,O:objects,R:recipient,P:places,more:done};
   function follow(){
     field.dataset.board='follow';
     const box=el(field,'div','follow-content');
     // A panel only changes the sentence on a committed choice.
     function apply(fn,spoken,text){
       const key=sheet;
       const id=key.startsWith('caus-')?'caus':
         key.startsWith('wh-')||['vc-to','vc-ing','adj-to','adj-ing','clause'].includes(key)?'comp':
         ['conj','rel','purpose'].includes(key)?key:'';
       edit(()=>{
         fn();
         if(id&&m.subs[id]?.c)setScope(id);
         else if(key.startsWith('mdeg')||key==='adv-intens')focus='manner';
         else if(key.startsWith('degree')||key==='intens')focus='state';
         else if(['prep','first-prep','place-prep'].includes(key)||key.startsWith('link-')){
           focus=key==='place-prep'?'place':target.prepObj?'sobj':Object.keys(target.phrases||{}).at(-1)||'sobj';
         }else focus=({sobj:'sobj',with:'with',freq:'freq',sadj:'subj',oadj:'obj'})[key]||'';
       },spoken,text,true);
     }
     if(sheet==='phrases'||sheet==='be-phrases'){
       message('熟語・慣用句');
       phrases(box,{m,commit,edit:apply,select,guard,focus:sheet==='be-phrases'?'be':''});
       return;
     }
     function cards(actions,grid=el(box,'div','follow-actions')){
       for(const a of actions){
         const b=btn(grid,'',a.label,a.go||(a.apply?()=>apply(a.apply):()=>open(a.key)));
         artCue(b,a.key);if(a.example)el(b,'small','',a.example);
         b.dataset.follow=a.key;
       }
     }
     if(sheet==='dict'){
       message('どの役割の言葉を探す？');
       const dict=[['S','主役'],['V','動き・状態'],[v?'O':'C',v?'目的語':'ようす'],['P','場所・方向'],['T','時間'],['M','副詞'],['L','はじめに']];
       cards(dict.filter(([k])=>clause!=='m'?['P','T','M'].includes(k):k!=='O'||v.fr==='tr'||v.fr==='both').map(([key,label])=>({key,label,go:()=>select(key,'dict')})));
       return;
     }
     const {variants,directions,label:pos,word}=paths();
     if(sheet==='related'){
       message(pos+'の例文');box.classList.add('related');
       related(box,paths(),ui.api);return;
     }
     if(sheet==='place-prep'&&variants.prep){
       message('場所を表す前置詞');variants.prep.open(box,apply,null,'place');return;
     }
     const choice=variants[sheet];
     if(choice?.open){
       message(choice.label);
       if(sheet==='prep')choice.open(box,apply,initialPrep);else choice.open(box,apply);
       if(sheet==='clause'&&v?.fr==='cl'&&!m.subs.comp){
         const alt=['object','vc-to','vc-ing','wh-how'].map(k=>variants[k]).filter(Boolean);
         if(alt.length){
           const group=el(box,'div','next-options');box.prepend(group);
           for(const a of alt)btn(group,'',a.label,()=>use(a)).dataset.suggest=a.key;
         }
       }
       if(sheet==='sobj'&&d&&box.querySelector('.follow-rows')){
         field.classList.add('gallery','complements');showNative();
         const input=box.querySelector('input');
         if(input){input.placeholder=choice.label+'　検索';help.replaceChildren(input)}
         const rail=box.querySelector('.follow-rows');rail.classList.add('story-rail');
         field.append(rail);box.remove();advanceRail(rail);
       }
       return;
     }
     // Keep the living scene and speech controls in place. The strip is
     // scrollable in its own right, outside the flick recognizer.
     box.remove();field.classList.add('gallery');showNative();
     const chips=el(help,'div','part-select');
     for(const p of parts){
       if(p.cl!==clause||!['subj','verb','state','obj','iobj','place','sobj','time','freq','manner','with'].includes(p.role))continue;
       const chip=btn(chips,'',p.en,()=>{focus=p.role;sheet=backSheet='';redraw()},paths().role===p.role);
       if(paths().role===p.role)chips.scrollLeft=chip.offsetLeft+chip.offsetWidth;
     }
     if(word)btn(help,'related-search','例文',()=>open('related')).setAttribute('aria-label',word+' の例文');
     const rail=el(field,'nav','story-rail');
     rail.setAttribute('aria-label','絵でつづきを選ぶ');
     const ordered=new Set(paths().ordered);
     if(clause!=='m'&&variants['remove-'+clause])ordered.add(variants['remove-'+clause]);
     for(const a of ordered){
       const b=btn(rail,'',null,()=>use(a));
       b.dataset.follow=a.key;
       if(a===paths().best)b.classList.add('predicted');
       b.setAttribute('aria-label',[a.label,a.example].filter(Boolean).join(' '));
       artCue(b,a.key);
       el(b,'b','',a.key==='first-prep'?a.short:a.label);
       if(a.example&&a.key!=='first-prep')el(b,'small','',a.example);
       else if(a.key==='first-prep')el(b,'small','',a.example);
     }
     advanceRail(rail);
   }
   function advanceRail(rail){
     const [prev,next]=pageArrows(field,d=>{
       if(rail.firstElementChild)rail.scrollLeft+=d*(rail.firstElementChild.offsetWidth+6)*2;
     });
     prev.classList.add('rail-next','rail-prev');next.classList.add('rail-next');
     const sync=()=>{
       if(rail.scrollLeft+2*rail.clientWidth>=rail.scrollWidth)rail.extend?.();
       prev.disabled=rail.scrollLeft<=2;
       next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
     };
     rail.onscroll=sync;sync();
   }
   if(sheet)follow();else methods[role]();
   if(ready){
     picturePlayer(panel,order=>{
       if(!stage.isConnected||sheet)select('more');
       scene.replay(order);
     });
   }
   const controls=el(panel,'div','orb-bar');
   ui.timeBar(controls,m);
   if(ready)panel.prepositionPicker=()=>paths().variants.prep?.open?
     p=>{show('prep',p);redraw()}:null;
   const foot=el(panel,'div','pic-footer');
   const prev=()=>{
     if(route){route='';redraw();return}
     if(page){if(page==='aux'||page==='question')ask='';sub('');return}
     if(prefix&&role==='S'){reset('S');redraw();return}
     if(role==='S'&&!m.subj){select('L','list');return}
     select(({V:'S',O:m.iobj?'R':'V',R:'V',C:'V',P:'more',S:'more',more:m.obj?'O':m.pred?.k==='s'?'C':'V'})[role]);
   };
   const phraseButton=()=>{
     if(clause!=='m'){
       if(paths().variants[editor(m,clause)])btn(foot,'','節を編集',()=>open(editor(m,clause)));
       return;
     }
     const cue=m.pred&&phraseCue(m);
     const b=btn(foot,'follow-phrase','熟語・慣用句',()=>open('phrases'));
     if(cue)el(b,'small','',cue);
     b.dataset.follow='phrases';
   };
   const nextButton=()=>{
     if(!sheet&&['more','O','R'].includes(role)&&!page){
       const {best,quick}=paths();
       const choices=quick.length?quick:[best];
       const multiple=choices.length>1;
       const row=multiple?el(panel,'nav','next-options'):foot;
       if(multiple){
         row.setAttribute('aria-label','次の候補');
         panel.insertBefore(row,foot);
       }
       for(const a of choices){
         if(!a||role==='O'&&a.key==='object'||role==='R'&&a.key==='receiver')continue;
         const text=a.prep?a.prep+' …':a.key==='adj-to'||a.key==='purpose'?'to ＋ 動詞':a.key==='object'?'何を？':a.key==='receiver'?'誰に？':a.short;
         const shortcut=btn(row,a===best?'predicted':'',text,()=>use(a));
         shortcut.dataset.suggest=a.key;shortcut.setAttribute('aria-label','次の候補 '+text);
       }
     }
     btn(foot,'follow-next','つづき',()=>open('next')).dataset.follow='next';
   };
   if(sheet){
     btn(foot,'',backSheet?'‹ つづき':'‹ 絵に戻る',()=>open(backSheet));
     if(sheet!=='next'&&!backSheet)nextButton();
     if(ready&&sheet==='next')btn(foot,'pic-finish','完成 ✓',ui.finish);
   }else{
     if(ui.takeBack){
       const back=btn(foot,'orb-undo','↶ 戻す',ui.takeBack);
       back.setAttribute('aria-label','直前の選択を戻す');
     }
     if(role!=='more'&&(!ui.takeBack||(page&&!['verbs','hands','feet'].includes(page))||role==='P'))btn(foot,fresh&&!page&&!prefix?'pic-lead':'',fresh&&!page&&!prefix?'＋ はじめに':page?'前の円':'‹ 戻る',prev);

     if(role==='V'&&['verbs','feet','hands'].includes(page))frameLauncher(foot);
     if(role==='V'&&human&&['verbs','feet','hands'].includes(page)){
       if(ui.takeBack)btn(foot,'','前の円',prev);
       btn(foot,'feet','足の動き',()=>sub('feet')).dataset.orb='feet';
       btn(foot,'hands','手の動き',()=>sub('hands')).dataset.orb='hands';
       phraseButton();
     }else if(role==='V'||role==='C'){
       btn(foot,'pic-browse','絵で探す',()=>select(role,'browse'));phraseButton();
       if(role==='V'&&!ready&&paths().variants['noun-prep'])nextButton();
       if(ready){nextButton();btn(foot,'pic-finish','完成 ✓',ui.finish)}
     }else if(role==='O'||role==='R'||role==='more'){

       if(role==='O'&&!page){
         btn(foot,'','人を選ぶ',()=>sub('people'));
         if(v?.dt&&!m.iobj)btn(foot,'','誰に？',()=>select('R'));
       }
       if(role==='R')btn(foot,'','物から',()=>select('O'));
       if(role==='more')btn(foot,'pic-place','＋ 場所',()=>select('P'));
       phraseButton();nextButton();
       if(ready)btn(foot,'pic-finish','完成 ✓',ui.finish);
     }else if(ready){
       btn(foot,role==='P'?'':'pic-place',role==='P'?'場所一覧':'＋ 場所',()=>role==='P'?shelf('P'):select('P'));
       nextButton();btn(foot,'pic-finish','完成 ✓',ui.finish);
     }else{
       btn(foot,'pic-browse','絵で探す',()=>select(role,'browse'));
       if(role==='S'&&prefix&&!isWheelModal(prefix)&&!pendingFrame(prefix))btn(foot,'','物を選ぶ',()=>sub('things'));
     }
   }
   if(ready){
     mountNativeBars(controls,{m,edit,guard,applyModal,redraw});
     btn(top,'pic-read','読上げ',()=>scene.speak('manual',d));
   }else{
   const tools=el(controls,'div','orb-tools');
   for(const [name,key] of [['× 否定','neg'],['? 疑問','q'],['受身','passive']]){
     const b=btn(tools,'',name,()=>edit(()=>{m[key]=key==='q'?(m.q?null:{wh:null}):!m[key]}),m[key]);
     b.disabled=key==='passive'?!passOk(m):m.type==='imp'&&key==='q';
   }
   if(m.pred){
     const mods=btn(tools,'mw-trigger',isWheelModal(m.modal)?m.modal:'助動詞');
     mods.setAttribute('aria-label','助動詞を選ぶ');
     bindModalWheel(mods,m,guard(applyModal));
   }
   if(parts.length)btn(tools,'','読上げ',()=>scene.speak('manual',d));
   else btn(tools,'','試聴',()=>scene.speak('test',null,'I am happy.'));
   }
   composeStage({panel,foot,top,field,controls,btn,ready,role,page,sheet,fresh,ask,prefix});
   // Measure after the footer is mounted. Reusing the same stage may leave
   // ResizeObserver silent when the final box is the same size as before.
   if(d&&stage.parentNode===field){
     const localFocus=role==='more'&&(focus||clause!=='m'&&'verb');
     scene.preview(localFocus?{...d,focus:localFocus}:d,stage);
   }

 }
 return {draw,reset,afterPick,questionsFor,show,onPart,scope,setScope,
   menu:()=>({clause:scope().key,page,prefix,ask,route,det,subjectY,sheet,initialPrep,backSheet,focus}),
   restore:state=>{setScope(state.clause||'m');({page,prefix,ask,route,det,subjectY,sheet,initialPrep,backSheet,focus}=state)},
   cancel(){measureHeads?.disconnect();stroke.cancel()},dispose(){closeModalWheel();measureHeads?.disconnect();stroke.dispose()},supports:(role,m)=>['S','V','C','R','O','more','P'].includes(role)&&!SB.pend&&m.type==='normal'};
}
