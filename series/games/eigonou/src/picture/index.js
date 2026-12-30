import {animateChoice} from './verbSlot.js';
import {arrows,swipe,turn} from './paging.js';
import {createAssembly} from './assembly.js';
import {mountDictionary} from './dictionary.js';
import {concept} from "./concept.js";
import {swatch,sketch} from './paper.js';
import {composeStage} from './storybook.js';
import {mountNativeBars} from './nativeBars.js';
import './picture.css';
import {createTimeline} from './tenses.js';
import {createOrbit,pointAt} from './orbit.js';
import {exampleHeads} from '../words.js';
import {playExc, loadPlay, fillC} from '../playsent.js';
import {labExamples} from './examples.js';
import {ENV} from '../env.js';
import {APP, snapshot, undo} from '../play.js';
import {SB, sbM, sbDraw, sbDo, sbOpen, sbReset} from '../slot.js';
import {LEX, sentenceComplete, predV, predS} from '../engine.js';
import {toast} from '../common.js';
import {labParts, conceptForDraft, draftFocus} from './meaning.js';
import {rig} from './rig.js';
import {profile,paintPerson} from './identity.js';
import {illustrateChoice} from './miniature.js';
import {stateArt} from './stateArt.js';
import {ribbon} from './ribbon.js';
import {picturePlayer} from './ink.js';
import {cleanDegree} from './degree.js';
import {cleanClause} from './clauses.js';
import {subjectTraits} from './traits.js';
import {drawProperty} from './property.js';
import {labPaint} from './paint.js';
import {labSenses} from './senses.js';
import {createScene} from './scene.js';
import {options, choose, nextRole, roleName, slotRole, slotKey, search, verb} from './choices.js';

