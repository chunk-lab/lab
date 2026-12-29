// One mounted session owns navigation. Neither the renderer, the saved English
// sentence nor the state of an individual picker decides which editor opens.
import {APP,go,render,snapshot,normalize,undo,isEmptyMain} from './play.js';
import {dismissFuku} from './fuku.js';
import {ENV} from './env.js';
import {SB,sbClear,sbRandom} from './slot.js';
import {SET,save,practiceLex,currentPracticeWords} from './common.js';
import {sentenceComplete} from './engine.js';
import {openList,closeStudy} from './batches.js';
import {openTry,saveMemo,showPlays} from './playsent.js';
import './editor.css';

export function mountEditor(root,picture){
 const find=q=>root.querySelector(q),app=find('#app'),top=app.querySelector('[data-view="play"] .top');
 let mode='picture',backup=null,menu;
 const pageTop=document.createElement('header');
 pageTop.className='eg-page-top';app.prepend(pageTop);
 top.classList.add('tidy');
 function button(parent,cls,text,fn){
   const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;
   b.onclick=fn;parent.append(b);return b;
 }
 const controls=document.createElement('div');
 controls.className='eg-commands';top.append(controls);
 const home=button(controls,'eg-restart','↺ 最初から',start);
 home.setAttribute('aria-label','絵で最初から');
 const resume=button(controls,'eg-resume','絵に戻る',()=>switchTo('picture'));
 const examples=button(controls,'quick-example','例文',openExamples);
 const lookup=button(controls,'quick-lookup','辞書',()=>{
   const target=find('#slot .quick-target');
   if(target)target.click();else dictionary();
 });
 const more=button(controls,'eg-more','…',openMenu);
 more.setAttribute('aria-label','メニュー');
 more.setAttribute('aria-haspopup','dialog');
 function sync(){
   const play=APP.view==='play';
   pageTop.hidden=play;
   const host=play?top:pageTop;
   if(controls.parentNode!==host)host.append(controls);
   app.dataset.editor=mode;
   resume.hidden=mode!=='classic';
   examples.hidden=!play||mode==='classic';
   lookup.hidden=!draft();
 }
 function enter(v){
   closeMenu();
   dismissFuku();
   if(v!=='play'&&v!=='make'){picture.suspend();mode='picture';return}
   // Every external entry opens the picture editor. Explicit mode changes
   // operate on the mounted document without going through an entry route.
   if(mode!=='picture'){mode='picture';picture.leave()}
   APP.active='main';
 }
 function replace(){
   backup=null;mode='picture';picture.replace();
   find('#slundo')?.remove();
   Object.assign(SB,{beDef:false,pend:null,r:null,sub:null,nxt:null,bd:null,np:{S:null,O:null,C:null}});
   APP.pictureOwner=APP.pictureClause=APP.fuku=APP.fukuFrom=null;
   app.classList.remove('lab-tools');
 }
 function switchTo(next){
   if(APP.view!=='play')go('make');
   dismissFuku();picture.leave();mode=next;
   APP.active='main';APP.open=APP.fuku=APP.fukuFrom=null;
   APP.pictureClause=APP.pictureOwner=null;
   SB.r=SB.sub=SB.nxt=null;
   render();
 }
 function start(){
   closeMenu();
   const m=APP.S.main;
   const previous=!isEmptyMain()||m.lead||m.thing||SB.pend?
     {doc:snapshot(),hist:APP.hist.slice(),finished:APP.finished||!!(APP.fuku&&APP.fukuFin),
      stage:APP.finStage,head:APP.excHead,words:currentPracticeWords().slice(),
      slots:JSON.stringify({np:SB.np,beDef:SB.beDef,pend:SB.pend,r:SB.r,sub:SB.sub})}:null;
   closeStudy();replace();
   APP.reelKey=APP.reelObjMemo=APP.hlMark=APP.hlSnap=null;
   if(currentPracticeWords().length)practiceLex([]);
   sbClear();
   go('make');
   if(previous){
     backup=previous;
     const bar=document.createElement('div');bar.id='slundo';top.insertBefore(bar,controls);
     button(bar,'','↶ 戻す',restore).setAttribute('aria-label','前の文に戻す');
     setTimeout(()=>bar.remove(),8000);
   }
 }
 function restore(){
   if(!backup)return;
   const b=backup,doc=JSON.parse(b.doc);
   replace();practiceLex(b.words);
   Object.assign(APP,doc,{active:'main',hist:b.hist,finished:b.finished,finStage:b.stage,excHead:b.head});
   Object.assign(SB,JSON.parse(b.slots));
   normalize();go('make');
 }
 function draft(){
   if(APP.view!=='play'||mode!=='picture'||APP.fuku)return false;
   return !APP.finished;
 }
 function undoOne(){
   if(draft()&&picture.canUndo())picture.takeBack();
   else if(APP.hist.length){APP.fuku=null;undo()}
   else restore();
 }
 function openExamples(){
   if(APP.view!=='play')go('make');
   picture.openExamples();
 }
 function dictionary(){
   if(!draft())return;
   const quick=find('#slot .pic-top .pic-dictionary');
   if(quick)quick.click();else picture.selectRole(null,'dict');
 }
 function closeMenu(){menu?.remove();menu=null}
 function openMenu(){
   closeMenu();
   const play=APP.view==='play',finished=play&&APP.finished,wide=play&&app.classList.contains('lab-wide');
   const tool=q=>draft()?find('#slot '+q):null;
   const click=q=>()=>find(q)?.click();
   const note=document.querySelector('button[aria-label="勉強ノート"]');
   const canSave=play&&!!APP.S.main.pred&&!SB.beDef&&!SB.pend&&sentenceComplete(APP.S);
   const items=[
     ['home','絵で最初から',start],
     ['undo','ひとつ戻す',undoOne,play&&!!(backup||APP.hist.length||draft()&&picture.canUndo())],
     ['examples','例文',openExamples],
     ['dictionary','辞書',dictionary,draft()],
     ['try','使ってみる',()=>openTry()],
     ['save','保存',saveMemo,canSave],
     ['saved','保存した文',showPlays],
     ['settings','設定',()=>go('settings')],
     ['words','ことば',()=>go('words')],
     ['make','つくる',()=>go('make')],
     ['list',ENV.core.config?.appId==='town'?'届いた表現':'学習リスト',()=>openList()],
     ['note','勉強ノート',()=>note.click(),!!note],
     ['tools',app.classList.contains('lab-tools')?'絵を大きく表示':'操作欄を表示',()=>{
       app.classList.toggle('lab-tools');find('#scene')?.dispatchEvent(new Event('lab-resize'));
     },wide],
     ['translate','訳をなおす',click('.trrow [data-fa="tr"]'),!!(finished&&find('.trrow [data-fa="tr"]'))],
     ['random','ランダム',()=>sbRandom(true),finished],
     ['done',APP.finStage==='ja'?'決定':'記録して最初から',click('#slbd'),!!(finished&&find('#slbd'))],
     ['help','遊び方',click('.eg-how'),!!find('.eg-how')],
     ['switch',mode==='classic'?'絵で選ぶ画面に戻る':'骨組み式に切替',()=>switchTo(mode==='classic'?'picture':'classic')]
   ];
   const dialog=menu=document.createElement('dialog');dialog.className='eg-menu';
   dialog.setAttribute('aria-label','英ラボのメニュー');
   const title=document.createElement('strong');title.textContent='メニュー';dialog.append(title);
   button(dialog,'eg-dismiss','閉じる',closeMenu);
   const grid=document.createElement('div');grid.className='eg-grid';dialog.append(grid);
   for(const [key,label,fn,available=true] of items){
     const b=button(grid,'',label,()=>{closeMenu();fn()});b.dataset.action=key;b.disabled=!available;
   }
   const label=document.createElement('label');label.textContent='読み上げ';
   const sound=document.createElement('select');label.append(sound);
   for(const [k,t] of [['chunk','語句'],['sentence','全文'],['off','なし']])sound.add(new Option(t,k));
   sound.setAttribute('aria-label','自動読み上げ');
   const muted=ENV.core.settings?.get?.('voice')===false;
   if(muted){const off=new Option('共通OFF','shared');off.disabled=true;sound.add(off)}
   sound.value=muted?'shared':SET().speak||'chunk';
   sound.onchange=()=>{
     picture.stop();SET().speak=sound.value;save();
     closeMenu();
     if(sound.value!=='off'&&muted)ENV.core.ui.settings()
   };
   grid.querySelector('[data-action=settings]').before(label);
   const voice=button(grid,'','音声設定',()=>{closeMenu();ENV.core.ui.settings()});
   label.after(voice);
   const extra=document.createElement('div');extra.className='eg-grid eg-extra';dialog.append(extra);
   for(const [key,title,selector] of [
     ['shelf','一覧','.pic-shelf'],['browse','絵で探す','.pic-browse'],
     ['lead','＋ はじめに','.pic-lead'],['place','＋ 場所','.pic-place'],
     ['hands','手の動き','.hands'],['feet','足の動き','.feet'],
     ['phrase','熟語・慣用句','.follow-phrase'],['speak','読み上げる','.pic-read']
   ]){
     const action=tool(selector);
     const b=button(extra,'',title,()=>{closeMenu();action.click()});
     b.dataset.action=key;b.disabled=!action||action.disabled;
   }
   dialog.oncancel=closeMenu;dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)closeMenu()};
   root.append(dialog);dialog.showModal();
 }
 sync();
 return {get mode(){return mode},draw:picture.draw,syncScene:picture.sync,refresh(){render()},start,replace,enter,sync,switchTo,
   picker(list){lookup.textContent=list?'絵に戻る':'辞書';},

   dispose(){closeMenu();dismissFuku();picture.dispose();controls.remove();pageTop.remove();find('#slundo')?.remove();find('.eg-recover')?.remove();delete app.dataset.editor}};
}
