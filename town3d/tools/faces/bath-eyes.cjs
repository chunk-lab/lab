"use strict";
// 第16版の public と出力先を指定。既存の水着用の頂点、UV保護、モーションをそのまま残す。
// node bath-eyes.cjs /path/to/public /tmp/bath-check  (@napi-rs/canvas 1.2.1)
const path=require('node:path'),zlib=require('node:zlib');
if(!process.argv[3])throw Error('Specify public and a separate output directory');
function writePack(id,webp){
 const file=({hana:'hanaSpa',mii:'mie'}[id]||id)+'.gz';
 const source=path.resolve(__dirname,'../../assets/bath',file);
 const out=path.resolve(process.argv[3],file);
 if(out===source)throw Error('Use a separate output directory');
 const raw=zlib.gunzipSync(fs.readFileSync(source)),at=16+397*1560,base=at+8;
 const size=raw.readUInt32LE(at),head=raw.indexOf(10,base)+1;
 const h=JSON.parse(raw.subarray(base,head-1));
 if(h.winkRows!==4||h.top!==fit[id][2]-84||raw.readUInt32LE(8)!==397||
     raw.length!==base+size+raw.readUInt32LE(at+4))throw Error('Expected matching v4 bath pack for '+id);
 const next=Buffer.concat([raw.subarray(0,head+h.length),webp,raw.subarray(base+size)]);
 next.writeUInt32LE(head+h.length+webp.length-base,at);
 next.writeUInt32LE(next.length-at,12);
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,zlib.gzipSync(next,{level:9}));
}
const fs=require('node:fs'),{Path2D,createCanvas}=require('@napi-rs/canvas');
const settings=require('./settings.json'),fit=require('./bath-fit.json');
const input=fs.readFileSync(process.argv[2]+'/app.js','utf8');
if(require('node:crypto').createHash('sha256').update(input).digest('hex')!=='5a402b6573b1ab7ea743e6ac9df6759ca0d9966830e59d1bfbe0ebec143de2a2')throw Error('Expected face test cd75595');
const src=input.slice(input.indexOf('// Face-local'),input.indexOf('function failed'))
 .replace("top=id==='luna'?25:Math.min", "top=Math.min")
 .replace('return {W,H,top,S,draw,canvas,ctx,retouched}', 'return {eye,ctx,top,S}')
 .replace('if(guard[id])ctx.clip','guard[id]=meta.guard; if(guard[id])ctx.clip')
 .replace('ctx.globalAlpha=a;ctx.fillStyle=cheek','ctx.globalAlpha=a*.13;ctx.fillStyle=cheek')
 .replace('const seal=sealCorners;', 'const seal=true;')
 .replace('lashArt(ctx,arc,style,ink,fold,size,w);', 'lashArt(ctx,t=>{const [x,y]=arc(t);return [50+(x-50)*(1-.13*w),y-(settings[id].tilt-3.2)*t*w]},style,ink,fold,size,w);');
const {expressionLayer,profiles,lids,rim}=eval(src+';({expressionLayer,profiles,lids,rim})');
for(const [id,[l,r,t,b,skin]] of Object.entries(fit)){
 const st=settings[id],style=profiles[id].slice();style.splice(0,3,st.lash,st.ink,st.crease);
 lids[id][0]=skin;
 // Widen the skin sweep only. The final clipping is performed in the actual mesh UV.
 const outer={choco:116,hana:118,hikari:114,mii:114,luna:114,koharu:113,yuzu:112,shiori:114}[id];
 const guard=[0,1].map(j=>'M-14 35 Q-14 -14 44 -14 Q'+outer+' -14 '+(outer+j)+' 31 Q'+outer+' 95 44 96 Q-14 94 -14 35Z');
 rim[id]=rim[id].map(path=>path.replace(/-?\d+/g,(_,offset,str)=>{const x=(str.slice(0,offset).match(/-?\d+/g)||[]).length%2===0;return x?50+(Number(_)-50)*1.24:40+(Number(_)-40)*1.17}));
 const meta={guard,eyes:[[l,r,t-70,b-70],[300-r,300-l,t-70,b-70]],mouth:[150,b-30,20]};
 const canvas=createCanvas(2,2),{ctx,S,top,eye}=expressionLayer(id,meta,canvas,Path2D);
 const atlas=createCanvas(384,1620),g=atlas.getContext('2d');g.imageSmoothingQuality='high';
 for(let k=0;k<9;k++){
  ctx.setTransform(S,0,0,S,0,-top*S);ctx.clearRect(0,top,300,canvas.height/S);
  for(let j=0;j<2;j++)eye(j,k>4?(k-4)/4:k/4,k<=4,st.height,style);
  g.drawImage(canvas,0,0,300*S,140*S,0,k*180,384,180)
 }
 const frame=g.getImageData(0,0,384,1620);
 const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
 const pink={hana:0,mii:.92,choco:.55,hikari:.76,koharu:.32,luna:0,shiori:.08,yuzu:.44}[id];
 for(let i=0;i<384*1620;i++){
  const x=(i%384+.5)*300/384, y=((i/384|0)%180+.5)*140/180-14;
  const u=(r-Math.min(x,300-x))*100/(r-l), v=y*80/(b-t);
  const f=frame.data;
  const blush=pink*Math.exp(-(((u-50)/44)**2+((v-92)/22)**2));
  f[i*4+1]-=47*blush;f[i*4+2]-=52*blush;
  const bottom=84-10*((u-50)/54)**2;
  f[i*4+3]*=smooth((v+(id==='mii'||id==='hikari'?13:10))/7)*smooth((bottom+8-v)/8)*smooth((u+12)/9)*smooth((113-u)/9);
 }
 g.putImageData(frame,0,0);
 writePack(id,atlas.toBuffer('image/webp',94));
}
