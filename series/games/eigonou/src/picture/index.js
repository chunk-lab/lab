import './picture.css';
import {createOrbit} from './orbit.js';
import {exampleHeads} from '../words.js';
import {playExc, loadPlay} from '../playsent.js';
import {labExamples} from './examples.js';
import {ENV} from '../env.js';
import {APP, snapshot, undo, renderScene, set_renderScene} from '../play.js';
import {SB, sbM, sbDraw, sbDo, sbOpen, sbReset, setPictureSlot} from '../slot.js';
import {LEX, sentenceComplete, sentenceJa, allowedTenses, MD} from '../engine.js';
import {toast} from '../common.js';
import {labParts, conceptForDraft, draftFocus} from './meaning.js';
import {rig} from './rig.js';
import {labPaint} from './paint.js';
import {labSenses} from './senses.js';
import {createScene} from './scene.js';
import {options, choose, nextRole, roleName, slotRole, slotKey, search, verb} from './choices.js';

const pref='eigo.build.visual.1';
let current,installed=false;
export function unmountPicture(){
  const view=current;
  current=null;setPictureSlot(null);
  view?.dispose();
}
export function mountPicture(root){
  unmountPicture();
  if(!installed){
    const previous=renderScene;
    set_renderScene(function(...args){
      const res=previous.apply(this,args);
      current?.sync();
      return res;
    });
    installed=true;
  }
  if(!root.querySelector('#scene'))return;
  current=makeView(root);setPictureSlot(current);
  if(APP.view==='play'){sbDraw();current.sync()}
}
const symbols={eat:'🍴',drink:'🥤',sleep:'💤',jump:'↟',swim:'🏊',talk:'💬',listen:'👂',say:'💬',look:'👀',want:'💭',hear:'👂',write:'✍️',read:'📖',be:'☺',see:'👀',love:'❤️',think:'💭',give:'🎁',go:'➜',goals:'🥅',stone:'🪨',pebble:'🪨',can:'🥫',play:'🎯',study:'📖',happy:'😊',busy:'⏰',hungry:'🍽️',fine:'😃',friend:'👋',teacher:'🧑‍🏫',mother:'👩',father:'👨',school:'🏫',buy:'🛍️',watch:'👀',cook:'🍳',boy:'👦',girl:'👧',people:'👥'};
const colors={S:'blue',V:'red',O:'green',C:'green',R:'green',T:'gold',P:'gold',M:'gold',L:'gold'};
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
const previews={walk:.21,run:.17,kick:.56,hold:.61,give:.47};
function previewPic(g,who,action,ph,x,y,z){
 const item=action==='kick'?'ball':action==='give'?'flower':'book';
 const pose=rig.pose(action,ph,item,false);
 g.save();g.translate(x,y);g.scale(z,z);
 rig.person(g,who,pose,'back');
 if(['kick','give','hold'].includes(action)){
   g.save();g.translate(pose.prop.x,pose.prop.y);rig.symbol(g,item,54);g.restore();
 }
 rig.person(g,who,pose,'front');g.restore();
}
function makeView(root){
 let enabled=true,scene,previous,mode='first',role=null,offset=0,query='',group=null,
   cache=null,disposed=false,slot,inCommit=false,err=false,oldSentence=null;
 // A direct link into the picture builder must work even after using the classic editor.
 if(ENV.ctx?.opts?.picture!==true)try{enabled=localStorage.getItem(pref)!=='classic'}catch{}
 const orbit=createOrbit();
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
   cache=null;reset(step.role,step.mode);orbit.restore(step.menu);draw(slot,true);
 }
 const thumbnails=new Map();
 const stage=document.createElement('div');stage.className='pic-stage';
 const examples={
   index:exampleHeads,
   entry:word=>ENV.core.useit.excOf(word),
   useEntry(word,row){
     if(disposed||APP.view!=='play'||APP.finished||sbM().subj||sbM().pred)return;
     SB.np={S:null,O:null,C:null};SB.r=SB.sub=SB.bd=SB.nxt=SB.pend=null;
     SB.beDef=false;APP.reelKey=APP.reelObjMemo=null;
     loadPlay(playExc({en:row.en,ja:row.ja,exc:row}));APP.excHead=word;sbDraw();
   }
 };
 if(process.env.NODE_ENV==='lab-preview'){
   const p=new URLSearchParams(location.search),word=p.get('word')||p.get('motion');
   if(word)exampleHeads().then(rows=>rows.flat().includes(word)&&examples.entry(word))
     .then(row=>{if(row)examples.useEntry(word,row)}).catch(()=>{if(!disposed)toast('例文を読み込めませんでした')});
 }
 function prefers(on){
   steps.length=0;orbit.cancel();enabled=on;cache=null;previous=null;reset(null);
   try{localStorage.setItem(pref,on?'picture':'classic')}catch{}
   if(!on){scene?.dispose();scene=null;slot?.classList.remove('picture-mode');SB.r=nextRole()==='more'?null:nextRole();if(SB.r==='R'||SB.r==='C')SB.r='O';SB.sub=null}
   sbDraw();
 }
 function failed(e){
   if(disposed||err)return;
   err=true;console.error('英文ラボ・絵の表示',e);
   enabled=false;slot?.classList.remove('picture-mode');scene?.dispose();scene=null;
   queueMicrotask(()=>{if(!disposed){sbDraw();toast('文を残して、骨組みに戻りました')}err=false});
 }
 function guard(f){return (...args)=>{if(!disposed)try{return f(...args)}catch(e){failed(e)}}}
 function reset(next,sub='first'){orbit.reset(next);role=next;mode=sub;query='';offset=0;group=null}
 function select(next,sub){
   reset(next,sub);
   draw(slot,true);
 }
 function art(parent,row){
   const key=row.key, motion=role==='V'&&Object.prototype.hasOwnProperty.call(previews,key);
   const who=row.person||({me:'i',him:'he',her:'she',us:'we',them:'they',you:'you'})[role==='R'?key:''];
   const prop=labParts.prop(key);
   const figure=who||motion||['ball','box','apple','book','flower'].includes(prop);
   const box=element(parent,'span','pic-art');
   box.setAttribute('aria-hidden','true');
   if(!figure){
     const sense=role==='V'?labSenses.get(key.split(' ')[0]):null;
     box.textContent=symbols[key]||labPaint.icon(key,row.raw)||labPaint.icon(key,sense)||({P:'📍',T:'🕒',V:'↗',R:'👤',S:'👤',M:'〰',C:'☺'})[role]||'◆';
     return;
   }
   const person=motion?(previous?.cast[0]||'i').replace('Peer',''):'';
   const id=role+':'+key+':'+person;
   let img=thumbnails.get(id);
   if(!img){
     img=document.createElement('canvas');img.width=174;img.height=152;
     const g=img.getContext('2d');
     if(who){
       const group=labParts.cast('p:'+who);
       group.forEach((p,i)=>previewPic(g,p,'idle',0,group.length===1?87:i?124:50,149,group.length===1?.46:.422));
     }else if(motion)previewPic(g,person,key,previews[key],key==='kick'?60:key==='give'?70:84,143,.405);
     else rig.icon(g,174,152,prop,true);
     if(thumbnails.size>=40)thumbnails.delete(thumbnails.keys().next().value);
     thumbnails.set(id,img);
   }
   if(img.parentNode?.isConnected){const clone=img.cloneNode();clone.getContext('2d').drawImage(img,0,0);img=clone}
   box.append(img);
 }
 function dataFor(){
   const m=sbM();
   const key=[role,m.subj,m.obj,m.iobj,m.pred?.id,m.tense,m.modal,SB.pend,SB.beDef,previous?.identity].join('|');
   if(!cache||cache.key!==key||cache.lex!==LEX)cache={key,lex:LEX,...options(role)};
   return cache;
 }
 function commit(row){
   const selected=role,old=previous,step=remember();
   if(selected==='S')root.querySelector('#slundo')?.remove();
   inCommit=true;
   try{choose(selected,row);orbit.afterPick(selected,row)}finally{inCommit=false}
   cache=null;
   rememberDone(step);
   const next=nextRole();
   reset(selected==='R'&& !sbM().obj?'O':next);
   if(selected==='V'&&SB.pend)reset('V');
   if(selected==='V'&&row.key==='give'&&!sbM().iobj&&!sbM().q?.wh)reset('R');
   draw(slot,true);
   scene?.speak(selected==='V'&&step.menu.prefix==='ing'?'ing':selected,previous,row.en);
   if(selected==='V'&&old?.identity===previous?.identity)scene?.replay();
 }
 function nav(parent,active){
   const tabs=element(parent,'div','pic-tabs');
   for(const [id,text] of [['list','おすすめ'],['browse','絵で探す'],['dict','A–Z 辞書']]){
     button(tabs,'',text,guard(()=>select(role,id)),id===active);
   }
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
     if(row.icon)element(b,'span','pic-art',row.icon).setAttribute('aria-hidden','true');else art(b,row);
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
   if(mode==='browse'&&!group&&shelves.length){
     title.textContent='絵でしぼる';
     for(const shelf of shelves)tile(shelf,()=>{group=shelf;offset=0;candidates(host)});
     return;
   }
   if(group){
     title.textContent=group.title;
     button(help,'pic-back','‹ 戻る',()=>{group=null;offset=0;candidates(host)});
   }
   let per=6;
   if(mode==='dict'){
     const {hits,letters}=search(rows,query);entries=hits;per=3;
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
     button(paging,'','‹',()=>{offset=Math.max(0,offset-per);candidates(host)}).disabled=!offset;
     element(paging,'span','',1+offset/per+' / '+Math.ceil(entries.length/per));
     button(paging,'','›',()=>{offset+=per;candidates(host)}).disabled=offset+per>=entries.length;
   }
   for(const row of entries.slice(offset,offset+per))tile(row,()=>commit(row));
   if(!entries.length){
     list.classList.add('is-empty');
     button(list,'','別の表現を骨組みで探す',()=>prefers(false));
   }
 }
 function draw(el,explicit=false){
   slot=el;
   if(!enabled||APP.view!=='play'||APP.active!=='main'){
     el.classList.remove('picture-mode');scene?.hide();return false;
   }
   if(inCommit)return true;
   try{
     const m=sbM(), model=labParts.read();
     // The native builder can supply a temporary adjective. Show an empty slot until chosen.
     if(SB.beDef&&model?.scenes.m){
       const s=model.scenes.m;
       s.obj='';s.gloss='どんな感じ？';s.actors[1]=null;
       s.tokens=s.tokens.filter(p=>p.role!=='state');
       model.parts=model.parts.filter(p=>p.role!=='state');
       model.identity+='|pending-state';
       model.signature=model.parts.map(p=>p.en).join(' ');
     }
     const d=conceptForDraft(model);
     if(!explicit&&(!role||oldSentence!==m||previous?.identity!==d?.identity)){reset(nextRole());cache=null}
     oldSentence=m;
     if(!role)reset(nextRole());
     const ready=!!(sentenceComplete(APP.S)&&!SB.beDef&&!SB.pend);
     if(!scene)scene=createScene(root,failed,hit);
     const already=el.querySelector('.pic-home');
     if(already&&(already.classList.contains('orb')||!d||stage.querySelector('.elab-rig-scene:not([hidden])'))&&d?.identity===previous?.identity&&!explicit&&el.classList.contains('picture-mode')&&already.dataset.position===role&&already.dataset.frame===(SB.pend||''))return true;
     el.classList.add('picture-mode');el.replaceChildren();el.scrollTop=0;
     const panel=element(el,'div','pic-home');
     panel.classList.toggle('unfinished',!ready);panel.dataset.position=role;panel.dataset.frame=SB.pend||'';
     if(mode==='first'&&orbit.supports(role,m)){
     if(d)d.focus=explicit&&previous?.identity===d.identity&&slotKey[role]?slotKey[role]:draftFocus(previous,d,SB.r,SB.sub,'verb');
     previous=d;
     orbit.draw({panel,role,m,ready,d,stage,scene,guard,art,dataFor,previews,previewPic,
       takeBack:canUndo()?takeBack:null,
       next:k=>el.querySelector('.orb-choice[data-orb="'+k+'"]:not([hidden])')?.click(),
       select,commit,redraw:()=>draw(slot,true),list:()=>select(role,'list'),
       edit:fn=>{const step=remember();inCommit=true;try{sbDo(fn)}finally{inCommit=false}rememberDone(step);cache=null;draw(slot,true);scene?.speak("edit",previous)},
       classic:()=>prefers(false),examples:()=>labExamples(examples,root),
       clear:()=>{steps.length=0;scene?.stopVoice();reset('S');SB.pend=null;APP.reelObjMemo=null;sbReset();draw(slot,true)},
       finish:()=>{if(ready){scene?.stopVoice();sbOpen();sbDraw()}}
     });
     return true;
   }
   const bar=element(panel,'div','pic-top');
     button(bar,'','‹ 絵で選ぶ',()=>select(role==='T'||role==='M'||role==='L'?'more':role));
     button(bar,'pic-switch','骨組みでつくる',()=>prefers(false));
     const clear=button(bar,'pic-reset','↺ 最初から',()=>{reset('S');SB.pend=null;APP.reelObjMemo=null;sbReset();draw(slot,true)});if(!d&&!SB.pend){
       clear.remove();button(bar,'pic-example','例文',()=>labExamples(examples,root));
     }
     const line=element(panel,'div','pic-line');
     const parts=d?.model.parts||[];
     const used=new Set();
     function chip(id,label,key){
       const b=button(line,'pic-word '+(colors[id]||'gold')+(!key?' blank':''),label,guard(()=>select(id)),role===id);
       if(key)b.dataset.labKey=key;
       else b.disabled=(id==='V'&&!m.subj)||(id==='O'&&!m.pred);
       used.add(id);
     }
     for(const part of parts){
       if(SB.beDef&&part.role==='state')continue;
       const id=slotRole[part.role]||'more';
       chip(id,(used.size?part.en:part.en.replace(/^./,s=>s.toUpperCase())),part.key);
     }
     if(!used.has('S'))chip('S','だれ？');
     if(SB.pend)chip('V',MD(SB.pend).en);
     if(!used.has('V')&&!SB.pend)chip('V','どうする？');
     if(!m.pred||!used.has('O')&&nextRole()==='O')chip('O','なにを？');
     if(nextRole()==='R')chip('R','だれに？');
     if(SB.beDef)chip('C','どんな？');
     const strip=element(panel,'div','pic-translate');
     strip.textContent=ready?sentenceJa(APP.S):SB.pend?'つづく動きを選ぼう':role==='V'?'次はどうする？':role==='R'?'渡す相手を選ぼう':role==='O'?'動きの先にあるものを選ぼう':'';
     if(d){
       d.focus=explicit&&slotKey[role]?slotKey[role]:draftFocus(previous,d,SB.r,SB.sub,'verb');
       panel.append(stage);
       const tools=element(panel,'div','pic-tools');
       if(m.pred){
         const times=element(tools,'div','pic-times');
         const available=allowedTenses(m,{kind:'main'});
         for(const k of ['past','pres','fut','prog','perf','pastprog','futprog','pastperf','futperf','perfprog','pastperfprog','futperfprog'].filter(k=>available.includes(k))){
           button(times,'',labParts.timeLabels[k],guard(()=>{if(m.tense===k)scene.replay();else sbDo(()=>{m.tense=k})}),k===m.tense);
         }
         button(tools,'lab-order','語順で見る',guard(()=>scene.replay(true)));
         const active=times.querySelector('[aria-pressed=true]');
         if(active&&active.offsetLeft+active.offsetWidth>times.clientWidth)times.scrollLeft=active.offsetLeft-12;
       }
     }else{scene.hide();panel.classList.add('is-start');strip.textContent='主役を選ぼう'}
     previous=d;
     if(role!=='more')nav(panel,mode);
     const host=element(panel,'div','pic-options');
     candidates(host);
     const end=element(panel,'div','pic-footer');
     if(role!=='S'&&!m.subj)button(end,'','‹ 主役へ',()=>select('S'));
     else if(ready&&role!=='more')button(end,'','＋ つづき',()=>select('more'));
     else if(role==='more')button(end,'','文のはじめ',()=>select('L'));
     else if(role==='S')button(end,'','＋ はじめに',()=>select('L'));
     else button(end,'','‹ 前へ',()=>select(role==='V'?'S':role==='O'&&m.iobj?'R':'V'));
     if(ready&&verb()==='give')button(end,'','だれに',()=>select('R'));
     const done=button(end,'pic-finish','完成 ✓',guard(()=>{if(ready){scene?.stopVoice();sbOpen();sbDraw()}}));
     done.disabled=!ready;
     if(d){scene.preview(d,stage);if(explicit&&role==='V'&&m.pred)scene.replay()}
     const target=line.querySelector('[aria-pressed=true]')||line.lastElementChild;
     if(target&&target.offsetLeft+target.offsetWidth>line.clientWidth)line.scrollLeft=target.offsetLeft+target.offsetWidth-line.clientWidth+5;
     return true;
   }catch(e){failed(e);return false}
 }
 function hit(part){
   if(!enabled)return;
   if(APP.finished){
     const chip=Array.from(root.querySelectorAll('.finscroll [data-lab-key]')).find(b=>b.dataset.labKey==='m.'+part);
     if(chip?.dataset.fa){chip.click();return}
   }else if(slotRole[part]){select(slotRole[part]);return}
   scene?.replay();
 }
 function sync(){
   if(disposed)return;
   if(!enabled||APP.view!=='play'){orbit.cancel();scene?.hide();return}
   if(APP.finished){if(!scene)scene=createScene(root,failed,hit);scene.update()}
 }
 return {draw, sync:guard(sync),offer(el){
   if(!enabled&&APP.view==='play'){
     const bar=el.querySelector('.slact');if(!bar)return;
     button(bar,'pic-reopen','絵でつくる',()=>prefers(true));
   }
 },dispose(){orbit.dispose();disposed=true;root.querySelector('.lab-examples')?.remove();scene?.dispose();thumbnails.clear();slot?.classList.remove('picture-mode');slot?.querySelector('.pic-home')?.remove()}};
}
