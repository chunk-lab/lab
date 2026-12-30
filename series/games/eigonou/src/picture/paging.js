import {claimGesture} from './stroke.js';
import './paging.css';

// Sliding one tile in the dictionary previews the adjacent word. A sweep
// across the row turns the page. Pausing on a word keeps drag-to-choose.
export function direction(start,end,width,preview=false){
 const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
 const min=preview&&end.timeStamp-start.timeStamp>=95 ? .37 : .15;
 if(Math.abs(dx)<Math.max(32,width*min)||Math.abs(dx)<Math.abs(dy)*1.65)return 0;
 if(preview&&end.timeStamp-start.timeStamp>410)return 0;
 return dx<0?1:-1;
}
export function turn(grid,delta){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   grid.animate?.([{opacity:.55,translate:(delta*18)+'px 0'},{opacity:1,translate:'0 0'}],{duration:150});
}
export function swipe(grid,move){
 // A grid can be repopulated in place by a search or a clause step.
 grid.stopPaging?.();
 const controller=new AbortController(),opt={signal:controller.signal};
 grid.stopPaging=()=>{controller.abort();grid.classList.remove('page-swipe');delete grid.stopPaging};
 grid.classList.add('page-swipe');
 let start,claimed;
 grid.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('input,select,.prep-pad,.degree-title')||grid.matches('.story-rail'))return;
   start=e;claimed=false;
   if(e.target.closest('button'))claimGesture(e);
 },opt);
 grid.addEventListener('pointermove',e=>{
   if(e.pointerId!==start?.pointerId||claimed||!direction(start,e,grid.clientWidth))return;
   claimGesture(e);claimed=true;
   grid.setPointerCapture(e.pointerId);
 },opt);
 // Prevent browser fling inertia from swallowing the next tap.
 grid.addEventListener('touchmove',e=>{
   if(start&&e.cancelable&&e.touches.length===1&&direction(start,e.touches[0],grid.clientWidth))e.preventDefault();
 },{passive:false,signal:controller.signal});
 grid.addEventListener('pointerup',e=>{
   if(e.pointerId!==start?.pointerId)return;
   const origin=start;start=null;
   const d=direction(origin,e,grid.clientWidth);
   if(d&&claimed)move(d);
   else if(!claimed&&Math.abs(e.clientX-origin.clientX)<16&&Math.abs(e.clientY-origin.clientY)<16){
     const choice=origin.target.closest('button');
     if(choice&&grid.contains(choice))choice.click();
   }
 },opt);
 grid.addEventListener('pointercancel',()=>{start=null},opt);
}
export function arrows(box,move){
 return [-1,1].map(d=>{
   const b=document.createElement('button');b.type='button';b.textContent=d<0?'◁':'▷';
   b.className='page-arrow';b.setAttribute('aria-label',d<0?'前の候補':'次の候補');
   // Some mobile browsers suppress the compatibility click after a flick.
   // Resolve the arrow on release, keeping keyboard activation independent.
   let press;
   b.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||b.disabled)return;
     claimGesture(e);e.stopPropagation();e.preventDefault();
     press=e;b.setPointerCapture(e.pointerId);
   };
   b.onpointercancel=b.onlostpointercapture=()=>{press=null};
   b.onpointerup=e=>{
     if(press?.pointerId!==e.pointerId)return;
     const start=press;press=null;
     const swipe=direction(start,e,box.clientWidth);
     if(swipe)move(swipe);
     else if(Math.abs(e.clientX-start.clientX)<18&&Math.abs(e.clientY-start.clientY)<18)move(d);
   };
   b.onclick=e=>{if(!e.detail&&!e.pointerType)move(d)};
   box.append(b);return b;
 });
}
export function pages(grid,rows,draw,per=12){
 grid.stopPaging?.();
 if(rows.length<=per){rows.forEach(draw);return}
 const bar=document.createElement('div');bar.className='page-pair';grid.append(bar);
 const [prev,next]=arrows(bar,move);
 const count=document.createElement('span');count.setAttribute('aria-live','polite');next.before(count);
 let start=0;
 function show(){
   while(grid.lastChild!==bar)grid.lastChild.remove();
   rows.slice(start,start+per).forEach(draw);
   count.textContent=(1+start/per)+' / '+Math.ceil(rows.length/per);
   prev.disabled=!start;next.disabled=start+per>=rows.length;
 }
 function move(d){
   if((d<0?prev:next).disabled)return;
   start+=d*per;show();turn(grid,d);
   const host=grid.closest('.follow-content');if(host)host.scrollTop=0;
 }
 show();swipe(grid,move);
}
