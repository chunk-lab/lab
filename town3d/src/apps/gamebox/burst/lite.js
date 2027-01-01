// No WebGL: the same rig's poses rendered off-line, and the same world coordinates & physics.
import {POCKETS,R,W2,L2} from '../games/billiards/phys.js';
import {disk,grad,halo,line,star} from './art.js';
import {cloth,hues} from './stage.js';
export function lite(g,base,ready){
 const imgs=[],recent=[],surface=document.createElement('canvas');
 surface.width=512;surface.height=1024;cloth(surface.getContext('2d'),512,1024);
 let cx=210,cy=400,s=221;
 const project=(x,z)=>[cx-s*x,cy-s*z];
 const load=i=>{
  if(recent.includes(i))recent.splice(recent.indexOf(i),1);
  recent.unshift(i);
  if(recent.length>3){
   const old=recent.pop();imgs[old].onload=null;delete imgs[old];
  }
  if(imgs[i])return;
  const img=imgs[i]=new Image();
  img.onload=ready;img.src=new URL('burst/pose'+i+'.webp',base).href;
 };
 function show(i,t,y,z=1,strike=0,hit=0){
  const img=imgs[i];if(!img?.naturalWidth)return false;
  const k=hit?Math.min(14,9+Math.ceil(hit/.19)):strike>.13?5+Math.round(strike*4):Math.round(2.5+2.5*Math.sin(1.24*t));
  const w=420*z,h=w*640/440;
  g.drawImage(img,k%5*440,Math.floor(k/5)*640,440,640,210-w/2,y-h*248/640,w,h);
  return true;
 }
 function display(balls,a,pull,dt,center,span,shot,zoom,focus){
  s=span*zoom;
  cx=210+focus.x*s;cy=center+focus.z*s;
  g.save();g.translate(cx,cy);g.scale(s,s);
  const rect=(x,y,w,h,r,color)=>{g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  rect(-.76,-1.395,1.52,2.79,.105,'#4253a5');
  rect(-.75,-1.385,1.50,2.77,.1,'#050921');
  rect(-.686,-1.324,1.372,2.648,.06,'#153961');
  g.drawImage(surface,-W2,-L2,2*W2,2*L2);
  for(const dir of [-1,1]){
   const c=dir<0?'#609cff':'#a486e5';
   for(const x of [-1,1]){
    line(g,x*.736,dir*.07,x*.736,dir*1.26,c,.006);
    line(g,x*.675,dir*.058,x*.675,dir*1.26,c,.009);
    line(g,-.59,dir*1.315,.59,dir*1.315,c,.01);
    line(g,-.59,dir*1.368,.59,dir*1.368,c,.005);
    for(let k=1;k<=3;k++)star(g,x*.705,k*.317*dir,.015,'white');
   }
   for(let n=-1;n<=1;n++)star(g,n*.317,1.34*dir,.014,'white');
  }
  for(const p of POCKETS){
   const x=-p.x,y=-p.z,r=p.corner?.093:.083,c='#afc8ff';
   halo(g,x,y,.155,c,.6);
   disk(g,x,y,r+.013,'#070a28');
   disk(g,x,y,r,'#01021b',c,.007);
   disk(g,x,y,r*.76,null,'#142755',.006);
  }
  if(a!=null){
   g.save();g.translate(-balls[0].x,-balls[0].z);g.rotate(-a);
   g.translate(0,.043+.24*pull);
   line(g,.004,0,.004,1.46,'#02082065',.024);
   line(g,0,0,0,1.46,'#eff3ff',.018);
   line(g,0,.54,0,1.46,'#0ab9ff',.024);
   line(g,0,.7,0,1.46,'#111521',.026);
   for(let y of [.04,.56,.64,.73,.91])line(g,0,y,0,y+.023,'#ffd55d',.026);
   g.restore()
  }
  for(const b of balls)if(b.on){
   const x=-b.x,y=-b.z,r=R*1.06;
   disk(g,x+.005,y+.011,r*1.12,'#01081cb0');
   const l=g.createRadialGradient(x-.009,y-.014,.002,x-.004,y-.004,r*1.3);
   l.addColorStop(0,'#fff');l.addColorStop(.29,hues[b.n]);l.addColorStop(.68,hues[b.n]);l.addColorStop(1,b.n?'#01051e':'#8093bc');
   disk(g,x,y,r,l,'#cdedff88',.0023);
   if(b.n&&b.n<12&&b.n!==8){
    disk(g,x+.003,y+.002,r*.54,'white');
    g.fillStyle='#000930';g.textAlign='center';g.textBaseline='middle';g.font='900 .026px Arial';g.fillText(String(b.n),x+.003,y+.002,.025);
   }
   disk(g,x-.011,y-.015,.005,'white')
  }
  g.restore()
 }
 return {load,show,display,project,pick:(x,y)=>({x:(cx-x)/s,z:(cy-y)/s}),resize(){},dispose(){for(const img of imgs)if(img)img.onload=null}};
}
