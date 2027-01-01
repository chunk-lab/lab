import {clamp,cast} from './match.js';
import {poly,line,pill,bolt,disk,halo,star,txt,motif,stroke,grad,face,backdrop,black,gold,cyan,crown,titleLine,trophy} from './art.js';
const PI=Math.PI,TAU=PI*2;
function circle(g,x,y,r,t,col,dashes,w=3){
 g.save();g.translate(x,y);g.rotate(t);g.setLineDash(dashes);disk(g,0,0,r,null,col,w);g.restore();
}
function spiral(g,x,y,t,n,r,col,inner=0){
 for(let i=0;i<n;i++){
  const path=[];
  for(let j=0;j<=32;j++){
   const a=t+i*TAU/n+j*.079,s=inner+r*j/32;
   path.push([x+Math.cos(a)*s,y+Math.sin(a)*s]);
  }
  stroke(g,path,col+'4f',12);stroke(g,path,col,2.2);
 }
}
// The backdrop lies behind the rig. Foreground accents are kept outside the face.
function field(g,id,h,t,k,c){
 const y=h*.40,hue=c.color;
 g.save();g.translate(210,y);
 const rate=t*1.9,turn=t*TAU*.34;
 const ring=(r,dir=1)=>circle(g,0,0,r,rate*dir,hue,[9,8,34,7],4);
 switch(id){
  case 0:
   for(let i=0;i<7;i++){g.rotate(TAU/7);bolt(g,[0,0],[92*Math.sin(i*4),392],hue,t)}break;
  case 1:
   for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const a=j*TAU/5+t+i;motif(g,id,180*Math.cos(i*TAU/6)+36*Math.sin(a),202*Math.sin(i*TAU/6)+36*Math.cos(a),28,t);
   }break;
  case 2:
   halo(g,-34,-83,268,'#fff099');disk(g,-34,-83,153,'#ffefac');disk(g,-9+23*k,-112,149,'#331250');
   spiral(g,0,0,turn,6,270,hue,55);break;
  case 3:
   for(let i=0;i<9;i++){
    const x=i*54-214,ex=x+140*Math.sin(t*5+i);
    poly(g,[x,-y,ex-74,h-y,ex+74,h-y],i%2?'#fff90059':'#ff86bc77');star(g,x,-y+7,23,'#fff');
   }break;
  case 4:
   for(let i=0;i<2;i++)disk(g,0,0,164+12*i,null,'#ff739c',6);
   for(let i=0;i<21;i++){const a=i*TAU/21+t;disk(g,171*Math.cos(a),171*Math.sin(a),29,null,'#ff93a9',4)}break;
  case 5:
   disk(g,0,0,194,'#281329',gold,4);ring(178,-1);
   for(let i=0;i<12;i++){const a=i*TAU/12;txt(g,String(i||12),152*Math.sin(a),-152*Math.cos(a),27,'#ffecac','center',51,3,true)}
   for(let i=0;i<2;i++){const a=-t*(3+5*i);line(g,0,0,172*Math.sin(a),172*Math.cos(a),'#ffe77a',5)}
   break;
  case 6:spiral(g,0,0,rate,8,327,'#ffd49c',15);spiral(g,0,0,rate-.1,8,270,'#fff5e5',20);break;
  case 7:
   for(let i=0;i<20;i++){const a=i*TAU/20+t*.8;motif(g,id,176*Math.sin(a),197*Math.cos(a),36,t)}
   ring(128);break;
  case 8:
   for(const r of [85,140,192]){ring(r,r===140?-1:1);disk(g,0,0,r-9,null,gold,1.5)}
   for(let i=0;i<7;i++){g.rotate(TAU/7);bolt(g,[0,80],[13,199],gold,t)}
   break;
  case 9:
   for(let i=-4;i<5;i++)for(let j=-4;j<5;j++){
    const pts=[];for(let l=0;l<6;l++){const a=TAU*l/6;pts.push(i*58+35*Math.cos(a),(j+(i%2)*.5)*67+35*Math.sin(a))}
    poly(g,pts,(i+j+Math.floor(t*7))%5===0?'#b2edff70':'#13309b88',hue,2);
   }break;
  case 10:
   for(const x of [-145,145]){line(g,x,-198,x,248,'#a10020',31);line(g,x-7,-198,x-7,248,hue,7)}
   line(g,-243,-190,243,-190,'#ff0033',35);line(g,-224,-145,224,-145,'#cf1038',18);
   ring(179);ring(218,-1);break;
  case 11:
   for(let j=0;j<24;j++){
    const a=j*2.4+rate,r=145+j*4;motif(g,11,r*Math.sin(a),r*Math.cos(a),21+j%4*11,t);
   }break;
  case 12:
   for(let j=0;j<26;j++){g.rotate(TAU/26);poly(g,[0,19,-13,387,22,387],j%2?'#fff691b0':'#ff2a76aa')}
   for(let i=0;i<10;i++)star(g,185*Math.sin(i*2+rate),215*Math.cos(i*2+rate),40,gold,9);break;
  case 13:
   for(let j=0;j<5;j++){
    const pts=[];for(let i=0;i<=76;i++){const a=TAU*i/76;pts.push([Math.sin(a)*(190+j*9),Math.sin(2*a)*(125+j*6)])}
    g.save();g.rotate(t*.7);stroke(g,pts,j%2?'#ffc946':hue,3);g.restore();
   }break;
  case 14:
   for(let i=0;i<10;i++){
    const pts=[];for(let j=0;j<=42;j++)pts.push([-210+10*j,32*i-109+49*Math.sin(.2*j+rate*2+i*.45)]);
    stroke(g,pts,hue+'99',24);stroke(g,pts,'#d6ffff',4);
   }break;
  case 15:
   for(let j=0;j<36;j++){g.rotate(TAU/36);const r=160+41*Math.sin(j*160-rate*3);poly(g,[-18,r+105,0,r-59,11,r+113],j%2?hue:'#ffffff99','#fff',1.4)}break;
  case 16:
   g.rotate(-.62);
   for(let j=0;j<29;j++){
    const x=(j*79+t*975)%860-570,y=j*23-320;
    poly(g,[x,y,x+193,y+3,x+318,y-12],j%2?hue:'#f8ffd4');
   }break;
 }
 g.restore();
}
export function cinema(S){
 const {g,bg,t,h,elapsed:dt,v,images,skill:id}=S,c=cast[id],k=clamp(dt/S.duration);
 const cut=h*.402,punch=clamp((k-.705)*5.2),kick=Math.sin(punch*PI);
 backdrop(bg,h,t,c,false);field(bg,id,h,dt,k,c);
 bg.save();bg.translate(210,cut);
 for(let i=0;i<72;i++){
  bg.rotate(TAU/72);
  const p=112+(i*113+dt*392)%207;
  poly(bg,[-2,p,0,p+175,7,p+248],i%2?c.color+'9b':'#ffffffaa')
 }
 bg.restore();
 const z=1.13+.34*(1-k)-kick*.19;
 if(!v?.show(id,t,cut,z,kick))face(bg,images[id],210-139*z,cut-123*z,278*z,275*z);
 const col=c.color;
 for(let i=0;i<34;i++){
  const a=i*2.4+t*.77,rad=126+(dt*152+i*41)%164;
  const x=210+Math.cos(a)*rad,y=cut+Math.sin(a)*rad;
  if(Math.abs(x-210)>112||Math.abs(y-cut)>135)motif(g,id,x,y,6+i%10+kick*3,t)
 }
 if(id===0||id===8)for(let j=0;j<2;j++)bolt(g,[j*420,109],[j?384:32,h*.66],col,t);
 if(id===3)for(let j=0;j<6;j++)poly(g,[j*86,2,j*86+105*Math.sin(t*7+j)-57,h*.67,j*86+105*Math.sin(t*7+j)+57,h*.67],'#fff9af38');
 if(id===5)for(let i=0;i<2;i++)circle(g,210,cut,178+12*i,-t*1.75,gold,[2,8],4);
 if(k>.695&&k<.805){
  g.fillStyle='rgba(255,255,255,'+(.58*(1-(k-.695)/.11))+')';g.fillRect(0,0,420,h);
 }
 g.save();g.translate(210,h*.111);g.rotate(-.056);
 pill(g,-241,-35,482,65,'#090825f4',col,3,30);
 txt(g,c.name+'  奥義',0,-5,26,'#fff','center',298,5);
 for(const a of [-1,1])motif(g,id,a*163,-7,21,t);
 g.restore();
 g.save();g.translate(210+(1-clamp(k*6))**2*464,h*.698);g.rotate(-.087);
 const scale=1+.068*kick;g.scale(scale,scale);
 pill(g,-264,-54,528,105,c.shade,black,5,32);
 pill(g,-260,-49,520,94,'#060923f7',col,3,35);
 const ink=grad(g,-28,47,'#ffffff','#ffffff',col);
 txt(g,c.skill,0,-12,43,ink,'center',361,6);txt(g,c.move,0,27,23,col,'center',375,3,true);
 const x=-290+(k*612)%620;star(g,x,-46,17,'#fff');star(g,-x,47,11,gold);g.restore();
 pill(g,6,h*.856-18,408,38,'#050925ef',col,1.5);
 txt(g,c.desc,210,h*.856,15,'white','center',380,2);
 for(let i=0;i<12;i++)motif(g,id,i*38,h*.942+Math.sin(i+dt*5)*8,7,t);
}
export function coronation(S){
 const {g,h,t,elapsed,flight:r}=S,u=clamp(elapsed/S.duration),y=h*.43,side=r.winner,ink=side?'#ff4d73':cyan;
 g.fillStyle='rgba(3,3,29,'+clamp(u*4,0,.79)+')';g.fillRect(0,0,420,h);
 g.save();g.translate(210,y);g.rotate(t*.8);g.globalCompositeOperation='lighter';
 const f=clamp(u*3);
 for(let i=0;i<38;i++){g.rotate(TAU/38);poly(g,[-6,27,-8,375*f,16,281*f],i%2?'#ffe76340':ink+'41')}
 for(let i=0;i<3;i++)circle(g,0,0,10+((u*249+i*81)%238),i+t,i%2?gold:ink,[17,5,7,3],2);
 g.restore();
 const k=clamp(u*3.8),r0=60*(1-(1-k)**3)+15*Math.sin(k*PI);
 if(r0>0)trophy(g,210,y-23,r0,t);
 for(let i=0;i<39;i++){
  const a=i*2.399,s=68+(u*222+i*13)%190;
  star(g,210+Math.sin(a)*s,y-23+Math.cos(a)*s,3+i%7,i%2?'#fff':gold);
 }
 g.save();g.translate(210,y+79);g.rotate(-.11);
 titleLine(g,'CROWN IN!',0,0,55,336,['#fff','#fff190','#ff8f12']);g.restore();
 txt(g,S.reason,210,y+155,20,'white','center',360,6);
}
