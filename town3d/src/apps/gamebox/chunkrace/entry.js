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
 root.style.cssText='position:absolute;inset:0;overflow:hidden;isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:#101f42;color:white;';
 const inner=document.createElement('div');inner.style.cssText='position:absolute;transform-origin:0 0;top:0;left:0;overflow:hidden;';
 const canvas=document.createElement('canvas'),hud=document.createElement('canvas'),insets=document.createElement('div');
 insets.style.cssText='position:absolute;inset:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
 for(const cv of [canvas,hud])cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;max-width:none;max-height:none;cursor:pointer;';
 hud.setAttribute('role','application');hud.setAttribute('aria-label','チャンクレース。矢印キーで移動、スペースで技を発動、Escで一時停止');hud.tabIndex=0;
 inner.append(canvas,hud);root.append(inner,insets);el.appendChild(root);
 const store='cs:chunkrace:progress-v1';
 const ctl=new AbortController(),off=[],ptr=new Map(),keys=new Set();
 const on=(o,e,f,opts)=>{o.addEventListener(e,f,opts);off.push(()=>o.removeEventListener(e,f,opts));};
 let dead=false,rot=false,world,raf=0,last=0,scale3d=1,frames=0,slow=0,frameAt=0,gen=0,loadBusy=false,interrupted='';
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
  screen(name){ptr.clear();keys.clear();host.screen?.(name);}
 },pref=>raceAudio(host,pref,bytes));
 const a=sess.a;
 function resize(force=false){
  if(dead)return;
  const rect=root.getBoundingClientRect(),rw=Math.round(rect.width)||innerWidth,rh=Math.round(rect.height)||innerHeight;
  if(!rw||!rh)return;
  rot=rh>rw;
  const w=rot?rh:rw,h=rot?rw:rh;
  inner.style.width=w+'px';inner.style.height=h+'px';
  inner.style.transform=rot?'translateX('+rw+'px) rotate(90deg)':'none';
  a.h=540;a.w=Math.max(780,540*w/h);
  // On tablets and split views letterbox instead of stretching.
  const actualH=Math.min(h,w*540/780);
  const y=(h-actualH)/2;inner.style.height=actualH+'px';
  inner.style.transform=rot?'translateX('+(rw-y)+'px) rotate(90deg)':'translateY('+y+'px)';
  const css=getComputedStyle(insets),v=['Top','Right','Bottom','Left'].map(k=>Math.min(63,(parseFloat(css['padding'+k])||0)*a.w/w));
  const [top,right,bottom,left]=rot?[v[1],v[2],v[3],v[0]]:v;
  a.safe={top:Math.max(0,top-y*a.w/w),right,bottom:Math.max(0,bottom-y*a.w/w),left};
  const dpr=window.devicePixelRatio||1;
  a.scale=Math.min(1.95,Math.max(1,w*dpr/a.w));
  const width=Math.round(a.w*a.scale),height=Math.round(540*a.scale);
  if(hud.width!==width||hud.height!==height){hud.width=width;hud.height=height;}
  const cap=a.soft?(a.save.lite?512:736):(a.save.lite?912:1360);
  const px=Math.min(cap*scale3d,w*dpr);
  const ww=Math.round(px),hh=Math.round(px*540/a.w);
  if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;}
  a.dirty=true;ptr.clear();keys.clear();sess.reset();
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
    if(interrupted){a.screen=interrupted;interrupted='';a.dirty=true;last=0;}
    else sess.menu();
   }
  }catch(e){if(id===gen){gen++;fail(e);}}finally{if(id===gen||a.screen==='error')loadBusy=false;}
 }
 function loop(now){
  if(dead)return;
  raf=requestAnimationFrame(loop);
  if(document.hidden)return;
  const running=['run','count'].includes(a.screen),menu=a.screen==='menu';
  const budget=1000/(running&&!a.save.lite&&!a.soft?60:menu?(a.soft?16:24):30);
  const since=now-frameAt;
  if((running||!a.dirty)&&since<budget-1.5)return;
  const dt=last?(now-last)/1000:0;last=now;
  frameAt=since>budget*2||since<budget-1.5?now:frameAt+budget;
  // A slow frame is not a lifecycle change. Actual background/blur events pause below.
  if(!running&&!menu&&!a.dirty)return;
  if(running&&dt>0&&dt<.25){
   if(dt>.045)slow++;
   if(++frames===100){
    if(slow>25&&scale3d>.73){scale3d-=.14;canvas.width=Math.round(canvas.width*.86);canvas.height=Math.round(canvas.height*.86);}
    slow=frames=0;
   }
  }
  try{
   sess.tick(Math.min(.16,dt));let f;
   if(world&&!['error','load'].includes(a.screen)){
    f=world.render(a.race,a.w,a.h,!['run','count','result','pause'].includes(a.screen),a.time,a.save.lite||a.soft);
   }
   a.areas=paint(a,f);a.dirty=false;
  }catch(e){fail(e);}
 }
 function coords(e){
  const r=hud.getBoundingClientRect();
  return rot?{x:(e.clientY-r.top)*a.w/r.height,y:(r.right-e.clientX)*a.h/r.width}:{x:(e.clientX-r.left)*a.w/r.width,y:(e.clientY-r.top)*a.h/r.height};
 }
 function area(p){for(let i=a.areas.length-1;i>=0;i--){const b=a.areas[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)return b.id;}return '';}
 function refresh(){
  a.pressed.clear();for(const k of keys)a.pressed.add(k);for(const p of ptr.values())a.pressed.add(p.id);a.dirty=true;
 }
 function down(e){
  if(e.button!=null&&e.button>0)return;
  e.preventDefault();e.stopPropagation();sess.unlock();
  try{hud.setPointerCapture(e.pointerId);}catch{}
  let p=coords(e),id=area(p);
  ptr.set(e.pointerId,{...p,id,scr:a.screen});refresh();
  if(a.screen==='run'||id==='pause')sess.action(id);
 }
 function move(e){
  const p=ptr.get(e.pointerId);if(!p||a.screen!=='run')return;
  const q=coords(e);
  if(!p.id){const d=q.x-p.x;if(Math.abs(d)>5||p.dragging){p.dragging=true;sess.drag(clamp(d/65,-1,1));}}
  if(p.id==='left'||p.id==='right'){
   const id=area(q);if(id==='left'||id==='right'){p.id=id;refresh();}
  }
 }
 function up(e){
  const p=ptr.get(e.pointerId);if(!p)return;
  ptr.delete(e.pointerId);refresh();e.preventDefault();
  if(p.dragging)sess.drag(0);
  if(e.type==='pointerup'&&p.scr===a.screen&&a.screen!=='run'&&p.id&&p.id===area(coords(e)))sess.action(p.id);
 }
 const map={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ShiftLeft:'drift',ShiftRight:'drift',Space:'fire',KeyM:'copy',Digit1:'pick0',Digit2:'pick1',Digit3:'pick2'};
 function key(e){
  if(dead||host.blocked?.()||!root.isConnected||e.altKey||e.ctrlKey||e.metaKey)return;
  const down=e.type==='keydown',code=e.code,id=map[code];
  if(!id&&!['Escape','Enter','KeyP'].includes(code))return;
  e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(!down){keys.delete(id);refresh();return;}
  if(code==='Escape'||code==='KeyP'){
   if(a.screen==='run'||a.screen==='count')sess.pause();
   else if(a.screen==='pause')sess.action('resume');
   else if(a.screen==='menu'&&a.exit)sess.action('exit');
   else sess.action('back');
  }else if(a.screen==='run'&&id){keys.add(id);refresh();sess.action(id);}
  else if(code==='Enter'){const next={menu:'course',course:'start',help:'helpDone',pause:'resume',result:'again',book:'back',settings:'back'}[a.screen];if(next)sess.action(next);}
  else if((id==='left'||id==='right')&&a.screen==='menu')sess.action(id==='left'?'prev':'next');
  else if((id==='left'||id==='right')&&a.screen==='course')sess.action('track'+((a.course+(id==='left'?2:1))%3));
 }
 const idle=()=>{ptr.clear();keys.clear();sess.reset();sess.pause();last=0;a.dirty=true;};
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
  if(dead)return;dead=true;gen++;ctl.abort();ro?.disconnect();cancelAnimationFrame(raf);
  for(const f of off)f();sess.destroy();world?.dispose();root.remove();
 };
 return {unmount:destroy,stop:destroy,pause:sess.pause};
}
if(typeof window!=='undefined')window.ChunkRace3D={mount:mountRace};

