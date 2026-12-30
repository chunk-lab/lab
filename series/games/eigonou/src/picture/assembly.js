import {SET} from '../common.js';
import {ENV} from '../env.js';
import {cue} from './cues.js';
import './assembly.css';

const artwork={
 book:'<path fill="#215b72" d="M3 12Q13 9 24 15Q35 9 45 12V40Q35 37 24 43Q12 37 3 40Z"/><path fill="#fffcdd" d="M6 7Q15 6 23 12V38Q15 32 6 34ZM42 7Q33 6 25 12V38Q33 32 42 34Z"/><path fill="#e76040" d="M32 8L38 7V24L35 21L32 25Z"/><path stroke="#dfaa55" stroke-width="2.6" d="M10 15L19 17M10 20L19 22M10 25L18 27"/>',
 more:'<path fill="#da8028" d="M24 3Q27 3 31 16L45 20Q47 23 36 32L37 45Q35 47 24 40Q12 47 10 44L12 31Q1 23 3 19L17 16Z"/><path fill="#ffcf53" d="M24 1Q27 1 31 14L45 18Q47 21 35 29L37 42L24 36L11 42L13 29Q1 21 3 18L17 14Z"/><path stroke="#734126" stroke-linecap="round" stroke-width="4" d="M24 16V30M17 23H31"/>',
 back:'<path stroke="#265478" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none" d="M19 9L7 21L19 32M8 21H28Q41 21 41 39"/>'
};
function icon(b,id,label){
 b.setAttribute('aria-label',label);b.title=label;
 const span=document.createElement('span');
 span.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48">'+artwork[id]+'</svg>';
 b.prepend(span);
}
function button(parent,cls,label,fn){
 const b=document.createElement('button');b.type='button';b.className=cls;
 b.textContent=label;b.onclick=fn;parent.append(b);return b;
}
function knock(){
 const prefs=SET();
 if(prefs.joinSound){
   ENV.core.sound?.beep(320,.055,'triangle',.13);
   ENV.core.sound?.beep(1420,.085,'sine',.05);
 }
 if(prefs.joinTouch&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(12);
}
// Only the visual cue travels. The real tab and all gesture targets are live
// from the start, including when a single pointer crosses several redraws.
export function createAssembly(){
 let last='',cancel;
 function clear(){cancel?.();last=''}
 function animate(panel,field,line){
   const pending=!!cancel;
   cancel?.();
   const chip=line.querySelector('[aria-current=step]');
   const word=chip?.querySelector('b');
   const title=chip?.querySelector('small')?.textContent;
   const prompt=chip?.classList.contains('blank')?word?.textContent:chip?.dataset.prompt;
   const signature=[panel.dataset.step,title,prompt,panel.dataset.sheet,chip?.dataset.context].join('|');
   const same=signature===last&&!pending;last=signature;
   const prefs=SET();
   if(field.querySelector('.picture-ring')||prefs.assembly==='off')return;
   const motion=!!panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   const joined=[...line.querySelectorAll('[data-lab-key].hlc')].at(-1);
   if(motion&&joined&&!same)joined.animate([{transform:'scale(.85)'},{transform:'scale(1.04)'},{transform:'none'}],{duration:205});
   if(!chip||!prompt||same||panel.dataset.sheet&&!chip.classList.contains("pending-role")){
     if(joined&&!same&&!prompt)knock();
     return;
   }
   // Initial layout can happen under the town loader or before the
   // standalone screen becomes visible. Start the reading clock on screen.
   const opening=panel.dataset.step==='S'&&!line.querySelector('[data-lab-key]');
   if(opening||!field.clientWidth){
     const visible=new IntersectionObserver(ready);
     const cover=new MutationObserver(ready);
     const disarm=cancel=()=>{
       visible.disconnect();cover.disconnect();
       document.removeEventListener('visibilitychange',ready);
       cancel=null;
     };
     let onScreen=false;
     function ready(entries){
       if(cancel!==disarm)return;
       if(entries?.[0]?.target===field)onScreen=entries[0].isIntersecting;
       if(!chip.isConnected){clear();return}
       if(!onScreen||document.hidden||!field.clientWidth||!field.clientHeight)return;
       const loader=document.querySelector('.md-preload');
       if(loader?.getClientRects().length){
         cover.observe(loader.parentNode,{childList:true});
         cover.observe(loader,{attributes:true,attributeFilter:['hidden','class']});
         return;
       }
       cancel();play();
     }
     document.addEventListener('visibilitychange',ready);
     visible.observe(field);
   }else play();
   function play(){
     const box=panel.getBoundingClientRect(),stage=field.getBoundingClientRect(),end=chip.getBoundingClientRect();
     if(end.width<1)return;
     const hint=document.createElement('div');
     hint.className='role-flight';hint.setAttribute('aria-hidden','true');
     const small=document.createElement('small');small.textContent=title;
     const question=document.createElement('strong');question.textContent=prompt;
     hint.append(small,question);panel.append(hint);
     const cx=stage.left+stage.width/2,cy=stage.top+stage.height*.44;
     const dx=end.left+end.width/2-cx,dy=end.top+end.height/2-cy;
     hint.style.left=(cx-box.left)+'px';hint.style.top=(cy-box.top)+'px';
     const skip=button(panel,'role-skip','送る ›',()=>finish(false));
     skip.style.top=(stage.top-box.top+4)+'px';
     skip.style.left='50%';
     skip.setAttribute('aria-label','役割の演出を送る');
     chip.classList.add('arriving');
     // The question is regular, fully visible content. Animation timing
     // (including a system animation scale of zero) never owns reading time.
     const center='translate(-50%,-50%)';
     hint.style.transform=center;
     let flight;
     let timer=setTimeout(()=>{
       if(!motion||!hint.isConnected){finish(true);return}
       flight=hint.animate([
         {transform:center},
         {transform:center+' translate('+dx+'px,'+dy+'px) scale('+end.width/hint.offsetWidth+','+end.height/hint.offsetHeight+')'}
       ],{duration:480,easing:'cubic-bezier(.4,0,.35,1)',fill:'forwards'});
       // A device can complete or suppress motion before we attach onfinish.
       if(flight.playState==='finished'){finish(true);return}
       flight.onfinish=flight.oncancel=()=>finish(true);
       timer=setTimeout(()=>finish(true),550);
     },prefs.assembly==='slow'?3000:1500);
     function finish(land){
       if(!hint.parentNode)return;
       cancel=null;clearTimeout(timer);
       if(flight){flight.onfinish=flight.oncancel=null;flight.cancel()}
       hint.remove();skip.remove();
       chip.classList.remove('arriving');
       if(!land||!chip.isConnected||!chip.offsetWidth)return;
       if(motion)chip.animate([{transform:'scale(.88)'},{transform:'scale(1.05)'},{transform:'none'}],{duration:175});
       knock();
     }
     cancel=()=>finish(false);
   }
 }
 function mount(panel,takeBack){
   if(!panel.classList.contains('orb'))clear();
   const foot=panel.querySelector('.pic-footer'),line=panel.querySelector('.pic-line');
   if(!foot||!line)return;
   const field=panel.querySelector('.orb-field')||panel;
   const app=panel.closest('#app');
   panel.classList.add('assembly','story');
   // Keep a single set of native actions. Only change where they are mounted.
   const undo=foot.querySelector('.orb-undo');
   const header=app.querySelector('.eg-commands');
   header?.querySelector('.orb-undo')?.remove();
   if(undo&&header)header.prepend(undo);
   else if(header&&takeBack)header.prepend(button(header,'orb-undo','↶ 戻す',takeBack));
   const book=foot.querySelector('.quick-lookup');
   const finish=foot.querySelector('.pic-finish');
   const row=document.createElement('div');row.className='role-row';
   line.before(row);row.append(line);
   if(finish&&!finish.disabled){
     row.append(finish);finish.textContent='✓';finish.title='完成';
     finish.setAttribute('aria-label','英文を完成する');
   }
   const back=panel.querySelector('.pic-top .quick-target')||Array.from(foot.children).find(b=>/^(‹|前の円)/.test(b.textContent));
   const rail=document.createElement('div');rail.className='scene-tools';
   const surface=field===panel?panel:document.createElement('div');
   if(field!==panel){
     surface.className='scene-surface';field.before(surface);surface.append(field);
   }
   surface.append(rail);
   if(book){
     rail.append(book);book.firstChild.remove();
     icon(book,'book','辞書　上で絵、左でA–Z、左上で熟語');
   }
   if(back){
     rail.append(back);back.classList.add('scene-back');
     const label=back.textContent;back.textContent='';icon(back,'back',label);
   }
   const layer=document.createElement('div');layer.className='scene-choices';layer.hidden=true;
   surface.append(layer);
   if(panel.dataset.sheet)surface.classList.add('in-sheet');
   const star=button(rail,'scene-star','',()=>toggle(layer.hidden));
   icon(star,'more','絵からつづきを選ぶ・時制・慣用句');
   star.setAttribute('aria-expanded','false');
   function toggle(on){
     if(on)cancel?.();
     layer.hidden=!on;star.setAttribute('aria-expanded',String(on));
     if(on)layer.scrollTop=0;
   }
   const close=button(layer,'scene-close','×',()=>toggle(false));
   close.setAttribute('aria-label','絵に戻る');
   const picks=panel.querySelector(':scope > .next-options');
   const player=panel.querySelector(':scope > .picture-player');
   const controls=panel.querySelector(':scope > .orb-bar');
   if(picks){foot.prepend(...picks.children);picks.remove()}
   layer.append(foot);
   if(player)layer.append(player);
   if(controls){
     panel.insertBefore(controls,field===panel?row.nextSibling:surface);
     if(!controls.hidden)panel.classList.add('adjusting');
   }
   const adjust=foot.querySelector('.story-adjust');
   if(adjust){
     const sync=()=>{
       panel.classList.toggle('adjusting',!controls.hidden);
       if(!controls.hidden){rail.append(adjust);toggle(false)}
       else foot.append(adjust);
     };
     adjust.addEventListener('click',sync);sync();
   }
   for(const b of foot.children){
     b.classList.remove('in-menu');
     const key=b.dataset.suggest||b.dataset.follow||(
       b===adjust?'time':b.matches('.pic-place')?'place':b.matches('.mw-frame')?'phrases':
       b.matches('.hands')?'object':b.matches('.feet')?'purpose':b.matches('.pic-lead')?'order':
       /人|誰/.test(b.textContent)?'with':'');
     if(key)cue(b,key);
     else cue(b,b.matches('.pic-browse')?'related':'O');
   }
   if(foot.childElementCount<=8)foot.classList.add('petals');
   layer.addEventListener('click',e=>{if(e.target===layer||e.target.closest('.picture-player button'))toggle(false)});
   layer.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);star.focus()}});
   if(field!==panel){
     field.addEventListener('click',e=>{if(e.target===field||e.target.classList.contains('story-sky'))toggle(true)});
   }
   const nested=grid=>{
     const {role,title,prompt}=grid.dictionary;
     const labels={S:'主役',R:'相手',V:'動き',C:'ようす',O:'対象',P:'場所',M:'程度',prep:'前置詞',noun:'名詞',join:'つなぎ'};
     line.querySelector('.pending-role')?.remove();
     line.querySelectorAll('.blank').forEach(b=>b.hidden=true);
     line.querySelectorAll('[aria-current]').forEach(b=>{b.removeAttribute('aria-current');b.setAttribute('aria-pressed','false')});
     const chip=document.createElement('span');chip.className='pic-word blank pending-role';
     chip.dataset.context=title;chip.dataset.role=role;chip.setAttribute('aria-current','step');
     const label=document.createElement('small');label.textContent=labels[role];
     const word=document.createElement('b');word.textContent=prompt;chip.append(label,word);
     line.append(chip);panel.dataset.step=role;line.scrollLeft=line.scrollWidth;
     animate(panel,field,line);
   };
   const grid=field.querySelector('.pic-clauses');
   if(grid?.dictionary)nested(grid);
   else if(panel.classList.contains('orb')){
     const current=line.querySelector('[aria-current]');
     if(current)line.scrollLeft+=current.getBoundingClientRect().right-line.getBoundingClientRect().right;
     animate(panel,field,line);
   }
   field.addEventListener('rolechange',e=>nested(e.target));
 }
 return {mount,clear};
}
