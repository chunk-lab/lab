// Illustrated predicate between the two participants. Coordinates fit a
// 64-unit square. Every moving part follows the same word-order clock as
// the actor. No animation queues, per-word textures or timers.
import {drawMark} from './marks.js';

export function drawEvent(g,type,x,y,size,phase,reverse=false) {
 const {icon,path,move:v}=type;
 if((!v&&!type.scene)||!size)return false;
 if(type.scene){
   g.save();
   try{type.scene(g,x,y,size,phase,reverse)}finally{g.restore()}
   return true;
 }
 const blue='#285cac',ink='#213860',teal='#097c70',leaf='#729b40',red='#cf4245',
   gold='#ffb733',orange='#d16b29',white='#fffdf0',tan='#dc9351',aqua='#54abc8';
 const p=phase,tau=Math.PI*2,peak=Math.sin(Math.PI*p),wave=Math.sin(tau*p),
   pulse=Math.sin(tau*2*p),sign=path==='in'||path==='back'?-1:1,
   a=sign*(p*40-20),b=40*p-20;
 const clamp=v=>Math.min(1,Math.max(0,v));
 function oval(x,y,r,c,h=r){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill();
 }
 function box(x,y,w,h,c,r=3){
   g.fillStyle=c;g.beginPath();
   if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
   g.fill();
 }
 function line(color,w,...points){
   g.beginPath();g.strokeStyle=color;g.lineWidth=w;
   for(let j=0;j<points.length;j+=2)j?g.lineTo(points[j],points[j+1]):g.moveTo(points[j],points[j+1]);
   g.stroke();
 }
 function arc(x,y,r,start,end,color,width=3){
   g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function arrow(x,y,X,Y,c=teal){
   const u=Math.atan2(Y-y,X-x);
   line(c,2.7,x,y,X,Y);
   line(c,2.7,X-7*Math.cos(u-.64),Y-7*Math.sin(u-.64),X,Y,X-7*Math.cos(u+.64),Y-7*Math.sin(u+.64));
 }
 function mark(id,x=0,y=0,w=32){drawMark(g,id,x,y,w,p)}
 function rays(x,y,r,color=orange){
   for(let i=0;i<8;i++){
     const u=tau*i/8,n=Math.cos(u),z=Math.sin(u);
     line(color,2.6,x+n*r,y+z*r,x+n*(r+5),y+z*(r+5));
   }
 }
 function check(x=0,y=0){line(teal,4,x-8,y,x-3,y+5,x+8,y-7)}
 function person(x,y,c=blue,z=1){
   oval(x,y-7*z,6*z,tan);box(x-7*z,y,z*14,z*12,c,5*z);
 }
 function coin(x,y){
   oval(x,y,8,orange);oval(x,y-1,6.5,gold);line(orange,2,x,y-4,x,y+2);
 }
 function water(y){
   for(let i=-1;i<2;i++)arc(i*16,y-4,10,.23*Math.PI,.77*Math.PI,aqua);
 }
 function leafAt(x,y){oval(x,y,4,leaf,7)}
 function bubble(x,y){oval(x,y,5,aqua);oval(x-1,y-1,2,white)}
 function parcel(x,y,r=9){
   box(x-r,y-r,r*2,r*2,tan,2);box(x-r*.18,y-r,r*.36,r,gold,0);
 }
 function sound(x,y,dir=1){
   for(let n=0;n<3;n++){
     const r=6+n*6+3*wave;
     const angle=dir<0?Math.PI:0;
     arc(x,y,r,angle-.68,angle+.68,teal,2.7);
   }
 }
 function page(){
   box(-18,-22,36,44,blue,5);box(-15,-19,30,37,white,3);
   for(let i=0;i<3;i++)line(aqua,2.5,-10,i*9-10,9,i*9-10);
 }
 function wheel(x,y){oval(x,y,6,ink);oval(x,y,2.5,white)}
 function chair(){
   box(-18,-24,5,33,orange);box(-18,4,31,6,tan);
   for(const i of [-16,10])line(orange,3.5,i,10,i,22);
 }
 g.save();g.translate(x,y);g.scale((reverse?-1:1)*size/64,size/64);
 g.lineJoin=g.lineCap='round';
 switch(icon){
   case 'crowd':
     for(const i of [-1,0,1])person(i*(22-9*p),i?7:-6,i===1?orange:i===-1?teal:blue,.88);
     break;
   case 'game':
     box(-21,-21,42,42,tan);
     for(const i of [-1,1]){line(white,2,-21,i*7,21,i*7);line(white,2,i*7,-21,i*7,21)}
     oval(-14,-14,5,blue);oval(14,0,5,teal);oval(-14+14*p,14-14*p,5,red);break;
   case 'chair':{
     const z=v==='stand'?1-p:p;
     if(v==='sit'||v==='stand')chair();
     person(-2,-22+16*z,blue,.8);
     line(ink,4,-2,-13+15*z,3+10*z,2+3*z,4+10*z,21);
     break;
   }
   case 'home':case 'tent':
     if(icon==='home'){
       box(-19,-6,38,29,tan);box(-5,4,10,19,ink,1);
       line(red,7,-23,-4,0,-22,23,-4);box(8,1,7,7,white);
     }else line(leaf,6,-20,18,0,-16,20,18,-20,18);
     person(-19+19*p,6,teal,.88);line(leaf,3,-24,24,24,24);break;
   case 'clock':case 'calendar':{
     if(icon==='calendar'){page();check(b*.25,4)}
     else if(v==='wrist'){
       box(-21,-8,42,16,tan);box(-6,-10,12,20,ink);
       oval(0,0,9,white);line(ink,2,0,0,5*Math.sin(p*5),-5*Math.cos(p*5));
     }
     else{
       oval(0,0,24,blue);oval(0,0,20,white);
       const u=(path==='back'?-1:1)*p*4.5;
       line(red,3,0,0,15*Math.sin(u),-15*Math.cos(u));
       line(ink,4,0,0,8,5);oval(0,0,3,ink);
     }break;
   }
   case 'steps':case 'fast':
     if(path==='follow')mark('steps',-8+p*10,12,15);
     arrow(-23*sign,19,23*sign,19);
     mark(icon,a*.8,-5,28);break;
   case 'jump':case 'arc':case 'ball':case 'feet':{
     const bounce=path==='repeat'||path==='wave';
     const h=bounce?Math.abs(wave):peak;
     line(teal,3,-23,19,23,19);
     for(let j=0;j<9;j++){
       const u=j/8;
       oval(-20+40*u,10-27*(bounce?Math.abs(Math.sin(tau*u)):Math.sin(Math.PI*u)),1.4,tan);
     }
     if(icon==='jump')person(b,6-22*peak);
     else{oval(b,10-27*h,8,red);oval(b-3,7-27*h,2,white)}
     break;
   }
   case 'hill':case 'skate':
     line(teal,4,-24,18,20,-15);
     person(icon==='hill'?b:-b,-10+(icon==='hill'?-b:b)*.75,blue,.76);
     break;
   case 'wheel':{
     const z=v==='park'?Math.min(1,1.6*p)*33-16:12*p-6;
     box(z-18,-4,36,16,teal,6);box(z-12,-14,23,15,teal,5);
     box(z-8,-11,15,7,white,2);wheel(z-11,13);wheel(z+11,13);
     line(ink,2,-24,21,24,21);break;
   }
   case 'plane':
     line(blue,5,b*.62-13,13-b*.5,b*.62+13,-6-b*.5);
     line(teal,4,b*.62-10,-6-b*.5,b*.62+5,1-b*.5,b*.62+7,14-b*.5);
     line(blue,3,b*.62-12,12-b*.5,b*.62-14,5-b*.5);break;
   case 'waves':case 'boat':case 'fish':
     water(12);
     if(icon==='boat'){
       box(b*.42-15,5+wave*3,30,7,tan);
       line(blue,4,b*.42,-17,b*.42+9,0,b*.42,0,b*.42,-17);
     }else if(icon==='fish'){
       line(ink,2,-20,-14,0,-24,4,12-p*23);
       oval(3,12-p*23,10,orange,5);oval(8,11-p*23,1.6,ink);
     }else if(v==='swim'){
       oval(b*.7,4+wave*3,6,tan);
       line(blue,4,b*.7-14,10,b*.7-11,1-peak*12,b*.7+6,9-peak*6);
     }else for(let i=0;i<3;i++)bubble((p*44+i*14)%44-22,-15+5*Math.sin(tau*(p+i/3)));
     break;
   case 'door':{
     box(-17,-22,34,46,ink);
     const open=path==='close'?1-p:path==='open'?p:1;
     box(-14,-19,28-24*open,42,tan);
     oval(8-24*open,4,2,gold);
     if(path==='inside'||path==='away')person(path==='inside'?-22+25*p:3+20*p,8,aqua);
     break;
   }
   case 'rain':
     for(const i of [-1,0,1]){
       oval(i*10,-13+3*Math.abs(i),10,aqua);
       for(let j=0;j<2;j++)oval(i*13,-1+((p*23+j*11+i*3+23)%23),2.4,v==='snow'?blue:aqua,v==='snow'?2.4:4.3);
     }
     break;
   case 'drop':case 'dot':
     if(path==='lost'){g.globalAlpha*=1-p*.85;parcel(b,18*p-9,10)}
     else if(path==='away'||path==='in'){
       oval(0,6,19,tan,8);
       for(let i=-1;i<=1;i++)oval(20*i*(path==='in'?1-p:p),-9-9*peak,4,aqua,6);
     }else{
       line(teal,3,-22,20,22,20);
       parcel(0,-15+26*p*p,9);arrow(17,-16,17,10,orange);
     }break;
   case 'arrow':case 'parcel':case 'mail':case 'coin':case 'cart':{
     const backward=path==='in';
     const z=path==='swap'?wave*12:a*.91;
     if(icon==='cart'){
       line(ink,3,-19,2,-13,16,12,16,16,3,-18,3);
       wheel(-10,23);wheel(10,23);
       parcel(z,-8-peak*7,7);
       coin(-z,-10+pulse*4);
     }else{
       if(icon==='mail'){box(z-10,-16,20,15,blue);line(white,2,z-8,-13,z,-7,z+8,-13)}
       else if(icon==='coin')coin(z,-6);
       else if(icon==='parcel')mark('parcel',z,-7,21);
       else parcel(z,-6,7);
       if(path==='swap')coin(-z,7);
       if(icon==='parcel'||icon==='coin')mark('hand',backward?-15:15,9,22);
       arrow(-20*sign,20,20*sign,20);
     }break;
   }
   case 'hand':
     if(path==='join'||v==='help'||v==='hug'){
       mark('hand',-14+5*p,8,25);
       g.save();g.scale(-1,1);mark('hand',-14+5*p,-8+7*p,25);g.restore();
       if(v==='hug')mark('heart',0,-15,16);
     }else if(path==='wave'){
       g.rotate(-1.12+wave*.47);mark('hand',0,0,38);
     }else{
       mark('hand',b*.48,8,30);
       if(path==='keep')parcel(b*.48,-6,9);
       else arrow(-21*sign,-12,21*sign,-12);
     }break;
   case 'bag':case 'box':{
     const inside=path==='inside'||icon==='bag';
     if(inside)parcel(0,-16+24*p,9);
     box(-21,3,42,20,tan);
     line(orange,3,-21,3,-27,-5);line(orange,3,21,3,27,-5);
     if(!inside){mark('hand',-3,15,31);parcel(0,-2-6*peak,11)}
     break;
   }
   case 'mouth':case 'cup':case 'nose':case 'breath':{
     if(v==='brew'){
       box(-13,0,26,19,teal);arc(13,8,7,-1.5,1.5,blue);
       line(tan,4,6,-16,0,6);box(-11,16-13*p,22,13*p,tan);
     }else if(icon==='cup'){
       g.translate(0,6-9*peak);g.rotate(-.69*peak);
       box(-16,-15,32,32,aqua);box(-13,-11+p*16,26,24-p*16,white);
       arc(15,-2,9,-1.5,1.5,blue,4);
     }else if(icon==='mouth'){
       oval(-10,0,12,red,5+7*peak);oval(-10,0,9,ink,2+5*peak);
       oval(20-30*p,0,9-8*p,orange);leafAt(24-30*p,-10+9*p);
     }else{
       line(tan,4,-16,-17,-10,-5,-4,2,-14,3,-10,12,-18,16);
       for(const i of [-1,0,1])oval((icon==='nose'?24-22*p:22*p),2+i*9+wave*3,3,aqua);
     }break;
   }
   case 'food':case 'heat':
     box(-18,-1,34,14,blue,6);line(ink,4,13,1,26,-5);
     for(let j=-1;j<2;j++){
       oval(j*10,18,5,orange,5+2*pulse);
       if(v!=='cool')oval(j*9+2*wave,-6-12*((p+j*.3+1)%1),4,aqua,3);
     }break;
   case 'leaf':
     line(tan,5,-22,19,22,19);mark('leaf',0,12-p*14,12+26*p);break;
   case 'pen':case 'book':case 'camera':case 'lens':
     if(icon==='book'){
       mark('book',0,7,42);
       if(path==='across'){mark('hand',-11,-11+6*wave,25)}
       else{mark('eye',b*.66,-16,18);oval(b*.66,6,3,red)}
     }else if(icon==='camera'){
       box(-21,-12,42,29,blue);box(-8,-16,16,7,ink);
       oval(0,3,11,white);oval(0,3,8,ink);rays(14,-14,4+peak*3);
     }else{
       page();
       if(icon==='pen'){
         line(teal,3,-10,13,-10+20*p,13);
         mark('pen',-5+20*p,7,24);
       }else{
         const z=b*.61;
         line(ink,5,z+4,6,z+13,15);oval(z,0,12,ink);oval(z,0,9,white);
         if(p>.52)check(z,0);
       }
     }break;
   case 'tool':case 'clean':{
     if(icon==='clean'){
       for(let j=0;j<4;j++)if(j/4>=p-.15)oval(-16+j*11,10,4,tan);
       line(blue,6,b-7,4,b+7,4);line(teal,5,b+5,1,b-8,-19);
     }else{
       line(ink,5,-21,16,20,16);box(-6,8,12,10,tan);
       g.translate(-5,-6);g.rotate(.36*pulse);mark('tool',1,0,32);
       if(path==='change'&&p>.65)check(17,6);
     }break;
   }
   case 'phone':
     box(-13,-23,26,46,ink,6);box(-10,-17,20,29,white);oval(0,17,2,tan);
     if(path==='stop')line(red,3,-20*p,-18,20*p,19);
     else{mark('chat',-8,-4-6*p,18);if(p>.33)mark('chat',8,4+wave*2,18)}
     break;
   case 'beat':case 'note':case 'sound':case 'ear':
     if(icon==='ear'){mark('ear',-12,0,28);sound(19,1,-1)}
     else if(icon==='sound'){
       box(-16,-9,13,18,blue);line(blue,5,-11,0,-3,-11,-3,11,-11,0);
       sound(3,0);
     }else for(let j=-1;j<2;j++){
       const z=j*14,yy=8+6*Math.sin(tau*(p+j/3));
       oval(z,yy,6,j?teal:red,5);line(j?teal:red,3,z+4,yy,z+4,yy-19,z+10,yy-16);
     }break;
   case 'chat':case 'talk':case 'ask':
     if(['show','display','exhibit','present','reveal','indicate'].includes(v)){
       page();mark('show',0,4-8*peak,28);
     }else if(path==='swap'){
       mark('chat',-10,-10,20+8*peak);
       g.scale(-1,1);mark('chat',-12,11,16+11*p);
     }else{
       mark(icon==='ask'?'ask':'chat',a*.37,-4,32+6*peak);
       if(path==='stop')line(red,4,-16,-18,16*p,16);else arrow(-19*sign,21,19*sign,21);
     }break;
   case 'eye':
     if(v==='blink'){g.scale(1,1-.9*peak);mark('eye',0,0,44)}
     else if(path==='hide'){
       mark('eye');box(-20,-18,40,36*p,teal);
     }else if(path==='in'){
       mark('eye',-13,0,28);oval(24-29*p,-4*peak,4,orange);arrow(21,16,-6,16);
     }else{
       mark('eye',-10,0,30);
       for(let j=-1;j<=1;j++)line(teal,2,7,0,17+6*peak,j*9);
       oval(22,10*wave,4,orange);
     }break;
   case 'heart':case 'thought':case 'smile':{
     const sad=['frown','cry','weep','worry','regret','hate','dislike','disappoint','hurt','annoy','frighten','suffer','bore','depress','upset','exhaust','tire'].includes(v);
     if(icon==='thought'){
       if(path==='lost')g.globalAlpha*=1-.8*p;
       mark('thought',0,6-10*p,34+8*peak);
     }else if(icon==='smile'||path==='change'||sad){
       oval(0,0,22,gold);for(const j of [-1,1])oval(8*j,-6,2.6,ink,3.7);
       if(sad){arc(0,17,11,3.8,5.6,ink);oval(-11,3+15*p,3,aqua,5)}
       else arc(0,2,6+6*p,.15*Math.PI,.85*Math.PI,ink);
     }else mark('heart',path==='across'?a*.7:0,0,26+13*p);
     break;
   }
   case 'blocks':case 'plus':
     if(icon==='blocks')mark('blocks',0,0,42);
     else{
       parcel(-10,10);parcel(10,10);
       parcel(0,-20+11*p);line(teal,3,17,-19,17,-7);line(teal,3,11,-13,23,-13);
     }break;
   case 'up':case 'down':case 'line':case 'press':{
     const rev=['down','press'].includes(icon);
     if(icon==='line')arrow(-23,0,13+12*p,0);
     else{
       const h=10+24*(rev?1-p:p);
       box(-17,18-h,20,h,teal);
       arrow(16,rev?-18:18,16,rev?18:-18,orange);
       line(ink,3,-23,20,22,20);
     }break;
   }
   case 'morph':
     oval(-12*p,0,16*(1-p),teal);
     box(12-26*p,-14*p,28*p,28*p,tan,2);
     break;
   case 'cut':case 'crack':case 'apart':case 'link':case 'mix':case 'clash':{
     const split=path==='split'||path==='apart',d=9+10*(split?p:1-p);
     const height=icon==='mix'?Math.sin(tau*p)*10:0;
     box(-d-9,height-10,18,20,blue,3);box(d-9,-height-10,18,20,orange,3);
     if(icon==='cut'){
       const h=p*38-19;
       oval(-4,h,4,ink);oval(4,h,4,ink);line(ink,2,-4,h,5,h+10);line(ink,2,4,h,-5,h+10);
     }else if(icon==='clash'||icon==='crack')rays(0,0,3+6*peak,red);
     else if(icon==='link')line(ink,3,-d,2,d,-2);
     else if(icon==='mix')arc(0,0,21,.3+tau*p,4+tau*p,teal);
     break;
   }
   case 'turn':case 'repeat':case 'ring':{
     const u=tau*p;
     arc(0,0,18,u+.4,u+5.9,teal);oval(18*Math.cos(u),18*Math.sin(u),5,orange);
     g.rotate(u);if(icon==='turn')arrow(-9,0,9,0);else parcel(0,0,6);break;
   }
   case 'pulse':
     for(let j=0;j<5;j++){
       const n=6+12*Math.abs(Math.sin(tau*p+j*.8));line(j===2?orange:teal,5,-20+j*10,-n,-20+j*10,n);
     }break;
   case 'moon':
     oval(0,0,21,blue);oval(6,-6,16,white);mark('star',11,-12+wave*6,14);
     break;
   case 'sun':{
     const n=path==='lost'?1-p:p;
     if(path==='up')line(leaf,3,-22,17,22,17);
     g.translate(0,(1-n)*12);oval(0,0,6+9*n,gold);rays(0,0,8+10*n);
     break;
   }
   case 'star':
     if(path==='build'){
       for(let j=0;j<3;j++)box(-24+j*16,10-j*6,15,9+j*6,teal);
       mark('star',b*.8,-3-p*14,21);
     }else{
       mark('star',0,0,18+17*p);rays(0,0,12+8*p);
     }break;
   case 'shield':
     line(blue,8,0,18,-12,8,-16,-14,0,-19,16,-14,12,8,0,18);
     check(0,-3+4*peak);
     break;
   case 'anchor':
     oval(0,16,21,leaf,5);mark('anchor',0,4-8*peak,36);
     break;
   case 'shirt':
     if(v==='hat'){
       oval(0,6,13,tan);
       box(-13,-25+p*13,26,15,blue);box(-19,-14+p*13,38,5,teal);break;
     }
     line(blue,9,-17,-2,-10,-10,10,-10,17,-2);box(-12,-10,24,29,blue);
     arc(0,-12,5,0,Math.PI,white,3);
     arrow(0,path==='away'?15:-20,0,path==='away'?10-32*p:-14+p*25,gold);
     break;
   case 'fork':case 'avoid':
     mark('fork',0,0,39);oval(b,-Math.max(0,b)*.8,4,orange);
     break;
   case 'flag':
     line(ink,3,14,-22,14,18);box(14,-21,13,12,red);
     mark('steps',path==='stop'?-19+14*p:b-5,5,20);break;
   case 'wall':case 'stop':case 'play':case 'check':
     if(icon==='check'){page();check(-2+4*p,0)}
     else if(icon==='play'){mark('play',0,0,31+12*p)}
     else{mark(icon,11,0,34);oval(-23+16*p,0,5,teal)}
     break;
   case 'compare':
     line(ink,3,0,-13,0,20,-6,20,6,20);g.rotate(.28*wave);
     line(teal,4,-22,0,22,0);parcel(-14,-7,6);parcel(14,-11,10);
     break;
   default:g.restore();return false;
 }
 g.restore();return true;
}
