// A single speaker for the real draft and the animated word-order player.
// Never read provisional pictures (including the slot builder's placeholder adjective).
import {ENV} from '../env.js';
import {SET,ttsNotice} from '../common.js';
import {APP} from '../play.js';
import {SB} from '../slot.js';
import {MD,sentenceText} from '../engine.js';
import {slotKey} from './choices.js';

const clean=s=>String(s||'').replace(/\s+([,;.!?])/g,'$1').replace(/[,;]$/,'').trim();
const words=parts=>clean(parts.map(p=>p.en).join(' '));
function selected(role,parts,label){
 const main=parts.filter(p=>p.cl==='m');
 if(role==='S'&&main.some(p=>p.role==='qaux'||p.role==='wh')){
   return words(main.filter(p=>['wh','qaux','subj'].includes(p.role)));
 }
 if(role==='ing')return words(main.filter(p=>p.role==='verb'))||label;
 if(role==='V'){
   if(SB.pend)return label;
   return words(main.filter(p=>['aux','verb','neg','tail','state'].includes(p.role)))||label;
 }
 const key=APP.S.main.passive?(role==='O'?'subj':role==='S'?'by':slotKey[role]):slotKey[role];
 return words(main.filter(p=>p.role===key))||label;
}

export function createPictureVoice(){
 let active=null, pending=null, mutedOrder=false, cueWord='';
 function enabled(manual=false){
   return ENV.mounted&&!document.hidden&&APP.view==='play'&&
     (manual||SET()?.speak!=='off'&&ENV.core?.settings?.get?.('voice')!==false);
 }
 function stop(){
   pending=null;
   const old=active;
   active=null;
   // Only stop work still owned by this view, never a new exercise or a town voice.
   if(old)try{old.speech.stop?.()}catch{}
 }
 function play(job){
   const {text,manual,order}=job;
   if(!enabled(manual)||!text)return;
   const speech=ENV.core?.speech;
   if(!speech?.speak)return;
   stop();
   active=job;job.speech=speech;
   function finish(reason){
     if(active!==job)return;
     active=null;
     const next=pending;pending=null;
     if(reason){
       if(order)mutedOrder=true;
       if(reason!=='canceled'&&reason!=='interrupted')ttsNotice();
     }else if(next&&SET()?.speak===job.mode)play(next);
     job.wake?.();
   }
   // Same pronunciation of the standalone pronoun, speed and manual override as say().
   // Unlike say(), order playback also needs start / completion / cancellation events.
   try{
     speech.speak(/^I[.!?]?$/i.test(text)?'eye':text,{
       rate:.9,manual:!!manual,onstart:()=>{job.started=true},
       onend:()=>finish(),onerror:reason=>finish(reason||'failed')
     });
   }catch{finish('failed')}
 }
 function speak(role,d,label=''){
   const manual=role==='manual',mode=SET()?.speak;
   if(!enabled(manual)){stop();return}
   const parts=d?.model?.parts||[];
   const phrase=words(SB.pend?[...parts,{en:MD(SB.pend).en}]:parts);
   const cue=role==='cue';
   const readAll=manual||mode==='sentence'||role==='edit'||role==='play';
   let text=clean(cue?label:readAll?
     (SB.beDef||SB.pend?phrase:phrase&&sentenceText(APP.S)):selected(role,parts,label));
   if(!cue&&!readAll&&cueWord&&(role==='P'||role==='S')&&text.toLowerCase().startsWith(cueWord+' ')){
     text=text.slice(cueWord.length+1);
   }
   cueWord=cue?text.toLowerCase():'';
   if(!/[a-z]/i.test(text))return;
   const next={text,manual,mode,phrase:cue?'':phrase,role};
   // Keep one tail, not a backlog of old sentences. A replacement or changed word
   // order supersedes the old draft. Append-only taps can finish their first word.
   if(active?.role==='cue'&&!manual&&!cue&&(role==='P'||role==='S')&&mode==='chunk'&&active.mode===mode){
     pending=next;return;
   }
   if(active&&!active.order&&!active.manual&&active.mode===mode&&!manual&&!cue&&
      role!=='edit'&&role!=='play'&&active.phrase&&phrase.startsWith(active.phrase+' ')){
     if(mode==='chunk')next.text=phrase.slice(active.phrase.length+1);
     pending=next;
     return;
   }
   play(next);
 }
 function order(part,wake,first){
   if(first){stop();mutedOrder=false}
   const text=clean(part.en);
   if(!mutedOrder&&/[a-z]/i.test(text))play({order:true,text,wake});
 }
 return {speak,stop(){cueWord='';stop()},order,waiting:()=>active?.order&&active.started,
   stopOrder(){if(active?.order)stop()}};
}
