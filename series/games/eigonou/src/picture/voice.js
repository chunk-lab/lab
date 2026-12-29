import {speechText} from '../../../../core/pronunciation.js';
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
 const cl=['P','T','M'].includes(role)&&APP.pictureOwner===APP.S.main&&APP.pictureClause||'m';
 const main=parts.filter(p=>p.cl===cl);
 if(role==='S'&&main.some(p=>p.role==='qaux'||p.role==='wh')){
   return words(main.filter(p=>['wh','qaux','subj'].includes(p.role)));
 }
 if(role==='modal')return words(main.filter(p=>p.role==='aux'||p.role==='qaux'))||label;
 if(role==='predicate')return words(main.filter(p=>['verb','tail','state'].includes(p.role)))||label;
 if(role==='ing')return words(main.filter(p=>p.role==='verb'))||label;
 if(role==='V'){
   if(SB.pend)return label;
   return words(main.filter(p=>['aux','verb','neg','tail','state'].includes(p.role)))||label;
 }
 const key=APP.S.main.passive?(role==='O'?'subj':role==='S'?'by':slotKey[role]):slotKey[role];
 return words(main.filter(p=>p.role===key))||label;
}

export function createPictureVoice(){
 let active=null,pending=null,mutedOrder=false,cueWord='',held=false,retryOnLift=null;
 // A host can supply offline clips when the browser doesn't provide English TTS.
 const clips=ENV.ctx?.opts?.spokenClips;
 let lastNotice=-Infinity;
 function feedback(reason,force){
   if(!force&&performance.now()-lastNotice<5000)return;
   lastNotice=performance.now();
   const message=reason==='not-allowed'?'音声の再生が止められました。試聴か読上げをタップしてください。'
     :reason==='unavailable'||reason==='language-unavailable'||reason==='voice-unavailable'?
       '端末の英語音声が使えません。SafariかChromeで開いてください。'
     :'音声を再生できません。もう一度タップしてください。';
   if(ENV.core?.ui?.toast)ENV.core.ui.toast(message);
   else ttsNotice();
 }
 function touch(holding,accept){
   held=holding;
   if(holding)return;
   const job=retryOnLift;retryOnLift=null;
   if(accept&&job)play(job);
 }
 function enabled(manual=false){
   return ENV.mounted&&!document.hidden&&APP.view==='play'&&
     (manual||SET()?.speak!=='off'&&ENV.core?.settings?.get?.('voice')!==false);
 }
 function stop(){
   pending=retryOnLift=null;
   const old=active;
   active=null;
   // Only stop work still owned by this view, never a new exercise or a town voice.
   if(old)try{old.speech.stop?.()}catch{}
 }
 function play(job){
   const {text,manual,order}=job;
   if(!enabled(manual)||!text)return;
   const speech=ENV.core?.speech;
   if(!speech?.speak){feedback('unavailable',manual);return}
   stop();
   active=job;job.speech=speech;
   function finish(reason){
     if(active!==job)return;
     const interrupted=reason==='canceled'||reason==='interrupted';
     // Some mobile browsers first grant audio during pointerup, after a drag
     // already committed several choices. Retry the current phrase once.
     if(reason==='not-allowed'&&held&&!order&&!manual&&!job.retried){
       const latest=pending||job;
       retryOnLift={...latest,text:latest.phrase||latest.text,retried:true,started:false};
       active=pending=null;return;
     }
     if(reason&&!interrupted&&!job.started&&clips&&job.speech!==clips&&clips.has(text)){
       job.speech=clips;
       try{
         clips.speak(text,{rate:(job.speed||1)*(ENV.core.settings?.get?.('rate')||1),
           onstart:()=>{job.started=true},onend:()=>finish(),onerror:e=>finish(e||reason)});
       }catch{finish(reason)}
       return;
     }
     active=null;
     const next=pending;pending=null;
     if(reason){
       if(order)mutedOrder=true;
       if(!interrupted)feedback(reason,manual);
     }else if(next&&SET()?.speak===job.mode)play(next);
     job.wake?.();
   }
   // Same pronunciation of the standalone pronoun, speed and manual override as say().
   // Unlike say(), order playback also needs start / completion / cancellation events.
   try{
     speech.speak(/^I[.!?]?$/i.test(text)?'eye':speechText(text,job.parts),{
       rate:.9*(job.speed||1),manual:!!manual,onstart:()=>{job.started=true},
       onend:()=>finish(),onerror:reason=>finish(reason||'failed')
     });
   }catch{finish('failed')}
 }
 function speak(role,d,label='',wake){
   const manual=role==='manual'||role==='test',mode=SET()?.speak;
   if(!enabled(manual)){stop();return}
   if(role==='test'){cueWord='';play({text:label,manual,mode,role});return}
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
   const next={text,parts:cue?null:parts,manual,mode,phrase:cue?'':phrase,role,order:!!wake,wake};
   // Keep one tail, not a backlog of old sentences. A replacement or changed word
   // order supersedes the old draft. Append-only taps can finish their first word.
   if(!wake&&active?.role==='cue'&&!manual&&!cue&&(role==='P'||role==='S')&&mode==='chunk'&&active.mode===mode){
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
 function order(part,wake,first,speed=1){
   if(first){stop();mutedOrder=false}
   const text=clean(part.en);
   if(!mutedOrder&&/[a-z]/i.test(text))play({order:true,text,wake,speed,parts:[part]});
 }
 return {speak,touch,stop(){cueWord='';stop()},order,starting:()=>active?.order&&!active.started,waiting:()=>!!active?.order,
   stopOrder(){if(active?.order)stop()}};
}
