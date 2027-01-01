import {degree} from './aim.js';
import {cast,clamp,stepTime} from './match.js';
import {POCKETS,R} from '../games/billiards/phys.js';

import {arrow,txt,disk,star,pill,grad,stroke,halo,motif,bolt,poly,panel,black,cyan,gold,red,line,backdrop,face} from './art.js';
import {icon} from './menu.js';

const TAU=Math.PI*2,levels=[cyan,gold,'#ff5740','#df59ff'];
export function heads(S){
 const {g,t,spot,mode,hp,active,images,select,energy}=S;
 const y=4;
 for(let i=0;i<2;i++){
  const id=select[i],c=cast[id],col=i?red:cyan;
  g.save();if(i){g.translate(420,0);g.scale(-1,1)}
  pill(g,0,y,188,65,'#060e2eeb',active===i?col:'#294768',1.8,7);
  g.save();pill(g,3,y+2,58,61,c.shade);g.clip();
  face(g,images[id],0,y+1,62,66);g.restore();
  // Damage recedes a little slower than the HP fill.
  const w=113;
  for(const [k,s]of [[1,'#371531'],[S.lag[i]/S.max,'#fff'],[hp[i]/S.max,hp[i]<=25?'#ff302a':col]]){
   if(k>0)pill(g,61,y+27,w*k,14,s,null,0,Math.min(4,w*k))
  }
  for(let n=1;n<10;n++)line(g,65+w*n*.1,y+27,61+w*n*.1,y+41,'#080c2f85',1);
  for(let j=0;j<4;j++)pill(g,58+j*29,y+47,28,8,'#263858',null,0,3);
  for(let j=0;j<4;j++){
   const d=clamp(energy[i]/25-j);
   if(d>0)pill(g,58+j*29,y+47,28*d,8,energy[i]===100?gold:'#efa078',null,0,Math.min(3,28*d));
  }
  g.restore();
  txt(g,c.name,i?354:66,y+14,14,'#fff',i?'right':'left',63);
  txt(g,hp[i],i?244:176,y+14,20,col,i?'left':'right',48,0,true);
  txt(g,i?(mode===2?'2P':'CPU'):'1P',i?406:14,y+55,11,'white',i?'right':'left',36,3,true);
 }
 icon(g,210,32,'pause');spot('pause',188,7,44,52);
}
function controls(S){
 const {g,h,spot,select,t,active,energy,skill,aim,pull,drag,spinPanel,phase}=S;
 const c=cast[select[active]],ready=energy[active]>=100,armed=skill>=0;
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
 txt(g,armed?'発動中':ready?'必殺技':energy[active]+' %',143,y+10,19,armed?black:ready?gold:'#839eb6','center',100,armed?0:3);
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
function guide(S,project){
 const {g,t,preview,balls,skill}=S;
 const first=preview.first,chosen=balls[first],col=skill>=0?cast[skill].color:cyan;
 const c=balls[0],p=project(c.x,c.z);
 const path=[],secondary=[];
 const time=preview.events.find(e=>e.kind==='hit'||e.kind==='pot')?.t??1.65;
 for(let j=0;j<preview.frames.length;j+=2){
  const b=preview.frames[j],sec=j*stepTime;
  if(sec<=time&&b[0][2])path.push(project(b[0][0],b[0][1]));
  if(chosen&&sec>=time&&sec<time+.97&&b[first][2])secondary.push(project(b[first][0],b[first][1]));
 }
 if(chosen){
  const pos=project(chosen.x,chosen.z);
  disk(g,...pos,12+Math.sin(t*6),null,gold,1.8);
 }
 g.save();g.lineCap='round';
 stroke(g,path,'#031942cc',4);stroke(g,path,col,1.65);
 g.setLineDash([3,7]);g.lineDashOffset=-t*16;stroke(g,secondary,gold,2.4);
 g.restore();
 for(const ev of preview.events){
  if(ev.kind==='pot'&&ev.n===first){
   const pk=POCKETS[ev.p],xy=project(pk.x,pk.z);
   disk(g,...xy,18+Math.sin(t*6)*2,null,gold,2.2);star(g,...xy,8,gold);
  }
 }
 if(chosen&&path.length)disk(g,...path[path.length-1],R*S.span,'#ffffff55','#fff',1.4);
 disk(g,...p,R*S.span+3,null,'#fff',1.3);
 if(preview.scratch&&S.phase==='aim'){
  panel(g,120,107,180,25,'#98062eeb','#ff4776');
  txt(g,'手球が落ちそう！',210,119,14,'white');
 }
 if(skill>=0){
  halo(g,...p,36,col,.55);
  for(let j=0;j<6;j++)motif(g,skill,p[0]+Math.cos(j*TAU/6+t*2)*24,p[1]+Math.sin(j*TAU/6+t*2)*24,4,t);
 }
}
function trails(S,project){
 const {g,flight:r,time,t,fx}=S;
 const end=Math.floor(time/stepTime),start=Math.max(0,end-21);
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 for(const b of S.balls){
  const j=b.n,pts=[],col=levels[r.levels[j]]||cyan;
  for(let k=start;k<=end;k++){
   const v=r.frames[k]?.[j];if(v?.[2])pts.push(project(v[0],v[1]))
  }
  if(pts.length<2)continue;
  const a=pts[0],e=pts.at(-1);
  if(Math.hypot(e[0]-a[0],e[1]-a[1])<3)continue;
  for(const [alpha,w] of [['23',17],['57',8],['bb',2.6]])stroke(g,pts,col+alpha,w);
  halo(g,...e,16,col,.55);
  if(r.skill===0&&!j)bolt(g,a,e,cyan,t);
 }
 if(r.skill===2){
  for(const p of POCKETS){
   const xy=project(p.x,p.z);
   for(let i=0;i<3;i++){
    const k=(t*1.9+i/3)%1;
    disk(g,...xy,12+41*(1-k),null,'rgba(173,109,255,'+k+')',2);
    motif(g,2,xy[0]+Math.cos(i*2-t*6)*31,xy[1]+Math.sin(i*2-t*6)*31,6,t)
   }
  }
 }
 g.restore();
 const labels=[];
 for(const e of fx){
  const [x,y]=project(e.x,e.z),age=t-e.at,k=clamp(age/.58),c=e.col;
  if(e.targets)for(const q of e.targets){
   const pos=project(q.x,q.z);g.save();g.globalAlpha=1-k;bolt(g,[x,y],pos,c,t);g.restore()
  }
  const big=e.kind==='pot'||e.kind==='beat'||e.kind==='flower';
  g.save();g.globalAlpha=1-k;
  disk(g,x,y,(big?70:29)*Math.sqrt(k),null,c,4*(1-k)+.25);
  halo(g,x,y,big?74:33,c,.8);
  if(big)star(g,x,y,63*(1-k),'white');
  for(let i=0;i<(big?24:9);i++){
   const a=i*32.57,radius=(big?112:49)*Math.sqrt(k)*(.45+i%6*.11);
   const px=x+radius*Math.cos(a),py=y+radius*Math.sin(a)+27*k*k;
   if(r.skill>=0)motif(g,r.skill,px,py,9*(1-k),t);
   else line(g,px,py,px-11*Math.cos(a),py-11*Math.sin(a),i%3?c:'#fff',2);
  }
  g.restore();
  if(e.label){
   const px=clamp(x,78,342),py=clamp(y-age*65,146,S.h-132);
   labels.push({px,py,e,big});
  }
 }
 // Newest labels sit closest to impact. Keep clustered rebounds readable.
 const used=[];
 for(const {px,py,e,big} of labels.reverse()){
  const slot=[0,-27,27,-54,54].map(d=>py+d).find(y=>
   y>114&&y<S.h-107&&!used.some(a=>Math.abs(px-a[0])<112&&Math.abs(y-a[1])<25));
  if(slot!=null){
   txt(g,e.label,px,slot,big?23:18,e.col,'center',138,4,true);
   used.push([px,slot]);
  }
 }
}
export function board(S){
 const {g,bg,v,h,t,balls,phase,aim,pull,time,flight:r,active}=S;
 const rolling=phase==='move',cy=S.cy=(h-25)/2,span=S.span=Math.min(248,(h-239)/2.84);
 backdrop(bg,h,t,cast[0],true);
 let zoom=1,focus={x:0,z:0};
 if(rolling&&r.highlight){
  const ev=r.highlight,dt=time-ev.t;
  const k=clamp((time+.001)/.24)*clamp(1-Math.abs(dt)/.34);
  zoom=1+1.03*k;focus={x:ev.x*k*.72,z:ev.z*k*.72};
 }
 const a=rolling?null:aim.a;
 v?.display(balls,a,pull,rolling?S.frameDt:0,cy,span,rolling,zoom,focus);
 const project=v.project;
 if(rolling)trails(S,project);
 else if(phase!=='miss')guide(S,project);
 heads(S);
 const title=active?(S.mode===2?'2P':'CPU'):'1P';
 const col=active?red:cyan;
 panel(g,93,76,234,25,black,col);
 txt(g,'ROUND  '+S.round+' / '+S.limit,157,89,13,'#fff','center',101,0,true);
 txt(g,rolling?'IN PLAY':title+'  ▶  '+cast[S.select[active]].name,265,89,13,col,'center',111);
 if(phase==='miss')return;
 if(!rolling)controls(S);
 else{
  const p=r.potted,n=r.burst;
  txt(g,p?'POCKET  × '+p:n?'SPECIAL HIT':'BREAK',210,h-85,20,gold,'center',350,4,true);
  const trick=[r.combo?'連鎖 ×2':'',r.bank?'反射 ×'+(1+.5*r.bank):'',p>=2?'複数 ×2':'',r.foul?'手球 −10':''].filter(Boolean).join('   ');
  txt(g,trick||cast[S.select[active]].name+' のショット',210,h-51,17,'white','center',365,4);
  txt(g,'タップで早送り',210,h-17,12,'#aed5f2')
 }
}
export function addEffect(S,e){
 const r=S.flight;
 if(e.kind==='hit'&&e.v<.2)return;
 let col=e.kind==='pot'&&!e.n?red:e.kind==='pot'?gold:r.skill>=0?cast[r.skill].color:cyan,label='';
 switch(e.kind){
 case 'hit': S.audio.play('hit',clamp(e.v/2,.12,1));if(e.other)r.levels[e.n]=3;break;
 case 'rail':r.levels[e.n]=Math.max(r.levels[e.n],e.level);col=levels[e.level];S.audio.play('rail',clamp(e.v,.1,1));if(e.v>.52&&!S.fx.some(o=>o.kind==='rail'&&o.n===e.n&&o.level===e.level))label=e.level===1?'BANK':'DOUBLE';break;
 case 'pot':
  S.audio.play('pot');if(!e.n){r.foul=true;label='FOUL'}
  else{r.potted++;r.combo||=e.chain;r.bank=Math.max(r.bank,e.rails);label=e.chain?'CHAIN!':r.potted>1?'MULTI!':'IN!'}break;
 default:S.audio.play('beat',e.count||1);r.burst=true;label=e.kind==='bolt'?'PIERCE':e.kind==='flower'?'BLOOM':'BEAT '+e.count
 }
 S.fx.push({...e,at:S.t,col,label});
}
export function cinema(S){
 const {g,bg,t,h,phase,elapsed:dt,v,select,active,images,flight:r}=S;
 const hit=phase==='damage',j=hit&&r.hit?1-active:active,id=select[j],c=cast[id];
 const k=clamp(dt/S.duration),flash=hit?.19:.73,burstAt=clamp((k-flash)*5);
 const color=hit?(r.hit?cast[select[active]].color:red):c.color;
 backdrop(bg,h,t,hit?cast[select[active]]:c,false);
 const cut=h*.43;
 bg.save();bg.translate(210,cut);
 for(let a=0;a<86;a++){
  bg.rotate(TAU/86);
  const p=56+(a*53+dt*234)%189;
  poly(bg,[-1,p,0,p+181,6,p+228],a%2?color+'bb':'#ffffffaa')
 }
 bg.restore();
 const big=hit&&(r.hit>=30||S.hp[j]<=0);
 const impact=hit?Math.min(.96,burstAt*(big?.99:.46)):0;
 const kick=hit?0:Math.sin(burstAt*3.14);
 const zoom=hit?1.34-.28*burstAt:1.05+.45*(1-k)-kick*.27;
 if(!v?.show(id,t,cut,zoom,kick,impact)){
  face(bg,images[id],210-140*zoom,cut-143*zoom,280*zoom,270*zoom)
 }
 g.save();
 if(k>flash&&k<flash+.11){
  g.fillStyle='rgba(255,255,255,'+(.69*(1-(k-flash)/.11))+')';g.fillRect(0,0,420,h);
 }
 const q=r.skill;
 for(let i=0;i<33;i++){
  const a=i*21.7+t*.7,rad=107+(t*158+i*43)%201;
  if(q>=0)motif(g,q,210+Math.cos(a)*rad,cut+Math.sin(a)*rad,5+i%9,t);
  else star(g,210+Math.cos(a)*rad,cut+Math.sin(a)*rad,4+i%7,color);
 }
 if(q===0)for(let j=0;j<2;j++)bolt(g,[j*420,125],[j?391:25,h*.68],cyan,t);
 if(q===3)for(let j=0;j<5;j++)poly(g,[j*110,0,j*110+100*Math.sin(t*8+j)-55,h*.69,j*110+100*Math.sin(t*8+j)+55,h*.69],'#fff7aa33');
 if(hit){
  const x=210,y=cut+23;
  const power=clamp(k/flash);
  const dx=(active?436:-16)*(1-power)+210*power;
  bolt(g,[active?430:-10,cut+85],[dx,y],color,t);
  halo(g,dx,y,100,color);star(g,dx,y,49,'#fff');
  if(k>flash){
   const z=clamp((k-flash)*2.2);
   disk(g,x,y,z*269,null,color+'a0',10*(1-z)+.1);
   for(let a=0;a<46;a++){
    const ang=a*16.7,p=(72+a%8*39)*Math.sqrt(z);
    const ex=x+Math.cos(ang)*p,ey=y+Math.sin(ang)*p;
    line(g,ex,ey,ex+(ex-x)*.3,ey+(ey-y)*.3,a%3?color:'white',3);
   }
   g.save();g.translate(210,h*.637);g.rotate(-.11);
   const size=1+Math.sin(Math.PI*clamp((k-flash)*6))*.4;g.scale(size,size);
   txt(g,'−'+(r.hit||10),0,0,big?104:85,gold,'center',268,12,true);
   txt(g,big?'CRITICAL!!':r.hit?'DAMAGE':'FOUL',0,65,32,'#fff','center',328,6,true);g.restore();
   const calc=[r.bank?'反射 ×'+(1+r.bank*.5):'',r.combo?'連鎖 ×2':'',r.pots.length>=2?'複数 ×2':''].filter(Boolean).join('    ');
   if(calc)txt(g,calc,210,h*.81,18,gold,'center',360,4);
   txt(g,[r.pots.length?'ポケット '+r.pots.length+'球':'',r.bonus?'必殺技 +'+r.bonus:'',r.scratch?'手球 −10':''].filter(Boolean).join('    '),210,h*.855,17,'white','center',365,4);
  }
 }else{
  g.save();g.translate(210+(1-clamp(k*6))**2*464,h*.69);g.rotate(-.09);
  pill(g,-260,-38,528,82,'#07061ff5',color,3,38);
  txt(g,c.skill,0,-6,41,'white','center',376,6);
  txt(g,c.move,0,29,22,color,'center',375,4,true);
  g.restore();
  pill(g,6,h*.82-16,408,33,'#050925df');
  txt(g,c.desc,210,h*.82,15,'white','center',383,3);
 }
 g.restore();
 heads(S);
}
