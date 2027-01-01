import {cast,clamp} from './match.js';
import {titleLine,txt,halo,poly,star,grad,disk,line,pill,action,face,panel,orb,black,gold,cyan,red,arrow,logo,backdrop,motif} from './art.js';
export function icon(g,x,y,k){
 disk(g,x,y,17,'#040c27d9','#a4cbff99',1.3);
 if(k==='pause'){for(const u of [-5,1]){g.fillStyle='white';g.fillRect(x+u,y-6,4,12)}}
 else if(k==='back'){arrow(g,x-1,y,-1,'#fff')}
 else if(k==='on'||k==='off'){
  poly(g,[x-10,y-4,x-6,y-4,x,y-9,x,y+9,x-6,y+4,x-10,y+4],'#fff');
  if(k==='on'){
   for(const r of [5,9]){g.beginPath();g.arc(x,y,r,-.8,.8);g.lineWidth=1.8;g.strokeStyle='white';g.stroke()}
  }else for(const a of [-1,1])line(g,x+3,y+a*4,x+10,y-a*4,'white',2)
 }else txt(g,k,x,y-1,21,'#fff','center',30,0,true);
}
export function menu(S){
 const {g,bg,h,t,images,spot,v,audio,local}=S,i=S.select[S.slot],c=cast[i],y0=h-304;
 backdrop(bg,h,t,c,false);
 const mid=(y0+133)/2-7,zoom=clamp((y0-61)/424,.77,1.28);
 if(!v?.show(i,t,mid,zoom)){
  face(bg,images[i],210-152*zoom,mid-138*zoom,304*zoom,315*zoom);
 }
 for(let j=0;j<13;j++){
  const x=210+Math.sin(j*41)*(147+j%4*18),y=(t*62+j*351)%(y0+10);
  motif(g,i,x,y,3.5+j%5,t);
 }
 logo(g,87+2*Math.sin(t*2.5),t,.91);
 if(!local){icon(g,25,27,'back');spot('exit',0,0,50,54)}
 icon(g,394,27,audio.on?'on':'off');spot('sound',368,0,52,55);
 icon(g,local?25:394,local?27:75,'?');spot('rules',local?0:368,local?0:53,52,48);
 for(let side of [-1,1]){
  const x=210+side*179;
  disk(g,x,mid+6,20,'#050d2e88','#ffffff70',1);
  arrow(g,x,mid+6,side,'white');spot(side<0?'prev':'next',x-29,mid-32,58,84);
 }
 // The foreground balls frame the fighter without obscuring the eyes.
 orb(g,0,y0-49+6*Math.sin(t*2),50,8,'#565879',.41);
 orb(g,406,y0-68+4*Math.cos(t*3),34,3,'#ff204a',-.34);
 orb(g,363,y0-31+2*Math.sin(t*4),23,1,'#ffba00',.36);
 g.fillStyle=grad(g,y0-70,74,'#04091f00','#0a0a2ae8','#080c29');g.fillRect(0,y0-70,420,75);
 g.fillStyle=grad(g,y0,h-y0,'#080c29','#101333','#060821');g.fillRect(0,y0,420,h-y0);
 g.save();g.translate(210,y0-40);g.rotate(-.055);
 pill(g,-162,-12,326,31,c.shade,black,3);
 for(let a of [-1,1])for(let j=0;j<3;j++)pill(g,a*(161+j*7)-6,-10,14,26,c.color,null,0,10);
 txt(g,c.name,0,-1,39,'#fff','center',182,8);g.restore();
 txt(g,c.skill,210,y0+3,21,c.color,'center',380,4);
 txt(g,c.desc,210,y0+30,13,'#eef6ff','center',390);
 const py=y0+55;
 for(let j=0;j<4;j++){
  const x=12+j*99,chosen=i===j,cc=cast[j],y=py+(chosen?-4:2);
  if(chosen)halo(g,x+49,y+38,82,cc.color,.55);
  panel(g,x,y,99,78,grad(g,y,75,cc.color,cc.shade),chosen?'white':'#46587e');
  g.save();pill(g,x,y,99,78,null);g.clip();
  face(g,images[j],x+5,y+1,90,89);
  g.fillStyle=grad(g,y+44,34,'#04113100','#040824');g.fillRect(x,y+43,99,35);g.restore();
  if(chosen)pill(g,x,y,99,78,null,gold,3,13);
  txt(g,cc.name,x+45,y+66,14,'#fff','center',90,3);
  for(let side=0;side<2;side++)if(S.select[side]===j){
   const l=side?red:cyan;
   pill(g,x+1,y-7,39,19,l,black,1.4,5);
   txt(g,side?S.mode===2?'2P':'CPU':'1P',x+21,y+2,11,black,'center',32,0,true)
  }
  spot('pick'+j,x+1,y-3,97,88)
 }
 const m=y0+153;
 for(let side=0;side<2;side++){
  const a=side?218:14,col=side?red:cyan,sel=S.slot===side;
  panel(g,a,m,188,38,sel?col:'#17254e',sel?'#fff':'#3c537b');
  txt(g,(side?S.mode===2?'2P':'CPU':'1P')+'   '+cast[S.select[side]].name,a+88,m+18,15,sel?black:'#fff','center',140);
  txt(g,'▼',a+162,m+20,11,sel?black:'#99c9ee');spot('slot'+side,a,m-6,188,49)
 }
 txt(g,'VS',210,m+20,22,gold,'center',52,5,true);
 action(g,'対戦スタート',h-67,t,376);spot('start',16,h-99,388,66);
 txt(g,'◀   '+['CPU戦  ・  ふつう','CPU戦  ・  強い','ふたり対戦  ・  交代で操作'][S.mode]+'   ▶',210,h-15,14,'#d3edf9');
 spot('mode',56,h-34,308,34)
}
export function sheet(S){
 const {g,h,t,spot}=S;
 g.fillStyle='#01051ceb';g.fillRect(0,0,420,h);
 const y=h/2-285,how=S.modal==='help';
 txt(g,how?'HOW TO PLAY':'TIME OUT',210,y+30,42,cyan,'center',330,5,true);
 txt(g,how?'交互に１打。相手のHPを０に！':'タイム中',210,y+81,20);
 if(how){
  const notes=[
   ['01   色球をタップ','落としやすい方向に照準。同じ球を再タップで別ルート。'],
   ['02   台をドラッグして狙う','目盛りを横にスライド。両端の矢印は１回 0.05°。'],
   ['03   ショットを押す','タップで標準。押したまま上下に動かすと強さが変わる。'],
   ['必殺技','ゲージ満タンで使える。技をタップしてから打とう。'],
   ['ダメージ  10 × 倍率','反射１回で1.5倍、２回以上で２倍。別の的球経由で２倍。'],
   ['２球以上で全得点２倍','手球を落とすと自分に10ダメージ。最終回は残りHPで勝負。']
  ];
  notes.forEach(([a,b],i)=>{
   txt(g,a,28,y+130+i*61,17,i<3?cyan:gold,'left');
   txt(g,b,28,y+154+i*61,13,'#fff','left',364);
  });
  action(g,'もどる',y+539,t);spot('close',15,y+495,390,80)
 }else{
  for(const [j,[label,key]]of [['つづける','close'],['遊び方','rules'],[S.audio.on?'サウンド   ON':'サウンド   OFF','sound'],['キャラ選択に戻る','menu'],...(!S.local?[['街に戻る','exit']]:[])].entries()){
   const cy=y+158+j*79;
   panel(g,46,cy-26,328,54,j?'#152957':gold,j?cyan:'#fff');
   txt(g,label,210,cy,20,j?'white':black);
   spot(key,40,cy-33,340,64);
  }
 }
}
export function result(S){
 const {v,g,bg,h,t,images,spot,winner,select}=S;
 const i=select[Math.max(0,winner)],c=cast[i];
 backdrop(bg,h,t,c,false);
 if(!v?.show(i,t,h*.385,1.03,0,0,true))face(bg,images[i],75,h*.385-124,270,280);
 for(let j=0;j<45;j++){
  const x=(j*117.5+t*61)%440-10,y=(j*271+t*125)%h;
  if(Math.abs(x-210)>110||Math.abs(y-h*.38)>110)motif(g,i,x,y,6+Math.sin(j*3)*4,t)
 }
 const won=S.mode===2||winner===0;
 const say=winner<0?'DRAW':won?'VICTORY':'DEFEAT';
 g.save();g.translate(210,h*.14);g.rotate(-.08);titleLine(g,say,0,0,72,334,won?[ '#fffad4','#ffdf15','#ff711f']:['#fff','#4bd1ff','#a483ff']);g.restore();
 txt(g,winner<0?'引き分け':c.name+' の勝利！',210,h*.14+61,24,'white','center',350,6);
 const y=h-263;
 panel(g,24,y,372,132,'#070e32ef',c.color);
 txt(g,'1P    '+cast[select[0]].name,118,y+21,15,cyan);
 txt(g,(S.mode===2?'2P':'CPU')+'    '+cast[select[1]].name,299,y+21,15,red);
 txt(g,'残り HP',210,y+62,13);
 for(let j=0;j<2;j++)txt(g,S.hp[j],118+181*j,y+63,46,'white','center',110,2,true);
 txt(g,'最大ダメージ    '+S.best[0]+'    /    '+S.best[1],210,y+108,15,gold);
 action(g,S.trial?'センターに戻る':'もう一度',h-84,t);spot(S.trial?'exit':'start',15,h-119,390,70);
 if(!S.trial){txt(g,'キャラ選択に戻る',210,h-25,16);spot('menu',20,h-48,380,48)}
}
