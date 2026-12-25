import {createOrderText,spokenPair} from './orderText.js';
import {ENV} from '../env.js';
import {createPictureVoice} from './voice.js';
import {APP} from '../play.js';
import {rig} from './rig.js';
import {labParts,conceptForDraft} from './meaning.js';
import {labPaint} from './paint.js';
// One controller for draft, completed and replay. A new commit invalidates timed cues.
function resolveDrawing(draft=false){
 if((!draft&&!APP.finished)||APP.view!=='play')return null;
 const model=labParts.read();
 const scope=APP.reelKey?.split('.')[0]||(APP.pictureOwner===APP.S.main&&APP.pictureClause);
 if(model&&APP.finished&&model.scenes[scope])model.key=scope;
 return conceptForDraft(model);
}
export function createScene(root,failed,hit){
 const host=root.querySelector('#scene'),layer=document.createElement('div'),canvas=document.createElement('canvas');
 const app=root.querySelector('#app'),board=root.querySelector('#canvas');
 const back=document.createElement('button');
 back.type='button';back.className='lab-picture-back';back.textContent='‹ 戻る';
 back.setAttribute('aria-label','骨組みに戻る');
 back.onclick=()=>root.querySelector('#slbb')?.click();
 board?.append(back);
 function presentation(on){
   if(!app)return;
   if(!on||!app.classList.contains('lab-wide'))app.classList.remove('lab-tools');
   app.classList.toggle('lab-wide',on);
   const close=root.querySelector('#dkmenu');
   if(close)close.textContent=on?'絵に戻る':'＋ メニューを開く';
 }
 const g=canvas.getContext('2d',{alpha:false});
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
 // Reduce automatic motion only. An explicit play request must still advance the clock.
 const hits=[];
 const voice=createPictureVoice();
 const captions=createOrderText();
 let refreshSound;
 const unsubscribe=ENV.core.settings?.onChange?.((key,value)=>{
   if(key==='voice'){
     if(value===false)stopVoice();
     refreshSound?.();
   }
 });
 let requested=false;
 const playButton=document.createElement('button');
 playButton.type='button';playButton.className='lab-run';
 playButton.setAttribute('aria-label','動きを再生');
 playButton.innerHTML='<span aria-hidden="true">▶</span> 再生';
 const meaning=document.createElement('span');
 meaning.className='lab-meaning';
 const orderButton=document.createElement('button');
 orderButton.type='button';orderButton.className='lab-order finished-order';
 orderButton.textContent='語順再生';orderButton.setAttribute('aria-label','語順に沿って絵と音声を再生');
 layer.className='elab-rig-scene';layer.hidden=true;layer.append(canvas,playButton);host.append(layer);
 canvas.setAttribute('role','img');
 let data=null,s=null,mount=null,focus='',clock=0,flash=0,frame=0,last=0,w=0,h=0,dpr=1,scroll=null;
 // Interpolate only the time reference. Poses, hit regions and props use
 // the same anchor on every frame, including quick reversals on the slider.
 const period=scene=>scene?.past?-1:scene?.future?1:0;
 let position=0,origin=0,move=1,hasTimeBar=false;
 let sequence=null,step=0,lastKey='',revision=0,scaleId=0,lit=null,shown=null;
 function centerChunk(key){
   const strip=root.querySelector('#chunks');
   const token=Array.from(strip?.querySelectorAll('.ck')||[]).find(el=>el.dataset.key===key);
   if(token)strip.scrollLeft+=token.getBoundingClientRect().left+token.offsetWidth/2-strip.getBoundingClientRect().left-strip.clientWidth/2;
 }
 function highlight(key){
   if(lit?.dataset.labKey===key&&lit?.isConnected)return;
   lit?.classList.remove('lab-lit');lit=null;
   if(!key)return;
   const query=mount===host?'.finscroll [data-lab-key]':'.pic-line [data-lab-key]';
   lit=Array.from(root.querySelectorAll(query)).find(node=>node.dataset.labKey===key);
   if(!lit)return;
   lit.classList.add('lab-lit');
   const panel=lit.closest('.finscroll');
   if(panel){
     const a=lit.getBoundingClientRect(),b=panel.getBoundingClientRect();
     if(a.top<b.top||a.bottom>b.bottom)panel.scrollTop+=a.top+a.height/2-b.top-b.height/2;
     centerChunk(key);
   }
   const row=lit.closest('.pic-line');
   if(row&&row.scrollWidth>row.clientWidth){
     const a=lit.getBoundingClientRect(),b=row.getBoundingClientRect();
     if(a.left<b.left||a.right>b.right)row.scrollLeft+=a.left+a.width/2-b.left-b.width/2;
   }
 }
 function allowMotion(){return requested||!reduced.matches}
 function resetFrame(){
   cancelAnimationFrame(frame);frame=0;last=0;
 }
 const observer=window.ResizeObserver?new ResizeObserver(resize):null;
 observer?.observe(host);
 function switchMount(next){
   if(next===mount&&layer.parentNode===next)return;
   if(mount&&mount!==host)observer?.unobserve(mount);
   mount=next;next.append(layer);if(next!==host)observer?.observe(next);
   layer.classList.toggle('is-edit',next!==host);
   if(next===host)layer.append(orderButton,meaning);else {orderButton.remove();meaning.remove();layer.querySelector('.swguide')?.remove()}
 }
 function render(){
   if(!s||layer.hidden||w<=0||h<=0)return;
   const focusToken=sequence?.[step];
   const bilingual=captions.show(mount===host?host:mount.closest('.pic-home'),mount===host,focusToken,step,sequence?.length);
   // The selected clause may change without remounting the scene (a ribbon
   // tap, adding an infinitive, or stepping through the spoken sentence).
   if(shown!==s){
     layer.dataset.clause=s.key;layer.dataset.place=s.place||'';shown=s;
     layer.dataset.tense=s.tense;layer.dataset.verb=s.verb;layer.dataset.who=s.who||s.subj;
     layer.dataset.style=s.rig?'cast':'concept';
     canvas.setAttribute('aria-label',data.model.signature+'　'+s.title+'　'+(s.gloss||s.type.cue));
   }
   // One continuous action spanning the verb, its arguments and the last modifier.
   const from=focusToken?.from??0,to=focusToken?.to??1;
   const moving=allowMotion();
   const phase=from+(to-from)*(moving?clock:1);
   const hasAction=mount===host||s.verb!=='idle';
   if(playButton.hidden===hasAction)playButton.hidden=!hasAction;
   const show=focusToken?focusToken.role:focus;
   if(mount===host){
     const token=focusToken||s.tokens.find(t=>t.role===show);
     const text=bilingual?'':(!sequence&&show==='verb'&&s.gloss)||token?.ja||s.gloss||s.type.cue||'';
     if(meaning.textContent!==text){meaning.textContent=text;meaning.scrollTop=0}
   }
   if(!bilingual&&focusToken)highlight(focusToken.key);
   else if(lit)highlight(null);
   let hidden;
   if(sequence){
     hidden=new Set(s.tokens.filter(t=>!sequence.slice(0,step+1).some(a=>t.key===a.key)).map(t=>t.role));
   }
   g.setTransform(dpr,0,0,dpr,0,0);
   const choosing=mount?.parentElement?.matches?.('.picking,.receiving');
   if(!moving||move>=1)position=period(s);
   else position=origin+(period(s)-origin)*(move*move*(3-2*move));
   const lastClause=step>0&&sequence?.[step-1]?.cl;
   const previous=lastClause&&lastClause!==s.key?data.model.scenes[lastClause]:null;
   // An infinitive/gerund can be the entire content of the first predicate.
   // Keep it in view outside step-by-step playback, without changing the
   // active clause or the owner of any edit handles.
   const content=!sequence&&s.key==='m'&&!s.obj&&!s.neg&&!s.passive&&
     /^(like|love|enjoy|want|hope|plan|decide|need|try|start|begin|learn|prefer)$/.test(s.word)
       ?data.model.scenes.comp:null;
   hits.length=0;labPaint(g,w,h,{...s,focus:show,content},phase,moving?flash:1,{hits,hidden,bilingual,captionInset:captions.inset,choosing,position,hasTimeBar,full:mount===host||!!mount.closest?.('.orb'),sequence,previous,step,count:sequence?.length,playWidth:mount!==host&&hasAction&&!mount?.closest?.('.orb')?67:0});
   const progress=sequence?(step+clock)/sequence.length:clock;
   const playing=hasAction&&moving&&progress<1;
   playButton.classList.toggle('playing',playing);
   playButton.style.setProperty('--elapsed',(playing?progress*100:0).toFixed(1)+'%');
   if(layer.dataset.role!==show)layer.dataset.role=show;
   layer.dataset.phase=!moving||clock===1?'end':clock===0?'start':clock<.5?'approach':'release';
 }
 function measure(){
   if(!s||!mount||!mount.isConnected||APP.view!=='play')return;
   let H=mount.clientHeight;
   hasTimeBar=mount!==host?!!mount.closest?.('.pic-home')?.querySelector('.lab-timebar')?.offsetHeight:
     !!root.querySelector?.('#dkpanel:not([hidden]) #tline.show');
   if(mount===host){
     let rect=host.getBoundingClientRect(),panel=host.querySelector('.finscroll');
     const changed=scroll!==panel;
     if(changed){
       if(scroll)observer?.unobserve(scroll);
       scroll=panel;
       if(scroll)observer?.observe(scroll);
       // Use the empty space in the header for the temporary gesture cue.
       // Never put it on the face of a character or shift the playback row.
       root.querySelector('.top .lab-swipe-tip')?.remove();
       layer.querySelector('.swguide')?.remove();
       const guide=host.querySelector('.fwspace .swguide');
       const title=app?.querySelector('.top.tidy h1');
       if(guide&&title&&app.classList.contains('lab-wide')){
         guide.classList.add('lab-swipe-tip');
         guide.textContent='絵を左右にスワイプ';
         guide.addEventListener('animationend',()=>guide.remove(),{once:true});
         title.append(guide);
       }else if(guide)layer.append(guide);
     }
     let end=rect.bottom;
     for(let el of [root.querySelector('#dkstrip'),root.querySelector('#dkpanel')])if(el?.offsetHeight)end=Math.min(end,el.getBoundingClientRect().top);
     // Reserve a sentence-independent window for English, translation and the reel.
     // Additional lines scroll inside it instead of displacing the image controls.
     const space=end-rect.top;
     const wide=app?.classList.contains('lab-wide')&&!app.classList.contains('lab-tools');
     const editing=!!APP.reelKey;
     const shelf=wide
       ?Math.max(58,Math.min(editing?176:119,Math.round(space*(editing?.46:.25)),space-136))
       :Math.max(54,Math.min(150,Math.round(space*.44),space-132));
     if(panel&&panel.style.flexBasis!==shelf+'px')panel.style.flexBasis=shelf+'px';
     // Fit long examples within the same slot. Cache the choice between
     // frames and keep native scrolling available at the minimum text size.
     if(panel&&wide){
       const key=[shelf,panel.clientWidth,editing].join('/');
       if(changed||panel.dataset.viewport!==key){
         panel.dataset.viewport=key;
         delete panel.dataset.fit;
         if(panel.scrollHeight>panel.clientHeight+1)panel.dataset.fit='trim';
         if(panel.scrollHeight>panel.clientHeight+1)panel.dataset.fit='tight';
       }
     }else if(panel)delete panel.dataset.viewport;
     if(changed&&panel&&APP.reelKey){
       // On a small display a multi-line sentence can push the active
       // choices below the panel. Bring them into view within that panel.
       centerChunk(APP.reelKey);
       const reel=panel.querySelector('.rband')?.getBoundingClientRect();
       if(reel){
         const b=panel.getBoundingClientRect();
         if(reel.top<b.top||reel.bottom>b.bottom)panel.scrollTop+=reel.bottom-b.bottom+4;
       }
     }
     const top=Math.max(rect.top,panel?.getBoundingClientRect().bottom||0);
     H=Math.round(end)-Math.round(top)-3;
     layer.style.top=Math.round(top-rect.top)+'px';layer.style.height=Math.max(0,H)+'px';
   }else{layer.style.top='0px';layer.style.height='100%'}
   layer.hidden=H<68;
   if(layer.hidden){captions.reset();return}
   captions.fit();
   w=layer.clientWidth;h=canvas.clientHeight;
   dpr=Math.min(2.5,window.devicePixelRatio||1,1250/Math.max(w,h));
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   }
   render();schedule();
 }
 function resize(){cancelAnimationFrame(scaleId);scaleId=requestAnimationFrame(()=>{try{measure()}catch(e){failed(e)}})}
 function seconds(){
   if(s.verb==='kick'&&s.rig&&s.cast.length>1&&!s.future&&!s.neg&&!s.pending)return 3.95/s.rate;
   return (s.rig?rig.seconds[s.verb]||1.1:1.5)/s.rate;
 }
 function schedule(){
   if(!frame&&s&&!layer.hidden&&!document.hidden&&layer.isConnected&&APP.view==='play'&&allowMotion()&&(sequence||clock<1||flash<1))frame=requestAnimationFrame(tick);
 }
 function tick(ts){try{advance(ts)}catch(err){failed(err)}}
 function advance(ts){
   frame=0;
   if(!s||!layer.isConnected||layer.hidden||document.hidden||APP.view!=='play')return;
   if(last&&ts-last<1000/42){schedule();return}
   const dt=last?Math.min(.095,(ts-last)/1000):0;last=ts;
   const duration=sequence?sequence[step].duration:seconds();
   move=Math.min(1,move+dt/.26);
   clock=Math.min(1,clock+dt/duration);flash=Math.min(1,flash+dt/.47);
   render();
   if(sequence&&clock===1){
     // Keep the active word lit until the shared speaker finishes. Its callback
     // schedules the next frame, so slow voices need no busy frame loop.
     if(voice.waiting())return;
     if(step===sequence.length-1){sequence=null;focus='verb';render()}
     else{step++;const ev=sequence[step];s=data.model.scenes[ev.cl];clock=flash=0;render();voice.order(ev,schedule,false)}
   }
   schedule();
 }
 function stopVoice(){
   voice.stop();
   if(sequence){sequence=null;step=0;highlight(null);captions.reset();focus='verb';render()}
 }
 function speak(role,d,label){
   if(sequence){stopVoice();render();schedule()}
   voice.speak(role,d,label);
 }
 function focusPart(role,key,intent=false){
   if(!data)return;
   voice.stopOrder();sequence=null;step=0;
   let next=data.model.scenes[key]||data.model.scenes.m;
   if(next!==s||role==='verb'){clock=0;requested=intent;resetFrame()}
   s=next;focus=role||'verb';flash=0;last=0;
   render();schedule();
 }
 function replay(order=false){
   if(!data)return;
   move=1;voice.stopOrder();revision++;sequence=null;step=0;requested=true;resetFrame();
   s=data.model.scenes[data.model.key]||data.model.scenes.m;
   const parts=order&&data.model.parts.filter(p=>data.model.scenes[p.cl]);
   if(parts?.length){
     sequence=parts.map((p,i)=>{
       const m=data.model.scenes[p.cl];
       return {...p,pair:spokenPair(p,m,i)};
     });
     for(const cl of Object.keys(data.model.scenes)){
       const group=sequence.filter(ev=>ev.cl===cl);
       let idx=group.findIndex(ev=>ev.role==='verb');
       if(idx<0)idx=0;
       const span=group.length-idx;
       const m=data.model.scenes[cl],duration=(m.rig?rig.seconds[m.verb]||1.6:1.7)/m.rate;
       let last=0;
       group.forEach((ev,i)=>{
         ev.from=last;
         const f=i<idx?0:(i-idx+1)/span;
         const pair=m.cast.length>1&&m.item==='ball'&&!m.neg&&!m.future;
         // Wait for the object chunk before the first foot makes contact.
         const ready=m.verb==='kick'?(pair ? .215 : .49):m.verb==='give'?.42:0;
         ev.to=last=i<idx?0:f===1?1:ready?ready+(1-ready)*(i-idx)/(span-1):f;
         ev.duration=Math.max(ev.pair.seconds,(ev.to-ev.from)*duration);
       });
     }
     s=data.model.scenes[sequence[0].cl];
   }
   clock=flash=last=0;focus='verb';measure();
   if(sequence)voice.order(sequence[0],schedule,true);
   else if(order)speak('play',data);
 }
 function show(next,target){
   if(!next){hide();return}
   const old=data,main=next.model.scenes.m;
   const changed=old?.identity!==next.identity;
   const input=target!==host;
   const movingHost=target!==mount;
   const key=input?'':APP.reelKey||'';
   const newFocus=next.focus||'verb';
   const clause=next.model.scenes[next.model.key]||main;
   const previous=old?.model.scenes[clause.key],cur=clause;
   if(changed||!s||!sequence&&old?.model.key!==next.model.key){
     voice.stopOrder();revision++;sequence=null;step=0;requested=false;resetFrame();
     const onlyCast=previous&&previous.place===cur.place&&previous.sid!==cur.sid&&previous.verb===cur.verb&&previous.tense===cur.tense&&previous.neg===cur.neg&&previous.obj===cur.obj&&previous.iobj===cur.iobj;
     const timeChanged=previous&&previous.tense!==cur.tense;
     origin=position;
     move=timeChanged&&previous.sid===cur.sid&&position!==period(clause)&&!reduced.matches?0:1;
     if(!onlyCast||clock>=1||previous?.cast.length!==cur.cast.length)clock=0;
     const placeEdited=!input&&cur.place&&(key.endsWith('.place')||previous?.place!==cur.place);
     focus=placeEdited?'place':onlyCast?'subj':timeChanged?'aux':!input?'verb':newFocus;
     last=flash=0;s=clause;
   }else if(movingHost&&!input&&!sequence&&clock>=1){
     // An action that finished before the user confirmed the sentence should be seen on completion.
     requested=false;clock=flash=last=0;focus='verb';s=clause;
   }else if(!movingHost&&(input&&old.focus!==newFocus||!input&&key&&key!==lastKey)){
     data=next;focusPart(input?newFocus:key.split('.').at(-1),input?clause.key:key.split('.')[0]);
   }
   data=next;lastKey=key;switchMount(target);
   presentation(!input&&!!root.querySelector('.top .eg-more'));
   if(target===host)host.dataset.drawing='meaning';else host.removeAttribute('data-drawing');
   measure();if(!observer)resize();
 }
 function hide(){
   captions.reset();
   if(APP.view!=='play')voice.stop();else voice.stopOrder();
   cancelAnimationFrame(frame);cancelAnimationFrame(scaleId);frame=last=0;layer.hidden=true;requested=false;
   root.querySelector('.top .lab-swipe-tip')?.remove();
   presentation(false);highlight(null);host.removeAttribute('data-drawing');revision++;data=s=sequence=shown=null;
   if(mount&&mount!==host)observer?.unobserve(mount);
   mount=null;
 }
 function update(){
   if(APP.view!=='play'){hide();return}
   if(APP.finished)show(resolveDrawing(),host);
 }
 const events=new AbortController(), signal=events.signal;
 root.addEventListener('click',ev=>{
   if(APP.view!=='play'||!data)return;
   if(ev.target.closest('.lab-run')){
     ev.preventDefault();ev.stopPropagation();replay();speak('play',data);return;
   }
   const chip=ev.target.closest('.fc2,#chunks .ck,.slsk .ck');
   const order=ev.target.closest('.lab-order');
   if(order){ev.preventDefault();ev.stopPropagation();replay(true);return}
   if(!chip){
     if(layer.hidden||!s||Date.now()-(APP.swipeAt||0)<400)return;
     if(!ev.target.closest('.fwspace,.pic-stage')||ev.target.closest('.orb-controls'))return;
     const rect=canvas.getBoundingClientRect();
     const x=ev.clientX-rect.left,y=ev.clientY-rect.top;
     if(x<0||x>w||y<0||y>h)return;
     for(let i=hits.length-1;i>=0;i--){
       const p=hits[i];
       if(Math.abs(x-p.x)<=p.a&&Math.abs(y-p.y)<=p.b){
         ev.preventDefault();ev.stopPropagation();hit(p.role,s.key);return;
       }
     }
     replay();
     return;
   }
   const slot=chip.dataset.r,part=ev.target.closest('[data-lab-key]')?.dataset.labKey||chip.dataset.key||'';
   const parts=data.model.parts;
   const sel=parts.find(p=>p.key===part)||parts.find(p=>p.cat===chip.dataset.cat);
   const name=sel?.role||({S:'subj',V:'verb',O:'obj',T:'place',L:'lead'})[slot];
   if(mount===host&&sel){APP.pictureOwner=APP.S.main;APP.pictureClause=sel.cl}
   const id=revision;
   if(name)requestAnimationFrame(()=>{if(id===revision&&data&&APP.view==='play'){focusPart(name,sel?.cl||'m',true)}});
 },{capture:true,signal});
 host.addEventListener('lab-resize',resize,{signal});
 window.addEventListener('resize',resize,{signal});
 document.addEventListener('visibilitychange',()=>{resetFrame();if(document.hidden)stopVoice();else measure()},{signal});
 reduced.addEventListener?.('change',()=>{resetFrame();voice.stopOrder();requested=false;sequence=null;measure()},{signal});
 window.addEventListener('pageshow',()=>{resetFrame();resize()},{signal});
 window.addEventListener('pagehide',stopVoice,{signal});
 return {preview:show,replay,hide,update,speak,stopVoice,touch:voice.touch,
   watchSound(fn){refreshSound=fn},
   dispose(){unsubscribe?.();refreshSound=null;stopVoice();hide();observer?.disconnect();events.abort();back.remove();layer.remove()}};
}
