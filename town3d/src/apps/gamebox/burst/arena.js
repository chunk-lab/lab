import {degree} from './aim.js';
import {cast,CROWN,clamp,stepTime,count,canSwap,swapRadius,placeRadius} from './match.js';
import {POCKETS,R,W2,L2} from '../games/billiards/phys.js';
import {arrow,txt,disk,star,pill,grad,stroke,halo,motif,bolt,poly,panel,black,cyan,gold,red,line,backdrop,face,crown} from './art.js';
import {icon} from './menu.js';
import {coronation} from './special.js';
export {cinema} from './special.js';

const TAU=2*Math.PI;
const ink=i=>i===1?'#ff3c6a':i===0?'#36ebff':'#dee9ff';
const team=(S,i)=>i===0?'1P':S.mode===2?'2P':'CPU';
function heads(S){
 const {g,t,spot,active,images,select,owners,used}=S;
 for(let i=0;i<2;i++){
  const id=select[i],c=cast[id],col=ink(i),x=i?234:0;
  g.save();g.translate(x,3);
  if(active===i)halo(g,93,28,121,col,.42);
  pill(g,0,0,186,62,active===i?grad(g,0,65,c.shade,'#061535'):'#080e2d',active===i?col:'#425780',1.7,7);
  g.save();pill(g,5,2,54,58,c.shade);g.clip();face(g,images[id],2,id===0||id===3?-3:0,60,61);g.restore();
  txt(g,team(S,i),26,50,12,'#fff','center',38,4,true);
  txt(g,c.name,66,15,14,'#fff','left',106,3);
  for(let j=0;j<6;j++){
   const own=j<count(owners,i);
   disk(g,70+18*j,34,6.5,own?col:'#080d25',own?'#fff':'#52719c',1);
   if(own)disk(g,68+18*j,32,1.9,'#fff');
  }
  txt(g,used[i]?'必殺技  使用済み':S.step<=2?'必殺技  次の番から':'必殺技  ◆  １回',66,51,12,used[i]?'#a2adc3':gold,'left',105,2);
  g.restore();
 }
 icon(g,210,32,'pause');spot('pause',188,7,44,52);
}
function controls(S){
 const {g,h,spot,select,t,active,used,skill,aim,pull,drag,spinPanel,phase}=S;
 const c=cast[select[active]],ready=S.step>2&&!used[active],armed=skill>=0;
 const y=h-59,ty=h-103;
 g.fillStyle=grad(g,h-131,131,'#040c1d00','#07122fea','#040922');g.fillRect(0,h-131,420,131);
 if(phase==='cpu'){
  txt(g,c.name+' が狙っている…',210,y+11,19,'white','center',370,5);return
 }
 if(drag?.key==='fire'){
  panel(g,48,ty-17,324,34,black,cyan);
  pill(g,56,ty-10,Math.max(8,pull*308),20,pull>.86?red:gold);
  txt(g,Math.round(pull*100)+'%',210,ty,17,'white','center',90,4,true)
 }else{
  // Separate the dial from the shot control. It stays outside the OS gesture area.
  const trim=Math.round(S.trim/degree*100)/100;
  const tint=drag?.key==='fine'||trim?gold:cyan;
  panel(g,12,ty-21,396,42,'#061633fa','#356b97');
  for(const side of [-1,1]){
   const x=210+side*170;
   line(g,x-side*24,ty-14,x-side*24,ty+14,'#356b97',1.2);
   arrow(g,x,ty,side,tint);
  }
  g.save();g.beginPath();g.rect(68,ty-18,284,36);g.clip();
  const shift=(S.trim/degree*100)%50;
  for(let j=-20;j<=20;j++){
   const x=210+shift+10*j;
   line(g,x,ty+7,x,ty+(j%5===0?17:12),j%5?'#5392ba':'#e2f7ff',1.4);
  }
  poly(g,[204,ty+5,216,ty+5,210,ty+16],tint);g.restore();
  const label=trim||drag?.key==='fine'?'微調整   '+(trim>0?'+':'')+trim.toFixed(2)+'°':'スライドで微調整    矢印は 0.05°ずつ';
  txt(g,drag?.key==='fine'?label:S.hint||label,210,ty-7,S.hint?12:14,S.hint&&armed?gold:tint,'center',278);
  spot('stepL',0,ty-25,65,49);spot('fine',65,ty-25,290,49);spot('stepR',355,ty-25,65,49);
 }
 const spinX=42,spinY=h-49;
 halo(g,spinX,spinY,42,'#718fff',.5);
 disk(g,spinX,spinY,26,grad(g,spinY-26,52,'white','#f5fbff','#7a91d5'),cyan,1);
 line(g,spinX-19,spinY,spinX+19,spinY,'#546888');
 line(g,spinX,spinY-19,spinX,spinY+19,'#546888');
 disk(g,spinX+aim.x*19,spinY-aim.y*19,6,red,black,1.1);
 txt(g,'スピン',spinX,h-12,12);spot('spin',2,h-77,74,77);
 if(ready)halo(g,145,spinY,72,c.color,.4+.18*Math.sin(t*6));
 panel(g,76,y-9,135,65,armed?gold:ready?grad(g,y-9,65,c.shade,'#0c1940'):'#182846',ready?armed?'#fff':c.color:'#405273');
 txt(g,armed?'発動準備':ready?'必殺技':S.step<=2?'次の番から':'使用済み',143,y+10,19,armed?black:ready?gold:'#839eb6','center',100,armed?0:3);
 txt(g,c.skill,142,y+37,12,armed?black:ready?'#fff':'#a4b2c2','center',111);
 spot('skill',76,h-77,135,77);
 pill(g,219,y-4,192,63,'#d64a14');
 pill(g,219,y-10,192,63,grad(g,y-9,58,'#ffffa8',gold,'#ff9f07'),'#fff8c2',2,14);
 txt(g,'ショット',314,y+10,22,black);
 txt(g,'上に引くほど強く',314,y+36,12,black);
 spot('fire',213,h-77,205,77);
 if(spinPanel){
  g.fillStyle='#010826ca';g.fillRect(0,0,420,h);
  const x=210,z=h*.45;
  txt(g,'手球のどこを突く？',210,z-174,22);
  disk(g,x,z,106,grad(g,z-104,207,'#fff','#e6edff','#8899ca'),cyan,3);
  disk(g,x,z,88,null,'#566999',1.5);
  for(let i=-1;i<2;i++){
   line(g,x-84,z+i*42,x+84,z+i*42,'#8798ba');line(g,x+i*42,z-84,x+i*42,z+84,'#8798ba')
  }
  disk(g,x+aim.x*88,z-aim.y*88,16,red,'#fff',3);
  txt(g,'押し',x,z-128,17);txt(g,'引き',x,z+128,17);
  txt(g,'左ひねり',54,z,15);txt(g,'右ひねり',366,z,15);
  panel(g,89,z+174,242,52,gold,'white');txt(g,'決定',210,z+199,20,black);
 }
}
function pockets(S,project,zoom){
 const {g,t,owners,phase,shield}=S;
 POCKETS.forEach((p,k)=>{
  const [x,y]=project(p.x,p.z,.044),owner=owners[k],c=ink(owner),taken=owner!==-1;
  const size=S.span*(p.corner?.093:.082)*zoom;
  const guarded=taken&&(shield===owner||S.skill===9&&owner===S.active);
  if(taken){
   halo(g,x,y,size*2.05,c,.67);
   disk(g,x,y,size+2,black,c,4);
   disk(g,x,y,size-2,c+'32','#fff',1.35);
   for(let i=0;i<3;i++){
    const theta=i*TAU/3+t*1.4;
    g.beginPath();g.arc(x,y,size+5,theta,theta+.55);g.strokeStyle=c;g.lineWidth=1.8;g.stroke();
   }
   if(guarded)motif(g,9,x,y,size*.7,(-x)/2);
   else txt(g,team(S,owner),x,y,Math.min(20,size*.84),c,'center',size*1.6,1.5,true);
  }else{
   disk(g,x,y,size,'#03051d',c,1.7);disk(g,x,y,size-3,null,'#727b9966',1.25);
  }
  if(phase==='aim'&&S.picked>0&&(S.targets||S.routes).some(o=>o.n===S.picked&&o.k===k)){
   const a=Math.atan2(S.cy-y,210-x),d=size+10;
   g.save();g.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);g.rotate(a);
   poly(g,[-5,0,4,5,4,-5],gold,black,1.5);g.restore();
  }
 });
}
function markCrown(S,project,zoom){
 const {g,t}=S,b=S.balls[CROWN];if(!b.on)return;
 const [x,y]=project(b.x,b.z),r=R*S.span*zoom;
 halo(g,x,y,r*2.6,gold,.59);
 disk(g,x,y,r*1.09,grad(g,y-r,r*2,'#fffacb','#ffc521','#cd6100'),'#fff9c7',1.15);
 disk(g,x-r*.3,y-r*.42,r*.34,'#fff8bb');
 const yy=y-r-8-1.45*Math.sin(t*4);
 crown(g,x,yy,8.7+2*(zoom-1),gold,'#3e1806');
 star(g,x+8,yy-6,3+Math.sin(6*t)*1.7,'#fff');
}
function guide(S,project){
 const {g,t,preview,balls,skill}=S;
 const first=preview.first,chosen=balls[first],col=skill>=0?cast[skill].color:ink(S.active);
 const c=balls[0],p=project(c.x,c.z);
 const path=[],secondary=[];
 const time=preview.events.find(e=>(e.kind==='hit'&&e.other===0)||(e.kind==='pot'&&!e.n))?.t??1.65;
 const n=skill===13&&canSwap(chosen,balls[CROWN])?CROWN:first;
 if(skill===13||S.placeOrigin&&S.phase==='aim'){
  const swap=skill===13,q=swap?balls[CROWN]:S.placeOrigin,r=swap?swapRadius:placeRadius;
  g.save();g.beginPath();
  for(let j=0;j<64;j++){
   const a=j*TAU/64;
   g.lineTo(...project(clamp(q.x+r*Math.cos(a),R-W2,W2-R),clamp(q.z+r*Math.sin(a),R-L2,L2-R)));
  }
  g.closePath();g.fillStyle=swap?'#a884ff24':'#44edff1f';g.fill();
  g.setLineDash([5,6]);g.strokeStyle=swap?'#e3c9ff':cyan;g.lineWidth=1.4;g.stroke();g.restore();
  if(swap)for(const b of balls)if(canSwap(b,q))disk(g,...project(b.x,b.z),13,null,'#e8d8ff',2.2);
 }
 for(let j=0;j<preview.frames.length;j++){
  const b=preview.frames[j],sec=j*stepTime;
  if(sec<=time&&b[0][2])path.push(project(b[0][0],b[0][1]));
  if(chosen&&sec>=time&&sec<time+1.25&&b[n][2])secondary.push(project(b[n][0],b[n][1]));
 }
 if(chosen){
  const pos=project(chosen.x,chosen.z);
  disk(g,...pos,11+Math.sin(t*6),null,gold,1.8);
 }
 g.save();g.lineCap='round';
 stroke(g,path,'#010e23bd',4);stroke(g,path,col,1.65);
 g.setLineDash([3,6]);g.lineDashOffset=-t*16;stroke(g,secondary,gold,2.35);
 if(skill===11)for(const id of [12,13]){
  const guide=preview.frames.slice(0,38).map(f=>f[id]).filter(a=>a?.[2]).map(a=>project(a[0],a[1]));
  stroke(g,guide,'#b7fbff',1.9)
 }
 g.restore();
 for(const ev of preview.pots){
  if(ev.n===n||ev.n===CROWN){
   const pk=POCKETS[ev.p],xy=project(pk.x,pk.z);
   disk(g,...xy,24+Math.sin(t*6)*2,null,ev.type==='crown'&&ev.old!==S.active?red:gold,2.6);
  }
 }
 if(chosen&&path.length)disk(g,...path.at(-1),R*S.span,'#ffffff55','#fff',1.4);
 if(S.step===2&&S.phase==='aim'){
  g.save();g.translate(...p);
  for(let i=0;i<4;i++){g.rotate(TAU/4);const y=16+Math.sin(t*5)*1.5;poly(g,[-3,y,0,y+4,3,y],cyan,black,.8)}
  g.restore();
 }
 disk(g,...p,R*S.span+3,null,'#fff',1.25);
 if(skill>=0){
  halo(g,...p,34,col,.49);
  for(let j=0;j<6;j++)motif(g,skill,p[0]+Math.cos(j*TAU/6+t*2)*23,p[1]+Math.sin(j*TAU/6+t*2)*23,4,t);
 }
}
function trails(S,project){
 const {g,flight:r,time,t,fx}=S;
 const end=Math.min(r.frames.length-1,Math.floor(time/stepTime)),start=Math.max(0,end-21);
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 for(const b of S.balls){
  const j=b.n,pts=[],col=j===CROWN?gold:r.skill>=0?cast[r.skill].color:ink(S.active);
  for(let k=start;k<=end;k++){
   const v=r.frames[k]?.[j];if(v?.[2])pts.push(project(v[0],v[1]))
  }
  if(pts.length<2)continue;
  const a=pts[0],e=pts.at(-1);
  if(Math.hypot(e[0]-a[0],e[1]-a[1])<3)continue;
  if(r.skill!==13||Math.hypot(e[0]-a[0],e[1]-a[1])<206)for(const [alpha,w] of [['23',17],['57',8],['bb',2.6]])stroke(g,pts,col+alpha,w);
  halo(g,...e,16,col,.48);
  if(r.skill===0&&!j)bolt(g,a,e,cyan,t);
  if(r.skill>=0&&(j===0||j===r.first||j>=12))for(let k=1;k<pts.length;k+=5){
   const [x,y]=pts[k];motif(g,r.skill,x+Math.sin(t*16+k)*9,y+Math.cos(t*16+k)*9,3+k*.21,t);
  }
 }
 if(r.skill===2||r.skill===8)for(const p of POCKETS){
  const xy=project(p.x,p.z);
  for(let i=0;i<3;i++){
   const k=(t*1.9+i/3)%1;
   disk(g,...xy,12+41*(1-k),null,r.skill===2?'#c47aff66':'#ffe59666',2);
   motif(g,r.skill,xy[0]+Math.cos(i*2-t*6)*31,xy[1]+Math.sin(i*2-t*6)*31,5,t)
  }
 }
 g.restore();
 const labels=[];
 for(const e of fx){
  const [x,y]=project(e.x,e.z),age=t-e.at,k=clamp(age/.68),c=e.col;
  const big=e.kind==='pot'||e.kind==='magic';
  g.save();g.globalAlpha=1-k;
  if(e.targets)for(const q of e.targets){
   const pos=project(q.x,q.z);bolt(g,[x,y],pos,c,t);
   disk(g,...pos,9+28*k,null,c,2);
  }
  disk(g,x,y,(big?81:27)*Math.sqrt(k),null,c,4*(1-k)+.25);
  halo(g,x,y,big?78:28,c,.72);
  if(big)star(g,x,y,49*(1-k),'white');
  for(let i=0;i<(big?26:7);i++){
   const a=i*32.57,radius=(big?121:46)*Math.sqrt(k)*(.45+i%6*.11);
   const px=x+radius*Math.cos(a),py=y+radius*Math.sin(a)+27*k*k;
   if(r.skill>=0)motif(g,r.skill,px,py,10*(1-k),t);
   else line(g,px,py,px-11*Math.cos(a),py-11*Math.sin(a),i%3?c:'#fff',2);
  }
  g.restore();
  if(e.label&&k<.91)labels.push({x:clamp(x,78,342),y:clamp(y-age*65,144,S.h-132),e});
 }
 const used=[];
 for(const {x,y,e} of labels.reverse()){
  const slot=[0,-28,28,-56,56].map(d=>y+d).find(y=>y>111&&y<S.h-103&&!used.some(a=>Math.abs(x-a[0])<110&&Math.abs(y-a[1])<26));
  if(slot!=null){txt(g,e.label,x,slot,21,e.col,'center',139,5,true);used.push([x,slot])}
 }
}
function banner(S,txt1,txt2,c){
 const {g,h,t}=S,y=h*.47;
 g.save();g.translate(210,y);g.rotate(-.055);
 pill(g,-241,-46,482,96,'#05091bf5',c,3,40);
 txt(g,txt1,0,-12,31,c,'center',374,4,true);
 txt(g,txt2,0,22,16,'#fff','center',370);
 g.restore();
 if(S.flight.encore)for(let i=0;i<31;i++)motif(g,3,(i*153)%420,(i*77+t*201)%h,i%3*4+5,t)
}
export function board(S){
 const {g,bg,v,h,t,balls,phase,aim,pull,time,flight:r,active}=S;
 const rolling=phase==='move'||phase==='rewind',aiming=phase==='aim'||phase==='cpu',cy=S.cy=(h-25)/2,span=S.span=Math.min(248,(h-239)/2.84);
 backdrop(bg,h,t,cast[0],true);
 let zoom=1,focus={x:0,z:0};
 if(phase==='move'&&r.highlight){
  const ev=r.highlight,dt=time-ev.t;
  const k=clamp((time+.001)/.23)*clamp(1-Math.abs(dt)/.41)*clamp(1-(S.t-(S.endTime??S.t))/.46);
  zoom=1+(ev.type==='crown'?1.35:.72)*k;focus={x:ev.x*k*.81,z:ev.z*k*.81};
 }
 v.display(balls,aiming?aim.a:null,pull,rolling?S.frameDt:0,cy,span,rolling,zoom,focus);
 const project=v.project;
 pockets(S,project,zoom);
 if(rolling)trails(S,project);
 else if(aiming)guide(S,project);
 markCrown(S,project,zoom);
 const col=ink(active),ttl=team(S,active),held=count(S.owners,active);
 const own=held?'王冠を'+(active?'赤':'青')+'い穴へ！':'色球を入れて穴を取ろう';
 const risk=aiming&&S.preview.winner===1-active;
 const msg=risk?'相手の穴に王冠！':phase==='cpu'?'狙いを定めています':
  aiming&&S.step===2&&S.skill<0?'手球を動かせるのはこの一打だけ':
  aiming&&S.skill===13?(canSwap(balls[S.preview.first],balls[CROWN])?'王冠と入れ替え！':'紫の円内の色球を狙おう'):
  aiming&&S.skill===3?'手球を残して相手の穴を奪おう':own;
 panel(g,68,73,284,27,black,risk?red:col);
 txt(g,ttl+'  ▶  '+msg,210,87,14,risk?'#ff889f':col,'center',255);
 if(aiming)controls(S);
 else if(phase==='move'){
  txt(g,r.note||(r.skill>=0?cast[r.skill].skill:ttl+' のショット'),210,h-82,24,r.skill>=0?cast[r.skill].color:gold,'center',356,5);
  txt(g,'色球で穴を奪取   ▶   自分の穴に王冠で勝利',210,h-49,14,'white','center',374,3);
  txt(g,'タップで早送り',210,h-18,12,'#c4e1ff')
 }else if(phase==='rewind'){
  banner(S,'◀◀   時のしおり','ショット前に戻って、もう一度！',cast[5].color);
 }else if(phase==='change'){
  banner(S,S.notice,r.extra?ttl+' が続けてショット！':'次は '+team(S,1-active)+'   '+cast[S.select[1-active]].name+' の番',r.extra?gold:col);
 }else if(phase==='crown')coronation(S);
 heads(S);
}
export function addEffect(S,e){
 const r=S.flight;
 let col=r.skill<0?ink(S.active):cast[r.skill].color,label='',targets=e.targets;
 if(e.kind==='hit'){
  if(e.v<.21)return;
  S.audio.play('hit',clamp(e.v/2,.12,1));
 }else if(e.kind==='rail'){
  if(e.v<.3)return;
  S.audio.play('rail',clamp(e.v,.1,1));
 }else if(e.kind==='pot'){
  if(e.type==='echo')return;
  S.audio.play('pot');
  const names={neutral:S.step===1?'初打は王冠復帰':'白い穴！ 王冠は中央へ',crown:'CROWN IN!',cue:'手球は台に復帰',keep:'キープ',blocked:'鉄壁ガード！'};
  if(e.type==='claim'){
   const steal=e.flips.some(f=>f.prev!==-1);
   const extra=e.flips.filter(f=>f.k!==e.p);
   targets=extra.map(f=>POCKETS[f.k]);
   label=e.n>=12?'分身で獲得！':extra.length?'ダブル奪取':steal?'奪取！':'獲得！';
   r.potted+=e.flips.length;S.audio.play(steal?'steal':'claim');
   col=ink(S.active);S.shakeAt=S.t;
   if(r.encore&&steal)label='ENCORE!';
   r.note=team(S,S.active)+'  '+label;
  }else{
   label=names[e.type];r.note=label;col=e.type==='crown'?gold:'#fff3b2';
  }
 }else if(e.kind==='magic'){
  S.shakeAt=S.t;label=e.tag;
  S.audio.play('magic',r.skill);
 }else return;
 S.fx.push({...e,targets,col,label,at:S.t});
}
