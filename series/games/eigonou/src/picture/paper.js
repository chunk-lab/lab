import {rig} from './rig.js';
import {world} from './world17.js';
import {props} from './props17.js';
import {cast} from './cast17.js';
export function pens(g,raw,rig){
 const curve=(coords)=>{g.beginPath();g.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1])};
 return {g,raw,rig,
   oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,Math.PI*2);g.fill()},
   rect(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();if(r&&g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()},
   line(c,w,...pts){g.strokeStyle=c;g.lineWidth=w;curve(pts);g.stroke()},
   poly(c,...pts){g.fillStyle=c;curve(pts);g.closePath();g.fill()},
   path(c,d){g.fillStyle=c;g.fill(new Path2D(d))},
   stroke(c,w,d){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
 };
}

// Keep the dictionary's existing keys, including the full occupation and
// family sequence. Never rasterize these keys via a device's emoji font.
export function sketch(g,raw,x,y,d,t=1){
 if(typeof raw!=='string')return false;
 const k=raw.match(/^\p{Extended_Pictographic}/u)?.[0];
 if(!k)return false;
 if(!(d>0))return true;
 g.save();
 try{
   g.translate(x-d/2,y-d/2);g.scale(d/100,d/100);
   g.lineJoin=g.lineCap='round';g.setLineDash([]);
   const p=pens(g,raw,rig);p.scene=drawing.get(g);
   return world(k,p,t)||props(k,p,t)||cast(k,p,t);
 }finally{g.restore()}
}
export function inkText(g,raw,x,y,em,width,t){
 if(!sketch(g,raw,x,y,Math.min(em*1.15,width),t))g.fillText(raw,x,y,width);
}
export function swatch(box,raw){
 if(typeof raw==='string'&&/^\p{Extended_Pictographic}/u.test(raw)){
   const c=document.createElement('canvas');c.width=c.height=144;
   if(sketch(c.getContext('2d'),raw,72,72,141,.76)){
     c.setAttribute('aria-hidden','true');box.replaceChildren(c);return;
   }
 }
 box.textContent=raw;
}

// A scene can contain child scenes (e.g. conjunctions). Scope the
// vocabulary context to a single paint call and restore it even on error.
const drawing=new WeakMap();
export function inScene(g,scene,fn){
 const before=drawing.get(g);
 drawing.set(g,scene);
 try{return fn()}finally{if(before)drawing.set(g,before);else drawing.delete(g)}
}

// Reuse a small, fixed paper tile. A different noise field on each frame
// makes still areas shimmer and forces a full-screen pixel readback.
let tooth;
const sheets=new WeakMap();
export function finishPaper(g,w,h){
 if(!tooth){
   tooth=document.createElement('canvas');tooth.width=tooth.height=96;
   const c=tooth.getContext('2d'),data=c.createImageData(96,96);
   let z=13836;
   for(let i=0;i<data.data.length;i+=4){
     z=(Math.imul(z,1664525)+1013904223)>>>0;
     const light=z&0x80000000;
     data.data.set(light?[255,248,216,z>>>27&15]:[89,48,18,z>>>28&7],i);
   }
   c.putImageData(data,0,0);
 }
 if(!sheets.has(g))sheets.set(g,g.createPattern(tooth,'repeat'));
 g.save();g.globalCompositeOperation='source-atop';g.fillStyle=sheets.get(g);
 g.fillRect(0,0,w,h);g.restore();
}
