import {speedPicker} from './playback.js';
import './ink.css';
import {APP,hlTrack,hlJaStr,hlJa,modalCls,modalClsOwn,trSource,isNegChunk} from '../play.js';
import {sentenceJa} from '../engine.js';

// Share the comparison with the finished sentence. During a drag, each preview
// compares against the sentence at touch-down and leaves that baseline intact.
const drafts=new WeakMap();
export function inkDraft(panel,parts,ready){
 if(!parts.length){
   if(!APP.tlBusy)APP.hlSnap=APP.hlMark=null;
   return;
 }
 const ja=ready?hlJaStr():'', {hlSnap,hlMark}=APP;
 try{
   hlTrack(parts.map(p=>({k:p.key,t:p.en})),ja);
   // A newly revealed translation has no previous wording to compare with.
   if(!hlSnap?.ja&&ja)APP.hlMark?.ja.clear();
   drafts.set(panel,{ja,marks:APP.hlMark});
   return APP.hlMark?.en;
 }finally{
   if(APP.tlBusy)Object.assign(APP,{hlSnap,hlMark});
 }
}

export function inkWord(button,part,changed){
 button.dataset.cat=part.cat||'';
 if(part.pos)button.classList.add('pos-'+part.pos);
 if(changed)button.classList.add('hlc');
 if(isNegChunk(part))button.querySelector('b').classList.add('negc');
}

// Use the saved translation, too. Keep the last edit highlighted in yellow
// across the existing modal / tense / negation and question colors.
export function inkTranslation(node){
 const {ja,marks}=drafts.get(node.closest('.pic-home'))||{};
 if(!ja)return false;
 const m=APP.S.main, wrap=document.createElement('span');
 if(!m.modal&&m.tense==='pres'&&!m.neg&&!m.q&&marks===APP.hlMark){
   wrap.innerHTML=hlJa(ja);
 }else{
   const chars=Array.from(ja);
   const colors=!m.modal&&m.tense==='pres'&&!m.neg?[]:
     trSource()==='gen'?modalCls(ja):modalClsOwn(ja,sentenceJa(APP.S));
   if(m.q&&chars[chars.length-1]==='？')colors[chars.length-1]='qhl';
   for(let i=0,j;i<chars.length;i=j){
     const color=colors[i]||'',hit=marks?.ja.has(i);
     j=i+1;
     while(j<chars.length&&(colors[j]||'')===color&&marks?.ja.has(j)===hit)j++;
     const span=document.createElement('span');
     if(color)span.className=color;
     const run=hit?span.appendChild(document.createElement('mark')):span;
     if(hit)run.className='hlw';
     run.textContent=chars.slice(i,j).join('');
     wrap.append(span);
   }
 }
 node.replaceChildren(wrap);
 return true;
}

// Reserve the same space for both replay controls even when the translation
// spans several lines or a different set of choices is on screen.
export function picturePlayer(panel,play){
 const player=document.createElement('div');
 player.className='picture-player';panel.append(player);
 function control(cls,text,order){
   const b=document.createElement('button');
   b.type='button';b.className=cls;b.textContent=text;
   b.onclick=()=>play(order);player.append(b);
 }
 control('lab-order','語順再生',true);
 player.append(speedPicker());
 const tr=document.createElement('div');
 tr.className='player-translation';player.append(tr);inkTranslation(tr);
 control('replay-one','▶ 再生',false);
}
