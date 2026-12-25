import {gasGesture} from './gesture.js';
import {backend} from './gl.js';
import {scene} from './view.js';
import {readKart} from './geometry.js';
import {DRIVERS,clamp} from './tracks.js';
import {painter} from './paint.js';
import {raceAudio} from './audio.js';
import {raceSession} from './session.js';

let RACE_BASE='';
try{if(document.currentScript?.src)RACE_BASE=new URL('.',document.currentScript.src).href;}catch{}
async function decodeImage(data){
 const blob=new Blob([data],{type:'image/webp'});
 if(typeof createImageBitmap==='function')try{return await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});}catch{}
 const url=URL.createObjectURL(blob);
 try{return await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url;});}
 finally{URL.revokeObjectURL(url);}
}
export function mountRace(el,host={}){
 const root=document.createElement('div'),base=host.base||RACE_BASE;
 root.style.cssText='position:absolute;inset:0;overflow:hidden;isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:radial-gradient(ellipse at top,#19477e,#071633 72%);color:white;';
 const inner=document.createElement('div');inner.style.cssText='position:absolute;transform-origin:0 0;top:0;left:0;overflow:hidden;';
 const canvas=document.createElement('canvas'),hud=document.createElement('canvas'),insets=document.createElement('div');
 insets.style.cssText='position:absolute;inset:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
 for(const cv of [canvas,hud])cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;max-width:none;max-height:none;cursor:pointer;';
 hud.setAttribute('role','application');hud.setAttribute('aria-label','チャンクレース。上下キーで加減速、左右でハンドル、Fで近くの相手にトゲ、テンキーで方向指定、スペースで燃料散布。Escで一時停止');hud.tabIndex=0;
 inner.append(canvas,hud);root.append(inner,insets);el.appendChild(root);
 const store='cs:chunkrace:progress-v1';
 const flick=gasGesture(),ctl=new AbortController(),off=[],ptr=new Map(),keys=new Set();
 const on=(o,e,f,opts)=>{o.addEventListener(e,f,opts);off.push(()=>o.removeEventListener(e,f,opts));};
 let dead=false,world,raf=0,last=0,scale3d=1,frames=0,slow=0,frameAt=0,gen=0,loadBusy=false,interrupted='',pitFrame=null,wake=0,lastRAF=0;
 const bytes=async name=>{
  if(host.bytes)return host.bytes(name);
  const uri=base+name+(host.rev?'?v='+encodeURIComponent(host.rev):'');
  const res=await fetch(uri,{signal:ctl.signal});
  if(!res.ok)throw Error('素材を読み込めませんでした。通信を確認してください。');
  return res.arrayBuffer();
 };
 const paint=painter(hud.getContext('2d'));
 const sess=raceSession({
  read(){try{return JSON.parse(localStorage.getItem(store));}catch{}},
  write(v){try{localStorage.setItem(store,JSON.stringify(v));}catch{}},
  ...host,retry:()=>boot(),quality:()=>resize(true),
  screen(name){
   pitFrame=null;
   if(name==='count')last=0;
   if(['run','pit','count'].includes(name))armClock();else stopClock();
   if(name!=='run'||a.race?.cars[0].gasGrace>0){ptr.clear();keys.clear();flick.reset();}host.screen?.(name);}
 },pref=>raceAudio(host,pref,bytes));
 const a=sess.a;
 function resize(force=false){
  if(dead)return;
  const rect=root.getBoundingClientRect(),rw=Math.round(rect.width)||innerWidth,rh=Math.round(rect.height)||innerHeight;
  if(!rw||!rh)return;
  const css=getComputedStyle(insets),safe=['Top','Right','Bottom','Left'].map(k=>parseFloat(css['padding'+k])||0);
  const top=safe[0],bottom=safe[2],availH=Math.max(1,rh-top-bottom),availW=Math.max(1,rw-safe[1]-safe[3]);
  const w=Math.min(availW,availH*420/714),h=Math.min(availH,w*2.34);
  inner.style.width=w+'px';inner.style.height=h+'px';
  inner.style.left=(safe[3]+(availW-w)/2)+'px';inner.style.top=(top+(availH-h)/2)+'px';
  a.w=420;a.h=h*420/w;a.safe={top:0,bottom:0,left:0,right:0};
  const dpr=window.devicePixelRatio||1;
  a.scale=Math.min(2.25,Math.max(1,w*dpr/a.w));
  const width=Math.round(a.w*a.scale),height=Math.round(a.h*a.scale);
  if(hud.width!==width||hud.height!==height){hud.width=width;hud.height=height;}
  const cap=(a.soft?(a.save.lite?530:754):(a.save.lite?916:1380))*a.w/a.h;
  const px=Math.min(cap*scale3d,w*dpr);
  const ww=Math.round(px),hh=Math.round(px*a.h/a.w);
  if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;}
  pitFrame=null;a.dirty=true;ptr.clear();keys.clear();flick.reset();sess.reset();
 }
 function fail(e){
  if(dead)return;
  console.error(e);sess.pause();a.screen='error';a.error=e?.message||'準備に失敗しました。もう一度お試しください。';a.dirty=true;
 }
 async function boot(){
  if(dead||loadBusy)return;
  loadBusy=true;
  const id=++gen;
  a.areas=[];a.screen='load';a.loaded=0;a.dirty=true;a.error='';
  try{
   if(!world){const gpu=backend(canvas,a.save.lite);a.soft=!!gpu.software;resize();world=scene(gpu);}
   async function loadOne(i){
    const data=readKart(await bytes(DRIVERS[i][0]+'.kart'));
    const image=await decodeImage(data.image);
    try{if(!dead&&id===gen){world.install(i,data,image);a.loaded++;a.dirty=true;}}finally{image.close?.();}
   }
   // Bound parallel texture decoding to keep peak memory low on phones.
   const ids=[a.driver,...DRIVERS.map((_,i)=>i).filter(k=>k!==a.driver)];
   const worker=async()=>{while(ids.length&&id===gen&&!dead)await loadOne(ids.shift());};
   await Promise.all([worker(),worker()]);
   if(!dead&&id===gen){
    if(interrupted){a.screen=interrupted;interrupted='';a.dirty=true;last=0;armClock();}
    else sess.menu();
   }
  }catch(e){if(id===gen){gen++;fail(e);}}finally{if(id===gen||a.screen==='error')loadBusy=false;}
 }
 // Some embedded browsers deliver animation frames only once a second. Keep
 // one outstanding RAF and run the same clock on a timer only during such stalls.
 function stopClock(){if(wake)window.clearTimeout(wake);wake=0;}
 function armClock(){
  if(dead||wake||document.hidden||!window.setTimeout||!['count','run','pit'].includes(a.screen))return;
  const now=performance.now(),gap=now-lastRAF;
  const delay=gap>116?Math.max(6,34-(now-last)):Math.max(24,120-gap);
  wake=window.setTimeout(()=>{
   wake=0;
   if(dead||document.hidden||!['count','run','pit'].includes(a.screen))return;
   const t=performance.now();
   if(t-lastRAF>116)drawFrame(t,true);
   armClock();
  },delay);
 }
 function loop(now){
  if(dead)return;
  raf=requestAnimationFrame(loop);
  lastRAF=now;drawFrame(now,false);
 }
 function drawFrame(now,backup){
  if(document.hidden||now<last)return;
  const running=['run','pit','count'].includes(a.screen),menu=a.screen==='menu';
  const budget=1000/(running&&!backup&&a.screen!=='pit'&&!a.save.lite&&!a.soft?60:menu?(a.soft?16:24):30);
  const since=now-frameAt;
  if((running||!a.dirty)&&since<budget-1.5)return;
  if(a.armed){flick.expire(now);a.armed=flick.armed;}
  const dt=last?(now-last)/1000:0;last=now;
  frameAt=since>budget*2||since<budget-1.5?now:frameAt+budget;
  // A slow frame is not a lifecycle change. Actual background/blur events pause below.
  if(!running&&!menu&&!a.dirty)return;
  if(running&&a.screen!=='pit'&&dt>0&&dt<.25){
   if(dt>.045)slow++;
   if(++frames===100){
    if(slow>25&&scale3d>.73){scale3d-=.14;canvas.width=Math.round(canvas.width*.86);canvas.height=Math.round(canvas.height*.86);}
    slow=frames=0;
   }
  }
  try{
   sess.tick(Math.min(1.25,dt));let f;
   // The car is parked during service. Keep the last 3D frame and draw only the quiz.
   if(a.screen==='pit'&&pitFrame===a.race.cars[0].pit)f=null;
   else if(world&&!['error','load'].includes(a.screen)){
    f=world.render(a.race,a.w,a.h,!['run','count','result','pause','pit'].includes(a.screen),a.time,a.save.lite||a.soft);
    pitFrame=a.screen==='pit'?a.race.cars[0].pit:null;
   }
   a.areas=paint(a,f);a.dirty=false;
  }catch(e){fail(e);}
 }
 function coords(e){
  const r=hud.getBoundingClientRect();
  return {x:(e.clientX-r.left)*a.w/r.width,y:(e.clientY-r.top)*a.h/r.height};
 }
 function area(p){for(let i=a.areas.length-1;i>=0;i--){const b=a.areas[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)return b.id;}return '';}
 function refresh(){
  a.pressed.clear();for(const k of keys)a.pressed.add(k);for(const p of ptr.values())a.pressed.add(p.id);
  a.armed=flick.armed;a.dirty=true;
 }
 function down(e){
  if(e.button!=null&&e.button>0||host.blocked?.())return;
  e.preventDefault();e.stopPropagation();sess.unlock();
  try{hud.setPointerCapture(e.pointerId);}catch{}
  const p=coords(e),id=area(p);
  ptr.set(e.pointerId,{...p,id,scr:a.screen,quiz:a.race?.pit?.index});
  if((a.screen==='run'||a.screen==='count')&&id==='gas')flick.down(e.pointerId,e.clientX,e.clientY,e.timeStamp);
  refresh();
  if(a.screen==='run'||id==='pause')sess.action(id);
 }
 function tryFlick(e){
  const dir=flick.move(e.pointerId,e.clientX,e.clientY,e.timeStamp);
  a.armed=flick.armed;
  if(dir==='quick'){sess.action('quick');a.armed=false;return;}
  if(dir!=null){ptr.get(e.pointerId).fired=true;sess.action('attack'+dir);a.armed=false;}
 }
 function move(e){
  const p=ptr.get(e.pointerId);if(!p||a.screen!=='run')return;
  const q=coords(e);
  if(p.id==='gas'){
   tryFlick(e);
   if(!p.fired&&!flick.armed&&area(q)==='brake'){
    flick.up(e.pointerId,e.timeStamp,true);p.id='brake';refresh();
   }
   return;
  }
  if(p.id==='brake'&&area(q)==='gas'){
   p.id='gas';flick.reset();flick.down(e.pointerId,e.clientX,e.clientY,e.timeStamp);refresh();return;
  }
  if(!p.id&&p.x<a.w*.58){
   const d=q.x-p.x;if(Math.abs(d)>4||p.dragging){p.dragging=true;sess.drag(clamp(d/59,-1,1));}
  }
  if(p.id==='left'||p.id==='right'){
   const id=area(q);if(id==='left'||id==='right'){p.id=id;refresh();}
  }
 }
 function up(e){
  const p=ptr.get(e.pointerId);if(!p)return;
  if(p.id==='gas'){
   if(e.type==='pointerup'&&a.screen==='run')tryFlick(e);
   flick.up(e.pointerId,e.timeStamp,e.type!=='pointerup');
  }
  ptr.delete(e.pointerId);refresh();e.preventDefault();
  if(p.dragging)sess.drag(0);
  if(e.type==='pointerup'&&p.scr===a.screen&&p.quiz===a.race?.pit?.index&&a.screen!=='run'&&p.id&&p.id===area(coords(e)))sess.action(p.id);
 }
 const map={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',KeyW:'gas',ArrowUp:'gas',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'drift',Space:'spill',KeyE:'use',KeyF:'quick'};
 const dirs=['Numpad8','Numpad9','Numpad6','Numpad3','Numpad2','Numpad1','Numpad4','Numpad7'];
 function key(e){
  if(dead||host.blocked?.()||!root.isConnected||e.altKey||e.ctrlKey||e.metaKey)return;
  const down=e.type==='keydown',code=e.code,id=map[code],digit=/^Digit[1-4]$/.test(code)?Number(code.slice(5))-1:-1;
  if(!id&&!['Escape','Enter','KeyP','KeyR'].includes(code)&&digit<0&&!dirs.includes(code))return;
  e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(!down){keys.delete(id);refresh();return;}
  if(code==='Escape'||code==='KeyP'){
   if(['run','count','pit'].includes(a.screen))sess.pause();
   else if(a.screen==='pause')sess.action('resume');
   else if(a.screen==='menu'&&a.exit)sess.action('exit');
   else sess.action('back');
  }else if(['run','count'].includes(a.screen)){
   if(a.screen==='count'&&digit>=0&&digit<3)sess.action('choose:'+digit);
   if(id){keys.add(id);refresh();sess.action(id);}
   if(dirs.includes(code))sess.action('attack'+dirs.indexOf(code));
  }else if(a.screen==='pit'&&digit>=0){
   const list=a.areas.filter(b=>/^(chunk|fuel):/.test(b.id));sess.action(list[digit]?.id);
  }
  else if(code==='Enter'){const next={menu:'course',course:'start',help:'helpDone',pause:'resume',result:'again',book:'back',settings:'back'}[a.screen];if(next)sess.action(next);}
  else if((id==='left'||id==='right')&&a.screen==='menu')sess.action(id==='left'?'prev':'next');
  else if((id==='left'||id==='right')&&a.screen==='course')sess.action('track'+((a.course+(id==='left'?2:1))%3));
 }
 const idle=()=>{ptr.clear();keys.clear();flick.reset();sess.reset();sess.pause();last=0;a.dirty=true;};
 on(hud,'pointerdown',down);on(hud,'pointermove',move);
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(hud,k,up);
 on(hud,'contextmenu',e=>e.preventDefault());
 on(window,'keydown',key,true);on(window,'keyup',key,true);
 on(document,'visibilitychange',()=>{if(document.hidden)idle();else{last=0;resize();}});
 on(window,'blur',idle);on(window,'pagehide',idle);on(window,'resize',resize);
 on(canvas,'webglcontextlost',e=>{e.preventDefault();if(dead)return;idle();if(a.race&&!['load','error'].includes(a.screen))interrupted=a.screen;
  gen++;world=null;loadBusy=false;fail(Error('描画が中断されました。再読み込みしてください。'));});
 on(canvas,'webglcontextrestored',()=>{if(!dead)boot();});
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>resize()):null;ro?.observe(root);
 resize();raf=requestAnimationFrame(loop);boot();
 const destroy=()=>{
  if(dead)return;dead=true;stopClock();gen++;ctl.abort();ro?.disconnect();cancelAnimationFrame(raf);
  for(const f of off)f();sess.destroy();world?.dispose();root.remove();
 };
 return {unmount:destroy,stop:destroy,pause:sess.pause};
}
if(typeof window!=='undefined')window.ChunkRace3D={mount:mountRace};

