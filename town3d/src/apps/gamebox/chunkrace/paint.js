import {DRIVERS,TRACKS,mod,clamp,TAU} from './tracks.js';
import {byId,catalogue} from './lessons.js';
import {nextGate,lapAt,pitLesson,gateQuestion,nextPit,DIRECTIONS,bonus} from './engine.js';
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
  text('走って選んで、英語でピットアウト！',cx,ly+143+15*z,15,white,'center',365,900,false,navy,4);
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
  text(Object.keys(A.save.seen).filter(k=>catalogue.some(n=>n.phrase===k)).length+' / '+catalogue.length,365,H-33,15,aqua,'right');
 }
 function course(){
  header('コースを選ぶ','GRAND PRIX   /   2 LAPS   /   6 KARTS');
  const dy=(H-354)/3;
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
  const b=H-245;
  text('難易度',24,b+16,16,white,'left');const best=A.save.best['pit-'+A.course+'-'+A.level];
  if(best)text('BEST  '+timeText(best),391,b+16,15,gold,'right');
  levels.forEach((l,i)=>btn('level'+i,l,22+128*i,b+40,120,49,i===A.level?aqua:'#234570',i===A.level?navy:white,15));
  text(['ヒントあり。まずは操作に慣れよう','ライバルが積極的に仕掛けてくる','英語のヒントを減らした上級レース'][A.level],cx,b+119,14,white);
  btn('start','スタート',22,H-94,376,68,gold,navy,24);
 }
 function help(){
  header('遊び方','PIT  /  ATTACK  /  BOOST');
  const dy=(H-195)/5;
  const lines=[
   ['聞き取りでスタートダッシュ','英語を聞いて日本語を選ぼう。','正解すると出だしで加速！'],
   ['アクセルを長押し','左の矢印か左側のドラッグでハンドル操作。','カーブでハンドル＋ブレーキ、離すと加速。'],
   ['走って空欄を埋めよう','正しい単語の列を走るとターボやバリア！','水路は右側を走ると減速しないよ。'],
   ['アクセルを２回タップ ＋ フリック','２回目の指を滑らせると８方向に１秒トゲ。','上は突進、下は迎撃。散布で後続をスリップ。'],
   ['毎周ピットで整備と給油','チャンクを並べて、英単語４択に５〜10問正解。','トゲも散布も１回で燃料−１、給油＋１問。']
  ];
  lines.forEach(([title,u,v],i)=>{
   const y=88+dy*i;fill(17,y,386,dy-8,panel,16,'#ffffff33',1.2);
   text('0'+(i+1),36,y+(dy-8)*.24,17,i===3?gold:aqua,'left',35,900,true);
   text(title,76,y+(dy-8)*.24,17,white,'left',316,900);
   text(u,36,y+(dy-8)*.55,14,soft,'left',352);text(v,36,y+(dy-8)*.79,14,soft,'left',352);
  });
  btn('helpDone',A.first?'聞き取りへ':'もどる',21,H-83,378,59,gold);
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
  text('テンキー８方向でトゲ　Space で燃料散布',40,584,14,white,'left');
  text('１〜４で解答　Esc で一時停止',40,610,14,white,'left');
 }
 function quiz(){
  const q=A.race.lesson.start,p=byId[q.options[q.answer]],chosen=A.chosen;
  const y=H*.13;icon('pause',379,38,'pause');
  text('START DASH',26,39,18,aqua,'left',264,900,true);flag(179,29,7,3,5);
  text('英語を聞いて意味を選ぼう',cx,y+16,24,white,'center',371,900);
  text('正解するとスタートで加速！',cx,y+53,15,soft);
  const m=y+119;
  btn('hear','もう一度聞く',103,m-30,214,61,aqua,navy,18);
  for(let i=0;i<3;i++){fill(121+i*6,m-8-i*3,4,16+6*i,navy,2);}
  const top=m+64,dy=Math.min(97,(H-top-184)/3);
  q.options.forEach((id,i)=>{
   const pick=chosen!==null;
   btn('choose:'+i,'',25,top+i*dy,370,dy-10,pick&&q.answer===i?aqua:chosen===i?'#ffb4c0':white);
   const cy=top+i*dy+(dy-10)*.51;
   dot(55,cy,15,navy);text(i+1,55,cy,15);text(byId[id].ja,83,cy,18,navy,'left',295,900);
  });
  if(chosen!==null){
   text(chosen===q.answer?'正解！ ダッシュ成功':chosen===-1?'通常スタート':'正解を確認しよう',cx,H-155,17,chosen===q.answer?gold:soft);
   text(p.phrase+'!',cx,H-121,23,white,'center',382,900);
   btn('go','レース開始',24,H-88,372,62,gold);
  }else{
   text(A.speechFail?'音声を再生できません。通常スタートも選べます。':'音が聞こえない時は、聞き直すか通常スタートへ。',cx,H-125,14,soft,'center',379);
   btn('skip','通常スタートで進む',85,H-90,250,49,'#254676',white,16);
  }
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
   text('トゲはアクセル２回 ＋ ８方向フリック',cx,y+133,15,soft);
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
  [['穴埋め',me.correct+' / '+me.gate],['給油',me.refills+'問'],['命中',me.hits+'回']].forEach(([k,v],i)=>{
   const x=83+127*i;
   if(i)fill(x-63,b+16,1,48,'#ffffff45');
   text(k,x,b+22,14,soft);text(v,x,b+54,22,aqua);
  });
  btn('review','英語をふりかえる',19,b+92,382,49,white,navy,17);
  btn('home','タイトル',19,H-71,126,51,'#254576',white,16);
  btn('again','もう一度',157,H-71,244,51,gold);
 }
 function pit(){
  const r=A.race,c=r.cars[0],p=c.pit,q=pitLesson(r,c),n=byId[q.id],parts=n.parts,stage=p.chunk<parts.length;
  const wrong=p.bad>=0,hint=A.pitHint||p.errors>=2;
  const top=87,b=H*.432,bh=b-top-11;
  icon('pause',380,39,'pause');flag(20,19,7,3,5,gold);
  text('PIT IN',68,32,26,white,'left',119,900,true);
  text(c.place+' 位',323,33,23,gold,'right');
  text('LAP '+(c.stops+1)+' / '+r.laps,21,63,14,aqua,'left');
  text('ピット  '+timeText((r.tick-p.at)/60),326,63,14,soft,'right');
  fill(17,top,386,bh,panel,18,'#5686ac',1.5);
  const a=top+bh*.15;
  text('01   整備',43,a,16,stage?gold:aqua,'left');
  text(stage?p.chunk+' / '+parts.length:'完了',182,a,15,white,'right');
  text('02   給油',227,a,16,stage?soft:gold,'left');
  text(p.filled+' / '+p.total,379,a,15,white,'right');
  bar(42,a+17,140,10,p.chunk/parts.length,stage?gold:aqua);
  for(let i=0;i<p.total;i++)fill(226+i*154/p.total,a+17,154/p.total-3,10,i<p.filled?aqua:i>=5?'#fa8058':'#537598',3);
  const y=top+bh*.47;
  if(stage){
   text(n.ja,cx,y,21,white,'center',348,900);
   text(parts.slice(0,p.chunk).join(' ')+(p.chunk?'   ':'')+'____',cx,top+bh*.75,27,aqua,'center',344,900);
  }else{
   text(p.filled?'英単語の意味を選ぼう':'完成！  '+n.phrase+'!',cx,y,16,p.filled?soft:aqua,'center',348);
   text(byId[q.fuel[p.filled].id].phrase,cx,top+bh*.74,39,white,'center',354,900);
  }
  const start=b+56,bot=H-123;
  text(wrong?'もう一度！':stage?'順番にタップして英文を完成':'あと '+(p.total-p.filled)+' 問で出発！',cx,b+22,20,wrong?'#ff9db4':gold);
  const set=stage?q.chunks:q.fuel[p.filled].options;
  for(const [i,k] of set.entries()){
   const row=stage?i:i>>1,col=stage?0:i%2,rows=stage?set.length:2;
   const h=(bot-start)/rows,w=stage?380:185,x=20+col*195,y=start+row*h;
   const used=stage&&k<p.chunk,bad=k===p.bad,correct=stage?k===p.chunk:k===q.fuel[p.filled].id;
   const on=hint&&correct;
   const bg=used?'#18365b':bad?'#ffa8ba':on?aqua:white,fg=used?aqua:navy;
   const id=(stage?'chunk:':'fuel:')+k;
   btn(id,'',x,y,w,h-12,bg);
   dot(x+24,stage?y+(h-12)/2:y+22,12,used?'#5185a2':navy);
   text(i+1,x+24,stage?y+(h-12)/2:y+22,14);
   text(stage?parts[k]:byId[k].ja,x+w*.5,y+(h-12)*.5+(stage?0:8),stage?23:21,fg,'center',stage?w-95:w-14,900);
   if(used)path([x+w-37,y+h/2-5,x+w-30,y+h/2+2,x+w-19,y+h/2-12],aqua,4);
  }
  text('給油  ５問 ＋ 消費した燃料 '+(p.total-5),23,H-82,15,white,'left',240);
  text(stage?'整備が終わったら給油へ':'全問正解で自動発進',23,H-49,14,soft,'left',230);
  if(!hint&&(A.level<2||p.errors))btn('tip','ヒント',283,H-94,116,54,'#27507d',white,16);
  else if(hint)text('水色をタップ',341,H-65,15,aqua);
 }
 function pedals(r,c){
  fill(0,H-225,W,225,grad(0,H-225,0,H,['#06163100','#06163168','#061631df']));
  const sy=H-150,gy=H-152,gx=337,on=A.pressed.has('gas'),armed=A.armed;
  const busy=c.cool>r.tick,ready=!busy&&c.fuel>0;
  const tone=armed?pink:on?aqua:gold;
  dot(gx,gy+4,62,'#071632a8');dot(gx,gy,62,'#0c1c3fb0',tone,3);
  dot(gx,gy,on?50:53,on?'#1abfb9ec':'#ffd325ee',white,2.3);
  text('アクセル',gx,gy+10,19,navy,'center',89,900);speed(gx-16,gy-14,10,navy);
  for(let j=0;j<8;j++){
   const a=j*TAU/8,k=c.spike===j,b=armed||k?11:5,R=k||armed?72:61;
   g.save();g.translate(gx+Math.sin(a)*R,gy-Math.cos(a)*R);g.rotate(a);
   path([-b,-1,0,-b*1.6,b,-1],k?pink:armed?white:ready?tone:'#8195af');g.restore();
  }
  hit('gas',gx-67,gy-66,134,130);
  btn('brake','ブレーキ',272,H-77,132,56,A.pressed.has('brake')?pink:'#7d284bdf',white,18);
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
  if(!ready||c.spike>=0){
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
 function hud(f){
  const r=A.race,c=r.cars[0],lap=lapAt(r,c),ds=nextGate(r,c)-c.s,dp=nextPit(r,c)-c.s;
  const near=ds<110,notice=A.toast&&A.toast.until>r.t;
  fill(0,0,W,109,grad(0,0,0,109,['#041331d9','#06163700']));
  fill(10,11,213,69,'#081d43e0',19,'#ffffff6e');
  text(c.place,41,47,45,gold,'center',42,900,true);text('位',67,54,16,gold);
  text('LAP   '+lap+' / '+r.laps,97,32,17,white,'left',112,900,true);
  text(timeText(r.t),97,60,18,aqua,'left',111,900);
  fill(230,11,121,69,'#081d43c3',17);route(r.track,290,46,94,47,white,3,r.cars);
  icon('pause',382,37,'pause');
  if(c.v>26||c.boost||c.spike>=0){
   for(let j=0;j<13;j++){
    const a=TAU*j/13,v=mod(j*.618+T*1.6,1);
    const x=Math.cos(a)*W*.5,y=Math.sin(a)*H*.47,s=.79+.51*v;
    path([cx+s*x,H*.5+s*y,cx+(s+.26)*x,H*.5+(s+.26)*y],'#dcffff88',1+v*2);
   }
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
   text('正解で'+bonus[c.gate%5],28,108,13,aqua,'left',240);
   text(Math.ceil(ds)+' m',388,108,13,soft,'right');
   text(n.prompt.replace('_','___'),cx,135,22,white,'center',366,900);
   for(let i=0;i<3;i++){
    const x=75+i*135,on=i===target;
    fill(x-62,sy-21,124,45,on?gold:'#fffffff8',14,on?navy:'#294678',on?3:2);
    text(q.options[i],x,sy+2,21,navy,'center',111,900);
    if(on)path([x-11,sy+21,x,sy+33,x+11,sy+21],gold);
   }
  }else if(dp<114){
   fill(19,94,382,58,panel,18);
   text('PIT IN    '+Math.ceil(dp)+' m',35,123,22,gold,'left',170,900,true);
   text('整備 ＋ 給油 '+(10-c.fuel)+'問',383,123,16,white,'right',177);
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
  const s=c.water?'水路は右へ！':c.spin?'スリップ！':c.shield?'バリア':c.armor?'車体強化':c.grip?'グリップ':c.heat>.2?'ドリフト':c.boost?'ターボ':c.slip>.6?'追い風':'';
  if(s){
   fill(11,H-226,121,31,panel,14);text(s,71,H-210,14,c.water||c.spin?gold:aqua);
  }
  pedals(r,c);
  if(A.screen==='count'){
   const v=Math.ceil(A.count);
   fill(12,H*.288,396,51,panel,19);
   text(c.launched&&r.tick===0?'ダッシュ成功！  アクセルを長押し':'アクセルを長押し',cx,H*.288+26,18,gold);
   text(v>0?v:'GO!',cx,H*.46,92,v>0?white:gold,'center',290,900,true,navy,10);
  }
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
   case 'listen':quiz();break;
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
