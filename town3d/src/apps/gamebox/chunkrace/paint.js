import {DRIVERS,TRACKS,mod,clamp,TAU} from './tracks.js';
import {bands,posNames} from './vocabulary.js';
import {byId,catalogue} from './lessons.js';
import {actions} from './language.js';
import {nextGate,lapAt,pitLesson,gateQuestion,nextPit,corner,spikeTarget} from './engine.js';
const navy='#101f42',dark='#081739',white='#ffffff',aqua='#40edeb',gold='#ffdd35',pink='#ff4671',soft='#b6cee7',panel='#10284df2';
export const levels=['ガイド','チャレンジ','エキスパート'];
export function timeText(sec){return Math.floor(sec/60)+':'+(Math.floor(sec)%60+'').padStart(2,'0')+'.'+(Math.floor(sec*100)%100+'').padStart(2,'0');}
export function painter(g){
 let W,H,T,A,areas,scale;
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
  if(label){
   g.font='800 '+n+'px system-ui,"Hiragino Kaku Gothic ProN",sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
   g.fillText(label,x+w*.5,y+h*.51+(on?3:0),w-14);
  }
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
 const cx=210;
 function bar(x,y,w,h,f,c){
  fill(x,y,w,h,'#06152e',h/2);fill(x+2,y+2,(w-4)*clamp(f,0,1),h-4,c,h/2);
 }
 function shade(){
  fill(0,0,W,H,grad(0,0,0,H,['#081b43e9','#112956e8','#061330fa']));
  for(let i=0;i<7;i++)path([i*26-50,H,i*26+131,H-231,i*26+142,H-231,i*26-39,H],'#3265c21a');
 }
 function header(title,small){
  icon('back',42,43,'back');text(title,82,36,23,white,'left',310,900);
  text(small,83,61,12,aqua,'left',310,900,true);
 }
 function menu(){
  fill(0,0,W,H,grad(0,0,0,H,['#0b1b47d0','#15357061','#15357000','#05173224','#091833f9']));
  if(A.exit)icon('exit',37,38,'back');
  const l=A.exit?75:24;
  speed(l,38,7,aqua);text('チャンクレース',l+31,38,16,white,'left');
  icon('help',325,38,'?');icon('settings',383,38,'settings');
  const ly=H*.126,z=clamp((H-714)/110,0,1);
  logo(71-15*z,ly,.80+.09*z);
  text('英語で飛べ！  曲がって抜け！',cx,ly+143+15*z,15,white,'center',365,900,false,navy,4);
  const bottom=H-184;
  fill(74,bottom-22,272,46,panel,24,'#ffffff8c',1.6);
  chevron(101,bottom+1,-1,gold);chevron(319,bottom+1,1,gold);
  dot(157,bottom,8,DRIVERS[A.driver][2],white,2);
  text(DRIVERS[A.driver][1],221,bottom+2,21,white,'center',106);
  hit('prev',68,bottom-28,109,58);hit('next',243,bottom-28,109,58);
  btn('course','レースへ',24,H-136,372,66,gold,navy,26);
  flag(49,H-114,7,3,5,navy);
  btn('book','',24,H-54,372,40,'#122d59');
  text('学習ノート',51,H-33,16,white,'left');
  text(A.collected+' / '+catalogue.length,365,H-33,15,aqua,'right');
 }
 function course(){
  header('コースを選ぶ','GRAND PRIX   /   2 LAPS   /   6 KARTS');
  const dy=(H-391)/3;
  TRACKS.forEach((t,i)=>{
   const y=91+i*dy,sel=A.course===i,bg=grad(24,y,393,y+dy,[t.sky[0],t.sky[1]]);
   fill(21,y,378,dy-10,sel?white:panel,19,sel?gold:'#ffffff44',sel?3:1);
   fill(29,y+7,108,dy-24,bg,13);
   route(A.tracks[i],83,y+(dy-10)/2,71,Math.min(82,dy-43),white,4);
   text('0'+(i+1)+'   /   '+t.en,153,y+(dy-10)*.23,12,sel?'#215887':aqua,'left',203,900,true);
   text(t.name,153,y+(dy-10)*.50,21,sel?navy:white,'left',225,900);
   text(t.subtitle,153,y+(dy-10)*.76,13,sel?'#375472':soft,'left',225);
   if(sel)dot(379,y+20,7,gold,navy,1.5);
   hit('track'+i,18,y,384,dy-9);
  });
  const b=H-296,v=A.save.vocab,best=A.save.best['rush-'+A.course+'-'+A.level];
  text('運転',23,b+14,16,white,'left');
  if(best)text('BEST  '+timeText(best),393,b+14,15,gold,'right');
  levels.forEach((l,i)=>btn('level'+i,l,22+128*i,b+34,120,45,i===A.level?aqua:'#234570',i===A.level?navy:white,15));
  text('給油の英単語',23,b+109,16,white,'left');
  text(v.mode?'レベル固定':'正答率で調整  ·  今は'+bands[v.grade],393,b+109,14,aqua,'right',245);
  bands.forEach((l,i)=>btn('vocab'+i,l,22+96*i,b+129,88,45,i===v.mode?aqua:'#234570',i===v.mode?navy:white,16));
  btn('start','スタート',22,H-94,376,68,gold,navy,24);
 }
 function help(){
  header('遊び方','RUSH   /   6 KARTS   /   2 LAPS');
  const dy=(H-195)/5;
  const lines=[
   ['５秒のカウント中に聞き取ろう','聞こえた英語の意味をタップ。正解で加速！','ゼロになったら自動スタート。アクセルは長押し。'],
   ['カーブはブレーキで攻める','左の矢印かドラッグでハンドル操作。','合図でブレーキを一瞬押し、アクセルに戻すと加速！'],
   ['空欄に合う単語の列を走ろう','正解で巨大化や飛行！  黄色は今いる列。','前の車の真後ろにつくと引っ張ってもらえるよ。'],
   ['アクセルを押したまま上にスライド','燃料１でトゲ！  相手は減速、自分はターボ。','２度押し＋フリックなら８方向に手動で狙える。'],
   ['全員でピットイン。車間はそのまま','英文を並べて出発時に加速。４択５問で給油。','早押しの勝者は特技をゲット！  １人１つまで。']
  ];
  lines.forEach(([title,u,v],i)=>{
   const y=88+dy*i;fill(17,y,386,dy-8,panel,16,'#ffffff33',1.2);
   text('0'+(i+1),36,y+(dy-8)*.24,17,i===3?gold:aqua,'left',35,900,true);
   text(title,76,y+(dy-8)*.24,17,white,'left',316,900);
   text(u,36,y+(dy-8)*.55,14,soft,'left',352);text(v,36,y+(dy-8)*.79,14,soft,'left',352);
  });
  btn('helpDone',A.first?'レース開始！':'もどる',21,H-83,378,59,gold);
 }
 function settings(){
  header('設定','SOUND  /  GRAPHICS');
  [['voice','走行中の英文読み上げ'],['music','レース BGM'],['sfx','効果音'],['lite',A.soft?'軽量モード  •  解像度を下げる':'軽量モード  •  最大30 fps']].forEach(([k,v],j)=>{
   const y=111+j*82,on=A.save[k];fill(18,y,384,70,panel,17,'#ffffff45');
   text(v,33,y+35,16,white,'left',235);
   btn('opt:'+k,on?'ON':'OFF',290,y+10,98,49,on?aqua:'#3b4d6d',on?navy:white,16);
  });
  text('スタート問題の音声は別に再生されます。',cx,465,14,soft);
  fill(21,505,378,133,panel,18);
  text('キーボード操作',40,526,16,aqua,'left');
  text('↑ アクセル　↓ ブレーキ　← → ハンドル',40,556,14,white,'left');
  text('Ｆでトゲ　テンキーで方向指定　Space で散布',40,584,14,white,'left');
  text('１〜４で解答　Ｅで特技　Esc で停止',40,610,14,white,'left');
 }
 function countdown(){
  const r=A.race,c=r.cars[0],v=Math.max(1,Math.ceil(A.count)),q=r.lesson.start;
  const active=A.chosen!==null,n=byId[q.options[q.answer]];
  icon('pause',382,37,'pause');
  if(!A.listening){
   text(v,cx,H*.38,98,gold,'center',195,900,true,navy,9);
   text('アクセル長押し',cx,H*.38+76,22,white,'center',266,900,false,navy,6);return;
  }
  const y=92,h=clamp((H-491)/4,52,70),offset=24;
  fill(15,14,328,66,'#061939ef',17,'#70efffaa',1.5);
  fill(25,22,56,49,gold,12);
  text(A.buffering?'♪':v,52,48,38,navy,'center',49,900,true);
  text('START DASH',96,33,14,aqua,'left',208,900,true);
  text(active?(c.launched?'ダッシュ成功！':'通常スタート'):A.buffering?'音声を準備中…':A.speechFail?'英語の意味を選ぼう':'聞こえた英語の意味は？',95,57,19,white,'left',232);
  fill(17,y,386,8,'#09183997',4);fill(17,y,386*A.count/5,8,v>1?aqua:pink,4);
  if(A.buffering)return;
  q.options.forEach((id,j)=>{
   const k=byId[id],top=y+offset+(h+10)*j,mark=active&&j===q.answer,bad=active&&!mark&&A.chosen===j;
   const color=mark?aqua:bad?pink:white;
   fill(18,top+4,384,h,'#09204670',15);
   fill(18,top,384,h,color,15,navy,1.8);
   dot(49,top+h*.5,16,navy);text(j+1,49,top+h*.5,17,white);
   text(k.ja,78,top+h*.52,19,navy,'left',310);
   if(!active)hit('choose:'+j,18,top,384,h+4);
  });
  const b=y+offset+3*(h+10)+16;
  if(active||A.speechFail)text(n.phrase,cx,b,20,white,'center',381,900,false,navy,5);
  fill(20,H-252,380,40,panel,17);
  text('０で発進！   アクセルを長押し',cx,H-231,17,gold);
 }
 function book(){
  const list=A.list,pg=A.page,pages=Math.max(1,Math.ceil(list.length/5));
  header(A.review?'レースのふりかえり':'学習ノート',A.review?'RACE REVIEW':list.length+' / '+catalogue.length+'   COLLECTED');
  const dy=(H-194)/5;
  if(!list.length)text('レースで出会った英語がここに集まるよ',cx,H*.46,17);
  list.slice(pg*5,pg*5+5).forEach((it,j)=>{
   const p=byId[it.id],y=88+j*dy,b=dy-8;
   fill(16,y,388,b,panel,16,'#ffffff44');
   const flag=it.ok===false?'もう一度  ':'',extra=p.word||/[.?!]$/.test(p.phrase)?'':'!';
   text(p.phrase+extra,29,y+b*.29,19,white,'left',350,900);
   text(flag+p.ja,30,y+b*.68,14,flag?gold:aqua,'left',A.canSave?198:270);
   btn('listen:'+p.id,'聞く',A.canSave?237:323,y+b*.66-21,68,40,aqua,navy,15);
   if(A.canSave)btn('note:'+p.id,A.saved[p.id]?'保存済':'＋ノート',316,y+b*.66-21,75,40,'#304a71',white,14);
  });
  if(A.noVoice)text('端末の英語音声を確認してください',cx,H-93,13,gold);
  if(pg>0)icon('pg-1',95,H-49,'back');
  text(pg+1+' / '+pages,cx,H-47,19);
  if(pg<pages-1)icon('pg1',325,H-49,'›',31);
 }

 function paused(){
  const y=H*.5-224;
  fill(17,y,386,453,panel,24,'#ffffff47',2);
  flag(164,y+29,8,2,12,aqua);text('PAUSE',cx,y+85,44,white,'center',300,900,true);
  if(A.quit){
   text('レースをやめますか？',cx,y+145,21);
   text('途中の記録はタイムに残りません。',cx,y+184,15,soft);
   btn('resume','レースに戻る',41,y+235,338,68,gold);
   btn('home','やめてタイトルへ',41,y+332,338,62,'#334e74',white,18);
  }else{
   text('アクセルを上に滑らせてトゲ。命中で加速！',cx,y+133,15,soft);
   btn('resume','つづける',41,y+173,338,68,gold);
   btn('settings','設定',41,y+264,338,59,white,navy,18);
   btn('quit','レースをやめる',41,y+348,338,56,'#334e74',white,16);
  }
 }
 function result(){
  const r=A.race,me=r.cars[0],b=H-226,dy=(b-179)/6;
  if(me.place===1)stars(96,104,gold,14);
  flag(23,25,7,2,6);text('FINISH',79,34,21,aqua,'left',180,900,true);
  text(TRACKS[r.course].name,397,35,16,white,'right',206);
  text(me.place,85,109,83,gold,'center',103,900,true);text('位',120,126,24,gold,'left');
  text(timeText(me.finish),393,105,36,white,'right',221,900,true);
  text(A.best?'自己ベスト！':levels[A.level],391,142,16,A.best?gold:soft,'right');
  r.order.forEach((seat,i)=>{
   const c=r.cars[seat],d=DRIVERS[c.driver],y=170+dy*i,cy=y+(dy-6)*.5;
   fill(19,y,382,dy-6,seat===0?gold:panel,13,'#ffffff22');
   const col=seat===0?navy:white;
   text(i+1,46,cy,21,col,'center',32,900,true);
   dot(76,cy,8,d[2],col,1.5);text(d[1]+(seat===0?'   YOU':''),97,cy,17,col,'left',144);
   text(c.finish?timeText(c.finish):'走行中',383,cy,17,col,'right');
  });
  fill(19,b,382,80,'#1e4172',17);
  [['穴埋め',me.correct+' / '+me.gate],['給油',me.refills+' / 10'],['命中',me.hits+'回']].forEach(([k,v],i)=>{
   const x=83+127*i;
   if(i)fill(x-63,b+16,1,48,'#ffffff45');
   text(k,x,b+22,14,soft);text(v,x,b+54,22,aqua);
  });
  btn('review','英語をふりかえる',19,b+92,382,49,white,navy,17);
  btn('home','タイトル',19,H-71,126,51,'#254576',white,16);
  btn('again','もう一度',157,H-71,244,51,gold);
 }
 function pit(){
  const r=A.race,c=r.cars[0],p=c.pit,b=r.pit,q=pitLesson(r,c),stage=b.index<0;
  const n=byId[q.id],ask=q.fuel[b.index],show=!!b.reveal,hint=A.pitHint||p.errors>=2||b.age>570;
  const top=194+hPad(),y=H-316,dy=(y-top)/2;
  function hPad(){return (H-714)*.12;}
  speed(21,36,9,gold);
  text(stage?'PIT STOP':'PIT BATTLE',60,38,26,white,'left',193,900,true);
  text(stage?'整備':(b.index+1)+' / 5',326,38,21,aqua,'right');
  icon('pause',382,37,'pause');
  const left=(b.limit-b.age)/60;
  bar(19,75,321,13,left/(b.limit/60),left>3?aqua:pink);
  text(Math.ceil(left)+' 秒',398,81,15,gold,'right');
  r.order.forEach((seat,j)=>{
   const racer=r.cars[seat],d=DRIVERS[racer.driver],a=racer.pit,x=45+j*66;
   const buzzed=a.at&&(show||b.age>=a.at),win=b.winner===seat;
   fill(x-30,106,60,71,win?'#905311':seat===0?'#154575':'#0a1b3a',14,win?gold:seat===0?aqua:'#37659d',win?3:1.5);
   dot(x,126,12,d[2],white,1.5);text(j+1,x,127,14,white,'center',24,900,true,navy,2);
   text(seat===0?'YOU':d[1],x,152,13,seat===0?aqua:white,'center',52);
   if(a.won)text('★',x+16,116,18,gold,'center',24,900,false,navy,3);
   fill(x-17,165,34,5,buzzed?show&&!stage&&a.answer!==ask.id?pink:aqua:'#415473',3);
  });
  const next=stage?'チャンクを順番にタップ':p.won&&!show?'特技「'+actions[p.won][0]+'」獲得済み':'早押しで「'+actions[b.reward][0]+'」を獲得！';
  fill(18,top,384,y-top,panel,21,'#537cb7',1.5);
  if(!stage)for(let i=0;i<5;i++)fill(125+35*i,y-15,30,6,i<p.filled?gold:'#354c77',3);
  text(next,cx,top+dy*.36,17,gold,'center',353);
  if(stage){
   text(n.ja,cx,top+dy*.97,19,white,'center',357);
   text(show?n.phrase:n.parts.slice(0,p.chunk).join(' ')+(p.chunk?'  ':'')+'___',cx,top+dy*1.58,24,aqua,'center',352,900);
  }else{
   text(byId[ask.id].phrase,cx,top+dy,39,white,'center',352,900);
   const winner=b.winner<0?'':b.winner===0?'あなた':DRIVERS[r.cars[b.winner].driver][1];
   text(show?(winner?winner+' が '+actions[b.reward][0]+' を獲得！':'今回は獲得者なし'):p.at?'解答を受け付けました':(ask.review?'復習  ·  ':'')+bands[byId[ask.id].grade]+'  /  '+posNames[byId[ask.id].pos],cx,top+dy*1.64,16,aqua,'center',350);
  }
  let msg=stage?(show?p.fixed?'整備完了！  発進時に加速':'正しい語順を確認しよう':p.bad>=0?'順番が違うよ':'整備成功でダッシュ！'):show?(p.answer===ask.id?'正解！':'正解は「'+byId[ask.id].ja+'」'):(c.fuel===5?'満タン！  正解で発進時の加速アップ':'正解で燃料 ＋１ ＆ 発進時の加速アップ');
  if(show&&b.index===4)msg+='    ▶  発進！';
  text(msg,cx,y+28,17,show||p.bad>=0?gold:white,'center',374);
  const set=stage?q.chunks:ask.options;
  set.forEach((k,i)=>{
   const x=stage?20:20+195*(i%2),z=y+51+(stage?61*i:91*Math.floor(i/2));
   const used=stage&&k<p.chunk,good=stage?hint&&k===p.chunk:show&&k===ask.id;
   const bad=stage?k===p.bad:p.answer===k&&!good;
   const color=used?'#1c3a61':good?aqua:bad?pink:white;
   const label=stage?n.parts[k]:byId[k].ja;
   if(!stage&&label.length>8){
    if(show||p.at||b.age<12)fill(x,z,185,81,color,15);
    else btn('fuel:'+k,'',x,z,185,81,color);
    const mid=Math.ceil(label.length/2);
    text(label.slice(0,mid),x+92,z+28,18,navy,'center',170);
    text(label.slice(mid),x+92,z+54,18,navy,'center',170);
   }else if(show||used||p.at||!stage&&b.age<12){
    const w=stage?380:185,h=stage?52:81;
    fill(x,z,w,h,color,15);text(label,x+w/2,z+h/2,21,used?soft:navy,'center',w-15);
   }else btn((stage?'chunk:':'fuel:')+k,label,x,z,stage?380:185,stage?52:81,color,navy,stage?21:20);
  });
  text('燃料',24,H-40,15,gold,'left');
  for(let j=0;j<5;j++)fill(66+j*28,H-48,24,15,j<c.fuel?gold:'#405881',4);
  if(stage&&!hint&&!show)btn('tip','ヒント',281,H-68,118,47,'#27507d',white,16);
  else text(show&&b.index===4?'アクセル長押し！':'全車の車間をキープ',398,H-40,14,aqua,'right',180);
 }
 function pedals(r,c){
  fill(0,H-225,W,225,grad(0,H-225,0,H,['#06163100','#06163168','#061631df']));
  const sy=H-150,gy=H-152,gx=337,on=A.pressed.has('gas'),armed=A.armed;
  const busy=c.cool>r.tick,ready=!busy&&c.fuel>0;
  const target=!armed&&ready&&A.screen==='run'?spikeTarget(r,c):-1;
  const tone=armed||target>=0?pink:on?aqua:gold;
  dot(gx,gy+4,62,'#071632a8');dot(gx,gy,62,'#0c1c3fb0',tone,3);
  dot(gx,gy,on?50:53,on?'#1abfb9ec':'#ffd325ee',white,2.3);
  text('アクセル',gx,gy+10,19,navy,'center',89,900);speed(gx-16,gy-14,10,navy);
  for(let j=0;j<8;j++){
   const a=j*TAU/8,k=c.spike===j,b=armed||k?11:5,R=k||armed?72:61;
   g.save();g.translate(gx+Math.sin(a)*R,gy-Math.cos(a)*R);g.rotate(a);
   path([-b,-1,0,-b*1.6,b,-1],k?pink:armed?white:ready?tone:'#8195af');g.restore();
  }
  hit('gas',gx-67,gy-66,134,130);
  if(target>=0||c.aim){
   fill(gx-46,gy-72,92,27,pink,14,white,1.7);
   text(c.aim?'ねらい中':'↑ トゲ',gx,gy-58,16,white,'center',80);
  }
  const side=!c.driftLock&&!c.slowed&&!c.air&&c.v>16?corner(r,c):0;
  const braking=A.pressed.has('brake');
  btn('brake',c.skid?'離して加速！':'ブレーキ',272,H-77,132,56,braking||side?pink:'#812340f0',white,18);
  if(side&&A.screen==='run'){
   fill(269,H-260,139,34,panel,16,pink,2.5);
   text('ブレーキ',side>0?324:350,H-242,16,white);
   for(let i=0;i<2;i++)chevron(337+side*(39+i*11),H-243,side,gold,8,4);
  }
  for(let i=0;i<2;i++){
   const x=11+90*i,id=i?'right':'left',d=i?1:-1,active=A.pressed.has(id)||A.steer*d>.2;
   fill(x,H-113,83,94,active?aqua:'#0a2046cb',24,'#e3f7ffdb',2);
   chevron(x+41,H-66,d,active?navy:white,17,8);
   hit(id,x-3,H-121,89,119);
  }
  const raised=A.pressed.has('spill');
  fill(194,H-95,68,75,raised?gold:'#0c244ee5',19,ready?gold:'#8295aa',2);
  const color=raised?navy:ready?gold:soft;
  path([228,H-86,218,H-71,238,H-71],color);dot(228,H-70,10,color);
  text('散布',228,H-41,16,color);hit('spill',191,H-105,74,97);
  fill(10,sy-40,181,66,'#061836cf',16,'#ffffff49');
  text(Math.round(c.v*3.6),79,sy-17,31,white,'right',65,900,true);
  text('km/h',85,sy-13,13,soft,'left',39,900,true);
  text('燃料 '+c.fuel,179,sy-15,14,gold,'right',51);
  for(let i=0;i<5;i++)fill(21+32*i,sy+6,29,10,i<c.fuel?gold:'#43536d',3);
  if(c.prize){
   const [title,col]=actions[c.prize];
   fill(196,H-189,66,78,col,18,white,2);
   text('★',229,H-166,27,navy);text(title,229,H-133,16,navy,'center',60);
   hit('use',193,H-194,72,85);
  }else if(!ready||c.spike>=0){
   const color=c.spike>=0?pink:!c.fuel?soft:white;
   fill(195,sy-23,68,36,panel,13);
   text(c.spike>=0?(Math.ceil((c.until-r.tick)/6)/10).toFixed(1)+'秒':!c.fuel?'空':(Math.ceil((c.cool-r.tick)/6)/10).toFixed(1)+'秒',229,sy-4,15,color);
  }
 }
 function threats(r,c,f){
  const o=f.cam.project(r.track.point(c.s,c.x,c.air+.77));
  const red=new Set();
  for(const other of r.cars)if(other!==c&&!other.finish&&!other.pit){
   const dx=other.x-c.x,dz=((other.s-c.s+r.track.L*1.5)%r.track.L)-r.track.L/2;
   const d=Math.hypot(dx,dz);
   if(d>(dz<0&&other.v>c.v?12:5.6))continue;
   const j=mod(Math.round(Math.atan2(dx,dz)*4/Math.PI),8);
   if(red.has(j))continue;
   red.add(j);
   const a=j*Math.PI/4;
   g.save();g.translate(o.x+Math.sin(a)*85,o.y-Math.cos(a)*73);g.rotate(a);
   path([-13,5,0,-8,13,5],navy,9);path([-13,5,0,-8,13,5],d<=3.7?pink:gold,5);g.restore();
  }
  if(c.spike>=0){
   const a=c.spike*Math.PI/4;
   g.save();g.translate(o.x,o.y);g.rotate(a);
   g.beginPath();g.arc(0,0,75,-2.08,-1.06);g.strokeStyle='#ff325a';g.lineWidth=8;g.stroke();
   for(let i=-1;i<=1;i++){
    g.save();g.rotate(i*.30);path([-10,-73,0,-101,10,-73],pink);path([-5,-77,0,-94,5,-77],white);g.restore();
   }
   g.restore();
  }
 }
 function rush(r,c,f){
  const fast=c.boost||c.jet||c.burst||c.trail;
  const center=f.cam.project(r.track.point(c.s,c.x,c.air+.6));
  if(fast||c.v>36||c.slowed){
   const col=c.slowed?'#ff446688':c.fire||c.burst?'#ffad428c':c.trail?'#63ffff98':'#ffffffe0';
   for(let j=0;j<24;j++){
    const a=TAU*j/24,v=mod(j*.618+T*(1.6+c.v*.018),1);
    const x=Math.cos(a)*W*.54,y=Math.sin(a)*H*.49,s=.64+.56*v;
    path([cx+s*x,H*.44+s*y,cx+(s+.32)*x-y*.006,H*.44+(s+.32)*y+x*.006,cx+(s+.32)*x+y*.006,H*.44+(s+.32)*y-x*.006],j%3?col:'#a2eaffb3');
   }
  }
  if(c.skid||c.fire||c.jet||c.water){
   const k=c.skid?c.bank*31:0;
   for(let j=0;j<18;j++){
    const v=mod(j*.43+T*3.55,1),side=j%2?1:-1,dx=side*(42+(j%5+3)*v*7)-k;
    const x=center.x+dx,y=center.y+32+v*(45+j%4*12)-22*Math.sin(v*3.14);
    path([x,y,x+side*(3+8*v),y+4+13*v],c.water?'#a5e3ff':c.skid?'#5af7ff':j%4?'#ffd23c':'#fff7a3',4.1-v*3);
   }
  }
  for(const a of r.cars)if(a.wave>0&&Math.abs(c.s-a.s)<25){
   const o=f.cam.project(r.track.point(a.s,a.x,.64));
   if(o.d>0){
    g.save();g.translate(o.x,o.y);g.scale(1,.32);
    g.beginPath();g.arc(0,0,Math.max(1,o.scale*(.68-a.wave)*23),0,TAU);
    g.strokeStyle='#e68bff';g.lineWidth=10;g.stroke();g.restore();
   }
  }
 }
 function hud(f){
  const r=A.race,c=r.cars[0],lap=lapAt(r,c),ds=nextGate(r,c)-c.s,dp=nextPit(r,c)-r.cars[r.order[0]].s;
  if(A.screen==='count'){pedals(r,c);countdown();return;}
  rush(r,c,f);
  const near=ds<110,notice=A.toast&&A.toast.until>r.t;
  fill(0,0,W,109,grad(0,0,0,109,['#041331d9','#06163700']));
  fill(10,11,213,69,'#081d43e0',19,'#ffffff6e');
  text(c.place,41,47,45,gold,'center',42,900,true);text('位',67,54,16,gold);
  text('LAP   '+lap+' / '+r.laps,97,32,17,white,'left',112,900,true);
  text(timeText(r.t),97,60,18,aqua,'left',111,900);
  fill(230,11,121,69,'#081d43c3',17);route(r.track,290,46,94,47,white,3,r.cars);
  icon('pause',382,37,'pause');
  for(const {x,y,d,c:o} of f.tags)if(d>11&&d<35&&x>23&&x<W-23&&y>268&&Math.abs(o.s-c.s)>6){
   const name=DRIVERS[o.driver];fill(x-22,y-21,44,20,navy,8,name[2],1.5);
   text(o.place+'位',x,y-10,12,white);
  }
  threats(r,c,f);
  const sy=clamp(H*.255,189,217);
  if(near){
   const q=gateQuestion(r,c),n=byId[q.id],target=clamp(Math.round(c.x/4.45)+1,0,2);
   for(const e of f.gates)if(e.d>3&&e.y>sy+23&&e.y<H*.73&&e.x>-20&&e.x<440){
    const l=e.lane,active=target===l,col=active?gold:white;
    path([75+l*135,sy+20,e.x,e.y-7],'#04153460',active?5:3);
    path([75+l*135,sy+20,e.x,e.y-7],active?'#ffe145cf':'#ffffff98',active?3:1.5);
    dot(e.x,e.y-5,active?6:4,col,navy,2);
   }
   fill(12,92,396,64,'#0b214af2',17,'#d8f8ff96');
   text('正解で'+actions[q.power][0],28,108,13,aqua,'left',240);
   text(Math.ceil(ds)+' m',388,108,13,soft,'right');
   text(n.prompt.replace('_','___'),cx,135,22,white,'center',366,900);
   for(let i=0;i<3;i++){
    const x=75+i*135,on=i===target;
    if(A.level===0&&ds<43&&q.options[i]===n.choices[0])fill(x-65,sy-24,130,51,aqua,17);
    fill(x-62,sy-21,124,45,on?gold:'#fffffff8',14,on?navy:'#294678',on?3:2);
    text(q.options[i],x,sy+2,21,navy,'center',111,900);
    if(on)path([x-11,sy+21,x,sy+33,x+11,sy+21],gold);
   }
  }else if(dp<114){
   fill(19,94,382,58,panel,18);
   text('PIT IN    '+Math.ceil(dp)+' m',35,123,22,gold,'left',170,900,true);
   text('全員で早押し！',383,123,16,white,'right',177);
  }else if(notice){
   const t=A.toast;
   fill(26,94,368,t.sub?71:48,panel,16);
   text(t.msg,cx,t.sub?117:119,21,t.color,'center',345,900);
   if(t.sub)text(t.sub,cx,147,16,white,'center',337);
  }else if(c.v<2&&A.screen==='run'){
   fill(56,99,308,43,panel,17);text('アクセル長押しで発進',cx,121,18,gold);
  }
  if(near&&notice&&A.toast.sub&&A.toast.msg!=='PIT OUT!'){
   const y=sy+54;fill(111,y-15,198,30,panel,15);text(A.toast.sub,cx,y,15,A.toast.color,'center',182);
  }
  const s=c.water?'水路は右へ！':c.spin?'スリップ！':c.skid?'離して加速！':c.fly?'飛行中':c.giant?'巨大化':c.ghost?'すり抜け':c.fire?'炎ダッシュ':c.jet?'超加速':c.trail?'追い風':c.boost?'ターボ':c.grip?'氷の道':c.shield?'バリア':'';
  if(A.burst&&A.burst.until>r.t){
   const left=A.burst.until-r.t,good=A.burst.text==='HIT!',x=good?116:203,y=H*.41+left*46;
   g.save();g.translate(x,y);g.rotate(good?-.13:.09);g.globalAlpha=Math.min(1,left*5);
   const col=good?gold:'#ff7d9c';
   stars(0,0,col,5);text(A.burst.text,0,2,39+left*9,col,'center',142,900,true,navy,7);
   if(A.burst.spike)text('ターボ！',0,37,21,white,'center',140,900,true,navy,5);
   g.restore();
  }
  if(s){
   fill(11,H-226,121,31,panel,14);text(s,71,H-210,14,c.water||c.spin?gold:aqua);
  }
  pedals(r,c);
 }
 return function(state,frame){
  A=state;W=A.w;H=A.h;T=A.time;areas=[];scale=A.scale;
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,W+1,H+1);g.lineJoin='round';g.lineCap='round';
  if(!['menu','run','count'].includes(A.screen))shade();
  switch(A.screen){
   case 'menu':menu();break;
   case 'run':case 'count':hud(frame);break;
   case 'course':course();break;
   case 'help':help();break;
   case 'settings':settings();break;
   case 'pause':paused();break;
   
   case 'pit':pit();break;
   case 'book':book();break;
   case 'result':result();break;
   default:
    logo(73,H*.22,.8);
    if(A.screen==='error'){
     text(A.error,cx,H*.5,16,white,'center',375);
     btn('retry','再読み込み',59,H*.6,302,61,gold);
     if(A.exit)btn('exit','もどる',59,H*.73,302,51);
    }else{
     text('コースを準備中 …',cx,H*.5,17,soft);bar(51,H*.56,318,15,A.loaded/6,aqua);
    }
  }
  return areas;
 };
}
