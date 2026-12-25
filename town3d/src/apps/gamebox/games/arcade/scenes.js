import {ink, ice, gold, pink, mint} from './stage.js';
import {events} from './events.js';

const colors=[pink,ice,mint,'#b79bff',gold];
export function ship(p,x,y,k,body=ice,tilt=0) {
  const {at,poly,oval,box,star,line}=p;
  at(x,y,k,()=>{
    poly('#ff7950',-9,10,9,10,0,32+Math.sin(p.t*32)*5);
    poly(gold,-6,10,6,10,0,25);
    poly('#142953',0,-21,-21,16,0,10,21,16);
    poly(body,0,-23,-20,12,0,7,20,12);
    oval(0,-3,10,20,'#f8fcff',ink,1.5);
    box(-8,11,16,6,ink,3);box(-5,12,10,3,body,1);
    oval(0,-6,7,9,'#23417a');oval(-2,-9,3,3,ice);
    line('#fff',2,-5,-14,-2,-17);star(0,7,4,body);
  },tilt);
}
export function eyes(p,x,y,k=1,kind=0,c=ink){
  const {at,oval,line,poly}=p;
  at(x,y,k,()=>{
    if(kind===1){
      for(const i of [-1,1])line(c,2.8,i*11,0,i*8,-4,i*5,0);
    }else{
      for(const i of [-1,1]){
        oval(8*i,0,2.6,4,c);
        if(kind===2)line(c,2.4,i*12,-7,i*5,-3);
      }
    }
    if(kind===3)oval(0,5,3,4,c);else line(c,2,-3,4,0,kind===2?2:6,3,4);
    if(kind===1)poly('#ff5279',-3,6,3,6,0,10);
  });
}
export function balloon(p,x,y,k,kind=1,col=0){
  const {at,oval,dot,line,poly,star,grad}=p;
  at(x,y,k,()=>{
    if(kind<0){
      star(0,0,27,'#16213d',10,.63);dot(0,0,17,'#344265',ink);
      eyes(p,0,0,1,2,'#fff');line(pink,3,-7,11,7,11);return;
    }
    const c=kind===3?gold:colors[col];
    line('#ffffffaa',1.5,0,20,3,30,-3,39,0,46);
    poly(c,0,19,-5,28,5,28);
    oval(0,1,21,24,'#11275f42');
    oval(0,-1,21,24,grad(-25,48,'#fff',c,c,kind===3?'#ff9340':'#812f98'),'#fff',1.7);
    oval(-10,-13,5,4,'#ffffffcb');dot(-14,-6,2,'#fff');
    if(kind===3)star(0,1,14,'#ef813a');else eyes(p,0,1,1,col%2);
  },.08*Math.sin(x+p.t*3));
}
function ghost(p,x,y,k,i){
  const {at,poly,box,dot,oval,grad}=p;
  at(x,y,k,()=>{
    oval(2,26,19,4,'#14093266');
    const c=[mint,pink,ice,gold][i];
    box(-23,-24,46,46,grad(-23,40,'#fff',c),22,'#fff');
    poly(c,-23,-1,23,-1,24,23,12,17,0,24,-12,17,-24,23);
    if(i===3){dot(0,-23,6,gold);dot(0,-27,3,'#fff');}
    if(i===2)for(const d of [-1,1])poly(c,10*d,-16,23*d,-26,20*d,-8);
    eyes(p,0,0,1.3,i);oval(-16,6,4,2,'#ff578280');oval(16,6,4,2,'#ff578280');
  });
}
function snack(p,x,y,k,i){
  const {at,box,oval,poly,line,grad}=p;
  at(x,y,k,()=>{
    oval(0,10,39,9,'#46192f46');
    if(i===0){for(let j=0;j<7;j++)oval(-31+j*10,j%2*4,11,9,j%2?'#a5ee3d':'#6ac839','#447a27');}
    if(i===1){box(-41,-6,82,17,'#b42d32',8);oval(0,-3,41,10,'#ff564a','#ff9381');line('#ffd3a2',2,-25,-3,-14,1,-6,-5);}
    if(i===2){poly('#ec8e16',-45,-3,0,-16,45,-3,40,4,13,17,-22,10,-45,4);poly(gold,-45,-4,0,-17,45,-4,15,11,-27,5);}
    if(i===3){box(-42,-9,84,25,'#632839',12);oval(0,-3,42,11,'#a55339');for(let j=-2;j<=2;j++)line('#783124',3,j*13-3,-8,j*13+4,2);}
    if(i===4){box(-39,-11,78,26,grad(-11,25,'#ffe089','#ff982d'),14);oval(0,-7,39,10,'#ffd17b');}
    if(i===5){oval(0,-1,43,25,grad(-24,48,'#ffe090','#f99021'));box(-43,0,86,13,'#ffb440',7);for(let j=-2;j<=2;j++)oval(j*12,-12+Math.abs(j)*2,2.6,1.6,'#fff');}
  });
}
function soccer(p,a,t){
  const {box,oval,dot,line,star,poly,at,label}=p;
  for(let i=0;i<8;i++)box(0,38*i,320,38,i%2?'#158e78':'#1b9d7e');
  box(13,20,294,280,null,0,'#ffffff80',2);box(51,20,218,114,null,0,'#ffffff80',2);
  oval(160,295,91,59,null,'#ffffff80',2);dot(160,171,3,'#fff');
  box(32,7,256,58,'#0b3c57',2,'#fff',5);
  for(let i=0;i<21;i++)line('#ffffff54',1,34+12.6*i,10,34+12.6*i,62);
  for(let i=0;i<5;i++)line('#ffffff54',1,35,15+i*11,285,15+i*11);
  const x=a.keeper;oval(x,91,34,8,'#0936506b');
  at(x,65,1,()=>{
    for(const i of [-1,1]){line('#142556',9,8*i,8,13*i,21);line('#ffb23c',8,7*i,-2,29*i,-12);dot(i*29,-12,8,'#fff',ink);}
    box(-15,-5,30,22,'#ff9c37',7);star(0,6,7,'#fff');
    box(-19,-31,38,31,gold,12,ink,2);box(-15,-24,30,18,ink,10);
    eyes(p,0,-15,.8,2,ice);
  },Math.cos(t*2.55)*.09);
  const b=a.ball;
  if(!b.fly&&!b.checked){
    if(a.aim)line('#fff',4,160,251,a.aim.x,a.aim.y);
    else for(let i=0;i<3;i++){
      const y=220-i*12-5*Math.sin(t*6);line('#ffffffac',4,149,y,160,y-8,171,y);
    }
  }
  oval(b.x,b.y+16,19,6,'#07293e60');at(b.x,b.y-(b.fly?Math.sin(b.f*Math.PI)*28:0),b.fly?1-b.f*.32:1,()=>{
    dot(0,0,20,'#fff',ink,2);star(0,0,8,ink,5,.86);
    for(let i=0;i<5;i++){let u=i*1.256;poly(ink,Math.sin(u)*13,Math.cos(u)*13,Math.sin(u-.32)*20,Math.cos(u-.32)*20,Math.sin(u+.32)*20,Math.cos(u+.32)*20);}
  },(b.f||0)*6);
  if(b.goal||b.save)label(b.goal?'GOAL!':'SAVE!',160,155,30,gold);
}
export function arena(p,a) {
  const {g,box,grad,oval,line,star,dot,poly,label}=p;
  const {id,things,time:t}=a,c=events[id][3];
  g.save();g.beginPath();g.rect(0,0,320,300);g.clip();
  box(0,0,320,300,grad(0,300,'#131639',events[id][4]));
  if(id==='balloon'){
    box(0,0,320,300,grad(0,300,'#2780ec','#62dbff','#f6e6bc'));
    for(let j=0;j<4;j++){
      const x=(j*113+t*6)%424-48,y=50+j*57;
      for(let i=-1;i<=1;i++)oval(x+i*29,y+Math.abs(i)*9,32,24-Math.abs(i)*6,'#ebfbff');
    }
    for(let j=0;j<3;j++){
      const x=j*138+20;poly('#9b62ce',x-73,315,x,245,x+73,315);
      for(let i=-2;i<=1;i++)poly(i%2?'#ff6597':'#fff4bf',x+i*36,314,x,245,x+(i+1)*36,314);
      line('#4b5795',2,x,245,x,220);poly(gold,x,220,x+19,227,x,233);
    }
    for(let i=0;i<11;i++){
      const y=7+13*Math.sin(i*.31);poly(colors[i%5],i*30,y-10,i*30+30,y-10,i*30+15,y+12);
    }
    things.forEach(b=>balloon(p,b.x,b.y,1,b.k,b.col));
  }
  if(id==='jet'||id==='stars'){
    for(let i=0;i<48;i++){const x=i*79%320,y=(i*37+(id==='jet'?t*180:0))%300;
      if(i%7===0)star(x,y,4,'#fff8',4,.2);else line('#ffffff6a',1,x,y,x,y+(id==='jet'?12:1));}
    oval(247,49,44,44,grad(5,90,'#e477d6','#5d4cca'));
    oval(247,49,63,11,null,'#ffc5ec94',6);
    if(id==='jet'){
      for(const b of things)if(b.k<0){
        star(b.x,b.y,21,'#953d68',8,.84);star(b.x,b.y-3,18,'#f18278',8,.85);dot(b.x-5,b.y-6,6,'#c75162');dot(b.x+6,b.y+2,3,'#ba4564');
      }else{dot(b.x,b.y,22,'#ffe05738');star(b.x,b.y,18,gold);star(b.x-1,b.y-2,9,'#fff6ad');}
      ship(p,a.x,245,1.2,ice,Math.max(-.25,Math.min(.25,(a.target-a.x)*.01)));
    }else{
      for(let i=1;i<a.path.length;i++){
        const b=a.path[i],q=a.path[i-1];line('#256cb2',10,b.x,b.y,q.x,q.y);line(ice,4,b.x,b.y,q.x,q.y);
      }
      for(const b of things){
        const done=b.n<=a.path.length,active=b.n===a.path.length+1;
        if(active)dot(b.x,b.y,32+3*Math.sin(t*6),null,gold,2);
        star(b.x,b.y,31,done?mint:active?gold:'#9380de',6,.73);dot(b.x,b.y,18,done?mint:active?gold:'#3a316a');
        label(done?'✓':b.n,b.x,b.y,21,active||done?ink:'#fff');
      }
    }
  }
  if(id==='shot')soccer(p,a,t);
  if(id==='chef'){
    for(let i=0;i<8;i++){box(i*40,0,40,207,i%2?'#ffcf8685':'#ffde9772');box(i*40,0,40,28,i%2?'#fff0c7':'#ed4f55',9);}
    box(13,18,294,51,'#fff9e7',12,ink,2);box(0,199,320,101,'#722f35');box(0,203,320,7,'#ffb674');
    a.order.forEach((k,i)=>{const x=47+i*56;if(a.stack.length===i)box(x-27,22,54,43,'#ffdf67',9,'#ec6725',2);
      snack(p,x,44,.52,k);if(i<a.stack.length){dot(x,43,15,mint);label('✓',x,43,18,ink);}});
    oval(160,190,83,15,'#64302f');oval(160,186,84,14,'#fff8ea');
    snack(p,160,176,1.28,4);a.stack.forEach((k,i)=>snack(p,160,159-16*i,1.15,k));
    snack(p,160,133-14*a.stack.length+Math.sin(t*3)*3,1.2,5);
    for(const q of a.things){box(q.x-35,216,70,70,'#fff9e5',14,'#ffcd58',2);snack(p,q.x,q.y,.72,q.k);}
  }
  if(id==='ghost'){
    dot(259,42,29,'#ffdd9d');dot(250,33,25,'#282048');
    box(88,8,144,51,'#322456',20,c,2);label('お手本',131,33,15,gold);ghost(p,192,34,.82,a.find);
    for(let i=0;i<9;i++)oval(55+105*(i%3),96+76*Math.floor(i/3),42,33,'#160d36a8','#ae6ede',3);
    for(const b of things)ghost(p,b.x,b.y+(b.dy||0),1,b.k);
  }
  if(id==='blocks'){
    for(let i=0;i<14;i++){line('#ffffff15',1,0,24*i,320,24*i);line('#ffffff15',1,24*i,0,24*i,300);}
    for(const b of things){box(b.x-19,b.y-9,38,19,colors[b.k],5);box(b.x-16,b.y-7,32,5,'#ffffff78',3);}
    const b=a.ball;
    for(let i=1;i<=6;i++)dot(b.x-b.vx*i*.012,b.y-b.vy*i*.012,7-i,'#97fff985');
    dot(b.x,b.y,8,'#fff',ice,3);box(a.x-43,256,86,17,ice,9,'#fff',2);box(a.x-24,259,48,6,'#1478ae',3);
    for(const k of [-1,1])line('#ffffff88',3,a.x+15*k,285,a.x+32*k,285,a.x+26*k,280);
  }
  for(let i=1;i<a.trail.length;i++){const b=a.trail[i],v=a.trail[i-1];if(Math.hypot(b.x-v.x,b.y-v.y)<12)line('#fff',5,v.x,v.y,b.x,b.y);}
  if(a.flash)box(2,2,316,296,null,10,a.flash>0?'#fff':pink,5);
  g.restore();
}
