import {mount,shuffle,ink,gold,ice,pink,teams} from './arcade/stage.js';
import {field,rival,events} from './arcade/events.js';
import {arena} from './arcade/scenes.js';
import {badge} from './arcade/badges.js';
export default {
 id:'party',title:'パーティー対決',icon:badge('party'),desc:'押す・奪う・崩す！ 全8種目',
 rule:'同じフィールドで対決。好きな競技を選ぶか、おまかせで勝負！ 自分の頭上の白い▼が目印。',
 options:[
 {key:'n',label:'何本勝負',choices:[1,3,5,7,8].map(n=>[n,n+'本']),def:3},
 {key:'event',label:'競技',choices:[['mix','おまかせ'],...Object.entries(events).map(([k,v])=>[k,v[0]])],def:'mix'}],
 start:host=>mount(host,party)
};
function party(e){
 const {opt:o,two,host,sound,box,label,wrap}=e;
 const pool=shuffle(Object.keys(events)),n=o.trial?2:o.n||3,fixed=o.only||o.event;
 let index=0,id,w,bot,ready,seen,phase,time,elapsed,offset,scale;
 const layout=h=>{scale=Math.min(1.045,(h-101)/320);offset=(h-320*scale)*.5+7;};
 function init(){
   id=Object.prototype.hasOwnProperty.call(events,fixed)?fixed:pool[index%8];
   bot=rival(e.level);ready=[false,!two];seen=null;phase='wait';elapsed=0;
   w=field(id,index%2,(name,x,y)=>{
     sound(name);for(let s=0;s<=(two?1:0);s++){
       const f=s&&id!=='tower'&&id!=='cannon';
       e.burst(s,180+scale*(f?160-x:x-160),offset+scale*(f?320-y:y),gold,name==='boom'?22:6);
     }
   });
 }
 init();
 function input(s,k,x,y){
   if(phase==='wait'&&k==='down'){
     ready[s]=true;sound('pick');
     if(ready.every(Boolean)){phase='count';time=1.8;sound('count');}
     return;
   }
   if(phase!=='live')return;
   const f=s&&id!=='tower'&&id!=='cannon';
   w.input(s,k,160+(x-180)/scale*(f?-1:1),f?320-(y-offset)/scale:(y-offset)/scale);
 }
 function tick(dt){
   if(phase==='wait')return;
   if(phase==='count'){
     const c=Math.ceil(time/.6);time-=dt;
     if(time<=0){phase='live';sound('go');time=.42;}
     else if(c!==Math.ceil(time/.6))sound('count');
     return;
   }
   if(phase==='done'){
     if((time-=dt)<=0){if(++index===n)e.end('全'+n+'戦');else init();}
     return;
   }
   time-=dt;
   if(!two)for(const cmd of bot(dt,seen))w.input(1,...cmd);
   elapsed+=dt;
   while(elapsed>=1/120){w.update(1/120);elapsed-=1/120;}
   if(w.a.end!==null){phase='done';time=1.85;if(w.a.end!==-1)e.scores[w.a.end]++;}
 }
 function draw(s,h){
   const a=w.a,[title,guide,action]=events[id],byTurn=id==='tower'||id==='cannon';
   layout(h);
   e.sky(h,'#172043','#29225b','#0b112f',e.t);
   e.hud(s,'ROUND '+(index+1)+' / '+n,'勝利数');
   const ring=id==='ice'||id==='sumo';
   const fmt=i=>ring?(a.end===null?host.players[i].name:a.end<0?'引分':a.end===i?'勝ち':'負け'):id==='treasure'?a.score[i].toFixed(1)+'秒':id==='paint'?Math.round(a.score[i]/4)+'%':a.score[i];
   const ly=offset-30;
   if(ly>67){label(title,180,ly-7,23);label(byTurn?host.players[a.turn].name+'の番':Math.ceil(a.left)+' 秒',180,ly+14,14,gold);}
   e.at(180-160*scale,offset,scale,()=>arena(e,a,s));
   if(!s)seen=w.view();
   const y=offset+320*scale+(h-offset-320*scale)*.48;
   label(fmt(s),50,y,19,teams[s],78);label(fmt(1-s),310,y,19,teams[1-s],78);
   label(byTurn?(a.turn===s?action:'相手の番')+' '+Math.ceil(a.limit):action+'  '+Math.ceil(a.left)+'秒',180,y,14,gold,192);
   if(phase==='wait'){
     const m=h*.5;box(9,m-94,342,188,'#101832f7',20,teams[s],2);
     label(title,180,m-62,25,gold,308);wrap(guide,180,m-11,16,'#fff',300,3);
     e.key([34,m+30,292,50],ready[s]?'相手の準備待ち':'準備 OK！',ready[s]?ice:gold,18);
   }else if(phase==='count')e.toast(Math.ceil(time/.6),action);
   else if(phase==='done')e.toast(a.end<0?'引き分け':host.players[a.end].name+' の勝ち！',ring?title+(a.left<=0?'　判定':'　場外！'):title+'    '+fmt(s)+'  −  '+fmt(1-s));
   else if(time>0)label('GO!',180,h/2,44,gold);
 }
 return {tick,draw,input};
}
