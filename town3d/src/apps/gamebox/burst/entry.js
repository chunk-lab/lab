import {startAim,moveAim,readAim,stepAngle,perPixel} from './aim.js';
import {lite} from './lite.js';
import {cast,rack,shoot,clamp,stepTime,respot,options,empty,planCPU,CROWN,angle,gap,bankAngle,canEncore,canSwap,bendAngle,skillFor,canPlace} from './match.js';
import {stage,STILL} from './stage.js';
import {menu,sheet,result} from './menu.js';
import {board,cinema,addEffect} from './arena.js';
import {sound} from './audio.js';
import portraits from './portraits.js';
import {POCKETS} from '../games/billiards/phys.js';
const join=(name,el,parent)=>{const n=document.createElement(el);n.className=name;parent.appendChild(n);return n};
const W=420;
export function mount(el,{base=document.baseURI,exit=null,gate=f=>f(false),start=()=>{},finish=()=>{},blocked=()=>false,volume=1}={}){
 const root=join('burst-root','div',el);
 root.style.cssText='position:absolute;inset:0;background:#030618;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)';
 const frame=join('burst-frame','div',root);
 frame.style.cssText='position:relative;flex:none;overflow:hidden;isolation:isolate;background:#090d35';
 const bg=join('burst-back','canvas',frame).getContext('2d');
 let v,dead=false,raf=0,force=true,last=0,lastRendered=0,dirty=true,down=null,started=0;
 const assets=new URL(base,document.baseURI);
 try{v=stage(frame,assets,()=>force=true)}catch{v=lite(bg,assets,()=>force=true)}
 const surface=join('burst-touch','canvas',frame);
 surface.setAttribute('aria-label','クラウンボール');
 surface.setAttribute('role','application');
 const g=surface.getContext('2d'),audio=sound(assets,clamp(volume));
 for(const node of frame.children)node.style.cssText='position:absolute;inset:0;height:100%;width:100%;touch-action:none';
 surface.style.cursor='pointer';
 // Keep the compatibility click from landing on a pass dialog opened by pointerup.
 surface.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const images=portraits.map(src=>{const img=new Image();img.onload=()=>force=true;img.src=src;return img});
 // 3Dを読む間は、同じキャラの3Dを前もって撮った写真を出す(2Dの絵に一瞬変わらないように)。読むのは選んでいる人と両どなりだけ
 const stills=[],photo=i=>{const n=(i+cast.length)%cast.length;if(!stills[n]){const img=stills[n]=new Image();img.onload=()=>force=true;img.src=new URL('burst/still'+n+'.webp',assets).href}return stills[n]};
 function still(i,y,zoom){const img=photo(i),k=zoom/STILL.zoom;if(img.naturalWidth)bg.drawImage(img,210-STILL.w*k/2,y-STILL.y*k,STILL.w*k,STILL.h*k)}
 const S={still,bg,g,v,t:0,h:820,images,audio,local:!exit,phase:'menu',select:[0,1],slot:0,mode:0,modal:'',spots:[],spot:(key,x,y,w,h)=>S.spots.push({key,x,y,w,h})};
 function resize(){
  const st=getComputedStyle(root),H=root.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom),width=Math.min(root.clientWidth,H*W/700);
  if(width<2||H<2)return;
  const height=Math.min(H,width*945/W);
  frame.style.width=width+'px';frame.style.height=height+'px';S.h=Math.round(W*height/width);
  const ratio=clamp(width*devicePixelRatio/W,1,2.25);
  for(const c of [bg,g]){
   c.canvas.width=Math.ceil(W*ratio);c.canvas.height=Math.ceil(S.h*ratio);
   c.setTransform(ratio,0,0,ratio,0,0);
  }
  v?.resize(W,S.h,Math.min(1.65,ratio));
  force=true;
 }
 const ro=new ResizeObserver(resize);ro.observe(root);resize();
 function phase(key,duration=0){
  S.phase=key;S.elapsed=0;S.duration=duration;force=true;down=S.drag=null;
  surface.dataset.phase=key;
 }
 const load=i=>{for(const d of S.phase==='menu'?[0,1,-1]:[0])photo(i+d);return v?.load(i)};
 load(0);
 function toMenu(){
  S.modal='';S.slot=0;S.spinPanel=false;S.flight=S.preview=null;
  audio.song(false);phase('menu');load(S.select[0])
 }
 function begin(trial){
  if(dead)return;
  started=Date.now();start();audio.song(true);
  Object.assign(S,{trial,round:1,active:0,used:[false,false],owners:empty(),shield:-1,stolen:[0,0],shots:[0,0],
   balls:rack(),modal:'',flight:null,winner:-1,reason:'',step:1});
  for(const id of S.select)load(id);
  turn();
 }
 const config=()=>({...S.aim,opening:S.step===1,skill:S.skill,owners:S.owners,player:S.active,shield:S.shield});
 function updateGuide(){
  S.preview=shoot(S.balls,config(),true);dirty=false;
 }
 function turn(){
  const auto=S.active===1&&S.mode!==2;
  S.skill=-1;S.pull=0;S.fast=false;S.spinPanel=false;S.hint='';S.hintTime=0;S.time=0;
  S.picked=-1;S.route=-1;S.trim=0;S.fx=[];S.flight=null;S.preview=null;
  S.routes=options(S.balls);S.targets=null;
  const white=S.balls[0];
  S.placeOrigin=S.step===2?{x:white.x,z:white.z}:null;
  S.aim={a:angle(white,{x:0,z:white.z>0?-.25:.25}),p:.57,x:0,y:0};
  if(auto){
   S.think=planCPU(S.balls,S.owners,skillFor(S.step,S.used[1],S.select[1]),S.shield,S.mode===1,Math.random,S.step===1,S.step===2);
   S.plan=null;S.a0=S.aim.a;phase('cpu');
  }else{
   phase('aim');
   if(S.step===1)hint('初打は通常ショット。王冠は中央に復帰',4);
   else if(S.step===2)hint('手球を水色の円内でドラッグできます',5);
   else if(S.shield>=0)hint('相手の穴はこの一打だけ鉄壁！',3);
  }
  updateGuide();
 }
 function hint(s,d=2.5){S.hint=s;S.hintTime=S.t+d}
 function fire(){
  if(S.phase!=='aim'&&S.phase!=='cpu')return;
  const startOwners=S.owners.slice();
  const r=shoot(S.balls,config());
  const important=r.events.filter(e=>e.kind==='pot'&&e.n&&e.type!=='echo');
  const highlight=important.find(e=>e.type==='crown')||important.at(-1);
  S.flight={...r,highlight,startOwners,potted:0,note:''};
  S.time=0;S.index=0;S.pull=0;S.fx=[];S.fast=false;S.preview=null;S.endTime=null;
  S.shots[S.active]++;
  if(S.skill>=0){
   S.used[S.active]=true;audio.play('burst',S.skill);phase('cut',1.65);
  }else launch();
 }
 function launch(){
  audio.play('launch');phase('move');
  while(S.balls.length<S.flight.frames[0].length)S.balls.push({n:S.balls.length});
  showFrame(0);
 }
 function showFrame(time){
  const r=S.flight,fr=r.frames[Math.min(r.frames.length-1,Math.floor(time/stepTime+1e-6))];
  S.balls.forEach((b,i)=>{[b.x,b.z,b.on,b.wx,b.wy,b.wz]=fr[i]});
 }
 function advance(dt){
  const r=S.flight,old=S.time,e=r.highlight;
  const near=e&&S.time-e.t>-(e.type==='crown'?.26:.12)&&S.time<e.t+.06;
  const speed=S.fast?7:near?(e.type==='crown'?.29:.55):old<.6?1:old<2?1.8:3.8;
  S.time=Math.min(r.last,S.time+dt*speed);
  S.frameDt=S.time-old;showFrame(S.time);
  while(S.index<r.events.length&&r.events[S.index].t<=S.time+.00001){
   const ev=r.events[S.index++];
   if(ev.owners)S.owners=ev.owners;
   addEffect(S,ev);
  }
  S.fx=S.fx.filter(e=>S.t-e.at<.69);
  if(S.time<r.last)return;
  S.endTime??=S.t;
  if(S.t-S.endTime<(r.winner>=0?.62:S.fast?.03:.27))return;
  if(r.undo){
   S.fx=[];audio.play('reverse');phase('rewind',1.16);return;
  }
  S.balls=r.balls;S.owners=r.owners;S.stolen[S.active]+=r.stolen;
  if(r.winner>=0){
   S.winner=r.winner;
   S.reason=r.winner!==S.active?'相手の穴にクラウンボール！':r.stolen?'ポケットを奪ってフィニッシュ！':'自分の穴にクラウンボール！';
   phase('crown',1.37);audio.play('crown');return;
  }
  if(r.encore||r.bookmark)audio.play('encore');
  S.notice=r.bookmark?'時のしおり！ もう一打':r.encore?'アンコール！ もう一打':r.skill===9?'鉄壁！ 次の一打を守る':r.gained>0?(r.stolen?'相手の穴を奪取！':'ポケット獲得！'):r.note||'チェンジ';
  phase('change',r.extra?1.18:S.fast?.15:.62);
 }
 function resultScreen(){
  audio.play('end');phase('result');
  finish({winner:S.winner,rounds:S.round,seconds:(Date.now()-started)*.001});
  if(S.winner>=0)load(S.select[S.winner]);
 }
 function next(){
  const r=S.flight;
  S.balls=r.balls;S.owners=r.owners;
  if(!r.undo){S.shield=r.shield;respot(S.balls)}
  if(!r.extra){
   if(S.trial&&S.round===3&&S.active===1){S.reason='お試しの３ラウンド終了';S.winner=-1;resultScreen();return}
   S.active=1-S.active;if(!S.active)S.round++;
  }
  S.step++;turn();
  if(r.extra&&S.phase==='aim')hint(r.bookmark?'手球を元に戻してもう一打！':r.undo?'巻き戻し成功！ もう一度打とう':'アンコール！ もう一度打とう');
 }
 function tick(dt){
  S.t+=dt;S.elapsed+=dt;
  if(S.hintTime<S.t)S.hint='';
  switch(S.phase){
   case 'cpu':{
    if(!S.plan){
     const step=S.think.next();
     if(step.done){
      S.plan=step.value;
      if(S.plan.place)moveWhite(S.plan.place);
      S.skill=S.plan.skill;S.think=null;S.elapsed=0;dirty=true}
     break;
    }
    const k=clamp(S.elapsed/.68);
    S.aim.a=S.a0+gap(S.plan.a,S.a0)*(1-(1-k)**3);S.aim.p=S.plan.p;
    S.pull=clamp((S.elapsed-.54)/.42)*S.plan.p;
    dirty=k<1||!S.fixed;S.fixed=k===1;
    if(S.elapsed>=1.06){S.aim={...S.aim,...S.plan};S.fixed=false;fire()}break;
   }
   case 'cut':if(S.elapsed>=S.duration)launch();break;
   case 'move':advance(dt);break;
   case 'rewind':{
    const old=S.time;
    S.time=S.flight.last*(1-clamp(S.elapsed/.93));S.frameDt=S.time-old;
    showFrame(S.time);S.owners=S.flight.startOwners;
    if(S.elapsed>=S.duration)next();break;
   }
   case 'change':if(S.elapsed>=S.duration)next();break;
   case 'crown':if(S.elapsed>=S.duration)resultScreen();break;
  }
 }
 function render(){
  S.spots.length=0;g.clearRect(0,0,W,S.h);
  const age=S.phase==='move'?S.t-(S.shakeAt??-10):S.phase==='cut'?S.elapsed-1.19:-1;
  const amp=age>=0&&age<.17?3.6*(1-age/.17):0;
  frame.style.transform=amp?'translate('+Math.sin(age*132)*amp+'px,'+Math.cos(age*87)*amp+'px)':'';
  if(S.phase==='menu')menu(S);
  else if(S.phase==='result')result(S);
  else if(S.phase==='cut')cinema(S);
  else{
   if(dirty&&(S.phase==='aim'||S.phase==='cpu'))updateGuide();
   board(S);
  }
  if(S.modal){S.spots.length=0;sheet(S)}
 }
 function frameLoop(now){
  if(dead)return;
  raf=requestAnimationFrame(frameLoop);
  if(document.hidden||blocked()){last=0;return}
  const idle=S.modal||S.phase==='menu'||S.phase==='result'||S.phase==='aim';
  if(down?.track){
   const point=readAim(down.track,performance.now());
   if(point)movePointer(point.x,point.y);
  }
  if(!force&&((S.modal&&lastRendered)||(idle&&now-lastRendered<31)))return;
  const dt=last?clamp((now-last)/1000,0,.095):0;
  last=now;lastRendered=now;force=false;
  if(!S.modal)tick(dt);
  render()
 }
 function select(id){
  const n=(id+cast.length)%cast.length,other=1-S.slot;
  if(n===S.select[other])S.select[other]=S.select[S.slot];
  S.select[S.slot]=n;load(n)
 }
 function choose(key){
  audio.play('tap');
  if(key==='exit'){exit?.();return}
  if(key==='sound'){audio.toggle();if(S.modal)audio.pause(true)}
  if(key==='pause'){S.modal='pause';audio.pause(true)}
  if(key==='rules')S.modal='help';
  if(key==='close'){S.modal=S.modal==='help'&&S.phase!=='menu'?'pause':'';if(!S.modal)audio.pause(false)}
  if(key==='menu'){audio.pause(false);if(S.trial&&exit)return exit();finish({cancelled:true});toMenu()}
  if(key==='start'){audio.unlock();gate(begin)}
  if(key==='mode')S.mode=(S.mode+1)%3;
  if(key==='next'||key==='prev')select(S.select[S.slot]+(key==='next'?1:-1));
  if(key.startsWith('slot')){S.slot=Number(key.at(-1));load(S.select[S.slot])}
  if(key.startsWith('pick'))select(Number(key.slice(4)));
  if(key==='random')select(Math.floor(Math.random()*cast.length));
  if(key==='spin')S.spinPanel=true;
  if(key==='skill'){
   const id=S.select[S.active];
   if(S.step<=2){hint('必殺技は自分の２打目から使えます');return}
   if(S.used[S.active]){hint('必殺技は１試合に１回まで');return}
   if(id===3&&S.skill<0&&!canEncore(S.owners,S.active)){
    hint('相手が２穴以上持ち、こちらが負けている時に使えます');return
   }
   if(id===13&&S.skill<0&&!S.balls.some(b=>canSwap(b,S.balls[CROWN]))){
    hint('王冠の近くに入れ替えられる色球がありません');return
   }
   S.skill=S.skill<0?id:-1;
   if(S.picked>0&&[6,13,15].includes(id)){
    const b=S.balls[S.picked];S.route=0;aimAt(b,routesFor(b.n)[0],true);
   }
   if(S.skill>=0){audio.play('arm');hint(cast[id].desc,4)}else S.hint='';
   dirty=true
  }
 }
 function adjust(a,trim){
  S.aim.a=a;
  S.trim=trim;
  S.hint='';
  dirty=true;
 }
 function moveWhite(p){
  if(S.step!==2||!canPlace(S.balls,p,S.placeOrigin))return false;
  S.balls=[{...S.balls[0],x:p.x,z:p.z},...S.balls.slice(1)];
  S.routes=options(S.balls);S.targets=null;S.picked=-1;S.route=-1;S.trim=0;
  dirty=true;force=true;return true;
 }
 function movePointer(x,y){
  down.moved=true;
  if(down.key==='place'){
   const ok=moveWhite(v.pick(x,y));
   hint(ok?'手球を移動中':'水色の円内で球に重ならない場所へ',.65);
  }else if(down.key==='target')target(x,y,false);
  else{
   const change=Math.round(x-down.x)*perPixel;
   adjust(down.a-change,down.trim+change);
  }
  force=true;
 }
 function routesFor(b){
  let all=S.routes.filter(o=>o.n===b);
  if(S.skill===15&&b===CROWN)all=options(S.balls.map(q=>({...q,on:q.n===0||q.n===CROWN})),CROWN);
  if(S.skill===6)all=options(S.balls,b,true);
  const goal=b===CROWN||S.skill===13&&canSwap(S.balls[b],S.balls[CROWN]);
  const val=o=>o.score+(S.owners[o.k]===S.active?(goal?6:-1):S.owners[o.k]!==-1?(goal?-6:1):0);
  S.targets=all;return all.sort((a,b)=>val(b)-val(a));
 }
 function aimAt(b,route,quiet=false){
  const c=S.balls[0];
  S.trim=0;S.picked=b.n;
  S.aim.a=route&&S.skill===6?bendAngle(c,route,S.aim.p,S.aim.x,S.aim.y):route?.bank?bankAngle(S.balls,route,S.aim,S.skill):route?route.a:angle(c,b);
  if(quiet)return;
  hint(route?(S.skill===6?'カーブ':route.bank?'クッション狙い':'直線狙い')+'   同じ球か穴をタップで切替':'球の中心を狙っています');
  audio.play('tap');dirty=true;
 }
 function target(x,y,snap){
  const c=S.balls[0],p=v.pick(x,y);
  if(!p)return;
  let b=null,min=23;
  if(snap){
   for(const q of S.balls.slice(1)){
    if(!q.on)continue;
    const a=v.project(q.x,q.z),d=Math.hypot(a[0]-x,a[1]-y);
    if(d<min){min=d;b=q}
   }
   if(S.picked>0&&min>11){
    const k=POCKETS.findIndex(q=>{
     const a=v.project(q.x,q.z);return Math.hypot(a[0]-x,a[1]-y)<25;
    });
    if(k>=0){
     const list=routesFor(S.picked),route=list.find(o=>o.k===k);
     if(!route){hint('そこへの直線・１反射の候補なし');return}
     S.route=list.indexOf(route);aimAt(S.balls[S.picked],route);return;
    }
   }
  }
  if(snap&&b){
   const list=routesFor(b.n);
   S.route=S.picked===b.n?(S.route+1)%(list.length+1):0;
   aimAt(b,list[S.route]);
  }else if(Math.hypot(p.x-c.x,p.z-c.z)>.034){
   S.trim=0;S.aim.a=angle(c,p);S.picked=-1;S.hint='';dirty=true;
  }
 }
 const coords=e=>{const b=surface.getBoundingClientRect();return [(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*S.h/b.height]};
 const check=(x,y)=>[...S.spots].reverse().find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)?.key;
 function spin(x,y){
  const dx=x-210,dy=S.h*.45-y,d=Math.max(88,Math.hypot(dx,dy));
  S.aim.x=dx/d;S.aim.y=dy/d;
  if(S.skill===6&&S.picked>0)aimAt(S.balls[S.picked],routesFor(S.picked)[S.route],true);
  dirty=true
 }
 surface.onpointerdown=e=>{
  if(down||blocked()||e.button>0||dead)return;
  e.preventDefault();audio.unlock();force=true;
  const [x,y]=coords(e);
  let key=check(x,y);
  if(S.spinPanel&&!S.modal)key=Math.hypot(x-210,y-S.h*.45)<126?'ball':'ok';
  if(!key&&!S.modal){
   if(S.phase==='aim'){
    const c=S.balls[0],[u,w]=v.project(c.x,c.z);
    key=S.step===2&&Math.hypot(x-u,y-w)<18?'place':'target';
   }
   else if(S.phase==='menu')key='swipe';
   else if(S.phase==='move'){S.fast=true;return}
  }
  if(!key)return;
  down=S.drag={id:e.pointerId,key,x,y,a:S.aim?.a,moved:false};
  if(key==='fine'||key==='target'||key==='place'){
   down.track=startAim(x,y,performance.now(),key==='fine');
   down.trim=S.trim;
  }
  surface.setPointerCapture(e.pointerId);
  if(key==='ball')spin(x,y);
  if(key==='fire')S.pull=S.aim.p;
 };
 surface.onpointermove=e=>{
  if(!down||e.pointerId!==down.id)return;
  const [x,y]=coords(e),dx=x-down.x,dy=y-down.y;
  if(down.track){moveAim(down.track,x,y,performance.now());return}
  if(Math.hypot(dx,dy)>5)down.moved=true;
  if(!down.moved)return;
  switch(down.key){
   case 'ball':spin(x,y);break;
   case 'fire':S.aim.p=S.pull=clamp(.57-dy/118,.06,1);dirty=true;break;
  }
  force=true;
 };
 surface.onpointerup=e=>{
  if(!down||down.id!==e.pointerId)return;
  const d=down,[x,y]=coords(e),dx=x-d.x;
  down=S.drag=null;force=true;
  if(d.key==='fire'){if(x<140){S.pull=0;S.aim.p=.57;dirty=true;hint('ショットをキャンセル')}else fire()}
  else if(d.track){
   if(d.key==='target'&&!d.moved)target(d.x,d.y,true);
   if(d.key==='place')hint('色球をタップして狙おう',1.6);
  }
  else if((d.key==='stepL'||d.key==='stepR')&&Math.hypot(dx,y-d.y)<22){
   const change=d.key==='stepR'?stepAngle:-stepAngle;
   adjust(d.a-change,S.trim+change);
   audio.play('tap');
  }
  else if(d.key==='ok')S.spinPanel=false;
  else if(S.phase==='menu'&&!S.modal&&Math.abs(dx)>42&&d.y<S.h-157)select(S.select[S.slot]+(dx<0?1:-1));
  else if(check(x,y)===d.key)choose(d.key)
 };
 function cancel(){
  down=S.drag=null;S.pull=0;if(S.aim)S.aim.p=.57;dirty=true;force=true;
 }
 surface.onpointercancel=cancel;
 const visible=()=>{cancel();last=0;audio.pause(document.hidden||!!S.modal)};
 document.addEventListener('visibilitychange',visible);
 phase('menu');raf=requestAnimationFrame(frameLoop);
 return {stop(){
  dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',visible);audio.dispose();v?.dispose();root.remove()
 }};
}
