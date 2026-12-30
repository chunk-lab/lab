import {claimGesture} from './stroke.js';
import {bindModalWheel} from './modalWheel.js';
import './nativeBars.css';
import {SB, sbDockHtml, sbReflSync, sbM} from '../slot.js';
import {toggleBar} from '../play.js';
import {predV} from '../engine.js';
import {isVc,vcForms} from '../vcomp.js';

// Same controls as the finished sentence. In the builder the edit has to
// stay in the current slot, with its picture, history and reading attached.
export function mountNativeBars(parent,{m,edit,guard,applyModal,redraw}){
 if(m.type!=='normal')return;
 const host=document.createElement('div');
 host.className='lab-native';
 host.innerHTML=sbDockHtml(m,true);
 parent.append(host);
 const subjects=host.querySelector('.subjbar');
 bindModalWheel(host.querySelector('.mw-trigger'),m,guard(applyModal));
 if(isVc(m)&&vcForms(predV(m)).length>1){
   const label=host.querySelector('.dklab'),form=m.subs.comp.c.vform;
   label.className='vcswap';label.dataset.control='vc';
   label.setAttribute('aria-label',form==='to'?'ing に変更':'to に変更');
   label.innerHTML='<span>to</span><span>ing</span>';
   label.children[form==='to'?0:1].classList.add('on');
 }
 function change(key){
   if(key.startsWith('p:')){
     if(m.q?.wh==='subj')m.q=null;
     m.subj=key;sbReflSync(m);
   }else toggleBar(m,key);
 }
 function pick(key){
   if(key===m.subj&&m.q?.wh!=='subj')return;
   edit(()=>{
     if(key.startsWith('p:'))SB.np.S=null;
     change(key);
   },'edit','',key==='q'&&!!m.q?.wh);
 }
 subjects.setAttribute('role','group');subjects.setAttribute('aria-label','主語');
 for(const button of host.querySelectorAll('[data-control]')){
   const disabled=button.classList.contains('off');
   button.setAttribute('role','button');
   button.setAttribute('aria-disabled',String(disabled));
   button.setAttribute('aria-pressed',String(button.classList.contains('on')));
   button.tabIndex=disabled?-1:0;
   if(disabled)continue;
   button.onclick=guard(ev=>{ev.stopPropagation();pick(button.dataset.control)});
   button.onkeydown=ev=>{
     if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();button.click()}
   };
 }
 // Capture on the stable slot as the picture and its controls are
 // replaced on every preview. Release once for one undo and one reading.
 function start(ev){
   if(!ev.isPrimary||ev.button!==0)return;
   ev.preventDefault();ev.stopPropagation();
   claimGesture(ev);
   const slot=host.closest('#slot'),id=ev.pointerId;
   const abort=new AbortController(),options={signal:abort.signal};
   const initial={subj:m.subj,obj:m.obj,q:m.q,modal:m.modal,semi:m.semi,tense:m.tense};
   const points=Array.from(ev.currentTarget.querySelectorAll('[data-control]'),item=>{
     const {left,right}=item.getBoundingClientRect();
     return {at:(left+right)/2,key:item.dataset.control,off:item.classList.contains('off')};
   });
   let key;
   function move(e){
     if(e.pointerId!==id||m!==sbM())return;
     const pos=e.clientX;
     const p=points.reduce((a,b)=>Math.abs(a.at-pos)<=Math.abs(b.at-pos)?a:b);
     if(p.off||key===p.key)return;
     key=p.key;
     Object.assign(m,initial);
     change(key);redraw();
   }
   function end(e){
     if(e.pointerId!==id)return;
     abort.abort();
     if(slot.hasPointerCapture(id))slot.releasePointerCapture(id);
     if(m!==sbM())return;
     if(e.type==='pointerup')move(e);
     const changed=key&&(m.subj!==initial.subj||m.q!==initial.q||m.modal!==initial.modal);
     Object.assign(m,initial);
     if(changed&&e.type==='pointerup')pick(key);
     else if(key)redraw();
   }
   slot.setPointerCapture(id);
   slot.addEventListener('pointermove',guard(move),options);
   for(const event of ['pointerup','pointercancel','lostpointercapture'])slot.addEventListener(event,guard(end),options);
   move(ev);
 }
 subjects.addEventListener('pointerdown',guard(start));
}
