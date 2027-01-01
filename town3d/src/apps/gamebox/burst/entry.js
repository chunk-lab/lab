import {startAim,moveAim,readAim,stepAngle,perPixel} from './aim.js';
import {lite} from './lite.js';
import {cast,rack,shoot,clamp,stepTime,respot,options,cpu,angle,gap,bankAngle} from './match.js';
import {stage} from './stage.js';
import {menu,sheet,result} from './menu.js';
import {board,cinema,addEffect} from './arena.js';
import {sound} from './audio.js';
import sora from '../../../ui/portraits/sora.webp';
import hana from '../../../ui/portraits/hana.webp';
import luna from '../../../ui/portraits/luna.webp';
import hikari from '../../../ui/portraits/hikari_idol.webp';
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
 surface.setAttribute('aria-label','ビリヤードバトル');
 surface.setAttribute('role','application');
 const g=surface.getContext('2d'),audio=sound(assets,clamp(volume));
 for(const node of frame.children)node.style.cssText='position:absolute;inset:0;height:100%;width:100%;touch-action:none';
 surface.style.cursor='pointer';
 // Keep the compatibility click from landing on a pass dialog opened by pointerup.
 surface.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const images=[sora,hana,luna,hikari].map(src=>{const img=new Image();img.onload=()=>force=true;img.src=src;return img});
 const S={bg,g,v,t:0,h:820,images,audio,local:!exit,phase:'menu',select:[0,1],slot:0,mode:0,modal:'',spots:[],spot:(key,x,y,w,h)=>S.spots.push({key,x,y,w,h})};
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
 const load=i=>v?.load(i);
 load(0);
 function toMenu(){
  S.modal='';S.slot=0;S.spinPanel=false;S.flight=S.preview=null;
  audio.song(false);phase('menu');load(S.select[0])
 }
 function begin(trial){
  if(dead)return;
  started=Date.now();start();audio.song(true);
  const max=trial?55:100;
  Object.assign(S,{trial,limit:trial?3:7,max,round:1,active:0,best:[0,0],hp:[max,max],lag:[max,max],energy:[100,100],balls:rack(),modal:'',flight:null});
  for(const id of S.select)load(id);
  turn();
 }
 function updateGuide(){
  S.preview=shoot(S.balls,{...S.aim,skill:S.skill},true);dirty=false;
 }
 function turn(){
  const auto=S.active===1&&S.mode!==2;
  S.skill=-1;S.pull=0;S.fast=false;S.spinPanel=false;S.hint='';S.hintTime=0;
  S.routes=options(S.balls);S.picked=-1;S.route=-1;S.trim=0;S.fx=[];
  const opening=S.active===0&&S.round===1;
  const best=(opening&&S.routes.find(o=>o.n===10&&!o.bank))||S.routes[0];
  S.aim={a:best?.a??angle(S.balls[0],S.balls.slice(1).find(b=>b.on)),p:.57,x:0,y:0};
  if(auto){
   S.skill=S.energy[1]>=100?S.select[1]:-1;
   S.plan=cpu(S.balls,S.skill,S.mode===1);S.a0=S.aim.a;phase('cpu',1.38)
  }else{
   phase('aim');
   if(opening)hint('色球をタップ  /  台をドラッグで狙う');
  }
  updateGuide()
 }
 function hint(s,d=2.5){S.hint=s;S.hintTime=S.t+d}
 function fire(){
  if(S.phase!=='aim'&&S.phase!=='cpu')return;
  const r=shoot(S.balls,{...S.aim,skill:S.skill});
  const important=r.events.filter(e=>e.kind==='pot'&&e.n);
  S.flight={...r,highlight:important.at(-1),levels:r.balls.map(()=>0),potted:0,bank:0,combo:false,burst:false,foul:false};
  S.time=0;S.index=0;S.pull=0;S.fx=[];S.fast=false;
  if(S.skill>=0){
   S.energy[S.active]=0;audio.play('burst');phase('cut',1.38);
  }else launch();
 }
 function launch(){audio.play('launch');phase('move')}
 function advance(dt){
  const r=S.flight,old=S.time;
  const e=r.highlight,near=e&&S.time-e.t>-.18&&S.time-e.t<.09;
  const speed=S.fast?6:near?.41:old<.55?1:old<2?1.45:3.1;
  S.time=Math.min(r.last,S.time+dt*speed);
  S.frameDt=S.time-old;
  const fr=r.frames[Math.min(r.frames.length-1,Math.floor(S.time/stepTime+1e-6))];
  S.balls.forEach((b,i)=>{[b.x,b.z,b.on,b.wx,b.wy,b.wz]=fr[i]});
  while(S.index<r.events.length&&r.events[S.index].t<=S.time+.00001)addEffect(S,r.events[S.index++]);
  S.fx=S.fx.filter(e=>S.t-e.at<.59);
  if(S.time>=r.last){
   S.endTime??=S.t;
   if(S.t-S.endTime>(S.fast?.02:.26)){
    S.endTime=null;S.balls=r.balls;
    const a=S.active,b=1-a;
    S.hp[b]=Math.max(0,S.hp[b]-r.hit);
    S.hp[a]=Math.max(0,S.hp[a]-(r.scratch?10:0));
    S.best[a]=Math.max(S.best[a],r.hit);
    S.energy[a]=Math.min(100,S.energy[a]+(S.skill>=0?10:40)+(r.hit>0?10:0));
    S.energy[b]=Math.min(100,S.energy[b]+Math.min(32,r.hit));
    if(r.hit||r.scratch){phase('damage',r.hit>=30?1.56:1.08);S.hitCue=false}
    else phase('miss',.58);
   }
  }
 }
 function next(){
  if(!S.hp[0]||!S.hp[1]||(S.round===S.limit&&S.active)){
   S.winner=S.hp[0]===S.hp[1]?-1:S.hp[0]>S.hp[1]?0:1;
   audio.play('end');phase('result');
   finish({winner:S.winner,rounds:S.round,seconds:(Date.now()-started)*.001});load(S.select[Math.max(S.winner,0)]);
  }else{
   respot(S.balls);
   S.active=1-S.active;if(!S.active)S.round++;turn();
  }
 }
 function tick(dt){
  S.t+=dt;S.elapsed+=dt;
  if(S.hintTime<S.t)S.hint='';
  S.lag?.forEach((n,i)=>S.lag[i]=Math.max(S.hp[i],n-dt*44));
  switch(S.phase){
   case 'cpu':{
    const k=clamp(S.elapsed/.92);
    if(S.elapsed<S.duration){
     S.aim.a=S.a0+gap(S.plan.a,S.a0)*(1-(1-k)**3);
     S.pull=clamp((S.elapsed-.77)/.5)*S.plan.p;
     if(k<1||dirty||!S.fixed){dirty=true;S.fixed=k===1}
    }else{S.aim={...S.aim,...S.plan};S.fixed=false;fire()}break;
   }
   case 'cut':if(S.elapsed>=S.duration)launch();break;
   case 'move':advance(dt);break;
   case 'damage':
    if(!S.hitCue&&S.elapsed>=S.duration*.19){S.hitCue=true;audio.play('ouch')}
    if(S.elapsed>=S.duration)next();break;
   case 'miss':if(S.elapsed>=S.duration)next();break;
  }
 }
 function render(){
  S.spots.length=0;g.clearRect(0,0,W,S.h);
  const jolt=S.phase==='damage'?S.elapsed-S.duration*.19:-1;
  const amp=jolt>=0&&jolt<.24?(S.flight.hit>=30?7:3)*(1-jolt/.24):0;
  frame.style.transform=amp?'translate('+Math.sin(jolt*113)*amp+'px,'+Math.cos(jolt*79)*amp+'px)':'';
  if(S.phase==='menu')menu(S);
  else if(S.phase==='result')result(S);
  else if(S.phase==='cut'||S.phase==='damage')cinema(S);
  else{
   if(dirty&&(S.phase==='aim'||S.phase==='cpu'))updateGuide();
   board(S);
   if(S.phase==='miss'){
    g.fillStyle='#090c26db';g.fillRect(0,S.cy-32,420,64);
    g.textAlign='center';g.fillStyle='white';g.font='900 25px system-ui';g.fillText('MISS',210,S.cy+9)
   }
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
  const n=(id+4)%4,other=1-S.slot;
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
  if(key.startsWith('pick'))select(Number(key.at(-1)));
  if(key==='spin')S.spinPanel=true;
  if(key==='skill'){
   const id=S.select[S.active];
   if(S.energy[S.active]<100){hint('攻撃したりダメージを受けるとゲージが増えるよ');return}
   S.skill=S.skill<0?id:-1;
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
 function movePointer(x,y){
  down.moved=true;
  if(down.key==='target')target(x,y,false);
  else{
   const change=Math.round(x-down.x)*perPixel;
   adjust(down.a-change,down.trim+change);
  }
  force=true;
 }
 function target(x,y,snap){
  const c=S.balls[0],p=v?v.pick(x,y):{x:(210-x)/S.span,z:(S.cy-y)/S.span};
  if(!p)return;
  let b=null,min=23;
  for(const q of S.balls.slice(1)){
   if(!q.on)continue;
   const a=v?v.project(q.x,q.z):[210-q.x*S.span,S.cy-q.z*S.span],d=Math.hypot(a[0]-x,a[1]-y);
   if(d<min){min=d;b=q}
  }
  if(snap&&b){
   const direct=S.routes.filter(o=>o.n===b.n&&!o.bank);
   const bank=S.routes.filter(o=>o.n===b.n&&o.bank);
   const arr=[direct.shift(),bank.shift(),...direct,...bank].filter(Boolean);
   if(S.picked===b.n)S.route=(S.route+1)%(arr.length+1);else S.route=0;
   S.picked=b.n;const o=arr[S.route];
   S.trim=0;S.aim.a=o?.bank ? bankAngle(S.balls,o,S.aim,S.skill) : o ? o.a : angle(c,b);
   hint(o?(o.bank?'クッション狙い':'ポケット狙い')+'  ・  もう一度タップで切替':'的球の中心を狙う');
   audio.play('tap')
  }else if(Math.hypot(p.x-c.x,p.z-c.z)>.034){
   S.trim=0;S.aim.a=angle(c,p);S.picked=-1;S.hint='';
  }
  dirty=true
 }
 const coords=e=>{const b=surface.getBoundingClientRect();return [(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*S.h/b.height]};
 const check=(x,y)=>[...S.spots].reverse().find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)?.key;
 function spin(x,y){
  const dx=x-210,dy=S.h*.45-y,d=Math.max(88,Math.hypot(dx,dy));
  S.aim.x=dx/d;S.aim.y=dy/d;dirty=true
 }
 surface.onpointerdown=e=>{
  if(down||blocked()||e.button>0||dead)return;
  e.preventDefault();audio.unlock();force=true;
  const [x,y]=coords(e);
  let key=check(x,y);
  if(S.spinPanel&&!S.modal)key=Math.hypot(x-210,y-S.h*.45)<126?'ball':'ok';
  if(!key&&!S.modal){
   if(S.phase==='aim')key='target';
   else if(S.phase==='menu')key='swipe';
   else if(S.phase==='move'){S.fast=true;return}
  }
  if(!key)return;
  down=S.drag={id:e.pointerId,key,x,y,a:S.aim?.a,moved:false};
  if(key==='fine'||key==='target'){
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
