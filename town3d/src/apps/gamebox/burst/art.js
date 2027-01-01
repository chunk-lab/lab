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
export function crown(g,x,y,r,fill=gold,edge=black){
 g.save();g.translate(x,y);g.scale(r,r);
 g.lineJoin='round';
 poly(g,[-1,-.42,-.45,-.05,0,-.76,.45,-.05,1,-.42,.73,.43,-.73,.43],fill,edge,.12);
 for(const [x,y]of [[-1,-.43],[0,-.78],[1,-.43]])disk(g,x,y,.13,fill,edge,.06);
 line(g,-.73,.62,.73,.62,edge,.26);line(g,-.72,.62,.72,.62,fill,.13);
 poly(g,[0,-.2,.16,.04,0,.28,-.16,.04],edge);
 g.restore()
}
export function trophy(g,x,y,r,t){
 g.save();g.translate(x,y);g.rotate(-.21);
 const l=g.createRadialGradient(-.32*r,-.53*r,.04*r,-.08*r,-.08*r,1.13*r);
 for(const [p,c]of [[0,'#fffbe7'],[.29,'#ffdf33'],[.68,'#ff9109'],[.82,'#a23900'],[.94,'#ffcc40'],[1,'#fff']])l.addColorStop(p,c);
 disk(g,0,0,r,l,'#fff3b3',r*.042);
 disk(g,.08*r,.03*r,.67*r,'#301633','#fff091',r*.055);
 crown(g,.08*r,.04*r,r*.48,'#ffdf45','#8b2b07');
 star(g,-.61*r,-.66*r,r*(.22+.1*Math.sin(t*4)), 'white');
 g.restore()
}
export function logo(g,y,t,k=1){
 g.save();g.translate(210,y);g.rotate(-.063);g.scale(k,k);
 for(let i=0;i<4;i++){
  const v=i*15;
  pill(g,-196+v,-29+i*14,385-v,6,i%2?'#4fe7ff':'#3850fc',null,0,6);
 }
 titleLine(g,'CROWN',-54,-4,53,213,['#fffffb','#fff989','#ffb10f','#fe7808']);
 titleLine(g,'BALL',108,-4,53,126,['#ffffff','#f9fcff','#74ddff','#4296ff']);
 crown(g,-134,-39,19,'#ffdd48','#100717');
 star(g,-150,-48,7+3*Math.sin(4*t),'white');
 star(g,58,-25,12+4*Math.cos(4*t),'#fffbd1');
 pill(g,-102,21,204,24,'#060c27','#ffc425',1.8,12);
 txt(g,'クラウンボール',0,33,15,'#fff','center',160);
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
 if(id>3){
  g.scale(r,r);const c=cast[id].color;
  if(id===4){disk(g,0,0,.91,null,'#ffbfd4',.22);stroke(g,[[-.53,0],[-.19,.4],[.53,-.56]],'white',.3)}
  if(id===5){poly(g,[-.59,-1,.59,-1,.59,1,0,.5,-.59,1],c);line(g,-.4,-.45,.4,-.45,'white',.16)}
  if(id===6){for(let i=0;i<3;i++){g.rotate(tau/3);g.beginPath();g.arc(.37,0,.58,.12,3.5);g.strokeStyle=i?c:'white';g.lineWidth=.24;g.stroke()}}
  if(id===7){poly(g,[-.78,-1,.78,-1,.78,1,-.78,1],'#faf3ff',c,.14);poly(g,[0,-.61,.43,0,0,.61,-.43,0],'#ad23f8')}
  if(id===8){disk(g,0,0,.87,'#ff9c08','#fff4b1',.23);star(g,0,0,.69,'#fff6ab')}
  if(id===9){poly(g,[0,-1,.85,-.54,.64,.43,0,1,-.64,.43,-.85,-.54],c,'#fff',.18);line(g,0,-.69,0,.62,'#2258b4',.22)}
  if(id===10){poly(g,[-.43,-1,.43,-1,.43,1,-.43,1],'#fff',c,.13);star(g,0,.03,.44,'#f03a3a')}
  if(id===11){for(const i of [-1,0,1])disk(g,i*.55,i?.17:-.1,i?.47:.63,'#e3fbff')}
  if(id===12){for(const i of [-1,1]){g.scale(1,-1);poly(g,[0,0,-1,.74,-1,-.74],c,'#fff',.12);g.rotate(PI)}disk(g,0,0,.34,'#fff')}
  if(id===13){for(const a of [-.45,.45])disk(g,a,0,.55,null,c,.24);star(g,0,0,.62,'white')}
  if(id===14){for(let j=0;j<3;j++)stroke(g,[[-1,-.4+j*.44],[-.4,-.7+j*.44],[.4,-.31+j*.44],[1,-.53+j*.44]],j===0?'white':c,.22)}
  if(id===15){poly(g,[0,-1,.54,0,0,1,-.54,0],c,'#fff',.13);poly(g,[0,-1,.54,0,0,1],'#eefbff')}
  if(id===16){poly(g,[-1,.52,1,-1,.31,-.1,.95,-.23,-1,.91],c);line(g,-.76,.55,.61,-.55,'white',.13)}
 }
 g.restore();
}
