import {TAU,clamp} from './tracks.js';
const colors=new Map();
export function rgb(c,f=1){
 if(typeof c==='string'){
  if(!colors.has(c))colors.set(c,[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));c=colors.get(c);
 }
 return f===1?c:c.map(x=>Math.min(1,x*f));
}
export class Mesh {
 constructor(){this.v=[];this.i=[];this.base(0,0,0);}
 base(x,y,z,yaw=0){this.x=x;this.y=y;this.z=z;this.c=Math.cos(yaw);this.s=Math.sin(yaw);return this;}
 vtx(x,y,z,c){let i=this.v.length/8;this.v.push(this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s,...rgb(c),0,0);return i;}
 face(a,b,c,d){this.i.push(a,b,c,c,d,a);}
 quad(a,b,c,d,col){
  const i=this.vtx(...a,col);this.vtx(...b,col);this.vtx(...c,col);this.vtx(...d,col);this.face(i,i+1,i+2,i+3);
 }
 box(x,y,z,w,h,l,c){
  const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,r=z-l/2,s=z+l/2;
  this.quad([a,q,r],[b,q,r],[b,q,s],[a,q,s],rgb(c,1.08));
  this.quad([a,p,r],[a,q,r],[b,q,r],[b,p,r],rgb(c,.94));
  this.quad([a,p,s],[a,q,s],[b,q,s],[b,p,s],rgb(c,.86));
  this.quad([a,p,r],[a,q,r],[a,q,s],[a,p,s],rgb(c,.76));
  this.quad([b,p,r],[b,q,r],[b,q,s],[b,p,s],rgb(c,.91));
 }
 // Rounded body panels formed from a stack of ellipses. axis 1=up, 0=axle, 2=nose.
 lathe(x,y,z,rings,c,steps=12,axis=1){
  let idx=this.v.length/8;
  for(let j=0;j<rings.length;j++){
   const [dy,w,d,light=1]=rings[j];
   for(let k=0;k<steps;k++){
    let t=k/steps*TAU, u=Math.cos(t)*w,v=Math.sin(t)*d;
    const q=rgb(c,light*(.94+.104*Math.cos(t+.5)));
    if(axis===1)this.vtx(x+u,y+dy,z+v,q);
    else if(axis===0)this.vtx(x+dy,y+u,z+v,q);
    else this.vtx(x+u,y+v,z+dy,q);
    if(j){const r=idx+j*steps+k,s=idx+j*steps+(k+1)%steps;
     if(rings[j-1][1]<.0001)this.i.push(r-steps,r,s);
     else if(w<.0001)this.i.push(r-steps,r,s-steps);
     else this.face(r-steps,r,s,s-steps);
    }
   }
  }
 }
 oval(x,y,z,w,h,d,c,n=10,m=5){
  const rings=[];
  for(let i=0;i<=m;i++){let a=i/m*Math.PI-Math.PI/2;rings.push([h*Math.sin(a),w*Math.cos(a),d*Math.cos(a),.93+.2*Math.sin(a)]);}
  this.lathe(x,y,z,rings,c,n);
 }
 tube(x,y,z,r,h,c,n=10,axis=1,top=r){
  this.lathe(x,y,z,[[-h/2,0,0,.72],[-h/2,r,r,.8],[h/2,top,top,1.06],[h/2,0,0,1.12]],c,n,axis);
 }
 link(a,b,width,col){
  const u=(b[0]-a[0]),v=(b[1]-a[1]),w=(b[2]-a[2]);
  const s=Math.hypot(u,w)||1,l=Math.hypot(u,v,w)||1,d=s===1&&u===0&&w===0?[width,0,0]:[w*width/s,0,-u*width/s];
  let e=[(v*d[2]-w*d[1])/l,(w*d[0]-u*d[2])/l,(u*d[1]-v*d[0])/l];
  let i=this.v.length/8;
  for(const pt of [a,b])for(const vec of [d,e,d.map(x=>-x),e.map(x=>-x)])this.vtx(pt[0]+vec[0],pt[1]+vec[1],pt[2]+vec[2],rgb(col,.98+.2*vec[1]/width));
  for(let j=0;j<4;j++)this.face(i+j,i+(j+1)%4,i+(j+1)%4+4,i+j+4);
 }
 data(){return {v:new Float32Array(this.v),i:new Uint16Array(this.i)};}
}
export function kart(color,accent){
 const b=new Mesh(),dark='#192441',rubber='#252a40',rim='#f3f7ff',steel='#7687a4';
 // continuous body, edge trim, chassis, padded seat, wheel, front scoop
 b.lathe(0,0,0,[[.14,0,0],[.18,.69,1,.58],[.27,.88,1.24,.9],[.37,.84,1.25],[.4,0,0]],dark,20);
 b.lathe(0,0,0,[[.31,.84,1.15,.69],[.39,.92,1.28,.95],[.46,.91,1.26,1.1],[.5,.8,1.18,1]],accent,20);
 b.lathe(0,0,0,[[.42,.86,1.2,.72],[.5,.92,1.19,1.08],[.67,.76,1.06,1],[.72,.59,.86,1.12],[.74,0,0]],color,20);
 b.oval(0,.7,.7,.51,.143,.55,color,14);
 b.oval(0,.74,.76,.16,.118,.5,rim,10);
 b.oval(0,.73,-.15,.51,.105,.55,dark);
 b.oval(0,.78,-.53,.46,.38,.18,dark);
 b.oval(0,.83,-.59,.405,.31,.15,accent);
 b.tube(0,.967,.39,.268,.073,dark,16,2);
 b.tube(0,.967,.347,.172,.022,steel,12,2);
 for(const side of [-1,1]){
  for(const z of [-.73,.73]){
   const r=z<0?.386:.326,x=.846*side;
   b.lathe(x,r,z,[[-.203,0,0,.72],[-.203,r*.89,r*.89,.75],[-.153,r,r,1.3],[-.037,r,r,.83],[.04,r,r,.95],[.15,r,r,1.3],[.203,r*.88,r*.88,.7],[.203,0,0,.9]],rubber,16,0);
   b.tube(x+side*.207,r,z,r*.68,.02,rim,14,0);
   b.tube(x+side*.222,r,z,r*.51,.02,color,12,0);
   b.tube(x+side*.235,r,z,r*.26,.023,accent,6,0);
   b.tube(x+side*.249,r,z,r*.12,.02,dark,8,0);
  }
  b.oval(.74*side,.55,0,.185,.16,.38,color,10);
  b.oval(.83*side,.55,0,.112,.079,.25,rim,10);
  b.oval(.46*side,.57,.965,.18,.088,.12,'#fff9ae');
  b.oval(.48*side,.56,-.951,.19,.1,.14,'#bf123c');
  b.oval(.47*side,.58,-1.008,.135,.064,.097,'#ff8679');
  b.tube(.32*side,.331,-1.17,.14,.265,steel,12,2);
  b.tube(.32*side,.331,-1.316,.112,.026,dark,12,2);
  b.tube(.32*side,.331,-1.335,.073,.014,'#ffb133',12,2);
  b.box(side*.48,.685,-.91,.084,.41,.112,dark);
  b.box(side*.818,.916,-.933,.081,.27,.38,accent);
  b.oval(side*.93,.8,.62,.16,.092,.106,color);
  b.link([side*.63,.61,.59],[side*.94,.81,.62],.032,dark);
 }
 b.box(0,.88,-.97,1.68,.092,.344,color);b.box(0,.906,-1.14,1.64,.051,.03,rim);
 b.box(0,.53,-1.138,.42,.187,.05,dark);
 for(let i=-1;i<=1;i++)b.box(i*.099,.532,-1.176,.047,.119,.02,accent);
 return b.data();
}
export function readKart(bytes){
 const h=new DataView(bytes),nv=h.getUint32(0,true),ni=h.getUint32(4,true);
 if(!nv||nv>65535||8+nv*12+ni*2>=bytes.byteLength)throw Error('Bad kart data');
 const src=new Int16Array(bytes,8,nv*6),v=new Float32Array(nv*8);
 for(let j=0,k=0;j<v.length;j+=8,k+=6){
  v[j]=-src[k]/15000;v[j+1]=src[k+1]/15000;v[j+2]=src[k+2]/15000;
  v[j+3]=v[j+4]=v[j+5]=src[k+3]/30000;v[j+6]=src[k+4]/30000;v[j+7]=src[k+5]/30000;
 }
 return {v,i:new Uint16Array(bytes,8+nv*12,ni),image:new Uint8Array(bytes,8+nv*12+ni*2)};
}

