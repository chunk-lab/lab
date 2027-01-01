import {cast,clamp} from './match.js';
import {titleLine,txt,halo,poly,star,grad,disk,line,pill,action,face,panel,orb,black,gold,cyan,red,arrow,trophy,crown,logo,backdrop,motif} from './art.js';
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
const side=(S,k)=>k?(S.mode===2?'2P':'CPU'):'1P';
export function menu(S){
 const {g,bg,h,t,images,spot,v,audio,local}=S,i=S.select[S.slot],c=cast[i],y0=h-383;
 backdrop(bg,h,t,c,false);
 const mid=(y0+92)/2,zoom=clamp((y0-54)/399,.645,1.24);
 if(!v?.show(i,t,mid,zoom))face(bg,images[i],210-143*zoom,mid-123*zoom,286*zoom,284*zoom);
 for(let j=0;j<12;j++){
  const x=210+Math.sin(j*41)*(147+j%4*18),y=(t*62+j*351)%(y0+10);
  if(Math.abs(x-210)>95)motif(g,i,x,y,4+j%5,t);
 }
 logo(g,65+2*Math.sin(t*2.5),t,.95);
 if(!local){icon(g,25,26,'back');spot('exit',0,0,50,51)}
 icon(g,394,26,audio.on?'on':'off');spot('sound',368,0,52,51);
 icon(g,local?25:394,local?26:103,'?');spot('rules',local?0:370,local?0:81,50,47);
 for(const s of [-1,1]){
  const x=210+s*178;
  disk(g,x,mid-7,20,'#060b2d99','#ffffff70',1.2);
  arrow(g,x,mid-7,s,'white');spot(s<0?'prev':'next',x-29,mid-46,58,76);
 }
 orb(g,14,y0-21+3*Math.sin(t*2),36,3,'#fe2871',.51);
 orb(g,46,y0+6,26,2,'#2459ff',-.39);
 trophy(g,378,y0-17+3*Math.cos(t*3),40,t);
 g.fillStyle=grad(g,y0-39,48,'#04091f00','#080c29');g.fillRect(0,y0-39,420,49);
 g.fillStyle=grad(g,y0+9,h-y0,'#080c29','#101333','#060821');g.fillRect(0,y0+9,420,h-y0);
 g.save();g.translate(210,y0-12);g.rotate(-.052);
 pill(g,-150,-16,300,33,grad(g,-17,34,c.shade,black),c.color,1.8);
 for(const a of [-1,1])for(let j=0;j<2;j++)pill(g,a*(154+j*8)-6,-11,12,23,c.color,null,0,8);
 txt(g,c.name,0,-3,32,'#fff','center',232,7);g.restore();
 txt(g,c.skill,210,y0+23,20,c.color,'center',357,4);
 txt(g,c.desc,210,y0+46,13,'#eef6ff','center',388);
 const py=y0+67;
 for(let j=0;j<18;j++){
  const x=11+j%6*66.55,y=py+Math.floor(j/6)*53,chosen=i===j,cc=cast[j];
  const slot=S.select.indexOf(j),accent=slot>0?red:slot===0?cyan:'#3c5482';
  if(chosen)halo(g,x+31,y+24,55,cc.color,.63);
  g.save();
  g.beginPath();g.roundRect(x,y,62,48,7);
  g.fillStyle=cc?grad(g,y,50,cc.color,cc.shade):'#172c4e';g.fill();
  g.strokeStyle=chosen?gold:accent;g.lineWidth=chosen?3.1:slot>=0?2.8:1;g.stroke();g.clip();
  if(cc){
   face(g,images[j],x+4,y-(j===0||j===1||j===3||j===7?8:4),54,54);
   if(!chosen&&slot===-1){g.fillStyle='#0b083520';g.fillRect(x,y,62,48)}
   if(slot>=0){
    pill(g,x-5,y-1,34,15,accent,black,1,4);
    txt(g,side(S,slot),x+13,y+7,10,'#060921','center',29,0,true);
   }
  }else{
   txt(g,'?',x+30,y+17,29,gold,'center',35,3,true);txt(g,'おまかせ',x+31,y+39,10);
  }
  g.restore();
  spot(cc?'pick'+j:'random',x-2,y-2,66,52);
 }
 const m=h-151;
 for(let k=0;k<2;k++){
  const a=k?218:13,col=k?red:cyan,sel=S.slot===k;
  panel(g,a,m,189,43,sel?col:'#15244c',sel?'#fff':'#526997');
  txt(g,side(S,k)+'  '+cast[S.select[k]].name,a+86,m+21,15,sel?black:'#fff','center',144);
  txt(g,'▼',a+166,m+21,11,sel?black:'#aae3ff');spot('slot'+k,a,m-5,189,51)
 }
 txt(g,'VS',210,m+20,22,gold,'center',52,5,true);
 action(g,'対戦スタート',h-70,t,376);spot('start',16,h-101,388,63);
 txt(g,'◀     '+['CPU戦  ・  ふつう','CPU戦  ・  強い','ふたり対戦  ・  交代で操作'][S.mode]+'     ▶',210,h-17,15,'#d3edf9');
 spot('mode',30,h-37,360,37);
}
export function sheet(S){
 const {g,h,t,spot}=S;
 g.fillStyle='#01051cf6';g.fillRect(0,0,420,h);
 const y=h/2-311,how=S.modal==='help';
 if(how){
  trophy(g,72,y+36,31,t);titleLine(g,'CROWN BALL',241,y+33,34,232,['#fff','#ffe35e','#ff9927']);
  txt(g,'自分の色の穴に王冠が入れば勝ち！',210,y+91,20,gold);
  const notes=[
   ['①  色球を落として穴を取る','先手の初打は決着なし。後手の初打は円内で手球を動かせる。'],
   ['②  勝つのは王冠が落ちた穴の持ち主','相手の穴も奪える。色球 → 王冠の順なら一発逆転！'],
   ['③  白い穴はまだ誰のものでもない','白い穴に王冠が入ると中央に復帰。基本は１打ずつ交代。'],
   ['狙い方','色球か王冠をタップ。続けて穴をタップで狙いを指定。'],
   ['微調整と強さ','台をドラッグ、目盛りで微調整。ショットを上に引くと強く。'],
   ['必殺技は自分の２打目から１試合に１回','必殺技を押してからショット！ 打つ前なら再タップで解除。']
  ];
  notes.forEach(([a,b],i)=>{
   txt(g,a,22,y+139+i*69,17,i<3?cyan:gold,'left');
   txt(g,b,22,y+165+i*69,13,'#fff','left',376);
  });
  action(g,'もどる',y+585,t);spot('close',15,y+550,390,72);
 }else{
  txt(g,'TIME OUT',210,y+46,42,cyan,'center',330,5,true);
  txt(g,'王冠を自分の穴へ！',210,y+98,18);
  for(const [j,[label,key]]of [['つづける','close'],['遊び方','rules'],[S.audio.on?'サウンド   ON':'サウンド   OFF','sound'],['キャラ選択に戻る','menu'],...(!S.local?[['街に戻る','exit']]:[])].entries()){
   const cy=y+176+j*85;
   panel(g,46,cy-26,328,54,j?'#152957':gold,j?cyan:'#fff');
   txt(g,label,210,cy,20,j?'white':black);
   spot(key,40,cy-33,340,64);
  }
 }
}
export function result(S){
 const {v,g,bg,h,t,images,spot,winner,select}=S;
 const i=select[Math.max(0,winner)],c=cast[i],won=S.mode===2||winner===0;
 backdrop(bg,h,t,c,false);
 if(!v?.show(i,t,h*.385,1.03,0,0,true))face(bg,images[i],75,h*.385-124,270,280);
 for(let j=0;j<50;j++){
  const x=(j*117.5+t*61)%440-10,y=(j*271+t*125)%h;
  if(Math.abs(x-210)>110||Math.abs(y-h*.38)>110)motif(g,i,x,y,6+Math.sin(j*3)*4,t);
 }
 g.save();g.translate(210,h*.13);g.rotate(-.08);
 titleLine(g,winner<0?'TRIAL END':won?'VICTORY':'DEFEAT',0,0,63,325,won?['#fffad4','#ffdf15','#ff711f']:['#fff','#4bd1ff','#a483ff']);g.restore();
 txt(g,winner<0?'お試し終了':side(S,winner)+'  '+c.name+' の勝利！',210,h*.13+60,23,'white','center',350,6);
 const y=h-260;
 panel(g,20,y,380,132,'#070e32f3',c.color);
 txt(g,S.reason,210,y+23,18,gold,'center',345);
 txt(g,'ポケット',210,y+71,13);txt(g,'奪取回数',210,y+105,13);
 for(let j=0;j<2;j++){
  const x=103+214*j;
  txt(g,side(S,j)+'   '+cast[select[j]].name,x,y+47,13,j?red:cyan,'center',128);
  txt(g,S.owners.filter(o=>o===j).length,x,y+78,30,'white','center',100,2,true);
  txt(g,S.stolen[j]+' 回',x,y+108,15,'white');
 }
 action(g,S.trial?'センターに戻る':'もう一度',h-83,t);spot(S.trial?'exit':'start',15,h-117,390,68);
 if(!S.trial){txt(g,'キャラ選択に戻る',210,h-24,16);spot('menu',20,h-47,380,47)}
}
