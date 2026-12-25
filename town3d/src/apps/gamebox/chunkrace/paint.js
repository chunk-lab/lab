import {DRIVERS,TRACKS,mod,clamp,TAU} from './tracks.js';
import {actions,nodes,phrases,explain} from './language.js';
import {nextGate,lapAt,targetLane,LANES} from './engine.js';
const navy='#101f42',dark='#081739',white='#ffffff',aqua='#40edeb',gold='#ffdd35',pink='#ff4671',soft='#b6cee7',panel='#10284df2';
export const levels=['ガイド','チャレンジ','エキスパート'];
export function timeText(sec){return Math.floor(sec/60)+':'+(Math.floor(sec)%60+'').padStart(2,'0')+'.'+(Math.floor(sec*100)%100+'').padStart(2,'0');}
export function painter(g){
 let W,H,T,A,areas,x0,x1,y0,y1,cw,scale;
 const round=(x,y,w,h,r)=>{
  r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
 };
 const fill=(x,y,w,h,c,r=0,stroke=null,l=1)=>{
  if(w<=0||h<=0)return;
  if(!r&&!stroke){g.fillStyle=c;g.fillRect(x,y,w,h);return;}
  round(x,y,w,h,r);g.fillStyle=c;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke();}
 };
 function path(p,c,w=0){
  g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke();}
  else {g.closePath();g.fillStyle=c;g.fill();}
 }
 const dot=(x,y,r,c,b=null,l=1)=>{
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();
  if(b){g.strokeStyle=b;g.lineWidth=l;g.stroke();}
 };
 function text(v,x,y,n,c=white,align='center',max=null,weight=800,slant=false,stroke=null,th=1){
  g.font=(slant?'italic ':'')+weight+' '+n+'px Arial, "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
  const args=[String(v),x,y];if(max)args.push(max);
  if(stroke){g.strokeStyle=stroke;g.lineWidth=th;g.strokeText(...args);}
  g.fillText(...args);
 }
 function grad(x,y,x2,y2,cols){const a=g.createLinearGradient(x,y,x2,y2);cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a;}
 function hit(id,x,y,w,h){areas.push({id,x,y,w,h});}
 function chevron(x,y,d,c=white,r=9,l=4){path([x-d*r*.5,y-r,x+d*r*.5,y,x-d*r*.5,y+r],c,l);}
 function speed(x,y,n,color){for(let i=0;i<3;i++)path([x+i*n,y+n,x+(i+.6)*n,y-n,x+(i+1.25)*n,y-n,x+(i+.65)*n,y+n],color);}
 function btn(id,label,x,y,w,h,bg=white,fg=navy,n=21){
  const on=A.pressed?.has(id),r=Math.min(h*.38,17);
  if(!on)fill(x,y+4,w,h,bg===gold?'#df8a16':bg===aqua?'#0093ae':'#06193bb0',r);
  fill(x,y+(on?3:0),w,h,bg,r,white+'38',1.35);
  if(label)text(label,x+w*.5,y+h*.51+(on?3:0),n,fg,'center',w-14,900);
  hit(id,x,y,w,h+4);
 }
 function icon(id,x,y,kind,n=23){
  fill(x-24,y-24,48,48,A.pressed?.has(id)?'#247895':panel,16,'#ffffff70',1.5);
  if(kind==='pause'){for(let i of [-1,1])fill(x+i*5-3,y-10,6.6,20,white,2);}
  else if(kind==='back')chevron(x-1,y,-1);
  else if(kind==='settings'){
   for(let i=0;i<8;i++){let a=i*TAU/8;path([x+9*Math.sin(a),y+9*Math.cos(a),x+12*Math.sin(a),y+12*Math.cos(a)],white,4);}
   dot(x,y,9,navy,white,4);dot(x,y,3.8,white);
  }else text(kind,x,y,n);
  hit(id,x-26,y-26,52,52);
 }
 function flag(x,y,size,rows=2,cols=6,color=white){
  for(let a=0;a<rows;a++)for(let b=0;b<cols;b++)if((a+b)%2===0)fill(x+b*size,y+a*size,size+.3,size+.3,color);
 }
 function stars(x,y,c,n){
  for(let k=0;k<n;k++){
   const a=k*3.4159+T*.26,R=58+40*Math.sin(k*4+T),u=x+R*Math.cos(a),v=y+R*Math.sin(a),s=3+3*Math.cos(T*5+k);
   path([u-s,v,u-1,v-1,u,v-s*1.6,u+1,v-1,u+s,v,u+1,v+1,u,v+s*1.6,u-1,v+1],c);
  }
 }
 function logo(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.067);g.transform(1,0,-.18,1,0,0);
  for(let j=0;j<4;j++)fill(-21,20+19*j,112-j*11,8,[pink,gold,aqua,white][j],4);
  flag(291,0,12,5,6,'#ffffffd7');
  function name(v,x,y,size,w,c1,c2){
   for(let [dy,c,q] of [[8,navy,17],[4,'#2261b1',14],[0,navy,15],[0,white,8],[0,navy,3.3]]){
    text(v,x,y+dy,size,c,'left',w,900,false,c,q);
   }
   const color=grad(0,y-size*.36,0,y+size*.4,[c1,c1,c2]);
   text(v,x,y,size,color,'left',w,900,false,color,1.7);
  }
  name('CHUNK',0,31,90,312,'#ffffff','#a7ebff');
  name('RACE',18,106,105,305,'#ffff6f','#ff990e');
  speed(318,110,13,pink);g.restore();
 }
 function route(track,x,y,w,h,color=white,width=5,dots=null){
  let lowX=1e4,hiX=-1e4,lowZ=1e4,hiZ=-1e4;
  const pts=track.rows;
  for(let i=0;i<pts.length;i+=8){let p=pts[i];lowX=Math.min(lowX,p.x);lowZ=Math.min(lowZ,p.z);hiX=Math.max(hiX,p.x);hiZ=Math.max(hiZ,p.z);}
  let f=Math.min(w/(hiX-lowX),h/(hiZ-lowZ));
  const pt=p=>[x+(p.x-(lowX+hiX)/2)*f,y-(p.z-(lowZ+hiZ)/2)*f];
  g.beginPath();g.moveTo(...pt(pts[0]));for(let i=8;i<pts.length;i+=8)g.lineTo(...pt(pts[i]));g.closePath();
  g.lineWidth=width+3;g.strokeStyle='#071739c7';g.stroke();g.lineWidth=width;g.strokeStyle=color;g.stroke();
  dot(...pt(pts[0]),4,white,navy,2);
  if(dots)for(let car of [...dots].reverse()){
   let p=pt(pts[Math.floor(mod(car.s,pts.length))%pts.length]);
   dot(...p,car.i===0?6.55:3.6,car.i===0?gold:DRIVERS[car.driver][2],car.i===0?white:navy,car.i===0?2.2:1.3);
  }
 }
 function menu(){
  const l=x0+17,m=Math.min(381,cw*.427),k=m/385;
  fill(0,0,W,H,grad(0,0,W*.68,H*.24,['#071638fb','#0d2857ee','#0d234cd9','#0a1f4300']));
  fill(0,H-126,W,126,grad(0,H-126,0,H,['#09193600','#09193677']));
  const small=H-y0-(H-y1)<494,top=y0+34;
  if(A.exit)icon('exit',l+8,top,'back');
  speed(l+(A.exit?47:2),top,8,aqua);
  text('チャンクレース',l+(A.exit?84:38),top+1,19,white,'left');
  icon('help',x1-91,top,'?');icon('settings',x1-32,top,'settings');
  const ly=y0+(small?89:103);
  logo(l+9,ly,k);stars(l+m*.89,ly+82,gold,6);
  const cy=ly+175*k;
  text('英語をつないで、技を出そう！',l+2,cy+14,20,white,'left',m);
  const by=y1-152;
  btn('course','',l,by,m,73,gold);text('レースへ',l+m*.48,by+37,32,navy,'center',m*.7,900);
  chevron(l+m-46,by+36,1,navy,11,5);chevron(l+m-34,by+36,1,navy,11,5);
  btn('book','',l,by+90,m,51,panel);text('フレーズノート',l+19,by+116,19,white,'left',m*.59);
  text(Object.keys(A.save.seen).length+' / '+phrases.length,l+m-19,by+116,19,aqua,'right');
  const cx=W*.74,dy=y1-43;
  fill(cx-120,dy-27,240,54,panel,27,white+'ac',2);
  dot(cx-43,dy,10,DRIVERS[A.driver][2],white,2);
  text(DRIVERS[A.driver][1],cx+15,dy,23);
  for(const d of [-1,1]){
   const u=cx+93*d;chevron(u,dy,d,gold);
   hit(d===1?'next':'prev',u-33,dy-33,66,66);
  }
  if(A.error)text(A.error,W/2,H*.53,21,pink);
 }
 function header(title,sub){
  fill(0,0,W,H,'#041632b8');
  icon('back',x0+30,y0+32,'back');text(title,x0+76,y0+34,27,white,'left');
  text(sub,x1-12,y0+34,17,aqua,'right',cw*.43,800,true);
 }
 function course(){
  header('コースを選ぶ','2 LAPS   /   6 KARTS');
  const left=x0+7,bw=(cw-42)/3,top=y0+77,bottom=y1-175,ht=bottom-top;
  TRACKS.forEach((t,i)=>{
   const x=left+i*(bw+14),on=i===A.course,md=x+bw/2;
   fill(x,top,bw,ht,on?'#f9fcff':panel,21,on?gold:'#ffffff5b',on?4:1);
   fill(x+7,top+7,bw-14,ht-84,grad(x,top,x+bw,top+ht,[t.sky[0],t.accent]),15);
   text('0'+(i+1),x+21,top+31,25,white,'left',null,900,true);
   if(on)dot(x+bw-29,top+29,10,gold,navy,2);
   route(A.tracks[i],md,top+(ht-78)/2+4,bw*.63,ht-118,white,7);
   text(t.name,md,bottom-53,22,on?navy:white,'center',bw-14);
   const tm=A.save.best[i+'-'+A.level];
   text(tm?'BEST  '+timeText(tm):t.subtitle,md,bottom-24,15,on?'#435677':soft,'center',bw-20,700);
   hit('track'+i,x,top,bw,ht);
  });
  const y=bottom+21;
  levels.forEach((v,i)=>btn('level'+i,v,left+i*(bw+14),y,bw,44,i===A.level?aqua:panel,i===A.level?navy:white,18));
  const x=left+2*(bw+14);
  text(['日本語ヒントあり・技は自動でも発動','文につながらない単語も出現・手動で発動','日本語なし・手ごわいライバル'][A.level],left+3,y+98,18,white,'left',bw*2,700);
  btn('start','スタート  ▶',x,y+69,bw,68,gold,navy,25);
 }
 function help(){
  header('遊び方','HOW TO PLAY');
  const l=x0+7,y=y0+79,bw=(cw-42)/3,bh=y1-y-97;
  for(let j=0;j<3;j++){
   const x=l+(bw+14)*j,m=x+bw/2;
   fill(x,y,bw,bh,panel,20,'#ffffff4a');text('0'+(j+1),x+17,y+29,22,aqua,'left',0,900,true);
   text(['運転する','英文をつなぐ','技を使う'][j],m+9,y+29,21,white,'center',bw-74);
   const cy=y+bh*.41;
   if(!j){
    for(let d of [-1,1]){dot(m+d*50,cy,30,'#274e7a',white,2);chevron(m+d*50,cy,d,gold,11,5);}
    path([m-14,cy,m+14,cy],aqua,4);
   }else if(j===1){
    const a=bw*.43;fill(m-a,cy-27,a*2,54,white,16);
    text('I can  +  fly',m,cy,25,navy,'center',a*2-10);
   }else{dot(m,cy,38,gold,white,3);text('!',m,cy,46,navy,'center',null,900,true);}
   const texts=[
    ['オートアクセルで走るよ。','左右ボタンかドラッグで移動。','カーブで DRIFT を長押し。','離すとターボ！'],
    ['タップで単語を引き寄せる。','左右に動いて拾ってもOK。','「I can」なら次は動詞。','英文の意味が技に変わる！'],
    ['文ができたら「！」で発動。','続きを拾うとパワーアップ！','前の車にぴったり続くと','Me too! で技をまねできる。']
   ][j];
   texts.forEach((v,i)=>text(v,m,y+bh*.65+i*bh*.086,17,i<2?white:soft,'center',bw-22,700));
  }
  text('キーボード   ← →  移動　Shift  ドリフト　Space  発動　M  まね',l,y1-44,16,soft,'left',cw*.66);
  btn('helpDone',A.first?'レース開始':'わかった',x1-207,y1-75,199,58,gold,navy,21);
 }
 function settings(){
  header('設定','OPTIONS');
  const w=Math.min(654,cw-50),x=(W-w)/2;
  [['voice','英文の読み上げ'],['music','レース BGM'],['sfx','効果音'],['lite',A.soft?'軽量モード  •  描画を縮小':'軽量モード  •  最大30 fps']].forEach(([k,v],j)=>{
   let y=y0+90+j*81,on=A.save[k];
   fill(x,y,w,69,panel,17,'#ffffff45');text(v,x+25,y+34,21,white,'left',w-160);
   btn('opt:'+k,on?'ON':'OFF',x+w-126,y+10,110,46,on?aqua:'#3b4d6d',on?navy:white,18);
  });
  text('端末に自動保存されます',W/2,y1-46,17,white);
 }
 function book(){
  const list=A.list,pg=A.page,pages=Math.max(1,Math.ceil(list.length/4));
  header(A.review?'レースのふりかえり':'フレーズノート',A.review?'RACE REVIEW':Object.keys(A.save.seen).length+' / '+phrases.length+'  COLLECTED');
  const left=x0+8,bw=cw-16,hh=(y1-y0-173)/4;
  if(!list.length)text(A.review?'今回は英文の完成なし。次は I can ＋ fly に挑戦！':'レースで完成した英文がここに集まるよ',W/2,H/2,23,white);
  list.slice(pg*4,pg*4+4).forEach((a,j)=>{
   const p=nodes[a.id],y=y0+76+j*hh;
   fill(left,y,bw,hh-8,panel,15,'#ffffff44');
   const pad=A.canSave?186:116;
   text(p.phrase+'!',left+18,y+hh*.31,22,white,'left',bw-pad-40,800);
   text(a.mistake?('「'+a.stem+'」のあとに '+(a.correct||p.token)+' をつなげよう'):p.ja+'   /   '+actions[p.power][0],left+19,y+hh*.68,16,a.mistake?gold:aqua,'left',bw-pad-40);
   btn('listen:'+a.id,'聞く',left+bw-pad+8,y+hh*.5-26,85,42,aqua,navy,17);
   if(A.canSave)btn('note:'+a.id,A.saved[a.id]?'保存済':'＋ノート',left+bw-86,y+hh*.5-26,76,42,'#304a71',white,15);
  });
  if(A.noVoice)text('端末の読み上げ機能を確認してください',W/2,y1-80,15,gold);
  if(pg>0)icon('pg-1',W/2-106,y1-47,'back');
  text(pg+1+' / '+pages,W/2,y1-45,21);
  if(pg<pages-1)icon('pg1',W/2+106,y1-47,'›',31);
 }
 function result(){
  const r=A.race,me=r.cars[0],l=x0+11,y=y0+77,bw=cw*.43,bh=y1-y-106;
  fill(0,0,W,H,'#081738bc');
  flag(l,y0+16,10,3);text('FINISH!',l+75,y0+34,36,gold,'left',0,900,true);
  text(TRACKS[A.course].name+'   /   '+levels[A.level],x1-16,y0+32,19,white,'right');
  fill(l,y,bw,bh,panel,21,'#ffffff60',1.5);
  text(me.place+' 位',l+bw/2,y+bh*.22,74,gold,'center',bw*.8,900,true);
  text((A.best?'BEST   ':'TIME   ')+timeText(me.finish),l+bw/2,y+bh*.435,23,white,'center',bw-12,900,true);
  const rows=[['完成した英文',me.complete+' 文'],['集めた言葉',me.collected+' 個'],['最大コンボ',me.maxStreak+' 連続']];
  rows.forEach(([a,b],i)=>{text(a,l+24,y+bh*(.625+i*.136),18,soft,'left',bw*.48);text(b,l+bw-25,y+bh*(.625+i*.136),21,aqua,'right');});
  const x=l+bw+18,w=x1-x-11;
  r.order.forEach((id,j)=>{
   const c=r.cars[id],ty=y+j*bh/6,row=bh/6-5;
   fill(x,ty,w,row,id===0?gold:'#10284df0',10);
   text(j+1,x+25,ty+row/2,22,id===0?navy:gold);
   dot(x+58,ty+row/2,8,DRIVERS[c.driver][2],white,1.5);text(DRIVERS[c.driver][1]+(id===0?'  YOU':''),x+79,ty+row/2,18,id===0?navy:white,'left',w*.43);
   text(c.finish?timeText(c.finish):'残り '+Math.ceil(r.finish-c.s)+' m',x+w-17,ty+row/2,18,id===0?navy:soft,'right');
  });
  const b=(cw-48)/3;
  ['メニュー','英文を復習','もう一度'].forEach((v,i)=>btn(['home','review','again'][i],v,l+i*(b+13),y1-79,b,62,[panel,aqua,gold][i],i?navy:white,21));
 }
 function paused(){
  fill(0,0,W,H,'#07102dc7');
  const w=362,x=(W-w)/2;
  fill(x-23,62,w+46,414,panel,27,'#ffffff50',2);
  text(A.quit?'レースをやめる？':'PAUSE',W/2,124,A.quit?27:40,white,'center',w,900,!A.quit);
  if(A.quit){
   text('タイムは記録されません',W/2,185,18,soft);
   btn('resume','レースを続ける',x,244,w,66,gold);btn('home','やめる',x,332,w,66,white);
  }else{
   btn('resume','レースを続ける',x,180,w,67,gold);
   btn('settings','音と画質',x,267,w,64,'#214679',white);
   btn('quit','レースをやめる',x,352,w,62,'#214679',white);
  }
 }

 function hud(f){
  const r=A.race,c=r.cars[0],p=nodes[c.node],pr=f.cam.project;
  const sx=x0+12,sy=y0+11,ex=x1-12,ey=y1-14,mid=W/2,blue='#123260ed';
  if(c.boost>.18&&c.v>23){
   for(let k=0;k<(A.save.lite?8:20);k++){
    let a=k*2.4,q=mod(T*2.2+k*.371,1)*.45+.65;
    const vx=Math.cos(a)*W*.56,vy=Math.sin(a)*H*.55;
    path([mid+vx*q,H*.4+vy*q,mid+vx*(q+.34),H*.4+vy*(q+.34)],'#fff9c574',1.55);
   }
  }
  if(r.rain){
   fill(0,0,W,H,'#16367033');for(let i=0;i<40;i++){const x=mod(i*89-T*175,W),y=mod(i*68+T*515,H);path([x,y,x-5,y+13],'#ffffff97',1.56);}
  }
  if(c.fog>0){const g1=grad(0,0,W,0,['#303052df','#69739555','#303052df']);fill(0,0,W,H,g1);}
  if(c.slowed)fill(0,0,W,H,'#d224391f');
  const dx=nextGate(r,c)-c.s,dist=Math.max(0,dx);
  // Sign labels fan out in screen space; their stems stay on the physical pickups.
  const target=targetLane(c),guide=r.level===0;
  const tw=clamp(cw*.192,126,206),spacing=Math.min(cw*.292,tw+30);
  const gy=clamp(120+Math.max(0,36-dist)*1.94+y0,102,187+y0);
  const center=clamp(mid-c.x*9,sx+tw*.5+spacing+18,ex-tw*.5-spacing-18);
  for(const tag of f.tags){
   if(tag.y<gy+49||tag.y>H*.73||Math.abs(tag.x-mid)<74)continue;
   const x=clamp(tag.x,sx+36,ex-36);
   fill(x-36,tag.y-17,72,24,'#0a163ecb',11);
   text(DRIVERS[tag.c.driver][1],x,tag.y-4,14,white,'center',62);
  }
  if(f.start.d>11&&f.start.d<51&&f.start.y>70)text('CHUNK  RACE',f.start.x,f.start.y,Math.min(26,f.start.scale*1),white,'center',Math.max(32,f.start.scale*6.6),900,true,navy,2);
  const take=dist<3.2;
  if(A.screen!=='count')for(const e of f.gates){
   const x=center+(e.lane-1)*spacing,on=((A.aim!=null?A.aim:target?.lane)===e.lane);
   const node=nodes[e.id],jp=guide&&node?(node.power?actions[node.power][0]:explain(node)):'';
   const hh=jp?60:47,y=gy-hh*.5;
   const color=on?gold:white;
   if(e.d>2&&e.y<ey+15&&e.y>gy+18){
    const x2=clamp(e.x,6,W-6),y2=e.y;
    path([x,gy+hh*.35,x2,y2-3],navy+'75',4.3);path([x,gy+hh*.35,x2,y2-3],on?gold:'#fffde0c9',2.5);
    dot(x2,y2,Math.min(9,Math.max(3,e.scale*.19)),gold,white,2);
   }
   fill(x-tw*.5,y+3,tw,hh,navy,13,navy,3);
   fill(x-tw*.5,y,tw,hh,color,13,on?'#ff9900':navy,2.4);
   text(e.token,x,gy-(jp?9:0),25,navy,'center',tw-13,900);
   if(jp)text(jp,x,gy+17,15,'#265077','center',tw-18);
   if(on)path([x-11,y+hh+2,x+11,y+hh+2,x,y+hh+14],gold);
   hit('pick'+e.lane,x-tw*.5-3,y-11,tw+6,hh+24);
  }
  if(!c.node&&(!c.gate||r.tick-c.lastInput>210)&&A.screen==='run'){
   const y=gy+63;fill(mid-125,y-16,250,32,panel,16);text('取りたい言葉をタップ！',mid,y,17);
  }
  if(p.power&&!p.edges.length&&r.level>0&&A.screen==='run'){
   const y=sy+103;fill(mid-141,y-22,282,44,panel,19,gold,2);text('「！」で発動して、次の文へ',mid,y,18,gold);
  }
  fill(sx,sy,134,69,blue,18,'#ffffff6f',1.5);
  text(c.place,sx+31,sy+34,48,gold,'center',46,900,true);
  text('/6',sx+60,sy+45,17,white,'left');text('LAP',sx+104,sy+19,13,aqua);text(lapAt(r,c)+'/'+r.laps,sx+105,sy+44,21);
  fill(sx+5,sy+74,123,28,'#0b2148d9',14);text(timeText(r.t),sx+66,sy+88,16);
  icon('pause',ex-24,sy+23,'pause');route(r.track,ex-53,sy+122,82,83,'#ffffffbd',4,r.cars);
  const w=Math.min(cw-340,537),jap=r.level!==2&&p.power?p.ja:'';
  fill(mid-w/2,sy,w,63,panel,17,p.power?gold:'#ffffff88',2.5);
  const main=p.phrase+(p.power?'!':p.id?' ...':'');
  text(main||'どれから始める？',mid,sy+22,p.phrase?26:19,p.power?gold:white,'center',w-24,900);
  let help=jap||(!p.id?'単語を拾って英文を作ろう':p.power?'READY  !':p.phrase==='I can'?'次は「できること」を表す動詞':p.phrase==="I'll"?'次は「すること」を表す動詞':explain(p)||'続きを拾おう');
  if(r.level===2&&!p.power)help=p.id?'PICK THE NEXT WORD':'BUILD A SENTENCE';
  text(help,mid,sy+48,15,aqua,'center',w-19);
  if(c.streak>=2){
   const x=sx+65,y=sy+125;
   text(c.streak+' COMBO',x,y,18,gold,'center',124,900,true,navy,4);
  }
  const river=r.track.river-mod(c.s,r.track.L);
  const riverHint=river<85&&river> -49;
  if(riverHint){
   let msg=r.ice>0?'氷の道！  左で加速':c.water?'水の中！  右に移動':'左は水路  ／  右は陸地';
   text(msg,mid,ey-115,20,white,'center',cw*.41,900,false,navy,4);
  }
  if(A.toast&&A.toast.until>r.t){
   const v=A.toast,yy=ey-(riverHint&&v.sub?177:156);
   const tw=Math.min(cw*.57,Math.max(175,Math.max(v.msg.length,v.sub?.length||0)*16+38));
   g.save();g.globalAlpha=clamp((v.until-r.t)*4,0,1);
   fill(mid-tw/2,yy-20,tw,v.sub?62:41,panel,15,v.color,2);
   text(v.msg,mid,yy+1,21,v.color,'center',tw-19);
   if(v.sub)text(v.sub,mid,yy+25,15,white,'center',tw-20);
   g.restore();
  }
  if(c.activeT>0&&c.active){
   const [name,col]=actions[c.active];
   fill(sx,ey-145,143,35,panel,13,col,2);text(name,sx+71,ey-127,17,col);
  }
  if(c.slip>.48&&!c.activeT)text('追い風',sx+65,ey-126,19,white,'center',128,900,false,navy,4);
  fill(0,H-92,W,92,grad(0,H-92,0,H,['#04173700','#07173888']));
  for(const d of [-1,1]){
   const x=sx+(d===-1?52:162),y=ey-50;
   const active=c.turn*d>.15;
   dot(x,y,46,active?gold:'#142b51b8',active?white:'#ffffffc9',3.3);
   chevron(x,y,d,active?navy:white,17,8);
   hit(d===-1?'left':'right',x-53,y-57,106,114);
  }
  text(Math.round(c.v*3.6)+'',mid-13,ey-60,43,white,'right',130,900,true,navy,5);text('km/h',mid,ey-54,18,white,'left',75,800,true,navy,4);
  const xw=Math.min(118,cw*.125);
  fill(mid-xw,ey-31,xw*2,13,navy,7);fill(mid-xw+2,ey-29,(xw*2-4)*clamp(c.s/r.finish,0,1),9,gold,4);
  flag(mid+xw+2,ey-40,6,3,3);
  const dx1=ex-178,dy=ey-45,fx=ex-56,fy=ey-60;
  dot(dx1,dy,42,c.skid?aqua:'#112e56d6',white+'db',2.5);
  text('DRIFT',dx1,dy,17,c.skid?navy:white,'center',75,900,true);
  if(c.heat>0){
   g.beginPath();g.arc(dx1,dy,43,-Math.PI/2,-Math.PI/2+TAU*c.heat/1.8);g.strokeStyle=c.heat>.45?gold:aqua;g.lineWidth=6;g.stroke();
  }
  hit('drift',dx1-49,dy-56,97,108);
  const ready=!!p.power;
  if(ready){dot(fx,fy,55+Math.sin(T*7)*3,'#fff38477');stars(fx,fy,gold,7);}
  dot(fx,fy+4,51,ready?'#e5771c':'#061734c9');dot(fx,fy,51,ready?gold:'#192c52c9',white,3);
  text('!',fx-2,fy-11,46,ready?navy:soft,'center',60,900,true);
  text(ready?actions[p.power][0]:'発動',fx,fy+22,16,ready?navy:white,'center',86);
  if(ready&&p.rank>1)text('★'.repeat(p.rank),fx,fy-58,17,gold,'center',100,900,false,navy,3);
  hit('fire',fx-56,fy-56,116,116);
  if(c.copy){
   const title=actions[nodes[c.copy.id].power][0];
   btn('copy','Me too!',ex-137,ey-183,135,50,aqua,navy,21);
   text(title,ex-68,ey-200,17,white,'center',122,900,false,navy,4);
   fill(ex-135,ey-137,131*c.copy.t/2.4,4,gold,2);
  }
  if(A.screen==='count'){
   let q=Math.ceil(A.count);
   dot(mid,H*.48,65,'#102447c9',white,3);
   text(q>0?q:'GO!',mid,H*.48,75,gold,'center',112,900,true);
  }
 }
 return function paint(state,frame){
  A=state;W=A.w;H=A.h;T=A.time;areas=[];scale=A.scale;
  const {left,right,top,bottom}=A.safe;x0=left+10;x1=W-right-10;y0=top+4;y1=H-bottom-4;cw=x1-x0;
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';g.lineCap='round';
  switch(A.screen){
   case 'menu':menu();break;
   case 'course':course();break;
   case 'help':help();break;
   case 'settings':settings();break;
   case 'book':book();break;
   case 'result':result();break;
   case 'pause':paused();break;
   case 'count':case 'run':hud(frame);break;
   case 'load':case 'error':
    fill(0,0,W,H,navy);logo(W/2-170,118,1);
    text(A.error||'準備中…',W/2,H*.63,19,white,'center',W-80);
    if(A.error){btn('retry','再読み込み',W/2-107,390,214,55,gold);if(A.exit)icon('exit',x0+35,y0+35,'back');}
    else{fill(W/2-145,385,290,10,'#2f466d',6);fill(W/2-145,385,A.loaded*290/6,10,aqua,6);}
  }
  return areas;
 };
}

