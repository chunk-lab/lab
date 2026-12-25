import {ink,ice,gold,pink,mint,teams} from './stage.js';
import {gun} from './events.js';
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
export function arena(e,a,s){
 const {g,box,grad,line,dot,oval,at,star,poly,label}=e,{id,p,ball:b,aim,t}=a;
 const turn=id==='tower'||id==='cannon',flip=s&&!turn;
 const cool=id==='ice',sand=id==='sumo',night=id==='spin';
 box(0,0,320,320,grad(0,320,...(cool?['#bcfaff','#1962ac']:sand?['#803141','#2f1f32']:night?['#5c348c','#15123f']:turn?['#1853af','#fdac79']:['#137d92','#123660'])),18);
 g.save();g.beginPath();g.rect(0,0,320,320);g.clip();
 if(flip){g.translate(320,320);g.rotate(Math.PI);}
 if(turn){
   for(let i=0;i<14;i++){
     const y=249-i*i%71;
     box(i*26,y,24,320-y,'#1c275060');
     for(let j=0;j<3;j++)box(i*26+4,y+j*18+7,6,7,'#fff29485');
     oval((i*93+t*10)%420-40,24+47*(i%4),28,6,'#ffffff38');
   }
   box(0,281,320,40,'#23334e');line(mint,5,0,281,320,281);
   if(id==='tower'){
     const n=a.tower.length;
     function brick(x,y,w,side){
       const c=teams[side]||gold;
       box(x-w/2,y-10,w,21,c,5,ink,2);box(x-w/2+4,y-7,w-8,4,'#fff7',2);
       for(const d of [-1,1])dot(x+d*(w/2-7),y+3,3,ink);eyes(e,x,y+1,.64);
     }
     for(let i=Math.max(0,n-10);i<n;i++){
       const r=a.tower[i];brick(r.x+a.fall*(i+1)*4,270-(i-Math.max(0,n-10))*21,r.w,r.s);
     }
     if(!a.drop&&a.end===null){
       line(gold,5,a.mx,0,a.mx,23);line('#fff8',1,a.mx,32,a.mx,268-21*Math.min(9,n));
       brick(a.mx,32,85-n*2,a.turn);
     }else if(a.drop)brick(a.drop.x,a.drop.y,a.drop.w,a.drop.s);
   }else{
     label('風  '+(a.wind>0?'▶':'◀')+Math.round(Math.abs(a.wind)),160,22,16);
     for(let i=0;i<3;i++)if(a.wall[i])box(141,249-30*i,38,29,'#a97359',5,ink);
     for(const j of [0,1]){
       const cx=j?282:38,dir=j?-1:1;
       for(let k=0;k<a.fort[j];k++){
         box(cx-31,250-k*30,62,30,teams[j],6,ink,2);box(cx-10,256-k*30,20,19,ink,6);
       }
       const z=aim[j],u=z?gun(j,z):{vx:dir*100,vy:-120};
       at(cx,227,1,()=>{box(0,-8,35,16,ink,3);box(26,-10,9,20,gold,2);},Math.atan2(u.vy,u.vx));
       dot(cx,227,14,ink,teams[j],4);
       if(z)for(let i=1;i<17;i++){
         const l=i*.062;dot(cx+l*u.vx+.5*a.wind*l*l,227+l*u.vy+142.5*l*l,3,'#fff9');
       }
     }
     a.trail.forEach((pt,i)=>dot(pt.x,pt.y,1+i*.26,gold));
     if(a.shot)dot(a.shot.x,a.shot.y,8,ink,'#fff',2);
   }
 }else{
   for(let i=0;i<=20;i++){line('#ffffff18',1,0,i*16,320,i*16);line('#ffffff18',1,i*16,0,i*16,320);}
   if(cool||sand||night){
     const r=a.rim;
     dot(160,167,r+2,'#0b2559');dot(160,160,r,grad(16,284,...(cool?['#fff','#56caff']:sand?['#ffdf94','#eb9249']:['#542775','#241756'])),cool?'#aaffff':gold,4);
     for(let i=0;i<36;i++)at(160,160,1,()=>{
       if(cool)line('#478ed5',2,0,r,-4,r-9,6,r-15,3,r-(19+i%5*4));
       else box(-9,r-11,18,10,night?i%2?pink:ice:'#ffe592',4,sand?'#b3602b':ink);
     },i*Math.PI/18);
     if(sand){for(const j of [132,188])line('#fff',5,130,j,190,j);dot(160,160,116,null,'#ac471f55',2);}
     if(night){
       dot(160,160,96,null,'#bd77ef',32);
       at(160,160,1,()=>{line('#ec1352',14,0,0,133,0);line('#fff',4,0,0,133,0);dot(132,0,9,gold);},a.angle);
       dot(160,160,28,ink,ice,4);star(160,160,17,gold);
     }
   }else{
     dot(160,160,68,null,'#fff4',4);line('#fff4',3,0,160,320,160);
     box(4,4,312,312,null,15,'#dcffef',3);
   }
   if(id==='paint')a.tiles.forEach((k,i)=>{if(k>=0){box(i%20*16,Math.floor(i/20)*16,16.5,16.5,teams[k]);dot(i%20*16+5,Math.floor(i/20)*16+4,2,'#fff5');}});
   p.forEach((v,i)=>{
     const z=aim[i],c=teams[i];
     if(z&&id!=='spin'){
       const dx=sand?z.x-z.u:z.u-v.x,dy=sand?z.y-z.v:z.v-v.y;
       const w=Math.min(96,Math.hypot(dx,dy));
       if(w>8)at(v.x,v.y,1,()=>{line(ink,9,0,0,w,0);line(gold,5,0,0,w,0);poly(gold,w+10,0,w-4,-9,w-4,9);},Math.atan2(dy,dx));
     }
     oval(v.x,v.y+9,17,9,'#0d143763');
     for(let k=4;k>0;k--)dot(v.x-v.vx*.024*k,v.y-v.vy*.024*k,15-k*3,c+'86');
     at(v.x,v.y-v.z,1+v.z*.007,()=>{
       for(const d of [-1,1])oval(d*9,12,6,5,ink);
       oval(0,-2,18,18,v.hit?'#ffd':c,ink,2);oval(-6,-13,7,3,'#fff9');
       eyes(e,0,-3,.99,v.hit?3:v.cd?2:0);
       if(v.cd)e.meter(-16,19,32,4,1-v.cd,gold,ink);
       if(i===s)poly('#fff',0,-21,-6,-28,6,-28);
     },flip?Math.PI:0);
   });
   if(id==='bomb'||id==='treasure'){
     at(b.x,b.y+(b.owner<0?0:flip?26:-26),1,()=>{
       if(id==='bomb'){dot(0,0,11,ink,'#fff',2);line(gold,3,3,-9,6,-16);star(7,-17,7,gold);}
       else{box(-15,-11,30,23,gold,5,ink,2);box(-11,-7,22,14,'#ec6134',3);line(ink,2,-13,0,13,0);dot(0,1,4,gold);}
     },flip?Math.PI:0);
   }
 }
 g.restore();
 box(0,0,320,320,null,16,'#ffffff68',2);
}
