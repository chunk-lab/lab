import {PADS} from './tracks.js';
import {TAU,mix,clamp,randomSource,mod} from './tracks.js';
import {Mesh,rgb} from './geometry.js';
const pearl='#fffaf1',pink='#fa5277',ink='#2d4565';
function ribbon(b,a,d,u,v,h,color,h2=h){
 const pt=(p,o,y)=>[p.x+o*Math.cos(p.yaw),p.y+y,p.z-o*Math.sin(p.yaw)];
 b.quad(pt(a,u,h),pt(d,u,h),pt(d,v,h2),pt(a,v,h2),color);
}
function palm(b,r,size=1){
 const h=5*size;
 b.link([0,-.2,0],[.66,h*.53,0],.27,'#ae6743');
 b.link([.66,h*.53,0],[.4,h,0],.205,'#ca8151');
 for(let i=0;i<8;i++){
  let a=i*TAU/8+.18,w=(2.6+r())*size,x=Math.cos(a)*w,z=Math.sin(a)*w,y=h+r()*1.32;
  let m=[.4+x*.56,y+.62,z*.56],u=[.4+x*.46-z*.21,y+.24,z*.46+x*.21],v=[.4+x*.46+z*.21,y+.24,z*.46-x*.21];
  b.quad([.4,h,0],u,[.4+x,y-.78,z],m,i%2?'#41d278':'#80dd51');
  b.quad([.4,h,0],v,[.4+x,y-.78,z],m,i%2?'#0ba470':'#44bc65');
 }
 b.oval(.41,h-.18,.08,.54,.43,.52,'#bc7031',5,3);
}
function sakura(b,r){
 b.tube(0,1.66,0,.45,3.7,'#7e4449',6,1,.31);
 for(let i=-1;i<=1;i++){
  b.link([0,2,0],[i*1.75,4,0],.21,'#743b40');
  b.oval(i*1.49,4.3+r()*.84+(i===0?1.44:0),0,2.4,1.82,2.45,i===0?'#ffd9df':i<0?'#ff93ba':'#ffbbd4',8,4);
 }
}
function tower(b){
 for(let i=0;i<5;i++)b.tube(0,1.55+3*i,0,3.1-.31*i,3.1,i%2?'#ea3a53':pearl,14,1,2.79-.31*i);
 b.tube(0,15.1,0,2.05,.45,ink,14);b.tube(0,16.5,0,1.3,2.5,'#ffed75',12);
 for(let j=0;j<6;j++)b.box(Math.sin(j*TAU/6)*1.33,16.5,Math.cos(j*TAU/6)*1.33,.17,2.44,.17,ink);
 b.tube(0,18.45,0,2.05,1.74,pink,12,1,.15);b.tube(0,19.65,0,.085,1.35,ink,6);
}
function sail(b,t){
 b.lathe(0,0,0,[[-.5,1,2,.8],[.65,1.56,3.5],[.8,0,0]],pearl,10);
 b.tube(0,4.6,0,.093,8,ink,5);
 b.quad([0,8.6,0],[0,1.23,0],[0,1.3,-3.72],[0,2.32,-3.4],pearl);
 b.quad([0,7.55,.33],[0,1.33,.35],[0,1.6,2.84],[0,2.45,2.4],t);
 b.quad([0,4.4,-.02],[0,4.4,-2.28],[0,3.52,-2.78],[0,3.52,-.02],t);
}
function house(b,r,kind){
 const w=8+r()*4,h=(kind===2?10+r()*31:kind===1?4+r()*3:5+r()*8),z=6;
 const col=kind===2?['#342455','#514591','#2a3274','#2e2561']:kind===1?['#e59e6d','#ffcd9f','#f29c84']:['#ffda78','#ff9480','#9dd8f1','#ffb0b2','#ffffed'];
 let c=col[Math.floor(r()*col.length)];
 b.box(0,h/2-1,0,w,h+2,z,c);
 if(kind!==2){
  b.box(0,h,0,w+.5,.5,z+.55,pearl);
  const roof=kind?'#533955':'#e55842';
  for(const s of [-1,1])b.quad([-w/2-.48,h+.2,s*3.68],[w/2+.48,h+.2,s*3.68],[w/2+.1,h+2.2,0],[-w/2-.1,h+2.2,0],roof);
  b.box(w*.25,h+1,0,1.2,3,1.1,c);
  for(let i=-1;i<2;i++)for(let j=1;j<h-1;j+=3.3){
   b.box(i*2.55,j+.84,-3.04,1.35,1.78,.105,kind?'#733e45':'#287ea6');
   b.box(i*2.55,j+.89,-3.12,1,1.3,.09,kind?'#ffce76':'#77d2ed');
   b.box(i*2.55,j,-3.21,1.67,.22,.45,pearl);
  }
  for(let j=0;j<9;j++)b.box((j-4)*.98,3.33,-3.6,1,.52,1.35,j%2?pearl:(kind?'#b42948':pink));
 }else{
  const glow=['#fe60ba','#41dfff','#a286ff','#ffce6a'][Math.floor(r()*4)];
  b.box(0,h,0,w+.3,.35,z+.3,glow);
  for(let j=2;j<h-2;j+=2.2)for(let i=-1;i<=1;i++)if(r()>.22)b.quad([i*2.7-.93,j,-3.1],[i*2.7+.88,j,-3.1],[i*2.7+.88,j+1,-3.1],[i*2.7-.93,j+1,-3.1],r()>.25?glow:'#777cc9');
  b.box(0,h+1,0,w*.65,1.7,4.8,'#24244f');
  b.tube(1,h+3,0,.062,6,glow,4);
 }
}
function span(b,t){
 for(let s of [-1,1]){
  b.box(s*7.93,3.7,0,.55,8,.68,ink);b.box(s*7.92,3.1,0,.72,5.13,.84,t.mark);
 }
 b.box(0,7.15,0,17,1.78,.7,'#183054');b.box(0,8.15,0,17.3,.23,.99,t.mark);
 for(let i=0;i<22;i++)for(let j=0;j<2;j++)if((i+j)%2)b.box((i-10.5)*.76,6.89+j*.76,-.365,.755,.75,.024,pearl);
 b.box(0,7.27,-.42,7.2,1.66,.2,'#184273');
}
function gate(b,kind,t){
 for(let s of [-1,1]){
  b.box(s*8.7,3.65,0,.58,7.8,.58,kind===1?'#c52732':ink);
  b.box(s*8.7,1,0,.69,2.24,.69,kind===1?'#562c4b':t.mark);
  b.box(s*8.7,7.25,0,.7,.32,.72,t.mark);
 }
 b.box(0,7.47,0,kind===1?21:18,.54,.64,kind===1?'#cb3039':t.mark);
 if(kind===1){
  b.box(0,8.32,0,22.6,.44,1,'#532631');b.box(0,8.03,0,22.1,.32,.68,'#e04040');
  for(let s of [-1,1])b.oval(s*6,6.64,0,.46,.84,.52,'#ff9743');
 }else if(kind===0)for(let k=-8;k<=8;k++)b.quad([k-.42,7.24,0],[k+.39,7.24,0],[k,6.24,0],[k,6.24,0],[pink,pearl,t.mark,'#20e6e7'][(k+8)%4]);
}
export function buildTerrain(track){
 const {L,point,index:k,info:t}=track, stages=[],night=k===2,rand=randomSource(827+k),water=new Mesh();
 // A contiguous strip follows the same arc-length table as the simulation.
 for(let start=0;start<L;start+=40){
  const b=new Mesh();
  for(let s=start;s<Math.min(L,start+40);s+=2){
   let a=point(s),d=point(s+2),river=s+1>=track.river&&s+1<track.waterEnd;
   b.base(0,0,0);
   ribbon(b,a,d,river?.2:-7,7,0,t.road);
   if(river){ribbon(b,a,d,-7,.2,-.035,t.water);ribbon(water,a,d,-7,.2,.018,s%6?'#a8f3ff':'#d8fcff');}
   for(const side of [-1,1]){
    b.base(0,0,0);
    const seaSide=k===0&&side===-1&&s<L*.77||k===2&&side===-1&&s>L*.45;
    const tint=seaSide||river?t.water:t.land;
    ribbon(b,a,d,side*7,side*26,-.22,tint,-1.25);
    ribbon(b,a,d,side*26,side*34,-1.25,tint,-8);
    ribbon(b,a,d,side*6.49,side*7.2,.016,s%4?(night?'#f777cd':'#ff5264'):pearl);
    ribbon(b,a,d,side*6.23,side*6.39,.012,night?t.mark:pearl);
    if(!river||side===1){
     if(s%8<4)ribbon(b,a,d,side*2.24,side*2.36,.011,night?'#857acc':'#aeb6bb');
     ribbon(b,a,d,side*7.14,side*10.55,.02,night?'#54437d':k===1?'#d29077':'#e6cfaa');
    }
    if(seaSide&&s%8===0)ribbon(b,a,d,side*(14+rand()*2),side*(20+rand()*6),-.29,night?'#414782':'#5ee7eb');
    for(const h of [.32,.81]){
     ribbon(b,a,d,side*7.58,side*7.58,h,night?(h>.6?'#fc70ee':'#4af5ff'):h>.6?pearl:'#738ba6',h+.146);
    }
    if(s%6===0){
     b.base(a.x,a.y,a.z,a.yaw);b.box(side*7.59,.45,0,.23,1.04,.23,night?'#c7cbff':ink);
     if(Math.abs(a.bend)>.013&&side*a.bend<0){
      b.box(side*7.84,1.76,0,1.45,1.18,.21,ink);
      let x=side*7.84;
      for(const h of [-1,1])b.link([x-side*.36,1.75,-.14],[x+side*.24,1.75+h*.43,-.14],.15,t.mark);
     }
    }
   }
   if(s===0||s===2){
    b.base(0,0,0);
    for(let row=0;row<2;row++)for(let i=0;i<14;i++)ribbon(b,point(s+row),point(s+row+1),i-7,i-6,.045,(row+i)%2?ink:pearl);
   }
   if(!s){b.base(a.x,a.y,a.z,a.yaw);span(b,t);}
   else if((!night&&s%146===0)||(night&&s%120>=30&&s%120<=62&&s%8===0)){
    b.base(a.x,a.y,a.z,a.yaw);gate(b,k,t);
   }
   if(s%16===0){
    for(const side of [-1,1]){
     const sea=k===0&&side===-1&&s<L*.77||night&&side===-1&&s>L*.45;
     if(river)continue;
     if(sea){
      const q=point(s,side*(19+rand()*11));b.base(q.x,q.y-.38,q.z,q.yaw+rand()*2);
      if(!night&&s%192===0)tower(b);
      else if(rand()>.45)sail(b,rand()>.45?pink:'#ffb336');
     }else{
      let q=point(s,side*(17+rand()*6));
      b.base(q.x,q.y-.22,q.z,q.yaw+side*Math.PI*.5);
      if(rand()>.22||night)house(b,rand,k);
      else b.oval(0,0,0,6,4,6,k?'#ba5f72':'#34b96d',8,4);
      if(!night&&rand()>.34){
       b.base(q.x+side*Math.cos(q.yaw)*12,q.y-1,q.z-side*Math.sin(q.yaw)*12,q.yaw);
       b.oval(0,0,0,10,5+rand()*14,12,k?'#9c597d':'#51c394',7,4);
      }
     }
     const p=point(s,side*10.5);b.base(p.x,p.y,p.z,p.yaw);
     if(!night&&rand()>.19){if(k)sakura(b,rand);else palm(b,rand,.87+rand()*.34);}
     else{
      b.tube(0,2.96,0,.102,6,ink,6);b.box(-side*.7,5.98,0,1.6,.12,.16,ink);
      b.box(-side*1.28,5.83,0,.92,.2,.32,night?'#fff6ab':pearl);
      b.box(-side*.52,4.05,0,.98,2.11,.093,rand()>.46?t.mark:pink);
      b.box(-side*.52,3.75,-.064,1,.28,.03,pearl);
     }
    }
   }
  }
  b.base(0,0,0);
  PADS.forEach(([f,x,j])=>{
   const s=f*L;if(s<start||s>=start+40)return;
   const h=j?.65:.04;
   ribbon(b,point(s-6),point(s),x-2.18,x+2.18,.04,j?'#f65956':'#ff9628');
   for(let i=0;i<3;i++)for(let v of [-1,1]){
    const o=s-5.85+i*1.84;
    const pts=[[o,x+2*v],[o+1.03,x],[o+1.86,x],[o+.83,x+2*v]].map(([q,w])=>{let p=point(q,w,.071+h*(q-s+6)/6);return [p.x,p.y,p.z];});
    b.quad(...pts,'#fffaa7');
   }
  });
  stages.push({mid:start+20,mesh:b.data()});
 }
 const sky=new Mesh();
 for(let i=0;i<36;i++){
  const a=i*TAU/36,r=205+rand()*40;
  sky.base(Math.sin(a)*r,-13,Math.cos(a)*r,a);
  if(night){
   const h=20+rand()*42;
   sky.box(0,h*.5,0,44,h,28,'#5f5391');
   for(let j=0;j<6;j++)sky.box((rand()-.5)*29,h*(.35+.56*rand()),-14.2,4,1.9,.32,'#fcabd9');
  }else sky.oval(0,-6,0,60,30+rand()*29,45,k?'#b17695':'#43afba',8,4);
  if(i%3===0){
   const y=46+rand()*50;
   for(let j=-2;j<=2;j++)sky.oval(j*10,y-3*Math.abs(j),5,14,7+rand()*7,12,night?'#44396c':k?'#ffdcba':'#ffffff',8,4);
  }
 }
 sky.base(0,-12,0);sky.quad([-360,0,-360],[360,0,-360],[360,0,360],[-360,0,360],t.water);
 return {stages,ice:water.data(),sky:sky.data()};
}

