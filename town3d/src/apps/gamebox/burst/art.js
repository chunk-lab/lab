import {clamp,cast} from './match.js';
const PI=Math.PI, tau=PI*2;
export const font='system-ui,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
export const black='#050d27',cyan='#42eaff',gold='#ffda33',red='#ff3061';
export function poly(g,points,fill,stroke,w=1){
 g.beginPath();g.moveTo(points[0],points[1]);
 for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
 g.closePath();if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
}
export function pill(g,x,y,w,h,c,edge=null,sw=1,s=8){
 poly(g,[x+s,y,x+w,y,x+w-s,y+h,x,y+h],c,edge,sw);
}
export function disk(g,x,y,r,c,stroke,w=1){
 if(r<0)return;g.beginPath();g.arc(x,y,r,0,tau);if(c){g.fillStyle=c;g.fill()}
 if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
}
export function line(g,x,y,a,b,c,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke();
}
export function star(g,x,y,r,c,n=4){
 const pts=[];for(let i=0;i<n*2;i++){
  const a=i*PI/n-PI/2,d=r*(i%2?(n===5?.49:.2):1);pts.push(x+d*Math.cos(a),y+d*Math.sin(a));
 }poly(g,pts,c)
}
export function grad(g,y,h,...colors){
 const l=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l;
}
export function halo(g,x,y,r,c,alpha=1){
 g.save();g.globalAlpha*=alpha;const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c+'00');g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
}
export function txt(g,s,x,y,size,color='#fff',align='center',limit=410,sw=0,style=false){
 g.save();g.translate(x,y);if(style)g.transform(1,0,-.16,1,0,0);
 g.font=(style?'1000 '+size+'px "Arial Black", Arial, '+font:'900 '+size+'px '+font);
 g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
 if(sw){g.lineWidth=sw;g.strokeStyle=black;g.strokeText(s,0,0,limit)}
 g.fillStyle=color;g.fillText(s,0,0,limit);
 if(style){g.lineWidth=Math.max(.32,size*.023);g.strokeStyle=color;g.strokeText(s,0,0,limit)}
 g.restore();
}
export function titleLine(g,s,x,y,size,width,colors){
 g.save();g.translate(x,y);g.transform(1,0,-.23,1,0,0);
 g.lineJoin='round';g.font='1000 '+size+'px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.scale(width/g.measureText(s).width,1);
 for(const [dy,w,c] of [[6,17,'#060927'],[3,14,'#ff3862'],[0,13,'#070f36'],[0,9,'#071132'],[-1,5,'#040721'],[-1,3,grad(g,-size*.35,size*.7,...colors)]]){
  g.strokeStyle=c;g.lineWidth=w;g.strokeText(s,0,dy);
 }
 g.fillStyle=grad(g,-size*.35,size*.7,...colors);g.fillText(s,0,-1);g.restore();
}
export function logo(g,y,t,k=1){
 g.save();g.translate(210,y);g.rotate(-.067);g.scale(k,k);
 for(let j=0;j<4;j++){
  const s=15*j;
  pill(g,-184+s,-43+j*12,329-s*2,7,j%2?'#46efff':'#0f8bfb',null,0,6);
 }
 titleLine(g,'BREAK',-22,-27,61,244,['#ffffff','#eefbff','#7adbff']);
 titleLine(g,'BURST',10,23,82,300,['#ffffab','#ffdf14','#ff9417']);
 star(g,136+3*Math.sin(t),-40,21+3*Math.cos(4*t),'#ffe024');star(g,136,-40,10,'#fff');
 pill(g,-90,54,178,23,'#07102c','#70f8ff',1.7,10);
 txt(g,'ビリヤードバトル',0,65,14,'#fff','center',150);
 g.restore();
}
export function orb(g,x,y,r,n,color,rot=0){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(r,r);
 const l=g.createRadialGradient(-.27,-.45,.025,-.12,-.16,1.17);
 l.addColorStop(0,color);l.addColorStop(.59,n===8?'#131531':color);l.addColorStop(.93,'#080c2b');l.addColorStop(1,'#7dcbff');
 disk(g,0,0,1,l,'#d8faff',.028);
 disk(g,.12,.12,.5,'#fff');txt(g,n,.12,.12,.89,'#0a0c20','center',.76);
 g.fillStyle='#ffffffa6';g.beginPath();g.ellipse(-.43,-.61,.28,.11,-.53,0,tau);g.fill();
 disk(g,-.67,-.32,.066,'white');g.restore();
}
export function backdrop(g,h,t,c,arena){
 g.fillStyle=arena?'#050c22':grad(g,0,h,'#08072d','#211668','#08296f','#050a21','#040819');g.fillRect(0,0,420,h);
 if(arena){
  for(let i=0;i<2;i++)halo(g,i*420,i?h*.72:h*.29,184,i?cyan:red,.23);
  g.strokeStyle='#57afff18';g.lineWidth=1;
  for(let i=-480;i<880;i+=22){line(g,i,0,i+220,h,'#3374cf25');line(g,i,h,i+220,0,'#3374cf25')}
  return;
 }
 halo(g,208,h*.39,330,c.shade,.88);
 halo(g,218,h*.37,175,c.color,.8);
 g.save();g.translate(210,h*.37);g.globalCompositeOperation='lighter';g.rotate(t*.025);
 for(let j=0;j<48;j++){
  g.rotate(tau/48);
  const start=56+((j*87+t*49)%160);
  poly(g,[-2,start,-8,400,j%5?1:36,400],j%4?'#308fff15':'#58ffff26')
 }
 for(let j=0;j<4;j++){
  g.save();g.rotate((j%2?-1:1)*t*.4);
  g.setLineDash(j%2?[3,8]:[124,26]);
  disk(g,0,0,160+j*9,null,c.color+[55,49,36,20][j],j%2?6:2);
  g.restore()
 }
 g.restore();
 for(let i=0;i<52;i++){
  const x=(i*93.23)%432,y=(i*201.3+10*h-t*(22+i%25))%h,r=.9+i%4;
  if(i%3===0)star(g,x,y,r*1.9,i%2?gold:'#fff');
  else poly(g,[x,y,x+r*1.4,y-2*r,x-r*1.7,y-3*r],i%2?c.color+'cf':'#ffffff8c')
 }
}
export function face(g,img,x,y,w,h,flip=false){
 if(!img?.naturalWidth)return;
 g.save();g.translate(x+w/2,y);if(flip)g.scale(-1,1);
 const k=Math.max(w/img.width,h/img.height);
 g.drawImage(img,-img.width*k/2,0,img.width*k,img.height*k);g.restore();
}
export function panel(g,x,y,w,h,fill,edge='#426693'){
 pill(g,x,y,w,h,fill,edge,1.75,Math.min(h*.27,13))
}
export function action(g,label,y,t,width=350){
 const x=210-width/2;
 halo(g,204,y,151,'#ff9219',.24+.075*Math.sin(t*5));
 pill(g,x-2,y-26,width+4,60,black,'#061337',6,14);
 pill(g,x,y-23,width,55,'#e94b13','#ff8634',2,13);
 pill(g,x,y-28,width,54,grad(g,y-28,54,'#fff68e','#ffe42e','#ffb609'),'#fff7bf',2,13);
 for(let s of [-1,1]){
  const a=210+s*(width*.5-36);
  for(let j=0;j<2;j++){
   const dx=a-6+j*9+3*Math.sin(t*6);
   poly(g,[dx,y-11,dx+6,y-11,dx+13,y,dx+4,y+11,dx-2,y+11,dx+6,y],black);
  }
 }
 txt(g,label,210,y-1,23,'#121239','center',width-105);
}
export function arrow(g,x,y,sign,c){
 g.save();g.translate(x,y);g.scale(sign,1);
 poly(g,[-8,-12,0,-12,10,0,-1,12,-9,12,1,0],c);g.restore();
}
export function stroke(g,path,c,w=1){
 if(path.length<2)return;
 g.beginPath();g.moveTo(...path[0]);for(let i=1;i<path.length;i++)g.lineTo(...path[i]);
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
export function bolt(g,a,b,c,t){
 const path=[a];
 for(let i=1;i<10;i++){
  const k=i*.1,v=Math.sin(i*829+Math.floor(t*22)*52+i*i)*.053;
  path.push([a[0]+k*(b[0]-a[0])+v*(b[1]-a[1]),a[1]+k*(b[1]-a[1])-v*(b[0]-a[0])])
 }
 path.push(b);stroke(g,path,c+'66',11);stroke(g,path,c,5);stroke(g,path,'white',1.8)
}
export function motif(g,id,x,y,r,t){
 g.save();g.translate(x,y);g.rotate(t*2+x);
 if(id===0){g.scale(r,r);poly(g,[.61,-1,-.72,.22,-.15,.2,-.6,1,.78,-.26,.18,-.22],'#c7ffff')}
 if(id===1){
  g.scale(r,r);g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(-1.1,-.21,-.36,-1);g.lineTo(0,-.6);g.lineTo(.34,-1);g.quadraticCurveTo(1.13,-.54,0,1);g.fillStyle='#ffbedc';g.fill();
 }
 if(id===2){g.beginPath();g.arc(0,0,r,.65,5.6);g.bezierCurveTo(-r*.4,-r,-r*.4,r,r*.8,r*.6);g.fillStyle='#fff0ab';g.fill()}
 if(id===3)star(g,0,0,r,x%2<1?'#ffed53':'#fff3e7',5);
 g.restore();
}
