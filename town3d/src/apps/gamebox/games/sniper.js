import {mount, clamp, inside, rnd, ink, gold, ice, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {questions, learn} from './arcade/questions.js';
import {eyes} from './arcade/scenes.js';

export default {
  id: 'sniper', en: 1, title: '穴埋めスナイパー', icon: badge('sniper'), desc: '4つの射撃場で動く的を狙え！',
  rule: '指を滑らせて照準、長押しでズーム、離して発射！ 木箱も壊せる。少し先を狙って連続命中！',
  options: [
    { key: 'lv', label: '文のむずかしさ', choices: [[1, 'やさしい'], [2, 'ふつう'], [3, 'むずかしい']], def: 1 },
    { key: 'to', label: '何本先取', choices: [[3, '3本'], [5, '5本'], [7, '7本']], def: 5 },
    { key: 'sp', label: '的の速さ', choices: [[0.7, 'ゆっくり'], [1, 'ふつう'], [1.4, 'はやい']], def: 1 },
  ],
  start(host){return mount(host,game);}
};

const sets=[
 ['夕暮れの西部','#502977','#ff9966','#bc5932','#6b3341','★'],
 ['海賊の港','#064991','#61ffff','#258ec5','#133a68','☠'],
 ['月面基地','#161040','#753bdd','#4e458f','#242452','✦'],
 ['夜の遊園地','#27205f','#ff5097','#985498','#4f306b','♥']
];
function game(e){
 const {opt:o,two,cpu,host,box,grad,oval,dot,line,at,label,wrap,sound,g,poly}=e;
 const deck=questions(o.lv||1),goal=o.trial?2:o.to||5;
 let scene=-1,q,k,items,age,wait,answer=0,win=0;
 const seats=[0,1].map(()=>({streak:0}));
 function wave(){
   q=deck.next();k=Math.floor(Math.random()*q.chunks.length);items=deck.choices(q,k,4,'en');
   age=0;scene=(scene+1)%4;wait=cpu(6,4.7,3.45)*rnd(.8,1.42);
   for(const p of seats)Object.assign(p,{aim:null,cool:0,focus:0,shot:null,clock:0,crates:[1,1,1,1]});
 }
 wave();
 const top=h=>clamp(h*.24,101,178);
 // Four moving targets at different depths, with nearer breakable cover.
 function geometry(t,h,i){
   const d=top(h),v=h-d-26,cy=d+v*.5;
   const z=5.5+i*.8+.64*Math.cos(t+i),f=360/z;
   const x=180+f*(i%2?1:-1)*1.68*Math.sin(t*(o.sp||1)*(.87+i*.09)+i*2);
   const y=d+v*(i+.5)/4;
   return {x,y,z,f,r:Math.min(22,v/28),cx:180+(i%2?1:-1)*(56+scene*7),cy,w:clamp(2.46*f,125,164)};
 }
 function shoot(s,x,y){
   const p=seats[s];if(answer||p.cool||p.shot)return;
   p.shot={x,y,ttl:.125};sound('throw');p.cool=.31;p.focus=0;
 }
 function impact(s,b){
   const p=seats[s],h=e.h;
   for(let i=0;i<items.length;i++){
     const {x,y,w,cx}=geometry(p.clock,h,i);
     if(Math.abs(b.y-y)>(h-top(h)-26)*.117)continue;
     if(p.crates[i]&&Math.abs(b.x-cx)<34){
       p.crates[i]=0;p.cool=.03;sound('pop');e.burst(s,cx,y,'#ffa24b',30,'BREAK');return;
     }
     if(Math.abs(x-b.x)>w/2)continue;
     if(items[i]===q.chunks[k]){
       p.streak++;seats[1-s].streak=0;
       win=s;e.scores[s]+=p.streak%3?1:2;answer=1.34;sound('boom');
       e.burst(s,x,y,gold,34,p.streak%3?'HIT !':'DOUBLE !');
       learn(host,q,'穴埋めスナイパー');e.say(q.en,1);
     }else{p.cool=.82;p.streak=0;if(!s||two)sound('ng');e.burst(s,x,y,pink,8,'MISS');}
     return;
   }
   p.streak=0;e.burst(s,b.x,b.y,ice,5);
 }
 function input(s,t,x,y){
   const p=seats[s];if(answer)return;
   if(t==='cancel'){p.aim=null;p.focus=0;return;}
   if(t==='down'&&y>=top(e.h)-5&&!p.cool)p.aim={x,y,px:x,py:y};
   if(!p.aim)return;
   const a=p.aim;
   a.x=clamp(a.x+(x-a.px)/(1+p.focus),0,360);a.y=clamp(a.y+(y-a.py)/(1+p.focus),top(e.h),e.h-20);a.px=x;a.py=y;
   if(t==='up'){shoot(s,a.x,a.y);p.aim=null;}
 }
 function tick(dt){
   if(answer){
     if((answer-=dt)<=0){answer=0;if(e.scores[win]>=goal)e.end(q.en);else wave();}
     return;
   }
   age+=dt;
   for(const [s,p] of seats.entries()){
     p.cool=Math.max(0,p.cool-dt);p.clock+=dt;
     if(p.aim)p.focus=clamp(p.focus+dt*2,0,1);
     if(p.shot&&(p.shot.ttl-=dt)<=0){const b=p.shot;p.shot=null;impact(s,b);if(answer)return;}
   }
   if(!two&&(wait-=dt)<=0){
     const i=Math.random()<cpu(.25,.15,.08)?Math.floor(Math.random()*4):items.indexOf(q.chunks[k]);
     const r=geometry(seats[1].clock,e.h,i);shoot(1,r.x+rnd(-55,55),r.y);wait=rnd(1.25,2.6);
   }
 }
 function draw(s,h){
   const p=seats[s],d=top(h),v=h-d-26,cy=d+v/2,[name,a,b,c,f,mark]=sets[scene],aim=p.aim;
   box(0,0,360,h,ink);e.hud(s,name,p.streak+' 連続  /  '+goal+'点先取');
   wrap(q.ja,180,44+(d-44)*.24,Math.min(17,(d-44)*.22),'#fff',334);
   wrap(q.chunks.map((c,i)=>i===k?'【 ? 】':c.en).join(' '),180,44+(d-44)*.72,Math.min(19,(d-44)*.24),gold,334);
   g.save();g.beginPath();g.rect(0,d,360,v);g.clip();
   if(aim){g.translate(aim.x,aim.y);g.scale(1+p.focus*.44,1+p.focus*.44);g.translate(-aim.x,-aim.y);}
   box(0,d,360,v,grad(d,v,a,b,c,f));dot(263,d+65,45,'#fff6be');
   for(let i=0;i<15;i++){
     const x=i*26-14,y=cy-28-(i*17%63);
     if(scene===0)poly(f,x-50,cy,x,y,x+38,cy);
     if(scene===1){line(f,4,x,cy,x,y);poly('#ffffdec9',x+2,y,x+2,cy-12,x+26,cy-14);}
     if(scene===2){e.star(x,y-15,3,'white');box(x,y,19,cy-y,f);box(x,y+8,14,4,ice);}
     if(scene===3){line(f,3,x,cy,x,y);dot(x,y,13,null,ice,2);dot(x,y,5,gold);}
   }
   for(let i=-6;i<7;i++)line('#ffffff45',2,180,cy,180+92*i,h);
   for(let i=3;i>=0;i--){
     const {x,y,z,w,cx,r}=geometry(p.clock,h,i),color=[ice,gold,mint,pink][i];
     const z2=360/(z+1),back=180+(x-180)*z2*z/360,by=cy+(y-cy)*z2*z/360;
     const hh=Math.min(47,v*.21);
     line(f,6,0,y+hh/2,360,y+hh/2);line('#fff7',1,0,y+hh/2-3,360,y+hh/2-3);
     poly(f,x-w/2,y-hh/2,back-w*.46,by-hh*.46,back+w*.46,by-hh*.46,x+w/2,y-hh/2);
     poly(c,x-w/2,y+hh/2,back-w*.46,by+hh*.46,back+w*.46,by+hh*.46,x+w/2,y+hh/2);
     if(v>324){dot(x,y-hh*.5,r,color,ink,2);label(mark,x,y-hh*.5-r*.43,14,ink);}
     box(x-w/2,y-hh/2,w,hh,'#111937',8,color,2);
     wrap(items[i].en,x,y,Math.min(17,hh*.52),'#fff',w-7,hh>39?2:1);
     if(p.crates[i]){
       const z=hh*.55;box(cx-32,y-z,64,z*2,'#b56438',3,'#532934',2);
       for(const m of [-1,1])line('#ffd581',4,cx-27,y-z*.78*m,cx+27,y+z*.78*m);
       if(scene===2)box(cx-12,y-6,24,12,ice,4);
     }
   }
   g.restore();
   if(aim){
     const {x,y}=aim;
     if(p.focus>.36){
       g.save();g.beginPath();g.rect(0,d,360,v);g.arc(x,y,92,0,2*Math.PI,true);g.fillStyle='#04091caa';g.fill('evenodd');g.restore();
       dot(x,y,92,null,'#fff9',3);
     }
     dot(x,y,25,null,mint,2);dot(x,y,3,pink);
     for(const m of [-1,1]){line('white',2,x+9*m,y,x+34*m,y);line('white',2,x,y+m*9,x,y+m*34);}
   }
   if(p.shot){const b=p.shot;line(gold,4,180,h,b.x+(180-b.x)*b.ttl*8,b.y+(h-b.y)*b.ttl*8);}
   box(0,h-26,360,26,ink);label(p.cool?'RELOAD':aim?'離すと発射':'長押しでズーム   /   箱を撃って破壊',180,h-13,14,ice);
   if(answer)e.toast(win===s?'命中！':'相手が命中',q.en,teams[win]);
 }
 return {draw,tick,input,title:'穴埋めスナイパー',guide:'指で照準を動かして離すと発射。箱を壊すか、隙間を狙おう。3連続命中で2点！'};
}
