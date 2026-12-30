import {claimGesture} from './stroke.js';
import {APP,timelineTarget,updateTimeline} from '../play.js';

// Move the original timeline (including its labels, icons, ticks and locks).
// The slot survives redraws while the learner drags through multiple tenses.
export function createTimeline(root,refresh,edit){
 let drag;
 function park(){
   const el=root.querySelector('.lab-timebar > #tline');
   if(el)root.querySelector('#canvas').append(el);
 }
 function release(){
   if(!drag)return;
   const {slot,id,abort,el}=drag;
   drag=null;abort.abort();APP.tlBusy=false;
   if(slot.hasPointerCapture(id))slot.releasePointerCapture(id);
   el.classList.remove('drag');
 }
 function cancel(){
   if(!drag)return;
   drag.m.tense=drag.initial;
   release();
 }
 function mount(parent,m){
   const el=root.querySelector('#tline');
   if(!el)return;
   const dock=document.createElement('div');
   dock.className='lab-timebar';
   parent.append(dock);dock.append(el);updateTimeline();
   dock.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag||e.target.closest('button'))return;
     e.preventDefault();e.stopPropagation();
     claimGesture(e);
     const slot=dock.closest('#slot'),id=e.pointerId,initial=m.tense;
     const abort=new AbortController(),options={signal:abort.signal};
     drag={abort,el,slot,id,m,initial};APP.tlBusy=true;
     slot.setPointerCapture(id);el.classList.add('drag');
     function move(ev){
       if(ev.pointerId!==id||!drag)return;
       const next=timelineTarget(el,m,ev.clientX,ev.target);
       if(!next||next===m.tense)return;
       m.tense=next;refresh();
       navigator.vibrate?.(8);
     }
     function end(ev){
       if(ev.pointerId!==id||!drag)return;
       if(ev.type==='pointerup'&&Math.abs(ev.clientX-e.clientX)>5)move(ev);
       const next=m.tense;
       m.tense=initial;release();
       if(ev.type!=='pointerup'){refresh();return}
       // A gesture is one native undo step, with one reading on release.
       if(next!==initial)edit(()=>{APP.tenseSet=true;m.tense=next});
     }
     slot.addEventListener('pointermove',move,options);
     for(const event of ['pointerup','pointercancel','lostpointercapture'])slot.addEventListener(event,end,options);
     move(e);
   },true);
 }
 return {mount,park,dispose(){cancel();park()}};
}