const symbols={eat:'🍴',drink:'🥤',sleep:'💤',jump:'↟',swim:'🏊',talk:'💬',listen:'👂',say:'💬',look:'👀',want:'💭',hear:'👂',write:'✍️',read:'📖',be:'☺',see:'👀',love:'❤️',think:'💭',give:'🎁',go:'➜',goals:'🥅',stone:'🪨',pebble:'🪨',can:'🥫',play:'🎯',study:'📖',happy:'😊',busy:'⏰',hungry:'🍽️',fine:'😃',friend:'👋',teacher:'🧑‍🏫',mother:'👩',father:'👨',school:'🏫',buy:'🛍️',watch:'👀',cook:'🍳',boy:'👦',girl:'👧',people:'👥'};
function element(parent,tag,cls,content){
 const node=document.createElement(tag);node.className=cls;
 if(content!=null)node.textContent=content;
 parent.append(node);return node;
}
function button(root,cls,label,fn,pressed){
  const b=element(root,'button',cls,label);b.type='button';b.onclick=fn;
  if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
  return b;
}
const labels={kick:'蹴る',give:'渡す',hold:'持つ',be:'ようすを選ぶ'};
const previews={walk:.21,run:.17,kick:.56,hold:.61,give:.47,jump:.49,dance:.235,sit:.83,'stand up':.84};
function previewPic(g,who,action,ph,x,y,z,spec){
 const item=action==='kick'?'ball':action==='give'?'flower':'book';
 const airborne=action==='jump'||action==='dance',chair=action==='sit'||action==='stand up';
 const pose=airborne||chair?rig.motion({move:action.split(' ')[0],icon:airborne?'jump':'chair'},ph):rig.pose(action,ph,item,false);
 g.save();g.translate(x,y);
 if(airborne)z*=.86;
 g.scale(z,z);
 if(airborne){
   g.fillStyle='#bea27066';g.beginPath();g.ellipse(0,-2,64,9,0,0,7);g.fill();
   g.strokeStyle='#df8322';g.lineWidth=9;g.lineCap='round';g.stroke(new Path2D('M-65 -30L-77 -64M57 -33L72 -64'));
 }
 if(chair){
   g.fillStyle='#b0713c';g.fillRect(-71,-77,115,16);g.fillRect(-71,-170,15,167);g.fillRect(27,-68,14,65);
 }
 paintPerson(g,who,pose,'back',spec);
 if(action==='kick')sketch(g,'⚽',144,-29,83,ph);
 if(action==='give'||action==='hold'){
   const [x,y]=pose.arms[1].p[2];sketch(g,action==='give'?'🌼':'📖',x+14,y-33,89,ph);
 }
 paintPerson(g,who,pose,'front',spec);g.restore();
}
export function mountPicture(root){
 let scene,previous,mode='first',role=null,offset=0,query='',group=null,
   cache=null,disposed=false,slot,inCommit=false,err=false,oldSentence=null;
 const enabled=()=>!disposed&&ENV.editor?.mode==='picture';
 const orbit=createOrbit();
 const assembly=createAssembly();
 const timeline=createTimeline(root,()=>draw(slot,true),edit);
 function edit(fn,spoken='edit',text='',advance=false){
   const step=remember();inCommit=true;
   try{sbDo(fn)}finally{inCommit=false}
   rememberDone(step);cache=null;if(advance)reset(nextRole());draw(slot,true);scene?.speak(spoken,previous,text);
 }
 // Keep a little UI context alongside the native undo stack. A shortcut
 // that makes two slot mutations is still one choice for the learner.
 const steps=[];
 const slotMemory=()=>JSON.stringify({np:SB.np,pend:SB.pend,beDef:SB.beDef,bd:SB.bd,r:SB.r,sub:SB.sub,nxt:SB.nxt});
 function remember(){
   return {value:snapshot(),size:APP.hist.length,role,mode,menu:orbit.menu(),
     slots:slotMemory()};
 }
 function rememberDone(step){
   if(snapshot()===step.value&&step.slots===slotMemory())return;
   step.top=APP.hist.length;
   step.model=APP.S.main;
   steps.push(step);if(steps.length>18)steps.shift();
 }
 function canUndo(){
   const step=steps[steps.length-1];
   return step&&step.model===sbM()&&step.top===APP.hist.length;
 }
 function takeBack(){
   if(!canUndo())return;
   const step=steps.pop();
   scene?.stopVoice();
   inCommit=true;
   try{
     APP.hist.length=step.size;APP.hist.push(step.value);
     Object.assign(SB,{beDef:false,pend:null,nxt:null,sub:null,bd:null},JSON.parse(step.slots));
     undo();
   }finally{inCommit=false}
   if(steps.length)steps[steps.length-1].model=sbM();
   cache=null;reset(step.role,step.mode);
   orbit.restore({...step.menu,sheet:'',backSheet:''});draw(slot,true);
 }
 const thumbnails=new Map();
 const stage=document.createElement('div');stage.className='pic-stage';
 const examples={
   index:exampleHeads,
   entry:word=>ENV.core.useit.excOf(word),
   useEntry(word,row,replace=false){
     // Only a deliberate selection may replace a sentence. A late deep
     // link must leave any edits made while the dictionary loaded alone.
     if(disposed||APP.view!=='play'||!replace&&(APP.finished||sbM().subj||sbM().pred))return false;
     if(replace){
       steps.length=0;scene?.stopVoice();orbit.cancel();reset(null);
       cache=previous=oldSentence=null;APP.pictureOwner=APP.pictureClause=null;
     }
     SB.np={S:null,O:null,C:null};SB.r=SB.sub=SB.bd=SB.nxt=SB.pend=null;
     SB.beDef=false;APP.reelKey=APP.reelObjMemo=null;
     loadPlay(playExc({en:row.en,ja:row.ja,exc:row}));APP.excHead=word;sbDraw();return true;
   }
 };
 if(process.env.NODE_ENV==='lab-preview'){
   const p=new URLSearchParams(location.search),word=p.get('word')||p.get('motion');
   // Reproduce interaction reports with normal editable clauses. These
   // are not lesson entries. Opening one never marks a headword learned.
   const sample=p.get('scene');
   if(['jump','dad','hug'].includes(sample)){
     const jump=sample==='jump',wish=sample==='dad';
     const words=jump?[]:[{kind:'people',id:'lab_child',en:'the child',p:3,pl:0,ja:'子ども'}];
     const clause=fillC(jump?{subj:'p:i',pred:{k:'v',id:'jump'}}:
       {lead:wish?'d_probably':null,subj:'p:dad',pred:{k:'v',id:'hug'},useObj:true,obj:'p:lab_child',modal:wish?'feellike':null});
     queueMicrotask(()=>{if(!disposed&&!sbM().subj&&!sbM().pred&&!APP.finished)loadPlay({words,clause})});
   }else if(word)exampleHeads().then(rows=>rows.flat().includes(word)&&examples.entry(word))
     .then(row=>{if(row)examples.useEntry(word,row)}).catch(()=>{if(!disposed)toast('例文を読み込めませんでした')});
 }
 function leave(){
   assembly.clear();
   orbit.cancel();timeline.dispose();scene?.dispose();scene=null;
   slot?.classList.remove('picture-mode');slot?.querySelector('.pic-home')?.remove();
   root.querySelector('.eg-recover')?.remove();err=false;
   cache=previous=oldSentence=null;reset(null);
 }
 function replace(){
   leave();steps.length=0;
   if(slot)delete slot.dataset.adjust;
 }
 function failed(e){
   if(disposed||err)return;
   console.error('英文ラボ・絵の表示',e);
   err=true;
   queueMicrotask(()=>{
     if(disposed||!err||!enabled())return;
     scene?.dispose();scene=null;
     if(APP.view!=='play'){err=false;return}
     const panel=element(root,'div','eg-recover');
     element(panel,'p','','絵を表示できませんでした。文は残っています。');
     button(panel,'','もう一度表示',()=>{leave();if(APP.finished)guard(sync)();else sbDraw()});
     button(panel,'','最初から',()=>ENV.editor.start());
   });
 }
 function guard(f){return (...args)=>{if(!disposed)try{return f(...args)}catch(e){failed(e)}}}
 function reset(next,sub='first'){orbit.reset(next);role=next;mode=sub;query='';offset=0;group=null}
 function select(next,sub){
   // A switch between a circle and its word list is not a new sentence.
   const menu=orbit.menu(),same=next===role&&(sub||'first')!==mode;
   reset(next,sub);
   if(same)orbit.restore(menu);
   draw(slot,true);
 }
 function art(parent,row,viewRole=role){
   const role=viewRole;
   const key=row.key, motion=role==='V'&&Object.prototype.hasOwnProperty.call(previews,key);
   const who=row.person||({me:'i',him:'he',her:'she',us:'we',them:'they',you:'you'})[role==='R'?key:''];
   const identity=!who&&['S','O','R'].includes(role)&&row.ref?.startsWith('p:')&&!row.raw?.animal&&profile(row.en);
   const prop=/^(football|baseball|basketball)$/.test(key)?'':labParts.prop(key);
   const trait=role==='C'?subjectTraits(sbM().subj):null;
   const example=trait?.kind==='thing'&&trait.keys.includes(key);
   const expression=role==='C'&&rig.moods.includes(key)&&trait?.kind!=='thing';
   const figure=identity||who||motion||example||expression||['ball','box','apple','book','flower'].includes(prop);
   const box=element(parent,'span','pic-art');
   box.setAttribute('aria-hidden','true');
   if(role==='V')animateChoice(box,row,previous?.cast?.[0],!!previous?.subj&&!previous?.cast?.length);
   if(!figure){
     if(['V','M','C'].includes(role)){
       const c=document.createElement('canvas');c.width=170;c.height=110;
       if(concept(c.getContext('2d'),key,85,55,164,.86)){box.appendChild(c);return}
     }
     if(/\b(?:table|desk|fence|beak)s?$/.test(key)){
       illustrateChoice(box,key,'',row.raw);if(box.firstChild)return;
     }
     if(role==='V'&&key==='have'){illustrateChoice(box,key,'have');return}
     const sense=role==='V'?labSenses.get(key.split(' ')[0]):null;
     if(role==='V'&&['watch','show','see','make','live','find'].includes(key)){
       const c=document.createElement('canvas');c.width=192;c.height=136;
       const g=c.getContext('2d');
       const person=(previous?.cast[0]||'i').replace('Peer','');
       const pose=rig.motion({move:key,icon:key==='watch'?'eye':key==='make'?'tool':key==='find'?'lens':'hand'},.71);
       g.save();g.translate(49,99);g.scale(.69,.69);
       rig.person(g,person,pose,'head');g.restore();
       const prop=({watch:'📺',show:'🖼️',see:'🐦',live:'🏡',make:'🧱',find:'🔎'})[key];
       sketch(g,prop,143,78,98,.7);
       if(key==='see'||key==='watch'){
          g.strokeStyle='#138674';g.lineWidth=4;g.setLineDash([3,5]);
          g.beginPath();g.moveTo(82,73);g.lineTo(115,63);g.stroke();
       }
       box.appendChild(c);return;
     }
     const rawArt=({tv:'📺',movie:'🎬',video:'📹',show:'🎭',game:'🏟️'})[role==='O'&&verb()==='watch'?key:'']||(['S','O','R'].includes(role)&&row.raw&&labPaint.icon(row.en,row.raw))||(role==='C'&&stateArt(row.en,row.raw))||symbols[key]||labPaint.icon(key,row.raw)||labPaint.icon(key,sense)||({P:'📍',T:'🕒',V:'↗',R:'👤',S:'👤',M:'〰',C:'☺'})[role]||'◆';
     swatch(box,rawArt);
     return;
   }
   const person=motion||expression?(previous?.cast[0]||'i').replace('Peer',''):'';
   const outfit=previous?.wardrobe?.subj[0];
   const id=role+':'+key+':'+person+':'+(example?trait.subject:outfit?previous.subj:'');
   let img=thumbnails.get(id);
   if(!img){
     img=document.createElement('canvas');img.width=174;img.height=152;
     const g=img.getContext('2d');
     if(identity)previewPic(g,'i','idle',0,86,149,.439,identity);
     else if(example)drawProperty(g,174,152,trait.subject,key);
     else if(expression){g.translate(84,111);g.scale(1.03,1.03);paintPerson(g,person,rig.mood(key,1),'head',outfit)}
     else if(who){
       const group=labParts.cast('p:'+who);
       group.forEach((p,i)=>previewPic(g,p,'idle',0,group.length===1?87:i?124:50,149,group.length===1?.46:.422));
     }else if(motion)previewPic(g,person,key,previews[key],key==='kick'?60:key==='give'?70:84,143,.405,outfit);
     else rig.icon(g,174,152,prop,true);
     if(thumbnails.size>=40)thumbnails.delete(thumbnails.keys().next().value);
     thumbnails.set(id,img);
   }
   if(img.parentNode?.isConnected){const clone=img.cloneNode();clone.getContext('2d').drawImage(img,0,0);img=clone}
   box.append(img);
 }
 function dataFor(){
   const {key:cl,target:m}=orbit.scope(sbM());
   const key=[role,cl,m.subj,m.obj,m.iobj,m.pred?.id,m.link,m.tense,m.modal,SB.pend,SB.beDef,previous?.identity].join('|');
   if(!cache||cache.key!==key||cache.lex!==LEX)cache={key,lex:LEX,...options(role,m)};
   return cache;
 }
 function commit(row,selected=role){
   const old=previous,step=remember();
   if(selected==='S')root.querySelector('#slundo')?.remove();
   inCommit=true;
   try{
     const oldState=selected==='S'&&old?.state&&!SB.beDef&&predS(sbM());
     if(choose(selected,row,orbit.scope(sbM()).target)===false)return;
     orbit.afterPick(selected,row);
     const m=sbM();
     if(oldState&&!oldState.noun&&old?.sid!==m.subj&&m.pred?.k==='s'&&m.pred.id){
       const before=subjectTraits(old.sid),after=subjectTraits(m.subj);
       // Editing the subject keeps a compatible explicit state, but a new
       // type of subject should not inherit a human expression or vice versa.
       if((before.kind!==after.kind||before.keys.includes(oldState.en))&&!after.keys.includes(oldState.en)){
         SB.beDef=true;SB.np.C=null;m.pred={k:'s',id:null};
       }
     }
     cleanDegree(m,selected);cleanClause(m,selected);
   }finally{inCommit=false}
   cache=null;
   rememberDone(step);
   const next=nextRole();
   reset(selected==='R'&&!sbM().obj&&next==='R'?'O':next);
   if(row.needsSobj)orbit.show('sobj');
   else if(predV(sbM())?.fr==='cl'&&!sbM().subs.comp)orbit.show('clause');
   draw(slot,true);
   const afterModal=selected==='V'&&old?.modal&&!old?.word;
   scene?.speak(selected==='V'&&step.menu.prefix==='ing'?'ing':afterModal?'predicate':selected,previous,row.en);
   if(selected==='V'&&old?.identity===previous?.identity)scene?.replay();
 }
 function pictureWheel(panel){
   const {rows,first,shelves}=dataFor();
   const groups=shelves.slice();
   if(role==='O'){
     const members=rows.filter(r=>['this','that','these','those'].includes(r.key));
     if(members.length)groups.push({title:'これ・あれ',icon:'👉',members});
   }
   if(first.length&&groups.length)groups.push({title:'おすすめ',icon:'⭐',members:first});
   const rootItems=groups.length?groups:[...new Set([...first,...rows])];
   const field=element(panel,'div','orb-field picture-wheel');
   const ring=element(field,'div','picture-ring');
   let parentPage=0;
   function back(){
     if(group){group=null;offset=parentPage;show()}
     else select(orbit.supports(role,sbM())?role:'more');
   }
   function show(delta=0){
     ring.replaceChildren();
     const items=group?.members||rootItems;
     if(offset>=items.length)offset=0;
     const mid=button(ring,'ring-center',null,guard(back));
     mid.setAttribute('aria-label',group?'絵の種類に戻る':'もとの絵に戻る');
     element(mid,'span','','↶');
     element(mid,'b','',group?.title||roleName[role]);
     const points=[[32,21],[68,21],[20,50],[80,50],[32,79],[68,79]];
     items.slice(offset,offset+6).forEach((row,i)=>{
       const b=button(ring,'ring-item',null,guard(()=>{
         if(row.members){parentPage=offset;offset=0;group=row;show()}
         else commit(row);
       }));
       const [x,y]=points[i];
       b.style.left=x+'%';b.style.top=y+'%';
       if(row.members)swatch(element(b,'span','pic-art'),row.icon);
       else{
         b.dataset.pick=row.en;
         if(row.ref==='p:'+row.key&&['this','that','these','those'].includes(row.key))pointAt(element(b,'span','pic-art'),row.key);
         else art(b,row);
       }
       const name=row.en||row.title;
       element(b,'b',name.length>8||(!row.en&&name.length>5)?'long':'',name);
       if(row.ja)b.setAttribute('aria-label',name+' '+row.ja);
     });
     if(offset)element(ring,'span','edge left','◁').ariaHidden='true';
     if(offset+6<items.length)element(ring,'span','edge right','▷').ariaHidden='true';
     if(delta)turn(ring,delta);
   }
   function move(d){
     const n=offset+d*6;
     if(n<0||n>=(group?.members||rootItems).length)return;
     offset=n;show(d);
   }
   swipe(ring,guard(move));
   ring.onkeydown=e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);ring.querySelector('button').focus()}
     if(e.key==='Escape')back();
   };
   show();
 }
 function candidates(host){
   const active=mode==='dict'&&host.querySelector('.pic-type:focus');
   if(!active)host.replaceChildren();
   const wrap=active?active.parentNode.parentNode:element(host,'div','pic-gridbox');
   const help=active?active.parentNode:element(wrap,'div','pic-caption');
   if(active){
     for(const child of [...wrap.children])if(child!==help)child.remove();
     for(const child of [...help.children])if(child!==active)child.remove();
   }
   const list=element(wrap,'div','pic-grid');
   const title=element(help,'strong','',role==='O'&&verb()==='kick'?'何を蹴る？':roleName[role]);
   function tile(row,fn){
     const b=button(list,'pic-tile',null,guard(fn));
     if(row.icon){const tile=element(b,'span','pic-art');tile.setAttribute('aria-hidden','true');swatch(tile,row.icon)}else art(b,row);
     const title=row.en||row.title;
     element(b,'b',title?.length>9||(!row.en&&title?.length>5)?'long':'',title);
     if(row.en)element(b,'small','',role==='V'&&labels[row.key]||row.ja);
     if(row.person)b.dataset.who=row.person;
     if(row.en)b.dataset.pick=row.en;
     if(role==='P'&&['into the goal','toward the goal','across the field','over the wall'].includes(row.key)){
       const art=b.querySelector('.pic-art');
       art.classList.add('pic-direction');
       element(art,'span','pic-arrow',row.key==='over the wall'?'↷':'➜');
     }
     return b;
   }
   if(role==='more'){
     title.textContent='このまま完成、またはつづきを追加';
     for(const [id,icon,name] of [['P','🗺️','場所・方向'],['T','🕒','いつ'],['M','💨','どんなふうに'],['S','👥','主役を変える'],['V','👟','動きを変える'],[sbM().pred?.k==='s'?'C':sbM().useObj?'O':'L',sbM().useObj?'🎁':'💬',sbM().pred?.k==='s'?'ようす':sbM().useObj?'なにを':'はじめに']]){
       tile({icon,title:name},()=>select(id));
     }
     return;
   }
   const {first,rows,shelves}=dataFor();
   let entries=mode==='list'?first:group?.members||rows;
   let per=6;
   if(mode==='dict'){
     const {hits,letters}=search(rows,query,role);entries=hits;per=3;
     wrap.classList.add('is-dict');
     const field=active||element(help,'input','pic-type');
     field.type='search';field.placeholder='英語を入力';field.setAttribute('aria-label','辞書で検索');if(!active)field.value=query;
     field.oninput=guard(()=>{query=field.value.toLowerCase().trimStart();offset=0;candidates(host)});
     title.remove();
     element(help,'span','pic-count',hits.length+'件');
     const keyboard=element(wrap,'div','pic-keys');
     for(const c of 'abcdefghijklmnopqrstuvwxyz'){
       const k=button(keyboard,'',c.toUpperCase(),guard(()=>{query+=c;offset=0;candidates(host)}));
       k.disabled=!letters.has(c);k.setAttribute('aria-label','辞書 '+c.toUpperCase());
     }
     const del=button(keyboard,'pic-del','⌫',()=>{query=query.slice(0,-1);offset=0;candidates(host)});
     del.disabled=!query;del.setAttribute('aria-label','一文字戻る');
     button(keyboard,'pic-del','クリア',()=>{query='';offset=0;candidates(host)}).disabled=!query;
   }
   if(offset>=entries.length)offset=0;
   if(entries.length>per){
     const paging=element(help,'span','pic-pages');
     function move(d){
       if((d<0?prev:next).disabled)return;
       offset+=per*d;candidates(host);
       turn(host.querySelector('.pic-grid'),d);
     }
     const [prev,next]=arrows(paging,move);
     next.before(element(paging,'span','',1+offset/per+' / '+Math.ceil(entries.length/per)));
     prev.disabled=!offset;next.disabled=offset+per>=entries.length;
     swipe(list,move);swipe(paging,move);
   }
   for(const row of entries.slice(offset,offset+per))tile(row,()=>commit(row));
   if(!entries.length){
     list.classList.add('is-empty');
     button(list,'','別の表現を骨組みで探す',()=>ENV.editor.switchTo('classic'));
   }
 }
 function draw(el,explicit=false){
   slot=el;
   if(!enabled()||APP.view!=='play'||err)return;
   if(inCommit)return true;
   try{
     const m=sbM(), model=labParts.read();
     // The native builder can supply a temporary adjective. Show an empty slot until chosen.
     if(SB.beDef&&model?.scenes.m){
       const s=model.scenes.m;
       s.obj='';s.gloss='どんな感じ？';s.actors[1]=null;
       s.tokens=s.tokens.filter(p=>p.role!=='state');
       s.signature=s.tokens.map(p=>p.en).join(' ');
       model.parts=model.parts.filter(p=>p.cl!=='m'||p.role!=='state');
       model.identity+='|pending-state';
       model.signature=model.parts.map(p=>p.en).join(' ');
     }
     const {key:clause}=orbit.scope(m);
     if(model?.scenes[clause])model.key=clause;
     const d=conceptForDraft(model);
     if(!explicit&&(!role||oldSentence!==m||previous?.identity!==d?.identity)){reset(nextRole());cache=null}
     oldSentence=m;
     if(!role)reset(nextRole());
     
     const ready=!!(sentenceComplete(APP.S)&&!SB.beDef&&!SB.pend);
     if(!scene)scene=createScene(root,failed,hit);
     const already=el.querySelector('.pic-home');
     if(already&&!already.querySelector('.lab-timebar:empty')&&(already.classList.contains('orb')||!d||stage.querySelector('.elab-rig-scene:not([hidden])'))&&d?.identity===previous?.identity&&!explicit&&el.classList.contains('picture-mode')&&already.dataset.position===role&&already.dataset.frame===(SB.pend||''))return true;
     timeline.park();el.classList.add('picture-mode');el.replaceChildren();el.scrollTop=0;
     const panel=element(el,'div','pic-home');
     panel.classList.toggle('unfinished',!ready);panel.dataset.position=role;panel.dataset.frame=SB.pend||'';
     const circles=mode==='first'&&orbit.supports(role,m);
     const dictionary=()=>mountDictionary(panel,{
       questions:()=>orbit.questionsFor(m,scene,()=>draw(slot,true)),
       role,m,scope:orbit.scope(m),art,guard,commit,select,edit,stop:()=>scene?.stopVoice(),
       motion(g,key,ph){
         if(!Object.hasOwn(previews,key))return false;
         previewPic(g,(previous?.cast?.[0]||'i').replace('Peer',''),key,ph,key==='kick'?60:84,143,.405,previous?.wardrobe?.subj?.[0]);
         return true;
       }
     });
     if(circles){
     if(d)d.focus=explicit&&previous?.identity===d.identity&&slotKey[role]?slotKey[role]:draftFocus(previous,d,SB.r,SB.sub,'verb');
     previous=d;
     orbit.draw({api:examples,panel,role,m,ready,d,stage,scene,guard,art,dataFor,previews,previewPic,
       takeBack:canUndo()?takeBack:null,
       next:k=>el.querySelector('.orb-choice[data-orb="'+k+'"]:not([hidden])')?.click(),
       select,commit,redraw:()=>draw(slot,true),list:()=>select(role,'list'),
       edit,timeBar:timeline.mount,
       classic:()=>ENV.editor.switchTo('classic'),examples:()=>labExamples(examples,root),
       clear:sbReset,
       finish:()=>{if(ready){scene?.stopVoice();sbOpen();sbDraw()}}
     });
     dictionary();assembly.mount(panel,canUndo()?takeBack:null);
     return true;
   }
   const bar=element(panel,'div','pic-top');
     button(bar,'quick-target','‹ 絵で選ぶ',()=>select(role==='T'||role==='M'||role==='L'?'more':role));
     button(bar,'pic-switch','骨組みでつくる',()=>ENV.editor.switchTo('classic'));
     const clear=button(bar,'pic-reset','↺ 最初から',sbReset);if(!d&&!SB.pend){
       clear.remove();button(bar,'pic-example','例文',()=>labExamples(examples,root));
     }
     const {ask,prefix}=orbit.menu();
     ribbon(panel,{role,d,m,ready,select,guard,clause,ask,prefix,onPart:p=>{
       reset(nextRole());orbit.onPart(p,m,select);draw(slot,true);
     }});
     if(role!=='more'&&mode!=='dict'){
       scene.hide();previous=d;
       panel.classList.add('orb','story');
       pictureWheel(panel);
       element(panel,'div','pic-footer');
       dictionary();assembly.mount(panel,canUndo()?takeBack:null);
       return true;
     }
     const lookup=ready&&d;
     if(lookup)panel.classList.add('orb','lookup');
     const field=lookup?element(panel,'div','orb-field lookup-field'):panel;
     const strip=lookup?null:element(panel,'div','pic-translate');
     if(strip)strip.textContent=SB.pend?'つづく動きを選ぼう':role==='V'?'次はどうする？':role==='R'?'渡す相手を選ぼう':role==='O'?'動きの先にあるものを選ぼう':'';
     if(d){
       d.focus=explicit&&slotKey[role]?slotKey[role]:draftFocus(previous,d,SB.r,SB.sub,'verb');
       field.append(stage);
       if(lookup)picturePlayer(panel,order=>{
         field.scrollTop=0;
         scene.replay(order);
       });
       const tools=element(panel,'div',lookup?'orb-bar':'pic-tools');
       if(m.pred){
         timeline.mount(tools,m);
         if(ready)mountNativeBars(tools,{m,edit,guard,redraw:()=>draw(slot,true)});
         button(bar,'pic-read','読上げ',guard(()=>scene.speak('manual',d)));
       }
     }else{scene.hide();panel.classList.add('is-start');strip.textContent='主役を選ぼう'}
     previous=d;
     const host=element(field,'div','pic-options');
     candidates(host);
     const end=element(panel,'div','pic-footer');
     if(!lookup&&d&&m.pred)button(end,'lab-order','語順で見る',guard(()=>scene.replay(true)));
     if(role!=='S'&&!m.subj)button(end,'','‹ 主役へ',()=>select('S'));
     else if(ready&&role!=='more')button(end,'','＋ つづき',()=>{reset(nextRole());orbit.show('next');draw(slot,true)});
     else if(role==='more')button(end,'','文のはじめ',()=>select('L'));
     else if(role==='S')button(end,'pic-lead','＋ はじめに',()=>select('L'));
     else button(end,'','‹ 前へ',()=>select(role==='V'?'S':role==='O'&&m.iobj?'R':'V'));
     if(ready&&predV(m)?.dt)button(end,'','だれに',()=>select('R'));
     const done=button(end,'pic-finish','完成 ✓',guard(()=>{if(ready){scene?.stopVoice();sbOpen();sbDraw()}}));
     done.disabled=!ready;
     if(lookup){
       composeStage({panel,foot:end,top:bar,field,controls:panel.querySelector('.orb-bar'),btn:button,ready,role,page:'list'});
       if(mode==='dict')field.scrollTop=field.scrollHeight;
     }
     dictionary();assembly.mount(panel,canUndo()?takeBack:null);
     if(d){scene.preview(d,stage);if(explicit&&role==='V'&&m.pred)scene.replay()}
     return true;
   }catch(e){failed(e);return false}
 }
 function hit(part,cl='m'){
   if(!enabled())return;
   if(APP.finished){
     const chip=Array.from(root.querySelectorAll('.finscroll [data-lab-key]')).find(b=>b.dataset.labKey===cl+'.'+part);
     if(chip?.dataset.fa){chip.click();return}
   }else if(cl!=='m'&&sbM().subs[cl]?.c){
     orbit.setScope(cl,part);
     select(({place:'P',time:'T',manner:'M'})[part]||'more');return;
   }else if(part==='scope'||part==='than'){
     orbit.setScope('m');
     orbit.show('degree');draw(slot,true);return;
   }else if(slotRole[part]){orbit.setScope('m',part);select(slotRole[part]);return}
   scene?.replay();
 }
 function sync(){
   if(disposed)return;
   if(err||!enabled()||APP.view!=='play'||APP.fuku){orbit.cancel();timeline.dispose();scene?.hide();return}
   if(APP.finished){assembly.clear();if(!scene)scene=createScene(root,failed,hit);scene.update()}
 }
 return {draw,leave,replace,canUndo,takeBack,stop:()=>scene?.stopVoice(),
   selectRole:(r,kind)=>select(r||role||nextRole(),kind),
   suspend(){assembly.clear();orbit.cancel();timeline.dispose();scene?.stopVoice();scene?.hide()},
   sync:guard(sync),openExamples(){
   if(disposed||APP.view!=='play')return;
   labExamples(examples,root);
 },dispose(){assembly.clear();timeline.dispose();orbit.dispose();disposed=true;root.querySelector('.lab-examples')?.remove();scene?.dispose();thumbnails.clear();slot?.classList.remove('picture-mode');slot?.querySelector('.pic-home')?.remove()}};
}
